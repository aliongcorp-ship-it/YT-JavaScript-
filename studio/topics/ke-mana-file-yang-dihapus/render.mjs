// "Ke Mana Perginya File yang Sudah Kamu Hapus?" - one visual world per chapter.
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

/** A small holiday photo, the file that travels through the whole video. */
function photo(x, y, s = 1, rot = 0) {
  move(x, y, s, rot, (g) => {
    card(-150, -170, 300, 340, '#FFFFFF', 14);
    g.beginPath(); g.rect(-130, -150, 260, 260); g.clip();
    g.fillStyle = '#8CC7EA'; g.fillRect(-130, -150, 260, 260);
    circle(60, -80, 36, '#FFD36B');
    poly([[-130, 70], [-50, -40], [30, 70]], '#4F8A6B'); poly([[-30, 70], [60, -10], [130, 70]], '#3C7056');
    g.fillStyle = '#E9C98F'; g.fillRect(-130, 65, 260, 45);
  });
}
function bin(x, y, s, lid = 0, col = '#8A93A8') {
  move(x, y, s, 0, () => {
    poly([[-110, -90], [110, -90], [88, 160], [-88, 160]], col); for (const d of [-50, 0, 50]) rr(d - 9, -55, 18, 180, 9, 'rgba(0,0,0,0.25)');
    move(-125, -105, 1, -lid * 0.9, () => { rr(0, -20, 250, 34, 12, col); rr(85, -50, 80, 34, 12, col); });
  });
}
function phone(x, y, w, h, screen) { shadow('rgba(0,0,0,0.45)', 40, 18); rr(x, y, w, h, 64, '#05060A'); shadow('transparent', 0); rr(x + 16, y + 16, w - 32, h - 32, 50, screen); }
function cloud(x, y, s, col = '#FFFFFF') { move(x, y, s, 0, () => { circle(-70, 10, 62, col); circle(10, -30, 92, col); circle(90, 14, 58, col); rr(-132, 10, 282, 66, 33, col); }); }
const COL = ['#C8553D', '#3D7A8C', '#E4A62E', '#6B5B95', '#4F8A6B', '#B5651D'];

// ------------------------------------------------------------------ 1. the phone gallery
function s1(t) {
  fill('#2A2140', '#120E1F');
  const gone = wt('a1', 'lenyap'), ask = t > st('a3') - 0.15;
  rise(t, 0.05, () => anton(t > st('a4') - 0.15 ? 'KE MANA?' : ask ? 'BELUM TENTU' : 'SUDAH DIHAPUS', 540, 385, 108, '#FFF6E6'));
  phone(250, 450, 580, 880, '#1B2133');
  for (let i = 0; i < 9; i++) if (i !== 4) rr(292 + (i % 3) * 172, 540 + Math.floor(i / 3) * 172, 152, 152, 18, '#2D3753');
  const k = inOut((t - gone + 0.6) / 0.6);
  if (k < 1) photo(lerp(540, 540, k), lerp(788, 1180, k), lerp(0.5, 0.1, k), k * 1.2);
  if (ask) alpha(0.35 + 0.15 * Math.sin(t * 5), () => photo(540, 788, 0.5));
  bin(540, 1180, 0.8, between(t, gone - 0.6, gone + 0.1), '#8A93A8');
  alpha(between(t, st('a2'), st('a3') - 0.1), () => { pill(t, wt('a2', 'mengosongkan'), 540, 1000, 520, 'tempat sampah: kosong', '#FFD36B', C.ink, 36); });
  if (ask) pop(t, st('a4'), 800, 640, () => { circle(800, 640, 95, '#FFD36B'); anton('?', 800, 682, 115, C.ink); });
}

