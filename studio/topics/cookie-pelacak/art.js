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


// ============ topic heroes (cookie-pelacak) ============

/** A detailed browser window: traffic lights, a tab, a URL pill with lock, and a mock
 *  result area. o: { acc, tab, url, query, t } */
export function browserWin(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#5b9cf5');
  const h = w * 0.68;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  const sc = 0.95 + 0.05 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, h / 2 + 22, w * 0.55, 26, 0.55);
  // body
  K.rr(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.fillStyle = '#171b22';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.16)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.save();
  K.rr(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.clip();
  // chrome bar
  const chH = w * 0.115;
  ctx.fillStyle = '#20252e';
  ctx.fillRect(-w / 2, -h / 2, w, chH);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(-w / 2, -h / 2, w, 2);
  const dotY = -h / 2 + chH * 0.5;
  const dots = ['rgba(196,110,98,0.85)', 'rgba(196,164,98,0.85)', 'rgba(122,164,118,0.85)'];
  dots.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(-w / 2 + 26 + i * 26, dotY, 7.5, 0, TAU);
    ctx.fill();
  });
  // tab
  const tabW = w * 0.42;
  K.rr(ctx, -w / 2 + 108, -h / 2 + 7, tabW, chH - 4, 10);
  ctx.fillStyle = '#171b22';
  ctx.fill();
  ctx.fillStyle = `rgba(${BONE},0.85)`;
  ctx.font = K.fontOf(700, Math.max(15, w * 0.042), K.SANS);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.tab || 'toko-sepatu.id', -w / 2 + 124, dotY + 1, tabW - 30);
  // URL pill
  const urlY = -h / 2 + chH + w * 0.055;
  const urlH = w * 0.088;
  K.rr(ctx, -w / 2 + 22, urlY - urlH / 2, w - 44, urlH, urlH / 2);
  ctx.fillStyle = '#10131a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // lock
  const lx = -w / 2 + 46, ly = urlY;
  ctx.strokeStyle = acc;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(lx, ly - 3, 6, Math.PI, 0);
  ctx.stroke();
  K.rr(ctx, lx - 8, ly - 3, 16, 13, 3);
  ctx.fillStyle = acc;
  ctx.fill();
  ctx.fillStyle = `rgba(${BONE},0.9)`;
  ctx.font = K.fontOf(600, Math.max(14, w * 0.038), K.MONO);
  ctx.textBaseline = 'middle';
  ctx.fillText(o.url || 'toko-sepatu.id/cari?q=sepatu', -w / 2 + 66, urlY + 1);
  // content: mock results
  const cY = urlY + urlH / 2 + w * 0.05;
  const cH = h / 2 - cY;
  ctx.fillStyle = `rgba(${BONE},0.05)`;
  ctx.fillRect(-w / 2 + 2, cY, w - 4, cH);
  // search query row
  K.rr(ctx, -w / 2 + 26, cY + 16, w - 52, w * 0.09, w * 0.045);
  ctx.fillStyle = '#0d1015';
  ctx.fill();
  ctx.strokeStyle = acc;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = `rgba(${BONE},0.92)`;
  ctx.font = K.fontOf(700, Math.max(16, w * 0.045), K.SANS);
  ctx.textAlign = 'left';
  ctx.fillText(o.query || 'sepatu lari', -w / 2 + 48, cY + 16 + w * 0.045 + 1);
  // magnifier
  const gx = w / 2 - 52, gy = cY + 16 + w * 0.045;
  ctx.strokeStyle = acc;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(gx, gy - 2, 8, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(gx + 6, gy + 4);
  ctx.lineTo(gx + 12, gy + 10);
  ctx.stroke();
  // result bars
  for (let i = 0; i < 3; i++) {
    const ry = cY + w * 0.16 + i * w * 0.115;
    const bw = [0.72, 0.58, 0.66][i] * (w - 70);
    K.rr(ctx, -w / 2 + 26, ry, bw, w * 0.045, 6);
    ctx.fillStyle = i === 0 ? `rgba(${BONE},0.34)` : `rgba(${BONE},0.18)`;
    ctx.fill();
    if (i === 0) {
      K.rr(ctx, -w / 2 + 30 + bw + 12, ry, w * 0.1, w * 0.045, 6);
      ctx.fillStyle = acc;
      ctx.fill();
    }
    K.rr(ctx, -w / 2 + 26, ry + w * 0.06, bw * 0.5, 7, 4);
    ctx.fillStyle = `rgba(${BONE},0.12)`;
    ctx.fill();
  }
  ctx.restore();
  // bevel
  K.rr(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

/** A print-style ad card: accent IKLAN ribbon, product block, headline, CTA.
 *  o: { acc, rot, head, cta } */
export function adCard(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#5b9cf5');
  const h = w * 0.78;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 30);
  ctx.rotate((o.rot || 0) * E.outBack(kk));
  const sc = 0.94 + 0.06 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, h / 2 + 18, w * 0.5, 20, 0.5);
  // card
  K.rr(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fillStyle = '#22272f';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  K.rr(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.clip();
  // ribbon
  const rH = h * 0.17;
  ctx.fillStyle = acc;
  ctx.fillRect(-w / 2, -h / 2, w, rH);
  ctx.fillStyle = 'rgba(10,12,16,0.9)';
  ctx.font = K.fontOf(800, rH * 0.58, K.SANS);
  ctx.letterSpacing = '3px';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('IKLAN', -w / 2 + 16, -h / 2 + rH / 2 + 1);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = 'rgba(10,12,16,0.65)';
  ctx.font = K.fontOf(700, rH * 0.42, K.SANS);
  ctx.textAlign = 'right';
  ctx.fillText('disponsori', w / 2 - 14, -h / 2 + rH / 2 + 1);
  // product block: matte stripes + product slab
  const pY = -h / 2 + rH + 10;
  const pH = h * 0.42;
  ctx.fillStyle = '#171b22';
  ctx.fillRect(-w / 2 + 10, pY, w - 20, pH);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-w / 2 + 10, pY, w - 20, pH);
  ctx.clip();
  ctx.strokeStyle = 'rgba(236,234,227,0.08)';
  ctx.lineWidth = 10;
  for (let i = -4; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + i * 34, pY + pH);
    ctx.lineTo(-w / 2 + i * 34 + pH, pY);
    ctx.stroke();
  }
  const bw = w * 0.44, bh = pH * 0.44;
  K.rr(ctx, -bw / 2, pY + pH / 2 - bh / 2 + 6, bw, bh, 8);
  ctx.fillStyle = acc;
  ctx.fill();
  ctx.fillStyle = 'rgba(10,12,16,0.85)';
  ctx.fillRect(-bw / 2, pY + pH / 2 - bh / 2 + 6 + bh * 0.42, bw, bh * 0.16);
  ctx.restore();
  // headline, then a bottom row: CTA left, short sub right (never overlapping)
  ctx.fillStyle = `rgba(${BONE},0.95)`;
  ctx.font = K.fontOf(800, w * 0.075, K.SANS);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(o.head || 'SEPATU LARI PRO', -w / 2 + 16, pY + pH + w * 0.11);
  const cW = w * 0.36, cH2 = h * 0.14;
  const cY2 = -h / 2 + h - cH2 / 2 - 12;
  K.rr(ctx, -w / 2 + 16, cY2 - cH2 / 2, cW, cH2, cH2 / 2);
  ctx.fillStyle = acc;
  ctx.fill();
  ctx.fillStyle = 'rgba(10,12,16,0.92)';
  ctx.font = K.fontOf(800, cH2 * 0.5, K.SANS);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.cta || 'Lihat', -w / 2 + 16 + cW / 2, cY2 + 1);
  ctx.fillStyle = `rgba(${BONE},0.5)`;
  ctx.font = K.fontOf(600, w * 0.048, K.SANS);
  ctx.textAlign = 'right';
  ctx.fillText('stok terbatas', w / 2 - 16, cY2 + 1);
  ctx.restore();
  ctx.restore();
}

