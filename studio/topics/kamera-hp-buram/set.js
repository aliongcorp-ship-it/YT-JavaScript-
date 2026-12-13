// set.js — the photo desk of "Kamera HP Buram? 6 Penyebab dan Cara Mengatasinya": an oak desk under a
// terracotta paper sweep, a softbox on the right, a retro camera on the left. Six zones along x
// (40 units apart): the hook, the causes, the easy steps, zoom and shake, the last touches and the summary.
// Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, mat, tex } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, DIM, SCREEN_PX, AT } from './models.js';
import { TAU, mk, mkCanvas, cv, seeded, planeXZ, mipsOf } from './geo.js';
import { SEAT, CAP, NIGHT_MATS, buildSweep, buildLights, buildSoftbox, buildCamera, buildStand, seatPhone, buildVase, buildPrint, buildServiceCard, buildTimer, buildCap, buildCloth, buildSmudge, buildScratch, buildDust, buildCrack, buildProtector, buildKeys, buildMpCard, buildUpdate, buildLoupe, buildFinger, buildTissue } from './stage.js';

export const ZONES = { hook: 0, cause: 40, easy: 80, load: 120, final: 160, sum: 200 };
/** The desk top. */
export const TABLE = { x0: -7, x1: 7, z0: -3.6, z1: 5, px: 256 };
/** Where the props stand (zone-local). */
export const POS = {
  camera: [-1.85, 0, -2.0],
  softbox: [1.9, 0, -2.3],
  print: [-1.55, 0, 0.95],
  vase: [1.5, 0, 0.85],
  timer: [1.5, 0, 0.75],
  cloth: [1.3, 0, 0.9],
  keys: [1.25, 0, 1.25],
  mp: [1.5, 0, 0.6],
  update: [1.5, 0, 0.6],
  loupe: [1.2, 1.4, 0.6],
  service: [1.5, 0, 0.8],
  tissue: [1.35, 0, 1.05],
  finger: [0.6, 1.2, 1.0],
};
/** Where cap i (0..5) stands in the row in front of the phone. */
export const capPos = (i) => [(i - 2.5) * CAP.gap, 0, 1.5 + 0.08 * Math.abs(i - 2.5)];
/** Where the camera island of the phone sits (zone-local) when the phone has its back to the viewer. */
export const ISLAND = (() => {
  const { th, y0, z0 } = SEAT;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const zl = -DIM.d / 2 - 0.04;
  const y = AT.cam[1] * c + zl * s;
  const z = -AT.cam[1] * s + zl * c;
  return [-AT.cam[0], y0 + (DIM.h / 2) * c + y, z0 - (DIM.h / 2) * s - z];
})();
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const prog = (t, a, b) => clamp01((t - a) / (b - a));
const E3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// ------------------------------------------------------------------ the desk top
function deskCanvas() {
  const { x0, x1, z0, z1, px } = TABLE;
  const W = (x1 - x0) * px;
  const H = (z1 - z0) * px;
  const rnd = seeded(23);
  return cv(W, H, (g) => {
    const PW = 1.5 * px;
    const n = Math.ceil(H / PW);
    for (let j = 0; j < n; j++) {
      const y0 = j * PW;
      const tone = 0.9 + rnd() * 0.18;
      g.fillStyle = `rgb(${Math.round(203 * tone)},${Math.round(168 * tone)},${Math.round(122 * tone)})`;
      g.fillRect(0, y0, W, PW);
      for (let i = 0; i < 240; i++) {
        const yy = y0 + rnd() * PW;
        const a = 0.05 + rnd() * 0.12;
        g.strokeStyle = rnd() > 0.35 ? `rgba(120,80,40,${a})` : `rgba(255,236,200,${a})`;
        g.lineWidth = 0.6 + rnd() * 2.4;
        const xs = rnd() * W;
        const len = W * (0.2 + rnd() * 0.8);
        const amp = 2 + rnd() * 9;
        const ph = rnd() * TAU;
        g.beginPath();
        for (let x = xs; x <= xs + len; x += 24) {
          const y = yy + Math.sin(x * 0.004 + ph) * amp;
          if (x === xs) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
      }
      if (rnd() > 0.4) {
        const kx = rnd() * W;
        const ky = y0 + PW * (0.3 + rnd() * 0.4);
        for (let r = 26; r > 2; r -= 4) {
          g.strokeStyle = `rgba(96,60,28,${0.1 + (26 - r) * 0.012})`;
          g.lineWidth = 2;
          g.beginPath();
          g.ellipse(kx, ky, r * 1.9, r, 0, 0, TAU);
          g.stroke();
        }
      }
      g.fillStyle = 'rgba(60,36,16,0.55)';
      g.fillRect(0, y0, W, 2.5);
      g.fillStyle = 'rgba(255,240,210,0.25)';
      g.fillRect(0, y0 + 2.5, W, 2);
      const jx = rnd() * W;
      g.fillStyle = 'rgba(60,36,16,0.5)';
      g.fillRect(jx, y0, 2.5, PW);
    }
  });
}

// ------------------------------------------------------------------ the photo every screen and print shows
/** A vase with three flowers on a checked cloth by a window. 720 x 720. */
function stillLife(g, w, h) {
  let gr = g.createLinearGradient(0, 0, 0, h * 0.64);
  gr.addColorStop(0, '#a9c0cb');
  gr.addColorStop(1, '#93abb7');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h * 0.64);
  // window
  const wx = w * 0.05;
  const wy = h * 0.07;
  const ww = w * 0.36;
  const wh = h * 0.44;
  gr = g.createLinearGradient(0, wy, 0, wy + wh);
  gr.addColorStop(0, '#6fb0e4');
  gr.addColorStop(1, '#d9edf6');
  g.fillStyle = gr;
  g.fillRect(wx, wy, ww, wh);
  g.fillStyle = '#fff4c9';
  g.beginPath();
  g.arc(wx + ww * 0.7, wy + wh * 0.25, ww * 0.085, 0, TAU);
  g.fill();
  g.fillStyle = '#79ab86';
  g.beginPath();
  g.moveTo(wx, wy + wh);
  g.lineTo(wx, wy + wh * 0.74);
  g.quadraticCurveTo(wx + ww * 0.28, wy + wh * 0.5, wx + ww * 0.55, wy + wh * 0.74);
  g.quadraticCurveTo(wx + ww * 0.8, wy + wh * 0.9, wx + ww, wy + wh * 0.68);
  g.lineTo(wx + ww, wy + wh);
  g.closePath();
  g.fill();
  g.fillStyle = '#5d8f6e';
  g.beginPath();
  g.moveTo(wx, wy + wh);
  g.lineTo(wx, wy + wh * 0.9);
  g.quadraticCurveTo(wx + ww * 0.4, wy + wh * 0.74, wx + ww, wy + wh * 0.92);
  g.lineTo(wx + ww, wy + wh);
  g.closePath();
  g.fill();
  g.strokeStyle = '#fbf8f1';
  g.lineWidth = w * 0.016;
  g.strokeRect(wx, wy, ww, wh);
  g.lineWidth = w * 0.009;
  g.beginPath();
  g.moveTo(wx + ww / 2, wy);
  g.lineTo(wx + ww / 2, wy + wh);
  g.moveTo(wx, wy + wh / 2);
  g.lineTo(wx + ww, wy + wh / 2);
  g.stroke();
  // a framed print on the wall
  const px = w * 0.62;
  const py = h * 0.1;
  const pw = w * 0.27;
  const ph = h * 0.3;
  g.fillStyle = '#7b5a3c';
  g.fillRect(px - 8, py - 8, pw + 16, ph + 16);
  g.fillStyle = '#f4efe4';
  g.fillRect(px, py, pw, ph);
  g.fillStyle = '#c9705a';
  g.beginPath();
  g.arc(px + pw * 0.36, py + ph * 0.42, pw * 0.2, 0, TAU);
  g.fill();
  g.strokeStyle = '#3d4b52';
  g.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    g.beginPath();
    g.moveTo(px + pw * 0.58, py + ph * (0.2 + i * 0.045));
    g.lineTo(px + pw * 0.9, py + ph * (0.2 + i * 0.045));
    g.stroke();
  }
  // table
  const ty = h * 0.64;
  gr = g.createLinearGradient(0, ty, 0, h);
  gr.addColorStop(0, '#c0915f');
  gr.addColorStop(1, '#8c6038');
  g.fillStyle = gr;
  g.fillRect(0, ty, w, h - ty);
  g.fillStyle = 'rgba(60,30,10,0.25)';
  g.fillRect(0, ty, w, h * 0.008);
  // checked cloth
  const cx0 = w * 0.24;
  const cy0 = h * 0.8;
  const cw = w * 0.52;
  const chh = h * 0.15;
  g.save();
  g.beginPath();
  g.rect(cx0, cy0, cw, chh);
  g.clip();
  g.fillStyle = '#f3ede0';
  g.fillRect(cx0, cy0, cw, chh);
  g.fillStyle = '#c9564a';
  const sq = w * 0.026;
  for (let j = 0; j * sq < chh; j++) for (let i = 0; i * sq < cw; i++) if ((i + j) % 2 === 0) g.fillRect(cx0 + i * sq, cy0 + j * sq, sq, sq);
  g.restore();
  // the vase and its shadow
  g.fillStyle = 'rgba(40,20,8,0.28)';
  g.beginPath();
  g.ellipse(w * 0.52, h * 0.905, w * 0.12, h * 0.018, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#efe7d8';
  g.beginPath();
  g.moveTo(w * 0.44, h * 0.9);
  g.bezierCurveTo(w * 0.4, h * 0.84, w * 0.42, h * 0.74, w * 0.475, h * 0.68);
  g.lineTo(w * 0.47, h * 0.635);
  g.lineTo(w * 0.53, h * 0.635);
  g.lineTo(w * 0.525, h * 0.68);
  g.bezierCurveTo(w * 0.58, h * 0.74, w * 0.6, h * 0.84, w * 0.56, h * 0.9);
  g.closePath();
  g.fill();
  g.strokeStyle = '#3f6fa8';
  g.lineWidth = h * 0.012;
  g.beginPath();
  g.moveTo(w * 0.425, h * 0.8);
  g.quadraticCurveTo(w * 0.5, h * 0.825, w * 0.575, h * 0.8);
  g.stroke();
  // flowers
  const fl = [
    [0.44, 0.4, '#e2574c'],
    [0.505, 0.33, '#f2c14e'],
    [0.57, 0.42, '#fbf7ee'],
  ];
  g.strokeStyle = '#4f7a55';
  g.lineWidth = w * 0.008;
  g.lineCap = 'round';
  for (const [fx, fy] of fl) {
    g.beginPath();
    g.moveTo(w * 0.5, h * 0.64);
    g.quadraticCurveTo(w * (0.5 + (fx - 0.5) * 0.3), h * (0.64 + (fy - 0.64) * 0.5), w * fx, h * (fy + 0.03));
    g.stroke();
  }
  g.fillStyle = '#4f7a55';
  for (const [lx, ly, rot] of [
    [0.46, 0.55, -0.7],
    [0.55, 0.53, 0.7],
  ]) {
    g.beginPath();
    g.ellipse(w * lx, h * ly, w * 0.04, w * 0.016, rot, 0, TAU);
    g.fill();
  }
  for (const [fx, fy, hex] of fl) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      g.fillStyle = hex;
      g.beginPath();
      g.ellipse(w * fx + Math.cos(a) * w * 0.028, h * fy + Math.sin(a) * w * 0.028, w * 0.022, w * 0.013, a, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#b5651d';
    g.beginPath();
    g.arc(w * fx, h * fy, w * 0.014, 0, TAU);
    g.fill();
  }
}
let SCENE = null;
const sceneCanvas = () => SCENE || (SCENE = cv(720, 720, stillLife));
const SCALED = {};
const scaled = (n) => {
  if (!SCALED[n]) {
    const c = mkCanvas(720 / n, 720 / n);
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(sceneCanvas(), 0, 0, c.width, c.height);
    SCALED[n] = c;
  }
  return SCALED[n];
};
/**
 * The photo inside a rectangle. o: blur 0..1, zoom, fx / fy (the point the zoom keeps in place, scene
 * units 0..1), pix 0..1 (digital zoom: blocks), dark 0..1, noise 0..1, seed.
 */
