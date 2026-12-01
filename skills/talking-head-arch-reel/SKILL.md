---
name: talking-head-arch-reel
description: >-
  End-to-end production pipeline for fast-paced 9:16 talking-head luxury real-estate and
  architectural explainer reels (1080x1920, 30 fps). Combines reference & brand-fact auditing,
  zero-atempo fumble surgery, native macOS Apple Vision portrait segmentation, 3-pass Remotion +
  Three.js WebGL compositing, key-locked procedural SFX (-14.0 LUFS), and 5-layer FFmpeg filmic
  grading + QA. Includes an archived Noble Magnollia Mohali brand pack and curated motion
  references. Use when turning raw presenter takes and property renders/B-roll into a
  multi-plane luxury architectural reel.
---

# Talking-Head Architectural Reel

## Overview

Distills an agency-grade 9:16 (`1080×1920 @ 30.00 fps`) vertical explainer workflow that places a fumble-edited presenter between **3 true compositing planes**: behind-subject world typography/editorial stages (**Pass A**), segmented portrait foreground (**Cutout**), pure 3D/wireframe/map interludes (**Pass B**), and foreground HUD/word-locked subtitles (**Pass C**), scored with tempo- & key-locked D-minor/Dadd9 procedural audio (`-14.0 LUFS`).

Full benchmark findings, hardware memory limits (`8 GB` RAM guards), and cut-sheet examples live in [`references/`](./references/).

## Dependencies

This skill orchestrates these installed companion skills rather than reimplementing their standards:

- **`anti-slop-3d-reel`** — 3-plane world-space depth, matte editorial restraint (no neon purple/blue CSS blurs), spring physics, zero-`atempo` speech policy, and `WordBoundary` sync.
- **`editorial-3d-brand-film`** *(Sage & Soul Sister Skill)* — Tactile editorial paper/grain grammar, `15 fps` + `30 fps` cadence, `80%+` breathing space, prominent close-up framing, Sarvam/ElevenLabs continuous VO synthesis + longest-silence-plateau slicing (`brand_film_cli.py`), and lookahead BGM ducking.
- **`iso-ui-motion-interludes`** *(`DgIEwAjxB4c` Interlude Skill)* — Mid-video full-screen & white-framed PIP interludes: Three.js WebGL isometric dioramas, rack-focus blur, animated Safari search/portal UI cards, verification checklists, and frosted presenter pills dropped cleanly into `Pass B` (takeovers/PIP) & `Pass C` (inline frosted pills). See its [`triad_master_orchestration.md`](../iso-ui-motion-interludes/references/triad_master_orchestration.md) for the exact multi-skill composition map.
- **`remotion-motion-graphics-pro`** (`remotion-motion-graphics`) — Remotion 4 / React 19 composition structure and ProRes 4444 RGBA alpha pass exports.
- **`sound-design`** — Cue-sheet synchronization to visual triggers, dialogue spectral carving, stereo panning, key discipline, and `-14.0 LUFS` mastering.
- **`review-loop`** — Contact-sheet visual critique cycle (`remotion_stills.mjs` + decoded frame checks) before declaring any reel complete.
- **`reel-export`** — Vertical 9:16 safe zones, `yuv420p` limited range `bt709` compliance, and `ffprobe` validation.
- **`uv`** — Manages Python tool execution deterministically via `uv run`.

## Quick Start

