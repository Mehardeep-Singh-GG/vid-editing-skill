# Raw 4K Footage Inspection & Transcription Report — Part 1 (Clips 1–9)

**Project:** Noble Magnolia Mohali (by Noble Ventures) — Vertical Reel Asset Scout (Batch 1 of 2)  
**Source Directory:** `./assets/`  
**Artifacts Directory:** `./research/stills_part1/`  
**On-Camera Speaker & Narrator:** Rinki Wadhwa (identified in Part 2 CTA clip `video_20260827_123047.mp4`)

---

## Batch 1 Overview & Shared Technical Profile

All 9 clips in Batch 1 share identical camera encoding characteristics (Android 16 capture):

| Metric | Value Across All 9 Clips |
| :--- | :--- |
| **Video Codec / Pixel Format** | `HEVC (Main / hvc1)`, `yuv420p (tv, bt709)` |
| **Coded Frame Size & Rotation** | `3840 × 2160` with `Display Matrix: rotation of -90.00 degrees` |
| **Effective Display Resolution** | **`2160 × 3840` (Native 4K Vertical 9:16 Portrait)** |
| **Frame Rate** | `30.00 fps` (`r_frame_rate: 30/1`, `avg_frame_rate` ≈ `30.00–30.04 fps`) |
| **Audio Stream** | `AAC-LC`, `48000 Hz`, `stereo`, `~256 kbps` |
| **Audio Capture Setup** | Wireless clip-on lavalier mic visible on speaker's blouse placket in all talking-head clips; sample-flat clips (`114640`, `114857`, `114957`) show aggressive transmitter noise gating (`-60` to `-69 dBFS` floor during pauses), whereas sales-gallery and exterior clips have `-33` to `-46 dBFS` ambient floor. |

### Quick-Glance Clip Matrix (Part 1)

| # | Clip | Dur | Loudness (LUFS / Peak) | Role & Content | Status / Best Trim Window |
| :-: | :--- | :---: | :---: | :--- | :--- |
| 1 | `video_20260827_111035.mp4` | `8.13s` | `-16.0 LUFS` / `-2.0 dBFS` | **Talking Head (Indoor Sofa):** "Luxury sirf ghar mein nahi hoti..." (Hinglish hook, sunglasses **on**) | **Usable (Hook Alt):** `1.70s – 7.70s` |
| 2 | `video_20260827_111824.mp4` | `10.10s` | `-16.6 LUFS` / `-2.5 dBFS` | **Talking Head (Scale Model):** "Mohali ke Sector 88 mein aa raha hai..." (Hinglish location/positioning, sunglasses **on**) | **Primary A-Roll:** `0.35s – 9.65s` (mask/crop bystander left `<3.5s`) |
| 3 | `video_20260827_112734.mp4` | `15.19s` | `-15.3 LUFS` / `-2.0 dBFS` | **Talking Head (Exterior Sign Take 1):** Cuts off at `8.1s`, 4s awkward smile, camera drops to dirt at `12.6s` | **REJECT (Outtake):** Superseded by Part 2 `112804.mp4` |
| 4 | `video_20260827_113902.mp4` | `47.84s` | `-16.2 LUFS` / `-2.0 dBFS` | **Scale Model B-Roll + 2 VO Takes + 25-Amenity Legend:** 10-acre aquatic township VO (2 takes) + full model pan | **Hero B-Roll + VO Take 2:** Audio `28.20s – 47.10s`; Clean visuals `0.00–16.50s`, `22.50–33.50s`; Legend `43.50–47.69s` |
| 5 | `video_20260827_114640.mp4` | `7.57s` | `-17.3 LUFS` / `-3.1 dBFS` | **Talking Head (Sample Flat):** "...premium finishes, tall towers, aur grand entrances tak hi limited nahi hai." (Sunglasses **on head**) | **Primary A-Roll:** `0.50s – 7.45s` (clean eye contact) |
| 6 | `video_20260827_114857.mp4` | `20.60s` | `-18.4 LUFS` / `-2.0 dBFS` | **Hybrid Walk-Past Opener + Living Room Pan (2 VO Takes):** "Luxury means space, privacy, peace" | **Hero Interior B-Roll:** Visual `02.50s – 20.50s` (or `0.00s` walk-past); VO Take 1 `0.05s – 6.45s` |
| 7 | `video_20260827_114957.mp4` | `11.80s` | `-17.9 LUFS` / `-3.9 dBFS` | **Interior Dining/Kitchen/Mandir Pan + VO:** "Luxury means space, privacy, peace" (single VO take + 4.8s silent pan) | **Hero Interior B-Roll + VO:** Audio `0.15s – 6.80s`; Visual `0.00s – 11.75s` |
| 8 | `video_20260827_122036.mp4` | `15.33s` | `-26.6 LUFS` / `-8.5 dBFS` | **Scale Model B-Roll (Silent / Ambient Only):** Central lagoon/pool zoom-out to full towers & front road | **Mute Audio / Clean B-Roll:** `0.00s – 15.33s` (best tower reveal `07.00s – 15.00s`) |
| 9 | `video_20260827_122116.mp4` | `10.43s` | `-25.3 LUFS` / `-8.7 dBFS` | **Scale Model B-Roll (Silent / Ambient Only):** Arched Entry/Exit Gate portal & palm-lined Arrival Plaza boulevard | **Mute Audio / Clean B-Roll:** `0.00s – 10.43s` |

