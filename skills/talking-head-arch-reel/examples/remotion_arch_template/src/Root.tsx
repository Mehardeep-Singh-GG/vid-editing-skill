import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {FPS, HEIGHT, PALETTE, WIDTH} from './designSystem';
import {PassABehind} from './PassABehind';
import {PassBInterludes} from './PassBInterludes';
import {PassCFgHud} from './PassCFgHud';
import {TIMELINE} from './timelineBridge';

/**
 * PreviewComposite is strictly for stills.mjs QA inspection (layers Pass A -> Pass B -> Pass C over Obsidian).
 * Production rendering exports PassABehind, PassBInterludes, and PassCFgHud separately with RGBA alpha!
 */
export const PreviewComposite: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: PALETTE.obsidian}}>
    <PassABehind />
    <PassBInterludes />
    <PassCFgHud />
  </AbsoluteFill>
);

export const Root: React.FC = () => {
  const total = TIMELINE.totalFrames || TIMELINE.durationInFrames || 2556;
  return (
    <>
      <Composition
        id="PassABehind"
        component={PassABehind}
        durationInFrames={total}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="PassBInterludes"
        component={PassBInterludes}
        durationInFrames={total}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="PassCFgHud"
        component={PassCFgHud}
        durationInFrames={total}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="PreviewComposite"
        component={PreviewComposite}
        durationInFrames={total}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
