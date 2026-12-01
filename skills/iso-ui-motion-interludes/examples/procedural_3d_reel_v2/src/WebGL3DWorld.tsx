import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {FONT_MONO, FONT_UI, PALETTE, WIDTH, clamp01, tactileSpring} from './designSystem';
import {getPbrTextures} from './proceduralTextures';

let sharedRenderer: THREE.WebGLRenderer | null = null;
let sharedCanvas: HTMLCanvasElement | null = null;

function renderThreeToDataUrl(
  scene: THREE.Scene,
  camera: THREE.Camera,
  rw: number,
  rh: number
): string {
  if (typeof document === 'undefined') return '';
  if (!sharedCanvas) {
    sharedCanvas = document.createElement('canvas');
  }
  if (!sharedRenderer) {
    sharedRenderer = new THREE.WebGLRenderer({
      canvas: sharedCanvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    sharedRenderer.shadowMap.enabled = true;
    sharedRenderer.shadowMap.type = THREE.PCFShadowMap;
    sharedRenderer.toneMapping = THREE.ACESFilmicToneMapping;
    sharedRenderer.toneMappingExposure = 1.08;
  }
  sharedRenderer.setSize(rw, rh, false);
  sharedRenderer.setClearColor(0x000000, 0);
  sharedRenderer.render(scene, camera);
  const url = sharedCanvas.toDataURL('image/png');

  // Clean up ephemeral per-frame geometries/materials while preserving shared PBR CanvasTextures
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) m.dispose();
    }
  });
  return url;
}

function spring01(frame: number, fps: number, delay: number, stiffness = 135, damping = 14): number {
  if (frame <= delay) return 0;
  const x = Math.max(0, (frame - delay) / fps);
  // Crisp underdamped analytic spring (tactile architectural pop)
  const w = Math.sqrt(stiffness);
  const zeta = damping / (2 * w);
  if (zeta >= 1) return clamp01(1 - Math.exp(-w * x));
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const val = 1 - Math.exp(-zeta * w * x) * (Math.cos(wd * x) + ((zeta * w) / wd) * Math.sin(wd * x));
  return Math.max(0, Math.min(1.18, val));
}

export interface WorldCalloutTag {
  id: string;
  worldPos: [number, number, number];
  label: string;
  accent?: string;
  offsetPx?: [number, number];
  appearFrame?: number;
  withLeader?: boolean;
}

export type MohaliStageMode = 'rise' | 'owner_split' | 'court_alert' | 'verified';

interface VillaSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h1: number;
  h2: number;
  rotY?: number;
  solar?: boolean;
  pergola?: boolean;
  delay: number;
}

const VILLAS: VillaSpec[] = [
  // Rear boulevard block (north)
  {x: -5.3, z: -4.9, w: 2.35, d: 2.15, h1: 0.92, h2: 0.85, pergola: true, solar: true, delay: 4},
  {x: -2.0, z: -4.8, w: 2.25, d: 2.05, h1: 0.86, h2: 0.72, solar: true, delay: 9},
  {x: 1.3, z: -4.9, w: 2.40, d: 2.15, h1: 0.96, h2: 0.88, pergola: true, solar: true, delay: 13},
  {x: 4.7, z: -4.8, w: 2.30, d: 2.05, h1: 0.88, h2: 0.78, pergola: true, delay: 17},
  // Mid flank villas framing the central highlighted Mohali corner plot
  {x: -4.8, z: -1.35, w: 2.45, d: 2.35, h1: 0.95, h2: 0.88, pergola: true, solar: true, delay: 11},
  {x: 4.5, z: -1.35, w: 2.45, d: 2.35, h1: 0.98, h2: 0.90, pergola: true, solar: true, delay: 15},
  {x: 7.7, z: -1.45, w: 2.15, d: 2.10, h1: 0.86, h2: 0.74, solar: true, delay: 22},
  // Front south block across boulevard
  {x: -4.9, z: 3.45, w: 2.30, d: 2.10, h1: 0.90, h2: 0.82, pergola: true, delay: 19},
  {x: -1.5, z: 3.45, w: 2.35, d: 2.15, h1: 0.94, h2: 0.86, solar: true, delay: 24},
  {x: 2.1, z: 3.45, w: 2.25, d: 2.05, h1: 0.85, h2: 0.76, pergola: true, solar: true, delay: 28},
];

const TREES: Array<[number, number, number, number]> = [
  [-6.6, -3.15, 0.44, 18],
  [-3.2, -3.05, 0.38, 22],
  [-1.3, -3.05, 0.34, 25],
  [2.5, -3.05, 0.40, 29],
  [6.1, -3.15, 0.42, 33],
  [-6.5, 1.88, 0.42, 36],
  [-3.2, 1.88, 0.36, 40],
  [0.2, 1.88, 0.40, 44],
  [3.6, 1.88, 0.42, 48],
  [6.4, 1.88, 0.38, 52],
  [-1.55, -0.35, 0.30, 31],
  [2.10, -0.35, 0.30, 34],
  [-6.6, -6.2, 0.40, 26],
  [6.4, -6.1, 0.38, 38],
];

/**
 * 100% REAL Procedural Animated Three.js 3D Mohali Neighborhood Stage.
 * Builds textured villas rising floor-by-floor with glass mullions, teak pergolas,
 * rooftop solar arrays, bounce-growing organic trees, driving 3D cars, and real sun shadows.
 */
