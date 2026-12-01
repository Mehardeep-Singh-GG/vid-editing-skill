---
name: vid-editing-skill
description: >-
  Compiled 3-in-1 agentic video production suite uniting (1) 3-plane talking-head architectural &
  real-estate reels with fumble surgery and Apple Vision / fallback portrait segmentation,
  (2) tactile 16:9 & 9:16 editorial 3D brand films with silence-plateau VO slicing and dual-aspect
  Three.js scenes, and (3) DgIEwAjxB4c-grade procedural PBR Three.js 3D architectural risers,
  fullscreen-to-PIP spring morphs, browser/checklist interludes, and 96 BPM swung lo-fi + foley
  mastering (-14.0 LUFS). Includes curated YouTube, Facebook, and Instagram contact sheets, Python
  CLIs, Swift Metal segmenter, and runnable Remotion + Three.js production kits.
---

# Vid Editing Suite (`vid-editing-skill`) — Compiled 3-in-1 Production Skill

> **Portable Multi-System Skill & Plugin:** Works standalone via root `SKILL.md` OR as a modular bundle inside [`skills/`](./skills/) across Antigravity, Claude Code, Codex, Cursor, and `npx skills add Mehardeep-Singh-GG/vid-editing-skill`.

---

## 1. Visual Calibration First (Mandatory Contact Sheet & Reference Inspection)

Before designing any timeline or React/Three.js scene, **open and visually inspect** the saved reference contact sheets and URL breakdowns so framing, cutout cleanliness, 3D materiality, negative space, and audio cadence match proven real-world benchmarks:

- **Complete YouTube, Facebook & Instagram Reference Directory:** [`references/youtube_and_reel_references.md`](./references/youtube_and_reel_references.md) *(7 YouTube refs, 1 FB real estate drone ref, 4 IG Real Estate/Editorial Reels with exact URLs, LUFS/WPM/cut metrics & craft lessons)*
- **Complete Contact Sheet Visual Atlas:** [`references/contact_sheet_atlas.md`](./references/contact_sheet_atlas.md) *(direct links to every contact sheet across all 3 sub-skills + v2 Procedural 3D benchmark)*
- **Compiled Production & Engineering Bible:** [`references/compiled_production_bible.md`](./references/compiled_production_bible.md) *(cross-platform segmentation, `THREE.ShadowMaterial`, `loudnorm` `aresample=48000` sample-exact rule, Remotion `public/` symlink trap, hardware concurrency)*

**Key Priority Visual Benchmarks to Read First (`read_file`):**
- `./skills/talking-head-arch-reel/resources/video_references/ig_reels/reel2_contact_4x4.png` — *Actual Noble Magnollia 4,451 sq.ft. walkthrough (`DdtednuGHZ6`): full-body framing + floor-plane perspective text + behind-speaker callouts.*
- `./skills/talking-head-arch-reel/resources/video_references/ig_reels/reel3_contact_4x4.png` — *60 fps 3-plane depth (`DeJm9kGPdv7`): giant background display behind speaker + hollow text in front + dual B-roll cards.*
- `./skills/talking-head-arch-reel/resources/video_references/yt_fb/04_SCw6ixhizg4_sheet.png` & `08_fb_1089063747251947_sheet.png` — *Real estate drone callouts, tracked leader pins, glowing parcel outlines, & block breakdowns.*
- `./skills/iso-ui-motion-interludes/resources/dg_reel_ref/reel4_hook_0_6s_4fps.png` & `reel4_full_00_39s_1fps.png` — *`DgIEwAjxB4c` Fullscreen <-> Framed PIP morph + tactile paper + Safari portals + matrix.*
- `./skills/iso-ui-motion-interludes/resources/procedural_3d_v2_benchmark/contact_v2.png` — *Pure procedural PBR Three.js 3D villas rising floor-by-floor, opening bank vault, brass scales + walnut gavel, & unmasked PIP morph.*
- `./skills/editorial-3d-brand-film/resources/contact_sheets/details_vane_motion.png` & `details_ritu_4k.png` — *Split-cut gap reveals, halftone shadows, polar dial rings, & `~82%` bone paper negative space.*

