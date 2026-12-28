// art.js — the code-drawn illustration layer for "GPS Tahu Posisi Kita Tanpa Internet?".
// Everything is Canvas 2D: gradients, paths, patterns and the precomputed tables in geo.js.
// No images, no 3D plates, no neon glows: surfaces are muted steel, sage and bone, and the
// chapter accent is the only saturated colour on screen at any moment.
import { LINE, PAPER, PANEL } from './look.js';
import { STARS, CONTINENTS, CITY_LIGHTS, PLANES, SATELLITES, RING_SAMPLES, CLOCK_TICKS, DISC_LABELS, GROUND_TRACK, ORBIT_ELEMENTS, RIVERS, LAKES, CURRENTS, MOUNTAINS, DESERTS, STATIONS, TOWN_LABELS, EQUATOR_TOWNS, SIGNAL_BANDS, CLOCK_DRIFT } from './geo.js';

const BASE = '#0d1117';
const LAND_TOP = '#6d8a6a';
const LAND_BOT = '#4a6650';
const LAND_LINE = 'rgba(224,240,214,0.38)';
const OCEAN_HI = '#2c4d6e';
const OCEAN_MID = '#1a3049';
const OCEAN_LO = '#0f1e30';
const STEEL = '#8fa3bd';

/** Overscan backdrop: vertical night gradient, a soft accent pool and a vignette.
 *  Paints past every edge (48 px), so the slow camera drift never reveals the frame. */
export function bg(K, tint = '#7cc6fe', glowY = 760) {
  const { ctx, W, H } = K;
  ctx.fillStyle = BASE;
  ctx.fillRect(-48, -48, W + 96, H + 96);
  const g = ctx.createLinearGradient(0, -48, 0, H + 48);
  g.addColorStop(0, '#121722');
  g.addColorStop(0.55, '#0e131c');
  g.addColorStop(1, '#0a0e15');
  ctx.fillStyle = g;
  ctx.fillRect(-48, -48, W + 96, H + 96);
  glow(K, W / 2, glowY, 760, tint, 0.11);
  glow(K, W / 2, glowY, 340, tint, 0.06);
  // a quiet crescent moon high right, clear of the watermark corner and the title block
  ctx.save();
  ctx.globalAlpha *= 0.75;
  const moonX = W - 178;
  const moonY = 252;
  const mr = 34;
  ctx.beginPath();
  ctx.arc(moonX, moonY, mr, Math.PI * 0.28, Math.PI * 1.72);
  ctx.arc(moonX + mr * 0.55, moonY, mr * 0.82, Math.PI * 1.72, Math.PI * 0.28, true);
  ctx.closePath();
  ctx.fillStyle = 'rgba(232,238,248,0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,216,236,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
  // distant city skyline along the bottom edge, windows lit
  ctx.fillStyle = 'rgba(6,9,14,0.85)';
  for (let i = 0; i < 26; i++) {
    const bx2 = (i * 173) % (W + 60) - 30;
    const seed2 = Math.sin(i * 91.7) * 43758.5;
    const bh2 = 26 + (seed2 - Math.floor(seed2)) * 64;
    const bw2 = 34 + ((seed2 * 7) % 1) * 30;
    ctx.fillRect(bx2, H - bh2, bw2, bh2);
    if (i % 3 === 0) ctx.fillRect(bx2 + bw2 * 0.4, H - bh2 - 8, bw2 * 0.2, 8);
  }
  ctx.fillStyle = 'rgba(255,214,150,0.5)';
  for (let i = 0; i < 90; i++) {
    const seed3 = Math.sin(i * 47.3) * 43758.5;
    const wx2 = (seed3 - Math.floor(seed3)) * W;
    const wy2 = H - 6 - ((seed3 * 13.7) % 1) * 70;
    ctx.fillRect(wx2, wy2, 2.4, 3);
  }
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, H * 0.78);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(-48, -48, W + 96, H + 96);
}

/** Soft radial glow (kept faint: a pool of light, never a neon halo). */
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

/** The star catalogue, twinkling very slowly so the sky feels alive but still. */
export function stars(K, t, k = 1) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // the milky way: a soft diagonal band of unresolved starlight
  ctx.save();
  ctx.translate(K.W / 2, K.H * 0.42);
  ctx.rotate(-0.62);
  const mw = ctx.createLinearGradient(0, -K.H * 0.16, 0, K.H * 0.16);
  mw.addColorStop(0, 'rgba(190,205,230,0)');
  mw.addColorStop(0.5, 'rgba(190,205,230,0.07)');
  mw.addColorStop(1, 'rgba(190,205,230,0)');
  ctx.fillStyle = mw;
  ctx.fillRect(-K.W, -K.H * 0.16, K.W * 2, K.H * 0.32);
  ctx.fillStyle = 'rgba(220,232,245,0.16)';
  for (let i = 0; i < 60; i++) {
    const bx = ((i * 173.3) % 1400) - 700;
    const by = Math.sin(i * 12.7) * K.H * 0.09 + Math.cos(i * 5.3) * 18;
    ctx.beginPath();
    ctx.arc(bx, by, 1 + (i % 3) * 0.5, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < STARS.length; i++) {
    const [x, y, r, a] = STARS[i];
    const tw = 0.72 + 0.28 * Math.sin(t * 0.55 + i * 1.37);
    ctx.fillStyle = `rgba(232,238,248,${(a * tw).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, K.TAU);
    ctx.fill();
  }
  // an occasional shooting star crosses the upper sky
  const cycle = t % 9;
  if (cycle < 0.8) {
    const su = cycle / 0.8;
    const sx5 = 180 + su * 620;
    const sy5 = 300 + su * 240;
    const tailX = sx5 - 130 * (1 - su * 0.3);
    const tailY = sy5 - 52 * (1 - su * 0.3);
    const grad5 = ctx.createLinearGradient(sx5, sy5, tailX, tailY);
    grad5.addColorStop(0, `rgba(240,246,252,${(0.85 * Math.sin(su * Math.PI)).toFixed(3)})`);
    grad5.addColorStop(1, 'rgba(240,246,252,0)');
    ctx.strokeStyle = grad5;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx5, sy5);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${(0.9 * Math.sin(su * Math.PI)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx5, sy5, 3.2, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** A bone hairline across the picture with faded ends (never black, never over words). */
export function floorLine(K, y, a = 1) {
  const { ctx, W } = K;
  const g = ctx.createLinearGradient(60, 0, W - 60, 0);
  g.addColorStop(0, 'rgba(232,236,242,0)');
  g.addColorStop(0.2, `rgba(232,236,242,${0.22 * a})`);
  g.addColorStop(0.8, `rgba(232,236,242,${0.22 * a})`);
  g.addColorStop(1, 'rgba(232,236,242,0)');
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
    ctx.fillStyle = `rgba(232,236,242,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(((x % (W + 80)) + (W + 80)) % (W + 80) - 40, y, r, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** One line of tracked caps in a given font family. */
export function caps(K, str, x, y, size, color, o = {}) {
  const { ctx } = K;
  const maxW = o.maxW ?? 1004;
  const ls0 = o.ls ?? size * 0.14;
  ctx.save();
  // shrink the font until the string (plus its letter spacing) fits maxW:
  // long captions centred at x=540 used to run off the right edge of the frame
  let fs = size;
  let ls = ls0;
  for (;;) {
    ctx.font = K.fontOf(o.weight || 700, fs, o.family || K.SANS);
    ls = (ls0 * fs) / size;
    const wEst = ctx.measureText(str).width + ls * Math.max(0, str.length - 1);
    if (wEst <= maxW || fs <= 10) break;
    fs -= 1;
  }
  ctx.font = K.fontOf(o.weight || 700, fs, o.family || K.SANS);
  ctx.letterSpacing = `${ls}px`;
  ctx.fillStyle = color;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.baseline || 'alphabetic';
  ctx.globalAlpha *= K.clamp(o.k ?? 1);
  ctx.fillText(str, x, y);
  ctx.restore();
}

/** Label chip: a small charcoal tag with a coloured ring, centred on x. */
export function chip(K, str, x, y, k, color, o = {}) {
  K.tag(str, x, y, k, { align: 'center', size: o.size || 24, color: o.color || color, fill: o.fill || 'rgba(10,13,18,0.92)' });
}

/** A hand-drawn multiplication cross (the font subsets carry no multiplication sign). */
export function mulX(K, x, y, s, color, k = 1) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, s * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s / 2, y - s / 2);
  ctx.lineTo(x + s / 2, y + s / 2);
  ctx.moveTo(x + s / 2, y - s / 2);
  ctx.lineTo(x - s / 2, y + s / 2);
  ctx.stroke();
  ctx.restore();
}

/** A small cross mark (the wrong answer). */
export function crossMark(K, x, y, s, color, k = 1) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(4, s * 0.18);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s / 2, y - s / 2);
  ctx.lineTo(x + s / 2, y + s / 2);
  ctx.moveTo(x + s / 2, y - s / 2);
  ctx.lineTo(x - s / 2, y + s / 2);
  ctx.stroke();
  ctx.restore();
}

/** Degree arc drawn by hand (the font subsets carry no degree sign). */
export function degArc(K, x, y, r, color, k = 1) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2.5, r * 0.16);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.stroke();
  ctx.restore();
}

/* ── Earth ─────────────────────────────────────────────────────────────── */

/** One continent outline traced onto the current path from unit-disc points.
 *  (No Path2D: the Node render shim does not provide it.) */
function landPath(ctx, cx, cy, r, pts, rot) {
  const cs = Math.cos(rot);
  const sn = Math.sin(rot);
  ctx.beginPath();
  pts.forEach(([ux, uy], i) => {
    const x = cx + (ux * cs - uy * sn) * r;
    const y = cy + (ux * sn + uy * cs) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
}

/**
 * The Earth, drawn in detail: ocean gradient clipped to the disc, a faint graticule,
 * sage landmasses with a lit coast line, warm city lights, slow cloud swirls, a soft
 * terminator on the right limb and a thin atmosphere rim. o.rot turns the globe slowly.
 */
export function earth(K, cx, cy, r, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const rot = o.rot ?? 0;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // light pool behind the disc
  glow(K, cx, cy, r * 1.35, o.glowColor || '#7cc6fe', 0.10 * clamp(k));
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, K.TAU);
  ctx.clip();
  // ocean
  const oc = ctx.createRadialGradient(cx - r * 0.38, cy - r * 0.42, r * 0.08, cx, cy, r * 1.05);
  oc.addColorStop(0, OCEAN_HI);
  oc.addColorStop(0.55, OCEAN_MID);
  oc.addColorStop(1, OCEAN_LO);
  ctx.fillStyle = oc;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // graticule: longitude ellipses and latitude chords
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    ctx.strokeStyle = 'rgba(200,220,245,0.07)';
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(rot + a) * r * 0.0, cy, Math.abs(Math.cos(a)) * r, r, 0, 0, K.TAU);
    ctx.stroke();
  }
  for (let i = -2; i <= 2; i++) {
    const yy = cy + (i / 3) * r * 0.82;
    const half = Math.sqrt(Math.max(0.01, r * r - (yy - cy) * (yy - cy))) * 0.99;
    ctx.strokeStyle = 'rgba(200,220,245,0.06)';
    ctx.beginPath();
    ctx.moveTo(cx - half, yy);
    ctx.quadraticCurveTo(cx, yy + r * 0.05, cx + half, yy);
    ctx.stroke();
  }
  // landmasses
  const lg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  lg.addColorStop(0, LAND_TOP);
  lg.addColorStop(1, LAND_BOT);
  ctx.fillStyle = lg;
  ctx.strokeStyle = LAND_LINE;
  ctx.lineWidth = Math.max(1.2, r * 0.006);
  for (const name of Object.keys(CONTINENTS)) {
    landPath(ctx, cx, cy, r, CONTINENTS[name], rot);
    ctx.fill();
    ctx.stroke();
  }
  // rivers stroked over the land, lakes filled as dark glass
  const csR = Math.cos(rot);
  const snR = Math.sin(rot);
  const discPt = ([ux, uy]) => [cx + (ux * csR - uy * snR) * r, cy + (ux * snR + uy * csR) * r];
  ctx.strokeStyle = 'rgba(120,170,220,0.55)';
  ctx.lineWidth = Math.max(1.6, r * 0.008);
  ctx.lineCap = 'round';
  for (const name of Object.keys(RIVERS)) {
    ctx.beginPath();
    RIVERS[name].forEach((pt, i) => {
      const [px3, py3] = discPt(pt);
      if (i === 0) ctx.moveTo(px3, py3);
      else ctx.lineTo(px3, py3);
    });
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(90,140,190,0.6)';
  for (const name of Object.keys(LAKES)) {
    landPath(ctx, cx, cy, r, LAKES[name], rot);
    ctx.fill();
  }
  // ocean current swirls: dashed spiral arcs on the open water
  ctx.strokeStyle = 'rgba(150,200,240,0.34)';
  ctx.lineWidth = Math.max(1.4, r * 0.006);
  for (const cur of CURRENTS) {
    const [ccx, ccy] = discPt([cur.x, cur.y]);
    const cr = cur.size * r;
    for (let arm = 0; arm < 2; arm++) {
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const a3 = cur.angle + arm * Math.PI + (i / 20) * Math.PI * 1.5;
        const rad = cr * (0.35 + (i / 20) * 0.65);
        const px3 = ccx + Math.cos(a3) * rad;
        const py3 = ccy + Math.sin(a3) * rad * 0.7;
        if (i === 0) ctx.moveTo(px3, py3);
        else ctx.lineTo(px3, py3);
      }
      ctx.stroke();
    }
    if (r > 340) {
      K.mono(cur.name, ccx, ccy + cr * 0.95, Math.max(12, r * 0.045), 'rgba(200,226,250,0.65)', { align: 'center', ls: 1 });
    }
  }
  // desert tints on the land
  for (const d of DESERTS) {
    const [dx2, dy2] = discPt([d.x, d.y]);
    ctx.save();
    ctx.translate(dx2, dy2);
    ctx.rotate(rot + d.x);
    ctx.fillStyle = 'rgba(196,164,104,0.42)';
    ctx.beginPath();
    ctx.ellipse(0, 0, d.rx * r, d.ry * r, 0, 0, K.TAU);
    ctx.fill();
    ctx.restore();
  }
  // mountain ranges: pale double strokes with snow ticks
  ctx.lineCap = 'round';
  for (const name of Object.keys(MOUNTAINS)) {
    const pts2 = MOUNTAINS[name].map(discPt);
    ctx.strokeStyle = 'rgba(232,238,246,0.5)';
    ctx.lineWidth = Math.max(2, r * 0.009);
    ctx.beginPath();
    pts2.forEach(([px3, py3], i) => {
      if (i === 0) ctx.moveTo(px3, py3);
      else ctx.lineTo(px3, py3);
    });
    ctx.stroke();
    ctx.fillStyle = 'rgba(240,246,252,0.85)';
    for (const [px3, py3] of pts2) {
      ctx.beginPath();
      ctx.moveTo(px3, py3 - Math.max(3, r * 0.014));
      ctx.lineTo(px3 + Math.max(2.5, r * 0.011), py3);
      ctx.lineTo(px3 - Math.max(2.5, r * 0.011), py3);
      ctx.closePath();
      ctx.fill();
    }
  }
  // ground monitor stations: small diamonds with a pulse ring
  if (o.stations) {
    for (let i = 0; i < STATIONS.length; i++) {
      const st2 = STATIONS[i];
      const [sx3, sy3] = discPt([st2.x, st2.y]);
      const pulse = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 1.9);
      ctx.strokeStyle = `rgba(255,214,140,${(0.35 + 0.3 * pulse).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx3, sy3, Math.max(6, r * 0.03) * (0.8 + pulse * 0.35), 0, K.TAU);
      ctx.stroke();
      ctx.fillStyle = '#ffd68c';
      ctx.beginPath();
      ctx.moveTo(sx3, sy3 - Math.max(5, r * 0.02));
      ctx.lineTo(sx3 + Math.max(5, r * 0.02), sy3);
      ctx.lineTo(sx3, sy3 + Math.max(5, r * 0.02));
      ctx.lineTo(sx3 - Math.max(5, r * 0.02), sy3);
      ctx.closePath();
      ctx.fill();
    }
  }
  // sun glint path on the ocean, upper left
  const glint = ctx.createRadialGradient(cx - r * 0.45, cy - r * 0.5, r * 0.04, cx - r * 0.45, cy - r * 0.5, r * 0.55);
  glint.addColorStop(0, 'rgba(255,244,214,0.20)');
  glint.addColorStop(1, 'rgba(255,244,214,0)');
  ctx.fillStyle = glint;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // animated sparkle where the sun path crosses the water
  ctx.fillStyle = 'rgba(255,244,214,0.5)';
  for (let i = 0; i < 22; i++) {
    const sx4 = cx - r * 0.62 + ((i * 89.7) % 100) / 100 * r * 0.75;
    const sy4 = cy - r * 0.62 + ((i * 61.3) % 100) / 100 * r * 0.8;
    const tw2 = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 2.39));
    ctx.globalAlpha *= 1;
    ctx.beginPath();
    ctx.arc(sx4, sy4, Math.max(1.2, r * 0.006) * tw2, 0, K.TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // equator dashed line with a centre label when asked
  if (o.equator) {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.97, cy);
    ctx.lineTo(cx + r * 0.97, cy);
    ctx.stroke();
    ctx.setLineDash([]);
    K.mono('KHATULISTIWA', cx, cy - r * 0.05, Math.max(14, r * 0.055), 'rgba(240,246,252,0.75)', { align: 'center', ls: 3 });
    // equator towns strung along the line
    for (const eq of EQUATOR_TOWNS) {
      const ex2 = cx + (eq.x * csR - 0 * snR) * r;
      const ey2 = cy + (eq.x * snR + 0 * csR) * r;
      ctx.fillStyle = 'rgba(255,214,140,0.9)';
      ctx.beginPath();
      ctx.arc(ex2, ey2, Math.max(2.4, r * 0.013), 0, K.TAU);
      ctx.fill();
      if (r > 340) {
        K.mono(eq.name, ex2, ey2 + r * 0.075, Math.max(12, r * 0.04), 'rgba(240,246,252,0.65)', { align: 'center', ls: 1 });
      }
    }
  }
  // wind arrows sweeping the trade-wind belts
  ctx.strokeStyle = 'rgba(210,230,250,0.30)';
  ctx.lineWidth = Math.max(1.8, r * 0.008);
  ctx.lineCap = 'round';
  const windBands = [
    { yU: -0.34, dir: 1, n: 3 },
    { yU: 0.02, dir: -1, n: 2 },
    { yU: 0.36, dir: 1, n: 3 },
  ];
  for (const wb of windBands) {
    for (let i = 0; i < wb.n; i++) {
      const wx = cx + (-0.55 + i * 0.55 + 0.08 * Math.sin(t * 0.3 + i * 2 + wb.yU * 10)) * r;
      const wy = cy + wb.yU * r + Math.sin(wb.yU * 20 + i * 3) * r * 0.02;
      const wl = r * 0.16 * wb.dir;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + wl * 0.5, wy - r * 0.03, wx + wl, wy);
      ctx.stroke();
      const ha = wb.dir > 0 ? 0 : Math.PI;
      ctx.beginPath();
      ctx.moveTo(wx + wl, wy);
      ctx.lineTo(wx + wl - Math.cos(ha) * r * 0.035 - wb.dir * r * 0.01, wy - r * 0.016);
      ctx.moveTo(wx + wl, wy);
      ctx.lineTo(wx + wl - Math.cos(ha) * r * 0.035 - wb.dir * r * 0.01, wy + r * 0.016);
      ctx.stroke();
    }
  }
  // aurora curtains rippling over the poles
  for (const [poleY, dirA] of [[cy - r * 0.82, 1], [cy + r * 0.86, -1]]) {
    for (let band = 0; band < 3; band++) {
      ctx.strokeStyle = `rgba(130,210,180,${(0.16 - band * 0.04).toFixed(3)})`;
      ctx.lineWidth = Math.max(2.5, r * 0.012) * (1 - band * 0.2);
      ctx.beginPath();
      const aOff = band * r * 0.045 * dirA;
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const px2 = cx - r * 0.62 + u * r * 1.24;
        const py2 = poleY + aOff + Math.sin(u * 9 + t * 0.7 + band * 1.7) * r * 0.018 * dirA;
        if (i === 0) ctx.moveTo(px2, py2);
        else ctx.lineTo(px2, py2);
      }
      ctx.stroke();
      // curtain rays hanging from the band
      ctx.strokeStyle = `rgba(150,220,195,${(0.10 - band * 0.025).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const px2 = cx - r * 0.58 + u * r * 1.16;
        const py2 = poleY + aOff + Math.sin(u * 9 + t * 0.7 + band * 1.7) * r * 0.018 * dirA;
        ctx.beginPath();
        ctx.moveTo(px2, py2);
        ctx.lineTo(px2 + Math.sin(t * 0.9 + i * 2.2) * 3, py2 + dirA * r * 0.05);
        ctx.stroke();
      }
    }
  }
  // polar night: the far pole falls dark in winter tilt
  if (o.polarNight) {
    const pn = ctx.createLinearGradient(cx, cy - r, cx, cy - r * 0.55);
    pn.addColorStop(0, 'rgba(4,8,16,0.55)');
    pn.addColorStop(1, 'rgba(4,8,16,0)');
    ctx.fillStyle = pn;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 0.5);
  }
  // polar cap sheen
  ctx.fillStyle = 'rgba(238,244,250,0.20)';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.94, r * 0.34, r * 0.12, 0, 0, Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.96, r * 0.3, r * 0.1, 0, Math.PI, K.TAU);
  ctx.fill();
  // city lights on the night side clusters
  if (o.lights !== false) {
    const cs = Math.cos(rot);
    const sn = Math.sin(rot);
    for (let i = 0; i < CITY_LIGHTS.length; i++) {
      const [ux, uy] = CITY_LIGHTS[i];
      const x = cx + (ux * cs - uy * sn) * r;
      const y = cy + (ux * sn + uy * cs) * r;
      const warm = 0.55 + 0.45 * Math.sin(i * 2.7);
      ctx.fillStyle = `rgba(255,216,150,${(0.34 * warm).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.1, r * 0.005), 0, K.TAU);
      ctx.fill();
    }
  }
  // cloud swirls drifting over the disc
  ctx.fillStyle = 'rgba(240,246,252,0.10)';
  const drift = t * 0.006;
  const clouds = [
    [-0.42, -0.30, 0.34, 0.10], [-0.10, -0.52, 0.28, 0.09], [0.30, -0.42, 0.36, 0.11],
    [-0.52, 0.10, 0.30, 0.09], [0.08, 0.18, 0.40, 0.10], [0.46, 0.28, 0.26, 0.08],
    [-0.24, 0.46, 0.32, 0.09], [0.18, 0.58, 0.28, 0.08],
  ];
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(drift * 0.35);
  for (const [ux, uy, wrx, wry] of clouds) {
    ctx.beginPath();
    ctx.ellipse(ux * r, uy * r, wrx * r, wry * r, ux * 1.4, 0, K.TAU);
    ctx.fill();
  }
  ctx.restore();
  // trade-wind streak bands
  ctx.strokeStyle = 'rgba(240,246,252,0.10)';
  ctx.lineWidth = Math.max(2, r * 0.012);
  for (let band = 0; band < 3; band++) {
    const byy = cy + (band - 1) * r * 0.34 + Math.sin(t * 0.1 + band * 2.1) * r * 0.02;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.85, byy);
    ctx.bezierCurveTo(cx - r * 0.3, byy - r * 0.06, cx + r * 0.3, byy + r * 0.05, cx + r * 0.85, byy - r * 0.03);
    ctx.stroke();
  }
  // terminator: the right limb falls into night
  const tm = ctx.createLinearGradient(cx - r * 0.2, 0, cx + r, 0);
  tm.addColorStop(0, 'rgba(4,8,14,0)');
  tm.addColorStop(0.75, 'rgba(4,8,14,0.18)');
  tm.addColorStop(1, 'rgba(4,8,14,0.52)');
  ctx.fillStyle = tm;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  // atmosphere rim: three hairlines stepping out of the limb
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(150,190,230,${(0.34 - i * 0.09).toFixed(3)})`;
    ctx.lineWidth = i === 0 ? 2 : 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r * (1.012 + i * 0.022), 0, K.TAU);
    ctx.stroke();
  }
  // bright rim where sunlight grazes the limb
  ctx.strokeStyle = 'rgba(244,250,255,0.30)';
  ctx.lineWidth = Math.max(2, r * 0.012);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.995, Math.PI * 0.62, Math.PI * 1.38);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214,230,248,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, K.TAU);
  ctx.stroke();
  ctx.restore();
}

