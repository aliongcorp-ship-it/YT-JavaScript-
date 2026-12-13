// stage.js — the props of the photo desk of "Kamera HP Buram? 6 Penyebab dan Cara Mengatasinya":
// the terracotta paper sweep, the string lights, the softbox, the retro camera, the tripod stand,
// the vase of flowers, the photo print on its easel, the sand timer, the six lens caps, the
// microfiber cloth, the lens protector, the lens decals (smudge, scratches, dust, crack), the keys,
// the megapixel card, the update arrow, the loupe, the service card and the fingertip.
// Everything is built in code; no image files.
// Local frame: x right, y up, +z towards the viewer; y = 0 is the desk top.
import { THREE, box, lathe, quad, cyl, ring, extrude, rrPath, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rslab, up } from './props.js';
import { DIM } from './models.js';
import { TAU, mk, cv, seeded, merged, M4, seg, q4, brushedGrain } from './geo.js';

const lerp = (a, b, k) => a + (b - a) * k;

/** Materials whose colour follows the studio light (the paper sweep). */
export const NIGHT_MATS = [];
let GRAIN = null;
const grain = () => GRAIN || (GRAIN = brushedGrain(512, 47, false, 1.5));
/** Brushed aluminium. */
export const alu = (o = {}) => mat({ color: lin('#a7adb6'), rough: 0.36, metal: 1, env: 0.75, aniso: 0.7, brush: 'u', nrm: grain(), nrmK: 0.2, nrmScale: 2, ...o });
/** Brushed brass. */
export const brass = (o = {}) => mat({ color: lin('#c7a25a'), rough: 0.3, metal: 1, env: 0.8, aniso: 0.5, brush: 'u', nrm: grain(), nrmK: 0.15, nrmScale: 2, ...o });
/** Moulded plastic / rubber. */
export const plastic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.6, env: 0.12, ...o });
/** Cardboard and paper: matte, no reflections. */
export const paper = (hex, o = {}) => mat({ color: lin(hex), rough: 0.84, env: 0.04, ...o });
/** Wood. */
export const wood = (hex = '#6a4a35', o = {}) => mat({ color: lin(hex), rough: 0.5, env: 0.14, bump: { k: 160, a: 0.05, axis: 'x' }, ...o });
/** Upholstery. */
export const fabric = (hex, o = {}) => mat({ color: lin(hex), rough: 0.96, env: 0.02, bump: { k: 260, a: 0.09, axis: 'y' }, ...o });
/** Glazed ceramic. */
export const ceramic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.32, env: 0.3, coat: 0.4, coatRough: 0.08, ...o });
/** Clear glass. */
export const glass = (o = {}) => mat({ color: lin('#dfeaf0'), rough: 0.03, env: 1, alpha: 0.08, coat: 1, coatRough: 0.02, fresnel: 0.9, double: true, ...o });
/** Ellipsoid of revolution around z (radius r, half length l along z). */
const ellipsoid = (r, l, seg = 12, rows = 8) =>
  lathe(
    Array.from({ length: rows + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / rows) * Math.PI;
      return [r * Math.cos(a), l * Math.sin(a)];
    }),
    seg,
  );