---

## 2. Included Sub-Skills & Capability Router

Resolve the suite directory cleanly on any OS (`SUITE_DIR` = directory containing this `SKILL.md`):

| Sub-Skill | Best For | Key Engines & Code Templates |
|---|---|---|
| [**1. `talking-head-arch-reel`**](./skills/talking-head-arch-reel/SKILL.md) | Raw presenter camera takes + real-estate B-roll requiring **behind-subject typography / 3D towers** (`Pass A` -> `Portrait Matte` -> `Pass B` -> `Pass C`) | [`arch_reel_cli.py`](./skills/talking-head-arch-reel/scripts/arch_reel_cli.py), [`segment_clip.swift`](./skills/talking-head-arch-reel/scripts/segment_clip.swift) (macOS Metal ANE `1512×2016`), [`sfx_synth.py`](./skills/talking-head-arch-reel/scripts/sfx_synth.py), [`remotion_arch_template/`](./skills/talking-head-arch-reel/examples/remotion_arch_template/) |
| [**2. `editorial-3d-brand-film`**](./skills/editorial-3d-brand-film/SKILL.md) | Narrated (`Sarvam` / `ElevenLabs` / VO) **16:9 + 9:16 tactile 3D brand films** with calm reading holds, silence-plateau phrase slicing, & `@remotion/three` scenes | [`brand_film_cli.py`](./skills/editorial-3d-brand-film/scripts/brand_film_cli.py), [`audio_dsp.py`](./skills/editorial-3d-brand-film/scripts/audio_dsp.py), [`stills_template.mjs`](./skills/editorial-3d-brand-film/templates/stills_template.mjs), [`render_template.sh`](./skills/editorial-3d-brand-film/templates/render_template.sh) |
| [**3. `iso-ui-motion-interludes`**](./skills/iso-ui-motion-interludes/SKILL.md) | Explainer reels (`DgIEwAjxB4c` / Procedural 3D v2) uniting **unmasked Fullscreen <-> PIP morphs**, **real floor-by-floor rising 3D buildings**, interactive web portals, checklists, & **96 BPM swung lo-fi + foley** | [`iso_interlude_cli.py`](./skills/iso-ui-motion-interludes/scripts/iso_interlude_cli.py), [`ui_sfx_synth.py`](./skills/iso-ui-motion-interludes/scripts/ui_sfx_synth.py), [`examples/iso_ui_kit/`](./skills/iso-ui-motion-interludes/examples/iso_ui_kit/), [`examples/procedural_3d_reel_v2/`](./skills/iso-ui-motion-interludes/examples/procedural_3d_reel_v2/) |

### Quick Mode Decision Rule
- **Want crisp real-world talking-head with giant behind-the-head numbers/skyline?** -> Use **`talking-head-arch-reel`** (fumble surgery + `segment_clip.swift` + 5-layer FFmpeg matte compositor). Note: if source room/lighting doesn't benefit from matting, **do NOT force a portrait cutout**—keep full-frame unmasked takes and use **Track B (`procedural_3d_reel_v2`)**!
- **Want architectural explainer / check-list / real rising 3D neighborhood + UI portals (`DgIEwAjxB4c`)?** -> Use **`iso-ui-motion-interludes` (`examples/procedural_3d_reel_v2/`)** in a single unified Remotion pass with real `THREE.CanvasTexture` PBR materials & `THREE.ShadowMaterial`.
- **Want dual-aspect (`16:9` + `9:16`) product/company story with synthesized TTS?** -> Use **`editorial-3d-brand-film`** (`fetch-vo --dry-run` -> continuous VO -> longest-silence-plateau `audio-align` -> dual-aspect `MainReel`).

---

## 3. Master Unified Production Workflow (`uv` + `ffmpeg` + `Remotion` + `Three.js`)

```bash
export SUITE_DIR="/path/to/vid-editing-skill"
export ARCH="$SUITE_DIR/skills/talking-head-arch-reel"
export BRAND="$SUITE_DIR/skills/editorial-3d-brand-film"
export ISO="$SUITE_DIR/skills/iso-ui-motion-interludes"
```

