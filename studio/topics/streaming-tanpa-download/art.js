// art.js — the code-drawn illustration layer (1/2) for "Kenapa Video Bisa Diputar Tanpa Didownload?".
// Everything here is Canvas 2D: gradients, paths, patterns. No images, no 3D, no WAV.
// Colours stay muted (AGENTS.md, "Visual quality"); the accent comes from the chapter.
import { LINE, PAPER } from './look.js';

const BASE = '#0e1218';
const PANEL = '#161c25';
const PANEL_2 = '#1d2531';
const HAIR = 'rgba(232,238,245,0.16)';
const DIM = 'rgba(232,238,245,0.55)';

/* ── backdrop ─────────────────────────────────────────────────────────── */

/** Overscan backdrop: slate vertical base, faint dot grid, a soft accent glow and a vignette.
 *  Paints 48 px past every edge, so the slow camera drift never reveals the frame border. */
export function bg(K, tint = '#e9b44c', glowY = 780) {
  const { ctx, W, H } = K;
  ctx.fillStyle = BASE;
  ctx.fillRect(-48, -48, W + 96, H + 96);
  const g = ctx.createLinearGradient(0, -48, 0, H + 48);
  g.addColorStop(0, '#141a22');
  g.addColorStop(0.5, '#0f141b');
  g.addColorStop(1, '#0a0d12');
  ctx.fillStyle = g;
  ctx.fillRect(-48, -48, W + 96, H + 96);
  dotGrid(K, 0.5);
  glow(K, W / 2, glowY, 780, tint, 0.11);
  glow(K, W / 2, glowY, 320, tint, 0.06);
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, H * 0.8);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = v;
  ctx.fillRect(-48, -48, W + 96, H + 96);
}

