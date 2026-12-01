# /// script
# requires-python = ">=3.11"
# ///
"""Unified CLI orchestrator for the Talking-Head Architectural Reel pipeline.

Subcommands mirror the 6-stage workflow (`audit-media`, `fetch-refs`,
`prep-media`, `segment-portrait`, `sfx-master`, `composite-reel`, `qa-verify`),
writing structured JSON outputs to `--output` and enforcing compliance gates.
"""

import argparse
import fcntl
from fractions import Fraction
import hashlib
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time
import wave
from pathlib import Path
from urllib import error as urllib_error
from urllib import parse as urllib_parse
from urllib import request as urllib_request

SR = 48000
VIDEO_EXTS = {".mp4", ".mov", ".m4v", ".mkv", ".webm"}
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".svg"}
SOCIAL_HOSTS = ("youtube.com", "youtu.be", "instagram.com", "facebook.com", "fb.watch", "tiktok.com")
SKILL_ROOT = Path(__file__).resolve().parent.parent

DEFAULT_SCENE_GRADES: dict[str, dict[str, str | None]] = {
    "s01": {"eq": "contrast=1.06:brightness=0.015:saturation=1.10:gamma=1.04:gamma_weight=0.40", "colorbalance": "rs=0.010:gs=0.004:bs=-0.008:rm=0.016:gm=0.005:bm=-0.012:rh=0.006:gh=0.002:bh=-0.006", "matte_refine": None},
    "s02": {"eq": "contrast=1.08:brightness=0.010:saturation=1.12:gamma=1.02:gamma_weight=0.45", "colorbalance": "rs=0.008:gs=0.004:bs=-0.008:rm=0.014:gm=0.005:bm=-0.012:rh=0.006:gh=0.003:bh=-0.005", "matte_refine": None},
    "s03": {"eq": "contrast=1.07:brightness=0.012:saturation=1.11:gamma=1.03:gamma_weight=0.45", "colorbalance": "rs=0.006:gs=0.003:bs=-0.006:rm=0.012:gm=0.004:bm=-0.010:rh=-0.003:gh=0.002:bh=0.006", "matte_refine": None},
    "s04a": {"eq": "contrast=1.07:brightness=0.016:saturation=1.10:gamma=1.04:gamma_weight=0.45", "colorbalance": "rs=0.010:gs=0.004:bs=-0.008:rm=0.015:gm=0.005:bm=-0.012:rh=0.005:gh=0.002:bh=-0.005", "matte_refine": None},
    "s04a_ent": {"eq": "contrast=1.08:brightness=0.008:saturation=1.15:gamma=1.03:gamma_weight=0.45", "colorbalance": "rs=-0.006:gs=0.004:bs=0.008:rm=0.012:gm=0.005:bm=-0.010:rh=0.010:gh=0.005:bh=-0.008", "matte_refine": None},
    "s04b": {"eq": "contrast=1.07:brightness=0.012:saturation=1.11:gamma=1.03:gamma_weight=0.45", "colorbalance": "rs=0.006:gs=0.003:bs=-0.006:rm=0.012:gm=0.004:bm=-0.010:rh=-0.003:gh=0.002:bh=0.006", "matte_refine": None},
    "s05": {"eq": "contrast=1.07:brightness=0.005:saturation=1.08:gamma=1.02:gamma_weight=0.40", "colorbalance": "rs=-0.004:gs=0.000:bs=0.006:rm=0.010:gm=0.004:bm=-0.008:rh=0.006:gh=0.003:bh=-0.005", "matte_refine": None},
    "s06": {"eq": "contrast=1.10:brightness=-0.008:saturation=1.16:gamma=0.98:gamma_weight=0.50", "colorbalance": "rs=-0.008:gs=0.002:bs=0.010:rm=0.010:gm=0.004:bm=-0.010:rh=0.004:gh=0.002:bh=-0.004", "matte_refine": None},
    "s07": {"eq": "contrast=1.08:brightness=0.016:saturation=1.13:gamma=1.04:gamma_weight=0.45", "colorbalance": "rs=0.008:gs=0.004:bs=-0.008:rm=0.015:gm=0.005:bm=-0.012:rh=0.005:gh=0.002:bh=-0.005", "matte_refine": None},
    "s08": {"eq": "contrast=1.07:brightness=0.020:saturation=1.11:gamma=1.04:gamma_weight=0.45", "colorbalance": "rs=-0.006:gs=-0.002:bs=0.002:rm=0.014:gm=0.004:bm=-0.012:rh=0.004:gh=0.002:bh=-0.004", "matte_refine": "lut=y='clip((val-22)*255/218,0,255)',gblur=sigma=0.42:steps=1"},
    "s09": {"eq": "contrast=1.06:brightness=0.012:saturation=1.09:gamma=1.03:gamma_weight=0.40", "colorbalance": "rs=-0.008:gs=-0.004:bs=-0.002:rm=0.015:gm=0.004:bm=-0.012:rh=0.004:gh=0.001:bh=-0.004", "matte_refine": "lut=y='clip((val-20)*255/220,0,255)',gblur=sigma=0.45:steps=1"},
}


class RateLimitError(Exception):
    """Raised when an HTTP endpoint exceeds configured rate limits after retries."""