---

## Detailed Per-Clip Breakdown

### 1. `video_20260827_111035.mp4`
- **File Path:** `./assets/video_20260827_111035.mp4` (`30.24 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_111035_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_111035_contact.png) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_111035_transcript.json)
- **Technical Specs:** `8.133s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.00 fps` (`avg 1830000/60997`) | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Noise Profile:**
  - `volumedetect`: Mean `-20.2 dB`, Max `-2.0 dB`
  - `ebur128`: Integrated `-16.0 LUFS`, LRA `3.3 LU`, True Peak `-2.0 dBFS`
  - Ambient noise floor: `-38` to `-41 dBFS` (sales-gallery room tone/AC; `silencedetect -35dB` triggered 0 times, `-28dB` triggered at `0.425–1.082s` and `1.082–1.787s`). Needs mild `highpass=f=85` + `afftdn` cleanup if used.
- **Verbatim Transcript & Delivery Windows:**
  - *Raw `hyperframes transcribe --model small` (`detectedLanguage: hi`):*
    `लक्जरी स्र्व गर्मे नहीं होती लक्जरी वो है, जो आपके पुरे लाइव्स्ताल को रीटिपाईं गर दे`
  - *Cross-checked `--language en` decode:*
    `"Luxury is not just in the house, it is the luxury that redefines your entire lifestyle."`
  - *Verified Hinglish Spoken Verbatim:*
    **"Luxury sirf ghar mein nahi hoti, luxury woh hai jo aapke poore lifestyle ko redefine kar de."**
  - **Exact Timestamps & ASR Drift Note:**
    - `0.00s – 1.75s`: **Pre-roll silence (`-40 dBFS`)** — speaker looks slightly right, smiling quietly; mouth is closed at `0.00s` & `0.75s`. *(Note: Whisper `small` stretched `w0` `"लक्जरी"` back to `0.05s`, whereas 0.1s RMS energy confirms vocal onset occurs at **`1.80s`**!)*
    - `1.80s – 3.84s`: `"Luxury sirf ghar mein nahi hoti"` (`-14` to `-26 dB` peaks; slight breath dip at `3.5s` `-26 dB`)
    - `3.89s – 7.40s`: `"luxury woh hai jo aapke poore lifestyle ko redefine kar de"` (`-16` to `-24 dB`)
    - `7.45s – 8.13s`: Post-line smile hold (`-33` to `-35 dB` room tone)
  - **Fumbles / Stumbles / Cleanest Window:** Zero verbal fumbles. Cleanest trim window: **`1.70s – 7.80s`** (`6.10s`).
- **Visual Breakdown (from `video_20260827_111035_contact.png`):**
  - **Subject & Pose:** Rinki Wadhwa seated angled slightly left on a tan/cognac tufted leather sofa, legs crossed toward bottom-left. Wearing pastel blush-pink embroidered collared shirt, black trousers, dark oversized sunglasses **covering her eyes**, watch + red/gold bangle/mauli on left wrist, silver bracelet on right wrist, black lavalier mic clipped below neckline. Expressive right-hand gestures (`04.50s–06.00s`), warm end smile (`07.50s–07.98s`).
  - **Camera Movement:** Static handheld medium-full shot (minimal micro-sway).
  - **Setting & Lighting:** Warm textured beige vertical wall panel (`right half`), dark charcoal structural pillar with a vertical cool-blue LED accent slot (`center-right`), green indoor palm plant beside sunlit window (`far left`). Warm interior light + natural left-side window fill.
  - **Negative Space & 9:16 Suitability:** Native 9:16 with generous **top headroom (`y ≈ 0%–28%`)** and **upper-left palm/wall zone (`x ≈ 0%–40%, y ≈ 0%–42%`)** — ample clean space behind/above head for 3D monument typography (`"REDEFINE LUXURY"`). Note: sunglasses hide eye contact compared to sample-flat clips (`114640`, `114857`).

---

### 2. `video_20260827_111824.mp4`
- **File Path:** `./assets/video_20260827_111824.mp4` (`37.44 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_111824_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_111824_contact.png) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_111824_transcript.json)
- **Technical Specs:** `10.100s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.00 fps` | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Noise Profile:**
  - `volumedetect`: Mean `-20.0 dB`, Max `-2.5 dB`
  - `ebur128`: Integrated `-16.6 LUFS`, LRA `1.8 LU`, True Peak `-2.5 dBFS`
  - Ambient noise floor: `-35` to `-38 dBFS` (`silencedetect` 0 triggers below `-28dB` due to steady gallery ambience). Very consistent vocal loudness (`LRA 1.8 LU`).
