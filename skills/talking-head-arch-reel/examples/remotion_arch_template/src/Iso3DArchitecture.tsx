import React, {useEffect, useRef} from 'react';
import {useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {
  FONT_MONO,
  FONT_NUM,
  FONT_SANS,
  HEIGHT,
  PALETTE,
  WIDTH,
  bounceSpring,
  clamp01,
  easeInOutCubic,
  lerp,
  snappySpring,
} from './designSystem';

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  dist: number;
  visible: boolean;
}

interface Callout3D {
  anchor: [number, number, number];
  title: string;
  sub: string;
  badge: string;
  accent?: boolean;
  side: -1 | 1;
  alpha: number;
}

// ============================================================================
// DETERMINISTIC SEEDED PROCEDURAL ARCHITECTURAL CANVAS TEXTURE CACHE (v3 HERO LOOK)
// Hero reference: hero_banner_img63.jpg (Pearl-white balconies, sky-sapphire glass,
// warm amber under-balcony LED coves & occupied interiors, wood/brass pergolas)
// ============================================================================
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ArchCanvasKit {
  glassColor: HTMLCanvasElement;
  glassEmissive: HTMLCanvasElement;
  travertine: HTMLCanvasElement;
  goldMetal: HTMLCanvasElement;
  water: HTMLCanvasElement;
  park: HTMLCanvasElement;
  road: HTMLCanvasElement;
}

let cachedArchKit: ArchCanvasKit | null = null;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function getArchCanvasKit(): ArchCanvasKit {
  if (cachedArchKit) return cachedArchKit;
  const rand = mulberry32(881294);

  // 1) Sky-Sapphire Reflective Curtain-Wall Glass + Warm Golden Interior Suite Glow
  const [glassColor, gCtx] = makeCanvas(512, 512);
  const [glassEmissive, eCtx] = makeCanvas(512, 512);

  gCtx.fillStyle = '#25506F';
  gCtx.fillRect(0, 0, 512, 512);
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, 512, 512);

  const cols = 16;
  const rows = 8;
  const cw = 512 / cols;
  const rh = 512 / rows;

  for (let r = 0; r < rows; r++) {
    // Architectural structural spandrel band + bright gold reveal line
    gCtx.fillStyle = '#152E42';
    gCtx.fillRect(0, r * rh, 512, 9);
    gCtx.fillStyle = '#89A3B8';
    gCtx.fillRect(0, r * rh + 9, 512, 2);

    for (let c = 0; c < cols; c++) {
      const x = c * cw + 2;
      const y = r * rh + 11;
      const w = cw - 4;
      const h = rh - 13;
      const v = rand();

      // Rich sky-sapphire architectural curtain-wall pane variation
      gCtx.fillStyle = v > 0.68 ? '#417FA8' : v > 0.34 ? '#32678C' : '#244F6E';
      gCtx.fillRect(x, y, w, h);

      // Diagonal twilight sky sheen highlight band
      if ((r + c) % 3 === 0) {
        gCtx.fillStyle = 'rgba(218, 238, 252, 0.22)';
        gCtx.fillRect(x + 2, y + 2, 5, h - 4);
      }

      // Warm golden luxury suite interior illumination (~48% active suites)
      const lit = rand();
      if (lit > 0.52) {
        const warmth = lit > 0.84 ? '#FFD68A' : lit > 0.68 ? '#FFB94B' : '#D98E2B';
        eCtx.fillStyle = warmth;
        eCtx.fillRect(x + 2, y + 4, w - 4, h - 8);
        eCtx.fillStyle = '#FFF0C2';
        eCtx.fillRect(x + 3, y + 4, w - 6, 6);
      }

      // Crisp anodized platinum mullion bar
      gCtx.fillStyle = '#8CA0B0';
      gCtx.fillRect(c * cw, r * rh, 2, rh);
    }
  }

  // 2) Pearl-White Sculpted Balcony Stone / Travertine (#F4F5F7)
  const [travertine, tCtx] = makeCanvas(256, 256);
  tCtx.fillStyle = '#F4F5F7';
  tCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) {
    tCtx.fillStyle = i % 2 === 0 ? '#E8ECEF' : '#FFFFFF';
    tCtx.fillRect(rand() * 240, rand() * 240, 18 + rand() * 32, 4 + rand() * 7);
  }
  tCtx.strokeStyle = '#D5DBE2';
  tCtx.lineWidth = 1.2;
  for (let y = 0; y < 256; y += 32) {
    tCtx.beginPath();
    tCtx.moveTo(0, y);
    tCtx.lineTo(256, y);
    tCtx.stroke();
  }

  // 3) Illuminated Warm Champagne-Gold Balcony Soffits & Louvers (#FFB94B / #F4C86A)
  const [goldMetal, mCtx] = makeCanvas(256, 256);
  mCtx.fillStyle = '#E8AF45';
  mCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) {
    mCtx.fillStyle = y % 8 === 0 ? '#FFD074' : '#C98A28';
    mCtx.fillRect(0, y, 256, 2);
  }

  // 4) Turquoise Infinity Pool & Lazy River Texture
  const [water, wCtx] = makeCanvas(512, 512);
  wCtx.fillStyle = '#1E7F94';
  wCtx.fillRect(0, 0, 512, 512);
  wCtx.strokeStyle = 'rgba(170, 238, 248, 0.28)';
  wCtx.lineWidth = 1.2;
  for (let i = 0; i <= 512; i += 32) {
    wCtx.beginPath();
    wCtx.moveTo(i, 0);
    wCtx.lineTo(i, 512);
    wCtx.stroke();
    wCtx.beginPath();
    wCtx.moveTo(0, i);
    wCtx.lineTo(512, i);
    wCtx.stroke();
  }
  for (let i = 0; i < 140; i++) {
    wCtx.fillStyle = i % 3 === 0 ? 'rgba(135, 228, 242, 0.28)' : 'rgba(18, 92, 110, 0.30)';
    wCtx.fillRect(rand() * 480, rand() * 480, 14 + rand() * 34, 4 + rand() * 12);
  }

  // 5) 18-Acre Sapphire-Emerald Architectural Parkland Baseplate
  const [park, pCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = '#143E39';
  pCtx.fillRect(0, 0, 512, 512);
  pCtx.strokeStyle = '#1E5951';
  pCtx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    pCtx.beginPath();
    pCtx.moveTo(i, 0);
    pCtx.lineTo(i, 512);
    pCtx.stroke();
    pCtx.beginPath();
    pCtx.moveTo(0, i);
    pCtx.lineTo(512, i);
    pCtx.stroke();
  }
  // Travertine stone pedestrian plaza walkways
  pCtx.fillStyle = '#9C9486';
  pCtx.fillRect(236, 0, 40, 512);
  pCtx.fillRect(0, 242, 512, 28);
  pCtx.fillStyle = '#CFC7B7';
  pCtx.fillRect(240, 0, 32, 512);

  // 6) 200-Ft Sector 88 Road Texture
  const [road, rCtx] = makeCanvas(512, 128);
  rCtx.fillStyle = '#14171D';
  rCtx.fillRect(0, 0, 512, 128);
  rCtx.fillStyle = '#C9BFA9';
  rCtx.fillRect(0, 0, 512, 8);
  rCtx.fillRect(0, 120, 512, 8);
  rCtx.fillStyle = '#F4C86A';
  for (let x = 16; x < 512; x += 48) {
    rCtx.fillRect(x, 61, 28, 6);
  }

  cachedArchKit = {glassColor, glassEmissive, travertine, goldMetal, water, park, road};
  return cachedArchKit;
}

