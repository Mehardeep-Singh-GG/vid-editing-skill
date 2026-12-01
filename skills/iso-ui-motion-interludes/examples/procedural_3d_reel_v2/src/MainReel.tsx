import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  BrowserPortalCard,
  DecisionMatrixCard,
  EditorialHeaderTriad,
  FrostedKineticPill,
  SearchTypeBar,
  UpiFeePopupCard,
  VerificationChecklistCard,
} from './EditorialComponents';
import {PipState, PresenterPipWindow} from './PresenterPipLayer';
import {TactileSubstrate} from './TactileSubstrate';
import {BankVault3DStage, LegalVerify3DStage, MohaliRising3DStage} from './WebGL3DWorld';
import {
  FONT_MONO,
  FONT_SERIF_ITALIC,
  FONT_UI,
  PALETTE,
  SAFE_X,
  SUB_Y,
  WIDTH,
  clamp01,
  lerp,
  tactileSpring,
} from './designSystem';
import {TIMELINE} from './timelineBridge';

/**
 * Word-by-word kinetic dark frosted opener capsule over unmasked full-screen presenter (`s01_hook` 0..86f).
 */
const HookKineticFrostedPill: React.FC = () => {
  const lf = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sWrap = tactileSpring(lf, fps, 2);

  if (lf < 52) {
    const s1 = tactileSpring(lf, fps, 4);
    const s2 = tactileSpring(lf, fps, 16);
    const s3 = tactileSpring(lf, fps, 28);
    return (
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 1215,
          transform: `translate(-50%, 0) scale(${0.92 + 0.08 * sWrap})`,
          opacity: sWrap,
          minWidth: 480,
          padding: '20px 42px 24px',
          borderRadius: 26,
          backgroundColor: PALETTE.frostedBg,
          border: `1.5px solid ${PALETTE.frostedBorder}`,
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          textAlign: 'center',
          zIndex: 44,
        }}
      >
        <div style={{fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, letterSpacing: 2.6, color: 'rgba(255,255,255,0.68)', marginBottom: 4}}>
          TOKEN DENE SE PEHLE
        </div>
        <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 12}}>
          <span style={{fontFamily: FONT_UI, fontSize: 42, fontWeight: 800, color: '#FFFFFF', opacity: s1}}>
            Ruko,
          </span>
          {lf >= 16 && (
            <span style={{fontFamily: FONT_UI, fontSize: 42, fontWeight: 800, color: '#FFFFFF', opacity: s2}}>
              ruko,
            </span>
          )}
          {lf >= 28 && (
            <span
              style={{
                fontFamily: FONT_SERIF_ITALIC,
                fontStyle: 'italic',
                fontSize: 54,
                fontWeight: 800,
                color: '#6BB4FF',
                opacity: s3,
                transform: `scale(${0.86 + 0.14 * s3})`,
                display: 'inline-block',
              }}
            >
              ruko!
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <FrostedKineticPill
      leadText="kya aap lene ja rahe ho"
      accentText="apna ghar?"
      accentColor="#6BB4FF"
      topY={1215}
      startFrame={52}
    />
  );
};

const Scene1Hook: React.FC = () => {
  const lf = useCurrentFrame();
  const inFull = lf < 86;
  const pipMode: PipState = inFull ? 'full' : 'pip';
  const prevMode: PipState = 'full';

  return (
    <AbsoluteFill>
      <TactileSubstrate variant="paper" />

      {!inFull && (
        <>
          <EditorialHeaderTriad
            eyebrow="TOKEN DENE SE PEHLE  ·  4 PORTALS"
            dotColor={PALETTE.sapphire}
            headline={[
              {text: 'buying a '},
              {text: 'plot?', italicSerif: true, color: PALETTE.sapphire},
            ]}
            topY={158}
            startFrame={86}
          />
          <MohaliRising3DStage
            startFrame={86}
            mode="rise"
            focusBlurPx={0}
            stageTopPx={305}
            stageHeightPx={935}
            zoomScale={lerp(0.95, 1.06, clamp01((lf - 86) / 180))}
            callouts={[
              {id: 'plot', worldPos: [0.2, 0.85, -1.35], label: 'THE PLOT', offsetPx: [175, -120], appearFrame: 48},
              {id: 'checks', worldPos: [-2.0, 2.0, -4.8], label: '4 Govt Checks', accent: '₹11.80', offsetPx: [-110, -95], appearFrame: 76},
            ]}
          />
        </>
      )}

      {/* Unmasked full-frame video smoothly shrinking into framed square PIP */}
      <PresenterPipWindow
        videoFile="clips_raw/s01_hook.mp4"
        mode={pipMode}
        prevMode={prevMode}
        transitionStartFrame={inFull ? 0 : 86}
        startFromFrame={0}
        pipBottomY={1730}
        pipSize={468}
      />

      {inFull && <HookKineticFrostedPill />}
    </AbsoluteFill>
  );
};

