// "Bagaimana Internet Bisa Turun dari Langit?" on the flat editorial engine (motion/editorial.mjs).
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as E from '../../motion/editorial.mjs';
import { earth, project, flatMap } from '../../motion/earth.mjs';
import { satellite, geoSat, terminal, house, tree, gateway, cellTower, server, phone, cloud, rain, skyPhoto } from '../../motion/flat.mjs';

const { C, TAU, lerp, clamp, smooth, expo, inOut, out3, inn, fade, alpha, at, rise, pop, rr, circle, poly, text, headline, panel, tag, check, cross, trace, arrow, packets, paper, grid, seeded, lin, rgba } = E;
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, wt } = K;
const LON = 116, LAT = -4;

const bg = (t, g1 = C.bg) => { paper(g1); grid(t); };
/** Small satellites on tilted rings around a disc; the far side is drawn first (behind = true). */
function ring(t, cx, cy, R, behind, n, { seed = 5, k = 1, s = 0.17 } = {}) {
  const r = seeded(seed);
  for (let i = 0; i < n; i++) {
    const rad = R * (1.16 + r() * 0.2), inc = 0.16 + r() * 0.5, tilt = (r() - 0.5) * 1.5, a = r() * TAU + t * (0.1 + r() * 0.08) * (r() < 0.5 ? 1 : -1);
    if (i / n > k) continue;
    const x = Math.cos(a) * rad, y = Math.sin(a) * rad * inc, px = cx + x * Math.cos(tilt) - y * Math.sin(tilt), py = cy + x * Math.sin(tilt) + y * Math.cos(tilt);
    if (Math.sin(a) < 0 !== behind) continue;
    if (behind && Math.hypot(px - cx, py - cy) < R) continue;
    if (s > 0.09) satellite(px, py, s, tilt); else { rr(px - 9, py - 2, 18, 4, 1, '#8FA6C8'); rr(px - 3, py - 4, 6, 8, 1, '#F2EDE4'); }
  }
}
function world(t, cx, cy, R, n, opt = {}) {
  const o = { lon: LON + (opt.spin ?? 0), lat: LAT };
  ring(t, cx, cy, R, true, n, opt); earth(cx, cy, R, o); ring(t, cx, cy, R, false, n, opt);
  return o;
}
/** Dashed radio link with packets. */
function link(a, b, k, t, color = C.amb, n = 3) {
  trace([a, b], k, rgba(color, 0.9), 5, [16, 14]);
  if (k >= 1) packets([a, b], t, color, n, 0.8);
}
const note = (str, x, y, size = 28, color = C.mute) => text(str, x, y, size, color, { w: 600 });

// ------------------------------------------------------------------ 1. hook
function s1(t) {
  bg(t);
  const down = inOut((t - st('a3') + 0.2) / 1.1);
  const cy = lerp(860, 735, down), R = lerp(390, 205, down) * (0.9 + 0.1 * expo(t / 1.4));
  world(t, 540, cy, R, Math.round(lerp(16, 26, clamp(t / 6))), { spin: t * 1.6, s: 0.2 * (1 - down * 0.3) });
  headline(t, 0.1, 'INTERNET', 540, 320, 122, { rule: null });
  headline(t, 0.3, 'DARI LANGIT', 540, 440, 100, { color: C.amb, rule: null });
  alpha(fade(t, st('a3') - 0.3), () => {
    if (t >= st('a2') - 0.1) {
      const k = expo((t - st('a2') + 0.1) / 1.6);
      satellite(lerp(-300, 780, k) + (t - st('a2')) * 26, 1180 - k * 60, 0.9, -0.14);
      pop(t, wt('a2', '27000'), 330, 1280, () => { panel(110, 1210, 440, 150, { accent: C.amb }); text(`${Math.round(27000 * out3((t - wt('a2', '27000')) / 0.9) / 100) * 100}`.replace(/\B(?=(\d{3})+$)/, '.'), 330, 1305, 76, C.cream, { f: 'M', w: 800 }); note('km per jam', 330, 1343); });
    }
  });
  if (down > 0) {
    const gy = lerp(1900, 1300, down);
    rr(-60, gy, 1200, 700, 0, '#1E3A36'); poly([[-60, gy], [260, gy - 90], [520, gy], [820, gy - 60], [1140, gy]], '#264A40');
    tree(120, gy + 10, 1.3); tree(215, gy + 20, 0.9, '#376A52'); tree(960, gy + 6, 1.15);
    house(450, gy + 12, 1.25); terminal(720, gy + 6, 0.95);
    link([620, cy + R + 10], [712, gy - 140], clamp((t - wt('a3', 'sinyalnya') + 0.1) / 0.9), t);
    if (t > st('a3') + 0.5) satellite(590, cy + R - 4, 0.42, -0.1);
    pop(t, wt('a3', 'desa'), 190, 1010, () => tag('RUMAH DI DESA', 190, 1010));
    ['PONSEL', 'ANTENA', 'SATELIT'].forEach((s, i) => pop(t, st('a4') + 0.3 + i * 0.55, 900, 1060 - i * 90, () => tag(s, 900, 1060 - i * 90, { solid: i === 2 })));
    arrow([[1020, 1070], [1045, 960], [1020, 850]], clamp((t - st('a4') - 0.5) / 1.4), C.amb, 6);
  }
}

