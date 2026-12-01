# Noble Magnolia Mohali — Technical Architecture & Pipeline Capability Report

**Machine & Environment Verified:**
- **Host Hardware:** Apple M2 @ 2400 MHz (8 cores), **8.0 GB Total Physical RAM** (`8589934592` bytes; `1.2 GB` free under concurrent swarm Whisper load), `30.9 GB` free disk space.
- **OS / Architecture:** macOS (`darwin arm64`), Xcode/Swift 6.3.3 (`arm64-apple-macosx28.0`), Node.js `v26.11.1`, FFmpeg/FFprobe `9.0.2`.
- **Constraint Respected:** `./workspace-base/` inspected **read-only**; all probes and test renders executed inside `./research/tech_probe/`.

---

## 1. HyperFrames CLI & Runtime Status (`v0.9.52`)

### 1.1 Exact Command Outputs (`usage`, `doctor`, `version`)
- `npx hyperframes --version`: `0.9.52` (`0.9.53` available).
- `npx hyperframes usage --json`:
  ```json
  {"status":"unknown","reason":"unsupported_harness"}
  ```
- `npx hyperframes doctor` key diagnostics:
  - **CLI Binary:** `/opt/homebrew/lib/node_modules/hyperframes/bin/hyperframes.mjs`
  - **Memory Warning:** `✗ Memory: 8.0 GB total · 1.2 GB available — Low memory — renders may fail. Close other apps or increase RAM.`
  - **ASR (`whisper-cpp`):** `✓ /opt/homebrew/bin/whisper-cli` (installed; models cache at `~/.cache/hyperframes/whisper/models/`). `parakeet-tdt-0.6b-v3` NOT installed (`hyperframes models install parakeet`).
  - **Local AI Optional Fallbacks:** `TTS (Kokoro)` NOT installed; `BGM (MusicGen)` NOT installed; `onnxruntime-node` NOT installed (installs on first use); `@google/genai` NOT installed (installs on first use).
  - **FFmpeg / FFprobe:** `✓ ffmpeg 9.0.2` & `ffprobe 9.0.2` at `/opt/homebrew/bin/`. *(Note: `doctor` warns loudness numbers are only strictly comparable against `8.0.1`, and `ffmpeg` 9.0.2 here is compiled **without** `drawtext`/`libfreetype`.)*
  - **Cached Headless Chrome:** `✓ ~/.cache/hyperframes/chrome/chrome-headless-shell/mac_arm-152.0.7977.30/chrome-headless-shell-mac-arm64/chrome-headless-shell`
  - **Docker:** `✗ Not found / not running`.

### 1.2 Subcommands Verified (`transcribe`, `tts`, `remove-background`)
- **`hyperframes transcribe`:** Supports `--engine auto|parakeet|whisper|heygen`, `--model tiny.en|base.en|small.en|medium.en|small|medium|large-v3`, `--language`, `--json`, and `--to srt|vtt`. Whisper CLI runs locally via `/opt/homebrew/bin/whisper-cli`.
- **`hyperframes tts`:** Kokoro-82M local TTS (`af_heart`, `af_nova`, `am_adam`, etc.), currently **unavailable offline** until `pip install kokoro-onnx soundfile`.
- **`hyperframes remove-background --info` & source audit (`/opt/homebrew/lib/node_modules/hyperframes/dist/chunk-LIPVGXPV.js`):**
  - **Default Model:** `u2net_human_seg` (`~168 MB` ONNX download from `rembg` releases, **not cached** yet; requires auto-installing `onnxruntime-node`).
  - **Providers:** `cpu`, `coreml` (`Auto-selected: CoreML`).
  - **Peak Memory:** `~1500 MB` (`MODEL_MEMORY_MB["u2net_human_seg"] = 1500`).
  - **Outputs:** `.webm` (`libvpx-vp9`, `yuva420p`, `bt709`, `--quality fast|balanced|best` -> CRF `30|18|12`), `.mov` (ProRes 4444 `prores_ks`, `yuva444p10le`), or `.png`, plus optional `-b / --background-output` hole-cut inverse-alpha plate.
  - **Critical Technical Limitations Found:**
    1. `preprocess()` resizes every frame to **`320×320`** before ONNX inference and upscales the mask back to native dimensions (`lanczos3`), yielding soft/low-res edges on `1080×1920` portraits.
    2. `embedded-captions/scripts/matte.cjs` documents `~9 fps` throughput on CoreML and a **VFR frame-count desync bug** if sources are not normalized to CFR first.

