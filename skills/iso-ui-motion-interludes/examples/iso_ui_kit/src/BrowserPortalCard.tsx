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

export interface PortalMenuRow {
  label: string;
  tag?: string;
  highlight?: boolean;
  cta?: string;
}

export interface BrowserPortalCardProps {
  url: string;
  bannerTitle?: string;
  bannerSub?: string;
  rows: PortalMenuRow[];
  topY: number;
  width?: number;
  accentColor?: string;
  highlightRowDelay?: number;
  startFrame?: number;
  theme?: IsoThemeTokens;
}

/**
 * High-detail interactive Safari/Portal Browser Card (`jamabandi` drawer / `rcms` + `ecourts` comparison stack)
 * with traffic lights, padlock URL pill, structured rows, dashed focus contours, and sliding CTA emphasis.
 */
export const BrowserPortalCard: React.FC<BrowserPortalCardProps> = ({
  url,
  bannerTitle,
  bannerSub,
  rows,
  topY,
  width = 816,
  accentColor,
  highlightRowDelay = 12,
  startFrame = 0,
  theme = PAPER_EDITORIAL_THEME,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = tactileSpring(frame, fps, startFrame);
  const sFocus = tactileSpring(frame, fps, startFrame + highlightRowDelay);
  const accent = accentColor ?? theme.cobalt;

  return (
    <div
      style={{
        position: 'absolute',
        left: (CANVAS_W - width) / 2,
        top: topY,
        width,
        opacity: s,
        transform: `translateY(${(1 - s) * 26}px) scale(${0.95 + 0.05 * s})`,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        border: `1.5px solid ${theme.keyline}`,
        borderBottom: `6px solid ${theme.paperEdge}`,
        overflow: 'hidden',
        zIndex: 28,
      }}
    >
      {/* macOS Top Browser Chrome */}
      <div
        style={{
          height: 62,
          backgroundColor: '#F3F2EE',
          borderBottom: `1.5px solid ${theme.keyline}`,
          padding: '0 22px',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div style={{display: 'flex', gap: 7}}>
          {['#CFCBC2', '#C5C1B8', '#BBB7AE'].map((c, i) => (
            <span key={i} style={{width: 10, height: 10, borderRadius: 999, backgroundColor: c}} />
          ))}
        </div>
        <div
          style={{
            flex: 1,
            height: 40,
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${theme.keyline}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            fontFamily: FONT_UI,
            fontSize: 20,
            fontWeight: 600,
            color: theme.ink,
          }}
        >
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke={theme.ink} strokeWidth={2.4}>
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          <span>{url}</span>
        </div>
      </div>

      {/* Optional Portal Hero Band (solid brand tone, zero cheap gradient) */}
      {bannerTitle && (
        <div
          style={{
            backgroundColor: accent,
            padding: '22px 28px',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            {bannerSub && (
              <div style={{fontFamily: FONT_MONO, fontSize: 15, letterSpacing: 2.2, opacity: 0.85}}>
                {bannerSub}
              </div>
            )}
            <div style={{fontFamily: FONT_UI, fontSize: 30, fontWeight: 800, marginTop: 4}}>{bannerTitle}</div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              backgroundColor: 'rgba(255,255,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            GOV
          </div>
        </div>
      )}

      {/* Structured Interactive Menu Rows */}
      <div style={{padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 12}}>
        {rows.map((row, idx) => {
          const isHi = Boolean(row.highlight);
          const focusMix = isHi ? sFocus : 0;
          return (
            <div
              key={idx}
              style={{
                padding: isHi ? '18px 20px' : '15px 18px',
                borderRadius: 14,
                backgroundColor: focusMix > 0.2 ? '#F6F9FF' : '#FAF9F6',
                border: focusMix > 0.2 ? `2.2px solid ${accent}` : `1.5px dashed ${theme.keyline}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transform: isHi ? `scale(${1 + 0.025 * focusMix})` : 'scale(1)',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 9,
                    backgroundColor: focusMix > 0.2 ? accent : theme.paperWarm,
                    color: focusMix > 0.2 ? '#FFFFFF' : theme.inkMuted,
                    fontFamily: FONT_MONO,
                    fontSize: 15,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div>
                  <div style={{fontFamily: FONT_UI, fontSize: 24, fontWeight: 700, color: theme.ink}}>
                    {row.label}
                  </div>
                  {row.tag && (
                    <div style={{fontFamily: FONT_MONO, fontSize: 14, color: theme.inkMuted, marginTop: 2}}>
                      {row.tag}
                    </div>
                  )}
                </div>
              </div>

              {row.cta && (
                <div
                  style={{
                    padding: '9px 20px',
                    borderRadius: 10,
                    backgroundColor: accent,
                    color: '#FFFFFF',
                    fontFamily: FONT_UI,
                    fontSize: 19,
                    fontWeight: 700,
                  }}
                >
                  {row.cta}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
