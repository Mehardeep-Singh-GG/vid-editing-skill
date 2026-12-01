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
  scene?: string;
}

export interface TimelineScene {
  id: string;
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
  words: WordEvent[];
}

export interface TimelineData {
  project?: string;
  topic?: string;
  portals?: string[];
  fps: number;
  width: number;
  height: number;
  duration: number;
  totalFrames: number;
  globalTriggers: Record<string, number>;
  scenes: TimelineScene[];
}
