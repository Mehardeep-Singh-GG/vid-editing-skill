#!/usr/bin/env python3
import os
import json
import glob
import wave
import subprocess
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
os.chdir(BASE_DIR)

VIDEOS = sorted(glob.glob("0*.mp4"))

def run_cmd(cmd, timeout=30):
    p = subprocess.run(
        cmd,
        stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        timeout=timeout,
    )
    return p.returncode, p.stdout, p.stderr

def get_font(size=16):
    candidates = [
        "/System/Library/Fonts/Menlo.ttc",
        "/System/Library/Fonts/SFNSMono.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                pass
    return ImageFont.load_default()

def fmt_time(sec):
    m = int(sec // 60)
    s = sec - m * 60
    return f"{m:02d}:{s:05.2f}"

def extract_palette(frames_bgr, k=6):
    if not frames_bgr:
        return []
    samples = []
    for img in frames_bgr:
        small = cv2.resize(img, (64, 64), interpolation=cv2.INTER_AREA)
        rgb = cv2.cvtColor(small, cv2.COLOR_BGR2RGB)
        samples.append(rgb.reshape(-1, 3))
    pts = np.vstack(samples).astype(np.float32)
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
    _, labels, centers = cv2.kmeans(pts, k, None, criteria, 5, cv2.KMEANS_PP_CENTERS)
    counts = np.bincount(labels.flatten(), minlength=k)
    order = np.argsort(-counts)
    total = counts.sum()
    palette = []
    for idx in order:
        r, g, b = [int(round(x)) for x in centers[idx]]
        palette.append({
            "hex": f"#{r:02X}{g:02X}{b:02X}",
            "pct": round(float(counts[idx]) / total * 100, 1)
        })
    return palette

def pass1_cuts_look_and_uniform(video_path, fps_hint, dur_hint):
    """Single sequential decode: cuts, look metrics, and 16 uniform frames."""
    cap = cv2.VideoCapture(video_path)
    fps = cap.get(cv2.CAP_PROP_FPS) or fps_hint or 30.0
    total_est = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or int(dur_hint * fps)
    margin_f = min(int(0.15 * fps), max(1, int(total_est * 0.03)))
    uniform_targets = sorted(set(
        int(round(x)) for x in np.linspace(margin_f, max(margin_f, total_est - margin_f - 1), 16)
    ))
    uniform_set = set(uniform_targets)

    prev_small = None
    prev_hist = None
    frame_idx = 0

    lumas, sat_means, warmths, contrasts = [], [], [], []
    diffs = []
    uniform_frames = {}

    while True:
        ok, frame = cap.read()
        if not ok:
            break
        if frame_idx in uniform_set:
            uniform_frames[frame_idx] = frame.copy()

        small = cv2.resize(frame, (160, 90), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY).astype(np.float32)
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV).astype(np.float32)
        hist = cv2.calcHist([hsv.astype(np.uint8)], [0, 1], None, [16, 16], [0, 180, 0, 256])
        cv2.normalize(hist, hist)

        if frame_idx % 5 == 0:
            lumas.append(float(np.mean(gray)))
            contrasts.append(float(np.std(gray)))
            sat_means.append(float(np.mean(hsv[:, :, 1]) / 255.0))
            b, g, r = cv2.split(small.astype(np.float32))
            warmths.append(float(np.mean(r - b)))

        if prev_small is not None:
            mad = float(np.mean(np.abs(gray - prev_small)))
            bhat = float(cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA))
            diffs.append((frame_idx, frame_idx / fps, mad, bhat))

        prev_small = gray
        prev_hist = hist
        frame_idx += 1

    cap.release()
    actual_frames = frame_idx
    dur = actual_frames / fps if fps > 0 else dur_hint

    cuts = []
    min_gap_s = 0.25
    last_cut_t = -10.0
    for fidx, t, mad, bhat in diffs:
        is_cut = (mad > 28.0 and bhat > 0.24) or (mad > 42.0) or (bhat > 0.48 and mad > 16.0)
        if is_cut and (t - last_cut_t) >= min_gap_s:
            cuts.append({
                "t": round(t, 3),
                "frame": fidx,
                "mad": round(mad, 1),
                "hist_dist": round(bhat, 3),
            })
            last_cut_t = t

    shots = []
    prev_t = 0.0
    for c in cuts:
        shots.append({"start": round(prev_t, 3), "end": c["t"], "seconds": round(c["t"] - prev_t, 2)})
        prev_t = c["t"]
    shots.append({"start": round(prev_t, 3), "end": round(dur, 3), "seconds": round(dur - prev_t, 2)})

    look = {
        "luma": round(float(np.mean(lumas)), 1) if lumas else 0,
        "contrast": round(float(np.mean(contrasts)), 1) if contrasts else 0,
        "saturation": round(float(np.mean(sat_means)), 3) if sat_means else 0,
        "warmth_r_minus_b": round(float(np.mean(warmths)), 1) if warmths else 0,
    }
    return actual_frames, dur, fps, cuts, shots, look, uniform_frames

