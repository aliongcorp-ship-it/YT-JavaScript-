export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
export const pop = (t, t0, dur = 0.3) => prog(t, t0, t0 + dur);
export const easeOut = (x) => 1 - Math.pow(1 - x, 3);
export const easeIn = (x) => x * x * x;
export const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeOutBack = (x) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
export const easeOutBounce = (x) => {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
};
export const flash = (t, t0, dur = 0.5) => {
  const p = (t - t0) / dur;
  return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI);
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rgba(hex, a = 1) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a)})`;
}

export function rr(ctx, x, y, w, h, r) {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, q);
}

export function icon(ctx, kind, x, y, s, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = s * 0.16;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (kind === 'check') {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.45, y + s * 0.02);
    ctx.lineTo(x - s * 0.12, y + s * 0.34);
    ctx.lineTo(x + s * 0.48, y - s * 0.34);
    ctx.stroke();
  } else if (kind === 'cross') {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.36, y - s * 0.36);
    ctx.lineTo(x + s * 0.36, y + s * 0.36);
    ctx.moveTo(x + s * 0.36, y - s * 0.36);
    ctx.lineTo(x - s * 0.36, y + s * 0.36);
    ctx.stroke();
  } else if (kind === 'warn') {
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.48);
    ctx.lineTo(x + s * 0.52, y + s * 0.42);
    ctx.lineTo(x - s * 0.52, y + s * 0.42);
    ctx.closePath();
    ctx.stroke();
    ctx.fillRect(x - s * 0.06, y - s * 0.16, s * 0.12, s * 0.3);
    ctx.beginPath();
    ctx.arc(x, y + s * 0.27, s * 0.07, 0, 6.3);
    ctx.fill();
  } else if (kind === 'arrow') {
    ctx.beginPath();
    ctx.moveTo(x - s * 0.5, y);
    ctx.lineTo(x + s * 0.42, y);
    ctx.moveTo(x + s * 0.12, y - s * 0.3);
    ctx.lineTo(x + s * 0.44, y);
    ctx.lineTo(x + s * 0.12, y + s * 0.3);
    ctx.stroke();
  } else if (kind === 'enter') {
    ctx.beginPath();
    ctx.moveTo(x + s * 0.38, y - s * 0.34);
    ctx.lineTo(x + s * 0.38, y + s * 0.12);
    ctx.lineTo(x - s * 0.34, y + s * 0.12);
    ctx.moveTo(x - s * 0.08, y - s * 0.14);
    ctx.lineTo(x - s * 0.36, y + s * 0.12);
    ctx.lineTo(x - s * 0.08, y + s * 0.38);
    ctx.stroke();
  }
  ctx.restore();
}

export function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}
