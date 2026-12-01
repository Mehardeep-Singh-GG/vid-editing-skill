# Noble Magnollia Mohali — Master Edit Script & Timeline Specification

**Project:** Noble Magnollia Mohali (by **Noble Ventures**)  
**RERA Registration:** `PBRERA-SAS81-PR1294`  
**Site Address:** Site No. 5, Sector 88, S.A.S. Nagar, Mohali  
**Canvas & Frame Rate:** `1080 × 1920` (9:16 Vertical), `30.00 fps` CFR (`yuv420p`, `bt709`, `libx264 -crf 15`)  
**Total Duration:** **`2672` frames** (`89.067s` exact)  
**Master Source of Truth:** [`src/timeline.json`](./src/timeline.json)  
**Master Concatenated Dialogue Track:** [`media_prep/voice_full.wav`](./media_prep/voice_full.wav) (`48 kHz` stereo PCM S16LE, `4,275,200` samples = `1600` samples/frame, `-15 LUFS` dialogue target)

---

## 1. Audio & Normalization Standards (Zero `atempo` Policy)

- **No Time-Stretching:** `ffmpeg atempo` was **never** used anywhere in the pipeline. All spoken cadence is natural speaker speed; only leading/trailing silent margins and excess inter-clause breath silence (in `s02` and `s06`) were trimmed.
- **Dialogue Processing Chain:**
  1. Resample & format to `48000 Hz` stereo float, `highpass=f=85`, `afftdn=nf=-22`, `acompressor=threshold=-18dB:ratio=3:attack=5:release=60`.
  2. Two-pass linear EBU R128 loudness normalization (`loudnorm=I=-15:TP=-1.5:LRA=5:linear=true`), bringing quieter takes (`113233`, `114957`) seamlessly up to match studio presence (`-14.7` to `-15.0 LUFS`).
  3. Micro-fades (`10ms` in / `12ms` out per clip, `15ms` at the `s02` jump-cut seam) + exact `1600 samples/frame` padding (`apad,atrim`) for `0.000 ms` cumulative A/V drift across `2672` frames.
- **Per-Scene Audio vs. Stitched Master:** Individual normalized stems live in `media_prep/voice/s01.wav` through `s09.wav` (`s04a.wav`, `s04b.wav`); `s04_3d_towers` (`72f`) and `s09_endcard` (`75f`) are filled with exact-frame silence in `media_prep/voice_full.wav`.

---

## 2. Master 9-Scene Cut Sheet (12 Contiguous Timeline Entries)

| Scene ID | Grp | Global Frames | Dur (`f` / `s`) | Segmented (Apple Vision) | Video Clip(s) (`1080×1920`) | Source Clip & Trim Window |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **`s01`** | 1 | `0 .. 177` | `177f` (`5.900s`) | **Yes** | `media_prep/clips/s01.mp4` | `assets/video_20260827_111035.mp4` @ `1.650s → 7.550s` |
| **`s02`** | 2 | `177 .. 412` | `235f` (`7.833s`) | **Yes** | `media_prep/clips/s02.mp4` | `video_20260827_112804.mp4`: `0.360s` (`112f`) + `4.530s` (`123f`, 4% punch-in crop) |
| **`s03`** | 3 | `412 .. 686` | `274f` (`9.133s`) | **Yes** (masks bystander) | `media_prep/clips/s03.mp4` | `assets/video_20260827_111824.mp4` @ `0.350s → 9.483s` |
| **`s04a`** | 4 | `686 .. 891` | `205f` (`6.833s`) | **Yes** (+ cutaways) | `media_prep/clips/s04a.mp4` + `broll_s04_entrance.mp4` | `video_20260827_114640.mp4` @ `0.520s → 7.353s`; cutaway `122116` @ `2.000s → 5.000s` (`90f` source) |
| **`s04_3d_towers`** | 4 | `891 .. 963` | `72f` (`2.400s`) | No (Pure 3D) | *Procedural 3D Three.js Stage* | Rising S+31 twin towers interlude (no VO; SFX impact/whoosh) |
| **`s04b`** | 4 | `963 .. 1133` | `170f` (`5.667s`) | **Yes** | `media_prep/clips/s04b.mp4` | `video_20260827_113233.mp4` @ `0.680s → 6.347s` |
| **`s05`** | 5 | `1133 .. 1337` | `204f` (`6.800s`) | No (B-roll pans) | `s05.mp4` (`broll_s05_1..3.mp4`) | Voice: `114957` @ `0.150s → 6.950s`; Video: `114857` @ `2.80s` (`72f`), `114957` @ `3.60s` (`69f`), `114957` @ `8.75s` (`63f`) |
| **`s06`** | 6 | `1337 .. 1811` | `474f` (`15.800s`) | No (Aerial + Model B-roll) | `s06.mp4` (`broll_s06_1..5.mp4`) | Voice: `113902` Take 2 (`15.800s`); Video: `08_fb` center `@18.00s` (`108f`), `122036` `@7.50s` (`76f`), `113902` `@13.20s` (`104f`), `122139` `@17.20s` (`93f`), `08_fb` crane `@46.50s` (`93f`) |
| **`s07`** | 7 | `1811 .. 1996` | `185f` (`6.167s`) | **Yes** | `media_prep/clips/s07.mp4` | `assets/video_20260827_122826.mp4` @ `0.350s → 6.517s` |
| **`s08`** | 8 | `1996 .. 2414` | `418f` (`13.933s`) | **Yes** | `media_prep/clips/s08.mp4` | `assets/video_20260827_124320.mp4` @ `0.600s → 14.533s` |
| **`s09`** | 9 | `2414 .. 2597` | `183f` (`6.100s`) | **Yes** (off Amantra wall) | `media_prep/clips/s09.mp4` | `assets/video_20260827_123047.mp4` @ `0.780s → 6.880s` |
| **`s09_endcard`** | 9 | `2597 .. 2672` | `75f` (`2.500s`) | No (Brand/RERA Lockup) | *Procedural Studio Lockup* | Official **Noble Ventures × Noble Magnollia** + `PBRERA-SAS81-PR1294` + `Site No. 5, Sector 88, Mohali` |

