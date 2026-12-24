// "Ke Mana Perginya File yang Sudah Kamu Hapus?" - pro motion design: detailed objects,
// punch-in camera, depth-of-field backdrops. One visual world per chapter.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { GlobalFonts } from '@napi-rs/canvas';
import * as E from '../../motion/editorial.mjs';
import * as P from '../../motion/pro.mjs';

const { C, TAU, ROOT, lerp, clamp, inOut, out3, inn, fade, alpha, rr, circle, poly, text, tw, check, cross, trace, arrow, packets, seeded, lin, shadow, rgba } = E;
const { spring, enter, bob, move, camera, kinetic, callout, chip, layer, dust, shatter, card, ground, scenery, photo, phone, tap, trash, cloud, key, package_, pcb, simCard, sdCard } = P;
for (const [fam, pkg, w] of [['A', 'anton', 400], ['C', 'caveat', 700]]) {
  if (!GlobalFonts.registerFromPath(path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`), fam + w)) throw new Error('font ' + pkg);
}
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, en, wt } = K;
const g = () => E.g;
const ctx = (fn) => { E.g.save(); fn(E.g); E.g.restore(); };
const fill = (top, bottom = top) => { E.g.fillStyle = lin(0, -100, 0, 1900, [top, bottom]); E.g.fillRect(-300, -300, 1680, 2520); };
const hand = (s, x, y, size, color, al = 'center') => text(s, x, y, size, color, { f: 'C', w: 700, al });
const between = (t, a, b) => inn(t, a, 0.35) * fade(t, b, 0.2);
/** Headline that changes with the sentence: list of [sentenceId, words]. */
function titles(t, list, color) {
  let i = -1; list.forEach(([id], j) => { if (t >= st(id) - 0.2 || j === 0) i = j; });
  const [id, str] = list[i], t0 = i ? st(id) - 0.2 : st(id) - 0.6;
  kinetic(t, t0, str, 540, 375, 110, color);
}

// ------------------------------------------------------------------ 1. the phone gallery
const TILE = (i) => ({ x: 292 + (i % 3) * 170, y: 620 + Math.floor(i / 3) * 170 });
function wall1() {
  fill('#31264A', '#120E1F');
  const r = seeded(3);
  for (let i = 0; i < 14; i++) move(r() * 1080, 250 + r() * 1100, 0.5 + r() * 0.6, (r() - 0.5) * 0.7, () => { rr(-120, -140, 240, 280, 14, 'rgba(255,255,255,0.10)'); scenery(i % 9, -104, -124, 208, 200); });
  g().fillStyle = 'rgba(18,14,31,0.55)'; g().fillRect(-200, -200, 1480, 2400);
}
function s1(t) {
  layer('wall1', wall1, { blur: 16, t, depth: 1 });
  dust(t, 30);
  const tapT = wt('a1', 'menghapus'), gone = wt('a1', 'lenyap'), empty = wt('a2', 'mengosongkan');
  camera(t, [[0, 540, 830, 1.0], [tapT - 0.3, 470, 760, 1.14], [gone + 0.2, 540, 900, 1.0], [st('a3'), 540, 790, 1.12], [st('a5') - 0.1, 540, 850, 1.0]], () => {
    enter(t, -0.3, 540, 900, () => phone(235, 470, 610, 880, (x, y, w, h) => {
      text('Galeri', x + 36, y + 115, 48, C.ink, { al: 'left', w: 800 });
      text('8 foto', x + w - 36, y + 112, 28, '#7A8090', { al: 'right', w: 700 });
      for (let i = 0; i < 9; i++) {
        const p = TILE(i);
        if (i !== 4) scenery(i === 0 ? 8 : i === 8 ? 4 : i, p.x, p.y, 154, 154, 14);
        else if (t < tapT + 0.35) scenery(0, p.x, p.y, 154, 154, 14);
        else { rr(p.x, p.y, 154, 154, 14, '#E4E0D7'); g().setLineDash([14, 12]); rr(p.x + 4, p.y + 4, 146, 146, 12, null, '#B8B2A6', 4); g().setLineDash([]); }
      }
      rr(x + 30, y + h - 150, w - 60, 92, 46, '#E9E5DC');
      for (const [j, s] of ['Foto', 'Album', 'Sampah'].entries()) text(s, x + 120 + j * 165, y + h - 93, 30, j ? '#8A8F9C' : C.ink, { w: 800 });
      // delete sheet
      const sheet = between(t, tapT - 0.05, tapT + 0.35);
      alpha(sheet, () => { card(x + 110, y + 560, w - 220, 100, '#1B2133', 50); text('Hapus foto', x + w / 2, y + 622, 40, '#FF8D7A', { w: 800 }); });
    }), { s0: 0.85, from: [0, 90] });
    // the deleted photo flies into the bin
    const k = inOut((t - tapT - 0.4) / Math.max(0.6, gone - tapT - 0.2));
    if (t >= tapT + 0.35 && k < 1) { const p = TILE(4); move(lerp(p.x + 77, 846, k), lerp(p.y + 77, 1150, k) - Math.sin(k * Math.PI) * 190, lerp(1, 0.28, k), k * 2.4, () => { rr(-84, -84, 168, 168, 16, '#FFFFFF'); scenery(0, -77, -77, 154, 154, 12); }); }
    tap(t, tapT, TILE(4).x + 77, TILE(4).y + 77, '#FFD36B');
    enter(t, tapT, 860, 1220, () => trash(860, 1220, 0.72, between(t, tapT + 0.3, gone) + between(t, empty - 0.2, empty + 0.8)), { from: [120, 0] });
    shatter(clamp((t - empty) / 1.1), 790, 1150, 140, 120, ['#FFFFFF', '#8CC7EA', '#4F8A6B'], { n: 60, fall: 260 });
    // ghost of the photo: still there
    if (t > st('a3') - 0.1) { const p = TILE(4), a = inn(t, wt('a3', 'belum') - 0.1); alpha(a * (0.6 + 0.25 * Math.sin(t * 4.2)), () => scenery(0, p.x, p.y, 154, 154, 14)); alpha(a, () => rr(p.x - 8, p.y - 8, 170, 170, 20, null, '#FFD36B', 7)); }
  });
  alpha(between(t, st('a2'), st('a3') - 0.1), () => chip(t, empty, 500, 1300 + bob(t, 4), 'tempat sampah: kosong', { color: '#FFD36B', size: 36 }));
  if (t > st('a4') - 0.1) for (const [i, [x, y, s]] of [[190, 690, 1], [900, 590, 0.75], [160, 1100, 0.6]].entries()) enter(t, wt('a4', 'mana') - 0.2 + i * 0.15, x, y, () => { circle(x, y + bob(t, 10, 2, i), 84 * s, '#FFD36B'); text('?', x, y + 38 * s + bob(t, 10, 2, i), 108 * s, C.ink, { f: 'A', w: 400 }); });
  if (t > st('a5') - 0.1) callout(t, wt('a5', 'memori') - 0.2, TILE(4).x + 77, TILE(4).y + 154, 540, 1300, 'jawabannya: cara memori mencatat');
  titles(t, [['a1', 'DIHAPUS!'], ['a2', 'SUDAH KOSONG'], ['a3', 'BELUM TENTU'], ['a4', 'KE MANA?'], ['a5', 'CATATAN FILE']], '#FFF6E6');
}

// ------------------------------------------------------------------ 2. the library and its index
const COL = ['#B9483A', '#356E80', '#D69A2A', '#635388', '#477E60', '#A55B1C', '#2F4A73', '#8E3B5A'];
const NAMES = ['tugas', 'lagu', 'video', 'kuliah', 'resep', 'catatan', 'musik', 'arsip', 'chat', 'nota', 'kerja', 'album'];
function wood(x, y, w, h, base, seed) {
  rr(x, y, w, h, 6, base); const r = seeded(seed);
  ctx((c) => { c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < w * h / 2600; i++) { const gx = x + r() * w, gy = y + r() * h; c.strokeStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,220,170'},${0.05 + r() * 0.09})`; c.lineWidth = 1 + r() * 3; c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + 45, gy + (r() - 0.5) * 14, gx + 70 + r() * 90, gy); c.stroke(); } });
}
function books(row, skip) {
  const r = seeded(60 + row), base = 640 + row * 215; let x = 96;
  while (x < 940) {
    const w = 44 + r() * 30, h = 128 + r() * 44, col = COL[Math.floor(r() * COL.length)], name = NAMES[Math.floor(r() * NAMES.length)];
    if (skip && x + w > 478 && x < 606) { x = 612; continue; }
    rr(x, base - h, w, h, 7, col); rr(x + 4, base - h + 4, 8, h - 8, 4, 'rgba(255,255,255,0.20)'); rr(x + w - 12, base - h, 12, h, [0, 7, 7, 0], 'rgba(0,0,0,0.22)');
    rr(x, base - h + 16, w, 8, 0, '#E9C77B'); rr(x, base - 26, w, 8, 0, '#E9C77B');
    move(x + w / 2, base - h / 2, 1, -Math.PI / 2, () => text(name, 0, 9, 24, '#FFF3DC', { w: 700, ls: 1 }));
    x += w + 5;
  }
}
function library() {
  fill('#7A5238', '#3B2519');
  for (let i = 0; i < 7; i++) wood(-80, 240 + i * 190, 1240, 186, i % 2 ? '#5E3D29' : '#68442D', 7 + i);
  g().fillStyle = 'rgba(35,20,12,0.30)'; g().fillRect(-200, -200, 1480, 2400);
}
function shelves() {
  wood(48, 430, 40, 690, '#8A5A36', 1); wood(992, 430, 40, 690, '#8A5A36', 2);
  for (let row = 0; row < 3; row++) {
    const y = 640 + row * 215; rr(88, y - 205, 904, 205, 0, 'rgba(20,10,5,0.35)'); books(row, row === 1);
    g().save(); shadow('rgba(0,0,0,0.45)', 22, 14); wood(48, y, 984, 34, '#A06C42', 20 + row); g().restore(); rr(48, y, 984, 7, 0, 'rgba(255,225,180,0.30)');
  }
  wood(48, 410, 984, 34, '#A06C42', 33);
}
function s2(t) {
  layer('library', library, { blur: 7, t, depth: 0.6 });
  camera(t, [[st('b1') - 0.5, 540, 760, 1.18], [st('b1') + 0.6, 540, 830, 1.0], [st('b3') - 0.1, 540, 1000, 1.06], [st('b5') - 0.2, 540, 790, 1.14], [en('b5') + 0.5, 540, 830, 1.0]], () => {
    g().drawImage(P.cached('shelves', shelves), -120, -120);
    // our book, pulled forward
    const pull = spring(t - wt('b2', 'buku')), y = 855 - 182 - pull * 14;
    g().save(); shadow('rgba(0,0,0,0.5)', 26, 12); rr(492, y, 108, 182 + 0, 9, '#FFD36B'); g().restore();
    rr(496, y + 4, 12, 174, 5, 'rgba(255,255,255,0.4)'); rr(492, y + 18, 108, 9, 0, '#B8872E'); rr(492, y + 150, 108, 9, 0, '#B8872E');
    move(546, y + 90, 1, -Math.PI / 2, () => text('foto.jpg', 0, 11, 32, C.ink, { w: 800 }));
    // the index card
    alpha(fade(t, st('b5') - 0.2), () => enter(t, st('b3') - 0.2, 540, 1220, () => {
      card(170, 1080, 740, 290, '#FFF6E2', 16);
      for (let i = 0; i < 4; i++) rr(195, 1170 + i * 58, 690, 3, 1, '#C9DCEB');
      rr(262, 1096, 3, 262, 1, '#E3A39A');
      text('DAFTAR LETAK FILE', 570, 1134, 30, '#8A6240', { w: 800, ls: 4 });
      [['lagu.mp3', 'rak 1'], ['foto.jpg', 'rak 2'], ['tugas.pdf', 'rak 3']].forEach(([n, p], i) => { alpha(inn(t, wt('b3', 'letak') - 0.3 + i * 0.18), () => { text(n, 292, 1210 + i * 58, 38, C.ink, { al: 'left', f: 'M', w: 700 }); text(p, 850, 1210 + i * 58, 38, C.ink, { al: 'right', w: 800 }); }); });
      move(540, 1078, 1, 0, () => { rr(-80, -24, 160, 46, 12, '#9AA3B5'); circle(0, -2, 12, '#5A6478'); });
    }, { from: [0, 260], rot: 0.05 }));
    // the red pen strikes the record
    const s = clamp((t - wt('b4', 'dicoret') + 0.15) / 0.55), px = lerp(280, 868, inOut(s));
    alpha(fade(t, st('b5') - 0.2), () => trace([[280, 1256], [868, 1248]], inOut(s), '#D1493B', 11));
    alpha(between(t, wt('b4', 'dicoret') - 0.6, st('b5') - 0.1), () => move(px + 4, 1246, 1, 0.65, () => { poly([[0, 0], [-16, -34], [16, -34]], '#E9D9B8'); poly([[0, 0], [-5, -11], [5, -11]], '#7A1F18'); rr(-18, -300, 36, 268, 8, '#D1493B'); rr(-18, -300, 11, 268, 4, 'rgba(255,255,255,0.3)'); rr(-20, -320, 40, 52, 8, '#22262F'); }));
  });
  callout(t, wt('b5', 'rak') - 0.6, 540, 700, 560, 1005, 'bukunya masih di rak');
  dust(t, 34, '#FFE6B8', 0.22);
  titles(t, [['b1', 'PERPUSTAKAAN'], ['b2', 'FILE = BUKU'], ['b3', 'DAFTAR ISI'], ['b4', 'HANYA DICORET'], ['b5', 'MASIH ADA']], '#FFF6E6');
}

