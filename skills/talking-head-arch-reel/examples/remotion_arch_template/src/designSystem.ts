import {spring} from 'remotion';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadAlegreyaSC} from '@remotion/google-fonts/AlegreyaSC';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadSpaceGrotesk} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

export const WIDTH = 1080;
export const HEIGHT = 1920;
export const FPS = 30;

// Vertical Reels Safe Zones (top 110px & bottom 270px kept clear of platform UI)
export const SAFE_X = 64;
export const SAFE_RIGHT = WIDTH - SAFE_X;
export const SAFE_W = WIDTH - SAFE_X * 2;
export const SAFE_TOP = 116;
export const SUB_Y = 1480;
export const SAFE_BOTTOM = 1650;

/**
 * STRICT MATTE & 3D ARCHITECTURAL PALETTE (THRILL EDITION v3) — ZERO CSS GRADIENTS, ZERO CSS GLOWS
 * High-contrast editorial pairing:
 *   Warm Editorial Sandstone (#EFE8DC) & Pearl Ivory (#FAF7F2)
 *   vs Deep Peacock Teal (#124856 / #227C90), Deep Espresso Ink (#171310),
 *   Burnished Champagne Gold (#F4C86A / #E3AE48), Terracotta (#C94A38), Velvet Obsidian (#070508).
 */
export const PALETTE = {
  obsidian: '#070508',
  bg: '#0E0D11',
  surface: '#16151B',
  grid: '#26262B',
  gridSoft: '#34343D',
  ivory: '#FAF7F2',
  sandstone: '#EFE8DC',
  sandstoneDeep: '#E2D6C3',
  travertine: '#EAE2D3',
  fg: '#FAF7F2',
  espresso: '#171310',
  muted: '#9C9CA8',
  gold: '#E3AE48',
  goldBright: '#F4C86A',
  goldAmber: '#C88728',
  goldMid: '#C69F57',
  goldDark: '#8C6B2D',
  goldDeep: '#5F490A',
  terracotta: '#C94A38',
  peacock: '#124856',
  peacockBright: '#227C90',
  peacockDeep: '#0B2E38',
  slateBlue: '#227C90',
  slateDark: '#124856',
  slateDeep: '#0B2E38',
} as const;

// Load Google Fonts cleanly once
export const {fontFamily: FONT_MONUMENT} = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
export const {fontFamily: FONT_SERIF} = loadAlegreyaSC('normal', {weights: ['700'], subsets: ['latin']});
export const {fontFamily: FONT_SANS} = loadInter('normal', {weights: ['700', '900'], subsets: ['latin']});
export const {fontFamily: FONT_NUM} = loadSpaceGrotesk('normal', {weights: ['700'], subsets: ['latin']});
export const {fontFamily: FONT_MONO} = loadMono('normal', {weights: ['700'], subsets: ['latin']});

// Mandatory Anti-Slop Spring Curves (never linear!)
export const snappySpring = (frame: number, fps: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {mass: 0.5, stiffness: 120, damping: 14},
  });

export const bounceSpring = (frame: number, fps: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {mass: 0.5, stiffness: 100, damping: 12},
  });

export const smoothSpring = (frame: number, fps: number, delay = 0) =>
  spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: {mass: 0.9, stiffness: 70, damping: 18},
  });

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOutCubic = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