const Scene2Owner: React.FC = () => {
  const lf = useCurrentFrame();
  const blurAmt = lf < 95 ? 0 : lf < 310 ? lerp(2, 11, clamp01((lf - 95) / 14)) : 0;
  const pMode: PipState = lf < 95 ? 'pip' : lf < 310 ? 'hidden' : 'pip';
  const prevPMode: PipState = lf < 95 ? 'pip' : lf < 310 ? 'pip' : 'hidden';
  const transF = lf < 95 ? 0 : lf < 310 ? 95 : 310;

  return (
    <AbsoluteFill>
      <TactileSubstrate variant="paper" />
      <EditorialHeaderTriad
        eyebrow="CHECK 1 OF 4  ·  ASLI MALIK"
        dotColor={PALETTE.sapphire}
        headline={[
          {text: "who's the "},
          {text: 'real owner?', italicSerif: true, color: PALETTE.sapphire},
        ]}
        topY={158}
      />
      <MohaliRising3DStage
        startFrame={0}
        mode="owner_split"
        focusBlurPx={blurAmt}
        stageTopPx={335}
        stageHeightPx={920}
        callouts={lf < 28 ? [{id: 'split', worldPos: [0.2, 0.9, -1.35], label: 'MALIK + HISSEDAR', offsetPx: [0, -155], appearFrame: 6}] : []}
      />

      {lf >= 24 && lf < 95 && <SearchTypeBar query="jamabandi.punjab.gov.in" topY={640} charsPerSecond={26} startFrame={24} />}

      {lf >= 95 && lf < 310 && (
        <BrowserPortalCard
          url="jamabandi.punjab.gov.in"
          bannerTitle="Punjab Land Records"
          bannerSub="FARD  ·  KHASRA  ·  HISSEDAR CHECK"
          chipBar={['DISTRICT: S.A.S. NAGAR', 'TEHSIL: MOHALI', 'VILLAGE SELECT']}
          topY={420}
          startFrame={95}
          highlightDelay={18}
          rows={[
            {label: 'Owner Name Wise Search', tag: 'CO-OWNER SHAREHOLDERS'},
            {label: 'Khasra No. Wise Search', tag: 'MATCH REGISTRY WITH FARD', highlight: true, cta: 'Inspect'},
            {label: 'Khewat & Khatouni No.', tag: 'ASLI MALIK & HISTORIES'},
            {label: 'Mutation & Stay Registry', tag: 'REVENUE TRANSFER STATUS'},
          ]}
        />
      )}

      {lf >= 310 && (
        <VerificationChecklistCard
          topY={465}
          startFrame={310}
          items={[
            {code: 'PORTAL 1', title: 'Asli Malik + Saare Hissedar', tags: ['District', 'Tehsil', 'Khasra No.'], checkDelay: 12},
            {code: 'VERIFIED', title: 'jamabandi.punjab.gov.in', tags: ['Fard Record Match ✓'], checkDelay: 32},
          ]}
        />
      )}

      <PresenterPipWindow
        videoFile="clips_raw/s02_owner.mp4"
        mode={pMode}
        prevMode={prevPMode}
        transitionStartFrame={transF}
        startFromFrame={0}
        pipBottomY={1730}
        pipSize={468}
      />
    </AbsoluteFill>
  );
};

