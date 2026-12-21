// art.js — the code-drawn illustration layer for the full-2D topic "Apa Itu API".
// Everything here is Canvas 2D: gradients, paths, patterns. No images, no 3D, no WAV.
// Hero objects: phone with app UI, server rack, cloud, browser window, JSON card,
// database cylinder, contract document, app tiles, packet flows, API hub.
// Colours stay muted and warm (AGENTS.md, "Visual quality"); accents come from the chapter.
import { LINE, PAPER, PANEL } from './look.js';

const BASE = '#0f1116';
const BONE = '236,234,227';
const EDGE = '#39414e';
const METAL = ['#2a303b', '#171b22'];
const SCREEN = '#0b0f15';
const OK = '#30d158';
const WARN = '#ffd60a';
const ERR = '#ff453a';

/** Overscan backdrop: vertical base, a warm radial glow and a vignette. Paints past every edge
 *  (48 px), so the slow camera drift never reveals the frame border. */
export function bg(K, tint = '#64d2ff', glowY = 760) {
  const { ctx, W, H } = K;
  ctx.fillStyle = BASE;
  ctx.fillRect(-48, -48, W + 96, H + 96);
  const g = ctx.createLinearGradient(0, -48, 0, H + 48);
  g.addColorStop(0, '#14171d');
  g.addColorStop(0.55, '#101319');
  g.addColorStop(1, '#0b0d11');
  ctx.fillStyle = g;
  ctx.fillRect(-48, -48, W + 96, H + 96);
  glow(K, W / 2, glowY, 760, tint, 0.13);
  glow(K, W / 2, glowY, 340, tint, 0.07);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(-48, -48, W + 96, H + 96);
}

/** Soft radial glow. */
export function glow(K, x, y, r, color, a = 0.3) {
  const { ctx } = K;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, K.rgba(color, a));
  g.addColorStop(1, K.rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.fill();
}

/** A bone hairline across the picture with faded ends (never black, never over words). */
export function floorLine(K, y, a = 1) {
  const { ctx, W } = K;
  const g = ctx.createLinearGradient(60, 0, W - 60, 0);
  g.addColorStop(0, `rgba(${BONE},0)`);
  g.addColorStop(0.2, `rgba(${BONE},${0.22 * a})`);
  g.addColorStop(0.8, `rgba(${BONE},${0.22 * a})`);
  g.addColorStop(1, `rgba(${BONE},0)`);
  ctx.strokeStyle = g;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, y);
  ctx.lineTo(W - 40, y);
  ctx.stroke();
}

