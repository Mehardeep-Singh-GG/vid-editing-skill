import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {
  FONT_MONO,
  FONT_SERIF_ITALIC,
  FONT_UI,
  IsoThemeTokens,
  PAPER_EDITORIAL_THEME,
  SAFE_TOP_Y,
  tactileSpring,
} from './designTokens';

export interface HeadlineSegment {
  text: string;
  italicSerif?: boolean;
  color?: string;
}

export interface EditorialHeaderTriadProps {
  eyebrow: string;
  dotColor?: string;
  headline: HeadlineSegment[];
  subPill?: string;
  topY?: number;
  startFrame?: number;
  theme?: IsoThemeTokens;
}

/**
 * Exact `DgIEwAjxB4c` top lockup:
 *   ● EYEBROW · CONTEXT          (wide-tracked caps with pulsing status dot)
 *   sans lead  *Italic Serif*    (tight two-voice headline)
 *   [ optional context pill ]
 */
export const EditorialHeaderTriad: React.FC<EditorialHeaderTriadProps> = ({
  eyebrow,
  dotColor,
  headline,
  subPill,
  topY = SAFE_TOP_Y + 26,
  startFrame = 0,
  theme = PAPER_EDITORIAL_THEME,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sEyebrow = tactileSpring(frame, fps, startFrame);
  const sHead = tactileSpring(frame, fps, startFrame + 3);
  const sPill = tactileSpring(frame, fps, startFrame + 7);
  const accent = dotColor ?? theme.cobalt;

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        right: 64,
        top: topY,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        pointerEvents: 'none',
        zIndex: 25,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          opacity: sEyebrow,
          transform: `translateY(${(1 - sEyebrow) * 14}px)`,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            backgroundColor: accent,
            display: 'inline-block',
          }}
        />
        <span
          style={{
            fontFamily: FONT_MONO,
            fontSize: 21,
            fontWeight: 700,
            letterSpacing: 3.4,
            color: theme.inkMuted,
            textTransform: 'uppercase',
          }}
        >
          {eyebrow}
        </span>
      </div>

      <div
        style={{
          marginTop: 12,
          fontSize: 64,
          lineHeight: 1.05,
          letterSpacing: -1.6,
          color: theme.ink,
          opacity: sHead,
          transform: `translateY(${(1 - sHead) * 18}px)`,
        }}
      >
        {headline.map((seg, i) => (
          <span
            key={i}
            style={{
              fontFamily: seg.italicSerif ? FONT_SERIF_ITALIC : FONT_UI,
              fontWeight: seg.italicSerif ? 700 : 800,
              fontStyle: seg.italicSerif ? 'italic' : 'normal',
              color: seg.color ?? theme.ink,
              letterSpacing: seg.italicSerif ? -0.6 : -1.8,
            }}
          >
            {seg.text}
          </span>
        ))}
      </div>

      {subPill && (
        <div
          style={{
            marginTop: 16,
            padding: '10px 44px',
            borderRadius: 14,
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${theme.keyline}`,
            borderBottom: `3.5px solid ${theme.paperEdge}`,
            fontFamily: FONT_UI,
            fontSize: 26,
            fontWeight: 700,
            color: theme.ink,
            opacity: sPill,
            transform: `scale(${0.92 + 0.08 * sPill})`,
          }}
        >
          {subPill}
        </div>
      )}
    </div>
  );
};