def grab_frames_sequential(video_path, target_frame_indices):
    """Grab specific frame indices in ONE forward sequential read (no seeking)."""
    targets = sorted(set(max(0, int(i)) for i in target_frame_indices))
    if not targets:
        return {}
    max_target = targets[-1]
    target_set = set(targets)
    cap = cv2.VideoCapture(video_path)
    out = {}
    idx = 0
    while idx <= max_target:
        ok, frame = cap.read()
        if not ok:
            break
        if idx in target_set:
            out[idx] = frame.copy()
        idx += 1
    cap.release()
    return out

def render_sheet(frames_dict, ordered_keys, fps, w, h, out_path, cols=4, rows=4, title=""):
    is_portrait = h > w
    cell_w = 320 if is_portrait else 440
    cell_h = int(round(cell_w * h / w))
    pad = 10
    header_h = 36
    label_h = 24

    canvas_w = pad + cols * (cell_w + pad)
    canvas_h = header_h + pad + rows * (cell_h + label_h + pad)
    canvas = Image.new("RGB", (canvas_w, canvas_h), (18, 18, 22))
    draw = ImageDraw.Draw(canvas)
    font_hdr = get_font(15)
    font_lbl = get_font(12)
    draw.text((pad, 9), title, fill=(240, 240, 245), font=font_hdr)

    for idx, fidx in enumerate(ordered_keys[:cols * rows]):
        frame = frames_dict.get(fidx)
        if frame is None:
            continue
        t = fidx / fps
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        pil_img = Image.fromarray(rgb).resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        r = idx // cols
        c = idx % cols
        x0 = pad + c * (cell_w + pad)
        y0 = header_h + pad + r * (cell_h + label_h + pad)
        canvas.paste(pil_img, (x0, y0))
        draw.rectangle([x0, y0, x0 + cell_w - 1, y0 + cell_h - 1], outline=(60, 60, 70), width=1)
        lbl = f"#{idx+1:02d} | {fmt_time(t)} (f{fidx})"
        draw.text((x0 + 4, y0 + cell_h + 4), lbl, fill=(220, 220, 230), font=font_lbl)

    canvas.save(out_path, "PNG")