class RateLimitedHttpClient:
    """Stdlib HTTP client enforcing cross-process file-locked rate limits."""

    LOCK_FILE = Path(tempfile.gettempdir()) / "arch_reel_http_rate.lock"

    def __init__(self, requests_per_second: float = 1.0):
        if requests_per_second <= 0:
            raise ValueError("--rate-limit must be > 0")
        self.rps = requests_per_second
        self.delay = 1.0 / requests_per_second

    def _wait_for_slot(self) -> None:
        self.LOCK_FILE.parent.mkdir(parents=True, exist_ok=True)
        with open(self.LOCK_FILE, "a+", encoding="utf-8") as lf:
            fcntl.flock(lf.fileno(), fcntl.LOCK_EX)
            try:
                lf.seek(0)
                raw = lf.read().strip()
                last_mono = float(raw) if raw else 0.0
                now = time.monotonic()
                wait = (last_mono + self.delay) - now
                if wait > 0:
                    time.sleep(wait)
                    now = time.monotonic()
                lf.seek(0)
                lf.truncate()
                lf.write(f"{now:.6f}")
                lf.flush()
            finally:
                fcntl.flock(lf.fileno(), fcntl.LOCK_UN)

    def fetch_bytes(self, url: str, retries: int = 3) -> tuple[bytes, dict]:
        headers = {"User-Agent": "TalkingHeadArchReel/1.0 (+local-archiver)"}
        for attempt in range(retries):
            self._wait_for_slot()
            req = urllib_request.Request(url, headers=headers)
            try:
                with urllib_request.urlopen(req, timeout=30) as resp:
                    return resp.read(), {"status": resp.status, "content_type": resp.headers.get("Content-Type", "")}
            except urllib_error.HTTPError as e:
                body = e.read().decode("utf-8", errors="replace")[:500]
                if e.code == 429:
                    wait = 2 ** attempt
                    print(f"Rate limited (429) on {url}, retrying in {wait}s ({attempt + 1}/{retries})...", file=sys.stderr)
                    if attempt == retries - 1:
                        raise RateLimitError(
                            f"HTTP 429 Too Many Requests from {url} (limit={self.rps} req/s) after {retries} retries. Body: {body}"
                        ) from e
                    time.sleep(wait)
                    continue
                if e.code >= 500:
                    wait = 2 ** attempt
                    print(f"Server error {e.code} on {url}, retrying in {wait}s ({attempt + 1}/{retries})...", file=sys.stderr)
                    if attempt == retries - 1:
                        raise RuntimeError(f"Server error {e.code} from {url} after {retries} retries. Body: {body}") from e
                    time.sleep(wait)
                    continue
                raise RuntimeError(f"HTTP {e.code} from {url}: {body}") from e
        raise RuntimeError(f"Failed fetching {url}")


def write_json(path: Path, data: dict | list) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")


def run_cmd(cmd: list[str], desc: str) -> subprocess.CompletedProcess:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"{desc} failed (exit {proc.returncode}): {' '.join(cmd)}\n{proc.stderr.strip()}")
    return proc


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while chunk := f.read(1 << 20):
            h.update(chunk)
    return h.hexdigest()


def ffprobe_json(path: Path, count_frames: bool = False) -> dict:
    cmd = ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json"]
    if count_frames:
        cmd.extend(["-count_packets"])
    cmd.append(str(path))
    return json.loads(run_cmd(cmd, f"ffprobe {path.name}").stdout)


def probe_ebur128(path: Path) -> dict:
    proc = run_cmd(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], f"ebur128 {path.name}")
    summary = proc.stderr.split("Summary:")[-1]
    mi = re.search(r"I:\s*([-\d.]+)\s*LUFS", summary)
    ml = re.search(r"LRA:\s*([-\d.]+)\s*LU", summary)
    mp = re.search(r"Peak:\s*([-\d.]+)\s*dBFS", summary)
    return {
        "integrated_lufs": float(mi.group(1)) if mi else None,
        "lra_lu": float(ml.group(1)) if ml else None,
        "peak_dbfs": float(mp.group(1)) if mp else None,
    }


def load_spec_or_fail(path: Path) -> dict:
    if not path.exists():
        raise FileNotFoundError(f"Required JSON file missing: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


# ---------------- Subcommand 1: audit-media ----------------

def cmd_audit_media(args: argparse.Namespace) -> int:
    in_dir = args.input_dir.resolve()
    if not in_dir.is_dir():
        raise NotADirectoryError(f"Input directory not found: {in_dir}")

    all_files = sorted(p for p in in_dir.rglob("*") if p.is_file() and p.name != ".DS_Store")
    ignored = [str(p) for p in all_files if p.suffix.lower() not in VIDEO_EXTS and p.suffix.lower() not in IMAGE_EXTS]
    media_files = [p for p in all_files if p.suffix.lower() in VIDEO_EXTS]
    truncated = len(media_files) > args.limit
    selected = media_files[: args.limit]

    entries = []
    for p in selected:
        info = ffprobe_json(p)
        v_stream = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), None)
        a_stream = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), None)
        rotation = None
        for sd in (v_stream or {}).get("side_data_list", []):
            if "rotation" in sd:
                rotation = sd["rotation"]
        lufs = probe_ebur128(p) if a_stream else None
        entries.append({
            "path": str(p),
            "sizeBytes": p.stat().st_size,
            "sha256": sha256_file(p),
            "durationSec": float(info.get("format", {}).get("duration") or 0.0),
            "video": {
                "codec": v_stream.get("codec_name"),
                "width": v_stream.get("width"),
                "height": v_stream.get("height"),
                "rFrameRate": v_stream.get("r_frame_rate"),
                "avgFrameRate": v_stream.get("avg_frame_rate"),
                "rotation": rotation,
            } if v_stream else None,
            "audio": {
                "codec": a_stream.get("codec_name"),
                "sampleRate": int(a_stream.get("sample_rate") or 0),
                "lufs": lufs,
            } if a_stream else None,
        })

    report = {
        "inputDir": str(in_dir),
        "limit": args.limit,
        "totalVideoCount": len(media_files),
        "truncated": truncated,
        "ignoredFiles": ignored,
        "videos": entries,
    }
    write_json(args.output, report)
    print(f"Success! Audited {len(entries)}/{len(media_files)} videos -> {args.output}")
    return 0


