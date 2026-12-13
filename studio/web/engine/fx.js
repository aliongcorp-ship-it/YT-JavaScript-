// Stage effects (v5): a neutral studio sweep, a clean chapter wipe and a restrained lens stack.
// The set is lit like a product film: one soft key pool, no coloured glows, light shafts or floating
// dust, and a lens that only blooms real highlights. The HUD is drawn after the lens, so text stays crisp.
import { DISPLAY, clamp, prog, lerp, E, rgba, mixHex, glow, grain, vignette, bloom, chroma, grade } from './gfx.js';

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

  /** Large outlined chapter numeral that sits behind the stage for a moment at each chapter start. */
  function drawNumeral(t) {
    for (let i = 1; i < starts.length; i++) {
      const s = starts[i];
      if (t < s - 0.14 || t > s + 1.5) continue;
      const a = Math.min(prog(t, s - 0.14, s + 0.26), 1 - prog(t, s + 0.8, s + 1.5));
      if (a <= 0) continue;
      const acc = vo.chapters[i].accent;
      const sc = lerp(1.12, 1, E.outExpo(prog(t, s - 0.14, s + 1.0)));
      ctx.save();
      ctx.translate(W / 2, 900);
      ctx.scale(sc, sc);
      ctx.globalAlpha = a;
      ctx.font = `800 500px ${DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.letterSpacing = '-16px';
      ctx.lineJoin = 'round';
      ctx.fillStyle = rgba(acc, 0.022);
      ctx.fillText(String(i + 1).padStart(2, '0'), -8, 0);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = rgba(mixHex(acc, '#ffffff', 0.35), 0.2);
      ctx.strokeText(String(i + 1).padStart(2, '0'), -8, 0);
      ctx.restore();
    }
  }

  function drawBackdrop(t) {
    const acc = accentAt(t);
    // seamless sweep: near-black top, a slightly lighter wall behind the subject, dark floor
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#04060a');
    g.addColorStop(0.36, '#090c13');
    g.addColorStop(0.6, '#0c1018');
    g.addColorStop(1, '#040508');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // one large key pool behind the subject: neutral, barely tinted by the chapter colour
    glow(ctx, W * 0.5, 810, 900, mixHex('#b4bfd4', acc, 0.1), 0.1);
    glow(ctx, W * 0.5, 1180, 620, '#8f9bb3', 0.05);
    // where the wall meets the floor
    const f = ctx.createLinearGradient(0, 1040, 0, 1500);
    f.addColorStop(0, 'rgba(255,255,255,0)');
    f.addColorStop(0.45, 'rgba(255,255,255,0.02)');
    f.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = f;
    ctx.fillRect(0, 1040, W, 460);
    drawNumeral(t);
  }

  /** Chapter wipe: one dark band with a thin accent edge and a short light sweep. */
  function drawWipe(t) {
    for (let i = 1; i < starts.length; i++) {
      const a = starts[i] - 0.36;
      const b = starts[i] + 0.5;
      if (t < a || t > b) continue;
      const acc = vo.chapters[i].accent;
      const k = E.inOutCubic(prog(t, a, a + 0.68));
      const x = lerp(-1100, W + 1100, k);
      ctx.save();
      ctx.translate(x, H / 2);
      ctx.rotate(0.24);
      const g = ctx.createLinearGradient(-620, 0, 620, 0);
      g.addColorStop(0, 'rgba(5,7,11,0)');
      g.addColorStop(0.3, 'rgba(5,7,11,0.97)');
      g.addColorStop(0.7, 'rgba(5,7,11,0.97)');
      g.addColorStop(1, 'rgba(5,7,11,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-620, -H, 1240, H * 2);
      // leading edge: a hairline in the chapter colour with a short white core
      const eg = ctx.createLinearGradient(0, -H, 0, H);
      eg.addColorStop(0, rgba(acc, 0));
      eg.addColorStop(0.5, rgba(acc, 0.95));
      eg.addColorStop(1, rgba(acc, 0));
      ctx.fillStyle = eg;
      ctx.fillRect(300, -H, 3, H * 2);
      const wg = ctx.createLinearGradient(0, -H * 0.5, 0, H * 0.5);
      wg.addColorStop(0, 'rgba(255,255,255,0)');
      wg.addColorStop(0.5, 'rgba(255,255,255,0.7)');
      wg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = wg;
      ctx.fillRect(300, -H * 0.5, 3, H);
      // trailing hairline
      const tg = ctx.createLinearGradient(0, -H, 0, H);
      tg.addColorStop(0, 'rgba(255,255,255,0)');
      tg.addColorStop(0.5, 'rgba(255,255,255,0.22)');
      tg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = tg;
      ctx.fillRect(-300, -H, 1.5, H * 2);
      ctx.restore();
    }
  }

  function drawBrackets() {}

  function drawPost(t, frame) {
    chroma(ctx, W, H, { amt: 0.45 });
    bloom(ctx, W, H, { a: 0.14, lo: 0.82, streak: 0, lo2: 0.9 });
    grade(ctx, W, H, { k: 0.45 });
    vignette(ctx, W, H, 0.36, 860);
    // film grain: at 60 fps the pattern is held for two frames (30 Hz grain), so the encoder
    // does not pay twice for noise that looks the same
    grain(ctx, W, H, Math.floor(frame / (vo.fps >= 60 ? 2 : 1)), 0.04);
  }

  return { drawBackdrop, drawWipe, drawBrackets, drawPost, pulseAt };
}