/** Non-indexed geometry from a (ni + 1) x (nj + 1) grid of { p, n, uv }; every triangle faces along its normals. */
export function gridGeo(P, ni, nj) {
  const pos = [];
  const nor = [];
  const uv = [];
  const at = (i, j) => P[j * (ni + 1) + i];
  const put = (v) => {
    pos.push(v.p[0], v.p[1], v.p[2]);
    nor.push(v.n[0], v.n[1], v.n[2]);
    uv.push(v.uv[0], v.uv[1]);
  };
  for (let j = 0; j < nj; j++)
    for (let i = 0; i < ni; i++) {
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i + 1, j + 1);
      const d = at(i, j + 1);
      for (const [x, y, z] of [
        [a, b, c],
        [a, c, d],
      ]) {
        const ux = y.p[0] - x.p[0];
        const uy = y.p[1] - x.p[1];
        const uz = y.p[2] - x.p[2];
        const vx = z.p[0] - x.p[0];
        const vy = z.p[1] - x.p[1];
        const vz = z.p[2] - x.p[2];
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        if (nx * x.n[0] + ny * x.n[1] + nz * x.n[2] >= 0) {
          put(x);
          put(y);
          put(z);
        } else {
          put(x);
          put(z);
          put(y);
        }
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
/** Quad a-b-c-d with the winding that faces along n. */
function quadN(a, b, c, d, n, uv) {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const vx = c[0] - a[0];
  const vy = c[1] - a[1];
  const vz = c[2] - a[2];
  const g = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  return g[0] * n[0] + g[1] * n[1] + g[2] * n[2] >= 0 ? q4(a, b, c, d, n, uv) : q4(a, d, c, b, n, uv);
}

// ------------------------------------------------------------------ the paper sweep
export const SWEEP = { x0: -22, x1: 22, zf: -1.6, zc: -2.5, R: 1.1, top: 16 };
let SWEEP_TEX = null;
function sweepCanvas() {
  const W = 1024;
  const H = 512;
  // u: x -22..22; v: arc length 0 (the front edge on the desk) .. 18 (the top of the wall)
  const X = (x) => ((x - SWEEP.x0) / (SWEEP.x1 - SWEEP.x0)) * W;
  const Y = (s) => (1 - s / 18) * H;
  return cv(W, H, (g) => {
    const rnd = seeded(9);
    g.fillStyle = '#b46d50';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 16000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,236,214' : '70,30,16'},${0.02 + rnd() * 0.045})`;
      g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 7, 1.5);
    }
    // the softbox on the right throws a pool of light on the paper
    const pool = g.createRadialGradient(X(6), Y(7.5), 10, X(6), Y(7.5), W * 0.46);
    pool.addColorStop(0, 'rgba(255,238,208,0.36)');
    pool.addColorStop(0.5, 'rgba(255,230,200,0.1)');
    pool.addColorStop(1, 'rgba(255,230,200,0)');
    g.fillStyle = pool;
    g.fillRect(0, 0, W, H);
    const sh = g.createLinearGradient(0, 0, W, 0);
    sh.addColorStop(0, 'rgba(40,14,8,0.34)');
    sh.addColorStop(0.55, 'rgba(40,14,8,0)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
    const top = g.createLinearGradient(0, 0, 0, H * 0.4);
    top.addColorStop(0, 'rgba(30,10,6,0.34)');
    top.addColorStop(1, 'rgba(30,10,6,0)');
    g.fillStyle = top;
    g.fillRect(0, 0, W, H * 0.4);
  });
}
/** The seamless paper: it lies on the desk, curves up and becomes the wall behind the set. */
export function buildSweep() {
  const { x0, x1, zf, zc, R, top } = SWEEP;
  const prof = [];
  let s = 0;
  const add = (z, y, nz, ny) => {
    const p = prof[prof.length - 1];
    if (p) s += Math.hypot(z - p[0], y - p[1]);
    prof.push([z, y, nz, ny, s]);
  };
  for (let i = 0; i <= 2; i++) add(lerp(zf, zc, i / 2), 0.006, 0, 1);
  for (let i = 1; i <= 14; i++) {
    const a = ((i / 14) * Math.PI) / 2;
    add(zc - R * Math.sin(a), 0.006 + R * (1 - Math.cos(a)), Math.sin(a), Math.cos(a));
  }
  add(zc - R, top, 1, 0);
  const P = [];
  for (let j = 0; j < prof.length; j++)
    for (let i = 0; i <= 1; i++) {
      const [z, y, nz, ny, sj] = prof[j];
      P.push({ p: [i ? x1 : x0, y, z], n: [0, ny, nz], uv: [i, 1 - sj / 18] });
    }
  if (!SWEEP_TEX) SWEEP_TEX = tex(sweepCanvas());
  const m = mat({ tex: SWEEP_TEX, tint: true, rough: 0.94, env: 0.02 });
  NIGHT_MATS.push(m);
  const mesh = mk(gridGeo(P, 1, prof.length - 1), m);
  mesh.userData.noReflect = true;
  return mesh;
}

// ------------------------------------------------------------------ string lights
/** Two strings of warm bulbs in front of the paper: in the macro shots they turn into bokeh. */
export function buildLights() {
  const root = new THREE.Group();
  const rnd = seeded(31);
  const wires = [];
  const bulbs = [];
  const bulbGeo = lathe(
    [
      [0, -0.075],
      [0.036, -0.055],
      [0.052, 0],
      [0.036, 0.05],
      [0, 0.075],
    ],
    10,
  );
  const string = (x0, x1, y, sag, n, z) => {
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const p = [lerp(x0, x1, u), y - sag * 4 * u * (1 - u) + (rnd() - 0.5) * 0.04, z];
      if (prev) wires.push(seg(prev, p, 0.011, 4));
      if (i > 0 && i < n) bulbs.push([bulbGeo, M4(p[0], p[1] - 0.085, p[2] + 0.02, -Math.PI / 2)]);
      prev = p;
    }
  };
  string(-9, 9, 4.7, 1.0, 30, -3.5);
  string(-8, 8, 2.5, 1.1, 26, -3.45);
  root.add(mk(merged(wires), plastic('#1a1512', { rough: 0.7 })));
  const bm = mat({ color: lin('#fff3d6'), rough: 0.3, env: 0.1, emissive: lin('#ffc978').map((v) => v * 2.6) });
  root.add(mk(merged(bulbs), bm));
  return root;
}

// ------------------------------------------------------------------ softbox
/** A softbox on a light stand; userData.set(k) switches the diffuser on (0..1). */
export function buildSoftbox() {
  const root = new THREE.Group();
  const blk = plastic('#16171a', { rough: 0.72, env: 0.06 });
  const pole = mk(cyl(0.035, 3.0, 12), plastic('#242529', { rough: 0.4, metal: 0.6, env: 0.4 }));
  up(pole);
  pole.position.y = 1.5;
  const legs = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.4;
    legs.push(seg([0, 0.42, 0], [Math.cos(a) * 0.5, 0.02, Math.sin(a) * 0.5], 0.022, 6));
  }
  root.add(mk(merged(legs), blk), pole);
  const head = new THREE.Group();
  head.position.set(0, 3.05, 0);
  head.rotation.order = 'YXZ';
  head.rotation.y = -0.69;
  head.rotation.x = 0.45;
  const hb = 0.2;
  const hf = 0.72;
  const zb = -0.7;
  const corners = (h, z) => [
    [-h, -h, z],
    [h, -h, z],
    [h, h, z],
    [-h, h, z],
  ];
  const B = corners(hb, zb);
  const F = corners(hf, 0);
  const sides = [];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const a = F[i];
    const b = F[j];
    const c = B[j];
    const d = B[i];
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = d[0] - a[0];
    const vy = d[1] - a[1];
    const vz = d[2] - a[2];
    let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const l = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map((v) => v / l);
    const cen = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2 + 0.25];
    if (n[0] * cen[0] + n[1] * cen[1] + n[2] * cen[2] < 0) n = n.map((v) => -v);
    sides.push([quadN(a, b, c, d, n), M4(0, 0, 0)]);
  }
  sides.push([quadN(B[0], B[1], B[2], B[3], [0, 0, -1]), M4(0, 0, 0)]);
  head.add(mk(merged(sides), blk));
  const diffM = mat({ color: lin('#f1eee6'), rough: 0.9, env: 0.02, emissive: [0, 0, 0] });
  const diff = mk(quad(hf * 2 - 0.04, hf * 2 - 0.04), diffM);
  diff.position.z = -0.004;
  diff.userData.noShadow = true;
  head.add(diff);
  root.add(head);
  root.userData = {
    set(k) {
      diffM.emissive = lin('#fff3dc').map((v) => v * 2.3 * k);
    },
  };
  return root;
}