// ------------------------------------------------------------------ 2. the library and its index
function s2(t) {
  fill('#6E4A33', '#452C1F');
  anton('DAFTAR ISI', 540, 385, 112, '#FFF6E6');
  const r = seeded(6);
  for (let row = 0; row < 3; row++) {
    const y = 470 + row * 210; rr(70, y + 160, 940, 22, 6, '#2F1D13');
    let x = 90;
    while (x < 960) { const w = 36 + r() * 34, h = 110 + r() * 48, col = COL[Math.floor(r() * 6)]; if (!(row === 1 && x > 470 && x < 570)) rr(x, y + 160 - h, w, h, 6, col); x += w + 6; }
  }
  // our book
  const glow = t > st('b5') - 0.1;
  rr(505, 690, 100, 150, 8, '#FFD36B'); text('foto', 555, 775, 30, C.ink, { w: 800 });
  if (glow) circle(555, 765, 115 + Math.sin(t * 4) * 8, null, '#FFF6E6', 8);
  alpha(inn(t, st('b3') - 0.2), () => {
    card(190, 1070, 700, 270, '#FFF6E6', 16); text('CATATAN LETAK', 540, 1122, 32, '#8A6240', { w: 800, ls: 3 });
    [['lagu.mp3', 'rak 1'], ['foto.jpg', 'rak 2'], ['tugas.pdf', 'rak 3']].forEach(([n, p], i) => { text(n, 250, 1185 + i * 58, 38, C.ink, { al: 'left', f: 'M', w: 700 }); text(p, 830, 1185 + i * 58, 38, C.ink, { al: 'right', w: 700 }); });
    trace([[235, 1230], [850, 1230]], clamp((t - wt('b4', 'dicoret') + 0.1) * 2), '#D1493B', 10);
  });
  pill(t, wt('b5', 'rak') - 0.3, 540, 990, 560, 'bukunya masih di rak', '#FFD36B');
}

// ------------------------------------------------------------------ 3. memory blocks
function s3(t) {
  fill('#10233A', '#08121F');
  anton('RUANG KOSONG', 540, 385, 108, '#FFF6E6');
  const mine = [8, 9, 14, 15, 20, 21], free = t > st('c1'), over = (i) => clamp((t - wt('c3', 'video') - 0.3 - i * 0.35) * 3);
  card(90, 450, 900, 700, '#132D48', 30);
  for (let i = 0; i < 30; i++) {
    const x = 125 + (i % 6) * 142, y = 485 + Math.floor(i / 6) * 130, m = mine.indexOf(i);
    rr(x, y, 122, 112, 16, m < 0 ? '#34557A' : '#FFD36B');
    if (m >= 0) {
      if (free) alpha(inn(t, wt('c1', 'kosong') - 0.2), () => { rr(x, y, 122, 112, 16, '#19385A', '#FFD36B', 5); text('kosong', x + 61, y + 66, 26, '#FFD36B', { w: 800 }); });
      else text('foto', x + 61, y + 68, 30, C.ink, { w: 800 });
      alpha(over(m), () => { rr(x, y, 122, 112, 16, '#DF6350'); text('video', x + 61, y + 68, 30, '#FFFFFF', { w: 800 }); });
    }
  }
  alpha(between(t, st('c2'), st('c3') - 0.1), () => pill(t, wt('c2', 'ditimpa'), 540, 1250, 560, 'kosong = boleh ditimpa', '#FFD36B'));
  alpha(between(t, st('c3'), st('c4') - 0.1), () => pill(t, wt('c3', 'video'), 540, 1250, 560, 'video baru masuk', '#DF6350', '#FFFFFF'));
  alpha(between(t, st('c4'), st('c5') - 0.1), () => pill(t, wt('c4', 'sulit') - 0.2, 540, 1250, 700, 'foto lama: sangat sulit kembali'));
  pill(t, wt('c5', 'cepat') - 0.3, 540, 1250, 700, 'yang diubah hanya catatan', '#9EE6B8');
}