---

## 3. Verbatim Script, Cutaways & Spoken Trigger Map

### Scene 1 — `s01` (`0 .. 177`, `177f` / `5.900s`)
- **Spoken:** *"Luxury sirf ghar mein nahi hoti, luxury woh hai jo aapke poore lifestyle ko redefine kar de."*
- **Visual Mode:** Apple Vision segmented Rinki foreground (`Pass C`), bespoke dark obsidian `#121214` stage + giant world typography behind Rinki (`Pass B`).
- **Triggers (local / global):** `luxuryHook`: `4` (`4`), `luxuryTwo`: `71` (`71`), `lifestyle`: `119` (`119`), `redefine`: `150` (`150`).

### Scene 2 — `s02` (`177 .. 412`, `235f` / `7.833s`)
- **Spoken:** *"Welcome to Noble Magnollia by Noble Ventures — a benchmark with exclusive premium residencies."*
- **Edit Note:** Segment A (`112f`) jump-cuts cleanly at local frame `112` (global `289`) into Segment B (`123f`) with a 4% center punch-in crop (`1124×1998` -> `1080×1920`) and `15ms` audio micro-fades (zero ghosting on segmentation mask).
- **Triggers (local / global):** `welcome`: `2` (`179`), `nobleMagnollia`: `24` (`201`), `nobleVentures`: `73` (`250`), `jumpCut`: `112` (`289`), `benchmark`: `120` (`297`), `exclusive`: `160` (`337`), `residencies`: `192` (`369`).

### Scene 3 — `s03` (`412 .. 686`, `274f` / `9.133s`)
- **Spoken:** *"Mohali ke Sector 88 mein aa raha hai aisa upcoming luxury segment, jahan milega aapko better living standard aur everyday life comfort."*
- **Visual Mode:** Apple Vision segmented foreground masks out background bystander cleanly onto `#121214` architecture & Sector 88 grid planes.
- **Triggers (local / global):** `mohali`: `2` (`414`), `sector88`: `29` (`441`), `luxurySegment`: `119` (`531`), `betterLiving`: `180` (`592`), `comfort`: `253` (`665`).

### Scene 4a — `s04a` (`686 .. 891`, `205f` / `6.833s`)
- **Spoken:** *"Noble Magnollia premium finishes, tall towers, aur grand entrances tak hi limited nahi hai."*
- **Cutaways (while `s04a.wav` plays continuously):**
  - `tallTowersCutaway`: local `89 .. 131` (global `775 .. 817`, `42f`) → `passB_3d_towers_flash` (Three.js S+31 towers preview flash).
  - `entranceCutaway`: local `132 .. 174` (global `818 .. 860`, `42f`) → `media_prep/clips/broll_s04_entrance.mp4` (`broll_video`).
