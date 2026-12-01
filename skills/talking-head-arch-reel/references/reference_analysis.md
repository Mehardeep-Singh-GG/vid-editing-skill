# YouTube & Facebook Reference Video Analysis — Noble Magnolia Mohali

**Analyst:** `ref-youtube`
**Asset Directory:** `./skills/talking-head-arch-reel/resources/video_references/yt_fb/`
**Machine-Readable Metrics:** [`analysis_summary.json`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/analysis_summary.json)

---

## 1. Download & Ingestion Audit (8 / 8 Succeeded)

All 8 reference URLs downloaded cleanly via `yt-dlp` (`2026.08.19`) to MP4 (H.264/AV1 + AAC) alongside `.info.json` metadata. English word-timed `.en.vtt` captions downloaded for 4 videos (`01`, `05`, `06`, `07`); `02`, `03`, `04`, and `08` had no captions available (`hi` auto-captions returned YouTube HTTP `429 Too Many Requests` on initial subtitle fetch, so video/audio streams were fetched cleanly without auto-sub flags).

| # | File | Platform / Creator | Res & Aspect | FPS | Dur (s) | Cuts / Shots | Avg Shot (s) | Loudness (LUFS / Max dB) | Est. Tempo / Audio Profile |
|---|---|---|---|---:|---:|---:|---:|---|---|
| 01 | [`01_C-yZlQXN3rQ.mp4`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/01_C-yZlQXN3rQ.mp4) | YouTube Shorts — Vane Motion | `608×1080` (9:16) | 30.00 | 14.07 | 2 / 3 | 4.69 | `-18.7 LUFS` / `-2.4 dB` | `~68 BPM` (half-time) · 3.27 wps VO + heavy sub-bass (`0.446`) + SFX hits |
| 02 | [`02_me3sFZCXxlg.mp4`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/02_me3sFZCXxlg.mp4) | YouTube Shorts — Vane Motion | `608×1080` (9:16) | 30.00 | 15.98 | 2 / 3 | 5.33 | `-21.4 LUFS` / `-5.8 dB` | `~117.5 BPM` · Documentary VO + orchestral swells (`LRA 7.6 LU`) |
| 03 | [`03_8ljNePgd7k4.mp4`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/03_8ljNePgd7k4.mp4) | YouTube Shorts — Ritu Solanki | `608×1080` (9:16) | 30.00 | 22.31 | 4 / 5 | 4.46 | `-17.4 LUFS` / `-1.4 dB` | `~83.4 BPM` · Compressed (`LRA 2.1 LU`), Hindi narration (`mid 0.571`) + UI SFX |
| 04 | [`04_SCw6ixhizg4.mp4`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/04_SCw6ixhizg4.mp4) | YouTube Shorts — NS Ventures | `608×1080` (9:16) | 29.97 | 11.56 | 4 / 5 | 2.31 | `-20.4 LUFS` / `-8.4 dB` | `112.3 BPM` (`ac=0.588`) · Instrumental bass groove (`0.533`), no VO |
| 05 | [`05_IcJQHOcOc20.mp4`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/05_IcJQHOcOc20.mp4) | YouTube Shorts — Atiq Motion | `608×1080` (9:16) | 30.00 | 23.89 | 7 inset / 8* | 2.99* | `-12.2 LUFS` / `0.0 dB` | `~66.3 / 132.6 BPM` · 3.31 wps VO (`0–9.9s`) -> bass drop (`11.6–23.9s`) |
| 06 | [`06_OeNI2GUNDVA.mp4`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/06_OeNI2GUNDVA.mp4) | YouTube Shorts — Motion by Deep | `608×1080` (9:16) | 30.00 | 16.28 | 4 inset / 5* | 3.26* | `-9.3 LUFS` / `0.0 dB` | `129.2 BPM` · 3.27 wps VO (`0–6.3s`) -> warp-drop (`6.4–16.3s`) |
| 07 | [`07_zo7-4Jsar1Y.mp4`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/07_zo7-4Jsar1Y.mp4) | YouTube 16:9 — MotionCue | `1920×1080` (16:9) | 30.00 | 104.42 | 2 hard / ~16 beats | ~6.5/beat | `-17.9 LUFS` / `-1.7 dB` | `~172.3 BPM` · 2.63 wps explainer VO (`158 wpm`) + UI pops/whooshes |
| 08 | [`08_fb_1089063747251947.mp4`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_1089063747251947.mp4) | Facebook — Noble Magnollia | `1276×718` (16:9) | 24.00 | 62.92 | 14 / 15 | 4.19 | `-14.1 LUFS` / `-1.2 dB` | `161.5 BPM` (`ac=0.529`) · Epic sub-bass (`0.879`) trailer cut on ~4.1s phrases |