function makeCanvasTex(src: HTMLCanvasElement, repeatX = 1, repeatY = 1, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(src);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function projectPoint(camera: THREE.PerspectiveCamera, [x, y, z]: [number, number, number]): ProjectedPoint {
  const camPos = camera.position;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  const worldPt = new THREE.Vector3(x, y, z);
  const dist = worldPt.clone().sub(camPos).dot(forward);
  const ndc = worldPt.project(camera);
  return {
    x: (ndc.x * 0.5 + 0.5) * WIDTH,
    y: (-ndc.y * 0.5 + 0.5) * HEIGHT,
    z: ndc.z,
    dist,
    visible: dist > 0.2 && ndc.z >= -1 && ndc.z <= 1,
  };
}

/**
 * Draws crisp non-overlapping 3D-tracked callout cards (`o───` with dark obsidian casing)
 * strictly clear of top masthead & bottom subtitle rail (y = 1100..1360).
 */
function drawCalloutsOverlay(
  ctx: CanvasRenderingContext2D,
  camera: THREE.PerspectiveCamera,
  callouts: Callout3D[],
  startY = 1135,
  cardW = 420,
  cardH = 88,
  rowGap = 28,
  clearBefore = true
) {
  if (clearBefore) ctx.clearRect(0, 0, WIDTH, HEIGHT);
  let leftSlot = 0;
  let rightSlot = 0;

  callouts.forEach((c) => {
    if (c.alpha <= 0.02) return;
    const p = projectPoint(camera, c.anchor);
    if (!p.visible) return;

    const slotIdx = c.side < 0 ? leftSlot++ : rightSlot++;
    const cardX = c.side < 0 ? 60 : WIDTH - 60 - cardW;
    const cardY = startY + slotIdx * (cardH + rowGap);
    const attachX = c.side < 0 ? cardX + cardW : cardX;
    const attachY = cardY + cardH * 0.5;
    const midY = Math.min(attachY - 18, Math.max(p.y + 24, lerp(p.y, attachY, 0.55)));
    const elbowX = lerp(attachX, p.x, 0.42);

    ctx.save();
    ctx.globalAlpha = c.alpha;

    // Leader line o─── with espresso/obsidian casing
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x, midY);
    ctx.lineTo(elbowX, attachY);
    ctx.lineTo(attachX, attachY);
    ctx.strokeStyle = PALETTE.obsidian;
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.strokeStyle = c.accent ? PALETTE.goldBright : PALETTE.ivory;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Anchor target reticle
    ctx.fillStyle = c.accent ? PALETTE.goldBright : PALETTE.ivory;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.obsidian;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Rich Peacock / Espresso matte architectural plaque
    ctx.fillStyle = c.accent ? PALETTE.espresso : PALETTE.peacockDeep;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = c.accent ? PALETTE.goldBright : PALETTE.peacockBright;
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    // Left accent bar
    ctx.fillStyle = c.accent ? PALETTE.goldBright : PALETTE.ivory;
    ctx.fillRect(cardX, cardY, 8, cardH);

    // Badge pill
    ctx.font = `700 11px "${FONT_MONO}", monospace`;
    const bw = ctx.measureText(c.badge).width + 16;
    ctx.fillStyle = c.accent ? PALETTE.goldBright : PALETTE.ivory;
    ctx.fillRect(cardX + cardW - bw - 12, cardY + 12, bw, 20);
    ctx.fillStyle = PALETTE.espresso;
    ctx.fillText(c.badge, cardX + cardW - bw - 4, cardY + 26);

    // Title
    ctx.fillStyle = PALETTE.ivory;
    ctx.font = `700 19px "${FONT_NUM}", sans-serif`;
    ctx.fillText(c.title, cardX + 20, cardY + 37);

    // Sub
    ctx.fillStyle = c.accent ? '#D6CEBE' : '#B8D4DC';
    ctx.font = `700 13.5px "${FONT_SANS}", sans-serif`;
    ctx.fillText(c.sub, cardX + 20, cardY + 64);

    ctx.restore();
  });
}

/**
 * Draws camera-tracked Three.js WebGL twilight dusk sky backdrop behind Plane 1 monumental type
 * (ShaderMaterial GLSL sky gradient: Deep Indigo zenith -> Peacock Twilight -> Warm Amber Horizon + subtle stars).
 */
