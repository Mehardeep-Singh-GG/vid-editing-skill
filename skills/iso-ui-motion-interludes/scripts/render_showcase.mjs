// Renders the 12-beat Interlude Kit proof contact sheet + sample full-res stills via ANGLE WebGL Chromium.
// Usage:
//   node render_showcase.mjs [--project-dir .] [--out-dir ../../resources/interlude_showcase]
import {execSync} from 'node:child_process';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

function getArg(flag, fallback = null) {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && idx + 1 < process.argv.length) return process.argv[idx + 1];
  return fallback;
}

const projectDir = path.resolve(getArg('--project-dir', '.'));
const pkgReq = createRequire(path.join(projectDir, 'package.json'));
const {bundle} = await import(pathToFileURL(pkgReq.resolve('@remotion/bundler')).href);
const {renderStill, selectComposition} = await import(pathToFileURL(pkgReq.resolve('@remotion/renderer')).href);
const outDir = path.resolve(getArg('--out-dir', path.join(projectDir, '../../resources/interlude_showcase')));
const scratchDir = path.join(projectDir, 'out_showcase');
fs.mkdirSync(scratchDir, {recursive: true});
fs.mkdirSync(outDir, {recursive: true});

const execPath = process.env.CHROME_PATH || undefined;
const opts = {
  timeoutInMilliseconds: 60000,
  chromiumOptions: {gl: 'angle'},
  ...(execPath ? {browserExecutable: execPath} : {}),
};

const serveUrl = await bundle({entryPoint: path.join(projectDir, 'src', 'index.ts')});
const comp = await selectComposition({serveUrl, id: 'IsoUiInterludeShowcase', ...opts});

const SHOWCASE_BEATS = [
  {frame: 26, label: '01 Full Presenter + Frosted Pill'},
  {frame: 52, label: '02 Spring PIP Morph Transition'},
  {frame: 85, label: '03 PIP + 3D WebGL Iso Diorama'},
  {frame: 112, label: '04 Iso Plot Callout + Seller Badge'},
  {frame: 145, label: '05 Rack Blur + Search Type Bar'},
  {frame: 185, label: '06 Interactive Browser Portal'},
  {frame: 222, label: '07 Dual Stacked Portal Compare'},
  {frame: 246, label: '08 Highlighted Case Status Action'},
  {frame: 274, label: '09 PIP Return + Check 1..2'},
  {frame: 300, label: '10 All 3 Online Checks Cleared'},
  {frame: 330, label: '11 Matrix: Clear vs Not 100% Safe'},
  {frame: 352, label: '12 Lawyer CTA Stamp (Definitely)'},
];

const keyFullFrames = new Set([26, 85, 145, 185, 222, 300, 352]);
const tileInputs = [];

for (const beat of SHOWCASE_BEATS) {
  const f = Math.min(comp.durationInFrames - 1, beat.frame);
  const pad = String(f).padStart(4, '0');
  const fullOut = keyFullFrames.has(f)
    ? path.join(outDir, `showcase_f${pad}.png`)
    : path.join(scratchDir, `f${pad}.png`);
  await renderStill({
    composition: comp,
    serveUrl,
    frame: f,
    output: fullOut,
    imageFormat: 'png',
    scale: keyFullFrames.has(f) ? 1 : 0.5,
    ...opts,
  });
  tileInputs.push(fullOut);
  console.log(`Rendered beat ${f}: ${beat.label}`);
}

const inArgs = tileInputs.map((f) => `-i "${f}"`).join(' ');
const scales = tileInputs.map((_, i) => `[${i}:v]format=rgb24,scale=450:800,setsar=1[s${i}]`).join(';');
const cats = tileInputs.map((_, i) => `[s${i}]`).join('');
const sheetOut = path.join(outDir, 'iso_ui_kit_proof_sheet.png');
execSync(
  `ffmpeg -y -v error ${inArgs} -filter_complex "${scales};${cats}concat=n=${tileInputs.length}:v=1:a=0,tile=4x3:padding=8:color=#222226[out]" -map "[out]" -frames:v 1 "${sheetOut}"`
);
fs.rmSync(scratchDir, {recursive: true, force: true});
console.log(`Saved showcase proof sheet -> ${sheetOut}`);
