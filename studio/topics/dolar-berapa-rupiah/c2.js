// Chapter 2 — the mechanism: The Fed raises, the dollar index runs, capital seeks the higher
// yield and the rupiah is pressed. The bank facade stands in the middle, the rate arrow and the
// DXY card flank it.
import { figure, veil, pills, spark } from './stage.js';
import * as A from './art.js';

export function c2(K) {
  const { W, CH, s0, wt, rise, span, prog } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const tAmerika = wt('c2s1', 'Amerika');
  const tFed = wt('c2s2', 'Fed');
  const tProy = wt('c2s3', '2027');
  const tDxy = wt('c2s4', '105,95');
  const tMek = wt('c2s5', 'dollar');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('thud', tAmerika + 0.3, { gain: 0.45 });
  K.ev('pop', tFed - 0.1, { gain: 0.55 });
  K.ev('tick', tProy, { gain: 0.5 });
  K.ev('ding', tDxy - 0.05, { gain: 0.5 });
  K.ev('pop', tMek - 0.1, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 720);
    A.dust(K, t, 12, 7);

    // the Federal Reserve facade rises on "Amerika"
    const kB = rise(t, s0('c2s1') + 0.05, 0.65) * span(t, s0('c2s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.glow(K, W / 2, 760, 520, acc, 0.12 * Math.min(1, kB * 1.4));
    A.fedBuilding(K, W / 2, 1155, 1.05, kB, t);

    // the rate arrow on the Fed sentence
    const kA = rise(t, tFed - 0.1, 0.5) * span(t, tFed - 0.1, tDxy - 0.3);
    A.rateArrow(K, 965, 745, 320, kA, acc);

    // DXY spark card on the index sentence
    const kS = rise(t, tDxy - 0.15, 0.5) * span(t, tDxy - 0.15, tMek + 1.4);
    if (kS > 0.001) {
      spark(K, 78, 880, 400, 230, kS, {
        label: 'DXY',
        sub: '105,95',
        color: acc,
        n: 11,
      });
    }

    // mechanism line: the yield gap pulls capital
    const kM = rise(t, tMek - 0.1, 0.5) * span(t, tMek - 0.1, END - 0.6);
    if (kM > 0.001) {
      A.glow(K, 540, 452, 300, acc, 0.24 * kM);
      A.caps(K, 'BUNGA AS LEBIH TINGGI — MODAL CARI YIELD', 540, 462, 30, '#ffffff', {
        align: 'center',
        weight: 800,
      });
    }

    // the index figure on the bottom band
    const k1 = rise(t, tDxy - 0.1, 0.5) * span(t, tDxy - 0.1, END - 0.9);
    if (k1 > 0.001) {
      veil(K, 1075, 1372, k1);
      figure(K, '105,95', 'INDEKS DOLLAR', W / 2, 1288, 140, acc, k1, {
        unitColor: 'rgba(236,234,227,0.8)',
      });
    }
  }

  function over(t) {
    pills(K, t, [
      { str: 'DI AMERIKA', a: s0('c2s1') + 0.05, b: tFed + 0.4, icon: 'globe', fill: acc },
      { str: 'THE FED NAIK', a: tFed - 0.15, b: tProy + 0.5, icon: 'bank', fill: acc },
      { str: 'PROYEKSI 2027', a: tProy - 0.1, b: tDxy + 0.5, icon: 'rocket', fill: acc },
      { str: 'DOLLAR INDEX', a: tDxy - 0.1, b: tMek + 0.8, icon: 'speed', fill: acc },
      { str: 'MEKANISME', a: tMek - 0.1, b: END - 0.5, icon: 'gear', fill: acc },
    ]);
  }

  return { draw, over };
}
