// 2D drawing toolkit for the studio: easing, colour, glass, text, icons, textures.
// Everything is drawn with code; no bitmap assets are used anywhere.

export const SANS = 'Inter';
export const DISPLAY = 'InterTight'; // headlines and captions
export const MONO = 'JBMono';
export const TAU = Math.PI * 2;

export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const E = {
  lin: (x) => x,
  inQuad: (x) => x * x,
  outQuad: (x) => 1 - (1 - x) * (1 - x),
  inOutQuad: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  inCubic: (x) => x * x * x,
  outCubic: (x) => 1 - Math.pow(1 - x, 3),
  inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  outQuart: (x) => 1 - Math.pow(1 - x, 4),
  inQuart: (x) => x * x * x * x,
  inOutQuart: (x) => (x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2),
  outQuint: (x) => 1 - Math.pow(1 - x, 5),
  inOutQuint: (x) => (x < 0.5 ? 16 * x * x * x * x * x : 1 - Math.pow(-2 * x + 2, 5) / 2),
  outExpo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inExpo: (x) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10)),
  outBack: (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2),
  outElastic: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * (TAU / 3)) + 1),
};
/** 0 -> 1 with overshoot, starting at t0 */
export const pop = (t, t0, d = 0.42) => {
  const p = prog(t, t0, t0 + d);
  // outBack(0) is a tiny positive epsilon, which would defeat `k <= 0` guards
  return p <= 0 ? 0 : E.outBack(p);
};
/** plain 0 -> 1 ramp */
export const fade = (t, t0, d = 0.3) => prog(t, t0, t0 + d);
/** in, hold, out window */
export const win = (t, a, b, din = 0.3, dout = 0.3) => Math.min(prog(t, a, a + din), 1 - prog(t, b - dout, b));

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function hex(h) {
  const s = h.replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const rgba = (h, a = 1) => {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${a})`;
};
export const mix = (a, b, k) => {
  const A = hex(a);
  const B = hex(b);
  const c = A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};
export const mixHex = (a, b, k) => {
  const A = hex(a);
  const B = hex(b);
  return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join('');
};

export function rr(ctx, x, y, w, h, r) {
  const q = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + q, y);
  ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q);
  ctx.arcTo(x, y + h, x, y, q);
  ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
}

export function glow(ctx, x, y, r, color, a = 1) {
  if (a <= 0.003 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, a));
  g.addColorStop(0.45, rgba(color, a * 0.35));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** Frosted panel: gradient fill, hairline border, soft shadow, optional accent glow. */
export function glass(ctx, x, y, w, h, o = {}) {
  const r = o.r ?? 30;
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  if (o.shadow !== false) {
    ctx.shadowColor = o.shadowColor || 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 20;
  }
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, o.top || 'rgba(34,41,66,0.94)');
  g.addColorStop(1, o.bottom || 'rgba(15,19,34,0.96)');
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (o.glow) {
    ctx.save();
    ctx.globalAlpha *= o.glowA ?? 1;
    ctx.shadowColor = o.glow;
    ctx.shadowBlur = 26;
    ctx.strokeStyle = o.glow;
    ctx.lineWidth = 3;
    rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r - 1.5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.strokeStyle = o.border || 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  rr(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, r - 0.75);
  ctx.stroke();
  const sh = Math.min(h, 130);
  const s = ctx.createLinearGradient(0, y, 0, y + sh);
  s.addColorStop(0, 'rgba(255,255,255,0.075)');
  s.addColorStop(1, 'rgba(255,255,255,0)');
  rr(ctx, x, y, w, sh, r);
  ctx.fillStyle = s;
  ctx.fill();
  ctx.restore();
}

/** Vector glyphs for symbols missing from the latin font subset. */
export function neq(ctx, cx, cy, fs, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = fs * 0.115;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - fs * 0.25, cy - fs * 0.105);
  ctx.lineTo(cx + fs * 0.25, cy - fs * 0.105);
  ctx.moveTo(cx - fs * 0.25, cy + fs * 0.105);
  ctx.lineTo(cx + fs * 0.25, cy + fs * 0.105);
  ctx.moveTo(cx + fs * 0.15, cy - fs * 0.36);
  ctx.lineTo(cx - fs * 0.15, cy + fs * 0.36);
  ctx.stroke();
  ctx.restore();
}
export function approx(ctx, cx, cy, fs, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = fs * 0.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const dy of [-0.12, 0.12]) {
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const u = i / 20;
      const x = cx + (u - 0.5) * fs * 0.56;
      const y = cy + dy * fs + Math.sin(u * TAU) * fs * 0.045;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
const SYM_RE = /([≠≈])/;
const NEQ_W = 0.62;
const drawSym = (ch, ctx, cx, cy, fs, color) => (ch === '≈' ? approx(ctx, cx, cy, fs, color) : neq(ctx, cx, cy, fs, color));

export function textWidth(ctx, str, fs) {
  const parts = String(str).split(SYM_RE).filter((p) => p !== '');
  let w = 0;
  for (const p of parts) w += p === '≠' || p === '≈' ? fs * NEQ_W : ctx.measureText(p).width;
  return w;
}

/** Text with support for the custom not-equal / approx glyphs. Returns the drawn width. */
export function drawText(ctx, str, x, y, o = {}) {
  const fs = o.size || 56;
  ctx.save();
  ctx.font = o.font || `800 ${fs}px ${o.family || SANS}`;
  ctx.textBaseline = o.baseline || 'alphabetic';
  if (o.ls) ctx.letterSpacing = o.ls + 'px';
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha);
  if (o.shadow) {
    ctx.shadowColor = o.shadow;
    ctx.shadowBlur = o.blur ?? 18;
    ctx.shadowOffsetY = o.sy ?? 0;
  }
  const parts = String(str).split(SYM_RE).filter((p) => p !== '');
  const w = textWidth(ctx, str, fs);
  let cx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.textAlign = 'left';
  parts.forEach((p, i) => {
    if (p === '≠' || p === '≈') {
      drawSym(p, ctx, cx + (fs * NEQ_W) / 2, y - fs * 0.36, fs, o.color || '#fff');
      cx += fs * NEQ_W;
    } else {
      ctx.fillStyle = o.color || '#fff';
      ctx.fillText(p, cx, y);
      cx += ctx.measureText(p).width;
    }
  });
  ctx.restore();
  return w;
}

export function icon(ctx, name, x, y, s, color, lw) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw || s * 0.14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const h = s / 2;
  ctx.beginPath();
  if (name === 'check') {
    ctx.moveTo(x - h * 0.72, y + h * 0.02);
    ctx.lineTo(x - h * 0.2, y + h * 0.52);
    ctx.lineTo(x + h * 0.74, y - h * 0.5);
    ctx.stroke();
  } else if (name === 'cross') {
    ctx.moveTo(x - h * 0.6, y - h * 0.6);
    ctx.lineTo(x + h * 0.6, y + h * 0.6);
    ctx.moveTo(x + h * 0.6, y - h * 0.6);
    ctx.lineTo(x - h * 0.6, y + h * 0.6);
    ctx.stroke();
  } else if (name === 'arrow') {
    ctx.moveTo(x - h * 0.8, y);
    ctx.lineTo(x + h * 0.8, y);
    ctx.moveTo(x + h * 0.2, y - h * 0.55);
    ctx.lineTo(x + h * 0.8, y);
    ctx.lineTo(x + h * 0.2, y + h * 0.55);
    ctx.stroke();
  } else if (name === 'warn') {
    ctx.moveTo(x, y - h * 0.85);
    ctx.lineTo(x + h * 0.92, y + h * 0.72);
    ctx.lineTo(x - h * 0.92, y + h * 0.72);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.28);
    ctx.lineTo(x, y + h * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y + h * 0.46, lw * 0.62, 0, TAU);
    ctx.fill();
  } else if (name === 'comment') {
    rr(ctx, x - h * 0.9, y - h * 0.72, s * 0.9, h * 1.2, h * 0.32);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - h * 0.3, y + h * 0.48);
    ctx.lineTo(x - h * 0.42, y + h * 0.92);
    ctx.lineTo(x + h * 0.06, y + h * 0.48);
    ctx.stroke();
  } else if (name === 'coin') {
    ctx.arc(x, y, h * 0.86, 0, TAU);
    ctx.stroke();
    ctx.font = `800 ${s * 0.52}px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', x, y + s * 0.03);
  } else if (name === 'loop') {
    ctx.moveTo(x - h * 0.9, y);
    ctx.bezierCurveTo(x - h * 0.9, y - h * 0.85, x - h * 0.1, y - h * 0.85, x, y);
    ctx.bezierCurveTo(x + h * 0.1, y + h * 0.85, x + h * 0.9, y + h * 0.85, x + h * 0.9, y);
    ctx.bezierCurveTo(x + h * 0.9, y - h * 0.85, x + h * 0.1, y - h * 0.85, x, y);
    ctx.bezierCurveTo(x - h * 0.1, y + h * 0.85, x - h * 0.9, y + h * 0.85, x - h * 0.9, y);
    ctx.stroke();
  } else if (name === 'cut') {
    ctx.setLineDash([s * 0.16, s * 0.14]);
    ctx.moveTo(x, y - h * 0.95);
    ctx.lineTo(x, y + h * 0.95);
    ctx.stroke();
  } else if (name === 'dot') {
    ctx.arc(x, y, h * 0.5, 0, TAU);
    ctx.fill();
  } else if (name === 'play') {
    ctx.moveTo(x - h * 0.5, y - h * 0.7);
    ctx.lineTo(x + h * 0.7, y);
    ctx.lineTo(x - h * 0.5, y + h * 0.7);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Uppercase pill used for the insight labels above the captions. */
export function pill(ctx, x, y, str, color, o = {}) {
  const h = o.h || 64;
  const fs = o.fs || 31;
  ctx.save();
  ctx.font = `800 ${fs}px ${SANS}`;
  ctx.letterSpacing = '1.5px';
  const w = textWidth(ctx, str, fs) + 60;
  ctx.shadowColor = rgba(color, 0.55);
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const ink = ['#ffd60a', '#64d2ff', '#30d158', '#ff9f0a'].includes(color) ? '#0b0d14' : '#ffffff';
  // drawText renders ≠ and ≈ as vector strokes (the font subset has no glyph for them)
  drawText(ctx, str, x + 30, y + h / 2 + 2, { font: `800 ${fs}px ${SANS}`, color: ink, baseline: 'middle' });
  ctx.restore();
  return w;
}

/** One bit cell of a register or a binary fraction. */
export function bitCell(ctx, x, y, w, h, bit, o = {}) {
  const r = o.r ?? Math.min(w, h) * 0.22;
  const fs = o.fs || h * 0.58;
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = o.fill || '#10152a';
  ctx.fill();
  if (o.glow) {
    ctx.shadowColor = o.glow;
    ctx.shadowBlur = o.blur ?? 18;
  }
  ctx.lineWidth = o.lw ?? 2.5;
  ctx.strokeStyle = o.stroke || o.glow || 'rgba(255,255,255,0.18)';
  ctx.stroke();
  ctx.shadowBlur = 0;
  if (bit != null && bit !== '') {
    ctx.font = `800 ${fs}px ${MONO}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = o.color || '#eef1fb';
    ctx.fillText(String(bit), x + w / 2, y + h / 2 + fs * 0.05);
  }
  ctx.restore();
}

// ---------- code ----------
const KW = new Set(['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'new', 'typeof', 'true', 'false', 'null', 'undefined', 'import', 'from', 'class', 'this', 'of', 'in', 'async', 'await']);
const OBJ = new Set(['Math', 'Number', 'JSON', 'console', 'Object', 'Array']);
const TOKEN = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\sA-Za-z0-9_$"'`]+)/g;

export function hl(code) {
  const out = [];
  let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code))) {
    if (m[1]) out.push({ t: m[1], c: '#6b7a8f' });
    else if (m[2]) out.push({ t: m[2], c: '#c3e88d' });
    else if (m[3]) out.push({ t: m[3], c: '#ff9f6b' });
    else if (m[4]) {
      const call = /^\s*\(/.test(code.slice(TOKEN.lastIndex));
      const c = KW.has(m[4]) ? '#c792ea' : OBJ.has(m[4]) || call ? '#82aaff' : '#d6deeb';
      out.push({ t: m[4], c });
    } else if (m[5]) out.push({ t: m[5], c: '#d6deeb' });
    else out.push({ t: m[6], c: '#89ddff' });
  }
  return out;
}

