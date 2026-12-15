// screens.js — what the phone and the network board show. Every screen is a 2D canvas that becomes
// the texture of the 3D screen (set.js): the phone is 360 x 776, the board 960 x 600. A scene only
// says which screen is on and how far its animation has run; nothing here reads the clock itself.
import { rr } from '../../web/engine/gfx.js';
import { drawIcon } from './stage.js';

const TAU = Math.PI * 2;
const DISP = 'InterTight';
const MONO = 'JBMono';
const C = { card: '#171b23', line: '#2a2f39', mute: '#9aa1ad', good: '#3fbf7f', bad: '#e2574c', warn: '#f2b84b', blue: '#5aa9f0', ink: '#0b0d12' };
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, k) => a + (b - a) * k;

const T = (g, str, x, y, size, col = '#ffffff', weight = 700, align = 'left', family = DISP) => {
  g.font = `${weight} ${size}px ${family}`;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillStyle = col;
  g.fillText(str, x, y);
};
/** Text that shrinks until it fits maxW. */
const TF = (g, str, x, y, size, maxW, col = '#ffffff', weight = 800, align = 'left', family = DISP) => {
  g.font = `${weight} ${size}px ${family}`;
  const w = g.measureText(str).width;
  if (w > maxW) size = Math.floor((size * maxW) / w);
  T(g, str, x, y, size, col, weight, align, family);
};
const disc = (g, x, y, r, col, icon = null, ink = '#ffffff') => {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  if (icon) drawIcon(g, icon, x, y, r * 1.15, ink);
};
const bg = (g, w, h, top, bottom = '#07090d') => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bottom);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
};
/** A spinner that turns with t. */
const spinner = (g, cx, cy, r, t, col = '#ffffff') => {
  const ph = t * 1.5;
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,0.18)';
  g.lineWidth = r * 0.22;
  g.beginPath();
  g.arc(cx, cy, r, 0, TAU);
  g.stroke();
  g.strokeStyle = col;
  g.beginPath();
  g.arc(cx, cy, r, ph * TAU, ph * TAU + 1.5);
  g.stroke();
};
/** A bar that fills to p (0..1). */
const meter = (g, x, y, w, h, p, col) => {
  rr(g, x, y, w, h, h / 2);
  g.fillStyle = C.line;
  g.fill();
  rr(g, x, y, Math.max(h, w * clamp01(p)), h, h / 2);
  g.fillStyle = col;
  g.fill();
};

/** The status bar: the time, four full signal bars and a full battery. */
function statusBar(g, w) {
  T(g, '21.47', 26, 42, 18, '#ffffff', 700);
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 4; i++) g.fillRect(w - 98 + i * 7, 38 - (5 + i * 3), 5, 5 + i * 3);
  g.strokeStyle = '#ffffff';
  g.lineWidth = 2;
  rr(g, w - 58, 24, 30, 16, 5);
  g.stroke();
  g.fillRect(w - 55, 27, 18, 10);
  g.fillRect(w - 26, 29, 3, 6);
}

