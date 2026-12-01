# /// script
# requires-python = ">=3.11"
# ///
"""Unified stdlib CLI orchestrator for the `editorial-3d-brand-film` workflow.

Subcommands:
  analyze-refs   Download/analyze style reference clips (`yt-dlp` or local MP4) + generate contact sheets
  audit-brand    Rate-limited client URL fetch & local brand asset inventory
  fetch-vo       Quota-protected, overwrite-locked TTS voiceover fetcher (Sarvam AI & ElevenLabs)
  audio-align    Delegates to `uv run audio_dsp.py align-master` (Whisper DP + plateau split + -14 LUFS)
  qa-verify      Post-render ffprobe, EBU R128 loudness, AAC demux, and decoded-frame contact sheet

All subcommands write structured JSON to `--output` and fail loudly with actionable errors.
"""

from __future__ import annotations

import argparse
import base64
import fcntl
import hashlib
import html
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time
from urllib import error as urllib_error
from urllib import parse as urllib_parse
from urllib import request as urllib_request
import wave

SKILL_ROOT = Path(__file__).resolve().parent.parent
AUDIO_DSP_PY = SKILL_ROOT / "scripts" / "audio_dsp.py"
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".svg"}
VIDEO_EXTS = {".mp4", ".mov", ".m4v", ".webm"}
DOC_EXTS = {".pdf", ".txt", ".md"}


class RateLimitError(Exception):
    """Raised when an external API exceeds rate limits after exponential backoff retries."""


class RateLimitedHttpClient:
    """Stdlib HTTP client enforcing cross-process `fcntl` file-locked rate limits."""

    LOCK_FILE = Path(tempfile.gettempdir()) / "editorial_brand_film_rate.lock"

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

    def request_bytes(
        self,
        url: str,
        method: str = "GET",
        data: bytes | None = None,
        headers: dict[str, str] | None = None,
        retries: int = 3,
        timeout: int = 60,
    ) -> tuple[bytes, dict]:
        hdrs = {"User-Agent": "EditorialBrandFilmCLI/1.0"}
        if headers:
            hdrs.update(headers)
        for attempt in range(retries):
            self._wait_for_slot()
            req = urllib_request.Request(url, data=data, headers=hdrs, method=method)
            try:
                with urllib_request.urlopen(req, timeout=timeout) as resp:
                    return resp.read(), {
                        "status": resp.status,
                        "content_type": resp.headers.get("Content-Type", ""),
                        "headers": dict(resp.headers.items()),
                    }
            except urllib_error.HTTPError as e:
                body = e.read().decode("utf-8", errors="replace")[:1000]
                if e.code == 429:
                    wait = 2 ** attempt
                    print(
                        f"Rate limited (HTTP 429) on {url}, retrying in {wait}s ({attempt + 1}/{retries})...",
                        file=sys.stderr,
                    )
                    if attempt == retries - 1:
                        raise RateLimitError(
                            f"HTTP 429 from {url} (configured limit={self.rps} req/s) after {retries} retries. Body: {body}"
                        ) from e
                    time.sleep(wait)
                    continue
                if e.code >= 500:
                    wait = 2 ** attempt
                    print(
                        f"Server error (HTTP {e.code}) on {url}, retrying in {wait}s ({attempt + 1}/{retries})...",
                        file=sys.stderr,
                    )
                    if attempt == retries - 1:
                        raise RuntimeError(f"HTTP {e.code} from {url} after {retries} retries. Body: {body}") from e
                    time.sleep(wait)
                    continue
                raise RuntimeError(f"HTTP {e.code} from {url}: {body}") from e
            except urllib_error.URLError as e:
                if attempt == retries - 1:
                    raise RuntimeError(f"Network error contacting {url} after {retries} retries: {e}") from e
                time.sleep(2 ** attempt)
        raise RuntimeError(f"Exhausted retries contacting {url}")


def write_json(path: Path, data: dict | list) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")


def run_cmd(cmd: list[str], desc: str) -> subprocess.CompletedProcess:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"{desc} failed (exit {proc.returncode}): {' '.join(cmd)}\n{proc.stderr.strip()}")
    return proc