*\*Note on #05 and #06:* Both videos wrap their 9:16 edit inside a full-screen "Before / After" or "Raw / My Edit" showcase card. Full-frame pixel-diff missed interior transitions inside the inset canvas; dedicated inset-crop cut detection measured the exact edit cuts (`7 inset cuts` in #05, `4 inset cuts` in #06).

---

## 2. Per-Video Detailed Breakdown

### Ref 01 — `01_C-yZlQXN3rQ` ("How to edit viral reels in After Effects", Vane Motion)
- **Contact Sheets:** [`01_C-yZlQXN3rQ_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/01_C-yZlQXN3rQ_sheet.png) | [`01_C-yZlQXN3rQ_shots_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/01_C-yZlQXN3rQ_shots_sheet.png)
- **Format & Metrics:** `608×1080` (9:16), `30 fps`, `14.07s`. 2 hard cuts (`0.333s`, `7.133s`); average shot `4.69s` (with continuous camera/3D transforms inside each shot). Look: dark/desaturated editorial (`luma 83.0`, `contrast 45.8`, `saturation 0.045`).
- **Palette (Measured K-Means):** `#080808` (42.8% pitch black), `#A7A6A3` (16.5% warm paper gray), `#868684` (14.6%), `#636362` (13.5%), `#C7C6C3` (8.3% textured highlight), `#30302D` (4.3%).
- **Typography & Hierarchy:**
  - Opening 10-frame hook (`0.00–0.33s`): bold geometric sans (`Shadows`, `Halftone texture`) with smooth curved hand-drawn pointer arrows pointing directly to a tactile 3D brain.
  - Main sequence (`0.33–7.13s`): subtle small light-weight sans caption above (`he play with is`) paired with oversized bold lowercase sans (`mind`) anchored directly over center-line crosshair guides (`0.75px` architectural lines).
  - Dark mode (`7.13–14.07s`): clean lowercase geometric sans (`not only his / space`) revealed ONLY inside the moving triangular spotlight beam!
- **Foreground / Text Layering & Motion:**
  - `0.33–2.90s`: B&W cutout athlete framed inside an octagonal chamfered double-hairline card (`~1.5px` + outer thin border) floating over radial-vignetted halftone paper.
  - `2.90–4.74s`: **Symmetrical split reveal** — the octagonal portrait splits horizontally left/right while a 3D brain scales forward at the center and shallow depth-of-field blur softens the outer split halves while keeping center text + brain razor-sharp.
  - `5.00–7.13s`: Diagonal camera whip/rotation onto a monochrome eyeball (`vision`) bisected by a crisp diagonal pitch line.
  - `7.13–14.07s`: High-contrast polarity flip to pitch black `#080808` soccer pitch schematic with hairline markings; a circular spotlight emitter projects a sweeping rotating beam that masks/illuminates type, then pulls far upward (drone-style top-down zoom-out) as the beam collapses into a 1px vertical hairline.
- **Audio & Pacing:**
  - Spoken VO (`0.64–10.72s`, 33 words, **`3.27 wps` / `196 wpm`**).
  - Heavy sub-bass (`0.446` energy in `20–150 Hz`) with `15.6 dB` crest factor and 17 sharp transients (`0.6s`, `1.4s`, `2.5s`, `3.4s`, `4.7s` peak `1.00`, `7.27s`, `10.19s`) — classic documentary riser -> sub-boom -> whip-whoosh cadence.

---

### Ref 02 — `02_me3sFZCXxlg` ("How to Animate like MagnatesMedia", Vane Motion)
- **Contact Sheets:** [`02_me3sFZCXxlg_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/02_me3sFZCXxlg_sheet.png) | [`02_me3sFZCXxlg_shots_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/02_me3sFZCXxlg_shots_sheet.png)
- **Format & Metrics:** `608×1080` (9:16), `30 fps`, `15.98s`. Hard cut at `0.90s` (`27f` vertical hook -> 2.35:1/16:9 letterboxed cinema sequence `0.90–15.90s`). Look: moody dark cinematic (`luma 36.3`, `contrast 46.9`, `saturation 0.187`).
- **Palette:** `#0A0A09` (71.2% matte black/letterbox), `#536967` (9.1% desaturated slate teal), `#1B3C39` (6.7% deep cyan shadow), `#79491D` (6.6% warm amber tungsten), `#AE8C62` (3.7% warm gold), `#E6E0CC` (2.8% bone cream).
- **Typography & Hierarchy:**
  - Vertical hook (`0.00–0.85s`): Small tracked subtitle `Edit like` directly above massive condensed uppercase `MAGNATESMEDIA` (`#E6E0CC` / white with faint chromatic edge glow) tucked physically **behind** the foreground subject's coat shoulders.
  - Cinema section (`4.33–5.38s`): Giant high-tracking uppercase impact word (`IDIOT`) centered across the street horizon, **occluded by the foreground character cutout** (and fading/dissolving behind him as he scales down).
