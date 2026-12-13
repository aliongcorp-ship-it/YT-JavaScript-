// set.js — the home desk of "WiFi HP Tidak Bisa Connect? 6 Penyebab dan Cara Mengatasinya": an oak desk under
// a panelled wall, a floating shelf with books behind the phone, a desk lamp on the left and the WiFi
// router on the right. Six zones along x (40 units apart): the hook, the causes, the easy steps, the
// heavier steps, the last touches and the summary.
// Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, mat, tex } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { TAU, mk, mkCanvas, cv, seeded, planeXZ, mipsOf } from './geo.js';
import { SEAT, ROUTER, LAMP, TOKEN, drawIcon, buildWall, buildShelf, buildLamp, buildStand, seatPhone, buildRouter, buildMeter, buildCause, buildToken, buildBrick, buildFreq, buildShield, buildSafe, buildPassCard, buildCalendar, buildServiceSign, buildAntenna, buildFinger } from './stage.js';

export const ZONES = { hook: 0, cause: 40, easy: 80, load: 120, final: 160, sum: 200 };
/** The desk top. */
export const TABLE = { x0: -7, x1: 7, z0: -3.6, z1: 5, px: 256 };
/** Where the props stand (zone-local). */
export const POS = {
  router: [1.55, 0, 0.3],
  meter: [-1.02, 0, 0.85],
  brick: [0.9, 0, 0.25],
  devices: [
    [0.95, 0, -0.75],
    [1.6, 0, -1.05],
    [2.3, 0, -0.7],
  ],
  freq5: [1.05, 0, 0.95],
  freq24: [1.8, 0, 0.95],
  shield: [0.95, 0, 0.95],
  safe: [0.95, 0, 1.0],
  pass: [
    [0.45, 0.012, 1.35],
    [0.95, 0.012, 1.5],
    [1.45, 0.012, 1.35],
  ],
  calendar: [0.95, 0, 1.05],
  service: [1.0, 0, 1.0],
  antenna: [0.95, 0, 1.0],
  update: [1.2, 0, 1.0],
};
/** Where cause plaque i (0..5) stands in the row in front of the phone. */
export const causePos = (i) => [(i - 2.5) * 0.52, 0, 1.6 + 0.06 * Math.abs(i - 2.5)];
/** Where the token of the current step stands in chapters 3 to 5. */
export const STEP_POS = [-0.8, 0, 1.55];
/** Where token i (0..5) stands in the row in front of the phone. */
export const tokenPos = (i) => [(i - 2.5) * 0.5, 0, 1.6 + 0.07 * Math.abs(i - 2.5)];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const prog = (t, a, b) => clamp01((t - a) / (b - a));
const E3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const in3 = (x) => x * x * x;
const out3 = (x) => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, k) => a + (b - a) * k;

/** The six causes, in the order of chapter 2. */
export const CAUSES = [
  { icon: 'wifioff', text: 'WIFI MATI' },
  { icon: 'key', text: 'SANDI' },
  { icon: 'signal', text: 'SINYAL' },
  { icon: 'router', text: 'ROUTER' },
  { icon: 'eye', text: '5 GHz' },
  { icon: 'gear', text: 'PENGATURAN' },
];
const DEVICES = [
  { icon: 'laptop', text: 'LAPTOP', w: 0.42, h: 0.44 },
  { icon: 'tv', text: 'TV', w: 0.42, h: 0.44 },
  { icon: 'phone', text: 'HP', w: 0.42, h: 0.44 },
];