### 1.3 Empirical HyperFrames Render Test (`research/tech_probe/hf_probe/`)
- **Test Composition:** `1080×1920` @ `30fps`, `2.0s` (60 frames), Google Fonts (`Inter`, `Playfair Display`, `JetBrains Mono`) + `window.__hf` seek loop.
- **`npx hyperframes validate --json`:** Passed (`"ok": true, "contrastFailures": 0`), probed GPU:
  `browserGpuMode probe → hardware (WebGL renderer vendor="Google Inc. (Apple)" renderer="ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)")`.
- **`npx hyperframes snapshot --at 0.5`:** Automatically downloaded & localized 29 font faces (`Inter` 11, `Playfair Display` 8, `JetBrains Mono` 10 -> 46 loaded in Chrome) to `~/.cache/hyperframes/fonts/` and rendered `frame-00-at-0.5s.png` + `contact-sheet.jpg`.
- **`npx hyperframes render --fps 30 -o out.mp4`:**
  - Automatically triggered safety guard: `Low-memory render profile active: screenshot capture, auto-worker calibration skipped, pinned to 1 worker` (`totalMemMb: 8192`).
  - **Result:** Valid `1080×1920`, `h264`, `yuv420p`, `30/1 fps`, `2.000s`, `37.8 KB` MP4 rendered in **`20.7s`** (`compile 2.3s`, `setup 5.2s`, `capture 11.4s`, `encode 11.3s`, `assemble 0.9s` — ~`5.3 fps` capture speed).

---

## 2. Remotion + Three.js Capability (`./remotion-base/`)

### 2.1 Package & Architecture Audit (Read-Only)
- **Installed Stack (`./remotion-base/package.json`):**
  - `remotion`, `@remotion/bundler`, `@remotion/cli`, `@remotion/google-fonts`, `@remotion/renderer`: `^4.0.538`
  - `react` / `react-dom`: `^19.3.1` (`@types/react`: `^19.3.0`)
  - `three`: `^0.186.1` (`@types/three`: `^0.186.0`)
  - `typescript`: `^7.0.2`
- **3-Plane Depth Architecture (`src/Iso3D.tsx` + `src/Video.tsx`):**
  - **Plane 1 (`z-index: 2`):** `WorldBackdropTypography` — 3D-projected giant backdrop headlines (`rotateX`, `rotateY`, `rotateZ`) sitting behind 3D geometry.
  - **Plane 2 (`z-index: 3`):** `Iso3DStage` — uses `THREE.PerspectiveCamera` + `THREE.Vector3.project()` onto a 2D `<canvas>` depth-sorted painter's algorithm (`drawList.sort`), clipped strictly to stage viewport bounds, plus `callouts.push()` 3D-tracked leader-line cards (`o───`). *(Zero WebGL context overhead; ultra-light on 8 GB RAM.)*
  - **Plane 3 (`z-index: 4`):** `SpatialCameraHud`, `ForegroundKineticOverlay` (spring physics `{mass: 0.5, stiffness: 120, damping: 14}`), and `SingleWordSubtitleRail` (fixed 9-word non-scrolling pages highlighting strictly 1 word at a time).
- **Render & QA Scripts:**
  - `stills.mjs`: Bundles `src/index.ts`, calls `renderStill(..., {scale: 0.5})`, and stitches `out/contact.png` via `ffmpeg tile=3xN`.
  - `render.sh`: Synthesizes/normalizes audio (`loudnorm=I=-14:TP=-1.0:LRA=11 -ar 48000`), renders silent MP4 (`npx remotion render ... --concurrency=4 --crf=16 --muted`), muxes `AAC 256k`, and generates `out/spectrum.png`.

