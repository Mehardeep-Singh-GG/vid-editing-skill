export interface WordEvent {
  word: string;
  start: number;
  end: number;
  localStart?: number;
  localEnd?: number;
  startFrame: number;
  endFrame: number;
  localStartFrame: number;
  localEndFrame: number;
  scene?: number | string;
}

export interface CutawaySegment {
  id?: string;
  kind?: string;
  type?: string;
  clipPath?: string;
  startFrame?: number;
  endFrame?: number;
  localStartFrame: number;
  localEndFrame: number;
  durationFrames?: number;
}

export interface TimelineScene {
  index?: number;
  id: number | string;
  sceneGroup?: number;
  key?: string;
  code: string;
  title?: string;
  start: number;
  end: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  clipPath?: string | null;
  voicePath?: string | null;
  segmented?: boolean;
  hasSpeech?: boolean;
  text?: string;
  triggers: Record<string, number>;
  globalTriggers?: Record<string, number>;
  words: WordEvent[];
  cutaways?: CutawaySegment[];
  brollClips?: Array<{
    id: string;
    label: string;
    clipPath: string;
    localStartFrame: number;
    localEndFrame: number;
    durationFrames: number;
  }>;
}

export interface TimelineData {
  project?: string;
  developer?: string;
  rera?: string;
  siteAddress?: string;
  fps: number;
  width: number;
  height: number;
  duration: number;
  totalFrames: number;
  durationInFrames?: number;
  globalTriggers?: Record<string, number>;
  scenes: TimelineScene[];
  words?: WordEvent[];
}

/**
 * Provisional placeholder timeline matching the 9-scene edit plan.
 * Replaced seamlessly by src/timeline.json as soon as @media-prep publishes it.
 */
