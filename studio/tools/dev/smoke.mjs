// Draw every Nth frame of a topic with the Node canvas backend (no browser) and report the first
// exception. A quick way to catch runtime errors across the whole timeline before a CI render.
//   node tools/dev/smoke.mjs <topic> [step]   (default step 6 = one frame every 0.2 s)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const topic = process.argv[2];
const step = parseInt(process.argv[3] || '6', 10);
globalThis.document = { createElement: () => createCanvas(8, 8) };
const fd = path.join(ROOT, 'node_modules/@fontsource');
for (const [alias, dir, weights] of [['Inter', 'inter/files', [400, 500, 600, 700, 800, 900]], ['JBMono', 'jetbrains-mono/files', [400, 500, 700, 800]]]) {
  for (const w of weights) GlobalFonts.registerFromPath(path.join(fd, dir, `${dir.split('/')[0]}-latin-${w}-normal.woff2`), alias);
}
const { createEngine } = await import(pathToFileURL(path.join(ROOT, 'web/engine/engine.js')).href);
const vo = JSON.parse(fs.readFileSync(path.join(ROOT, 'topics', topic, 'vo/vo.json'), 'utf8'));
const scenesModule = await import(pathToFileURL(path.join(ROOT, 'topics', topic, 'scenes.js')).href);
const canvas = createCanvas(1080, 1920);
const ctx = canvas.getContext('2d');
const assets = scenesModule.loadAssets ? await scenesModule.loadAssets(`${path.join(ROOT, 'topics', topic, 'assets')}/`) : null;
const engine = createEngine({ ctx, W: 1080, H: 1920, vo, scenesModule, assets });
const t0 = Date.now();
let ok = 0, bad = 0, first = null;
for (let n = 0; n < vo.frames; n += step) {
  try {
    engine.draw(n / vo.fps, n);
    ok++;
  } catch (e) {
    bad++;
    if (!first) first = `frame ${n} (t=${(n / vo.fps).toFixed(2)}): ${e.stack.split('\n').slice(0, 4).join(' | ')}`;
  }
  if (n % (step * 60) === 0) console.log(`frame ${n}/${vo.frames} ok=${ok} bad=${bad} ${((Date.now() - t0) / 1000).toFixed(0)}s`, JSON.stringify(engine.events.length));
}
console.log(`done ok=${ok} bad=${bad} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
if (first) console.log('first error', first);