// ------------------------------------------------------------------ the desk top
function deskCanvas() {
  const { x0, x1, z0, z1, px } = TABLE;
  const W = (x1 - x0) * px;
  const H = (z1 - z0) * px;
  return cv(W, H, (g) => {
    const rnd = seeded(43);
    g.fillStyle = '#a87b51';
    g.fillRect(0, 0, W, H);
    // boards along x, each with its own tone
    const boards = 6;
    const bh = H / boards;
    for (let b = 0; b < boards; b++) {
      const tone = (rnd() - 0.5) * 0.16;
      g.fillStyle = tone > 0 ? `rgba(255,236,200,${tone})` : `rgba(40,20,5,${-tone})`;
      g.fillRect(0, b * bh, W, bh);
    }
    // the grain: long wavy streaks
    for (let i = 0; i < 5200; i++) {
      const y = rnd() * H;
      const xs = rnd() * W;
      const len = W * (0.04 + rnd() * 0.3);
      const a = (rnd() - 0.5) * 10;
      g.strokeStyle = rnd() > 0.35 ? `rgba(70,38,16,${0.04 + rnd() * 0.1})` : `rgba(255,232,196,${0.03 + rnd() * 0.06})`;
      g.lineWidth = 0.8 + rnd() * 2.2;
      g.beginPath();
      g.moveTo(xs, y);
      g.bezierCurveTo(xs + len * 0.3, y + a, xs + len * 0.6, y - a, xs + len, y + (rnd() - 0.5) * 6);
      g.stroke();
    }
    // a few knots
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      for (let r = 14; r > 2; r -= 3) {
        g.strokeStyle = `rgba(60,32,14,${0.1 + (14 - r) * 0.02})`;
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(x, y, r * 1.8, r, 0, 0, TAU);
        g.stroke();
      }
    }
    // the seams of the boards
    for (let b = 1; b < boards; b++) {
      g.fillStyle = 'rgba(30,16,6,0.55)';
      g.fillRect(0, b * bh - 1.5, W, 3);
      g.fillStyle = 'rgba(255,236,200,0.1)';
      g.fillRect(0, b * bh + 1.5, W, 1.5);
    }
    // the warm pool of the lamp (it stands on the left) and the fall-off to the right
    const X = (x) => (x - x0) * px;
    const Y = (z) => (z - z0) * px;
    const pool = g.createRadialGradient(X(-0.7), Y(0.7), 20, X(-0.7), Y(0.7), px * 4.2);
    pool.addColorStop(0, 'rgba(255,238,204,0.22)');
    pool.addColorStop(0.55, 'rgba(255,232,196,0.07)');
    pool.addColorStop(1, 'rgba(255,232,196,0)');
    g.fillStyle = pool;
    g.fillRect(0, 0, W, H);
    const sh = g.createLinearGradient(0, 0, W, 0);
    sh.addColorStop(0.45, 'rgba(10,12,16,0)');
    sh.addColorStop(1, 'rgba(10,12,16,0.45)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
  });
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
const BLUE = '#4c8dff';
const BG = (g, w, h) => {
  g.fillStyle = INK;
  g.fillRect(0, 0, w, h);
};
function statusBar(g, w, wifi = 1) {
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
  if (wifi > 0.5) drawIcon(g, 'wifi', w - 88, 33, 20, '#ffffff');
}
function toggleUI(g, x, y, on) {
  rr(g, x, y, 50, 28, 14);
  g.fillStyle = on ? GOOD : '#3a3e47';
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(x + (on ? 36 : 14), y + 14, 10, 0, TAU);
  g.fill();
}
function sigBars(g, x, y, level, col = '#ffffff', s = 1) {
  for (let i = 0; i < 4; i++) {
    const h = (5 + i * 4) * s;
    g.fillStyle = i < level ? col : 'rgba(255,255,255,0.18)';
    g.fillRect(x + i * 7 * s, y - h, 5 * s, h);
  }
}
function disc(g, x, y, r, col, icon) {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  drawIcon(g, icon, x, y, r * 1.15, INK);
}
const NETS = [
  { name: 'Rumah-2.4G', lock: true, level: 4 },
  { name: 'Rumah-5G', lock: true, level: 4 },
  { name: 'Kantor', lock: true, level: 3 },
  { name: 'Tamu', lock: false, level: 2 },
  { name: 'Warung Kopi', lock: true, level: 1 },
];
function netRow(g, w, y, n, o = {}) {
  g.save();
  g.globalAlpha = o.alpha ?? 1;
  if (o.ghost) {
    g.setLineDash([8, 6]);
    rr(g, 20, y, w - 40, 54, 14);
    g.strokeStyle = 'rgba(255,255,255,0.4)';
    g.lineWidth = 2;
    g.stroke();
    g.setLineDash([]);
    T(g, n.name, 42, y + 34, 17, 'rgba(255,255,255,0.42)', 700);
    T(g, 'tidak terlihat', w - 40, y + 34, 14, 'rgba(255,255,255,0.42)', 600, 'right');
  } else {
    rr(g, 20, y, w - 40, 54, 14);
    g.fillStyle = o.hi ? '#2c3a55' : CARD;
    g.fill();
    if (o.hi) {
      g.strokeStyle = BLUE;
      g.lineWidth = 2.5;
      g.stroke();
    }
    T(g, n.name, 42, y + 34, 17, '#fff', 700);
    if (o.ok) T(g, 'Terhubung', 42 + g.measureText(n.name).width + 10, y + 34, 13, GOOD, 700);
    if (n.lock) drawIcon(g, 'lock', w - 88, y + 26, 20, MUTE);
    sigBars(g, w - 68, y + 37, n.level, o.ok ? GOOD : '#c9ccd2');
  }
  g.restore();
}
/** "WiFi tidak tersambung". o.calm: the dialog turns amber ("bisa diperiksa"). */
function nonet(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w, 0);
  T(g, 'WiFi', 28, 96, 34, '#fff', 800);
  toggleUI(g, w - 78, 72, 1);
  const calm = (o.calm ?? 0) > 0.5;
  const col = calm ? WARN : BAD;
  rr(g, 24, 132, w - 48, 252, 26);
  g.fillStyle = CARD;
  g.fill();
  disc(g, w / 2, 204, 40, col, calm ? 'gear' : 'wifioff');
  T(g, calm ? 'Bisa diperiksa' : 'Tidak tersambung', w / 2, 288, 26, '#fff', 800, 'center');
  T(g, calm ? 'Pengaturan atau router' : 'WiFi tidak bisa connect', w / 2, 318, 16, MUTE, 600, 'center');
  rr(g, 48, 338, w - 96, 32, 16);
  g.fillStyle = col;
  g.fill();
  T(g, 'Coba lagi', w / 2, 360, 15, calm ? INK : '#fff', 800, 'center');
  NETS.slice(0, 4).forEach((n, i) => netRow(g, w, 410 + i * 62, n, { alpha: 0.45 }));
}
/** The WiFi settings. o: state ('scan' | 'no' | 'ok'), spin, hi (row), ghost5 (the 5 GHz row as a ghost). */
function list(g, w, h, o) {
  BG(g, w, h);
  const st = o.state || 'scan';
  statusBar(g, w, st === 'ok' ? 1 : 0);
  T(g, 'WiFi', 28, 96, 34, '#fff', 800);
  toggleUI(g, w - 78, 72, 1);
  rr(g, 24, 124, w - 48, 92, 22);
  g.fillStyle = CARD;
  g.fill();
  if (st === 'ok') {
    disc(g, 66, 170, 22, GOOD, 'check');
    T(g, 'Terhubung', 102, 166, 20, '#fff', 800);
    T(g, 'Rumah-2.4G', 102, 192, 15, GOOD, 700);
  } else if (st === 'no') {
    disc(g, 66, 170, 22, BAD, 'bang');
    T(g, 'Tidak tersambung', 102, 166, 20, '#fff', 800);
    T(g, 'Jaringan tidak ditemukan', 102, 192, 15, MUTE, 600);
  } else {
    g.strokeStyle = BLUE;
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(66, 170, 16, o.spin ?? 0, (o.spin ?? 0) + 4.2);
    g.stroke();
    T(g, 'Memindai jaringan', 102, 166, 20, '#fff', 800);
    T(g, 'Mencari WiFi di sekitar', 102, 192, 15, MUTE, 600);
  }
  const ghost = (o.ghost5 ?? 0) > 0.5;
  NETS.forEach((n, i) => {
    if (i === 1 && !ghost) return;
    netRow(g, w, 236 + i * 62, n, { ghost: i === 1, hi: (o.hi ?? -1) === i, ok: st === 'ok' && i === 0, alpha: st === 'no' ? 0.45 : 1 });
  });
}
/** The quick settings. o: wifi, plane, vpn (0 | 1), tap (tile index), tapK (0..1). */
function quick(g, w, h, o) {
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#243b55');
  gr.addColorStop(1, '#141a2a');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  statusBar(g, w, o.wifi ? 1 : 0);
  T(g, 'Panel cepat', 28, 96, 22, 'rgba(255,255,255,0.85)', 700);
  const tiles = [
    ['WiFi', o.wifi ? 1 : 0, BLUE, 'wifi'],
    ['Mode pesawat', o.plane ? 1 : 0, '#ff9f43', 'plane'],
    ['VPN', o.vpn ? 1 : 0, '#9b7bff', 'shield'],
    ['Bluetooth', 1, '#3f6fd8', 'wave'],
    ['Senter', 0, '#2a2e37', 'power'],
    ['Hemat data', 0, '#2a2e37', 'signal'],
  ];
  tiles.forEach(([name, on, col, ic], i) => {
    const x = 20 + (i % 2) * 164;
    const y = 120 + Math.floor(i / 2) * 100;
    const tap = o.tap === i ? clamp01(o.tapK ?? 0) : 0;
    rr(g, x, y, 156, 86, 22);
    g.fillStyle = on ? col : '#2a2e37';
    g.fill();
    if (tap > 0.01 && tap < 0.99) {
      g.fillStyle = `rgba(255,255,255,${0.45 * (1 - tap)})`;
      g.fill();
    }
    drawIcon(g, ic, x + 30, y + 28, 28, on ? '#fff' : '#aeb4bd');
    T(g, name, x + 16, y + 70, 14, on ? '#fff' : '#aeb4bd', 700);
  });
  T(g, 'Kecerahan', 28, 446, 15, MUTE, 700);
  rr(g, 28, 460, w - 56, 22, 11);
  g.fillStyle = '#2a2e37';
  g.fill();
  rr(g, 28, 460, (w - 56) * 0.62, 22, 11);
  g.fillStyle = '#e9edf2';
  g.fill();
  [
    ['Pesan', 'Selamat pagi!'],
    ['Kalender', 'Rapat pukul 10.00'],
  ].forEach(([a, b], i) => {
    const y = 520 + i * 84;
    rr(g, 20, y, w - 40, 70, 18);
    g.fillStyle = 'rgba(27,30,37,0.9)';
    g.fill();
    T(g, a, 42, y + 30, 16, '#fff', 700);
    T(g, b, 42, y + 54, 14, MUTE, 600);
  });
}
const PASS = 'rumahkita26';
/** The password page. o: n (characters typed), show, bad (index of a wrong character), err, ok. */
function pass(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w, 0);
  const ok = (o.ok ?? 0) > 0.5;
  const err = (o.err ?? 0) > 0.5;
  const n = Math.max(0, Math.min(PASS.length, Math.round(o.n ?? 0)));
  const show = (o.show ?? 0) > 0.5;
  T(g, 'Rumah-2.4G', w / 2, 92, 24, '#fff', 800, 'center');
  T(g, 'Masukkan kata sandi', w / 2, 120, 15, MUTE, 600, 'center');
  rr(g, 24, 144, w - 48, 62, 16);
  g.fillStyle = CARD;
  g.fill();
  g.strokeStyle = ok ? GOOD : err ? BAD : '#3a3e47';
  g.lineWidth = 2.5;
  g.stroke();
  g.font = '700 19px Inter';
  const xs = [];
  let x = 44;
  for (const ch of PASS) {
    xs.push(x);
    x += g.measureText(ch).width + 2.5;
  }
  for (let i = 0; i < n; i++) {
    const bad = i === o.bad;
    g.fillStyle = bad ? BAD : '#ffffff';
    if (show) {
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      g.fillText(PASS[i], xs[i], 183);
    } else {
      g.beginPath();
      g.arc(xs[i] + 6, 175, 5.5, 0, TAU);
      g.fill();
    }
  }
  drawIcon(g, 'eye', w - 54, 175, 26, show ? BLUE : MUTE);
  if (err) T(g, 'Kata sandi salah', 28, 234, 15, BAD, 700);
  if (ok) T(g, 'Tersambung', 28, 234, 15, GOOD, 700);
  rr(g, 24, 254, w - 48, 54, 27);
  g.fillStyle = ok ? GOOD : BLUE;
  g.fill();
  T(g, ok ? 'Terhubung' : 'Sambungkan', w / 2, 288, 18, ok ? INK : '#fff', 800, 'center');
  // the keyboard
  const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const last = n > 0 ? PASS[n - 1] : '';
  ROWS.forEach((row, r) => {
    const kw = 30;
    const gap = 4;
    const x0 = (w - (row.length * kw + (row.length - 1) * gap)) / 2;
    for (let i = 0; i < row.length; i++) {
      const on = row[i] === last;
      rr(g, x0 + i * (kw + gap), 470 + r * 54, kw, 46, 7);
      g.fillStyle = on ? '#5b6472' : '#2a2e37';
      g.fill();
      T(g, row[i], x0 + i * (kw + gap) + kw / 2, 500 + r * 54, 18, '#fff', 600, 'center');
    }
  });
  rr(g, 60, 632, w - 120, 46, 7);
  g.fillStyle = '#2a2e37';
  g.fill();
  T(g, 'spasi', w / 2, 661, 15, MUTE, 600, 'center');
}
/** The page of one network. o: tapLupa, tapSambung (0..1), gone (the network was forgotten). */
function detail(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w, 1);
  if ((o.gone ?? 0) > 0.5) {
    disc(g, w / 2, 270, 56, GOOD, 'check');
    T(g, 'Jaringan dilupakan', w / 2, 372, 26, '#fff', 800, 'center');
    T(g, 'Sambungan lama dihapus', w / 2, 404, 16, MUTE, 600, 'center');
    return;
  }
  T(g, 'Rumah-2.4G', 28, 96, 28, '#fff', 800);
  [
    ['Sinyal', 'Kuat'],
    ['Frekuensi', '2,4 GHz'],
    ['Keamanan', 'WPA2/WPA3'],
  ].forEach(([a, b], i) => {
    const y = 130 + i * 62;
    rr(g, 20, y, w - 40, 54, 14);
    g.fillStyle = CARD;
    g.fill();
    T(g, a, 42, y + 34, 17, MUTE, 600);
    T(g, b, w - 40, y + 34, 17, '#fff', 700, 'right');
  });
  const tl = clamp01(o.tapLupa ?? 0);
  const ts = clamp01(o.tapSambung ?? 0);
  rr(g, 20, 340, w - 40, 60, 30);
  g.fillStyle = '#3a1f1f';
  g.fill();
  if (tl > 0.01 && tl < 0.99) {
    g.fillStyle = `rgba(255,255,255,${0.3 * (1 - tl)})`;
    g.fill();
  }
  T(g, 'Lupakan jaringan', w / 2, 377, 18, BAD, 800, 'center');
  rr(g, 20, 416, w - 40, 60, 30);
  g.fillStyle = BLUE;
  g.fill();
  if (ts > 0.01 && ts < 0.99) {
    g.fillStyle = `rgba(255,255,255,${0.4 * (1 - ts)})`;
    g.fill();
  }
  T(g, 'Sambungkan', w / 2, 453, 18, '#fff', 800, 'center');
  T(g, 'Sambungan lama bisa rusak', w / 2, 520, 15, MUTE, 600, 'center');
}
/** The power menu over a dimmed page. o.sel: the highlighted row. */
function power(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w, 1);
  T(g, 'WiFi', 28, 96, 34, '#fff', 800);
  g.fillStyle = 'rgba(4,6,12,0.74)';
  g.fillRect(0, 0, w, h);
  rr(g, 40, 250, w - 80, 270, 28);
  g.fillStyle = '#1b1e25';
  g.fill();
  ['Matikan', 'Restart', 'Mode darurat'].forEach((lab, i) => {
    const y = 274 + i * 76;
    const on = (o.sel ?? 1) === i;
    if (on) {
      rr(g, 56, y, w - 112, 64, 18);
      g.fillStyle = BLUE;
      g.fill();
    }
    T(g, lab, w / 2, y + 40, 20, '#fff', on ? 800 : 600, 'center');
  });
}
/** The boot screen. o.spin. */
function boot(g, w, h, o) {
  g.fillStyle = '#020203';
  g.fillRect(0, 0, w, h);
  rr(g, w / 2 - 44, 300, 88, 88, 22);
  g.fillStyle = '#ffd60a';
  g.fill();
  T(g, 'JS', w / 2, 362, 48, '#0b0d14', 900, 'center');
  g.strokeStyle = 'rgba(255,255,255,0.8)';
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(w / 2, 470, 22, o.spin ?? 0, (o.spin ?? 0) + 4.0);
  g.stroke();
}
/** The lock screen with the WiFi connected. */
function lock(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#1f4a48');
  gr.addColorStop(1, '#0e1014');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  statusBar(g, w, 1);
  T(g, '09.41', w / 2, 250, 76, '#fff', 800, 'center');
  T(g, 'Selamat pagi', w / 2, 292, 18, 'rgba(255,255,255,0.75)', 600, 'center');
  rr(g, 70, 360, w - 140, 48, 24);
  g.fillStyle = 'rgba(7,9,12,0.7)';
  g.fill();
  drawIcon(g, 'wifi', 104, 377, 24, GOOD);
  T(g, 'WiFi tersambung', 128, 391, 16, '#fff', 700);
}
/** "Reset pengaturan jaringan?" o: tap (0..1), done. */
function reset(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w, 0);
  T(g, 'Jaringan', 28, 96, 34, '#fff', 800);
  g.fillStyle = 'rgba(4,6,12,0.7)';
  g.fillRect(0, 0, w, h);
  rr(g, 24, 200, w - 48, 350, 26);
  g.fillStyle = CARD;
  g.fill();
  if ((o.done ?? 0) > 0.5) {
    disc(g, w / 2, 300, 46, GOOD, 'check');
    T(g, 'Pengaturan direset', w / 2, 392, 22, '#fff', 800, 'center');
    T(g, 'Sandi WiFi perlu diketik lagi', w / 2, 424, 15, MUTE, 600, 'center');
    return;
  }
  T(g, 'Reset pengaturan jaringan?', w / 2, 250, 20, '#fff', 800, 'center');
  disc(g, 60, 310, 16, GOOD, 'check');
  T(g, 'Foto dan data tetap aman', 88, 316, 16, '#fff', 700);
  disc(g, 60, 356, 16, WARN, 'bang');
  T(g, 'Sandi WiFi tersimpan dihapus', 88, 362, 16, '#fff', 700);
  const tap = clamp01(o.tap ?? 0);
  const bw = (w - 108) / 2;
  rr(g, 44, 420, bw, 56, 28);
  g.strokeStyle = '#4a4e57';
  g.lineWidth = 2;
  g.stroke();
  T(g, 'Batal', 44 + bw / 2, 455, 17, MUTE, 700, 'center');
  const bx = 44 + bw + 20;
  rr(g, bx, 420, bw, 56, 28);
  g.fillStyle = BAD;
  g.fill();
  if (tap > 0.01 && tap < 0.99) {
    g.fillStyle = `rgba(255,255,255,${0.4 * (1 - tap)})`;
    g.fill();
  }
  T(g, 'Reset', bx + bw / 2, 455, 17, '#fff', 800, 'center');
  T(g, 'Tidak bisa dibatalkan', w / 2, 516, 14, MUTE, 600, 'center');
}
/** The network settings with a warning. o.up: "setelah update sistem". */
function net(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w, 0);
  T(g, 'Jaringan', 28, 96, 34, '#fff', 800);
  [
    ['Mode jaringan', 'Otomatis'],
    ['DNS', 'Otomatis'],
    ['Alamat IP', '192.168.1.7'],
  ].forEach(([a, b], i) => {
    const y = 124 + i * 62;
    rr(g, 20, y, w - 40, 54, 14);
    g.fillStyle = CARD;
    g.fill();
    T(g, a, 42, y + 34, 16, MUTE, 600);
    T(g, b, w - 40, y + 34, 16, '#fff', 700, 'right');
  });
  const up = (o.up ?? 0) > 0.5;
  rr(g, 24, 330, w - 48, 170, 22);
  g.fillStyle = CARD;
  g.fill();
  disc(g, w / 2, 384, 30, up ? WARN : BAD, up ? 'download' : 'bang');
  T(g, up ? 'Setelah update sistem' : 'Pengaturan bermasalah', w / 2, 446, 20, '#fff', 800, 'center');
  T(g, 'Sambungan WiFi gagal', w / 2, 474, 15, MUTE, 600, 'center');
}
/** The updates. o: p (system, 0..1), fw (router firmware, 0..1). */
function update(g, w, h, o) {
  BG(g, w, h);
  statusBar(g, w, 1);
  T(g, 'Pembaruan', 28, 96, 34, '#fff', 800);
  const p = clamp01(o.p ?? 0);
  const fw = clamp01(o.fw ?? 0);
  g.lineCap = 'round';
  g.strokeStyle = '#2a2e37';
  g.lineWidth = 14;
  g.beginPath();
  g.arc(w / 2, 230, 70, 0, TAU);
  g.stroke();
  g.strokeStyle = p >= 1 ? GOOD : BLUE;
  g.beginPath();
  g.arc(w / 2, 230, 70, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.02, p));
  g.stroke();
  T(g, `${Math.round(p * 100)}%`, w / 2, 244, 40, '#fff', 800, 'center');
  T(g, p >= 1 ? 'Sistem sudah terbaru' : 'Memperbarui sistem…', w / 2, 344, 19, '#fff', 700, 'center');
  rr(g, 20, 384, w - 40, 96, 16);
  g.fillStyle = CARD;
  g.fill();
  T(g, 'Firmware router', 42, 424, 18, '#fff', 700);
  T(g, fw >= 1 ? 'Terbaru' : `${Math.round(fw * 100)}%`, w - 40, 424, 17, fw >= 1 ? GOOD : '#c9ccd2', 700, 'right');
  rr(g, 42, 446, w - 84, 12, 6);
  g.fillStyle = '#2a2e37';
  g.fill();
  rr(g, 42, 446, (w - 84) * Math.max(0.02, fw), 12, 6);
  g.fillStyle = fw >= 1 ? GOOD : BLUE;
  g.fill();
  if (fw >= 1) {
    disc(g, 60, 530, 16, GOOD, 'check');
    T(g, 'Router diperbarui', 88, 536, 16, '#fff', 700);
  }
}
/** "WiFi tersambung". */
function ok(g, w, h) {
  BG(g, w, h);
  statusBar(g, w, 1);
  disc(g, w / 2, 230, 62, GOOD, 'check');
  T(g, 'WiFi tersambung', w / 2, 350, 32, '#fff', 800, 'center');
  T(g, 'Rumah-2.4G', w / 2, 384, 18, MUTE, 600, 'center');
  sigBars(g, w / 2 - 26, 470, 4, GOOD, 2);
  T(g, 'Sinyal penuh', w / 2, 520, 18, GOOD, 700, 'center');
}
/** "Tidak bisa tersambung ke WiFi mana pun". */
function bad(g, w, h) {
  BG(g, w, h);
  statusBar(g, w, 0);
  disc(g, w / 2, 230, 62, BAD, 'wifioff');
  T(g, 'Tidak bisa tersambung', w / 2, 350, 28, '#fff', 800, 'center');
  T(g, 'ke WiFi mana pun', w / 2, 386, 20, BAD, 700, 'center');
  T(g, 'Perangkat lain bisa connect', w / 2, 440, 15, MUTE, 600, 'center');
}
/** The goodbye. */
function share(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#1f4a48');
  gr.addColorStop(1, '#0e1014');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  statusBar(g, w, 1);
  T(g, 'Sampai', w / 2, 300, 64, '#fff', 800, 'center');
  T(g, 'jumpa!', w / 2, 376, 64, '#ffd166', 800, 'center');
  drawIcon(g, 'wifi', w / 2, 480, 96, '#ffffff');
  T(g, 'JavaScript-28', w / 2, 690, 22, 'rgba(255,255,255,0.75)', 700, 'center');
}
/**
 * Screen of a phone (360 x 776). o.mode: nonet, list, quick, pass, detail, power, off, boot, lock,
 * reset, net, update, ok, bad, share. o.gain darkens the whole screen.
 */
