// Photographic Earth in flat 2D: NASA Blue Marble imagery (public domain) with relief shading from the
// topography map, re-projected per pixel. No 3D models. Assets come from tools/fetch_assets.sh.
import { createCanvas, loadImage } from '@napi-rs/canvas';
import path from 'node:path';
import { g, ROOT, TAU, clamp, circle } from './editorial.mjs';

const D = Math.PI / 180, TW = 4096, TH = 2048;
async function pixels(file, w, h) {
  const c = createCanvas(w, h), x = c.getContext('2d');
  x.drawImage(await loadImage(path.join(ROOT, 'assets/earth', file)), 0, 0, w, h);
  return x.getImageData(0, 0, w, h).data;
}
const color = await pixels('earth-blue-marble.jpg', TW, TH), topo = await pixels('earth-topology.png', TW, TH);
// grade once: lift the near-black ocean so it reads on a dark page, then emboss the relief on land
const tex = new Uint8ClampedArray(color.length);
for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
  const i = (y * TW + x) * 4;
  const hL = topo[(y * TW + ((x + TW - 3) % TW)) * 4], hR = topo[(y * TW + ((x + 3) % TW)) * 4];
  const up = topo[(Math.max(0, y - 3) * TW + x) * 4], dn = topo[(Math.min(TH - 1, y + 3) * TW + x) * 4];
  const relief = 1 + clamp(((hR - hL) + (dn - up)) / 150, -0.28, 0.32);
  const water = color[i + 2] > color[i] * 1.25 && color[i] < 70;
  for (let c = 0; c < 3; c++) {
    const v = 255 * Math.pow(color[i + c] / 255, 0.82);
    tex[i + c] = water ? v + [6, 20, 34][c] : v * relief * 1.06;
  }
  tex[i + 3] = 255;
}
const flat = createCanvas(TW, TH);
{ const x = flat.getContext('2d'), im = x.createImageData(TW, TH); im.data.set(tex); x.putImageData(im, 0, 0); }

const RES = 1000; // render size of the disc; scaled with high quality when drawn
const disc = createCanvas(RES, RES), discG = disc.getContext('2d');
const image = discG.createImageData(RES, RES);
let lutLat = null, row, col, shade, a8;
const luts = new Map();
function buildLut(lat0) {
  lutLat = lat0;
  if (luts.has(lat0)) { [row, col, shade, a8] = luts.get(lat0); return; }
  row = new Int32Array(RES * RES); col = new Float32Array(RES * RES); shade = new Float32Array(RES * RES); a8 = new Uint8ClampedArray(RES * RES);
  const R = RES / 2 - 1, s0 = Math.sin(lat0 * D), c0 = Math.cos(lat0 * D);
  for (let py = 0; py < RES; py++) for (let px = 0; px < RES; px++) {
    const i = py * RES + px, x = (px + 0.5 - RES / 2) / R, y = -(py + 0.5 - RES / 2) / R, r2 = x * x + y * y;
    a8[i] = clamp((1 - Math.sqrt(r2)) * R + 0.5) * 255;
    if (!a8[i]) continue;
    const z = Math.sqrt(Math.max(0, 1 - r2));
    const lat = Math.asin(clamp(y * c0 + z * s0, -1, 1)), lon = Math.atan2(x, z * c0 - y * s0);
    row[i] = Math.min(TH - 1, Math.floor((0.5 - lat / Math.PI) * TH)) * TW;
    col[i] = (lon / TAU + 0.5) * TW;
    // soft daylight from the upper left, gentle limb falloff
    shade[i] = (0.62 + 0.38 * Math.pow(z, 0.55)) * (0.9 + 0.16 * clamp(-x * 0.6 + y * 0.6 + z * 0.5));
  }
  luts.set(lat0, [row, col, shade, a8]);
}
let last = '';
function renderDisc(lon0, lat0) {
  const key = `${lon0.toFixed(3)}|${lat0}`;
  if (key === last) return;
  if (lat0 !== lutLat) buildLut(lat0);
  last = key;
  const d = image.data, off = (((lon0 / 360) * TW) % TW + TW) % TW;
  for (let i = 0; i < RES * RES; i++) {
    const a = a8[i], j = i * 4;
    if (!a) { d[j + 3] = 0; continue; }
    let u = col[i] + off; if (u >= TW) u -= TW; if (u >= TW) u -= TW;
    const u0 = u | 0, f = u - u0, p = (row[i] + u0) * 4, q = (row[i] + (u0 + 1 === TW ? 0 : u0 + 1)) * 4, s = shade[i];
    d[j] = (tex[p] + (tex[q] - tex[p]) * f) * s;
    d[j + 1] = (tex[p + 1] + (tex[q + 1] - tex[p + 1]) * f) * s;
    d[j + 2] = (tex[p + 2] + (tex[q + 2] - tex[p + 2]) * f) * s + (1 - s) * 26;
    d[j + 3] = a;
  }
  discG.putImageData(image, 0, 0);
}
/** Earth disc centred on lon/lat, radius R in page pixels, with a thin matte atmosphere edge. */
export function earth(cx, cy, R, { lon = 115, lat = 0 } = {}) {
  renderDisc(lon, lat);
  circle(cx, cy, R * 1.035, 'rgba(120,165,220,0.10)');
  circle(cx, cy, R * 1.014, 'rgba(140,180,230,0.20)');
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(disc, cx - R * 1.002, cy - R * 1.002, R * 2.004, R * 2.004); g.restore();
}
/** Page position of a place on the disc: [x, y, visible]. */
export function project(lonDeg, latDeg, cx, cy, R, { lon = 115, lat = 0 } = {}) {
  const a = (lonDeg - lon) * D, p = latDeg * D, t = lat * D;
  const x = Math.cos(p) * Math.sin(a), y = Math.sin(p) * Math.cos(t) - Math.cos(p) * Math.cos(a) * Math.sin(t), z = Math.sin(p) * Math.sin(t) + Math.cos(p) * Math.cos(a) * Math.cos(t);
  return [cx + x * R, cy - y * R, z > 0];
}
/** Flat satellite map: the window centred on lon/lat spanning `span` degrees of longitude. */
export function flatMap(x, y, w, h, lon, lat, span) {
  const sw = (span / 360) * TW, sh = sw * (h / w);
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 24); g.clip();
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(flat, ((lon + 180) / 360) * TW - sw / 2, ((90 - lat) / 180) * TH - sh / 2, sw, sh, x, y, w, h);
  g.restore();
  return (lo, la) => [x + w / 2 + ((lo - lon) / span) * w, y + h / 2 - ((la - lat) / span) * w];
}
