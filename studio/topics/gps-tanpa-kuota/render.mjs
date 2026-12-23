// GPS tanpa kuota: eight scenes on the JavaScript-28 motion engine.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from '../../motion/engine.mjs';
import { draw, extrude, polygon } from '../../motion/three.mjs';
import * as M from '../../motion/models.mjs';
import * as GL from '../../motion/globe.mjs';

const { C, TAU, alpha, at, rise, pop, rr, card, chip, text, circle, glow, lin, rgba, lerp, clamp, ease, expo, smooth, inOut, inn, out, headline, trace, backdrop, floorGrid, check } = E;
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, wt, en } = K;
const G = () => E.g;
const id = (n) => Math.round(n).toLocaleString('id-ID');

function mountains(t) {
  const g = G();
  [['#171A33', '#0C0E1C', 1000, 110, 0.9, 5], ['#10132A', '#080A15', 1130, 80, 2.3, 10], ['#0A0C19', '#05060C', 1260, 70, 4.1, 18]].forEach(([c0, c1, y, a, p, v]) => {
    g.fillStyle = lin(0, y - a, 0, y + 260, [c0, c1]); g.beginPath(); g.moveTo(-60, 1920);
    for (let x = -60; x <= 1140; x += 15) { const u = x + t * v; g.lineTo(x, y - a * Math.abs(Math.sin(u / 210 + p)) + 26 * Math.sin(u / 57 + p * 3)); }
    g.lineTo(1140, 1920); g.fill();
  });
}
function noSignal(x, y) {
  const g = G();
  for (let i = 0; i < 4; i++) rr(x + i * 17, y - 10 - i * 11, 11, 14 + i * 11, 3, 'rgba(255,255,255,0.18)');
  g.strokeStyle = C.red; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 6, y - 44); g.lineTo(x + 66, y + 10); g.stroke();
}

// 1 — the puzzle
function s1(t) {
  backdrop(t, { top: '#060818', mid: '#1A1838', key: '#B7603A', gy: 640 }); mountains(t);
  const k = expo(t / 1.3);
  M.phone(540, lerp(960, 715, k), 470, 880, (w, h) => {
    M.mapArt(0, 0, w, h, { route: (t - 0.5) / 6 });
    const u = smooth(t / (en('a2') + 0.6)); M.locator(lerp(w * 0.27, w * 0.5, u), lerp(h * 0.7, h * 0.5, u), t, 0.95);
    card(22, 92, w - 44, 92, 22); noSignal(54, 160); text('Tidak ada layanan', w / 2 + 34, 150, 30, C.red, { w: 800 });
    card(22, h - 150, w - 44, 122, 26); text('LOKASI KAMU', w / 2, h - 108, 22, C.mute, { ls: 6 }); text('Posisi ditemukan', w / 2, h - 62, 36, C.cream, { w: 800 }); check(w - 62, h - 90, 24, C.teal, inn(t, st('a2'), 0.6));
  }, { ry: -0.34 + 0.3 * inOut(t / 6) + Math.sin(t * 0.8) * 0.04, rx: 0.06, rz: Math.sin(t * 0.6) * 0.012 });
  const badge = (t0, x, y, title, val, frac, label) => pop(t, t0, x, y, () => {
    card(x - 125, y - 105, 250, 210, 30, { accent: C.red });
    const g = G(); g.lineWidth = 13; g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.arc(x, y - 18, 55, 0, TAU); g.stroke();
    g.strokeStyle = C.red; g.beginPath(); g.arc(x, y - 18, 55, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.001, frac)); g.stroke();
    text(val, x, y - 7, 30, C.cream, { f: 'M', w: 800 }); text(title, x, y + 82, 24, C.mute, { ls: 4 });
  });
  const d = ease((t - wt('a1', 'kuota')) / 1.1);
  badge(wt('a1', 'kuota') - 0.15, 160, 520, 'KUOTA', (1.2 * (1 - d)).toFixed(1).replace('.', ',') + ' GB', 1 - d);
  const s = ease((t - wt('a1', 'sinyal')) / 0.9);
  badge(wt('a1', 'sinyal') - 0.15, 920, 830, 'SINYAL', Math.round(4 * (1 - s)) + ' bar', 1 - s);
  pop(t, wt('a2', 'kok') - 0.1, 540, 1235, () => { card(260, 1180, 560, 112, 56, { accent: C.amb }); text('KOK BISA TAHU?', 540, 1256, 54, C.gold, { w: 800, ls: 3, glow: 16 }); });
}

