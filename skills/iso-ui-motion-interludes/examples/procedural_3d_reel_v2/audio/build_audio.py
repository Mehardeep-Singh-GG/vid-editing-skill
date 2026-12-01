# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "numpy>=1.26",
#   "scipy>=1.12",
# ]
# ///
"""
Step 5 Audio Engine Overhaul (DgIEwAjxB4c Lo-Fi Editorial Hip-Hop Groove + Frame-Locked 3D SFX)
- 96.0 BPM swung tight kick + crisp studio finger-snap + silky shaker + warm muted sub bass
  + heavily low-passed vinyl Rhodes chords (zero cheesy bright synths!).
- Dramatic hook beat-drop right when `Ruko, ruko, ruko!` settles & the 3D Mohali buildings begin rising (`f86`).
- Frame-locked SFX for rising buildings, 3D owner block splits, typing, rotating vault ratchet + unlatch,
  UPI confirmation bell, and walnut gavel strike + emerald wax seal.
- Two-pass linear EBU R128 master (`-14.0 LUFS`, `Peak <= -1.2 dBFS`) + `aresample=48000` sample-exact trim!
"""

import json
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
PROJ = Path(__file__).resolve().parent.parent
AUDIO_DIR = PROJ / "audio"
TL_PATH = PROJ / "src" / "timeline.json"
VOICE_WAV = PROJ / "media_prep" / "voice_full.wav"


def run(cmd: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, text=True, capture_output=True, check=True)


def mtof(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def filt_sos(x: np.ndarray, kind: str, freq, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, freq, btype=kind, fs=SR, output="sos"), x, axis=-1)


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
    ss = max(0, -i0)
    i0 = max(0, i0)
    av = min(sig2.shape[1] - ss, n_tot - i0)
    if av > 0:
        bus[:, i0:i0 + av] += gain * sig2[:, ss:ss + av]


def write_wav(path: Path, stereo: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(stereo.T, -1.0, 1.0) * 32767.0).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


# --- Modern Lo-Fi Editorial Beat Instruments ---

def lofi_kick(dur: float = 0.32) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    freq = 50.0 + 108.0 * np.exp(-t / 0.018)
    body = np.sin(2.0 * math.pi * np.cumsum(freq) / SR) * np.exp(-t / 0.115)
    click = np.sin(2.0 * math.pi * 1650.0 * t) * np.exp(-t / 0.003) * 0.22
    sig = np.tanh((body + click) * 1.45) * np.minimum(1.0, t / 0.0018)
    return filt_sos(sig, "lowpass", 310.0, order=2) * 0.92


def studio_snap_rim(rng: np.random.Generator) -> np.ndarray:
    n = int(0.14 * SR)
    t = np.arange(n) / SR
    # Micro-flam twin skin snap + tight dry wood rim body (wide modern stereo crack)
    noise = rng.standard_normal((2, n))
    snap_hi = filt_sos(noise, "bandpass", [1800.0, 5200.0], order=2)
    env_l = np.exp(-t / 0.016)
    env_r = np.roll(np.exp(-t / 0.018), int(0.008 * SR))
    env_r[:int(0.008 * SR)] = 0.0
    rim = np.sin(2.0 * math.pi * 340.0 * t) * np.exp(-t / 0.019) * 0.45
    l = snap_hi[0] * env_l * 0.85 + rim
    r = snap_hi[1] * env_r * 0.85 + rim
    return np.vstack([l, r]) * 0.62


def silky_hat(rng: np.random.Generator, dur: float = 0.065) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = filt_sos(rng.standard_normal(n), "bandpass", [6500.0, 14500.0], order=2)
    return x * np.exp(-t / 0.014) * np.minimum(1.0, t / 0.001)


def muted_sub_bass(midi: int, dur: float = 0.55) -> np.ndarray:
    n = max(64, int(dur * SR))
    t = np.arange(n) / SR
    f = mtof(midi)
    sig = 0.82 * np.sin(2.0 * math.pi * f * t) + 0.30 * np.sin(4.0 * math.pi * f * t) * np.exp(-t / 0.09)
    sig = np.tanh(sig * 1.25) * np.minimum(1.0, t / 0.006) * np.exp(-t / max(0.12, dur * 0.45))
    return filt_sos(sig, "lowpass", 215.0, order=2)


