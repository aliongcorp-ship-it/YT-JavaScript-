// set.js — the second-hand phone shop counter of "HP Bekas: 7 Hal yang Harus Dicek Sebelum Membeli":
// an oak counter with a felt mat in front of a shelf wall of phone boxes, lit by a warm pendant lamp
// from above. Six zones along x (40 units apart): the hook, the screen test, battery and port, sound and
// camera, IMEI and account, the summary. Units: the phone is 2.52 long. Everything is built here; no
// image files.
import { THREE, box, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { TAU, mk, cv, seeded, planeXZ, mipsOf } from './geo.js';
import { buildCable } from './props.js';
import { SEAT, buildRiser, seatPhone, buildShelves, buildTag, buildBox, buildSim, buildFinger, buildPlant, buildChecklist } from './stage.js';

export const ZONES = { hook: 0, screen: 40, battery: 80, sound: 120, imei: 160, sum: 200 };
export const WALL_Z = -6.6;
/** The phone's IMEI (valid Luhn check digit): the same number on the screen, on the box and on the tray. */
export const IMEI = '358912104736511';
/** The felt mat on the counter. */
export const MAT = { x0: -1.75, x1: 1.75, z0: -1.7, z1: 3.7 };
const FLOOR = { x0: -11, x1: 11, z0: -8, z1: 16, px: 64 };
/** The phone lying on the mat (its centre) and the SIM tray pushed in / pulled out. */
export const FLAT = [0, 0.095, 1.9];
export const TRAY_IN = [-0.5, 0.095, 2.1];
export const TRAY_OUT = [-0.74, 0.095, 2.1];
const FONT = 'Inter';
const APPS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];

