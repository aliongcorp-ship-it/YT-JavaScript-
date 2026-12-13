// Scene wiring for "Satu Update, 8,5 Juta Komputer Mati: Hari Paling Gelap Windows" (video #22).
// Every chapter draws one plate of the set (models.js), animates the screen of the monitor on top of
// it (screens.js) and adds its pills and figures. The plates are built once by warm().
import { createKit } from './kit.js';
import { createSet } from './models.js';
import { c1 } from './c1.js';
import { c2 } from './c2.js';
import { c3 } from './c3.js';
import { c4 } from './c4.js';
import { c5 } from './c5.js';
import { c6 } from './c6.js';

export function createScenes({ ctx, W, H, vo, G, ev, hud, assets }) {
  const K = createKit({ ctx, W, H, vo, G, ev, hud, assets });
  const ST = createSet(K);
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
    if (i === vo.chapters.length - 1) {
      // the video ends on the last frame of the last chapter: fade the set all the way out there,
      // over a third of a second, so the file does not stop on a half-lit picture
      const end = vo.total - 1 / vo.fps;
      return Math.min(K.prog(t, c.start, c.start + 0.22), 1 - K.prog(t, end - 0.3, end));
    }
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
  /** Slow breathing of the whole stage; the plates carry a bleed of 108 px around the frame. */
  function camera(t) {
    return { z: 1.03 + 0.028 * Math.sin(t * 0.21 + 1), x: 7 * Math.sin(t * 0.17), y: 5 * Math.cos(t * 0.13) };
  }

  return { draw, overlay, camera, warm: () => ST.warm(), K, ST };
}