// ------------------------------------------------------------------ 4. the bin and the calendar
function s4(t) {
  fill('#E7EDF2', '#C5D0DB');
  const ink = '#1B2A41';
  anton('TEMPAT SAMPAH', 540, 385, 108, ink);
  const restore = between(t, st('d4'), st('d5') - 0.1), after = t > st('d5') - 0.15;
  if (t < st('d3') - 0.15) {
    pop(t, st('d1'), 540, 800, () => { circle(540, 800, 290, null, '#6C9FD8', 14); });
    const k = inOut((t - wt('d2', 'masuk') + 0.3) / 0.9);
    if (k < 1) photo(540, lerp(560, 830, k), lerp(0.7, 0.2, k), k);
    bin(540, 880, 1.1, between(t, wt('d2', 'masuk') - 0.5, wt('d2', 'masuk') + 0.8));
    pill(t, wt('d1', 'pengaman'), 540, 1210, 520, 'lapisan pengaman', '#FFD36B');
  } else if (!after) {
    alpha(1 - restore, () => {
      card(190, 480, 700, 640); rr(190, 480, 700, 120, [24, 24, 0, 0], '#D1493B'); anton('HITUNG MUNDUR', 540, 565, 60, '#FFFFFF');
      anton(String(Math.round(lerp(1, 30, clamp((t - st('d3')) / 2.5)))), 540, 890, 280, ink); text('hari', 540, 980, 56, '#5A6070', { w: 800 });
      text('Google Foto · Drive · Foto iPhone', 540, 1070, 34, '#5A6070', { w: 700 });
    });
    alpha(restore, () => {
      bin(540, 1010, 1.0, 1);
      const u = out3((t - wt('d4', 'ketuk') + 0.3) / 0.8); photo(540, lerp(950, 620, u), lerp(0.3, 0.85, u), lerp(0.6, 0, u));
      pill(t, wt('d4', 'ketuk'), 540, 1270, 420, 'Pulihkan', '#2E9E6B', '#FFFFFF', 46);
    });
  } else alpha(inn(t, st('d5') - 0.15), () => {
    const k = clamp((t - wt('d5', 'dihapus')) / 1.0);
    alpha(1 - k, () => photo(540, 640, 0.9 - 0.3 * k, k * 0.5));
    const r = seeded(14); for (let i = 0; i < 60; i++) { const x = 410 + r() * 260, y = 500 + r() * 290; alpha(k > 0 && k < 1 ? 1 - k : 0, () => rr(x + (x - 540) * k * 2, y + k * k * 420, 18, 18, 3, '#6C9FD8')); }
    bin(540, 1000, 1.0, 0, '#D1493B'); pill(t, wt('d5', 'permanen') - 0.2, 540, 1270, 460, 'permanen', '#1B2A41', '#FFFFFF', 46);
  });
}

// ------------------------------------------------------------------ 5. TRIM inside the chip
function s5(t) {
  fill('#0F4C45', '#072A27');
  for (let i = 0; i < 12; i++) trace([[60 + i * 90, 220], [60 + i * 90, 1400]], 1, 'rgba(255,255,255,0.05)', 3);
  anton('CHIP MODERN', 540, 385, 112, '#FFF6E6');
  ctx((g) => { g.translate(0, -40);
  rr(120, 640, 840, 620, 44, '#1C222C'); for (let i = 0; i < 10; i++) { rr(160 + i * 80, 614, 34, 30, 6, '#B9C2CF'); rr(160 + i * 80, 1256, 34, 30, 6, '#B9C2CF'); }
  const stale = [2, 3, 9, 10, 16, 17];
  for (let i = 0; i < 28; i++) {
    const x = 165 + (i % 7) * 110, y = 690 + Math.floor(i / 7) * 135, m = stale.indexOf(i);
    rr(x, y, 90, 110, 12, '#3A7D72');
    if (m >= 0) {
      alpha(1, () => rr(x, y, 90, 110, 12, t > wt('e3', 'tidak') + m * 0.1 ? '#8A7A55' : '#FFD36B'));
      const c = clamp((t - wt('e4', 'membersihkannya') - m * 0.25) * 3);
      alpha(c, () => { rr(x, y, 90, 110, 12, '#10151D', '#6DD5C0', 4); check(x + 45, y + 58, 42, '#6DD5C0', c); });
    }
  }
  });
  pill(t, wt('e2', 'trim') - 0.2, 540, 520, 420, 'perintah TRIM', '#FFD36B', C.ink, 46);
  arrow([[540, 578], [540, 632]], clamp((t - wt('e3', 'chip') + 0.3) * 2), '#FFD36B', 12);
  alpha(between(t, st('e1'), st('e3') - 0.1), () => pill(t, wt('e1', 'ssd'), 540, 1300, 520, 'SSD laptop dan HP', '#FFF6E6', C.ink, 36));
  alpha(between(t, st('e5'), st('e6') - 0.1), () => pill(t, wt('e5', 'mengecil') - 0.4, 540, 1300, 640, 'peluang pulih cepat mengecil', '#DF6350', '#FFFFFF', 36));
  pill(t, wt('e6', 'berharap') - 0.2, 540, 1300, 700, 'jangan andalkan aplikasi pemulih', '#FFF6E6', C.ink, 36);
}