// ------------------------------------------------------------------ 2. cables and towers
function s2(t, lt) {
  bg(t);
  headline(t, st('b1') - 0.4, 'KABEL & MENARA', 540, 330, 86);
  let P;
  rise(t, st('b1') - 0.3, () => {
    panel(40, 430, 1000, 850, { fill: C.panel });
    P = flatMap(54, 444, 972, 822, 118.2 + lt * 0.05, -2.2, 50);
    const city = [P(106.8, -6.2), P(112.7, -7.3), P(119.4, -5.1), P(128.2, -3.7)];
    const k = clamp((t - wt('b1', 'kabel')) / 1.4);
    trace([city[0], P(109, -5.6), city[1], P(116, -7), city[2]], k, C.gold, 7);
    if (k >= 1) packets([city[0], city[1], city[2]], t, C.cream, 4, 0.35, 6);
    city.slice(0, 3).forEach((c, i) => pop(t, wt('b1', 'menara') + i * 0.18, c[0], c[1], () => at(c[0], c[1], 0.36, 0, () => cellTower(0, 0, 300))));
    [['Jakarta', city[0], 46], ['Surabaya', city[1], 100], ['Makassar', city[2], 46]].forEach(([n, c, dy], i) => pop(t, st('b2') + i * 0.15, c[0], c[1] + dy, () => tag(n, c[0], c[1] + dy, { size: 21 })));
    [[138.5, -4.1, 'pegunungan'], [131.3, -7.9, 'pulau kecil'], [122.5, 3.6, 'tengah laut']].forEach(([lo, la, n], i) => {
      const t0 = [wt('b3', 'pegunungan'), wt('b3', 'pulau'), wt('b3', 'laut')][i], p = P(lo, la);
      pop(t, t0, p[0], p[1], () => { circle(p[0], p[1], 26, C.red); cross(p[0], p[1], 10, C.cream); tag(n, p[0], p[1] - 56, { size: 24, color: C.red }); });
    });
    note('Citra: NASA Blue Marble', 900, 1250, 20, 'rgba(242,237,228,0.7)');
  });
  alpha(fade(t, st('b4') - 0.2), () => {
    pop(t, wt('b3', 'mahal'), 320, 1230, () => tag('MAHAL', 320, 1185, { size: 40, color: C.red }));
    pop(t, wt('b3', 'sulit'), 760, 1230, () => tag('SULIT DIBANGUN', 760, 1185, { size: 40, color: C.red }));
  });
  if (t > st('b4') - 0.2) {
    const k = expo((t - st('b4')) / 1.2), y = lerp(1500, 1140, k);
    satellite(540, y, 0.85, -0.08);
    const isl = P ? P(131.3, -7.9) : [700, 900];
    link([540, y - 70], [isl[0], isl[1] + 24], clamp((t - wt('b4', 'langit') + 0.3) / 0.8), t);
    pop(t, wt('b4', 'langit'), 865, 1225, () => tag('PEMANCAR DI LANGIT', 820, 1245, { solid: true }));
  }
}

