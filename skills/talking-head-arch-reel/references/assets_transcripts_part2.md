# Raw Footage Inspection & Transcription Report — Part 2 (8 Clips)

**Scope:** Second batch of 8 raw 4K vertical `.mp4` clips in `./assets/`.  
**Deliverables generated in `./research/stills_part2/`:**
- Extracted MP3 audio (`*_audio.mp3`) for all 8 clips
- Word-level ASR transcript JSON (`*_transcript.json`, `npx hyperframes transcribe --json --model small`) for all 8 clips
- Timestamped portrait contact sheets (`*_contact.png`) inspected visually via `read_file`

---

## Executive Summary & Technical Overview

| # | Clip | Role / Content | Dur | Res (Display) | Avg FPS | Audio LUFS / Peak / Noise Floor (`p10`) | Usability Verdict |
|---|---|---|---:|---|---:|---|---|
| 1 | `video_20260827_122139.mp4` | Miniature architectural scale model B-roll (glass enclosure) | 23.10s | `2160x3840` (`rotation=-90`) | 30.005 | `-24.1 LUFS` / `-6.4 dBFS` / `-32.2 dB` (no speech) | **USE (B-Roll)** — best `00.0–04.0s` & `16.8–23.1s` (middle `05–15s` has glass glare) |
| 2 | `video_20260827_122726.mp4` | Talking head: Hinglish opener + `3+1, 4+1, 5+1 BHK` unit configs | 10.88s | `2160x3840` (`rotation=-90`) | 30.058 | `-13.8 LUFS` / `-1.9 dBFS` / `-33.0 dB` | **USE (Take 1)** — full brand+unit pitch; trim `00.00–00.20s` or `10.00–10.88s` tail |
| 3 | `video_20260827_122826.mp4` | Talking head: tighter pickup take `3+1, 4+1, 5+1 ultra luxury` | 7.15s | `2160x3840` (`rotation=-90`) | 30.058 | `-15.7 LUFS` / `-2.0 dBFS` / `-45.3 dB` | **USE (Alternate / Tighter Take 2)** — cleaner audio floor (`-45.3 dB`) & `"ultra luxury"` |
| 4 | `video_20260827_123047.mp4` | Talking head CTA in front of `NOBLE VENTURES / AMANTRA` wall | 7.23s | `2160x3840` (`rotation=-90`) | 30.002 | `-14.6 LUFS` / `-1.9 dBFS` / `-39.6 dB` | **USE (CTA)** — clean delivery `0.85–6.55s` (note different project name `AMANTRA` on wall behind her) |
| 5 | `video_20260827_124108.mp4` | Talking head walking: connectivity pitch (Take 1 — **OBSTRUCTED**) | 15.17s | `2160x3840` (`rotation=-90`) | 29.996 | `-16.6 LUFS` / `-2.0 dBFS` / `-41.8 dB` | **REJECT (Retake exists)** — operator finger covers bottom ~45% of lens `05.4–08.7s` & `15.0s`, plus `2.3s` stall `6.4–8.7s` |
| 6 | `video_20260827_124320.mp4` | Talking head walking: connectivity pitch (Take 2 — **CLEAN**) | 15.20s | `2160x3840` (`rotation=-90`) | 30.002 | `-16.2 LUFS` / `-1.9 dBFS` / `-39.2 dB` | **USE (Preferred Connectivity Take)** — zero lens obstruction, clean walking framing `0.65–14.35s` |
| 7 | `drive-.../video_20260827_112804.mp4` | Talking head: English brand intro (`Welcome to Noble Magnolia...`) | 9.89s | `2160x3840` (`rotation=-90`) | 29.942 | `-13.4 LUFS` / `-1.9 dBFS` / `-44.2 dB` | **USE (English Opener)** — crisp audio (`-44.2 dB` noise floor), clean delivery `0.40–8.60s` |
| 8 | `drive-.../video_20260827_113233.mp4` | Talking head beside indoor tower model (`thoughtfully planned luxury living`) | 6.80s | `2160x3840` (`rotation=-90`) | 30.000 | `-17.5 LUFS` / `-4.0 dBFS` / `-38.9 dB` | **USE (Strong Hook/Philosophy)** — clean delivery `0.85–6.25s`, rich indoor glass/chandeliers backdrop |

### Key Cross-Clip Observations
1. **Native 9:16 4K Portrait:** Every file is encoded as `3840x2160` HEVC (`~30 Mbps`, `AAC 48 kHz stereo 256 kbps`, ~`30 fps` slight VFR `29.942–30.058 fps`) with display-matrix `rotation=-90`, meaning **effective display resolution is `2160x3840` (9:16 vertical)** — zero horizontal-to-vertical crop loss.
2. **Code-Switching Hinglish ASR Note:** `npx hyperframes transcribe --model small` (auto-detect) tagged 5 clips as `hi` (emitting Devanagari phonetic spellings of English words, e.g., `"प्रीम्रिम प्लान रेजिदेंसे"` for `"premium planned residences"`), 2 clips as `en` (`112804`, `124320`), and 1 non-speech ambient clip (`122139`) as `jw` (producing a classic Whisper silence hallucination). For `-l en` tests, Whisper paraphrased Hindi clauses into English (shifting onset timestamps). Below, **both** the exact raw JSON transcript and verified Hinglish/English reading are documented alongside objective `ffmpeg` 100 ms RMS energy / `silencedetect` timing.
3. **Speaker & Wardrobe Continuity:** All 7 talking-head clips feature the same presenter (**Rinki Wadhwa**, stated in `123047`), wearing the same blush/light-pink embroidered V-neck collared blouse, black wide-leg trousers with front ankle slits, black flats, oversized tinted square sunglasses, gold drop earrings, watch/bangles, and a black wireless clip-on lavalier mic centered on the blouse placket.
4. **Signage Spelling Note:** The physical site signage in `122726`, `122826`, and `112804` clearly reads **`NOBLE MAGNOLLIA`** (double `L`), matching the website domain `thenoblemagnollia.com`.