// ------------------------------------------------------------------ 6. a first-aid card
function s6(t) {
  fill('#F4A261', '#D9743B');
  anton('TERHAPUS TAK SENGAJA', 540, 385, 90, '#2B1D18');
  card(70, 460, 940, 880, '#FFF6E6', 30);
  rr(490, 500, 100, 100, 16, '#D1493B'); rr(525, 515, 30, 70, 4, '#FFFFFF'); rr(505, 535, 70, 30, 4, '#FFFFFF');
  pop(t, wt('f1', 'panik') - 0.3, 540, 690, () => anton('JANGAN PANIK', 540, 710, 82, '#2B1D18'));
  [['cek tempat sampah', 'f2', 'sampah'], ['cek cadangan di awan', 'f3', 'awan'], ['jangan simpan apa pun', 'f4', 'menyimpan']].forEach(([label, id, w], i) => {
    const y = 820 + i * 150;
    pop(t, st(id), 540, y, () => { rr(120, y - 62, 840, 124, 26, '#FBE6CF'); circle(195, y, 44, '#2B1D18'); anton(String(i + 1), 195, y + 18, 50, '#FFD36B'); text(label, 270, y + 16, 46, C.ink, { al: 'left', w: 800 }); check(900, y + 2, 52, '#2E9E6B', (t - wt(id, w) - 0.2) * 3); });
  });
  pill(t, wt('f5', 'cepat') - 0.1, 540, 1275, 620, 'makin cepat, makin baik', '#2B1D18', '#FFD36B', 40);
}

// ------------------------------------------------------------------ 7. copies travelling around
function s7(t) {
  fill('#2E6F9E', '#163F66');
  anton('SALINAN LAIN', 540, 385, 112, '#FFF6E6');
  const nodes = [[250, 620, 'g2', 'cadangan otomatis'], [830, 620, 'g3', 'aplikasi obrolan'], [540, 1190, 'g4', 'HP orang lain']];
  for (const [x, y, id] of nodes) { const k = clamp((t - st(id)) * 1.6); trace([[540, 870], [x, y]], k, 'rgba(255,255,255,0.6)', 8, [18, 16]); if (k > 0 && k < 1) photo(lerp(540, x, k), lerp(870, y, k), 0.22); }
  pop(t, st('g2') + 0.4, 250, 620, () => { cloud(250, 620, 0.95); photo(250, 632, 0.25); });
  pop(t, st('g3') + 0.4, 830, 620, () => { rr(700, 520, 260, 190, 60, '#6DD5C0'); poly([[740, 690], [730, 750], [800, 700]], '#6DD5C0'); photo(830, 615, 0.36); });
  pop(t, st('g4') + 0.4, 540, 1190, () => { phone(445, 1040, 190, 300, '#2D3753'); photo(540, 1190, 0.4); });
  for (const [x, y, id, label] of nodes) if (id !== 'g4') pill(t, st(id) + 0.5, x, 790, 420, label, '#FFF6E6', C.ink, 34); else pill(t, st(id) + 0.5, 830, 1190, 330, label, '#FFF6E6', C.ink, 34);
  const del = t > st('g5') - 0.1;
  if (!del) photo(540, 870, 0.62);
  else { alpha(0.25, () => photo(540, 870, 0.62)); pop(t, wt('g5', 'menghapus') - 0.1, 540, 870, () => cross(540, 870, 85, '#FF6B57')); pill(t, wt('g5', 'semuanya') - 0.3, 270, 1020, 420, 'salinan tetap ada', '#FFD36B', C.ink, 34); }
}