const Scene3Court: React.FC = () => {
  const lf = useCurrentFrame();
  const phase = lf < 85 ? 'full' : lf < 138 ? 'pip3d' : lf < 258 ? 'dual' : 'check';
  const pMode: PipState = phase === 'full' ? 'full' : phase === 'dual' ? 'hidden' : 'pip';
  const prevPMode: PipState = phase === 'full' ? 'full' : phase === 'pip3d' ? 'full' : phase === 'dual' ? 'pip' : 'hidden';
  const transF = phase === 'pip3d' ? 85 : phase === 'dual' ? 138 : phase === 'check' ? 258 : 0;

  return (
    <AbsoluteFill>
      <TactileSubstrate variant="paper" />

      {phase !== 'full' && (
        <>
          <EditorialHeaderTriad
            eyebrow="CHECK 2 & 3  ·  COURT CASES"
            dotColor={PALETTE.crimson}
            headline={[
              {text: 'revenue or '},
              {text: 'civil case?', italicSerif: true, color: PALETTE.crimson},
            ]}
            subPill="2 Govt Portals"
            topY={154}
            startFrame={85}
          />
          <MohaliRising3DStage
            startFrame={85}
            mode={phase === 'check' ? 'verified' : 'court_alert'}
            focusBlurPx={phase === 'dual' ? 11 : phase === 'check' ? 4 : 0}
            stageTopPx={340}
            stageHeightPx={930}
            callouts={
              phase === 'pip3d'
                ? [{id: 'court', worldPos: [2.55, 1.35, -1.25], label: 'REVENUE & CIVIL', offsetPx: [45, -145], appearFrame: 10}]
                : []
            }
          />
        </>
      )}

      {phase === 'dual' && (
        <>
          <BrowserPortalCard
            url="rcms.punjab.gov.in"
            accentColor="#12559C"
            topY={450}
            startFrame={138}
            highlightDelay={14}
            rows={[
              {label: 'Revenue Court Orders', tag: 'TEHSILDAR  ·  SDM  ·  DC'},
              {label: 'Property under Litigation', tag: 'DISPUTED LAND STATUS', highlight: true, cta: 'Check'},
            ]}
          />
          <BrowserPortalCard
            url="services.ecourts.gov.in"
            accentColor={PALETTE.sapphire}
            topY={880}
            startFrame={148}
            highlightDelay={16}
            rows={[
              {label: 'Case Status by Party Name', tag: 'PUNJAB & MOHALI CIVIL COURTS', highlight: true, cta: 'Case Status'},
              {label: 'CNR Number & Stay Dockets', tag: 'ACTIVE LITIGATION SCAN'},
            ]}
          />
        </>
      )}

      {phase === 'check' && (
        <VerificationChecklistCard
          topY={465}
          startFrame={258}
          items={[
            {code: 'REVENUE', title: 'rcms.punjab.gov.in', tags: ['SDM / Tehsildar Litigation'], checkDelay: 10},
            {code: 'CIVIL', title: 'services.ecourts.gov.in', tags: ['Seller & Land Court Dockets'], checkDelay: 24},
          ]}
        />
      )}

      <PresenterPipWindow
        videoFile="clips_raw/s03_court.mp4"
        mode={pMode}
        prevMode={prevPMode}
        transitionStartFrame={transF}
        startFromFrame={0}
        pipBottomY={1730}
        pipSize={468}
      />

      {phase === 'full' && (
        <FrostedKineticPill leadText="doosra portal" accentText="rcms.punjab.gov.in" accentColor="#6BB4FF" topY={1210} startFrame={4} />
      )}
    </AbsoluteFill>
  );
};

