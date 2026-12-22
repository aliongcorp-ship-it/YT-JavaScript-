// art.js — the code-drawn illustration layer for "Apa Itu End-to-End Encryption?".
// Everything here is Canvas 2D: gradients, paths, patterns. No images, no 3D, no WAV.
// Matte, film-like finishes only — soft black shadows, brushed metal, warm paper; no neon,
// no coloured glow, no glowing text (AGENTS.md, "Visual quality").
// Heroes: detailed chat phone, chat bubbles, sealed letter with wax seal, ornate padlock,
// decorative keys, cipher card with live scramble, eye + ban, metadata tag, riveted shield,
// server rack, app tiles, packet flows, network grid.
import { LINE, PANEL } from './look.js';

const BASE = '#0f1116';
const BONE = '236,234,227';
const EDGE = '#39414e';
const METAL = ['#2a303b', '#171b22'];
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789{}[]<>=+-_/\\|!?$%&*';

/** Accepts '#hex' or 'r,g,b' accents (script.json stores rgb strings) and returns '#hex',
 *  which is what K.rgba() expects. */
export const hx = (c) => {
  if (typeof c === 'string' && c[0] === '#') return c;
  const m = String(c ?? '').match(/(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
  if (!m) return '#8a8f9a';
  const h = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
  return `#${h(m[1])}${h(m[2])}${h(m[3])}`;
};

/** Overscan backdrop: vertical base, a soft ambient glow and a vignette. Paints past every edge
 *  (48 px), so the slow camera drift never reveals the frame border. */
export function bg(K, tint = '#5b9cf5', glowY = 760) {
  tint = hx(tint);
  const { ctx, W, H } = K;
  ctx.fillStyle = BASE;
  ctx.fillRect(-48, -48, W + 96, H + 96);
  const g = ctx.createLinearGradient(0, -48, 0, H + 48);
  g.addColorStop(0, '#14171d');
  g.addColorStop(0.55, '#101319');
  g.addColorStop(1, '#0b0d11');
  ctx.fillStyle = g;
  ctx.fillRect(-48, -48, W + 96, H + 96);
  glow(K, W / 2, glowY, 780, tint, 0.10);
  glow(K, W / 2, glowY, 360, tint, 0.05);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(-48, -48, W + 96, H + 96);
}

/** Soft ambient radial glow (never saturated — this is light, not neon). */
export function glow(K, x, y, r, color, a = 0.2) {
  const { ctx } = K;
  color = hx(color);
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

/** Faint drifting hex-like data glyphs — the texture of traffic on the wire. */
export function glyphField(K, t, seed = 3, n = 10) {
  const { ctx, W } = K;
  const words = ['0x7f', 'a3', '::', '##', '01', 'ff', '~', '||', '//', '9c'];
  ctx.save();
  ctx.font = K.fontOf(700, 30, K.MONO);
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
}

/** Structured network texture: dotted lanes with small junction nodes, very low contrast. */
export function netGrid(K, t, seed = 2) {
  const { ctx, W, H } = K;
  ctx.save();
  ctx.fillStyle = `rgba(${BONE},0.05)`;
  const stepX = 135;
  const stepY = 155;
  for (let gx = stepX; gx < W; gx += stepX) {
    for (let gy = 330; gy < H - 400; gy += stepY) {
      const jx = gx + Math.sin(gy * 0.01 + seed) * 8;
      ctx.beginPath();
      ctx.arc(jx, gy, 2.2, 0, K.TAU);
      ctx.fill();
    }
  }
  ctx.strokeStyle = `rgba(${BONE},0.045)`;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 14]);
  ctx.lineDashOffset = -(t * 8) % 18;
  for (let i = 0; i < 4; i++) {
    const y = 430 + i * 210 + Math.sin(seed + i) * 30;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.bezierCurveTo(W * 0.3, y - 40, W * 0.7, y + 40, W + 20, y - 20);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

/** Deterministic scramble character for the cipher card. */
function scramChar(i, j, step) {
  const h = Math.imul(i * 374761393 + j * 668265263 + step * 2246822519, 1274126177);
  return GLYPHS[(h >>> 13) % GLYPHS.length];
}

/* ── heroes ────────────────────────────────────────────────────────────── */

/** A standalone chat bubble with tail, inner text lines and optional read ticks.
 *  o: { acc, dir: 'in'|'out', lines, ticks: 0|1|2, t } */
export function chatBubble(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = hx(o.acc || '#5b9cf5');
  const dir = o.dir || 'out';
  const h = o.h || 118;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 20);
  const s = 0.92 + 0.08 * E.outBack(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 12, w * 0.5, 16, 0.4);
  const x0 = -w / 2;
  const y0 = -h / 2;
  const r = 22;
  // bubble body with a tail on the lower side
  ctx.beginPath();
  if (dir === 'out') {
    K.rr(ctx, x0, y0, w, h, r);
    ctx.moveTo(x0 + w - 44, y0 + h - 6);
    ctx.lineTo(x0 + w - 10, y0 + h + 22);
    ctx.lineTo(x0 + w - 16, y0 + h - 8);
    ctx.closePath();
  } else {
    K.rr(ctx, x0, y0, w, h, r);
    ctx.moveTo(x0 + 34, y0 + h - 6);
    ctx.lineTo(x0 + 8, y0 + h + 22);
    ctx.lineTo(x0 + 24, y0 + h - 8);
    ctx.closePath();
  }
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  if (dir === 'out') {
    g.addColorStop(0, K.rgba(acc, 0.95));
    g.addColorStop(1, K.rgba(acc, 0.75));
    ctx.fillStyle = g;
  } else {
    g.addColorStop(0, '#262c37');
    g.addColorStop(1, '#1d222b');
    ctx.fillStyle = g;
  }
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = dir === 'out' ? K.rgba(acc, 1) : 'rgba(255,255,255,0.10)';
  ctx.globalAlpha *= 0.9;
  ctx.stroke();
  ctx.globalAlpha /= 0.9;
  // inner text lines
  const lines = o.lines || ['Halo! Sampai ketemu', 'jam 7 di kafe ya.'];
  const lw = o.lw || [0.8, 0.55];
  lines.forEach((_, i) => {
    const ly = y0 + h * 0.34 + i * 34;
    ctx.fillStyle = dir === 'out' ? 'rgba(255,255,255,0.9)' : `rgba(${BONE},0.8)`;
    K.rr(ctx, x0 + 26, ly, (w - 90) * (lw[i] ?? 0.6), 15, 8);
    ctx.fill();
    void lines;
  });
  // read ticks on outgoing bubbles
  if (dir === 'out' && o.ticks) {
    const tx = x0 + w - 44;
    const ty = y0 + h - 30;
    ctx.strokeStyle = o.ticks === 2 ? '#8fd6a8' : 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let n = 0; n < Math.min(o.ticks, 2); n++) {
      const ox = tx + n * 14;
      ctx.beginPath();
      ctx.moveTo(ox, ty);
      ctx.lineTo(ox + 7, ty + 8);
      ctx.lineTo(ox + 18, ty - 8);
      ctx.stroke();
    }
  }
  // timestamp
  if (o.time) {
    ctx.font = K.fontOf(600, 18, K.SANS);
    ctx.fillStyle = dir === 'out' ? 'rgba(255,255,255,0.75)' : `rgba(${BONE},0.55)`;
    ctx.textAlign = 'right';
    ctx.fillText(o.time, x0 + w - 26, y0 + h * 0.42);
  }
  ctx.restore();
}

/** A messaging phone with a full two-sided chat thread: header with avatar and presence dot,
 *  day chip, four bubbles with tails and read ticks, input bar and home indicator.
 *  o: { acc, t, name } */
export function chatPhone(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = hx(o.acc || '#5b9cf5');
  const t = o.t || 0;
  const kk = clamp(k);
  const h = w * 2.06;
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
  ctx.fillStyle = '#0d1117';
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
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = `rgba(${BONE},${i < 3 ? 0.85 : 0.35})`;
    ctx.fillRect(sx0 + sw - w * 0.235 + i * w * 0.03, sy0 + w * 0.085 - i * w * 0.014, w * 0.02, w * 0.028 + i * w * 0.014);
  }
  K.rr(ctx, sx0 + sw - w * 0.095, sy0 + w * 0.066, w * 0.06, w * 0.036, 4);
  ctx.strokeStyle = `rgba(${BONE},0.6)`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#7fbf95';
  K.rr(ctx, sx0 + sw - w * 0.09, sy0 + w * 0.071, w * 0.04, w * 0.026, 2);
  ctx.fill();
  // dynamic island
  ctx.fillStyle = '#000';
  K.rr(ctx, -w * 0.14, sy0 + w * 0.045, w * 0.28, w * 0.075, w * 0.04);
  ctx.fill();
  // chat header: back chevron, avatar, name, presence
  const hy = sy0 + w * 0.24;
  ctx.strokeStyle = `rgba(${BONE},0.75)`;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(sx0 + w * 0.07, hy - w * 0.045);
  ctx.lineTo(sx0 + w * 0.03, hy);
  ctx.lineTo(sx0 + w * 0.07, hy + w * 0.045);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx0 + w * 0.19, hy, w * 0.062, 0, K.TAU);
  ctx.fillStyle = K.rgba(acc, 0.85);
  ctx.fill();
  ctx.font = K.fontOf(800, w * 0.075, K.SANS);
  ctx.fillStyle = `rgba(${BONE},0.95)`;
  ctx.textAlign = 'left';
  ctx.fillText(o.name || 'Dina', sx0 + w * 0.3, hy + w * 0.027);
  ctx.beginPath();
  ctx.arc(sx0 + w * 0.3 + ctx.measureText(o.name || 'Dina').width + w * 0.05, hy + w * 0.01, w * 0.022, 0, K.TAU);
  ctx.fillStyle = '#7fbf95';
  ctx.fill();
  // separator
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sx0, hy + w * 0.095);
  ctx.lineTo(sx0 + sw, hy + w * 0.095);
  ctx.stroke();
  // day chip
  const dy = hy + w * 0.17;
  ctx.font = K.fontOf(700, w * 0.045, K.SANS);
  const chipW = ctx.measureText('HARI INI').width + w * 0.09;
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  K.rr(ctx, sx0 + sw / 2 - chipW / 2, dy - w * 0.045, chipW, w * 0.075, w * 0.037);
  ctx.fill();
  ctx.fillStyle = `rgba(${BONE},0.6)`;
  ctx.textAlign = 'center';
  ctx.fillText('HARI INI', sx0 + sw / 2, dy + w * 0.018);
  // thread bubbles (procedural, small)
  const bw = sw * 0.66;
  const bh = w * 0.24;
  const bubbles = [
    { dir: 'in', x: sx0 + sw * 0.06 + bw / 2, dy: w * 0.16, lines: 2 },
    { dir: 'out', x: sx0 + sw * 0.94 - bw / 2, dy: w * 0.44, lines: 2, ticks: 2 },
    { dir: 'in', x: sx0 + sw * 0.1 + (bw * 0.8) / 2, dy: w * 0.72, lines: 1 },
    { dir: 'out', x: sx0 + sw * 0.9 - bw / 2, dy: w * 1.0, lines: 1, ticks: 2 },
  ];
  bubbles.forEach((b, i) => {
    const by = dy + w * 0.12 + b.dy;
    const bwid = b.lines === 1 ? bw * 0.72 : bw;
    ctx.beginPath();
    K.rr(ctx, b.x - bwid / 2, by, bwid, bh, 14);
    if (b.dir === 'out') {
      const g = ctx.createLinearGradient(0, by, 0, by + bh);
      g.addColorStop(0, K.rgba(acc, 0.92));
      g.addColorStop(1, K.rgba(acc, 0.7));
      ctx.fillStyle = g;
    } else ctx.fillStyle = '#232934';
    ctx.fill();
    // text lines inside
    ctx.fillStyle = b.dir === 'out' ? 'rgba(255,255,255,0.85)' : `rgba(${BONE},0.75)`;
    K.rr(ctx, b.x - bwid / 2 + 14, by + bh * 0.26, (bwid - 44) * (b.lines === 1 ? 0.7 : 0.85), 8, 4);
    ctx.fill();
    if (b.lines === 2) {
      K.rr(ctx, b.x - bwid / 2 + 14, by + bh * 0.58, (bwid - 44) * 0.5, 8, 4);
      ctx.fill();
    }
    // ticks
    if (b.ticks) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const tx = b.x + bwid / 2 - 30;
      const ty = by + bh - 12;
      for (let n = 0; n < 2; n++) {
        ctx.beginPath();
        ctx.moveTo(tx + n * 8, ty);
        ctx.lineTo(tx + n * 8 + 5, ty + 5);
        ctx.lineTo(tx + n * 8 + 13, ty - 6);
        ctx.stroke();
      }
    }
    void i;
  });
  // lock badge on the last outgoing bubble
  const lbx = sx0 + sw * 0.9 - bw / 2 - bw * 0.36;
  const lby = dy + w * 0.12 + w * 1.0 + bh * 0.5;
  ctx.beginPath();
  ctx.arc(lbx, lby, w * 0.05, 0, K.TAU);
  ctx.fillStyle = '#171b22';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = `rgba(${BONE},0.7)`;
  ctx.stroke();
  ctx.strokeStyle = `rgba(${BONE},0.85)`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lbx, lby - w * 0.012, w * 0.022, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = `rgba(${BONE},0.85)`;
  K.rr(ctx, lbx - w * 0.03, lby - w * 0.005, w * 0.06, w * 0.045, 3);
  ctx.fill();
  // input bar
  const iy = sy0 + sh - w * 0.2;
  ctx.fillStyle = '#171c24';
  K.rr(ctx, sx0 + w * 0.06, iy, sw - w * 0.3, w * 0.11, w * 0.055);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.stroke();
  ctx.font = K.fontOf(600, w * 0.05, K.SANS);
  ctx.fillStyle = `rgba(${BONE},0.4)`;
  ctx.textAlign = 'left';
  ctx.fillText('Pesan', sx0 + w * 0.12, iy + w * 0.072);
  ctx.beginPath();
  ctx.arc(sx0 + sw - w * 0.1, iy + w * 0.055, w * 0.06, 0, K.TAU);
  ctx.fillStyle = K.rgba(acc, 0.9);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx0 + sw - w * 0.1, iy + w * 0.028);
  ctx.lineTo(sx0 + sw - w * 0.1, iy + w * 0.082);
  ctx.stroke();
  // home indicator
  ctx.fillStyle = `rgba(${BONE},0.5)`;
  K.rr(ctx, -w * 0.17, sy0 + sh - w * 0.05, w * 0.34, w * 0.022, 6);
  ctx.fill();
  // glass sweep
  const gl = ctx.createLinearGradient(sx0, sy0, sx0 + sw * 0.7, sy0 + sh);
  gl.addColorStop(0, 'rgba(255,255,255,0.09)');
  gl.addColorStop(0.35, 'rgba(255,255,255,0.02)');
  gl.addColorStop(0.6, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl;
  ctx.fillRect(sx0, sy0, sw, sh);
  ctx.restore();
  ctx.restore();
}

