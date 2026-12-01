import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {
  CANVAS_H,
  CANVAS_W,
  FONT_UI,
  IsoThemeTokens,
  PAPER_EDITORIAL_THEME,
  tactileSpring,
} from './designTokens';

export interface IsoCalloutItem {
  id: string;
  worldPos: [number, number, number];
  text: string;
  accentText?: string;
  offsetPx?: [number, number];
  appearFrame?: number;
  withLeader?: boolean;
}

export interface IsoDioramaStageProps {
  /** Frame window start inside parent Sequence/scene */
  startFrame?: number;
  /** Depth-of-field rack blur (0 = crystal sharp isometric world, 10..14 = soft background behind UI cards) */
  focusBlurPx?: number;
  /** Vertical placement center inside 1080x1920 */
  stageHeightPx?: number;
  stageTopPx?: number;
  /** Camera drift/pan parameters */
  panX?: number;
  zoomScale?: number;
  /** Highlight central target plot perimeter & pulsing node */
  highlightParcel?: boolean;
  callouts?: IsoCalloutItem[];
  theme?: IsoThemeTokens;
}

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY?: number;
  hasPergola?: boolean;
}

const NEIGHBORHOOD_BUILDINGS: BuildingSpec[] = [
  // North-West block row
  {x: -5.4, z: -4.8, w: 2.2, d: 2.0, h: 1.55, hasPergola: true},
  {x: -2.2, z: -4.8, w: 2.1, d: 1.9, h: 1.35},
  {x: 1.0, z: -4.8, w: 2.2, d: 2.0, h: 1.6, hasPergola: true},
  {x: 4.3, z: -4.8, w: 2.2, d: 1.9, h: 1.4},
  // Middle north flank (flanking the highlighted target parcel at x=0.5, z=-1.3)
  {x: -4.6, z: -1.4, w: 2.3, d: 2.2, h: 1.65, hasPergola: true},
  {x: 4.1, z: -1.3, w: 2.3, d: 2.2, h: 1.7, hasPergola: true},
  {x: 7.3, z: -1.5, w: 2.0, d: 2.0, h: 1.45},
  // South boulevard block row
  {x: -5.2, z: 3.4, w: 2.2, d: 2.0, h: 1.5, hasPergola: true},
  {x: -2.0, z: 3.4, w: 2.2, d: 2.1, h: 1.65},
  {x: 1.3, z: 3.4, w: 2.1, d: 2.0, h: 1.38, hasPergola: true},
  {x: 4.5, z: 3.4, w: 2.2, d: 2.1, h: 1.58},
];

const TREE_POSITIONS: Array<[number, number, number]> = [
  [-6.2, -3.0, 0.42],
  [-3.2, -2.9, 0.36],
  [-0.9, -3.1, 0.34],
  [2.5, -2.9, 0.40],
  [5.8, -3.1, 0.38],
  [-6.1, 1.8, 0.40],
  [-3.4, 1.85, 0.34],
  [0.1, 1.85, 0.38],
  [3.0, 1.85, 0.42],
  [5.9, 1.85, 0.36],
];

/**
 * Real Three.js WebGL Orthographic Isometric Architectural Diorama (`THREE.OrthographicCamera` at true 35.264° / 45°),
 * paired with 3D-projected SVG leader lines (`the plot`, `the seller`, `₹1.20 Cr`) and feathered warm-paper vignette edges.
 * Supports smooth optical `focusBlurPx` when UI browser/checklist cards take center stage.
 */
