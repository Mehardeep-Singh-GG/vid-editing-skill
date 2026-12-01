import {spring} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadJakarta} from '@remotion/google-fonts/PlusJakartaSans';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadSpaceGrotesk} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

// 9:16 Vertical Safe Areas (clearing IG/Shorts top header & bottom caption chrome)
export const SAFE_X = 64;
export const SAFE_TOP = 128;
export const SUB_Y = 1495;
export const SAFE_BOTTOM = 1650;

export const {fontFamily: FONT_MONUMENT} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
export const {fontFamily: FONT_UI} = loadJakarta('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
export const {fontFamily: FONT_SERIF_ITALIC} = loadPlayfair('italic', {weights: ['700', '800'], subsets: ['latin']});
export const {fontFamily: FONT_DISPLAY} = loadSpaceGrotesk('normal', {weights: ['700'], subsets: ['latin']});
export const {fontFamily: FONT_MONO} = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']});

export const PALETTE = {
  paperBase: '#F5F3EE',
  paperWarm: '#EDE9DF',
  paperEdge: '#DCD7CB',
  studioSand: '#ECE6DA',
  studioDeep: '#DFD7C8',
  ink: '#17171B',
  inkMuted: '#5B5852',
  keyline: '#DEDAD0',
  sapphire: '#1452D6',
  sapphireBright: '#2C72FF',
  sapphireSoft: '#EAF1FF',
  emerald: '#0B8562',
  emeraldBg: '#E6F5F0',
  crimson: '#C93030',
  crimsonBg: '#FDECEC',
  gold: '#C68B2C',
  goldBright: '#E5AE4D',
  obsidian: '#0F1014',
  frostedBg: 'rgba(18, 19, 24, 0.82)',
  frostedBorder: 'rgba(255, 255, 255, 0.22)',
} as const;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);

export const steppedFrame = (frame: number, step = 2) => Math.floor(frame / step) * step;

export const tactileSpring = (frame: number, fps: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {mass: 0.55, stiffness: 135, damping: 16},
  });

export const pipMorphSpring = (frame: number, fps: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {mass: 0.72, stiffness: 105, damping: 18},
  });

export const smoothSpring = (frame: number, fps: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {mass: 0.85, stiffness: 78, damping: 17},
  });
