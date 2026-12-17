// Chapter 3 — the defence: Bank Indonesia raises the rate five times (the staircase), keeps the
// yield spread alive (the bars) and the shield carries the new 6,25%.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';

export function c3(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const tDiam = wt('c3s1', 'diam');
  const tNaik = wt('c3s2', '6,25');
  const tTot = wt('c3s3', '150');
  const tSusut = wt('c3s5', '175');
  const END = ch.end;

  const STEPS = [
    { v: 4.75, m: 'DES 25' },
    { v: 5.25, m: 'MEI' },
    { v: 5.5, m: 'JUN' },
    { v: 5.75, m: 'JUN' },
    { v: 6.0, m: 'NOV' },
    { v: 6.25, m: 'DES' },
  ];

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tNaik - 0.1, { gain: 0.55 });
  K.ev('tick', tTot - 0.05, { gain: 0.5 });
  K.ev('ding', tTot + 0.5, { gain: 0.4 });
  K.ev('thud', tSusut + 0.4, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 740);
    A.dust(K, t, 12, 11);

    // the staircase of five rises
    const kSt = rise(t, s0('c3s2') - 0.15, 0.6) * span(t, s0('c3s2') - 0.15, END - 0.35, 0.35, 0.5);
    A.staircase(K, W / 2, 1080, 950, 440, kSt, STEPS, acc);

    // shield with the new rate, up right, while the rate is being told
    const kSh = rise(t, s0('c3s1') + 0.15, 0.5) * span(t, s0('c3s1') + 0.15, tTot + 1.6);
    A.shieldTag(K, 872, 520, 1.0, kSh, '6,25%', acc);

    // the spread bars arrive with "175"
    const kSp = rise(t, tSusut - 0.15, 0.55) * span(t, tSusut - 0.15, END - 0.6);
    if (kSp > 0.001) A.spreadBars(K, 96, 468, 470, kSp, acc, { labelA: 'DULU', labelB: 'SEKARANG' });

    // total basis points figure
    const k1 = rise(t, tTot - 0.1, 0.5) * span(t, tTot - 0.1, tSusut - 0.35);
    if (k1 > 0.001) {
      veil(K, 1075, 1372, k1);
      figure(K, '150', 'BASIS POIN', W / 2, 1288, 150, acc, k1, {
        unitColor: 'rgba(236,234,227,0.8)',
      });
    }

    // shrinking spread stamp
    const kS = rise(t, tSusut - 0.1, 0.45) * span(t, tSusut - 0.1, END - 0.7);
    if (kS > 0.001) K.stamp('MENYUSUT', 806, 940, 56, acc, kS, { rot: -0.12, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'TIDAK DIAM', a: s0('c3s1') + 0.05, b: tNaik + 0.4, icon: 'bank', fill: acc },
      { str: '5 KALI NAIK', a: tNaik - 0.15, b: tTot + 0.6, icon: 'bolt', fill: acc },
      { str: 'TOTAL 150', a: tTot - 0.1, b: s0('c3s4') + 0.5, icon: 'list', fill: acc },
      { str: 'SELISIH BUNGA', a: s0('c3s4') - 0.1, b: tSusut + 0.6, icon: 'layers', fill: acc },
      { str: 'MENYUSUT', a: tSusut - 0.1, b: END - 0.5, icon: 'cross', fill: acc },
    ]);
  }

  return { draw, over };
}
