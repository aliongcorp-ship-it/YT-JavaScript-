// art3.js — the measuring instruments of the chapter: the segment queue beside the buffer, the
// latency ruler of the fibre, and the small annotations that make a number readable.
// Canvas 2D only; muted colours, no neon.
import { PAPER } from './look.js';

const HAIR = 'rgba(232,238,245,0.16)';

/**
 * The queue of segments waiting in the player: `head` of them already decoded (dim), the one in
 * play bright, the rest still on their way (outlined). Drawn top to bottom.
 */
export function segmentQueue(K, x, y, n, head, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.color || '#8fa9c9';
  const cw = o.w ?? 58;
  const chh = o.h ?? 24;
  const gap = o.gap ?? 9;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  if (o.label) K.mono(o.label, x + cw / 2, y - 18, 17, 'rgba(232,238,245,0.45)', { align: 'center', ls: 2 });
  for (let i = 0; i < n; i++) {
    const e = E.outExpo(clamp(k * (n + 1) - i * 0.7));
    if (e <= 0.002) continue;
    const cy = y + i * (chh + gap) + (1 - e) * 12;
    ctx.save();
    ctx.globalAlpha *= e;
    K.rr(ctx, x, cy, cw, chh, 6);
    if (i < head) {
      ctx.fillStyle = 'rgba(232,238,245,0.1)';
      ctx.fill();
    } else if (i === head) {
      ctx.fillStyle = acc;
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(20,26,34,0.9)';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = K.rgba(acc, 0.55);
      ctx.stroke();
    }
    // the sprocket notch that ties the cell to the film strip
    ctx.fillStyle = i === head ? 'rgba(12,15,20,0.6)' : 'rgba(232,238,245,0.22)';
    K.rr(ctx, x + 7, cy + chh / 2 - 3, 5, 6, 2);
    ctx.fill();
    K.rr(ctx, x + cw - 12, cy + chh / 2 - 3, 5, 6, 2);
    ctx.fill();
    K.mono(String(i + 1).padStart(2, '0'), x + cw / 2 + 2, cy + chh / 2 + 6, 15, i === head ? '#0c0f14' : 'rgba(232,238,245,0.5)', { align: 'center', ls: 1 });
    ctx.restore();
  }
  ctx.restore();
}

/**
 * A distance ruler with a marked point: kilometres along the line, the travel time under it.
 * o.mark (0..1) is where the marker sits; o.km and o.ms are the two numbers it reports.
 */
export function latencyRuler(K, x, y, w, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp, E } = K;
  const acc = o.color || '#8fc0a9';
  const e = E.outExpo(clamp(k));
  const mark = clamp(o.mark ?? 0.5);
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // the line
  ctx.strokeStyle = 'rgba(232,238,245,0.28)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x - w / 2 + w * e, y);
  ctx.stroke();
  // ticks every 200 km
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    if (u > e + 0.001) break;
    const px = x - w / 2 + u * w;
    const big = i % 5 === 0;
    ctx.strokeStyle = big ? 'rgba(232,238,245,0.5)' : 'rgba(232,238,245,0.22)';
    ctx.lineWidth = big ? 2 : 1.4;
    ctx.beginPath();
    ctx.moveTo(px, y - (big ? 12 : 7));
    ctx.lineTo(px, y + (big ? 12 : 7));
    ctx.stroke();
  }
  // the marked point
  const mx = x - w / 2 + mark * w * e;
  if (e > 0.9) {
    ctx.strokeStyle = acc;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(mx, y - 20);
    ctx.lineTo(mx, y + 20);
    ctx.stroke();
    ctx.fillStyle = acc;
    ctx.beginPath();
    ctx.arc(mx, y, 6, 0, K.TAU);
    ctx.fill();
    K.mono(o.km || '', mx, y - 32, 22, acc, { align: 'center', ls: 1 });
    K.mono(o.ms || '', mx, y + 44, 22, PAPER, { align: 'center', ls: 1 });
    // the little arrow that shows the direction of the trip
    ctx.strokeStyle = K.rgba(acc, 0.7);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 4, y - 40);
    ctx.lineTo(x - w / 2 + 40, y - 40);
    ctx.stroke();
    ctx.fillStyle = K.rgba(acc, 0.7);
    ctx.beginPath();
    ctx.moveTo(x - w / 2 + 46, y - 40);
    ctx.lineTo(x - w / 2 + 34, y - 46);
    ctx.lineTo(x - w / 2 + 34, y - 34);
    ctx.closePath();
    ctx.fill();
  }
  // the ends of the scale
  K.mono(o.from || '0', x - w / 2, y + 44, 18, 'rgba(232,238,245,0.4)', { ls: 1 });
  K.mono(o.to || '', x + w / 2, y + 44, 18, 'rgba(232,238,245,0.4)', { align: 'right', ls: 1 });
  ctx.restore();
}

