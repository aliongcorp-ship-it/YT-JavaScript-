// Self-contained 2D renderer. Design space 1080x1920, output 1440x2560.
//   node render.mjs --shard i --shards n   -> studio/out/seg_i.mp4 (+ events.json from shard 0)
//   node render.mjs --stills t1,t2,... --out dir
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../..');
const OUT = path.join(ROOT, 'out');
const VO = JSON.parse(readFileSync(path.join(DIR, 'vo/vo.json'), 'utf8'));
for (const [fam, pkg, w] of [['J', 'plus-jakarta-sans', [500, 600, 700, 800]], ['M', 'jetbrains-mono', [500, 700, 800]]]) {
  for (const n of w) {
    const f = path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${n}-normal.woff2`);
    if (!GlobalFonts.registerFromPath(f, `${fam}${n}`)) throw new Error('font ' + f);
  }
}

const W = 1440, H = 2560, S = W / 1080, FPS = VO.fps, TOTAL = VO.total;
const canvas = createCanvas(W, H);
const g = canvas.getContext('2d');
const AMB = '#F6A431', CREAM = '#EFE9DF', MUTE = '#9A948C', RED = '#F0553A', TEAL = '#37C2A4', BLUE = '#4C9BFF';

// ---------------------------------------------------------------- timing
const SENT = {};
for (const c of VO.chapters) for (const s of c.sentences) SENT[s.id] = s;
const st = (id) => SENT[id].start, en = (id) => SENT[id].end;
const wt = (id, word, nth = 0) => {
  const hit = SENT[id].units.filter((u) => u.show.toLowerCase().replace(/[^a-z0-9-]/g, '') === word.toLowerCase());
  if (!hit[nth]) throw new Error(`word ${word} not in ${id}`);
  return hit[nth].s;
};

// ---------------------------------------------------------------- helpers
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const inn = (t, t0, d = 0.5) => ease((t - t0) / d);
const out = (t, t1, d = 0.3) => 1 - smooth((t - t1) / d);
const lerp = (a, b, k) => a + (b - a) * k;
const TAU = Math.PI * 2;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const STARS = Array.from({ length: 170 }, () => [rnd() * 1080, rnd() * 1920, 0.6 + rnd() * 1.8, rnd() * TAU]);

function alpha(a, fn) { if (a <= 0.004) return; g.save(); g.globalAlpha *= clamp(a); fn(); g.restore(); }
function at(x, y, s, rot, fn) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); fn(); g.restore(); }
// entrance: fade + rise
function rise(t, t0, fn, dy = 34, d = 0.55) { const k = inn(t, t0, d); alpha(k, () => { g.translate(0, (1 - k) * dy); fn(k); }); }
function rr(x, y, w, h, r, fill, stroke, lw = 2) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function shadow(c, b, y = 0) { g.shadowColor = c; g.shadowBlur = b * S; g.shadowOffsetY = y * S; }
function card(x, y, w, h, r = 22, fill = 'rgba(14,17,24,0.92)', stroke = 'rgba(255,255,255,0.10)') {
  g.save(); shadow('rgba(0,0,0,0.55)', 36, 16); rr(x, y, w, h, r, fill); g.restore();
  rr(x, y, w, h, r, null, stroke, 1.5);
}
function text(str, x, y, size, color = CREAM, { w = 700, f = 'J', al = 'center', ls = 0, glow = 0 } = {}) {
  g.save();
  g.font = `${size}px ${f}${w}`; g.fillStyle = color; g.textAlign = al; g.textBaseline = 'alphabetic';
  g.letterSpacing = `${ls}px`;
  if (glow) shadow(color, glow);
  g.fillText(str, x + (al === 'center' ? ls / 2 : 0), y);
  g.restore();
}
function tw(str, size, w = 700, f = 'J', ls = 0) { g.save(); g.font = `${size}px ${f}${w}`; g.letterSpacing = `${ls}px`; const m = g.measureText(str).width; g.restore(); return m; }
function chip(str, x, y, color = AMB, size = 27) {
  const w = tw(str, size, 700, 'J', 3) + 66;
  card(x - w / 2, y - size, w, size * 2, 10);
  g.fillStyle = color; g.beginPath(); g.arc(x - w / 2 + 26, y, 7, 0, TAU); g.fill();
  text(str, x + 14, y + size * 0.36, size, CREAM, { ls: 3 });
}
function eyebrow(str, y, color = AMB) {
  const w = tw(str, 27, 700, 'J', 7) / 2;
  text(str, 540, y, 27, color, { ls: 7 });
  g.strokeStyle = color; g.lineWidth = 2;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(540 + s * (w + 22), y - 9); g.lineTo(540 + s * (w + 70), y - 9); g.stroke(); }
}
function circle(x, y, r, fill, stroke, lw = 2) {
  g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function radial(x, y, r, c0, c1 = 'rgba(0,0,0,0)') {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function vgrad(y0, y1, stops) { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; }
function sky(top, mid, bottom, glowC, gy = 700) {
  g.fillStyle = vgrad(0, 1920, [[0, top], [0.5, mid], [1, bottom]]); g.fillRect(0, 0, 1080, 1920);
  radial(540, gy, 720, glowC);
}
function stars(t, a = 1) {
  for (const [x, y, r, p] of STARS) {
    g.fillStyle = `rgba(255,236,208,${a * (0.18 + 0.22 * Math.sin(t * 1.3 + p))})`;
    g.beginPath(); g.arc(x, (y - t * (2 + r * 2) + 1920 * 3) % 1920, r, 0, TAU); g.fill();
  }
}

// ---------------------------------------------------------------- objects
function satellite(x, y, s, rot = 0) {
  at(x, y, s, rot, () => {
    g.fillStyle = '#8b8f98'; g.fillRect(-150, -5, 300, 10);
    for (const side of [-1, 1]) {
      const px = side < 0 ? -240 : 82;
      rr(px, -52, 158, 104, 6, '#c9cdd4');
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
        const cx = px + 6 + i * 37.5, cy = -46 + j * 47;
        const gr = g.createLinearGradient(cx, cy, cx + 34, cy + 44); gr.addColorStop(0, '#3567b8'); gr.addColorStop(1, '#14264f');
        g.fillStyle = gr; g.fillRect(cx, cy, 34, 44);
      }
    }
    const b = g.createLinearGradient(-60, -70, 60, 70); b.addColorStop(0, '#ffe2a0'); b.addColorStop(0.5, '#d99a35'); b.addColorStop(1, '#8a5a18');
    rr(-62, -70, 124, 140, 16, b);
    g.strokeStyle = 'rgba(80,50,10,0.45)'; g.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(-62, i * 34); g.lineTo(62, i * 34 + 8); g.stroke(); }
    rr(-34, -96, 68, 30, 8, '#cfd3da'); g.fillStyle = '#9aa0aa'; g.fillRect(-4, -128, 8, 34); circle(0, -132, 9, RED);
    g.fillStyle = '#9aa0aa'; g.fillRect(-6, 68, 12, 26);
    g.beginPath(); g.ellipse(0, 100, 56, 20, 0, 0, TAU); g.fillStyle = '#e8eaee'; g.fill();
    g.beginPath(); g.ellipse(0, 104, 40, 12, 0, 0, TAU); g.fillStyle = '#b9bec8'; g.fill();
    circle(0, 126, 8, AMB);
  });
}
function mapArt(x, y, w, h, r, t, color = true) {
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
  g.fillStyle = color ? '#14222c' : '#1b1e24'; g.fillRect(x, y, w, h);
  let k = 12345; const q = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 46; i++) rr(x + q() * w, y + q() * h, 40 + q() * 90, 30 + q() * 70, 8, color ? (i % 7 === 0 ? '#1d3a30' : '#1b2d39') : '#23272e');
  if (color) { g.strokeStyle = '#1e4f68'; g.lineWidth = 46; g.beginPath(); g.moveTo(x - 30, y + h * 0.78); g.bezierCurveTo(x + w * 0.3, y + h * 0.62, x + w * 0.6, y + h * 0.95, x + w + 30, y + h * 0.7); g.stroke(); }
  g.lineCap = 'round';
  const roads = [[0, 0.22, 1, 0.3, 16], [0, 0.55, 1, 0.45, 26], [0.22, 0, 0.3, 1, 18], [0.72, 0, 0.62, 1, 14], [0, 0.9, 0.8, 0, 10]];
  for (const [x0, y0, x1, y1, lw] of roads) {
    g.strokeStyle = color ? '#4a6274' : '#3a3f48'; g.lineWidth = lw; g.beginPath(); g.moveTo(x + x0 * w, y + y0 * h); g.lineTo(x + x1 * w, y + y1 * h); g.stroke();
  }
  g.restore();
}
function dot(x, y, t, s = 1) {
  const p = (t * 0.7) % 1;
  circle(x, y, s * (22 + p * 70), `rgba(76,155,255,${0.30 * (1 - p)})`);
  circle(x, y, s * 25, '#fff'); circle(x, y, s * 18, BLUE);
}
function phone(x, y, w, h, screen) {
  g.save(); shadow('rgba(0,0,0,0.7)', 60, 26); rr(x, y, w, h, w * 0.12, '#22252d'); g.restore();
  rr(x, y, w, h, w * 0.12, null, '#565b67', 3);
  g.save(); g.beginPath(); g.roundRect(x + 14, y + 14, w - 28, h - 28, w * 0.095); g.clip();
  g.fillStyle = '#0b0e14'; g.fillRect(x, y, w, h); screen(x + 14, y + 14, w - 28, h - 28); g.restore();
  rr(x + w / 2 - w * 0.13, y + 28, w * 0.26, w * 0.055, 20, '#05060a');
}
function pin(x, y, col, label) {
  circle(x, y, 40, 'rgba(10,12,18,0.95)', col, 4); satellite(x, y - 3, 0.13);
  text(label, x, y - 56, 26, col, { w: 800, ls: 2 });
}
function check(x, y, s, col) { g.strokeStyle = col; g.lineWidth = s * 0.24; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - s / 2, y); g.lineTo(x - s / 8, y + s * 0.38); g.lineTo(x + s / 2, y - s * 0.38); g.stroke(); }
function stamp(t, t0, str, x, y, size = 62) {
  const k = inn(t, t0, 0.35);
  alpha(k, () => at(x, y, 1.25 - 0.25 * k, -0.09, () => {
    const w = tw(str, size, 800, 'J', 4) + 60;
    rr(-w / 2, -size * 0.85, w, size * 1.5, 12, 'rgba(24,8,6,0.93)', RED, 6);
    text(str, 0, size * 0.24, size, RED, { w: 800, ls: 4 });
  }));
}

// ---------------------------------------------------------------- scenes
function s1(t) {
  sky('#0b0d18', '#171523', '#05060a', 'rgba(150,80,40,0.30)', 620); stars(t);
  [['#1a1622', 1010, 90, 0.9], ['#120f19', 1130, 70, 2.3], ['#0a090f', 1260, 60, 4.1]].forEach(([c, y, a, p]) => {
    g.fillStyle = c; g.beginPath(); g.moveTo(0, 1920);
    for (let x = 0; x <= 1080; x += 20) g.lineTo(x, y + a * Math.sin(x / 190 + p) + 24 * Math.sin(x / 57 + p * 3));
    g.lineTo(1080, 1920); g.fill();
  });
  rise(t, 0, () => eyebrow('JAUH DARI SINYAL', 205), 16, 0.4);
  const bob = Math.sin(t * 1.4) * 6;
  at(0, bob, 1, 0, () => {
    phone(290, 260, 500, 880, (x, y, w, h) => {
      mapArt(x, y, w, h, 0, t);
      const k = smooth(t / (en('a2') + 0.5));
      const px = lerp(x + 110, x + 330, k), py = lerp(y + h * 0.536, y + h * 0.470, k);
      dot(px, py, t);
      rr(x + 24, y + 74, w - 48, 74, 16, 'rgba(12,14,20,0.94)');
      text('Tidak ada layanan', x + w / 2, y + 122, 30, RED, { w: 700 });
      rr(x + 24, y + h - 130, w - 48, 100, 18, 'rgba(12,14,20,0.94)');
      text('LOKASI KAMU', x + w / 2, y + h - 92, 22, MUTE, { ls: 5 });
      text('Posisi ditemukan', x + w / 2, y + h - 52, 32, CREAM, { w: 800 });
    });
  });
  rise(t, wt('a1', 'kuota'), () => chip('KUOTA 0 MB', 310, 1230, RED, 30));
  rise(t, wt('a1', 'sinyal'), () => chip('SINYAL HILANG', 750, 1230, RED, 30));
  stamp(t, wt('a2', 'kok'), 'KOK BISA?', 540, 700, 82);
}

function earth(cx, cy, r, t) {
  radial(cx, cy, r * 1.7, 'rgba(80,150,255,0.35)');
  const gr = g.createRadialGradient(cx - r * 0.45, cy - r * 0.45, r * 0.1, cx, cy, r);
  gr.addColorStop(0, '#3f88c5'); gr.addColorStop(0.65, '#1b4a7a'); gr.addColorStop(1, '#0a1c36');
  circle(cx, cy, r, gr);
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.clip();
  g.fillStyle = 'rgba(92,150,100,0.85)';
  const lands = [[0, -60, 90, 60], [90, 10, 60, 100], [230, -90, 110, 55], [300, 80, 70, 70], [420, -10, 100, 80], [520, 110, 80, 40], [140, 150, 50, 35]];
  for (const [lx, ly, a, b] of lands) {
    const x = ((lx + t * 18) % 640) - 320;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(cx + x + Math.cos(i * 2.1) * a * 0.5, cy + ly + Math.sin(i * 1.7) * b * 0.55, a * 0.45, b * 0.42, i, 0, TAU); g.fill(); }
  }
  const sh = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); sh.addColorStop(0.4, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,10,0.7)');
  g.fillStyle = sh; g.fillRect(cx - r, cy - r, r * 2, r * 2); g.restore();
}
function orbits(cx, cy, t, front, a) {
  for (let i = 0; i < 6; i++) {
    const rot = (i / 6) * Math.PI + 0.12;
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.strokeStyle = `rgba(246,164,49,${0.30 * a})`; g.lineWidth = 2;
    g.beginPath(); g.ellipse(0, 0, 420, 125, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); g.stroke();
    for (let j = 0; j < 2; j++) {
      const an = (t * 0.35 + i * 1.3 + j * Math.PI) % TAU;
      if ((an < Math.PI) === front) { const x = Math.cos(an) * 420, y = Math.sin(an) * 125; alpha(a, () => satellite(x, y, front ? 0.17 : 0.13, -rot)); }
    }
    g.restore();
  }
}
function s2(t) {
  sky('#06070d', '#0c1020', '#05060a', 'rgba(60,90,170,0.22)', 830); stars(t, 1.3);
  const a = inn(t, st('b1') - 0.4, 0.9);
  orbits(540, 830, t, false, a); earth(540, 830, 230 * (0.9 + 0.1 * a), t); orbits(540, 830, t, true, a);
  rise(t, wt('b1', 'gps') - 0.15, () => {
    g.save(); g.font = '210px J800'; g.textAlign = 'center'; g.fillStyle = vgrad(170, 330, [[0.2, CREAM], [1, AMB]]); shadow('rgba(246,164,49,0.5)', 30); g.fillText('GPS', 540, 330); g.restore();
    g.fillStyle = AMB; g.fillRect(350, 358, 380, 4);
    text('GLOBAL POSITIONING SYSTEM', 540, 408, 28, CREAM, { ls: 6 });
  });
  const stat = (x, big, small, t0) => rise(t, t0, () => {
    card(x, 1225, 440, 150);
    const k = ease((t - t0) / 0.9);
    text(big(k), x + 220, 1312, 78, AMB, { w: 800, f: 'M', glow: 14 });
    text(small, x + 220, 1353, 25, MUTE, { ls: 5 });
  });
  stat(80, (k) => '±' + Math.round(31 * k), 'SATELIT AKTIF', wt('b2', '31') - 0.2);
  stat(560, (k) => Math.round(20200 * k).toLocaleString('id-ID'), 'KM DI ATAS BUMI', wt('b2', '20200') - 0.2);
}

function s3(t) {
  sky('#0a0a18', '#1a1430', '#08070d', 'rgba(130,80,160,0.22)', 700); stars(t);
  const fy = Math.sin(t * 1.2) * 8;
  for (let i = 0; i < 6; i++) {
    const p = (t * 0.45 + i / 6) % 1, r = 80 + p * 760;
    g.strokeStyle = `rgba(246,164,49,${0.45 * (1 - p)})`; g.lineWidth = 4;
    g.beginPath(); g.arc(540, 420, r, Math.PI * 0.28, Math.PI * 0.72); g.stroke();
  }
  eyebrow('SIARAN DARI ORBIT', 205);
  rise(t, st('c_1') - 0.3, () => satellite(540, 390 + fy, 1.25), -40);
  rise(t, wt('c_1', 'dua') - 0.3, () => {
    card(150, 600, 780, 250);
    text('PESAN SATELIT #07', 195, 655, 24, AMB, { al: 'left', ls: 5, w: 800 });
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(195, 678, 690, 2);
    rise(t, wt('c_1', 'posisinya') - 0.15, () => { text('POSISI', 195, 740, 30, MUTE, { al: 'left', ls: 4 }); text('X  Y  Z  orbit', 885, 740, 34, CREAM, { f: 'M', w: 700, al: 'right' }); }, 14);
    rise(t, wt('c_1', 'jam') - 0.15, () => { text('JAM KIRIM', 195, 812, 30, MUTE, { al: 'left', ls: 4 }); text('07:15:' + (42 + (t % 10) / 1000).toFixed(6).padStart(9, '0').replace('.', ','), 885, 812, 34, AMB, { f: 'M', w: 700, al: 'right' }); }, 14);
  });
  rise(t, st('c_1'), () => {
    phone(420, 900, 240, 330, (x, y, w, h) => { mapArt(x, y, w, h, 0, t); dot(x + w / 2, y + h / 2 + 10, t, 0.8); });
  });
  rise(t, wt('c_2', 'mendengarkan') - 0.2, () => { chip('HANYA', 230, 1040, TEAL, 30); chip('MENERIMA', 230, 1115, TEAL, 30); });
  rise(t, wt('c_2', 'tidak') - 0.1, () => { chip('TIDAK', 850, 1040, RED, 30); chip('MENGIRIM', 850, 1115, RED, 30); });
  rise(t, wt('c_2', 'kuota') - 0.3, () => {
    card(250, 1265, 580, 96, 18, 'rgba(12,30,28,0.95)', 'rgba(55,194,164,0.5)');
    text('KUOTA TERPAKAI', 290, 1325, 28, CREAM, { al: 'left', ls: 4 });
    text('0 KB', 790, 1328, 44, TEAL, { al: 'right', f: 'M', w: 800, glow: 12 });
  });
}

function s4(t) {
  sky('#090b14', '#111a2a', '#06070b', 'rgba(70,110,150,0.20)', 700); stars(t, 0.6);
  const sw = wt('d2', 'waktunya') - 0.35;
  alpha(out(t, sw - 0.3), () => {
    text('WAKTU TEMPUH SINYAL', 90, 210, 26, MUTE, { al: 'left', ls: 5 });
    text('Waktu jadi jarak', 90, 275, 54, CREAM, { al: 'left', w: 800 });
    const A = [240, 480], B = [820, 880];
    g.save(); g.setLineDash([4, 16]); g.lineCap = 'round'; g.strokeStyle = 'rgba(246,164,49,0.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(A[0] + 70, A[1] + 50); g.lineTo(B[0] - 40, B[1] - 40); g.stroke(); g.restore();
    const p = (t * 0.8) % 1, px = lerp(A[0] + 70, B[0] - 40, p), py = lerp(A[1] + 50, B[1] - 40, p);
    radial(px, py, 70, 'rgba(255,200,110,0.9)'); circle(px, py, 11, '#fff3d8');
    satellite(A[0], A[1], 0.72, 0.6);
    phone(775, 840, 170, 280, (x, y, w, h) => { mapArt(x, y, w, h, 0, t); dot(x + w / 2, y + h / 2, t, 0.6); });
    rise(t, wt('d1', 'cahaya') - 0.25, () => { card(560, 450, 440, 150); text('KECEPATAN CAHAYA', 780, 503, 23, MUTE, { ls: 4 }); text('±300.000 km/dtk', 780, 565, 40, AMB, { f: 'M', w: 800 }); });
    rise(t, wt('d1', 'jarak') - 0.4, () => {
      card(90, 1180, 900, 160);
      text('CARA HP MENGHITUNGNYA', 130, 1228, 22, AMB, { al: 'left', ls: 5, w: 800 });
      text('Jarak = kecepatan cahaya × waktu tempuh', 540, 1300, 38, CREAM, { w: 800 });
    });
  });
  alpha(inn(t, sw, 0.4), () => {
    eyebrow('JAM MELESET SEDIKIT SAJA', 260, RED);
    text('0,000001', 540, 520, 170, AMB, { f: 'M', w: 800, glow: 28 });
    text('DETIK  (sepersejuta)', 540, 600, 32, MUTE, { ls: 5 });
    rise(t, wt('d2', 'jaraknya') - 0.2, () => {
      card(130, 700, 820, 340, 28, 'rgba(32,13,13,0.95)', 'rgba(240,85,58,0.55)');
      text('JARAKNYA SALAH', 540, 775, 28, CREAM, { ls: 7 });
      text(Math.round(300 * ease((t - wt('d2', 'jaraknya')) / 0.9)) + ' m', 540, 945, 170, RED, { w: 800, glow: 24 });
      const k = ease((t - wt('d2', 'jaraknya')) / 0.9);
      g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(200, 985, 680, 10); g.fillStyle = RED; g.fillRect(200, 985, 680 * k, 10);
    });
    rise(t, wt('d2', '300') + 0.2, () => chip('SEKITAR 3 LAPANGAN BOLA', 540, 1150, RED, 30));
  });
}

function s5(t) {
  sky('#08090f', '#10151f', '#06070b', 'rgba(150,100,40,0.18)', 650);
  const X = 60, Y = 180, Wd = 960, Hd = 960, P = [545, 660];
  card(X, Y, Wd, Hd, 36, '#0e141c');
  mapArt(X + 6, Y + 6, Wd - 12, Hd - 12, 32, t, false);
  g.save(); g.beginPath(); g.roundRect(X + 6, Y + 6, Wd - 12, Hd - 12, 32); g.clip();
  const sats = [[250, 400, AMB, 'SATELIT 1', wt('e1', 'pertama')], [860, 480, TEAL, 'SATELIT 2', wt('e1', 'kedua')], [430, 1010, BLUE, 'SATELIT 3', wt('e1', 'ketiga')]];
  for (const [x, y, c, , t0] of sats) {
    const k = inn(t, t0 - 0.15, 1.1); if (k <= 0) continue;
    const r = Math.hypot(P[0] - x, P[1] - y) * k;
    alpha(0.10, () => circle(x, y, r, c));
    g.save(); shadow(c, 16); circle(x, y, r, null, c, 6); g.restore();
    g.setLineDash([8, 12]); g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); const an = Math.atan2(P[1] - y, P[0] - x); g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); g.stroke(); g.setLineDash([]);
  }
  for (const [x, y, c, l, t0] of sats) rise(t, t0 - 0.35, () => pin(x, y, c, l), 20);
  const lock = wt('e1', 'mengunci');
  alpha(inn(t, lock, 0.4), () => { dot(P[0], P[1], t, 1.15); });
  g.restore();
  rise(t, lock + 0.15, () => chip('POSISIMU', 730, 700, BLUE, 30), 16);
  const e = wt('e2', 'satelit') - 0.2;
  rise(t, e, () => {
    const fix = wt('e2', 'mengoreksi') + 0.5, ok = t > fix;
    const jitter = ok ? 0 : Math.sin(t * 23) * 37;
    const box = (x, label, val, col) => { card(x, 1190, 460, 170); text(label, x + 230, 1245, 25, MUTE, { ls: 5 }); text(val, x + 230, 1320, 48, col, { f: 'M', w: 800 }); };
    const secs = 42 + (t % 10) / 100;
    box(60, 'JAM HP', '07:15:' + (secs + (ok ? 0 : 0.37 + jitter / 1000)).toFixed(3).replace('.', ','), ok ? TEAL : RED);
    box(560, 'JAM ATOM SATELIT', '07:15:' + secs.toFixed(3).replace('.', ','), TEAL);
    alpha(inn(t, fix, 0.3), () => { circle(540, 1190, 34, '#0e2a25', TEAL, 3); check(540, 1190, 32, TEAL); });
  });
}

function s6(t) {
  sky('#0b0a10', '#17121c', '#07060a', 'rgba(160,90,40,0.22)', 620); stars(t, 0.5);
  const sw = wt('f2', 'tanpa') - 0.35;
  alpha(out(t, sw - 0.3), () => {
    rise(t, st('f1') - 0.2, () => text('KUOTA BUAT APA?', 540, 260, 76, CREAM, { w: 800 }));
    rise(t, wt('f1', 'memuat') - 0.3, () => {
      card(90, 330, 900, 450, 30);
      text('1', 140, 398, 40, AMB, { w: 800 }); text('Memuat gambar peta', 190, 398, 40, CREAM, { al: 'left', w: 800 });
      mapArt(140, 430, 800, 310, 18, t, false);
      const n = (t - wt('f1', 'memuat')) * 9;
      g.save(); g.beginPath(); g.roundRect(140, 430, 800, 310, 18); g.clip();
      for (let i = 0; i < 16; i++) {
        const cx = 140 + (i % 8) * 100, cy = 430 + Math.floor(i / 8) * 155;
        alpha(clamp(n - i), () => { g.save(); g.beginPath(); g.rect(cx, cy, 100, 155); g.clip(); mapArt(140, 430, 800, 310, 0, t, true); g.restore(); });
      }
      g.restore();
    });
    rise(t, wt('f1', 'mempercepat') - 0.3, () => {
      card(90, 820, 900, 500, 30);
      text('2', 140, 888, 40, AMB, { w: 800 }); text('Mempercepat cari satelit', 190, 888, 40, CREAM, { al: 'left', w: 800 });
      // cell tower
      g.strokeStyle = '#aab0ba'; g.lineWidth = 8; g.lineCap = 'round';
      g.beginPath(); g.moveTo(190, 1270); g.lineTo(255, 990); g.lineTo(320, 1270); g.moveTo(213, 1170); g.lineTo(297, 1170); g.moveTo(234, 1080); g.lineTo(276, 1080); g.stroke();
      circle(255, 980, 16, AMB);
      for (let i = 0; i < 3; i++) { const p = (t * 0.9 + i / 3) % 1; g.strokeStyle = `rgba(246,164,49,${1 - p})`; g.lineWidth = 5; g.beginPath(); g.arc(255, 980, 30 + p * 75, -1.0, 0.6); g.stroke(); }
      phone(775, 960, 150, 300, (x, y, w, h) => { mapArt(x, y, w, h, 0, t); dot(x + w / 2, y + h / 2, t, 0.5); });
      for (let i = 0; i < 4; i++) { const p = (t * 0.55 + i / 4) % 1; const x = lerp(360, 740, p); alpha(Math.sin(p * Math.PI), () => satellite(x, 1110, 0.14)); }
      text('daftar posisi satelit', 550, 1185, 28, MUTE);
      rise(t, wt('f1', 'a-gps') - 0.1, () => chip('A-GPS', 550, 1050, AMB, 38), 16);
    });
  });
  alpha(inn(t, sw, 0.4), () => {
    text('POSISI PERTAMA', 90, 290, 27, MUTE, { al: 'left', ls: 6 });
    text('Seberapa cepat?', 90, 362, 62, CREAM, { al: 'left', w: 800 });
    const bar = (y, label, val, frac, col, t0) => rise(t, t0, () => {
      card(90, y, 900, 250, 28);
      text(label, 135, y + 70, 34, CREAM, { al: 'left', w: 800 });
      rr(135, y + 105, 810, 40, 20, 'rgba(255,255,255,0.08)');
      g.save(); shadow(col, 16); rr(135, y + 105, Math.max(40, 810 * frac * ease((t - t0) / 1.6)), 40, 20, col); g.restore();
      text(val, 135, y + 205, 34, col, { al: 'left', w: 800 });
    });
    bar(450, 'Dengan internet (A-GPS)', 'hitungan detik', 0.12, TEAL, sw + 0.15);
    bar(740, 'Tanpa internet', 'bisa beberapa menit', 1, AMB, wt('f2', 'posisi') - 0.1);
    rise(t, wt('f2', 'menit'), () => chip('TETAP BISA, HANYA LEBIH LAMA', 540, 1110, AMB, 30));
  });
}

function s7(t) {
  sky('#090910', '#14101c', '#050509', 'rgba(170,95,35,0.20)', 700); stars(t, 0.8);
  const a = st('g2') - 0.3, b = st('g3') - 0.3;
  alpha(out(t, a - 0.3), () => {
    eyebrow('SEBELUM BEPERGIAN', 230);
    rise(t, wt('g1', 'unduh') - 0.25, () => {
      card(90, 300, 900, 500, 30);
      mapArt(130, 340, 820, 270, 20, t, true); dot(540, 475, t);
      const k = smooth((t - wt('g1', 'unduh')) / 2.2);
      text('Peta offline', 130, 690, 42, CREAM, { al: 'left', w: 800 });
      text(Math.round(k * 100) + '%', 950, 690, 42, TEAL, { al: 'right', f: 'M', w: 800 });
      rr(130, 725, 820, 24, 12, 'rgba(255,255,255,0.08)'); rr(130, 725, Math.max(24, 820 * k), 24, 12, TEAL);
    });
    rise(t, wt('g1', 'cari') - 0.25, () => {
      card(90, 850, 900, 430, 30);
      g.save(); g.beginPath(); g.roundRect(130, 890, 820, 260, 20); g.clip();
      g.fillStyle = vgrad(890, 1150, [[0, '#1d3b6b'], [1, '#d98a45']]); g.fillRect(130, 890, 820, 260);
      g.fillStyle = '#1b1420'; g.beginPath(); g.moveTo(130, 1150); for (let x = 130; x <= 950; x += 20) g.lineTo(x, 1105 + 22 * Math.sin(x / 110)); g.lineTo(950, 1150); g.fill();
      satellite(300, 960, 0.22, -0.3); satellite(560, 935, 0.22, 0.2); satellite(810, 985, 0.22, -0.1);
      g.restore();
      text('Cari langit terbuka', 540, 1225, 42, CREAM, { w: 800 });
    });
  });
  alpha(inn(t, a, 0.4) * out(t, b - 0.25), () => {
    rise(t, a, () => { text('YANG MENUNTUNMU BUKAN', 540, 340, 32, MUTE, { ls: 7 }); text('KUOTA', 540, 500, 150, '#7d7871', { w: 800 }); });
    const k = inn(t, wt('g2', 'kuota') + 0.25, 0.4);
    g.fillStyle = RED; alpha(k > 0 ? 1 : 0, () => at(540, 450, 1, -0.03, () => g.fillRect(-270, -7, 540 * k, 14)));
    rise(t, wt('g2', 'jam') - 0.1, () => {
      text('TAPI', 540, 640, 34, CREAM, { ls: 12 });
      text('JAM ATOM', 540, 790, 146, AMB, { w: 800, glow: 30 });
      text('DI LUAR ANGKASA', 540, 885, 62, CREAM, { w: 800 });
    });
    rise(t, wt('g2', 'angkasa') - 0.2, () => satellite(540, 1110 + Math.sin(t * 1.4) * 10, 1.1, -0.12));
  });
  rise(t, b, () => {
    circle(540, 540, 215, null, 'rgba(255,255,255,0.10)', 2);
    for (let i = 0; i < 3; i++) { g.strokeStyle = AMB; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(540, 540, 190, t * 0.6 + (i * TAU) / 3, t * 0.6 + (i * TAU) / 3 + 1.1); g.stroke(); }
    text('GPS', 540, 578, 110, CREAM, { w: 800, glow: 16 });
    text('TANPA KUOTA, TETAP TAHU ARAH', 540, 860, 36, AMB, { w: 800 });
    g.fillStyle = 'rgba(255,255,255,0.14)'; g.fillRect(360, 925, 360, 2);
    rr(268, 988, 18, 18, 3, AMB);
    text('JavaScript-28', 556, 1018, 62, CREAM, { w: 800, ls: 2 });
    text('Sumber: GPS.gov · FAA', 540, 1085, 27, MUTE, { ls: 2 });
  });
}
const SCENES = [s1, s2, s3, s4, s5, s6, s7];

// ---------------------------------------------------------------- captions and frame
const SL = VO.chapters.flatMap((c) => c.sentences);
function layout(s) {
  let size = 58;
  for (;;) {
    const sp = size * 0.3, lines = [[]];
    let w = 0;
    for (const u of s.units) {
      const uw = tw(u.show, size, 800);
      if (w && w + sp + uw > 920) { lines.push([]); w = 0; }
      lines.at(-1).push({ u, w: uw }); w += (w ? sp : 0) + uw;
    }
    if (lines.length <= 3 || size <= 44) return { size, sp, lines };
    size -= 2;
  }
}
const LAY = SL.map(layout);
function captions(t) {
  SL.forEach((s, i) => {
    const t0 = s.start - 0.15, t1 = i + 1 < SL.length ? SL[i + 1].start - 0.17 : TOTAL;
    if (t < t0 || t > t1) return;
    const a = smooth((t - t0) / 0.18) * smooth((t1 - t) / 0.14);
    const { size, sp, lines } = LAY[i], lh = size * 1.28;
    const spoken = s.units.filter((u) => t >= u.s - 0.03);
    const cur = t <= s.end + 0.15 ? spoken.at(-1) : null;
    alpha(a, () => lines.forEach((line, li) => {
      let x = 540 - (line.reduce((q, o) => q + o.w, 0) + sp * (line.length - 1)) / 2;
      const y = 1545 - ((lines.length - 1) * lh) / 2 + li * lh;
      for (const { u, w } of line) {
        const on = u === cur, done = t >= u.s;
        g.save(); g.font = `${size}px J800`; g.textAlign = 'left';
        g.fillStyle = on ? AMB : done ? CREAM : 'rgba(239,233,223,0.30)';
        if (on) shadow('rgba(246,164,49,0.75)', 22); else shadow('rgba(0,0,0,0.8)', 8, 2);
        g.fillText(u.show, x, y - (on ? 5 : 0)); g.restore();
        x += w + sp;
      }
    }));
  });
}
function chrome(t, ci) {
  g.fillStyle = vgrad(0, 150, [[0, 'rgba(0,0,0,0.75)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, 0, 1080, 150);
  // channel watermark, top left
  rr(52, 58, 20, 20, 4, AMB);
  g.save(); shadow('rgba(0,0,0,0.8)', 10, 2); text('JavaScript-28', 86, 80, 36, CREAM, { al: 'left', w: 800, ls: 3 }); g.restore();
  text('GPS · SATELIT', 1028, 77, 23, MUTE, { al: 'right', ls: 4 });
  text(String(ci + 1).padStart(2, '0'), 54, 1843, 25, AMB, { al: 'left', w: 800 });
  text('—  ' + VO.chapters[ci].title[0], 100, 1843, 25, MUTE, { al: 'left', ls: 4 });
  for (let i = 0; i < VO.chapters.length; i++) rr(1028 - (VO.chapters.length - i) * 30 + 8, 1832, 22, 5, 2, i === ci ? AMB : 'rgba(255,255,255,0.18)');
  g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 1909, 1080, 11);
  g.fillStyle = AMB; g.fillRect(0, 1909, 1080 * clamp(t / TOTAL), 11);
}
function frame(t) {
  g.setTransform(S, 0, 0, S, 0, 0);
  g.globalAlpha = 1;
  let ci = 0;
  VO.chapters.forEach((c, i) => { if (t >= c.start) ci = i; });
  const c = VO.chapters[ci];
  g.fillStyle = '#05060a'; g.fillRect(0, 0, 1080, 1920);
  // dip through dark between chapters
  const a = (ci ? smooth((t - c.start) / 0.28) : 1) * (ci < VO.chapters.length - 1 ? smooth((c.end - t) / 0.22) : 1);
  alpha(0.08 + 0.92 * a, () => {
    const z = 1 + 0.025 * clamp((t - c.start) / (c.end - c.start));
    g.translate(540, 760); g.scale(z, z); g.translate(-540, -760);
    SCENES[ci](t);
  });
  g.fillStyle = vgrad(1340, 1920, [[0, 'rgba(5,6,10,0)'], [0.2, 'rgba(5,6,10,0.90)'], [1, 'rgba(5,6,10,0.97)']]); g.fillRect(0, 1340, 1080, 580);
  captions(t); chrome(t, ci);
  if (t > TOTAL - 0.5) { g.fillStyle = `rgba(0,0,0,${smooth((t - TOTAL + 0.5) / 0.5)})`; g.fillRect(0, 0, 1080, 1920); }
}
function events() {
  const ev = [], add = (type, t, gain = 0.6) => ev.push({ type, t: +t.toFixed(3), gain });
  add('pop', wt('a1', 'kuota')); add('pop', wt('a1', 'sinyal')); add('thud', wt('a2', 'kok'), 0.8);
  add('pop', wt('b1', 'gps')); add('tick', wt('b2', '31')); add('tick', wt('b2', '20200'));
  add('pop', wt('c_1', 'posisinya')); add('pop', wt('c_1', 'jam')); add('ding', wt('c_2', 'kuota'));
  add('tick', wt('d1', 'cahaya')); add('pop', wt('d1', 'jarak')); add('thud', wt('d2', 'jaraknya'), 0.8);
  add('pop', wt('e1', 'pertama')); add('pop', wt('e1', 'kedua')); add('pop', wt('e1', 'ketiga')); add('ding', wt('e1', 'mengunci')); add('chime', wt('e2', 'mengoreksi') + 0.5, 0.5);
  add('pop', wt('f1', 'memuat')); add('pop', wt('f1', 'mempercepat')); add('tick', wt('f2', 'posisi'));
  add('pop', wt('g1', 'unduh')); add('pop', wt('g1', 'cari')); add('thud', wt('g2', 'jam')); add('chime', st('g3'), 0.6);
  return ev;
}

const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const EVENTS = events(); // also fails fast when a cue word is missing
if (arg('stills')) {
  const dir = arg('out', OUT); mkdirSync(dir, { recursive: true });
  const list = arg('stills') === 'auto'
    ? SL.flatMap((s) => [s.start + (s.end - s.start) * 0.55, s.end - 0.05])
    : arg('stills').split(',').map(Number);
  list.forEach((t, i) => { frame(t); writeFileSync(path.join(dir, `still_${String(i).padStart(2, '0')}_${t.toFixed(2)}.png`), canvas.toBuffer('image/png')); });
} else {
  const shard = +arg('shard', 0), shards = +arg('shards', 1);
  mkdirSync(OUT, { recursive: true });
  if (shard === 0) writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(EVENTS));
  let ff = process.env.FFMPEG;
  if (!ff) { try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); ff = 'ffmpeg'; } catch { ff = execFileSync('python', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim(); } }
  const n = Math.round(TOTAL * FPS), from = Math.floor((n * shard) / shards), to = Math.floor((n * (shard + 1)) / shards);
  const p = spawn(ff, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', path.join(OUT, `seg_${shard}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => p.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res())));
  for (let f = from; f < to; f++) {
    frame(f / FPS);
    const buf = Buffer.from(g.getImageData(0, 0, W, H).data.buffer);
    if (!p.stdin.write(buf)) await new Promise((r) => p.stdin.once('drain', r));
    if ((f - from) % 300 === 0) console.log(`shard ${shard}: ${f - from}/${to - from}`);
  }
  p.stdin.end(); await done;
}