- **Verbatim Transcript & Delivery Windows:**
  - *Raw `hyperframes transcribe --model small` (`detectedLanguage: hi`):*
    `मुहाली के सेक्टर एटीएट में आरा है एसा अपकमिं लगजी सेक्मिन, जहां मिलेगा अपको बेटर लिविंग स्टान्रेट और एवरीटे लाइप कुमफर्त.`
  - *Cross-checked `--language en` decode:*
    `"There is an upcoming luxury segment in Mohali sector 88 where you will get a better living standard and everyday life comfort."`
  - *Verified Hinglish Spoken Verbatim:*
    **"Mohali ke Sector 88 mein aa raha hai aisa upcoming luxury segment, jahan milega aapko better living standard aur everyday life comfort."**
  - **Word-Timing Breakdown:**
    - `0.00s – 0.35s`: Pre-roll breath (`-37 dBFS`)
    - `0.40s – 2.13s`: `"Mohali ke Sector 88"` (`-13` to `-23 dB` at `0.8–1.0s`)
    - `2.21s – 5.00s`: `"mein aa raha hai aisa upcoming luxury segment,"`
    - `5.05s – 9.35s`: `"jahan milega aapko better living standard aur everyday life comfort."`
    - `9.40s – 10.10s`: End smile hold (`-35 dBFS`)
  - **Fumbles / Stumbles / Cleanest Window:** Zero verbal stumbles; continuous rhythmic delivery. Cleanest trim window: **`0.35s – 9.65s`** (`9.30s`).
- **Visual Breakdown (from `video_20260827_111824_contact.png`):**
  - **Subject & Pose:** Rinki standing knees-up (`x ≈ 18%–75%`, `y ≈ 28%–100%`) in front of the glass-enclosed Noble Magnolia scale model. Same blush-pink top, black trousers, **sunglasses covering eyes**, lavalier mic. Subtle shift right/step-pivot `03.00s–06.00s`, hands gesturing expressively (`02.00s–05.00s`), clasped calmly (`07.00s–09.95s`).
  - **Camera Movement:** Gentle rightward arc/step pan (`00.00s–04.00s`), then steady framing (`04.00s–09.95s`).
  - **Setting & Lighting:** Warm backlit architectural scale-model high-rises towering behind her (`right/upper half`), dark grey fluted model base (`waist level`), amber honeycomb geometric wall panel (`left`), chandelier reflections along top glass (`y ≈ 0%–12%`). **Visual Hazard:** From `00.00s–03.00s`, a bystander in a dark shirt/khaki pants is faintly visible on the **far-left edge (`x ≈ 0%–10%`)**; disappears by `04.00s`.
  - **Negative Space & 9:16 Suitability:** Native 9:16. Upper third (`y ≈ 0%–28%`) and upper-left corner (`x ≈ 0%–45%, y ≈ 0%–35%`) work well for foreground-segmented 3D text (`"SECTOR 88 • MOHALI"`) sitting between Rinki and the illuminated scale-model towers; foreground segmentation also cleanly drops or blurs the far-left `<3.5s` bystander!

---