// ------------------------------------------------------------------ 8. encryption and the key
function scramble(t, str, i) { const A = 'X7#Q9&LM2@ZK4%RT8$VB1'; const r = seeded(101 + i * 977 + Math.floor(t * 3) * 131); return Array.from(str, (c) => (c === ' ' ? ' ' : A[Math.floor(r() * A.length)])).join(''); }
function key(x, y, s, col) { move(x, y, s, 0, () => { circle(-90, 0, 62, null, col, 34); rr(-40, -17, 190, 34, 12, col); rr(90, 0, 26, 66, 8, col); rr(130, 0, 20, 48, 8, col); }); }
function s8(t) {
  fill('#141821', '#07090E');
  anton('KUNCI RAHASIA', 540, 385, 108, '#FFF6E6');
  const enc = inOut((t - wt('h1', 'mengacak') + 0.2) / 1.0), open = between(t, st('h3'), st('h4') - 0.1);
  card(100, 460, 880, 520, '#10251F', 30);
  ['foto liburan keluarga', 'catatan belanja bulanan', 'nomor teman sekolah', 'video ulang tahun adik', 'tugas kuliah semester'].forEach((s, i) => {
    const plain = i / 5 > enc || open > 0.6;
    text(plain ? s : scramble(t, s, i), 150, 560 + i * 90, 42, plain ? '#F2EDE4' : '#6DD5C0', { al: 'left', f: 'M', w: 700 });
  });
  alpha(between(t, st('h2'), st('h3') - 0.1), () => pill(t, wt('h2', 'enkripsi') - 0.1, 540, 1110, 420, 'ENKRIPSI', '#6DD5C0', C.ink, 48));
  alpha(open, () => { key(540, 1140, 1.1, '#FFD36B'); });
  if (t > st('h4') - 0.15) alpha(inn(t, st('h4') - 0.15), () => {
    const k = clamp((t - wt('h4', 'dimusnahkan')) / 0.8);
    if (k < 1) alpha(1 - k, () => { move(-k * 90, k * k * 160, 1, 0, () => key(540, 1140, 1.1, '#FFD36B')); });
    if (k > 0) { const r = seeded(19); for (let i = 0; i < 26; i++) { const vx = (r() - 0.5) * 520, vy = (r() - 0.7) * 300; alpha(1 - k, () => rr(540 + vx * k, 1140 + vy * k + 200 * k * k, 24, 24, 4, '#FFD36B')); } }
    alpha(between(t, st('h4'), st('h5') - 0.1), () => pill(t, wt('h4', 'pabrik') - 0.3, 540, 1290, 440, 'reset pabrik', '#DF6350', '#FFFFFF'));
    alpha(between(t, st('h5'), st('h6') - 0.1), () => pill(t, wt('h5', 'acak') - 0.4, 540, 1190, 700, 'tanpa kunci: tak terbaca', '#FFF6E6'));
    pill(t, wt('h6', 'kuat') - 0.3, 540, 1190, 760, 'reset pabrik > hapus satu-satu', '#9EE6B8');
  });
}

// ------------------------------------------------------------------ 9. the checklist before selling
function s9(t) {
  fill('#DDF0E6', '#B9DCCB');
  const ink = '#123B36';
  anton('SEBELUM DIJUAL', 540, 385, 108, ink);
  card(100, 450, 880, 900, '#FFFFFF', 30); rr(420, 425, 240, 60, 18, '#8A93A8');
  [['cadangkan data', 'i2', 'cadangkan'], ['keluar dari akun', 'i3', 'keluar'], ['cabut memori & SIM', 'i4', 'cabut'], ['reset pabrik', 'i5', 'pengaturan']].forEach(([label, id, w], i) => {
    const y = 600 + i * 195, on = t > st(id) - 0.1;
    rr(150, y - 60, 120, 120, 24, on ? '#2E9E6B' : '#E3E8E6'); if (on) check(210, y + 2, 70, '#FFFFFF', (t - wt(id, w)) * 3); else anton(String(i + 1), 210, y + 20, 56, '#8A93A8');
    alpha(on ? 1 : 0.35, () => text(label, 320, y + 18, 52, ink, { al: 'left', w: 800 }));
  });
}

