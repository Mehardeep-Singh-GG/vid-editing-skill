import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {
  FONT_MONO,
  FONT_MONUMENT,
  FONT_SERIF_ITALIC,
  FONT_UI,
  PALETTE,
  SAFE_TOP,
  WIDTH,
  tactileSpring,
} from './designSystem';

export interface HeadlinePart {
  text: string;
  italicSerif?: boolean;
  color?: string;
}

export const EditorialHeaderTriad: React.FC<{
  eyebrow: string;
  dotColor?: string;
  headline: HeadlinePart[];
  subPill?: string;
  topY?: number;
  startFrame?: number;
}> = ({
  eyebrow,
  dotColor = PALETTE.sapphire,
  headline,
  subPill,
  topY = SAFE_TOP + 34,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s1 = tactileSpring(frame, fps, startFrame);
  const s2 = tactileSpring(frame, fps, startFrame + 3);
  const s3 = tactileSpring(frame, fps, startFrame + 7);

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
      <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, opacity: s1, transform: `translateY(${(1 - s1) * 14}px)`}}>
        <span style={{width: 10, height: 10, borderRadius: 999, backgroundColor: dotColor}} />
        <span style={{fontFamily: FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: 3.2, color: PALETTE.inkMuted, textTransform: 'uppercase'}}>
          {eyebrow}
        </span>
      </div>

      <div style={{marginTop: 10, fontSize: 62, lineHeight: 1.05, color: PALETTE.ink, opacity: s2, transform: `translateY(${(1 - s2) * 18}px)`}}>
        {headline.map((h, i) => (
          <span
            key={i}
            style={{
              fontFamily: h.italicSerif ? FONT_SERIF_ITALIC : FONT_UI,
              fontWeight: h.italicSerif ? 700 : 800,
              fontStyle: h.italicSerif ? 'italic' : 'normal',
              color: h.color ?? PALETTE.ink,
              letterSpacing: h.italicSerif ? -0.6 : -1.8,
            }}
          >
            {h.text}
          </span>
        ))}
      </div>

      {subPill && (
        <div
          style={{
            marginTop: 14,
            padding: '10px 38px',
            borderRadius: 14,
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${PALETTE.keyline}`,
            borderBottom: `4px solid ${PALETTE.paperEdge}`,
            fontFamily: FONT_UI,
            fontSize: 25,
            fontWeight: 700,
            color: PALETTE.ink,
            opacity: s3,
            transform: `scale(${0.92 + 0.08 * s3})`,
          }}
        >
          {subPill}
        </div>
      )}
    </div>
  );
};

export const BehindMonumentText: React.FC<{
  lines: string[];
  color?: string;
  topY?: number;
  fontSize?: number;
  startFrame?: number;
}> = ({lines, color = PALETTE.sapphire, topY = 230, fontSize = 235, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = tactileSpring(frame, fps, startFrame);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: topY,
        textAlign: 'center',
        fontFamily: FONT_MONUMENT,
        fontSize,
        lineHeight: 0.86,
        letterSpacing: -3,
        color,
        opacity: 0.92 * s,
        transform: `translateY(${(1 - s) * 28}px) scale(${0.94 + 0.06 * s})`,
        pointerEvents: 'none',
      }}
    >
      {lines.map((ln, idx) => (
        <div key={idx}>{ln}</div>
      ))}
    </div>
  );
};

export const FrostedKineticPill: React.FC<{
  leadText: string;
  accentText?: string;
  accentColor?: string;
  topY?: number;
  startFrame?: number;
}> = ({leadText, accentText, accentColor = '#66ACFF', topY = 1235, startFrame = 0}) => {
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
        minWidth: 420,
        maxWidth: 840,
        padding: '18px 38px 22px',
        borderRadius: 24,
        backgroundColor: PALETTE.frostedBg,
        border: `1.5px solid ${PALETTE.frostedBorder}`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        zIndex: 42,
      }}
    >
      <div style={{fontFamily: FONT_UI, fontSize: 30, fontWeight: 700, color: '#FFFFFF', letterSpacing: -0.5}}>
        {leadText}
      </div>
      {accentText && (
        <div
          style={{
            marginTop: 2,
            fontFamily: FONT_SERIF_ITALIC,
            fontStyle: 'italic',
            fontWeight: 800,
            fontSize: 54,
            lineHeight: 1.05,
            color: accentColor,
          }}
        >
          {accentText}
        </div>
      )}
    </div>
  );
};

export const SearchTypeBar: React.FC<{
  query: string;
  topY?: number;
  startFrame?: number;
  charsPerSecond?: number;
}> = ({query, topY = 740, startFrame = 0, charsPerSecond = 26}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = tactileSpring(frame, fps, startFrame);
  const lf = Math.max(0, frame - startFrame - 4);
  const vis = Math.min(query.length, Math.floor((lf / fps) * charsPerSecond));
  const typed = query.slice(0, vis);
  const caret = Math.floor(frame / 9) % 2 === 0 || vis < query.length;
  const width = 824;

  return (
    <div
      style={{
        position: 'absolute',
        left: (WIDTH - width) / 2,
        top: topY,
        width,
        opacity: s,
        transform: `scale(${0.92 + 0.08 * s})`,
        borderRadius: 28,
        backgroundColor: '#F3F2EE',
        border: `1.5px solid ${PALETTE.keyline}`,
        borderBottom: `6px solid ${PALETTE.paperEdge}`,
        padding: '15px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        zIndex: 30,
      }}
    >
      <div style={{display: 'flex', gap: 7, paddingLeft: 4}}>
        {['#D1CEC6', '#C5C2BA', '#B9B5AD'].map((c, i) => (
          <span key={i} style={{width: 11, height: 11, borderRadius: 999, backgroundColor: c}} />
        ))}
      </div>
      <div
        style={{
          flex: 1,
          height: 74,
          borderRadius: 18,
          backgroundColor: '#FFFFFF',
          border: `1.5px solid ${PALETTE.keyline}`,
          padding: '0 22px',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}
      >
        <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={PALETTE.ink} strokeWidth={2.3}>
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        <div style={{fontFamily: FONT_UI, fontSize: 32, fontWeight: 700, color: PALETTE.ink, display: 'flex', alignItems: 'center'}}>
          <span>{typed}</span>
          {caret && <span style={{width: 3, height: 34, marginLeft: 3, backgroundColor: PALETTE.sapphire}} />}
        </div>
      </div>
    </div>
  );
};

export interface PortalRow {
  label: string;
  tag?: string;
  highlight?: boolean;
  cta?: string;
}

export const BrowserPortalCard: React.FC<{
  url: string;
  bannerTitle?: string;
  bannerSub?: string;
  rows: PortalRow[];
  topY: number;
  width?: number;
  accentColor?: string;
  startFrame?: number;
  highlightDelay?: number;
  chipBar?: string[];
}> = ({
  url,
  bannerTitle,
  bannerSub,
  rows,
  topY,
  width = 836,
  accentColor = PALETTE.sapphire,
  startFrame = 0,
  highlightDelay = 12,
  chipBar,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = tactileSpring(frame, fps, startFrame);
  const sHi = tactileSpring(frame, fps, startFrame + highlightDelay);

  return (
    <div
      style={{
        position: 'absolute',
        left: (WIDTH - width) / 2,
        top: topY,
        width,
        opacity: s,
        transform: `translateY(${(1 - s) * 26}px) scale(${0.94 + 0.06 * s})`,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        border: `1.5px solid ${PALETTE.keyline}`,
        borderBottom: `6px solid ${PALETTE.paperEdge}`,
        overflow: 'hidden',
        zIndex: 30,
      }}
    >
      <div style={{height: 58, backgroundColor: '#F3F2EE', borderBottom: `1.5px solid ${PALETTE.keyline}`, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{display: 'flex', gap: 7}}>
          {['#CFCBC2', '#C5C1B8', '#BBB7AE'].map((c, i) => (
            <span key={i} style={{width: 10, height: 10, borderRadius: 999, backgroundColor: c}} />
          ))}
        </div>
        <div style={{flex: 1, height: 38, borderRadius: 999, backgroundColor: '#FFFFFF', border: `1px solid ${PALETTE.keyline}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, fontFamily: FONT_UI, fontSize: 19, fontWeight: 700, color: PALETTE.ink}}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke={PALETTE.ink} strokeWidth={2.4}>
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          <span>{url}</span>
        </div>
      </div>

      {bannerTitle && (
        <div style={{backgroundColor: accentColor, padding: '20px 26px', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div>
            {bannerSub && <div style={{fontFamily: FONT_MONO, fontSize: 14, letterSpacing: 2.2, opacity: 0.88}}>{bannerSub}</div>}
            <div style={{fontFamily: FONT_UI, fontSize: 28, fontWeight: 800, marginTop: 3}}>{bannerTitle}</div>
          </div>
          <div style={{padding: '8px 14px', borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.18)', fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700}}>
            GOV.IN
          </div>
        </div>
      )}

      {chipBar && chipBar.length > 0 && (
        <div style={{padding: '14px 20px 4px', display: 'flex', flexWrap: 'wrap', gap: 8}}>
          {chipBar.map((ch, idx) => (
            <span key={idx} style={{padding: '6px 14px', borderRadius: 8, backgroundColor: PALETTE.sapphireSoft, fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: accentColor}}>
              {ch}
            </span>
          ))}
        </div>
      )}

      <div style={{padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 11}}>
        {rows.map((r, i) => {
          const isHi = Boolean(r.highlight);
          const mix = isHi ? sHi : 0;
          return (
            <div
              key={i}
              style={{
                padding: isHi ? '16px 18px' : '13px 16px',
                borderRadius: 14,
                backgroundColor: mix > 0.2 ? '#F5F8FF' : '#FAF9F6',
                border: mix > 0.2 ? `2.2px solid ${accentColor}` : `1.5px dashed ${PALETTE.keyline}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transform: isHi ? `scale(${1 + 0.02 * mix})` : 'scale(1)',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <span style={{width: 32, height: 32, borderRadius: 8, backgroundColor: mix > 0.2 ? accentColor : PALETTE.paperWarm, color: mix > 0.2 ? '#FFFFFF' : PALETTE.inkMuted, fontFamily: FONT_MONO, fontSize: 14, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <div style={{fontFamily: FONT_UI, fontSize: 22, fontWeight: 700, color: PALETTE.ink}}>{r.label}</div>
                  {r.tag && <div style={{fontFamily: FONT_MONO, fontSize: 13, color: PALETTE.inkMuted, marginTop: 2}}>{r.tag}</div>}
                </div>
              </div>
              {r.cta && (
                <div style={{padding: '8px 18px', borderRadius: 9, backgroundColor: accentColor, color: '#FFFFFF', fontFamily: FONT_UI, fontSize: 18, fontWeight: 700}}>
                  {r.cta}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const UpiFeePopupCard: React.FC<{
  topY: number;
  startFrame?: number;
}> = ({topY, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = tactileSpring(frame, fps, startFrame);
  const sPaid = tactileSpring(frame, fps, startFrame + 18);
  const width = 760;

  return (
    <div
      style={{
        position: 'absolute',
        left: (WIDTH - width) / 2,
        top: topY,
        width,
        opacity: s,
        transform: `translateY(${(1 - s) * 24}px) scale(${0.92 + 0.08 * s})`,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        border: `2px solid ${sPaid > 0.5 ? PALETTE.emerald : PALETTE.keyline}`,
        borderBottom: `6px solid ${sPaid > 0.5 ? '#B6DFD1' : PALETTE.paperEdge}`,
        padding: '22px 28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 34,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: 16,
            backgroundColor: sPaid > 0.5 ? PALETTE.emerald : PALETTE.sapphire,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONT_UI,
            fontSize: 28,
            fontWeight: 800,
          }}
        >
          {sPaid > 0.5 ? '✓' : '₹'}
        </div>
        <div>
          <div style={{fontFamily: FONT_MONO, fontSize: 16, letterSpacing: 2, color: PALETTE.inkMuted}}>
            CERSAI PUBLIC SEARCH FEE  ·  UPI
          </div>
          <div style={{fontFamily: FONT_UI, fontSize: 34, fontWeight: 800, color: PALETTE.ink}}>
            ₹10 + GST = <span style={{color: PALETTE.emerald}}>₹11.80</span>
          </div>
        </div>
      </div>
      <div
        style={{
          padding: '10px 20px',
          borderRadius: 12,
          backgroundColor: sPaid > 0.5 ? PALETTE.emeraldBg : PALETTE.sapphireSoft,
          color: sPaid > 0.5 ? PALETTE.emerald : PALETTE.sapphire,
          fontFamily: FONT_MONO,
          fontSize: 17,
          fontWeight: 700,
        }}
      >
        {sPaid > 0.5 ? 'LOAN REPORT READY' : 'PAY VIA UPI'}
      </div>
    </div>
  );
};

export const VerificationChecklistCard: React.FC<{
  items: Array<{code: string; title: string; tags: string[]; checkDelay: number}>;
  topY: number;
  startFrame?: number;
}> = ({items, topY, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const width = 836;

  return (
    <div style={{position: 'absolute', left: (WIDTH - width) / 2, top: topY, width, display: 'flex', flexDirection: 'column', gap: 15, zIndex: 30}}>
      {items.map((item, idx) => {
        const sIn = tactileSpring(frame, fps, startFrame + idx * 4);
        const chk = tactileSpring(frame, fps, startFrame + item.checkDelay);
        return (
          <div
            key={idx}
            style={{
              opacity: sIn,
              transform: `translateY(${(1 - sIn) * 18}px)`,
              padding: '20px 24px',
              borderRadius: 20,
              backgroundColor: '#FFFFFF',
              border: `2px solid ${chk > 0.4 ? PALETTE.emerald : PALETTE.keyline}`,
              borderBottom: `5px solid ${chk > 0.4 ? '#B6DFD1' : PALETTE.paperEdge}`,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div style={{width: 46, height: 46, borderRadius: 999, backgroundColor: chk > 0.4 ? PALETTE.emerald : '#FFFFFF', border: `2px solid ${chk > 0.4 ? PALETTE.emerald : PALETTE.keyline}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              {chk > 0.4 && <span style={{color: '#FFFFFF', fontSize: 22, fontWeight: 800}}>✓</span>}
            </div>
            <div style={{flex: 1}}>
              <div style={{display: 'flex', alignItems: 'baseline', gap: 10}}>
                <span style={{fontFamily: FONT_MONO, fontSize: 17, fontWeight: 700, color: PALETTE.inkMuted}}>{item.code}</span>
                <span style={{fontFamily: FONT_UI, fontSize: 29, fontWeight: 800, color: PALETTE.ink}}>{item.title}</span>
              </div>
              <div style={{marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 8}}>
                {item.tags.map((t, ti) => (
                  <span key={ti} style={{padding: '4px 12px', borderRadius: 8, backgroundColor: PALETTE.sapphireSoft, fontFamily: FONT_MONO, fontSize: 16, fontWeight: 700, color: PALETTE.sapphire}}>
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

export const DecisionMatrixCard: React.FC<{topY?: number; startFrame?: number}> = ({topY = 440, startFrame = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sWrap = tactileSpring(frame, fps, startFrame);
  const s1 = tactileSpring(frame, fps, startFrame + 8);
  const s2 = tactileSpring(frame, fps, startFrame + 16);
  const sCta = tactileSpring(frame, fps, startFrame + 24);
  const width = 836;

  return (
    <div
      style={{
        position: 'absolute',
        left: (WIDTH - width) / 2,
        top: topY,
        width,
        opacity: sWrap,
        transform: `scale(${0.94 + 0.06 * sWrap})`,
        borderRadius: 28,
        backgroundColor: '#FFFFFF',
        border: `1.5px solid ${PALETTE.keyline}`,
        borderBottom: `6px solid ${PALETTE.paperEdge}`,
        padding: 26,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        zIndex: 32,
      }}
    >
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
        <div style={{padding: '20px 18px', borderRadius: 18, backgroundColor: PALETTE.emeraldBg, border: `2px solid ${PALETTE.emerald}`, display: 'flex', alignItems: 'center', gap: 12}}>
          <span style={{width: 34, height: 34, borderRadius: 999, backgroundColor: PALETTE.emerald, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800}}>✓</span>
          <span style={{fontFamily: FONT_UI, fontSize: 25, fontWeight: 800, color: PALETTE.ink}}>online clean</span>
        </div>
        <div style={{padding: '20px 18px', borderRadius: 18, backgroundColor: PALETTE.crimsonBg, border: `2px solid ${PALETTE.crimson}`, display: 'flex', alignItems: 'center', gap: 12}}>
          <span style={{width: 34, height: 34, borderRadius: 999, backgroundColor: PALETTE.crimson, color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800}}>≠</span>
          <span style={{fontFamily: FONT_UI, fontSize: 25, fontWeight: 800, color: PALETTE.ink}}>100% safe</span>
        </div>
      </div>

      <div style={{opacity: s1, transform: `translateY(${(1 - s1) * 14}px)`, padding: '22px 24px', borderRadius: 18, backgroundColor: '#FAF9F6', border: `1.5px solid ${PALETTE.keyline}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div>
          <div style={{fontFamily: FONT_MONO, fontSize: 16, letterSpacing: 2, color: PALETTE.inkMuted}}>BEFORE REGISTRY</div>
          <div style={{fontFamily: FONT_UI, fontSize: 34, fontWeight: 800, color: PALETTE.ink}}>Property Lawyer</div>
        </div>
        <div style={{padding: '10px 18px', borderRadius: 12, backgroundColor: PALETTE.sapphireSoft, fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: PALETTE.sapphire}}>
          TITLE CHECK
        </div>
      </div>

      <div style={{opacity: s2, transform: `translateY(${(1 - s2) * 14}px)`, padding: '22px 24px', borderRadius: 18, backgroundColor: PALETTE.sapphireSoft, border: `2px solid ${PALETTE.sapphire}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div>
          <div style={{fontFamily: FONT_MONO, fontSize: 16, letterSpacing: 2, color: PALETTE.sapphire}}>FULL VERIFICATION</div>
          <div style={{fontFamily: FONT_UI, fontSize: 34, fontWeight: 800, color: PALETTE.sapphire}}>Chain + Title Search</div>
        </div>
        <div style={{padding: '10px 18px', borderRadius: 12, backgroundColor: '#FFFFFF', border: `1.5px solid ${PALETTE.keyline}`, fontFamily: FONT_MONO, fontSize: 18, fontWeight: 700, color: PALETTE.emerald}}>
          VERIFIED
        </div>
      </div>

      <div style={{opacity: sCta, padding: '20px 0', borderRadius: 18, backgroundColor: PALETTE.ink, color: '#FFFFFF', textAlign: 'center', fontFamily: FONT_UI, fontSize: 30, fontWeight: 800}}>
        COMMENT "LINKS" BELOW
      </div>
    </div>
  );
};
