// Visual identity of "Internet Lemot Padahal Sinyal Penuh? Bisa Jadi Kabel Lautnya Putus".
// The stage is a desk at night: an oak top under a panelled wall, the phone on its stand, a Wi-Fi
// router, the submarine cable in its layers, a model of the sea with a ship, a network board and a
// satellite (3D, see set.js). The 2D layer is full-bleed and quiet: the two-line chapter title top-left,
// a watermark, one accent pill per sentence and karaoke captions. No panels, no page numbers, no
// chapter counter, no progress bar. The title, the captions and the labels come from the shared HUD
// of the engine; this file only adds the room behind the set and the lens stack.
import { glow, grain, vignette, bloom, chroma, grade } from '../../web/engine/gfx.js';
import { createHud as createBaseHud } from '../../web/engine/hud.js';

export const INK = '#0d0e0c';
export const PAPER = '#eceae3';
export const AMBER = '#e9b44c';
export const PANEL = 'rgba(11, 13, 18, 0.93)';
export const LINE = 'rgba(236, 234, 227, 0.18)';
export const HEADER_H = 300;
export const FOOTER_Y = 1440;
export const SERIF = 'Spectral';
export const YELLOW = '#ffd60a';

export function createFx({ ctx, W, H, vo }) {
  const starts = vo.chapters.map((c) => c.start);
  const pulseAt = (t) => {
    let p = 0;
    for (const s of starts) {
      const d = t - s;
      if (d >= 0 && d < 0.9) p = Math.max(p, 1 - d / 0.9);
    }
    return p;
  };

  /** Behind the 3D set: a warm room, only visible where nothing was drawn. */
  function drawBackdrop() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#101a20');
    g.addColorStop(0.4, '#1a2a31');
    g.addColorStop(0.62, '#14202a');
    g.addColorStop(1, '#0a0e12');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    glow(ctx, W * 0.35, 860, 820, '#ffe6c0', 0.05);
  }

  /** A chapter change is a film dissolve of the picture (scenes.js): nothing is laid over the frame. */
  function drawWipe() {}

  function drawBrackets() {}

  function drawPost(t, frame) {
    chroma(ctx, W, H, { amt: 0.3 });
    bloom(ctx, W, H, { a: 0.13, lo: 0.86, streak: 0, lo2: 0.93 });
    grade(ctx, W, H, { k: 0.3 });
    vignette(ctx, W, H, 0.32, 860);
    grain(ctx, W, H, Math.floor(frame / (vo.fps >= 60 ? 2 : 1)), 0.035);
  }

  return { drawBackdrop, drawWipe, drawBrackets, drawPost, pulseAt };
}

export function createHud({ ctx, W, H, vo }) {
  // caption chunks and sentence labels come from the shared HUD, so they always match the voice-over
  const hud = createBaseHud({ ctx, W, H, vo });
  // a label belongs to its own chapter: the last one leaves before the picture dissolves
  for (const ch of vo.chapters) {
    const last = ch.sentences[ch.sentences.length - 1];
    const l = hud.labels.find((x) => x.start === last.start + 0.05);
    if (l) l.end = Math.min(l.end, ch.end - 0.2);
  }
  return hud;
}
