import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  FONT_MONO,
  FONT_NUM,
  FONT_SANS,
  HEIGHT,
  PALETTE,
  SAFE_X,
  SUB_Y,
  WIDTH,
  bounceSpring,
  smoothSpring,
  snappySpring,
} from './designSystem';
import {
  FloorPerspectiveText,
  HollowSvgText,
  MagnoliaLotusEmblem,
  SpecCard,
  SpringReveal,
} from './NobleBrandMarks';
import {TIMELINE} from './timelineBridge';
import {getSceneAtFrame, getTrig} from './timelineTypes';

/**
 * Crisp 4-6f Geometric Aperture Shutter & Ref-05 Warm Shutter Flash (zero CSS blur/gradient/linear)
 */
const TransitionCurtain: React.FC<{
  sceneId: string;
  lf: number;
  fps: number;
}> = ({sceneId, lf, fps}) => {
  const apertureScenes = new Set(['s02', 's04_3d_towers', 's04b', 's06', 's07', 's08']);
  if (sceneId === 's09_endcard' && lf < 4) {
    const open = snappySpring(lf, fps, 0);
    const barH = Math.round((1 - open) * (HEIGHT / 2));
    return (
      <>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: barH,
            backgroundColor: PALETTE.obsidian,
            borderBottom: `2px solid ${PALETTE.goldBright}`,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: barH,
            backgroundColor: PALETTE.obsidian,
            borderTop: `2px solid ${PALETTE.goldBright}`,
            pointerEvents: 'none',
          }}
        />
      </>
    );
  }
  if (!apertureScenes.has(sceneId) || lf >= 5) return null;
  const open = snappySpring(lf, fps, 0);
  const sideW = Math.round((1 - open) * 540);
  const showFlash = lf <= 1;
  return (
    <>
      {sideW > 2 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: sideW,
              backgroundColor: PALETTE.peacockDeep,
              borderRight: `3px solid ${PALETTE.goldBright}`,
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: sideW,
              backgroundColor: PALETTE.peacockDeep,
              borderLeft: `3px solid ${PALETTE.goldBright}`,
              pointerEvents: 'none',
            }}
          />
        </>
      )}
      {showFlash && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            border: `8px solid ${PALETTE.goldBright}`,
            backgroundColor: 'rgba(244, 200, 106, 0.16)',
            pointerEvents: 'none',
          }}
        />
      )}
    </>
  );
};

/**
 * Word-Locked Viral Editorial Subtitle Rail (y = 1480..1605 — strictly above bottom 300px Reels UI chrome!)
 * Highlights strictly ONE spoken word at a time in Champagne Gold #F4C86A over Espresso Ink #171310.
 */
