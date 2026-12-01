// Usage:
//   node remotion_render_passes.mjs [--project-dir .] [--passes PassABehind,PassBInterludes,PassCFgHud] [--concurrency 1]
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return fallback;
}

const projectDir = path.resolve(getArg('--project-dir', '.'));
const timelinePath = path.join(projectDir, 'src', 'timeline.json');
const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
const execPath = process.env.CHROME_PATH || undefined;

// Guard 8 GB hosts automatically with concurrency=1 unless explicitly overridden on higher-RAM hosts
const totalGb = os.totalmem() / (1024 ** 3);
const requestedConc = Number(getArg('--concurrency', totalGb <= 10 ? '1' : '2'));
const concurrency = Math.max(1, Number.isFinite(requestedConc) ? requestedConc : 1);

const ALL_PASSES = ['PassABehind', 'PassBInterludes', 'PassCFgHud'];
const filterRaw = getArg('--passes');
const targetIds = filterRaw ? filterRaw.split(',').map((s) => s.trim()).filter(Boolean) : ALL_PASSES;

const passesDir = path.join(projectDir, 'out', 'passes');
fs.mkdirSync(passesDir, {recursive: true});

const serveUrl = await bundle({entryPoint: path.join(projectDir, 'src', 'index.ts')});
const baseOpts = {timeoutInMilliseconds: 60000, ...(execPath ? {browserExecutable: execPath} : {})};

const probePass = (filePath) => {
  const raw = execSync(
    `ffprobe -v error -select_streams v:0 -show_entries stream=width,height,pix_fmt,r_frame_rate,avg_frame_rate,nb_frames,codec_name -of json "${filePath}"`,
    {encoding: 'utf8'}
  );
  return JSON.parse(raw).streams?.[0] ?? {};
};

const rendered = {};
for (const id of targetIds) {
  const outPath = path.join(passesDir, `${id}.mov`);
  console.log(`Rendering ${id} -> ${outPath} (ProRes 4444 yuva444p10le, concurrency=${concurrency})...`);
  const t0 = Date.now();
  const composition = await selectComposition({serveUrl, id, ...baseOpts});
  let lastLoggedPct = -1;
  await renderMedia({
    composition,
    serveUrl,
    outputLocation: outPath,
    codec: 'prores',
    proResProfile: '4444',
    pixelFormat: 'yuva444p10le',
    imageFormat: 'png',
    concurrency,
    muted: true,
    overwrite: true,
    ...baseOpts,
    onProgress: ({progress}) => {
      const pct = Math.floor(progress * 100);
      if (pct >= lastLoggedPct + 20) {
        lastLoggedPct = pct;
        console.log(`  [${id}] ${pct}%`);
      }
    },
  });
  rendered[id] = {
    file: outPath,
    elapsedSec: Number(((Date.now() - t0) / 1000).toFixed(1)),
    stream: probePass(outPath),
  };
}

const manifestPath = path.join(passesDir, 'pass_manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify({
  fps: timeline.fps,
  width: timeline.width,
  height: timeline.height,
  totalFrames: timeline.totalFrames,
  concurrency,
  passes: rendered,
}, null, 2));
console.log(`Saved ${manifestPath}`);
