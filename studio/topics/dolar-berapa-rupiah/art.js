// art.js — the code-drawn illustration layer for the full-2D topic "1 Dolar Berapa Rupiah?".
// Everything here is Canvas 2D: gradients, paths, patterns. No images, no 3D, no WAV.
// Colours stay muted and warm (AGENTS.md, "Visual quality"); accents come from the chapter.
import { LINE, PAPER, PANEL } from './look.js';

const BASE = '#0f1116';
const INK_C = '#0d0e0c';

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
  // vignette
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

/* ── money ─────────────────────────────────────────────────────────────── */

/** A US one-hundred-dollar bill, drawn in detail: double border, guilloche rings,
 *  portrait oval with silhouette, seals and corner numerals. */
export function dollarBill(K, x, y, w, rot, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const h = w * 0.42;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y + (1 - K.E.outExpo(clamp(k))) * 26);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  // paper
  const paper = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  paper.addColorStop(0, '#e3ecdd');
  paper.addColorStop(0.5, '#d5e2cf');
  paper.addColorStop(1, '#c6d6c1');
  K.rr(ctx, -w / 2, -h / 2, w, h, 10);
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // borders
  ctx.strokeStyle = '#7f9a7d';
  ctx.lineWidth = 5;
  K.rr(ctx, -w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 7);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,120,95,0.55)';
  ctx.lineWidth = 1.6;
  K.rr(ctx, -w / 2 + 15, -h / 2 + 15, w - 30, h - 30, 5);
  ctx.stroke();
  // guilloche rings behind everything
  ctx.save();
  ctx.globalAlpha *= 0.5;
  ctx.strokeStyle = 'rgba(86,116,92,0.20)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(-w * 0.06, 0, w * 0.30 - i * 5, h * 0.36 - i * 3.4, 0, 0, K.TAU);
    ctx.stroke();
  }
  ctx.restore();
  // portrait oval (left third)
  const px = -w * 0.24;
  const pw = w * 0.17;
  const ph = h * 0.66;
  ctx.beginPath();
  ctx.ellipse(px, 0, pw, ph, 0, 0, K.TAU);
  ctx.fillStyle = '#d8e2d2';
  ctx.fill();
  ctx.strokeStyle = '#8aa488';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(px, 0, pw - 7, ph - 7, 0, 0, K.TAU);
  ctx.strokeStyle = 'rgba(90,120,95,0.5)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // silhouette: head + shoulders
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(px, 0, pw - 8, ph - 8, 0, 0, K.TAU);
  ctx.clip();
  ctx.fillStyle = '#5f6b58';
  ctx.beginPath();
  ctx.arc(px, -ph * 0.30, pw * 0.50, 0, K.TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(px, ph * 0.66, pw * 1.08, ph * 0.52, 0, 0, K.TAU);
  ctx.fill();
  // collar notch + brow highlight
  ctx.fillStyle = '#d8e2d2';
  ctx.beginPath();
  ctx.moveTo(px - pw * 0.30, ph * 0.44);
  ctx.lineTo(px, ph * 0.70);
  ctx.lineTo(px + pw * 0.30, ph * 0.44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(216,226,210,0.5)';
  ctx.beginPath();
  ctx.ellipse(px - pw * 0.14, -ph * 0.36, pw * 0.14, ph * 0.05, -0.3, 0, K.TAU);
  ctx.fill();
  ctx.restore();
  // treasury seal (right of portrait)
  const sx = w * 0.16;
  const sr = h * 0.16;
  ctx.beginPath();
  ctx.arc(sx, h * 0.06, sr, 0, K.TAU);
  ctx.fillStyle = 'rgba(240,214,120,0.85)';
  ctx.fill();
  ctx.strokeStyle = '#9a8436';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,96,30,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * K.TAU;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * sr * 0.35, h * 0.06 + Math.sin(a) * sr * 0.35);
    ctx.lineTo(sx + Math.cos(a) * sr * 0.78, h * 0.06 + Math.sin(a) * sr * 0.78);
    ctx.stroke();
  }
  // big 100 + corner numerals
  ctx.fillStyle = '#42573f';
  ctx.font = K.fontOf(800, h * 0.5, K.DISPLAY);
  ctx.letterSpacing = `${-h * 0.02}px`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('100', w * 0.30, h * 0.10);
  ctx.font = K.fontOf(800, h * 0.2, K.DISPLAY);
  ctx.fillText('100', -w / 2 + 24, -h / 2 + 26);
  ctx.fillText('100', w / 2 - 74, -h / 2 + 26);
  ctx.fillText('100', -w / 2 + 24, h / 2 - 24);
  ctx.fillText('100', w / 2 - 74, h / 2 - 24);
  // serial numbers
  ctx.font = K.fontOf(700, Math.max(9, h * 0.085), K.MONO);
  ctx.fillStyle = '#3f6b4a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('L2 04738192 A', -w * 0.04, -h * 0.30);
  ctx.fillText('J11 90527416 B', -w * 0.04, h * 0.34);
  // micro texts
  caps(K, 'THE UNITED STATES OF AMERICA', 0, -h / 2 + 30, Math.max(9, h * 0.075), '#5b6e59', { align: 'center', weight: 700 });
  caps(K, 'ONE HUNDRED DOLLARS', 0, h / 2 - 24, Math.max(9, h * 0.075), '#5b6e59', { align: 'center', weight: 700 });
  ctx.restore();
}