def analyze_audio_dsp(video_path):
    wav_path = video_path.replace(".mp4", "_tmp.wav")
    rc, _, _ = run_cmd([
        "ffmpeg", "-nostdin", "-y", "-i", video_path, "-vn", "-ac", "1", "-ar", "22050", "-f", "wav", wav_path
    ])
    if rc != 0 or not os.path.exists(wav_path):
        return {}
    with wave.open(wav_path, "rb") as wf:
        sr = wf.getframerate()
        n = wf.getnframes()
        raw = wf.readframes(n)
    os.remove(wav_path)
    y = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if len(y) < sr * 0.2:
        return {}

    hop = 512
    win = 2048
    n_frames = 1 + (len(y) - win) // hop
    if n_frames < 10:
        return {}
    hann = np.hanning(win)
    frames = np.lib.stride_tricks.sliding_window_view(y, win)[::hop] * hann
    spec = np.abs(np.fft.rfft(frames, axis=1))
    freqs = np.fft.rfftfreq(win, 1.0 / sr)

    bass_mask = (freqs >= 20) & (freqs < 150)
    mid_mask = (freqs >= 300) & (freqs < 3000)
    high_mask = (freqs >= 4000) & (freqs <= 10500)
    total_e = np.sum(spec ** 2, axis=1) + 1e-12
    bass_ratio = float(np.mean(np.sum(spec[:, bass_mask] ** 2, axis=1) / total_e))
    mid_ratio = float(np.mean(np.sum(spec[:, mid_mask] ** 2, axis=1) / total_e))
    high_ratio = float(np.mean(np.sum(spec[:, high_mask] ** 2, axis=1) / total_e))

    raw_flux = np.sum(np.maximum(0.0, np.diff(spec, axis=0)), axis=1)
    flux_norm = raw_flux / (np.max(raw_flux) + 1e-12)
    flux_centered = raw_flux - np.mean(raw_flux)
    frame_rate_hz = sr / hop
    min_lag = int(round(frame_rate_hz * 60.0 / 175.0))
    max_lag = int(round(frame_rate_hz * 60.0 / 65.0))
    ac = np.correlate(flux_centered, flux_centered, mode="full")[len(flux_centered)-1:]
    if max_lag < len(ac):
        sub_ac = ac[min_lag:max_lag+1]
        best_lag = min_lag + int(np.argmax(sub_ac))
        est_bpm = round(60.0 * frame_rate_hz / best_lag, 1)
        ac_peak_norm = round(float(sub_ac.max() / (ac[0] + 1e-12)), 3)
    else:
        est_bpm = None
        ac_peak_norm = 0.0

    min_sep = int(0.15 * frame_rate_hz)
    peaks = []
    order = np.argsort(-flux_norm)
    for idx in order:
        if flux_norm[idx] < 0.25:
            break
        if all(abs(idx - p[0]) >= min_sep for p in peaks):
            peaks.append((int(idx), round(float(idx / frame_rate_hz), 2), round(float(flux_norm[idx]), 2)))
        if len(peaks) >= 15:
            break
    peaks.sort(key=lambda x: x[1])

    rms = np.sqrt(np.mean(frames ** 2, axis=1))
    rms_db = 20.0 * np.log10(rms + 1e-7)
    crest_db = float(np.max(rms_db) - np.median(rms_db))

    return {
        "bass_ratio_20_150hz": round(bass_ratio, 3),
        "mid_ratio_300_3khz": round(mid_ratio, 3),
        "high_ratio_4k_10khz": round(high_ratio, 3),
        "est_bpm": est_bpm,
        "beat_regularity_ac": ac_peak_norm,
        "crest_above_median_db": round(crest_db, 1),
        "top_onsets_s": [{"t": t, "strength": s} for _, t, s in peaks],
    }

results = {}

