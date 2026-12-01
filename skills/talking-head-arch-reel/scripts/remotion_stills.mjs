// Usage:
//   node remotion_stills.mjs [--project-dir .] [--frames 0,135,345] [--full]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return fallback;
}

const projectDir = path.resolve(getArg('--project-dir', '.'));
const timelinePath = path.join(projectDir, 'src', 'timeline.json');
const timeline = fs.existsSync(timelinePath) ? JSON.parse(fs.readFileSync(timelinePath, 'utf8')) : null;
const execPath = process.env.CHROME_PATH || undefined;
const scale = process.argv.includes('--full') ? 1 : 0.5;

function pickFrames(tl) {
  const raw = getArg('--frames');
  if (raw) {
    return raw.split(',').map((s) => Number(s.trim())).filter((n) => Number.isFinite(n));
  }
  if (!tl || !Array.isArray(tl.scenes) || tl.scenes.length === 0) {
    return [0, 60, 120, 180];
  }
  const picked = [];
  for (const sc of tl.scenes) {
    const mid = Math.floor((sc.startFrame + sc.endFrame) / 2);
    picked.push(sc.startFrame, mid);
  }
  if (tl.totalFrames > 5) picked.push(tl.totalFrames - 5);
  return [...new Set(picked)].slice(0, 16);
}

function resolveClipFile(scene, localFrame) {
  if (!scene) return null;
  for (const list of [scene.cutaways, scene.brollClips]) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      const s = item.localStartFrame ?? (item.startFrame - scene.startFrame) ?? 0;
      const e = item.localEndFrame ?? (item.endFrame - scene.startFrame) ?? scene.durationFrames;
      if (localFrame >= s && localFrame < e && item.clipPath) {
        return {clipPath: item.clipPath, lf: localFrame - s, isCutaway: true};
      }
    }
  }
  const cp = scene.clipPath || scene.videoPath || null;
  return cp ? {clipPath: cp, lf: localFrame, isCutaway: false} : null;
}

const outDir = path.join(projectDir, 'out');
const stillsDir = path.join(outDir, 'stills');
fs.mkdirSync(stillsDir, {recursive: true});
for (const entry of fs.readdirSync(stillsDir)) {
  if (entry.endsWith('.png')) fs.unlinkSync(path.join(stillsDir, entry));
}

const serveUrl = await bundle({entryPoint: path.join(projectDir, 'src', 'index.ts')});
const opts = {timeoutInMilliseconds: 60000, ...(execPath ? {browserExecutable: execPath} : {})};
const compA = await selectComposition({serveUrl, id: 'PassABehind', ...opts});
const compB = await selectComposition({serveUrl, id: 'PassBInterludes', ...opts});
const compC = await selectComposition({serveUrl, id: 'PassCFgHud', ...opts});

const frames = pickFrames(timeline).map((f) => Math.max(0, Math.min(compA.durationInFrames - 1, f)));
const tileW = Math.round(compA.width * scale);
const tileH = Math.round(compA.height * scale);

