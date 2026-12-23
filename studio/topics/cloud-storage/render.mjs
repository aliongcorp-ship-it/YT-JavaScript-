// Cloud Storage: eight scenes on the JavaScript-28 motion engine.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from '../../motion/engine.mjs';
import * as M from '../../motion/models.mjs';
import * as GL from '../../motion/globe.mjs';

const { C, TAU, alpha, at, rise, pop, rr, card, chip, text, circle, glow, lin, rgba, lerp, clamp, ease, expo, smooth, inOut, inn, out, headline, trace, backdrop, floorGrid, check } = E;
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, wt, en } = K;
const G = () => E.g;

function cloud(x, y, s, a = 1) {
  alpha(a, () => at(x, y, s, 0, () => {
    const g = G(); glow(0, 0, 360, 'rgba(120,180,255,0.28)');
    g.save(); g.shadowColor = 'rgba(120,180,255,0.8)'; g.shadowBlur = 40; g.fillStyle = lin(0, -150, 0, 110, ['#F4F8FF', '#8FB4EA', '#4A6FB0']);
    g.beginPath(); for (const [cx, cy, r] of [[-170, 30, 80], [-70, -40, 115], [70, -20, 100], [175, 35, 75]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, TAU); }
    g.roundRect(-170, 20, 345, 90, 45); g.fill(); g.restore();
  }));
}
function gallery(w, h, t) {
  rr(0, 0, w, h, 0, '#0B0F18'); text('Galeri', 28, 112, 36, C.cream, { al: 'left', w: 800 });
  const s = (w - 60) / 3;
  for (let i = 0; i < 12; i++) M.photo(20 + (i % 3) * (s + 10) + s / 2, 150 + Math.floor(i / 3) * (s + 10) + s / 2, s, s);
}
const link = (a, b, t, col, k = 1, n = 3) => {
  trace([a, b], k, rgba(col, 0.55), 4);
  if (k >= 1) for (let i = 0; i < n; i++) { const p = (t * 0.6 + i / n) % 1; const x = lerp(a[0], b[0], p), y = lerp(a[1], b[1], p); glow(x, y, 34, rgba(col, 0.9)); circle(x, y, 6, '#fff'); }
};

// 1 — the question
function s1(t) {
  backdrop(t, { top: '#050A1C', mid: '#14284A', key: C.blue, fill: C.violet, gy: 560 });
  floorGrid(t, 1100, C.blue, 0.2);
  const k = expo(t / 1.2), cy = 500 + Math.sin(t * 0.9) * 12;
  cloud(540, lerp(250, cy, k), 1.15, 1 - 0.7 * inn(t, wt('a2', 'mana') - 0.3, 0.4));
  M.phone(540, lerp(1500, 1040, k), 340, 620, (w, h) => gallery(w, h, t), { ry: Math.sin(t * 0.7) * 0.28, rx: 0.08 });
  for (let i = 0; i < 4; i++) {
    const p = ((t - 0.4) * 0.45 + i / 4) % 1; if (t < 0.4) break;
    const x = 540 + Math.sin(i * 2.4 + p * 3) * 170, y = lerp(860, cy + 40, p);
    alpha(Math.sin(p * Math.PI), () => at(x, y, 1 - p * 0.45, Math.sin(i + t) * 0.18, () => M.photo(0, 0, 150, 150)));
  }
  pop(t, wt('a2', 'mana') - 0.25, 540, cy, () => { headline(t, wt('a2', 'mana') - 0.25, 'DI MANA?', 540, cy + 40, 150, { c0: C.cream, c1: C.gold }); });
  pop(t, wt('a1', 'awan') - 0.1, 540, 320, () => chip('"DISIMPAN DI AWAN"', 540, 320, C.blue, 32));
}

