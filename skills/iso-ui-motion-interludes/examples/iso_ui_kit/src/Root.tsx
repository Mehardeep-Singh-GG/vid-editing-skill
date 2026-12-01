import React from 'react';
import {Composition} from 'remotion';
import {InterludeShowcase} from './InterludeShowcase';
import {CANVAS_H, CANVAS_W, REEL_FPS} from './designTokens';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="IsoUiInterludeShowcase"
        component={InterludeShowcase}
        durationInFrames={360}
        fps={REEL_FPS}
        width={CANVAS_W}
        height={CANVAS_H}
        defaultProps={{transparentInterludeOnly: false}}
      />
      <Composition
        id="InterludeOverlayPass"
        component={InterludeShowcase}
        durationInFrames={360}
        fps={REEL_FPS}
        width={CANVAS_W}
        height={CANVAS_H}
        defaultProps={{transparentInterludeOnly: true}}
      />
    </>
  );
};