/** A fan of three rupiah bills (100.000 red, 50.000 blue, 20.000 green), detailed with
 *  denomination numerals, portrait ovals and Bank Indonesia microtext. */
export function rupiahFan(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const specs = [
    { den: '100.000', rot: -0.19, dx: -74, dy: 52, a1: '#e7a9ae', a2: '#d98a90', ink: '#7c2f36' },
    { den: '50.000', rot: -0.02, dx: 4, dy: 10, a1: '#a9c6e6', a2: '#8fb4de', ink: '#274a75' },
    { den: '20.000', rot: 0.17, dx: 78, dy: -34, a1: '#bcd8a6', a2: '#a3c88b', ink: '#3c5c2a' },
  ];
  const h = w * 0.42;
  specs.forEach((sp, i) => {
    const kk = clamp(k * 2.4 - i * 0.5);
    if (kk <= 0.002) return;
    ctx.save();
    ctx.globalAlpha *= kk;
    ctx.translate(x + sp.dx, y + sp.dy + (1 - K.E.outExpo(clamp(kk))) * 22);
    ctx.rotate(sp.rot);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    const paper = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
    paper.addColorStop(0, sp.a1);
    paper.addColorStop(1, sp.a2);
    K.rr(ctx, -w / 2, -h / 2, w, h, 9);
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = K.rgba(sp.ink, 0.65);
    ctx.lineWidth = 4;
    K.rr(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 6);
    ctx.stroke();
    ctx.strokeStyle = K.rgba(sp.ink, 0.3);
    ctx.lineWidth = 1.4;
    K.rr(ctx, -w / 2 + 13, -h / 2 + 13, w - 26, h - 26, 4);
    ctx.stroke();
    // portrait oval right
    ctx.beginPath();
    ctx.ellipse(w * 0.27, 0, w * 0.11, h * 0.3, 0, 0, K.TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
    ctx.strokeStyle = K.rgba(sp.ink, 0.55);
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(w * 0.27, -h * 0.05, w * 0.045, 0, K.TAU);
    ctx.fillStyle = K.rgba(sp.ink, 0.5);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.27, h * 0.2, w * 0.075, h * 0.14, 0, 0, K.TAU);
    ctx.fill();
    // denomination
    ctx.fillStyle = sp.ink;
    ctx.font = K.fontOf(800, h * 0.3, K.DISPLAY);
    ctx.letterSpacing = `${-h * 0.015}px`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(sp.den, -w / 2 + 22, 2);
    caps(K, 'BANK INDONESIA', -w / 2 + 22, -h / 2 + 26, Math.max(8, h * 0.075), K.rgba(sp.ink, 0.85), { weight: 700 });
    caps(K, 'RUPIAH', -w / 2 + 22, h / 2 - 20, Math.max(8, h * 0.07), K.rgba(sp.ink, 0.7), { weight: 700 });
    ctx.restore();
  });
}

/* ── institutions & indicators ─────────────────────────────────────────── */

