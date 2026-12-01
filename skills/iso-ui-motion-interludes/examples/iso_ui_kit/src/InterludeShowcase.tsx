import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {BrowserPortalCard} from './BrowserPortalCard';
import {EditorialHeaderTriad} from './EditorialHeaderTriad';
import {IsoDioramaStage} from './IsoDioramaStage';
import {
  FrostedKineticPill,
  PresenterMode,
  PresenterStageRig,
} from './PresenterStageRig';
import {SearchTypeBar} from './SearchTypeBar';
import {TactilePaperStage} from './TactilePaperStage';
import {
  DecisionMatrixCard,
  VerificationChecklistCard,
} from './VerificationMatrixCard';
import {PAPER_EDITORIAL_THEME, clamp01, lerp} from './designTokens';

export interface InterludeShowcaseProps {
  /** Set true when rendering as transparent Pass B / Pass C alpha layer over real footage */
  transparentInterludeOnly?: boolean;
}

/**
 * 360-frame (12s @ 30fps) Multi-Mode Showcase uniting `DgIEwAjxB4c` mechanics:
 *   Act 1 (0..50)   : Full-Screen Presenter + Frosted Kinetic Pill
 *   Act 2 (50..125) : Seamless PIP Window Morph + Crisp WebGL 3D Iso Diorama & Leader Callouts
 *   Act 3 (125..195): Rack-Blurred Diorama + Animated Search Pill -> Interactive Browser Portal
 *   Act 4 (195..255): Dual Stacked Multi-Portal Highlight Card (`rcms` + `ecourts`)
 *   Act 5 (255..310): PIP Presenter Return + 3-Row Emerald Verification Checklist
 *   Act 6 (310..360): Full-Screen 2-Column Decision Matrix + Action Stamp
 */
