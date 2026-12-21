// Topic scenes for "Bahaya Colok Charger di Bandara? Waspadai Serangan Juice Jacking!".
// Each chapter exports blocks: { a, b, draw } where a/b are the first and last sentence ids.
// The chapter picture cross-dissolves through stage(); there is no wipe band (owner rule:
// no full-screen transitions) — createFx below makes the shared drawWipe a no-op.
import { createFx as baseFx } from '../../web/engine/fx.js';
import { createKit } from './kit.js';
import { chapter1 } from './c1.js';
import { chapter2 } from './c2.js';
import { chapter3 } from './c3.js';
import { chapter4 } from './c4.js';
import { chapter5 } from './c5.js';
import { chapter6 } from './c6.js';

export function createScenes({ ctx, W, H, vo, G, ev }) {
  const K = createKit({ ctx, W, H, vo, G, ev });
  const blocks = [...chapter1(K), ...chapter2(K), ...chapter3(K), ...chapter4(K), ...chapter5(K), ...chapter6(K)];
  const bounds = blocks.map((b) => [K.s0(b.a) - 0.4, b.until ?? (b.endT != null ? b.endT + 0.25 : K.s1(b.b) + 0.3)]);

  function draw(t) {
    for (let i = 0; i < blocks.length; i++) {
      if (t >= bounds[i][0] && t <= bounds[i][1]) blocks[i].draw(t);
    }
  }

  function camera(t) {
    return { z: 1 + 0.006 * Math.sin(t * 0.55), x: Math.sin(t * 0.31) * 5, y: Math.cos(t * 0.27) * 5 };
  }

  return { draw, camera };
}

/** Shared product-film backdrop and lens, but no chapter wipe band. */
export function createFx(opts) {
  const fx = baseFx(opts);
  return { ...fx, drawWipe() {} };
}