function useTwilightSkyRenderer(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const skyRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    uniforms: {uHorizonY: {value: number}; uRoll: {value: number}; uTime: {value: number}};
    disposables: Array<{dispose: () => void}>;
  } | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const renderer = new THREE.WebGLRenderer({
      canvas: c,
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(WIDTH, HEIGHT, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const uniforms = {
      uHorizonY: {value: 0.34},
      uRoll: {value: 0},
      uTime: {value: 0},
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uHorizonY;
        uniform float uRoll;
        uniform float uTime;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        void main() {
          vec2 p = vUv - vec2(0.5);
          float cs = cos(uRoll);
          float sn = sin(uRoll);
          float ry = p.x * sn + p.y * cs + 0.5;

          // Keep warm twilight glow comfortably behind building silhouettes (never a sharp cutoff across upper Monument Type!)
          float hor = clamp(uHorizonY * 0.56, 0.26, 0.48);
          float hSky = smoothstep(hor - 0.14, 0.96, ry);
          float amberBloom = exp(-pow((ry - (hor + 0.05)) / 0.22, 2.0));
          float goldHaze = exp(-pow((ry - hor) / 0.11, 2.0));

          vec3 zenith = vec3(0.031, 0.047, 0.098);   // Deep twilight indigo #080C19
          vec3 midSky = vec3(0.075, 0.215, 0.310);   // Peacock dusk #13374F
          vec3 warmGlow = vec3(0.680, 0.405, 0.165); // Soft dusk amber #AD672A
          vec3 goldRim = vec3(0.955, 0.785, 0.415);  // Champagne twilight horizon #F4C86A
          vec3 earth = vec3(0.045, 0.042, 0.055);    // Dark twilight ground

          vec3 col = mix(earth, midSky, smoothstep(hor - 0.22, hor + 0.18, ry));
          col = mix(col, zenith, smoothstep(0.45, 0.96, hSky));
          col = mix(col, warmGlow, amberBloom * 0.62);
          col += goldRim * goldHaze * 0.24;

          // Crisp micro stars in high zenith
          vec2 g = floor(vUv * vec2(220.0, 380.0));
          float st = hash(g);
          if (st > 0.9965 && ry > 0.62) {
            float tw = 0.55 + 0.45 * sin(uTime * 1.4 + st * 40.0);
            col += vec3(0.96, 0.89, 0.72) * tw * smoothstep(0.62, 0.92, ry);
          }

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const geo = new THREE.PlaneGeometry(2, 2);
    const quad = new THREE.Mesh(geo, mat);
    scene.add(quad);

    skyRef.current = {renderer, scene, camera, uniforms, disposables: [geo, mat]};
    return () => {
      skyRef.current?.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      skyRef.current = null;
    };
  }, [canvasRef]);

  return skyRef;
}

// ============================================================================
// 1. REAL THREE.JS WEBGL RISING S+31 TOWERS STAGE (TWILIGHT DUSK v3)
// Two camera modes:
//   'flash': dramatic low-angle worm's-eye rise (EL. 0 -> S+22), fast 43f window
//   'crown': elevated 3/4 crown orbit locking S+22 -> S+31 roof pergola & skyview decks
// ============================================================================
interface TowerFloorItem {
  group: THREE.Group;
  delay: number;
  targetY: number;
}

export const RisingTowers3DStage: React.FC<{
  localFrame: number;
  durationFrames: number;
  mode?: 'flash' | 'crown';
  backdrop?: React.ReactNode;
}> = ({localFrame, durationFrames, mode = 'crown', backdrop}) => {
  const {fps} = useVideoConfig();
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hudCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hudTextRef = useRef<HTMLSpanElement | null>(null);

  const skyRef = useTwilightSkyRenderer(skyCanvasRef);

  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    podiumGroup: THREE.Group;
    cores: Array<{mesh: THREE.Mesh; baseH: number; baseY: number; delay: number}>;
    floors: TowerFloorItem[];
    crowns: Array<{group: THREE.Group; delay: number; targetY: number}>;
    disposables: Array<{dispose: () => void}>;
  } | null>(null);

  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(WIDTH, HEIGHT, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.1, 140);

    // Twilight architectural lighting: cool indigo skylight + warm golden sunset key + warm underglow
    const ambient = new THREE.HemisphereLight(0x88b4db, 0x261d14, 1.15);
    const keyLight = new THREE.DirectionalLight(0xffdfb0, 1.85);
    keyLight.position.set(8, 12, 11);
    const rimLight = new THREE.DirectionalLight(0x5299c7, 0.95);
    rimLight.position.set(-10, 14, -8);
    scene.add(ambient, keyLight, rimLight);

    const kit = getArchCanvasKit();
    const disposables: Array<{dispose: () => void}> = [];
    const track = <T extends {dispose: () => void}>(x: T): T => {
      disposables.push(x);
      return x;
    };

    const texGlass = track(makeCanvasTex(kit.glassColor, 2, 4, true));
    const texGlassEmit = track(makeCanvasTex(kit.glassEmissive, 2, 4, true));
    const texTrav = track(makeCanvasTex(kit.travertine, 2, 2, true));
    const texGold = track(makeCanvasTex(kit.goldMetal, 2, 1, true));
    const texWater = track(makeCanvasTex(kit.water, 3, 2, true));
    const texPark = track(makeCanvasTex(kit.park, 3, 3, true));

    const matGlassCore = track(
      new THREE.MeshStandardMaterial({
        map: texGlass,
        emissiveMap: texGlassEmit,
        emissive: new THREE.Color(0xffcf7a),
        emissiveIntensity: 0.92,
        roughness: 0.18,
        metalness: 0.55,
      })
    );
    const matPearlSlab = track(
      new THREE.MeshStandardMaterial({
        map: texTrav,
        color: 0xf4f5f7,
        roughness: 0.42,
        metalness: 0.1,
      })
    );
    const matGoldenSoffit = track(
      new THREE.MeshStandardMaterial({
        map: texGold,
        emissive: new THREE.Color(0xffb94b),
        emissiveIntensity: 0.42,
        roughness: 0.28,
        metalness: 0.72,
      })
    );
    const matBalustrade = track(
      new THREE.MeshStandardMaterial({
        color: 0x56a3cc,
        roughness: 0.12,
        metalness: 0.45,
        transparent: true,
        opacity: 0.42,
      })
    );
    const matWater = track(
      new THREE.MeshStandardMaterial({
        map: texWater,
        emissive: new THREE.Color(0x165e73),
        emissiveIntensity: 0.25,
        roughness: 0.1,
        metalness: 0.35,
      })
    );
    const matPark = track(
      new THREE.MeshStandardMaterial({
        map: texPark,
        roughness: 0.85,
        metalness: 0.04,
      })
    );
    const matPlinth = track(
      new THREE.MeshStandardMaterial({
        color: 0x16171f,
        roughness: 0.65,
        metalness: 0.18,
      })
    );

    const grid = new THREE.GridHelper(24, 24, 0x3b4858, 0x1d232d);
    grid.position.y = -2.42;
    scene.add(grid);

    const podiumGroup = new THREE.Group();
    const baseY = -2.1;
    const plinthMesh = new THREE.Mesh(track(new THREE.BoxGeometry(7.2, 0.55, 5.2)), matPlinth);
    plinthMesh.position.set(0, baseY - 0.02, 0);
    const parkDeck = new THREE.Mesh(track(new THREE.BoxGeometry(6.6, 0.12, 4.6)), matPark);
    parkDeck.position.set(0, baseY + 0.31, 0);
    const poolMesh = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.08, 1.45)), matWater);
    poolMesh.position.set(0, baseY + 0.36, 1.42);
    const poolCoping = new THREE.Mesh(track(new THREE.BoxGeometry(4.65, 0.05, 1.65)), matGoldenSoffit);
    poolCoping.position.set(0, baseY + 0.33, 1.42);

    podiumGroup.add(plinthMesh, parkDeck, poolCoping, poolMesh);
    scene.add(podiumGroup);

    const towerSpecs = [
      {x: -1.45, z: -0.35, w: 1.38, d: 1.18, storeys: 22, delay: 2},
      {x: 0.0, z: 0.22, w: 1.54, d: 1.32, storeys: 25, delay: 0},
      {x: 1.45, z: -0.42, w: 1.38, d: 1.18, storeys: 20, delay: 4},
    ];

    const floorPitch = 0.24;
    const startFloorY = baseY + 0.38;
    const cores: Array<{mesh: THREE.Mesh; baseH: number; baseY: number; delay: number}> = [];
    const floors: TowerFloorItem[] = [];
    const crowns: Array<{group: THREE.Group; delay: number; targetY: number}> = [];

    towerSpecs.forEach((spec) => {
      const totalH = spec.storeys * floorPitch;
      const coreGeo = track(new THREE.BoxGeometry(spec.w * 0.82, totalH, spec.d * 0.82));
      const coreMesh = new THREE.Mesh(coreGeo, matGlassCore);
      coreMesh.position.set(spec.x, startFloorY + totalH * 0.5, spec.z);
      scene.add(coreMesh);
      cores.push({mesh: coreMesh, baseH: totalH, baseY: startFloorY, delay: spec.delay});

      const slabGeo = track(new THREE.BoxGeometry(spec.w * 1.18, 0.054, spec.d * 1.18));
      const soffitGeo = track(new THREE.BoxGeometry(spec.w * 1.14, 0.032, spec.d * 1.14));
      const railGeo = track(new THREE.BoxGeometry(spec.w * 1.17, 0.058, spec.d * 1.17));

      for (let s = 1; s <= spec.storeys; s++) {
        const fg = new THREE.Group();
        const slab = new THREE.Mesh(slabGeo, matPearlSlab);
        const soffit = new THREE.Mesh(soffitGeo, matGoldenSoffit);
        soffit.position.y = -0.04;
        const rail = new THREE.Mesh(railGeo, matBalustrade);
        rail.position.y = 0.052;
        fg.add(slab, soffit, rail);
        const ty = startFloorY + s * floorPitch;
        fg.position.set(spec.x, ty, spec.z);
        scene.add(fg);
        floors.push({group: fg, delay: spec.delay + s * 0.55, targetY: ty});
      }

      const crownY = startFloorY + spec.storeys * floorPitch + 0.04;
      const cg = new THREE.Group();
      const pentBox = new THREE.Mesh(track(new THREE.BoxGeometry(spec.w * 0.72, 0.24, spec.d * 0.72)), matGlassCore);
      pentBox.position.y = 0.12;
      const roofTop = new THREE.Mesh(track(new THREE.BoxGeometry(spec.w * 1.16, 0.06, spec.d * 1.16)), matGoldenSoffit);
      roofTop.position.y = 0.26;
      const pergolaRing = new THREE.Mesh(track(new THREE.BoxGeometry(spec.w * 1.24, 0.04, spec.d * 1.24)), matPearlSlab);
      pergolaRing.position.y = 0.32;
      cg.add(pentBox, roofTop, pergolaRing);

      const slatGeo = track(new THREE.BoxGeometry(spec.w * 1.18, 0.045, 0.06));
      for (let k = -2; k <= 2; k++) {
        const slat = new THREE.Mesh(slatGeo, matGoldenSoffit);
        slat.position.set(0, 0.36, k * (spec.d * 0.21));
        cg.add(slat);
      }
      cg.position.set(spec.x, crownY, spec.z);
      scene.add(cg);
      crowns.push({group: cg, delay: spec.delay + spec.storeys * 0.55 + 4, targetY: crownY});
    });

    engineRef.current = {renderer, scene, camera, podiumGroup, cores, floors, crowns, disposables};
    return () => {
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;

    const u = clamp01(localFrame / Math.max(1, durationFrames));
    const easeU = easeInOutCubic(u);

    let camPos: [number, number, number];
    let camTarget: [number, number, number];
    let fov: number;
    let roll: number;

    if (mode === 'flash') {
      const angle = lerp(-0.34, 0.22, easeU);
      const radius = lerp(7.8, 6.4, easeU);
      const camY = lerp(-0.6, 1.35, easeU);
      fov = lerp(48, 44, easeU);
      roll = lerp(-0.045, 0.025, easeU);
      camPos = [Math.sin(angle) * radius, camY, Math.cos(angle) * radius];
      camTarget = [0, lerp(1.0, 2.25, easeU), 0];
    } else {
      const angle = lerp(0.56, 0.14, easeU);
      const radius = lerp(8.4, 7.1, easeU);
      const camY = lerp(8.3, 6.9, easeU);
      fov = lerp(38, 34, easeU);
      roll = lerp(0.035, -0.015, easeU);
      camPos = [Math.sin(angle) * radius, camY, Math.cos(angle) * radius];
      camTarget = [0, lerp(3.15, 3.65, easeU), 0];
    }

    eng.camera.fov = fov;
    eng.camera.position.set(camPos[0], camPos[1], camPos[2]);
    eng.camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    eng.camera.lookAt(camTarget[0], camTarget[1], camTarget[2]);
    eng.camera.updateMatrixWorld(true);
    eng.camera.updateProjectionMatrix();

    // Update sky shader horizon aligned to 3D camera pitch & roll
    if (skyRef.current) {
      const horPt = projectPoint(eng.camera, [0, -1.8, -32]);
      const hUv = clamp01(1 - horPt.y / HEIGHT);
      skyRef.current.uniforms.uHorizonY.value = hUv;
      skyRef.current.uniforms.uRoll.value = roll;
      skyRef.current.uniforms.uTime.value = localFrame / fps;
      skyRef.current.renderer.render(skyRef.current.scene, skyRef.current.camera);
    }

    const podiumScale = mode === 'crown' ? 1 : snappySpring(localFrame, fps, 0);
    eng.podiumGroup.scale.set(podiumScale, podiumScale, podiumScale);

    eng.cores.forEach((c) => {
      const p = mode === 'crown' ? 1 : snappySpring(localFrame, fps, c.delay);
      const scY = Math.max(0.01, p);
      c.mesh.scale.set(1, scY, 1);
      c.mesh.position.y = c.baseY + c.baseH * scY * 0.5;
    });

    eng.floors.forEach((f, idx) => {
      let p = 1;
      if (mode === 'flash') {
        p = snappySpring(localFrame, fps, f.delay);
      } else {
        const isUpper = idx % 25 >= 15;
        p = isUpper ? snappySpring(localFrame, fps, (idx % 25) - 14) : 1;
      }
      f.group.visible = p > 0.03;
      f.group.scale.set(0.92 + 0.08 * p, 1, 0.92 + 0.08 * p);
      f.group.position.y = f.targetY - (1 - p) * 0.3;
    });

    eng.crowns.forEach((cr, i) => {
      const p = mode === 'flash' ? snappySpring(localFrame, fps, cr.delay) : bounceSpring(localFrame, fps, 14 + i * 5);
      cr.group.visible = p > 0.03;
      cr.group.scale.set(p, p, p);
      cr.group.position.y = cr.targetY - (1 - p) * 0.25;
    });

    eng.renderer.render(eng.scene, eng.camera);

    const hudCanvas = hudCanvasRef.current;
    if (hudCanvas) {
      const ctx = hudCanvas.getContext('2d');
      if (ctx) {
        const callouts: Callout3D[] =
          mode === 'flash'
            ? [
                {
                  anchor: [-1.45, 2.65, -0.35],
                  title: 'PODIUM TO S+22 RISE',
                  sub: 'Sky-Sapphire Curtain Wall & Water Deck',
                  badge: 'PHASE 01',
                  accent: true,
                  side: -1,
                  alpha: snappySpring(localFrame, fps, 6),
                },
                {
                  anchor: [0.0, 2.35, 0.22],
                  title: 'WARM GOLDEN SOFFITS',
                  sub: 'Pearl-White Slabs & Vertical Fins',
                  badge: 'MULLIONS',
                  accent: false,
                  side: 1,
                  alpha: snappySpring(localFrame, fps, 12),
                },
              ]
            : [
                {
                  anchor: [-1.45, 3.85, -0.35],
                  title: 'STILT + 31 FLOORS',
                  sub: 'Illuminated Roof Pergolas & Skyview Decks',
                  badge: 'CROWN LOCK',
                  accent: true,
                  side: -1,
                  alpha: snappySpring(localFrame, fps, 12),
                },
                {
                  anchor: [0.0, 4.35, 0.22],
                  title: 'WRAP-AROUND DECKS',
                  sub: 'Sapphire Balustrades & Travertine Slabs',
                  badge: 'S+31',
                  accent: false,
                  side: 1,
                  alpha: snappySpring(localFrame, fps, 20),
                },
              ];
        drawCalloutsOverlay(ctx, eng.camera, callouts, 1140, 424, 88, 28, true);

        // Floating 3D-tracked architectural elevation gauge ticks (EL. 0 -> +340 FT)
        const gaugeP = snappySpring(localFrame, fps, 6);
        const ticks: Array<{world: [number, number, number]; label: string}> = [
          {world: [0.95, -1.7, 1.05], label: 'EL. 0'},
          {world: [0.95, 0.4, 1.05], label: '+120 FT'},
          {world: [0.95, 2.5, 1.05], label: '+240 FT'},
          {world: [0.95, 4.4, 1.05], label: '+340 FT // S+31'},
        ];
        ctx.save();
        ctx.globalAlpha = gaugeP * 0.92;
        ticks.forEach((tk) => {
          const pt = projectPoint(eng.camera, tk.world);
          if (!pt.visible || pt.y < 190 || pt.y > 1060 || pt.x < 70 || pt.x > 960) return;
          ctx.fillStyle = PALETTE.goldBright;
          ctx.fillRect(pt.x, pt.y - 1, 18, 2);
          ctx.fillStyle = 'rgba(7, 5, 8, 0.82)';
          ctx.fillRect(pt.x + 22, pt.y - 11, ctx.measureText(tk.label).width + 24, 22);
          ctx.strokeStyle = PALETTE.gold;
          ctx.lineWidth = 1;
          ctx.strokeRect(pt.x + 22, pt.y - 11, ctx.measureText(tk.label).width + 24, 22);
          ctx.font = `700 11px "${FONT_MONO}", monospace`;
          ctx.fillStyle = PALETTE.ivory;
          ctx.fillText(tk.label, pt.x + 28, pt.y + 4);
        });
        ctx.restore();
      }
    }

    if (hudTextRef.current) {
      hudTextRef.current.textContent = `3D CAM [${camPos[0].toFixed(1)}, ${camPos[1].toFixed(1)}, ${camPos[2].toFixed(1)}] · FOV ${fov.toFixed(0)}°`;
    }
  }, [localFrame, durationFrames, mode, fps, skyRef]);

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {/* zIndex 0: ShaderMaterial GLSL Twilight Dusk Sky behind Giant Plane-1 Monument Type */}
      <canvas ref={skyCanvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, zIndex: 0}} />
      {/* zIndex 1: Plane-1 Monument Typography rendered deterministically behind 3D towers */}
      {backdrop ? (
        <div style={{position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none'}}>{backdrop}</div>
      ) : null}
      {/* zIndex 2: WebGL 3D Dusk Pearl-White & Sapphire Towers occluding Plane-1 Monument Type */}
      <canvas ref={glCanvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, zIndex: 2}} />
      <canvas ref={hudCanvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, zIndex: 4}} />

      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          top: 162,
          zIndex: 5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: snappySpring(localFrame, fps, 2),
        }}
      >
        <span style={{fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, letterSpacing: 2, color: PALETTE.goldBright}}>
          {mode === 'flash' ? 'LOW-ANGLE RISE // EL.0 → +240 FT' : 'CROWN ORBIT // S+22 → S+31 (+340 FT)'}
        </span>
        <span ref={hudTextRef} style={{fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, letterSpacing: 1.5, color: PALETTE.ivory}}>
          3D CAM [0.0, 0.0, 0.0] · FOV 40°
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// 2. REAL THREE.JS WEBGL 3D ISOMETRIC SECTOR 88 MASTERPLAN (v3 DUSK + LIGHT STREAKS)
// Features: Twilight GLSL sky, 200-ft road w/ animated gold traffic streaks,
// pearl-white winged V-Arch gate, sapphire lagoon, C1-C3/D1-D2/E1 blocks.
// ============================================================================
interface MasterTowerItem {
  group: THREE.Group;
  delay: number;
  fullH: number;
  baseY: number;
}