/** A sealed letter: warm paper envelope with fold creases, address lines, corner stamp and a
 *  matte wax seal with an embossed ring. o: { acc, rot } */
export function sealedLetter(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const kk = clamp(k);
  const h = w * 0.66;
  const acc = hx(o.acc || '#e0a458');
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  ctx.rotate(o.rot ?? -0.03);
  const s = 0.94 + 0.06 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 8, h / 2 + 16, w * 0.56, 22, 0.5);
  // paper
  const pg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  pg.addColorStop(0, '#f2ecdd');
  pg.addColorStop(0.55, '#e7e0cd');
  pg.addColorStop(1, '#d6cdb6');
  K.rr(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#b9b09a';
  ctx.stroke();
  // fold creases from the sides to the flap tip
  ctx.strokeStyle = 'rgba(120,110,90,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4, h / 2 - 6);
  ctx.lineTo(0, h * 0.04);
  ctx.lineTo(w / 2 - 4, h / 2 - 6);
  ctx.stroke();
  // flap (V) with a soft underside shade
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4, -h / 2 + 8);
  ctx.lineTo(0, h * 0.1);
  ctx.lineTo(w / 2 - 4, -h / 2 + 8);
  ctx.closePath();
  const fg = ctx.createLinearGradient(0, -h / 2, 0, h * 0.1);
  fg.addColorStop(0, '#efe8d6');
  fg.addColorStop(1, '#ddd4bd');
  ctx.fillStyle = fg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,110,90,0.5)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // address lines
  ctx.fillStyle = 'rgba(70,64,50,0.4)';
  K.rr(ctx, -w * 0.34, h * 0.2, w * 0.4, 11, 5);
  ctx.fill();
  K.rr(ctx, -w * 0.34, h * 0.33, w * 0.52, 11, 5);
  ctx.fill();
  K.rr(ctx, -w * 0.34, h * 0.46, w * 0.3, 11, 5);
  ctx.fill();
  // corner stamp
  const stx = w / 2 - w * 0.13;
  const sty = -h / 2 + h * 0.24;
  ctx.fillStyle = K.rgba(acc, 0.35);
  K.rr(ctx, stx - w * 0.075, sty - h * 0.16, w * 0.15, h * 0.32, 6);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = K.rgba(acc, 0.8);
  ctx.stroke();
  ctx.strokeStyle = K.rgba(acc, 0.9);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(stx, sty, w * 0.038, 0, K.TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(stx - w * 0.03, sty);
  ctx.lineTo(stx, sty + w * 0.026);
  ctx.lineTo(stx + w * 0.036, sty - w * 0.03);
  ctx.stroke();
  // wax seal at the flap tip — irregular edge, embossed ring, matte finish
  const wx = 0;
  const wy = h * 0.1;
  const wr = w * 0.105;
  ctx.save();
  ctx.translate(wx, wy);
  const wg = ctx.createRadialGradient(-wr * 0.3, -wr * 0.35, wr * 0.1, 0, 0, wr);
  wg.addColorStop(0, '#c9604f');
  wg.addColorStop(0.6, '#a8453a');
  wg.addColorStop(1, '#8c382f');
  ctx.fillStyle = wg;
  ctx.beginPath();
  for (let i = 0; i <= 22; i++) {
    const a = (i / 22) * K.TAU;
    const rr = wr * (1 + 0.09 * Math.sin(a * 5 + 1.3) + 0.05 * Math.sin(a * 9));
    const px = Math.cos(a) * rr;
    const py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(70,25,20,0.6)';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, wr * 0.62, 0, K.TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(70,25,20,0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, wr * 0.34, 0, K.TAU);
  ctx.stroke();
  ctx.fillStyle = 'rgba(70,25,20,0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, wr * 0.13, 0, K.TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,250,0.18)';
  ctx.beginPath();
  ctx.ellipse(-wr * 0.3, -wr * 0.4, wr * 0.22, wr * 0.12, -0.5, 0, K.TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** An ornate key: decorative bow, bevelled shaft, cut bit teeth and a hanging tag.
 *  o: { metal: 'brass'|'steel', tag, flip } */
export function keyDetail(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const kk = clamp(k);
  const brass = o.metal !== 'steel';
  const c1 = brass ? '#d9b25e' : '#c3ccd6';
  const c2 = brass ? '#a8813a' : '#8d97a3';
  const c3 = brass ? '#7a5c26' : '#626c78';
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 20);
  if (o.flip) ctx.scale(-1, 1);
  const sc = 0.9 + 0.1 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, s * 0.3, s * 0.62, 16, 0.42);
  // bow (decorative head) at the left
  const bx = -s * 0.34;
  const bowR = s * 0.2;
  ctx.lineWidth = s * 0.085;
  const bg2 = ctx.createLinearGradient(bx, -bowR, bx, bowR);
  bg2.addColorStop(0, c1);
  bg2.addColorStop(0.5, c2);
  bg2.addColorStop(1, c3);
  ctx.strokeStyle = bg2;
  ctx.beginPath();
  ctx.arc(bx, 0, bowR, 0, K.TAU);
  ctx.stroke();
  ctx.lineWidth = s * 0.045;
  ctx.strokeStyle = c2;
  ctx.beginPath();
  ctx.arc(bx, 0, bowR * 0.5, 0, K.TAU);
  ctx.stroke();
  // spokes in the bow
  ctx.lineWidth = s * 0.04;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * K.TAU + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(bx + Math.cos(a) * bowR * 0.55, Math.sin(a) * bowR * 0.55);
    ctx.lineTo(bx + Math.cos(a) * bowR * 0.92, Math.sin(a) * bowR * 0.92);
    ctx.stroke();
  }
  // shaft
  const sh = ctx.createLinearGradient(0, -s * 0.06, 0, s * 0.06);
  sh.addColorStop(0, c1);
  sh.addColorStop(0.45, c2);
  sh.addColorStop(1, c3);
  ctx.fillStyle = sh;
  K.rr(ctx, bx + bowR - s * 0.02, -s * 0.05, s * 0.62, s * 0.1, s * 0.03);
  ctx.fill();
  // highlight line along the shaft
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  K.rr(ctx, bx + bowR, -s * 0.035, s * 0.58, s * 0.02, s * 0.01);
  ctx.fill();
  // bit (teeth) at the right
  const tx = bx + bowR + s * 0.6;
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.moveTo(tx, -s * 0.05);
  ctx.lineTo(tx + s * 0.16, -s * 0.05);
  ctx.lineTo(tx + s * 0.16, -s * 0.02);
  ctx.lineTo(tx + s * 0.1, -s * 0.02);
  ctx.lineTo(tx + s * 0.1, s * 0.03);
  ctx.lineTo(tx + s * 0.17, s * 0.03);
  ctx.lineTo(tx + s * 0.17, s * 0.16);
  ctx.lineTo(tx + s * 0.1, s * 0.16);
  ctx.lineTo(tx + s * 0.1, s * 0.1);
  ctx.lineTo(tx + s * 0.04, s * 0.1);
  ctx.lineTo(tx + s * 0.04, s * 0.17);
  ctx.lineTo(tx - s * 0.03, s * 0.17);
  ctx.lineTo(tx - s * 0.03, -s * 0.05);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.stroke();
  // tag hanging from the bow
  if (o.tag) {
    ctx.save();
    ctx.translate(bx - bowR * 0.2, bowR + s * 0.16);
    ctx.rotate(0.12);
    ctx.fillStyle = '#efe9db';
    K.rr(ctx, -s * 0.14, 0, s * 0.28, s * 0.17, 6);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#b9b09a';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, s * 0.045, s * 0.022, 0, K.TAU);
    ctx.fillStyle = '#8d8574';
    ctx.fill();
    ctx.font = K.fontOf(800, s * 0.075, K.SANS);
    ctx.fillStyle = '#4a4436';
    ctx.textAlign = 'center';
    ctx.fillText(o.tag, 0, s * 0.135);
    // string to the bow
    ctx.strokeStyle = '#8d8574';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.01);
    ctx.lineTo(bowR * 0.2 - (bx - bx), -s * 0.16 - bowR * 0.2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** An ornate padlock: thick shackle (o.open rotates it ajar), brushed body with bevel,
 *  four rivets and a keyhole escutcheon. o: { acc, open } */
export function padlock(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const kk = clamp(k);
  const bw = s * 0.86;
  const bh = s * 0.66;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 24);
  const sc = 0.92 + 0.08 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, bh / 2 + 16, bw * 0.6, 20, 0.5);
  // shackle
  const sr = s * 0.26;
  ctx.save();
  if (o.open) {
    ctx.translate(-bw * 0.16, -bh * 0.5);
    ctx.rotate(-0.5);
  }
  ctx.lineCap = 'round';
  ctx.lineWidth = s * 0.14;
  const sg = ctx.createLinearGradient(-sr, -s * 0.4, sr, 0);
  sg.addColorStop(0, '#5a6270');
  sg.addColorStop(0.5, '#454c58');
  sg.addColorStop(1, '#333944');
  ctx.strokeStyle = sg;
  ctx.beginPath();
  ctx.arc(0, -bh * 0.5, sr, Math.PI, 0);
  ctx.stroke();
  ctx.lineWidth = s * 0.05;
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.arc(0, -bh * 0.5 - s * 0.008, sr, Math.PI + 0.5, Math.PI + 2.2);
  ctx.stroke();
  // shackle legs
  ctx.lineWidth = s * 0.14;
  ctx.strokeStyle = sg;
  ctx.beginPath();
  ctx.moveTo(-sr, -bh * 0.5);
  ctx.lineTo(-sr, -bh * 0.28);
  ctx.moveTo(sr, -bh * 0.5);
  ctx.lineTo(sr, -bh * 0.28);
  ctx.stroke();
  ctx.restore();
  // body
  const body = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
  body.addColorStop(0, '#3c434f');
  body.addColorStop(0.5, '#2c323c');
  body.addColorStop(1, '#1e232b');
  K.rr(ctx, -bw / 2, -bh / 2, bw, bh, s * 0.09);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#4c5462';
  ctx.stroke();
  // bevel highlight
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  K.rr(ctx, -bw / 2 + 8, -bh / 2 + 7, bw - 16, bh * 0.2, s * 0.06);
  ctx.fill();
  // rivets
  const rv = [
    [-bw / 2 + 20, -bh / 2 + 18],
    [bw / 2 - 20, -bh / 2 + 18],
    [-bw / 2 + 20, bh / 2 - 18],
    [bw / 2 - 20, bh / 2 - 18],
  ];
  rv.forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, s * 0.035, 0, K.TAU);
    ctx.fillStyle = '#4a525f';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx - 1.5, ry - 1.5, s * 0.016, 0, K.TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
  });
  // keyhole escutcheon
  ctx.beginPath();
  ctx.arc(0, -bh * 0.06, s * 0.115, 0, K.TAU);
  ctx.fillStyle = '#171b22';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#565e6c';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -bh * 0.06, s * 0.05, 0, K.TAU);
  ctx.fillStyle = '#0b0d11';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s * 0.035, -bh * 0.04);
  ctx.lineTo(s * 0.035, -bh * 0.04);
  ctx.lineTo(s * 0.055, bh * 0.12);
  ctx.lineTo(-s * 0.055, bh * 0.12);
  ctx.closePath();
  ctx.fillStyle = '#0b0d11';
  ctx.fill();
  ctx.restore();
}