export const MohaliRising3DStage: React.FC<{
  startFrame?: number;
  focusBlurPx?: number;
  stageTopPx?: number;
  stageHeightPx?: number;
  zoomScale?: number;
  mode?: MohaliStageMode;
  callouts?: WorldCalloutTag[];
}> = ({
  startFrame = 0,
  focusBlurPx = 0,
  stageTopPx = 315,
  stageHeightPx = 920,
  zoomScale = 1.0,
  mode = 'rise',
  callouts = [],
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lf = Math.max(0, frame - startFrame);

  const {dataUrl, projected} = useMemo(() => {
    const rw = 1080;
    const rh = Math.max(620, Math.round(stageHeightPx));
    const tex = getPbrTextures();
    const scene = new THREE.Scene();

    // Orbiting telephoto perspective camera giving real parallax depth across buildings
    const cam = new THREE.PerspectiveCamera(26, rw / rh, 0.5, 120);
    const baseAngle = mode === 'court_alert' ? 0.84 : mode === 'owner_split' ? 0.72 : 0.76;
    const angle = baseAngle + Math.sin(lf * 0.014) * 0.14;
    const dist = 21.5 / Math.max(0.7, zoomScale);
    const camY = 12.6 + Math.cos(lf * 0.016) * 0.55;
    cam.position.set(Math.cos(angle) * dist, camY, Math.sin(angle) * dist);
    cam.lookAt(0.1, 0.65, -0.45);
    cam.updateMatrixWorld();

    // Directional Sun + Sky Hemisphere + Soft Rim Light
    const hemi = new THREE.HemisphereLight('#FFFDF9', '#D6CFC0', 0.98);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight('#FFF5DF', 1.65);
    sun.position.set(11, 18, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 48;
    const d = 11.5;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0008;
    scene.add(sun);

    const fill = new THREE.DirectionalLight('#D2E2FF', 0.42);
    fill.position.set(-11, 7, -9);
    scene.add(fill);

    // Textured Materials (real PBR CanvasTextures) — ShadowMaterial floor makes neighborhood float seamlessly on paper!
    const groundMat = new THREE.ShadowMaterial({opacity: 0.22});
    const roadMat = new THREE.MeshStandardMaterial({map: tex.asphalt, roughness: 0.92, metalness: 0.04});
    const sidewalkMat = new THREE.MeshStandardMaterial({map: tex.paver, roughness: 0.88});
    const curbMat = new THREE.MeshStandardMaterial({color: '#C7C1B4', roughness: 0.85});
    const dashMat = new THREE.MeshBasicMaterial({color: '#FBF9F4'});
    const grassMat = new THREE.MeshStandardMaterial({map: tex.grass, roughness: 0.9});
    const stuccoMat = new THREE.MeshStandardMaterial({map: tex.stucco, roughness: 0.82});
    const travertineMat = new THREE.MeshStandardMaterial({map: tex.travertine, roughness: 0.78});
    const trimMat = new THREE.MeshStandardMaterial({color: '#E1DDD3', roughness: 0.75});
    const parapetMat = new THREE.MeshStandardMaterial({color: '#B6B1A6', roughness: 0.8});
    const woodMat = new THREE.MeshStandardMaterial({map: tex.wood, roughness: 0.62});
    const glassMat = new THREE.MeshStandardMaterial({map: tex.windowGlass, roughness: 0.16, metalness: 0.28});
    const balconyGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#91C4FF',
      transparent: true,
      opacity: 0.56,
      roughness: 0.12,
    });
    const solarMat = new THREE.MeshStandardMaterial({map: tex.solar, roughness: 0.22, metalness: 0.45});
    const tankMat = new THREE.MeshStandardMaterial({color: '#2B313B', roughness: 0.5});

    // Base paper ground plane receiving crisp architectural shadows
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);

    // Asphalt Boulevard + Sidewalks + Curbs + Dashed Lane Line + Side Street
    const buildRoadPiece = (x: number, z: number, w: number, depth: number) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, depth + 0.85), sidewalkMat);
      sw.position.set(x, 0.025, z);
      sw.receiveShadow = true;
      const rd = new THREE.Mesh(new THREE.BoxGeometry(w, 0.075, depth), roadMat);
      rd.position.set(x, 0.04, z);
      rd.receiveShadow = true;
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.11, 0.11), curbMat);
      c1.position.set(x, 0.055, z - depth / 2 - 0.05);
      const c2 = c1.clone();
      c2.position.set(x, 0.055, z + depth / 2 + 0.05);
      c1.receiveShadow = true;
      c2.receiveShadow = true;
      scene.add(sw, rd, c1, c2);
    };
    buildRoadPiece(0, 0.88, 38, 1.75);
    buildRoadPiece(0, -3.15, 38, 1.35);

    for (let dx = -12; dx <= 12; dx += 1.35) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.015, 0.075), dashMat);
      dash.position.set(dx, 0.082, 0.88);
      scene.add(dash);
    }

    // 10 Multi-Tier Architectural Villas Rising Floor-by-Floor!
    const isRising = mode === 'rise';
    for (const v of VILLAS) {
      const tPlinth = isRising ? clamp01(spring01(lf, fps, v.delay, 160, 16)) : 1;
      const tF1 = isRising ? clamp01(spring01(lf, fps, v.delay + 8, 130, 14)) : 1;
      const tSlab = isRising ? clamp01(spring01(lf, fps, v.delay + 18, 145, 15)) : 1;
      const tF2 = isRising ? clamp01(spring01(lf, fps, v.delay + 24, 125, 14)) : 1;
      const tRoof = isRising ? clamp01(spring01(lf, fps, v.delay + 34, 140, 13)) : 1;

      if (tPlinth <= 0.02) continue;

      const vg = new THREE.Group();
      vg.position.set(v.x, 0, v.z);

      // Stone plinth courtyard + compound perimeter wall
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(v.w + 0.56, 0.14 * tPlinth, v.d + 0.56), sidewalkMat);
      plinth.position.y = (0.14 * tPlinth) / 2;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      vg.add(plinth);

      if (tF1 > 0.04) {
        const h1Now = v.h1 * tF1;
        // Ground floor textured stucco + travertine accent pier
        const f1 = new THREE.Mesh(new THREE.BoxGeometry(v.w, h1Now, v.d), stuccoMat);
        f1.position.y = 0.14 + h1Now / 2;
        f1.castShadow = true;
        f1.receiveShadow = true;
        vg.add(f1);

        const pier = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.34, h1Now + 0.02, v.d + 0.08), travertineMat);
        pier.position.set(-v.w * 0.25, 0.14 + h1Now / 2, 0.02);
        pier.castShadow = true;
        vg.add(pier);

        // Front wooden door & mullioned ground windows (appear as f1 rises past 55%)
        if (tF1 > 0.55) {
          const wScale = clamp01((tF1 - 0.55) / 0.45);
          const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62 * wScale, 0.06), woodMat);
          door.position.set(-v.w * 0.25, 0.14 + 0.31 * wScale, v.d / 2 + 0.05);
          vg.add(door);

          for (const wx of [0.12 * v.w, 0.34 * v.w]) {
            const win = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.46 * wScale, 0.05), glassMat);
            win.position.set(wx, 0.14 + v.h1 * 0.52, v.d / 2 + 0.02);
            vg.add(win);
          }
        }
      }

      if (tSlab > 0.04) {
        // Cantilevered terrace slab + translucent sky-blue glass balustrade
        const slabY = 0.14 + v.h1;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(v.w + 0.28, 0.11, v.d + 0.34), trimMat);
        slab.position.set(0, slabY * tSlab + 0.04, 0.05);
        slab.scale.set(tSlab, 1, tSlab);
        slab.castShadow = true;
        slab.receiveShadow = true;
        vg.add(slab);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(v.w + 0.24, 0.22 * tSlab, 0.04), balconyGlassMat);
        rail.position.set(0, slabY + 0.16, (v.d + 0.32) / 2);
        vg.add(rail);
      }

      if (tF2 > 0.04) {
        const base2 = 0.14 + v.h1 + 0.11;
        const h2Now = v.h2 * tF2;
        const f2 = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.90, h2Now, v.d * 0.88), stuccoMat);
        f2.position.set(v.w * 0.04, base2 + h2Now / 2, -v.d * 0.04);
        f2.castShadow = true;
        f2.receiveShadow = true;
        vg.add(f2);

        const cladd = new THREE.Mesh(new THREE.BoxGeometry(0.06, h2Now, v.d * 0.62), woodMat);
        cladd.position.set(-v.w * 0.41, base2 + h2Now / 2, 0.05);
        cladd.castShadow = true;
        vg.add(cladd);

        if (tF2 > 0.5) {
          for (const wx of [-0.14 * v.w, 0.16 * v.w]) {
            const uWin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.05), glassMat);
            uWin.position.set(wx + v.w * 0.04, base2 + h2Now * 0.56, (v.d * 0.88) / 2 - v.d * 0.04 + 0.02);
            vg.add(uWin);
          }
          const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.48), glassMat);
          sideWin.position.set((v.w * 0.90) / 2 + v.w * 0.04 + 0.02, base2 + h2Now * 0.56, 0);
          vg.add(sideWin);
        }
      }

      if (tRoof > 0.04) {
        const rY = 0.14 + v.h1 + 0.11 + v.h2;
        const crown = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.98, 0.13 * tRoof, v.d * 0.96), parapetMat);
        crown.position.set(v.w * 0.04, rY + 0.06, -v.d * 0.04);
        crown.castShadow = true;
        vg.add(crown);

        const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.30 * tRoof, 12), tankMat);
        tank.position.set(-v.w * 0.22, rY + 0.13 + 0.15 * tRoof, -v.d * 0.25);
        tank.castShadow = true;
        vg.add(tank);

        if (v.pergola) {
          for (let s = -2; s <= 2; s++) {
            const slat = new THREE.Mesh(new THREE.BoxGeometry(v.w * 0.44 * tRoof, 0.045, 0.06), woodMat);
            slat.position.set(v.w * 0.20, rY + 0.24, s * 0.16);
            slat.castShadow = true;
            vg.add(slat);
          }
        }
        if (v.solar) {
          const panel = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.46), solarMat);
          panel.position.set(v.w * 0.08, rY + 0.22 * tRoof + 0.05, -v.d * 0.18);
          panel.rotation.x = 0.32;
          panel.scale.setScalar(tRoof);
          panel.castShadow = true;
          vg.add(panel);
        }
      }
      scene.add(vg);
    }

    // 14 Multi-Puff 3D Procedural Botanical Trees that Bounce-Grow in Waves
    const leafMats = [
      new THREE.MeshStandardMaterial({color: '#4E8241', roughness: 0.86}),
      new THREE.MeshStandardMaterial({color: '#629A52', roughness: 0.84}),
      new THREE.MeshStandardMaterial({color: '#7BB469', roughness: 0.82}),
    ];
    for (let i = 0; i < TREES.length; i++) {
      const [tx, tz, rad, dly] = TREES[i];
      const ts = isRising ? spring01(lf, fps, dly, 150, 11) : 1;
      if (ts <= 0.03) continue;
      const sway = Math.sin(lf * 0.04 + i * 1.1) * 0.035;

      const tg = new THREE.Group();
      tg.position.set(tx, 0, tz);
      tg.scale.setScalar(ts);
      tg.rotation.z = sway;

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, rad * 1.45, 8), woodMat);
      trunk.position.y = rad * 0.72;
      trunk.castShadow = true;
      tg.add(trunk);

      const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(rad * 0.92, 1), leafMats[0]);
      c1.position.set(0, rad * 1.65, 0);
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(rad * 0.68, 1), leafMats[1]);
      c2.position.set(rad * 0.38, rad * 1.98, -rad * 0.16);
      c2.castShadow = true;
      const c3 = new THREE.Mesh(new THREE.IcosahedronGeometry(rad * 0.56, 1), leafMats[2]);
      c3.position.set(-rad * 0.32, rad * 2.08, rad * 0.18);
      c3.castShadow = true;
      tg.add(c1, c2, c3);
      scene.add(tg);
    }

    // 2 Animated 3D Cars Driving Along Boulevard
    const addCar = (carX: number, laneZ: number, dir: number, colorHex: string) => {
      const cg = new THREE.Group();
      cg.position.set(carX, 0.12, laneZ);
      if (dir < 0) cg.rotation.y = Math.PI;
      const bodyMat = new THREE.MeshStandardMaterial({color: colorHex, roughness: 0.34, metalness: 0.32});
      const cabMat = new THREE.MeshStandardMaterial({color: '#202630', roughness: 0.18, metalness: 0.25});
      const wheelMat = new THREE.MeshLambertMaterial({color: '#17191E'});

      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.26, 0.50), bodyMat);
      lower.position.y = 0.16;
      lower.castShadow = true;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.42), cabMat);
      cabin.position.set(-0.04, 0.38, 0);
      cabin.castShadow = true;
      cg.add(lower, cabin);

      for (const [wx, wz] of [[-0.29, -0.25], [0.29, -0.25], [-0.29, 0.25], [0.29, 0.25]]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.08, 12), wheelMat);
        w.rotation.x = Math.PI / 2;
        w.position.set(wx, 0.08, wz);
        cg.add(w);
      }
      scene.add(cg);
    };
    const car1X = -8.5 + ((lf * 0.068) % 18.0);
    const car2X = 9.0 - ((lf * 0.052) % 18.0);
    addCar(car1X, 1.28, 1, '#1E2D4A');
    addCar(car2X, 0.50, -1, '#ECEAE2');

    // Central Highlighted Mohali Plot (`px = 0.2, pz = -1.35`)
    const px = 0.2;
    const pz = -1.35;
    const pw = 2.95;
    const pd = 2.45;
    const accentHex =
      mode === 'court_alert' ? PALETTE.crimson : mode === 'verified' ? PALETTE.emerald : PALETTE.sapphireBright;
    const fenceMat = new THREE.MeshStandardMaterial({color: accentHex, roughness: 0.35, metalness: 0.2});

    const lawn = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.11, pd), grassMat);
    lawn.position.set(px, 0.055, pz);
    lawn.receiveShadow = true;
    scene.add(lawn);

    // Architectural perimeter curb & animated highlight rails
    const pTrace = isRising ? clamp01((lf - 14) / 28) : 1;
    if (pTrace > 0.02) {
      const fH = 0.13;
      const bN = new THREE.Mesh(new THREE.BoxGeometry(pw * pTrace, fH, 0.08), fenceMat);
      bN.position.set(px, 0.11, pz - pd / 2);
      const bS = bN.clone();
      bS.position.set(px, 0.11, pz + pd / 2);
      const bW = new THREE.Mesh(new THREE.BoxGeometry(0.08, fH, pd * pTrace), fenceMat);
      bW.position.set(px - pw / 2, 0.11, pz);
      const bE = bW.clone();
      bE.position.set(px + pw / 2, 0.11, pz);
      bN.castShadow = bS.castShadow = bW.castShadow = bE.castShadow = true;
      scene.add(bN, bS, bW, bE);

      for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28 * pTrace, 10), fenceMat);
        post.position.set(px + cx * (pw / 2), 0.14 * pTrace, pz + cz * (pd / 2));
        scene.add(post);
      }
    }

    // Center Floating 3D Survey Gem or Mode-Specific 3D Narrative Geometry!
    if (mode === 'owner_split') {
      const lift = spring01(lf, fps, 6, 120, 14);
      const shareCols = ['#1452D6', '#0B8562', '#D9822B', '#C93030'];
      const offs = [
        [-0.44, -0.36],
        [0.44, -0.36],
        [-0.44, 0.36],
        [0.44, 0.36],
      ];
      for (let i = 0; i < 4; i++) {
        const sLift = spring01(lf, fps, 6 + i * 5, 130, 14);
        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(1.18, 0.22, 0.96),
          new THREE.MeshStandardMaterial({color: shareCols[i], roughness: 0.3, metalness: 0.15})
        );
        slab.position.set(
          px + offs[i][0] * (0.72 + 0.34 * lift),
          0.22 + sLift * (0.48 + (i % 2) * 0.16) + Math.sin(lf * 0.08 + i) * 0.04,
          pz + offs[i][1] * (0.72 + 0.34 * lift)
        );
        slab.castShadow = true;
        scene.add(slab);
      }
    } else if (mode === 'court_alert') {
      // Orbiting 3D crimson docket rings + rising classical Courthouse Portico beside the parcel!
      for (const rIdx of [0, 1]) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(1.15 + rIdx * 0.28, 0.042, 10, 42),
          new THREE.MeshStandardMaterial({color: PALETTE.crimson, roughness: 0.28, metalness: 0.25})
        );
        ring.position.set(px, 0.95, pz);
        ring.rotation.set(0.75 + rIdx * 0.4 + lf * 0.03, lf * (0.04 - rIdx * 0.07), 0.35);
        scene.add(ring);
      }
      const chS = spring01(lf, fps, 4, 135, 14);
      const ch = new THREE.Group();
      ch.position.set(px + 2.35, 0, pz + 0.1);
      ch.scale.setScalar(clamp01(chS));
      const chMat = new THREE.MeshStandardMaterial({color: '#FAF7F0', roughness: 0.72});
      const step1 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 1.1), chMat);
      step1.position.y = 0.07;
      step1.castShadow = true;
      ch.add(step1);
      for (const cx of [-0.48, -0.16, 0.16, 0.48]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.85, 12), chMat);
        col.position.set(cx, 0.56, 0.34);
        col.castShadow = true;
        ch.add(col);
      }
      const core = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.85, 0.64), chMat);
      core.position.set(0, 0.56, -0.10);
      core.castShadow = true;
      const ped = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.46, 4), travertineMat);
      ped.rotation.y = Math.PI / 4;
      ped.scale.set(1.18, 1, 0.9);
      ped.position.set(0, 1.22, 0);
      ped.castShadow = true;
      ch.add(core, ped);
      scene.add(ch);
    } else {
      const gemRise = isRising ? clamp01(spring01(lf, fps, 36, 135, 13)) : 1;
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.28, 0),
        new THREE.MeshStandardMaterial({
          color: mode === 'verified' ? PALETTE.emerald : PALETTE.sapphireBright,
          roughness: 0.18,
          metalness: 0.42,
        })
      );
      gem.position.set(px, (0.72 + Math.sin(lf * 0.09) * 0.10) * gemRise, pz);
      gem.rotation.y = lf * 0.055;
      gem.scale.setScalar(Math.max(0.01, gemRise));
      gem.castShadow = true;
      scene.add(gem);
    }

    const url = renderThreeToDataUrl(scene, cam, rw, rh);

    // Project 3D world-space callout coordinates onto exact 1080 x stageHeightPx pixels
    const proj = callouts.map((c) => {
      const v = new THREE.Vector3(...c.worldPos);
      v.project(cam);
      const sx = (v.x * 0.5 + 0.5) * rw;
      const sy = (-v.y * 0.5 + 0.5) * rh;
      return {...c, sx, sy};
    });

    return {dataUrl: url, projected: proj};
  }, [lf, fps, stageHeightPx, zoomScale, mode, callouts]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: stageTopPx,
        height: stageHeightPx,
        pointerEvents: 'none',
        zIndex: 8,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          filter: focusBlurPx > 0.2 ? `blur(${focusBlurPx.toFixed(1)}px)` : 'none',
          maskImage: 'radial-gradient(ellipse 88% 82% at 50% 50%, black 60%, transparent 98%)',
          WebkitMaskImage: 'radial-gradient(ellipse 88% 82% at 50% 50%, black 60%, transparent 98%)',
        }}
      >
        {dataUrl && (
          <img
            src={dataUrl}
            alt="Three.js Procedural 3D Mohali Neighborhood"
            style={{width: '100%', height: '100%', objectFit: 'contain', display: 'block'}}
          />
        )}
      </div>

      {/* Live 3D-Projected Leader Pins & Crisp Architectural Callouts */}
      {focusBlurPx < 2.5 &&
        projected.map((c) => {
          const s = tactileSpring(frame, fps, startFrame + (c.appearFrame ?? 8));
          const ox = c.offsetPx?.[0] ?? 0;
          const oy = c.offsetPx?.[1] ?? -110;
          if (s <= 0.02) return null;
          return (
            <React.Fragment key={c.id}>
              {c.withLeader !== false && (
                <svg width={WIDTH} height={stageHeightPx} style={{position: 'absolute', inset: 0, opacity: s}}>
                  <line
                    x1={c.sx}
                    y1={c.sy}
                    x2={c.sx + ox}
                    y2={c.sy + oy + 20}
                    stroke={PALETTE.inkMuted}
                    strokeWidth={1.8}
                  />
                  <circle cx={c.sx} cy={c.sy} r={5.5} fill={PALETTE.sapphire} stroke="#FFFFFF" strokeWidth={2} />
                </svg>
              )}
              <div
                style={{
                  position: 'absolute',
                  left: c.sx + ox,
                  top: c.sy + oy,
                  transform: `translate(-50%, -50%) scale(${0.88 + 0.12 * s})`,
                  opacity: s,
                  padding: '9px 22px',
                  borderRadius: 12,
                  backgroundColor: '#FFFFFF',
                  border: `1.5px solid ${PALETTE.keyline}`,
                  borderBottom: `4px solid ${PALETTE.paperEdge}`,
                  fontFamily: FONT_UI,
                  fontSize: 22,
                  fontWeight: 800,
                  color: PALETTE.ink,
                  whiteSpace: 'nowrap',
                }}
              >
                <span>{c.label}</span>
                {c.accent && <span style={{color: PALETTE.sapphire, marginLeft: 8}}>{c.accent}</span>}
              </div>
            </React.Fragment>
          );
        })}
    </div>
  );
};