```bash
SKILL_DIR="$HOME/.gemini/config/skills/talking-head-arch-reel"

# 1. Audit raw footage (rotation metadata, VFR drift, LUFS, SHA-256)
uv run "$SKILL_DIR/scripts/arch_reel_cli.py" audit-media \
  --input-dir "./assets" --limit 50 --output "./out/media_audit.json"

# 2. Clean dialogue (-15 LUFS, zero atempo) & normalize 1080x1920 CFR clips + timeline.json
uv run "$SKILL_DIR/scripts/arch_reel_cli.py" prep-media \
  --spec "./edit_spec.json" --work-dir "./reel_project" --output "./out/prep_report.json"

# 3. Extract portrait alpha mattes (macOS Apple Vision .accurate)
uv run "$SKILL_DIR/scripts/arch_reel_cli.py" segment-portrait \
  --batch-manifest "./seg_jobs.json" --output "./out/seg_report.json"

# 4. Synthesize tempo/key-locked bed + SFX & master to -14.0 LUFS
uv run "$SKILL_DIR/scripts/arch_reel_cli.py" sfx-master \
  --timeline "./reel_project/src/timeline.json" \
  --voice-wav "./reel_project/media_prep/voice_full.wav" \
  --work-dir "./reel_project/audio" --output "./out/audio_report.json"

# 5. Composite 5-layer BT.709 MP4 & run mandatory QA gate
uv run "$SKILL_DIR/scripts/arch_reel_cli.py" composite-reel \
  --timeline "./reel_project/src/timeline.json" --project-dir "./reel_project" \
  --pass-a "./reel_project/out/passes/PassABehind.mov" \
  --pass-b "./reel_project/out/passes/PassBInterludes.mov" \
  --pass-c "./reel_project/out/passes/PassCFgHud.mov" \
  --alpha-dir "./reel_project/seg" --audio-wav "./reel_project/audio/master_audio.wav" \
  --out-mp4 "./Final_Reel_1080p.mp4" --output "./out/composite_report.json"

uv run "$SKILL_DIR/scripts/arch_reel_cli.py" qa-verify \
  --video "./Final_Reel_1080p.mp4" --sample-count 18 \
  --qa-dir "./reel_project/out/qa" --output "./out/qa_report.json"
```

## Utility Scripts

| Script | Role & Invocation |
|---|---|
| [`scripts/arch_reel_cli.py`](./scripts/arch_reel_cli.py) | Unified stdlib CLI (`audit-media`, `fetch-refs`, `prep-media`, `segment-portrait`, `sfx-master`, `composite-reel`, `qa-verify`). Always writes structured JSON to `--output` and requires explicit `--limit` / `--sample-count`. |
| [`scripts/sfx_synth.py`](./scripts/sfx_synth.py) | PEP 723 (`numpy` + `scipy` via `uv run`) procedural score & D-key foley generator driven by `timeline.json`. |
| [`scripts/segment_clip.swift`](./scripts/segment_clip.swift) | Native Apple Silicon Metal/ANE `VNGeneratePersonSegmentationRequest` extractor (`1512×2016` raw alpha, bystander suppression via `--keep-main` / `--zero-*-px`, proof PNGs). |
| [`scripts/remotion_stills.mjs`](./scripts/remotion_stills.mjs) | Bundles a Remotion project and builds a 5-layer preview contact sheet (`out/contact_passes.png`). |
| [`scripts/remotion_render_passes.mjs`](./scripts/remotion_render_passes.mjs) | Renders `PassABehind`, `PassBInterludes`, `PassCFgHud` as sequential ProRes 4444 RGBA `.mov` files (auto-pins `--concurrency=1` on `<=10 GB` hosts). |

## Saved Reference & Asset Packs

- **Reusable Remotion + Three.js Template:** [`examples/remotion_arch_template/`](./examples/remotion_arch_template/README.md) — Complete **Thrill Edition v3** scene kit (3D dusk towers with `ShaderMaterial` sky, isometric sector connectivity map, Warm Sandstone cyclorama studio, `GoldParticleWave3DStage`).
- **Curated Docs & Compliance Rules:** [`references/noble_magnolia_facts.md`](./references/noble_magnolia_facts.md) (verified `PBRERA-SAS81-PR1294` specs + banned competitor/Amantra exclusion list), [`references/pipeline_architecture.md`](./references/pipeline_architecture.md), [`references/reference_analysis.md`](./references/reference_analysis.md), [`references/noble_edit_script.md`](./references/noble_edit_script.md), and [`references/raw_assets_catalog.json`](./references/raw_assets_catalog.json).
- **Curated Brand & Reference Archive (`~193 MB`):** [`resources/noble_magnolia_brand/`](./resources/noble_magnolia_brand/) (official site/logo/renders + v3 QA contact sheets) and [`resources/video_references/`](./resources/video_references/) (8 YT/FB refs + 3 IG Reels with contact sheets & transcripts).