// ------------------------------------------------------------------ 3. memory cells
const CELL = (i) => ({ x: 190 + (i % 6) * 120, y: 590 + Math.floor(i / 6) * 120 });
const MINE = [8, 9, 14, 15, 20, 21];
function board3() { pcb(5, '#10283F'); g().fillStyle = 'rgba(8,16,30,0.45)'; g().fillRect(-200, -200, 1480, 2400); }
function s3(t) {
  layer('board3', board3, { blur: 3, t, depth: 0.5 });
  camera(t, [[st('c1') - 0.5, 540, 850, 1.16], [st('c1') + 0.5, 540, 830, 1.0], [st('c3') - 0.1, 540, 800, 1.08], [st('c4') - 0.1, 540, 830, 1.2], [st('c5') - 0.2, 540, 850, 1.0]], () => {
    package_(140, 540, 800, 710, '', { pins: 12 });
    text('NAND FLASH  •  MEMORI', 540, 1345, 28, '#A8B6CC', { f: 'M', w: 700, ls: 4 });
    const free = wt('c1', 'kosong') - 0.2, inT = wt('c3', 'video') - 0.2;
    for (let i = 0; i < 30; i++) {
      const { x, y } = CELL(i), m = MINE.indexOf(i), ap = clamp((t - st('c1') + 0.5 - (i % 6) * 0.03 - i * 0.008) / 0.25);
      if (m < 0) { rr(x, y, 104, 104, 14, '#2E4A70'); rr(x + 8, y + 8, 88, 10, 5, 'rgba(255,255,255,0.13)'); alpha(ap, () => { const r = seeded(100 + i); for (let b = 0; b < 12; b++) text(r() < 0.5 ? '0' : '1', x + 22 + (b % 4) * 20, y + 42 + Math.floor(b / 4) * 22, 19, 'rgba(190,215,255,0.5)', { f: 'M', w: 500 }); }); continue; }
      const piece = () => ctx((c) => { c.beginPath(); c.roundRect(x, y, 104, 104, 14); c.clip(); scenery(0, CELL(8).x, CELL(8).y, 224, 344, 0); });
      if (t < free) { piece(); rr(x, y, 104, 104, 14, null, '#FFD36B', 5); }
      else {
        rr(x, y, 104, 104, 14, '#17304F'); alpha(0.3 * fade(t, inT + 0.3, 1.5), piece);
        ctx((c) => { c.beginPath(); c.roundRect(x, y, 104, 104, 14); c.clip(); for (let d = -100; d < 120; d += 22) trace([[x + d, y + 104], [x + d + 104, y]], 1, 'rgba(255,211,107,0.20)', 6); });
        g().setLineDash([14, 10]); rr(x + 2, y + 2, 100, 100, 13, null, '#FFD36B', 4); g().setLineDash([]);
        alpha(inn(t, free + m * 0.06), () => text('kosong', x + 52, y + 61, 24, '#FFE7A8', { w: 800 }));
      }
      // new video blocks drop in one by one
      const q = (t - inT - m * 0.24) / 0.45;
      if (q > 0) { const k = out3(q), fy = lerp(y - 520, y, k); g().save(); shadow('rgba(0,0,0,0.4)', 18, 10); rr(x, fy, 104, 104, 14, '#D8594A'); g().restore(); rr(x + 8, fy + 8, 88, 10, 5, 'rgba(255,255,255,0.22)'); poly([[x + 38, fy + 30], [x + 78, fy + 54], [x + 38, fy + 78]], '#FFF3EC'); }
      shatter(clamp((t - inT - m * 0.24 - 0.35) / 0.8), x, y, 104, 104, ['#8CC7EA', '#FFD36B', '#4F8A6B'], { n: 16, seed: 40 + m, fall: 300 });
    }
  });
  alpha(fade(t, st('c3') - 0.2), () => chip(t, wt('c2', 'ditimpa') - 0.2, 540, 505, 'kosong = boleh ditimpa', { color: '#FFD36B', size: 38 }));
  if (t > st('c3') - 0.1) alpha(between(t, st('c3'), st('c4') - 0.1), () => chip(t, wt('c3', 'video'), 540, 505, 'video baru masuk', { color: '#D8594A', ink: '#FFFFFF' }));
  alpha(between(t, st('c4'), st('c5') - 0.1), () => callout(t, wt('c4', 'sulit') - 0.3, 494, 782, 540, 505, 'foto lama sudah tertimpa', { color: '#FF9C8A' }));
  alpha(inn(t, st('c5') - 0.15), () => {
    enter(t, st('c5'), 540, 505, () => { card(160, 440, 760, 130, '#FFF6E6'); rr(190, 462, 68, 86, 8, '#D8594A'); poly([[210, 484], [244, 505], [210, 526]], '#FFFFFF'); const del = wt('c5', 'menghapus'); text('film-liburan.mp4', 290, 502, 36, C.ink, { al: 'left', w: 800 }); text(t < del ? '4 GB' : 'dihapus: hanya catatannya diubah', 290, 548, 28, t < del ? '#6A6F7A' : '#2E8B5E', { al: 'left', w: 700 }); trace([[288, 491], [620, 491]], clamp((t - del) / 0.25), '#D1493B', 7); });
  });
  dust(t, 24, '#BFD8FF', 0.16, 9);
  titles(t, [['c1', 'DIANGGAP KOSONG'], ['c2', 'BOLEH DITIMPA'], ['c3', 'DATA BARU'], ['c4', 'TERTIMPA'], ['c5', 'SEKEJAP']], '#FFF6E6');
}

