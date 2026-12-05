// Shared scene kit for "HP Kena Air? Ini yang Harus Dilakukan".
// 2D helpers are vector-drawn with one typographic system (Inter Tight display, Inter text,
// JetBrains Mono data); the 3D layer is a software-rasterised three.js scene with textured,
// lit materials, a reflective floor and a bloom pass (see web/engine/pro3d.js).
import { Raster, THREE, tex, mat, lin, floorQuad } from '../../web/engine/pro3d.js';

export function createKit({ ctx, W, H, vo, G, ev, hud, assets }) {
  const { SANS, MONO, DISPLAY, TAU, clamp, lerp, prog, fade, win, E, pop, rr, rgba, mixHex, glow, burst, drawText, icon } = G;
  const C = {
    ink: '#f2f4fb',
    dim: '#a3abc4',
    faint: 'rgba(255,255,255,0.32)',
    line: 'rgba(255,255,255,0.14)',
    red: '#ff5d73',
    orange: '#ff9f0a',
    amber: '#ffb84d',
    yellow: '#ffd60a',
    green: '#3ddc97',
    cyan: '#64d2ff',
    blue: '#5aa9ff',
    violet: '#b08cff',
    dark: '#070a14',
  };
  const S = {};
  const CH = {};
  vo.chapters.forEach((ch) => {
    CH[ch.id] = ch;
    ch.sentences.forEach((s) => (S[s.id] = s));
  });
  const s0 = (id) => S[id].start;
  const s1 = (id) => S[id].end;
  const w0 = (id, i) => S[id].units[Math.min(i, S[id].units.length - 1)].s;
  const w1 = (id, i) => S[id].units[Math.min(i, S[id].units.length - 1)].e;
  const norm = (str) => String(str).toLowerCase().replace(/[^a-z0-9]/g, '');
  /** Start time of the nth spoken word (caption form) in a sentence. */
  const wt = (id, word, nth = 0) => {
    let n = 0;
    for (const u of S[id].units)
      if (norm(u.show) === norm(word)) {
        if (n === nth) return u.s;
        n++;
      }
    throw new Error(`word "${word}" #${nth} not in ${id}: ${S[id].units.map((u) => u.show).join(' ')}`);
  };
  const cx = W / 2;
  const CY = 860;

  /** Piecewise interpolation through keys [[t, v], ...]; v is a number or an array. */
  function kf(t, keys, ease = E.inOutCubic) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const a = keys[i - 1];
        const b = keys[i];
        const k = ease((t - a[0]) / (b[0] - a[0] || 1));
        return Array.isArray(a[1]) ? a[1].map((x, j) => lerp(x, b[1][j], k)) : lerp(a[1], b[1], k);
      }
    }
    return keys[keys.length - 1][1];
  }
  /** 0 -> 1 with an expo ease, starting at t0. */
  const rise = (t, t0, d = 0.55) => E.outExpo(prog(t, t0, t0 + d));
  /** in, hold, out window with eased edges. */
  const span = (t, a, b, din = 0.35, dout = 0.3) => Math.min(E.outCubic(prog(t, a, a + din)), 1 - E.inCubic(prog(t, b - dout, b)));

  /** Camera shake from an impact. */
  function impact(t, t0, amp = 16) {
    const d = t - t0;
    if (d < 0 || d > 0.6) return [0, 0];
    const e = Math.exp(-d / 0.09) * amp;
    return [Math.sin(d * 95) * e, Math.cos(d * 78) * e * 0.8];
  }

  /** Run fn inside a fade window [a, b]; fn receives the alpha. */
  function shot(t, a, b, fn, din = 0.3, dout = 0.3) {
    const al = Math.min(prog(t, a, a + din), 1 - prog(t, b - dout, b));
    if (al <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= al;
    fn(al);
    ctx.restore();
  }

  const _v = new THREE.Vector3();
  /** The eight world-space corners of a box centred on obj's origin. */
  function corners(obj, w, h, d) {
    obj.updateWorldMatrix(true, false);
    const o = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      _v.set((sx * w) / 2, (sy * h) / 2, (sz * d) / 2);
      obj.localToWorld(_v);
      o.push([_v.x, _v.y, _v.z]);
    }
    return o;
  }

  /** Light sweep across the screen-space bounds of an upright phone. r = corner radius in world units. */
  function sweep(pts, k, o = {}) {
    if (k <= 0 || k >= 1) return;
    const q = pts.map((p) => P(p[0], p[1], p[2]));
    if (q.some((p) => !p.vis)) return;
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const p of q) {
      x0 = Math.min(x0, p.x);
      x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y);
      y1 = Math.max(y1, p.y);
    }
    const w = x1 - x0;
    const h = y1 - y0;
    const rad = o.r ? (o.r * h) / (o.h || 1) : 0;
    ctx.save();
    rr(ctx, x0, y0, w, h, rad);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= o.alpha ?? 0.3;
    const px = lerp(x0 - w * 0.6, x1 + w * 0.6, k);
    ctx.translate(px, (y0 + y1) / 2);
    ctx.rotate(o.rot ?? 0.38);
    const g = ctx.createLinearGradient(-w * 0.24, 0, w * 0.24, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, o.color || 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-w * 0.24, -h, w * 0.48, h * 2);
    ctx.restore();
  }

  // ------------------------------------------------------------------ type
  const fontOf = (weight, size, family = SANS) => `${weight} ${size}px ${family}`;
  function measure(str, weight, size, family = SANS, ls = 0) {
    ctx.save();
    ctx.font = fontOf(weight, size, family);
    ctx.letterSpacing = ls + 'px';
    const w = G.textWidth(ctx, str, size);
    ctx.restore();
    return w;
  }
  /** Largest size (<= fs) at which str fits maxW. */
  const fit = (str, maxW, fs, weight = 800, family = DISPLAY, ls = 0) => {
    const w = measure(str, weight, fs, family, ls);
    return w <= maxW ? fs : Math.floor((fs * maxW) / w);
  };
  const disp = (str, x, y, size, color, o = {}) => drawText(ctx, str, x, y, { font: fontOf(o.weight || 800, size, DISPLAY), ls: o.ls ?? -size * 0.022, color, ...o });
  const sans = (str, x, y, size, color, o = {}) => drawText(ctx, str, x, y, { font: fontOf(o.weight || 600, size, SANS), color, ...o });
  const mono = (str, x, y, size, color, o = {}) => drawText(ctx, str, x, y, { font: fontOf(o.weight || 700, size, MONO), ls: o.ls ?? size * 0.08, color, ...o });
  const SH = { shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 };

  /** Kicker: a small accent square and tracked mono caps revealed from the left. */
  function kick(str, x, y, color, k = 1, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    const size = o.size || 24;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    ctx.fillStyle = color;
    const s = 12 * (0.4 + 0.6 * e);
    rr(ctx, x + (12 - s) / 2, y - s / 2, s, s, 2.5);
    ctx.fill();
    ctx.font = fontOf(700, size, MONO);
    ctx.letterSpacing = '3px';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const tw = ctx.measureText(str).width;
    ctx.beginPath();
    ctx.rect(x + 24, y - size, (tw + 12) * e, size * 2);
    ctx.clip();
    ctx.fillStyle = o.ink || 'rgba(255,255,255,0.88)';
    ctx.fillText(str, x + 24 - (1 - e) * 16, y + 1);
    ctx.restore();
  }

  /**
   * Display headline: every line rises out of its own mask.
   * lines = [[text, color], ...]; k = reveal 0..1 (lines are staggered).
   */
  function head(lines, x, y, k, o = {}) {
    if (k <= 0) return;
    const size = o.size || 76;
    const lh = o.lh || size * 1.05;
    const align = o.align || 'left';
    const n = lines.length;
    lines.forEach(([str, color], j) => {
      const kk = clamp(k * (1 + (n - 1) * 0.3) - j * 0.3);
      if (kk <= 0) return;
      const e = E.outExpo(kk);
      const by = y + j * lh;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, by - size * 0.96, W, size * 1.26);
      ctx.clip();
      disp(str, align === 'center' ? W / 2 : align === 'right' ? x : x, by + (1 - e) * size * 1.12, size, color || C.ink, { align, weight: o.weight, ...SH });
      ctx.restore();
    });
  }

  /** Big figure with an optional small unit after it. Returns the width of the figure. */
  function num(value, x, y, size, color, o = {}) {
    const str = typeof value === 'number' ? value.toFixed(o.decimals ?? 0) : String(value);
    ctx.save();
    ctx.font = fontOf(800, size, DISPLAY);
    ctx.letterSpacing = -size * 0.03 + 'px';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    if (o.shadow !== false) {
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 4;
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    const w = ctx.measureText(str).width;
    ctx.shadowColor = 'transparent';
    if (o.unit) {
      ctx.font = fontOf(700, size * (o.unitK ?? 0.34), DISPLAY);
      ctx.letterSpacing = '0px';
      ctx.fillStyle = o.unitColor || color;
      ctx.fillText(o.unit, x + w + size * 0.07, y);
    }
    ctx.restore();
    return w;
  }

  /** Single word that scales in with a little overshoot. */
  function word(str, x, y, size, color, k, o = {}) {
    if (k <= 0) return;
    const sc = 0.6 + 0.4 * E.outBack(clamp(k));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 2.5);
    disp(str, 0, 0, size, color, { align: o.align || 'center', baseline: 'middle', weight: o.weight, ...SH });
    ctx.restore();
  }

  /** Text with a strike line that draws across (kStrike 0..1). */
  function strike(str, x, y, size, k, kStrike, color, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    const w = measure(str, 800, size, DISPLAY, -size * 0.022);
    const x0 = o.align === 'center' ? x - w / 2 : x;
    disp(str, x0, y + (1 - e) * 18, size, color || C.ink, { ...SH });
    if (kStrike > 0) {
      const s = E.outCubic(clamp(kStrike));
      ctx.strokeStyle = o.strikeColor || C.red;
      ctx.lineWidth = Math.max(4, size * 0.085);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0 - 8, y - size * 0.3);
      ctx.lineTo(x0 - 8 + (w + 16) * s, y - size * 0.3);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Numbered list with hairline rules. rows = [[index, title, sub?], ...]; k = staggered reveal.
   */
  function list(rows, x, y, k, o = {}) {
    if (k <= 0) return;
    const rh = o.rh || 104;
    const size = o.size || 50;
    const w = o.w || 430;
    rows.forEach(([idx, title, sub], j) => {
      const kk = clamp(k * (rows.length + 1.4) - j * 1.0);
      if (kk <= 0) return;
      const e = E.outExpo(kk);
      const yy = y + j * rh;
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2.2);
      ctx.fillStyle = C.line;
      ctx.fillRect(x, yy, w * e, 1.5);
      const dy = (1 - e) * 18;
      mono(idx, x, yy + 36 + dy, 22, o.color || C.cyan, { ls: 2 });
      disp(title, x + 64, yy + 70 + dy, size, C.ink, { ...SH });
      if (sub) sans(sub, x + 64, yy + 70 + dy + 32, 23, C.dim, { weight: 500 });
      ctx.restore();
    });
  }

  /** Outlined display numeral with a faint fill. */
  function outlineNum(str, x, y, size, color, k, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2);
    ctx.font = fontOf(o.weight || 800, size, DISPLAY);
    ctx.letterSpacing = -size * 0.04 + 'px';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = o.align || 'left';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.lineWidth = o.lw || 3;
    ctx.strokeText(str, x, y + (1 - e) * 30);
    ctx.globalAlpha *= 0.12;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y + (1 - e) * 30);
    ctx.restore();
  }

  /** Hairline that draws on. */
  function rule(x, y, w, k, color = C.line, h = 1.5) {
    if (k <= 0) return;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w * E.outCubic(clamp(k)), h);
  }

  /**
   * Technical callout: ring on the anchor, leader to an underline, label above the line.
   * (ax, ay) anchor; (lx, ly) left end of the underline (or right end when the anchor is on the right).
   */
  function callout(text, ax, ay, lx, ly, color, k, o = {}) {
    if (k <= 0) return;
    const size = o.size || 30;
    const tw = measure(text, 700, size, DISPLAY, -0.4);
    const subSize = o.subSize || size * 0.7;
    const sw = o.sub ? measure(o.sub, 700, subSize, MONO, 2) : 0;
    const w = Math.max(tw, sw) + 10;
    const right = o.right ?? ax > lx + w / 2;
    const x0 = right ? lx - w : lx;
    const x1 = x0 + w;
    const ex = Math.abs(ax - x0) < Math.abs(ax - x1) ? x0 : x1; // the end nearest the anchor
    const k1 = E.outCubic(clamp(k * 2));
    const k2 = E.outExpo(clamp(k * 2 - 0.6));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 3);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(ax, ay, 9, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ax, ay, 3.5, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(lerp(ax, ex, k1), lerp(ay, ly, k1));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lerp(ex, x0, k2), ly);
    ctx.lineTo(lerp(ex, x1, k2), ly);
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(x0 - 2, ly - size * 1.5, (w + 4) * k2, size * 1.5 + (o.sub ? 20 + subSize * 1.4 : 6));
    ctx.clip();
    disp(text, right ? x1 - 4 : x0 + 4, ly - 12, size, C.ink, { align: right ? 'right' : 'left', weight: 700, shadow: 'rgba(0,0,0,0.85)', blur: 12, sy: 2 });
    if (o.sub) mono(o.sub, right ? x1 - 4 : x0 + 4, ly + 12 + subSize * 0.5, subSize, color, { align: right ? 'right' : 'left' });
    ctx.restore();
  }

  /** Dimension line with end ticks and a centred label. */
  function dim(x1, y1, x2, y2, label, color, k, o = {}) {
    if (k <= 0) return;
    const e = E.outCubic(clamp(k));
    const mx = (x1 + x2) / 2 + (o.dx || 0);
    const my = (y1 + y2) / 2 + (o.dy || 0);
    const ax = lerp((x1 + x2) / 2, x1, e);
    const ay = lerp((y1 + y2) / 2, y1, e);
    const bx = lerp((x1 + x2) / 2, x2, e);
    const by = lerp((y1 + y2) / 2, y2, e);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    const tl = o.tick ?? 11;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(bx, by);
    ctx.stroke();
    for (const [px, py] of [
      [ax, ay],
      [bx, by],
    ]) {
      ctx.beginPath();
      ctx.moveTo(px - nx * tl, py - ny * tl);
      ctx.lineTo(px + nx * tl, py + ny * tl);
      ctx.stroke();
    }
    if (label) {
      ctx.globalAlpha *= clamp(k * 2 - 0.6);
      const size = o.size || 26;
      const tw = measure(label, 700, size, DISPLAY, -0.3);
      const lw = tw + 26;
      const lh = size * 1.5;
      rr(ctx, mx - lw / 2, my - lh / 2, lw, lh, lh / 2);
      ctx.fillStyle = 'rgba(7,10,20,0.94)';
      ctx.fill();
      ctx.strokeStyle = rgba(color, 0.7);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      disp(label, mx, my + 1, size, C.ink, { align: 'center', baseline: 'middle', weight: 700 });
    }
    ctx.restore();
  }

  /** Dark panel with a hairline border and a soft top light (cached sprite). */
  function panel(x, y, w, h, o = {}) {
    const r = o.r ?? 28;
    const pad = 70;
    const c = G.sprite(
      `panel3:${r}`,
      w + pad * 2,
      h + pad * 2,
      (g) => {
        g.translate(pad, pad);
        g.shadowColor = 'rgba(0,0,0,0.6)';
        g.shadowBlur = 50;
        g.shadowOffsetY = 22;
        rr(g, 0, 0, w, h, r);
        g.fillStyle = 'rgba(11,15,28,0.92)';
        g.fill();
        g.shadowColor = 'transparent';
        g.shadowBlur = 0;
        g.shadowOffsetY = 0;
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(255,255,255,0.075)');
        gr.addColorStop(0.3, 'rgba(255,255,255,0.02)');
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        rr(g, 0, 0, w, h, r);
        g.fillStyle = gr;
        g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.11)';
        g.lineWidth = 1.5;
        rr(g, 0.75, 0.75, w - 1.5, h - 1.5, r - 0.75);
        g.stroke();
      },
    );
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    ctx.drawImage(c, x - pad, y - pad);
    ctx.restore();
    if (o.glow) {
      ctx.save();
      ctx.globalAlpha *= (o.glowA ?? 0.5) * (o.alpha ?? 1);
      ctx.shadowColor = o.glow;
      ctx.shadowBlur = 26;
      ctx.strokeStyle = o.glow;
      ctx.lineWidth = 2.5;
      rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, r - 1.5);
      ctx.stroke();
      ctx.restore();
    }
  }

  /** Outlined mono tag. */
  function chip(str, x, y, color, k = 1, o = {}) {
    if (k <= 0) return 0;
    const size = o.size || 22;
    const tw = measure(str, 700, size, MONO, 2);
    const w = tw + size * 1.5;
    const h = size * 1.9;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2);
    const sc = 0.8 + 0.2 * E.outBack(clamp(k));
    ctx.translate(x0 + w / 2, y);
    ctx.scale(sc, sc);
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = o.fill || 'rgba(7,10,20,0.78)';
    ctx.fill();
    ctx.strokeStyle = rgba(color, 0.85);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    mono(str, 0, 1, size, color, { align: 'center', baseline: 'middle', ls: 2 });
    ctx.restore();
    return w;
  }

  /** Arrow with an animated draw-in. */
  function arrow(x1, y1, x2, y2, color, k, lw = 5, head = 20) {
    if (k <= 0) return;
    G.arrow(ctx, x1, y1, x2, y2, color, lw, head, E.outCubic(clamp(k)));
  }

  /** Expanding ring pulse. */
  function pulse(x, y, t, t0, color, o = {}) {
    const d = t - t0;
    const life = o.life ?? 0.6;
    if (d < 0 || d > life) return;
    const k = d / life;
    ctx.save();
    ctx.globalAlpha *= (1 - k) * (o.a ?? 0.8);
    ctx.strokeStyle = color;
    ctx.lineWidth = (o.lw ?? 6) * (1 - k) + 1;
    ctx.beginPath();
    ctx.arc(x, y, lerp(o.r0 ?? 20, o.r1 ?? 220, E.outCubic(k)), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  /** Vector icons drawn in a box of size s centred on (x, y). */
  function ico(name, x, y, s, color, lw = s * 0.09, k = 1) {
    const h = s / 2;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (name === 'battery') {
      rr(ctx, x - h * 0.78, y - h * 0.42, s * 0.7, s * 0.42, s * 0.08);
      ctx.stroke();
      ctx.fillRect(x + h * 0.6, y - h * 0.16, s * 0.09, s * 0.16);
      const fw = (s * 0.7 - lw * 2.2) * clamp(k);
      if (fw > 1) ctx.fillRect(x - h * 0.78 + lw * 1.1, y - h * 0.42 + lw * 1.1, fw, s * 0.42 - lw * 2.2);
    } else if (name === 'drop') {
      ctx.moveTo(x, y - h * 0.84);
      ctx.bezierCurveTo(x + h * 0.74, y - h * 0.05, x + h * 0.62, y + h * 0.8, x, y + h * 0.8);
      ctx.bezierCurveTo(x - h * 0.62, y + h * 0.8, x - h * 0.74, y - h * 0.05, x, y - h * 0.84);
      ctx.fill();
    } else if (name === 'dust') {
      for (const [dx, dy, r] of [
        [-0.4, 0.2, 0.2],
        [0.3, -0.3, 0.16],
        [0.36, 0.42, 0.12],
        [-0.2, -0.5, 0.1],
      ]) {
        ctx.moveTo(x + dx * h + r * h, y + dy * h);
        ctx.arc(x + dx * h, y + dy * h, r * h, 0, TAU);
      }
      ctx.fill();
    } else if (name === 'lock') {
      rr(ctx, x - h * 0.56, y - h * 0.1, s * 0.56, s * 0.46, s * 0.08);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.1, h * 0.34, Math.PI, 0);
      ctx.stroke();
    } else if (name === 'wrench') {
      ctx.moveTo(x + h * 0.72, y - h * 0.72);
      ctx.lineTo(x + h * 0.3, y - h * 0.56);
      ctx.lineTo(x + h * 0.1, y - h * 0.3);
      ctx.lineTo(x - h * 0.62, y + h * 0.42);
      ctx.arc(x - h * 0.52, y + h * 0.52, h * 0.2, -Math.PI * 0.75, Math.PI * 0.5);
      ctx.lineTo(x + h * 0.3, y - h * 0.1);
      ctx.lineTo(x + h * 0.56, y + h * 0.1);
      ctx.closePath();
      ctx.stroke();
    } else if (name === 'flame') {
      ctx.moveTo(x, y - h * 0.9);
      ctx.bezierCurveTo(x + h * 0.78, y - h * 0.2, x + h * 0.7, y + h * 0.86, x, y + h * 0.86);
      ctx.bezierCurveTo(x - h * 0.7, y + h * 0.86, x - h * 0.66, y + h * 0.1, x - h * 0.26, y - h * 0.2);
      ctx.bezierCurveTo(x - h * 0.2, y + h * 0.1, x - h * 0.05, y + h * 0.2, x + h * 0.05, y + h * 0.15);
      ctx.bezierCurveTo(x + h * 0.2, y - h * 0.2, x + h * 0.1, y - h * 0.6, x, y - h * 0.9);
      ctx.fill();
    } else if (name === 'clock') {
      ctx.arc(x, y, h * 0.8, 0, TAU);
      ctx.stroke();
      ctx.moveTo(x, y - h * 0.44);
      ctx.lineTo(x, y);
      ctx.lineTo(x + h * 0.32, y + h * 0.18);
      ctx.stroke();
    } else if (name === 'phone') {
      rr(ctx, x - h * 0.48, y - h * 0.84, s * 0.48, s * 0.84, s * 0.1);
      ctx.stroke();
      ctx.moveTo(x - h * 0.14, y + h * 0.62);
      ctx.lineTo(x + h * 0.14, y + h * 0.62);
      ctx.stroke();
    } else if (name === 'glass') {
      ctx.moveTo(x - h * 0.2, y - h * 0.8);
      ctx.lineTo(x + h * 0.2, y - h * 0.8);
      ctx.lineTo(x + h * 0.2, y + h * 0.8);
      ctx.lineTo(x - h * 0.2, y + h * 0.8);
      ctx.closePath();
      ctx.stroke();
      ctx.moveTo(x - h * 0.06, y - h * 0.4);
      ctx.lineTo(x + h * 0.06, y - h * 0.2);
      ctx.moveTo(x - h * 0.06, y - h * 0.1);
      ctx.lineTo(x + h * 0.06, y + h * 0.1);
      ctx.stroke();
    } else if (name === 'metal') {
      rr(ctx, x - h * 0.3, y - h * 0.8, s * 0.3, s * 0.8, s * 0.05);
      ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.moveTo(x - h * 0.14, y + i * h * 0.26 + h * 0.08);
        ctx.lineTo(x + h * 0.14, y + i * h * 0.26 - h * 0.08);
      }
      ctx.stroke();
    } else if (name === 'ring') {
      rr(ctx, x - h * 0.6, y - h * 0.82, s * 0.6, s * 0.82, s * 0.14);
      ctx.stroke();
      rr(ctx, x - h * 0.36, y - h * 0.58, s * 0.36, s * 0.58, s * 0.08);
      ctx.stroke();
    } else if (name === 'coil') {
      for (const r of [0.8, 0.56, 0.32]) {
        ctx.moveTo(x + h * r, y);
        ctx.arc(x, y, h * r, 0, TAU);
      }
      ctx.stroke();
    } else if (name === 'thermo') {
      rr(ctx, x - h * 0.17, y - h * 0.82, s * 0.17, s * 0.62, s * 0.085);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.44, h * 0.34, 0, TAU);
      ctx.fill();
      const top = y + h * 0.3 - h * 0.95 * clamp(k);
      ctx.fillRect(x - h * 0.06, top, s * 0.06, y + h * 0.3 - top);
    } else if (name === 'star') {
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i / 10) * TAU;
        const r = i % 2 ? h * 0.4 : h * 0.92;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        else ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    } else if (name === 'no') {
      ctx.arc(x, y, h * 0.8, 0, TAU);
      ctx.moveTo(x - h * 0.56, y - h * 0.56);
      ctx.lineTo(x + h * 0.56, y + h * 0.56);
      ctx.stroke();
    } else if (name === 'ruler') {
      rr(ctx, x - h * 0.86, y - h * 0.26, s * 0.86, s * 0.26, s * 0.05);
      ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.moveTo(x + i * h * 0.22, y - h * 0.26);
        ctx.lineTo(x + i * h * 0.22, y - h * (i % 2 ? 0.08 : 0.16));
      }
      ctx.stroke();
    } else if (name === 'cycle') {
      ctx.arc(x, y, h * 0.62, Math.PI * 0.15, Math.PI * 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + h * 0.3, y - h * 0.78);
      ctx.lineTo(x + h * 0.66, y - h * 0.36);
      ctx.lineTo(x + h * 0.14, y - h * 0.26);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'plane') {
      // top view, nose up
      const p = (px, py) => [x + px * h, y + py * h];
      const pts = [[0, -0.92], [0.09, -0.78], [0.11, -0.3], [0.92, 0.2], [0.92, 0.36], [0.11, 0.16], [0.09, 0.58], [0.36, 0.78], [0.36, 0.9], [0, 0.8], [-0.36, 0.9], [-0.36, 0.78], [-0.09, 0.58], [-0.11, 0.16], [-0.92, 0.36], [-0.92, 0.2], [-0.11, -0.3], [-0.09, -0.78]];
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(...p(px, py)) : ctx.moveTo(...p(px, py))));
      ctx.closePath();
      ctx.fill();
    } else if (name === 'tower') {
      ctx.moveTo(x - h * 0.3, y + h * 0.9);
      ctx.lineTo(x, y - h * 0.4);
      ctx.lineTo(x + h * 0.3, y + h * 0.9);
      ctx.moveTo(x - h * 0.2, y + h * 0.48);
      ctx.lineTo(x + h * 0.2, y + h * 0.48);
      ctx.moveTo(x - h * 0.12, y + h * 0.08);
      ctx.lineTo(x + h * 0.12, y + h * 0.08);
      ctx.moveTo(x - h * 0.2, y + h * 0.48);
      ctx.lineTo(x + h * 0.12, y + h * 0.08);
      ctx.moveTo(x + h * 0.2, y + h * 0.48);
      ctx.lineTo(x - h * 0.12, y + h * 0.08);
      ctx.stroke();
      for (const r of [0.22, 0.44]) {
        ctx.beginPath();
        ctx.arc(x, y - h * 0.5, h * r, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
      }
    } else if (name === 'signal') {
      for (let i = 0; i < 4; i++) {
        const bh = h * (0.3 + i * 0.2);
        ctx.fillRect(x - h * 0.72 + i * h * 0.4, y + h * 0.7 - bh, h * 0.26, bh);
      }
    } else if (name === 'wifi') {
      for (const r of [0.3, 0.58, 0.86]) {
        ctx.beginPath();
        ctx.arc(x, y + h * 0.5, h * r, -Math.PI * 0.75, -Math.PI * 0.25);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y + h * 0.5, lw * 0.7, 0, TAU);
      ctx.fill();
    } else if (name === 'bt') {
      ctx.moveTo(x - h * 0.34, y - h * 0.36);
      ctx.lineTo(x + h * 0.36, y + h * 0.36);
      ctx.lineTo(x, y + h * 0.84);
      ctx.lineTo(x, y - h * 0.84);
      ctx.lineTo(x + h * 0.36, y - h * 0.36);
      ctx.lineTo(x - h * 0.34, y + h * 0.36);
      ctx.stroke();
    } else if (name === 'cell') {
      ctx.moveTo(x, y - h * 0.3);
      ctx.lineTo(x, y + h * 0.86);
      ctx.moveTo(x - h * 0.3, y + h * 0.86);
      ctx.lineTo(x + h * 0.3, y + h * 0.86);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.36, lw * 0.8, 0, TAU);
      ctx.fill();
      for (const r of [0.34, 0.62]) {
        ctx.beginPath();
        ctx.arc(x, y - h * 0.36, h * r, -Math.PI * 0.3, Math.PI * 0.3);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y - h * 0.36, h * r, Math.PI * 0.7, Math.PI * 1.3);
        ctx.stroke();
      }
    } else if (name === 'gps') {
      ctx.moveTo(x, y + h * 0.86);
      ctx.bezierCurveTo(x - h * 0.9, y - h * 0.1, x - h * 0.56, y - h * 0.86, x, y - h * 0.86);
      ctx.bezierCurveTo(x + h * 0.56, y - h * 0.86, x + h * 0.9, y - h * 0.1, x, y + h * 0.86);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.28, h * 0.2, 0, TAU);
      ctx.fill();
    } else if (name === 'sat') {
      ctx.rect(x - h * 0.18, y - h * 0.3, h * 0.36, h * 0.6);
      ctx.moveTo(x - h * 0.18, y);
      ctx.lineTo(x - h * 0.9, y);
      ctx.moveTo(x + h * 0.18, y);
      ctx.lineTo(x + h * 0.9, y);
      ctx.stroke();
      ctx.fillRect(x - h * 0.9, y - h * 0.24, h * 0.56, h * 0.48);
      ctx.fillRect(x + h * 0.34, y - h * 0.24, h * 0.56, h * 0.48);
      ctx.beginPath();
      ctx.arc(x, y + h * 0.34, h * 0.36, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else if (name === 'ear') {
      ctx.moveTo(x - h * 0.3, y - h * 0.2);
      ctx.bezierCurveTo(x - h * 0.3, y - h * 0.95, x + h * 0.62, y - h * 0.95, x + h * 0.62, y - h * 0.2);
      ctx.bezierCurveTo(x + h * 0.62, y + h * 0.2, x + h * 0.1, y + h * 0.2, x + h * 0.1, y + h * 0.56);
      ctx.bezierCurveTo(x + h * 0.1, y + h * 0.86, x - h * 0.36, y + h * 0.9, x - h * 0.42, y + h * 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + h * 0.12, y - h * 0.3, h * 0.22, Math.PI * 0.6, Math.PI * 1.9);
      ctx.stroke();
    } else if (name === 'shield') {
      ctx.moveTo(x, y - h * 0.88);
      ctx.lineTo(x + h * 0.72, y - h * 0.6);
      ctx.lineTo(x + h * 0.72, y - h * 0.02);
      ctx.bezierCurveTo(x + h * 0.72, y + h * 0.5, x + h * 0.3, y + h * 0.78, x, y + h * 0.9);
      ctx.bezierCurveTo(x - h * 0.3, y + h * 0.78, x - h * 0.72, y + h * 0.5, x - h * 0.72, y - h * 0.02);
      ctx.lineTo(x, y - h * 0.88);
      ctx.closePath();
      ctx.stroke();
    } else if (name === 'users') {
      ctx.arc(x - h * 0.2, y - h * 0.4, h * 0.26, 0, TAU);
      ctx.moveTo(x - h * 0.72, y + h * 0.74);
      ctx.bezierCurveTo(x - h * 0.72, y + h * 0.1, x + h * 0.32, y + h * 0.1, x + h * 0.32, y + h * 0.74);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + h * 0.42, y - h * 0.3, h * 0.2, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + h * 0.42, y - h * 0.3, h * 0.52, -Math.PI * 0.36, Math.PI * 0.22);
      ctx.stroke();
    } else if (name === 'doc') {
      ctx.moveTo(x - h * 0.58, y - h * 0.86);
      ctx.lineTo(x + h * 0.24, y - h * 0.86);
      ctx.lineTo(x + h * 0.6, y - h * 0.5);
      ctx.lineTo(x + h * 0.6, y + h * 0.86);
      ctx.lineTo(x - h * 0.58, y + h * 0.86);
      ctx.closePath();
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(x - h * 0.34, y - h * 0.2 + i * h * 0.32);
        ctx.lineTo(x + h * 0.36, y - h * 0.2 + i * h * 0.32);
      }
      ctx.stroke();
    } else if (name === 'speaker') {
      ctx.moveTo(x - h * 0.8, y - h * 0.26);
      ctx.lineTo(x - h * 0.44, y - h * 0.26);
      ctx.lineTo(x - h * 0.06, y - h * 0.66);
      ctx.lineTo(x - h * 0.06, y + h * 0.66);
      ctx.lineTo(x - h * 0.44, y + h * 0.26);
      ctx.lineTo(x - h * 0.8, y + h * 0.26);
      ctx.closePath();
      ctx.fill();
      for (const r of [0.36, 0.66]) {
        ctx.beginPath();
        ctx.arc(x - h * 0.02, y, h * r, -Math.PI * 0.3, Math.PI * 0.3);
        ctx.stroke();
      }
    } else if (name === 'scale') {
      ctx.moveTo(x, y - h * 0.8);
      ctx.lineTo(x, y + h * 0.76);
      ctx.moveTo(x - h * 0.4, y + h * 0.8);
      ctx.lineTo(x + h * 0.4, y + h * 0.8);
      ctx.moveTo(x - h * 0.8, y - h * 0.46);
      ctx.lineTo(x + h * 0.8, y - h * 0.46);
      ctx.stroke();
      for (const sx of [-1, 1]) {
        ctx.moveTo(x + sx * h * 0.8, y - h * 0.46);
        ctx.lineTo(x + sx * h * 0.56, y + h * 0.14);
        ctx.lineTo(x + sx * h * 0.2, y + h * 0.14);
        ctx.closePath();
        ctx.stroke();
      }
    } else if (name === 'search') {
      ctx.arc(x - h * 0.14, y - h * 0.14, h * 0.52, 0, TAU);
      ctx.moveTo(x + h * 0.26, y + h * 0.26);
      ctx.lineTo(x + h * 0.78, y + h * 0.78);
      ctx.stroke();
    } else if (name === 'chat') {
      rr(ctx, x - h * 0.82, y - h * 0.7, s * 0.82, s * 0.62, s * 0.16);
      ctx.stroke();
      ctx.moveTo(x - h * 0.36, y + h * 0.54);
      ctx.lineTo(x - h * 0.46, y + h * 0.9);
      ctx.lineTo(x - h * 0.02, y + h * 0.54);
      ctx.stroke();
    } else if (name === 'radio') {
      // radio altimeter: an aircraft over the ground with a ranging beam
      ctx.moveTo(x - h * 0.7, y - h * 0.52);
      ctx.lineTo(x + h * 0.5, y - h * 0.52);
      ctx.lineTo(x + h * 0.86, y - h * 0.66);
      ctx.moveTo(x - h * 0.2, y - h * 0.52);
      ctx.lineTo(x - h * 0.5, y - h * 0.86);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.moveTo(x - h * 0.3, y - h * 0.2 + i * h * 0.3);
        ctx.lineTo(x + h * 0.3, y - h * 0.2 + i * h * 0.3);
      }
      ctx.moveTo(x - h * 0.86, y + h * 0.82);
      ctx.lineTo(x + h * 0.86, y + h * 0.82);
      ctx.stroke();
    } else if (name === 'down') {
      ctx.moveTo(x, y - h * 0.8);
      ctx.lineTo(x, y + h * 0.7);
      ctx.moveTo(x - h * 0.5, y + h * 0.2);
      ctx.lineTo(x, y + h * 0.74);
      ctx.lineTo(x + h * 0.5, y + h * 0.2);
      ctx.stroke();
    } else if (name === 'up') {
      ctx.moveTo(x, y + h * 0.8);
      ctx.lineTo(x, y - h * 0.7);
      ctx.moveTo(x - h * 0.5, y - h * 0.2);
      ctx.lineTo(x, y - h * 0.74);
      ctx.lineTo(x + h * 0.5, y - h * 0.2);
      ctx.stroke();
    } else if (name === 'globe') {
      ctx.arc(x, y, h * 0.82, 0, TAU);
      ctx.ellipse(x, y, h * 0.36, h * 0.82, 0, 0, TAU);
      ctx.moveTo(x - h * 0.82, y);
      ctx.lineTo(x + h * 0.82, y);
      ctx.stroke();
    } else if (name === 'bolt') {
      ctx.moveTo(x + h * 0.2, y - h * 0.88);
      ctx.lineTo(x - h * 0.52, y + h * 0.14);
      ctx.lineTo(x - h * 0.04, y + h * 0.14);
      ctx.lineTo(x - h * 0.22, y + h * 0.88);
      ctx.lineTo(x + h * 0.52, y - h * 0.18);
      ctx.lineTo(x + h * 0.04, y - h * 0.18);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'plug') {
      rr(ctx, x - h * 0.44, y - h * 0.2, s * 0.44, s * 0.5, s * 0.1);
      ctx.moveTo(x - h * 0.2, y - h * 0.2);
      ctx.lineTo(x - h * 0.2, y - h * 0.8);
      ctx.moveTo(x + h * 0.2, y - h * 0.2);
      ctx.lineTo(x + h * 0.2, y - h * 0.8);
      ctx.moveTo(x, y + h * 0.3);
      ctx.lineTo(x, y + h * 0.86);
      ctx.stroke();
    } else if (name === 'moon') {
      ctx.arc(x, y, h * 0.8, 0, TAU);
      ctx.arc(x + h * 0.38, y - h * 0.12, h * 0.68, 0, TAU);
      ctx.fill('evenodd');
    } else if (name === 'bed') {
      ctx.moveTo(x - h * 0.82, y - h * 0.56);
      ctx.lineTo(x - h * 0.82, y + h * 0.7);
      ctx.moveTo(x - h * 0.82, y + h * 0.24);
      ctx.lineTo(x + h * 0.82, y + h * 0.24);
      ctx.lineTo(x + h * 0.82, y + h * 0.7);
      rr(ctx, x - h * 0.64, y - h * 0.12, s * 0.32, s * 0.17, s * 0.06);
      ctx.stroke();
    } else if (name === 'power') {
      ctx.beginPath();
      ctx.arc(x, y + h * 0.1, h * 0.62, -Math.PI * 0.3, Math.PI * 1.3);
      ctx.moveTo(x, y - h * 0.86);
      ctx.lineTo(x, y - h * 0.1);
      ctx.stroke();
    } else if (name === 'sun') {
      ctx.beginPath();
      ctx.arc(x, y, h * 0.38, 0, TAU);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.moveTo(x + Math.cos(a) * h * 0.58, y + Math.sin(a) * h * 0.58);
        ctx.lineTo(x + Math.cos(a) * h * 0.88, y + Math.sin(a) * h * 0.88);
      }
      ctx.stroke();
    } else if (name === 'fan') {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU - Math.PI / 2;
        ctx.moveTo(x, y);
        ctx.ellipse(x + Math.cos(a) * h * 0.4, y + Math.sin(a) * h * 0.4, h * 0.36, h * 0.2, a, 0, TAU);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, h * 0.1, 0, TAU);
      ctx.fill();
    } else if (name === 'bowl') {
      ctx.beginPath();
      ctx.moveTo(x - h * 0.86, y - h * 0.06);
      ctx.lineTo(x + h * 0.86, y - h * 0.06);
      ctx.bezierCurveTo(x + h * 0.8, y + h * 0.52, x + h * 0.4, y + h * 0.74, x, y + h * 0.74);
      ctx.bezierCurveTo(x - h * 0.4, y + h * 0.74, x - h * 0.8, y + h * 0.52, x - h * 0.86, y - h * 0.06);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - h * 0.5, y - h * 0.26);
      ctx.quadraticCurveTo(x, y - h * 0.84, x + h * 0.5, y - h * 0.26);
      ctx.stroke();
    } else if (name === 'save') {
      ctx.moveTo(x - h * 0.56, y - h * 0.82);
      ctx.lineTo(x + h * 0.56, y - h * 0.82);
      ctx.lineTo(x + h * 0.56, y + h * 0.84);
      ctx.lineTo(x, y + h * 0.36);
      ctx.lineTo(x - h * 0.56, y + h * 0.84);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Round outlined icon badge (thin ring with a line icon), scaled by k. */
  function badge(name, x, y, r, k, color, o = {}) {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.globalAlpha *= clamp(k * 2);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = o.fill || 'rgba(7,10,20,0.82)';
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = o.lw ?? 2.5;
    ctx.stroke();
    ico(name, 0, 0, r * 1.08, color, r * 0.12, o.k ?? 1);
    ctx.restore();
  }

  /** Check or cross in a thin ring. */
  function verdict(kind, x, y, r, t, t0, color) {
    const k = pop(t, t0, 0.36);
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    icon(ctx, kind, 0, 0, r * 1.15, '#0b0d14', r * 0.2);
    ctx.restore();
    pulse(x, y, t, t0, color, { r0: r, r1: r * 2.3, lw: 4 });
  }

  /** Countdown ring: frac = remaining 1..0, label in the centre. */
  function timer(x, y, r, frac, label, sub, color, k) {
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2);
    const sc = 0.8 + 0.2 * E.outBack(clamp(k));
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.shadowColor = rgba(color, 0.7);
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(frac));
    ctx.stroke();
    ctx.shadowBlur = 0;
    disp(label, 0, sub ? -4 : 2, r * 0.52, C.ink, { align: 'center', baseline: 'middle', weight: 800 });
    if (sub) mono(sub, 0, r * 0.3, r * 0.16, color, { align: 'center', baseline: 'middle', ls: 3 });
    ctx.restore();
  }

  /** Horizontal bar with a rounded track. */
  function meter(x, y, w, h, frac, color, o = {}) {
    ctx.save();
    rr(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = o.track || 'rgba(255,255,255,0.1)';
    ctx.fill();
    const fw = Math.max(h, w * clamp(frac));
    if (frac > 0.001) {
      rr(ctx, x, y, fw, h, h / 2);
      if (o.grad) {
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, o.grad[0]);
        g.addColorStop(1, o.grad[1]);
        ctx.fillStyle = g;
      } else ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ 3D layer
  const r3d = new Raster(W, H, 2);
  /** World point -> canvas pixel. */
  const P = (x, y, z) => r3d.project(x, y, z);
  const mkCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  };
  const texOf = (img, scale = 1) => {
    const c = mkCanvas(Math.max(2, Math.round(img.width * scale)), Math.max(2, Math.round(img.height * scale)));
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return tex(c);
  };
  const floorMesh = new THREE.Mesh(floorQuad(40), mat({ floor: {}, double: true }));

  // The light rig travels with the camera, so every side of the phone is lit like a product shot.
  const KEY = r3d.key.col;
  const FILL = r3d.fill.col;
  const RIM = r3d.rim.col;
  const RIG = { key: r3d.key.dir.slice(), fill: r3d.fill.dir.slice(), rim: r3d.rim.dir.slice() };
  const BOXES = r3d.softboxes.map((b) => ({ n: b.n.slice(), c: b.c.slice(), a: b.a.slice(), b: b.b.slice(), ha: b.ha, hb: b.hb, col: b.col }));
  const rotY = (v, c, s) => [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  function lightRig(yaw) {
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    r3d.lights({ key: { dir: rotY(RIG.key, c, s), col: KEY }, fill: { dir: rotY(RIG.fill, c, s), col: FILL }, rim: { dir: rotY(RIG.rim, c, s), col: RIM } });
    r3d.softboxes = BOXES.map((b) => ({ ...b, n: rotY(b.n, c, s), c: rotY(b.c, c, s), a: rotY(b.a, c, s), b: rotY(b.b, c, s) }));
  }

  // bloom: the 3D layer is reduced to 1/8, thresholded, blurred and added back
  const BW = W >> 3;
  const BH = H >> 3;
  const bloomC = mkCanvas(BW, BH);
  const bctx = bloomC.getContext('2d', { willReadFrequently: true });
  const bloomImg = bctx.createImageData(BW, BH);
  const bloomF = new Float32Array(BW * BH * 3);
  const bloomT = new Float32Array(BW * BH);
  function boxBlur(F, r) {
    const T = bloomT;
    const k = 1 / (2 * r + 1);
    for (let y = 0; y < BH; y++)
      for (let c = 0; c < 3; c++) {
        const o = y * BW;
        let s = 0;
        for (let x = -r; x <= r; x++) s += F[(o + Math.min(BW - 1, Math.max(0, x))) * 3 + c];
        for (let x = 0; x < BW; x++) {
          T[o + x] = s * k;
          s += F[(o + Math.min(BW - 1, x + r + 1)) * 3 + c] - F[(o + Math.max(0, x - r)) * 3 + c];
        }
        for (let x = 0; x < BW; x++) F[(o + x) * 3 + c] = T[o + x];
      }
    for (let x = 0; x < BW; x++)
      for (let c = 0; c < 3; c++) {
        let s = 0;
        for (let y = -r; y <= r; y++) s += F[Math.min(BH - 1, Math.max(0, y)) * BW * 3 + x * 3 + c];
        for (let y = 0; y < BH; y++) {
          T[y * BW + x] = s * k;
          s += F[Math.min(BH - 1, y + r + 1) * BW * 3 + x * 3 + c] - F[Math.max(0, y - r) * BW * 3 + x * 3 + c];
        }
        for (let y = 0; y < BH; y++) F[(y * BW + x) * 3 + c] = T[y * BW + x];
      }
  }
  function bloomPass(alpha, lo = 0.7) {
    bctx.globalCompositeOperation = 'copy';
    bctx.imageSmoothingEnabled = true;
    bctx.imageSmoothingQuality = 'high';
    bctx.drawImage(r3d.layer, 0, 0, BW, BH);
    const src = bctx.getImageData(0, 0, BW, BH).data;
    const F = bloomF;
    for (let i = 0, j = 0; i < src.length; i += 4, j += 3) {
      const a = src[i + 3] / 255;
      if (a < 0.02) {
        F[j] = F[j + 1] = F[j + 2] = 0;
        continue;
      }
      const r = src[i] / 255;
      const g = src[i + 1] / 255;
      const b = src[i + 2] / 255;
      const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      const q = Math.max(0, (l - lo) / (1 - lo));
      const w = q * q * a;
      F[j] = r * w;
      F[j + 1] = g * w;
      F[j + 2] = b * w;
    }
    boxBlur(F, 2);
    boxBlur(F, 2);
    const out = bloomImg.data;
    for (let i = 0, j = 0; i < out.length; i += 4, j += 3) {
      out[i] = Math.min(255, F[j] * 255);
      out[i + 1] = Math.min(255, F[j + 1] * 255);
      out[i + 2] = Math.min(255, F[j + 2] * 255);
      out[i + 3] = 255;
    }
    bctx.putImageData(bloomImg, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= alpha;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bloomC, 0, 0, W, H);
    ctx.restore();
  }

  /** Set the camera, rasterise the scene and draw floor, shadows, reflections and objects. */
  function draw3d(root, camera, o = {}) {
    r3d.setCamera(camera.pos, camera.target, camera.fov ?? 28);
    if (o.rig !== false) lightRig(Math.atan2(camera.pos[0] - camera.target[0], camera.pos[2] - camera.target[2]));
    const F = floorMesh.material.floor;
    if (o.floor === false) {
      floorMesh.visible = false;
    } else {
      Object.assign(F, { cx: 0, cz: 0, r0: 2.2, r1: 6.5, color: lin('#1c2130'), alpha: 0.96, reflect: 0.3, shadow: 0.75, uvScale: 6, tex: null }, o.floor || {});
      floorMesh.visible = true;
      if (floorMesh.parent !== root) root.add(floorMesh);
    }
    r3d.render(root, { floorY: o.floorY ?? 0, shadow: o.shadow ?? 0.6, blur: o.blur ?? 6, reflectBlur: o.reflectBlur ?? 3 });
    r3d.blit(ctx, { alpha: o.alpha ?? 1 });
    if (o.bloom !== false) bloomPass(o.bloom ?? 0.22, o.bloomLo ?? 0.82);
  }

  const setFloorTex = (t) => {
    floorMesh.material.floor.tex = t;
  };

  /** Orbit position around a centre: yaw/pitch in radians, distance d. */
  const orbit = (c, yaw, pitch, d) => [c[0] + Math.sin(yaw) * Math.cos(pitch) * d, c[1] + Math.sin(pitch) * d, c[2] + Math.cos(yaw) * Math.cos(pitch) * d];

  /** Camera keyframes [[t, { c, yaw, pitch, dist, fov }], ...] -> { pos, target, fov }. */
  function cam(t, keys) {
    const k = kf(
      t,
      keys.map(([tt, o]) => [tt, [o.c[0], o.c[1], o.c[2], o.yaw, o.pitch, o.dist, o.fov ?? 28]]),
    );
    return { pos: orbit([k[0], k[1], k[2]], k[3], k[4], k[5]), target: [k[0], k[1], k[2]], fov: k[6] };
  }

  // ------------------------------------------------------------------ #7 helpers
  /**
   * Signal arcs leaving a point. dir = heading in radians (0 = right, -PI/2 = up), spread = half angle.
   * ph = phase 0..1 (animate it); n = number of arcs.
   */
  function waves(x, y, dir, ph, color, o = {}) {
    const n = o.n ?? 3;
    const r0 = o.r0 ?? 26;
    const gap = o.gap ?? 30;
    const sp = o.spread ?? 0.62;
    const lw = o.lw ?? 5;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const f = (((i + ph) % n) + n) % n; // 0..n
      const r = r0 + f * gap;
      const a = clamp(1 - f / n);
      ctx.globalAlpha *= a * (o.alpha ?? 1);
      ctx.lineWidth = lw * (0.6 + 0.4 * a);
      ctx.beginPath();
      ctx.arc(x, y, r, dir - sp, dir + sp);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Concentric rings expanding from a point (omni). */
  function rings(x, y, ph, color, o = {}) {
    const n = o.n ?? 3;
    ctx.save();
    ctx.strokeStyle = color;
    for (let i = 0; i < n; i++) {
      const f = (((i + ph) % n) + n) % n;
      const r = lerp(o.r0 ?? 20, o.r1 ?? 200, f / n);
      ctx.globalAlpha *= (1 - f / n) * (o.alpha ?? 1);
      ctx.lineWidth = (o.lw ?? 4) * (1 - (f / n) * 0.6);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Pill switch: k = 0 off .. 1 on. Returns nothing. */
  function toggle(x, y, w, k, color, o = {}) {
    const h = w * 0.58;
    const e = E.inOutCubic(clamp(k));
    ctx.save();
    rr(ctx, x, y - h / 2, w, h, h / 2);
    ctx.fillStyle = o.off || 'rgba(255,255,255,0.16)';
    ctx.fill();
    if (e > 0.01) {
      ctx.globalAlpha *= e;
      rr(ctx, x, y - h / 2, w, h, h / 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
    const kx = lerp(x + h / 2, x + w - h / 2, e);
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    ctx.beginPath();
    ctx.arc(kx, y, h * 0.4, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  }

  /**
   * Settings row: icon, title, optional sub, and a switch at the right. k = reveal 0..1.
   * Returns the x of the switch centre.
   */
  function row(x, y, w, o) {
    const k = o.k ?? 1;
    if (k <= 0) return;
    const h = o.h ?? 112;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.translate((1 - e) * 60, 0);
    panel(x, y - h / 2, w, h, { r: 26, alpha: o.alpha ?? 1, glow: o.glow, glowA: o.glowA });
    const col = o.color || C.ink;
    badge(o.icon, x + 62, y, 30, 1, col, { fill: rgba(col, 0.1), lw: 2 });
    disp(o.title, x + 114, y - (o.sub ? 12 : 0) + 1, 38, C.ink, { baseline: 'middle', weight: 700 });
    if (o.sub) sans(o.sub, x + 114, y + 28, 23, C.dim, { baseline: 'middle', weight: 500 });
    const sw = 92;
    toggle(x + w - 34 - sw, y, sw, o.on ?? 0, o.onColor || C.green);
    if (o.tag) mono(o.tag, x + w - 34 - sw - 18, y + 1, 22, col, { align: 'right', baseline: 'middle', ls: 2 });
    ctx.restore();
  }

  /** Rubber stamp: double outline, rotated, slams in with a scale overshoot. */
  function stamp(text, x, y, size, color, k, o = {}) {
    if (k <= 0) return;
    const e = clamp(k);
    const sc = lerp(2.2, 1, E.outExpo(e)) * (1 + 0.06 * Math.sin(e * Math.PI));
    const tw = measure(text, 800, size, DISPLAY, size * 0.06);
    const w = tw + size * 1.1;
    const h = size * 1.7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.rot ?? -0.14);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(e * 3);
    // the ink sits on a dark plate, so it reads on any background without glowing
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    rr(ctx, -w / 2, -h / 2, w, h, 12);
    ctx.fillStyle = o.fill || 'rgba(8,10,18,0.9)';
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    rr(ctx, -w / 2, -h / 2, w, h, 12);
    ctx.stroke();
    ctx.lineWidth = 1.5;
    rr(ctx, -w / 2 + 10, -h / 2 + 10, w - 20, h - 20, 6);
    ctx.stroke();
    disp(text, 0, 2, size, color, { align: 'center', baseline: 'middle', weight: 800, ls: size * 0.06 });
    ctx.restore();
  }

  /** 270-degree gauge with ticks, a value arc and a needle. frac = 0..1. */
  function gauge(x, y, r, frac, color, k, o = {}) {
    if (k <= 0) return;
    const a0 = Math.PI * 0.75;
    const a1 = Math.PI * 2.25;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.86 + 0.14 * e, 0.86 + 0.14 * e);
    ctx.globalAlpha *= clamp(k * 2.2);
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.1;
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a1);
    ctx.stroke();
    const f = clamp(frac) * e;
    ctx.strokeStyle = color;
    ctx.shadowColor = rgba(color, 0.7);
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a0 + (a1 - a0) * f);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    for (let i = 0; i <= 12; i++) {
      const a = a0 + ((a1 - a0) * i) / 12;
      const r0 = r * 1.1;
      const r1 = r * (i % 3 ? 1.16 : 1.22);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.stroke();
    }
    const na = a0 + (a1 - a0) * f;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = r * 0.035;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(na) * r * 0.14, -Math.sin(na) * r * 0.14);
    ctx.lineTo(Math.cos(na) * r * 0.78, Math.sin(na) * r * 0.78);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.09, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    if (o.label) disp(o.label, 0, r * 0.56, r * 0.3, C.ink, { align: 'center', baseline: 'middle', weight: 800 });
    if (o.sub) mono(o.sub, 0, r * 0.82, r * 0.12, color, { align: 'center', baseline: 'middle', ls: 3 });
    ctx.restore();
  }

  /** Grid of seat dots that fill in row by row. k = 0..1 fill. */
  function seats(x, y, cols, rows, k, color, o = {}) {
    const dx = o.dx ?? 34;
    const dy = o.dy ?? 34;
    const r = o.r ?? 10;
    const n = cols * rows;
    ctx.save();
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const idx = j * cols + i;
        const kk = clamp(k * (n + 6) - idx) / 6;
        ctx.globalAlpha = 0.16 + 0.84 * clamp(kk);
        ctx.beginPath();
        ctx.arc(x + i * dx, y + j * dy, r * (0.6 + 0.4 * E.outBack(clamp(kk))), 0, TAU);
        ctx.fillStyle = kk > 0 ? color : 'rgba(255,255,255,0.5)';
        ctx.fill();
      }
    ctx.restore();
  }

  /** Speech bubble with a tail at the bottom left. */
  function bubble(x, y, w, h, color, k, o = {}) {
    if (k <= 0) return;
    const e = E.outBack(clamp(k));
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e);
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 16;
    rr(ctx, -w / 2, -h / 2, w, h, o.r ?? 34);
    ctx.fillStyle = o.fill || 'rgba(11,15,28,0.94)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 60, h / 2 - 2);
    ctx.lineTo(-w / 2 + 44, h / 2 + 44);
    ctx.lineTo(-w / 2 + 124, h / 2 - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rgba(color, 0.85);
    ctx.lineWidth = 2.5;
    rr(ctx, -w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3, (o.r ?? 34) - 1.5);
    ctx.stroke();
    ctx.restore();
  }

  /** Dashed link between two points that draws on; a dot travels along it when ph is given. */
  function link(x1, y1, x2, y2, color, k, o = {}) {
    if (k <= 0) return;
    const e = E.outCubic(clamp(k));
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = o.lw ?? 3;
    ctx.lineCap = 'round';
    ctx.setLineDash(o.dash || [2, 12]);
    ctx.globalAlpha *= (o.alpha ?? 0.9) * clamp(k * 3);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(lerp(x1, x2, e), lerp(y1, y2, e));
    ctx.stroke();
    ctx.setLineDash([]);
    if (o.ph != null) {
      const f = o.ph % 1;
      const px = lerp(x1, x2, f);
      const py = lerp(y1, y2, f);
      ctx.globalAlpha = Math.sin(f * Math.PI) * (o.alpha ?? 0.9);
      glow(ctx, px, py, o.dot ?? 26, color, 0.9);
      ctx.beginPath();
      ctx.arc(px, py, (o.dot ?? 26) * 0.14, 0, TAU);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ #8 helpers
  /** Vertical thermometer: (x, y) is the bottom of the tube, the bulb hangs below; frac 0..1 is the fill. */
  function thermo(x, y, h, frac, color, k, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    const r = o.r ?? h * 0.075;
    const bulb = r * 1.75;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    ctx.translate(x, y + (1 - e) * 30);
    rr(ctx, -r, -h, r * 2, h, r);
    ctx.fillStyle = 'rgba(7,10,20,0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, bulb * 0.5, bulb, 0, TAU);
    ctx.fillStyle = 'rgba(7,10,20,0.82)';
    ctx.fill();
    ctx.stroke();
    const f = clamp(frac);
    const top = -h + (h - bulb) * (1 - f);
    ctx.fillStyle = color;
    ctx.shadowColor = rgba(color, 0.7);
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, bulb * 0.5, bulb * 0.72, 0, TAU);
    ctx.fill();
    rr(ctx, -r * 0.52, top, r * 1.04, bulb * 0.5 - top, r * 0.52);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 5; i++) {
      const yy = -h + r + ((h - bulb - r) * i) / 5;
      ctx.beginPath();
      ctx.moveTo(r + 8, yy);
      ctx.lineTo(r + (i % 5 === 0 ? 26 : 16), yy);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Battery-shaped vertical bar: (x, y) is the bottom centre. frac 0..1 is the fill; lost 0..1 marks the
   * part that is gone (drawn as a red hatch above the fill) once it has appeared.
   * Drawn like a product render: metal terminal, dark glass body, charge drawn as ten cells with a
   * soft top light, and a glass highlight along the left edge.
   */
  function vbar(x, y, w, h, frac, color, k, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    const capH = w * 0.11;
    const capW = w * 0.4;
    const rad = w * 0.17;
    // terminal: brushed metal
    {
      const g = ctx.createLinearGradient(x - capW / 2, 0, x + capW / 2, 0);
      g.addColorStop(0, '#59606e');
      g.addColorStop(0.35, '#c3c9d4');
      g.addColorStop(0.6, '#8b93a2');
      g.addColorStop(1, '#4d5360');
      ctx.fillStyle = g;
      rr(ctx, x - capW / 2, y - h - capH + 3, capW, capH, capH * 0.38);
      ctx.fill();
    }
    // body: drop shadow, dark glass, rim light
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 16;
    rr(ctx, x - w / 2, y - h, w, h, rad);
    ctx.fillStyle = '#0a0d16';
    ctx.fill();
    ctx.restore();
    const body = ctx.createLinearGradient(0, y - h, 0, y);
    body.addColorStop(0, '#161b2a');
    body.addColorStop(1, '#090b12');
    rr(ctx, x - w / 2, y - h, w, h, rad);
    ctx.fillStyle = body;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    rr(ctx, x - w / 2 + 0.75, y - h + 0.75, w - 1.5, h - 1.5, rad - 0.75);
    ctx.stroke();
    const pad = w * 0.085;
    const iw = w - pad * 2;
    const ih = h - pad * 2;
    const f = clamp(frac);
    const cells = 10;
    const gap = 5;
    const ch = (ih - gap * (cells - 1)) / cells;
    const x0 = x - w / 2 + pad;
    // capacity that is gone: red hatch over the cells above the fill
    if (o.lost > 0.001 && f < 1) {
      const y0 = y - pad - ih * f - 2;
      const y1 = y - pad - ih * Math.min(1, f + o.lost);
      if (y0 - y1 > 2) {
        ctx.save();
        rr(ctx, x0, y1, iw, y0 - y1, w * 0.07);
        ctx.clip();
        ctx.fillStyle = rgba(C.red, 0.16);
        ctx.fillRect(x0, y1, iw, y0 - y1);
        ctx.strokeStyle = rgba(C.red, 0.62);
        ctx.lineWidth = 2.5;
        for (let yy = y0 + 10; yy > y1 - w; yy -= 15) {
          ctx.beginPath();
          ctx.moveTo(x0 - 4, yy);
          ctx.lineTo(x0 + iw + 4, yy - iw * 0.62);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    // charge: ten cells, the lowest partial one fills from the bottom
    const lit = f * cells * e;
    for (let i = 0; i < cells; i++) {
      const a = clamp(lit - i);
      if (a <= 0) continue;
      const cy1 = y - pad - i * (ch + gap);
      const cy0 = cy1 - ch;
      ctx.save();
      rr(ctx, x0, cy1 - ch * a, iw, ch * a, Math.min(7, ch * 0.3));
      ctx.clip();
      const g = ctx.createLinearGradient(x0, 0, x0 + iw, 0);
      g.addColorStop(0, mixHex(color, '#ffffff', 0.22));
      g.addColorStop(0.5, color);
      g.addColorStop(1, mixHex(color, '#000000', 0.28));
      ctx.fillStyle = g;
      ctx.fillRect(x0, cy0, iw, ch);
      ctx.restore();
    }
    // glass: a soft highlight down the left edge and a faint top light
    ctx.save();
    rr(ctx, x - w / 2, y - h, w, h, rad);
    ctx.clip();
    const hl = ctx.createLinearGradient(x - w / 2, 0, x - w / 2 + w * 0.34, 0);
    hl.addColorStop(0, 'rgba(255,255,255,0.16)');
    hl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hl;
    ctx.fillRect(x - w / 2, y - h, w * 0.34, h);
    const tl = ctx.createLinearGradient(0, y - h, 0, y - h + h * 0.3);
    tl.addColorStop(0, 'rgba(255,255,255,0.09)');
    tl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = tl;
    ctx.fillRect(x - w / 2, y - h, w, h * 0.3);
    ctx.restore();
    ctx.restore();
  }

  /** Horizontal slider with a white knob; returns the knob x. */
  function slider(x, y, w, frac, color, k, o = {}) {
    if (k <= 0) return x;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    const h = o.h ?? 14;
    meter(x, y - h / 2, w, h, frac, color, { track: 'rgba(255,255,255,0.16)' });
    const kx = x + w * clamp(frac);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 3;
    ctx.beginPath();
    ctx.arc(kx, y, (o.knob ?? 22) * (0.6 + 0.4 * e), 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
    return kx;
  }

  return {
    ctx, W, H, G, ev, vo, hud, assets, C, S, CH, s0, s1, w0, w1, wt, cx, CY, prog, fade, win, E, clamp, lerp, rr, rgba, glow, burst, pop, TAU, SANS, MONO, DISPLAY, icon,
    kf, rise, span, impact, shot, corners, sweep, fontOf, measure, fit, disp, sans, mono, kick, head, num, word, strike, list, rule, outlineNum, callout, dim, panel, chip, arrow, pulse, ico, badge, verdict, timer, meter,
    waves, rings, toggle, row, stamp, gauge, seats, bubble, link, thermo, vbar, slider,
    textWidth: G.textWidth, drawText, hash: G.hash,
    r3d, THREE, P, mkCanvas, texOf, mat, lin, tex, draw3d, orbit, cam, setFloorTex,
  };
}