export function drawUI(g, w, h, o = {}) {
  if (o.off) {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
    return;
  }
  const mode = o.mode || 'nonet';
  if (mode === 'nonet') nonet(g, w, h, o);
  else if (mode === 'list') list(g, w, h, o);
  else if (mode === 'quick') quick(g, w, h, o);
  else if (mode === 'pass') pass(g, w, h, o);
  else if (mode === 'detail') detail(g, w, h, o);
  else if (mode === 'power') power(g, w, h, o);
  else if (mode === 'boot') boot(g, w, h, o);
  else if (mode === 'lock') lock(g, w, h);
  else if (mode === 'reset') reset(g, w, h, o);
  else if (mode === 'net') net(g, w, h, o);
  else if (mode === 'update') update(g, w, h, o);
  else if (mode === 'ok') ok(g, w, h);
  else if (mode === 'bad') bad(g, w, h);
  else if (mode === 'share') share(g, w, h);
  if (o.gain !== undefined && o.gain < 1) {
    g.fillStyle = `rgba(0,0,0,${1 - o.gain})`;
    g.fillRect(0, 0, w, h);
  }
}
/** The token of step n (1..6) pops up at t0 and leaves at t1; o.hex lights its rim. */
export function stepToken(K, ST, t, n, t0, t1 = Infinity, o = {}) {
  const tk = ST.props().tokens[n - 1];
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(K.prog(t, t1, t1 + 0.3)));
  if (k <= 0) return;
  const at = o.pos || tokenPos(n - 1);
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
/** Sprites that travel from a to b (zone-local points) in a loop; k scales their brightness (0 hides them). */
export function packets(K, t, a, b, n, speed, col, k = 1, h = 0.5) {
  if (k <= 0.001) return [];
  const out = [];
  for (let i = 0; i < n; i++) {
    const u = (t * speed + i / n) % 1;
    out.push(K.sprite([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(Math.PI * u) * h, lerp(a[2], b[2], u)], 0.05, col, Math.sin(Math.PI * u) * k, true));
  }
  return out;
}
/** A pulse that runs through the three signal waves of the router. */
export const waveRun = (t, speed = 5, lo = 0.3) => [0, 1, 2].map((i) => lo + (1 - lo) * Math.max(0, Math.sin(t * speed - i * 1.1)));
/** The tip of the antennas of the router (zone-local), where the packets start. */
export const routerTop = (p) => [p.router.position.x, 1.0, p.router.position.z - 0.24];