/** The cipher card: a message turning into garbled characters. o: { acc, t, title, plain: [...],
 *  reveal: 0..1 } — the left `reveal` fraction stays readable, the rest scrambles. */
export function cipherCard(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = hx(o.acc || '#5b9cf5');
  const t = o.t || 0;
  const reveal = clamp(o.reveal ?? 0);
  const kk = clamp(k);
  const plain = o.plain || ['Halo, ketemu jam 7', 'di depan kafe ya,', 'jangan lupa bawa', 'kunci cadangan.'];
  const lh = 42;
  const h = 96 + plain.length * lh + 30;
  const step = Math.floor(t * 5);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 24);
  const s = 0.95 + 0.05 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 14, w * 0.55, 20, 0.5);
  // body
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 26;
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
  ctx.fillText(o.title || 'pesan.terenkripsi', w / 2 - 20, -h / 2 + 32);
  // body lines: readable on the left of the reveal boundary, scrambled on the right
  ctx.textAlign = 'left';
  ctx.font = K.fontOf(700, 25, K.MONO);
  const x0 = -w / 2 + 26;
  const cut = Math.floor(plain[0].length * reveal);
  plain.forEach((line, li) => {
    const yy = -h / 2 + 94 + li * lh;
    const chars = [];
    for (let i = 0; i < line.length; i++) {
      const inPlain = i < Math.floor(line.length * reveal);
      chars.push(inPlain ? line[i] : scramChar(li, i, step));
    }
    // plain part in bone, scrambled part in muted accent
    let j = 0;
    while (j < line.length) {
      const isP = j < Math.floor(line.length * reveal);
      let e = j;
      while (e < line.length && (e < Math.floor(line.length * reveal)) === isP) e++;
      ctx.fillStyle = isP ? `rgba(${BONE},0.92)` : K.rgba(acc, 0.75);
      ctx.fillText(chars.slice(j, e).join(''), x0 + ctx.measureText(line.slice(0, j)).width, yy);
      j = e;
    }
    void cut;
  });
  // boundary marker
  if (reveal > 0.02 && reveal < 0.98) {
    const bxx = x0 + ctx.measureText(plain[0].slice(0, cut)).width + 6;
    ctx.strokeStyle = K.rgba(acc, 0.8);
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.moveTo(bxx, -h / 2 + 66);
    ctx.lineTo(bxx, h / 2 - 22);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = K.fontOf(700, 15, K.SANS);
    ctx.fillStyle = K.rgba(acc, 0.9);
    ctx.textAlign = 'left';
    ctx.fillText('ASLI', bxx - 34, -h / 2 + 62);
    ctx.fillStyle = `rgba(${BONE},0.55)`;
    ctx.fillText('ACAK', bxx + 8, -h / 2 + 62);
  }
  ctx.restore();
}

