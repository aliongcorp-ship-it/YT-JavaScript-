// Scene wiring for "Bagaimana GPS Tahu Posisi Kita Tanpa Internet? Jawabannya Waktu, Bukan Lokasi".
// Full 2D: every visual is drawn with Canvas 2D each frame — no 3D plates, no images.
// Each chapter paints its own illustration in draw() and adds pills and cards in over().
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
  // per-chapter zoom bias: wide establishing shots for the constellation, tighter for the
  // clock physics and the finale. Values blend smoothly across each chapter boundary so the
  // push-in reads as one slow breath, never a cut.
  const ZOOM = [1.015, 1.02, 1.018, 1.015, 1.022, 1.018];
  const DRIFT_Y = [2, 1, 2, 2, 1, 2];
  const DRIFT_X = [3, 2, 3, 2, 1, 3];
  const zoomAt = (t) => {
    let z = ZOOM[0];
    vo.chapters.forEach((c, i) => {
      if (i === 0) return;
      const blend = K.clamp((t - (c.start - 0.4)) / 1.6);
      z = z + (ZOOM[i] - z) * blend * (i === 1 ? 1 : 1);
      if (t < c.start - 0.4) z = z;
    });
    // recompute cleanly from the chapter spans to avoid accumulation artefacts
    let acc = ZOOM[0];
    for (let i = 1; i < vo.chapters.length; i++) {
      const b = K.clamp((t - (vo.chapters[i].start - 0.4)) / 1.6);
      acc = acc + (ZOOM[i] - ZOOM[i - 1]) * b;
    }
    void z;
    return acc;
  };
  const driftXAt = (t) => {
    let acc = DRIFT_X[0];
    for (let i = 1; i < vo.chapters.length; i++) {
      const b = K.clamp((t - (vo.chapters[i].start - 0.4)) / 1.6);
      acc = acc + (DRIFT_X[i] - DRIFT_X[i - 1]) * b;
    }
    return acc;
  };
  const driftAt = (t) => {
    let acc = DRIFT_Y[0];
    for (let i = 1; i < vo.chapters.length; i++) {
      const b = K.clamp((t - (vo.chapters[i].start - 0.4)) / 1.6);
      acc = acc + (DRIFT_Y[i] - DRIFT_Y[i - 1]) * b;
    }
    return acc;
  };

  /** Slow breathing of the picture; the art is painted with a 48 px overscan, so the drift
   *  (max ~5 px) never reveals the edge of the frame. The zoom bias leans in a touch harder
   *  on the dense chapters (constellation, clocks) than on the wide ones. */
  function camera(t) {
    return {
      z: zoomAt(t) + 0.004 * Math.sin(t * 0.21 + 1),
      x: driftXAt(t) * Math.sin(t * 0.17),
      y: driftAt(t) * Math.cos(t * 0.13),
    };
  }

  return { draw, overlay, camera, K };
}
