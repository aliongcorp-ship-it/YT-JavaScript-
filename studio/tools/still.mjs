// Render full-resolution stills or a contact sheet with the Node canvas backend (no browser).
//   node tools/still.mjs <topic> --t 1,2.5,10 [--out dir] [--sheet 3] [--scale 0.5] [--png]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const topic = argv[0];
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const flag = (k) => argv.includes(`--${k}`);
const times = arg('t', '1').split(',').map(Number);
const out = arg('out', '/tmp/stills');
const sheet = parseInt(arg('sheet', '0'), 10);
const scale = parseFloat(arg('scale', '1'));
const W = 1080;
const H = 1920;

globalThis.document = { createElement: () => createCanvas(8, 8) };
const fd = path.join(ROOT, 'node_modules/@fontsource');
for (const [alias, dir, weights, style = 'normal'] of [
  ['Inter', 'inter/files', [400, 500, 600, 700, 800, 900]],
  ['InterTight', 'inter-tight/files', [500, 600, 700, 800, 900]],
  ['JBMono', 'jetbrains-mono/files', [400, 500, 700, 800]],
  ['Spectral', 'spectral/files', [400, 500, 600, 700]],
  ['Spectral', 'spectral/files', [500, 600], 'italic'],
]) {
  for (const w of weights) {
    const f = path.join(fd, dir, `${dir.split('/')[0]}-latin-${w}-${style}.woff2`);
    if (!GlobalFonts.registerFromPath(f, alias)) throw new Error('font ' + f);
  }
}

const { createEngine } = await import(pathToFileURL(path.join(ROOT, 'web/engine/engine.js')).href);
const vo = JSON.parse(fs.readFileSync(path.join(ROOT, 'topics', topic, 'vo/vo.json'), 'utf8'));
const scenesModule = await import(pathToFileURL(path.join(ROOT, 'topics', topic, 'scenes.js')).href);
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
const assets = scenesModule.loadAssets ? await scenesModule.loadAssets(`${path.join(ROOT, 'topics', topic, 'assets')}/`) : null;
const engine = createEngine({ ctx, W, H, vo, scenesModule, assets });
fs.mkdirSync(out, { recursive: true });
if (flag('events')) {
  const file = path.join(out, 'events.json');
  fs.writeFileSync(file, JSON.stringify(engine.events));
  const kinds = {};
  for (const e of engine.events) kinds[e.type] = (kinds[e.type] || 0) + 1;
  console.log(file, engine.events.length, JSON.stringify(kinds));
  process.exit(0);
}

// --diff a,b: render every frame between a and b (seconds) and print the mean absolute difference to the
// previous frame (90x160 gray, 0..255). A camera pop or a state switch shows up as one frame far above
// its neighbours; stills and contact sheets cannot show that. The same check on the finished file is
// tools/scan.mjs.
const range = arg('diff', '');
if (range) {
  const [a, b] = range.split(',').map(Number);
  const f0 = Math.round(a * vo.fps);
  const f1 = Math.round(b * vo.fps);
  const mid = createCanvas(270, 480);
  const mg = mid.getContext('2d');
  const small = createCanvas(90, 160);
  const sg = small.getContext('2d');
  const d = [];
  let prev = null;
  for (let f = f0; f <= f1; f++) {
    engine.draw(f / vo.fps, f);
    mg.drawImage(canvas, 0, 0, 270, 480);
    sg.drawImage(mid, 0, 0, 90, 160);
    const px = sg.getImageData(0, 0, 90, 160).data;
    const cur = new Float32Array(90 * 160);
    for (let i = 0; i < cur.length; i++) cur[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];
    if (prev) {
      let s = 0;
      for (let i = 0; i < cur.length; i++) s += Math.abs(cur[i] - prev[i]);
      d.push(s / cur.length);
    }
    prev = cur;
  }
  const local = (i, r = 8) => {
    let m = 0;
    let n = 0;
    for (let k = Math.max(0, i - r); k <= Math.min(d.length - 1, i + r); k++) if (k !== i) { m += d[k]; n++; }
    return n ? m / n : 0;
  };
  let worst = 0;
  const rows = d.map((v, i) => {
    const m = local(i);
    const ratio = v / (m + 0.05);
    if (v > 1 && ratio > worst) worst = ratio;
    return `${f0 + i + 1}:${v.toFixed(2)}${v > 1 && ratio > 3 ? '*' : ''}`;
  });
  console.log(rows.join(' '));
  console.log(`frames ${f0 + 1}-${f1}: max ${Math.max(...d).toFixed(2)}, largest spike ratio ${worst.toFixed(1)} (* = frame above 3x its neighbours)`);
  process.exit(0);
}

if (sheet > 0) {
  const cols = sheet;
  const rows = Math.ceil(times.length / cols);
  const sw = Math.round(W * scale);
  const sh = Math.round(H * scale);
  const big = createCanvas(cols * sw, rows * sh);
  const g = big.getContext('2d');
  g.fillStyle = '#000';
  g.fillRect(0, 0, big.width, big.height);
  const t0 = Date.now();
  times.forEach((t, i) => {
    engine.draw(t, Math.round(t * vo.fps));
    const x = (i % cols) * sw;
    const y = Math.floor(i / cols) * sh;
    g.drawImage(canvas, x, y, sw, sh);
    g.fillStyle = 'rgba(0,0,0,0.75)';
    g.fillRect(x, y, 120, 40);
    g.fillStyle = '#0f0';
    g.font = '24px JBMono';
    g.textBaseline = 'top';
    g.fillText(t.toFixed(2), x + 8, y + 8);
  });
  const file = path.join(out, arg('name', `sheet_${times[0]}_${times[times.length - 1]}.jpg`));
  fs.writeFileSync(file, big.toBuffer('image/jpeg', 88));
  console.log(`${file} ${big.width}x${big.height} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
} else {
  for (const t of times) {
    engine.draw(t, Math.round(t * vo.fps));
    const file = path.join(out, `f_${t.toFixed(2).padStart(7, '0')}.${flag('png') ? 'png' : 'jpg'}`);
    fs.writeFileSync(file, flag('png') ? canvas.toBuffer('image/png') : canvas.toBuffer('image/jpeg', 90));
    console.log(file);
  }
}
