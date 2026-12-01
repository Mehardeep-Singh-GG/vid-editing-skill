# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "faster-whisper>=1.0.0",
#   "numpy>=1.26.0",
#   "scipy>=1.12.0",
#   "pillow>=10.0.0",
# ]
# ///
"""Audio alignment, silence-plateau phrase slicing, ducked mastering, and sheet tiling.

Invoked via `uv run` cleanly by `brand_film_cli.py` or directly with CLI args.
Never applies ffmpeg `atempo` time-stretching to spoken voiceover tracks.
"""

from __future__ import annotations

import argparse
from difflib import SequenceMatcher
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
from typing import Any
import wave

import numpy as np
from PIL import Image, ImageDraw, ImageFont
import scipy.signal as sig

SR = 48000

_ONES = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
]
_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def int_to_words(n: int) -> list[str]:
    """Convert non-negative integer (0..9999) into spoken subtokens for alignment."""
    if n < 20:
        return [_ONES[n]]
    if n < 100:
        hi, lo = divmod(n, 10)
        return [_TENS[hi]] + ([_ONES[lo]] if lo else [])
    if n < 1000:
        hi, rem = divmod(n, 100)
        words = [_ONES[hi], "hundred"] if hi > 1 else ["hundred"]
        return words + (int_to_words(rem) if rem else [])
    if n < 10000:
        hi, rem = divmod(n, 1000)
        if rem and rem < 100 and 10 <= hi <= 20:
            # Year style (e.g. 1927 -> nineteen twenty seven)
            return int_to_words(hi) + int_to_words(rem)
        words = int_to_words(hi) + ["thousand"]
        return words + (int_to_words(rem) if rem else [])
    return [str(n)]


def clean_token(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())


def normalize_subtokens(word: str) -> list[str]:
    """Expand numbers and hyphenated tokens cleanly into Whisper-comparable subtokens."""
    out: list[str] = []
    for part in word.split("-"):
        c = clean_token(part)
        if not c:
            continue
        if c.isdigit():
            try:
                out.extend(int_to_words(int(c)))
            except Exception:
                out.append(c)
        else:
            out.append(c)
    return out


def prepare_display_tokens(text: str) -> list[str]:
    """Attach punctuation-only tokens (e.g. em-dash) onto previous visible word."""
    tokens: list[str] = []
    for tok in text.split():
        if clean_token(tok) == "":
            if tokens:
                tokens[-1] = f"{tokens[-1]} {tok}"
            else:
                tokens.append(tok)
        else:
            tokens.append(tok)
    return tokens


def expand_expected_subtokens(display_tokens: list[str]) -> tuple[list[str], list[list[int]]]:
    exp_words: list[str] = []
    owner_slots: list[list[int]] = []
    for tok in display_tokens:
        subs = normalize_subtokens(tok)
        if not subs:
            owner_slots.append([])
            continue
        slots = []
        for s in subs:
            slots.append(len(exp_words))
            exp_words.append(s)
        owner_slots.append(slots)
    return exp_words, owner_slots


def load_audio_ffmpeg(path: str, channels: int = 2, sr: int = SR) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", str(channels), "-ar", str(sr), "-"],
        capture_output=True,
        check=True,
    ).stdout
    arr = np.frombuffer(raw, dtype=np.float32).copy()
    if channels > 1:
        arr = arr.reshape(-1, channels)
    return arr


def load_font(size: int, bold: bool = False):
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Menlo.ttc",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


# ---------------------------------------------------------------------------
# Subcommand 1: tile-sheet
# ---------------------------------------------------------------------------


def run_tile_sheet(args: argparse.Namespace) -> None:
    manifest = json.loads(Path(args.manifest).read_text(encoding="utf-8"))
    items = manifest if isinstance(manifest, list) else manifest.get("items", [])
    if not items:
        raise RuntimeError("Contact-sheet manifest contains zero items.")

    hx = args.accent.lstrip("#")
    accent_rgb = tuple(int(hx[i : i + 2], 16) for i in (0, 2, 4)) if len(hx) == 6 else (192, 88, 52)
    first = Image.open(items[0]["file"]).convert("RGB")
    target_w = 420 if first.height > first.width else 640
    tile_w = target_w
    tile_h = round(tile_w * (first.height / max(1, first.width)))

    cols = max(1, args.cols)
    rows = math.ceil(len(items) / cols)
    pad, header_h, label_h = 14, 42, 24
    sheet_w = pad + cols * (tile_w + pad)
    sheet_h = header_h + pad + rows * (label_h + tile_h + pad)

    sheet = Image.new("RGB", (sheet_w, sheet_h), (20, 20, 22))
    draw = ImageDraw.Draw(sheet)
    f_hdr = load_font(16, bold=True)
    f_lbl = load_font(13, bold=False)

    draw.text((pad, 12), args.title, fill=(234, 234, 234), font=f_hdr)
    for idx, item in enumerate(items):
        r, c = divmod(idx, cols)
        x = pad + c * (tile_w + pad)
        y_lbl = header_h + pad + r * (label_h + tile_h + pad)
        y_img = y_lbl + label_h
        draw.rectangle([x, y_lbl, x + tile_w - 1, y_lbl + label_h - 1], fill=(28, 28, 32), outline=(55, 55, 62), width=1)
        draw.rectangle([x, y_lbl, x + 4, y_lbl + label_h - 1], fill=accent_rgb)
        draw.text((x + 10, y_lbl + 4), str(item.get("label", f"#{idx + 1}")), fill=(252, 244, 228), font=f_lbl)
        im = Image.open(item["file"]).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
        sheet.paste(im, (x, y_img))
        draw.rectangle([x, y_img, x + tile_w - 1, y_img + tile_h - 1], outline=(55, 55, 62), width=1)

    out_p = Path(args.out)
    out_p.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_p, "PNG")
    print(f"Saved contact sheet -> {out_p}")


