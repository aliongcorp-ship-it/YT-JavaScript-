// Chapter 4 — the impact: the basket of imported goods, the receipt that keeps growing, the
// inflation figure and the floating-rate house.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';

export function c4(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const tHarga = wt('c4s1', 'harga');
  const tImpor = wt('c4s2', 'laptop');
  const tInflasi = wt('c4s3', '3,01');
  const tKpr = wt('c4s4', 'KPR');
  const tCicil = wt('c4s5', 'cicilan');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tImpor - 0.1, { gain: 0.5 });
  K.ev('ding', tInflasi + 0.1, { gain: 0.5 });
  K.ev('tick', tKpr, { gain: 0.5 });
  K.ev('thud', tCicil + 0.3, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 780);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 5);

    // the basket with imported goods and swaying price tags
    const kB = rise(t, s0('c4s1') - 0.1, 0.6) * span(t, s0('c4s1') - 0.1, END - 0.35, 0.35, 0.5);
    A.basket(K, 355, 1010, 1.12, kB, t);

    // the receipt grows row by row
    const kR = rise(t, s0('c4s2') - 0.1, 0.55) * span(t, s0('c4s2') - 0.1, tKpr - 0.3);
    A.receipt(K, 800, 560, 400, kR, t);

    // the house with its percent badge on the KPR sentence
    const kH = rise(t, tKpr - 0.1, 0.5) * span(t, tKpr - 0.1, END - 0.6);
    A.housePct(K, 850, 810, 1.0, kH, '#f0a33c');

    // inflation figure on the bottom band
    const k1 = rise(t, s0('c4s3') - 0.1, 0.5) * span(t, s0('c4s3') - 0.1, tKpr - 0.35);
    if (k1 > 0.001) {
      veil(K, 1075, 1372, k1);
      figure(K, '3,01%', 'INFLASI NOV', W / 2, 1288, 140, acc, k1, {
        unitColor: 'rgba(236,234,227,0.8)',
      });
    }

    // the cicilan note: the cost of a floating loan
    const kC = rise(t, s0('c4s5') - 0.1, 0.5) * span(t, s0('c4s5') - 0.1, END - 0.6);
    if (kC > 0.001) {
      veil(K, 1075, 1372, kC);
      figure(K, '11–13,5%', 'BUNGA KPR', W / 2, 1288, 116, '#ffffff', kC, {
        unitColor: acc,
      });
    }
  }

  function over(t) {
    pills(K, t, [
      { str: 'BUAT KITA', a: s0('c4s1') + 0.05, b: tImpor + 0.4, icon: 'walk', fill: acc },
      { str: 'BARANG IMPOR', a: tImpor - 0.15, b: tInflasi + 0.5, icon: 'box', fill: acc },
      { str: 'INFLASI', a: tInflasi - 0.1, b: tKpr + 0.5, icon: 'wave', fill: acc },
      { str: 'KPR NAIK', a: tKpr - 0.1, b: tCicil + 0.6, icon: 'door', fill: acc },
      { str: 'CICILAN BERAT', a: tCicil - 0.1, b: END - 0.5, icon: 'cross', fill: acc },
    ]);
  }

  return { draw, over };
}