// ------------------------------------------------------------------ 3. geostationary
function s3(t) {
  bg(t);
  headline(t, st('c1') - 0.4, 'ORBIT GEOSTASIONER', 540, 330, 76);
  const spin = (t - st('c1')) * 0.5;
  earth(540, 1190, 220, { lon: LON + spin, lat: LAT });
  const sy = 520 + Math.sin(t * 0.9) * 4;
  rise(t, st('c1') - 0.2, () => geoSat(540, sy, 0.92));
  // distance ruler
  const rk = clamp((t - wt('c1', '36000') + 0.4) / 1.2);
  trace([[180, 966], [180, 520]], rk, C.cream, 4); trace([[156, 966], [204, 966]], rk, C.cream, 4); if (rk >= 1) trace([[156, 520], [204, 520]], 1, C.cream, 4);
  pop(t, wt('c1', '36000'), 190, 760, () => { panel(52, 710, 270, 126, { accent: C.amb }); text(`±${Math.round(36 * out3(rk))}.000`, 187, 789, 56, C.cream, { f: 'M', w: 800 }); note('km', 187, 822, 26); });
  alpha(fade(t, st('c4') - 0.2), () => {
    pop(t, wt('c2', 'diam'), 850, 760, () => { tag('TAMPAK DIAM', 850, 740); note('di atas khatulistiwa', 850, 812, 26); });
    if (t > st('c2')) link([540, sy + 165], [560, 975], clamp((t - wt('c2', 'antena')) / 0.6), t);
    pop(t, wt('c3', 'jauh'), 850, 920, () => tag('JAUH SEKALI', 850, 910, { solid: true, color: C.red, size: 34 }));
  });
  // four legs: up, down, up, down
  const u = [430, 1020], gw = [690, 1040], sat = [540, sy + 165];
  if (t > st('c4') - 0.2) {
    pop(t, st('c4'), u[0], u[1], () => { circle(u[0], u[1], 16, C.gold); tag('KAMU', 330, 1024, { size: 24 }); });
    pop(t, st('c4') + 0.15, gw[0], gw[1], () => { gateway(gw[0], gw[1] + 30, 0.55); tag('STASIUN BUMI', 850, 1046, { size: 24 }); });
    const legs = [[u, sat, -24], [sat, gw, -24], [gw, sat, 24], [sat, u, 24]];
    const d = Math.max(0.55, (K.en('c4') - st('c4') - 0.4) / 4);
    legs.forEach(([a, b, o], i) => {
      const k = clamp((t - st('c4') - 0.3 - i * d) / d), A = [a[0] + o, a[1]], B = [b[0] + o, b[1]];
      arrow([A, B], k, i < 2 ? C.amb : C.teal, 5);
      if (k > 0.5) { const m = [lerp(A[0], B[0], 0.5), lerp(A[1], B[1], 0.5)]; circle(m[0], m[1], 25, C.cream); text(`${i + 1}`, m[0], m[1] + 10, 30, C.ink, { w: 800 }); }
    });
  }
  pop(t, st('c5') + 0.2, 790, 640, () => {
    panel(690, 665, 350, 270, { accent: C.red });
    text('±0,5', 865, 800, 92, C.cream, { f: 'M', w: 800 }); note('detik atau lebih', 865, 850, 30, C.cream);
    note('panggilan video & gim', 865, 902, 24);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.floor(t * 8) * (TAU / 8); circle(728 + Math.cos(a) * 14, 703 + Math.sin(a) * 14, 4.5, `rgba(242,237,228,${0.15 + i * 0.11})`); }
  });
}

// ------------------------------------------------------------------ 4. low orbit
function s4(t) {
  bg(t);
  headline(t, st('d1') - 0.4, 'ORBIT RENDAH', 540, 330, 90);
  // part one: distance comparison and latency
  alpha(fade(t, st('d4') - 0.35), () => {
    earth(330, 1560, 520, { lon: LON + (t - st('d1')), lat: LAT });
    const geoY = 500, leoY = lerp(geoY, 965, inOut((t - st('d1') - 0.3) / 1.4));
    alpha(0.4, () => geoSat(200, geoY, 0.42));
    note('36.000 km', 200, 620, 28);
    trace([[380, 1036], [380, geoY]], 1, rgba(C.cream, 0.2), 4, [8, 12]);
    satellite(330, leoY, 0.55, -0.06);
    pop(t, wt('d2', 'lima'), 640, 965, () => { tag('±500 km', 640, 965, { solid: true, size: 38 }); });
    pop(t, wt('d2', '70'), 770, 620, () => { panel(560, 500, 430, 250, { accent: C.amb }); text('±70×', 775, 645, 110, C.gold, { f: 'M', w: 800 }); note('lebih dekat ke Bumi', 775, 706, 30, C.cream); });
    pop(t, st('d3'), 770, 830, () => {
      panel(560, 780, 430, 140, { lift: 0.6 });
      const a = expo((t - st('d3') - 0.1) / 1), b = expo((t - wt('d3', '25')) / 0.8);
      note('GEO', 610, 826, 26); rr(660, 806, 300 * a, 24, 6, C.red);
      note('LEO', 610, 886, 26); rr(660, 866, 30 * b, 24, 6, C.teal);
      if (t > wt('d3', '25')) text('25–50 ms', 830, 888, 36, C.cream, { f: 'M', w: 800 });
    });
  });
  if (t > st('d4') - 0.35) {
    alpha(inn(t, st('d4') - 0.35) * fade(t, st('d5') - 0.3), () => {
      earth(540, 1650, 800, { lon: LON + (t - st('d4')) * 1.2, lat: LAT });
      const x = lerp(230, 850, (t - st('d4')) / (st('d5') - st('d4'))), y = 560;
      poly([[x - 26, y + 40], [x + 26, y + 40], [x + 165, 920], [x - 165, 920]], 'rgba(242,163,58,0.16)', rgba(C.amb, 0.7), 3);
      E.g.save(); E.g.beginPath(); E.g.ellipse(x, 920, 165, 34, 0, 0, TAU); E.g.fillStyle = 'rgba(242,163,58,0.3)'; E.g.fill(); E.g.strokeStyle = C.amb; E.g.lineWidth = 4; E.g.stroke(); E.g.restore();
      satellite(x, y, 0.8, 0);
      pop(t, wt('d4', 'sebagian'), 540, 1060, () => tag('JANGKAUAN SATU SATELIT', 540, 1060));
      pop(t, wt('d4', 'lewat'), 540, 1180, () => tag('CEPAT SEKALI LEWAT', 540, 1160, { solid: true }));
    });
    alpha(inn(t, st('d5') - 0.3), () => {
      const k = clamp((t - st('d5')) / 4);
      world(t, 540, 900, 290, 420, { k: 0.25 + 0.75 * k, seed: 11, s: 0.05, spin: (t - st('d5')) * 1.5 });
      pop(t, wt('d5', '11000') - 0.1, 540, 1290, () => {
        const n = Math.round(11000 * out3((t - wt('d5', '11000') + 0.1) / 1.1) / 100) * 100;
        panel(230, 1190, 620, 180, { accent: C.amb });
        text(`${n}`.replace(/\B(?=(\d{3})+$)/, '.') + '+', 540, 1290, 96, C.cream, { f: 'M', w: 800 });
        note('satelit Starlink di orbit · Des 2026', 540, 1342, 30);
      });
    });
  }
}

