// art2.js — the code-drawn illustration layer (2/2): codec frames, bandwidth bars, racks, maps,
// the quality ladder and the travelling packets. Canvas 2D only; muted colours, no neon.
import { PAPER } from './look.js';
import { iconTile, connector } from './art.js';

const HAIR = 'rgba(232,238,245,0.16)';
const DIM = 'rgba(232,238,245,0.5)';

/* ── codec ────────────────────────────────────────────────────────────── */

/**
 * A grid of frames with I / P / B markers. Frames after the first are mostly empty: only the
 * blocks that changed are painted, which is the whole idea of inter-frame compression.
 */
export function frameGrid(K, x, y, w, h, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#d98c5f';
  const cols = o.cols ?? 4;
  const rows = o.rows ?? 3;
  const kinds = ['I', 'P', 'B', 'P', 'B', 'P', 'B', 'P', 'B', 'P', 'B', 'P'];
  const gap = 10;
  const fw = (w - gap * (cols - 1)) / cols;
  const fh = (h - gap * (rows - 1)) / rows;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const fx = x - w / 2 + c * (fw + gap);
      const fy = y - h / 2 + r * (fh + gap);
      const kind = kinds[i % kinds.length];
      // frame body
      K.rr(ctx, fx, fy, fw, fh, 6);
      ctx.fillStyle = kind === 'I' ? 'rgba(28,36,47,0.95)' : 'rgba(18,24,32,0.9)';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = kind === 'I' ? K.rgba(acc, 0.5) : 'rgba(232,238,245,0.14)';
      ctx.stroke();
      // content: the I frame is complete, the others only carry the changed blocks
      ctx.save();
      K.rr(ctx, fx, fy, fw, fh, 6);
      ctx.clip();
      if (kind === 'I') {
        const g = ctx.createLinearGradient(fx, fy, fx, fy + fh);
        g.addColorStop(0, '#2b3746');
        g.addColorStop(1, '#18202a');
        ctx.fillStyle = g;
        ctx.fillRect(fx, fy, fw, fh);
        ctx.fillStyle = 'rgba(233,180,76,0.5)';
        ctx.beginPath();
        ctx.arc(fx + fw * 0.3, fy + fh * 0.34, Math.min(fw, fh) * 0.14, 0, K.TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(12,16,22,0.9)';
        ctx.beginPath();
        ctx.moveTo(fx, fy + fh);
        ctx.lineTo(fx, fy + fh * 0.66);
        ctx.lineTo(fx + fw * 0.4, fy + fh * 0.44);
        ctx.lineTo(fx + fw * 0.72, fy + fh * 0.7);
        ctx.lineTo(fx + fw, fy + fh * 0.5);
        ctx.lineTo(fx + fw, fy + fh);
        ctx.closePath();
        ctx.fill();
      } else {
        // a ghost of the previous picture, then the blocks that actually changed
        ctx.fillStyle = 'rgba(232,238,245,0.05)';
        ctx.fillRect(fx + 6, fy + 6, fw - 12, fh - 12);
        // the reference frame this one predicts from
        ctx.strokeStyle = 'rgba(232,238,245,0.2)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([3, 3]);
        K.rr(ctx, fx + 10, fy + 10, fw - 20, fh - 20, 4);
        ctx.stroke();
        ctx.setLineDash([]);
        K.ico('arrowR', fx + fw - 15, fy + 15, 15, 'rgba(232,238,245,0.4)', 2);
        const bx = fx + 6;
        const by = fy + 6;
        const bw = (fw - 12) / 3;
        const bh = (fh - 12) / 3;
        const on = o.step ?? 1;
        for (let b = 0; b < 9; b++) {
          const lit = ((b * 7 + i * 3) % 5) < on;
          if (!lit) continue;
          ctx.fillStyle = K.rgba(acc, 0.42);
          K.rr(ctx, bx + (b % 3) * bw + 1, by + Math.floor(b / 3) * bh + 1, bw - 2, bh - 2, 2);
          ctx.fill();
        }
      }
      ctx.restore();
      // kind marker (still under the outer alpha, outside the clip)
      K.mono(kind, fx + 8, fy + 20, 17, kind === 'I' ? acc : 'rgba(232,238,245,0.55)', { ls: 1 });
    }
  }
  ctx.restore();
}