/** A point on an orbit ellipse; also reports whether that half of the ring is in front. */
export function ringPoint(cx, cy, rx, ry, rot, ang) {
  const lx = Math.cos(ang) * rx;
  const ly = Math.sin(ang) * ry;
  const cs = Math.cos(rot);
  const sn = Math.sin(rot);
  const x = cx + lx * cs - ly * sn;
  const y = cy + lx * sn + ly * cs;
  return [x, y, ly * cs + lx * sn > 0 ? 1 : 0];
}

/**
 * One orbital plane ring, drawn from the precomputed unit samples. The far half of the
 * ring is drawn fainter, so the ellipse reads as a tilted orbit rather than a flat oval.
 * o.backOnly / o.frontOnly split the ring for use around an Earth drawn in between.
 */
export function orbitRing(K, cx, cy, rx, ry, rot, k, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, lerp } = K;
  const cs = Math.cos(rot);
  const sn = Math.sin(rot);
  const pt = (i) => {
    const [ux, uy] = RING_SAMPLES[i % RING_SAMPLES.length];
    const lx = ux * rx;
    const ly = uy * ry;
    return [cx + lx * cs - ly * sn, cy + lx * sn + ly * cs, ly * cs + lx * sn > 0];
  };
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < RING_SAMPLES.length; i++) {
    const [x1, y1, f1] = pt(i);
    const [x2, y2] = pt(i + 1);
    const front = f1 ? 1 : 0;
    if (o.backOnly && front) continue;
    if (o.frontOnly && !front) continue;
    const segPhase = Math.floor((o.phase ?? 0) * 1.5) % 2;
    const seg = ((i + segPhase) % 2 === 0) ? 1 : (o.dashK ?? 0.55);
    ctx.strokeStyle = K.rgba(color, clamp((front ? 0.62 : 0.30) * seg * k));
    ctx.lineWidth = o.lw ?? 2.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  void lerp;
  ctx.restore();
}

/* ── Satellites ────────────────────────────────────────────────────────── */

/**
 * One GPS satellite, drawn in detail at scale s (body width ~0.6 s):
 * framed solar wings with a cell grid, a gold-foil equipment bus with hatch lines,
 * a steerable dish, omni antennas, a star tracker, rivet rows and a thruster bell.
 * o.phase drives the blinking beacon; o.label prints a small PRN plate.
 */