// ------------------------------------------------------------------ 5. the flat antenna
function s5(t) {
  bg(t);
  headline(t, st('e1') - 0.4, 'ANTENA PINTAR', 540, 330, 88);
  alpha(fade(t, st('e3') - 0.3), () => {
    rr(-60, 1200, 1200, 500, 0, '#1E3A36'); house(230, 1212, 1.1); tree(960, 1215, 1.2);
    rise(t, st('e1') - 0.2, () => terminal(650, 1200, 2.3));
    pop(t, wt('e1', 'datar'), 650, 760, () => tag('ANTENA DATAR', 650, 760));
    if (t > st('e2')) {
      const k = clamp((t - st('e2')) / 0.8);
      E.g.save(); E.g.strokeStyle = C.mute; E.g.lineWidth = 8; E.g.setLineDash([18, 16]); E.g.beginPath(); E.g.arc(650, 940, 310, -2.5, -2.5 + 1.9 * k); E.g.stroke(); E.g.restore();
      pop(t, wt('e2', 'berputar'), 650, 590, () => { circle(650, 500, 54, C.red); cross(650, 500, 21, C.cream, (t - wt('e2', 'berputar')) * 2.5); note('tidak perlu motor pengejar', 650, 598, 30, C.cream); });
    }
  });
  alpha(inn(t, st('e3') - 0.3) * fade(t, st('e4') - 0.3), () => {
    panel(100, 470, 880, 780, { r: 40, fill: '#D9DDE5' });
    const n = clamp((t - st('e3')) / 1.6);
    for (let j = 0; j < 12; j++) for (let i = 0; i < 13; i++) {
      if ((i + j) / 24 > n) continue;
      const x = 165 + i * 60 + (j % 2) * 30, y = 535 + j * 59;
      circle(x, y, 23, '#AEB6C4'); circle(x, y, 14, '#5A6478'); rr(x - 6, y - 6, 12, 12, 3, C.amb);
    }
    pop(t, wt('e3', 'elemen'), 540, 1320, () => tag('BANYAK ELEMEN ANTENA KECIL', 540, 1320, { solid: true }));
  });
  if (t > st('e4') - 0.3) alpha(inn(t, st('e4') - 0.3), () => {
    const sweep = t > st('e5') ? Math.sin((t - st('e5')) * 2.4) * 0.55 : lerp(0, 0.5, inOut((t - wt('e4', 'dibelokkan')) / 0.9));
    const n = 9, x0 = 180, dx = 90, base = 1150, dir = [Math.sin(sweep), -Math.cos(sweep)];
    E.g.save(); E.g.beginPath(); E.g.rect(40, 440, 1000, base - 440); E.g.clip();
    // every element emits rings; a delay that grows along the row tilts the common wave front
    for (let i = 0; i < n; i++) {
      const x = x0 + i * dx, delay = (i - (n - 1) / 2) * dx * Math.sin(sweep);
      for (let k = 0; k < 7; k++) { const r = ((t * 240 + delay) % 110 + 110) % 110 + k * 110; E.g.strokeStyle = `rgba(108,159,216,${0.5 * (1 - r / 800)})`; E.g.lineWidth = 3; E.g.beginPath(); E.g.arc(x, base, r, Math.PI, TAU); E.g.stroke(); }
    }
    E.g.restore();
    arrow([[540, base - 40], [540 + dir[0] * 560, base - 40 + dir[1] * 560]], 1, C.amb, 12);
    satellite(540 + dir[0] * 640, base - 40 + dir[1] * 640, 0.45, sweep * 0.3);
    rr(110, base, 860, 46, 14, '#D9DDE5'); for (let i = 0; i < n; i++) { rr(x0 + i * dx - 18, base - 14, 36, 24, 5, C.amb); note(`${i + 1}`, x0 + i * dx, base + 34, 22, C.ink); }
    pop(t, wt('e4', 'waktu'), 300, 1270, () => tag('WAKTU SINYAL DIATUR', 320, 1270));
    pop(t, wt('e5', 'phased'), 790, 1270, () => tag('PHASED ARRAY', 800, 1270, { solid: true, size: 36 }));
  });
}