export const PROVISIONAL_TIMELINE: TimelineData = {
  fps: 30,
  width: 1080,
  height: 1920,
  duration: 85.2,
  totalFrames: 2556,
  scenes: [
    {
      id: 1,
      key: 's01_hook',
      code: '01 // REDEFINE',
      start: 0,
      end: 5.85,
      startFrame: 0,
      endFrame: 176,
      durationFrames: 176,
      segmented: true,
      text: 'Luxury sirf ghar mein nahi hoti, luxury woh hai jo aapke poore lifestyle ko redefine kar de.',
      triggers: {luxury: 8, lifestyle: 112, redefine: 132},
      words: [],
    },
    {
      id: 2,
      key: 's02_welcome',
      code: '02 // NOBLE MAGNOLLIA',
      start: 5.85,
      end: 13.7,
      startFrame: 176,
      endFrame: 411,
      durationFrames: 235,
      segmented: true,
      text: 'Welcome to Noble Magnollia by Noble Ventures — a benchmark with exclusive premium residencies.',
      triggers: {magnollia: 32, ventures: 86, benchmark: 128, residencies: 185},
      words: [],
    },
    {
      id: 3,
      key: 's03_sector88',
      code: '03 // SECTOR 88 MOHALI',
      start: 13.7,
      end: 22.8,
      startFrame: 411,
      endFrame: 684,
      durationFrames: 273,
      segmented: true,
      text: 'Mohali ke Sector 88 mein aa raha hai aisa upcoming luxury segment, jahan milega aapko better living standard aur everyday life comfort.',
      triggers: {sector88: 22, upcoming: 88, living: 168, comfort: 226},
      words: [],
    },
    {
      id: 4,
      key: 's04_beyond_arch',
      code: '04 // BEYOND ORDINARY',
      start: 22.8,
      end: 35.2,
      startFrame: 684,
      endFrame: 1056,
      durationFrames: 372,
      segmented: true,
      text: 'Noble Magnollia premium finishes, tall towers, aur grand entrances tak hi limited nahi hai. Yeh sirf premium planned residences hi nahin, thoughtfully planned luxury living hai.',
      triggers: {finishes: 48, towers: 98, entrances: 146, s04b: 204, thoughtfully: 280, living: 332},
      words: [],
    },
    {
      id: 5,
      key: 's05_space_privacy_peace',
      code: '05 // SPACE · PRIVACY · PEACE',
      start: 35.2,
      end: 41.8,
      startFrame: 1056,
      endFrame: 1254,
      durationFrames: 198,
      segmented: false,
      text: 'Luxury means space, luxury means privacy, luxury means peace.',
      triggers: {space: 22, privacy: 94, peace: 152},
      words: [],
    },
    {
      id: 6,
      key: 's06_aquatic_township',
      code: '06 // 18-ACRE TOWNSHIP',
      start: 41.8,
      end: 57.0,
      startFrame: 1254,
      endFrame: 1710,
      durationFrames: 456,
      segmented: false,
      text: 'Das acre ki township ke saath is upcoming with aquatic theme, Central Vista, European-inspired waterways, open green landscape, resort-style amenities — ek aisa lifestyle jo har din aapko extraordinary feel karaye.',
      triggers: {township: 18, aquatic: 82, vista: 132, waterways: 175, green: 235, amenities: 285, extraordinary: 380},
      words: [],
    },
    {
      id: 7,
      key: 's07_configs',
      code: '07 // RESIDENCES',
      start: 57.0,
      end: 63.1,
      startFrame: 1710,
      endFrame: 1893,
      durationFrames: 183,
      segmented: true,
      text: 'Jahan milenge aapko 3+1, 4+1, 5+1 ultra luxury residences.',
      triggers: {three: 44, four: 76, five: 104, ultra: 134},
      words: [],
    },
    {
      id: 8,
      key: 's08_connectivity',
      code: '08 // CONNECTIVITY',
      start: 63.1,
      end: 77.0,
      startFrame: 1893,
      endFrame: 2310,
      durationFrames: 417,
      segmented: true,
      text: 'With excellent connectivity to Chandigarh International Airport, IT City, educational institutes, healthcare facilities, and major road networks, sab kuch seamlessly at your fingertips.',
      triggers: {airport: 62, itcity: 120, education: 168, healthcare: 215, roads: 274, fingertips: 356},
      words: [],
    },
    {
      id: 9,
      key: 's09_cta_outro',
      code: '09 // PRIVATE TOUR',
      start: 77.0,
      end: 85.2,
      startFrame: 2310,
      endFrame: 2556,
      durationFrames: 246,
      segmented: true,
      text: 'Aur agar aap iski aur further details jaanna chahte hain, you can connect with me, Rinki Wadhwa, on given number.',
      triggers: {connect: 86, rinki: 118, outro: 171},
      words: [],
    },
  ],
};

export function getSceneIndex(sc: TimelineScene, idxFallback = 0): number {
  if (typeof sc.id === 'number') return sc.id;
  const m = String(sc.id || sc.key || '').match(/(\d+)/);
  return m ? parseInt(m[1], 10) : idxFallback + 1;
}

export function getSceneAtFrame(data: TimelineData, frame: number): {scene: TimelineScene; numId: number; index: number} {
  const scenes = data.scenes;
  for (let i = 0; i < scenes.length; i++) {
    if (frame >= scenes[i].startFrame && frame < scenes[i].endFrame) {
      return {scene: scenes[i], numId: getSceneIndex(scenes[i], i), index: i};
    }
  }
  const last = scenes[scenes.length - 1];
  return {scene: last, numId: getSceneIndex(last, scenes.length - 1), index: scenes.length - 1};
}

/**
 * Finds trigger frame cleanly whether timeline.json uses canonical keys or aliases.
 */
export function getTrig(triggers: Record<string, number> | undefined, keys: string[], fallback: number): number {
  if (!triggers) return fallback;
  for (const k of keys) {
    if (typeof triggers[k] === 'number') return triggers[k];
  }
  const lowerMap: Record<string, number> = {};
  for (const [tk, tv] of Object.entries(triggers)) {
    lowerMap[tk.toLowerCase()] = tv;
  }
  for (const k of keys) {
    const kl = k.toLowerCase();
    if (typeof lowerMap[kl] === 'number') return lowerMap[kl];
  }
  return fallback;
}
