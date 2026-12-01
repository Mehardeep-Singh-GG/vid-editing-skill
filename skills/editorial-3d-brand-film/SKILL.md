---
name: editorial-3d-brand-film
description: >-
  End-to-end workflow for editorial 3D motion-graphics brand films and social reels in Remotion
  + Three.js WebGL (16:9 & 9:16). Extracts tactile cutout mechanics, negative space, mixed
  15fps/30fps cadence, and 3-plane Z-occlusion from video references while deriving all colors,
  typography, metaphors, and founder/product stories fresh from each client's brand. Covers
  quota-guarded natural human/Indian TTS voiceovers (Sarvam AI / ElevenLabs, zero atempo),
  silence-plateau phrase slicing, hooky ducked audio (-14.0 LUFS), and mandatory contact-sheet
  and audio listening QA.
---

# Editorial 3D Brand Film

## Overview

A brand-agnostic production pipeline for bespoke, human-feeling **3D motion-graphics brand films & reels** (no AI slop, no fixed template lock-in). It translates high-craft editorial reference mechanics—crisp tactile cutouts, generous breathing space, monumental typography physically behind 3D objects, and calm reading holds—into original Remotion + `@remotion/three` scenes anchored to each client's real story, packaging, and voice.

- **Creative Taste & Reference Grammar:** [`references/taste_and_reference_grammar.md`](./references/taste_and_reference_grammar.md)
- **4-Plane Remotion + Three.js Architecture:** [`references/remotion_threejs_architecture.md`](./references/remotion_threejs_architecture.md)
- **Natural Voiceover, Silence-Plateau Slicing & Audio Mastering:** [`references/audio_and_voice_pipeline.md`](./references/audio_and_voice_pipeline.md)
- **Quantitative Reference Baselines:** [`references/reference_metrics_baseline.json`](./references/reference_metrics_baseline.json)

## Reference Visual Proofs & Contact Sheets

**Always inspect these curated contact sheets with `read_file` at the start of a project** so you calibrate framing, cutout edges, negative space, and audio pacing to the user's taste before designing scenes:

| File | What It Teaches |
|---|---|
| [`resources/contact_sheets/details_vane_motion.png`](./resources/contact_sheets/details_vane_motion.png) | Halftone directional shadows, razor split-cut cards along hairline tethers, spotlight cone reveals, behind-subject text, warm/cold frame pullbacks. |
| [`resources/contact_sheets/details_ritu_4k.png`](./resources/contact_sheets/details_ritu_4k.png) | Rounded keylined editorial cards, hand-drawn accent ovals, slider-rail handoffs, polar `01/02/03` dial arcs, vertical seam splits, `~82%` bone paper negative space anchored by one horizon bar. |
| [`resources/contact_sheets/ref_C-yZlQXN3rQ_peaks.png`](./resources/contact_sheets/ref_C-yZlQXN3rQ_peaks.png), [`ref_me3sFZCXxlg_peaks.png`](./resources/contact_sheets/ref_me3sFZCXxlg_peaks.png), [`ref_8ljNePgd7k4_peaks.png`](./resources/contact_sheets/ref_8ljNePgd7k4_peaks.png) | Pacing cadence, hard-cut beats, and stillness-vs-burst contrast. |
| [`resources/contact_sheets/example_brand_film_16x9_v4_qa.png`](./resources/contact_sheets/example_brand_film_16x9_v4_qa.png) & [`example_brand_film_9x16_v4_qa.png`](./resources/contact_sheets/example_brand_film_9x16_v4_qa.png) | **Worked Proof Only (Sage & Soul v4):** Demonstrates prominent close-up scaling (especially `9:16` fixes), crisp octagonal mattes, 3D crystal/botanical depth, and dual-aspect safe areas. **Never copy Sage & Soul's colors, tea motif, or layout onto new clients.** |
| [`resources/contact_sheets/example_audio_qc.png`](./resources/contact_sheets/example_audio_qc.png) | Mastered `-14.0 LUFS` waveform with clear inter-phrase breaths, lookahead ducked BGM envelope, and word-locked trigger markers. |

## Dependencies

Reuse these installed companion skills rather than reimplementing their internals:

- **`anti-slop-3d-reel`** — 3-plane world Z-occlusion, zero neon/blur slop, spring physics, zero-`atempo` speech rule, `WordBoundary` sync.
- **`talking-head-arch-reel`** *(Main Presenter Spine)* — Fumble-free talking-head CFR editing, Apple Vision `.accurate` portrait alpha matte extraction (`segment_clip.swift`), and 5-layer FFmpeg matte compositing (`Pass A / Cutout / Pass B / Pass C`).
- **`iso-ui-motion-interludes`** *(`DgIEwAjxB4c` Iso-UI Interlude Engine)* — Inserts WebGL isometric neighborhood dioramas, Fullscreen <-> Framed Square PIP morphs (`PresenterStageRig`), frosted presenter keyword pills (`FrostedKineticPill`), rack-blurred browser portals, and verification matrices between narration beats; see its [`triad_master_orchestration.md`](../iso-ui-motion-interludes/references/triad_master_orchestration.md).
- **`sound-design`** — `sfx/` procedural foley cue sheets locked to `timeline.json` beats, musical key discipline, stereo panning, `-14.0 LUFS` target.
- **`review-loop`** — Contact-sheet visual critique cycle (`templates/stills_template.mjs`) before committing full MP4 renders.
- **`reel-export`** — `9:16` vertical social safe areas, `yuv420p` limited range `bt709`, `ffprobe` validation.
- **`remotion-video`**, **`motion-art-direction`**, **`animation-principles`**, **`shot-composition`**, **`beat-sync-editing`** — Workspace/Remotion timing & shot choreography rules (install locally into new projects via `npx skills add` when missing).
- **`uv`** — Deterministic Python execution (`uv run`) for CLI & PEP 723 DSP helpers.

## Quick Start

```bash
SKILL_DIR="$HOME/.gemini/config/skills/editorial-3d-brand-film"

# 1. Decode reference videos -> contact sheets & metrics
uv run "$SKILL_DIR/scripts/brand_film_cli.py" analyze-refs \
  --sources "https://youtube.com/shorts/EXAMPLE" "./ref/local.mp4" \
  --out-dir "./ref" --limit 3 --output "./out/refs_report.json"

# 2. Audit client URLs (1.0 req/s rate lock) & local assets
uv run "$SKILL_DIR/scripts/brand_film_cli.py" audit-brand \
  --urls "https://client-site.example/" --assets-dir "./assets" \
  --limit 5 --rate-limit 1.0 --output "./out/brand_audit.json"

# 3. Validate TTS budget & character count BEFORE spending API quota
uv run "$SKILL_DIR/scripts/brand_film_cli.py" fetch-vo \
  --provider sarvam --spec "./audio_spec.json" --speaker "ishita_en_stories" \
  --pace 1.0 --out-wav "./out/tts/vo_raw.wav" --output "./out/vo_dryrun.json" --dry-run

# 4. Synthesize one continuous cached take (requires SARVAM_API_KEY or ELEVENLABS_API_KEY)
uv run "$SKILL_DIR/scripts/brand_film_cli.py" fetch-vo \
  --provider sarvam --spec "./audio_spec.json" --speaker "ishita_en_stories" \
  --pace 1.0 --out-wav "./out/tts/vo_raw.wav" --output "./out/vo_meta.json"

# 5. Whisper DP alignment + longest-silence-plateau splitting + ducked -14 LUFS master
uv run "$SKILL_DIR/scripts/brand_film_cli.py" audio-align \
  --spec "./audio_spec.json" --voice-wav "./out/tts/vo_raw.wav" \
  --bgm "./public/bgm.mp3" --out-wav "./public/music.wav" \
  --timeline-json "./src/timeline.json" --qc-png "./out/audio_qc.png" \
  --slices-dir "./out/tts/slices" --output "./out/audio_report.json"

# 6. Pre-render 12-beat WebGL stills, render sequentially, then verify encoded MP4
node "$SKILL_DIR/templates/stills_template.mjs" --comp=Client16x9 --out=out/contact_16x9.png --frames=...
bash "$SKILL_DIR/templates/render_template.sh" Client16x9 Client_Film_16x9
uv run "$SKILL_DIR/scripts/brand_film_cli.py" qa-verify \
  --video "./out/Client_Film_16x9.mp4" --sample-count 12 \
  --qa-dir "./out/qa" --output "./out/qa_report.json"
```

## Utility Scripts & Templates

| File | Purpose |
|---|---|
| [`scripts/brand_film_cli.py`](./scripts/brand_film_cli.py) | Stdlib CLI orchestrator (`analyze-refs`, `audit-brand`, `fetch-vo`, `audio-align`, `qa-verify`). Always writes structured JSON to `--output`. |
| [`scripts/audio_dsp.py`](./scripts/audio_dsp.py) | PEP 723 (`faster-whisper`, `numpy`, `scipy`, `pillow`) worker for DP token alignment, silence-plateau slicing, lookahead BGM ducking, two-pass `-14.0 LUFS` `loudnorm`, `audio_qc.png`, and sheet tiling. |
| [`templates/stills_template.mjs`](./templates/stills_template.mjs) | Generalized Remotion ANGLE-WebGL 12-frame contact sheet renderer. |
| [`templates/render_template.sh`](./templates/render_template.sh) | Sequential H.264 `crf=17` `yuv420p` `bt709` renderer with automatic concurrency cap (`<= 10 GB` RAM hosts) and `256k` AAC muxing. |