- **Foreground / 2.5D Z-Depth & Transitions:**
  - **Multi-plane Z-parallax (`1.20–4.33s`):** Character cutout rises vertically from the bottom edge first, followed by left/right street terrace rows sliding inward on separate depth planes (`2.5D` parallax).
  - **Frame-within-a-frame pull-back (`6.42–8.51s`):** The entire teal street scene shrinks into an ornate vintage picture frame held by hands in a warm tungsten studio (`#79491D` amber practical bulb on left vs cool `#1B3C39` inside frame), pulling back over an older man's shoulder!
  - **Dip-to-black beat reset (`9.56s`):** Hard cut to black for several frames right on audio transient (`9.5s`), erupting into a warm backlit silhouette standing before a massive rising golden globe/sun (`10.60–15.83s`).
- **Audio & Pacing:**
  - Strong mid-band presence (`0.557`), wide cinematic dynamic range (`LRA 7.6 LU`, `13.1 dB` crest, `11.9%` silence pauses), estimated `117.5 BPM` pulse with dramatic hits at `1.25s (1.0)`, `2.72s`, `4.69s`, `6.87s`, `9.43–9.73s`, `11.31s`.

---

### Ref 03 — `03_8ljNePgd7k4` ("Clean Motion Graphics You NEED to Try | DaVinci Resolve", Ritu Solanki)
- **Contact Sheets:** [`03_8ljNePgd7k4_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/03_8ljNePgd7k4_sheet.png) | [`03_8ljNePgd7k4_shots_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/03_8ljNePgd7k4_shots_sheet.png)
- **Format & Metrics:** `608×1080` (9:16), `30 fps`, `22.31s`. 4 hard cuts (`0.03s`, `12.07s`, `13.77s`, `22.10s`) plus continuous horizontal/Z-space card carousels; average shot `4.46s`. Look: bright editorial (`luma 157.2`, `contrast 65.3`, `saturation 0.309`).
- **Palette:** `#F5F6EE` (49.2% textured warm ivory paper), `#2F3944` (17.4% slate charcoal), `#326F82` (14.0% muted teal), `#060B17` (10.1% obsidian), `#94AAB2` (7.0% cool steel), `#E30708` (2.2% punch crimson highlight bar).
- **Typography & Hierarchy:**
  - **Multi-font contrast pairing:** Ultra-bold geometric sans (`THE BIGGEST`, `101`, `MOTION`, `WE HID`) paired with expressive red/coral brush script (`Truth`, `Perfect`) or whisper-light micro-serif body quotes (`"Starting is scary..."`, `Not good enough?...`).
  - **Architectural micro-labels:** Tracked uppercase labels (`CLEAN`, `DEMANDED`, `MORE THEN ___ NEXT`) and numeric arc ticks (`01`, `02`, `03`).
- **3D / UI / Motion Grammar Highlights (Direct Template Techniques):**
  1. **Floating Rounded Paper Cards over Dark/Teal Backdrop (`1.60–8.93s`):** Rounded-corner `#F5F6EE` cards (`border-radius ~28px`) glide horizontally in Z-space over a `#10414B`/`#326F82` grid backdrop.
  2. **3D Pill Slider Track (`1.60–3.07s`, `13.30s`):** Glossy blue gradient capsule containing a dark 3D sphere that rolls smoothly across a foreground vertical prop (an ancient carved sword splitting the layout!).
  3. **Orbital Compass Arc (`4.53s`, `14.77s`):** Thin curved hairline arc with `01 / 02 / 03` tick dots orbiting around a centered 3D hourglass.
  4. **Dark KPI Progress Ring Card (`6.00s`):** Deep obsidian inner card (`#0C2129`) displaying a crisp radial gauge ring (`73% +`) below subtle metallic headline `DEMANDED`.
  5. **Crimson Strip + Ink Silhouette Tension (`7.47–8.93s`, `17.70–20.63s`):** Bold horizontal `#E30708` ribbon cuts across cream paper behind dark ink pedestrian silhouettes (with soft cast shadows!) and a diagonal hairline string tethering a stone weight to a butterfly.
  6. **Split Dual-Tone Foreground Occlusion (`16.23s`):** Vertical 50/50 split (`#4A3323` espresso vs `#F5F6EE` cream) where a 3D hourglass sits physically in front of `"WE / HID / PLANNING"`.
  7. **Meta Timeline Reveal (`10.40s`):** Pull-back into node-graph / editor UI showing the creator portrait inside a rounded pill card beside the motion reel preview.