/** A detailed eye with iris rings, lid shade and catchlight — with a prohibition ring over it
 *  (the viewer sees nothing). o: { iris } */
export function eyeBan(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const kk = clamp(k);
  const iris = o.iris || '#5b7f9e';
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 18);
  const sc = 0.92 + 0.08 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, s * 0.34, s * 0.6, 18, 0.35);
  const ew = s;
  const eh = s * 0.56;
  // eye white (almond)
  ctx.beginPath();
  ctx.moveTo(-ew / 2, 0);
  ctx.bezierCurveTo(-ew * 0.28, -eh, ew * 0.28, -eh, ew / 2, 0);
  ctx.bezierCurveTo(ew * 0.28, eh, -ew * 0.28, eh, -ew / 2, 0);
  ctx.closePath();
  const wg = ctx.createLinearGradient(0, -eh, 0, eh);
  wg.addColorStop(0, '#d9d6cc');
  wg.addColorStop(1, '#b9b5a9');
  ctx.fillStyle = wg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7d7a70';
  ctx.stroke();
  ctx.save();
  ctx.clip();
  // iris
  const ir = eh * 0.78;
  const ig = ctx.createRadialGradient(-ir * 0.2, -ir * 0.25, ir * 0.1, 0, 0, ir);
  ig.addColorStop(0, K.rgba(iris, 1));
  ig.addColorStop(0.7, K.rgba(iris, 0.85));
  ig.addColorStop(1, '#2f4457');
  ctx.beginPath();
  ctx.arc(0, 0, ir, 0, K.TAU);
  ctx.fillStyle = ig;
  ctx.fill();
  // iris ring fibres
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * K.TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * ir * 0.45, Math.sin(a) * ir * 0.45);
    ctx.lineTo(Math.cos(a) * ir * 0.9, Math.sin(a) * ir * 0.9);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, ir, 0, K.TAU);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#1f2c38';
  ctx.stroke();
  // pupil + catchlight
  ctx.beginPath();
  ctx.arc(0, 0, ir * 0.42, 0, K.TAU);
  ctx.fillStyle = '#0b0d11';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-ir * 0.24, -ir * 0.26, ir * 0.14, ir * 0.1, -0.5, 0, K.TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fill();
  // upper lid shade
  const ls = ctx.createLinearGradient(0, -eh, 0, -eh * 0.1);
  ls.addColorStop(0, 'rgba(30,28,24,0.55)');
  ls.addColorStop(1, 'rgba(30,28,24,0)');
  ctx.fillStyle = ls;
  ctx.fillRect(-ew / 2, -eh, ew, eh);
  ctx.restore();
  // lashes / lid line
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#5f5c53';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-ew / 2, 0);
  ctx.bezierCurveTo(-ew * 0.28, -eh, ew * 0.28, -eh, ew / 2, 0);
  ctx.stroke();
  // prohibition ring over the eye
  const rr = s * 0.62;
  ctx.lineWidth = rr * 0.2;
  ctx.strokeStyle = '#e8e4da';
  ctx.beginPath();
  ctx.arc(0, 0, rr, 0, K.TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-rr * 0.707, -rr * 0.707);
  ctx.lineTo(rr * 0.707, rr * 0.707);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(40,38,34,0.5)';
  ctx.beginPath();
  ctx.arc(0, 0, rr * 0.9, 0, K.TAU);
  ctx.stroke();
  ctx.restore();
}

