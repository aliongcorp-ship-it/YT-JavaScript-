// Chapter 6 — the recap: one shield where both edges meet, the courier crossing both ways,
// one readable confirmation, then the CTA rows.
import { pills, row } from './stage.js';
import * as A from './art.js';

export function c6(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const tKurir = wt('c6s2', 'kurir');
  const tCentang = wt('c6s3', 'centang');
  const tBagi = wt('c6s4', 'bagikan');
  const tIkuti = wt('c6s5', 'Ikuti');
  const END = ch.end;

  K.ev('whoosh', CH.c6.start + 0.15, { gain: 0.45 });
  K.ev('pop', tKurir - 0.1, { gain: 0.55 });
  K.ev('tick', tCentang - 0.05, { gain: 0.5 });
  K.ev('ding', tBagi + 0.1, { gain: 0.45 });
  K.ev('click', tIkuti - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 19);
    A.glyphField(K, t, 12, 9);
    const kG = rise(t, CH.c6.start + 0.3, 0.8) * span(t, CH.c6.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 12);

    // both edges crossing the wire, behind the shield
    const kF = rise(t, tKurir - 0.35, 0.55) * span(t, tKurir - 0.35, END - 0.6, 0.3, 0.45);
    A.flowPath(K, t, [230, 565], [855, 565], kF, { acc, bow: -115, n: 3, speed: 0.4, head: false });
    A.flowPath(K, t, [855, 995], [230, 995], kF, { acc, bow: 115, n: 3, speed: 0.4, reverse: true, head: false });

    // the shield — both ends meeting in one place
    const kS = rise(t, CH.c6.start + 0.5, 0.7) * span(t, CH.c6.start + 0.5, END - 0.5, 0.35, 0.5);
    A.shieldPlate(K, 540, 775, 470, kS, { acc, t });

    // one readable confirmation bubble
    const kB = rise(t, tCentang - 0.1, 0.55) * span(t, tCentang - 0.1, tBagi - 0.45, 0.3, 0.4);
    A.chatBubble(K, 865, 1105, 300, kB, { acc, dir: 'out', ticks: 2, time: '10:04' });
  }

  function over(t) {
    // s1–s3 pills, then the CTA rows take the stage
    const a1 = s0('c6s1') + 0.05;
    const a2 = tKurir - 0.15;
    const a3 = tCentang - 0.1;
    pills(K, t, [
      { str: 'END-TO-END', a: a1, b: a2 + 0.55, icon: 'lock', fill: acc },
      { str: 'KEDUA UJUNG', a: a2, b: a3 + 0.55, icon: 'box', fill: acc },
      { str: 'SATU YANG BACA', a: a3, b: tBagi - 0.4, icon: 'check', fill: acc },
    ]);

    const kR1 = rise(t, tBagi - 0.1, 0.55) * span(t, tBagi - 0.1, tIkuti - 0.35, 0.3, 0.4);
    if (kR1 > 0.001) {
      row(K, 150, 1128, 780, kR1, {
        h: 110,
        icon: 'comment',
        title: 'BAGIKAN KE TEMANMU',
        sub: 'bantu teman yang penasaran',
        color: acc,
      });
    }
    const kR2 = rise(t, tIkuti - 0.1, 0.55) * span(t, tIkuti - 0.1, END - 0.5, 0.3, 0.4);
    if (kR2 > 0.001) {
      row(K, 150, 1254, 780, kR2, {
        h: 110,
        icon: 'bell',
        title: 'IKUTI JAVASCRIPT-28',
        sub: 'penjelasan teknologi lugas',
        color: acc,
      });
    }
  }

  return { draw, over };
}
