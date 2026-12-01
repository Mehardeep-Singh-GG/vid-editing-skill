import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CANVAS_H, CANVAS_W, IsoThemeTokens, PAPER_EDITORIAL_THEME} from './designTokens';

export interface TactilePaperStageProps {
  theme?: IsoThemeTokens;
  grainOpacity?: number;
  showBlueprintRules?: boolean;
  watermarkLabel?: string;
}

/**
 * Tactile cotton-paper canvas substrate combining `editorial-3d-brand-film` physical grain
 * with `DgIEwAjxB4c` soft outer tonal framing and hairline Swiss registration ticks.
 * Zero cheap neon CSS gradients — built from SVG fractalNoise grain and stepped paper mats.
 */
export const TactilePaperStage: React.FC<TactilePaperStageProps> = ({
  theme = PAPER_EDITORIAL_THEME,
  grainOpacity = 0.055,
  showBlueprintRules = true,
  watermarkLabel,
}) => {
  return (
    <AbsoluteFill style={{backgroundColor: theme.paperBase, overflow: 'hidden'}}>
      {/* Outer warm paper frame rim (layered matte inset rings rather than synthetic glow) */}
      <svg
        width={CANVAS_W}
        height={CANVAS_H}
        viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        <defs>
          <filter id="cottonPaperGrain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" seed="17" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="grayNoise" />
            <feComponentTransfer in="grayNoise" result="contrastNoise">
              <feFuncA type="table" tableValues={`0 ${grainOpacity}`} />
            </feComponentTransfer>
          </filter>
          <pattern id="microDotMatrix" width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="18" cy="18" r="0.85" fill={theme.ink} fillOpacity="0.065" />
          </pattern>
        </defs>

        {/* Subtle warm outer paper mat frame */}
        <rect x={0} y={0} width={CANVAS_W} height={CANVAS_H} fill="none" stroke={theme.paperWarm} strokeWidth={84} opacity={0.55} />
        <rect x={42} y={42} width={CANVAS_W - 84} height={CANVAS_H - 84} fill="none" stroke={theme.keyline} strokeWidth={1.2} opacity={0.48} />

        {/* Architectural registration grid / micro dot field */}
        {showBlueprintRules && (
          <>
            <rect x={42} y={42} width={CANVAS_W - 84} height={CANVAS_H - 84} fill="url(#microDotMatrix)" />
            <line x1={64} y1={134} x2={CANVAS_W - 64} y2={134} stroke={theme.keyline} strokeWidth={1} opacity={0.65} />
            <line x1={64} y1={CANVAS_H - 120} x2={CANVAS_W - 64} y2={CANVAS_H - 120} stroke={theme.keyline} strokeWidth={1} opacity={0.65} />
            {/* Corner crosshair ticks */}
            <path
              d={`M 54 134 H 74 M 64 124 V 144 M ${CANVAS_W - 74} 134 H ${CANVAS_W - 54} M ${CANVAS_W - 64} 124 V 144`}
              stroke={theme.inkMuted}
              strokeWidth={1.2}
              opacity={0.42}
            />
          </>
        )}

        {/* Cotton-paper grain texture */}
        <rect x={0} y={0} width={CANVAS_W} height={CANVAS_H} fill={theme.ink} filter="url(#cottonPaperGrain)" />
      </svg>

      {watermarkLabel && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 90,
            textAlign: 'center',
            fontFamily: 'monospace',
            fontSize: 13,
            letterSpacing: 6,
            color: theme.inkMuted,
            opacity: 0.38,
            textTransform: 'uppercase',
          }}
        >
          {watermarkLabel}
        </div>
      )}
    </AbsoluteFill>
  );
};
