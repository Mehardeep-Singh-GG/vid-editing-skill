import React from 'react';
import {Composition} from 'remotion';
import {FPS, HEIGHT, WIDTH} from './designSystem';
import {MainReel} from './MainReel';
import {TIMELINE} from './timelineBridge';

export const Root: React.FC = () => {
  const total = TIMELINE.totalFrames || 1974;
  return (
    <>
      <Composition
        id="MainReel"
        component={MainReel}
        durationInFrames={total}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
    </>
  );
};
