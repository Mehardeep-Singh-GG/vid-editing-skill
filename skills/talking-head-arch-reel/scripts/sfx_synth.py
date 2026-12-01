# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "numpy>=1.26",
#   "scipy>=1.12",
# ]
# ///
"""Procedural key- & tempo-locked music bed and trailer foley synthesizer.

Generates 48 kHz stereo PCM stems (`music_bed.wav` and `sfx_stem.wav`) aligned
directly to `timeline.json` scene cuts and spoken `WordBoundary` triggers,
honoring the `-14 LUFS` / `-2.0 dBFS` safety headroom conventions of `sound-design`.
"""

import argparse
import json
import math
import os
import sys
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000


def mtof(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def time_vec(n: int) -> np.ndarray:
    return np.arange(n, dtype=np.float64) / SR


def filt_sos(x: np.ndarray, kind: str, freq, order: int = 2) -> np.ndarray:
    sos = butter(order, freq, btype=kind, fs=SR, output="sos")
    return sosfilt(sos, x, axis=-1)


def add_stereo(bus: np.ndarray, at_s: float, sig: np.ndarray, gain: float = 1.0, pan: float = 0.0) -> None:
    i0 = int(round(at_s * SR))
    if sig.ndim == 1:
        ang = (pan + 1.0) * math.pi / 4.0
        sig2 = np.vstack([sig * math.cos(ang), sig * math.sin(ang)])
    else:
        sig2 = sig
    n_tot = bus.shape[1]
    if i0 >= n_tot:
        return
    src_start = max(0, -i0)
    i0 = max(0, i0)
    avail = min(sig2.shape[1] - src_start, n_tot - i0)
    if avail > 0:
        bus[:, i0:i0 + avail] += gain * sig2[:, src_start:src_start + avail]


def write_wav_stereo(path: Path, stereo: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(stereo.T, -1.0, 1.0) * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def integrated_lufs_bs1770(stereo: np.ndarray) -> float:
    """BS.1770-4 gated integrated loudness in pure NumPy/SciPy."""
    sos = np.vstack([
        [1.53512485958697, -2.69169618940638, 1.19839281085285, 1.0, -1.69065929318241, 0.73248077421585],
        [1.0, -2.0, 1.0, 1.0, -1.99004745483398, 0.99007225036621],
    ])
    k = sosfilt(sos, stereo, axis=-1)
    pwr = k[0] ** 2 + k[1] ** 2
    block, hop = int(0.4 * SR), int(0.1 * SR)
    cs = np.concatenate([[0.0], np.cumsum(pwr)])
    idx = np.arange(0, len(pwr) - block + 1, hop)
    if len(idx) == 0:
        return -70.0
    z = (cs[idx + block] - cs[idx]) / block
    z = z[z > 1e-12]
    if len(z) == 0:
        return -70.0
    above = z[(-0.691 + 10.0 * np.log10(z)) > -70.0]
    if len(above) == 0:
        return -70.0
    rel = -0.691 + 10.0 * math.log10(float(np.mean(above))) - 10.0
    gated = above[(-0.691 + 10.0 * np.log10(above)) > rel]
    if len(gated) == 0:
        return -70.0
    return -0.691 + 10.0 * math.log10(float(np.mean(gated)))


def sweep_lp(x: np.ndarray, fc_fn, order: int = 2, block: int = 512) -> np.ndarray:
    x2 = np.atleast_2d(x)
    out = np.zeros_like(x2)
    zi = None
    for s in range(0, x2.shape[1], block):
        e = min(s + block, x2.shape[1])
        fc = float(np.clip(fc_fn((s + e) * 0.5 / SR), 40.0, SR * 0.45))
        sos = butter(order, fc, btype="lowpass", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], x2.shape[0], 2))
        out[:, s:e], zi = sosfilt(sos, x2[:, s:e], axis=-1, zi=zi)
    return out if x.ndim == 2 else out[0]


def peaking_dip(x: np.ndarray, fc: float = 1850.0, q: float = 0.85, db: float = -3.5) -> np.ndarray:
    a = 10.0 ** (db / 40.0)
    w = 2.0 * math.pi * fc / SR
    c, al = math.cos(w), math.sin(w) / (2.0 * q)
    b0, b1, b2 = 1.0 + al * a, -2.0 * c, 1.0 - al * a
    a0, a1, a2 = 1.0 + al / a, -2.0 * c, 1.0 - al / a
    return sosfilt(np.array([[b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0]]), x, axis=-1)


