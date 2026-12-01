# Human-Paced Voiceover, Silence-Plateau Slicing & Audio Mastering

> **Golden Rule:** Audio drives the video timeline—**never** force voiceover clips into pre-guessed visual timestamps with `ffmpeg atempo`. Speak at natural human rhythm (`~125–145 WPM`), preserve real breathing gaps, and drive `src/timeline.json` scene & visual triggers directly from actual word boundaries.

See [`../resources/contact_sheets/example_audio_qc.png`](../resources/contact_sheets/example_audio_qc.png) for an ideal target waveform: clear phrase spacing, visible VO (`#EEF1EA`) vs. sidechain-ducked BGM (`#D99B52`) swells between acts, and exact word triggers cleanly spaced inside scene boundaries.

---

## 1. Script Craft & Voice Casting Rules

- **Write for the Ear, Not Brochure Copy:** Short natural sentences, varied cadence, authentic pauses (use commas for `0.25s` micro-breaths and line breaks between clauses). Target **`~125–140 WPM`** (`2.1–2.3 words/sec`) with **`0.45s–0.75s`** gaps between acts and **`1.2s+`** musical resolve tail.
- **Avoid "Sleepy" or Over-Fast Narration:**
  - *Indian English / South Asian Brands (verified best natural option):* **Sarvam AI `bulbul:v4-flash`** (`language_code="en-IN"`, `48000 Hz` WAV, `<= 2500 chars` per request).
    - Top tested female storytelling persona: **`ishita_en_stories`** @ `pace=1.00` (warm, expressive, crisp on Indian heritage terms like *Ayurveda*, *Patiala*, names, botanicals).
    - Crisp commercial alternative: **`simran_en_narration`** @ `pace=1.00–1.05` (tight, bright ad-narration energy; watch slight fast syllables above `1.06`).
    - Avoid ultra-slow gentle settings like `shubh_en_narration_gentle` @ `0.94` (sounds sleepy).
  - *Global / US / UK Documentary Brands:* **ElevenLabs** (`/with-timestamps` endpoint returning character-level alignments — **never** select paid Community Library voices like Monika Sogam on a free key as they fail with `HTTP 402`, and avoid robotic Edge TTS fallbacks unless explicitly requested for prototyping).
- **Strict API Quota Discipline:**
  - Always run `fetch-vo --dry-run` first to check exact text, clause count, and character budget (`<= 2500` on Sarvam).
  - Cache every take (`out/tts_natural/...wav`); `fetch-vo` blocks overwrites without `--force` and caps session synthesis (`--max-calls`, default `2`) so credits are never burned looping blindly.

---

## 2. Why Continuous Synthesis + Silence-Plateau Slicing Beats Per-Line Calls

Synthesizing the full script in **one continuous TTS call** (`"\n".join(clauses)`) keeps breath pitch, energy, and acoustic room tone completely natural across the whole film—no stitched-robot transitions between sentences—while spending **only 1 API call**.

To split that continuous WAV back into cleanly spaced scene phrases without chopping trailing consonants (`flavours`, `shortcuts`, `balance`):
1. Run `faster-whisper` word timestamps on the cached WAV + run **monotonic DP subtoken alignment** against the script's expected normalized tokens (including number-word expansion like `50 → fifty`, `24 → twenty four`).
2. Compute a fine **5 ms hop / 20 ms window RMS envelope** (`48 kHz` -> hop `240` samples).
3. Between phrase `k`'s last token and phrase `k+1`'s first token (searching generously from `[prev_last_start + 0.08s .. next_second_start]`), find all frames where `rms <= max(min_window * 2.2, 0.0040)` and pick the **midpoint of the longest contiguous quiet plateau** (instead of blindly picking a tight window around `argmin`, which fails when DP interpolates tight boundaries).
4. Trim outer silence gently keeping `~40 ms` pre-attack breath and `~95 ms` tail decay, apply `6 ms` / `14 ms` raised-cosine micro-fades, and **verify `head30ms` & `tail50ms` edge RMS <= `0.005`** in output JSON!

---

## 3. Hooky BGM, Key-Locked Foley & `-14.0 LUFS` Mastering

- **Music First Impression:** Pick or synthesize a BGM bed with a memorable melodic hook + groove aligned to the film's tempo (`~78–110 BPM`)—avoid boring meandering pads.
- **Voice-Carve & Smooth Ducking:** Compute an RMS voice-activity envelope smoothed asymmetrically (`fast attack ~70ms`, `slow release ~420ms`) so BGM glides smoothly `-8 to -13 dB` beneath narration and blooms cleanly during act transitions and the final logo hold. Optionally add subtle multi-band EQ carve around `2.2–3.5 kHz` on busy instrumental beds so speech intelligibility stays crystal clear.
- **Subtle Physical Foley (No Overpowering Booms):** Trigger tiny tactile clicks, paper/whoosh slides, dial ticks, and soft warm sub-locks directly at `timeline.json` visual trigger frames (`SFX layer ~ -24 to -22 LUFS`).
- **EBU R128 Final Master & Mandatory Listening Gate:** Loudness-normalize the combined stereo `48 kHz` WAV to **`-14.0 LUFS` (`TP <= -1.0 dBFS`, `LRA ~ 2–6 LU`)**, render `audio_qc.png`, and **listen directly to `public/music.wav` + demuxed final MP4 AAC audio via `read_file`** to catch clipped endings, mispronunciations, or sync drift before signing off.
