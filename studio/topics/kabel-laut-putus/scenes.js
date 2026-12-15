// Scene wiring for "Internet Lemot Padahal Sinyal Penuh? Bisa Jadi Kabel Lautnya Putus".
// Every chapter is a sequence of shots (3D in draw, quiet signage in over). A chapter change is a
// film dissolve of the picture: the outgoing chapter stays under the incoming one until the
// incoming one is fully in. Nothing is laid over the frame.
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
  const last = vo.chapters.length - 1;
  const endT = vo.total - 1 / vo.fps;
  /** The film dissolve starts LEAD seconds before a chapter and lasts DISS seconds. */
  const LEAD = 0.1;
  const DISS = 0.5;
  /** Index of the chapter that is on screen at t. */
  const active = (t) => {
    let a = 0;
    for (let i = 0; i < vo.chapters.length; i++) if (t >= vo.chapters[i].start) a = i;
    return a;
  };

  function draw(t) {
    const i = active(t);
    const c = vo.chapters[i];
    if (i > 0 && t < c.start - LEAD + DISS) {
      // the outgoing picture stays, the incoming one fades in over it
      list[i - 1].draw(t);
      ctx.save();
      ctx.globalAlpha = K.E.inOutCubic(K.prog(t, c.start - LEAD, c.start - LEAD + DISS));
      list[i].draw(t);
      ctx.restore();
      return;
    }
    // the first chapter fades in from the room, the last one fades out to it
    const a = i === 0 ? K.prog(t, 0, 0.4) : i === last ? 1 - K.prog(t, endT - 0.3, endT) : 1;
    if (!(a > 0.001)) return;
    ctx.save();
    ctx.globalAlpha = a;
    list[i].draw(t);
    ctx.restore();
  }
  function overlay(t) {
    const i = active(t);
    const c = vo.chapters[i];
    // the pills of a chapter arrive when its picture is in and leave before the dissolve starts
    let a = i === 0 ? K.prog(t, 0, 0.4) : K.prog(t, c.start + 0.15, c.start + 0.45);
    a *= i === last ? 1 - K.prog(t, endT - 0.3, endT) : 1 - K.prog(t, c.end - 0.3, c.end - 0.06);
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
