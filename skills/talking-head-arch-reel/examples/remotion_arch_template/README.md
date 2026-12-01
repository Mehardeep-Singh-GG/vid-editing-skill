# Remotion + Three.js 3-Pass Architectural Template

Reusable **Thrill Edition v3** composition template extracted from the Noble Magnollia Mohali 9:16 explainer reel (`1080×1920`, `30 fps`).

## Included Modules (`src/`)

- `designSystem.ts` — Matte editorial Sandstone (`#EFE8DC`), Peacock Teal (`#124856`), Espresso (`#171310`), Terracotta (`#C94A38`), and Burnished Gold (`#F4C86A`) tokens, Google Fonts (`Anton`, `AlegreyaSC`, `Inter`, `SpaceGrotesk`, `JetBrainsMono`), and snappy springs (zero CSS gradients, zero CSS glow bloat).
- `Iso3DArchitecture.tsx` — Three.js WebGL `THREE.PerspectiveCamera` + `ShaderMaterial` twilight architectural skyline (`S+31` dual towers), isometric Sector Connectivity Map, and sweeping Golden Particle Silk Wave (`GoldParticleWave3DStage`).
- `EditorialBrandMarks.tsx` — Architectural stamps, metallic multi-faceted crests, wireframe blueprints, and paper grain (`<EditorialPaperGrain />`).
- `PassABehind.tsx` — Behind-subject world typography, 50/50 architectural split wings, isometric map canvas, and Warm Sandstone Cyclorama studio + cast floor shadow.
- `PassBInterludes.tsx` — Pure 3D/map/B-roll interludes, optical shutter wipes, wireframe building extrusions, and WebGL finale lockup.
- `PassCFgHud.tsx` — Non-overlapping spec callout cards, mastheads, and word-locked bottom subtitle rail clear of vertical platform chrome.
- `Root.tsx` & `timelineTypes.ts` — Contiguous scene + word trigger JSON contract (`PassABehind`, `PassBInterludes`, `PassCFgHud`, `PreviewComposite`).

## Quick Render

```bash
npm install
npx tsc --noEmit
node ~/.gemini/config/skills/talking-head-arch-reel/scripts/remotion_stills.mjs --project-dir .
node ~/.gemini/config/skills/talking-head-arch-reel/scripts/remotion_render_passes.mjs --project-dir . --concurrency 1
```