// ------------------------------------------------------------------ 4. the bin and the calendar
function room() {
  fill('#EDF2F6', '#BFCBD8');
  rr(90, 420, 420, 480, 12, '#FFFFFF'); rr(110, 440, 380, 440, 6, '#A9D3EE'); circle(400, 540, 54, '#FFE29A'); rr(294, 440, 12, 440, 0, '#FFFFFF'); rr(110, 654, 380, 12, 0, '#FFFFFF');
  rr(-200, 1180, 1480, 60, 0, '#B08A66'); rr(-200, 1240, 1480, 900, 0, '#93714F');
  move(930, 1180, 1, 0, () => { poly([[-60, -120], [60, -120], [44, 0], [-44, 0]], '#C8714F'); for (let i = 0; i < 9; i++) move(0, -120, 1, -1.3 + i * 0.32, () => { g().beginPath(); g().ellipse(0, -100, 30, 104, 0, 0, TAU); g().fillStyle = i % 2 ? '#4F8A6B' : '#3C7056'; g().fill(); }); });
  rr(640, 520, 340, 22, 6, '#B08A66'); for (let i = 0; i < 6; i++) rr(660 + i * 44, 420 + (i % 3) * 14, 36, 100 - (i % 3) * 14, 4, COL[i]);
}
function calendar(t) {
  const start = st('d3') - 0.1, day = clamp((t - start) / Math.max(1.6, en('d3') - start - 0.9)), n = 1 + Math.floor(out3(day) * 29);
  card(230, 500, 620, 640, '#FFFDF8', 30);
  rr(230, 500, 620, 140, [30, 30, 0, 0], '#D1493B'); text('TEMPAT SAMPAH', 540, 600, 54, '#FFFFFF', { f: 'A', w: 400, ls: 4 });
  for (let i = 0; i < 6; i++) { circle(300 + i * 96, 522, 14, '#7A2A22'); rr(292 + i * 96, 470, 16, 58, 8, '#8E97AD'); }
  text(String(n), 540, 935, 300, '#1B2A41', { f: 'A', w: 400 }); text('hari tersimpan', 540, 1030, 48, '#5A6070', { w: 800 });
  const flip = (out3(day) * 29) % 1; if (day > 0 && day < 1) alpha(1 - flip, () => move(540, 660, 1, flip * 0.16, () => { rr(-300, flip * 210, 600, 80 * (1 - flip) + 6, 12, '#EFEAE0'); }));
  for (let i = 0; i < 30; i++) rr(276 + (i % 15) * 36, 1062 + Math.floor(i / 15) * 30, 26, 20, 5, i < n ? '#D1493B' : '#E5E0D5');
}
function s4(t) {
  layer('room', room, { blur: 5, t, depth: 0.5 });
  const ink = '#1B2A41';
  if (t < st('d3') - 0.15) {
    camera(t, [[st('d1') - 0.5, 540, 900, 1.0], [wt('d2', 'masuk') - 0.4, 540, 950, 1.18]], () => {
      const fall = inOut((t - wt('d2', 'masuk') + 0.25) / 0.85);
      enter(t, st('d1') - 0.3, 540, 1000, () => trash(540, 990, 1.25, between(t, wt('d2', 'masuk') - 0.6, wt('d2', 'masuk') + 0.9)));
      if (fall < 1) enter(t, st('d1'), 540, 620, () => photo(540, lerp(620 + bob(t, 10), 960, fall), lerp(0.82, 0.25, fall), fall * 1.4 - 0.05));
      // protective shield
      alpha(between(t, wt('d1', 'pengaman') - 0.3, st('d2') + 0.3), () => move(850, 700 + bob(t, 8, 2), 1, 0, () => { g().save(); shadow('rgba(0,0,0,0.25)', 24, 12); g().beginPath(); g().moveTo(0, -110); g().lineTo(92, -74); g().bezierCurveTo(92, 30, 56, 84, 0, 116); g().bezierCurveTo(-56, 84, -92, 30, -92, -74); g().closePath(); g().fillStyle = '#3E7FC4'; g().fill(); g().restore(); check(0, 4, 90, '#FFFFFF', (t - wt('d1', 'pengaman')) * 2.5); }));
    });
    chip(t, wt('d1', 'pengaman'), 540, 505, 'ada lapisan pengaman', { color: '#1B2A41', ink: '#FFFFFF' });
  } else if (t < st('d5') - 0.15) {
    const restore = inn(t, st('d4') - 0.1, 0.4);
    alpha(1 - restore, () => {
      enter(t, st('d3') - 0.15, 540, 820, () => calendar(t), { from: [0, 120] });
      [['Google Foto', 'foto', 215], ['Google Drive', 'drive', 530], ['Foto iPhone', 'iphone', 855]].forEach(([s, w, x]) => chip(t, wt('d3', w) - 0.15, x, 1270, s, { color: '#1B2A41', ink: '#FFFFFF', size: 30 }));
    });
    alpha(restore, () => {
      const press = wt('d4', 'ketuk'), u = inOut((t - press - 0.05) / 0.8);
      trash(540, 1060, 1.0, 0.95 * inn(t, st('d4')));
      photo(540, lerp(940, 650, u) + bob(t, 6) * u, lerp(0.3, 0.95, u), lerp(0.5, -0.04, u), 0);
      enter(t, st('d4'), 540, 1285, () => { const down = between(t, press - 0.05, press + 0.15); card(340, 1232 + down * 6, 400, 108, '#2E9E6B', 54); text('Pulihkan', 564, 1302 + down * 6, 46, '#FFFFFF', { w: 800 }); trace([[408, 1280], [386, 1286], [408, 1302]], 1, '#FFFFFF', 7); g().beginPath(); g().arc(410, 1302, 20, -1.57, 1.4); g().strokeStyle = '#FFFFFF'; g().lineWidth = 7; g().stroke(); });
      tap(t, press, 640, 1286, '#FFD36B');
    });
  } else {
    const k = clamp((t - wt('d5', 'dihapus')) / 1.15), shake = k > 0 && k < 0.3 ? Math.sin(t * 70) * 10 * (1 - k / 0.3) : 0;
    ctx((c) => { c.translate(shake, 0); trash(540, 1060, 1.15, between(t, st('d5') - 0.1, st('d5') + 0.8), '#D1493B'); });
    if (k <= 0) photo(540, 650 + bob(t, 8), 0.95, -0.04, 0);
    else { shatter(k, 388, 478, 304, 350, ['#8CC7EA', '#FFFFFF', '#4F8A6B', '#FFD36B'], { n: 260, fall: 620 }); }
    chip(t, wt('d5', 'permanen') - 0.2, 540, 1300, 'dihapus permanen', { color: '#1B2A41', ink: '#FFFFFF', size: 46 });
  }
  titles(t, [['d1', 'PENGAMAN'], ['d2', 'MASUK SAMPAH'], ['d3', 'SEKITAR 30 HARI'], ['d4', 'BISA KEMBALI'], ['d5', 'PERMANEN']], ink);
}

