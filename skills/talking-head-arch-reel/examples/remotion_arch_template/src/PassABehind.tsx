import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  FONT_MONO,
  FONT_MONUMENT,
  FONT_NUM,
  HEIGHT,
  PALETTE,
  WIDTH,
  bounceSpring,
  lerp,
  smoothSpring,
  snappySpring,
} from './designSystem';
import {
  CurvedArcText,
  EditorialPaperGrain,
  HollowSvgText,
} from './NobleBrandMarks';
import {Sector88ConnectivityRadar} from './Iso3DArchitecture';
import {TIMELINE} from './timelineBridge';
import {getSceneAtFrame, getTrig} from './timelineTypes';

/**
 * PASS A — BEHIND-SUBJECT LAYER (RGBA Transparent over A-roll BG, behind Apple Vision Rinki Cutout)
 * Exception: Scene 9 pre-outro uses a 100% opaque Matte Obsidian Studio Cutout Stage to replace the AMANTRA wall!
 */
export const PassABehind: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {scene, numId} = getSceneAtFrame(TIMELINE, frame);
  const sceneId = String(scene.id);
  const lf = frame - scene.startFrame;
  const tr = scene.triggers || {};

  // Shared subtle 3D architectural backdrop drift (never linear CSS; spring + sinusoidal breathing)
  const enter = snappySpring(lf, fps, 1);
  const driftY = Math.sin(lf * 0.04) * 6;
  const rotY = Math.sin(lf * 0.03) * 4;

  // SCENE 1: Sofa Hook ("Luxury sirf ghar mein nahi hoti, luxury woh hai jo aapke poore lifestyle ko redefine kar de.")
  if (sceneId === 's01' || numId === 1) {
    const pRedefine = bounceSpring(lf, fps, getTrig(tr, ['lifestyle', 'redefine'], 119));
    const pLux = snappySpring(lf, fps, getTrig(tr, ['luxuryHook', 'luxury'], 4));
    const tLuxTwo = getTrig(tr, ['luxuryTwo'], 71);
    const pOct = bounceSpring(lf, fps, tLuxTwo);
    // Keep Frame 0 alive immediately while snapping inward on spoken hook cues
    const baseOpen = Math.max(0.86, enter);
    const wordScale = 0.94 + 0.06 * Math.max(0.45, pLux);
    const octScale = 0.72 + 0.28 * pOct;
    return (
      <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
        {/* Frame 0 active architectural aperture calibration frame behind sofa */}
        <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, opacity: 0.78 * baseOpen}}>
          <line x1={88} y1={148} x2={88} y2={1450} stroke={PALETTE.goldBright} strokeWidth={1.6} strokeDasharray="8 10" />
          <line x1={992} y1={148} x2={992} y2={1450} stroke={PALETTE.peacockBright} strokeWidth={1.6} />
          <path d="M 88 210 L 88 148 L 154 148" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} />
          <path d="M 926 148 L 992 148 L 992 210" fill="none" stroke={PALETTE.peacockBright} strokeWidth={3} />
          <path d="M 88 1388 L 88 1450 L 154 1450" fill="none" stroke={PALETTE.peacockBright} strokeWidth={3} />
          <path d="M 926 1450 L 992 1450 L 992 1388" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} />
        </svg>

        {/* Ref 01 Chamfered Octagonal Peacock + Gold Architectural Aperture expanding behind Rinki on luxuryTwo (71) */}
        {lf >= tLuxTwo - 4 && (
          <svg
            width={WIDTH}
            height={HEIGHT}
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.92 * pOct,
              transform: `scale(${octScale.toFixed(3)})`,
              transformOrigin: '540px 840px',
            }}
          >
            <polygon
              points="180,220 900,220 996,316 996,1334 900,1430 180,1430 84,1334 84,316"
              fill="rgba(11, 46, 56, 0.34)"
              stroke={PALETTE.goldBright}
              strokeWidth={3.2}
            />
            <polygon
              points="204,244 876,244 970,338 970,1312 876,1406 204,1406 110,1312 110,338"
              fill="none"
              stroke={PALETTE.peacockBright}
              strokeWidth={1.5}
              strokeDasharray="10 8"
            />
            {/* Chamfer corner diagonal ticks */}
            <line x1={84} y1={316} x2={180} y2={220} stroke={PALETTE.terracotta} strokeWidth={4} />
            <line x1={900} y1={220} x2={996} y2={316} stroke={PALETTE.terracotta} strokeWidth={4} />
          </svg>
        )}

        {/* Giant Monument Typography behind Rinki's shoulders & upper sofa */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 325 + driftY,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `perspective(1000px) rotateY(${rotY.toFixed(2)}deg) scale(${wordScale.toFixed(3)})`,
            opacity: Math.max(0.88, pLux),
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONUMENT,
              fontSize: 215,
              lineHeight: 0.84,
              letterSpacing: 4,
              color: PALETTE.goldBright,
              textTransform: 'uppercase',
            }}
          >
            REDEFINE
          </div>
          <div
            style={{
              marginTop: 8,
              transform: `translateY(${((1 - pRedefine) * 32).toFixed(1)}px) scale(${(0.94 + 0.06 * pRedefine).toFixed(3)})`,
              opacity: Math.max(0.45, pRedefine),
            }}
          >
            <HollowSvgText
              text="LIFESTYLE"
              fontSize={205}
              strokeColor={PALETTE.ivory}
              fillColor="rgba(11, 46, 56, 0.84)"
              strokeWidth={4.5}
              width={1020}
            />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // SCENE 2: Exterior Louver Opener ("Welcome to Noble Magnollia by Noble Ventures — a benchmark...")
  if (sceneId === 's02' || numId === 2) {
    const pBench = bounceSpring(lf, fps, getTrig(tr, ['benchmark', 'nobleVentures', 'ventures'], 120));
    const pRes = snappySpring(lf, fps, getTrig(tr, ['residencies', 'exclusive'], 160));
    return (
      <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
        {/* Deep Peacock architectural matte band behind shoulders (keeps physical NOBLE MAGNOLLIA louver sign at y=280..590 clean!) */}
        <div
          style={{
            position: 'absolute',
            left: 54,
            right: 54,
            top: 642 + driftY * 0.5,
            height: 242,
            backgroundColor: 'rgba(11, 46, 56, 0.90)',
            borderTop: `2.5px solid ${PALETTE.goldBright}`,
            borderBottom: `2px solid ${PALETTE.peacockBright}`,
            opacity: Math.max(0.32, enter) * pBench,
          }}
        >
          <svg width={WIDTH - 108} height={242} style={{position: 'absolute', inset: 0}}>
            <path d="M 0 36 L 0 0 L 36 0" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} />
            <path d="M 936 0 L 972 0 L 972 36" fill="none" stroke={PALETTE.goldBright} strokeWidth={3} />
            <line x1={28} y1={14} x2={944} y2={14} stroke="rgba(244,200,106,0.28)" strokeWidth={1} strokeDasharray="6 6" />
          </svg>
        </div>

        {/* Giant BENCHMARK / SECTOR 88 sitting cleanly behind Rinki's shoulders (y=656..865) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 654 + driftY * 0.6,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: pBench,
            transform: `translateY(${((1 - pBench) * 38).toFixed(1)}px) scale(${(0.92 + 0.08 * pBench).toFixed(3)})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONUMENT,
              fontSize: 196,
              lineHeight: 0.85,
              letterSpacing: 3,
              color: PALETTE.goldBright,
            }}
          >
            BENCHMARK
          </div>
          <div
            style={{
              marginTop: 6,
              opacity: pRes * 0.94,
              transform: `translateY(${((1 - pRes) * 26).toFixed(1)}px)`,
            }}
          >
            <HollowSvgText
              text="SECTOR 88"
              fontSize={138}
              strokeColor={PALETTE.ivory}
              fillColor="rgba(18, 72, 86, 0.72)"
              strokeWidth={3}
              width={980}
            />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // SCENE 3: Scale Model Sector 88 ("Mohali ke Sector 88 mein aa raha hai...")
  // CRITICAL: Far-left architectural wing panel (x: 0..272, full height) covers the <3.5s bystander behind Rinki's cutout!
  if (sceneId === 's03' || numId === 3) {
    const pSec = snappySpring(lf, fps, getTrig(tr, ['sector88', 'sector', 'mohali'], 29));
    const pComf = bounceSpring(lf, fps, getTrig(tr, ['luxurySegment', 'betterLiving', 'comfort', 'living'], 119));
    const pWire = snappySpring(lf, fps, 12);
    return (
      <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
        {/* OPAQUE FAR-LEFT PEACOCK BLUEPRINT WING PANEL (masks bystander at x=0..272 cleanly behind Rinki!) */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 272,
            backgroundColor: PALETTE.peacock,
            borderRight: `3px solid ${PALETTE.goldBright}`,
          }}
        >
          <EditorialPaperGrain
            id="nm-grain-s03"
            width={272}
            height={HEIGHT}
            dotColor={PALETTE.peacockBright}
            lineColor="rgba(244, 200, 106, 0.14)"
            opacity={0.8}
          />
          <svg width={272} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
            <rect x={22} y={130} width={220} height={1520} fill={PALETTE.peacockDeep} stroke="rgba(244,200,106,0.28)" strokeWidth={1.2} />
            {Array.from({length: 18}).map((_, idx) => {
              const ty = 160 + idx * 82;
              return (
                <g key={idx}>
                  <line
                    x1={idx % 3 === 0 ? 204 : 234}
                    y1={ty}
                    x2={272}
                    y2={ty}
                    stroke={idx % 3 === 0 ? PALETTE.goldBright : PALETTE.peacockBright}
                    strokeWidth={1.5}
                  />
                </g>
              );
            })}
          </svg>
          <div
            style={{
              position: 'absolute',
              left: 44,
              top: 1090,
              transform: 'rotate(-90deg)',
              transformOrigin: 'left top',
              fontFamily: FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: 3.5,
              color: PALETTE.goldBright,
              whiteSpace: 'nowrap',
            }}
          >
            30.67° N · 76.70° E · SITE NO. 5 · SECTOR 88 · MOHALI
          </div>
        </div>

        {/* Ref 04 Wireframe Architectural Tower Contours rising alongside miniature scale towers (x=280..1040) */}
        <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0, opacity: 0.72 * pWire}}>
          {/* Right miniature tower wireframe elevation contour */}
          <g transform={`translate(0, ${((1 - pWire) * 70).toFixed(1)})`}>
            <polygon
              points="760,1190 760,645 920,610 1010,645 1010,1190"
              fill="none"
              stroke={PALETTE.ivory}
              strokeWidth={2}
              strokeDasharray="10 6"
            />
            <line x1={920} y1={610} x2={920} y2={1190} stroke={PALETTE.goldBright} strokeWidth={1.6} />
            {Array.from({length: 8}).map((_, idx) => {
              const fy = 685 + idx * 62;
              return (
                <g key={idx}>
                  <line x1={760} y1={fy} x2={920} y2={fy - 14} stroke={PALETTE.goldBright} strokeWidth={1.2} opacity={0.78} />
                  <line x1={920} y1={fy - 14} x2={1010} y2={fy} stroke={PALETTE.ivory} strokeWidth={1} opacity={0.62} />
                </g>
              );
            })}
            {/* Left mid-rise contour behind scale model */}
            <polygon
              points="318,1210 318,740 432,718 504,740 504,1210"
              fill="none"
              stroke={PALETTE.peacockBright}
              strokeWidth={2}
            />
            <line x1={432} y1={718} x2={432} y2={1210} stroke={PALETTE.goldBright} strokeWidth={1.4} />
          </g>
        </svg>

        {/* Giant behind-Rinki monument typography across upper wall/glass */}
        <div
          style={{
            position: 'absolute',
            left: 264,
            right: 20,
            top: 325 + driftY,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: pSec,
            transform: `translateY(${((1 - pSec) * 44).toFixed(1)}px) perspective(950px) rotateY(${rotY.toFixed(2)}deg)`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONUMENT,
              fontSize: 172,
              lineHeight: 0.85,
              letterSpacing: 3,
              color: PALETTE.ivory,
            }}
          >
            SECTOR 88
          </div>
          <div
            style={{
              marginTop: 6,
              opacity: Math.max(0.45, pComf),
              transform: `scale(${(0.92 + 0.08 * pComf).toFixed(3)})`,
            }}
          >
            <HollowSvgText
              text="MOHALI"
              fontSize={164}
              strokeColor={PALETTE.goldBright}
              fillColor="rgba(18, 72, 86, 0.75)"
              strokeWidth={4}
              width={840}
            />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // SCENE 4A: Beyond Ordinary ("Noble Magnollia premium finishes, tall towers...")
  if (sceneId === 's04a') {
    const tCutStart = scene.cutaways?.[0]?.localStartFrame ?? 89;
    const tCutEnd = scene.cutaways?.[scene.cutaways.length - 1]?.localEndFrame ?? 174;
    if (lf >= tCutStart && lf < tCutEnd) {
      return <AbsoluteFill style={{backgroundColor: 'transparent'}} />;
    }
    const pFin = snappySpring(lf, fps, getTrig(tr, ['nobleMagnollia', 'premiumFinishes', 'finishes', 'beyond'], 12));
    return (
      <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 325 + driftY,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: pFin,
            transform: `translateY(${((1 - pFin) * 40).toFixed(1)}px) scale(${(0.92 + 0.08 * pFin).toFixed(3)})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONUMENT,
              fontSize: 210,
              lineHeight: 0.84,
              letterSpacing: 4,
              color: PALETTE.ivory,
            }}
          >
            BEYOND
          </div>
          <HollowSvgText
            text="ORDINARY"
            fontSize={174}
            strokeColor={PALETTE.goldBright}
            fillColor="rgba(18, 72, 86, 0.72)"
            strokeWidth={4}
            width={980}
          />
        </div>
      </AbsoluteFill>
    );
  }

  // SCENE 4_3D_TOWERS: Pass B owns full opaque 3D stage; Pass A stays obsidian underneath
  if (sceneId === 's04_3d_towers') {
    return <AbsoluteFill style={{backgroundColor: PALETTE.obsidian}} />;
  }

  // SCENE 4B: Thoughtfully Planned -> Ref 03 50/50 Dual-Tone Peacock Teal (#124856) vs Sandstone Ivory (#EFE8DC) Split!
  if (sceneId === 's04b') {
    const pThought = snappySpring(lf, fps, getTrig(tr, ['premiumPlanned', 'yeh'], 10));
    const pPlan = bounceSpring(lf, fps, getTrig(tr, ['thoughtfullyPlanned', 'luxuryLiving'], 107));
    const slideX = (1 - snappySpring(lf, fps, 0)) * 540;
    const dialStep = lf >= getTrig(tr, ['luxuryLiving'], 136) ? 3 : lf >= getTrig(tr, ['thoughtfullyPlanned'], 107) ? 2 : 1;

    return (
      <AbsoluteFill style={{backgroundColor: PALETTE.sandstone, overflow: 'hidden'}}>
        {/* Left Half: Deep Peacock Teal */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 540,
            backgroundColor: PALETTE.peacock,
            transform: `translateX(${(-slideX * 0.15).toFixed(1)}px)`,
          }}
        />
        {/* Right Half: Warm Editorial Sandstone Ivory + Paper Stipple Grain */}
        <div
          style={{
            position: 'absolute',
            left: 540,
            top: 0,
            bottom: 0,
            width: 540,
            backgroundColor: PALETTE.sandstone,
            transform: `translateX(${(slideX * 0.15).toFixed(1)}px)`,
          }}
        >
          <EditorialPaperGrain
            id="nm-grain-s04b"
            width={540}
            height={HEIGHT}
            dotColor="#C5B9A3"
            lineColor="rgba(23, 19, 16, 0.06)"
            opacity={0.78}
          />
        </div>

        {/* Center spine + Radial Dial Motif (01 — 02 — 03) behind Rinki */}
        <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
          <line x1={540} y1={0} x2={540} y2={HEIGHT} stroke={PALETTE.goldBright} strokeWidth={2.5} />
          {/* Architectural radial dial rings centered behind shoulders */}
          <circle cx={540} cy={920} r={330} fill="none" stroke="rgba(244, 200, 106, 0.35)" strokeWidth={1.6} strokeDasharray="8 10" />
          <circle cx={540} cy={920} r={410} fill="none" stroke="rgba(18, 72, 86, 0.25)" strokeWidth={1.2} />
          {/* Dial tick pills clearly positioned below SpecCard y=182..310 and above THOUGHTFULLY y=445 */}
          <g fontFamily={FONT_MONO} fontSize={18} fontWeight={700} letterSpacing={4} textAnchor="middle">
            <text x={320} y={368} fill={dialStep === 1 ? PALETTE.goldBright : 'rgba(250,247,242,0.52)'}>01 · SPACE</text>
            <text x={540} y={368} fill={dialStep === 2 ? PALETTE.terracotta : PALETTE.goldBright}>02 · PLAN</text>
            <text x={760} y={368} fill={dialStep === 3 ? PALETTE.peacock : PALETTE.espresso}>03 · LIVING</text>
          </g>

          {/* Dual-polarity split THOUGHTFULLY / PLANNED clipped crisply at x = 540 */}
          <defs>
            <clipPath id="s04b-left">
              <rect x={0} y={0} width={540} height={HEIGHT} />
            </clipPath>
            <clipPath id="s04b-right">
              <rect x={540} y={0} width={540} height={HEIGHT} />
            </clipPath>
          </defs>

          <g
            transform={`translate(0, ${(driftY * 0.7 + (1 - pThought) * 30).toFixed(1)})`}
            opacity={Math.max(0.75, pThought)}
          >
            {/* Left Half (over Peacock): Pearl Ivory THOUGHTFULLY + Champagne Gold PLANNED */}
            <g clipPath="url(#s04b-left)">
              <text
                x={540}
                y={530}
                textAnchor="middle"
                fontFamily={FONT_MONUMENT}
                fontSize={160}
                letterSpacing={3}
                fill={PALETTE.ivory}
              >
                THOUGHTFULLY
              </text>
              <text
                x={540}
                y={715}
                textAnchor="middle"
                fontFamily={FONT_MONUMENT}
                fontSize={204}
                letterSpacing={6}
                fill="rgba(244, 200, 106, 0.28)"
                stroke={PALETTE.goldBright}
                strokeWidth={3.5}
              >
                PLANNED
              </text>
            </g>

            {/* Right Half (over Sandstone): Espresso Ink THOUGHTFULLY + Peacock-Stroke PLANNED */}
            <g clipPath="url(#s04b-right)">
              <text
                x={540}
                y={530}
                textAnchor="middle"
                fontFamily={FONT_MONUMENT}
                fontSize={160}
                letterSpacing={3}
                fill={PALETTE.espresso}
              >
                THOUGHTFULLY
              </text>
              <text
                x={540}
                y={715}
                textAnchor="middle"
                fontFamily={FONT_MONUMENT}
                fontSize={204}
                letterSpacing={6}
                fill={PALETTE.gold}
                stroke={PALETTE.peacock}
                strokeWidth={3.5}
              >
                PLANNED
              </text>
            </g>
          </g>
        </svg>
      </AbsoluteFill>
    );
  }

  // SCENE 7: Unit Configurations ("Jahan milenge aapko 3+1, 4+1, 5+1 ultra luxury residences.")
  // ZERO dark top rectangle slab! Crisp Pearl + Gold SVG paintOrder hairline ink outlines directly against sunlit backdrop.
  if (sceneId === 's07' || numId === 7) {
    const t3 = getTrig(tr, ['cfg31', 'three', '3+1', 'c3'], 41);
    const t4 = getTrig(tr, ['cfg41', 'four', '4+1', 'c4'], 69);
    const t5 = getTrig(tr, ['cfg51', 'five', '5+1', 'c5'], 98);
    const p3 = bounceSpring(lf, fps, t3);
    const p4 = bounceSpring(lf, fps, t4);
    const p5 = bounceSpring(lf, fps, t5);
    const activeNum = lf >= t5 ? '5+1' : lf >= t4 ? '4+1' : '3+1';

    return (
      <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
        {/* Floating Monument Typographic Strip directly over open background */}
        <svg
          width={WIDTH}
          height={440}
          style={{
            position: 'absolute',
            left: 0,
            top: 192 + driftY,
            overflow: 'visible',
          }}
        >
          {/* Left-Center-Right clean architectural digits with crisp #070508 ink outline (zero -webkit-text-stroke!) */}
          <g fontFamily={FONT_NUM} fontWeight={700} textAnchor="middle" letterSpacing={-5}>
            <text
              x={210}
              y={172}
              fontSize={164}
              fill={activeNum === '3+1' ? PALETTE.goldBright : PALETTE.ivory}
              stroke={PALETTE.obsidian}
              strokeWidth={7}
              paintOrder="stroke fill"
              strokeLinejoin="round"
              opacity={Math.max(0.55, p3)}
            >
              3+1
            </text>
            <rect x={378} y={54} width={4} height={116} fill={PALETTE.goldBright} stroke={PALETTE.obsidian} strokeWidth={1.5} />
            <text
              x={540}
              y={178}
              fontSize={184}
              fill={activeNum === '4+1' ? PALETTE.goldBright : PALETTE.ivory}
              stroke={PALETTE.obsidian}
              strokeWidth={7.5}
              paintOrder="stroke fill"
              strokeLinejoin="round"
              opacity={Math.max(0.55, p4)}
            >
              4+1
            </text>
            <rect x={702} y={54} width={4} height={116} fill={PALETTE.goldBright} stroke={PALETTE.obsidian} strokeWidth={1.5} />
            <text
              x={870}
              y={172}
              fontSize={164}
              fill={activeNum === '5+1' ? PALETTE.goldBright : PALETTE.ivory}
              stroke={PALETTE.obsidian}
              strokeWidth={7}
              paintOrder="stroke fill"
              strokeLinejoin="round"
              opacity={Math.max(0.55, p5)}
            >
              5+1
            </text>
          </g>
          <text
            x={540}
            y={316}
            textAnchor="middle"
            fontFamily={FONT_MONUMENT}
            fontSize={138}
            letterSpacing={6}
            fill="rgba(11, 46, 56, 0.78)"
            stroke={PALETTE.ivory}
            strokeWidth={3.8}
            paintOrder="stroke fill"
            strokeLinejoin="round"
          >
            RESIDENCES
          </text>
        </svg>
      </AbsoluteFill>
    );
  }

  // SCENE 8: Sector 88 Connectivity Radar & Route Arcs (Upper 45% sky BEHIND Rinki's silhouette!)
  if (sceneId === 's08' || numId === 8) {
    return (
      <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
        <Sector88ConnectivityRadar
          localFrame={lf}
          triggers={{
            airport: getTrig(tr, ['pinAirport', 'airport', 'chandigarh'], 53),
            itcity: getTrig(tr, ['pinItCity', 'itcity', 'it'], 119),
            education: getTrig(tr, ['pinEducation', 'education', 'educational'], 155),
            healthcare: getTrig(tr, ['pinHealthcare', 'healthcare', 'health'], 222),
            roads: getTrig(tr, ['pinRoadNetworks', 'roads', 'road'], 287),
          }}
        />
      </AbsoluteFill>
    );
  }

  // SCENE 9 OUTRO FINALE: Pass B owns full opaque studio lockup; Pass A stays obsidian underneath
  if (sceneId === 's09_endcard') {
    return <AbsoluteFill style={{backgroundColor: PALETTE.obsidian}} />;
  }

  // SCENE 9: 100% OPAQUE STUDIO CUTOUT STAGE (Completely replaces AMANTRA wall behind Rinki!)
  if (sceneId === 's09' || numId === 9) {
    const pStage = smoothSpring(lf, fps, 0);
    const orbitRot = lerp(-14, 14, (lf % 240) / 240);
    const pBaseConnect = snappySpring(lf, fps, 14);
    const pConnect = bounceSpring(lf, fps, getTrig(tr, ['connectCta', 'connect', 'details'], 98));
    const shutOut = lf >= 177 ? snappySpring(lf - 177, fps, 0) : 0;

    return (
      <AbsoluteFill style={{backgroundColor: PALETTE.sandstone, overflow: 'hidden'}}>
        <EditorialPaperGrain
          id="nm-grain-s09"
          width={WIDTH}
          height={HEIGHT}
          dotColor="#C5B9A3"
          lineColor="rgba(23, 19, 16, 0.05)"
          opacity={0.85}
        />

        {/* Warm Editorial Sandstone Cyclorama & Drafted Studio Backdrop (zero gradients/glows!) */}
        <svg width={WIDTH} height={HEIGHT} style={{position: 'absolute', inset: 0}}>
          {/* Drafted Warm Stone Wall Panel */}
          <rect
            x={72}
            y={120}
            width={936}
            height={1460}
            fill={PALETTE.ivory}
            fillOpacity={0.35}
            stroke="rgba(23, 19, 16, 0.16)"
            strokeWidth={1.5}
          />
          {/* Subtle architectural drafting grid */}
          {Array.from({length: 7}).map((_, i) => (
            <line
              key={`v${i}`}
              x1={180 + i * 120}
              y1={120}
              x2={180 + i * 120}
              y2={1580}
              stroke="rgba(18, 72, 86, 0.10)"
              strokeWidth={1}
            />
          ))}
          {Array.from({length: 10}).map((_, i) => (
            <line
              key={`h${i}`}
              x1={72}
              y1={240 + i * 134}
              x2={1008}
              y2={240 + i * 134}
              stroke="rgba(23, 19, 16, 0.08)"
              strokeWidth={1}
            />
          ))}
          {/* Peacock & Terracotta Framing Studio Corner Brackets */}
          <path d="M 72 184 L 72 120 L 136 120" fill="none" stroke={PALETTE.peacock} strokeWidth={3.5} />
          <path d="M 944 120 L 1008 120 L 1008 184" fill="none" stroke={PALETTE.terracotta} strokeWidth={3.5} />
          <path d="M 72 1516 L 72 1580 L 136 1580" fill="none" stroke={PALETTE.terracotta} strokeWidth={3.5} />
          <path d="M 944 1580 L 1008 1580 L 1008 1516" fill="none" stroke={PALETTE.peacock} strokeWidth={3.5} />
          {/* Delicate Terracotta orbital hairline behind head */}
          <circle cx={540} cy={475} r={222} fill="none" stroke={PALETTE.terracotta} strokeWidth={1.4} strokeDasharray="6 8" opacity={0.62} />
        </svg>

        {/* Curved Orbital Arc Text around Rinki's head (Espresso Ink on Warm Sandstone!) */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 195,
            transform: `translateX(-50%) scale(${(0.92 + 0.08 * pStage).toFixed(3)})`,
            opacity: Math.max(0.85, pStage),
          }}
        >
          <CurvedArcText
            text="BOOK A PRIVATE TOUR · SECTOR 88 · MOHALI"
            radius={245}
            size={560}
            rotationDeg={orbitRot}
            color={PALETTE.espresso}
            fontSize={22}
            letterSpacing={6.5}
          />
        </div>

        {/* Giant Behind-Torso CONNECT / WITH US monument typography */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 640,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: Math.max(0.85 * Math.max(0.5, pBaseConnect), 0.96 * pConnect),
            transform: `translateY(${((1 - pBaseConnect) * 28).toFixed(1)}px) scale(${(0.96 + 0.04 * pConnect).toFixed(3)})`,
          }}
        >
          <div
            style={{
              fontFamily: FONT_MONUMENT,
              fontSize: 215,
              lineHeight: 0.84,
              letterSpacing: 4,
              color: PALETTE.espresso,
            }}
          >
            CONNECT
          </div>
          <HollowSvgText
            text="WITH US"
            fontSize={196}
            strokeColor={PALETTE.peacock}
            fillColor={PALETTE.goldAmber}
            strokeWidth={3.6}
            width={960}
          />
        </div>

        {/* Matte Drafted Sandstone Ground Plane & Realistic Soft Stepped Cast Shadow under shoes */}
        <svg width={WIDTH} height={560} style={{position: 'absolute', left: 0, top: 1360}}>
          <polygon
            points="0,560 155,32 925,32 1080,560"
            fill={PALETTE.sandstoneDeep}
            stroke="rgba(18, 72, 86, 0.25)"
            strokeWidth={1.6}
          />
          <line x1={155} y1={32} x2={925} y2={32} stroke={PALETTE.peacock} strokeWidth={2} opacity={0.45} />
          {/* Multi-stepped directional warm stone cast shoe shadow at y=1732 */}
          <ellipse cx={545} cy={372} rx={212} ry={38} fill="#BEB19B" opacity={0.72} />
          <ellipse cx={545} cy={372} rx={148} ry={24} fill="#9E9077" opacity={0.85} />
          <ellipse cx={545} cy={372} rx={94} ry={13} fill="#7B6E57" opacity={0.9} />
        </svg>

        {/* Geometric Obsidian Aperture Wipe Closing Into Gold Particle Finale (lf >= 177) */}
        {shutOut > 0 && (
          <>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                height: Math.round(shutOut * (HEIGHT / 2 + 2)),
                backgroundColor: PALETTE.obsidian,
                borderBottom: `3px solid ${PALETTE.goldBright}`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                height: Math.round(shutOut * (HEIGHT / 2 + 2)),
                backgroundColor: PALETTE.obsidian,
                borderTop: `3px solid ${PALETTE.goldBright}`,
              }}
            />
          </>
        )}
      </AbsoluteFill>
    );
  }

  // Scenes 5 & 6 (pure B-roll/3D scenes): Pass A stays transparent
  return <AbsoluteFill style={{backgroundColor: 'transparent'}} />;
};