/** A metadata tag card: punched corner, header, label/value rows of the visible trace.
 *  o: { acc, rows: [[label, value], …] } */
export function metadataTag(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = hx(o.acc || '#8f7fd6');
  const kk = clamp(k);
  const rows = o.rows || [
    ['PENGIRIM', 'Alya'],
    ['PENERIMA', 'Bima'],
    ['WAKTU', '14:02'],
    ['UKURAN', '2,4 KB'],
  ];
  const h = 96 + rows.length * 52 + 26;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 22);
  const s = 0.94 + 0.06 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 14, w * 0.55, 20, 0.5);
  // body with a cut corner and a punched hole
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 18, -h / 2);
  ctx.lineTo(w / 2 - 56, -h / 2);
  ctx.lineTo(w / 2, -h / 2 + 56);
  ctx.lineTo(w / 2, h / 2 - 18);
  ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - 18, h / 2);
  ctx.lineTo(-w / 2 + 18, h / 2);
  ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - 18);
  ctx.lineTo(-w / 2, -h / 2 + 18);
  ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + 18, -h / 2);
  ctx.closePath();
  const tg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  tg.addColorStop(0, '#1a1f28');
  tg.addColorStop(1, '#12151b');
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = LINE;
  ctx.stroke();
  // accent spine
  ctx.fillStyle = acc;
  K.rr(ctx, -w / 2 + 3, -h / 2 + 3, 9, h - 6, 4);
  ctx.fill();
  // punched hole
  ctx.beginPath();
  ctx.arc(-w / 2 + 44, -h / 2 + 44, 15, 0, K.TAU);
  ctx.fillStyle = '#0b0d11';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.stroke();
  // header
  ctx.font = K.fontOf(800, 24, K.SANS);
  ctx.letterSpacing = '4px';
  ctx.fillStyle = `rgba(${BONE},0.9)`;
  ctx.textAlign = 'left';
  ctx.fillText('METADATA', -w / 2 + 78, -h / 2 + 52);
  ctx.letterSpacing = '0px';
  ctx.font = K.fontOf(600, 17, K.SANS);
  ctx.fillStyle = `rgba(${BONE},0.45)`;
  ctx.textAlign = 'right';
  ctx.fillText('terlihat oleh server', w / 2 - 24, -h / 2 + 50);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 24, -h / 2 + 74);
  ctx.lineTo(w / 2 - 24, -h / 2 + 74);
  ctx.stroke();
  // label/value rows
  rows.forEach((r, i) => {
    const ry = -h / 2 + 74 + 52 * (i + 1) - 16;
    ctx.font = K.fontOf(700, 18, K.SANS);
    ctx.letterSpacing = '2px';
    ctx.fillStyle = `rgba(${BONE},0.5)`;
    ctx.textAlign = 'left';
    ctx.fillText(r[0], -w / 2 + 34, ry);
    ctx.letterSpacing = '0px';
    ctx.font = K.fontOf(700, 26, K.MONO);
    ctx.fillStyle = i < 2 ? `rgba(${BONE},0.95)` : K.rgba(acc, 0.95);
    ctx.textAlign = 'right';
    ctx.fillText(r[1], w / 2 - 30, ry + 4);
    if (i < rows.length - 1) {
      ctx.strokeStyle = 'rgba(255,255,255,0.07)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 30, ry + 22);
      ctx.lineTo(w / 2 - 30, ry + 22);
      ctx.stroke();
    }
  });
  ctx.restore();
}

