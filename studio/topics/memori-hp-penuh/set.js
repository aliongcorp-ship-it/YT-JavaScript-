// set.js — the storage room of "Memori HP Penuh? 6 Penyebab dan Cara Mengatasinya": a slate bench under a
// painted concrete wall, a steel shelving rack with boxes behind the phone and a pendant lamp on the
// right. Six zones along x (40 units apart): the hook, the causes, the easy steps, the heavier steps,
// the last touches and the summary.
// Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, mat, tex } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { TAU, mk, mkCanvas, cv, seeded, planeXZ, mipsOf } from './geo.js';
import { SEAT, RACK, LAMP, CRATE, approxSign, buildWall, buildRack, buildLamp, buildDock, seatPhone, buildBox, buildCrate, buildBin, buildCube, buildPrint, buildTile, buildCloud, buildGauge, buildCalendar, buildFolder, buildFileCard, buildServiceSign, buildFinger } from './stage.js';

export const ZONES = { hook: 0, cause: 40, easy: 80, load: 120, final: 160, sum: 200 };
/** The bench top. */
export const TABLE = { x0: -7, x1: 7, z0: -3.6, z1: 5, px: 256 };
/** Where the props stand (zone-local). */
export const POS = {
  bin: [1.5, 0, 0.8],
  gauge: [-1.45, 0, 0.75],
  cloud: [1.5, 2.55, -0.4],
  calendar: [1.45, 0, 0.8],
  folder: [1.4, 0, 0.85],
  service: [1.5, 0, 0.85],
  finger: [0.6, 1.2, 1.0],
  file4k: [1.25, 0, 0.7],
  file1080: [1.3, 0, 0.7],
  tile: [
    [1.15, 0, 0.8],
    [1.95, 0, 0.65],
    [1.7, 0, 1.35],
  ],
};
/** Where cause box i (0..4) stands in the row in front of the phone. */
export const boxPos = (i) => [(i - 2) * 0.63, 0, 1.6 + 0.06 * Math.abs(i - 2)];
/** Where the crate of the current step stands in chapters 3 to 5. */
export const STEP_POS = [-1.05, 0, 1.5];
/** Where crate i (0..5) stands in the row in front of the phone. */
export const cratePos = (i) => [(i - 2.5) * 0.5, 0, 1.6 + 0.07 * Math.abs(i - 2.5)];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const prog = (t, a, b) => clamp01((t - a) / (b - a));
const E3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, k) => a + (b - a) * k;

/** The five things that fill the storage, in the order of chapter 2. */
export const SEG = [
  { key: 'foto', name: 'Foto & video', gb: 38, col: '#ffc857' },
  { key: 'chat', name: 'Media chat', gb: 14, col: '#5ad1c8' },
  { key: 'cache', name: 'Cache', gb: 9, col: '#9be564' },
  { key: 'ganda', name: 'File ganda & unduhan', gb: 7, col: '#ff8a5c' },
  { key: 'sistem', name: 'Sistem & data aplikasi', gb: 53, col: '#c3a6ff' },
];
export const TOTAL = 128;
/** After the six steps: 0 + 1 + 6 + 5 + 47 = 59 GB. */
export const AFTER = { foto: 0, chat: 1 / 14, cache: 6 / 9, ganda: 5 / 7, sistem: 47 / 53 };
export const USED_AFTER = 59 / TOTAL;
/** After the first three steps: the chat media and the cache are smaller. */
export const STEP3 = { foto: 1, chat: 1 / 14, cache: 6 / 9, ganda: 1, sistem: 1 };
/** The five cause boxes. */
const BOXES = [
  { icon: 'photo', text: 'FOTO', hex: '#c59b6a' },
  { icon: 'chat', text: 'CHAT', hex: '#bd9160' },
  { icon: 'cache', text: 'CACHE', hex: '#c9a273' },
  { icon: 'dup', text: 'GANDA', hex: '#b98d5c' },
  { icon: 'system', text: 'SISTEM', hex: '#c59b6a' },
];
/** The prints: [seed, kind]. Print 3 is a copy of print 2. */
const PRINTS = [
  [3, 'land'],
  [5, 'blur'],
  [7, 'land'],
  [7, 'land'],
  [11, 'shot'],
];
/** The boxes that stand on the rack: set dressing. */
const RACK_Z = (RACK.z0 + RACK.z1) / 2;
const RACK_BOXES = [
  { x: -1.95, y: 0.875, w: 0.8, h: 0.55, d: 0.62, hex: '#b98d5c', rot: 0.06, icon: 'archive', text: 'ARSIP' },
  { x: -1.05, y: 0.875, w: 0.62, h: 0.42, d: 0.5, hex: '#c9a273', rot: -0.05, plain: true },
  { x: 1.1, y: 0.875, w: 0.7, h: 0.5, d: 0.56, hex: '#c59b6a', rot: 0.04, icon: 'archive', text: 'DOKUMEN' },
  { x: 1.95, y: 0.875, w: 0.66, h: 0.62, d: 0.6, hex: '#b58d5c', rot: -0.08, plain: true },
  { x: -1.75, y: 2.075, w: 0.9, h: 0.6, d: 0.64, hex: '#c59b6a', rot: 0.03, icon: 'archive', text: 'CADANGAN' },
  { x: 1.7, y: 2.075, w: 0.8, h: 0.5, d: 0.6, hex: '#b98d5c', rot: -0.04, plain: true },
];

