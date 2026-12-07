// Geometry helpers and the cable for "Kenapa Sinyal HP Hilang di Dalam Lift? Ini Alasannya".
// Originally from the props of "HP Kena Air? Ini yang Harus Dilakukan": wall charger, cable, bedside table, a glass of
// water with bubbles, water droplets, a bowl of rice, a hair dryer, a desk fan, a microfibre cloth, a
// phone case and a close-up circuit board with a water bridge, mineral deposits and corrosion.
// Local frame: x right, y up, +z towards the viewer. Every texture is drawn here; no image files.
import { THREE, slabParts, box, cyl, lathe, ring, dome, extrude, rrPath, mat, tex, lin } from '../../web/engine/pro3d.js';

const TAU = Math.PI * 2;
const mk = (g, m) => new THREE.Mesh(g, m);
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (x) => {
  const t = x < 0 ? 0 : x > 1 ? 1 : x;
  return t * t * (3 - 2 * t);
};
const mkCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const cv = (w, h, draw) => {
  const c = mkCanvas(w, h);
  draw(c.getContext('2d'), w, h);
  return c;
};
const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
/** Rounded slab (thickness along z) as one group. */
const rslab = (w, h, d, r, material, e) => {
  const sp = slabParts(w, h, d, r, e, 8, 3);
  const g = new THREE.Group();
  g.add(mk(sp.front, material), mk(sp.back, material), mk(sp.side, material));
  return g;
};
/** Lay a slab flat: its thickness runs along y and its h along -z. */
const flat = (g) => {
  g.rotation.x = -Math.PI / 2;
  return g;
};
/** Stand a lathe (revolved around z) on its axis: +z becomes +y. */
const up = (m) => {
  m.rotation.x = -Math.PI / 2;
  return m;
};
/** Ellipsoid of revolution around z. */
const ellipsoid = (r, l, seg = 12, rows = 8) =>
  lathe(
    Array.from({ length: rows + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / rows) * Math.PI;
      return [r * Math.cos(a), l * Math.sin(a)];
    }),
    seg,
  );
/** Many transformed copies of a geometry as one mesh geometry. list = [[geometry, Matrix4], ...]. */
function merged(list) {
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
    const U = g.attributes.uv ? g.attributes.uv.array : new Float32Array((P.length / 3) * 2);
    nm.getNormalMatrix(m);
    for (let i = 0; i < P.length; i += 3) {
      v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      n.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize();
      nor.push(n.x, n.y, n.z);
    }
    for (let i = 0; i < U.length; i++) uv.push(U[i]);
  }
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  b.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  b.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return b;
}
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

export function buildCable(o = {}) {
  const root = new THREE.Group();
  const r = o.r ?? 0.04;
  const m = mat({ color: lin(o.color || '#737986'), rough: 0.55, metal: 0, env: 0.2, heat: false });
  const N = o.n ?? 56;
  const geo = cyl(r, 1, 12);
  const segs = [];
  for (let i = 0; i < N; i++) {
    const s = mk(geo, m);
    root.add(s);
    segs.push(s);
  }
  const plug = rslab(0.26, 0.1, 0.34, 0.04, m, 0.02);
  root.add(plug);
  const tip = mk(box(0.16, 0.05, 0.14), mat({ color: lin('#c3c8d2'), rough: 0.25, metal: 1, env: 0.9, heat: false }));
  tip.position.z = 0.22;
  plug.add(tip);
  const Z = new THREE.Vector3(0, 0, 1);
  const d = new THREE.Vector3();
  let path = [[0, 0, 0]];
  const cr = (p, u) => {
    const n = p.length - 1;
    const f = Math.min(1, Math.max(0, u)) * n;
    const i = Math.min(n - 1, Math.floor(f));
    const t = f - i;
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(n, i + 2)];
    const out = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const a = 2 * p1[k];
      const b = p2[k] - p0[k];
      const c = 2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k];
      const e = -p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k];
      out[k] = 0.5 * (a + b * t + c * t * t + e * t * t * t);
    }
    return out;
  };
  root.userData = {
    plug,
    /** Point on the current path at u (0..1), for callouts. */
    point: (u) => cr(path, u),
    /** pts: [[x, y, z], ...] from the charger to the phone; the plug is at the last point. */
    setPath(pts) {
      path = pts;
      for (let i = 0; i < N; i++) {
        const p0 = cr(pts, i / N);
        const p1 = cr(pts, (i + 1) / N);
        const s = segs[i];
        s.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
        d.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
        const l = d.length() || 1e-6;
        s.scale.set(1, 1, l * 1.12);
        s.quaternion.setFromUnitVectors(Z, d.multiplyScalar(1 / l));
      }
      const e = cr(pts, 1);
      const q = cr(pts, 1 - 0.5 / N);
      d.set(e[0] - q[0], e[1] - q[1], e[2] - q[2]).normalize();
      plug.quaternion.setFromUnitVectors(Z, d);
      plug.position.set(e[0] + d.x * 0.1, e[1] + d.y * 0.1, e[2] + d.z * 0.1);
    },
  };
  return root;
}

// geometry helpers shared with models.js and set.js
export { rslab, flat, up };
