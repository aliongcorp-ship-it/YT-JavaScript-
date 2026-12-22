// Scene wiring for "Apa Itu End-to-End Encryption? Kenapa Server Tidak Bisa Baca Pesanmu".
// Full 2D: every visual is drawn with Canvas 2D each frame — no pro3d, no plates.
// Each chapter paints its own illustration in draw() and adds pills, figures and cards in over().
import { createKit } from './kit.js';
import { c1 } from './c1.js';
import { c2 } from './c2.js';
import { c3 } from './c3.js';
import { c4 } from './c4.js';
import { c5 } from './c5.js';
import { c6 } from './c6.js';

export function createScenes({ ctx, W, H, vo, G, ev, hud, assets }) {
  const K = createKit({ ctx, W, H, vo, G, ev, hud, assets });
  const mods = { c1: c1(K), c2: c2(K), c3: c3(K), c4: c4(K), c5: c5(K), c6: c6(K) };
  const list = vo.chapters.map((c) => mods[c.id]);
  /** Index of the chapter that is on screen at t. */
  const active = (t) => {
    let a = 0;
    for (let i = 0; i < vo.chapters.length; i++) if (t >= vo.chapters[i].start) a = i;
    return a;
  };
  /** Fade at the chapter edges (index i of vo.chapters); the film dissolve of the picture. */
  const edge = (i, t) => {
    const c = vo.chapters[i];
    if (i === vo.chapters.length - 1) {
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
  /** Slow breathing of the picture; the art is painted with a 48 px overscan, so the drift
   *  (max ~5 px) never reveals the edge of the frame. */
  function camera(t) {
    return { z: 1.03 + 0.01 * Math.sin(t * 0.21 + 1), x: 5 * Math.sin(t * 0.17), y: 4 * Math.cos(t * 0.13) };
  }

  return { draw, overlay, camera, K };
}
