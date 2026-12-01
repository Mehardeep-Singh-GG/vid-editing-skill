import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CANVAS_W, FONT_UI, IsoThemeTokens, PAPER_EDITORIAL_THEME, tactileSpring} from './designTokens';

export interface SearchTypeBarProps {
  query: string;
  startFrame?: number;
  charsPerSecond?: number;
  topY?: number;
  width?: number;
  theme?: IsoThemeTokens;
}

/**
 * Safari/macOS elevated search bar pill (`•••  🔒 jamabandi.punjab.gov.in|`) typing cleanly over blurred 3D diorama.
 */
export const SearchTypeBar: React.FC<SearchTypeBarProps> = ({
  query,
  startFrame = 0,
  charsPerSecond = 26,
  topY = 760,
  width = 800,
  theme = PAPER_EDITORIAL_THEME,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = tactileSpring(frame, fps, startFrame);
  const lf = Math.max(0, frame - startFrame - 6);
  const visibleChars = Math.min(query.length, Math.floor((lf / fps) * charsPerSecond));
  const typed = query.slice(0, visibleChars);
  const caretOn = Math.floor(frame / 10) % 2 === 0 || visibleChars < query.length;

  return (
    <div
      style={{
        position: 'absolute',
        left: (CANVAS_W - width) / 2,
        top: topY,
        width,
        opacity: s,
        transform: `scale(${0.90 + 0.10 * s}) translateY(${(1 - s) * 18}px)`,
        borderRadius: 28,
        backgroundColor: '#F3F2EE',
        border: `1.5px solid ${theme.keyline}`,
        borderBottom: `5px solid ${theme.paperEdge}`,
        padding: '16px 22px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        zIndex: 28,
      }}
    >
      {/* Traffic dots */}
      <div style={{display: 'flex', gap: 7, paddingLeft: 4}}>
        {['#D1CEC6', '#C5C2BA', '#B9B5AD'].map((c, i) => (
          <span key={i} style={{width: 11, height: 11, borderRadius: 999, backgroundColor: c}} />
        ))}
      </div>

      {/* Inner input field */}
      <div
        style={{
          flex: 1,
          height: 74,
          borderRadius: 18,
          backgroundColor: '#FFFFFF',
          border: `1.5px solid ${theme.keyline}`,
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={theme.ink} strokeWidth={2.2}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        <div
          style={{
            fontFamily: FONT_UI,
            fontSize: 33,
            fontWeight: 600,
            color: theme.ink,
            letterSpacing: -0.4,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <span>{typed}</span>
          {caretOn && (
            <span
              style={{
                width: 3,
                height: 36,
                marginLeft: 2,
                backgroundColor: theme.cobalt,
                display: 'inline-block',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
