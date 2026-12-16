// Shared kit for "Internet Lemot Padahal Sinyal Penuh? Bisa Jadi Kabel Lautnya Putus".
// Identity: a desk with an oak top, the phone on its stand, a router, the submarine cable, a model
// of the sea and a network board (see set.js and stage.js), and quiet signage: charcoal plates, bone hairlines,
// small caps labels. All 2D type is locked: it only fades in and out; every motion belongs to the
// 3D scene.
// The 3D layer runs the full stack: GGX materials with brushed-metal anisotropy and normal maps,
// ambient occlusion, depth of field and depth-tested sprites, filmed with the bezier camera rig.
import { Raster, THREE, tex, normalMap, mat, lin, floorQuad } from '../../web/engine/pro3d.js';
import { createRig, bezier, MOVE, orbitPos } from '../../web/engine/rig.js';
import { INK, PAPER, AMBER, PANEL, LINE, HEADER_H, FOOTER_Y, SERIF } from './look.js';

export function createKit({ ctx, W, H, vo, G, ev, hud, assets }) {
  const { SANS, MONO, DISPLAY, TAU, clamp, lerp, prog, fade, win, E, pop, rr, rgba, mixHex, glow, burst, drawText, icon } = G;
  const C = {
    ink: INK,
    paper: PAPER,
    brass: AMBER,
    red: '#e2674f',
    green: '#7fd1a8',
    blue: '#6fb6e8',
    orange: AMBER,
    copper: '#f08a5d',
    bone: '#ede6d8',
    violet: '#b79cf2',
    sky: '#7cc6fe',
    amber: '#f2b84b',
    dim: '#a8a69e',
    white: '#ffffff',
    line: LINE,
    panel: PANEL,
    soft: 'rgba(0,0,0,0.45)',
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
  const CY = 885;
  const TOP = HEADER_H + 26;
  const BOT = FOOTER_Y - 40;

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
    const k = Math.min(prog(t, a, a + din), 1 - prog(t, b - dout, b));
    if (k <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= k;
    fn(k);
    ctx.restore();
  }

  // ------------------------------------------------------------------ type
  const fontOf = (weight, size, family = SANS, style = 'normal') => `${style === 'italic' ? 'italic ' : ''}${weight} ${size}px ${family}`;
  function measure(str, weight, size, family = SANS, ls = 0, style = 'normal') {
    ctx.save();
    ctx.font = fontOf(weight, size, family, style);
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
  const serif = (str, x, y, size, color, o = {}) => drawText(ctx, str, x, y, { font: fontOf(o.weight || 600, size, SERIF, o.italic === false ? 'normal' : 'italic'), ls: o.ls ?? 0, color, ...o });

  /** Display headline; every line rises out of its own mask. lines = [[text, color], ...]. */
  function head(lines, x, y, k, o = {}) {
    if (k <= 0) return;
    const size = o.size || 76;
    const lh = o.lh || size * 1.06;
    const align = o.align || 'left';
    const n = lines.length;
    lines.forEach(([str, color], j) => {
      const kk = clamp(k * (1 + (n - 1) * 0.3) - j * 0.3);
      if (kk <= 0) return;
      const by = y + j * lh;
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2.2);
      disp(str, align === 'center' ? W / 2 : x, by, size, color || C.ink, { align, weight: o.weight });
      ctx.restore();
    });
  }

  /** The ≈ sign, drawn by hand: the Latin subsets of the UI fonts do not carry U+2248. */
  function approx(x, y, s, color) {
    const w = s * 0.62;
    const cy = y - s * 0.37;
    const amp = s * 0.04;
    const sep = s * 0.105;
    const x0 = x + s * 0.05;
    const x1 = x + w - s * 0.05;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.078;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const dy of [-sep, sep]) {
      const y0 = cy + dy;
      ctx.beginPath();
      ctx.moveTo(x0, y0 + amp);
      ctx.bezierCurveTo(x0 + (x1 - x0) * 0.26, y0 - amp * 2.4, x0 + (x1 - x0) * 0.36, y0 - amp * 2.4, (x0 + x1) / 2, y0);
      ctx.bezierCurveTo(x0 + (x1 - x0) * 0.64, y0 + amp * 2.4, x0 + (x1 - x0) * 0.74, y0 + amp * 2.4, x1, y0 - amp);
      ctx.stroke();
    }
    ctx.restore();
    return w;
  }

  /**
   * Big figure with an optional small unit after it. Returns the width of the figure. o.sym: a
   * hand-drawn sign in front of the figure ('approx'); with it the whole group is centred on x.
   */
  function bigNum(value, x, y, size, color, o = {}) {
    const str = typeof value === 'number' ? value.toFixed(o.decimals ?? 0) : String(value);
    const family = o.family || DISPLAY;
    ctx.save();
    ctx.textBaseline = 'alphabetic';
    ctx.font = fontOf(o.weight || 800, size, family);
    ctx.letterSpacing = -size * 0.03 + 'px';
    const w = ctx.measureText(str).width;
    const unitSize = size * (o.unitK ?? 0.36);
    ctx.font = fontOf(700, unitSize, DISPLAY);
    ctx.letterSpacing = '0px';
    const uw = o.unit ? ctx.measureText(o.unit).width : 0;
    const ugap = size * 0.07;
    if (o.sym) {
      const symW = size * 0.62;
      const gap = size * 0.16;
      const total = symW + gap + w + (o.unit ? ugap + uw : 0);
      const x0 = o.align === 'right' ? x - total : x - total / 2;
      approx(x0, y, size, o.symColor || color);
      ctx.font = fontOf(o.weight || 800, size, family);
      ctx.letterSpacing = -size * 0.03 + 'px';
      ctx.textAlign = 'left';
      ctx.fillStyle = color;
      ctx.fillText(str, x0 + symW + gap, y);
      if (o.unit) {
        ctx.font = fontOf(700, unitSize, DISPLAY);
        ctx.letterSpacing = '0px';
        ctx.fillStyle = o.unitColor || color;
        ctx.fillText(o.unit, x0 + symW + gap + w + ugap, y);
      }
      ctx.restore();
      return w;
    }
    ctx.font = fontOf(o.weight || 800, size, family);
    ctx.letterSpacing = -size * 0.03 + 'px';
    ctx.textAlign = o.align || 'left';
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    if (o.unit) {
      ctx.font = fontOf(700, unitSize, DISPLAY);
      ctx.letterSpacing = '0px';
      ctx.fillStyle = o.unitColor || color;
      const ux = o.align === 'right' ? x - w - ugap : o.align === 'center' ? x + w / 2 + ugap : x + w + ugap;
      ctx.textAlign = 'left';
      ctx.fillText(o.unit, ux, y);
    }
    ctx.restore();
    return w;
  }

  // ------------------------------------------------------------------ signage components
  /** Charcoal plate with tracked mono caps (industrial label). Returns its width. */
  function tag(str, x, y, k = 1, o = {}) {
    if (k <= 0) return 0;
    const size = o.size || 24;
    const tw = measure(str, 700, size, MONO, 2);
    const w = tw + size * 1.7;
    const h = size * 1.9;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    rr(ctx, x0, y - h / 2, w, h, h / 2);
    ctx.fillStyle = o.fill || C.panel;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = o.color || C.paper;
    ctx.stroke();
    mono(str, x0 + size * 0.85, y + 1, size, o.color || C.paper, { baseline: 'middle', ls: 2 });
    ctx.restore();
    return w;
  }

  /** Plate in the chapter colour with dark display text. Returns its width. */
  function plate(str, x, y, k = 1, o = {}) {
    if (k <= 0) return 0;
    const size = o.size || 40;
    const tw = measure(str, 800, size, DISPLAY, -size * 0.02);
    const w = tw + size * 1.1;
    const h = size * 1.5;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.fillStyle = C.soft;
    rr(ctx, x0 + 3, y - h / 2 + 6, w, h, h / 2);
    ctx.fill();
    rr(ctx, x0, y - h / 2, w, h, h / 2);
    ctx.fillStyle = o.fill || C.orange;
    ctx.fill();
    disp(str, x0 + size * 0.55, y + size * 0.34, size, o.color || C.ink, { weight: 800 });
    ctx.restore();
    return w;
  }

  /**
   * Plate with a round icon at its left end (the icon is the cap of the pill). o.icon: a pictogram,
   * o.ok: a check disc, o.n: a numbered disc in o.nColor. o.iconColor: the ring and the pictogram
   * (default: the plate colour). Returns the total width.
   */
  function pill(str, x, y, k = 1, o = {}) {
    if (k <= 0) return 0;
    const fs = o.size || 44;
    const size = fit(str, (o.max || W - 120) - fs * 1.1 - fs * 1.2, fs, 800, DISPLAY, -fs * 0.02);
    const r = Math.min(33, size * 0.75);
    const w = measure(str, 800, size, DISPLAY, -size * 0.02) + size * 1.1;
    const total = w + r * 1.6;
    const x0 = o.align === 'left' ? x : o.align === 'right' ? x - total : x - total / 2;
    plate(str, x0 + r * 1.6, y, k, { size, fill: o.fill });
    if (o.ok) ok(x0 + r, y, r, k);
    else if (o.n) step(o.n, x0 + r, y, r, k, o.nColor || o.fill || C.orange);
    else if (o.icon) badge(o.icon, x0 + r, y, r, k, o.iconColor || o.fill || C.orange);
    return total;
  }

  /**
   * Charcoal card with a hairline border and a soft shadow. o.fill, o.r, o.shadow (offset px),
   * o.rot (radians), o.alpha, o.accent (a 6 px bar in that colour on the left edge). k = 0..1 reveal.
   */
  function card(x, y, w, h, k = 1, o = {}) {
    if (k <= 0) return;
    const off = o.shadow ?? 9;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4) * (o.alpha ?? 1);
    if (o.rot) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(o.rot);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
    rr(ctx, x + 3, y + off, w, h, o.r ?? 16);
    ctx.fillStyle = o.shadowColor || C.soft;
    ctx.fill();
    rr(ctx, x, y, w, h, o.r ?? 16);
    ctx.fillStyle = o.fill || C.panel;
    ctx.fill();
    ctx.lineWidth = o.lw ?? 1.5;
    ctx.strokeStyle = o.stroke || C.line;
    ctx.stroke();
    if (o.accent) {
      ctx.save();
      rr(ctx, x, y, w, h, o.r ?? 16);
      ctx.clip();
      ctx.fillStyle = o.accent;
      ctx.fillRect(x, y, 7, h);
      ctx.restore();
    }
    ctx.restore();
  }

  /** Prohibition sign: ring with a diagonal bar. */
  function ban(x, y, r, k = 1, o = {}) {
    if (k <= 0) return;
    const sc = o.scale ?? 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 2.6);
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.lineWidth = r * 0.2;
    ctx.strokeStyle = C.white;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.7);
    ctx.lineTo(r * 0.7, r * 0.7);
    ctx.lineWidth = r * 0.2;
    ctx.strokeStyle = C.white;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.lineWidth = r * 0.14;
    ctx.strokeStyle = o.color || C.red;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.7);
    ctx.lineTo(r * 0.7, r * 0.7);
    ctx.lineWidth = r * 0.14;
    ctx.strokeStyle = o.color || C.red;
    ctx.stroke();
    ctx.restore();
  }

  /** Disc with a white check. */
  function ok(x, y, r, k = 1, o = {}) {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= clamp(k * 2.6);
    ctx.beginPath();
    ctx.arc(3, 5, r, 0, TAU);
    ctx.fillStyle = C.soft;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = o.color || C.green;
    ctx.fill();
    ctx.lineWidth = r * 0.08;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.stroke();
    icon(ctx, 'check', 0, 0, r * 1.2, C.white, r * 0.2);
    ctx.restore();
  }

  /** Rubber stamp: a double-bordered plate that slams in. */
  function stamp(str, x, y, size, color, k, o = {}) {
    if (k <= 0) return;
    const tw = measure(str, 800, size, DISPLAY, -size * 0.02);
    const w = tw + size * 1.3;
    const h = size * 1.7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.rot ?? -0.1);
    ctx.globalAlpha *= clamp(k * 3);
    // a rubber stamp with a lit rim: on a dark screen a plain outline reads as a grey smudge
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    rr(ctx, -w / 2, -h / 2, w, h, 8);
    ctx.fillStyle = o.fill || '#1a1110';
    ctx.fill();
    ctx.shadowColor = color;
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = Math.max(6, size * 0.12);
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.shadowBlur = 0;
    rr(ctx, -w / 2 + size * 0.2, -h / 2 + size * 0.2, w - size * 0.4, h - size * 0.4, 4);
    ctx.lineWidth = Math.max(2, size * 0.035);
    ctx.stroke();
    disp(str, 0, size * 0.35, size, o.text || '#ff8a6e', { align: 'center', weight: 800 });
    ctx.restore();
  }

  /**
   * Callout: a ring anchor on the part, a hairline leader with an elbow and a charcoal label plate.
   * (ax, ay) anchor; (lx, ly) centre of the plate's lower edge. o.sub adds a mono line.
   */
  function leader(text, ax, ay, lx, ly, color, k, o = {}) {
    if (k <= 0) return;
    const size = o.size || 30;
    const tw = measure(text, 700, size, DISPLAY, -0.4);
    const subSize = o.subSize || size * 0.66;
    const sw = o.sub ? measure(o.sub, 700, subSize, MONO, 2) : 0;
    const w = Math.max(tw, sw) + 40;
    const h = size * 1.5 + (o.sub ? subSize * 1.5 : 0);
    const x0 = clamp(lx - w / 2, 40, W - 40 - w);
    const ex = clamp(ax, x0 + 18, x0 + w - 18);
    const k1 = E.outCubic(clamp(k * 2));
    const k2 = E.outExpo(clamp(k * 2 - 0.5));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 3);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // anchor: a ring with a dot
    ctx.beginPath();
    ctx.arc(ax, ay, 9, 0, TAU);
    ctx.fillStyle = 'rgba(18,21,26,0.55)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = C.paper;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ax, ay, 3, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    // leader: straight to the plate's lower edge
    ctx.strokeStyle = C.paper;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, ay + (ly > ay ? 9 : -9));
    ctx.lineTo(lerp(ax, ex, k1), lerp(ay + (ly > ay ? 9 : -9), ly, k1));
    ctx.stroke();
    if (k2 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k2 * 1.5);
      rr(ctx, x0 + 3, ly - h + 6, w, h, 8);
      ctx.fillStyle = C.soft;
      ctx.fill();
      rr(ctx, x0, ly - h, w, h, 8);
      ctx.fillStyle = o.fill || C.panel;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(236,231,221,0.2)';
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(x0, ly - h, 7, h);
      disp(text, x0 + 24, ly - h + size * 1.08, size, C.paper, { weight: 700 });
      if (o.sub) mono(o.sub, x0 + 24, ly - h + size * 1.5 + subSize * 0.75, subSize, color, { ls: 2 });
      ctx.restore();
    }
    ctx.restore();
  }

  /** Numbered step disc. */
  function step(n, x, y, r, k, color) {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= clamp(k * 2.6);
    ctx.beginPath();
    ctx.arc(3, 5, r, 0, TAU);
    ctx.fillStyle = C.soft;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    serif(String(n), 0, r * 0.36, r * 1.3, C.ink, { align: 'center', weight: 600 });
    ctx.restore();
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
    ctx.lineWidth = (o.lw ?? 5) * (1 - k) + 1;
    ctx.beginPath();
    ctx.arc(x, y, lerp(o.r0 ?? 20, o.r1 ?? 220, E.outCubic(k)), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Signal bars: five bars growing to the right, bottom aligned at (x, y); level 0..5 (fractional
   * levels fade the next bar in). o.n bars, o.w bar width, o.gap. Returns the total width.
   */
  function bars(x, y, h, level, color, k = 1, o = {}) {
    const n = o.n || 5;
    const w = o.w || h * 0.15;
    const gap = o.gap ?? w * 0.42;
    if (k <= 0) return n * w + (n - 1) * gap;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    for (let i = 0; i < n; i++) {
      const bh = h * (0.34 + 0.66 * (i / (n - 1)));
      const lit = clamp(level - i);
      const bx = x + i * (w + gap);
      rr(ctx, bx, y - bh, w, bh, w * 0.3);
      ctx.fillStyle = 'rgba(236,231,221,0.16)';
      ctx.fill();
      if (lit > 0) {
        ctx.save();
        ctx.globalAlpha *= lit;
        rr(ctx, bx, y - bh, w, bh, w * 0.3);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
    return n * w + (n - 1) * gap;
  }

  /** Toggle switch: on = knob to the right. (x, y) is the left end of the track centre line. */
  function toggle(x, y, w, on, color, k = 1) {
    if (k <= 0) return;
    const h = w * 0.5;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.translate(0, (1 - e) * 16);
    rr(ctx, x + 3, y - h / 2 + 6, w, h, h / 2);
    ctx.fillStyle = C.soft;
    ctx.fill();
    rr(ctx, x, y - h / 2, w, h, h / 2);
    ctx.fillStyle = 'rgba(236,231,221,0.14)';
    ctx.fill();
    ctx.save();
    rr(ctx, x, y - h / 2, w, h, h / 2);
    ctx.clip();
    ctx.globalAlpha *= clamp(on);
    ctx.fillStyle = color;
    ctx.fillRect(x, y - h / 2, w, h);
    ctx.restore();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(236,231,221,0.4)';
    rr(ctx, x, y - h / 2, w, h, h / 2);
    ctx.stroke();
    const kx = lerp(x + h / 2, x + w - h / 2, E.inOutCubic(clamp(on)));
    ctx.beginPath();
    ctx.arc(kx, y, h * 0.36, 0, TAU);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.restore();
  }

  /** Arc meter with a needle: frac 0..1. o.label (big), o.sub (mono caps), o.min / o.max (scale ends). */
  function meter(x, y, r, frac, color, k, o = {}) {
    if (k <= 0) return;
    const a0 = Math.PI * 0.82;
    const a1 = Math.PI * 2.18;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.translate(x, y);
    const sc = 0.86 + 0.14 * e;
    ctx.scale(sc, sc);
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.1;
    ctx.strokeStyle = 'rgba(236,231,221,0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a1);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, lerp(a0, a1, clamp(frac)));
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(236,231,221,0.6)';
    for (let i = 0; i <= 20; i++) {
      const a = lerp(a0, a1, i / 20);
      const r0 = r * (i % 5 === 0 ? 0.76 : 0.82);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
      ctx.stroke();
    }
    const an = lerp(a0, a1, clamp(frac));
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-Math.cos(an) * r * 0.1, -Math.sin(an) * r * 0.1);
    ctx.lineTo(Math.cos(an) * r * 0.66, Math.sin(an) * r * 0.66);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.075, 0, TAU);
    ctx.fillStyle = C.paper;
    ctx.fill();
    if (o.label) disp(o.label, 0, r * 0.66, r * 0.42, C.paper, { align: 'center', weight: 800 });
    if (o.sub) mono(o.sub, 0, r * 0.88, r * 0.14, color, { align: 'center', ls: 3 });
    ctx.restore();
  }

  /** Vector pictograms drawn in a box of size s centred on (x, y). */
  function ico(name, x, y, s, color = C.ink, lw = s * 0.09, k = 1) {
    const h = s / 2;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (name === 'bang') {
      ctx.moveTo(x, y - h * 0.78);
      ctx.lineTo(x, y + h * 0.2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.62, lw * 0.62, 0, TAU);
      ctx.fill();
    } else if (name === 'check') {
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
    } else if (name === 'phone') {
      rr(ctx, x - h * 0.44, y - h * 0.86, s * 0.44, s * 0.86, s * 0.08);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - h * 0.12, y + h * 0.62);
      ctx.lineTo(x + h * 0.12, y + h * 0.62);
      ctx.stroke();
    } else if (name === 'battery') {
      rr(ctx, x - h * 0.8, y - h * 0.44, s * 0.72, s * 0.44, s * 0.08);
      ctx.stroke();
      ctx.fillRect(x + h * 0.62, y - h * 0.17, s * 0.09, s * 0.17);
      const fw = (s * 0.72 - lw * 2.2) * clamp(k);
      if (fw > 1) ctx.fillRect(x - h * 0.8 + lw * 1.1, y - h * 0.44 + lw * 1.1, fw, s * 0.44 - lw * 2.2);
    } else if (name === 'power') {
      ctx.arc(x, y, h * 0.66, -Math.PI * 0.3, Math.PI * 1.3);
      ctx.moveTo(x, y - h * 0.86);
      ctx.lineTo(x, y - h * 0.1);
      ctx.stroke();
    } else if (name === 'clock') {
      ctx.arc(x, y, h * 0.82, 0, TAU);
      ctx.stroke();
      ctx.moveTo(x, y - h * 0.46);
      ctx.lineTo(x, y);
      ctx.lineTo(x + h * 0.34, y + h * 0.2);
      ctx.stroke();
    } else if (name === 'lock') {
      rr(ctx, x - h * 0.56, y - h * 0.1, s * 0.56, s * 0.46, s * 0.08);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.1, h * 0.34, Math.PI, 0);
      ctx.stroke();
    } else if (name === 'shield') {
      ctx.moveTo(x, y - h * 0.88);
      ctx.lineTo(x + h * 0.72, y - h * 0.58);
      ctx.lineTo(x + h * 0.72, y + h * 0.06);
      ctx.bezierCurveTo(x + h * 0.72, y + h * 0.56, x + h * 0.3, y + h * 0.8, x, y + h * 0.9);
      ctx.bezierCurveTo(x - h * 0.3, y + h * 0.8, x - h * 0.72, y + h * 0.56, x - h * 0.72, y + h * 0.06);
      ctx.lineTo(x - h * 0.72, y - h * 0.58);
      ctx.closePath();
      ctx.stroke();
    } else if (name === 'bell') {
      ctx.moveTo(x - h * 0.66, y + h * 0.42);
      ctx.bezierCurveTo(x - h * 0.44, y + h * 0.1, x - h * 0.56, y - h * 0.74, x, y - h * 0.74);
      ctx.bezierCurveTo(x + h * 0.56, y - h * 0.74, x + h * 0.44, y + h * 0.1, x + h * 0.66, y + h * 0.42);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.68, lw * 0.7, 0, TAU);
      ctx.fill();
    } else if (name === 'wifi') {
      for (const r of [0.3, 0.6, 0.9]) {
        ctx.moveTo(x + h * r * 0.7, y + h * 0.5 - h * r * 0.7);
        ctx.arc(x, y + h * 0.5, h * r, -Math.PI / 4, -Math.PI * 0.75, true);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.5, lw * 0.75, 0, TAU);
      ctx.fill();
    } else if (name === 'signal') {
      for (let i = 0; i < 4; i++) {
        const bh = h * (0.4 + 0.6 * (i / 3));
        rr(ctx, x - h * 0.78 + i * h * 0.44, y + h * 0.7 - bh, h * 0.26, bh, h * 0.06);
        ctx.fill();
      }
    } else if (name === 'tower') {
      ctx.moveTo(x - h * 0.34, y + h * 0.86);
      ctx.lineTo(x, y - h * 0.5);
      ctx.lineTo(x + h * 0.34, y + h * 0.86);
      ctx.moveTo(x - h * 0.2, y + h * 0.36);
      ctx.lineTo(x + h * 0.2, y + h * 0.36);
      ctx.moveTo(x - h * 0.1, y - h * 0.08);
      ctx.lineTo(x + h * 0.1, y - h * 0.08);
      ctx.stroke();
      ctx.fillRect(x - h * 0.09, y - h * 0.9, h * 0.18, h * 0.42);
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x, y - h * 0.68, h * 0.36, sx > 0 ? -0.6 : Math.PI - 0.6, sx > 0 ? 0.6 : Math.PI + 0.6);
        ctx.stroke();
      }
    } else if (name === 'wave') {
      for (const r of [0.34, 0.64, 0.94]) {
        ctx.moveTo(x + h * r * 0.72, y - h * r * 0.72);
        ctx.arc(x - h * 0.5, y + h * 0.5, h * r * 1.1, -Math.PI / 4, 0);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - h * 0.5, y + h * 0.5, lw * 0.8, 0, TAU);
      ctx.fill();
    } else if (name === 'door') {
      rr(ctx, x - h * 0.62, y - h * 0.86, s * 0.62, s * 0.86, s * 0.05);
      ctx.stroke();
      ctx.moveTo(x, y - h * 0.86);
      ctx.lineTo(x, y + h * 0.86);
      ctx.stroke();
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + sx * h * 0.26, y, lw * 0.6, 0, TAU);
        ctx.fill();
      }
    } else if (name === 'switch') {
      rr(ctx, x - h * 0.8, y - h * 0.38, s * 0.8, s * 0.38, s * 0.19);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + h * 0.38 * (clamp(k) * 2 - 1), y, h * 0.24, 0, TAU);
      ctx.fill();
    } else if (name === 'cable') {
      ctx.moveTo(x - h * 0.8, y + h * 0.5);
      ctx.bezierCurveTo(x - h * 0.3, y + h * 0.5, x - h * 0.3, y - h * 0.5, x + h * 0.2, y - h * 0.5);
      ctx.lineTo(x + h * 0.8, y - h * 0.5);
      ctx.stroke();
      ctx.fillRect(x + h * 0.62, y - h * 0.68, h * 0.26, h * 0.36);
    } else if (name === 'search') {
      ctx.arc(x - h * 0.14, y - h * 0.14, h * 0.52, 0, TAU);
      ctx.stroke();
      ctx.moveTo(x + h * 0.26, y + h * 0.26);
      ctx.lineTo(x + h * 0.74, y + h * 0.74);
      ctx.stroke();
    } else if (name === 'walk') {
      ctx.arc(x + h * 0.1, y - h * 0.66, h * 0.17, 0, TAU);
      ctx.fill();
      ctx.moveTo(x + h * 0.08, y - h * 0.42);
      ctx.lineTo(x - h * 0.02, y + h * 0.12);
      ctx.lineTo(x + h * 0.3, y + h * 0.8);
      ctx.moveTo(x - h * 0.02, y + h * 0.12);
      ctx.lineTo(x - h * 0.34, y + h * 0.8);
      ctx.moveTo(x + h * 0.06, y - h * 0.3);
      ctx.lineTo(x + h * 0.44, y - h * 0.06);
      ctx.moveTo(x + h * 0.06, y - h * 0.3);
      ctx.lineTo(x - h * 0.36, y - h * 0.08);
      ctx.stroke();
    } else if (name === 'call') {
      ctx.moveTo(x - h * 0.72, y - h * 0.5);
      ctx.lineTo(x - h * 0.3, y - h * 0.74);
      ctx.lineTo(x - h * 0.08, y - h * 0.3);
      ctx.lineTo(x - h * 0.3, y - h * 0.08);
      ctx.bezierCurveTo(x - h * 0.16, y + h * 0.2, x + h * 0.02, y + h * 0.34, x + h * 0.26, y + h * 0.42);
      ctx.lineTo(x + h * 0.48, y + h * 0.18);
      ctx.lineTo(x + h * 0.9, y + h * 0.44);
      ctx.lineTo(x + h * 0.64, y + h * 0.86);
      ctx.bezierCurveTo(x - h * 0.2, y + h * 0.8, x - h * 0.8, y + h * 0.2, x - h * 0.72, y - h * 0.5);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'box') {
      ctx.rect(x - h * 0.7, y - h * 0.7, s * 0.7, s * 0.7);
      ctx.stroke();
      ctx.moveTo(x - h * 0.7, y - h * 0.3);
      ctx.lineTo(x + h * 0.7, y - h * 0.3);
      ctx.stroke();
    } else if (name === 'metal') {
      ctx.rect(x - h * 0.7, y - h * 0.7, s * 0.7, s * 0.7);
      ctx.stroke();
      for (const dx of [-0.36, -0.12, 0.12, 0.36]) {
        ctx.moveTo(x + dx * h, y - h * 0.5);
        ctx.lineTo(x + dx * h, y + h * 0.5);
      }
      ctx.stroke();
    } else if (name === 'chip') {
      rr(ctx, x - h * 0.5, y - h * 0.5, s * 0.5, s * 0.5, s * 0.07);
      ctx.stroke();
      rr(ctx, x - h * 0.24, y - h * 0.24, s * 0.24, s * 0.24, s * 0.03);
      ctx.fill();
      for (const d of [-0.26, 0, 0.26]) {
        ctx.moveTo(x + d * h, y - h * 0.5);
        ctx.lineTo(x + d * h, y - h * 0.82);
        ctx.moveTo(x + d * h, y + h * 0.5);
        ctx.lineTo(x + d * h, y + h * 0.82);
        ctx.moveTo(x - h * 0.5, y + d * h);
        ctx.lineTo(x - h * 0.82, y + d * h);
        ctx.moveTo(x + h * 0.5, y + d * h);
        ctx.lineTo(x + h * 0.82, y + d * h);
      }
      ctx.stroke();
    } else if (name === 'ram') {
      rr(ctx, x - h * 0.86, y - h * 0.4, s * 0.86, s * 0.4, s * 0.05);
      ctx.stroke();
      for (const d of [-0.52, -0.17, 0.17, 0.52]) ctx.fillRect(x + d * h - h * 0.11, y - h * 0.2, h * 0.22, h * 0.4);
      for (const d of [-0.6, -0.3, 0, 0.3, 0.6]) {
        ctx.moveTo(x + d * h, y + h * 0.4);
        ctx.lineTo(x + d * h, y + h * 0.62);
      }
      ctx.stroke();
    } else if (name === 'bolt') {
      ctx.moveTo(x + h * 0.14, y - h * 0.88);
      ctx.lineTo(x - h * 0.5, y + h * 0.1);
      ctx.lineTo(x - h * 0.02, y + h * 0.1);
      ctx.lineTo(x - h * 0.16, y + h * 0.88);
      ctx.lineTo(x + h * 0.5, y - h * 0.14);
      ctx.lineTo(x + h * 0.02, y - h * 0.14);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'arrowR') {
      ctx.moveTo(x - h * 0.8, y);
      ctx.lineTo(x + h * 0.8, y);
      ctx.moveTo(x + h * 0.3, y - h * 0.46);
      ctx.lineTo(x + h * 0.8, y);
      ctx.lineTo(x + h * 0.3, y + h * 0.46);
      ctx.stroke();
    } else if (name === 'arrowL') {
      ctx.moveTo(x + h * 0.8, y);
      ctx.lineTo(x - h * 0.8, y);
      ctx.moveTo(x - h * 0.3, y - h * 0.46);
      ctx.lineTo(x - h * 0.8, y);
      ctx.lineTo(x - h * 0.3, y + h * 0.46);
      ctx.stroke();
    } else if (name === 'eye') {
      ctx.moveTo(x + h * 0.9, y);
      ctx.bezierCurveTo(x + h * 0.45, y - h * 0.64, x - h * 0.45, y - h * 0.64, x - h * 0.9, y);
      ctx.bezierCurveTo(x - h * 0.45, y + h * 0.64, x + h * 0.45, y + h * 0.64, x + h * 0.9, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, h * 0.27, 0, TAU);
      ctx.fill();
    } else if (name === 'crack') {
      rr(ctx, x - h * 0.44, y - h * 0.86, s * 0.44, s * 0.86, s * 0.08);
      ctx.stroke();
      ctx.moveTo(x + h * 0.3, y - h * 0.62);
      ctx.lineTo(x - h * 0.06, y - h * 0.22);
      ctx.lineTo(x + h * 0.16, y - h * 0.02);
      ctx.lineTo(x - h * 0.24, y + h * 0.48);
      ctx.stroke();
    } else if (name === 'film') {
      rr(ctx, x - h * 0.86, y - h * 0.6, s * 0.86, s * 0.6, s * 0.09);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - h * 0.2, y - h * 0.28);
      ctx.lineTo(x + h * 0.32, y);
      ctx.lineTo(x - h * 0.2, y + h * 0.28);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'game') {
      rr(ctx, x - h * 0.88, y - h * 0.42, s * 0.88, s * 0.44, s * 0.2);
      ctx.stroke();
      ctx.moveTo(x - h * 0.48, y - h * 0.18);
      ctx.lineTo(x - h * 0.48, y + h * 0.18);
      ctx.moveTo(x - h * 0.66, y);
      ctx.lineTo(x - h * 0.3, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + h * 0.3, y - h * 0.1, lw * 0.62, 0, TAU);
      ctx.arc(x + h * 0.56, y + h * 0.1, lw * 0.62, 0, TAU);
      ctx.fill();
    } else if (name === 'moon') {
      ctx.arc(x, y, h * 0.72, Math.PI * 0.32, Math.PI * 1.68);
      ctx.bezierCurveTo(x - h * 0.02, y - h * 0.36, x - h * 0.02, y + h * 0.36, x + h * 0.4, y + h * 0.58);
      ctx.stroke();
    } else if (name === 'book') {
      ctx.moveTo(x, y - h * 0.5);
      ctx.bezierCurveTo(x - h * 0.3, y - h * 0.72, x - h * 0.62, y - h * 0.7, x - h * 0.86, y - h * 0.56);
      ctx.lineTo(x - h * 0.86, y + h * 0.52);
      ctx.bezierCurveTo(x - h * 0.62, y + h * 0.38, x - h * 0.3, y + h * 0.4, x, y + h * 0.62);
      ctx.bezierCurveTo(x + h * 0.3, y + h * 0.4, x + h * 0.62, y + h * 0.38, x + h * 0.86, y + h * 0.52);
      ctx.lineTo(x + h * 0.86, y - h * 0.56);
      ctx.bezierCurveTo(x + h * 0.62, y - h * 0.7, x + h * 0.3, y - h * 0.72, x, y - h * 0.5);
      ctx.lineTo(x, y + h * 0.62);
      ctx.stroke();
    } else if (name === 'coin') {
      ctx.arc(x, y, h * 0.78, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, h * 0.4, 0, TAU);
      ctx.stroke();
    } else if (name === 'sun') {
      ctx.arc(x, y, h * 0.34, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.moveTo(x + Math.cos(a) * h * 0.56, y + Math.sin(a) * h * 0.56);
        ctx.lineTo(x + Math.cos(a) * h * 0.86, y + Math.sin(a) * h * 0.86);
      }
      ctx.stroke();
    } else if (name === 'comment') {
      rr(ctx, x - h * 0.84, y - h * 0.7, s * 0.84, s * 0.62, s * 0.12);
      ctx.stroke();
      ctx.moveTo(x - h * 0.3, y + h * 0.54);
      ctx.lineTo(x - h * 0.42, y + h * 0.88);
      ctx.lineTo(x + h * 0.06, y + h * 0.54);
      ctx.stroke();
    } else if (name === 'lamp') {
      ctx.arc(x, y - h * 0.22, h * 0.5, Math.PI * 0.78, Math.PI * 0.22);
      ctx.lineTo(x + h * 0.24, y + h * 0.42);
      ctx.lineTo(x - h * 0.24, y + h * 0.42);
      ctx.closePath();
      ctx.stroke();
      ctx.moveTo(x - h * 0.2, y + h * 0.7);
      ctx.lineTo(x + h * 0.2, y + h * 0.7);
      ctx.stroke();
    } else if (name === 'grid') {
      for (const [dx, dy] of [
        [-0.46, -0.46],
        [0.46, -0.46],
        [-0.46, 0.46],
        [0.46, 0.46],
      ]) {
        ctx.beginPath();
        ctx.rect(x + dx * h - h * 0.34, y + dy * h - h * 0.34, h * 0.68, h * 0.68);
        ctx.fill();
      }
    } else if (name === 'finger') {
      rr(ctx, x - h * 0.3, y - h * 0.86, s * 0.3, s * 0.86, s * 0.15);
      ctx.stroke();
      for (const r of [0.1, 0.22]) {
        ctx.moveTo(x + Math.cos(Math.PI * 1.15) * h * r, y - h * 0.44 + Math.sin(Math.PI * 1.15) * h * r);
        ctx.arc(x, y - h * 0.44, h * r, Math.PI * 1.15, Math.PI * 1.85);
      }
      ctx.stroke();
    } else if (name === 'speaker') {
      ctx.moveTo(x - h * 0.8, y - h * 0.26);
      ctx.lineTo(x - h * 0.42, y - h * 0.26);
      ctx.lineTo(x - h * 0.02, y - h * 0.62);
      ctx.lineTo(x - h * 0.02, y + h * 0.62);
      ctx.lineTo(x - h * 0.42, y + h * 0.26);
      ctx.lineTo(x - h * 0.8, y + h * 0.26);
      ctx.closePath();
      ctx.stroke();
      for (const r of [0.34, 0.66]) {
        ctx.moveTo(x + h * 0.14 + h * r * 0.72, y - h * r * 0.72);
        ctx.arc(x + h * 0.14, y, h * r, -Math.PI / 4, Math.PI / 4);
      }
      ctx.stroke();
    } else if (name === 'mic') {
      rr(ctx, x - h * 0.24, y - h * 0.86, s * 0.24, s * 0.56, s * 0.12);
      ctx.stroke();
      ctx.moveTo(x - h * 0.5, y - h * 0.1);
      ctx.arc(x, y - h * 0.1, h * 0.5, Math.PI, 0, true);
      ctx.moveTo(x, y + h * 0.4);
      ctx.lineTo(x, y + h * 0.82);
      ctx.moveTo(x - h * 0.3, y + h * 0.82);
      ctx.lineTo(x + h * 0.3, y + h * 0.82);
      ctx.stroke();
    } else if (name === 'camera') {
      rr(ctx, x - h * 0.86, y - h * 0.5, s * 0.86, s * 0.62, s * 0.1);
      ctx.stroke();
      ctx.moveTo(x - h * 0.3, y - h * 0.5);
      ctx.lineTo(x - h * 0.18, y - h * 0.76);
      ctx.lineTo(x + h * 0.18, y - h * 0.76);
      ctx.lineTo(x + h * 0.3, y - h * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.12, h * 0.26, 0, TAU);
      ctx.stroke();
    } else if (name === 'sim') {
      ctx.moveTo(x - h * 0.5, y - h * 0.86);
      ctx.lineTo(x + h * 0.28, y - h * 0.86);
      ctx.lineTo(x + h * 0.5, y - h * 0.64);
      ctx.lineTo(x + h * 0.5, y + h * 0.86);
      ctx.lineTo(x - h * 0.5, y + h * 0.86);
      ctx.closePath();
      ctx.stroke();
      rr(ctx, x - h * 0.26, y - h * 0.2, s * 0.26, s * 0.26, s * 0.04);
      ctx.stroke();
    } else if (name === 'hash') {
      for (const d of [-0.3, 0.3]) {
        ctx.moveTo(x + d * h + h * 0.12, y - h * 0.7);
        ctx.lineTo(x + d * h - h * 0.12, y + h * 0.7);
        ctx.moveTo(x - h * 0.7, y + d * h);
        ctx.lineTo(x + h * 0.7, y + d * h);
      }
      ctx.stroke();
    } else if (name === 'reset') {
      ctx.arc(x, y, h * 0.66, -Math.PI * 0.1, Math.PI * 1.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + h * 0.1, y - h * 0.86);
      ctx.lineTo(x + h * 0.66, y - h * 0.62);
      ctx.lineTo(x + h * 0.16, y - h * 0.28);
      ctx.stroke();
    } else if (name === 'thermo') {
      rr(ctx, x - h * 0.2, y - h * 0.88, s * 0.2, s * 0.66, s * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.46, h * 0.34, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.46, h * 0.14, 0, TAU);
      ctx.fill();
      ctx.moveTo(x, y + h * 0.3);
      ctx.lineTo(x, y - h * 0.3);
      ctx.stroke();
    } else if (name === 'list') {
      rr(ctx, x - h * 0.62, y - h * 0.86, s * 0.62, s * 0.86, s * 0.08);
      ctx.stroke();
      for (const dy of [-0.42, 0, 0.42]) {
        ctx.moveTo(x - h * 0.32, y + dy * h);
        ctx.lineTo(x + h * 0.32, y + dy * h);
      }
      ctx.stroke();
    } else if (name === 'drop') {
      ctx.moveTo(x, y - h * 0.88);
      ctx.bezierCurveTo(x + h * 0.2, y - h * 0.4, x + h * 0.62, y - h * 0.05, x + h * 0.62, y + h * 0.28);
      ctx.arc(x, y + h * 0.28, h * 0.62, 0, Math.PI);
      ctx.bezierCurveTo(x - h * 0.62, y - h * 0.05, x - h * 0.2, y - h * 0.4, x, y - h * 0.88);
      ctx.stroke();
    } else if (name === 'usb') {
      rr(ctx, x - h * 0.8, y - h * 0.26, s * 0.8, s * 0.26, s * 0.13);
      ctx.stroke();
      ctx.moveTo(x - h * 0.4, y);
      ctx.lineTo(x + h * 0.4, y);
      ctx.stroke();
    } else if (name === 'cloud') {
      ctx.moveTo(x - h * 0.42, y + h * 0.5);
      ctx.lineTo(x + h * 0.42, y + h * 0.5);
      ctx.arc(x + h * 0.42, y + h * 0.16, h * 0.34, Math.PI * 0.5, -Math.PI * 0.446, true);
      ctx.arc(x + h * 0.02, y - h * 0.14, h * 0.46, -Math.PI * 0.0274, -Math.PI * 0.972, true);
      ctx.arc(x - h * 0.42, y + h * 0.16, h * 0.34, -Math.PI * 0.517, -Math.PI * 1.5, true);
      ctx.closePath();
      ctx.stroke();
    } else if (name === 'laptop') {
      rr(ctx, x - h * 0.8, y - h * 0.66, s * 0.8, s * 0.52, s * 0.05);
      ctx.stroke();
      ctx.moveTo(x - h * 0.95, y + h * 0.56);
      ctx.lineTo(x + h * 0.95, y + h * 0.56);
      ctx.stroke();
    } else if (name === 'trash') {
      ctx.moveTo(x - h * 0.62, y - h * 0.5);
      ctx.lineTo(x + h * 0.62, y - h * 0.5);
      ctx.moveTo(x - h * 0.5, y - h * 0.5);
      ctx.lineTo(x - h * 0.4, y + h * 0.76);
      ctx.lineTo(x + h * 0.4, y + h * 0.76);
      ctx.lineTo(x + h * 0.5, y - h * 0.5);
      ctx.moveTo(x - h * 0.2, y - h * 0.5);
      ctx.lineTo(x - h * 0.2, y - h * 0.76);
      ctx.lineTo(x + h * 0.2, y - h * 0.76);
      ctx.lineTo(x + h * 0.2, y - h * 0.5);
      ctx.moveTo(x - h * 0.14, y - h * 0.18);
      ctx.lineTo(x - h * 0.14, y + h * 0.46);
      ctx.moveTo(x + h * 0.14, y - h * 0.18);
      ctx.lineTo(x + h * 0.14, y + h * 0.46);
      ctx.stroke();
    } else if (name === 'calendar') {
      rr(ctx, x - h * 0.72, y - h * 0.6, s * 0.72, s * 0.72, s * 0.08);
      ctx.stroke();
      ctx.moveTo(x - h * 0.72, y - h * 0.2);
      ctx.lineTo(x + h * 0.72, y - h * 0.2);
      ctx.moveTo(x - h * 0.36, y - h * 0.86);
      ctx.lineTo(x - h * 0.36, y - h * 0.5);
      ctx.moveTo(x + h * 0.36, y - h * 0.86);
      ctx.lineTo(x + h * 0.36, y - h * 0.5);
      ctx.stroke();
    } else if (name === 'wrench') {
      ctx.moveTo(x + h * 0.62, y - h * 0.8);
      ctx.lineTo(x + h * 0.3, y - h * 0.48);
      ctx.lineTo(x + h * 0.48, y - h * 0.3);
      ctx.lineTo(x + h * 0.8, y - h * 0.62);
      ctx.bezierCurveTo(x + h * 0.86, y - h * 0.2, x + h * 0.5, y + h * 0.06, x + h * 0.2, y - h * 0.06);
      ctx.lineTo(x - h * 0.6, y + h * 0.74);
      ctx.lineTo(x - h * 0.78, y + h * 0.56);
      ctx.lineTo(x + h * 0.02, y - h * 0.24);
      ctx.bezierCurveTo(x - h * 0.1, y - h * 0.54, x + h * 0.16, y - h * 0.9, x + h * 0.62, y - h * 0.8);
      ctx.closePath();
      ctx.stroke();
    } else if (name === 'speed') {
      ctx.arc(x, y + h * 0.2, h * 0.8, Math.PI, TAU);
      ctx.stroke();
      ctx.moveTo(x, y + h * 0.2);
      ctx.lineTo(x + h * 0.46, y - h * 0.26);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.2, lw * 0.8, 0, TAU);
      ctx.fill();
    } else if (name === 'photo') {
      rr(ctx, x - h * 0.84, y - h * 0.62, s * 0.84, s * 0.62, s * 0.07);
      ctx.stroke();
      ctx.moveTo(x - h * 0.7, y + h * 0.46);
      ctx.lineTo(x - h * 0.2, y - h * 0.1);
      ctx.lineTo(x + h * 0.1, y + h * 0.2);
      ctx.lineTo(x + h * 0.32, y + h * 0.02);
      ctx.lineTo(x + h * 0.7, y + h * 0.46);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + h * 0.38, y - h * 0.26, lw * 0.75, 0, TAU);
      ctx.fill();
    } else if (name === 'video') {
      rr(ctx, x - h * 0.86, y - h * 0.5, s * 0.62, s * 0.5, s * 0.08);
      ctx.stroke();
      ctx.moveTo(x + h * 0.36, y - h * 0.14);
      ctx.lineTo(x + h * 0.86, y - h * 0.42);
      ctx.lineTo(x + h * 0.86, y + h * 0.42);
      ctx.lineTo(x + h * 0.36, y + h * 0.14);
      ctx.closePath();
      ctx.stroke();
    } else if (name === 'disk') {
      rr(ctx, x - h * 0.74, y - h * 0.82, s * 0.74, s * 0.82, s * 0.1);
      ctx.stroke();
      rr(ctx, x - h * 0.36, y - h * 0.82, s * 0.36, s * 0.3, s * 0.04);
      ctx.stroke();
      rr(ctx, x - h * 0.5, y + h * 0.1, s * 0.5, s * 0.34, s * 0.06);
      ctx.stroke();
    } else if (name === 'rocket') {
      ctx.moveTo(x, y - h * 0.9);
      ctx.bezierCurveTo(x + h * 0.5, y - h * 0.4, x + h * 0.42, y + h * 0.2, x + h * 0.26, y + h * 0.42);
      ctx.lineTo(x - h * 0.26, y + h * 0.42);
      ctx.bezierCurveTo(x - h * 0.42, y + h * 0.2, x - h * 0.5, y - h * 0.4, x, y - h * 0.9);
      ctx.stroke();
      ctx.moveTo(x - h * 0.3, y + h * 0.2);
      ctx.lineTo(x - h * 0.62, y + h * 0.7);
      ctx.lineTo(x - h * 0.24, y + h * 0.46);
      ctx.moveTo(x + h * 0.3, y + h * 0.2);
      ctx.lineTo(x + h * 0.62, y + h * 0.7);
      ctx.lineTo(x + h * 0.24, y + h * 0.46);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.3, lw * 0.75, 0, TAU);
      ctx.fill();
    } else if (name === 'bug') {
      ctx.ellipse(x, y + h * 0.14, h * 0.38, h * 0.5, 0, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.5, h * 0.2, 0, TAU);
      ctx.stroke();
      ctx.moveTo(x, y - h * 0.3);
      ctx.lineTo(x, y + h * 0.62);
      for (const d of [-0.2, 0.16, 0.5]) {
        ctx.moveTo(x - h * 0.36, y + d * h - h * 0.06);
        ctx.lineTo(x - h * 0.78, y + d * h - h * 0.2);
        ctx.moveTo(x + h * 0.36, y + d * h - h * 0.06);
        ctx.lineTo(x + h * 0.78, y + d * h - h * 0.2);
      }
      ctx.stroke();
    } else if (name === 'ads') {
      ctx.moveTo(x - h * 0.8, y - h * 0.2);
      ctx.lineTo(x - h * 0.3, y - h * 0.2);
      ctx.lineTo(x + h * 0.5, y - h * 0.66);
      ctx.lineTo(x + h * 0.5, y + h * 0.66);
      ctx.lineTo(x - h * 0.3, y + h * 0.2);
      ctx.lineTo(x - h * 0.8, y + h * 0.2);
      ctx.closePath();
      ctx.stroke();
      ctx.moveTo(x - h * 0.5, y + h * 0.2);
      ctx.lineTo(x - h * 0.36, y + h * 0.7);
      ctx.lineTo(x - h * 0.1, y + h * 0.7);
      ctx.lineTo(x - h * 0.2, y + h * 0.2);
      ctx.stroke();
    } else if (name === 'layers') {
      for (const dy of [-0.5, 0, 0.5]) {
        ctx.moveTo(x, y + dy * h - h * 0.3);
        ctx.lineTo(x + h * 0.86, y + dy * h);
        ctx.lineTo(x, y + dy * h + h * 0.3);
        ctx.lineTo(x - h * 0.86, y + dy * h);
        ctx.closePath();
      }
      ctx.stroke();
    } else if (name === 'plane') {
      ctx.moveTo(x, y + h * 0.84);
      ctx.lineTo(x, y - h * 0.76);
      ctx.moveTo(x, y - h * 0.2);
      ctx.lineTo(x - h * 0.84, y + h * 0.28);
      ctx.lineTo(x - h * 0.84, y + h * 0.5);
      ctx.lineTo(x, y + h * 0.14);
      ctx.lineTo(x + h * 0.84, y + h * 0.5);
      ctx.lineTo(x + h * 0.84, y + h * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.moveTo(x - h * 0.34, y + h * 0.8);
      ctx.lineTo(x, y + h * 0.6);
      ctx.lineTo(x + h * 0.34, y + h * 0.8);
      ctx.stroke();
    } else if (name === 'gear') {
      const step = TAU / 8;
      for (let k = 0; k < 8; k++) {
        const a = k * step;
        for (const [r, da] of [[0.6, -0.24], [0.84, -0.13], [0.84, 0.13], [0.6, 0.24]]) {
          const px = x + Math.cos(a + da * step) * r * h;
          const py = y + Math.sin(a + da * step) * r * h;
          if (k === 0 && r === 0.6 && da < 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, h * 0.24, 0, TAU);
      ctx.stroke();
    } else if (name === 'phoneoff') {
      rr(ctx, x - h * 0.44, y - h * 0.86, s * 0.44, s * 0.86, s * 0.08);
      ctx.stroke();
      ctx.moveTo(x - h * 0.74, y - h * 0.74);
      ctx.lineTo(x + h * 0.74, y + h * 0.74);
      ctx.stroke();
    } else if (name === 'mask') {
      ctx.ellipse(x - h * 0.14, y, h * 0.5, h * 0.72, 0, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([h * 0.14, h * 0.14]);
      ctx.ellipse(x + h * 0.22, y, h * 0.5, h * 0.72, 0, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (name === 'bank') {
      ctx.moveTo(x - h * 0.84, y - h * 0.32);
      ctx.lineTo(x, y - h * 0.84);
      ctx.lineTo(x + h * 0.84, y - h * 0.32);
      ctx.lineTo(x - h * 0.84, y - h * 0.32);
      for (const dx of [-0.52, 0, 0.52]) {
        ctx.moveTo(x + dx * h, y - h * 0.12);
        ctx.lineTo(x + dx * h, y + h * 0.52);
      }
      ctx.moveTo(x - h * 0.84, y + h * 0.76);
      ctx.lineTo(x + h * 0.84, y + h * 0.76);
      ctx.stroke();
    } else if (name === 'card') {
      rr(ctx, x - h * 0.8, y - h * 0.52, s * 0.8, s * 0.52, s * 0.07);
      ctx.stroke();
      ctx.moveTo(x - h * 0.8, y - h * 0.16);
      ctx.lineTo(x + h * 0.8, y - h * 0.16);
      ctx.moveTo(x - h * 0.52, y + h * 0.24);
      ctx.lineTo(x - h * 0.16, y + h * 0.24);
      ctx.stroke();
    } else if (name === 'car') {
      ctx.moveTo(x - h * 0.84, y + h * 0.24);
      ctx.lineTo(x - h * 0.84, y - h * 0.08);
      ctx.lineTo(x - h * 0.48, y - h * 0.16);
      ctx.lineTo(x - h * 0.24, y - h * 0.6);
      ctx.lineTo(x + h * 0.32, y - h * 0.6);
      ctx.lineTo(x + h * 0.6, y - h * 0.16);
      ctx.lineTo(x + h * 0.84, y - h * 0.08);
      ctx.lineTo(x + h * 0.84, y + h * 0.24);
      ctx.lineTo(x - h * 0.84, y + h * 0.24);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - h * 0.44, y + h * 0.28, h * 0.17, 0, TAU);
      ctx.arc(x + h * 0.44, y + h * 0.28, h * 0.17, 0, TAU);
      ctx.fill();
    } else if (name === 'user') {
      ctx.arc(x, y - h * 0.32, h * 0.34, 0, TAU);
      ctx.stroke();
      ctx.arc(x, y + h * 0.84, h * 0.64, Math.PI * 1.18, Math.PI * 1.82);
      ctx.stroke();
    } else if (name === 'key') {
      ctx.arc(x - h * 0.44, y, h * 0.34, 0, TAU);
      ctx.stroke();
      ctx.moveTo(x - h * 0.1, y);
      ctx.lineTo(x + h * 0.84, y);
      ctx.moveTo(x + h * 0.48, y);
      ctx.lineTo(x + h * 0.48, y + h * 0.34);
      ctx.moveTo(x + h * 0.8, y);
      ctx.lineTo(x + h * 0.8, y + h * 0.28);
      ctx.stroke();
    } else if (name === 'download') {
      ctx.moveTo(x, y - h * 0.8);
      ctx.lineTo(x, y + h * 0.28);
      ctx.moveTo(x - h * 0.36, y - h * 0.08);
      ctx.lineTo(x, y + h * 0.32);
      ctx.lineTo(x + h * 0.36, y - h * 0.08);
      ctx.moveTo(x - h * 0.72, y + h * 0.4);
      ctx.lineTo(x - h * 0.72, y + h * 0.8);
      ctx.lineTo(x + h * 0.72, y + h * 0.8);
      ctx.lineTo(x + h * 0.72, y + h * 0.4);
      ctx.stroke();
    } else if (name === 'loop') {
      // two arrows chasing each other round a circle: a detour that leads back to the route
      const lr = h * 0.62;
      for (const s of [0, 1]) {
        const a1 = s * Math.PI + Math.PI - 0.5;
        ctx.beginPath();
        ctx.arc(x, y, lr, a1 - Math.PI + 1.0, a1);
        ctx.stroke();
        const cx = Math.cos(a1);
        const cy = Math.sin(a1);
        const px = x + cx * lr;
        const py = y + cy * lr;
        ctx.beginPath();
        ctx.moveTo(px + cx * h * 0.3 + cy * h * 0.36, py + cy * h * 0.3 - cx * h * 0.36);
        ctx.lineTo(px, py);
        ctx.lineTo(px - cx * h * 0.3 + cy * h * 0.36, py - cy * h * 0.3 - cx * h * 0.36);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /** Round badge: disc with a pictogram. */
  function badge(name, x, y, r, k, color, o = {}) {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= clamp(k * 2.6);
    ctx.beginPath();
    ctx.arc(3, 5, r, 0, TAU);
    ctx.fillStyle = C.soft;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = o.fill || C.panel;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = color;
    ctx.stroke();
    ico(name, 0, 0, r * 1.12, color, r * 0.11, o.k ?? 1);
    ctx.restore();
  }

  /** Stacked cards: rows = [[index, title, sub?], ...]. */
  function list(rows, x, y, k, o = {}) {
    if (k <= 0) return;
    const rh = o.rh || 112;
    const size = o.size || 46;
    const w = o.w || 620;
    rows.forEach(([idx, title, sub], j) => {
      const kk = clamp(k * (rows.length + 1.4) - j * 1.0);
      if (kk <= 0) return;
      const yy = y + j * rh;
      card(x, yy, w, rh - 18, kk, { fill: o.fill || C.panel, accent: o.color });
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2.4);
      serif(String(idx), x + 58, yy + (rh - 18) / 2 + 16, 58, o.color || C.orange, { align: 'center', weight: 600 });
      const ts = fit(title, w - 130, size, 800);
      disp(title, x + 110, yy + (sub ? 50 : 62), ts, C.paper, { weight: 800 });
      if (sub) sans(sub, x + 110, yy + 80, 23, C.dim, { weight: 600 });
      ctx.restore();
    });
  }

  /** The six ways in a row: disc i lights up at times[i]. o: y, r, gap, size (label), k (overall alpha). */
  function six(t, times, o = {}) {
    const NAMES = ['TUTUP', 'TANYA', 'TRANSFER', 'SANDI', 'UNGGAH', 'LAPOR'];
    const COLS = ['#9be564', '#ffc857', '#5ad1c8', '#ff8a5c', '#c3a6ff', '#f5e6c8'];
    const y = o.y ?? 486;
    const r = o.r ?? 34;
    const gap = o.gap ?? 156;
    NAMES.forEach((lab, i) => {
      const k = rise(t, times[i] - 0.1, 0.4) * (o.k ?? 1);
      if (k <= 0) return;
      const x = cx + (i - 2.5) * gap;
      step(i + 1, x, y, r, k, COLS[i]);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      mono(lab, x, y + r + 32, o.size ?? 17, C.paper, { align: 'center', ls: 1.5 });
      ctx.restore();
    });
  }

  // ------------------------------------------------------------------ 3D layer
  const r3d = new Raster(W, H, 2);
  /** World point -> canvas pixel (camera of the last draw3d). */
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
  const v3 = new THREE.Vector3();
  /** World position of a point given in the local frame of obj. */
  function at(obj, x, y, z) {
    obj.updateWorldMatrix(true, false);
    v3.set(x, y, z);
    obj.localToWorld(v3);
    return [v3.x, v3.y, v3.z];
  }

  /**
   * Set the camera, rasterise the scene and draw it. o: floorY, shadow, blur, reflectBlur, alpha,
   * ao, aoRadius, fog, spots, vol, sprites, sm. The camera may carry dof from the rig.
   */
  function draw3d(root, camera, o = {}) {
    r3d.setCamera(camera.pos, camera.target, camera.fov ?? 28);
    r3d.render(root, {
      floorY: o.floorY ?? 0,
      shadow: o.shadow ?? 0.6,
      blur: o.blur ?? 4,
      reflectBlur: o.reflectBlur ?? 2,
      ao: o.ao ?? 0.85,
      aoRadius: o.aoRadius ?? 0.6,
      dof: camera.dof || null,
      fog: o.fog || null,
      spots: o.spots || null,
      vol: o.vol || null,
      sprites: o.sprites || null,
      sm: o.sm || null,
    });
    r3d.blit(ctx, { alpha: o.alpha ?? 1 });
  }

  /** Camera rig from keys (degrees): rig(keys, { flow }) with keys = [[t, { look, yaw, pitch, dist, fov, focus, blur, ease }], ...]. */
  const rig = (keys, opt) => createRig(keys.map(([t, k]) => ({ t, ...k })), opt);
  /** One depth-tested sprite (soft disc): p world point, r radius, col linear rgb, a alpha, add = additive. */
  const sprite = (p, r, col, a, add = false) => ({ p, r, col, a, add });
  /** Turn an object (whose front is +z) towards a point, keeping it upright. */
  function face(obj, target, o = {}) {
    const dx = target[0] - obj.position.x;
    const dz = target[2] - obj.position.z;
    const dy = target[1] - obj.position.y;
    const d = Math.hypot(dx, dz) || 1;
    obj.rotation.order = 'YXZ';
    obj.rotation.y = Math.atan2(dx, dz) + (o.yaw || 0);
    obj.rotation.x = -Math.atan2(dy, d) * (o.pitchK ?? 1) + (o.pitch || 0);
    obj.rotation.z = o.roll || 0;
  }

  const _bx = new THREE.Vector3();
  const _by = new THREE.Vector3();
  const _bz = new THREE.Vector3();
  const _bm = new THREE.Matrix4();
  const _be = new THREE.Euler();
  const _bq = new THREE.Quaternion();
  /**
   * Lay an object (whose front is +z) flat to the image plane of a camera, whatever the camera pitch,
   * then turn it by yaw / pitch degrees (yaw > 0 shows its right flank, pitch < 0 tips the top back).
   */
  function faceCam(obj, cam, o = {}) {
    const d = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]];
    const l = Math.hypot(d[0], d[1], d[2]) || 1;
    const fx = d[0] / l;
    const fy = d[1] / l;
    const fz = d[2] / l;
    let rx = -fz;
    let rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl;
    rz /= rl;
    _bm.makeBasis(_bx.set(rx, 0, rz), _by.set(-rz * fy, rz * fx - rx * fz, rx * fy), _bz.set(-fx, -fy, -fz));
    obj.quaternion.setFromRotationMatrix(_bm);
    if (o.yaw || o.pitch) {
      _be.set(((o.pitch || 0) * Math.PI) / 180, ((o.yaw || 0) * Math.PI) / 180, 0, 'YXZ');
      obj.quaternion.multiply(_bq.setFromEuler(_be));
    }
    return obj;
  }
  /** World point at (right, up, forward) from the camera, in the camera frame: a foreground prop that holds its place on screen. */
  function rel(cam, r, u, f) {
    const d = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]];
    const l = Math.hypot(d[0], d[1], d[2]) || 1;
    const fx = d[0] / l;
    const fy = d[1] / l;
    const fz = d[2] / l;
    let rx = -fz;
    let rz = fx;
    const rl = Math.hypot(rx, rz) || 1;
    rx /= rl;
    rz /= rl;
    const ux = -rz * fy;
    const uy = rz * fx - rx * fz;
    const uz = rx * fy;
    return [cam.pos[0] + rx * r + ux * u + fx * f, cam.pos[1] + uy * u + fy * f, cam.pos[2] + rz * r + uz * u + fz * f];
  }
  /** Focus the depth of field of a rig sample on a world point. */
  function focusOn(cam, p) {
    const d = [cam.target[0] - cam.pos[0], cam.target[1] - cam.pos[1], cam.target[2] - cam.pos[2]];
    const l = Math.hypot(d[0], d[1], d[2]) || 1;
    const f = Math.max(0.1, ((p[0] - cam.pos[0]) * d[0] + (p[1] - cam.pos[1]) * d[1] + (p[2] - cam.pos[2]) * d[2]) / l);
    cam.dof = { focus: f, strength: cam.dof ? cam.dof.strength : 0, max: cam.dof ? cam.dof.max : 18 };
    return cam;
  }

  return {
    ctx, W, H, G, ev, vo, hud, assets, C, S, CH, s0, s1, w0, w1, wt, cx, CY, TOP, BOT, prog, fade, win, E, clamp, lerp, rr, rgba, glow, burst, pop, TAU, SANS, MONO, DISPLAY, SERIF, icon, mixHex,
    kf, rise, span, impact, shot, fontOf, measure, fit, disp, sans, mono, serif, head, bigNum,
    tag, plate, pill, card, ban, ok, stamp, leader, step, arrow, pulse, bars, toggle, meter, ico, badge, list, six,
    textWidth: G.textWidth, drawText, hash: G.hash, count: G.count, spring: G.spring,
    r3d, THREE, P, at, mkCanvas, texOf, mat, lin, tex, normalMap, draw3d, rig, createRig, bezier, MOVE, orbitPos, sprite, floorQuad, face, faceCam, rel, focusOn,
  };
}