---

## Per-Clip Detailed Breakdown

---

### 1. `video_20260827_122139.mp4` (Scale Model Diorama B-Roll)

- **Source:** `./assets/video_20260827_122139.mp4`
- **Artifacts:** [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122139_contact.png) · [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122139_audio.mp3) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122139_transcript.json)
- **Media Specs:** `23.096s` · `3840x2160` (`rotation=-90` -> `2160x3840`, 9:16) · `r_frame_rate=30/1`, `avg_frame_rate=30.005 fps` · HEVC `30.11 Mbps` · `85.24 MB` · AAC `48 kHz` stereo `256 kbps`
- **Audio Quality:**
  - `volumedetect`: `mean_volume: -27.3 dB`, `max_volume: -6.4 dB`
  - `ebur128`: Integrated `-24.1 LUFS`, `LRA: 5.7 LU`, True Peak `-6.4 dBFS`
  - 100 ms RMS percentiles: `p10 = -32.2 dB`, `p50 = -30.0 dB`, `p90 = -26.8 dB`
  - **Assessment:** **No intelligible speech** — continuous low-level indoor gallery room tone (~`-30 dB`) with a brief handling/ambient bump around `1.1–2.1s`. Safe to mute (`-an`) and layer music/SFX + voiceover underneath.
- **Verbatim Transcript & Noise Analysis:**
  - Raw `small` JSON (`detectedLanguage: "jw"`, `0.29–6.20s`): *"Thank you for watching this video. Please subscribe to my channel if you are new here."* — **Whisper hallucination on quiet ambient room tone** (not spoken in clip).
  - Quiet spans (`< -25 dB`): `0.0–0.3s`, `0.4–1.1s`, `2.1–6.0s`, `6.1–6.9s`, `7.0–7.3s`, `7.4–20.1s`, `20.2–23.1s`.
- **Visual Breakdown (`video_20260827_122139_contact.png`, 16 tiles `00.15s–22.95s`):**
  - **Subject / Architecture:** Illuminated miniature architectural scale model inside a glass-walled sales gallery display case:
    - `00.15s–03.19s`: Towers on the left & background, sculptural cantilevered curved off-white entrance canopy with circular spoked skylight over miniature palm trees, warm retail/lobby glow, manicured green hedge along the foreground base, gray gallery table rim at very bottom edge.
    - `04.71s–16.87s`: Smooth rightward arc/pan gliding past the sweeping curved podium roof terrace and circular canopy. Notice **visible glass reflections** (overhead chandelier/windows across top 20%, and faint circular phone/operator reflection in upper-middle frame `04.71s–15.35s`).
    - `18.39s–22.95s`: Camera pans further right and tilts slightly upward across the central elevated landscaped podium courtyard: curved white retaining walls, turquoise swimming pool with water-jet fountain, tensile shade cabanas, meandering blue water feature, green sports/tennis courts on the right (`21.43s–22.95s`), warm miniature pathway bollards, and surrounding residential towers.
  - **Camera Movement:** Handheld/gimbal slow continuous arc-pan from left to right; smooth, no abrupt jerks.
  - **Lighting:** Warm miniature model LEDs contrasted against warm-neutral sales-lounge overhead lighting.
  - **Negative Space & Overlay Zones:** Top `~18%` shows background sales-lounge glass/ceiling (suitable for floating subtle label pills, though chandelier reflections sit there); bottom `~12%` shows solid green lawn/table lip (clean anchor zone for lower-third badges).
  - **9:16 Suitability & Best Windows:** Native 9:16 portrait. **Cleanest visual windows:** `00.15s–03.50s` (entrance canopy & towers, minimal glare) and `16.80s–23.00s` (podium pool/amenities reveal, bright & minimal glare). Avoid `05.0s–15.5s` if phone/ring reflection on glass is distracting, or crop/grade slightly darker.

---

### 2. `video_20260827_122726.mp4` (Unit Configurations — Take 1)