def ffprobe_json(path: Path) -> dict:
    raw = run_cmd(
        ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)],
        f"ffprobe {path.name}",
    ).stdout
    return json.loads(raw)


def probe_ebur128(path: Path) -> dict:
    proc = run_cmd(
        ["ffmpeg", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        f"ebur128 {path.name}",
    )
    summary = proc.stderr.split("Summary:")[-1]
    mi = re.search(r"I:\s*([-\d.]+)\s*LUFS", summary)
    ml = re.search(r"LRA:\s*([-\d.]+)\s*LU", summary)
    mp = re.search(r"Peak:\s*([-\d.]+)\s*dBFS", summary)
    return {
        "integrated_lufs": float(mi.group(1)) if mi else None,
        "lra_lu": float(ml.group(1)) if ml else None,
        "true_peak_dbfs": float(mp.group(1)) if mp else None,
    }


def _slug_source(src: str) -> str:
    m = re.search(r"(?:shorts/|v=|youtu\.be/)([A-Za-z0-9_-]{6,})", src)
    if m:
        return m.group(1)
    p = Path(src)
    if p.exists():
        return re.sub(r"[^A-Za-z0-9_-]+", "_", p.stem)
    return hashlib.sha1(src.encode("utf-8")).hexdigest()[:10]


# ---------------------------------------------------------------------------
# Subcommand 1: analyze-refs
# ---------------------------------------------------------------------------


def cmd_analyze_refs(args: argparse.Namespace) -> None:
    out_dir = Path(args.out_dir)
    sheets_dir = out_dir / "sheets"
    out_dir.mkdir(parents=True, exist_ok=True)
    sheets_dir.mkdir(parents=True, exist_ok=True)

    sources = args.sources[: args.limit]
    results = []

    for src in sources:
        slug = _slug_source(src)
        local_mp4 = Path(src)
        if not local_mp4.exists():
            local_mp4 = out_dir / f"{slug}.mp4"
            if not local_mp4.exists():
                print(f"Downloading reference {src} -> {local_mp4} (throttled yt-dlp)...", flush=True)
                run_cmd(
                    [
                        "yt-dlp",
                        "--sleep-requests", "1.5",
                        "--sleep-interval", "2",
                        "-f", "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best",
                        "--merge-output-format", "mp4",
                        "-o", str(local_mp4),
                        src,
                    ],
                    f"yt-dlp {src}",
                )

        probe = ffprobe_json(local_mp4)
        v_stream = next((s for s in probe.get("streams", []) if s.get("codec_type") == "video"), {})
        a_stream = next((s for s in probe.get("streams", []) if s.get("codec_type") == "audio"), None)
        dur = float(probe.get("format", {}).get("duration", 0.0) or 0.0)
        fps_str = v_stream.get("r_frame_rate", "30/1")
        num, den = (int(x) for x in fps_str.split("/")) if "/" in fps_str else (int(fps_str), 1)
        fps = round(num / max(1, den), 3)
        lufs = probe_ebur128(local_mp4) if a_stream else {}

        # Extract opening 0..3s crisp frames (0.35s step -> up to 8 frames) + 12 evenly distributed beats
        sheet_paths = []
        with tempfile.TemporaryDirectory() as td:
            hook_items = []
            for idx_h in range(min(8, max(1, int(min(3.0, dur) / 0.38) + 1))):
                t_h = round(min(max(0.0, dur - 0.05), idx_h * 0.38), 3)
                jpg = Path(td) / f"h_{idx_h}.png"
                run_cmd(["ffmpeg", "-v", "error", "-y", "-ss", f"{t_h:.3f}", "-i", str(local_mp4), "-frames:v", "1", str(jpg)], f"extract hook {t_h}")
                hook_items.append({"file": str(jpg), "label": f"t={t_h:04.2f}s (f{int(round(t_h * fps))})"})

            h_manifest = Path(td) / "hook_manifest.json"
            h_manifest.write_text(json.dumps(hook_items, indent=2), encoding="utf-8")
            hook_sheet = sheets_dir / f"{slug}_hook_0_3s.png"
            run_cmd(
                ["uv", "run", "--no-progress", str(AUDIO_DSP_PY), "tile-sheet", "--manifest", str(h_manifest), "--out", str(hook_sheet), "--title", f"{slug} — HOOK 0..3s ({v_stream.get('width')}x{v_stream.get('height')} @ {fps}fps)", "--cols", "4"],
                f"tile hook {slug}",
            )
            sheet_paths.append(str(hook_sheet))

            n_peaks = min(12, max(4, int(round(dur))))
            peak_items = []
            for idx_p in range(n_peaks):
                t_p = 0.0 if n_peaks == 1 else (idx_p / (n_peaks - 1)) * max(0.1, dur - 0.1)
                jpg = Path(td) / f"p_{idx_p}.png"
                run_cmd(["ffmpeg", "-v", "error", "-y", "-ss", f"{t_p:.3f}", "-i", str(local_mp4), "-frames:v", "1", str(jpg)], f"extract sample {t_p}")
                peak_items.append({"file": str(jpg), "label": f"t={t_p:05.2f}s (f{int(round(t_p * fps))})"})

            p_manifest = Path(td) / "peaks_manifest.json"
            p_manifest.write_text(json.dumps(peak_items, indent=2), encoding="utf-8")
            peaks_sheet = sheets_dir / f"{slug}_peaks.png"
            run_cmd(
                ["uv", "run", "--no-progress", str(AUDIO_DSP_PY), "tile-sheet", "--manifest", str(p_manifest), "--out", str(peaks_sheet), "--title", f"{slug} — FULL TIMELINE BEATS ({dur:.2f}s)", "--cols", "4"],
                f"tile peaks {slug}",
            )
            sheet_paths.append(str(peaks_sheet))

        results.append(
            {
                "source": src,
                "slug": slug,
                "file": str(local_mp4),
                "width": v_stream.get("width"),
                "height": v_stream.get("height"),
                "fps": fps,
                "duration_s": round(dur, 3),
                "audio_loudness": lufs,
                "sheets": sheet_paths,
            }
        )

    report = {"analyzed_count": len(results), "limit_applied": args.limit, "references": results}
    write_json(Path(args.output), report)
    print(f"Success! Analyzed {len(results)} reference(s) -> {args.output}")


# ---------------------------------------------------------------------------
# Subcommand 2: audit-brand
# ---------------------------------------------------------------------------


def cmd_audit_brand(args: argparse.Namespace) -> None:
    client = RateLimitedHttpClient(requests_per_second=args.rate_limit)
    url_results = []
    for url in args.urls[: args.limit]:
        raw, meta = client.request_bytes(url, method="GET")
        text = raw.decode("utf-8", errors="replace")
        title_m = re.search(r"<title[^>]*>(.*?)</title>", text, re.S | re.I)
        hexes = sorted({h.upper() for h in re.findall(r"#[0-9A-Fa-f]{6}\b", text)})[:24]
        fonts = sorted({f.strip() for f in re.findall(r"font-family\s*:\s*([^;\"']+)", text, re.I)})[:16]
        img_urls = sorted({u for u in re.findall(r"https?://[^\s\"']+\.(?:png|jpe?g|webp|svg)", text, re.I)})[:30]
        url_results.append(
            {
                "url": url,
                "status": meta["status"],
                "title": html.unescape(title_m.group(1).strip()) if title_m else "",
                "hex_colors_detected": hexes,
                "font_families_detected": fonts,
                "sample_media_urls": img_urls,
            }
        )

    asset_items = []
    if args.assets_dir:
        base = Path(args.assets_dir)
        if not base.exists():
            raise FileNotFoundError(f"Assets directory not found: {base}")
        for p in sorted(base.rglob("*")):
            if not p.is_file() or p.name.startswith("."):
                continue
            ext = p.suffix.lower()
            if ext in IMAGE_EXTS or ext in VIDEO_EXTS or ext in DOC_EXTS:
                item = {"path": str(p), "type": ext.lstrip("."), "bytes": p.stat().st_size}
                if ext in VIDEO_EXTS or ext in {".png", ".jpg", ".jpeg", ".webp"}:
                    try:
                        pr = ffprobe_json(p)
                        vs = next((s for s in pr.get("streams", []) if s.get("codec_type") == "video"), {})
                        item["width"] = vs.get("width")
                        item["height"] = vs.get("height")
                        item["pix_fmt"] = vs.get("pix_fmt")
                    except Exception:
                        pass
                asset_items.append(item)
                if len(asset_items) >= args.limit * 10:
                    break

    report = {
        "urls": url_results,
        "local_assets_count": len(asset_items),
        "local_assets": asset_items,
    }
    write_json(Path(args.output), report)
    print(f"Success! Brand audit written -> {args.output}")


# ---------------------------------------------------------------------------
# Subcommand 3: fetch-vo (Quota & Overwrite Guarded)
# ---------------------------------------------------------------------------


def _build_vo_text(spec_path: Path) -> tuple[str, int]:
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    clauses = []
    for sc in spec["scenes"]:
        for p in sc["phrases"]:
            clauses.append(p.get("tts", p["display"]).strip())
    text = "\n".join(clauses)
    return text, len(clauses)


def _track_tts_budget(log_path: Path, max_calls: int, dry_run: bool, reset_budget: bool) -> int:
    data = {"calls": 0}
    if log_path.exists() and not reset_budget:
        try:
            data = json.loads(log_path.read_text(encoding="utf-8"))
        except Exception:
            pass
    if dry_run:
        return int(data.get("calls", 0))
    if int(data.get("calls", 0)) >= max_calls:
        raise RuntimeError(
            f"TTS call budget reached ({data.get('calls')}/{max_calls} in {log_path}). "
            "Reuse a cached WAV take or pass --max-calls / --reset-budget only if explicitly authorized."
        )
    return int(data.get("calls", 0))


def _record_tts_call(log_path: Path, count_before: int, provider: str, speaker: str, out_wav: str) -> None:
    log_path.parent.mkdir(parents=True, exist_ok=True)
    hist = []
    if log_path.exists():
        try:
            hist = json.loads(log_path.read_text(encoding="utf-8")).get("history", [])
        except Exception:
            pass
    hist.append({"timestamp": int(time.time()), "provider": provider, "speaker": speaker, "out_wav": out_wav})
    write_json(log_path, {"calls": count_before + 1, "history": hist})


def cmd_fetch_vo(args: argparse.Namespace) -> None:
    text, n_clauses = _build_vo_text(Path(args.spec))
    out_wav = Path(args.out_wav)
    budget_path = out_wav.parent / ".tts_call_budget.json"
    calls_used = _track_tts_budget(budget_path, args.max_calls, args.dry_run, args.reset_budget)

    info = {
        "provider": args.provider,
        "speaker": args.speaker,
        "pace": args.pace,
        "clauses": n_clauses,
        "chars": len(text),
        "out_wav": str(out_wav),
        "budget_used": calls_used,
        "budget_max": args.max_calls,
        "dry_run": args.dry_run,
    }

    if args.provider == "sarvam" and len(text) > 2500:
        raise ValueError(f"Script has {len(text)} chars, exceeding Sarvam AI 2500-char single-request cap.")

    if args.dry_run:
        info["text_preview"] = text
        write_json(Path(args.output), info)
        print(f"Dry-run OK (0 API calls; {len(text)} chars across {n_clauses} clauses) -> {args.output}")
        return

    if out_wav.exists() and not args.force:
        raise FileExistsError(
            f"Refusing to overwrite cached voiceover {out_wav} (saves API quota). "
            "Either reuse it cleanly or pass --force intentionally."
        )

    # Conservative 0.5 req/s lock for TTS APIs
    client = RateLimitedHttpClient(requests_per_second=0.5)
    out_wav.parent.mkdir(parents=True, exist_ok=True)

    if args.provider == "sarvam":
        api_key = os.environ.get("SARVAM_API_KEY", "").strip()
        if not api_key:
            raise EnvironmentError("SARVAM_API_KEY environment variable is not set.")
        payload = {
            "text": text,
            "language_code": args.language_code,
            "model": args.model or "bulbul:v4-flash",
            "speaker": args.speaker,
            "pace": args.pace,
            "speech_sample_rate": 48000,
            "output_audio_codec": "wav",
            "enable_preprocessing": True,
        }
        raw, _ = client.request_bytes(
            "https://api.sarvam.ai/text-to-speech",
            method="POST",
            data=json.dumps(payload).encode("utf-8"),
            headers={"api-subscription-key": api_key, "Content-Type": "application/json"},
            retries=2,
            timeout=120,
        )
        body = json.loads(raw.decode("utf-8"))
        audios = body.get("audios") or []
        if not audios:
            raise RuntimeError(f"Sarvam returned no audio chunks: {list(body.keys())}")
        out_wav.write_bytes(base64.b64decode("".join(audios)))
        meta_p = out_wav.with_name(f"{out_wav.stem}_meta.json")
        write_json(meta_p, {"provider": "sarvam", "model": payload["model"], "speaker": args.speaker, "pace": args.pace, "request_id": body.get("request_id")})

    elif args.provider == "elevenlabs":
        api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
        if not api_key:
            raise EnvironmentError("ELEVENLABS_API_KEY environment variable is not set.")
        model_id = args.model or "eleven_multilingual_v2"
        payload = {
            "text": text,
            "model_id": model_id,
            "voice_settings": {
                "stability": args.stability,
                "similarity_boost": args.similarity,
                "style": args.style,
                "use_speaker_boost": True,
                "speed": args.pace,
            },
        }
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{args.speaker}/with-timestamps?output_format=mp3_44100_128"
        raw, _ = client.request_bytes(
            url,
            method="POST",
            data=json.dumps(payload).encode("utf-8"),
            headers={"xi-api-key": api_key, "Content-Type": "application/json", "Accept": "application/json"},
            retries=2,
            timeout=120,
        )
        body = json.loads(raw.decode("utf-8"))
        if not body.get("audio_base64"):
            raise RuntimeError(f"ElevenLabs returned no audio_base64: {list(body.keys())}")
        mp3_p = out_wav.with_suffix(".mp3")
        mp3_p.write_bytes(base64.b64decode(body["audio_base64"]))
        align_p = out_wav.with_name(f"{out_wav.stem}_alignment.json")
        write_json(align_p, {"voice_id": args.speaker, "model_id": model_id, "text": text, "alignment": body.get("alignment"), "normalized_alignment": body.get("normalized_alignment")})
        # PCM 48kHz decode only (zero atempo)
        run_cmd(["ffmpeg", "-y", "-v", "error", "-i", str(mp3_p), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(out_wav)], "ffmpeg decode mp3->wav")

    _record_tts_call(budget_path, calls_used, args.provider, args.speaker, str(out_wav))
    with wave.open(str(out_wav), "rb") as wf:
        info["duration_s"] = round(wf.getnframes() / float(wf.getframerate()), 3)
        info["sample_rate"] = wf.getframerate()
    info["budget_used"] = calls_used + 1
    write_json(Path(args.output), info)
    print(f"Success! Saved {info['duration_s']}s WAV -> {out_wav} (report: {args.output})")


# ---------------------------------------------------------------------------
# Subcommand 4: audio-align
# ---------------------------------------------------------------------------


def cmd_audio_align(args: argparse.Namespace) -> None:
    cmd = [
        "uv", "run", "--no-progress", str(AUDIO_DSP_PY), "align-master",
        "--spec", args.spec,
        "--voice-wav", args.voice_wav,
        "--out-wav", args.out_wav,
        "--timeline-json", args.timeline_json,
        "--qc-png", args.qc_png,
        "--output", args.output,
    ]
    if args.bgm:
        cmd.extend(["--bgm", args.bgm])
    if args.sfx_wav:
        cmd.extend(["--sfx-wav", args.sfx_wav])
    if args.slices_dir:
        cmd.extend(["--slices-dir", args.slices_dir])
    run_cmd(cmd, "audio_dsp.py align-master")
    print(f"Success! Audio aligned & mastered -> {args.output}")


# ---------------------------------------------------------------------------
# Subcommand 5: qa-verify
# ---------------------------------------------------------------------------


def cmd_qa_verify(args: argparse.Namespace) -> None:
    video_p = Path(args.video)
    if not video_p.exists():
        raise FileNotFoundError(f"Video file missing: {video_p}")
    qa_dir = Path(args.qa_dir)
    qa_dir.mkdir(parents=True, exist_ok=True)

    probe = ffprobe_json(video_p)
    vs = next((s for s in probe.get("streams", []) if s.get("codec_type") == "video"), None)
    aus = next((s for s in probe.get("streams", []) if s.get("codec_type") == "audio"), None)
    if not vs:
        raise RuntimeError(f"No video stream found in {video_p}")
    dur = float(probe.get("format", {}).get("duration", 0.0) or 0.0)
    r128 = probe_ebur128(video_p) if aus else {}

    # Demux AAC audio to WAV so agent/human can listen directly to encoded output
    demux_wav = qa_dir / f"{video_p.stem}_audio.wav"
    if aus:
        run_cmd(["ffmpeg", "-v", "error", "-y", "-i", str(video_p), "-vn", "-acodec", "pcm_s16le", "-ar", "48000", "-ac", "2", str(demux_wav)], "demux qa audio")

    with tempfile.TemporaryDirectory() as td:
        items = []
        n = max(1, args.sample_count)
        for i in range(n):
            ts = 0.0 if n == 1 else (i / (n - 1)) * max(0.05, dur - 0.08)
            frame_png = Path(td) / f"qa_{i:02d}.png"
            run_cmd(["ffmpeg", "-v", "error", "-y", "-ss", f"{ts:.4f}", "-i", str(video_p), "-frames:v", "1", str(frame_png)], f"extract qa frame {ts}")
            items.append({"file": str(frame_png), "label": f"t={ts:05.2f}s"})
        manifest = Path(td) / "qa_manifest.json"
        manifest.write_text(json.dumps(items, indent=2), encoding="utf-8")
        qa_sheet = qa_dir / f"{video_p.stem}_qa_sheet.png"
        run_cmd(
            ["uv", "run", "--no-progress", str(AUDIO_DSP_PY), "tile-sheet", "--manifest", str(manifest), "--out", str(qa_sheet), "--title", f"QA VERIFY: {video_p.name} ({vs.get('width')}x{vs.get('height')} @ {vs.get('r_frame_rate')}, {r128.get('integrated_lufs', 'N/A')} LUFS)", "--cols", "4"],
            "tile qa sheet",
        )

    checks = {
        "video_h264": vs.get("codec_name") == "h264",
        "pix_fmt_yuv420p": vs.get("pix_fmt") == "yuv420p",
        "color_bt709": vs.get("color_space") == "bt709" and vs.get("color_primaries") == "bt709",
        "limited_tv_range": vs.get("color_range") == "tv",
        "audio_aac_48k": bool(aus and aus.get("codec_name") == "aac" and str(aus.get("sample_rate")) == "48000"),
        "lufs_within_target": r128.get("integrated_lufs") is not None and -15.5 <= r128["integrated_lufs"] <= -13.0,
    }
    report = {
        "video": str(video_p),
        "bytes": video_p.stat().st_size,
        "duration_s": round(dur, 3),
        "video_stream": {k: vs.get(k) for k in ("codec_name", "width", "height", "pix_fmt", "color_space", "color_range", "r_frame_rate", "nb_frames")},
        "audio_stream": {k: aus.get(k) for k in ("codec_name", "sample_rate", "channels", "bit_rate")} if aus else None,
        "loudness": r128,
        "qa_sheet": str(qa_sheet),
        "demux_wav": str(demux_wav) if aus else None,
        "checks": checks,
        "all_passed": all(checks.values()),
    }
    write_json(Path(args.output), report)
    if not report["all_passed"]:
        print(f"QA warnings detected; inspect {args.output} and {qa_sheet}", file=sys.stderr)
        sys.exit(1)
    print(f"Success! All QA checks passed -> {args.output}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Editorial 3D Brand Film & Reel CLI orchestrator.")
    sub = parser.add_subparsers(dest="command", required=True)

    p_ref = sub.add_parser("analyze-refs", help="Download/analyze reference videos and generate beat contact sheets.")
    p_ref.add_argument("--sources", nargs="+", required=True, help="YouTube/Reels URLs or local MP4 files.")
    p_ref.add_argument("--out-dir", required=True, help="Directory for cached refs and PNG contact sheets.")
    p_ref.add_argument("--limit", type=int, required=True, help="Maximum number of references to process.")
    p_ref.add_argument("--output", required=True, help="Output JSON report path.")

    p_brand = sub.add_parser("audit-brand", help="Rate-limited URL inspection and local brand asset inventory.")
    p_brand.add_argument("--urls", nargs="*", default=[], help="Client website URLs to inspect.")
    p_brand.add_argument("--assets-dir", default="", help="Local directory containing client assets/docs.")
    p_brand.add_argument("--limit", type=int, required=True, help="Maximum URLs to inspect.")
    p_brand.add_argument("--rate-limit", type=float, default=1.0, help="HTTP requests/sec (default: 1.0).")
    p_brand.add_argument("--output", required=True, help="Output JSON report path.")

    p_vo = sub.add_parser("fetch-vo", help="Quota-protected, overwrite-locked voiceover synthesis.")
    p_vo.add_argument("--provider", choices=["sarvam", "elevenlabs"], required=True)
    p_vo.add_argument("--spec", required=True, help="Audio spec JSON defining scenes & phrases.")
    p_vo.add_argument("--speaker", required=True, help="Sarvam speaker ID or ElevenLabs voice ID.")
    p_vo.add_argument("--out-wav", required=True, help="Destination 48 kHz WAV cache path.")
    p_vo.add_argument("--output", required=True, help="Output JSON metadata path.")
    p_vo.add_argument("--model", default="", help="Optional provider model override.")
    p_vo.add_argument("--language-code", default="en-IN")
    p_vo.add_argument("--pace", type=float, default=1.0)
    p_vo.add_argument("--stability", type=float, default=0.48)
    p_vo.add_argument("--similarity", type=float, default=0.78)
    p_vo.add_argument("--style", type=float, default=0.14)
    p_vo.add_argument("--max-calls", type=int, default=2, help="Hard per-folder API call ceiling (default: 2).")
    p_vo.add_argument("--dry-run", action="store_true")
    p_vo.add_argument("--force", action="store_true")
    p_vo.add_argument("--reset-budget", action="store_true")

    p_al = sub.add_parser("audio-align", help="Align VO, slice on silence plateaus, master mix, emit timeline.json.")
    p_al.add_argument("--spec", required=True)
    p_al.add_argument("--voice-wav", required=True)
    p_al.add_argument("--out-wav", required=True)
    p_al.add_argument("--timeline-json", required=True)
    p_al.add_argument("--qc-png", required=True)
    p_al.add_argument("--output", required=True)
    p_al.add_argument("--bgm", default="")
    p_al.add_argument("--sfx-wav", default="")
    p_al.add_argument("--slices-dir", default="")

    p_qa = sub.add_parser("qa-verify", help="Verify encoded MP4 telemetry, loudness, demux WAV, and contact sheet.")
    p_qa.add_argument("--video", required=True)
    p_qa.add_argument("--sample-count", type=int, required=True, help="Number of decoded frames in contact sheet (e.g., 12).")
    p_qa.add_argument("--qa-dir", required=True)
    p_qa.add_argument("--output", required=True)

    args = parser.parse_args()
    try:
        if args.command == "analyze-refs":
            cmd_analyze_refs(args)
        elif args.command == "audit-brand":
            cmd_audit_brand(args)
        elif args.command == "fetch-vo":
            cmd_fetch_vo(args)
        elif args.command == "audio-align":
            cmd_audio_align(args)
        elif args.command == "qa-verify":
            cmd_qa_verify(args)
    except Exception as exc:
        print(f"Error: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
