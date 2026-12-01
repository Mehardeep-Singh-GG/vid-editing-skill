# Vid Editing Skill — Compiled 3-in-1 Editorial 3D, Talking-Head & Iso-UI Video Suite

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](#license)
[![Remotion + Three.js](https://img.shields.io/badge/Remotion%204-Three.js%20WebGL-black)](./skills/iso-ui-motion-interludes/examples/procedural_3d_reel_v2/)
[![EBU R128 -14 LUFS](https://img.shields.io/badge/Audio-EBU%20R128%20--14%20LUFS-0B8562)](./references/compiled_production_bible.md)

A portable, multi-system **agentic video production skill bundle** compiling **all three custom production skills**, curated **YouTube / Instagram / Facebook real-estate & motion-design reference contact sheets**, Python DSP & pipeline CLIs, native Apple Vision portrait segmentation, and genuine procedural PBR Three.js + Remotion templates into one GitHub repository (`Mehardeep-Singh-GG/vid-editing-skill`).

---

## Install on Any System

### Option 1 — Universal Agent Installer (`npx skills`)
```bash
npx skills add Mehardeep-Singh-GG/vid-editing-skill
```

### Option 2 — Clone & Install Globally (Antigravity, Claude Code CLI, Codex, Cursor)
```bash
git clone https://github.com/Mehardeep-Singh-GG/vid-editing-skill.git
cd vid-editing-skill
chmod +x install.sh && ./install.sh
```
`install.sh` links both the unified **`vid-editing-skill`** and all three sub-skills (**`talking-head-arch-reel`**, **`editorial-3d-brand-film`**, **`iso-ui-motion-interludes`**) cleanly into `~/.gemini/config/skills/`, `~/.claude/skills/`, and `~/.agents/skills/` (or into `./.agents/skills/` inside any workspace via `./install.sh --workspace /path/to/repo`).

### Prerequisites
- **[`uv`](https://docs.astral.sh/uv/)** (Python >=3.11 + `numpy`/`scipy`/`pillow`/`faster-whisper` auto-managed cleanly via PEP 723 inline dependencies)
- **`ffmpeg` & `ffprobe`** (`brew install ffmpeg` on macOS / `apt install ffmpeg` on Linux)
- **Node.js `20+` & `npm`** (for Remotion 4 + Three.js rendering & Chromium headless)
- *Optional:* `whisper-cli` (`whisper-cpp`) for word alignment on camera takes, `yt-dlp` for fetching fresh references, and macOS Xcode CLT (`swiftc`) for hardware Metal/ANE portrait mattes (`VNGeneratePersonSegmentationRequest` — non-macOS systems automatically use unmasked PIP morphs or `u2net_human_seg`).

---

## Repository Structure (3 Compiled Skills + Unified Router)

```text
vid-editing-skill/
├── SKILL.md                                  # Master Compiled All-in-One Entry Skill
├── plugin.json & .claude-plugin/plugin.json  # Antigravity & Claude Code Plugin Manifests
├── install.sh                                # Cross-tool global/workspace symlink installer
├── references/
│   ├── youtube_and_reel_references.md        # All 7 YouTube + 1 FB + 4 Instagram URLs, metrics & analysis
│   ├── contact_sheet_atlas.md                # Visual index of all 34+ contact sheets across all 3 skills
│   └── compiled_production_bible.md          # Hard-earned laws (ShadowMaterial, loudnorm 192kHz fix, concurrency)
└── skills/
    ├── talking-head-arch-reel/               # 1. Real Estate & Architectural 3-Plane Matte Reel Spine
    ├── editorial-3d-brand-film/              # 2. Sage & Soul Tactile 16:9 / 9:16 3D Brand Film Engine
    └── iso-ui-motion-interludes/             # 3. DgIEwAjxB4c + Procedural PBR Three.js 3D & Lo-Fi v2 Engine
```

---

## All Three Compiled Capabilities

### 1. [`talking-head-arch-reel`](./skills/talking-head-arch-reel/SKILL.md) — 3-Plane Matte & Real Estate Spine
- **Fumble Surgery & Dialogue Restoration (`arch_reel_cli.py prep-media`):** Strips raw phone `-90°` rotation & VFR drift to upright `1080×1920 @ 30.00 fps` CFR `bt709`, normalizes raw speech cleanly to `-15 LUFS` with zero `ffmpeg atempo`, and extracts word triggers.
- **Native Apple Vision Matte Extraction (`segment_clip.swift`):** Generates `1512×2016` high-res RGBA mattes (`~115 MB` RAM) with bystander filtering so monument headlines & 3D towers render physically *behind* the speaker (`Pass A` -> `Portrait Cutout` -> `Pass B` -> `Pass C`).
- **Curated Real-Estate & Motion Reference Archive:** Complete Noble Magnollia Mohali brand kit + all **8 YT/FB** and **3 IG Reels** contact sheets & transcripts.

### 2. [`editorial-3d-brand-film`](./skills/editorial-3d-brand-film/SKILL.md) — Tactile 16:9 & 9:16 Editorial 3D Films
- **Reference Grammar Extraction (`brand_film_cli.py analyze-refs`):** Measures reading holds (`MAE < 0.5`), cut bursts, LRA, and WPM without cloning reference colors or templates.
- **Quota-Guarded Continuous VO & Longest-Silence-Plateau Slicing (`audio_dsp.py`):** Synthesizes uninterrupted takes via Sarvam AI / ElevenLabs (`--dry-run` + `--max-calls`), DP-aligns Whisper tokens, and cuts phrases strictly at the midpoint of the **longest quiet RMS plateau** (zero clipped endings).
- **4-Plane Dual-Aspect Three.js (`16:9` & `9:16`):** Stepped `15 fps` hand-drawn ink & paper cutouts paired with smooth `30 fps` `@remotion/three` camera trajectories and lookahead BGM ducking (`-14.0 LUFS`).

### 3. [`iso-ui-motion-interludes`](./skills/iso-ui-motion-interludes/SKILL.md) — Procedural 3D PBR (`v2`) & `DgIEwAjxB4c` UI Engine
- **Unmasked Fullscreen <-> Framed PIP Morph (`examples/procedural_3d_reel_v2/`):** Keeps raw talking-head framing natural when portrait matting isn't suited—pair frosted kinetic hooks (`Ruko, ruko, ruko!`) with smooth white-bevel square PIP transitions.
- **100% Genuine Procedural Three.js PBR Worlds (`proceduralTextures.ts` + `WebGL3DWorld.tsx`):** Offscreen `CanvasTexture` PBR materials (`stucco`, `travertine`, `wood`, `windowGlass`, `solar`, `asphalt`, `grass`, `brass`, `gunmetal`, `parchment`) + transparent **`THREE.ShadowMaterial`** casting real sun shadows directly onto `#F5F3EE` cotton paper (`MohaliRising3DStage` villas physically rising floor-by-floor, `BankVault3DStage`, `LegalVerify3DStage` striking walnut gavel & brass scales).
- **Modern `96 BPM` Swung Lo-Fi Groove + 75 Foley Cues (`audio/build_audio.py`):** Drops cleanly from hook speech into tight punchy kick, stereo finger-snap, swung hi-hats, warm sub bass, deeply low-passed tape Rhodes chords, keyboard typing, vault ratchets, and gavel knock (`loudnorm` + `aresample=48000` sample-exact lock).

---

## YouTube, Facebook & Instagram Reference Library

Full metric & timestamp index: [`references/youtube_and_reel_references.md`](./references/youtube_and_reel_references.md) · Visual sheet index: [`references/contact_sheet_atlas.md`](./references/contact_sheet_atlas.md)

| Source | Focus / Creator | Link | Local Contact Sheet |
|---|---|---|---|
| **YT 01** | Vane Motion — Halftone shadows, split-cut gaps, spotlight text | https://www.youtube.com/watch?v=C-yZlQXN3rQ | [`01_C-yZlQXN3rQ_sheet.png`](./skills/talking-head-arch-reel/resources/video_references/yt_fb/01_C-yZlQXN3rQ_sheet.png) |
| **YT 02** | Vane Motion — MagnatesMedia 2.5D behind-subject type & frame pullback | https://www.youtube.com/watch?v=me3sFZCXxlg | [`02_me3sFZCXxlg_sheet.png`](./skills/talking-head-arch-reel/resources/video_references/yt_fb/02_me3sFZCXxlg_sheet.png) |
| **YT 03** | Ritu Solanki — `82%` bone paper space, 3D capsule sliders, dial rings | https://www.youtube.com/watch?v=8ljNePgd7k4 | [`03_8ljNePgd7k4_sheet.png`](./skills/talking-head-arch-reel/resources/video_references/yt_fb/03_8ljNePgd7k4_sheet.png) |
| **YT 04** | **NS Ventures — Real Estate Construction Drone & Callout Pins** | https://www.youtube.com/watch?v=SCw6ixhizg4 | [`04_SCw6ixhizg4_sheet.png`](./skills/talking-head-arch-reel/resources/video_references/yt_fb/04_SCw6ixhizg4_sheet.png) |
| **YT 05** | **Atiq Motion — Real Estate Presenter Depth Type + Beat Drop** | https://www.youtube.com/watch?v=IcJQHOcOc20 | [`05_IcJQHOcOc20_sheet.png`](./skills/talking-head-arch-reel/resources/video_references/yt_fb/05_IcJQHOcOc20_sheet.png) |
| **YT 06** | **Motion by Deep — Real Estate Kinetic Headlines & Zoom Warp** | https://www.youtube.com/watch?v=OeNI2GUNDVA | [`06_OeNI2GUNDVA_sheet.png`](./skills/talking-head-arch-reel/resources/video_references/yt_fb/06_OeNI2GUNDVA_sheet.png) |
| **YT 07** | **MotionCue — 16:9 Real Estate Map Pins & UI Explainer** | https://www.youtube.com/watch?v=zo7-4Jsar1Y | [`07_zo7-4Jsar1Y_sheet.png`](./skills/talking-head-arch-reel/resources/video_references/yt_fb/07_zo7-4Jsar1Y_sheet.png) |
| **FB 08** | **Noble Magnollia Official Drone Construction Update** | [Facebook Video](https://www.facebook.com/61581958815318/videos/precision-in-progress-a-vision-taking-shape-at-noble-magnollia-every-milestone-b/1089063747251947/) | [`08_fb_1089063747251947_sheet.png`](./skills/talking-head-arch-reel/resources/video_references/yt_fb/08_fb_1089063747251947_sheet.png) |
| **IG 1** | DigiBeez — Commercial Real Estate Depth Headlines | https://www.instagram.com/reel/DbmnCXcyO5G/ | [`reel1_contact_4x4.png`](./skills/talking-head-arch-reel/resources/video_references/ig_reels/reel1_contact_4x4.png) |
| **IG 2** | **Speedoring — Noble Magnollia 4,451 sq.ft. Walkthrough** | https://www.instagram.com/reel/DdtednuGHZ6/ | [`reel2_contact_4x4.png`](./skills/talking-head-arch-reel/resources/video_references/ig_reels/reel2_contact_4x4.png) |
| **IG 3** | OldSkool Media — 60 fps 3-Plane Cutout & Dual Vertical Cards | https://www.instagram.com/reel/DeJm9kGPdv7/ | [`reel3_contact_4x4.png`](./skills/talking-head-arch-reel/resources/video_references/ig_reels/reel3_contact_4x4.png) |
| **IG 4** | **Chandigarhfinest — Isometric 3D Plot + Govt Portal UI Interludes** | https://www.instagram.com/p/DgIEwAjxB4c/ | [`reel4_hook_0_6s_4fps.png`](./skills/iso-ui-motion-interludes/resources/dg_reel_ref/reel4_hook_0_6s_4fps.png) |

---

## Proof Contact Sheets Inside This Repo

- [`talking-head-arch-reel/resources/noble_magnolia_brand/qa_benchmarks/qa_final_contact.png`](./skills/talking-head-arch-reel/resources/noble_magnolia_brand/qa_benchmarks/qa_final_contact.png) — Final 18-beat Noble Magnollia 9:16 3-plane render
- [`editorial-3d-brand-film/resources/contact_sheets/example_brand_film_16x9_v4_qa.png`](./skills/editorial-3d-brand-film/resources/contact_sheets/example_brand_film_16x9_v4_qa.png) & [`example_brand_film_9x16_v4_qa.png`](./skills/editorial-3d-brand-film/resources/contact_sheets/example_brand_film_9x16_v4_qa.png) — Dual-aspect Sage & Soul brand film proofs
- [`iso-ui-motion-interludes/resources/interlude_showcase/iso_ui_kit_proof_sheet.png`](./skills/iso-ui-motion-interludes/resources/interlude_showcase/iso_ui_kit_proof_sheet.png) — `DgIEwAjxB4c` reusable Remotion kit proof
- [`iso-ui-motion-interludes/resources/procedural_3d_v2_benchmark/contact_v2.png`](./skills/iso-ui-motion-interludes/resources/procedural_3d_v2_benchmark/contact_v2.png) & [`qa_final_contact.png`](./skills/iso-ui-motion-interludes/resources/procedural_3d_v2_benchmark/qa_final_contact.png) — Floor-by-floor rising 3D procedural PBR neighborhood + bank vault + walnut gavel reel proof

---

## License

MIT
