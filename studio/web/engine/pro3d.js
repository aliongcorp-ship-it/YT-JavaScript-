// pro3d.js — software 3D renderer for product-style shots.
// Textured triangles, per-pixel lighting with a softbox studio (ray-traced area reflections),
// clearcoat, micro-normal detail, a thermal (false-colour) view, planar floor reflection,
// soft projected shadows and 2x2 supersampling. Geometry and transforms come from three.js.
import * as THREE from '../../node_modules/three/build/three.module.js';
export { THREE };

const TAU = Math.PI * 2;
const S2L = new Float32Array(256);
for (let i = 0; i < 256; i++) S2L[i] = Math.pow(i / 255, 2.2);
const L2S = new Uint8Array(4097);
for (let i = 0; i <= 4096; i++) L2S[i] = Math.round(255 * Math.pow(i / 4096, 1 / 2.2));
const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const sstep = (a, b, x) => {
  const t = c01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const imul = Math.imul;
/** Integer lattice hash -> [0, 1). */
const hash3 = (x, y, z) => {
  let h = imul(x | 0, 374761393) + imul(y | 0, 668265263) + imul(z | 0, 1274126177);
  h = imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};

export const lin = (hex) => {
  const c = new THREE.Color(hex);
  return [c.r, c.g, c.b];
};
export const tex = (canvas) => ({
  w: canvas.width,
  h: canvas.height,
  d: canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data,
});
export const mat = (o = {}) => ({
  color: o.color || [0.8, 0.8, 0.8],
  tex: o.tex || null,
  rough: o.rough ?? 0.5,
  metal: o.metal ?? 0,
  env: o.env ?? 0.3,
  emissive: o.emissive || [0, 0, 0],
  glow: o.glow ?? 0, // texture luminance adds to emission (screens, LEDs)
  tint: !!o.tint, // multiply the texture by the colour instead of replacing it
  alpha: o.alpha ?? 1,
  double: !!o.double,
  unlit: !!o.unlit,
  floor: o.floor || null,
  // --- studio v2
  coat: o.coat ?? 0, // clearcoat strength: a sharp glass-like reflection layer over the base
  coatRough: o.coatRough ?? 0.03,
  bump: o.bump || null, // micro detail: { k: cells per world unit, a: normal jitter, axis: 'x' | 'y' | 'z' }
  heat: o.heat ?? true, // takes part in the thermal view
  thermal: o.thermal ?? null, // per-material strength of the thermal view (0..1); null = follow the scene
  spec: o.spec ?? 1, // scale of the light highlights
  fresnel: o.fresnel ?? 0, // glass and water: edges and reflections stay visible on a see-through body
});

// Ironbow-style palette for the thermal view (linear RGB, 256 steps).
const THERM = new Float32Array(256 * 3);
const THERM_STOPS = [
  [0, 6, 6, 18],
  [0.18, 44, 12, 116],
  [0.38, 156, 20, 104],
  [0.56, 238, 72, 26],
  [0.76, 255, 188, 32],
  [1, 255, 250, 230],
];
for (let i = 0; i < 256; i++) {
  const t = i / 255;
  let j = 0;
  while (j < THERM_STOPS.length - 2 && t > THERM_STOPS[j + 1][0]) j++;
  const a = THERM_STOPS[j];
  const b = THERM_STOPS[j + 1];
  const k = c01((t - a[0]) / (b[0] - a[0]));
  for (let c = 0; c < 3; c++) THERM[i * 3 + c] = Math.pow((a[1 + c] + (b[1 + c] - a[1 + c]) * k) / 255, 2.2);
}
/** CSS colour of the thermal palette at t (0 cold .. 1 hot) — for legends and 2D graphics. */
export function thermalCss(t, alpha = 1) {
  const i = Math.round(c01(t) * 255) * 3;
  const f = (v) => Math.round(255 * Math.pow(c01(v), 1 / 2.2));
  return `rgba(${f(THERM[i])},${f(THERM[i + 1])},${f(THERM[i + 2])},${alpha})`;
}

// Studio softboxes: a plane (point c, normal n facing the set), in-plane axes a/b with half sizes, colour.
const SOFTBOXES = [
  { n: [0, -1, 0], c: [0, 7, 0.5], a: [1, 0, 0], b: [0, 0, 1], ha: 4.6, hb: 3.4, col: [2.5, 2.5, 2.6] }, // top
  { n: [1, 0, 0], c: [-8, 2.6, 2.5], a: [0, 1, 0], b: [0, 0, 1], ha: 3.6, hb: 1.0, col: [2.2, 1.95, 1.6] }, // warm strip
  { n: [-1, 0, 0], c: [8, 2.6, 1.5], a: [0, 1, 0], b: [0, 0, 1], ha: 3.6, hb: 1.0, col: [1.25, 1.55, 2.1] }, // cool strip
  { n: [0, 0, 1], c: [0, 3.2, -9], a: [1, 0, 0], b: [0, 1, 0], ha: 5.5, hb: 2.6, col: [1.4, 1.5, 1.9] }, // back rim
  { n: [0, 0, -1], c: [0, 2.5, 15], a: [1, 0, 0], b: [0, 1, 0], ha: 7, hb: 5, col: [0.32, 0.34, 0.4] }, // front fill
];

function G() {
  return { p: [], n: [], u: [] };
}
function tri(g, a, b, c) {
  for (const v of [a, b, c]) {
    g.p.push(v.x, v.y, v.z);
    g.n.push(v.nx, v.ny, v.nz);
    g.u.push(v.u, v.v);
  }
}
function build(g) {
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3));
  b.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3));
  b.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2));
  return b;
}