// ------------------------------------------------------------------ 6. the journey of a request
function s6(t) {
  bg(t);
  headline(t, st('f1') - 0.4, 'PERJALANAN DATA', 540, 330, 84);
  rr(-60, 1215, 1200, 500, 0, '#1C2638'); rr(-60, 1215, 1200, 10, 0, '#34425C');
  const back = t > st('f5');
  const N = { phone: [120, 1070], router: [300, 1130], dish: [470, 1090], sat: [540, 540], gw: [790, 1080], net: [960, 720] };
  alpha(0.16 * inn(t, st('f1') - 0.2), () => {
    if (t < wt('f2', 'router')) rr(250, 1140, 100, 54, 10, '#D9DDE5');
    if (t < wt('f2', 'antena')) terminal(N.dish[0], 1205, 0.9);
    if (t < wt('f3', 'satelit') - 0.2) satellite(N.sat[0], N.sat[1], 0.8, -0.05);
    if (t < wt('f4', 'stasiun')) gateway(N.gw[0], 1210, 0.95, -0.45);
    if (t < wt('f4', 'internet')) server(N.net[0], N.net[1], 0.85, t);
  });
  const label = (p, s, t0, dy) => pop(t, t0, p[0], p[1] + dy, () => tag(s, p[0], p[1] + dy, { size: 23 }));
  rise(t, st('f1') - 0.2, () => phone(N.phone[0], N.phone[1], 150, 270, (w, h) => {
    rr(10, 56, w - 20, 92, 10, '#22314F'); poly([[w / 2 - 14, 82], [w / 2 + 20, 102], [w / 2 - 14, 122]], C.cream);
    const load = back ? clamp((t - st('f5') - 0.6) / 1.6) : 0.06; rr(14, 166, w - 28, 8, 4, '#3A4355'); rr(14, 166, (w - 28) * load, 8, 4, C.red);
  }));
  label(N.phone, 'PONSEL', st('f1'), 180);
  pop(t, wt('f2', 'router'), N.router[0], N.router[1], () => { rr(250, 1140, 100, 54, 10, '#D9DDE5'); trace([[264, 1140], [258, 1080]], 1, '#D9DDE5', 7); trace([[336, 1140], [342, 1080]], 1, '#D9DDE5', 7); for (let i = 0; i < 4; i++) circle(272 + i * 18, 1168, 4, i % 2 ? C.teal : C.amb); });
  label(N.router, 'ROUTER', wt('f2', 'router'), 120);
  pop(t, wt('f2', 'antena'), N.dish[0], N.dish[1], () => terminal(N.dish[0], 1205, 0.9));
  label(N.dish, 'ANTENA', wt('f2', 'antena'), 190);
  rise(t, wt('f3', 'satelit') - 0.2, () => satellite(N.sat[0], N.sat[1] + Math.sin(t * 1.3) * 6, 0.8, -0.05));
  label(N.sat, 'SATELIT', wt('f3', 'satelit'), -130);
  pop(t, wt('f4', 'stasiun'), N.gw[0], N.gw[1], () => gateway(N.gw[0], 1210, 0.95, -0.45));
  label(N.gw, 'STASIUN BUMI', wt('f4', 'stasiun'), 200);
  pop(t, wt('f4', 'internet'), N.net[0], N.net[1], () => server(N.net[0], N.net[1], 0.85, t));
  label(N.net, 'INTERNET', wt('f4', 'internet'), -160);
  const legs = [
    [[196, 1050], [262, 1120], wt('f2', 'Wi-Fi'), 'Wi-Fi'], [[345, 1165], [430, 1110], wt('f2', 'antena'), null],
    [[478, 940], [520, 640], st('f3') + 0.3, 'gelombang radio'], [[600, 610], [770, 935], st('f4'), null], [[830, 970], [945, 865], wt('f4', 'serat'), 'serat optik'],
  ];
  legs.forEach(([a, b, t0, s], i) => {
    const k = clamp((t - t0) / 0.7); if (k <= 0) return;
    trace([a, b], k, back ? C.teal : C.amb, 6, i === 4 ? null : [15, 13]);
    if (k >= 1) packets(back ? [b, a] : [a, b], t + i * 0.13, C.cream, 2, 0.9, 8);
    if (s && i === 2) tag(s, 300, 800, { size: 24, color: C.blue });
    if (s && i === 4) note(s, 965, 955, 26, C.cream);
  });
  pop(t, st('f5') + 0.2, 300, 520, () => tag('DATA KEMBALI', 200, 650, { solid: true, color: C.teal, size: 32 }));
}