- **Source:** `./assets/video_20260827_122726.mp4`
- **Artifacts:** [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122726_contact.png) · [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122726_audio.mp3) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122726_transcript.json)
- **Media Specs:** `10.879s` · `3840x2160` (`rotation=-90` -> `2160x3840`, 9:16) · `r_frame_rate=30/1`, `avg_frame_rate=30.058 fps` · HEVC `30.07 Mbps` · `40.11 MB` · AAC `48 kHz` stereo `256 kbps`
- **Audio Quality:**
  - `volumedetect`: `mean_volume: -17.3 dB`, `max_volume: -1.9 dB`
  - `ebur128`: Integrated `-13.8 LUFS`, `LRA: 1.8 LU`, True Peak `-1.9 dBFS`
  - 100 ms RMS percentiles: `p10 = -33.0 dB`, `p50 = -19.6 dB`, `p90 = -12.4 dB` (~`20.6 dB` SNR speech-to-noise floor)
  - **Assessment:** Loud, clear wireless lavalier dialogue outdoors; elevated ambient outdoor breeze/road floor (`-33 dB`, no `< -28 dB` silence at all, only one `-23 dB` dip at `2.61–3.10s`). Recommend mild `highpass=f=85` + light de-noise (`afftdn`).
- **Verbatim Transcript (`detectedLanguage: "hi"`, 22 words):**
  - Raw Whisper (`small`): `तो नोबल मेगनोल्या बाय नोबल वेंच्याज जाहा मिलेंगे आपको त्री प्लस वान, फो प्लस वान, फाइ प्लस वान भीज्के प्रीम्म लक्ष्री रेजिडेन्चेज.`
  - Verified Hinglish transcription: **"Toh Noble Magnolia by Noble Ventures, jahan milenge aapko 3+1, 4+1, 5+1 BHK premium luxury residences."**
  - Word timestamps:
    - `0.05–0.21` तो (*Toh*) | `0.23–0.63` नोबल (*Noble*) | `0.63–1.18` मेगनोल्या (*Magnolia*) | `1.19–1.43` बाय (*by*) | `1.46–1.83` नोबल (*Noble*) | `1.87–2.59` वेंच्याज (*Ventures*)
    - `2.59–2.91` जाहा (*jahan*, note actual pause `2.50–3.10s`) | `2.91–3.37` मिलेंगे (*milenge*) | `3.37–3.79` आपको (*aapko*)
    - `3.79–4.70` त्री प्लस वान (*3+1*) | `4.84–5.67` फो प्लस वान (*4+1*) | `5.67–6.61` फाइ प्लस वान (*5+1*) | `6.61–7.13` भीज्के (*BHK*)
    - `7.13–7.57` प्रीम्म (*premium*) | `7.59–8.16` लक्ष्री (*luxury*) | `8.16–10.00` रेजिडेन्चेज (*residences*; energy ends ~`9.9–10.0s`)
- **Fumbles, Pauses & Cleanest Window:**
  - **No stumbles or repeated takes**; minor emphatic clause pauses (`< -25 dB` RMS) at `2.50–3.10s` (`0.60s` breath pause after *"Noble Ventures"*), `5.00–5.40s` (`0.40s` slight beat between *"4+1"* and *"5+1"*), `7.80–8.30s` (`0.50s` dip before *"residences"*), and `10.00–10.88s` (`0.88s` clean tail).
  - **Cleanest delivery window:** `0.15s–10.10s` (or `2.95s–10.10s` if cutting right at *"jahan milenge..."*).
- **Visual Breakdown (`video_20260827_122726_contact.png`, 12 tiles `00.15s–10.73s`):**
  - **Subject & Framing:** Full-body shot centered horizontally (`x ~ 35–65%`) walking steadily forward toward camera along a sandy dirt path (`00.15s` hands slightly open, `01.11s–03.04s` hands clasped, `04.00s–05.92s` expressive open-hand gestures as she enumerates `3+1, 4+1, 5+1`, `06.88s–07.84s` clasped, `08.81s–09.77s` open hands for *"premium luxury residences"*, `10.73s` closing smile hands clasped).
  - **Camera Movement:** Smooth backward-tracking walk-and-talk (`00.15s–04.00s` pulls back slightly to reveal full signage above her, steady spacing `04.00s–10.73s`).
  - **Background Setting:** Dark charcoal vertical metal louver fence/wall bearing raised white 3D sign **`NOBLE MAGNOLLIA`** + stylized lotus/magnolia petal icon, flanked by green shrubs, trees, and a vertical printed poster strip on far left edge (`04.00s–10.73s`).
  - **Lighting:** Soft bright outdoor daylight; slightly warm-bright highlights on her blush blouse, crisp face/sign separation.
  - **Negative Space & 9:16 Suitability:** Native 9:16. Notice in `00.15s–03.04s` her head overlaps the bottom of `MAGNOLLIA`; from `04.00s–10.73s` she sits lower in frame so the full `NOBLE MAGNOLLIA` sign is unobstructed above her head (`y ~ 12–28%`). Bottom `30%` (`y ~ 70–100%`) is clean sandy path — ideal for kinetic captions and `3+1 / 4+1 / 5+1 BHK` pop-out cards. Lateral space left/right of her torso (`~30%` each side) supports 3D callouts or background giant text behind foreground segmentation.

---

### 3. `video_20260827_122826.mp4` (Unit Configurations — Tighter Pickup Take 2)