// 2 — the data centre
function s2(t, lt) {
  backdrop(t, { top: '#04070E', mid: '#0E2030', key: C.teal, fill: C.blue, gy: 700, stars: 0.5 });
  floorGrid(t, 900, C.teal, 0.28);
  const sw = st('b2') - 0.1;
  alpha(out(t, sw - 0.1, 0.25), () => {
    const k = expo((t - wt('b1', 'komputer') + 0.3) / 1);
    cloud(540, lerp(640, 430, k), 1.1 - 0.5 * k, 1 - 0.55 * k);
    alpha(1 - k * 2, () => trace([[400, 520], [680, 760]], inn(t, wt('b1', 'bukan'), 0.4), C.red, 18));
    rise(t, wt('b1', 'komputer') - 0.2, () => M.building(540, 930, t, { s: 2.3 }), 200);
    pop(t, wt('b1', 'pusat') - 0.1, 540, 1290, () => chip('PUSAT DATA (DATA CENTER)', 540, 1290, C.teal, 32));
  });
  alpha(inn(t, sw, 0.3), () => {
    const push = inOut((t - sw) / 5);
    for (const [x, s, ry, seed] of [[140, 0.86, 0.55, 3], [940, 0.86, -0.55, 4], [310, 1.02, 0.35, 1], [770, 1.02, -0.35, 2], [540, 1.18, 0, 5]])
      rise(t, sw + Math.abs(x - 540) / 2200, () => M.rack(x, 800, t, { ry: ry * (1 - push * 0.3), s: s * (1 + push * 0.07), seed }), 140);
    pop(t, wt('b2', 'rak') - 0.1, 540, 390, () => chip('RAK SERVER', 540, 390, C.amb, 34));
    const tile = (x, t0, a, b) => pop(t, t0 - 0.15, x + 210, 1250, () => { card(x, 1180, 420, 160, 30, { accent: C.teal }); text(a, x + 210, 1262, 60, C.teal, { w: 800 }); text(b, x + 210, 1310, 25, C.mute, { ls: 3 }); });
    tile(90, wt('b2', 'hard'), 'HDD', 'piringan magnetik'); tile(570, wt('b2', 'ssd'), 'SSD', 'chip memori flash');
  });
}

// 3 — the journey
function s3(t, lt) {
  backdrop(t, { top: '#03050F', mid: '#0B1735', key: C.blue, fill: C.teal, gy: 700, stars: 1.2 });
  const sw = st('c_2') - 0.1;
  alpha(out(t, sw - 0.1, 0.25), () => {
    M.phone(230, 860, 260, 500, (w, h) => { gallery(w, h, t); rr(20, h - 110, w - 40, 70, 35, C.blue); text('Unggah ↑', w / 2, h - 63, 30, '#fff', { w: 800 }); }, { ry: 0.32, rx: 0.05 });
    rise(t, wt('c_1', 'foto') - 0.2, () => M.rack(900, 850, t, { s: 0.8, ry: -0.4 }), 80);
    link([370, 850], [800, 850], t, C.teal, inn(t, wt('c_1', 'mengunggah'), 0.6), 4);
    pop(t, wt('c_1', 'dienkripsi') - 0.2, 580, 720, () => { card(505, 640, 150, 150, 40, { accent: C.amb }); M.lock(580, 710, 1.5); });
    pop(t, wt('c_1', 'dienkripsi'), 540, 1280, () => chip('TERENKRIPSI DALAM PERJALANAN', 540, 1280, C.teal, 30));
    rise(t, st('c_1') - 0.2, () => headline(t, st('c_1') - 0.2, 'TOMBOL UNGGAH', 540, 420, 82), 0);
  });
  alpha(inn(t, sw, 0.35), () => {
    const view = { lon0: 100 + (t - sw) * 4, tilt: 4 }, R = 400 * (0.75 + 0.25 * expo((t - sw) / 1.4)), cy = 790;
    GL.globe(540, cy, R, view);
    const jkt = [106.8, -6.2], dest = [[103.8, 1.35], [139.7, 35.7]], k = inn(t, wt('c_2', 'melintasi') - 0.3, 1.4);
    GL.arc(jkt, dest[0], 540, cy, R, view, k, C.teal, t, 0.08); GL.arc(dest[0], dest[1], 540, cy, R, view, clamp(k * 2 - 1), C.amb, t, 0.14);
    for (const [ll, col] of [[jkt, C.blue], [dest[1], C.amb]]) { const [x, y, z] = GL.project(ll[0], ll[1], 540, cy, R, view); if (z < 0) { glow(x, y, 50, rgba(col, 0.9)); circle(x, y, 11, '#fff'); } }
    rise(t, wt('c_2', 'kabel') - 0.2, () => {
      card(90, 1180, 900, 180, 34, { accent: C.teal });
      text('±99%', 310, 1302, 90, C.teal, { w: 800, glow: 18 });
      text('lalu lintas internet antarnegara', 500, 1258, 28, C.cream, { al: 'left' }); text('lewat kabel bawah laut (ITU)', 500, 1305, 28, C.mute, { al: 'left' });
    }, 80);
    rise(t, sw, () => text('ILUSTRASI RUTE', 540, 355, 24, C.mute, { ls: 6 }), 10);
  });
}

