// Render one 3D model from several angles into a single sheet (Node canvas, no browser).
//   node tools/dev/view.mjs <module> <export> [--args '{"w":1.2}'] [--views front,back,q,qb] [--cell 640]
//        [--out /tmp/view.jpg] [--explode 0.6] [--thermal 0.8] [--heat '[{"x":0,"y":1,"z":0,"r":0.6,"t":0.9}]']
//        [--iso 10] [--yaw 0] [--pitch 0] [--dist 1] [--float 0] [--floor 1] [--t 0] [--call fnName]
// The export is called with the parsed --args object; a returned THREE object may expose
// userData.explode(k) (called with --explode) and userData.update(t) (called with --t).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const [modPath, fnName] = argv;
if (!modPath || !fnName) {
  console.error('usage: view.mjs <module> <export> [options]');
  process.exit(1);
}
const VIEWS = {
  front: [0, 4],
  back: [180, 4],
  q: [32, 14],
  qb: [148, 14],
  ql: [-32, 14],
  qbl: [-148, 14],
  side: [90, 4],
  side2: [-90, 4],
  top: [0, 78],
  low: [20, -12],
  hi: [28, 42],
};
const names = arg('views', 'front,back,q,qb').split(',');
const cell = parseInt(arg('cell', '640'), 10);
const out = arg('out', '/tmp/view.jpg');
const explode = arg('explode', null);
const thermal = parseFloat(arg('thermal', '0'));
const heat = JSON.parse(arg('heat', '[]'));
const iso = parseFloat(arg('iso', '0'));
const yawAdd = parseFloat(arg('yaw', '0'));
const pitchAdd = parseFloat(arg('pitch', '0'));
const distMul = parseFloat(arg('dist', '1'));
const floatY = parseFloat(arg('float', '0'));
const useFloor = arg('floor', '1') !== '0';
const tArg = parseFloat(arg('t', '0'));
const target = arg('target', null) ? JSON.parse(arg('target', null)) : null; // world-space look-at point for close-ups
const fov = parseFloat(arg('fov', '28'));

globalThis.document = { createElement: () => createCanvas(8, 8) };
const fd = path.join(ROOT, 'node_modules/@fontsource');
for (const [alias, dir, weights] of [
  ['Inter', 'inter/files', [400, 500, 600, 700, 800, 900]],
  ['InterTight', 'inter-tight/files', [500, 600, 700, 800, 900]],
  ['JBMono', 'jetbrains-mono/files', [400, 500, 700, 800]],
]) {
  for (const w of weights) {
    const f = path.join(fd, dir, `${dir.split('/')[0]}-latin-${w}-normal.woff2`);
    if (!GlobalFonts.registerFromPath(f, alias)) throw new Error('font ' + f);
  }
}

const { THREE, Raster, mat, floorQuad, lin } = await import(pathToFileURL(path.join(ROOT, 'web/engine/pro3d.js')).href);
const mod = await import(pathToFileURL(path.resolve(modPath)).href);
const model = mod[fnName](JSON.parse(arg('args', '{}')));
if (explode != null && model.userData && model.userData.explode) model.userData.explode(parseFloat(explode));
if (model.userData && model.userData.update) model.userData.update(tArg);
// --hide back,graph hides those layers (model.userData.L.<name>.visible = false)
for (const name of String(arg('hide', '')).split(',').filter(Boolean)) {
  if (!model.userData || !model.userData.L || !model.userData.L[name]) throw new Error('no layer ' + name);
  model.userData.L[name].visible = false;
}
// --call 'cover:1,battery:0.5' calls model.userData.<name>(<number>) in order
for (const call of String(arg('call', '')).split(',').filter(Boolean)) {
  const [name, val] = call.split(':');
  if (!model.userData || typeof model.userData[name] !== 'function') throw new Error('no userData.' + name);
  model.userData[name](parseFloat(val));
}

const root = new THREE.Group();
root.add(model);
model.updateMatrixWorld(true);
const box = new THREE.Box3().setFromObject(model);
const size = box.getSize(new THREE.Vector3());
const centre = box.getCenter(new THREE.Vector3());
if (!floatY) model.position.y -= box.min.y;
const floorMesh = new THREE.Mesh(floorQuad(60), mat({ floor: { cx: 0, cz: 0, r0: 2.4, r1: 7.5, color: lin('#2b3760'), alpha: 0.96, reflect: 0.6, shadow: 0.75 }, double: true }));
floorMesh.visible = useFloor;
root.add(floorMesh);

const r = new Raster(cell, cell, 2, (w, h) => createCanvas(w, h));
r.cy = cell / 2;
r.thermal = thermal;
r.heat = heat;
r.thermoIso = iso;
const rad = (d) => (d * Math.PI) / 180;
const maxDim = Math.max(size.x, size.y, size.z);
const dist = ((maxDim / 2) / Math.tan(rad(14))) * 1.18 * distMul;
const cols = Math.min(names.length, parseInt(arg('cols', '4'), 10));
const rows = Math.ceil(names.length / cols);
const big = createCanvas(cols * cell, rows * cell);
const g = big.getContext('2d');
const t0 = Date.now();
names.forEach((n, i) => {
  const [yaw, pitch] = VIEWS[n] || VIEWS.q;
  const y = rad(yaw + yawAdd);
  const p = rad(pitch + pitchAdd);
  const tgt = target ? [target[0], target[1] + (floatY ? 0 : -box.min.y), target[2]] : [centre.x, centre.y + (floatY ? 0 : -box.min.y), centre.z];
  r.setCamera([tgt[0] + Math.sin(y) * Math.cos(p) * dist, tgt[1] + Math.sin(p) * dist, tgt[2] + Math.cos(y) * Math.cos(p) * dist], tgt, fov);
  r.render(root, { floorY: 0, shadow: 0.6, blur: 6, reflectBlur: 3 });
  const c = createCanvas(cell, cell);
  const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 0, cell);
  bg.addColorStop(0, '#0a0f24');
  bg.addColorStop(1, '#141c3c');
  x.fillStyle = bg;
  x.fillRect(0, 0, cell, cell);
  r.blit(x);
  x.fillStyle = 'rgba(0,0,0,0.6)';
  x.fillRect(0, 0, 110, 34);
  x.fillStyle = '#0f0';
  x.font = '20px JBMono';
  x.textBaseline = 'top';
  x.fillText(n, 8, 7);
  g.drawImage(c, (i % cols) * cell, Math.floor(i / cols) * cell);
});
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, big.toBuffer('image/jpeg', 90));
console.log(`${out} ${big.width}x${big.height} ${((Date.now() - t0) / 1000).toFixed(1)}s  size ${size.x.toFixed(2)} ${size.y.toFixed(2)} ${size.z.toFixed(2)}`);