- **Source:** `./assets/video_20260827_122826.mp4`
- **Artifacts:** [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122826_contact.png) · [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122826_audio.mp3) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_122826_transcript.json)
- **Media Specs:** `7.153s` · `3840x2160` (`rotation=-90` -> `2160x3840`, 9:16) · `r_frame_rate=30/1`, `avg_frame_rate=30.058 fps` · HEVC `30.56 Mbps` · `26.79 MB` · AAC `48 kHz` stereo `256 kbps`
- **Audio Quality:**
  - `volumedetect`: `mean_volume: -19.4 dB`, `max_volume: -2.1 dB`
  - `ebur128`: Integrated `-15.7 LUFS`, `LRA: 1.4 LU`, True Peak `-2.0 dBFS`
  - 100 ms RMS percentiles: `p10 = -45.3 dB`, `p50 = -24.1 dB`, `p90 = -15.0 dB` (`~30.3 dB` SNR — **much cleaner outdoor noise floor than `122726`!**)
- **Verbatim Transcript (`detectedLanguage: "hi"`, 15 words):**
  - Raw Whisper (`small`): `जाहा मिलेंगे आपको 3 प्लुस वान, 4 प्लुस वान, 5 प्लुस वान, आल्ट्रा लक्च्री रेजिदेन्सें।`
  - Verified Hinglish transcription: **"Jahan milenge aapko 3+1, 4+1, 5+1 ultra luxury residences."** *(Drops "Toh Noble Magnolia by Noble Ventures" opener and "BHK", and upgrades "premium" to "ultra luxury".)*
  - Word timestamps (note silence at `0.00–0.42s` means *"Jahan"* actually enters around `~0.40s` while Whisper starts at `0.05s`):
    - `0.05–0.49` जाहा (*Jahan* — audio onset `~0.40s`) | `0.49–1.22` मिलेंगे (*milenge*) | `1.22–2.00` आपको (*aapko*)
    - `2.00–3.88` `3` प्लुस वान (*3+1*) | `3.91–4.26` `4` प्लुस वान (*4+1*) | `4.26–4.66` `5` प्लुस वान (*5+1*)
    - `4.71–5.23` आल्ट्रा (*ultra*) | `5.23–5.80` लक्च्री (*luxury*) | `5.80–7.03` रेजिदेन्सें (*residences*; energy finishes `~6.2–6.4s`)
- **Fumbles, Pauses & Cleanest Window:**
  - Zero stumbles; short natural rhythmic pauses (`< -25 dB` RMS) at `0.00–0.42s` (`0.42s` clean lead-in), `3.30–3.60s` (`0.30s` breath), `4.38–4.84s` (`0.46s` pause right before *"ultra luxury residences"*), and `6.20–7.15s` (`0.95s` clean tail).
  - **Cleanest delivery window:** `0.35s–6.55s` (super punchy `6.2s` cut!).
- **Visual Breakdown (`video_20260827_122826_contact.png`, 12 tiles `00.15s–07.00s`):**
  - **Subject & Framing:** Same outfit & location as `122726`, positioned slightly **right of center** (`x ~ 42–68%`) in a slightly tighter 3/4-to-full shot (`00.15s` ankles near bottom edge) that smoothly steps/tracks back into full-body (`01.40s–07.00s`). Minimal hand motion (brief open gesture at `00.77s`, clasped `01.40s–07.00s`).
  - **Camera Movement:** Subtle push-back from `00.15s` to `02.02s`, then nearly static/steady.
  - **Background Setting:** Same `NOBLE MAGNOLLIA` charcoal louver sign; overhanging green tree branches fill top-left (`0–28%` height, `0–50%` width), left vertical hoarding poster visible behind tree. Because she stands slightly further right/lower, `NOBLE MAGNOLLIA` is mostly legible above her head (`01.40s–06.38s`).
  - **Negative Space & 9:16 Suitability:** Native 9:16. Better background separation around her head than `122726`, great left-side grass/poster space (`x ~ 0–38%`) for staggered `3+1` / `4+1` / `5+1` floating UI pills, and clean sandy ground at bottom `22%` for captions. Pair with `112804` (English opener) or use as the unit-config beat!

---

### 4. `video_20260827_123047.mp4` (Closing CTA — `NOBLE VENTURES / AMANTRA` Wall)

- **Source:** `./assets/video_20260827_123047.mp4`
- **Artifacts:** [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_123047_contact.png) · [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_123047_audio.mp3) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_123047_transcript.json)
- **Media Specs:** `7.233s` · `3840x2160` (`rotation=-90` -> `2160x3840`, 9:16) · `r_frame_rate=30/1`, `avg_frame_rate=30.002 fps` · HEVC `30.28 Mbps` · `26.84 MB` · AAC `48 kHz` stereo `256 kbps`
- **Audio Quality:**
  - `volumedetect`: `mean_volume: -18.5 dB`, `max_volume: -1.9 dB`
  - `ebur128`: Integrated `-14.6 LUFS`, `LRA: 3.4 LU`, True Peak `-1.9 dBFS`
  - 100 ms RMS percentiles: `p10 = -39.6 dB`, `p50 = -21.5 dB`, `p90 = -14.7 dB` (`~24.9 dB` SNR)
  - **Assessment:** Crisp, forward voice; clean outdoor noise floor (`-39.6 dB`), subtle wind/street ambience.