export const IsoDioramaStage: React.FC<IsoDioramaStageProps> = ({
  startFrame = 0,
  focusBlurPx = 0,
  stageHeightPx = 940,
  stageTopPx = 410,
  panX = 0,
  zoomScale = 1,
  highlightParcel = true,
  callouts = [],
  theme = PAPER_EDITORIAL_THEME,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lf = Math.max(0, frame - startFrame);

  // Build deterministic WebGL offscreen render URL + screen projections in one pass
  const {dataUrl, projectedCallouts} = useMemo(() => {
    const rw = 1080;
    const rh = Math.max(640, Math.round(stageHeightPx));
    const scene = new THREE.Scene();

    const aspect = rw / rh;
    const orthoHalfH = 5.4 / Math.max(0.65, zoomScale);
    const cam = new THREE.OrthographicCamera(
      -orthoHalfH * aspect,
      orthoHalfH * aspect,
      orthoHalfH,
      -orthoHalfH,
      0.1,
      100
    );

    // Classic architectural 35.264° isometric angle with slow gentle dolly drift
    const drift = Math.sin(lf * 0.015) * 0.18 + panX;
    cam.position.set(11.5 + drift, 10.2, 11.8);
    cam.lookAt(0.2 + drift * 0.4, 0.1, 0.3);
    cam.updateMatrixWorld();
    cam.updateProjectionMatrix();

    // Soft daylight architectural lighting
    const hemi = new THREE.HemisphereLight('#FFFDF8', '#D8D3C7', 1.35);
    const dir = new THREE.DirectionalLight('#FFF6E3', 1.25);
    dir.position.set(9, 16, 7);
    const fill = new THREE.DirectionalLight('#DCE8FF', 0.48);
    fill.position.set(-10, 6, -8);
    scene.add(hemi, dir, fill);

    // Materials (clean matte architectural aesthetic matching cotton-paper world)
    const groundMat = new THREE.MeshLambertMaterial({color: theme.paperBase});
    const roadMat = new THREE.MeshLambertMaterial({color: '#DFDCD3'});
    const sidewalkMat = new THREE.MeshLambertMaterial({color: '#ECE9E0'});
    const curbMat = new THREE.MeshLambertMaterial({color: '#CBC6B9'});
    const dashMat = new THREE.MeshBasicMaterial({color: '#FAF8F4'});
    const shadowMat = new THREE.MeshBasicMaterial({color: '#CFCAC0', transparent: true, opacity: 0.45});
    const wallMat = new THREE.MeshLambertMaterial({color: '#FBF9F4'});
    const trimMat = new THREE.MeshLambertMaterial({color: '#E5E1D6'});
    const roofSlateMat = new THREE.MeshLambertMaterial({color: '#CBC7BC'});
    const glassMat = new THREE.MeshLambertMaterial({color: '#6BA7F5'});
    const tankMat = new THREE.MeshLambertMaterial({color: '#4F5560'});
    const treeTrunkMat = new THREE.MeshLambertMaterial({color: '#8D7B68'});
    const treeLeafMat = new THREE.MeshLambertMaterial({color: '#9FD3B8'});
    const treeLeafHiMat = new THREE.MeshLambertMaterial({color: '#B6E3CA'});
    const suvMat = new THREE.MeshLambertMaterial({color: '#1E2736'});
    const parcelPadMat = new THREE.MeshLambertMaterial({color: '#E3E1D8'});
    const accentMat = new THREE.MeshBasicMaterial({color: theme.cobalt});

    // Expansive ground matched to paperBase + Boulevard Road + Sidewalks + Curbs + Dashed Markings
    const ground = new THREE.Mesh(new THREE.BoxGeometry(56, 0.14, 56), groundMat);
    ground.position.set(0, -0.08, 0);
    scene.add(ground);

    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(44, 0.05, 2.7), sidewalkMat);
    sidewalk.position.set(0, 0.01, 0.85);
    scene.add(sidewalk);

    const curbN = new THREE.Mesh(new THREE.BoxGeometry(44, 0.08, 0.12), curbMat);
    curbN.position.set(0, 0.025, -0.06);
    const curbS = curbN.clone();
    curbS.position.set(0, 0.025, 1.76);
    scene.add(curbN, curbS);

    const road = new THREE.Mesh(new THREE.BoxGeometry(44, 0.07, 1.78), roadMat);
    road.position.set(0, 0.02, 0.85);
    scene.add(road);

    for (let dx = -16.0; dx <= 16.0; dx += 1.45) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 0.08), dashMat);
      dash.position.set(dx, 0.06, 0.85);
      scene.add(dash);
    }

    // Build detailed multi-tier courtyard villas with perimeter compound walls & subtle ground contact shadows
    const edgeMat = new THREE.LineBasicMaterial({color: '#BDB8AC'});
    for (const b of NEIGHBORHOOD_BUILDINGS) {
      const grp = new THREE.Group();
      grp.position.set(b.x, 0, b.z);

      const gShadow = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.65, 0.012, b.d + 0.65), shadowMat);
      gShadow.position.set(0.18, 0.008, 0.18);
      grp.add(gShadow);

      // Compound plinth & low courtyard wall rails
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.48, 0.12, b.d + 0.48), trimMat);
      plinth.position.y = 0.06;
      grp.add(plinth);
      const fenceWire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(b.w + 0.48, 0.24, b.d + 0.48)), edgeMat);
      fenceWire.position.y = 0.16;
      grp.add(fenceWire);

      // Main mass
      const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), wallMat);
      body.position.y = 0.12 + b.h / 2;
      grp.add(body);
      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(b.w, b.h, b.d)), edgeMat);
      wire.position.copy(body.position);
      grp.add(wire);

      // Floor separation slab & cantilever terrace band
      const midSlab = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.18, 0.09, b.d + 0.18), trimMat);
      midSlab.position.y = 0.12 + b.h * 0.52;
      grp.add(midSlab);

      // Parapet crown
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.10, 0.16, b.d + 0.10), roofSlateMat);
      parapet.position.y = 0.12 + b.h + 0.08;
      grp.add(parapet);

      // Glazed windows on south & east facades
      for (const wx of [-0.55, 0.0, 0.55]) {
        const winTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.06), glassMat);
        winTop.position.set(wx * b.w * 0.52, 0.12 + b.h * 0.76, b.d / 2 + 0.01);
        grp.add(winTop);
        const winBot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.06), glassMat);
        winBot.position.set(wx * b.w * 0.52, 0.12 + b.h * 0.28, b.d / 2 + 0.01);
        grp.add(winBot);
        const winEast = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.34), glassMat);
        winEast.position.set(b.w / 2 + 0.01, 0.12 + b.h * 0.74, wx * b.d * 0.50);
        grp.add(winEast);
      }

      // Rooftop cylindrical water tank + pergola slats
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.36, 12), tankMat);
      tank.position.set(-b.w * 0.28, 0.12 + b.h + 0.32, -b.d * 0.22);
      grp.add(tank);

      if (b.hasPergola) {
        for (let s = -2; s <= 2; s++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.48, 0.05, 0.08), trimMat);
          slat.position.set(b.w * 0.18, 0.12 + b.h + 0.28, s * 0.18);
          grp.add(slat);
        }
      }
      scene.add(grp);
    }

    // Lush layered double-puff canopy street trees + ground contact disc
    for (const [tx, tz, rad] of TREE_POSITIONS) {
      const tShadow = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.85, rad * 0.85, 0.015, 14), shadowMat);
      tShadow.position.set(tx + 0.14, 0.02, tz + 0.14);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, rad * 1.35, 8), treeTrunkMat);
      trunk.position.set(tx, rad * 0.68, tz);
      const canopyA = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), treeLeafMat);
      canopyA.position.set(tx, rad * 1.62, tz);
      const canopyB = new THREE.Mesh(new THREE.IcosahedronGeometry(rad * 0.68, 1), treeLeafHiMat);
      canopyB.position.set(tx + rad * 0.22, rad * 2.02, tz - rad * 0.12);
      scene.add(tShadow, trunk, canopyA, canopyB);
    }

    // Highlighted Center Vacant Plot (`x=0.25, z=-1.35`) + Corner Bollards + Two Stylized Viewer Silhouettes + Billboard + Cobalt Perimeter Line
    const px = 0.25;
    const pz = -1.35;
    const pw = 2.9;
    const pd = 2.4;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.08, pd), parcelPadMat);
    pad.position.set(px, 0.04, pz);
    scene.add(pad);

    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const bollard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.14), tankMat);
      bollard.position.set(px + cx * (pw / 2 - 0.1), 0.22, pz + cz * (pd / 2 - 0.1));
      scene.add(bollard);
    }

    // Two stylized architectural figurines inspecting the lot
    for (const [fx, fz] of [[px + 0.48, pz + 0.42], [px + 0.82, pz + 0.56]]) {
      const fBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.34, 10), suvMat);
      fBody.position.set(fx, 0.25, fz);
      const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), wallMat);
      fHead.position.set(fx, 0.49, fz);
      scene.add(fBody, fHead);
    }

    // Billboard sign standing inside lot
    const boardLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 0.06), tankMat);
    boardLeg1.position.set(px - 0.55, 0.3, pz + 0.55);
    const boardLeg2 = boardLeg1.clone();
    boardLeg2.position.set(px - 0.05, 0.3, pz + 0.55);
    const boardFace = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.46, 0.07), wallMat);
    boardFace.position.set(px - 0.30, 0.58, pz + 0.55);
    scene.add(boardLeg1, boardLeg2, boardFace);

    if (highlightParcel) {
      const glowRing = new THREE.Mesh(
        new THREE.BoxGeometry(pw + 0.24, 0.06, pd + 0.24),
        accentMat
      );
      glowRing.position.set(px, 0.018, pz);
      scene.add(glowRing);
    }

    // Two gliding SUVs along the boulevard road + ground shadows
    const carT = (lf % 180) / 180;
    const suvX = -6.0 + carT * 12.0;
    for (const [vx, vz, col] of [[suvX, 0.48, suvMat], [3.2 - carT * 6.5, 1.24, wallMat]] as const) {
      const car = new THREE.Group();
      car.position.set(vx, 0.12, vz);
      const cShadow = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.015, 0.66), shadowMat);
      cShadow.position.set(0.06, -0.05, 0.06);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.58), col);
      lower.position.y = 0.14;
      const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.50), col);
      cabin.position.set(-0.05, 0.38, 0);
      car.add(cShadow, lower, cabin);
      scene.add(car);
    }

    // Render using single cached offscreen WebGLRenderer if browser supports WebGL, fallback to clean DataURL
    let url = '';
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = rw;
      canvas.height = rh;
      const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, preserveDrawingBuffer: true});
      renderer.setSize(rw, rh, false);
      renderer.setClearColor(0x000000, 0);
      renderer.render(scene, cam);
      url = canvas.toDataURL('image/png');
      renderer.dispose();
    }

    // Project 3D world callouts cleanly to 2D coordinates inside stage container
    const proj = callouts.map((c) => {
      const v = new THREE.Vector3(...c.worldPos);
      v.project(cam);
      const sx = (v.x * 0.5 + 0.5) * rw;
      const sy = (-v.y * 0.5 + 0.5) * rh;
      return {...c, sx, sy};
    });

    return {dataUrl: url, projectedCallouts: proj};
  }, [lf, stageHeightPx, panX, zoomScale, highlightParcel, theme.cobalt, callouts]);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: stageTopPx,
        height: stageHeightPx,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 8,
      }}
    >
      {/* 3D WebGL Diorama raster with optical rack-focus blur + feathered top/bottom mask into paper */}
      <div
        style={{
          width: CANVAS_W,
          height: '100%',
          filter: focusBlurPx > 0.2 ? `blur(${focusBlurPx.toFixed(1)}px)` : 'none',
          transform: focusBlurPx > 0.2 ? `scale(${1 + focusBlurPx * 0.004})` : 'scale(1)',
          maskImage: 'radial-gradient(ellipse 92% 78% at 50% 48%, black 48%, transparent 94%)',
          WebkitMaskImage: 'radial-gradient(ellipse 92% 78% at 50% 48%, black 48%, transparent 94%)',
        }}
      >
        {dataUrl && (
          <img
            src={dataUrl}
            alt="3D Isometric Diorama"
            style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}}
          />
        )}
      </div>

      {/* Crisp 3D-tracked callouts rendered sharp ABOVE diorama unless blurred out */}
      {focusBlurPx < 2.5 && projectedCallouts.map((c) => {
        const s = tactileSpring(frame, fps, startFrame + (c.appearFrame ?? 8));
        const ox = c.offsetPx?.[0] ?? 0;
        const oy = c.offsetPx?.[1] ?? -85;
        return (
          <React.Fragment key={c.id}>
            {c.withLeader !== false && (
              <svg
                width={CANVAS_W}
                height={stageHeightPx}
                style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: s}}
              >
                <line
                  x1={c.sx}
                  y1={c.sy}
                  x2={c.sx + ox}
                  y2={c.sy + oy + 22}
                  stroke={theme.inkMuted}
                  strokeWidth={1.6}
                />
                <circle cx={c.sx} cy={c.sy} r={4.5} fill={theme.cobalt} stroke="#FFFFFF" strokeWidth={1.5} />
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
                backgroundColor: 'rgba(255, 255, 255, 0.94)',
                border: `1.5px solid ${theme.keyline}`,
                borderBottom: `3px solid ${theme.paperEdge}`,
                fontFamily: FONT_UI,
                fontSize: 25,
                fontWeight: 700,
                color: theme.ink,
                whiteSpace: 'nowrap',
              }}
            >
              <span>{c.text}</span>
              {c.accentText && (
                <span style={{color: theme.cobalt, marginLeft: 8}}>{c.accentText}</span>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