// ------------------------------------------------------------------ 7. handover and laser links
function s7(t) {
  bg(t);
  headline(t, st('g1') - 0.4, 'SERAH TERIMA', 540, 330, 90);
  alpha(fade(t, st('g3') - 0.3), () => {
    earth(540, 2130, 1100, { lon: LON + (t - st('g1')) * 0.3, lat: LAT });
    house(400, 1100, 0.95); terminal(610, 1095, 0.9);
    const switchAt = wt('g2', 'dipindahkan');
    const pos = (x) => [x, 640 + Math.pow((x - 540) / 560, 2) * 190];
    const x1 = lerp(330, 1010, clamp((t - st('g1')) / (switchAt - st('g1') + 1.2)));
    const x2 = lerp(-120, 520, clamp((t - st('g1') - 1) / (switchAt - st('g1') + 0.4)));
    trace(Array.from({ length: 41 }, (_, i) => pos(-40 + i * 29)), 1, rgba(C.cream, 0.28), 3, [6, 14]);
    const a = pos(x1), b = pos(x2), done = t >= switchAt;
    link([610, 975], [(done ? b : a)[0], (done ? b : a)[1] + 50], 1, t, done ? C.teal : C.amb);
    satellite(a[0], a[1], 0.55, (x1 - 540) / 1800); satellite(b[0], b[1], 0.55, (x2 - 540) / 1800);
    pop(t, wt('g1', 'menit'), 830, 1010, () => { panel(700, 940, 300, 150, { accent: C.amb }); text('beberapa menit', 850, 1020, 34, C.cream, { f: 'M', w: 800 }); note('satu kali lintasan', 850, 1062, 26); });
    pop(t, switchAt, 540, 470, () => tag('PINDAH SATELIT', 540, 480, { solid: true, color: C.teal, size: 36 }));
  });
  if (t > st('g3') - 0.3) alpha(inn(t, st('g3') - 0.3), () => {
    const o = { lon: 200 + (t - st('g3')), lat: LAT };
    earth(540, 1060, 350, o);
    const A = [190, 690], B = [540, 540], Cc = [890, 690], ship = [455, 1020], gw = project(143, -30, 540, 1060, 350, o);
    link([ship[0], ship[1] - 30], [A[0] + 30, A[1] + 40], clamp((t - st('g3') - 0.2) / 0.7), t);
    const l = clamp((t - wt('g3', 'mengoper') + 0.3) / 1.1);
    trace([A, B, Cc], l, C.teal, 6); if (l >= 1) packets([A, B, Cc], t, C.cream, 4, 0.7, 8);
    link([Cc[0] - 20, Cc[1] + 45], [760, 1140], clamp((t - wt('g3', 'laser') - 0.3) / 0.8), t, C.teal);
    pop(t, st('g3') + 0.2, ship[0], ship[1], () => { poly([[400, 1020], [520, 1020], [500, 1050], [420, 1050]], C.paper); rr(440, 990, 40, 30, 4, C.red); tag('TENGAH SAMUDRA', 455, 1110, { size: 24 }); });
    gateway(760, 1190, 0.6);
    for (const p of [A, B, Cc]) satellite(p[0], p[1], 0.48, (p[0] - 540) / 1400);
    tag('STASIUN BUMI', 800, 1260, { size: 24 });
    pop(t, wt('g3', 'laser'), 540, 445, () => tag('LASER ANTARSATELIT', 540, 440, { solid: true, color: C.teal }));
    if (gw) note('ilustrasi', 960, 1330, 22);
  });
}

// ------------------------------------------------------------------ 8. weak points
function s8(t) {
  bg(t);
  headline(t, st('h1') - 0.5, 'KELEMAHANNYA', 540, 330, 88, { rule: C.red });
  const cards = [['HUJAN LEBAT', 'h1'], ['TERHALANG', 'h2'], ['KUOTA BERSAMA', 'h3'], ['BIAYA', 'h4']];
  let cur = 0; cards.forEach(([, id], i) => { if (t >= st(id) - 0.15) cur = i; });
  cards.forEach((_, i) => { alpha(inn(t, st('h1') - 0.3), () => rr(55 + (i % 2) * 495, 440 + Math.floor(i / 2) * 455, 475, 435, 24, null, 'rgba(242,237,228,0.14)', 3)); });
  cards.forEach(([name, id], i) => {
    const x = 55 + (i % 2) * 495, y = 440 + Math.floor(i / 2) * 455;
    pop(t, st(id) - 0.25, x + 237, y + 215, () => {
      alpha(i === cur ? 1 : 0.55, () => {
        panel(x, y, 475, 435, { accent: i === cur ? C.red : null });
        E.g.save(); E.g.beginPath(); E.g.rect(x + 8, y + 8, 459, 345); E.g.clip();
        if (i === 0) { satellite(x + 370, y + 75, 0.3, -0.2); cloud(x + 185, y + 120, 1.15); rain(x + 70, y + 165, 300, 190, t); terminal(x + 190, y + 355, 0.85); link([x + 205, y + 225], [x + 350, y + 100], 1, t, C.mute, 1); }
        if (i === 1) { satellite(x + 380, y + 80, 0.3, -0.2); terminal(x + 110, y + 345, 0.8); tree(x + 270, y + 350, 1.7); trace([[x + 125, y + 235], [x + 235, y + 185]], clamp((t - st(id)) / 0.5), C.amb, 5, [12, 10]); cross(x + 246, y + 182, 18, C.red, (t - st(id) - 0.5) * 3); }
        if (i === 2) { const users = Math.min(4, 1 + Math.floor(Math.max(0, t - st(id)) / 0.45)); rr(x + 50, y + 70, 375, 60, 10, '#111722'); for (let u = 0; u < users; u++) rr(x + 50 + u * (375 / users) + 3, y + 73, 375 / users - 6, 54, 7, [C.amb, C.teal, C.blue, C.red][u]); note('satu kapasitas, dibagi', x + 237, y + 170, 27); for (let u = 0; u < users; u++) house(x + 80 + u * 105, y + 320, 0.34); }
        if (i === 3) { terminal(x + 150, y + 320, 0.95); const k = expo((t - st(id)) / 0.8); at(x + 340, y + 140 + (1 - k) * 40, 1, 0.12, () => { poly([[-90, 0], [-50, -52], [96, -52], [96, 52], [-50, 52]], C.gold); circle(-50, 0, 12, C.panel); text('Rp', 28, 22, 62, C.ink, { w: 800 }); }); note('perangkat + langganan', x + 237, y + 345, 27); }
        E.g.restore();
        text(name, x + 237, y + 403, 36, C.cream, { w: 800, ls: 1 });
      });
    });
  });
}

