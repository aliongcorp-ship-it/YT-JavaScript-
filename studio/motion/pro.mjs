// JavaScript-28 "pro" layer on top of editorial.mjs: detailed flat objects, spring motion,
// virtual camera, depth-of-field backdrops and particles. Flat editorial only: matte colours,
// layered shading and soft drop shadows. No 3D, no glow, no neon, no progress indicators.
import { createCanvas } from '@napi-rs/canvas';
import * as E from './editorial.mjs';

const { C, TAU, clamp, lerp, smooth, seeded, rr, circle, poly, trace, text, tw, lin, alpha, shadow, rgba } = E;
const G = () => E.g;

// ---------------------------------------------------------------- motion
/** Damped spring from 0 to 1 with one natural overshoot (seconds since start). */
export const spring = (s, freq = 2.4, damp = 6.5) => (s <= 0 ? 0 : 1 - Math.exp(-damp * s) * Math.cos(TAU * freq * 0.5 * s));
/** Scale/translate in around (x, y) with a spring. `from` = starting offset [dx, dy]. */
export function enter(t, t0, x, y, fn, { s0 = 0.6, from = [0, 40], rot = 0 } = {}) {
  if (t < t0) return;
  const k = spring(t - t0), g = G();
  alpha((t - t0) / 0.16, () => {
    g.translate(x + from[0] * (1 - k), y + from[1] * (1 - k)); g.rotate(rot * (1 - k)); const s = lerp(s0, 1, k); g.scale(s, s); g.translate(-x, -y); fn(k);
  });
}
/** Gentle idle float so that no object is ever frozen. */
export const bob = (t, amp = 8, speed = 1.6, phase = 0) => Math.sin(t * speed + phase) * amp;
export function move(x, y, s, r, fn) { const g = G(); g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); fn(g); g.restore(); }

/**
 * Virtual camera: keys [[time, focusX, focusY, zoom], ...]. Eases between keys like an editor's
 * punch-in (fast start, soft landing). The focus point moves towards the frame centre with zoom.
 */
export function camera(t, keys, fn, dur = 0.7) {
  let cur = [keys[0][1], keys[0][2], keys[0][3]];
  for (const [t0, x, y, z] of keys.slice(1)) {
    if (t <= t0) break;
    const k = E.inOut((t - t0) / dur);
    cur = [lerp(cur[0], x, k), lerp(cur[1], y, k), lerp(cur[2], z, k)];
  }
  const [x, y, z] = cur, g = G();
  g.save(); g.translate(540, 830); g.scale(z, z); g.translate(-lerp(540, x, clamp((z - 1) * 4)), -lerp(830, y, clamp((z - 1) * 4))); fn(); g.restore();
}