// ------------------------------------------------------------------ the bench top
function benchCanvas() {
  const { x0, x1, z0, z1, px } = TABLE;
  const W = (x1 - x0) * px;
  const H = (z1 - z0) * px;
  return cv(W, H, (g) => {
    const rnd = seeded(41);
    g.fillStyle = '#474e57';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30000; i++) {
      g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.02 + rnd() * 0.045})` : `rgba(0,0,0,${0.03 + rnd() * 0.07})`;
      g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 2.5, 1 + rnd() * 2.5);
    }
    // long faint scratches along the bench
    for (let i = 0; i < 320; i++) {
      const yy = rnd() * H;
      const xs = rnd() * W;
      const len = W * (0.05 + rnd() * 0.4);
      g.strokeStyle = rnd() > 0.3 ? `rgba(210,220,230,${0.03 + rnd() * 0.07})` : `rgba(10,12,16,${0.05 + rnd() * 0.1})`;
      g.lineWidth = 0.8 + rnd() * 1.6;
      g.beginPath();
      g.moveTo(xs, yy);
      g.lineTo(xs + len, yy + (rnd() - 0.5) * 14);
      g.stroke();
    }
    // the plates of the bench top
    for (let x = 3.5; x < W; x += 3.5 * px) {
      g.fillStyle = 'rgba(12,14,18,0.5)';
      g.fillRect(x - 2, 0, 4, H);
      g.fillStyle = 'rgba(255,255,255,0.07)';
      g.fillRect(x + 2, 0, 2, H);
    }
    g.fillStyle = 'rgba(12,14,18,0.5)';
    g.fillRect(0, H - 2 * px, W, 4);
    // the warm pool of the lamp
    const X = (x) => (x - x0) * px;
    const Y = (z) => (z - z0) * px;
    const pool = g.createRadialGradient(X(0.7), Y(0.8), 20, X(0.7), Y(0.8), px * 4.2);
    pool.addColorStop(0, 'rgba(255,236,200,0.2)');
    pool.addColorStop(0.55, 'rgba(255,232,196,0.06)');
    pool.addColorStop(1, 'rgba(255,232,196,0)');
    g.fillStyle = pool;
    g.fillRect(0, 0, W, H);
    const sh = g.createLinearGradient(0, 0, W, 0);
    sh.addColorStop(0, 'rgba(10,12,16,0.4)');
    sh.addColorStop(0.5, 'rgba(10,12,16,0)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
  });
}

// ------------------------------------------------------------------ the photos
/** A small landscape: sky, sun and three ridges. */
function drawLand(g, w, h, seed) {
  const rnd = seeded(seed * 97 + 5);
  const pal = [
    ['#f6c177', '#e88d67', '#5b6c8f'],
    ['#9fd3e6', '#5fa8c9', '#2f5d7a'],
    ['#f2d6a2', '#d99a5b', '#6b4a3a'],
    ['#c9e4b5', '#7fb77e', '#3f6b57'],
    ['#f4b6c2', '#d9778f', '#6a3d5c'],
    ['#d7d2f5', '#9a8fd6', '#4a4380'],
  ][seed % 6];
  const gr = g.createLinearGradient(0, 0, 0, h * 0.72);
  gr.addColorStop(0, pal[0]);
  gr.addColorStop(1, pal[1]);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.88)';
  g.beginPath();
  g.arc(w * (0.25 + rnd() * 0.5), h * (0.22 + rnd() * 0.14), h * 0.1, 0, TAU);
  g.fill();
  for (let k = 0; k < 3; k++) {
    const y0 = h * (0.5 + k * 0.15);
    g.fillStyle = pal[2];
    g.globalAlpha = 0.45 + k * 0.27;
    g.beginPath();
    g.moveTo(0, h);
    g.lineTo(0, y0);
    for (let x = 0; x <= w; x += w / 12) g.lineTo(x, y0 + Math.sin((x / w) * 5.4 + seed + k * 2) * h * 0.07 + Math.sin((x / w) * 12.6 + k) * h * 0.03);
    g.lineTo(w, h);
    g.closePath();
    g.fill();
  }
  g.globalAlpha = 1;
}
const THUMBS = new Map();
/** A square thumbnail (96 px). kind: 'land' | 'blur' | 'shot'. */
function thumbCanvas(seed, kind = 'land') {
  const key = seed + ':' + kind;
  if (THUMBS.has(key)) return THUMBS.get(key);
  const c = cv(96, 96, (g, w, h) => {
    if (kind === 'shot') {
      const rnd = seeded(seed * 31 + 7);
      g.fillStyle = '#e9edf2';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#3b6fd9';
      g.fillRect(0, 0, w, 16);
      g.fillStyle = '#ffffff';
      g.fillRect(8, 26, w - 16, 28);
      g.fillStyle = '#7fd1a8';
      g.fillRect(12, 30, 20, 20);
      g.fillStyle = '#c9d2de';
      for (let i = 0; i < 4; i++) g.fillRect(8, 62 + i * 8, (w - 16) * (0.45 + rnd() * 0.55), 4);
    } else if (kind === 'blur') {
      const t = cv(9, 9, (g2, w2, h2) => drawLand(g2, w2, h2, seed));
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(t, 0, 0, w, h);
    } else drawLand(g, w, h, seed);
  });
  THUMBS.set(key, c);
  return c;
}
const PRINT_TEX = new Map();
/** The picture of a print (4:3). */
function printCanvas(seed, kind = 'land') {
  const key = seed + ':' + kind;
  if (PRINT_TEX.has(key)) return PRINT_TEX.get(key);
  const c = cv(192, 144, (g, w, h) => {
    if (kind === 'blur') {
      const t = cv(14, 10, (g2, w2, h2) => drawLand(g2, w2, h2, seed));
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(t, 0, 0, w, h);
    } else if (kind === 'shot') {
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(thumbCanvas(seed, 'shot'), 0, 0, w, h);
    } else drawLand(g, w, h, seed);
  });
  PRINT_TEX.set(key, c);
  return c;
}

// ------------------------------------------------------------------ the phone screens
const T = (g, str, x, y, size, color, weight = 700, align = 'left') => {
  g.font = `${weight} ${size}px Inter`;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillStyle = color;
  g.fillText(str, x, y);
};
const INK = '#0e1014';
const CARD = '#1b1e25';
const MUTE = '#8a8f98';
const GOOD = '#7fd1a8';
const BAD = '#ff6b5e';
const WARN = '#ffc857';
const BG = (g, w, h) => {
  g.fillStyle = INK;
  g.fillRect(0, 0, w, h);
};
function statusBar(g, w) {
  T(g, '09.41', 28, 46, 15, '#ffffff', 700);
  rr(g, w - 64, 34, 30, 14, 4);
  g.strokeStyle = 'rgba(255,255,255,0.8)';
  g.lineWidth = 1.5;
  g.stroke();
  rr(g, w - 62, 36, 21, 10, 2.5);
  g.fillStyle = '#ffffff';
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.fillRect(w - 32, 38, 2.5, 6);
}
/** The stacked storage bar. o: used (0..1 of the total), hi (segment index or -1), dim (0..1), k (per-segment factors). */
function storageBar(g, x, y, w, h, o = {}) {
  const used = o.used ?? 0.945;
  const hi = o.hi ?? -1;
  const dim = o.dim ?? 0;
  const gb = SEG.map((s) => s.gb * (o.k ? o.k[s.key] ?? 1 : 1));
  rr(g, x, y, w, h, h / 2);
  g.fillStyle = '#2a2e37';
  g.fill();
  g.save();
  rr(g, x, y, w, h, h / 2);
  g.clip();
  let cx = x;
  SEG.forEach((s, i) => {
    const sw = (gb[i] / TOTAL) * w;
    g.fillStyle = s.col;
    g.globalAlpha = hi < 0 ? 1 : i === hi ? 1 : 1 - 0.74 * dim;
    g.fillRect(cx, y, sw + 0.6, h);
    cx += sw;
  });
  g.restore();
  g.globalAlpha = 1;
}
const gbText = (v) => (v >= 10 ? String(Math.round(v)) : v.toFixed(1).replace('.', ',')) + ' GB';
/** The home screen with the "storage almost full" dialog. o.used is the fraction of the total. */
function full(g, w, h, o) {
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#27405f');
  gr.addColorStop(1, '#151b30');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  const cols = ['#5ad1c8', '#ffc857', '#ff8a5c', '#c3a6ff', '#9be564', '#6fb6e8'];
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 4; i++) {
      rr(g, 30 + i * 80, 110 + j * 104, 60, 60, 16);
      g.fillStyle = cols[(i + j * 3) % 6];
      g.globalAlpha = 0.5;
      g.fill();
    }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(4,6,12,0.6)';
  g.fillRect(0, 0, w, h);
  statusBar(g, w);
  const used = o.used ?? 0.945;
  const red = used > 0.9;
  rr(g, 24, 236, w - 48, 318, 26);
  g.fillStyle = CARD;
  g.fill();
  g.fillStyle = red ? BAD : WARN;
  g.beginPath();
  g.arc(w / 2, 300, 30, 0, TAU);
  g.fill();
  T(g, '!', w / 2, 314, 40, CARD, 800, 'center');
  T(g, 'Memori hampir penuh', w / 2, 372, 25, '#fff', 800, 'center');
  T(g, `Ruang tersisa ${Math.max(1, Math.round(TOTAL * (1 - used)))} GB dari ${TOTAL} GB`, w / 2, 402, 16, MUTE, 600, 'center');
  storageBar(g, 48, 428, w - 96, 18, { used });
  rr(g, 48, 472, w - 96, 54, 27);
  g.fillStyle = red ? BAD : WARN;
  g.fill();
  T(g, 'Kosongkan ruang', w / 2, 506, 19, red ? '#fff' : INK, 800, 'center');
}
/** The storage settings. o: used, hi, dim, k, apps (0..1: the list of the biggest apps), appHi. */
function storage(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  T(g, 'Penyimpanan', 28, 96, 34, '#fff', 800);
  const used = o.used ?? 0.945;
  const k = o.k || null;
  const gb = SEG.map((s) => s.gb * (k ? k[s.key] ?? 1 : 1));
  const sum = gb.reduce((a, b) => a + b, 0);
  const usedStr = `${Math.round(sum)} GB`;
  T(g, usedStr, 28, 146, 30, '#fff', 800);
  g.font = '800 30px Inter';
  const uw = g.measureText(usedStr).width;
  T(g, `dari ${TOTAL} GB`, 28 + uw + 10, 146, 17, MUTE, 600);
  storageBar(g, 28, 164, w - 56, 18, { used, hi: o.hi, dim: o.dim, k });
  const hi = o.hi ?? -1;
  SEG.forEach((s, i) => {
    const y = 200 + i * 50;
    const on = hi < 0 || hi === i;
    g.globalAlpha = on ? 1 : 1 - 0.62 * (o.dim ?? 0);
    rr(g, 20, y, w - 40, 44, 12);
    g.fillStyle = CARD;
    g.fill();
    g.fillStyle = s.col;
    g.beginPath();
    g.arc(42, y + 22, 8, 0, TAU);
    g.fill();
    T(g, s.name, 60, y + 28, 16, '#fff', 700);
    T(g, gbText(gb[i]), w - 36, y + 28, 16, '#c9ccd2', 700, 'right');
    g.globalAlpha = 1;
  });
  const a = o.apps ?? 0;
  if (a > 0.01) {
    g.globalAlpha = clamp01(a);
    T(g, 'Aplikasi terbesar', 28, 484, 16, MUTE, 700);
    const APP = [
      ['Media Sosial', '4,0 GB', '#5ad1c8'],
      ['Game', '3,6 GB', '#c3a6ff'],
      ['Video', '2,1 GB', '#ffc857'],
    ];
    APP.forEach(([name, size, col], i) => {
      const y = 498 + i * 58;
      const on = (o.appHi ?? -1) === i;
      rr(g, 20, y, w - 40, 52, 14);
      g.fillStyle = CARD;
      g.fill();
      if (on) {
        g.strokeStyle = col;
        g.lineWidth = 2.5;
        g.stroke();
      }
      rr(g, 32, y + 10, 32, 32, 9);
      g.fillStyle = col;
      g.fill();
      T(g, name, 76, y + 33, 18, '#fff', 700);
      T(g, size, w - 36, y + 33, 17, on ? col : '#c9ccd2', 700, 'right');
    });
    g.globalAlpha = 1;
  }
}
/** The page of one app. o: cache (0..1 left), tap (0..1), done (0..1). */
function app(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  T(g, 'Info aplikasi', 28, 96, 30, '#fff', 800);
  rr(g, 28, 124, 72, 72, 18);
  g.fillStyle = '#5ad1c8';
  g.fill();
  rr(g, 44, 144, 40, 28, 8);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 4;
  g.stroke();
  T(g, 'Media Sosial', 116, 158, 24, '#fff', 800);
  T(g, 'Versi 12.4', 116, 184, 15, MUTE, 600);
  const cache = 2.8 * (o.cache ?? 1);
  const rows = [
    ['Ukuran aplikasi', '1,2 GB'],
    ['Data pengguna', '0 GB'],
    ['Cache', gbText(cache)],
  ];
  rows.forEach(([name, val], i) => {
    const y = 222 + i * 76;
    rr(g, 20, y, w - 40, 64, 16);
    g.fillStyle = CARD;
    g.fill();
    T(g, name, 42, y + 40, 19, '#fff', 700);
    T(g, val, w - 40, y + 40, 18, i === 2 && cache < 0.05 ? GOOD : '#c9ccd2', 700, 'right');
  });
  const tap = o.tap ?? 0;
  rr(g, 20, 470, w - 40, 62, 31);
  g.fillStyle = cache < 0.05 ? '#2a2e37' : '#5ad1c8';
  g.fill();
  if (tap > 0.01 && tap < 0.99) {
    g.fillStyle = `rgba(255,255,255,${0.35 * (1 - tap)})`;
    g.fill();
  }
  T(g, 'Hapus cache', w / 2, 509, 20, cache < 0.05 ? MUTE : INK, 800, 'center');
  rr(g, 20, 546, w - 40, 62, 31);
  g.strokeStyle = '#3a3e47';
  g.lineWidth = 2;
  g.stroke();
  T(g, 'Hapus data', w / 2, 585, 20, MUTE, 700, 'center');
  const d = o.done ?? 0;
  if (d > 0.01) {
    g.globalAlpha = clamp01(d);
    rr(g, 20, 648, w - 40, 76, 20);
    g.fillStyle = '#17352b';
    g.fill();
    g.strokeStyle = GOOD;
    g.lineWidth = 2;
    g.stroke();
    T(g, 'Cache dihapus', 44, 682, 18, '#fff', 800);
    T(g, 'Login tetap aman', 44, 706, 15, GOOD, 700);
    g.globalAlpha = 1;
  }
}
/** The gallery. o: sel (0..3: blurred, duplicates, screenshots picked), del (0..1). */
function gallery(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  T(g, 'Galeri', 28, 96, 34, '#fff', 800);
  const sel = o.sel ?? 0;
  const del = o.del ?? 0;
  const bad = { 1: 1, 4: 2, 5: 2, 8: 3, 9: 3 };
  const seeds = [0, 1, 2, 3, 4, 4, 5, 0, 6, 7, 1, 2];
  const kinds = ['land', 'blur', 'land', 'land', 'land', 'land', 'land', 'land', 'shot', 'shot', 'land', 'land'];
  for (let i = 0; i < 12; i++) {
    const x = 20 + (i % 3) * 112;
    const y = 124 + Math.floor(i / 3) * 112;
    g.drawImage(thumbCanvas(seeds[i], kinds[i]), x, y, 104, 104);
    if (i === 4 || i === 5) {
      g.fillStyle = 'rgba(0,0,0,0.5)';
      g.beginPath();
      g.arc(x + 86, y + 18, 11, 0, TAU);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.moveTo(x + 82, y + 12);
      g.lineTo(x + 92, y + 18);
      g.lineTo(x + 82, y + 24);
      g.closePath();
      g.fill();
    }
    const b = bad[i];
    if (b && sel >= b) {
      g.strokeStyle = BAD;
      g.lineWidth = 4;
      g.strokeRect(x + 2, y + 2, 100, 100);
      g.fillStyle = BAD;
      g.beginPath();
      g.arc(x + 18, y + 18, 12, 0, TAU);
      g.fill();
      g.strokeStyle = '#fff';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + 12, y + 18);
      g.lineTo(x + 17, y + 23);
      g.lineTo(x + 25, y + 13);
      g.stroke();
      if (del > 0.01) {
        g.fillStyle = `rgba(14,16,20,${0.92 * del})`;
        g.fillRect(x, y, 104, 104);
      }
    }
  }
  if (sel >= 1) {
    rr(g, 28, 596, w - 56, 60, 30);
    g.fillStyle = del > 0.5 ? '#2a2e37' : BAD;
    g.fill();
    const n = (sel >= 1 ? 1 : 0) + (sel >= 2 ? 2 : 0) + (sel >= 3 ? 2 : 0);
    T(g, del > 0.5 ? '5 item dihapus' : `Hapus ${n} item`, w / 2, 634, 20, del > 0.5 ? MUTE : '#fff', 800, 'center');
  }
}
/** The chat settings. o: auto (1 = saves to the gallery, 0 = off), tap (0..1), del (0..1), done (0..1). */
function chat(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  T(g, 'Chat', 28, 96, 34, '#fff', 800);
  T(g, 'Pengaturan media', 28, 126, 16, MUTE, 600);
  const auto = o.auto ?? 1;
  rr(g, 20, 150, w - 40, 76, 18);
  g.fillStyle = CARD;
  g.fill();
  T(g, 'Simpan otomatis', 42, 184, 19, '#fff', 700);
  T(g, 'ke galeri', 42, 208, 15, MUTE, 600);
  rr(g, w - 104, 173, 60, 30, 15);
  g.fillStyle = auto > 0.5 ? '#5ad1c8' : '#3a3e47';
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(w - 104 + 15 + 30 * clamp01(auto), 188, 11, 0, TAU);
  g.fill();
  const del = o.del ?? 0;
  const gb = 14 * (1 - del);
  rr(g, 20, 240, w - 40, 196, 18);
  g.fillStyle = CARD;
  g.fill();
  T(g, 'Media tersimpan', 42, 276, 19, '#fff', 700);
  T(g, gbText(gb), w - 40, 276, 18, gb < 0.05 ? GOOD : '#c9ccd2', 700, 'right');
  for (let i = 0; i < 4; i++) {
    const x = 42 + i * 72;
    g.globalAlpha = 1 - clamp01(del * 1.6 - i * 0.15);
    g.drawImage(thumbCanvas(i + 2, 'land'), x, 298, 62, 62);
    g.globalAlpha = 1;
  }
  T(g, 'Foto, video, stiker', 42, 404, 15, MUTE, 600);
  const tap = o.tap ?? 0;
  rr(g, 20, 456, w - 40, 62, 31);
  g.fillStyle = gb < 0.05 ? '#2a2e37' : '#5ad1c8';
  g.fill();
  if (tap > 0.01 && tap < 0.99) {
    g.fillStyle = `rgba(255,255,255,${0.35 * (1 - tap)})`;
    g.fill();
  }
  T(g, 'Hapus media lama', w / 2, 495, 20, gb < 0.05 ? MUTE : INK, 800, 'center');
  const d = o.done ?? 0;
  if (d > 0.01) {
    g.globalAlpha = clamp01(d);
    rr(g, 20, 560, w - 40, 60, 20);
    g.fillStyle = '#17352b';
    g.fill();
    g.strokeStyle = GOOD;
    g.lineWidth = 2;
    g.stroke();
    T(g, 'Media lama dihapus', w / 2, 597, 18, '#fff', 800, 'center');
    g.globalAlpha = 1;
  }
}
/** The downloads. o: sel (0..1: the three old files are ticked), del (0..1), done (0..1). */
function downloads(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  T(g, 'Unduhan', 28, 96, 34, '#fff', 800);
  const DL = [
    ['installer-lama.apk', '1,2 GB'],
    ['video-liburan.mp4', '800 MB'],
    ['katalog.pdf', '240 MB'],
    ['lagu.mp3', '8 MB'],
    ['catatan.docx', '2 MB'],
  ];
  const sel = o.sel ?? 0;
  const del = o.del ?? 0;
  DL.forEach(([name, size], i) => {
    const y = 124 + i * 78;
    const picked = i < 3 && sel * 3 > i + 0.5;
    g.globalAlpha = picked ? 1 - 0.8 * del : 1;
    rr(g, 20, y, w - 40, 66, 16);
    g.fillStyle = CARD;
    g.fill();
    rr(g, 36, y + 19, 28, 28, 8);
    g.strokeStyle = picked ? BAD : '#4a4e57';
    g.lineWidth = 2.5;
    g.stroke();
    if (picked) {
      g.fillStyle = BAD;
      g.fill();
      g.strokeStyle = '#fff';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(43, y + 33);
      g.lineTo(48, y + 39);
      g.lineTo(57, y + 26);
      g.stroke();
    }
    T(g, name, 78, y + 31, 17, '#fff', 700);
    T(g, size, 78, y + 53, 14, MUTE, 600);
    g.globalAlpha = 1;
  });
  if (sel > 0.1) {
    rr(g, 28, 540, w - 56, 60, 30);
    g.fillStyle = del > 0.5 ? '#2a2e37' : BAD;
    g.fill();
    T(g, del > 0.5 ? '3 file dihapus' : 'Hapus 3 file', w / 2, 578, 20, del > 0.5 ? MUTE : '#fff', 800, 'center');
  }
  const d = o.done ?? 0;
  if (d > 0.01) {
    g.globalAlpha = clamp01(d);
    rr(g, 20, 624, w - 40, 60, 20);
    g.fillStyle = '#17352b';
    g.fill();
    g.strokeStyle = GOOD;
    g.lineWidth = 2;
    g.stroke();
    T(g, '2,2 GB dibebaskan', w / 2, 661, 18, '#fff', 800, 'center');
    g.globalAlpha = 1;
  }
}
/** The apps by size. o: hi (0..1: the game is marked), rm (0..1: the game is removed). */
function apps(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  T(g, 'Aplikasi', 28, 96, 34, '#fff', 800);
  T(g, 'Diurutkan dari yang terbesar', 28, 126, 16, MUTE, 600);
  const APPS = [
    ['Game Berat', 6.4, '#c3a6ff'],
    ['Media Sosial', 4.0, '#5ad1c8'],
    ['Video', 2.1, '#ffc857'],
    ['Belanja', 1.3, '#ff8a5c'],
  ];
  const hi = o.hi ?? 0;
  const rm = o.rm ?? 0;
  let total = 0;
  APPS.forEach(([name, size, col], i) => {
    const y = 150 + i * 108;
    const gone = i === 0 ? rm : 0;
    total += size * (1 - gone);
    g.globalAlpha = 1 - gone;
    rr(g, 20, y, w - 40, 94, 18);
    g.fillStyle = CARD;
    g.fill();
    if (i === 0 && hi > 0.01) {
      g.strokeStyle = col;
      g.lineWidth = 3;
      g.globalAlpha = (1 - gone) * clamp01(hi);
      g.stroke();
      g.globalAlpha = 1 - gone;
    }
    rr(g, 34, y + 16, 46, 46, 12);
    g.fillStyle = col;
    g.fill();
    T(g, name, 94, y + 40, 20, '#fff', 700);
    T(g, gbText(size), w - 38, y + 40, 19, i === 0 ? col : '#c9ccd2', 800, 'right');
    rr(g, 34, y + 72, w - 72, 8, 4);
    g.fillStyle = '#2a2e37';
    g.fill();
    rr(g, 34, y + 72, (w - 72) * (size / 6.4), 8, 4);
    g.fillStyle = col;
    g.fill();
    g.globalAlpha = 1;
  });
  rr(g, 20, 596, w - 40, 64, 18);
  g.fillStyle = CARD;
  g.fill();
  T(g, 'Total', 42, 636, 19, MUTE, 700);
  T(g, gbText(total), w - 40, 636, 20, rm > 0.5 ? GOOD : '#fff', 800, 'right');
}
/** The cloud backup. o: p (0..1), used (fraction of the phone), ok (0..1). */
function cloud(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  T(g, 'Cadangan awan', 28, 96, 30, '#fff', 800);
  const p = o.p ?? 0;
  const k = { ...AFTER, foto: 1 - p };
  const used = SEG.reduce((a, s) => a + s.gb * k[s.key], 0) / TOTAL;
  g.strokeStyle = '#2a2e37';
  g.lineWidth = 12;
  g.beginPath();
  g.arc(w / 2, 240, 70, 0, TAU);
  g.stroke();
  g.strokeStyle = '#f5e6c8';
  g.lineCap = 'round';
  g.beginPath();
  g.arc(w / 2, 240, 70, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.02, p));
  g.stroke();
  // the cloud with an arrow
  g.fillStyle = '#f5e6c8';
  g.beginPath();
  g.arc(w / 2 - 22, 246, 18, 0, TAU);
  g.arc(w / 2 + 2, 232, 24, 0, TAU);
  g.arc(w / 2 + 26, 248, 16, 0, TAU);
  g.fill();
  g.fillRect(w / 2 - 22, 246, 48, 18);
  g.strokeStyle = INK;
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(w / 2, 266);
  g.lineTo(w / 2, 240);
  g.moveTo(w / 2 - 9, 249);
  g.lineTo(w / 2, 239);
  g.lineTo(w / 2 + 9, 249);
  g.stroke();
  T(g, 'Foto & video', w / 2, 362, 24, '#fff', 800, 'center');
  T(g, `${Math.round(SEG[0].gb * p)} GB dari ${SEG[0].gb} GB`, w / 2, 392, 17, MUTE, 600, 'center');
  const ok = o.ok ?? 0;
  rr(g, 20, 440, w - 40, 150, 20);
  g.fillStyle = CARD;
  g.fill();
  T(g, 'Memori HP', 42, 480, 19, '#fff', 700);
  T(g, `${Math.round(TOTAL * used)} GB dari ${TOTAL} GB`, w - 40, 480, 17, ok > 0.5 ? GOOD : '#c9ccd2', 700, 'right');
  storageBar(g, 42, 506, w - 84, 18, { k });
  if (ok > 0.01) {
    g.globalAlpha = clamp01(ok);
    g.fillStyle = GOOD;
    g.beginPath();
    g.arc(60, 556, 14, 0, TAU);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(53, 556);
    g.lineTo(58, 562);
    g.lineTo(68, 550);
    g.stroke();
    T(g, 'Memori lega', 84, 563, 20, '#fff', 800);
    g.globalAlpha = 1;
  }
}
/** The video resolution. o: q (0 = 4K, 1 = 1080p). */
function camera(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  T(g, 'Kamera', 28, 96, 34, '#fff', 800);
  T(g, 'Resolusi video', 28, 126, 16, MUTE, 600);
  const q = clamp01(o.q ?? 0);
  rr(g, 20, 150, w - 40, 64, 32);
  g.fillStyle = CARD;
  g.fill();
  const sw = (w - 48) / 3;
  rr(g, 24 + sw * q, 154, sw, 56, 28);
  g.fillStyle = '#ff8a5c';
  g.fill();
  ['4K', '1080p', '720p'].forEach((lab, i) => {
    const on = Math.round(q) === i;
    T(g, lab, 24 + sw * (i + 0.5), 191, 20, on ? INK : '#c9ccd2', 800, 'center');
  });
  const mb = 350 + (100 - 350) * q;
  rr(g, 20, 240, w - 40, 250, 20);
  g.fillStyle = CARD;
  g.fill();
  T(g, 'Perkiraan 1 menit', 42, 282, 19, '#fff', 700);
  // ≈ size
  g.font = '800 54px Inter';
  const str = `${Math.round(mb / 10) * 10} MB`;
  const tw = g.measureText(str).width;
  const aw = 54 * 0.62;
  const x0 = w / 2 - (aw + 12 + tw) / 2;
  approxSign(g, x0, 372, 54, '#ffffff');
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#ffffff';
  g.fillText(str, x0 + aw + 12, 372);
  rr(g, 42, 412, w - 84, 16, 8);
  g.fillStyle = '#2a2e37';
  g.fill();
  rr(g, 42, 412, (w - 84) * (mb / 350), 16, 8);
  g.fillStyle = q > 0.5 ? '#9be564' : '#ff8a5c';
  g.fill();
  T(g, 'Lebih ringan untuk disimpan', w / 2, 466, 15, MUTE, 600, 'center');
}
/** "Memori lega". o.used. */
function ok(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w);
  const used = o.used ?? USED_AFTER;
  g.fillStyle = GOOD;
  g.beginPath();
  g.arc(w / 2, 250, 62, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(w / 2 - 28, 252);
  g.lineTo(w / 2 - 8, 274);
  g.lineTo(w / 2 + 30, 226);
  g.stroke();
  T(g, 'Memori lega', w / 2, 372, 34, '#fff', 800, 'center');
  T(g, `${Math.round(TOTAL * used)} GB dipakai dari ${TOTAL} GB`, w / 2, 406, 17, MUTE, 600, 'center');
  storageBar(g, 48, 432, w - 96, 18, { used, k: AFTER });
}
/** The goodbye. */
function share(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#1f4a48');
  gr.addColorStop(1, '#0e1014');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  statusBar(g, w);
  T(g, 'Sampai', w / 2, 300, 64, '#fff', 800, 'center');
  T(g, 'jumpa!', w / 2, 376, 64, '#ffd166', 800, 'center');
  g.strokeStyle = '#fff';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(w / 2, 520);
  g.lineTo(w / 2, 450);
  g.moveTo(w / 2 - 26, 474);
  g.lineTo(w / 2, 446);
  g.lineTo(w / 2 + 26, 474);
  g.moveTo(w / 2 - 40, 510);
  g.lineTo(w / 2 - 40, 548);
  g.lineTo(w / 2 + 40, 548);
  g.lineTo(w / 2 + 40, 510);
  g.stroke();
  T(g, 'JavaScript-28', w / 2, 690, 22, 'rgba(255,255,255,0.75)', 700, 'center');
}
/**
 * Screen of a phone (360 x 776). o.mode: full, storage, app, gallery, chat, downloads, apps, cloud,
 * camera, ok, share. o.gain darkens the whole screen.
 */
export function drawUI(g, w, h, o = {}) {
  if (o.off) {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
    return;
  }
  const mode = o.mode || 'full';
  if (mode === 'full') full(g, w, h, o);
  else if (mode === 'storage') storage(g, w, h, o);
  else if (mode === 'app') app(g, w, h, o);
  else if (mode === 'gallery') gallery(g, w, h, o);
  else if (mode === 'chat') chat(g, w, h, o);
  else if (mode === 'downloads') downloads(g, w, h, o);
  else if (mode === 'apps') apps(g, w, h, o);
  else if (mode === 'cloud') cloud(g, w, h, o);
  else if (mode === 'camera') camera(g, w, h, o);
  else if (mode === 'ok') ok(g, w, h, o);
  else if (mode === 'share') share(g, w, h);
  if (o.gain !== undefined && o.gain < 1) {
    g.fillStyle = `rgba(0,0,0,${1 - o.gain})`;
    g.fillRect(0, 0, w, h);
  }
}
/** The cap of step n (1..6) pops up at t0 and leaves at t1; o.hex lights its plinth. */
export function stepCrate(K, ST, t, n, t0, t1 = Infinity, o = {}) {
  const tk = ST.props().crates[n - 1];
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(K.prog(t, t1, t1 + 0.3)));
  if (k <= 0) return;
  const at = o.pos || cratePos(n - 1);
  tk.visible = true;
  tk.position.set(at[0], (1 - Math.min(1, k)) * 0.5, at[2]);
  tk.rotation.set(0, -at[0] * 0.12, 0);
  tk.scale.setScalar(Math.max(0.001, k));
  tk.userData.lit(K.E.outCubic(K.prog(t, t0, t0 + 0.3)), o.hex || '#ffd166');
}

/**
 * An object flying from a to b in an arc (h above the straight line) between t0 and t0 + d.
 * Returns 0 before it starts, 1 while it flies and 2 once it has arrived (then it is hidden).
 * o.spin = [rx, ry, rz] turns it during the flight (on top of o.rot0), o.scale shrinks it to that factor.
 */
export function arcTo(obj, t, t0, d, a, b, h, o = {}) {
  const k = prog(t, t0, t0 + d);
  if (k <= 0) return 0;
  if (k >= 1) {
    obj.visible = false;
    return 2;
  }
  const e = E3(k);
  obj.visible = true;
  obj.position.set(lerp(a[0], b[0], e), lerp(a[1], b[1], e) + Math.sin(Math.PI * e) * h, lerp(a[2], b[2], e));
  if (o.spin) {
    const r0 = o.rot0 || [0, 0, 0];
    obj.rotation.set(r0[0] + o.spin[0] * e, r0[1] + o.spin[1] * e, r0[2] + o.spin[2] * e);
  }
  if (o.scale) obj.scale.setScalar(lerp(1, o.scale, e));
  return 1;
}

// ------------------------------------------------------------------ the set
export function buildSet(K) {
  const root = new THREE.Group();
  const Z = {};
  const P = {};
  for (const [name, x] of Object.entries(ZONES)) {
    Z[name] = new THREE.Group();
    Z[name].position.x = x;
    Z[name].visible = false;
    root.add(Z[name]);
  }

  // ---- bench, wall and props: one of each per zone
  const fm = mipsOf(benchCanvas(), TABLE.px);
  const floors = {};
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x + TABLE.x0, x + TABLE.x1, TABLE.z0, TABLE.z1, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 1, r0: 40, r1: 44, color: [1, 1, 1], alpha: 1, reflect: 0.18, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const wall = buildWall();
    const rack = buildRack();
    const lamp = buildLamp();
    const mount = new THREE.Group();
    const dock = buildDock();
    const phone = seatPhone(buildPhone());
    mount.add(dock, phone);
    const boxes = BOXES.map((b) => buildBox(b));
    const crates = Array.from({ length: 6 }, (_, i) => buildCrate(i + 1));
    const bin = buildBin();
    const cubes = Array.from({ length: 8 }, (_, i) => buildCube(i % 2 ? '#dfe5ec' : '#c3ccd8'));
    const prints = PRINTS.map(([seed, kind]) => buildPrint(tex(printCanvas(seed, kind))));
    const tiles = [buildTile({ s: 0.84, kind: 'game', hex: '#c3a6ff' }), buildTile({ s: 0.6, kind: 'bag', hex: '#ff8a5c' }), buildTile({ s: 0.6, kind: 'camera', hex: '#5ad1c8' })];
    const cloud = buildCloud();
    const gauge = buildGauge();
    const calendar = buildCalendar();
    const folder = buildFolder();
    const files = [buildFileCard('4K', '350 MB', '#ff8a5c'), buildFileCard('1080p', '100 MB', '#9be564')];
    const service = buildServiceSign();
    const finger = buildFinger();
    for (const b of RACK_BOXES) {
      const o = buildBox(b);
      o.position.set(b.x, b.y, RACK_Z);
      o.rotation.y = b.rot;
      Z[name].add(o);
    }
    Z[name].add(wall, rack, lamp, mount, ...boxes, ...crates, bin, ...cubes, ...prints, ...tiles, cloud, gauge, calendar, folder, ...files, service, finger);
    P[name] = { wall, rack, lamp, mount, stand: dock, phone, boxes, crates, bin, cubes, prints, tiles, cloud, gauge, calendar, folder, files, service, finger };
  }

  // ---- lighting: the pendant lamp on the right is the warm key, a cool fill comes from the left, a rim from behind
  const r3d = K.r3d;
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [0.8, 0.78, 0.74] },
    { n: [-1, 0, 0], c: [x + 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.0, 0.9, 0.76] },
    { n: [1, 0, 0], c: [x - 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.5, 0.62, 0.86] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 20, col: [0.2, 0.22, 0.26] },
  ];
  const LDIR = (() => {
    const d = [0.5 - LAMP[0], 1.2 - (LAMP[1] + 0.1), 0.2 - LAMP[2]];
    const l = Math.hypot(d[0], d[1], d[2]);
    return d.map((v) => v / l);
  })();
  let cur = '';
  const apply = () => {
    r3d.lights({ key: { dir: [0.45, 0.75, 0.48], col: [0.5, 0.49, 0.48] }, fill: { dir: [-0.7, 0.3, 0.64], col: [0.24, 0.28, 0.36] }, rim: { dir: [-0.1, 0.35, -0.93], col: [0.6, 0.68, 0.82] }, sky: [0.18, 0.2, 0.24], gnd: [0.09, 0.09, 0.09] });
    r3d.softboxes = boxes(ZONES[cur] || 0);
    r3d.rimK = 0.5;
  };
  /** Switch the stage: one of ZONES. */
  const zone = (name) => {
    if (name === cur) return;
    cur = name;
    for (const k of Object.keys(ZONES)) {
      const on = k === name;
      Z[k].visible = on;
      floors[k].visible = on;
    }
    apply();
  };
  /** A rig camera written in the zone's own frame (x = 0 at its centre), moved to the current zone. */
  const cam = (c) => {
    const zx = ZONES[cur] || 0;
    return { ...c, pos: [c.pos[0] + zx, c.pos[1], c.pos[2]], target: [c.target[0] + zx, c.target[1], c.target[2]] };
  };
  /** Zone-local world point -> canvas pixel (camera of the last draw3d). */
  const pt = (x, y, z) => K.P(x + (ZONES[cur] || 0), y, z);

  /** Render options for draw3d; o.sprites = 3D particles (zone-local points). */
  const fx = (t, o = {}) => {
    apply();
    const zx = ZONES[cur] || 0;
    return {
      sprites: (o.sprites || []).map((s) => ({ ...s, p: [s.p[0] + zx, s.p[1], s.p[2]] })),
      spots: [{ pos: [zx + LAMP[0], LAMP[1] + 0.1, LAMP[2]], dir: LDIR, cos0: Math.cos(0.5), cos1: Math.cos(0.95), col: [3.0, 2.25, 1.4], range: 13 }],
      vol: { density: 0.16, anisotropy: 0.3, time: t, noise: 0.25, steps: 12, maxDist: 15 },
      sm: { center: [zx, 1, 0], half: 12 },
      fog: null,
    };
  };

  // ---- screens
  const uiKey = new Map();
  const uiTmp = mkCanvas(SCREEN_PX.w, SCREEN_PX.h);
  const uiTmpCtx = uiTmp.getContext('2d');
  const ui = (ph, o, from = null) => {
    const key = JSON.stringify([o, from]);
    if (uiKey.get(ph) === key) return;
    uiKey.set(ph, key);
    ph.userData.setScreen((g, w, h) => {
      const x = from ? o.x ?? 1 : 1;
      if (x >= 1) {
        drawUI(g, w, h, o);
        return;
      }
      // The new screen is drawn on a canvas of its own and laid over the old one: drawUI sets the
      // alpha of its layers itself, so it cannot be faded through the context it draws into.
      drawUI(g, w, h, from);
      const t = uiTmpCtx;
      t.setTransform(1, 0, 0, 1, 0, 0);
      t.globalAlpha = 1;
      t.globalCompositeOperation = 'source-over';
      t.clearRect(0, 0, w, h);
      drawUI(t, w, h, o);
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = x;
      g.drawImage(uiTmp, 0, 0);
      g.restore();
    });
  };
  /**
   * A sequence of screens: seq = [[t0, options], ...] in time order. The last one that has started
   * is on screen; for d seconds after it starts it fades in over the one before (or over `first`).
   */
  const screens = (ph, t, seq, first = null, d = 0.4) => {
    let i = 0;
    while (i < seq.length && t >= seq[i][0]) i++;
    if (i === 0) return ui(ph, first || seq[0][1]);
    const cur = seq[i - 1][1];
    const prev = i > 1 ? seq[i - 2][1] : first;
    if (prev && t < seq[i - 1][0] + d) ui(ph, { ...cur, x: E3(prog(t, seq[i - 1][0], seq[i - 1][0] + d)) }, prev);
    else ui(ph, cur);
  };

  const DYN = ['bin', 'cloud', 'gauge', 'calendar', 'folder', 'service'];
  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    for (const p of Object.values(P)) {
      seatPhone(p.phone);
      p.phone.visible = true;
      p.mount.position.set(0, 0, 0);
      p.mount.rotation.set(0, 0, 0);
      for (const k of DYN) {
        p[k].visible = false;
        if (POS[k]) p[k].position.set(...POS[k]);
        p[k].rotation.set(0, 0, 0);
        p[k].scale.setScalar(1);
      }
      for (const b of p.boxes) {
        b.visible = false;
        b.position.set(0, 0, 0);
        b.rotation.set(0, 0, 0);
        b.scale.setScalar(1);
        b.userData.lit(0);
      }
      for (const c of p.crates) {
        c.visible = false;
        c.position.set(0, 0, 0);
        c.rotation.set(0, 0, 0);
        c.scale.setScalar(1);
        c.userData.lit(0);
      }
      for (const c of p.cubes) {
        c.visible = false;
        c.position.set(0, 0, 0);
        c.rotation.set(0, 0, 0);
        c.scale.setScalar(1);
      }
      for (const q of [...p.prints, ...p.tiles]) {
        q.visible = false;
        q.position.set(0, 0, 0);
        q.rotation.set(0, 0, 0);
        q.scale.setScalar(1);
      }
      for (const q of p.files) {
        q.visible = false;
        q.position.set(0, 0, 0);
        q.rotation.set(0, 0, 0);
        q.scale.setScalar(1);
        q.userData.lit(0);
      }
      p.folder.userData.sheets.forEach((s, i) => {
        s.visible = true;
        s.position.set((i - 1) * 0.03, 0.035 + i * 0.012, 0);
        s.rotation.set(0, (i - 1) * 0.06, 0);
        s.scale.setScalar(1);
      });
      p.gauge.userData.set(0.5);
      p.finger.visible = false;
    }
  };
  begin();
  const local = (p) => [p[0] - (ZONES[cur] || 0), p[1], p[2]];

  return {
    root, Z, P, DIM, SCREEN_PX, TABLE, POS, SEAT, CRATE,
    ui, screens, begin, zone, fx, cam, pt,
    /** Zone-local point of a pixel of the phone screen (360 x 776). */
    px: (ph, sx, sy) => local(K.at(ph, (sx / SCREEN_PX.w - 0.5) * (DIM.w - 0.06), (0.5 - sy / SCREEN_PX.h) * (DIM.h - 0.06), DIM.d / 2 + 0.004)),
    /** World point (with the zone offset) -> the zone's own frame. */
    local,
    /** A zone-local point -> world. */
    world: (p) => [p[0] + (ZONES[cur] || 0), p[1], p[2]],
    /** The props of the current zone. */
    props: () => P[cur],
    get zoneName() {
      return cur;
    },
  };
}
