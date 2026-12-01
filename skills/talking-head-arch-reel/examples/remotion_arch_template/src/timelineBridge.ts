import rawTimeline from './timeline.json';
import {TimelineData} from './timelineTypes';

export const TIMELINE: TimelineData = rawTimeline as unknown as TimelineData;
export const IS_PROVISIONAL = false;
