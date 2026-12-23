// Chapter 3 — cross-site tracking: three site cards feeding one ad-network hub through
// dashed tag lanes, then the history stamp.
import { pills } from './stage.js';
import * as A from './art.js';

export function c3(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const tCookie = wt('c3s1', 'cookie');
  const tSama = wt('c3s2', 'sama');
  const tSambung = wt('c3s3', 'tersambung');
  const tRibuan = wt('c3s4', 'ribuan');
  const tRiwayat = wt('c3s5', 'riwayat');
  const END = ch.end;

  K.ev('whoosh', CH.c3.start + 0.15, { gain: 0.45 });
  K.ev('pop', tCookie - 0.1, { gain: 0.6 });
  K.ev('tick', tSama + 0.05, { gain: 0.5 });
  K.ev('ding', tSambung + 0.1, { gain: 0.45 });
  K.ev('error', tRibuan + 0.1, { gain: 0.4 });
  K.ev('click', tRiwayat - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 750);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 11);
    A.glyphField(K, t, 6, 8);
    const kG = rise(t, CH.c3.start + 0.3, 0.8) * span(t, CH.c3.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 6);

    // the hub is on stage early so every lane has both endpoints before it reveals
    const kH = rise(t, CH.c3.start + 1.3, 0.6) * span(t, CH.c3.start + 1.3, END - 0.35, 0.35, 0.5);
    A.hubNode(K, 825, 875, 360, kH, { acc, t });

    // three sites down the left edge
    const kA = rise(t, CH.c3.start + 0.5, 0.6) * span(t, CH.c3.start + 0.5, END - 0.35, 0.3, 0.45);
    A.siteNode(K, 240, 640, 240, kA, { acc, letter: 'A', domain: 'situs-a.id' });
    const kB = rise(t, s0('c3s2') + 0.3, 0.55) * span(t, s0('c3s2') + 0.3, END - 0.35, 0.3, 0.45);
    A.siteNode(K, 240, 885, 240, kB, { acc, letter: 'B', domain: 'situs-b.id' });
    const kC = rise(t, s0('c3s2') + 0.55, 0.55) * span(t, s0('c3s2') + 0.55, END - 0.35, 0.3, 0.45);
    A.siteNode(K, 240, 1130, 240, kC, { acc, letter: 'C', domain: 'situs-c.id' });

    // tag lanes, revealed only as the sentence needs them
    const kF1 = rise(t, tCookie + 0.6, 0.5) * span(t, tCookie + 0.6, END - 0.5, 0.3, 0.4);
    A.flowPath(K, t, [375, 655], [668, 810], kF1, { acc, bow: -55, n: 2, speed: 0.42, head: false });
    const kF2 = rise(t, tSama + 0.4, 0.5) * span(t, tSama + 0.4, END - 0.5, 0.3, 0.4);
    A.flowPath(K, t, [375, 885], [668, 878], kF2, { acc, bow: -34, n: 2, speed: 0.42, head: false });
    const kF3 = rise(t, tSambung - 0.2, 0.5) * span(t, tSambung - 0.2, END - 0.5, 0.3, 0.4);
    A.flowPath(K, t, [375, 1125], [668, 942], kF3, { acc, bow: 46, n: 2, speed: 0.42, head: false });

    // the shared-trace stamp
    const kS = rise(t, tSambung - 0.1, 0.45) * span(t, tSambung - 0.1, tRibuan + 0.8);
    if (kS > 0.001) K.stamp('SATU JEJAK', 300, 495, 54, acc, kS, { rot: -0.11, text: acc });

    // the history count under the hub
    const kCap = rise(t, tRiwayat - 0.1, 0.45) * span(t, tRiwayat - 0.1, END - 0.45);
    if (kCap > 0.001) A.caps(K, 'RIWAYAT: 1.248 SITUS', 825, 1180, 26,
      `rgba(236,234,227,${(0.92 * kCap).toFixed(3)})`, { ls: 7, align: 'center' });
  }

  function over(t) {
    const a1 = s0('c3s1') + 0.05;
    const a2 = tSama - 0.15;
    const a3 = tSambung - 0.1;
    const a4 = tRibuan - 0.1;
    const a5 = tRiwayat - 0.1;
    pills(K, t, [
      { str: 'SITUS A', a: a1, b: a2 + 0.55, icon: 'globe', fill: acc },
      { str: 'TAG YANG SAMA', a: a2, b: a3 + 0.55, icon: 'hash', fill: acc },
      { str: 'JEJAK TERSAMBUNG', a: a3, b: a4 + 0.55, icon: 'cable', fill: acc },
      { str: 'RIBUAN SITUS', a: a4, b: a5 + 0.55, icon: 'grid', fill: acc },
      { str: 'RIWAYAT NYAMBUNG', a: a5, b: END - 0.5, icon: 'clock', fill: acc },
    ]);
  }

  return { draw, over };
}