/** A quiet dot grid over the picture area (never over the title band or the captions). */
export function dotGrid(K, a = 0.5) {
  const { ctx, W } = K;
  ctx.save();
  ctx.fillStyle = `rgba(232,238,245,${(0.055 * a).toFixed(3)})`;
  for (let y = 330; y < 1340; y += 44) {
    for (let x = 44; x < W - 30; x += 44) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, K.TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Soft radial glow. */
export function glow(K, x, y, r, color, a = 0.3) {
  const { ctx } = K;
  if (a <= 0.003 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, K.rgba(color, a));
  g.addColorStop(1, K.rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.fill();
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

/** A bone hairline across the picture with faded ends (never black, never over words). */
export function floorLine(K, y, a = 1) {
  const { ctx, W } = K;
  const g = ctx.createLinearGradient(60, 0, W - 60, 0);
  g.addColorStop(0, 'rgba(232,238,245,0)');
  g.addColorStop(0.2, `rgba(232,238,245,${0.2 * a})`);
  g.addColorStop(0.8, `rgba(232,238,245,${0.2 * a})`);
  g.addColorStop(1, 'rgba(232,238,245,0)');
  ctx.strokeStyle = g;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, y);
  ctx.lineTo(W - 40, y);
  ctx.stroke();
}

/** Slow drifting dust motes — deterministic, frame-independent. */
export function dust(K, t, n = 16, seed = 1, y0 = 360, y1 = 1300) {
  const { ctx, W } = K;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const span = W + 80;
    const raw = ((i * 137.5 + seed * 61) % 1000) / 1000;
    const x = ((raw * span + t * (4 + (i % 4) * 2)) % span) - 40;
    const y = y0 + (((i * 89 + seed * 31) % 1000) / 1000) * (y1 - y0) + Math.sin(t * 0.5 + i) * 14;
    const r = 1.6 + (i % 3) * 1.1;
    const a = (0.06 + (i % 5) * 0.024) * K.clamp(1 - Math.abs(Math.sin(t * 0.3 + i * 2)) * 0.35);
    ctx.fillStyle = `rgba(232,238,245,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, K.TAU);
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

/** Charcoal panel with a hairline border and a soft shadow (the quiet card of this topic). */
export function panel(K, x, y, w, h, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const off = o.shadow ?? 8;
  K.rr(ctx, x + 3, y + off, w, h, o.r ?? 18);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  K.rr(ctx, x, y, w, h, o.r ?? 18);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, o.fill || PANEL_2);
  g.addColorStop(1, o.fill2 || PANEL);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = o.stroke || HAIR;
  ctx.stroke();
  if (o.accent) {
    ctx.save();
    K.rr(ctx, x, y, w, h, o.r ?? 18);
    ctx.clip();
    ctx.fillStyle = o.accent;
    ctx.fillRect(x, y, 6, h);
    ctx.restore();
  }
  ctx.restore();
}

/** Small mono chip with a hairline border. Returns its width. */
export function chip(K, x, y, str, k = 1, o = {}) {
  if (k <= 0.002) return 0;
  const { ctx, clamp } = K;
  const size = o.size || 22;
  const tw = K.measure(str, 700, size, K.MONO, 1.5);
  const w = tw + size * 1.5;
  const h = size * 1.75;
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  K.rr(ctx, x0, y - h / 2, w, h, h / 2);
  ctx.fillStyle = o.fill || 'rgba(20,26,34,0.9)';
  ctx.fill();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = o.stroke || HAIR;
  ctx.stroke();
  if (o.dot) {
    ctx.beginPath();
    ctx.arc(x0 + size * 0.85, y, size * 0.16, 0, K.TAU);
    ctx.fillStyle = o.dot;
    ctx.fill();
  }
  K.mono(str, x0 + w / 2 + (o.dot ? size * 0.5 : 0), y + 1, size, o.color || PAPER, { align: 'center', baseline: 'middle', ls: 1.5 });
  ctx.restore();
  return w;
}

/* ── player and segments ──────────────────────────────────────────────── */

/** A single film frame: a small procedural landscape, varied by index. */
export function frameThumb(K, x, y, w, h, idx = 0, k = 1) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  K.rr(ctx, x, y, w, h, 3);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#2a3644');
  sky.addColorStop(1, '#1a222c');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // sun / moon disc, its height depends on the frame index
  const sx = x + w * (0.24 + 0.1 * Math.sin(idx * 1.7));
  const sy = y + h * (0.3 + 0.1 * Math.cos(idx * 1.3));
  ctx.fillStyle = 'rgba(233,180,76,0.55)';
  ctx.beginPath();
  ctx.arc(sx, sy, Math.min(w, h) * 0.13, 0, K.TAU);
  ctx.fill();
  // two mountain ridges
  ctx.fillStyle = 'rgba(14,19,26,0.85)';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h * 0.66);
  ctx.lineTo(x + w * 0.3, y + h * 0.4);
  ctx.lineTo(x + w * 0.52, y + h * 0.68);
  ctx.lineTo(x + w * 0.74, y + h * 0.46);
  ctx.lineTo(x + w, y + h * 0.7);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(10,14,19,0.9)';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h * 0.82);
  ctx.lineTo(x + w * 0.42, y + h * 0.6);
  ctx.lineTo(x + w, y + h * 0.86);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Play button: a soft ring, a disc with a triangle, and optional pulse rings. */
export function playButton(K, x, y, r, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const e = E.outExpo(clamp(k));
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y);
  ctx.scale(0.82 + 0.18 * e, 0.82 + 0.18 * e);
  // halo
  const halo = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 2.1);
  halo.addColorStop(0, K.rgba(o.color || '#e9b44c', 0.16));
  halo.addColorStop(1, K.rgba(o.color || '#e9b44c', 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.1, 0, K.TAU);
  ctx.fill();
  // rings
  ctx.strokeStyle = 'rgba(232,238,245,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.28, 0, K.TAU);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,238,245,0.1)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.52, 0, K.TAU);
  ctx.stroke();
  // disc
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  const disc = ctx.createLinearGradient(0, -r, 0, r);
  disc.addColorStop(0, o.color || '#e9b44c');
  disc.addColorStop(1, K.mixHex(o.color || '#e9b44c', '#0c0f14', 0.34));
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, K.TAU);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // triangle
  ctx.fillStyle = o.tri || '#0c0f14';
  ctx.beginPath();
  ctx.moveTo(-r * 0.3, -r * 0.46);
  ctx.lineTo(r * 0.52, 0);
  ctx.lineTo(-r * 0.3, r * 0.46);
  ctx.closePath();
  ctx.fill();
  // pulse rings
  const p = o.pulse ?? 0;
  if (p > 0 && p < 1) {
    ctx.globalAlpha *= (1 - p) * 0.5;
    ctx.strokeStyle = o.color || '#e9b44c';
    ctx.lineWidth = 3 * (1 - p) + 1;
    ctx.beginPath();
    ctx.arc(0, 0, r * (1.3 + p * 1.5), 0, K.TAU);
    ctx.stroke();
  }
  ctx.restore();
}

/** The player card: a screen with a play button, a top bar and a quality chip. No seek bar. */
export function playerCard(K, x, y, w, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const h = w * 0.66;
  const acc = o.color || '#e9b44c';
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const e = E.outExpo(clamp(k));
  ctx.translate(x, y + (1 - e) * 22);
  // body
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  K.rr(ctx, -w / 2, -h / 2, w, h, 26);
  ctx.fillStyle = '#10151c';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(232,238,245,0.2)';
  ctx.stroke();
  // screen
  const sx = -w / 2 + 14;
  const sy = -h / 2 + 52;
  const sw = w - 28;
  const sh = h - 52 - 14;
  K.rr(ctx, sx, sy, sw, sh, 14);
  const sg = ctx.createLinearGradient(0, sy, 0, sy + sh);
  sg.addColorStop(0, '#1b2532');
  sg.addColorStop(1, '#121922');
  ctx.fillStyle = sg;
  ctx.fill();
  ctx.save();
  K.rr(ctx, sx, sy, sw, sh, 14);
  ctx.clip();
  // a soft diagonal sheen across the screen
  const sheen = ctx.createLinearGradient(sx, sy, sx + sw * 0.7, sy + sh);
  sheen.addColorStop(0, 'rgba(232,238,245,0.07)');
  sheen.addColorStop(0.5, 'rgba(232,238,245,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(sx, sy, sw, sh);
  // the queue of segments inside the screen: six cells, the first ones already decoded
  const cells = 6;
  const cw = (sw - 52 - (cells - 1) * 8) / cells;
  K.mono('SEG 004 / 006', sx + 26, sy + sh - 46, 17, 'rgba(232,238,245,0.5)', { ls: 2 });
  for (let i = 0; i < cells; i++) {
    const cx0 = sx + 26 + i * (cw + 8);
    K.rr(ctx, cx0, sy + sh - 34, cw, 13, 4);
    ctx.fillStyle = i < 3 ? K.rgba(acc, 0.45) : 'rgba(232,238,245,0.1)';
    ctx.fill();
  }
  ctx.restore();
  // top bar: three dots and a mono label
  ctx.fillStyle = 'rgba(232,238,245,0.28)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-w / 2 + 30 + i * 18, -h / 2 + 26, 5, 0, K.TAU);
    ctx.fill();
  }
  K.mono('PLAYER', -w / 2 + 96, -h / 2 + 33, 20, 'rgba(232,238,245,0.5)', { ls: 3 });
  chip(K, w / 2 - 20, -h / 2 + 26, o.quality || '1080p', 1, { align: 'right', size: 20, color: acc, stroke: K.rgba(acc, 0.5) });
  // play button in the middle of the screen
  playButton(K, 0, sy + sh / 2, Math.min(sw, sh) * 0.2, 1, { color: acc, pulse: o.pulse });
  ctx.restore();
}

/** One film segment: a rounded block with sprocket holes, a screen and an index. */
export function segmentBlock(K, x, y, w, h, idx = 0, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.color || '#6fb3c4';
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const e = E.outExpo(clamp(k));
  ctx.translate(x, y + (1 - e) * 18);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  K.rr(ctx, -w / 2, -h / 2, w, h, 10);
  ctx.fillStyle = o.fill || '#151c25';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = o.stroke || 'rgba(232,238,245,0.22)';
  ctx.stroke();
  // sprocket holes along the top and bottom edges
  const holes = Math.max(4, Math.round(w / 34));
  const hw = w / holes;
  ctx.fillStyle = 'rgba(232,238,245,0.14)';
  for (let i = 0; i < holes; i++) {
    const hx = -w / 2 + hw * i + hw * 0.3;
    K.rr(ctx, hx, -h / 2 + 5, hw * 0.4, 6, 3);
    ctx.fill();
    K.rr(ctx, hx, h / 2 - 11, hw * 0.4, 6, 3);
    ctx.fill();
  }
  // screen
  const sx = -w / 2 + 10;
  const sy = -h / 2 + 17;
  const sw = w - 20;
  const sh = h - 34;
  frameThumb(K, sx, sy, sw, sh, idx, 0.9);
  ctx.strokeStyle = 'rgba(232,238,245,0.12)';
  ctx.lineWidth = 1.2;
  K.rr(ctx, sx, sy, sw, sh, 3);
  ctx.stroke();
  // index and length
  K.mono(String(idx + 1).padStart(3, '0'), sx + 8, sy + sh - 8, 17, 'rgba(232,238,245,0.75)', { ls: 1 });
  // the length of this segment, and three ticks for its bitrate
  K.mono(`${(2 + (idx % 3) * 1.5).toFixed(1)}s`, sx + sw - 8, sy + sh - 8, 15, 'rgba(232,238,245,0.45)', { align: 'right', ls: 1 });
  for (let b = 0; b < 3; b++) {
    ctx.fillStyle = b <= idx % 3 ? K.rgba(acc, 0.75) : 'rgba(232,238,245,0.16)';
    K.rr(ctx, sx + 8 + b * 11, sy + 8, 7, 9, 2);
    ctx.fill();
  }
  ctx.fillStyle = acc;
  K.rr(ctx, sx + sw - 26, sy + sh - 22, 16, 12, 3);
  ctx.fill();
  ctx.restore();
}

/** A stack of segments, each one a little offset, feeding towards the player. */
export function segmentStack(K, x, y, w, h, n, k = 1, o = {}) {
  const { clamp } = K;
  if (k <= 0.002) return;
  const { ctx } = K;
  for (let i = 0; i < n; i++) {
    const kk = clamp(k * (n + 1) - i * 0.8);
    if (kk <= 0.002) continue;
    const off = o.offset ?? 0;
    const dx = (i - (n - 1) / 2) * (o.spread ?? 12) + Math.sin(off + i * 0.7) * 5;
    const dy = (i - (n - 1) / 2) * (h * 0.62) + Math.cos(off + i * 0.5) * 4;
    segmentBlock(K, x + dx, y + dy, w, h, i, kk, { color: o.color });
  }
  // the bracket that ties the stack to its name
  if (o.label && k > 0.5) {
    const half = (n - 1) * (h * 0.31) + h / 2;
    const bx = x - w / 2 - 26;
    ctx.save();
    ctx.globalAlpha *= clamp(k);
    ctx.strokeStyle = 'rgba(232,238,245,0.3)';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(bx + 10, y - half);
    ctx.lineTo(bx, y - half);
    ctx.lineTo(bx, y + half);
    ctx.lineTo(bx + 10, y + half);
    ctx.stroke();
    ctx.save();
    ctx.translate(bx - 10, y);
    ctx.rotate(-Math.PI / 2);
    K.mono(o.label, 0, 0, 17, 'rgba(232,238,245,0.45)', { align: 'center', baseline: 'middle', ls: 3 });
    ctx.restore();
    ctx.restore();
  }
}

/** A horizontal film strip of n frames with sprocket holes and a moving playhead. */
export function filmStrip(K, x, y, w, h, n, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#6fb3c4';
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 9;
  K.rr(ctx, x - w / 2, y - h / 2, w, h, 12);
  ctx.fillStyle = '#131a23';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(232,238,245,0.2)';
  ctx.stroke();
  // sprocket holes
  const holes = Math.max(8, Math.round(w / 30));
  const hw = w / holes;
  ctx.fillStyle = 'rgba(232,238,245,0.13)';
  for (let i = 0; i < holes; i++) {
    const hx = x - w / 2 + hw * i + hw * 0.3;
    K.rr(ctx, hx, y - h / 2 + 5, hw * 0.4, 7, 3);
    ctx.fill();
    K.rr(ctx, hx, y + h / 2 - 12, hw * 0.4, 7, 3);
    ctx.fill();
  }
  // frames
  const fy = y - h / 2 + 20;
  const fh = h - 40;
  const fw = (w - 24) / n;
  for (let i = 0; i < n; i++) {
    const fx = x - w / 2 + 12 + i * fw;
    frameThumb(K, fx + 2, fy, fw - 4, fh, i, 0.95);
    ctx.strokeStyle = 'rgba(232,238,245,0.14)';
    ctx.lineWidth = 1.2;
    K.rr(ctx, fx + 2, fy, fw - 4, fh, 3);
    ctx.stroke();
    K.mono(String(i + 1), fx + fw / 2, fy + fh - 7, 15, 'rgba(232,238,245,0.5)', { align: 'center' });
    if (i < n - 1) {
      ctx.strokeStyle = 'rgba(232,238,245,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx + fw, y - h / 2 + 14);
      ctx.lineTo(fx + fw, y + h / 2 - 14);
      ctx.stroke();
    }
  }
  // playhead
  const head = K.clamp(o.head ?? 0);
  if (head > 0.001) {
    const px = x - w / 2 + 12 + head * (w - 24);
    ctx.save();
    ctx.globalAlpha *= 0.9;
    ctx.strokeStyle = acc;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, y - h / 2 + 2);
    ctx.lineTo(px, y + h / 2 - 2);
    ctx.stroke();
    ctx.fillStyle = acc;
    K.rr(ctx, px - 9, y - h / 2 - 12, 18, 12, 4);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** The manifest card: a header and a column of segment rows, one of them the cursor. */
export function manifestCard(K, x, y, w, h, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#6fb3c4';
  const rows = o.rows ?? 6;
  const cursor = o.cursor ?? -1;
  const rh = (h - 74 - 32 - 26) / rows;
  panel(K, x - w / 2, y - h / 2, w, h, k, { r: 20, accent: acc });
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // header
  K.mono('MANIFEST', x - w / 2 + 28, y - h / 2 + 42, 22, PAPER, { ls: 3 });
  K.mono('.MPD', x + w / 2 - 28, y - h / 2 + 42, 20, acc, { align: 'right', ls: 2 });
  ctx.strokeStyle = 'rgba(232,238,245,0.14)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 24, y - h / 2 + 60);
  ctx.lineTo(x + w / 2 - 24, y - h / 2 + 60);
  ctx.stroke();
  // column header
  K.mono('IDX', x - w / 2 + 34, y - h / 2 + 92, 16, 'rgba(232,238,245,0.35)', { ls: 2 });
  K.mono('FILE', x - w / 2 + 92, y - h / 2 + 92, 16, 'rgba(232,238,245,0.35)', { ls: 2 });
  K.mono('SIZE', x + w / 2 - 34, y - h / 2 + 92, 16, 'rgba(232,238,245,0.35)', { align: 'right', ls: 2 });
  for (let i = 0; i < rows; i++) {
    const ry = y - h / 2 + 104 + i * rh;
    const on = i === cursor;
    if (on) {
      K.rr(ctx, x - w / 2 + 14, ry + 3, w - 28, rh - 6, 8);
      ctx.fillStyle = K.rgba(acc, 0.16);
      ctx.fill();
      ctx.fillStyle = acc;
      K.rr(ctx, x - w / 2 + 14, ry + 3, 5, rh - 6, 2.5);
      ctx.fill();
    }
    ctx.globalAlpha *= clamp(k);
    K.mono(String(i + 1).padStart(3, '0'), x - w / 2 + 34, ry + rh / 2 + 6, 20, on ? acc : 'rgba(232,238,245,0.45)', { ls: 1 });
    K.sans(`seg_${String(i + 1).padStart(3, '0')}.m4s`, x - w / 2 + 92, ry + rh / 2 + 7, 24, on ? PAPER : 'rgba(232,238,245,0.62)', { weight: 600 });
    K.mono(`${(3.4 + (i % 3) * 0.7).toFixed(1)} MB`, x + w / 2 - 34, ry + rh / 2 + 6, 20, 'rgba(232,238,245,0.42)', { align: 'right', ls: 1 });
  }
  // the sweep of the player walking the list
  if (o.sweep != null) {
    const sy2 = y - h / 2 + 104 + (o.sweep % 1) * (rh * rows);
    ctx.save();
    K.rr(ctx, x - w / 2 + 14, y - h / 2 + 100, w - 28, rh * rows + 6, 8);
    ctx.clip();
    const sg2 = ctx.createLinearGradient(0, sy2 - 26, 0, sy2 + 26);
    sg2.addColorStop(0, K.rgba(acc, 0));
    sg2.addColorStop(0.5, K.rgba(acc, 0.14));
    sg2.addColorStop(1, K.rgba(acc, 0));
    ctx.fillStyle = sg2;
    ctx.fillRect(x - w / 2 + 14, sy2 - 26, w - 28, 52);
    ctx.restore();
  }
  // footer: what the list adds up to
  ctx.strokeStyle = 'rgba(232,238,245,0.12)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + 24, y + h / 2 - 34);
  ctx.lineTo(x + w / 2 - 24, y + h / 2 - 34);
  ctx.stroke();
  K.mono(`${rows} SEG`, x - w / 2 + 34, y + h / 2 - 12, 18, 'rgba(232,238,245,0.45)', { ls: 2 });
  K.mono(`${(rows * 3.9).toFixed(1)} MB TOTAL`, x + w / 2 - 34, y + h / 2 - 12, 18, acc, { align: 'right', ls: 2 });
  ctx.restore();
}

/* ── buffer ───────────────────────────────────────────────────────────── */

/** The buffer tank: a rounded well with a liquid level, a wave surface and tick marks. */
export function bufferTank(K, x, y, w, h, level, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#8fa9c9';
  const lv = clamp(level);
  panel(K, x - w / 2, y - h / 2, w, h, k, { r: 24, accent: acc });
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // well
  const wx = x - w / 2 + 18;
  const wy = y - h / 2 + 18;
  const ww = w - 36;
  const wh = h - 36;
  K.rr(ctx, wx, wy, ww, wh, 14);
  ctx.fillStyle = 'rgba(8,11,16,0.85)';
  ctx.fill();
  ctx.save();
  K.rr(ctx, wx, wy, ww, wh, 14);
  ctx.clip();
  // liquid
  const top = wy + wh * (1 - lv);
  const lg = ctx.createLinearGradient(0, top, 0, wy + wh);
  lg.addColorStop(0, K.rgba(acc, 0.55));
  lg.addColorStop(1, K.rgba(acc, 0.16));
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, top);
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const px = wx + (ww * i) / steps;
    const py = top + Math.sin(i * 0.7 + (o.t ?? 0) * 2.2) * 5 * (1 - Math.abs(i / steps - 0.5) * 0.8);
    ctx.lineTo(px, py);
  }
  ctx.lineTo(wx + ww, wy + wh);
  ctx.closePath();
  ctx.fill();
  // surface line
  ctx.strokeStyle = K.rgba(acc, 0.85);
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const px = wx + (ww * i) / steps;
    const py = top + Math.sin(i * 0.7 + (o.t ?? 0) * 2.2) * 5 * (1 - Math.abs(i / steps - 0.5) * 0.8);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // rising bubbles
  for (let i = 0; i < 5; i++) {
    const bx = wx + ww * (0.16 + 0.17 * i);
    const ph = ((o.t ?? 0) * 0.32 + i * 0.21) % 1;
    const by = wy + wh - ph * wh * lv;
    ctx.globalAlpha *= clamp(k) * (1 - ph) * 0.5;
    ctx.fillStyle = K.rgba(acc, 0.5);
    ctx.beginPath();
    ctx.arc(bx, by, 2.4 + (i % 3), 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
  // the reserve the player tries never to fall below
  const safeY = wy + wh * 0.62;
  ctx.setLineDash([5, 6]);
  ctx.strokeStyle = 'rgba(232,238,245,0.32)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(wx, safeY);
  ctx.lineTo(wx + ww, safeY);
  ctx.stroke();
  ctx.setLineDash([]);
  K.mono('AMAN', wx + 8, safeY - 8, 15, 'rgba(232,238,245,0.4)', { ls: 2 });
  // tick marks on the right edge
  ctx.strokeStyle = 'rgba(232,238,245,0.3)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i <= 8; i++) {
    const ty = wy + (wh * i) / 8;
    ctx.beginPath();
    ctx.moveTo(wx + ww + 6, ty);
    ctx.lineTo(wx + ww + (i % 2 === 0 ? 16 : 11), ty);
    ctx.stroke();
  }
  // level label
  // the marker of the level on the right edge
  const topY = wy + wh * (1 - lv);
  ctx.fillStyle = acc;
  ctx.beginPath();
  ctx.moveTo(wx + ww + 4, topY);
  ctx.lineTo(wx + ww + 19, topY - 8);
  ctx.lineTo(wx + ww + 19, topY + 8);
  ctx.closePath();
  ctx.fill();
  K.mono(`${Math.round(lv * 100)}%`, x - w / 2 + 30, y - h / 2 + 46, 26, acc, { ls: 2 });
  K.mono('BUFFER', x + w / 2 - 30, y - h / 2 + 46, 22, 'rgba(232,238,245,0.5)', { align: 'right', ls: 3 });
  ctx.restore();
}

/** Bandwidth over time: a drawn curve with an area fill and a dashed safety line. */
export function jitterGraph(K, x, y, w, h, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#8fa9c9';
  const n = o.n ?? 40;
  const phase = o.phase ?? 0;
  panel(K, x - w / 2, y - h / 2, w, h, k, { r: 20 });
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const px = x - w / 2 + 26;
  const py = y - h / 2 + 52;
  const pw = w - 52;
  const ph = h - 52 - 26;
  // grid
  ctx.strokeStyle = 'rgba(232,238,245,0.08)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 4; i++) {
    const gy = py + (ph * i) / 4;
    ctx.beginPath();
    ctx.moveTo(px, gy);
    ctx.lineTo(px + pw, gy);
    ctx.stroke();
  }
  // safety line (the level the player must stay above)
  const safe = py + ph * 0.62;
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = 'rgba(232,238,245,0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(px, safe);
  ctx.lineTo(px + pw, safe);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(232,238,245,0.035)';
  ctx.fillRect(px, py, pw, safe - py);
  K.mono('AMAN', px + 6, safe - 9, 17, 'rgba(232,238,245,0.42)', { ls: 2 });
  // the curve
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const wob = Math.sin(u * 9.1 + phase) * 0.16 + Math.sin(u * 21.3 + phase * 1.7) * 0.09;
    const v = 0.62 + wob + 0.1 * Math.sin(u * 3.1);
    pts.push([px + u * pw, py + ph * (1 - K.clamp(v, 0.06, 0.96))]);
  }
  const draw = K.clamp(k * 1.5);
  const last = Math.max(1, Math.round((n - 1) * draw));
  ctx.save();
  ctx.beginPath();
  ctx.rect(px - 2, py - 4, pw + 4, ph + 8);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], py + ph);
  for (let i = 0; i <= last; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.lineTo(pts[last][0], py + ph);
  ctx.closePath();
  const ag = ctx.createLinearGradient(0, py, 0, py + ph);
  ag.addColorStop(0, K.rgba(acc, 0.34));
  ag.addColorStop(1, K.rgba(acc, 0.02));
  ctx.fillStyle = ag;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= last; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = acc;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
  if (draw >= 1) {
    ctx.beginPath();
    ctx.arc(pts[n - 1][0], pts[n - 1][1], 9, 0, K.TAU);
    ctx.fillStyle = acc;
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  // the cursor of the measurement, at the newest sample
  if (draw >= 1) {
    ctx.strokeStyle = 'rgba(232,238,245,0.26)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(pts[n - 1][0], py);
    ctx.lineTo(pts[n - 1][0], py + ph);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  K.mono('MBPS', px + pw, py + ph + 22, 17, 'rgba(232,238,245,0.42)', { align: 'right', ls: 2 });
  ctx.restore();
}

/** Loading spinner: a track ring and a rotating arc. */
export function spinner(K, x, y, r, t, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#8fa9c9';
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(232,238,245,0.16)';
  ctx.lineWidth = r * 0.16;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.stroke();
  const a0 = (t * 2.4) % (K.TAU);
  ctx.strokeStyle = acc;
  ctx.beginPath();
  ctx.arc(x, y, r, a0, a0 + K.TAU * 0.62);
  ctx.stroke();
  ctx.globalAlpha *= 0.45;
  ctx.strokeStyle = acc;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.66, a0 + 0.9, a0 + 0.9 + K.TAU * 0.42);
  ctx.stroke();
  ctx.restore();
}

/** A rounded tile holding one pictogram. */
export function iconTile(K, x, y, r, name, color, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const e = E.outExpo(clamp(k));
  ctx.translate(x, y);
  ctx.scale(0.84 + 0.16 * e, 0.84 + 0.16 * e);
  K.rr(ctx, -r, -r, r * 2, r * 2, r * 0.34);
  ctx.fillStyle = o.fill || 'rgba(22,28,37,0.95)';
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = o.stroke || K.rgba(color, 0.55);
  ctx.stroke();
  K.ico(name, 0, 0, r * 1.15, color, r * 0.11, o.k ?? 1);
  // the lit top edge, so the tile reads as a physical object
  ctx.strokeStyle = 'rgba(232,238,245,0.22)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-r * 0.6, -r * 0.86);
  ctx.lineTo(r * 0.6, -r * 0.86);
  ctx.stroke();
  ctx.restore();
}

/** A dashed connector that draws itself, with an arrow head at the end. */
export function connector(K, x1, y1, x2, y2, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const e = E.outCubic(clamp(k));
  const ex = K.lerp(x1, x2, e);
  const ey = K.lerp(y1, y2, e);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.strokeStyle = o.color || 'rgba(232,238,245,0.4)';
  ctx.lineWidth = o.lw ?? 2.4;
  ctx.setLineDash(o.dash ?? [8, 8]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.setLineDash([]);
  if (e > 0.94) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const s = o.head ?? 14;
    ctx.fillStyle = o.color || 'rgba(232,238,245,0.5)';
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - Math.cos(a - 0.42) * s, y2 - Math.sin(a - 0.42) * s);
    ctx.lineTo(x2 - Math.cos(a + 0.42) * s, y2 - Math.sin(a + 0.42) * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