/** A small note under a number: a hairline rule with one tracked caps line. */
export function note(K, x, y, w, str, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  ctx.strokeStyle = o.color || HAIR;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - 18);
  ctx.lineTo(x + w / 2, y - 18);
  ctx.stroke();
  K.mono(str, x, y + 4, o.size || 19, o.textColor || 'rgba(232,238,245,0.55)', { align: 'center', ls: o.ls ?? 2.5 });
  ctx.restore();
}

/**
 * A two-row comparison of the same frame at two bitrates: the left half keeps its detail, the
 * right half is blocky. Drawn from the same procedural picture, so the difference is honest.
 */
export function qualityCompare(K, x, y, w, h, k = 1, o = {}) {
  if (k <= 0.002) return;
  const { ctx, clamp } = K;
  const acc = o.color || '#8fc0a9';
  const half = w / 2 - 6;
  ctx.save();
  ctx.globalAlpha *= clamp(k);
  // left: full detail
  ctx.save();
  K.rr(ctx, x - w / 2, y - h / 2, half, h, 8);
  ctx.clip();
  const g1 = ctx.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g1.addColorStop(0, '#2b3746');
  g1.addColorStop(1, '#151c25');
  ctx.fillStyle = g1;
  ctx.fillRect(x - w / 2, y - h / 2, half, h);
  ctx.fillStyle = 'rgba(233,180,76,0.6)';
  ctx.beginPath();
  ctx.arc(x - w / 2 + half * 0.3, y - h * 0.12, Math.min(half, h) * 0.13, 0, K.TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(12,16,22,0.9)';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + h / 2);
  ctx.lineTo(x - w / 2, y + h * 0.1);
  ctx.lineTo(x - w / 2 + half * 0.4, y - h * 0.14);
  ctx.lineTo(x - w / 2 + half * 0.72, y + h * 0.12);
  ctx.lineTo(x - w / 2 + half, y - h * 0.06);
  ctx.lineTo(x - w / 2 + half, y + h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // right: the same picture quantised into blocks
  ctx.save();
  K.rr(ctx, x + 6, y - h / 2, half, h, 8);
  ctx.clip();
  ctx.fillStyle = '#1b232e';
  ctx.fillRect(x + 6, y - h / 2, half, h);
  const bx = 8;
  const by = 8;
  const bw = half / bx;
  const bh = h / by;
  for (let i = 0; i < bx; i++) {
    for (let j = 0; j < by; j++) {
      const u = i / bx;
      const v = j / by;
      const ridge = 0.5 + 0.18 * Math.sin(u * 6.1) - 0.1 * v;
      const shade = v > ridge ? 0.14 : 0.26;
      ctx.fillStyle = v > ridge ? `rgba(10,14,19,${0.9})` : `rgba(43,55,70,${0.55 + 0.3 * shade})`;
      ctx.fillRect(x + 6 + i * bw, y - h / 2 + j * bh, bw + 0.6, bh + 0.6);
    }
  }
  // the blocky sun
  ctx.fillStyle = 'rgba(233,180,76,0.6)';
  const sxb = x + 6 + bw * Math.floor(0.3 * bx);
  const syb = y - h / 2 + bh * Math.floor(0.38 * by);
  ctx.fillRect(sxb, syb, bw * 2, bh * 2);
  ctx.restore();
  // labels
  K.mono(o.left || '5 Mbps', x - w / 2, y + h / 2 + 24, 18, acc, { ls: 1 });
  K.mono(o.right || '1 Mbps', x + 6 + half, y + h / 2 + 24, 18, 'rgba(232,238,245,0.45)', { align: 'right', ls: 1 });
  ctx.restore();
}