- **Verbatim Transcript (`detectedLanguage: "hi"`, 20 words):**
  - Raw Whisper (`small`): `और अगर अप इसकी और पुदर दिटेएस जान न चाते हैं यूगन खनेक्त फिद मी रिंकी वाद्वा और गिवन नमबाग.`
  - Verified Hinglish transcription: **"Aur agar aap iski aur further details jaanna chahte hain, you can connect with me, Rinki Wadhwa, on given number."**
  - Cross-checked `-l en`: *"And if you want to know more details of this, you can connect with me Rinky Wadhwa on given number."* (Note speaker's name is **Rinki/Rinky Wadhwa**.)
  - Word timestamps (audio energy shows speech starts after `0.87s` lead-in, and ends at `~6.50s`):
    - `0.05–0.85` और अगर अप (*Aur agar aap*, onset actually `~0.87s`) | `0.89–2.45` इसकी और पुदर दिटेएस (*iski aur further details*) | `2.45–3.30` जान न चाते हैं (*jaanna chahte hain*)
    - `3.33–4.64` यूगन खनेक्त फिद मी (*you can connect with me*) | `4.64–5.60` रिंकी वाद्वा (*Rinki Wadhwa*)
    - Pause `5.45–5.99s` (`0.54s` breath) | `5.60–6.99` और गिवन नमबाग (*on given number*, ends `~6.50s`)
- **Fumbles, Pauses & Cleanest Window:**
  - **Clean delivery, zero stumbles.** Natural `0.87s` pre-speech silence (`0.00–0.87s`), slight `0.54s` breath before *"on given number"* (`5.45–5.99s`), and `0.73s` clean tail (`6.50–7.23s`).
  - **Cleanest delivery window:** `0.82s–6.60s`.
- **Visual Breakdown (`video_20260827_123047_contact.png`, 12 tiles `00.15s–07.08s`):**
  - **Subject & Framing:** Static full-body shot, presenter centered (`x ~ 32–68%`) standing on a paved/tiled curb in front of a textured gray marble feature wall. Closed smile (`00.15s`), animated conversational hand gestures (`00.78s`, `03.93s–06.45s`), closing clasped-hands smile (`07.08s`).
  - **Camera Movement:** Locked/static handheld (tiny natural micro-sway, virtually stationary).
  - **Background Setting — IMPORTANT EDITORIAL NOTE:** Raised 3D white letters on the gray veined stone wall read **`NOBLE VENTURES`** (flanked by two mustard-gold vertical accent stripes) and **`A M A N T R A`** at torso level (`A N ... RA` visible on either side of her waist), topped with pink/green bougainvillea vines. A blue-and-white HDFC teardrop flag peeks in on the middle-right edge showing partial phone digits `92892...`. Because **Amantra** is a *different* Noble Ventures project name printed right behind her, if used for the **Noble Magnolia** reel CTA, either apply foreground segmentation + custom Noble Magnolia 3D backdrop / blur / tight lower-third card, OR crop/replace background!
  - **Lighting:** Soft even outdoor shade/overcast daylight, natural skin tones, no harsh shadows.
  - **Negative Space & 9:16 Suitability:** Native 9:16. Plenty of negative space on bottom tiled walkway (`y ~ 72–100%`) for a bold animated phone-number CTA card + Rinki Wadhwa name badge!

---

### 5. `video_20260827_124108.mp4` (Connectivity Walking Pitch — Take 1 — **REJECT / OBSTRUCTED**)

- **Source:** `./assets/video_20260827_124108.mp4`
- **Artifacts:** [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_124108_contact.png) · [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_124108_audio.mp3) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_124108_transcript.json)
- **Media Specs:** `15.169s` · `3840x2160` (`rotation=-90` -> `2160x3840`, 9:16) · `r_frame_rate=30/1`, `avg_frame_rate=29.996 fps` · HEVC `30.16 Mbps` · `56.08 MB` · AAC `48 kHz` stereo `256 kbps`
- **Audio Quality:**
  - `volumedetect`: `mean_volume: -20.9 dB`, `max_volume: -2.0 dB`
  - `ebur128`: Integrated `-16.6 LUFS`, `LRA: 4.9 LU`, True Peak `-2.0 dBFS`
  - 100 ms RMS percentiles: `p10 = -41.8 dB`, `p50 = -25.3 dB`, `p90 = -16.3 dB`
  - **Assessment:** Clean lavalier voice, noticeably windier/noisier than `124320` during pauses (`Noise floor dB: -36.7 dB` in `astats`).