// 2 — constellation
function sats(t, cx, cy, R, view, front, a) {
  for (let i = 0; i < 6; i++) {
    const raan = i * 60 + 12;
    GL.orbit(cx, cy, R, view, raan, 55, front, a);
    for (let j = 0; j < 2; j++) {
      const v = GL.orbitPoint(raan, 55, t * 0.3 + i * 1.1 + j * Math.PI, view);
      if ((v[2] < 0) === front) alpha(a * (front ? 1 : 0.6), () => M.satellite(cx + v[0] * R, cy + v[1] * R, (0.115 - v[2] * 0.028), t * 0.4 + i, 0.5));
    }
  }
}
function s2(t, lt) {
  backdrop(t, { top: '#03040B', mid: '#0A1030', key: C.blue, fill: C.violet, gy: 820, stars: 1.4 });
  const a = inn(t, st('b1') - 0.4, 1), view = { lon0: 40 + lt * 9.5, tilt: -14 };
  const R = 238 * (0.55 + 0.45 * expo(lt / 1.6)), cy = 835;
  sats(t, 540, cy, R, view, false, a); GL.globe(540, cy, R, view); sats(t, 540, cy, R, view, true, a);
  headline(t, wt('b1', 'gps') - 0.2, 'GPS', 540, 400, 190);
  rise(t, wt('b1', 'sistem') - 0.1, () => text('GLOBAL POSITIONING SYSTEM', 540, 452, 28, C.cream, { ls: 7 }), 20);
  const stat = (x, val, label, frac, t0) => pop(t, t0 - 0.2, x + 225, 1300, () => {
    card(x, 1228, 450, 148, 30, { accent: C.amb });
    const k = ease((t - t0) / 1.2);
    text(val(k), x + 225, 1312, 72, C.gold, { w: 800, f: 'M', glow: 14 });
    text(label, x + 225, 1352, 23, C.mute, { ls: 5 });
    rr(x + 40, 1372, 370 * frac * k, 5, 3, C.amb);
  });
  stat(75, (k) => '±' + Math.round(31 * k), 'SATELIT AKTIF', 1, wt('b2', '31'));
  stat(555, (k) => id(20200 * k), 'KM DI ATAS BUMI', 1, wt('b2', '20200'));
}

