# /// script
# requires-python = ">=3.11"
# ///
"""Stdlib CLI orchestrator for `iso-ui-motion-interludes`.

Bridges `talking-head-arch-reel` (main talking-head spine + Apple Vision mattes) and
`editorial-3d-brand-film` (tactile 3D paper/VO craft) with `DgIEwAjxB4c`-style
Full-Screen <-> PIP Iso Diorama & Interactive Browser/Checklist Interludes.
"""

import argparse
import fcntl
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from urllib import error as urllib_error
from urllib import request as urllib_request

SKILL_ROOT = Path(__file__).resolve().parent.parent


class RateLimitError(Exception):
    """Raised when an HTTP host exceeds configured rate limits after retries."""


class RateLimitedHttpClient:
    """File-locked cross-process HTTP client obeying >= 1s polite throttle."""

    LOCK_FILE = Path(tempfile.gettempdir()) / "iso_interlude_rate.lock"

    def __init__(self, rps: float = 1.0):
        if rps <= 0:
            raise ValueError("--rate-limit must be positive")
        self.rps = rps
        self.delay = 1.0 / rps

    def wait_slot(self) -> None:
        with open(self.LOCK_FILE, "a+", encoding="utf-8") as lf:
            fcntl.flock(lf.fileno(), fcntl.LOCK_EX)
            try:
                lf.seek(0)
                last = float(lf.read().strip() or "0")
                wait = (last + self.delay) - time.monotonic()
                if wait > 0:
                    time.sleep(wait)
                now = time.monotonic()
                lf.seek(0)
                lf.truncate()
                lf.write(f"{now:.6f}")
                lf.flush()
            finally:
                fcntl.flock(lf.fileno(), fcntl.LOCK_UN)

    def get_bytes(self, url: str, retries: int = 3) -> bytes:
        for attempt in range(retries):
            self.wait_slot()
            try:
                req = urllib_request.Request(url, headers={"User-Agent": "IsoUiInterludeCLI/1.0"})
                with urllib_request.urlopen(req, timeout=30) as resp:
                    return resp.read()
            except urllib_error.HTTPError as e:
                body = e.read().decode("utf-8", errors="replace")[:400]
                if e.code == 429:
                    wait = 2 ** attempt
                    print(f"Rate limited (429) on {url}, waiting {wait}s...", file=sys.stderr)
                    if attempt == retries - 1:
                        raise RateLimitError(f"HTTP 429 from {url} (limit={self.rps} req/s). Body: {body}") from e
                    time.sleep(wait)
                    continue
                if e.code >= 500 and attempt < retries - 1:
                    time.sleep(2 ** attempt)
                    continue
                raise RuntimeError(f"HTTP {e.code} from {url}: {body}") from e
        raise RuntimeError(f"Exhausted retries on {url}")


def run_cmd(cmd: list[str], desc: str) -> subprocess.CompletedProcess:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"{desc} failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr.strip()}")
    return proc


def write_json(path: Path, data: dict | list) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2), encoding="utf-8")


# ---------------- Subcommand 1: extract-ref-sheets ----------------

def cmd_extract_ref_sheets(args: argparse.Namespace) -> int:
    sources = args.sources[: args.limit]
    out_dir = args.out_dir.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    items = []

    for idx, src in enumerate(sources):
        mp4 = Path(src)
        if src.startswith("http"):
            if not shutil.which("yt-dlp"):
                raise RuntimeError("yt-dlp required to download remote social URL")
            tpl = str(out_dir / f"ref_{idx:02d}_%(id)s.%(ext)s")
            run_cmd([
                "yt-dlp", "--no-playlist", "--sleep-requests", "1.5", "--sleep-interval", "2",
                "--retries", "3", "-f", "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b", "--merge-output-format", "mp4",
                "-o", tpl, src,
            ], f"download {src}")
            matches = sorted(out_dir.glob(f"ref_{idx:02d}_*.mp4"))
            if not matches:
                raise FileNotFoundError(f"No MP4 saved for {src}")
            mp4 = matches[0]
        if not mp4.exists():
            raise FileNotFoundError(f"Missing MP4: {mp4}")

        slug = mp4.stem
        hook_png = out_dir / f"{slug}_hook_4fps.png"
        full_png = out_dir / f"{slug}_1fps.png"
        run_cmd(["ffmpeg", "-y", "-v", "error", "-i", str(mp4), "-vf", "fps=4,trim=start_frame=0:end_frame=24,scale=270:480,tile=6x4:padding=4:color=#181818", str(hook_png)], "hook sheet")
        run_cmd(["ffmpeg", "-y", "-v", "error", "-i", str(mp4), "-vf", "fps=1,trim=start_frame=0:end_frame=36,scale=240:426,tile=6x6:padding=4:color=#181818", str(full_png)], "1fps sheet")
        items.append({"source": src, "mp4": str(mp4), "hookSheet": str(hook_png), "timelineSheet": str(full_png)})

    write_json(args.output, {"count": len(items), "truncated": len(args.sources) > args.limit, "items": items})
    print(f"Success! Extracted sheets for {len(items)} reference(s) -> {args.output}")
    return 0