for (const f of frames) {
  const pad = String(f).padStart(4, '0');
  const pA = path.join(stillsDir, `passA_f${pad}.png`);
  const pB = path.join(stillsDir, `passB_f${pad}.png`);
  const pC = path.join(stillsDir, `passC_f${pad}.png`);
  const pComp = path.join(stillsDir, `comp_f${pad}.png`);

  await renderStill({composition: compA, serveUrl, frame: f, output: pA, transparent: true, imageFormat: 'png', scale, ...opts});
  await renderStill({composition: compB, serveUrl, frame: f, output: pB, transparent: true, imageFormat: 'png', scale, ...opts});
  await renderStill({composition: compC, serveUrl, frame: f, output: pC, transparent: true, imageFormat: 'png', scale, ...opts});

  let bgSrc = null;
  let matteSrc = null;
  let localSec = 0;
  let matteSec = 0;
  if (timeline) {
    const sc = timeline.scenes.find((s) => f >= s.startFrame && f < s.endFrame) || timeline.scenes[timeline.scenes.length - 1];
    const lf = f - sc.startFrame;
    const fps = timeline.fps || 30;
    const resolved = resolveClipFile(sc, lf);
    if (resolved?.clipPath) {
      const candidate = path.isAbsolute(resolved.clipPath) ? resolved.clipPath : path.join(projectDir, resolved.clipPath);
      if (fs.existsSync(candidate)) {
        bgSrc = candidate;
        localSec = Math.max(0, resolved.lf / fps);
      }
    }
    if (sc.segmented && (!resolved || !resolved.isCutaway)) {
      const matteCandidate = path.join(projectDir, 'seg', `${sc.id}_matte.mkv`);
      if (fs.existsSync(matteCandidate)) {
        matteSrc = matteCandidate;
        matteSec = Math.max(0, lf / fps);
      }
    }
  }

  if (bgSrc && matteSrc) {
    const bgStill = path.join(stillsDir, `bg_f${pad}.png`);
    const fgMatte = path.join(stillsDir, `matte_f${pad}.png`);
    execSync(`ffmpeg -v error -y -ss ${localSec.toFixed(3)} -i "${bgSrc}" -frames:v 1 -vf "scale=${tileW}:${tileH}:force_original_aspect_ratio=increase,crop=${tileW}:${tileH}" "${bgStill}"`);
    execSync(`ffmpeg -v error -y -ss ${matteSec.toFixed(3)} -i "${matteSrc}" -frames:v 1 -vf "scale=${tileW}:${tileH}:flags=bilinear,format=gray" "${fgMatte}"`);
    execSync(`ffmpeg -v error -y -i "${bgStill}" -i "${fgMatte}" -i "${pA}" -i "${pB}" -i "${pC}" -filter_complex "[0:v]format=rgba[bg];[1:v]format=gray[m];[bg][m]alphamerge[fg];[0:v][2:v]overlay=0:0[p1];[p1][fg]overlay=0:0[p2];[p2][3:v]overlay=0:0[p3];[p3][4:v]overlay=0:0[out]" -map "[out]" -frames:v 1 "${pComp}"`);
  } else if (bgSrc) {
    const bgStill = path.join(stillsDir, `bg_f${pad}.png`);
    execSync(`ffmpeg -v error -y -ss ${localSec.toFixed(3)} -i "${bgSrc}" -frames:v 1 -vf "scale=${tileW}:${tileH}:force_original_aspect_ratio=increase,crop=${tileW}:${tileH}" "${bgStill}"`);
    execSync(`ffmpeg -v error -y -i "${bgStill}" -i "${pA}" -i "${pB}" -i "${pC}" -filter_complex "[0:v][1:v]overlay=0:0[v1];[v1][2:v]overlay=0:0[v2];[v2][3:v]overlay=0:0[out]" -map "[out]" -frames:v 1 "${pComp}"`);
  } else {
    execSync(`ffmpeg -v error -y -f lavfi -i "color=c=#070508:s=${tileW}x${tileH}:d=0.1" -i "${pA}" -i "${pB}" -i "${pC}" -filter_complex "[0:v][1:v]overlay=0:0[v1];[v1][2:v]overlay=0:0[v2];[v2][3:v]overlay=0:0[out]" -map "[out]" -frames:v 1 "${pComp}"`);
  }
}

const cols = Math.min(4, frames.length);
const rows = Math.ceil(frames.length / cols);
const compFiles = frames.map((f) => path.join(stillsDir, `comp_f${String(f).padStart(4, '0')}.png`));
const inputs = compFiles.map((f) => `-i "${f}"`).join(' ');
const filterInputs = compFiles.map((_, idx) => `[${idx}:v]format=rgb24,scale=480:854,setsar=1[s${idx}]`).join(';');
const concatInputs = compFiles.map((_, idx) => `[s${idx}]`).join('');
const contactOut = path.join(outDir, 'contact_passes.png');
execSync(`ffmpeg -v error -y ${inputs} -filter_complex "${filterInputs};${concatInputs}concat=n=${compFiles.length}:v=1:a=0,tile=${cols}x${rows}:padding=6:color=#26262B[out]" -map "[out]" -frames:v 1 "${contactOut}"`);
console.log(`Saved ${contactOut}`);
