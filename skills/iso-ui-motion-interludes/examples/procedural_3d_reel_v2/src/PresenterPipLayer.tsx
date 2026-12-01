import React from 'react';
import {OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {PALETTE, WIDTH, pipMorphSpring} from './designSystem';

export type PipState = 'full' | 'pip' | 'hidden';

/**
 * Framed square studio-backed PIP window (`476x476`, 14px crisp white mat border + warm paper bevel)
 * that smoothly springs in from full-screen or below-frame during Iso-UI Interlude scenes.
 * Pair cleanly with `composite_final.py` alpha zeroing so the full-screen cutout never ghosts behind the PIP box!
 */
export const PresenterPipWindow: React.FC<{
  videoFile: string;
  mode: PipState;
  prevMode?: PipState;
  transitionStartFrame?: number;
  pipBottomY?: number;
  pipSize?: number;
  startFromFrame?: number;
}> = ({
  videoFile,
  mode,
  prevMode = mode,
  transitionStartFrame = 0,
  pipBottomY = 1730,
  pipSize = 468,
  startFromFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = prevMode === mode ? 1 : pipMorphSpring(frame, fps, transitionStartFrame);

  const rect = (m: PipState) => {
    if (m === 'full') return {x: 0, y: 0, w: WIDTH, h: 1920, r: 0, border: 0, op: 1};
    if (m === 'pip') {
      return {
        x: (WIDTH - pipSize) / 2,
        y: pipBottomY - pipSize,
        w: pipSize,
        h: pipSize,
        r: 34,
        border: 14,
        op: 1,
      };
    }
    return {
      x: (WIDTH - pipSize * 0.72) / 2,
      y: pipBottomY + 120,
      w: pipSize * 0.72,
      h: pipSize * 0.72,
      r: 34,
      border: 14,
      op: 0,
    };
  };

  const a = rect(prevMode);
  const b = rect(mode);
  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  const w = a.w + (b.w - a.w) * t;
  const h = a.h + (b.h - a.h) * t;
  const r = a.r + (b.r - a.r) * t;
  const border = a.border + (b.border - a.border) * t;
  const op = a.op + (b.op - a.op) * t;

  if (op <= 0.02) return null;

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
        borderBottom: border > 2 ? `7px solid ${PALETTE.paperEdge}` : 'none',
        outline: border > 2 ? `1.5px solid ${PALETTE.keyline}` : 'none',
        overflow: 'hidden',
        zIndex: 28,
      }}
    >
      <div style={{width: '100%', height: '100%', borderRadius: Math.max(0, r - border * 0.55), overflow: 'hidden', position: 'relative'}}>
        <OffthreadVideo
          src={staticFile(videoFile)}
          startFrom={startFromFrame}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: '50% 22%',
            transform: mode === 'pip' || b.w < 700 ? 'scale(1.18)' : 'scale(1.0)',
          }}
        />
      </div>
    </div>
  );
};