// ------------------------------------------------------------------ retro camera
/** A compact film camera: leatherette body, brushed top plate, lens barrel. Set dressing. */
export function buildCamera() {
  const root = new THREE.Group();
  const leather = plastic('#1c1c1f', { rough: 0.78, env: 0.08, bump: { k: 420, a: 0.12, axis: 'y' } });
  const body = rslab(1.05, 0.5, 0.36, 0.07, leather);
  body.position.y = 0.36;
  const top = rslab(1.05, 0.17, 0.36, 0.05, alu());
  top.position.y = 0.66;
  const bottom = rslab(1.05, 0.1, 0.36, 0.04, alu());
  bottom.position.y = 0.07;
  const barrelM = mat({ color: lin('#17181b'), rough: 0.35, metal: 0.8, env: 0.6 });
  const barrel = mk(ring(0.27, 0.2, 0.16, 0.46, 40), barrelM);
  const front = mk(ring(0.278, 0.232, 0.46, 0.5, 40), alu());
  const glassM = mat({ color: lin('#0a1230'), rough: 0.06, env: 0.7, coat: 1, coatRough: 0.02 });
  const gl = mk(cyl(0.2, 0.01, 40), glassM);
  gl.position.z = 0.43;
  const inner = mk(ring(0.2, 0.11, 0.4, 0.43, 36), mat({ color: lin('#0d0e12'), rough: 0.5, env: 0.2 }));
  const finder = mk(box(0.2, 0.09, 0.02), mat({ color: lin('#0c1220'), rough: 0.1, env: 0.6, coat: 1 }));
  finder.position.set(-0.3, 0.66, 0.182);
  const dial = mk(cyl(0.09, 0.06, 24), alu());
  up(dial);
  dial.position.set(-0.08, 0.775, 0);
  const shutter = mk(cyl(0.05, 0.05, 16), brass());
  up(shutter);
  shutter.position.set(0.34, 0.77, 0.02);
  const dot = mk(cyl(0.03, 0.004, 16), mat({ color: lin('#c23b2e'), rough: 0.4, env: 0.3 }));
  dot.position.set(0.38, 0.52, 0.182);
  root.add(body, top, bottom, barrel, front, gl, inner, finder, dial, shutter, dot);
  return root;
}

// ------------------------------------------------------------------ tripod stand
/** How the phone sits on the stand: bottom edge at height y0, leaning back by th. */
export const SEAT = { th: 0.12, y0: 0.36, z0: 0.06 };
/** A table tripod with a clamp that holds the phone by its sides. */
export function buildStand() {
  const root = new THREE.Group();
  const blk = mat({ color: lin('#1d1e22'), rough: 0.38, metal: 0.85, env: 0.55 });
  const rub = plastic('#101113', { rough: 0.85 });
  const { th, y0, z0 } = SEAT;
  const hz = -0.11;
  const parts = [];
  const feet = [];
  for (const a of [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6]) {
    const f = [Math.cos(a) * 0.62, 0.035, hz + Math.sin(a) * 0.62];
    parts.push(seg([Math.cos(a) * 0.04, 0.3, hz + Math.sin(a) * 0.04], f, 0.028, 8));
    const foot = mk(cyl(0.045, 0.05, 12), rub);
    up(foot);
    foot.position.set(f[0], 0.025, f[2]);
    feet.push(foot);
  }
  parts.push(seg([0, 0.24, hz], [0, 0.74, hz], 0.042, 12));
  const hub = mk(cyl(0.075, 0.1, 16), blk);
  up(hub);
  hub.position.set(0, 0.3, hz);
  root.add(mk(merged(parts), blk), hub, ...feet);
  const zc = (y) => z0 - (y - y0) * Math.tan(th);
  const back = rslab(0.62, 0.62, 0.035, 0.07, blk);
  back.position.set(0, 0.72, zc(0.72) - DIM.d / 2 / Math.cos(th) - 0.02);
  back.rotation.x = -th;
  const ledge = mk(box(0.5, 0.03, 0.2), blk);
  ledge.position.set(0, y0 - 0.016, zc(y0));
  const lip = mk(box(0.5, 0.07, 0.02), blk);
  lip.position.set(0, y0 + 0.02, zc(y0) + DIM.d / 2 + 0.012);
  root.add(back, ledge, lip);
  for (const sx of [-1, 1]) {
    const jaw = mk(box(0.035, 0.26, 0.17), blk);
    jaw.position.set(sx * (DIM.w / 2 + 0.018), y0 + 0.2, zc(y0 + 0.2));
    jaw.rotation.x = -th;
    root.add(jaw);
  }
  const knob = mk(cyl(0.04, 0.07, 14), brass());
  knob.rotation.y = Math.PI / 2;
  knob.position.set(0.345, 0.72, zc(0.72) - 0.09);
  root.add(knob);
  return root;
}
/** Put a phone on the stand. */
export function seatPhone(ph) {
  const { th, y0, z0 } = SEAT;
  ph.rotation.set(-th, 0, 0);
  ph.position.set(0, y0 + (DIM.h / 2) * Math.cos(th), z0 - (DIM.h / 2) * Math.sin(th));
  return ph;
}