// ------------------------------------------------------------------ 9. sky clutter
function s9(t) {
  bg(t);
  headline(t, st('i1') - 0.5, 'SAMPAH LANGIT?', 540, 330, 86);
  alpha(fade(t, st('i3') - 0.3), () => {
    alpha(fade(t, st('i2') - 0.3), () => { world(t, 540, 860, 300, 600, { seed: 23, s: 0.05, spin: (t - st('i1')) * 1.5 }); pop(t, wt('i1', 'pertanyaan'), 540, 1280, () => tag('PERTANYAAN BARU', 540, 1270, { solid: true })); });
    if (t > st('i2') - 0.3) alpha(inn(t, st('i2') - 0.3), () => {
      at(540, 830, 1 + 0.03 * clamp((t - st('i2')) / 5), -0.025, () => skyPhoto(-410, -370, 820, 690, clamp((t - wt('i2', 'garis')) / 1.6)));
      pop(t, wt('i2', 'astronom'), 540, 1310, () => tag('KELUHAN ASTRONOM', 540, 1300));
    });
  });
  if (t > st('i3') - 0.3) alpha(inn(t, st('i3') - 0.3), () => {
    earth(540, 1800, 900, { lon: LON + (t - st('i3')), lat: LAT });
    E.g.save(); E.g.strokeStyle = 'rgba(108,159,216,0.5)'; E.g.lineWidth = 3; E.g.setLineDash([14, 14]); E.g.beginPath(); E.g.arc(540, 1800, 990, -2.3, -0.85); E.g.stroke(); E.g.restore();
    const path = [[120, 520], [330, 560], [520, 640], [690, 740], [820, 860]];
    trace(path, 1, rgba(C.cream, 0.25), 4, [10, 14]);
    const k = clamp((t - st('i3')) / 3.2), seg = Math.min(3, Math.floor(k * 4)), f = k * 4 - seg;
    const p = [lerp(path[seg][0], path[seg + 1][0], f), lerp(path[seg][1], path[seg + 1][1], f)];
    const burn = clamp((k - 0.6) / 0.4);
    alpha(1 - burn, () => satellite(p[0], p[1], 0.65, 0.3 + k * 1.2));
    if (burn > 0) { const r = seeded(41); for (let i = 0; i < 26; i++) { const d = r() * 250 * burn, x = p[0] - d * (0.5 + r()) + (r() - 0.5) * 60, y = p[1] - d * 0.5 + (r() - 0.5) * 90, s = 5 + r() * 15; alpha(1 - clamp((t - st('i3') - 3.6 - r()) / 1.2), () => poly([[x, y - s], [x + s, y + s * 0.4], [x - s * 0.6, y + s * 0.7]], i % 3 ? C.amb : C.gold)); } }
    pop(t, wt('i3', 'terbakar'), 560, 470, () => tag('TERBAKAR DI ATMOSFER', 620, 470));
    alpha(inn(t, st('i4')), () => {
      [['RISIKO TABRAKAN', wt('i4', 'tabrakan')], ['DAMPAK KE ATMOSFER', wt('i4', 'atmosfer')]].forEach(([s, t0], i) => pop(t, t0, 540, 1100 + i * 110, () => { panel(180, 1055 + i * 110, 720, 92, { r: 18 }); text(s, 225, 1113 + i * 110, 34, C.cream, { al: 'left', w: 800 }); note('diteliti', 820, 1112 + i * 110, 30, C.gold); }));
    });
  });
}