### Stage 1 — Audit Assets, Fetch/Inspect References & Lock Facts (Strict Gate)
```bash
# Audit local footage (rotation transform, VFR drift, LUFS, SHA-256)
uv run "$ARCH/scripts/arch_reel_cli.py" audit-media \
  --input-dir "./raw_assets" --limit 50 --output "./out/media_audit.json"

# Decode new YouTube / Instagram / local reference videos into contact sheets (1 req/s rate lock)
uv run "$ISO/scripts/iso_interlude_cli.py" extract-ref-sheets \
  --sources "https://youtube.com/shorts/EXAMPLE" "./ref.mp4" \
  --out-dir "./refs" --limit 3 --output "./out/ref_sheets.json"
```
Verify client URLs, RERA/legal figures, and product numbers **before** scripting. Fail loudly on mismatched competitor/sister-brand signs or watermarks.

### Stage 2 — Dialogue Restoration, Fumble Surgery or Silence-Plateau VO (Strict Gate)
- **Human Presenter Footage:** Run `arch_reel_cli.py prep-media` (denoises + normalizes speech to `-15 LUFS`, upscales/normalizes portrait video to `1080×1920 @ 30.00 fps` CFR `bt709`, extracts `whisper-cli` word triggers -> `src/timeline.json`).
- **Continuous TTS Brand Film:** Run `brand_film_cli.py fetch-vo --dry-run`, synthesize once, then run `brand_film_cli.py audio-align` (monotonic DP word matching + longest contiguous silence-plateau slicing -> `timeline.json` + `audio_qc.png`).
- **Zero `ffmpeg atempo` Rule:** Never time-stretch speech. Natural spoken cadence + pauses define `timeline.json` `totalFrames` (`duration_s * 30`, exact `1600 samples/frame @ 48 kHz`).

### Stage 3 — Portrait Segmentation (Only When Needed) OR Unmasked PIP Staging
- **If using Behind-Subject Depth (`talking-head-arch-reel`):**
  - *macOS Apple Silicon:* `arch_reel_cli.py segment-portrait` compiles & runs Metal/ANE [`segment_clip.swift`](./skills/talking-head-arch-reel/scripts/segment_clip.swift) (`1512×2016` raw mask, `--quality accurate --blur 0.65 --toe 0.01 --keep-main`). Inspect every `proof_*.png`.
  - *Linux / Windows:* Switch `Pass A + Matting` to `hyperframes remove-background` or opt for clean **Unmasked Fullscreen <-> PIP Morphs** via [`PresenterPipLayer.tsx`](./skills/iso-ui-motion-interludes/examples/procedural_3d_reel_v2/src/PresenterPipLayer.tsx).
- **If using Unmasked PIP + 3D Interludes:** Copy normalized CFR `.mp4` files (do **NOT** use symlinks inside Remotion `public/`, as `@remotion/bundler` skips dangling/external symlinks) into `public/clips_raw/`.

### Stage 4 — Genuine Procedural 3D World + Typography + UI Authoring
Adapt [`skills/iso-ui-motion-interludes/examples/procedural_3d_reel_v2/`](./skills/iso-ui-motion-interludes/examples/procedural_3d_reel_v2/) or [`skills/talking-head-arch-reel/examples/remotion_arch_template/`](./skills/talking-head-arch-reel/examples/remotion_arch_template/):
1. **Zero Static AI Diorama Cutouts:** Generate rich procedural PBR `THREE.CanvasTexture` surfaces ([`proceduralTextures.ts`](./skills/iso-ui-motion-interludes/examples/procedural_3d_reel_v2/src/proceduralTextures.ts)) and drive real-time rising buildings, animated props, vehicles, vaults, scales, and foliage in [`WebGL3DWorld.tsx`](./skills/iso-ui-motion-interludes/examples/procedural_3d_reel_v2/src/WebGL3DWorld.tsx).
2. **Seamless Ground Shadows:** Use transparent **`THREE.ShadowMaterial({opacity: 0.22})`** over your warm paper/editorial substrate so 3D shadows blend naturally with zero gray rectangular canvas boxes.
3. **One Cached `WebGLRenderer`:** Reuse a module-scoped WebGL context and dispose temporary per-frame geometries/materials (preserving cached PBR textures) so Chromium tabs never leak WebGL contexts.
4. **Anti-Slop Materiality:** Zero linear CSS gradients, zero blurred neon `box-shadow` blobs; use tactile SVG `feTurbulence` paper grain, hairline architectural registration marks, Playfair italic + tight geometric sans contrast, and snappy spring physics (`mass: 0.55–0.72`).