/** Contact shadow ellipse under a standing object. */
export function shadow(K, x, y, rx, ry, a = 0.4) {
  const { ctx } = K;
  const g = ctx.createRadialGradient(x, y, 0, x, y, rx);
  g.addColorStop(0, `rgba(0,0,0,${a})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, K.TAU);
  ctx.fill();
  ctx.restore();
}

/** Slow drifting dust motes — deterministic, frame-independent. */
export function dust(K, t, n = 16, seed = 1, y0 = 360, y1 = 1300) {
  const { ctx, W, clamp } = K;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const sx = (i * 137.5 + seed * 61) % 1000;
    const x = ((sx / 1000) * (W + 80) - 40 + t * (5 + (i % 4) * 2)) % (W + 80);
    const y = y0 + (((i * 89 + seed * 31) % 1000) / 1000) * (y1 - y0) + Math.sin(t * 0.5 + i) * 14;
    const r = 1.6 + (i % 3) * 1.1;
    const a = (0.07 + (i % 5) * 0.028) * clamp(1 - Math.abs(Math.sin(t * 0.3 + i * 2)) * 0.35);
    ctx.fillStyle = `rgba(${BONE},${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc((((x % (W + 80)) + (W + 80)) % (W + 80)) - 40, y, r, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** One line of tracked caps in a given font family. */
export function caps(K, str, x, y, size, color, o = {}) {
  const { ctx } = K;
  ctx.save();
  ctx.font = K.fontOf(o.weight || 700, size, o.family || K.SANS);
  ctx.letterSpacing = `${o.ls ?? size * 0.14}px`;
  ctx.fillStyle = color;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.baseline || 'alphabetic';
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Faint drifting code glyphs — deterministic texture behind the heroes. */
export function glyphField(K, t, seed = 3, n = 10) {
  const { ctx, W, clamp } = K;
  const words = ['{}', '=>', 'GET', '[]', ':', '200', '->', '""', '&&', 'fn'];
  ctx.save();
  ctx.font = K.fontOf(700, 34, K.MONO);
  ctx.textAlign = 'center';
  for (let i = 0; i < n; i++) {
    const sx = (i * 271 + seed * 97) % 1000;
    const x = (sx / 1000) * W;
    const y = 340 + (((i * 173 + seed * 53) % 1000) / 1000) * 980 + Math.sin(t * 0.22 + i * 1.7) * 22;
    const a = 0.05 + (i % 4) * 0.016;
    ctx.fillStyle = `rgba(${BONE},${a})`;
    ctx.fillText(words[(i + seed) % words.length], x, y);
  }
  ctx.restore();
  void clamp;
}

/* ── heroes ────────────────────────────────────────────────────────────── */

/** A smartphone with a full app UI: dynamic island, status bar, header, hero card,
 *  list rows, bottom nav, home indicator and a glass sweep. o: { acc, t, title, rows } */
export function phoneUI(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const h = w * 2.06;
  const acc = o.acc || '#64d2ff';
  const t = o.t || 0;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  const s = 0.94 + 0.06 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 16, w * 0.62, 26, 0.5);
  // body
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  const body = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  body.addColorStop(0, '#333a46');
  body.addColorStop(0.5, '#22272f');
  body.addColorStop(1, '#14171d');
  K.rr(ctx, -w / 2, -h / 2, w, h, w * 0.13);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#454d5c';
  ctx.stroke();
  // side buttons
  ctx.fillStyle = '#3a414e';
  K.rr(ctx, w / 2 + 2, -h * 0.16, 5, h * 0.1, 3);
  ctx.fill();
  K.rr(ctx, w / 2 + 2, -h * 0.03, 5, h * 0.14, 3);
  ctx.fill();
  // screen
  const m = w * 0.045;
  const sw = w - m * 2;
  const sh = h - m * 2;
  K.rr(ctx, -w / 2 + m, -h / 2 + m, sw, sh, w * 0.1);
  ctx.fillStyle = SCREEN;
  ctx.fill();
  ctx.save();
  K.rr(ctx, -w / 2 + m, -h / 2 + m, sw, sh, w * 0.1);
  ctx.clip();
  const sx0 = -w / 2 + m;
  const sy0 = -h / 2 + m;
  // status bar
  ctx.font = K.fontOf(700, w * 0.052, K.MONO);
  ctx.fillStyle = `rgba(${BONE},0.9)`;
  ctx.textAlign = 'left';
  ctx.fillText('9:41', sx0 + w * 0.075, sy0 + w * 0.115);
  // signal bars + battery
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = `rgba(${BONE},${i < 3 ? 0.85 : 0.35})`;
    ctx.fillRect(sx0 + sw - w * 0.235 + i * w * 0.03, sy0 + w * 0.085 - i * w * 0.014, w * 0.02, w * 0.028 + i * w * 0.014);
  }
  K.rr(ctx, sx0 + sw - w * 0.095, sy0 + w * 0.066, w * 0.06, w * 0.036, 4);
  ctx.strokeStyle = `rgba(${BONE},0.6)`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = OK;
  K.rr(ctx, sx0 + sw - w * 0.09, sy0 + w * 0.071, w * 0.04, w * 0.026, 2);
  ctx.fill();
  // dynamic island
  ctx.fillStyle = '#000';
  K.rr(ctx, -w * 0.14, sy0 + w * 0.045, w * 0.28, w * 0.075, w * 0.04);
  ctx.fill();
  // header
  const hy = sy0 + w * 0.30;
  ctx.font = K.fontOf(800, w * 0.085, K.SANS);
  ctx.fillStyle = `rgba(${BONE},0.95)`;
  ctx.textAlign = 'left';
  ctx.fillText(o.title || 'Menu hari ini', sx0 + w * 0.075, hy);
  ctx.beginPath();
  ctx.arc(sx0 + sw - w * 0.1, hy - w * 0.028, w * 0.055, 0, K.TAU);
  ctx.fillStyle = K.rgba(acc, 0.9);
  ctx.fill();
  // hero card
  const cy = hy + w * 0.09;
  const ch = w * 0.34;
  const hg = ctx.createLinearGradient(sx0, cy, sx0 + sw, cy + ch);
  hg.addColorStop(0, K.rgba(acc, 0.95));
  hg.addColorStop(1, K.rgba(acc, 0.45));
  K.rr(ctx, sx0 + w * 0.06, cy, sw - w * 0.12, ch, w * 0.05);
  ctx.fillStyle = hg;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  K.rr(ctx, sx0 + w * 0.12, cy + ch * 0.28, sw * 0.5, w * 0.038, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  K.rr(ctx, sx0 + w * 0.12, cy + ch * 0.55, sw * 0.34, w * 0.03, 6);
  ctx.fill();
  // list rows
  const rows = o.rows || ['Pesan', 'Bayar', 'Lacak'];
  rows.forEach((r, i) => {
    const ry = cy + ch + w * 0.1 + i * w * 0.19;
    ctx.beginPath();
    ctx.arc(sx0 + w * 0.13, ry, w * 0.055, 0, K.TAU);
    ctx.fillStyle = K.rgba(acc, 0.16 + (i % 2) * 0.08);
    ctx.fill();
    ctx.fillStyle = acc;
    ctx.fillRect(sx0 + w * 0.112, ry - w * 0.02, w * 0.036, w * 0.036);
    ctx.fillStyle = `rgba(${BONE},0.8)`;
    K.rr(ctx, sx0 + w * 0.24, ry - w * 0.032, sw * (0.44 - i * 0.06), w * 0.03, 5);
    ctx.fill();
    ctx.fillStyle = `rgba(${BONE},0.28)`;
    K.rr(ctx, sx0 + w * 0.24, ry + w * 0.018, sw * 0.26, w * 0.024, 5);
    ctx.fill();
    // chevron
    ctx.strokeStyle = `rgba(${BONE},0.4)`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx0 + sw - w * 0.11, ry - w * 0.03);
    ctx.lineTo(sx0 + sw - w * 0.07, ry);
    ctx.lineTo(sx0 + sw - w * 0.11, ry + w * 0.03);
    ctx.stroke();
    void r;
  });
  // bottom nav
  const ny = sy0 + sh - w * 0.17;
  ctx.strokeStyle = `rgba(${BONE},0.14)`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx0 + w * 0.06, ny - w * 0.055);
  ctx.lineTo(sx0 + sw - w * 0.06, ny - w * 0.055);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const nx = sx0 + w * 0.16 + i * (sw - w * 0.32) / 3;
    ctx.fillStyle = i === 0 ? acc : `rgba(${BONE},0.35)`;
    K.rr(ctx, nx - w * 0.035, ny - w * 0.03, w * 0.07, w * 0.06, w * 0.016);
    ctx.fill();
  }
  // home indicator
  ctx.fillStyle = `rgba(${BONE},0.5)`;
  K.rr(ctx, -w * 0.17, sy0 + sh - w * 0.055, w * 0.34, w * 0.022, 6);
  ctx.fill();
  // glass sweep
  const gl = ctx.createLinearGradient(sx0, sy0, sx0 + sw * 0.7, sy0 + sh);
  gl.addColorStop(0, 'rgba(255,255,255,0.10)');
  gl.addColorStop(0.35, 'rgba(255,255,255,0.02)');
  gl.addColorStop(0.6, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(sx0, sy0, sw, sh);
  ctx.restore();
  ctx.restore();
}

/** A server rack: cabinet, four units with blinking LEDs, vents and label bars. */
export function serverRack(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const h = w * 1.42;
  const acc = o.acc || '#64d2ff';
  const t = o.t || 0;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 24);
  const s = 0.95 + 0.05 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 14, w * 0.6, 22, 0.45);
  // cabinet
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  const cab = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  cab.addColorStop(0, METAL[0]);
  cab.addColorStop(0.5, '#1d222b');
  cab.addColorStop(1, METAL[1]);
  K.rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = cab;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = EDGE;
  ctx.stroke();
  // top vent strip
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  K.rr(ctx, -w / 2 + 16, -h / 2 + 14, w - 32, 26, 8);
  ctx.fill();
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(-w / 2 + 26 + i * ((w - 52) / 10), -h / 2 + 19, (w - 52) / 16, 16);
  }
  // units
  const units = 4;
  const uy0 = -h / 2 + 56;
  const uh = (h - 56 - 30) / units;
  for (let u = 0; u < units; u++) {
    const uy = uy0 + u * uh;
    ctx.fillStyle = u % 2 ? '#141922' : '#171d27';
    K.rr(ctx, -w / 2 + 14, uy + 6, w - 28, uh - 12, 10);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.07)';
    ctx.stroke();
    // handle
    ctx.fillStyle = '#2c333f';
    K.rr(ctx, -w / 2 + 26, uy + uh * 0.3, 8, uh * 0.4, 4);
    ctx.fill();
    // LEDs
    for (let l = 0; l < 5; l++) {
      const blink = (Math.floor(t * 3 + u * 1.7 + l) % 4) !== 0;
      const col = l === 4 ? WARN : OK;
      ctx.fillStyle = blink ? col : 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(-w / 2 + 54 + l * 20, uy + uh * 0.5, 5, 0, K.TAU);
      ctx.fill();
      if (blink && l < 2) {
        ctx.shadowColor = col;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
    // vent slits
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 3;
    for (let v = 0; v < 7; v++) {
      const vx = w / 2 - 116 + v * 14;
      ctx.beginPath();
      ctx.moveTo(vx, uy + uh * 0.3);
      ctx.lineTo(vx, uy + uh * 0.7);
      ctx.stroke();
    }
    // label
    ctx.fillStyle = `rgba(${BONE},0.22)`;
    K.rr(ctx, w / 2 - 78, uy + uh * 0.42, 46, 10, 5);
    ctx.fill();
    // port lights
    ctx.fillStyle = u === 0 ? acc : `rgba(${BONE},0.3)`;
    K.rr(ctx, w / 2 - 24, uy + uh * 0.38, 10, 10, 3);
    ctx.fill();
  }
  // feet + acc edge glow
  ctx.fillStyle = '#0c0e12';
  K.rr(ctx, -w / 2 + 20, h / 2 - 8, 40, 14, 5);
  ctx.fill();
  K.rr(ctx, w / 2 - 60, h / 2 - 8, 40, 14, 5);
  ctx.fill();
  const eg = ctx.createLinearGradient(w / 2 - 16, 0, w / 2, 0);
  eg.addColorStop(0, K.rgba(acc, 0));
  eg.addColorStop(1, K.rgba(acc, 0.55));
  ctx.fillStyle = eg;
  K.rr(ctx, w / 2 - 16, -h / 2 + 40, 16, h - 80, 8);
  ctx.fill();
  ctx.restore();
}

/** A puffy cloud with rim light; o.arrow = 'up' | 'down' draws a chevron inside. */
export function cloudSvc(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.acc || '#64d2ff';
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 20);
  const sc = 0.9 + 0.1 * E.outBack(kk);
  ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  const g = ctx.createLinearGradient(0, -s * 0.5, 0, s * 0.4);
  g.addColorStop(0, '#f2f5fa');
  g.addColorStop(0.6, '#d7dee9');
  g.addColorStop(1, '#b9c3d2');
  ctx.beginPath();
  ctx.arc(-s * 0.24, s * 0.06, s * 0.24, 0, K.TAU);
  ctx.arc(s * 0.02, -s * 0.14, s * 0.32, 0, K.TAU);
  ctx.arc(s * 0.28, s * 0.07, s * 0.22, 0, K.TAU);
  ctx.rect(-s * 0.46, s * 0.05, s * 0.94, s * 0.24);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = Math.max(2, s * 0.02);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.stroke();
  // top highlight
  ctx.beginPath();
  ctx.ellipse(-s * 0.06, -s * 0.26, s * 0.16, s * 0.07, -0.3, 0, K.TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fill();
  if (o.arrow) {
    const dir = o.arrow === 'up' ? -1 : 1;
    ctx.strokeStyle = o.arrowColor || '#1b2430';
    ctx.lineWidth = s * 0.07;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, s * 0.02 + dir * -s * 0.1);
    ctx.lineTo(0, s * 0.02 + dir * s * 0.14);
    ctx.moveTo(-s * 0.11, s * 0.02 + dir * s * 0.03);
    ctx.lineTo(0, s * 0.02 + dir * -s * 0.1);
    ctx.lineTo(s * 0.11, s * 0.02 + dir * s * 0.03);
    ctx.stroke();
    void acc;
  }
  ctx.restore();
}