# ---------------------------------------------------------------------------
# Subcommand 2: align-master
# ---------------------------------------------------------------------------


def load_elevenlabs_alignment_words(align_path: str) -> list[dict[str, Any]]:
    meta = json.loads(Path(align_path).read_text(encoding="utf-8"))
    al = meta.get("alignment") or {}
    chars = al.get("characters") or []
    t0s = al.get("character_start_times_seconds") or []
    t1s = al.get("character_end_times_seconds") or []
    if not chars or len(chars) != len(t0s) or len(chars) != len(t1s):
        raise RuntimeError(f"Invalid ElevenLabs alignment sidecar: {align_path}")

    raw_words: list[dict[str, Any]] = []
    i = 0
    n = len(chars)
    while i < n:
        if chars[i].isspace():
            i += 1
            continue
        j = i
        while j < n and not chars[j].isspace():
            j += 1
        w_txt = "".join(chars[i:j]).strip()
        w_t0 = float(t0s[i])
        w_t1 = max(w_t0 + 0.06, float(t1s[j - 1]))
        subs = normalize_subtokens(w_txt)
        dt = (w_t1 - w_t0) / max(1, len(subs))
        for k_s, st_tok in enumerate(subs):
            raw_words.append({"word": w_txt, "norm": st_tok, "start": w_t0 + k_s * dt, "end": w_t0 + (k_s + 1) * dt})
        i = j
    return raw_words


def transcribe_voice_words(wav_path: str, glossary: str) -> list[dict[str, Any]]:
    align_path = os.path.splitext(wav_path)[0] + "_alignment.json"
    if os.path.exists(align_path):
        return load_elevenlabs_alignment_words(align_path)

    st = os.stat(wav_path)
    cache_path = f"{wav_path}.whisper.json"
    if os.path.exists(cache_path):
        try:
            cached = json.loads(Path(cache_path).read_text(encoding="utf-8"))
            if cached.get("size") == st.st_size and abs(cached.get("mtime", 0) - st.st_mtime) < 1e-3:
                return cached["words"]
        except Exception:
            pass

    from faster_whisper import WhisperModel

    raw_16k = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", wav_path, "-ar", "16000", "-ac", "1", "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    pcm_16k = np.frombuffer(raw_16k, dtype=np.float32).copy()
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segs, _ = model.transcribe(
        pcm_16k,
        word_timestamps=True,
        initial_prompt=glossary or None,
        beam_size=1,
        best_of=1,
        condition_on_previous_text=False,
        vad_filter=True,
    )
    raw_words: list[dict[str, Any]] = []
    for seg in segs:
        for w in (seg.words or []):
            w_txt = w.word.strip()
            subs = normalize_subtokens(w_txt)
            if not subs:
                continue
            t0 = float(w.start)
            t1 = max(t0 + 0.06, float(w.end))
            dt = (t1 - t0) / len(subs)
            for idx, m_tok in enumerate(subs):
                raw_words.append({"word": w_txt, "norm": m_tok, "start": t0 + idx * dt, "end": t0 + (idx + 1) * dt})

    Path(cache_path).write_text(json.dumps({"size": st.st_size, "mtime": st.st_mtime, "words": raw_words}, indent=2), encoding="utf-8")
    return raw_words


def dp_align_tokens(exp_words: list[str], wh_words: list[dict[str, Any]]) -> tuple[list[tuple[float, float]], int]:
    n, m = len(exp_words), len(wh_words)
    if n == 0:
        return [], 0
    if m == 0:
        raise RuntimeError("Transcription produced zero words from voiceover audio.")

    def score(a: str, b: str) -> float:
        if a == b:
            return 2.0
        if a.rstrip("s") == b.rstrip("s"):
            return 1.75
        ratio = SequenceMatcher(None, a, b).ratio()
        return (ratio * 1.6) if ratio >= 0.54 else -0.8

    gap_e, gap_w = -0.35, -0.25
    dp = np.full((n + 1, m + 1), -1e9, dtype=np.float64)
    bp = np.zeros((n + 1, m + 1), dtype=np.int8)
    dp[0, 0] = 0.0
    for i in range(1, n + 1):
        dp[i, 0], bp[i, 0] = dp[i - 1, 0] + gap_e, 2
    for j in range(1, m + 1):
        dp[0, j], bp[0, j] = dp[0, j - 1] + gap_w, 3

    for i in range(1, n + 1):
        ei = exp_words[i - 1]
        for j in range(1, m + 1):
            s_d = dp[i - 1, j - 1] + score(ei, wh_words[j - 1]["norm"])
            s_u = dp[i - 1, j] + gap_e
            s_l = dp[i, j - 1] + gap_w
            if s_d >= s_u and s_d >= s_l:
                dp[i, j], bp[i, j] = s_d, 1
            elif s_u >= s_l:
                dp[i, j], bp[i, j] = s_u, 2
            else:
                dp[i, j], bp[i, j] = s_l, 3

    matched_wh: list[int | None] = [None] * n
    i, j = n, m
    while i > 0 or j > 0:
        b = bp[i, j]
        if b == 1:
            if score(exp_words[i - 1], wh_words[j - 1]["norm"]) > 0.35:
                matched_wh[i - 1] = j - 1
            i -= 1
            j -= 1
        elif b == 2:
            i -= 1
        else:
            j -= 1

    timings: list[tuple[float, float]] = [(0.0, 0.0)] * n
    matched_count = sum(1 for x in matched_wh if x is not None)
    for idx, mj in enumerate(matched_wh):
        if mj is not None:
            timings[idx] = (wh_words[mj]["start"], wh_words[mj]["end"])

    first_wh_start = wh_words[0]["start"]
    total_wh_end = wh_words[-1]["end"]
    idx = 0
    while idx < n:
        if matched_wh[idx] is not None:
            idx += 1
            continue
        k = idx
        while k < n and matched_wh[k] is None:
            k += 1
        t_left = timings[idx - 1][1] if idx > 0 else max(0.0, first_wh_start - 0.25)
        t_right = timings[k][0] if k < n else total_wh_end + 0.15
        span = max(0.08 * (k - idx), t_right - t_left)
        weights = [max(2, len(exp_words[p])) for p in range(idx, k)]
        w_sum = sum(weights)
        cur_t = t_left
        for p, wt in zip(range(idx, k), weights):
            dt = span * (wt / w_sum)
            timings[p] = (cur_t, cur_t + dt)
            cur_t += dt
        idx = k
    return timings, matched_count