# ---------------- Subcommand 2: fetch-refs ----------------

def cmd_fetch_refs(args: argparse.Namespace) -> int:
    raw = args.urls_file.read_text(encoding="utf-8").strip()
    urls = json.loads(raw) if raw.lstrip().startswith("[") else [u.strip() for u in raw.splitlines() if u.strip() and not u.strip().startswith("#")]
    urls = urls[: args.limit]
    args.out_dir.mkdir(parents=True, exist_ok=True)

    client = RateLimitedHttpClient(requests_per_second=args.rate_limit)
    results = []
    for idx, url in enumerate(urls):
        parsed = urllib_parse.urlparse(url)
        host = parsed.netloc.lower()
        if any(sh in host for sh in SOCIAL_HOSTS):
            if not shutil.which("yt-dlp"):
                raise RuntimeError(f"yt-dlp is required to download social video reference: {url}")
            out_tpl = str(args.out_dir / f"ref_{idx:02d}_%(id)s.%(ext)s")
            run_cmd([
                "yt-dlp", "--no-playlist", "--write-info-json", "--sleep-requests", "1.5",
                "--sleep-interval", "2", "--max-sleep-interval", "5", "--retries", "3",
                "-f", "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b", "--merge-output-format", "mp4",
                "-o", out_tpl, url,
            ], f"yt-dlp {url}")
            results.append({"url": url, "kind": "social_video", "status": "downloaded", "dir": str(args.out_dir)})
        else:
            data, meta = client.fetch_bytes(url)
            name = Path(parsed.path).name or f"page_{idx:02d}.html"
            if "." not in name:
                name = f"{name}.html"
            dest = args.out_dir / f"{idx:02d}_{name}"
            dest.write_bytes(data)
            results.append({"url": url, "kind": "http_asset", "file": str(dest), "bytes": len(data), **meta})

    write_json(args.output, {"count": len(results), "rateLimitRps": args.rate_limit, "items": results})
    print(f"Success! Fetched {len(results)} references -> {args.output}")
    return 0


# ---------------- Subcommand 3: prep-media ----------------

def _norm_video(src: Path, start_s: float, frames: int, out_path: Path, fps: int, crop_expr: str | None) -> None:
    vf = crop_expr or "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
    run_cmd([
        "ffmpeg", "-y", "-v", "error", "-ss", f"{start_s:.6f}", "-i", str(src), "-an",
        "-fps_mode", "cfr", "-r", str(fps), "-frames:v", str(frames), "-vf", vf,
        "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-movflags", "+faststart", str(out_path),
    ], f"normalize video {out_path.name}")


def _prep_voice_part(src: Path, start_s: float, frames: int, fps: int, lufs_target: float, out_wav: Path, tmp_dir: Path) -> None:
    dur = frames / fps
    tmp_clean = tmp_dir / f"{out_wav.stem}_clean.wav"
    run_cmd([
        "ffmpeg", "-y", "-v", "error", "-ss", f"{start_s:.6f}", "-t", f"{dur:.6f}", "-i", str(src), "-vn",
        "-af", f"aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,highpass=f=85,afftdn=nf=-22,acompressor=threshold=-18dB:ratio=3:attack=5:release=60",
        "-c:a", "pcm_s16le", "-ar", str(SR), "-ac", "2", str(tmp_clean),
    ], f"clean audio {out_wav.name}")

    p = run_cmd(["ffmpeg", "-i", str(tmp_clean), "-af", f"loudnorm=I={lufs_target}:TP=-1.5:LRA=5:print_format=json", "-f", "null", "-"], "loudnorm pass1")
    st = json.loads(p.stderr[p.stderr.rfind("{"):p.stderr.rfind("}") + 1])
    af = (
        f"loudnorm=I={lufs_target}:TP=-1.5:LRA=5:measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
        f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}:linear=true,"
        f"aresample={SR},afade=t=in:d=0.010,afade=t=out:st={max(0.0, dur - 0.012):.6f}:d=0.012,apad,atrim=0:{dur:.6f}"
    )
    run_cmd(["ffmpeg", "-y", "-v", "error", "-i", str(tmp_clean), "-af", af, "-c:a", "pcm_s16le", "-ar", str(SR), "-ac", "2", str(out_wav)], f"loudnorm pass2 {out_wav.name}")