// ------------------------------------------------------------------ 5. TRIM inside the drive
function board5() { pcb(21, '#0E4A42'); }
const NCELL = (i) => ({ x: 238 + (i % 6) * 104, y: 848 + Math.floor(i / 6) * 118 });
const STALE = [2, 3, 8, 9, 14, 15];
function laptop(x, y, s) {
  move(x, y, s, 0, () => { ground(0, 150, 250); card(-190, -150, 380, 250, '#2A303D', 20); rr(-172, -132, 344, 214, 8, '#EAF0F6'); for (let i = 0; i < 6; i++) scenery(i + 1, -154 + (i % 3) * 106, -112 + Math.floor(i / 3) * 90, 96, 78, 8); poly([[-232, 100], [232, 100], [262, 140], [-262, 140]], '#B9C2CF'); rr(-262, 136, 524, 16, 8, '#8E97AD'); rr(-58, 108, 116, 20, 6, '#98A2B3'); });
}
function s5(t) {
  layer('board5', board5, { blur: 2, t, depth: 0.4 });
  if (t < st('e2') - 0.1) {
    enter(t, st('e1') - 0.3, 340, 850, () => laptop(360, 820 + bob(t, 7), 1.15), { from: [-200, 0] });
    enter(t, wt('e1', 'hp') - 0.3, 840, 980, () => phone(700, 750 + bob(t, 7, 1.6, 2), 280, 500, (x, y, w) => { for (let i = 0; i < 8; i++) scenery(i, x + 16 + (i % 2) * 112, y + 80 + Math.floor(i / 2) * 96, 100, 86, 10); }), { from: [200, 0] });
    callout(t, wt('e1', 'ssd') - 0.15, 280, 1000, 290, 1200, 'SSD');
    callout(t, wt('e1', 'berbeda') - 0.3, 840, 750, 700, 560, 'penyimpanan flash');
  } else {
    camera(t, [[st('e2') - 0.1, 540, 830, 1.0], [st('e3') - 0.1, 540, 860, 1.03], [st('e4') - 0.1, 540, 880, 1.05], [st('e6') - 0.1, 540, 830, 1.0]], () => {
      // M.2 board with controller and flash
      g().save(); g().translate(540, 630); g().scale(0.88, 0.88); g().translate(-540, -630);
      enter(t, st('e2') - 0.1, 540, 950, () => {
        g().save(); shadow('rgba(0,0,0,0.5)', 44, 24); rr(150, 640, 780, 690, 26, '#163A2E'); g().restore();
        for (let i = 0; i < 16; i++) rr(230 + i * 39, 1322, 22, 58, 4, '#D9B45A');
        rr(172, 660, 736, 138, 14, '#20242F'); text('CONTROLLER', 320, 745, 34, '#C9D2E3', { f: 'M', w: 800 });
        for (let i = 0; i < 14; i++) rr(520 + i * 27, 690, 12, 78, 4, '#394052');
        package_(198, 824, 684, 470, '', { pins: 10 });
        for (let i = 0; i < 24; i++) {
          const { x, y } = NCELL(i), m = STALE.indexOf(i), mark = clamp((t - wt('e3', 'tidak') + 0.2 - m * 0.08) * 4), clean = clamp((t - wt('e4', 'membersihkannya') - (i % 6) * 0.12) * 3);
          rr(x, y, 90, 104, 12, '#3F8A7C'); rr(x + 7, y + 7, 76, 9, 4, 'rgba(255,255,255,0.18)');
          if (m >= 0) {
            rr(x, y, 90, 104, 12, '#FFD36B'); scenery(0, x + 12, y + 24, 66, 56, 8);
            alpha(mark, () => { rr(x, y, 90, 104, 12, 'rgba(40,44,54,0.62)'); cross(x + 45, y + 52, 20, '#FF9C8A', mark); });
            alpha(clean, () => { rr(x, y, 90, 104, 12, '#0F1B22', '#7FE0C8', 4); });
            shatter(clamp((t - wt('e4', 'membersihkannya') - (i % 6) * 0.12) / 0.8), x, y, 90, 104, ['#FFD36B', '#8CC7EA', '#FF9C8A'], { n: 18, seed: 80 + m, fall: 240 });
          }
        }
      }, { from: [0, 160] });
      // the sweeping cleaner
      const sw = (t - wt('e4', 'membersihkannya') + 0.15) / 1.3;
      if (sw > 0 && sw < 1) { const x = lerp(200, 880, inOut(sw)); rr(x - 8, 835, 16, 450, 8, '#7FE0C8'); poly([[x - 70, 835], [x - 8, 835], [x - 8, 1285], [x - 70, 1285]], 'rgba(127,224,200,0.16)'); }
      // command envelope flying into the controller
      const fly = inOut((t - wt('e3', 'memberi') + 0.35) / 0.9), ex = lerp(920, 590, fly), ey = lerp(520, 728, fly) - Math.sin(fly * Math.PI) * 120;
      alpha(inn(t, wt('e2', 'trim') - 0.2) * (1 - clamp((fly - 0.92) / 0.08)), () => move(ex, ey + (1 - fly) * bob(t, 8, 2.4), lerp(1.1, 0.45, fly), Math.sin(fly * Math.PI) * -0.2, () => { g().save(); shadow('rgba(0,0,0,0.4)', 24, 12); rr(-130, -80, 260, 160, 16, '#FFF6E6'); g().restore(); trace([[-126, -74], [0, 16], [126, -74]], 1, '#C9B98F', 6); rr(-78, -8, 156, 66, 12, '#D1493B'); text('TRIM', 0, 42, 48, '#FFFFFF', { f: 'A', w: 400, ls: 4 }); }));
      if (fly >= 1) circle(560, 728, 40 + 140 * out3((t - wt('e3', 'memberi') - 0.55) / 0.7), null, rgba('#7FE0C8', 1 - clamp((t - wt('e3', 'memberi') - 0.55) / 0.7)), 8);
      g().restore();
    });
    alpha(between(t, st('e3'), st('e4') - 0.1), () => callout(t, wt('e3', 'tidak') - 0.2, 497, 872, 540, 525, 'blok ini sudah tidak dipakai'));
    alpha(between(t, st('e4'), st('e5') - 0.1), () => chip(t, wt('e4', 'belakang') - 0.3, 540, 525, 'dibersihkan diam-diam', { color: '#7FE0C8' }));
    alpha(between(t, st('e5'), st('e6') - 0.1), () => chip(t, wt('e5', 'mengecil') - 0.5, 540, 525, 'peluang pulih menyusut', { color: '#D8594A', ink: '#FFFFFF' }));
    // recovery app that finds nothing useful
    if (t > st('e6') - 0.15) alpha(inn(t, st('e6') - 0.15), () => {
      g().fillStyle = 'rgba(5,30,26,0.82)'; g().fillRect(-200, 460, 1480, 940);
      enter(t, st('e6') - 0.1, 540, 900, () => {
        card(170, 560, 740, 700, '#F4F1EA', 34); text('Aplikasi Pemulih', 540, 650, 44, C.ink, { w: 800 }); text('ilustrasi', 540, 694, 26, '#8A8F9C', { w: 700 });
        for (let i = 0; i < 9; i++) { const x = 230 + (i % 3) * 215, y = 730 + Math.floor(i / 3) * 150; rr(x, y, 190, 130, 16, '#DCD7CC'); if (i === 4) { ctx((c) => { c.beginPath(); c.rect(x, y, 190, 48); c.clip(); scenery(0, x, y, 190, 130, 16); }); text('rusak', x + 95, y + 100, 28, '#B0574A', { w: 800 }); } else text('?', x + 95, y + 92, 64, '#A8A298', { f: 'A', w: 400 }); }
        const mx = 540 + Math.sin(t * 2.2) * 220, my = 940 + Math.cos(t * 1.7) * 130;
        circle(mx, my, 78, 'rgba(140,199,234,0.25)'); circle(mx, my, 78, null, '#2A303D', 18); trace([[mx + 58, my + 58], [mx + 140, my + 140]], 1, '#2A303D', 30);
      });
    });
  }
  dust(t, 20, '#BFF5E4', 0.14, 13);
  titles(t, [['e1', 'SSD DAN HP'], ['e2', 'PERINTAH TRIM'], ['e3', 'BLOK DITANDAI'], ['e4', 'DIBERSIHKAN'], ['e5', 'SULIT PULIH'], ['e6', 'JANGAN BERHARAP']], '#FFF6E6');
}