def slice_phrases_on_silence_plateaus(
    raw_pcm: np.ndarray,
    wav_path: str,
    scenes: list[dict[str, Any]],
    glossary: str,
) -> tuple[list[tuple[np.ndarray, list[dict[str, Any]], float, float]], dict[str, int]]:
    total_s = len(raw_pcm) / SR
    phrase_entries: list[dict[str, Any]] = []
    all_exp_words: list[str] = []

    for sc in scenes:
        for p_idx, p in enumerate(sc["phrases"]):
            disp_tokens = prepare_display_tokens(p["display"])
            p_exp, p_slots = expand_expected_subtokens(disp_tokens)
            base_slot = len(all_exp_words)
            all_exp_words.extend(p_exp)
            phrase_entries.append(
                {
                    "scene_id": sc["id"],
                    "phrase_idx": p_idx,
                    "display_tokens": disp_tokens,
                    "slots": [[s + base_slot for s in sl] for sl in p_slots],
                }
            )

    wh_words = transcribe_voice_words(wav_path, glossary)
    sub_timings, matched_cnt = dp_align_tokens(all_exp_words, wh_words)

    phrase_token_timings: list[list[dict[str, Any]]] = []
    for pe in phrase_entries:
        p_words = []
        for disp, sl in zip(pe["display_tokens"], pe["slots"]):
            if not sl:
                prev_end = p_words[-1]["end"] if p_words else 0.1
                p_words.append({"word": disp, "start": prev_end, "end": prev_end + 0.08})
            else:
                t0 = sub_timings[sl[0]][0]
                t1 = max(t0 + 0.08, sub_timings[sl[-1]][1])
                p_words.append({"word": disp, "start": t0, "end": t1})
        phrase_token_timings.append(p_words)

    # 5 ms hop / 20 ms RMS envelope for longest-plateau breath slicing (zero consonant clipping)
    rms_hop = int(0.005 * SR)
    rms_win = int(0.020 * SR)
    n_rms = max(1, (len(raw_pcm) - rms_win) // rms_hop + 1)
    rms_env = np.empty(n_rms, dtype=np.float32)
    for idx_r in range(n_rms):
        seg = raw_pcm[idx_r * rms_hop : idx_r * rms_hop + rms_win]
        rms_env[idx_r] = float(np.sqrt(np.mean(seg * seg) + 1e-12))

    hop_s = rms_hop / SR
    cuts_s = [0.0]
    for k in range(len(phrase_token_timings) - 1):
        p_cur = phrase_token_timings[k]
        p_nxt = phrase_token_timings[k + 1]
        t_left = p_cur[-1]["end"]
        t_right = p_nxt[0]["start"]
        lo_anchor = min(t_left, p_cur[-1]["start"] + 0.08)
        hi_anchor = p_nxt[1]["start"] if len(p_nxt) > 1 else (p_nxt[0]["end"] - 0.05)
        lo = max(cuts_s[-1] + 0.08, min(lo_anchor - 0.05, t_left - 0.15))
        hi = min(total_s - 0.08, max(t_right + 0.25, hi_anchor + 0.05))
        if hi <= lo + 0.04:
            lo = max(cuts_s[-1] + 0.08, min(t_left, t_right) - 0.15)
            hi = min(total_s - 0.08, max(t_left, t_right) + 0.35)

        r0 = max(0, int(lo / hop_s))
        r1 = min(n_rms, max(r0 + 1, int(hi / hop_s)))
        window = rms_env[r0:r1]
        thresh = max(float(np.min(window)) * 2.2, 0.0040)
        quiet = window <= thresh

        best_run = None
        i_q = 0
        while i_q < len(quiet):
            if quiet[i_q]:
                j_q = i_q
                while j_q < len(quiet) and quiet[j_q]:
                    j_q += 1
                if best_run is None or (j_q - i_q) > (best_run[1] - best_run[0]):
                    best_run = (i_q, j_q)
                i_q = j_q
            else:
                i_q += 1
        cut_s = ((r0 + 0.5 * (best_run[0] + best_run[1] - 1)) * hop_s) if best_run else ((r0 + float(np.argmin(window))) * hop_s)
        cuts_s.append(cut_s)
    cuts_s.append(total_s)

    results = []
    fin_n, fout_n = int(0.006 * SR), int(0.014 * SR)
    for p_i, p_words in enumerate(phrase_token_timings):
        c0 = int(round(cuts_s[p_i] * SR))
        c1 = int(round(cuts_s[p_i + 1] * SR))
        region = raw_pcm[c0:c1]
        nz = np.where(np.abs(region) > 0.004)[0]
        rel_start = max(0, int(nz[0]) - int(0.040 * SR)) if len(nz) > 0 else 0
        rel_end = min(len(region), int(nz[-1]) + int(0.095 * SR)) if len(nz) > 0 else len(region)
        pcm = region[rel_start:rel_end].copy()
        if len(pcm) > fin_n + fout_n:
            pcm[:fin_n] *= 0.5 * (1.0 - np.cos(np.linspace(0.0, math.pi, fin_n, dtype=np.float32)))
            pcm[-fout_n:] *= 0.5 * (1.0 + np.cos(np.linspace(0.0, math.pi, fout_n, dtype=np.float32)))

        slice_origin_s = (c0 + rel_start) / SR
        slice_dur_s = len(pcm) / SR
        nz_p = np.where(np.abs(pcm) > 0.004)[0]
        first_v = float(nz_p[0]) / SR if len(nz_p) > 0 else 0.0
        last_v = float(nz_p[-1]) / SR if len(nz_p) > 0 else slice_dur_s
        mapped_words = []
        for w_idx, pw in enumerate(p_words):
            raw_off = pw["start"] - slice_origin_s
            if w_idx == 0 and raw_off < first_v - 0.02:
                raw_off = max(0.0, first_v - 0.02)
            off = max(0.0, min(slice_dur_s - 0.08, raw_off))
            dur = max(0.08, min(slice_dur_s - off, (pw["end"] - slice_origin_s) - off))
            mapped_words.append({"word": pw["word"], "offset": off, "duration": dur})

        sp_start = max(0.0, min(first_v, mapped_words[0]["offset"]))
        sp_end = min(slice_dur_s, max(last_v, mapped_words[-1]["offset"] + mapped_words[-1]["duration"]))
        results.append((pcm, mapped_words, sp_start, sp_end))

    return results, {"matched_subtokens": matched_cnt, "expected_subtokens": len(all_exp_words), "whisper_words": len(wh_words)}


def analyze_bgm_beats(bgm_stereo: np.ndarray, total_duration: float, fps: int) -> dict[str, Any]:
    mono = bgm_stereo.mean(axis=1)
    y = mono[: min(len(mono), int(min(max(total_duration + 6.0, 48.0), len(mono) / SR) * SR))]
    hop, nfft = 120, 2048
    f, _, z = sig.stft(y, fs=SR, nperseg=nfft, noverlap=nfft - hop)
    log_mag = np.log1p(50.0 * np.abs(z))
    flux = np.maximum(0.0, np.diff(log_mag, axis=1, prepend=log_mag[:, :1]))[(f >= 40) & (f <= 8000)].mean(axis=0)
    seg_flux = flux[min(len(flux) // 4, int(12.0 / (hop / SR))) :]
    seg_z = (seg_flux - np.mean(seg_flux)) / (np.std(seg_flux) + 1e-8)
    ac = np.correlate(seg_z, seg_z, mode="full")[len(seg_z) - 1 :]
    lo_l = max(1, int((60.0 / 130.0) / (hop / SR)))
    hi_l = min(len(ac) - 2, int((60.0 / 68.0) / (hop / SR)))
    best_lag = lo_l + int(np.argmax(ac[lo_l:hi_l])) if hi_l > lo_l else lo_l
    bpm = round(60.0 / (best_lag * (hop / SR)), 2)
    if abs(bpm - round(bpm)) < 0.2:
        bpm = float(round(bpm))
    period = 60.0 / max(40.0, bpm)
    beat_times, beat_frames, bar_frames = [], [], []
    k = 0
    while k * period < total_duration:
        bt = round(k * period, 3)
        bf = int(round(bt * fps))
        beat_times.append(bt)
        beat_frames.append(bf)
        if k % 4 == 0:
            bar_frames.append(bf)
        k += 1
    return {"bpm": bpm, "subBeatBpm": round(bpm * 2.0, 2), "beatsPerBar": 4, "beatTimes": beat_times, "beatFrames": beat_frames, "barFrames": bar_frames}


def design_biquad_peaking(fc: float, q: float, db_gain: float, sr: int = SR):
    a = 10.0 ** (db_gain / 40.0)
    w0 = 2.0 * math.pi * fc / sr
    alpha = math.sin(w0) / (2.0 * q)
    c = math.cos(w0)
    return np.array([[
        (1.0 + alpha * a) / (1.0 + alpha / a), (-2.0 * c) / (1.0 + alpha / a), (1.0 - alpha * a) / (1.0 + alpha / a),
        1.0, (-2.0 * c) / (1.0 + alpha / a), (1.0 - alpha / a) / (1.0 + alpha / a),
    ]])


def build_fallback_sfx(scenes_meta: list[dict[str, Any]], total_samples: int) -> np.ndarray:
    """Gentle fallback tactile cues if user has not supplied a dedicated `sound-design` SFX WAV."""
    out = np.zeros((total_samples, 2), dtype=np.float32)

    def add_tone(t_s: float, f0: float, dur_s: float, gain: float, pan: float = 0.0) -> None:
        i0 = int(t_s * SR)
        n = int(dur_s * SR)
        if i0 < 0 or i0 + n > total_samples or n <= 0:
            return
        t = np.arange(n, dtype=np.float32) / SR
        w = np.sin(2.0 * math.pi * f0 * t) * np.exp(-t / (dur_s * 0.35))
        w[: min(48, n)] *= np.linspace(0.0, 1.0, min(48, n), dtype=np.float32)
        l_g, r_g = math.sqrt(0.5 * (1.0 - pan)), math.sqrt(0.5 * (1.0 + pan))
        out[i0 : i0 + n, 0] += w * gain * l_g
        out[i0 : i0 + n, 1] += w * gain * r_g

    for idx, sc in enumerate(scenes_meta):
        if idx > 0:
            add_tone(sc["startSec"] + 0.02, 1320.0, 0.035, 0.025, pan=-0.1)
        for k_idx, (_, t_s) in enumerate(sc["globalTriggers"].items()):
            freq = 440.0 * (2.0 ** ((k_idx % 4) * 3.0 / 12.0))
            add_tone(t_s / sc["fpsRef"], freq, 0.16, 0.018, pan=((k_idx % 3) - 1) * 0.15)
    return out


def two_pass_loudnorm(in_wav: str, out_wav: str, target_i: float = -14.0, target_tp: float = -1.0, target_lra: float = 7.0) -> dict[str, float]:
    p1 = subprocess.run(
        ["ffmpeg", "-y", "-i", in_wav, "-af", f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr, re.S)
    if not m:
        raise RuntimeError(f"Failed parsing loudnorm stats:\n{p1.stderr}")
    st = json.loads(m.group(0))
    af2 = (
        f"loudnorm=I={target_i}:TP={target_tp}:LRA={target_lra}:linear=true:"
        f"measured_I={st['input_i']}:measured_TP={st['input_tp']}:measured_LRA={st['input_lra']}:"
        f"measured_thresh={st['input_thresh']}:offset={st['target_offset']}"
    )
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", in_wav, "-af", af2, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out_wav], check=True)
    p_ver = subprocess.run(["ffmpeg", "-i", out_wav, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True, check=True)
    out = {}
    for line in p_ver.stderr.splitlines():
        if "I:" in line and "LUFS" in line:
            out["integrated_lufs"] = float(line.split("I:")[1].split("LUFS")[0].strip())
        elif "LRA:" in line and "LU" in line:
            out["lra_lu"] = float(line.split("LRA:")[1].split("LU")[0].strip())
        elif "Peak:" in line and "dBFS" in line:
            out["true_peak_dbfs"] = float(line.split("Peak:")[1].split("dBFS")[0].strip())
    return out


def render_audio_qc_png(
    master_stereo: np.ndarray,
    voice_mono: np.ndarray,
    bgm_stereo: np.ndarray,
    duck_amt: np.ndarray,
    timeline: dict[str, Any],
    r128: dict[str, float],
    spec: dict[str, Any],
    out_path: str,
) -> None:
    w, h = 1920, 820
    bg_rgb = tuple(spec.get("bg_rgb", [20, 22, 24]))
    acc_rgb = tuple(spec.get("accent_rgb", [192, 88, 52]))
    img = Image.new("RGB", (w, h), bg_rgb)
    draw = ImageDraw.Draw(img)
    f_t, f_sub, f_sm, f_xs = load_font(24, True), load_font(15), load_font(13, True), load_font(11)

    dur = timeline["durationSec"]
    tf = timeline["totalFrames"]
    fps = timeline["fps"]
    title = spec.get("title", "EDITORIAL BRAND FILM")
    draw.text(
        (36, 20),
        f"{title} — AUDIO QC  |  {dur:.2f}s ({tf}f @ {fps}fps)  |  {timeline['bpm']:.0f} BPM  |  "
        f"{r128.get('integrated_lufs', -14.0):.1f} LUFS  |  TP {r128.get('true_peak_dbfs', 0):.2f} dBFS",
        fill=(244, 242, 236),
        font=f_t,
    )
    draw.text((36, 54), "Top: Mastered Mix + Trigger Markers | Bottom: Isolated Voice vs Ducked BGM Envelope", fill=(185, 190, 185), font=f_sub)

    pad_l, plot_w = 40, w - 80
    top_y0, top_y1, bot_y0, bot_y1 = 110, 400, 460, 740
    top_mid, bot_mid = (top_y0 + top_y1) // 2, (bot_y0 + bot_y1) // 2
    for y0, y1 in [(top_y0, top_y1), (bot_y0, bot_y1)]:
        draw.rectangle([pad_l, y0, pad_l + plot_w, y1], fill=(14, 16, 18), outline=(55, 62, 60), width=1)
        draw.line([(pad_l, (y0 + y1) // 2), (pad_l + plot_w, (y0 + y1) // 2)], fill=(38, 44, 42), width=1)

    def x_of(sec: float) -> int:
        return pad_l + int((sec / max(0.01, dur)) * plot_w)

    master_mono = master_stereo.mean(axis=1)
    bgm_mono = bgm_stereo.mean(axis=1)
    n_tot = len(master_mono)
    spp = max(1, n_tot // plot_w)
    for px in range(plot_w):
        i0 = int(px * n_tot / plot_w)
        i1 = min(n_tot, i0 + spp)
        if i1 <= i0:
            continue
        x = pad_l + px
        hm = int(float(np.max(np.abs(master_mono[i0:i1]))) * ((top_y1 - top_y0) * 0.46))
        draw.line([(x, top_mid - hm), (x, top_mid + hm)], fill=(248, 242, 232), width=1)
        hb = int(min(1.0, float(np.max(np.abs(bgm_mono[i0:i1]))) * 1.4) * ((bot_y1 - bot_y0) * 0.44))
        hv = int(min(1.0, float(np.max(np.abs(voice_mono[i0:i1]))) * 1.1) * ((bot_y1 - bot_y0) * 0.44))
        if hb > 0:
            draw.line([(x, bot_mid - hb), (x, bot_mid + hb)], fill=acc_rgb, width=1)
        if hv > 0:
            draw.line([(x, bot_mid - hv), (x, bot_mid + hv)], fill=(224, 232, 224), width=1)

    duck_pts = []
    for px in range(0, plot_w, 3):
        idx = min(len(duck_amt) - 1, int(px * len(duck_amt) / plot_w))
        gain_vis = 1.0 - 0.72 * float(duck_amt[idx])
        duck_pts.append((pad_l + px, int(bot_y0 + 14 + (1.0 - gain_vis) * 65)))
    if len(duck_pts) > 1:
        draw.line(duck_pts, fill=(240, 185, 82), width=2)

    for sc in timeline["scenes"]:
        xs = x_of(sc["startSec"])
        draw.line([(xs, top_y0 - 20), (xs, bot_y1 + 20)], fill=(150, 175, 155), width=2)
        draw.text((xs + 5, top_y0 - 22), f"{sc['id'].upper()} · {sc['startSec']:.1f}s (f{sc['startFrame']})", fill=(238, 241, 234), font=f_sm)
        for t_idx, (kn, gf) in enumerate(sc["globalTriggers"].items()):
            xt = x_of(gf / fps)
            draw.line([(xt, top_y0), (xt, top_y1)], fill=acc_rgb, width=1)
            draw.text((xt + 3, top_y0 + 6 + (t_idx % 3) * 14), kn, fill=(255, 175, 130), font=f_xs)

    for sec in range(0, int(dur) + 1, 5):
        xt = x_of(float(sec))
        draw.line([(xt, bot_y1), (xt, bot_y1 + 8)], fill=(160, 170, 165), width=1)
        draw.text((xt - 10, bot_y1 + 12), f"{sec}s", fill=(180, 190, 185), font=f_xs)

    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path)


def run_align_master(args: argparse.Namespace) -> None:
    spec = json.loads(Path(args.spec).read_text(encoding="utf-8"))
    fps = int(spec.get("fps", 30))
    scenes_spec = spec["scenes"]
    glossary = spec.get("whisper_glossary", "")
    outro_tail_s = float(spec.get("outro_tail_s", 1.25))

    raw_pcm = load_audio_ffmpeg(args.voice_wav, channels=1, sr=SR)
    sliced, align_stats = slice_phrases_on_silence_plateaus(raw_pcm, args.voice_wav, scenes_spec, glossary)

    slices_dir = Path(args.slices_dir) if args.slices_dir else None
    if slices_dir:
        slices_dir.mkdir(parents=True, exist_ok=True)

    slice_rms_audit = []
    phrase_cursor = 0
    frame_cursor = 0
    scene_chunks = []
    scenes_meta = []
    all_words = []
    all_speech_intervals = []

    for sc_idx, sc in enumerate(scenes_spec):
        lead_frames = int(round(float(sc.get("lead_s", 0.0)) * fps))
        start_frame = frame_cursor
        phrase_bufs = []
        if lead_frames > 0:
            phrase_bufs.append(np.zeros(int(round(lead_frames * (SR / fps))), dtype=np.float32))
        local_cursor = lead_frames
        sc_words = []
        sc_phrases = []

        for p_idx, p in enumerate(sc["phrases"]):
            pcm, mapped_words, sp0_l, sp1_l = sliced[phrase_cursor]
            phrase_cursor += 1
            head_n = min(len(pcm), int(0.030 * SR))
            tail_n = min(len(pcm), int(0.050 * SR))
            head_rms = float(np.sqrt(np.mean(pcm[:head_n] ** 2))) if head_n else 0.0
            tail_rms = float(np.sqrt(np.mean(pcm[-tail_n:] ** 2))) if tail_n else 0.0
            slice_name = f"{sc['id']}_p{p_idx + 1}.wav"
            slice_rms_audit.append({"file": slice_name, "dur_s": round(len(pcm) / SR, 3), "head30ms_rms": round(head_rms, 5), "tail50ms_rms": round(tail_rms, 5)})

            if slices_dir:
                i16 = np.clip(pcm * 32767.0, -32768, 32767).astype(np.int16)
                with wave.open(str(slices_dir / slice_name), "wb") as wf:
                    wf.setnchannels(1)
                    wf.setsampwidth(2)
                    wf.setframerate(SR)
                    wf.writeframes(i16.tobytes())

            post_s = float(p.get("post_pause_s", 0.35))
            if sc_idx == len(scenes_spec) - 1 and p_idx == len(sc["phrases"]) - 1 and outro_tail_s > post_s:
                post_s = outro_tail_s
            post_f = int(round(post_s * fps))
            sp_f = int(math.ceil((len(pcm) / SR) * fps))
            tot_f = sp_f + post_f
            n_samp = int(round(tot_f * (SR / fps)))
            buf = np.zeros(n_samp, dtype=np.float32)
            buf[: min(len(pcm), n_samp)] = pcm[: min(len(pcm), n_samp)]
            phrase_bufs.append(buf)

            p_gs = (start_frame + local_cursor) / fps
            all_speech_intervals.append((round(p_gs + sp0_l, 3), round(p_gs + sp1_l, 3)))
            sc_phrases.append({"phraseIndex": p_idx, "text": p["display"], "startFrame": start_frame + local_cursor, "endFrame": start_frame + local_cursor + tot_f})

            p_words = []
            for mw in mapped_words:
                ws = round(p_gs + mw["offset"], 3)
                we = round(ws + mw["duration"], 3)
                wsf = int(round(ws * fps))
                wef = max(wsf + 2, int(round(we * fps)))
                p_words.append(
                    {
                        "word": mw["word"], "startSec": ws, "endSec": we, "start": ws, "end": we,
                        "startFrame": wsf, "endFrame": wef,
                        "localStartFrame": wsf - start_frame, "localEndFrame": wef - start_frame,
                        "scene": sc["id"], "phraseIndex": p_idx,
                    }
                )
            for i_w in range(len(p_words) - 1):
                if p_words[i_w + 1]["startFrame"] < p_words[i_w]["endFrame"]:
                    mid = max(p_words[i_w]["startFrame"] + 1, p_words[i_w + 1]["startFrame"])
                    p_words[i_w]["endFrame"] = mid
                    p_words[i_w]["localEndFrame"] = mid - start_frame
                gap = p_words[i_w + 1]["startFrame"] - p_words[i_w]["endFrame"]
                if 0 < gap <= 12:
                    p_words[i_w]["endFrame"] = p_words[i_w + 1]["startFrame"]
                    p_words[i_w]["localEndFrame"] = p_words[i_w + 1]["localStartFrame"]
            sc_words.extend(p_words)
            all_words.extend(p_words)
            local_cursor += tot_f

        sc_buf = np.concatenate(phrase_bufs)
        exp_samps = int(round(local_cursor * (SR / fps)))
        if len(sc_buf) != exp_samps:
            fixed = np.zeros(exp_samps, dtype=np.float32)
            fixed[: min(len(sc_buf), exp_samps)] = sc_buf[: min(len(sc_buf), exp_samps)]
            sc_buf = fixed
        scene_chunks.append(sc_buf)

        triggers_l, triggers_g = {}, {}
        for k_name, kw in sc.get("keywords", {}).items():
            ck = clean_token(kw)
            hit = next((w for w in sc_words if clean_token(w["word"]) == ck or clean_token(w["word"]).startswith(ck) or ck in clean_token(w["word"])), None)
            if not hit:
                raise RuntimeError(f"Trigger keyword {kw!r} ({k_name}) not matched in scene {sc['id']}")
            triggers_l[k_name] = hit["localStartFrame"]
            triggers_g[k_name] = hit["startFrame"]

        end_frame = start_frame + local_cursor
        scenes_meta.append(
            {
                "id": sc["id"], "index": sc.get("index", sc_idx + 1), "code": sc.get("code", f"0{sc_idx + 1}"), "label": sc.get("label", sc["id"]),
                "startFrame": start_frame, "endFrame": end_frame, "durationFrames": local_cursor,
                "startSec": round(start_frame / fps, 3), "endSec": round(end_frame / fps, 3),
                "text": " ".join(p["display"] for p in sc["phrases"]),
                "phrases": sc_phrases, "triggers": triggers_l, "globalTriggers": triggers_g, "fpsRef": fps,
            }
        )
        frame_cursor = end_frame

    voice_mono = np.concatenate(scene_chunks)
    total_samples = len(voice_mono)
    total_dur = frame_cursor / fps
    speech_rms_vals = [float(np.sqrt(np.mean(voice_mono[int(s0 * SR) : int(s1 * SR)] ** 2))) for s0, s1 in all_speech_intervals if int(s1 * SR) > int(s0 * SR)]
    voice_rms = float(np.median(speech_rms_vals)) if speech_rms_vals else 0.08
    voice_stereo = np.stack([voice_mono, voice_mono], axis=1)

    if args.bgm and os.path.exists(args.bgm):
        bgm_raw = load_audio_ffmpeg(args.bgm, channels=2, sr=SR)
        beats = analyze_bgm_beats(bgm_raw, total_dur, fps)
        bgm_tile = np.tile(bgm_raw, (int(math.ceil(total_samples / max(1, len(bgm_raw)))), 1))[:total_samples].copy()
        sos_hp = sig.butter(2, 45.0, btype="highpass", fs=SR, output="sos")
        bgm_tile = sig.sosfilt(sos_hp, bgm_tile, axis=0)
        mask = np.zeros(total_samples, dtype=np.float32)
        for s0, s1 in all_speech_intervals:
            mask[max(0, int((s0 - 0.055) * SR)) : min(total_samples, int((s1 + 0.060) * SR))] = 1.0
        step = 480
        n_c = int(math.ceil(total_samples / step))
        tgt = np.array([np.max(mask[k * step : min(total_samples, (k + 1) * step)]) for k in range(n_c)], dtype=np.float32)
        atk, rel = math.exp(-(step / SR) / 0.080), math.exp(-(step / SR) / 0.360)
        env = np.zeros(n_c, dtype=np.float32)
        cur = 0.0
        for k in range(n_c):
            cur = (atk if tgt[k] > cur else rel) * cur + (1.0 - (atk if tgt[k] > cur else rel)) * float(tgt[k])
            env[k] = cur
        duck_amt = np.interp(np.arange(total_samples, dtype=np.float32) / step, np.arange(n_c), env).astype(np.float32)
        bgm_c = sig.sosfilt(design_biquad_peaking(1500.0, 1.0, -3.0, SR), bgm_tile, axis=0)
        bgm_tile = bgm_tile * (1.0 - duck_amt[:, None]) + bgm_c * duck_amt[:, None]
        g_rms = float(np.sqrt(np.mean(bgm_tile ** 2) + 1e-12))
        gain_c = ((voice_rms * 0.85) / g_rms) * (10.0 ** ((-11.5 * duck_amt) / 20.0))
        gain_c[: min(total_samples, int(0.015 * SR))] *= np.linspace(0.0, 1.0, min(total_samples, int(0.015 * SR)), dtype=np.float32)
        fout_n = min(total_samples, int(1.15 * SR))
        gain_c[-fout_n:] *= 0.5 * (1.0 + np.cos(np.linspace(0.0, math.pi, fout_n, dtype=np.float32)))
        bgm_stereo = (bgm_tile * gain_c[:, None]).astype(np.float32)
    else:
        beats = {"bpm": 90.0, "subBeatBpm": 180.0, "beatsPerBar": 4, "beatTimes": [], "beatFrames": [], "barFrames": []}
        bgm_stereo = np.zeros((total_samples, 2), dtype=np.float32)
        duck_amt = np.zeros(total_samples, dtype=np.float32)

    if args.sfx_wav and os.path.exists(args.sfx_wav):
        sfx_raw = load_audio_ffmpeg(args.sfx_wav, channels=2, sr=SR)
        sfx_stereo = np.zeros((total_samples, 2), dtype=np.float32)
        sfx_stereo[: min(total_samples, len(sfx_raw))] = sfx_raw[: min(total_samples, len(sfx_raw))]
    else:
        sfx_stereo = build_fallback_sfx(scenes_meta, total_samples)

    pre_mix = np.tanh((voice_stereo + bgm_stereo + sfx_stereo) * 0.92) / 0.92
    raw_mix_wav = f"{args.out_wav}.raw.wav"
    Path(args.out_wav).parent.mkdir(parents=True, exist_ok=True)
    with wave.open(raw_mix_wav, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(np.clip(pre_mix * 32767.0, -32768, 32767).astype(np.int16).tobytes())

    r128 = two_pass_loudnorm(raw_mix_wav, args.out_wav)
    Path(raw_mix_wav).unlink(missing_ok=True)
    master_loaded = load_audio_ffmpeg(args.out_wav, channels=2, sr=SR)

    for sc in scenes_meta:
        sc.pop("fpsRef", None)
    timeline = {
        "fps": fps, "totalFrames": frame_cursor, "durationSec": round(total_dur, 3), "duration": round(total_dur, 3),
        "bpm": beats["bpm"], "subBeatBpm": beats["subBeatBpm"], "beatsPerBar": beats["beatsPerBar"],
        "musicalKey": spec.get("musical_key", "custom"),
        "beatTimes": beats["beatTimes"], "beatFrames": beats["beatFrames"], "barFrames": beats["barFrames"],
        "speechSegments": [{"sceneId": s["id"], "startFrame": s["startFrame"], "endFrame": s["endFrame"]} for s in scenes_meta],
        "scenes": scenes_meta, "words": all_words, "loudness": r128,
    }
    Path(args.timeline_json).parent.mkdir(parents=True, exist_ok=True)
    Path(args.timeline_json).write_text(json.dumps(timeline, indent=2), encoding="utf-8")
    render_audio_qc_png(master_loaded, voice_mono, bgm_stereo, duck_amt, timeline, r128, spec, args.qc_png)

    report = {
        "voice_wav": args.voice_wav, "out_wav": args.out_wav, "timeline_json": args.timeline_json, "qc_png": args.qc_png,
        "duration_sec": round(total_dur, 3), "total_frames": frame_cursor, "fps": fps,
        "alignment": align_stats, "loudness": r128, "slice_edge_rms": slice_rms_audit,
        "edge_clip_warnings": [s for s in slice_rms_audit if s["head30ms_rms"] > 0.015 or s["tail50ms_rms"] > 0.015],
    }
    Path(args.output).parent.mkdir(parents=True, exist_ok=True)
    Path(args.output).write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(f"Success! Audio timeline built ({total_dur:.2f}s, {frame_cursor}f) -> {args.output}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Audio DSP & contact-sheet helper via uv run.")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_tile = sub.add_parser("tile-sheet", help="Tile PNGs into a labeled editorial contact sheet.")
    p_tile.add_argument("--manifest", required=True)
    p_tile.add_argument("--out", required=True)
    p_tile.add_argument("--title", required=True)
    p_tile.add_argument("--cols", type=int, default=4)
    p_tile.add_argument("--accent", default="#C05834")

    p_am = sub.add_parser("align-master", help="Align voiceover, split on silence plateaus, master audio & write timeline.json.")
    p_am.add_argument("--spec", required=True)
    p_am.add_argument("--voice-wav", required=True)
    p_am.add_argument("--out-wav", required=True)
    p_am.add_argument("--timeline-json", required=True)
    p_am.add_argument("--qc-png", required=True)
    p_am.add_argument("--output", required=True)
    p_am.add_argument("--bgm", default="")
    p_am.add_argument("--sfx-wav", default="")
    p_am.add_argument("--slices-dir", default="")

    args = parser.parse_args()
    if args.cmd == "tile-sheet":
        run_tile_sheet(args)
    elif args.cmd == "align-master":
        run_align_master(args)


if __name__ == "__main__":
    main()
