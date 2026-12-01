import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  FONT_MONO,
  FONT_MONUMENT,
  FONT_NUM,
  FONT_SANS,
  FONT_SERIF,
  HEIGHT,
  PALETTE,
  WIDTH,
  bounceSpring,
  clamp01,
  lerp,
  smoothSpring,
  snappySpring,
} from './designSystem';
import {
  EditorialPaperGrain,
  FloorPerspectiveText,
  HollowSvgText,
  MagnoliaLotusEmblem,
  SpecCard,
  SpringReveal,
} from './NobleBrandMarks';
import {
  GoldParticleWave3DStage,
  RisingTowers3DStage,
  Sector88Masterplan3DStage,
} from './Iso3DArchitecture';
import {TIMELINE} from './timelineBridge';
import {getSceneAtFrame, getTrig} from './timelineTypes';

/**
 * 3D Angled Floating Render Card (IG Reel 3 style — matte chamfered border, crisp 3D perspective tilt, zero drop shadow)
 */
const RenderShardCard: React.FC<{
  src: string;
  label: string;
  sub: string;
  width: number;
  height: number;
  rotY: number;
  rotX?: number;
  rotZ?: number;
  progress: number;
  style?: React.CSSProperties;
}> = ({src, label, sub, width, height, rotY, rotX = 4, rotZ = 0, progress, style}) => {
  const s = clamp01(progress);
  return (
    <div
      style={{
        width,
        height,
        perspective: 1100,
        opacity: Math.min(1, s * 1.8),
        transform: `translateY(${((1 - s) * 44).toFixed(1)}px) scale(${(0.88 + 0.12 * s).toFixed(3)})`,
        ...style,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
          backgroundColor: PALETTE.peacockDeep,
          border: `2.5px solid ${PALETTE.goldBright}`,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <Img
          src={staticFile(`assets/${src}`)}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
        {/* Deep Peacock matte label footer inside card */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(11, 46, 56, 0.94)',
            borderTop: `2px solid ${PALETTE.goldBright}`,
            padding: '12px 16px',
          }}
        >
          <div style={{fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, color: PALETTE.goldBright, letterSpacing: 1.6}}>
            {sub}
          </div>
          <div style={{fontFamily: FONT_NUM, fontSize: 22, fontWeight: 700, color: PALETTE.ivory, marginTop: 2}}>
            {label}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * PASS B — 3D & EDITORIAL INTERLUDES / OVERLAYS (RGBA Transparent over B-roll, 100% Opaque on 3D Cutaways & Finale)
 */
export const PassBInterludes: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {scene, numId} = getSceneAtFrame(TIMELINE, frame);
  const sceneId = String(scene.id);
  const lf = frame - scene.startFrame;
  const tr = scene.triggers || {};

  // =========================================================================
  // SCENE 4A CUTAWAYS ("tall towers" -> 3D Flash, "grand entrances" -> Portal Contour)
  // =========================================================================
  if (sceneId === 's04a') {
    const cutTowers = scene.cutaways?.find((c) => c.id === 'tallTowersCutaway');
    const cutEntrance = scene.cutaways?.find((c) => c.id === 'entranceCutaway');
    const tTowers = cutTowers?.localStartFrame ?? getTrig(tr, ['tallTowersCutaway', 'tallTowers', 'towers'], 89);
    const tEntrances = cutEntrance?.localStartFrame ?? getTrig(tr, ['entranceCutaway', 'grandEntrances', 'entrances'], 132);
    const tEndCutaways = cutEntrance?.localEndFrame ?? 174;

    // Sub-window 1: 3D Rising S+31 Towers Flash Preview (Full-frame Opaque)
    if (lf >= tTowers && lf < tEntrances) {
      const fLocal = lf - tTowers;
      const winDur = Math.max(24, tEntrances - tTowers);
      const enter = snappySpring(fLocal, fps, 0);
      return (
        <AbsoluteFill style={{backgroundColor: PALETTE.obsidian, overflow: 'hidden'}}>
          {/* Plane 2 + Plane 1 inside deterministic stacking context: GLSL Dusk Sky (0) -> Giant Text (1) -> Dusk 3D Towers (2) */}
          <RisingTowers3DStage
            localFrame={fLocal}
            durationFrames={winDur}
            mode="flash"
            backdrop={
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 230,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: Math.max(0.75, enter * 0.95),
                  transform: `scale(${(0.92 + 0.08 * enter).toFixed(3)})`,
                }}
              >
                <div style={{fontFamily: FONT_NUM, fontSize: 240, fontWeight: 700, letterSpacing: -10, lineHeight: 0.84, color: PALETTE.ivory}}>
                  S+31
                </div>
                <HollowSvgText
                  text="TOWERS"
                  fontSize={190}
                  strokeColor={PALETTE.goldBright}
                  fillColor="rgba(11, 46, 56, 0.48)"
                  strokeWidth={3.4}
                  width={960}
                />
              </div>
            }
          />
        </AbsoluteFill>
      );
    }

    // Sub-window 2: Grand Entrance Portal Contour (Transparent over broll_s04_entrance.mp4)
    if (lf >= tEntrances && lf < tEndCutaways) {
      const fLocal = lf - tEntrances;
      const pArc = snappySpring(fLocal, fps, 0);
      const dashLen = 1900;
      return (
        <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
          {/* Ref 04-style animated Terracotta + Gold architectural portal contour frame */}
          <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
            <path
              d="M 140 1240 L 140 520 Q 540 280 940 520 L 940 1240"
              fill="none"
              stroke={PALETTE.ivory}
              strokeWidth={3.8}
              strokeDasharray={dashLen}
              strokeDashoffset={dashLen * (1 - pArc)}
            />
            <path
              d="M 164 1220 L 164 544 Q 540 318 916 544 L 916 1220"
              fill="none"
              stroke={PALETTE.terracotta}
              strokeWidth={2.6}
              strokeDasharray={dashLen}
              strokeDashoffset={dashLen * (1 - pArc)}
            />
            <path
              d="M 186 1200 L 186 566 Q 540 356 894 566 L 894 1200"
              fill="none"
              stroke={PALETTE.goldBright}
              strokeWidth={1.6}
              strokeDasharray={dashLen}
              strokeDashoffset={dashLen * (1 - pArc)}
            />
          </svg>
          <SpringReveal localFrame={fLocal} delayFrames={4} style={{position: 'absolute', left: 64, top: 240}}>
            <SpecCard
              kicker="ARRIVAL EXPERIENCE"
              title="GRAND ARRIVAL PLAZA"
              sub="Palm-Lined Boulevard · Winged Architectural Gate"
              badge="S+31"
              theme="peacock"
              width={450}
            />
          </SpringReveal>
        </AbsoluteFill>
      );
    }

    return <AbsoluteFill style={{backgroundColor: 'transparent'}} />;
  }

  // =========================================================================
  // SCENE 4_3D_TOWERS: Pure 3D S+31 Architectural Sweep (72f Full-Frame Opaque)
  // =========================================================================
  if (sceneId === 's04_3d_towers') {
    const enter = snappySpring(lf, fps, getTrig(tr, ['towerRiseStart'], 0));
    const crownLock = bounceSpring(lf, fps, getTrig(tr, ['towerCrownLock'], 36));
    return (
      <AbsoluteFill style={{backgroundColor: PALETTE.obsidian, overflow: 'hidden'}}>
        <RisingTowers3DStage
          localFrame={lf}
          durationFrames={scene.durationFrames || 72}
          mode="crown"
          backdrop={
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 185,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                opacity: Math.max(0.78, enter * 0.96),
                transform: `scale(${(0.92 + 0.08 * enter + 0.03 * crownLock).toFixed(3)})`,
              }}
            >
              <div style={{fontFamily: FONT_NUM, fontSize: 240, fontWeight: 700, letterSpacing: -10, lineHeight: 0.84, color: PALETTE.ivory}}>
                S+31
              </div>
              <HollowSvgText
                text="TOWERS"
                fontSize={190}
                strokeColor={PALETTE.goldBright}
                fillColor="rgba(11, 46, 56, 0.48)"
                strokeWidth={3.4}
                width={960}
              />
            </div>
          }
        />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // SCENE 5: "Luxury means space, luxury means privacy, luxury means peace."
  // Over interior B-roll pans (broll_s05_1..3) + 3D Bedroom Render Shards & Fire-Pit Courtyard
  // =========================================================================
  if (sceneId === 's05' || numId === 5) {
    const tSpace = getTrig(tr, ['spaceWord', 'space'], 44);
    const tPrivacy = getTrig(tr, ['cutPrivacy', 'privacy'], 72);
    const tPrivacyWord = getTrig(tr, ['privacyWord'], 112);
    const tPeace = getTrig(tr, ['cutPeace', 'peace'], 141);
    const tPeaceWord = getTrig(tr, ['peaceWord'], 185);

    // Beat 1: SPACE — 3D Floor-Plane Perspective Type + Architectural Dimension Caliper
    if (lf < tPrivacy) {
      const pCal = snappySpring(lf, fps, 10);
      const pS = bounceSpring(lf, fps, Math.max(18, tSpace - 14));
      const pWordPulse = bounceSpring(lf, fps, tSpace);
      return (
        <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
          <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, opacity: pCal}}>
            <line x1={90} y1={1160} x2={990} y2={1160} stroke={PALETTE.ivory} strokeWidth={2.5} />
            <line x1={90} y1={1142} x2={90} y2={1178} stroke={PALETTE.goldBright} strokeWidth={3.5} />
            <line x1={990} y1={1142} x2={990} y2={1178} stroke={PALETTE.goldBright} strokeWidth={3.5} />
          </svg>
          <FloorPerspectiveText
            text="SPACE"
            sub="4,451 SQ. FT. · BIGGER THAN 1-KANAL"
            color={PALETTE.goldBright}
            subColor={PALETTE.ivory}
            fontSize={164}
            rotateXDeg={56}
            skewDeg={-14}
            scrim
            scrimBg="rgba(11, 46, 56, 0.88)"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 895,
              opacity: pS,
              transform: `scale(${(0.9 + 0.08 * pS + 0.04 * pWordPulse).toFixed(3)})`,
            }}
          />
        </AbsoluteFill>
      );
    }

    // Beat 2: PRIVACY — 3D Angled Floating Render Shards over Deep Peacock Editorial Backdrop
    if (lf < tPeace) {
      const fLocal = lf - tPrivacy;
      const pCard1 = bounceSpring(fLocal, fps, 0);
      const pCard2 = bounceSpring(fLocal, fps, 8);
      const pTitle = snappySpring(fLocal, fps, 2);
      const pWord = bounceSpring(lf, fps, tPrivacyWord);
      return (
        <AbsoluteFill style={{backgroundColor: 'rgba(11, 46, 56, 0.92)', overflow: 'hidden'}}>
          <EditorialPaperGrain
            id="nm-grain-s05b"
            width={WIDTH}
            height={HEIGHT}
            dotColor={PALETTE.peacockBright}
            lineColor="rgba(244, 200, 106, 0.10)"
            opacity={0.75}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 235,
              textAlign: 'center',
              opacity: Math.max(0.7, pTitle),
              transform: `scale(${(0.96 + 0.04 * pWord).toFixed(3)})`,
            }}
          >
            <div style={{fontFamily: FONT_MONUMENT, fontSize: 200, lineHeight: 0.85, color: PALETTE.ivory, letterSpacing: 4}}>
              PRIVACY
            </div>
            <div style={{fontFamily: FONT_MONO, fontSize: 18, color: PALETTE.goldBright, letterSpacing: 4, marginTop: 8}}>
              SPACIOUS LIFT LOBBIES · DUAL MASTER SUITES
            </div>
          </div>

          <RenderShardCard
            src="nv_bedroom_02.jpg"
            label="MASTER SUITE 01"
            sub="PRIVATE BALCONY ACCESS"
            width={560}
            height={360}
            rotY={-16 + Math.sin(fLocal * 0.05) * 3}
            rotX={6}
            rotZ={-2}
            progress={pCard1}
            style={{position: 'absolute', left: 56, top: 465}}
          />
          <RenderShardCard
            src="nv_bedroom_03.jpg"
            label="GRAND SUITE 02"
            sub="VRV CLIMATE · MARBLE FINISHES"
            width={560}
            height={360}
            rotY={16 - Math.sin(fLocal * 0.05) * 3}
            rotX={-4}
            rotZ={2}
            progress={pCard2}
            style={{position: 'absolute', right: 56, top: 870}}
          />
        </AbsoluteFill>
      );
    }

    // Beat 3: PEACE — Sunken Fire-Pit Courtyard Showcase (nv_project_photo_22.jpg) + Brass Dial Ticks (Ref 03)
    const fLocal = lf - tPeace;
    const pRing = snappySpring(fLocal, fps, 0);
    const pCourtyard = bounceSpring(fLocal, fps, 2);
    const pPeace = bounceSpring(fLocal, fps, 10);
    const pWord = bounceSpring(lf, fps, tPeaceWord);
    return (
      <AbsoluteFill style={{backgroundColor: 'rgba(11, 46, 56, 0.56)', overflow: 'hidden'}}>
        <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, opacity: pRing}}>
          <circle
            cx={540}
            cy={860}
            r={340}
            fill="none"
            stroke={PALETTE.goldBright}
            strokeWidth={2}
            strokeDasharray="12 10"
          />
          <circle cx={540} cy={860} r={268} fill="none" stroke={PALETTE.ivory} strokeWidth={1.4} opacity={0.55} />
          <circle cx={246} cy={690} r={8} fill={PALETTE.goldBright} />
          <circle cx={540} cy={520} r={8} fill={PALETTE.terracotta} />
          <circle cx={834} cy={690} r={8} fill={PALETTE.goldBright} />
        </svg>

        {/* Sunken Fire-Pit Courtyard Chamfered Render Card */}
        <RenderShardCard
          src="nv_project_photo_22.jpg"
          label="SUNKEN FIRE-PIT PAVILION"
          sub="LANDSCAPED COURTYARD · TWILIGHT SANCTUARY"
          width={680}
          height={420}
          rotY={Math.sin(fLocal * 0.05) * 4}
          rotX={4}
          progress={pCourtyard}
          style={{position: 'absolute', left: 200, top: 295}}
        />

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 840,
            textAlign: 'center',
            opacity: Math.max(0.65, pPeace),
            transform: `scale(${(0.9 + 0.08 * pPeace + 0.04 * pWord).toFixed(3)})`,
          }}
        >
          <div style={{fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, letterSpacing: 5, color: PALETTE.goldBright}}>
            01 SPACE · 02 PRIVACY · 03 PEACE
          </div>
          <div style={{fontFamily: FONT_MONUMENT, fontSize: 210, lineHeight: 0.88, color: PALETTE.ivory, letterSpacing: 6, marginTop: 8}}>
            PEACE
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // SCENE 6: AQUATIC TOWNSHIP DROP
  // Beat 6.1 (0..108): Opaque 3D Isometric Sector 88 Masterplan (Blocks C1-C3, D1-D2, E1, CLUB, RETAIL)
  // Beat 6.2 (108..288): Transparent Ref 04 Architectural Contour + Waterway Trace over Drone Lagoon & Central Vista B-roll
  // Beat 6.3 (288..381): Opaque Dual Vertical Amenity Render Showcase Cards (IG Reel 3 style)
  // Beat 6.4 (381..474): Transparent over Active Tower Crane & Foundations B-roll with EXTRAORDINARY callout
  // =========================================================================
  if (sceneId === 's06' || numId === 6) {
    const tLagoon = scene.brollClips?.[1]?.localStartFrame ?? 108;
    const tAmen = scene.brollClips?.[3]?.localStartFrame ?? getTrig(tr, ['resortAmenities', 'amenities', 'resort'], 288);
    const tCrane = scene.brollClips?.[4]?.localStartFrame ?? 381;

    // Beat 6.1: Full-frame Opaque 3D Isometric Sector 88 Masterplan
    if (lf < tLagoon) {
      const enter = snappySpring(lf, fps, 0);
      return (
        <AbsoluteFill style={{backgroundColor: PALETTE.obsidian, overflow: 'hidden'}}>
          <Sector88Masterplan3DStage
            localFrame={lf}
            durationFrames={Math.max(60, tLagoon)}
            triggers={tr}
            backdrop={
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 180,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  opacity: Math.max(0.75, enter),
                }}
              >
                <div style={{fontFamily: FONT_MONUMENT, fontSize: 164, lineHeight: 0.85, color: PALETTE.ivory, letterSpacing: 4}}>
                  18 ACRES
                </div>
                <HollowSvgText
                  text="SITE NO. 5"
                  fontSize={154}
                  strokeColor={PALETTE.goldBright}
                  fillColor="rgba(11, 46, 56, 0.45)"
                  strokeWidth={3.4}
                  width={960}
                />
              </div>
            }
          />
        </AbsoluteFill>
      );
    }

    // Beat 6.2: Transparent B-roll Contour Overlays over Lagoon Pool & Central Vista / Lazy River Scale Model
    if (lf < tAmen) {
      const fLocal = lf - tLagoon;
      const pLine = smoothSpring(fLocal, fps, 0);
      const pWater = snappySpring(fLocal, fps, Math.max(20, getTrig(tr, ['waterways'], 185) - tLagoon - 20));
      return (
        <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
          {/* Ref 04 animated architectural blueprint perimeter & Peacock-Gold waterway spline */}
          <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
            <rect
              x={60}
              y={490}
              width={960}
              height={860}
              fill="none"
              stroke={PALETTE.ivory}
              strokeWidth={2.2}
              strokeDasharray="16 10"
              opacity={0.78 * pLine}
            />
            <path
              d="M 110 1120 C 320 960, 740 1040, 960 820"
              fill="none"
              stroke={PALETTE.peacockBright}
              strokeWidth={8}
              strokeDasharray={1200}
              strokeDashoffset={1200 * (1 - pWater)}
              opacity={0.85}
            />
            <path
              d="M 110 1120 C 320 960, 740 1040, 960 820"
              fill="none"
              stroke={PALETTE.goldBright}
              strokeWidth={3}
              strokeDasharray={1200}
              strokeDashoffset={1200 * (1 - pWater)}
            />
            <circle cx={110} cy={1120} r={10 * pWater} fill={PALETTE.goldBright} />
            <circle cx={960} cy={820} r={10 * pWater} fill={PALETTE.ivory} stroke={PALETTE.peacock} strokeWidth={2.5} />
          </svg>
          <FloorPerspectiveText
            text="AQUATIC VISTA"
            sub="EUROPEAN-INSPIRED WATERWAYS"
            color={PALETTE.goldBright}
            subColor={PALETTE.ivory}
            fontSize={122}
            rotateXDeg={56}
            skewDeg={-10}
            scrim
            scrimBg="rgba(11, 46, 56, 0.90)"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 1120,
              opacity: pWater,
            }}
          />
        </AbsoluteFill>
      );
    }

    // Beat 6.3: Dual Vertical Render Showcase Cards (IG Reel 3 style — Deep Peacock Studio Showcase)
    if (lf < tCrane) {
      const fLocal = lf - tAmen;
      const pEnter = snappySpring(fLocal, fps, 0);
      const pC1 = bounceSpring(fLocal, fps, 4);
      const pC2 = bounceSpring(fLocal, fps, 8);
      const swapIdx = fLocal >= 46 ? 1 : 0;
      const leftSrc = swapIdx === 0 ? 'nv_render_3.jpg' : 'about_banner_img72.jpg';
      const leftTitle = swapIdx === 0 ? 'AQUATIC LAGOON' : '18-ACRE TOWNSHIP';
      const leftSub = swapIdx === 0 ? 'RESORT PODIUM WATERWAYS' : 'OPEN GREEN LANDSCAPE';
      const rightSrc = swapIdx === 0 ? 'gallery_banner_img75_1.jpg' : 'hero_banner_img63.jpg';
      const rightTitle = swapIdx === 0 ? 'SPORTS & CLUB DECK' : 'TWILIGHT ELEVATION';
      const rightSub = swapIdx === 0 ? 'COURTS · JOGGING TRACK · BOWLING' : '2,500+ PARKING · 3-TIER SEC';

      return (
        <AbsoluteFill style={{backgroundColor: PALETTE.peacockDeep, overflow: 'hidden'}}>
          <EditorialPaperGrain
            id="nm-grain-s06c"
            width={WIDTH}
            height={HEIGHT}
            dotColor={PALETTE.peacockBright}
            lineColor="rgba(244, 200, 106, 0.12)"
            opacity={0.78}
          />
          <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, opacity: 0.65}}>
            <rect x={44} y={130} width={992} height={1340} fill="none" stroke="rgba(244, 200, 106, 0.25)" strokeWidth={1.5} />
            <line x1={540} y1={160} x2={540} y2={1450} stroke={PALETTE.goldBright} strokeWidth={1.5} strokeDasharray="6 8" />
          </svg>

          <div style={{position: 'absolute', left: 0, right: 0, top: 205, textAlign: 'center', opacity: Math.max(0.7, pEnter)}}>
            <div style={{fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, letterSpacing: 4, color: PALETTE.goldBright}}>
              RESORT-STYLE LIFESTYLE // SECTOR 88
            </div>
            <div style={{fontFamily: FONT_MONUMENT, fontSize: 132, lineHeight: 0.9, color: PALETTE.ivory, letterSpacing: 3, marginTop: 8}}>
              EXTRAORDINARY
            </div>
          </div>

          <RenderShardCard
            src={leftSrc}
            label={leftTitle}
            sub={leftSub}
            width={452}
            height={680}
            rotY={11}
            rotX={3}
            progress={pC1}
            style={{position: 'absolute', left: 60, top: 430}}
          />
          <RenderShardCard
            src={rightSrc}
            label={rightTitle}
            sub={rightSub}
            width={452}
            height={680}
            rotY={-11}
            rotX={3}
            progress={pC2}
            style={{position: 'absolute', right: 60, top: 490}}
          />
        </AbsoluteFill>
      );
    }

    // Beat 6.4: Active Tower Crane & Foundations B-roll + Ref 04 Wireframe Tower Extrusion
    const fCrane = lf - tCrane;
    const pExt = bounceSpring(fCrane, fps, Math.max(8, getTrig(tr, ['extraordinary'], 420) - tCrane));
    const pReticle = snappySpring(fCrane, fps, 0);
    const pWireUp = smoothSpring(fCrane, fps, 2);
    return (
      <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
        {/* Ref 04 Wireframe Architectural Facade Extrusion climbing out of foundations (right-center) */}
        <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, opacity: 0.92 * pReticle}}>
          <path d="M 60 250 L 60 184 L 124 184" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} />
          <path d="M 956 184 L 1020 184 L 1020 250" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} />
          <path d="M 60 1340 L 60 1400 L 124 1400" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} />
          <path d="M 956 1400 L 1020 1400 L 1020 1340" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} />

          {/* Perspective Wireframe Rising Tower Ghost */}
          <g>
            {(() => {
              const baseY = 1090;
              const topY = baseY - 620 * pWireUp;
              const colX1 = 620;
              const colX2 = 815;
              const colX3 = 955;
              const floors = 12;
              return (
                <>
                  {/* Translucent Peacock architectural volume planes so wireframe reads sharply over busy site dirt */}
                  <polygon
                    points={`${colX1},${baseY} ${colX2},${baseY + 22} ${colX2},${topY} ${colX1},${topY + 26}`}
                    fill="rgba(11, 46, 56, 0.34)"
                  />
                  <polygon
                    points={`${colX2},${baseY + 22} ${colX3},${baseY} ${colX3},${topY + 24} ${colX2},${topY}`}
                    fill="rgba(18, 72, 86, 0.44)"
                  />
                  {/* Bold vertical corner ribs */}
                  <line x1={colX1} y1={baseY} x2={colX1} y2={topY + 26} stroke={PALETTE.ivory} strokeWidth={3.5} />
                  <line x1={colX2} y1={baseY + 22} x2={colX2} y2={topY} stroke={PALETTE.goldBright} strokeWidth={4} />
                  <line x1={colX3} y1={baseY} x2={colX3} y2={topY + 24} stroke={PALETTE.ivory} strokeWidth={3.5} />
                  {/* Crown cap polygon */}
                  <polygon
                    points={`${colX1},${topY + 26} ${colX2},${topY} ${colX3},${topY + 24} ${colX2},${topY + 46}`}
                    fill="rgba(11, 46, 56, 0.65)"
                    stroke={PALETTE.goldBright}
                    strokeWidth={3}
                  />
                  {/* Progressive extruded slab ribs */}
                  {Array.from({length: floors}).map((_, idx) => {
                    const threshold = (idx + 1) / floors;
                    if (pWireUp < threshold * 0.72) return null;
                    const fy = baseY - ((baseY - topY) * (idx + 1)) / floors;
                    return (
                      <g key={idx} opacity={0.92}>
                        <line x1={colX1} y1={fy + 24} x2={colX2} y2={fy} stroke={idx % 3 === 0 ? PALETTE.goldBright : PALETTE.ivory} strokeWidth={idx % 3 === 0 ? 2.8 : 1.8} />
                        <line x1={colX2} y1={fy} x2={colX3} y2={fy + 22} stroke={idx % 3 === 0 ? PALETTE.goldBright : PALETTE.ivory} strokeWidth={idx % 3 === 0 ? 2.8 : 1.8} />
                      </g>
                    );
                  })}
                  <text
                    x={colX2}
                    y={topY - 14}
                    textAnchor="middle"
                    fontFamily={FONT_MONO}
                    fontSize={16}
                    fontWeight={700}
                    letterSpacing={2.5}
                    fill={PALETTE.goldBright}
                    stroke={PALETTE.obsidian}
                    strokeWidth={4}
                    paintOrder="stroke fill"
                  >
                    {`S+${Math.round(31 * pWireUp)} // EXTRUDING`}
                  </text>
                </>
              );
            })()}
          </g>
        </svg>

        <SpringReveal localFrame={fCrane} delayFrames={4} style={{position: 'absolute', left: 76, top: 204}}>
          <SpecCard
            kicker="LIVE SITE PROGRESS"
            title="POSSESSION DEC 2030"
            sub="Active Foundations · Stilt + 31 Floors"
            badge="PBRERA-SAS81-PR1294"
            theme="peacock"
            width={460}
          />
        </SpringReveal>
        <FloorPerspectiveText
          text="EXTRAORDINARY"
          sub="EVERY SINGLE DAY · NOBLE MAGNOLLIA"
          color={PALETTE.goldBright}
          subColor={PALETTE.ivory}
          fontSize={106}
          rotateXDeg={56}
          skewDeg={-10}
          scrim
          scrimBg="rgba(11, 46, 56, 0.90)"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 1120,
            opacity: pExt,
          }}
        />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // SCENE 9 OUTRO FINALE (s09_endcard, 75f): 08_fb_kf_17 3D Gold Particle Silk + Noble Dual-Brand & RERA Lockup
  // =========================================================================
  if (sceneId === 's09_endcard') {
    const fEnd = lf;
    const pLogo = snappySpring(fEnd, fps, getTrig(tr, ['endLockup'], 0));
    const pEmblem = bounceSpring(fEnd, fps, 4);
    const pRule = snappySpring(fEnd, fps, 8);
    const pRera = bounceSpring(fEnd, fps, getTrig(tr, ['reraReveal', 'rera'], 24));

    return (
      <AbsoluteFill style={{backgroundColor: PALETTE.obsidian, overflow: 'hidden'}}>
        {/* Three.js WebGL 3D Sweeping Champagne-Gold Silk Particle Waves (Ref 08_fb_kf_17 aesthetic!) */}
        <GoldParticleWave3DStage localFrame={fEnd} durationFrames={scene.durationFrames || 75} />

        {/* Subtle Architectural Outer Hairline Border */}
        <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none'}}>
          <rect x={48} y={108} width={984} height={1704} fill="none" stroke="rgba(227, 174, 72, 0.22)" strokeWidth={1.2} />
        </svg>

        {/* Main Center Dual-Brand Lockup */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            right: 64,
            top: 525,
            zIndex: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          {/* Top Brand Row: Official White Noble Ventures Logo | Gold 5-Petal Lotus + NOBLE MAGNOLLIA */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 44,
              opacity: Math.max(0.75, pLogo),
              transform: `translateY(${((1 - pLogo) * 24).toFixed(1)}px)`,
            }}
          >
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <Img
                src={staticFile('assets/nv_footer_logo.png')}
                style={{width: 224, height: 'auto', objectFit: 'contain'}}
              />
            </div>

            <div
              style={{
                width: 2,
                height: 156 * Math.max(0.4, pRule),
                backgroundColor: PALETTE.ivory,
                opacity: 0.85,
              }}
            />

            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
              <div style={{alignSelf: 'flex-end', marginBottom: -8}}>
                <MagnoliaLotusEmblem size={140} progress={Math.max(0.65, pEmblem)} />
              </div>
              <div
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 34,
                  fontWeight: 700,
                  letterSpacing: 7,
                  color: PALETTE.ivory,
                  lineHeight: 1,
                }}
              >
                NOBLE
              </div>
              <div
                style={{
                  fontFamily: FONT_NUM,
                  fontSize: 50,
                  fontWeight: 700,
                  letterSpacing: 3,
                  color: PALETTE.goldBright,
                  lineHeight: 1.05,
                }}
              >
                MAGNOLLIA
              </div>
            </div>
          </div>

          {/* Sleek Champagne Gold Horizontal Hairline (Ref 08_fb_kf_17) */}
          <div
            style={{
              width: 820 * Math.max(0.35, pRule),
              height: 1.5,
              backgroundColor: PALETTE.goldBright,
              marginTop: 68,
            }}
          />

          {/* Pure Typographic RERA & Official Address Lockup (zero boxy yellow rectangle!) */}
          <div
            style={{
              marginTop: 52,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 20,
              opacity: Math.max(0.1, pRera),
              transform: `translateY(${((1 - pRera) * 20).toFixed(1)}px)`,
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{width: 68, height: 1.5, backgroundColor: PALETTE.gold}} />
              <div
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: 23,
                  fontWeight: 700,
                  letterSpacing: 5,
                  color: PALETTE.goldBright,
                }}
              >
                PBRERA-SAS81-PR1294
              </div>
              <div style={{width: 68, height: 1.5, backgroundColor: PALETTE.gold}} />
            </div>

            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 2.8,
                color: PALETTE.ivory,
                textAlign: 'center',
              }}
            >
              SITE NO. 5, SECTOR 88, S.A.S. NAGAR, MOHALI
            </div>

            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: 2.4,
                color: PALETTE.goldMid,
                textAlign: 'center',
              }}
            >
              POSSESSION: DEC 2030 · 3+1 / 4+1 / 5+1 ULTRA-LUXURY RESIDENCES
            </div>

            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 15,
                fontWeight: 700,
                letterSpacing: 2.5,
                color: PALETTE.goldBright,
                marginTop: 4,
              }}
            >
              thenoblemagnollia.com
            </div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  return <AbsoluteFill style={{backgroundColor: 'transparent'}} />;
};
