import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {
  CANVAS_H,
  CANVAS_W,
  FONT_MONO,
  FONT_SERIF_ITALIC,
  FONT_UI,
  IsoThemeTokens,
  PAPER_EDITORIAL_THEME,
  pipMorphSpring,
  tactileSpring,
} from './designTokens';

export type PresenterMode = 'full' | 'pip' | 'hidden';

export interface FrostedPillProps {
  leadText: string;
  accentText?: string;
  accentColor?: string;
  accentItalicSerif?: boolean;
  topY?: number;
  startFrame?: number;
  theme?: IsoThemeTokens;
}

/**
 * Mode A Frosted Inline Pill over full-screen presenter (`"imagine you're in *Mohali*"` / `"doesn't mean it's *100% secure*"`).
 */
export const FrostedKineticPill: React.FC<FrostedPillProps> = ({
  leadText,
  accentText,
  accentColor = '#5BA2FF',
  accentItalicSerif = true,
  topY = 1230,
  startFrame = 0,
  theme = PAPER_EDITORIAL_THEME,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = tactileSpring(frame, fps, startFrame);
  if (s <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: topY,
        transform: `translate(-50%, 0) scale(${0.92 + 0.08 * s})`,
        opacity: s,
        minWidth: 380,
        maxWidth: 820,
        padding: '20px 38px 24px',
        borderRadius: 24,
        backgroundColor: theme.frostedBg,
        border: `1.5px solid ${theme.frostedBorder}`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        zIndex: 40,
      }}
    >
      <div
        style={{
          fontFamily: FONT_UI,
          fontSize: 32,
          fontWeight: 700,
          color: '#FFFFFF',
          letterSpacing: -0.6,
          lineHeight: 1.15,
        }}
      >
        {leadText}
      </div>
      {accentText && (
        <div
          style={{
            marginTop: 2,
            fontFamily: accentItalicSerif ? FONT_SERIF_ITALIC : FONT_UI,
            fontStyle: accentItalicSerif ? 'italic' : 'normal',
            fontWeight: 800,
            fontSize: 56,
            lineHeight: 1.05,
            color: accentColor,
            letterSpacing: -0.8,
          }}
        >
          {accentText}
        </div>
      )}
    </div>
  );
};

export interface EditorialDayBadgeProps {
  kicker?: string;
  dayValue: string;
  daySub: string;
  tagRight?: string;
  topY?: number;
  startFrame?: number;
}

/**
 * Editorial Milestone Stamp Card (`Day 44 / 100` style overlaid on full-screen presenter).
 */
export const EditorialDayBadge: React.FC<EditorialDayBadgeProps> = ({
  kicker = 'PROJECT SERIES',
  dayValue,
  daySub,
  tagRight,
  topY = 1235,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = tactileSpring(frame, fps, startFrame);

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: topY,
        transform: `translate(-50%, 0) scale(${0.92 + 0.08 * s})`,
        opacity: s,
        padding: '18px 34px',
        borderRadius: 22,
        backgroundColor: 'rgba(18, 18, 22, 0.84)',
        border: '1.5px solid rgba(255,255,255,0.22)',
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        zIndex: 40,
      }}
    >
      <div>
        <div style={{fontFamily: FONT_MONO, fontSize: 16, letterSpacing: 2.6, color: 'rgba(255,255,255,0.68)'}}>
          {kicker}
        </div>
        <div style={{marginTop: 4, display: 'flex', alignItems: 'baseline', gap: 6}}>
          <span style={{fontFamily: FONT_UI, fontSize: 48, fontWeight: 800, color: '#FFFFFF', letterSpacing: -1.5}}>
            {dayValue}
          </span>
          <span style={{fontFamily: FONT_MONO, fontSize: 22, color: 'rgba(255,255,255,0.62)'}}>{daySub}</span>
        </div>
      </div>
      {tagRight && (
        <div
          style={{
            paddingLeft: 20,
            borderLeft: '1.5px solid rgba(255,255,255,0.2)',
            fontFamily: FONT_MONO,
            fontSize: 18,
            letterSpacing: 2.2,
            color: '#93C5FD',
            fontWeight: 700,
          }}
        >
          {tagRight}
        </div>
      )}
    </div>
  );
};

export interface PresenterStageRigProps {
  src: string;
  mode: PresenterMode;
  prevMode?: PresenterMode;
  transitionStartFrame?: number;
  pipBottomY?: number;
  pipSize?: number;
  theme?: IsoThemeTokens;
}

/**
 * Seamless Fullscreen <-> White-Framed Rounded-Square PIP Window Morph (`DgIEwAjxB4c` signature!).
 * Uses spring physics + crisp double-bevel cotton mat border rather than abrupt slide cuts.
 */
export const PresenterStageRig: React.FC<PresenterStageRigProps> = ({
  src,
  mode,
  prevMode = mode,
  transitionStartFrame = 0,
  pipBottomY = 1715,
  pipSize = 486,
  theme = PAPER_EDITORIAL_THEME,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = prevMode === mode ? 1 : pipMorphSpring(frame, fps, transitionStartFrame);

  const getRect = (m: PresenterMode) => {
    if (m === 'full') return {x: 0, y: 0, w: CANVAS_W, h: CANVAS_H, r: 0, border: 0, op: 1};
    if (m === 'pip') {
      return {
        x: (CANVAS_W - pipSize) / 2,
        y: pipBottomY - pipSize,
        w: pipSize,
        h: pipSize,
        r: 22,
        border: 14,
        op: 1,
      };
    }
    return {
      x: (CANVAS_W - pipSize * 0.8) / 2,
      y: pipBottomY + 90,
      w: pipSize * 0.8,
      h: pipSize * 0.8,
      r: 22,
      border: 14,
      op: 0,
    };
  };

  const a = getRect(prevMode);
  const b = getRect(mode);
  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  const w = a.w + (b.w - a.w) * t;
  const h = a.h + (b.h - a.h) * t;
  const r = a.r + (b.r - a.r) * t;
  const border = a.border + (b.border - a.border) * t;
  const op = a.op + (b.op - a.op) * t;

  if (op <= 0.01) return null;
  const imgSrc = src.startsWith('http') || src.startsWith('data:') || src.startsWith('/') ? src : staticFile(src);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: op,
        borderRadius: r,
        backgroundColor: '#FFFFFF',
        padding: border,
        boxSizing: 'border-box',
        borderBottom: border > 2 ? `6px solid ${theme.paperEdge}` : 'none',
        outline: border > 2 ? `1.5px solid ${theme.keyline}` : 'none',
        overflow: 'hidden',
        zIndex: mode === 'full' || (prevMode === 'full' && t < 0.45) ? 18 : 30,
      }}
    >
      <div style={{width: '100%', height: '100%', borderRadius: Math.max(0, r - border * 0.6), overflow: 'hidden'}}>
        <Img
          src={imgSrc}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 18%',
            transform: mode === 'pip' || b.w < 700 ? 'scale(1.16)' : 'scale(1.0)',
          }}
        />
      </div>
    </div>
  );
};