export function satellite(K, x, y, s, rot, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const panelW = s * 0.92;
  const panelH = s * 0.58;
  const gap = s * 0.34;
  // solar wings
  for (const side of [-1, 1]) {
    const px = side * (gap + panelW / 2);
    const py = 0;
    const pg = ctx.createLinearGradient(px - panelW / 2, py - panelH / 2, px + panelW / 2, py + panelH / 2);
    pg.addColorStop(0, '#2c4a75');
    pg.addColorStop(0.55, '#223b5e');
    pg.addColorStop(1, '#1a2f4b');
    rr(ctx, px - panelW / 2, py - panelH / 2, panelW, panelH, s * 0.03);
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.strokeStyle = 'rgba(190,208,230,0.75)';
    ctx.lineWidth = Math.max(1.4, s * 0.022);
    ctx.stroke();
    // cell grid
    ctx.strokeStyle = 'rgba(210,226,245,0.20)';
    ctx.lineWidth = Math.max(0.8, s * 0.012);
    const cols = 6;
    const rows = 3;
    for (let i = 1; i < cols; i++) {
      const lx = px - panelW / 2 + (panelW * i) / cols;
      ctx.beginPath();
      ctx.moveTo(lx, py - panelH / 2);
      ctx.lineTo(lx, py + panelH / 2);
      ctx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const ly = py - panelH / 2 + (panelH * j) / rows;
      ctx.beginPath();
      ctx.moveTo(px - panelW / 2, ly);
      ctx.lineTo(px + panelW / 2, ly);
      ctx.stroke();
    }
    // hinge knuckles between wing and bus
    ctx.fillStyle = '#77879a';
    ctx.fillRect(side * gap - side * s * 0.05, -s * 0.05, s * 0.1, s * 0.1);
    ctx.fillRect(side * (gap + panelW * 0.48) - s * 0.03, -s * 0.035, s * 0.06, s * 0.07);
  }
  // equipment bus
  const bw = s * 0.62;
  const bh = s * 0.5;
  const bg2 = ctx.createLinearGradient(-bw / 2, -bh / 2, bw / 2, bh / 2);
  bg2.addColorStop(0, '#a8b5c4');
  bg2.addColorStop(0.5, '#77879a');
  bg2.addColorStop(1, '#586675');
  rr(ctx, -bw / 2, -bh / 2, bw, bh, s * 0.05);
  ctx.fillStyle = bg2;
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = s * 0.09;
  ctx.shadowOffsetY = s * 0.035;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(230,238,248,0.8)';
  ctx.lineWidth = Math.max(1.4, s * 0.02);
  ctx.stroke();
  // gold foil band with diagonal hatch
  const fy = bh * 0.08;
  ctx.save();
  rr(ctx, -bw / 2, fy, bw, bh * 0.4, s * 0.03);
  ctx.clip();
  const fg = ctx.createLinearGradient(-bw / 2, fy, bw / 2, fy + bh * 0.4);
  fg.addColorStop(0, '#b08d4f');
  fg.addColorStop(0.6, '#96743d');
  fg.addColorStop(1, '#7d602f');
  ctx.fillStyle = fg;
  ctx.fillRect(-bw / 2, fy, bw, bh * 0.4);
  ctx.strokeStyle = 'rgba(60,44,18,0.35)';
  ctx.lineWidth = Math.max(0.8, s * 0.012);
  for (let i = -4; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(-bw / 2 + i * s * 0.07, fy + bh * 0.4);
    ctx.lineTo(-bw / 2 + i * s * 0.07 + s * 0.1, fy);
    ctx.stroke();
  }
  ctx.restore();
  // rivet rows along the bus edges
  ctx.fillStyle = 'rgba(240,246,252,0.75)';
  for (let i = 0; i < 7; i++) {
    const rx = -bw / 2 + (bw * (i + 0.5)) / 7;
    ctx.beginPath();
    ctx.arc(rx, -bh * 0.34, Math.max(1, s * 0.016), 0, K.TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(rx, bh * 0.4, Math.max(1, s * 0.016), 0, K.TAU);
    ctx.fill();
  }
  // steerable dish on the nadir face
  ctx.fillStyle = '#d7dfe9';
  ctx.beginPath();
  ctx.ellipse(0, bh * 0.62, bw * 0.3, bh * 0.17, 0, 0, K.TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,52,66,0.8)';
  ctx.lineWidth = Math.max(1.2, s * 0.018);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, bh * 0.62);
  ctx.lineTo(0, bh * 0.9);
  ctx.stroke();
  ctx.fillStyle = '#3c4a5a';
  ctx.beginPath();
  ctx.arc(0, bh * 0.9, Math.max(2, s * 0.035), 0, K.TAU);
  ctx.fill();
  // earth sensor window looking down at the planet
  rr(ctx, -bw * 0.36, -bh * 0.05, bw * 0.22, bh * 0.16, s * 0.02);
  ctx.fillStyle = '#1c2f47';
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,220,250,0.8)';
  ctx.lineWidth = Math.max(1.2, s * 0.016);
  ctx.stroke();
  ctx.fillStyle = 'rgba(160,205,250,0.85)';
  ctx.beginPath();
  ctx.arc(-bw * 0.25, bh * 0.03, Math.max(1.6, s * 0.026), 0, K.TAU);
  ctx.fill();
  // temperature decal strip on the bus
  ctx.fillStyle = 'rgba(240,246,252,0.55)';
  ctx.fillRect(-bw * 0.42, -bh * 0.44, bw * 0.3, Math.max(2, s * 0.022));
  ctx.fillRect(-bw * 0.42, -bh * 0.38, bw * 0.22, Math.max(2, s * 0.022));
  // star tracker window
  rr(ctx, bw * 0.18, -bh * 0.42, bw * 0.2, bh * 0.18, s * 0.02);
  ctx.fillStyle = '#131a23';
  ctx.fill();
  ctx.fillStyle = 'rgba(190,220,250,0.9)';
  ctx.beginPath();
  ctx.arc(bw * 0.28, -bh * 0.33, Math.max(1.4, s * 0.024), 0, K.TAU);
  ctx.fill();
  // omni antennas
  ctx.strokeStyle = '#c9d4e2';
  ctx.lineWidth = Math.max(1.4, s * 0.022);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * bw * 0.42, -bh * 0.5);
    ctx.lineTo(side * bw * 0.72, -bh * 0.95);
    ctx.stroke();
    ctx.fillStyle = '#e6eef7';
    ctx.beginPath();
    ctx.arc(side * bw * 0.72, -bh * 0.95, Math.max(1.8, s * 0.03), 0, K.TAU);
    ctx.fill();
  }
  // thruster bell
  ctx.fillStyle = '#39465a';
  ctx.beginPath();
  ctx.moveTo(-bw * 0.16, -bh * 0.5);
  ctx.lineTo(bw * 0.16, -bh * 0.5);
  ctx.lineTo(bw * 0.26, -bh * 0.78);
  ctx.lineTo(-bw * 0.26, -bh * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,246,0.5)';
  ctx.lineWidth = Math.max(1, s * 0.014);
  ctx.stroke();
  // harness cables looping from the bus out to each wing root
  ctx.strokeStyle = 'rgba(220,232,245,0.55)';
  ctx.lineWidth = Math.max(1.4, s * 0.02);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * bw * 0.3, bh * 0.34);
    ctx.bezierCurveTo(
      side * bw * 0.75, bh * 0.52,
      side * (gap + panelW * 0.3), bh * 0.3,
      side * (gap + panelW * 0.42), bh * 0.12
    );
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(side * bw * 0.3, -bh * 0.3);
    ctx.bezierCurveTo(
      side * bw * 0.7, -bh * 0.18,
      side * (gap + panelW * 0.25), -bh * 0.34,
      side * (gap + panelW * 0.4), -bh * 0.2
    );
    ctx.stroke();
  }
  // bright edge stripes on the panel tips
  ctx.fillStyle = 'rgba(230,238,248,0.8)';
  for (const side of [-1, 1]) {
    const ex = side * (gap + panelW) - side * s * 0.03;
    ctx.fillRect(Math.min(ex, ex + side * s * 0.06), -panelH / 2, s * 0.06, panelH);
  }
  // blinking beacon
  const bl = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.4 + (o.phase || 0) * 1.7));
  ctx.fillStyle = `rgba(255,120,110,${(0.85 * bl).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(bw * 0.38, -bh * 0.42, Math.max(2, s * 0.04), 0, K.TAU);
  ctx.fill();
  // GPS signal antenna array: three domes on the nadir face + a small omni dish
  ctx.fillStyle = '#8b98a9';
  for (const dx5 of [-0.18, 0, 0.18]) {
    ctx.beginPath();
    ctx.ellipse(dx5 * bw * 2.2, bh * 0.55, Math.max(3, s * 0.055), Math.max(2, s * 0.032), 0, 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(230,238,248,0.65)';
    ctx.lineWidth = Math.max(1.1, s * 0.014);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9d4e2';
  ctx.lineWidth = Math.max(1.4, s * 0.02);
  ctx.beginPath();
  ctx.moveTo(bw * 0.46, -bh * 0.52);
  ctx.lineTo(bw * 0.62, -bh * 0.8);
  ctx.stroke();
  ctx.fillStyle = '#d7dfe9';
  ctx.beginPath();
  ctx.ellipse(bw * 0.66, -bh * 0.86, Math.max(3, s * 0.06), Math.max(2, s * 0.036), -0.6, 0, K.TAU);
  ctx.fill();
  ctx.stroke();
  // radiator slab under the bus with coolant pipes
  ctx.save();
  rr(ctx, -bw * 0.34, bh * 0.98, bw * 0.68, bh * 0.34, s * 0.03);
  ctx.fillStyle = '#c8d2de';
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,74,90,0.7)';
  ctx.lineWidth = Math.max(1.2, s * 0.016);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,110,130,0.5)';
  ctx.lineWidth = Math.max(1, s * 0.012);
  for (let i = 1; i < 5; i++) {
    const px4 = -bw * 0.34 + (bw * 0.68 * i) / 5;
    ctx.beginPath();
    ctx.moveTo(px4, bh * 1.02);
    ctx.lineTo(px4, bh * 1.28);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-bw * 0.34, bh * 1.15);
  ctx.lineTo(bw * 0.34, bh * 1.15);
  ctx.stroke();
  ctx.restore();
  // white navigation strobe on the opposite corner, double-blink pattern
  const strobePhase = (t * 0.9 + (o.phase || 0)) % 1.6;
  const strobeOn = strobePhase < 0.07 || (strobePhase > 0.16 && strobePhase < 0.23);
  if (strobeOn) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(-bw * 0.38, -bh * 0.42, Math.max(2, s * 0.038), 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-bw * 0.38, -bh * 0.42, Math.max(5, s * 0.09), 0, K.TAU);
    ctx.stroke();
  }
  ctx.restore();
  if (o.label) {
    ctx.save();
    ctx.globalAlpha *= clamp(k);
    K.mono(o.label, x, y + s * 0.62, Math.max(15, s * 0.16), 'rgba(232,236,242,0.85)', { align: 'center', ls: 2 });
    ctx.restore();
  }
}

/**
 * The constellation around a planet centre: every satellite of SATELLITES on its plane ring,
 * drifting slowly along the ring. o.half 'back' | 'front' | 'all' selects the visible half,
 * so the caller can draw the Earth between the far and near satellites.
 */
export function constellation(K, cx, cy, scale, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const speed = o.speed ?? 0.045;
  const satSize = o.satSize ?? scale * 0.11;
  const planes = o.planes || PLANES.map((_, i) => i);
  // rings first (back half), then satellites are placed by the caller order below
  for (const pi of planes) {
    const pl = PLANES[pi];
    const rx = scale * (1 + pi * 0.012);
    const ry = rx * pl.squash;
    orbitRing(K, cx, cy, rx, ry, pl.rot, k, o.color || '#9db8d8', {
      backOnly: o.half === 'front' ? true : false,
      frontOnly: o.half === 'back' ? true : false,
      lw: o.lw ?? 2,
      phase: t,
    });
  }
  if (o.ringsOnly) return;
  for (const sat of SATELLITES) {
    const pi = PLANES.findIndex((p) => p.name === sat.plane);
    if (!planes.includes(pi)) continue;
    const pl = PLANES[pi];
    const rx = scale * (1 + pi * 0.012);
    const ry = rx * pl.squash;
    const ang = ((sat.phase + t * speed * 57.2958) * Math.PI) / 180;
    const [x, y, front] = ringPoint(cx, cy, rx, ry, pl.rot, ang);
    if (o.half === 'back' && front) continue;
    if (o.half === 'front' && !front) continue;
    const kk = clamp(k) * (front ? 1 : 0.5) * (o.satK ?? 1);
    const sc = satSize * (front ? 1 : 0.82);
    const tilt = Math.sin(ang) * 0.22;
    ctx.save();
    satellite(K, x, y, sc, pl.rot * 0.4 + tilt, kk, t, { phase: sat.prn });
    for (const [gOff, gA] of [[0.05, 0.16], [0.1, 0.08]]) {
      const [gx3, gy3] = ringPoint(cx, cy, rx, ry, pl.rot, ang - gOff);
      satellite(K, gx3, gy3, sc * 0.7, pl.rot * 0.4 + tilt, kk * gA, t, { phase: sat.prn });
    }
    ctx.restore();
  }
}

/** Position of catalog satellite #prn (1-based) in a constellation picture. */
export function catalogPos(cx, cy, scale, prn, t, speed = 0.045) {
  const sat = SATELLITES[prn - 1];
  const pi = PLANES.findIndex((p) => p.name === sat.plane);
  const pl = PLANES[pi];
  const rx = scale * (1 + pi * 0.012);
  const ry = rx * pl.squash;
  const ang = ((sat.phase + t * speed * 57.2958) * Math.PI) / 180;
  const [x, y, front] = ringPoint(cx, cy, rx, ry, pl.rot, ang);
  return { x, y, front: !!front, ang, plane: pl, rx, ry };
}

/* ── Signals ───────────────────────────────────────────────────────────── */

/** Quadratic point at u on the arc from (x1,y1) ctrl (cx,cy) to (x2,y2). */
function quadPt(x1, y1, cx, cy, x2, y2, u) {
  const a = (1 - u) * (1 - u);
  const b = 2 * (1 - u) * u;
  const c = u * u;
  return [a * x1 + b * cx + c * x2, a * y1 + b * cy + c * y2];
}

/**
 * A one-way signal beam: a faint guide line, a dashed stream flowing toward the
 * receiver, three travelling pulses and an arrowhead at the target end.
 * o.bend bends the arc away from the baseline; o.speed sets the pulse rate.
 */
export function signalBeam(K, x1, y1, x2, y2, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const bend = o.bend ?? 60;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * bend;
  const ny = (dx / len) * bend;
  const cxp = mx + nx;
  const cyp = my + ny;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.lineCap = 'round';
  // guide line
  ctx.strokeStyle = K.rgba(color, 0.22);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cxp, cyp, x2, y2);
  ctx.stroke();
  // flowing dashes
  ctx.strokeStyle = K.rgba(color, 0.75);
  ctx.lineWidth = o.lw ?? 4;
  ctx.setLineDash([16, 18]);
  ctx.lineDashOffset = -t * (o.speed ?? 90);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cxp, cyp, x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  // travelling pulses
  const np = o.pulses ?? 3;
  for (let i = 0; i < np; i++) {
    const u = ((t * 0.36 + i / np) % 1 + 1) % 1;
    const [px, py] = quadPt(x1, y1, cxp, cyp, x2, y2, u);
    ctx.fillStyle = K.rgba(color, 0.95 * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6));
    ctx.beginPath();
    ctx.arc(px, py, o.pulseR ?? 6, 0, K.TAU);
    ctx.fill();
  }
  // arrowhead at the receiver
  const [ax, ay] = quadPt(x1, y1, cxp, cyp, x2, y2, 0.965);
  const ang = Math.atan2(y2 - ay, x2 - ax);
  const hs = o.head ?? 22;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(ax + Math.cos(ang + 2.5) * hs, ay + Math.sin(ang + 2.5) * hs);
  ctx.lineTo(ax + Math.cos(ang - 2.5) * hs, ay + Math.sin(ang - 2.5) * hs);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Expanding wavefront arcs leaving a source, facing direction ang (radians). */
export function waveArcs(K, x, y, ang, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, lerp } = K;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < (o.n ?? 3); i++) {
    const u = ((t * (o.speed ?? 0.55) + i / (o.n ?? 3)) % 1 + 1) % 1;
    const r = lerp(o.r0 ?? 14, o.r1 ?? 110, u);
    ctx.strokeStyle = K.rgba(color, (1 - u) * 0.55 * clamp(k));
    ctx.lineWidth = 3.5 * (1 - u * 0.5);
    ctx.beginPath();
    ctx.arc(x, y, r, ang - 0.75, ang + 0.75);
    ctx.stroke();
  }
  ctx.restore();
}

/** A bent (refracted) path: two straight legs meeting at (bx, by), dashed flow. */
export function bentPath(K, x1, y1, bx, by, x2, y2, k, t, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.strokeStyle = K.rgba(color, 0.85);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.setLineDash([16, 14]);
  ctx.lineDashOffset = -t * 80;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(bx, by);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
  const ang = Math.atan2(y2 - by, x2 - bx);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(ang - 0.42) * 24, y2 - Math.sin(ang - 0.42) * 24);
  ctx.lineTo(x2 - Math.cos(ang + 0.42) * 24, y2 - Math.sin(ang + 0.42) * 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(bx, by, 6, 0, K.TAU);
  ctx.fill();
  ctx.restore();
}

/* ── Phone ─────────────────────────────────────────────────────────────── */

/** Map pin: teardrop with a punched hole, rising with its own shadow dot. */
export function pin(K, x, y, s, color, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const riseP = (1 - K.E.outExpo(clamp(k))) * s * 0.35;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, s * 0.32, s * 0.1, 0, 0, K.TAU);
  ctx.fill();
  const py = y - riseP;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, py + s * 0.58);
  ctx.bezierCurveTo(x - s * 0.62, py + s * 0.05, x - s * 0.4, py - s * 0.62, x, py - s * 0.62);
  ctx.bezierCurveTo(x + s * 0.4, py - s * 0.62, x + s * 0.62, py + s * 0.05, x, py + s * 0.58);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = Math.max(1.6, s * 0.045);
  ctx.stroke();
  ctx.fillStyle = '#10151d';
  ctx.beginPath();
  ctx.arc(x, py - s * 0.18, s * 0.2, 0, K.TAU);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, py - s * 0.18, s * 0.09, 0, K.TAU);
  ctx.fill();
  void o;
  ctx.restore();
}

/** Translucent accuracy disc: the "+/- metres" patch around a position. */
export function accuracyDisc(K, x, y, r, k, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.fillStyle = K.rgba(color, 0.16);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.fill();
  ctx.strokeStyle = K.rgba(color, 0.75);
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/**
 * A smartphone drawn in detail. Screen modes:
 *  - 'map': streets, a route, a pin with an accuracy disc and a compass rose.
 *  - 'calc': the trilateration arithmetic as three quiet rows.
 *  - 'clock': a small skewed clock face (the cheap phone clock).
 * o.pinK, o.routeK, o.discK stage the map elements; o.skew skews the clock.
 */
export function phone(K, x, y, w, rot, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const h = w * 2.05;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, -w / 2 + 5, -h / 2 + 12, w, h, w * 0.11);
  ctx.fill();
  // body
  const bd = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  bd.addColorStop(0, '#39414d');
  bd.addColorStop(0.5, '#20262f');
  bd.addColorStop(1, '#13181f');
  rr(ctx, -w / 2, -h / 2, w, h, w * 0.11);
  ctx.fillStyle = bd;
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,205,224,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // side buttons
  ctx.fillStyle = '#4a5566';
  rr(ctx, w / 2 - 2, -h * 0.22, 5, h * 0.11, 2);
  ctx.fill();
  rr(ctx, w / 2 - 2, -h * 0.06, 5, h * 0.16, 2);
  ctx.fill();
  rr(ctx, -w / 2 - 3, -h * 0.18, 5, h * 0.08, 2);
  ctx.fill();
  // screen
  const sw = w * 0.92;
  const sh = h * 0.955;
  const sx = -sw / 2;
  const sy = -sh / 2;
  ctx.save();
  rr(ctx, sx, sy, sw, sh, w * 0.085);
  ctx.clip();
  ctx.fillStyle = '#10161f';
  ctx.fillRect(sx, sy, sw, sh);
  const mode = o.mode || 'map';
  if (mode === 'map') {
    // streets
    ctx.strokeStyle = 'rgba(220,232,245,0.13)';
    ctx.lineWidth = Math.max(3, w * 0.02);
    const stepS = w * 0.21;
    for (let gx = sx + stepS * 0.4; gx < sx + sw; gx += stepS) {
      ctx.beginPath(); ctx.moveTo(gx, sy); ctx.lineTo(gx, sy + sh); ctx.stroke();
    }
    for (let gy = sy + stepS * 0.65; gy < sy + sh; gy += stepS) {
      ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(sx + sw, gy); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(220,232,245,0.09)';
    ctx.lineWidth = Math.max(4, w * 0.028);
    ctx.beginPath(); ctx.moveTo(sx, sy + sh * 0.82); ctx.lineTo(sx + sw, sy + sh * 0.28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + sw * 0.18, sy + sh); ctx.lineTo(sx + sw * 0.78, sy); ctx.stroke();
    // park block
    ctx.fillStyle = 'rgba(96,140,96,0.35)';
    rr(ctx, sx + sw * 0.08, sy + sh * 0.1, sw * 0.3, sh * 0.16, 8);
    ctx.fill();
    // route
    const routeK = o.routeK ?? 1;
    if (routeK > 0.002) {
      ctx.save();
      ctx.globalAlpha *= clamp(routeK);
      ctx.strokeStyle = o.color || '#7cc6fe';
      ctx.lineWidth = Math.max(4, w * 0.026);
      ctx.lineCap = 'round';
      ctx.setLineDash([w * 0.05, w * 0.035]);
      ctx.lineDashOffset = -t * 26;
      ctx.beginPath();
      ctx.moveTo(sx + sw * 0.14, sy + sh * 0.86);
      ctx.lineTo(sx + sw * 0.42, sy + sh * 0.86);
      ctx.lineTo(sx + sw * 0.42, sy + sh * 0.55);
      ctx.lineTo(sx + sw * 0.66, sy + sh * 0.55);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx + sw * 0.14, sy + sh * 0.86, w * 0.028, 0, K.TAU);
      ctx.fill();
      ctx.restore();
    }
    // accuracy disc + pin at the route end
    const px = sx + sw * 0.66;
    const py = sy + sh * 0.55;
    accuracyDisc(K, px, py, w * 0.16, (o.discK ?? 1) * clamp(k), o.color || '#7cc6fe');
    pin(K, px, py - w * 0.02, w * 0.3, o.color || '#e4574c', o.pinK ?? 1);
    // scale bar: what 100 metres looks like on this map
    ctx.strokeStyle = 'rgba(232,236,242,0.7)';
    ctx.lineWidth = 3;
    const scX = sx + sw * 0.08;
    const scY = sy + sh * 0.94;
    ctx.beginPath();
    ctx.moveTo(scX, scY);
    ctx.lineTo(scX + sw * 0.3, scY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(scX, scY - 7);
    ctx.lineTo(scX, scY + 7);
    ctx.moveTo(scX + sw * 0.15, scY - 5);
    ctx.lineTo(scX + sw * 0.15, scY + 5);
    ctx.moveTo(scX + sw * 0.3, scY - 7);
    ctx.lineTo(scX + sw * 0.3, scY + 7);
    ctx.stroke();
    K.mono('100 M', scX + sw * 0.15, scY - 14, Math.max(12, w * 0.045), 'rgba(232,236,242,0.75)', { align: 'center', ls: 1 });
    // compass rose
    const cxx = sx + sw * 0.85;
    const cyy = sy + sh * 0.13;
    ctx.strokeStyle = 'rgba(232,236,242,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cxx, cyy, w * 0.055, 0, K.TAU); ctx.stroke();
    ctx.fillStyle = o.color || '#7cc6fe';
    ctx.beginPath();
    ctx.moveTo(cxx, cyy - w * 0.045);
    ctx.lineTo(cxx + w * 0.02, cyy + w * 0.01);
    ctx.lineTo(cxx - w * 0.02, cyy + w * 0.01);
    ctx.closePath();
    ctx.fill();
    K.mono('U', cxx, cyy - w * 0.085, Math.max(13, w * 0.05), 'rgba(232,236,242,0.85)', { align: 'center', ls: 0 });
  } else if (mode === 'calc') {
    const rows = o.rows || [
      ['SELISIH WAKTU', '#e8ecf2'],
      ['CAHAYA', '#7cc6fe'],
      ['JARAK', '#2fbf87'],
    ];
    const rw = sw * 0.8;
    const rx0 = sx + (sw - rw) / 2;
    let ry = sy + sh * 0.16;
    rows.forEach(([txt, col], i) => {
      const rk = clamp((o.calcK ?? 1) * (1.3 - i * 0.3));
      ctx.save();
      ctx.globalAlpha *= rk;
      rr(ctx, rx0, ry, rw, sh * 0.13, 12);
      ctx.fillStyle = 'rgba(232,236,242,0.06)';
      ctx.fill();
      ctx.strokeStyle = K.rgba(col, 0.6);
      ctx.lineWidth = 2;
      ctx.stroke();
      K.disp(txt, sx + sw / 2, ry + sh * 0.083, K.fit(txt, rw - 28, w * 0.145, 800), col, { align: 'center', weight: 800 });
      ctx.restore();
      if (i < rows.length - 1) {
        const myY = ry + sh * 0.13 + sh * 0.035;
        if (i === 0) mulX(K, sx + sw / 2, myY, w * 0.07, 'rgba(232,236,242,0.8)', rk);
        else {
          ctx.save();
          ctx.globalAlpha *= rk;
          ctx.strokeStyle = 'rgba(232,236,242,0.8)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(sx + sw / 2 - w * 0.04, myY + w * 0.03);
          ctx.lineTo(sx + sw / 2, myY - w * 0.03);
          ctx.lineTo(sx + sw / 2 + w * 0.04, myY + w * 0.03);
          ctx.stroke();
          ctx.restore();
        }
      }
      ry += sh * 0.2;
    });
  } else if (mode === 'clock') {
    clockFace(K, 0, -h * 0.06, w * 0.34, 1, t, { offset: o.skew ?? 0, mini: true });
    K.mono('JAM HP', 0, h * 0.2, w * 0.075, 'rgba(232,236,242,0.8)', { align: 'center', ls: 3 });
    K.mono(o.skewLabel || '', 0, h * 0.265, w * 0.06, '#e4574c', { align: 'center', ls: 2 });
  }
  // status bar: signal bars + battery
  K.bars(sx + sw * 0.06, sy + sh * 0.045, w * 0.07, o.noSignal ? 0 : (o.bars ?? 4), o.color || '#7cc6fe', 1, { n: 4, w: w * 0.022, gap: w * 0.012 });
  ctx.strokeStyle = 'rgba(232,236,242,0.65)';
  ctx.lineWidth = 2;
  rr(ctx, sx + sw * 0.8, sy + sh * 0.018, w * 0.11, w * 0.05, 3);
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,236,242,0.75)';
  ctx.fillRect(sx + sw * 0.81, sy + sh * 0.026, w * 0.075, w * 0.034);
  // glass reflection
  const rf = ctx.createLinearGradient(sx, sy, sx + sw * 0.55, sy + sh);
  rf.addColorStop(0, 'rgba(255,255,255,0.10)');
  rf.addColorStop(0.35, 'rgba(255,255,255,0.02)');
  rf.addColorStop(0.6, 'rgba(255,255,255,0)');
  ctx.fillStyle = rf;
  ctx.fillRect(sx, sy, sw, sh);
  ctx.restore();
  // speaker grille dots along the bottom bezel
  ctx.fillStyle = 'rgba(220,232,245,0.5)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(-w * 0.1 + i * w * 0.04, h / 2 - h * 0.022, Math.max(1.6, w * 0.008), 0, K.TAU);
    ctx.fill();
  }
  // punch-hole selfie camera, top-left of the screen
  ctx.fillStyle = '#0a0e13';
  ctx.beginPath();
  ctx.arc(-w * 0.38, -h * 0.44, Math.max(3.5, w * 0.02), 0, K.TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(140,180,230,0.9)';
  ctx.beginPath();
  ctx.arc(-w * 0.38, -h * 0.44, Math.max(1.6, w * 0.009), 0, K.TAU);
  ctx.fill();
  // antenna band lines across the metal frame
  ctx.strokeStyle = 'rgba(220,232,245,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 2, -h * 0.3);
  ctx.lineTo(w / 2 - 2, -h * 0.3);
  ctx.moveTo(-w / 2 + 2, h * 0.34);
  ctx.lineTo(w / 2 - 2, h * 0.34);
  ctx.stroke();
  // charging port on the bottom edge
  rr(ctx, -w * 0.07, h / 2 - 3, w * 0.14, 6, 3);
  ctx.fillStyle = '#05070a';
  ctx.fill();
  // notch + home indicator
  rr(ctx, -w * 0.16, -h / 2 + h * 0.018, w * 0.32, h * 0.026, h * 0.013);
  ctx.fillStyle = '#0a0e13';
  ctx.fill();
  ctx.fillStyle = 'rgba(232,236,242,0.5)';
  rr(ctx, -w * 0.18, h / 2 - h * 0.045, w * 0.36, 4, 2);
  ctx.fill();
  ctx.restore();
}

/* ── Geometry helpers ──────────────────────────────────────────────────── */

/**
 * A wireframe sphere: translucent fill, limb, three meridian ellipses, latitude
 * chords and a dashed equator that slowly marches. o.anchor (degrees) marks one
 * point on the surface where the receiver sits.
 */
export function sphereWire(K, x, y, r, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.fillStyle = K.rgba(color, o.fillA ?? 0.10);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.clip();
  // meridians
  ctx.strokeStyle = K.rgba(color, 0.4);
  ctx.lineWidth = 2;
  for (const f of [0.34, 0.68]) {
    ctx.beginPath();
    ctx.ellipse(x, y, r * f, r, 0, 0, K.TAU);
    ctx.stroke();
  }
  // latitudes
  for (const f of [-0.55, -0.28, 0.28, 0.55]) {
    const yy = y + f * r;
    const half = Math.sqrt(Math.max(0.01, r * r - (f * r) * (f * r)));
    ctx.beginPath();
    ctx.ellipse(x, yy, half, r * 0.14, 0, 0, K.TAU);
    ctx.stroke();
  }
  // marching dashed equator
  ctx.strokeStyle = K.rgba(color, 0.65);
  ctx.lineWidth = 2.5;
  ctx.setLineDash([16, 12]);
  ctx.lineDashOffset = -(t * 24) % 28;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.18, 0, 0, K.TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  // top light
  const hl = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.1);
  hl.addColorStop(0, 'rgba(255,255,255,0.14)');
  hl.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
  ctx.strokeStyle = K.rgba(color, 0.9);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.stroke();
  if (o.anchor !== undefined) {
    const a = (o.anchor * Math.PI) / 180;
    const ax = x + Math.cos(a) * r;
    const ay = y + Math.sin(a) * r * 0.9;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ax, ay, Math.max(4, r * 0.035), 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = K.rgba(color, 0.9);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ax, ay, Math.max(10, r * 0.09), 0, K.TAU);
    ctx.stroke();
  }
  ctx.restore();
}

/** The lens where two spheres intersect: a bright ellipse ring. */
export function lensRing(K, x, y, rx, ry, rot, k, t, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = K.rgba(color, 0.95);
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 12]);
  ctx.lineDashOffset = -t * 20;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, K.TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = K.rgba(color, 0.3);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 0.8, ry * 0.8, 0, 0, K.TAU);
  ctx.stroke();
  ctx.restore();
}

/** A candidate solution point: white core, coloured ring, soft halo. */
export function solutionPoint(K, x, y, r, k, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k) * (o.alpha ?? 1);
  glow(K, x, y, r * 3.4, color, 0.28);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, K.TAU);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, r * 0.4);
  ctx.beginPath();
  ctx.arc(x, y, r * 1.9, 0, K.TAU);
  ctx.stroke();
  ctx.restore();
}

/* ── Clocks ────────────────────────────────────────────────────────────── */

/**
 * An analogue clock face. o.base shifts all hands (the reading); t runs the
 * second hand at display speed. o.offset adds a constant skew in the same units:
 * two clocks with different offsets visibly disagree.
 */
export function clockFace(K, x, y, r, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const off = (o.offset ?? 0) * (Math.PI * 2);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y);
  // bezel shadow + rim
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.arc(4, 7, r, 0, K.TAU);
  ctx.fill();
  const bgf = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.15, 0, 0, r);
  bgf.addColorStop(0, '#1b2330');
  bgf.addColorStop(0.7, '#121822');
  bgf.addColorStop(1, '#0d1219');
  ctx.fillStyle = bgf;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, K.TAU);
  ctx.fill();
  ctx.strokeStyle = STEEL;
  ctx.lineWidth = Math.max(2, r * 0.03);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,216,236,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.93, 0, K.TAU);
  ctx.stroke();
  // ticks from the catalogue
  for (let i = 0; i < 60; i++) {
    const [ux, uy] = CLOCK_TICKS[i];
    const big = i % 5 === 0;
    const r0 = r * (big ? 0.74 : 0.82);
    const r1 = r * 0.9;
    ctx.strokeStyle = big ? 'rgba(240,246,252,0.95)' : 'rgba(220,232,245,0.45)';
    ctx.lineWidth = big ? Math.max(2.5, r * 0.035) : Math.max(1.2, r * 0.018);
    ctx.beginPath();
    ctx.moveTo(ux * r0, uy * r0);
    ctx.lineTo(ux * r1, uy * r1);
    ctx.stroke();
  }
  if (!o.mini && r > 90) {
    const nums = [[12, 0, -0.62], [3, 0.62, 0], [6, 0, 0.68], [9, -0.62, 0]];
    for (const [n, fx, fy] of nums) {
      K.mono(String(n), fx * r * 1.02, fy * r + r * 0.07, r * 0.2, 'rgba(232,236,242,0.9)', { align: 'center', ls: 0 });
    }
  }
  // luminous pip at twelve and a fine minute dot track
  ctx.fillStyle = o.secColor || '#e4574c';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.6);
  ctx.lineTo(r * 0.055, -r * 0.68);
  ctx.lineTo(-r * 0.055, -r * 0.68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(220,232,245,0.35)';
  for (let i = 0; i < 12; i++) {
    const a3 = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.sin(a3) * r * 0.66, -Math.cos(a3) * r * 0.66, Math.max(1.4, r * 0.014), 0, K.TAU);
    ctx.fill();
  }
  const hand = (ang, len, lw, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-Math.sin(ang) * len * 0.18, Math.cos(ang) * len * 0.18);
    ctx.lineTo(Math.sin(ang) * len, -Math.cos(ang) * len);
    ctx.stroke();
  };
  const sec = t * (Math.PI * 2) / 24 + off;
  const min = t * (Math.PI * 2) / 240 + off * 0.4;
  const hr = t * (Math.PI * 2) / 2880 + off * 0.1 + 1.1;
  hand(hr, r * 0.52, Math.max(3, r * 0.045), '#dfe7f2');
  hand(min, r * 0.74, Math.max(2, r * 0.03), '#aebfd6');
  hand(sec, r * 0.84, Math.max(1.6, r * 0.016), o.secColor || '#e4574c');
  ctx.fillStyle = '#e8ecf2';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3, r * 0.05), 0, K.TAU);
  ctx.fill();
  ctx.restore();
}

/**
 * A caesium fountain clock sketch: a glass tube with coils, the atom fountain
 * arcing through it and three orbit rings turning around the nucleus.
 */
export function atomicTower(K, x, y, hgt, k, t, color) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y);
  const w = hgt * 0.34;
  // base unit
  rr(ctx, -w * 0.72, -hgt * 0.06, w * 1.44, hgt * 0.13, 10);
  ctx.fillStyle = '#232c38';
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,208,230,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(232,236,242,0.25)';
  for (let i = 0; i < 4; i++) ctx.fillRect(-w * 0.55 + i * w * 0.3, -hgt * 0.015, w * 0.16, 5);
  // glass tube
  rr(ctx, -w / 2, -hgt, w, hgt * 0.94, w * 0.16);
  ctx.save();
  ctx.clip();
  const gg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  gg.addColorStop(0, 'rgba(170,200,230,0.20)');
  gg.addColorStop(0.5, 'rgba(170,200,230,0.05)');
  gg.addColorStop(1, 'rgba(170,200,230,0.16)');
  ctx.fillStyle = gg;
  ctx.fillRect(-w / 2, -hgt, w, hgt * 0.94);
  // coil windings in the lower third
  ctx.strokeStyle = K.rgba(color, 0.7);
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const yy = -hgt * 0.12 - i * hgt * 0.045;
    ctx.beginPath();
    ctx.moveTo(-w * 0.42, yy);
    ctx.lineTo(w * 0.42, yy);
    ctx.stroke();
  }
  // the fountain arc
  ctx.strokeStyle = K.rgba(color, 0.55);
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 7]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.moveTo(0, -hgt * 0.08);
  ctx.quadraticCurveTo(w * 0.34, -hgt * 0.62, 0, -hgt * 0.8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  rr(ctx, -w / 2, -hgt, w, hgt * 0.94, w * 0.16);
  ctx.strokeStyle = 'rgba(210,228,246,0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // nucleus with turning orbit rings
  const nx = 0;
  const ny = -hgt * 0.56;
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(nx, ny);
    ctx.rotate(i * Math.PI * 0.42 + t * 0.35 * (i % 2 ? -1 : 1));
    ctx.strokeStyle = K.rgba(color, 0.75);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.52, w * 0.2, 0, 0, K.TAU);
    ctx.stroke();
    const ea = t * 2.2 * (i % 2 ? -1 : 1) + i * 2.1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(Math.cos(ea) * w * 0.52, Math.sin(ea) * w * 0.2, 4.5, 0, K.TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(nx, ny, 7, 0, K.TAU);
  ctx.fill();
  ctx.restore();
}

/** The gravity well: a smooth dip curve with faint depth rings. */
export function gravityWell(K, x, y, w, h, k, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.strokeStyle = 'rgba(220,232,245,0.14)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const yy = y - (h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
  }
  const dip = (u) => {
    const d = u - 0.5;
    return Math.exp(-d * d * 9);
  };
  const grad = ctx.createLinearGradient(x, y - h, x, y);
  grad.addColorStop(0, K.rgba(color, 0));
  grad.addColorStop(1, K.rgba(color, 0.20));
  ctx.beginPath();
  ctx.moveTo(x, y - h * 0.92);
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    ctx.lineTo(x + u * w, y - h * 0.92 + dip(u) * h * 0.78);
  }
  ctx.lineTo(x + w, y);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = K.rgba(color, 0.9);
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - h * 0.92);
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    ctx.lineTo(x + u * w, y - h * 0.92 + dip(u) * h * 0.78);
  }
  ctx.stroke();
  ctx.restore();
}

/* ── Charts, cards and sky diagrams ────────────────────────────────────── */

/**
 * The error that accumulates when the relativistic offset is left uncorrected:
 * a straight line from 0 to `total` over 24 hours, filling with k.
 */
export function errorChart(K, x, y, w, h, k, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr, lerp } = K;
  const total = o.total ?? 38;
  const unit = o.unit || 'MIKRODETIK';
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 24);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = 'rgba(11,13,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,236,242,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  K.mono(o.label || 'AKUMULASI ERROR', x + 36, y + 44, 21, 'rgba(232,236,242,0.85)', { ls: 2 });
  K.mono(`${total} ${unit}/HARI`, x + w - 36, y + 44, 21, color, { align: 'right', ls: 2 });
  const gx0 = x + 52;
  const gx1 = x + w - 40;
  const gy1 = y + h - 58;
  const gy0 = y + 78;
  // grid
  ctx.strokeStyle = 'rgba(220,232,245,0.10)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 4; i++) {
    const yy = lerp(gy0, gy1, i / 4);
    ctx.beginPath();
    ctx.moveTo(gx0, yy);
    ctx.lineTo(gx1, yy);
    ctx.stroke();
  }
  // axes
  ctx.strokeStyle = 'rgba(220,232,245,0.35)';
  ctx.beginPath();
  ctx.moveTo(gx0, gy0);
  ctx.lineTo(gx0, gy1);
  ctx.lineTo(gx1, gy1);
  ctx.stroke();
  const draw = clamp(k * 1.35);
  const N = 48;
  const ptAt = (u) => [lerp(gx0, gx1, u), lerp(gy1, gy0, u)];
  // area under the line
  ctx.beginPath();
  ctx.moveTo(gx0, gy1);
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * draw;
    const [px, py] = ptAt(u);
    ctx.lineTo(px, py);
  }
  ctx.lineTo(lerp(gx0, gx1, draw), gy1);
  ctx.closePath();
  const ag = ctx.createLinearGradient(0, gy0, 0, gy1);
  ag.addColorStop(0, K.rgba(color, 0.30));
  ag.addColorStop(1, K.rgba(color, 0.02));
  ctx.fillStyle = ag;
  ctx.fill();
  // the line itself
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  for (let i = 0; i <= N; i++) {
    const u = (i / N) * draw;
    const [px, py] = ptAt(u);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // hourly dots
  for (let hh = 0; hh <= 24; hh += 4) {
    const u = hh / 24;
    if (u > draw) break;
    const [px, py] = ptAt(u);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, K.TAU);
    ctx.fill();
  }
  if (draw >= 1) {
    const [ex, ey] = ptAt(1);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ex, ey, 10, 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  K.mono('0', gx0 - 6, gy1 + 26, 19, 'rgba(232,236,242,0.6)', { ls: 1 });
  K.mono('24 JAM', gx1, gy1 + 26, 19, 'rgba(232,236,242,0.6)', { align: 'right', ls: 1 });
  ctx.restore();
}

/** A tuning dial: a ruled track with a needle parked at frac (0..1). */
export function freqDial(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr, lerp } = K;
  const frac = o.frac ?? 0.5;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x, y - 13, w, 26, 13);
  ctx.fillStyle = 'rgba(220,232,245,0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,245,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const tx = x + 14 + u * (w - 28);
    const th = i % 10 === 0 ? 20 : i % 5 === 0 ? 14 : 8;
    ctx.strokeStyle = K.rgba(color, 0.65);
    ctx.lineWidth = i % 10 === 0 ? 3 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tx, y - th);
    ctx.lineTo(tx, y - 4);
    ctx.stroke();
  }
  const nx = x + 14 + frac * (w - 28);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(nx, y - 34);
  ctx.lineTo(nx, y + 26);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(nx - 11, y - 34);
  ctx.lineTo(nx + 11, y - 34);
  ctx.lineTo(nx, y - 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * A floating data packet card (the navigation message): title plus rows of
 * bit cells. o.bits seeds the pattern; lit cells take the accent colour.
 */
export function dataPacket(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const rows = o.rows || ['EPHEMERIS', 'ALMANAK', 'JAM', 'STATUS'];
  const rh = 56;
  const h = 78 + rows.length * rh;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 18);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = 'rgba(9,13,19,0.94)';
  ctx.fill();
  ctx.strokeStyle = K.rgba(color, 0.55);
  ctx.lineWidth = 2;
  ctx.stroke();
  K.mono(o.title || 'PESAN NAVIGASI - 50 BIT/DETIK', x + 28, y + 40, 20, '#ffffff', { ls: 2 });
  rows.forEach((lab, ri) => {
    const ry = y + 66 + ri * rh;
    K.mono(lab, x + 28, ry + 24, 20, 'rgba(200,214,232,0.75)', { ls: 2 });
    const bw = 26;
    const bh = 16;
    const labW = K.measure(lab, 700, 20, K.MONO, 2);
    const bitsX = x + Math.max(208, 28 + labW + 24);
    const n = Math.max(0, Math.floor((x + w - bitsX - 22 + (bw + 7)) / (bw + 7)));
    for (let i = 0; i < n; i++) {
      const seed = Math.sin(ri * 12.9 + i * 78.2 + (o.bits || 0) * 3.7) * 43758.5;
      const on = (seed - Math.floor(seed)) > (o.duty ?? 0.5);
      rr(ctx, bitsX + i * (bw + 7), ry + 10, bw, bh, 4);
      ctx.fillStyle = on ? K.rgba(color, 0.85) : 'rgba(220,232,245,0.14)';
      ctx.fill();
    }
    void t;
  });
  ctx.restore();
}

/** Ionosphere shells over a limb: three translucent bands stepping outward. */
export function ionosphere(K, cx, cy, r, k, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  for (let i = 0; i < 3; i++) {
    const rr2 = r * (1.10 + i * 0.085);
    ctx.strokeStyle = K.rgba(color, 0.30 - i * 0.07);
    ctx.lineWidth = r * 0.055;
    ctx.beginPath();
    ctx.arc(cx, cy, rr2, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ctx.strokeStyle = K.rgba(color, 0.5);
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.02, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/**
 * The visibility fan above a horizon point: mostly ground arc, a translucent
 * wedge to the sky and dashed rays toward o.sats = [[x, y], ...].
 */
export function horizonFan(K, ox, oy, sats, k, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  if (sats.length >= 2) {
    const a1 = Math.atan2(sats[0][1] - oy, sats[0][0] - ox);
    const a2 = Math.atan2(sats[sats.length - 1][1] - oy, sats[sats.length - 1][0] - ox);
    ctx.fillStyle = K.rgba(color, 0.07);
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.arc(ox, oy, o.fanR ?? 760, a1, a2, a2 < a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = K.rgba(color, 0.55);
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 10]);
  for (const [sx, sy] of sats) {
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(sx, sy);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

/** The one-way diagram: a solid stream down, a dashed return struck through. */
export function oneWay(K, x1, y1, x2, y2, k, t, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  signalBeam(K, x1, y1, x2, y2, k, t, color, { bend: 26, lw: 5, head: 26 });
  // dashed return, offset below
  const off = 64;
  ctx.strokeStyle = 'rgba(220,232,245,0.4)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 12]);
  ctx.lineDashOffset = t * 40;
  ctx.beginPath();
  ctx.moveTo(x2, y2 + off);
  ctx.lineTo(x1, y1 + off);
  ctx.stroke();
  ctx.setLineDash([]);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + off;
  ctx.strokeStyle = '#e4574c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(mx - 26, my - 26);
  ctx.lineTo(mx + 26, my + 26);
  ctx.moveTo(mx + 26, my - 26);
  ctx.lineTo(mx - 26, my + 26);
  ctx.stroke();
  ctx.restore();
}

/* ── City map panel ────────────────────────────────────────────────────── */

/**
 * A street-map panel drawn in detail: city blocks with flat-roof buildings of
 * seeded heights, major/minor roads with centre dashes, a river bend, a park,
 * a route line, a pin and its accuracy disc. o.u stages pin/disc/route (0..1).
 */
export function cityMap(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr, lerp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 4, y + 10, w, h, 22);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fill();
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#141c26';
  ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 22);
  ctx.clip();
  // ground blocks
  ctx.fillStyle = 'rgba(220,232,245,0.035)';
  ctx.fillRect(x, y, w, h);
  // river bend along the west edge
  ctx.strokeStyle = 'rgba(110,160,210,0.5)';
  ctx.lineWidth = Math.max(10, w * 0.028);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.06, y);
  ctx.bezierCurveTo(x + w * 0.16, y + h * 0.3, x - w * 0.02, y + h * 0.55, x + w * 0.1, y + h * 0.82);
  ctx.lineTo(x + w * 0.14, y + h);
  ctx.stroke();
  // park
  ctx.fillStyle = 'rgba(90,140,92,0.5)';
  rr(ctx, x + w * 0.62, y + h * 0.08, w * 0.3, h * 0.2, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(60,100,64,0.8)';
  for (let i = 0; i < 9; i++) {
    const tx = x + w * (0.66 + (i % 3) * 0.09) + Math.sin(i * 7.3) * 8;
    const ty = y + h * (0.12 + Math.floor(i / 3) * 0.055);
    ctx.beginPath();
    ctx.arc(tx, ty, w * 0.014, 0, K.TAU);
    ctx.fill();
  }
  // buildings: seeded blocks between the street grid
  const cols = 7;
  const rowsN = 6;
  const cw = w / cols;
  const chh = h / rowsN;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rowsN; j++) {
      const bx = x + i * cw + cw * 0.16;
      const by = y + j * chh + chh * 0.16;
      const bw = cw * 0.68;
      const bh = chh * 0.68;
      const seed = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453;
      const rnd = seed - Math.floor(seed);
      if (rnd < 0.18) continue;
      const shade = 0.10 + rnd * 0.14;
      rr(ctx, bx + 3, by + 5, bw, bh, 5);
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.fill();
      rr(ctx, bx, by, bw, bh, 5);
      ctx.fillStyle = `rgba(190,206,226,${shade.toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = 'rgba(210,226,245,0.18)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // roof unit + window dots on taller blocks
      if (rnd > 0.62) {
        ctx.fillStyle = 'rgba(220,232,245,0.16)';
        ctx.fillRect(bx + bw * 0.18, by + bh * 0.18, bw * 0.3, bh * 0.22);
        ctx.fillStyle = 'rgba(255,216,150,0.5)';
        ctx.fillRect(bx + bw * 0.6, by + bh * 0.55, 3.5, 3.5);
        ctx.fillRect(bx + bw * 0.72, by + bh * 0.3, 3.5, 3.5);
        // rooftop water tank and AC boxes
        ctx.fillStyle = 'rgba(200,216,232,0.28)';
        ctx.beginPath();
        ctx.arc(bx + bw * 0.3, by + bh * 0.62, Math.max(3, bw * 0.1), 0, K.TAU);
        ctx.fill();
        ctx.fillRect(bx + bw * 0.52, by + bh * 0.12, bw * 0.2, bh * 0.14);
        ctx.fillRect(bx + bw * 0.14, by + bh * 0.4, bw * 0.16, bh * 0.12);
      }
    }
  }
  // streets: minor grid, then two majors with centre dashes
  ctx.strokeStyle = 'rgba(220,232,245,0.13)';
  ctx.lineWidth = Math.max(3, w * 0.008);
  for (let i = 1; i < cols; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * cw, y);
    ctx.lineTo(x + i * cw, y + h);
    ctx.stroke();
  }
  for (let j = 1; j < rowsN; j++) {
    ctx.beginPath();
    ctx.moveTo(x, y + j * chh);
    ctx.lineTo(x + w, y + j * chh);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(232,238,248,0.34)';
  ctx.lineWidth = Math.max(6, w * 0.016);
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.5, y + h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,26,36,0.8)';
  ctx.lineWidth = 2;
  ctx.setLineDash([16, 14]);
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.5, y);
  ctx.lineTo(x + w * 0.5, y + h);
  ctx.stroke();
  ctx.setLineDash([]);
  // street name labels
  K.mono(o.streetA || 'JL. ANGKASA', x + w * 0.53, y + h * 0.47, 17, 'rgba(232,236,242,0.55)', { ls: 2 });
  K.mono(o.streetB || 'JL. ORBITAL', x + w * 0.05, y + h * 0.46, 17, 'rgba(232,236,242,0.55)', { ls: 2 });
  // traffic flow: tiny moving dashes along the two avenues
  ctx.fillStyle = 'rgba(255,214,150,0.75)';
  for (let i = 0; i < 14; i++) {
    const uFlow = ((t * 0.06 + i * 0.073) % 1 + 1) % 1;
    const fx2 = x + uFlow * w;
    const fy2 = y + h * 0.5 + (i % 2 ? -7 : 7);
    ctx.beginPath();
    ctx.arc(fx2, fy2, 3.2, 0, K.TAU);
    ctx.fill();
    const uFlow2 = ((t * 0.045 + i * 0.091) % 1 + 1) % 1;
    const gy3 = y + uFlow2 * h;
    const gx3 = x + w * 0.5 + (i % 2 ? -7 : 7);
    ctx.beginPath();
    ctx.arc(gx3, gy3, 3.2, 0, K.TAU);
    ctx.fill();
  }
  // route
  const routeU = clamp(o.routeU ?? 1);
  if (routeU > 0.002) {
    ctx.save();
    ctx.globalAlpha *= routeU;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(5, w * 0.014);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.setLineDash([w * 0.028, w * 0.02]);
    ctx.lineDashOffset = -t * 30;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.1, y + h * 0.86);
    ctx.lineTo(x + w * 0.5, y + h * 0.86);
    ctx.lineTo(x + w * 0.5, y + h * 0.5);
    ctx.lineTo(x + w * 0.78, y + h * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + w * 0.1, y + h * 0.86, w * 0.016, 0, K.TAU);
    ctx.fill();
    ctx.restore();
  }
  // pin + accuracy disc at the route end
  const px = x + w * 0.78;
  const py = y + h * 0.5;
  accuracyDisc(K, px, py, Math.max(26, w * (o.discR ?? 0.09)), clamp(o.discU ?? 1) * clamp(k), color);
  if ((o.pinU ?? 1) > 0.002) pin(K, px, py - 6, Math.max(46, w * 0.13), o.pinColor || '#e4574c', o.pinU ?? 1);
  ctx.restore();
  // panel frame + mono caption
  rr(ctx, x, y, w, h, 22);
  ctx.strokeStyle = 'rgba(220,232,245,0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (o.label) K.mono(o.label, x + 24, y - 14, 19, 'rgba(232,236,242,0.65)', { ls: 2 });
  void lerp;
  ctx.restore();
}