/** A browser window: traffic lights, tab, URL bar with padlock, content skeleton. */
export function browserWin(K, x, y, w, h, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.acc || '#64d2ff';
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 22);
  const s = 0.95 + 0.05 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 14, w * 0.55, 20, 0.45);
  // frame
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  K.rr(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fillStyle = '#12151c';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = EDGE;
  ctx.stroke();
  // title bar
  ctx.save();
  K.rr(ctx, -w / 2, -h / 2, w, 54, 16);
  ctx.clip();
  ctx.fillStyle = '#1a1f29';
  ctx.fillRect(-w / 2, -h / 2, w, 54);
  ctx.restore();
  const dots = ['#ff5f57', '#febc2e', '#28c840'];
  dots.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(-w / 2 + 30 + i * 26, -h / 2 + 27, 8, 0, K.TAU);
    ctx.fillStyle = c;
    ctx.fill();
  });
  // tab
  ctx.fillStyle = '#232a35';
  K.rr(ctx, -w / 2 + 120, -h / 2 + 12, 170, 42, 10);
  ctx.fill();
  ctx.fillStyle = `rgba(${BONE},0.75)`;
  ctx.font = K.fontOf(700, 19, K.SANS);
  ctx.textAlign = 'left';
  ctx.fillText(o.tab || 'aplikasi', -w / 2 + 138, -h / 2 + 39);
  // URL bar
  const uy = -h / 2 + 66;
  ctx.fillStyle = '#0d1015';
  K.rr(ctx, -w / 2 + 18, uy, w - 36, 40, 20);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  ctx.stroke();
  // padlock
  ctx.strokeStyle = OK;
  ctx.lineWidth = 3;
  const lx = -w / 2 + 42;
  const ly = uy + 20;
  ctx.beginPath();
  ctx.arc(lx, ly - 3, 7, Math.PI, 0);
  ctx.stroke();
  K.rr(ctx, lx - 10, ly - 3, 20, 15, 4);
  ctx.stroke();
  ctx.font = K.fontOf(600, 19, K.MONO);
  ctx.fillStyle = `rgba(${BONE},0.7)`;
  ctx.fillText(o.url || 'api.aplikasi.id/v1/menu', -w / 2 + 64, uy + 27);
  // content
  const cy0 = uy + 58;
  ctx.fillStyle = K.rgba(acc, 0.22);
  K.rr(ctx, -w / 2 + 24, cy0, w * 0.36, h * 0.42, 12);
  ctx.fill();
  ctx.fillStyle = K.rgba(acc, 0.5);
  K.rr(ctx, -w / 2 + 40, cy0 + h * 0.3, w * 0.16, 14, 7);
  ctx.fill();
  const lw = [0.9, 0.74, 0.82, 0.6];
  lw.forEach((f, i) => {
    ctx.fillStyle = `rgba(${BONE},${i === 0 ? 0.5 : 0.2})`;
    K.rr(ctx, -w / 2 + 24 + w * 0.4, cy0 + 14 + i * 44, (w * 0.52) * f, i === 0 ? 22 : 14, 7);
    ctx.fill();
  });
  // status strip
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(-w / 2 + 4, h / 2 - 26, w - 8, 22);
  ctx.font = K.fontOf(600, 15, K.MONO);
  ctx.fillStyle = `rgba(${BONE},0.5)`;
  ctx.fillText('200 OK · 42 ms', -w / 2 + 18, h / 2 - 10);
  ctx.restore();
}