// Rounded-rectangle slab split into front face, back face and frame so each can take its own material.
export function slabParts(w, h, d, r, e = Math.min(r * 0.4, d * 0.45), seg = 8, bev = 3) {
  const hw = w / 2;
  const hh = h / 2;
  const per = [];
  const cs = [
    [hw - r, hh - r],
    [-hw + r, hh - r],
    [-hw + r, -hh + r],
    [hw - r, -hh + r],
  ];
  for (let c = 0; c < 4; c++)
    for (let i = 0; i <= seg; i++) {
      const a = ((c + i / seg) * Math.PI) / 2;
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      per.push([cs[c][0] + nx * r, cs[c][1] + ny * r, nx, ny]);
    }
  const N = per.length;
  const rings = [{ inset: e, z: d / 2, sn: 0, nz: 1 }];
  for (let j = 1; j <= bev; j++) {
    const ph = ((j / bev) * Math.PI) / 2;
    rings.push({ inset: e * (1 - Math.sin(ph)), z: d / 2 - e * (1 - Math.cos(ph)), sn: Math.sin(ph), nz: Math.cos(ph) });
  }
  rings.push({ inset: 0, z: -(d / 2 - e), sn: 1, nz: 0 });
  for (let j = bev - 1; j >= 0; j--) {
    const ph = ((j / bev) * Math.PI) / 2;
    rings.push({ inset: e * (1 - Math.sin(ph)), z: -(d / 2 - e * (1 - Math.cos(ph))), sn: Math.sin(ph), nz: -Math.cos(ph) });
  }
  const side = G();
  const front = G();
  const back = G();
  const pt = (ri, i, face) => {
    const R = rings[ri];
    const q = per[i % N];
    const x = q[0] - q[2] * R.inset;
    const y = q[1] - q[3] * R.inset;
    return { x, y, z: R.z, nx: q[2] * R.sn, ny: q[3] * R.sn, nz: R.nz, u: face === 'back' ? (hw - x) / w : (x + hw) / w, v: (hh - y) / h };
  };
  for (let ri = 0; ri < rings.length - 1; ri++)
    for (let i = 0; i < N; i++) {
      const a0 = pt(ri, i);
      const a1 = pt(ri, i + 1);
      const b0 = pt(ri + 1, i);
      const b1 = pt(ri + 1, i + 1);
      tri(side, a0, b0, a1);
      tri(side, a1, b0, b1);
    }
  const cf = { x: 0, y: 0, z: d / 2, nx: 0, ny: 0, nz: 1, u: 0.5, v: 0.5 };
  const cb = { x: 0, y: 0, z: -d / 2, nx: 0, ny: 0, nz: -1, u: 0.5, v: 0.5 };
  for (let i = 0; i < N; i++) {
    tri(front, cf, pt(0, i, 'front'), pt(0, i + 1, 'front'));
    tri(back, cb, pt(rings.length - 1, i + 1, 'back'), pt(rings.length - 1, i, 'back'));
  }
  return { front: build(front), back: build(back), side: build(side) };
}

export function box(w, h, d) {
  const g = G();
  const x = w / 2;
  const y = h / 2;
  const z = d / 2;
  const face = (a, b, c, e, n) => {
    const U = [
      [0, 1],
      [1, 1],
      [1, 0],
      [0, 0],
    ];
    const P = [a, b, c, e].map((p, i) => ({ x: p[0], y: p[1], z: p[2], nx: n[0], ny: n[1], nz: n[2], u: U[i][0], v: U[i][1] }));
    tri(g, P[0], P[1], P[2]);
    tri(g, P[0], P[2], P[3]);
  };
  face([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z], [0, 0, 1]);
  face([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z], [0, 0, -1]);
  face([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z], [1, 0, 0]);
  face([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z], [-1, 0, 0]);
  face([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z], [0, 1, 0]);
  face([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z], [0, -1, 0]);
  return build(g);
}

// Quad in the XY plane facing +Z (u right, v down).
export function quad(w, h) {
  return box(w, h, 0.0001);
}

// Cylinder along Z: cap at +h/2 (radius r2), wall down to -h/2 (radius r).
export function cyl(r, h, seg = 24, r2 = r) {
  const g = G();
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * TAU;
    const a1 = ((i + 1) / seg) * TAU;
    const c0 = Math.cos(a0);
    const s0 = Math.sin(a0);
    const c1 = Math.cos(a1);
    const s1 = Math.sin(a1);
    const P = (c, s, z, rr) => ({ x: c * rr, y: s * rr, z, nx: c, ny: s, nz: 0, u: 0.5 + c * 0.5, v: 0.5 - s * 0.5 });
    tri(g, { x: 0, y: 0, z: h / 2, nx: 0, ny: 0, nz: 1, u: 0.5, v: 0.5 }, P(c0, s0, h / 2, r2), P(c1, s1, h / 2, r2));
    tri(g, P(c0, s0, h / 2, r2), P(c0, s0, -h / 2, r), P(c1, s1, h / 2, r2));
    tri(g, P(c1, s1, h / 2, r2), P(c0, s0, -h / 2, r), P(c1, s1, -h / 2, r));
  }
  return build(g);
}

// Surface of revolution around Z. profile = [[r, z], ...] walked with the outside on the right
// (bottom centre -> out -> up -> in). Normals are smoothed across shallow bends and split at hard edges.
export function lathe(profile, seg = 32, crease = 0.7) {
  const g = G();
  const n = profile.length;
  const sn = [];
  for (let i = 0; i < n - 1; i++) {
    const dr = profile[i + 1][0] - profile[i][0];
    const dz = profile[i + 1][1] - profile[i][1];
    const l = Math.hypot(dr, dz) || 1;
    sn.push([dz / l, -dr / l]);
  }
  const vn = [];
  for (let i = 0; i < n; i++) {
    const a = sn[i - 1];
    const b = sn[i];
    if (a && b && a[0] * b[0] + a[1] * b[1] > crease) {
      const x = a[0] + b[0];
      const z = a[1] + b[1];
      const l = Math.hypot(x, z) || 1;
      vn.push([
        [x / l, z / l],
        [x / l, z / l],
      ]);
    } else vn.push([a || b, b || a]);
  }
  let len = 0;
  const cum = [0];
  for (let i = 1; i < n; i++) {
    len += Math.hypot(profile[i][0] - profile[i - 1][0], profile[i][1] - profile[i - 1][1]);
    cum.push(len);
  }
  for (let i = 0; i < n - 1; i++) {
    const r0 = profile[i][0];
    const z0 = profile[i][1];
    const r1 = profile[i + 1][0];
    const z1 = profile[i + 1][1];
    if (r0 < 1e-9 && r1 < 1e-9) continue;
    const n0 = vn[i][1];
    const n1 = vn[i + 1][0];
    const v0 = cum[i] / (len || 1);
    const v1 = cum[i + 1] / (len || 1);
    for (let k = 0; k < seg; k++) {
      const a0 = (k / seg) * TAU;
      const a1 = ((k + 1) / seg) * TAU;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);
      const A = { x: c0 * r0, y: s0 * r0, z: z0, nx: c0 * n0[0], ny: s0 * n0[0], nz: n0[1], u: k / seg, v: v0 };
      const B = { x: c1 * r0, y: s1 * r0, z: z0, nx: c1 * n0[0], ny: s1 * n0[0], nz: n0[1], u: (k + 1) / seg, v: v0 };
      const C = { x: c1 * r1, y: s1 * r1, z: z1, nx: c1 * n1[0], ny: s1 * n1[0], nz: n1[1], u: (k + 1) / seg, v: v1 };
      const D = { x: c0 * r1, y: s0 * r1, z: z1, nx: c0 * n1[0], ny: s0 * n1[0], nz: n1[1], u: k / seg, v: v1 };
      if (r0 > 1e-9) tri(g, A, B, C);
      if (r1 > 1e-9) tri(g, A, C, D);
    }
  }
  return build(g);
}