// 3 — broadcast
function s3(t, lt) {
  const g = G();
  backdrop(t, { top: '#08061A', mid: '#22133C', key: C.violet, fill: C.amb, gy: 600, stars: 1.1 });
  floorGrid(t, 1010, C.violet, 0.22);
  const sy = 420 + Math.sin(t * 1.1) * 10;
  // signal cone with expanding fronts
  g.fillStyle = lin(0, sy + 120, 0, 1100, ['rgba(246,164,49,0.22)', 'rgba(246,164,49,0)']); g.beginPath(); g.moveTo(520, sy + 130); g.lineTo(560, sy + 130); g.lineTo(880, 1130); g.lineTo(200, 1130); g.fill();
  for (let i = 0; i < 7; i++) { const p = (t * 0.5 + i / 7) % 1; g.strokeStyle = `rgba(255,205,120,${0.6 * (1 - p)})`; g.lineWidth = 3 + 3 * (1 - p); g.beginPath(); g.ellipse(540, sy + 140 + p * 850, 24 + p * 320, 7 + p * 78, 0, 0, TAU); g.stroke(); }
  const k = expo(lt / 1.4);
  glow(540, sy, 260, 'rgba(255,190,90,0.30)');
  M.satellite(lerp(1250, 540, k), lerp(150, sy, k), 1.28, 0.55 * Math.sin(t * 0.45) + 0.25, -0.1, -0.3);
  rise(t, wt('c_1', 'dua') - 0.4, () => {
    card(90, 640, 900, 270, 30, { accent: C.amb });
    text('PAKET DATA DARI SATELIT', 135, 695, 24, C.amb, { al: 'left', ls: 5, w: 800 });
    for (let i = 0; i < 26; i++) text(Math.sin(i * 7.3 + Math.floor(t * 9) * 1.7) > 0 ? '1' : '0', 700 + i * 10, 694, 18, 'rgba(246,164,49,0.45)', { f: 'M', w: 500 });
    rr(135, 718, 810, 2, 1, 'rgba(255,255,255,0.12)');
    rise(t, wt('c_1', 'posisinya') - 0.15, () => { text('1  POSISI SATELIT', 135, 782, 32, C.cream, { al: 'left', ls: 3, w: 800 }); text('orbit X · Y · Z', 945, 782, 32, C.teal, { f: 'M', w: 700, al: 'right' }); }, 18);
    rise(t, wt('c_1', 'jam') - 0.15, () => { text('2  JAM KIRIM', 135, 862, 32, C.cream, { al: 'left', ls: 3, w: 800 }); text('07:15:' + (42 + (t % 10) / 1000).toFixed(6).replace('.', ','), 945, 862, 34, C.gold, { f: 'M', w: 700, al: 'right' }); }, 18);
  });
  rise(t, st('c_1') + 0.2, () => M.phone(540, 1150, 210, 380, (w, h) => { M.mapArt(0, 0, w, h); M.locator(w / 2, h / 2, t, 0.55); }, { ry: Math.sin(t * 0.9) * 0.18, rx: 0.08 }), 90);
  const arrow = (t0, x, title, sub, col, ok) => pop(t, t0, x, 1100, () => {
    card(x - 145, 1010, 290, 200, 30, { accent: col });
    const dir = ok ? 1 : -1, ax = x, ay = 1063;
    trace([[ax, ay - 28 * dir], [ax, ay + 28 * dir]], 1, col, 9); trace([[ax - 18, ay + 10 * dir], [ax, ay + 28 * dir], [ax + 18, ay + 10 * dir]], 1, col, 9);
    if (!ok) trace([[ax - 40, ay + 34], [ax + 40, ay - 34]], inn(t, t0 + 0.3, 0.3), C.cream, 7);
    text(title, x, 1150, 36, col, { w: 800, ls: 2 }); text(sub, x, 1186, 23, C.mute, { ls: 3 });
  });
  arrow(wt('c_2', 'mendengarkan') - 0.2, 215, 'MENERIMA', 'hanya mendengar', C.teal, true);
  arrow(wt('c_2', 'tidak') - 0.1, 865, 'MENGIRIM', 'tidak sama sekali', C.red, false);
  pop(t, wt('c_2', 'kuota') - 0.4, 540, 1372, () => { card(280, 1335, 520, 76, 38, { accent: C.teal }); text('KUOTA TERPAKAI', 320, 1384, 26, C.cream, { al: 'left', ls: 3 }); text('0 KB', 760, 1386, 40, C.teal, { al: 'right', f: 'M', w: 800, glow: 14 }); });
}