### 3. `video_20260827_112734.mp4` — **REJECTED OUTTAKE (Take 1)**
- **File Path:** `./assets/video_20260827_112734.mp4` (`58.85 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_112734_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_112734_contact.png) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_112734_transcript.json)
- **Technical Specs:** `15.189s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.00 fps` | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Noise Profile:**
  - `volumedetect`: Mean `-21.2 dB`, Max `-2.1 dB`
  - `ebur128`: Integrated `-15.3 LUFS`, LRA `21.7 LU` (huge range due to 7s silence/drop), True Peak `-2.0 dBFS`
  - Outdoor noise floor: `-42` to `-48 dBFS` (`silencedetect -35dB`: `4.237–4.763s`, `10.072–11.469s`, `13.966–14.990s`).
- **Verbatim Transcript & Delivery Breakdown:**
  - *Raw `hyperframes transcribe --model small` (`detectedLanguage: en`):*
    `"Welcome to noble magnolia by noble ventures a benchmark with exclusive premium"`
  - **Timestamps & Failure Points:**
    - `0.44s – 3.89s`: `"Welcome to Noble Magnolia by Noble Ventures,"`
    - `3.89s – 4.84s`: `0.95s` hesitation pause (`-46 dBFS` at `4.0s`)
    - `4.84s – 8.10s`: `"a benchmark with exclusive premium..."` (she trails off / forgets `"residencies"`!)
    - **`8.20s – 12.60s`: `4.4s` awkward silent pause** (`-42` to `-48 dBFS`, only tiny `-30 dB` footstep/clothing rustle at `12.2–12.6s` — note `--language hi` caught faint mutter around ending)
    - **`12.60s – 15.19s`: Camera drops abruptly to the dirt road.**
- **Visual Breakdown (from `video_20260827_112734_contact.png`):**
  - **Subject & Setting:** Rinki full-body outdoors in front of dark metal vertical louvers bearing 3D silver `"NOBLE MAGNOLLIA"` signage + gold lotus emblem. Sunglasses on, green hedges behind waist, dusty unpaved dirt road at bottom.
  - **Defect:** From `13.00s–15.00s`, camera pitches completely down showing shoes, dirt, and a red bottle cap. Even `00.00s–08.00s` has her head partially overlapping the bottom edge of `"MAGNOLLIA"`.
  - **Verdict:** **DO NOT USE.** Superseded 30 seconds later by clean Take 2 (`video_20260827_112804.mp4` in Part 2).

---

### 4. `video_20260827_113902.mp4` — **MASTER SCALE-MODEL B-ROLL + 2 VO TAKES + AMENITY LEGEND**
- **File Path:** `./assets/video_20260827_113902.mp4` (`177.48 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_113902_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_113902_contact.png) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_113902_transcript.json) · [Legend Crops (1–11 / 4–25)](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/scale_model_legend_crop.png)
- **Technical Specs:** `47.839s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.04 fps` (`avg 64665000/2152757`) | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Noise Profile:**
  - `volumedetect`: Mean `-20.0 dB`, Max `-2.0 dB`
  - `ebur128`: Integrated `-16.2 LUFS`, LRA `12.3 LU`, True Peak `-2.0 dBFS`
  - Sales-gallery ambient floor during inter-take gap (`21.3–28.2s`): `-31` to `-37 dBFS` (light room chatter/hum kept `silencedetect -28dB` from firing). Needs gentle `afftdn` + `highpass=f=85` if Take 2 VO is used.
- **Verbatim Transcript (Dual VO Takes):**
  - *Raw `hyperframes transcribe --model small` (`detectedLanguage: hi`):*
    - **Take 1 (`1.30s – 21.25s`):** `दशेकर की तान्शिप के साथ इस अपकमिंग, एक अख्वेटिक थीम, सेंट्रल विस्टा, यौरोप्यन इंसपावेज, अपन ग्रीन लान्श्केप, रिजोध स्टाल आमेनिटीस, एक एसा लाइस्टाल, जो हर दिन आपको एक्स्ट्रा अडनरी फील कराए.`
    - **Take 2 (`28.30s – 46.95s`):** `दशेकर की तान्शिप के साथ इस अपकमिंग विध अख्वेटिक थीम, सेंट्रल विस्टा, यौरोप्यन इंसपावेज, अपन ग्रीन लान्श्धेप, रिजोध स्टाल आमेनिटीस, एक एसा लाइस्टाल, जो हर दिन आपको एकस्टाल अडनरी फील कराए.`
  - *Cross-checked `--language en` decode (clarifies `"इंसपावेज"` = `"inspired waterways"`):*
    `"[10-acre] township, it's upcoming, with an aquatic theme, Central Vista, European inspired waterways, open green landscapes, resort style amenities, a lifestyle that makes you feel extraordinary every day."`
  - *Verified Hinglish Spoken Verbatim:*
    - **Take 1 (`1.30s – 21.25s`):** *"Das acre ki township ke saath is upcoming... ek aquatic theme, Central Vista, European-inspired waterways, open green landscape, resort-style amenities — ek aisa lifestyle jo har din aapko extraordinary feel karaye."*
    - **Take 2 (`28.30s – 46.95s`, CLEANER):** **"Das acre ki township ke saath is upcoming with aquatic theme, Central Vista, European-inspired waterways, open green landscape, resort-style amenities — ek aisa lifestyle jo har din aapko extraordinary feel karaye."**
  - **Fumbles / Timing Issues:**
    - `0.00s – 1.25s`: Pre-roll ambience (`-35 dBFS`).
    - `3.70s – 5.20s` (Take 1): Slight grammatical stumble (`"...is upcoming, ek aquatic theme..."` — hesitates between English & Hindi connector).
    - `21.30s – 28.25s`: **6.95s inter-take pause** while walking around the scale model corner.
    - **Cleanest VO Window:** **Take 2 (`28.20s – 47.10s`, `18.90s`)** — crisp `"is upcoming with aquatic theme"` transition and confident phrasing throughout. (Note: `4.5s`, `6.5s`, `11.0s`, `15.5s` in Take 1 and `35.0s`, `39.5s`, `43.5s` in Take 2 are natural list-item breath pauses, making this ideal for syncing animated 3D bullet/callout pops!)
