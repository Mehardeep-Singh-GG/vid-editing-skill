# Motion Mechanics, Tactile Substrates & WebGL Recipes

Engineering specification for recreating — and surpassing — the `DgIEwAjxB4c` visual & textural finish in Remotion + Three.js WebGL without cheap CSS gradients or neon shadows.

---

## 1. Procedural Cotton-Paper Texture (`TactilePaperStage.tsx`)

Instead of flat `#FFFFFF` backgrounds or noisy bitmap overlays:
1. Layer a **cotton-paper SVG filter** (`<feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" />` + `feColorMatrix saturate="0"` + linear alpha transfer at `0.045–0.065`) over warm cotton base `#F6F4EF`.
2. Add architectural stationery registration cues at low opacity (`0.42–0.65`): inset paper mat rim (`84px` stroke in `#EDE9DF`), `1px` keyline frame (`#DEDAD0`), subtle `36×36` micro-dot grid, and technical crosshair corners.

---

## 2. Real 3D Isometric WebGL Diorama + Optical Rack-Focus (`IsoDioramaStage.tsx`)

Why Three.js `THREE.OrthographicCamera` beats static flat vector exports:
- **True Isometric CAD Projection:** Position camera at `(11.5 + drift, 10.2, 11.8)` looking at `(0.2, 0.1, 0.3)` (`~35.264°` pitch, `~45°` yaw) so parallel architectural ridges never suffer perspective convergence distortion.
- **Architectural Micro-Detail:** Include compound plinths, recessed sapphire windows, floor slab bands, parapet copings, rooftop pergola slats, cylindrical water tanks, rounded icosahedral street trees, dashed avenue markings, animated SUV gliders, site boundary bollards, billboard signage, and a glowing cobalt lot perimeter.
- **Feathered Canvas Integration:** Apply vertical `linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)` CSS mask on the WebGL container so the diorama softly melts into the cotton-paper backdrop.
- **Rack-Focus Depth Transition:** Interpolate CSS blur smoothly (`0px -> 11px` over `12–14` frames) when foreground `SearchTypeBar`, `BrowserPortalCard`, or `DecisionMatrixCard` enters — while 3D-projected SVG pointer callouts (`vector.project(cam)`) hide cleanly when `focusBlurPx >= 2.5`.

---

## 3. Spring-Interpolated Presenter Rig (`PresenterStageRig.tsx`)

Never hard-cut awkwardly between full-screen talking head and floating picture-in-picture:
- Interpolate **all five layout parameters** cleanly with a balanced settle spring (`mass: 0.72, stiffness: 105, damping: 18`):
  - `full`: `x=0, y=0, w=1080, h=1920, borderRadius=0, border=0`
  - `pip`: `x=(1080-478)/2, y=1720-478, w=478, h=478, borderRadius=22, border=14` (`14px` white mat bevel + bottom paper edge lip)
  - `hidden`: slides slightly downward (`y+90`) and fades out (`opacity -> 0`) when full-screen browser portals or decision matrices command `100%` of the frame.
- Over `full` presenter frames (`y ~ 1210`), use **`FrostedKineticPill`** (`backdropFilter: blur(12px)`, `rgba(18,18,22,0.80)`, `1px` top border highlight) or **`EditorialDayBadge`** (`Project Series / Day N/Total`) with sharp Contrast typography so chest/hands remain cleanly framed above/below.

---

## 4. UI Micro-Choreography & Synchronized Audio (`ui_sfx_synth.py`)

- **Typing Search Bars (`SearchTypeBar.tsx`):** Reveal query string at `~24 chars/sec` paired with a blinking cursor bar and subtle mechanical key clicks (`1.7–2.1 kHz` damped woody thock) staggered `-0.2 -> +0.2` across stereo width.
- **Browser Portal Highlights (`BrowserPortalCard.tsx`):** Scale target selection row `1.00 -> 1.025` over `10–12` frames (`stiffness: 135, damping: 16`) as accent border shifts from dashed neutral (`#DEDAD0`) to crisp cobalt/brand solid (`2.2px`) with CTA badge slide.
- **Verification Matrix Checkmarks (`VerificationMatrixCard.tsx`):** Sequence emerald circle fills at `+8f`, `+18f`, `+28f` paired with rising harmonic `check_chime()` tones (`880 Hz -> 990 Hz -> 1100 Hz`) before sliding into the 2-column decision comparison card.
