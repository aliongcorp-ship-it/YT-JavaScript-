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
/** Microfacet specular term (GGX distribution, Smith-Schlick visibility), without Fresnel. */
function specGGX(ndh, ndl, ndv, ag2, kg) {
  const d = ndh * ndh * (ag2 - 1) + 1;
  return ((ag2 / (Math.PI * d * d)) * (0.25 / ((ndl * (1 - kg) + kg) * (ndv * (1 - kg) + kg) + 1e-6))) * ndl;
}
/**
 * Anisotropic microfacet specular: GGX with a separate roughness along the tangent (aT) and the
 * bitangent (aB). ht, hb, hn are the half-vector components along the tangent, bitangent and normal.
 */
function specAniso(ht, hb, hn, ndl, ndv, aT, aB, kg) {
  const q = (ht * ht) / (aT * aT) + (hb * hb) / (aB * aB) + hn * hn;
  return ((1 / (Math.PI * aT * aB * q * q)) * (0.25 / ((ndl * (1 - kg) + kg) * (ndv * (1 - kg) + kg) + 1e-6))) * ndl;
}
const NOISE_N = 32;
const NOISE_M = NOISE_N * NOISE_N;
function buildNoise() {
  const a = new Float32Array(NOISE_N * NOISE_M);
  for (let i = 0; i < a.length; i++) a[i] = hash3(i % NOISE_N, ((i / NOISE_N) | 0) % NOISE_N, (i / NOISE_M) | 0);
  return a;
}
/** Tiling trilinear value noise in [0, 1]. */
function noise3(a, x, y, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const fx = x - xi;
  const fy = y - yi;
  const fz = z - zi;
  const x0 = xi & 31;
  const x1 = (xi + 1) & 31;
  const y0 = (yi & 31) * NOISE_N;
  const y1 = ((yi + 1) & 31) * NOISE_N;
  const z0 = (zi & 31) * NOISE_M;
  const z1 = ((zi + 1) & 31) * NOISE_M;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const sz = fz * fz * (3 - 2 * fz);
  const a00 = a[z0 + y0 + x0] + (a[z0 + y0 + x1] - a[z0 + y0 + x0]) * sx;
  const a10 = a[z0 + y1 + x0] + (a[z0 + y1 + x1] - a[z0 + y1 + x0]) * sx;
  const b00 = a[z1 + y0 + x0] + (a[z1 + y0 + x1] - a[z1 + y0 + x0]) * sx;
  const b10 = a[z1 + y1 + x0] + (a[z1 + y1 + x1] - a[z1 + y1 + x0]) * sx;
  const c0 = a00 + (a10 - a00) * sy;
  const c1 = b00 + (b10 - b00) * sy;
  return c0 + (c1 - c0) * sz;
}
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
/** Box-filtered mip chain of a texture (level 0 is the texture itself). */
function mipChain(T) {
  const out = [];
  let w = T.w;
  let h = T.h;
  let d = T.d;
  while (w > 1 || h > 1) {
    const nw = Math.max(1, w >> 1);
    const nh = Math.max(1, h >> 1);
    const nd = new Uint8ClampedArray(nw * nh * 4);
    for (let y = 0; y < nh; y++) {
      const y0 = Math.min(h - 1, y * 2) * w;
      const y1 = Math.min(h - 1, y * 2 + 1) * w;
      for (let x = 0; x < nw; x++) {
        const x0 = Math.min(w - 1, x * 2);
        const x1 = Math.min(w - 1, x * 2 + 1);
        const p00 = (y0 + x0) * 4;
        const p10 = (y0 + x1) * 4;
        const p01 = (y1 + x0) * 4;
        const p11 = (y1 + x1) * 4;
        const o = (y * nw + x) * 4;
        nd[o] = (d[p00] + d[p10] + d[p01] + d[p11] + 2) >> 2;
        nd[o + 1] = (d[p00 + 1] + d[p10 + 1] + d[p01 + 1] + d[p11 + 1] + 2) >> 2;
        nd[o + 2] = (d[p00 + 2] + d[p10 + 2] + d[p01 + 2] + d[p11 + 2] + 2) >> 2;
        nd[o + 3] = (d[p00 + 3] + d[p10 + 3] + d[p01 + 3] + d[p11 + 3] + 2) >> 2;
      }
    }
    out.push({ w: nw, h: nh, d: nd });
    w = nw;
    h = nh;
    d = nd;
  }
  return out;
}
/**
 * Texture from a canvas. o.mips builds a mip chain (stable detail at a distance, no shimmer);
 * o.wrap repeats the texture outside 0..1 instead of clamping to its edge.
 */
export const tex = (canvas, o = {}) => {
  const T = {
    w: canvas.width,
    h: canvas.height,
    d: canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data,
    wrap: !!o.wrap,
    m: null,
  };
  if (o.mips) T.m = [T, ...mipChain(T)];
  return T;
};
/**
 * Tangent-space normal map from a height canvas (red channel): x follows +u, y follows +v (down the
 * canvas). k is the slope gain. Always mip-mapped; wrap = the height tiles.
 */
