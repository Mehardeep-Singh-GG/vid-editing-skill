// Reusable Remotion ANGLE-WebGL 12-frame contact sheet renderer.
// Usage:
//   node stills_template.mjs --comp=MyComp16x9 --out=out/contact.png [--frames=0,30,60,...] [--scale=0.5] [--accent=#C05834]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition, getCompositions} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

let compId = process.env.COMP || '';
let outPath = 'out/contact.png';
let scale = 0.5;
let colsOverride = null;
let accentHex = '#C05834';
const rawFrames = [];

const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a.startsWith('--comp=')) compId = a.slice('--comp='.length);
  else if (a === '--comp' && args[i + 1]) compId = args[++i];
  else if (a.startsWith('--out=')) outPath = a.slice('--out='.length);
  else if (a === '--out' && args[i + 1]) outPath = args[++i];
  else if (a.startsWith('--scale=')) scale = Number(a.slice('--scale='.length)) || 0.5;
  else if (a.startsWith('--cols=')) colsOverride = Number(args[++i] || a.slice('--cols='.length)) || null;
  else if (a.startsWith('--accent=')) accentHex = a.slice('--accent='.length);
  else if (a.startsWith('--frames=')) {
    for (const part of a.slice('--frames='.length).split(',')) {
      if (part.trim() !== '') rawFrames.push(Number(part.trim()));
    }
  } else if (/^\d+$/.test(a)) {
    rawFrames.push(Number(a));
  }
}

const chromeCandidates = [
  process.env.REMOTION_CHROME_EXECUTABLE,
  path.resolve('node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell'),
].filter(Boolean);
const browserExecutable = chromeCandidates.find((p) => fs.existsSync(p)) || null;
const chromiumOptions = {gl: 'angle'};

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});

try {
  const comps = await getCompositions(serveUrl, {puppeteerInstance: browser, chromiumOptions});
  const targetComp = (compId && comps.find((c) => c.id === compId)?.id) || comps[0]?.id;
  if (!targetComp) throw new Error('No compositions found in src/index.ts');

  const composition = await selectComposition({serveUrl, id: targetComp, puppeteerInstance: browser, chromiumOptions});
  const maxFrame = Math.max(0, composition.durationInFrames - 1);
  let frames = rawFrames
    .filter((f) => Number.isFinite(f))
    .map((f) => Math.max(0, Math.min(maxFrame, Math.round(f))));

  if (frames.length === 0) {
    const count = Math.min(12, composition.durationInFrames);
    frames = Array.from({length: count}, (_, i) => (count === 1 ? 0 : Math.round((i / (count - 1)) * maxFrame)));
  }
  frames = frames.slice(0, 12);

  const stillsDir = path.resolve(`out/stills/${targetComp}`);
  fs.rmSync(stillsDir, {recursive: true, force: true});
  fs.mkdirSync(stillsDir, {recursive: true});
  fs.mkdirSync(path.dirname(path.resolve(outPath)), {recursive: true});

  const stillFiles = [];
  for (const frame of frames) {
    const file = path.join(stillsDir, `f${String(frame).padStart(4, '0')}.png`);
    await renderStill({
      composition,
      serveUrl,
      frame,
      output: file,
      scale,
      imageFormat: 'png',
      puppeteerInstance: browser,
      chromiumOptions,
    });
    stillFiles.push({frame, file});
  }

  const cols = colsOverride || (frames.length <= 3 ? frames.length : 4);
  const ramGb = os.totalmem() / (1024 ** 3);
  const tileScript = `
import json, math, sys
from PIL import Image, ImageDraw, ImageFont

meta = json.loads(sys.argv[1])
items = meta["items"]
cols = meta["cols"]
fps = meta["fps"]
comp_w = meta["width"]
comp_h = meta["height"]
comp_id = meta["compId"]
out_path = meta["outPath"]
hx = meta["accent"].lstrip("#")
accent_rgb = tuple(int(hx[i:i+2], 16) for i in (0, 2, 4)) if len(hx) == 6 else (192, 88, 52)

target_w = 420 if comp_h > comp_w else 640
first = Image.open(items[0]["file"]).convert("RGB")
tile_w = target_w
tile_h = round(tile_w * (first.height / first.width))
pad, header_h, label_h = 14, 42, 24
rows = math.ceil(len(items) / cols)
sheet = Image.new("RGB", (pad + cols * (tile_w + pad), header_h + pad + rows * (label_h + tile_h + pad)), (20, 20, 22))
draw = ImageDraw.Draw(sheet)

font = font_sm = None
for fp in ["/System/Library/Fonts/Menlo.ttc", "/System/Library/Fonts/Helvetica.ttc", "/Library/Fonts/Arial.ttf"]:
    try:
        font = ImageFont.truetype(fp, 16)
        font_sm = ImageFont.truetype(fp, 13)
        break
    except Exception:
        pass
font = font or ImageFont.load_default()
font_sm = font_sm or font

draw.text((pad, 12), f"{comp_id}  |  {comp_w}x{comp_h} @ {fps}fps  |  {len(items)} stills  |  hostRAM={meta['ramGb']:.1f}GB", fill=(234, 234, 234), font=font)
for idx, item in enumerate(items):
    r, c = divmod(idx, cols)
    x = pad + c * (tile_w + pad)
    y_label = header_h + pad + r * (label_h + tile_h + pad)
    y_img = y_label + label_h
    f = item["frame"]
    draw.rectangle([x, y_label, x + tile_w - 1, y_label + label_h - 1], fill=(28, 28, 32), outline=(55, 55, 62), width=1)
    draw.rectangle([x, y_label, x + 4, y_label + label_h - 1], fill=accent_rgb)
    draw.text((x + 10, y_label + 4), f"f{f:04d}  {f / fps:05.2f}s", fill=(252, 244, 228), font=font_sm)
    img = Image.open(item["file"]).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
    sheet.paste(img, (x, y_img))
    draw.rectangle([x, y_img, x + tile_w - 1, y_img + tile_h - 1], outline=(55, 55, 62), width=1)
sheet.save(out_path, "PNG")
print(out_path)
`;
  execFileSync(
    'uv',
    [
      'run',
      '--no-progress',
      '--with',
      'pillow',
      'python3',
      '-c',
      tileScript,
      JSON.stringify({items: stillFiles, cols, fps: composition.fps, width: composition.width, height: composition.height, compId: targetComp, outPath: path.resolve(outPath), accent: accentHex, ramGb}),
    ],
    {stdio: 'inherit'},
  );
} finally {
  await browser.close({silent: false});
}