// ------------------------------------------------------------------ 6. first aid for a lost file
function desk6() {
  fill('#F4AB6A', '#C96A3D');
  for (let i = 0; i < 26; i++) { const r = seeded(30 + i); move(r() * 1100, 220 + r() * 1200, 1, r() * 3, () => { if (i % 3 === 0) { rr(-90, -8, 180, 16, 8, '#2F4A73'); poly([[90, -8], [116, 0], [90, 8]], '#E9D9B8'); } else if (i % 3 === 1) { circle(0, 0, 46, 'rgba(255,255,255,0.35)'); } else rr(-60, -60, 120, 120, 8, '#FFE08A'); }); }
}
function s6(t) {
  layer('desk6', desk6, { blur: 12, t, depth: 0.7 });
  const ink = '#2A1C16';
  camera(t, [[st('f1') - 0.5, 540, 900, 1.12], [st('f1') + 0.6, 540, 860, 1.0], [st('f2') - 0.1, 540, 700, 1.08], [st('f3') - 0.1, 540, 860, 1.08], [st('f4') - 0.1, 540, 1040, 1.08], [st('f5') - 0.1, 540, 850, 1.0]], () => {
    enter(t, st('f1') - 0.3, 540, 900, () => {
      card(100, 480, 880, 880, '#9B6B43', 36); card(136, 540, 808, 784, '#FFFBF2', 18);
      rr(390, 446, 300, 92, 20, '#A7AFC0'); rr(430, 424, 220, 50, 25, '#8E97AD'); circle(540, 450, 14, '#525A6C'); rr(410, 466, 260, 14, 7, 'rgba(255,255,255,0.4)');
      rr(510, 582, 60, 60, 14, '#D1493B'); rr(532, 592, 16, 40, 3, '#FFFFFF'); rr(520, 604, 40, 16, 3, '#FFFFFF');
      text('JANGAN PANIK', 540, 718, 68, ink, { f: 'A', w: 400, ls: 3 });
      const rows = [['f2', 'sampah', 'Cek tempat sampah', (x, y) => trash(x, y + 4, 0.22, between(t, st('f2'), en('f2')))], ['f3', 'cadangan', 'Cek cadangan cloud', (x, y) => cloud(x, y, 0.3, '#6C9FD8')], ['f4', 'menyimpan', 'Stop simpan data baru', (x, y) => { circle(x, y, 40, null, '#D1493B', 11); trace([[x - 28, y + 28], [x + 28, y - 28]], 1, '#D1493B', 11); }]];
      rows.forEach(([id, w, label, icon], i) => {
        const y = 830 + i * 165;
        enter(t, st(id) - 0.15, 540, y, () => {
          card(172, y - 68, 736, 138, '#FBEBD5', 24, 0.5); circle(254, y, 54, '#FFFFFF'); icon(254, y);
          text(label, 330, y + 15, 44, ink, { al: 'left', w: 800 });
          rr(826, y - 30, 60, 60, 14, '#FFFFFF', '#C9B298', 4); check(856, y + 2, 46, '#2E9E6B', (t - wt(id, w) - 0.35) * 3);
        }, { from: [260, 0] });
      });
    }, { from: [0, 140] });
  });
  alpha(between(t, st('f1'), st('f2') - 0.1), () => enter(t, wt('f1', 'terhapus') - 0.2, 880, 640, () => { poly([[880, 560], [968, 710], [792, 710]], '#FFD36B', '#2A1C16', 9); text('!', 880, 692, 92, ink, { f: 'A', w: 400 }); }));
  if (t > st('f5') - 0.15) enter(t, st('f5') - 0.1, 540, 1280, () => {
    card(220, 1210, 640, 140, '#2A1C16', 70);
    circle(296, 1280, 46, '#FFF6E6'); rr(284, 1218, 24, 18, 5, '#FFF6E6'); trace([[296, 1280], [296 + Math.sin(t * 7) * 30, 1280 - Math.cos(t * 7) * 30]], 1, '#D1493B', 8); circle(296, 1280, 7, C.ink);
    text('makin cepat, makin baik', 602, 1294, 38, '#FFE08A', { w: 800 });
  });
  titles(t, [['f1', 'TERHAPUS?'], ['f2', 'LANGKAH 1'], ['f3', 'LANGKAH 2'], ['f4', 'LANGKAH 3'], ['f5', 'CEPAT BERTINDAK']], ink);
}