// ------------------------------------------------------------------ the phone (360 x 776)
/** The picture of the video app: a landscape in a rounded frame. */
function videoFrame(g, w, y0) {
  const vx = 20;
  const vy = y0;
  const vw = w - 40;
  const vh = 214;
  g.save();
  rr(g, vx, vy, vw, vh, 16);
  g.clip();
  const gr = g.createLinearGradient(vx, vy, vx + vw, vy + vh);
  gr.addColorStop(0, '#2c4054');
  gr.addColorStop(1, '#18222e');
  g.fillStyle = gr;
  g.fillRect(vx, vy, vw, vh);
  g.fillStyle = 'rgba(255,255,255,0.09)';
  g.beginPath();
  g.arc(vx + vw * 0.78, vy + 62, 26, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.07)';
  g.beginPath();
  g.moveTo(vx, vy + vh);
  g.lineTo(vx + vw * 0.3, vy + 118);
  g.lineTo(vx + vw * 0.55, vy + 172);
  g.lineTo(vx + vw * 0.8, vy + 108);
  g.lineTo(vx + vw, vy + 150);
  g.lineTo(vx + vw, vy + vh);
  g.closePath();
  g.fill();
  g.restore();
  return { vx, vy, vw, vh };
}
/** The video app that cannot load. o: t (turns the spinner). */
function buffer(g, w, h, o) {
  bg(g, w, h, '#141a24');
  statusBar(g, w);
  const { vx, vy, vw, vh } = videoFrame(g, w, 86);
  spinner(g, w / 2, vy + vh / 2, 30, o.t ?? 0);
  meter(g, vx, vy + vh + 18, vw, 8, 0.1 + 0.04 * Math.sin((o.t ?? 0) * 2.2), C.bad);
  T(g, 'Memuat video…', vx, vy + vh + 62, 24, '#ffffff', 800);
  T(g, 'Koneksi internet lambat', vx, vy + vh + 90, 17, '#ff9d90', 700);
  for (let i = 0; i < 2; i++) {
    const y = 436 + i * 100;
    rr(g, vx, y, vw, 86, 14);
    g.fillStyle = C.card;
    g.fill();
    rr(g, vx + 12, y + 12, 100, 62, 8);
    g.fillStyle = '#2a3442';
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.14)';
    rr(g, vx + 128, y + 22, 150, 12, 6);
    g.fill();
    rr(g, vx + 128, y + 48, 100, 10, 5);
    g.fill();
  }
  rr(g, 24, 654, w - 48, 58, 29);
  g.fillStyle = '#17382a';
  g.fill();
  drawIcon(g, 'signal', 62, 683, 34, C.good);
  T(g, 'Sinyal penuh', 94, 692, 22, C.good, 800);
}
/** A web page that does not finish loading. o: t. */
function web(g, w, h, o) {
  bg(g, w, h, '#101826');
  statusBar(g, w);
  rr(g, 20, 70, w - 40, 46, 23);
  g.fillStyle = C.card;
  g.fill();
  drawIcon(g, 'search', 48, 93, 22, C.mute);
  T(g, 'situs-luar-negeri.com', 70, 100, 18, '#ffffff', 600);
  meter(g, 20, 128, w - 40, 6, 0.12 + 0.04 * Math.sin((o.t ?? 0) * 2), C.warn);
  spinner(g, w / 2, 300, 34, o.t ?? 0, C.warn);
  T(g, 'Memuat halaman…', w / 2, 384, 24, '#ffffff', 800, 'center');
  for (let i = 0; i < 5; i++) {
    g.fillStyle = 'rgba(255,255,255,0.08)';
    rr(g, 40, 440 + i * 44, i === 4 ? 150 : w - 80, 14, 7);
    g.fill();
  }
  rr(g, 24, 680, w - 48, 50, 25);
  g.fillStyle = '#3a1512';
  g.fill();
  T(g, 'Sinyal penuh, internet lemot', w / 2, 713, 19, '#ffb3a8', 800, 'center');
}
/** A connection test: a local site and one abroad. o: k (0 = both slow, 1 = the local one is normal), t. */
function local(g, w, h, o) {
  bg(g, w, h, '#141a24');
  statusBar(g, w);
  T(g, 'Tes koneksi', 28, 104, 30, '#ffffff', 800);
  const k = clamp01(o.k ?? 0);
  [
    ['Situs lokal', 'situs-lokal.id', 1],
    ['Situs luar negeri', 'situs-luar-negeri.com', 0],
  ].forEach(([name, host, isLocal], i) => {
    const y = 140 + i * 190;
    const fast = isLocal && k > 0.5;
    rr(g, 20, y, w - 40, 166, 18);
    g.fillStyle = C.card;
    g.fill();
    disc(g, 60, y + 52, 26, fast ? C.good : C.bad, fast ? 'check' : 'clock');
    T(g, name, 100, y + 48, 23, '#ffffff', 800);
    T(g, host, 100, y + 74, 14, C.mute, 600, 'left', MONO);
    T(g, fast ? 'NORMAL' : 'LAMBAT', w - 40, y + 60, 19, fast ? C.good : '#ff9d90', 800, 'right');
    meter(g, 40, y + 112, w - 80, 12, isLocal ? lerp(0.1, 1, k) : 0.1 + 0.03 * Math.sin((o.t ?? 0) * 2), fast ? C.good : C.bad);
  });
  rr(g, 20, 530, w - 40, 160, 18);
  g.fillStyle = '#2a1d12';
  g.fill();
  drawIcon(g, 'router', 66, 610, 46, C.warn);
  T(g, 'Kabel laut terganggu', 108, 600, 22, '#ffffff', 800);
  T(g, 'Jalur dialihkan, jadi lebih pelan', 108, 630, 15, C.mute, 600);
}
/** The announcement of the operator. */
function status(g, w, h) {
  bg(g, w, h, '#12261f');
  statusBar(g, w);
  T(g, 'Pengumuman operator', 28, 104, 26, '#ffffff', 800);
  rr(g, 20, 130, w - 40, 250, 18);
  g.fillStyle = C.card;
  g.fill();
  disc(g, 60, 178, 26, C.warn, 'bang', C.ink);
  T(g, 'Gangguan jaringan', 100, 174, 22, '#ffffff', 800);
  T(g, 'Kabel laut SEA-ME-WE 5', 100, 200, 15, C.mute, 600);
  ['Koneksi antarnegara dialihkan', 'ke jalur lain. Kecepatan internet', 'bisa menurun sementara waktu.'].forEach((s, i) => T(g, s, 40, 258 + i * 30, 18, '#ffffff', 600));
  T(g, '18 November 2026 · 21.40', 40, 358, 14, C.mute, 600, 'left', MONO);
  [
    ['Sinyal seluler', 'Penuh', C.good],
    ['Situs lokal', 'Normal', C.good],
    ['Situs luar negeri', 'Lambat', C.bad],
  ].forEach(([a, b, col], i) => {
    const y = 410 + i * 78;
    rr(g, 20, y, w - 40, 64, 14);
    g.fillStyle = C.card;
    g.fill();
    T(g, a, 42, y + 41, 20, '#ffffff', 700);
    T(g, b, w - 42, y + 41, 20, col, 800, 'right');
  });
}
/** What to do when the internet is slow. o: k (0..1 over the four rows). */
function tips(g, w, h, o) {
  bg(g, w, h, '#1d2433');
  statusBar(g, w);
  T(g, 'Saat internet melambat', 28, 104, 26, '#ffffff', 800);
  ['Cek pengumuman operator', 'Pindah Wi-Fi atau data seluler', 'Kurangi unduhan besar', 'Simpan untuk dipakai luring'].forEach((s, i) => {
    const on = clamp01((o.k ?? 0) * 4 - i) > 0.5;
    const y = 140 + i * 126;
    rr(g, 20, y, w - 40, 106, 18);
    g.fillStyle = on ? '#1d3350' : C.card;
    g.fill();
    disc(g, 62, y + 53, 28, on ? C.good : '#3a4150');
    if (on) drawIcon(g, 'check', 62, y + 53, 32, C.ink);
    else T(g, String(i + 1), 62, y + 63, 28, '#c9d0da', 800, 'center');
    TF(g, s, 104, y + 61, 21, w - 136, '#ffffff', 800);
  });
}
/** The video app again, playing. o: t. */
function ok(g, w, h, o) {
  bg(g, w, h, '#141a24');
  statusBar(g, w);
  const { vx, vy, vw, vh } = videoFrame(g, w, 86);
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath();
  g.arc(w / 2, vy + vh / 2, 34, 0, TAU);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(w / 2 - 10, vy + vh / 2 - 16);
  g.lineTo(w / 2 + 18, vy + vh / 2);
  g.lineTo(w / 2 - 10, vy + vh / 2 + 16);
  g.closePath();
  g.fill();
  meter(g, vx, vy + vh + 18, vw, 8, 0.35 + 0.25 * Math.sin((o.t ?? 0) * 0.8), C.good);
  T(g, 'Sedang diputar', vx, vy + vh + 62, 24, '#ffffff', 800);
  T(g, 'Koneksi internet normal', vx, vy + vh + 90, 17, C.good, 700);
  rr(g, 24, 654, w - 48, 58, 29);
  g.fillStyle = '#17382a';
  g.fill();
  drawIcon(g, 'check', 62, 683, 30, C.good);
  T(g, 'Terhubung', 94, 692, 22, C.good, 800);
}
/**
 * Screen of the phone (360 x 776). o.mode: buffer, web, local, status, tips, ok, off.
 */