// ------------------------------------------------------------------ the counter top
function benchCanvas() {
  const { x0, x1, z0, z1, px } = FLOOR;
  const W = (x1 - x0) * px;
  const H = (z1 - z0) * px;
  const rnd = seeded(23);
  const X = (x) => (x - x0) * px;
  const Z = (z) => (z - z0) * px;
  return cv(W, H, (g) => {
    // oak planks running along x
    const pw = 1.6 * px;
    for (let j = 0; j * pw < H; j++) {
      let x = -rnd() * 6 * px;
      while (x < W) {
        const len = (5 + rnd() * 5) * px;
        g.fillStyle = `hsl(${26 + rnd() * 6},${36 + rnd() * 8}%,${38 + rnd() * 8}%)`;
        g.fillRect(x, j * pw, len, pw);
        for (let i = 0; i < 46; i++) {
          const gy = j * pw + rnd() * pw;
          const gl = (0.6 + rnd() * 3.2) * px;
          g.fillStyle = `rgba(${rnd() > 0.5 ? '255,236,200' : '40,22,8'},${0.03 + rnd() * 0.07})`;
          g.fillRect(x + rnd() * len, gy, gl, 1 + rnd() * 1.6);
        }
        g.fillStyle = 'rgba(30,16,6,0.5)';
        g.fillRect(x + len - 1.5, j * pw, 2, pw);
        x += len;
      }
      g.fillStyle = 'rgba(30,16,6,0.55)';
      g.fillRect(0, j * pw, W, 2);
    }
    // the felt mat
    const mx = X(MAT.x0);
    const mz = Z(MAT.z0);
    const mw = (MAT.x1 - MAT.x0) * px;
    const mh = (MAT.z1 - MAT.z0) * px;
    g.save();
    rr(g, mx, mz, mw, mh, 0.14 * px);
    g.clip();
    g.fillStyle = '#78947f';
    g.fillRect(mx, mz, mw, mh);
    for (let i = 0; i < 60000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.05})`;
      g.fillRect(mx + rnd() * mw, mz + rnd() * mh, 2, 2);
    }
    g.restore();
    g.strokeStyle = 'rgba(235,240,230,0.5)';
    g.lineWidth = 2;
    g.setLineDash([7, 6]);
    rr(g, mx + 0.09 * px, mz + 0.09 * px, mw - 0.18 * px, mh - 0.18 * px, 0.08 * px);
    g.stroke();
    g.setLineDash([]);
    // the pool of the pendant lamp, baked in: the floor shader knows only the key light
    const cx = X(0);
    const cz = Z(0.9);
    const gr = g.createRadialGradient(cx, cz, 2.2 * px, cx, cz, 10.5 * px);
    gr.addColorStop(0, 'rgba(10,7,4,0)');
    gr.addColorStop(1, 'rgba(10,7,4,0.62)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
  });
}

// ------------------------------------------------------------------ the touch test
const TC = { cols: 6, rows: 13 };
const cellXY = (i, j) => [-0.475 + (i + 0.5) * (0.95 / TC.cols), 0.818 - (j + 0.5) * (1.858 / TC.rows)];
/** The way the finger travels over the screen: rows 1..11 in a serpentine, then the four corners. */
export const TOUCH = (() => {
  const cells = [];
  for (let j = 1; j <= 11; j++) for (let k = 0; k < TC.cols; k++) cells.push([j % 2 ? k : TC.cols - 1 - k, j]);
  cells.push([5, 12], [0, 12], [0, 0], [5, 0]);
  return { ...TC, cells, xy: cells.map(([i, j]) => cellXY(i, j)) };
})();
/** Finger position (phone frame) and number of touched cells at t, for arrival times `times`. */
export function touchAt(times, t) {
  const n = TOUCH.xy.length;
  let k = 0;
  while (k < n && times[k] <= t) k++;
  if (k <= 0) return [...TOUCH.xy[0], 0];
  if (k >= n) return [...TOUCH.xy[n - 1], n];
  const a = TOUCH.xy[k - 1];
  const b = TOUCH.xy[k];
  const u = (t - times[k - 1]) / (times[k] - times[k - 1]);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, k];
}
/** Where the defects of the white test screen sit (phone frame). */
export const DEFECT = { dead: [-0.274, 0.738], line: [0.296, 0.2], yellow: [-0.16, -0.443], ghost: [0.1, -1.02] };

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
function home(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#123a4a');
  gr.addColorStop(0.55, '#1d5a63');
  gr.addColorStop(1, '#0f2b3d');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  const bl = g.createRadialGradient(w * 0.8, h * 0.28, 0, w * 0.8, h * 0.28, w * 0.7);
  bl.addColorStop(0, 'rgba(120,220,200,0.28)');
  bl.addColorStop(1, 'rgba(120,220,200,0)');
  g.fillStyle = bl;
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, '10.24', w / 2, 150, 76, '#fff', 800, 'center');
  T(g, 'Sabtu, 3 Desember', w / 2, 200, 20, 'rgba(255,255,255,0.75)', 600, 'center');
  for (let i = 0; i < 8; i++) {
    const x = 44 + (i % 4) * 76;
    const y = 300 + Math.floor(i / 4) * 96;
    g.fillStyle = 'rgba(255,255,255,0.16)';
    rr(g, x - 6, y - 6, 60, 60, 16);
    g.fill();
    g.fillStyle = APPS[i];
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
/** The white test screen; d = { dead, line, yellow, ghost } 0..1. */
function whiteScreen(g, w, h, d = {}) {
  g.fillStyle = '#dcdcd8';
  g.fillRect(0, 0, w, h);
  if (d.yellow > 0) {
    const gr = g.createRadialGradient(w * 0.36, h * 0.68, 0, w * 0.36, h * 0.68, w * 0.44);
    gr.addColorStop(0, `rgba(204,146,22,${0.78 * d.yellow})`);
    gr.addColorStop(0.55, `rgba(204,146,22,${0.3 * d.yellow})`);
    gr.addColorStop(1, 'rgba(204,146,22,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  }
  if (d.ghost > 0) {
    g.fillStyle = `rgba(0,0,0,${0.14 * d.ghost})`;
    rr(g, 40, h - 92, w - 80, 50, 25);
    g.fill();
    g.fillRect(0, 0, w, 58);
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.arc(w / 2 + (i - 1) * 84, h - 67, 13, 0, TAU);
      g.fill();
    }
  }
  if (d.line > 0) {
    g.fillStyle = `rgba(8,140,58,${d.line})`;
    g.fillRect(w * 0.76, 0, 4, h);
  }
  if (d.dead > 0) {
    g.fillStyle = `rgba(8,8,10,${d.dead})`;
    for (const [x, y] of [
      [0.26, 0.2],
      [0.31, 0.235],
      [0.62, 0.44],
    ]) {
      g.beginPath();
      g.arc(w * x, h * y, 4.5, 0, TAU);
      g.fill();
    }
  }
}
/** A grey test screen: the burn-in of a navigation bar, a status bar and a keyboard shows clearly. */
function greyScreen(g, w, h, k = 1) {
  g.fillStyle = '#8b8b90';
  g.fillRect(0, 0, w, h);
  g.fillStyle = `rgba(0,0,0,${0.3 * k})`;
  rr(g, 40, h - 92, w - 80, 50, 25);
  g.fill();
  g.fillRect(0, 0, w, 58);
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(w / 2 + (i - 1) * 84, h - 67, 13, 0, TAU);
    g.fill();
  }
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) rr(g, 16 + c * 33.5 + (r % 2) * 8, 430 + r * 48, 28, 36, 6), g.fill();
}
function touchScreen(g, w, h, n) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, 'UJI SENTUHAN', w / 2, 96, 22, 'rgba(255,255,255,0.7)', 700, 'center');
  const { cols, rows, cells } = TOUCH;
  const cw = 300 / cols;
  const chh = 586 / rows;
  const lit = new Set(cells.slice(0, n).map(([i, j]) => j * cols + i));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const edge = j === 0 || j === rows - 1;
      if (edge && i > 0 && i < cols - 1) continue; // only the four corners live in the outer rows
      g.fillStyle = lit.has(j * cols + i) ? '#7cc6fe' : 'rgba(255,255,255,0.13)';
      g.beginPath();
      g.arc(30 + (i + 0.5) * cw, 130 + (j + 0.5) * chh, Math.min(cw, chh) * (edge ? 0.36 : 0.3), 0, TAU);
      g.fill();
    }
}
function batteryPage(g, w, h, v) {
  g.fillStyle = '#ececef';
  g.fillRect(0, 0, w, h);
  sb(g, w, false, { batt: v / 100 });
  T(g, 'Baterai', 28, 104, 34, '#111', 800);
  g.fillStyle = '#fbfbfd';
  rr(g, 20, 150, w - 40, 250, 22);
  g.fill();
  T(g, 'Kondisi Baterai', 44, 190, 22, '#111', 700);
  const col = v < 80 ? '#d8432f' : '#2a9d5c';
  T(g, v + '%', 44, 268, 84, col, 800);
  T(g, v < 80 ? 'Perlu diganti' : 'Normal', 44, 330, 22, col, 700);
  g.fillStyle = '#dcdce2';
  rr(g, 44, 356, w - 88, 14, 7);
  g.fill();
  g.fillStyle = col;
  rr(g, 44, 356, ((w - 88) * v) / 100, 14, 7);
  g.fill();
  g.fillStyle = 'rgba(0,0,0,0.4)';
  g.fillRect(44 + (w - 88) * 0.8 - 1, 350, 2, 26);
  for (let i = 0; i < 3; i++) {
    g.fillStyle = '#fbfbfd';
    rr(g, 20, 430 + i * 74, w - 40, 60, 16);
    g.fill();
    g.fillStyle = '#c4c4cc';
    rr(g, 44, 452 + i * 74, 150 - i * 24, 12, 6);
    g.fill();
  }
}
function chargeScreen(g, w, h, v, on) {
  g.fillStyle = '#0b0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true, { batt: v / 100 });
  T(g, 'Mengisi daya', w / 2, 150, 24, 'rgba(255,255,255,0.7)', 600, 'center');
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = 8;
  rr(g, w / 2 - 70, 230, 140, 260, 26);
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.85)';
  rr(g, w / 2 - 26, 212, 52, 20, 6);
  g.fill();
  const fh = (236 * v) / 100;
  g.fillStyle = on ? '#5fd08a' : '#e0a04b';
  rr(g, w / 2 - 58, 478 - fh, 116, fh, 16);
  g.fill();
  if (on) {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(w / 2 + 12, 300);
    g.lineTo(w / 2 - 26, 372);
    g.lineTo(w / 2 - 2, 372);
    g.lineTo(w / 2 - 14, 440);
    g.lineTo(w / 2 + 26, 362);
    g.lineTo(w / 2 + 2, 362);
    g.closePath();
    g.fill();
  }
  T(g, v + '%', w / 2, 580, 92, '#fff', 800, 'center');
  T(g, on ? 'Daya naik normal' : 'Pengisian terputus', w / 2, 650, 22, on ? '#5fd08a' : '#e0a04b', 700, 'center');
}
function hotScreen(g, w, h, v) {
  g.fillStyle = '#160c08';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  const cx = w / 2;
  const top = 150;
  const bot = 470;
  g.fillStyle = 'rgba(255,255,255,0.14)';
  rr(g, cx - 22, top, 44, bot - top, 22);
  g.fill();
  g.beginPath();
  g.arc(cx, bot + 20, 46, 0, TAU);
  g.fill();
  const k = v / 9;
  const col = k > 0.66 ? '#ff6b4a' : '#f2b84b';
  const fy = bot - (bot - top - 30) * k;
  g.fillStyle = col;
  rr(g, cx - 12, fy, 24, bot - fy + 10, 12);
  g.fill();
  g.beginPath();
  g.arc(cx, bot + 20, 34, 0, TAU);
  g.fill();
  T(g, 'Suhu tinggi', w / 2, 610, 40, '#ff8a5c', 800, 'center');
  T(g, 'HP terasa panas saat dicas', w / 2, 660, 20, 'rgba(255,255,255,0.7)', 600, 'center');
}
function musicScreen(g, w, h, lvl, crack) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3a1d5c');
  gr.addColorStop(1, '#120a22');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  g.fillStyle = 'rgba(255,255,255,0.1)';
  rr(g, 60, 120, 240, 240, 28);
  g.fill();
  g.fillStyle = '#ffb86b';
  g.beginPath();
  g.arc(180, 240, 70, 0, TAU);
  g.fill();
  g.fillStyle = '#3a1d5c';
  g.beginPath();
  g.arc(180, 240, 22, 0, TAU);
  g.fill();
  T(g, 'Lagu Favorit', w / 2, 410, 28, '#fff', 800, 'center');
  T(g, 'Volume penuh', w / 2, 446, 20, 'rgba(255,255,255,0.65)', 600, 'center');
  const hs = [0.4, 0.8, 0.55, 1, 0.7, 0.9, 0.45, 0.75, 0.6, 0.95, 0.5, 0.85];
  for (let i = 0; i < 12; i++) {
    const bh = 20 + 110 * hs[i] * (0.45 + (0.55 * ((lvl + i * 3) % 5)) / 4);
    g.fillStyle = crack ? '#ff6b57' : '#ffd166';
    rr(g, 54 + i * 21.5, 640 - bh, 14, bh, 7);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.2)';
  rr(g, 40, 680, w - 80, 6, 3);
  g.fill();
  g.fillStyle = '#fff';
  rr(g, 40, 680, (w - 80) * 0.42, 6, 3);
  g.fill();
}
function recScreen(g, w, h, lvl, sec, noisy) {
  g.fillStyle = '#0d0f12';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, 'Rekam Suara', w / 2, 110, 28, '#fff', 800, 'center');
  T(g, '00:' + String(sec).padStart(2, '0'), w / 2, 190, 64, '#fff', 700, 'center');
  for (let i = 0; i < 40; i++) {
    const a = noisy ? ((i * 37 + lvl * 11) % 17) / 17 : 0.15 + 0.5 * Math.abs(Math.sin(i * 0.55 + lvl));
    const bh = 8 + 150 * a;
    g.fillStyle = noisy ? '#ff6b57' : '#7cc6fe';
    rr(g, 26 + i * 7.8, 400 - bh / 2, 4.5, bh, 2);
    g.fill();
  }
  g.fillStyle = '#d8432f';
  g.beginPath();
  g.arc(w / 2, 620, 44, 0, TAU);
  g.fill();
  g.fillStyle = '#fff';
  rr(g, w / 2 - 16, 604, 32, 32, 6);
  g.fill();
}
let PIC = null;
let SMALL = null;
function picture(g, w, h, far) {
  if (far) {
    // the shelf wall, far away
    g.fillStyle = '#3b4946';
    g.fillRect(0, 0, w, h);
    const cols = ['#a5865f', '#c4bba6', '#7b8187', '#34425a', '#93604c', '#788a75'];
    const rnd = seeded(3);
    for (let s = 0; s < 3; s++) {
      const y = 120 + s * 170;
      g.fillStyle = '#8a6846';
      g.fillRect(0, y + 100, w, 12);
      g.fillStyle = '#ffe2b0';
      g.fillRect(0, y + 104, w, 3);
      let x = 10;
      while (x < w - 20) {
        const bw = 26 + rnd() * 14;
        const bh = 60 + rnd() * 20;
        g.fillStyle = cols[Math.floor(rnd() * 6)];
        g.fillRect(x, y + 100 - bh, bw, bh);
        x += bw + 6 + rnd() * 10;
      }
    }
    return;
  }
  // the plant on the counter, close
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3b4946');
  gr.addColorStop(0.62, '#46544f');
  gr.addColorStop(0.62, '#8a6846');
  gr.addColorStop(1, '#6f5236');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#966852';
  g.beginPath();
  g.moveTo(w / 2 - 70, 520);
  g.lineTo(w / 2 + 70, 520);
  g.lineTo(w / 2 + 52, 400);
  g.lineTo(w / 2 - 52, 400);
  g.closePath();
  g.fill();
  g.fillStyle = '#5b8760';
  for (let i = 0; i < 9; i++) {
    g.save();
    g.translate(w / 2, 400);
    g.rotate((i - 4) * 0.3);
    g.beginPath();
    g.ellipse(0, -70, 20, 74, 0, 0, TAU);
    g.fill();
    g.restore();
  }
}
/** The camera app: o.mix 0..1 (0 = the plant, 1 = the shelf wall), o.focus 0..1 (1 = sharp), o.spot 0..1 (dust in the lens). */
function camScreen(g, w, h, o) {
  const f = o.focus ?? 1;
  const base = g.globalAlpha;
  if (!PIC) {
    PIC = cv(w, h, () => {});
    SMALL = cv(w, h, () => {});
  }
  const pg = PIC.getContext('2d');
  const sg = SMALL.getContext('2d');
  pg.setTransform(1, 0, 0, 1, 0, 0);
  pg.globalAlpha = 1;
  pg.clearRect(0, 0, w, h);
  picture(pg, w, h, false);
  const mix = o.mix ?? 0;
  if (mix > 0) {
    pg.globalAlpha = mix;
    picture(pg, w, h, true);
    pg.globalAlpha = 1;
  }
  if (o.spot > 0) {
    const rnd = seeded(13);
    pg.fillStyle = `rgba(24,24,28,${0.55 * o.spot})`;
    for (let i = 0; i < 46; i++) {
      pg.beginPath();
      pg.arc(rnd() * w, rnd() * h, 2 + rnd() * 5, 0, TAU);
      pg.fill();
    }
    pg.fillStyle = `rgba(230,230,220,${0.16 * o.spot})`;
    pg.fillRect(0, 0, w, h);
  }
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.globalAlpha = base;
  if (f >= 0.999) g.drawImage(PIC, 0, 0);
  else {
    // out of focus: the picture is reduced and stretched back, which smears it
    const q = 0.05 + 0.95 * f * f;
    sg.imageSmoothingEnabled = true;
    sg.imageSmoothingQuality = 'high';
    sg.clearRect(0, 0, w, h);
    sg.drawImage(PIC, 0, 0, w * q, h * q);
    g.drawImage(SMALL, 0, 0, w * q, h * q, 0, 0, w, h);
  }
  g.globalAlpha = base;
  g.fillStyle = 'rgba(0,0,0,0.85)';
  g.fillRect(0, 0, w, 84);
  g.fillRect(0, h - 150, w, 150);
  sb(g, w, true);
  const cx = w / 2;
  const cy = 330;
  const r = 46;
  g.strokeStyle = f >= 0.999 ? '#5fd08a' : '#ffffff';
  g.lineWidth = 4;
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    g.beginPath();
    g.moveTo(cx + sx * r, cy + sy * (r - 18));
    g.lineTo(cx + sx * r, cy + sy * r);
    g.lineTo(cx + sx * (r - 18), cy + sy * r);
    g.stroke();
  }
  g.strokeStyle = '#fff';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(w / 2, h - 74, 40, 0, TAU);
  g.stroke();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(w / 2, h - 74, 30, 0, TAU);
  g.fill();
  T(g, 'FOTO', w / 2, h - 136, 18, '#ffd166', 800, 'center');
}
function volScreen(g, w, h, v) {
  home(g, w, h);
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.18)';
  rr(g, w - 84, 190, 44, 330, 22);
  g.fill();
  const fh = (310 * v) / 10;
  g.fillStyle = '#fff';
  rr(g, w - 78, 514 - fh, 32, fh, 16);
  g.fill();
  T(g, v, w - 62, 562, 26, '#fff', 800, 'center');
  T(g, 'Volume', w / 2 - 30, 420, 32, '#fff', 800, 'center');
}
function fpScreen(g, w, h, scan) {
  g.fillStyle = '#0c1016';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = 5;
  g.lineCap = 'round';
  for (let r = 22; r <= 88; r += 13) {
    g.beginPath();
    g.arc(w / 2, 380, r, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
    g.beginPath();
    g.arc(w / 2, 380 + r * 0.25, r, Math.PI * 0.2, Math.PI * 0.8);
    g.stroke();
  }
  if (scan < 10) {
    g.fillStyle = '#7cc6fe';
    g.fillRect(w / 2 - 110, 300 + 17 * scan, 220, 4);
  }
  T(g, 'Sidik jari', w / 2, 560, 30, '#fff', 800, 'center');
  T(g, scan >= 10 ? 'Terbuka' : 'Memindai', w / 2, 604, 22, scan >= 10 ? '#5fd08a' : 'rgba(255,255,255,0.6)', 600, 'center');
}
function faceScreen(g, w, h, scan) {
  g.fillStyle = '#0c1016';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  const ok = scan >= 10;
  g.strokeStyle = ok ? '#5fd08a' : 'rgba(255,255,255,0.85)';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(w / 2, 380, 92, 0, TAU);
  g.stroke();
  for (const sx of [-1, 1]) {
    g.beginPath();
    g.arc(w / 2 + sx * 34, 362, 10, Math.PI * 1.1, Math.PI * 1.9);
    g.stroke();
  }
  g.beginPath();
  g.arc(w / 2, 396, 34, Math.PI * 0.2, Math.PI * 0.8);
  g.stroke();
  if (!ok) {
    g.strokeStyle = '#7cc6fe';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(w / 2, 380, 112, -Math.PI / 2, -Math.PI / 2 + (TAU * scan) / 10);
    g.stroke();
  }
  T(g, 'Pengenalan wajah', w / 2, 560, 28, '#fff', 800, 'center');
  T(g, ok ? 'Terbuka' : 'Memindai', w / 2, 604, 22, ok ? '#5fd08a' : 'rgba(255,255,255,0.6)', 600, 'center');
}
function dialScreen(g, w, h, n) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, '*#06#'.slice(0, n), w / 2, 150, 60, '#fff', 700, 'center');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  for (let i = 0; i < 12; i++) {
    const x = 66 + (i % 3) * 114;
    const y = 270 + Math.floor(i / 3) * 118;
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.beginPath();
    g.arc(x, y, 46, 0, TAU);
    g.fill();
    T(g, keys[i], x, y + 2, 40, '#fff', 600, 'center');
  }
  g.fillStyle = '#3ecf6a';
  g.beginPath();
  g.arc(w / 2, h - 70, 44, 0, TAU);
  g.fill();
  T(g, 'Telepon', w / 2, h - 150, 20, 'rgba(255,255,255,0.6)', 600, 'center');
}
function imeiScreen(g, w, h) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, 'IMEI', w / 2, 150, 34, '#fff', 800, 'center');
  g.fillStyle = 'rgba(255,255,255,0.08)';
  rr(g, 20, 210, w - 40, 330, 22);
  g.fill();
  T(g, 'IMEI 1', 44, 252, 20, 'rgba(255,255,255,0.6)', 700);
  T(g, IMEI, 44, 304, 30, '#fff', 700);
  g.fillStyle = '#fff';
  for (let i = 0; i < 46; i++) g.fillRect(44 + i * 5.9, 350, [2, 1, 3, 1, 2, 2, 1, 3][(i * 5 + 3) % 8], 70);
  T(g, '15 digit', 44, 462, 22, '#7cc6fe', 700);
  T(g, 'IMEI 2', 44, 512, 20, 'rgba(255,255,255,0.35)', 700);
  g.fillStyle = 'rgba(255,255,255,0.14)';
  rr(g, 120, 500, 180, 22, 6);
  g.fill();
}
/** o.sig 0..4 signal bars, o.call 0 = reading the card, 1 = calling, 2 = connected, o.sec seconds. */
function simScreen(g, w, h, o) {
  g.fillStyle = o.call ? '#0d1a14' : '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true, { sig: o.sig });
  if (!o.call) {
    T(g, 'Kartu SIM', w / 2, 150, 30, '#fff', 800, 'center');
    T(g, o.sig > 0 ? 'Sinyal muncul' : 'Membaca kartu', w / 2, 196, 22, o.sig > 0 ? '#5fd08a' : 'rgba(255,255,255,0.6)', 600, 'center');
    for (let i = 0; i < 4; i++) {
      const bh = 40 + i * 44;
      g.fillStyle = i < o.sig ? '#5fd08a' : 'rgba(255,255,255,0.15)';
      rr(g, w / 2 - 110 + i * 60, 520 - bh, 40, bh, 10);
      g.fill();
    }
    return;
  }
  T(g, o.call > 1 ? 'Tersambung' : 'Memanggil', w / 2, 170, 26, o.call > 1 ? '#5fd08a' : 'rgba(255,255,255,0.7)', 700, 'center');
  T(g, '0812-****-**90', w / 2, 236, 34, '#fff', 800, 'center');
  if (o.call > 1) T(g, '00:0' + o.sec, w / 2, 292, 28, 'rgba(255,255,255,0.8)', 700, 'center');
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.beginPath();
  g.arc(w / 2, 440, 76, 0, TAU);
  g.fill();
  g.fillStyle = '#d8432f';
  g.beginPath();
  g.arc(w / 2, h - 90, 46, 0, TAU);
  g.fill();
  g.fillStyle = '#fff';
  rr(g, w / 2 - 22, h - 98, 44, 16, 8);
  g.fill();
}
function resetScreen(g, w, h, p) {
  g.fillStyle = '#0c0f14';
  g.fillRect(0, 0, w, h);
  sb(g, w, true);
  T(g, 'Reset ke setelan pabrik', w / 2, 170, 25, '#fff', 800, 'center');
  g.strokeStyle = 'rgba(255,255,255,0.7)';
  g.lineWidth = 5;
  rr(g, w / 2 - 70, 240, 140, 280, 24);
  g.stroke();
  const cols = ['#7cc6fe', '#7fd1a8', '#f2b84b', '#b79cf2'];
  for (let i = 0; i < 20; i++) {
    const gone = (i + 1) / 20 <= p / 100;
    g.fillStyle = gone ? 'rgba(255,255,255,0.08)' : cols[i % 4];
    rr(g, w / 2 - 52 + (i % 4) * 27, 268 + Math.floor(i / 4) * 46, 22, 34, 6);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.15)';
  rr(g, 50, 580, w - 100, 12, 6);
  g.fill();
  g.fillStyle = '#fff';
  rr(g, 50, 580, ((w - 100) * p) / 100, 12, 6);
  g.fill();
  T(g, p + '%', w / 2, 630, 30, '#fff', 800, 'center');
}
function helloScreen(g, w, h) {
  g.fillStyle = '#eef1f5';
  g.fillRect(0, 0, w, h);
  sb(g, w, false);
  g.strokeStyle = '#2f6fe0';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(w / 2, 300, 90, 0, TAU);
  g.stroke();
  g.beginPath();
  g.ellipse(w / 2, 300, 40, 90, 0, 0, TAU);
  g.stroke();
  g.beginPath();
  g.moveTo(w / 2 - 90, 300);
  g.lineTo(w / 2 + 90, 300);
  g.stroke();
  T(g, 'Halo', w / 2, 460, 64, '#111', 800, 'center');
  T(g, 'Siap digunakan', w / 2, 520, 24, '#555', 600, 'center');
  g.fillStyle = '#2f6fe0';
  rr(g, 60, 600, w - 120, 64, 32);
  g.fill();
  T(g, 'Mulai', w / 2, 633, 26, '#fff', 800, 'center');
}
function readyScreen(g, w, h) {
  g.fillStyle = '#eef1f5';
  g.fillRect(0, 0, w, h);
  sb(g, w, false);
  g.fillStyle = '#2a9d5c';
  g.beginPath();
  g.arc(w / 2, 300, 90, 0, TAU);
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 16;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(w / 2 - 40, 302);
  g.lineTo(w / 2 - 10, 334);
  g.lineTo(w / 2 + 44, 268);
  g.stroke();
  T(g, 'Siap digunakan', w / 2, 460, 36, '#111', 800, 'center');
  T(g, 'Tanpa akun pemilik lama', w / 2, 510, 22, '#2a9d5c', 700, 'center');
}
function lockScreen(g, w, h) {
  g.fillStyle = '#eef1f5';
  g.fillRect(0, 0, w, h);
  sb(g, w, false);
  g.fillStyle = '#d8432f';
  rr(g, w / 2 - 56, 250, 112, 90, 16);
  g.fill();
  g.strokeStyle = '#d8432f';
  g.lineWidth = 12;
  g.beginPath();
  g.arc(w / 2, 250, 34, Math.PI, 0);
  g.stroke();
  T(g, 'Akun pemilik lama', w / 2, 400, 28, '#111', 800, 'center');
  T(g, 'diperlukan', w / 2, 438, 28, '#111', 800, 'center');
  g.fillStyle = '#fff';
  rr(g, 40, 490, w - 80, 60, 14);
  g.fill();
  g.strokeStyle = '#d8432f';
  g.lineWidth = 3;
  g.stroke();
  T(g, 'n***@gmail.com', 60, 521, 22, '#888', 600);
  T(g, 'Verifikasi diperlukan', w / 2, 600, 20, '#d8432f', 700, 'center');
}
function byeScreen(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#123a4a');
  gr.addColorStop(1, '#0f2b3d');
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
 * Screen of a phone (360 x 776). o.mode: home, reveal (home under the white test screen, o.k 0..1),
 * white (o.dead / o.line / o.yellow / o.ghost 0..1), black, grey (o.k, o.mix), touch (o.n cells), battery (o.v),
 * charge (o.v, o.on), hot (o.v 0..9), music (o.lvl, o.crack), rec (o.lvl, o.sec, o.noisy), cam (o.far,
 * o.focus, o.mix, o.spot), vol (o.v), fp (o.scan 0..10), face (o.scan 0..10), dial (o.n), imei, sim (o.sig,
 * o.call, o.sec), reset (o.p), hello, ready, lock, bye. o.gain darkens the whole screen.
 */
export function drawUI(g, w, h, o = {}) {
  if (o.off) {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
    return;
  }
  const mode = o.mode || 'home';
  if (mode === 'home') home(g, w, h);
  else if (mode === 'reveal') {
    home(g, w, h);
    if (o.k > 0) {
      g.globalAlpha = o.k;
      whiteScreen(g, w, h, { dead: 1, line: 1, yellow: 1, ghost: 1 });
      g.globalAlpha = 1;
    }
  } else if (mode === 'white') whiteScreen(g, w, h, o);
  else if (mode === 'black') {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
  } else if (mode === 'grey') {
    const mix = o.mix ?? 1;
    if (mix < 1) whiteScreen(g, w, h, { dead: 1, line: 1, yellow: 1, ghost: 1 });
    g.globalAlpha = mix;
    greyScreen(g, w, h, o.k ?? 1);
    g.globalAlpha = 1;
  }
  else if (mode === 'touch') touchScreen(g, w, h, o.n || 0);
  else if (mode === 'battery') batteryPage(g, w, h, o.v ?? 100);
  else if (mode === 'charge') chargeScreen(g, w, h, o.v ?? 41, o.on ?? 1);
  else if (mode === 'hot') hotScreen(g, w, h, o.v ?? 0);
  else if (mode === 'music') musicScreen(g, w, h, o.lvl || 0, !!o.crack);
  else if (mode === 'rec') recScreen(g, w, h, o.lvl || 0, o.sec || 0, !!o.noisy);
  else if (mode === 'cam') camScreen(g, w, h, o);
  else if (mode === 'vol') volScreen(g, w, h, o.v ?? 5);
  else if (mode === 'fp') fpScreen(g, w, h, o.scan || 0);
  else if (mode === 'face') faceScreen(g, w, h, o.scan || 0);
  else if (mode === 'dial') dialScreen(g, w, h, o.n || 0);
  else if (mode === 'imei') imeiScreen(g, w, h);
  else if (mode === 'sim') simScreen(g, w, h, o);
  else if (mode === 'reset') resetScreen(g, w, h, o.p || 0);
  else if (mode === 'hello') helloScreen(g, w, h);
  else if (mode === 'ready') readyScreen(g, w, h);
  else if (mode === 'lock') lockScreen(g, w, h);
  else if (mode === 'bye') byeScreen(g, w, h);
  if (o.gain !== undefined && o.gain < 1) {
    g.fillStyle = `rgba(0,0,0,${1 - o.gain})`;
    g.fillRect(0, 0, w, h);
  }
}

// ------------------------------------------------------------------ the set
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const E3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const SEAT_POS = [0, SEAT.y0 + (DIM.h / 2) * Math.cos(SEAT.th), SEAT.z0 - (DIM.h / 2) * Math.sin(SEAT.th)];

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

  // ---- counter, shelf wall and props: one of each per zone
  const fm = mipsOf(benchCanvas(), FLOOR.px);
  const floors = {};
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x + FLOOR.x0, x + FLOOR.x1, FLOOR.z0, FLOOR.z1, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 2, r0: 9.5, r1: 11.5, color: [1.0, 0.98, 0.95], alpha: 1, reflect: 0.16, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const riser = buildRiser();
    const phone = seatPhone(buildPhone());
    const tag = buildTag();
    tag.position.set(1.2, 0, 0.6);
    tag.rotation.y = -0.25;
    const plant = buildPlant();
    plant.position.set(1.45, 0, -3.2);
    const box = buildBox(IMEI);
    box.position.set(-1.5, 0, FLAT[2]);
    const { tray, sim } = buildSim();
    const cable = buildCable({ color: '#8b9099' });
    const finger = buildFinger();
    const clip = buildChecklist();
    clip.position.set(-1.72, 0, -0.5);
    clip.rotation.y = 0.22;
    Z[name].add(buildShelves({ z: WALL_Z }), riser, phone, tag, plant, box, tray, sim, cable, finger, clip);
    P[name] = { riser, phone, tag, plant, box, tray, sim, cable, finger, clip };
  }

  /** The phone between the riser (k = 0) and lying on the mat (k = 1): it lifts off, swings forward and settles. */
  const pose = (ph, k) => {
    k = clamp01(k);
    const f = E3(clamp01((k - 0.15) / 0.85));
    const v = E3(clamp01((k - 0.25) / 0.75));
    const lift = 0.5 * Math.sin(Math.PI * clamp01(k / 0.6));
    ph.rotation.set(-(SEAT.th + (Math.PI / 2 - SEAT.th) * k), 0, 0);
    ph.position.set(0, SEAT_POS[1] + (FLAT[1] - SEAT_POS[1]) * v + lift, SEAT_POS[2] + (FLAT[2] - SEAT_POS[2]) * f);
  };

  // ---- lighting: a warm key from the upper left, a cool fill, a rim from the shelves, a pendant spot from above
  const r3d = K.r3d;
  const BASE = { key: [0.92, 0.86, 0.78], fill: [0.2, 0.24, 0.3], rim: [0.5, 0.58, 0.74], sky: [0.15, 0.15, 0.16], gnd: [0.045, 0.04, 0.035] };
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [1.0, 0.93, 0.82] },
    { n: [1, 0, 0], c: [x - 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.1, 0.9, 0.68] },
    { n: [-1, 0, 0], c: [x + 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.6, 0.8, 1.1] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 1, 0], ha: 30, hb: 20, col: [0.16, 0.18, 0.22] },
  ];
  let cur = '';
  let dimK = 0;
  const apply = () => {
    const k = 1 - dimK * 0.7;
    const tint = (c) => c.map((v) => v * k);
    r3d.lights({ key: { dir: [-0.32, 0.84, 0.44], col: tint(BASE.key) }, fill: { dir: [0.7, 0.3, 0.64], col: tint(BASE.fill) }, rim: { dir: [0.35, 0.4, -0.85], col: tint(BASE.rim) }, sky: tint(BASE.sky), gnd: tint(BASE.gnd) });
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
    apply();
  };
  /** A rig camera written in the zone's own frame (x = 0 at its centre), moved to the current zone. */
  const cam = (c) => {
    const zx = ZONES[cur] || 0;
    return { ...c, pos: [c.pos[0] + zx, c.pos[1], c.pos[2]], target: [c.target[0] + zx, c.target[1], c.target[2]] };
  };
  /** Zone-local world point -> canvas pixel (camera of the last draw3d). */
  const pt = (x, y, z) => K.P(x + (ZONES[cur] || 0), y, z);

  const LAMP = [0, 9.5, 2.6];
  const LDIR = [0, -0.9806, -0.1961];
  /** Render options for draw3d: the pendant lamp as a spot with a faint cone, o.sprites = 3D particles (zone-local points). */
  const fx = (t, o = {}) => {
    apply();
    const zx = ZONES[cur] || 0;
    const k = 1 - dimK * 0.7;
    return {
      sprites: (o.sprites || []).map((s) => ({ ...s, p: [s.p[0] + zx, s.p[1], s.p[2]] })),
      spots: [{ pos: [zx + LAMP[0], LAMP[1], LAMP[2]], dir: LDIR, cos0: Math.cos(0.4), cos1: Math.cos(0.72), col: [2.0 * k, 1.6 * k, 1.1 * k], range: 12 }],
      vol: o.vol === false ? null : { density: 0.1, anisotropy: 0.3, time: t, noise: 0.25, steps: 12, maxDist: 14 },
      sm: { center: [zx, 1, 0], half: 12 },
      fog: null,
    };
  };

  /**
   * Expanding arcs of particles around src (zone-local): sound, signal. o: n fronts, m particles per
   * front, a0 / a1 arc (radians in the XY plane), r0 / r1 radii, speed, k overall alpha, col, size, jag.
   */
  const rings = (src, t, o = {}) => {
    const out = [];
    const k = o.k ?? 1;
    if (k <= 0.01) return out;
    const n = o.n ?? 3;
    const m = o.m ?? 9;
    const a0 = o.a0 ?? 0.25;
    const a1 = o.a1 ?? Math.PI - 0.25;
    const r0 = o.r0 ?? 0.25;
    const r1 = o.r1 ?? 1.3;
    for (let f = 0; f < n; f++) {
      const u = (t * (o.speed ?? 0.55) + f / n) % 1;
      const r = r0 + (r1 - r0) * u;
      const a = k * (1 - u) * (o.a ?? 0.9);
      for (let i = 0; i < m; i++) {
        const ang = a0 + ((a1 - a0) * i) / (m - 1);
        const jr = o.jag ? r + o.jag * Math.sin(i * 12.9898 + f * 78.233 + Math.floor(t * 14) * 3.7) * (0.4 + u) : r;
        out.push({ p: [src[0] + Math.cos(ang) * jr, src[1] + Math.sin(ang) * jr, src[2]], r: o.size ?? 0.07, col: o.col || [1, 0.85, 0.5], a, add: true });
      }
    }
    return out;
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

  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    dimK = 0;
    for (const p of Object.values(P)) {
      p.riser.position.set(0, 0, 0);
      pose(p.phone, 0);
      p.finger.visible = false;
      p.tag.visible = false;
      p.plant.visible = false;
      p.box.visible = false;
      p.tray.visible = false;
      p.sim.visible = false;
      p.cable.visible = false;
      p.clip.visible = false;
      p.clip.userData.set(0);
      p.tray.position.set(...TRAY_IN);
      p.sim.position.set(0, 0, 0);
    }
    apply();
  };
  begin();

  return {
    root, Z, P, DIM, SCREEN_PX, IMEI, MAT, FLAT, TRAY_IN, TRAY_OUT, SEAT,
    ui, begin, zone, fx, cam, pt, pose, rings,
    /** World point (with the zone offset) -> the zone's own frame. */
    local: (p) => [p[0] - (ZONES[cur] || 0), p[1], p[2]],
    /** The props of the current zone. */
    props: () => P[cur],
    set dim(v) { dimK = v; },
    get dim() { return dimK; },
    get zoneName() { return cur; },
  };
}