- **Visual Breakdown (from `video_20260827_113902_contact.png`):**
  - **Shot-by-Shot Map (No on-camera talking head — glass-enclosed architectural scale model walkthrough):**
    - `00.00s – 06.00s`: High-angle look down at **Swimming Pool, Deck, & Central Aquatic Courtyard** framed by twin residential towers (`CLEAN`).
    - `07.50s – 16.50s`: Smooth left orbit showing the **Central Vista, Lazy River with Crossing Bridges, palm-lined promenade, and open green lawns** (`CLEAN — prime B-roll`).
    - `18.00s – 21.00s`: Passing tower flank; **glass reflection of gallery interior/person at `19.50s–21.00s`** (`AVOID`).
    - **`22.50s – 34.50s`: HERO WIDE ARCHITECTURAL SHOTS** — multiple illuminated towers rising behind the landscaped avenue/boulevard (`CLEAN — best macro establishing shots`, minor chandelier reflection only in top `12%` ceiling reflection).
    - `36.00s – 42.50s`: **HEAVY REFLECTION HAZARD** — man in white shirt & blue jeans clearly reflected in model glass (`39.00s–42.00s`) + exterior construction crane through window (`37.50s–40.50s`) (`AVOID`).
    - `43.50s – 47.69s`: Overhead tilt down onto the **printed Scale Model LEGEND plaque**.
- **Verified 25-Item Scale Model Legend (read directly from `scale_model_legend_123.png` & `scale_model_legend_crop.png`):**
  1. `ENTRY/EXIT GATE` · 2. `ARRIVAL PLAZA` · 3. `CLUB DROP OFF PLAZA` · 4. `DROP OFF` · 5. `SPORTS PLAZA` · 6. `RETAILS TREE COURT` · 7. `TREE COURT` · 8. `SWIMMING POOL AND DECK` · 9. `KIDS PLAY` · 10. `BASKETBALL COURT` · 11. `TRELLIS WITH BEACH` · 12. `BADMINTON COURT PLAZA` · 13. `OUTDOOR GYM` · 14. `LAZY RIVER WITH CROSSING BRIDGE` · 15. `SEATING UNDER TRELLIS` · 16. `CRICKET PITCH` · 17. `TOT-LOT ZONE` · 18. `RETAIL PLAZA` · 19. `AMPHITHEATRE` · 20. `JOGGING TRAIL` · 21. `SKETING RING` *(printed typo for Skating Rink)* · 22. `MULTI PURPOSE FIELD` · 23. `ELEVATED WALKWAY WITH VIEWING DECK` · 24. `SEATING WITH TRELLIS` · 25. `BASEMENT RAMP`
- **9:16 Suitability:** Native 9:16. Best clean B-roll windows: **`00.00s–06.00s`**, **`09.00s–16.50s`**, and **`22.50s–33.50s`**.

---