// ------------------------------------------------------------------ vase of flowers (the photo subject)
/** The subject of every photo in this video: a cream vase with a red, a yellow and a white flower. */
export function buildVase() {
  const root = new THREE.Group();
  const vase = mk(
    lathe(
      [
        [0, 0],
        [0.17, 0],
        [0.24, 0.05],
        [0.28, 0.2],
        [0.25, 0.4],
        [0.14, 0.58],
        [0.1, 0.68],
        [0.13, 0.74],
        [0.11, 0.74],
        [0.08, 0.68],
        [0, 0.68],
      ],
      32,
    ),
    ceramic('#ece4d5'),
  );
  up(vase);
  root.add(vase);
  const band = mk(ring(0.272, 0.25, 0.27, 0.3, 32), ceramic('#3f6fa8'));
  up(band);
  root.add(band);
  const stems = [];
  const leafM = plastic('#4f7a55', { rough: 0.6, env: 0.1 });
  for (const [fx, fy, hex] of [
    [-0.2, 1.3, '#e2574c'],
    [0.02, 1.48, '#f2c14e'],
    [0.22, 1.26, '#f6f1e7'],
  ]) {
    stems.push(seg([fx * 0.15, 0.66, 0], [fx, fy - 0.05, 0.02], 0.014, 5));
    const pm = plastic(hex, { rough: 0.55, env: 0.15 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const petal = mk(ellipsoid(0.05, 0.085, 10, 6), pm);
      petal.position.set(fx + Math.cos(a) * 0.075, fy + Math.sin(a) * 0.075, 0.03);
      // the long axis (z of the lathe) lies in the XY plane and points away from the centre
      petal.rotation.order = 'ZXY';
      petal.rotation.x = Math.PI / 2;
      petal.rotation.z = a + Math.PI / 2;
      root.add(petal);
    }
    const core = mk(ellipsoid(0.045, 0.03, 10, 6), plastic('#b5651d', { rough: 0.7 }));
    core.position.set(fx, fy, 0.06);
    root.add(core);
  }
  root.add(mk(merged(stems), leafM));
  for (const [x, y, r] of [
    [-0.12, 0.95, 0.9],
    [0.13, 1.02, -0.8],
  ]) {
    const leaf = mk(ellipsoid(0.05, 0.13, 10, 6), leafM);
    leaf.position.set(x, y, 0.02);
    leaf.rotation.order = 'ZXY';
    leaf.rotation.x = Math.PI / 2;
    leaf.rotation.z = r;
    root.add(leaf);
  }
  return root;
}

// ------------------------------------------------------------------ cards on easels
/** A card that stands on a small wooden easel, leaning back. Returns { root, card }. */
function easelCard(w, h, lean = 0.26, hex = '#8a6a4a') {
  const root = new THREE.Group();
  const wm = wood(hex);
  const card = new THREE.Group();
  card.position.y = 0.045;
  card.rotation.x = -lean;
  root.add(card);
  const slab = rslab(w, h, 0.014, 0.02, paper('#f6f2e9'));
  slab.position.y = h / 2;
  card.add(slab);
  const parts = [];
  for (const sx of [-1, 1]) parts.push(seg([sx * w * 0.3, 0.03, 0.1], [sx * w * 0.3, 0.03, -0.06], 0.025, 6));
  parts.push(seg([-w * 0.3, 0.03, -0.06], [w * 0.3, 0.03, -0.06], 0.025, 6));
  parts.push(seg([0, 0.03, -0.08], [0, h * 0.72 * Math.cos(lean), -h * 0.72 * Math.sin(lean) - 0.03], 0.02, 6));
  root.add(mk(merged(parts), wm));
  return { root, card };
}
/** The photo print on its easel; userData.set(tex) swaps the picture. */
export function buildPrint(photo) {
  const { root, card } = easelCard(1.4, 1.06);
  const pm = mat({ tex: photo, rough: 0.32, env: 0.25, coat: 0.35, coatRough: 0.12 });
  const q = mk(quad(1.28, 0.94), pm);
  q.position.set(0, 0.53, 0.0085);
  card.add(q);
  root.userData = {
    set(t) {
      pm.tex = t;
    },
  };
  return root;
}
/** The card of the service centre. */
export function buildServiceCard() {
  const { root, card } = easelCard(1.2, 0.86, 0.24, '#5d4634');
  const q = mk(
    quad(1.14, 0.8),
    mat({
      tex: tex(
        cv(456, 320, (g, w, h) => {
          g.fillStyle = '#f6f2e9';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#161a22';
          g.fillRect(0, 0, w, 84);
          g.fillStyle = '#ffffff';
          g.font = '800 40px Inter';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('SERVIS RESMI', w / 2, 44);
          // wrench
          g.strokeStyle = '#c0392b';
          g.lineCap = 'round';
          g.lineWidth = 22;
          g.beginPath();
          g.moveTo(w / 2 - 44, 248);
          g.lineTo(w / 2 + 22, 166);
          g.stroke();
          g.fillStyle = '#c0392b';
          g.beginPath();
          g.arc(w / 2 + 42, 142, 38, 0, TAU);
          g.fill();
          g.fillStyle = '#f6f2e9';
          g.beginPath();
          g.moveTo(w / 2 + 42, 142);
          g.arc(w / 2 + 42, 142, 40, -1.15, -0.1);
          g.closePath();
          g.fill();
          g.fillStyle = '#3b4250';
          g.font = '700 24px Inter';
          g.fillText('Kamera · Lensa · Fokus', w / 2, 292);
        }),
      ),
      rough: 0.5,
      env: 0.12,
    }),
  );
  q.position.set(0, 0.43, 0.0085);
  card.add(q);
  return root;
}

/** A box of tissues with one tissue sticking out. */
export function buildTissue() {
  const root = new THREE.Group();
  const b = rslab(0.74, 0.46, 0.34, 0.05, paper('#e3d3bb'));
  b.position.y = 0.23;
  const band = mk(box(0.75, 0.12, 0.345), paper('#c9705a'));
  band.position.y = 0.2;
  const hole = mk(cyl(0.15, 0.004, 24), plastic('#3a3028', { rough: 0.9 }));
  up(hole);
  hole.scale.set(1.5, 1, 0.55);
  hole.position.y = 0.462;
  const ni = 10;
  const nj = 5;
  const P = [];
  for (let j = 0; j <= nj; j++)
    for (let i = 0; i <= ni; i++) {
      const a = (i / ni) * TAU;
      const u = j / nj;
      const r = 0.05 + u * 0.13 + Math.sin(a * 3) * 0.025 * u;
      P.push({ p: [Math.cos(a) * r * 1.3, 0.44 + u * 0.3, Math.sin(a) * r * 0.6], n: [Math.cos(a) * 0.6, 0.3, Math.sin(a)], uv: [i / ni, u] });
    }
  const tissue = mk(gridGeo(P, ni, nj), paper('#fbfaf6', { double: true }));
  root.add(b, band, hole, tissue);
  return root;
}

// ------------------------------------------------------------------ sand timer
/** An hourglass; userData.spin turns it over (rotation about z). */
export function buildTimer() {
  const root = new THREE.Group();
  const spin = new THREE.Group();
  spin.position.y = 0.48;
  root.add(spin);
  const w = wood('#a9774a');
  for (const y of [-0.445, 0.445]) {
    const cap = mk(cyl(0.3, 0.07, 28), w);
    up(cap);
    cap.position.y = y;
    spin.add(cap);
  }
  const posts = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    posts.push(seg([Math.cos(a) * 0.25, -0.41, Math.sin(a) * 0.25], [Math.cos(a) * 0.25, 0.41, Math.sin(a) * 0.25], 0.02, 6));
  }
  spin.add(mk(merged(posts), w));
  const gl = mk(
    lathe(
      [
        [0.19, -0.41],
        [0.235, -0.3],
        [0.2, -0.14],
        [0.05, -0.02],
        [0.05, 0.02],
        [0.2, 0.14],
        [0.235, 0.3],
        [0.19, 0.41],
      ],
      28,
    ),
    glass(),
  );
  up(gl);
  spin.add(gl);
  const sandM = paper('#e2b45f');
  const low = mk(
    lathe(
      [
        [0, -0.405],
        [0.18, -0.405],
        [0.03, -0.2],
        [0, -0.2],
      ],
      20,
    ),
    sandM,
  );
  up(low);
  const high = mk(
    lathe(
      [
        [0.03, 0.03],
        [0.16, 0.17],
        [0, 0.17],
      ],
      20,
    ),
    sandM,
  );
  up(high);
  spin.add(low, high);
  root.userData = { spin };
  return root;
}