// 4 — split and lock
function s4(t, lt) {
  backdrop(t, { top: '#0B0714', mid: '#21163A', key: C.violet, fill: C.amb, gy: 700, stars: 0.8 });
  floorGrid(t, 1120, C.violet, 0.2);
  const split = inOut((t - wt('d1', 'dipecah') + 0.2) / 1.1), lk = wt('d2', 'dikunci');
  const cols = [C.blue, C.teal, C.amb, C.violet];
  pop(t, st('d1') - 0.4, 540, 800, () => {
    alpha(1 - clamp(split * 2), () => at(540, 800, 1, Math.sin(t) * 0.03, () => M.photo(0, 0, 560, 560)));
    for (let i = 0; i < 9 && split > 0; i++) {
      const ix = (i % 3) - 1, iy = Math.floor(i / 3) - 1, x = 540 + ix * lerp(185, 305, split), y = 800 + iy * lerp(185, 275, split) + Math.sin(t * 1.5 + i) * 9 * split;
      alpha(split * 3, () => M.chunk(x, y, 1.55, cols[i % 4], t + i, inn(t, lk + i * 0.11, 0.3)));
      if (t > lk + i * 0.11 + 0.2) alpha(inn(t, lk + i * 0.11 + 0.2, 0.3), () => { card(x - 70, y + 88, 140, 44, 22, { accent: cols[i % 4] }); text('kunci ' + String(i + 1).padStart(2, '0'), x, y + 118, 23, C.cream, { f: 'M' }); });
    }
  });
  headline(t, wt('d1', 'dipecah') - 0.3, 'DIPECAH', 540, 380, 110);
  rise(t, wt('d2', 'aes') - 0.2, () => { card(210, 1260, 660, 120, 60, { accent: C.amb }); text('AES-256', 540, 1343, 68, C.gold, { f: 'M', w: 800, glow: 18 }); }, 60);
}

