// 2D effects drawn over the 3D stage (smoke, flames, gas bubbles, heat, sparks, glows) and the small
// screen interfaces the phone shows. Everything is deterministic in t.
import { TAU, clamp, lerp, prog, E, rr } from '../../web/engine/gfx.js';

const seeded = (sd) => () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);

/** Soft glow disc. */
export function glowDot(ctx, x, y, r, rgb, a = 0.6) {
  if (a <= 0 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.45, `rgba(${rgb},${a * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Rising smoke column. o: n, life, rise, spread, r, col, a, t0, seed, drift. */
export function smoke(ctx, t, x, y, o = {}) {
  const t0 = o.t0 ?? -99;
  if (t < t0) return;
  const n = o.n ?? 9;
  const life = o.life ?? 2.6;
  const R = seeded(o.seed ?? 77);
  const a0 = (o.a ?? 0.5) * prog(t, t0, t0 + 0.6);
  const col = o.col ?? '62,66,74';
  ctx.save();
  for (let i = 0; i < n; i++) {
    const ph = R();
    const sp = 0.7 + R() * 0.6;
    const dx = (R() - 0.5) * 2;
    const sz = 0.7 + R() * 0.7;
    let age = ((t - t0) / life) * sp + ph;
    age -= Math.floor(age);
    const px = x + dx * (o.spread ?? 60) * (0.25 + age) + (o.drift ?? 0) * age + Math.sin(age * 5 + ph * 9) * 16 * age;
    const py = y - (o.rise ?? 260) * age;
    const r = (o.r ?? 30) * sz * (0.45 + 1.7 * age);
    const al = a0 * Math.min(1, age * 7) * (1 - age);
    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(${col},${al})`);
    g.addColorStop(0.6, `rgba(${col},${al * 0.5})`);
    g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** One flickering flame with its base at (x, y); s = size, k = 0..1. */
export function flame(ctx, t, x, y, s, k = 1, seed = 1) {
  if (k <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  [
    ['#c9251a', 1],
    ['#ff7a1a', 0.74],
    ['#ffd400', 0.46],
  ].forEach(([col, sc], j) => {
    const h = 160 * sc * k * (0.84 + 0.14 * Math.sin(t * 11 + j * 1.7 + seed) + 0.07 * Math.sin(t * 23 + j * 0.9 + seed * 2));
    const w = 60 * sc * (0.9 + 0.1 * Math.sin(t * 9 + j * 2.1 + seed));
    const sway = 16 * Math.sin(t * 6.5 + j * 1.3 + seed) * sc;
    ctx.beginPath();
    ctx.moveTo(-w, 0);
    ctx.bezierCurveTo(-w * 1.3, -h * 0.42, -w * 0.35 + sway * 0.5, -h * 0.62, sway, -h);
    ctx.bezierCurveTo(w * 0.35 + sway * 0.5, -h * 0.62, w * 1.3, -h * 0.42, w, 0);
    ctx.bezierCurveTo(w * 0.6, w * 0.42, -w * 0.6, w * 0.42, -w, 0);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
  });
  ctx.restore();
}

/** A small fire: several flames along a base of width w centred on (x, y). */
export function fire(ctx, t, x, y, w, s, k = 1, n = 5, seed = 3) {
  if (k <= 0) return;
  glowDot(ctx, x, y - 60 * s, w * 0.9, '255,120,30', 0.5 * k);
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1) - 0.5;
    const edge = 1 - Math.abs(u) * 1.1;
    flame(ctx, t, x + u * w, y + Math.abs(u) * 10 * s, s * (0.55 + 0.5 * edge) * (i % 2 ? 0.86 : 1), k * (0.6 + 0.4 * edge), seed + i * 1.9);
  }
}

/** Gas bubbles at fixed points. pts = [[x, y, r, phase], ...]; k = 0..1; o.speed, o.a, o.col. */
export function bubbles(ctx, t, pts, k = 1, o = {}) {
  if (k <= 0) return;
  const sp = o.speed ?? 0.8;
  const col = o.col ?? '255,255,255';
  ctx.save();
  for (const [x, y, r, ph] of pts) {
    const p = (t * sp + ph) % 1;
    const sc = (0.3 + 0.7 * E.outCubic(p)) * k;
    const al = Math.min(1, p * 6) * (1 - p) * (o.a ?? 0.95) * k;
    if (al <= 0.01) continue;
    const rr2 = r * sc;
    ctx.beginPath();
    ctx.arc(x, y - (o.rise ?? 0) * p, rr2, 0, TAU);
    ctx.fillStyle = `rgba(${col},${al * 0.35})`;
    ctx.fill();
    ctx.lineWidth = Math.max(2, rr2 * 0.16);
    ctx.strokeStyle = `rgba(${col},${al})`;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - rr2 * 0.32, y - (o.rise ?? 0) * p - rr2 * 0.34, rr2 * 0.2, 0, TAU);
    ctx.fillStyle = `rgba(255,255,255,${al})`;
    ctx.fill();
  }
  ctx.restore();
}

