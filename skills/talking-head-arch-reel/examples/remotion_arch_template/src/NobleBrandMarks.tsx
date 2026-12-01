import React from 'react';
import {useVideoConfig} from 'remotion';
import {
  FONT_MONO,
  FONT_MONUMENT,
  FONT_NUM,
  FONT_SANS,
  PALETTE,
  bounceSpring,
  snappySpring,
} from './designSystem';

interface SpringRevealProps {
  localFrame: number;
  delayFrames: number;
  bounce?: boolean;
  fromY?: number;
  fromX?: number;
  fromScale?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const SpringReveal: React.FC<SpringRevealProps> = ({
  localFrame,
  delayFrames,
  bounce = false,
  fromY = 34,
  fromX = 0,
  fromScale = 0.92,
  style,
  children,
}) => {
  const {fps} = useVideoConfig();
  if (localFrame < delayFrames) {
    return <div style={{opacity: 0, pointerEvents: 'none', ...style}}>{children}</div>;
  }
  const s = bounce ? bounceSpring(localFrame, fps, delayFrames) : snappySpring(localFrame, fps, delayFrames);
  const ty = (1 - s) * fromY;
  const tx = (1 - s) * fromX;
  const sc = fromScale + (1 - fromScale) * s;
  return (
    <div
      style={{
        opacity: Math.min(1, s * 1.9),
        transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(3)})`,
        transformOrigin: 'center center',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Pure SVG Hollow Outlined Text — avoids CSS -webkit-text-stroke crossbar artifacts completely.
 */
export const HollowSvgText: React.FC<{
  text: string;
  fontFamily?: string;
  fontSize: number;
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  letterSpacing?: number;
  width?: number;
  height?: number;
  align?: 'start' | 'middle' | 'end';
  style?: React.CSSProperties;
}> = ({
  text,
  fontFamily = FONT_MONUMENT,
  fontSize,
  strokeColor = PALETTE.fg,
  fillColor = 'none',
  strokeWidth = 2.6,
  letterSpacing = 2,
  width = 960,
  height,
  align = 'middle',
  style,
}) => {
  const h = height ?? Math.ceil(fontSize * 1.18);
  const x = align === 'start' ? 8 : align === 'end' ? width - 8 : width / 2;
  const y = fontSize * 0.92;
  return (
    <svg
      width={width}
      height={h}
      viewBox={`0 0 ${width} ${h}`}
      style={{overflow: 'visible', display: 'block', ...style}}
    >
      <text
        x={x}
        y={y}
        textAnchor={align}
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        paintOrder="stroke fill"
        style={{
          fontFamily,
          fontSize,
          letterSpacing,
          textTransform: 'uppercase',
        }}
      >
        {text}
      </text>
    </svg>
  );
};

/**
 * Tactile Editorial Paper Stipple Pattern (zero CSS gradient slop — authentic Ref 01/03 paper tooth)
 */
export const EditorialPaperGrain: React.FC<{
  width: number;
  height: number;
  dotColor?: string;
  lineColor?: string;
  opacity?: number;
  id?: string;
}> = ({
  width,
  height,
  dotColor = '#C9BFA9',
  lineColor = 'rgba(18, 72, 86, 0.08)',
  opacity = 0.72,
  id = 'nm-paper-grain',
}) => (
  <svg width={width} height={height} style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity}}>
    <defs>
      <pattern id={id} width={28} height={28} patternUnits="userSpaceOnUse">
        <circle cx={4} cy={6} r={0.95} fill={dotColor} />
        <circle cx={19} cy={14} r={0.75} fill={dotColor} />
        <circle cx={11} cy={24} r={0.85} fill={dotColor} />
        <line x1={0} y1={0} x2={28} y2={0} stroke={lineColor} strokeWidth={0.5} />
      </pattern>
    </defs>
    <rect width={width} height={height} fill={`url(#${id})`} />
  </svg>
);

/**
 * Multi-Facet Metallic Champagne-Gold 5-Petal Noble Magnollia Lotus Emblem
 * Modeled faithfully on 08_fb_kf_17 lockup with directional sunlit matte facets (zero CSS glow).
 */
export const MagnoliaLotusEmblem: React.FC<{
  size?: number;
  progress?: number;
  style?: React.CSSProperties;
}> = ({size = 120, progress = 1, style}) => {
  const p = Math.max(0, Math.min(1, progress));
  const petalSpread = 0.85 + 0.15 * p;
  return (
    <svg
      width={size}
      height={size * 0.72}
      viewBox="0 0 200 144"
      style={{display: 'block', ...style}}
    >
      {/* Center upright sculpted lotus crown petal (left bright gold facet / right warm amber facet) */}
      <g transform={`translate(100, 128) scale(${0.6 + 0.4 * p}) translate(-100, -128)`}>
        <path
          d="M100 10 C82 40 78 76 100 124 L100 10 Z"
          fill={PALETTE.goldBright}
        />
        <path
          d="M100 10 L100 124 C122 76 118 40 100 10 Z"
          fill={PALETTE.gold}
        />
        <path
          d="M100 10 C82 40 78 76 100 124 C122 76 118 40 100 10 Z"
          fill="none"
          stroke={PALETTE.obsidian}
          strokeWidth={1.8}
        />
        <path
          d="M100 34 C91 56 90 82 100 112 C110 82 109 56 100 34 Z"
          fill={PALETTE.obsidian}
        />
        <path
          d="M100 48 C96 66 96 86 100 104 C104 86 104 66 100 48 Z"
          fill={PALETTE.goldBright}
        />
      </g>

      {/* Inner left & right petals */}
      <g transform={`translate(100, 128) rotate(${-22 * petalSpread}) translate(-100, -128)`}>
        <path
          d="M96 126 C72 98 62 56 76 24 C95 44 102 82 96 126 Z"
          fill={PALETTE.goldBright}
          stroke={PALETTE.obsidian}
          strokeWidth={1.8}
        />
        <path
          d="M93 114 C80 92 75 64 81 44 C91 60 95 86 93 114 Z"
          fill={PALETTE.obsidian}
        />
      </g>
      <g transform={`translate(100, 128) rotate(${22 * petalSpread}) translate(-100, -128)`}>
        <path
          d="M104 126 C128 98 138 56 124 24 C105 44 98 82 104 126 Z"
          fill={PALETTE.goldAmber}
          stroke={PALETTE.obsidian}
          strokeWidth={1.8}
        />
        <path
          d="M107 114 C120 92 125 64 119 44 C109 60 105 86 107 114 Z"
          fill={PALETTE.obsidian}
        />
      </g>

      {/* Outer sweeping horizontal wings */}
      <g transform={`translate(100, 128) rotate(${-50 * petalSpread}) translate(-100, -128)`}>
        <path
          d="M94 128 C60 112 36 80 38 42 C68 50 88 84 94 128 Z"
          fill={PALETTE.gold}
          stroke={PALETTE.obsidian}
          strokeWidth={1.8}
        />
      </g>
      <g transform={`translate(100, 128) rotate(${50 * petalSpread}) translate(-100, -128)`}>
        <path
          d="M106 128 C140 112 164 80 162 42 C132 50 112 84 106 128 Z"
          fill={PALETTE.goldDark}
          stroke={PALETTE.obsidian}
          strokeWidth={1.8}
        />
      </g>
    </svg>
  );
};

/**
 * Curved orbital arc typography (IG Reel 3 "SITE VISIT" aesthetic)
 */
export const CurvedArcText: React.FC<{
  text: string;
  radius?: number;
  size?: number;
  rotationDeg?: number;
  color?: string;
  fontSize?: number;
  letterSpacing?: number;
  id?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  radius = 230,
  size = 560,
  rotationDeg = 0,
  color = PALETTE.gold,
  fontSize = 24,
  letterSpacing = 7,
  id = 'nm-orbital-arc',
  style,
}) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = radius;
  // Upper semicircle arc from left to right
  const d = `M ${cx - r},${cy} A ${r},${r} 0 1,1 ${cx + r},${cy}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        transform: `rotate(${rotationDeg.toFixed(2)}deg)`,
        overflow: 'visible',
        ...style,
      }}
    >
      <defs>
        <path id={id} d={d} />
      </defs>
      <circle
        cx={cx}
        cy={cy}
        r={r + 18}
        fill="none"
        stroke={PALETTE.gridSoft}
        strokeWidth={1.2}
        strokeDasharray="6 10"
      />
      <text
        fill={color}
        style={{
          fontFamily: FONT_MONO,
          fontSize,
          fontWeight: 700,
          letterSpacing,
          textTransform: 'uppercase',
        }}
      >
        <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
          {text}
        </textPath>
      </text>
    </svg>
  );
};

/**
 * 3D Floor-Plane Perspective Typography (IG Reel 2 "4" & Reel 3 "CLIENT" ground projection)
 */
export const FloorPerspectiveText: React.FC<{
  text: string;
  sub?: string;
  color?: string;
  subColor?: string;
  fontSize?: number;
  skewDeg?: number;
  rotateXDeg?: number;
  scrim?: boolean;
  scrimBg?: string;
  style?: React.CSSProperties;
}> = ({
  text,
  sub,
  color = PALETTE.gold,
  subColor = PALETTE.fg,
  fontSize = 112,
  skewDeg = -14,
  rotateXDeg = 58,
  scrim = false,
  scrimBg = 'rgba(13, 13, 14, 0.88)',
  style,
}) => (
  <div
    style={{
      perspective: 750,
      transformStyle: 'preserve-3d',
      pointerEvents: 'none',
      ...style,
    }}
  >
    <div
      style={{
        transform: `rotateX(${rotateXDeg}deg) skewX(${skewDeg}deg)`,
        transformOrigin: 'center bottom',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div
        style={
          scrim
            ? {
                backgroundColor: scrimBg,
                borderTop: `2.5px solid ${PALETTE.gold}`,
                borderBottom: `2.5px solid ${PALETTE.gold}`,
                padding: '14px 36px 12px',
              }
            : undefined
        }
      >
        <div
          style={{
            fontFamily: FONT_MONUMENT,
            fontSize,
            lineHeight: 0.88,
            letterSpacing: 3,
            color,
            textTransform: 'uppercase',
          }}
        >
          {text}
        </div>
        {sub && (
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              letterSpacing: 4,
              color: subColor,
              marginTop: 6,
              textTransform: 'uppercase',
            }}
          >
            {sub}
          </div>
        )}
      </div>
    </div>
  </div>
);

/**
 * Matte Architectural Spec Card (#F5F6EE Ivory Paper or #121214 Obsidian)
 * Zero drop-shadow, crisp 1.5px border, 8px solid left accent bar, optional o─── leader stem.
 */
export const SpecCard: React.FC<{
  kicker?: string;
  title: string;
  sub?: string;
  badge?: string;
  theme?: 'ivory' | 'obsidian' | 'gold' | 'peacock' | 'espresso' | 'sandstone';
  width?: number;
  compact?: boolean;
  leaderDir?: 'left' | 'right' | 'none';
  leaderLen?: number;
  style?: React.CSSProperties;
}> = ({
  kicker,
  title,
  sub,
  badge,
  theme = 'obsidian',
  width = 390,
  compact = false,
  leaderDir = 'none',
  leaderLen = 68,
  style,
}) => {
  const isLight = theme === 'ivory' || theme === 'gold' || theme === 'sandstone';
  const bg =
    theme === 'ivory'
      ? PALETTE.ivory
      : theme === 'sandstone'
        ? PALETTE.sandstone
        : theme === 'gold'
          ? PALETTE.goldBright
          : theme === 'peacock'
            ? PALETTE.peacock
            : theme === 'espresso'
              ? PALETTE.espresso
              : PALETTE.obsidian;
  const ink = isLight ? PALETTE.espresso : PALETTE.ivory;
  const subInk =
    theme === 'ivory' || theme === 'sandstone'
      ? '#4A433B'
      : theme === 'gold'
        ? '#2C2109'
        : theme === 'peacock'
          ? '#D6EAEE'
          : PALETTE.muted;
  const borderCol =
    theme === 'ivory' || theme === 'sandstone'
      ? PALETTE.espresso
      : theme === 'gold'
        ? PALETTE.espresso
        : theme === 'peacock'
          ? PALETTE.goldBright
          : PALETTE.gold;
  const barCol =
    theme === 'gold'
      ? PALETTE.espresso
      : theme === 'peacock'
        ? PALETTE.goldBright
        : theme === 'sandstone'
          ? PALETTE.terracotta
          : PALETTE.gold;
  const kickerCol =
    theme === 'ivory' || theme === 'sandstone'
      ? PALETTE.peacock
      : theme === 'gold'
        ? PALETTE.espresso
        : PALETTE.goldBright;
  const badgeBg = isLight ? PALETTE.espresso : PALETTE.goldBright;
  const badgeInk = isLight ? PALETTE.goldBright : PALETTE.espresso;

  return (
    <div style={{position: 'relative', width, ...style}}>
      {leaderDir !== 'none' && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            ...(leaderDir === 'right' ? {left: width} : {right: width}),
            width: leaderLen,
            height: 2,
            backgroundColor: theme === 'peacock' ? PALETTE.goldBright : PALETTE.gold,
            transform: 'translateY(-50%)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -5,
              ...(leaderDir === 'right' ? {right: -6} : {left: -6}),
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: PALETTE.goldBright,
              border: `2px solid ${PALETTE.espresso}`,
            }}
          />
        </div>
      )}
      <div
        style={{
          backgroundColor: bg,
          border: `2px solid ${borderCol}`,
          borderLeft: `${compact ? 6 : 8}px solid ${barCol}`,
          padding: compact ? '10px 12px 10px 12px' : '14px 18px 14px 16px',
          position: 'relative',
        }}
      >
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6}}>
          {kicker && (
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: compact ? 10 : 13,
                fontWeight: 700,
                letterSpacing: compact ? 1.1 : 1.8,
                color: kickerCol,
                textTransform: 'uppercase',
              }}
            >
              {kicker}
            </span>
          )}
          {badge && (
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: compact ? 10 : 12,
                fontWeight: 700,
                letterSpacing: compact ? 0.8 : 1.2,
                backgroundColor: badgeBg,
                color: badgeInk,
                padding: compact ? '2px 6px' : '3px 8px',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {badge}
            </span>
          )}
        </div>
        <div
          style={{
            fontFamily: FONT_NUM,
            fontSize: compact ? 22 : 28,
            fontWeight: 700,
            letterSpacing: -0.6,
            lineHeight: 1.08,
            color: ink,
            marginTop: kicker || badge ? (compact ? 4 : 6) : 0,
          }}
        >
          {title}
        </div>
        {sub && (
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: compact ? 12.5 : 15,
              fontWeight: 700,
              color: subInk,
              marginTop: compact ? 3 : 4,
              lineHeight: 1.25,
            }}
          >
            {sub}
          </div>
        )}
      </div>
    </div>
  );
};
