// "Bagaimana Headphone Bisa Membuat Suara Bising Hilang?" - one visual world per chapter.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { GlobalFonts } from '@napi-rs/canvas';
import * as E from '../../motion/editorial.mjs';

const { C, TAU, ROOT, lerp, clamp, inOut, expo, out3, back, inn, fade, alpha, rise, pop, rr, circle, poly, text, tag, check, cross, trace, arrow, packets, seeded, lin, shadow } = E;
for (const [fam, pkg, w] of [['A', 'anton', 400], ['C', 'caveat', 700]]) {
  if (!GlobalFonts.registerFromPath(path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`), fam + w)) throw new Error('font ' + pkg);
}
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, en, wt } = K;
const anton = (s, x, y, size, color, al = 'center') => text(s, x, y, size, color, { f: 'A', w: 400, al, ls: 2 });
const hand = (s, x, y, size, color, al = 'center') => text(s, x, y, size, color, { f: 'C', w: 700, al });
const fill = (top, bottom = top) => { E.g.fillStyle = lin(0, 0, 0, 1920, [top, bottom]); E.g.fillRect(-300, -200, 1680, 2320); };
const ctx = (fn) => { E.g.save(); fn(E.g); E.g.restore(); };
const move = (x, y, s, r, fn) => ctx((g) => { g.translate(x, y); g.rotate(r); g.scale(s, s); fn(g); });
const window_ = (t, a, b) => inn(t, a) * fade(t, b);
const card = (x, y, w, h, col = '#FFF6E6', r = 24) => { shadow('rgba(0,0,0,0.3)', 26, 12); rr(x, y, w, h, r, col); shadow('transparent', 0); };
/** A travelling sine wave from x0 to x1. */
function wave(x0, x1, y, amp, len, phase, col, lw = 10, k = 1) {
  if (k <= 0) return;
  const pts = []; for (let x = x0; x <= x1; x += 6) pts.push([x, y + Math.sin(((x - x0) / len) * TAU - phase) * amp]);
  trace(pts, k, col, lw);
}
function headphones(x, y, s, col = '#23262F', pad = '#3B404D') {
  move(x, y, s, 0, (g) => {
    g.strokeStyle = col; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 160, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
    for (const d of [-1, 1]) { rr(d * 158 - 46, -34, 92, 160, 40, col); rr(d * 112 - 22, -18, 44, 128, 22, pad); }
  });
}

// ------------------------------------------------------------------ 1. an airplane cabin
function s1(t) {
  fill('#C9BFAE', '#8E8474');
  const quiet = inOut((t - wt('a2', 'tombol')) / 1.0), shake = (1 - quiet) * Math.sin(t * 47) * 3;
  for (let i = 0; i < 5; i++) trace([[0, 500 + i * 190], [1080, 500 + i * 190]], 1, 'rgba(255,255,255,0.18)', 3);
  // oval window with sky, clouds and the engine
  ctx((g) => {
    rr(70, 450, 420, 590, 200, '#EDE7DA'); g.beginPath(); g.roundRect(105, 485, 350, 520, 170); g.clip();
    g.fillStyle = lin(0, 485, 0, 1005, ['#5A93C9', '#C4DDF0']); g.fillRect(105, 485, 350, 520);
    for (let i = 0; i < 5; i++) { const x = 560 - ((t * (60 + i * 25) + i * 173) % 640), y = 620 + i * 85; for (let j = 0; j < 4; j++) circle(x + j * 38, y + (j % 2) * 10, 34 - j * 3, 'rgba(255,255,255,0.85)'); }
    poly([[105, 760], [455, 880], [455, 960], [105, 850]], '#AEB6C2'); rr(200, 850 + shake, 160, 86, 43, '#6D7583'); circle(212, 893 + shake, 36, '#2B303A'); move(212, 893 + shake, 1, t * 14, () => { for (let i = 0; i < 3; i++) trace([[0, 0], [Math.cos((i / 3) * TAU) * 32, Math.sin((i / 3) * TAU) * 32]], 1, '#9AA3B2', 8); });
  });
  // passenger in a seat, wearing headphones
  rr(560, 780, 430, 640, 90, '#2F4A6D'); rr(600, 820, 350, 130, 50, '#3D5C85');
  circle(775 + shake * 0.4, 800, 128, '#D69B72'); ctx((g) => { g.beginPath(); g.arc(775, 790, 132, Math.PI, TAU); g.fillStyle = '#2B2019'; g.fill(); });
  rr(655, 905, 240, 320, 90, '#C8553D'); headphones(775 + shake * 0.4, 800, 0.93);
  if (quiet > 0.5) { trace([[715, 815], [735, 830], [757, 815]], 1, '#2B2019', 7); trace([[793, 815], [813, 830], [835, 815]], 1, '#2B2019', 7); } else { circle(735, 815, 11, '#2B2019'); circle(815, 815, 11, '#2B2019'); }
  trace([[750, 866], [800, 866]], 1, '#7A3E2A', 7);
  // noise rings closing in, then gone
  alpha(1 - quiet, () => { for (let i = 0; i < 4; i++) { const r = 190 + ((i * 70 + t * 110) % 280), pts = []; for (let k = 0; k <= 40; k++) { const a = Math.PI * 0.72 + (k / 40) * Math.PI * 0.95, q = r + (k % 2 ? 16 : -16); pts.push([775 + Math.cos(a) * q, 800 + Math.sin(a) * q]); } alpha(1 - (r - 190) / 300, () => trace(pts, 1, '#B03A2E', 7)); } anton('NGUUUNG...', 330 + shake * 2, 1150, 70, '#8E2E25'); });
  alpha(quiet, () => { circle(775, 800, 230 + Math.sin(t * 1.5) * 8, null, 'rgba(255,255,255,0.75)', 6); anton('...SUNYI', 300, 1150, 80, '#1F4E6B'); });
  pop(t, st('a2'), 920, 620, () => { circle(920, 620, 74, '#FFF6E6'); const on = t > wt('a2', 'tombol'); circle(920, 620 + (on && t < wt('a2', 'tombol') + 0.2 ? 6 : 0), 50, on ? '#2E7D5B' : '#9AA0AB'); text(on ? 'ON' : 'OFF', 920, 634, 34, '#FFFFFF', { w: 800 }); });
  rise(t, 0.05, () => anton(quiet < 0.5 ? 'BISING SEKALI' : 'TIBA-TIBA SUNYI', 540, 380, 108, '#2B241B'));
  pop(t, wt('a3', 'mesin'), 290, 1270, () => { card(70, 1215, 440, 110); circle(106, 1270, 18, '#C8553D'); text('mesin tetap menyala', 316, 1282, 31, C.ink, { w: 800 }); });
  pop(t, st('a4') + 0.3, 760, 1270, () => { card(550, 1215, 470, 110, '#FFD36B'); text('bisingnya ke mana?', 785, 1283, 40, C.ink, { w: 800 }); });
}

// ------------------------------------------------------------------ 2. air molecules under a microscope
function s2(t) {
  fill('#0F5C63', '#093A45');
  anton('APA ITU SUARA?', 540, 380, 112, '#F4FBF7');
  const sound = clamp((t - st('b2') + 0.3) / 1.0), amp = 34 * sound, lam = 270, sp = 2.1;
  const phaseAt = (x) => (x / lam) * TAU - t * TAU * sp * 0.55;
  // loudspeaker source
  const push = Math.sin(-t * TAU * sp * 0.55) * 14 * sound;
  rr(40, 700, 70, 260, 14, '#E9C46A'); poly([[110, 760], [170 + push, 690], [170 + push, 970], [110, 900]], '#F4A261');
  const r = seeded(4);
  for (let row = 0; row < 13; row++) for (let col = 0; col < 29; col++) {
    const bx = 205 + col * 24 + (r() - 0.5) * 10, y = 600 + row * 38 + (r() - 0.5) * 16;
    const x = bx + Math.sin(phaseAt(bx)) * amp;
    const dense = -Math.cos(phaseAt(bx)) * sound;
    circle(x, y, 6.5, dense > 0.35 ? '#FFD36B' : '#9ED8D0');
  }
  // ear
  move(990, 830, 1, 0, () => { circle(0, 0, 120, '#D69B72'); circle(4, 6, 80, '#B97B55'); circle(14, 18, 44, '#8E5A3C'); });
  alpha(window_(t, wt('b2', 'getaran'), st('b3') - 0.1), () => { card(250, 1150, 580, 120); text('getaran tekanan di udara', 540, 1224, 42, C.ink, { w: 800 }); });
  alpha(window_(t, st('b3'), st('b4') - 0.1), () => { pop(t, wt('b3', 'berdesakan'), 330, 1190, () => { rr(170, 1140, 320, 100, 50, '#FFD36B'); text('berdesakan', 330, 1204, 40, C.ink, { w: 800 }); }); pop(t, wt('b3', 'merenggang'), 750, 1190, () => { rr(590, 1140, 320, 100, 50, '#9ED8D0'); text('merenggang', 750, 1204, 40, C.ink, { w: 800 }); }); });
  alpha(inn(t, st('b4')), () => {
    const v = Math.sin(t * 34) * 7;
    pop(t, wt('b4', 'gendang'), 900, 560, () => { card(690, 500, 340, 150); trace([[760 + v, 525], [745 - v, 575], [760 + v, 625]], 1, '#C8553D', 10); text('gendang', 905, 565, 32, C.ink, { w: 800 }); text('telinga', 905, 605, 32, C.ink, { w: 800 }); });
    pop(t, wt('b4', 'otak'), 540, 1210, () => { card(300, 1140, 480, 140, '#F4A261'); anton('OTAK: "BUNYI!"', 540, 1235, 66, C.ink); });
    arrow([[990, 960], [900, 1100], [800, 1190]], clamp((t - wt('b4', 'otak') + 0.4) * 2), '#F4FBF7', 8);
  });
}

// ------------------------------------------------------------------ 3. graph paper: wave against anti-wave
function s3(t) {
  fill('#FBF9F2', '#EFEBDD');
  for (let x = 0; x <= 1080; x += 54) trace([[x, 220], [x, 1400]], 1, x % 270 ? '#DCE6F0' : '#B9CDE2', 2);
  for (let y = 220; y <= 1400; y += 54) trace([[0, y], [1080, y]], 1, (y - 220) % 270 ? '#DCE6F0' : '#B9CDE2', 2);
  anton('LAWAN GELOMBANG', 540, 370, 100, '#1B2A41');
  const ph = t * 3.2, x0 = 90, x1 = 990, L = 300, A = 105;
  const sum = inOut((t - st('c4')) / 1.2);
  const y1 = 620, y2 = 950, y3 = 1220;
  wave(x0, x1, y1, A, L, ph, '#2F6FB5', 13, clamp((t - st('c1') + 0.4) / 1.2));
  text('suara bising', x0, 480, 36, '#2F6FB5', { al: 'left', w: 800 });
  const k2 = clamp((t - wt('c2', 'kedua') + 0.3) / 1.2);
  wave(x0, x1, y2, A, L, ph + Math.PI, '#D1495B', 13, k2);
  alpha(k2 > 0 ? 1 : 0, () => text('gelombang tandingan', x0, 810, 36, '#D1495B', { al: 'left', w: 800 }));
  if (t > st('c3') - 0.1) alpha(fade(t, st('c4') - 0.1), () => {
    const px = 390, v = Math.sin(((px - x0) / L) * TAU - ph);
    trace([[px, y1 - 140], [px, y2 + 140]], 1, '#1B2A41', 4, [12, 10]);
    circle(px, y1 + v * A, 20, '#2F6FB5', '#FFFFFF', 6); circle(px, y2 - v * A, 20, '#D1495B', '#FFFFFF', 6);
    pop(t, wt('c3', 'naik'), 720, 785, () => tag('NAIK  vs  TURUN', 720, 790, { solid: true, color: '#FFD36B', size: 34 }));
  });
  if (sum > 0) {
    alpha(sum, () => { rr(60, 1080, 960, 280, 24, '#FFFFFF', '#2E7D5B', 6); text('jumlah keduanya', 100, 1135, 36, '#2E7D5B', { al: 'left', w: 800 }); });
    alpha(sum, () => wave(x0, x1, y3, A * (1 - sum) + 4, L, ph, '#2E7D5B', 14));
    pop(t, wt('c4', 'rata'), 760, 1300, () => { circle(930, 1300, 40, '#2E7D5B'); check(930, 1303, 40, '#FFFFFF', (t - wt('c4', 'rata') - 0.1) * 3); anton('HAMPIR RATA', 700, 1325, 56, '#2E7D5B'); });
  }
  pop(t, wt('c5', 'interferensi'), 540, 785, () => move(540, 785, 1, -0.05, () => { card(-450, -90, 900, 180, '#1B2A41'); anton('INTERFERENSI DESTRUKTIF', 0, 28, 72, '#FFD36B'); }));
}

// ------------------------------------------------------------------ 4. cutaway of one earcup
function s4(t) {
  fill('#1E2130', '#12141D');
  for (let i = 1; i < 9; i++) circle(560, 820, i * 110, null, 'rgba(255,255,255,0.045)', 3);
  anton('DI DALAM HEADPHONE', 540, 370, 94, '#F4F1EA');
  const lit = (a, b) => t >= a - 0.1 && t < b - 0.1;
  const on = (a) => inn(t, a, 0.4);
  // shell, pad, ear
  rise(t, st('d1') - 0.4, () => {
    rr(250, 480, 420, 700, 190, '#3A4054'); rr(290, 525, 340, 610, 160, '#262B3B');
    rr(600, 500, 110, 660, 55, '#8A6A55');
    move(860, 830, 1, 0, () => { circle(0, 0, 150, '#D69B72'); circle(-8, 6, 98, '#B97B55'); circle(-20, 18, 50, '#8E5A3C'); });
  });
  const mic = (x, y, hot) => { circle(x, y, 46, hot ? '#FFD36B' : '#C7CCD8'); rr(x - 13, y - 26, 26, 38, 13, '#1E2130'); trace([[x - 22, y + 2], [x - 14, y + 20], [x + 14, y + 20], [x + 22, y + 2]], 1, '#1E2130', 6); };
  alpha(on(st('d2')), () => { mic(250, 830, lit(st('d2'), st('d3'))); for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; alpha(1 - u, () => ctx((g) => { g.strokeStyle = '#E76F51'; g.lineWidth = 9; g.beginPath(); g.arc(250, 830, 190 - u * 130, Math.PI * 0.75, Math.PI * 1.25); g.stroke(); })); } });
  alpha(on(st('d3')), () => { const hot = lit(st('d3'), st('d4')); rr(350, 755, 150, 150, 18, hot ? '#FFD36B' : '#2E7D5B'); for (let i = 0; i < 5; i++) { trace([[365 + i * 30, 735], [365 + i * 30, 755]], 1, '#C7CCD8', 8); trace([[365 + i * 30, 905], [365 + i * 30, 925]], 1, '#C7CCD8', 8); } anton('CHIP', 425, 850, 50, hot ? C.ink : '#FFFFFF'); packets([[296, 830], [350, 830]], t, '#E76F51', 3, 1.4, 9); });
  alpha(on(st('d4')), () => { const hot = lit(st('d4'), st('d5')), b = Math.sin(t * 30) * (hot ? 5 : 2); poly([[540, 790], [590 + b, 740], [590 + b, 920], [540, 870]], hot ? '#FFD36B' : '#8E9BE0'); rr(515, 790, 30, 80, 8, '#C7CCD8'); packets([[500, 830], [515, 830]], t, '#FFD36B', 1, 1, 9); wave(600, 740, 830, 36, 70, t * 9, '#6DD5C0', 7); });
  alpha(on(st('d5')), () => { mic(655, 1010, t > wt('d5', 'memeriksa') - 0.2); arrow([[610, 1030], [470, 1020], [425, 930]], clamp((t - wt('d5', 'memeriksa') + 0.3) * 2), '#6DD5C0', 8); });
  const label = (a, b, x, y, str, col) => alpha(window_(t, a, b), () => { card(x - 390, y - 55, 780, 110, col); text(str, x, y + 14, 40, C.ink, { w: 800 }); });
  label(wt('d1', 'noisecancelling'), st('d2') - 0.1, 540, 1280, 'peredam bising aktif', '#FFD36B');
  label(st('d2'), st('d3') - 0.1, 540, 1280, '1 · mikrofon luar: mendengar', '#FFF6E6');
  label(st('d3'), st('d4') - 0.1, 540, 1280, '2 · chip: menghitung tandingan', '#FFF6E6');
  label(st('d4'), st('d5') - 0.1, 540, 1280, '3 · speaker: memutar + musik', '#FFF6E6');
  label(st('d5'), en('d5') + 2, 540, 1280, '4 · mikrofon dalam: memeriksa', '#FFF6E6');
}

// ------------------------------------------------------------------ 5. a race against the clock
function s5(t) {
  fill('#E4572E', '#A9361A');
  for (let i = -8; i < 20; i++) trace([[i * 140, 1420], [i * 140 + 700, 200]], 1, 'rgba(255,255,255,0.07)', 46);
  anton('BALAPAN WAKTU', 540, 380, 118, '#FFF6E6');
  // stopwatch
  alpha(fade(t, st('e3') - 0.2), () => {
    rr(505, 470, 70, 50, 12, '#2B1D18'); circle(540, 790, 290, '#FFF6E6', '#2B1D18', 24);
    for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; trace([[540 + Math.cos(a) * (i % 5 ? 252 : 232), 790 + Math.sin(a) * (i % 5 ? 252 : 232)], [540 + Math.cos(a) * 266, 790 + Math.sin(a) * 266]], 1, '#2B1D18', i % 5 ? 3 : 8); }
    const a = t * 5 - Math.PI / 2; trace([[540, 790], [540 + Math.cos(a) * 220, 790 + Math.sin(a) * 220]], 1, '#E4572E', 14); circle(540, 790, 24, '#2B1D18');
    pop(t, wt('e2', '343') - 0.2, 540, 1220, () => { card(130, 1120, 820, 220, '#2B1D18'); anton(`${Math.round(343 * out3((t - wt('e2', '343') + 0.2) / 0.9))} m/detik`, 540, 1262, 118, '#FFD36B'); text('kecepatan suara di udara', 540, 1315, 32, '#FFF6E6', { w: 700 }); });
  });
  alpha(window_(t, st('e3') - 0.1, st('e5') - 0.2), () => {
    card(60, 520, 960, 640);
    circle(170, 800, 56, '#2E7D5B'); text('mic', 170, 812, 32, '#FFFFFF', { w: 800 }); circle(900, 800, 90, '#D69B72'); circle(895, 806, 46, '#8E5A3C');
    trace([[170, 900], [900, 900]], clamp((t - st('e3')) * 2), C.ink, 7); for (const x of [170, 900]) trace([[x, 875], [x, 925]], 1, C.ink, 7);
    pop(t, wt('e3', 'sentimeter'), 540, 975, () => text('hanya beberapa sentimeter', 540, 985, 38, C.ink, { w: 800 }));
    const u = (t * 0.55) % 1; wave(230, 230 + 560 * u, 700, 26, 90, t * 8, '#E4572E', 8);
    text('suara', 230, 640, 32, '#E4572E', { al: 'left', w: 800 });
    pop(t, st('e4') + 0.3, 540, 1075, () => { rr(120, 1030, 840, 96, 48, '#2B1D18'); text('chip harus menang: sepersekian milidetik', 540, 1091, 36, '#FFD36B', { w: 800 }); });
  });
  alpha(inn(t, st('e5') - 0.1), () => {
    card(60, 500, 960, 830);
    const late = inOut((t - wt('e5', 'terlambat')) / 1.0), L = 280, ph = t * 3;
    text('bising', 110, 580, 34, '#2F6FB5', { al: 'left', w: 800 }); wave(110, 970, 660, 62, L, ph, '#2F6FB5', 10);
    text(late > 0.5 ? 'tandingan TERLAMBAT' : 'tandingan tepat waktu', 110, 790, 34, '#D1495B', { al: 'left', w: 800 }); wave(110, 970, 870, 62, L, ph + Math.PI + late * Math.PI, '#D1495B', 10);
    const A = Math.abs(2 * Math.sin((late * Math.PI) / 2)) * 62;
    text('hasil', 110, 1000, 34, C.ink, { al: 'left', w: 800 }); wave(110, 970, 1140, Math.max(4, A), L, ph + late * Math.PI * 0.5, late > 0.4 ? '#C8321F' : '#2E7D5B', 14);
    pop(t, wt('e5', 'keras'), 760, 1270, () => anton('MALAH LEBIH KERAS!', 540, 1310, 72, '#C8321F'));
  });
}

// ------------------------------------------------------------------ 6. a city at night: low against high
function s6(t) {
  fill('#141A3A', '#2B2350');
  const r = seeded(12);
  for (let i = 0; i < 9; i++) { const x = i * 125 - 10, h = 120 + r() * 260; rr(x, 700 - h, 112, h + 40, 6, '#232A52'); for (let j = 0; j < 14; j++) if (r() > 0.45) rr(x + 16 + (j % 3) * 32, 720 - h + Math.floor(j / 3) * 44, 16, 22, 3, '#F2C46D'); }
  circle(930, 330, 60, '#F4EBD0'); circle(905, 312, 52, '#17193C');
  anton('MUDAH vs SULIT', 70, 385, 100, '#FFF6E6', 'left');
  const row = (y, col, title, items, waveLen, ok, t0) => {
    card(50, y, 980, 300, col);
    text(title, 90, y + 56, 36, C.ink, { al: 'left', w: 800 });
    items.forEach(([name, at0, draw], i) => pop(t, at0, 200 + i * 290, y + 150, () => { draw(200 + i * 290, y + 140); text(name, 200 + i * 290, y + 225, 32, C.ink, { w: 800 }); }));
    wave(90, 990, y + 262, 18, waveLen, t * 4, ok ? '#2E7D5B' : '#C8321F', 7, clamp((t - t0) * 1.5));
    pop(t, t0 + 0.5, 950, y + 40, () => { circle(960, y + 42, 36, ok ? '#2E7D5B' : '#C8321F'); if (ok) check(960, y + 44, 36, '#FFFFFF'); else cross(960, y + 42, 14, '#FFFFFF'); });
  };
  const engine = (x, y) => { rr(x - 70, y - 30, 140, 66, 33, '#4A5570'); circle(x - 48, y + 3, 26, '#222838'); };
  const ac = (x, y) => { rr(x - 80, y - 34, 160, 62, 14, '#FFFFFF', C.ink, 5); for (let i = 0; i < 3; i++) trace([[x - 50 + i * 50, y + 36], [x - 62 + i * 50, y + 56]], 1, '#2F6FB5', 6); };
  const bus = (x, y) => { rr(x - 82, y - 42, 164, 80, 14, '#E4A62E'); for (let i = 0; i < 4; i++) rr(x - 70 + i * 36, y - 30, 28, 30, 5, '#BFE3F5'); circle(x - 46, y + 40, 16, C.ink); circle(x + 46, y + 40, 16, C.ink); };
  const chat = (x, y) => { rr(x - 70, y - 44, 100, 60, 20, '#2F6FB5'); rr(x - 20, y - 16, 100, 60, 20, '#D1495B'); };
  const baby = (x, y) => { circle(x, y, 46, '#E8B08A'); trace([[x - 24, y - 12], [x - 10, y - 4]], 1, C.ink, 5); trace([[x + 24, y - 12], [x + 10, y - 4]], 1, C.ink, 5); circle(x, y + 18, 15, '#7A2E2E'); };
  const horn = (x, y) => { poly([[x - 60, y - 14], [x - 20, y - 14], [x + 40, y - 44], [x + 40, y + 44], [x - 20, y + 14], [x - 60, y + 14]], '#8E3B46'); for (let i = 0; i < 2; i++) trace([[x + 56 + i * 18, y - 22], [x + 66 + i * 18, y], [x + 56 + i * 18, y + 22]], 1, C.ink, 6); };
  if (t > st('f2') - 0.3) alpha(inn(t, st('f2') - 0.3), () => row(720, '#DDF2E4', 'NADA RENDAH & TERATUR', [['mesin', wt('f2', 'mesin'), engine], ['pendingin', wt('f2', 'pendingin'), ac], ['bus', wt('f2', 'bus'), bus]], 300, true, st('f3')));
  if (t > st('f4') - 0.3) alpha(inn(t, st('f4') - 0.3), () => row(1050, '#F8DDD8', 'NADA TINGGI & BERUBAH-UBAH', [['obrolan', wt('f4', 'mengobrol'), chat], ['tangisan', wt('f4', 'tangisan'), baby], ['klakson', wt('f4', 'klakson'), horn]], 70, false, wt('f4', 'sulit')));
  pop(t, wt('f3', 'panjang'), 540, 560, () => tag('GELOMBANG PANJANG', 540, 560, { solid: true, color: '#9EE6B8', size: 36 }));
  pop(t, wt('f5', 'bantalan'), 540, 560, () => { card(230, 450, 620, 210); headphones(370, 560, 0.5, '#23262F', '#E4A62E'); text('bantalan rapat', 660, 545, 40, C.ink, { w: 800 }); text('menahan nada tinggi', 660, 600, 30, '#5A6070', { w: 600 }); });
}

// ------------------------------------------------------------------ 7. old newspaper timeline
function s7(t) {
  fill('#E9DBB8', '#CDB988');
  const r = seeded(77); for (let i = 0; i < 700; i++) circle(r() * 1080, 210 + r() * 1180, r() * 2.6, 'rgba(90,60,25,0.25)');
  const ink = '#2E2417';
  trace([[60, 265], [1020, 265]], 1, ink, 6); trace([[60, 425], [1020, 425]], 1, ink, 3);
  anton('ARSIP SUNYI', 540, 395, 128, ink);
  const items = [
    ['1936', 'Paul Lueg', 'paten: lawan suara dengan suara', wt('g2', '1936')],
    ['1950-an', 'Lawrence Fogel', 'peredam untuk kokpit pesawat', wt('g3', '1950-an')],
    ['1978', 'Amar Bose', 'kesal dengan bising penerbangan', wt('g4', '1978')],
    ['2000', 'Untuk penumpang', 'headphone dijual untuk umum', wt('g5', 'dijual')],
  ];
  const reached = items.filter((i) => t >= i[3] - 0.2).length;
  trace([[130, 515], [130, 1211]], Math.max(0, reached - 1) / 3, '#8E3B2E', 12);
  items.forEach(([year, name, sub, t0], i) => {
    const y = 515 + i * 232;
    if (t < t0 - 0.3) return;
    const k = expo((t - t0 + 0.3) / 0.7);
    circle(130, y, 24, '#8E3B2E', '#F7EFD9', 7);
    move(lerp(1400, 600, k), y + 30, 1, (i % 2 ? 1 : -1) * 0.018, () => {
      card(-400, -100, 800, 200, '#F7EFD9', 6);
      anton(year, -370, 18, year.length > 4 ? 66 : 90, '#8E3B2E', 'left');
      text(name, -85, -18, 42, ink, { al: 'left', w: 800 }); text(sub, -85, 40, 27, '#6B5A3E', { al: 'left', w: 600 });
      trace([[-370, 62], [-370 + 250, 62]], 1, 'rgba(46,36,23,0.35)', 4);
    });
  });
  if (t < st('g2') - 0.2) pop(t, st('g1'), 560, 860, () => { headphones(560, 850, 1.3, '#5A4630', '#8A7152'); hand('idenya sudah tua!', 560, 1120, 82, '#8E3B2E'); });
}

// ------------------------------------------------------------------ 8. side view of a head
function s8(t) {
  fill('#6C4A86', '#3E2A55');
  anton('RASA DI TELINGA', 540, 380, 108, '#FFF6E6');
  const clear = t > st('h4') - 0.2;
  // profile
  ctx((g) => {
    g.fillStyle = '#E7AE86'; g.beginPath(); g.moveTo(420, 1420); g.lineTo(430, 1180); g.bezierCurveTo(330, 1100, 250, 960, 270, 800); g.bezierCurveTo(290, 600, 440, 500, 600, 510); g.bezierCurveTo(770, 520, 860, 660, 850, 800); g.lineTo(915, 910); g.quadraticCurveTo(920, 945, 850, 945); g.lineTo(845, 1050); g.quadraticCurveTo(830, 1130, 700, 1120); g.lineTo(680, 1420); g.closePath(); g.fill();
    g.fillStyle = '#3A2418'; g.beginPath(); g.moveTo(272, 830); g.bezierCurveTo(250, 560, 440, 480, 610, 495); g.bezierCurveTo(760, 505, 860, 620, 852, 760); g.bezierCurveTo(720, 660, 560, 640, 480, 720); g.bezierCurveTo(430, 830, 420, 930, 360, 990); g.closePath(); g.fill();
  });
  circle(760, 800, 16, '#3A2418'); trace([[790, 1005], [840, 1000]], 1, '#8E4A36', 9);
  // headphone over the ear
  trace([[540, 820], [520, 600], [610, 488]], 1, '#1F222B', 34); rr(450, 750, 190, 240, 80, '#1F222B'); rr(485, 790, 120, 160, 55, clear ? '#6DD5C0' : '#FFD36B');
  alpha(window_(t, st('h1'), st('h3') - 0.1), () => {
    const sq = 18 + Math.sin(t * 5) * 14;
    for (let i = 0; i < 3; i++) { const y = 770 + i * 100; arrow([[170, y], [330 + sq, y]], 1, '#FF9C8A', 14); arrow([[960, y], [800 - sq, y]], 1, '#FF9C8A', 14); }
    pop(t, wt('h1', 'tertekan'), 540, 1230, () => { card(260, 1170, 560, 120); text('serasa tertekan', 540, 1246, 46, C.ink, { w: 800 }); });
    pop(t, wt('h2', 'naik'), 860, 560, () => { card(700, 500, 330, 130, '#BFE3F5'); text('mirip saat', 865, 555, 32, C.ink, { w: 800 }); text('pesawat naik', 865, 600, 32, C.ink, { w: 800 }); });
  });
  alpha(window_(t, st('h3'), st('h4') - 0.1), () => {
    card(90, 1130, 900, 200); text('tingkat peredaman', 540, 1192, 36, C.ink, { w: 800 });
    const v = lerp(0.95, 0.35, inOut((t - wt('h3', 'turunkan')) / 1.0));
    rr(170, 1245, 740, 26, 13, '#D9D3C4'); rr(170, 1245, 740 * v, 26, 13, '#6C4A86'); circle(170 + 740 * v, 1258, 36, '#FFD36B', C.ink, 6);
    pop(t, wt('h3', 'istirahat'), 860, 560, () => { card(700, 500, 330, 130, '#DDF2E4'); text('istirahatkan', 865, 555, 32, C.ink, { w: 800 }); text('telingamu', 865, 600, 32, C.ink, { w: 800 }); });
  });
  if (clear) alpha(inn(t, st('h4') - 0.2), () => {
    wave(30, 450, 870, 46, 110, -t * 0 + t * 9, '#6DD5C0', 12); arrow([[360, 1000], [480, 940]], 1, '#6DD5C0', 10);
    pop(t, wt('h4', 'transparan'), 540, 1240, () => { card(230, 1165, 620, 150, '#6DD5C0'); anton('MODE TRANSPARAN', 540, 1265, 68, C.ink); });
  });
}

// ------------------------------------------------------------------ 9. sound level meter and the street
function s9(t) {
  fill('#E4F4EC', '#C9E6DA');
  const ink = '#123B36';
  anton('PAKAI DENGAN AMAN', 540, 375, 96, ink);
  alpha(fade(t, st('i4') - 0.2), () => {
    card(60, 440, 960, 620, '#FFFFFF');
    const cx = 540, cy = 900, R = 340, ang = (db) => Math.PI + ((db - 40) / 70) * Math.PI;
    for (const [a, b, col] of [[40, 80, '#2E9E6B'], [80, 90, '#E4A62E'], [90, 110, '#D1493B']]) ctx((g) => { g.strokeStyle = col; g.lineWidth = 70; g.beginPath(); g.arc(cx, cy, R, ang(a), ang(b)); g.stroke(); });
    for (const d of [40, 60, 80, 100]) { const a = ang(d); text(String(d), cx + Math.cos(a) * (R - 78), cy + Math.sin(a) * (R - 78) + 12, 34, ink, { w: 800 }); }
    let db = lerp(72, 62, inOut((t - wt('i1', 'volume')) / 1.0)); db = lerp(db, 80, inOut((t - wt('i2', '80') + 0.3) / 0.8)); db = lerp(db, 102, inOut((t - wt('i3', 'keras') + 0.2) / 0.7));
    const a = ang(db + Math.sin(t * 13) * 0.8); trace([[cx, cy], [cx + Math.cos(a) * 270, cy + Math.sin(a) * 270]], 1, ink, 16); circle(cx, cy, 34, ink);
    text('desibel (dB)', cx, 980, 34, '#4C6B64', { w: 700 });
    alpha(window_(t, st('i1'), st('i2') - 0.1), () => pop(t, wt('i1', 'volume'), 540, 1210, () => { card(180, 1140, 720, 140, ink); text('tenang = volume bisa kecil', 540, 1225, 42, '#FFFFFF', { w: 800 }); }));
    alpha(window_(t, st('i2'), st('i3') - 0.1), () => { pop(t, wt('i2', '80'), 320, 1220, () => { card(90, 1110, 440, 230, '#2E9E6B'); anton('80 dB', 310, 1245, 110, '#FFFFFF'); text('maksimal (dewasa)', 310, 1300, 30, '#FFFFFF', { w: 700 }); }); pop(t, wt('i2', '40'), 780, 1220, () => { card(550, 1110, 440, 230, ink); anton('40 JAM', 770, 1245, 110, '#FFD36B'); text('per minggu · WHO', 770, 1300, 30, '#FFFFFF', { w: 700 }); }); });
    alpha(window_(t, st('i3'), st('i4')), () => pop(t, wt('i3', 'berbahaya'), 540, 1220, () => { card(180, 1140, 720, 150, '#D1493B'); anton('TERLALU KERAS = BAHAYA', 540, 1240, 60, '#FFFFFF'); }));
  });
  if (t > st('i4') - 0.2) alpha(inn(t, st('i4') - 0.2), () => {
    rr(40, 460, 1000, 880, 30, '#4A5058');
    for (let i = 0; i < 7; i++) rr(100 + i * 135, 800, 76, 300, 8, '#F4F1EA');
    const car = lerp(1250, 700, out3((t - st('i4')) / 2.5));
    move(car, 620, 1, 0, () => { rr(-190, -60, 380, 130, 40, '#D1493B'); rr(-110, -120, 200, 80, 30, '#D1493B'); rr(-90, -105, 160, 55, 16, '#BFE3F5'); circle(-110, 75, 40, '#16181D'); circle(110, 75, 40, '#16181D'); });
    for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; alpha(1 - u, () => trace([[car - 230 - u * 120, 560], [car - 260 - u * 120, 620], [car - 230 - u * 120, 680]], 1, '#FFD36B', 12)); }
    const wx = lerp(130, 420, clamp((t - st('i4')) / 3)), step = Math.sin(t * 7) * 30;
    circle(wx, 880, 52, '#E7AE86'); rr(wx - 40, 935, 80, 160, 30, '#2F6FB5'); trace([[wx - 10, 1090], [wx - 10 - step, 1200]], 1, '#16181D', 30); trace([[wx + 10, 1090], [wx + 10 + step, 1200]], 1, '#16181D', 30); headphones(wx, 880, 0.38, '#16181D', '#6DD5C0');
    pop(t, wt('i4', 'kendaraan'), 540, 1260, () => { card(170, 1210, 740, 100, '#FFD36B'); text('di jalan, telinga tetap waspada', 540, 1273, 38, C.ink, { w: 800 }); });
  });
}

// ------------------------------------------------------------------ 10. chalkboard recap
function s10(t) {
  fill('#24433A', '#18302A');
  const r = seeded(9); for (let i = 0; i < 500; i++) circle(r() * 1080, 220 + r() * 1180, r() * 2, 'rgba(255,255,255,0.12)');
  rr(16, 225, 1048, 16, 6, '#8A6240'); rr(16, 1372, 1048, 16, 6, '#8A6240'); rr(16, 225, 16, 1163, 6, '#8A6240'); rr(1048, 225, 16, 1163, 6, '#8A6240');
  const chalk = '#F2F1E8', yellow = '#FFE08A', pink = '#FF9C8A';
  hand('Intinya...', 80, 365, 120, yellow, 'left');
  alpha(fade(t, st('j3') - 0.2), () => {
    wave(100, 980, 500, 62, 220, t * 4, chalk, 8, clamp((t - st('j1') + 0.4)));
    hand('bising', 540, 620, 60, chalk);
    const k = clamp((t - wt('j2', 'dilawan') + 0.4));
    wave(100, 980, 730, 62, 220, t * 4 + Math.PI, pink, 8, k);
    alpha(k > 0 ? 1 : 0, () => hand('lawannya', 540, 850, 60, pink));
    pop(t, wt('j2', 'berkebalikan'), 540, 990, () => { hand('= hampir sunyi', 540, 1000, 96, yellow); });
    trace([[120, 1110], [960, 1110]], clamp((t - wt('j2', 'berkebalikan') - 0.2) * 1.5), chalk, 8);
    pop(t, wt('j1', 'ditahan'), 540, 1230, () => hand('bukan cuma ditahan, tapi dilawan', 540, 1245, 64, chalk));
  });
  if (t > st('j3') - 0.2) alpha(inn(t, st('j3') - 0.2), () => {
    hand('Suara apa yang ingin kamu redam?', 540, 500, 70, chalk);
    [['knalpot', 290, 660, pink], ['tetangga', 770, 690, yellow], ['kipas', 320, 870, '#9EE6B8'], ['ngorok', 760, 890, '#A9D4FF']].forEach(([s, x, y, c], i) => pop(t, st('j3') + 0.2 + i * 0.22, x, y, () => move(x, y, 1, (i % 2 ? 1 : -1) * 0.04, () => { rr(-165, -78, 330, 150, 30, null, c, 7); hand(s, 0, 24, 86, c); })));
    pop(t, wt('j3', 'komentar'), 540, 1070, () => hand('tulis di kolom komentar!', 540, 1085, 70, chalk));
    pop(t, st('j4'), 540, 1240, () => { card(280, 1180, 520, 120, '#D1493B'); anton('SUBSCRIBE', 540, 1265, 70, '#FFFFFF'); });
  });
}

// ------------------------------------------------------------------ recorded sound effects
const events = [
  ['shutter', wt('a2', 'tombol')], ['swish1', wt('a2', 'tombol') + 0.15, 0.7], ['popin', wt('a3', 'mesin')], ['pop', st('a4') + 0.3],
  ['popin', wt('b2', 'getaran')], ['pop', wt('b3', 'berdesakan')], ['pop', wt('b3', 'merenggang')], ['thump', wt('b4', 'gendang'), 0.7], ['bell', wt('b4', 'otak'), 0.7],
  ['paper', st('c1') - 0.3, 0.8], ['swish2', wt('c2', 'kedua') - 0.2, 0.7], ['tick', wt('c3', 'naik')], ['bell', wt('c4', 'rata')], ['thump', wt('c5', 'interferensi')],
  ['pop', wt('d1', 'noisecancelling')], ['click', st('d2')], ['click', st('d3')], ['click', st('d4')], ['click', st('d5')],
  ['tick', st('e1')], ['popin', wt('e2', '343') - 0.2], ['tick', wt('e3', 'sentimeter')], ['click', st('e4') + 0.3], ['thump', wt('e5', 'keras')],
  ['pop', wt('f2', 'mesin')], ['pop', wt('f2', 'pendingin')], ['pop', wt('f2', 'bus')], ['bell', st('f3') + 0.5, 0.7], ['pop', wt('f4', 'mengobrol')], ['pop', wt('f4', 'tangisan')], ['pop', wt('f4', 'klakson')], ['popin', wt('f5', 'bantalan')],
  ['paper', st('g1') - 0.2], ['card1', wt('g2', '1936') - 0.2], ['card2', wt('g3', '1950-an') - 0.2], ['card1', wt('g4', '1978') - 0.2], ['card2', wt('g5', 'dijual') - 0.2],
  ['thump', wt('h1', 'tertekan'), 0.6], ['popin', wt('h2', 'naik')], ['click', wt('h3', 'turunkan')], ['pop', wt('h3', 'istirahat')], ['glass', wt('h4', 'transparan')],
  ['popin', wt('i1', 'volume')], ['pop', wt('i2', '80')], ['pop', wt('i2', '40')], ['thump', wt('i3', 'berbahaya')], ['popin', wt('i4', 'kendaraan')],
  ['flip', st('j1') - 0.4], ['tick', wt('j2', 'dilawan')], ['pop', wt('j2', 'berkebalikan')], ['card1', st('j3') + 0.2], ['card2', st('j3') + 0.65], ['popin', wt('j3', 'komentar')], ['bell', st('j4')],
];

const themes = [{ light: true }, { cut: 'iris' }, { light: true, cut: 'wipe' }, { cut: 'zoom' }, { cut: 'push' }, { cut: 'up' }, { light: true, cut: 'down' }, { cut: 'iris' }, { light: true, cut: 'push' }, { cut: 'wipe' }];
await E.run({ K, scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], label: 'NOISE CANCELLING', events, themes });
