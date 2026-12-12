// set.js — the living-room table of "Baterai HP Cepat Habis: 7 Cara Menghematnya": a terrazzo coffee
// table in front of a sage-green sofa, in the daylight of a window on the left. Six zones along x
// (40 units apart): the hook, the causes, the easy steps, the load, the last steps and the summary.
// Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, mat, tex } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { buildCable } from './props.js';
import { TAU, mk, mkCanvas, cv, seeded, planeXZ, mipsOf } from './geo.js';
import { SEAT, TOK, TILE_COLS, TILE_GLYPHS, NIGHT_MATS, windowLight, buildDock, seatPhone, buildSofa, buildWall, buildLamp, buildPlant, buildBattery, buildToken, buildCloche, buildCup, buildCharger, buildTile, buildTower, buildCalendar, buildCellBox, buildBars, buildSwitch, buildSync, buildPillow, buildDial, buildService, buildUpdate } from './stage.js';

export const ZONES = { hook: 0, cause: 40, easy: 80, load: 120, final: 160, sum: 200 };
/** The table top. */
export const TABLE = { x0: -7, x1: 7, z0: -3, z1: 5, px: 256 };
/** Where the props stand (zone-local). */
export const POS = {
  battery: [-1.3, 0, 0.5],
  cloche: [1.5, 0, 1.3],
  cup: [1.3, 0, 0.8],
  charger: [1.85, 0, 0.1],
  tiles: [0, 0, -0.7],
  big: [1.2, 0, 0.3],
  tower: [1.45, 0, 0.15],
  calendar: [1.3, 0, 0.4],
  cellBox: [1.95, 0, -0.35],
  bars: [1.3, 0, 0.3],
  sw: [1.3, 0, 0.4],
  sync: [1.3, 0, 0.4],
  pillow: [3.3, 1.3, -10.4],
  dial: [1.35, 0, 0.35],
  service: [1.4, 0, 0.55],
  update: [1.35, 0, 0.3],
};
/** Where token i (0..6) stands in the row in front of the phone. */
export const tokenPos = (i) => [(i - 3) * TOK.gap, 0, 1.22 + 0.1 * Math.abs(i - 3)];
const FONT = 'Inter';
const APPS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const prog = (t, a, b) => clamp01((t - a) / (b - a));
const E3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// ------------------------------------------------------------------ the table top
function tableCanvas() {
  const { x0, x1, z0, z1, px } = TABLE;
  const W = (x1 - x0) * px;
  const H = (z1 - z0) * px;
  const rnd = seeded(23);
  const X = (x) => (x - x0) * px;
  const Z = (z) => (z - z0) * px;
  return cv(W, H, (g) => {
    g.fillStyle = '#b3aa9c';
    g.fillRect(0, 0, W, H);
    const COLS = ['#a9684f', '#d9cfbd', '#5a5754', '#8f9c88', '#b9975a', '#a39d92', '#cbbba4', '#76838a'];
    for (let i = 0; i < 46000; i++) {
      const cx = rnd() * W;
      const cz = rnd() * H;
      const r = (0.012 + Math.pow(rnd(), 2.6) * 0.075) * px;
      const n = 4 + Math.floor(rnd() * 3);
      const a0 = rnd() * TAU;
      g.fillStyle = COLS[Math.floor(rnd() * COLS.length)];
      g.globalAlpha = 0.55 + rnd() * 0.35;
      g.beginPath();
      for (let k = 0; k < n; k++) {
        const a = a0 + (k / n) * TAU + (rnd() - 0.5) * 0.5;
        const rr = r * (0.65 + rnd() * 0.5);
        if (k) g.lineTo(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr);
        else g.moveTo(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr);
      }
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;
    // the shade of the room, with the light of the window cut out of it
    const sh = mkCanvas(W, H);
    const s = sh.getContext('2d');
    s.fillStyle = 'rgba(40,32,26,0.44)';
    s.fillRect(0, 0, W, H);
    windowLight(s, W, H, (a, b) => [X(-6.2 + a * 9.4 + b * 3.4), Z(3.6 - b * 7.2)], { op: 'destination-out', S: 22, gap: 0.05 });
    g.drawImage(sh, 0, 0);
  });
}

// ------------------------------------------------------------------ screens
const T = (g, s, x, y, size, color, weight = 700, align = 'left') => {
  g.font = `${weight} ${size}px ${FONT}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(String(s), x, y);
};
/** Blend two CSS colours (#rrggbb or rgba()) by k, so a theme switch fades instead of flipping. */
const parseC = (s) => {
  if (s[0] === '#') {
    const n = parseInt(s.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const m = s.match(/[\d.]+/g).map(Number);
  return [m[0], m[1], m[2], m[3] ?? 1];
};
const mixC = (a, b, k) => {
  const p = parseC(a);
  const q = parseC(b);
  const c = p.map((v, i) => v + (q[i] - v) * k);
  return `rgba(${c[0].toFixed(1)},${c[1].toFixed(1)},${c[2].toFixed(1)},${c[3].toFixed(3)})`;
};
function sb(g, w, dark, o = {}) {
  const d = clamp01(+dark || 0);
  const c = mixC('rgba(12,14,18,0.92)', 'rgba(255,255,255,0.92)', d);
  const sig = o.sig ?? 4;
  T(g, o.clock || '10.24', 28, 38, 22, c);
  for (let i = 0; i < 4; i++) {
    const bh = 8 + i * 4;
    g.fillStyle = i < sig ? c : mixC('rgba(0,0,0,0.2)', 'rgba(255,255,255,0.25)', d);
    g.fillRect(w - 172 + i * 8, 46 - bh, 5, bh);
  }
  const batt = clamp01(o.batt ?? 0.7);
  const pct = Math.round(batt * 100);
  const col = o.battCol || (pct <= 20 ? '#ff5a4a' : c);
  T(g, pct + '%', w - 90, 38, 20, col, 700, 'right');
  g.strokeStyle = c;
  g.lineWidth = 2.5;
  rr(g, w - 82, 27, 44, 22, 6);
  g.stroke();
  g.fillStyle = col;
  g.fillRect(w - 78, 31, Math.max(2, 30 * batt), 14);
  g.fillStyle = c;
  g.fillRect(w - 35, 33, 4, 10);
  g.fillStyle = '#000';
  g.beginPath();
  g.arc(w / 2, 32, 8, 0, TAU);
  g.fill();
}
/** A spinner that keeps the alpha of the caller. */
function spinner(g, x, y, r, ph, col) {
  const base = g.globalAlpha;
  g.save();
  g.strokeStyle = col;
  g.lineWidth = r * 0.28;
  g.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + ph * TAU;
    g.globalAlpha = base * (0.15 + 0.85 * (i / 8));
    g.beginPath();
    g.moveTo(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55);
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    g.stroke();
  }
  g.restore();
}
function home(g, w, h, o = {}) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#2c6e8f');
  gr.addColorStop(0.55, '#e2a57c');
  gr.addColorStop(1, '#f4dcae');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  sb(g, w, true, o);
  T(g, o.clock || '10.24', w / 2, 150, 76, '#fff', 800, 'center');
  T(g, 'Sabtu, 3 Desember', w / 2, 200, 20, 'rgba(255,255,255,0.8)', 600, 'center');
  for (let i = 0; i < 12; i++) {
    const x = 44 + (i % 4) * 76;
    const y = 290 + Math.floor(i / 4) * 96;
    g.fillStyle = 'rgba(255,255,255,0.16)';
    rr(g, x - 6, y - 6, 60, 60, 16);
    g.fill();
    g.fillStyle = APPS[i % 8];
    rr(g, x, y, 48, 48, 13);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.14)';
  rr(g, 20, h - 118, w - 40, 78, 26);
  g.fill();
  for (let i = 0; i < 4; i++) {
    g.fillStyle = APPS[i + 4];
    rr(g, 40 + i * 76, h - 106, 52, 52, 14);
    g.fill();
  }
}
/** The home screen under the low-battery dialog. o.pct. */
function low(g, w, h, o) {
  const pct = Math.round(o.pct ?? 9);
  home(g, w, h, { batt: pct / 100, battCol: '#ff5a4a' });
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff';
  rr(g, 28, 250, w - 56, 300, 28);
  g.fill();
  g.strokeStyle = '#ff5a4a';
  g.lineWidth = 8;
  rr(g, w / 2 - 62, 300, 110, 54, 12);
  g.stroke();
  g.fillStyle = '#ff5a4a';
  g.fillRect(w / 2 - 52, 310, 12, 34);
  g.fillRect(w / 2 + 52, 316, 8, 22);
  T(g, 'Baterai lemah', w / 2, 400, 30, '#111', 800, 'center');
  T(g, 'Sisa ' + pct + '%', w / 2, 442, 24, '#d8432f', 700, 'center');
  g.fillStyle = '#2f6fe0';
  rr(g, 60, 474, w - 120, 52, 26);
  g.fill();
  T(g, 'Hemat daya', w / 2, 501, 22, '#fff', 800, 'center');
}
/** A white feed that scrolls under the brightness slider. o.v brightness 0..1, o.ph scroll. */
function bright(g, w, h, o) {
  const v = clamp01(o.v ?? 1);
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, w, h);
  const cardH = 190;
  const off = (((o.ph || 0) * 320) % cardH + cardH) % cardH;
  const cols = ['#f2a65a', '#7fb7d9', '#b58ad6', '#8fcf9f', '#f08a8a', '#e8cf6a'];
  for (let i = -1; i < 5; i++) {
    const y = 150 + i * cardH - off;
    g.fillStyle = cols[(i + 6) % 6];
    rr(g, 20, y, w - 40, 170, 18);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.75)';
    rr(g, 36, y + 112, 200, 14, 7);
    g.fill();
    rr(g, 36, y + 136, 130, 12, 6);
    g.fill();
  }
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, 140);
  sb(g, w, false, o);
  g.fillStyle = '#eef0f4';
  rr(g, 20, 74, w - 40, 52, 26);
  g.fill();
  g.fillStyle = '#f2b84b';
  g.beginPath();
  g.arc(50, 100, 11, 0, TAU);
  g.fill();
  g.fillStyle = '#d5d8de';
  rr(g, 78, 95, w - 126, 10, 5);
  g.fill();
  g.fillStyle = '#f2b84b';
  rr(g, 78, 95, Math.max(10, (w - 126) * v), 10, 5);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(78 + (w - 126) * v, 100, 13, 0, TAU);
  g.fill();
  g.fillStyle = `rgba(0,0,0,${0.78 * (1 - v)})`;
  g.fillRect(0, 0, w, h);
}
/** What uses the battery. o.k grows the bars, o.top marks the first row. */
function usage(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, o);
  T(g, 'Pemakaian baterai', 28, 104, 30, '#111', 800);
  const rows = [
    ['Layar', 42, '#2f6fe0'],
    ['Aplikasi', 27, '#a855f7'],
    ['Sistem', 14, '#22c55e'],
    ['Lainnya', 17, '#f59e0b'],
  ];
  rows.forEach(([name, pct, col], i) => {
    const y = 150 + i * 110;
    g.fillStyle = '#fbfbfd';
    rr(g, 20, y, w - 40, 92, 18);
    g.fill();
    if (i === 0 && o.top) {
      g.strokeStyle = col;
      g.lineWidth = 4;
      rr(g, 20, y, w - 40, 92, 18);
      g.stroke();
    }
    T(g, name, 40, y + 28, 22, '#111', 700);
    T(g, pct + '%', w - 40, y + 28, 22, '#111', 800, 'right');
    g.fillStyle = '#e3e5ec';
    rr(g, 40, y + 54, w - 80, 14, 7);
    g.fill();
    g.fillStyle = col;
    rr(g, 40, y + 54, Math.max(14, ((w - 80) * pct * (o.k ?? 1)) / 100), 14, 7);
    g.fill();
  });
  T(g, 'Hari ini', 28, 620, 20, '#777', 600);
}
/** Screen time: the habit that costs the most. o.k grows the bars. */
function time(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, o);
  T(g, 'Waktu layar', 28, 104, 32, '#111', 800);
  T(g, '9 jam 12 menit', 28, 172, 40, '#2f6fe0', 800);
  T(g, 'hari ini', 28, 214, 18, '#666', 600);
  const days = [
    ['Sen', 6.2],
    ['Sel', 7.4],
    ['Rab', 5.1],
    ['Kam', 8.3],
    ['Jum', 6.8],
    ['Sab', 9.2],
    ['Min', 4.6],
  ];
  const base = 600;
  days.forEach(([d, v], i) => {
    const x = 34 + i * 43;
    const bh = Math.max(8, (v / 9.2) * 280 * (o.k ?? 1));
    g.fillStyle = i === 5 ? '#2f6fe0' : '#b9c6de';
    rr(g, x, base - bh, 28, bh, 8);
    g.fill();
    T(g, d, x + 14, base + 22, 14, '#666', 600, 'center');
  });
  g.strokeStyle = '#c4c6ce';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(24, base);
  g.lineTo(w - 24, base);
  g.stroke();
}
const APPN = ['Media sosial', 'Browser', 'Video', 'Musik', 'Game', 'Belanja'];
/** The apps that run in the background. o.on = [0..1 of each toggle]. */
function bgapps(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, o);
  T(g, 'Aplikasi latar', 28, 104, 30, '#111', 800);
  APPN.forEach((name, i) => {
    const y = 142 + i * 88;
    const on = o.on ? o.on[i] ?? 1 : 1;
    g.fillStyle = '#fbfbfd';
    rr(g, 20, y, w - 40, 74, 16);
    g.fill();
    g.fillStyle = APPS[i];
    rr(g, 34, y + 14, 46, 46, 12);
    g.fill();
    T(g, name, 94, y + 26, 20, '#111', 700);
    T(g, on > 0.5 ? 'Aktif' : 'Berhenti', 94, y + 52, 15, on > 0.5 ? '#d8432f' : '#2a9d5c', 600);
    g.fillStyle = on > 0.5 ? '#d8432f' : '#c4c6ce';
    rr(g, w - 104, y + 19, 66, 36, 18);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(w - 104 + 18 + 30 * on, y + 37, 14, 0, TAU);
    g.fill();
  });
}
/** A game: the hero jumps over the blocks. o.ph. */
function game(g, w, h, o) {
  const ph = o.ph || 0;
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3a1c6e');
  gr.addColorStop(1, '#c2456e');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  const gy = 560;
  g.fillStyle = '#1a1030';
  g.fillRect(0, gy, w, h - gy);
  g.fillStyle = '#2a1a4a';
  for (let i = 0; i < 9; i++) {
    const x = ((((i * 70 - ph * 420) % 630) + 630) % 630) - 60;
    g.fillRect(x, gy + 30, 40, 6);
  }
  g.fillStyle = '#ffd166';
  for (let i = 0; i < 3; i++) {
    const x = ((((i * 260 + 200 - ph * 420) % 780) + 780) % 780) - 100;
    rr(g, x, gy - 46, 34, 46, 6);
    g.fill();
  }
  const jump = Math.max(0, Math.sin(ph * TAU * 1.6));
  g.fillStyle = '#7cf0c8';
  rr(g, 70, gy - 52 - jump * 110, 52, 52, 14);
  g.fill();
  T(g, String(Math.floor(ph * 12)), w - 28, 112, 40, '#fff', 800, 'right');
  T(g, 'SKOR', w - 28, 78, 16, 'rgba(255,255,255,0.7)', 700, 'right');
  sb(g, w, true, o);
}
/** A video that streams. o.ph. */
function video(g, w, h, o) {
  const ph = o.ph || 0;
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 120, 0, 520);
  gr.addColorStop(0, '#f2a65a');
  gr.addColorStop(0.6, '#d9605a');
  gr.addColorStop(1, '#3a2a55');
  g.fillStyle = gr;
  g.fillRect(0, 120, w, 400);
  g.fillStyle = '#ffe9b0';
  g.beginPath();
  g.arc(240 - ((ph * 30) % 60), 300, 46, 0, TAU);
  g.fill();
  g.fillStyle = '#2a1f3d';
  for (let i = 0; i < 6; i++) {
    const x = ((((i * 120 - ph * 40) % 720) + 720) % 720) - 120;
    g.beginPath();
    g.moveTo(x, 520);
    g.lineTo(x + 70, 380 + (i % 2) * 30);
    g.lineTo(x + 150, 520);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.25)';
  rr(g, 24, 560, w - 48, 6, 3);
  g.fill();
  g.fillStyle = '#ff4d4d';
  rr(g, 24, 560, (w - 48) * ((ph * 0.2) % 1), 6, 3);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(w / 2, 330, 34, 0, TAU);
  g.fill();
  g.fillStyle = '#0c0f14';
  g.beginPath();
  g.moveTo(w / 2 - 9, 314);
  g.lineTo(w / 2 + 15, 330);
  g.lineTo(w / 2 - 9, 346);
  g.fill();
  T(g, 'Video 4K · 60 fps', 28, 620, 20, 'rgba(255,255,255,0.8)', 700);
  T(g, 'Streaming', 28, 652, 16, 'rgba(255,255,255,0.5)', 600);
  sb(g, w, true, o);
}
/** No signal. o.ph spinner, o.sig bars. */
function signal(g, w, h, o) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true, { ...o, sig: o.sig ?? 0 });
  for (let i = 0; i < 4; i++) {
    const bh = 30 + i * 22;
    g.fillStyle = 'rgba(255,255,255,0.22)';
    rr(g, w / 2 - 62 + i * 34, 300 - bh, 22, bh, 5);
    g.fill();
  }
  g.strokeStyle = '#ff5a4a';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(w / 2 - 70, 300);
  g.lineTo(w / 2 + 70, 190);
  g.stroke();
  T(g, 'Mencari jaringan…', w / 2, 380, 26, '#fff', 800, 'center');
  spinner(g, w / 2, 440, 20, o.ph || 0, '#7cc6fe');
  T(g, 'Sinyal lemah', w / 2, 520, 20, 'rgba(255,255,255,0.6)', 600, 'center');
}
/** Battery health. o.p percent. */
function health(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, o);
  T(g, 'Kesehatan baterai', 28, 104, 30, '#111', 800);
  const p = o.p ?? 100;
  const col = p >= 80 ? '#2a9d5c' : p >= 60 ? '#c98a2b' : '#d8432f';
  g.strokeStyle = '#dcdce2';
  g.lineWidth = 18;
  g.beginPath();
  g.arc(w / 2, 300, 96, 0, TAU);
  g.stroke();
  g.strokeStyle = col;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(w / 2, 300, 96, -Math.PI / 2, -Math.PI / 2 + (TAU * p) / 100);
  g.stroke();
  T(g, Math.round(p) + '%', w / 2, 302, 54, '#111', 800, 'center');
  T(g, 'Kapasitas maksimum', w / 2, 450, 20, '#666', 600, 'center');
  g.fillStyle = '#fbfbfd';
  rr(g, 20, 500, w - 40, 110, 22);
  g.fill();
  T(g, 'Status', 44, 536, 20, '#666', 600);
  T(g, p >= 80 ? 'Normal' : p >= 60 ? 'Menurun' : 'Perlu diganti', 44, 574, 26, col, 800);
}
/** Display settings. o.v brightness, o.auto and o.dark toggles (0..1). */
function display(g, w, h, o) {
  // the dark theme is a blend (0..1), never a boolean: a flip in one frame reads as a flash
  const dk = clamp01(+(o.dark ?? 0));
  const bg = mixC('#ececef', '#0c0f14', dk);
  const card = mixC('#fbfbfd', '#1a1e25', dk);
  const fg = mixC('#111111', '#ffffff', dk);
  const sub = mixC('#666666', '#9aa0aa', dk);
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  sb(g, w, dk, o);
  T(g, 'Tampilan', 28, 104, 32, fg, 800);
  g.fillStyle = card;
  rr(g, 20, 146, w - 40, 120, 22);
  g.fill();
  T(g, 'Kecerahan', 44, 184, 21, fg, 700);
  const v = clamp01(o.v ?? 1);
  T(g, Math.round(v * 100) + '%', w - 44, 184, 20, sub, 700, 'right');
  g.fillStyle = mixC('#dcdce2', '#2c313a', dk);
  rr(g, 44, 214, w - 88, 16, 8);
  g.fill();
  g.fillStyle = '#2f6fe0';
  rr(g, 44, 214, Math.max(16, (w - 88) * v), 16, 8);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(44 + (w - 88) * v, 222, 17, 0, TAU);
  g.fill();
  const row = (y, name, on) => {
    g.fillStyle = card;
    rr(g, 20, y, w - 40, 92, 22);
    g.fill();
    T(g, name, 44, y + 34, 21, fg, 700);
    T(g, on > 0.5 ? 'Aktif' : 'Nonaktif', 44, y + 64, 16, on > 0.5 ? '#2a9d5c' : sub, 600);
    g.fillStyle = on > 0.5 ? '#2a9d5c' : mixC('#c4c6ce', '#3a3f48', dk);
    rr(g, w - 110, y + 27, 70, 38, 19);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(w - 110 + 19 + 32 * on, y + 46, 14, 0, TAU);
    g.fill();
  };
  row(286, 'Kecerahan otomatis', o.auto ?? 0);
  row(398, 'Mode gelap', o.dark ?? 0);
}
/** The battery page with the power-saving switch. o.on 0..1. */
function saver(g, w, h, o) {
  const on = o.on ?? 0;
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, { ...o, battCol: on > 0.5 ? '#f2b84b' : undefined });
  T(g, 'Baterai', 28, 104, 32, '#111', 800);
  g.fillStyle = '#fbfbfd';
  rr(g, 20, 146, w - 40, 170, 22);
  g.fill();
  g.strokeStyle = on > 0.5 ? '#f2b84b' : '#8a8f99';
  g.lineWidth = 8;
  rr(g, 44, 190, 110, 76, 16);
  g.stroke();
  g.fillStyle = on > 0.5 ? '#f2b84b' : '#8a8f99';
  g.fillRect(158, 212, 12, 32);
  rr(g, 56, 202, 86 * (0.45 + 0.35 * on), 52, 8);
  g.fill();
  T(g, 'Mode hemat daya', 190, 212, 19, '#111', 700);
  T(g, on > 0.5 ? 'Aktif' : 'Nonaktif', 190, 244, 17, on > 0.5 ? '#c98a2b' : '#777', 600);
  g.fillStyle = on > 0.5 ? '#f2b84b' : '#c4c6ce';
  rr(g, w - 96, 208, 60, 36, 18);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(w - 96 + 18 + 24 * on, 226, 14, 0, TAU);
  g.fill();
  g.fillStyle = '#fbfbfd';
  rr(g, 20, 336, w - 40, 150, 22);
  g.fill();
  T(g, 'Yang dibatasi', 44, 374, 20, '#666', 600);
  ['Performa', 'Aktivitas latar'].forEach((s, i) => {
    const a = on > 0.5;
    T(g, s, 44, 414 + i * 40, 21, a ? '#111' : '#b0b3bb', 700);
    T(g, a ? 'Dibatasi' : 'Bebas', w - 44, 414 + i * 40, 18, a ? '#c98a2b' : '#b0b3bb', 600, 'right');
  });
}
/** Quick settings over the home screen. o.on = [GPS, Bluetooth, 5G] (0..1). */
function quick(g, w, h, o) {
  home(g, w, h, o);
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.12)';
  rr(g, 16, 190, w - 32, 400, 30);
  g.fill();
  T(g, 'Pengaturan cepat', 40, 232, 20, 'rgba(255,255,255,0.75)', 700);
  const items = [
    ['GPS', '#2a9d5c'],
    ['Bluetooth', '#3b82f6'],
    ['5G', '#a855f7'],
  ];
  items.forEach(([name, col], i) => {
    const on = o.on ? o.on[i] ?? 1 : 1;
    const y = 268 + i * 100;
    g.fillStyle = on > 0.5 ? col : 'rgba(255,255,255,0.16)';
    rr(g, 36, y, w - 72, 80, 22);
    g.fill();
    T(g, name, 64, y + 41, 26, on > 0.5 ? '#fff' : 'rgba(255,255,255,0.6)', 800);
    T(g, on > 0.5 ? 'Aktif' : 'Nonaktif', w - 64, y + 41, 18, on > 0.5 ? '#fff' : 'rgba(255,255,255,0.6)', 600, 'right');
  });
}
/** Sync settings. o.on = [Email, Media sosial] (0..1), o.spin > 0 while syncing, o.ph. */
function sync(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, o);
  T(g, 'Sinkronisasi', 28, 104, 32, '#111', 800);
  const rows = [
    ['Email', '#3b82f6'],
    ['Media sosial', '#ec4899'],
  ];
  rows.forEach(([name, col], i) => {
    const on = o.on ? o.on[i] ?? 1 : 1;
    const y = 150 + i * 104;
    g.fillStyle = '#fbfbfd';
    rr(g, 20, y, w - 40, 88, 18);
    g.fill();
    g.fillStyle = col;
    rr(g, 36, y + 20, 48, 48, 12);
    g.fill();
    T(g, name, 100, y + 32, 21, '#111', 700);
    T(g, on > 0.5 ? 'Otomatis' : 'Manual', 100, y + 60, 16, on > 0.5 ? '#d8432f' : '#2a9d5c', 600);
    g.fillStyle = on > 0.5 ? '#2f6fe0' : '#c4c6ce';
    rr(g, w - 110, y + 25, 70, 38, 19);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(w - 110 + 19 + 32 * on, y + 44, 14, 0, TAU);
    g.fill();
  });
  g.fillStyle = '#fbfbfd';
  rr(g, 20, 370, w - 40, 110, 18);
  g.fill();
  spinner(g, 66, 425, 18, o.ph || 0, o.spin > 0 ? '#2f6fe0' : '#b9bcc6');
  T(g, 'Sinkronkan sekarang', 104, 414, 21, '#111', 700);
  T(g, o.spin > 0 ? 'Menyinkronkan…' : 'Terakhir: baru saja', 104, 446, 16, o.spin > 0 ? '#2f6fe0' : '#666', 600);
}
/** A social app that has just been opened. o.p > 0.5 while it syncs, o.ph. */
function app(g, w, h, o) {
  g.fillStyle = '#fbfbfd';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, o);
  g.fillStyle = '#ec4899';
  rr(g, w / 2 - 56, 180, 112, 112, 28);
  g.fill();
  T(g, 'Media sosial', w / 2, 340, 26, '#111', 800, 'center');
  T(g, o.p > 0.5 ? 'Menyinkronkan…' : 'Baru saja', w / 2, 380, 18, o.p > 0.5 ? '#2f6fe0' : '#888', 600, 'center');
  if (o.p > 0.5) spinner(g, w / 2, 430, 16, o.ph || 0, '#2f6fe0');
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i === 0 ? '#ec4899' : '#dcdce2';
    rr(g, 40, 480 + i * 68, w - 80, 52, 14);
    g.fill();
  }
}
/** The battery is too hot. o.v degrees. */
function hot(g, w, h, o) {
  const v = o.v ?? 41;
  const k = clamp01((v - 30) / 14);
  g.fillStyle = '#1a0d0a';
  g.fillRect(0, 0, w, h);
  sb(g, w, true, o);
  const cx = w / 2;
  g.fillStyle = 'rgba(255,255,255,0.14)';
  rr(g, cx - 20, 110, 40, 300, 20);
  g.fill();
  g.beginPath();
  g.arc(cx, 430, 44, 0, TAU);
  g.fill();
  g.fillStyle = k > 0.66 ? '#ff6b4a' : '#f2b84b';
  rr(g, cx - 11, 390 - 260 * k, 22, 260 * k + 20, 11);
  g.fill();
  g.beginPath();
  g.arc(cx, 430, 32, 0, TAU);
  g.fill();
  T(g, Math.round(v) + '°C', cx, 540, 64, '#ff8a5c', 800, 'center');
  T(g, 'Baterai kepanasan', cx, 596, 22, 'rgba(255,255,255,0.8)', 700, 'center');
  g.fillStyle = '#d8432f';
  rr(g, 16, h - 150, w - 32, 84, 20);
  g.fill();
  T(g, 'Suhu ' + Math.round(v) + '°C · terlalu panas', cx, h - 108, 20, '#fff', 800, 'center');
}
/** Charging. o.p 0..1, o.plug 0/1. */
function charge(g, w, h, o) {
  const p = clamp01(o.p ?? 0.5);
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true, { ...o, batt: p, battCol: p >= 1 ? '#5fd08a' : '#fff' });
  g.strokeStyle = 'rgba(255,255,255,0.14)';
  g.lineWidth = 18;
  g.beginPath();
  g.arc(w / 2, 300, 100, 0, TAU);
  g.stroke();
  g.strokeStyle = p >= 1 ? '#5fd08a' : '#7cc6fe';
  g.lineCap = 'round';
  g.beginPath();
  g.arc(w / 2, 300, 100, -Math.PI / 2, -Math.PI / 2 + TAU * p);
  g.stroke();
  T(g, Math.round(p * 100) + '%', w / 2, 302, 56, '#fff', 800, 'center');
  T(g, p >= 1 ? 'Terisi penuh' : 'Mengisi daya', w / 2, 460, 26, p >= 1 ? '#5fd08a' : 'rgba(255,255,255,0.85)', 800, 'center');
  T(g, o.plug > 0.5 ? 'Charger tersambung' : 'Charger dicabut', w / 2, 500, 18, 'rgba(255,255,255,0.55)', 600, 'center');
}
/** The system update. o.p 0..100, o.ph. */
function update(g, w, h, o) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true, o);
  T(g, 'Pembaruan sistem', w / 2, 130, 26, '#fff', 800, 'center');
  const p = o.p || 0;
  const done = p >= 100;
  g.strokeStyle = done ? '#5fd08a' : '#7cc6fe';
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const ay = 200 + (done ? 0 : 26 * (1 + Math.sin((o.ph || 0) * TAU)));
  g.beginPath();
  g.moveTo(w / 2, ay);
  g.lineTo(w / 2, ay + 90);
  g.moveTo(w / 2 - 34, ay + 58);
  g.lineTo(w / 2, ay + 92);
  g.lineTo(w / 2 + 34, ay + 58);
  g.stroke();
  g.beginPath();
  g.moveTo(w / 2 - 70, 340);
  g.lineTo(w / 2 - 70, 392);
  g.lineTo(w / 2 + 70, 392);
  g.lineTo(w / 2 + 70, 340);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.15)';
  rr(g, 50, 470, w - 100, 14, 7);
  g.fill();
  g.fillStyle = done ? '#5fd08a' : '#7cc6fe';
  rr(g, 50, 470, Math.max(14, ((w - 100) * p) / 100), 14, 7);
  g.fill();
  T(g, Math.round(p) + '%', w / 2, 530, 40, '#fff', 800, 'center');
  T(g, done ? 'Selesai' : p < 40 ? 'Mengunduh…' : 'Memasang…', w / 2, 590, 22, done ? '#5fd08a' : 'rgba(255,255,255,0.8)', 700, 'center');
}
/** The app list: the first o.n rows are up to date, the others are old. */
function apps(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, o);
  T(g, 'Aplikasi', 28, 104, 32, '#111', 800);
  const n = o.n || 0;
  APPN.forEach((name, i) => {
    const y = 150 + i * 96;
    g.fillStyle = '#fbfbfd';
    rr(g, 20, y, w - 40, 80, 16);
    g.fill();
    g.fillStyle = APPS[i];
    rr(g, 36, y + 16, 48, 48, 12);
    g.fill();
    T(g, name, 100, y + 27, 21, '#111', 700);
    T(g, i < n ? 'Terbaru' : 'v1.0 · lama', 100, y + 54, 16, i < n ? '#2a9d5c' : '#d8432f', 600);
    if (i < n) {
      g.fillStyle = '#2a9d5c';
      g.beginPath();
      g.arc(w - 56, y + 40, 15, 0, TAU);
      g.fill();
      g.strokeStyle = '#fff';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(w - 63, y + 40);
      g.lineTo(w - 57, y + 46);
      g.lineTo(w - 48, y + 34);
      g.stroke();
    } else {
      g.fillStyle = '#c98a2b';
      rr(g, w - 112, y + 24, 84, 32, 16);
      g.fill();
      T(g, 'Perbarui', w - 70, y + 41, 16, '#fff', 700, 'center');
    }
  });
}
const SKY = [
  [6, [250, 200, 140]],
  [12, [96, 170, 230]],
  [17.5, [240, 150, 110]],
  [20, [44, 48, 90]],
  [23, [16, 20, 44]],
];
/** A day on the lock screen: o.hour (6..23), o.batt 0..1. */
function day(g, w, h, o) {
  const hr = o.hour ?? 7;
  let c = SKY[0][1];
  for (let i = 1; i < SKY.length; i++)
    if (hr >= SKY[i - 1][0]) {
      const k = clamp01((hr - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0]));
      c = SKY[i - 1][1].map((v, j) => Math.round(v + (SKY[i][1][j] - v) * k));
    }
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, `rgb(${c.map((v) => Math.round(v * 0.55)).join(',')})`);
  gr.addColorStop(1, `rgb(${c.join(',')})`);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  const hh = Math.floor(hr);
  const mm = Math.floor((hr - hh) * 60);
  const clock = String(hh).padStart(2, '0') + '.' + String(mm).padStart(2, '0');
  T(g, clock, w / 2, 300, 92, '#fff', 800, 'center');
  T(g, 'Sabtu, 3 Desember', w / 2, 368, 20, 'rgba(255,255,255,0.8)', 600, 'center');
  g.fillStyle = 'rgba(255,255,255,0.16)';
  rr(g, 30, 450, w - 60, 150, 26);
  g.fill();
  const b = clamp01(o.batt ?? 0.6);
  T(g, 'Baterai', 56, 490, 20, 'rgba(255,255,255,0.8)', 700);
  T(g, Math.round(b * 100) + '%', w - 56, 490, 24, '#fff', 800, 'right');
  g.fillStyle = 'rgba(255,255,255,0.25)';
  rr(g, 56, 530, w - 112, 22, 11);
  g.fill();
  g.fillStyle = b > 0.2 ? '#5fd08a' : '#ff5a4a';
  rr(g, 56, 530, Math.max(22, (w - 112) * b), 22, 11);
  g.fill();
  T(g, hr < 11 ? 'Pagi' : hr < 15 ? 'Siang' : hr < 18.5 ? 'Sore' : 'Malam', w / 2, 660, 22, 'rgba(255,255,255,0.75)', 700, 'center');
  sb(g, w, true, { ...o, clock });
}
/** The battery is empty. o.k 0 = warning, 1 = black. */
function dead(g, w, h, o) {
  g.fillStyle = '#05070a';
  g.fillRect(0, 0, w, h);
  g.globalAlpha = 1 - clamp01(o.k ?? 0);
  g.strokeStyle = '#ff5a4a';
  g.lineWidth = 8;
  rr(g, w / 2 - 70, 270, 124, 62, 14);
  g.stroke();
  g.fillStyle = '#ff5a4a';
  g.fillRect(w / 2 + 58, 288, 10, 26);
  T(g, 'Baterai habis', w / 2, 390, 28, '#fff', 800, 'center');
  T(g, 'HP akan segera mati', w / 2, 430, 18, 'rgba(255,255,255,0.6)', 600, 'center');
  g.globalAlpha = 1;
}
function bye(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#2c6e8f');
  gr.addColorStop(1, '#f4dcae');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  sb(g, w, true, { batt: 0.86, battCol: '#5fd08a' });
  T(g, 'Sampai', w / 2, 300, 64, '#fff', 800, 'center');
  T(g, 'jumpa!', w / 2, 376, 64, '#ffd166', 800, 'center');
  g.strokeStyle = 'rgba(255,255,255,0.7)';
  g.lineWidth = 6;
  rr(g, w / 2 - 56, 470, 100, 54, 12);
  g.stroke();
  g.fillStyle = '#5fd08a';
  rr(g, w / 2 - 46, 480, 74, 34, 6);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.fillRect(w / 2 + 48, 486, 8, 22);
  T(g, 'JavaScript-28', w / 2, 690, 22, 'rgba(255,255,255,0.75)', 700, 'center');
}

/**
 * Screen of a phone (360 x 776). o.mode: home, low (o.pct), bright (o.v, o.ph), usage (o.k, o.top), time (o.k),
 * bgapps (o.on), game (o.ph), video (o.ph), signal (o.ph, o.sig), health (o.p), display (o.v, o.auto,
 * o.dark), saver (o.on), quick (o.on), sync (o.on, o.spin, o.ph), app (o.p, o.ph), hot (o.v),
 * charge (o.p, o.plug), update (o.p, o.ph), apps (o.n), day (o.hour, o.batt), dead (o.k), bye.
 * o.batt is the charge in the status bar (0..1); o.gain darkens the whole screen.
 */
export function drawUI(g, w, h, o = {}) {
  if (o.off) {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
    return;
  }
  const mode = o.mode || 'home';
  if (mode === 'home') home(g, w, h, o);
  else if (mode === 'low') low(g, w, h, o);
  else if (mode === 'bright') bright(g, w, h, o);
  else if (mode === 'usage') usage(g, w, h, o);
  else if (mode === 'time') time(g, w, h, o);
  else if (mode === 'bgapps') bgapps(g, w, h, o);
  else if (mode === 'game') game(g, w, h, o);
  else if (mode === 'video') video(g, w, h, o);
  else if (mode === 'signal') signal(g, w, h, o);
  else if (mode === 'health') health(g, w, h, o);
  else if (mode === 'display') display(g, w, h, o);
  else if (mode === 'saver') saver(g, w, h, o);
  else if (mode === 'quick') quick(g, w, h, o);
  else if (mode === 'sync') sync(g, w, h, o);
  else if (mode === 'app') app(g, w, h, o);
  else if (mode === 'hot') hot(g, w, h, o);
  else if (mode === 'charge') charge(g, w, h, o);
  else if (mode === 'update') update(g, w, h, o);
  else if (mode === 'apps') apps(g, w, h, o);
  else if (mode === 'day') day(g, w, h, o);
  else if (mode === 'dead') dead(g, w, h, o);
  else if (mode === 'bye') bye(g, w, h);
  if (o.gain !== undefined && o.gain < 1) {
    g.fillStyle = `rgba(0,0,0,${1 - o.gain})`;
    g.fillRect(0, 0, w, h);
  }
}

/** Where the token of the step being explained stands: in front of the dock, on the left. */
export const STEP_POS = [-0.92, 0, 1.36];
/** The token of step n (1..7) pops up at t0 and leaves at t1; o.hex lights its rim. */
export function stepToken(K, ST, t, n, t0, t1 = Infinity, o = {}) {
  const tk = ST.props().tokens[n - 1];
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(K.prog(t, t1, t1 + 0.3)));
  if (k <= 0) return;
  tk.visible = true;
  tk.position.set(STEP_POS[0], (1 - Math.min(1, k)) * 0.5, STEP_POS[2]);
  tk.rotation.set(-0.22, 0.24, 0);
  tk.scale.setScalar(Math.max(0.001, k));
  tk.userData.lit(K.E.outCubic(K.prog(t, t0, t0 + 0.3)), o.hex || '#ffd166');
}
/**
 * The row of seven tokens in front of the phone: token i pops up at times[i] (undefined = it stays
 * away). o.hex lights the rims, o.hop(t, i) adds to its height.
 */
export function tokenRow(K, ST, t, times, o = {}) {
  const p = ST.props();
  p.tokens.forEach((tk, i) => {
    const t0 = times[i];
    const k = t0 === undefined ? 0 : K.pop(t, t0, 0.42);
    if (k <= 0) return;
    const tp = tokenPos(i);
    tk.visible = true;
    tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5 + (o.hop ? o.hop(t, i) : 0), tp[2]);
    tk.rotation.set(-0.22, -tp[0] * 0.1, 0);
    tk.scale.setScalar(Math.max(0.001, k));
    tk.userData.lit(K.E.outCubic(K.prog(t, t0, t0 + 0.3)), o.hex || '#ffd166');
  });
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

  // ---- table, sofa, wall and props: one of each per zone
  const fm = mipsOf(tableCanvas(), TABLE.px);
  const floors = {};
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x + TABLE.x0, x + TABLE.x1, TABLE.z0, TABLE.z1, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 1, r0: 40, r1: 44, color: [1, 1, 1], alpha: 1, reflect: 0.16, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const sofa = buildSofa();
    const wall = buildWall();
    const dock = buildDock();
    const phone = seatPhone(buildPhone());
    const lamp = buildLamp();
    lamp.position.set(-2.05, 0, -1.9);
    const plant = buildPlant();
    plant.position.set(2.0, 0, -2.0);
    const battery = buildBattery();
    battery.position.set(...POS.battery);
    battery.rotation.y = 0.28;
    const tokens = Array.from({ length: 7 }, (_, i) => buildToken(i + 1));
    const cloche = buildCloche();
    const cup = buildCup();
    const charger = buildCharger();
    const cable = buildCable({ color: '#ece7dc', r: 0.032 });
    const tiles = TILE_GLYPHS.slice(0, 6).map((n, i) => buildTile(TILE_COLS[i], n));
    const big = [buildTile('#7d5bb5', 'game', 0.8), buildTile('#c24a3f', 'play', 0.8)];
    const tower = buildTower();
    const calendar = buildCalendar();
    const cellBox = buildCellBox();
    const bars = buildBars();
    const sw = [buildSwitch('HEMAT DAYA', { w: 1.24 }), buildSwitch('GPS'), buildSwitch('BLUETOOTH'), buildSwitch('5G')];
    const sync = [buildSync('mail'), buildSync('chat')];
    const pillow = buildPillow();
    const dial = buildDial();
    const service = buildService();
    const update = buildUpdate();
    Z[name].add(wall, sofa, dock, phone, lamp, plant, battery, ...tokens, cloche, cup, charger, cable, ...tiles, ...big, tower, calendar, cellBox, bars, ...sw, ...sync, pillow, dial, service, update);
    P[name] = { dock, phone, lamp, plant, battery, tokens, cloche, cup, charger, cable, tiles, big, tower, calendar, cellBox, bars, sw, sync, pillow, dial, service, update };
  }

  // ---- lighting: the sun through the window on the left, the sky as fill, a soft rim from behind
  const r3d = K.r3d;
  const BASE = { key: [1.0, 0.94, 0.84], fill: [0.3, 0.34, 0.42], rim: [0.62, 0.68, 0.8], sky: [0.2, 0.22, 0.26], gnd: [0.1, 0.09, 0.08] };
  const NIGHT = { key: [0.5, 0.3, 0.16], fill: [0.07, 0.09, 0.16], rim: [0.16, 0.18, 0.28], sky: [0.05, 0.06, 0.1], gnd: [0.03, 0.03, 0.035] };
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [1.0, 0.96, 0.9] },
    { n: [1, 0, 0], c: [x - 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.25, 1.1, 0.9] },
    { n: [-1, 0, 0], c: [x + 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.55, 0.68, 0.95] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 1, 0], ha: 30, hb: 20, col: [0.2, 0.22, 0.26] },
  ];
  let cur = '';
  let dimK = 0;
  let nightK = 0;
  const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const apply = () => {
    const k = 1 - dimK * 0.7;
    const L = (n) => mix3(BASE[n], NIGHT[n], nightK).map((v) => v * k);
    r3d.lights({ key: { dir: [-0.5, 0.72, 0.48], col: L('key') }, fill: { dir: [0.7, 0.3, 0.64], col: L('fill') }, rim: { dir: [0.1, 0.35, -0.93], col: L('rim') }, sky: L('sky'), gnd: L('gnd') });
    r3d.softboxes = boxes(ZONES[cur] || 0).map((b) => ({ ...b, col: b.col.map((v) => v * k * (1 - 0.72 * nightK)) }));
    r3d.rimK = 0.5;
    const f = floors[cur];
    if (f) f.material.floor.color = mix3([1, 1, 1], [0.42, 0.36, 0.34], nightK).map((v) => v * k);
    const nc = mix3([1, 1, 1], [0.36, 0.34, 0.4], nightK).map((v) => v * k);
    for (const m of NIGHT_MATS) m.color = nc;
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
      spots: null,
      vol: null,
      sm: { center: [zx, 1, 0], half: 12 },
      fog: null,
    };
  };

  // ---- screens
  const uiKey = new Map();
  /**
   * Screen of a phone (see drawUI); only redraws when the options change. `from` is the screen it
   * replaces: it is drawn first and the new one fades in over it with o.x (0..1).
   */
  const ui = (ph, o, from = null) => {
    const key = JSON.stringify([o, from]);
    if (uiKey.get(ph) === key) return;
    uiKey.set(ph, key);
    ph.userData.setScreen((g, w, h) => {
      if (from) drawUI(g, w, h, from);
      if (from && (o.x ?? 1) < 1) g.globalAlpha = o.x;
      drawUI(g, w, h, o);
      g.globalAlpha = 1;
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

  const DYN = ['battery', 'cloche', 'cup', 'charger', 'cable', 'tower', 'calendar', 'cellBox', 'bars', 'pillow', 'dial', 'service', 'update'];
  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    dimK = 0;
    nightK = 0;
    for (const p of Object.values(P)) {
      seatPhone(p.phone);
      p.dock.position.set(0, 0, 0);
      p.dock.visible = true;
      p.battery.visible = true;
      p.battery.position.set(...POS.battery);
      p.battery.rotation.set(0, 0.28, 0);
      p.battery.userData.set(0.6);
      for (const k of DYN) {
        p[k].visible = false;
        if (POS[k]) p[k].position.set(...POS[k]);
      }
      p.battery.visible = true;
      p.pillow.visible = true;
      p.pillow.position.set(...POS.pillow);
      p.pillow.rotation.set(-0.3, -0.25, 0);
      p.charger.rotation.set(0, 0, 0);
      p.charger.userData.led(0);
      for (const t of p.tokens) {
        t.visible = false;
        t.rotation.set(0, 0, 0);
        t.scale.setScalar(1);
        t.userData.lit(0);
      }
      for (const t of [...p.tiles, ...p.big]) {
        t.visible = false;
        t.rotation.set(0, 0, 0);
        t.scale.setScalar(1);
        t.userData.led(0);
      }
      p.tower.userData.set(0, 0);
      for (let i = 0; i < 3; i++) p.bars.userData.set(i, 0);
      for (const s of p.sw) {
        s.visible = false;
        s.rotation.set(0, 0, 0);
        s.userData.set(0);
      }
      for (const s of p.sync) {
        s.visible = false;
        s.rotation.set(0, 0, 0);
        s.userData.set(0, 1);
      }
      p.dial.userData.set(1);
      p.update.userData.set(0, 0);
      p.lamp.userData.set(0);
      p.cable.userData.setPath([
        [0, 0, 0],
        [0, 0, 1],
      ]);
    }
    apply();
  };
  begin();

  return {
    root, Z, P, DIM, SCREEN_PX, TABLE, POS, SEAT,
    ui, screens, begin, zone, fx, cam, pt,
    /** World point (with the zone offset) -> the zone's own frame. */
    local: (p) => [p[0] - (ZONES[cur] || 0), p[1], p[2]],
    /** The props of the current zone. */
    props: () => P[cur],
    set dim(v) {
      dimK = v;
    },
    get dim() {
      return dimK;
    },
    /** 0 = day, 1 = evening: the sun goes down and the lamp takes over. */
    set night(v) {
      nightK = v;
    },
    get night() {
      return nightK;
    },
    get zoneName() {
      return cur;
    },
  };
}