// ---------------------------------------------------------------- text
/** Kinetic headline: letters rise one after another with a spring, then an accent rule draws. */
export function kinetic(t, t0, str, x, y, size, color = '#FFF6E6', { font = 'A', weight = 400, rule = C.amb, ls = 2 } = {}) {
  if (t < t0) return;
  const widths = [...str].map((ch) => tw(ch, size, weight, font) + ls), total = widths.reduce((a, b) => a + b, 0);
  const fit = Math.min(1, 980 / total), g = G();
  g.save(); g.translate(x, y); g.scale(fit, fit);
  let cx = -total / 2;
  [...str].forEach((ch, i) => {
    const s = t - t0 - i * 0.022, k = spring(s, 2.2, 8);
    if (s > 0) alpha(s / 0.12, () => { text(ch, cx + 4, (1 - k) * size * 0.55 + 6, size, 'rgba(0,0,0,0.22)', { f: font, w: weight, al: 'left' }); text(ch, cx, (1 - k) * size * 0.55, size, color, { f: font, w: weight, al: 'left' }); });
    cx += widths[i];
  });
  if (rule) { const k = E.expo((t - t0 - 0.25) / 0.7); rr(-70 * k, size * 0.3, 140 * k, 8, 4, rule); }
  g.restore();
}
/** Label with leader line pointing at a detail: the editor's callout. */
export function callout(t, t0, ax, ay, lx, ly, str, { color = '#FFD36B', ink = C.ink, size = 34 } = {}) {
  if (t < t0) return;
  const s = t - t0;
  circle(ax, ay, 11 * E.back(s / 0.3), color); circle(ax, ay, 11 + 26 * E.out3((s % 1.4) / 0.9), null, rgba(color, 0.6 * (1 - E.out3((s % 1.4) / 0.9))), 4);
  trace([[ax, ay], [lx, ly]], clamp((s - 0.08) / 0.3), color, 5);
  enter(t, t0 + 0.28, lx, ly, () => {
    const w = tw(str, size, 800) + 52;
    const g = G(); g.save(); shadow('rgba(0,0,0,0.35)', 20, 8); rr(clamp(lx - w / 2, 24, 1056 - w), ly - size, w, size * 2, size, color); g.restore();
    text(str, clamp(lx - w / 2, 24, 1056 - w) + w / 2, ly + size * 0.36, size, ink, { w: 800 });
  }, { from: [0, 16] });
}
export function chip(t, t0, x, y, str, { color = '#FFF6E6', ink = C.ink, size = 40, icon = null } = {}) {
  enter(t, t0, x, y, () => {
    const w = tw(str, size, 800) + (icon ? 150 : 90), h = size * 2.4, g = G();
    g.save(); shadow('rgba(0,0,0,0.35)', 30, 14); rr(x - w / 2, y - h / 2, w, h, h / 2, color); g.restore();
    rr(x - w / 2 + 6, y - h / 2 + 5, w - 12, h * 0.42, h * 0.21, 'rgba(255,255,255,0.22)');
    if (icon) { circle(x - w / 2 + h / 2, y, h / 2 - 10, ink); icon(x - w / 2 + h / 2, y, color); }
    text(str, x + (icon ? h * 0.36 : 0), y + size * 0.36, size, ink, { w: 800 });
  });
}

// ---------------------------------------------------------------- cached depth layers
const cache = new Map();
/** Draw once into an offscreen canvas (optionally blurred), then reuse: detail costs nothing per frame. */
export function cached(key, fn, blur = 0) {
  if (!cache.has(key)) {
    const c = createCanvas(1320, 2160), x = c.getContext('2d');
    E.withContext(x, () => { x.translate(120, 120); fn(x); });
    if (blur) { const b = createCanvas(1320, 2160), y = b.getContext('2d'); y.filter = `blur(${blur}px)`; y.drawImage(c, 0, 0); cache.set(key, b); } else cache.set(key, c);
  }
  return cache.get(key);
}
/** Cached layer with parallax drift (depth 0 = far, 1 = near). */
export function layer(key, fn, { blur = 0, t = 0, depth = 0 } = {}) {
  G().drawImage(cached(key, fn, blur), -120 + Math.sin(t * 0.21) * 26 * depth, -120 + Math.cos(t * 0.17) * 18 * depth);
}
/** Fine floating paper dust: matte, tiny, never glowing. */
export function dust(t, n = 36, color = '#FFFFFF', a = 0.16, seed = 5) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const depth = 0.3 + r() * 0.7, x = (r() * 1180 + t * 12 * depth) % 1180 - 50, y = ((r() * 1400 - t * 18 * depth) % 1400 + 1400) % 1400;
    circle(x + Math.sin(t + i) * 9, y, 1.5 + depth * 3.5, rgba(color, a * depth));
  }
}
/** Object breaks into small squares (k 0..1): deletion, shredding, overwrite. */
export function shatter(k, x, y, w, h, colors, { n = 140, seed = 3, fall = 520 } = {}) {
  if (k <= 0 || k >= 1) return;
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, d = clamp(k * 1.7 - (py - y) / h * 0.7), s = 10 + r() * 16;
    if (d <= 0 || d >= 1) continue;
    const g = G(); g.save(); g.translate(px + (r() - 0.5) * 340 * d, py - 120 * d * r() + fall * d * d); g.rotate(d * (r() - 0.5) * 8);
    alpha(1 - d, () => rr(-s / 2, -s / 2, s, s, 3, colors[i % colors.length])); g.restore();
  }
}