/**
 * 100% REAL Procedural Animated Three.js 3D Bank Vault + Shield + Parchment Deed
 * (`s04_loan` CERSAI check): wheel spins -> bolts retract -> heavy vault door swings open!
 */
export const BankVault3DStage: React.FC<{
  startFrame?: number;
  centerY: number;
  sizePx?: number;
}> = ({startFrame = 0, centerY, sizePx = 560}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lf = Math.max(0, frame - startFrame);
  const sIn = tactileSpring(frame, fps, startFrame);

  const dataUrl = useMemo(() => {
    const tex = getPbrTextures();
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(28, 1.0, 0.5, 40);
    const yaw = Math.sin(lf * 0.024) * 0.18 - 0.34;
    cam.position.set(Math.sin(yaw) * 6.4, 2.25, Math.cos(yaw) * 6.4);
    cam.lookAt(0, 0.18, 0);
    cam.updateMatrixWorld();

    scene.add(new THREE.HemisphereLight('#FFFFFF', '#E6DFD2', 1.35));
    const sun = new THREE.DirectionalLight('#FFF6E3', 1.85);
    sun.position.set(4.5, 8.0, 6.0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);
    const rim = new THREE.DirectionalLight('#DCE8FF', 0.95);
    rim.position.set(-4.5, 2.5, 5.5);
    scene.add(rim);

    const floorMat = new THREE.ShadowMaterial({opacity: 0.24});
    const gunMat = new THREE.MeshStandardMaterial({map: tex.gunmetal, roughness: 0.34, metalness: 0.62});
    const brassMat = new THREE.MeshStandardMaterial({map: tex.brass, roughness: 0.26, metalness: 0.72});
    const parchmentMat = new THREE.MeshStandardMaterial({map: tex.parchment, roughness: 0.78});
    const shieldMat = new THREE.MeshPhysicalMaterial({
      color: '#347BFF',
      transparent: true,
      opacity: 0.84,
      roughness: 0.14,
      metalness: 0.12,
    });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.25;
    floor.receiveShadow = true;
    scene.add(floor);

    const vault = new THREE.Group();
    vault.position.set(0.05, 0.12, -0.15);

    // Outer Vault Drum + Brushed Brass Bezel Collar
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.92, 36), gunMat);
    body.rotation.x = Math.PI / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    vault.add(body);

    const brassCollar = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.08, 14, 42), brassMat);
    brassCollar.position.z = 0.44;
    brassCollar.castShadow = true;
    vault.add(brassCollar);

    // 12 Machined Collar Bolts
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.08, 8), brassMat);
      b.rotation.x = Math.PI / 2;
      b.position.set(Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0.50);
      vault.add(b);
    }

    // Inner Dark Recessed Safe Cavity + Rolled Deed + Glowing Emerald Core
    const cavity = new THREE.Mesh(
      new THREE.CylinderGeometry(0.88, 0.88, 0.55, 28),
      new THREE.MeshLambertMaterial({color: '#111419'})
    );
    cavity.rotation.x = Math.PI / 2;
    cavity.position.z = 0.22;
    vault.add(cavity);

    const deedRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.72, 18), parchmentMat);
    deedRoll.rotation.z = Math.PI / 2.6;
    deedRoll.rotation.x = 0.22;
    deedRoll.position.set(0.32, -0.45, 0.88);
    deedRoll.castShadow = true;
    scene.add(deedRoll);

    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.07, 18), brassMat);
    ribbon.rotation.copy(deedRoll.rotation);
    ribbon.position.copy(deedRoll.position);
    scene.add(ribbon);

    // Hinged Vault Door Group (`wheel spins -> bolts retract -> door swings 46° open`)
    const hinge = new THREE.Group();
    hinge.position.set(1.08, 0, 0.48);
    const doorOpenT = clamp01((lf - 34) / 38);
    const doorEase = 1 - Math.pow(1 - doorOpenT, 3);
    hinge.rotation.y = doorEase * 0.82;

    const door = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.18, 32), gunMat);
    door.rotation.x = Math.PI / 2;
    door.position.set(-1.08, 0, 0);
    door.castShadow = true;
    hinge.add(door);

    // 4 Retractable Steel Bolts
    const retract = clamp01((lf - 22) / 18) * 0.24;
    for (let bi = 0; bi < 4; bi++) {
      const ba = (bi / 4) * Math.PI * 2 + Math.PI / 4;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 10), brassMat);
      bolt.rotation.z = ba + Math.PI / 2;
      const distR = 0.94 - retract;
      bolt.position.set(-1.08 + Math.cos(ba) * distR, Math.sin(ba) * distR, -0.02);
      hinge.add(bolt);
    }

    // 5-Spoke Brushed Brass Locking Wheel Spinning Smoothly
    const wheel = new THREE.Group();
    wheel.position.set(-1.08, 0, 0.14);
    const wheelSpin = clamp01(lf / 32);
    wheel.rotation.z = -(1 - Math.pow(1 - wheelSpin, 2)) * Math.PI * 1.45;
    const wRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.048, 12, 32), brassMat);
    wheel.add(wRim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16), brassMat);
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);
    for (let sp = 0; sp < 5; sp++) {
      const sa = (sp / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.82, 8), brassMat);
      spoke.rotation.z = sa;
      wheel.add(spoke);
    }
    hinge.add(wheel);
    vault.add(hinge);
    scene.add(vault);

    // Floating Extruded Translucent Sapphire Verification Shield
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 0.65);
    shieldShape.lineTo(0.50, 0.48);
    shieldShape.lineTo(0.44, -0.15);
    shieldShape.lineTo(0, -0.62);
    shieldShape.lineTo(-0.44, -0.15);
    shieldShape.lineTo(-0.50, 0.48);
    shieldShape.closePath();

    const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    shieldGeo.center();
    const shield = new THREE.Mesh(shieldGeo, shieldMat);
    shield.scale.setScalar(0.76);
    shield.position.set(-0.76, -0.18 + Math.sin(lf * 0.08) * 0.05, 0.96);
    shield.rotation.y = 0.28 + Math.sin(lf * 0.04) * 0.14;
    shield.castShadow = true;
    scene.add(shield);

    return renderThreeToDataUrl(scene, cam, 820, 820);
  }, [lf]);

  return (
    <div
      style={{
        position: 'absolute',
        left: (WIDTH - sizePx) / 2,
        top: centerY - sizePx / 2,
        width: sizePx,
        height: sizePx,
        opacity: sIn,
        transform: `scale(${0.88 + 0.12 * sIn})`,
        pointerEvents: 'none',
        zIndex: 18,
      }}
    >
      {dataUrl && (
        <img
          src={dataUrl}
          alt="3D Open Bank Vault"
          style={{width: '100%', height: '100%', objectFit: 'contain', display: 'block'}}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 4,
          textAlign: 'center',
          fontFamily: FONT_MONO,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: 3.4,
          color: PALETTE.inkMuted,
        }}
      >
        CENTRAL REGISTRY  ·  MORTGAGE SCAN
      </div>
    </div>
  );
};

