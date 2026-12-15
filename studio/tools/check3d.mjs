// Layout check for a live-3D topic (not part of the pipeline; the agent runs it before a render).
//   node tools/check3d.mjs <topic> [--step 0.2] [--from 0] [--to 165] [--tol 0.02] [--cover 40] [--strict]
// The scene logic runs at every sample with the rasteriser switched off. For every visible prop of
// ST.props() four things are measured:
//   pass-through  the oriented boxes of two props overlap by more than --tol (scene units)
//   cut           the screen box crosses an edge of the picture while a part of it is in the picture
//   cover         two props cover each other in the picture by more than --cover px (smaller side)
//   low           the lowest vertex is below the desk top
// A prop that enters or leaves the picture during a camera move is listed under "cut" with its time
// range: look at a still before calling it a defect. A box is not proof that a prop is visible.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { bootstrap, sourceHash } from '../pipeline/bootstrap.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const topic = argv[0];
if (!topic) {
  console.error('usage: node tools/check3d.mjs <topic> [--step 0.2] [--from 0] [--to 165] [--tol 0.02] [--cover 40] [--strict]');
  process.exit(2);
}
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const step = +arg('step', '0.2');
const tol = +arg('tol', '0.02');
const cover = +arg('cover', '40');
const W = 1080;
const H = 1920;

bootstrap({ platesDir: path.join(ROOT, 'out', 'plates', topic), sig: await sourceHash(topic) });
const { createEngine } = await import(pathToFileURL(path.join(ROOT, 'web/engine/engine.js')).href);
const vo = JSON.parse(fs.readFileSync(path.join(ROOT, 'topics', topic, 'vo/vo.json'), 'utf8'));
const scenesModule = await import(pathToFileURL(path.join(ROOT, 'topics', topic, 'scenes.js')).href);
const canvas = createCanvas(W, H);
const engine = createEngine({ ctx: canvas.getContext('2d'), W, H, vo, scenesModule, assets: null });
const { ST, K } = engine.scenes;
if (typeof ST?.props !== 'function' || typeof K?.r3d?.project !== 'function') {
  console.log('not a live-3D topic with ST.props(): nothing to check');
  process.exit(0);
}
K.r3d.render = () => {};
K.r3d.blit = () => {};

// ---------------------------------------------------------------- props
const shown = (o) => {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
};
// flat effect meshes (ripple rings) are not props
const solid = (m) => m.isMesh && m.geometry?.attributes.position && !m.userData.ripple && shown(m);
const SKIP = new Set(['wall', 'mount', 'root', 'zp']);
const inside = (a, b) => {
  for (let p = b.parent; p; p = p.parent) if (p === a) return true;
  return false;
};
/** The props of the current zone as [name, object]. */
function props() {
  const out = [];
  const add = (name, o) => o && o.isObject3D && shown(o) && out.push([name, o]);
  for (const [k, v] of Object.entries(ST.props())) {
    if (SKIP.has(k)) continue;
    if (Array.isArray(v)) v.forEach((o, i) => add(`${k}${i + 1}`, o));
    else if (v && v.isObject3D) add(k, v);
    else if (v && typeof v === 'object') for (const [i, o] of Object.entries(v)) add(`${k}${i}`, o);
  }
  // a prop that contains another prop (a mount with its phone) is not a prop of its own
  return out.filter(([, o]) => !out.some(([, q]) => q !== o && inside(o, q)));
}