- **Verbatim Transcript (`detectedLanguage: "hi"`, 24 words):**
  - Raw Whisper (`small`): `With excellent connectivity to Chandigarh International Airport, IT City, Educational Institutes, Health Care Facilities and major road networks, सब कुछ आपके फिंगर टिपस पे.`
  - Verified Hinglish transcription: **"With excellent connectivity to Chandigarh International Airport, IT City, educational institutes, healthcare facilities, and major road networks, sab kuch aapke fingertips pe."**
  - Word timestamps:
    - `0.07–3.88` *With excellent connectivity to Chandigarh International Airport,*
    - `3.90–4.80` *IT City,* (followed by `0.49s` pause `4.64–5.13s`)
    - `5.13–7.00` *Educational Institutes,*
    - **`6.60–8.74` -> `2.15s` MAJOR HESITATION / STALL** (`silencedetect < -23dB`: `6.597–8.745s`; `100ms RMS < -25dB`: `6.4–8.7s`, overlapping Whisper's stretched `[7.01 -> 8.49] Health Care`)
    - `8.63–9.97` *Facilities* (followed by `0.51s` pause `9.97–10.48s`)
    - `10.47–12.00` *and major road networks,* (followed by `0.38s` pause `11.89–12.27s`)
    - `12.04–15.00` *सब कुछ आपके फिंगर टिपस पे* (*sab kuch aapke fingertips pe*, followed by `0.89s` end tail `14.25–15.15s`)
- **Fumbles, Pauses & Visual Defects:**
  - **SEVERE VISUAL OBSTRUCTION:** Camera operator's finger enters bottom-left at `05.46s–06.52s`, then **covers the bottom ~40–50% of the lens completely across `07.58s–08.65s`** (while she stalls for `2.15s`), and reappears at bottom-right at `15.02s`!
  - **No usable full-sentence take** due to the `6.4–8.7s` stall + lens obstruction; **use `video_20260827_124320.mp4` instead** (clean retake of the exact same shot & line).
- **Visual Breakdown (`video_20260827_124108_contact.png`, 15 tiles `00.15s–15.02s`):**
  - Full-body walking-toward-camera shot down a wide paved asphalt road lined with blooming white plumeria/frangipani bushes on the right and an electrical transmission tower rising directly behind her (`00.15s–15.02s`). Bright sunlit sky (`top 40%`), strong ground shadow beneath her.

---

### 6. `video_20260827_124320.mp4` (Connectivity Walking Pitch — Take 2 — **PREFERRED CLEAN TAKE**)

- **Source:** `./assets/video_20260827_124320.mp4`
- **Artifacts:** [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_124320_contact.png) · [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_124320_audio.mp3) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_124320_transcript.json)
- **Media Specs:** `15.199s` · `3840x2160` (`rotation=-90` -> `2160x3840`, 9:16) · `r_frame_rate=30/1`, `avg_frame_rate=30.002 fps` · HEVC `30.14 Mbps` · `56.15 MB` · AAC `48 kHz` stereo `256 kbps`
- **Audio Quality:**
  - `volumedetect`: `mean_volume: -20.1 dB`, `max_volume: -1.9 dB`
  - `ebur128`: Integrated `-16.2 LUFS`, `LRA: 2.2 LU`, True Peak `-1.9 dBFS`
  - 100 ms RMS percentiles: `p10 = -39.2 dB`, `p50 = -23.8 dB`, `p90 = -16.1 dB` (`~23.1 dB` SNR, `Noise floor dB: -46.4 dB` — ~10 dB cleaner floor than `124108`)
- **Verbatim Transcript (`detectedLanguage: "en"`, 23 words):**
  - Raw Whisper (`small`): `With excellent connectivity to Chandigarh International Airport, IIT City, educational institutes, health care facilities and major road networks, subcurch seamlessly at your fingertips.`
  - Verified Hinglish transcription (correcting Whisper's phonetic `"IIT City"` -> **IT City** and `"subcurch"` -> **sab kuch**): **"With excellent connectivity to Chandigarh International Airport, IT City, educational institutes, healthcare facilities, and major road networks, sab kuch seamlessly at your fingertips."**
  - Word timestamps (note `0.00–0.67s` lead-in pause):
    - `0.05–0.28` *With* (`~0.67s` actual onset? Wait: `silencedetect` shows `< -28dB` `0.00–0.67s`; `"With excellent"` falls across `0.65–1.00s`), `0.94–1.71` *connectivity*, `1.82–1.89` *to*, `1.89–4.32` *Chandigarh International Airport,*
    - `4.0–4.5s` pause (`0.42s`), `4.51–5.59` *IT City,* (`"IIT City"` in raw JSON)
    - `5.30–5.73s` pause (`0.44s`), `5.73–7.30` *educational institutes,*
    - `7.38–7.97s` pause (`0.59s`), `7.30–9.00` *healthcare facilities*
    - `9.22–9.68s` pause (`0.45s`), `9.00–11.50` *and major road networks,*
    - `11.31–11.93s` pause (`0.62s`), `11.55–12.31` *sab kuch* (`"subcurch"` in raw JSON), `12.31–15.00` *seamlessly at your fingertips.*
- **Fumbles, Pauses & Cleanest Window:**
  - **Zero lens obstructions, zero stumbles!** Clean rhythmic list pauses (`0.42–0.62s` between each landmark — **ideal beat markers for sequential animated location pins/icons**!).
  - **Cleanest delivery window:** `0.65s–14.55s` (or `0.05s–14.65s` if keeping the `0.65s` walking lead-in).
- **Visual Breakdown (`video_20260827_124320_contact.png`, 15 tiles `00.15s–15.05s`):**
  - **Subject & Framing:** Full-body walking-toward-camera shot (`x ~ 35–65%`). Slight wide stance at `00.15s–01.21s`, natural rhythmic stride `02.28s–15.05s`, expressive hand gestures at `04.41s`, `06.54s`, `10.79s–11.86s`, `13.98s`. **Completely free of finger/hand lens obstructions.**
  - **Camera Movement:** Smooth backward-tracking walk-and-talk matching her pace (`00.15s–15.05s`).
  - **Background Setting:** Wide open asphalt road, bright clear blue sky with faint wispy clouds (`y ~ 0–42%`), tall metal power transmission pylon behind her left/center, green roadside shrubs and white-flowering plumeria trees on the right, distant white residential buildings peeking above greenery on the horizon.
  - **Lighting:** Bright natural late-morning daylight, crisp contrast against open asphalt and pale sky.
  - **Negative Space & 9:16 Suitability:** Native 9:16. **Exceptional negative space for motion graphics!** Huge clean sky area (`top 40%` above/around her head) and clean gray asphalt (`bottom 20%` and sides) make it effortless to stage **3D floating location badges (`Airport`, `IT City`, `Institutes`, `Healthcare`, `Road Networks`)** either in the upper sky behind her foreground-segmented silhouette or linked with leader-line callouts!

---

### 7. `drive-download-20261115T175245Z-1-001/video_20260827_112804.mp4` (English Brand Opener)

- **Source:** `./assets/drive-download-20261115T175245Z-1-001/video_20260827_112804.mp4`
- **Artifacts:** [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_112804_contact.png) · [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_112804_audio.mp3) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_112804_transcript.json)
- **Media Specs:** `9.886s` · `3840x2160` (`rotation=-90` -> `2160x3840`, 9:16) · `r_frame_rate=30/1`, `avg_frame_rate=29.942 fps` · HEVC `29.90 Mbps` · `36.25 MB` · AAC `48 kHz` stereo `256 kbps`
- **Audio Quality:**
  - `volumedetect`: `mean_volume: -17.4 dB`, `max_volume: -1.9 dB`
  - `ebur128`: Integrated `-13.4 LUFS`, `LRA: 2.3 LU`, True Peak `-1.9 dBFS`
  - 100 ms RMS percentiles: `p10 = -44.2 dB`, `p50 = -20.2 dB`, `p90 = -13.0 dB` (`~31.2 dB` SNR — **cleanest, punchiest outdoor vocal recording in the entire batch!**)