### 2.2 Empirical Remotion + Three.js WebGL Probe (`research/tech_probe/remotion_probe/`)
- **Test Setup:** Linked `./remotion-base/node_modules`, created a `1080×1920` `ProbeComp.tsx` exercising real **`THREE.WebGLRenderer` + `THREE.PerspectiveCamera` + `BoxGeometry` + `MeshStandardMaterial` + `DirectionalLight` + `GridHelper`** alongside `@remotion/google-fonts` (`Inter`, `SpaceGrotesk`, `JetBrainsMono`, `PlayfairDisplay`).
- **Findings & Gotchas:**
  1. **WebGL & Fonts Verified:** Rendered `out_still.png` cleanly with `OK:WebKit WebGL` and all 4 Google Fonts loaded.
  2. **Browser Startup Timeout Risk on Low RAM:** Under heavy concurrent CPU/RAM load (2 Whisper processes), default 25s browser connect timed out (`TimeoutError: Timed out after 25000 ms`). Raising `timeoutInMilliseconds: 60000` resolved it cleanly:
     - Remotion default binary (`chrome-headless-shell 157.0.8080.0`): `bundleMs: 8322`, `selectMs: 4957`, `renderStillMs: 4555`.
     - Reusing HyperFrames cached binary (`chrome-headless-shell 152.0.7977.30` via `browserExecutable`): `bundleMs: 5647`, `selectMs: 3909`, `renderStillMs: 5509`.
  3. **Concurrency Guard for 8 GB RAM:** `render.sh`'s `--concurrency=4` spawns 4 Chromium tabs simultaneously; for `1080×1920` WebGL/video scenes on 8 GB RAM, pin **`--concurrency=1` or `--concurrency=2`** to prevent OOM/swap stalls.
  4. **Variable Font Stroke Quirk:** Observed in both Remotion and HyperFrames probes that CSS `-webkit-text-stroke` on `Inter` 900 draws internal contour overlaps inside `"A"` crossbars. Fix by using `paint-order: stroke fill`, SVG `<text>`, or solid fills / static font weights for giant backdrop monument typography.

---

## 3. Subject Foreground Segmentation Benchmark (Behind-Subject Text & 3D)

### 3.1 Tool Availability Check
- **Python (`python3`):** `torch 2.14.1`, `torchvision 0.29.1`, `opencv-python 5.0.0.93`, `scikit-image 0.26.0`, `pillow 12.3.0` installed. **`mediapipe` and `rembg` are NOT installed.**
- **FFmpeg (`9.0.2`):** `chromakey`, `colorkey`, `alphamerge`, `overlay` available (`drawtext` NOT compiled).
- **macOS Native Swift + Apple Vision:** `/usr/bin/swift` & `/usr/bin/swiftc` (Swift 6.3.3, `arm64-apple-macosx28.0`) available with hardware Metal/ANE `Vision` (`VNGeneratePersonSegmentationRequest`).
- **HyperFrames Built-in:** `hyperframes remove-background` (`u2net_human_seg`, 320×320 ONNX, ~1500 MB peak RAM, requires ~168 MB download + `onnxruntime-node`).

### 3.2 Empirical Benchmark: Native Apple `Vision` (`apple_seg.swift`)
Compiled `./research/tech_probe/apple_seg.swift` (`swiftc -O`) and tested on talking-head protagonist clip `video_20260827_122726.mp4` (raw `3840×2160` rotated `-90°` AND pre-scaled upright `1080×1920`):

| Method / Quality | Input Resolution | Raw Matte Resolution | Throughput (30-frame seq) | Peak Memory Footprint | Visual Matte Quality (Inspected) |
|---|---|---|---|---|---|
| **Apple Vision `.accurate`** | `1080×1920` H.264 | **`1512 × 2016`** | **`153.5 ms/frame` (`6.5 fps`)** | **`~115 MB`** (`121 MB` footprint / `74 MB` RSS) | Razor-sharp edges on fingers, hair curls, sunglasses, lapel mic, shoes; zero halo in `apple_seg_composite_proof.png` |
| **Apple Vision `.balanced`** | `1080×1920` H.264 | `384 × 512` | **`63.7 ms/frame` (`15.7 fps`)** | **`~71 MB`** (`74 MB` footprint / `58 MB` RSS) | Clean body silhouette, slightly softer hair/shoe borders |
| **Apple Vision `.accurate`** | `3840×2160` HEVC (raw 4K) | `1512 × 2016` | `740.0 ms/frame` (`1.4 fps`) | `~115 MB` | Identical quality, 4.8× slower due to 4K HEVC decode |
| **HyperFrames `u2net_human_seg`** *(audited)* | Scaled to `320×320` | `320 × 320` (upscaled) | `~9 fps` (per `matte.cjs`) | `~1500 MB` | Soft edges at 1080p; documented VFR desync risk; requires 168 MB download |

