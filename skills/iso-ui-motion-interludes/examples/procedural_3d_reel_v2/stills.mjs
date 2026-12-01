// Renders 20-beat preview contact sheet of MainReel (including floor-by-floor 3D building rise) -> out/contact_v2.png
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const execPath = process.env.CHROME_PATH || undefined;
const scale = process.argv.includes('--full') ? 1 : 0.5;

// 20 frames including floor-by-floor rise sequence (96, 112, 128, 165, 220), owner_split, portals, court_alert, vault, gavel, endcard
const FRAMES = [18, 42, 68, 96, 114, 134, 175, 235, 310, 445, 625, 765, 845, 920, 1125, 1255, 1435, 1590, 1705, 1950];

fs.mkdirSync('out/stills_v2', {recursive: true});
execSync('rm -f out/stills_v2/*.png');

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const opts = {timeoutInMilliseconds: 60000, chromiumOptions: {gl: 'angle'}, ...(execPath ? {browserExecutable: execPath} : {})};
const comp = await selectComposition({serveUrl, id: 'MainReel', ...opts});

for (const f of FRAMES) {
  const pad = String(f).padStart(4, '0');
  const out = `out/stills_v2/f${pad}.png`;
  await renderStill({composition: comp, serveUrl, frame: f, output: out, imageFormat: 'png', scale, ...opts});
  console.log(`QA beat ${f}`);
}

const imgs = FRAMES.map((f) => `out/stills_v2/f${String(f).padStart(4, '0')}.png`);
const ins = imgs.map((f) => `-i "${f}"`).join(' ');
const flts = imgs.map((_, i) => `[${i}:v]format=rgb24,scale=360:640,setsar=1[s${i}]`).join(';');
const cats = imgs.map((_, i) => `[s${i}]`).join('');
execSync(`ffmpeg -v error -y ${ins} -filter_complex "${flts};${cats}concat=n=${imgs.length}:v=1:a=0,tile=5x4:padding=6:color=#222226[out]" -map "[out]" -frames:v 1 out/contact_v2.png`);
console.log('Saved out/contact_v2.png');