// ------------------------------------------------------------------ 7. copies elsewhere
function map7() {
  fill('#2E6F9E', '#173E64');
  for (let r = 160; r < 1100; r += 120) circle(540, 840, r, null, 'rgba(255,255,255,0.07)', 4);
  const q = seeded(77); for (let i = 0; i < 70; i++) { const x = q() * 1080, y = 220 + q() * 1180; circle(x, y, 5, 'rgba(255,255,255,0.22)'); if (i % 3 === 0) trace([[x, y], [x + (q() - 0.5) * 240, y + (q() - 0.5) * 240]], 1, 'rgba(255,255,255,0.10)', 3); }
}
function s7(t) {
  layer('map7', map7, { blur: 2, t, depth: 0.6 });
  const del = wt('g5', 'menghapus'), mid = [540, 860];
  camera(t, [[st('g1') - 0.5, 540, 860, 1.3], [st('g1') + 0.8, 540, 850, 1.03], [st('g2') - 0.1, 400, 760, 1.08], [st('g3') - 0.1, 680, 760, 1.08], [st('g4') - 0.1, 540, 940, 1.08], [st('g5') - 0.1, 540, 850, 1.0]], () => {
    const link = (t0, p) => { const k = clamp((t - t0) / 0.5); trace([mid, p], k, 'rgba(255,255,255,0.65)', 6, [18, 16]); if (k >= 1) packets([mid, p], t, '#FFD36B', 2, 0.6, 11); };
    link(wt('g2', 'cadangan') - 0.4, [260, 670]); link(wt('g3', 'aplikasi') - 0.4, [820, 680]); link(wt('g4', 'hp') - 0.5, [540, 1170]);
    enter(t, wt('g2', 'cadangan') - 0.3, 260, 670, () => { cloud(260, 650 + bob(t, 8), 1.15); scenery(0, 215, 630 + bob(t, 8), 92, 74, 8); });
    enter(t, wt('g3', 'aplikasi') - 0.3, 820, 680, () => { const y = 690 + bob(t, 8, 1.5, 2); card(690, y - 140, 260, 250, '#DDF5EC', 36); poly([[730, y + 108], [720, y + 160], [790, y + 108]], '#DDF5EC'); rr(712, y - 118, 170, 40, 20, '#FFFFFF'); text('lihat ini!', 796, y - 90, 24, C.ink, { w: 700 }); rr(760, y - 66, 168, 156, 16, '#6DD5A8'); scenery(0, 770, y - 56, 148, 112, 10); text('dibaca ✓', 876, y + 80, 20, C.ink, { w: 700 }); });
    enter(t, wt('g4', 'hp') - 0.4, 540, 1170, () => { phone(435, 1010, 210, 360, (x, y) => scenery(0, x + 14, y + 70, 138, 150, 10)); circle(690, 1070, 52, '#FFC98A'); circle(690, 1056, 20, '#2C2135'); rr(658, 1078, 64, 36, 18, '#2C2135'); });
    const gone = t > del + 0.1;
    if (!gone) enter(t, st('g1') - 0.2, 540, 860, () => photo(540, 860 + bob(t, 6), 0.68, -0.04, 0));
    shatter(clamp((t - del - 0.1) / 1.0), 432, 738, 218, 250, ['#8CC7EA', '#FFFFFF', '#4F8A6B', '#FFD36B'], { n: 160, fall: 300 });
    alpha(inn(t, del + 0.35), () => { g().setLineDash([20, 16]); rr(432, 738, 216, 250, 18, null, '#FF9C8A', 6); g().setLineDash([]); cross(540, 863, 48, '#FF9C8A', (t - del - 0.35) * 2.5); });
    if (t > del + 0.3) for (const [i, [x, y]] of [[380, 590], [930, 570], [360, 1060]].entries()) enter(t, wt('g5', 'semuanya') - 0.5 + i * 0.14, x, y, () => { circle(x, y, 44, '#2E9E6B'); check(x, y + 2, 40, '#FFFFFF', 1); });
  });
  alpha(fade(t, st('g2') - 0.2), () => chip(t, wt('g1', 'salinan') - 0.2, 540, 505, 'satu foto, banyak salinan', { color: '#FFD36B', size: 36 }));
  titles(t, [['g1', 'SALINAN LAIN'], ['g2', 'DI CADANGAN'], ['g3', 'DI OBROLAN'], ['g4', 'DI HP ORANG'], ['g5', 'MASIH ADA']], '#FFF6E6');
}

// ------------------------------------------------------------------ 8. encryption and the key
const PLAIN = ['foto liburan keluarga', 'catatan belanja bulanan', 'nomor teman sekolah', 'video ulang tahun adik', 'tugas kuliah semester'];
function vault() {
  fill('#1B2230', '#0A0D14');
  const r = seeded(55);
  for (let i = 0; i < 46; i++) for (let j = 0; j < 26; j++) if (r() < 0.55) text('0123456789ABCDEF'[Math.floor(r() * 16)], 20 + j * 42, 230 + i * 27, 22, 'rgba(120,200,180,0.16)', { f: 'M', w: 500 });
}
function scramble(str, i, t, k) {
  const A = 'ABXZQ7#4&K9$%MRVT28@1L', r = seeded(101 + i * 977 + Math.floor(t * 8) * 131);
  return Array.from(str, (c, j) => { const rc = A[Math.floor(r() * A.length)]; return c === ' ' ? ' ' : j / str.length < k ? rc : c; }).join('');
}
function padlock(x, y, s, open) {
  move(x, y, s, 0, () => { g().save(); g().translate(0, -open * 46); g().beginPath(); g().moveTo(-70, 0); g().lineTo(-70, -70); g().arc(0, -70, 70, Math.PI, 0); g().lineTo(70, -open * -6 - 20 * open); g().strokeStyle = '#B9C2CF'; g().lineWidth = 34; g().lineCap = 'round'; g().stroke(); g().restore(); g().save(); shadow('rgba(0,0,0,0.4)', 30, 14); rr(-118, -18, 236, 190, 30, '#E9B949'); g().restore(); rr(-118, -18, 236, 44, [30, 30, 0, 0], 'rgba(255,255,255,0.25)'); circle(0, 62, 28, '#3A2A10'); rr(-11, 68, 22, 58, 8, '#3A2A10'); });
}
function s8(t) {
  layer('vault', vault, { t, depth: 0.8 });
  camera(t, [[st('h1') - 0.5, 540, 850, 1.14], [st('h1') + 0.7, 540, 840, 1.0], [st('h3') - 0.1, 540, 880, 1.04], [st('h4') - 0.1, 540, 850, 1.0], [st('h5') - 0.1, 540, 790, 1.06], [st('h6') - 0.1, 540, 850, 1.0]], () => {
    const k = t < st('h3') - 0.15 ? clamp((t - wt('h1', 'mengacak') + 0.3) / 1.1) : t < st('h4') - 0.15 ? 1 - clamp((t - wt('h3', 'kunci') + 0.1) / 0.8) : clamp((t - wt('h4', 'dimusnahkan')) / 0.7);
    if (t < st('h6') - 0.15) {
      card(130, 500, 820, 460, '#13251F', 30);
      for (const [i, c] of ['#FF6B5E', '#F2B33D', '#6DD58A'].entries()) circle(174 + i * 34, 540, 10, c);
      text('isi memori', 540, 551, 26, '#7FA898', { f: 'M', w: 700 });
      PLAIN.forEach((s, i) => text(scramble(s, i, t, k), 180, 628 + i * 72, 38, k > 0.5 ? '#7FE0C8' : '#FFF6E6', { al: 'left', f: 'M', w: 700 }));
    }
    if (t < st('h4') - 0.15) {
      enter(t, st('h1'), 540, 1130, () => padlock(t < st('h3') - 0.15 ? 540 : lerp(540, 760, inOut((t - st('h3') + 0.15) / 0.5)), 1110, 1, between(t, wt('h3', 'kunci') + 0.1, st('h4'))));
      if (t > st('h3') - 0.15) enter(t, st('h3') - 0.1, 330, 1140, () => key(360, 1140 + bob(t, 7), 1.05, lerp(-0.4, 0, inn(t, wt('h3', 'kunci') - 0.2))), { from: [-240, 0] });
    } else if (t < st('h6') - 0.15) {
      const boom = wt('h4', 'dimusnahkan'), q = clamp((t - boom) / 0.9);
      if (q <= 0) key(590, 1140 + bob(t, 7), 1.15);
      shatter(q, 360, 1050, 420, 180, ['#E9B949', '#FFD36B', '#B8872E'], { n: 110, fall: 260 });
      if (q > 0 && q < 0.7) circle(560, 1140, 60 + 400 * out3(q), null, rgba('#FF9C8A', 0.8 * (1 - q / 0.7)), 10);
      alpha(between(t, st('h4'), st('h5') - 0.1), () => enter(t, wt('h4', 'pabrik') - 0.3, 540, 1310, () => { const press = wt('h4', 'dimusnahkan') - 0.15; card(250, 1256, 580, 108, '#D1493B', 54); text('Reset ke pengaturan pabrik', 540, 1323, 36, '#FFFFFF', { w: 800 }); tap(t, press, 700, 1310, '#FFD36B'); }));
      alpha(between(t, st('h5'), st('h6') - 0.1), () => { chip(t, wt('h5', 'tanpa'), 540, 1080, 'tanpa kunci', { color: '#D1493B', ink: '#FFFFFF' }); chip(t, wt('h5', 'acak') - 0.4, 540, 1200, 'hanya huruf acak', { color: '#FFF6E6' }); });
    }
  });
  if (t > st('h6') - 0.15) {
    const side = (x, t0, head, col, body) => enter(t, t0, x, 900, () => { card(x - 230, 520, 460, 790, '#FFFBF2', 34); rr(x - 230, 520, 460, 130, [34, 34, 0, 0], col); text(head, x, 604, 40, '#FFFFFF', { w: 800 }); body(); }, { from: [x < 540 ? -200 : 200, 0] });
    side(300, st('h6') - 0.1, 'Hapus satu-satu', '#8E97AD', () => { for (let i = 0; i < 6; i++) { const y = 690 + i * 96, gone = t > st('h6') + 0.3 + i * 0.3; rr(100, y, 400, 76, 14, '#EDE7DB'); if (!gone) { scenery(i, 112, y + 8, 76, 60, 8); rr(208, y + 22, 220, 12, 6, '#B8B2A6'); rr(208, y + 46, 150, 12, 6, '#D0CABD'); } else { text('sisa data?', 300, y + 50, 30, '#B0574A', { w: 800 }); } } });
    side(780, wt('h6', 'reset') - 0.3, 'Reset pabrik', '#2E9E6B', () => { key(800, 830, 0.8, 0, '#E9B949'); const k = clamp((t - wt('h6', 'kuat') + 0.3) / 0.6); cross(790, 830, 96, '#D1493B', k * 1.2); text('kunci musnah', 780, 1040, 42, C.ink, { w: 800 }); text('data tak terbaca', 780, 1100, 34, '#5A6070', { w: 700 }); circle(780, 1210, 56, '#2E9E6B'); check(780, 1212, 56, '#FFFFFF', k); });
  }
  titles(t, [['h1', 'DIACAK'], ['h2', 'ENKRIPSI'], ['h3', 'KUNCI RAHASIA'], ['h4', 'KUNCI DIMUSNAHKAN'], ['h5', 'TAK TERBACA'], ['h6', 'LEBIH KUAT']], '#FFF6E6');
}