/** A riveted shield plate with an engraved check — the closing hero. o: { acc } */
export function shieldPlate(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = hx(o.acc || '#4da6b0');
  const kk = clamp(k);
  const w = s;
  const h = s * 1.16;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  const sc = 0.9 + 0.1 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, h * 0.4, w * 0.55, 24, 0.5);
  // shield outline: flat top, curving to a point
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h * 0.46);
  ctx.lineTo(w / 2, -h * 0.46);
  ctx.lineTo(w / 2, h * 0.02);
  ctx.bezierCurveTo(w / 2, h * 0.3, w * 0.26, h * 0.44, 0, h * 0.52);
  ctx.bezierCurveTo(-w * 0.26, h * 0.44, -w / 2, h * 0.3, -w / 2, h * 0.02);
  ctx.closePath();
  const sg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  sg.addColorStop(0, '#39414e');
  sg.addColorStop(0.5, '#2a303b');
  sg.addColorStop(1, '#1c212a');
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#4e5766';
  ctx.stroke();
  // inner bevel plate
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 22, -h * 0.46 + 20);
  ctx.lineTo(w / 2 - 22, -h * 0.46 + 20);
  ctx.lineTo(w / 2 - 22, h * 0.0);
  ctx.bezierCurveTo(w / 2 - 22, h * 0.24, w * 0.22, h * 0.36, 0, h * 0.43);
  ctx.bezierCurveTo(-w * 0.22, h * 0.36, -w / 2 + 22, h * 0.24, -w / 2 + 22, h * 0.0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.stroke();
  // rivets
  const rivets = [
    [-w / 2 + 30, -h * 0.46 + 30],
    [w / 2 - 30, -h * 0.46 + 30],
    [-w / 2 + 34, h * 0.04],
    [w / 2 - 34, h * 0.04],
    [0, h * 0.34],
  ];
  rivets.forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 9, 0, K.TAU);
    ctx.fillStyle = '#525b6a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx - 2, ry - 2, 4, 0, K.TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fill();
  });
  // engraved check (cut into the plate: dark groove + light lower lip)
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const pts = [
    [-w * 0.16, -h * 0.06],
    [-w * 0.04, h * 0.07],
    [w * 0.19, -h * 0.14],
  ];
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1] + 3);
  ctx.lineTo(pts[1][0], pts[1][1] + 3);
  ctx.lineTo(pts[2][0], pts[2][1] + 3);
  ctx.stroke();
  ctx.strokeStyle = acc;
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.lineTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1] - 7);
  ctx.lineTo(pts[1][0], pts[1][1] - 7);
  ctx.lineTo(pts[2][0], pts[2][1] - 7);
  ctx.stroke();
  // accent banner
  ctx.font = K.fontOf(800, 30, K.SANS);
  ctx.letterSpacing = '5px';
  ctx.fillStyle = `rgba(${BONE},0.85)`;
  ctx.textAlign = 'center';
  ctx.fillText('TERLINDUNGI', 0, -h * 0.24);
  ctx.letterSpacing = '0px';
  ctx.restore();
}