// ------------------------------------------------------------------ the six lens caps
export const CAP = { R: 0.21, gap: 0.46 };
/** A numbered lens cap that stands on its edge; userData.lit(k, hex) lights its rim. The back shows a question mark. */
export function buildCap(n) {
  const root = new THREE.Group();
  const { R } = CAP;
  const disc = mk(cyl(R, 0.07, 36), plastic('#17181b', { rough: 0.5, env: 0.25 }));
  disc.position.set(0, R, 0);
  const rim = mk(ring(R + 0.004, R - 0.02, 0.02, 0.036, 40), plastic('#222327', { rough: 0.7, bump: { k: 90, a: 0.25, axis: 'y' } }));
  rim.position.set(0, R, 0);
  const OFF = lin('#2c2e33');
  const litM = mat({ color: OFF, rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const lit = mk(ring(R - 0.022, R - 0.052, 0.036, 0.04, 40), litM);
  lit.position.set(0, R, 0);
  const litB = mk(ring(R - 0.022, R - 0.052, -0.04, -0.036, 40), litM);
  litB.position.set(0, R, 0);
  const rimB = mk(ring(R + 0.004, R - 0.02, -0.036, -0.02, 40), rim.material);
  rimB.position.set(0, R, 0);
  const glyph = (str) =>
    tex(
      cv(128, 128, (g) => {
        g.clearRect(0, 0, 128, 128);
        g.fillStyle = '#f4f1ea';
        g.font = '800 96px Inter';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(str, 64, 70);
      }),
    );
  const faceM = mat({ tex: glyph(String(n)), texAlpha: true, rough: 0.6, env: 0.05 });
  const face = mk(quad(0.25, 0.25), faceM);
  face.position.set(0, R, 0.037);
  const back = mk(quad(0.25, 0.25), mat({ tex: glyph('?'), texAlpha: true, rough: 0.6, env: 0.05 }));
  back.rotation.y = Math.PI;
  back.position.set(0, R, -0.037);
  root.add(disc, rim, rimB, lit, litB, face, back);
  root.userData = {
    lit(k, hex = '#ffd166') {
      const c = lin(hex);
      litM.emissive = c.map((v) => v * 1.6 * k);
      litM.color = k > 0.02 ? c.map((v) => v * (0.25 + 0.75 * k)) : OFF;
    },
  };
  root.userData.lit(0);
  return root;
}

// ------------------------------------------------------------------ microfiber cloth
/** A folded microfiber cloth: its front (+z) is the side that wipes. */
export function buildCloth() {
  const root = new THREE.Group();
  const m = mat({
    tex: tex(
      cv(384, 288, (g, w, h) => {
        g.fillStyle = '#6fa9de';
        g.fillRect(0, 0, w, h);
        const rnd = seeded(3);
        for (let i = 0; i < 9000; i++) {
          g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '20,50,90'},${0.04 + rnd() * 0.06})`;
          g.fillRect(rnd() * w, rnd() * h, 2, 2);
        }
        g.strokeStyle = 'rgba(255,255,255,0.55)';
        g.lineWidth = 3;
        g.setLineDash([10, 8]);
        g.strokeRect(14, 14, w - 28, h - 28);
      }),
    ),
    tint: true,
    rough: 0.97,
    env: 0.02,
    bump: { k: 320, a: 0.1, axis: 'y' },
  });
  const a = rslab(0.62, 0.48, 0.04, 0.06, m);
  const b = rslab(0.5, 0.38, 0.035, 0.06, m);
  b.position.set(0.03, -0.02, 0.035);
  b.rotation.z = 0.12;
  root.add(a, b);
  return root;
}

// ------------------------------------------------------------------ lens dressing (decals and the protector)
// The three lenses on a 512 canvas that covers the camera island (0.46 wide), as seen from behind.
const LENS = [
  [155.8, 155.8, 93.5],
  [155.8, 356.2, 93.5],
  [356.2, 356.2, 78],
];
function decal(draw, hex = '#d9dde3') {
  const m = mat({ color: lin(hex), tex: tex(cv(512, 512, draw)), texAlpha: true, rough: 0.7, env: 0.15 });
  const hw = 0.23;
  const mesh = mk(quadN([hw, -hw, 0], [-hw, -hw, 0], [-hw, hw, 0], [hw, hw, 0], [0, 0, -1]), m);
  mesh.userData.noShadow = true;
  mesh.userData.set = (k) => {
    m.alpha = k;
    mesh.visible = k > 0.004;
  };
  mesh.userData.set(0);
  return mesh;
}
/** Fingerprints, a greasy smear and dust on the lens glass. */
export function buildSmudge() {
  return decal((g, w) => {
    g.clearRect(0, 0, w, w);
    const rnd = seeded(41);
    for (const [x, y, r] of LENS) {
      const gr = g.createRadialGradient(x, y, r * 0.1, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.36)');
      gr.addColorStop(0.7, 'rgba(255,255,255,0.24)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
    }
    g.save();
    g.beginPath();
    g.arc(LENS[0][0], LENS[0][1], LENS[0][2] * 0.92, 0, TAU);
    g.clip();
    g.translate(LENS[0][0] + 8, LENS[0][1] + 6);
    g.rotate(-0.4);
    g.strokeStyle = 'rgba(255,255,255,0.34)';
    g.lineWidth = 2.2;
    for (let i = 1; i < 17; i++) {
      g.beginPath();
      g.ellipse(0, 0, i * 5.2, i * 6.6, 0, -2.2 + rnd() * 0.5, 1.9 + rnd() * 0.5);
      g.stroke();
    }
    g.restore();
    g.save();
    g.beginPath();
    g.arc(LENS[1][0], LENS[1][1], LENS[1][2] * 0.92, 0, TAU);
    g.clip();
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(255,255,255,${0.08 + rnd() * 0.1})`;
      g.lineWidth = 3 + rnd() * 5;
      const y = LENS[1][1] - 70 + rnd() * 140;
      g.beginPath();
      g.moveTo(LENS[1][0] - 90, y + 18);
      g.bezierCurveTo(LENS[1][0] - 30, y - 22, LENS[1][0] + 30, y + 26, LENS[1][0] + 90, y - 14);
      g.stroke();
    }
    g.restore();
    for (let i = 0; i < 90; i++) {
      const [x, y, r] = LENS[i % 3];
      const a = rnd() * TAU;
      const d = Math.sqrt(rnd()) * r * 0.86;
      g.fillStyle = `rgba(255,255,255,${0.5 + rnd() * 0.45})`;
      g.beginPath();
      g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.8 + rnd() * 1.8, 0, TAU);
      g.fill();
    }
  });
}
/** Fine scratches on the lens glass. */
export function buildScratch() {
  return decal((g, w) => {
    g.clearRect(0, 0, w, w);
    const rnd = seeded(53);
    g.lineCap = 'round';
    for (const [x, y, r] of LENS) {
      g.save();
      g.beginPath();
      g.arc(x, y, r * 0.9, 0, TAU);
      g.clip();
      for (let i = 0; i < 10; i++) {
        const a = rnd() * TAU;
        const len = r * (0.4 + rnd() * 1.1);
        const off = (rnd() - 0.5) * r * 0.9;
        const x0 = x + Math.cos(a + 1.57) * off - (Math.cos(a) * len) / 2;
        const y0 = y + Math.sin(a + 1.57) * off - (Math.sin(a) * len) / 2;
        g.strokeStyle = `rgba(255,255,255,${0.45 + rnd() * 0.45})`;
        g.lineWidth = 0.9 + rnd() * 1.3;
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo(x0 + (Math.cos(a) * len) / 2 + (rnd() - 0.5) * 14, y0 + (Math.sin(a) * len) / 2 + (rnd() - 0.5) * 14, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len);
        g.stroke();
      }
      g.restore();
    }
  }, '#f2f4f7');
}
/** Dust spots inside the lens. */
export function buildDust() {
  return decal((g, w) => {
    g.clearRect(0, 0, w, w);
    const rnd = seeded(61);
    for (const [x, y, r] of LENS) {
      for (let i = 0; i < 7; i++) {
        const a = rnd() * TAU;
        const d = Math.sqrt(rnd()) * r * 0.7;
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d;
        const pr = 3 + rnd() * 7;
        const gr = g.createRadialGradient(px, py, 0, px, py, pr);
        gr.addColorStop(0, 'rgba(255,255,255,0.85)');
        gr.addColorStop(0.6, 'rgba(255,255,255,0.5)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr;
        g.beginPath();
        g.arc(px, py, pr, 0, TAU);
        g.fill();
      }
    }
  });
}
/** A crack in the lens glass. */
export function buildCrack() {
  return decal((g, w) => {
    g.clearRect(0, 0, w, w);
    const [x, y, r] = LENS[0];
    const rnd = seeded(77);
    g.save();
    g.beginPath();
    g.arc(x, y, r * 0.92, 0, TAU);
    g.clip();
    g.strokeStyle = 'rgba(255,255,255,0.92)';
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const cx = x + 14;
    const cy = y - 10;
    const rays = [];
    for (let i = 0; i < 9; i++) {
      let a = (i / 9) * TAU + rnd() * 0.4;
      const len = r * (0.7 + rnd() * 0.5);
      const pts = [[cx, cy]];
      let px = cx;
      let py = cy;
      for (let s = 0; s < 5; s++) {
        a += (rnd() - 0.5) * 0.5;
        px += (Math.cos(a) * len) / 5;
        py += (Math.sin(a) * len) / 5;
        pts.push([px, py]);
      }
      rays.push(pts);
      g.lineWidth = 2.2;
      g.beginPath();
      pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.stroke();
    }
    for (const u of [0.35, 0.62]) {
      g.lineWidth = 1.4;
      g.beginPath();
      rays.forEach((pts, k) => {
        const p = pts[Math.round(u * 5)];
        if (k) g.lineTo(p[0], p[1]);
        else g.moveTo(p[0], p[1]);
      });
      g.closePath();
      g.stroke();
    }
    g.restore();
  }, '#f4f6f8');
}
/**
 * A camera lens protector: a metal frame with three hazy glass discs. Its front (+z) faces outwards;
 * it is turned by half a turn when it is put on the phone, so the holes are mirrored in x.
 */
export function buildProtector() {
  const root = new THREE.Group();
  const circle = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * TAU) * r, cy + Math.sin((i / n) * TAU) * r]);
  const holes = [
    [-0.09, 0.09, 0.094],
    [-0.09, -0.09, 0.094],
    [0.09, -0.09, 0.08],
  ];
  const frame = mk(extrude(rrPath(0.5, 0.5, 0.13, 8), 0.014, { holes: holes.map(([x, y, r]) => circle(x, y, r)), z0: -0.007 }), mat({ color: lin('#2a2d34'), rough: 0.3, metal: 0.9, env: 0.6 }));
  const hazeM = mat({ color: lin('#c9d2da'), rough: 0.55, env: 0.5, alpha: 0.5, coat: 0.4, coatRough: 0.2, fresnel: 0.4 });
  root.add(frame);
  for (const [x, y, r] of holes) {
    const g = mk(cyl(r, 0.006, 32), hazeM);
    g.position.set(x, y, 0);
    g.userData.noShadow = true;
    root.add(g);
  }
  root.userData = { haze: hazeM };
  return root;
}