function drawPhoto(g, x, y, w, h, o = {}) {
  const S = sceneCanvas();
  const z = o.zoom || 1;
  const aspect = w / h;
  let cw;
  let chh;
  if (aspect < 1) {
    cw = S.width * 0.46;
    chh = cw / aspect;
  } else {
    chh = S.height * 0.69;
    cw = chh * aspect;
  }
  if (chh > S.height) {
    chh = S.height;
    cw = chh * aspect;
  }
  const my = aspect < 1 ? 0.5 : 0.56;
  const cx0 = S.width * 0.5 + ((o.fx ?? 0.5) - 0.5) * cw * (1 - 1 / z);
  const cy0 = S.height * my + ((o.fy ?? my) - my) * chh * (1 - 1 / z);
  const sw = cw / z;
  const sh = chh / z;
  const sx = Math.max(0, Math.min(S.width - sw, cx0 - sw / 2));
  const sy = Math.max(0, Math.min(S.height - sh, cy0 - sh / 2));
  g.save();
  // the caller's alpha (a screen crossfade) has to apply to the soft and blocky layers as well,
  // otherwise the new screen pops in on the first frame of the fade
  const a0 = g.globalAlpha;
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(S, sx, sy, sw, sh, x, y, w, h);
  const b = o.blur || 0;
  if (b > 0.003) {
    g.globalAlpha = a0 * Math.min(1, b * 2);
    g.drawImage(scaled(4), sx / 4, sy / 4, sw / 4, sh / 4, x, y, w, h);
    if (b > 0.5) {
      g.globalAlpha = a0 * (b * 2 - 1);
      g.drawImage(scaled(12), sx / 12, sy / 12, sw / 12, sh / 12, x, y, w, h);
    }
    g.globalAlpha = a0;
  }
  const p = o.pix || 0;
  if (p > 0.003) {
    g.globalAlpha = a0 * Math.min(1, p);
    g.imageSmoothingEnabled = false;
    g.drawImage(scaled(8), sx / 8, sy / 8, sw / 8, sh / 8, x, y, w, h);
    g.imageSmoothingEnabled = true;
    g.globalAlpha = a0;
  }
  const d = o.dark || 0;
  if (d > 0.003) {
    g.fillStyle = `rgba(4,6,12,${Math.min(0.92, d)})`;
    g.fillRect(x, y, w, h);
  }
  const n = o.noise || 0;
  if (n > 0.003) {
    const rnd = seeded((o.seed || 0) * 7919 + 13);
    const cnt = Math.round(w * h * 0.012 * n);
    for (let i = 0; i < cnt; i++) {
      const v = rnd();
      g.fillStyle = v > 0.5 ? `rgba(255,${200 + Math.floor(rnd() * 55)},${160 + Math.floor(rnd() * 95)},${0.25 + rnd() * 0.5})` : `rgba(${Math.floor(rnd() * 120)},${Math.floor(rnd() * 140)},${Math.floor(rnd() * 160)},${0.3 + rnd() * 0.5})`;
      const s = 1.5 + rnd() * 3.5;
      g.fillRect(x + rnd() * w, y + rnd() * h, s, s);
    }
  }
  g.restore();
}
const printCanvas = (blur) => cv(640, 480, (g) => drawPhoto(g, 0, 0, 640, 480, { blur }));