/** A classical central-bank facade: steps, columns, pediment and a waving flag. */
export function fedBuilding(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const w = 660 * s;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - K.E.outExpo(kk)) * 30);
  const stone = (y0, y1) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#ddd7c8');
    g.addColorStop(1, '#b6ae9b');
    return g;
  };
  shadow(K, 0, 6, w * 0.55, 26, 0.5);
  // steps
  const steps = [
    [-w * 0.5, 40, w, 26],
    [-w * 0.46, 12, w * 0.92, 26],
    [-w * 0.42, -16, w * 0.84, 26],
  ];
  for (const [sx, sy, sw, sh] of steps) {
    K.rr(ctx, sx, sy, sw, sh, 3);
    ctx.fillStyle = stone(sy, sy + sh);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,84,70,0.5)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // podium
  K.rr(ctx, -w * 0.40, -76, w * 0.80, 62, 3);
  ctx.fillStyle = stone(-76, -14);
  ctx.fill();
  // columns
  const colH = 240 * s;
  const colTop = -76 - colH;
  const n = 8;
  for (let i = 0; i < n; i++) {
    const cx = -w * 0.34 + (i * (w * 0.68)) / (n - 1);
    const cw = 26 * s;
    const g = ctx.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
    g.addColorStop(0, '#e7e1d3');
    g.addColorStop(0.5, '#cfc8b7');
    g.addColorStop(1, '#a9a18d');
    ctx.fillStyle = g;
    ctx.fillRect(cx - cw / 2, colTop, cw, colH);
    // flutes
    ctx.strokeStyle = 'rgba(120,113,96,0.4)';
    ctx.lineWidth = 1.2;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath();
      ctx.moveTo(cx + f * cw * 0.26, colTop + 6);
      ctx.lineTo(cx + f * cw * 0.26, colTop + colH - 6);
      ctx.stroke();
    }
    // capital + base
    ctx.fillStyle = '#d9d3c3';
    ctx.fillRect(cx - cw * 0.72, colTop - 12, cw * 1.44, 13);
    ctx.fillRect(cx - cw * 0.66, colTop + colH - 1, cw * 1.32, 12);
  }
  // entablature
  K.rr(ctx, -w * 0.42, colTop - 44, w * 0.84, 34, 3);
  ctx.fillStyle = stone(colTop - 44, colTop - 10);
  ctx.fill();
  // dentils
  ctx.fillStyle = 'rgba(120,113,96,0.55)';
  for (let i = 0; i < 26; i++) ctx.fillRect(-w * 0.40 + i * (w * 0.80 / 26), colTop - 12, w * 0.80 / 52, 7);
  // pediment
  const pTop = colTop - 44 - 118 * s;
  ctx.beginPath();
  ctx.moveTo(-w * 0.44, colTop - 44);
  ctx.lineTo(0, pTop);
  ctx.lineTo(w * 0.44, colTop - 44);
  ctx.closePath();
  const pg = ctx.createLinearGradient(0, pTop, 0, colTop - 44);
  pg.addColorStop(0, '#e4dece');
  pg.addColorStop(1, '#bab2a0');
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,84,70,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // tympanum emblem
  ctx.beginPath();
  ctx.arc(0, pTop + 62 * s, 24 * s, 0, K.TAU);
  ctx.fillStyle = '#c9b98d';
  ctx.fill();
  ctx.strokeStyle = '#8d7f57';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // flag
  const fx = 0;
  const fy = pTop - 6;
  ctx.strokeStyle = '#8b8474';
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.lineTo(fx, fy - 150 * s);
  ctx.stroke();
  const fw = 120 * s;
  const fh = 66 * s;
  const wv = Math.sin(t * 3.1) * 7 * s;
  ctx.beginPath();
  ctx.moveTo(fx, fy - 150 * s);
  ctx.bezierCurveTo(fx + fw * 0.35, fy - 150 * s + wv, fx + fw * 0.7, fy - 150 * s - wv, fx + fw, fy - 150 * s + wv * 0.5);
  ctx.lineTo(fx + fw, fy - 150 * s + fh + wv * 0.5);
  ctx.bezierCurveTo(fx + fw * 0.7, fy - 150 * s + fh - wv, fx + fw * 0.35, fy - 150 * s + fh + wv, fx, fy - 150 * s + fh);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 7; i++) {
    ctx.fillStyle = i % 2 ? '#e8e4da' : '#c66a5e';
    ctx.fillRect(fx, fy - 150 * s + (i * fh) / 7, fw, fh / 7 + 1);
  }
  ctx.fillStyle = '#3d4c74';
  ctx.fillRect(fx, fy - 150 * s, fw * 0.42, fh * 0.55);
  ctx.fillStyle = 'rgba(240,236,226,0.9)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(fx + 10 * s + (i % 3) * 14 * s, fy - 150 * s + 10 * s + Math.floor(i / 3) * 16 * s, 2.4 * s, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.restore();
}

