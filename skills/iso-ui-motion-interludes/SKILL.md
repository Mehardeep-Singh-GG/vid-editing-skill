---
name: iso-ui-motion-interludes
description: >-
  Tactile isometric-3D diorama, browser/checklist UI interlude, frosted presenter pill, and
  fullscreen-to-PIP morph engine in Remotion + Three.js WebGL (1080x1920, 30fps). Inspired by
  high-craft Instagram editorial explainer reels (DgIEwAjxB4c), designed to fuse seamlessly with
  `talking-head-arch-reel` (main talking-head matte pipeline) and `editorial-3d-brand-film`
  (Sage & Soul tactile 3D & narration workflow). Use when interleaving full-screen or framed PIP
  tactile UI/3D motion graphics inside presenter reels.
---

# Iso-UI Motion Interludes (`DgIEwAjxB4c` Engine)

## Overview

A complete multi-mode motion graphics system built to insert high-detail, cotton-paper textured **3D isometric dioramas, animated Safari/web portal inspect cards, emerald verification checklists, decision matrices, frosted chest-level kinetic pills, and smooth Fullscreen <-> Framed Square PIP morphs** directly between or around talking-head segments.

- **Forensic Breakdown of `DgIEwAjxB4c`:** [`references/dg_reel_forensic_breakdown.md`](./references/dg_reel_forensic_breakdown.md)
- **WebGL, Texture, Rack-Blur & Morph Recipes:** [`references/motion_mechanics_and_textures.md`](./references/motion_mechanics_and_textures.md)
- **Linked 3-Skill Production Blueprint (Triad):** [`references/triad_master_orchestration.md`](./references/triad_master_orchestration.md)

## Visual Contact Sheets (Inspect Before Designing)

**Always open these visual proof sheets via `read_file` before authoring new scenes** so typography pairing, paper grain, feathered edges, PIP mat margins, and optical rack-focus calibrate accurately:

| File | Purpose |
|---|---|
| [`resources/interlude_showcase/iso_ui_kit_proof_sheet.png`](./resources/interlude_showcase/iso_ui_kit_proof_sheet.png) | **Live Rendered Kit Proof (12 Beats):** Modes A -> B -> Full-Screen Search/Portal -> Stacked Portals -> Emerald Checklist -> Decision Matrix. |
| [`resources/dg_reel_ref/reel4_hook_0_6s_4fps.png`](./resources/dg_reel_ref/reel4_hook_0_6s_4fps.png) | Original `DgIEwAjxB4c` opener (`0..6s` @ 4 fps): frosted inline pill + exact Fullscreen-to-PIP morph + iso neighborhood reveal. |
| [`resources/dg_reel_ref/reel4_full_00_39s_1fps.png`](./resources/dg_reel_ref/reel4_full_00_39s_1fps.png) & [`reel4_full_40_76s_1fps.png`](./resources/dg_reel_ref/reel4_full_40_76s_1fps.png) | Full `76.4s` visual breakdown of `DgIEwAjxB4c` at `1 fps` (portal scroll, dual card compare, checklist -> matrix transition). |
| [`resources/dg_reel_ref/reel4_DgIEwAjxB4c_peaks.png`](./resources/dg_reel_ref/reel4_DgIEwAjxB4c_peaks.png) | 16 key transition frames extracted from the original reel. |

## Linked Skills (3-Skill Flagship Triad)

Combine these three skills cleanly rather than rebuilding overlapping capabilities (see [`references/triad_master_orchestration.md`](./references/triad_master_orchestration.md)):

- **`talking-head-arch-reel`** *(Main Spine)* — Owns presenter fumble-editing (`prep-media`, zero `atempo`, `-15 LUFS`), Apple Vision portrait segmentation (`segment_clip.swift`), 5-layer FFmpeg matte compositing (`Pass A / Cutout / Pass B / Pass C`), per-scene filmic grading, and `bt709` QA.
- **`editorial-3d-brand-film`** *(Sage & Soul Craft & Narration)* — Owns tactile paper materiality, `15 fps` + `30 fps` mixed cadence, `80%+` negative space, prominent close-up framing, Sarvam/ElevenLabs continuous VO synthesis + longest-silence-plateau slicing (`brand_film_cli.py`), and lookahead BGM ducking.
- **`iso-ui-motion-interludes`** *(This Skill)* — Owns **`Mode A` Frosted Pills (`Pass C`)**, **`Mode B` Framed PIP over Three.js Iso Diorama (`Pass B`)**, and **Full-Screen Rack-Blurred Browser / Checklist / Matrix Takeovers (`Pass B`)** interleaved seamlessly across spoken beats.
- **Core Companions:** `anti-slop-3d-reel`, `remotion-motion-graphics-pro`, `sound-design`, `review-loop`, `reel-export`, and `uv`.

## Reusable Remotion + Three.js Kit (`examples/iso_ui_kit/`)

Copy components from [`examples/iso_ui_kit/src/`](./examples/iso_ui_kit/src/) directly into `PassBInterludes` or `PassCFgHud` (adapt accent colors via `PAPER_EDITORIAL_THEME`, `SAGE_EDITORIAL_THEME`, or `NOBLE_SANDSTONE_THEME` in `designTokens.ts`):

- `TactilePaperStage.tsx` — Cotton-paper `feTurbulence` substrate, outer matte rim, micro-dot matrix, and corner registration ticks.
- `IsoDioramaStage.tsx` — Real Three.js `THREE.OrthographicCamera` architectural neighborhood with perimeter walls, sapphire windows, pergolas, cars, glowing lot border, projected SVG callouts, radial mist feathering, and animated DOF `focusBlurPx`.
- `PresenterStageRig.tsx` — Spring morph across `full` <-> `pip` (white-framed square card) <-> `hidden`, plus `FrostedKineticPill` and `EditorialDayBadge`.
- `EditorialHeaderTriad.tsx` — `● EYEBROW · CONTEXT` + tight bold sans + colored italic serif word lockups.
- `SearchTypeBar.tsx`, `BrowserPortalCard.tsx`, & `VerificationMatrixCard.tsx` — Animated typing Safari bar, single/stacked highlightable portal drawers, sequential emerald checkmarks, and 2-column decision matrix.