// ------------------------------------------------------------------ the phone screens
const T = (g, str, x, y, size, color, weight = 700, align = 'left') => {
  g.font = `${weight} ${size}px Inter`;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillStyle = color;
  g.fillText(str, x, y);
};
/** The camera viewfinder. o: the photo options plus fk (0 none, 1 hunting, 2 locked), sx / sy (focus point), ph, zi (zoom pill), tap 0..1, night, exp, iso. */
function view(g, w, h, o) {
  drawPhoto(g, 0, 0, w, h, o);
  if (o.crop > 0.01) {
    // the part of the picture that the digital zoom keeps
    const zc = 1 + 4 * o.crop;
    const cw = w / zc;
    const chh = h / zc;
    const cx = o.sx ?? w / 2;
    const cy = o.sy ?? h * 0.45;
    const ca = o.cropA ?? 1;
    g.fillStyle = `rgba(0,0,0,${0.4 * ca})`;
    g.beginPath();
    g.rect(0, 0, w, h);
    g.rect(cx - cw / 2, cy - chh / 2, cw, chh);
    g.fill('evenodd');
    g.strokeStyle = `rgba(255,255,255,${ca})`;
    g.lineWidth = 3;
    g.strokeRect(cx - cw / 2, cy - chh / 2, cw, chh);
  }
  let gr = g.createLinearGradient(0, 0, 0, 120);
  gr.addColorStop(0, 'rgba(0,0,0,0.6)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, 120);
  g.strokeStyle = '#fff';
  g.lineWidth = 2.5;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(40, 34);
  g.lineTo(30, 54);
  g.lineTo(40, 54);
  g.lineTo(34, 72);
  g.lineTo(50, 48);
  g.lineTo(40, 48);
  g.closePath();
  g.stroke();
  rr(g, w - 92, 38, 60, 28, 14);
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.fill();
  T(g, 'HDR', w - 62, 58, 15, '#fff', 800, 'center');
  if (o.iso) T(g, 'ISO ' + o.iso, w / 2, 62, 18, o.iso >= 3200 ? '#ff8a6e' : '#fff', 800, 'center');
  if (o.night) {
    rr(g, w / 2 - 78, 96, 156, 38, 19);
    g.fillStyle = 'rgba(0,0,0,0.6)';
    g.fill();
    g.fillStyle = '#ffd60a';
    g.beginPath();
    g.arc(w / 2 - 50, 115, 10, 0, TAU);
    g.arc(w / 2 - 45, 111, 8.5, 0, TAU);
    g.fill('evenodd');
    T(g, 'MODE MALAM', w / 2 + 12, 121, 15, '#fff', 800, 'center');
    T(g, o.exp || '1/4 dtk', w / 2, 164, 15, '#ffd60a', 700, 'center');
  }
  gr = g.createLinearGradient(0, h - 260, 0, h);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,0.72)');
  g.fillStyle = gr;
  g.fillRect(0, h - 260, w, 260);
  const zi = o.zi ?? 1;
  [0.5, 1, 2, 5].forEach((zv, i) => {
    const x = w / 2 + (i - 1.5) * 64;
    const on = i === zi;
    g.fillStyle = on ? '#ffd60a' : 'rgba(0,0,0,0.5)';
    g.beginPath();
    g.arc(x, h - 208, on ? 24 : 19, 0, TAU);
    g.fill();
    T(g, zv === 0.5 ? '.5' : zv + 'x', x, h - (on ? 202 : 203), on ? 17 : 14, on ? '#111' : '#fff', on ? 800 : 600, 'center');
  });
  ['PORTRAIT', 'FOTO', 'VIDEO'].forEach((m, i) => {
    const on = i === 1;
    T(g, m, w / 2 + (i - 1) * 100, h - 150, 15, on ? '#ffd60a' : 'rgba(255,255,255,0.8)', on ? 800 : 600, 'center');
  });
  g.strokeStyle = '#fff';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(w / 2, h - 78, 36, 0, TAU);
  g.stroke();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(w / 2, h - 78, 28, 0, TAU);
  g.fill();
  rr(g, 34, h - 104, 52, 52, 10);
  g.fillStyle = 'rgba(255,255,255,0.25)';
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(w - 60, h - 78, 17, 0, TAU);
  g.stroke();
  g.beginPath();
  g.arc(w - 60, h - 78, 8, 0, TAU);
  g.stroke();
  if (o.fk) {
    const x = o.sx ?? w / 2;
    const y = o.sy ?? h * 0.45;
    const s = o.fk === 1 ? 46 + 8 * Math.sin((o.ph || 0) * 9) : 40;
    const col = o.fk === 2 ? '#ffd60a' : '#ffffff';
    g.strokeStyle = col;
    g.lineWidth = 3.5;
    g.lineCap = 'round';
    const c = 14;
    for (const [dx, dy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      g.beginPath();
      g.moveTo(x + dx * s, y + dy * (s - c));
      g.lineTo(x + dx * s, y + dy * s);
      g.lineTo(x + dx * (s - c), y + dy * s);
      g.stroke();
    }
    if (o.fk === 2) {
      rr(g, x - 68, y + s + 12, 136, 30, 15);
      g.fillStyle = 'rgba(0,0,0,0.62)';
      g.fill();
      T(g, 'KUNCI FOKUS', x, y + s + 32, 14, '#ffd60a', 800, 'center');
    }
  }
  if (o.tap > 0.01 && o.tap < 0.99) {
    g.strokeStyle = `rgba(255,255,255,${1 - o.tap})`;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(o.sx ?? w / 2, o.sy ?? h * 0.45, 12 + 44 * o.tap, 0, TAU);
    g.stroke();
  }
}
/** The captured photo in the gallery. o.note is a pill at the bottom. */
function photo(g, w, h, o) {
  drawPhoto(g, 0, 0, w, h, o);
  let gr = g.createLinearGradient(0, 0, 0, 110);
  gr.addColorStop(0, 'rgba(0,0,0,0.6)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, 110);
  gr = g.createLinearGradient(0, h - 150, 0, h);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,0.7)');
  g.fillStyle = gr;
  g.fillRect(0, h - 150, w, 150);
  T(g, 'Foto', 28, 62, 26, '#fff', 800);
  if (o.note) {
    rr(g, w / 2 - 104, h - 96, 208, 40, 20);
    g.fillStyle = o.noteFill || 'rgba(200,60,45,0.92)';
    g.fill();
    T(g, o.note, w / 2, h - 70, 17, '#fff', 800, 'center');
  }
}
/** Camera settings. o: mp (0 = 12 MP, 1 = 50 MP), beauty, filter, ois, night (0..1 toggles). */
function settings(g, w, h, o) {
  g.fillStyle = '#0e1014';
  g.fillRect(0, 0, w, h);
  T(g, 'Kamera', 28, 92, 34, '#fff', 800);
  T(g, 'Pengaturan', 28, 122, 17, '#8a8f98', 600);
  const mpOn = (o.mp || 0) > 0.5;
  const rows = [
    ['Resolusi', mpOn ? '50 MP' : '12 MP', o.mp || 0],
    ['Mode beauty', o.beauty ? 'Aktif' : 'Mati', o.beauty || 0],
    ['Filter', o.filter ? 'Aktif' : 'Mati', o.filter || 0],
    ['Stabilisasi optik', o.ois ? 'Aktif' : 'Mati', o.ois || 0],
    ['Mode malam', o.night ? 'Aktif' : 'Mati', o.night || 0],
  ];
  rows.forEach(([name, val, on], i) => {
    const y = 156 + i * 104;
    rr(g, 20, y, w - 40, 88, 18);
    g.fillStyle = '#1b1e25';
    g.fill();
    T(g, name, 42, y + 40, 21, '#fff', 700);
    T(g, val, 42, y + 68, 16, on > 0.5 ? '#7fd1a8' : '#8a8f98', 600);
    if (i === 0) {
      ['12 MP', '50 MP'].forEach((lab, j) => {
        const sel = mpOn ? j === 1 : j === 0;
        rr(g, w - 196 + j * 86, y + 24, 78, 40, 20);
        g.fillStyle = sel ? '#7fd1a8' : '#2a2e37';
        g.fill();
        T(g, lab, w - 157 + j * 86, y + 50, 15, sel ? '#0e1014' : '#c9ccd2', 800, 'center');
      });
    } else {
      const tx = w - 104;
      const ty = y + 44;
      rr(g, tx, ty - 15, 60, 30, 15);
      g.fillStyle = on > 0.5 ? '#7fd1a8' : '#3a3e47';
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(tx + 15 + 30 * on, ty, 11, 0, TAU);
      g.fill();
    }
  });
}
/** System update. o.p is the progress 0..1. */
function update(g, w, h, o) {
  g.fillStyle = '#0e1014';
  g.fillRect(0, 0, w, h);
  const p = o.p || 0;
  g.strokeStyle = '#b79cff';
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(w / 2, 230, 62, -Math.PI * 0.5, -Math.PI * 0.5 + TAU * Math.max(0.02, p));
  g.stroke();
  g.fillStyle = '#b79cff';
  g.beginPath();
  g.moveTo(w / 2 - 4, 196);
  g.lineTo(w / 2 + 28, 214);
  g.lineTo(w / 2 - 4, 232);
  g.closePath();
  g.fill();
  g.fillStyle = '#0e1014';
  g.beginPath();
  g.arc(w / 2, 230, 44, 0, TAU);
  g.fill();
  g.fillStyle = '#b79cff';
  g.beginPath();
  g.moveTo(w / 2, 204);
  g.lineTo(w / 2, 246);
  g.moveTo(w / 2 - 18, 230);
  g.lineTo(w / 2, 250);
  g.lineTo(w / 2 + 18, 230);
  g.strokeStyle = '#b79cff';
  g.lineWidth = 8;
  g.stroke();
  T(g, 'Pembaruan sistem', w / 2, 356, 27, '#fff', 800, 'center');
  T(g, 'Versi 2.4.1', w / 2, 392, 17, '#8a8f98', 600, 'center');
  rr(g, 50, 440, w - 100, 14, 7);
  g.fillStyle = '#2a2e37';
  g.fill();
  if (p > 0.01) {
    rr(g, 50, 440, (w - 100) * p, 14, 7);
    g.fillStyle = '#b79cff';
    g.fill();
  }
  T(g, Math.round(p * 100) + '%', w / 2, 496, 24, '#b79cff', 800, 'center');
}
/** The sharp photo and the goodbye. */
function share(g, w, h) {
  drawPhoto(g, 0, 0, w, h, { blur: 0 });
  g.fillStyle = 'rgba(6,8,12,0.46)';
  g.fillRect(0, 0, w, h);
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
 * Screen of a phone (360 x 776). o.mode: view (the camera viewfinder), photo (the gallery), settings,
 * update, share. o.gain darkens the whole screen.
 */
export function drawUI(g, w, h, o = {}) {
  if (o.off) {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
    return;
  }
  const mode = o.mode || 'view';
  if (mode === 'view') view(g, w, h, o);
  else if (mode === 'photo') photo(g, w, h, o);
  else if (mode === 'settings') settings(g, w, h, o);
  else if (mode === 'update') update(g, w, h, o);
  else if (mode === 'share') share(g, w, h);
  if (o.gain !== undefined && o.gain < 1) {
    g.fillStyle = `rgba(0,0,0,${1 - o.gain})`;
    g.fillRect(0, 0, w, h);
  }
}
/** Where the cap of the step being explained stands: in front of the stand, on the left. */
export const STEP_POS = [-0.95, 0, 1.36];
/** The cap of step n (1..6) pops up at t0 and leaves at t1; o.hex lights its rim. */
export function stepCap(K, ST, t, n, t0, t1 = Infinity, o = {}) {
  const tk = ST.props().caps[n - 1];
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(K.prog(t, t1, t1 + 0.3)));
  if (k <= 0) return;
  const at = o.pos || STEP_POS;
  tk.visible = true;
  tk.position.set(at[0], (1 - Math.min(1, k)) * 0.5, at[2]);
  tk.rotation.set(-0.22, 0.24, 0);
  tk.scale.setScalar(Math.max(0.001, k));
  tk.userData.lit(K.E.outCubic(K.prog(t, t0, t0 + 0.3)), o.hex || '#ffd166');
}
/**
 * The row of six caps in front of the phone: cap i pops up at times[i] (undefined = it stays away).
 * o.hex lights the rims, o.hop(t, i) adds to its height, o.turn(t, i) adds to its yaw.
 */
export function capRow(K, ST, t, times, o = {}) {
  const p = ST.props();
  p.caps.forEach((tk, i) => {
    const t0 = times[i];
    const k = t0 === undefined ? 0 : K.pop(t, t0, 0.42);
    if (k <= 0) return;
    const tp = capPos(i);
    tk.visible = true;
    tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5 + (o.hop ? o.hop(t, i) : 0), tp[2]);
    tk.rotation.set(-0.22, -tp[0] * 0.1 + (o.turn ? o.turn(t, i) : 0), 0);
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

  // ---- desk, sweep and props: one of each per zone
  const fm = mipsOf(deskCanvas(), TABLE.px);
  const floors = {};
  const printBlur = tex(printCanvas(0.85));
  const printSharp = tex(printCanvas(0));
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x + TABLE.x0, x + TABLE.x1, TABLE.z0, TABLE.z1, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 1, r0: 40, r1: 44, color: [1, 1, 1], alpha: 1, reflect: 0.16, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const sweep = buildSweep();
    const lights = buildLights();
    const softbox = buildSoftbox();
    softbox.position.set(...POS.softbox);
    const camera = buildCamera();
    camera.position.set(...POS.camera);
    camera.rotation.y = 0.45;
    const mount = new THREE.Group();
    const stand = buildStand();
    const phone = seatPhone(buildPhone());
    mount.add(stand, phone);
    const vase = buildVase();
    const print = buildPrint(printBlur);
    print.position.set(...POS.print);
    print.rotation.y = 0.32;
    const timer = buildTimer();
    const caps = Array.from({ length: 6 }, (_, i) => buildCap(i + 1));
    const cloth = buildCloth();
    const keys = buildKeys();
    const mp = buildMpCard();
    const upd = buildUpdate();
    const loupe = buildLoupe();
    const service = buildServiceCard();
    const finger = buildFinger();
    const tissue = buildTissue();
    // the dressing of the lens: decals and the protector ride on the back glass of the phone
    const lens = { smudge: buildSmudge(), scratch: buildScratch(), dust: buildDust(), crack: buildCrack(), protector: buildProtector() };
    const back = phone.userData.P.back;
    for (const k of ['smudge', 'scratch', 'dust', 'crack']) {
      lens[k].position.set(AT.cam[0], AT.cam[1], -DIM.d / 2 - 0.0405);
      back.add(lens[k]);
    }
    lens.protector.position.set(AT.cam[0], AT.cam[1], -DIM.d / 2 - 0.046);
    lens.protector.rotation.y = Math.PI;
    back.add(lens.protector);
    Z[name].add(sweep, lights, softbox, camera, mount, vase, print, timer, ...caps, cloth, keys, mp, upd, loupe, service, finger, tissue);
    P[name] = { sweep, lights, softbox, camera, mount, stand, phone, vase, print, timer, caps, cloth, keys, mp, update: upd, loupe, service, finger, tissue, lens };
  }

  // ---- lighting: the softbox on the right is the key, the room on the left fills, a cool rim from behind
  const r3d = K.r3d;
  const BASE = { key: [1.0, 0.94, 0.84], fill: [0.3, 0.34, 0.42], rim: [0.62, 0.68, 0.8], sky: [0.2, 0.22, 0.26], gnd: [0.1, 0.09, 0.08] };
  const DARK = { key: [0.2, 0.17, 0.2], fill: [0.06, 0.07, 0.12], rim: [0.22, 0.22, 0.32], sky: [0.05, 0.06, 0.1], gnd: [0.025, 0.025, 0.03] };
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [1.0, 0.96, 0.9] },
    { n: [-1, 0, 0], c: [x + 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.25, 1.1, 0.9] },
    { n: [1, 0, 0], c: [x - 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.55, 0.68, 0.95] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 1, 0], ha: 30, hb: 20, col: [0.2, 0.22, 0.26] },
  ];
  let cur = '';
  let dimK = 0;
  const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const apply = () => {
    const L = (n) => mix3(BASE[n], DARK[n], dimK);
    r3d.lights({ key: { dir: [0.5, 0.72, 0.48], col: L('key') }, fill: { dir: [-0.7, 0.3, 0.64], col: L('fill') }, rim: { dir: [-0.1, 0.35, -0.93], col: L('rim') }, sky: L('sky'), gnd: L('gnd') });
    r3d.softboxes = boxes(ZONES[cur] || 0).map((b) => ({ ...b, col: b.col.map((v) => v * (1 - 0.8 * dimK)) }));
    r3d.rimK = 0.5;
    const f = floors[cur];
    if (f) f.material.floor.color = mix3([1, 1, 1], [0.34, 0.33, 0.4], dimK);
    const nc = mix3([1, 1, 1], [0.36, 0.34, 0.42], dimK);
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

  const DYN = ['vase', 'timer', 'cloth', 'keys', 'mp', 'update', 'loupe', 'service', 'tissue'];
  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    dimK = 0;
    for (const p of Object.values(P)) {
      seatPhone(p.phone);
      p.phone.visible = true;
      p.mount.position.set(0, 0, 0);
      p.mount.rotation.set(0, 0, 0);
      p.stand.visible = true;
      p.softbox.userData.set(0);
      p.print.userData.set(printBlur);
      p.print.position.set(...POS.print);
      p.print.rotation.set(0, 0.32, 0);
      for (const k of DYN) {
        p[k].visible = false;
        if (POS[k]) p[k].position.set(...POS[k]);
      }
      p.vase.rotation.set(0, 0, 0);
      p.keys.rotation.set(0, 0, 0);
      p.cloth.rotation.set(0, 0, 0);
      p.loupe.rotation.set(0, 0, 0);
      p.timer.userData.spin.rotation.set(0, 0, 0);
      p.mp.userData.spin.rotation.set(0, 0, 0);
      p.update.userData.set(0);
      p.update.userData.head.position.y = 0.92;
      p.update.userData.head.rotation.set(0, 0, 0);
      p.finger.visible = false;
      for (const c of p.caps) {
        c.visible = false;
        c.rotation.set(0, 0, 0);
        c.scale.setScalar(1);
        c.userData.lit(0);
      }
      for (const k of ['smudge', 'scratch', 'dust', 'crack']) p.lens[k].userData.set(0);
      p.lens.protector.visible = false;
      p.lens.protector.position.set(AT.cam[0], AT.cam[1], -DIM.d / 2 - 0.046);
      p.lens.protector.rotation.set(0, Math.PI, 0);
    }
    apply();
  };
  begin();

  return {
    root, Z, P, DIM, SCREEN_PX, TABLE, POS, SEAT,
    ui, screens, begin, zone, fx, cam, pt,
    prints: { blur: printBlur, sharp: printSharp },
    /** World point (with the zone offset) -> the zone's own frame. */
    local: (p) => [p[0] - (ZONES[cur] || 0), p[1], p[2]],
    /** A zone-local point -> world. */
    world: (p) => [p[0] + (ZONES[cur] || 0), p[1], p[2]],
    /** The props of the current zone. */
    props: () => P[cur],
    /** 0 = the softbox is on, 1 = the studio is dark. */
    set dim(v) {
      dimK = v;
    },
    get dim() {
      return dimK;
    },
    get zoneName() {
      return cur;
    },
  };
}