/** A chunky rising arrow with a gradient body. */
export function rateArrow(K, x, y, h, k, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const kk = clamp(k);
  const w = h * 0.42;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - K.E.outExpo(kk)) * 24);
  const g = ctx.createLinearGradient(0, h / 2, 0, -h / 2);
  g.addColorStop(0, K.rgba(color, 0.55));
  g.addColorStop(1, color);
  ctx.fillStyle = g;
  K.rr(ctx, -w / 2, -h / 2 + h * 0.3, w, h * 0.7, w * 0.24);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -h / 2);
  ctx.lineTo(w * 0.92, -h / 2 + h * 0.42);
  ctx.lineTo(-w * 0.92, -h / 2 + h * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = K.rgba(color, 0.6);
  ctx.shadowBlur = 22;
  ctx.strokeStyle = K.rgba(color, 0.9);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** The BI rate staircase: a base platform and five rises, each labelled, last one accented. */
export function staircase(K, x, y, w, h, k, steps, acc) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const n = steps.length;
  const bw = w / n;
  const min = 4.35;
  const max = 6.5;
  ctx.save();
  ctx.translate(x, y);
  shadow(K, 0, 8, w * 0.52, 22, 0.45);
  steps.forEach((st, i) => {
    const kk = clamp(k * (n + 1.2) - i * 1.0);
    if (kk <= 0.002) return;
    const bh = ((st.v - min) / (max - min)) * h;
    const bx = -w / 2 + i * bw + 5;
    const last = i === n - 1;
    const col = last ? acc : '#8d94a3';
    const topH = 16;
    ctx.save();
    ctx.globalAlpha *= clamp(kk);
    const rise = (1 - K.E.outExpo(clamp(kk))) * 40;
    // front face
    const g = ctx.createLinearGradient(0, -bh + rise, 0, rise);
    g.addColorStop(0, last ? K.rgba(acc, 0.95) : '#6f7686');
    g.addColorStop(1, last ? K.rgba(acc, 0.7) : '#4c5261');
    K.rr(ctx, bx, -bh + rise, bw - 10, bh, 7);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,17,22,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // top face
    K.rr(ctx, bx, -bh + rise - topH, bw - 10, topH + 6, 6);
    ctx.fillStyle = last ? '#ffe9a8' : '#aab1c0';
    ctx.fill();
    // labels
    ctx.font = K.fontOf(800, 34, K.MONO);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.v.toFixed(2).replace('.', ','), bx + (bw - 10) / 2, -bh + rise + 44);
    ctx.font = K.fontOf(700, 21, K.SANS);
    ctx.letterSpacing = '2px';
    ctx.fillStyle = 'rgba(236,234,227,0.72)';
    ctx.fillText(st.m, bx + (bw - 10) / 2, 34);
    ctx.letterSpacing = '0px';
    if (last) glow(K, bx + (bw - 10) / 2, -bh + rise - 8, 90, acc, 0.5);
    ctx.restore();
  });
  ctx.restore();
}