const Scene4Loan: React.FC = () => {
  const lf = useCurrentFrame();
  const phase = lf < 78 ? 'full' : lf < 285 ? 'vault' : 'check';
  const pMode: PipState = phase === 'full' ? 'full' : phase === 'vault' ? 'hidden' : 'pip';
  const prevPMode: PipState = phase === 'full' ? 'full' : phase === 'vault' ? 'full' : 'hidden';
  const transF = phase === 'vault' ? 78 : phase === 'check' ? 285 : 0;

  return (
    <AbsoluteFill>
      <TactileSubstrate variant="paper" />

      {phase !== 'full' && (
        <EditorialHeaderTriad
          eyebrow="CHECK 4 OF 4  ·  CERSAI.ORG.IN"
          dotColor={PALETTE.emerald}
          headline={[
            {text: 'hidden bank '},
            {text: 'loan?', italicSerif: true, color: PALETTE.emerald},
          ]}
          topY={158}
          startFrame={78}
        />
      )}

      {phase === 'vault' && (
        <>
          <BankVault3DStage startFrame={78} centerY={645} sizePx={550} />
          <UpiFeePopupCard topY={945} startFrame={95} />
          <BrowserPortalCard
            url="cersai.org.in"
            accentColor={PALETTE.emerald}
            topY={1135}
            startFrame={112}
            highlightDelay={14}
            rows={[
              {label: 'Public Search — Asset / Borrower / PAN', tag: 'BANK CHARGE & HYPOTHECATION CHECK', highlight: true, cta: '₹11.80 Search'},
            ]}
          />
        </>
      )}

      {phase === 'check' && (
        <>
          <MohaliRising3DStage startFrame={285} mode="verified" focusBlurPx={7} stageTopPx={355} stageHeightPx={880} />
          <VerificationChecklistCard
            topY={465}
            startFrame={285}
            items={[
              {code: 'CERSAI', title: 'Hidden Bank Loan / Mortgage', tags: ['₹10 + GST = ₹11.80 UPI', 'Public Search ✓'], checkDelay: 12},
            ]}
          />
        </>
      )}

      <PresenterPipWindow
        videoFile="clips_raw/s04_loan.mp4"
        mode={pMode}
        prevMode={prevPMode}
        transitionStartFrame={transF}
        startFromFrame={0}
        pipBottomY={1730}
        pipSize={468}
      />

      {phase === 'full' && (
        <FrostedKineticPill leadText="3rd & most important" accentText="cersai.org.in" accentColor="#3AE0A8" topY={1210} startFrame={6} />
      )}
    </AbsoluteFill>
  );
};

const Scene5Warn: React.FC = () => {
  const lf = useCurrentFrame();
  const phase = lf < 118 ? 'checklist' : lf < 248 ? 'matrix' : 'full';
  const pMode: PipState = phase === 'checklist' ? 'pip' : phase === 'matrix' ? 'hidden' : 'full';
  const prevPMode: PipState = phase === 'checklist' ? 'pip' : phase === 'matrix' ? 'pip' : 'hidden';
  const transF = phase === 'matrix' ? 118 : phase === 'full' ? 248 : 0;

  return (
    <AbsoluteFill>
      <TactileSubstrate variant="paper" />

      {phase !== 'full' && (
        <EditorialHeaderTriad
          eyebrow={phase === 'matrix' ? 'ONLINE CLEAN  ≠  100% SAFE' : 'ALL 4 ONLINE PORTALS'}
          dotColor={phase === 'matrix' ? PALETTE.crimson : PALETTE.emerald}
          headline={
            phase === 'matrix'
              ? [{text: 'before the '}, {text: 'registry', italicSerif: true, color: PALETTE.sapphire}]
              : [{text: 'online record '}, {text: 'clear', italicSerif: true, color: PALETTE.emerald}]
          }
          topY={158}
        />
      )}

      {phase === 'checklist' && (
        <>
          <MohaliRising3DStage startFrame={0} mode="verified" focusBlurPx={7} stageTopPx={360} stageHeightPx={930} />
          <VerificationChecklistCard
            topY={415}
            startFrame={0}
            items={[
              {code: '01 OWNER', title: 'jamabandi.punjab.gov.in', tags: ['Khasra & Hissedar'], checkDelay: 12},
              {code: '02–03 COURT', title: 'RCMS + services.ecourts.gov.in', tags: ['Litigation Clear'], checkDelay: 36},
              {code: '04 LOAN', title: 'cersai.org.in (₹11.80)', tags: ['No Bank Mortgage'], checkDelay: 60},
            ]}
          />
        </>
      )}

      {phase === 'matrix' && (
        <>
          <MohaliRising3DStage startFrame={0} mode="verified" focusBlurPx={12} stageTopPx={360} stageHeightPx={900} />
          <DecisionMatrixCard topY={420} startFrame={118} />
          <LegalVerify3DStage startFrame={118} strikeDelay={24} centerY={1340} sizePx={540} />
        </>
      )}

      <PresenterPipWindow
        videoFile="clips_raw/s05_warn.mp4"
        mode={pMode}
        prevMode={prevPMode}
        transitionStartFrame={transF}
        startFromFrame={0}
        pipBottomY={1730}
        pipSize={468}
      />

      {phase === 'full' && (
        <FrostedKineticPill leadText="registry se pehle" accentText="Lawyer Verify" accentColor="#3AE0A8" topY={1205} startFrame={252} />
      )}
    </AbsoluteFill>
  );
};