def cmd_prep_media(args: argparse.Namespace) -> int:
    if args.allow_time_stretch:
        raise RuntimeError("Compliance failure: `atempo` time-stretching is strictly forbidden; record or trim cleanly instead.")

    spec = load_spec_or_fail(args.spec)
    for req_field in ("project", "developer", "rera", "siteAddress"):
        if not str(spec.get(req_field, "")).strip():
            raise RuntimeError(f"Compliance failure: spec missing required verified field `{req_field}`.")

    fps = args.fps
    samples_per_frame = SR // fps
    work = args.work_dir.resolve()
    clips_dir, voice_dir, tmp_dir = work / "media_prep/clips", work / "media_prep/voice", work / "media_prep/_tmp"
    for d in (clips_dir, voice_dir, tmp_dir):
        d.mkdir(parents=True, exist_ok=True)

    timeline_scenes = []
    voice_stems = []
    global_frame = 0
    global_triggers = {}

    for sc in spec["scenes"]:
        sid = str(sc["id"])
        frames = int(sc["frames"])
        dur = frames / fps
        clip_rel = None
        if sc.get("videoSegments"):
            part_paths = []
            for p_idx, seg in enumerate(sc["videoSegments"]):
                part = tmp_dir / f"{sid}_v{p_idx}.mp4"
                _norm_video(Path(seg["source"]), float(seg["startSec"]), int(seg["frames"]), part, fps, seg.get("cropVf"))
                part_paths.append(part)
            clip_abs = clips_dir / f"{sid}.mp4"
            if len(part_paths) == 1:
                shutil.copy2(part_paths[0], clip_abs)
            else:
                lst = tmp_dir / f"{sid}_concat.txt"
                lst.write_text("\n".join(f"file '{p}'" for p in part_paths) + "\n", encoding="utf-8")
                run_cmd(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", "-movflags", "+faststart", str(clip_abs)], f"concat {sid}")
            clip_rel = f"media_prep/clips/{sid}.mp4"

        voice_rel = None
        v_out = voice_dir / f"{sid}.wav"
        if sc.get("audioSource"):
            aset = sc["audioSource"]
            _prep_voice_part(Path(aset["source"]), float(aset["startSec"]), frames, fps, args.lufs_target, v_out, tmp_dir)
            voice_rel = f"media_prep/voice/{sid}.wav"
        else:
            run_cmd(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo", "-t", f"{dur:.6f}", "-c:a", "pcm_s16le", str(v_out)], f"silence {sid}")
        with wave.open(str(v_out), "rb") as wf:
            if wf.getnframes() != frames * samples_per_frame:
                raise RuntimeError(f"Audio sample mismatch in {v_out}: {wf.getnframes()} != {frames * samples_per_frame}")
        voice_stems.append(v_out)

        triggers = {k: int(v) for k, v in (sc.get("triggers") or {}).items()}
        for k, lf in triggers.items():
            global_triggers[f"{sid}_{k}"] = global_frame + lf

        words = []
        for w, t0, t1 in sc.get("rawWords") or []:
            ls, le = max(0, int(round(t0 * fps))), max(1, int(round(t1 * fps)))
            words.append({
                "word": w, "start": round(global_frame / fps + t0, 3), "end": round(global_frame / fps + t1, 3),
                "startFrame": global_frame + ls, "endFrame": global_frame + le,
                "localStartFrame": ls, "localEndFrame": le, "scene": sid,
            })

        timeline_scenes.append({
            "id": sid, "code": sc.get("code", sid.upper()), "title": sc.get("title", ""),
            "start": round(global_frame / fps, 3), "end": round((global_frame + frames) / fps, 3),
            "startFrame": global_frame, "endFrame": global_frame + frames, "durationFrames": frames,
            "segmented": bool(sc.get("segmented", False)), "hasSpeech": bool(sc.get("audioSource")),
            "clipPath": clip_rel, "voicePath": voice_rel, "text": sc.get("text", ""),
            "triggers": triggers, "words": words, "cutaways": sc.get("cutaways"), "brollClips": sc.get("brollClips"),
        })
        global_frame += frames

    voice_full = work / "media_prep/voice_full.wav"
    v_lst = tmp_dir / "voice_concat.txt"
    v_lst.write_text("\n".join(f"file '{p}'" for p in voice_stems) + "\n", encoding="utf-8")
    run_cmd(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(v_lst), "-c", "copy", str(voice_full)], "concat voice_full")

    tl = {
        "project": spec["project"], "developer": spec["developer"], "rera": spec["rera"], "siteAddress": spec["siteAddress"],
        "fps": fps, "width": 1080, "height": 1920, "duration": round(global_frame / fps, 6),
        "totalFrames": global_frame, "globalTriggers": global_triggers, "scenes": timeline_scenes,
    }
    tl_path = work / "src/timeline.json"
    write_json(tl_path, tl)
    write_json(args.output, {"timeline": str(tl_path), "voiceFull": str(voice_full), "totalFrames": global_frame, "sceneCount": len(timeline_scenes)})
    print(f"Success! Prepped {len(timeline_scenes)} scenes ({global_frame}f) -> {tl_path}")
    return 0


# ---------------- Subcommand 4: segment-portrait ----------------

def _ensure_swift_binary() -> Path:
    swift_src = SKILL_ROOT / "scripts/segment_clip.swift"
    cache_dir = Path.home() / ".cache/talking-head-arch-reel"
    cache_dir.mkdir(parents=True, exist_ok=True)
    bin_path = cache_dir / "segment_clip"
    if not bin_path.exists() or swift_src.stat().st_mtime > bin_path.stat().st_mtime:
        run_cmd(["swiftc", "-O", str(swift_src), "-o", str(bin_path)], "compile segment_clip.swift")
    return bin_path


def cmd_segment_portrait(args: argparse.Namespace) -> int:
    has_macos_vision = platform.system() == "Darwin" and shutil.which("swiftc") is not None
    jobs = json.loads(args.batch_manifest.read_text(encoding="utf-8")) if args.batch_manifest else [{
        "input": str(args.input), "output": str(args.out_matte),
        "proof": str(args.proof_out) if args.proof_out else None,
        "quality": args.quality, "blur_radius": args.blur_radius, "gamma": args.gamma, "toe": args.toe,
        "zero_left_px": args.zero_left_px, "zero_right_px": args.zero_right_px, "keep_main": args.keep_main,
    }]

    completed = []
    if has_macos_vision:
        bin_path = _ensure_swift_binary()
        for job in jobs:
            cmd = [
                str(bin_path), "--input", job["input"], "--output", job["output"],
                "--quality", str(job.get("quality", args.quality)),
                "--blur-radius", str(job.get("blur_radius", args.blur_radius)),
                "--gamma", str(job.get("gamma", args.gamma)), "--toe", str(job.get("toe", args.toe)),
                "--zero-left-px", str(job.get("zero_left_px", args.zero_left_px)),
                "--zero-right-px", str(job.get("zero_right_px", args.zero_right_px)),
            ]
            if job.get("proof"):
                cmd.extend(["--proof", job["proof"]])
            if job.get("keep_main", args.keep_main):
                cmd.append("--keep-main")
            run_cmd(cmd, f"segment {Path(job['input']).name}")
            completed.append({"backend": "apple_vision", **job})
    elif args.fallback == "hyperframes" and shutil.which("npx"):
        for job in jobs:
            run_cmd(["npx", "hyperframes", "remove-background", job["input"], "-o", job["output"]], f"hyperframes matte {job['input']}")
            completed.append({"backend": "hyperframes_rembg", **job})
    else:
        raise RuntimeError("Native Apple Vision (macOS + swiftc) unavailable; re-run with `--fallback hyperframes` after CFR normalization.")

    write_json(args.output, {"jobs": completed})
    print(f"Success! Segmented {len(completed)} portrait clip(s) -> {args.output}")
    return 0


# ---------------- Subcommand 5: sfx-master ----------------

def cmd_sfx_master(args: argparse.Namespace) -> int:
    tl = load_spec_or_fail(args.timeline)
    expected_samples = int(round((int(tl["totalFrames"]) / float(tl["fps"])) * SR))
    work = args.work_dir.resolve()
    work.mkdir(parents=True, exist_ok=True)
    bed_wav, sfx_wav, cue_log, synth_meta = work / "music_bed.wav", work / "sfx_stem.wav", work / "sfx_cue_log.json", work / "synth_meta.json"

    run_cmd([
        "uv", "run", str(SKILL_ROOT / "scripts/sfx_synth.py"),
        "--timeline", str(args.timeline), "--out-bed", str(bed_wav), "--out-sfx", str(sfx_wav),
        "--out-log", str(cue_log), "--bpm", str(args.bpm), "--transpose", str(args.transpose), "--output", str(synth_meta),
    ], "sfx_synth")

    ducked_wav, premaster_wav, master_wav = work / "music_ducked.wav", work / "premaster.wav", work / "master_audio.wav"
    run_cmd([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(bed_wav), "-i", str(args.voice_wav),
        "-filter_complex", (
            f"[0:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,volume=2.8dB,apad[bed];"
            f"[1:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,apad[sc];"
            f"[bed][sc]sidechaincompress=threshold=0.028:ratio=3.5:attack=14:release=180:knee=4:link=average,"
            f"apad,atrim=start_sample=0:end_sample={expected_samples}[ducked]"
        ),
        "-map", "[ducked]", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(ducked_wav),
    ], "sidechain duck bed")

    run_cmd([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(args.voice_wav), "-i", str(ducked_wav), "-i", str(sfx_wav),
        "-filter_complex", f"[0:a][1:a][2:a]amix=inputs=3:weights=1.0 0.90 0.86:normalize=0:dropout_transition=0,apad,atrim=start_sample=0:end_sample={expected_samples}[m]",
        "-map", "[m]", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(premaster_wav),
    ], "mix stems")

    p1 = run_cmd(["ffmpeg", "-i", str(premaster_wav), "-af", f"loudnorm=I={args.target_lufs}:TP={args.max_peak}:LRA=4:print_format=json", "-f", "null", "-"], "master loudnorm pass1")
    st = json.loads(p1.stderr[p1.stderr.rfind("{"):p1.stderr.rfind("}") + 1])
    run_cmd([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(premaster_wav),
        "-af", (
            f"loudnorm=I={args.target_lufs}:TP={args.max_peak}:LRA=4:measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
            f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}:linear=true,"
            f"apad,atrim=start_sample=0:end_sample={expected_samples}"
        ),
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(master_wav),
    ], "master loudnorm pass2")

    metrics = probe_ebur128(master_wav)
    report = {"masterWav": str(master_wav), "cueLog": str(cue_log), "expectedSamples": expected_samples, **metrics}
    write_json(args.output, report)
    print(f"Success! Mastered {master_wav.name} ({metrics['integrated_lufs']} LUFS, peak {metrics['peak_dbfs']} dBFS) -> {args.output}")
    return 0