## Workflow

1. **Fact-Lock & Audit (Strict Gate):** Run `audit-media` on raw takes and `fetch-refs` on client links. Lock verified developer name, RERA ID, floor areas, and excluded background signs before writing any script. Fail loudly on missing/conflicting compliance facts.
2. **Fumble Surgery & CFR Prep (Strict Gate):** Transcribe takes, edit out fumbles across clean breath cuts (`4%` center punch-in if visual jump-cut needed), normalize video (`1080×1920 @ 30/1` CFR `bt709`) and dialogue (`-15 LUFS`, micro-fades, `1600 samples/frame`), and never use `ffmpeg atempo`.
3. **High-Res Portrait Segmentation:** Run `segment-portrait` on pre-normalized CFR clips (`1512×2016` raw mask, `~6.5 fps` @ `~115 MB` RAM on Apple M-series). Inspect every `proof_*.png`; if non-macOS, pass `--fallback hyperframes`.
4. **3-Pass Visual Authoring (Creative Flexibility):** Adapt the [`examples/remotion_arch_template/`](./examples/remotion_arch_template/) palette (`Sandstone`, `Peacock Teal`, `Terracotta`, `Burnished Gold`) and 3D/map/studio scenes to the client's brief. Keep passes strictly separated so presenter sits behind `Pass B` / `Pass C` and ahead of `Pass A`. Run `remotion_stills.mjs` (`review-loop`) before rendering ProRes 4444 passes.
5. **Key-Locked Score & Foley:** Run `sfx-master` so music downbeats lock to the mid-reel drop, sidechain ducking sits cleanly under voice (`-25 dBFS` active speech / `-15 dBFS` swells), and final WAV lands at `-14.0 ± 0.5 LUFS` with `Peak <= -1.2 dBFS`.
6. **Filmic 5-Layer Composite & Mandatory QA Gate:** Run `composite-reel` with scene-matched `eq`/`colorbalance` grades (plus `1px` matte choke + `gblur` AA on studio/map scenes) and finish with `qa-verify`. Inspect the output contact sheet and decoded edge PNGs visually before delivery.

## Rate Limiting

`fetch-refs` uses `RateLimitedHttpClient` with an `fcntl` file lock in `/tmp/arch_reel_http_rate.lock` + `time.monotonic()` enforcing **`1.0 req/s`** default across concurrent agents (`--rate-limit` configurable), raising `RateLimitError` after exponential backoff (`2^attempt`) on HTTP `429`/`5xx`, and logging `--sleep-requests 1.5 --sleep-interval 2` to `yt-dlp`.

## Common Mistakes

- **Running segmentation on raw rotated 4K VFR HEVC:** Always run `prep-media` first (`1080×1920`, `30/1` CFR); raw phone clips carry `-90°` display-matrix transforms and VFR drift that corrupt mattes and audio sync.
- **Using CSS gradients, box-shadow glows, or `colorbalance pl=1` highlights:** Breaks matte editorial finishes and clips white/gold highlights. Keep Three.js shaders & subtle `eq + colorbalance` film grades within headroom.
- **Rendering Chromium concurrency `>= 4` on 8 GB RAM:** Triggers swap stalls/timeouts. Keep `--concurrency=1` (`remotion_render_passes.mjs` enforces this automatically on `<=10 GB` hosts) and always set `timeoutInMilliseconds: 60000`.
- **Skipping matte edge refinement on bright Sandstone/Map cutouts:** Light backgrounds expose 1px dark camera fringes around hair/clothing unless `lut` choke + `0.42–0.45` `gblur` anti-aliasing and warm studio bounce are applied.