// ------------------------------------------------------------------ 10. wrap up
function s10(t) {
  bg(t);
  headline(t, st('j1') - 0.5, 'INTINYA', 540, 330, 96);
  alpha(fade(t, st('j3') - 0.25), () => {
    pop(t, wt('j1', 'sihir'), 540, 470, () => tag('BUKAN SIHIR', 540, 470, { solid: true, size: 34 }));
    for (let i = 0; i < 3; i++) alpha(inn(t, st('j1') - 0.2 + i * 0.1), () => rr(90, 570 + i * 250, 900, 220, 24, null, 'rgba(242,237,228,0.14)', 3));
    const rows = [['RADIO', 'antena ke satelit', wt('j2', 'radio')], ['RIBUAN SATELIT', 'bergantian lewat', wt('j2', 'ribuan')], ['KABEL DARAT', 'ke internet', wt('j2', 'kabel')]];
    rows.forEach(([a, b, t0], i) => rise(t, t0 - 0.15, () => {
      const y = 570 + i * 250;
      panel(90, y, 900, 220, { accent: C.amb });
      if (i === 0) { terminal(240, y + 190, 0.8); for (let k = 0; k < 3; k++) { E.g.strokeStyle = C.amb; E.g.lineWidth = 6; E.g.beginPath(); E.g.arc(240, y + 85, 24 + k * 22 + ((t * 30) % 22), -2.2, -0.95); E.g.stroke(); } }
      if (i === 1) { satellite(195, y + 80, 0.3, -0.15); satellite(300, y + 150, 0.3, -0.15); }
      if (i === 2) { trace([[140, y + 150], [200, y + 110], [260, y + 150], [350, y + 110]], 1, C.gold, 10); packets([[140, y + 150], [200, y + 110], [260, y + 150], [350, y + 110]], t, C.cream, 3, 0.6, 7); }
      text(a, 420, y + 108, 52, C.cream, { al: 'left', w: 800 }); text(b, 420, y + 158, 32, C.mute, { al: 'left', w: 600 });
    }));
  });
  if (t > st('j3') - 0.25) {
    alpha(inn(t, st('j3') - 0.25), () => {
      world(t, 540, 830, 270, 22, { spin: (t - st('j3')) * 2, s: 0.17 });
      text('SATELIT vs KABEL?', 540, 470, 66, C.cream, { w: 800 });
      pop(t, wt('j3', 'komentar'), 540, 1180, () => { panel(250, 1130, 580, 100, { r: 50 }); note('Tulis pendapatmu di komentar', 540, 1192, 32, C.cream); });
      pop(t, st('j4'), 540, 1300, () => { rr(280, 1255, 520, 96, 16, C.red); text('SUBSCRIBE', 540, 1320, 48, C.cream, { w: 800, ls: 5 }); });
    });
  }
}

// ------------------------------------------------------------------ recorded sound effects
const events = [
  ['popin', wt('a2', '27000')], ['pop', wt('a3', 'desa')], ['click', st('a4') + 0.3], ['click', st('a4') + 0.85], ['click', st('a4') + 1.4],
  ['card1', st('b1') - 0.3], ['click', wt('b1', 'menara')], ['pop', wt('b3', 'pegunungan')], ['pop', wt('b3', 'pulau')], ['pop', wt('b3', 'laut')], ['thump', wt('b3', 'mahal'), 0.8], ['popin', wt('b4', 'langit')],
  ['card2', wt('c1', '36000')], ['pop', wt('c2', 'diam')], ['thump', wt('c3', 'jauh')], ...[0, 1, 2, 3].map((i) => ['tick', st('c4') + 0.3 + i * Math.max(0.55, (K.en('c4') - st('c4') - 0.4) / 4)]), ['card1', st('c5') + 0.2],
  ['pop', wt('d2', 'lima')], ['bell', wt('d2', '70'), 0.7], ['card2', st('d3')], ['popin', wt('d4', 'sebagian')], ['pop', wt('d4', 'lewat')], ['card1', wt('d5', '11000') - 0.1], ['bell', wt('d5', '11000') + 1],
  ['pop', wt('e1', 'datar')], ['thump', wt('e2', 'berputar'), 0.7], ['paper', st('e3') - 0.35, 0.8], ['click', wt('e3', 'elemen')], ['popin', wt('e4', 'waktu')], ['glass', wt('e5', 'phased')],
  ['pop', wt('f2', 'router')], ['pop', wt('f2', 'antena')], ['popin', wt('f3', 'satelit')], ['pop', wt('f4', 'stasiun')], ['pop', wt('f4', 'internet')], ['glass', st('f5') + 0.2],
  ['card2', wt('g1', 'menit')], ['bell', wt('g2', 'dipindahkan'), 0.8], ['paper', st('g3') - 0.35, 0.8], ['popin', wt('g3', 'laser')],
  ['card1', st('h1') - 0.25], ['drop', st('h1') + 0.2], ['card2', st('h2') - 0.25], ['card1', st('h3') - 0.25], ['card2', st('h4') - 0.25],
  ['popin', wt('i1', 'pertanyaan')], ['shutter', wt('i2', 'garis')], ['pop', wt('i3', 'terbakar')], ['card1', wt('i4', 'tabrakan')], ['card2', wt('i4', 'atmosfer')],
  ['popin', wt('j1', 'sihir')], ['card1', wt('j2', 'radio') - 0.15], ['card2', wt('j2', 'ribuan') - 0.15], ['card1', wt('j2', 'kabel') - 0.15], ['pop', wt('j3', 'komentar')], ['bell', st('j4')],
];

await E.run({ K, scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], label: 'SATELIT · INTERNET', events });