# ---------------- Subcommand 6: composite-reel ----------------

def _grade_chain(grades: dict, key: str) -> str:
    g = grades.get(key)
    if not g:
        return "format=yuv420p"
    return f"eq={g['eq']},colorbalance={g['colorbalance']},format=yuv420p"


def _cutout_match_chain(grades: dict, tl: dict) -> str:
    """Apply optional per-scene cutout studio bounce (e.g. s08 map / s09 cyclorama) by frame."""
    clauses = []
    for sc in tl.get("scenes", []):
        sid = str(sc["id"])
        flt = (grades.get(sid) or {}).get("cutout_filter")
        if flt:
            s_off = int((grades.get(sid) or {}).get("cutout_offset_frames", 0))
            sf = int(sc["startFrame"]) + s_off
            ef = int(sc["endFrame"]) - 1
            clauses.append(f"{flt}:enable='between(n,{sf},{ef})'")
    return ",".join(clauses) + "," if clauses else ""


def cmd_composite_reel(args: argparse.Namespace) -> int:
    tl = load_spec_or_fail(args.timeline)
    grades = load_spec_or_fail(args.grades_json) if args.grades_json else DEFAULT_SCENE_GRADES
    proj = args.project_dir.resolve()
    alpha_dir = args.alpha_dir.resolve()
    total_frames, fps, w, h = int(tl["totalFrames"]), int(tl["fps"]), int(tl["width"]), int(tl["height"])

    b_in, b_flt, b_refs, b_idx, b_sum = [], [], [], 0, 0
    a_in, a_flt, a_refs, a_idx, a_sum = [], [], [], 0, 0

    def black_seg(frames: int, pix: str, tag: str, flt: list, refs: list) -> int:
        flt.append(f"color=c=black:s={w}x{h}:r={fps}:d={frames / fps:.6f},trim=start_frame=0:end_frame={frames},setpts=PTS-STARTPTS,format={pix}[{tag}]")
        refs.append(f"[{tag}]")
        return frames

    for sc in tl["scenes"]:
        sid, dur_f, seg = str(sc["id"]), int(sc["durationFrames"]), bool(sc.get("segmented", False))
        clip_rel, cutaways = sc.get("clipPath"), sc.get("cutaways") or []
        if not clip_rel:
            b_sum += black_seg(dur_f, "yuv420p", f"b_{sid}", b_flt, b_refs)
        elif not cutaways or not any(c.get("type") == "broll_video" for c in cutaways):
            clip = Path(clip_rel) if Path(clip_rel).is_absolute() else proj / clip_rel
            b_in.extend(["-i", str(clip)])
            b_flt.append(f"[{b_idx}:v]trim=start_frame=0:end_frame={dur_f},setpts=PTS-STARTPTS,fps={fps},{_grade_chain(grades, sid)}[b_{sid}]")
            b_refs.append(f"[b_{sid}]")
            b_idx += 1
            b_sum += dur_f
        else:
            ent = next(c for c in cutaways if c.get("type") == "broll_video")
            cs, ce = int(ent["localStartFrame"]), int(ent["localEndFrame"])
            main_clip = Path(clip_rel) if Path(clip_rel).is_absolute() else proj / clip_rel
            ent_clip = Path(ent["clipPath"]) if Path(ent["clipPath"]).is_absolute() else proj / ent["clipPath"]
            ai, ei = b_idx, b_idx + 1
            b_in.extend(["-i", str(main_clip), "-i", str(ent_clip)])
            b_idx += 2
            b_flt.append(f"[{ai}:v]split=2[sp1_{sid}][sp2_{sid}]")
            b_flt.append(f"[sp1_{sid}]trim=start_frame=0:end_frame={cs},setpts=PTS-STARTPTS,fps={fps},{_grade_chain(grades, sid)}[bp1_{sid}]")
            b_flt.append(f"[{ei}:v]trim=start_frame=0:end_frame={ce - cs},setpts=PTS-STARTPTS,fps={fps},{_grade_chain(grades, f'{sid}_ent')}[bent_{sid}]")
            b_flt.append(f"[sp2_{sid}]trim=start_frame={ce}:end_frame={dur_f},setpts=PTS-STARTPTS,fps={fps},{_grade_chain(grades, sid)}[bp3_{sid}]")
            b_refs.extend([f"[bp1_{sid}]", f"[bent_{sid}]", f"[bp3_{sid}]"])
            b_sum += dur_f

        if not seg:
            a_sum += black_seg(dur_f, "gray", f"a_{sid}", a_flt, a_refs)
        else:
            mp = alpha_dir / f"{sid}_matte.mkv"
            if not mp.exists():
                raise FileNotFoundError(f"Missing matte: {mp}")
            ref_flt = (grades.get(sid) or {}).get("matte_refine")
            step = f"{ref_flt}," if ref_flt else ""
            a_in.extend(["-i", str(mp)])
            mi = a_idx
            a_idx += 1
            if not cutaways:
                a_flt.append(f"[{mi}:v]trim=start_frame=0:end_frame={dur_f},setpts=PTS-STARTPTS,fps={fps},{step}format=gray[a_{sid}]")
                a_refs.append(f"[a_{sid}]")
                a_sum += dur_f
            else:
                cs = min(int(c["localStartFrame"]) for c in cutaways)
                ce = max(int(c["localEndFrame"]) for c in cutaways)
                a_flt.append(f"[{mi}:v]split=2[ms1_{sid}][ms2_{sid}]")
                a_flt.append(f"[ms1_{sid}]trim=start_frame=0:end_frame={cs},setpts=PTS-STARTPTS,fps={fps},{step}format=gray[ap1_{sid}]")
                a_refs.append(f"[ap1_{sid}]")
                a_sum += cs + black_seg(ce - cs, "gray", f"acz_{sid}", a_flt, a_refs)
                a_flt.append(f"[ms2_{sid}]trim=start_frame={ce}:end_frame={dur_f},setpts=PTS-STARTPTS,fps={fps},{step}format=gray[ap3_{sid}]")
                a_refs.append(f"[ap3_{sid}]")
                a_sum += dur_f - ce

    if b_sum != total_frames or a_sum != total_frames:
        raise RuntimeError(f"Frame parity mismatch: base={b_sum}, alpha={a_sum}, timeline={total_frames}")

    base_mkv, alpha_mkv = alpha_dir / "_tmp_base.mkv", alpha_dir / "_tmp_alpha.mkv"
    run_cmd([
        "ffmpeg", "-hide_banner", "-loglevel", "warning", "-y", *b_in,
        "-filter_complex", ";".join(b_flt) + ";" + "".join(b_refs) + f"concat=n={len(b_refs)}:v=1:a=0[vout]",
        "-map", "[vout]", "-c:v", "ffv1", "-level", "3", "-g", "1", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(base_mkv),
    ], "build lossless base")
    run_cmd([
        "ffmpeg", "-hide_banner", "-loglevel", "warning", "-y", *a_in,
        "-filter_complex", ";".join(a_flt) + ";" + "".join(a_refs) + f"concat=n={len(a_refs)}:v=1:a=0[vout]",
        "-map", "[vout]", "-c:v", "ffv1", "-level", "3", "-g", "1", "-pix_fmt", "gray", str(alpha_mkv),
    ], "build lossless alpha")

    cutout_bounce = _cutout_match_chain(grades, tl)
    fc = (
        "[0:v]setpts=PTS-STARTPTS,split=2[b1][b2];[b1]format=rgba[base];"
        "[1:v]setpts=PTS-STARTPTS,format=rgba[pa];[base][pa]overlay=0:0:format=rgb:shortest=1[l12];"
        f"[b2]{cutout_bounce}format=rgba[fg_rgb];[2:v]setpts=PTS-STARTPTS,format=gray[fg_a];"
        "[fg_rgb][fg_a]alphamerge[cut];[l12][cut]overlay=0:0:format=rgb:shortest=1[l123];"
        "[3:v]setpts=PTS-STARTPTS,format=rgba[pb];[l123][pb]overlay=0:0:format=rgb:shortest=1[l1234];"
        "[4:v]setpts=PTS-STARTPTS,format=rgba[pc];[l1234][pc]overlay=0:0:format=rgb:shortest=1,"
        "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[vout]"
    )
    args.out_mp4.parent.mkdir(parents=True, exist_ok=True)
    run_cmd([
        "ffmpeg", "-hide_banner", "-loglevel", "warning", "-y",
        "-i", str(base_mkv), "-i", str(args.pass_a), "-i", str(alpha_mkv),
        "-i", str(args.pass_b), "-i", str(args.pass_c), "-i", str(args.audio_wav),
        "-filter_complex", fc, "-map", "[vout]", "-map", "5:a",
        "-c:v", "libx264", "-profile:v", "high", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
        "-c:a", "aac", "-b:a", "256k", "-ar", str(SR), "-ac", "2", "-movflags", "+faststart",
        str(args.out_mp4),
    ], "composite final 5-layer MP4")

    write_json(args.output, {"outMp4": str(args.out_mp4), "sha256": sha256_file(args.out_mp4), "bytes": args.out_mp4.stat().st_size})
    print(f"Success! Composited final reel -> {args.out_mp4}")
    return 0


