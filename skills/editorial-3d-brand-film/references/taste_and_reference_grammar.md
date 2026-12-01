# Reference Decoding & Creative Motion Taste Guide

> **Core Directive:** Extract *how* a reference moves, cuts, frames negative space, and reveals cutouts — **never** copy a reference's topic, palette, or script structure, and **never** lock future projects into our worked example's exact aesthetic. Every new client earns its own story, colors, fonts, and visual metaphors rooted in its own brand.

Inspect the saved reference contact sheets before planning any new build:
- [`../resources/contact_sheets/details_vane_motion.png`](../resources/contact_sheets/details_vane_motion.png) — tactile cutouts, halftone shadows, split-cut gap emergence, spotlight track-matte reveal, behind-subject typography, cold-to-warm frame pullback.
- [`../resources/contact_sheets/details_ritu_4k.png`](../resources/contact_sheets/details_ritu_4k.png) — rounded editorial cards, hand-drawn accent ovals, slider-rail handoffs, polar `01/02/03` dial arcs, vertical seam color splits, and `~82%` breathing paper space anchored by one horizon bar.
- [`../resources/contact_sheets/ref_C-yZlQXN3rQ_peaks.png`](../resources/contact_sheets/ref_C-yZlQXN3rQ_peaks.png), [`../resources/contact_sheets/ref_me3sFZCXxlg_peaks.png`](../resources/contact_sheets/ref_me3sFZCXxlg_peaks.png), [`../resources/contact_sheets/ref_8ljNePgd7k4_peaks.png`](../resources/contact_sheets/ref_8ljNePgd7k4_peaks.png) — transition beat density & pause rhythm.
- Worked output proof (Sage & Soul v4 example — technique proof, *not* a visual template to clone): [`../resources/contact_sheets/example_brand_film_16x9_v4_qa.png`](../resources/contact_sheets/example_brand_film_16x9_v4_qa.png) & [`../resources/contact_sheets/example_brand_film_9x16_v4_qa.png`](../resources/contact_sheets/example_brand_film_9x16_v4_qa.png).

---

## 1. What Defines This Editorial Taste (Keep These Principles)

1. **Tactile Materiality Over Digital Slop**
   - **Never** paste raw transparent PNGs onto sterile `#FFFFFF` / `#000000` fills, and **never** add neon purple/blue CSS gradients or blurry UI `box-shadow` glows.
   - Ground graphics with crisp `1px–2px` double keylines, beveled/octagonal mattes, subtle paper/charcoal surface grain (`3–6%`), `2–3%` background ghost watermark type, stippled halftone shadows (`details_vane_motion.png` `f=0`), or sharp directional sunlight shadows (`details_ritu_4k.png` `f=555`).

2. **Protected Negative Space + One Focal Anchor Per Beat**
   - Keep **`60–82%` open breathing canvas** (`details_ritu_4k.png` `f=555` measures `~82%` bone paper ground).
   - Never pit two heavy focal elements or dense paragraphs against each other simultaneously. Pair open canvas with **one bold structural anchor** (an accent stripe, vertical color seam, dial arc, or architectural border).

3. **Prominent, Close Hero Framing (Anti-"Zoomed-Out" Law)**
   - Users reject distant, shrunken hero cutouts and tiny unreadable callouts (`v2 → v3/v4` iteration lesson).
   - Size portraits, packaging, and primary kinetic headlines boldly inside safe bounds—especially in `9:16` portrait, scale camera distance and 2D type so the subject commands the frame without ever clipping top badges or bottom subtitle rails (`example_brand_film_9x16_v4_qa.png`).

4. **Mixed Motion Cadence (`15 fps` Collage Inside `30 fps` Camera)**
   - **Stepped `15 fps` ("on twos")** for paper cutouts, split-card halves, hand-drawn ink ovals/underlines (`stroke-dashoffset` / `evolvePath`), and sticker stamps (`ref_C-yZlQXN3rQ_peaks.png`).
   - **Smooth `30 fps` springs / cubic-bezier** for continuous 3D camera travel, Z-pullbacks, orbital sweeps, and optical rack-focus (`details_ritu_4k.png` `f=465–645`).

