// screens.js — what the phone and the laptop show. Every screen is a 2D canvas that becomes the
// texture of the 3D screen (set.js): the phone is 360 x 776, the laptop 960 x 600. A scene only
// says which screen is on and how far its animation has run; nothing here reads the clock itself.
import { rr } from '../../web/engine/gfx.js';
import { drawIcon } from './stage.js';

const TAU = Math.PI * 2;
const DISP = 'InterTight';
const MONO = 'JBMono';
const C = { card: '#171b23', line: '#2a2f39', mute: '#9aa1ad', good: '#3fbf7f', bad: '#e2574c', warn: '#f2b84b', blue: '#5aa9f0', ink: '#0b0d12' };
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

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
const avatar = (g, x, y, r, name) => {
  g.fillStyle = '#2d3644';
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  T(g, String(name || '?').slice(0, 1), x, y + r * 0.36, r * 1.05, '#ffffff', 800, 'center');
};
const bg = (g, w, h, top, bottom = '#07090d') => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, top);
  gr.addColorStop(1, bottom);
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
};
/** Bars of a voice waveform; t moves them. */
const wave = (g, cx, cy, width, maxH, t, col, n = 28, seed = 0) => {
  const bw = width / n;
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const env = Math.sin((Math.PI * (i + 0.5)) / n);
    const a = Math.abs(Math.sin(t * 6.1 + i * 0.83 + seed)) * 0.6 + Math.abs(Math.sin(t * 2.7 + i * 0.31 + seed * 2)) * 0.4;
    const bh = Math.max(4, maxH * env * a);
    rr(g, cx - width / 2 + i * bw + bw * 0.2, cy - bh / 2, bw * 0.6, bh, bw * 0.3);
    g.fill();
  }
};
/** A fixed waveform (a recording): n bars, deterministic. */
const clip = (i, seed = 0) => Math.abs(Math.sin(i * 1.31 + seed) * 0.55 + Math.sin(i * 0.37 + 2 + seed) * 0.45);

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
/** An incoming call. o: name, sub, ph (ring phase, 0..1). */
function ring(g, w, h, o) {
  bg(g, w, h, '#16302f');
  statusBar(g, w);
  const cy = 236;
  for (let i = 0; i < 2; i++) {
    const u = (clamp01(o.ph ?? 0) + i * 0.5) % 1;
    g.strokeStyle = `rgba(127,209,168,${0.5 * (1 - u)})`;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(w / 2, cy, 80 + u * 44, 0, TAU);
    g.stroke();
  }
  avatar(g, w / 2, cy, 74, o.name);
  T(g, o.name, w / 2, 394, 48, '#ffffff', 800, 'center');
  T(g, o.sub, w / 2, 432, 26, o.subColor || C.warn, 700, 'center');
  T(g, 'Panggilan masuk', w / 2, 488, 20, C.mute, 600, 'center');
  disc(g, 104, 650, 46, C.bad, 'phoneoff');
  disc(g, 256, 650, 46, C.good, 'call');
  T(g, 'Tolak', 104, 730, 18, C.mute, 600, 'center');
  T(g, 'Jawab', 256, 730, 18, C.mute, 600, 'center');
}
/** A call in progress. o: name, sub, t (moves the waveform), sec (call time). */
function talk(g, w, h, o) {
  bg(g, w, h, '#14283a');
  statusBar(g, w);
  avatar(g, w / 2, 196, 58, o.name);
  T(g, o.name, w / 2, 312, 42, '#ffffff', 800, 'center');
  T(g, o.sub, w / 2, 348, 24, o.subColor || C.warn, 700, 'center');
  wave(g, w / 2, 446, 280, 76, o.t ?? 0, '#ffffff');
  const s = Math.floor(o.sec ?? 0);
  T(g, `00:${String(s).padStart(2, '0')}`, w / 2, 546, 26, C.mute, 700, 'center', MONO);
  disc(g, w / 2, 650, 48, C.bad, 'phoneoff');
}
/** A transfer. o: amount, to, p (0..1 progress; 1 = the money is gone). */
function transfer(g, w, h, o) {
  bg(g, w, h, '#1a1f2b');
  statusBar(g, w);
  T(g, 'Transfer', 28, 102, 34, '#ffffff', 800);
  rr(g, 20, 132, w - 40, 200, 20);
  g.fillStyle = C.card;
  g.fill();
  T(g, 'Jumlah', 44, 176, 18, C.mute, 600);
  TF(g, o.amount, 44, 238, 52, w - 88, o.p >= 1 ? '#ff9d90' : '#ffffff', 800);
  T(g, 'Tujuan', 44, 280, 18, C.mute, 600);
  T(g, o.to, 44, 310, 24, C.warn, 700);
  const p = clamp01(o.p ?? 0);
  rr(g, 44, 360, w - 88, 12, 6);
  g.fillStyle = C.line;
  g.fill();
  rr(g, 44, 360, (w - 88) * Math.max(0.03, p), 12, 6);
  g.fillStyle = p >= 1 ? C.bad : C.blue;
  g.fill();
  if (p >= 1) {
    disc(g, w / 2, 486, 58, C.bad, 'check');
    T(g, 'Transfer berhasil', w / 2, 590, 30, '#ffffff', 800, 'center');
    T(g, 'Uang keluar dari rekening', w / 2, 624, 18, C.mute, 600, 'center');
  } else {
    rr(g, 44, 434, w - 88, 60, 30);
    g.fillStyle = C.blue;
    g.fill();
    T(g, 'Konfirmasi', w / 2, 472, 22, '#ffffff', 800, 'center');
    T(g, 'Tekan untuk mengirim', w / 2, 546, 18, C.mute, 600, 'center');
  }
}
/** The call has ended. o: name, sub. */
function ended(g, w, h, o) {
  bg(g, w, h, '#2a1513');
  statusBar(g, w);
  disc(g, w / 2, 250, 60, C.bad, 'phoneoff');
  T(g, 'Panggilan berakhir', w / 2, 372, 28, '#ffffff', 800, 'center');
  T(g, o.name, w / 2, 414, 24, C.mute, 700, 'center');
  T(g, o.sub, w / 2, 446, 18, C.mute, 600, 'center');
}
/** Calling back on the old number. o: name, sub, t, k (0 = dialling, 1 = connected). */
function calling(g, w, h, o) {
  const k = clamp01(o.k ?? 0);
  bg(g, w, h, k >= 1 ? '#12301f' : '#14283a');
  statusBar(g, w);
  const cy = 220;
  for (let i = 0; i < 2; i++) {
    const u = ((o.t ?? 0) * 0.8 + i * 0.5) % 1;
    g.strokeStyle = `rgba(63,191,127,${0.5 * (1 - u)})`;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(w / 2, cy, 68 + u * 42, 0, TAU);
    g.stroke();
  }
  avatar(g, w / 2, cy, 62, o.name);
  T(g, o.name, w / 2, 342, 42, '#ffffff', 800, 'center');
  T(g, o.sub, w / 2, 378, 24, C.good, 700, 'center');
  if (k >= 1) {
    wave(g, w / 2, 470, 260, 60, o.t ?? 0, '#ffffff');
    T(g, 'Terhubung', w / 2, 560, 24, C.good, 800, 'center');
  } else T(g, 'Menghubungi…', w / 2, 470, 22, C.mute, 600, 'center');
  disc(g, w / 2, 650, 48, C.bad, 'phoneoff');
}
/** The question only the family can answer. o: q1, q2. */
function ask(g, w, h, o) {
  bg(g, w, h, '#1d2433');
  statusBar(g, w);
  T(g, 'Pertanyaan keluarga', w / 2, 122, 26, '#ffffff', 800, 'center');
  disc(g, w / 2, 250, 66, C.warn);
  T(g, '?', w / 2, 284, 92, C.ink, 800, 'center');
  rr(g, 24, 372, w - 48, 150, 20);
  g.fillStyle = C.card;
  g.fill();
  TF(g, o.q1, w / 2, 432, 28, w - 80, '#ffffff', 800, 'center');
  T(g, o.q2, w / 2, 476, 20, C.mute, 600, 'center');
  T(g, 'Jangan diberikan ke siapa pun', w / 2, 592, 18, C.mute, 600, 'center');
}
/** What to do when the money is already gone. */
function bank(g, w, h) {
  bg(g, w, h, '#2b1d12');
  statusBar(g, w);
  T(g, 'Sudah terlanjur transfer?', w / 2, 114, 22, '#ffffff', 800, 'center');
  rr(g, 24, 150, w - 48, 150, 20);
  g.fillStyle = C.card;
  g.fill();
  disc(g, 78, 225, 32, C.warn, 'bank', C.ink);
  T(g, 'Hubungi bank', 128, 218, 28, '#ffffff', 800);
  T(g, 'Minta blokir transaksi', 128, 250, 17, C.mute, 600);
  rr(g, 24, 326, w - 48, 200, 20);
  g.fillStyle = C.card;
  g.fill();
  disc(g, 78, 396, 30, C.blue, 'phone');
  T(g, 'Kontak OJK', 128, 388, 22, C.mute, 700);
  T(g, '157', 128, 478, 84, '#ffffff', 800);
  T(g, 'Lapor ke IASC', w / 2, 590, 26, '#ffffff', 800, 'center');
  T(g, 'iasc.ojk.go.id', w / 2, 626, 20, C.blue, 700, 'center', MONO);
}
/** A voice on the line: whose is it? o: t. */
function who(g, w, h, o) {
  bg(g, w, h, '#231a2e');
  statusBar(g, w);
  T(g, 'Suara di telepon', w / 2, 122, 26, '#ffffff', 800, 'center');
  wave(g, w / 2, 290, 290, 120, o.t ?? 0, '#ffffff', 30);
  disc(g, w / 2, 474, 58, C.warn);
  T(g, '?', w / 2, 504, 80, C.ink, 800, 'center');
  T(g, 'Suara siapa ini?', w / 2, 598, 30, '#ffffff', 800, 'center');
  T(g, 'Bisa jadi bukan pemiliknya', w / 2, 634, 18, C.mute, 600, 'center');
}
/** The locked phone. */
function lock(g, w, h) {
  bg(g, w, h, '#101826', '#05070a');
  statusBar(g, w);
  drawIcon(g, 'lock', w / 2, 236, 96, '#ffffff');
  T(g, '21.47', w / 2, 420, 88, '#ffffff', 800, 'center');
  T(g, 'Terkunci', w / 2, 474, 26, C.mute, 700, 'center');
  T(g, 'Tidak ada akses', w / 2, 510, 20, C.mute, 600, 'center');
}
/** The real person, on the old number. o: name, sub, t. */
function ok(g, w, h, o) {
  bg(g, w, h, '#12301f');
  statusBar(g, w);
  avatar(g, w / 2, 214, 62, o.name);
  T(g, o.name, w / 2, 338, 42, '#ffffff', 800, 'center');
  T(g, o.sub, w / 2, 374, 24, C.good, 700, 'center');
  wave(g, w / 2, 468, 260, 60, o.t ?? 0, '#ffffff');
  disc(g, w / 2, 612, 48, C.good, 'check');
}
/**
 * Screen of the phone (360 x 776). o.mode: ring, talk, transfer, end, calling, ask, bank, who, lock,
 * ok, off.
 */