export const normalMap = (canvas, k = 2, wrap = true) => {
  const w = canvas.width;
  const h = canvas.height;
  const src = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const out = new Uint8ClampedArray(w * h * 4);
  const H = (x, y) => {
    if (wrap) {
      x = (x + w) % w;
      y = (y + h) % h;
    } else {
      x = x < 0 ? 0 : x >= w ? w - 1 : x;
      y = y < 0 ? 0 : y >= h ? h - 1 : y;
    }
    return src[(y * w + x) * 4];
  };
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = ((H(x + 1, y) - H(x - 1, y)) / 255) * k;
      const dy = ((H(x, y + 1) - H(x, y - 1)) / 255) * k;
      const il = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const o = (y * w + x) * 4;
      out[o] = (-dx * il * 0.5 + 0.5) * 255;
      out[o + 1] = (-dy * il * 0.5 + 0.5) * 255;
      out[o + 2] = (il * 0.5 + 0.5) * 255;
      out[o + 3] = 255;
    }
  }
  const T = { w, h, d: out, wrap, m: null };
  T.m = [T, ...mipChain(T)];
  return T;
};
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
  texAlpha: !!o.texAlpha, // the texture's own alpha scales the opacity (fog on glass, decals)
  // --- studio v4: real surface detail
  nrm: o.nrm || null, // tangent-space normal map (see normalMap): brushed metal, grout, weave, knurling
  nrmK: o.nrmK ?? 1, // strength of the normal map
  nrmScale: o.nrmScale ?? 1, // uv repeat of the normal map
  rgh: o.rgh || null, // roughness map (red channel): smudges, wear, polished and matte patches
  rghK: o.rghK ?? 0.4, // how far the map pushes the roughness either way (0.5 = neutral)
  rghScale: o.rghScale ?? 1, // uv repeat of the roughness map
  // --- studio v4: brushed metal
  aniso: o.aniso ?? 0, // 0..1: the highlight stretches across the grain (brushed stainless steel, aluminium)
  brush: o.brush || 'v', // grain direction in uv space: 'v' = along the bitangent (vertical on a wall quad), 'u' = along the tangent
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
    this._s4 = new Float32Array(4); // one texture sample
    this._tf = new Float64Array(8); // tangent, bitangent and the uv footprint of a pixel for this triangle
    // thermal view: 0 = normal shading, 1 = false colour from the heat sources below
    this.thermal = 0;
    this.thermalBase = 0.16;
    this.thermoIso = 0; // number of isotherm bands (0 = off)
    this.heat = []; // [{ x, y, z, r, t }] world-space sources, t = 0..1
    this.cap = 0;
    this.va = new Float32Array(STR * 3 * 64);
    this.pa = new Float32Array(STR * 3 * 64);
    // --- studio v3: ambient occlusion, depth of field, fog, volumetric light, 3D particles
    this.pre = false; // depth pre-pass on (set by render)
    this.aok = 0; // ambient occlusion strength
    this.ao = new Float32Array(m);
    this.aoT = new Float32Array(m);
    this.dof = null;
    this.fog = null;
    this.spots = null;
    this.vol = null;
    this.sm = null;
    this.smN = 0;
    this.smB = null;
    this.smV = new Float32Array(3 * 3 * 256);
    this.rimK = 0.55;
    this.noise = buildNoise();
    const np = W * H;
    this.rgb = new Float32Array(np * 3); // resolved linear colour, premultiplied by coverage
    this.ra2 = new Float32Array(np);
    this.rdep = new Float32Array(np);
    this.coc = new Float32Array(np);
    this.hc = new Float32Array(m * 3);
    this.ha = new Float32Array(m);
    this.hiw = new Float32Array(m);
    this.hdc = new Float32Array(m);
    this.hc2 = new Float32Array(m * 3);
    this.ha2 = new Float32Array(m);
    this.hd2 = new Float32Array(m);
    this.hb = new Float32Array(m);
    this.hf = new Float32Array(m);
    this.fc = new Float32Array(m * 3); // depth of field: the blurred foreground that spreads over what is behind it
    this.fa = new Float32Array(m);
    this.volc = new Float32Array(m * 3);
    this.volT = new Float32Array(m * 3);
    this.tx = new Float32Array(64);
    this.ty = new Float32Array(64);
    this.td = new Float32Array(64);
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
    const half = pass === 1 || pass === 3;
    const sc = half ? 0.5 : this.ss;
    const cx = (this.W / 2) * sc;
    const cy = this.cy * sc;
    const f = this.f * sc;
    const zb = pass === 0 || pass === 4 ? this.zb : pass === 1 ? this.rz : null;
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
        if (m.nrm || m.rgh || m.aniso > 0 || (m.tex && m.tex.m)) {
          // tangent frame from the positions and uvs, and the uv footprint of one raster pixel
          const tf = this._tf;
          const e1x = pa[b + 3] - pa[a + 3];
          const e1y = pa[b + 4] - pa[a + 4];
          const e1z = pa[b + 5] - pa[a + 5];
          const e2x = pa[c + 3] - pa[a + 3];
          const e2y = pa[c + 4] - pa[a + 4];
          const e2z = pa[c + 5] - pa[a + 5];
          const du1 = pa[b + 9] - pa[a + 9];
          const dv1 = pa[b + 10] - pa[a + 10];
          const du2 = pa[c + 9] - pa[a + 9];
          const dv2 = pa[c + 10] - pa[a + 10];
          const det = du1 * dv2 - du2 * dv1;
          if (det > 1e-14 || det < -1e-14) {
            const r = 1 / det;
            let tx = (e1x * dv2 - e2x * dv1) * r;
            let ty = (e1y * dv2 - e2y * dv1) * r;
            let tz = (e1z * dv2 - e2z * dv1) * r;
            let bx = (e2x * du1 - e1x * du2) * r;
            let by = (e2y * du1 - e1y * du2) * r;
            let bz = (e2z * du1 - e1z * du2) * r;
            const tl = 1 / (Math.sqrt(tx * tx + ty * ty + tz * tz) || 1);
            const bl = 1 / (Math.sqrt(bx * bx + by * by + bz * bz) || 1);
            tf[0] = tx * tl;
            tf[1] = ty * tl;
            tf[2] = tz * tl;
            tf[3] = bx * bl;
            tf[4] = by * bl;
            tf[5] = bz * bl;
          } else {
            // no usable uvs: any frame perpendicular to the normal
            const nx0 = pa[a + 6];
            const ny0 = pa[a + 7];
            const nz0 = pa[a + 8];
            let tx = nz0;
            let ty = 0;
            let tz = -nx0;
            let tl = Math.hypot(tx, tz);
            if (tl < 0.2) {
              tx = 0;
              ty = -nz0;
              tz = ny0;
              tl = Math.hypot(ty, tz);
            }
            tx /= tl || 1;
            ty /= tl || 1;
            tz /= tl || 1;
            tf[0] = tx;
            tf[1] = ty;
            tf[2] = tz;
            tf[3] = ny0 * tz - nz0 * ty;
            tf[4] = nz0 * tx - nx0 * tz;
            tf[5] = nx0 * ty - ny0 * tx;
          }
          const sx1 = pa[b] - pa[a];
          const sy1 = pa[b + 1] - pa[a + 1];
          const sx2 = pa[c] - pa[a];
          const sy2 = pa[c + 1] - pa[a + 1];
          const sd = sx1 * sy2 - sy1 * sx2;
          if (sd > 1e-9 || sd < -1e-9) {
            const q = 1 / sd;
            const dudx = (du1 * sy2 - du2 * sy1) * q;
            const dvdx = (dv1 * sy2 - dv2 * sy1) * q;
            const dudy = (du2 * sx1 - du1 * sx2) * q;
            const dvdy = (dv2 * sx1 - dv1 * sx2) * q;
            tf[6] = Math.max(Math.abs(dudx), Math.abs(dudy));
            tf[7] = Math.max(Math.abs(dvdx), Math.abs(dvdy));
          } else {
            tf[6] = 0;
            tf[7] = 0;
          }
        }
        for (let y = y0; y <= y1; y++) {
          const py = y + 0.5;
          let w0 = (py - pa[b + 1]) * B0 + (x0 + 0.5 - pa[b]) * A0;
          let w1 = (py - pa[c + 1]) * B1 + (x0 + 0.5 - pa[c]) * A1;
          let w2 = (py - pa[a + 1]) * B2 + (x0 + 0.5 - pa[a]) * A2;
          let idx = y * bw + x0;
          for (let x = x0; x <= x1; x++, idx++, w0 += A0, w1 += A1, w2 += A2) {
            if (w0 < 0 || w1 < 0 || w2 < 0) continue;
            const iw = w0 * iw0 + w1 * iw1 + w2 * iw2;
            if (depthTest && (this.pre && pass === 0 ? iw < zb[idx] * 0.99995 : iw <= zb[idx])) continue;
            if (pass === 4) {
              zb[idx] = iw;
              continue;
            }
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

  /** Bilinear (trilinear when the texture has mips) RGBA sample in 0..255; out must be zeroed by the caller. */
  _tex(T, u, v, lod, out) {
    const M = T.m;
    const top = M.length - 1;
    let L = lod > 0 ? lod : 0;
    if (L > top) L = top;
    const l0 = L | 0;
    const l1 = l0 < top ? l0 + 1 : top;
    const fr = L - l0;
    for (let pass = 0; pass < 2; pass++) {
      const w = pass ? fr : 1 - fr;
      if (w <= 0) continue;
      const Q = M[pass ? l1 : l0];
      const fx = u * Q.w - 0.5;
      const fy = v * Q.h - 0.5;
      let x0 = Math.floor(fx);
      let y0 = Math.floor(fy);
      const ax = fx - x0;
      const ay = fy - y0;
      let x1 = x0 + 1;
      let y1 = y0 + 1;
      if (T.wrap) {
        x0 = ((x0 % Q.w) + Q.w) % Q.w;
        x1 = ((x1 % Q.w) + Q.w) % Q.w;
        y0 = ((y0 % Q.h) + Q.h) % Q.h;
        y1 = ((y1 % Q.h) + Q.h) % Q.h;
      } else {
        x0 = x0 < 0 ? 0 : x0 >= Q.w ? Q.w - 1 : x0;
        x1 = x1 < 0 ? 0 : x1 >= Q.w ? Q.w - 1 : x1;
        y0 = y0 < 0 ? 0 : y0 >= Q.h ? Q.h - 1 : y0;
        y1 = y1 < 0 ? 0 : y1 >= Q.h ? Q.h - 1 : y1;
      }
      const D = Q.d;
      const p00 = (y0 * Q.w + x0) * 4;
      const p10 = (y0 * Q.w + x1) * 4;
      const p01 = (y1 * Q.w + x0) * 4;
      const p11 = (y1 * Q.w + x1) * 4;
      const w00 = (1 - ax) * (1 - ay) * w;
      const w10 = ax * (1 - ay) * w;
      const w01 = (1 - ax) * ay * w;
      const w11 = ax * ay * w;
      out[0] += D[p00] * w00 + D[p10] * w10 + D[p01] * w01 + D[p11] * w11;
      out[1] += D[p00 + 1] * w00 + D[p10 + 1] * w10 + D[p01 + 1] * w01 + D[p11 + 1] * w11;
      out[2] += D[p00 + 2] * w00 + D[p10 + 2] * w10 + D[p01 + 2] * w01 + D[p11 + 2] * w11;
      out[3] += D[p00 + 3] * w00 + D[p10 + 3] * w10 + D[p01 + 3] * w01 + D[p11 + 3] * w11;
      if (l0 === l1) break;
    }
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
      const lit = (0.55 + 0.6 * kd * (1 - sh)) * (this.aok > 0 ? 1 - this.aok * (1 - this._aoAt(sx, sy)) : 1);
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
      if (this.fog) {
        const fg = this._fogAt(wx, wy, wz);
        if (fg > 0) {
          const fc = this.fog.color;
          r += (fc[0] - r) * fg;
          g += (fc[1] - g) * fg;
          b += (fc[2] - b) * fg;
        }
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
    let ta0 = 1;
    let cr = 0;
    let cg = 0;
    let cb = 0;
    let ca = 1;
    if (m.tex && m.tex.m) {
      // mip-mapped texture: the level follows the texel footprint of a pixel, so fine detail never shimmers
      const T = m.tex;
      const s4 = this._s4;
      s4[0] = s4[1] = s4[2] = s4[3] = 0;
      const fp = Math.max(this._tf[6] * T.w, this._tf[7] * T.h);
      this._tex(T, u, v, fp > 1 ? Math.log2(fp) : 0, s4);
      cr = S2L[s4[0] | 0];
      cg = S2L[s4[1] | 0];
      cb = S2L[s4[2] | 0];
      ca = s4[3] / 255;
      ta0 = ca;
      // the sample is the albedo, like the plain path below (until December 2026 a mip-mapped texture
      // was sampled but never used: the surface kept the base colour, usually light grey)
      if (m.tint) {
        r *= 1 - ca + cr * ca;
        g *= 1 - ca + cg * ca;
        b *= 1 - ca + cb * ca;
      } else {
        r = r * (1 - ca) + cr * ca;
        g = g * (1 - ca) + cg * ca;
        b = b * (1 - ca) + cb * ca;
      }
      if (m.glow) {
        const gk = ca * m.glow;
        gr = cr * gk;
        gg = cg * gk;
        gb = cb * gk;
      }
    } else if (m.tex) {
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
      ca = (D[p00 + 3] * w00 + D[p10 + 3] * w10 + D[p01 + 3] * w01 + D[p11 + 3] * w11) / 255;
      cr = S2L[D[p00]] * w00 + S2L[D[p10]] * w10 + S2L[D[p01]] * w01 + S2L[D[p11]] * w11;
      cg = S2L[D[p00 + 1]] * w00 + S2L[D[p10 + 1]] * w10 + S2L[D[p01 + 1]] * w01 + S2L[D[p11 + 1]] * w11;
      cb = S2L[D[p00 + 2]] * w00 + S2L[D[p10 + 2]] * w10 + S2L[D[p01 + 2]] * w01 + S2L[D[p11 + 2]] * w11;
      ta0 = ca;
      if (m.tint) {
        // colour the texture: the base colour times the texture
        r *= 1 - ca + cr * ca;
        g *= 1 - ca + cg * ca;
        b *= 1 - ca + cb * ca;
      } else {
        r = r * (1 - ca) + cr * ca;
        g = g * (1 - ca) + cg * ca;
        b = b * (1 - ca) + cb * ca;
      }
      if (m.glow) {
        // the texture emits its own colour (screens, LEDs)
        const gk = ca * m.glow;
        gr = cr * gk;
        gg = cg * gk;
        gb = cb * gk;
      }
    }
    if (m.unlit) {
      const A = m.alpha * ta0;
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
    // normal map: tangent-space detail laid over the geometric normal
    if (m.nrm) {
      const N = m.nrm;
      const s4 = this._s4;
      s4[0] = s4[1] = s4[2] = s4[3] = 0;
      const sc = m.nrmScale;
      const fp = Math.max(this._tf[6] * N.w * sc, this._tf[7] * N.h * sc);
      this._tex(N, u * sc, v * sc, fp > 1 ? Math.log2(fp) : 0, s4);
      const j1 = (s4[0] / 127.5 - 1) * m.nrmK;
      const j2 = (s4[1] / 127.5 - 1) * m.nrmK;
      const tf = this._tf;
      nx += tf[0] * j1 + tf[3] * j2;
      ny += tf[1] * j1 + tf[4] * j2;
      nz += tf[2] * j1 + tf[5] * j2;
      const nl3 = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz || 1);
      nx *= nl3;
      ny *= nl3;
      nz *= nl3;
    }
    const ndv = Math.max(0, nx * vx + ny * vy + nz * vz);
    // hemisphere ambient + contact darkening near the floor + screen-space ambient occlusion
    const hem = ny * 0.5 + 0.5;
    const ssao = pass === 0 ? this._aoAt(sx, sy) : 1;
    const ao = (0.5 + 0.5 * c01((wy - this.floorY) / 0.7)) * ssao;
    let lr = (this.gnd[0] + (this.sky[0] - this.gnd[0]) * hem) * ao;
    let lg = (this.gnd[1] + (this.sky[1] - this.gnd[1]) * hem) * ao;
    let lb = (this.gnd[2] + (this.sky[2] - this.gnd[2]) * hem) * ao;
    let sr = 0;
    let sg = 0;
    let sb = 0;
    // PBR: Cook-Torrance GGX specular with a per-channel Schlick Fresnel (F0 = 0.04, or the albedo for metals)
    const mt = m.metal;
    const f0r = 0.04 * (1 - mt) + mt * r;
    const f0g = 0.04 * (1 - mt) + mt * g;
    const f0b = 0.04 * (1 - mt) + mt * b;
    let rough = m.rough;
    if (m.rgh) {
      const R = m.rgh;
      const s4 = this._s4;
      s4[0] = s4[1] = s4[2] = s4[3] = 0;
      const sc = m.rghScale;
      const fp = Math.max(this._tf[6] * R.w * sc, this._tf[7] * R.h * sc);
      this._tex(R, u * sc, v * sc, fp > 1 ? Math.log2(fp) : 0, s4);
      rough = Math.min(1, Math.max(0.04, rough + (s4[0] / 255 - 0.5) * 2 * m.rghK));
    }
    const ag = Math.max(0.05, rough * rough);
    const ag2 = ag * ag;
    const kg = ((rough + 1) * (rough + 1)) / 8;
    const ndv1 = Math.max(0.02, ndv);
    // brushed metal: tangent frame of the triangle made orthogonal to the shading normal
    const an = m.aniso > 0 ? m.aniso : 0;
    let t0 = 0;
    let t1 = 0;
    let t2 = 0;
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let aT = 0;
    let aB = 0;
    if (an > 0) {
      const tf = this._tf;
      const d = nx * tf[0] + ny * tf[1] + nz * tf[2];
      t0 = tf[0] - nx * d;
      t1 = tf[1] - ny * d;
      t2 = tf[2] - nz * d;
      const tl = 1 / (Math.sqrt(t0 * t0 + t1 * t1 + t2 * t2) || 1);
      t0 *= tl;
      t1 *= tl;
      t2 *= tl;
      b0 = ny * t2 - nz * t1;
      b1 = nz * t0 - nx * t2;
      b2 = nx * t1 - ny * t0;
      // grain along v: the facets tilt across u, so the highlight spreads along the tangent
      aT = Math.max(0.01, ag * (1 + 3 * an));
      aB = Math.max(0.01, ag * (1 - 0.75 * an));
      if (m.brush === 'u') {
        const q = aT;
        aT = aB;
        aB = q;
      }
    }
    for (let li = 0; li < 3; li++) {
      const L = li === 0 ? this.key : li === 1 ? this.fill : this.rim;
      const ndl = nx * L.dir[0] + ny * L.dir[1] + nz * L.dir[2];
      if (ndl <= 0) continue;
      const k = li === 0 ? 0.7 + 0.3 * ao : 1;
      lr += L.col[0] * ndl * k;
      lg += L.col[1] * ndl * k;
      lb += L.col[2] * ndl * k;
      if (li === 2 && ndl < 0.35) continue;
      const hx = L.dir[0] + vx;
      const hy = L.dir[1] + vy;
      const hz = L.dir[2] + vz;
      const hl = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz || 1);
      const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) * hl);
      const q = 1 - Math.max(0, (vx * hx + vy * hy + vz * hz) * hl);
      const q2 = q * q;
      const f5 = q2 * q2 * q;
      const sp = (an > 0 ? specAniso(t0 * hx + t1 * hy + t2 * hz, b0 * hx + b1 * hy + b2 * hz, ndh, ndl, ndv1, aT, aB, kg) : specGGX(ndh, ndl, ndv1, ag2, kg)) * m.spec * (li === 0 ? 1.5 : 0.8);
      sr += L.col[0] * sp * (f0r + (1 - f0r) * f5);
      sg += L.col[1] * sp * (f0g + (1 - f0g) * f5);
      sb += L.col[2] * sp * (f0b + (1 - f0b) * f5);
    }
    // spot lights (lamps, windows): cone falloff, inverse-square with a range, shadow-mapped
    if (this.spots) {
      const sps = this.spots;
      for (let si = 0; si < sps.length; si++) {
        const S = sps[si];
        const lx = S.pos[0] - wx;
        const ly = S.pos[1] - wy;
        const lz = S.pos[2] - wz;
        const d2 = lx * lx + ly * ly + lz * lz;
        const dl = Math.sqrt(d2) || 1e-4;
        const ca = -(lx * S.dir[0] + ly * S.dir[1] + lz * S.dir[2]) / dl;
        if (ca <= S.cos1) continue;
        const ndl = (nx * lx + ny * ly + nz * lz) / dl;
        if (ndl <= 0) continue;
        const att = (ca >= S.cos0 ? 1 : sstep(S.cos1, S.cos0, ca)) * ((S.range * S.range) / (S.range * S.range + d2)) * (this.sm ? this._smVis(wx, wy, wz) : 1);
        if (att <= 0.002) continue;
        lr += S.col[0] * ndl * att;
        lg += S.col[1] * ndl * att;
        lb += S.col[2] * ndl * att;
        const ix = lx / dl;
        const iy = ly / dl;
        const iz = lz / dl;
        const hx = ix + vx;
        const hy = iy + vy;
        const hz = iz + vz;
        const hl = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz || 1);
        const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) * hl);
        const q = 1 - Math.max(0, (vx * hx + vy * hy + vz * hz) * hl);
        const q2 = q * q;
        const f5 = q2 * q2 * q;
        const sp = (an > 0 ? specAniso(t0 * hx + t1 * hy + t2 * hz, b0 * hx + b1 * hy + b2 * hz, ndh, ndl, ndv1, aT, aB, kg) : specGGX(ndh, ndl, ndv1, ag2, kg)) * m.spec * att;
        sr += S.col[0] * sp * (f0r + (1 - f0r) * f5);
        sg += S.col[1] * sp * (f0g + (1 - f0g) * f5);
        sb += S.col[2] * sp * (f0b + (1 - f0b) * f5);
      }
    }
    // rim light: the back light grazing the silhouette
    const rk = Math.pow(1 - ndv, 3) * sstep(-0.35, 0.45, nx * this.rim.dir[0] + ny * this.rim.dir[1] + nz * this.rim.dir[2]) * this.rimK * (0.4 + 0.6 * ssao);
    if (rk > 0.001) {
      sr += this.rim.col[0] * rk * (0.3 + 0.7 * r);
      sg += this.rim.col[1] * rk * (0.3 + 0.7 * g);
      sb += this.rim.col[2] * rk * (0.3 + 0.7 * b);
    }
    // studio environment reflection: softboxes traced from the surface point
    const rx = 2 * ndv * nx - vx;
    const ry = 2 * ndv * ny - vy;
    const rz = 2 * ndv * nz - vz;
    const E = this._e;
    let er;
    let eg;
    let eb;
    if (an > 0) {
      // the reflection smears across the grain: three taps along the direction the facets tilt in
      const s0 = m.brush === 'u' ? b0 : t0;
      const s1 = m.brush === 'u' ? b1 : t1;
      const s2 = m.brush === 'u' ? b2 : t2;
      const w = 0.14 + 0.3 * an;
      this._env(wx, wy, wz, rx - s0 * w, ry - s1 * w, rz - s2 * w, rough, E);
      let q0 = E[0] * 0.25;
      let q1 = E[1] * 0.25;
      let q2 = E[2] * 0.25;
      this._env(wx, wy, wz, rx, ry, rz, rough, E);
      q0 += E[0] * 0.5;
      q1 += E[1] * 0.5;
      q2 += E[2] * 0.5;
      this._env(wx, wy, wz, rx + s0 * w, ry + s1 * w, rz + s2 * w, rough, E);
      er = q0 + E[0] * 0.25;
      eg = q1 + E[1] * 0.25;
      eb = q2 + E[2] * 0.25;
    } else {
      this._env(wx, wy, wz, rx, ry, rz, rough, E);
      er = E[0];
      eg = E[1];
      eb = E[2];
    }
    const fres = 0.04 + 0.96 * Math.pow(1 - ndv, 5);
    // dielectrics reflect little head-on (Fresnel); metals reflect most of the studio
    const fenv = (0.04 + 0.96 * Math.pow(1 - ndv, 4)) * (1 - mt) + mt * (0.55 + 0.45 * fres);
    // specular occlusion: reflections fade in creases
    const ek = m.env * fenv * (1 - 0.6 * rough) * (0.35 + 0.65 * ssao);
    const dr = 1 - mt * 0.85;
    const tr = 1 - mt + mt * r;
    const tg = 1 - mt + mt * g;
    const tb = 1 - mt + mt * b;
    let R = r * lr * dr + sr + er * ek * tr + m.emissive[0] + gr;
    let Gc = g * lg * dr + sg + eg * ek * tg + m.emissive[1] + gg;
    let B = b * lb * dr + sb + eb * ek * tb + m.emissive[2] + gb;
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
    if (this.fog) {
      const fg = this._fogAt(wx, wy, wz);
      if (fg > 0) {
        const fc = this.fog.color;
        R += (fc[0] - R) * fg;
        Gc += (fc[1] - Gc) * fg;
        B += (fc[2] - B) * fg;
      }
    }
    let A = m.alpha * ta0;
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

  /** Height fog factor at a world point (exponential density, integrated along the view ray). */
  _fogAt(wx, wy, wz) {
    const F = this.fog;
    const dx = wx - this.cam.x;
    const dy = wy - this.cam.y;
    const dz = wz - this.cam.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const k = F.falloff ?? 1;
    const a = Math.exp(-k * (this.cam.y - (F.height ?? 0)));
    const b = k * dy;
    const avg = Math.abs(b) > 1e-3 ? (a * (1 - Math.exp(-b))) / b : a;
    return 1 - Math.exp(-F.density * dist * avg);
  }

  /** Ambient occlusion at a supersampled pixel, bilinear from the half-resolution buffer. */
  _aoAt(sx, sy) {
    if (!(this.aok > 0)) return 1;
    const fx = (sx + 0.5) * (this.hw / this.w) - 0.5;
    const fy = (sy + 0.5) * (this.hh / this.h) - 0.5;
    let x0 = fx | 0;
    let y0 = fy | 0;
    let ax = fx - x0;
    let ay = fy - y0;
    if (x0 < 0) {
      x0 = 0;
      ax = 0;
    } else if (x0 > this.hw - 2) {
      x0 = this.hw - 2;
      ax = 1;
    }
    if (y0 < 0) {
      y0 = 0;
      ay = 0;
    } else if (y0 > this.hh - 2) {
      y0 = this.hh - 2;
      ay = 1;
    }
    const i = y0 * this.hw + x0;
    const A = this.ao;
    return (A[i] * (1 - ax) + A[i + 1] * ax) * (1 - ay) + (A[i + this.hw] * (1 - ax) + A[i + this.hw + 1] * ax) * ay;
  }

  /** Screen-space ambient occlusion from the depth pre-pass (half resolution, depth-aware blur). */
  _ssao(strength, R) {
    const { w, h, hw, hh, ss, zb, ao, aoT } = this;
    const fs = this.f;
    const cxs = (this.W / 2) * ss;
    const cys = this.cy * ss;
    const kx = w / hw;
    const ky = h / hh;
    const NS = 10;
    const R2 = R * R;
    for (let y = 0; y < hh; y++) {
      const py = Math.min(h - 1, ((y + 0.5) * ky) | 0);
      const py1 = Math.min(h - 1, py + ss);
      for (let x = 0; x < hw; x++) {
        const px = Math.min(w - 1, ((x + 0.5) * kx) | 0);
        const iw = zb[py * w + px];
        if (iw <= 0) {
          ao[y * hw + x] = 1;
          continue;
        }
        const z = 1 / iw;
        const X = ((px - cxs) / fs) * z;
        const Y = -((py - cys) / fs) * z;
        const px1 = Math.min(w - 1, px + ss);
        let iw1 = zb[py * w + px1];
        let iw2 = zb[py1 * w + px];
        if (iw1 <= 0) iw1 = iw;
        if (iw2 <= 0) iw2 = iw;
        const z1 = 1 / iw1;
        const z2 = 1 / iw2;
        const ax = ((px1 - cxs) / fs) * z1 - X;
        const ay = -((py - cys) / fs) * z1 - Y;
        const az = z1 - z;
        const bx = ((px - cxs) / fs) * z2 - X;
        const by = -((py1 - cys) / fs) * z2 - Y;
        const bz = z2 - z;
        let nx = ay * bz - az * by;
        let ny = az * bx - ax * bz;
        let nz = ax * by - ay * bx;
        const nl = Math.sqrt(nx * nx + ny * ny + nz * nz);
        if (nl < 1e-9) {
          ao[y * hw + x] = 1;
          continue;
        }
        nx /= nl;
        ny /= nl;
        nz /= nl;
        if (nz < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }
        let rp = (R * fs * (hw / w)) / z; // radius in half-resolution pixels
        rp = rp < 2 ? 2 : rp > 36 ? 36 : rp;
        const rot = hash3(x, y, 5) * 6.2831853;
        let occ = 0;
        for (let i = 0; i < NS; i++) {
          const ang = rot + i * 2.39996323;
          const rad = rp * Math.sqrt((i + 0.5) / NS);
          let sx = (px + Math.cos(ang) * rad * kx) | 0;
          let sy = (py + Math.sin(ang) * rad * ky) | 0;
          sx = sx < 0 ? 0 : sx >= w ? w - 1 : sx;
          sy = sy < 0 ? 0 : sy >= h ? h - 1 : sy;
          const iws = zb[sy * w + sx];
          if (iws <= 0) continue;
          const zs = 1 / iws;
          const vx = ((sx - cxs) / fs) * zs - X;
          const vy = -((sy - cys) / fs) * zs - Y;
          const vz = zs - z;
          const d2 = vx * vx + vy * vy + vz * vz;
          if (d2 >= R2 || d2 < 1e-10) continue;
          const c = (vx * nx + vy * ny + vz * nz) / Math.sqrt(d2);
          if (c > 0.12) occ += (c - 0.12) * (1 - d2 / R2);
        }
        const v = 1 - Math.min(1, (occ / NS) * 2.6 * strength);
        ao[y * hw + x] = v < 0.06 ? 0.06 : v;
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? aoT : ao;
      const dst = pass ? ao : aoT;
      const dx = pass ? 0 : 1;
      const dy = pass ? 1 : 0;
      for (let y = 0; y < hh; y++) {
        const py = Math.min(h - 1, ((y + 0.5) * ky) | 0);
        for (let x = 0; x < hw; x++) {
          const px = Math.min(w - 1, ((x + 0.5) * kx) | 0);
          const iw = zb[py * w + px];
          let sum = 0;
          let sw = 0;
          for (let j = -2; j <= 2; j++) {
            const xx = x + dx * j;
            const yy = y + dy * j;
            if (xx < 0 || xx >= hw || yy < 0 || yy >= hh) continue;
            const pxx = Math.min(w - 1, ((xx + 0.5) * kx) | 0);
            const pyy = Math.min(h - 1, ((yy + 0.5) * ky) | 0);
            const iwj = zb[pyy * w + pxx];
            const wgt = iw > 0 && iwj > 0 ? Math.max(0, 1 - Math.abs(iwj - iw) / (iw * 0.02)) : iw <= 0 && iwj <= 0 ? 1 : 0;
            sum += src[yy * hw + xx] * wgt;
            sw += wgt;
          }
          dst[y * hw + x] = sw > 0 ? sum / sw : src[y * hw + x];
        }
      }
    }
  }

  /** Depth map of the scene seen along the key light (orthographic), for volumetric shafts. */
  _buildSM(list, o = {}) {
    const N = o.size || 384;
    const L = this.key.dir;
    let rx = L[2];
    let rz = -L[0];
    let rl = Math.hypot(rx, rz);
    if (rl < 1e-3) {
      rx = 1;
      rz = 0;
      rl = 1;
    }
    rx /= rl;
    rz /= rl;
    const ux = L[1] * rz;
    const uy = L[2] * rx - L[0] * rz;
    const uz = -L[1] * rx;
    const O = o.center || [0, 2, 0];
    const half = o.half || 14;
    this.smN = N;
    this.smB = { L, R: [rx, 0, rz], U: [ux, uy, uz], o: O, half };
    const sm = this.sm && this.sm.length === N * N ? this.sm : (this.sm = new Float32Array(N * N));
    sm.fill(-1e9);
    for (const mesh of list) {
      const m = mesh.material;
      if (m.alpha < 1 || m.texAlpha || m.floor || m.unlit || mesh.userData.noShadow) continue;
      const P = mesh.geometry.attributes.position.array;
      const n = P.length / 3;
      if (this.smV.length < n * 3) this.smV = new Float32Array(n * 6);
      const b = this.smV;
      const Mw = mesh.matrixWorld.elements;
      for (let i = 0; i < n; i++) {
        const x = P[i * 3];
        const y = P[i * 3 + 1];
        const z = P[i * 3 + 2];
        const wx = Mw[0] * x + Mw[4] * y + Mw[8] * z + Mw[12] - O[0];
        const wy = Mw[1] * x + Mw[5] * y + Mw[9] * z + Mw[13] - O[1];
        const wz = Mw[2] * x + Mw[6] * y + Mw[10] * z + Mw[14] - O[2];
        b[i * 3] = ((wx * rx + wz * rz) / half) * 0.5 * N + 0.5 * N;
        b[i * 3 + 1] = ((wx * ux + wy * uy + wz * uz) / half) * 0.5 * N + 0.5 * N;
        b[i * 3 + 2] = wx * L[0] + wy * L[1] + wz * L[2];
      }
      for (let t = 0; t < n; t += 3) {
        const ax = b[t * 3];
        const ay = b[t * 3 + 1];
        const az = b[t * 3 + 2];
        const bx = b[t * 3 + 3];
        const by = b[t * 3 + 4];
        const bz = b[t * 3 + 5];
        const cx = b[t * 3 + 6];
        const cy = b[t * 3 + 7];
        const cz = b[t * 3 + 8];
        const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
        if (area === 0) continue;
        const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
        const x1 = Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx)));
        const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy)));
        const y1 = Math.min(N - 1, Math.ceil(Math.max(ay, by, cy)));
        if (x1 < x0 || y1 < y0) continue;
        const ia = 1 / area;
        const A0 = (by - cy) * ia;
        const B0 = (cx - bx) * ia;
        const A1 = (cy - ay) * ia;
        const B1 = (ax - cx) * ia;
        const A2 = (ay - by) * ia;
        const B2 = (bx - ax) * ia;
        for (let y = y0; y <= y1; y++) {
          const py = y + 0.5;
          let w0 = (py - by) * B0 + (x0 + 0.5 - bx) * A0;
          let w1 = (py - cy) * B1 + (x0 + 0.5 - cx) * A1;
          let w2 = (py - ay) * B2 + (x0 + 0.5 - ax) * A2;
          let idx = y * N + x0;
          for (let x = x0; x <= x1; x++, idx++, w0 += A0, w1 += A1, w2 += A2) {
            if (w0 < 0 || w1 < 0 || w2 < 0) continue;
            const d = w0 * az + w1 * bz + w2 * cz;
            if (d > sm[idx]) sm[idx] = d;
          }
        }
      }
    }
  }

  /** 0..1 visibility of a world point in the key light's shadow map (2x2 PCF). */
  _smVis(wx, wy, wz) {
    const B = this.smB;
    const N = this.smN;
    const sm = this.sm;
    const x = wx - B.o[0];
    const y = wy - B.o[1];
    const z = wz - B.o[2];
    const u = ((x * B.R[0] + z * B.R[2]) / B.half) * 0.5 * N + 0.5 * N - 0.5;
    const v = ((x * B.U[0] + y * B.U[1] + z * B.U[2]) / B.half) * 0.5 * N + 0.5 * N - 0.5;
    if (u < 0 || v < 0 || u > N - 1.001 || v > N - 1.001) return 1;
    const d = x * B.L[0] + y * B.L[1] + z * B.L[2] - 0.1;
    const x0 = u | 0;
    const y0 = v | 0;
    const ax = u - x0;
    const ay = v - y0;
    const i = y0 * N + x0;
    return ((d >= sm[i] ? 1 : 0) * (1 - ax) + (d >= sm[i + 1] ? 1 : 0) * ax) * (1 - ay) + ((d >= sm[i + N] ? 1 : 0) * (1 - ax) + (d >= sm[i + N + 1] ? 1 : 0) * ax) * ay;
  }

  /** Ray-marched in-scattering of the spot lights through a drifting density (half resolution). */
  _volumetric() {
    const { w, h, hw, hh, zb, volc, volT } = this;
    const V = this.vol;
    const spots = V.only != null ? [this.spots[V.only]] : this.spots;
    const e = this.V.elements;
    const fs = this.f * (hw / w);
    const cxh = (this.W / 2) * (hw / w);
    const cyh = this.cy * (hh / h);
    const cam = this.cam;
    const N = V.steps || 18;
    // V.only: index of the single spot to march (the others still light the surfaces)
    const g = V.anisotropy ?? 0.4;
    const maxD = V.maxDist ?? 40;
    const time = V.time || 0;
    const nz = V.noise ?? 0.5;
    const ns = V.noiseScale ?? 0.3;
    const noise = this.noise;
    volc.fill(0);
    for (let y = 0; y < hh; y++) {
      const py = Math.min(h - 1, ((y + 0.5) * (h / hh)) | 0);
      for (let x = 0; x < hw; x++) {
        const px = Math.min(w - 1, ((x + 0.5) * (w / hw)) | 0);
        const iw = zb[py * w + px];
        let dEnd = iw > 0 ? 1 / iw : maxD;
        if (dEnd > maxD) dEnd = maxD;
        const sx = (x + 0.5 - cxh) / fs;
        const sy = -(y + 0.5 - cyh) / fs;
        const rx = e[0] * sx + e[1] * sy - e[2];
        const ry = e[4] * sx + e[5] * sy - e[6];
        const rz = e[8] * sx + e[9] * sy - e[10];
        const rl = Math.sqrt(rx * rx + ry * ry + rz * rz);
        const stepL = dEnd / N;
        const jit = hash3(x, y, 11);
        let r = 0;
        let gg = 0;
        let b = 0;
        for (let i = 0; i < N; i++) {
          const t = (i + jit) * stepL;
          const X = cam.x + rx * t;
          const Y = cam.y + ry * t;
          const Z = cam.z + rz * t;
          const n = noise3(noise, X * ns + time * 0.07, Y * ns - time * 0.16, Z * ns + time * 0.03);
          const dens = Math.max(0.05, 1 + nz * (n * 2 - 1) * 1.6);
          for (let s = 0; s < spots.length; s++) {
            const S = spots[s];
            const lx = S.pos[0] - X;
            const ly = S.pos[1] - Y;
            const lz = S.pos[2] - Z;
            const d2 = lx * lx + ly * ly + lz * lz;
            const dl = Math.sqrt(d2) || 1e-4;
            const ca = -(lx * S.dir[0] + ly * S.dir[1] + lz * S.dir[2]) / dl;
            if (ca <= S.cos1) continue;
            const att = (ca >= S.cos0 ? 1 : sstep(S.cos1, S.cos0, ca)) * ((S.range * S.range) / (S.range * S.range + d2));
            if (att < 0.003) continue;
            const vis = this.sm ? this._smVis(X, Y, Z) : 1;
            if (vis <= 0) continue;
            const ct = (lx * rx + ly * ry + lz * rz) / (dl * rl);
            const ph = (1 - g * g) / Math.pow(1 + g * g - 2 * g * ct, 1.5);
            const k = att * vis * ph * dens * stepL;
            r += S.col[0] * k;
            gg += S.col[1] * k;
            b += S.col[2] * k;
          }
        }
        const o = (y * hw + x) * 3;
        const k = V.density * 0.12;
        volc[o] = r * k;
        volc[o + 1] = gg * k;
        volc[o + 2] = b * k;
      }
    }
    // 3x3 box blur, twice: removes the per-pixel jitter
    for (let pass = 0; pass < 2; pass++) {
      const src = pass ? volT : volc;
      const dst = pass ? volc : volT;
      for (let y = 0; y < hh; y++) {
        const ya = y > 0 ? -hw : 0;
        const yb = y < hh - 1 ? hw : 0;
        for (let x = 0; x < hw; x++) {
          const xa = x > 0 ? -1 : 0;
          const xb = x < hw - 1 ? 1 : 0;
          const i = (y * hw + x) * 3;
          for (let c = 0; c < 3; c++) {
            dst[i + c] =
              (src[i + c] + src[i + xa * 3 + c] + src[i + xb * 3 + c] + src[i + ya * 3 + c] + src[i + yb * 3 + c] + src[i + xa * 3 + ya * 3 + c] + src[i + xb * 3 + ya * 3 + c] + src[i + xa * 3 + yb * 3 + c] + src[i + xb * 3 + yb * 3 + c]) * 0.1111111;
          }
        }
      }
    }
  }

  /** Depth-tested 3D sprites (steam, dust, droplets): soft discs, alpha or additive, fogged. */
  _drawSprites(list) {
    const { w, h, ss, zb, col, al } = this;
    const f = this.f * ss;
    const cx = (this.W / 2) * ss;
    const cy = this.cy * ss;
    const e = this.V.elements;
    const fog = this.fog;
    for (const s of list) {
      const p = s.p;
      const vx = e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12];
      const vy = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13];
      const vz = e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14];
      const depth = -vz;
      if (depth < this.near) continue;
      const iwS = 1 / depth;
      const sx = cx + vx * iwS * f;
      const sy = cy - vy * iwS * f;
      const rp = Math.min(s.r * f * iwS, 1200);
      if (rp < 0.6) continue;
      const x0 = Math.max(0, Math.floor(sx - rp));
      const x1 = Math.min(w - 1, Math.ceil(sx + rp));
      const y0 = Math.max(0, Math.floor(sy - rp));
      const y1 = Math.min(h - 1, Math.ceil(sy + rp));
      if (x1 < x0 || y1 < y0) continue;
      let A = s.a;
      if (fog && !s.add) A *= 1 - this._fogAt(p[0], p[1], p[2]);
      if (A <= 0.002) continue;
      const irp = 1 / rp;
      const soft = Math.max(0.02, s.r * 0.8);
      const c = s.col;
      const add = !!s.add;
      for (let y = y0; y <= y1; y++) {
        const dy = (y + 0.5 - sy) * irp;
        const dy2 = dy * dy;
        let idx = y * w + x0;
        for (let x = x0; x <= x1; x++, idx++) {
          const dx = (x + 0.5 - sx) * irp;
          const d2 = dx * dx + dy2;
          if (d2 >= 1) continue;
          const k = 1 - d2;
          let a = A * k * k;
          const z = zb[idx];
          if (z > 0) {
            const sf = (1 / z - depth) / soft;
            if (sf <= 0) continue;
            if (sf < 1) a *= sf;
          }
          const o = idx * 3;
          if (add) {
            col[o] += c[0] * a;
            col[o + 1] += c[1] * a;
            col[o + 2] += c[2] * a;
            if (al[idx] < 1) al[idx] = Math.min(1, al[idx] + a);
          } else {
            col[o] += (c[0] - col[o]) * a;
            col[o + 1] += (c[1] - col[o + 1]) * a;
            col[o + 2] += (c[2] - col[o + 2]) * a;
            al[idx] += a * (1 - al[idx]);
          }
        }
      }
    }
  }

  /**
   * Thin-lens depth of field on the resolved image: circle of confusion from the depth buffer,
   * scatter-as-gather bokeh at half resolution (a tap contributes when its own blur reaches the
   * centre; taps behind the centre cannot spread beyond the centre's own blur).
   */
  _dof(D) {
    const { W, H, hw, hh, rgb, ra2, rdep, coc } = this;
    const iF = 1 / D.focus;
    const K = D.strength;
    const maxC = D.max ?? 18;
    const np = W * H;
    for (let i = 0; i < np; i++) {
      const iw = rdep[i];
      const c = iw > 0 ? Math.abs(iw - iF) * K : maxC;
      coc[i] = c > maxC ? maxC : c;
    }
    const { hc, ha, hiw, hdc, hc2, ha2, hd2, hb, hf, tx, ty, td } = this;
    for (let y = 0; y < hh; y++) {
      for (let x = 0; x < hw; x++) {
        const i = y * 2 * W + x * 2;
        const o = y * hw + x;
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        let iw = 0;
        let n = 0;
        let c = 0;
        for (let j = 0; j < 2; j++)
          for (let k = 0; k < 2; k++) {
            const q = i + j * W + k;
            r += rgb[q * 3];
            g += rgb[q * 3 + 1];
            b += rgb[q * 3 + 2];
            a += ra2[q];
            if (rdep[q] > 0) {
              iw += rdep[q];
              n++;
            }
            if (coc[q] > c) c = coc[q];
          }
        hc[o * 3] = r * 0.25;
        hc[o * 3 + 1] = g * 0.25;
        hc[o * 3 + 2] = b * 0.25;
        ha[o] = a * 0.25;
        hiw[o] = n ? iw / n : 0;
        hdc[o] = c;
      }
    }
    // 3x3 pre-filter: one tap per pixel then stands for a small area, so bright points become discs
    for (let y = 0; y < hh; y++) {
      const ya = y > 0 ? -hw : 0;
      const yb = y < hh - 1 ? hw : 0;
      for (let x = 0; x < hw; x++) {
        const xa = x > 0 ? -1 : 0;
        const xb = x < hw - 1 ? 1 : 0;
        const i = y * hw + x;
        const j0 = i + xa + ya;
        const j1 = i + xb + ya;
        const j2 = i + xa + yb;
        const j3 = i + xb + yb;
        for (let c = 0; c < 3; c++) hc2[i * 3 + c] = (hc[i * 3 + c] + hc[j0 * 3 + c] + hc[j1 * 3 + c] + hc[j2 * 3 + c] + hc[j3 * 3 + c]) * 0.2;
        ha2[i] = (ha[i] + ha[j0] + ha[j1] + ha[j2] + ha[j3]) * 0.2;
        hd2[i] = Math.max(hdc[i], hdc[j0], hdc[j1], hdc[j2], hdc[j3]);
      }
    }
    // tiles that are entirely in focus (with their neighbours) skip the gather
    const tw = Math.ceil(hw / 8);
    const th = Math.ceil(hh / 8);
    if (!this.tiles || this.tiles.length !== tw * th * 2) this.tiles = new Float32Array(tw * th * 2);
    const T = this.tiles;
    T.fill(0);
    for (let y = 0; y < hh; y++) {
      const ty0 = (y >> 3) * tw;
      for (let x = 0; x < hw; x++) {
        const v = hd2[y * hw + x];
        if (v > T[ty0 + (x >> 3)]) T[ty0 + (x >> 3)] = v;
      }
    }
    for (let ty0 = 0; ty0 < th; ty0++)
      for (let tx0 = 0; tx0 < tw; tx0++) {
        let mx = 0;
        for (let j = -1; j <= 1; j++)
          for (let i = -1; i <= 1; i++) {
            const xx = tx0 + i;
            const yy = ty0 + j;
            if (xx < 0 || xx >= tw || yy < 0 || yy >= th) continue;
            const v = T[yy * tw + xx];
            if (v > mx) mx = v;
          }
        T[tw * th + ty0 * tw + tx0] = mx;
      }
    const R = maxC * 0.5; // gather radius in half-resolution pixels
    const NT = 56;
    for (let t = 0; t < NT; t++) {
      const rad = R * Math.sqrt((t + 0.5) / NT);
      tx[t] = Math.round(Math.cos(t * 2.39996323) * rad);
      ty[t] = Math.round(Math.sin(t * 2.39996323) * rad);
      td[t] = Math.sqrt(tx[t] * tx[t] + ty[t] * ty[t]);
    }
    for (let py = 0; py < hh; py++) {
      for (let px = 0; px < hw; px++) {
        const j = py * hw + px;
        if (T[tw * th + (py >> 3) * tw + (px >> 3)] < 0.5) {
          hb[j] = 0;
          hf[j] = 0;
          continue;
        }
        const cw = hd2[j] * 0.5;
        const ci = hiw[j];
        let sr = 0;
        let sg = 0;
        let sb = 0;
        let sa = 0;
        let sw = 0;
        let fr = 0;
        let fg = 0;
        let fb = 0;
        let fa = 0;
        let fw = 0;
        for (let t = 0; t < NT; t++) {
          const x = px + tx[t];
          const y = py + ty[t];
          if (x < 0 || x >= hw || y < 0 || y >= hh) continue;
          const q = y * hw + x;
          const dist = td[t];
          let tc = hd2[q] * 0.5;
          if (tc <= dist - 1) continue;
          const o3 = q * 3;
          if (hiw[q] > ci * 1.03) {
            // nearer than the centre: its blur spreads over the centre
            let wgt = tc - dist + 1;
            if (wgt > 1) wgt = 1;
            fr += hc2[o3] * wgt;
            fg += hc2[o3 + 1] * wgt;
            fb += hc2[o3 + 2] * wgt;
            fa += ha2[q] * wgt;
            fw += wgt;
          } else {
            // level or behind: it cannot spread beyond the centre's own blur
            if (tc > cw) tc = cw;
            const wgt = tc - dist + 1;
            if (wgt <= 0) continue;
            sr += hc2[o3] * wgt;
            sg += hc2[o3 + 1] * wgt;
            sb += hc2[o3 + 2] * wgt;
            sa += ha2[q] * wgt;
            sw += wgt;
          }
        }
        const j3 = j * 3;
        if (sw > 0) {
          hc[j3] = sr / sw;
          hc[j3 + 1] = sg / sw;
          hc[j3 + 2] = sb / sw;
          ha[j] = sa / sw;
          hb[j] = sstep(0.6, 2.4, cw * 2);
        } else {
          hc[j3] = hc2[j3];
          hc[j3 + 1] = hc2[j3 + 1];
          hc[j3 + 2] = hc2[j3 + 2];
          ha[j] = ha2[j];
          hb[j] = 0;
        }
        hf[j] = fw > 0 ? fw / (fw + 2) : 0;
        if (fw > 0) {
          this.fc[j3] = fr / fw;
          this.fc[j3 + 1] = fg / fw;
          this.fc[j3 + 2] = fb / fw;
          this.fa[j] = fa / fw;
        } else this.fa[j] = 0;
      }
    }
    for (let y = 0; y < H; y++) {
      const fy = (y + 0.5) * 0.5 - 0.5;
      let y0 = Math.floor(fy);
      let ay = fy - y0;
      if (y0 < 0) {
        y0 = 0;
        ay = 0;
      } else if (y0 > hh - 2) {
        y0 = hh - 2;
        ay = 1;
      }
      for (let x = 0; x < W; x++) {
        const fx = (x + 0.5) * 0.5 - 0.5;
        let x0 = Math.floor(fx);
        let ax = fx - x0;
        if (x0 < 0) {
          x0 = 0;
          ax = 0;
        } else if (x0 > hw - 2) {
          x0 = hw - 2;
          ax = 1;
        }
        const i00 = y0 * hw + x0;
        const i10 = i00 + 1;
        const i01 = i00 + hw;
        const i11 = i01 + 1;
        const w00 = (1 - ax) * (1 - ay);
        const w10 = ax * (1 - ay);
        const w01 = (1 - ax) * ay;
        const w11 = ax * ay;
        const kb = hb[i00] * w00 + hb[i10] * w10 + hb[i01] * w01 + hb[i11] * w11;
        const kf = hf[i00] * w00 + hf[i10] * w10 + hf[i01] * w01 + hf[i11] * w11;
        if (kb < 0.002 && kf < 0.002) continue;
        const a3 = i00 * 3;
        const b3 = i10 * 3;
        const c3 = i01 * 3;
        const d3 = i11 * 3;
        const br = hc[a3] * w00 + hc[b3] * w10 + hc[c3] * w01 + hc[d3] * w11;
        const bg = hc[a3 + 1] * w00 + hc[b3 + 1] * w10 + hc[c3 + 1] * w01 + hc[d3 + 1] * w11;
        const bb = hc[a3 + 2] * w00 + hc[b3 + 2] * w10 + hc[c3 + 2] * w01 + hc[d3 + 2] * w11;
        const ba = ha[i00] * w00 + ha[i10] * w10 + ha[i01] * w01 + ha[i11] * w11;
        const o = (y * W + x) * 3;
        const pi = y * W + x;
        let r = rgb[o];
        let g = rgb[o + 1];
        let b = rgb[o + 2];
        let a = ra2[pi];
        if (kb >= 0.002) {
          r += (br - r) * kb;
          g += (bg - g) * kb;
          b += (bb - b) * kb;
          a += (ba - a) * kb;
        }
        if (kf >= 0.002) {
          // the blurred foreground in front of this pixel (colour and coverage are premultiplied)
          const fr = this.fc[a3] * w00 + this.fc[b3] * w10 + this.fc[c3] * w01 + this.fc[d3] * w11;
          const fg = this.fc[a3 + 1] * w00 + this.fc[b3 + 1] * w10 + this.fc[c3 + 1] * w01 + this.fc[d3 + 1] * w11;
          const fb = this.fc[a3 + 2] * w00 + this.fc[b3 + 2] * w10 + this.fc[c3 + 2] * w01 + this.fc[d3 + 2] * w11;
          const fa = this.fa[i00] * w00 + this.fa[i10] * w10 + this.fa[i01] * w01 + this.fa[i11] * w11;
          const q = Math.min(1, fa * 1.5) * kf;
          r = r * (1 - q) + fr * kf;
          g = g * (1 - q) + fg * kf;
          b = b * (1 - q) + fb * kf;
          a = a * (1 - q) + fa * kf;
        }
        rgb[o] = r;
        rgb[o + 1] = g;
        rgb[o + 2] = b;
        ra2[pi] = a;
      }
    }
  }

  // Render: shadow pass -> mirror pass -> depth pre-pass (AO) -> main pass -> particles -> volumetrics.
  render(root, o = {}) {
    const { floorY = 0, shadow = 0.6, blur = 7, reflectBlur = 3, ao = 0, aoRadius = 0.7, dof = null, fog = null, spots = null, vol = null, sprites = null, sm = null } = o;
    this.floorY = floorY;
    this.dof = dof;
    this.fog = fog;
    this.spots = spots && spots.length ? spots : null;
    this.vol = this.spots && vol && vol.density > 0 ? vol : null;
    root.updateMatrixWorld(true);
    const list = [];
    const floor = [];
    root.traverse((o2) => {
      if (!o2.isMesh || !o2.visible) return;
      let p = o2.parent;
      while (p) {
        if (!p.visible) return;
        p = p.parent;
      }
      (o2.material.floor ? floor : list).push(o2);
    });
    // opaque first, and nearest first inside each group: hidden pixels are then rejected by the
    // depth test before they are shaded (layered models cost far less)
    const depthOf = (o2) => {
      const g = o2.geometry;
      if (!g.boundingBox) g.computeBoundingBox();
      const c = g.boundingBox.getCenter(_v);
      c.applyMatrix4(o2.matrixWorld).applyMatrix4(this.V);
      return c.z;
    };
    const dcache = new Map();
    for (const o2 of list) dcache.set(o2, depthOf(o2));
    // a texture-alpha layer (fog on glass, decals) counts as see-through even though its own alpha is 1
    const see = (o2) => o2.material.alpha < 1 || o2.material.texAlpha;
    list.sort((a, b) => {
      const oa = see(a) ? 1 : 0;
      const ob = see(b) ? 1 : 0;
      if (oa !== ob) return oa - ob;
      const da = dcache.get(a);
      const db = dcache.get(b);
      // view-space z is negative in front of the camera, so a larger z is nearer;
      // blended surfaces need the opposite order (far to near)
      return oa === 0 ? db - da : da - db;
    });
    // shadows (half res)
    this.sh.fill(0);
    if (shadow > 0) for (const o2 of list) if (!o2.userData.noShadow && (!see(o2) || o2.userData.shadow)) this._mesh(o2, 3, floorY);
    this._blur(this.sh, blur);
    this._blur(this.sh, Math.max(1, blur >> 1));
    // mirror (half res)
    this.rc.fill(0);
    this.ra.fill(0);
    this.rz.fill(0);
    for (const o2 of list) if (!o2.userData.noReflect && !see(o2)) this._mesh(o2, 1, floorY);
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
    // depth pre-pass + ambient occlusion
    this.pre = ao > 0;
    if (this.pre) {
      for (const o2 of floor) this._mesh(o2, 4, floorY);
      // see-through layers stay out of the pre-pass (mesh.userData.pre = true opts in), so stacked
      // glass, fog and droplets still blend instead of punching holes into each other
      for (const o2 of list) if (!see(o2) || o2.userData.pre) this._mesh(o2, 4, floorY);
      this._ssao(ao, aoRadius);
      this.aok = ao;
    } else this.aok = 0;
    if (this.spots) this._buildSM(list, sm || {});
    else this.sm = null;
    for (const o2 of floor) this._mesh(o2, 0, floorY);
    for (const o2 of list) this._mesh(o2, 0, floorY);
    if (sprites && sprites.length) this._drawSprites(sprites);
    if (this.vol) this._volumetric();
  }

  // Resolve (downsample), depth of field, volumetric light, tone-map and draw the layer.
  blit(ctx, { alpha = 1 } = {}) {
    const { W, H, ss, w, h, col, al, zb, rgb, ra2, rdep } = this;
    const inv = 1 / (ss * ss);
    let p = 0;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++, p++) {
        let r = 0;
        let g = 0;
        let b = 0;
        let a = 0;
        let iw = 0;
        for (let j = 0; j < ss; j++) {
          const row = (y * ss + j) * w + x * ss;
          for (let i = 0; i < ss; i++) {
            const k = row + i;
            const kk = al[k];
            r += col[k * 3] * kk;
            g += col[k * 3 + 1] * kk;
            b += col[k * 3 + 2] * kk;
            a += kk;
            if (zb[k] > iw) iw = zb[k];
          }
        }
        const o = p * 3;
        rgb[o] = r * inv;
        rgb[o + 1] = g * inv;
        rgb[o + 2] = b * inv;
        ra2[p] = a * inv;
        rdep[p] = iw;
      }
    }
    if (this.dof && this.dof.strength > 0) this._dof(this.dof);
    if (this.vol) {
      const { hw, hh, volc } = this;
      for (let y = 0; y < H; y++) {
        const fy = (y + 0.5) * 0.5 - 0.5;
        let y0 = Math.floor(fy);
        let ay = fy - y0;
        if (y0 < 0) {
          y0 = 0;
          ay = 0;
        } else if (y0 > hh - 2) {
          y0 = hh - 2;
          ay = 1;
        }
        for (let x = 0; x < W; x++) {
          const fx = (x + 0.5) * 0.5 - 0.5;
          let x0 = Math.floor(fx);
          let ax = fx - x0;
          if (x0 < 0) {
            x0 = 0;
            ax = 0;
          } else if (x0 > hw - 2) {
            x0 = hw - 2;
            ax = 1;
          }
          const i00 = (y0 * hw + x0) * 3;
          const i10 = i00 + 3;
          const i01 = i00 + hw * 3;
          const i11 = i01 + 3;
          const w00 = (1 - ax) * (1 - ay);
          const w10 = ax * (1 - ay);
          const w01 = (1 - ax) * ay;
          const w11 = ax * ay;
          const o = (y * W + x) * 3;
          rgb[o] += volc[i00] * w00 + volc[i10] * w10 + volc[i01] * w01 + volc[i11] * w11;
          rgb[o + 1] += volc[i00 + 1] * w00 + volc[i10 + 1] * w10 + volc[i01 + 1] * w01 + volc[i11 + 1] * w11;
          rgb[o + 2] += volc[i00 + 2] * w00 + volc[i10 + 2] * w10 + volc[i01 + 2] * w01 + volc[i11 + 2] * w11;
        }
      }
    }
    const out = this.img.data;
    const ex = this.exposure;
    p = 0;
    for (let i = 0; i < W * H; i++, p += 4) {
      const a = ra2[i];
      if (a > 0.0005) {
        const ia = ex / a;
        let r = rgb[i * 3] * ia;
        let g = rgb[i * 3 + 1] * ia;
        let b = rgb[i * 3 + 2] * ia;
        r = (r * (2.51 * r + 0.03)) / (r * (2.43 * r + 0.59) + 0.14);
        g = (g * (2.51 * g + 0.03)) / (g * (2.43 * g + 0.59) + 0.14);
        b = (b * (2.51 * b + 0.03)) / (b * (2.43 * b + 0.59) + 0.14);
        out[p] = L2S[(c01(r) * 4096) | 0];
        out[p + 1] = L2S[(c01(g) * 4096) | 0];
        out[p + 2] = L2S[(c01(b) * 4096) | 0];
        out[p + 3] = (c01(a) * 255 * alpha) | 0;
      } else out[p + 3] = 0;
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