def tape_rhodes_chord(notes: list[int], dur: float, rng: np.random.Generator) -> np.ndarray:
    n = max(64, int(round(dur * SR)))
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for j, m in enumerate(notes):
        bf = mtof(m)
        # Subtle warm tape wow + soft tine transient, strictly low-passed below 760 Hz so it NEVER feels synthy
        wow = 1.0 + 0.0018 * np.sin(2.0 * math.pi * 1.6 * t + j)
        ph = np.cumsum((bf * wow) / SR)
        voice = (0.86 * np.sin(2.0 * math.pi * ph) + 0.14 * np.sin(4.0 * math.pi * ph) * np.exp(-t / 0.25))
        pan = -0.38 + 0.76 * (j / max(1, len(notes) - 1))
        ang = (pan + 1.0) * math.pi / 4.0
        out[0] += voice * math.cos(ang) * 0.30
        out[1] += voice * math.sin(ang) * 0.30
    na, nr = min(n, int(0.03 * SR)), min(n, int(0.45 * SR))
    env = np.ones(n)
    env[:na] = np.linspace(0.0, 1.0, na)
    env[-nr:] = np.linspace(1.0, 0.0, nr)
    return filt_sos((out / max(1.0, len(notes) * 0.6)) * env * np.exp(-t / 2.2), "lowpass", 760.0, order=2)


# --- Crisp Attention-Grabbing Foley & UI SFX ---

def whoosh_air(dur: float, f0: float, f1: float, rng: np.random.Generator, peak: float = 0.85) -> np.ndarray:
    n = max(64, int(round(dur * SR)))
    x = rng.standard_normal(n)
    out = np.zeros(n)
    zi = None
    for s in range(0, n, 256):
        e = min(n, s + 256)
        u = (s + e) * 0.5 / n
        fc = float(np.clip(f0 * ((f1 / f0) ** u), 70.0, 12000.0))
        sos = butter(2, [max(45.0, fc * 0.62), min(15000.0, fc * 1.48)], btype="bandpass", fs=SR, output="sos")
        if zi is None:
            zi = np.zeros((sos.shape[0], 2))
        out[s:e], zi = sosfilt(sos, x[s:e], zi=zi)
    mx = float(np.max(np.abs(out))) or 1.0
    env = np.sin(math.pi * np.linspace(0.0, 1.0, n)) ** 1.2
    return (out / mx) * peak * env


def sub_drop(dur: float = 0.52, f0: float = 95.0, f1: float = 34.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t / 0.075)
    return np.tanh(np.sin(2.0 * math.pi * np.cumsum(f) / SR) * 1.5) * np.minimum(1.0, t / 0.0025) * np.exp(-t / (dur * 0.36))


def crisp_pop(f: float = 720.0, dur: float = 0.075) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    pitch = f + f * 0.45 * np.exp(-t / 0.008)
    return np.sin(2.0 * math.pi * np.cumsum(pitch) / SR) * np.minimum(1.0, t / 0.002) * np.exp(-t / 0.016)


def mech_key(freq: float, rng: np.random.Generator) -> np.ndarray:
    n = int(0.032 * SR)
    t = np.arange(n) / SR
    tick = np.sin(2.0 * math.pi * freq * t) * 0.50 + np.sin(2.0 * math.pi * 290.0 * t) * 0.38
    air = filt_sos(rng.standard_normal(n), "bandpass", [2600.0, 6800.0]) * 0.24
    return (tick + air) * np.exp(-t / 0.0045)


def vault_ratchet(rng: np.random.Generator) -> np.ndarray:
    n = int(0.048 * SR)
    t = np.arange(n) / SR
    metallic = (np.sin(2.0 * math.pi * 1180.0 * t) + 0.5 * np.sin(2.0 * math.pi * 2460.0 * t)) * 0.5
    click = filt_sos(rng.standard_normal(n), "bandpass", [1800.0, 5200.0]) * 0.4
    return (metallic + click) * np.exp(-t / 0.009)


