// Chapter 6 — the takeaway: the API hub with orbiting services, request/response lanes,
// floating app tiles, and two callout rows (share / follow) closing the video.
import { pills, row } from './stage.js';
import * as A from './art.js';

export function c6(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const tStruk = wt('c6s2', 'terstruktur');
  const tIkon = wt('c6s3', 'ikon');
  const tBagi = wt('c6s4', 'bagikan');
  const tIkuti = wt('c6s5', 'Ikuti');
  const END = ch.end;

  K.ev('whoosh', CH.c6.start + 0.15, { gain: 0.45 });
  K.ev('pop', s0('c6s2') - 0.15, { gain: 0.6 });
  K.ev('tick', tStruk, { gain: 0.5 });
  K.ev('ding', tIkon + 0.2, { gain: 0.45 });
  K.ev('click', tBagi - 0.05, { gain: 0.4 });
  K.ev('pop', tIkuti - 0.1, { gain: 0.55 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 19);
    A.glyphField(K, t, 7, 9);

    // request/response lanes crossing behind the hub
    const kF = rise(t, tStruk - 0.25, 0.55) * span(t, tStruk - 0.25, END - 0.4, 0.3, 0.45);
    A.flowPath(K, t, [245, 775], [835, 775], kF, { acc, bow: -115, n: 3, speed: 0.4 });
    A.flowPath(K, t, [835, 880], [245, 880], kF, { acc, bow: 115, n: 3, speed: 0.35, reverse: true, head: false });

    // the hub
    const kH = rise(t, 0.5, 0.7) * span(t, 0.5, END - 0.35, 0.35, 0.5);
    A.hub(K, 540, 800, 165, kH, t, { acc, sats: 5 });

    // the services around it
    const kT1 = rise(t, s0('c6s1') + 0.6, 0.55) * span(t, s0('c6s1') + 0.6, END - 0.35, 0.3, 0.45);
    A.appTile(K, 250, 560, 140, kT1, { acc, t, phase: 0.4, icon: 'phone' });
    const kT2 = rise(t, tStruk - 0.1, 0.55) * span(t, tStruk - 0.1, END - 0.35, 0.3, 0.45);
    A.appTile(K, 835, 565, 140, kT2, { acc, t, phase: 2.4, icon: 'comment' });
    const kT3 = rise(t, tIkon - 0.1, 0.55) * span(t, tIkon - 0.1, END - 0.35, 0.3, 0.45);
    A.appTile(K, 245, 1045, 136, kT3, { acc, t, phase: 4.0, icon: 'search' });
    const kT4 = rise(t, tBagi - 0.3, 0.55) * span(t, tBagi - 0.3, END - 0.35, 0.3, 0.45);
    A.appTile(K, 840, 1045, 136, kT4, { acc, t, phase: 5.6, icon: 'box' });
  }

  function over(t) {
    // the two closing callouts as rows, staggered on their sentences
    const kR1 = rise(t, tBagi - 0.1, 0.5) * span(t, tBagi - 0.1, tIkuti - 0.35, 0.3, 0.4);
    if (kR1 > 0.001) {
      row(K, 150, 1128, 780, kR1, {
        h: 110,
        icon: 'comment',
        title: 'BAGIKAN KE TEMAN',
        sub: 'bantu teman yang penasaran',
        color: acc,
      });
    }
    const kR2 = rise(t, tIkuti - 0.1, 0.5) * span(t, tIkuti - 0.1, END - 0.5, 0.3, 0.4);
    if (kR2 > 0.001) {
      row(K, 150, 1254, 780, kR2, {
        h: 110,
        icon: 'bell',
        title: 'IKUTI JAVASCRIPT-28',
        sub: 'penjelasan teknologi lugas',
        color: acc,
      });
    }

    pills(K, t, [
      { str: 'CARA APLIKASI BICARA', a: s0('c6s1') + 0.05, b: s0('c6s2') + 0.45, icon: 'layers', fill: acc },
      { str: 'REQUEST, PROSES, RESPONSE', a: s0('c6s2') - 0.1, b: tIkon + 0.4, icon: 'wave', fill: acc },
      { str: 'TIAP KETUKAN LAYAR', a: tIkon - 0.15, b: tBagi - 0.4, icon: 'phone', fill: acc },
    ]);
  }

  return { draw, over };
}