/** Two bars: the raw bitrate (huge) against the compressed one (a sliver). */
export function sizeCompare(K, x, y, w, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.color || '#d98c5f';
  const e = E.outExpo(clamp(k));
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  const bh = 34;
  // raw
  const rawW = w * 0.94 * e;
  K.rr(ctx, x - w / 2, y - bh / 2, w * 0.94, bh, 10);
  ctx.fillStyle = 'rgba(232,238,245,0.08)';
  ctx.fill();
  K.rr(ctx, x - w / 2, y - bh / 2, Math.max(4, rawW), bh, 10);
  const rg = ctx.createLinearGradient(x - w / 2, 0, x - w / 2 + rawW, 0);
  rg.addColorStop(0, '#7a6a5c');
  rg.addColorStop(1, '#a08a72');
  ctx.fillStyle = rg;
  ctx.fill();
  K.mono('3 Gbps', x - w / 2 + 14, y + 7, 22, '#0c0f14', { ls: 1 });
  // compressed
  const cw = Math.max(10, w * 0.94 * e * 0.0165);
  const cy = y + bh + 26;
  // a quiet grid behind the two bars, so the ratio is readable at a glance
  ctx.strokeStyle = 'rgba(232,238,245,0.07)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= 8; i++) {
    const gx = x - w / 2 + (w * 0.94 * i) / 8;
    ctx.beginPath();
    ctx.moveTo(gx, y - bh / 2 - 14);
    ctx.lineTo(gx, cy + bh / 2 + 14);
    ctx.stroke();
  }
  K.rr(ctx, x - w / 2, cy - bh / 2, w * 0.94, bh, 10);
  ctx.fillStyle = 'rgba(232,238,245,0.08)';
  ctx.fill();
  K.rr(ctx, x - w / 2, cy - bh / 2, cw, bh, 10);
  ctx.fillStyle = acc;
  ctx.fill();
  K.mono('5 Mbps', x - w / 2 + cw + 14, cy + 7, 22, acc, { ls: 1 });
  // the ratio between them
  if (e > 0.85) {
    K.mono('600x LEBIH RINGKAS', x - w / 2, cy + bh / 2 + 30, 22, DIM, { ls: 3 });
  }
  ctx.restore();
}

/** A rack of servers: units, vent lines and two small status lights per unit. */
export function serverRack(K, x, y, w, h, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#8fc0a9';
  const units = o.units ?? 5;
  const uh = (h - 16) / units;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 12;
  K.rr(ctx, x - w / 2, y - h / 2, w, h, 16);
  ctx.fillStyle = '#151c25';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = HAIR;
  ctx.stroke();
  K.mono('EDGE', x, y - h / 2 - 14, 18, K.rgba(acc, 0.85), { align: 'center', ls: 3 });
  for (let i = 0; i < units; i++) {
    const uy = y - h / 2 + 8 + i * uh;
    K.rr(ctx, x - w / 2 + 10, uy, w - 20, uh - 8, 7);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(29,37,49,0.95)' : 'rgba(24,31,41,0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232,238,245,0.1)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // vents
    ctx.fillStyle = 'rgba(232,238,245,0.1)';
    for (let v = 0; v < 5; v++) {
      K.rr(ctx, x - w / 2 + 22 + v * 13, uy + 12, 7, uh - 30, 3);
      ctx.fill();
    }
    // status lights: muted, never a glow
    const lit = 0.4 + 0.6 * Math.abs(Math.sin((o.t ?? 0) * 1.1 + i * 1.3));
    ctx.fillStyle = K.rgba(acc, 0.35 + 0.45 * lit);
    ctx.beginPath();
    ctx.arc(x + w / 2 - 40, uy + uh / 2 - 4, 4.2, 0, K.TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(232,238,245,0.22)';
    ctx.beginPath();
    ctx.arc(x + w / 2 - 26, uy + uh / 2 - 4, 4.2, 0, K.TAU);
    ctx.fill();
  }
  // the uplink leaving the rack
  ctx.strokeStyle = 'rgba(232,238,245,0.18)';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const sx = x - w / 2 + 30 + i * 13;
    ctx.beginPath();
    ctx.moveTo(sx, y + h / 2 - 2);
    ctx.bezierCurveTo(sx, y + h / 2 + 14, sx + 18, y + h / 2 + 20, sx + 34, y + h / 2 + 30);
    ctx.stroke();
  }
  ctx.restore();
}