// ---------------------------------------------------------------- shading helpers
export function card(x, y, w, h, fill = '#FFF8EA', r = 28, lift = 1) {
  const g = G();
  g.save(); shadow('rgba(0,0,0,0.38)', 48 * lift, 22 * lift); rr(x, y, w, h, r, fill); g.restore();
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.fillStyle = lin(0, y, 0, y + h, ['rgba(255,255,255,0.20)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.07)']); g.fillRect(x, y, w, h); g.restore();
  rr(x + 1.5, y + 1.5, w - 3, h - 3, r - 1.5, null, 'rgba(255,255,255,0.28)', 2);
}
function ellipse(x, y, rx, ry, fill) { const g = G(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = fill; g.fill(); }
export const ground = (x, y, rx, a = 0.3) => { ellipse(x, y, rx, rx * 0.11, `rgba(0,0,0,${a * 0.55})`); ellipse(x, y, rx * 0.7, rx * 0.07, `rgba(0,0,0,${a * 0.6})`); };

// ---------------------------------------------------------------- objects
/** Nine distinct illustrated snapshots. Draws inside (x, y, w, h). */
export function scenery(kind, x, y, w, h, r = 14) {
  const g = G();
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); g.translate(x, y); g.scale(w / 200, h / 200);
  const sky = (a, b) => { g.fillStyle = lin(0, 0, 0, 200, [a, b]); g.fillRect(0, 0, 200, 200); };
  if (kind === 0) { sky('#6FB7E8', '#CDEBF7'); circle(146, 46, 24, '#FFD36B'); poly([[0, 150], [62, 66], [112, 138], [150, 96], [200, 158], [200, 200], [0, 200]], '#4F8A6B'); poly([[62, 66], [84, 96], [70, 92], [58, 102], [44, 90]], '#F4F7F5'); poly([[0, 162], [90, 130], [200, 176], [200, 200], [0, 200]], '#35684F'); trace([[22, 44], [34, 38], [46, 44]], 1, '#FFFFFF', 4); }
  else if (kind === 1) { sky('#F5A45D', '#FAD9A0'); circle(100, 108, 36, '#FFF0C2'); g.fillStyle = '#2F6E8E'; g.fillRect(0, 112, 200, 46); for (let i = 0; i < 6; i++) rr(70 - i * 7, 118 + i * 7, 60 + i * 14, 3, 2, 'rgba(255,230,180,0.55)'); g.fillStyle = '#E7C58C'; g.fillRect(0, 156, 200, 44); trace([[164, 176], [152, 92]], 1, '#5B3B2C', 8); for (const a of [-2.6, -2, -1.2, -0.5, 0.2]) { g.beginPath(); g.moveTo(152, 92); g.quadraticCurveTo(152 + Math.cos(a) * 34, 86 + Math.sin(a) * 34, 152 + Math.cos(a) * 52, 100 + Math.sin(a) * 40); g.strokeStyle = '#2F5B48'; g.lineWidth = 9; g.lineCap = 'round'; g.stroke(); } }
  else if (kind === 2) { sky('#F6D7C3', '#EFC1A6'); ellipse(100, 182, 82, 46, '#D9823B'); poly([[52, 82], [50, 26], [92, 56]], '#E39247'); poly([[148, 82], [150, 26], [108, 56]], '#E39247'); poly([[58, 70], [57, 40], [80, 56]], '#F2B9A0'); poly([[142, 70], [143, 40], [120, 56]], '#F2B9A0'); circle(100, 100, 56, '#E99B4E'); ellipse(100, 122, 30, 22, '#FBE9D2'); for (const d of [-1, 1]) { ellipse(100 + d * 24, 94, 9, 12, '#2B2A2A'); circle(100 + d * 24 + 3, 90, 3, '#FFFFFF'); for (const j of [-6, 6]) trace([[100 + d * 30, 118 + j * 0.4], [100 + d * 66, 112 + j]], 1, '#7A4A28', 2); } poly([[92, 112], [108, 112], [100, 121]], '#C95F5F'); for (const d of [-14, 0, 14]) trace([[100 + d, 50], [100 + d * 0.7, 66]], 1, '#C77430', 6); }
  else if (kind === 3) { sky('#7C4B33', '#5C3524'); circle(100, 108, 78, '#F1EDE4'); circle(100, 108, 62, '#E2DCD0'); ellipse(100, 112, 50, 40, '#E8A23A'); const q = seeded(8); for (let i = 0; i < 40; i++) circle(64 + q() * 72, 84 + q() * 52, 3 + q() * 3, q() < 0.5 ? '#F6C35B' : '#C97B26'); circle(98, 104, 20, '#FFF7E6'); circle(98, 104, 10, '#F5A524'); for (const [a, b] of [[64, 96], [128, 128], [122, 86]]) ellipse(a, b, 13, 7, '#4F8A4E'); rr(180, 30, 7, 130, 3, '#C9CED8'); }
  else if (kind === 4) { sky('#141E3C', '#3A3D6B'); circle(152, 40, 18, '#F4EEDA'); circle(160, 34, 16, '#1A2444'); const q = seeded(4); for (let i = 0; i < 24; i++) circle(q() * 200, q() * 80, 1.4, '#FFFFFF'); for (let i = 0; i < 7; i++) { const bx = i * 30 - 4, bh = 60 + q() * 90; g.fillStyle = i % 2 ? '#0F1528' : '#182039'; g.fillRect(bx, 200 - bh, 28, bh); for (let j = 0; j < 12; j++) if (q() < 0.55) g.fillStyle = '#FFD36B', g.fillRect(bx + 5 + (j % 2) * 12, 208 - bh + Math.floor(j / 2) * 15, 6, 7); } }
  else if (kind === 5) { sky('#BFE3D0', '#8FC9B0'); for (const [a, b, c] of [[60, 80, '#E86A6A'], [138, 66, '#F2B33D'], [112, 128, '#B07CD6']]) { trace([[a, b], [100, 210]], 1, '#3C7056', 6); for (let i = 0; i < 6; i++) ellipse(a + Math.cos((i / 6) * TAU) * 22, b + Math.sin((i / 6) * TAU) * 22, 16, 16, c); circle(a, b, 14, '#FFF0C2'); } ellipse(70, 160, 26, 11, '#4F8A6B'); ellipse(136, 172, 28, 11, '#4F8A6B'); }
  else if (kind === 6) { sky('#FFC98A', '#F08F6A'); circle(100, 76, 30, '#FFE6B0'); g.fillStyle = '#3B2C45'; g.fillRect(0, 164, 200, 36); for (const [px, s, lift] of [[60, 1, 0], [106, 1.08, -6], [146, 0.72, 0]]) { circle(px, 104 + lift + (1 - s) * 60, 17 * s, '#2C2135'); rr(px - 20 * s, 122 + lift + (1 - s) * 40, 40 * s, 56 * s, 18 * s, '#2C2135'); } trace([[78, 140], [92, 150]], 1, '#2C2135', 9); trace([[124, 140], [134, 156]], 1, '#2C2135', 8); }
  else if (kind === 7) { sky('#9ED0E6', '#D7EEF5'); g.fillStyle = '#6E7783'; g.fillRect(0, 138, 200, 62); for (let i = 0; i < 4; i++) rr(10 + i * 56, 170, 30, 7, 3, '#F4F1E8'); rr(34, 106, 136, 44, 14, '#D1493B'); poly([[62, 108], [78, 80], [128, 80], [150, 108]], '#E35D4E'); poly([[80, 86], [100, 86], [100, 106], [70, 106]], '#BFE0F0'); poly([[106, 86], [124, 86], [140, 106], [106, 106]], '#BFE0F0'); for (const a of [66, 140]) { circle(a, 150, 18, '#22252B'); circle(a, 150, 8, '#C9CED8'); } rr(160, 118, 10, 10, 3, '#FFD36B'); }
  else { sky('#F3C6D8', '#E79CBB'); rr(46, 112, 108, 62, 10, '#FFF3E0'); rr(46, 112, 108, 18, 8, '#C25B7C'); for (let i = 0; i < 6; i++) circle(55 + i * 18, 130, 8, '#C25B7C'); for (let i = 0; i < 4; i++) { rr(64 + i * 23, 82, 7, 30, 3, ['#4FA3D1', '#F2B33D', '#6DB86D', '#B07CD6'][i]); ellipse(67.5 + i * 23, 74, 5, 9, '#FFB53D'); } ellipse(100, 178, 76, 10, '#FFFFFF'); const q = seeded(12); for (let i = 0; i < 22; i++) rr(q() * 200, q() * 62, 7, 4, 2, ['#4FA3D1', '#F2B33D', '#FFFFFF'][i % 3]); }
  g.restore();
}
/** Printed photo with white border, tape and shadow. */
export function photo(x, y, s = 1, rot = 0, kind = 0) {
  move(x, y, s, rot, (g) => {
    g.save(); shadow('rgba(0,0,0,0.4)', 40, 20); rr(-160, -180, 320, 370, 16, '#FFFDF8'); g.restore();
    scenery(kind, -140, -160, 280, 280, 8);
    poly([[-140, -160], [-20, -160], [-140, 20]], 'rgba(255,255,255,0.10)');
    text('liburan.jpg', 0, 165, 30, '#6A6F7A', { f: 'M', w: 500 });
    move(0, -182, 1, -0.05, () => rr(-58, -16, 116, 34, 3, 'rgba(240,220,160,0.78)'));
  });
}
/** Modern phone with side keys, status bar and camera island. `screen(x, y, w, h)` draws the app. */
export function phone(x, y, w, h, screen, { bg = '#F4F1EA', dark = false, compactStatus = false } = {}) {
  const g = G(), R = w * 0.13;
  rr(x - 9, y + h * 0.2, 12, h * 0.075, 5, '#2A2F3A'); rr(x - 9, y + h * 0.3, 12, h * 0.11, 5, '#2A2F3A'); rr(x + w - 3, y + h * 0.26, 12, h * 0.13, 5, '#2A2F3A');
  g.save(); shadow('rgba(0,0,0,0.5)', 60, 30); rr(x, y, w, h, R, '#8D93A1'); g.restore();
  rr(x + 4, y + 4, w - 8, h - 8, R - 4, '#3A4050'); rr(x + 9, y + 9, w - 18, h - 18, R - 9, '#0A0C11');
  const sx = x + 22, sy = y + 22, sw = w - 44, sh = h - 44;
  g.save(); g.beginPath(); g.roundRect(sx, sy, sw, sh, R - 20); g.clip();
  g.fillStyle = bg; g.fillRect(sx, sy, sw, sh);
  screen(sx, sy, sw, sh);
  const ink = dark ? '#F4F1EA' : '#171B24';
  if (compactStatus) {
    // Narrow phones need a clear left/right status layout; the notch stays centered.
    text('09.41', sx + 24, sy + 37, 20, ink, { al: 'left', w: 800 });
    const iw = Math.min(86, sw * 0.32), ih = 30;
    rr(sx + sw / 2 - iw / 2, sy + 14, iw, ih, ih / 2, '#05060A');
    circle(sx + sw / 2 + iw * 0.30, sy + 29, 6, '#1B2740');
    rr(sx + sw - 62, sy + 25, 42, 18, 5, null, ink, 2);
    rr(sx + sw - 58, sy + 29, 28, 10, 2, ink); rr(sx + sw - 18, sy + 31, 3, 6, 1, ink);
  } else {
    text('09.41', sx + 46, sy + 46, 27, ink, { al: 'left', w: 800 });
    for (let i = 0; i < 4; i++) rr(sx + sw - 150 + i * 11, sy + 44 - i * 5, 7, 8 + i * 5, 2, ink);
    rr(sx + sw - 92, sy + 27, 48, 22, 6, null, ink, 3); rr(sx + sw - 87, sy + 31, 32, 14, 3, ink); rr(sx + sw - 42, sy + 33, 4, 10, 2, ink);
    rr(sx + sw / 2 - 62, sy + 18, 124, 38, 19, '#05060A'); circle(sx + sw / 2 + 38, sy + 37, 8, '#1B2740');
  }
  rr(sx + sw / 2 - 90, sy + sh - 20, 180, 8, 4, ink);
  poly([[sx, sy], [sx + sw * 0.34, sy], [sx, sy + sh * 0.42]], 'rgba(255,255,255,0.05)');
  g.restore();
}
/** Touch marker with expanding ring: shows the finger tap. */
export function tap(t, t0, x, y, col = '#FFFFFF') {
  const s = t - t0;
  if (s < -0.45 || s > 0.8) return;
  const press = s < 0 ? E.out3((s + 0.45) / 0.45) : 1, out = smooth((s - 0.4) / 0.35);
  alpha(press * (1 - out), () => { const px = x + (1 - press) * 130, py = y + (1 - press) * 170, k = s > 0 && s < 0.12 ? 0.82 : 1; circle(px, py, 42 * k, rgba(col, 0.55)); circle(px, py, 42 * k, null, '#FFFFFF', 6); });
  if (s > 0) circle(x, y, 40 + 120 * E.out3(s / 0.5), null, rgba(col, 0.8 * (1 - clamp(s / 0.5))), 7);
}
/** Ribbed trash bin with a hinged lid (lid 0 closed .. 1 open). Origin = centre of the body. */
export function trash(x, y, s = 1, lid = 0, base = '#8E97AD') {
  move(x, y, s, 0, (g) => {
    ground(0, 196, 190);
    poly([[-128, -100], [128, -100], [102, 172], [-102, 172]], base); rr(-103, 160, 206, 30, 14, base);
    poly([[40, -100], [128, -100], [102, 172], [40, 180]], 'rgba(0,0,0,0.16)'); poly([[-128, -100], [-96, -100], [-78, 172], [-102, 172]], 'rgba(255,255,255,0.20)');
    for (const d of [-62, -20, 22, 64]) { rr(d - 10, -64, 20, 202, 10, 'rgba(0,0,0,0.22)'); rr(d - 10, -64, 6, 202, 3, 'rgba(255,255,255,0.16)'); }
    rr(-134, -114, 268, 26, 10, base); rr(-134, -96, 268, 8, 4, 'rgba(0,0,0,0.25)');
    g.save(); g.translate(-142, -122); g.rotate(-lid * 1.05);
    rr(-4, -26, 292, 38, 16, base); rr(-4, -26, 292, 12, 8, 'rgba(255,255,255,0.22)'); rr(100, -62, 84, 40, 16, null, base, 14);
    g.restore();
    circle(-134, -112, 10, '#525A6C');
  });
}
export function cloud(x, y, s = 1, col = '#FFFFFF') {
  move(x, y, s, 0, (g) => {
    const shape = () => { g.beginPath(); g.moveTo(-130, 76); g.bezierCurveTo(-196, 76, -196, -22, -112, -24); g.bezierCurveTo(-112, -110, 20, -138, 52, -54); g.bezierCurveTo(108, -92, 172, -44, 146, 0); g.bezierCurveTo(200, 4, 198, 76, 134, 76); g.closePath(); };
    g.save(); shadow('rgba(0,0,0,0.32)', 34, 18); shape(); g.fillStyle = col; g.fill(); g.restore();
    g.save(); shape(); g.clip(); g.fillStyle = lin(0, -100, 0, 80, ['rgba(255,255,255,0)', 'rgba(60,100,160,0.22)']); g.fillRect(-200, -140, 420, 240); g.restore();
  });
}
/** Metal key with ring, shaft and teeth. */
export function key(x, y, s = 1, rot = 0, col = '#E9B949') {
  move(x, y, s, rot, () => {
    circle(-110, 0, 74, col); circle(-110, 0, 34, '#111722'); circle(-110, 0, 56, null, 'rgba(255,255,255,0.35)', 6);
    rr(-44, -18, 210, 36, 10, col); rr(-44, -18, 210, 11, 5, 'rgba(255,255,255,0.35)'); rr(-44, 8, 210, 10, 5, 'rgba(0,0,0,0.18)');
    for (const [a, h] of [[70, 44], [108, 30], [140, 52]]) rr(a, 14, 22, h, 5, col);
  });
}
/** Black memory package with gold pins and printed label. */
export function package_(x, y, w, h, label, { pins = 10, body = '#1D222C' } = {}) {
  const g = G();
  for (let i = 0; i < pins; i++) { const px = x + 30 + (i * (w - 80)) / (pins - 1); rr(px, y - 22, 20, 30, 4, '#D9B45A'); rr(px, y + h - 8, 20, 30, 4, '#B8943F'); }
  g.save(); shadow('rgba(0,0,0,0.45)', 40, 22); rr(x, y, w, h, 22, body); g.restore();
  rr(x + 10, y + 10, w - 20, h - 20, 16, null, 'rgba(255,255,255,0.08)', 3); circle(x + 34, y + 34, 9, 'rgba(255,255,255,0.18)');
  if (label) text(label, x + w / 2, y + h - 28, 26, '#8E99AE', { f: 'M', w: 700, ls: 3 });
}
/** Printed circuit board backdrop with traces, pads and silkscreen. */
export function pcb(seed = 21, base = '#0E4A42') {
  const g = G(), r = seeded(seed);
  g.fillStyle = base; g.fillRect(-120, -120, 1320, 2160);
  for (let i = 0; i < 90; i++) {
    let x = Math.floor(r() * 27) * 40, y = Math.floor(r() * 36) * 40; const pts = [[x, y]];
    for (let j = 0; j < 3; j++) { if (j % 2) y += (r() - 0.5) * 320; else x += (r() - 0.5) * 320; pts.push([x, y]); }
    trace(pts, 1, 'rgba(150,230,200,0.13)', 6); circle(pts[0][0], pts[0][1], 10, 'rgba(217,180,90,0.45)'); circle(x, y, 10, 'rgba(217,180,90,0.45)'); circle(x, y, 4, base);
  }
  for (let i = 0; i < 40; i++) { const x = r() * 1040, y = r() * 1400; rr(x, y, 46, 22, 4, '#0A302B'); rr(x, y, 10, 22, 2, '#C9CED8'); rr(x + 36, y, 10, 22, 2, '#C9CED8'); text(`R${i + 10}`, x + 22, y - 8, 17, 'rgba(230,240,235,0.35)', { f: 'M', w: 500 }); }
}
export function simCard(x, y, s = 1, rot = 0) {
  move(x, y, s, rot, (g) => {
    g.save(); shadow('rgba(0,0,0,0.3)', 20, 10); poly([[-60, -82], [34, -82], [60, -56], [60, 82], [-60, 82]], '#F4F6FA'); g.restore();
    rr(-40, -40, 80, 88, 14, '#E1B64E'); for (const d of [-14, 14]) trace([[d, -40], [d, 48]], 1, '#A57F2C', 4); trace([[-40, 4], [40, 4]], 1, '#A57F2C', 4); rr(-14, -16, 28, 40, 8, '#E1B64E', '#A57F2C', 4);
    text('SIM', 0, 74, 24, '#4A5160', { w: 800 });
  });
}
export function sdCard(x, y, s = 1, rot = 0) {
  move(x, y, s, rot, (g) => {
    g.save(); shadow('rgba(0,0,0,0.3)', 20, 10); poly([[-54, -84], [30, -84], [54, -60], [54, -10], [62, -2], [62, 84], [-54, 84]], '#C8553D'); g.restore();
    for (let i = 0; i < 6; i++) rr(-44 + i * 14, -76, 9, 34, 3, '#F2D077');
    rr(-42, -24, 92, 92, 8, '#FFF6E6'); text('128', 4, 28, 36, C.ink, { w: 800 }); text('GB', 4, 58, 24, C.ink, { w: 800 });
  });
}