# ---------------- Subcommand 7: qa-verify ----------------

def cmd_qa_verify(args: argparse.Namespace) -> int:
    vid = args.video.resolve()
    if not vid.exists():
        raise FileNotFoundError(f"Video not found: {vid}")
    qa_dir = args.qa_dir.resolve()
    stills_dir = qa_dir / "stills"
    stills_dir.mkdir(parents=True, exist_ok=True)

    probe = ffprobe_json(vid)
    v = next((s for s in probe.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in probe.get("streams", []) if s.get("codec_type") == "audio"), None)
    if not v or not a:
        raise RuntimeError(f"Missing video/audio stream in {vid}")

    nb_frames = int(v.get("nb_frames") or 0)
    fps = float(Fraction(v.get("r_frame_rate", "30/1")))
    lufs = probe_ebur128(vid)
    sha = sha256_file(vid)

    failures = []
    if v.get("width") != 1080 or v.get("height") != 1920:
        failures.append(f"Expected 1080x1920, got {v.get('width')}x{v.get('height')}")
    if v.get("pix_fmt") != "yuv420p" or v.get("color_space") != "bt709" or v.get("color_range") != "tv":
        failures.append(f"Color compliance failed: pix={v.get('pix_fmt')} cs={v.get('color_space')} range={v.get('color_range')}")
    if a.get("sample_rate") != str(SR) or int(a.get("channels") or 0) != 2:
        failures.append(f"Audio format failed: sr={a.get('sample_rate')} ch={a.get('channels')}")
    if lufs["integrated_lufs"] is None or abs(lufs["integrated_lufs"] - args.target_lufs) > args.lufs_tol:
        failures.append(f"Loudness {lufs['integrated_lufs']} LUFS outside {args.target_lufs} +/- {args.lufs_tol}")
    if lufs["peak_dbfs"] is None or lufs["peak_dbfs"] > args.max_peak:
        failures.append(f"Peak {lufs['peak_dbfs']} dBFS exceeds {args.max_peak} dBFS")

    if args.frames:
        frames = [int(x.strip()) for x in args.frames.split(",") if x.strip()]
    else:
        n = max(1, args.sample_count)
        frames = [min(nb_frames - 1, round(i * (nb_frames - 1) / max(1, n - 1))) for i in range(n)]

    still_paths = []
    for f in frames:
        out_png = stills_dir / f"f{f:04d}.png"
        run_cmd(["ffmpeg", "-y", "-v", "error", "-ss", f"{f / fps:.6f}", "-i", str(vid), "-frames:v", "1", str(out_png)], f"extract frame {f}")
        still_paths.append(out_png)

    cols = min(6, len(still_paths))
    rows = (len(still_paths) + cols - 1) // cols
    in_args = [x for p in still_paths for x in ("-i", str(p))]
    sc_flt = ";".join(f"[{i}:v]scale=360:640,setsar=1[s{i}]" for i in range(len(still_paths)))
    cat_flt = "".join(f"[s{i}]" for i in range(len(still_paths)))
    contact_path = qa_dir / "qa_final_contact.png"
    run_cmd([
        "ffmpeg", "-y", "-v", "error", *in_args,
        "-filter_complex", f"{sc_flt};{cat_flt}concat=n={len(still_paths)}:v=1:a=0,tile={cols}x{rows}:padding=6:color=#26262B[out]",
        "-map", "[out]", "-frames:v", "1", str(contact_path),
    ], "build QA contact sheet")

    report = {
        "passed": len(failures) == 0,
        "failures": failures,
        "video": str(vid),
        "sizeBytes": vid.stat().st_size,
        "sha256": sha,
        "videoStream": {k: v.get(k) for k in ("codec_name", "profile", "width", "height", "pix_fmt", "color_range", "color_space", "r_frame_rate", "nb_frames", "bit_rate")},
        "audioStream": {k: a.get(k) for k in ("codec_name", "profile", "sample_rate", "channels", "bit_rate")},
        "loudness": lufs,
        "contactSheet": str(contact_path),
        "sampledFrames": frames,
    }
    write_json(args.output, report)
    if failures:
        print(f"QA FAILED: {failures}", file=sys.stderr)
        return 1
    print(f"Success! QA PASSED ({nb_frames}f, {lufs['integrated_lufs']} LUFS, {sha[:12]}...) -> {args.output}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Talking-Head Architectural Reel pipeline CLI.")
    sub = p.add_subparsers(dest="command", required=True)

    pa = sub.add_parser("audit-media", help="Probe raw videos, LUFS, and hashes into JSON")
    pa.add_argument("--input-dir", required=True, type=Path)
    pa.add_argument("--limit", required=True, type=int, help="Explicit max file count (no silent caps)")
    pa.add_argument("--output", required=True, type=Path)

    pf = sub.add_parser("fetch-refs", help="Rate-limited fetch of reference videos & web assets")
    pf.add_argument("--urls-file", required=True, type=Path)
    pf.add_argument("--out-dir", required=True, type=Path)
    pf.add_argument("--limit", required=True, type=int, help="Explicit max URLs to process")
    pf.add_argument("--rate-limit", type=float, default=1.0, help="Max requests/sec for HTTP fetches")
    pf.add_argument("--output", required=True, type=Path)

    pp = sub.add_parser("prep-media", help="Zero-atempo dialogue clean + CFR 1080x1920 prep + timeline.json")
    pp.add_argument("--spec", required=True, type=Path)
    pp.add_argument("--work-dir", required=True, type=Path)
    pp.add_argument("--fps", type=int, default=30)
    pp.add_argument("--lufs-target", type=float, default=-15.0)
    pp.add_argument("--allow-time-stretch", action="store_true")
    pp.add_argument("--output", required=True, type=Path)

    ps = sub.add_parser("segment-portrait", help="Extract high-res foreground portrait mattes")
    ps.add_argument("--batch-manifest", type=Path)
    ps.add_argument("--input", type=Path)
    ps.add_argument("--out-matte", type=Path)
    ps.add_argument("--proof-out", type=Path)
    ps.add_argument("--quality", choices=("accurate", "balanced"), default="accurate")
    ps.add_argument("--blur-radius", type=float, default=0.65)
    ps.add_argument("--gamma", type=float, default=1.0)
    ps.add_argument("--toe", type=float, default=0.01)
    ps.add_argument("--zero-left-px", type=int, default=0)
    ps.add_argument("--zero-right-px", type=int, default=0)
    ps.add_argument("--keep-main", action="store_true")
    ps.add_argument("--fallback", choices=("fail", "hyperframes"), default="fail")
    ps.add_argument("--output", required=True, type=Path)

    pm = sub.add_parser("sfx-master", help="Synthesize bed/SFX, sidechain duck, and 2-pass R128 master")
    pm.add_argument("--timeline", required=True, type=Path)
    pm.add_argument("--voice-wav", required=True, type=Path)
    pm.add_argument("--work-dir", required=True, type=Path)
    pm.add_argument("--bpm", type=float, default=118.0)
    pm.add_argument("--transpose", type=int, default=0)
    pm.add_argument("--target-lufs", type=float, default=-14.0)
    pm.add_argument("--max-peak", type=float, default=-1.0)
    pm.add_argument("--output", required=True, type=Path)

    pc = sub.add_parser("composite-reel", help="Assemble 5-layer FFmpeg matte composite & encode BT.709 MP4")
    pc.add_argument("--timeline", required=True, type=Path)
    pc.add_argument("--project-dir", required=True, type=Path)
    pc.add_argument("--pass-a", required=True, type=Path)
    pc.add_argument("--pass-b", required=True, type=Path)
    pc.add_argument("--pass-c", required=True, type=Path)
    pc.add_argument("--alpha-dir", required=True, type=Path)
    pc.add_argument("--audio-wav", required=True, type=Path)
    pc.add_argument("--grades-json", type=Path)
    pc.add_argument("--out-mp4", required=True, type=Path)
    pc.add_argument("--output", required=True, type=Path)

    pq = sub.add_parser("qa-verify", help="Verify MP4 specs, LUFS/peak, SHA-256, and generate contact sheet")
    pq.add_argument("--video", required=True, type=Path)
    pq.add_argument("--frames", help="Comma-separated exact frame indices to inspect")
    pq.add_argument("--sample-count", type=int, help="Explicit count of evenly-spaced frames if --frames omitted")
    pq.add_argument("--qa-dir", required=True, type=Path)
    pq.add_argument("--target-lufs", type=float, default=-14.0)
    pq.add_argument("--lufs-tol", type=float, default=0.5)
    pq.add_argument("--max-peak", type=float, default=-1.0)
    pq.add_argument("--output", required=True, type=Path)

    return p


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    handlers = {
        "audit-media": cmd_audit_media,
        "fetch-refs": cmd_fetch_refs,
        "prep-media": cmd_prep_media,
        "segment-portrait": cmd_segment_portrait,
        "sfx-master": cmd_sfx_master,
        "composite-reel": cmd_composite_reel,
        "qa-verify": cmd_qa_verify,
    }
    try:
        if args.command == "segment-portrait" and not args.batch_manifest and not (args.input and args.out_matte):
            parser.error("segment-portrait requires either --batch-manifest or both --input and --out-matte")
        if args.command == "qa-verify" and not args.frames and args.sample_count is None:
            parser.error("qa-verify requires either --frames or explicit --sample-count")
        return handlers[args.command](args)
    except Exception as exc:
        print(f"ERROR [{args.command}]: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