def walnut_gavel_knock(rng: np.random.Generator) -> np.ndarray:
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    wood = np.sin(2.0 * math.pi * 275.0 * t) * np.exp(-t / 0.042) + 0.5 * np.sin(2.0 * math.pi * 540.0 * t) * np.exp(-t / 0.025)
    crack = filt_sos(rng.standard_normal(n), "bandpass", [1200.0, 3600.0]) * np.exp(-t / 0.008) * 0.45
    return np.tanh((wood + crack) * 1.4) * np.minimum(1.0, t / 0.0015)


def glass_bell(freqs: list[float], dur: float = 0.72, tau: float = 0.21) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for j, f in enumerate(freqs):
        a = np.minimum(1.0, t / 0.0025) * np.exp(-t / tau)
        out += (1.0 / (1.0 + 0.3 * j)) * a * (np.sin(2.0 * math.pi * f * t) + 0.18 * np.sin(4.0 * math.pi * f * t))
    return out


def hall_reverb(bus: np.ndarray, rng: np.random.Generator, sec: float = 1.25) -> np.ndarray:
    ni = int(sec * SR)
    t = np.arange(ni) / SR
    ir = filt_sos(rng.standard_normal((2, ni)) * np.exp(-t / (sec / 5.5)), "lowpass", 2800.0)
    ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True) + 1e-12)
    nt = bus.shape[1]
    return np.vstack([fftconvolve(bus[0], ir[0])[:nt], fftconvolve(bus[1], ir[1])[:nt]])