- **Critical Asset Metadata Warning:** Raw camera clips in `assets/` are encoded as `3840×2160` HEVC with container display-matrix `rotation: -90` and subtle rate drift (`r_frame_rate = 30/1`, `avg_frame_rate ≈ 29.997–30.002`). Always **pre-normalize selected clips to upright `1080×1920` @ `30 fps` CFR** via `ffmpeg -fps_mode cfr -r 30 -vf "scale=1080:1920" -c:v h264_videotoolbox` BEFORE running `VNSequenceRequestHandler` (and read `track.preferredTransform` if running directly on un-normalized clips so the matte is never transposed).

---

## 4. Audio Processing, TTS & Procedural SFX

### 4.1 FFmpeg Audio Filtering & Mastering Chain
- **Verified Filters (`ffmpeg 9.0.2`):** `highpass`, `afftdn`, `arnndn` (needs external `.rnnn`), `acompressor`, `sidechaincompress`, `loudnorm`.
- **Empirical Test on Real Wireless Mic Audio (`video_20260827_111035_audio.mp3`):**
  - Filter chain: `highpass=f=85,afftdn=nf=-22,acompressor=threshold=-18dB:ratio=3:attack=5:release=60,loudnorm=I=-14:TP=-1.0:LRA=7`
  - **Measured Loudness:** Input `-20.27 LUFS` (`-8.98 dBTP`, `LRA 2.30`) → Output **`-13.76 LUFS`** (`-1.00 dBTP`, `LRA 1.40`) at `4.34×` realtime (`1.88s` for `8.13s` clip).
  - `sidechaincompress` is also available to automatically duck any ambient music bed under the cleaned protagonist speech.

### 4.2 `edge-tts` & Procedural `sfx` Foley Engine
- **`edge-tts 7.3.1` (`edge-tts`):** Verified live synthesis (`en-US-AndrewMultilingualNeural`, `rate="-2%"` produced `tts_probe.mp3` + `tts_probe.srt` in ~2s). Indian English neural voices (`en-IN-PrabhatNeural`, `en-IN-NeerjaNeural`, `en-IN-NeerjaExpressiveNeural`) are also available if brief transition pickups are needed; primary dialogue comes from the real protagonist recordings.
- **Procedural SFX Engine (`./remotion-base/sfx/`):**
  - Verified read-only via `PYTHONPATH=./workspace-base/hackathon-video ./remotion-base/.venv/bin/python -B -m sfx --list`.
  - **12 Pure-Python 48 kHz Generators (`synth.py`):** `bandnoise`, `blip`, `chime`, `click`, `envelope`, `impact`, `key`, `pad`, `pop`, `riser`, `scratch`, `whoosh` — plus `dsp.py` (`svf`, `reverb`, `pingpong`, `compress`, `mono_below`).
  - **Loudness Mastering (`mix.py` / `loudness.py`):** Full ITU-R BS.1770-4 / EBU R128 integrated LUFS + 4× oversampled true-peak limiter (`target_lufs=-14.0`, `ceiling_db=-2.0 dBFS` to leave safe AAC encoding headroom), with equal-power stereo panning (`Mix.put(t, samples, gain, pan)`).

---

## 5. Available Fonts & HyperFrames Registry Blocks

### 5.1 Verified Font Inventory (Luxury Real Estate & Editorial 3D Pairing)
- **`@remotion/google-fonts` (ready in `./remotion-base/node_modules/@remotion/google-fonts`):**
  - *Luxury Serif Display:* `PlayfairDisplay`, `CormorantGaramond`, `Cinzel`
  - *Architectural Geometric / Monument Sans:* `Inter`, `SpaceGrotesk`, `Syne`, `Montserrat`, `DMSans`, `PlusJakartaSans`, `Outfit`, `BebasNeue`, `Poppins`
  - *Technical Spec / Telemetry Mono:* `JetBrainsMono`
