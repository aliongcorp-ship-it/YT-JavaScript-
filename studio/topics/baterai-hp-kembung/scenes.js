// Scene wiring for "Baterai HP Kembung? Jangan Ditusuk! Ini yang Harus Dilakukan".
// Every chapter is a sequence of shots (3D in draw, signage on top) that cuts under the chapter wipe.
import { createKit } from './kit.js';
import { buildStage } from './hero.js';
import { c1 } from './c1.js';
import { c2 } from './c2.js';
import { c3 } from './c3.js';
import { c4 } from './c4.js';
import { c5 } from './c5.js';
import { c6 } from './c6.js';
import { createFx, createHud } from './look.js';

export { createFx, createHud };

export function createScenes({ ctx, W, H, vo, G, ev, hud, assets }) {
  const K = createKit({ ctx, W, H, vo, G, ev, hud, assets });
  const ST = buildStage(K);
  const mods = { c1: c1(K, ST), c2: c2(K, ST), c3: c3(K, ST), c4: c4(K, ST), c5: c5(K, ST), c6: c6(K, ST) };
  const list = vo.chapters.map((c) => mods[c.id]);
  const active = (t) => {
    let a = list[0];
    for (let i = 0; i < vo.chapters.length; i++) if (t >= vo.chapters[i].start) a = list[i];
    return a;
  };
  /** Fade at the chapter edges; the hazard tape covers the cut. */
  const edge = (ch, t) => Math.min(K.prog(t, ch.start, ch.start + 0.22), 1 - K.prog(t, ch.end - 0.16, ch.end));

  function draw(t) {
    const ch = active(t);
    const a = edge(ch, t);
    if (a <= 0.001) return;
    ctx.save();
    ctx.globalAlpha = a;
    ch.draw(t);
    ctx.restore();
  }
  function overlay(t) {
    const ch = active(t);
    const a = edge(ch, t);
    if (a <= 0.001) return;
    ctx.save();
    ctx.globalAlpha = a;
    ch.over(t);
    ctx.restore();
  }
  /** Slow breathing of the whole stage. */
  function camera(t) {
    return { z: 1 + 0.006 * Math.sin(t * 0.45), x: 2.5 * Math.sin(t * 0.31), y: 2 * Math.cos(t * 0.27) };
  }

  return { draw, overlay, camera, K, ST };
}