- **Audio & Pacing:**
  - Heavily compressed modern reel loudness (`-17.4 LUFS`, `LRA 2.1 LU`, `0.4%` silence), 26 rapid audio transients (`0.2s`, `1.5s`, `3.3s`, `4.6s`, `5.9s`, `7.5s`, `10.2s`, `12.2s`, `15.77s`) driving crisp UI pops, slide whooshes, and card snaps under continuous Hindi voiceover (`mid 0.571`).

---

### Ref 04 — `04_SCw6ixhizg4` ("Real Estate Monthly Construction Update Drone Video", NS Ventures)
- **Contact Sheets:** [`04_SCw6ixhizg4_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/04_SCw6ixhizg4_sheet.png) | [`04_SCw6ixhizg4_shots_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/04_SCw6ixhizg4_shots_sheet.png)
- **Format & Metrics:** `608×1080` (9:16), `29.97 fps`, `11.56s`. 4 hard cuts (`1.57s`, `3.40s`, `6.94s`, `11.48s`); ultra-brisk **`2.31s` avg shot length**. Look: bright outdoor daylight aerial (`luma 140.5`, `contrast 49.8`, `saturation 0.261`, `warmth +12.7`).
- **Palette:** `#9C908D` (25.5% warm concrete), `#706763` (21.8% structural slate), `#C7CAD2` (20.0% sky/haze), `#D4A983` (16.9% excavated earth), `#373C30` (11.3% foliage), `#2269AE` (4.5% blueprint blue callout UI).
- **3D Architectural & Drone Motion Grammar (Crucial for Noble Magnolia):**
  1. **Glowing Structural Outline Mask (`0.00–1.57s`):** Crisp white animated contour line traces directly around the upper 6 completed concrete floor slabs of a high-rise tower as the drone orbits, paired with `6 FLOORS COMPLETED IN LAST 2 MONTHS`.
  2. **3D Camera-Tracked Perspective Text Occluded Behind Building (`1.63–3.40s`):** `"FROM BLUEPRINT TO REALITY"` sits on a 3D perspective plane anchored over the construction podium — as the drone flies right, the left edge of the text physically passes **behind** the foreground tower corner!
  3. **Motion-Tracked Site Callout Pills (`3.40–6.94s`):** White circular dot + crisp angled leader line + dark charcoal tilted pill badges (`EXCAVATION WORK IN PROGRESS`, `RETAINING WALL WORK IN PROGRESS`, `BASEMENT SHUTTERING WORK IN PROGRESS`, `D-WALL ANCHORING WORK IN PROGRESS`) tracked in 3D onto exact excavation zones on top-down drone footage.
  4. **Translucent Blueprint Blue Tower Callout Cards (`6.94–11.48s`):** `#2269AE` (~80% alpha) crisp rectangular spec cards floating cleanly in sky negative space above low-rise concrete structures with vertical pin stems (`BLOCK NEST | PLOT NO. N-36 TO N-39...`).
- **Audio & Pacing:**
  - Pure instrumental groove (`112.3 BPM`, high beat regularity `0.588`, heavy bass `0.533`, `0%` silence, `-20.4 LUFS`). Fast 1.5–4.5s aerial shot progression with no narration.

---