// ------------------------------------------------------------------ 10. recap
function s10(t) {
  fill('#3B2E4A', '#221A2E');
  const chalk = '#F2F1E8', yellow = '#FFE08A';
  hand('Intinya...', 80, 365, 120, yellow, 'left');
  alpha(fade(t, st('j3') - 0.2), () => {
    pop(t, st('j1'), 540, 560, () => hand('hapus bukan berarti musnah', 540, 585, 86, chalk));
    photo(540, 900, 0.9, -0.05);
    const k = clamp((t - wt('j2', 'menunggu')) / 2.0);
    ctx((g) => { g.beginPath(); g.rect(360, 1070 - 330 * k, 360, 330 * k); g.clip(); card(405, 745, 270, 310, 'rgba(223,99,80,0.88)', 14); text('data baru', 540, 915, 46, '#FFFFFF', { w: 800 }); });
    pill(t, wt('j2', 'ditimpa') - 0.2, 540, 1210, 560, 'menunggu ditimpa', '#FFE08A');
  });
  if (t > st('j3') - 0.2) alpha(inn(t, st('j3') - 0.2), () => {
    hand('Pernah menyesal menghapus apa?', 540, 510, 70, chalk);
    [['foto lama', 290, 670, '#FF9C8A'], ['chat', 770, 700, yellow], ['tugas', 320, 880, '#9EE6B8'], ['nomor', 760, 900, '#A9D4FF']].forEach(([s, x, y, c], i) => pop(t, st('j3') + 0.2 + i * 0.22, x, y, () => move(x, y, 1, (i % 2 ? 1 : -1) * 0.04, () => { rr(-165, -78, 330, 150, 30, null, c, 7); hand(s, 0, 24, 82, c); })));
    pop(t, wt('j3', 'komentar'), 540, 1080, () => hand('ceritakan di kolom komentar!', 540, 1095, 68, chalk));
    pop(t, st('j4'), 540, 1240, () => { card(280, 1180, 520, 120, '#D1493B'); anton('SUBSCRIBE', 540, 1265, 70, '#FFFFFF'); });
  });
}

// ------------------------------------------------------------------ recorded sound effects
const events = [
  ['drop', wt('a1', 'lenyap')], ['thump', wt('a2', 'mengosongkan')], ['pop', st('a4')],
  ['paper', st('b1') - 0.2, 0.8], ['popin', st('b3')], ['swish2', wt('b4', 'dicoret'), 0.7], ['pop', wt('b5', 'rak') - 0.3],
  ['tick', wt('c1', 'kosong')], ['popin', wt('c2', 'ditimpa')], ['card1', wt('c3', 'video') + 0.3], ['thump', wt('c4', 'sulit')],
  ['popin', wt('d1', 'pengaman')], ['drop', wt('d2', 'masuk')], ['tick', st('d3')], ['pop', wt('d4', 'ketuk')], ['glass', wt('d5', 'dihapus')],
  ['click', wt('e2', 'trim') - 0.2], ['swish1', wt('e3', 'chip'), 0.7], ['tick', wt('e4', 'membersihkannya')], ['pop', wt('e5', 'mengecil') - 0.4],
  ['popin', wt('f1', 'panik') - 0.3], ['click', st('f2')], ['click', st('f3')], ['click', st('f4')], ['bell', wt('f5', 'cepat')],
  ['swish2', st('g2'), 0.6], ['swish1', st('g3'), 0.6], ['swish2', st('g4'), 0.6], ['thump', wt('g5', 'menghapus')],
  ['tick', wt('h1', 'mengacak')], ['popin', wt('h2', 'enkripsi') - 0.1], ['bell', wt('h3', 'kunci'), 0.6], ['glass', wt('h4', 'dimusnahkan')], ['pop', wt('h5', 'acak') - 0.4],
  ['paper', st('i1') - 0.2], ['tick', wt('i2', 'cadangkan')], ['tick', wt('i3', 'keluar')], ['tick', wt('i4', 'cabut')], ['shutter', wt('i5', 'pengaturan')],
  ['flip', st('j1') - 0.4], ['swish1', wt('j2', 'menunggu'), 0.6], ['popin', wt('j3', 'komentar')], ['bell', st('j4')],
];

const themes = [{ cut: 'iris' }, { cut: 'wipe' }, { cut: 'zoom' }, { light: true, cut: 'push' }, { cut: 'down' }, { light: true, cut: 'up' }, { cut: 'iris' }, { cut: 'zoom' }, { light: true, cut: 'push' }, { cut: 'wipe' }];
await E.run({ K, scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], label: 'HAPUS FILE', events, themes });