// 4 — distance from time
function pitch(x, y, w, h) { const g = G(); rr(x, y, w, h, 6, '#1E6B45'); for (let i = 0; i < 6; i += 2) rr(x + (i * w) / 6, y, w / 6, h, 0, '#237A4F'); g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 2.5; g.strokeRect(x + 6, y + 6, w - 12, h - 12); g.beginPath(); g.moveTo(x + w / 2, y + 6); g.lineTo(x + w / 2, y + h - 6); g.stroke(); circle(x + w / 2, y + h / 2, h * 0.17, null, 'rgba(255,255,255,0.75)', 2.5); g.strokeRect(x + 6, y + h * 0.25, w * 0.13, h * 0.5); g.strokeRect(x + w - 6 - w * 0.13, y + h * 0.25, w * 0.13, h * 0.5); }
function s4(t, lt) {
  backdrop(t, { top: '#04101A', mid: '#0C2238', key: C.blue, fill: C.teal, gy: 620 });
  floorGrid(t, 1060, C.blue, 0.2);
  const sw = wt('d2', 'waktunya') - 0.35;
  alpha(out(t, sw - 0.3), () => {
    const A = [250, 430], B = [845, 820], path = Array.from({ length: 41 }, (_, i) => [lerp(A[0] + 90, B[0] - 70, i / 40), lerp(A[1] + 55, B[1] - 60, i / 40)]);
    trace(path, inn(t, st('d1'), 0.9), rgba(C.amb, 0.55), 4);
    const p = (t * 0.75) % 1, px = lerp(path[0][0], path[40][0], p), py = lerp(path[0][1], path[40][1], p);
    for (let i = 0; i < 4; i++) circle(px, py, 16 + i * 17 + ((t * 40) % 17), null, `rgba(255,205,120,${0.45 - i * 0.1})`, 3);
    glow(px, py, 90, 'rgba(255,200,110,0.9)'); circle(px, py, 12, '#FFF6E0');
    M.satellite(A[0], A[1], 0.68, 0.6 + Math.sin(t * 0.6) * 0.25, 0.55);
    M.phone(B[0], B[1], 185, 340, (w, h) => { M.mapArt(0, 0, w, h); M.locator(w / 2, h / 2, t, 0.5); }, { ry: -0.35 + Math.sin(t) * 0.08 });
    pop(t, wt('d1', 'cahaya') - 0.3, 760, 450, () => { card(545, 375, 455, 165, 30, { accent: C.amb }); text('KECEPATAN CAHAYA', 772, 428, 23, C.mute, { ls: 5 }); text('300.000 km/dtk', 772, 500, 46, C.gold, { f: 'M', w: 800, glow: 12 }); });
    rise(t, wt('d1', 'lama') - 0.3, () => {
      card(75, 1040, 930, 300, 34, { accent: C.blue });
      text('CONTOH PERHITUNGAN HP', 125, 1098, 23, C.blue, { al: 'left', ls: 5, w: 800 });
      const col = (x, big, small, color, t0) => rise(t, t0, () => { text(big, x, 1210, 54, color, { f: 'M', w: 800 }); text(small, x, 1262, 24, C.mute, { ls: 3 }); }, 20);
      col(230, '0,067 s', 'waktu tempuh', C.teal, wt('d1', 'lama'));
      col(415, '×', '', C.cream, wt('d1', 'lama') + 0.2);
      col(575, '300.000', 'km per detik', C.gold, wt('d1', 'lama') + 0.35);
      col(720, '≈', '', C.cream, wt('d1', 'jarak'));
      col(865, '20.100', 'kilometer', C.cream, wt('d1', 'jarak') + 0.15);
    });
  });
  alpha(inn(t, sw, 0.3), () => {
    headline(t, sw, '0,000001', 540, 440, 168, { c0: C.gold, c1: '#D9771B' });
    rise(t, sw + 0.2, () => text('DETIK  ·  SEPERSEJUTA', 540, 510, 30, C.mute, { ls: 7 }), 20);
    rise(t, wt('d2', 'jaraknya') - 0.25, () => {
      card(90, 590, 900, 660, 36, { accent: C.red });
      text('JARAKNYA SALAH', 540, 668, 28, C.cream, { ls: 8, w: 800 });
      const k = ease((t - wt('d2', 'jaraknya')) / 1.2);
      text(Math.round(300 * k) + ' meter', 540, 830, 132, C.red, { w: 800, glow: 26 });
      for (let i = 0; i < 3; i++) alpha(clamp(k * 3.4 - i), () => pitch(135 + i * 272, 900, 262, 170));
      trace([[135, 1110], [941, 1110]], k, C.gold, 6); for (const x of [135, 941]) alpha(clamp(k * 3 - (x > 500 ? 2 : 0)), () => rr(x - 3, 1090, 6, 40, 3, C.gold));
      rise(t, wt('d2', '300'), () => text('≈ 3 lapangan bola berjajar', 540, 1195, 34, C.cream, { w: 700 }), 18);
    });
  });
}

