// Shared kit for "Baterai HP Kembung? Jangan Ditusuk!".
// Identity: a light teardown bench (software-rasterised three.js) and safety-signage graphics:
// paper cards with hard black shadows, hazard stripes, warning triangles and prohibition rings.
// The 3D layer is lit like a daylight workbench; the floor is a green cutting mat on a pale bench.
import { Raster, THREE, tex, mat, lin, floorQuad } from '../../web/engine/pro3d.js';
import { INK, PAPER, HAZ, HEADER_H, FOOTER_Y, stripes } from './look.js';

export function createKit({ ctx, W, H, vo, G, ev, hud, assets }) {
  const { SANS, MONO, DISPLAY, TAU, clamp, lerp, prog, fade, win, E, pop, rr, rgba, mixHex, glow, burst, drawText, icon } = G;
  const C = { ink: INK, paper: PAPER, haz: HAZ, red: '#d92b1e', green: '#0f8a4b', blue: '#1766c9', orange: '#e8590c', violet: '#6b3fd4', amber: '#d98200', dim: '#5b606b', white: '#ffffff', hot: '#ff5a1f' };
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
      const e = E.outExpo(kk);
      const by = y + j * lh;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, by - size * 0.96, W, size * 1.26);
      ctx.clip();
      disp(str, align === 'center' ? W / 2 : x, by + (1 - e) * size * 1.12, size, color || C.ink, { align, weight: o.weight });
      ctx.restore();
    });
  }

  /** Big figure with an optional small unit after it. Returns the width of the figure. */
  function bigNum(value, x, y, size, color, o = {}) {
    const str = typeof value === 'number' ? value.toFixed(o.decimals ?? 0) : String(value);
    ctx.save();
    ctx.font = fontOf(800, size, DISPLAY);
    ctx.letterSpacing = -size * 0.03 + 'px';
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = o.align || 'left';
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    const w = ctx.measureText(str).width;
    if (o.unit) {
      ctx.font = fontOf(700, size * (o.unitK ?? 0.36), DISPLAY);
      ctx.letterSpacing = '0px';
      ctx.fillStyle = o.unitColor || color;
      const ux = o.align === 'right' ? x - w - size * 0.07 : o.align === 'center' ? x + w / 2 + size * 0.07 : x + w + size * 0.07;
      ctx.textAlign = 'left';
      ctx.fillText(o.unit, ux, y);
    }
    ctx.restore();
    return w;
  }

  // ------------------------------------------------------------------ signage components
  /** Black plate with tracked mono caps (industrial label). Returns its width. */
  function tag(str, x, y, k = 1, o = {}) {
    if (k <= 0) return 0;
    const size = o.size || 24;
    const tw = measure(str, 700, size, MONO, 2);
    const w = tw + size * 1.7;
    const h = size * 1.9;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.beginPath();
    ctx.rect(x0 - 4, y - h / 2 - 4, (w + 8) * e, h + 8);
    ctx.clip();
    rr(ctx, x0, y - h / 2, w, h, 5);
    ctx.fillStyle = o.fill || C.ink;
    ctx.fill();
    mono(str, x0 + size * 0.85, y + 1, size, o.color || C.haz, { baseline: 'middle', ls: 2 });
    ctx.restore();
    return w;
  }

  /** Hazard-yellow plate with black display text. Returns its width. */
  function plate(str, x, y, k = 1, o = {}) {
    if (k <= 0) return 0;
    const size = o.size || 40;
    const tw = measure(str, 800, size, DISPLAY, -size * 0.02);
    const w = tw + size * 1.1;
    const h = size * 1.5;
    const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    const sc = 0.9 + 0.1 * E.outBack(clamp(k));
    ctx.translate(x0 + w / 2, y);
    ctx.scale(sc, sc);
    ctx.translate(-(x0 + w / 2), -y);
    ctx.fillStyle = C.ink;
    rr(ctx, x0 + 5, y - h / 2 + 6, w, h, 8);
    ctx.fill();
    rr(ctx, x0, y - h / 2, w, h, 8);
    ctx.fillStyle = o.fill || C.haz;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    disp(str, x0 + size * 0.55, y + size * 0.34, size, o.color || C.ink, { weight: 800 });
    ctx.restore();
    return w;
  }

  /**
   * Paper card with an ink border and a hard offset shadow. o.fill, o.r, o.shadow (offset px),
   * o.rot (radians), o.alpha. k = 0..1 reveal (slides up and pops).
   */
  function card(x, y, w, h, k = 1, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    const off = o.shadow ?? 9;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4) * (o.alpha ?? 1);
    ctx.translate(0, (1 - e) * 26);
    if (o.rot) {
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(o.rot);
      ctx.translate(-(x + w / 2), -(y + h / 2));
    }
    rr(ctx, x + off, y + off, w, h, o.r ?? 16);
    ctx.fillStyle = o.shadowColor || C.ink;
    ctx.fill();
    rr(ctx, x, y, w, h, o.r ?? 16);
    ctx.fillStyle = o.fill || C.paper;
    ctx.fill();
    ctx.lineWidth = o.lw ?? 4;
    ctx.strokeStyle = o.stroke || C.ink;
    ctx.stroke();
    ctx.restore();
  }

  /** Warning triangle with a pictogram. kind: 'bang' | 'flame' | 'gas'. */
  function warn(kind, x, y, s, k = 1, o = {}) {
    if (k <= 0) return;
    const sc = (0.5 + 0.5 * E.outBack(clamp(k))) * (o.scale ?? 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 2.6);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -0.6 * s);
    ctx.lineTo(0.66 * s, 0.52 * s);
    ctx.lineTo(-0.66 * s, 0.52 * s);
    ctx.closePath();
    ctx.fillStyle = o.fill || C.haz;
    ctx.fill();
    ctx.lineWidth = 0.11 * s;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    ico(kind, 0, 0.1 * s, 0.52 * s, C.ink, 0.085 * s);
    ctx.restore();
  }

  /** Prohibition sign: red ring with a diagonal bar. */
  function ban(x, y, r, k = 1, o = {}) {
    if (k <= 0) return;
    const sc = (0.4 + 0.6 * E.outBack(clamp(k))) * (o.scale ?? 1);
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

  /** Green disc with a white check. */
  function ok(x, y, r, k = 1, o = {}) {
    if (k <= 0) return;
    const sc = (0.4 + 0.6 * E.outBack(clamp(k))) * (o.scale ?? 1);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 2.6);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = o.color || C.green;
    ctx.fill();
    ctx.lineWidth = r * 0.1;
    ctx.strokeStyle = C.white;
    ctx.stroke();
    icon(ctx, 'check', 0, 0, r * 1.2, C.white, r * 0.2);
    ctx.restore();
    ctx.restore();
  }

  /** Rubber stamp: a double-bordered plate that slams in. */
  function stamp(str, x, y, size, color, k, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    const sc = lerp(1.7, 1, e);
    const tw = measure(str, 800, size, DISPLAY, -size * 0.02);
    const w = tw + size * 1.3;
    const h = size * 1.7;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.rot ?? -0.12);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 3);
    rr(ctx, -w / 2, -h / 2, w, h, 10);
    ctx.fillStyle = o.fill || 'rgba(236,232,223,0.94)';
    ctx.fill();
    ctx.lineWidth = Math.max(4, size * 0.09);
    ctx.strokeStyle = color;
    ctx.stroke();
    rr(ctx, -w / 2 + size * 0.2, -h / 2 + size * 0.2, w - size * 0.4, h - size * 0.4, 5);
    ctx.lineWidth = Math.max(1.5, size * 0.03);
    ctx.stroke();
    disp(str, 0, size * 0.35, size, color, { align: 'center', weight: 800 });
    ctx.restore();
  }

  /**
   * Callout: a square anchor on the part, a leader and a black label plate.
   * (ax, ay) anchor; (lx, ly) centre of the plate's lower edge. o.sub adds a mono line.
   */
  function leader(text, ax, ay, lx, ly, color, k, o = {}) {
    if (k <= 0) return;
    const size = o.size || 30;
    const tw = measure(text, 700, size, DISPLAY, -0.4);
    const subSize = o.subSize || size * 0.68;
    const sw = o.sub ? measure(o.sub, 700, subSize, MONO, 2) : 0;
    const w = Math.max(tw, sw) + 36;
    const h = size * 1.5 + (o.sub ? subSize * 1.5 : 0);
    const x0 = clamp(lx - w / 2, 40, W - 40 - w);
    const ex = clamp(ax, x0 + 16, x0 + w - 16);
    const k1 = E.outCubic(clamp(k * 2));
    const k2 = E.outExpo(clamp(k * 2 - 0.5));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 3);
    ctx.strokeStyle = C.ink;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.fillRect(ax - 7, ay - 7, 14, 14);
    ctx.strokeRect(ax - 7, ay - 7, 14, 14);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(lerp(ax, ex, k1), lerp(ay, ly, k1));
    ctx.stroke();
    if (k2 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k2 * 1.5);
      ctx.translate(0, (1 - k2) * 10);
      rr(ctx, x0 + 5, ly - h + 6, w, h, 7);
      ctx.fillStyle = C.ink;
      ctx.fill();
      rr(ctx, x0, ly - h, w, h, 7);
      ctx.fillStyle = o.fill || C.ink;
      ctx.fill();
      ctx.fillStyle = color;
      ctx.fillRect(x0, ly - h, 8, h);
      disp(text, x0 + 22, ly - h + size * 1.08, size, C.white, { weight: 700 });
      if (o.sub) mono(o.sub, x0 + 22, ly - h + size * 1.5 + subSize * 0.75, subSize, color, { ls: 2 });
      ctx.restore();
    }
    ctx.restore();
  }

  /** Numbered step disc. */
  function step(n, x, y, r, k, color) {
    if (k <= 0) return;
    const sc = 0.4 + 0.6 * E.outBack(clamp(k));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 2.6);
    ctx.beginPath();
    ctx.arc(4, 5, r, 0, TAU);
    ctx.fillStyle = C.ink;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    disp(String(n), 0, r * 0.36, r * 1.12, C.white, { align: 'center', weight: 800 });
    ctx.restore();
  }

  /** Arrow with an animated draw-in. */
  function arrow(x1, y1, x2, y2, color, k, lw = 6, head = 22) {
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
    } else if (name === 'flame') {
      ctx.moveTo(x, y - h * 0.92);
      ctx.bezierCurveTo(x + h * 0.8, y - h * 0.2, x + h * 0.72, y + h * 0.88, x, y + h * 0.88);
      ctx.bezierCurveTo(x - h * 0.72, y + h * 0.88, x - h * 0.68, y + h * 0.1, x - h * 0.26, y - h * 0.2);
      ctx.bezierCurveTo(x - h * 0.2, y + h * 0.1, x - h * 0.05, y + h * 0.2, x + h * 0.05, y + h * 0.15);
      ctx.bezierCurveTo(x + h * 0.2, y - h * 0.2, x + h * 0.1, y - h * 0.6, x, y - h * 0.92);
      ctx.fill();
    } else if (name === 'gas') {
      for (const [dx, dy, r] of [
        [-0.34, 0.3, 0.34],
        [0.36, -0.06, 0.26],
        [-0.06, -0.52, 0.18],
        [0.44, 0.56, 0.14],
      ]) {
        ctx.moveTo(x + dx * h + r * h, y + dy * h);
        ctx.arc(x + dx * h, y + dy * h, r * h, 0, TAU);
      }
      ctx.fill();
    } else if (name === 'battery') {
      rr(ctx, x - h * 0.8, y - h * 0.44, s * 0.72, s * 0.44, s * 0.08);
      ctx.stroke();
      ctx.fillRect(x + h * 0.62, y - h * 0.17, s * 0.09, s * 0.17);
      const fw = (s * 0.72 - lw * 2.2) * clamp(k);
      if (fw > 1) ctx.fillRect(x - h * 0.8 + lw * 1.1, y - h * 0.44 + lw * 1.1, fw, s * 0.44 - lw * 2.2);
    } else if (name === 'thermo') {
      rr(ctx, x - h * 0.16, y - h * 0.9, s * 0.16, s * 0.62, s * 0.08);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.5, h * 0.32, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.5);
      ctx.lineTo(x, y + h * 0.5 - h * 1.1 * clamp(k));
      ctx.lineWidth = lw * 0.8;
      ctx.stroke();
    } else if (name === 'smell') {
      for (const dx of [-0.42, 0, 0.42]) {
        ctx.moveTo(x + dx * h, y + h * 0.8);
        ctx.bezierCurveTo(x + dx * h - h * 0.3, y + h * 0.3, x + dx * h + h * 0.3, y - h * 0.1, x + dx * h, y - h * 0.8);
      }
      ctx.stroke();
    } else if (name === 'sun') {
      ctx.arc(x, y, h * 0.34, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.moveTo(x + Math.cos(a) * h * 0.56, y + Math.sin(a) * h * 0.56);
        ctx.lineTo(x + Math.cos(a) * h * 0.86, y + Math.sin(a) * h * 0.86);
      }
      ctx.stroke();
    } else if (name === 'child') {
      ctx.arc(x, y - h * 0.52, h * 0.24, 0, TAU);
      ctx.fill();
      ctx.moveTo(x, y - h * 0.2);
      ctx.lineTo(x, y + h * 0.42);
      ctx.moveTo(x - h * 0.44, y + h * 0.06);
      ctx.lineTo(x + h * 0.44, y + h * 0.06);
      ctx.moveTo(x, y + h * 0.42);
      ctx.lineTo(x - h * 0.34, y + h * 0.88);
      ctx.moveTo(x, y + h * 0.42);
      ctx.lineTo(x + h * 0.34, y + h * 0.88);
      ctx.stroke();
    } else if (name === 'paw') {
      for (const [dx, dy, r] of [
        [-0.52, -0.2, 0.19],
        [-0.18, -0.52, 0.2],
        [0.2, -0.52, 0.2],
        [0.54, -0.2, 0.19],
      ]) {
        ctx.moveTo(x + dx * h + r * h, y + dy * h);
        ctx.arc(x + dx * h, y + dy * h, r * h, 0, TAU);
      }
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(x, y + h * 0.36, h * 0.46, h * 0.36, 0, 0, TAU);
      ctx.fill();
    } else if (name === 'plane') {
      ctx.moveTo(x - h * 0.9, y + h * 0.06);
      ctx.lineTo(x - h * 0.62, y - h * 0.12);
      ctx.lineTo(x - h * 0.1, y - h * 0.12);
      ctx.lineTo(x - h * 0.5, y - h * 0.82);
      ctx.lineTo(x - h * 0.22, y - h * 0.82);
      ctx.lineTo(x + h * 0.36, y - h * 0.12);
      ctx.lineTo(x + h * 0.78, y - h * 0.1);
      ctx.bezierCurveTo(x + h * 0.98, y - h * 0.06, x + h * 0.98, y + h * 0.1, x + h * 0.78, y + h * 0.12);
      ctx.lineTo(x + h * 0.2, y + h * 0.16);
      ctx.lineTo(x - h * 0.1, y + h * 0.74);
      ctx.lineTo(x - h * 0.36, y + h * 0.74);
      ctx.lineTo(x - h * 0.16, y + h * 0.16);
      ctx.lineTo(x - h * 0.62, y + h * 0.14);
      ctx.closePath();
      ctx.fill();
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
    } else if (name === 'recycle') {
      for (let i = 0; i < 3; i++) {
        const a0 = (i / 3) * TAU - Math.PI / 2;
        const a1 = a0 + TAU / 3 - 0.5;
        ctx.moveTo(x + Math.cos(a0) * h * 0.66, y + Math.sin(a0) * h * 0.66);
        ctx.lineTo(x + Math.cos(a1) * h * 0.66, y + Math.sin(a1) * h * 0.66);
        const ex = x + Math.cos(a1) * h * 0.66;
        const ey = y + Math.sin(a1) * h * 0.66;
        ctx.moveTo(ex + Math.cos(a1 + 2.2) * h * 0.3, ey + Math.sin(a1 + 2.2) * h * 0.3);
        ctx.lineTo(ex, ey);
        ctx.lineTo(ex + Math.cos(a1 - 0.9) * h * 0.3, ey + Math.sin(a1 - 0.9) * h * 0.3);
      }
      ctx.stroke();
    } else if (name === 'trash') {
      ctx.moveTo(x - h * 0.6, y - h * 0.5);
      ctx.lineTo(x - h * 0.48, y + h * 0.84);
      ctx.lineTo(x + h * 0.48, y + h * 0.84);
      ctx.lineTo(x + h * 0.6, y - h * 0.5);
      ctx.moveTo(x - h * 0.8, y - h * 0.5);
      ctx.lineTo(x + h * 0.8, y - h * 0.5);
      ctx.moveTo(x - h * 0.26, y - h * 0.5);
      ctx.lineTo(x - h * 0.2, y - h * 0.8);
      ctx.lineTo(x + h * 0.2, y - h * 0.8);
      ctx.lineTo(x + h * 0.26, y - h * 0.5);
      ctx.stroke();
    } else if (name === 'snow') {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI;
        const c = Math.cos(a) * h * 0.86;
        const sn = Math.sin(a) * h * 0.86;
        ctx.moveTo(x - c, y - sn);
        ctx.lineTo(x + c, y + sn);
        for (const sg of [-1, 1])
          for (const e of [-1, 1]) {
            const bx = x + sg * c * 0.62;
            const by = y + sg * sn * 0.62;
            const a2 = a + e * 0.7;
            ctx.moveTo(bx, by);
            ctx.lineTo(bx + Math.cos(a2) * h * 0.24 * sg, by + Math.sin(a2) * h * 0.24 * sg);
          }
      }
      ctx.stroke();
    } else if (name === 'press') {
      for (const dx of [-0.4, 0.4]) {
        ctx.moveTo(x + dx * h, y - h * 0.86);
        ctx.lineTo(x + dx * h, y + h * 0.3);
        ctx.moveTo(x + dx * h - h * 0.24, y + h * 0.04);
        ctx.lineTo(x + dx * h, y + h * 0.3);
        ctx.lineTo(x + dx * h + h * 0.24, y + h * 0.04);
      }
      ctx.moveTo(x - h * 0.84, y + h * 0.74);
      ctx.lineTo(x + h * 0.84, y + h * 0.74);
      ctx.stroke();
    } else if (name === 'clock') {
      ctx.arc(x, y, h * 0.82, 0, TAU);
      ctx.stroke();
      ctx.moveTo(x, y - h * 0.46);
      ctx.lineTo(x, y);
      ctx.lineTo(x + h * 0.34, y + h * 0.2);
      ctx.stroke();
    } else if (name === 'drop') {
      ctx.moveTo(x, y - h * 0.86);
      ctx.bezierCurveTo(x + h * 0.76, y - h * 0.05, x + h * 0.64, y + h * 0.82, x, y + h * 0.82);
      ctx.bezierCurveTo(x - h * 0.64, y + h * 0.82, x - h * 0.76, y - h * 0.05, x, y - h * 0.86);
      ctx.fill();
    } else if (name === 'hiss') {
      for (const r of [0.3, 0.58, 0.86]) {
        ctx.moveTo(x + h * r * 0.72, y - h * r * 0.72);
        ctx.arc(x - h * 0.5, y + h * 0.5, h * r * 1.1, -Math.PI / 4, 0);
      }
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - h * 0.5, y + h * 0.5, lw * 0.8, 0, TAU);
      ctx.fill();
    } else if (name === 'needle') {
      ctx.moveTo(x - h * 0.78, y + h * 0.78);
      ctx.lineTo(x + h * 0.5, y - h * 0.5);
      ctx.moveTo(x + h * 0.84, y - h * 0.84);
      ctx.lineTo(x + h * 0.34, y - h * 0.66);
      ctx.lineTo(x + h * 0.66, y - h * 0.34);
      ctx.closePath();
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
    } else if (name === 'lock') {
      rr(ctx, x - h * 0.56, y - h * 0.1, s * 0.56, s * 0.46, s * 0.08);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.1, h * 0.34, Math.PI, 0);
      ctx.stroke();
    } else if (name === 'power') {
      ctx.arc(x, y, h * 0.66, -Math.PI * 0.3, Math.PI * 1.3);
      ctx.moveTo(x, y - h * 0.86);
      ctx.lineTo(x, y - h * 0.1);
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
    }
    ctx.restore();
  }

  /** Round badge: disc with a pictogram. */
  function badge(name, x, y, r, k, color, o = {}) {
    if (k <= 0) return;
    const sc = 0.4 + 0.6 * E.outBack(clamp(k));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 2.6);
    ctx.beginPath();
    ctx.arc(4, 5, r, 0, TAU);
    ctx.fillStyle = C.ink;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = o.fill || C.paper;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    ico(name, 0, 0, r * 1.12, color, r * 0.11, o.k ?? 1);
    ctx.restore();
  }

  /** Arc gauge with a needle. frac 0..1; o.label, o.sub, o.marks = [[frac, text], ...]. */
  function gauge(x, y, r, frac, color, k, o = {}) {
    if (k <= 0) return;
    const a0 = Math.PI * 0.8;
    const a1 = Math.PI * 2.2;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.translate(x, y);
    const sc = 0.86 + 0.14 * e;
    ctx.scale(sc, sc);
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.16;
    ctx.strokeStyle = 'rgba(16,18,22,0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a1);
    ctx.stroke();
    // danger zone: the last part of the scale
    ctx.strokeStyle = C.red;
    ctx.beginPath();
    ctx.arc(0, 0, r, lerp(a0, a1, o.danger ?? 0.72), a1);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, lerp(a0, a1, clamp(frac)));
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.ink;
    for (let i = 0; i <= 10; i++) {
      const a = lerp(a0, a1, i / 10);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82);
      ctx.lineTo(Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9);
      ctx.stroke();
    }
    const an = lerp(a0, a1, clamp(frac));
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-Math.cos(an) * r * 0.12, -Math.sin(an) * r * 0.12);
    ctx.lineTo(Math.cos(an) * r * 0.7, Math.sin(an) * r * 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.09, 0, TAU);
    ctx.fillStyle = C.ink;
    ctx.fill();
    if (o.label) disp(o.label, 0, r * 0.62, r * 0.4, C.ink, { align: 'center', weight: 800 });
    if (o.sub) mono(o.sub, 0, r * 0.84, r * 0.15, color, { align: 'center', ls: 3 });
    ctx.restore();
  }

  /** Thermometer: bulb at the bottom, fill up to frac. */
  function thermo(x, y, h, frac, color, k, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    const w = h * 0.13;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.translate(0, (1 - e) * 24);
    rr(ctx, x - w / 2 + 5, y - h + 6, w, h * 0.86, w / 2);
    ctx.fillStyle = C.ink;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 5, y + 7, w * 1.05, 0, TAU);
    ctx.fill();
    rr(ctx, x - w / 2, y - h, w, h * 0.86, w / 2);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, w * 1.05, 0, TAU);
    ctx.fillStyle = C.paper;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, w * 0.7, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    const fh = h * 0.78 * clamp(frac);
    ctx.fillStyle = color;
    ctx.fillRect(x - w * 0.2, y - fh, w * 0.4, fh);
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.ink;
    for (let i = 1; i < 6; i++) {
      const ty = y - (h * 0.78 * i) / 6;
      ctx.beginPath();
      ctx.moveTo(x + w / 2 + 6, ty);
      ctx.lineTo(x + w / 2 + (i % 2 ? 14 : 22), ty);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Spirit level: a tube with a bubble that moves with tilt (-1..1). */
  function level(x, y, w, tilt, k, o = {}) {
    if (k <= 0) return;
    const e = E.outExpo(clamp(k));
    const h = o.h || w * 0.2;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.translate(0, (1 - e) * 18);
    rr(ctx, x + 6, y - h / 2 + 7, w, h, h / 2);
    ctx.fillStyle = C.ink;
    ctx.fill();
    rr(ctx, x, y - h / 2, w, h, h / 2);
    ctx.fillStyle = o.fill || '#c8f24a';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = C.ink;
    ctx.stroke();
    const bx = x + w / 2 + clamp(tilt, -1, 1) * (w / 2 - h * 0.9);
    rr(ctx, bx - h * 0.62, y - h * 0.3, h * 1.24, h * 0.6, h * 0.3);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = C.ink;
    ctx.beginPath();
    ctx.moveTo(x + w / 2 - h * 0.75, y - h / 2);
    ctx.lineTo(x + w / 2 - h * 0.75, y + h / 2);
    ctx.moveTo(x + w / 2 + h * 0.75, y - h / 2);
    ctx.lineTo(x + w / 2 + h * 0.75, y + h / 2);
    ctx.stroke();
    ctx.restore();
  }

  /** Stacked paper strips: rows = [[index, title, sub?], ...]. */
  function list(rows, x, y, k, o = {}) {
    if (k <= 0) return;
    const rh = o.rh || 112;
    const size = o.size || 46;
    const w = o.w || 620;
    rows.forEach(([idx, title, sub], j) => {
      const kk = clamp(k * (rows.length + 1.4) - j * 1.0);
      if (kk <= 0) return;
      const e = E.outExpo(kk);
      const yy = y + j * rh + (1 - e) * 24;
      card(x, yy, w, rh - 18, kk, { fill: o.fill || C.paper });
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2.4);
      ctx.fillStyle = o.color || C.ink;
      ctx.fillRect(x + 18, yy + 18, 72, rh - 54);
      mono(idx, x + 54, yy + (rh - 18) / 2 + 1, 30, o.indexColor || C.haz, { align: 'center', baseline: 'middle', ls: 1 });
      const ts = fit(title, w - 130, size, 800);
      disp(title, x + 110, yy + (sub ? 50 : 62), ts, C.ink, { weight: 800 });
      if (sub) sans(sub, x + 110, yy + 80, 23, C.dim, { weight: 600 });
      ctx.restore();
    });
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
  const v3 = new THREE.Vector3();
  /** World position of a point given in the local frame of obj. */
  function at(obj, x, y, z) {
    obj.updateWorldMatrix(true, false);
    v3.set(x, y, z);
    obj.localToWorld(v3);
    return [v3.x, v3.y, v3.z];
  }

  // daylight workbench: a soft warm key from the upper left, cool fill, light surroundings
  r3d.lights({ key: { dir: [-0.42, 0.8, 0.46], col: [1.28, 1.24, 1.16] }, fill: { dir: [0.8, 0.3, 0.45], col: [0.4, 0.44, 0.5] }, rim: { dir: [0.2, 0.45, -0.86], col: [0.7, 0.76, 0.9] }, sky: [0.6, 0.6, 0.58], gnd: [0.33, 0.33, 0.32] });
  // reflections: a narrow top strip, warm and cool side strips, a back rim and a dim front fill, so a
  // flat screen lying on the bench shows one clean glare band instead of a grey sheet
  r3d.softboxes = [
    { n: [0, -1, 0], c: [0, 6.5, 1.4], a: [1, 0, 0], b: [0, 0, 1], ha: 2.6, hb: 0.62, col: [2.3, 2.3, 2.36] },
    { n: [1, 0, 0], c: [-8, 2.6, 2.5], a: [0, 1, 0], b: [0, 0, 1], ha: 3.6, hb: 1.0, col: [2.0, 1.8, 1.5] },
    { n: [-1, 0, 0], c: [8, 2.6, 1.5], a: [0, 1, 0], b: [0, 0, 1], ha: 3.6, hb: 1.0, col: [1.2, 1.45, 1.9] },
    { n: [0, 0, 1], c: [0, 3.2, -9], a: [1, 0, 0], b: [0, 1, 0], ha: 5.5, hb: 2.6, col: [0.9, 0.98, 1.2] },
    { n: [0, 0, -1], c: [0, 2.5, 15], a: [1, 0, 0], b: [0, 1, 0], ha: 7, hb: 5, col: [0.3, 0.32, 0.38] },
  ];
  const floorMesh = new THREE.Mesh(floorQuad(40), mat({ floor: {}, double: true }));

  // The light rig travels with the camera, so every side of an object is lit like a product shot.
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

  /** Bench top with a green cutting mat; the tile spans 8 world units (uvScale 5 on the 40-unit quad). */
  function buildFloor() {
    const N = 3072;
    const U = N / 8;
    const c = mkCanvas(N, N);
    const g = c.getContext('2d');
    g.fillStyle = '#c3c0b7';
    g.fillRect(0, 0, N, N);
    let s = 4242;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    // fine specks, like a used workbench
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '40,36,30'},${0.03 + rnd() * 0.06})`;
      g.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 3, 2 + rnd() * 3);
    }
    const mw = 4.6 * U;
    const mh = 3.3 * U;
    const mx = (N - mw) / 2;
    const my = (N - mh) / 2;
    const mr = 0.14 * U;
    // thickness: a soft dark edge under the mat
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.5)';
    g.shadowBlur = 16;
    g.shadowOffsetX = 4;
    g.shadowOffsetY = 9;
    rr(g, mx, my, mw, mh, mr);
    g.fillStyle = '#2b6654';
    g.fill();
    g.restore();
    g.save();
    rr(g, mx, my, mw, mh, mr);
    g.clip();
    const bg = g.createLinearGradient(mx, my, mx + mw, my + mh);
    bg.addColorStop(0, '#2f6e5b');
    bg.addColorStop(1, '#285f4e');
    g.fillStyle = bg;
    g.fillRect(mx, my, mw, mh);
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.015 + rnd() * 0.04})`;
      g.fillRect(mx + rnd() * mw, my + rnd() * mh, 2.2, 2.2);
    }
    const step = 0.2 * U;
    const nx = Math.round(mw / step);
    const ny = Math.round(mh / step);
    g.strokeStyle = 'rgba(255,255,255,0.2)';
    g.lineWidth = 2.6;
    g.beginPath();
    for (let i = 1; i < nx; i++) {
      g.moveTo(mx + i * step, my);
      g.lineTo(mx + i * step, my + mh);
    }
    for (let j = 1; j < ny; j++) {
      g.moveTo(mx, my + j * step);
      g.lineTo(mx + mw, my + j * step);
    }
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.lineWidth = 4.5;
    g.beginPath();
    for (let i = 5; i < nx; i += 5) {
      g.moveTo(mx + i * step, my);
      g.lineTo(mx + i * step, my + mh);
    }
    for (let j = 5; j < ny; j += 5) {
      g.moveTo(mx, my + j * step);
      g.lineTo(mx + mw, my + j * step);
    }
    g.stroke();
    // ruler ticks and numbers along the near edge
    g.fillStyle = 'rgba(255,255,255,0.72)';
    g.font = '700 30px JBMono';
    g.textBaseline = 'alphabetic';
    g.textAlign = 'center';
    for (let i = 0; i <= nx * 5; i++) {
      const x = mx + (i * step) / 5;
      const big = i % 5 === 0;
      g.fillRect(x - (big ? 2 : 1), my + mh - (big ? 34 : 18), big ? 4 : 2, big ? 34 : 18);
      if (i % 10 === 0 && i > 0 && i < nx * 5) g.fillText(String(i / 5), x, my + mh - 44);
    }
    g.strokeStyle = 'rgba(255,255,255,0.6)';
    g.lineWidth = 5;
    rr(g, mx + 22, my + 22, mw - 44, mh - 44, mr - 12);
    g.stroke();
    g.restore();
    return c;
  }
  // mip chain for the floor: 1/4 and 1/16 of the tile (the renderer blends the two nearest levels)
  const FLOOR_N = 3072;
  const floorCanvas = buildFloor();
  const FLOOR_MIPS = [1, 4, 16].map((d) => {
    const c = mkCanvas(FLOOR_N / d, FLOOR_N / d);
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(floorCanvas, 0, 0, c.width, c.height);
    return tex(c);
  });
  const FLOOR_TEXELS = FLOOR_N / 8;

  /** Set the camera, rasterise the scene and draw the bench, shadows and objects. */
  function draw3d(root, camera, o = {}) {
    r3d.setCamera(camera.pos, camera.target, camera.fov ?? 28);
    if (o.rig !== false) lightRig(Math.atan2(camera.pos[0] - camera.target[0], camera.pos[2] - camera.target[2]));
    const F = floorMesh.material.floor;
    if (o.floor === false) {
      floorMesh.visible = false;
    } else {
      Object.assign(F, { cx: 0, cz: 0, r0: 13, r1: 21, color: [1, 1, 1], alpha: 1, reflect: 0.05, shadow: 0.6, uvScale: 5, tex: FLOOR_MIPS[0], mips: FLOOR_MIPS, texels: FLOOR_TEXELS }, o.floor || {});
      floorMesh.visible = true;
      if (floorMesh.parent !== root) root.add(floorMesh);
    }
    r3d.render(root, { floorY: o.floorY ?? 0, shadow: o.shadow ?? 0.6, blur: o.blur ?? 5, reflectBlur: o.reflectBlur ?? 2 });
    r3d.blit(ctx, { alpha: o.alpha ?? 1 });
  }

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

  return {
    ctx, W, H, G, ev, vo, hud, assets, C, S, CH, s0, s1, w0, w1, wt, cx, CY, TOP, BOT, prog, fade, win, E, clamp, lerp, rr, rgba, glow, burst, pop, TAU, SANS, MONO, DISPLAY, icon, mixHex,
    kf, rise, span, impact, shot, fontOf, measure, fit, disp, sans, mono, head, bigNum,
    stripes, tag, plate, card, warn, ban, ok, stamp, leader, step, arrow, pulse, ico, badge, gauge, thermo, level, list,
    textWidth: G.textWidth, drawText, hash: G.hash, count: G.count, spring: G.spring,
    r3d, THREE, P, at, mkCanvas, texOf, mat, lin, tex, draw3d, orbit, cam,
  };
}