## Quick Start & Utility Scripts

```bash
KIT_SKILL="$HOME/.gemini/config/skills/iso-ui-motion-interludes"

# 1. Verify all 3 linked skills resolve cleanly
uv run "$KIT_SKILL/scripts/iso_interlude_cli.py" audit-triad --output ./out/triad_status.json

# 2. Extract 4fps hook & 1fps full timeline sheets from any new reference reel
uv run "$KIT_SKILL/scripts/iso_interlude_cli.py" extract-ref-sheets \
  --sources "./ref.mp4" --out-dir "./refs" --limit 3 --output ./out/ref_sheets.json

# 3. Auto-schedule Fullscreen / PIP / Full-Interlude switches across a timeline.json
uv run "$KIT_SKILL/scripts/iso_interlude_cli.py" plan-modes \
  --timeline ./reel_project/src/timeline.json --theme noble_sandstone --output ./out/interlude_schedule.json

# 4. Synthesize subtle UI typing clicks, PIP morph swishes, & checkmark chimes
uv run "$KIT_SKILL/scripts/ui_sfx_synth.py" \
  --schedule ./out/interlude_schedule.json --out-wav ./audio/ui_sfx.wav --output ./out/ui_sfx_meta.json

# 5. Render 12-beat visual showcase QA sheet via WebGL Chromium
node "$KIT_SKILL/scripts/render_showcase.mjs" --project-dir . --out-dir ./out/showcase
```

## Rate Limiting & Hardware Guards

- Remote HTTP fetches enforce a cross-process `fcntl` file lock in `/tmp/iso_interlude_rate.lock` (`1.0 req/s` default) with `RateLimitError` backoff (`2^attempt`) on `429`/`5xx`, and `yt-dlp --sleep-requests 1.5 --sleep-interval 2` for social reels.
- Always bundle/render passes with `--concurrency=1` on `<=10 GB` RAM hosts, and scale cleanly (`--concurrency=4..5`) on `16 GB+` Apple Silicon / workstations (`timeoutInMilliseconds: 60000`).

## v2 Upgrade: Real Procedural Textured Three.js 3D & Swung Lo-Fi Audio (`examples/procedural_3d_reel_v2/`)

Never substitute static generated AI diorama images with thin overlay shapes when genuine procedural 3D motion is requested:
- **`src/proceduralTextures.ts`**: Generates cached offscreen `THREE.CanvasTexture` PBR surfaces (`asphalt`, `grass`, `stucco`, `travertine`, `wood`, `windowGlass`, `solar`, `paver`, `brass`, `gunmetal`, `parchment`).
- **`src/WebGL3DWorld.tsx`**: Uses a single cached `THREE.WebGLRenderer` (`THREE.PCFShadowMap`) casting shadows onto transparent `THREE.ShadowMaterial` planes so 3D scenes float seamlessly onto tactile `#F5F3EE` cotton paper with zero rectangular floor seam:
  - `MohaliRising3DStage`: Multi-tier villas physically rise floor-by-floor (`rise` -> `owner_split` 3D ownership blocks -> `court_alert` orbiting docket rings + classical courthouse -> `verified`) with bounce-growing 3D trees and animated traffic.
  - `BankVault3DStage` & `LegalVerify3DStage`: Animated machined-steel/brass bank vault door + translucent shield, and damped-oscillating brass justice scales + physically striking walnut gavel + emerald wax seal.
- **`src/MainReel.tsx` + `src/PresenterPipLayer.tsx`**: Uses clean unmasked presenter takes when natural framing is preferred, morphing smoothly between full-screen frosted keyword builds (`Ruko, ruko, ruko!`) and rounded-square framed PIP windows.
- **`audio/build_audio.py`**: `96.0 BPM` swung lo-fi editorial hip-hop groove + 75 SFX cues, applying **`aresample=48000`** immediately after `loudnorm` (because FFmpeg `loudnorm` upsamples to `192 kHz`) before sample-exact `atrim`.
- **Verified Benchmark Sheets**: [`resources/procedural_3d_v2_benchmark/contact_v2.png`](./resources/procedural_3d_v2_benchmark/contact_v2.png) & [`qa_final_contact.png`](./resources/procedural_3d_v2_benchmark/qa_final_contact.png).

## Common Mistakes

- **Sharp rectangular slab boundaries on isometric scenes:** Always pair expansive matte ground geometry (`>= 50x50`) matched to `paperBase` with an elliptical `radial-gradient` alpha mask so streets melt organically into the paper substrate.
- **Competing sharp background behind UI portals:** Whenever `SearchTypeBar`, `BrowserPortalCard`, or `DecisionMatrixCard` enters, drive `focusBlurPx` to `10–12` and fade 3D pointer callouts cleanly.
- **Static cut between talking head and PIP:** Always interpolate `PresenterStageRig` across `10–14` spring frames (`full <-> pip`) paired with a crisp `14px` white card bevel and subtle air-morph SFX.
- **Overwriting approved baseline audio/MP4s:** Layer `ui_sfx.wav` alongside `talking-head-arch-reel`'s `sfx_master` / `editorial-3d-brand-film`'s `audio-align` so the final mux respects `-14.0 LUFS` and `<= -1.0 dBFS` peaks.