for vid in VIDEOS:
    base = vid[:-4]
    print(f"Processing {vid}...", flush=True)

    _, out_p, _ = run_cmd([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration,size,bit_rate:stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames,sample_rate,channels",
        "-of", "json", vid
    ])
    probe = json.loads(out_p)
    vstream = next((s for s in probe["streams"] if s["codec_type"] == "video"), {})
    astream = next((s for s in probe["streams"] if s["codec_type"] == "audio"), {})
    dur_probe = float(probe["format"]["duration"])
    w = int(vstream["width"])
    h = int(vstream["height"])
    fps_parts = vstream["r_frame_rate"].split("/")
    fps_probe = round(float(fps_parts[0]) / float(fps_parts[1]), 3) if len(fps_parts) == 2 else float(fps_parts[0])

    _, _, err_vol = run_cmd([
        "ffmpeg", "-nostdin", "-i", vid, "-af", "volumedetect,ebur128=framelog=quiet", "-f", "null", "-"
    ])
    vol_info = {}
    for line in err_vol.splitlines():
        if "mean_volume:" in line:
            vol_info["mean_db"] = line.split("mean_volume:")[1].strip()
        elif "max_volume:" in line:
            vol_info["max_db"] = line.split("max_volume:")[1].strip()
        elif line.strip().startswith("I:"):
            vol_info["lufs_i"] = line.split("I:")[1].strip()
        elif line.strip().startswith("LRA:"):
            vol_info["lra"] = line.split("LRA:")[1].strip()

    actual_frames, dur, fps, cuts, shots, look_data, uniform_frames = pass1_cuts_look_and_uniform(vid, fps_probe, dur_probe)
    dsp_audio = analyze_audio_dsp(vid)

    uniform_keys = sorted(uniform_frames.keys())
    render_sheet(
        uniform_frames, uniform_keys, fps, w, h, f"{base}_sheet.png",
        cols=4, rows=4, title=f"{base} | {w}x{h} | {fps:.2f}fps | {dur:.2f}s | Uniform 4x4"
    )
    palette = extract_palette([uniform_frames[k] for k in uniform_keys], k=6)

    # Shot midpoints + 08_fb keyframes in ONE extra sequential pass if needed
    extra_targets = []
    shot_keys = []
    if len(shots) > 1 or dur > 30:
        if len(shots) >= 16:
            idxs = np.linspace(0, len(shots) - 1, 16, dtype=int)
            ts_shots = [(shots[i]["start"] + shots[i]["end"]) / 2.0 for i in idxs]
        elif len(shots) > 1:
            ts_shots = []
            per_shot = max(1, 16 // len(shots))
            for sh in shots:
                span = sh["end"] - sh["start"]
                for j in range(per_shot):
                    ts_shots.append(sh["start"] + span * (j + 0.5) / per_shot)
            while len(ts_shots) < 16:
                longest = max(shots, key=lambda s: s["seconds"])
                ts_shots.append((longest["start"] + longest["end"]) / 2.0)
            ts_shots = sorted(ts_shots[:16])
        else:
            ts_shots = np.linspace(0.5, dur - 0.5, 16).tolist()
        shot_keys = [min(actual_frames - 1, max(0, int(round(t * fps)))) for t in ts_shots]
        extra_targets.extend(shot_keys)

    kf_keys = []
    if base.startswith("08_fb"):
        kf_times = [(sh["start"] + sh["end"]) / 2.0 for sh in shots]
        for t in np.arange(1.0, dur - 0.5, 4.5):
            if not any(abs(t - kt) < 2.0 for kt in kf_times):
                kf_times.append(float(t))
        kf_times = sorted(kf_times)
        kf_keys = [min(actual_frames - 1, max(0, int(round(t * fps)))) for t in kf_times]
        extra_targets.extend(kf_keys)

    kf_paths = []
    if extra_targets:
        extra_frames = grab_frames_sequential(vid, extra_targets)
        if shot_keys:
            render_sheet(
                extra_frames, shot_keys, fps, w, h, f"{base}_shots_sheet.png",
                cols=4, rows=4, title=f"{base} | Shot-Midpoints ({len(shots)} shots detected)"
            )
        if kf_keys:
            for idx, fk in enumerate(kf_keys):
                fr = extra_frames.get(fk)
                if fr is not None:
                    kt = fk / fps
                    p = f"08_fb_kf_{idx+1:02d}_{kt:05.2f}s.png"
                    cv2.imwrite(p, fr)
                    kf_paths.append(p)

    results[base] = {
        "file": vid,
        "width": w,
        "height": h,
        "aspect": f"{w}:{h} ({round(w/h, 3)})",
        "fps": round(fps, 3),
        "duration_s": round(dur_probe, 3),
        "video_codec": vstream.get("codec_name"),
        "audio_codec": astream.get("codec_name"),
        "audio_sr": astream.get("sample_rate"),
        "audio_channels": astream.get("channels"),
        "bitrate_kbps": round(int(probe["format"].get("bit_rate", 0)) / 1000, 1),
        "vol_info": vol_info,
        "cuts_count": len(cuts),
        "cuts": cuts,
        "shots": shots,
        "avg_shot_s": round(dur_probe / max(1, len(shots)), 2),
        "look": look_data,
        "palette": palette,
        "audio_dsp": dsp_audio,
        "kf_paths": kf_paths,
    }
    print(f"  Done {vid}: {len(cuts)} cuts, {len(shots)} shots, avg {results[base]['avg_shot_s']}s, BPM~{dsp_audio.get('est_bpm')}", flush=True)

with open("analysis_summary.json", "w") as f:
    json.dump(results, f, indent=2)

print("ALL DONE!", flush=True)