def mono_below(stereo: np.ndarray, fc: float = 115.0) -> np.ndarray:
    mid = 0.5 * (stereo[0] + stereo[1])
    side = filt_sos(0.5 * (stereo[0] - stereo[1]), "highpass", fc, order=4)
    return np.vstack([mid + side, mid - side])


def hall_reverb(bus: np.ndarray, rng: np.random.Generator, sec: float = 2.2, damp: float = 3400.0) -> np.ndarray:
    n_ir = int(sec * SR)
    t = time_vec(n_ir)
    ir = filt_sos(rng.standard_normal((2, n_ir)) * np.exp(-t / (sec / 6.2)), "lowpass", damp, order=2)
    fade_s = int(0.018 * SR)
    ir[:, :fade_s] *= np.linspace(0.0, 1.0, fade_s)
    ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True) + 1e-12)
    n_tot = bus.shape[1]
    return np.vstack([fftconvolve(bus[0], ir[0])[:n_tot], fftconvolve(bus[1], ir[1])[:n_tot]])


def pingpong_delay(bus: np.ndarray, delay_s: float, fb: float = 0.34, taps: int = 4, lp_fc: float = 2600.0) -> np.ndarray:
    n_tot = bus.shape[1]
    d = max(1, int(round(delay_s * SR)))
    out = np.zeros_like(bus)
    for k in range(1, taps + 1):
        shift = k * d
        if shift >= n_tot:
            break
        out[k % 2, shift:] += bus[(k - 1) % 2, :n_tot - shift] * (fb ** k)
    return filt_sos(out, "lowpass", lp_fc, order=2)


# ---------------- Music & Foley Generators ----------------

def env_smooth(n: int, a: float = 0.02, d: float = 0.1, s: float = 0.8, r: float = 0.25) -> np.ndarray:
    e = np.full(n, s, dtype=np.float64)
    na = min(max(1, int(a * SR)), n)
    nd = min(max(0, int(d * SR)), n - na)
    nr = min(max(1, int(r * SR)), n)
    e[:na] = 0.5 * (1.0 - np.cos(math.pi * np.linspace(0.0, 1.0, na)))
    if nd > 0:
        e[na:na + nd] = np.linspace(1.0, s, nd)
    e[n - nr:] *= 0.5 * (1.0 + np.cos(math.pi * np.linspace(0.0, 1.0, nr)))
    return e


def luxury_pad(notes: list[int], dur: float, rng: np.random.Generator, detune: float = 6.0, atk: float = 0.38, rel: float = 0.70) -> np.ndarray:
    n = max(64, int(round(dur * SR)))
    t = time_vec(n)
    out = np.zeros((2, n), dtype=np.float64)
    for j, midi in enumerate(notes):
        base_f = mtof(midi)
        w = 1.0 / (1.0 + 0.14 * j)
        for dc, pan in [(-detune, -0.55), (0.0, 0.0), (detune, 0.55)]:
            f = base_f * (2.0 ** (dc / 1200.0))
            ph0 = float(rng.random())
            ph = (ph0 + np.arange(n, dtype=np.float64) * (f / SR)) % 1.0
            saw = 2.0 * ph - 1.0
            tri = 2.0 * np.abs(2.0 * ph - 1.0) - 1.0
            sig = 0.65 * (0.55 * saw + 0.45 * tri) + 0.35 * np.sin(2.0 * math.pi * (f * t + ph0))
            ang = (pan + 1.0) * math.pi / 4.0
            out[0] += sig * w * math.cos(ang) * 0.38
            out[1] += sig * w * math.sin(ang) * 0.38
    lfo = 0.90 + 0.10 * np.sin(2.0 * math.pi * 0.21 * t)
    return (out / max(1.0, len(notes) * 0.85)) * env_smooth(n, a=atk, d=0.2, s=0.88, r=rel) * lfo


def sub_note(midi: int, dur: float, warmth: float = 0.25, atk: float = 0.018) -> np.ndarray:
    n = max(64, int(round(dur * SR)))
    t = time_vec(n)
    f = mtof(midi)
    sig = np.sin(2.0 * math.pi * f * t) + warmth * np.sin(4.0 * math.pi * f * t) + 0.06 * np.sin(6.0 * math.pi * f * t)
    sig = filt_sos(np.tanh(sig * 1.25) / math.tanh(1.25), "lowpass", 175.0, order=4)
    return sig * env_smooth(n, a=atk, d=0.08, s=0.78, r=0.14)


