# Compiled Production & Engineering Bible (Hard-Earned Production Laws)

Real fixes discovered building and shipping multi-plane architectural reels, editorial 3D brand films, and procedural WebGL explainers on macOS and cross-platform workstations.

---

## 1. Visual & 3D Craft Laws (Anti-AI-Slop)
1. **Real Procedural 3D Over Static AI Pictures:**
   - Never generate a single static AI PNG diorama and slap simple overlay lines on top when animated architecture is needed.
   - Build genuine procedural geometry with cached offscreen PBR `THREE.CanvasTexture` materials (`stucco`, `travertine`, `wood`, `windowGlass`, `solar`, `asphalt`, `grass`, `brass`, `gunmetal`, `parchment`), real floor-by-floor rise springs, driving cars, bounce-growing trees, and mechanical props (`WebGL3DWorld.tsx`).
2. **Seamless Ground Shadows (`THREE.ShadowMaterial`):**
   - Putting an opaque paper-colored `MeshLambertMaterial` floor mesh inside a small WebGL viewport creates a visible darker-gray rectangular box against `#F5F3EE` cotton paper.
   - Use **`new THREE.ShadowMaterial({opacity: 0.22..0.24})`** on the WebGL ground plane instead: shadows render crisp on a transparent WebGL background and sit directly on the textured SVG substrate with **zero rectangular seam**.
3. **One Shared `WebGLRenderer` Across Renders:**
   - Do not spawn a new `new THREE.WebGLRenderer()` inside React hooks on every frame—Chrome caps active WebGL contexts (~8–16 per page). Reuse one module-level `sharedRenderer` (`THREE.PCFShadowMap`), set size cleanly per render, and dispose ephemeral per-frame geometries/materials while keeping shared PBR textures intact.
4. **Honest Presenter Staging (Unmasked PIP vs Portrait Cutouts):**
   - Only run portrait masking (`segment_clip.swift` / `u2net_human_seg`) when placing giant monument typography or 3D towers physically **behind** the speaker adds real storytelling value and clean separation exists.
   - If the original presenter framing already looks natural (or hair/low-res footage degrades matte edges), keep the full unmasked shot clean, animate crisp frosted keyword capsules (`Ruko, ruko, ruko!`), and use smooth spring morphs (`full <-> 468×468 white-bevel pip`) matching `DgIEwAjxB4c`.

---

## 2. Audio & FFmpeg Engineering Laws
1. **The `loudnorm` `192 kHz` Truncation Trap (`CRITICAL`):**
   - FFmpeg's `loudnorm` filter internally upsamples audio to **`192000 Hz`** before true-peak limiting. If you follow `loudnorm` immediately with sample-based `atrim=start_sample=0:end_sample=N` (calculated at `48 kHz`), FFmpeg cuts off **3/4 of your audio** (`16.45s` inside a `65.80s` video!).
   - **Fix:** Always insert **`aresample=48000,asetpts=PTS-STARTPTS`** immediately *after* `loudnorm` and *before* `apad,atrim=start_sample=0:end_sample={N}`. Verify final container duration with `ffprobe -show_entries stream=codec_type,duration`.
2. **Zero `ffmpeg atempo` Policy:**
   - Never stretch or compress human speech or TTS to fit guessed shot durations. Clean breaths naturally, measure exact sample length (`frames * 1600` @ `48 kHz / 30 fps`), and drive `timeline.json` from real spoken word boundaries (`whisper-cli`, `faster-whisper` DP, or TTS timestamps).
3. **Longest-Silence-Plateau Phrase Slicing:**
   - When splitting continuous TTS tracks into per-scene files (`editorial-3d-brand-film`), search for the midpoint of the **longest contiguous low-RMS plateau** (`<= 0.004`) between adjacent phrase boundaries—never cut blindly right on trailing Whisper word timestamps.
4. **Two Signature Musical Scores (`-14.0 LUFS`, `Peak <= -1.2 dBFS`):**
   - *Editorial Explainer (`96.0 BPM`):* Swung tight kick + crisp stereo finger-snap/rim crack + silky hi-hat + muted sub bass + deeply low-passed (`<= 760 Hz`) vinyl Rhodes chords, held out or ducked during opening hook speech and dropping cleanly right into scene 1's 3D rise (`audio/build_audio.py`).
   - *Luxury Architectural (`114–118 BPM`):* D-minor ambient cinematic rise resolving to `A9sus4 -> Dadd9` finale + sidechain compression (`-24 dB` behind dialogue, `-15 dB` swells on B-roll drops).
   - **Mandatory Check:** Always demux final encoded MP4 AAC audio back to WAV and listen via `read_file` before delivering.

---

## 3. Remotion, Video Normalization & Cross-Platform Portability
1. **Normalize VFR & Phone Rotation First:** Raw vertical phone clips (`HEVC`, `-90°` display-matrix rotation, `~29.997` VFR) cause matte transposition and gradual frame drift. Always transcode selected ranges to upright `1080×1920 @ 30/1` CFR `yuv420p bt709` via `ffmpeg -fps_mode cfr -r 30` before transcription, matting, or Remotion bundling.
2. **Copy Real Video Files Into Remotion `public/` (Never Symlink):** `@remotion/bundler` skips or 404s external symlinks inside `public/`. Use `cp` / APFS clonefile into `public/clips_raw/` before rendering.
3. **Scale Concurrency to Host RAM:**
   - `<= 10 GB` RAM (e.g., 8 GB Apple Silicon): pin `--concurrency=1` and never run multiple renders concurrently (`timeoutInMilliseconds: 60000`).
   - `>= 16 GB` RAM (e.g., 10-core Apple M4 / workstation): run `concurrency=4..5` for ~4–5× faster single-pass MP4 exports without swap thrashing.
4. **Cross-Platform Segmentation Fallback:**
   - **macOS (Apple Silicon / Intel):** Native Swift [`segment_clip.swift`](../skills/talking-head-arch-reel/scripts/segment_clip.swift) (`VNGeneratePersonSegmentationRequest` `.accurate`) compiles via `swiftc -O` with Metal/ANE acceleration (`1512×2016` raw mask, zero model downloads).
   - **Linux / Windows / WSL2:** Use `hyperframes remove-background` (`u2net_human_seg`), MediaPipe Selfie Segmentation, or select **Unmasked Fullscreen <-> PIP Morph** mode (`procedural_3d_reel_v2`) requiring zero external native frameworks.
5. **Rate Limiting Across Remote Fetches:** All social & client fetchers (`arch_reel_cli.py`, `brand_film_cli.py`, `iso_interlude_cli.py`) share `fcntl` file locks (`1.0 req/s` HTTP, `0.5 req/s` TTS, `yt-dlp --sleep-requests 1.5 --sleep-interval 2`) and fail loudly with `RateLimitError` / HTTP bodies on non-retriable errors.