// ---------------------------------------------------------------- boxes
const localBox = new Map();
const localAABB = (g) => {
  let b = localBox.get(g);
  if (b) return b;
  const pos = g.attributes.position;
  let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
    if (z < z0) z0 = z;
    if (z > z1) z1 = z;
  }
  b = { c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], pos };
  localBox.set(g, b);
  return b;
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Overlap of two oriented boxes (> 0: they intersect by that much; <= 0: apart). */
function pen(A, B) {
  const R = [];
  const AR = [];
  for (let i = 0; i < 3; i++) {
    R.push([0, 0, 0]);
    AR.push([0, 0, 0]);
    for (let j = 0; j < 3; j++) {
      R[i][j] = dot(A.ax[i], B.ax[j]);
      AR[i][j] = Math.abs(R[i][j]) + 1e-9;
    }
  }
  const d = [B.c[0] - A.c[0], B.c[1] - A.c[1], B.c[2] - A.c[2]];
  const t = [dot(d, A.ax[0]), dot(d, A.ax[1]), dot(d, A.ax[2])];
  let min = Infinity;
  for (let i = 0; i < 3; i++) {
    const o = A.h[i] + B.h[0] * AR[i][0] + B.h[1] * AR[i][1] + B.h[2] * AR[i][2] - Math.abs(t[i]);
    if (o <= 0) return o;
    if (o < min) min = o;
  }
  for (let j = 0; j < 3; j++) {
    const o = A.h[0] * AR[0][j] + A.h[1] * AR[1][j] + A.h[2] * AR[2][j] + B.h[j] - Math.abs(t[0] * R[0][j] + t[1] * R[1][j] + t[2] * R[2][j]);
    if (o <= 0) return o;
    if (o < min) min = o;
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const i1 = (i + 1) % 3;
      const i2 = (i + 2) % 3;
      const j1 = (j + 1) % 3;
      const j2 = (j + 2) % 3;
      const l = Math.hypot(A.ax[i1][1] * A.ax[i2][2] - A.ax[i1][2] * A.ax[i2][1], A.ax[i1][2] * A.ax[i2][0] - A.ax[i1][0] * A.ax[i2][2], A.ax[i1][0] * A.ax[i2][1] - A.ax[i1][1] * A.ax[i2][0]);
      if (l < 1e-6) continue;
      const o = (A.h[i1] * AR[i2][j] + A.h[i2] * AR[i1][j] + B.h[j1] * AR[i][j2] + B.h[j2] * AR[i][j1] - Math.abs(t[i2] * R[i1][j] - t[i1] * R[i2][j])) / l;
      if (o <= 0) return o;
      if (o < min) min = o;
    }
  return min;
}
const boxOf = (m) => {
  const e = m.matrixWorld.elements;
  const L = localAABB(m.geometry);
  const ax = [0, 1, 2].map((i) => {
    const v = [e[i * 4], e[i * 4 + 1], e[i * 4 + 2]];
    const s = Math.hypot(v[0], v[1], v[2]) || 1e-9;
    return { v: [v[0] / s, v[1] / s, v[2] / s], s };
  });
  const [cx, cy, cz] = L.c;
  return {
    c: [e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14]],
    ax: ax.map((a) => a.v),
    h: [L.h[0] * ax[0].s, L.h[1] * ax[1].s, L.h[2] * ax[2].s],
    L,
    m,
  };
};
const lowY = (B) => {
  const { L, m } = B;
  const e = m.matrixWorld.elements;
  const p = L.pos;
  let lo = 1e9;
  for (let i = 0; i < p.count; i++) {
    const w = e[1] * p.getX(i) + e[5] * p.getY(i) + e[9] * p.getZ(i) + e[13];
    if (w < lo) lo = w;
  }
  return lo;
};
/** Screen box [x0, y0, x1, y1] of a prop with the camera of the last draw3d. */
const sbox = (o) => {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  o.traverse((m) => {
    if (!solid(m)) return;
    const p = m.geometry.attributes.position;
    const e = m.matrixWorld.elements;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const q = K.r3d.project(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      if (!q.vis) continue;
      if (q.x < x0) x0 = q.x;
      if (q.x > x1) x1 = q.x;
      if (q.y < y0) y0 = q.y;
      if (q.y > y1) y1 = q.y;
    }
  });
  return x0 > x1 ? null : [x0, y0, x1, y1];
};