// 5 — trilateration on a tilted 3D map
function s5(t, lt) {
  const g = G();
  backdrop(t, { top: '#05070F', mid: '#101B30', key: C.amb, fill: C.blue, gy: 720 });
  const yaw = lerp(-0.34, 0.16, inOut(lt / 9)), pitchA = 0.92;
  const P = (x, z, h = 0) => {
    const c = Math.cos(yaw), s = Math.sin(yaw), X = x * c - z * s, Z = x * s + z * c;
    const Y = -h * Math.sin(pitchA) - Z * Math.cos(pitchA), D = Z * Math.sin(pitchA) - h * Math.cos(pitchA), k = 2300 / (2300 + D);
    return [540 + X * k, 800 + Y * k];
  };
  const poly = (pts, fill, stroke, lw = 2) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const slab = [P(-500, -520), P(-500, 520), P(500, 520), P(500, -520)];
  poly(slab.map(([x, y]) => [x, y + 30]), '#070B13');
  poly(slab, lin(0, 350, 0, 1200, ['#101C2C', '#1B2D44']), rgba(C.blue, 0.55), 3);
  g.save(); poly(slab, null, null); g.clip();
  const q = E.seeded(424);
  for (let i = 0; i < 120; i++) { const x = -500 + q() * 970, z = -520 + q() * 1000, w = 24 + q() * 60, d = 24 + q() * 60, h = 10 + q() * 36; const top = [P(x, z, h), P(x, z + d, h), P(x + w, z + d, h), P(x + w, z, h)]; poly([P(x, z), P(x + w, z), top[3], top[0]], '#17263A'); poly(top, i % 8 ? '#22344C' : '#1E5142'); }
  for (const [a, b, lw] of [[[-500, -180], [500, -90], 22], [[-500, 150], [500, 200], 12], [[-170, -520], [-110, 520], 16], [[230, -520], [160, 520], 10], [[-500, -450], [380, 520], 8]]) trace([P(...a), P(...b)], 1, '#4A6482', lw, 0);
  const U = [20, -30];
  const list = [[-310, 250, C.amb, 'SATELIT 1', wt('e1', 'pertama')], [340, 170, C.teal, 'SATELIT 2', wt('e1', 'kedua')], [-30, -440, C.blue, 'SATELIT 3', wt('e1', 'ketiga')]];
  for (const [x, z, c, , t0] of list) {
    const k = inOut((t - t0 + 0.15) / 1.2); if (k <= 0) continue;
    const r = Math.hypot(U[0] - x, U[1] - z) * k, ring = Array.from({ length: 97 }, (_, i) => P(x + Math.cos((i / 96) * TAU) * r, z + Math.sin((i / 96) * TAU) * r));
    poly(ring, rgba(c, 0.09)); trace(ring, 1, c, 6, 18);
    const sw = (t * 0.9 + x) % TAU; trace([P(x, z), P(x + Math.cos(sw) * r, z + Math.sin(sw) * r)], 1, rgba(c, 0.5), 3, 0);
  }
  g.restore();
  for (const [x, z, c, name, t0] of list) pop(t, t0 - 0.35, ...P(x, z), () => {
    const base = P(x, z), top = P(x, z, 190);
    circle(base[0], base[1], 9, c); trace([base, top], 1, rgba(c, 0.8), 3);
    circle(top[0], top[1], 58, 'rgba(9,12,20,0.92)', c, 4); M.satellite(top[0], top[1], 0.19, t * 0.7, -0.2);
    text(name, top[0], top[1] - 76, 26, c, { w: 800, ls: 2 });
  });
  const lock = wt('e1', 'mengunci');
  if (t > lock - 0.1) {
    const [x, y] = P(...U), [hx, hy] = P(U[0], U[1], 120 * expo((t - lock) / 0.6));
    for (let i = 0; i < 3; i++) { const p = (t * 0.7 + i / 3) % 1; circle(x, y, p * 110, null, `rgba(78,156,255,${1 - p})`, 4); }
    trace([[x, y], [hx, hy]], 1, C.blue, 5); glow(hx, hy, 90, 'rgba(78,156,255,0.8)'); circle(hx, hy, 27, '#fff'); circle(hx, hy, 19, C.blue);
    pop(t, lock + 0.15, hx + 130, hy - 10, () => chip('POSISIMU', hx + 140, hy - 8, C.blue, 30));
  }
  const fix = wt('e2', 'mengoreksi') + 0.5, ok = t > fix, secs = 42 + (t % 10) / 100;
  const box = (x, label, val, col, t0) => rise(t, t0, () => { card(x, 1215, 450, 160, 30, { accent: col }); text(label, x + 225, 1268, 24, C.mute, { ls: 5 }); text(val, x + 225, 1340, 48, col, { f: 'M', w: 800 }); }, 60);
  const e = wt('e2', 'satelit') - 0.2;
  box(75, 'JAM HP', '07:15:' + (secs + (ok ? 0 : 0.37 + Math.sin(t * 23) * 0.037)).toFixed(3).replace('.', ','), ok ? C.teal : C.red, e);
  box(555, 'JAM ATOM SATELIT', '07:15:' + secs.toFixed(3).replace('.', ','), C.teal, e + 0.15);
  pop(t, fix, 540, 1215, () => { circle(540, 1215, 38, '#0E2A25', C.teal, 3); check(540, 1215, 34, C.teal, inn(t, fix, 0.4)); });
}

