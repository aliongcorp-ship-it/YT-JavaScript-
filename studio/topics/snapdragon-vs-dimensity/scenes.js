// Topic scenes for "Snapdragon vs MediaTek Dimensity di HP 4 Jutaan: Pilih yang Mana?".
// Each chapter exports blocks: { a, b, draw } where a/b are the first and last sentence ids.
import { createKit } from './kit.js';
export { loadAssets } from './assets.js';
import { buildStage } from './hero.js';
import { chapter1 } from './c1.js';
import { chapter2 } from './c2.js';
import { chapter3 } from './c3.js';
import { chapter4 } from './c4.js';
import { chapter5 } from './c5.js';
import { chapter6 } from './c6.js';

export function createScenes({ ctx, W, H, vo, G, ev, hud, assets }) {
  const K = createKit({ ctx, W, H, vo, G, ev, hud, assets });
  const ST = buildStage(K);
  const blocks = [...chapter1(K, ST), ...chapter2(K, ST), ...chapter3(K, ST), ...chapter4(K, ST), ...chapter5(K, ST), ...chapter6(K, ST)];
  // Blocks fade in from 0.72 s before their first sentence; held blocks stay until the next one takes over.
  const bounds = blocks.map((b) => [K.s0(b.a) - 0.8, b.until ?? (b.hold ? K.s1(b.b) + 0.55 : K.s1(b.b) + 0.3)]);

  function draw(t) {
    for (let i = 0; i < blocks.length; i++) {
      if (t >= bounds[i][0] && t <= bounds[i][1]) blocks[i].draw(t);
    }
  }

  function overlay(t) {
    for (let i = 0; i < blocks.length; i++) {
      if (blocks[i].over && t >= bounds[i][0] && t <= bounds[i][1]) blocks[i].over(t);
    }
  }

  function camera(t) {
    return { z: 1 + 0.004 * Math.sin(t * 0.55), x: Math.sin(t * 0.31) * 3, y: Math.cos(t * 0.27) * 3 };
  }

  return { draw, overlay, camera };
}