export const InterludeShowcase: React.FC<InterludeShowcaseProps> = ({
  transparentInterludeOnly = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const theme = PAPER_EDITORIAL_THEME;

  // Determine Presenter Rig State & smooth morph transitions
  let pMode: PresenterMode = 'full';
  let prevMode: PresenterMode = 'full';
  let tStart = 0;

  if (frame < 46) {
    pMode = 'full';
    prevMode = 'full';
  } else if (frame < 125) {
    pMode = 'pip';
    prevMode = 'full';
    tStart = 46;
  } else if (frame < 252) {
    pMode = 'hidden';
    prevMode = 'pip';
    tStart = 125;
  } else if (frame < 308) {
    pMode = 'pip';
    prevMode = 'hidden';
    tStart = 252;
  } else {
    pMode = 'hidden';
    prevMode = 'pip';
    tStart = 308;
  }

  // Smooth Depth-of-Field Rack Blur on 3D Isometric Diorama when UI panels take center stage
  let focusBlurPx = 0;
  if (frame >= 120 && frame < 252) {
    focusBlurPx = lerp(0, 11, (frame - 120) / 14);
  } else if (frame >= 252 && frame < 308) {
    focusBlurPx = 0;
  } else if (frame >= 308) {
    focusBlurPx = lerp(0, 12, (frame - 308) / 12);
  }

  const showDiorama = (frame >= 46 && frame < 254) || frame >= 306;
  const isoPanX = clamp01((frame - 46) / 200) * 0.65;

  return (
    <AbsoluteFill style={{backgroundColor: transparentInterludeOnly ? 'transparent' : theme.paperBase}}>
      {/* 1. Tactile Textured Paper Substrate (rendered everywhere except Fullscreen Act 1 or when transparent overlay requested) */}
      {!transparentInterludeOnly && (
        <div style={{opacity: frame >= 46 ? 1 : 0}}>
          <TactilePaperStage
            theme={theme}
            grainOpacity={0.055}
            showBlueprintRules={true}
            watermarkLabel="TRICITY ARCHITECTURAL BRIEF  ·  SECTOR 88"
          />
        </div>
      )}

      {/* 2. Three.js Orthographic Isometric Neighborhood Diorama + 3D Callouts + Optical Rack Blur */}
      {showDiorama && (
        <IsoDioramaStage
          startFrame={46}
          focusBlurPx={focusBlurPx}
          stageTopPx={frame >= 125 && frame < 252 ? 360 : frame >= 306 ? 350 : 370}
          stageHeightPx={frame >= 125 && frame < 252 ? 1220 : frame >= 306 ? 1240 : 880}
          panX={isoPanX}
          zoomScale={frame >= 195 ? 1.06 : 1.0}
          highlightParcel={true}
          theme={theme}
          callouts={
            frame < 126
              ? [
                  {
                    id: 'plot',
                    worldPos: [0.35, 0.35, -1.35],
                    text: 'the plot',
                    offsetPx: [120, -140],
                    appearFrame: 12,
                  },
                  {
                    id: 'price',
                    worldPos: [0.25, 0.15, 0.85],
                    text: 'in Mohali ->',
                    accentText: 'Rs 1.20 Cr',
                    offsetPx: [-40, 225],
                    appearFrame: 22,
                    withLeader: false,
                  },
                ]
              : []
          }
        />
      )}

      {/* 3. Continuous Presenter Rig (`full` -> framed square `pip` -> `hidden` -> `pip` return) */}
      {!transparentInterludeOnly && (
        <PresenterStageRig
          src={frame >= 252 ? 'host_presenter_alt.png' : 'host_presenter.png'}
          mode={pMode}
          prevMode={prevMode}
          transitionStartFrame={tStart}
          pipBottomY={1720}
          pipSize={478}
          theme={theme}
        />
      )}

      {/* Act 1 Overlay: Mode A Frosted Inline Kinetic Pill */}
      <Sequence from={6} durationInFrames={40}>
        <FrostedKineticPill
          leadText="imagine you're in"
          accentText="Mohali"
          accentColor="#5BA2FF"
          topY={1210}
          theme={theme}
        />
      </Sequence>

      {/* Act 2 Header: Isometric Plot Scene */}
      <Sequence from={48} durationInFrames={77}>
        <EditorialHeaderTriad
          eyebrow="IMAGINE"
          dotColor={theme.cobalt}
          headline={[
            {text: 'buying a '},
            {text: 'plot', italicSerif: true, color: theme.cobalt},
          ]}
          topY={170}
          theme={theme}
        />
      </Sequence>

      {/* Act 3: Full-Screen Rack-Blurred Typing Search Pill -> Single Government Browser Portal */}
      <Sequence from={125} durationInFrames={70}>
        <EditorialHeaderTriad
          eyebrow="CHECK 1 OF 3  ·  THE OWNER"
          dotColor={theme.cobalt}
          headline={[
            {text: "who's the "},
            {text: 'real owner?', italicSerif: true, color: theme.cobalt},
          ]}
          topY={175}
          theme={theme}
        />
        {frame < 162 ? (
          <SearchTypeBar query="jamabandi.punjab.gov.in" topY={760} charsPerSecond={24} theme={theme} />
        ) : (
          <BrowserPortalCard
            url="jamabandi.punjab.gov.in"
            bannerTitle="Punjab Land Records"
            bannerSub="DEPARTMENT OF REVENUE  ·  PUNJAB"
            topY={455}
            accentColor={theme.cobalt}
            startFrame={35}
            highlightRowDelay={8}
            theme={theme}
            rows={[
              {label: 'Track Mutation & Application', tag: 'RECORD VERIFICATION'},
              {label: 'View Jamabandi by Owner Name', tag: 'CO-OWNER SHAREHOLDERS'},
              {label: 'Search by Khasra Number', tag: 'MATCH REGISTRY WITH KHATA', highlight: true, cta: 'Verify'},
              {label: 'View Khewat & Khatauni Register', tag: 'HISTORICAL ENTRY LOG'},
              {label: 'Verify Sale Deed & Roznamcha', tag: 'FINAL MUTATION REGISTER'},
            ]}
          />
        )}
      </Sequence>

      {/* Act 4: Stacked Two-Portal Judicial Check (`rcms.punjab.gov.in` + `services.ecourts.gov.in`) */}
      <Sequence from={195} durationInFrames={60}>
        <EditorialHeaderTriad
          eyebrow="CHECK 2 OF 3  ·  LITIGATION"
          dotColor={theme.crimson}
          headline={[
            {text: 'a '},
            {text: 'case', italicSerif: true, color: theme.crimson},
            {text: ' on the land?'},
          ]}
          subPill="2 portals"
          topY={165}
          theme={theme}
        />
        <BrowserPortalCard
          url="rcms.punjab.gov.in"
          topY={475}
          accentColor="#12559C"
          highlightRowDelay={10}
          theme={theme}
          rows={[
            {label: 'Court Orders & Revenue Dockets', tag: 'REVENUE COURT MONITORING'},
            {label: 'Property under Litigation', tag: 'DISPUTED KHASRA CHECK', highlight: true, cta: 'Inspect'},
          ]}
        />
        <BrowserPortalCard
          url="services.ecourts.gov.in"
          topY={965}
          accentColor={theme.cobalt}
          startFrame={8}
          highlightRowDelay={12}
          theme={theme}
          rows={[
            {label: 'Case Status by Party / Property', tag: 'DISTRICT & HIGH COURT FEED', highlight: true, cta: 'Case Status'},
            {label: 'Pending Stay Orders & Appeals', tag: 'CIVIL DOCKET SEARCH'},
          ]}
        />
      </Sequence>

      {/* Act 5: Framed PIP Return + Sequential 3-Row Emerald Checklist */}
      <Sequence from={252} durationInFrames={56}>
        <EditorialHeaderTriad
          eyebrow="THE ONLINE RECORD"
          dotColor={theme.cobalt}
          headline={[
            {text: 'online record '},
            {text: 'clear', italicSerif: true, color: theme.emerald},
          ]}
          topY={175}
          theme={theme}
        />
        <VerificationChecklistCard
          topY={435}
          theme={theme}
          items={[
            {code: 'CHECK 1', title: 'the owner', tags: ['Jamabandi'], checkDelay: 8},
            {code: 'CHECK 2', title: 'court case', tags: ['RCMS', 'eCourts'], checkDelay: 18},
            {code: 'CHECK 3', title: 'loan', tags: ['CERSAI'], checkDelay: 28},
          ]}
        />
      </Sequence>

      {/* Act 6: Full-Screen 2-Column Decision Matrix + CTA Pill */}
      <Sequence from={308} durationInFrames={52}>
        <EditorialHeaderTriad
          eyebrow="THE ONLINE RECORD"
          dotColor={theme.cobalt}
          headline={[
            {text: 'before the '},
            {text: 'registry', italicSerif: true, color: theme.cobalt},
          ]}
          topY={175}
          theme={theme}
        />
        <DecisionMatrixCard
          topY={440}
          leftStatus="online record clear"
          rightStatus="not 100% secure"
          step1Label="FROM"
          step1Value="a property lawyer"
          step2Label="GET"
          step2Value="title verification"
          ctaLabel="definitely"
          theme={theme}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
