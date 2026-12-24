// "Apa yang Terjadi Saat Kamu Scan QRIS?" - one visual world per chapter on the flat editorial engine.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import QRCode from 'qrcode';
import { GlobalFonts } from '@napi-rs/canvas';
import * as E from '../../motion/editorial.mjs';
import { flatMap } from '../../motion/earth.mjs';
import { house, phone } from '../../motion/flat.mjs';

const { C, TAU, ROOT, lerp, clamp, smooth, expo, inOut, out3, back, inn, fade, alpha, at, rise, pop, rr, circle, poly, text, tw, tag, check, cross, trace, arrow, packets, seeded, lin, rgba, shadow } = E;
for (const [fam, pkg, w] of [['A', 'anton', 400], ['C', 'caveat', 700]]) {
  if (!GlobalFonts.registerFromPath(path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`), fam + w)) throw new Error('font ' + pkg);
}
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, en, wt } = K;
const anton = (s, x, y, size, color, al = 'center') => text(s, x, y, size, color, { f: 'A', w: 400, al, ls: 2 });
const hand = (s, x, y, size, color, al = 'center') => text(s, x, y, size, color, { f: 'C', w: 700, al });
const fill = (top, bottom = top) => { E.g.fillStyle = lin(0, 0, 0, 1920, [top, bottom]); E.g.fillRect(-300, -200, 1680, 2320); };
const ctx = (fn) => { E.g.save(); fn(E.g); E.g.restore(); };

// A real, scannable QR code holding a harmless sample text (not a payment code).
export const SAMPLE = 'CONTOH QR - JavaScript-28. Bukan untuk pembayaran.';
const QR = QRCode.create(SAMPLE, { errorCorrectionLevel: 'H' }).modules;
const N = QR.size;
const isFinder = (i, j) => (i < 8 && j < 8) || (i < 8 && j >= N - 8) || (i >= N - 8 && j < 8);
function qr(x, y, size, { ink = C.ink, paper = '#FFFFFF', pad = 0.07, k = 1, colorOf = null } = {}) {
  const q = size * pad, m = (size - q * 2) / N;
  if (paper) rr(x, y, size, size, size * 0.04, paper);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (!QR.data[r * N + c]) continue;
    if (k < 1 && !isFinder(r, c) && seeded(r * 97 + c * 13 + 5)() > k) continue;
    E.g.fillStyle = colorOf?.(r, c) ?? ink; E.g.fillRect(x + q + c * m, y + q + r * m, m + 0.6, m + 0.6);
  }
  return { q, m };
}
function corners(x, y, w, h, col, len = 46, lw = 10) {
  for (const [px, py, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) trace([[px + dx * len, py], [px, py], [px, py + dy * len]], 1, col, lw);
}

// ------------------------------------------------------------------ 1. a warung at dusk
function s1(t) {
  fill('#3B2347', '#B25B3E');
  circle(880, 560, 120, '#F4B267');
  house(120, 1180, 0.9, { wall: '#7C4A55', roof: '#4B2C40' }); house(1010, 1190, 0.8, { wall: '#6B3F52', roof: '#3E2438' });
  // stall
  rr(120, 590, 840, 720, 8, '#5A3A2E'); rr(150, 620, 780, 420, 4, '#2B1B1C');
  for (let s = 0; s < 3; s++) { rr(160, 730 + s * 130, 760, 14, 4, '#8A5A3C'); const r = seeded(20 + s); for (let i = 0; i < 9; i++) { const h = 56 + r() * 44, x = 185 + i * 82; rr(x, 730 + s * 130 - h, 52, h, 10, ['#C9583F', '#E2A13C', '#5E8C6A', '#4E739C', '#D9C9A3'][Math.floor(r() * 5)]); rr(x + 10, 730 + s * 130 - h - 10, 32, 12, 4, '#E8DCC2'); } }
  for (let i = 0; i < 10; i++) { const x = 80 + i * 92; poly([[x, 520], [x + 92, 520], [x + 108, 640], [x - 16 + 0, 640]], i % 2 ? '#F2E6CF' : '#C4473A'); circle(x + 46, 640, 46, i % 2 ? '#F2E6CF' : '#C4473A'); }
  rr(80, 505, 920, 30, 8, '#7A4632');
  rr(100, 1040, 880, 300, 8, '#8A5A3C'); rr(100, 1040, 880, 34, 6, '#A8714C'); for (let i = 1; i < 8; i++) trace([[100 + i * 110, 1076], [100 + i * 110, 1340]], 1, 'rgba(0,0,0,0.2)', 4);
  // standee with the code
  poly([[255, 1044], [465, 1044], [440, 1010], [280, 1010]], '#3A2A26'); rr(248, 760, 224, 262, 18, '#FFFFFF'); anton('QRIS', 360, 812, 40, '#C4473A'); qr(268, 826, 184, { pad: 0.02 });
  // warning-free headline
  rise(t, 0.05, () => { anton('SEKALI SCAN', 540, 390, 128, '#FFF3DC'); });
  const bip = wt('a2', 'bip');
  const enter = expo((t - 0.3) / 1.2);
  alpha(fade(t, st('a3') - 0.2), () => {
    const px = lerp(1300, 760, enter), py = 930 + Math.sin(t * 1.7) * 8;
    at(px, py, 1, -0.07, () => phone(0, 0, 330, 620, (w, h) => {
      E.g.fillStyle = '#20160F'; E.g.fillRect(0, 0, w, h);
      rr(44, 150, w - 88, w - 88, 16, '#FFFFFF'); qr(58, 164, w - 116, { paper: null, pad: 0 });
      corners(26, 132, w - 52, w - 52, C.gold);
      if (t < bip) rr(26, 150 + (w - 90) * ((t * 0.8) % 1), w - 52, 6, 3, C.red);
      else { const k = expo((t - bip) / 0.5); rr(0, h - 240 * k, w, 260, 30, '#2E7D5B'); circle(w / 2, h - 240 * k + 78, 42, '#FFFFFF'); check(w / 2, h - 240 * k + 80, 46, '#2E7D5B', (t - bip - 0.2) * 3); text('Berhasil (contoh)', w / 2, h - 240 * k + 170, 26, '#FFFFFF'); }
    }));
  });
  pop(t, bip, 420, 640, () => { at(420, 660, 1, -0.12, () => { rr(-130, -72, 260, 120, 24, '#FFF3DC'); anton('BIP!', 0, 22, 92, '#C4473A'); }); });
  if (t > bip) { const k = clamp((t - bip - 0.1) / 1.1); for (let i = 0; i < 4; i++) { const f = clamp(k * 1.6 - i * 0.18); if (f <= 0 || f >= 1) continue; const x = lerp(720, 360, f), y = lerp(900, 930, f) - Math.sin(f * Math.PI) * (300 - i * 30); circle(x, y, 34, '#F2B93A', '#B7801E', 6); anton('Rp', x, y + 13, 34, '#6B4509'); } }
  pop(t, st('a3') + 0.2, 750, 870, () => { rr(555, 740, 440, 250, 20, '#FFF3DC'); text('Uang di dalam kotak:', 775, 800, 34, C.ink); anton('Rp0', 775, 930, 128, '#C4473A'); });
  trace([[470, 890], [550, 870]], clamp((t - st('a3')) * 3), '#FFF3DC', 6);
  pop(t, st('a4') + 0.4, 540, 1210, () => { rr(150, 1150, 780, 130, 65, '#FFF3DC'); text('Lalu apa yang terjadi?', 540, 1232, 52, '#3B2347', { w: 800 }); });
}

// ------------------------------------------------------------------ 2. a 1994 factory drawing
function s2(t) {
  fill('#1D4A80', '#12335C');
  for (let i = 0; i <= 24; i++) { trace([[i * 45, 200], [i * 45, 1400]], 1, `rgba(220,235,255,${i % 4 ? 0.07 : 0.16})`, 1.5); trace([[0, 200 + i * 50], [1080, 200 + i * 50]], 1, `rgba(220,235,255,${i % 4 ? 0.07 : 0.16})`, 1.5); }
  const W = '#EAF2FF';
  corners(40, 230, 1000, 1110, W, 40, 4);
  rise(t, st('b1') - 0.2, () => { text('JEPANG · DENSO', 80, 300, 30, W, { f: 'M', w: 700, al: 'left', ls: 3 }); anton(t > wt('b1', '1994') - 0.1 ? '1994' : '19..', 76, 470, 170, C.gold, 'left'); });
  // gear and piston drawings
  alpha(fade(t, st('b3') - 0.2), () => {
    const k = clamp((t - st('b1') + 0.2) / 2.4);
    ctx((g) => { g.translate(330, 830); g.rotate(t * 0.25); const pts = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, r = (i % 4 < 2 ? 190 : 158); pts.push([Math.cos(a) * r, Math.sin(a) * r]); } trace(pts, k, W, 5); circle(0, 0, 70, null, W, 5); circle(0, 0, 22, null, W, 4); for (let i = 0; i < 6; i++) circle(Math.cos((i / 6) * TAU) * 108, Math.sin((i / 6) * TAU) * 108, 18, null, W, 3); });
    const py = 700 + Math.sin(t * 2.2) * 40;
    trace([[700, py], [900, py], [900, py + 150], [700, py + 150], [700, py]], k, W, 5); for (let i = 1; i < 4; i++) trace([[700, py + i * 24], [900, py + i * 24]], k, W, 3); circle(800, py + 118, 22 * k, null, W, 4); trace([[786, py + 135], [770, 1050], [830, 1050], [814, py + 135]], k, W, 5);
    trace([[140, 1070], [520, 1070]], k, W, 2); text('suku cadang mobil', 330, 1120, 30, W, { f: 'M', w: 500 });
  });
  alpha(inn(t, st('b3') - 0.2) * fade(t, st('b4') - 0.2), () => {
    const r = seeded(8); let x = 180; rr(150, 600, 780, 380, 12, '#F4F1E8');
    while (x < 890) { const w = 5 + Math.floor(r() * 4) * 5; E.g.fillStyle = C.ink; E.g.fillRect(x, 640, w, 260); x += w + 6 + Math.floor(r() * 3) * 5; }
    text('4 006381 333931', 540, 950, 40, C.ink, { f: 'M', w: 500, ls: 6 });
    const sx = 180 + ((t * 0.55) % 1) * 710; trace([[sx, 610], [sx, 935]], 1, C.red, 7);
    arrow([[540, 1060], [900, 1060]], clamp((t - wt('b3', 'arah') + 0.3) * 2), C.gold, 10); arrow([[540, 1060], [180, 1060]], clamp((t - wt('b3', 'arah') + 0.3) * 2), C.gold, 10);
    pop(t, wt('b3', 'arah'), 540, 1140, () => anton('SATU ARAH SAJA', 540, 1170, 62, W));
    pop(t, wt('b3', 'sedikit'), 540, 1250, () => text('isinya sangat sedikit', 540, 1260, 40, C.gold, { f: 'M', w: 500 }));
  });
  if (t > st('b4') - 0.2) alpha(inn(t, st('b4') - 0.2), () => {
    const morph = inOut((t - wt('b4', 'dimensi') + 0.3) / 1.1);
    if (morph < 1) alpha(1 - morph, () => { rr(240, 560, 600, 600, 8, '#D9B272'); for (let i = 0; i < 9; i++) { trace([[285 + i * 64, 605], [285 + i * 64, 1117]], 1, '#5B3F1E', 2); trace([[285, 605 + i * 64], [797, 605 + i * 64]], 1, '#5B3F1E', 2); } const r = seeded(19); for (let i = 0; i < 34; i++) { const x = 285 + Math.floor(r() * 9) * 64, y = 605 + Math.floor(r() * 9) * 64; if (i / 34 < (t - st('b4')) / 1.6) circle(x, y, 27, i % 2 ? '#111111' : '#F6F3EA'); } });
    alpha(morph, () => { qr(240, 560, 600, { k: morph }); arrow([[240, 1205], [840, 1205]], morph, C.gold, 9); arrow([[890, 560], [890, 1160]], morph, C.gold, 9); });
    pop(t, st('b4') + 0.3, 540, 520, () => tag('MASAHIRO HARA & TIM', 700, 420, { color: C.gold }));
  });
  pop(t, wt('b5', 'quick') - 0.1, 540, 1290, () => at(540, 1285, 1, -0.05, () => { rr(-380, -66, 760, 126, 10, '#12335C', C.gold, 7); anton('QUICK RESPONSE', 0, 30, 82, C.gold); }));
}

// ------------------------------------------------------------------ 3. anatomy poster (bright)
function s3(t) {
  fill('#F1EBDD', '#E6DCC6');
  anton('ANATOMI', 60, 370, 150, C.ink, 'left'); anton('KODE QR', 1020, 370, 76, '#C4473A', 'right');
  trace([[60, 405], [1020, 405]], 1, C.ink, 6);
  const X = 170, Y = 470, S = 740;
  const data = t > st('c3'), tim = t > wt('c4', 'pengatur') - 0.1, fmt = t > wt('c4', 'format') - 0.1;
  const isTiming = (r, c) => (r === 6 && c > 7 && c < N - 8) || (c === 6 && r > 7 && r < N - 8);
  const isFormat = (r, c) => (r === 8 && (c < 9 || c >= N - 8)) || (c === 8 && (r < 9 || r >= N - 8));
  let info;
  rise(t, st('c1') - 0.4, () => {
    shadow('rgba(60,45,20,0.25)', 40, 18); rr(X, Y, S, S, 30, '#FFFFFF'); shadow('transparent', 0);
    info = qr(X, Y, S, { paper: null, colorOf: (r, c) => (isFinder(r, c) ? C.ink : tim && isTiming(r, c) ? '#C4473A' : fmt && isFormat(r, c) ? '#E08A1E' : data && !tim ? ((r + c) % 2 && Math.sin(t * 4 + r * 0.7 + c) > 0.3 ? '#2F6FB5' : C.ink) : C.ink) });
  });
  if (!info) return;
  const m = info.m, o = X + info.q;
  [[0, 0], [0, N - 7], [N - 7, 0]].forEach(([r, c], i) => pop(t, wt('c1', 'tiga') + i * 0.3, o + (c + 3.5) * m, Y + info.q + (r + 3.5) * m, () => { const p = 6 + Math.sin(t * 5) * 3; rr(o + c * m - p, Y + info.q + r * m - p, 7 * m + p * 2, 7 * m + p * 2, 10, null, '#C4473A', 9); circle(o + c * m, Y + info.q + r * m, 26, '#C4473A'); text(`${i + 1}`, o + c * m, Y + info.q + r * m + 10, 30, '#FFFFFF'); }));
  alpha(fade(t, st('c3') - 0.15), () => pop(t, wt('c2', 'penanda'), 540, 1290, () => { tag('PENANDA POSISI', 540, 1270, { solid: true, color: '#C4473A', size: 38 }); }));
  if (t > wt('c2', 'miring') - 0.1) alpha(fade(t, st('c3') - 0.15), () => { const a = Math.sin((t - wt('c2', 'miring')) * 2.6) * 0.35; at(930, 1270, 1, a, () => { rr(-44, -80, 88, 160, 16, C.ink); qr(-30, -30, 60, { pad: 0.04 }); }); });
  alpha(inn(t, st('c3')) * fade(t, st('c4') - 0.15), () => { ['0', '1'].forEach((v, i) => pop(t, wt('c3', i ? 'nol' : 'satu'), 390 + i * 300, 1280, () => { const x = 390 + i * 300; rr(x - 100, 1232, 92, 92, 12, i ? '#FFFFFF' : C.ink, C.ink, 5); anton(i ? '0' : '1', x + 50, 1310, 96, C.ink); })); });
  alpha(inn(t, st('c4')) * fade(t, st('c5') - 0.15), () => { pop(t, wt('c4', 'pengatur'), 320, 1280, () => tag('POLA PENGATUR JARAK', 310, 1275, { solid: true, color: '#C4473A' })); pop(t, wt('c4', 'format'), 780, 1280, () => tag('INFO FORMAT', 800, 1275, { solid: true, color: '#E08A1E' })); });
  if (t > st('c5')) { arrow([[X, Y + S + 45], [X + S, Y + S + 45]], clamp((t - wt('c5', 'samping') + 0.2) / 0.7), '#2F6FB5', 12); arrow([[X + S + 55, Y], [X + S + 55, Y + S]], clamp((t - wt('c5', 'bawah') + 0.2) / 0.7), '#2F6FB5', 12); pop(t, wt('c5', 'samping'), 540, 1320, () => anton('DUA DIMENSI', 540, 1345, 70, '#2F6FB5')); }
}

// ------------------------------------------------------------------ 4. coffee on the counter (top view)
export function stain(x, y, k) {
  if (k <= 0) return;
  ctx((g) => {
    const r = seeded(64);
    const blob = (cx, cy, rad, col) => { g.beginPath(); for (let i = 0; i <= 28; i++) { const a = (i / 28) * TAU, q = rad * (0.82 + 0.3 * r()); const px = cx + Math.cos(a) * q, py = cy + Math.sin(a) * q; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fillStyle = col; g.fill(); };
    blob(x, y, 92 * k, 'rgba(120,72,30,0.95)'); blob(x + 12, y - 8, 66 * k, 'rgba(96,54,20,0.96)');
    for (let i = 0; i < 9; i++) circle(x + (r() - 0.5) * 250, y + (r() - 0.5) * 220, (4 + r() * 11) * k, 'rgba(120,72,30,0.9)');
  });
}
function s4(t) {
  fill('#6E4A30', '#4E3221');
  for (let i = 0; i < 9; i++) { rr(-40, 200 + i * 150, 1160, 144, 4, i % 2 ? '#79523A' : '#715039'); const r = seeded(i + 2); for (let j = 0; j < 7; j++) { const x = r() * 900, y = 220 + i * 150 + r() * 100; trace([[x, y], [x + 80 + r() * 140, y + 6]], 1, 'rgba(40,22,10,0.25)', 3); } }
  anton('TETAP TERBACA?', 540, 375, 104, '#FFF3DC');
  const S = 640, X = 190, Y = 460;
  ctx((g) => { g.translate(540, 780); g.rotate(-0.035); g.translate(-540, -780); shadow('rgba(0,0,0,0.45)', 40, 18); rr(X - 20, Y - 20, S + 40, S + 40, 20, '#FFFFFF'); shadow('transparent', 0); qr(X, Y, S, { paper: null });
    stain(600, 880, back(clamp((t - wt('d1', 'noda') + 0.1) / 0.6)));
    const torn = clamp((t - wt('d5', 'sudut') + 0.1) / 0.5);
    if (torn > 0) { poly([[X - 30, Y - 30], [X + 270 * torn, Y - 30], [X + 225 * torn, Y + 70 * torn], [X + 130 * torn, Y + 120 * torn], [X + 80 * torn, Y + 250 * torn], [X - 30, Y + 260 * torn]], '#715039'); corners(X + 40, Y + 40, 180, 180, C.red, 40, 10); }
  });
  // cup
  circle(985, 1180, 150, '#E9E2D2'); circle(985, 1180, 112, '#F7F2E6'); circle(985, 1180, 94, '#5A3418'); circle(955, 1152, 22, 'rgba(255,240,210,0.25)'); rr(1105, 1150, 60, 60, 26, null, '#E9E2D2', 24);
  const panelCard = (y, h) => { shadow('rgba(0,0,0,0.3)', 24, 10); rr(60, y, 780, h, 22, '#FFF3DC'); shadow('transparent', 0); };
  alpha(inn(t, st('d2')) * fade(t, st('d3') - 0.15), () => { panelCard(1150, 190); text('DATA', 95, 1205, 30, C.ink, { al: 'left' }); text('CADANGAN', 95, 1290, 30, '#C4473A', { al: 'left' }); for (let i = 0; i < 14; i++) { pop(t, st('d2') + i * 0.06, 300 + i * 38, 1195, () => rr(285 + i * 38, 1178, 30, 34, 5, C.ink)); pop(t, wt('d2', 'reed') + i * 0.07, 300 + i * 38, 1280, () => rr(285 + i * 38, 1263, 30, 34, 5, i < 8 ? '#C4473A' : '#E9B8A8')); } });
  alpha(inn(t, st('d3') - 0.1) * fade(t, st('d4') - 0.15), () => { panelCard(1140, 210); [['L', 7], ['M', 15], ['Q', 25], ['H', 30]].forEach(([n, v], i) => { const y = 1172 + i * 42, k = expo((t - st('d3') - i * 0.15) / 0.8); text(n, 100, y + 24, 30, C.ink, { f: 'M', w: 800 }); rr(135, y, 560 * (v / 30) * k, 30, 8, i === 3 ? '#C4473A' : '#B9A98C'); text(`±${v}%`, 150 + 560 * (v / 30) * k, y + 25, 30, C.ink, { al: 'left', f: 'M', w: 800 }); }); });
  alpha(inn(t, st('d4')) * fade(t, st('d5') - 0.15), () => pop(t, wt('d4', 'belum'), 450, 1240, () => { panelCard(1170, 150); circle(155, 1245, 46, '#2E7D5B'); check(155, 1248, 48, '#FFFFFF', (t - wt('d4', 'belum') - 0.1) * 3); text('Masih bisa terbaca', 230, 1262, 50, C.ink, { al: 'left', w: 800 }); }));
  pop(t, wt('d5', 'kesulitan'), 450, 1240, () => { panelCard(1170, 150); circle(155, 1245, 46, C.red); cross(155, 1245, 18, '#FFFFFF'); text('Penanda rusak = susah', 230, 1262, 46, C.ink, { al: 'left', w: 800 }); });
}

// ------------------------------------------------------------------ 5. printed receipt
function s5(t) {
  fill('#1F6F68', '#11403F');
  for (let i = -10; i < 24; i++) trace([[i * 90, 200], [i * 90 + 600, 1400]], 1, 'rgba(255,255,255,0.04)', 30);
  anton('ISI PESANNYA', 540, 365, 112, '#FFF3DC');
  const lines = [
    ['', 'sebuah teks', wt('e1', 'teks')],
    ['NAMA TOKO', 'WARUNG CONTOH', wt('e2', 'toko')], ['KOTA', 'PURWOKERTO', wt('e2', 'kota')], ['ID PEDAGANG', 'ID10XXXXXXXXXXX', wt('e2', 'identitas')],
    ['KODE NEGARA', 'ID', wt('e3', 'negara')], ['MATA UANG', '360 (Rupiah)', wt('e3', 'uang')], ['CEK KESALAHAN', 'CRC  A1B2', wt('e3', 'pemeriksa')],
    ['NOMINAL', t < st('e5') ? '25000' : '(kamu isi)', wt('e4', 'nominal')],
  ];
  const fed = lerp(120, 880, out3((t - st('e1') + 0.4) / 2.2));
  rr(150, 430, 780, 70, 18, '#1B2230'); rr(190, 476, 700, 14, 7, '#05070B'); circle(875, 458, 10, t % 0.4 < 0.2 ? '#6DD58C' : '#2E7D5B');
  ctx((g) => {
    g.beginPath(); g.rect(0, 485, 1080, 900); g.clip(); g.translate(0, fed - 880);
    shadow('rgba(0,0,0,0.35)', 30, 14); const pts = [[215, 440], [865, 440], [865, 1270]]; for (let i = 0; i <= 26; i++) pts.push([865 - i * 25, 1270 + (i % 2) * 18]); poly(pts, '#FBF8EF'); shadow('transparent', 0);
    text('— isi kode (contoh) —', 540, 555, 30, '#6B6658', { f: 'M', w: 500 });
    lines.forEach(([k, v, t0], i) => {
      const y = 630 + i * 80;
      if (i === 0) { alpha(inn(t, t0), () => text('000201 0102 26.. 5204 5303360 58..', 540, y, 30, '#8A8472', { f: 'M', w: 500 })); trace([[240, y + 34], [840, y + 34]], 1, '#C9C2AE', 3, [10, 10]); return; }
      const next = lines[i + 1]?.[2] ?? en('e5') + 1, hot = t >= t0 - 0.05 && t < next - 0.05;
      alpha(t >= t0 - 0.1 ? 1 : 0.16, () => { if (hot) rr(232, y - 46, 616, 68, 10, '#FFE29A'); text(k, 250, y, 27, '#6B6658', { f: 'M', w: 700, al: 'left' }); text(v, 830, y, 33, C.ink, { f: 'M', w: 800, al: 'right' }); });
    });
  });
  pop(t, wt('e4', 'dinamis'), 190, 1345, () => tag('KODE DINAMIS', 260, 1345, { solid: t < st('e5'), size: 32 }));
  pop(t, wt('e5', 'statis'), 800, 1345, () => tag('KODE STATIS', 790, 1345, { solid: true, color: '#FFF3DC', size: 32 }));
}

// ------------------------------------------------------------------ 6. the route map (bright)
function s6(t) {
  fill('#F4F4EF', '#E7E8E2');
  for (let x = 40; x < 1080; x += 60) for (let y = 440; y < 1380; y += 60) circle(x, y, 3, '#D2D4CC');
  rr(60, 240, 190, 70, 12, C.ink); text('JALUR 1', 155, 288, 32, '#FFFFFF', { f: 'M', w: 800 });
  anton('PERJALANAN UANG', 60, 400, 96, C.ink, 'left');
  const P = [[180, 560], [860, 560], [860, 850], [220, 850], [220, 1150], [870, 1150]];
  const stops = [[180, 560], [860, 560], [540, 850], [220, 1150], [870, 1150]];
  const times = [st('f1'), wt('f2', 'bank'), wt('f3', 'switching'), wt('f4', 'penyedia'), wt('f5', 'penjual')];
  const names = [['KAMU', 'tekan bayar + PIN'], ['BANK / DOMPET', 'cek saldo'], ['SWITCHING', 'penghubung'], ['PENYEDIA PENJUAL', ''], ['PENJUAL', 'notifikasi']];
  const cols = ['#E08A1E', '#2F6FB5', '#C4473A', '#2E7D5B', '#6B4FA0'];
  trace(P, 1, '#CFD1C9', 30);
  // the line fills in as the narration reaches each stop (lengths measured along the path)
  const along = [0, 680, 680 + 290 + 320, 680 + 290 + 640 + 300, 680 + 290 + 640 + 300 + 650], total = along[4];
  let d = 0; for (let i = 1; i < 5; i++) d = lerp(d, along[i], inOut((t - times[i] + 0.7) / 0.9));
  const head = trace(P, d / total, C.amb, 30) ?? P[0];
  stops.forEach(([x, y], i) => {
    const on = t >= times[i] - 0.15;
    circle(x, y, 46, '#FFFFFF', on ? cols[i] : '#B9BCB2', 14); if (on) pop(t, times[i] - 0.1, x, y, () => { circle(x, y, 20, cols[i]); });
    const above = i < 2 ? -92 : i === 2 ? -92 : 96;
    alpha(on ? 1 : 0.35, () => { const tx = clamp(x, 215, 850); text(names[i][0], tx, y + above, 34, C.ink, { w: 800 }); if (names[i][1]) text(names[i][1], tx, y + above + (above < 0 ? 116 + 70 : 44), 28, '#5A6070', { w: 600 }); });
  });
  if (t > st('f1')) { shadow('rgba(0,0,0,0.3)', 16, 8); rr(head[0] - 52, head[1] - 34, 104, 68, 18, C.ink); shadow('transparent', 0); anton('Rp', head[0], head[1] + 16, 42, C.gold); }
  if (t > wt('f1', 'PIN') - 0.1 && t < st('f2') + 0.3) for (let i = 0; i < 6; i++) pop(t, wt('f1', 'PIN') + i * 0.12, 400 + i * 56, 660, () => circle(400 + i * 56, 660, 17, C.ink));
  pop(t, wt('f5', 'bukti'), 580, 1005, () => { shadow('rgba(0,0,0,0.2)', 20, 8); rr(270, 950, 620, 110, 55, '#2E7D5B'); shadow('transparent', 0); circle(335, 1005, 34, '#FFFFFF'); check(335, 1007, 36, '#2E7D5B', (t - wt('f5', 'bukti') - 0.1) * 3); text('Pembayaran diterima', 610, 1021, 42, '#FFFFFF', { w: 800 }); });
}

// ------------------------------------------------------------------ 7. one code for all (pop colour)
function s7(t) {
  fill('#F5B833', '#E99A22');
  const ink = '#1D1A14';
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + t * 0.04; poly([[540, 820], [540 + Math.cos(a) * 1500, 820 + Math.sin(a) * 1500], [540 + Math.cos(a + 0.17) * 1500, 820 + Math.sin(a + 0.17) * 1500]], 'rgba(255,255,255,0.11)'); }
  const launch = wt('g2', '2019') - 0.15, sweep = inOut((t - wt('g2', 'meluncurkan')) / 0.8);
  alpha(fade(t, st('g4') - 0.2), () => {
    anton(t < wt('g2', 'meluncurkan') ? 'DULU...' : 'SATU KODE', 540, 390, 140, ink);
    if (sweep < 1) {
      const r = seeded(5), names = ['Bank A', 'Dompet B', 'Bank C', 'E-money D', 'Bank E', 'Dompet F', 'Bank G', 'Dompet H', 'Bank I'];
      names.forEach((n, i) => {
        const x = 250 + (i % 3) * 290 + (r() - 0.5) * 50, y = 620 + Math.floor(i / 3) * 270 + (r() - 0.5) * 50, rot = (r() - 0.5) * 0.3, dir = i % 2 ? 1 : -1;
        pop(t, st('g1') - 0.2 + i * 0.14, x, y, () => at(x + dir * sweep * 1100, y - sweep * 260, 1, rot + dir * sweep * 2.5, () => { shadow('rgba(60,30,0,0.3)', 18, 10); rr(-112, -128, 224, 256, 16, '#FFFFFF'); shadow('transparent', 0); rr(-112, -128, 224, 56, [16, 16, 0, 0], ['#2F6FB5', '#C4473A', '#2E7D5B', '#6B4FA0'][i % 4]); text(n, 0, -90, 29, '#FFFFFF'); qr(-84, -58, 168, { pad: 0 }); }));
      });
    }
    pop(t, wt('g2', 'meluncurkan') + 0.45, 540, 840, () => { shadow('rgba(60,30,0,0.35)', 40, 22); rr(250, 480, 580, 720, 36, '#FFFFFF'); shadow('transparent', 0); anton('QRIS', 540, 620, 130, '#C4473A'); qr(315, 660, 450, { pad: 0 }); text('Satu standar nasional', 540, 1165, 34, ink); });
    pop(t, launch, 880, 500, () => at(890, 505, 1, 0.14, () => { circle(0, 0, 118, ink); anton('2019', 0, 24, 68, '#F5B833'); }));
    ['BANK', 'DOMPET DIGITAL', 'BI + ASPI'].forEach((s, i) => { const x = [190, 540, 880][i]; pop(t, i === 2 ? wt('g2', 'Indonesia') : wt('g3', i ? 'dompet' : 'bank'), x, 1290, () => { rr(x - 155, 1250, 310, 84, 42, ink); text(s, x, 1303, 31, '#FFFFFF', { w: 800 }); }); });
  });
  if (t > st('g4') - 0.2) alpha(inn(t, st('g4') - 0.2), () => {
    text('per November 2026', 540, 370, 44, ink, { w: 800 });
    const num = (t0, v) => Math.round(v * out3((t - t0) / 1.0));
    rise(t, wt('g4', '73') - 0.4, () => { shadow('rgba(60,30,0,0.25)', 30, 14); rr(80, 440, 920, 400, 34, '#FFFFFF'); shadow('transparent', 0); anton(`${num(wt('g4', '73') - 0.3, 73)} JUTA`, 540, 690, 220, '#C4473A'); text('pengguna', 540, 790, 52, ink, { w: 800 }); });
    rise(t, wt('g5', '53') - 0.4, () => { rr(80, 890, 920, 400, 34, ink); anton(`${num(wt('g5', '53') - 0.3, 53)} JUTA`, 540, 1140, 220, '#F5B833'); text('pedagang (merchant)', 540, 1240, 52, '#FFFFFF', { w: 800 }); });
  });
}

// ------------------------------------------------------------------ 8. evidence board
function s8(t) {
  fill('#8A603C', '#6E4A2E');
  const r = seeded(33); for (let i = 0; i < 900; i++) circle(r() * 1080, 200 + r() * 1250, 1.5 + r() * 4, r() < 0.5 ? 'rgba(60,35,15,0.35)' : 'rgba(225,185,130,0.22)');
  rr(18, 200, 1044, 14, 6, '#4A2F1C'); rr(18, 1366, 1044, 14, 6, '#4A2F1C');
  const note = (x, y, w, h, rot, col, fn) => at(x, y, 1, rot, () => { shadow('rgba(0,0,0,0.35)', 20, 10); rr(-w / 2, -h / 2, w, h, 6, col); shadow('transparent', 0); fn(); circle(0, -h / 2 + 22, 15, '#C4473A'); circle(-4, -h / 2 + 18, 5, '#F19A8C'); });
  pop(t, st('h1') - 0.3, 540, 320, () => note(540, 320, 640, 150, -0.02, '#FBF8EF', () => anton('MODUS STIKER', 0, 45, 86, C.ink)));
  const box = (withFake) => { rr(-150, -60, 300, 210, 16, '#3E7A5A'); rr(-150, -96, 300, 50, 12, '#56946F'); rr(-60, -80, 120, 14, 6, C.ink); anton('KOTAK AMAL', 0, 128, 38, '#FBF8EF'); rr(-64, -34, 128, 128, 8, '#FFFFFF'); qr(-58, -28, 116, { pad: 0 });
    if (withFake) { const k = expo((t - wt('h2', 'menempel')) / 0.7); at(lerp(230, 6, k), lerp(-200, 24, k), 1 + (1 - k) * 0.5, lerp(0.7, 0.12, k), () => { shadow('rgba(0,0,0,0.4)', 14, 8); rr(-72, -72, 144, 144, 8, '#FFF3DC', C.red, 5); shadow('transparent', 0); qr(-56, -56, 112, { pad: 0, paper: '#FFF3DC', ink: '#5A1A14' }); }); } };
  alpha(fade(t, st('h4') - 0.2), () => {
    // opening clue: a sticker under a magnifying glass, before the case notes are pinned
    alpha(fade(t, st('h2') - 0.25), () => pop(t, st('h1'), 540, 830, () => note(540, 830, 560, 640, 0.03, '#FBF8EF', () => {
      qr(-200, -235, 400, { pad: 0 });
      const mx = Math.sin((t - st('h1')) * 1.9) * 130, my = Math.cos((t - st('h1')) * 1.4) * 90;
      circle(mx, my, 118, 'rgba(190,225,255,0.28)', C.ink, 22); trace([[mx + 86, my + 86], [mx + 190, my + 190]], 1, C.ink, 36);
      hand('asli atau tempelan?', 0, 265, 62, C.red);
    })));
    pop(t, st('h2') - 0.2, 330, 680, () => note(330, 690, 460, 500, -0.045, '#FFFFFF', () => { at(0, -20, 1.05, 0, () => box(t > wt('h2', 'menempel') - 0.05)); hand('Jakarta, April 2023', 0, 220, 52, C.ink); }));
    pop(t, wt('h2', 'masjid'), 800, 560, () => note(800, 560, 400, 210, 0.05, '#FFE27A', () => { hand('kotak amal masjid', 0, 0, 56, C.ink); hand('ditempeli stiker', 0, 60, 56, C.ink); }));
    pop(t, wt('h2', 'miliknya'), 800, 830, () => note(800, 840, 400, 210, -0.05, '#FBF8EF', () => { hand('uang masuk ke', 0, -5, 54, C.ink); hand('rekening penipu!', 0, 62, 60, C.red); }));
    trace([[330, 462], [800, 478], [800, 757]], clamp((t - wt('h2', 'miliknya')) / 1), '#C4473A', 5);
    pop(t, wt('h3', 'dibobol'), 320, 1150, () => note(320, 1150, 470, 190, 0.035, '#CFEBD8', () => { check(-175, 12, 60, '#2E7D5B', (t - wt('h3', 'dibobol')) * 3); hand('sistem TIDAK', 40, -2, 58, C.ink); hand('dibobol', 40, 60, 58, C.ink); }));
    pop(t, wt('h3', 'stikernya'), 795, 1150, () => note(795, 1160, 420, 190, -0.04, '#F6C3B8', () => { hand('yang diganti:', 0, -2, 56, C.ink); hand('stikernya', 0, 60, 66, C.red); }));
  });
  if (t > st('h4') - 0.2) alpha(inn(t, st('h4') - 0.2), () => {
    note(310, 870, 430, 820, -0.025, '#FBF8EF', () => {
      hand('PEMBELI', 0, -320, 70, C.ink);
      phone(0, 50, 300, 560, (w) => { text('Bayar ke:', w / 2, 140, 28, '#97A0AE'); const hl = t > wt('h4', 'nama') - 0.1; if (hl) rr(14, 170, w - 28, 120, 14, '#FFE29A'); text('NAMA', w / 2, 222, 34, hl ? C.ink : C.cream, { w: 800 }); text('PENERIMA', w / 2, 268, 34, hl ? C.ink : C.cream, { w: 800 }); text('cocok dengan toko?', w / 2, 340, 24, C.cream); rr(30, 390, w - 60, 70, 35, C.amb); text('BAYAR', w / 2, 436, 30, C.ink, { w: 800 }); });
    });
    pop(t, wt('h4', 'nama'), 310, 1300, () => tag('CEK DULU!', 310, 1310, { solid: true, color: C.red, size: 38 }));
    pop(t, st('h5') - 0.1, 790, 870, () => note(790, 870, 430, 820, 0.03, '#FBF8EF', () => {
      hand('PENJUAL', 0, -320, 70, C.ink);
      rr(-150, -270, 300, 260, 14, '#D7DBE2'); rr(-120, -235, 240, 26, 8, '#AEB4BF'); rr(-90, -185, 180, 90, 12, '#C0C6D0'); hand('tangkapan layar', 0, -30, 40, '#5A6070'); if (t > wt('h5', 'jangan') - 0.1) cross(0, -140, 80, C.red, (t - wt('h5', 'jangan') + 0.1) * 2.5);
      rr(-175, 60, 350, 150, 24, '#1B2230'); circle(-120, 135, 32, '#2E7D5B'); check(-120, 137, 32, '#FFFFFF'); text('Dana masuk', 30, 125, 32, C.cream, { w: 800 }); text('notifikasi resmi', 30, 170, 25, C.mute, { w: 600 }); hand('yang ini', 0, 290, 60, '#2E7D5B'); arrow([[0, 340 - 90], [0, 230]], 1, '#2E7D5B', 7);
    }));
  });
}

// ------------------------------------------------------------------ 9. passport and map
function s9(t) {
  fill('#122A3A', '#0B1B27');
  anton('KE LUAR NEGERI', 540, 370, 112, '#FFF3DC');
  let P;
  rise(t, st('i1') - 0.4, () => { P = flatMap(40, 420, 1000, 880, 116, 15, 66); E.g.fillStyle = 'rgba(8,20,32,0.18)'; E.g.beginPath(); E.g.roundRect(40, 420, 1000, 880, 24); E.g.fill(); });
  if (!P) return;
  const home = P(110, -6.5);
  const dest = [['THAILAND', 'thailand', 100.5, 14, -70, -40], ['MALAYSIA', 'malaysia', 101.7, 3.1, -105, 8], ['SINGAPURA', 'singapura', 104.5, 1.2, 135, 8], ['JEPANG', 'jepang', 139.5, 35.7, -30, -52], ['KOREA SELATAN', 'korea', 127.5, 36.5, -60, -52], ['TIONGKOK', 'tiongkok', 110, 31, -70, -50]];
  dest.forEach(([n, w, lo, la, dx, dy]) => {
    const t0 = wt('i2', w), p = P(lo, la), k = clamp((t - t0 + 0.35) / 0.6);
    if (k <= 0) return;
    const mid = [(home[0] + p[0]) / 2 + (p[1] - home[1]) * 0.16, (home[1] + p[1]) / 2 - (p[0] - home[0]) * 0.16];
    const arc = Array.from({ length: 30 }, (_, i) => { const u = i / 29; return [0, 1].map((a) => (1 - u) * (1 - u) * home[a] + 2 * u * (1 - u) * mid[a] + u * u * p[a]); });
    trace(arc, k, '#FFD27A', 5, [14, 10]);
    pop(t, t0, p[0], p[1], () => { circle(p[0], p[1], 15, '#C4473A', '#FFFFFF', 5); const x = p[0] + dx, y = p[1] + dy, w2 = tw(n, 27, 800) + 30; rr(x - w2 / 2, y - 28, w2, 46, 8, '#FFF3DC'); text(n, x, y + 5, 27, '#122A3A', { w: 800 }); });
  });
  pop(t, st('i1'), home[0], home[1], () => { circle(home[0], home[1], 24, C.amb, '#FFFFFF', 7); tag('INDONESIA', home[0], home[1] + 62, { solid: true, size: 30 }); });
  pop(t, wt('i3', 'kursnya'), 790, 1150, () => { shadow('rgba(0,0,0,0.4)', 24, 10); rr(600, 1040, 420, 230, 22, '#FFF3DC'); shadow('transparent', 0); text('kurs otomatis', 810, 1095, 32, C.ink, { w: 800 }); anton('Rp', 690, 1210, 92, '#C4473A'); arrow([[765, 1178], [855, 1178]], clamp((t - wt('i3', 'kursnya') - 0.2) * 2), C.ink, 8); anton(['RM', 'S$', '¥'][Math.floor(Math.max(0, t - wt('i3', 'kursnya')) * 1.6) % 3], 940, 1210, 92, '#1F6F68'); });
  pop(t, wt('i4', 'mendukung'), 320, 1200, () => at(300, 1190, 1, -0.06, () => { shadow('rgba(0,0,0,0.4)', 24, 10); rr(-220, -110, 440, 220, 18, '#7A1F2B'); shadow('transparent', 0); circle(-130, 0, 54, null, C.gold, 6); trace([[-184, 0], [-76, 0]], 1, C.gold, 4); ctx((g) => { g.strokeStyle = C.gold; g.lineWidth = 4; g.beginPath(); g.ellipse(-130, 0, 24, 54, 0, 0, TAU); g.stroke(); }); text('CEK APLIKASI', 60, -14, 34, C.gold, { w: 800 }); text('sebelum berangkat', 60, 36, 26, '#FFF3DC', { w: 600 }); }));
}

// ------------------------------------------------------------------ 10. notebook recap
function s10(t) {
  fill('#F7F3E8', '#ECE6D6');
  for (let y = 300; y < 1400; y += 74) trace([[0, y], [1080, y]], 1, '#C5D3E3', 3);
  trace([[132, 200], [132, 1420]], 1, '#E39A92', 4);
  for (let y = 320; y < 1340; y += 150) circle(60, y, 22, '#CFC8B6');
  const ink = '#1E2B4A';
  hand('Intinya...', 170, 355, 118, ink, 'left');
  alpha(fade(t, st('j3') - 0.2), () => {
    qr(380, 430, 320, { paper: '#FFFFFF' }); trace([[360, 410], [720, 410], [720, 770], [360, 770], [360, 410]], clamp(t - st('j1') + 0.5), ink, 5);
    pop(t, wt('j1', 'alamat'), 850, 590, () => { hand('alamat', 880, 570, 70, '#C4473A'); hand('tujuan!', 880, 650, 70, '#C4473A'); arrow([[830, 680], [745, 720]], 1, '#C4473A', 7); });
    [['kode = alamat tujuan uang', wt('j1', 'alamat')], ['uang lewat sistem pembayaran', wt('j2', 'sistem')], ['selalu cek nama penerima', wt('j2', 'belakang')]].forEach(([s, t0], i) => {
      const y = 890 + i * 148;
      rise(t, t0 - 0.2, () => { rr(170, y - 46, 58, 58, 8, null, ink, 5); check(199, y - 20, 52, '#2E7D5B', clamp((t - t0 - 0.2) * 3)); hand(s, 260, y, 60, ink, 'left'); });
    });
  });
  if (t > st('j3') - 0.2) alpha(inn(t, st('j3') - 0.2), () => {
    hand('Paling sering bayar apa?', 600, 500, 74, '#C4473A');
    [['makan', '#FFE27A', 330, 670], ['jajan', '#BFE3F5', 750, 690], ['bensin', '#F6C3B8', 310, 920], ['parkir', '#CFEBD8', 740, 940]].forEach(([s, c, x, y], i) => pop(t, st('j3') + 0.2 + i * 0.25, x, y, () => at(x, y, 1, (i % 2 ? 1 : -1) * 0.05, () => { shadow('rgba(30,30,30,0.2)', 16, 8); rr(-150, -100, 300, 200, 6, c); shadow('transparent', 0); hand(s, 0, 28, 82, ink); })));
    pop(t, wt('j3', 'komentar'), 540, 1120, () => { hand('tulis di komentar!', 560, 1135, 66, ink); });
    pop(t, st('j4'), 540, 1270, () => { shadow('rgba(0,0,0,0.25)', 20, 10); rr(280, 1210, 560, 116, 20, '#C4473A'); shadow('transparent', 0); anton('SUBSCRIBE', 560, 1292, 68, '#FFFFFF'); });
  });
}

// ------------------------------------------------------------------ recorded sound effects, chosen per setting
const events = [
  ['shutter', wt('a2', 'bip')], ['coin', wt('a2', 'bip') + 0.35], ['popin', st('a3') + 0.2], ['pop', st('a4') + 0.4],
  ['paper', st('b1') - 0.2, 0.8], ['tick', wt('b1', '1994')], ['click', wt('b3', 'arah')], ['pop', st('b4') + 0.3], ['flip', wt('b4', 'dimensi')], ['thump', wt('b5', 'quick') - 0.1],
  ['pop', wt('c1', 'tiga')], ['pop', wt('c1', 'tiga') + 0.3], ['pop', wt('c1', 'tiga') + 0.6], ['popin', wt('c2', 'penanda')], ['tick', wt('c3', 'satu')], ['tick', wt('c3', 'nol')], ['click', wt('c4', 'pengatur')], ['click', wt('c4', 'format')], ['glass', wt('c5', 'samping')],
  ['drop', wt('d1', 'noda')], ['card1', st('d2')], ['card2', st('d3') - 0.1], ['bell', wt('d4', 'belum'), 0.8], ['cloth', wt('d5', 'sudut') - 0.1], ['thump', wt('d5', 'kesulitan'), 0.7],
  ['paper', st('e1') - 0.3], ...['toko', 'kota', 'identitas'].map((w) => ['tick', wt('e2', w)]), ...['negara', 'uang', 'pemeriksa'].map((w) => ['tick', wt('e3', w)]), ['tick', wt('e4', 'nominal')], ['pop', wt('e4', 'dinamis')], ['popin', wt('e5', 'statis')],
  ['click', wt('f1', 'PIN')], ['popin', wt('f2', 'bank')], ['popin', wt('f3', 'switching')], ['popin', wt('f4', 'penyedia')], ['popin', wt('f5', 'penjual')], ['bell', wt('f5', 'bukti')],
  ['card1', st('g1') - 0.2], ['card2', st('g1') + 0.3], ['cloth', wt('g2', 'meluncurkan')], ['thump', wt('g2', 'meluncurkan') + 0.45], ['pop', wt('g3', 'bank')], ['pop', wt('g3', 'dompet')], ['coin', wt('g4', '73') - 0.3], ['coin', wt('g5', '53') - 0.3],
  ['thump', st('h1') - 0.3], ['card1', st('h2') - 0.2], ['paper', wt('h2', 'menempel'), 0.8], ['card2', wt('h2', 'masjid')], ['card1', wt('h2', 'miliknya')], ['pop', wt('h3', 'dibobol')], ['pop', wt('h3', 'stikernya')], ['glass', wt('h4', 'nama')], ['click', wt('h5', 'jangan')],
  ...['thailand', 'malaysia', 'singapura', 'jepang', 'korea', 'tiongkok'].map((w) => ['pop', wt('i2', w)]), ['coin', wt('i3', 'kursnya')], ['flip', wt('i4', 'mendukung')],
  ['flip', st('j1') - 0.4], ['click', wt('j1', 'alamat')], ['click', wt('j2', 'sistem')], ['click', wt('j2', 'belakang')], ['card1', st('j3') + 0.2], ['card2', st('j3') + 0.7], ['popin', wt('j3', 'komentar')], ['bell', st('j4')],
];

const themes = [{}, { cut: 'wipe' }, { light: true, cut: 'iris' }, { cut: 'up' }, { cut: 'down' }, { light: true, cut: 'push' }, { light: true, cut: 'zoom' }, { cut: 'iris' }, { cut: 'wipe' }, { light: true, cut: 'up' }];
await E.run({ K, scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], label: 'QRIS · PEMBAYARAN', events, themes });