export function drawPhone(g, w, h, o = {}) {
  const mode = o.mode || 'off';
  if (mode === 'off') {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
  } else if (mode === 'ring') ring(g, w, h, o);
  else if (mode === 'talk') talk(g, w, h, o);
  else if (mode === 'transfer') transfer(g, w, h, o);
  else if (mode === 'end') ended(g, w, h, o);
  else if (mode === 'calling') calling(g, w, h, o);
  else if (mode === 'ask') ask(g, w, h, o);
  else if (mode === 'bank') bank(g, w, h);
  else if (mode === 'who') who(g, w, h, o);
  else if (mode === 'lock') lock(g, w, h);
  else if (mode === 'ok') ok(g, w, h, o);
}

// ------------------------------------------------------------------ the laptop (960 x 600)
function lTop(g, w, title, sub) {
  g.fillStyle = '#0f1319';
  g.fillRect(0, 0, w, 64);
  T(g, title, 36, 42, 26, '#ffffff', 800);
  if (sub) T(g, sub, w - 36, 42, 18, C.mute, 600, 'right');
}
/** A social feed: a public video, its soundtrack and the voice messages of the account. o: sel (0..1). */
function lvideo(g, w, h, o) {
  bg(g, w, h, '#161b24', '#0b0e13');
  lTop(g, w, 'Beranda', 'Video publik');
  const vx = 36;
  const vy = 92;
  const vw = 540;
  const vh = 330;
  g.save();
  rr(g, vx, vy, vw, vh, 18);
  g.clip();
  g.fillStyle = '#22303c';
  g.fillRect(vx, vy, vw, vh);
  // a person: head and shoulders
  g.fillStyle = '#c9d3dc';
  g.beginPath();
  g.arc(vx + vw / 2, vy + 118, 54, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(vx + vw / 2, vy + vh + 30, 150, 150, 0, Math.PI, 0);
  g.fill();
  g.restore();
  g.fillStyle = 'rgba(0,0,0,0.5)';
  g.beginPath();
  g.arc(vx + vw / 2, vy + vh / 2, 40, 0, TAU);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(vx + vw / 2 - 12, vy + vh / 2 - 18);
  g.lineTo(vx + vw / 2 + 20, vy + vh / 2);
  g.lineTo(vx + vw / 2 - 12, vy + vh / 2 + 18);
  g.closePath();
  g.fill();
  // the soundtrack with the selected clip
  const wy = vy + vh + 24;
  const wh = 104;
  rr(g, vx, wy, vw, wh, 14);
  g.fillStyle = C.card;
  g.fill();
  const n = 54;
  const bw = (vw - 32) / n;
  const s0 = 0.3;
  const s1 = s0 + 0.36 * clamp01(o.sel ?? 1);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const bh = 8 + (wh - 30) * clip(i, 1.3);
    g.fillStyle = u >= s0 && u <= s1 ? C.warn : '#5b6472';
    rr(g, vx + 16 + i * bw, wy + wh / 2 - bh / 2, bw - 4, bh, 3);
    g.fill();
  }
  // the bracket and its label
  const bx0 = vx + 16 + s0 * (vw - 32);
  const bx1 = vx + 16 + s1 * (vw - 32);
  g.strokeStyle = C.warn;
  g.lineWidth = 4;
  rr(g, bx0 - 4, wy + 6, bx1 - bx0 + 8, wh - 12, 8);
  g.stroke();
  rr(g, bx0 - 4, wy + wh + 10, 176, 40, 20);
  g.fillStyle = C.warn;
  g.fill();
  T(g, '3–10 detik', bx0 + 84, wy + wh + 38, 22, C.ink, 800, 'center');
  // the account and its voice messages
  const rx = 612;
  const rw = w - rx - 36;
  rr(g, rx, 92, rw, 150, 18);
  g.fillStyle = C.card;
  g.fill();
  avatar(g, rx + 62, 150, 38, 'A');
  T(g, 'akun_kamu', rx + 116, 146, 26, '#ffffff', 800);
  T(g, 'Video dan pesan suara', rx + 116, 178, 17, C.mute, 600);
  T(g, 'Publik', rx + 116, 214, 17, C.good, 700);
  [
    ['Video', 'video', C.warn],
    ['Pesan suara', 'mic', C.blue],
  ].forEach(([s, ic, col], i) => {
    const y = 266 + i * 136;
    rr(g, rx, y, rw, 118, 18);
    g.fillStyle = C.card;
    g.fill();
    disc(g, rx + 56, y + 59, 30, col, ic, C.ink);
    T(g, s, rx + 104, y + 50, 26, '#ffffff', 800);
    wave(g, rx + rw - 96, y + 76, 150, 34, i * 1.7, '#8b95a5', 16, i);
  });
}
/** The cloning tool: the original voice and the copy that grows into it. o: p (0..1), k1, k2, t. */
function lclone(g, w, h, o) {
  bg(g, w, h, '#1b1730', '#0b0e13');
  lTop(g, w, 'Kloning suara AI', 'Proses otomatis');
  const p = clamp01(o.p ?? 0);
  const px = 36;
  const pw = w - 72;
  const ph = 150;
  const n = 64;
  const bw = (pw - 48) / n;
  [
    ['SUARA ASLI', '#ffffff', 0],
    ['TIRUAN AI', C.warn, 1],
  ].forEach(([lab, col, j]) => {
    const y = 92 + j * (ph + 22);
    rr(g, px, y, pw, ph, 18);
    g.fillStyle = C.card;
    g.fill();
    T(g, lab, px + 24, y + 40, 22, j ? C.warn : C.mute, 800);
    for (let i = 0; i < n; i++) {
      const a0 = clip(i, 0.4);
      const noise = Math.abs(Math.sin(i * 7.3 + (o.t ?? 0) * 3) * 0.5 + Math.sin(i * 3.1) * 0.5);
      const a = j === 0 ? a0 : a0 * p + noise * (1 - p) * 0.8;
      const bh = 6 + (ph - 80) * a;
      g.fillStyle = col;
      rr(g, px + 24 + i * bw, y + 96 - bh / 2, bw - 4, bh, 3);
      g.fill();
    }
  });
  const y = 448;
  rr(g, px, y, pw, 14, 7);
  g.fillStyle = C.line;
  g.fill();
  rr(g, px, y, pw * Math.max(0.03, p), 14, 7);
  g.fillStyle = p >= 1 ? C.good : C.warn;
  g.fill();
  T(g, p >= 1 ? 'Tiruan siap' : 'Membuat tiruan…', px, y + 62, 28, '#ffffff', 800);
  [
    ['Intonasi', o.k1],
    ['Gaya bicara', o.k2],
  ].forEach(([s, k], i) => {
    const cw = 200;
    const x = w - 36 - (2 - i) * (cw + 16);
    const on = clamp01(k ?? 0) > 0.5;
    rr(g, x, y + 32, cw, 48, 24);
    g.fillStyle = on ? C.good : C.card;
    g.fill();
    T(g, s, x + cw / 2, y + 64, 22, on ? C.ink : C.mute, 800, 'center');
  });
}
/** The report of the OJK / IASC. o: n (count), b1, b2 (bars, 0..1), m1..m4 (modus rows, 0..1). */
function lreports(g, w, h, o) {
  bg(g, w, h, '#13202e', '#0b0e13');
  lTop(g, w, 'Laporan penipuan berbasis AI', 'OJK · IASC');
  T(g, 'Laporan masuk', 36, 112, 20, C.mute, 700);
  const num = Math.round(o.n ?? 0);
  T(g, String(num).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), 36, 206, 104, '#ffffff', 800);
  T(g, '22 Nov 2024 – 30 Jun 2026', 36, 248, 20, C.mute, 600);
  // the two periods
  const by = 452;
  g.fillStyle = C.line;
  g.fillRect(36, by, 420, 3);
  const h1 = 12 * clamp01(o.b1 ?? 0);
  const h2 = 150 * clamp01(o.b2 ?? 0);
  rr(g, 96, by - h1, 90, Math.max(h1, 1), 4);
  g.fillStyle = C.warn;
  g.fill();
  rr(g, 286, by - h2, 90, Math.max(h2, 1), 6);
  g.fillStyle = C.blue;
  g.fill();
  if ((o.b1 ?? 0) > 0.5) T(g, '13', 141, by - h1 - 12, 28, C.warn, 800, 'center');
  if ((o.b2 ?? 0) > 0.3) T(g, '1.366', 331, by - h2 - 12, 30, '#ffffff', 800, 'center');
  T(g, 'Akhir 2024', 141, by + 36, 19, C.mute, 700, 'center');
  T(g, '2025 – H1 2026', 331, by + 36, 19, C.mute, 700, 'center');
  // the modus that were reported
  const rx = 520;
  T(g, 'Modus yang dilaporkan', rx, 112, 20, C.mute, 700);
  [
    ['Deepfake tokoh publik', 'mask', o.m1],
    ['Suara tiruan', 'wave', o.m2],
    ['Robot trading AI', 'gear', o.m3],
    ['Belanja online', 'card', o.m4],
  ].forEach(([s, ic, k], i) => {
    const y = 136 + i * 72;
    const on = clamp01(k ?? 0) > 0.5;
    rr(g, rx, y, w - rx - 36, 58, 14);
    g.fillStyle = on ? '#1d3350' : C.card;
    g.fill();
    disc(g, rx + 32, y + 29, 15, on ? C.blue : '#3a4150', ic, on ? C.ink : '#c9d0da');
    T(g, s, rx + 62, y + 37, 22, '#ffffff', 700);
  });
  T(g, 'Sumber: OJK / IASC', w - 36, h - 26, 16, C.mute, 600, 'right');
}
/** The scammer's script. o: k1..k3 (the three stories), sec (countdown), t, name. */
function lscript(g, w, h, o) {
  bg(g, w, h, '#2a1414', '#0b0e13');
  lTop(g, w, 'Skrip panggilan', 'Nomor baru');
  [
    ['Kecelakaan', o.k1],
    ['Ponsel rusak', o.k2],
    ['Rekening terblokir', o.k3],
  ].forEach(([s, k], i) => {
    const y = 96 + i * 92;
    const on = clamp01(k ?? 0) > 0.5;
    rr(g, 36, y, 520, 76, 16);
    g.fillStyle = C.card;
    g.fill();
    rr(g, 58, y + 20, 36, 36, 8);
    g.strokeStyle = on ? C.bad : '#4a515e';
    g.lineWidth = 3;
    g.stroke();
    if (on) {
      rr(g, 64, y + 26, 24, 24, 5);
      g.fillStyle = C.bad;
      g.fill();
    }
    T(g, s, 116, y + 49, 29, '#ffffff', 800);
  });
  rr(g, 592, 96, 332, 260, 20);
  g.fillStyle = '#3a1512';
  g.fill();
  T(g, 'TRANSFER SEKARANG', 758, 148, 23, '#ffb3a8', 800, 'center');
  const s = Math.max(0, Math.ceil(o.sec ?? 60));
  T(g, `00:${String(s).padStart(2, '0')}`, 758, 268, 96, '#ffffff', 800, 'center', MONO);
  T(g, 'Rekening baru', 758, 324, 22, '#ffb3a8', 700, 'center');
  rr(g, 36, 392, 888, 164, 20);
  g.fillStyle = C.card;
  g.fill();
  avatar(g, 104, 474, 42, o.name);
  T(g, 'Menampilkan sebagai', 168, 452, 18, C.mute, 600);
  T(g, o.name || 'ANAK', 168, 502, 46, '#ffffff', 800);
  T(g, 'Suara: tiruan AI', 168, 534, 18, '#ff9d90', 700);
  wave(g, 690, 474, 380, 84, o.t ?? 0, '#ff8a7a', 40);
}
/** The advice of the OJK: check through another channel. o: k (0..1 over the three chips). */
function lverify(g, w, h, o) {
  bg(g, w, h, '#12261f', '#0b0e13');
  lTop(g, w, 'Verifikasi lewat jalur lain', 'Pesan OJK');
  disc(g, 132, 206, 62, C.good, 'check', C.ink);
  T(g, 'Jangan percaya tampilan', 222, 196, 38, '#ffffff', 800);
  T(g, 'Periksa dulu lewat nomor atau jalur yang biasa', 222, 236, 20, C.mute, 600);
  [
    ['Suara', 'wave'],
    ['Foto', 'photo'],
    ['Video', 'video'],
  ].forEach(([s, ic], i) => {
    const x = 36 + i * 300;
    const on = clamp01((o.k ?? 0) * 3 - i) > 0.5;
    rr(g, x, 316, 280, 224, 20);
    g.fillStyle = C.card;
    g.fill();
    disc(g, x + 62, 388, 36, on ? C.bad : '#3a4150', ic, on ? '#ffffff' : '#c9d0da');
    T(g, s, x + 116, 402, 38, '#ffffff', 800);
    T(g, 'Bisa direkayasa', x + 26, 500, 24, on ? '#ff9d90' : C.mute, 700);
  });
}
/**
 * Screen of the laptop (960 x 600). o.mode: video, clone, reports, script, verify, off.
 */
export function drawLaptop(g, w, h, o = {}) {
  const mode = o.mode || 'off';
  if (mode === 'off') {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
  } else if (mode === 'video') lvideo(g, w, h, o);
  else if (mode === 'clone') lclone(g, w, h, o);
  else if (mode === 'reports') lreports(g, w, h, o);
  else if (mode === 'script') lscript(g, w, h, o);
  else if (mode === 'verify') lverify(g, w, h, o);
}