### Ref 05 — `05_IcJQHOcOc20` ("Real Estate Marketing Video | Before & After Motion Graphics", Atiq Motion)
- **Contact Sheet:** [`05_IcJQHOcOc20_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/05_IcJQHOcOc20_sheet.png)
- **Format & Metrics:** `608×1080` (9:16), `30 fps`, `23.89s`. Showcase wrapper (`Raw` thumbnail left vs large rounded `After` card right on `#DED9D1` studio parchment). Inside the `After` edit: **7 inset cuts** (`9.80s`, `11.53s`, `12.80s`, `14.53s`, `17.20s`, `19.13s`, `21.37s`), avg **`2.01s/shot`** in the montage after a `9.80s` continuous presenter walk-up.
- **Palette:** `#DED9D1` (65.9% outer parchment frame), `#7C777C` (8.6% slate facade), `#59545D` (8.0%), `#2F2831` (7.0% dark glass), `#A49A96` (5.6%), `#C2BBB7` (4.9%).
- **Protagonist + Text Behind Subject Grammar (Core Technique Match):**
  - `0.13–1.70s`: Clean thin-serif typewriter price reveal (`$|` -> `$5,999,900|` / `Bel-Aire, Calgary`) in lower foreground as the presenter walks toward camera.
  - `3.27–9.53s`: **Foreground-Segmented Presenter Occlusion!**
    - `"Bel Aire"` sits on the mansion porch steps **behind** her waist/arms.
    - Giant `"7"` (7 bathrooms) sits **behind** her left shoulder/arm against dark doorway glass.
    - Giant stacked `"6000 / SQUARE FEET"` sits anchored to the dark porch beam **behind** her right shoulder.
    - `"THIS HOME / just amazing"` splits left/right behind her torso as she gestures open-handed and turns toward the entry door!
  - `9.80–23.67s`: Door-entry whip cut -> warm golden lens-flash transition (`12.70s`) -> rhythmic speed-ramped luxury interior cuts (pool waterfall, black marble kitchen island, living lounge, sculptural chandelier, primary bath).
- **Audio & Pacing:**
  - Loud social master (`-12.2 LUFS`, `0.0 dB` peak, `LRA 3.1 LU`).
  - Spoken VO (`0.24–9.92s`, 32 words, **`3.31 wps` / `199 wpm`**) with crisp pacing, followed by hard sub-bass beat drop at `11.59s` (`strength 0.92`) with rhythmic cuts synced to bass hits at `11.59s`, `14.88s`, `17.58s`, `19.09–19.39s`, `21.18s`.

---

### Ref 06 — `06_OeNI2GUNDVA` ("Real Estate Reels editing in After Effects", Motion by Deep)
- **Contact Sheets:** [`06_OeNI2GUNDVA_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/06_OeNI2GUNDVA_sheet.png) | [`06_OeNI2GUNDVA_shots_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/06_OeNI2GUNDVA_shots_sheet.png)
- **Format & Metrics:** `608×1080` (9:16), `30 fps`, `16.28s`. Showcase wrapper (`Raw` left vs `My Edit` right over dark wood-textured `#43230B`/`#170D06` frame). Inside the edit: **4 inset cuts** (`6.47s`, `10.00s`, `12.03s`, `14.03s`), avg **`2.45s/shot`** in B-roll after a `6.47s` presenter opener.
- **Protagonist + Typography & Transition Mechanics:**
  - `0.13–6.13s`: Presenter in pink blazer stands center-frame in front of residential siding; **oversized kinetic headline words (`living`, `elevated`, `in all`, `old`, `Modern`, `and`) scale aggressively behind her head and shoulders** using alternating slate/white and warm amber-orange (`#FF7A1A`) fill! Notice how small connector words (`Low maintenance`, `the right`, `everything's`) stack tightly right above/beside the giant hero nouns.
  - `6.50s` (`6.47s` inset cut right on `6.41s` audio peak!): **Radial hyper-warp / optical zoom-blur corridor transition** ("bullet-warp" / speed-ramped pull-in) launching straight into interior architectural tour shots (`7.57–16.07s`) with subtle directional motion-blur pan transitions between rooms (`8.63s -> 9.70s -> 10.77s -> 12.87s -> 15.00s`).
- **Audio & Pacing:**
  - Ultra-loud punchy mix (`-9.3 LUFS`, `0.0 dB` peak, `LRA 3.0 LU`, `129.2 BPM`, `0.481` bass ratio).
  - Spoken VO (`0.20–6.32s`, 20 words, **`3.27 wps` / `196 wpm`**), dropping immediately at `6.41s` (`strength 0.99`) into fast-paced B-roll cuts.

---

### Ref 07 — `07_zo7-4Jsar1Y` ("Real Estate Explainer Video - Redhanded", MotionCue)
- **Contact Sheets:** [`07_zo7-4Jsar1Y_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/07_zo7-4Jsar1Y_sheet.png) | [`07_zo7-4Jsar1Y_shots_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/07_zo7-4Jsar1Y_shots_sheet.png)
- **Format & Metrics:** `1920×1080` (16:9), `30 fps`, `104.42s`. Clean 2D/2.5D vector motion explainer; 2 hard cuts (`22.8s`, `94.4s`) and ~16 continuous morph/slide beat changes (`~5–7s` per visual concept). Look: ultra-bright clean studio (`luma 236.1`, `contrast 35.3`, `saturation 0.078`).
- **Palette:** `#FDFDFD` (68.4% crisp pure white), `#EFE2E2` (17.0% blush tint), `#DDB5B8` (5.9% dusty rose), `#87D6C6` (3.0% seafoam mint accent), `#C06976` (2.9% rose coral), `#A3293E` (2.8% brand crimson).
- **Explainer Storytelling & UI Motion Grammar:**
  - **1-Line Character & Role Tagging (`0.13s`, `11.40s`):** Illustrated characters enter on clean white canvas with handwritten signature + thin horizontal rule + role label (`Jeff / Real Estate Owner`, `Kim / Entrepreneur`).
  - **Device & Platform UI Mockups (`20.93s`, `48.67s`, `72.93s`, `76.43s`):** Tilted smartphone cards (`20.93s`) and clean desktop browser dashboards (`48.67s`) layered in front of muted grayscale city skyline silhouettes; **interactive tablet map (`01:12.93`–`01:16.43`)** with animated location pins dropping onto street grid + touch finger tap!
  - **Split-Screen Comparison Morph (`55.63s`–`62.57s`):** Clean 50/50 white vs soft blush gradient showing `Landlord` <-> `Hourglass` / `$` <-> `Entrepreneur` / `Property`.
  - **Checklist Rejection vs Confirmation (`01:23.37`–`01:27.23`):** Tilted white paper sheet with red `✗` marks (`Broker's schedule ✗`, `Broker's contacts ✗`) snapping into bold checkmark (`Free to choose what YOU want ✓`).
  - **Persistent Brand Corner Header & Symmetric CTA End-Card (`01:37.23`–`01:44.17`):** Brand mark anchored top-right throughout, resolving into twin characters flanking centered logo emblem + 6-line stacked CTA + URL.
- **Audio & Pacing:**
  - Measured corporate explainer VO (`0.96–103.16s`, 269 words, **`2.63 wps` / `158 wpm`**), `-17.9 LUFS` (`14.6 dB` crest), 121 crisp vocal & UI pop/whoosh/click transients over bright background music.

---

### Ref 08 — `08_fb_1089063747251947` (Noble Magnollia Official Facebook Drone Construction Update — Sept 2026)
- **Contact Sheets:** [`08_fb_1089063747251947_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_1089063747251947_sheet.png) | [`08_fb_1089063747251947_shots_sheet.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_1089063747251947_shots_sheet.png)
- **Full-Res Inspected Keyframes (`1276×718`):**
  - [`08_fb_kf_01_02.54s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_01_02.54s.png) — Opening gold-on-obsidian hex card (`CONSTRUCTION UPDATE / SEPTEMBER 2026`)
  - [`08_fb_kf_02_07.42s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_02_07.42s.png) — B&W context + illuminated gold parcel boundary + adjacent `NOBLE AURELLIA` pin
  - [`08_fb_kf_03_11.79s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_03_11.79s.png) — Masterplan block-by-block aerial color-coded overlay (`C1, C2, C3, D1, D2, E1, CLUB, RETAIL`)
  - [`08_fb_kf_05_19.96s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_05_19.96s.png) — Clean high aerial view showing corner boulevards, Sales Gallery, Aurellia, and Sector 88 Mohali skyline
  - [`08_fb_kf_07_24.21s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_07_24.21s.png) — 3 engineers in hi-vis walking inside slab corridor (after yellow silhouette wipe `08_fb_kf_06`)
  - [`08_fb_kf_09_31.83s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_09_31.83s.png) — Hardhat + rolled architectural blueprints still
  - [`08_fb_kf_12_40.17s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_12_40.17s.png) — 3-panel vertical triptych split (masonry | floorplan review | drone site pan)
  - [`08_fb_kf_13_43.62s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_13_43.62s.png) — Close drone view of dense rebar column cages & retaining wall
  - [`08_fb_kf_14_47.88s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_14_47.88s.png) — High overhead view of 3 active tower foundations + branded `"NOBLE MAGNOLLIA"` yellow tower crane
  - [`08_fb_kf_17_59.50s.png`](file://~/Downloads/mohali%20nm%20vid/research/refs_yt/08_fb_kf_17_59.50s.png) — Official closing lockup + RERA + Site No. 5 address

- **Format, Palette & Audio Specs:**
  - `1276×718` (16:9), `24.00 fps`, `62.92s`. 14 hard cuts / 15 shots (`avg 4.19s/shot`).
  - Palette: `#070507` (48.2% matte black title/end cards), `#6D6158` (16.3% warm concrete), `#3E372F` (15.0%), `#9D908A` (12.4%), `#CFC6CB` (6.2%), `#DFAC48` (2.0% signature Noble Magnolia warm champagne gold).
  - Audio: `-14.1 LUFS` (`LRA 5.8 LU`), **massive sub-bass dominance (`0.879` energy in `20–150 Hz`)**, `beat_regularity_ac = 0.529`. Every major shot cut (`5.04s`, `9.75s`, `13.83s`, `17.88s`, `22.04s`, `37.29s`, `41.54s`, `45.71s`, `50.04s`) locks within `<0.1s` of a `~4.08s` musical bar downbeat (`4.97s`, `9.66s`, `13.77s`, `17.86s`, `21.97s`, `37.31s`, `41.40s`, `45.56s`, `49.64s`)!

- **Verified Architectural, Masterplan & Construction State Findings (from Drone Video):**
  1. **Official Spelling & Brand Lockup:** **`NOBLE MAGNOLLIA`** (double-`L`) with 5-petal gold lotus/magnolia emblem top-right, paired with **`NOBLE VENTURES | DRIVING DREAMS INTO REALITY`** top-left.
  2. **RERA & Legal Address (`kf_17`):** **`PBRERA-SAS81-PR1294`** · **`SITE NO. 5 SECTOR 88, S.A.S NAGAR, MOHALI`**.
  3. **Exact Site Masterplan Footprint (`kf_03`, 3D tracked aerial polygons):**
     - **Back Residential Row (`3 BHK + L + S`):** `BLOCK C1`, `BLOCK C2`, `BLOCK C3` (gold/yellow highlight; deep basement excavation, piling retaining walls, rebar column cages, and two tower cranes actively erected at C1–C3!).
     - **Front / Boulevard-Facing Row:** `BLOCK D1` (`4 BHK + L + S`), `BLOCK E1` (`5 BHK + L + S — Future Development`), `BLOCK D2` (`4 BHK + L + S — Future Development`, currently occupied by the white-roofed site Sales Gallery/Experience Center seen in `kf_05`).
     - **Highway-Facing Commercial & Amenity Spine:** Two `CLUB` zones (warm amber/terracotta highlight) + `FUTURE DEVELOPMENT` + two front-corner `RETAIL` strips facing the wide Sector 88 arterial road.
  4. **Neighborhood Context (`kf_02`, `kf_05`):** Corner plot bounded by two wide landscaped divided roads in Sector 88 Mohali, directly adjacent to sister project **`NOBLE AURELLIA`** ("Abode of Happiness") and mid/high-rise apartment skylines and sports courts right behind the back boundary.
  5. **Visual Pacing Sequence of #08:** Dark hex gold title (`0–5s`) -> B&W-to-gold site boundary isolation (`5–9.7s`) -> color-coded block-by-block aerial breakdown (`9.7–13.8s`) -> poetic dark title card `"WHERE TIMELESSNESS TAKES ARCHITECTURAL FORM"` (`13.8–17.9s`) -> wide Sector 88 aerial (`17.9–22.0s`) -> yellow silhouette reveal into slab inspection (`22.0–26.1s`) -> hardhat/blueprint still (`26.1–33.5s`) -> structural aerial & 3-panel triptych (`37.3–41.5s`) -> close-up rebar & twin tower-crane overhead (`41.5–50.0s`) -> golden particle wave brand + RERA finale (`50.0–62.9s`).

---

## 3. Synthesized "Design & Motion Grammar Playbook" for Our Noble Magnolia Mohali Reel

Synthesizing all 8 references against our talking-head 9:16 raw footage (Rinki Wadhwa in front of the Noble Magnolia louver sign & scale model) and Noble Magnolia's real Sector 88 site architecture:

### A. Visual System, Palette & Typography
1. **Palette Discipline (Merging Noble Magnolia Gold + Anti-Slop Matte Obsidian):**
   - Primary Canvas: `#0A0A09` / `#121214` (Matte Obsidian, matching both `#08` end cards & `#02` cinema frames) with crisp `#EAEAEA` / `#F5F6EE` off-white editorial paper inserts (`#03`) for contrast flips.
   - Brand Gold Accent: `#DFAC48` (exact sampled Noble Magnolia gold from `#08`) + optional structural blueprint slate `#326F82` / `#2269AE` (`#03`, `#04`) for spec cards and callout pins.
2. **Typographic Hierarchy (3-Tier Contrast from `#01`, `#03`, `#05`, `#06`):**
   - **Monument Display (Behind Subject):** Condensed bold sans (`96–180px` equivalent in 9:16), crisp uppercase (`MAGNOLLIA`, `SECTOR 88`, `3+1 · 4+1 · 5+1`, `PBRERA`) placed on **Plane 1 behind the foreground-segmented presenter**, partially occluded by her shoulders/head just like `#02` (`MAGNATESMEDIA`, `IDIOT`), `#05` (`6000 SQ FT`, `7`), and `#06` (`living`, `Modern`).
   - **Micro Architectural Labels:** Small tracked uppercase eyebrow text (`11–14px` tracked `+0.18em`, e.g., `SITE NO. 5 · MOHALI`, `01 / CONNECTIVITY`, `TOWER C1–C3`) paired with thin `0.75–1px` crosshair rules (`#01`, `#03`, `#07`).
   - **Editorial / Accent Callouts:** Contrast script/italic highlight or high-contrast solid pill bar (`#03` crimson/gold accent bar, `#04` angled translucent pill callouts).

### B. 3-Plane Depth & Protagonist Integration
1. **Plane 1 — World/Monument Layer (Behind Segmented Speaker):**
   - Giant typography, architectural elevation lines, isometric building grids, or rotating spotlight cones (`#01` beam-masked words) rendered **behind** the foreground-matted speaker cutout (`#05`, `#06`).
   - Include at least one **split-panel / sliding frame reveal** (`#01` octagonal frame split, `#03` sliding card carousel, `#08` 3-panel triptych split) synced to spoken pauses.
2. **Plane 2 — 3D Architectural / Isometric Site Stage:**
   - Recreate `#04` + `#08_fb_kf_03`'s signature **isometric aerial masterplan callout** cleanly in 3D/SVG/HTML: monochrome/dark Sector 88 parcel map with glowing `#DFAC48` boundary perimeter, extruded/highlighted block footprints for **Blocks C1/C2/C3 (`3 BHK + L + S`), D1/D2 (`4 BHK + L + S`), E1 (`5 BHK + L + S`), CLUB, and RETAIL**, plus `#04`-style glowing slab outline trace on construction/model footage!
   - Recreate `#07`'s **animated Sector 88 connectivity map** with smooth pan + dropping location pins (`Chandigarh Intl. Airport`, `IT City`, `Education & Healthcare`, `PR-7 Airport Road`) when Rinki delivers the connectivity take (`video_20260827_124320.mp4`).
3. **Plane 3 — Floating Spec Callouts & Leader Pins (`o───`):**
   - Use `#04` + `#03` style crisp circular anchor dot + hairline leader pin + chamfered/rounded spec badge (`PBRERA-SAS81-PR1294`, `3+1 / 4+1 / 5+1 + L + S`, `CLUB + RETAIL`) placed strictly in clean left/right/upper negative space around the speaker so her face and hands stay 100% unobstructed.

### C. Pacing, Transitions & Sound Design Blueprint
1. **Two-Gear Rhythm (`#05` / `#06` + `#08` Hybrid):**
   - **Gear 1 — Protagonist Authority Hook & Pitch (`~3.1–3.3 wps` tight spoken cadence):** Clean cuts between fumbles/pauses with **behind-the-head monument type** popping on key numbers (`3+1`, `4+1`, `5+1`, `Sector 88`) and light UI ticks/pops (`0.15s` snappy spring eases).
   - **Gear 2 — Beat-Locked Architectural / Drone Drop (`1.5–2.5s` B-roll cuts on `#04`/`#05`/`#06`, or `~4.0s` bar cuts on `#08`):** Triggered by a riser + sub-bass boom (`#01`/`#05`/`#06`) and optical zoom-warp (`#06` `06.50s`) or warm flare (`#05` `12.70s`) or 2-frame dip-to-black (`#02` `09.56s`), driving rapid cuts across the scale model, drone parcel layout, construction site rebar/cranes, and Sector 88 map.
2. **Audio Mix & Mastering Targets:**
   - Normalize final output to **`-14.0 LUFS` integrated** (matching `#08`'s `-14.1 LUFS` benchmark and avoiding `#06`'s over-compressed `-9.3 LUFS`), `LRA ~4–6 LU`, true peak `-1.0 to -1.5 dBTP`.
   - Layer: (a) clean de-noised presenter dialogue (`-14 to -16 LUFS` target on speech), (b) warm sub-bass (`20–150 Hz`) modern cinematic bed (`-24 to -28 dB` ducked under speech, rising on B-roll drops), and (c) frame-locked foley SFX (`whoosh` on card slides/whips, crisp `pop/tick` on map pins and spec callouts, `riser + bass impact` on the transition into the 3D masterplan & construction drop, subtle `camera shutter/click` on triptych/photo snaps).