/** The hero cookie: warm matte bake, chips, crumbs, slow idle turn. o: { t } */
export function cookieCard(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const kk = clamp(k);
  const r = s / 2;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  const sc = 0.9 + 0.1 * E.outBack(kk);
  ctx.scale(sc, sc);
  ctx.rotate(0.05 * Math.sin((o.t || 0) * 0.5));
  shadow(K, 0, r * 0.9, r * 0.95, 24, 0.55);
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.15, 0, 0, r);
  g.addColorStop(0, '#d9a45f');
  g.addColorStop(0.7, '#c98f4e');
  g.addColorStop(1, '#a9743c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,22,0.55)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,244,224,0.28)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, r - 6, Math.PI * 1.05, Math.PI * 1.6);
  ctx.stroke();
  const chips = [[-0.34, -0.3, 0.13], [0.28, -0.4, 0.1], [0.4, 0.2, 0.14], [-0.1, 0.42, 0.11],
                 [-0.48, 0.12, 0.09], [0.06, -0.06, 0.12], [-0.2, -0.55, 0.08], [0.16, 0.5, 0.08]];
  for (const [cx, cy, cr] of chips) {
    ctx.fillStyle = '#5d3f24';
    ctx.beginPath();
    ctx.arc(cx * r, cy * r, cr * r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,236,210,0.16)';
    ctx.beginPath();
    ctx.arc(cx * r - cr * r * 0.3, cy * r - cr * r * 0.3, cr * r * 0.35, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(120,80,44,0.5)';
  for (const [cx, cy, cr] of [[0.44, -0.1, 0.05], [-0.05, -0.4, 0.045], [-0.36, 0.4, 0.05], [0.2, 0.18, 0.04]]) {
    ctx.beginPath();
    ctx.arc(cx * r, cy * r, cr * r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.globalAlpha *= kk * 0.9;
  ctx.translate(x, y);
  ctx.fillStyle = '#c98f4e';
  const crumbs = [[-0.72, 0.78, 9], [0.7, -0.72, 7], [0.82, 0.5, 8], [-0.8, -0.4, 6]];
  for (const [cx, cy, cr] of crumbs) {
    ctx.beginPath();
    ctx.arc(cx * r, cy * r, cr, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,22,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

/** A perforated cookie "ticket": header, punch hole, label/value rows that deal in
 *  one by one (o.shown = float row count). o: { acc, rows, shown } */
export function ticketStub(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#e0a458');
  const rows = o.rows || [['nama', 'sess_8f3a'], ['nilai', 'a8f3…c21'],
                          ['domain', 'toko-sepatu.id'], ['kedaluwarsa', '30 hari']];
  const h = w * 0.6;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x + (1 - E.outExpo(kk)) * 34, y);
  const sc = 0.95 + 0.05 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, h / 2 + 18, w * 0.5, 20, 0.5);
  K.rr(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.fillStyle = '#1e232b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.2)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.save();
  K.rr(ctx, -w / 2, -h / 2, w, h, 16);
  ctx.clip();
  ctx.fillStyle = acc;
  ctx.fillRect(-w / 2, -h / 2, w * 0.055, h);
  ctx.strokeStyle = 'rgba(236,234,227,0.25)';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 9]);
  ctx.beginPath();
  ctx.moveTo(-w / 2 + w * 0.3, -h / 2 + 8);
  ctx.lineTo(-w / 2 + w * 0.3, h / 2 - 8);
  ctx.stroke();
  ctx.setLineDash([]);
  const hx0 = -w / 2 + w * 0.36;
  ctx.fillStyle = `rgba(${BONE},0.95)`;
  ctx.font = K.fontOf(800, w * 0.075, K.SANS);
  ctx.letterSpacing = '3px';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('COOKIE', hx0, -h / 2 + h * 0.2);
  ctx.letterSpacing = '0px';
  ctx.beginPath();
  ctx.arc(-w / 2 + w * 0.16, -h / 2 + h * 0.17, w * 0.05, 0, TAU);
  ctx.fillStyle = '#10131a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.3)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = `rgba(${BONE},0.45)`;
  ctx.font = K.fontOf(700, w * 0.04, K.SANS);
  ctx.fillText('tiket masuk', hx0, -h / 2 + h * 0.33);
  const rowTop = -h / 2 + h * 0.42;
  const rowH = (h * 0.52) / rows.length;
  const shown = o.shown ?? rows.length;
  rows.forEach((r, i) => {
    const a = clamp(shown - i);
    if (a <= 0.001) return;
    const ry = rowTop + rowH * i;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate((1 - E.outExpo(a)) * -22, 0);
    ctx.fillStyle = `rgba(${BONE},0.5)`;
    ctx.font = K.fontOf(700, w * 0.042, K.SANS);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(r[0], hx0, ry + rowH * 0.42);
    ctx.fillStyle = i === 2 ? acc : `rgba(${BONE},0.95)`;
    ctx.font = K.fontOf(700, w * 0.045, K.MONO);
    ctx.textAlign = 'right';
    ctx.fillText(r[1], w / 2 - 18, ry + rowH * 0.42);
    if (i < rows.length - 1) {
      ctx.strokeStyle = 'rgba(236,234,227,0.1)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hx0, ry + rowH);
      ctx.lineTo(w / 2 - 18, ry + rowH);
      ctx.stroke();
    }
    ctx.restore();
  });
  ctx.restore();
  ctx.restore();
}

/** A small site card: favicon tile with a letter, domain line, status dot.
 *  o: { acc, letter, domain, t } */
export function siteNode(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#43b07a');
  const h = w * 0.44;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x + (1 - E.outExpo(kk)) * -28, y + (1 - E.outExpo(kk)) * 14);
  const sc = 0.94 + 0.06 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, h / 2 + 14, w * 0.5, 16, 0.45);
  K.rr(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.fillStyle = '#1c212a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const fS = h * 0.62;
  K.rr(ctx, -w / 2 + h * 0.2, -fS / 2, fS, fS, 9);
  ctx.fillStyle = acc;
  ctx.fill();
  ctx.fillStyle = 'rgba(10,12,16,0.9)';
  ctx.font = K.fontOf(800, fS * 0.62, K.SANS);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.letter || 'A', -w / 2 + h * 0.2 + fS / 2, 1);
  ctx.fillStyle = `rgba(${BONE},0.92)`;
  ctx.font = K.fontOf(700, w * 0.068, K.SANS);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(o.domain || 'situs-a.id', -w / 2 + h * 0.2 + fS + 14, -h * 0.12);
  ctx.fillStyle = `rgba(${BONE},0.45)`;
  ctx.font = K.fontOf(600, w * 0.05, K.SANS);
  ctx.fillText('cookie ditaruh', -w / 2 + h * 0.2 + fS + 14, h * 0.2);
  ctx.fillStyle = acc;
  ctx.beginPath();
  ctx.arc(w / 2 - h * 0.34, -h * 0.24, h * 0.1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** The ad-network hub: octagon plate, port dots, mini node-graph glyph, soft ring.
 *  o: { acc, t } */
export function hubNode(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#43b07a');
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 24);
  const sc = 0.92 + 0.08 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, s * 0.4, s * 0.5, 24, 0.55);
  const pulse = 0.1 + 0.05 * Math.sin((o.t || 0) * 1.4);
  ctx.strokeStyle = `rgba(${BONE},${pulse.toFixed(3)})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.56, 0, TAU);
  ctx.stroke();
  const R = s * 0.48;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16;
    const px = Math.cos(a) * R, py = Math.sin(a) * R;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#1c212a';
  ctx.fill();
  ctx.strokeStyle = acc;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const pts = [[-s * 0.13, -s * 0.1], [s * 0.13, -s * 0.12], [0, s * 0.1]];
  ctx.strokeStyle = `rgba(${BONE},0.6)`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]); ctx.closePath();
  ctx.stroke();
  pts.forEach((p, i) => {
    ctx.fillStyle = i === 2 ? acc : `rgba(${BONE},0.85)`;
    ctx.beginPath();
    ctx.arc(p[0], p[1], s * 0.05, 0, TAU);
    ctx.fill();
  });
  ctx.fillStyle = `rgba(${BONE},0.95)`;
  ctx.font = K.fontOf(800, s * 0.088, K.SANS);
  ctx.letterSpacing = '2px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('JARINGAN', 0, s * 0.3);
  ctx.fillStyle = acc;
  ctx.fillText('IKLAN', 0, s * 0.3 + s * 0.11);
  ctx.letterSpacing = '0px';
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(-R * 0.96, -s * 0.14 + i * s * 0.14, s * 0.035, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** A profile dossier: avatar, id line, label/value rows with mini bars that fill in
 *  as o.shown grows (float row count). o: { acc, rows: [[label, value, frac]], shown } */
export function profileCard(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#d97757');
  const rows = o.rows || [['Minat', 'Sepatu & olahraga', 0.92],
                          ['Lokasi', 'Jakarta', 0.7],
                          ['Usia', '25–34', 0.6],
                          ['Belanja', '4x / bulan', 0.75]];
  const h = w * 0.8;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  const sc = 0.95 + 0.05 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, h / 2 + 20, w * 0.52, 22, 0.5);
  K.rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = '#1e232b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.2)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.save();
  K.rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.clip();
  ctx.fillStyle = '#242a34';
  ctx.fillRect(-w / 2, -h / 2, w, h * 0.3);
  ctx.fillStyle = acc;
  ctx.fillRect(-w / 2, -h / 2, w, 5);
  const aR = h * 0.1;
  const avX = -w / 2 + h * 0.17, avY = -h / 2 + h * 0.15;
  ctx.beginPath(); ctx.arc(avX, avY, aR, 0, TAU);
  ctx.fillStyle = 'rgba(236,234,227,0.22)';
  ctx.fill();
  ctx.beginPath(); ctx.arc(avX, avY - aR * 0.25, aR * 0.4, 0, TAU);
  ctx.fillStyle = `rgba(${BONE},0.75)`;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(avX, avY + aR * 0.7, aR * 0.62, Math.PI, 0);
  ctx.fillStyle = `rgba(${BONE},0.75)`;
  ctx.fill();
  ctx.fillStyle = `rgba(${BONE},0.95)`;
  ctx.font = K.fontOf(800, w * 0.07, K.SANS);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PROFIL #4812', avX + aR + 16, avY - aR * 0.2);
  ctx.fillStyle = `rgba(${BONE},0.5)`;
  ctx.font = K.fontOf(600, w * 0.045, K.SANS);
  ctx.fillText('dibangun dari jejakmu', avX + aR + 16, avY + aR * 0.5);
  const rowTop = -h / 2 + h * 0.34;
  const rowH = (h * 0.62) / rows.length;
  const shown = o.shown ?? rows.length;
  rows.forEach((r, i) => {
    const a = clamp(shown - i);
    if (a <= 0.001) return;
    const ry = rowTop + rowH * i;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate((1 - E.outExpo(a)) * -24, 0);
    ctx.fillStyle = `rgba(${BONE},0.5)`;
    ctx.font = K.fontOf(700, w * 0.045, K.SANS);
    ctx.letterSpacing = '1.5px';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(r[0]).toUpperCase(), -w / 2 + 24, ry + rowH * 0.32);
    ctx.letterSpacing = '0px';
    ctx.fillStyle = `rgba(${BONE},0.95)`;
    ctx.font = K.fontOf(700, w * 0.055, K.SANS);
    ctx.fillText(r[1], -w / 2 + 24, ry + rowH * 0.66);
    const bX = w * 0.16, bW = w * 0.28;
    K.rr(ctx, bX, ry + rowH * 0.56, bW, 8, 4);
    ctx.fillStyle = 'rgba(236,234,227,0.12)';
    ctx.fill();
    K.rr(ctx, bX, ry + rowH * 0.56, bW * clamp(r[2] ?? 0.7), 8, 4);
    ctx.fillStyle = acc;
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
  ctx.restore();
}

/** The ad auction: header with live dot, three bid bars racing, winner chip.
 *  o: { acc, bids: [0..1 ×3], labels, values, winner, winA, t } */
export function auctionBoard(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#d97757');
  const bids = o.bids || [0, 0, 0];
  const labels = o.labels || ['Bidor A', 'Bidor B', 'Bidor C'];
  const values = o.values || ['Rp 4.200', 'Rp 2.700', 'Rp 1.900'];
  const h = w * 0.58;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  const sc = 0.95 + 0.05 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, h / 2 + 20, w * 0.52, 22, 0.5);
  K.rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = '#1e232b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.2)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.save();
  K.rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.clip();
  ctx.fillStyle = `rgba(${BONE},0.95)`;
  ctx.font = K.fontOf(800, w * 0.062, K.SANS);
  ctx.letterSpacing = '2px';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('LELANG IKLAN', -w / 2 + 22, -h / 2 + h * 0.13);
  ctx.letterSpacing = '0px';
  const live = 0.55 + 0.45 * Math.sin((o.t || 0) * 5);
  ctx.fillStyle = acc;
  ctx.globalAlpha *= (0.4 + 0.6 * live);
  ctx.beginPath();
  ctx.arc(w / 2 - 26, -h / 2 + h * 0.13, 7, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = kk;
  ctx.strokeStyle = 'rgba(236,234,227,0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 20, -h / 2 + h * 0.24);
  ctx.lineTo(w / 2 - 20, -h / 2 + h * 0.24);
  ctx.stroke();
  const barTop = -h / 2 + h * 0.32;
  const barH = h * 0.15;
  const gapY = h * 0.045;
  const trackX = -w / 2 + 96;
  const trackW = w - 96 - 100;
  for (let i = 0; i < 3; i++) {
    const by = barTop + i * (barH + gapY);
    const isWin = o.winner === i;
    ctx.fillStyle = `rgba(${BONE},${isWin ? 0.95 : 0.55})`;
    ctx.font = K.fontOf(700, w * 0.045, K.SANS);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(labels[i], -w / 2 + 20, by + barH / 2);
    K.rr(ctx, trackX, by, trackW, barH, barH / 2);
    ctx.fillStyle = 'rgba(236,234,227,0.1)';
    ctx.fill();
    const bw = trackW * clamp(bids[i]);
    if (bw > 4) {
      K.rr(ctx, trackX, by, Math.max(bw, barH), barH, barH / 2);
      ctx.fillStyle = isWin ? acc : `rgba(${BONE},0.4)`;
      ctx.fill();
    }
    ctx.fillStyle = isWin ? `rgba(${BONE},0.95)` : `rgba(${BONE},0.6)`;
    ctx.font = K.fontOf(700, w * 0.042, K.MONO);
    ctx.textAlign = 'right';
    ctx.fillText(values[i], w / 2 - 20, by + barH / 2);
    if (isWin && (o.winA ?? 0) > 0.001) {
      ctx.save();
      ctx.globalAlpha *= clamp(o.winA);
      const cw = w * 0.2, ch2 = barH * 0.9;
      const cx = trackX + trackW * clamp(bids[i]) + 8;
      K.rr(ctx, Math.min(cx, w / 2 - cw - 12), by + (barH - ch2) / 2, cw, ch2, ch2 / 2);
      ctx.fillStyle = acc;
      ctx.fill();
      ctx.fillStyle = 'rgba(10,12,16,0.92)';
      ctx.font = K.fontOf(800, ch2 * 0.6, K.SANS);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MENANG', Math.min(cx, w / 2 - cw - 12) + cw / 2, by + barH / 2 + 1);
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.restore();
}

/** The consent modal: icon, title, body line, three buttons that stagger in. o: { acc } */
export function consentBanner(K, x, y, w, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#8f7fd6');
  const h = w * 0.3;
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 40);
  shadow(K, 0, h / 2 + 20, w * 0.5, 24, 0.55);
  K.rr(ctx, -w / 2, -h / 2, w, h, 18);
  ctx.fillStyle = '#1e232b';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.22)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const cR = h * 0.16;
  const cX = -w / 2 + 30 + cR, cY = -h / 2 + 26 + cR;
  ctx.beginPath(); ctx.arc(cX, cY, cR, 0, TAU);
  ctx.fillStyle = '#c98f4e';
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,22,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5d3f24';
  for (const [dx, dy] of [[-0.3, -0.2], [0.3, 0.1], [0, 0.4]]) {
    ctx.beginPath();
    ctx.arc(cX + dx * cR, cY + dy * cR, cR * 0.16, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = `rgba(${BONE},0.97)`;
  ctx.font = K.fontOf(800, w * 0.052, K.SANS);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('SITUS INI MEMAKAI COOKIE', cX + cR + 16, cY - 2);
  ctx.fillStyle = `rgba(${BONE},0.55)`;
  ctx.font = K.fontOf(600, w * 0.032, K.SANS);
  ctx.fillText('Kami dan mitra menyimpan data di perangkatmu',
    cX + cR + 16, cY + cR * 1.15);
  const btnY = h / 2 - h * 0.26;
  const btnH = h * 0.3;
  const mk = (label, bx, bw, fill, txt, i) => {
    const a = clamp(kk * 2.4 - i * 0.4);
    if (a <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= a;
    const dx = (1 - E.outExpo(a)) * 18;
    K.rr(ctx, bx + dx, btnY - btnH / 2, bw, btnH, btnH / 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    else {
      ctx.fillStyle = 'rgba(236,234,227,0.07)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(236,234,227,0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = txt;
    ctx.font = K.fontOf(800, btnH * 0.42, K.SANS);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + dx + bw / 2, btnY + 1);
    ctx.restore();
  };
  const bW1 = w * 0.2, bW2 = w * 0.17, bW3 = w * 0.15;
  const totalW = bW1 + 14 + bW2 + 14 + bW3;
  let bx = w / 2 - 24 - totalW;
  mk('Terima', bx, bW1, acc, 'rgba(10,12,16,0.95)', 0);
  bx += bW1 + 14;
  mk('Tolak', bx, bW2, null, `rgba(${BONE},0.9)`, 1);
  bx += bW2 + 14;
  mk('Atur', bx, bW3, null, `rgba(${BONE},0.65)`, 2);
  ctx.restore();
}

/** A glass cookie jar with a removable stack: o.cookies (float 0..N). */
export function cookieJar(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const kk = clamp(k);
  const w = s, h = s * 1.24;
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y + (1 - E.outExpo(kk)) * 26);
  const sc = 0.92 + 0.08 * E.outBack(kk);
  ctx.scale(sc, sc);
  shadow(K, 0, h * 0.44, w * 0.5, 22, 0.5);
  const bodyTop = -h / 2 + h * 0.24;
  const bodyH = h * 0.7;
  K.rr(ctx, -w * 0.4, bodyTop, w * 0.8, bodyH, 26);
  ctx.fillStyle = 'rgba(236,234,227,0.07)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.3)';
  ctx.lineWidth = 3;
  ctx.stroke();
  K.rr(ctx, -w * 0.3, bodyTop + 14, w * 0.07, bodyH - 40, 8);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  const n = 5;
  const left = clamp(o.cookies ?? n);
  const slotH = (bodyH - 34) / n;
  for (let i = 0; i < n; i++) {
    const level = left - i;
    if (level <= 0.001) continue;
    const a = clamp(level);
    const cy = bodyTop + bodyH - 16 - slotH * (i + 0.5);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.translate(0, (1 - a) * 10);
    const cr = slotH * 0.42;
    ctx.beginPath(); ctx.arc(0, cy, cr, 0, TAU);
    ctx.fillStyle = '#c98f4e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,22,0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#5d3f24';
    for (const [dx, dy] of [[-0.3, -0.25], [0.28, 0.05], [0, 0.38]]) {
      ctx.beginPath();
      ctx.arc(dx * cr, cy + dy * cr, cr * 0.17, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  const lidY = -h / 2 + h * 0.1;
  K.rr(ctx, -w * 0.46, lidY, w * 0.92, h * 0.13, 12);
  ctx.fillStyle = '#3a4150';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.35)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  K.rr(ctx, -w * 0.1, lidY - h * 0.07, w * 0.2, h * 0.08, 8);
  ctx.fillStyle = '#454d5e';
  ctx.fill();
  ctx.stroke();
  K.rr(ctx, -w * 0.24, bodyTop + bodyH * 0.36, w * 0.48, h * 0.14, 8);
  ctx.fillStyle = 'rgba(16,19,26,0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = `rgba(${BONE},0.9)`;
  ctx.font = K.fontOf(800, h * 0.055, K.SANS);
  ctx.letterSpacing = '2px';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('COOKIE', 0, bodyTop + bodyH * 0.36 + h * 0.07 + 1);
  ctx.letterSpacing = '0px';
  ctx.restore();
}

/** A fingerprint: staggered ridge arcs drawing in with k; accent core. o: { acc } */
export function fingerPrint(K, x, y, s, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E, TAU } = K;
  const acc = hx(o.acc || '#8f7fd6');
  const kk = clamp(k);
  ctx.save();
  ctx.globalAlpha *= kk;
  ctx.translate(x, y);
  const R = s / 2;
  shadow(K, 0, R * 0.7, R * 0.8, 20, 0.4);
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.04, 0, TAU);
  ctx.fillStyle = 'rgba(16,19,26,0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(236,234,227,0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();
  const rings = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < rings; i++) {
    const a = clamp(kk * 1.7 - i * 0.13);
    if (a <= 0.001) continue;
    const r = R * (0.16 + 0.115 * i);
    const a0 = Math.PI * (0.62 + (i % 2) * 0.08);
    const a1 = Math.PI * (2.38 - (i % 2) * 0.06);
    const span = (a1 - a0) * E.outExpo(a);
    ctx.save();
    ctx.globalAlpha *= a * (i < 2 ? 0.95 : 0.72);
    ctx.strokeStyle = i < 2 ? acc : `rgba(${BONE},0.9)`;
    ctx.lineWidth = i < 2 ? R * 0.075 : R * 0.055;
    ctx.setLineDash([r * 1.35, r * 0.4]);
    ctx.lineDashOffset = i * 13;
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a0 + span);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  const ca = clamp(kk * 2 - 0.6);
  ctx.globalAlpha *= ca;
  ctx.fillStyle = acc;
  ctx.beginPath();
  ctx.arc(0, R * 0.06, R * 0.07, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** A crumb trail: crumbs reveal left→right with k; o.gone (0..1) sweeps them away
 *  from the left behind an accent sweep line. o: { acc, t } */
export function trailCrumbs(K, x0, x1, y, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, TAU } = K;
  const acc = hx(o.acc || '#4da6b0');
  const kk = clamp(k);
  const gone = clamp(o.gone ?? 0);
  const n = 14;
  ctx.save();
  ctx.globalAlpha *= kk;
  if (kk > gone + 0.01) {
    const rx0 = x0 + (x1 - x0) * gone;
    const rx1 = x0 + (x1 - x0) * kk;
    ctx.strokeStyle = 'rgba(236,234,227,0.28)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 12]);
    ctx.lineDashOffset = -(o.t || 0) * 40;
    ctx.beginPath();
    ctx.moveTo(rx0, y);
    ctx.lineTo(rx1, y);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n;
    if (f > kk || f < gone) continue;
    const px = x0 + (x1 - x0) * f;
    const py = y + 14 * Math.sin(i * 2.1);
    const wob = f < gone + 0.06 ? (gone - f) / 0.06 : 0;
    const r = 7 + wob * 5;
    ctx.save();
    ctx.translate(px, py - wob * 16);
    ctx.rotate(i * 0.8);
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,22,0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#5d3f24';
    ctx.beginPath();
    ctx.arc(r * 0.25, -r * 0.2, r * 0.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  if (gone > 0.001 && gone < 0.999) {
    const sx = x0 + (x1 - x0) * gone;
    ctx.strokeStyle = `rgba(${acc},0.75)`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, y - 42);
    ctx.lineTo(sx, y + 42);
    ctx.stroke();
    ctx.strokeStyle = `rgba(${acc},0.25)`;
    ctx.lineWidth = 12;
    ctx.stroke();
  }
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