// 6 — relativity (new insight)
function clockFace(x, y, r, speed, t, col, label) {
  const g = G();
  glow(x, y, r * 1.8, rgba(col, 0.2));
  draw(extrude(polygon(r + 16, 48), 36, '#59627A', { front: '#0D111C', side: '#8791A8', spec: 0.8 }), x, y, { ry: Math.sin(t * 0.8 + x) * 0.14, rx: -0.08 });
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; trace([[x + Math.cos(a) * r * (i % 5 ? 0.88 : 0.8), y + Math.sin(a) * r * (i % 5 ? 0.88 : 0.8)], [x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94]], 1, i % 5 ? 'rgba(255,255,255,0.3)' : col, i % 5 ? 2 : 5, 0); }
  const sec = t * speed;
  trace([[x, y], [x + Math.sin(sec / 9) * r * 0.45, y - Math.cos(sec / 9) * r * 0.45]], 1, C.cream, 10, 0);
  trace([[x, y], [x + Math.sin(sec) * r * 0.74, y - Math.cos(sec) * r * 0.74]], 1, col, 5);
  circle(x, y, 13, col);
  text(label, x, y + r + 76, 27, C.cream, { w: 800, ls: 4 });
}
function s6(t, lt) {
  backdrop(t, { top: '#0B0614', mid: '#241338', key: C.violet, fill: C.amb, gy: 560, stars: 1.2 });
  const sw = st('r2') - 0.35;
  alpha(out(t, sw - 0.3), () => {
    pop(t, st('r1') - 0.3, 300, 540, () => clockFace(300, 540, 170, 1.6, t, C.teal, 'JAM DI BUMI'));
    pop(t, st('r1') - 0.1, 780, 540, () => clockFace(780, 540, 170, 2.5, t, C.amb, 'JAM SATELIT'));
    headline(t, wt('r1', '38') - 0.2, '+38 µs', 540, 965, 150);
    rise(t, wt('r1', '38'), () => text('LEBIH CEPAT SETIAP HARI', 540, 1025, 29, C.cream, { ls: 6 }), 20);
    const bar = (y, label, v, col, t0) => rise(t, t0, () => { text(label, 110, y, 29, C.cream, { al: 'left' }); rr(110, y + 20, 860, 22, 11, 'rgba(255,255,255,0.08)'); rr(110, y + 20, Math.max(22, 860 * (Math.abs(v) / 45) * ease((t - t0) / 1)), 22, 11, col); text((v > 0 ? '+' : '−') + Math.abs(v) + ' µs', 970, y, 32, col, { al: 'right', f: 'M', w: 800 }); });
    bar(1125, 'Gravitasi lebih lemah', 45, C.amb, wt('r1', 'mikrodetik'));
    bar(1245, 'Bergerak sangat cepat', -7, C.blue, wt('r1', 'mikrodetik') + 0.35);
  });
  alpha(inn(t, sw, 0.35), () => {
    const u = clamp((t - wt('r2', 'posisimu')) / 2.6), x = lerp(235, 830, inOut(u)), y = lerp(900, 640, inOut(u));
    rise(t, sw, () => {
      card(75, 370, 930, 700, 40, { accent: C.violet });
      const g = G(); g.save(); g.beginPath(); g.roundRect(95, 390, 890, 660, 28); g.clip(); M.mapArt(95, 390, 890, 660, { seed: 777 });
      trace([[235, 900], [x, y]], 1, C.red, 7); M.locator(235, 900, t, 0.8); glow(x, y, 80, 'rgba(242,91,64,0.8)'); circle(x, y, 26, '#fff'); circle(x, y, 18, C.red); g.restore();
      chip('POSISI ASLI', 270, 980, C.blue, 25); alpha(u * 3, () => chip('TANPA KOREKSI', x - 30, y - 70, C.red, 25));
    });
    rise(t, wt('r2', 'meleset') - 0.2, () => {
      text((10 * ease((t - wt('r2', 'meleset')) / 1.8)).toFixed(1).replace('.', ',') + ' km', 540, 1240, 150, C.red, { w: 800, glow: 26 });
      text('MELESET PER HARI, JIKA DIBIARKAN', 540, 1310, 28, C.cream, { ls: 5 });
    });
  });
}