- **Triggers (local / global):** `nobleMagnollia`: `5` (`691`), `premiumFinishes`: `51` (`737`), `tallTowersCutaway`: `89` (`775`), `tallTowers`: `92` (`778`), `entranceCutaway`: `132` (`818`), `grandEntrances`: `143` (`829`), `notLimited`: `170` (`856`).

### Scene 4 Interlude — `s04_3d_towers` (`891 .. 963`, `72f` / `2.400s`)
- **Visual Mode:** Pure `Pass B` 3D Three.js Rising **S+31** Twin Towers architectural reveal (`S+31 · 31 STOREYS`).
- **Triggers (local / global):** `towerRiseStart`: `0` (`891`), `s31Badge`: `18` (`909`), `towerCrownLock`: `36` (`927`).

### Scene 4b — `s04b` (`963 .. 1133`, `170f` / `5.667s`)
- **Spoken:** *"Yeh sirf premium planned residences hi nahin, thoughtfully planned luxury living hai."*
- **Visual Mode:** Apple Vision segmented Rinki foreground (`Pass C`) returning onto obsidian geometric stage.
- **Triggers (local / global):** `premiumPlanned`: `32` (`995`), `thoughtfullyPlanned`: `107` (`1070`), `luxuryLiving`: `136` (`1099`).

### Scene 5 — `s05` (`1133 .. 1337`, `204f` / `6.800s`)
- **Spoken:** *"Luxury means space, luxury means privacy, luxury means peace."*
- **Visual Mode:** Full-frame muted architectural interior pans (`broll_s05_1..3.mp4` / `s05.mp4`) with kinetic typography lockups anchored to each pillared word:
  - `broll_s05_1` (`0 .. 72`, `72f`): Living Lounge pan (**SPACE**)
  - `broll_s05_2` (`72 .. 141`, `69f`): Dining & Kitchen pan (**PRIVACY**)
  - `broll_s05_3` (`141 .. 204`, `63f`): Backlit Mandir & Corridor pan (`114957 @ 8.75s`) (**PEACE**)
- **Triggers (local / global):** `spaceWord`: `44` (`1177`), `cutPrivacy`: `72` (`1205`), `privacyWord`: `112` (`1245`), `cutPeace`: `141` (`1274`), `peaceWord`: `185` (`1318`).

### Scene 6 — `s06` (`1337 .. 1811`, `474f` / `15.800s`)
- **Spoken:** *"Das acre ki township ke saath is upcoming with aquatic theme, Central Vista, European-inspired waterways, open green landscape, resort-style amenities — ek aisa lifestyle jo har din aapko extraordinary feel karaye."*
- **Visual Mode:** 5 muted aerial & scale-model B-roll cuts (`broll_s06_1..5.mp4` / `s06.mp4`):
  - `broll_s06_1` (`0 .. 108`, `108f`): `08_fb` Sector 88 High Aerial Boulevard (center crop `(iw-1080)/2:0` clearing corner watermarks)
  - `broll_s06_2` (`108 .. 184`, `76f`): `122036` Lagoon Pool & Twin Towers reveal
  - `broll_s06_3` (`184 .. 288`, `104f`): `113902 @ 13.20s` Scale model Central Vista & waterways
  - `broll_s06_4` (`288 .. 381`, `93f`): `122139` Podium Pool & Sports Courts
  - `broll_s06_5` (`381 .. 474`, `93f`): `08_fb @ 46.50s` Active Tower Crane & Foundations (`(iw-1080)*0.36:0` crop)
- **Triggers (local / global):** `townshipDrop`: `0` (`1337`), `aquaticTheme`: `118` (`1455`), `centralVista`: `152` (`1489`), `waterways`: `185` (`1522`), `greenLandscape`: `245` (`1582`), `resortAmenities`: `290` (`1627`), `lifestyle`: `356` (`1693`), `extraordinary`: `420` (`1757`).

### Scene 7 — `s07` (`1811 .. 1996`, `185f` / `6.167s`)
- **Spoken:** *"Jahan milenge aapko 3+1, 4+1, 5+1 ultra luxury residences."*
- **Verified Configuration Area Cards:**
  - **`3+1`**: `3,351 sq.ft.`
  - **`4+1`**: `4,451 sq.ft.`
  - **`5+1`**: `5,551 sq.ft.`