// ------------------------------------------------------------------ keys
/** A keyring with two keys, lying on the desk. */
export function buildKeys() {
  const root = new THREE.Group();
  const nickel = mat({ color: lin('#c9ced6'), rough: 0.25, metal: 1, env: 0.9 });
  const ringMesh = mk(ring(0.15, 0.128, -0.008, 0.008, 36), nickel);
  up(ringMesh);
  ringMesh.position.y = 0.012;
  root.add(ringMesh);
  const outline = [];
  const R = 0.075;
  for (let i = 0; i <= 22; i++) {
    const a = ((-60 + (i / 22) * 300) * Math.PI) / 180;
    outline.push([Math.cos(a) * R, Math.sin(a) * R]);
  }
  outline.push([-0.028, -0.07], [-0.028, -0.3], [0, -0.325], [0.028, -0.3], [0.028, -0.262], [0.012, -0.246], [0.028, -0.23], [0.028, -0.2], [0.012, -0.184], [0.028, -0.168], [0.028, -0.138], [0.014, -0.122], [0.028, -0.106], [0.028, -0.07]);
  const hole = Array.from({ length: 16 }, (_, i) => [Math.cos((i / 16) * TAU) * 0.024, 0.012 + Math.sin((i / 16) * TAU) * 0.024]);
  const keyGeo = extrude(outline, 0.016, { holes: [hole] });
  for (const [ang, m] of [
    [0.55, brass()],
    [-0.4, nickel],
  ]) {
    const k = new THREE.Group();
    k.rotation.y = ang;
    const mesh = mk(keyGeo, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0.02 + (ang > 0 ? 0 : 0.012), 0.142);
    k.add(mesh);
    root.add(k);
  }
  return root;
}