### 5. `video_20260827_114640.mp4`
- **File Path:** `./assets/video_20260827_114640.mp4` (`28.04 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114640_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114640_contact.png) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114640_transcript.json)
- **Technical Specs:** `7.573s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.00 fps` | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Noise Profile:**
  - `volumedetect`: Mean `-21.0 dB`, Max `-3.1 dB`
  - `ebur128`: Integrated `-17.3 LUFS`, LRA `3.8 LU`, True Peak `-3.1 dBFS`
  - **Very clean audio:** Indoor sample flat + wireless transmitter noise gate drops pauses to `-53` to `-74 dBFS`! `silencedetect -35dB` cleanly marks breath breaks: `0.277–0.655s` (pre-roll), `1.758–2.166s`, `3.200–3.584s`, `4.545–4.940s`.
- **Verbatim Transcript & Delivery Windows:**
  - *Raw `hyperframes transcribe --model small` (auto `en` — misheard Hinglish ending):*
    `"Noble Magnolia premium finishes, tall towers and grand entrances are not limited."`
  - *Cross-checked `--language hi` phonetic decode:*
    `नोबल मिएगनोल्या प्रीम्म फिनिश्यस, ताल तावर्स, और ग्रान्ट अंट्रिन्च्यस तक्यी लिमिटिद नहीं है`
  - *Verified Hinglish Spoken Verbatim:*
    **"Noble Magnolia premium finishes, tall towers, aur grand entrances tak hi limited nahi hai."** *(Meaning: Noble Magnolia isn't limited just to premium finishes, tall towers, and grand entrances.)*
  - **Word-Timing Breakdown:**
    - `0.00s – 0.55s`: Pre-roll silence (`-56` to `-74 dBFS`)
    - `0.60s – 1.75s`: `"Noble Magnolia"` (`-17` to `-20 dB`)
    - `2.16s – 3.15s`: `"premium finishes,"`
    - `3.58s – 4.50s`: `"tall towers,"`
    - `4.94s – 7.25s`: `"aur grand entrances tak hi limited nahi hai."` (`-18` to `-22 dB`, drops to `-59 dBFS` at `7.4s`)
  - **Fumbles / Stumbles / Cleanest Window:** Zero stumbles; intentional dramatic 0.38–0.40s pauses between the three list items (`1.76–2.17s`, `3.20–3.58s`, `4.55–4.94s`). Cleanest trim window: **`0.50s – 7.45s`** (`6.95s`).
- **Visual Breakdown (from `video_20260827_114640_contact.png`):**
  - **Subject & Pose:** Rinki standing full/three-quarter height (`x ≈ 20%–75%`, `y ≈ 20%–100%`) inside the luxury sample flat. **Key continuity upgrade: sunglasses are pushed up ON TOP of her head**, giving **full direct eye contact** and warm confident expression! Walks gently forward 1–2 steps from `04.50s–07.42s` with open welcoming palms (`03.75s–06.75s`).
  - **Camera Movement:** Smooth gentle push-in (`04.50s–07.42s`).
  - **Setting & Lighting:** Floor-to-ceiling sheer beige drapery (`left`), warm oak wood accent wall with white sculpted 3D magnolia-flower reliefs + warm LED cove arch (`right`), accent armchair (`bottom-left`) and cream sofa with small black `"PLEASE DON'T SIT"` cards (`bottom-right`). Warm, flattering indoor lighting.
  - **Negative Space & 9:16 Suitability:** Native 9:16 — **one of the strongest talking-head clips in the entire shoot**. Generous clean ceiling/curtain space above head (`y ≈ 0%–22%`) and along the left curtain column (`x ≈ 0%–32%, y ≈ 5%–55%`) for floating architectural callouts / 3D text behind her silhouette.

---

### 6. `video_20260827_114857.mp4`
- **File Path:** `./assets/video_20260827_114857.mp4` (`75.84 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114857_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114857_contact.png) · [Transcript JSON (EN)](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114857_transcript.json)
- **Technical Specs:** `20.599s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.00 fps` | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Noise Profile:**
  - `volumedetect`: Mean `-24.0 dB` (lower due to 7s silence), Max `-2.0 dB`
  - `ebur128`: Integrated `-18.4 LUFS`, LRA `6.9 LU`, True Peak `-2.0 dBFS`
  - Very clean `-62` to `-67 dBFS` gated noise floor during pauses (`silencedetect -35dB`: `1.59–2.89s`, `4.51–5.27s`, `6.46–11.16s`, `11.80–13.84s`, `17.18–17.61s`, `19.29–20.59s`).
- **Verbatim Transcript & Delivery Windows:**
  - *Transcript (`--language en`, saved to `video_20260827_114857_transcript.json`; confirmed identical to `--language hi` phonetic output):*
    - **Take 1 (`0.05s – 6.45s`):** **"Luxury means space `[0.05–1.55s]`, luxury means privacy `[2.84–4.50s]`, luxury means peace `[5.27–6.45s]`."**
    - **Pause + False Start (`6.46s – 13.84s`):** `4.70s` dead silence (`6.46–11.16s`), single aborted word `"luxury"` (`11.16–11.74s`), `2.05s` dead silence (`11.80–13.84s`).
    - **Take 2 (`13.84s – 19.30s`):** **"Luxury means space `[13.84–15.72s]`, luxury means peace `[15.72–17.15s]`, luxury means privacy `[17.60–19.30s]`."** *(Swapped order: peace -> privacy.)*
  - **Fumbles / Stumbles / Cleanest Window:** Aborted false start at `11.16–11.74s` between takes. **Take 1 (`0.00s – 6.45s`)** has crisp, spacious `0.75–1.30s` rhythmic pauses ideal for 3 kinetic title hits (`SPACE` / `PRIVACY` / `PEACE`); **Take 2 (`13.84s – 19.30s`)** is tighter (`5.45s` continuous).