- **Visual Mode:** Apple Vision segmented Rinki foreground (`Pass C`) + stepped 3D floor-plate spec cards (`Pass B`).
- **Triggers (local / global):** `cfg31`: `41` (`1852`), `cfg41`: `69` (`1880`), `cfg51`: `98` (`1909`), `ultraLuxury`: `135` (`1946`).

### Scene 8 — `s08` (`1996 .. 2414`, `418f` / `13.933s`)
- **Spoken:** *"With excellent connectivity to Chandigarh International Airport, IT City, educational institutes, healthcare facilities, and major road networks, sab kuch seamlessly at your fingertips."*
- **Visual Mode:** Apple Vision segmented Rinki foreground (`Pass C`) + 3D Mohali Sector 88 radial connectivity telemetry & pin drops (`Pass B`).
- **Triggers (local / global):** `connectivityStart`: `26` (`2022`), `pinAirport`: `53` (`2049`), `pinItCity`: `119` (`2115`), `pinEducation`: `155` (`2151`), `pinHealthcare`: `222` (`2218`), `pinRoadNetworks`: `287` (`2283`), `fingertips`: `387` (`2383`).

### Scene 9 — `s09` (`2414 .. 2597`, `183f` / `6.100s`)
- **Spoken:** *"Aur agar aap iski aur further details jaanna chahte hain, you can connect with me, Rinki Wadhwa, on given number."*
- **Visual Mode:** Apple Vision segmented Rinki foreground (`Pass C`) lifted **cleanly off** the "AMANTRA" background wall onto the custom `#121214` Noble Magnollia studio stage (`Pass B`). Zero Amantra wall pixels enter the composite.
- **Triggers (local / global):** `studioStage`: `0` (`2414`), `connectCta`: `98` (`2512`), `rinkiBadge`: `114` (`2528`), `givenNumber`: `158` (`2572`).

### Scene 9 Outro Card — `s09_endcard` (`2597 .. 2672`, `75f` / `2.500s`)
- **Visual Mode:** Pure `Pass B` closing lockup featuring **Noble Ventures** (`public/assets/nv_footer_logo.png`), **Noble Magnollia** architectural typography, **`Site No. 5, Sector 88, S.A.S. Nagar, Mohali`**, and RERA **`PBRERA-SAS81-PR1294`**.
- **Triggers (local / global):** `endLockup`: `0` (`2597`), `reraReveal`: `24` (`2621`).

---

## 4. Staged Brand & Render Assets (`public/assets/`)

All files in [`public/assets/`](./public/assets/) are strictly verified **Noble Magnollia** / **Noble Ventures** assets (zero Noble Aurellia / `PR1136` files staged):

- `assets/nv_footer_logo.png` — Official Noble Ventures vector-clean PNG mark
- `assets/hero_banner_img63.jpg` — Project hero twilight exterior render
- `assets/about_banner_img72.jpg` — Township architectural aerial overview
- `assets/gallery_banner_img75_1.jpg` — Tower facade & podium gallery elevation
- `assets/nv_render_2.jpg` — Elevated architectural twin-tower perspective
- `assets/nv_render_3.jpg` — Lagoon/podium architectural dusk render
- `assets/nv_bedroom_02.jpg` — Luxury master suite render
- `assets/nv_bedroom_03.jpg` — Luxury bedroom/lounge render
- `assets/nv_project_photo_22.jpg` — Interior living finish showcase

---

## 5. Quality Verification Gates Checked

1. **Exact CFR Frame Counts:** Every clip in `media_prep/clips/` verified via `ffprobe` for `1080×1920`, `30/1` avg/r_frame_rate, `yuv420p`, `bt709`, exact `nb_frames = round(duration * 30)`.
2. **Exact Audio Sample Alignment:** Every `media_prep/voice/*.wav` verified for exact `frames * 1600` stereo 48kHz PCM frames and integrated `-14.7` to `-15.0 LUFS`; `media_prep/voice_full.wav` verified at `4,275,200` samples (`2672f` = `89.066667s`).
3. **Timeline Schema Invariants:** Verified all `12` scenes are contiguous (`0 .. 2672`), all `169` spoken words fall strictly within their parent scene bounds, and all referenced clip/asset/voice paths exist on disk.