## Workflow

1. **Excavate Client Story & Assets (`audit-brand`):** Study client URLs, pitch decks/PDFs, product labels, and historical/founder anecdotes. Lock exact brand palette, fonts, names, and claims; look for a surprising story hook rather than generic ad bullet points.
2. **Decode References (`analyze-refs` + Visual Sheets):** Download/analyze supplied reference videos and read the contact sheets with `read_file`. Extract *motion mechanics* (cutout style, seam splits, camera trajectory, reading holds, negative-space ratio) cleanly—never copy reference colors or subjects.
3. **Script & Quota-Safe Voiceover (`fetch-vo`):** Write conversational spoken prose (`~125–140 WPM`) with real breathing room. Synthesize one continuous cached take via `--dry-run` first, enforce `--max-calls 2` + overwrite protection, match accent to client (`ishita_en_stories` / `simran_en_narration` on Sarvam `bulbul:v4-flash` for crisp Indian narration; ElevenLabs premade voices for US/UK). **Never use `ffmpeg atempo`.**
4. **Silence-Plateau Alignment & Hooky Mix (`audio-align` + `sound-design`):** Choose a rhythmic BGM stem with an actual melodic hook, layer subtle key-locked foley (`sfx/`), run `audio-align`, confirm `edge_clip_warnings` is empty (`head30ms`/`tail50ms` near zero), inspect `audio_qc.png`, **and listen to `public/music.wav` via `read_file` before animating final picture**.
5. **Dual-Format 4-Plane Build & Still QA (`stills_template.mjs`):** Build `TactileSubstrate -> WorldBackdropTypography -> <ThreeCanvas> -> EditorialOverlay2D` driven strictly by `timeline.json`. Keep hero portraits/products large and close (especially in `9:16`). Render 12-beat contact sheets for *every* target aspect ratio and fix framing/overlaps before full encoding.
6. **Sequential Encode, Version Preservation & Final QA (`render_template.sh` + `qa-verify`):** Never overwrite approved baseline MP4s when iterating (`_v2`, `_v3`, ...). Render `16:9` and `9:16` sequentially, run `qa-verify`, inspect the decoded contact sheet PNGs *and* listen to the demuxed `qa_audio.wav` directly via `read_file` before delivering.

## Rate Limiting

- **Client Scraping (`audit-brand`):** Cross-process `fcntl` file lock (`/tmp/editorial_brand_film_rate.lock`) enforcing **`1.0 req/s`** default (`--rate-limit`) with exponential backoff on HTTP `429`/`5xx`.
- **Video References (`analyze-refs`):** Invokes `yt-dlp` with `--sleep-requests 1.5 --sleep-interval 2` and caches downloaded MP4s.
- **TTS APIs (`fetch-vo`):** Enforces **`0.5 req/s`**, strict no-overwrite caching (`--force` required), and a per-directory `--max-calls` budget (default `2`). Sarvam AI enforces tier RPM + prepaid credits (`402` on exhaustion, `429` on RPM); ElevenLabs enforces per-tier simultaneous concurrency (`429`) and rejects Community Library voices on free plans (`402`). Non-retriable HTTP errors (`400/401/402/404`) fail loudly with the exact response body—never silently falling back to robotic TTS.

## Common Mistakes

- **Locking new clients into Sage & Soul styling:** Always treat the saved `example_brand_film_*` sheets as proof of *depth, close scale, and cutout craft*—never copy botanical colors, fonts, or 6-act tea structure onto unrelated brands.
- **Zoomed-out tiny framing in `9:16`:** Pushing Three.js camera `zScale >= 1.48x` shrinks text and packaging on phones. Keep `zScale` tight (`~1.26–1.30x`) and scale 2D editorial callouts generously inside safe areas.
- **Cutting phrases mid-consonant:** Never slice continuous TTS right on Whisper end timestamps or search a narrow `±100ms` window. Always search for the **longest contiguous silence plateau** (`<= 0.004` RMS) between phrases.
- **Running parallel Chromium renders or skipping listening:** Running `16:9` + `9:16` simultaneously on `8 GB` RAM Macs causes severe SSD swap thrashing. Render sequentially and inspect decoded MP4 contact sheets + demuxed AAC audio via `read_file` every time.