// ------------------------------------------------------------------ 9. before selling the phone
function shop() {
  fill('#E3F3EA', '#A9D3BF'); g().globalAlpha = 0.55;
  for (let row = 0; row < 3; row++) { const y = 520 + row * 300; rr(-100, y, 1280, 26, 6, '#7FA894'); for (let i = 0; i < 6; i++) { const x = 30 + i * 180 + (row % 2) * 60; rr(x, y - 190, 100, 190, 18, '#3E5C52'); rr(x + 7, y - 180, 86, 168, 12, ['#8CC7EA', '#F6C9A0', '#C9B5E8'][(i + row) % 3]); } }
}
function s9(t) {
  layer('shop', shop, { blur: 11, t, depth: 0.6 });
  const ink = '#123B36', ids = [['i2', 'cadangkan', 'Cadangkan data'], ['i3', 'keluar', 'Keluar akun'], ['i4', 'cabut', 'Cabut SD & SIM'], ['i5', 'pengaturan', 'Reset pabrik']];
  camera(t, [[st('i1') - 0.5, 540, 850, 1.0], [st('i2') - 0.1, 540, 830, 1.03], [st('i3') - 0.1, 540, 830, 1.0], [st('i4') - 0.1, 540, 850, 1.04], [st('i5') - 0.1, 540, 830, 1.0]], () => {
    const cur = ids.reduce((a, [id], i) => (t >= st(id) - 0.15 ? i : a), -1);
    enter(t, st('i1') - 0.3, 540, 830, () => phone(320, 485, 440, 690, (x, y, w, h) => {
      const mid = x + w / 2;
      if (cur < 0) { scenery(1, x + 28, y + 110, w - 56, 330, 22); text('HP bekas', mid, y + 520, 52, C.ink, { w: 800 }); card(x + 80, y + 560, w - 160, 92, '#2E9E6B', 46); text('DIJUAL', mid, y + 621, 42, '#FFFFFF', { w: 800, ls: 4 }); return; }
      const [id, word] = ids[cur], k = t - wt(id, word);
      if (cur === 0) { cloud(mid, y + 210, 0.9, '#6C9FD8'); for (let i = 0; i < 6; i++) { const q = clamp(k * 1.4 - i * 0.14); const sx = x + 46 + (i % 3) * 112, sy = y + 450 + Math.floor(i / 3) * 100; if (q < 1) scenery(i, lerp(sx, mid - 40, inOut(q)), lerp(sy, y + 190, inOut(q)), lerp(96, 40, q), lerp(84, 36, q), 10); } if (k > 1.1) { circle(mid, y + 500, 70, '#2E9E6B'); check(mid, y + 504, 70, '#FFFFFF', (k - 1.1) * 3); } }
      if (cur === 1) { text('Akun', mid, y + 150, 44, C.ink, { w: 800 }); const out = inOut((k - 0.35) / 0.5); alpha(1 - out, () => { circle(mid + out * 260, y + 300, 96, '#8CC7EA'); circle(mid + out * 260, y + 272, 34, '#2C2135'); rr(mid - 56 + out * 260, y + 312, 112, 60, 30, '#2C2135'); text('Google / Apple', mid + out * 260, y + 460, 38, C.ink, { w: 800 }); }); card(x + 70, y + 520, w - 140, 100, out > 0.9 ? '#2E9E6B' : '#D1493B', 50); text(out > 0.9 ? 'sudah keluar' : 'Keluar', mid, y + 585, 40, '#FFFFFF', { w: 800 }); tap(t, wt(id, word) + 0.3, mid + 60, y + 570, '#FFD36B'); }
      if (cur === 2) { rr(x + 60, y + 150, w - 120, 110, 24, '#D9D4C8'); rr(x + 90, y + 190, w - 180, 30, 15, '#8A8578'); const out = out3(k / 0.7); enter(t, st(id), mid - 90, y + 430, () => sdCard(mid - 90, lerp(y + 230, y + 440, out), 1.05, -0.12 * out)); enter(t, wt(id, 'sim') - 0.4, mid + 90, y + 430, () => simCard(mid + 90, lerp(y + 230, y + 440, out3((t - wt(id, 'sim') + 0.4) / 0.6)), 1.05, 0.12)); text('cabut dulu', mid, y + 620, 40, C.ink, { w: 800 }); }
      if (cur === 3) { const go = k > 0.35; g().fillStyle = go ? '#10151D' : '#F4F1EA'; g().fillRect(x, y + 75, w, h - 120); if (!go) { text('Reset pabrik', mid, y + 220, 46, C.ink, { w: 800 }); text('Semua data dihapus', mid, y + 290, 30, '#6A6F7A', { w: 700 }); card(x + 60, y + 460, w - 120, 110, '#D1493B', 55); text('Hapus semua data', mid, y + 529, 34, '#FFFFFF', { w: 800 }); tap(t, wt(id, word) + 0.2, mid + 70, y + 520, '#FFD36B'); } else { move(mid, y + 320, 1, (t * 2.6) % TAU, () => { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; circle(Math.cos(a) * 70, Math.sin(a) * 70, 6 + i * 0.9, `rgba(244,241,234,${0.25 + i * 0.075})`); } }); text('menghapus...', mid, y + 480, 36, '#F4F1EA', { w: 800 }); } }
    }), { from: [0, 160] });
  });
  ids.forEach(([id, word, label], i) => {
    const x = 290 + (i % 2) * 500, y = 1250 + Math.floor(i / 2) * 92, on = t > st(id) - 0.15;
    enter(t, st('i1') + i * 0.14, x, y, () => { card(x - 235, y - 40, 470, 80, on ? '#FFFFFF' : '#D5E7DD', 40, on ? 0.8 : 0.2); circle(x - 190, y, 30, on ? '#2E9E6B' : '#9DBBAE'); if (t > wt(id, word) + 0.3) check(x - 190, y + 2, 30, '#FFFFFF', (t - wt(id, word) - 0.3) * 3); else text(String(i + 1), x - 190, y + 11, 30, '#FFFFFF', { w: 800 }); text(label, x - 146, y + 12, 34, ink, { al: 'left', w: 800 }); });
  });
  titles(t, [['i1', 'SEBELUM DIJUAL'], ['i2', 'CADANGKAN'], ['i3', 'KELUAR AKUN'], ['i4', 'CABUT KARTU'], ['i5', 'RESET PABRIK']], ink);
}

