# Forensic Reference Breakdown — Instagram Reel `DgIEwAjxB4c`

- **Source URL:** [`https://www.instagram.com/p/DgIEwAjxB4c/`](https://www.instagram.com/p/DgIEwAjxB4c/) (`Chandigarhfinest` — Day 44/100 Tricity Real Estate Series)
- **Verified Container & Loudness (`ffprobe` + `ebur128`):**
  - Video: `1080×1920`, VP9 `yuv420p`, `bt709` (`tv` range), `25.00 fps` (`1910` frames, `76.400s`)
  - Audio: Stereo HE-AAC `44.1 kHz`, Integrated **`-14.2 LUFS`**, LRA **`4.5 LU`**
- **Saved Contact Sheets (inspect via `read_file`):**
  - [`../resources/dg_reel_ref/reel4_hook_0_6s_4fps.png`](../resources/dg_reel_ref/reel4_hook_0_6s_4fps.png) — 0–6s at 4 fps showing frosted opener pill + exact Fullscreen -> Framed Square PIP morph + Isometric Diorama arrival
  - [`../resources/dg_reel_ref/reel4_full_00_39s_1fps.png`](../resources/dg_reel_ref/reel4_full_00_39s_1fps.png) — Seconds `0–39s` at 1 fps
  - [`../resources/dg_reel_ref/reel4_full_40_76s_1fps.png`](../resources/dg_reel_ref/reel4_full_40_76s_1fps.png) — Seconds `40–76s` at 1 fps
  - [`../resources/dg_reel_ref/reel4_DgIEwAjxB4c_peaks.png`](../resources/dg_reel_ref/reel4_DgIEwAjxB4c_peaks.png) — Peak transition keyframes (`f0`, `f173`, `f520`, `f694`, `f867`, `f1040`, `f1214`, `f1387`, `f1561`, `f1734`)
  - [`../resources/dg_reel_ref/reel4_transcript.json`](../resources/dg_reel_ref/reel4_transcript.json) & [`../resources/dg_reel_ref/forensic_summary.json`](../resources/dg_reel_ref/forensic_summary.json)

---

## 1. Timeline Architecture & 3-Mode Rhythm

Notice how the reel **never gets fatiguing** because it switches deliberately between three distinct spatial presentation modes:

| Window | Mode | Visual Anatomy & Motion Craft | Audio / SFX Texture |
|---|---|---|---|
| `0.0s – 1.7s` | **Mode A: Fullscreen Presenter + Frosted Pill** | Warm handheld close-up; at waist height (`y ~ 1150..1360`), a translucent dark frosted capsule (`rgba(18,18,22,0.80)`) pops in: geometric white sans setup `"imagine you're in"` -> cobalt italic serif `"Mohali"`. | Close-mic voice + quiet lo-fi bed + soft air pop on pill arrival. |
| `1.7s – 9.0s` | **Mode B: Smooth Spring PIP + 3D Iso Diorama** | Presenter shrinks smoothly into a white-framed rounded-square PIP window (`~486×486`) anchored lower-center over a feathered tactile paper neighborhood (`#F6F4EF`), with glowing cobalt plot edge, driving black SUV, billboard, pointer callout pills (`"the plot"`, `"the seller"`, `"in Mohali -> ₹1 crore 20 lakh"`), and `"all documents clear"` top triad. | Soft whoosh into PIP shrink; gentle UI ticks as callout pills pop in (`+4f`–`+8f`). |
| `9.0s – 15.6s` | **Mode A: Stamp Card Over Presenter** | Cuts cleanly back to full-screen presenter + translucent dark milestone badge `"Day 44/100 · LEARNING REAL ESTATE · TRICITY"`, followed by dark pill `"today, I'll tell you about a few websites"`. | Hard picture cut masked cleanly on spoken clause downbeat. |
| `15.6s – 20.5s` | **Mode B: PIP Return + 3D Iso** | Morphs seamlessly back to PIP window (`● CHECK 1 OF 3 · THE OWNER` / `"who's the real owner?"`) with `"owner?"` pointer pin pulsing inside lot. | Air morph swish + subtle sonar ping on `"owner?"` leader line. |
| `20.5s – 33.2s` | **Full-Screen Takeover: Rack Blur + Typing Search + Single Portal** | PIP drops away cleanly; isometric diorama blurs smoothly (`DOF rack-blur ~11px`) behind an elevated Safari capsule typing `jamabandi.punjab.gov.in`, sliding upward into a detailed Punjab Land Records blue portal menu that highlights `"ਖ਼ਸਰਾ ਨੰ: ਮੁਤਾਬਕ/Khasra No. Wise"` -> `"enter it -> the real owner & partners"`. | Audible subtle mechanical keyboard clicks synced per character (`~24 chars/s`), crisp UI lock snap on portal open. |
| `33.2s – 49.0s` | **Full-Screen Dual Stacked Portal Compare** | Brief Mode A / PIP reset (`"second thing:"`), then `● CHECK 2 OF 3` stacks two live portals (`rcms.punjab.gov.in` + `services.ecourts.gov.in`) highlighting `"Property under Litigation"` & `"Case Status"`, zooming into the RCMS form (`"Details of Property under Litigation"`) before sliding into `cersai.org.in` (`CHECK 3 OF 3 · LOAN`). | Sequential snappy card slides (`+6f` stagger) with quiet mechanical pop ticks on highlighted boxes. |
| `54.5s – 60.0s` | **Mode B: PIP + Emerald Checklist** | Presenter returns below 3 clean bordered cards (`CHECK 1 the owner [Jamabandi]`, `CHECK 2 court case [RCMS] [eCourts]`, `CHECK 3 loan [CERSAI]`) ticking emerald `✓` sequentially. | Three rising harmonic checkmark chimes as each circle flips emerald `✓`. |
| `60.0s – 67.5s` | **Mode A -> Full-Screen Decision Matrix** | Brief punchy warning on presenter (`"doesn't mean it's 100% secure"` in crimson italic), morphing into full-screen card: `[✓ online record clear]` vs `[✕ not 100% secure]` -> `[☐/✓ FROM a property lawyer]` -> `[✓ GET title verification]` -> dark stamp pill `"definitely"`. | Contrasting low thud on crimson X badge; crisp resolution tick on black stamp pill. |
| `67.5s – 76.4s` | **Mode A Close** | Full-screen presenter closes CTA with frosted kinetic highlights (`"a property worth crores"`, `"fraud or loss"`). | Clean tail decay on ducked bed (`-14.2 LUFS` overall). |

---

## 2. Why This Feels So Tactile & Premium (Extractable Craft Laws)

1. **Cotton-Paper Warmth & Edge Vignetting:** Backgrounds are never flat pure white (`#FFFFFF`); they sit in warm paper (`#F5F3EE`–`#EFECE4`) with micro-grain tooth, subtle corner mat darkening, and soft linear fade masks top/bottom of 3D dioramas so geometry dissolves naturally into the page.
2. **2-Voice Serif/Sans Contrast in Every Headline & Pill:** Setup words use crisp tight geometric sans (`Plus Jakarta Sans` / `Inter`, `-1.6px` tracking), while the single emotional/semantic hook switches into italic serif (`Playfair Display` italic) tinted cobalt `#185BE0`, emerald `#0C825F`, or crimson `#C53030`.
3. **One Smooth Morph Beats Five Jump Cuts:** Shrinking full-screen video directly into a framed `~486×486` white-bordered square keeps visual continuity across explanation switches while leaving the entire upper `65%` canvas unobstructed for rich 3D/UI motion.
4. **Optical Focus Hierarchy:** Background isometric geometry never competes with foreground UI overlays — applying progressive `10px–12px` bokeh blur pushes the architectural diorama cleanly back into ambient depth whenever browser bars or checklist cards slide forward.
