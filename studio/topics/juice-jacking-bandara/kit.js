// Shared scene kit: timing lookups, block staging, and reusable drawn components.
// Every component is vector-drawn; nothing here loads bitmap assets.
export function createKit({ ctx, W, H, vo, G, ev }) {
  const { SANS, MONO, TAU, clamp, lerp, prog, fade, win, E, pop, rr, rgba, glow, glassC, glowStroke, shine, burst, drawText, icon, pill, bitCell, codeLine } = G;
  const C = {
    ink: '#eef1fb',
    dim: '#98a1bd',
    faint: 'rgba(255,255,255,0.34)',
    red: '#ff453a',
    orange: '#ff9f0a',
    yellow: '#ffd60a',
    green: '#30d158',
    cyan: '#64d2ff',
    purple: '#bf5af2',
    indigo: '#5e5ce6',
    dark: '#0a0d1a',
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

  /**
   * Draw a block between the first and last sentence of its range with enter/exit
   * motion, a slow push-in and optional impacts.
   */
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

  /** Code / console window chrome. */
  function windowFrame(x, y, w, h, title, o = {}) {
    glassC(ctx, x, y, w, h, { r: 36, glow: o.glow, glowA: o.glowA, top: o.top, bottom: o.bottom });
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(x + 2, y + 76, w - 4, 2);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + 46 + i * 34, y + 40, 10, 0, TAU);
      ctx.fill();
    });
    ctx.font = `600 27px ${MONO}`;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, x + w / 2, y + 41);
    ctx.restore();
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
    ctx.fillStyle = rgba(o.fill || '#0a0e1c', 0.82);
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
    // worn ink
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

  function device(kind, x, y, s, color, a = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha *= a;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = s * 0.07;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (kind === 'laptop') {
      rr(ctx, -s * 0.5, -s * 0.4, s, s * 0.64, s * 0.05);
      ctx.stroke();
      ctx.moveTo(-s * 0.7, s * 0.38);
      ctx.lineTo(s * 0.7, s * 0.38);
      ctx.stroke();
      ctx.lineWidth = s * 0.045;
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.18);
      ctx.lineTo(s * 0.2, -s * 0.18);
      ctx.moveTo(-s * 0.3, 0);
      ctx.lineTo(s * 0.05, 0);
      ctx.stroke();
    } else if (kind === 'phone') {
      rr(ctx, -s * 0.27, -s * 0.5, s * 0.54, s, s * 0.09);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-s * 0.07, -s * 0.4);
      ctx.lineTo(s * 0.07, -s * 0.4);
      ctx.stroke();
      ctx.lineWidth = s * 0.045;
      ctx.beginPath();
      ctx.moveTo(-s * 0.14, -s * 0.14);
      ctx.lineTo(s * 0.1, -s * 0.14);
      ctx.moveTo(-s * 0.14, 0.02 * s);
      ctx.lineTo(s * 0.04, 0.02 * s);
      ctx.stroke();
    } else if (kind === 'server') {
      for (let i = 0; i < 3; i++) {
        rr(ctx, -s * 0.5, -s * 0.47 + i * s * 0.33, s, s * 0.26, s * 0.05);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-s * 0.34, -s * 0.34 + i * s * 0.33, s * 0.035, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-s * 0.14, -s * 0.34 + i * s * 0.33);
        ctx.lineTo(s * 0.34, -s * 0.34 + i * s * 0.33);
        ctx.stroke();
      }
    } else if (kind === 'chip') {
      rr(ctx, -s * 0.34, -s * 0.34, s * 0.68, s * 0.68, s * 0.07);
      ctx.stroke();
      rr(ctx, -s * 0.17, -s * 0.17, s * 0.34, s * 0.34, s * 0.03);
      ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          ctx.moveTo(dx * s * 0.34 + (dy ? i * s * 0.17 : 0), dy * s * 0.34 + (dx ? i * s * 0.17 : 0));
          ctx.lineTo(dx * s * 0.5 + (dy ? i * s * 0.17 : 0), dy * s * 0.5 + (dx ? i * s * 0.17 : 0));
        }
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function coin(x, y, r, label, color, k = 1, sub = '') {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    const g = ctx.createLinearGradient(-r, -r, r, r);
    g.addColorStop(0, '#fff0a8');
    g.addColorStop(0.45, color || '#ffd60a');
    g.addColorStop(1, '#a86a00');
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 12;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, 0, TAU);
    ctx.strokeStyle = 'rgba(110,64,0,0.5)';
    ctx.lineWidth = r * 0.05;
    ctx.stroke();
    ctx.fillStyle = '#3a2400';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${r * (sub ? 0.6 : 0.72)}px ${MONO}`;
    ctx.fillText(label, 0, sub ? -r * 0.08 : r * 0.03);
    if (sub) {
      ctx.font = `800 ${r * 0.2}px ${SANS}`;
      ctx.fillText(sub, 0, r * 0.42);
    }
    ctx.restore();
  }

  /** Arrow with an animated draw-in. */
  function arrow(x1, y1, x2, y2, color, k, lw = 6, head = 22) {
    if (k <= 0) return;
    G.arrow(ctx, x1, y1, x2, y2, color, lw, head, E.outCubic(clamp(k)));
  }

  /** Horizontal axis with ticks. */
  function axis(x1, x2, y, color = 'rgba(255,255,255,0.35)', k = 1) {
    if (k <= 0) return;
    const xe = lerp(x1, x2, E.outCubic(clamp(k)));
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(xe, y);
    ctx.stroke();
    ctx.restore();
  }

  /** Vertical marker on an axis with a label above or below. */
  function marker(x, y, color, label, o = {}) {
    const k = o.k ?? 1;
    if (k <= 0) return;
    const h = o.h ?? 46;
    const up = o.up !== false;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.shadowColor = rgba(color, 0.9);
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(x, y - (up ? h : -h) * k);
    ctx.lineTo(x, y + (up ? 14 : -14) * k);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 10 * k, 0, TAU);
    ctx.fill();
    if (label) {
      ctx.font = `${o.weight || 700} ${o.fs || 30}px ${o.mono === false ? SANS : MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = up ? 'bottom' : 'top';
      ctx.fillStyle = o.labelColor || color;
      ctx.fillText(label, x + (o.dx || 0), y + (up ? -h - 12 : h + 14));
    }
    ctx.restore();
  }

  /** Width a pill will occupy for the given text (same metrics as pill). */
  function pillW(str, fs = 31) {
    ctx.save();
    ctx.font = `800 ${fs}px ${SANS}`;
    ctx.letterSpacing = '1.5px';
    const w = drawText ? G.textWidth(ctx, str, fs) + 60 : 0;
    ctx.restore();
    return w;
  }

  /** Centered pill; returns its width. */
  function cpill(str, ccx, y, color, o = {}) {
    const fs = o.fs || 31;
    const w = pillW(str, fs);
    pill(ctx, ccx - w / 2, y, str, color, { ...o, fs });
    return w;
  }

  /** Phone body: rounded frame, inset screen, bottom home bar. */
  function phone(x, y, w, h, o = {}) {
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 16;
    rr(ctx, x, y, w, h, Math.min(w, h) * 0.09);
    ctx.fillStyle = o.body || '#141a2c';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 4;
    ctx.strokeStyle = o.glow ? rgba(o.glow, 0.85) : 'rgba(255,255,255,0.22)';
    if (o.glow) {
      ctx.shadowColor = rgba(o.glow, 0.7);
      ctx.shadowBlur = 26;
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    const pad = Math.max(8, w * 0.045);
    rr(ctx, x + pad, y + pad, w - pad * 2, h - pad * 2, Math.min(w, h) * 0.06);
    ctx.fillStyle = o.screen || '#070a13';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // notch + home bar
    rr(ctx, x + w / 2 - w * 0.16, y + pad + 2, w * 0.32, 12, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fill();
    rr(ctx, x + w / 2 - w * 0.18, y + h - pad - 12, w * 0.36, 7, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fill();
    ctx.restore();
  }

  /** Lightning bolt glyph. */
  function bolt(cx, cy, s, color, a = 1) {
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.16, cy - s * 0.58);
    ctx.lineTo(cx - s * 0.3, cy + s * 0.08);
    ctx.lineTo(cx - s * 0.02, cy + s * 0.08);
    ctx.lineTo(cx - s * 0.16, cy + s * 0.58);
    ctx.lineTo(cx + s * 0.3, cy - s * 0.08);
    ctx.lineTo(cx + s * 0.02, cy - s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** Padlock: shackle arc over a body with a keyhole. */
  function padlock(cx, cy, s, color, a = 1) {
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.28, s * 0.3, Math.PI, 0);
    ctx.stroke();
    rr(ctx, cx - s * 0.48, cy - s * 0.24, s * 0.96, s * 0.78, s * 0.14);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = 'rgba(6,8,14,0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy + s * 0.06, s * 0.11, 0, TAU);
    ctx.fill();
    ctx.fillRect(cx - s * 0.045, cy + s * 0.06, s * 0.09, s * 0.24);
    ctx.restore();
  }

  /** Wall socket faceplate with two holes and a ground slot. */
  function socket(x, y, w, h, o = {}) {
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    rr(ctx, x, y, w, h, 22);
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#2a3149');
    g.addColorStop(1, '#1a2033');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    ctx.stroke();
    const cx = x + w / 2;
    const cy = y + h / 2;
    ctx.fillStyle = 'rgba(4,6,12,0.92)';
    rr(ctx, cx - w * 0.26, cy - h * 0.16, w * 0.16, h * 0.26, 8);
    ctx.fill();
    rr(ctx, cx + w * 0.1, cy - h * 0.16, w * 0.16, h * 0.26, 8);
    ctx.fill();
    rr(ctx, cx - w * 0.1, cy + h * 0.16, w * 0.2, h * 0.12, 8);
    ctx.fill();
    ctx.restore();
  }

  /** Charger brick with two prongs (drawn at x,y = top-left of the brick). */
  function brick(x, y, w, h, o = {}) {
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    ctx.fillStyle = 'rgba(230,236,250,0.95)';
    rr(ctx, x + w * 0.18, y + h * 0.2, w * 0.64, h * 0.7, 14);
    ctx.fill();
    ctx.fillStyle = '#9aa6c4';
    ctx.fillRect(x + w * 0.3, y, w * 0.07, h * 0.24);
    ctx.fillRect(x + w * 0.6, y, w * 0.07, h * 0.24);
    if (o.bolt !== false) bolt(x + w / 2, y + h * 0.55, h * 0.34, '#ffd60a');
    ctx.restore();
  }

  /** Small data packet: rounded tile with two signal lines. */
  function packet(x, y, s, color, a = 1) {
    ctx.save();
    ctx.globalAlpha *= a;
    rr(ctx, x - s / 2, y - s / 2, s, s, s * 0.22);
    ctx.fillStyle = rgba(color, 0.22);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.24, y - s * 0.1);
    ctx.lineTo(x + s * 0.24, y - s * 0.1);
    ctx.moveTo(x - s * 0.24, y + s * 0.14);
    ctx.lineTo(x + s * 0.1, y + s * 0.14);
    ctx.stroke();
    ctx.restore();
  }

  return { ctx, W, H, G, ev, vo, C, S, CH, s0, s1, w0, w1, cx, CY, type, pill, cpill, pillW, phone, bolt, padlock, socket, brick, packet, glassC, codeLine, bitCell, icon, drawText, prog, fade, win, E, clamp, lerp, rr, rgba, glow, burst, ring, textWidth: G.textWidth, SANS, MONO, TAU, impact, stage, mono, sans, windowFrame, stamp, callout, ring, verdict, device, coin, arrow, axis, marker, shine, glowStroke, burst, pop };
}
