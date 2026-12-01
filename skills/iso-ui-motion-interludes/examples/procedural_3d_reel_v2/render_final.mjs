// Renders single-pass MainReel at auto-detected concurrency (max 5 on >=14GB RAM, 1 on <=10GB RAM) & muxes master_audio.wav -> out/MainReel_1080p.mp4
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const execPath = process.env.CHROME_PATH || undefined;
const totalGb = os.totalmem() / (1024 ** 3);
const concurrency = Number(process.env.REMOTION_CONCURRENCY || (totalGb <= 10 ? 1 : Math.min(5, Math.max(2, Math.floor(os.cpus().length / 2)))));
const rawVid = path.resolve('out/main_reel_silent.mp4');
const audioWav = path.resolve('audio/master_audio.wav');
const outMp4 = path.resolve('out/MainReel_1080p.mp4');

fs.mkdirSync('out', {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const opts = {timeoutInMilliseconds: 60000, chromiumOptions: {gl: 'angle'}, ...(execPath ? {browserExecutable: execPath} : {})};
const comp = await selectComposition({serveUrl, id: 'MainReel', ...opts});

console.log(`Rendering MainReel (${comp.durationInFrames}f @ 1080x1920, concurrency=${concurrency}, hostRAM=${totalGb.toFixed(1)}GB)...`);
let last = -1;
await renderMedia({
  composition: comp,
  serveUrl,
  outputLocation: rawVid,
  codec: 'h264',
  crf: 15,
  pixelFormat: 'yuv420p',
  colorSpace: 'bt709',
  concurrency,
  muted: true,
  overwrite: true,
  ...opts,
  onProgress: ({progress}) => {
    const p = Math.floor(progress * 100);
    if (p >= last + 15) {
      last = p;
      console.log(`  [MainReel] ${p}%`);
    }
  },
});

console.log('Muxing bt709 H.264 + 256k AAC master_audio.wav -> final MP4...');
execSync(
  `ffmpeg -y -v error -i "${rawVid}" -i "${audioWav}" -map 0:v:0 -map 1:a:0 ` +
    `-c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv ` +
    `-r 30 -c:a aac -b:a 256k -ar 48000 -ac 2 -movflags +faststart "${outMp4}"`,
  {stdio: 'inherit'}
);
console.log(`DONE: ${outMp4}`);
