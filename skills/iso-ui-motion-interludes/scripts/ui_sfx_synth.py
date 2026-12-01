# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "numpy>=1.26",
#   "scipy>=1.12",
# ]
# ///
"""Tactile UI SFX synthesizer for `iso-ui-motion-interludes`.

Synthesizes soft paper swishes, mechanical typewriter clicks, crisp checkmark chimes,
frosted-pill pops, and PIP morph air-slides locked strictly to `interlude_schedule.json`.
"""

import argparse
import json
import math
import sys
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000


def filt(x: np.ndarray, kind: str, freq, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, freq, btype=kind, fs=SR, output="sos"), x, axis=-1)


def soft_type_key(rng: np.random.Generator, pitch_hz: float = 1900.0) -> np.ndarray:
    n = int(0.032 * SR)
    t = np.arange(n) / SR
    click = np.sin(2.0 * math.pi * pitch_hz * t) * np.exp(-t / 0.0045) * 0.55
    thock = np.sin(2.0 * math.pi * 240.0 * t) * np.exp(-t / 0.007) * 0.40
    air = filt(rng.standard_normal(n), "bandpass", [2200.0, 6200.0]) * np.exp(-t / 0.004) * 0.25
    return (click + thock + air) * 0.7


def check_chime(freq: float = 880.0, dur: float = 0.28) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = 0.72 * np.sin(2.0 * math.pi * freq * t) + 0.28 * np.sin(2.0 * math.pi * freq * 1.5 * t)
    return sig * np.minimum(1.0, t / 0.003) * np.exp(-t / 0.085)


def air_morph(dur: float, f0: float, f1: float, rng: np.random.Generator) -> np.ndarray:
    n = int(dur * SR)
    raw = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 256
    zi = None
    for s in range(0, n, blk):
        e = min(n, s + blk)
        fc = float(np.clip(f0 * ((f1 / f0) ** ((s + e) * 0.5 / n)), 80.0, 9000.0))
        sos = butter(2, [max(50.0, fc * 0.65), min(14000.0, fc * 1.45)], btype="bandpass", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        out[s:e], zi = sosfilt(sos, raw[s:e], zi=zi)
    mx = float(np.max(np.abs(out))) or 1.0
    env = np.sin(math.pi * np.linspace(0.0, 1.0, n)) ** 1.3
    return (out / mx) * 0.65 * env


def add_mono_panned(bus: np.ndarray, t_s: float, sig: np.ndarray, gain: float, pan: float = 0.0) -> None:
    i0 = int(round(t_s * SR))
    if i0 < 0 or i0 >= bus.shape[1]:
        return
    avail = min(len(sig), bus.shape[1] - i0)
    ang = (pan + 1.0) * math.pi / 4.0
    bus[0, i0:i0 + avail] += gain * math.cos(ang) * sig[:avail]
    bus[1, i0:i0 + avail] += gain * math.sin(ang) * sig[:avail]


def render_ui_sfx(schedule: dict, out_wav: Path, rng_seed: int = 2026) -> dict:
    rng = np.random.default_rng(rng_seed)
    fps = float(schedule.get("fps", 30.0))
    total_frames = int(schedule["totalFrames"])
    dur = total_frames / fps
    bus = np.zeros((2, int(round(dur * SR))), dtype=np.float64)
    cues = []

    for idx, seg in enumerate(schedule.get("modes", [])):
        t_s = float(seg["startFrame"]) / fps
        kind = seg.get("mode", "pip")
        if seg["startFrame"] > 0:
            if kind == "pip":
                add_mono_panned(bus, max(0.0, t_s - 0.12), air_morph(0.24, 340.0, 2200.0, rng), 0.16, -0.15)
                add_mono_panned(bus, t_s, soft_type_key(rng, 2100.0), 0.14, 0.0)
                cues.append({"time": round(t_s, 4), "cue": "pip_morph_whoosh"})
            elif kind == "fullscreen_interlude":
                add_mono_panned(bus, max(0.0, t_s - 0.10), air_morph(0.22, 420.0, 2900.0, rng), 0.18, 0.12)
                cues.append({"time": round(t_s, 4), "cue": "interlude_snap_in"})
        for ui in seg.get("uiEvents", []):
            tu = float(seg["startFrame"] + int(ui.get("localFrame", 0))) / fps
            utype = ui.get("type", "tick")
            if utype == "type":
                chars = int(ui.get("chars", 16))
                cps = float(ui.get("cps", 24.0))
                for c_i in range(chars):
                    tc = tu + c_i / cps
                    add_mono_panned(bus, tc, soft_type_key(rng, 1750.0 + (c_i % 5) * 90.0), 0.09, -0.2 + 0.4 * (c_i / max(1, chars - 1)))
                cues.append({"time": round(tu, 4), "cue": f"typing_{chars}chars"})
            elif utype == "check":
                freq = float(ui.get("freqHz", 880.0))
                add_mono_panned(bus, tu, check_chime(freq), 0.18, float(ui.get("pan", 0.0)))
                cues.append({"time": round(tu, 4), "cue": f"check_{freq:.0f}hz"})
            else:
                add_mono_panned(bus, tu, soft_type_key(rng, 2350.0), 0.15, float(ui.get("pan", 0.0)))
                cues.append({"time": round(tu, 4), "cue": "ui_tick"})

    peak = float(np.max(np.abs(bus))) or 1.0
    ceiling = 10.0 ** (-3.0 / 20.0)
    if peak > ceiling:
        bus *= ceiling / peak

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(bus.T, -1.0, 1.0) * 32767.0).astype("<i2")
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    return {"outWav": str(out_wav), "durationSec": round(dur, 4), "cueCount": len(cues), "cues": cues}


def main() -> int:
    p = argparse.ArgumentParser(description="Synthesize tactile UI SFX synced to interlude_schedule.json.")
    p.add_argument("--schedule", required=True, type=Path)
    p.add_argument("--out-wav", required=True, type=Path)
    p.add_argument("--output", required=True, type=Path)
    args = p.parse_args()
    try:
        sched = json.loads(args.schedule.read_text(encoding="utf-8"))
        res = render_ui_sfx(sched, args.out_wav)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(res, indent=2), encoding="utf-8")
        print(f"Success! Wrote {res['cueCount']} UI SFX event groups -> {args.out_wav}")
        return 0
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