/** Syntax-highlighted code with optional typing progress and cursor. Returns width. */
export function codeLine(ctx, code, x, y, o = {}) {
  const fs = o.size || 44;
  const cw = fs * 0.6;
  const n = o.k == null ? code.length : Math.round(clamp(o.k) * code.length);
  ctx.save();
  ctx.font = `${o.weight || 600} ${fs}px ${MONO}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  if (o.alpha != null) ctx.globalAlpha *= clamp(o.alpha);
  let i = 0;
  let cx = x;
  for (const tk of hl(code)) {
    if (i >= n) break;
    const s = tk.t.slice(0, n - i);
    i += tk.t.length;
    ctx.fillStyle = o.color || tk.c;
    if (o.glow) {
      ctx.shadowColor = o.glow;
      ctx.shadowBlur = 16;
    }
    ctx.fillText(s, cx, y);
    cx += s.length * cw;
  }
  ctx.shadowBlur = 0;
  if (o.cursor && (o.k == null || o.k < 1) && Math.floor((o.t || 0) * 2.5) % 2 === 0) {
    ctx.fillStyle = o.cursorColor || '#ffd60a';
    ctx.fillRect(cx + 3, y - fs * 0.52, fs * 0.1, fs * 1.04);
  }
  ctx.restore();
  return cx - x;
}

// ---------- textures ----------
const noiseCache = new Map();
function noiseTile(seed) {
  if (noiseCache.has(seed)) return noiseCache.get(seed);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const img = g.createImageData(256, 256);
  const r = rng(seed);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (r() + r() + r() - 1.5) * 120;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  noiseCache.set(seed, c);
  return c;
}

/** Film grain: a tiled noise field, re-offset every frame, blended with overlay. */
export function grain(ctx, W, H, n, a = 0.1) {
  const tile = noiseTile(n % 5);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.globalCompositeOperation = 'overlay';
  const ox = Math.floor(hash(n) * 256);
  const oy = Math.floor(hash(n + 17) * 256);
  ctx.translate(-ox, -oy);
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(ox, oy, W, H);
  ctx.restore();
}

export function vignette(ctx, W, H, a = 0.5, cy = H * 0.46) {
  const g = ctx.createRadialGradient(W / 2, cy, H * 0.3, W / 2, cy, H * 0.72);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

let dotPattern = null;
/** Fine dot grid with parallax offset. */
export function dotGrid(ctx, W, H, ox, oy, a = 0.5, color = 'rgba(160,190,255,') {
  if (!dotPattern) {
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const g = c.getContext('2d');
    g.fillStyle = 'rgba(170,195,255,0.55)';
    g.beginPath();
    g.arc(24, 24, 2, 0, TAU);
    g.fill();
    dotPattern = c;
  }
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(-((ox % 48) + 48) % 48, -((oy % 48) + 48) % 48);
  ctx.fillStyle = ctx.createPattern(dotPattern, 'repeat');
  ctx.fillRect(0, 0, W + 96, H + 96);
  ctx.restore();
}

/** Dark studio backdrop: deep gradient, drifting aurora, dot grid. */
export function backdrop(ctx, W, H, t, accent, o = {}) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#070a18');
  g.addColorStop(0.5, '#0a1024');
  g.addColorStop(1, '#05070f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const k = o.energy ?? 1;
  glow(ctx, W * (0.28 + 0.1 * Math.sin(t * 0.21)), H * (0.3 + 0.05 * Math.cos(t * 0.17)), 760, accent, 0.2 * k);
  glow(ctx, W * (0.78 + 0.08 * Math.cos(t * 0.19)), H * (0.68 + 0.05 * Math.sin(t * 0.23)), 680, '#3a4cff', 0.16 * k);
  glow(ctx, W * 0.5, H * (0.5 + 0.04 * Math.sin(t * 0.13)), 520, accent, 0.07 * k);
  dotGrid(ctx, W, H, t * 9, t * 14, 0.32 * k);
}

/** Tiny helper: a rounded badge with an icon and text. */
export function badge(ctx, x, y, str, color, o = {}) {
  const fs = o.fs || 34;
  const h = o.h || fs * 1.9;
  const ic = o.icon ? h * 0.5 : 0;
  ctx.save();
  ctx.font = `800 ${fs}px ${SANS}`;
  ctx.letterSpacing = '1px';
  const tw = ctx.measureText(str).width;
  const w = tw + 48 + ic + (ic ? 12 : 0);
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.shadowColor = rgba(color, 0.5);
  ctx.shadowBlur = 22;
  rr(ctx, x0, y, w, h, h / 2);
  ctx.fillStyle = o.fill || color;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  if (o.icon) icon(ctx, o.icon, x0 + 24 + ic / 2, y + h / 2, ic * 0.9, o.iconColor || '#0b0d14');
  ctx.fillStyle = o.color || '#0b0d14';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(str, x0 + 24 + ic + (ic ? 12 : 0), y + h / 2 + 2);
  ctx.restore();
  return w;
}

export function arrow(ctx, x1, y1, x2, y2, color, lw = 6, head = 20, k = 1) {
  if (k <= 0) return;
  const ex = lerp(x1, x2, k);
  const ey = lerp(y1, y2, k);
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(ex - Math.cos(a) * head * 0.6, ey - Math.sin(a) * head * 0.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(ex - Math.cos(a - 0.45) * head, ey - Math.sin(a - 0.45) * head);
  ctx.lineTo(ex - Math.cos(a + 0.45) * head, ey - Math.sin(a + 0.45) * head);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------- cached sprites ----------
const spriteCache = new Map();
/** Offscreen canvas rendered once per process; expensive shadows stay cheap per frame. */
export function sprite(key, w, h, draw) {
  const k = `${key}|${Math.ceil(w)}|${Math.ceil(h)}`;
  let c = spriteCache.get(k);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.ceil(w);
    c.height = Math.ceil(h);
    draw(c.getContext('2d'));
    spriteCache.set(k, c);
  }
  return c;
}

const PAD = 80;
/** Cached glass panel: same look as glass(), blitted as a sprite. */
export function glassC(ctx, x, y, w, h, o = {}) {
  const c = sprite(
    `glass:${o.top || ''}|${o.bottom || ''}|${o.r ?? 30}|${o.border || ''}|${o.shadow === false ? 0 : 1}`,
    w + PAD * 2,
    h + PAD * 2,
    (g) => {
      g.translate(PAD, PAD);
      glass(g, 0, 0, w, h, { ...o, alpha: 1, glow: null });
    },
  );
  ctx.save();
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.drawImage(c, x - PAD, y - PAD);
  ctx.restore();
  if (o.glow) glowStroke(ctx, x, y, w, h, o.r ?? 30, o.glow, (o.glowA ?? 1) * (o.alpha ?? 1));
}

export function glowStroke(ctx, x, y, w, h, r, color, a = 1) {
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(a);
  ctx.shadowColor = color;
  ctx.shadowBlur = 28;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  rr(ctx, x + 2, y + 2, w - 4, h - 4, r - 2);
  ctx.stroke();
  ctx.restore();
}

/** Moving specular sweep across a rounded rect (call inside a clip). */
export function shine(ctx, x, y, w, h, k, a = 0.16) {
  if (k <= 0 || k >= 1) return;
  const px = lerp(x - w * 0.4, x + w * 1.4, k);
  ctx.save();
  rr(ctx, x, y, w, h, 30);
  ctx.clip();
  ctx.globalAlpha *= a;
  ctx.translate(px, y + h / 2);
  ctx.rotate(0.35);
  const g = ctx.createLinearGradient(-90, 0, 90, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,1)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-90, -h * 1.5, 180, h * 3);
  ctx.restore();
}

/** Deterministic particle burst. dt = seconds since the burst started. */
export function burst(ctx, cx, cy, dt, color, o = {}) {
  const n = o.n ?? 22;
  const life = o.life ?? 0.7;
  if (dt < 0 || dt > life) return;
  const k = dt / life;
  const R = o.r ?? 260;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash(i + (o.seed || 0) * 13) * 0.5;
    const d = R * (0.35 + 0.65 * hash(i * 7 + 3)) * E.outCubic(k);
    const s = (o.s ?? 7) * (1 - k) * (0.5 + hash(i * 3 + 9));
    ctx.globalAlpha = (1 - k) * 0.9;
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : color;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, Math.max(0.5, s), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Split a caption token into runs; `^` starts a superscript (e.g. 10^-17). */
export function richRuns(str) {
  const out = [];
  String(str).split('^').forEach((part, i) => {
    if (i === 0) {
      if (part) out.push({ t: part, sup: false });
      return;
    }
    const m = /^(-?\d+)/.exec(part);
    if (m) {
      out.push({ t: m[1], sup: true });
      if (part.length > m[1].length) out.push({ t: part.slice(m[1].length), sup: false });
    } else out.push({ t: '^' + part, sup: false });
  });
  return out;
}

// ---------------------------------------------------------------------------------------------
// Studio v4: motion, atmosphere and lens
// ---------------------------------------------------------------------------------------------

/** Damped spring 0 -> 1 (overshoots, then settles). f = frequency in Hz, z = damping ratio. */
export const spring = (t, t0, f = 3.2, z = 0.45) => {
  const x = t - t0;
  if (x <= 0) return 0;
  const w = TAU * f;
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x));
};

/** Decaying shake after an impact at t0, in pixels. */
export const shake = (t, t0, amp = 10, dur = 0.45) => {
  const x = (t - t0) / dur;
  if (x < 0 || x >= 1) return { x: 0, y: 0 };
  const d = (1 - x) * (1 - x) * amp;
  return { x: d * Math.sin(t * 97 + t0 * 13), y: d * Math.cos(t * 83 + t0 * 5) };
};

/** Eased counter between two values. */
export const count = (t, t0, d, a, b, ease = E.outCubic) => a + (b - a) * ease(prog(t, t0, t0 + d));

/** Polyline revealed along its length (k = 0..1); returns the tip. */
export function trace(ctx, pts, k, o = {}) {
  if (!pts.length) return { x: 0, y: 0 };
  if (k <= 0) return pts[0];
  const seg = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    seg.push(l);
    total += l;
  }
  let left = total * clamp(k);
  let tip = pts[0];
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const u = Math.min(1, left / (seg[i - 1] || 1));
    tip = { x: lerp(pts[i - 1].x, pts[i].x, u), y: lerp(pts[i - 1].y, pts[i].y, u) };
    ctx.lineTo(tip.x, tip.y);
    left -= seg[i - 1];
  }
  ctx.lineCap = o.cap || 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = o.lw || 4;
  ctx.strokeStyle = o.color || '#fff';
  if (o.dash) ctx.setLineDash(o.dash);
  if (o.glow) {
    ctx.shadowColor = o.glow;
    ctx.shadowBlur = o.blur ?? 16;
  }
  ctx.stroke();
  ctx.restore();
  return tip;
}

/** Glass card: soft shadow, top sheen and a gradient hairline. */
export function card(ctx, x, y, w, h, o = {}) {
  const r = o.r ?? 28;
  const col = o.color || '#ffffff';
  ctx.save();
  ctx.globalAlpha *= o.a ?? 1;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = o.fill || 'rgba(11,16,33,0.8)';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.11)');
  g.addColorStop(0.4, 'rgba(255,255,255,0.02)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = g;
  ctx.fill();
  const b = ctx.createLinearGradient(x, y, x + w, y + h);
  b.addColorStop(0, rgba(col, 0.6));
  b.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  b.addColorStop(1, rgba(col, 0.28));
  rr(ctx, x + 1, y + 1, w - 2, h - 2, r - 1);
  ctx.lineWidth = 2;
  ctx.strokeStyle = b;
  ctx.stroke();
  ctx.restore();
}

/** Ring gauge: track plus a glowing arc for k = 0..1. */
export function gauge(ctx, x, y, r, k, o = {}) {
  const a0 = o.a0 ?? -Math.PI / 2;
  const span = o.span ?? TAU;
  ctx.save();
  ctx.lineCap = o.cap || 'round';
  ctx.lineWidth = o.lw || 10;
  ctx.strokeStyle = o.track || 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.arc(x, y, r, a0, a0 + span);
  ctx.stroke();
  if (k > 0) {
    ctx.strokeStyle = o.color || '#fff';
    if (o.glow !== false) {
      ctx.shadowColor = o.color || '#fff';
      ctx.shadowBlur = o.blur ?? 18;
    }
    ctx.beginPath();
    ctx.arc(x, y, r, a0, a0 + span * clamp(k));
    ctx.stroke();
  }
  ctx.restore();
}

/** Soft light shaft from (x, y) along `ang`, fading out over `len`. */
export function beam(ctx, x, y, len, wid, ang, color, a) {
  if (a <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  for (const s of [1, 0.7, 0.45, 0.24]) {
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, rgba(color, a * 0.4));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, (-wid * s) / 2);
    ctx.lineTo(len, -wid * s);
    ctx.lineTo(len, wid * s);
    ctx.lineTo(0, (wid * s) / 2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Floating dust with depth: slow, soft, slightly out of focus. */
export function dust(ctx, W, H, t, o = {}) {
  const n = o.n ?? 36;
  const color = o.color || '#9db8ff';
  const a = o.a ?? 0.5;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const z = 0.3 + 0.7 * hash(i * 3.1 + 0.7);
    const sp = (6 + 16 * z) * (o.speed ?? 1);
    const x = (((hash(i * 7.7 + 1.3) * W + Math.sin(t * (0.12 + 0.2 * hash(i)) + i) * 40 * z + t * 3 * z) % W) + W) % W;
    const y = H + 40 - ((hash(i * 5.3 + 2.1) * H + t * sp) % (H + 80));
    const r = (1.2 + 5.5 * z * z) * (o.size ?? 1);
    const tw = 0.55 + 0.45 * Math.sin(t * (0.7 + hash(i * 2.9)) + i * 1.7);
    const al = a * tw * (0.25 + 0.75 * z);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.4);
    g.addColorStop(0, rgba(color, al));
    g.addColorStop(0.4, rgba(color, al * 0.35));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
  }
  ctx.restore();
}

const blurH = (src, dst, w, h, r) => {
  const k = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[row + (x < 0 ? 0 : x >= w ? w - 1 : x)];
    for (let x = 0; x < w; x++) {
      dst[row + x] = acc * k;
      const a = x + r + 1;
      const b = x - r;
      acc += src[row + (a >= w ? w - 1 : a)] - src[row + (b < 0 ? 0 : b)];
    }
  }
};
const blurV = (src, dst, w, h, r) => {
  const k = 1 / (2 * r + 1);
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += src[(y < 0 ? 0 : y >= h ? h - 1 : y) * w + x];
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = acc * k;
      const a = y + r + 1;
      const b = y - r;
      acc += src[(a >= h ? h - 1 : a) * w + x] - src[(b < 0 ? 0 : b) * w + x];
    }
  }
};

/**
 * Lens bloom with an anamorphic streak, computed on a small copy of the frame.
 * Only highlights above `lo` glow; `streak` is the horizontal blue flare.
 */
export function bloom(ctx, W, H, o = {}) {
  const sc = o.scale ?? 6;
  const w = Math.round(W / sc);
  const h = Math.round(H / sc);
  const n = w * h;
  const c = sprite('v4bloom', w, h, () => {});
  const g = c.getContext('2d');
  g.globalCompositeOperation = 'copy';
  g.imageSmoothingEnabled = true;
  g.drawImage(ctx.canvas, 0, 0, w, h);
  const img = g.getImageData(0, 0, w, h);
  const d = img.data;
  const lo = (o.lo ?? 0.62) * 255;
  const lo2 = (o.lo2 ?? 0.8) * 255;
  const ch = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  const st = [new Float32Array(n), new Float32Array(n), new Float32Array(n)];
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const m = Math.max(d[j], d[j + 1], d[j + 2]);
    const k = m > lo ? (m - lo) / (255 - lo) : 0;
    const k2 = m > lo2 ? (m - lo2) / (255 - lo2) : 0;
    ch[0][i] = d[j] * k;
    ch[1][i] = d[j + 1] * k;
    ch[2][i] = d[j + 2] * k;
    st[0][i] = d[j] * k2;
    st[1][i] = d[j + 1] * k2;
    st[2][i] = d[j + 2] * k2;
  }
  const tmp = new Float32Array(n);
  const r = o.r ?? 3;
  for (let q = 0; q < 3; q++) {
    blurH(ch[q], tmp, w, h, r);
    blurV(tmp, ch[q], w, h, r);
    blurH(ch[q], tmp, w, h, r);
    blurV(tmp, ch[q], w, h, r);
    blurH(st[q], tmp, w, h, 16);
    blurH(tmp, st[q], w, h, 16);
  }
  const tint = o.tint || [0.55, 0.78, 1];
  const put = (src, mul) => {
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      d[j] = src[0][i] * mul[0];
      d[j + 1] = src[1][i] * mul[1];
      d[j + 2] = src[2][i] * mul[2];
      d[j + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = o.a ?? 0.5;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(c, 0, 0, W, H);
    ctx.restore();
  };
  put(ch, [1, 1, 1]);
  if ((o.streak ?? 0.3) > 0) put(st, tint);
}

/** Radial chromatic aberration: red is pushed outwards, blue inwards, nothing near the centre. */
export function chroma(ctx, W, H, o = {}) {
  const amt = o.amt ?? 1.2;
  if (amt <= 0) return;
  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const src = new Uint8ClampedArray(d);
  const cx = W / 2;
  const cy = H * (o.cy ?? 0.45);
  const ix = 1 / cx;
  const iy = 1 / cy;
  for (let y = 0; y < H; y++) {
    const dy = (y - cy) * iy;
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const dx = (x - cx) * ix;
      const r2 = dx * dx + dy * dy;
      if (r2 < 0.14) continue;
      const s = amt * (r2 - 0.14);
      const sx = Math.round(dx * s);
      const sy = Math.round(dy * s);
      if (sx === 0 && sy === 0) continue;
      const i = (row + x) * 4;
      let xr = x + sx;
      let yr = y + sy;
      let xb = x - sx;
      let yb = y - sy;
      xr = xr < 0 ? 0 : xr >= W ? W - 1 : xr;
      xb = xb < 0 ? 0 : xb >= W ? W - 1 : xb;
      yr = yr < 0 ? 0 : yr >= H ? H - 1 : yr;
      yb = yb < 0 ? 0 : yb >= H ? H - 1 : yb;
      d[i] = src[(yr * W + xr) * 4];
      d[i + 2] = src[(yb * W + xb) * 4 + 2];
    }
  }
  ctx.putImageData(img, 0, 0);
}

/** Colour grade: cool shadows, warm highlights, a touch more contrast. */
export function grade(ctx, W, H, o = {}) {
  const k = o.k ?? 1;
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `rgba(70,112,255,${0.12 * k})`);
  g.addColorStop(0.55, `rgba(130,130,170,${0.05 * k})`);
  g.addColorStop(1, `rgba(255,150,80,${0.09 * k})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
