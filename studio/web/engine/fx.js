// Stage effects (v4): studio backdrop with light shafts, floating dust and the chapter numeral;
// a layered chapter wipe; a lens stack (chromatic aberration, bloom with an anamorphic streak,
// colour grade, vignette, grain). The HUD is drawn after the lens, so text stays crisp.
import { DISPLAY, clamp, prog, lerp, E, rgba, mixHex, glow, grain, vignette, beam, dust, bloom, chroma, grade } from './gfx.js';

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
      const sc = lerp(1.16, 1, E.outExpo(prog(t, s - 0.14, s + 1.0)));
      ctx.save();
      ctx.translate(W / 2, 900);
      ctx.scale(sc, sc);
      ctx.globalAlpha = a;
      ctx.font = `900 520px ${DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.letterSpacing = '-18px';
      ctx.lineJoin = 'round';
      ctx.fillStyle = rgba(acc, 0.05);
      ctx.fillText(String(i + 1).padStart(2, '0'), -9, 0);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = rgba(acc, 0.42);
      ctx.strokeText(String(i + 1).padStart(2, '0'), -9, 0);
      ctx.restore();
    }
  }

  function drawBackdrop(t) {
    const acc = accentAt(t);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#04060c');
    g.addColorStop(0.5, '#080c18');
    g.addColorStop(1, '#04050a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // key halo behind the subject, tinted by the chapter colour
    glow(ctx, W * 0.5, 800, 760, acc, 0.15);
    glow(ctx, W * (0.2 + 0.06 * Math.sin(t * 0.21)), 1260, 560, '#2b3dff', 0.1);
    glow(ctx, W * (0.84 + 0.05 * Math.cos(t * 0.17)), 420, 480, acc, 0.07);
    // light shafts drifting across the set
    beam(ctx, -140, 250, 1560, 170, 0.5 + 0.03 * Math.sin(t * 0.13), acc, 0.07);
    beam(ctx, -180, 640, 1760, 240, 0.47 + 0.025 * Math.sin(t * 0.11 + 1), '#7fa2ff', 0.055);
    beam(ctx, W + 120, 330, 1340, 170, Math.PI - 0.62 + 0.03 * Math.sin(t * 0.09 + 2), acc, 0.05);
    // floor light under the stage
    const f = ctx.createLinearGradient(0, 1160, 0, 1500);
    f.addColorStop(0, 'rgba(0,0,0,0)');
    f.addColorStop(1, rgba(acc, 0.09));
    ctx.fillStyle = f;
    ctx.fillRect(0, 1160, W, 340);
    drawNumeral(t);
    // dust behind the subject
    dust(ctx, W, H, t, { color: mixHex(acc, '#ffffff', 0.55), n: 34, a: 0.4 });
  }

  /** Chapter wipe: three staggered diagonal bands with a bright leading edge and two fast streaks. */
  function drawWipe(t) {
    for (let i = 1; i < starts.length; i++) {
      const a = starts[i] - 0.36;
      const b = starts[i] + 0.5;
      if (t < a || t > b) continue;
      const acc = vo.chapters[i].accent;
      const band = (delay, width, alpha, color, edge) => {
        const k = prog(t, a + delay, a + delay + 0.62);
        if (k <= 0 || k >= 1) return;
        const x = lerp(-820, W + 820, E.inOutCubic(k));
        ctx.save();
        ctx.translate(x, H / 2);
        ctx.rotate(0.26);
        const g = ctx.createLinearGradient(-width, 0, width, 0);
        g.addColorStop(0, rgba(color, 0));
        g.addColorStop(0.55, rgba(color, alpha));
        g.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = g;
        ctx.fillRect(-width, -H, width * 2, H * 2);
        if (edge) {
          const eg = ctx.createLinearGradient(0, -H, 0, H);
          eg.addColorStop(0, 'rgba(255,255,255,0)');
          eg.addColorStop(0.5, rgba('#ffffff', edge));
          eg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = eg;
          ctx.fillRect(width * 0.34, -H, 5, H * 2);
        }
        ctx.restore();
      };
      const streak = (delay, width, alpha) => {
        const k = prog(t, a + delay, a + delay + 0.5);
        if (k <= 0 || k >= 1) return;
        const x = lerp(-700, W + 700, E.outCubic(k));
        ctx.save();
        ctx.translate(x, H / 2);
        ctx.rotate(0.26);
        const eg = ctx.createLinearGradient(0, -H, 0, H);
        eg.addColorStop(0, 'rgba(255,255,255,0)');
        eg.addColorStop(0.5, rgba('#ffffff', alpha));
        eg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = eg;
        ctx.fillRect(-width / 2, -H, width, H * 2);
        ctx.restore();
      };
      band(0.1, 300, 0.5, '#0b1020', 0);
      band(0.05, 240, 0.62, acc, 0.55);
      band(0, 150, 0.9, acc, 0.8);
      streak(-0.03, 7, 0.75);
      streak(0.14, 3, 0.5);
      glow(ctx, W / 2, 860, 980, acc, 0.2 * Math.sin(Math.PI * prog(t, a, b)));
    }
  }

  function drawBrackets() {}

  function drawPost(t, frame) {
    const acc = accentAt(t);
    // a few large, out-of-focus motes in front of the subject
    dust(ctx, W, H, t + 47, { color: mixHex(acc, '#ffffff', 0.4), n: 9, size: 2.4, a: 0.2, speed: 1.6 });
    chroma(ctx, W, H, { amt: 1.2 });
    bloom(ctx, W, H, { a: 0.38, lo: 0.66, streak: 0.42, lo2: 0.8 });
    grade(ctx, W, H);
    vignette(ctx, W, H, 0.42, 860);
    // film grain: at 60 fps the pattern is held for two frames (30 Hz grain), so the encoder
    // does not pay twice for noise that looks the same
    grain(ctx, W, H, Math.floor(frame / (vo.fps >= 60 ? 2 : 1)), 0.055);
  }

  return { drawBackdrop, drawWipe, drawBrackets, drawPost, pulseAt };
}