const Scene6Endcard: React.FC = () => {
  const frame = useCurrentFrame();
  const sPortals = tactileSpring(frame, 30, 8);
  const sCta = tactileSpring(frame, 30, 20);

  return (
    <AbsoluteFill>
      <TactileSubstrate variant="paper" watermarkLabel="VERIFIED PUNJAB PROPERTY CHECKLIST" />
      <EditorialHeaderTriad
        eyebrow="ONLINE CLEAN  ≠  100% SAFE"
        dotColor={PALETTE.crimson}
        headline={[
          {text: '4 Govt '},
          {text: 'Portals', italicSerif: true, color: PALETTE.sapphire},
        ]}
        topY={162}
      />

      <MohaliRising3DStage startFrame={0} mode="verified" focusBlurPx={0} stageTopPx={745} stageHeightPx={690} zoomScale={0.88} />

      <div
        style={{
          position: 'absolute',
          left: 88,
          right: 88,
          top: 418,
          opacity: sPortals,
          transform: `translateY(${(1 - sPortals) * 20}px)`,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 14,
          zIndex: 30,
        }}
      >
        {[
          {n: '01 OWNER', url: 'jamabandi.punjab.gov.in', col: PALETTE.sapphire},
          {n: '02 REVENUE', url: 'rcms.punjab.gov.in', col: PALETTE.crimson},
          {n: '03 CIVIL COURT', url: 'services.ecourts.gov.in', col: PALETTE.sapphire},
          {n: '04 LOAN (₹11.80)', url: 'cersai.org.in', col: PALETTE.emerald},
        ].map((p, idx) => (
          <div
            key={idx}
            style={{
              padding: '18px 18px',
              borderRadius: 18,
              backgroundColor: '#FFFFFF',
              border: `1.5px solid ${PALETTE.keyline}`,
              borderBottom: `5px solid ${PALETTE.paperEdge}`,
            }}
          >
            <div style={{fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, letterSpacing: 1.6, color: p.col}}>{p.n}</div>
            <div style={{fontFamily: FONT_UI, fontSize: 22, fontWeight: 800, color: PALETTE.ink, marginTop: 4}}>{p.url}</div>
          </div>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 96,
          right: 96,
          top: 1475,
          opacity: sCta,
          transform: `scale(${0.92 + 0.08 * sCta})`,
          padding: '22px 28px',
          borderRadius: 22,
          backgroundColor: PALETTE.ink,
          color: '#FFFFFF',
          textAlign: 'center',
          zIndex: 32,
        }}
      >
        <div style={{fontFamily: FONT_MONO, fontSize: 16, letterSpacing: 2.8, color: 'rgba(255,255,255,0.68)'}}>SAVE THIS REEL BEFORE TOKEN</div>
        <div style={{fontFamily: FONT_UI, fontSize: 34, fontWeight: 800, marginTop: 4}}>
          COMMENT <span style={{fontFamily: FONT_SERIF_ITALIC, fontStyle: 'italic', color: '#E5AE4D'}}>"LINKS"</span> FOR ALL 4
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const MainReel: React.FC = () => {
  const frame = useCurrentFrame();
  const s = Object.fromEntries(TIMELINE.scenes.map((sc) => [sc.id, sc]));
  const s01 = s.s01_hook;
  const s02 = s.s02_owner;
  const s03 = s.s03_court;
  const s04 = s.s04_loan;
  const s05 = s.s05_warn;
  const s06 = s.s06_endcard;

  const activeScene = TIMELINE.scenes.find((sc) => frame >= sc.startFrame && frame < sc.endFrame);

  // Word-locked single-word highlight captions only on full-screen presenter segments (`s03` 0..85, `s04` 0..78, `s05` 248..354)
  const inFullCaptions =
    (frame >= s03.startFrame && frame < s03.startFrame + 85) ||
    (frame >= s04.startFrame && frame < s04.startFrame + 78) ||
    (frame >= s05.startFrame + 248 && frame < s05.endFrame);

  let railWords: typeof TIMELINE.scenes[number]['words'] = [];
  if (inFullCaptions && activeScene && activeScene.words.length > 0) {
    const words = activeScene.words;
    let curIdx = words.findIndex((w) => frame >= w.startFrame && frame < w.endFrame);
    if (curIdx < 0) curIdx = words.findIndex((w) => frame < w.endFrame);
    if (curIdx < 0) curIdx = words.length - 1;
    const pageStart = Math.floor(curIdx / 7) * 7;
    railWords = words.slice(pageStart, pageStart + 7);
  }

  return (
    <AbsoluteFill style={{backgroundColor: PALETTE.paperBase}}>
      <Sequence from={s01.startFrame} durationInFrames={s01.durationFrames}><Scene1Hook /></Sequence>
      <Sequence from={s02.startFrame} durationInFrames={s02.durationFrames}><Scene2Owner /></Sequence>
      <Sequence from={s03.startFrame} durationInFrames={s03.durationFrames}><Scene3Court /></Sequence>
      <Sequence from={s04.startFrame} durationInFrames={s04.durationFrames}><Scene4Loan /></Sequence>
      <Sequence from={s05.startFrame} durationInFrames={s05.durationFrames}><Scene5Warn /></Sequence>
      <Sequence from={s06.startFrame} durationInFrames={s06.durationFrames}><Scene6Endcard /></Sequence>

      {/* Top minimal scene indicator */}
      {activeScene && (
        <div
          style={{
            position: 'absolute',
            left: SAFE_X,
            right: SAFE_X,
            top: 66,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontFamily: FONT_MONO,
            fontSize: 16,
            fontWeight: 700,
            color: PALETTE.inkMuted,
            letterSpacing: 2.2,
            pointerEvents: 'none',
            zIndex: 48,
          }}
        >
          <span>{activeScene.code}</span>
          <span>4 VERIFIED PORTALS</span>
        </div>
      )}

      {/* Word-Locked Single-Word Highlight Rail */}
      {railWords.length > 0 && (
        <div style={{position: 'absolute', left: SAFE_X, right: SAFE_X, top: SUB_Y, display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 48}}>
          <div
            style={{
              maxWidth: WIDTH - SAFE_X * 2,
              padding: '12px 24px',
              borderRadius: 16,
              backgroundColor: 'rgba(18, 19, 24, 0.86)',
              border: '1px solid rgba(255,255,255,0.18)',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 10,
            }}
          >
            {railWords.map((w, wi) => {
              const active = frame >= w.startFrame && frame < w.endFrame;
              return (
                <span
                  key={wi}
                  style={{
                    fontFamily: FONT_UI,
                    fontSize: 32,
                    fontWeight: 800,
                    color: active ? '#6BB4FF' : '#FFFFFF',
                    borderBottom: active ? '3px solid #6BB4FF' : '3px solid transparent',
                    paddingBottom: 2,
                  }}
                >
                  {w.word}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