def rhodes_pluck(midi: int, dur: float = 1.1, cutoff: float = 1350.0) -> np.ndarray:
    n = max(64, int(round(dur * SR)))
    t = time_vec(n)
    f = mtof(midi)
    sig = (
        0.75 * np.sin(2.0 * math.pi * f * t)
        + 0.28 * np.sin(4.0 * math.pi * f * t) * np.exp(-t / 0.22)
        + 0.12 * np.sin(6.0 * math.pi * f * t) * np.exp(-t / 0.10)
    )
    return filt_sos(sig, "lowpass", cutoff, order=2) * np.minimum(1.0, t / 0.005) * np.exp(-t / (dur * 0.34))


def felt_kick(rng: np.random.Generator, amp: float = 0.85) -> np.ndarray:
    n = int(0.45 * SR)
    t = time_vec(n)
    f = 39.0 + 52.0 * np.exp(-t / 0.032)
    body = np.sin(2.0 * math.pi * np.cumsum(f) / SR) * np.exp(-t / 0.19)
    thump = filt_sos(rng.standard_normal(n), "lowpass", 240.0, order=2) * np.exp(-t / 0.015) * 0.22
    return (np.tanh((body + thump) * 1.35) / math.tanh(1.35)) * np.minimum(1.0, t / 0.0025) * amp


def arch_rim(rng: np.random.Generator, amp: float = 0.25) -> np.ndarray:
    n = int(0.08 * SR)
    t = time_vec(n)
    wood = np.sin(2.0 * math.pi * 430.0 * t) * np.exp(-t / 0.012) * 0.65 + np.sin(2.0 * math.pi * 890.0 * t) * np.exp(-t / 0.007) * 0.25
    air = filt_sos(rng.standard_normal(n), "bandpass", [1100.0, 2600.0], order=2) * np.exp(-t / 0.010) * 0.5
    return (wood + air) * amp


def brushed_shaker(rng: np.random.Generator, amp: float = 0.15) -> np.ndarray:
    n = int(0.095 * SR)
    t = time_vec(n)
    nz = filt_sos(rng.standard_normal(n), "bandpass", [4800.0, 9200.0], order=2)
    return nz * np.minimum(1.0, t / 0.016) * np.exp(-t / 0.028) * amp