// ---------------------------------------------------------------- sampling
const through = new Map();
const covering = new Map();
const low = new Map();
const cut = new Map();
const note = (map, key, v, t, zone) => {
  let r = map.get(key);
  if (!r) {
    r = { key, max: -1e9, n: 0, t0: t, t1: t, wt: t, zone: '' };
    map.set(key, r);
  }
  r.n++;
  r.t1 = t;
  if (v > r.max) {
    r.max = v;
    r.wt = t;
    r.zone = zone;
  }
};
// the finger's box is far larger than the finger: its clearance to the glass is judged in a still
const apart = (a, b) => (a === 'finger' && b === 'phone') || (a === 'phone' && b === 'finger');
// rows of identical small props (tiles, bundles, cards, tokens) and the phone on its stand
const family = (n) => (n.match(/^[a-z]+/)?.[0] ?? n).replace(/e?s$/, '');
const sameRow = (a, b) => family(a) === family(b) && /^(tile|money|pass|token|bar)/.test(a);
const onStand = (a, b) => (a === 'stand' && b === 'phone') || (a === 'phone' && b === 'stand');

const from = +arg('from', String(step / 2));
const to = +arg('to', String(vo.total - 0.02));
const started = Date.now();
let samples = 0;
for (let t = from; t <= to; t += step) {
  engine.scenes.draw(t);
  samples++;
  const zone = ST.zoneName || '';
  const list = props();
  const boxes = list.map(([name, o]) => {
    o.updateWorldMatrix(true, true);
    const bs = [];
    o.traverse((m) => solid(m) && bs.push(boxOf(m)));
    return { name, bs, b: bs.length ? sbox(o) : null };
  });
  for (const b of boxes) {
    let lo = 1e9;
    for (const B of b.bs) lo = Math.min(lo, lowY(B));
    if (lo < -0.012) note(low, b.name, -lo, t, zone);
    // cut by an edge of the picture while a part of it is in the picture
    if (!b.b) continue;
    const [x0, y0, x1, y1] = b.b;
    if (x1 <= 0 || x0 >= W || y1 <= 0 || y0 >= H) continue;
    const side = [x0 < 0 && 'L', x1 > W && 'R', y0 < 0 && 'T', y1 > H && 'B'].filter(Boolean).join('');
    if (!side) continue;
    const key = `${b.name} ${side}`;
    const runs = cut.get(key) || [];
    const last = runs[runs.length - 1];
    if (last && t - last[1] < step * 1.5) last[1] = t;
    else runs.push([t, t]);
    cut.set(key, runs);
  }
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const A = boxes[i];
      const B = boxes[j];
      if (!apart(A.name, B.name)) {
        let best = -1e9;
        for (const a of A.bs)
          for (const b of B.bs) {
            const o = pen(a, b);
            if (o > best) best = o;
          }
        if (best > tol) note(through, `${A.name} x ${B.name}`, best, t, zone);
      }
      if (!A.b || !B.b || onStand(A.name, B.name) || sameRow(A.name, B.name)) continue;
      const w = Math.min(A.b[2], B.b[2]) - Math.max(A.b[0], B.b[0]);
      const h = Math.min(A.b[3], B.b[3]) - Math.max(A.b[1], B.b[1]);
      if (w > cover && h > cover) note(covering, `${A.name} ~ ${B.name}`, Math.min(w, h), t, zone);
    }
}
const fmt = (r) => `${r.key.padEnd(26)} max=${r.max.toFixed(3).padStart(8)} n=${String(r.n).padStart(4)} t=${r.t0.toFixed(1)}..${r.t1.toFixed(1)} worst@${r.wt.toFixed(1)}${r.zone ? ' ' + r.zone : ''}`;
const rows = (map) => [...map.values()].sort((a, b) => b.max - a.max);
console.log(`samples=${samples} step=${step} tol=${tol} cover=${cover} time=${((Date.now() - started) / 1000).toFixed(1)}s`);
console.log('--- props that pass through each other (scene units)');
for (const r of rows(through)) console.log(fmt(r));
console.log('--- props below the desk top');
for (const r of rows(low)) console.log(fmt(r));
console.log('--- props cut by an edge of the picture (L left, R right, T top, B bottom; time ranges in s)');
for (const [key, runs] of cut) console.log(`${key.padEnd(26)} ${runs.map(([a, b]) => (a === b ? a.toFixed(1) : `${a.toFixed(1)}-${b.toFixed(1)}`)).join(' ')}`);
console.log(`--- props that cover each other in the picture by more than ${cover} px (smaller side)`);
for (const r of rows(covering)) console.log(fmt(r));
if (argv.includes('--strict') && (through.size || low.size)) process.exit(1);