/** Wavy heat lines rising from a band of width w. */
export function heat(ctx, t, x, y, w, h, k = 1, col = '#ff5a1f', n = 5) {
  if (k <= 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1) - 0.5;
    const bx = x + u * w;
    const ph = (t * 0.55 + i * 0.37) % 1;
    ctx.beginPath();
    for (let j = 0; j <= 24; j++) {
      const v = j / 24;
      const yy = y - h * v;
      const xx = bx + Math.sin(v * 7 + t * 3.2 + i * 1.9) * 13 * (0.3 + v);
      if (j === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.lineWidth = 7;
    ctx.strokeStyle = col;
    ctx.globalAlpha = 0.5 * k * (0.45 + 0.55 * Math.sin(Math.PI * ph));
    ctx.stroke();
  }
  ctx.restore();
}

/** Starburst of short lines. */
export function spark(ctx, x, y, r, k, col = '#ffd400', n = 10, lw = 7) {
  if (k <= 0 || k >= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = col;
  ctx.lineWidth = lw * (1 - k) + 1.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.3;
    const r0 = r * (0.25 + 0.75 * E.outCubic(k));
    const r1 = r * (0.55 + 0.9 * E.outCubic(k));
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

/** Crack lines radiating from an impact point. */
export function cracks(ctx, x, y, r, k, col = '#101216') {
  if (k <= 0) return;
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const R = seeded(911);
  for (let i = 0; i < 7; i++) {
    let a = (i / 7) * TAU + R() * 0.5;
    let px = x;
    let py = y;
    ctx.beginPath();
    ctx.moveTo(px, py);
    const segs = 4;
    for (let j = 0; j < segs; j++) {
      a += (R() - 0.5) * 0.9;
      const l = (r / segs) * (0.6 + R() * 0.8) * E.outCubic(clamp(k * 1.6 - j * 0.15));
      px += Math.cos(a) * l;
      py += Math.sin(a) * l;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ screen interfaces (360 x 776)
const INK = '#101216';
const font = (w, px) => `${w} ${px}px Inter`;

/** Lock screen with the time and a low-battery notice. */
export function uiLock(g, w, h, o = {}) {
  const bg = g.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#1d2a44');
  bg.addColorStop(1, '#0b1020');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = font(800, 92);
  g.fillText('12:00', w / 2, 170);
  g.font = font(600, 26);
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.fillText('Sabtu, 3 Desember', w / 2, 240);
  rr(g, 28, 560, w - 56, 110, 22);
  g.fillStyle = 'rgba(255,255,255,0.14)';
  g.fill();
  g.fillStyle = '#ff5a3c';
  g.font = font(800, 26);
  g.textAlign = 'left';
  g.fillText('Baterai lemah', 52, 598);
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.font = font(600, 22);
  g.fillText(o.sub || 'Isi daya segera', 52, 636);
  g.fillStyle = '#ff5a3c';
  rr(g, w - 112, 580, 62, 30, 8);
  g.fill();
  g.fillStyle = INK;
  g.fillRect(w - 112 + 5, 585, 8, 20);
}

/** Big battery glyph with a percentage; col = fill colour. */
export function uiBattery(g, w, h, pct, col, label, o = {}) {
  g.fillStyle = '#050608';
  g.fillRect(0, 0, w, h);
  const bw = 190;
  const bh = 96;
  const x = (w - bw) / 2;
  const y = 300;
  g.lineWidth = 9;
  g.strokeStyle = '#ffffff';
  rr(g, x, y, bw, bh, 20);
  g.stroke();
  rr(g, x + bw + 4, y + 30, 14, 36, 5);
  g.fillStyle = '#ffffff';
  g.fill();
  const fw = Math.max(0, (bw - 26) * clamp(pct / 100));
  if (fw > 2) {
    rr(g, x + 13, y + 13, fw, bh - 26, 9);
    g.fillStyle = col;
    g.fill();
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ffffff';
  g.font = font(800, 84);
  g.fillText(`${Math.round(pct)}%`, w / 2, 470);
  if (label) {
    g.fillStyle = col;
    g.font = font(800, 30);
    g.fillText(label, w / 2, 548);
  }
  if (o.bolt) {
    g.fillStyle = '#ffd400';
    g.beginPath();
    g.moveTo(w / 2 + 8, y - 74);
    g.lineTo(w / 2 - 26, y - 18);
    g.lineTo(w / 2 - 2, y - 18);
    g.lineTo(w / 2 - 10, y + 26);
    g.lineTo(w / 2 + 26, y - 30);
    g.lineTo(w / 2 + 2, y - 30);
    g.closePath();
    g.fill();
  }
}

/** Power menu sliding up over the lock screen; slide 0..1, dark 0..1 fades the screen to black. */
export function uiPower(g, w, h, slide, dark) {
  if (slide > 0) {
    const y0 = h - 330 * slide;
    g.fillStyle = 'rgba(8,10,16,0.86)';
    rr(g, 0, y0, w, 340, 34);
    g.fill();
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = font(800, 30);
    g.fillText('Matikan HP?', w / 2, y0 + 62);
    // slider
    const sx = 44;
    const sw = w - 88;
    const sy = y0 + 150;
    rr(g, sx, sy, sw, 84, 42);
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.fill();
    const kx = sx + 8 + (sw - 92) * clamp(slide);
    rr(g, kx, sy + 8, 76, 68, 34);
    g.fillStyle = '#ff453a';
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    g.font = font(700, 24);
    g.fillText('geser untuk mematikan', w / 2 + 20, sy + 43);
  }
  if (dark > 0) {
    g.fillStyle = `rgba(0,0,0,${clamp(dark)})`;
    g.fillRect(0, 0, w, h);
  }
}

/** Over-temperature warning. */
export function uiHot(g, w, h, deg) {
  g.fillStyle = '#1a0806';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff5a1f';
  g.beginPath();
  g.moveTo(w / 2, 170);
  g.lineTo(w / 2 + 120, 380);
  g.lineTo(w / 2 - 120, 380);
  g.closePath();
  g.fill();
  g.fillStyle = '#1a0806';
  g.font = font(900, 110);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('!', w / 2, 318);
  g.fillStyle = '#ffffff';
  g.font = font(800, 34);
  g.fillText('Suhu tinggi', w / 2, 460);
  g.fillStyle = '#ff8a4c';
  g.font = font(800, 76);
  g.fillText(`${Math.round(deg)}°C`, w / 2, 550);
}