// 7 — what the quota is for
function s7(t, lt) {
  const g = G();
  backdrop(t, { top: '#0A0A12', mid: '#251A28', key: C.amb, fill: C.teal, gy: 600, stars: 0.6 });
  floorGrid(t, 1080, C.amb, 0.16);
  const sw = wt('f2', 'tanpa') - 0.35;
  alpha(out(t, sw - 0.3), () => {
    headline(t, st('f1') - 0.3, 'KUOTA BUAT APA?', 540, 340, 82, { c1: C.cream });
    rise(t, wt('f1', 'memuat') - 0.35, () => {
      card(75, 400, 930, 460, 36, { accent: C.teal });
      circle(140, 465, 32, C.teal); text('1', 140, 478, 36, C.ink, { w: 800 }); text('Memuat gambar peta', 195, 478, 40, C.cream, { al: 'left', w: 800 });
      g.save(); g.beginPath(); g.roundRect(105, 520, 870, 310, 20); g.clip(); M.mapArt(105, 520, 870, 310, { color: false });
      const n = (t - wt('f1', 'memuat')) * 11;
      for (let i = 0; i < 18; i++) { const cx = 105 + (i % 6) * 145, cy = 520 + Math.floor(i / 6) * 104, k = clamp(n - i); if (k > 0) alpha(k, () => { g.save(); g.beginPath(); g.rect(cx, cy, 145, 104); g.clip(); M.mapArt(105, 520, 870, 310); g.restore(); if (k < 1) rr(cx, cy, 145, 104, 0, null, C.teal, 4); }); }
      g.restore();
    });
    rise(t, wt('f1', 'mempercepat') - 0.35, () => {
      card(75, 890, 930, 480, 36, { accent: C.amb });
      circle(140, 955, 32, C.amb); text('2', 140, 968, 36, C.ink, { w: 800 }); text('Mempercepat cari satelit', 195, 968, 40, C.cream, { al: 'left', w: 800 });
      M.tower(250, 1330, 280, t);
      M.phone(860, 1180, 160, 320, (w, h) => { M.mapArt(0, 0, w, h); M.locator(w / 2, h / 2, t, 0.45); }, { ry: -0.35 + Math.sin(t) * 0.07 });
      for (let i = 0; i < 5; i++) { const p = (t * 0.5 + i / 5) % 1, x = lerp(360, 780, p), y = 1170 - Math.sin(p * Math.PI) * 60; alpha(Math.sin(p * Math.PI), () => { glow(x, y, 34, 'rgba(246,164,49,0.6)'); M.satellite(x, y, 0.13, t * 2 + i); }); }
      text('daftar posisi satelit', 560, 1225, 28, C.mute);
      pop(t, wt('f1', 'a-gps') - 0.1, 560, 1300, () => chip('A-GPS', 560, 1300, C.amb, 36));
    });
  });
  alpha(inn(t, sw, 0.35), () => {
    headline(t, sw, 'Seberapa cepat?', 540, 400, 90, { c1: C.cream });
    rise(t, sw + 0.1, () => text('WAKTU MENEMUKAN POSISI PERTAMA', 540, 462, 26, C.mute, { ls: 5 }), 20);
    const gauge = (y, label, val, frac, col, t0, dur) => rise(t, t0, () => {
      card(75, y, 930, 340, 36, { accent: col });
      const k = ease((t - t0) / dur), cx = 250, cy = y + 170;
      g.lineWidth = 24; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(cx, cy, 105, 0, TAU); g.stroke();
      g.save(); g.strokeStyle = col; g.shadowColor = col; g.shadowBlur = 24; g.beginPath(); g.arc(cx, cy, 105, -Math.PI / 2, -Math.PI / 2 + TAU * frac * k + 0.001); g.stroke(); g.restore();
      trace([[cx, cy], [cx + Math.sin(TAU * frac * k) * 70, cy - Math.cos(TAU * frac * k) * 70]], 1, C.cream, 8, 0); circle(cx, cy, 11, col);
      text(label, 410, y + 140, 36, C.cream, { al: 'left', w: 800 }); text(val, 410, y + 215, 46, col, { al: 'left', w: 800 });
    });
    gauge(530, 'Dengan internet (A-GPS)', 'hitungan detik', 0.1, C.teal, sw + 0.15, 0.8);
    gauge(910, 'Tanpa internet', 'beberapa menit', 0.82, C.amb, wt('f2', 'posisi') - 0.15, 2.4);
  });
}