/** Ring (tube) around Z: outer radius r0, inner radius r1, from z0 to z1. */
export const ring = (r0, r1, z0, z1, seg = 32) =>
  lathe(
    [
      [r0, z0],
      [r0, z1],
      [r1, z1],
      [r1, z0],
      [r0, z0],
    ],
    seg,
  );

/** Spherical cap around Z: rim radius r at z0, rising by `rise` toward the axis. */
export const dome = (r, z0, rise, seg = 32, n = 8) => {
  const p = [];
  for (let i = 0; i <= n; i++) {
    const a = ((i / n) * Math.PI) / 2;
    p.push([r * Math.cos(a), z0 + rise * Math.sin(a)]);
  }
  return lathe(p, seg);
};

/** Rounded-rectangle outline as [x, y] points (counter-clockwise). */
export function rrPath(w, h, r, seg = 8, cx = 0, cy = 0) {
  const pts = [];
  const cs = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, 1],
    [-w / 2 + r, -h / 2 + r, 2],
    [w / 2 - r, -h / 2 + r, 3],
  ];
  for (const [x, y, c] of cs)
    for (let i = 0; i <= seg; i++) {
      const a = ((c + i / seg) * Math.PI) / 2;
      pts.push([cx + x + Math.cos(a) * r, cy + y + Math.sin(a) * r]);
    }
  return pts;
}

/**
 * Extrude a 2D outline ([[x, y], ...], counter-clockwise) along +Z from z0 by depth, with optional
 * holes. UVs are remapped to the outline's bounding box, so a canvas texture covers the part like a
 * top view (u right, v down).
 */
export function extrude(outline, depth, o = {}) {
  const shape = new THREE.Shape(outline.map((p) => new THREE.Vector2(p[0], p[1])));
  for (const h of o.holes || []) shape.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))));
  const bv = o.bevel || 0;
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bv > 0, bevelSize: bv, bevelThickness: bv, bevelSegments: o.bevelSegments ?? 2, curveSegments: 8, steps: 1 });
  geo.translate(0, 0, o.z0 ?? 0);
  const P = geo.attributes.position.array;
  const U = geo.attributes.uv.array;
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (let i = 0; i < P.length; i += 3) {
    x0 = Math.min(x0, P[i]);
    x1 = Math.max(x1, P[i]);
    y0 = Math.min(y0, P[i + 1]);
    y1 = Math.max(y1, P[i + 1]);
  }
  const sx = 1 / (x1 - x0 || 1);
  const sy = 1 / (y1 - y0 || 1);
  for (let i = 0, j = 0; i < P.length; i += 3, j += 2) {
    U[j] = o.flipU ? 1 - (P[i] - x0) * sx : (P[i] - x0) * sx;
    U[j + 1] = (y1 - P[i + 1]) * sy;
  }
  return geo;
}

const _nm = new THREE.Matrix3();
const _mi = new THREE.Matrix4();
const _v = new THREE.Vector3();
const STR = 11; // view xyz, world xyz, normal xyz, uv