/** A JSON response card with syntax colours and a blinking caret. */
export function jsonCard(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.acc || '#64d2ff';
  const t = o.t || 0;
  const kk = clamp(k);
  const rows = o.rows || [
    ['kota', '"Jakarta"', 'str'],
    ['cuaca', '"hujan"', 'str'],
    ['suhu', '28', 'num'],
  ];
  const lh = 40;
  const h = 96 + rows.length * lh + 34;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 24);
  const s = 0.95 + 0.05 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 14, w * 0.55, 20, 0.5);
  // body
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  K.rr(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fillStyle = '#101319';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = LINE;
  ctx.stroke();
  // header
  ctx.save();
  K.rr(ctx, -w / 2, -h / 2, w, 50, 16);
  ctx.clip();
  ctx.fillStyle = '#171c25';
  ctx.fillRect(-w / 2, -h / 2, w, 50);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2 + 50);
  ctx.lineTo(w / 2, -h / 2 + 50);
  ctx.stroke();
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(-w / 2 + 26 + i * 24, -h / 2 + 25, 7, 0, K.TAU);
    ctx.fillStyle = c;
    ctx.fill();
  });
  ctx.font = K.fontOf(700, 19, K.MONO);
  ctx.fillStyle = `rgba(${BONE},0.6)`;
  ctx.textAlign = 'right';
  ctx.fillText(o.title || 'response.json', w / 2 - 20, -h / 2 + 32);
  // code
  const x0 = -w / 2 + 26;
  let yy = -h / 2 + 92;
  ctx.textAlign = 'left';
  ctx.font = K.fontOf(700, 24, K.MONO);
  ctx.fillStyle = `rgba(${BONE},0.85)`;
  ctx.fillText('{', x0, yy);
  rows.forEach((r) => {
    yy += lh;
    ctx.fillStyle = acc;
    ctx.fillText(`  "${r[0]}"`, x0, yy);
    ctx.fillStyle = `rgba(${BONE},0.55)`;
    ctx.fillText(':', x0 + ctx.measureText(`  "${r[0]}"`).width + 8, yy);
    const vx = x0 + ctx.measureText(`  "${r[0]}": `).width + 14;
    ctx.fillStyle = r[2] === 'num' ? WARN : OK;
    ctx.fillText(r[1], vx, yy);
    ctx.fillStyle = `rgba(${BONE},0.4)`;
    ctx.fillText(',', vx + ctx.measureText(r[1]).width + 6, yy);
  });
  yy += lh;
  ctx.fillStyle = `rgba(${BONE},0.85)`;
  ctx.fillText('}', x0, yy);
  // caret
  if ((t * 2) % 1 < 0.55) {
    ctx.fillStyle = acc;
    ctx.fillRect(x0 + 14, yy - 24, 12, 28);
  }
  ctx.restore();
}