# ---------------- Subcommand 2: plan-modes ----------------

def cmd_plan_modes(args: argparse.Namespace) -> int:
    tl = json.loads(args.timeline.read_text(encoding="utf-8"))
    total = int(tl["totalFrames"])
    fps = float(tl.get("fps", 30.0))
    scenes = tl.get("scenes", [])
    modes = []

    for idx, sc in enumerate(scenes):
        sid = str(sc.get("id", f"s{idx:02d}"))
        sf, ef = int(sc["startFrame"]), int(sc["endFrame"])
        if not sc.get("clipPath"):
            mode = "fullscreen_interlude"
            blur = 10.0 if ("checklist" in sid or "end" in sid or "matrix" in sid) else 0.0
        elif idx % 3 == 1 and bool(sc.get("hasSpeech", True)):
            mode = "pip"
            blur = 0.0
        else:
            mode = "full"
            blur = 0.0

        ui_events = []
        for t_idx, (t_name, lf) in enumerate((sc.get("triggers") or {}).items()):
            utype = "check" if "chk" in t_name.lower() or "pin" in t_name.lower() else "tick"
            ui_events.append({"trigger": t_name, "localFrame": int(lf), "type": utype, "freqHz": 880.0 + t_idx * 110.0})

        modes.append({
            "sceneId": sid, "startFrame": sf, "endFrame": ef, "mode": mode,
            "focusBlurPx": blur, "pipSizePx": 480 if mode == "pip" else None,
            "morphFrames": 12, "uiEvents": ui_events,
        })

    sched = {"fps": fps, "totalFrames": total, "theme": args.theme, "modes": modes}
    write_json(args.output, sched)
    print(f"Success! Planned {len(modes)} multi-mode segments across {total}f -> {args.output}")
    return 0


# ---------------- Subcommand 3: audit-triad ----------------

def _resolve_skill(name: str) -> Path:
    candidates = [
        SKILL_ROOT.parent / name / "SKILL.md",
        Path.home() / f".gemini/config/skills/{name}/SKILL.md",
        Path.home() / f".claude/skills/{name}/SKILL.md",
        Path.home() / f".agents/skills/{name}/SKILL.md",
    ]
    for c in candidates:
        if c.exists():
            return c
    return candidates[0]


def cmd_audit_triad(args: argparse.Namespace) -> int:
    skills = {
        "talking-head-arch-reel": _resolve_skill("talking-head-arch-reel"),
        "editorial-3d-brand-film": _resolve_skill("editorial-3d-brand-film"),
        "iso-ui-motion-interludes": SKILL_ROOT / "SKILL.md",
    }
    status = {}
    missing = []
    for name, path in skills.items():
        exists = path.exists()
        status[name] = {"path": str(path), "exists": exists, "resolved": str(path.resolve()) if exists else None}
        if not exists:
            missing.append(name)

    report = {"allLinked": len(missing) == 0, "missing": missing, "triad": status}
    write_json(args.output, report)
    if missing:
        print(f"Triad check failed; missing: {missing}", file=sys.stderr)
        return 1
    print(f"Success! All 3 linked skills verified -> {args.output}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Iso-UI Motion Interludes CLI (DgIEwAjxB4c pattern + Triad bridge).")
    sub = p.add_subparsers(dest="command", required=True)

    pr = sub.add_parser("extract-ref-sheets", help="Decode reference MP4s into hook 4fps & full 1fps contact sheets")
    pr.add_argument("--sources", nargs="+", required=True)
    pr.add_argument("--out-dir", required=True, type=Path)
    pr.add_argument("--limit", required=True, type=int)
    pr.add_argument("--output", required=True, type=Path)

    pm = sub.add_parser("plan-modes", help="Map timeline.json into full / pip / fullscreen_interlude schedule JSON")
    pm.add_argument("--timeline", required=True, type=Path)
    pm.add_argument("--theme", choices=("paper_editorial", "sage_botanical", "noble_sandstone"), default="paper_editorial")
    pm.add_argument("--output", required=True, type=Path)

    pt = sub.add_parser("audit-triad", help="Verify all 3 linked skills exist & resolve cleanly")
    pt.add_argument("--output", required=True, type=Path)

    return p


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    try:
        if args.command == "extract-ref-sheets":
            return cmd_extract_ref_sheets(args)
        if args.command == "plan-modes":
            return cmd_plan_modes(args)
        if args.command == "audit-triad":
            return cmd_audit_triad(args)
        return 1
    except Exception as exc:
        print(f"ERROR [{args.command}]: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