const ViralSubtitleRail: React.FC<{frame: number; hide?: boolean}> = ({frame, hide}) => {
  if (hide) return null;
  const {scene} = getSceneAtFrame(TIMELINE, frame);
  const words = scene.words || [];
  if (words.length === 0) return null;

  let activeIdx = words.findIndex((w) => frame >= w.startFrame && frame <= w.endFrame);
  if (activeIdx === -1) {
    for (let i = 0; i < words.length; i++) {
      if (frame >= words[i].startFrame) activeIdx = i;
    }
  }
  if (activeIdx === -1) return null;

  const PAGE_SIZE = 5;
  const pageIndex = Math.floor(activeIdx / PAGE_SIZE);
  const pageStart = pageIndex * PAGE_SIZE;
  const pageWords = words.slice(pageStart, pageStart + PAGE_SIZE);

  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 56,
        top: SUB_Y,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(23, 19, 16, 0.94)',
          border: `1.8px solid ${PALETTE.goldBright}`,
          padding: '14px 26px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '10px 14px',
          maxWidth: 940,
        }}
      >
        {pageWords.map((w, i) => {
          const globalIdx = pageStart + i;
          const isActive = globalIdx === activeIdx;
          return (
            <span
              key={globalIdx}
              style={{
                fontFamily: FONT_SANS,
                fontSize: 38,
                fontWeight: 900,
                letterSpacing: -0.6,
                lineHeight: 1.15,
                color: isActive ? PALETTE.goldBright : PALETTE.ivory,
                borderBottom: isActive ? `4px solid ${PALETTE.goldBright}` : '4px solid transparent',
                paddingBottom: 2,
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/**
 * PASS C — FOREGROUND HUD, HOLLOW SVG OUTLINED ACCENTS, SPEC CARDS & WORD-LOCKED SUBTITLES (RGBA Transparent)
 * Every element strictly sits inside safe bounds (x: 56..1024, y: 116..1620) with zero overlap over Rinki's face/hands!
 */
export const PassCFgHud: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {scene, numId} = getSceneAtFrame(TIMELINE, frame);
  const sceneId = String(scene.id);
  const lf = frame - scene.startFrame;
  const tr = scene.triggers || {};

  // Hide HUD/subtitles cleanly during final 2.5s Brand & RERA End Lockup
  const isEndLockup = sceneId === 's09_endcard';

  const mastheadP = Math.max(0.88, snappySpring(lf, fps, 0));
  const legacyYear = Math.round(1970 + 56 * smoothSpring(lf, fps, 16));

  return (
    <AbsoluteFill style={{backgroundColor: 'transparent', overflow: 'hidden'}}>
      {/* Top Safe Editorial Masthead (y = 114 — below top 110px IG Reels header chrome!) */}
      {!isEndLockup && (
        <div
          style={{
            position: 'absolute',
            left: SAFE_X,
            right: SAFE_X,
            top: 114,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: mastheadP,
            pointerEvents: 'none',
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <span
              style={{
                backgroundColor: PALETTE.peacock,
                border: `1.5px solid ${PALETTE.goldBright}`,
                color: PALETTE.goldBright,
                fontFamily: FONT_MONO,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: 1.5,
                padding: '4px 10px',
              }}
            >
              {scene.code}
            </span>
          </div>
          <div
            style={{
              backgroundColor: 'rgba(23, 19, 16, 0.92)',
              border: `1.5px solid ${PALETTE.goldBright}`,
              padding: '4px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <MagnoliaLotusEmblem size={26} />
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: 1.8,
                color: PALETTE.ivory,
              }}
            >
              NOBLE MAGNOLLIA
            </span>
          </div>
        </div>
      )}

      {/* SCENE 1 HUD: 50+ YRS LEGACY Peacock Card + Hollow SVG "LUXURY" */}
      {(sceneId === 's01' || numId === 1) && (
        <>
          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['luxuryHook', 'luxury'], 4)}
            fromY={28}
            style={{position: 'absolute', left: 56, top: 185}}
          >
            <SpecCard
              kicker="NOBLE VENTURES"
              title="50+ YRS LEGACY"
              sub="L&T · BHEL · DMRC · Sector 88 Mohali"
              badge="SINCE 1970"
              theme="peacock"
              width={400}
              leaderDir="right"
              leaderLen={60}
            />
          </SpringReveal>
          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['luxuryTwo', 'redefine', 'lifestyle'], 71)}
            bounce
            style={{position: 'absolute', left: 0, right: 0, top: 1295, display: 'flex', justifyContent: 'center'}}
          >
            <HollowSvgText
              text="LUXURY"
              fontSize={148}
              strokeColor={PALETTE.ivory}
              fillColor="rgba(11, 46, 56, 0.85)"
              strokeWidth={3.8}
              width={960}
            />
          </SpringReveal>
        </>
      )}

      {/* SCENE 2 HUD: Official Noble Ventures Emblem + Kinetic 1970->2026 Odometer + Ground-Projected "RESIDENCES" */}
      {(sceneId === 's02' || numId === 2) && (
        <>
          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['nobleMagnollia', 'nobleVentures', 'ventures', 'magnollia'], 24)}
            fromY={26}
            style={{position: 'absolute', left: 56, top: 176}}
          >
            <div
              style={{
                backgroundColor: 'rgba(11, 46, 56, 0.94)',
                border: `2px solid ${PALETTE.goldBright}`,
                borderLeft: `8px solid ${PALETTE.goldBright}`,
                padding: '12px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
              }}
            >
              <Img src={staticFile('assets/nv_footer_logo.png')} style={{width: 78, height: 'auto'}} />
              <div>
                <div style={{fontFamily: FONT_MONO, fontSize: 12, color: PALETTE.goldBright, fontWeight: 700, letterSpacing: 1.5}}>
                  {`SITE NO. 5 · ${legacyYear} // 50+ YRS`}
                </div>
                <div style={{fontFamily: FONT_NUM, fontSize: 24, color: PALETTE.ivory, fontWeight: 700}}>
                  NOBLE MAGNOLLIA
                </div>
                <div style={{fontFamily: FONT_MONO, fontSize: 11, color: PALETTE.goldMid, fontWeight: 700}}>
                  PBRERA-SAS81-PR1294
                </div>
              </div>
            </div>
          </SpringReveal>

          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['exclusive', 'residencies', 'benchmark'], 154)}
            bounce
            style={{position: 'absolute', left: 0, right: 0, top: 1255}}
          >
            <FloorPerspectiveText
              text="RESIDENCES"
              sub="ESTATES BY NOBLE VENTURES"
              color={PALETTE.goldBright}
              subColor={PALETTE.ivory}
              fontSize={114}
              rotateXDeg={56}
              skewDeg={-12}
              scrim
              scrimBg="rgba(23, 19, 16, 0.90)"
            />
          </SpringReveal>
        </>
      )}

      {/* SCENE 3 HUD: 200-Ft Road + Living Standard Ivory/Peacock Cards */}
      {(sceneId === 's03' || numId === 3) && (
        <>
          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['sector88', 'mohali'], 29)}
            fromX={-24}
            style={{position: 'absolute', left: 56, top: 185}}
          >
            <SpecCard
              kicker="LOCATION"
              title="200-FT WIDE ROAD"
              sub="Adjacent to DAC & Judicial Complex"
              badge="SECTOR 88"
              theme="ivory"
              width={408}
            />
          </SpringReveal>
          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['betterLiving', 'living', 'comfort'], 180)}
            bounce
            style={{position: 'absolute', left: 56, top: 1180}}
          >
            <SpecCard
              kicker="UPCOMING BENCHMARK"
              title="18-ACRE GMADA PARCEL"
              sub="Better Living Standard & Everyday Comfort"
              badge="STILT + 31"
              theme="peacock"
              width={450}
            />
          </SpringReveal>
        </>
      )}

      {/* SCENE 4A HUD: Premium Finishes (Sandstone theme, hidden cleanly once 3D/Entrance cutaways start) */}
      {sceneId === 's04a' && (
        <>
          {lf < (scene.cutaways?.[0]?.localStartFrame ?? getTrig(tr, ['tallTowersCutaway', 'tallTowers'], 89)) && (
            <SpringReveal
              localFrame={lf}
              delayFrames={getTrig(tr, ['premiumFinishes', 'nobleMagnollia', 'finishes'], 32)}
              style={{position: 'absolute', left: 56, top: 180}}
            >
              <SpecCard
                kicker="CRAFT & FINISHES"
                title="PREMIUM SPECIFICATIONS"
                sub="VRV Provisions · Italian-Style Marble Flooring"
                badge="BESPOKE"
                theme="sandstone"
                width={436}
              />
            </SpringReveal>
          )}
        </>
      )}

      {/* SCENE 4B HUD: Thoughtfully Planned Espresso Card + Hollow SVG "LIVING" */}
      {sceneId === 's04b' && (
        <>
          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['premiumPlanned'], 18)}
            style={{position: 'absolute', right: 56, top: 182}}
          >
            <SpecCard
              kicker="ARCHITECTURAL PHILOSOPHY"
              title="THOUGHTFULLY PLANNED"
              sub="Spacious Decks · Cross-Ventilation · Privacy"
              badge="LUXURY LIVING"
              theme="espresso"
              width={440}
            />
          </SpringReveal>
          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['thoughtfullyPlanned', 'luxuryLiving'], 107)}
            bounce
            style={{position: 'absolute', left: 0, right: 0, top: 1295, display: 'flex', justifyContent: 'center'}}
          >
            <HollowSvgText
              text="LIVING"
              fontSize={148}
              strokeColor={PALETTE.ivory}
              fillColor="rgba(18, 72, 86, 0.80)"
              strokeWidth={3.8}
              width={960}
            />
          </SpringReveal>
        </>
      )}

      {/* SCENE 6 HUD: Resort Amenities Cards strictly during transparent Lagoon/Vista B-roll beats (108..288) */}
      {(sceneId === 's06' || numId === 6) && (
        <>
          {(() => {
            const tLagoon = scene.brollClips?.[1]?.localStartFrame ?? 108;
            const tAmen = scene.brollClips?.[3]?.localStartFrame ?? 288;
            if (lf < tLagoon || lf >= tAmen) return null;
            const fWin = lf - tLagoon;
            return (
              <>
                <SpringReveal
                  localFrame={fWin}
                  delayFrames={4}
                  style={{position: 'absolute', left: 56, top: 185}}
                >
                  <SpecCard
                    kicker="CENTRAL AMENITIES"
                    title="60,000+ SQ. FT. CLUB"
                    sub="Half-Olympic Pool · Bowling Alley · Lazy River"
                    badge="AQUATIC THEME"
                    theme="ivory"
                    width={460}
                  />
                </SpringReveal>
                <SpringReveal
                  localFrame={fWin}
                  delayFrames={Math.max(24, getTrig(tr, ['centralVista'], 152) - tLagoon)}
                  style={{position: 'absolute', right: 56, top: 340}}
                >
                  <SpecCard
                    kicker="INFRASTRUCTURE"
                    title="2,500+ CAR PARKING"
                    sub="3-Tier Security · Open Green Landscape"
                    badge="18 ACRES"
                    theme="peacock"
                    width={430}
                  />
                </SpringReveal>
              </>
            );
          })()}
        </>
      )}

      {/* SCENE 7 HUD: Staggered Left-Rail Ivory, Gold & Peacock Configuration Cards (strictly locked safe bounds!) */}
      {(sceneId === 's07' || numId === 7) && (
        <div
          style={{
            position: 'absolute',
            left: 60,
            top: 720,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <SpringReveal localFrame={lf} delayFrames={getTrig(tr, ['cfg31', 'three', '3+1'], 41)} bounce>
            <SpecCard
              kicker="LOUNGE MAX"
              title="3+1 · 3,351 SQ. FT."
              sub="Family Lounge + Servant + Decks"
              badge="3 BHK + L + S"
              theme="ivory"
              compact
              width={318}
              leaderDir="right"
              leaderLen={22}
            />
          </SpringReveal>
          <SpringReveal localFrame={lf} delayFrames={getTrig(tr, ['cfg41', 'four', '4+1'], 69)} bounce>
            <SpecCard
              kicker="GRAND ROYAL (> 1-KANAL)"
              title="4+1 · 4,451 SQ. FT."
              sub="2 Master Suites + Powder Room"
              badge="4 BHK + L + S"
              theme="gold"
              compact
              width={318}
              leaderDir="right"
              leaderLen={22}
            />
          </SpringReveal>
          <SpringReveal localFrame={lf} delayFrames={getTrig(tr, ['cfg51', 'five', '5+1'], 98)} bounce>
            <SpecCard
              kicker="ELITE IMPERIAL"
              title="5+1 · 5,551 SQ. FT."
              sub="Skyview Mansion Residence"
              badge="5 BHK + L + S"
              theme="peacock"
              compact
              width={318}
              leaderDir="right"
              leaderLen={22}
            />
          </SpringReveal>
        </div>
      )}

      {/* SCENE 8 HUD: High-Contrast Espresso + Gold "AT YOUR FINGERTIPS" over Warm Travertine Map */}
      {(sceneId === 's08' || numId === 8) && (
        <SpringReveal
          localFrame={lf}
          delayFrames={getTrig(tr, ['fingertips', 'seams'], 387)}
          bounce
          style={{position: 'absolute', left: 0, right: 0, top: 1295, display: 'flex', justifyContent: 'center'}}
        >
          <HollowSvgText
            text="AT YOUR FINGERTIPS"
            fontSize={98}
            strokeColor={PALETTE.espresso}
            fillColor={PALETTE.goldBright}
            strokeWidth={3.5}
            width={980}
          />
        </SpringReveal>
      )}

      {/* SCENE 9 HUD: High-Contrast Espresso & Peacock Flanking CTA Cards against Warm Sandstone */}
      {sceneId === 's09' && (
        <>
          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['connectCta', 'connect', 'rinki'], 98)}
            bounce
            style={{position: 'absolute', left: 60, top: 1205}}
          >
            <div
              style={{
                width: 300,
                backgroundColor: PALETTE.espresso,
                border: `2.5px solid ${PALETTE.goldBright}`,
                borderLeft: `8px solid ${PALETTE.terracotta}`,
                padding: '12px 14px',
              }}
            >
              <div style={{fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color: PALETTE.goldBright, letterSpacing: 1.5}}>
                PRIVATE SITE TOUR
              </div>
              <div style={{fontFamily: FONT_NUM, fontSize: 24, fontWeight: 700, color: PALETTE.ivory, marginTop: 4, lineHeight: 1.05}}>
                RINKI WADHWA
              </div>
              <div style={{fontFamily: FONT_SANS, fontSize: 13, fontWeight: 700, color: PALETTE.sandstone, marginTop: 5}}>
                Site No. 5 · Sector 88, Mohali
              </div>
            </div>
          </SpringReveal>

          <SpringReveal
            localFrame={lf}
            delayFrames={getTrig(tr, ['rinkiBadge', 'givenNumber', 'connectCta'], 114)}
            bounce
            style={{position: 'absolute', right: 60, top: 1205}}
          >
            <div
              style={{
                width: 300,
                backgroundColor: PALETTE.peacock,
                border: `2.5px solid ${PALETTE.goldBright}`,
                borderRight: `8px solid ${PALETTE.goldBright}`,
                padding: '12px 14px',
              }}
            >
              <div style={{fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color: PALETTE.goldBright, letterSpacing: 1.5}}>
                FLOOR PLANS & VISITS
              </div>
              <div
                style={{
                  marginTop: 7,
                  backgroundColor: PALETTE.goldBright,
                  color: PALETTE.espresso,
                  fontFamily: FONT_MONO,
                  fontSize: 14,
                  fontWeight: 700,
                  letterSpacing: 1.6,
                  padding: '9px 10px',
                  textAlign: 'center',
                }}
              >
                BOOK PRIVATE TOUR
              </div>
              <div style={{fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, color: PALETTE.ivory, marginTop: 8, textAlign: 'center'}}>
                PBRERA-SAS81-PR1294
              </div>
            </div>
          </SpringReveal>
        </>
      )}

      {/* Scene Cut Geometric Shutter Wipes & Ref 05 Flash */}
      <TransitionCurtain sceneId={sceneId} lf={lf} fps={fps} />

      {/* Persistent Word-Locked Viral Subtitles (y = 1480..1605 — strictly safe above Reels bottom UI!) */}
      <ViralSubtitleRail frame={frame} hide={isEndLockup} />
    </AbsoluteFill>
  );
};
