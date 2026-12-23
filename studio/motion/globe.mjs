// Orthographic dot globe from Natural Earth land polygons (npm world-atlas), with arcs and orbits.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { feature } from 'topojson-client';
import { g, TAU, C, ROOT, glow, rgba, circle } from './engine.mjs';

const topo = JSON.parse(readFileSync(path.join(ROOT, 'node_modules/world-atlas/land-110m.json'), 'utf8'));
const geo = feature(topo, topo.objects.land);
const RINGS = (geo.features || [geo]).flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)).flat();
function isLand(lon, lat) {
  let inside = false;
  for (const r of RINGS) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const D = Math.PI / 180;
const DOTS = [];
for (let lat = -56; lat <= 78; lat += 1.7) {
  const step = 1.7 / Math.max(0.25, Math.cos(lat * D));
  for (let lon = -180; lon < 180; lon += step) if (isLand(lon, lat)) DOTS.push([lon * D, lat * D]);
}
/** view = { lon0, tilt } in degrees. Returns unit vector [x, y(down), z(away)]. */
export function vec(lon, lat, view, h = 1) {
  const a = lon - view.lon0 * D, x = Math.cos(lat) * Math.sin(a) * h, y0 = -Math.sin(lat) * h, z0 = -Math.cos(lat) * Math.cos(a) * h;
  const c = Math.cos(view.tilt * D), s = Math.sin(view.tilt * D);
  return [x, y0 * c - z0 * s, y0 * s + z0 * c];
}
export const project = (lonDeg, latDeg, cx, cy, R, view, h = 1) => { const v = vec(lonDeg * D, latDeg * D, view, h); return [cx + v[0] * R, cy + v[1] * R, v[2]]; };
export function globe(cx, cy, R, view) {
  glow(cx, cy, R * 1.55, 'rgba(70,140,255,0.30)');
  const gr = g.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.05, cx, cy, R);
  gr.addColorStop(0, '#24568C'); gr.addColorStop(0.6, '#0F2A50'); gr.addColorStop(1, '#050D1F');
  circle(cx, cy, R, gr);
  g.save(); g.strokeStyle = 'rgba(130,190,255,0.14)'; g.lineWidth = 1.2;
  const line = (pts) => { let pen = false; g.beginPath(); for (const [lon, lat] of pts) { const v = vec(lon * D, lat * D, view); if (v[2] < 0) { pen ? g.lineTo(cx + v[0] * R, cy + v[1] * R) : g.moveTo(cx + v[0] * R, cy + v[1] * R); pen = true; } else pen = false; } g.stroke(); };
  for (let lon = -180; lon < 180; lon += 30) line(Array.from({ length: 37 }, (_, i) => [lon, -90 + i * 5]));
  for (let lat = -60; lat <= 60; lat += 30) line(Array.from({ length: 73 }, (_, i) => [-180 + i * 5, lat]));
  g.restore();
  const size = R * 0.0118;
  for (const [lon, lat] of DOTS) {
    const v = vec(lon, lat, view);
    if (v[2] >= -0.04) continue;
    const lit = Math.max(0, -v[0] * 0.45 - v[1] * 0.5 - v[2] * 0.75);
    g.fillStyle = `rgba(${Math.round(90 + 150 * lit)},${Math.round(190 + 60 * lit)},${Math.round(200 + 20 * lit)},${0.35 + 0.65 * -v[2]})`;
    const r = size * (0.55 + 0.45 * -v[2]);
    g.fillRect(cx + v[0] * R - r, cy + v[1] * R - r, r * 2, r * 2);
  }
  circle(cx, cy, R + 2, null, 'rgba(140,200,255,0.55)', 2.5);
  circle(cx, cy, R + 14, null, 'rgba(120,180,255,0.14)', 12);
}
/** Great-circle arc from a to b ([lon, lat]) lifted above the surface, drawn up to k, with a travelling pulse. */
export function arc(a, b, cx, cy, R, view, k, color, t, lift = 0.18) {
  const va = [Math.cos(a[1] * D) * Math.cos(a[0] * D), Math.cos(a[1] * D) * Math.sin(a[0] * D), Math.sin(a[1] * D)];
  const vb = [Math.cos(b[1] * D) * Math.cos(b[0] * D), Math.cos(b[1] * D) * Math.sin(b[0] * D), Math.sin(b[1] * D)];
  const om = Math.acos(Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2])));
  const at = (u) => {
    const s0 = Math.sin((1 - u) * om) / Math.sin(om), s1 = Math.sin(u * om) / Math.sin(om);
    const p = va.map((q, i) => q * s0 + vb[i] * s1);
    const v = vec(Math.atan2(p[1], p[0]), Math.asin(Math.max(-1, Math.min(1, p[2]))), view, 1 + lift * Math.sin(Math.PI * u));
    return [cx + v[0] * R, cy + v[1] * R, v[2] < 0.15];
  };
  g.save(); g.strokeStyle = color; g.lineWidth = 3.5; g.shadowColor = color; g.shadowBlur = 16; g.beginPath();
  let pen = false;
  for (let i = 0; i <= 60 * k; i++) { const [x, y, vis] = at(i / 60); if (vis) { pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false; }
  g.stroke(); g.restore();
  if (k >= 1) { const [x, y, vis] = at((t * 0.55 + a[0] / 90 + 9) % 1); if (vis) { glow(x, y, 30, 'rgba(255,225,170,0.95)'); circle(x, y, 5, '#fff'); } }
}
/** Inclined circular orbit around the globe; draws the half behind (front=false) or before it. */
export function orbit(cx, cy, R, view, raan, inc, front, a = 1) {
  g.save(); g.strokeStyle = rgba(C.amb, (front ? 0.55 : 0.2) * a); g.lineWidth = front ? 2.2 : 1.4; g.beginPath();
  let pen = false;
  for (let i = 0; i <= 120; i++) {
    const v = orbitPoint(raan, inc, (i / 120) * TAU, view);
    if ((v[2] < 0) === front) { pen ? g.lineTo(cx + v[0] * R, cy + v[1] * R) : g.moveTo(cx + v[0] * R, cy + v[1] * R); pen = true; } else pen = false;
  }
  g.stroke(); g.restore();
}
export function orbitPoint(raan, inc, an, view, h = 1.62) {
  const x = Math.cos(an), y = Math.sin(an) * Math.cos(inc * D), z = Math.sin(an) * Math.sin(inc * D);
  const c = Math.cos(raan * D), s = Math.sin(raan * D);
  const X = x * c - y * s, Y = x * s + y * c;
  return vec(Math.atan2(Y, X), Math.asin(z), view, h);
}
