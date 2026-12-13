// Shared scene kit for "Snapdragon vs MediaTek Dimensity di HP 4 Jutaan: Pilih yang Mana?".
// 2D helpers are vector-drawn; the 3D layer is a software-rasterised three.js scene with
// textured, lit materials and a reflective floor (see web/engine/pro3d.js).
import { Raster, THREE, tex, mat, lin, floorQuad } from '../../web/engine/pro3d.js';

export const BRAND = { S: '#ff5a4f', D: '#4d9bff' };
export const BRAND_NAME = { S: 'SNAPDRAGON', D: 'DIMENSITY' };
// AnTuTu v10 averages, thousands of points.
export const SCORE = { '8350': 1400, '7s Gen 3': 800, '7400': 700, '7300': 650, '6 Gen 3': 600 };
export const SCORE_RANGE = { '8350': [1350, 1430], '7s Gen 3': [750, 835], '7400': [690, 730], '7300': [640, 660], '6 Gen 3': [590, 655] };

export function createKit({ ctx, W, H, vo, G, ev, hud, assets }) {
  const { SANS, MONO, TAU, clamp, lerp, prog, fade, win, E, pop, rr, rgba, glow, glassC, glowStroke, shine, burst, drawText, icon, pill } = G;
  const C = {
    ink: '#eef1fb',
    dim: '#98a1bd',
    faint: 'rgba(255,255,255,0.34)',
    red: '#ff5a4f',
    orange: '#ff9f0a',
    yellow: '#ffd60a',
    green: '#34d17a',
    cyan: '#64d2ff',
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

  /** Draw a block between a and b with enter/exit motion, a slow push-in and optional impacts. */
  function stage(t, a, b, fn, o = {}) {
    const din = o.din ?? 0.32;
    const dout = o.dout ?? 0.22;
    if (o.endT != null) b = o.endT;
    if (t < a - din || t > b + dout) return;
    const kin = prog(t, a - din, a + 0.05);
    const kout = o.hold ? 0 : prog(t, b, b + dout);
    const alpha = Math.min(kin, 1 - kout);
    if (alpha <= 0.001) return;
    let [dx, dy] = [0, 0];
    for (const [t0, amp] of o.impacts || []) {
      const [ix, iy] = impact(t, t0, amp);
      dx += ix;
      dy += iy;
    }
    const push = lerp(0.985, 1.028, E.outQuad(prog(t, a - din, b + dout)));
    const sc = lerp(0.955, 1, E.outCubic(kin)) * (1 - 0.025 * E.inCubic(kout)) * push;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx + dx, CY + dy + (1 - E.outCubic(kin)) * 44);
    ctx.scale(sc, sc);
    ctx.translate(-cx, -CY);
    fn(t, kin, kout);
    ctx.restore();
  }

  const mono = (str, x, y, size, color, o = {}) => drawText(ctx, str, x, y, { size, family: MONO, font: `700 ${size}px ${MONO}`, color, ...o });
  const sans = (str, x, y, size, color, o = {}) => drawText(ctx, str, x, y, { size, font: `700 ${size}px ${SANS}`, color, ...o });

  /** Largest font size (≤ fs) at which str fits maxW. */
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
    const ic = o.icon ? fs * 1.05 : 0;
    const w = tw + padX * 2 + ic;
    const h = fs * 1.5;
    const d = t - t0;
    const sc = lerp(2.7, 1, E.outExpo(k)) * (1 + 0.035 * Math.sin(d * 10) * Math.exp(-d * 3.2));
    ctx.translate(x, y);
    ctx.rotate(o.rot ?? -0.11);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 5);
    rr(ctx, -w / 2, -h / 2, w, h, 28);
    ctx.fillStyle = rgba(o.fill || '#0a0e1c', 0.86);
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
    ctx.textAlign = 'left';
    let tx = -w / 2 + padX;
    if (o.icon) {
      icon(ctx, o.icon, tx + fs * 0.38, 0, fs * 0.78, color, fs * 0.13);
      tx += ic;
    }
    ctx.fillText(text, tx, fs * 0.05);
    ctx.fillStyle = 'rgba(9,12,26,0.5)';
    for (let i = 0; i < 46; i++) {
      const px = (G.hash(i * 3.1 + 1) - 0.5) * w;
      const py = (G.hash(i * 5.7 + 2) - 0.5) * h;
      ctx.beginPath();
      ctx.arc(px, py, 1.5 + G.hash(i * 9.3) * 4.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    burst(ctx, x, y, d, color, { n: 26, r: o.burstR ?? 330, life: 0.75 });
  }

  /** Pill with a leader line to a target point. */
  function callout(text, x, y, tx, ty, color, k, o = {}) {
    if (k <= 0) return;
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
    glassC(ctx, x, y, w, h, { r: o.r ?? 34, glow: o.glow, glowA: o.glowA ?? 0.25, top: o.top ?? 'rgba(30,38,70,0.86)', bottom: o.bottom ?? 'rgba(14,18,38,0.9)' });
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

  /** Round badge with one character (a question mark over a chip), scaled by k. */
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

  /** Dark pill whose text gets struck through with a red line as ks goes 0 -> 1. */
  function strikePill(str, cx, cy, k, ks, o = {}) {
    if (k <= 0) return;
    const fs = o.fs || 34;
    const h = o.h || 72;
    ctx.save();
    ctx.font = `800 ${fs}px ${SANS}`;
    const w = ctx.measureText(str).width + 56;
    ctx.translate(cx, cy);
    ctx.scale(k, k);
    ctx.globalAlpha *= clamp(k * 2);
    rr(ctx, -w / 2, -h / 2, w, h, h / 2);
    ctx.fillStyle = 'rgba(16,20,40,0.94)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.stroke();
    drawText(ctx, str, 0, 2, { size: fs, align: 'center', baseline: 'middle', color: '#ffffff' });
    if (ks > 0) {
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-w / 2 + 20, 3);
      ctx.lineTo(-w / 2 + 20 + (w - 40) * ks, -3);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** Name tag centred on (x, y): title with an optional coloured subtitle. */
  function tag(title, sub, x, y, color, k, o = {}) {
    if (k <= 0) return;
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
    ctx.fillStyle = o.fill || 'rgba(10,14,30,0.92)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = rgba(color, 0.9);
    ctx.stroke();
    drawText(ctx, title, 0, sub ? -12 : 1, { size: fs, align: 'center', baseline: 'middle', color: '#ffffff' });
    if (sub) drawText(ctx, sub, 0, 20, { font: `800 ${sfs}px ${SANS}`, align: 'center', baseline: 'middle', color });
    ctx.restore();
  }

  /** Web photo in a rounded card with a border and optional caption. */
  function photo(img, x, y, w, h, k, o = {}) {
    if (k <= 0 || !img) return;
    const r = o.r ?? 28;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    const sc = lerp(0.9, 1, E.outCubic(clamp(k)));
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 2);
    ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 14;
    rr(ctx, 0, 0, w, h, r);
    ctx.fillStyle = '#0b0f1f';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    rr(ctx, 0, 0, w, h, r);
    ctx.clip();
    const s = Math.max(w / img.width, h / img.height) * (o.zoom ?? 1.04);
    const dw = img.width * s;
    const dh = img.height * s;
    ctx.drawImage(img, (w - dw) * (o.fx ?? 0.5), (h - dh) * (o.fy ?? 0.5), dw, dh);
    if (o.caption) {
      const g = ctx.createLinearGradient(0, h - 120, 0, h);
      g.addColorStop(0, 'rgba(6,8,18,0)');
      g.addColorStop(1, 'rgba(6,8,18,0.9)');
      ctx.fillStyle = g;
      ctx.fillRect(0, h - 120, w, 120);
      drawText(ctx, o.caption, 26, h - 28, { size: o.fs || 30, color: '#ffffff' });
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = rgba(o.color || '#ffffff', 0.85);
    rr(ctx, x + 2, y + 2, w - 4, h - 4, r - 2);
    ctx.stroke();
    ctx.restore();
  }

  /** Speech bubble: rounded card at (x, y, w, h) with a tail pointing to (tx, ty) below it. */
  function bubble(x, y, w, h, tx, ty, color, o = {}) {
    const r = o.r ?? 30;
    const bx = clamp(tx, x + r + 34, x + w - r - 34);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(bx + 28, y + h - 2);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx - 28, y + h - 2);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fillStyle = o.fill || 'rgba(20,26,52,0.95)';
    ctx.shadowColor = rgba(color, 0.55);
    ctx.shadowBlur = 30;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 4;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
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
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Scene block. a/b are sentence ids, st = [start, end] times for the stage.
   * fn3d draws inside the stage; fn2d (optional) draws in the same stage transform after the HUD,
   * so elements near the bottom stay bright above the caption scrim.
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

  /** Set the camera, rasterise the scene and draw floor, shadows, reflections and objects. */
  function draw3d(root, pos, target, o = {}) {
    r3d.setCamera(pos, target, o.fov ?? 28);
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

  return {
    ctx, W, H, G, ev, vo, hud, assets, C, S, CH, s0, s1, w0, w1, wt, cx, CY, type, pill, glassC, icon, drawText, prog, fade, win, E, clamp, lerp, rr, rgba, glow, burst, ring, pop,
    textWidth: G.textWidth, SANS, MONO, TAU, impact, stage, block, mono, sans, fit, stamp, callout, verdict, arrow, card, bigPill, qBadge, pillW, strikePill, tag, photo, bubble, meter, shine, glowStroke,
    r3d, THREE, P, mkCanvas, texOf, mat, lin, tex, draw3d, orbit, setFloorTex, BRAND, BRAND_NAME, SCORE, SCORE_RANGE,
  };
}
