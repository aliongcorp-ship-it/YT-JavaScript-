import { THEME } from './code.js';
import { clamp, lerp, easeOutBack, rgba, rr, icon } from './util.js';

export const PL = { W: 1250, H: 900, X0: 80, Y0: 190, LH: 118, FS: 66 };
export const plx = (px) => (px - PL.W / 2) / 1000;
export const ply = (py) => (PL.H / 2 - py) / 1000;

export function drawPlate(ctx, st) {
  const clear = !st || st.clear !== false;
  if (clear) ctx.clearRect(0, 0, PL.W, PL.H);
  if (!st || st.k <= 0.001) return;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = '0px';
  if (st.panel !== false) {
    rr(ctx, 4, 4, PL.W - 8, PL.H - 8, 40);
    ctx.fillStyle = '#0e1729';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(125,165,255,0.32)';
    ctx.stroke();
  }
  const K = st.k;

  if (st.title) {
    ctx.globalAlpha = K;
    ctx.font = '700 30px Inter';
    ctx.letterSpacing = '2px';
    ctx.fillStyle = '#7f8aa3';
    ctx.fillText(st.title, PL.X0, 98);
    ctx.letterSpacing = '0px';
  }

  const beam = st.beam && st.beam.a > 0 ? st.beam : null;
  if (beam) {
    ctx.globalAlpha = K * beam.a;
    ctx.fillStyle = 'rgba(77,208,225,0.10)';
    ctx.fillRect(beam.bx0, beam.y0, Math.max(0, beam.x - beam.bx0), beam.y1 - beam.y0);
  }

  if (st.bracket && st.bracket.a > 0) {
    const b = st.bracket;
    ctx.globalAlpha = K * clamp(b.a);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x + 16, b.y0);
    ctx.lineTo(b.x, b.y0);
    ctx.lineTo(b.x, b.y1);
    ctx.lineTo(b.x + 16, b.y1);
    ctx.stroke();
  }

  for (const b of st.boxes || []) {
    if (b.a <= 0) continue;
    ctx.globalAlpha = K * clamp(b.a);
    rr(ctx, b.x - 8, b.y - (b.by || 62), b.w + 16, b.bh || 86, 14);
    ctx.fillStyle = rgba(b.color, b.fill ?? 0.2);
    ctx.fill();
    if (b.stroke) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = b.color;
      ctx.stroke();
    }
  }

  for (const L of st.lines || []) {
    if (L.a <= 0) continue;
    ctx.font = `500 ${L.fs}px "JetBrains Mono"`;
    ctx.globalAlpha = K * clamp(L.a);
    for (const tk of L.ln.toks) {
      if (tk.type === 'space') continue;
      ctx.fillStyle = THEME[tk.type] || THEME.name;
      ctx.fillText(tk.text, L.x + tk.col * L.cw, L.y);
    }
  }

  for (const g of st.ghosts || []) {
    if (g.a <= 0) continue;
    ctx.save();
    ctx.globalAlpha = K * clamp(g.a);
    rr(ctx, g.x - 28, g.y - 56, 56, 78, 12);
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffd60a';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `700 ${g.fs}px "JetBrains Mono"`;
    ctx.fillStyle = '#ffd60a';
    ctx.textAlign = 'center';
    ctx.fillText(';', g.x, g.y);
    ctx.restore();
  }

  for (const g of st.glows || []) {
    if (g.a <= 0) continue;
    ctx.globalAlpha = 1;
    const gr = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r);
    gr.addColorStop(0, rgba(g.color, g.a * K));
    gr.addColorStop(1, rgba(g.color, 0));
    ctx.fillStyle = gr;
    ctx.fillRect(g.x - g.r, g.y - g.r, 2 * g.r, 2 * g.r);
  }

  if (beam) {
    ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(beam.x - 80, 0, beam.x + 4, 0);
    g.addColorStop(0, rgba('#4dd0e1', 0));
    g.addColorStop(1, rgba('#4dd0e1', 0.4 * beam.a * K));
    ctx.fillStyle = g;
    ctx.fillRect(beam.x - 80, beam.y0 - 6, 84, beam.y1 - beam.y0 + 12);
    ctx.fillStyle = rgba('#c8f3f7', beam.a * K);
    ctx.fillRect(beam.x - 2, beam.y0 - 8, 5, beam.y1 - beam.y0 + 16);
  }

  for (const a of st.arrows || []) {
    if (a.p <= 0 || a.a <= 0) continue;
    ctx.save();
    ctx.globalAlpha = K * clamp(a.a);
    ctx.strokeStyle = a.color;
    ctx.fillStyle = a.color;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (a.dash) ctx.setLineDash([14, 14]);
    const N = 36;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const v = 1 - u;
      pts.push([v * v * a.x1 + 2 * v * u * a.cx + u * u * a.x2, v * v * a.y1 + 2 * v * u * a.cy + u * u * a.y2]);
    }
    const m = Math.max(1, Math.round(N * clamp(a.p)));
    ctx.beginPath();
    pts.slice(0, m + 1).forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.setLineDash([]);
    if (a.p > 0.15) {
      const [ex, ey] = pts[m];
      const [px, py] = pts[Math.max(0, m - 2)];
      const ang = Math.atan2(ey - py, ex - px);
      const hs = 22;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(ang) * hs * 0.9, ey + Math.sin(ang) * hs * 0.9);
      ctx.lineTo(ex + Math.cos(ang + 2.5) * hs, ey + Math.sin(ang + 2.5) * hs);
      ctx.lineTo(ex + Math.cos(ang - 2.5) * hs, ey + Math.sin(ang - 2.5) * hs);
      ctx.closePath();
      ctx.fill();
    }
    if (a.broken > 0) {
      const [bx, by] = pts[N >> 1];
      ctx.globalAlpha = K * clamp(a.a) * clamp(a.broken);
      ctx.beginPath();
      ctx.arc(bx, by, 32, 0, 6.3);
      ctx.fillStyle = '#0e1729';
      ctx.fill();
      icon(ctx, 'cross', bx, by, 46, '#ff453a');
    }
    ctx.restore();
  }

  for (const b of st.bubbles || []) {
    if (b.k <= 0) continue;
    const sc = lerp(0.6, 1, easeOutBack(clamp(b.k)));
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(sc, sc);
    ctx.globalAlpha = K * clamp(b.k * 2);
    ctx.font = '800 34px Inter';
    const w = ctx.measureText(b.text).width + 52;
    const h = 70;
    ctx.fillStyle = b.color;
    rr(ctx, 0, -h / 2, w, h, 22);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -12);
    ctx.lineTo(-24, 0);
    ctx.lineTo(2, 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = b.textColor || '#111';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.text, 26, 2);
    ctx.restore();
  }

  for (const g of st.tags || []) {
    if (g.k <= 0) continue;
    const sc = lerp(0.6, 1, easeOutBack(clamp(g.k)));
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.scale(sc, sc);
    ctx.globalAlpha = K * clamp(g.k * 2);
    ctx.font = '800 30px Inter';
    ctx.letterSpacing = '1.5px';
    const w = ctx.measureText(g.text).width + 48;
    const h = 58;
    rr(ctx, 0, -h / 2, w, h, h / 2);
    ctx.fillStyle = g.color;
    ctx.fill();
    ctx.fillStyle = g.color === '#ffd60a' || g.color === '#ff9f0a' ? '#111' : '#fff';
    ctx.textBaseline = 'middle';
    ctx.fillText(g.text, 24, 2);
    ctx.restore();
  }

  for (const c of st.cards || []) {
    if (c.k <= 0) continue;
    const sc = lerp(0.7, 1, easeOutBack(clamp(c.k)));
    ctx.save();
    ctx.translate(c.x + c.w / 2, c.y + c.h / 2);
    ctx.scale(sc, sc);
    ctx.translate(-c.w / 2, -c.h / 2);
    ctx.globalAlpha = K * clamp(c.k * 2) * (c.dim ?? 1);
    rr(ctx, 0, 0, c.w, c.h, 22);
    ctx.fillStyle = '#141f38';
    ctx.fill();
    ctx.lineWidth = 3 + 3 * (c.sel || 0);
    ctx.strokeStyle = c.color;
    ctx.stroke();
    ctx.font = '800 24px Inter';
    ctx.letterSpacing = '2px';
    ctx.fillStyle = c.color;
    ctx.fillText(c.title, 26, 46);
    ctx.letterSpacing = '0px';
    ctx.font = '500 26px "JetBrains Mono"';
    for (const tk of c.ln.toks) {
      if (tk.type === 'space') continue;
      ctx.fillStyle = tk.semi ? '#ff453a' : THEME[tk.type] || THEME.name;
      ctx.fillText(tk.text, 26 + tk.col * 15.6, 106);
    }
    if (c.sel > 0) {
      ctx.globalAlpha = K * clamp(c.k * 2) * clamp(c.sel);
      icon(ctx, 'check', c.w - 44, 40, 34, c.color);
    }
    ctx.restore();
  }

  ctx.restore();
}