/**
 * The fingertip that taps a list of points in turn: taps = [[time, [x, y, z], dir?], ...] (zone-local).
 * dir is the direction from the tip towards the hand (default: from the lower right, in front).
 * It comes in before the first tap, glides from one point to the next and leaves after the last one.
 */
export function fingerSeq(K, p, t, taps) {
  const DEF = [0.42, -0.5, 0.76];
  const dirOf = (tap) => tap[2] || DEF;
  const first = taps[0][0];
  const last = taps[taps.length - 1][0];
  const kIn = out3(prog(t, first - 0.55, first));
  const kOut = in3(prog(t, last + 0.4, last + 1.0));
  if (kIn <= 0 || kOut >= 1) return;
  let pt = taps[0][1];
  let D = dirOf(taps[0]);
  let lift = 0;
  for (let i = 1; i < taps.length; i++) {
    const k = E3(prog(t, taps[i][0] - 0.5, taps[i][0] - 0.08));
    if (k <= 0) break;
    const a = taps[i - 1];
    const b = taps[i];
    const da = dirOf(a);
    const db = dirOf(b);
    pt = [0, 1, 2].map((j) => lerp(a[1][j], b[1][j], k));
    D = [0, 1, 2].map((j) => lerp(da[j], db[j], k));
    // it lifts off between two different points and keeps pressing between two identical ones
    const dist = Math.hypot(b[1][0] - a[1][0], b[1][1] - a[1][1], b[1][2] - a[1][2]);
    lift = Math.sin(Math.PI * k) * Math.min(0.12, dist * 0.6);
  }
  const away = (1 - kIn) * 0.9 + kOut * 1.1 + lift;
  p.finger.visible = true;
  p.finger.position.set(pt[0] + D[0] * away, pt[1] + D[1] * away, pt[2] + D[2] * away);
  K.face(p.finger, [pt[0] - D[0], pt[1] - D[1], pt[2] - D[2]]);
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

  // ---- desk, wall and props: one of each per zone
  const fm = mipsOf(deskCanvas(), TABLE.px);
  const floors = {};
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x + TABLE.x0, x + TABLE.x1, TABLE.z0, TABLE.z1, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 1, r0: 40, r1: 44, color: [1, 1, 1], alpha: 1, reflect: 0.12, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const wall = buildWall();
    const shelf = buildShelf();
    const lamp = buildLamp();
    const mount = new THREE.Group();
    const stand = buildStand();
    const phone = seatPhone(buildPhone());
    mount.add(stand, phone);
    const router = buildRouter();
    const meter = buildMeter();
    const causes = CAUSES.map((c) => buildCause(c));
    const tokens = Array.from({ length: 6 }, (_, i) => buildToken(i + 1));
    const brick = buildBrick();
    const devices = DEVICES.map((c) => buildCause(c));
    const freqs = [buildFreq('5', '#59c3f0'), buildFreq('2,4', '#7fd1a8')];
    const shield = buildShield();
    const safe = buildSafe();
    const pass = Array.from({ length: 3 }, () => buildPassCard());
    const calendar = buildCalendar();
    const service = buildServiceSign();
    const antenna = buildAntenna();
    const upd = buildCause({ icon: 'download', text: 'UPDATE' });
    const finger = buildFinger();
    Z[name].add(wall, shelf, lamp, mount, router, meter, ...causes, ...tokens, brick, ...devices, ...freqs, shield, safe, ...pass, calendar, service, antenna, upd, finger);
    P[name] = { wall, shelf, lamp, mount, stand, phone, router, meter, causes, tokens, brick, devices, freqs, shield, safe, pass, calendar, service, antenna, update: upd, finger };
  }

  // ---- lighting: the desk lamp on the left is the warm key, a cool fill comes from the right, a rim from behind
  const r3d = K.r3d;
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [0.52, 0.51, 0.48] },
    { n: [-1, 0, 0], c: [x + 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.33, 0.4, 0.56] },
    { n: [1, 0, 0], c: [x - 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.65, 0.585, 0.49] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 20, col: [0.13, 0.14, 0.17] },
  ];
  const LDIR = (() => {
    const d = [0.35 - LAMP[0], 0.6 - (LAMP[1] + 0.1), 0.55 - LAMP[2]];
    const l = Math.hypot(d[0], d[1], d[2]);
    return d.map((v) => v / l);
  })();
  let cur = '';
  const apply = () => {
    r3d.lights({ key: { dir: [-0.45, 0.75, 0.48], col: [0.33, 0.32, 0.31] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.16, 0.18, 0.23] }, rim: { dir: [-0.1, 0.35, -0.93], col: [0.39, 0.44, 0.53] }, sky: [0.12, 0.13, 0.16], gnd: [0.06, 0.06, 0.06] });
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
  let lastCam = null;
  /** Horizontal place of a zone-local point in the last camera: -1 is the left frame edge, 1 the right one. */
  const ndcX = (p) => {
    const c = lastCam;
    if (!c) return 0;
    const f = [c.target[0] - c.pos[0], c.target[1] - c.pos[1], c.target[2] - c.pos[2]];
    const fl = Math.hypot(f[0], f[1], f[2]);
    const rl = Math.hypot(f[0], f[2]) || 1;
    const v = [p[0] + (ZONES[cur] || 0) - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]];
    const z = (f[0] * v[0] + f[1] * v[1] + f[2] * v[2]) / fl;
    const x = (-f[2] * v[0] + f[0] * v[2]) / rl;
    return x / (z * Math.tan((c.fov * Math.PI) / 360) * (K.W / K.H));
  };
  /**
   * The meter belongs to the wide shots. When the frame edge would cut it, it slides out to the left
   * and it comes back as soon as the frame is wide enough to hold it whole.
   */
  const park = () => {
    const p = P[cur];
    if (!p || !lastCam || !p.meter.visible) return;
    const cut = clamp01((-1 - ndcX([POS.meter[0] - 0.46, 0.4, POS.meter[2]])) / 0.12);
    if (cut > 0) p.meter.position.x -= 3.4 * E3(cut);
  };
  const cam = (c) => {
    const zx = ZONES[cur] || 0;
    lastCam = { pos: [c.pos[0] + zx, c.pos[1], c.pos[2]], target: [c.target[0] + zx, c.target[1], c.target[2]], fov: c.fov };
    park();
    return { ...c, pos: lastCam.pos, target: lastCam.target };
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
      vol: { density: 0.06, anisotropy: 0.3, time: t, noise: 0.25, steps: 12, maxDist: 15 },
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

  const DYN = ['meter', 'brick', 'shield', 'safe', 'calendar', 'service', 'antenna', 'update'];
  const resetProp = (b) => {
    b.visible = false;
    b.position.set(0, 0, 0);
    b.rotation.set(0, 0, 0);
    b.scale.setScalar(1);
  };
  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    for (const p of Object.values(P)) {
      seatPhone(p.phone);
      p.phone.visible = true;
      p.mount.position.set(0, 0, 0);
      p.mount.rotation.set(0, 0, 0);
      p.router.position.set(...POS.router);
      p.router.rotation.set(0, 0, 0);
      p.router.userData.plug.position.set(-ROUTER.w / 2, 0.04 + ROUTER.h / 2, 0.12);
      p.router.userData.leds([0, 0, 0, 0, 0]);
      p.router.userData.wave([0, 0, 0]);
      for (const k of DYN) {
        resetProp(p[k]);
        if (POS[k]) p[k].position.set(...POS[k]);
      }
      for (const b of [...p.causes, ...p.tokens, ...p.devices, ...p.freqs]) {
        resetProp(b);
        b.userData.lit(0);
      }
      for (const b of p.pass) resetProp(b);
      p.meter.userData.set(0);
      resetProp(p.finger);
    }
  };
  begin();
  const local = (p) => [p[0] - (ZONES[cur] || 0), p[1], p[2]];

  return {
    root, Z, P, DIM, SCREEN_PX, TABLE, POS, SEAT, TOKEN, ROUTER,
    ui, screens, begin, zone, fx, cam, pt,
    /** Zone-local point of a pixel of the phone screen (360 x 776). */
    px: (ph, sx, sy) => local(K.at(ph, (sx / SCREEN_PX.w - 0.5) * (DIM.w - 0.06), (0.5 - sy / SCREEN_PX.h) * (DIM.h - 0.06), DIM.d / 2 + 0.004)),
    /** Zone-local point of the right edge of the phone at the local height y (the power button). */
    side: (ph, y = 0.3) => local(K.at(ph, DIM.w / 2 + 0.02, y, DIM.d / 2)),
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
