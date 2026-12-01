# Triad Orchestration Guide: Main Reel + Sage & Soul + Iso-UI Interludes

How to combine all three flagship skills seamlessly into one cohesive, luxury-grade video pipeline:

| Skill | Core Ownership in Combined Production |
|---|---|
| **1. `talking-head-arch-reel`** *(Main Spine & Matte Compositor)* | Raw camera audit (`audit-media`), fumble surgery (`prep-media`, zero `atempo`, `-15 LUFS`), Apple Vision portrait mattes (`segment_clip.swift`, `1512×2016`), 5-layer FFmpeg matte compositor (`composite-reel`), per-scene filmic grading (`eq + colorbalance`), final `bt709` QA (`qa-verify`). |
| **2. `editorial-3d-brand-film`** *(Sage & Soul Craft & Clean Narration)* | Editorial visual taste grammar (`80%+` negative space, `15 fps` + `30 fps` cadence, prominent `9:16` / `16:9` framing), continuous Sarvam/ElevenLabs VO synthesis (`fetch-vo`) + longest-silence-plateau slicing & lookahead BGM ducking (`audio-align`), clean quad-surface cutout matting, `stills_template.mjs` split checks. |
| **3. `iso-ui-motion-interludes`** *(This Skill — `DgIEwAjxB4c` Engine)* | Mid-video full-screen & PIP motion-graphic interludes: cotton-paper texture substrates, WebGL 3D isometric property dioramas, rack-focus blur transitions, `full <-> pip` white-bevel presenter morphs, frosted chest-level kinetic pills, interactive Safari browser portals, emerald checklist/decision matrices, & `ui_sfx_synth.py` mechanical clicks. |

---

## 1. Combined 5-Layer Compositing Map (Using All 3 Skills Together)

When building a video anchored around a real presenter (`talking-head-arch-reel`) enhanced with Sage & Soul cutouts (`editorial-3d-brand-film`) and `DgIEwAjxB4c` Iso-UI interludes (`iso-ui-motion-interludes`), route every visual beat through the unified pass stack:

1. **Base Track (Clean CFR Video Clips `media_prep/clips/s*.mp4` + Scaled PIP Crops):**
   - Supplies full-frame presenter (`Mode A`), B-roll architectural pans, AND cleanly pre-scaled square/vertical inset frames whenever `PresenterStageRig` enters `mode='pip'`.
2. **Pass A — Behind-Subject World Architecture (`PassABehind`):**
   - Renders `editorial-3d-brand-film` `WorldBackdropTypography`, Sandstone/Peacock editorial walls, and Isometric Connectivity Maps physically **behind** the Apple Vision segmented presenter cutout (`s01`, `s03`, `s04b`, `s07`, `s08`, `s09`).
3. **Foreground Presenter Cutout (`CutoutRinki` / `seg/*_matte.mkv`):**
   - Enabled **only** on behind-subject 3-plane shots (`segmented=true`); automatically masked to zero (`black`) during Full-Screen `Pass B` Interludes (`browser`, `matrix`, pure 3D towers) AND PIP scenes (where `Pass B` renders the white-framed square PIP window cleanly on paper!).
4. **Pass B — `iso-ui-motion-interludes` + `editorial-3d-brand-film` Full-Screen & PIP Interludes (`PassBInterludes`):**
   - Executes whenever a mid-video explanation shifts into textured motion graphics:
     - **Option 1 — Framed PIP + 3D Iso (`Mode B`):** Presenter smoothly morphs from `full` -> `478×478` bottom PIP window (`PresenterStageRig`) while `TactilePaperStage` + Three.js `IsoDioramaStage` fill the upper frame with pointer callouts & `EditorialHeaderTriad`.
     - **Option 2 — Full-Screen Takeover (`fullscreen_interlude`):** Diorama smoothly rack-blurs (`11px` bokeh DOF) behind `SearchTypeBar` -> `BrowserPortalCard` (single or dual stacked) or `VerificationChecklistCard` -> `DecisionMatrixCard`.
     - **Option 3 — Sage & Soul 4-Plane Hero Interlude:** Octagonal/beveled 3D artifact plates (`hero_banner_img63`, 3D rising towers, particle silk wave) spinning at `30 fps` over `15 fps` hand-drawn `evolvePath` ink accents.
5. **Pass C — Foreground HUD & Frosted Presenter Pills (`PassCFgHud`):**
   - Renders `FrostedKineticPill` / `EditorialDayBadge` cleanly over Mode A full-screen presenter footage, non-overlapping top mastheads, and word-locked captions (`y = 1480..1605`) synced to `timeline.json`.

---

## 2. Step-by-Step Integrated Workflow Command Order

1. **Inspect Visual Benchmarks First:** Read the reference contact sheets in **all three skills** (`iso-ui-motion-interludes/resources/dg_reel_ref/*`, `iso-ui-motion-interludes/resources/interlude_showcase/iso_ui_kit_proof_sheet.png`, `editorial-3d-brand-film/resources/contact_sheets/*`, and `talking-head-arch-reel/resources/noble_magnolia_brand/qa_benchmarks/*`).
2. **Prep Audio & Edit Timeline (`talking-head-arch-reel` / `editorial-3d-brand-film`):**
   - If using real presenter footage: run `arch_reel_cli.py audit-media` -> `arch_reel_cli.py prep-media` (zero `atempo`, `-15 LUFS`, emits `timeline.json`).
   - If using synthetic / narrator voiceover: run `brand_film_cli.py fetch-vo --dry-run` -> `brand_film_cli.py audio-align` (longest-silence-plateau slicing + `timeline.json`).
3. **Plan Interlude Mode Switches (`iso-ui-motion-interludes`):**
   - Run `iso_interlude_cli.py plan-modes --timeline ./src/timeline.json --output ./out/interlude_schedule.json` so every clause alternates deliberately across **Behind-Cutout 3-Plane** (`30%`), **PIP + 3D Iso** (`35%`), **Full-Screen UI/3D Takeover** (`20%`), and **Full Presenter + Frosted Pill** (`15%`).
4. **Extract Portrait Mattes (`talking-head-arch-reel`):**
   - Run `arch_reel_cli.py segment-portrait` on CFR clips for behind-subject scenes and verify `proof_*.png`.
5. **Author Passes + Layer UI SFX:**
   - Import components from `examples/iso_ui_kit/src/` directly into `PassABehind` / `PassBInterludes` / `PassCFgHud` (swapping palette tokens cleanly to match client brand via `IsoThemeTokens`).
   - Run `uv run ui_sfx_synth.py --schedule ./out/interlude_schedule.json --out-wav ./audio/ui_sfx.wav` and fold cleanly into `arch_reel_cli.py sfx-master` (`-14.0 LUFS`, `TP <= -1.2 dBFS`).
6. **Pre-Flight Stills, Sequential Render & Dual QA (`review-loop` + `reel-export`):**
   - Run `render_showcase.mjs` / `remotion_stills.mjs` (`review-loop`), inspect every frame with `read_file`, render `PassABehind` / `PassBInterludes` / `PassCFgHud` sequentially (`--concurrency=1`), composite via `arch_reel_cli.py composite-reel`, and finish with `qa-verify` (inspecting final decoded contact sheet + demuxed audio).
