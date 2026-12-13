// Debug (not part of the pipeline): print where zone-local points land on the 1080x1920 canvas.
//   node tools/probe.mjs <topic> --t 59.8,63 --pts "cap:-1.05,0.21,0.25;top:0,2.88,0.06"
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
const times = arg('t', '1').split(',').map(Number);
const pts = arg('pts', '')
  .split(';')
  .filter(Boolean)
  .map((s) => {
    const [n, v] = s.split(':');
    return { n, p: v.split(',').map(Number) };
  });
const flag = (k) => argv.includes(`--${k}`);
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
let SC = null;
const wrapped = new Proxy(scenesModule, {
  get(t, k) {
    if (k === 'createScenes')
      return (a) => {
        SC = t.createScenes(a);
        return SC;
      };
    return t[k];
  },
});
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
const assets = scenesModule.loadAssets ? await scenesModule.loadAssets(`${path.join(ROOT, 'topics', topic, 'assets')}/`) : null;
const engine = createEngine({ ctx, W, H, vo, scenesModule: wrapped, assets });
for (const t of times) {
  engine.draw(t, Math.round(t * vo.fps));
  const ST = SC.ST;
  console.log(`t=${t} zone=${ST.zoneName}`);
  if (flag('kids')) console.log('  phone children:', ST.P.load.phone.children.map((c, i) => i + ':' + c.type + (c.name ? '/' + c.name : '')).join(' '));
  for (const q of pts) {
    let r;
    if (q.n.startsWith('phone@')) {
      const o = q.n.slice(6).split('.').reduce((acc, i) => acc.children[parseInt(i, 10)], ST.P.load.phone);
      const w = SC.K.at(o, q.p[0], q.p[1], q.p[2]);
      r = ST.pt(...ST.local(w));
    } else r = ST.pt(q.p[0], q.p[1], q.p[2]);
    console.log(`  ${q.n.padEnd(10)} ${r.x.toFixed(0).padStart(5)} ${r.y.toFixed(0).padStart(5)}  z=${r.z.toFixed(2)} vis=${r.vis}`);
  }
}