// 5 — replication across zones
function s5(t, lt) {
  backdrop(t, { top: '#04100F', mid: '#0C2A2C', key: C.teal, fill: C.blue, gy: 700, stars: 0.5 });
  floorGrid(t, 620, C.teal, 0.3, 0.15);
  const P = [[540, 560], [245, 1030], [835, 1030]], down = t > wt('e2', 'bermasalah') - 0.15, t3 = wt('e1', '3');
  [[0, 1], [0, 2], [1, 2]].forEach(([a, b], i) => { const dead = down && (a === 1 || b === 1); link(P[a], P[b], t, dead ? C.red : C.teal, inn(t, t3 - 0.3 + i * 0.2, 0.6), dead ? 0 : 2); });
  P.forEach(([x, y], i) => {
    const dead = down && i === 1, t0 = i ? t3 - 0.2 + i * 0.2 : st('e1') - 0.2;
    pop(t, t0, x, y, () => {
      M.building(x + (dead ? Math.sin(t * 40) * 3 : 0), y, t, { s: 1.45, lit: !dead, label: 'ZONA ' + 'ABC'[i], col: C.teal });
      alpha(inn(t, t0 + 0.4, 0.3), () => { circle(x + 140, y - 130, 54, 'rgba(8,14,18,0.95)', dead ? C.red : C.teal, 4); at(x + 140, y - 130, 0.42, 0, () => M.photo(0, 0, 150, 150)); if (dead) trace([[x + 105, y - 165], [x + 175, y - 95]], 1, C.red, 9); });
    });
  });
  rise(t, wt('e1', 'berkilometer') - 0.3, () => chip('TERPISAH BERKILOMETER', 540, 830, C.amb, 28), 30);
  rise(t, wt('e1', 's3') - 0.2, () => text('AMAZON S3 STANDARD', 540, 355, 36, C.cream, { w: 800, ls: 6 }), 20);
  pop(t, wt('e2', 'salinan') - 0.1, 540, 1310, () => { card(220, 1260, 640, 100, 50, { accent: C.teal }); check(290, 1310, 40, C.teal, inn(t, wt('e2', 'salinan'), 0.4)); text('SALINAN LAIN TETAP ADA', 570, 1323, 34, C.cream, { w: 800 }); });
}

// 6 — eleven nines
function s6(t, lt) {
  backdrop(t, { top: '#0C0906', mid: '#2A1D0E', key: C.amb, fill: C.violet, gy: 620, stars: 1 });
  const g = G(), sw = st('f2') - 0.1;
  alpha(out(t, sw - 0.1, 0.25), () => {
    headline(t, st('f1') - 0.3, '99,999999999%', 540, 700, 108, { c0: C.gold, c1: '#D9771B' });
    rise(t, st('f1'), () => text('DAYA TAHAN DATA (RANCANGAN)', 540, 775, 30, C.cream, { ls: 5 }), 20);
    for (let i = 0; i < 11; i++) pop(t, wt('f1', 'daya') + i * 0.08, 100 + i * 88, 980, () => { card(62 + i * 88, 920, 76, 120, 18, { accent: C.amb }); text('9', 100 + i * 88, 1006, 70, C.gold, { f: 'M', w: 800 }); });
    pop(t, wt('f1', 'sembilan'), 540, 1180, () => chip('11 ANGKA SEMBILAN', 540, 1180, C.amb, 36));
  });
  alpha(inn(t, sw, 0.3), () => {
    rise(t, sw, () => {
      card(90, 350, 900, 670, 40, { accent: C.amb });
      const n = 240, k = ease((t - sw) / 1.6), lost = wt('f2', 'hilang');
      for (let i = 0; i < n * k; i++) {
        const x = 140 + (i % 16) * 53, y = 395 + Math.floor(i / 16) * 37, bad = i === 119 && t > lost;
        rr(x, y, 38, 28, 6, bad ? C.red : 'rgba(255,210,122,0.55)'); if (bad) { glow(x + 19, y + 14, 80, 'rgba(242,91,64,0.95)'); circle(x + 19, y + 14, 34 + Math.sin(t * 6) * 4, null, C.red, 4); }
      }
      text('10.000.000 file (ilustrasi)', 540, 992, 30, C.cream);
    }, 60);
    const box = (x, t0, val, label, col) => pop(t, t0 - 0.15, x + 215, 1180, () => { card(x, 1070, 430, 230, 34, { accent: col }); text(val, x + 215, 1185, 92, col, { w: 800, glow: 16 }); text(label, x + 215, 1255, 26, C.mute, { ls: 3 }); });
    box(90, wt('f2', 'satu'), '±1', 'file hilang', C.red); box(560, wt('f2', '10000'), '10.000', 'tahun, rata-rata', C.gold);
  });
}

