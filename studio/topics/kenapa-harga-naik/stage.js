// stage.js — 2D signage on top of the plates: big figures, counters, rows, a timeline and a spark
// line. All of it only fades in and out; the motion belongs to the 3D scene.

/** 4700 -> "4.700", 8.5 -> "8,5" (Indonesian notation). */
export const fmt = (n, dec = 0) => {
  const s = Math.abs(n).toFixed(dec);
  const [i, d] = s.split('.');
  return (n < 0 ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
};

/** A soft dark band behind a figure, so that it stays legible on the desk. */
export function veil(K, y0, y1, a) {
  if (a <= 0.001) return;
  const { ctx, W } = K;
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, 'rgba(4,6,10,0)');
  g.addColorStop(0.3, `rgba(4,6,10,${0.8 * a})`);
  g.addColorStop(0.72, `rgba(4,6,10,${0.8 * a})`);
  g.addColorStop(1, 'rgba(4,6,10,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, y0, W, y1 - y0);
}

/** Big figure with a small unit after it, the whole group centred on x. o.unitColor, o.unitK. */
export function figure(K, str, unit, x, y, size, color, k, o = {}) {
  if (k <= 0.001) return;
  const { ctx, DISPLAY, E, clamp } = K;
  const us = size * (o.unitK ?? 0.34);
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.2);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 6;
  ctx.font = `800 ${size}px ${DISPLAY}`;
  ctx.letterSpacing = `${-size * 0.03}px`;
  const w = ctx.measureText(str).width;
  ctx.font = `800 ${us}px ${DISPLAY}`;
  ctx.letterSpacing = '0px';
  const uw = unit ? ctx.measureText(unit).width : 0;
  const gap = size * 0.1;
  const x0 = x - (w + (unit ? gap + uw : 0)) / 2;
  const dy = (1 - E.outExpo(clamp(k))) * 26;
  ctx.font = `800 ${size}px ${DISPLAY}`;
  ctx.letterSpacing = `${-size * 0.03}px`;
  ctx.fillStyle = color;
  ctx.fillText(str, x0, y + dy);
  if (unit) {
    ctx.font = `800 ${us}px ${DISPLAY}`;
    ctx.letterSpacing = '0px';
    ctx.fillStyle = o.unitColor || color;
    ctx.fillText(unit, x0 + w + gap, y + dy);
  }
  ctx.restore();
}

/** A time bar from a to b with a label under it; p (0..1) fills it. */
export function timeline(K, x, y, w, a, b, k, col, label, p) {
  if (k <= 0.001) return;
  const { ctx, MONO, DISPLAY, clamp, rr } = K;
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.2);
  ctx.textBaseline = 'middle';
  // dark scrim so labels stay legible over bright plate areas (receipt, paper)
  rr(ctx, x - 18, y - 30, w + 36, 60, 14);
  ctx.fillStyle = 'rgba(10,12,16,0.55)';
  ctx.fill();
  ctx.font = `700 34px ${MONO}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText(a, x, y);
  ctx.textAlign = 'right';
  ctx.fillText(b, x + w, y);
  const bw = w - 420;
  const bx = x + 210;
  rr(ctx, bx, y - 9, bw, 18, 9);
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  ctx.fill();
  if (p > 0.01) {
    rr(ctx, bx, y - 9, Math.max(18, bw * clamp(p)), 18, 9);
    ctx.fillStyle = col;
    ctx.fill();
  }
  ctx.font = `800 44px ${DISPLAY}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = col;
  ctx.fillText(label, x + w / 2, y + 62);
  ctx.restore();
}

/** A counter card: icon, big value, two label lines. */
export function stat(K, x, y, w, h, k, o = {}) {
  if (k <= 0.001) return;
  const { ctx, C, clamp, disp, mono } = K;
  K.card(x, y, w, h, k, { r: 28, accent: o.color, fill: 'rgba(11,13,18,0.92)' });
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.4);
  K.badge(o.icon, x + 80, y + 80, 44, 1, o.color);
  const size = K.fit(o.value, w - 60, o.vSize || 150, 800, K.DISPLAY, -4);
  disp(o.value, x + 30, y + h - 122, size, '#ffffff', { weight: 800 });
  mono(o.label, x + 32, y + h - 70, 24, C.dim, { ls: 2 });
  disp(o.label2, x + 32, y + h - 24, 34, o.color, { weight: 800 });
  ctx.restore();
}

/** A row card: icon, title and a line under it. */
export function row(K, x, y, w, k, o = {}) {
  if (k <= 0.001) return;
  const { ctx, C, clamp, disp, sans } = K;
  const h = o.h || 132;
  K.card(x, y, w, h, k, { r: 24, accent: o.color, fill: 'rgba(11,13,18,0.92)' });
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.4);
  K.badge(o.icon, x + 84, y + h / 2, 42, 1, o.color);
  disp(o.title, x + 152, y + h / 2 - 12, K.fit(o.title, w - 200, 46, 800), C.paper, { weight: 800 });
  sans(o.sub, x + 154, y + h / 2 + 34, 30, C.dim, { weight: 600 });
  ctx.restore();
}

/**
 * The pills of a chapter on one line, one after the other. items = [{ str, a, b, ...pill options }].
 * Whatever the real word timings are, a pill never overlaps the next one and stays for at least
 * MIN seconds (it starts a little earlier when the narrator is fast).
 */
