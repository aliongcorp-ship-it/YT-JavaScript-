// Shared scene kit for "Kenapa HP Cepat Panas? Ini yang Terjadi di Dalamnya".
// 2D helpers are vector-drawn; the 3D layer is a software-rasterised three.js scene with textured,
// lit materials, a reflective floor and a false-colour thermal view (see web/engine/pro3d.js).
import { Raster, THREE, tex, mat, lin, floorQuad, thermalCss } from '../../web/engine/pro3d.js';

// Heat ramp for flows and gauges: pale yellow -> yellow -> orange -> red.
const HEAT = [
  [0, [255, 243, 176]],
  [0.25, [255, 214, 10]],
  [0.5, [255, 159, 10]],
  [0.75, [255, 93, 58]],
  [1, [255, 45, 85]],
];
export function heatCss(k, a = 1) {
  const x = Math.min(1, Math.max(0, k));
  let i = 0;
  while (i < HEAT.length - 2 && x > HEAT[i + 1][0]) i++;
  const u = (x - HEAT[i][0]) / (HEAT[i + 1][0] - HEAT[i][0]);
  const A = HEAT[i][1];
  const B = HEAT[i + 1][1];
  return `rgba(${Math.round(A[0] + (B[0] - A[0]) * u)},${Math.round(A[1] + (B[1] - A[1]) * u)},${Math.round(A[2] + (B[2] - A[2]) * u)},${a})`;
}