- **Visual Breakdown (from `video_20260827_114857_contact.png`):**
  - **Shot Progression:**
    - `00.00s – 02.10s`: Rinki (sunglasses on head, open hands) stands in warm wood-lined foyer speaking `"Luxury means space"`, camera pans smoothly right past her (`02.00s` she exits left edge — **great seamless cut/reveal transition!**).
    - `03.00s – 06.00s`: Reveals **Living Lounge 1** — curved taupe sectional sofa, sculpted 3D wave wall with 4 circular gold/bronze textured wall art pieces, black marble round coffee table, coffered wood-grid ceiling with glass-globe sputnik chandelier.
    - `07.00s – 08.00s`: Passes **vertical wood-slat divider** with striped ceramic vase + dried florals.
    - `09.00s – 14.00s`: Reveals **Living Lounge 2** — crystal ring LED chandelier, tall sheer curtains, twin armchairs, and the backlit **3D white magnolia floral relief wall** (`11.00s–13.00s`), then smoothly pans back left (`14.00s–20.45s`) across the slat divider to Living Lounge 1 & foyer.
  - **Negative Space & 9:16 Suitability:** Native 9:16. **Premier interior B-roll clip!** Ultra-smooth walkthrough pan (`02.50s–20.45s` pure interior, or full `00.00s–13.50s` with Rinki walk-past reveal).

---

### 7. `video_20260827_114957.mp4`
- **File Path:** `./assets/video_20260827_114957.mp4` (`43.45 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114957_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114957_contact.png) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_114957_transcript.json)
- **Technical Specs:** `11.797s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.00 fps` | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Noise Profile:**
  - `volumedetect`: Mean `-23.6 dB`, Max `-3.9 dB`
  - `ebur128`: Integrated `-17.9 LUFS`, LRA `7.9 LU`, True Peak `-3.9 dBFS`
  - Clean `-60` to `-69 dBFS` gated noise floor (`silencedetect -35dB`: `2.16–2.71s`, `4.47–5.10s`, `6.98–11.80s`). Needs ~`+2 to +4 dB` gain match against `-13.5` to `-16 LUFS` talking-head clips.
- **Verbatim Transcript & Delivery Windows:**
  - *Raw `hyperframes transcribe --model small` (auto `en` — misheard `"Space"` as `"Peace"`):*
    `"Luxury means Peace. Luxury means Privacy. Luxury means Peace."`
  - *Cross-checked `--language hi` phonetic decode (PROVES `"Space"`):*
    `लग्ज्री में स्पेश, लग्ज्री में स्प्रावेसी, लग्ज्री में स्पीश.`
  - *Verified Spoken Verbatim:*
    **"Luxury means space `[0.21–2.16s]`, luxury means privacy `[2.70–4.47s]`, luxury means peace `[5.10–6.65s]`."**
  - **Silence Tail:** `6.70s – 11.80s` (`5.1s` pure `-60` to `-66 dBFS` silence while camera finishes panning past mandir to hallway).
  - **Fumbles / Stumbles / Cleanest Window:** Zero stumbles; cleanest single-take VO recording of this tagline (`0.15s – 6.80s`).
- **Visual Breakdown (from `video_20260827_114957_contact.png`):**
  - **Shot Progression (Pure Interior B-Roll Pan — no on-camera talent):**
    - `00.00s – 03.00s`: Marble-clad bar/console wall with backlit cove, two cream-and-walnut bar stools, console table.
    - `04.00s – 07.00s`: Pan across **rectangular crystal chandelier & 6-seater black marble dining table** (fully set with plates/glasses) revealing a **modern dark-finish modular kitchen** with warm under-cabinet LED strip lighting and blue glass pendant lights (`05.00s–07.00s`).
    - `08.00s – 09.00s`: Passes warm oak wood wall into a **backlit circular gold mandir/pooja niche** with white marble idols (`09.00s`).
    - `10.00s – 11.65s`: Finishes looking down bright marble-floored corridor into a secondary bedroom/living room with sheer drapes.
  - **9:16 Suitability:** Native 9:16. Full `00.00s – 11.75s` is crisp, steady luxury interior B-roll (great paired with `114857`!).

---

### 8. `video_20260827_122036.mp4` — **PURE B-ROLL (NO SPEECH)**
- **File Path:** `./assets/video_20260827_122036.mp4` (`56.40 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_122036_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_122036_contact.png) · [Transcript JSON (Silence Hallucination)](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_122036_transcript.json)
- **Technical Specs:** `15.332s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.00 fps` | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Speech Check:**
  - `volumedetect`: Mean `-29.5 dB`, Max `-8.5 dB` | `ebur128`: `-26.6 LUFS`, LRA `2.5 LU`
  - Steady `-27` to `-33 dBFS` ambient sales-gallery hum/chatter across all 15.3s. **NO foreground speech.** *(Whisper `small` auto detected `jw` and emitted Tibetan brackets `༼༼༼...`; `--language en` emitted YouTube silence hallucination `"Thank you for watching! Please subscribe and like!"`.)* **Action: MUTE audio track completely.**
