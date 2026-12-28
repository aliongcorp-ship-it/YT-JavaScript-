// art.js — code-drawn illustration layer for "Bahaya Colok Charger di Bandara? Juice Jacking".
// Everything is Canvas 2D: gradients, paths, patterns. No images, no 3D, no WAV.
// Colours stay muted and warm (AGENTS.md); accents come from the chapter.
import { LINE, PAPER, PANEL } from './look.js';

const BASE = '#0f1116';

/** Overscan backdrop: vertical base, a warm radial glow and a vignette. Paints past every edge
 *  (48 px), so the slow camera drift never reveals the frame border. */
export function bg(K, tint = '#e9b44c', glowY = 760) {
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

/** A bone hairline across the picture with faded ends. */
export function floorLine(K, y, a = 1) {
  const { ctx, W } = K;
  const g = ctx.createLinearGradient(60, 0, W - 60, 0);
  g.addColorStop(0, 'rgba(236,234,227,0)');
  g.addColorStop(0.2, `rgba(236,234,227,${0.22 * a})`);
  g.addColorStop(0.8, `rgba(236,234,227,${0.22 * a})`);
  g.addColorStop(1, 'rgba(236,234,227,0)');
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
    ctx.fillStyle = `rgba(236,234,227,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(((x % (W + 80)) + (W + 80)) % (W + 80) - 40, y, r, 0, K.TAU);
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

/* ── airport ─────────────────────────────────────────────────────────────── */

/** Airport terminal facade: glass roof, columns, window grid and a BANDARA sign. */
export function airportTerminal(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const w = 920 * s;
  const h = 560 * s;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 26);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  // main hall
  const hall = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  hall.addColorStop(0, '#2a2f3a');
  hall.addColorStop(0.5, '#22262f');
  hall.addColorStop(1, '#191c23');
  K.rr(ctx, -w / 2, -h / 2, w, h, 18 * s);
  ctx.fillStyle = hall;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(236,234,227,0.16)';
  ctx.lineWidth = 2;
  K.rr(ctx, -w / 2, -h / 2, w, h, 18 * s);
  ctx.stroke();
  // glass roof band
  const roof = ctx.createLinearGradient(0, -h / 2, 0, -h / 2 + 120 * s);
  roof.addColorStop(0, '#3d4658');
  roof.addColorStop(1, '#2c3342');
  K.rr(ctx, -w / 2 + 10 * s, -h / 2 + 10 * s, w - 20 * s, 110 * s, 12 * s);
  ctx.fillStyle = roof;
  ctx.fill();
  // roof mullions
  ctx.strokeStyle = 'rgba(236,234,227,0.22)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    const mx = -w / 2 + (w / 8) * i;
    ctx.beginPath();
    ctx.moveTo(mx, -h / 2 + 10 * s);
    ctx.lineTo(mx, -h / 2 + 120 * s);
    ctx.stroke();
  }
  // window grid
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 7; c++) {
      const wx = -w / 2 + 28 * s + c * ((w - 56 * s) / 7);
      const wy = -h / 2 + 150 * s + r * 78 * s;
      const ww = (w - 56 * s) / 7 - 12 * s;
      const wh = 58 * s;
      K.rr(ctx, wx, wy, ww, wh, 6 * s);
      const wg = ctx.createLinearGradient(0, wy, 0, wy + wh);
      wg.addColorStop(0, 'rgba(124,198,254,0.20)');
      wg.addColorStop(1, 'rgba(124,198,254,0.05)');
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(236,234,227,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  // columns
  ctx.fillStyle = '#3a4152';
  for (let i = 0; i < 5; i++) {
    const cx = -w / 2 + 60 * s + i * ((w - 120 * s) / 4);
    ctx.fillRect(cx - 9 * s, -h / 2 + 150 * s, 18 * s, h - 180 * s);
  }
  // BANDARA sign
  K.rr(ctx, -150 * s, -h / 2 - 46 * s, 300 * s, 64 * s, 10 * s);
  ctx.fillStyle = 'rgba(11,13,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  caps(K, 'BANDARA', 0, -h / 2 - 8 * s, 34 * s, '#eceae3', { align: 'center', weight: 800 });
  // plane silhouette on the roof
  const px = Math.sin(t * 0.25) * 40 * s;
  ctx.save();
  ctx.translate(px, -h / 2 - 78 * s);
  ctx.fillStyle = 'rgba(236,234,227,0.85)';
  ctx.beginPath();
  ctx.moveTo(-46 * s, 0);
  ctx.lineTo(38 * s, -6 * s);
  ctx.lineTo(52 * s, -2 * s);
  ctx.lineTo(30 * s, 2 * s);
  ctx.lineTo(34 * s, 12 * s);
  ctx.lineTo(18 * s, 10 * s);
  ctx.lineTo(-30 * s, 6 * s);
  ctx.lineTo(-40 * s, 14 * s);
  ctx.lineTo(-46 * s, 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** Charging pillar with four USB ports and a hanging cable. */
export function chargingStation(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const w = 340 * s;
  const h = 620 * s;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 26);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  const body = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  body.addColorStop(0, '#3a4152');
  body.addColorStop(0.5, '#2c3242');
  body.addColorStop(1, '#232834');
  K.rr(ctx, -w / 2, -h / 2, w, h, 22 * s);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(236,234,227,0.18)';
  ctx.lineWidth = 2;
  K.rr(ctx, -w / 2, -h / 2, w, h, 22 * s);
  ctx.stroke();
  // top label
  K.rr(ctx, -w / 2 + 22 * s, -h / 2 + 22 * s, w - 44 * s, 56 * s, 10 * s);
  ctx.fillStyle = 'rgba(11,13,18,0.85)';
  ctx.fill();
  caps(K, 'CHARGING', 0, -h / 2 + 58 * s, 26 * s, '#eceae3', { align: 'center', weight: 800 });
  // four ports
  for (let i = 0; i < 4; i++) {
    const py = -h / 2 + 120 * s + i * 96 * s;
    K.rr(ctx, -w / 2 + 30 * s, py, w - 60 * s, 72 * s, 10 * s);
    ctx.fillStyle = 'rgba(11,13,18,0.9)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(236,234,227,0.16)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // USB-A slot
    K.rr(ctx, -w / 2 + 52 * s, py + 18 * s, 110 * s, 36 * s, 5 * s);
    ctx.fillStyle = '#0b0d11';
    ctx.fill();
    ctx.strokeStyle = 'rgba(236,234,227,0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(236,234,227,0.55)';
    ctx.fillRect(-w / 2 + 60 * s, py + 24 * s, 94 * s, 6 * s);
    // USB-C slot
    K.rr(ctx, 30 * s, py + 18 * s, 90 * s, 36 * s, 16 * s);
    ctx.fillStyle = '#0b0d11';
    ctx.fill();
    ctx.stroke();
    // bolt icon
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.moveTo(118 * s, py + 16 * s);
    ctx.lineTo(96 * s, py + 40 * s);
    ctx.lineTo(112 * s, py + 40 * s);
    ctx.lineTo(100 * s, py + 58 * s);
    ctx.lineTo(126 * s, py + 32 * s);
    ctx.lineTo(110 * s, py + 32 * s);
    ctx.closePath();
    ctx.fill();
  }
  // hanging cable from port 2
  const sway = Math.sin(t * 1.1) * 8 * s;
  ctx.strokeStyle = '#9aa3b2';
  ctx.lineWidth = 9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-40 * s, -h / 2 + 120 * s + 96 * s + 72 * s);
  ctx.bezierCurveTo(-40 * s + sway, -h / 2 + 120 * s + 96 * s + 160 * s, -20 * s + sway, -h / 2 + 120 * s + 96 * s + 210 * s, -30 * s + sway, -h / 2 + 120 * s + 96 * s + 250 * s);
  ctx.stroke();
  // connector
  ctx.save();
  ctx.translate(-30 * s + sway, -h / 2 + 120 * s + 96 * s + 262 * s);
  ctx.rotate(0.12 + Math.sin(t * 1.1) * 0.06);
  K.rr(ctx, -22 * s, 0, 44 * s, 52 * s, 6 * s);
  ctx.fillStyle = '#d7dce6';
  ctx.fill();
  ctx.strokeStyle = '#8b94a5';
  ctx.lineWidth = 2;
  ctx.stroke();
  K.rr(ctx, -14 * s, 44 * s, 28 * s, 22 * s, 4 * s);
  ctx.fillStyle = '#b9c0cf';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

/** Detailed smartphone: frame, screen with photo grid, notch and side buttons. */
export function phone(K, x, y, s, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const w = 300 * s;
  const h = 600 * s;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 26);
  ctx.rotate(o.rot || 0);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  // body
  const body = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  body.addColorStop(0, '#3c4356');
  body.addColorStop(0.5, '#2b303f');
  body.addColorStop(1, '#1e222c');
  K.rr(ctx, -w / 2, -h / 2, w, h, 36 * s);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(236,234,227,0.22)';
  ctx.lineWidth = 2.5;
  K.rr(ctx, -w / 2, -h / 2, w, h, 36 * s);
  ctx.stroke();
  // screen
  K.rr(ctx, -w / 2 + 12 * s, -h / 2 + 12 * s, w - 24 * s, h - 24 * s, 28 * s);
  const scr = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  scr.addColorStop(0, '#1b2333');
  scr.addColorStop(1, '#121826');
  ctx.fillStyle = scr;
  ctx.fill();
  ctx.save();
  K.rr(ctx, -w / 2 + 12 * s, -h / 2 + 12 * s, w - 24 * s, h - 24 * s, 28 * s);
  ctx.clip();
  // photo grid (6 thumbs)
  const cols = 3;
  const rows = 2;
  const gw = w - 56 * s;
  const gh = 300 * s;
  const gx = -gw / 2;
  const gy = -h / 2 + 70 * s;
  const cw = gw / cols;
  const chh = gh / rows;
  const hues = ['#5b9cf5', '#f2c14e', '#2fbf87', '#e4574c', '#a78bfa', '#f0a33c'];
  for (let i = 0; i < 6; i++) {
    const cx = gx + (i % cols) * cw + 6 * s;
    const cy = gy + Math.floor(i / cols) * chh + 6 * s;
    K.rr(ctx, cx, cy, cw - 12 * s, chh - 12 * s, 8 * s);
    ctx.fillStyle = hues[i];
    ctx.globalAlpha *= 0.9;
    ctx.fill();
    ctx.globalAlpha /= 0.9;
    // mountain glyph
    ctx.fillStyle = 'rgba(11,13,18,0.55)';
    ctx.beginPath();
    ctx.moveTo(cx + 8 * s, cy + chh - 20 * s);
    ctx.lineTo(cx + (cw - 12 * s) * 0.35, cy + 22 * s);
    ctx.lineTo(cx + (cw - 12 * s) * 0.6, cy + chh - 20 * s);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + (cw - 12 * s) * 0.72, cy + 18 * s, 7 * s, 0, K.TAU);
    ctx.fillStyle = 'rgba(236,234,227,0.85)';
    ctx.fill();
  }
  // status bar
  ctx.fillStyle = 'rgba(236,234,227,0.9)';
  ctx.font = K.fontOf(700, 20 * s, K.SANS);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('09:41', -w / 2 + 28 * s, -h / 2 + 44 * s);
  // battery glyph
  K.rr(ctx, w / 2 - 62 * s, -h / 2 + 26 * s, 34 * s, 16 * s, 4 * s);
  ctx.strokeStyle = 'rgba(236,234,227,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#2fbf87';
  ctx.fillRect(w / 2 - 58 * s, -h / 2 + 29 * s, 20 * s, 10 * s);
  // notch
  K.rr(ctx, -52 * s, -h / 2 + 18 * s, 104 * s, 24 * s, 12 * s);
  ctx.fillStyle = '#0b0d11';
  ctx.fill();
  // warning banner when o.warn
  if (o.warn) {
    const wk = clamp(k * 1.6);
    ctx.globalAlpha *= wk;
    K.rr(ctx, -w / 2 + 28 * s, h / 2 - 150 * s, w - 56 * s, 84 * s, 10 * s);
    ctx.fillStyle = 'rgba(228,87,76,0.95)';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = K.fontOf(800, 26 * s, K.DISPLAY);
    ctx.textAlign = 'center';
    ctx.fillText('AKSES DATA?', 0, h / 2 - 112 * s);
    ctx.font = K.fontOf(600, 20 * s, K.SANS);
    ctx.fillText('Izinkan transfer file', 0, h / 2 - 84 * s);
    ctx.globalAlpha /= wk;
  }
  ctx.restore();
  // side buttons
  ctx.fillStyle = '#4a5268';
  ctx.fillRect(w / 2, -h / 2 + 120 * s, 6 * s, 60 * s);
  ctx.fillRect(w / 2, -h / 2 + 200 * s, 6 * s, 90 * s);
  // USB-C port at bottom
  K.rr(ctx, -28 * s, h / 2 - 10 * s, 56 * s, 14 * s, 7 * s);
  ctx.fillStyle = '#0b0d11';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.3)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/* ── cable & lanes ───────────────────────────────────────────────────────── */

/** Curved USB cable between two points with flowing data packets. */
export function usbCable(K, x0, y0, x1, y1, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.lineCap = 'round';
  // cable body
  ctx.strokeStyle = '#9aa3b2';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.bezierCurveTo(x0 + 60, y0 + 90, x1 - 60, y1 - 90, x1, y1);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0, y0 - 3);
  ctx.bezierCurveTo(x0 + 60, y0 + 87, x1 - 60, y1 - 93, x1, y1 - 3);
  ctx.stroke();
  // packets flowing along the curve
  const n = o.packets ?? 7;
  for (let i = 0; i < n; i++) {
    const u = ((t * 0.45 + i / n) % 1);
    // cubic bezier point
    const mx = x0 + 60;
    const my = y0 + 90;
    const nx = x1 - 60;
    const ny = y1 - 90;
    const px = (1 - u) ** 3 * x0 + 3 * (1 - u) ** 2 * u * mx + 3 * (1 - u) * u * u * nx + u ** 3 * x1;
    const py = (1 - u) ** 3 * y0 + 3 * (1 - u) ** 2 * u * my + 3 * (1 - u) * u * u * ny + u ** 3 * y1;
    const col = o.color || '#f2c14e';
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, K.TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(px - 2, py - 2, 2.2, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Two-lane diagram: power lane (bolt) vs data lane (arrows). */
export function splitLanes(K, x, y, w, h, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // card
  K.rr(ctx, x - w / 2, y - h / 2, w, h, 24);
  ctx.fillStyle = 'rgba(11,13,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const laneH = (h - 120) / 2;
  // power lane
  const p0 = y - h / 2 + 30;
  K.rr(ctx, x - w / 2 + 24, p0, w - 48, laneH, 14);
  ctx.fillStyle = 'rgba(242,193,78,0.14)';
  ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2;
  ctx.stroke();
  // bolt
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 78, p0 + 18);
  ctx.lineTo(x - w / 2 + 56, p0 + laneH / 2 + 6);
  ctx.lineTo(x - w / 2 + 72, p0 + laneH / 2 + 6);
  ctx.lineTo(x - w / 2 + 60, p0 + laneH - 18);
  ctx.lineTo(x - w / 2 + 88, p0 + laneH / 2 - 10);
  ctx.lineTo(x - w / 2 + 72, p0 + laneH / 2 - 10);
  ctx.closePath();
  ctx.fill();
  caps(K, 'LISTRIK  5 VOLT', x - w / 2 + 110, p0 + laneH / 2 + 10, 30, '#ffffff', { weight: 800 });
  caps(K, 'hanya mengisi baterai', x - w / 2 + 110, p0 + laneH / 2 + 44, 22, 'rgba(236,234,227,0.65)', { weight: 600 });
  // data lane
  const d0 = p0 + laneH + 30;
  K.rr(ctx, x - w / 2 + 24, d0, w - 48, laneH, 14);
  ctx.fillStyle = 'rgba(91,156,245,0.14)';
  ctx.fill();
  ctx.strokeStyle = '#5b9cf5';
  ctx.lineWidth = 2;
  ctx.stroke();
  // double arrow
  ctx.strokeStyle = '#5b9cf5';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 56, d0 + 22);
  ctx.lineTo(x - w / 2 + 88, d0 + 22);
  ctx.moveTo(x - w / 2 + 88, d0 + 22);
  ctx.lineTo(x - w / 2 + 78, d0 + 14);
  ctx.moveTo(x - w / 2 + 88, d0 + 22);
  ctx.lineTo(x - w / 2 + 78, d0 + 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 88, d0 + laneH - 22);
  ctx.lineTo(x - w / 2 + 56, d0 + laneH - 22);
  ctx.moveTo(x - w / 2 + 56, d0 + laneH - 22);
  ctx.lineTo(x - w / 2 + 66, d0 + laneH - 30);
  ctx.moveTo(x - w / 2 + 56, d0 + laneH - 22);
  ctx.lineTo(x - w / 2 + 66, d0 + laneH - 14);
  ctx.stroke();
  caps(K, 'DATA', x - w / 2 + 110, d0 + laneH / 2 + 10, 30, '#ffffff', { weight: 800 });
  caps(K, 'foto, kontak, file', x - w / 2 + 110, d0 + laneH / 2 + 44, 22, 'rgba(236,234,227,0.65)', { weight: 600 });
  ctx.restore();
}

/* ── attacker & malware ──────────────────────────────────────────────────── */

/** Small attacker device hidden inside the port. */
export function attackerBox(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const w = 300 * s;
  const h = 150 * s;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 20);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  K.rr(ctx, -w / 2, -h / 2, w, h, 14 * s);
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#2b2f3a');
  g.addColorStop(1, '#171a21');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(228,87,76,0.6)';
  ctx.lineWidth = 2.5;
  K.rr(ctx, -w / 2, -h / 2, w, h, 14 * s);
  ctx.stroke();
  // screws
  ctx.fillStyle = '#8b94a5';
  for (const [sx, sy] of [[-w / 2 + 16 * s, -h / 2 + 16 * s], [w / 2 - 16 * s, -h / 2 + 16 * s], [-w / 2 + 16 * s, h / 2 - 16 * s], [w / 2 - 16 * s, h / 2 - 16 * s]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 6 * s, 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = '#5a6274';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx - 4 * s, sy);
    ctx.lineTo(sx + 4 * s, sy);
    ctx.stroke();
  }
  // blinking LED
  const on = Math.sin(t * 4) > 0 ? 1 : 0.25;
  ctx.fillStyle = `rgba(228,87,76,${on})`;
  ctx.beginPath();
  ctx.arc(0, -h / 2 + 26 * s, 7 * s, 0, K.TAU);
  ctx.fill();
  // label
  caps(K, 'ALAT PENYERANG', 0, 8 * s, 22 * s, '#eceae3', { align: 'center', weight: 800 });
  caps(K, 'tersembunyi di port', 0, 38 * s, 18 * s, 'rgba(236,234,227,0.6)', { align: 'center', weight: 600 });
  ctx.restore();
}

/** Malware bug: round body, legs, antennae and fangs. */
export function malwareBug(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 20);
  ctx.rotate(Math.sin(t * 0.8) * 0.08);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  // legs
  ctx.strokeStyle = '#e4574c';
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const ly = (-40 + i * 40) * s;
    ctx.beginPath();
    ctx.moveTo(-50 * s, ly);
    ctx.lineTo(-95 * s, ly + 18 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(50 * s, ly);
    ctx.lineTo(95 * s, ly + 18 * s);
    ctx.stroke();
  }
  // body
  const bg2 = ctx.createRadialGradient(-20 * s, -30 * s, 10 * s, 0, 0, 90 * s);
  bg2.addColorStop(0, '#f08070');
  bg2.addColorStop(1, '#c0392b');
  ctx.beginPath();
  ctx.ellipse(0, 10 * s, 62 * s, 78 * s, 0, 0, K.TAU);
  ctx.fillStyle = bg2;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(11,13,18,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // head
  ctx.beginPath();
  ctx.ellipse(0, -62 * s, 38 * s, 30 * s, 0, 0, K.TAU);
  ctx.fillStyle = '#a93226';
  ctx.fill();
  ctx.stroke();
  // antennae
  ctx.strokeStyle = '#e4574c';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(-16 * s, -86 * s);
  ctx.quadraticCurveTo(-34 * s, -118 * s, -52 * s, -124 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(16 * s, -86 * s);
  ctx.quadraticCurveTo(34 * s, -118 * s, 52 * s, -124 * s);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(-52 * s, -124 * s, 7 * s, 0, K.TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(52 * s, -124 * s, 7 * s, 0, K.TAU);
  ctx.fill();
  // eyes
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-14 * s, -64 * s, 10 * s, 0, K.TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(14 * s, -64 * s, 10 * s, 0, K.TAU);
  ctx.fill();
  ctx.fillStyle = '#0b0d11';
  ctx.beginPath();
  ctx.arc(-14 * s, -64 * s, 5 * s, 0, K.TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(14 * s, -64 * s, 5 * s, 0, K.TAU);
  ctx.fill();
  // fangs
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-12 * s, -42 * s);
  ctx.lineTo(-6 * s, -28 * s);
  ctx.lineTo(0, -42 * s);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -42 * s);
  ctx.lineTo(6 * s, -28 * s);
  ctx.lineTo(12 * s, -42 * s);
  ctx.closePath();
  ctx.fill();
  // shell lines
  ctx.strokeStyle = 'rgba(11,13,18,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -40 * s);
  ctx.lineTo(0, 84 * s);
  ctx.stroke();
  ctx.restore();
}

/* ── safe kit ────────────────────────────────────────────────────────────── */

/** Power bank with cable and charge indicator. */
export function powerBank(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const w = 520 * s;
  const h = 300 * s;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 26);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  const body = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  body.addColorStop(0, '#e8ebf0');
  body.addColorStop(0.5, '#cfd6e2');
  body.addColorStop(1, '#aeb8c9');
  K.rr(ctx, -w / 2, -h / 2, w, h, 28 * s);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(11,13,18,0.25)';
  ctx.lineWidth = 2;
  K.rr(ctx, -w / 2, -h / 2, w, h, 28 * s);
  ctx.stroke();
  // top ports
  K.rr(ctx, -w / 2 + 40 * s, -h / 2 + 18 * s, 90 * s, 34 * s, 8 * s);
  ctx.fillStyle = '#2b303f';
  ctx.fill();
  K.rr(ctx, -w / 2 + 150 * s, -h / 2 + 18 * s, 70 * s, 34 * s, 16 * s);
  ctx.fill();
  // indicator dots
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(w / 2 - 120 * s + i * 34 * s, -h / 2 + 35 * s, 9 * s, 0, K.TAU);
    ctx.fillStyle = i < 3 ? '#2fbf87' : 'rgba(11,13,18,0.18)';
    ctx.fill();
  }
  // brand line
  caps(K, 'POWER BANK', 0, 10 * s, 30 * s, '#2b303f', { align: 'center', weight: 800 });
  caps(K, 'milik sendiri', 0, 48 * s, 22 * s, 'rgba(43,48,63,0.65)', { align: 'center', weight: 600 });
  // cable loop on the right
  ctx.strokeStyle = '#2b303f';
  ctx.lineWidth = 9 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w / 2, 40 * s);
  ctx.bezierCurveTo(w / 2 + 90 * s, 40 * s, w / 2 + 90 * s, 150 * s, w / 2 + 30 * s, 150 * s);
  ctx.stroke();
  ctx.restore();
}

/** Data blocker: small USB adapter that blocks data pins. */
export function dataBlocker(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const w = 380 * s;
  const h = 170 * s;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 20);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  K.rr(ctx, -w / 2, -h / 2, w, h, 20 * s);
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, '#3a4152');
  g.addColorStop(1, '#232834');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(236,234,227,0.2)';
  ctx.lineWidth = 2;
  K.rr(ctx, -w / 2, -h / 2, w, h, 20 * s);
  ctx.stroke();
  // left plug
  K.rr(ctx, -w / 2 - 60 * s, -30 * s, 60 * s, 60 * s, 6 * s);
  ctx.fillStyle = '#d7dce6';
  ctx.fill();
  ctx.strokeStyle = '#8b94a5';
  ctx.lineWidth = 2;
  ctx.stroke();
  // right socket
  K.rr(ctx, w / 2, -30 * s, 60 * s, 60 * s, 6 * s);
  ctx.fillStyle = '#d7dce6';
  ctx.fill();
  ctx.stroke();
  // shield glyph
  ctx.strokeStyle = '#2fbf87';
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -44 * s);
  ctx.lineTo(30 * s, -30 * s);
  ctx.lineTo(30 * s, 6 * s);
  ctx.bezierCurveTo(30 * s, 28 * s, 12 * s, 38 * s, 0, 44 * s);
  ctx.bezierCurveTo(-12 * s, 38 * s, -30 * s, 28 * s, -30 * s, 6 * s);
  ctx.lineTo(-30 * s, -30 * s);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-12 * s, 2 * s);
  ctx.lineTo(-2 * s, 12 * s);
  ctx.lineTo(14 * s, -8 * s);
  ctx.stroke();
  caps(K, 'DATA BLOCKER', 0, 70 * s, 20 * s, '#eceae3', { align: 'center', weight: 800 });
  ctx.restore();
}

/** Shield tag with a short label (safe / warning). */
export function shieldTag(K, x, y, s, k, str, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 20);
  const w = 360 * s;
  const h = 110 * s;
  K.rr(ctx, -w / 2, -h / 2, w, h, 16 * s);
  ctx.fillStyle = 'rgba(11,13,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 34 * s, -22 * s);
  ctx.lineTo(-w / 2 + 34 * s, 4 * s);
  ctx.bezierCurveTo(-w / 2 + 34 * s, 18 * s, -w / 2 + 22 * s, 26 * s, -w / 2 + 34 * s, 32 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 26 * s, 2 * s);
  ctx.lineTo(-w / 2 + 34 * s, 12 * s);
  ctx.lineTo(-w / 2 + 44 * s, -6 * s);
  ctx.stroke();
  caps(K, str, -w / 2 + 66 * s, 10 * s, 24 * s, '#ffffff', { weight: 800 });
  ctx.restore();
}