### Stage 5 — Audio Groove, Frame-Locked SFX & Loudnorm Sample-Rate Guard
Choose the musical engine matching the reel's energy:
- **Modern Editorial Reel (`DgIEwAjxB4c` / Explainer):** Adapt [`procedural_3d_reel_v2/audio/build_audio.py`](./skills/iso-ui-motion-interludes/examples/procedural_3d_reel_v2/audio/build_audio.py) — `96.0 BPM` swung lo-fi hip-hop groove (punchy kick, stereo finger-snap/rim crack, swung hats, warm muted bass, deeply low-passed vinyl Rhodes) dropping on the hook beat + 75 frame-locked SFX cues (`sub_drop`, `whoosh_air`, `crisp_pop`, `mech_key`, `vault_ratchet`, `walnut_gavel_knock`, `glass_bell`).
- **Luxury Architectural Score:** Run [`sfx_synth.py`](./skills/talking-head-arch-reel/scripts/sfx_synth.py) (`D-minor -> A9sus4 -> Dadd9` resolution + sidechain ducking).
- **Critical FFmpeg `loudnorm` Rule:** Always place **`aresample=48000,asetpts=PTS-STARTPTS`** *after* two-pass `loudnorm` and *before* `atrim=start_sample=0:end_sample=N` (because `loudnorm` internally upsamples to `192 kHz`—trimming without `aresample=48000` truncates audio to 25% length!). Verify with `ffprobe` AND listen directly to `master_audio.wav`.

### Stage 6 — Contact-Sheet Critique, Adaptive Render & Final QA Gate (Strict Gate)
```bash
npx tsc --noEmit
node stills.mjs                         # Renders 16–20 key beats -> out/contact_v2.png
```
Inspect `out/contact_v2.png` and full-res stills (`read_file`) to fix any occlusion, shadow box seam, callout overlap, or caption typo **before** rendering video. Then render (`--concurrency=1` on `<= 10 GB` RAM, `concurrency=4..5` on `>= 16 GB` M4/workstations), mux with `bt709` limited range `yuv420p` + `aac 256k`, and run mandatory QA:
```bash
node render_final.mjs
uv run "$ARCH/scripts/arch_reel_cli.py" qa-verify \
  --video "./out/MainReel_1080p.mp4" --sample-count 18 \
  --qa-dir "./out/qa" --output "./out/qa_report.json"
ffmpeg -y -i "./out/MainReel_1080p.mp4" -vn -acodec pcm_s16le "./out/qa/final_audio_demux.wav"
```
Inspect `out/qa/qa_final_contact.png`, decoded edge frames, and listen to `out/qa/final_audio_demux.wav` (`ffprobe` confirming matching `duration_s`, `30/1 fps`, `-14.0 ± 0.5 LUFS`) before shipping.

---

## 4. Non-Negotiable Production Rules
- **Never skip visual or audio QA:** Every still sheet and demuxed AAC WAV must be checked after the final edit.
- **Never ignore platform hardware bounds:** Auto-detect RAM via `os.totalmem()` (`concurrency = 1` on `<= 10 GB` hosts; `4–5` on `>= 16 GB` Apple Silicon/workstations).
- **Never copy example client branding:** Saved Noble Magnollia, Sage & Soul, and Mohali portal scenes are structural technique proofs—derive every color hex, font pairing, script hook, and 3D model fresh for each project.