- **Visual Breakdown (from `video_20260827_122036_contact.png`):**
  - **Camera & Subject:** High-angle architectural scale-model B-roll (no talent).
    - `00.00s – 07.00s`: Framing the **blue lagoon swimming pool, lazy river curves, landscaped palms, and curved white clubhouse/retail podium roof** at bottom. Faint vertical glass-panel seam lines run down frame.
    - **`07.00s – 15.00s`: Smooth zoom-out / tilt-up reveal** expanding to show the **full height of the twin high-rise residential towers, podium terrace, illuminated retail frontage, and tree-lined front road with miniature cars**. Subtle ceiling chandelier reflection in upper `20%` (`08.00s–15.00s`), **zero people reflected**.
  - **9:16 Suitability:** Native 9:16. Ideal B-roll for the `"aquatic theme / resort-style amenities / tall towers"` VO beats (especially speed-ramped or trimmed `07.00s–15.00s` for a dramatic scale reveal!).

---

### 9. `video_20260827_122116.mp4` — **PURE B-ROLL (NO SPEECH)**
- **File Path:** `./assets/video_20260827_122116.mp4` (`38.66 MB`)
- **Supporting Files:** [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_122116_audio.mp3) · [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_122116_contact.png) · [Transcript JSON (Silence Hallucination)](file://~/Downloads/mohali%20nm%20vid/research/stills_part1/video_20260827_122116_transcript.json)
- **Technical Specs:** `10.433s` | `2160×3840` (coded `3840×2160`, rot `-90°`) | `30.00 fps` | HEVC `yuv420p` (`bt709`) | AAC `48kHz stereo 256kbps`
- **Audio Quality & Speech Check:**
  - `volumedetect`: Mean `-28.7 dB`, Max `-8.7 dB` | `ebur128`: `-25.3 LUFS`, LRA `3.0 LU`
  - Steady `-25` to `-34 dBFS` distant gallery ambient noise (`silencedetect` 0 triggers). **NO foreground speech.** *(Whisper `small` auto emitted Devanagari noise gibberish `"और लिए आंगा प्शाँष्याश..."`; `--language en` emitted `"Thank you."`)* **Action: MUTE audio track completely.**
- **Visual Breakdown (from `video_20260827_122116_contact.png`):**
  - **Camera & Subject:** Clean overhead-angled scale-model B-roll (`00.00s–10.28s`, slow gentle zoom-in `06.00s–10.28s`).
  - **Setting & Framing:** Symmetrical view of the **signature winged/arched white grand Entry/Exit Gate portal** (`ENTRY/EXIT GATE` + `ARRIVAL PLAZA`) spanning the black asphalt arrival road, opening down a **lush palm-lined central boulevard with warm amber pathway lights** flanked by residential towers. Very clean glass with virtually zero distracting reflections!
  - **Negative Space & 9:16 Suitability:** Native 9:16. Dark asphalt/green model base occupies bottom `30%`, ideal for bold lower-third location badge or `"GRAND ARRIVAL PLAZA"` callout; pairs cleanly with `114640`'s `"grand entrances"` line!

---

## Editorial Synthesis & Assembly Notes (Part 1)

1. **Sunglasses Continuity Watch:** In clips `111035` (sofa) and `111824` (scale model), Rinki wears dark sunglasses **over her eyes**; in `114640` and `114857` (sample flat), sunglasses rest **on top of her head**, giving warm direct eye contact. If opening with Part 2's exterior `112804` (sunglasses on) -> `111824` (Sector 88, sunglasses on) -> `114640` (sample flat, sunglasses up on head!), the progression tells a natural **"outside arrival -> scale model overview -> stepping inside the luxury flat (sunglasses off)"** visual story!
2. **Audio Normalization Needed:** Talking-head clips in Part 1 sit around `-16.0` to `-18.4 LUFS` (and `114957` at `-17.9 LUFS`), whereas Part 2 outdoor clips sit around `-13.4` to `-16.2 LUFS`. Apply `highpass=f=85`, light `afftdn` on gallery clips (`111035`, `111824`, `113902`), and loudness matching (`~ -14 LUFS` mastered mix) across cuts; **mute** `122036` and `122116` completely.
3. **Foreground Segmentation / 3D Text Behind Speaker:**
   - **`111824` (`0.35–9.65s`):** Top `28%` + upper-left behind Rinki's head/shoulders are open for giant `SECTOR 88 • MOHALI` typography behind her cutout, and segmentation cleanly solves the far-left bystander (`0.0–3.0s`).
   - **`114640` (`0.50–7.45s`):** Clean curtain/ceiling negative space at top/left for giant 3D text behind her as she steps forward (`04.5–07.4s`).
   - **`111035` (`1.70–7.80s`):** Upper third above sofa (`y ≈ 0%–28%`) + left palm window provide an clean alternative Hinglish hook (`"Luxury sirf ghar mein nahi hoti..."`).
