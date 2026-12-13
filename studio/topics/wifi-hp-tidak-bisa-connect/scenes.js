// Scene wiring for "WiFi HP Tidak Bisa Connect? 6 Penyebab dan Cara Mengatasinya".
// Every chapter is a sequence of shots (3D in draw, quiet signage in over) that cuts under the chapter wipe.
import { createKit } from './kit.js';
import { buildSet } from './set.js';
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
  const ST = buildSet(K);
  const mods = { c1: c1(K, ST), c2: c2(K, ST), c3: c3(K, ST), c4: c4(K, ST), c5: c5(K, ST), c6: c6(K, ST) };
  const list = vo.chapters.map((c) => mods[c.id]);
  /** Index of the chapter that is on screen at t. */
  const active = (t) => {
    let a = 0;
    for (let i = 0; i < vo.chapters.length; i++) if (t >= vo.chapters[i].start) a = i;
    return a;
  };
  /** Fade at the chapter edges (index i of vo.chapters); the leaves of the wipe cover the cut. */
  const edge = (i, t) => {
    const c = vo.chapters[i];
    return Math.min(K.prog(t, c.start, c.start + 0.22), 1 - K.prog(t, c.end - 0.16, c.end));
  };

  function draw(t) {
    const i = active(t);
    const a = edge(i, t);
    if (!(a > 0.001)) return;
    ctx.save();
    ctx.globalAlpha = a;
    list[i].draw(t);
    ctx.restore();
  }
  function overlay(t) {
    const i = active(t);
    const a = edge(i, t);
    if (!(a > 0.001)) return;
    ctx.save();
    ctx.globalAlpha = a;
    list[i].over(t);
    ctx.restore();
  }
  /** Slow breathing of the whole stage. */
  function camera(t) {
    return { z: 1 + 0.003 * Math.sin(t * 0.45), x: 1.2 * Math.sin(t * 0.31), y: 1 * Math.cos(t * 0.27) };
  }

  return { draw, overlay, camera, K, ST };
}