export function pills(K, t, items, o = {}) {
  const MIN = 0.9;
  const n = items.length;
  const A = items.map((it) => it.a);
  const B = items.map((it) => it.b);
  for (let i = n - 2; i >= 0; i--) A[i] = Math.max(Math.min(A[i], A[i + 1] - MIN), items[i].a - 0.6);
  for (let i = 0; i < n - 1; i++) B[i] = Math.min(B[i], A[i + 1] - 0.05);
  items.forEach((it, i) => {
    K.pill(it.str, o.x ?? K.W / 2, o.y ?? 392, K.rise(t, A[i]) * K.span(t, A[i], B[i]), { size: 44, fill: o.fill, ...it });
  });
}

/** A centred row of pills. items = [{ str, k, icon, fill, size, ok, n }]. */
export function pillRow(K, items, y, gap = 18) {
  const size = (o) => o.size || 44;
  const width = (o) => {
    const fs = size(o);
    return K.measure(o.str, 800, fs, K.DISPLAY, -fs * 0.02) + fs * 1.1 + Math.min(33, fs * 0.75) * 1.6;
  };
  const total = items.reduce((s, o) => s + width(o), 0) + gap * (items.length - 1);
  let x = K.W / 2 - total / 2;
  for (const o of items) {
    K.pill(o.str, x, y, o.k, { size: size(o), fill: o.fill, icon: o.icon, ok: o.ok, n: o.n, align: 'left' });
    x += width(o) + gap;
  }
}

/**
 * A rising line chart on a card: the line draws itself with k (0..1), the area under it fades in.
 * o: label (mono caps), sub (small line under the label), color, n (number of points).
 */
export function spark(K, x, y, w, h, k, o = {}) {
  if (k <= 0.001) return;
  const { ctx, clamp, rr } = K;
  K.card(x, y, w, h, k, { r: 24, accent: o.color, fill: 'rgba(11,13,18,0.92)' });
  const n = o.n ?? 9;
  // a slow upward trend with small wobble, seeded so it never changes between frames
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const wob = Math.sin(i * 2.1) * 0.06 + Math.cos(i * 3.7) * 0.04;
    pts.push([x + 46 + u * (w - 92), y + h - 54 - (0.16 + 0.68 * u + wob) * (h - 130)]);
  }
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.4);
  if (o.label) K.mono(o.label, x + 46, y + 52, 23, K.C.paper, { ls: 2 });
  if (o.sub) K.mono(o.sub, x + w - 46, y + 52, 23, o.color, { ls: 2, align: 'right' });
  const draw = clamp(k * 1.6);
  ctx.beginPath();
  ctx.rect(x + 30, y + 70, w - 60, h - 90);
  ctx.clip();
  const last = Math.max(1, Math.round((n - 1) * draw));
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= last; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    ctx.bezierCurveTo((a[0] + b[0]) / 2, a[1], (a[0] + b[0]) / 2, b[1], b[0], b[1]);
  }
  ctx.lineTo(pts[last][0], y + h - 54);
  ctx.lineTo(pts[0][0], y + h - 54);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y + 70, 0, y + h - 54);
  g.addColorStop(0, K.rgba(o.color || '#f2b84b', 0.34));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i <= last; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    ctx.bezierCurveTo((a[0] + b[0]) / 2, a[1], (a[0] + b[0]) / 2, b[1], b[0], b[1]);
  }
  ctx.strokeStyle = o.color || '#f2b84b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  if (draw >= 1) {
    ctx.beginPath();
    ctx.arc(pts[n - 1][0], pts[n - 1][1], 11, 0, Math.PI * 2);
    ctx.fillStyle = o.color || '#f2b84b';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * A row of n small computers. fixed (0..n, may be fractional) is how many of them have been repaired:
 * blue with a sad face before, green with a check after.
 */
export function minis(K, y, n, fixed, k) {
  if (k <= 0.001) return;
  const { ctx, clamp, rr } = K;
  const w = 100;
  const h = 68;
  const gap = 24;
  const x0 = K.W / 2 - (n * w + (n - 1) * gap) / 2;
  ctx.save();
  ctx.globalAlpha *= clamp(k * 2.2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (w + gap);
    const on = clamp(fixed - i) > 0.5;
    rr(ctx, x + 3, y - h / 2 + 6, w, h, 9);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fill();
    rr(ctx, x, y - h / 2, w, h, 9);
    ctx.fillStyle = on ? '#2f9e6e' : '#1f6fd0';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(236,234,227,0.75)';
    ctx.fillRect(x + w / 2 - 7, y + h / 2, 14, 13);
    ctx.fillRect(x + w / 2 - 28, y + h / 2 + 13, 56, 6);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    if (on) {
      ctx.moveTo(x + w / 2 - 17, y + 1);
      ctx.lineTo(x + w / 2 - 5, y + 13);
      ctx.lineTo(x + w / 2 + 18, y - 12);
    } else {
      ctx.moveTo(x + w / 2 - 10, y - 10);
      ctx.lineTo(x + w / 2 - 10, y - 2);
      ctx.moveTo(x + w / 2 + 10, y - 10);
      ctx.lineTo(x + w / 2 + 10, y - 2);
      ctx.moveTo(x + w / 2 - 12, y + 16);
      ctx.quadraticCurveTo(x + w / 2, y + 4, x + w / 2 + 12, y + 16);
    }
    ctx.stroke();
  }
  ctx.restore();
}
