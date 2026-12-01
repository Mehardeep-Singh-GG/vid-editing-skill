import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT_MONO, HEIGHT, PALETTE, WIDTH} from './designSystem';

export interface TactileSubstrateProps {
  variant?: 'paper' | 'studio';
  grainOpacity?: number;
  watermarkLabel?: string;
}

/**
 * Tactile architectural substrate (`paper` = #F5F3EE cotton paper for 3D & UI interludes,
 * `studio` = warm sunlit sandstone #ECE6DA stage replacing brown door on presenter cutouts).
 */
export const TactileSubstrate: React.FC<TactileSubstrateProps> = ({
  variant = 'paper',
  grainOpacity = 0.055,
  watermarkLabel = 'PUNJAB PROPERTY VERIFICATION  ·  4 PORTALS',
}) => {
  const isStudio = variant === 'studio';
  const bg = isStudio ? PALETTE.studioSand : PALETTE.paperBase;
  const matStroke = isStudio ? PALETTE.studioDeep : PALETTE.paperWarm;

  return (
    <AbsoluteFill style={{backgroundColor: bg, overflow: 'hidden'}}>
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        <defs>
          <filter id="tactilePaperFilter" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" seed="29" result="n" />
            <feColorMatrix type="saturate" values="0" in="n" result="g" />
            <feComponentTransfer in="g" result="c">
              <feFuncA type="table" tableValues={`0 ${grainOpacity}`} />
            </feComponentTransfer>
          </filter>
          <pattern id="microRegDots" width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="18" cy="18" r="0.9" fill={PALETTE.ink} fillOpacity={isStudio ? '0.045' : '0.065'} />
          </pattern>
        </defs>

        <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="none" stroke={matStroke} strokeWidth={86} opacity={0.62} />
        <rect x={44} y={44} width={WIDTH - 88} height={HEIGHT - 88} fill="none" stroke={PALETTE.keyline} strokeWidth={1.2} opacity={0.58} />
        <rect x={44} y={44} width={WIDTH - 88} height={HEIGHT - 88} fill="url(#microRegDots)" />

        {/* Architectural registration rules */}
        <line x1={64} y1={132} x2={WIDTH - 64} y2={132} stroke={PALETTE.keyline} strokeWidth={1.1} opacity={0.7} />
        <line x1={64} y1={HEIGHT - 122} x2={WIDTH - 64} y2={HEIGHT - 122} stroke={PALETTE.keyline} strokeWidth={1.1} opacity={0.7} />
        <path
          d={`M 54 132 H 74 M 64 122 V 142 M ${WIDTH - 74} 132 H ${WIDTH - 54} M ${WIDTH - 64} 122 V 142`}
          stroke={PALETTE.inkMuted}
          strokeWidth={1.2}
          opacity={0.45}
        />

        {isStudio && (
          <>
            {/* Subtle vertical sunlit architectural wall pilasters behind presenter cutout */}
            <rect x={44} y={132} width={190} height={HEIGHT - 254} fill={PALETTE.studioDeep} opacity={0.22} />
            <rect x={WIDTH - 234} y={132} width={190} height={HEIGHT - 254} fill={PALETTE.studioDeep} opacity={0.22} />
          </>
        )}

        <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill={PALETTE.ink} filter="url(#tactilePaperFilter)" />
      </svg>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 90,
          textAlign: 'center',
          fontFamily: FONT_MONO,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: 5.2,
          color: PALETTE.inkMuted,
          opacity: 0.48,
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        {watermarkLabel}
      </div>
    </AbsoluteFill>
  );
};