export function drawPhone(g, w, h, o = {}) {
  const mode = o.mode || 'off';
  if (mode === 'off') {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
  } else if (mode === 'buffer') buffer(g, w, h, o);
  else if (mode === 'web') web(g, w, h, o);
  else if (mode === 'local') local(g, w, h, o);
  else if (mode === 'status') status(g, w, h);
  else if (mode === 'tips') tips(g, w, h, o);
  else if (mode === 'ok') ok(g, w, h, o);
}

// ------------------------------------------------------------------ the network board (960 x 600)
const NODES = {
  id: { x: 150, y: 470, name: 'INDONESIA' },
  sg: { x: 430, y: 400, name: 'SINGAPURA' },
  ph: { x: 520, y: 190, name: 'FILIPINA' },
  hk: { x: 760, y: 250, name: 'HONG KONG' },
  jp: { x: 860, y: 110, name: 'JEPANG' },
  au: { x: 760, y: 500, name: 'AUSTRALIA' },
};
// [from, to, id, offset, packets, direction]
const LINKS = [
  ['id', 'sg', 'a', -12, 3, 1],
  ['id', 'sg', 'b', 12, 3, 1],
  ['sg', 'ph', 'c2c', 0, 4, 1],
  ['ph', 'hk', 'hk', 0, 3, 1],
  ['sg', 'hk', 'sg', 0, 3, -1],
  ['ph', 'jp', 'jp', 0, 2, 1],
  ['hk', 'jp', 'jp2', 0, 2, 1],
  ['sg', 'au', 'au', 0, 2, -1],
];
/**
 * The map of the network board. o: t (moves the packets), cut (0..1: the Philippines–Singapore
 * cable is cut), busy (0..1: the detour is crowded), flow (0..1: packets are shown), focus (0..1:
 * the cut cable is named), note (a line at the bottom).
 */