// 7 — the real risks
function s7(t, lt) {
  backdrop(t, { top: '#100406', mid: '#2E0F18', key: C.red, fill: C.violet, gy: 650, stars: 0.5 });
  floorGrid(t, 1120, C.red, 0.2);
  const b = st('h2') - 0.1, c = st('h3') - 0.1;
  alpha(out(t, b - 0.1, 0.25), () => {
    headline(t, st('h1') - 0.3, 'AWAS MALING', 540, 400, 108, { c1: C.red });
    pop(t, wt('h1', 'sandi') - 0.3, 540, 780, () => {
      card(130, 540, 820, 500, 40, { accent: C.red }); circle(540, 650, 62, '#2B3142'); text('@', 540, 674, 66, C.mute, { w: 800 });
      rr(200, 750, 680, 100, 24, '#0C0F17', 'rgba(255,255,255,0.18)', 2); const n = Math.floor(clamp((t - wt('h1', 'sandi')) / 1) * 10); for (let i = 0; i < n; i++) circle(540 + (i - 4.5) * 46, 800, 13, C.cream);
      const open = t > wt('h1', 'dibuka') - 0.2; rr(200, 880, 680, 105, 52, open ? C.red : '#2B3142'); text(open ? 'DIBUKA ORANG LAIN' : 'Masuk', 540, 946, 38, '#fff', { w: 800, ls: 2 });
    });
    rise(t, wt('h1', 'bocor') - 0.1, () => chip('SANDI BOCOR', 540, 1200, C.red, 36), 30);
  });
  alpha(inn(t, b, 0.3) * out(t, c - 0.1, 0.25), () => {
    headline(t, b, 'VERIFIKASI 2 LANGKAH', 540, 400, 66, { c1: C.teal });
    M.phone(540, 870, 400, 760, (w, h) => {
      rr(0, 0, w, h, 0, '#0B1618'); M.lock(w / 2, 180, 2.2, C.teal); text('Kode verifikasi', w / 2, 320, 32, C.cream);
      for (let i = 0; i < 6; i++) { const x = 25 + i * 59; rr(x, 370, 50, 72, 12, '#15292C', C.teal, 2); if (t > b + 0.3 + i * 0.14) text('•', x + 25, 420, 56, C.cream); }
      const ok = inn(t, b + 1.3, 0.4); if (ok > 0) { circle(w / 2, 560, 62, '#103C33', C.teal, 4); check(w / 2, 560, 60, C.teal, ok); }
    }, { ry: Math.sin(t * 0.9) * 0.2, rx: 0.05 });
  });
  alpha(inn(t, c, 0.3), () => {
    headline(t, c, 'SINKRON BUKAN CADANGAN', 540, 400, 64, { c1: C.amb });
    const del = wt('h3', 'hapus'), gone = wt('h3', 'terhapus');
    const dev = (x, t0, name) => rise(t, c, () => {
      M.phone(x, 830, 300, 580, (w, h) => { rr(0, 0, w, h, 0, '#0B0F18'); const k = inOut((t - t0) / 0.6); alpha(1 - k, () => at(w / 2, h / 2, 1 - k * 0.6, k * 0.5, () => M.photo(0, 0, w * 0.75, w * 0.75))); alpha(k, () => text('Dihapus', w / 2, h / 2, 36, C.red, { w: 800 })); }, { ry: x < 540 ? 0.22 : -0.22 });
      text(name, x, 1200, 28, C.cream, { w: 800, ls: 3 });
    }, 80);
    dev(285, del, 'HP KAMU'); dev(795, gone, 'PERANGKAT LAIN');
    link([445, 830], [635, 830], t, t > del ? C.red : C.teal, 1, 2);
    rise(t, wt('h3', 'perangkat') - 0.2, () => chip('SIMPAN SALINAN TERPISAH', 540, 1300, C.amb, 32), 30);
  });
}