/** A server rack: cabinet, four units with blinking LEDs, vents and label bars. */
export function serverRack(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const h = w * 1.42;
  const acc = hx(o.acc || '#5b9cf5');
  const t = o.t || 0;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 24);
  const s = 0.95 + 0.05 * E.outExpo(kk);
  ctx.scale(s, s);
  shadow(K, 0, h / 2 + 14, w * 0.6, 22, 0.45);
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
    ctx.fillStyle = '#2c333f';
    K.rr(ctx, -w / 2 + 26, uy + uh * 0.3, 8, uh * 0.4, 4);
    ctx.fill();
    for (let l = 0; l < 5; l++) {
      const blink = (Math.floor(t * 3 + u * 1.7 + l) % 4) !== 0;
      const col = l === 4 ? '#d9a441' : '#67b587';
      ctx.fillStyle = blink ? col : 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(-w / 2 + 54 + l * 20, uy + uh * 0.5, 5, 0, K.TAU);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 3;
    for (let v = 0; v < 7; v++) {
      const vx = w / 2 - 116 + v * 14;
      ctx.beginPath();
      ctx.moveTo(vx, uy + uh * 0.3);
      ctx.lineTo(vx, uy + uh * 0.7);
      ctx.stroke();
    }
    ctx.fillStyle = `rgba(${BONE},0.22)`;
    K.rr(ctx, w / 2 - 78, uy + uh * 0.42, 46, 10, 5);
    ctx.fill();
    ctx.fillStyle = u === 0 ? acc : `rgba(${BONE},0.3)`;
    K.rr(ctx, w / 2 - 24, uy + uh * 0.38, 10, 10, 3);
    ctx.fill();
  }
  ctx.fillStyle = '#0c0e12';
  K.rr(ctx, -w / 2 + 20, h / 2 - 8, 40, 14, 5);
  ctx.fill();
  K.rr(ctx, w / 2 - 60, h / 2 - 8, 40, 14, 5);
  ctx.fill();
  const eg = ctx.createLinearGradient(w / 2 - 16, 0, w / 2, 0);
  eg.addColorStop(0, K.rgba(acc, 0));
  eg.addColorStop(1, K.rgba(acc, 0.5));
  ctx.fillStyle = eg;
  K.rr(ctx, w / 2 - 16, -h / 2 + 40, 16, h - 80, 8);
  ctx.fill();
  ctx.restore();
}