/**
 * 100% REAL Procedural Animated Three.js 3D Brass Scales + Striking Walnut Gavel + Wax-Sealed Deed
 * (`s05_warn`: beam settles to balance -> walnut gavel raises & strikes block -> emerald seal pops!).
 */
export const LegalVerify3DStage: React.FC<{
  startFrame?: number;
  strikeDelay?: number;
  centerY: number;
  sizePx?: number;
}> = ({startFrame = 0, strikeDelay = 24, centerY, sizePx = 560}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lf = Math.max(0, frame - startFrame);
  const sIn = tactileSpring(frame, fps, startFrame);

  const dataUrl = useMemo(() => {
    const tex = getPbrTextures();
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(27, 1.0, 0.5, 40);
    const orbit = Math.sin(lf * 0.022) * 0.14;
    cam.position.set(Math.sin(orbit) * 6.5, 2.35, Math.cos(orbit) * 6.5);
    cam.lookAt(0, 0.15, 0);
    cam.updateMatrixWorld();

    scene.add(new THREE.HemisphereLight('#FFFFFF', '#E6DFD2', 1.45));
    const sun = new THREE.DirectionalLight('#FFF6E3', 1.85);
    sun.position.set(4.5, 8.5, 5.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);
    const fill = new THREE.DirectionalLight('#FFEED4', 0.72);
    fill.position.set(-4.5, 3.0, 5.0);
    scene.add(fill);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({opacity: 0.24})
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.85;
    floor.receiveShadow = true;
    scene.add(floor);

    const brassMat = new THREE.MeshStandardMaterial({map: tex.brass, roughness: 0.26, metalness: 0.72});
    const woodMat = new THREE.MeshStandardMaterial({map: tex.wood, roughness: 0.48});
    const parchmentMat = new THREE.MeshStandardMaterial({map: tex.parchment, roughness: 0.8});
    const sealMat = new THREE.MeshStandardMaterial({color: PALETTE.emerald, roughness: 0.35, metalness: 0.18});

    // 1. Brass Balance Scales of Justice (damped oscillation settling at equilibrium)
    const scales = new THREE.Group();
    scales.position.set(0.32, -0.85, -0.25);

    const base1 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.14, 28), brassMat);
    base1.position.y = 0.07;
    base1.castShadow = true;
    const base2 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 0.12, 24), brassMat);
    base2.position.y = 0.20;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 1.55, 16), brassMat);
    pillar.position.y = 0.98;
    pillar.castShadow = true;
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), brassMat);
    finial.position.y = 1.84;
    scales.add(base1, base2, pillar, finial);

    const tilt = Math.sin(lf * 0.16) * Math.exp(-lf * 0.032) * 0.26;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.065, 0.065), brassMat);
    beam.position.y = 1.66;
    beam.rotation.z = tilt;
    beam.castShadow = true;
    scales.add(beam);

    for (const side of [-1, 1]) {
      const endX = side * 0.82;
      const endY = 1.66 + Math.sin(tilt) * endX;
      const hang = new THREE.Group();
      hang.position.set(endX, endY, 0);

      for (const ang of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.72, 6), brassMat);
        cord.position.set(Math.cos(ang) * 0.11, -0.35, Math.sin(ang) * 0.11);
        cord.rotation.z = -Math.cos(ang) * 0.24;
        cord.rotation.x = Math.sin(ang) * 0.24;
        hang.add(cord);
      }
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.18, 0.07, 24), brassMat);
      pan.position.y = -0.68;
      pan.castShadow = true;
      hang.add(pan);
      scales.add(hang);
    }
    scene.add(scales);

    // 2. Walnut Sounding Block + Physically Striking 3D Gavel
    const block = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.16, 26), woodMat);
    block.position.set(-0.78, -0.77, 0.45);
    block.castShadow = true;
    scene.add(block);

    const pivot = new THREE.Group();
    pivot.position.set(-0.20, -0.60, 0.45);
    let swing = 0.08;
    if (lf < strikeDelay) {
      const riseT = clamp01(lf / Math.max(1, strikeDelay - 6));
      swing = -0.62 * Math.sin((riseT * Math.PI) / 2);
    } else if (lf < strikeDelay + 8) {
      const downT = clamp01((lf - strikeDelay) / 6);
      swing = -0.62 + 0.72 * (1 - Math.pow(1 - downT, 2));
    } else {
      const reb = lf - (strikeDelay + 8);
      swing = 0.10 + Math.sin(reb * 0.35) * Math.exp(-reb * 0.22) * 0.08;
    }
    pivot.rotation.z = swing;

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.048, 1.05, 12), woodMat);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.48, 0, 0);
    handle.castShadow = true;
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.56, 20), woodMat);
    head.rotation.x = Math.PI / 2;
    head.position.set(-0.82, 0, 0);
    head.castShadow = true;
    const bandA = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.022, 10, 24), brassMat);
    bandA.position.set(-0.82, 0, 0.18);
    const bandB = bandA.clone();
    bandB.position.set(-0.82, 0, -0.18);
    pivot.add(handle, head, bandA, bandB);
    scene.add(pivot);

    // Expanding shockwave ring on gavel strike!
    if (lf >= strikeDelay + 4 && lf < strikeDelay + 34) {
      const wt = (lf - (strikeDelay + 4)) / 30;
      const shock = new THREE.Mesh(
        new THREE.RingGeometry(0.45 + wt * 0.95, 0.52 + wt * 0.95, 36),
        new THREE.MeshBasicMaterial({color: PALETTE.emerald, side: THREE.DoubleSide, transparent: true, opacity: (1 - wt) * 0.65})
      );
      shock.rotation.x = -Math.PI / 2;
      shock.position.set(-0.78, -0.83, 0.45);
      scene.add(shock);
    }

    // 3. Registry Parchment Sheet + Emerald Wax Seal Stamping Post-Strike
    const deed = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.03, 0.86), parchmentMat);
    deed.position.set(0.55, -0.835, 0.68);
    deed.rotation.y = -0.22;
    deed.castShadow = true;
    deed.receiveShadow = true;
    scene.add(deed);

    const sealPop = lf >= strikeDelay + 4 ? clamp01(spring01(lf, fps, strikeDelay + 4, 180, 12)) : 0;
    if (sealPop > 0.05) {
      const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.045, 18), sealMat);
      seal.position.set(0.75, -0.80, 0.80);
      seal.scale.setScalar(sealPop);
      scene.add(seal);
    }

    return renderThreeToDataUrl(scene, cam, 820, 820);
  }, [lf, fps, strikeDelay]);

  return (
    <div
      style={{
        position: 'absolute',
        left: (WIDTH - sizePx) / 2,
        top: centerY - sizePx / 2,
        width: sizePx,
        height: sizePx,
        opacity: sIn,
        transform: `scale(${0.88 + 0.12 * sIn})`,
        pointerEvents: 'none',
        zIndex: 18,
      }}
    >
      {dataUrl && (
        <img
          src={dataUrl}
          alt="3D Brass Scales and Walnut Gavel"
          style={{width: '100%', height: '100%', objectFit: 'contain', display: 'block'}}
        />
      )}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 4,
          textAlign: 'center',
          fontFamily: FONT_MONO,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: 3.4,
          color: PALETTE.inkMuted,
        }}
      >
        BEFORE REGISTRY  ·  LAWYER TITLE VERIFY
      </div>
    </div>
  );
};
