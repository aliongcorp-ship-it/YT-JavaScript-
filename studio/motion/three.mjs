// Small shaded 3D for the motion engine: extruded/rounded meshes, painter sorting, affine screen textures.
// Coordinates: x right, y down, z away from the viewer.
import { g, TAU, clamp } from './engine.mjs';

const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
const LIGHT = norm([-0.55, -0.7, -0.55]), HALF = norm([LIGHT[0], LIGHT[1], LIGHT[2] - 1]), RIM = norm([0.85, 0.1, 0.45]);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export function rot([x, y, z], rx = 0, ry = 0, rz = 0) {
  let c = Math.cos(ry), s = Math.sin(ry); [x, z] = [x * c + z * s, -x * s + z * c];
  c = Math.cos(rx); s = Math.sin(rx); [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(rz); s = Math.sin(rz); [x, y] = [x * c - y * s, x * s + y * c];
  return [x, y, z];
}
export function roundedRect(w, h, r, n = 5) {
  const pts = [];
  for (const [cx, cy, a0] of [[w / 2 - r, -h / 2 + r, -Math.PI / 2], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, Math.PI / 2], [-w / 2 + r, -h / 2 + r, Math.PI]])
    for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return pts;
}
export const polygon = (r, n, a0 = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + (i / n) * TAU) * r, Math.sin(a0 + (i / n) * TAU) * r]);
/** Extrude a clockwise (screen) outline along z. */
export function extrude(outline, depth, color, { at = [0, 0, 0], side = color, front = color, spec = 0.35, tex = null } = {}) {
  const [ox, oy, oz] = at, d = depth / 2;
  const F = outline.map(([x, y]) => [x + ox, y + oy, oz - d]), B = outline.map(([x, y]) => [x + ox, y + oy, oz + d]);
  const faces = [{ p: F, c: front, spec, tex }, { p: [...B].reverse(), c: color, spec }];
  for (let i = 0; i < outline.length; i++) { const j = (i + 1) % outline.length; faces.push({ p: [B[i], B[j], F[j], F[i]], c: side, spec }); }
  return faces;
}
export const box = (x, y, z, w, h, d, color, opts = {}) => extrude([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], d, color, { ...opts, at: [x, y, z] });
export const xform = (faces, rx, ry, rz, t = [0, 0, 0]) => faces.map((f) => ({ ...f, p: f.p.map((v) => rot(v, rx, ry, rz).map((c, i) => c + t[i])) }));

/** Draw faces centred at (cx, cy). */
export function draw(faces, cx, cy, { rx = 0, ry = 0, rz = 0, s = 1, fl = 2600, rim = '#4E9CFF', edge = null } = {}) {
  const rimC = hex(rim), list = [];
  for (const f of faces) {
    const v = f.p.map((q) => rot([q[0] * s, q[1] * s, q[2] * s], rx, ry, rz));
    const P = v.map(([x, y, z]) => { const k = fl / (fl + z); return [cx + x * k, cy + y * k]; });
    let area = 0;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; area += a[0] * b[1] - b[0] * a[1]; }
    if (area <= 0 && !f.double) continue;
    const a = v[0], b = v[Math.floor(v.length / 3)], c = v[Math.floor((v.length * 2) / 3)];
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let n = norm([u[2] * w[1] - u[1] * w[2], u[0] * w[2] - u[2] * w[0], u[1] * w[0] - u[0] * w[1]]);
    if (area <= 0) n = n.map((q) => -q);
    list.push({ f, P, n, z: v.reduce((q, p) => q + p[2], 0) / v.length + (f.bias || 0) * s });
  }
  list.sort((a, b) => b.z - a.z);
  for (const { f, P, n } of list) {
    const lam = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
    const sp = Math.pow(Math.max(0, n[0] * HALF[0] + n[1] * HALF[1] + n[2] * HALF[2]), 22) * (f.spec ?? 0.3);
    const rl = Math.pow(Math.max(0, n[0] * RIM[0] + n[1] * RIM[1] + n[2] * RIM[2]), 3) * 0.32;
    const k = f.emissive ? 1 : 0.34 + 0.82 * lam;
    const col = `rgb(${hex(f.c).map((c, i) => Math.round(clamp(c * k + (f.emissive ? 0 : 255 * sp + rimC[i] * rl), 0, 255))).join(',')})`;
    g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath();
    g.fillStyle = col; g.fill(); g.strokeStyle = edge || col; g.lineWidth = 0.7; g.stroke();
    if (f.tex) {
      // affine map of a w x h texture onto a flat quad-like face (tl, tr, bl given in model space)
      const { w, h, tl, tr, bl, paint } = f.tex;
      const pr = (q) => { const [x, y, z] = rot([q[0] * s, q[1] * s, q[2] * s], rx, ry, rz); const k2 = fl / (fl + z); return [cx + x * k2, cy + y * k2]; };
      const o = pr(tl), a = pr(tr), b = pr(bl);
      g.save(); g.transform((a[0] - o[0]) / w, (a[1] - o[1]) / w, (b[0] - o[0]) / h, (b[1] - o[1]) / h, o[0], o[1]);
      paint(w, h); g.restore();
    }
  }
}
