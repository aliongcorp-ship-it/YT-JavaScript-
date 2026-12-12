// set.js — the study desk by the window of "HP Lemot: 7 Cara Mengatasinya Tanpa ke Servis":
// a birch desk with a slate desk mat in front of a window wall that looks out on a skyline at dusk.
// Six zones along x (40 units apart): the hook, the causes, the easy steps, the load, the last steps
// and the summary. Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, box, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { TAU, mk, cv, seeded, planeXZ, mipsOf } from './geo.js';
import { SEAT, buildStand, seatPhone, buildWall, buildMug, buildLaptop, buildCloud, buildCactus, buildBooks, buildGauge, buildRack, buildRack2, buildCache, buildBug, buildOldPhone, buildToolbox, buildBoard, buildCard } from './stage.js';

export const ZONES = { hook: 0, cause: 40, easy: 80, load: 120, final: 160, sum: 200 };
export const WALL_Z = -6.6;
/** The desk mat. */
export const MAT = { x0: -2.0, x1: 2.0, z0: -1.7, z1: 3.9 };
const FLOOR = { x0: -11, x1: 11, z0: -6.6, z1: 16, px: 64 };
/** Where the props stand (zone-local). */
export const POS = {
  gauge: [1.25, 0, 0.35],
  rackA: [0, 0, -1.45],
  rackB: [-1.45, 0, 0.3],
  cache: [-1.25, 0, 0.9],
  bug: [-0.9, 0, 1.25],
  oldPhone: [1.25, 0, 0.25],
  toolbox: [-1.35, 0, 0.55],
  board: [1.3, 0, 0.15],
  laptop: [-1.55, 0, -3.3],
  cloud: [-1.55, 3.05, -3.3],
};
/** The bug crawls across the screen from a to b (seconds of the film). */
export const BUGPATH = { a: 41.3, b: 73.2 };
const FONT = 'Inter';
const APPS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const prog = (t, a, b) => clamp01((t - a) / (b - a));
const E3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// ------------------------------------------------------------------ the desk top
function deskCanvas() {
  const { x0, x1, z0, z1, px } = FLOOR;
  const W = (x1 - x0) * px;
  const H = (z1 - z0) * px;
  const rnd = seeded(19);
  const X = (x) => (x - x0) * px;
  const Z = (z) => (z - z0) * px;
  return cv(W, H, (g) => {
    // birch planks running along x
    const pw = 1.5 * px;
    for (let j = 0; j * pw < H; j++) {
      let x = -rnd() * 6 * px;
      while (x < W) {
        const len = (5 + rnd() * 5) * px;
        g.fillStyle = `hsl(${33 + rnd() * 6},${30 + rnd() * 8}%,${56 + rnd() * 8}%)`;
        g.fillRect(x, j * pw, len, pw);
        for (let i = 0; i < 40; i++) {
          const gy = j * pw + rnd() * pw;
          const gl = (0.6 + rnd() * 3.2) * px;
          g.fillStyle = `rgba(${rnd() > 0.5 ? '255,244,220' : '70,45,20'},${0.03 + rnd() * 0.06})`;
          g.fillRect(x + rnd() * len, gy, gl, 1 + rnd() * 1.6);
        }
        g.fillStyle = 'rgba(70,45,20,0.35)';
        g.fillRect(x + len - 1.5, j * pw, 2, pw);
        x += len;
      }
      g.fillStyle = 'rgba(70,45,20,0.4)';
      g.fillRect(0, j * pw, W, 2);
    }
    // the desk mat
    const mx = X(MAT.x0);
    const mz = Z(MAT.z0);
    const mw = (MAT.x1 - MAT.x0) * px;
    const mh = (MAT.z1 - MAT.z0) * px;
    g.save();
    rr(g, mx, mz, mw, mh, 0.16 * px);
    g.clip();
    g.fillStyle = '#2f3b4c';
    g.fillRect(mx, mz, mw, mh);
    for (let i = 0; i < 60000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.045})`;
      g.fillRect(mx + rnd() * mw, mz + rnd() * mh, 2, 2);
    }
    g.restore();
    g.strokeStyle = 'rgba(210,220,235,0.4)';
    g.lineWidth = 2;
    g.setLineDash([7, 6]);
    rr(g, mx + 0.1 * px, mz + 0.1 * px, mw - 0.2 * px, mh - 0.2 * px, 0.09 * px);
    g.stroke();
    g.setLineDash([]);
    // the pool of the room light, baked in: the floor shader knows only the key light
    const cx = X(0);
    const cz = Z(0.8);
    const gr = g.createRadialGradient(cx, cz, 2.4 * px, cx, cz, 11 * px);
    gr.addColorStop(0, 'rgba(8,10,16,0)');
    gr.addColorStop(1, 'rgba(8,10,16,0.66)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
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
function sb(g, w, dark, o = {}) {
  const c = dark ? 'rgba(255,255,255,0.92)' : 'rgba(12,14,18,0.92)';
  const sig = o.sig ?? 4;
  T(g, o.clock || '10.24', 28, 38, 22, c);
  for (let i = 0; i < 4; i++) {
    const bh = 8 + i * 4;
    g.fillStyle = i < sig ? c : dark ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.2)';
    g.fillRect(w - 150 + i * 8, 46 - bh, 5, bh);
  }
  g.strokeStyle = c;
  g.lineWidth = 2.5;
  rr(g, w - 78, 27, 44, 22, 6);
  g.stroke();
  g.fillStyle = o.battCol || c;
  g.fillRect(w - 74, 31, 30 * (o.batt ?? 0.7), 14);
  g.fillStyle = c;
  g.fillRect(w - 31, 33, 4, 10);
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
  gr.addColorStop(0, '#16233f');
  gr.addColorStop(0.55, '#3a3f6b');
  gr.addColorStop(1, '#a8627a');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  sb(g, w, true, o);
  T(g, o.clock || '10.24', w / 2, 150, 76, '#fff', 800, 'center');
  T(g, 'Sabtu, 3 Desember', w / 2, 200, 20, 'rgba(255,255,255,0.75)', 600, 'center');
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
/** A chat: the text in the input field lags behind. o.n letters are shown, the caret stands after o.c letters, o.ph animates, o.busy 0..1 spinner. */
function chat(g, w, h, o) {
  g.fillStyle = '#eef1f5';
  g.fillRect(0, 0, w, h);
  sb(g, w, false);
  g.fillStyle = '#fff';
  g.fillRect(0, 60, w, 72);
  T(g, 'Rina', w / 2, 98, 26, '#111', 800, 'center');
  g.fillStyle = '#dcdce2';
  g.fillRect(0, 132, w, 2);
  const bubble = (x, y, bw, txt, mine) => {
    g.fillStyle = mine ? '#2f6fe0' : '#fff';
    rr(g, x, y, bw, 52, 20);
    g.fill();
    T(g, txt, x + 18, y + 27, 21, mine ? '#fff' : '#111', 600);
  };
  bubble(20, 160, 214, 'Halo, apa kabar?', false);
  bubble(w - 20 - 226, 232, 226, 'Aku di rumah aja', true);
  g.fillStyle = '#fff';
  g.fillRect(0, h - 262, w, 262);
  g.fillStyle = '#f1f2f6';
  rr(g, 20, h - 244, w - 40, 56, 28);
  g.fill();
  const txt = 'Sudah makan belum?';
  const n = o.n || 0;
  T(g, txt.slice(0, n), 44, h - 215, 22, '#111', 600);
  const tw = g.measureText(txt.slice(0, Math.min(txt.length, o.c ?? n))).width;
  if (Math.floor((o.ph || 0) * 2) % 2 === 0) {
    g.fillStyle = '#2f6fe0';
    g.fillRect(47 + tw, h - 231, 2.5, 32);
  }
  if (o.busy > 0) spinner(g, w - 52, h - 216, 11, o.ph || 0, '#2f6fe0');
  const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  rows.forEach((r, ri) => {
    for (let c = 0; c < r.length; c++) {
      const x = 14 + c * 30 + ri * 15;
      const y = h - 176 + ri * 46;
      g.fillStyle = '#e3e5ec';
      rr(g, x, y, 26, 38, 7);
      g.fill();
      T(g, r[c], x + 13, y + 20, 19, '#222', 600, 'center');
    }
  });
  g.fillStyle = '#e3e5ec';
  rr(g, 90, h - 38, 180, 34, 7);
  g.fill();
}
/** An app that takes a long time to open. o.app colour index, o.ph spinner. */
function launch(g, w, h, o) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  g.fillStyle = APPS[(o.app ?? 0) % 8];
  rr(g, w / 2 - 62, 250, 124, 124, 30);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)';
  rr(g, w / 2 - 26, 288, 52, 48, 12);
  g.fill();
  spinner(g, w / 2, 470, 26, o.ph || 0, '#ffffff');
  T(g, 'Memuat…', w / 2, 540, 24, 'rgba(255,255,255,0.75)', 600, 'center');
}
/** The app switcher: the middle card is still loading. */
function appSwitch(g, w, h, o) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, 'Aplikasi terbaru', w / 2, 110, 24, 'rgba(255,255,255,0.8)', 700, 'center');
  for (let i = 0; i < 3; i++) {
    const x = 30 + i * 104;
    const y = 170 + (i === 1 ? 0 : 30);
    g.fillStyle = 'rgba(255,255,255,0.1)';
    rr(g, x - 6, y - 6, 104, 420, 18);
    g.fill();
    g.fillStyle = APPS[(i + 2) % 8];
    rr(g, x, y, 92, 408, 14);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)';
    for (let k = 0; k < 5; k++) {
      rr(g, x + 12, y + 60 + k * 56, 68 - (k % 2) * 18, 14, 7);
      g.fill();
    }
  }
  spinner(g, 30 + 104 + 46, 320, 20, o.ph || 0, '#ffffff');
  T(g, 'Memuat…', w / 2, 650, 22, 'rgba(255,255,255,0.7)', 600, 'center');
}
const STORE = [
  ['Media sosial', 38, 4.2],
  ['Browser', 21, 3.1],
  ['Video', 19, 1.8],
  ['Unduhan', 12, 0.6],
  ['Foto', 9, 0.2],
  ['Lainnya', 24, 1.4],
];
/** The storage page. o.used / o.total GB, o.cacheK 0..1 strikes the cache sizes out, o.del 0..1 removes the video and download rows. */
function storage(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false);
  T(g, 'Penyimpanan', 28, 104, 32, '#111', 800);
  g.fillStyle = '#fbfbfd';
  rr(g, 20, 146, w - 40, 150, 22);
  g.fill();
  const used = o.used ?? 123;
  const total = o.total ?? 128;
  const col = used / total > 0.9 ? '#d8432f' : used / total > 0.8 ? '#c98a2b' : '#2a9d5c';
  T(g, used + ' GB', 44, 190, 46, col, 800);
  T(g, 'dari ' + total + ' GB', 44 + g.measureText(used + ' GB').width + 12, 198, 20, '#666', 600);
  g.fillStyle = '#dcdce2';
  rr(g, 44, 226, w - 88, 16, 8);
  g.fill();
  g.fillStyle = col;
  rr(g, 44, 226, ((w - 88) * used) / total, 16, 8);
  g.fill();
  T(g, 'Kosong ' + (total - used) + ' GB', 44, 268, 20, col, 700);
  const del = o.del || 0;
  const ck = o.cacheK || 0;
  STORE.forEach(([name, size, cache], i) => {
    const y = 322 + i * 72;
    g.fillStyle = '#fbfbfd';
    rr(g, 20, y, w - 40, 60, 16);
    g.fill();
    g.fillStyle = APPS[i];
    rr(g, 36, y + 12, 36, 36, 10);
    g.fill();
    g.save();
    g.globalAlpha *= 1 - (i === 2 || i === 3 ? del : 0);
    T(g, name, 88, y + 21, 20, '#111', 700);
    T(g, size + ' GB', w - 40, y + 21, 20, '#111', 700, 'right');
    const ct = 'Cache ' + cache.toFixed(1).replace('.', ',') + ' GB';
    T(g, ct, 88, y + 44, 16, ck > 0 ? '#b0b0b8' : '#d8432f', 600);
    if (ck > 0) {
      g.globalAlpha *= ck;
      g.fillStyle = '#8a8f99';
      g.fillRect(86, y + 43, g.measureText(ct).width + 4, 2);
    }
    g.restore();
  });
}
/** The system update. o.p 0..100. */
function update(g, w, h, o) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, 'Pembaruan sistem', w / 2, 130, 26, '#fff', 800, 'center');
  const p = o.p || 0;
  g.strokeStyle = 'rgba(255,255,255,0.14)';
  g.lineWidth = 16;
  g.beginPath();
  g.arc(w / 2, 320, 96, 0, TAU);
  g.stroke();
  g.strokeStyle = p >= 100 ? '#5fd08a' : '#7cc6fe';
  g.lineCap = 'round';
  g.beginPath();
  g.arc(w / 2, 320, 96, -Math.PI / 2, -Math.PI / 2 + (TAU * p) / 100);
  g.stroke();
  T(g, Math.round(p) + '%', w / 2, 322, 54, '#fff', 800, 'center');
  T(g, p < 100 ? (p < 40 ? 'Mengunduh…' : 'Memasang…') : 'Selesai', w / 2, 470, 24, p >= 100 ? '#5fd08a' : 'rgba(255,255,255,0.8)', 700, 'center');
  T(g, 'Versi 14  →  15', w / 2, 520, 20, 'rgba(255,255,255,0.55)', 600, 'center');
}
const APPN = ['Media sosial', 'Browser', 'Video', 'Musik', 'Game', 'Belanja'];
/** The app list: the first o.n rows are up to date, the others are old. */
function apps(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false);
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
/** The power menu over the home screen. */
function power(g, w, h) {
  home(g, w, h);
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff';
  rr(g, 20, h - 330, w - 40, 290, 30);
  g.fill();
  g.strokeStyle = '#d8432f';
  g.lineWidth = 9;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(w / 2, h - 230, 40, -Math.PI * 0.3, Math.PI * 1.3);
  g.stroke();
  g.beginPath();
  g.moveTo(w / 2, h - 282);
  g.lineTo(w / 2, h - 236);
  g.stroke();
  T(g, 'Matikan', w / 2, h - 150, 30, '#111', 800, 'center');
  T(g, 'Geser untuk matikan', w / 2, h - 108, 18, '#777', 600, 'center');
}
/** The start-up screen. o.ph animates the dots. */
function boot(g, w, h, o) {
  g.fillStyle = '#05070a';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#7cc6fe';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(w / 2, 330, 64, 0, TAU);
  g.stroke();
  g.fillStyle = '#7cc6fe';
  g.beginPath();
  g.arc(w / 2, 330, 22, 0, TAU);
  g.fill();
  T(g, 'Memulai…', w / 2, 460, 24, 'rgba(255,255,255,0.8)', 600, 'center');
  for (let i = 0; i < 3; i++) {
    const on = ((o.ph || 0) * 3 + i * 0.33) % 1 < 0.33;
    g.fillStyle = `rgba(255,255,255,${on ? 0.9 : 0.25})`;
    g.beginPath();
    g.arc(w / 2 + (i - 1) * 26, 510, 6, 0, TAU);
    g.fill();
  }
}
/** The phone is too hot. o.v degrees. */
function hot(g, w, h, o) {
  const v = o.v ?? 41;
  g.fillStyle = '#1a0d0a';
  g.fillRect(0, 0, w, h);
  sb(g, w, true, { batt: o.batt ?? 0.7 });
  const cx = w / 2;
  const top = 150;
  const bot = 470;
  const k = clamp01((v - 30) / 15);
  g.fillStyle = 'rgba(255,255,255,0.14)';
  rr(g, cx - 22, top, 44, bot - top, 22);
  g.fill();
  g.beginPath();
  g.arc(cx, bot + 20, 46, 0, TAU);
  g.fill();
  g.fillStyle = k > 0.66 ? '#ff6b4a' : '#f2b84b';
  rr(g, cx - 12, bot - (bot - top - 30) * k, 24, (bot - top - 30) * k + 10, 12);
  g.fill();
  g.beginPath();
  g.arc(cx, bot + 20, 34, 0, TAU);
  g.fill();
  T(g, Math.round(v) + '°C', w / 2, 610, 64, '#ff8a5c', 800, 'center');
  T(g, 'Kinerja diturunkan', w / 2, 668, 22, 'rgba(255,255,255,0.75)', 600, 'center');
}
/** Pop-up ads over the home screen. o.n 0..3; o.a = [alpha of each pop-up] makes them pop in instead of appearing at once. */
function ads(g, w, h, o) {
  home(g, w, h);
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.fillRect(0, 0, w, h);
  const cols = ['#ffcf5c', '#ff8a6e', '#8fd3ff'];
  const txt = ['PROMO!', 'KLIK SEKARANG', 'MENANG!'];
  for (let i = 0; i < (o.n || 0); i++) {
    const a = o.a ? o.a[i] ?? 1 : 1;
    if (a <= 0) continue;
    const x = 28 + i * 22;
    const y = 190 + i * 150;
    const ww = w - 56 - i * 22;
    const hh = 210;
    g.save();
    g.globalAlpha *= a;
    g.translate(x + ww / 2, y + hh / 2);
    g.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a);
    g.translate(-(x + ww / 2), -(y + hh / 2));
    g.fillStyle = '#fff';
    rr(g, x, y, ww, hh, 18);
    g.fill();
    g.fillStyle = cols[i];
    rr(g, x + 12, y + 12, ww - 24, hh - 70, 12);
    g.fill();
    T(g, txt[i], x + ww / 2, y + (hh - 58) / 2 + 12, 28, '#1b1d22', 800, 'center');
    T(g, 'IKLAN', x + 20, y + hh - 28, 16, '#888', 700);
    g.fillStyle = '#bbb';
    g.beginPath();
    g.arc(x + ww - 30, y + hh - 28, 13, 0, TAU);
    g.fill();
    T(g, '×', x + ww - 30, y + hh - 27, 20, '#fff', 800, 'center');
    g.restore();
  }
}
/** The display settings: animation scale o.v (1, 0.5, 0), o.bg limits the background apps, o.ph animates. */
function anim(g, w, h, o) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false);
  T(g, 'Tampilan', 28, 104, 32, '#111', 800);
  g.fillStyle = '#fbfbfd';
  rr(g, 20, 146, w - 40, 300, 22);
  g.fill();
  T(g, 'Skala animasi', 44, 186, 22, '#111', 700);
  const v = o.v ?? 1;
  [
    ['1×', 1],
    ['0,5×', 0.5],
    ['0×', 0],
  ].forEach(([lab, val], i) => {
    const y = 236 + i * 62;
    const on = Math.abs(v - val) < 0.01;
    g.strokeStyle = on ? '#2f6fe0' : '#b9bcc6';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(60, y, 14, 0, TAU);
    g.stroke();
    if (on) {
      g.fillStyle = '#2f6fe0';
      g.beginPath();
      g.arc(60, y, 7, 0, TAU);
      g.fill();
    }
    T(g, lab, 92, y + 1, 24, '#111', on ? 800 : 600);
  });
  // preview: the square takes shorter to cross as the scale goes down
  const ph = o.ph || 0;
  const u = v === 0 ? Math.floor(ph * 2) % 2 : 0.5 + 0.5 * Math.sin(ph * TAU * (v === 0.5 ? 1.1 : 0.5));
  g.fillStyle = '#e6e8ee';
  rr(g, 196, 214, 124, 184, 16);
  g.fill();
  g.fillStyle = '#2f6fe0';
  rr(g, 214 + 56 * u, 372, 32, 32, 8);
  g.fill();
  g.fillStyle = '#8a8f99';
  g.fillRect(214, 384, 88, 3);
  g.fillStyle = '#fbfbfd';
  rr(g, 20, 466, w - 40, 120, 22);
  g.fill();
  T(g, 'Aplikasi latar belakang', 44, 506, 21, '#111', 700);
  T(g, o.bg ? 'Dibatasi' : 'Bebas berjalan', 44, 540, 17, o.bg ? '#2a9d5c' : '#d8432f', 600);
  g.fillStyle = o.bg ? '#2a9d5c' : '#c4c6ce';
  rr(g, w - 110, 504, 70, 38, 19);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(w - 110 + (o.bg ? 51 : 19), 523, 14, 0, TAU);
  g.fill();
}
/** The factory reset. o.p 0..100. */
function reset(g, w, h, o) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, 'Reset ke setelan pabrik', w / 2, 150, 24, '#fff', 800, 'center');
  g.strokeStyle = '#f2b84b';
  g.lineWidth = 8;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(w / 2, 230);
  g.lineTo(w / 2 + 86, 380);
  g.lineTo(w / 2 - 86, 380);
  g.closePath();
  g.stroke();
  g.fillStyle = '#f2b84b';
  g.fillRect(w / 2 - 4, 280, 8, 52);
  g.beginPath();
  g.arc(w / 2, 352, 6, 0, TAU);
  g.fill();
  const p = o.p || 0;
  T(g, p > 0 ? 'Menghapus data…' : 'Semua data akan dihapus', w / 2, 450, 22, p > 0 ? '#fff' : 'rgba(255,255,255,0.75)', 700, 'center');
  g.fillStyle = 'rgba(255,255,255,0.15)';
  rr(g, 50, 500, w - 100, 14, 7);
  g.fill();
  g.fillStyle = p >= 100 ? '#5fd08a' : '#f2b84b';
  rr(g, 50, 500, Math.max(14, ((w - 100) * p) / 100), 14, 7);
  g.fill();
  T(g, Math.round(p) + '%', w / 2, 560, 34, '#fff', 800, 'center');
  for (let i = 0; i < 20; i++) {
    const gone = (i + 1) / 20 <= p / 100;
    g.fillStyle = gone ? 'rgba(255,255,255,0.08)' : APPS[i % 8];
    rr(g, w / 2 - 52 + (i % 4) * 27, 620 + Math.floor(i / 4) * 26, 22, 20, 5);
    g.fill();
  }
}
function hello(g, w, h) {
  g.fillStyle = '#eef1f5';
  g.fillRect(0, 0, w, h);
  sb(g, w, false);
  g.strokeStyle = '#2f6fe0';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(w / 2, 280, 80, 0, TAU);
  g.stroke();
  g.beginPath();
  g.ellipse(w / 2, 280, 36, 80, 0, 0, TAU);
  g.stroke();
  g.beginPath();
  g.moveTo(w / 2 - 80, 280);
  g.lineTo(w / 2 + 80, 280);
  g.stroke();
  T(g, 'Halo', w / 2, 430, 60, '#111', 800, 'center');
  T(g, 'HP siap digunakan', w / 2, 488, 22, '#2a9d5c', 700, 'center');
  g.fillStyle = '#2f6fe0';
  rr(g, 60, 560, w - 120, 64, 32);
  g.fill();
  T(g, 'Mulai', w / 2, 593, 26, '#fff', 800, 'center');
}
function bye(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#16233f');
  gr.addColorStop(1, '#a8627a');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, 'Sampai', w / 2, 300, 64, '#fff', 800, 'center');
  T(g, 'jumpa!', w / 2, 376, 64, '#ffd166', 800, 'center');
  g.strokeStyle = 'rgba(255,255,255,0.6)';
  g.lineWidth = 4;
  rr(g, w / 2 - 46, 470, 92, 150, 16);
  g.stroke();
  g.fillStyle = '#5fd08a';
  g.beginPath();
  g.arc(w / 2, 546, 22, 0, TAU);
  g.fill();
  T(g, 'JavaScript-28', w / 2, 690, 22, 'rgba(255,255,255,0.7)', 700, 'center');
}

/**
 * Screen of a phone (360 x 776). o.mode: home, chat (o.n, o.ph, o.busy), launch (o.app, o.ph),
 * switch (o.ph), storage (o.used, o.total, o.cacheK, o.del), update (o.p), apps (o.n), power, off,
 * boot (o.ph), hot (o.v), ads (o.n), anim (o.v, o.bg, o.ph), reset (o.p), hello, bye.
 * o.gain darkens the whole screen.
 */
export function drawUI(g, w, h, o = {}) {
  if (o.off) {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
    return;
  }
  const mode = o.mode || 'home';
  if (mode === 'home') home(g, w, h, o);
  else if (mode === 'chat') chat(g, w, h, o);
  else if (mode === 'launch') launch(g, w, h, o);
  else if (mode === 'switch') appSwitch(g, w, h, o);
  else if (mode === 'storage') storage(g, w, h, o);
  else if (mode === 'update') update(g, w, h, o);
  else if (mode === 'apps') apps(g, w, h, o);
  else if (mode === 'power') power(g, w, h);
  else if (mode === 'off') {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
  } else if (mode === 'boot') boot(g, w, h, o);
  else if (mode === 'hot') hot(g, w, h, o);
  else if (mode === 'ads') ads(g, w, h, o);
  else if (mode === 'anim') anim(g, w, h, o);
  else if (mode === 'reset') reset(g, w, h, o);
  else if (mode === 'hello') hello(g, w, h);
  else if (mode === 'bye') bye(g, w, h);
  if (o.gain !== undefined && o.gain < 1) {
    g.fillStyle = `rgba(0,0,0,${1 - o.gain})`;
    g.fillRect(0, 0, w, h);
  }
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

  // ---- desk, window wall and props: one of each per zone
  const fm = mipsOf(deskCanvas(), FLOOR.px);
  const floors = {};
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x + FLOOR.x0, x + FLOOR.x1, FLOOR.z0, FLOOR.z1, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 2, r0: 9.5, r1: 11.5, color: [1.0, 0.98, 0.95], alpha: 1, reflect: 0.1, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const stand = buildStand();
    const phone = seatPhone(buildPhone());
    const mug = buildMug();
    mug.position.set(-1.3, 0, -1.3);
    mug.rotation.y = Math.PI;
    const laptop = buildLaptop();
    laptop.position.set(...POS.laptop);
    laptop.rotation.y = 0.45;
    laptop.scale.setScalar(0.85);
    const cactus = buildCactus();
    cactus.position.set(2.5, 0, -4.3);
    const books = buildBooks();
    books.position.set(1.5, 0, -4.9);
    const cloud = buildCloud();
    cloud.scale.setScalar(0.85);
    const gauge = buildGauge();
    const rackA = buildRack(4, { rise: 0.7 });
    const rackB = buildRack2();
    rackB.rotation.y = 0.3;
    rackB.scale.setScalar(0.7);
    const cache = buildCache();
    const bug = buildBug();
    const oldPhone = buildOldPhone();
    const toolbox = buildToolbox();
    const board = buildBoard();
    const cards = [0, 1, 2, 3].map((i) => buildCard(i));
    phone.add(bug);
    Z[name].add(buildWall(), stand, phone, mug, laptop, cactus, books, cloud, gauge, rackA, rackB, cache, oldPhone, toolbox, board, ...cards);
    P[name] = { stand, phone, mug, laptop, cactus, books, cloud, gauge, rackA, rackB, cache, bug, oldPhone, toolbox, board, cards };
  }

  // ---- lighting: a warm key from the upper left, a cool fill, a rim from the window
  const r3d = K.r3d;
  const BASE = { key: [0.95, 0.9, 0.82], fill: [0.2, 0.26, 0.36], rim: [0.45, 0.6, 0.95], sky: [0.13, 0.15, 0.2], gnd: [0.05, 0.045, 0.04] };
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [1.0, 0.95, 0.86] },
    { n: [1, 0, 0], c: [x - 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.1, 0.95, 0.78] },
    { n: [-1, 0, 0], c: [x + 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.6, 0.75, 1.05] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 1, 0], ha: 30, hb: 20, col: [0.16, 0.18, 0.22] },
  ];
  let cur = '';
  let dimK = 0;
  const apply = () => {
    const k = 1 - dimK * 0.7;
    const tint = (c) => c.map((v) => v * k);
    r3d.lights({ key: { dir: [-0.32, 0.84, 0.44], col: tint(BASE.key) }, fill: { dir: [0.7, 0.3, 0.64], col: tint(BASE.fill) }, rim: { dir: [0.1, 0.35, -0.93], col: tint(BASE.rim) }, sky: tint(BASE.sky), gnd: tint(BASE.gnd) });
    r3d.softboxes = boxes(ZONES[cur] || 0).map((b) => ({ ...b, col: b.col.map((v) => v * k) }));
    r3d.rimK = 0.5;
    const f = floors[cur];
    if (f) f.material.floor.color = tint([1.0, 0.98, 0.95]);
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
    // the mug only keeps the hook company; later chapters need its corner for the pile, the rack or the tools
    P[name].mug.visible = name === 'hook';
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

  const DYN = ['laptop', 'cloud', 'gauge', 'rackA', 'rackB', 'cache', 'bug', 'oldPhone', 'toolbox', 'board'];
  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    dimK = 0;
    for (const p of Object.values(P)) {
      seatPhone(p.phone);
      p.stand.position.set(0, 0, 0);
      for (const k of DYN) p[k].visible = false;
      for (const c of p.cards) c.visible = false;
      for (const k of DYN) if (POS[k]) p[k].position.set(...POS[k]);
      p.bug.position.set(0, 0, DIM.d / 2 + 0.012);
      p.bug.rotation.set(Math.PI / 2, Math.PI / 2, 0);
      p.bug.scale.setScalar(1);
      p.board.rotation.y = -0.25;
      p.board.userData.set(0);
      p.gauge.userData.set(0.5, '#d8432f', 'MEMORI');
      for (const r of [p.rackA, p.rackB])
        for (const t of r.userData.tiles) {
          t.visible = true;
          t.scale.setScalar(1);
          t.userData.led(0);
        }
      for (const c of p.cache.userData.cubes) {
        c.visible = true;
        c.scale.setScalar(1);
        c.position.copy(c.userData.home);
      }
    }
    apply();
  };
  begin();

  /** A photo card leaves a, arcs over to b and shrinks into it (d seconds, from t0). */
  const fly = (card, t, t0, a, b, d = 0.9) => {
    const k = E3(prog(t, t0, t0 + d));
    if (k <= 0 || k >= 1) {
      card.visible = false;
      return;
    }
    card.visible = true;
    card.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(Math.PI * k) * 0.8, a[2] + (b[2] - a[2]) * k);
    card.scale.setScalar(Math.max(0.001, k < 0.15 ? k / 0.15 : k > 0.8 ? (1 - k) / 0.2 : 1));
    card.rotation.set(-0.25, -0.5 + 0.9 * k, 0);
  };

  /** The bug on the screen: it crawls along BUGPATH; k is its size (0 hides it), fix 0..1 rolls it over and away. */
  const bug = (t, k, fix = 0) => {
    const b = P[cur].bug;
    if (!(k > 0.001)) {
      b.visible = false;
      return;
    }
    b.visible = true;
    const u = prog(t, BUGPATH.a, BUGPATH.b);
    b.position.set(-0.36 + 0.72 * u, -0.25 + 0.1 * Math.sin(u * 10) + 0.35 * Math.sin(Math.PI * fix), DIM.d / 2 + 0.012);
    b.rotation.set(Math.PI / 2, Math.PI / 2 + 0.3 * Math.sin(u * 14) + fix * 2.5, fix * Math.PI);
    b.scale.setScalar(k);
  };

  return {
    root, Z, P, DIM, SCREEN_PX, MAT, POS, SEAT,
    ui, begin, zone, fx, cam, pt, fly, bug,
    /** World point (with the zone offset) -> the zone's own frame. */
    local: (p) => [p[0] - (ZONES[cur] || 0), p[1], p[2]],
    /** The props of the current zone. */
    props: () => P[cur],
    set dim(v) { dimK = v; },
    get dim() { return dimK; },
    get zoneName() { return cur; },
  };
}
