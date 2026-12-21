// Chapter 2 — the waiter analogy: a restaurant cloche and the order path
// MEJA → PELAYAN → DAPUR as keycaps linked by packet flows.
import { pills } from './stage.js';
import * as A from './art.js';

export function c2(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const tPelayan = wt('c2s2', 'pelayan');
  const tDapur = wt('c2s4', 'dapur');
  const tAturan = wt('c2s5', 'aturan');
  const END = ch.end;

  K.ev('whoosh', CH.c2.start + 0.15, { gain: 0.45 });
  K.ev('pop', tPelayan - 0.1, { gain: 0.6 });
  K.ev('tick', tDapur - 0.05, { gain: 0.5 });
  K.ev('ding', tAturan + 0.15, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 750);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 7);
    A.glyphField(K, t, 4, 8);

    // the restaurant hero — on screen from the chapter opening so the definition sentence
    // never plays over an empty stage
    const kC = rise(t, CH.c2.start + 0.5, 0.6) * span(t, CH.c2.start + 0.5, END - 0.35, 0.35, 0.5);
    A.cloche(K, 345, 860, 560, kC);

    // order path keycaps
    const kM = rise(t, tPelayan - 0.2, 0.5) * span(t, tPelayan - 0.2, END - 0.35, 0.3, 0.45);
    A.chip(K, 'MEJA', 740, 640, kM, { color: acc });
    const kP = rise(t, tPelayan + 0.35, 0.5) * span(t, tPelayan + 0.35, END - 0.35, 0.3, 0.45);
    A.chip(K, 'PELAYAN', 830, 860, kP, { color: acc });
    const kD = rise(t, tDapur - 0.2, 0.5) * span(t, tDapur - 0.2, END - 0.35, 0.3, 0.45);
    A.chip(K, 'DAPUR', 790, 1080, kD, { color: acc });

    // the order travels along the path
    const kF1 = rise(t, tPelayan + 0.5, 0.45) * span(t, tPelayan + 0.5, END - 0.45, 0.3, 0.4);
    A.flowPath(K, t, [795, 676], [748, 826], kF1, { acc, bow: -34, n: 2, speed: 0.45, head: false });
    const kF2 = rise(t, tDapur, 0.45) * span(t, tDapur, END - 0.45, 0.3, 0.4);
    A.flowPath(K, t, [855, 894], [778, 1044], kF2, { acc, bow: 38, n: 2, speed: 0.45, head: false });

    // the punchline stamp
    const kS = rise(t, tAturan - 0.1, 0.45) * span(t, tAturan - 0.1, END - 0.7);
    if (kS > 0.001) K.stamp('CUKUP ATURAN', 775, 505, 52, acc, kS, { rot: -0.12, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'KEPANJANGAN API', a: s0('c2s1') + 0.05, b: tPelayan + 0.55, icon: 'book', fill: acc },
      { str: 'ANALOGI PELAYAN', a: tPelayan - 0.15, b: s0('c2s3') + 0.55, icon: 'walk', fill: acc },
      { str: 'PESAN, DAPUR, MEJA', a: s0('c2s3') - 0.1, b: tDapur + 0.55, icon: 'box', fill: acc },
      { str: 'TIDAK PERLU MASUK DAPUR', a: tDapur - 0.1, b: tAturan + 0.55, icon: 'key', fill: acc },
      { str: 'CUKUP TAHU ATURAN', a: tAturan - 0.1, b: END - 0.5, icon: 'shield', fill: acc },
    ]);
  }

  return { draw, over };
}