export function createKit({ ctx, W, H, vo, G, ev, hud, assets }) {
  const { SANS, MONO, TAU, clamp, lerp, prog, fade, win, E, pop, rr, rgba, glow, glassC, glowStroke, shine, burst, drawText, icon, pill } = G;
  const C = {
    ink: '#eef1fb',
    dim: '#98a1bd',
    faint: 'rgba(255,255,255,0.34)',
    red: '#ff5d73',
    orange: '#ff9f0a',
    yellow: '#ffd60a',
    green: '#3ddc97',
    cyan: '#64d2ff',
    blue: '#4da3ff',
    violet: '#b08cff',
    dark: '#0a0d1a',
    panel: '#11162b',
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

  /** Register key ticks for a typed string; returns the visible character count at t. */
  function type(str, t0, cps = 20, gain = 0.6) {
    const n = str.length;
    for (let i = 0; i < n; i += 2) ev('tick', t0 + i / cps, { gain });
    return (t) => Math.max(0, Math.min(n, Math.floor((t - t0) * cps)));
  }

  /** Camera shake from an impact. */
  function impact(t, t0, amp = 16) {
    const d = t - t0;
    if (d < 0 || d > 0.6) return [0, 0];
    const e = Math.exp(-d / 0.09) * amp;
    return [Math.sin(d * 95) * e, Math.cos(d * 78) * e * 0.8];
  }

  /** Draw a block between a and b with enter/exit motion, a slow push-in and optional impacts. o.plain = alpha only. */
  function stage(t, a, b, fn, o = {}) {
    const din = o.din ?? 0.32;
    const dout = o.dout ?? 0.22;
    if (o.endT != null) b = o.endT;
    if (t < a - din || t > b + dout) return;
    const kin = prog(t, a - din, a + 0.05);
    const kout = o.hold ? 0 : prog(t, b, b + dout);
    const alpha = Math.min(kin, 1 - kout);
    if (alpha <= 0.001) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (o.plain) {
      fn(t, kin, kout);
      ctx.restore();
      return;
    }
    let [dx, dy] = [0, 0];
    for (const [t0, amp] of o.impacts || []) {
      const [ix, iy] = impact(t, t0, amp);
      dx += ix;
      dy += iy;
    }
    const push = lerp(0.985, 1.028, E.outQuad(prog(t, a - din, b + dout)));
    const sc = lerp(0.955, 1, E.outCubic(kin)) * (1 - 0.025 * E.inCubic(kout)) * push;
    ctx.translate(cx + dx, CY + dy + (1 - E.outCubic(kin)) * 44);
    ctx.scale(sc, sc);
    ctx.translate(-cx, -CY);
    fn(t, kin, kout);
    ctx.restore();
  }

  const mono = (str, x, y, size, color, o = {}) => drawText(ctx, str, x, y, { size, family: MONO, font: `700 ${size}px ${MONO}`, color, ...o });
  const sans = (str, x, y, size, color, o = {}) => drawText(ctx, str, x, y, { size, font: `700 ${size}px ${SANS}`, color, ...o });

  /** Largest font size (<= fs) at which str fits maxW. */
  function fit(str, maxW, fs, weight = 800, family = SANS) {
    ctx.save();
    ctx.font = `${weight} ${fs}px ${family}`;
    const w = G.textWidth(ctx, str, fs);
    ctx.restore();
    return w <= maxW ? fs : Math.floor((fs * maxW) / w);
  }

  /** Rubber-stamp style badge that slams in at t0. */
  function stamp(text, x, y, t, t0, color, o = {}) {
    const k = prog(t, t0, t0 + 0.24);
    if (k <= 0) return;
    const fs = o.fs || 150;
    const padX = o.padX ?? 64;
    ctx.save();
    ctx.font = `900 ${fs}px ${SANS}`;
    const tw = ctx.measureText(text).width;
    const w = tw + padX * 2;
    const h = fs * 1.5;
    const d = t - t0;
    const sc = lerp(2.7, 1, E.outExpo(k)) * (1 + 0.035 * Math.sin(d * 10) * Math.exp(-d * 3.2));
    ctx.translate(x, y);
    ctx.rotate(o.rot ?? -0.07);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 5);
    rr(ctx, -w / 2, -h / 2, w, h, 28);
    ctx.fillStyle = rgba(o.fill || '#0a0e1c', 0.88);
    ctx.fill();
    ctx.shadowColor = rgba(color, 0.95);
    ctx.shadowBlur = 44;
    ctx.lineWidth = 13;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 3.5;
    rr(ctx, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 14);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(text, 0, fs * 0.05);
    ctx.restore();
    burst(ctx, x, y, d, color, { n: 22, r: o.burstR ?? 300, life: 0.7 });
  }

  /** Pill with a leader line to a target point. Returns the pill width. */
  function callout(text, x, y, tx, ty, color, k, o = {}) {
    if (k <= 0) return 0;
    const kk = E.outCubic(clamp(k));
    const h = o.h || 58;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.5);
    const w = pill(ctx, x, y, text, color, { h, fs: o.fs || 28 });
    const from = o.from || 'bottom';
    const sx = from === 'right' ? x + w : from === 'left' ? x : x + w / 2;
    const sy = from === 'top' ? y : from === 'bottom' ? y + h : y + h / 2;
    const ex = lerp(sx, tx, kk);
    const ey = lerp(sy, ty, kk);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ex, ey, 8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#0b0d14';
    ctx.beginPath();
    ctx.arc(ex, ey, 3, 0, TAU);
    ctx.fill();
    ctx.restore();
    return w;
  }

  /** Expanding ring pulse. */
  function ring(x, y, t, t0, color, o = {}) {
    const d = t - t0;
    const life = o.life ?? 0.6;
    if (d < 0 || d > life) return;
    const k = d / life;
    ctx.save();
    ctx.globalAlpha *= (1 - k) * (o.a ?? 0.8);
    ctx.strokeStyle = color;
    ctx.lineWidth = (o.lw ?? 8) * (1 - k) + 1;
    ctx.beginPath();
    ctx.arc(x, y, lerp(o.r0 ?? 20, o.r1 ?? 220, E.outCubic(k)), 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  /** Animated check / cross in a filled disc. */
  function verdict(kind, x, y, r, t, t0, color) {
    const k = pop(t, t0, 0.36);
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.shadowColor = rgba(color, 0.8);
    ctx.shadowBlur = 30;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    icon(ctx, kind, 0, 0, r * 1.15, '#0b0d14', r * 0.2);
    ctx.restore();
    ring(x, y, t, t0, color, { r0: r, r1: r * 2.4 });
  }

  /** Arrow with an animated draw-in. */
  function arrow(x1, y1, x2, y2, color, k, lw = 6, head = 22) {
    if (k <= 0) return;
    G.arrow(ctx, x1, y1, x2, y2, color, lw, head, E.outCubic(clamp(k)));
  }

  /** Card panel with a soft border. */
  function card(x, y, w, h, o = {}) {
    glassC(ctx, x, y, w, h, { r: o.r ?? 34, glow: o.glow, glowA: o.glowA ?? 0.25, top: o.top ?? 'rgba(30,38,70,0.9)', bottom: o.bottom ?? 'rgba(14,18,38,0.94)' });
  }

  /** Width of a pill() background for the given text. */
  const pillW = (str, fs = 31) => {
    ctx.save();
    ctx.font = `800 ${fs}px ${SANS}`;
    ctx.letterSpacing = '1.5px';
    const w = G.textWidth(ctx, str, fs) + 60;
    ctx.restore();
    return w;
  };

  /** Pill centred on (cx, cy) that pops in with scale k. Returns its width. */
  function bigPill(str, cx, cy, color, k, o = {}) {
    const fs = o.fs || 44;
    const h = o.h || 84;
    ctx.save();
    ctx.font = `800 ${fs}px ${SANS}`;
    ctx.letterSpacing = '1.5px';
    const w = G.textWidth(ctx, str, fs) + 60;
    if (k <= 0) {
      ctx.restore();
      return w;
    }
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    pill(ctx, -w / 2, -h / 2, str, color, { h, fs });
    ctx.restore();
    return w;
  }

  /** Round badge with one character, scaled by k. */
  function qBadge(x, y, r, k, color, ch) {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.shadowColor = rgba(color, 0.8);
    ctx.shadowBlur = 30;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    sans(ch, 0, 4, r * 1.25, '#0b0d14', { align: 'center', baseline: 'middle', font: `900 ${r * 1.25}px ${SANS}` });
    ctx.restore();
  }

  /** Name tag centred on (x, y): title with an optional coloured subtitle. */
  function tag(title, sub, x, y, color, k, o = {}) {
    if (k <= 0) return 0;
    const fs = fit(title, (o.maxW || 230) - 36, o.fs || 28);
    const sfs = o.subFs || 22;
    ctx.save();
    ctx.font = `800 ${fs}px ${SANS}`;
    const tw = ctx.measureText(title).width;
    ctx.font = `800 ${sfs}px ${SANS}`;
    const sw = sub ? ctx.measureText(sub).width : 0;
    const w = Math.max(tw, sw) + 36;
    const h = sub ? 78 : 50;
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.globalAlpha *= clamp(k * 2);
    rr(ctx, -w / 2, -h / 2, w, h, 16);
    ctx.fillStyle = o.fill || 'rgba(10,14,30,0.94)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = rgba(color, 0.9);
    ctx.stroke();
    drawText(ctx, title, 0, sub ? -12 : 1, { size: fs, align: 'center', baseline: 'middle', color: '#ffffff' });
    if (sub) drawText(ctx, sub, 0, 20, { font: `800 ${sfs}px ${SANS}`, align: 'center', baseline: 'middle', color });
    ctx.restore();
    return w;
  }

  /** Horizontal meter with a rounded track. */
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

  /**
   * Heat flow along a path of world points: a glowing ribbon that draws in with k and carries
   * marching dashes towards the tip.
   */
  function flow(pts, t, o = {}) {
    const k = clamp(o.k ?? 1);
    if (k <= 0.001) return;
    const q = pts.map((p) => P(p[0], p[1], p[2]));
    if (q.some((p) => !p.vis)) return;
    const seg = [];
    let total = 0;
    for (let i = 1; i < q.length; i++) {
      const l = Math.hypot(q[i].x - q[i - 1].x, q[i].y - q[i - 1].y);
      seg.push(l);
      total += l;
    }
    if (total < 1) return;
    const upto = total * k;
    const N = Math.max(3, Math.ceil(total / 12));
    const path = [];
    let acc = 0;
    let i = 0;
    for (let j = 0; j <= N; j++) {
      const d = (j / N) * upto;
      while (i < seg.length - 1 && acc + seg[i] < d) {
        acc += seg[i];
        i++;
      }
      const u = seg[i] ? clamp((d - acc) / seg[i]) : 0;
      path.push([lerp(q[i].x, q[i + 1].x, u), lerp(q[i].y, q[i + 1].y, u)]);
    }
    const lw = o.lw ?? 9;
    const a = o.alpha ?? 1;
    const c0 = o.c0 ?? 0.15;
    const c1 = o.c1 ?? 0.9;
    const trace = () => {
      ctx.beginPath();
      ctx.moveTo(path[0][0], path[0][1]);
      for (let j = 1; j < path.length; j++) ctx.lineTo(path[j][0], path[j][1]);
    };
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (o.glow !== false) {
      ctx.shadowColor = heatCss(0.7, 0.9);
      ctx.shadowBlur = 22;
    }
    for (let j = 1; j < path.length; j++) {
      const u = j / (path.length - 1);
      ctx.strokeStyle = heatCss(lerp(c0, c1, u), o.fill ?? 0.9);
      ctx.lineWidth = lw * lerp(0.75, 1, u);
      ctx.beginPath();
      ctx.moveTo(path[j - 1][0], path[j - 1][1]);
      ctx.lineTo(path[j][0], path[j][1]);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.setLineDash([lw * 1.6, lw * 2.6]);
    ctx.lineDashOffset = -t * (o.speed ?? 110);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = lw * 0.36;
    trace();
    ctx.stroke();
    ctx.setLineDash([]);
    if (o.head !== false && path.length > 2) {
      const tip = path[path.length - 1];
      const prev = path[Math.max(0, path.length - 3)];
      const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
      const hs = lw * (o.headK ?? 2.3);
      ctx.fillStyle = heatCss(c1);
      ctx.beginPath();
      ctx.moveTo(tip[0] + Math.cos(ang) * hs, tip[1] + Math.sin(ang) * hs);
      ctx.lineTo(tip[0] + Math.cos(ang + 2.5) * hs * 0.8, tip[1] + Math.sin(ang + 2.5) * hs * 0.8);
      ctx.lineTo(tip[0] + Math.cos(ang - 2.5) * hs * 0.8, tip[1] + Math.sin(ang - 2.5) * hs * 0.8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  /** Rising wavy lines: heat leaving a surface into the air (convection). */
  function waves(x, y, t, o = {}) {
    const a = o.alpha ?? 1;
    if (a <= 0.01) return;
    const n = o.n ?? 3;
    const gap = o.gap ?? 34;
    const h = o.h ?? 120;
    const amp = o.amp ?? 9;
    const color = o.color || C.orange;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.shadowColor = rgba(color, 0.8);
    ctx.shadowBlur = 14;
    for (let i = 0; i < n; i++) {
      const px = x + (i - (n - 1) / 2) * gap;
      const ph = t * (o.speed ?? 2.2) + i * 1.3;
      for (let s = 0; s < 2; s++) {
        const u = (ph * 0.5 + s * 0.5) % 1;
        const y0 = y - u * h;
        const al = Math.sin(Math.PI * u) * a;
        ctx.strokeStyle = rgba(color, al);
        ctx.lineWidth = (o.lw ?? 6) * (0.6 + 0.4 * Math.sin(Math.PI * u));
        ctx.beginPath();
        for (let j = 0; j <= 12; j++) {
          const v = j / 12;
          const yy = y0 - v * h * 0.42;
          const xx = px + Math.sin(v * 5 + ph * 2 + i) * amp;
          if (j === 0) ctx.moveTo(xx, yy);
          else ctx.lineTo(xx, yy);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /** Darken everything except soft circular holes (spotlight on a component). */
  function focus(holes, a) {
    if (a <= 0.01) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    for (const h of holes) {
      ctx.moveTo(h.x + h.r, h.y);
      ctx.arc(h.x, h.y, h.r, 0, TAU);
    }
    ctx.fillStyle = `rgba(4,6,14,${a})`;
    ctx.fill('evenodd');
    for (const h of holes) {
      const g = ctx.createRadialGradient(h.x, h.y, h.r * 0.5, h.x, h.y, h.r);
      g.addColorStop(0, 'rgba(4,6,14,0)');
      g.addColorStop(1, `rgba(4,6,14,${a})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Colour bar of the thermal palette with cold / hot labels. */
  function legend(x, y, h, k, o = {}) {
    if (k <= 0) return;
    const w = o.w ?? 26;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2);
    const n = 40;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = thermalCss(1 - i / (n - 1));
      ctx.fillRect(x, y + (i * h) / n, w, h / n + 1);
    }
    rr(ctx, x, y, w, h, 8);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.stroke();
    const lx = o.left ? x - 14 : x + w + 14;
    const al = o.left ? 'right' : 'left';
    sans(o.hot || 'PANAS', lx, y + 18, 22, '#ffffff', { baseline: 'middle', align: al });
    sans(o.cold || 'DINGIN', lx, y + h - 18, 22, '#ffffff', { baseline: 'middle', alpha: 0.75, align: al });
    if (o.mark != null) {
      const my = y + h * (1 - clamp(o.mark));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      const mx = o.left ? 1 : -1;
      ctx.moveTo(x + (o.left ? w + 4 : -4), my);
      ctx.lineTo(x + (o.left ? w + 20 : -20), my - 10);
      ctx.lineTo(x + (o.left ? w + 20 : -20), my + 10);
      void mx;
      ctx.closePath();
      ctx.fill();
    }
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
    if (name === 'chip') {
      rr(ctx, x - h * 0.5, y - h * 0.5, s * 0.5, s * 0.5, s * 0.08);
      ctx.stroke();
      for (const d of [-0.26, 0, 0.26])
        for (const [ax, ay] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          ctx.moveTo(x + ax * h * 0.5 + (ax ? 0 : d * s), y + ay * h * 0.5 + (ay ? 0 : d * s));
          ctx.lineTo(x + ax * h * 0.82 + (ax ? 0 : d * s), y + ay * h * 0.82 + (ay ? 0 : d * s));
        }
      ctx.stroke();
      ctx.fillRect(x - h * 0.16, y - h * 0.16, s * 0.16, s * 0.16);
    } else if (name === 'battery') {
      rr(ctx, x - h * 0.78, y - h * 0.42, s * 0.7, s * 0.42, s * 0.08);
      ctx.stroke();
      ctx.fillRect(x + h * 0.6, y - h * 0.16, s * 0.09, s * 0.16);
      const fw = (s * 0.7 - lw * 2.2) * clamp(k);
      if (fw > 1) ctx.fillRect(x - h * 0.78 + lw * 1.1, y - h * 0.42 + lw * 1.1, fw, s * 0.42 - lw * 2.2);
    } else if (name === 'screen') {
      rr(ctx, x - h * 0.46, y - h * 0.8, s * 0.46, s * 0.8, s * 0.08);
      ctx.stroke();
      ctx.arc(x, y - h * 0.08, h * 0.14, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.moveTo(x + Math.cos(a) * h * 0.26, y - h * 0.08 + Math.sin(a) * h * 0.26);
        ctx.lineTo(x + Math.cos(a) * h * 0.36, y - h * 0.08 + Math.sin(a) * h * 0.36);
      }
      ctx.stroke();
    } else if (name === 'antenna') {
      ctx.moveTo(x, y - h * 0.2);
      ctx.lineTo(x, y + h * 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.2, lw * 0.9, 0, TAU);
      ctx.fill();
      for (const r of [0.38, 0.66]) {
        ctx.beginPath();
        ctx.arc(x, y - h * 0.2, h * r, -0.75, 0.75);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y - h * 0.2, h * r, Math.PI - 0.75, Math.PI + 0.75);
        ctx.stroke();
      }
    } else if (name === 'fan') {
      ctx.arc(x, y, h * 0.82, 0, TAU);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * TAU + 0.4;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * h * 0.14, y + Math.sin(a) * h * 0.14);
        ctx.quadraticCurveTo(x + Math.cos(a + 0.7) * h * 0.62, y + Math.sin(a + 0.7) * h * 0.62, x + Math.cos(a + 0.25) * h * 0.6, y + Math.sin(a + 0.25) * h * 0.6);
        ctx.quadraticCurveTo(x + Math.cos(a - 0.1) * h * 0.4, y + Math.sin(a - 0.1) * h * 0.4, x + Math.cos(a) * h * 0.14, y + Math.sin(a) * h * 0.14);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y, h * 0.13, 0, TAU);
      ctx.fill();
    } else if (name === 'thermo') {
      rr(ctx, x - h * 0.17, y - h * 0.82, s * 0.17, s * 0.62, s * 0.085);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.44, h * 0.34, 0, TAU);
      ctx.fill();
      const top = y + h * 0.3 - h * 0.95 * clamp(k);
      ctx.fillRect(x - h * 0.06, top, s * 0.06, y + h * 0.3 - top);
    } else if (name === 'bolt') {
      ctx.moveTo(x + h * 0.18, y - h * 0.86);
      ctx.lineTo(x - h * 0.46, y + h * 0.1);
      ctx.lineTo(x - h * 0.02, y + h * 0.1);
      ctx.lineTo(x - h * 0.2, y + h * 0.86);
      ctx.lineTo(x + h * 0.46, y - h * 0.14);
      ctx.lineTo(x + h * 0.02, y - h * 0.14);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'plane') {
      ctx.moveTo(x + h * 0.82, y - h * 0.1);
      ctx.lineTo(x + h * 0.3, y + h * 0.02);
      ctx.lineTo(x - h * 0.1, y + h * 0.72);
      ctx.lineTo(x - h * 0.32, y + h * 0.72);
      ctx.lineTo(x - h * 0.12, y + h * 0.08);
      ctx.lineTo(x - h * 0.58, y + h * 0.12);
      ctx.lineTo(x - h * 0.76, y + h * 0.4);
      ctx.lineTo(x - h * 0.9, y + h * 0.4);
      ctx.lineTo(x - h * 0.8, y - h * 0.04);
      ctx.lineTo(x - h * 0.9, y - h * 0.48);
      ctx.lineTo(x - h * 0.76, y - h * 0.48);
      ctx.lineTo(x - h * 0.58, y - h * 0.2);
      ctx.lineTo(x - h * 0.12, y - h * 0.16);
      ctx.lineTo(x - h * 0.32, y - h * 0.8);
      ctx.lineTo(x - h * 0.1, y - h * 0.8);
      ctx.lineTo(x + h * 0.3, y - h * 0.1);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'wifi') {
      for (const r of [0.34, 0.62, 0.9]) {
        ctx.beginPath();
        ctx.arc(x, y + h * 0.5, h * r, -Math.PI * 0.78, -Math.PI * 0.22);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(x, y + h * 0.5, lw * 0.9, 0, TAU);
      ctx.fill();
    } else if (name === 'bt') {
      ctx.moveTo(x - h * 0.36, y - h * 0.36);
      ctx.lineTo(x + h * 0.36, y + h * 0.36);
      ctx.lineTo(x, y + h * 0.82);
      ctx.lineTo(x, y - h * 0.82);
      ctx.lineTo(x + h * 0.36, y - h * 0.36);
      ctx.lineTo(x - h * 0.36, y + h * 0.36);
      ctx.stroke();
    } else if (name === 'gps') {
      ctx.arc(x, y - h * 0.2, h * 0.42, Math.PI * 0.85, Math.PI * 0.15);
      ctx.lineTo(x, y + h * 0.82);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y - h * 0.2, h * 0.13, 0, TAU);
      ctx.fill();
    } else if (name === 'sun') {
      ctx.arc(x, y, h * 0.34, 0, TAU);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.moveTo(x + Math.cos(a) * h * 0.56, y + Math.sin(a) * h * 0.56);
        ctx.lineTo(x + Math.cos(a) * h * 0.84, y + Math.sin(a) * h * 0.84);
      }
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
    } else if (name === 'game') {
      rr(ctx, x - h * 0.86, y - h * 0.42, s * 0.86, s * 0.5, h * 0.24);
      ctx.stroke();
      ctx.moveTo(x - h * 0.56, y - h * 0.16);
      ctx.lineTo(x - h * 0.56, y + h * 0.16);
      ctx.moveTo(x - h * 0.72, y);
      ctx.lineTo(x - h * 0.4, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + h * 0.36, y - h * 0.1, lw * 0.75, 0, TAU);
      ctx.arc(x + h * 0.58, y + h * 0.1, lw * 0.75, 0, TAU);
      ctx.fill();
    } else if (name === 'pillow') {
      ctx.moveTo(x - h * 0.84, y - h * 0.56);
      ctx.quadraticCurveTo(x, y - h * 0.7, x + h * 0.84, y - h * 0.56);
      ctx.quadraticCurveTo(x + h * 0.7, y, x + h * 0.84, y + h * 0.56);
      ctx.quadraticCurveTo(x, y + h * 0.7, x - h * 0.84, y + h * 0.56);
      ctx.quadraticCurveTo(x - h * 0.7, y, x - h * 0.84, y - h * 0.56);
      ctx.closePath();
      ctx.stroke();
    } else if (name === 'signal') {
      for (let i = 0; i < 4; i++) {
        const bh = h * (0.3 + i * 0.22);
        const bx = x - h * 0.76 + i * h * 0.42;
        if (i < k) ctx.fillRect(bx, y + h * 0.6 - bh, h * 0.28, bh);
        else {
          ctx.globalAlpha *= 0.28;
          ctx.fillRect(bx, y + h * 0.6 - bh, h * 0.28, bh);
          ctx.globalAlpha /= 0.28;
        }
      }
    } else if (name === 'case') {
      rr(ctx, x - h * 0.5, y - h * 0.84, s * 0.5, s * 0.84, s * 0.1);
      ctx.stroke();
      rr(ctx, x - h * 0.3, y - h * 0.7, s * 0.22, s * 0.22, s * 0.05);
      ctx.stroke();
    } else if (name === 'no') {
      ctx.arc(x, y, h * 0.8, 0, TAU);
      ctx.moveTo(x - h * 0.56, y - h * 0.56);
      ctx.lineTo(x + h * 0.56, y + h * 0.56);
      ctx.stroke();
    } else if (name === 'question') {
      ctx.arc(x, y - h * 0.26, h * 0.3, Math.PI * 0.9, Math.PI * 2.5);
      ctx.quadraticCurveTo(x + h * 0.3, y + h * 0.08, x, y + h * 0.16);
      ctx.lineTo(x, y + h * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y + h * 0.62, lw * 0.75, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Pill centred on (cx, cy) with a line icon in front of the text. */
  function iconPill(str, cx, cy, color, k, o = {}) {
    if (k <= 0) return 0;
    const fs = o.fs || 36;
    const h = o.h || 78;
    ctx.save();
    ctx.font = `800 ${fs}px ${SANS}`;
    ctx.letterSpacing = '1.5px';
    const tw = G.textWidth(ctx, str, fs);
    const w = tw + 60 + fs * 1.25;
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.globalAlpha *= clamp(k * 2);
    ctx.shadowColor = rgba(color, 0.55);
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 4;
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ico(o.icon, -w / 2 + 30 + fs * 0.5, 0, fs * 1.05, '#0b0d14', fs * 0.13, o.k ?? 1);
    drawText(ctx, str, -w / 2 + 30 + fs * 1.25, 2, { font: `800 ${fs}px ${SANS}`, color: '#0b0d14', baseline: 'middle' });
    ctx.restore();
    return w;
  }

  /** Round icon badge (filled disc with a line icon), scaled by k. */
  function badge(name, x, y, r, k, color, o = {}) {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.globalAlpha *= clamp(k * 2);
    ctx.shadowColor = rgba(color, 0.7);
    ctx.shadowBlur = 26;
    ctx.fillStyle = o.fill || color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ico(name, 0, 0, r * 1.15, o.ink || '#0b0d14', r * 0.13, o.k ?? 1);
    ctx.restore();
  }

  /**
   * Scene block. a/b are sentence ids, st = [start, end] times for the stage.
   * fn3d draws inside the stage; fn2d (optional) draws in the same stage transform after the HUD.
   */
  function block(a, b, st, o, fn3d, fn2d) {
    return { a, b, ...o, draw: (t) => stage(t, st[0], st[1], fn3d, o), over: fn2d ? (t) => stage(t, st[0], st[1], fn2d, o) : null, until: o.until };
  }

  // ---------------------------------------------------------------- 3D layer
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

  /** Set the camera, rasterise the scene and draw floor, shadows, reflections and objects. */
  function draw3d(root, pos, target, o = {}) {
    r3d.setCamera(pos, target, o.fov ?? 28);
    if (o.rig !== false) lightRig(Math.atan2(pos[0] - target[0], pos[2] - target[2]));
    const F = floorMesh.material.floor;
    if (o.floor === false) {
      floorMesh.visible = false;
    } else {
      Object.assign(F, { cx: 0, cz: 0, r0: 2.2, r1: 6.5, color: lin('#2b3760'), alpha: 0.96, reflect: 0.6, shadow: 0.75, uvScale: 6, tex: null }, o.floor || {});
      floorMesh.visible = true;
      if (floorMesh.parent !== root) root.add(floorMesh);
    }
    r3d.render(root, { floorY: o.floorY ?? 0, shadow: o.shadow ?? 0.6, blur: o.blur ?? 6, reflectBlur: o.reflectBlur ?? 3 });
    r3d.blit(ctx, { alpha: o.alpha ?? 1 });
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

  return {
    ctx, W, H, G, ev, vo, hud, assets, C, S, CH, s0, s1, w0, w1, wt, cx, CY, type, pill, glassC, icon, ico, badge, drawText, prog, fade, win, E, clamp, lerp, rr, rgba, glow, burst, ring, pop,
    textWidth: G.textWidth, SANS, MONO, TAU, impact, stage, block, mono, sans, fit, stamp, callout, verdict, arrow, card, bigPill, qBadge, pillW, tag, meter, shine, glowStroke,
    kf, flow, waves, focus, legend, heatCss, thermalCss, iconPill,
    r3d, THREE, P, mkCanvas, texOf, mat, lin, tex, draw3d, orbit, cam, setFloorTex,
  };
}
