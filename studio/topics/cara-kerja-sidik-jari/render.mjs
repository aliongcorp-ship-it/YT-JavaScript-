// "Bagaimana HP Mengenali Sidik Jarimu?" - one visual world per chapter.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { GlobalFonts } from '@napi-rs/canvas';
import * as E from '../../motion/editorial.mjs';

const { C, TAU, ROOT, lerp, clamp, inOut, out3, inn, fade, alpha, rise, pop, rr, circle, poly, text, check, cross, trace, arrow, seeded, lin, shadow } = E;
for (const [fam, pkg, w] of [['A', 'anton', 400], ['C', 'caveat', 700]]) {
  if (!GlobalFonts.registerFromPath(path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`), fam + w)) throw new Error('font ' + pkg);
}
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, wt } = K;
const anton = (s, x, y, size, color, al = 'center') => text(s, x, y, size, color, { f: 'A', w: 400, al, ls: 2 });
const hand = (s, x, y, size, color, al = 'center') => text(s, x, y, size, color, { f: 'C', w: 700, al });
const fill = (top, bottom = top) => { E.g.fillStyle = lin(0, 0, 0, 1920, [top, bottom]); E.g.fillRect(-300, -200, 1680, 2320); };
const ctx = (fn) => { E.g.save(); fn(E.g); E.g.restore(); };
const move = (x, y, s, r, fn) => ctx((g) => { g.translate(x, y); g.rotate(r); g.scale(s, s); fn(g); });
const between = (t, a, b) => inn(t, a) * fade(t, b);
const card = (x, y, w, h, col = '#FFF6E6', r = 24) => { shadow('rgba(0,0,0,0.3)', 26, 12); rr(x, y, w, h, r, col); shadow('transparent', 0); };
const pill = (t, t0, x, y, w, str, col = '#FFF6E6', ink = C.ink, size = 40) => pop(t, t0, x, y, () => { card(x - w / 2, y - 52, w, 104, col, 52); text(str, x, y + size * 0.36, size, ink, { w: 800 }); });

/** A drawn fingerprint: a whorl core, loops around it, outer arches; clipped to a finger-pad oval. k = draw-on progress. */
function print(x, y, s, col, k = 1, lw = 11) {
  if (k <= 0) return;
  move(x, y, s, 0, (g) => {
    g.beginPath(); g.ellipse(0, 0, 210, 280, 0, 0, TAU); g.clip();
    const r = seeded(31);
    for (let i = 0; i < 12; i++) {
      const rx = 16 + i * 24, ry = 24 + i * 29, gapAt = r() * TAU, gap = 0.18 + r() * 0.3, cy = -30 + i * 9;
      const pts = [];
      for (let j = 0; j <= 90; j++) {
        const a = gapAt + gap + (j / 90) * (TAU - gap);
        const wob = Math.sin(a * 3 + i) * 3;
        pts.push([Math.cos(a) * (rx + wob), cy + Math.sin(a) * (ry + wob) + Math.max(0, Math.sin(a)) * i * 5]);
      }
      trace(pts, clamp(k * 1.6 - i * 0.05), col, lw);
    }
  });
}
function phone(x, y, w, h, body = '#1B1E27', screen = null) {
  shadow('rgba(0,0,0,0.45)', 40, 18); rr(x, y, w, h, 70, body); shadow('transparent', 0);
  if (screen) rr(x + 18, y + 18, w - 36, h - 36, 56, screen);
}
function finger(x, y, s = 1, rot = 0, skin = '#D69B72') {
  move(x, y, s, rot, () => { rr(-95, -110, 190, 640, 95, skin); rr(-62, -88, 124, 150, 60, '#E8B592'); });
}
function lock(x, y, s, open, col) {
  move(x, y, s, 0, (g) => {
    g.strokeStyle = col; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(-48, -10 - open * 30); g.lineTo(-48, -55 - open * 30); g.arc(0, -55 - open * 30, 48, Math.PI, TAU); g.lineTo(48, open ? -55 - open * 30 : -10); g.stroke();
    rr(-78, -20, 156, 130, 26, col); circle(0, 34, 18, '#151922'); rr(-8, 40, 16, 34, 6, '#151922');
  });
}

// ------------------------------------------------------------------ 1. a locked phone at night
function s1(t) {
  fill('#20253A', '#0E111C');
  const r = seeded(5); for (let i = 0; i < 80; i++) circle(r() * 1080, 230 + r() * 600, 1 + r() * 2.5, 'rgba(255,255,255,0.45)');
  const hit = wt('a1', 'sentuhan') + 0.15, open = inOut((t - hit - 0.35) / 0.35);
  const friend = t > st('a3') - 0.15 && t < st('a4') - 0.15;
  rise(t, 0.05, () => anton(friend ? 'BUKAN KAMU' : t > st('a4') - 0.15 ? 'KOK BISA TAHU?' : 'SATU SENTUHAN', 540, 385, 108, '#FFF6E6'));
  const shake = friend && t > wt('a3', 'ditolak') ? Math.sin(t * 50) * 14 * fade(t, wt('a3', 'ditolak') + 0.5) : 0;
  const unlocked = !friend && open > 0.5 && t < st('a3');
  phone(290 + shake, 470, 500, 880, '#05060A', unlocked ? '#2E6F8E' : '#1B2133');
  lock(540 + shake, 690, 0.9, t < st('a3') ? open : 0, friend ? '#E0604F' : '#F2EDE4');
  if (unlocked) for (let i = 0; i < 9; i++) pop(t, hit + 0.45 + i * 0.04, 400 + (i % 3) * 140, 870 + Math.floor(i / 3) * 130, () => rr(352 + (i % 3) * 140, 822 + Math.floor(i / 3) * 130, 96, 96, 24, ['#F2A33A', '#6DB8A8', '#DF6350', '#FFD27A', '#6C9FD8'][i % 5]));
  if (!unlocked) { circle(540 + shake, 1140, 92, null, friend ? '#E0604F' : '#6DD5C0', 8); print(540 + shake, 1140, 0.3, friend ? '#E0604F' : '#6DD5C0', 1, 14); }
  if (!friend && t < st('a2')) { const d = out3((t - hit + 0.6) / 0.6); finger(540, lerp(1500, 1210, d), 1, -0.12); }
  if (friend) { const u = ((t - st('a3')) % 0.7) / 0.7; finger(560 + shake, 1230 + Math.abs(u - 0.5) * 200, 1, -0.2, '#A86F4E'); }
  pill(t, wt('a2', 'detik') - 0.2, 870, 640, 300, '< 1 detik', '#FFD36B');
  if (friend) pop(t, wt('a3', 'ditolak'), 540, 900, () => { card(330, 840, 420, 120, '#E0604F'); anton('DITOLAK', 540, 928, 76, '#FFFFFF'); });
  if (t > st('a4') - 0.15) pop(t, st('a4'), 860, 900, () => { circle(860, 880, 110, '#FFD36B'); anton('?', 860, 925, 130, C.ink); });
}

// ------------------------------------------------------------------ 2. the fingertip, close up
function s2(t) {
  fill('#C9855F', '#8F5238');
  anton('UKIRAN DI JARI', 540, 385, 108, '#FFF6E6');
  const twin = t > st('b4') - 0.15 && t < st('b5') - 0.15, five = t > st('b5') - 0.15;
  if (!twin && !five) {
    rr(250, 450, 580, 1100, 290, '#E2A67F'); print(540, 850, 1.25, '#9C5B3D', clamp((t - st('b1') + 0.3) / 1.6), 12);
    alpha(between(t, st('b2'), st('b3') - 0.1), () => {
      pop(t, wt('b2', 'menonjol'), 250, 610, () => { arrow([[300, 650], [420, 760]], 1, '#FFF6E6', 9); card(70, 540, 340, 100); text('garis menonjol', 240, 604, 38, C.ink, { w: 800 }); });
      pop(t, wt('b2', 'celah'), 830, 1200, () => { arrow([[780, 1150], [660, 1010]], 1, '#FFF6E6', 9); card(700, 1160, 280, 100, '#FFD36B'); text('celah', 840, 1224, 40, C.ink, { w: 800 }); });
    });
    pill(t, wt('b3', 'kandungan') - 0.4, 540, 1270, 700, 'terbentuk sejak dalam kandungan');
  }
  if (twin) alpha(inn(t, st('b4') - 0.15), () => {
    for (const [x, col, name, rot] of [[290, '#FFF6E6', 'KEMBAR A', 0], [790, '#FFD36B', 'KEMBAR B', 2.4]]) {
      rr(x - 225, 500, 450, 700, 225, '#E2A67F'); ctx((g) => { g.translate(x, 800); g.rotate(rot); g.translate(-x, -800); print(x, 800, 0.85, '#9C5B3D', 1, 13); });
      card(x - 170, 1110, 340, 100, col); anton(name, x, 1180, 52, C.ink);
    }
    pop(t, wt('b4', 'berbeda'), 540, 800, () => { circle(540, 800, 90, '#2B1D18'); for (const y of [782, 818]) trace([[500, y], [580, y]], 1, '#FFD36B', 16); trace([[565, 750], [515, 850]], 1, '#FFD36B', 16); });
  });
  if (five) alpha(inn(t, st('b5') - 0.15), () => {
    rr(300, 880, 480, 480, 140, '#E2A67F');
    [[190, 800, -0.5], [355, 640, -0.16], [540, 590, 0], [725, 640, 0.16], [890, 800, 0.5]].forEach(([x, y, a], i) => pop(t, st('b5') + i * 0.18, x, y, () => move(x, y, 1, a, () => { rr(-78, -130, 156, 400, 78, '#E2A67F'); ctx((g) => { g.rotate(i * 1.3); print(0, 0, 0.34, '#9C5B3D', 1, 18); }); })));
  });
}

// ------------------------------------------------------------------ 3. evidence board: the minutiae
function s3(t) {
  fill('#B98A58', '#8E663D');
  const r = seeded(8); for (let i = 0; i < 700; i++) circle(r() * 1080, 220 + r() * 1180, 1 + r() * 4, 'rgba(70,42,20,0.28)');
  anton('TITIK CIRI', 540, 385, 112, '#FFF6E6');
  const zoomA = t > st('c3') - 0.15 && t < st('c4') - 0.15, zoomB = t > st('c4') - 0.15 && t < st('c5') - 0.15;
  if (!zoomA && !zoomB) {
    card(230, 450, 620, 830, '#F7F1E3', 16); circle(540, 475, 18, '#C43D2F');
    const map = t > st('c5') - 0.15;
    alpha(map ? 0.3 : 1, () => print(540, 860, 1.2, '#2F2A26', 1, 10));
    const P = [[470, 660], [640, 720], [420, 850], [560, 880], [690, 930], [460, 1040], [610, 1100], [530, 760]];
    if (map) { const k = (t - wt('c5', 'peta') + 1.2) / 1.2; [[0, 1], [1, 4], [4, 6], [6, 5], [5, 2], [2, 0], [7, 3], [3, 2], [3, 4], [7, 1], [7, 0]].forEach(([a, b], i) => trace([P[a], P[b]], clamp(k * 2 - i * 0.1), '#C43D2F', 7)); }
    P.forEach(([x, y], i) => pop(t, wt('c2', 'titik') + i * 0.12, x, y, () => { circle(x, y, 22, null, '#C43D2F', 8); if (map) { const a = i * 2.2; trace([[x, y], [x + Math.cos(a) * 46, y + Math.sin(a) * 46]], 1, '#1B2A41', 7); } }));
    alpha(t < st('c2') - 0.1 ? 1 : 0, () => pop(t, wt('c1', 'gambarnya') - 0.2, 540, 1270, () => { card(230, 1215, 620, 110, '#FFD36B'); text('bukan menghafal foto', 540, 1283, 42, C.ink, { w: 800 }); }));
    pill(t, wt('c5', 'peta'), 540, 1310, 520, 'peta titik ciri', '#FFD36B');
  } else {
    const t0 = st(zoomA ? 'c3' : 'c4') - 0.15;
    alpha(inn(t, t0), () => {
      card(120, 470, 840, 760, '#F7F1E3', 30);
      const k = clamp((t - t0) / 0.8);
      for (const dy of [-230, 230]) trace([[180, 850 + dy], [900, 850 + dy - 30]], k, '#8B8076', 38);
      if (zoomA) { trace([[180, 850], [540, 835]], k, '#2F2A26', 46); pop(t, wt('c3', 'berhenti'), 540, 835, () => circle(540, 835, 80, null, '#C43D2F', 14)); }
      else { trace([[180, 860], [500, 848], [650, 745], [900, 730]], k, '#2F2A26', 46); trace([[500, 848], [660, 945], [900, 940]], clamp(k * 2 - 0.6), '#2F2A26', 46); pop(t, wt('c4', 'bercabang'), 500, 848, () => circle(500, 848, 80, null, '#C43D2F', 14)); }
      pill(t, wt(zoomA ? 'c3' : 'c4', zoomA ? 'berhenti' : 'dua'), 540, 1290, 460, zoomA ? 'ujung garis' : 'percabangan', '#FFD36B');
    });
  }
}

// ------------------------------------------------------------------ 4. cross-section: a capacitive sensor
function s4(t) {
  fill('#102A43', '#081524');
  anton('SENSOR LISTRIK', 540, 385, 108, '#FFF6E6');
  const picture = t > st('d4') - 0.15;
  const N = 15, X = (i) => 85 + i * 65, depth = (i) => (i % 4 < 2 ? 0 : 1);
  if (!picture) {
    const press = out3((t - st('d3') + 0.2) / 0.8), skinY = lerp(560, 700, press);
    ctx((g) => {
      g.fillStyle = '#D69B72'; g.beginPath(); g.moveTo(40, 450); g.lineTo(1040, 450); g.lineTo(1040, skinY + 40);
      for (let x = 1040; x >= 40; x -= 10) { const u = (x - 85) / 65; g.lineTo(x, skinY + 40 + 55 * Math.cos((u - 0.5) * (TAU / 4))); }
      g.closePath(); g.fill();
    });
    text('kulit jarimu', 540, skinY - 70, 40, '#4A2A1C', { w: 800 });
    rr(40, 840, 1000, 34, 10, '#9FB7CE'); text('permukaan sensor', 540, 925, 32, '#9FB7CE', { w: 700 });
    for (let i = 0; i < N; i++) {
      const near = depth(i) === 0;
      pop(t, wt('d2', 'ribuan') + i * 0.05, X(i), 1010, () => { rr(X(i) - 26, 960, 52, 100, 10, '#26476B'); const q = near ? lerp(0.25, 0.95, press) : 0.25; rr(X(i) - 20, 1054 - 88 * q, 40, 88 * q, 6, near && press > 0.5 ? '#FFD36B' : '#6DB8A8'); });
    }
    alpha(between(t, st('d1'), st('d2') - 0.1), () => pill(t, wt('d1', 'sekecil') - 0.3, 540, 1210, 640, 'garisnya kurang dari 1 mm'));
    alpha(between(t, st('d2'), st('d3') - 0.1), () => pill(t, wt('d2', 'penampung'), 540, 1210, 720, 'ribuan kapasitor mini', '#FFD36B'));
    alpha(between(t, st('d3'), st('d4') - 0.1), () => { pill(t, wt('d3', 'menyentuh'), 300, 1210, 430, 'garis: dekat', '#FFD36B'); pill(t, wt('d3', 'celahnya'), 780, 1210, 430, 'celah: jauh', '#9ED8D0'); });
  } else {
    alpha(inn(t, st('d4') - 0.15), () => {
      const cell = 24, cx = 540, cy = 860, scan = clamp((t - st('d4')) / 2.2);
      card(150, 460, 780, 800, '#0B1C30', 30);
      for (let i = -14; i <= 14; i++) for (let j = -15; j <= 15; j++) {
        const x = cx + i * cell, y = cy + j * cell, d = Math.hypot(i * cell, j * cell * 0.8);
        if (Math.hypot(i / 14, j / 15.5) > 1 || (j + 15) / 30 > scan) continue;
        const ridge = Math.sin(d / 11 + Math.atan2(j, i) * 0.9) > 0;
        rr(x - 10, y - 10, 20, 20, 4, ridge ? '#FFD36B' : '#1F4266');
      }
      const sy = 860 - 372 + scan * 744; if (scan < 1) trace([[170, sy], [910, sy]], 1, '#6DD5C0', 8);
    });
    alpha(between(t, st('d4'), st('d5') - 0.1), () => pill(t, wt('d4', 'gambar'), 540, 1310, 620, 'muatan jadi gambar'));
    pill(t, wt('d5', 'listrik') - 0.3, 540, 1310, 620, 'tanpa kamera', '#FFD36B');
  }
}

// ------------------------------------------------------------------ 5. under the screen: light, then sound
function s5(t) {
  const sonic = t > st('e3') - 0.15;
  fill(sonic ? '#3B2463' : '#123F3A', sonic ? '#1D1136' : '#08201E');
  anton('DI BAWAH LAYAR', 540, 385, 108, '#FFF6E6');
  // side view of the phone: glass on top, sensor underneath
  rr(455, 450, 170, 248, [20, 20, 85, 85], '#D69B72'); rr(490, 572, 100, 104, 48, '#E8B592');
  rr(90, 700, 900, 70, 20, '#BFE3F5'); text('kaca layar', 120, 746, 30, '#1B2A41', { al: 'left', w: 800 });
  rr(90, 770, 900, 110, 0, '#2A3142');
  rr(400, 1030, 280, 110, 20, sonic ? '#B69CF0' : '#6DD5C0'); text(sonic ? 'ultrasonik' : 'kamera kecil', 540, 1098, 34, C.ink, { w: 800 });
  if (!sonic) {
    const lit = inn(t, wt('e2', 'layar') - 0.2, 0.3);
    alpha(lit, () => { for (let i = 0; i < 7; i++) { const x = 330 + i * 70; rr(x - 18, 790, 36, 70, 10, '#FFF1B8'); arrow([[x, 790], [540 + (x - 540) * 0.45, 712]], 1, 'rgba(255,241,184,0.85)', 6); } });
    const back_ = clamp((t - wt('e2', 'memotret') + 0.2) / 0.6);
    for (const d of [-90, 0, 90]) arrow([[540 + d, 780], [540 + d * 0.3, 1020]], back_, '#FFD36B', 9);
    alpha(between(t, st('e1'), st('e2') - 0.1), () => pill(t, wt('e1', 'layar'), 540, 1250, 640, 'sensor tersembunyi'));
    pill(t, wt('e2', 'memotret'), 540, 1250, 640, 'optik = memotret cahaya', '#FFD36B');
  } else {
    const out = (t * 0.9) % 1;
    for (let i = 0; i < 4; i++) { const u = (out + i / 4) % 1; ctx((g) => { g.strokeStyle = `rgba(182,156,240,${1 - u})`; g.lineWidth = 9; g.beginPath(); g.arc(540, 1040, 40 + u * 300, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); }); }
    if (t > wt('e4', 'pantulan') - 0.2) for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; ctx((g) => { g.strokeStyle = `rgba(255,211,107,${1 - u})`; g.lineWidth = 9; g.beginPath(); g.arc(540, 700, 30 + u * 270, Math.PI * 0.27, Math.PI * 0.73); g.stroke(); }); }
    alpha(between(t, st('e3'), st('e4') - 0.1), () => pill(t, wt('e3', 'suara'), 540, 1250, 660, 'suara di luar pendengaran'));
    alpha(between(t, st('e4'), st('e5') - 0.1), () => pill(t, wt('e4', 'dimensi') - 0.4, 540, 1250, 520, 'peta 3D', '#FFD36B'));
    pill(t, wt('e5', 'lembap') - 0.3, 540, 1250, 660, 'lebih tahan jari lembap', '#9EE6B8');
  }
}

// ------------------------------------------------------------------ 6. the secure vault inside the chip
function s6(t) {
  fill('#E9E4D8', '#CFC8B7');
  const ink = '#1B2A41';
  anton('BRANKAS RAHASIA', 540, 385, 104, ink);
  if (t < st('f2') - 0.15) {
    const n = clamp((t - st('f1')) / 3.2), done = Math.round(n * 100);
    phone(290, 470, 500, 830, ink, '#24344F');
    print(540, 800, 0.8, '#46597A', 1, 13);
    ctx((g) => { g.beginPath(); g.rect(300, 800 + 230 - 460 * n, 480, 460 * n); g.clip(); print(540, 800, 0.8, '#6DD5C0', 1, 13); });
    text(`${done}%`, 540, 1120, 60, '#FFF6E6', { w: 800 }); text('angkat, lalu tempel lagi', 540, 1190, 32, '#B9C6DA', { w: 600 });
    finger(540, 1330 + Math.abs(Math.sin(t * 3.4)) * 90, 0.85, -0.1);
  } else if (t < st('f4') - 0.15) {
    const k = inOut((t - wt('f2', 'angka') + 0.3) / 0.8), inside = inOut((t - wt('f3', 'dikunci')) / 0.8);
    // chip with a vault
    rr(230, 870, 620, 450, 40, '#2B303A'); for (let i = 0; i < 8; i++) { rr(262 + i * 74, 845, 30, 30, 6, '#9AA3B2'); rr(262 + i * 74, 1315, 30, 30, 6, '#9AA3B2'); }
    rr(300, 930, 480, 330, 28, '#E4A62E'); rr(322, 952, 436, 286, 20, '#3A2F1B'); text('RUANG AMAN', 540, 1215, 34, '#FFD36B', { w: 800, ls: 3 });
    alpha(1 - k, () => print(540, 630, 0.6, ink, 1, 14));
    alpha(k, () => move(540, lerp(640, 1060, inside), lerp(1, 0.72, inside), 0, () => {
      card(-260, -150, 520, 300, '#FFFFFF');
      const r = seeded(77); for (let row = 0; row < 4; row++) text(Array.from({ length: 4 }, () => String(Math.floor(r() * 900) + 100)).join('  '), 0, -82 + row * 50, 40, ink, { f: 'M', w: 700 });
      text('templat', 0, 132, 30, '#5A6070', { w: 700 });
    }));
    pop(t, wt('f3', 'dikunci') + 0.8, 880, 830, () => { circle(880, 830, 84, '#2E7D5B'); lock(880, 824, 0.6, 0, '#FFF6E6'); });
  } else {
    const ans = t > wt('f5', 'cocok') - 0.2;
    card(90, 520, 360, 420, ink); lock(270, 700, 0.95, 0, '#FFD36B'); text('ruang aman', 270, 880, 34, '#FFF6E6', { w: 800 });
    card(630, 520, 360, 420, '#FFFFFF'); rr(720, 580, 180, 180, 44, '#6C9FD8'); anton('Rp', 810, 705, 92, '#FFFFFF'); text('aplikasi bank', 810, 880, 34, ink, { w: 800 });
    trace([[450, 730], [630, 730]], 1, '#8B8578', 10, [18, 16]);
    alpha(between(t, st('f4'), st('f5') - 0.1), () => { print(270, 1110, 0.42, ink, 1, 15); arrow([[400, 1110], [640, 1110]], 1, '#8B8578', 14); pop(t, wt('f4', 'tidak'), 540, 1110, () => cross(540, 1110, 70, '#D1493B')); pill(t, wt('f4', 'jarimu'), 540, 1290, 720, 'sidik jari tidak dikirim', '#FFD36B'); });
    if (ans) { const u = out3((t - wt('f5', 'cocok')) / 0.7); pop(t, wt('f5', 'cocok') - 0.1, lerp(360, 720, u), 1110, () => { const x = lerp(360, 720, u); card(x - 150, 1040, 300, 140, '#2E9E6B'); anton('COCOK', x, 1137, 72, '#FFFFFF'); }); pill(t, wt('f5', 'tidak'), 540, 1310, 620, 'jawabannya: ya / tidak'); }
  }
}

// ------------------------------------------------------------------ 7. the matching lab
function s7(t) {
  fill('#0E1F1B', '#06110F');
  for (let x = 0; x <= 1080; x += 60) trace([[x, 220], [x, 1400]], 1, 'rgba(109,213,192,0.10)', 2);
  for (let y = 220; y <= 1400; y += 60) trace([[0, y], [1080, y]], 1, 'rgba(109,213,192,0.10)', 2);
  anton('MENCOCOKKAN', 540, 385, 108, '#FFF6E6');
  const P = [[-150, -170], [90, -200], [170, -40], [-40, -20], [-190, 60], [110, 110], [-70, 200], [160, 230]];
  if (t < st('g3') - 0.15) {
    const k = inOut((t - wt('g1', 'dibandingkan') + 0.5) / 1.4);
    card(140, 460, 800, 620, '#10302A', 30);
    P.forEach(([x, y], i) => { circle(540 + x, 770 + y, 30, null, '#6DD5C0', 8); const off = (i % 2 ? 1 : -1) * 9, dx = lerp(230, off, k), dy = lerp(-60 + i * 12, off * 0.6, k); if (i < 7 || k < 0.6) circle(540 + x + dx, 770 + y + dy, 14, '#FFD36B'); });
    pill(t, st('g1') + 0.2, 320, 1145, 380, 'templat', '#6DD5C0'); pill(t, wt('g1', 'baru'), 760, 1145, 380, 'peta baru', '#FFD36B');
    if (t > st('g2') - 0.15) alpha(inn(t, st('g2') - 0.15), () => {
      const v = lerp(0, 0.86, inOut((t - st('g2')) / 1.2));
      rr(140, 1250, 800, 40, 20, '#23443D'); rr(140, 1250, 800 * v, 40, 20, v > 0.7 ? '#2E9E6B' : '#E4A62E'); trace([[140 + 800 * 0.7, 1230], [140 + 800 * 0.7, 1310]], 1, '#FFF6E6', 6);
      text('batas cukup mirip', 140 + 800 * 0.7, 1352, 30, '#FFF6E6', { w: 700 });
    });
  } else if (t < st('g4') - 0.15) {
    alpha(inn(t, st('g3') - 0.15), () => {
      const r = seeded(3); for (let i = 0; i < 700; i++) { const x = 140 + (i % 35) * 23.5, y = 500 + Math.floor(i / 35) * 23.5; alpha(clamp((t - st('g3')) * 2 - r()), () => circle(x, y, 8, i === 367 ? '#FF6B57' : '#3E6B60')); }
      pop(t, wt('g3', '150000') - 0.2, 540, 1120, () => { card(170, 1010, 740, 230, '#FFF6E6'); anton('< 1 : 50.000', 540, 1150, 120, C.ink); text('klaim Apple untuk Touch ID, satu jari', 540, 1205, 32, '#5A6070', { w: 700 }); });
    });
  } else {
    alpha(inn(t, st('g4') - 0.15), () => {
      phone(290, 460, 500, 860, '#05060A', '#1B2133');
      text('Masukkan PIN', 540, 610, 46, '#FFF6E6', { w: 800 });
      for (let i = 0; i < 4; i++) circle(450 + i * 60, 680, 16, t > wt('g4', 'pin') + i * 0.12 ? '#FFD36B' : null, '#FFD36B', 5);
      for (let i = 0; i < 9; i++) { const x = 405 + (i % 3) * 135, y = 800 + Math.floor(i / 3) * 135; circle(x, y, 52, '#2D364F'); text(String(i + 1), x, y + 16, 46, '#FFF6E6', { w: 700 }); }
    });
  }
}

// ------------------------------------------------------------------ 8. water on the finger
function drop(x, y, s, col = '#8FD3FF') { move(x, y, s, 0, (g) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(26, -10, 34, 8, 34, 20); g.arc(0, 20, 34, 0, Math.PI); g.bezierCurveTo(-34, 8, -26, -10, 0, -46); g.fill(); circle(-12, 16, 9, '#FFFFFF'); }); }
function s8(t) {
  fill('#3C8DBC', '#1D5679');
  anton('JARI BASAH', 540, 385, 112, '#FFF6E6');
  const r = seeded(12); for (let i = 0; i < 14; i++) { const x = 60 + r() * 960, v = 90 + r() * 130; drop(x, 430 + ((r() * 900 + t * v) % 900), 0.45 + r() * 0.3, 'rgba(190,232,255,0.35)'); }
  if (t < st('h3') - 0.15) {
    const flood = inOut((t - wt('h2', 'mengisi') + 0.2) / 1.0);
    card(90, 500, 900, 640, '#FFF6E6', 30);
    // cross-section: ridges and valleys, then water fills the valleys
    ctx((g) => { g.fillStyle = '#D69B72'; g.beginPath(); g.moveTo(130, 560); g.lineTo(950, 560); for (let x = 950; x >= 130; x -= 8) g.lineTo(x, 800 + 90 * Math.cos(((x - 130) / 205) * TAU)); g.closePath(); g.fill(); });
    ctx((g) => { g.beginPath(); g.moveTo(130, 890); for (let x = 130; x <= 950; x += 8) g.lineTo(x, Math.max(800 + 90 * Math.cos(((x - 130) / 205) * TAU), lerp(890, 712, flood))); g.lineTo(950, 890); g.closePath(); g.fillStyle = '#5BB7EC'; g.fill(); });
    rr(130, 890, 820, 40, 10, '#2B303A'); text('sensor', 540, 985, 34, C.ink, { w: 800 });
    pill(t, wt('h1', 'ditolak') - 0.2, 540, 1060, 460, 'DITOLAK', '#E0604F', '#FFFFFF');
    pill(t, wt('h2', 'sulit'), 540, 1240, 760, 'garis dan celah tampak sama', '#FFD36B');
  } else {
    const other = t > st('h4') - 0.15;
    if (!other) [['keringkan jari', 'keringkan'], ['bersihkan sensor', 'bersihkan'], ['coba lagi', 'coba']].forEach(([label, w], i) => {
      const y = 600 + i * 230;
      pop(t, wt('h3', w) - 0.1, 540, y, () => { card(110, y - 90, 860, 180); circle(230, y, 58, '#2E9E6B'); check(230, y + 2, 60, '#FFFFFF', (t - wt('h3', w)) * 3); text(label, 600, y + 17, 50, C.ink, { w: 800 }); });
    });
    else alpha(inn(t, st('h4') - 0.15), () => {
      card(90, 480, 900, 700, '#FFF6E6', 30); text('Sidik jari terdaftar', 540, 580, 44, C.ink, { w: 800 });
      ['Jari 1', 'Jari 1 (lagi)'].forEach((name, i) => pop(t, st('h4') + 0.2 + i * 0.7, 540, 740 + i * 200, () => { const y = 740 + i * 200; rr(140, y - 80, 800, 160, 30, i ? '#FFE7A8' : '#E6EEF5'); print(240, y, 0.24, C.ink, 1, 18); text(name, 560, y + 16, 46, C.ink, { w: 800 }); }));
      pill(t, wt('h4', 'lagi') - 0.2, 540, 1290, 720, 'peluang dikenali lebih besar', '#FFD36B');
    });
  }
}

// ------------------------------------------------------------------ 9. the archive
function s9(t) {
  fill('#EBDDBB', '#CDB98C');
  const ink = '#2B2116';
  const r = seeded(21); for (let i = 0; i < 900; i++) circle(r() * 1080, 220 + r() * 1180, r() * 2.2, 'rgba(90,60,30,0.22)');
  trace([[60, 248], [1020, 248]], 1, ink, 6); anton('ARSIP LAMA', 540, 385, 112, ink); trace([[60, 420], [1020, 420]], 1, ink, 3);
  if (t < st('i3') - 0.15) {
    alpha(t < st('i2') - 0.15 ? 1 : 0, () => { card(290, 500, 500, 700, '#F7EED6', 12); print(540, 830, 0.95, '#3A2C1C', clamp((t - st('i1') + 0.3) / 1.6), 11); hand('pola yang lama diteliti', 540, 1160, 52, '#8E2E25'); });
    [['1880', 'Henry Faulds', 'menulis di jurnal Nature', wt('i2', '1880')], ['1892', 'Francis Galton', 'buku "Finger Prints"', wt('i4', '1892')]].forEach(([year, name, note, t0], i) => {
      const y = 610 + i * 330;
      pop(t, t0 - 0.2, 540, y, () => move(540, y, 1, i ? 0.015 : -0.015, () => { card(-450, -130, 900, 260, '#F7EED6', 14); anton(year, -270, 40, 120, '#8E2E25'); text(name, -80, -12, 48, ink, { al: 'left', w: 800 }); text(note, -80, 52, 34, '#6A5A44', { al: 'left', w: 600 }); }));
    });
  } else alpha(inn(t, st('i3') - 0.15), () => {
    // the print turns into a key
    print(330, 820, 0.85, '#3A2C1C', 1, 12);
    pop(t, wt('i3', 'kunci') - 0.1, 780, 820, () => { circle(780, 720, 110, null, '#8E2E25', 40); rr(755, 830, 50, 300, 20, '#8E2E25'); rr(800, 1010, 80, 40, 10, '#8E2E25'); rr(800, 1080, 60, 40, 10, '#8E2E25'); });
    pill(t, wt('i3', 'sakumu') - 0.2, 540, 1260, 620, 'kunci di sakumu', '#8E2E25', '#FFF6E6');
  });
}

// ------------------------------------------------------------------ 10. recap on the chalkboard
function s10(t) {
  fill('#2F3A52', '#1C2438');
  rr(16, 230, 1048, 1150, 30, null, '#8A93AC', 8);
  const chalk = '#F2F1E8', yellow = '#FFE08A';
  hand('Ingat ya...', 80, 365, 120, yellow, 'left');
  alpha(fade(t, st('j3') - 0.2), () => {
    pop(t, wt('j1', 'pin') - 0.2, 540, 600, () => { card(200, 500, 680, 210); anton('PIN YANG KUAT', 540, 590, 70, C.ink); for (let i = 0; i < 6; i++) circle(390 + i * 60, 650, 18, C.ink); });
    pop(t, wt('j2', 'diganti') - 0.2, 290, 950, () => { card(90, 800, 400, 330, '#DDF2E4'); hand('PIN', 290, 900, 100, C.ink); hand('bisa diganti', 290, 990, 56, C.ink); circle(290, 1060, 44, '#2E9E6B'); check(290, 1062, 46, '#FFFFFF', 1); });
    pop(t, wt('j2', 'sidik') - 0.1, 790, 950, () => { card(590, 800, 400, 330, '#F8DDD8'); print(790, 920, 0.3, C.ink, 1, 16); hand('tidak bisa', 790, 1050, 56, C.ink); cross(790, 1095, 20, '#D1493B'); });
  });
  if (t > st('j3') - 0.2) alpha(inn(t, st('j3') - 0.2), () => {
    hand('Jari mana yang kamu pakai?', 540, 500, 74, chalk);
    [['jempol', 290, 660, '#FF9C8A'], ['telunjuk', 770, 690, yellow], ['tengah', 320, 870, '#9EE6B8'], ['kelingking', 760, 890, '#A9D4FF']].forEach(([s, x, y, c], i) => pop(t, st('j3') + 0.2 + i * 0.22, x, y, () => move(x, y, 1, (i % 2 ? 1 : -1) * 0.04, () => { rr(-165, -78, 330, 150, 30, null, c, 7); hand(s, 0, 24, 82, c); })));
    pop(t, wt('j3', 'komentar'), 540, 1070, () => hand('tulis di kolom komentar!', 540, 1085, 70, chalk));
    pop(t, st('j4'), 540, 1240, () => { card(280, 1180, 520, 120, '#D1493B'); anton('SUBSCRIBE', 540, 1265, 70, '#FFFFFF'); });
  });
}

// ------------------------------------------------------------------ recorded sound effects
const events = [
  ['shutter', wt('a1', 'sentuhan') + 0.5], ['thump', wt('a3', 'ditolak')], ['pop', st('a4')],
  ['paper', st('b1') - 0.2, 0.8], ['popin', wt('b2', 'menonjol')], ['popin', wt('b2', 'celah')], ['pop', wt('b4', 'berbeda')], ['pop', st('b5')],
  ['pop', wt('c2', 'titik')], ['click', wt('c3', 'berhenti')], ['click', wt('c4', 'bercabang')], ['swish2', wt('c5', 'peta') - 0.8, 0.7],
  ['popin', wt('d2', 'ribuan')], ['tick', wt('d3', 'menyentuh')], ['swish1', st('d4'), 0.7], ['pop', wt('d5', 'listrik') - 0.3],
  ['glass', wt('e2', 'layar')], ['shutter', wt('e2', 'memotret')], ['bell', wt('e3', 'suara'), 0.6], ['popin', wt('e4', 'dimensi') - 0.4], ['drop', wt('e5', 'lembap') - 0.3],
  ['tick', st('f1') + 0.4], ['card1', wt('f2', 'angka') - 0.3], ['thump', wt('f3', 'dikunci') + 0.8], ['click', wt('f4', 'tidak')], ['pop', wt('f5', 'cocok') - 0.1],
  ['swish2', wt('g1', 'dibandingkan') - 0.4, 0.7], ['bell', wt('g2', 'mirip')], ['popin', wt('g3', '150000') - 0.2], ['click', wt('g4', 'pin')],
  ['drop', wt('h2', 'mengisi')], ['pop', wt('h3', 'keringkan')], ['pop', wt('h3', 'bersihkan')], ['pop', wt('h3', 'coba')], ['popin', st('h4') + 0.2],
  ['paper', st('i1') - 0.2], ['card1', wt('i2', '1880') - 0.2], ['card2', wt('i4', '1892') - 0.2], ['bell', wt('i3', 'kunci'), 0.7],
  ['flip', st('j1') - 0.4], ['card1', wt('j2', 'diganti') - 0.2], ['card2', wt('j2', 'sidik') - 0.1], ['popin', wt('j3', 'komentar')], ['bell', st('j4')],
];

const themes = [{ cut: 'iris' }, { cut: 'zoom' }, { cut: 'wipe' }, { cut: 'push' }, { cut: 'down' }, { light: true, cut: 'up' }, { cut: 'iris' }, { cut: 'wipe' }, { light: true, cut: 'push' }, { cut: 'zoom' }];
await E.run({ K, scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], label: 'SIDIK JARI', events, themes });
