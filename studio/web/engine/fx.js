// Stage effects: backdrop, chapter wipes, viewfinder brackets, grain. No ambient particles.
import { clamp, prog, lerp, E, rgba, glow, grain, vignette, backdrop } from './gfx.js';

export function createFx({ ctx, W, H, vo, accentAt }) {
  const starts = vo.chapters.map((c) => c.start);
  const pulseAt = (t) => {
    let p = 0;
    for (const s of starts) {
      const d = t - s;
      if (d >= 0 && d < 0.9) p = Math.max(p, 1 - d / 0.9);
    }
    return p;
  };

  function drawBackdrop(t) {
    const acc = accentAt(t);
    backdrop(ctx, W, H, t, acc);
    // soft floor light under the stage
    const g = ctx.createLinearGradient(0, 1180, 0, 1500);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, rgba(acc, 0.1));
    ctx.fillStyle = g;
    ctx.fillRect(0, 1180, W, 320);
  }

  function drawWipe(t) {
    for (let i = 1; i < starts.length; i++) {
      const a = starts[i] - 0.34;
      const b = starts[i] + 0.44;
      if (t < a || t > b) continue;
      const k = prog(t, a, b);
      const acc = vo.chapters[i].accent;
      const x = lerp(-760, W + 760, E.inOutCubic(k));
      ctx.save();
      ctx.translate(x, H / 2);
      ctx.rotate(0.3);
      const g = ctx.createLinearGradient(-260, 0, 260, 0);
      g.addColorStop(0, rgba(acc, 0));
      g.addColorStop(0.5, rgba(acc, 0.85));
      g.addColorStop(1, rgba(acc, 0));
      ctx.fillStyle = g;
      ctx.fillRect(-260, -H, 520, H * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(-9, -H, 18, H * 2);
      ctx.restore();
      glow(ctx, W / 2, 860, 980, acc, 0.22 * Math.sin(Math.PI * k));
    }
  }

  function drawBrackets(t) {
    const acc = accentAt(t);
    const pulse = pulseAt(t);
    const m = 30 - pulse * 8;
    const x0 = m;
    const x1 = W - m;
    const y0 = 300;
    const y1 = 1446;
    const L = 44;
    ctx.save();
    ctx.strokeStyle = rgba(acc, 0.42 + 0.5 * pulse);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (pulse > 0.02) {
      ctx.shadowColor = rgba(acc, 0.9);
      ctx.shadowBlur = 16 * pulse;
    }
    for (const [x, y, dx, dy] of [
      [x0, y0, 1, 1],
      [x1, y0, -1, 1],
      [x0, y1, 1, -1],
      [x1, y1, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x + dx * L, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * L);
      ctx.stroke();
    }
    // tick marks on the sides
    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(acc, 0.25);
    ctx.lineWidth = 2;
    for (let i = 1; i < 8; i++) {
      const yy = lerp(y0 + 60, y1 - 60, i / 8);
      ctx.beginPath();
      ctx.moveTo(x0, yy);
      ctx.lineTo(x0 + (i === 4 ? 18 : 10), yy);
      ctx.moveTo(x1, yy);
      ctx.lineTo(x1 - (i === 4 ? 18 : 10), yy);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPost(t, frame) {
    vignette(ctx, W, H, 0.42, 860);
    grain(ctx, W, H, frame, 0.085);
  }

  return { drawBackdrop, drawWipe, drawBrackets, drawPost, pulseAt };
}