- **Verbatim Transcript (`detectedLanguage: "en"`, 13 words):**
  - Raw Whisper (`small`): `Welcome to Noble Magnolia by Noble Ventures, a benchmark with exclusive premium residencies.` *(Note `"benchmark of"` vs `"benchmark with"` and `"residences"` vs `"residencies"` — word `with` is `[5.50 -> 5.75]` and `residencies` is `[7.44 -> 8.60]`.)*
  - Word timestamps:
    - `0.40–0.72` *Welcome* | `0.80–0.98` *to* | `1.06–1.56` *Noble* | `1.56–2.31` *Magnolia*
    - Pause `2.32–2.77s` (`0.44s`)
    - `2.47–2.71` *by* | `2.76–3.28` *Noble* | `3.28–4.30` *Ventures,*
    - Pause `4.02–4.59s` (`0.58s` after *Ventures*)
    - `4.59–4.80` *a* | `4.81–5.34` *benchmark* | `5.50–5.75` *with* | Pause `5.74–6.12s` (`0.38s`) | `6.09–6.86` *exclusive* | `7.06–7.44` *premium* | `7.44–8.60` *residencies.*
- **Fumbles, Pauses & Cleanest Window:**
  - **Zero stumbles or retakes!** Very poised, deliberate phrasing with clean `0.40s` lead-in (`0.00–0.41s`), three crisp natural pauses (`2.32–2.77s`, `4.02–4.59s`, `5.74–6.12s`), and a long clean `1.59s` closing smile/hold (`8.28–9.88s`).
  - **Cleanest delivery window:** `0.35s–8.80s` (or up to `9.30s` for hold/transition).
- **Visual Breakdown (`video_20260827_112804_contact.png`, 12 tiles `00.15s–09.74s`):**
  - **Subject & Framing:** Medium-full (thighs-up to head) shot, speaker positioned slightly **right of center** (`x ~ 42–72%`), standing in front of the `NOBLE MAGNOLLIA` louver wall. Hands clasped calmly (`00.15s`, `01.89s–04.51s`, `08.86s–09.74s`), graceful bilateral open-hand emphasis (`05.38s–07.99s` on *"exclusive premium residencies"*).
  - **Camera Movement:** Very gentle slow arc/pan rightward (`00.15s–09.74s`) while keeping her tightly anchored in medium-full scale. *(Note: tiny dashed pattern in top-left of `360px` contact-sheet tiles `03.64s–09.74s` was verified via full-res crop to be downscale moiré on the crisp vertical louver bars — native 4K frame is clean.)*
  - **Background Setting:** Charcoal vertical louver wall with raised white **`NOBLE MAGNOLLIA`** + lotus icon (`y ~ 16–32%`), green manicured hedge behind waist, bright overcast sky wedge above louvers (`y ~ 0–15%`).
  - **Lighting:** Soft bright outdoor daylight, balanced exposure, clean edge separation against dark louver background.
  - **Negative Space & 9:16 Suitability:** Native 9:16. Strong **top-left & bottom-third negative space**; because she is medium-full (closer than `122726`/`122826`), her face and expressions read with high presence — **top choice for the reel's opening hook/intro beat** if opening in English, or paired with `113233`! (Note: her head slightly touches the `O/L` in `MAGNOLLIA` at `00.15s–02.76s`, then clears slightly rightward `03.64s–09.74s`.)