/** A rounded app tile with an icon glyph; gentle float when o.t is given. */
export function appTile(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = hx(o.acc || '#5b9cf5');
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
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  K.rr(ctx, -s / 2 + 8, -s / 2 + 8, s - 16, s * 0.3, s * 0.16);
  ctx.fill();
  K.ico(o.icon || 'lock', 0, 0, s * 0.5, acc, s * 0.062, kk);
  ctx.restore();
}

/** A curved flow of matte packets between two points: dashed lane + travelling dots.
 *  o: { acc, bow, n, speed, reverse, head } */
export function flowPath(K, t, p0, p1, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = hx(o.acc || '#5b9cf5');
  const bow = o.bow ?? -70;
  const cx = (p0[0] + p1[0]) / 2;
  const cy = (p0[1] + p1[1]) / 2 + bow;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.strokeStyle = K.rgba(acc, 0.35);
  ctx.lineWidth = 3.5;
  ctx.setLineDash([16, 20]);
  ctx.lineDashOffset = -(o.reverse ? -1 : 1) * t * 55;
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  ctx.quadraticCurveTo(cx, cy, p1[0], p1[1]);
  ctx.stroke();
  ctx.setLineDash([]);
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
  const n = o.n ?? 3;
  const speed = o.speed ?? 0.32;
  const dir = o.reverse ? -1 : 1;
  for (let i = 0; i < n; i++) {
    const u = (((t * speed * dir + i / n) % 1) + 1) % 1;
    const px = (1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * cx + u * u * p1[0];
    const py = (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * cy + u * u * p1[1];
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, K.TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(px - 2.5, py - 2.5, 3.2, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Big animated chevrons showing a direction. dir: 1 = right, -1 = left. */
export function chevrons(K, t, x, y, size, dir, k, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  color = hx(color || '#5b9cf5');
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const u = (((t * 1.4 - i * 0.22) % 1) + 1) % 1;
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