export class Raster {
  constructor(W, H, ss = 2, makeCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }) {
    this.W = W;
    this.H = H;
    this.ss = ss;
    this.w = W * ss;
    this.h = H * ss;
    const n = this.w * this.h;
    this.col = new Float32Array(n * 3);
    this.al = new Float32Array(n);
    this.zb = new Float32Array(n);
    // shadow / mirror buffers are half resolution
    this.hw = W >> 1;
    this.hh = H >> 1;
    const m = this.hw * this.hh;
    this.rc = new Float32Array(m * 3);
    this.ra = new Float32Array(m);
    this.rz = new Float32Array(m);
    this.sh = new Float32Array(m);
    this.tmp = new Float32Array(m);
    this.cy = H * 0.45;
    this.near = 0.06;
    this.f = 1;
    this.cam = new THREE.Vector3(0, 2, 8);
    this.V = new THREE.Matrix4();
    this.setCamera([0, 2, 8], [0, 0, 0], 28);
    this.layer = makeCanvas(W, H);
    this.lctx = this.layer.getContext('2d');
    this.img = this.lctx.createImageData(W, H);
    this.key = { dir: norm([-0.5, 0.82, 0.5]), col: [1.3, 1.25, 1.18] };
    this.fill = { dir: norm([0.75, 0.3, 0.45]), col: [0.3, 0.36, 0.48] };
    this.rim = { dir: norm([0.2, 0.5, -0.85]), col: [0.9, 0.9, 1.0] };
    this.sky = [0.2, 0.22, 0.28];
    this.gnd = [0.05, 0.05, 0.07];
    this.exposure = 1.05;
    this.softboxes = SOFTBOXES;
    this._e = new Float32Array(3);
    // thermal view: 0 = normal shading, 1 = false colour from the heat sources below
    this.thermal = 0;
    this.thermalBase = 0.16;
    this.thermoIso = 0; // number of isotherm bands (0 = off)
    this.heat = []; // [{ x, y, z, r, t }] world-space sources, t = 0..1
    this.cap = 0;
    this.va = new Float32Array(STR * 3 * 64);
    this.pa = new Float32Array(STR * 3 * 64);
  }

  lights({ key, fill, rim, sky, gnd } = {}) {
    if (key) this.key = { dir: norm(key.dir), col: key.col };
    if (fill) this.fill = { dir: norm(fill.dir), col: fill.col };
    if (rim) this.rim = { dir: norm(rim.dir), col: rim.col };
    if (sky) this.sky = sky;
    if (gnd) this.gnd = gnd;
  }

  setCamera(pos, target, fov = 28) {
    this.cam.set(pos[0], pos[1], pos[2]);
    this.V.lookAt(this.cam, _v.set(target[0], target[1], target[2]), THREE.Object3D.DEFAULT_UP).setPosition(this.cam).invert();
    this.f = this.H / 2 / Math.tan((fov * Math.PI) / 360);
  }

  // World point -> output pixel coordinates (plus depth).
  project(x, y, z) {
    const e = this.V.elements;
    const vx = e[0] * x + e[4] * y + e[8] * z + e[12];
    const vy = e[1] * x + e[5] * y + e[9] * z + e[13];
    const vz = e[2] * x + e[6] * y + e[10] * z + e[14];
    const iw = -1 / vz;
    return { x: this.W / 2 + vx * iw * this.f, y: this.cy - vy * iw * this.f, z: -vz, vis: vz < -this.near };
  }

  clear() {
    this.col.fill(0);
    this.al.fill(0);
    this.zb.fill(0);
  }

  _blur(a, r) {
    const W = this.hw;
    const H = this.hh;
    const t = this.tmp;
    const k = 1 / (2 * r + 1);
    for (let y = 0; y < H; y++) {
      const o = y * W;
      let s = 0;
      for (let x = -r; x <= r; x++) s += a[o + Math.min(W - 1, Math.max(0, x))];
      for (let x = 0; x < W; x++) {
        t[o + x] = s * k;
        s += a[o + Math.min(W - 1, x + r + 1)] - a[o + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += t[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (let y = 0; y < H; y++) {
        a[y * W + x] = s * k;
        s += t[Math.min(H - 1, y + r + 1) * W + x] - t[Math.max(0, y - r) * W + x];
      }
    }
  }

  _transform(mesh, pass, floorY) {
    const g = mesh.geometry;
    const P = g.attributes.position.array;
    const N = g.attributes.normal.array;
    const U = g.attributes.uv.array;
    const n = P.length / 3;
    if (this.cap < n) {
      this.cap = n * 2;
      this.va = new Float32Array(this.cap * STR);
    }
    const va = this.va;
    const Mw = mesh.matrixWorld.elements;
    const nm = _nm.getNormalMatrix(mesh.matrixWorld).elements;
    const Ve = this.V.elements;
    const L = this.key.dir;
    for (let i = 0; i < n; i++) {
      const x = P[i * 3];
      const y = P[i * 3 + 1];
      const z = P[i * 3 + 2];
      let wx = Mw[0] * x + Mw[4] * y + Mw[8] * z + Mw[12];
      let wy = Mw[1] * x + Mw[5] * y + Mw[9] * z + Mw[13];
      let wz = Mw[2] * x + Mw[6] * y + Mw[10] * z + Mw[14];
      let nx = nm[0] * N[i * 3] + nm[3] * N[i * 3 + 1] + nm[6] * N[i * 3 + 2];
      let ny = nm[1] * N[i * 3] + nm[4] * N[i * 3 + 1] + nm[7] * N[i * 3 + 2];
      let nz = nm[2] * N[i * 3] + nm[5] * N[i * 3 + 1] + nm[8] * N[i * 3 + 2];
      if (pass === 3) {
        // project onto the floor along the key light
        const k = (wy - floorY) / L[1];
        wx -= L[0] * k;
        wy = floorY;
        wz -= L[2] * k;
      } else if (pass === 1) {
        wy = 2 * floorY - wy;
        ny = -ny;
      }
      const o = i * STR;
      va[o] = Ve[0] * wx + Ve[4] * wy + Ve[8] * wz + Ve[12];
      va[o + 1] = Ve[1] * wx + Ve[5] * wy + Ve[9] * wz + Ve[13];
      va[o + 2] = Ve[2] * wx + Ve[6] * wy + Ve[10] * wz + Ve[14];
      va[o + 3] = wx;
      va[o + 4] = wy;
      va[o + 5] = wz;
      va[o + 6] = nx;
      va[o + 7] = ny;
      va[o + 8] = nz;
      va[o + 9] = U[i * 2];
      va[o + 10] = U[i * 2 + 1];
    }
    return n;
  }

  // pass: 0 main, 1 mirror (half res), 3 shadow (half res)
  _mesh(mesh, pass, floorY) {
    const m = mesh.material;
    const n = this._transform(mesh, pass, floorY);
    // inverse model matrix: micro detail (bump) is anchored to the object, not to the world
    this._miE = _mi.copy(mesh.matrixWorld).invert().elements;
    const va = this.va;
    const pa = this.pa;
    const near = -this.near;
    const half = pass !== 0;
    const sc = half ? 0.5 : this.ss;
    const cx = (this.W / 2) * sc;
    const cy = this.cy * sc;
    const f = this.f * sc;
    const zb = pass === 0 ? this.zb : pass === 1 ? this.rz : null;
    const col = pass === 0 ? this.col : pass === 1 ? this.rc : null;
    const al = pass === 0 ? this.al : pass === 1 ? this.ra : this.sh;
    const bw = half ? this.hw : this.w;
    const bh = half ? this.hh : this.h;
    const depthTest = pass !== 3;
    const shv = mesh.userData.shadow ?? 1;
    const cam = this.cam;
    for (let t = 0; t < n; t += 3) {
      const i0 = t * STR;
      let i1 = (t + 1) * STR;
      let i2 = (t + 2) * STR;
      const z0 = va[i0 + 2];
      const z1 = va[i1 + 2];
      const z2 = va[i2 + 2];
      if (z0 > near && z1 > near && z2 > near) continue;
      let cnt = 3;
      if (z0 > near || z1 > near || z2 > near) {
        // clip against the near plane
        cnt = 0;
        const ids = [i0, i1, i2];
        for (let k = 0; k < 3; k++) {
          const a = ids[k];
          const b = ids[(k + 1) % 3];
          const za = va[a + 2];
          const zbk = va[b + 2];
          if (za <= near) for (let c = 0; c < STR; c++) pa[cnt * STR + c] = va[a + c];
          if (za <= near) cnt++;
          if (za <= near !== zbk <= near) {
            const u = (near - za) / (zbk - za);
            for (let c = 0; c < STR; c++) pa[cnt * STR + c] = va[a + c] + (va[b + c] - va[a + c]) * u;
            cnt++;
          }
        }
        if (cnt < 3) continue;
      } else {
        for (let c = 0; c < STR; c++) {
          pa[c] = va[i0 + c];
          pa[STR + c] = va[i1 + c];
          pa[2 * STR + c] = va[i2 + c];
        }
      }
      // screen positions
      for (let k = 0; k < cnt; k++) {
        const o = k * STR;
        const iw = -1 / pa[o + 2];
        pa[o] = cx + pa[o] * iw * f;
        pa[o + 1] = cy - pa[o + 1] * iw * f;
      }
      for (let k = 1; k < cnt - 1; k++) {
        const a = 0;
        const b = k * STR;
        const c = (k + 1) * STR;
        const area = (pa[b] - pa[a]) * (pa[c + 1] - pa[a + 1]) - (pa[c] - pa[a]) * (pa[b + 1] - pa[a + 1]);
        if (area === 0) continue;
        if (pass === 1) {
          if (area <= 0 && !m.double) continue;
        } else if (pass === 0 && area >= 0 && !m.double) continue;
        const iw0 = -1 / pa[a + 2];
        const iw1 = -1 / pa[b + 2];
        const iw2 = -1 / pa[c + 2];
        let x0 = Math.max(0, Math.floor(Math.min(pa[a], pa[b], pa[c])));
        let x1 = Math.min(bw - 1, Math.ceil(Math.max(pa[a], pa[b], pa[c])));
        let y0 = Math.max(0, Math.floor(Math.min(pa[a + 1], pa[b + 1], pa[c + 1])));
        let y1 = Math.min(bh - 1, Math.ceil(Math.max(pa[a + 1], pa[b + 1], pa[c + 1])));
        if (x1 < x0 || y1 < y0) continue;
        const ia = 1 / area;
        // barycentric weights: wa for vertex a (edge b->c), wb for b (edge c->a), wc for c (edge a->b)
        const A0 = (pa[b + 1] - pa[c + 1]) * ia;
        const B0 = (pa[c] - pa[b]) * ia;
        const A1 = (pa[c + 1] - pa[a + 1]) * ia;
        const B1 = (pa[a] - pa[c]) * ia;
        const A2 = (pa[a + 1] - pa[b + 1]) * ia;
        const B2 = (pa[b] - pa[a]) * ia;
        for (let y = y0; y <= y1; y++) {
          const py = y + 0.5;
          let w0 = (py - pa[b + 1]) * B0 + (x0 + 0.5 - pa[b]) * A0;
          let w1 = (py - pa[c + 1]) * B1 + (x0 + 0.5 - pa[c]) * A1;
          let w2 = (py - pa[a + 1]) * B2 + (x0 + 0.5 - pa[a]) * A2;
          let idx = y * bw + x0;
          for (let x = x0; x <= x1; x++, idx++, w0 += A0, w1 += A1, w2 += A2) {
            if (w0 < 0 || w1 < 0 || w2 < 0) continue;
            const iw = w0 * iw0 + w1 * iw1 + w2 * iw2;
            if (depthTest && iw <= zb[idx]) continue;
            if (pass === 3) {
              // a see-through prop can cast a lighter shadow: mesh.userData.shadow = 0..1
              if (shv > al[idx]) al[idx] = shv;
              continue;
            }
            const q = 1 / iw;
            const k0 = w0 * iw0 * q;
            const k1 = w1 * iw1 * q;
            const k2 = w2 * iw2 * q;
            const wx = k0 * pa[a + 3] + k1 * pa[b + 3] + k2 * pa[c + 3];
            const wy = k0 * pa[a + 4] + k1 * pa[b + 4] + k2 * pa[c + 4];
            const wz = k0 * pa[a + 5] + k1 * pa[b + 5] + k2 * pa[c + 5];
            let nx = k0 * pa[a + 6] + k1 * pa[b + 6] + k2 * pa[c + 6];
            let ny = k0 * pa[a + 7] + k1 * pa[b + 7] + k2 * pa[c + 7];
            let nz = k0 * pa[a + 8] + k1 * pa[b + 8] + k2 * pa[c + 8];
            let nl = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz || 1);
            nx *= nl;
            ny *= nl;
            nz *= nl;
            const u = k0 * pa[a + 9] + k1 * pa[b + 9] + k2 * pa[c + 9];
            const v = k0 * pa[a + 10] + k1 * pa[b + 10] + k2 * pa[c + 10];
            this._shade(idx, pass, m, wx, wy, wz, nx, ny, nz, u, v, x, y);
            if (depthTest) zb[idx] = iw;
          }
        }
      }
    }
  }

  // Radiance of the studio seen along a reflection ray from (px, py, pz); edges soften with roughness.
  _env(px, py, pz, rx, ry, rz, rough, out) {
    const hz = Math.exp(-ry * ry * 40) * 0.1;
    const up = ry * 0.5 + 0.5;
    let r = this.gnd[0] + (this.sky[0] - this.gnd[0]) * up + hz * 0.8;
    let g = this.gnd[1] + (this.sky[1] - this.gnd[1]) * up + hz * 0.9;
    let b = this.gnd[2] + (this.sky[2] - this.gnd[2]) * up + hz * 1.25;
    const s = 0.05 + rough * 3.2;
    const sb = this.softboxes;
    for (let i = 0; i < sb.length; i++) {
      const L = sb[i];
      const dn = rx * L.n[0] + ry * L.n[1] + rz * L.n[2];
      if (dn > -0.03) continue;
      const t = ((L.c[0] - px) * L.n[0] + (L.c[1] - py) * L.n[1] + (L.c[2] - pz) * L.n[2]) / dn;
      if (t <= 0) continue;
      const hx = px + rx * t - L.c[0];
      const hy = py + ry * t - L.c[1];
      const hz2 = pz + rz * t - L.c[2];
      const u = hx * L.a[0] + hy * L.a[1] + hz2 * L.a[2];
      const v = hx * L.b[0] + hy * L.b[1] + hz2 * L.b[2];
      const au = u < 0 ? -u : u;
      const av = v < 0 ? -v : v;
      if (au > L.ha + s || av > L.hb + s) continue;
      const k = (1 - sstep(L.ha - s, L.ha + s, au)) * (1 - sstep(L.hb - s, L.hb + s, av));
      r += L.col[0] * k;
      g += L.col[1] * k;
      b += L.col[2] * k;
    }
    out[0] = r;
    out[1] = g;
    out[2] = b;
  }

  _shade(idx, pass, m, wx, wy, wz, nx, ny, nz, u, v, sx, sy) {
    const col = pass === 0 ? this.col : this.rc;
    const al = pass === 0 ? this.al : this.ra;
    const o = idx * 3;
    if (m.floor) {
      const F = m.floor;
      const dx = wx - F.cx;
      const dz = wz - F.cz;
      const dist = Math.sqrt(dx * dx + dz * dz);
      let a = (1 - sstep(F.r0, F.r1, dist)) * F.alpha;
      if (a <= 0.003) return;
      let r = F.color[0];
      let g = F.color[1];
      let b = F.color[2];
      if (F.tex) {
        const T = F.tex;
        const k2 = F.uvScale || 1;
        if (F.mips) {
          // Mip-mapped floor texture: the footprint of this sample on a grazing floor picks the level,
          // so thin lines (a cutting-mat grid) do not shimmer or moire in the distance.
          const ex = wx - this.cam.x;
          const ey = wy - this.cam.y;
          const ez = wz - this.cam.z;
          const dist = Math.sqrt(ex * ex + ey * ey + ez * ez);
          const sinT = Math.max(0.22, -ey / dist);
          const ratio = (dist * F.texels) / (this.f * sinT);
          let L = Math.log2(ratio > 1 ? ratio : 1) + 0.4;
          const top = F.mips.length - 1;
          if (L > top) L = top;
          const l0 = L | 0;
          const l1 = l0 < top ? l0 + 1 : top;
          const fr = L - l0;
          let r0 = 0;
          let g0 = 0;
          let b0 = 0;
          for (let pass = 0; pass < 2; pass++) {
            const M = F.mips[pass ? l1 : l0];
            let tx = Math.floor(u * M.w * k2) % M.w;
            let ty = Math.floor(v * M.h * k2) % M.h;
            if (tx < 0) tx += M.w;
            if (ty < 0) ty += M.h;
            const p = (ty * M.w + tx) * 4;
            const w = pass ? fr : 1 - fr;
            r0 += S2L[M.d[p]] * w;
            g0 += S2L[M.d[p + 1]] * w;
            b0 += S2L[M.d[p + 2]] * w;
            if (l0 === l1) break;
          }
          r *= r0;
          g *= g0;
          b *= b0;
        } else {
          let tx = Math.floor(u * T.w * k2) % T.w;
          let ty = Math.floor(v * T.h * k2) % T.h;
          if (tx < 0) tx += T.w;
          if (ty < 0) ty += T.h;
          const p = (ty * T.w + tx) * 4;
          r *= S2L[T.d[p]];
          g *= S2L[T.d[p + 1]];
          b *= S2L[T.d[p + 2]];
        }
      }
      // lighting on the floor (normal up)
      const kd = Math.max(0, this.key.dir[1]);
      const hx = Math.min(this.hw - 1, ((sx * this.hw) / this.w) | 0);
      const hy = Math.min(this.hh - 1, ((sy * this.hh) / this.h) | 0);
      const sh = this.sh[hy * this.hw + hx] * (F.shadow ?? 0.7);
      const lit = 0.55 + 0.6 * kd * (1 - sh);
      r *= lit;
      g *= lit;
      b *= lit;
      // planar reflection + fresnel
      const vx = this.cam.x - wx;
      const vy = this.cam.y - wy;
      const vz = this.cam.z - wz;
      const vl = 1 / Math.sqrt(vx * vx + vy * vy + vz * vz);
      const ndv = Math.max(0, vy * vl);
      const fres = 0.06 + 0.94 * Math.pow(1 - ndv, 3);
      const k = (F.reflect ?? 0.5) * (0.25 + 0.75 * fres);
      const ri = hy * this.hw + hx;
      const Af = m.alpha * a;
      const ar = this.ra[ri] * k;
      if (ar > 0.002) {
        const w = Af * (1 - ar);
        r = r * w + this.rc[ri * 3] * ar;
        g = g * w + this.rc[ri * 3 + 1] * ar;
        b = b * w + this.rc[ri * 3 + 2] * ar;
        a = Af + ar * (1 - Af);
      } else {
        r *= Af;
        g *= Af;
        b *= Af;
        a = Af;
      }
      col[o] = col[o] * (1 - a) + r;
      col[o + 1] = col[o + 1] * (1 - a) + g;
      col[o + 2] = col[o + 2] * (1 - a) + b;
      al[idx] = al[idx] + a * (1 - al[idx]);
      return;
    }
    let r = m.color[0];
    let g = m.color[1];
    let b = m.color[2];
    let gr = 0;
    let gg = 0;
    let gb = 0;
    if (m.tex) {
      const T = m.tex;
      const fx = u * T.w - 0.5;
      const fy = v * T.h - 0.5;
      let x0 = Math.floor(fx);
      let y0 = Math.floor(fy);
      const ax = fx - x0;
      const ay = fy - y0;
      let x1 = x0 + 1;
      let y1 = y0 + 1;
      x0 = x0 < 0 ? 0 : x0 >= T.w ? T.w - 1 : x0;
      x1 = x1 < 0 ? 0 : x1 >= T.w ? T.w - 1 : x1;
      y0 = y0 < 0 ? 0 : y0 >= T.h ? T.h - 1 : y0;
      y1 = y1 < 0 ? 0 : y1 >= T.h ? T.h - 1 : y1;
      const p00 = (y0 * T.w + x0) * 4;
      const p10 = (y0 * T.w + x1) * 4;
      const p01 = (y1 * T.w + x0) * 4;
      const p11 = (y1 * T.w + x1) * 4;
      const w00 = (1 - ax) * (1 - ay);
      const w10 = ax * (1 - ay);
      const w01 = (1 - ax) * ay;
      const w11 = ax * ay;
      const D = T.d;
      const ta = (D[p00 + 3] * w00 + D[p10 + 3] * w10 + D[p01 + 3] * w01 + D[p11 + 3] * w11) / 255;
      const tr = S2L[D[p00]] * w00 + S2L[D[p10]] * w10 + S2L[D[p01]] * w01 + S2L[D[p11]] * w11;
      const tg = S2L[D[p00 + 1]] * w00 + S2L[D[p10 + 1]] * w10 + S2L[D[p01 + 1]] * w01 + S2L[D[p11 + 1]] * w11;
      const tb = S2L[D[p00 + 2]] * w00 + S2L[D[p10 + 2]] * w10 + S2L[D[p01 + 2]] * w01 + S2L[D[p11 + 2]] * w11;
      if (m.tint) {
        // colour the texture: the base colour times the texture
        r *= 1 - ta + tr * ta;
        g *= 1 - ta + tg * ta;
        b *= 1 - ta + tb * ta;
      } else {
        r = r * (1 - ta) + tr * ta;
        g = g * (1 - ta) + tg * ta;
        b = b * (1 - ta) + tb * ta;
      }
      if (m.glow) {
        // the texture emits its own colour (screens, LEDs)
        const gk = ta * m.glow;
        gr = tr * gk;
        gg = tg * gk;
        gb = tb * gk;
      }
    }
    if (m.unlit) {
      const A = m.alpha;
      if (A >= 0.999) {
        col[o] = r + m.emissive[0] + gr;
        col[o + 1] = g + m.emissive[1] + gg;
        col[o + 2] = b + m.emissive[2] + gb;
        al[idx] = 1;
      } else {
        col[o] = col[o] * (1 - A) + (r + m.emissive[0] + gr) * A;
        col[o + 1] = col[o + 1] * (1 - A) + (g + m.emissive[1] + gg) * A;
        col[o + 2] = col[o + 2] * (1 - A) + (b + m.emissive[2] + gb) * A;
        al[idx] = al[idx] + A * (1 - al[idx]);
      }
      return;
    }
    let vx = this.cam.x - wx;
    let vy = this.cam.y - wy;
    let vz = this.cam.z - wz;
    const vl = 1 / Math.sqrt(vx * vx + vy * vy + vz * vz);
    vx *= vl;
    vy *= vl;
    vz *= vl;
    // micro detail: jitter the normal on a world-space lattice (satin sparkle, brushed lines, grain)
    if (m.bump) {
      const B = m.bump;
      const mi = this._miE;
      const lx = (mi[0] * wx + mi[4] * wy + mi[8] * wz + mi[12]) * B.k;
      const ly = (mi[1] * wx + mi[5] * wy + mi[9] * wz + mi[13]) * B.k;
      const lz = (mi[2] * wx + mi[6] * wy + mi[10] * wz + mi[14]) * B.k;
      let h1;
      let h2;
      if (B.axis === 'y') {
        const q = Math.floor(ly);
        h1 = hash3(q, 7, 13);
        h2 = hash3(q, 91, 29);
      } else if (B.axis === 'x') {
        const q = Math.floor(lx);
        h1 = hash3(q, 7, 13);
        h2 = hash3(q, 91, 29);
      } else {
        const qx = Math.floor(lx);
        const qy = Math.floor(ly);
        const qz = Math.floor(lz);
        h1 = hash3(qx, qy, qz);
        h2 = hash3(qx + 31, qy + 57, qz + 13);
      }
      // tangent frame
      let tx = nz;
      let ty = 0;
      let tz = -nx;
      let tl = Math.hypot(tx, tz);
      if (tl < 0.2) {
        tx = 0;
        ty = -nz;
        tz = ny;
        tl = Math.hypot(ty, tz);
      }
      tx /= tl || 1;
      ty /= tl || 1;
      tz /= tl || 1;
      const bx = ny * tz - nz * ty;
      const by = nz * tx - nx * tz;
      const bz = nx * ty - ny * tx;
      const j1 = (h1 - 0.5) * B.a;
      const j2 = (h2 - 0.5) * B.a;
      nx += tx * j1 + bx * j2;
      ny += ty * j1 + by * j2;
      nz += tz * j1 + bz * j2;
      const nl2 = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz || 1);
      nx *= nl2;
      ny *= nl2;
      nz *= nl2;
    }
    const ndv = Math.max(0, nx * vx + ny * vy + nz * vz);
    // hemisphere ambient + contact darkening near the floor
    const hem = ny * 0.5 + 0.5;
    const ao = 0.5 + 0.5 * c01((wy - this.floorY) / 0.7);
    let lr = (this.gnd[0] + (this.sky[0] - this.gnd[0]) * hem) * ao;
    let lg = (this.gnd[1] + (this.sky[1] - this.gnd[1]) * hem) * ao;
    let lb = (this.gnd[2] + (this.sky[2] - this.gnd[2]) * hem) * ao;
    let sr = 0;
    let sg = 0;
    let sb = 0;
    const sh = m.rough * m.rough * 180 + 6;
    const sI = ((1 - m.rough) * 1.2 + 0.05) * m.spec;
    for (let li = 0; li < 3; li++) {
      const L = li === 0 ? this.key : li === 1 ? this.fill : this.rim;
      const ndl = nx * L.dir[0] + ny * L.dir[1] + nz * L.dir[2];
      if (ndl <= 0) continue;
      const k = li === 0 ? ao : 1;
      lr += L.col[0] * ndl * k;
      lg += L.col[1] * ndl * k;
      lb += L.col[2] * ndl * k;
      if (li === 2 && ndl < 0.35) continue;
      const hx = L.dir[0] + vx;
      const hy = L.dir[1] + vy;
      const hz = L.dir[2] + vz;
      const hl = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz || 1);
      const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) * hl);
      const fr = 0.04 + 0.96 * Math.pow(1 - ndh, 5);
      const sp = Math.pow(ndh, sh) * sI * fr * (0.25 + 0.75 * ndl) * (li === 0 ? 1.6 : 1);
      sr += L.col[0] * sp;
      sg += L.col[1] * sp;
      sb += L.col[2] * sp;
    }
    // studio environment reflection: softboxes traced from the surface point
    const rx = 2 * ndv * nx - vx;
    const ry = 2 * ndv * ny - vy;
    const rz = 2 * ndv * nz - vz;
    const E = this._e;
    this._env(wx, wy, wz, rx, ry, rz, m.rough, E);
    const er = E[0];
    const eg = E[1];
    const eb = E[2];
    const fres = 0.04 + 0.96 * Math.pow(1 - ndv, 5);
    const mt = m.metal;
    // dielectrics reflect little head-on (Fresnel); metals reflect most of the studio
    const fenv = (0.04 + 0.96 * Math.pow(1 - ndv, 4)) * (1 - mt) + mt * (0.55 + 0.45 * fres);
    const ek = m.env * fenv * (1 - 0.6 * m.rough);
    const dr = 1 - mt * 0.85;
    const tr = 1 - mt + mt * r;
    const tg = 1 - mt + mt * g;
    const tb = 1 - mt + mt * b;
    let R = r * lr * dr + sr * tr + er * ek * tr + m.emissive[0] + gr;
    let Gc = g * lg * dr + sg * tg + eg * ek * tg + m.emissive[1] + gg;
    let B = b * lb * dr + sb * tb + eb * ek * tb + m.emissive[2] + gb;
    if (m.coat > 0) {
      // clearcoat: a smooth dielectric layer over the base (glass, lacquer)
      const Fc = m.coat * (0.04 + 0.96 * Math.pow(1 - ndv, 5));
      this._env(wx, wy, wz, rx, ry, rz, m.coatRough, E);
      const hx = this.key.dir[0] + vx;
      const hy = this.key.dir[1] + vy;
      const hz = this.key.dir[2] + vz;
      const hl = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz || 1);
      const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) * hl);
      const sp = Math.pow(ndh, 1400) * 5;
      const k = 1 - Fc;
      R = R * k + (E[0] + this.key.col[0] * sp) * Fc;
      Gc = Gc * k + (E[1] + this.key.col[1] * sp) * Fc;
      B = B * k + (E[2] + this.key.col[2] * sp) * Fc;
    }
    const thK = m.thermal != null ? m.thermal : this.thermal;
    if (thK > 0 && m.heat) {
      // false-colour view: temperature from the world-space sources
      let T = this.thermalBase;
      const hs = this.heat;
      for (let i = 0; i < hs.length; i++) {
        const q = hs[i];
        const dx = wx - q.x;
        const dy = wy - q.y;
        const dz = wz - q.z;
        const d2 = (dx * dx + dy * dy + dz * dz) / (q.r * q.r);
        if (d2 < 9) T += q.t * Math.exp(-d2);
      }
      if (T > 1) T = 1;
      const li = (T * 255) | 0;
      const form = 0.7 + 0.3 * ndv;
      let qr = THERM[li * 3] * form;
      let qg = THERM[li * 3 + 1] * form;
      let qb = THERM[li * 3 + 2] * form;
      if (this.thermoIso) {
        const f = T * this.thermoIso;
        const d = f - Math.floor(f);
        if ((d < 0.5 ? d : 1 - d) < 0.04) {
          qr *= 0.7;
          qg *= 0.7;
          qb *= 0.7;
        }
      }
      const th = thK * 1.15;
      R += (qr - R) * th;
      Gc += (qg - Gc) * th;
      B += (qb - B) * th;
    }
    if (pass === 1) {
      // reflections fade with height above the floor
      const fade = c01(1 - (this.floorY - wy) / 3.2);
      R *= fade;
      Gc *= fade;
      B *= fade;
    }
    let A = m.alpha;
    if (A < 0.999 && m.fresnel > 0) {
      // glass and water: the body stays see-through while the rim and the reflections do not fade
      const f = Math.pow(1 - ndv, 3);
      A = A + (1 - A) * Math.min(1, m.fresnel * (0.1 + 0.9 * f));
      const br = r * lr * dr + m.emissive[0] + gr;
      const bg = g * lg * dr + m.emissive[1] + gg;
      const bb = b * lb * dr + m.emissive[2] + gb;
      col[o] = col[o] * (1 - A) + br * A + (R - br);
      col[o + 1] = col[o + 1] * (1 - A) + bg * A + (Gc - bg);
      col[o + 2] = col[o + 2] * (1 - A) + bb * A + (B - bb);
      al[idx] = al[idx] + A * (1 - al[idx]);
      return;
    }
    if (A >= 0.999) {
      col[o] = R;
      col[o + 1] = Gc;
      col[o + 2] = B;
      al[idx] = 1;
    } else {
      col[o] = col[o] * (1 - A) + R * A;
      col[o + 1] = col[o + 1] * (1 - A) + Gc * A;
      col[o + 2] = col[o + 2] * (1 - A) + B * A;
      al[idx] = al[idx] + A * (1 - al[idx]);
    }
  }

  // Render: shadow pass -> mirror pass -> main pass (floor first, then opaque, then blended).
  render(root, { floorY = 0, shadow = 0.6, blur = 7, reflectBlur = 3 } = {}) {
    this.floorY = floorY;
    root.updateMatrixWorld(true);
    const list = [];
    const floor = [];
    root.traverse((o) => {
      if (!o.isMesh || !o.visible) return;
      let p = o.parent;
      while (p) {
        if (!p.visible) return;
        p = p.parent;
      }
      (o.material.floor ? floor : list).push(o);
    });
    // opaque first, and nearest first inside each group: hidden pixels are then rejected by the
    // depth test before they are shaded (layered models cost far less)
    const Ve = this.V.elements;
    const depthOf = (o) => {
      const g = o.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const c = g.boundingBox.getCenter(_v);
      c.applyMatrix4(o.matrixWorld).applyMatrix4(this.V);
      return c.z;
    };
    const dcache = new Map();
    for (const o of list) dcache.set(o, depthOf(o));
    list.sort((a, b) => {
      const oa = a.material.alpha >= 1 ? 0 : 1;
      const ob = b.material.alpha >= 1 ? 0 : 1;
      if (oa !== ob) return oa - ob;
      const da = dcache.get(a);
      const db = dcache.get(b);
      // view-space z is negative in front of the camera, so a larger z is nearer;
      // blended surfaces need the opposite order (far to near)
      return oa === 0 ? db - da : da - db;
    });
    void Ve;
    // shadows (half res)
    this.sh.fill(0);
    if (shadow > 0) for (const o of list) if (!o.userData.noShadow && (o.material.alpha >= 1 || o.userData.shadow)) this._mesh(o, 3, floorY);
    this._blur(this.sh, blur);
    this._blur(this.sh, Math.max(1, blur >> 1));
    // mirror (half res)
    this.rc.fill(0);
    this.ra.fill(0);
    this.rz.fill(0);
    for (const o of list) if (!o.userData.noReflect && o.material.alpha >= 1) this._mesh(o, 1, floorY);
    if (reflectBlur > 0) {
      this._blur(this.ra, reflectBlur);
      for (let c = 0; c < 3; c++) {
        const ch = new Float32Array(this.hw * this.hh);
        for (let i = 0; i < ch.length; i++) ch[i] = this.rc[i * 3 + c];
        this._blur(ch, reflectBlur);
        for (let i = 0; i < ch.length; i++) this.rc[i * 3 + c] = ch[i];
      }
    }
    this.clear();
    for (const o of floor) this._mesh(o, 0, floorY);
    for (const o of list) this._mesh(o, 0, floorY);
  }

  // Tone-map, downsample and draw the layer onto a 2D context.
  blit(ctx, { alpha = 1 } = {}) {
    const { W, H, ss, w, col, al } = this;
    const out = this.img.data;
    const ex = this.exposure;
    const inv = 1 / (ss * ss);
    let p = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        for (let j = 0; j < ss; j++) {
          const row = (y * ss + j) * w + x * ss;
          for (let i = 0; i < ss; i++) {
            const k = row + i;
            const kk = al[k];
            r += col[k * 3] * kk;
            g += col[k * 3 + 1] * kk;
            b += col[k * 3 + 2] * kk;
            a += kk;
          }
        }
        a *= inv;
        if (a > 0.0005) {
          const ia = inv / a;
          r *= ia * ex;
          g *= ia * ex;
          b *= ia * ex;
          r = (r * (2.51 * r + 0.03)) / (r * (2.43 * r + 0.59) + 0.14);
          g = (g * (2.51 * g + 0.03)) / (g * (2.43 * g + 0.59) + 0.14);
          b = (b * (2.51 * b + 0.03)) / (b * (2.43 * b + 0.59) + 0.14);
          out[p] = L2S[(c01(r) * 4096) | 0];
          out[p + 1] = L2S[(c01(g) * 4096) | 0];
          out[p + 2] = L2S[(c01(b) * 4096) | 0];
          out[p + 3] = (c01(a) * 255 * alpha) | 0;
        } else {
          out[p + 3] = 0;
        }
        p += 4;
      }
    }
    this.lctx.putImageData(this.img, 0, 0);
    ctx.drawImage(this.layer, 0, 0);
  }
}

// Large floor quad in the XZ plane (normal up), uv spans the square.
export function floorQuad(size = 40) {
  const g = G();
  const s = size / 2;
  const P = [
    [-s, 0, s],
    [s, 0, s],
    [s, 0, -s],
    [-s, 0, -s],
  ];
  const U = [
    [0, 1],
    [1, 1],
    [1, 0],
    [0, 0],
  ];
  const Q = P.map((p, i) => ({ x: p[0], y: p[1], z: p[2], nx: 0, ny: 1, nz: 0, u: U[i][0], v: U[i][1] }));
  tri(g, Q[0], Q[1], Q[2]);
  tri(g, Q[0], Q[2], Q[3]);
  return build(g);
}