- **Local Offline `.woff2` Caches (Zero Network Dependency):**
  - `~/.cache/hyperframes/fonts/`: `inter`, `playfair-display`, `jetbrains-mono`, `eb-garamond`, `montserrat`, `oswald`.
  - `$SKILL_ROOT/embedded-captions/modes/standard/fonts/files/`: `cormorant-garamond` (400/700), `bodoni-moda` (400/700), `cinzel` (400/700), `inter` (400–900), `space-grotesk` (400/700), `sora` (400/700), `anton`, `teko`, `shippori-mincho`.
  - `/Library/Fonts`: `Futura`, `Bodoni`, `Clarendon`, `Swis721`, `NewsGoth`, `Rubik`, `NotoSans`.

### 5.2 Relevant HyperFrames Registry Blocks (`448` total via `npx hyperframes catalog`)
- **Behind-Subject & 3D Depth / Camera:** `caption-parallax-layers`, `mk-emphasis-type`, `camera-dolly-zoom`, `camera-rig-depth-stack`, `exploded-stack` (Three.js isometric architecture), `extruded-logo` (Three.js beveled gold/chrome/matte 3D type), `three-orbiting-cards`, `orbit-card`, `gallery-tunnel`, `glass-hero`, `glass-shard-title`, `wireframe-portal-title`, `yt-camera-move`, `pull-back-reveal`, `push-in`, `pan-stations`, `focus-rack`, `rack-focus`, `ui-3d-reveal`.
- **Maps & Location Callouts:** `nyc-paris-flight`, `north-korea-locked-down`, `world-map`, `us-map`, `us-map-flow`, `spain-map`.
- **Architectural Callouts, Specs & Data:** `vox-annotate`, `marker-highlight`, `mk-specs-list`, `mk-progress-stat`, `mk-line-graph`, `mk-usage-arc`, `lt-accent-underline`, `lt-kicker-name`, `lt-mask-reveal`, `lt-clean-bar`, `lt-dark-card`, `lt-side-rule`, `split-tilt-cards`, `grid-card-assemble`, `constellation-hub`, `count-up`, `number-wheel`, `chart-story`, `data-chart`.
- **Kinetic Titles & Transitions:** `kinetic-center-build`, `kinetic-type-swap`, `line-swap`, `headline-slam`, `variable-axis-type`, `weight-wave`, `logo-brand-close`, `cta-lockup`, `cta-close`, `whip-pan-cut`, `cut-the-curve`, `iris-reveal`, `match-cut`, `type-match-cut`, `text-match-cut`, `zoom-through-transition`, `motion-blur`, `editorial-flash-overlay`, `light-sweep-pass`.

---

## 6. Architecture Comparison & Final Recommendation