// 8 — takeaways and call to action
function s8(t, lt) {
  backdrop(t, { top: '#07070F', mid: '#1C1430', key: C.amb, fill: C.blue, gy: 640, stars: 1 });
  floorGrid(t, 1100, C.amb, 0.18);
  const b = st('g3') - 0.35;
  alpha(out(t, b - 0.3), () => {
    headline(t, st('g1') - 0.4, 'INGAT 3 HAL', 540, 380, 100);
    const row = (i, t0, title, sub, col, icon) => rise(t, t0, () => {
      const y = 460 + i * 290; card(75, y, 930, 255, 36, { accent: col });
      icon(215, y + 128); text(title, 350, y + 115, 46, C.cream, { al: 'left', w: 800 }); text(sub, 350, y + 178, 30, C.mute, { al: 'left' });
      circle(945, y + 50, 26, col); text(String(i + 1), 945, y + 61, 30, C.ink, { w: 800 });
    }, 70);
    row(0, wt('g1', 'gps') - 0.2, 'GPS gratis', 'Tidak memakai kuota', C.amb, (x, y) => M.satellite(x, y, 0.3, t * 0.9, -0.3));
    row(1, wt('g1', 'internet') - 0.2, 'Internet membantu', 'Peta dan A-GPS', C.blue, (x, y) => M.tower(x, y + 78, 130, t, C.blue));
    row(2, wt('g1', 'peta') - 0.2, 'Unduh peta offline', 'Sebelum bepergian', C.teal, (x, y) => M.phone(x, y, 100, 195, (w, h) => { M.mapArt(0, 0, w, h); M.locator(w / 2, h / 2, t, 0.35); }, { ry: Math.sin(t) * 0.3 }));
  });
  if (t > b - 0.1) {
    const view = { lon0: 90 + t * 12, tilt: -8 }, cy = 660;
    alpha(inn(t, b, 0.4), () => {
      sats(t, 540, cy, 190 * (0.7 + 0.3 * expo((t - b) / 1)), view, false, 0.9); GL.globe(540, cy, 190 * (0.7 + 0.3 * expo((t - b) / 1)), view); sats(t, 540, cy, 190 * (0.7 + 0.3 * expo((t - b) / 1)), view, true, 0.9);
    });
    headline(t, b + 0.25, 'JavaScript-28', 540, 1140, 110);
    rise(t, b + 0.5, () => text('ILMU TEKNOLOGI, SINGKAT DAN JELAS', 540, 1205, 29, C.cream, { ls: 5 }), 20);
    pop(t, b + 0.9, 540, 1290, () => { rr(355, 1250, 370, 84, 42, lin(355, 1250, 725, 1334, [C.gold, C.amb])); text('IKUTI CHANNEL', 540, 1304, 34, '#1B1003', { w: 800, ls: 3 }); });
    rise(t, b + 1.1, () => text('Sumber: GPS.gov · FAA', 540, 1380, 24, C.mute), 10);
  }
}

await E.run({
  K, tag: 'GPS · SATELIT', scenes: [s1, s2, s3, s4, s5, s6, s7, s8],
  events: [
    ['pop', wt('a1', 'kuota')], ['pop', wt('a1', 'sinyal')], ['thud', wt('a2', 'kok'), 0.8],
    ['pop', wt('b1', 'gps')], ['tick', wt('b2', '31')], ['tick', wt('b2', '20200')],
    ['pop', wt('c_1', 'posisinya')], ['pop', wt('c_1', 'jam')], ['ding', wt('c_2', 'kuota')],
    ['tick', wt('d1', 'cahaya')], ['pop', wt('d1', 'jarak')], ['thud', wt('d2', 'jaraknya'), 0.8],
    ['pop', wt('e1', 'pertama')], ['pop', wt('e1', 'kedua')], ['pop', wt('e1', 'ketiga')], ['ding', wt('e1', 'mengunci')], ['chime', wt('e2', 'mengoreksi') + 0.5, 0.5],
    ['pop', wt('r1', '38')], ['thud', wt('r2', 'meleset'), 0.8],
    ['pop', wt('f1', 'memuat')], ['pop', wt('f1', 'mempercepat')], ['tick', wt('f2', 'posisi')],
    ['pop', wt('g1', 'gps')], ['pop', wt('g1', 'internet')], ['pop', wt('g1', 'peta')], ['chime', st('g3'), 0.6],
  ],
});