/** Two horizontal comparison bars (before / now). */
export function spreadBars(K, x, y, w, k, acc, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const rows = [
    { label: o.labelA || 'SEBELUM', v: 200, col: 'rgba(236,234,227,0.75)' },
    { label: o.labelB || 'SEKARANG', v: 175, col: acc },
  ];
  const max = 210;
  const bh = 54;
  rows.forEach((r, i) => {
    const yy = y + i * (bh + 46);
    const kk = clamp(k * 2.2 - i * 0.55);
    if (kk <= 0.002) return;
    ctx.save();
    ctx.globalAlpha *= clamp(kk);
    caps(K, r.label, x, yy - 12, 22, 'rgba(236,234,227,0.7)', { weight: 700 });
    K.rr(ctx, x, yy, w, bh, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    const bw2 = (r.v / max) * w * K.E.outCubic(clamp(kk));
    K.rr(ctx, x, yy, Math.max(24, bw2), bh, 12);
    ctx.fillStyle = r.col;
    ctx.fill();
    ctx.font = K.fontOf(800, 32, K.MONO);
    ctx.fillStyle = '#0d0e0c';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${r.v} P`, x + Math.max(24, bw2) - 16, yy + bh / 2 + 1);
    ctx.restore();
  });
  ctx.restore();
}

/* ── everyday impact ───────────────────────────────────────────────────── */

/** A woven shopping basket with goods poking out and price tags swaying on strings. */
export function basket(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - K.E.outExpo(kk)) * 26);
  ctx.scale(s, s);
  shadow(K, 0, 176, 250, 30, 0.5);
  // goods behind the rim
  // laptop
  ctx.save();
  ctx.translate(-96, -150);
  ctx.rotate(-0.1);
  ctx.fillStyle = '#3a4150';
  K.rr(ctx, -84, -66, 168, 104, 8);
  ctx.fill();
  ctx.fillStyle = '#8fb4de';
  K.rr(ctx, -76, -58, 152, 88, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-76, -58, 152, 14);
  ctx.fillStyle = '#2c323e';
  K.rr(ctx, -96, 38, 192, 16, 6);
  ctx.fill();
  ctx.restore();
  // phone
  ctx.save();
  ctx.translate(118, -120);
  ctx.rotate(0.12);
  ctx.fillStyle = '#22262e';
  K.rr(ctx, -34, -70, 68, 140, 10);
  ctx.fill();
  ctx.fillStyle = '#a9c6e6';
  K.rr(ctx, -28, -62, 56, 120, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.arc(0, -48, 7, 0, K.TAU);
  ctx.fill();
  ctx.restore();
  // oil bottle
  ctx.save();
  ctx.translate(8, -168);
  ctx.fillStyle = 'rgba(233,180,76,0.9)';
  K.rr(ctx, -26, -34, 52, 96, 10);
  ctx.fill();
  ctx.fillStyle = '#caa04c';
  ctx.fillRect(-11, -54, 22, 24);
  K.rr(ctx, -14, -66, 28, 14, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(-16, -18, 10, 66);
  ctx.restore();
  // handle
  ctx.strokeStyle = '#9a7b4e';
  ctx.lineWidth = 17;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -36, 150, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.strokeStyle = '#b8935f';
  ctx.lineWidth = 7;
  ctx.stroke();
  // body
  const bw = 470;
  const bh = 250;
  ctx.beginPath();
  ctx.moveTo(-bw / 2, -46);
  ctx.lineTo(bw / 2, -46);
  ctx.lineTo(bw / 2 - 52, bh);
  ctx.lineTo(-bw / 2 + 52, bh);
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const g = ctx.createLinearGradient(0, -46, 0, bh);
  g.addColorStop(0, '#b98d55');
  g.addColorStop(1, '#8a6539');
  ctx.fillStyle = g;
  ctx.fillRect(-bw / 2, -46, bw, bh + 8);
  // weave
  ctx.strokeStyle = 'rgba(70,48,24,0.4)';
  ctx.lineWidth = 6;
  for (let i = -8; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(-bw / 2 + i * 44, -46);
    ctx.lineTo(-bw / 2 + i * 44 + 190, bh + 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-bw / 2 + i * 44, bh + 8);
    ctx.lineTo(-bw / 2 + i * 44 + 190, -46);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,235,200,0.12)';
  ctx.fillRect(-bw / 2, -46, bw, 40);
  ctx.restore();
  ctx.strokeStyle = '#6e4f2b';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-bw / 2, -46);
  ctx.lineTo(bw / 2, -46);
  ctx.stroke();
  // swaying price tags
  const tags = [
    { dx: -150, den: '$', col: '#e4574c', ph: 0 },
    { dx: 6, den: '%', col: '#f0a33c', ph: 1.7 },
    { dx: 156, den: '↑', col: '#5b9cf5', ph: 3.4 },
  ];
  tags.forEach((tg) => {
    const sway = Math.sin(t * 1.4 + tg.ph) * 0.16;
    ctx.save();
    ctx.translate(tg.dx, -46);
    ctx.rotate(sway);
    ctx.strokeStyle = 'rgba(236,234,227,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 44);
    ctx.stroke();
    ctx.translate(0, 78);
    ctx.rotate(Math.PI / 4);
    K.rr(ctx, -30, -30, 60, 60, 8);
    ctx.fillStyle = '#f4f1e8';
    ctx.fill();
    ctx.strokeStyle = tg.col;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = tg.col;
    ctx.font = K.fontOf(800, 34, K.DISPLAY);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tg.den, 0, 2);
    ctx.restore();
  });
  ctx.restore();
}

/** A long supermarket receipt with item rows and a torn bottom edge. */
export function receipt(K, x, y, w, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const h = 560;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - K.E.outExpo(kk)) * 24);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 12;
  // paper with zigzag top and bottom
  ctx.beginPath();
  const zig = 16;
  ctx.moveTo(-w / 2, 0);
  for (let i = 0; i <= zig; i++) ctx.lineTo(-w / 2 + (i * w) / zig, i % 2 ? 14 : 0);
  ctx.lineTo(w / 2, h);
  for (let i = zig; i >= 0; i--) ctx.lineTo(-w / 2 + (i * w) / zig, h + (i % 2 ? 14 : 0));
  ctx.closePath();
  ctx.fillStyle = '#f4f1e8';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // header
  ctx.fillStyle = '#2a2d33';
  ctx.font = K.fontOf(800, 26, K.MONO);
  ctx.letterSpacing = '3px';
  ctx.textAlign = 'center';
  ctx.fillText('STRUK BELANJA', 0, 56);
  ctx.letterSpacing = '0px';
  ctx.strokeStyle = 'rgba(42,45,51,0.4)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 26, 76);
  ctx.lineTo(w / 2 - 26, 76);
  ctx.stroke();
  ctx.setLineDash([]);
  // rows appear in sequence
  const rows = [0.9, 0.72, 0.84, 0.6, 0.78, 0.66];
  rows.forEach((rw, i) => {
    const rk = clamp(kk * 4.2 - i * 0.62);
    if (rk <= 0.002) return;
    const yy = 118 + i * 64;
    ctx.save();
    ctx.globalAlpha *= clamp(rk);
    ctx.fillStyle = 'rgba(42,45,51,0.75)';
    K.rr(ctx, -w / 2 + 30, yy, (w - 150) * rw, 22, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(42,45,51,0.55)';
    K.rr(ctx, w / 2 - 92, yy + 2, 62, 18, 5);
    ctx.fill();
    ctx.restore();
  });
  // total
  const tk = clamp(kk * 4.2 - rows.length * 0.62);
  if (tk > 0.002) {
    ctx.save();
    ctx.globalAlpha *= clamp(tk);
    ctx.strokeStyle = 'rgba(42,45,51,0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 26, 506);
    ctx.lineTo(w / 2 - 26, 506);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = K.fontOf(800, 30, K.MONO);
    ctx.fillStyle = '#2a2d33';
    ctx.textAlign = 'left';
    ctx.fillText('TOTAL', -w / 2 + 30, 548);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#c66a5e';
    ctx.fillText('Rp' + '…'.repeat(1) + '8.438', w / 2 - 30, 548);
    ctx.restore();
  }
  ctx.restore();
}

/** A small house with a percent badge — the KPR motif. */
export function housePct(K, x, y, s, k, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - K.E.outExpo(kk)) * 20);
  ctx.scale(s, s);
  shadow(K, 0, 96, 120, 18, 0.4);
  // body
  K.rr(ctx, -90, -30, 180, 126, 8);
  const g = ctx.createLinearGradient(0, -30, 0, 96);
  g.addColorStop(0, '#d8d2c4');
  g.addColorStop(1, '#b3ab98');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,56,46,0.5)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // roof
  ctx.beginPath();
  ctx.moveTo(-110, -26);
  ctx.lineTo(0, -128);
  ctx.lineTo(110, -26);
  ctx.closePath();
  ctx.fillStyle = '#8a5f4b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,0.6)';
  ctx.stroke();
  // door + window
  ctx.fillStyle = '#6e5a44';
  K.rr(ctx, -22, 30, 44, 66, 6);
  ctx.fill();
  ctx.fillStyle = '#9fc3e8';
  K.rr(ctx, -70, 6, 38, 34, 5);
  ctx.fill();
  K.rr(ctx, 34, 6, 38, 34, 5);
  ctx.fill();
  // badge
  ctx.beginPath();
  ctx.arc(86, -74, 44, 0, K.TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#0d0e0c';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#0d0e0c';
  ctx.font = K.fontOf(800, 44, K.DISPLAY);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('%', 86, -72);
  ctx.restore();
}

/* ── data ──────────────────────────────────────────────────────────────── */

/** The 30-year USD/IDR line chart with grid, axis labels and milestone dots.
 *  o = { pts: [[x01, v], ...], years: [label, x01]..., vmax, marks: [{u, v, label, at}], k } */
export function historyChart(K, x, y, w, h, k, o) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#a78bfa';
  const vmax = o.vmax || 19000;
  const X = (u) => x + u * w;
  const Y = (v) => y + h - (v / vmax) * h;
  ctx.save();
  ctx.globalAlpha *= clamp(o.cardK ?? Math.min(1, k * 4));
  // panel
  K.card(x - 46, y - 56, w + 92, h + 148, clamp(k), { r: 26, fill: 'rgba(11,13,18,0.9)', accent: acc });
  // grid + y labels
  ctx.font = K.fontOf(700, 22, K.MONO);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const v of [0, 6000, 12000, 18000]) {
    const yy = Y(v);
    ctx.strokeStyle = 'rgba(236,234,227,0.10)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
    ctx.fillStyle = 'rgba(236,234,227,0.5)';
    ctx.fillText(v === 0 ? '0' : `${v / 1000}rb`, x - 36, yy);
  }
  // x labels
  ctx.textAlign = 'center';
  for (const [lbl, u] of o.years || []) {
    ctx.fillStyle = 'rgba(236,234,227,0.55)';
    ctx.fillText(lbl, X(u), y + h + 30);
  }
  // area + line, progressive
  const pts = o.pts;
  const total = pts.length - 1;
  const draw = clamp(k * 1.35);
  const last = Math.max(1, Math.round(total * draw));
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 6, y - 10, w + 12, h + 20);
  ctx.clip();
  // area under the drawn part
  ctx.save();
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, K.rgba(acc, 0.32));
  grad.addColorStop(1, K.rgba(acc, 0));
  ctx.fillStyle = grad;
  ctx.lineTo(X(pts[last][0]), y + h);
  ctx.lineTo(X(pts[0][0]), y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // stroke
  ctx.beginPath();
  ctx.moveTo(X(pts[0][0]), Y(pts[0][1]));
  for (let i = 1; i <= last; i++) ctx.lineTo(X(pts[i][0]), Y(pts[i][1]));
  ctx.strokeStyle = acc;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
  // milestone dots
  for (const m of o.marks || []) {
    const mk = clamp((k - m.at) * 5);
    if (mk <= 0.002) continue;
    const mx = X(m.u);
    const my = Y(m.v);
    const r = 11 * clamp(mk);
    ctx.save();
    ctx.globalAlpha *= clamp(mk);
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, K.TAU);
    ctx.fillStyle = acc;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    // label plate above the dot
    ctx.font = K.fontOf(800, 26, K.MONO);
    const tw = ctx.measureText(m.label).width + 26;
    const ly = my - 46 + (m.dy || 0);
    K.rr(ctx, mx - tw / 2, ly - 24, tw, 44, 10);
    ctx.fillStyle = 'rgba(13,14,12,0.92)';
    ctx.fill();
    ctx.strokeStyle = K.rgba(acc, 0.8);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(m.label, mx, ly);
    ctx.restore();
  }
  ctx.restore();
}

/* ── symbols ───────────────────────────────────────────────────────────── */

/** An ornamental balance scale, gently swaying; the dollar side hangs higher. */
export function balanceScale(K, x, y, s, k, t) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - K.E.outExpo(kk)) * 26);
  ctx.scale(s, s);
  shadow(K, 0, 330, 230, 26, 0.5);
  // base
  const bg2 = ctx.createLinearGradient(0, 250, 0, 330);
  bg2.addColorStop(0, '#c8b98f');
  bg2.addColorStop(1, '#93855f');
  ctx.fillStyle = bg2;
  K.rr(ctx, -140, 300, 280, 34, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 296, 92, 22, 0, 0, K.TAU);
  ctx.fill();
  // post
  const pg = ctx.createLinearGradient(-20, 0, 20, 0);
  pg.addColorStop(0, '#e3d6a8');
  pg.addColorStop(0.5, '#cabb84');
  pg.addColorStop(1, '#9c8f5f');
  ctx.fillStyle = pg;
  K.rr(ctx, -16, -150, 32, 450, 10);
  ctx.fill();
  // turning details
  for (const [cy, rx] of [[-110, 30], [140, 26], [250, 34]]) {
    ctx.beginPath();
    ctx.ellipse(0, cy, rx, 14, 0, 0, K.TAU);
    ctx.fillStyle = '#b6a76f';
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,62,34,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // beam (sways)
  const sway = Math.sin(t * 0.9) * 0.035 - 0.02;
  ctx.save();
  ctx.translate(0, -150);
  ctx.rotate(sway);
  ctx.fillStyle = '#d5c68e';
  K.rr(ctx, -250, -12, 500, 24, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,62,34,0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // finials
  for (const fx of [-250, 250]) {
    ctx.beginPath();
    ctx.arc(fx, 0, 17, 0, K.TAU);
    ctx.fillStyle = '#e6d9a9';
    ctx.fill();
    ctx.stroke();
  }
  // pans: left = dollars (higher), right = rupiah (lower)
  const pans = [
    { dx: -250, dy: -4, dir: -1, kind: 'usd' },
    { dx: 250, dy: 22, dir: 1, kind: 'idr' },
  ];
  for (const p of pans) {
    ctx.save();
    ctx.translate(p.dx, p.dy);
    // chains
    ctx.strokeStyle = 'rgba(230,217,169,0.9)';
    ctx.lineWidth = 3;
    for (const cxx of [-58, 58]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(cxx, 96);
      ctx.stroke();
    }
    // pan
    ctx.beginPath();
    ctx.moveTo(-92, 96);
    ctx.quadraticCurveTo(0, 158, 92, 96);
    ctx.closePath();
    const pg2 = ctx.createLinearGradient(0, 96, 0, 150);
    pg2.addColorStop(0, '#e0d19b');
    pg2.addColorStop(1, '#a2945f');
    ctx.fillStyle = pg2;
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,62,34,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
    if (p.kind === 'usd') {
      // dollar bundle
      for (let i = 0; i < 3; i++) {
        K.rr(ctx, -62 + i * 3, 66 - i * 15, 124 - i * 6, 30, 5);
        ctx.fillStyle = i % 2 ? '#cfe0cb' : '#dce9d8';
        ctx.fill();
        ctx.strokeStyle = '#7f9a7d';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.fillStyle = '#42573f';
      ctx.font = K.fontOf(800, 26, K.DISPLAY);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('$100', 0, 68);
    } else {
      // rupiah coin stack
      for (let i = 0; i < 5; i++) {
        const cy = 88 - i * 14;
        ctx.beginPath();
        ctx.ellipse(0, cy, 56, 20, 0, 0, K.TAU);
        ctx.fillStyle = i === 4 ? '#f2d889' : '#d9b961';
        ctx.fill();
        ctx.strokeStyle = '#8d7333';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
      ctx.fillStyle = '#6e5a1c';
      ctx.font = K.fontOf(800, 24, K.DISPLAY);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Rp', 0, 32);
    }
    ctx.restore();
  }
  ctx.restore();
  // pivot ornament
  ctx.beginPath();
  ctx.arc(0, -150, 26, 0, K.TAU);
  ctx.fillStyle = '#efe3b4';
  ctx.fill();
  ctx.strokeStyle = '#8d7f57';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

/** A small shield with a rate inside — the BI badge motif. */
export function shieldTag(K, x, y, s, k, str, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - K.E.outExpo(kk)) * 18);
  ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.lineTo(66, -52);
  ctx.lineTo(66, 12);
  ctx.quadraticCurveTo(66, 74, 0, 100);
  ctx.quadraticCurveTo(-66, 74, -66, 12);
  ctx.lineTo(-66, -52);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -78, 0, 100);
  g.addColorStop(0, K.rgba(color, 0.95));
  g.addColorStop(1, K.rgba(color, 0.65));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0d0e0c';
  ctx.stroke();
  ctx.fillStyle = '#0d0e0c';
  ctx.font = K.fontOf(800, 40, K.DISPLAY);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, 0, 8);
  ctx.restore();
}