/** A database cylinder with bands and slot LEDs. */
export function dbCyl(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.acc || '#64d2ff';
  const kk = clamp(k);
  const rx = s / 2;
  const ry = s * 0.17;
  const bh = s * 0.72;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 22);
  const sc = 0.94 + 0.06 * E.outExpo(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, bh / 2 + ry + 12, rx * 1.1, 18, 0.45);
  // body
  const body = ctx.createLinearGradient(-rx, 0, rx, 0);
  body.addColorStop(0, '#2b323f');
  body.addColorStop(0.45, '#20262f');
  body.addColorStop(1, '#14181f');
  ctx.beginPath();
  ctx.moveTo(-rx, -bh / 2);
  ctx.lineTo(-rx, bh / 2);
  ctx.ellipse(0, bh / 2, rx, ry, 0, Math.PI, 0, true);
  ctx.lineTo(rx, -bh / 2);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = EDGE;
  ctx.stroke();
  // bands
  ctx.strokeStyle = `rgba(${BONE},0.16)`;
  ctx.lineWidth = 3;
  for (const by of [-bh * 0.18, bh * 0.14]) {
    ctx.beginPath();
    ctx.ellipse(0, by, rx, ry, 0, 0, Math.PI);
    ctx.stroke();
  }
  // top
  const tg = ctx.createLinearGradient(0, -bh / 2 - ry, 0, -bh / 2 + ry);
  tg.addColorStop(0, '#39414f');
  tg.addColorStop(1, '#262c37');
  ctx.beginPath();
  ctx.ellipse(0, -bh / 2, rx, ry, 0, 0, K.TAU);
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.strokeStyle = '#454e5e';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -bh / 2, rx * 0.6, ry * 0.6, 0, 0, K.TAU);
  ctx.strokeStyle = `rgba(${BONE},0.2)`;
  ctx.lineWidth = 2;
  ctx.stroke();
  // LEDs
  for (let i = 0; i < 3; i++) {
    const on = (Math.floor((o.t || 0) * 2.5) + i) % 3 !== 0;
    ctx.beginPath();
    ctx.arc(-rx + 22, -bh * 0.22 + i * 34, 6, 0, K.TAU);
    ctx.fillStyle = i === 0 ? acc : on ? OK : 'rgba(255,255,255,0.15)';
    ctx.fill();
  }
  // label
  ctx.font = K.fontOf(700, 22, K.MONO);
  ctx.fillStyle = `rgba(${BONE},0.55)`;
  ctx.textAlign = 'right';
  ctx.fillText(o.label || 'data.db', rx - 18, bh * 0.3);
  ctx.restore();
}