def sweep_bandnoise(dur: float, f0: float, f1: float, rng: np.random.Generator, q: float = 0.8, peak: float = 0.72) -> np.ndarray:
    n = max(64, int(round(dur * SR)))
    x = rng.standard_normal(n)
    out = np.zeros(n, dtype=np.float64)
    block = 256
    zi = None
    for s in range(0, n, block):
        e = min(s + block, n)
        u = (s + e) * 0.5 / n
        fc = float(np.clip(f0 * ((f1 / f0) ** u), 60.0, SR * 0.42))
        lo, hi = max(40.0, fc / (1.0 + 0.5 / q)), min(SR * 0.46, fc * (1.0 + 0.5 / q))
        sos = butter(2, [lo, hi], btype="bandpass", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        out[s:e], zi = sosfilt(sos, x[s:e], zi=zi)
    mx = float(np.max(np.abs(out))) or 1.0
    env = np.sin(math.pi * np.linspace(0.0, 1.0, n)) ** 1.2
    return (out / mx) * peak * env


def arch_tick(freq: float = 2650.0, dur: float = 0.042) -> np.ndarray:
    n = int(dur * SR)
    t = time_vec(n)
    tone = np.sin(2.0 * math.pi * freq * t) + 0.45 * np.sin(2.0 * math.pi * freq * 2.41 * t) + 0.25 * np.sin(2.0 * math.pi * freq * 3.87 * t)
    trans = np.maximum(0.0, 1.0 - t / 0.0015) * 0.4
    return tone * np.exp(-t / 0.0065) * 0.65 + trans


def glass_chime(freqs: list[float], dur: float = 0.90, tau: float = 0.25) -> np.ndarray:
    n = int(dur * SR)
    t = time_vec(n)
    out = np.zeros(n, dtype=np.float64)
    for j, f in enumerate(freqs):
        a = np.minimum(1.0, t / 0.003) * np.exp(-t / tau)
        s = np.sin(2.0 * math.pi * f * t) + 0.22 * np.sin(4.0 * math.pi * f * t) * np.exp(-t / 0.12)
        out += (1.0 / (1.0 + 0.3 * j)) * a * s
    return out


def impact_hit(dur: float = 0.70, base_hz: float = 74.0) -> np.ndarray:
    n = int(dur * SR)
    t = time_vec(n)
    f = 34.0 + base_hz * np.exp(-t / 0.06)
    return np.tanh(np.sin(2.0 * math.pi * np.cumsum(f) / SR) * 1.4) * np.minimum(1.0, t / 0.004) * np.exp(-t / (dur * 0.36))


def pop_hit(f0: float, f1: float, dur: float = 0.15) -> np.ndarray:
    n = int(dur * SR)
    t = time_vec(n)
    f = f1 + (f0 - f1) * np.exp(-t / (dur * 0.25))
    return np.sin(2.0 * math.pi * np.cumsum(f) / SR) * np.minimum(1.0, t / 0.003) * np.exp(-t / (dur * 0.38))


def blip_note(freq: float, dur: float = 0.36, tau: float = 0.12) -> np.ndarray:
    n = int(dur * SR)
    t = time_vec(n)
    return (np.sin(2.0 * math.pi * freq * t) + 0.25 * np.sin(4.0 * math.pi * freq * t)) * np.minimum(1.0, t / 0.004) * np.exp(-t / tau)


def synthesize_stems(
    timeline: dict,
    out_bed: Path,
    out_sfx: Path,
    out_log: Path,
    target_bpm: float = 118.0,
    transpose: int = 0,
    seed: int = 2026,
) -> dict:
    """Synthesize tempo-locked music bed and trigger-locked SFX stem."""
    rng = np.random.default_rng(seed)
    fps = float(timeline.get("fps", 30.0))
    total_frames = int(timeline["totalFrames"])
    dur = total_frames / fps
    n_samples = int(round(dur * SR))
    scenes = timeline.get("scenes", [])
    by_id = {str(s.get("id")): s for s in scenes}

    # Snap drop time to mid-reel hero or explicit 's06' if present, else midpoint bar
    drop_sc = by_id.get("s06") or scenes[len(scenes) // 2]
    end_sc = by_id.get("s09_endcard") or scenes[-1]
    t_drop = float(drop_sc["startFrame"]) / fps if drop_sc["startFrame"] > 0 else dur * 0.5
    t_resolve = float(end_sc["startFrame"]) / fps

    lo_b = max(4, math.ceil((target_bpm - 2.0) * t_drop / 60.0))
    hi_b = max(lo_b, math.floor((target_bpm + 2.0) * t_drop / 60.0))
    cands = [c for c in range(lo_b, hi_b + 1) if c % 4 == 0]
    best_beats = cands[0] if cands else max(4, round(target_bpm * t_drop / 60.0))
    beat_dur = t_drop / best_beats
    bpm = 60.0 / beat_dur
    t_origin = (best_beats % 4) * beat_dur
    bar_dur = 4.0 * beat_dur

    sh = lambda notes: [m + transpose for m in notes]
    prog_act1 = [
        (sh([50, 53, 57, 60, 64]), 38 + transpose),
        (sh([48, 55, 57, 62, 64]), 36 + transpose),
        (sh([47, 53, 57, 60, 62]), 43 + transpose),
        (sh([45, 55, 57, 60, 64]), 33 + transpose),
    ]
    prog_drop = [
        (sh([50, 57, 60, 64, 65, 69]), 38 + transpose),
        (sh([46, 53, 57, 60, 62, 69]), 34 + transpose),
        (sh([48, 55, 57, 62, 64, 67]), 36 + transpose),
        (sh([45, 52, 57, 60, 64, 67]), 33 + transpose),
    ]
    susp_chord = (sh([45, 52, 57, 62, 64, 69]), 33 + transpose)
    resolve_chord = (sh([50, 57, 62, 64, 66, 69, 74]), 38 + transpose)

    pad_bus = np.zeros((2, n_samples), dtype=np.float64)
    sub_bus = np.zeros((2, n_samples), dtype=np.float64)
    drum_bus = np.zeros((2, n_samples), dtype=np.float64)
    pluck_bus = np.zeros((2, n_samples), dtype=np.float64)

    t_cur, bar_idx = t_origin, 0
    while t_cur < t_resolve - 0.25:
        is_drop = t_cur >= t_drop - 1e-4
        notes, bass_m = susp_chord if (t_cur >= t_resolve - bar_dur - 0.35) else (prog_drop if is_drop else prog_act1)[bar_idx % 4]
        seg_dur = min(bar_dur + 0.65, (t_resolve + 0.70) - t_cur)
        add_stereo(pad_bus, t_cur, luxury_pad(notes, seg_dur, rng), gain=0.84 if is_drop else 0.68)
        add_stereo(sub_bus, t_cur, sub_note(bass_m, min(1.8 * beat_dur, seg_dur)), gain=0.86 if is_drop else 0.68)
        if is_drop:
            add_stereo(sub_bus, t_cur + 2.0 * beat_dur, sub_note(bass_m + 7, 1.3 * beat_dur), gain=0.70)
        bar_idx += 1
        t_cur += bar_dur

    fin_dur = max(1.5, dur - t_resolve)
    add_stereo(pad_bus, t_resolve - 0.10, luxury_pad(resolve_chord[0], fin_dur + 0.10, rng, detune=7.8, atk=0.32, rel=0.95), gain=1.08)
    add_stereo(sub_bus, t_resolve, sub_note(resolve_chord[1], max(0.8, fin_dur - 0.25), warmth=0.24, atk=0.04), gain=0.74)
    for k, m in enumerate(sh([62, 66, 69, 74, 76, 78])):
        t_n = t_resolve + k * 0.17
        if t_n < dur - 0.30:
            add_stereo(pluck_bus, t_n, rhodes_pluck(m, dur=min(2.1, dur - t_n), cutoff=1850.0), gain=0.32, pan=-0.40 + k * 0.16)

    pre_drop_mute = max(0.0, t_drop - 1.35)
    total_beats = int(math.floor((t_resolve - 0.35 - t_origin) / beat_dur))
    for b in range(max(0, total_beats)):
        tb = t_origin + b * beat_dur
        if pre_drop_mute <= tb < t_drop - 1e-4:
            continue
        bib = b % 4
        is_drop = tb >= t_drop - 1e-4
        if is_drop or bib in (0, 2):
            add_stereo(drum_bus, tb, felt_kick(rng, 0.90 if bib == 0 else 0.70), gain=0.82 if is_drop else 0.65)
        if bib in (1, 3):
            add_stereo(drum_bus, tb, arch_rim(rng, 0.26 if is_drop else 0.18), gain=0.72, pan=0.14)
        add_stereo(drum_bus, tb + 0.5 * beat_dur, brushed_shaker(rng, 0.22 if is_drop else 0.14), gain=0.80, pan=0.28)
        if is_drop:
            note = resolve_chord[0][b % len(resolve_chord[0])]
            add_stereo(pluck_bus, tb, rhodes_pluck(note, dur=1.0, cutoff=1550.0), gain=0.20, pan=0.3 * math.sin(b * 0.85))

    pad_filt = peaking_dip(sweep_lp(pad_bus, lambda t: 1750.0 if t >= t_resolve else (1500.0 if t >= t_drop else 920.0)), fc=1850.0, db=-3.5)
    pluck_wet = pingpong_delay(pluck_bus, delay_s=0.75 * beat_dur)
    verb_bus = hall_reverb(pad_filt * 0.36 + pluck_bus * 0.62 + pluck_wet * 0.46 + drum_bus * 0.10, rng)
    bed = mono_below(filt_sos(sub_bus * 0.85 + pad_filt * 0.82 + drum_bus * 0.72 + pluck_bus * 0.65 + pluck_wet * 0.45 + verb_bus * 0.44, "highpass", 26.0))

    fin_n, fout_n = min(n_samples, int(0.14 * SR)), min(n_samples, int(0.85 * SR))
    bed[:, :fin_n] *= np.linspace(0.0, 1.0, fin_n)
    bed[:, -fout_n:] *= 0.5 * (1.0 + np.cos(math.pi * np.linspace(0.0, 1.0, fout_n)))
    pk = float(np.max(np.abs(bed))) or 1.0
    bed = np.tanh(1.25 * bed / pk) / math.tanh(1.25)
    bed *= 10.0 ** ((-15.0 - integrated_lufs_bs1770(bed)) / 20.0)
    tp = float(np.max(np.abs(bed)))
    if tp > 10.0 ** (-2.0 / 20.0):
        bed *= (10.0 ** (-2.0 / 20.0)) / tp
    write_wav_stereo(out_bed, bed)

    # Key-locked SFX stem driven directly from timeline scene boundaries & spoken triggers
    sfx_bus = np.zeros((2, n_samples), dtype=np.float64)
    cue_log = []
    dorian_hz = [mtof(m) for m in sh([62, 65, 67, 69, 72, 74, 76, 79, 81])]
    resolve_hz = [mtof(m) for m in sh([74, 78, 81, 86, 88])]

    def put_cue(t_s: float, kind: str, sig: np.ndarray, gain: float, pan: float = 0.0, label: str = "") -> None:
        tc = max(0.0, min(dur - 0.03, float(t_s)))
        add_stereo(sfx_bus, tc, sig, gain=gain, pan=pan)
        cue_log.append({"time": round(tc, 4), "frame": int(round(tc * fps)), "generator": kind, "gain": round(gain, 3), "pan": round(pan, 2), "label": label})

    put_cue(0.0, "impact", impact_hit(0.52), 0.19, 0.0, "opener_sub_impact")
    put_cue(0.0, "arch_tick", arch_tick(2800.0), 0.14, -0.18, "opener_tick")
    put_cue(1.0 / fps, "glass_chime", glass_chime(resolve_hz[:3], dur=0.90, tau=0.25), 0.13, 0.15, "opener_glass_chime")

    for idx, sc in enumerate(scenes):
        sid = str(sc.get("id", idx))
        if sc["startFrame"] > 0:
            tc = sc["startFrame"] / fps
            pan = -0.28 if idx % 2 else 0.28
            put_cue(tc - 0.13, "whoosh", sweep_bandnoise(0.20, 420.0, 3400.0, rng), 0.15, pan, f"{sid}:cut_whip")
            put_cue(tc, "arch_tick", arch_tick(2600.0 + (idx % 4) * 150.0), 0.14, -pan * 0.4, f"{sid}:cut_tick")
            if sid == str(drop_sc.get("id")):
                put_cue(tc - 1.35, "riser", sweep_bandnoise(1.35, 240.0, 5100.0, rng, peak=0.85), 0.22, 0.0, f"{sid}:hero_riser")
                put_cue(tc, "impact", impact_hit(1.15), 0.26, 0.0, f"{sid}:hero_impact")
        for t_idx, (t_name, l_frame) in enumerate((sc.get("triggers") or {}).items()):
            tf = (sc["startFrame"] + int(l_frame)) / fps
            pn = -0.35 + 0.70 * ((t_idx % 3) / 2.0)
            freq = dorian_hz[t_idx % len(dorian_hz)]
            if "endcard" in sid or "resolve" in t_name.lower():
                put_cue(tf + 0.01, "glass_chime", glass_chime(resolve_hz, dur=1.8, tau=0.65), 0.18, 0.0, f"{sid}:{t_name}_chime")
            else:
                put_cue(tf, "blip", blip_note(freq), 0.13, pn, f"{sid}:{t_name}_blip")

    sfx_bus = sfx_bus + 0.14 * hall_reverb(sfx_bus, rng, sec=1.2, damp=3000.0)
    sfx_pk = float(np.max(np.abs(sfx_bus))) or 1.0
    if sfx_pk > 10.0 ** (-2.5 / 20.0):
        sfx_bus *= (10.0 ** (-2.5 / 20.0)) / sfx_pk
    write_wav_stereo(out_sfx, sfx_bus)

    out_log.parent.mkdir(parents=True, exist_ok=True)
    with open(out_log, "w", encoding="utf-8") as f:
        json.dump(sorted(cue_log, key=lambda x: x["time"]), f, indent=2)

    return {
        "bpm": round(bpm, 4),
        "dropTimeSec": round(t_drop, 4),
        "resolveTimeSec": round(t_resolve, 4),
        "durationSec": round(dur, 4),
        "bedLufs": round(integrated_lufs_bs1770(bed), 2),
        "cueCount": len(cue_log),
        "musicBed": str(out_bed),
        "sfxStem": str(out_sfx),
        "cueLog": str(out_log),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Synthesize tempo- and key-locked bed + SFX stems.")
    parser.add_argument("--timeline", required=True, type=Path)
    parser.add_argument("--out-bed", required=True, type=Path)
    parser.add_argument("--out-sfx", required=True, type=Path)
    parser.add_argument("--out-log", required=True, type=Path)
    parser.add_argument("--bpm", type=float, default=118.0)
    parser.add_argument("--transpose", type=int, default=0, help="Semitone shift from D (0=D minor->Dadd9)")
    parser.add_argument("--output", required=True, type=Path, help="Output JSON metadata file")
    args = parser.parse_args()

    try:
        timeline = json.loads(args.timeline.read_text(encoding="utf-8"))
        meta = synthesize_stems(timeline, args.out_bed, args.out_sfx, args.out_log, args.bpm, args.transpose)
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(meta, indent=2), encoding="utf-8")
        print(f"Success! Synthesized {meta['cueCount']} cues at {meta['bpm']} BPM -> {args.output}")
        return 0
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