// ------------------------------------------------------------------ megapixel card
/** A card that flips from 12 MP to 50 MP; userData.spin turns it about the vertical axis. */
export function buildMpCard() {
  const root = new THREE.Group();
  const base = mk(box(0.5, 0.05, 0.22), wood('#8a6a4a'));
  base.position.y = 0.025;
  const post = mk(merged([seg([0, 0.05, 0], [0, 0.13, 0], 0.02, 8)]), wood('#8a6a4a'));
  root.add(base, post);
  const spin = new THREE.Group();
  spin.position.y = 0.45;
  root.add(spin);
  spin.add(rslab(0.98, 0.66, 0.035, 0.06, plastic('#f1ede4', { rough: 0.5, env: 0.12 })));
  const face = (txt, sub, bg, fg, mark) =>
    cv(392, 264, (g, w, h) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.fillStyle = fg;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '800 104px Inter';
      g.fillText(txt, w / 2, 112);
      g.font = '700 30px Inter';
      g.fillText(sub, w / 2, 204);
      if (mark) {
        g.fillStyle = mark;
        g.beginPath();
        g.arc(w - 52, 50, 26, 0, TAU);
        g.fill();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 7;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(w - 65, 51);
        g.lineTo(w - 55, 61);
        g.lineTo(w - 39, 41);
        g.stroke();
      }
    });
  const f1 = mk(quad(0.94, 0.62), mat({ tex: tex(face('12 MP', 'resolusi standar', '#e9e5dc', '#6c6f76')), rough: 0.45, env: 0.12 }));
  f1.position.z = 0.0185;
  const f2 = mk(quad(0.94, 0.62), mat({ tex: tex(face('50 MP', 'resolusi tertinggi', '#f6f2e9', '#161a22', '#2f9e6b')), rough: 0.45, env: 0.12 }));
  f2.rotation.y = Math.PI;
  f2.position.z = -0.0185;
  spin.add(f1, f2);
  root.userData = { spin };
  return root;
}