/* ── map ──────────────────────────────────────────────────────────────── */

/** A rounded landmass blob (deterministic wobble by seed). */
function landmass(ctx, K, cx, cy, rx, ry, seed) {
  ctx.beginPath();
  const n = 14;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * K.TAU;
    const wob = 1 + 0.13 * Math.sin(a * 3 + seed) + 0.07 * Math.cos(a * 5 + seed * 2);
    const px = cx + Math.cos(a) * rx * wob;
    const py = cy + Math.sin(a) * ry * wob;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** An abstract region map: landmasses, city nodes and arcs from the user to the edge servers. */
export function regionMap(K, x, y, w, h, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#8fc0a9';
  const arcs = o.arcs ?? 0;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // landmasses
  const blobs = [
    [x - w * 0.26, y - h * 0.12, w * 0.24, h * 0.3, 1.2],
    [x + w * 0.04, y - h * 0.2, w * 0.2, h * 0.24, 2.7],
    [x + w * 0.3, y + h * 0.06, w * 0.22, h * 0.26, 4.1],
    [x - w * 0.08, y + h * 0.24, w * 0.26, h * 0.2, 5.6],
  ];
  blobs.forEach(([bx, by, rx, ry, seed], i) => {
    landmass(ctx, K, bx, by, rx, ry, seed);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(24,32,42,0.9)' : 'rgba(21,28,37,0.9)';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(232,238,245,0.12)';
    ctx.stroke();
  });
  // nodes: the user (bottom left) and three edge servers
  const user = [x - w * 0.34, y + h * 0.34];
  const edges = [
    [x - w * 0.02, y + h * 0.02],
    [x + w * 0.26, y - h * 0.16],
    [x + w * 0.3, y + h * 0.26],
  ];
  ctx.save();
  ctx.setLineDash([6, 7]);
  edges.forEach((e, i) => {
    const p = clamp(arcs * 3 - i);
    if (p <= 0) return;
    const mx = (user[0] + e[0]) / 2;
    const my = (user[1] + e[1]) / 2 - h * 0.16;
    ctx.strokeStyle = K.rgba(acc, 0.55);
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(user[0], user[1]);
    ctx.quadraticCurveTo(mx, my, K.lerp(user[0], e[0], p), K.lerp(user[1], e[1], p));
    ctx.stroke();
    // a packet travelling on the arc
    const t = (o.t ?? 0) * 0.5 + i * 0.33;
    const q = t % 1;
    const px = (1 - q) * (1 - q) * user[0] + 2 * (1 - q) * q * mx + q * q * e[0];
    const py = (1 - q) * (1 - q) * user[1] + 2 * (1 - q) * q * my + q * q * e[1];
    ctx.setLineDash([]);
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(px, py, 4.5, 0, K.TAU);
    ctx.fill();
    ctx.setLineDash([6, 7]);
  });
  ctx.restore();
  // node dots
  const dot = (p, r, col, ring) => {
    if (ring) {
      ctx.strokeStyle = K.rgba(col, 0.4);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p[0], p[1], r * 2.4, 0, K.TAU);
      ctx.stroke();
    }
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(p[0], p[1], r, 0, K.TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(12,15,20,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  edges.forEach((e, i) => {
    if (arcs * 3 - i > 0.05) dot(e, 7, acc, true);
  });
  ctx.strokeStyle = 'rgba(233,180,76,0.22)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(user[0], user[1], 46, 0, K.TAU);
  ctx.stroke();
  dot(user, 8, '#e9b44c', true);
  K.mono('KAMU', user[0], user[1] + 30, 18, 'rgba(232,238,245,0.6)', { align: 'center', ls: 2 });
  edges.forEach((e, i) => {
    if (arcs * 3 - i > 0.6) K.mono('EDGE', e[0], e[1] - 18, 17, acc, { align: 'center', ls: 2 });
  });
  // legend, bottom right where no landmass reaches
  const lx = x + w / 2 - 176;
  const ly = y + h / 2 - 24;
  ctx.fillStyle = acc;
  ctx.beginPath();
  ctx.arc(lx, ly, 5, 0, K.TAU);
  ctx.fill();
  K.mono('EDGE', lx + 13, ly + 6, 16, 'rgba(232,238,245,0.5)', { ls: 2 });
  ctx.fillStyle = '#e9b44c';
  ctx.beginPath();
  ctx.arc(lx + 74, ly, 5, 0, K.TAU);
  ctx.fill();
  K.mono('KAMU', lx + 87, ly + 6, 16, 'rgba(232,238,245,0.5)', { ls: 2 });
  ctx.restore();
}

/* ── quality ladder ───────────────────────────────────────────────────── */

/** The adaptive-bitrate ladder: five rungs, the active one lit, the others dimmed. */
export function qualityLadder(K, x, y, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.color || '#8fc0a9';
  const rungs = [
    ['240p', '0.3 Mbps'],
    ['480p', '1.0 Mbps'],
    ['720p', '2.5 Mbps'],
    ['1080p', '5.0 Mbps'],
    ['4K', '25 Mbps'],
  ];
  const active = o.active ?? 3;
  const rw = 190;
  const rh = 62;
  const gap = 12;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  K.mono('MBPS', x + rw / 2 - 22, y + (rungs.length - 1) * (rh + gap) * -1 - rh / 2 - 26, 17, 'rgba(232,238,245,0.4)', { align: 'right', ls: 2 });
  rungs.forEach((r, i) => {
    const e = E.outExpo(clamp(k * 1.6 - i * 0.12));
    if (e <= 0.002) return;
    const ry = y - (rungs.length - 1 - i) * (rh + gap);
    const on = clamp(active - i + 0.5);
    ctx.save();
    ctx.globalAlpha *= e;
    K.rr(ctx, x - rw / 2, ry - rh / 2, rw, rh, 12);
    ctx.fillStyle = on > 0.5 ? K.rgba(acc, 0.2) : 'rgba(22,29,38,0.92)';
    ctx.fill();
    ctx.lineWidth = on > 0.5 ? 2 : 1.3;
    ctx.strokeStyle = on > 0.5 ? acc : 'rgba(232,238,245,0.16)';
    ctx.stroke();
    if (on > 0.5) {
      ctx.fillStyle = acc;
      K.rr(ctx, x - rw / 2, ry - rh / 2, 6, rh, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - rw / 2 - 24, ry);
      ctx.lineTo(x - rw / 2 - 9, ry - 10);
      ctx.lineTo(x - rw / 2 - 9, ry + 10);
      ctx.closePath();
      ctx.fill();
    }
    K.mono(r[0], x - rw / 2 + 22, ry + 7, 24, on > 0.5 ? '#ffffff' : 'rgba(232,238,245,0.6)', { ls: 1 });
    K.mono(r[1], x + rw / 2 - 22, ry + 7, 20, on > 0.5 ? acc : 'rgba(232,238,245,0.4)', { align: 'right', ls: 1 });
    ctx.restore();
  });
  ctx.restore();
}

/* ── flows and packets ────────────────────────────────────────────────── */

/** Packets travelling from (x1,y1) to (x2,y2) along a gentle curve. */
export function packetFlow(K, x1, y1, x2, y2, t, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#6fb3c4';
  const n = o.n ?? 6;
  const bend = o.bend ?? 0;
  const mx = (x1 + x2) / 2 - bend;
  const my = (y1 + y2) / 2 - bend * 0.6;
  const point = (q) => [
    (1 - q) * (1 - q) * x1 + 2 * (1 - q) * q * mx + q * q * x2,
    (1 - q) * (1 - q) * y1 + 2 * (1 - q) * q * my + q * q * y2,
  ];
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // the path itself, drawn once
  if (o.path !== false) {
    ctx.strokeStyle = 'rgba(232,238,245,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
  }
  for (let i = 0; i < n; i++) {
    const q = ((t * (o.speed ?? 0.42) + i / n) % 1);
    const [px, py] = point(q);
    const a = Math.sin(q * Math.PI);
    ctx.globalAlpha *= clamp(k) * (0.35 + 0.65 * a);
    ctx.fillStyle = acc;
    const s = (o.size ?? 7) * (0.7 + 0.5 * a);
    K.rr(ctx, px - s / 2, py - s / 2, s, s, s * 0.3);
    ctx.fill();
  }
  ctx.restore();
}

/** A small card with one mono value and a caption line. */
export function metricCard(K, x, y, w, h, k, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#e9b44c';
  K.card(x - w / 2, y - h / 2, w, h, k, { r: 16, accent: acc, fill: 'rgba(14,19,26,0.94)' });
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  K.mono(o.caption || '', x - w / 2 + 24, y - h / 2 + 34, 19, 'rgba(232,238,245,0.5)', { ls: 2.5 });
  const size = K.fit(o.value || '', w - 48, o.size || 62, 800, K.DISPLAY, -2);
  K.disp(o.value || '', x - w / 2 + 24, y + h / 2 - 26, size, o.valueColor || '#ffffff', { weight: 800 });
  ctx.restore();
}

/** A row of ticks: `total` slots, `cur` of them filled. */
export function segmentCounter(K, x, y, cur, total, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#6fb3c4';
  const w = o.w ?? 26;
  const h = o.h ?? 12;
  const gap = 8;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  for (let i = 0; i < total; i++) {
    const on = i < cur;
    K.rr(ctx, x + i * (w + gap), y - h / 2, w, h, h / 2);
    ctx.fillStyle = on ? acc : 'rgba(232,238,245,0.16)';
    ctx.fill();
  }
  if (o.label) K.mono(o.label, x + total * (w + gap) + 14, y + 6, 20, 'rgba(232,238,245,0.55)', { ls: 2 });
  ctx.restore();
}

/** A segmented bitrate bar: `frac` of the bar filled, with a soft leading edge. */
export function bitrateBar(K, x, y, w, frac, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#8fc0a9';
  const h = o.h ?? 18;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  K.rr(ctx, x, y - h / 2, w, h, h / 2);
  ctx.fillStyle = 'rgba(232,238,245,0.12)';
  ctx.fill();
  const fw = Math.max(6, w * clamp(frac));
  K.rr(ctx, x, y - h / 2, fw, h, h / 2);
  ctx.fillStyle = acc;
  ctx.fill();
  // segment ticks over the bar
  ctx.strokeStyle = 'rgba(12,15,20,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 12; i++) {
    const tx = x + (w * i) / 12;
    ctx.beginPath();
    ctx.moveTo(tx, y - h / 2 + 3);
    ctx.lineTo(tx, y + h / 2 - 3);
    ctx.stroke();
  }
  ctx.restore();
}

/** Four steps in a row with icons, labels and dashed connectors. */
export function stepFlow(K, x, y, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#e9b44c';
  const steps = o.steps ?? [
    ['box', 'POTONG'],
    ['disk', 'SIMPAN'],
    ['speed', 'TEBAK'],
    ['download', 'KIRIM'],
  ];
  const gap = o.gap ?? 250;
  const x0 = x - ((steps.length - 1) * gap) / 2;
  ctx.save();
  for (let i = 0; i < steps.length; i++) {
    const kk = clamp(k * (steps.length + 0.6) - i * 0.55);
    if (kk <= 0.002) continue;
    const sx = x0 + i * gap;
    ctx.save();
    ctx.globalAlpha *= clamp(kk * 2.2);
    K.serif(String(i + 1), sx, y - 78, 42, acc, { align: 'center', weight: 600 });
    ctx.restore();
    iconTile(K, sx, y, 52, steps[i][0], acc, kk);
    ctx.save();
    ctx.globalAlpha *= clamp(kk * 2.2);
    K.mono(steps[i][1], sx, y + 100, 22, '#e8eef5', { align: 'center', ls: 3 });
    ctx.restore();
    if (i < steps.length - 1) {
      connector(K, sx + 66, y, sx + gap - 66, y, clamp(kk * 1.4), { color: K.rgba(acc, 0.5), dash: [6, 7] });
    }
    if (i === steps.length - 1 && o.caption) {
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2.2);
      K.mono(o.caption, x, y + 148, 20, 'rgba(232,238,245,0.5)', { align: 'center', ls: 3 });
      ctx.restore();
    }
  }
  ctx.restore();
}

/** A slow sine ribbon used as a quiet decorative element under a card. */
export function waveLine(K, x, y, w, amp, t, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#6fb3c4';
  ctx.save();
  ctx.globalAlpha *= clamp(k) * (o.alpha ?? 0.5);
  ctx.strokeStyle = acc;
  ctx.lineWidth = o.lw ?? 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const px = x - w / 2 + u * w;
    const py = y + Math.sin(u * 7 + t * (o.speed ?? 1.4)) * amp * Math.sin(u * Math.PI);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}