| Dimension | Option A: Pure Remotion (All-in-One) | Option B: Pure HyperFrames | **Option C: Hybrid Pre-Composited Pipeline (RECOMMENDED)** |
|---|---|---|---|
| **Foreground Subject Segmentation** | No native segmenter; must import pre-cut RGBA/WebM or mask in DOM (heavy) | `remove-background`: `320×320` `u2net_human_seg`, `~1500 MB` RAM, VFR desync risk | **Compiled Swift `VNGeneratePersonSegmentationRequest` (`.accurate`)**: `1512×2016` matte, `~115 MB` RAM, `6.5 fps` @ `1080×1920`, zero downloads |
| **3D Motion & Camera Rig** | Proven `THREE.PerspectiveCamera` + `Iso3D` 3-plane depth + `THREE.WebGLRenderer` + React `spring()` | GSAP + Three.js (`three-orbiting-cards`, `exploded-stack`, `extruded-logo`) + 448 blocks | **Remotion + Three.js** (for custom 3D architectural towers/camera fly-throughs + React springs + `stills.mjs`) OR **HyperFrames** (for rapid block-driven overlays), rendered **without** 4K video decoding inside Chrome |
| **8 GB M2 Memory Safety** | **Medium Risk** if `--concurrency=4` decodes 4K `<OffthreadVideo>` + WebGL simultaneously | **Safe** (auto-pins to 1 worker under 8192 MB threshold, `~5.3 fps` capture) | **Maximum Safety & Speed:** Chromium renders lightweight transparent/graphic passes (`--concurrency=1` or `2`); `ffmpeg` + `h264_videotoolbox` composites raw 1080p footage + mattes natively |
| **Behind-Subject Depth Sandwich** | Heavy in-browser alpha video layering | Uses `render-and-composite.sh` multi-pass pattern (`bg` + `matte` + `fg`) | **Lossless 3-Layer FFmpeg Sandwich:** `[1080p Source + Behind-Subject 3D/Monument Layer] → [Apple Vision Alpha Matte] → [Foreground HUD & Word-Locked Subtitles]` |
| **Audio & SFX Sync** | `timeline.json` + Python `sfx` + `ffmpeg loudnorm` | `hyperframes transcribe` + `normalize-audio` | `hyperframes transcribe` (`whisper-cli`) word timestamps drive exact visual beats + `sfx` procedural foley (`whoosh`, `pop`, `impact`, `chime`, `riser`) + `ffmpeg` mic cleanup (`afftdn` + `highpass` + `acompressor`) + `sidechaincompress` + `-14 LUFS` master |

### Recommended Production Blueprint for Noble Magnolia Mohali (`1080×1920`, 30 fps)
1. **Normalize & Trim Selected Clips (`ffmpeg` + `h264_videotoolbox`):** Convert chosen A-roll & B-roll segments from rotated 4K (`3840×2160`) to upright **`1080×1920`, `30 fps` CFR, `yuv420p` (`bt709`)** before any transcription, matting, or graphic rendering.
2. **Segment Protagonist Clips (`apple_seg.swift` `.accurate`):** Generate **`1512×2016`** RGBA matte sequences (`fg_%04d.png` or `ProRes 4444 .mov`) ONLY for the A-roll talking-head windows where monument typography, 3D towers, or location graphics sit behind the speaker (~25–35s of footage ≈ 2–3 min total segmentation time at ~115 MB RAM).
3. **Render Graphic & 3D Passes in Remotion + Three.js (referencing `./workspace-base/hackathon-video` architecture, `--concurrency=1`, `timeoutInMilliseconds: 60000`) — or HyperFrames for standalone 3D blocks:**
   - **Pass A (Behind-Subject 3D / Monument Layer, transparent RGBA/ProRes 4444):** Giant backdrop architectural typography (`Cormorant Garamond` / `Playfair Display` + `Inter` Black — avoiding `-webkit-text-stroke` variable-font crossbar overlap), `THREE.PerspectiveCamera` 3D site/tower massing, and location pin graphics.
   - **Pass B (Pure 3D / B-Roll / Scale-Model Enhancement Scenes):** Full-frame 3D architectural callouts (`o───` tracked leader lines), Mohali Aerocity / Sector map fly-in, and closing brand lockup.
   - **Pass C (Foreground HUD & Word-Locked Captions, transparent RGBA/ProRes 4444):** Crisp single-word/phrase editorial subtitles synced to `whisper-cli` timestamps + clean spec cards in safe vertical zones.
   - **Mandatory QA Gate:** Run `stills.mjs`-style contact-sheet renders across every beat before full render!
4. **Master Audio (`ffmpeg` + `./remotion-base/sfx/`):** Clean protagonist lapel mic (`highpass=f=85,afftdn=nf=-22,acompressor`), add word/cut-locked procedural `sfx` cues (`whoosh`, `pop`, `click`, `impact`, `chime`, `riser`), sidechain-duck ambient bed under voice, and master final stereo mix to **`-14.0 LUFS` (`-1.0 dBTP` ceiling, `48 kHz`)**.
5. **Final Lossless Composite (`ffmpeg`):** Layer `A-roll BG → Pass A (Behind-Subject 3D/Type) → Protagonist Cutout Matte → Pass C (Foreground HUD/Captions)` and splice with Pass B B-roll/3D scenes, encoding final deliverable with `libx264` (`-crf 15 -pix_fmt yuv420p -colorspace bt709 -movflags +faststart`).