/* ── GNSS receiver chip ────────────────────────────────────────────────── */

/**
 * The receiver chip, magnified: moulded body with pin rows on two sides, laser
 * marking lines, a die window with meander antenna traces and fine bonding wires.
 * This is the part of the phone that turns arrival times into a position.
 */
export function gnssChip(K, x, y, s, k, t, color) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.translate(x, y);
  // drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  rr(ctx, -s * 0.46, -s * 0.4, s * 0.94, s * 0.94, s * 0.08);
  ctx.fill();
  // pins
  ctx.fillStyle = '#9aa9bc';
  const np = 9;
  for (let i = 0; i < np; i++) {
    const py = -s * 0.42 + (s * 0.84 * i) / (np - 1);
    rr(ctx, -s * 0.58, py - s * 0.022, s * 0.14, s * 0.044, 3);
    ctx.fill();
    rr(ctx, s * 0.44, py - s * 0.022, s * 0.14, s * 0.044, 3);
    ctx.fill();
  }
  for (let i = 0; i < np; i++) {
    const px = -s * 0.42 + (s * 0.84 * i) / (np - 1);
    rr(ctx, px - s * 0.022, -s * 0.58, s * 0.044, s * 0.14, 3);
    ctx.fill();
    rr(ctx, px - s * 0.022, s * 0.44, s * 0.044, s * 0.14, 3);
    ctx.fill();
  }
  // body
  const bd = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
  bd.addColorStop(0, '#2a323e');
  bd.addColorStop(0.55, '#1b212b');
  bd.addColorStop(1, '#12161e');
  rr(ctx, -s * 0.47, -s * 0.47, s * 0.94, s * 0.94, s * 0.07);
  ctx.fillStyle = bd;
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,216,236,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // pin-1 dot
  ctx.fillStyle = 'rgba(232,236,242,0.8)';
  ctx.beginPath();
  ctx.arc(-s * 0.34, -s * 0.34, s * 0.035, 0, K.TAU);
  ctx.fill();
  // laser markings
  ctx.fillStyle = 'rgba(220,232,245,0.55)';
  ctx.fillRect(-s * 0.3, s * 0.3, s * 0.34, s * 0.028);
  ctx.fillRect(-s * 0.3, s * 0.36, s * 0.24, s * 0.028);
  ctx.fillRect(-s * 0.3, s * 0.42, s * 0.28, s * 0.028);
  // die window
  const dw = s * 0.52;
  rr(ctx, -dw / 2, -dw / 2, dw, dw, s * 0.04);
  ctx.fillStyle = '#0d141d';
  ctx.fill();
  ctx.strokeStyle = K.rgba(color, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
  // meander antenna traces inside the die
  ctx.save();
  rr(ctx, -dw / 2, -dw / 2, dw, dw, s * 0.04);
  ctx.clip();
  ctx.strokeStyle = K.rgba(color, 0.65);
  ctx.lineWidth = Math.max(1.6, s * 0.012);
  const step = dw / 7;
  for (let i = 0; i < 7; i++) {
    const yy = -dw / 2 + step * (i + 0.5);
    ctx.beginPath();
    ctx.moveTo(-dw * 0.36, yy);
    ctx.lineTo(dw * 0.36, yy);
    ctx.stroke();
  }
  for (let i = 0; i < 7; i++) {
    const xx = -dw / 2 + step * (i + 0.5);
    ctx.beginPath();
    ctx.moveTo(xx, -dw * 0.36);
    ctx.lineTo(xx, -dw * 0.36 + (i % 2 ? dw * 0.5 : dw * 0.72));
    ctx.stroke();
  }
  // bonding wires from die pads to the body edge
  ctx.strokeStyle = 'rgba(230,238,248,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const x1 = Math.cos(a) * dw * 0.42;
    const y1 = Math.sin(a) * dw * 0.42;
    const x2 = Math.cos(a) * s * 0.44;
    const y2 = Math.sin(a) * s * 0.44;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 - s * 0.03;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
  }
  // a travelling pulse across the die traces
  const pu = ((t * 0.5) % 1 + 1) % 1;
  ctx.fillStyle = K.rgba(color, 0.9);
  ctx.beginPath();
  ctx.arc(-dw * 0.36 + pu * dw * 0.72, -dw / 2 + step * 3.5, Math.max(3, s * 0.02), 0, K.TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/* ── Signal journey through the layers ─────────────────────────────────── */

/**
 * The layered path of one signal, drawn as a neat vertical stack:
 * satellite, empty space, ionosphere, troposphere, ground. The beam bends
 * slightly inside the ionosphere band. Layer labels sit on the right rail.
 */
export function signalJourney(K, x, y, w, h, k, t, color) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr, lerp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // vertical zones
  const zones = [
    ['RUANG HAMPA', 0.0, 0.34, 'rgba(220,232,245,0.03)'],
    ['IONOSFER', 0.34, 0.55, 'rgba(124,198,254,0.13)'],
    ['TROPOSFER', 0.55, 0.74, 'rgba(124,198,254,0.07)'],
    ['PERMUKAAN', 0.74, 1.0, 'rgba(96,140,96,0.16)'],
  ];
  for (const [lab, u0, u1, fill] of zones) {
    rr(ctx, x, y + u0 * h, w, (u1 - u0) * h, 10);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  // zone separators
  ctx.strokeStyle = 'rgba(220,232,245,0.22)';
  ctx.lineWidth = 1.6;
  for (const u of [0.34, 0.55, 0.74]) {
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(x + 8, y + u * h);
    ctx.lineTo(x + w - 8, y + u * h);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // drifting ionosphere particles in the band
  for (let i = 0; i < 26; i++) {
    const px = x + ((i * 137.5) % 1000) / 1000 * w;
    const py = y + h * (0.36 + (((i * 89) % 1000) / 1000) * 0.17) + Math.sin(t * 0.8 + i * 1.7) * 3;
    ctx.fillStyle = `rgba(160,205,250,${(0.18 + (i % 4) * 0.05).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, 2.2 + (i % 3), 0, K.TAU);
    ctx.fill();
  }
  // the beam: straight, then a small bend inside the ionosphere
  const bx = x + w * 0.3;
  const bendX = bx + w * 0.045;
  const topY = y + h * 0.06;
  const bendY = y + h * 0.46;
  const botY = y + h * 0.9;
  ctx.strokeStyle = K.rgba(color, 0.9);
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.setLineDash([16, 13]);
  ctx.lineDashOffset = -t * 85;
  ctx.beginPath();
  ctx.moveTo(bx, topY);
  ctx.lineTo(bendX, bendY);
  ctx.lineTo(bx + w * 0.02, botY);
  ctx.stroke();
  ctx.setLineDash([]);
  // arrowhead at the ground
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(bx + w * 0.02, botY + 16);
  ctx.lineTo(bx + w * 0.02 - 12, botY - 14);
  ctx.lineTo(bx + w * 0.02 + 12, botY - 14);
  ctx.closePath();
  ctx.fill();
  // travelling pulses along the path (piecewise by u)
  for (let i = 0; i < 3; i++) {
    const u = ((t * 0.3 + i / 3) % 1 + 1) % 1;
    let px;
    let py;
    if (u < 0.5) {
      const s2 = u * 2;
      px = lerp(bx, bendX, s2);
      py = lerp(topY, bendY, s2);
    } else {
      const s2 = (u - 0.5) * 2;
      px = lerp(bendX, bx + w * 0.02, s2);
      py = lerp(bendY, botY, s2);
    }
    ctx.fillStyle = K.rgba('#ffffff', 0.95);
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, K.TAU);
    ctx.fill();
  }
  // satellite at the top of the stack (sized to stay inside the frame)
  satellite(K, bx, y + h * 0.09, Math.max(64, w * 0.17), 0, 1, t, { phase: 2 });
  // receiver marker at the ground
  ctx.fillStyle = '#10151d';
  ctx.beginPath();
  ctx.ellipse(bx + w * 0.02, botY + 30, 26, 8, 0, 0, K.TAU);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(bx + w * 0.02, botY + 30, 6, 0, K.TAU);
  ctx.fill();
  // labels on the right rail
  const labY = [0.2, 0.45, 0.65, 0.86];
  const labs = ['RUANG HAMPA', 'IONOSFER', 'TROPOSFER', 'PERMUKAAN'];
  labs.forEach((lab, i) => {
    K.mono(lab, x + w * 0.62, y + labY[i] * h, 21, i === 1 ? color : 'rgba(220,232,245,0.75)', { ls: 2 });
  });
  ctx.restore();
}

/* ── Surface close-up ──────────────────────────────────────────────────── */

/**
 * A close-up of the surface: a great limb arc across the frame, contour rings
 * following the terrain, one road sweeping in and the receiver sitting on the
 * surface with the first faint shell of its distance sphere around it.
 */
export function surfaceCloseup(K, cx, cy, r, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // the limb: a huge circle whose top arc crosses the picture
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, K.TAU);
  ctx.clip();
  const sg = ctx.createLinearGradient(cx, cy - r, cx, cy + r * 0.4);
  sg.addColorStop(0, '#33506e');
  sg.addColorStop(0.5, '#22364c');
  sg.addColorStop(1, '#182635');
  ctx.fillStyle = sg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // terrain contour rings (seeded wobble, closed loops around two hills)
  const hill = (hx, hy, hr, seed2) => {
    for (let ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      const rr3 = (hr * ring) / 4;
      for (let i = 0; i <= 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const wob = 1 + 0.17 * Math.sin(a * 3 + seed2 + ring * 1.3) + 0.09 * Math.sin(a * 7 + seed2 * 2);
        const px2 = hx + Math.cos(a) * rr3 * wob;
        const py2 = hy + Math.sin(a) * rr3 * 0.62 * wob;
        if (i === 0) ctx.moveTo(px2, py2);
        else ctx.lineTo(px2, py2);
      }
      ctx.closePath();
      ctx.strokeStyle = ring === 2 ? 'rgba(150,180,150,0.5)' : 'rgba(150,180,150,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  };
  hill(cx - r * 0.34, cy - r * 0.16, r * 0.34, 1.4);
  hill(cx + r * 0.38, cy + r * 0.02, r * 0.26, 4.2);
  // a road sweeping toward the receiver
  ctx.strokeStyle = 'rgba(232,236,242,0.35)';
  ctx.lineWidth = Math.max(5, r * 0.016);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.85, cy + r * 0.3);
  ctx.bezierCurveTo(cx - r * 0.3, cy + r * 0.08, cx + r * 0.05, cy - r * 0.02, cx + r * 0.3, cy - r * 0.06);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,26,36,0.7)';
  ctx.lineWidth = 2;
  ctx.setLineDash([18, 16]);
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.85, cy + r * 0.3);
  ctx.bezierCurveTo(cx - r * 0.3, cy + r * 0.08, cx + r * 0.05, cy - r * 0.02, cx + r * 0.3, cy - r * 0.06);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  // limb line
  ctx.strokeStyle = 'rgba(200,222,248,0.6)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, K.TAU);
  ctx.stroke();
  // first shell of the distance sphere around the receiver
  const rx = o.rx ?? cx;
  const ry2 = o.ry ?? cy - r * 0.06;
  const shellK = o.shellK ?? 1;
  if (shellK > 0.002) {
    ctx.save();
    ctx.globalAlpha *= clamp(shellK);
    ctx.strokeStyle = K.rgba(color, 0.55);
    ctx.lineWidth = 2.5;
    ctx.setLineDash([14, 11]);
    ctx.lineDashOffset = -t * 18;
    ctx.beginPath();
    ctx.arc(rx, ry2, r * 0.42, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = K.rgba(color, 0.08);
    ctx.beginPath();
    ctx.arc(rx, ry2, r * 0.42, Math.PI * 1.05, Math.PI * 1.95);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/* ── Twin clocks: orbit vs surface ─────────────────────────────────────── */

/**
 * Two clocks side by side: one riding a short orbit arc (its hands gain on the
 * other), one standing on a ground line. o.skew is the accumulated offset.
 */
export function orbitClocks(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const skew = o.skew ?? 0.16;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const r = w * 0.19;
  const cxA = x + w * 0.27;
  const cyA = y - h16(w) * 0 + (o.arcY ?? 0);
  // orbit arc behind the space clock
  ctx.strokeStyle = K.rgba(color, 0.55);
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.arc(cxA, cyA + r * 1.9, w * 0.34, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.setLineDash([]);
  clockFace(K, cxA, cyA, r, 1, t, { offset: skew, secColor: color });
  const cxB = x + w * 0.75;
  // ground line under the surface clock
  ctx.strokeStyle = 'rgba(220,232,245,0.4)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cxB - r * 1.5, cyA + r * 1.3);
  ctx.lineTo(cxB + r * 1.5, cyA + r * 1.3);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,232,245,0.18)';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cxB + i * r * 0.5, cyA + r * 1.3);
    ctx.lineTo(cxB + i * r * 0.5 - 10, cyA + r * 1.52);
    ctx.stroke();
  }
  clockFace(K, cxB, cyA, r, 1, t, { offset: 0, secColor: '#aebfd6' });
  // speed streaks behind the orbit clock
  ctx.strokeStyle = K.rgba(color, 0.5);
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const yy = cyA - r * 0.4 + i * r * 0.42;
    const ln = (0.5 + 0.12 * Math.sin(t * 2 + i * 2.1)) * r;
    ctx.beginPath();
    ctx.moveTo(cxA - r * 1.25 - ln, yy);
    ctx.lineTo(cxA - r * 1.05, yy);
    ctx.stroke();
  }
  ctx.restore();
}

/** Local helper so orbitClocks can size its arc from the width alone. */
function h16(w) {
  return w * 0.3;
}

/**
 * A field of expanding wavefront rings from three broadcast sources, used where
 * several satellites shout at once. Phases are staggered so the sky never pulses
 * in lock-step.
 */
export function wavefrontField(K, srcs, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, lerp } = K;
  ctx.save();
  ctx.lineCap = 'round';
  srcs.forEach(([sx, sy, ang], si) => {
    for (let i = 0; i < (o.n ?? 3); i++) {
      const u = ((t * (o.speed ?? 0.4) + i / (o.n ?? 3) + si * 0.23) % 1 + 1) % 1;
      const r = lerp(o.r0 ?? 16, o.r1 ?? 150, u);
      ctx.strokeStyle = K.rgba(color, (1 - u) * 0.5 * clamp(k));
      ctx.lineWidth = 3 * (1 - u * 0.45);
      ctx.beginPath();
      ctx.arc(sx, sy, r, ang - 0.8, ang + 0.8);
      ctx.stroke();
    }
  });
  ctx.restore();
}

/* ── Constellation diagram (six planes) ────────────────────────────────── */

/**
 * The six-plane constellation as a labelled diagram: the Earth in the middle,
 * six tilted rings stepping outward, a letter chip on each ring, its satellite
 * count, and small satellites riding the rings. o.up (0..6) stages the planes
 * in one by one; o.showInclination adds the 55-degree axis indicator.
 */
export function orbitDiagram(K, cx, cy, scale, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const up = o.up ?? 6;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // inclination axis through the planet, tilted 55 degrees from vertical in picture space
  if (o.showInclination) {
    const ax = Math.cos(-0.61);
    const ay = Math.sin(-0.61);
    ctx.strokeStyle = K.rgba(color, 0.5);
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(cx - ax * scale * 1.28, cy - ay * scale * 1.28);
    ctx.lineTo(cx + ax * scale * 1.28, cy + ay * scale * 1.28);
    ctx.stroke();
    ctx.setLineDash([]);
    degArc(K, cx - ax * scale * 0.92, cy - ay * scale * 0.92, 17, color, 1);
    caps(K, '55 DERAJAT', cx - ax * scale * 0.92 - 12, cy - ay * scale * 0.92 - 34, 26, color, { align: 'right', weight: 800 });
  }
  PLANES.forEach((pl, pi) => {
    const pk = clamp(up - pi) * clamp(k);
    if (pk <= 0.002) return;
    const rx = scale * (0.62 + pi * 0.085);
    const ry = rx * pl.squash;
    orbitRing(K, cx, cy, rx, ry, pl.rot, pk, color, { lw: 2.4, phase: t });
    // letter chip + satellite count at the left end of the ring
    const [lx, ly] = ringPoint(cx, cy, rx, ry, pl.rot, Math.PI);
    chip(K, `BIDANG ${pl.name}`, lx - 8, ly, pk, color, { size: 19 });
    K.mono(`${pl.count} SATELIT`, lx - 8, ly + 34, 16, 'rgba(220,232,245,0.55)', { align: 'center', ls: 2 });
    // satellites riding this ring (catalogue phases)
    for (const sat of SATELLITES) {
      if (sat.plane !== pl.name) continue;
      const ang = ((sat.phase + t * 2.6) * Math.PI) / 180;
      const [sx, sy, front] = ringPoint(cx, cy, rx, ry, pl.rot, ang);
      const sk = pk * (front ? 1 : 0.55);
      satellite(K, sx, sy, scale * 0.085, pl.rot * 0.4 + Math.sin(ang) * 0.2, sk, t, { phase: sat.prn });
    }
  });
  // the Earth sits on top of the far halves: redraw a planet cap in the middle
  earth(K, cx, cy, scale * 0.34, clamp(k), t, { rot: t * 0.01, glowColor: color });
  ctx.restore();
}

/* ── Trilateration stage ───────────────────────────────────────────────── */

/**
 * The four-sphere intersection diagram, staged by o.stage (0..4, fractional):
 *  1: two spheres meet and leave a lens ring.
 *  2: a third sphere leaves two candidate points.
 *  3: the fourth sphere kills the sky point and keeps the surface point.
 *  4: a small skewed clock appears at the receiver (why the 4th sphere exists).
 * Satellites sit at the sphere centres; the receiver stands on a limb arc.
 */
export function trilatStage(K, cx, cy, R, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, lerp } = K;
  const stage = o.stage ?? 3;
  const P = [cx, cy + R * 0.45];
  const sats = [
    [cx - R * 1.18, cy - R * 0.3, 'PRN 12'],
    [cx + R * 1.18, cy - R * 0.3, 'PRN 07'],
    [cx + R * 1.05, cy + R * 0.34, 'PRN 23'],
    [cx - R * 1.05, cy + R * 0.3, 'PRN 31'],
  ];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const avgY = (sats[0][1] + sats[1][1]) / 2;
  const PWrong = [cx, 2 * avgY - P[1]];
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // limb arc the receiver stands on
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy - R * 2.6, R * 3.05, 0, Math.PI * 2);
  ctx.clip();
  const lg = ctx.createLinearGradient(cx, cy + R * 0.35, cx, cy + R * 2.2);
  lg.addColorStop(0, '#3d5a4a');
  lg.addColorStop(1, '#1d2c33');
  ctx.fillStyle = lg;
  ctx.fillRect(cx - R * 3.2, cy + R * 0.32, R * 6.4, R * 2.4);
  ctx.restore();
  ctx.strokeStyle = 'rgba(210,228,246,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy - R * 2.6, R * 3.05, Math.PI * 0.16, Math.PI * 0.84);
  ctx.stroke();
  // spheres, activated in order
  const act = (i) => clamp(stage - i);
  sats.forEach(([sx, sy], i) => {
    const a = act(i);
    if (a <= 0.002) return;
    const d = dist([sx, sy], P);
    const rr2 = d * (0.82 + 0.18 * a);
    sphereWire(K, sx, sy, rr2, a * clamp(k), t, i === 3 ? '#f2c14e' : color, { fillA: 0.08 + 0.04 * a });
  });
  // lens ring after the second sphere
  const lensA = clamp(stage - 1);
  if (lensA > 0.002) {
    const rx = Math.abs(P[1] - avgY);
    lensRing(K, cx, avgY, rx, rx * 0.34, 0, lensA * clamp(k) * (1 - clamp(stage - 2) * 0.6), t, color);
  }
  // candidate points after the third sphere
  const candA = clamp(stage - 2);
  if (candA > 0.002) {
    solutionPoint(K, P[0], P[1], 13, candA * clamp(k), '#ffffff');
    const wrongA = candA * (1 - clamp(stage - 3) * 0.85);
    solutionPoint(K, PWrong[0], PWrong[1], 11, wrongA * clamp(k), '#e4574c', { alpha: 0.85 });
    crossMark(K, PWrong[0], PWrong[1], 34, '#e4574c', wrongA * clamp(k));
  }
  // the kept point gains a pulse ring in stage 3
  const keepA = clamp(stage - 3);
  if (keepA > 0.002) {
    const pu = ((t * 0.8) % 1 + 1) % 1;
    ctx.strokeStyle = K.rgba('#ffffff', (1 - pu) * 0.7 * keepA * clamp(k));
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(P[0], P[1], 18 + pu * 46, 0, K.TAU);
    ctx.stroke();
  }
  // receiver marker on the limb
  pin(K, P[0], P[1] - 4, Math.max(44, R * 0.16), '#e4574c', clamp(k));
  // satellites at the centres
  sats.forEach(([sx, sy, lab], i) => {
    const a = 0.35 + 0.65 * clamp(stage - i + 0.4);
    satellite(K, sx, sy, Math.max(64, R * 0.26), (i % 2 ? -1 : 1) * 0.12, clamp(k) * a, t, { phase: i * 2 + 1 });
    K.mono(lab, sx, sy + Math.max(64, R * 0.26) * 0.58, 17, 'rgba(220,232,245,0.7)', { align: 'center', ls: 2 });
  });
  // stage 4: the cheap skewed clock at the receiver
  const clkA = clamp(stage - 3.2);
  if (clkA > 0.002) {
    const ckx = P[0] + R * 0.52;
    const cky = P[1] - R * 0.1;
    clockFace(K, ckx, cky, Math.max(44, R * 0.17), clkA * clamp(k), t, { offset: 0.13, mini: true });
    chip(K, 'JAM HP MURAH', ckx, cky + Math.max(44, R * 0.17) + 34, clkA * clamp(k), '#f2c14e', { size: 18 });
    ctx.strokeStyle = K.rgba('#f2c14e', 0.7 * clkA * clamp(k));
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(P[0] + 16, P[1] - 10);
    ctx.quadraticCurveTo(P[0] + R * 0.3, P[1] - R * 0.22, ckx - Math.max(44, R * 0.17), cky);
    ctx.stroke();
  }
  void lerp;
  ctx.restore();
}

/* ── Constellation table ───────────────────────────────────────────────── */

/**
 * The 31-satellite catalogue as a roster panel: one cell per satellite with its
 * PRN, plane letter and block, cells lighting in catalogue order with o.up.
 * Plane colours step gently through steel tones so the panel stays quiet.
 */
export function constellationTable(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const up = o.up ?? 31;
  const cols = 6;
  const cellW = (w - 48 - (cols - 1) * 10) / cols;
  const cellH = 64;
  const rowsN = Math.ceil(SATELLITES.length / cols);
  const h = 64 + rowsN * (cellH + 10);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 22);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = 'rgba(11,13,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,245,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  K.mono(o.label || 'KONSTELASI AKTIF', x + 30, y + 38, 20, '#ffffff', { ls: 2 });
  K.mono(`${Math.min(31, Math.floor(up))} / 31`, x + w - 30, y + 38, 20, color, { align: 'right', ls: 2 });
  const tone = (pi) => ['#7cc6fe', '#f2c14e', '#5b9cf5', '#a78bfa', '#e4574c', '#2fbf87'][pi];
  SATELLITES.forEach((sat, idx) => {
    const col = idx % cols;
    const rowi = Math.floor(idx / cols);
    const cxp = x + 24 + col * (cellW + 10);
    const cyp = y + 56 + rowi * (cellH + 10);
    const on = clamp(up - idx);
    const pi = PLANES.findIndex((p) => p.name === sat.plane);
    ctx.save();
    ctx.globalAlpha *= clamp(k) * (0.25 + 0.75 * on);
    rr(ctx, cxp, cyp, cellW, cellH, 10);
    ctx.fillStyle = on > 0.5 ? K.rgba(tone(pi), 0.16) : 'rgba(220,232,245,0.05)';
    ctx.fill();
    ctx.strokeStyle = on > 0.5 ? K.rgba(tone(pi), 0.75) : 'rgba(220,232,245,0.18)';
    ctx.lineWidth = 2;
    ctx.stroke();
    K.disp(String(sat.prn).padStart(2, '0'), cxp + 12, cyp + 30, 30, '#ffffff', { weight: 800 });
    K.mono(sat.plane, cxp + cellW - 12, cyp + 26, 19, tone(pi), { align: 'right', ls: 1 });
    K.mono(sat.block, cxp + 12, cyp + 52, 15, 'rgba(220,232,245,0.55)', { ls: 1 });
    K.mono(`${sat.altitudeKm.toLocaleString('de-DE')}`, cxp + cellW - 12, cyp + 52, 15, 'rgba(220,232,245,0.55)', { align: 'right', ls: 0 });
    ctx.restore();
  });
  ctx.restore();
}

/* ── Pseudorange scene ─────────────────────────────────────────────────── */

/**
 * One pseudorange measurement: a satellite, a receiver on the limb, the beam
 * between them ruled with distance ticks, and the sphere surface (radius =
 * beam length) growing around the receiver as o.u goes 0 -> 1.
 */
export function pseudorangeScene(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, lerp } = K;
  const u = clamp(o.u ?? 1);
  const rx = x + w * 0.22;
  const ry2 = y + h * 0.86;
  const sx = x + w * 0.8;
  const sy = y + h * 0.16;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // limb arc along the bottom
  const lg = ctx.createLinearGradient(0, ry2, 0, y + h);
  lg.addColorStop(0, '#5f7f63');
  lg.addColorStop(1, '#3c5440');
  ctx.save();
  ctx.beginPath();
  ctx.arc(rx, ry2 - h * 2.6, h * 2.85, 0, K.TAU);
  ctx.clip();
  ctx.fillStyle = lg;
  ctx.fillRect(x - 20, ry2 - 4, w + 40, h);
  ctx.restore();
  ctx.strokeStyle = 'rgba(210,228,246,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(rx, ry2 - h * 2.6, h * 2.85, Math.PI * 1.12, Math.PI * 1.95);
  ctx.stroke();
  // the ruled beam
  const beamLen = Math.hypot(sx - rx, sy - ry2);
  ctx.strokeStyle = K.rgba(color, 0.9);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.setLineDash([16, 13]);
  ctx.lineDashOffset = -t * 85;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(rx, ry2);
  ctx.stroke();
  ctx.setLineDash([]);
  // distance ticks perpendicular to the beam
  const ang = Math.atan2(ry2 - sy, rx - sx);
  const pxn = Math.cos(ang + Math.PI / 2);
  const pyn = Math.sin(ang + Math.PI / 2);
  ctx.strokeStyle = K.rgba('#ffffff', 0.75);
  ctx.lineWidth = 3;
  const grown = beamLen * u;
  for (let d = 40; d < grown; d += 46) {
    const fx = sx + Math.cos(ang) * d;
    const fy = sy + Math.sin(ang) * d;
    const tl = d % 230 < 46 ? 17 : 10;
    ctx.beginPath();
    ctx.moveTo(fx - pxn * tl, fy - pyn * tl);
    ctx.lineTo(fx + pxn * tl, fy + pyn * tl);
    ctx.stroke();
  }
  // the sphere surface of constant distance, centred on the receiver
  if (u > 0.02) {
    ctx.strokeStyle = K.rgba(color, 0.8);
    ctx.lineWidth = 3.5;
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -t * 16;
    ctx.beginPath();
    ctx.arc(rx, ry2, grown, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = K.rgba(color, 0.07);
    ctx.beginPath();
    ctx.arc(rx, ry2, grown, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();
  }
  // endpoints
  satellite(K, sx, sy, Math.max(96, w * 0.16), 0.15, clamp(k), t, { phase: 5 });
  pin(K, rx, ry2 - 6, Math.max(52, w * 0.09), '#e4574c', clamp(k));
  // chips along the beam
  const mx = lerp(sx, rx, 0.5);
  const my = lerp(sy, ry2, 0.5);
  if ((o.chips ?? 1) > 0.5) {
    chip(K, 'SELISIH WAKTU', mx - pxn * 66, my - pyn * 66, clamp(k) * clamp(u * 1.6), color, { size: 20 });
    chip(K, 'JARAK KE SATELIT', mx + pxn * 74, my + pyn * 74, clamp(k) * clamp((u - 0.3) * 1.6), '#2fbf87', { size: 20 });
  }
  ctx.restore();
}

/* ── Relativity bars ───────────────────────────────────────────────────── */

/**
 * The relativistic bookkeeping as three horizontal bars: general relativity
 * adds, special relativity subtracts, the net is what the factory pre-corrects.
 * o.u grows the bars; values are labelled at the bar ends.
 */
export function relativityBars(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr, lerp } = K;
  const u = clamp(o.u ?? 1);
  const rows = [
    { label: 'RELATIVITAS UMUM', sub: 'gravitasi lebih lemah di orbit', val: 45, col: '#e4574c', sign: '+' },
    { label: 'RELATIVITAS KHUSUS', sub: 'gerak kencang menarik mundur', val: 7, col: '#8fa3bd', sign: '-' },
    { label: 'NETTO PER HARI', sub: 'yang harus dikoreksi', val: 38, col: color, sign: '' },
  ];
  const bh = 54;
  const gap = 56;
  const maxW = w * 0.62;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rows.forEach((r2, i) => {
    const ry = y + i * (bh + gap);
    const ru = clamp(u * 3 - i * 0.9);
    if (ru <= 0.002) return;
    K.mono(r2.label, x, ry - 14, 21, '#ffffff', { ls: 2 });
    K.mono(r2.sub, x, ry + bh + 22, 17, 'rgba(220,232,245,0.55)', { ls: 1 });
    rr(ctx, x, ry, maxW, bh, 12);
    ctx.fillStyle = 'rgba(220,232,245,0.10)';
    ctx.fill();
    const bw = maxW * (r2.val / 45) * ru;
    if (bw > 4) {
      rr(ctx, x, ry, bw, bh, 12);
      ctx.fillStyle = K.rgba(r2.col, 0.9);
      ctx.fill();
    }
    K.disp(`${r2.sign}${r2.val}`, x + maxW + 26, ry + bh * 0.72, 54, r2.col, { weight: 800 });
    K.mono('MIKRODETIK', x + maxW + 26, ry + bh + 8, 16, 'rgba(220,232,245,0.6)', { ls: 2 });
  });
  // the uncorrected consequence line
  if (u > 0.6) {
    const ku = clamp((u - 0.6) * 2.5);
    ctx.save();
    ctx.globalAlpha *= clamp(k) * ku;
    const ly = y + rows.length * (bh + gap) + 8;
    K.mono('TANPA KOREKSI:', x, ly, 20, 'rgba(220,232,245,0.75)', { ls: 2 });
    K.disp('11 KM', x + 250, ly + 10, 52, '#e4574c', { weight: 800 });
    K.mono('MELENCENG SETIAP HARI', x + 430, ly, 20, 'rgba(220,232,245,0.75)', { ls: 2 });
    ctx.restore();
  }
  void lerp;
  ctx.restore();
}

/* ── Factory pre-set frequency panel ───────────────────────────────────── */

/**
 * The factory pre-set: the satellite clock's nominal frequency, engraved as a
 * pristine readout with a fine vernier scale and a "preset on Earth" stamp.
 */
export function freqPanel(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const h = 300;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 4, y + 10, w, h, 24);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fill();
  rr(ctx, x, y, w, h, 24);
  ctx.fillStyle = 'rgba(11,13,18,0.94)';
  ctx.fill();
  ctx.strokeStyle = K.rgba(color, 0.6);
  ctx.lineWidth = 2;
  ctx.stroke();
  K.mono('FREKUENSI JAM SATELIT (PRASETEL)', x + 34, y + 44, 20, 'rgba(220,232,245,0.7)', { ls: 2 });
  const val = '10,22999999543';
  const vSize = K.fit(val, w - 160, 84, 800, K.MONO, 0);
  K.disp(val, x + 34, y + 138, vSize, '#ffffff', { weight: 800, family: undefined });
  K.mono('MHz', x + w - 34, y + 138, 34, color, { align: 'right', ls: 1 });
  // vernier ticks
  ctx.strokeStyle = 'rgba(220,232,245,0.4)';
  for (let i = 0; i <= 50; i++) {
    const tx = x + 34 + (i / 50) * (w - 68);
    const th = i % 10 === 0 ? 26 : i % 5 === 0 ? 18 : 11;
    ctx.lineWidth = i % 10 === 0 ? 3 : 1.8;
    ctx.beginPath();
    ctx.moveTo(tx, y + 178);
    ctx.lineTo(tx, y + 178 + th);
    ctx.stroke();
  }
  ctx.strokeStyle = K.rgba(color, 0.7);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 178);
  ctx.lineTo(x + w - 34, y + 178);
  ctx.stroke();
  K.mono('10,23000000000 MHZ SEBENARNYA', x + 34, y + 252, 19, 'rgba(220,232,245,0.55)', { ls: 1 });
  const ku = clamp((o.u ?? 1) * 1.4 - 0.3);
  if (ku > 0.002) {
    ctx.save();
    ctx.globalAlpha *= clamp(k) * ku;
    ctx.translate(x + w - 150, y + 246);
    ctx.rotate(-0.16);
    rr(ctx, -118, -26, 236, 52, 10);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.stroke();
    K.disp('DIKOREKSI DI BUMI', 0, 10, 27, color, { align: 'center', weight: 800 });
    ctx.restore();
  }
  void t;
  ctx.restore();
}

/* ── Globe annotations ─────────────────────────────────────────────────── */

/** Place-name labels over a globe disc, dimmed into the surface. */
export function globeLabels(K, cx, cy, r, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const rotL = o.rot ?? 0;
  const csL = Math.cos(rotL);
  const snL = Math.sin(rotL);
  for (const lab of DISC_LABELS) {
    if (o.only && !o.only.includes(lab.name)) continue;
    const x = cx + (lab.x * csL - lab.y * snL) * r;
    const y = cy + (lab.x * snL + lab.y * csL) * r;
    ctx.fillStyle = 'rgba(240,246,252,0.72)';
    ctx.strokeStyle = 'rgba(10,16,22,0.6)';
    ctx.lineWidth = Math.max(2.5, r * 0.012);
    ctx.font = K.fontOf(700, Math.max(15, r * 0.062), K.SANS);
    ctx.letterSpacing = '2px';
    ctx.textAlign = 'center';
    ctx.strokeText(lab.name, x, y);
    ctx.fillText(lab.name, x, y);
  }
  ctx.restore();
}

/** The sine ground track a satellite paints across the disc as it orbits. */
export function groundTrack(K, cx, cy, r, k, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const u = clamp(o.u ?? 1);
  const n = Math.max(2, Math.floor(GROUND_TRACK.length * u));
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, K.TAU);
  ctx.clip();
  ctx.strokeStyle = K.rgba(color, 0.75);
  ctx.lineWidth = Math.max(2, r * 0.012);
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const [ux, uy] = GROUND_TRACK[i];
    const x = cx + ux * r;
    const y = cy + uy * r * 0.8;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/* ── Navigation message timeline ───────────────────────────────────────── */

/**
 * The 30-second navigation message as a timeline strip: five 6-second
 * subframes, the first two carrying the clock/ephemeris of that satellite,
 * the rest the almanac of the whole fleet. A playhead sweeps with k.
 */
export function messageTimeline(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const h = o.h ?? 190;
  const frames = [
    { n: 'SF1', label: 'JAM + STATUS', col: '#8fa3bd' },
    { n: 'SF2', label: 'EPHEMERIS', col: color },
    { n: 'SF3', label: 'EPHEMERIS', col: color },
    { n: 'SF4', label: 'ALMANAK', col: '#2fbf87' },
    { n: 'SF5', label: 'ALMANAK', col: '#2fbf87' },
  ];
  const bw = (w - (frames.length - 1) * 12) / frames.length;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  K.mono(o.label || 'PESAN NAVIGASI - 50 BIT PER DETIK', x, y - 18, 20, 'rgba(220,232,245,0.75)', { ls: 2 });
  frames.forEach((f, i) => {
    const fx = x + i * (bw + 12);
    const lit = clamp(k * 1.6 - i * 0.18);
    ctx.save();
    ctx.globalAlpha *= clamp(k) * (0.35 + 0.65 * lit);
    rr(ctx, fx, y, bw, h, 14);
    ctx.fillStyle = 'rgba(11,13,18,0.92)';
    ctx.fill();
    ctx.strokeStyle = K.rgba(f.col, 0.8);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    K.disp(f.n, fx + bw / 2, y + 44, 34, '#ffffff', { align: 'center', weight: 800 });
    K.mono(f.label, fx + bw / 2, y + 78, 17, f.col, { align: 'center', ls: 1 });
    // bit cells
    const colsB = 10;
    const rowsB = 4;
    const cw2 = (bw - 28) / colsB;
    for (let r2 = 0; r2 < rowsB; r2++) {
      for (let c2 = 0; c2 < colsB; c2++) {
        const seed = Math.sin(i * 31.7 + r2 * 12.9 + c2 * 78.2) * 43758.5;
        const on = (seed - Math.floor(seed)) > 0.45;
        rr(ctx, fx + 14 + c2 * cw2, y + 100 + r2 * 20, cw2 - 4, 12, 3);
        ctx.fillStyle = on ? K.rgba(f.col, 0.85) : 'rgba(220,232,245,0.13)';
        ctx.fill();
      }
    }
    K.mono('6 DETIK', fx + bw / 2, y + h - 12, 15, 'rgba(220,232,245,0.5)', { align: 'center', ls: 1 });
    ctx.restore();
  });
  // sweeping playhead across the whole 30 seconds
  const pu = ((t * 0.07) % 1 + 1) % 1;
  const px2 = x + pu * w;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(px2, y - 8);
  ctx.lineTo(px2, y + h + 12);
  ctx.stroke();
  ctx.setLineDash([]);
  K.mono('30 DETIK PENUH SATU PAKET', x + w, y + h + 34, 18, 'rgba(220,232,245,0.6)', { align: 'right', ls: 2 });
  ctx.restore();
}

/* ── Position drift scene ──────────────────────────────────────────────── */

/**
 * What an uncorrected clock does to a position: a road, the true pin, and a
 * ghost pin that drifts away as o.u (0..1 of a day) grows, with the error
 * distance ruled between them and labelled in kilometres.
 */
export function driftScene(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr, lerp } = K;
  const u = clamp(o.u ?? 1);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 22);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = '#131b25';
  ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 22);
  ctx.clip();
  // minor streets
  ctx.strokeStyle = 'rgba(220,232,245,0.10)';
  ctx.lineWidth = 5;
  const stepS = w * 0.16;
  for (let gx = x + stepS; gx < x + w; gx += stepS) {
    ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke();
  }
  for (let gy = y + stepS; gy < y + h; gy += stepS) {
    ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
  }
  // the road the ghost pin slides along
  const roadY = y + h * 0.62;
  ctx.strokeStyle = 'rgba(232,238,248,0.4)';
  ctx.lineWidth = Math.max(8, w * 0.02);
  ctx.beginPath();
  ctx.moveTo(x, roadY);
  ctx.lineTo(x + w, roadY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(20,26,36,0.85)';
  ctx.lineWidth = 2;
  ctx.setLineDash([20, 16]);
  ctx.beginPath();
  ctx.moveTo(x, roadY);
  ctx.lineTo(x + w, roadY);
  ctx.stroke();
  ctx.setLineDash([]);
  const trueX = x + w * 0.3;
  const ghostX = trueX + (w * 0.52) * u;
  // error ruler between true and ghost
  if (u > 0.02) {
    const ry3 = roadY - 112;
    ctx.strokeStyle = K.rgba('#e4574c', 0.9);
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(trueX, ry3);
    ctx.lineTo(ghostX, ry3);
    ctx.stroke();
    for (const ex of [trueX, ghostX]) {
      ctx.beginPath();
      ctx.moveTo(ex, ry3 - 9);
      ctx.lineTo(ex, ry3 + 9);
      ctx.stroke();
    }
    const km = (11 * u).toFixed(u < 0.1 ? 1 : 0).replace('.', ',');
    K.disp(`${km} KM`, (trueX + ghostX) / 2, ry3 - 16, 44, '#e4574c', { align: 'center', weight: 800 });
  }
  // true destination pin
  pin(K, trueX, roadY - 10, Math.max(54, w * 0.11), '#2fbf87', clamp(k));
  K.mono('DESTINASI', trueX, roadY + 52, 18, 'rgba(220,232,245,0.75)', { align: 'center', ls: 2 });
  // ghost pin sliding away (label only once it has moved clear of DESTINASI)
  if (u > 0.02) {
    pin(K, ghostX, roadY - 10, Math.max(54, w * 0.11), '#e4574c', clamp(k) * clamp(u * 2));
    if (ghostX - trueX > 120) {
      K.mono('POSISI HP', ghostX, roadY + 52, 18, '#e4574c', { align: 'center', ls: 2 });
    }
  }
  // day progress ticks along the bottom
  ctx.strokeStyle = 'rgba(220,232,245,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h - 26);
  ctx.lineTo(x + w - 30, y + h - 26);
  ctx.stroke();
  for (let i = 0; i <= 8; i++) {
    const tx = x + 30 + ((w - 60) * i) / 8;
    const lit = u * 8 >= i;
    ctx.strokeStyle = lit ? color : 'rgba(220,232,245,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx, y + h - 26);
    ctx.lineTo(tx, y + h - (i % 2 ? 16 : 10));
    ctx.stroke();
  }
  K.mono('0 JAM', x + 30, y + h - 40, 16, 'rgba(220,232,245,0.55)', { ls: 1 });
  K.mono('24 JAM', x + w - 30, y + h - 40, 16, 'rgba(220,232,245,0.55)', { align: 'right', ls: 1 });
  void lerp;
  ctx.restore();
  rr(ctx, x, y, w, h, 22);
  ctx.strokeStyle = 'rgba(220,232,245,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/* ── Dual-frequency beams through the ionosphere ───────────────────────── */

/**
 * Two signal paths (L1 and L2) leaving one satellite, bending by different
 * amounts in the ionosphere and rejoining at the phone — the receiver uses
 * the split to measure and remove the ionospheric delay.
 */
export function dualFrequency(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const sx = x + w * 0.18;
  const sy = y + h * 0.12;
  const rx = x + w * 0.82;
  const ry2 = y + h * 0.88;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // ionosphere band
  ctx.fillStyle = K.rgba(color, 0.13);
  ctx.fillRect(x, y + h * 0.38, w, h * 0.2);
  ctx.strokeStyle = K.rgba(color, 0.45);
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.38);
  ctx.lineTo(x + w, y + h * 0.38);
  ctx.moveTo(x, y + h * 0.58);
  ctx.lineTo(x + w, y + h * 0.58);
  ctx.stroke();
  ctx.setLineDash([]);
  K.mono('IONOSFER', x + w - 8, y + h * 0.5, 20, color, { align: 'right', ls: 2 });
  // the two paths, bending differently
  bentPath(K, sx, sy, x + w * 0.42, y + h * 0.48, rx, ry2, clamp(k), t, color);
  bentPath(K, sx, sy + 26, x + w * 0.5, y + h * 0.5, rx, ry2, clamp(k), t, '#f2c14e');
  // endpoints
  satellite(K, sx, sy - 6, Math.max(88, w * 0.14), 0.1, clamp(k), t, { phase: 8 });
  chip(K, SIGNAL_BANDS[0].name, sx + 210, sy - 26, clamp(k), color, { size: 20 });
  if (w > 700) {
    K.mono(`${SIGNAL_BANDS[0].freqMhz} MHZ`, sx + 258, sy - 2, 16, 'rgba(220,232,245,0.65)', { align: 'center', ls: 1 });
    K.mono(`${SIGNAL_BANDS[1].freqMhz} MHZ`, sx + 258, sy + 52, 16, 'rgba(220,232,245,0.65)', { align: 'center', ls: 1 });
  }
  phone(K, rx + w * 0.01, ry2 + 36, Math.max(120, w * 0.18), -0.06, clamp(k), t, {
    mode: 'map',
    color: color,
    routeK: 0,
    pinK: 1,
    discK: 0,
    noSignal: false,
    bars: 0,
  });
  chip(K, SIGNAL_BANDS[1].name, sx + 210, sy + 24, clamp(k), '#f2c14e', { size: 20 });
  // ground line
  ctx.strokeStyle = 'rgba(220,232,245,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, ry2 + 130);
  ctx.lineTo(x + w, ry2 + 130);
  ctx.stroke();
  void o;
  ctx.restore();
}

/* ── Clock comparison scene ────────────────────────────────────────────── */

/**
 * The twin-clock scene with its physics labelled: the orbit clock gains
 * (+45 from weak gravity, -7 from speed), the ground clock keeps Earth time,
 * and the well curve under them explains why the two disagree.
 */
export function clockCompare(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const skew = o.skew ?? 0.14;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // gravity well across the lower half of the panel
  const wy = y + (o.h ?? 430);
  gravityWell(K, x + 10, wy, w - 20, (o.h ?? 430) * 0.42, clamp(k), color);
  // orbit arc over the top
  const arcCx = x + w * 0.26;
  const arcCy = y + (o.h ?? 430) * 0.58;
  ctx.strokeStyle = K.rgba(color, 0.6);
  ctx.lineWidth = 2.5;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.arc(arcCx, arcCy, w * 0.19, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.setLineDash([]);
  const sr = w * 0.145;
  clockFace(K, arcCx, arcCy - w * 0.19 * 0.92, sr, clamp(k), t, { offset: skew, secColor: color });
  satellite(K, arcCx + w * 0.22, arcCy - w * 0.1, Math.max(70, w * 0.12), 0.12, clamp(k), t, { phase: 4 });
  K.mono('JAM DI ORBIT', arcCx, arcCy - w * 0.19 * 0.92 - sr - 22, 20, color, { align: 'center', ls: 2 });
  chip(K, '+45', arcCx - sr - 56, arcCy - w * 0.19 * 0.92 - 10, clamp(k), '#e4574c', { size: 22 });
  chip(K, '-7', arcCx + sr + 56, arcCy - w * 0.19 * 0.92 - 10, clamp(k), '#8fa3bd', { size: 22 });
  // ground clock sitting in the well
  const gx = x + w * 0.72;
  const gy = wy - (o.h ?? 430) * 0.3;
  clockFace(K, gx, gy, sr * 0.9, clamp(k), t, { offset: 0, secColor: '#aebfd6' });
  K.mono('JAM DI BUMI', gx, gy + sr, 20, 'rgba(220,232,245,0.85)', { align: 'center', ls: 2 });
  pin(K, gx - sr * 1.35, gy + sr * 0.7, 44, '#2fbf87', clamp(k));
  // disagreement arrow between the second hands
  ctx.strokeStyle = K.rgba('#ffffff', 0.7);
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.moveTo(arcCx + sr * 0.8, arcCy - w * 0.19 * 0.92 + sr * 0.5);
  ctx.quadraticCurveTo((arcCx + gx) / 2, arcCy - 40, gx - sr * 0.8, gy - sr * 0.4);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/* ── Accuracy rings ────────────────────────────────────────────────────── */

/**
 * Concentric accuracy tiers around a point: the classic 3-5 metre patch and
 * the rings around it, each labelled. Used over the city map close-up.
 */
export function accuracyRings(K, x, y, r, k, t, color) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const tiers = [
    { f: 0.34, label: '1 M' },
    { f: 0.62, label: '3-5 M' },
    { f: 0.92, label: '15 M' },
  ];
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  tiers.forEach((tier, i) => {
    const rr2 = r * tier.f;
    const hot = i === 1;
    ctx.fillStyle = K.rgba(color, hot ? 0.16 : 0.05 + i * 0.02);
    ctx.beginPath();
    ctx.arc(x, y, rr2, 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = K.rgba(hot ? '#ffffff' : color, hot ? 0.95 : 0.55);
    ctx.lineWidth = hot ? 4 : 2.5;
    if (!hot) ctx.setLineDash([12, 9]);
    ctx.beginPath();
    ctx.arc(x, y, rr2, 0, K.TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    K.mono(tier.label, x + rr2 * 0.72, y - rr2 * 0.72, hot ? 24 : 19, hot ? '#ffffff' : 'rgba(220,232,245,0.75)', { align: 'center', ls: 1 });
  });
  void t;
  ctx.restore();
}

/* ── Ephemeris panel ───────────────────────────────────────────────────── */

/**
 * The ephemeris readout for one satellite: its Keplerian elements, with the
 * mean anomaly ticking live so the panel reads as a prediction, not a label.
 */
export function ephemerisPanel(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const el = ORBIT_ELEMENTS[(o.prn ?? 12) - 1];
  const rows = [
    ['SUMBU SEMI-MAYOR', `${el.semiMajorKm.toLocaleString('de-DE')} KM`],
    ['EKSENTRISITAS', String(el.eccentricity).replace('.', ',')],
    ['INKLINASI', `${String(el.inclination).replace('.', ',')} DERAJAT`],
    ['NODE ASCENDING', `${String(el.raan).replace('.', ',')} DERAJAT`],
    ['ANOMALI (LIVE)', `${(((el.anomaly0 + t * 0.9) % 360)).toFixed(1).replace('.', ',')} DERAJAT`],
  ];
  const rh = 52;
  const h = 74 + rows.length * rh;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(11,13,18,0.94)';
  ctx.fill();
  ctx.strokeStyle = K.rgba(color, 0.6);
  ctx.lineWidth = 2;
  ctx.stroke();
  K.mono(`EPHEMERIS PRN ${String(el.prn).padStart(2, '0')}`, x + 28, y + 42, 21, '#ffffff', { ls: 2 });
  K.mono('PREDIKSI ORBIT', x + w - 28, y + 42, 18, color, { align: 'right', ls: 2 });
  rows.forEach(([lab, val], i) => {
    const ry = y + 62 + i * rh;
    ctx.strokeStyle = 'rgba(220,232,245,0.10)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 28, ry + rh - 8);
    ctx.lineTo(x + w - 28, ry + rh - 8);
    ctx.stroke();
    K.mono(lab, x + 28, ry + 28, 19, 'rgba(200,214,232,0.75)', { ls: 2 });
    K.disp(val, x + w - 28, ry + 34, 30, i === rows.length - 1 ? color : '#ffffff', { align: 'right', weight: 800 });
  });
  ctx.restore();
}

/* ── Sphere cross-section geometry ─────────────────────────────────────── */

/**
 * The 2D cross-section behind the sphere trick: two overlapping circles, the
 * chord joining their intersection points, both radii drawn to one point and
 * the right-angle marker — why two distances leave exactly two candidates.
 */
export function sphereCrossSection(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const u = clamp(o.u ?? 1);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(11,13,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,245,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  K.mono('IRISAN DUA BOLA', x + 26, y + 40, 19, '#ffffff', { ls: 2 });
  const c1x = x + w * 0.34;
  const c2x = x + w * 0.66;
  const cy2 = y + h * 0.58;
  const r = Math.min(w * 0.21, h * 0.34);
  const d = c2x - c1x;
  if (d >= 2 * r) return;
  const a = d / 2;
  const hh = Math.sqrt(Math.max(4, r * r - a * a));
  const grow = 0.45 + 0.55 * u;
  const rNow = r * grow;
  const hhNow = Math.sqrt(Math.max(4, rNow * rNow - a * a)) * u;
  const pTop = [ (c1x + c2x) / 2, cy2 - hhNow ];
  const pBot = [ (c1x + c2x) / 2, cy2 + hhNow ];
  // circles
  for (const [ccx, col] of [[c1x, color], [c2x, '#f2c14e']]) {
    ctx.strokeStyle = K.rgba(col, 0.9);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ccx, cy2, rNow, 0, K.TAU);
    ctx.stroke();
    ctx.fillStyle = K.rgba(col, 0.07);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ccx, cy2, 5, 0, K.TAU);
    ctx.fill();
  }
  // chord between intersection points
  if (u > 0.25) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]);
    ctx.beginPath();
    ctx.moveTo(pTop[0], pTop[1]);
    ctx.lineTo(pBot[0], pBot[1]);
    ctx.stroke();
    ctx.setLineDash([]);
    // radii to the top point
    ctx.strokeStyle = K.rgba(color, 0.8);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(c1x, cy2);
    ctx.lineTo(pTop[0], pTop[1]);
    ctx.stroke();
    ctx.strokeStyle = K.rgba('#f2c14e', 0.8);
    ctx.beginPath();
    ctx.moveTo(c2x, cy2);
    ctx.lineTo(pTop[0], pTop[1]);
    ctx.stroke();
    // intersection points
    solutionPoint(K, pTop[0], pTop[1], 9, clamp(k), '#ffffff');
    solutionPoint(K, pBot[0], pBot[1], 9, clamp(k), '#e4574c');
    crossMark(K, pBot[0], pBot[1], 26, '#e4574c', clamp(k));
    K.mono('r1', (c1x + pTop[0]) / 2 - 16, (cy2 + pTop[1]) / 2 - 10, 22, color, { align: 'center', ls: 1 });
    K.mono('r2', (c2x + pTop[0]) / 2 + 16, (cy2 + pTop[1]) / 2 - 10, 22, '#f2c14e', { align: 'center', ls: 1 });
    A_caps2(K, '2 TITIK', pTop[0], pTop[1] - 22, color);
  }
  ctx.restore();
}

/** Tracked caps centred on x, sized for small panels. */
function A_caps2(K, str, x, y, color) {
  K.mono(str, x, y, 20, color, { align: 'center', ls: 2 });
}

/* ── Broadcast stack ───────────────────────────────────────────────────── */

/**
 * One satellite shouting its two payloads at once: the clock/ephemeris packet
 * and the position stamp, streaming down to two receivers. The downward
 * wavefront field sells the "berteriak terus" idea of chapter 1 at larger scale.
 */
export function broadcastStack(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const cxp = x + w / 2;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  satellite(K, cxp, y + 78, Math.max(118, w * 0.2), 0.1, clamp(k), t, { phase: 6 });
  waveArcs(K, cxp, y + 112, Math.PI / 2, clamp(k), t, color, { n: 3, r0: 22, r1: 190, speed: 0.5 });
  const p1y = y + h * 0.42;
  const p2y = y + h * 0.72;
  if ((o.packets ?? 1) > 0.5) {
    dataPacket(K, x + 8, p1y, w * 0.52, clamp(k), t, color, {
      title: 'JAM + POSISI SATELIT',
      rows: ['WAKTU GPS', 'POSISI ORBIT', 'KOREKSI JAM'],
      duty: 0.55,
    });
    dataPacket(K, x + w * 0.52, p2y, w * 0.44, clamp(k), t, '#2fbf87', {
      title: 'KODE PRN UNIK',
      rows: ['KODE C/A 1 MHZ', 'BERULANG 1 MS', 'TIAP SATELIT BEDA'],
      duty: 0.4,
      bits: 3,
    });
  }
  // streams from the satellite down to the packets and onward
  signalBeam(K, cxp - 30, y + 118, x + w * 0.3, p1y + 30, clamp(k), t, color, { bend: 30, lw: 3.5, pulses: 2 });
  signalBeam(K, cxp + 30, y + 118, x + w * 0.74, p2y + 30, clamp(k), t, '#2fbf87', { bend: -30, lw: 3.5, pulses: 2 });
  ctx.restore();
}

/* ── Solver panel (four unknowns) ──────────────────────────────────────── */

/**
 * The receiver's workbench: four rows, one per satellite, showing the arrival
 * stamp, the derived distance as a bar, and a status that flips to "locked"
 * as o.u completes the system. This is the arithmetic behind trilatStage.
 */
export function solvePanel(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const u = clamp(o.u ?? 1);
  const rows = [
    { prn: 'PRN 12', dt: '67,4 MS', dist: 20200, col: color },
    { prn: 'PRN 07', dt: '71,2 MS', dist: 21400, col: '#f2c14e' },
    { prn: 'PRN 23', dt: '74,9 MS', dist: 22500, col: '#2fbf87' },
    { prn: 'PRN 31', dt: '69,8 MS', dist: 20900, col: '#a78bfa' },
  ];
  const rh = 76;
  const h = 70 + rows.length * rh + 56;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(11,13,18,0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,245,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  K.mono('SISTEM 4 PERSAMAAN', x + 28, y + 42, 21, '#ffffff', { ls: 2 });
  K.mono(o.status || 'X, Y, Z, JAM-HP', x + w - 28, y + 42, 19, color, { align: 'right', ls: 2 });
  rows.forEach((rowm, i) => {
    const ry = y + 62 + i * rh;
    const ru = clamp(u * 4 - i * 0.85);
    if (ru <= 0.002) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k) * (0.4 + 0.6 * ru);
    K.disp(rowm.prn, x + 28, ry + 34, 30, rowm.col, { weight: 800 });
    K.mono(rowm.dt, x + 176, ry + 30, 20, 'rgba(220,232,245,0.8)', { ls: 1 });
    // distance bar
    const barX = x + 300;
    const barW = w - 300 - 150;
    rr(ctx, barX, ry + 12, barW, 20, 10);
    ctx.fillStyle = 'rgba(220,232,245,0.10)';
    ctx.fill();
    const fillW = barW * (rowm.dist / 23000) * ru;
    if (fillW > 5) {
      rr(ctx, barX, ry + 12, fillW, 20, 10);
      ctx.fillStyle = K.rgba(rowm.col, 0.9);
      ctx.fill();
    }
    K.mono(`${Math.round(rowm.dist * ru).toLocaleString('de-DE')} KM`, x + w - 28, ry + 30, 19, '#ffffff', { align: 'right', ls: 0 });
    // locked check for the fourth row once the system closes
    if (i === 3 && ru > 0.85) {
      K.ok(x + 208, ry + 22, 15, clamp(k), { color: '#2fbf87' });
    }
    ctx.restore();
  });
  const fy = y + 62 + rows.length * rh + 8;
  ctx.strokeStyle = 'rgba(220,232,245,0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 28, fy);
  ctx.lineTo(x + w - 28, fy);
  ctx.stroke();
  const done = u >= 0.98;
  K.mono(done ? 'SOLUSI: SATU TITIK + KOREKSI JAM' : 'MENCARI SOLUSI...', x + 28, fy + 36, 20, done ? '#2fbf87' : 'rgba(220,232,245,0.6)', { ls: 2 });
  void t;
  ctx.restore();
}

/* ── Bit river ─────────────────────────────────────────────────────────── */

/**
 * The navigation message as a river of bits flowing left to right: 0/1 cells
 * streaming under a playhead, with the frame boundary ticks every 300 bits.
 */
export function bitRiver(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const cols = 36;
  const rowsN = 3;
  const cw3 = w / cols;
  const ch3 = 34;
  const h = rowsN * ch3 + 8;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  for (let r2 = 0; r2 < rowsN; r2++) {
    for (let c2 = 0; c2 < cols; c2++) {
      const shift = Math.floor(t * 6) % 2;
      const idx = c2 + (shift ? 1 : 0) + r2 * 7;
      const seed = Math.sin(idx * 78.233 + r2 * 37.7) * 43758.5453;
      const bit = (seed - Math.floor(seed)) > 0.5 ? '1' : '0';
      const cxp = x + c2 * cw3;
      const cyp = y + r2 * ch3;
      rr(ctx, cxp + 1.5, cyp + 1.5, cw3 - 3, ch3 - 3, 6);
      ctx.fillStyle = bit === '1' ? K.rgba(color, 0.28) : 'rgba(220,232,245,0.05)';
      ctx.fill();
      K.mono(bit, cxp + cw3 / 2, cyp + ch3 / 2 + 7, 20, bit === '1' ? '#ffffff' : 'rgba(220,232,245,0.5)', { align: 'center', ls: 0 });
    }
  }
  // frame boundary ticks
  ctx.strokeStyle = K.rgba(color, 0.8);
  ctx.lineWidth = 3;
  for (let i = 0; i <= 4; i++) {
    const tx = x + (w * i) / 4;
    ctx.beginPath();
    ctx.moveTo(tx, y - 6);
    ctx.lineTo(tx, y + h + 6);
    ctx.stroke();
  }
  K.mono(o.label || 'ALIRAN BIT - 50 PER DETIK', x, y + h + 26, 18, 'rgba(220,232,245,0.6)', { ls: 2 });
  ctx.restore();
}

/* ── Hourly correction table ───────────────────────────────────────────── */

/**
 * The hourly bookkeeping table: gravity gain, motion loss and net drift per
 * hour, with the uncorrected position error in kilometres at the day's ends.
 * Rows light up in order with o.u (0..1 across the chapter's climax).
 */
export function hourlyTable(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const u = clamp(o.u ?? 1);
  const hours = [0, 4, 8, 12, 16, 20, 24];
  const rh = 54;
  const h = 76 + hours.length * rh;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(11,13,18,0.94)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,245,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  K.mono('TABEL KOREKSI RELATIVITAS', x + 28, y + 42, 20, '#ffffff', { ls: 2 });
  const cols = [
    { t: 'JAM', x: 28, align: 'left', col: 'rgba(200,214,232,0.7)' },
    { t: '+GRAVITASI', x: w * 0.3, align: 'center', col: '#e4574c' },
    { t: '-GERAK', x: w * 0.52, align: 'center', col: '#8fa3bd' },
    { t: 'NETTO', x: w * 0.72, align: 'center', col: color },
    { t: 'ERRORPOSISI', x: w - 28, align: 'right', col: 'rgba(200,214,232,0.7)' },
  ];
  for (const c2 of cols) K.mono(c2.t, x + c2.x, y + 74, 17, c2.col, { align: c2.align, ls: 1 });
  hours.forEach((hh, i) => {
    const ry = y + 88 + i * rh;
    const ru = clamp(u * (hours.length + 1) - i * 0.9);
    if (ru <= 0.002) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k) * (0.35 + 0.65 * ru);
    if (i === hours.length - 1) {
      rr(ctx, x + 14, ry - 30, w - 28, rh - 2, 10);
      ctx.fillStyle = K.rgba(color, 0.14);
      ctx.fill();
    }
    const driftRow = CLOCK_DRIFT[Math.min(CLOCK_DRIFT.length - 1, Math.round(hh / 2))];
    const grav = driftRow.gravity;
    const spec = driftRow.motion;
    const net = driftRow.net;
    const km = (11 * hh) / 24;
    const fmt1 = (n) => n.toFixed(1).replace('.', ',');
    K.disp(String(hh).padStart(2, '0'), x + 28, ry + 10, 32, '#ffffff', { weight: 800 });
    K.disp(`+${fmt1(grav)}`, x + w * 0.3, ry + 10, 30, '#e4574c', { align: 'center', weight: 800 });
    K.disp(`-${fmt1(spec)}`, x + w * 0.52, ry + 10, 30, '#8fa3bd', { align: 'center', weight: 800 });
    K.disp(`+${fmt1(net)}`, x + w * 0.72, ry + 10, 30, color, { align: 'center', weight: 800 });
    K.disp(`${fmt1(km)} KM`, x + w - 28, ry + 10, 30, i === hours.length - 1 ? '#e4574c' : 'rgba(220,232,245,0.85)', { align: 'right', weight: 800 });
    ctx.strokeStyle = 'rgba(220,232,245,0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 28, ry + 22);
    ctx.lineTo(x + w - 28, ry + 22);
    ctx.stroke();
    ctx.restore();
  });
  void t;
  ctx.restore();
}

/* ── Atomic fountain scene ─────────────────────────────────────────────── */

/**
 * The caesium fountain clock as a hero shot: the glass tower with its atom
 * fountain on the left, a large clock face it drives on the right, the
 * 9,192,631,770 Hz definition lettered below, and a cable of flowing dashes
 * tying the two together.
 */
export function atomFountainScene(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr, lerp } = K;
  const u = clamp(o.u ?? 1);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const towerH = h * 0.78;
  const towerX = x + w * 0.2;
  const towerY = y + towerH;
  // the fountain tower rises with u
  ctx.save();
  ctx.translate(0, (1 - u) * 30);
  atomicTower(K, towerX, towerY, towerH, clamp(k) * clamp(u * 1.6), t, color);
  ctx.restore();
  K.mono('SUMBER CESIUM-133', towerX, towerY + 34, 19, 'rgba(220,232,245,0.7)', { align: 'center', ls: 2 });
  // atoms streaming up the fountain (dots along the arc)
  if (u > 0.3) {
    ctx.fillStyle = K.rgba(color, 0.9);
    for (let i = 0; i < 7; i++) {
      const pu = ((t * 0.55 + i / 7) % 1 + 1) % 1;
      const axp = towerX + Math.sin(pu * Math.PI) * towerH * 0.16;
      const ayp = towerY - towerH * 0.1 - Math.sin(pu * Math.PI) * towerH * 0.66;
      ctx.beginPath();
      ctx.arc(axp, ayp, 4.5, 0, K.TAU);
      ctx.fill();
    }
  }
  // the driven clock face
  const clockR = Math.min(w * 0.21, h * 0.34);
  const clockX = x + w * 0.68;
  const clockY = y + h * 0.42;
  const kClock = clamp(u * 1.8 - 0.35);
  clockFace(K, clockX, clockY, clockR, clamp(k) * kClock, t, { secColor: color });
  K.mono('DETIK RESMI', clockX, clockY + clockR + 30, 19, color, { align: 'center', ls: 2 });
  // flowing cable from tower base to clock rim
  if (u > 0.5) {
    ctx.strokeStyle = K.rgba(color, 0.75);
    ctx.lineWidth = 3.5;
    ctx.setLineDash([14, 12]);
    ctx.lineDashOffset = -t * 60;
    ctx.beginPath();
    ctx.moveTo(towerX + w * 0.05, towerY - 8);
    ctx.bezierCurveTo(towerX + w * 0.22, towerY + 16, clockX - clockR - 60, clockY + clockR * 0.7, clockX - clockR * 0.82, clockY + clockR * 0.55);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // the definition plate
  const plateY = y + h * 0.88;
  rr(ctx, x + w * 0.08, plateY - 34, w * 0.84, 62, 14);
  ctx.fillStyle = 'rgba(9,13,19,0.9)';
  ctx.fill();
  ctx.strokeStyle = K.rgba(color, 0.65);
  ctx.lineWidth = 2;
  ctx.stroke();
  const def = '1 DETIK = 9.192.631.770 GETARAN Cs-133';
  K.disp(def, x + w / 2, plateY + 6, K.fit(def, w * 0.8, 34, 800), '#ffffff', { align: 'center', weight: 800 });
  void lerp;
  ctx.restore();
}

/* ── Receiver internals (exploded layers) ──────────────────────────────── */

/**
 * The phone taken apart into its working layers, exploded along a diagonal:
 * map screen, GNSS chip, patch antenna and battery. Dashed connectors keep
 * the stack readable; each layer carries its own mini-drawing and label.
 */
export function receiverInternals(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const explode = clamp(o.u ?? 1);
  const layers = [
    { name: 'LAYAR PETA', sub: 'titik kamu', col: color },
    { name: 'CHIP GNSS', sub: 'otak hitung', col: '#2fbf87' },
    { name: 'ANTENA PATCH', sub: 'penangkap sinyal', col: '#f2c14e' },
    { name: 'BATERAI', sub: 'daya saja', col: '#8fa3bd' },
  ];
  // wide, short slabs stacked vertically: every slab keeps its own label row,
  // so the right-hand rail never collides with a neighbouring layer
  const lw = w * 0.5;
  const lh = h * 0.165;
  const gapY = h * 0.08 * explode;
  const totalH = layers.length * lh + (layers.length - 1) * gapY;
  const baseX = x + w * 0.07;
  const baseY = y + (h - totalH) / 2;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // dashed connectors running through the stack edges
  ctx.strokeStyle = 'rgba(220,232,245,0.3)';
  ctx.lineWidth = 2;
  ctx.setLineDash([9, 8]);
  for (const cX of [0.04, 0.96]) {
    ctx.beginPath();
    ctx.moveTo(baseX + cX * lw, baseY);
    ctx.lineTo(baseX + cX * lw, baseY + totalH);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  layers.forEach((layer, i) => {
    const lx = baseX;
    const ly = baseY + i * (lh + gapY) + Math.sin(t * 0.7 + i * 1.4) * 2.5 * explode;
    const lk = clamp(k) * clamp((o.u ?? 1) * 4 - i * 0.7 + 0.4);
    if (lk <= 0.002) return;
    ctx.save();
    ctx.globalAlpha *= lk;
    rr(ctx, lx + 4, ly + 6, lw, lh, 14);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    rr(ctx, lx, ly, lw, lh, 14);
    const grad = ctx.createLinearGradient(lx, ly, lx + lw, ly + lh);
    grad.addColorStop(0, '#232b36');
    grad.addColorStop(1, '#141a22');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = K.rgba(layer.col, 0.85);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.save();
    rr(ctx, lx, ly, lw, lh, 14);
    ctx.clip();
    if (i === 0) {
      // mini map: streets, route, pin
      ctx.strokeStyle = 'rgba(220,232,245,0.16)';
      ctx.lineWidth = Math.max(3, lh * 0.06);
      const st = Math.min(lw * 0.2, lh * 0.85);
      for (let gx = lx + st; gx < lx + lw; gx += st) {
        ctx.beginPath(); ctx.moveTo(gx, ly); ctx.lineTo(gx, ly + lh); ctx.stroke();
      }
      for (let gy = ly + st; gy < ly + lh; gy += st) {
        ctx.beginPath(); ctx.moveTo(lx, gy); ctx.lineTo(lx + lw, gy); ctx.stroke();
      }
      ctx.strokeStyle = layer.col;
      ctx.lineWidth = Math.max(4, lh * 0.07);
      ctx.setLineDash([lw * 0.035, lw * 0.025]);
      ctx.lineDashOffset = -t * 22;
      ctx.beginPath();
      ctx.moveTo(lx + lw * 0.1, ly + lh * 0.78);
      ctx.lineTo(lx + lw * 0.42, ly + lh * 0.78);
      ctx.lineTo(lx + lw * 0.42, ly + lh * 0.32);
      ctx.stroke();
      ctx.setLineDash([]);
      pin(K, lx + lw * 0.42, ly + lh * 0.42, lh * 0.55, '#e4574c', 1);
    } else if (i === 1) {
      // the GNSS die with bonding pads and a travelling pulse
      const dw = lh * 0.68;
      const dx = lx + lw * 0.3;
      const dy = ly + lh / 2;
      ctx.fillStyle = '#9aa9bc';
      for (let p = 0; p < 3; p++) {
        const py2 = ly + lh * (0.28 + p * 0.22);
        rr(ctx, dx - dw * 0.85, py2 - 3, dw * 0.3, 6, 3);
        ctx.fill();
        rr(ctx, dx + dw * 0.55, py2 - 3, dw * 0.3, 6, 3);
        ctx.fill();
      }
      rr(ctx, dx - dw / 2, dy - dw / 2, dw, dw, 8);
      ctx.fillStyle = '#0d141d';
      ctx.fill();
      ctx.strokeStyle = layer.col;
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(230,238,248,0.45)';
      ctx.lineWidth = 1.4;
      for (let p = 0; p < 6; p++) {
        const a3 = (p / 6) * Math.PI * 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(dx + Math.cos(a3) * dw * 0.45, dy + Math.sin(a3) * dw * 0.45);
        ctx.lineTo(dx + Math.cos(a3) * dw * 0.8, dy + Math.sin(a3) * dw * 0.8);
        ctx.stroke();
      }
      const pu = ((t * 0.6) % 1 + 1) % 1;
      ctx.fillStyle = layer.col;
      ctx.beginPath();
      ctx.arc(dx - dw * 0.34 + pu * dw * 0.68, dy, 4.5, 0, K.TAU);
      ctx.fill();
      // a tiny readout bar beside the die
      ctx.fillStyle = 'rgba(47,191,135,0.75)';
      const bw2 = lw * 0.34 * (0.6 + 0.4 * Math.abs(Math.sin(t * 0.9)));
      rr(ctx, dx + dw * 0.9, dy - 7, bw2, 14, 7);
      ctx.fill();
    } else if (i === 2) {
      // patch antenna meander over a ground-plane hatch
      ctx.strokeStyle = 'rgba(220,232,245,0.12)';
      ctx.lineWidth = 1.5;
      for (let gx = lx + 12; gx < lx + lw; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, ly + 8);
        ctx.lineTo(gx, ly + lh - 8);
        ctx.stroke();
      }
      ctx.strokeStyle = layer.col;
      ctx.lineWidth = Math.max(4, lh * 0.07);
      ctx.lineCap = 'round';
      const mw = lw * 0.46;
      const mh = lh * 0.56;
      const mx0 = lx + lw * 0.2;
      const my0 = ly + (lh - mh) / 2;
      const rowsM = 3;
      ctx.beginPath();
      for (let r2 = 0; r2 < rowsM; r2++) {
        const yy = my0 + (mh * r2) / (rowsM - 1);
        if (r2 % 2 === 0) {
          ctx.moveTo(mx0, yy);
          ctx.lineTo(mx0 + mw, yy);
        } else {
          ctx.moveTo(mx0 + mw, yy);
          ctx.lineTo(mx0, yy);
        }
        if (r2 < rowsM - 1) {
          const ny = my0 + (mh * (r2 + 1)) / (rowsM - 1);
          const xx = r2 % 2 === 0 ? mx0 + mw : mx0;
          ctx.lineTo(xx, ny);
        }
      }
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(mx0 + mw / 2, ly + lh * 0.84, 5, 0, K.TAU);
      ctx.fill();
    } else {
      // battery cell with charge bar
      rr(ctx, lx + lw * 0.14, ly + lh * 0.2, lw * 0.5, lh * 0.6, 12);
      ctx.strokeStyle = layer.col;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = layer.col;
      ctx.fillRect(lx + lw * 0.64, ly + lh * 0.38, 9, lh * 0.24);
      const chg = 0.55 + 0.3 * Math.sin(t * 0.8);
      rr(ctx, lx + lw * 0.17, ly + lh * 0.27, lw * 0.44 * chg, lh * 0.46, 8);
      ctx.globalAlpha *= 0.85;
      ctx.fill();
      ctx.globalAlpha *= 1 / 0.85;
      K.mono('LI-ION', lx + lw * 0.72, ly + lh * 0.68, 17, 'rgba(220,232,245,0.6)', { ls: 2 });
    }
    ctx.restore();
    // layer label on its own row of the right rail
    const labX = lx + lw + 28;
    K.disp(layer.name, labX, ly + lh * 0.52, 28, layer.col, { weight: 800 });
    K.mono(layer.sub.toUpperCase(), labX, ly + lh * 0.52 + 30, 17, 'rgba(220,232,245,0.65)', { ls: 2 });
    ctx.restore();
  });
  ctx.restore();
}

/* ── Plane legend panel ────────────────────────────────────────────────── */

/**
 * The six orbital planes as a legend: one row per plane with a mini tilted
 * ellipse (drawn with that plane's true squash and rotation), its satellite
 * count and its slot span. Rows light up in order with o.up (0..6).
 */
export function planeLegend(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const up = o.up ?? 6;
  const rh = 62;
  const h = 70 + PLANES.length * rh;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 9, w, h, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(11,13,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,245,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  K.mono('ENAM BIDANG ORBIT', x + 28, y + 42, 20, '#ffffff', { ls: 2 });
  K.mono('A - F', x + w - 28, y + 42, 18, color, { align: 'right', ls: 2 });
  PLANES.forEach((pl, i) => {
    const ry = y + 60 + i * rh;
    const ru = clamp(up - i);
    if (ru <= 0.002) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k) * (0.35 + 0.65 * ru);
    // letter plate
    rr(ctx, x + 28, ry + 8, 52, 40, 10);
    ctx.fillStyle = K.rgba(color, 0.22);
    ctx.fill();
    ctx.strokeStyle = K.rgba(color, 0.8);
    ctx.lineWidth = 2;
    ctx.stroke();
    K.disp(pl.name, x + 54, ry + 36, 28, '#ffffff', { align: 'center', weight: 800 });
    // mini ellipse with the plane's own squash and rotation
    const ecx = x + w * 0.42;
    const ecy = ry + 28;
    const erx = w * 0.16;
    const ery = Math.min(erx * pl.squash, 30);
    orbitRing(K, ecx, ecy, erx, ery, pl.rot, ru, color, { lw: 2.2 });
    // two satellites frozen on the mini ring
    for (const ph of [0.7, 2.9]) {
      const [sx, sy] = ringPoint(ecx, ecy, erx, ery, pl.rot, ph + t * 0.25);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, K.TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(ecx, ecy, 9, 0, K.TAU);
    ctx.fillStyle = '#4a6650';
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,232,245,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    K.mono(`${pl.count} SATELIT`, x + w - 28, ry + 32, 19, 'rgba(220,232,245,0.88)', { align: 'right', ls: 1 });
    K.mono(`TIAP ${pl.count * 60} DERAJAT`, x + w - 28, ry + 54, 15, 'rgba(220,232,245,0.5)', { align: 'right', ls: 1 });
    ctx.restore();
  });
  ctx.restore();
}

/* ── Signal clock scene ────────────────────────────────────────────────── */

/**
 * The two clock stamps the whole method rests on: the satellite stamps its
 * sending time, light carries the stamp across 20,200 km, and the phone
 * stamps the arrival. The delta plate states the one subtraction that matters.
 */
export function signalClockScene(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr, lerp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const satX = x + w * 0.16;
  const satY = y + h * 0.2;
  const phX = x + w * 0.84;
  const phY = y + h * 0.82;
  // satellite with its send stamp
  satellite(K, satX, satY, Math.max(96, w * 0.13), 0.12, clamp(k), t, { phase: 3 });
  chip(K, 'KIRIM: T0', satX, satY + Math.max(96, w * 0.13) * 0.66, clamp(k), color, { size: 20 });
  // the long ruler between them
  const trackY = y + h * 0.52;
  const x0 = x + w * 0.08;
  const x1 = x + w * 0.92;
  ctx.strokeStyle = 'rgba(220,232,245,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0, trackY);
  ctx.lineTo(x1, trackY);
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const tx = x0 + ((x1 - x0) * i) / 10;
    ctx.strokeStyle = i === 10 ? color : 'rgba(220,232,245,0.6)';
    ctx.lineWidth = i % 5 === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.moveTo(tx, trackY - 10);
    ctx.lineTo(tx, trackY + (i % 5 === 0 ? 18 : 10));
    ctx.stroke();
  }
  // travelling stamp pulse
  const pu = ((t * 0.3) % 1 + 1) % 1;
  const px2 = lerp(x0, x1, pu);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px2, trackY, 9, 0, K.TAU);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px2, trackY, 19, 0, K.TAU);
  ctx.stroke();
  // beams satellite -> track start, track end -> phone
  signalBeam(K, satX + 20, satY + 26, x0 + 30, trackY - 6, clamp(k), t, color, { bend: 24, lw: 3, pulses: 2, head: 14 });
  signalBeam(K, x1 - 30, trackY + 6, phX - 16, phY - 30, clamp(k), t, color, { bend: 24, lw: 3, pulses: 2, head: 14 });
  // phone with its receive stamp
  phone(K, phX, phY, Math.max(118, w * 0.17), -0.05, clamp(k), t, {
    mode: 'map',
    color: color,
    routeK: 0,
    discK: 0,
    bars: 0,
  });
  chip(K, 'TERIMA: T1', phX, phY - Math.max(118, w * 0.17) * 1.18, clamp(k), '#2fbf87', { size: 20 });
  // ruler labels on top of everything so no device can bury them
  K.mono('0 KM', x0, trackY + 44, 18, 'rgba(220,232,245,0.65)', { align: 'center', ls: 1 });
  K.mono('20.200 KM', x1, trackY + 44, 18, color, { align: 'center', ls: 1 });
  K.mono('CAHAYA: 67 MS', (x0 + x1) / 2, trackY + 44, 18, '#ffffff', { align: 'center', ls: 1 });
  // the delta plate
  const pw = w * 0.52;
  const ph = 74;
  const pxp = x + (w - pw) / 2;
  const pyp = y + h * 0.68;
  rr(ctx, pxp + 3, pyp + 8, pw, ph, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, pxp, pyp, pw, ph, 16);
  ctx.fillStyle = 'rgba(9,13,19,0.94)';
  ctx.fill();
  ctx.strokeStyle = K.rgba(color, 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
  K.disp('DT = T1 - T0', pxp + pw / 2, pyp + 48, 36, '#ffffff', { align: 'center', weight: 800 });
  ctx.restore();
}

/* ── Four-unknowns solver cards ────────────────────────────────────────── */

/**
 * The four unknowns as four equation cards in a row: X, Y, Z and the phone
 * clock bias. Each card fills with its own pseudo-equation as o.u completes it.
 */
export function solveSteps(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const u = clamp(o.u ?? 1);
  const cards = [
    { sym: 'X', label: 'TIMUR-BARAT', col: '#7cc6fe' },
    { sym: 'Y', label: 'UTARA-SELATAN', col: '#f2c14e' },
    { sym: 'Z', label: 'TINGGI', col: '#2fbf87' },
    { sym: 'DT', label: 'JAM HP', col: '#e4574c' },
  ];
  const gap = 16;
  const cw4 = (w - gap * (cards.length - 1)) / cards.length;
  const ch4 = 210;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  cards.forEach((card, i) => {
    const cxp = x + i * (cw4 + gap);
    const ru = clamp(u * 4 - i * 0.8);
    if (ru <= 0.002) return;
    ctx.save();
    ctx.translate(cxp + cw4 / 2, y + (1 - K.E.outExpo(clamp(ru))) * 26);
    ctx.globalAlpha *= clamp(k) * (0.3 + 0.7 * ru);
    rr(ctx, -cw4 / 2 + 3, 8, cw4, ch4, 18);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    rr(ctx, -cw4 / 2, 0, cw4, ch4, 18);
    ctx.fillStyle = 'rgba(11,13,18,0.94)';
    ctx.fill();
    ctx.strokeStyle = K.rgba(card.col, 0.85);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    K.disp(card.sym, 0, 62, 58, card.col, { align: 'center', weight: 800 });
    K.mono(card.label, 0, 92, 17, 'rgba(220,232,245,0.75)', { align: 'center', ls: 1 });
    // pseudo-equation bars
    const terms = 3 + (i % 2);
    for (let r2 = 0; r2 < terms; r2++) {
      const seed = Math.sin(i * 17.3 + r2 * 41.1) * 43758.5;
      const frac = seed - Math.floor(seed);
      const bw2 = cw4 * (0.35 + frac * 0.4) * clamp(ru * 1.6 - r2 * 0.25);
      if (bw2 <= 4) continue;
      rr(ctx, -cw4 * 0.36, 118 + r2 * 26, bw2, 13, 6);
      ctx.fillStyle = K.rgba(card.col, 0.5);
      ctx.fill();
    }
    if (ru > 0.85) {
      K.ok(0, ch4 - 26, 16, clamp(k), { color: card.col });
    }
    ctx.restore();
  });
  ctx.restore();
}

/* ── Orbital period dial ───────────────────────────────────────────────── */

/**
 * The orbital period as a small instrument: an orbit ellipse with a moving
 * satellite and ghost trail on the left, and a clock face set to 11:58 —
 * one half of the GPS day — on the right.
 */
export function periodDial(K, x, y, w, h, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  rr(ctx, x + 3, y + 8, w, h, 20);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fill();
  rr(ctx, x, y, w, h, 20);
  ctx.fillStyle = 'rgba(11,13,18,0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,245,0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  K.mono('PERIODE ORBIT', x + 26, y + 36, 19, '#ffffff', { ls: 2 });
  // the ellipse with its planet and traveller
  const ecx = x + w * 0.3;
  const ecy = y + h * 0.56;
  const erx = w * 0.24;
  const ery = erx * 0.42;
  orbitRing(K, ecx, ecy, erx, ery, -0.3, clamp(k), color, { lw: 2.4 });
  ctx.fillStyle = '#4a6650';
  ctx.beginPath();
  ctx.arc(ecx, ecy, Math.max(13, erx * 0.16), 0, K.TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,232,245,0.7)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  const ang = t * 0.55;
  for (let gi = 5; gi >= 0; gi--) {
    const [gx3, gy3] = ringPoint(ecx, ecy, erx, ery, -0.3, ang - gi * 0.16);
    const ga = gi === 0 ? 1 : 0.34 - gi * 0.05;
    satellite(K, gx3, gy3, Math.max(30, erx * 0.3) * (1 - gi * 0.07), -0.2, clamp(k) * ga, t, { phase: gi });
  }
  // the 11:58 clock, hands drawn fixed
  const ccx = x + w * 0.78;
  const ccy = y + h * 0.54;
  const cr = Math.min(w * 0.16, h * 0.3);
  ctx.fillStyle = '#121822';
  ctx.beginPath();
  ctx.arc(ccx, ccy, cr, 0, K.TAU);
  ctx.fill();
  ctx.strokeStyle = STEEL;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,232,245,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 12; i++) {
    const a3 = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(ccx + Math.sin(a3) * cr * 0.8, ccy - Math.cos(a3) * cr * 0.8);
    ctx.lineTo(ccx + Math.sin(a3) * cr * 0.92, ccy - Math.cos(a3) * cr * 0.92);
    ctx.stroke();
  }
  const handFixed = (ang2, len, lw) => {
    ctx.strokeStyle = '#e8ecf2';
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ccx, ccy);
    ctx.lineTo(ccx + Math.sin(ang2) * len, ccy - Math.cos(ang2) * len);
    ctx.stroke();
  };
  // 11:58 -> hour hand just before 12, minute hand on 58 minutes
  handFixed(((11 + 58 / 60) / 12) * Math.PI * 2, cr * 0.52, 4);
  handFixed((58 / 60) * Math.PI * 2, cr * 0.76, 3);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  const secA = (t * Math.PI * 2) / 12;
  ctx.beginPath();
  ctx.moveTo(ccx, ccy);
  ctx.lineTo(ccx + Math.sin(secA) * cr * 0.84, ccy - Math.cos(secA) * cr * 0.84);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(ccx, ccy, 4, 0, K.TAU);
  ctx.fill();
  K.disp('11:58', ccx, ccy + cr + 34, 34, color, { align: 'center', weight: 800 });
  K.mono('2 KALI SEHARI', ccx, ccy + cr + 58, 16, 'rgba(220,232,245,0.65)', { align: 'center', ls: 2 });
  void o;
  ctx.restore();
}

/* ── GPS history strip ─────────────────────────────────────────────────── */

/**
 * Four dates that made the constellation: a timeline strip with year discs,
 * a growing signal line and one-line captions under each milestone.
 */
export function historyStrip(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const events = [
    { year: '1973', label: 'PROGRAM DIMULAI', sub: 'akhirnya satu sistem' },
    { year: '1978', label: 'SATELIT PERTAMA', sub: 'uji coba di orbit' },
    { year: '1995', label: '24 SATELIT AKTIF', sub: 'cakupan penuh' },
    { year: '2000', label: 'AKURASI DIBUKA', sub: 'untuk publik sipil' },
  ];
  const u = clamp(o.u ?? 1);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  K.mono('SEJARAH SINGKAT KONSTELASI', x, y - 16, 19, 'rgba(220,232,245,0.7)', { ls: 2 });
  const lineY = y + 34;
  ctx.strokeStyle = 'rgba(220,232,245,0.3)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, lineY);
  ctx.lineTo(x + w, lineY);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, lineY);
  ctx.lineTo(x + w * clamp(k * 1.4), lineY);
  ctx.stroke();
  events.forEach((ev, i) => {
    const ex = x + (w * (i + 0.5)) / events.length;
    const lit = clamp(u * 4 - i * 0.8);
    if (lit <= 0.002) return;
    ctx.fillStyle = lit > 0.4 ? color : 'rgba(220,232,245,0.5)';
    ctx.beginPath();
    ctx.arc(ex, lineY, 13, 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    K.disp(ev.year, ex, lineY - 26, 36, '#ffffff', { align: 'center', weight: 800 });
    K.mono(ev.label, ex, lineY + 44, 17, lit > 0.4 ? color : 'rgba(220,232,245,0.6)', { align: 'center', ls: 1 });
    K.mono(ev.sub.toUpperCase(), ex, lineY + 68, 15, 'rgba(220,232,245,0.55)', { align: 'center', ls: 1 });
  });
  void t;
  ctx.restore();
}

/* ── Decode steps stepper ──────────────────────────────────────────────── */

/**
 * The receiver pipeline as four numbered stages across a rail:
 * catch the signal, measure the stamp, turn stamps into distances, solve.
 * Each stage carries a small drawn pictogram; stages light with o.u.
 */
export function decodeSteps(K, x, y, w, k, t, color, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, rr } = K;
  const u = clamp(o.u ?? 1);
  const steps = [
    { label: 'TANGKAP', sub: 'ANTENA HP', col: color },
    { label: 'UKUR DT', sub: 'STEMPEL TIBA', col: '#f2c14e' },
    { label: 'JARAK', sub: 'DT X CAHAYA', col: '#2fbf87' },
    { label: 'TITIK', sub: 'SOLUSI LAYAR', col: '#e4574c' },
  ];
  const gap = 18;
  const cw5 = (w - gap * (steps.length - 1)) / steps.length;
  const ch5 = 150;
  const cy5 = y + ch5 / 2;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // rail behind the stage discs
  ctx.strokeStyle = 'rgba(220,232,245,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + cw5 / 2, cy5 - 34);
  ctx.lineTo(x + w - cw5 / 2, cy5 - 34);
  ctx.stroke();
  steps.forEach((st, i) => {
    const cxp = x + i * (cw5 + gap) + cw5 / 2;
    const ru = clamp(u * 4 - i * 0.75);
    if (ru <= 0.002) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k) * (0.35 + 0.65 * ru);
    const bobY = Math.sin(t * 1.3 + i * 1.8) * 3;
    // stage card
    rr(ctx, cxp - cw5 / 2 + 3, y + 8, cw5, ch5, 16);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fill();
    rr(ctx, cxp - cw5 / 2, y, cw5, ch5, 16);
    ctx.fillStyle = 'rgba(11,13,18,0.92)';
    ctx.fill();
    ctx.strokeStyle = K.rgba(st.col, ru > 0.4 ? 0.85 : 0.4);
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // pictogram per stage, centred in the card top half
    const gY = y + 44 + bobY;
    if (i === 0) {
      // antenna arcs over a base dot
      for (let arc = 0; arc < 3; arc++) {
        ctx.strokeStyle = K.rgba(st.col, 0.85 - arc * 0.22);
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(cxp, gY + 16, 10 + arc * 11, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cxp, gY + 16, 5, 0, K.TAU);
      ctx.fill();
    } else if (i === 1) {
      // mini clock with a ticking second hand
      ctx.strokeStyle = st.col;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cxp, gY, 22, 0, K.TAU);
      ctx.stroke();
      const sa = (t * Math.PI * 2) / 6;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cxp, gY);
      ctx.lineTo(cxp + Math.sin(sa) * 16, gY - Math.cos(sa) * 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cxp, gY);
      ctx.lineTo(cxp + 10, gY - 8);
      ctx.stroke();
    } else if (i === 2) {
      // ruled beam segment with end ticks
      ctx.strokeStyle = st.col;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cxp - 34, gY);
      ctx.lineTo(cxp + 34, gY);
      ctx.stroke();
      ctx.lineWidth = 3.5;
      for (const ex of [-34, 0, 34]) {
        ctx.beginPath();
        ctx.moveTo(cxp + ex, gY - 10);
        ctx.lineTo(cxp + ex, gY + 10);
        ctx.stroke();
      }
    } else {
      // pin
      pin(K, cxp, gY + 12, 30, st.col, 1);
    }
    K.disp(st.label, cxp, y + 104, 30, '#ffffff', { align: 'center', weight: 800 });
    K.mono(st.sub, cxp, y + 130, 16, st.col, { align: 'center', ls: 1 });
    // numbered disc on the rail
    ctx.fillStyle = ru > 0.4 ? st.col : '#5a6a80';
    ctx.beginPath();
    ctx.arc(cxp, cy5 - 34, 17, 0, K.TAU);
    ctx.fill();
    K.disp(String(i + 1), cxp, cy5 - 34 + 7, 24, '#10151d', { align: 'center', weight: 800 });
    ctx.restore();
    // arrow to the next stage
    if (i < steps.length - 1) {
      const ax = cxp + cw5 / 2 + gap / 2;
      ctx.strokeStyle = K.rgba('#ffffff', 0.55 * clamp(k));
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ax - 6, cy5 - 34);
      ctx.lineTo(ax + 6, cy5 - 34);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.moveTo(ax + 11, cy5 - 34);
      ctx.lineTo(ax + 2, cy5 - 41);
      ctx.lineTo(ax + 2, cy5 - 27);
      ctx.closePath();
      ctx.fill();
    }
  });
  ctx.restore();
}

/** Town markers over a globe disc: a warm dot and a small name. */
export function townLabels(K, cx, cy, r, k, t, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const rotT = o.rot ?? 0;
  const csT = Math.cos(rotT);
  const snT = Math.sin(rotT);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const fsT = Math.max(14, r * 0.05);
  const offT = Math.max(8, r * 0.03);
  ctx.font = K.fontOf(700, fsT, K.SANS);
  ctx.letterSpacing = '2px';
  // greedy placement in catalogue (priority) order: a name is drawn only if its
  // box does not hit a name already placed this frame, so clusters stay legible
  const placed = [];
  for (const town of TOWN_LABELS) {
    const x = cx + (town.x * csT - town.y * snT) * r;
    const y = cy + (town.x * snT + town.y * csT) * r;
    const boost = 0.7 + 0.3 * Math.sin(t * 1.4 + town.x * 20);
    ctx.fillStyle = `rgba(255,214,140,${(0.85 * boost).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(2.2, r * 0.012), 0, K.TAU);
    ctx.fill();
    if (r > 200) {
      const tw = ctx.measureText(town.name).width + 2 * town.name.length;
      const box = [x + offT - 3, y - fsT * 0.85, x + offT + tw + 3, y + fsT * 0.35];
      const clash = placed.some(([a, b, c, d]) => box[0] < c && box[2] > a && box[1] < d && box[3] > b);
      if (!clash) {
        placed.push(box);
        ctx.fillStyle = 'rgba(240,246,252,0.8)';
        ctx.strokeStyle = 'rgba(10,16,22,0.65)';
        ctx.lineWidth = 3;
        ctx.textAlign = 'left';
        ctx.strokeText(town.name, x + offT, y + 4);
        ctx.fillText(town.name, x + offT, y + 4);
      }
    }
  }
  ctx.restore();
}