5. **The 3-Voice Typography Triad**
   - **Voice 1 — Micro-Kicker (`14–22px`):** wide-tracked caps or quiet italic lead-in (`"AN ANECDOTE"`, `"he play with is"`, `"THERE IS"`).
   - **Voice 2 — Heavy Structural Anchor (`72–220px`):** tight condensed/display grotesque or brutalist serif—often **occluded physically behind** the hero 3D object (`IDIOT` behind character in `details_vane_motion.png` `f=136`) or splitting color across a seam (`HI`/`DE` in `details_ritu_4k.png` `f=510`).
   - **Voice 3 — Human / Tactile Accent:** contrasting italic serif or brush word circled/underlined by a hand-drawn stroke (`"Truth"`, `"Ayurveda?"`, `"understand"`).
   - **Readability Lock:** Type settles cleanly in `8–14 frames` and **holds completely still** during `0.6s–2.2s` reading windows.

6. **Connected Camera Transitions (Not Disjoint Slide Decks)**
   - Use **Horizon-Bar / Motif Handoffs** (one shared bar or dot rail bridging across continuous pan cuts), **Frame-Within-Frame Cold→Warm Pullbacks** (tight archival/cinematic shot pulling back to reveal a physical frame/desk context), **Razor Split-Cut Gap Reveals** (portrait splits along thin hairline diagonal tethers while a 3D product pushes out of the gap), and **Vertical Color Seam Straddles**.

---

## 2. How to Decode *New* References From Any Future User Prompt

When the user drops new video references (YouTube Shorts, Reels, Looms, MP4s) alongside a new client brief:
1. Run `brand_film_cli.py analyze-refs` (`--limit <N>`) to extract resolution/fps, hard-cut gaps, motion MAE (identifying **reading holds** `MAE < 0.5` vs **whip/pan bursts** `MAE > 8`), EBU R128 loudness, voice pause gaps, `hook_0_3s.png`, and `peaks.png`.
2. Inspect both contact sheets directly via `read_file`. Catalog **which mechanics belong in this client's piece**:
   - *Opening hook pattern* (`0.0s–1.2s` visual beat before voice or sub-riser drop into scene 1).
   - *Cutout edge language* (clean octagon plates? Torn kraft paper? Brushed aluminum engineering blueprint? Dark glass slab? Neon cyberpunk? Adapt to the client's world!).
   - *Transition motif* (pan along a shared horizontal line? Pullback through a product window? Split-screen seam?).
   - *Audio/pacing profile* (measured WPM, average shot duration `2.2s–3.2s`, room between clauses).
3. Explicitly avoid copying the reference's subject, palette, or Sage & Soul's specific 6-act Indian tea structure unless that exact fit emerges naturally from the new client.

---

## 3. Creative Freedom Playbook (Avoiding Template Lock-In)

Keep **craft constraints** (no sloppy shadows, readable scale, Z-depth, natural audio sync, visual QA) strict—while giving total freedom on **creative direction**:
- **Color System:** Derive 100% from client website/packaging/docs (matte dark charcoal & copper for luxury real estate, cobalt & cream for fintech, olive & terracotta for food, high-contrast black/acid-lime if a bold street brand calls for it—using zero cheap CSS gradients).
- **Narrative Arc:** Hunt for an **anecdote, tension, paradox, founder proof point, or mechanism metaphor** inside the client PDF/site instead of a generic feature list.
- **3D Hero Geometry:** Match the brand's actual artifacts (architectural models, packaged tins, sneaker/watch silhouettes, UI cards floating in Three.js, botanical specimens, schematics)—never force tea pyramids or octagons where they don't belong.
- **Voice Casting:** Choose accent, gender, warmth, and tempo for *that* client's audience (Indian warm storytelling via Sarvam `ishita_en_stories`/`simran_en_narration`, documentary US/UK via ElevenLabs, or clean creator voiceover) — always natural, never sleepy, never time-stretched.
