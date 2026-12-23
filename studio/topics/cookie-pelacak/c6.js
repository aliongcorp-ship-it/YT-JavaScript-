// Chapter 6 — recap: a clean browser, the crumb trail swept away while "tepat sasaran"
// is spoken, then the two CTA rows.
import { pills, row } from './stage.js';
import * as A from './art.js';

export function c6(K) {
  const { CH, s0, wt, rise, span, prog } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const tIngat = wt('c6s1', 'ingatan');
  const tJual = wt('c6s2', 'dijual');
  const tSas = wt('c6s3', 'sasaran');
  const tBagi = wt('c6s4', 'wawasanmu');
  const tIkuti = wt('c6s5', 'Ikuti');
  const END = ch.end;

  K.ev('whoosh', CH.c6.start + 0.15, { gain: 0.45 });
  K.ev('pop', tIngat - 0.1, { gain: 0.55 });
  K.ev('tick', tJual + 0.05, { gain: 0.5 });
  K.ev('ding', tSas + 0.1, { gain: 0.45 });
  K.ev('click', tBagi - 0.05, { gain: 0.4 });
  K.ev('click', tIkuti - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 19);
    A.glyphField(K, t, 12, 9);
    const kG = rise(t, CH.c6.start + 0.3, 0.8) * span(t, CH.c6.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 12);

    // the clean browser — hero from the opening
    const kB = rise(t, CH.c6.start + 0.5, 0.7) * span(t, CH.c6.start + 0.5, END - 0.5, 0.35, 0.5);
    A.browserWin(K, 540, 745, 440, kB, {
      acc, t, tab: 'bersih.id', url: 'bersih.id/izin', query: 'izin cookie',
    });

    // the crumb trail builds through s1–s2, then the sweep clears it during s3
    const kT = rise(t, s0('c6s1') + 0.6, 1.2) * span(t, s0('c6s1') + 0.6, END - 0.55, 0.3, 0.45);
    const gone = prog(t, tSas - 0.1, tSas + 1.3);
    A.trailCrumbs(K, 175, 905, 1010, kT, { acc, t, gone });
  }

  function over(t) {
    // s1–s3 pills, then the CTA rows take the stage
    const a1 = s0('c6s1') + 0.05;
    const a2 = tJual - 0.15;
    const a3 = tSas - 0.1;
    pills(K, t, [
      { str: 'INGATAN SITUS', a: a1, b: a2 + 0.55, icon: 'disk', fill: acc },
      { str: 'PROFIL DIJUAL', a: a2, b: a3 + 0.55, icon: 'coin', fill: acc },
      { str: 'TEPAT SASARAN', a: a3, b: tBagi - 0.4, icon: 'search', fill: acc },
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
