// Shared scene kit for "Apa Jadinya Kalau HP Dicas Pakai Charger Laptop 100W?".
// 2D helpers are vector-drawn; the 3D layer is a software-rasterised three.js scene
// (see web/engine/r3d.js). No bitmap assets are loaded anywhere.
import { Raster, slab, THREE } from '../../web/engine/r3d.js';

export function createKit({ ctx, W, H, vo, G, ev }) {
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

  /** Lightning bolt polygon, centred on (x, y) with height s. */
  function bolt(x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 100, s / 100);
    ctx.beginPath();
    ctx.moveTo(12, -50);
    ctx.lineTo(-30, 6);
    ctx.lineTo(-4, 6);
    ctx.lineTo(-14, 50);
    ctx.lineTo(30, -8);
    ctx.lineTo(4, -8);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  /** Battery glyph with a fill fraction. */
  function battery(x, y, w, h, frac, color, o = {}) {
    ctx.save();
    rr(ctx, x - w / 2, y - h / 2, w, h, Math.min(w, h) * 0.2);
    ctx.fillStyle = o.bg || 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.lineWidth = o.lw ?? 5;
    ctx.strokeStyle = o.stroke || 'rgba(255,255,255,0.75)';
    ctx.stroke();
    const pad = (o.lw ?? 5) + 5;
    const fw = (w - pad * 2) * clamp(frac);
    if (fw > 1) {
      rr(ctx, x - w / 2 + pad, y - h / 2 + pad, fw, h - pad * 2, Math.min(w, h) * 0.1);
      ctx.fillStyle = color;
      ctx.fill();
    }
    rr(ctx, x + w / 2 + 3, y - h * 0.16, w * 0.06, h * 0.32, 3);
    ctx.fillStyle = o.stroke || 'rgba(255,255,255,0.75)';
    ctx.fill();
    ctx.restore();
  }

  // ---------------------------------------------------------------- 3D layer
  const r3d = new Raster(W, H, 2, CY);
  const cam = new THREE.PerspectiveCamera();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    return m;
  };
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();

  /** World point -> canvas pixel. */
  const P = (x, y, z) => r3d.project(tmpA.set(x, y, z), {});

  /**
   * Draw into the affine approximation of a 3D face. (ox,oy,oz) is the face centre, u the
   * world vector for +x and v the world vector for +y; local units are 1/100 of u and v.
   */
  function face(ox, oy, oz, ux, uy, uz, vx, vy, vz, fn) {
    const o = r3d.project(tmpA.set(ox, oy, oz), {});
    const a = r3d.project(tmpB.set(ox + ux, oy + uy, oz + uz), {});
    const uxp = a.x - o.x;
    const uyp = a.y - o.y;
    const b = r3d.project(tmpB.set(ox + vx, oy + vy, oz + vz), {});
    const vxp = b.x - o.x;
    const vyp = b.y - o.y;
    ctx.save();
    ctx.transform(uxp * 0.01, uyp * 0.01, vxp * 0.01, vyp * 0.01, o.x, o.y);
    fn(Math.hypot(uxp, uyp) * 0.01, Math.hypot(vxp, vyp) * 0.01);
    ctx.restore();
  }

  const fa = new THREE.Vector3();
  const fb = new THREE.Vector3();
  const fc = new THREE.Vector3();
  /** face() with the three points given in the local space of a 3D object. */
  function faceOn(obj, ox, oy, oz, ux, uy, uz, vx, vy, vz, fn) {
    fa.set(ox, oy, oz).applyMatrix4(obj.matrixWorld);
    fb.set(ux, uy, uz).applyMatrix4(obj.matrixWorld);
    fc.set(vx, vy, vz).applyMatrix4(obj.matrixWorld);
    const o = r3d.project(fa, {});
    const a = r3d.project(fb, {});
    const b = r3d.project(fc, {});
    ctx.save();
    ctx.transform((a.x - o.x) * 0.01, (a.y - o.y) * 0.01, (b.x - o.x) * 0.01, (b.y - o.y) * 0.01, o.x, o.y);
    fn();
    ctx.restore();
  }

  /** Phone screen UI (battery + bolt + percentage) in face units: x -70..70, y -150..150. */
  function screenUI(on, frac = 0.12, o = {}) {
    if (on <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(on);
    rr(ctx, -64, -144, 128, 288, 18);
    ctx.fillStyle = o.bg || 'rgba(22,32,66,0.92)';
    ctx.fill();
    const bw = 62;
    const bh = 112;
    const by = -28;
    rr(ctx, -bw / 2, by - bh / 2, bw, bh, 12);
    ctx.strokeStyle = '#e8ecf8';
    ctx.lineWidth = 5;
    ctx.stroke();
    rr(ctx, -10, by - bh / 2 - 10, 20, 8, 3);
    ctx.fillStyle = '#e8ecf8';
    ctx.fill();
    const f = clamp(frac);
    if (f > 0.03) {
      const fh = (bh - 18) * f;
      rr(ctx, -bw / 2 + 9, by + bh / 2 - 9 - fh, bw - 18, fh, 6);
      ctx.fillStyle = o.color || '#34d17a';
      ctx.fill();
    }
    bolt(0, by, 50, o.bolt || '#ffd60a');
    ctx.font = `800 28px ${SANS}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(o.label || `${Math.round(f * 100)}%`, 0, 66);
    ctx.restore();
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

  /** Printed rating on the top face of a charger model. */
  function print100(obj, k = 1, rot = 0) {
    if (k <= 0) return;
    faceOn(obj, 0, 0.95, 0.1, 0.85, 0.95, 0.1, 0, 0.95, 1.35, () => {
      ctx.save();
      ctx.scale(k, k);
      if (rot) ctx.rotate(rot);
      ctx.fillStyle = '#39415a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 50px ${SANS}`;
      ctx.fillText('100W', 0, -8);
      ctx.font = `700 15px ${SANS}`;
      ctx.fillStyle = '#6b7389';
      ctx.fillText('USB-C PD', 0, 40);
      ctx.restore();
    });
  }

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

  /** Floor disc under the 3D objects, drawn in 2D through the 3D camera. */
  function floor(o = {}) {
    const y = o.y ?? 0;
    const r = o.r ?? 4.2;
    const c = o.center || [0, 0];
    ctx.save();
    r3d.groundPath(ctx, c[0], y, c[1], r, 64);
    const p = P(c[0], y, c[1]);
    const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, r * (o.px ?? 150));
    g.addColorStop(0, o.c0 || 'rgba(46,58,104,0.95)');
    g.addColorStop(0.7, o.c1 || 'rgba(24,31,62,0.92)');
    g.addColorStop(1, o.c2 || 'rgba(16,21,44,0.9)');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = rgba(o.accent || '#6fb1d6', 0.35);
    ctx.stroke();
    if (o.rings !== false) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.05)';
      for (const k of [0.35, 0.68]) {
        r3d.groundPath(ctx, c[0], y, c[1], r * k, 48);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /** Set the camera, rasterise the scene, draw floor + shadow + objects. */
  function draw3d(root, pos, target, o = {}) {
    r3d.setCamera(cam, pos, target, o.fov ?? 28);
    const sh = o.shadow === false ? null : { y: o.groundY ?? 0, alpha: o.shadowAlpha ?? 0.5, blur: o.blur ?? 7 };
    r3d.render(root, cam, { shadow: sh, rim: o.rim });
    if (o.floor !== false) floor(o);
    r3d.blit(ctx);
  }

  /** Orbit position around a centre: yaw/pitch in radians, distance d. */
  const orbit = (c, yaw, pitch, d) => [c[0] + Math.sin(yaw) * Math.cos(pitch) * d, c[1] + Math.sin(pitch) * d, c[2] + Math.cos(yaw) * Math.cos(pitch) * d];

  /** Fresh tube geometry along a list of [x,y,z] points. */
  function tube(points, radius, o = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
    return new THREE.TubeGeometry(curve, o.segs ?? 48, radius, o.radial ?? 10, false);
  }

  return {
    ctx, W, H, G, ev, vo, C, S, CH, s0, s1, w0, w1, cx, CY, type, pill, glassC, icon, drawText, prog, fade, win, E, clamp, lerp, rr, rgba, glow, burst, ring, pop,
    textWidth: G.textWidth, SANS, MONO, TAU, impact, stage, mono, sans, stamp, callout, verdict, arrow, card, bolt, battery, shine, glowStroke,
    r3d, cam, THREE, V, M, mesh, slab, P, face, faceOn, screenUI, bigPill, pillW, bubble, print100, floor, draw3d, orbit, tube,
  };
}
