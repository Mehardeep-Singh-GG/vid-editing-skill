import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {
  CANVAS_W,
  FONT_MONO,
  FONT_UI,
  IsoThemeTokens,
  PAPER_EDITORIAL_THEME,
  tactileSpring,
} from './designTokens';

export interface CheckRowItem {
  code: string;
  title: string;
  tags: string[];
  checkDelay: number;
}

export interface VerificationChecklistProps {
  items: CheckRowItem[];
  topY?: number;
  width?: number;
  startFrame?: number;
  theme?: IsoThemeTokens;
}

/**
 * Animated 3-row emerald verification card (`✓ CHECK 1 owner [Jamabandi]`, `CHECK 2 court`, `CHECK 3 loan`)
 * matching frames `t=55..59s` of DgIEwAjxB4c.
 */
export const VerificationChecklistCard: React.FC<VerificationChecklistProps> = ({
  items,
  topY = 440,
  width = 816,
  startFrame = 0,
  theme = PAPER_EDITORIAL_THEME,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <div
      style={{
        position: 'absolute',
        left: (CANVAS_W - width) / 2,
        top: topY,
        width,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        zIndex: 28,
      }}
    >
      {items.map((item, idx) => {
        const enter = tactileSpring(frame, fps, startFrame + idx * 4);
        const chk = tactileSpring(frame, fps, startFrame + item.checkDelay);
        return (
          <div
            key={idx}
            style={{
              opacity: enter,
              transform: `translateY(${(1 - enter) * 18}px)`,
              padding: '24px 28px',
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: `2px solid ${chk > 0.4 ? theme.emerald : theme.keyline}`,
              borderBottom: `5px solid ${chk > 0.4 ? '#B7DFD2' : theme.paperEdge}`,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
            }}
          >
            {/* Status circle morph */}
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 999,
                backgroundColor: chk > 0.4 ? theme.emerald : '#FFFFFF',
                border: `2px solid ${chk > 0.4 ? theme.emerald : theme.keyline}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transform: `scale(${0.86 + 0.14 * chk})`,
              }}
            >
              {chk > 0.4 && (
                <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth={3}>
                  <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>

            <div style={{flex: 1}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 12}}>
                <span style={{fontFamily: FONT_MONO, fontSize: 19, fontWeight: 700, letterSpacing: 2, color: theme.inkMuted}}>
                  {item.code}
                </span>
                <span style={{fontFamily: FONT_UI, fontSize: 32, fontWeight: 800, color: theme.ink, letterSpacing: -0.6}}>
                  {item.title}
                </span>
              </div>
              <div style={{marginTop: 10, display: 'flex', flexWrap: 'wrap', gap: 10}}>
                {item.tags.map((t, ti) => (
                  <span
                    key={ti}
                    style={{
                      padding: '5px 14px',
                      borderRadius: 8,
                      backgroundColor: theme.cobaltSoft,
                      fontFamily: FONT_UI,
                      fontSize: 21,
                      fontWeight: 700,
                      color: theme.ink,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export interface DecisionMatrixCardProps {
  leftStatus?: string;
  rightStatus?: string;
  step1Label?: string;
  step1Value?: string;
  step2Label?: string;
  step2Value?: string;
  ctaLabel?: string;
  topY?: number;
  width?: number;
  startFrame?: number;
  theme?: IsoThemeTokens;
}

/**
 * Full 2-Column Risk Matrix + Stepped Verification Action Card (`kf_66.50s` style).
 */
export const DecisionMatrixCard: React.FC<DecisionMatrixCardProps> = ({
  leftStatus = 'online record clear',
  rightStatus = 'not 100% secure',
  step1Label = 'FROM',
  step1Value = 'a property lawyer',
  step2Label = 'GET',
  step2Value = 'title verification',
  ctaLabel = 'definitely',
  topY = 440,
  width = 816,
  startFrame = 0,
  theme = PAPER_EDITORIAL_THEME,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sWrap = tactileSpring(frame, fps, startFrame);
  const sStep1 = tactileSpring(frame, fps, startFrame + 8);
  const sStep2 = tactileSpring(frame, fps, startFrame + 18);
  const sCta = tactileSpring(frame, fps, startFrame + 26);

  return (
    <div
      style={{
        position: 'absolute',
        left: (CANVAS_W - width) / 2,
        top: topY,
        width,
        opacity: sWrap,
        transform: `scale(${0.94 + 0.06 * sWrap})`,
        borderRadius: 28,
        backgroundColor: '#FFFFFF',
        border: `1.5px solid ${theme.keyline}`,
        borderBottom: `6px solid ${theme.paperEdge}`,
        padding: 28,
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        zIndex: 30,
      }}
    >
      {/* Top 2-column comparison badges */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>
        <div
          style={{
            padding: '22px 20px',
            borderRadius: 18,
            backgroundColor: theme.emeraldBg,
            border: `2px solid ${theme.emerald}`,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              backgroundColor: theme.emerald,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            ✓
          </span>
          <span style={{fontFamily: FONT_UI, fontSize: 27, fontWeight: 800, color: theme.ink, lineHeight: 1.15}}>
            {leftStatus}
          </span>
        </div>

        <div
          style={{
            padding: '22px 20px',
            borderRadius: 18,
            backgroundColor: theme.crimsonBg,
            border: `2px solid ${theme.crimson}`,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 999,
              backgroundColor: theme.crimson,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: 19,
              flexShrink: 0,
            }}
          >
            ✕
          </span>
          <span style={{fontFamily: FONT_UI, fontSize: 27, fontWeight: 800, color: theme.ink, lineHeight: 1.15}}>
            {rightStatus}
          </span>
        </div>
      </div>

      {/* Action Step 1 */}
      <div
        style={{
          opacity: sStep1,
          transform: `translateY(${(1 - sStep1) * 16}px)`,
          padding: '26px 26px',
          borderRadius: 20,
          backgroundColor: '#FAF9F6',
          border: `1.5px solid ${theme.keyline}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              backgroundColor: theme.cobalt,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            ✓
          </div>
          <div>
            <div style={{fontFamily: FONT_MONO, fontSize: 17, letterSpacing: 2.4, color: theme.inkMuted}}>
              {step1Label}
            </div>
            <div style={{fontFamily: FONT_UI, fontSize: 38, fontWeight: 800, color: theme.ink, lineHeight: 1.08}}>
              {step1Value}
            </div>
          </div>
        </div>
        <div
          style={{
            width: 88,
            height: 88,
            borderRadius: 20,
            backgroundColor: theme.cobaltSoft,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: theme.cobalt,
            fontFamily: FONT_MONO,
            fontSize: 24,
            fontWeight: 700,
          }}
        >
          LEGAL
        </div>
      </div>

      {/* Action Step 2 */}
      <div
        style={{
          opacity: sStep2,
          transform: `translateY(${(1 - sStep2) * 16}px)`,
          padding: '26px 26px',
          borderRadius: 20,
          backgroundColor: theme.cobaltSoft,
          border: `2px solid ${theme.cobalt}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              backgroundColor: theme.emerald,
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            ✓
          </div>
          <div>
            <div style={{fontFamily: FONT_MONO, fontSize: 17, letterSpacing: 2.4, color: theme.cobalt}}>
              {step2Label}
            </div>
            <div style={{fontFamily: FONT_UI, fontSize: 38, fontWeight: 800, color: theme.cobalt, lineHeight: 1.08}}>
              {step2Value}
            </div>
          </div>
        </div>
        <div
          style={{
            width: 88,
            height: 88,
            borderRadius: 20,
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${theme.keyline}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: theme.cobalt,
            fontFamily: FONT_MONO,
            fontSize: 22,
            fontWeight: 700,
          }}
        >
          DEED
        </div>
      </div>

      {/* Solid high-contrast action pill */}
      <div
        style={{
          opacity: sCta,
          transform: `scale(${0.92 + 0.08 * sCta})`,
          padding: '22px 0',
          borderRadius: 18,
          backgroundColor: theme.ink,
          color: '#FFFFFF',
          textAlign: 'center',
          fontFamily: FONT_UI,
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: -0.5,
        }}
      >
        {ctaLabel}
      </div>
    </div>
  );
};