/** A rounded app tile with an icon glyph; gentle float when o.t is given. */
export function appTile(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.acc || '#64d2ff';
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  const float = o.t != null ? Math.sin(o.t * 0.9 + (o.phase || 0)) * 7 : 0;
  ctx.translate(x, y + float);
  const sc = 0.8 + 0.2 * E.outBack(kk);
  ctx.scale(sc, sc);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  const g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
  g.addColorStop(0, '#242a34');
  g.addColorStop(1, '#161a21');
  K.rr(ctx, -s / 2, -s / 2, s, s, s * 0.24);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.stroke();
  // top highlight
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  K.rr(ctx, -s / 2 + 8, -s / 2 + 8, s - 16, s * 0.3, s * 0.16);
  ctx.fill();
  K.ico(o.icon || 'bolt', 0, 0, s * 0.5, acc, s * 0.062, kk);
  ctx.restore();
}

/** A curved flow of packets between two points: dashed lane + travelling dots. */
export function flowPath(K, t, p0, p1, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.acc || '#64d2ff';
  const bow = o.bow ?? -70;
  const cx = (p0[0] + p1[0]) / 2;
  const cy = (p0[1] + p1[1]) / 2 + bow;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  // lane
  ctx.strokeStyle = K.rgba(acc, 0.35);
  ctx.lineWidth = 3.5;
  ctx.setLineDash([16, 20]);
  ctx.lineDashOffset = -(o.reverse ? -1 : 1) * t * 55;
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  ctx.quadraticCurveTo(cx, cy, p1[0], p1[1]);
  ctx.stroke();
  ctx.setLineDash([]);
  // arrow head
  if (o.head !== false) {
    const u = 1 - 0.03;
    const qx = (1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * cx + u * u * p1[0];
    const qy = (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * cy + u * u * p1[1];
    const dx = 2 * (1 - u) * (cx - p0[0]) + 2 * u * (p1[0] - cx);
    const dy = 2 * (1 - u) * (cy - p0[1]) + 2 * u * (p1[1] - cy);
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(qx, qy);
    ctx.rotate(ang);
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(-10, 12);
    ctx.lineTo(-10, -12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // packets
  const n = o.n ?? 3;
  const speed = o.speed ?? 0.32;
  const dir = o.reverse ? -1 : 1;
  for (let i = 0; i < n; i++) {
    let u = ((t * speed * dir + i / n) % 1 + 1) % 1;
    const px = (1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * cx + u * u * p1[0];
    const py = (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * cy + u * u * p1[1];
    ctx.shadowColor = acc;
    ctx.shadowBlur = 16;
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, K.TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(px - 2.5, py - 2.5, 3.2, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Central API hub: core disc, dashed orbit, satellite dots, expanding pulse rings. */
export function hub(K, x, y, r, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.acc || '#64d2ff';
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y);
  const sc = 0.85 + 0.15 * E.outBack(kk);
  ctx.scale(sc, sc);
  // pulse rings
  for (let i = 0; i < 2; i++) {
    const u = ((t * 0.5 + i * 0.5) % 1);
    ctx.strokeStyle = K.rgba(acc, (1 - u) * 0.4 * kk);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r * (1 + u * 1.1), 0, K.TAU);
    ctx.stroke();
  }
  // orbit
  ctx.strokeStyle = `rgba(${BONE},0.22)`;
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 14]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.55, 0, K.TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  // core
  ctx.shadowColor = K.rgba(acc, 0.7);
  ctx.shadowBlur = 44;
  const cg = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r);
  cg.addColorStop(0, '#2c3442');
  cg.addColorStop(0.7, '#1a1f28');
  cg.addColorStop(1, '#12151b');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, K.TAU);
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 5;
  ctx.strokeStyle = acc;
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = `rgba(${BONE},0.35)`;
  ctx.beginPath();
  ctx.arc(0, 0, r - 12, 0, K.TAU);
  ctx.stroke();
  // label
  ctx.font = K.fontOf(800, r * 0.52, K.DISPLAY);
  ctx.fillStyle = `rgba(${BONE},0.95)`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('API', 0, r * 0.03);
  ctx.textBaseline = 'alphabetic';
  // satellites
  const n = o.sats ?? 5;
  for (let i = 0; i < n; i++) {
    const ang = t * 0.5 + (i * K.TAU) / n;
    const sx = Math.cos(ang) * r * 1.55;
    const sy = Math.sin(ang) * r * 1.55;
    ctx.beginPath();
    ctx.arc(sx, sy, 13, 0, K.TAU);
    ctx.fillStyle = i % 2 ? acc : `rgba(${BONE},0.85)`;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#12151b';
    ctx.stroke();
  }
  ctx.restore();
}

/** A restaurant cloche (serving dome) on a plate — the waiter analogy hero. */
export function cloche(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 24);
  const sc = 0.94 + 0.06 * E.outExpo(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, s * 0.34, s * 0.62, 24, 0.5);
  // plate
  const pg = ctx.createLinearGradient(-s * 0.6, 0, s * 0.6, 0);
  pg.addColorStop(0, '#dcd7ca');
  pg.addColorStop(0.5, '#efeade');
  pg.addColorStop(1, '#c7c1b2');
  ctx.beginPath();
  ctx.ellipse(0, s * 0.28, s * 0.6, s * 0.13, 0, 0, K.TAU);
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#a9a294';
  ctx.stroke();
  // dome
  const dg = ctx.createLinearGradient(-s * 0.45, -s * 0.3, s * 0.45, s * 0.3);
  dg.addColorStop(0, '#f6f2e7');
  dg.addColorStop(0.55, '#ddd7c8');
  dg.addColorStop(1, '#b3ac9c');
  ctx.beginPath();
  ctx.moveTo(-s * 0.47, s * 0.24);
  ctx.arc(0, s * 0.24, s * 0.47, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = dg;
  ctx.fill();
  ctx.strokeStyle = '#8f887a';
  ctx.lineWidth = 3;
  ctx.stroke();
  // shine
  ctx.beginPath();
  ctx.ellipse(-s * 0.17, -s * 0.08, s * 0.1, s * 0.2, 0.5, 0, K.TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.fill();
  // rim
  ctx.beginPath();
  ctx.ellipse(0, s * 0.24, s * 0.47, s * 0.1, 0, 0, Math.PI);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 4;
  ctx.stroke();
  // handle
  ctx.fillStyle = '#8f887a';
  K.rr(ctx, -s * 0.06, -s * 0.34, s * 0.12, s * 0.12, 6);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -s * 0.36, s * 0.075, 0, K.TAU);
  ctx.fillStyle = '#e7e1d2';
  ctx.fill();
  ctx.strokeStyle = '#8f887a';
  ctx.lineWidth = 3;
  ctx.stroke();
  void o;
  ctx.restore();
}

/** A contract document: warm paper, heading, text lines, signature squiggle and wax seal. */
export function contractDoc(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.acc || '#bf5af2';
  const kk = clamp(k);
  const h = w * 1.3;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  ctx.rotate(-0.03);
  const s = 0.94 + 0.06 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 6, h / 2 + 14, w * 0.55, 20, 0.5);
  // paper
  const pg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  pg.addColorStop(0, '#f4f0e4');
  pg.addColorStop(1, '#e2dbc9');
  K.rr(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#c9c1ab';
  ctx.stroke();
  // folded corner
  ctx.beginPath();
  ctx.moveTo(w / 2 - 54, -h / 2);
  ctx.lineTo(w / 2, -h / 2 + 54);
  ctx.lineTo(w / 2 - 54, -h / 2 + 54);
  ctx.closePath();
  ctx.fillStyle = '#cfc7b2';
  ctx.fill();
  // heading
  ctx.font = K.fontOf(800, 26, K.SANS);
  ctx.fillStyle = '#2c2820';
  ctx.textAlign = 'left';
  ctx.letterSpacing = '3px';
  ctx.fillText(o.title || 'KONTRAK API', -w / 2 + 34, -h / 2 + 66);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = acc;
  ctx.fillRect(-w / 2 + 34, -h / 2 + 82, w * 0.36, 7);
  // text lines
  const widths = [0.86, 0.7, 0.9, 0.62, 0.8, 0.74];
  widths.forEach((f, i) => {
    ctx.fillStyle = `rgba(44,40,32,${i % 2 ? 0.24 : 0.3})`;
    K.rr(ctx, -w / 2 + 34, -h / 2 + 122 + i * 44, (w - 68) * f, 14, 7);
    ctx.fill();
  });
  // signature
  ctx.strokeStyle = 'rgba(40,60,120,0.75)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 44, h / 2 - 84);
  ctx.bezierCurveTo(-w / 2 + 90, h / 2 - 130, -w / 2 + 120, h / 2 - 40, -w / 2 + 160, h / 2 - 92);
  ctx.bezierCurveTo(-w / 2 + 190, h / 2 - 128, -w / 2 + 210, h / 2 - 60, -w / 2 + 250, h / 2 - 96);
  ctx.stroke();
  ctx.fillStyle = 'rgba(44,40,32,0.4)';
  ctx.fillRect(-w / 2 + 40, h / 2 - 66, 240, 3);
  ctx.font = K.fontOf(700, 16, K.SANS);
  ctx.fillStyle = 'rgba(44,40,32,0.55)';
  ctx.fillText('dua pihak', -w / 2 + 44, h / 2 - 40);
  // wax seal
  const sx = w / 2 - 74;
  const sy = h / 2 - 86;
  ctx.beginPath();
  ctx.arc(sx, sy, 52, 0, K.TAU);
  ctx.fillStyle = acc;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = K.rgba(acc, 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx, sy, 40, 0, K.TAU);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // check inside seal
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(sx - 18, sy + 1);
  ctx.lineTo(sx - 5, sy + 15);
  ctx.lineTo(sx + 20, sy - 15);
  ctx.stroke();
  ctx.restore();
}

/** A keycap-style method chip (GET / POST / DELETE …). */
export function chip(K, str, x, y, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const color = o.color || OK;
  const fs = o.size || 34;
  ctx.font = K.fontOf(800, fs, K.MONO);
  const tw = ctx.measureText(str).width;
  const w = tw + fs * 1.6;
  const h = fs * 1.9;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 16);
  // keycap
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  K.rr(ctx, -w / 2, -h / 2, w, h, 12);
  ctx.fillStyle = '#171c24';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = K.rgba(color, 0.85);
  ctx.stroke();
  ctx.fillStyle = color;
  K.rr(ctx, -w / 2, -h / 2, w, 8, 4);
  ctx.fill();
  ctx.font = K.fontOf(800, fs, K.MONO);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, 0, fs * 0.12);
  ctx.textBaseline = 'alphabetic';
  ctx.restore();
}

/** A status card: big code + caption, coloured border. */
export function statusCard(K, code, caption, x, y, w, k, color) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const h = 168;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 20);
  const s = 0.9 + 0.1 * E.outBack(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 12, w * 0.5, 16, 0.4);
  K.rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = '#14181f';
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = K.rgba(color, 0.14);
  K.rr(ctx, -w / 2 + 3, -h / 2 + 3, w - 6, 54, 15);
  ctx.fill();
  ctx.font = K.fontOf(800, 54, K.MONO);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(code, 0, -h / 2 + 46);
  ctx.font = K.fontOf(700, 24, K.SANS);
  ctx.fillStyle = `rgba(${BONE},0.85)`;
  ctx.fillText(caption, 0, 14 + 18);
  ctx.restore();
}

/** Big animated chevrons showing a request direction. dir: 1 = right, -1 = left. */
export function chevrons(K, t, x, y, size, dir, k, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const u = ((t * 1.4 - i * 0.22) % 1 + 1) % 1;
    const a = (0.25 + 0.65 * Math.sin(u * Math.PI)) * kk;
    const ox = i * size * 0.75;
    ctx.strokeStyle = K.rgba(color, clamp(a));
    ctx.lineWidth = size * 0.24;
    ctx.beginPath();
    ctx.moveTo(ox, -size * 0.5);
    ctx.lineTo(ox + size * 0.5, 0);
    ctx.lineTo(ox, size * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}
