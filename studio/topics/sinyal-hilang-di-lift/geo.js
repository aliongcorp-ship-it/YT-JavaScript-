// Geometry and canvas helpers shared by set.js and stage.js of the lift video.
// Everything is built in code; no image files.
import { THREE, cyl, tex, normalMap } from '../../web/engine/pro3d.js';

export const TAU = Math.PI * 2;
export const mk = (g, m) => new THREE.Mesh(g, m);
export const mkCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
export const cv = (w, h, draw) => {
  const c = mkCanvas(w, h);
  draw(c.getContext('2d'), w, h);
  return c;
};
export const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const sstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, k) => a + (b - a) * k;
export const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mixRgb = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k));
export const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
export const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/**
 * Quad from four corners: a bottom-left, b bottom-right, c top-right, d top-left as seen from the
 * side the normal points to. uv = [u0, vTop, u1, vBottom] (the canvas is not flipped).
 */
export function q4(a, b, c, d, n, uv = [0, 0, 1, 1]) {
  const P = [a, b, c, a, c, d];
  const U = [
    [uv[0], uv[3]],
    [uv[2], uv[3]],
    [uv[2], uv[1]],
    [uv[0], uv[1]],
    [uv[2], uv[1]],
    [uv[0], uv[3]],
  ];
  const pos = [];
  const nor = [];
  const uvs = [];
  P.forEach((p, i) => {
    pos.push(p[0], p[1], p[2]);
    nor.push(n[0], n[1], n[2]);
    uvs.push(U[i][0], U[i][1]);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return g;
}
/** Horizontal quad (normal up); the canvas top edge is the far (-z) side. */
export const planeXZ = (x0, x1, z0, z1, y = 0, uv = [0, 0, 1, 1]) => q4([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], uv);

/** Many transformed copies of a geometry as one mesh geometry. list = [[geometry, Matrix4], ...]. */
export function merged(list) {
  const pos = [];
  const nor = [];
  const uv = [];
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  for (const [g0, m] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    const P = g.attributes.position.array;
    const N = g.attributes.normal.array;
    const U = g.attributes.uv ? g.attributes.uv.array : null;
    nm.getNormalMatrix(m);
    for (let i = 0; i < P.length; i += 3) {
      v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      n.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize();
      nor.push(n.x, n.y, n.z);
      if (U) uv.push(U[(i / 3) * 2], U[(i / 3) * 2 + 1]);
      else uv.push(0, 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
export const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));
const Zv = new THREE.Vector3(0, 0, 1);
/** A thin cylinder between two points: [geometry, matrix] for merged(). */
export function seg(a, b, r, n = 6) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const l = d.length() || 1e-6;
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), new THREE.Quaternion().setFromUnitVectors(Zv, d.multiplyScalar(1 / l)), new THREE.Vector3(1, 1, 1));
  return [cyl(r, l, n), m];
}
/** Floor texture with a three-level mip chain (the floor sampler needs it). */
export const mipsOf = (canvas, pxPerUnit) => {
  const out = [1, 4, 16].map((d) => {
    const c = mkCanvas(Math.max(2, Math.round(canvas.width / d)), Math.max(2, Math.round(canvas.height / d)));
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(canvas, 0, 0, c.width, c.height);
    return tex(c);
  });
  out.texels = pxPerUnit;
  out.tex = out[0];
  return out;
};

/**
 * Tangent-space normal map (tiling) of a brushed grain. vertical = the streaks run down the canvas.
 * Use it as mat({ nrm }) with a small nrmK; the highlight itself comes from mat({ aniso }).
 */
export function brushedGrain(size, seed, vertical = true, gain = 1.5) {
  const rnd = seeded(seed);
  const c = cv(size, size, (g, w, h) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    const N = Math.round(size * 7);
    for (let i = 0; i < N; i++) {
      const v = Math.round(128 + (rnd() - 0.5) * 170);
      const len = size * (0.12 + rnd() * 0.88);
      const p = Math.floor(rnd() * size);
      const o = rnd() * size;
      g.strokeStyle = `rgba(${v},${v},${v},${0.22 + rnd() * 0.5})`;
      g.lineWidth = rnd() < 0.82 ? 1 : 2;
      for (const s of [-1, 0, 1]) {
        g.beginPath();
        if (vertical) {
          g.moveTo(p + 0.5, o + s * size);
          g.lineTo(p + 0.5, o + len + s * size);
        } else {
          g.moveTo(o + s * size, p + 0.5);
          g.lineTo(o + len + s * size, p + 0.5);
        }
        g.stroke();
      }
    }
  });
  return normalMap(c, gain, true);
}