// ------------------------------------------------------------------ update arrow
/** A ring with a down arrow on a small foot; userData.set(k) lights it, userData.head bobs. */
export function buildUpdate() {
  const root = new THREE.Group();
  const base = mk(cyl(0.26, 0.05, 28), plastic('#1d1e22', { rough: 0.4, metal: 0.8, env: 0.5 }));
  up(base);
  base.position.y = 0.025;
  const post = mk(cyl(0.025, 0.34, 10), alu());
  up(post);
  post.position.y = 0.2;
  const m = mat({ color: lin('#b79cff'), rough: 0.4, env: 0.3, emissive: [0, 0, 0] });
  const head = new THREE.Group();
  head.position.y = 0.92;
  head.add(mk(ring(0.4, 0.33, -0.025, 0.025, 48), m));
  const arrow = [
    [-0.07, 0.22],
    [-0.07, -0.02],
    [-0.18, -0.02],
    [0, -0.24],
    [0.18, -0.02],
    [0.07, -0.02],
    [0.07, 0.22],
  ];
  head.add(mk(extrude(arrow, 0.05, { z0: -0.025 }), m));
  root.add(base, post, head);
  root.userData = {
    head,
    set(k) {
      m.emissive = lin('#b79cff').map((v) => v * 0.9 * k);
    },
  };
  return root;
}

// ------------------------------------------------------------------ loupe
/** A magnifying glass; the ring lies in the XY plane and looks along z. */
export function buildLoupe() {
  const root = new THREE.Group();
  const frame = mk(ring(0.3, 0.262, -0.022, 0.022, 48), brass());
  const lens = mk(cyl(0.262, 0.012, 40), glass({ alpha: 0.1 }));
  lens.userData.noShadow = true;
  const handle = mk(merged([seg([0, -0.3, 0], [0, -0.78, 0], 0.04, 10)]), wood('#6a4a35'));
  root.add(frame, lens, handle);
  return root;
}

// ------------------------------------------------------------------ fingertip
/** A fingertip: the tip is at the origin, the finger extends along -z (after the half turn inside). */
export function buildFinger() {
  const root = new THREE.Group();
  const skin = mat({ color: lin('#e8b99b'), rough: 0.56, env: 0.14, bump: { k: 500, a: 0.02 } });
  const prof = [
    [0, 0],
    [0.045, 0.012],
    [0.075, 0.05],
    [0.088, 0.12],
    [0.09, 0.8],
  ];
  const m = mk(lathe(prof, 18), skin);
  m.rotation.y = Math.PI;
  root.add(m);
  // the nail: a curved patch that hugs the top of the tip
  const rad = (z) => {
    for (let i = 1; i < prof.length; i++)
      if (z <= prof[i][1]) return lerp(prof[i - 1][0], prof[i][0], (z - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1]));
    return prof[prof.length - 1][0];
  };
  const ni = 8;
  const nj = 6;
  const P = [];
  for (let j = 0; j <= nj; j++)
    for (let i = 0; i <= ni; i++) {
      const a = lerp(-0.9, 0.9, i / ni);
      const z = lerp(0.02 + 0.035 * (a / 0.9) ** 2, 0.155, j / nj);
      const r = rad(z) + 0.004;
      P.push({ p: [Math.sin(a) * r, Math.cos(a) * r, z], n: [Math.sin(a), Math.cos(a), 0], uv: [i / ni, j / nj] });
    }
  const nail = mk(gridGeo(P, ni, nj), mat({ color: lin('#f8e3d9'), rough: 0.24, env: 0.35, coat: 0.7, coatRough: 0.08, double: true }));
  nail.rotation.y = Math.PI;
  root.add(nail);
  return root;
}