export function drawBoard(g, w, h, o = {}) {
  const t = o.t ?? 0;
  const cut = clamp01(o.cut ?? 0);
  const busy = clamp01(o.busy ?? 0);
  const flow = clamp01(o.flow ?? 1);
  const focus = clamp01(o.focus ?? 0);
  bg(g, w, h, '#0f1a26', '#0a1018');
  // the land, as soft shapes
  g.fillStyle = 'rgba(120,150,170,0.10)';
  for (const [x, y, rx, ry, rot] of [
    [640, 210, 330, 190, -0.2],
    [150, 500, 170, 84, 0.1],
    [790, 520, 120, 66, 0],
  ]) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, rot, 0, TAU);
    g.fill();
  }
  T(g, 'JARINGAN KABEL LAUT', 36, 50, 22, C.mute, 800);
  // the legend
  [
    ['normal', C.good],
    ['putus', C.bad],
    ['padat', C.warn],
  ].forEach(([s, col], i) => {
    const x = w - 300 + i * 96;
    g.strokeStyle = col;
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, 42);
    g.lineTo(x + 26, 42);
    g.stroke();
    T(g, s, x + 34, 49, 17, C.mute, 700);
  });
  g.lineCap = 'round';
  for (const [a, b, id, off, n, dir] of LINKS) {
    const A = NODES[a];
    const B = NODES[b];
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const l = Math.hypot(dx, dy);
    const nx = -dy / l;
    const ny = dx / l;
    const ax = A.x + nx * off;
    const ay = A.y + ny * off;
    const bx = B.x + nx * off;
    const by = B.y + ny * off;
    const isCut = id === 'c2c';
    const detour = busy > 0.05 && (id === 'hk' || id === 'sg');
    const col = isCut && cut > 0.02 ? C.bad : detour ? C.warn : C.good;
    g.strokeStyle = col;
    g.lineWidth = isCut ? 8 : 5;
    const gap = isCut ? 30 * cut : 0;
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(mx - (dx / l) * gap, my - (dy / l) * gap);
    g.moveTo(mx + (dx / l) * gap, my + (dy / l) * gap);
    g.lineTo(bx, by);
    g.stroke();
    if (isCut && cut > 0.5) {
      const k = (cut - 0.5) * 2;
      g.strokeStyle = C.bad;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(mx - 15 * k, my - 15 * k);
      g.lineTo(mx + 15 * k, my + 15 * k);
      g.moveTo(mx + 15 * k, my - 15 * k);
      g.lineTo(mx - 15 * k, my + 15 * k);
      g.stroke();
    }
    // the packets
    const live = isCut ? 1 - cut : 1;
    if (flow > 0.02 && live > 0.02) {
      const count = n + (detour ? 3 : 0);
      const speed = detour ? 70 - 30 * busy : 110;
      for (let i = 0; i < count; i++) {
        let u = ((t * speed) / l + i / count) % 1;
        if (dir < 0) u = 1 - u;
        if (isCut) u = Math.min(u, 0.5 - (gap + 16) / l);
        const px = ax + dx * u;
        const py = ay + dy * u;
        g.fillStyle = detour ? '#ffd9a0' : '#ffffff';
        g.globalAlpha = flow * live;
        g.beginPath();
        g.arc(px, py, detour ? 6.5 : 5, 0, TAU);
        g.fill();
        g.globalAlpha = 1;
      }
    }
  }
  // the nodes
  for (const [key, N] of Object.entries(NODES)) {
    const hot = focus > 0.02 && (key === 'ph' || key === 'sg');
    if (hot) {
      g.strokeStyle = `rgba(255,255,255,${0.5 * focus})`;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(N.x, N.y, 26 + 4 * Math.sin(t * 4), 0, TAU);
      g.stroke();
    }
    g.fillStyle = '#0a1018';
    g.beginPath();
    g.arc(N.x, N.y, 19, 0, TAU);
    g.fill();
    g.fillStyle = '#e9e2d2';
    g.beginPath();
    g.arc(N.x, N.y, 13, 0, TAU);
    g.fill();
    const right = key !== 'jp' && key !== 'hk' && key !== 'au';
    const tx = right ? N.x + 26 : N.x - 26;
    g.font = `800 20px ${DISP}`;
    const tw = g.measureText(N.name).width;
    rr(g, right ? tx - 8 : tx - tw - 8, N.y - 16, tw + 16, 32, 10);
    g.fillStyle = 'rgba(10,16,24,0.82)';
    g.fill();
    T(g, N.name, tx, N.y + 7, 20, '#ffffff', 800, right ? 'left' : 'right');
  }
  if (focus > 0.02) {
    g.globalAlpha = focus;
    const label = 'C2C · putus 2 Okt 2026';
    g.font = `800 22px ${DISP}`;
    const tw = g.measureText(label).width;
    rr(g, 330, 276, tw + 36, 44, 22);
    g.fillStyle = C.bad;
    g.fill();
    T(g, label, 348, 306, 22, '#ffffff', 800);
    g.globalAlpha = 1;
  }
  if (o.note) {
    g.font = `800 24px ${DISP}`;
    const tw = g.measureText(o.note).width;
    rr(g, w / 2 - tw / 2 - 24, h - 64, tw + 48, 46, 23);
    g.fillStyle = o.noteColor || '#22344a';
    g.fill();
    T(g, o.note, w / 2, h - 33, 24, '#ffffff', 800, 'center');
  }
}