// ------------------------------------------------------------------ 10. recap
function night() {
  fill('#43345A', '#1E172B');
  const r = seeded(91); for (let i = 0; i < 18; i++) move(r() * 1080, 240 + r() * 1150, 0.4 + r() * 0.7, (r() - 0.5) * 0.9, () => { rr(-130, -150, 260, 300, 16, 'rgba(255,255,255,0.12)'); scenery(i % 9, -112, -132, 224, 220); });
  g().fillStyle = 'rgba(30,23,43,0.66)'; g().fillRect(-200, -200, 1480, 2400);
}
function s10(t) {
  layer('night', night, { blur: 14, t, depth: 1 });
  dust(t, 44, '#FFE8B0', 0.2, 17);
  const chalk = '#F6F3E8', yellow = '#FFE08A';
  alpha(fade(t, st('j3') - 0.25), () => {

    kinetic(t, st('j1') - 0.3, 'DIHAPUS BELUM', 540, 375, 110, chalk, { rule: null });
    kinetic(t, wt('j1', 'memusnahkan') - 0.4, 'TENTU MUSNAH', 540, 505, 110, yellow);
    camera(t, [[st('j1') - 0.5, 540, 900, 1.0], [st('j2') - 0.1, 540, 900, 1.18]], () => {
      const q = clamp((t - wt('j2', 'menunggu') + 0.2) / 2.2), top = 1120 - 430 * q;
      enter(t, st('j1') - 0.2, 540, 900, () => photo(540, 900 + bob(t, 8), 1.15, -0.04, 0));
      ctx((c) => { c.beginPath(); c.rect(300, top, 480, 1130 - top); c.clip(); card(362, 692, 356, 430, '#D8594A', 18); for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) text((i * 3 + j) % 2 ? '1' : '0', 390 + i * 43, 740 + j * 45, 30, 'rgba(255,255,255,0.45)', { f: 'M', w: 700 }); });
      if (q > 0 && q < 1) rr(330, top - 5, 420, 10, 5, '#FFF6E6');
    });
    chip(t, wt('j2', 'ditimpa') - 0.25, 540, 1270, 'menunggu ditimpa', { color: yellow });
  });
  if (t > st('j3') - 0.25) alpha(inn(t, st('j3') - 0.25), () => {
    kinetic(t, st('j3') - 0.2, 'PERNAH MENYESAL', 540, 370, 108, chalk, { rule: null });
    kinetic(t, st('j3') + 0.1, 'MENGHAPUS APA?', 540, 495, 108, yellow);
    [['foto lama', 300, 690, '#FFB3A4', 0], ['chat penting', 780, 700, '#FFE08A', 1], ['tugas', 300, 890, '#B5EFC9', 2], ['nomor HP', 780, 900, '#BBDDFF', 3]].forEach(([s, x, y, c, i]) => enter(t, st('j3') + 0.25 + i * 0.18, x, y, () => { const yy = y + bob(t, 7, 1.7, i); card(x - 205, yy - 74, 410, 148, c, 46); poly([[x - 90, yy + 70], [x - 110, yy + 112], [x - 40, yy + 70]], c); text(s, x, yy + 16, 46, C.ink, { w: 800 }); }, { rot: i % 2 ? 0.2 : -0.2 }));
    chip(t, wt('j3', 'komentar'), 540, 1100, 'tulis di kolom komentar', { color: '#FFF6E6', size: 40 });
    enter(t, st('j4'), 540, 1260, () => { const press = wt('j4', 'berikutnya') - 0.2, on = t > press; card(270, 1198, 540, 124, on ? '#5B6172' : '#D1493B', 62); text(on ? 'DIIKUTI' : 'IKUTI', on ? 510 : 540, 1286, 66, '#FFFFFF', { f: 'A', w: 400, ls: 4 }); if (on) check(690, 1262, 52, '#FFFFFF', (t - press) * 4); tap(t, press, 650, 1262, '#FFD36B'); });
  });
}

// ------------------------------------------------------------------ recorded sound effects
const events = [
  ['click', wt('a1', 'menghapus')], ['swish2', wt('a1', 'menghapus') + 0.45, 0.6], ['thump', wt('a1', 'lenyap') + 0.1], ['glass', wt('a2', 'mengosongkan'), 0.6], ['pop', wt('a3', 'belum')], ['popin', wt('a4', 'mana') - 0.2], ['tick', wt('a5', 'memori') - 0.2],
  ['paper', st('b1') - 0.2, 0.8], ['popin', wt('b2', 'buku')], ['card1', st('b3') - 0.2], ['swish2', wt('b4', 'dicoret'), 0.7], ['pop', wt('b5', 'rak') - 0.5],
  ['tick', wt('c1', 'kosong') - 0.2], ['popin', wt('c2', 'ditimpa') - 0.2], ['card1', wt('c3', 'video') + 0.2], ['card2', wt('c3', 'video') + 0.9], ['thump', wt('c4', 'sulit') - 0.3], ['click', wt('c5', 'menghapus')],
  ['popin', wt('d1', 'pengaman')], ['drop', wt('d2', 'masuk') + 0.4], ['flip', st('d3'), 0.7], ['click', wt('d4', 'ketuk')], ['swish3', wt('d4', 'ketuk') + 0.1, 0.6], ['glass', wt('d5', 'dihapus')],
  ['popin', wt('e1', 'ssd') - 0.15], ['paper', wt('e2', 'trim') - 0.2], ['swish1', wt('e3', 'memberi') - 0.3, 0.7], ['swish3', wt('e4', 'membersihkannya'), 0.7], ['pop', wt('e5', 'mengecil') - 0.5], ['tick', st('e6')],
  ['popin', wt('f1', 'terhapus') - 0.2], ['click', wt('f2', 'sampah') + 0.35], ['click', wt('f3', 'cadangan') + 0.35], ['click', wt('f4', 'menyimpan') + 0.35], ['bell', wt('f5', 'cepat')],
  ['swish2', st('g2'), 0.6], ['swish1', st('g3'), 0.6], ['swish2', st('g4'), 0.6], ['glass', wt('g5', 'menghapus') + 0.1], ['pop', wt('g5', 'semuanya') - 0.5],
  ['tick', wt('h1', 'mengacak')], ['popin', wt('h2', 'enkripsi') - 0.1], ['bell', wt('h3', 'kunci'), 0.6], ['glass', wt('h4', 'dimusnahkan')], ['pop', wt('h5', 'acak') - 0.4], ['popin', wt('h6', 'reset') - 0.3],
  ['paper', st('i1') - 0.2], ['tick', wt('i2', 'cadangkan') + 0.3], ['tick', wt('i3', 'keluar') + 0.3], ['tick', wt('i4', 'cabut') + 0.3], ['shutter', wt('i5', 'pengaturan')],
  ['flip', st('j1') - 0.4], ['swish1', wt('j2', 'menunggu'), 0.6], ['popin', wt('j3', 'komentar')], ['bell', wt('j4', 'berikutnya') - 0.2],
];

const themes = [{ cut: 'iris' }, { cut: 'blinds' }, { cut: 'zoom' }, { light: true, cut: 'swipe' }, { cut: 'down' }, { light: true, cut: 'blinds' }, { cut: 'iris' }, { cut: 'zoom' }, { light: true, cut: 'swipe' }, { cut: 'wipe' }];
await E.run({ K, scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], label: 'HAPUS FILE', events, themes });