interface TrafficStreakItem {
  mesh: THREE.Mesh;
  laneZ: number;
  speed: number;
  offset: number;
}

export const Sector88Masterplan3DStage: React.FC<{
  localFrame: number;
  durationFrames: number;
  triggers?: Record<string, number>;
  backdrop?: React.ReactNode;
}> = ({localFrame, durationFrames, backdrop}) => {
  const {fps} = useVideoConfig();
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hudCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hudTextRef = useRef<HTMLSpanElement | null>(null);

  const skyRef = useTwilightSkyRenderer(skyCanvasRef);

  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    waterGroup: THREE.Group;
    clubGroup: THREE.Group;
    towers: MasterTowerItem[];
    treesGroup: THREE.Group;
    streaks: TrafficStreakItem[];
  } | null>(null);

  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(WIDTH, HEIGHT, false);
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, WIDTH / HEIGHT, 0.1, 140);

    const ambient = new THREE.HemisphereLight(0x9bc4e8, 0x261d14, 1.15);
    const keyLight = new THREE.DirectionalLight(0xffe4b8, 1.85);
    keyLight.position.set(10, 18, 12);
    const fillLight = new THREE.DirectionalLight(0x4f9ac7, 0.85);
    fillLight.position.set(-12, 9, -8);
    scene.add(ambient, keyLight, fillLight);

    const kit = getArchCanvasKit();
    const disposables: Array<{dispose: () => void}> = [];
    const track = <T extends {dispose: () => void}>(x: T): T => {
      disposables.push(x);
      return x;
    };

    const texGlass = track(makeCanvasTex(kit.glassColor, 2, 3, true));
    const texGlassEmit = track(makeCanvasTex(kit.glassEmissive, 2, 3, true));
    const texTrav = track(makeCanvasTex(kit.travertine, 2, 2, true));
    const texGold = track(makeCanvasTex(kit.goldMetal, 2, 1, true));
    const texWater = track(makeCanvasTex(kit.water, 4, 2, true));
    const texPark = track(makeCanvasTex(kit.park, 3, 3, true));
    const texRoad = track(makeCanvasTex(kit.road, 4, 1, true));

    const matCore = track(
      new THREE.MeshStandardMaterial({
        map: texGlass,
        emissiveMap: texGlassEmit,
        emissive: new THREE.Color(0xffcf7a),
        emissiveIntensity: 0.9,
        roughness: 0.2,
        metalness: 0.5,
      })
    );
    const matPearl = track(new THREE.MeshStandardMaterial({map: texTrav, color: 0xf4f5f7, roughness: 0.44, metalness: 0.1}));
    const matGold = track(
      new THREE.MeshStandardMaterial({
        map: texGold,
        emissive: new THREE.Color(0xffb94b),
        emissiveIntensity: 0.36,
        roughness: 0.28,
        metalness: 0.72,
      })
    );
    const matWater = track(
      new THREE.MeshStandardMaterial({
        map: texWater,
        emissive: new THREE.Color(0x165e73),
        emissiveIntensity: 0.24,
        roughness: 0.1,
        metalness: 0.34,
      })
    );
    const matPark = track(new THREE.MeshStandardMaterial({map: texPark, roughness: 0.85, metalness: 0.04}));
    const matRoad = track(new THREE.MeshStandardMaterial({map: texRoad, roughness: 0.8, metalness: 0.05}));
    const matPlinth = track(new THREE.MeshStandardMaterial({color: 0x151720, roughness: 0.7, metalness: 0.15}));
    const matTree = track(new THREE.MeshStandardMaterial({color: 0x22685a, roughness: 0.82, metalness: 0.05}));
    const matStreakGold = track(new THREE.MeshBasicMaterial({color: 0xf4c86a}));
    const matStreakPearl = track(new THREE.MeshBasicMaterial({color: 0xfaf7f2}));

    const grid = new THREE.GridHelper(28, 28, 0x35495c, 0x1a222d);
    grid.position.y = -0.35;
    scene.add(grid);

    const basePlinth = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 0.35, 8.8)), matPlinth);
    basePlinth.position.set(0, -0.18, 0);
    const parkMesh = new THREE.Mesh(track(new THREE.BoxGeometry(10.8, 0.1, 7.6)), matPark);
    parkMesh.position.set(0, 0.04, -0.35);

    const roadMesh = new THREE.Mesh(track(new THREE.BoxGeometry(11.6, 0.06, 1.05)), matRoad);
    roadMesh.position.set(0, 0.02, 3.85);

    // Sculptural Pearl-White Winged V-Arch Grand Entrance Gate along 200-FT road
    const gateGroup = new THREE.Group();
    const leftArm = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.22, 0.22)), matPearl);
    leftArm.position.set(-0.55, 0.42, 3.3);
    leftArm.rotation.z = -0.38;
    const rightArm = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.22, 0.22)), matPearl);
    rightArm.position.set(0.55, 0.42, 3.3);
    rightArm.rotation.z = 0.38;
    const vPier = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.42, 0.24)), matGold);
    vPier.position.set(0, 0.22, 3.3);
    gateGroup.add(leftArm, rightArm, vPier);
    scene.add(basePlinth, parkMesh, roadMesh, gateGroup);

    // Animated Golden & Pearl Light Streaks flowing seamlessly along 200-FT Sector 88 Road
    const streakGeo = track(new THREE.BoxGeometry(0.95, 0.035, 0.08));
    const streaks: TrafficStreakItem[] = [
      {mesh: new THREE.Mesh(streakGeo, matStreakGold), laneZ: 3.62, speed: 0.14, offset: 0.1},
      {mesh: new THREE.Mesh(streakGeo, matStreakGold), laneZ: 3.62, speed: 0.14, offset: 0.6},
      {mesh: new THREE.Mesh(streakGeo, matStreakPearl), laneZ: 4.06, speed: -0.16, offset: 0.25},
      {mesh: new THREE.Mesh(streakGeo, matStreakPearl), laneZ: 4.06, speed: -0.16, offset: 0.78},
    ];
    streaks.forEach((s) => {
      s.mesh.position.set(0, 0.075, s.laneZ);
      scene.add(s.mesh);
    });

    const waterGroup = new THREE.Group();
    const centralLagoon = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.06, 1.35)), matWater);
    centralLagoon.position.set(0, 0.11, -0.55);
    const lagoonCoping = new THREE.Mesh(track(new THREE.BoxGeometry(3.65, 0.035, 1.55)), matGold);
    lagoonCoping.position.set(0, 0.09, -0.55);

    const riverLeft = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.055, 0.65)), matWater);
    riverLeft.position.set(-2.6, 0.105, -0.82);
    const riverRight = new THREE.Mesh(track(new THREE.BoxGeometry(2.6, 0.055, 0.65)), matWater);
    riverRight.position.set(2.6, 0.105, -0.82);
    waterGroup.add(lagoonCoping, centralLagoon, riverLeft, riverRight);
    scene.add(waterGroup);

    const clubGroup = new THREE.Group();
    const clubBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.5, 0.62, 1.25)), matPearl);
    clubBody.position.set(-2.5, 0.4, 2.05);
    const clubGlass = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.42, 1.3)), matCore);
    clubGlass.position.set(-2.5, 0.4, 2.05);
    const clubCanopy = new THREE.Mesh(track(new THREE.BoxGeometry(2.75, 0.08, 1.48)), matGold);
    clubCanopy.position.set(-2.5, 0.74, 2.05);

    const retailBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 0.42, 0.92)), matPearl);
    retailBody.position.set(1.9, 0.28, 2.15);
    const retailTrim = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 0.06, 0.98)), matGold);
    retailTrim.position.set(1.9, 0.48, 2.15);
    clubGroup.add(clubBody, clubGlass, clubCanopy, retailBody, retailTrim);
    scene.add(clubGroup);

    const blockSpecs = [
      {x: -3.4, z: -2.35, w: 1.38, d: 1.12, h: 2.35, delay: 4},
      {x: 0.0, z: -2.45, w: 1.38, d: 1.12, h: 2.45, delay: 8},
      {x: 3.4, z: -2.35, w: 1.38, d: 1.12, h: 2.35, delay: 12},
      {x: -2.85, z: 0.65, w: 1.52, d: 1.22, h: 2.78, delay: 16},
      {x: 0.0, z: 0.55, w: 1.68, d: 1.32, h: 3.25, delay: 18},
      {x: 2.85, z: 0.65, w: 1.52, d: 1.22, h: 2.78, delay: 20},
    ];

    const towers: MasterTowerItem[] = [];
    blockSpecs.forEach((b) => {
      const tg = new THREE.Group();
      const core = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 0.84, b.h, b.d * 0.84)), matCore);
      core.position.y = b.h * 0.5;
      tg.add(core);

      const slabCount = Math.round(b.h / 0.34);
      const slabGeo = track(new THREE.BoxGeometry(b.w * 1.14, 0.055, b.d * 1.14));
      const goldBandGeo = track(new THREE.BoxGeometry(b.w * 1.1, 0.032, b.d * 1.1));
      for (let s = 1; s <= slabCount; s++) {
        const sy = (s / slabCount) * b.h;
        const slab = new THREE.Mesh(slabGeo, matPearl);
        slab.position.y = sy;
        const gBand = new THREE.Mesh(goldBandGeo, matGold);
        gBand.position.y = sy - 0.04;
        tg.add(slab, gBand);
      }
      const crown = new THREE.Mesh(track(new THREE.BoxGeometry(b.w * 1.05, 0.1, b.d * 1.05)), matGold);
      crown.position.y = b.h + 0.05;
      tg.add(crown);

      tg.position.set(b.x, 0.08, b.z);
      scene.add(tg);
      towers.push({group: tg, delay: b.delay, fullH: b.h, baseY: 0.08});
    });

    const treesGroup = new THREE.Group();
    const treeGeo = track(new THREE.IcosahedronGeometry(0.19, 1));
    const treeCoords: [number, number][] = [
      [-4.6, -1.2], [-4.6, 0.1], [-4.6, 1.5], [4.6, -1.2], [4.6, 0.1], [4.6, 1.5],
      [-1.4, -1.45], [1.4, -1.45], [-0.95, 2.75], [0.95, 2.75], [-3.8, 2.8], [3.8, 2.8],
    ];
    treeCoords.forEach(([tx, tz]) => {
      const m = new THREE.Mesh(treeGeo, matTree);
      m.position.set(tx, 0.25, tz);
      treesGroup.add(m);
    });
    scene.add(treesGroup);

    engineRef.current = {renderer, scene, camera, waterGroup, clubGroup, towers, treesGroup, streaks};
    return () => {
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;

    const u = clamp01(localFrame / Math.max(1, durationFrames));
    const easeU = easeInOutCubic(u);
    const angle = lerp(-0.62, 0.42, easeU);
    const radius = lerp(18.2, 15.6, easeU);
    const camY = lerp(8.6, 7.0, easeU);
    const fov = lerp(37, 34, easeU);
    const roll = lerp(-0.025, 0.02, easeU);

    const camPos: [number, number, number] = [Math.sin(angle) * radius, camY, Math.cos(angle) * radius];
    const target: [number, number, number] = [0, -0.55, 0.25];

    eng.camera.fov = fov;
    eng.camera.position.set(camPos[0], camPos[1], camPos[2]);
    eng.camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    eng.camera.lookAt(target[0], target[1], target[2]);
    eng.camera.updateMatrixWorld(true);
    eng.camera.updateProjectionMatrix();

    if (skyRef.current) {
      const horPt = projectPoint(eng.camera, [0, -0.4, -30]);
      skyRef.current.uniforms.uHorizonY.value = clamp01(1 - horPt.y / HEIGHT);
      skyRef.current.uniforms.uRoll.value = roll;
      skyRef.current.uniforms.uTime.value = localFrame / fps;
      skyRef.current.renderer.render(skyRef.current.scene, skyRef.current.camera);
    }

    const pWater = snappySpring(localFrame, fps, 6);
    eng.waterGroup.scale.set(pWater, 1, pWater);

    const pClub = snappySpring(localFrame, fps, 14);
    eng.clubGroup.scale.set(1, Math.max(0.01, pClub), 1);

    const pTrees = snappySpring(localFrame, fps, 18);
    eng.treesGroup.scale.set(pTrees, pTrees, pTrees);

    eng.towers.forEach((t) => {
      const p = snappySpring(localFrame, fps, t.delay);
      t.group.visible = p > 0.02;
      t.group.scale.set(1, Math.max(0.02, p), 1);
    });

    eng.streaks.forEach((st) => {
      const t = ((st.offset + (localFrame / 30) * st.speed) % 1 + 1) % 1;
      st.mesh.position.x = lerp(-5.0, 5.0, t);
    });

    eng.renderer.render(eng.scene, eng.camera);

    const hudCanvas = hudCanvasRef.current;
    if (hudCanvas) {
      const ctx = hudCanvas.getContext('2d');
      if (ctx) {
        const callouts: Callout3D[] = [
          {
            anchor: [-3.4, 2.45, -2.35],
            title: 'BLOCKS C1–C3 · 3+1 BHK',
            sub: '3,351 SQ. FT. · Central Vista Facing',
            badge: 'ACTIVE BUILD',
            accent: false,
            side: -1,
            alpha: snappySpring(localFrame, fps, 20),
          },
          {
            anchor: [0.85, 0.5, 2.15],
            title: 'CLUBHOUSE + GRAND V-GATE',
            sub: '60,000+ Sq.Ft. Club · 200-Ft Sector 88 Road',
            badge: 'AMENITIES',
            accent: true,
            side: -1,
            alpha: snappySpring(localFrame, fps, 36),
          },
          {
            anchor: [2.45, 2.86, 0.65],
            title: 'BLOCKS D1–D2 & E1 · 4+1 / 5+1',
            sub: '4,451 & 5,551 SQ. FT. Boulevard Towers',
            badge: 'SITE NO. 5',
            accent: true,
            side: 1,
            alpha: snappySpring(localFrame, fps, 28),
          },
        ];
        drawCalloutsOverlay(ctx, eng.camera, callouts, 1110, 424, 88, 30, true);
      }
    }

    if (hudTextRef.current) {
      hudTextRef.current.textContent = `3D CAM [${camPos[0].toFixed(1)}, ${camPos[1].toFixed(1)}, ${camPos[2].toFixed(1)}] · FOV ${fov.toFixed(0)}°`;
    }
  }, [localFrame, durationFrames, fps, skyRef]);

  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <canvas ref={skyCanvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, zIndex: 0}} />
      {backdrop ? (
        <div style={{position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none'}}>{backdrop}</div>
      ) : null}
      <canvas ref={glCanvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, zIndex: 2}} />
      <canvas ref={hudCanvasRef} width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, zIndex: 4}} />

      <div
        style={{
          position: 'absolute',
          left: 64,
          right: 64,
          top: 162,
          zIndex: 5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: snappySpring(localFrame, fps, 2),
        }}
      >
        <span style={{fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, letterSpacing: 2, color: PALETTE.goldBright}}>
          SECTOR 88 // 18-ACRE MASTERPLAN MODEL
        </span>
        <span ref={hudTextRef} style={{fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, letterSpacing: 1.5, color: PALETTE.ivory}}>
          3D CAM [0.0, 7.8, 16.5] · FOV 35°
        </span>
      </div>
    </div>
  );
};