---

### 8. `drive-download-20261115T175245Z-1-001/video_20260827_113233.mp4` (Indoor Scale Model Hook / Philosophy)

- **Source:** `./assets/drive-download-20261115T175245Z-1-001/video_20260827_113233.mp4`
- **Artifacts:** [Contact Sheet](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_113233_contact.png) · [Audio](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_113233_audio.mp3) · [Transcript JSON](file://~/Downloads/mohali%20nm%20vid/research/stills_part2/video_20260827_113233_transcript.json)
- **Media Specs:** `6.800s` · `3840x2160` (`rotation=-90` -> `2160x3840`, 9:16) · `r_frame_rate=30/1`, `avg_frame_rate=30.000 fps` · HEVC `29.97 Mbps` · `24.98 MB` · AAC `48 kHz` stereo `256 kbps`
- **Audio Quality:**
  - `volumedetect`: `mean_volume: -21.3 dB`, `max_volume: -4.0 dB`
  - `ebur128`: Integrated `-17.5 LUFS`, `LRA: 1.2 LU`, True Peak `-4.0 dBFS`
  - 100 ms RMS percentiles: `p10 = -38.9 dB`, `p50 = -22.3 dB`, `p90 = -17.4 dB` (`~21.5 dB` SNR)
  - **Assessment:** Clean indoor lavalier voice, slightly quieter (`-17.5 LUFS` vs `-13.4 LUFS` on `112804`, needs ~`+3.5 dB` gain match in mix) with minimal indoor room reverb.
- **Verbatim Transcript (`detectedLanguage: "hi"`, 12 words):**
  - Raw Whisper (`small`): `यहे सेथ प्रीम्रिम प्लान रेजिदेंसे जी नहीं तोट्फोली प्लान लग्ज्रिन लेविंग है`
  - Verified Hinglish transcription: **"Yeh sirf premium planned residences hi nahin, thoughtfully planned luxury living hai."**
  - Cross-checked `-l en` paraphrase (timing shifted): *"This is not just a premium planned residence, but a thoughtfully planned luxuriant living."*
  - Word timestamps (note `silencedetect < -23dB` shows `0.09–0.94s` quiet lead-in, and `< -28dB` `0.20–0.60s`, so actual spoken onset of *"Yeh sirf"* is `~0.60–0.90s`, confirmed by mouth closed at `00.15s` and opening at `00.74s`!):
    - `0.05–0.72` यहे सेथ (*Yeh sirf*, audio onset `~0.60–0.90s`) | `0.72–1.49` प्रीम्रिम (*premium*) | `1.53–2.00` प्लान (*planned*) | `2.00–3.05` रेजिदेंसे (*residences*) | `3.13–3.99` जी नहीं (*hi nahin*)
    - Pause `3.73–4.23s` (`0.50s` crisp clause pause!)
    - `3.99–4.59` तोट्फोली (*thoughtfully*) | `4.59–4.88` प्लान (*planned*) | `4.88–5.47` लग्ज्रिन (*luxury*) | `5.49–5.98` लेविंग (*living*) | `5.98–6.20` है (*hai*)
- **Fumbles, Pauses & Cleanest Window:**
  - **Zero stumbles!** Crisp two-clause contrast anchored by a clean `0.50s` beat at `3.73–4.23s` (`00.15s–00.74s` mouth closed lead-in; `6.20–6.80s` closing smile).
  - **Cleanest delivery window:** `0.65s–6.35s`.
- **Visual Breakdown (`video_20260827_113233_contact.png`, 12 tiles `00.15s–06.65s`):**
  - **Subject & Framing:** Medium-full (knees-up) indoor shot, speaker centered-left (`x ~ 20–68%`) leaning/standing beside the ribbed slate-blue podium base of the glass-enclosed scale model. Closed smile (`00.15s`), expressive open-hand gestures (`01.33s–06.06s`), closing clasped smile (`06.65s`).
  - **Camera Movement:** Locked/static shot (virtually zero camera drift).
  - **Background Setting:** **Dramatic luxury indoor sales gallery**: glowing gold-lit miniature high-rise towers inside the glass vitrine directly behind her, topped by warm golden chandelier reflections across the glass (`y ~ 0–22%`), herringbone wood-look tile floor on the left (`x ~ 0–28%`), and a ribbed blue architectural plinth diagonally cutting lower-right (`x ~ 35–100%`, `y ~ 55–100%`).
  - **Lighting:** Warm luxury interior lighting — golden ambient glow from the scale model and chandeliers balanced cleanly on her face and blush blouse.
  - **Negative Space & 9:16 Suitability:** Native 9:16. Rich, moody luxury texture compared to outdoor daylight clips. Lower-right ribbed blue panel (`x ~ 45–100%`, `y ~ 65–100%`) and upper-left glass panel offer clean contrast zones for typographic accents (`THOUGHTFULLY PLANNED` / `LUXURY LIVING`), or direct cut into the `122139` scale-model B-roll flyover!