// 8 — summary
function s8(t, lt) {
  backdrop(t, { top: '#07070F', mid: '#16203A', key: C.amb, fill: C.blue, gy: 640 });
  floorGrid(t, 1100, C.amb, 0.18);
  const b = st('g2') + 0.7;
  alpha(out(t, b - 0.1, 0.25), () => {
    headline(t, st('g1') - 0.3, 'AWAN ITU NYATA', 540, 390, 90);
    const row = (i, t0, title, sub, col, icon) => rise(t, t0, () => { const y = 470 + i * 290; card(75, y, 930, 255, 36, { accent: col }); icon(240, y + 128); text(title, 420, y + 120, 56, C.cream, { al: 'left', w: 800 }); text(sub, 420, y + 182, 30, C.mute, { al: 'left' }); }, 70);
    row(0, st('g1') + 0.1, 'Gedung', 'Pusat data', C.teal, (x, y) => M.building(x, y + 25, t, { s: 0.85 }));
    row(1, st('g1') + 0.4, 'Mesin', 'Rak server', C.amb, (x, y) => M.rack(x, y, t, { s: 0.42, ry: 0.4 }));
    row(2, st('g1') + 0.7, 'Kabel', 'Termasuk di dasar laut', C.blue, (x, y) => GL.globe(x, y, 92, { lon0: 100 + t * 14, tilt: 0 }));
  });
  if (t > b - 0.1) {
    alpha(inn(t, b, 0.4), () => cloud(540, 640 + Math.sin(t) * 10, 1.1));
    headline(t, b + 0.2, 'JavaScript-28', 540, 1000, 112);
    rise(t, b + 0.45, () => text('ILMU TEKNOLOGI, SINGKAT DAN JELAS', 540, 1070, 29, C.cream, { ls: 5 }), 20);
    pop(t, b + 0.7, 540, 1175, () => { rr(355, 1133, 370, 84, 42, lin(355, 1133, 725, 1217, [C.gold, C.amb])); text('IKUTI CHANNEL', 540, 1188, 34, '#1B1003', { w: 800, ls: 3 }); });
    rise(t, b + 0.9, () => text('Sumber: AWS · Google Cloud · ITU', 540, 1320, 24, C.mute), 10);
  }
}

await E.run({
  K, tag: 'CLOUD · DATA', scenes: [s1, s2, s3, s4, s5, s6, s7, s8],
  events: [
    ['pop', wt('a1', 'awan')], ['thud', wt('a2', 'mana'), 0.8],
    ['pop', wt('b1', 'bukan')], ['thud', wt('b1', 'komputer')], ['pop', wt('b2', 'rak')], ['tick', wt('b2', 'hard')], ['tick', wt('b2', 'ssd')],
    ['tick', wt('c_1', 'mengunggah')], ['ding', wt('c_1', 'dienkripsi'), 0.5], ['pop', wt('c_2', 'kabel')],
    ['thud', wt('d1', 'dipecah')], ['tick', wt('d2', 'dikunci')], ['tick', wt('d2', 'dikunci') + 0.33], ['tick', wt('d2', 'dikunci') + 0.66], ['ding', wt('d2', 'aes'), 0.5],
    ['pop', wt('e1', '3')], ['error', wt('e2', 'bermasalah'), 0.45], ['chime', wt('e2', 'salinan'), 0.5],
    ['pop', wt('f1', '11')], ['ding', wt('f1', 'sembilan'), 0.5], ['error', wt('f2', 'hilang'), 0.35], ['pop', wt('f2', '10000')],
    ['pop', wt('h1', 'sandi')], ['error', wt('h1', 'dibuka'), 0.45], ['chime', st('h2') + 1.0, 0.5], ['thud', wt('h3', 'hapus')], ['thud', wt('h3', 'terhapus')],
    ['pop', wt('g1', 'gedung')], ['pop', wt('g1', 'mesin')], ['pop', wt('g1', 'kabel')], ['chime', st('g2'), 0.6],
  ],
});
