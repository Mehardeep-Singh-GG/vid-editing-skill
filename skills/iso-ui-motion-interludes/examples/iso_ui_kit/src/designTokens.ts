import {spring} from 'remotion';
import {loadFont as loadJakarta} from '@remotion/google-fonts/PlusJakartaSans';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadSpaceGrotesk} from '@remotion/google-fonts/SpaceGrotesk';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';

export const CANVAS_W = 1080;
export const CANVAS_H = 1920;
export const REEL_FPS = 30;

// Vertical Reels 9:16 safe bounds (preserving headroom for IG/Shorts UI)
export const SAFE_MARGIN_X = 64;
export const SAFE_TOP_Y = 148;
export const SAFE_BOTTOM_Y = 1660;

export const {fontFamily: FONT_UI} = loadJakarta('normal', {weights: ['500', '700', '800'], subsets: ['latin']});
export const {fontFamily: FONT_SERIF_ITALIC} = loadPlayfair('italic', {weights: ['700', '800'], subsets: ['latin']});
export const {fontFamily: FONT_SERIF_BOLD} = loadPlayfair('normal', {weights: ['700'], subsets: ['latin']});
export const {fontFamily: FONT_DISPLAY} = loadSpaceGrotesk('normal', {weights: ['700'], subsets: ['latin']});
export const {fontFamily: FONT_MONO} = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']});

export interface IsoThemeTokens {
  paperBase: string;
  paperWarm: string;
  paperEdge: string;
  ink: string;
  inkMuted: string;
  keyline: string;
  cobalt: string;
  cobaltSoft: string;
  emerald: string;
  emeraldBg: string;
  crimson: string;
  crimsonBg: string;
  gold: string;
  frostedBg: string;
  frostedBorder: string;
}

/**
 * Default tactile editorial theme matched & upgraded from DgIEwAjxB4c.
 * Swap semantic accent tokens cleanly per client brand (e.g., Peacock/Gold for real estate, Sage/Terracotta for botanical).
 */
export const PAPER_EDITORIAL_THEME: IsoThemeTokens = {
  paperBase: '#F6F4EF',
  paperWarm: '#EDE9DF',
  paperEdge: '#E2DED3',
  ink: '#17171A',
  inkMuted: '#5A5853',
  keyline: '#DEDAD0',
  cobalt: '#185BE0',
  cobaltSoft: '#EBF2FF',
  emerald: '#0C825F',
  emeraldBg: '#E7F5F0',
  crimson: '#C53030',
  crimsonBg: '#FDECEC',
  gold: '#C68B2C',
  frostedBg: 'rgba(18, 18, 22, 0.80)',
  frostedBorder: 'rgba(255, 255, 255, 0.20)',
};

export const SAGE_EDITORIAL_THEME: IsoThemeTokens = {
  ...PAPER_EDITORIAL_THEME,
  paperBase: '#F3EFE4',
  paperWarm: '#E7E0CF',
  cobalt: '#1B4D3E',
  cobaltSoft: '#E4EFEA',
  gold: '#C87D32',
};

export const NOBLE_SANDSTONE_THEME: IsoThemeTokens = {
  ...PAPER_EDITORIAL_THEME,
  paperBase: '#EFE8DC',
  paperWarm: '#E4DAC7',
  cobalt: '#124856',
  cobaltSoft: '#E5EFF2',
  gold: '#C88728',
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp01(t);

/** Mixed-cadence helper from editorial-3d-brand-film ("on twos" stepped motion for ink stamps/cards). */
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
