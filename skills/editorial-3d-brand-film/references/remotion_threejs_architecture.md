# Remotion + Three.js 4-Plane Production Architecture

## 1. Layer Stack & Z-Occlusion Rules

Render every scene as one continuous world divided into **4 strictly ordered planes** so 3D geometry genuinely passes *in front of* monumental background typography and *behind* tracked editorial annotations:

1. **`Plane 0` (`z-index: 1`) — `TactileSubstrate`:**
   - Flat matte brand ground (`#...`), optional razor-clean vertical/horizontal color split (zero gradient), subtle `3–6%` grain texture (`feTurbulence` / shader noise), `2–3%` ghost watermark typography, Swiss `1px` crosshairs, or persistent Horizon Bar bridging adjacent acts.
2. **`Plane 1` (`z-index: 2`) — `WorldBackdropTypography`:**
   - Massive condensed/serif anchor words (`180–340px` or world-projected HTML) placed visually behind the center stage so Three.js hero objects overlap and occlude them cleanly.
3. **`Plane 2` (`z-index: 3`) — `<ThreeCanvas>` (`@remotion/three` + R3F):**
   - Must receive explicit numeric `width` & `height` from `useVideoConfig()`.
   - Configure transparent WebGL overlay with zero washout:
     `gl={{ antialias: true, alpha: true, toneMapping: THREE.NoToneMapping }}` + `flat` (or careful ACES calibration if HDR lighting requires it—avoid darkening exact brand hex swatches).
   - **Zero `useFrame()` loops.** Drive every transform, camera pose, and shader uniform purely from `useCurrentFrame()` and parametric cues from `src/timeline.json` so renders are 100% seek-safe and deterministic across headless tabs.
4. **`Plane 3` (`z-index: 4`) — `EditorialOverlay2D` & `SubtitleRail`:**
   - Crisp `1px` tracked SVG leader lines (`projectWorldToScreen(cameraPose, worldVec, w, h)`), rotating polar dial arcs (`01/02/03`), hand-drawn `15 fps` (`toF15(frame)`) vector ovals/underlines (`@remotion/paths` `evolvePath`), single-word-highlighted bottom subtitle rail, and sparse corner badges.

---

## 2. Deterministic Camera Rig & Dual-Aspect Scaling (`16:9` + `9:16`)

Design shared 3D scenes once and adapt cleanly across landscape (`1920x1080`) and vertical (`1080x1920`):
- **`getCameraPose(frame, width, height)`:** Computes `[pos, target, fov, roll]`.
  - Apply an adaptive Z-distance factor on portrait (`const zScale = isPortrait ? 1.25..1.35 : 1.0`)—avoid pushing too far back (`1.48x+` made `v2` subjects look tiny; `~1.26–1.30x` preserves bold scale while keeping side assets inside `1080px` horizontal bounds!).
- **`RigSyncCamera`:** Updates the R3F `THREE.PerspectiveCamera` both during render and inside `useLayoutEffect` before paint.
- **`projectWorldToScreen()`:** Uses the exact `THREE.PerspectiveCamera` projection matrix so 2D leader lines (`o───`) stay glued to moving 3D objects without `1-frame` lag.
- **Safe Area Calibration (`getSafeArea(w, h)`):**
  - **16:9 (`1920x1080`):** `marginX ~76`, `top ~76`, `subtitleBottom ~42`, `bottom ~124`.
  - **9:16 (`1080x1920`):** Reserve top UI chrome clearance (`top ~132`, below Instagram/Shorts header) and bottom feed caption clearance (`subtitleBottom ~140`, `bottom ~260`) so 3D frames, callouts, and subtitles never collide.

---

## 3. Clean Tactile Cutout & Texture Pipeline

Never put raw product photos with white scanner margins or haloed alpha fringes onto dark/colored stages:
- **Studio Backdrop Quadratic Matting + Edge Refinement:** When source product packs or archival photos sit on white/off-white studio backgrounds, fit a smooth quadratic background surface, flood-fill/threshold cleanly preserving white highlights on pouches/labels, run subtle edge choke + anti-aliased `0.5px` feather, and inspect every asset on a **split light/dark QA contact sheet** (`darkModeBg | lightModeBg`) via `read_file`.
- **UV Cover Mapping for Archival Plates:** Map portrait textures onto beveled/octagonal extruded Three.js plates with explicit aspect-cover UV scaling (`applyAspectCoverUVs`) so photos never stretch across `16:9`/`9:16` cards.
- **Shader Warmth / Sepia Grading:** Use custom lightweight Three.js `ShaderMaterial` or tone interpolation cleanly for cold-to-warm transitions rather than muddy CSS `filter` hacks.

---

## 4. Hardware & Memory Safety (`<= 10 GB` RAM / 8 GB Apple Silicon)

From real benchmarks observed on Apple M2 `8 GB` RAM hosts:
- Heavy WebGL + Three.js headless Chromium renders with `--concurrency=4` spill heavily to SSD swap (`~7 GB` swap observed) when combined with other browser/IDE processes.
- Keep `templates/render_template.sh` sequential: **never** run `16:9` and `9:16` renders in parallel.
- Set `--concurrency=2` (or `REMOTION_CONCURRENCY=1` on complex shaders) on `<= 10 GB` RAM machines, keep free SSD space `>= 15 GB` before long renders, and generate 12-beat `stills_template.mjs` contact sheets (~`30–60s` total) to fix every overlap/scale issue *before* committing to a full `MP4` render.