// ============================================================================
// 3. NEW 3D CHAMPAGNE-GOLD PARTICLE SILK WAVE STAGE (08_fb_kf_17 FINALE)
// Real THREE.WebGLRenderer THREE.Points + ShaderMaterial sweeping 3D silk dunes
// and shimmering stardust across Velvet Obsidian (#070507).
// ============================================================================
export const GoldParticleWave3DStage: React.FC<{
  localFrame: number;
  durationFrames: number;
}> = ({localFrame, durationFrames}) => {
  const {fps} = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    uniforms: {uTime: {value: number}; uEnter: {value: number}};
    disposables: Array<{dispose: () => void}>;
  } | null>(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const renderer = new THREE.WebGLRenderer({
      canvas: c,
      alpha: false,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(1);
    renderer.setSize(WIDTH, HEIGHT, false);
    renderer.setClearColor(0x070507, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, WIDTH / HEIGHT, 0.1, 100);
    camera.position.set(0, 0.4, 9.2);
    camera.lookAt(0, 0, 0);

    const disposables: Array<{dispose: () => void}> = [];
    const uniforms = {
      uTime: {value: 0},
      uEnter: {value: 1},
    };

    // Build sweeping twin 3D wave ribbon lattices + scattered stardust motes
    const cols = 108;
    const rows = 44;
    const waveCount = cols * rows * 2;
    const dustCount = 320;
    const total = waveCount + dustCount;

    const positions = new Float32Array(total * 3);
    const params = new Float32Array(total * 3); // [ribbonId (0/1/2), uNorm, vNorm]
    const rand = mulberry32(203088);

    let ptr = 0;
    for (let rib = 0; rib < 2; rib++) {
      for (let r = 0; r < rows; r++) {
        const vn = r / (rows - 1);
        for (let col = 0; col < cols; col++) {
          const un = col / (cols - 1);
          positions[ptr * 3] = (un - 0.5) * 14.5;
          positions[ptr * 3 + 1] = rib === 0 ? 4.35 - vn * 4.6 : -4.4 + vn * 4.7;
          positions[ptr * 3 + 2] = (vn - 0.5) * 4.2;
          params[ptr * 3] = rib;
          params[ptr * 3 + 1] = un;
          params[ptr * 3 + 2] = vn;
          ptr++;
        }
      }
    }
    for (let d = 0; d < dustCount; d++) {
      positions[ptr * 3] = (rand() - 0.5) * 12;
      positions[ptr * 3 + 1] = (rand() - 0.5) * 18;
      positions[ptr * 3 + 2] = (rand() - 0.5) * 6;
      params[ptr * 3] = 2.0;
      params[ptr * 3 + 1] = rand();
      params[ptr * 3 + 2] = rand();
      ptr++;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aParam', new THREE.BufferAttribute(params, 3));

    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aParam;
        uniform float uTime;
        uniform float uEnter;
        varying float vBright;
        varying float vKind;

        void main() {
          vec3 pos = position;
          float kind = aParam.x;
          float u = aParam.y;
          float v = aParam.z;
          vKind = kind;

          if (kind < 1.5) {
            float dir = kind < 0.5 ? 1.0 : -1.0;
            float phase = u * 6.28318 * 1.35 + v * 3.1 + uTime * 0.9 * dir;
            float waveY = sin(phase) * 0.95 + cos(u * 4.5 - uTime * 0.65) * 0.52;
            float waveZ = cos(phase * 0.85) * 1.45 + sin(v * 5.0 + uTime * 0.5) * 0.45;
            pos.y += waveY * uEnter;
            pos.z += waveZ * uEnter;
            pos.x += sin(v * 3.14159 + uTime * 0.4) * 0.55 * dir;
            vBright = (0.46 + 0.68 * pow(max(0.0, sin(phase * 0.5 + 0.8)), 2.0)) * (1.0 - v * 0.25);
          } else {
            pos.y += sin(uTime * 0.7 + u * 20.0) * 0.35;
            pos.x += cos(uTime * 0.5 + v * 15.0) * 0.28;
            vBright = 0.58 + 0.55 * sin(uTime * 2.4 + u * 31.0);
          }

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;
          float baseSz = kind > 1.5 ? 15.5 : 11.5;
          gl_PointSize = baseSz * (9.5 / max(2.0, -mvPosition.z)) * (0.52 + 0.68 * vBright) * uEnter;
        }
      `,
      fragmentShader: `
        varying float vBright;
        varying float vKind;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float core = smoothstep(0.5, 0.0, d);
          float hot = smoothstep(0.24, 0.0, d);
          vec3 goldDeep = vec3(0.75, 0.52, 0.14);
          vec3 goldMid = vec3(0.985, 0.825, 0.455);
          vec3 goldHot = vec3(1.0, 0.97, 0.86);

          vec3 col = mix(goldDeep, goldMid, core);
          col = mix(col, goldHot, hot * min(1.0, vBright));
          float alpha = pow(core, 1.35) * (0.42 + 0.70 * vBright);
          if (vKind > 1.5) alpha *= 0.92;
          gl_FragColor = vec4(col, min(1.0, alpha));
        }
      `,
    });

    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    disposables.push(geo, mat);

    waveRef.current = {renderer, scene, camera, uniforms, disposables};
    return () => {
      waveRef.current?.disposables.forEach((d) => d.dispose());
      renderer.dispose();
      waveRef.current = null;
    };
  }, []);

  useEffect(() => {
    const eng = waveRef.current;
    if (!eng) return;
    const t = localFrame / fps;
    const enter = snappySpring(localFrame, fps, 0);
    const u = clamp01(localFrame / Math.max(1, durationFrames));
    eng.camera.position.z = lerp(9.8, 8.6, easeInOutCubic(u));
    eng.camera.rotation.z = Math.sin(u * Math.PI) * 0.03;
    eng.uniforms.uTime.value = t;
    eng.uniforms.uEnter.value = enter;
    eng.renderer.render(eng.scene, eng.camera);
  }, [localFrame, durationFrames, fps]);

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      style={{position: 'absolute', inset: 0, width: WIDTH, height: HEIGHT, zIndex: 0}}
    />
  );
};

// ============================================================================
// 4. REDESIGNED SCENE 8: ISOMETRIC WARM TRAVERTINE & PEACOCK-TEAL MOHALI MAP (Ref 07)
// First 24f: Transparent opener over real 200-ft road clip.
// At lf >= 24: Clean geometric center-out shutter wipe reveals full-frame drafted
// Warm Travertine (#EAE2D3) & Peacock-Teal (#124856) Sector 88 Interactive Map BEHIND
// Rinki's matte cutout, keeping her feet grounded on clean perspective map terrain!
// ============================================================================
interface MapPinItem {
  key: 'education' | 'healthcare' | 'roads' | 'airport' | 'itcity';
  kicker: string;
  label: string;
  detail: string;
  pinX: number;
  pinY: number;
  cardLeft?: number;
  cardRight?: number;
  cardTop: number;
  trigger: number;
}

export const Sector88ConnectivityRadar: React.FC<{
  localFrame: number;
  triggers: {
    airport: number;
    itcity: number;
    education: number;
    healthcare: number;
    roads: number;
  };
}> = ({localFrame, triggers}) => {
  const {fps} = useVideoConfig();
  const wipeStart = 22;
  const wipeP = snappySpring(localFrame, fps, wipeStart);
  const pulse = 1 + Math.sin(localFrame * 0.12) * 0.14;

  // Epicenter hub directly ABOVE Rinki's head so lines radiate symmetrically without blocking her face
  const hubX = 540;
  const hubY = 305;

  const pins: MapPinItem[] = [
    {
      key: 'education',
      kicker: '2–15 MIN',
      label: 'EDUCATION HUB',
      detail: 'ISB · IISER · TOP SCHOOLS',
      pinX: 432,
      pinY: 365,
      cardLeft: 60,
      cardTop: 235,
      trigger: triggers.education,
    },
    {
      key: 'healthcare',
      kicker: '2 MIN',
      label: 'FORTIS HOSPITAL',
      detail: 'SUPER SPECIALTY CARE',
      pinX: 410,
      pinY: 540,
      cardLeft: 60,
      cardTop: 480,
      trigger: triggers.healthcare,
    },
    {
      key: 'roads',
      kicker: 'DIRECT',
      label: 'DAC & 200-FT ROAD',
      detail: 'JUDICIAL COMPLEX · PR-7',
      pinX: 405,
      pinY: 755,
      cardLeft: 60,
      cardTop: 725,
      trigger: triggers.roads,
    },
    {
      key: 'airport',
      kicker: 'DIRECT PR-7',
      label: 'INTL. AIRPORT',
      detail: 'CHANDIGARH INTL. EXPY',
      pinX: 664,
      pinY: 345,
      cardRight: 60,
      cardTop: 270,
      trigger: triggers.airport,
    },
    {
      key: 'itcity',
      kicker: '15 MIN',
      label: 'IT CITY MOHALI',
      detail: 'SECTOR 66B TECH HUB',
      pinX: 672,
      pinY: 575,
      cardRight: 60,
      cardTop: 530,
      trigger: triggers.itcity,
    },
  ];

  // Before wipeStart: clean floating locator ticker over real 200-ft road opener
  if (localFrame < wipeStart) {
    const pInit = snappySpring(localFrame, fps, 2);
    return (
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: pInit}}>
        <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
          <circle cx={hubX} cy={hubY} r={34 * pulse} fill="none" stroke={PALETTE.goldBright} strokeWidth={2.5} />
          <circle cx={hubX} cy={hubY} r={10} fill={PALETTE.terracotta} stroke={PALETTE.ivory} strokeWidth={2.5} />
        </svg>
      </div>
    );
  }

  // Smooth horizontal center-out shutter clip so map transforms dramatically behind Rinki's matte!
  const halfReveal = 540 * wipeP;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        clipPath: `inset(0px ${(540 - halfReveal).toFixed(1)}px 0px ${(540 - halfReveal).toFixed(1)}px)`,
      }}
    >
      {/* Warm Travertine Isometric Map Drafting Terrain */}
      <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
        <defs>
          <pattern id="nm-map-grid" width={64} height={64} patternUnits="userSpaceOnUse">
            <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#D2C5AE" strokeWidth={1.1} />
          </pattern>
        </defs>

        {/* Full-bleed Travertine Paper Surface */}
        <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill={PALETTE.travertine} />
        <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="url(#nm-map-grid)" />

        {/* Drafted Isometric City Sector Parcels & Peacock-Teal Greenways (y=190..1140) */}
        <g opacity={0.92}>
          {/* Sector Blocks Left (Education / Sector 89 / Sector 88 West) */}
          <polygon points="80,260 390,210 430,390 120,440" fill="#DFD4BF" stroke="#C5B69B" strokeWidth={1.5} />
          <polygon points="90,480 410,430 445,620 125,670" fill="#1C5E6E" opacity={0.18} stroke={PALETTE.peacock} strokeWidth={1.2} />
          <polygon points="75,710 420,660 455,890 110,940" fill="#DFD4BF" stroke="#C5B69B" strokeWidth={1.5} />

          {/* Sector Blocks Right (PR-7 Aerocity / IT City 66B) */}
          <polygon points="650,215 995,275 955,465 610,405" fill="#DFD4BF" stroke="#C5B69B" strokeWidth={1.5} />
          <polygon points="645,450 980,515 940,720 605,655" fill="#1C5E6E" opacity={0.18} stroke={PALETTE.peacock} strokeWidth={1.2} />
          <polygon points="660,730 1010,795 970,985 620,920" fill="#DFD4BF" stroke="#C5B69B" strokeWidth={1.5} />

          {/* Hero 18-Acre Sector 88 Parcel Footprint behind hub */}
          <polygon
            points="440,255 640,255 675,355 405,355"
            fill={PALETTE.peacock}
            stroke={PALETTE.goldBright}
            strokeWidth={2.5}
          />
        </g>

        {/* Major Peacock-Teal & Gold PR-7 / 200-FT Arterial Highways crossing map */}
        <path d="M -20 445 Q 540 285 1100 410" fill="none" stroke={PALETTE.peacock} strokeWidth={18} />
        <path d="M -20 445 Q 540 285 1100 410" fill="none" stroke={PALETTE.goldBright} strokeWidth={2.5} strokeDasharray="16 14" />

        <path d="M -60 1430 L 540 315 L 1140 1430" fill="none" stroke={PALETTE.peacockDeep} strokeWidth={14} opacity={0.85} />
        <path d="M -60 1430 L 540 315 L 1140 1430" fill="none" stroke={PALETTE.goldBright} strokeWidth={2.2} />

        {/* Drafted Lower Ground Plane Apron so Rinki's feet look physically planted on the map! */}
        <polygon points="0,1920 140,1260 940,1260 1080,1920" fill={PALETTE.sandstoneDeep} stroke="#C2B49A" strokeWidth={2} />
        <line x1={0} y1={1420} x2={1080} y2={1420} stroke="#CBBFA7" strokeWidth={1.5} />
        <line x1={0} y1={1680} x2={1080} y2={1680} stroke="#CBBFA7" strokeWidth={1.5} />
        {/* Real soft stepped contact shadow right under Rinki's shoes (y ~ 1835) */}
        <ellipse cx={505} cy={1835} rx={145} ry={22} fill="#BFB298" />
        <ellipse cx={505} cy={1835} rx={96} ry={13} fill="#A3957A" />

        {/* Subtle Sector Labels drafted directly into map terrain */}
        <text x={240} y={350} fill="#9A8C74" fontFamily={FONT_MONO} fontSize={14} fontWeight={700} letterSpacing={3}>
          SECTOR 89
        </text>
        <text x={745} y={385} fill="#9A8C74" fontFamily={FONT_MONO} fontSize={14} fontWeight={700} letterSpacing={3}>
          PR-7 AIRPORT CORRIDOR
        </text>
        <text x={720} y={850} fill="#9A8C74" fontFamily={FONT_MONO} fontSize={14} fontWeight={700} letterSpacing={3}>
          IT CITY · SEC 66B
        </text>

        {/* Top Map Header Rule (below masthead y=166) */}
        <line x1={60} y1={188} x2={1020} y2={188} stroke={PALETTE.peacock} strokeWidth={2} />
        <text x={64} y={178} fill={PALETTE.peacock} fontFamily={FONT_MONO} fontSize={13} fontWeight={700} letterSpacing={2.2}>
          ISOMETRIC SECTOR 88 MAP // PR-7 & 200-FT NETWORK
        </text>
        <text x={1016} y={178} textAnchor="end" fill={PALETTE.espresso} fontFamily={FONT_MONO} fontSize={13} fontWeight={700} letterSpacing={2}>
          SITE NO. 5 · MOHALI
        </text>

        {/* Epicenter Hub Rings above Rinki's Head */}
        <circle cx={hubX} cy={hubY} r={118} fill="none" stroke={PALETTE.peacock} strokeWidth={1.5} strokeDasharray="6 8" opacity={0.55} />
        <circle cx={hubX} cy={hubY} r={54 * pulse} fill="none" stroke={PALETTE.terracotta} strokeWidth={2.5} opacity={0.85} />
        <rect x={hubX - 88} y={hubY - 40} width={176} height={24} fill={PALETTE.espresso} stroke={PALETTE.goldBright} strokeWidth={1.5} />
        <text x={hubX} y={hubY - 24} textAnchor="middle" fill={PALETTE.goldBright} fontFamily={FONT_MONO} fontSize={11} fontWeight={700} letterSpacing={2}>
          SECTOR 88 HUB
        </text>
        <circle cx={hubX} cy={hubY} r={9} fill={PALETTE.terracotta} stroke={PALETTE.ivory} strokeWidth={2.5} />

        {/* Animated Sweeping Route Splines from Hub to Landmark Pins & Cards */}
        {pins.map((pin) => {
          const p = bounceSpring(localFrame, fps, pin.trigger);
          if (p <= 0.02) return null;
          const cardEdgeX = pin.cardLeft !== undefined ? pin.cardLeft + 315 : WIDTH - (pin.cardRight ?? 60) - 315;
          const cardEdgeY = pin.cardTop + 40;
          const cpx = (hubX + pin.pinX) * 0.5;
          const cpy = Math.min(hubY, pin.pinY) - 42;
          const len = 520;
          return (
            <g key={pin.key} opacity={Math.min(1, p * 1.4)}>
              <path
                d={`M ${hubX} ${hubY} Q ${cpx} ${cpy} ${pin.pinX} ${pin.pinY}`}
                fill="none"
                stroke={PALETTE.peacock}
                strokeWidth={5.5}
                strokeDasharray={len}
                strokeDashoffset={len * (1 - p)}
              />
              <path
                d={`M ${hubX} ${hubY} Q ${cpx} ${cpy} ${pin.pinX} ${pin.pinY}`}
                fill="none"
                stroke={PALETTE.goldBright}
                strokeWidth={2.5}
                strokeDasharray={len}
                strokeDashoffset={len * (1 - p)}
              />
              <line
                x1={pin.pinX}
                y1={pin.pinY}
                x2={cardEdgeX}
                y2={cardEdgeY}
                stroke={PALETTE.espresso}
                strokeWidth={2.5}
              />
              <circle cx={pin.pinX} cy={pin.pinY} r={8 * p} fill={PALETTE.terracotta} stroke={PALETTE.ivory} strokeWidth={2.2} />
            </g>
          );
        })}
      </svg>

      {/* Clean Non-Overlapping Left & Right Landmark Plaques */}
      {pins.map((pin) => {
        const p = bounceSpring(localFrame, fps, pin.trigger);
        if (p <= 0.02) return null;
        const isTerr = pin.key === 'airport' || pin.key === 'roads';
        return (
          <div
            key={pin.key}
            style={{
              position: 'absolute',
              ...(pin.cardLeft !== undefined ? {left: pin.cardLeft} : {right: pin.cardRight}),
              top: pin.cardTop,
              width: 315,
              backgroundColor: isTerr ? PALETTE.espresso : PALETTE.ivory,
              border: `2px solid ${isTerr ? PALETTE.goldBright : PALETTE.peacock}`,
              borderLeft: `7px solid ${isTerr ? PALETTE.terracotta : PALETTE.peacock}`,
              padding: '10px 13px',
              opacity: Math.min(1, p * 1.6),
              transform: `scale(${(0.88 + 0.12 * p).toFixed(3)})`,
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 10.5,
                  fontWeight: 700,
                  backgroundColor: isTerr ? PALETTE.terracotta : PALETTE.peacock,
                  color: PALETTE.ivory,
                  padding: '2px 7px',
                  letterSpacing: 1.2,
                }}
              >
                {pin.kicker}
              </span>
              <span
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 10,
                  fontWeight: 700,
                  color: isTerr ? PALETTE.goldBright : PALETTE.espresso,
                  letterSpacing: 1.1,
                }}
              >
                SECTOR 88 LINK
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT_NUM,
                fontSize: 21,
                fontWeight: 700,
                color: isTerr ? PALETTE.ivory : PALETTE.espresso,
                marginTop: 5,
                lineHeight: 1.05,
              }}
            >
              {pin.label}
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 10.5,
                fontWeight: 700,
                color: isTerr ? '#D5CCBA' : '#4A443B',
                marginTop: 3,
              }}
            >
              {pin.detail}
            </div>
          </div>
        );
      })}
    </div>
  );
};