def build_all() -> int:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    tl = json.loads(TL_PATH.read_text(encoding="utf-8"))
    fps = float(tl["fps"])
    total_frames = int(tl["totalFrames"])
    dur = total_frames / fps
    n_smp = total_frames * (SR // int(fps))
    rng = np.random.default_rng(20261128)

    scenes = {sc["id"]: sc for sc in tl["scenes"]}
    f2t = lambda f: f / fps

    # Beat drop starts right at f86 (`2.867s`) after the unmasked "Ruko, ruko, ruko!" hook stop!
    drop_t = f2t(86)
    t_endcard = scenes["s06_endcard"]["startFrame"] / fps

    # 1) 96.0 BPM Swung Lo-Fi Editorial Groove (Am9 -> Fmaj7 -> Dm9 -> E7/Em7)
    bpm = 96.0
    beat_s = 60.0 / bpm  # 0.625s per quarter note
    bar_s = 4.0 * beat_s  # 2.500s per bar
    kick_sig = lofi_kick()
    snap_sig = studio_snap_rim(rng)
    hat_sig = silky_hat(rng)

    prog = [
        # (bass_midi, rhodes_voicing)
        (45, [57, 60, 64, 67, 71]),  # Am9
        (41, [53, 57, 60, 64, 67]),  # Fmaj9
        (38, [50, 53, 57, 60, 64]),  # Dm9
        (40, [52, 55, 59, 62, 67]),  # Em7(11)
    ]

    bed = np.zeros((2, n_smp), dtype=np.float64)
    # Minimal subtle warm Rhodes pad during hook (0..drop_t) before full beat drop!
    add_stereo(bed, 0.04, tape_rhodes_chord([57, 60, 64, 67, 71], drop_t + 0.1, rng), 0.34, 0.0)

    n_bars = int(math.ceil((dur - drop_t) / bar_s)) + 1
    for bar in range(n_bars):
        bt = drop_t + bar * bar_s
        if bt >= dur - 0.15:
            break
        bass_m, ch = prog[bar % len(prog)]
        # Warm tape Rhodes on beat 1 (gently swells on finale bar too)
        if bt >= t_endcard - 0.4:
            add_stereo(bed, bt, tape_rhodes_chord([50, 57, 62, 66, 69], 2.8, rng), 0.52, 0.0)
        else:
            add_stereo(bed, bt, tape_rhodes_chord(ch, bar_s * 0.96, rng), 0.36, 0.0)

        # Warm muted bass pluck pattern anchored to kick
        add_stereo(bed, bt, muted_sub_bass(bass_m, beat_s * 1.65), 0.66, 0.0)
        add_stereo(bed, bt + 1.75 * beat_s, muted_sub_bass(bass_m + 7, beat_s * 0.72), 0.48, 0.0)
        add_stereo(bed, bt + 2.50 * beat_s, muted_sub_bass(bass_m, beat_s * 1.15), 0.62, 0.0)

        # Punchy Kick (0, 1.75, 2.5 beats) + turnaround kick every 4th bar
        k_steps = [0.0, 1.75, 2.50] + ([3.75] if bar % 4 == 3 else [])
        for ks in k_steps:
            tk = bt + ks * beat_s
            if tk < dur - 0.35:
                add_stereo(bed, tk, kick_sig, 0.80 if ks in (0.0, 2.5) else 0.56, 0.0)

        # Dry Studio Finger-Snap / Rim on beats 1 and 3 (beats 2 & 4 in 4/4)
        for ss in [1.0, 3.0]:
            ts = bt + ss * beat_s
            if ts < dur - 0.3:
                add_stereo(bed, ts, snap_sig, 0.64, 0.04 if ss == 1.0 else -0.04)

        # Swung Hi-Hat groove
        for e in range(8):
            sw = 0.022 if e % 2 == 1 else 0.0
            th = bt + (e * 0.5) * beat_s + sw
            if th < dur - 0.15:
                g = 0.24 if e % 2 == 0 else 0.14
                add_stereo(bed, th, hat_sig, g, -0.18 if e % 2 == 0 else 0.18)

    # Smooth out tail over last 0.45s
    fade = int(0.45 * SR)
    bed[:, -fade:] *= np.linspace(1.0, 0.0, fade)
    bed_wav = AUDIO_DIR / "music_bed.wav"
    write_wav(bed_wav, bed)

    # 2) Bold, Frame-Locked Procedural SFX Cues
    sfx = np.zeros((2, n_smp), dtype=np.float64)
    cues: list[dict] = []

    def put_cue(at_s: float, tag: str, sig: np.ndarray, gain: float, pan: float = 0.0):
        add_stereo(sfx, at_s, sig, gain, pan)
        cues.append({"t": round(at_s, 3), "tag": tag, "gain": gain, "pan": pan})

    # s01_hook: Vinyl Hook Sub-Drop + "Ruko, ruko, ruko!" triple pop + PIP Morph Whoosh & Rising Villa Pops
    put_cue(f2t(4), "s01:hook_sub_drop", sub_drop(0.55, 110.0, 36.0), 0.72, 0.0)
    put_cue(f2t(4), "s01:ruko_1", crisp_pop(620.0), 0.28, -0.22)
    put_cue(f2t(16), "s01:ruko_2", crisp_pop(740.0), 0.28, 0.0)
    put_cue(f2t(28), "s01:ruko_3", crisp_pop(920.0), 0.34, 0.22)
    put_cue(f2t(83), "s01:pip_morph_whoosh", whoosh_air(0.38, 1700.0, 300.0, rng, 0.85), 0.46, 0.0)
    for idx, rf in enumerate([94, 104, 114, 126, 138, 152]):
        put_cue(f2t(rf), f"s01:villa_rise_{idx+1}", crisp_pop(520.0 + idx * 75.0, 0.06), 0.19, -0.35 + idx * 0.14)
    put_cue(f2t(134), "s01:plot_pin", glass_bell([987.77, 1479.98], 0.45, 0.15), 0.22, 0.28)
    put_cue(f2t(162), "s01:checks_pin", crisp_pop(840.0), 0.22, -0.28)

    # s02_owner: Scene Transition + Ownership Split Clicks + 26 chars/s Keyboard Typing + Portal Open + Checkmarks
    put_cue(f2t(282), "s02:owner_whoosh", whoosh_air(0.32, 360.0, 1550.0, rng), 0.36, 0.0)
    for idx in range(4):
        put_cue(f2t(288 + idx * 5), f"s02:slab_split_{idx+1}", crisp_pop(480.0 + idx * 65.0), 0.17, -0.3 + idx * 0.2)
    q = "jamabandi.punjab.gov.in"
    for k in range(len(q)):
        kt = f2t(282 + 28) + k / 26.0
        put_cue(kt, f"s02:type_{k}", mech_key(1850.0 + (k % 5) * 190.0, rng), 0.16, -0.18 + (k % 4) * 0.12)
    put_cue(f2t(282 + 95), "s02:portal_blur_whoosh", whoosh_air(0.34, 420.0, 1750.0, rng), 0.42, 0.0)
    put_cue(f2t(282 + 113), "s02:khasra_highlight", glass_bell([783.99, 1174.66], 0.40, 0.13), 0.22, 0.22)
    put_cue(f2t(282 + 310), "s02:pip_return_whoosh", whoosh_air(0.30, 1300.0, 420.0, rng), 0.34, 0.0)
    put_cue(f2t(282 + 322), "s02:check_1", glass_bell([783.99, 987.77], 0.55), 0.25, -0.2)
    put_cue(f2t(282 + 342), "s02:check_2", glass_bell([880.0, 1174.66], 0.55), 0.25, 0.2)

    # s03_court: Fullscreen Hook + 3D Courthouse & Alert Morph + Stacked Portals + Checkmarks
    put_cue(f2t(732), "s03:cut_impact", sub_drop(0.40, 88.0, 38.0), 0.45, 0.0)
    put_cue(f2t(732 + 85), "s03:court_3d_whoosh", whoosh_air(0.35, 1600.0, 320.0, rng), 0.44, 0.0)
    put_cue(f2t(732 + 92), "s03:courthouse_rise", crisp_pop(420.0, 0.09), 0.24, 0.25)
    put_cue(f2t(732 + 138), "s03:dual_portal_whoosh", whoosh_air(0.34, 420.0, 1800.0, rng), 0.40, 0.0)
    put_cue(f2t(732 + 152), "s03:rcms_hi", crisp_pop(780.0), 0.20, -0.2)
    put_cue(f2t(732 + 164), "s03:ecourts_hi", glass_bell([739.99, 1108.73], 0.38, 0.12), 0.20, 0.2)
    put_cue(f2t(732 + 268), "s03:check_rcms", glass_bell([783.99, 1046.50], 0.50), 0.24, -0.2)
    put_cue(f2t(732 + 282), "s03:check_ecourts", glass_bell([880.0, 1318.51], 0.55), 0.24, 0.2)

    # s04_loan: Bank Vault Wheel Ratchet + Bolt Unlatch + Vault Swing + UPI Paid Ding
    put_cue(f2t(1095), "s04:cut_impact", sub_drop(0.42, 92.0, 38.0), 0.46, 0.0)
    put_cue(f2t(1095 + 78), "s04:vault_whoosh", whoosh_air(0.36, 1700.0, 300.0, rng), 0.46, 0.0)
    for r in range(6):
        put_cue(f2t(1095 + 80 + r * 4), f"s04:wheel_ratchet_{r}", vault_ratchet(rng), 0.20, -0.15 + r * 0.06)
    put_cue(f2t(1095 + 110), "s04:vault_door_open", sub_drop(0.55, 72.0, 30.0), 0.48, 0.0)
    put_cue(f2t(1095 + 95), "s04:upi_popup", glass_bell([659.25, 987.77], 0.45), 0.22, -0.22)
    put_cue(f2t(1095 + 113), "s04:upi_paid_ding", glass_bell([880.0, 1174.66, 1479.98], 0.78), 0.26, 0.22)
    put_cue(f2t(1095 + 297), "s04:check_cersai", glass_bell([987.77, 1318.51], 0.55), 0.24, 0.0)

    # s05_warn: 3 Check Bells -> Matrix Thud -> Exact Frame-Locked Walnut Gavel Strike (1542+118+24 = 1684) + Seal Pop
    for idx, (off, hz) in enumerate([(12, 880.0), (36, 987.77), (60, 1174.66)]):
        put_cue(f2t(1542 + off), f"s05:check_{idx+1}", glass_bell([hz, hz * 1.5], 0.38, 0.12), 0.22, -0.3 + idx * 0.3)
    put_cue(f2t(1542 + 118), "s05:matrix_thud", sub_drop(0.50, 78.0, 34.0), 0.45, 0.0)
    put_cue(f2t(1542 + 118 + 24), "s05:gavel_strike", walnut_gavel_knock(rng), 0.65, -0.12)
    put_cue(f2t(1542 + 118 + 29), "s05:wax_seal_pop", glass_bell([987.77, 1479.98], 0.50, 0.14), 0.24, 0.20)
    put_cue(f2t(1542 + 248), "s05:full_return_whoosh", whoosh_air(0.32, 340.0, 1650.0, rng), 0.40, 0.0)

    # s06_endcard: Warm Resolving Shimmer
    put_cue(f2t(1896), "s06:finale_whoosh", whoosh_air(0.34, 1500.0, 380.0, rng), 0.40, 0.0)
    put_cue(f2t(1898), "s06:finale_chime", glass_bell([587.33, 739.99, 880.0, 1174.66], 1.65, 0.48), 0.26, 0.0)

    sfx = sfx + 0.12 * hall_reverb(sfx, rng, 1.0)
    sfx_wav = AUDIO_DIR / "sfx_stem.wav"
    write_wav(sfx_wav, sfx)
    (AUDIO_DIR / "sfx_cue_log.json").write_text(json.dumps(cues, indent=2), encoding="utf-8")

    # 3) Sidechain Duck Bed Under Dialogue -> Mix -> 2-Pass Linear EBU R128 Master (-14.0 LUFS) + aresample=48000!
    ducked_wav = AUDIO_DIR / "music_ducked.wav"
    pre_wav = AUDIO_DIR / "premaster.wav"
    master_wav = AUDIO_DIR / "master_audio.wav"

    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(bed_wav), "-i", str(VOICE_WAV),
        "-filter_complex", (
            f"[0:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,equalizer=f=2100:t=q:w=1.0:g=-3.5,volume=1.8dB,apad[bed];"
            f"[1:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,apad[sc];"
            f"[bed][sc]sidechaincompress=threshold=0.025:ratio=3.8:attack=10:release=160:knee=4:link=average,"
            f"apad,atrim=start_sample=0:end_sample={n_smp}[duck]"
        ),
        "-map", "[duck]", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(ducked_wav),
    ])

    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(VOICE_WAV), "-i", str(ducked_wav), "-i", str(sfx_wav),
        "-filter_complex", f"[0:a][1:a][2:a]amix=inputs=3:weights=1.0 0.85 0.92:normalize=0:dropout_transition=0,apad,atrim=start_sample=0:end_sample={n_smp}[m]",
        "-map", "[m]", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(pre_wav),
    ])

    p1 = run(["ffmpeg", "-i", str(pre_wav), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=4:print_format=json", "-f", "null", "-"])
    st = json.loads(p1.stderr[p1.stderr.rfind("{"):p1.stderr.rfind("}") + 1])
    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(pre_wav),
        "-af", (
            f"loudnorm=I=-14.0:TP=-1.2:LRA=4:measured_I={st['input_i']}:measured_TP={st['input_tp']}:"
            f"measured_LRA={st['input_lra']}:measured_thresh={st['input_thresh']}:offset={st['target_offset']}:linear=true,"
            f"aresample={SR},asetpts=PTS-STARTPTS,apad,atrim=start_sample=0:end_sample={n_smp}"
        ),
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", str(master_wav),
    ])

    eb = run(["ffmpeg", "-hide_banner", "-i", str(master_wav), "-af", "ebur128=peak=true", "-f", "null", "-"])
    print("[build_audio] master_audio.wav Summary:\n" + "\n".join(eb.stderr.split("Summary:")[-1].splitlines()[:7]))

    wave_png = AUDIO_DIR / "wave.png"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(master_wav), "-filter_complex", "showwavespic=s=1600x400:colors=#1452D6|#0B8562", "-frames:v", "1", str(wave_png)])
    print(f"DONE audio master ({len(cues)} cues, {n_smp} samples) -> {master_wav}")
    return 0


if __name__ == "__main__":
    raise SystemExit(build_all())
