// Chapter 2 — one cable, two lanes: power (5 volt) versus data (photos, contacts, files).
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';

export function c2(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const tVolt = wt('c2s2', '5 volt');
  const tData = wt('c2s3', 'data');
  const tPercaya = wt('c2s4', 'tepercaya');
  const tPenyerang = wt('c2s5', 'penyerang');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tVolt - 0.1, { gain: 0.55 });
  K.ev('tick', tData, { gain: 0.5 });
  K.ev('ding', tPercaya + 0.2, { gain: 0.45 });
  K.ev('error', tPenyerang + 0.3, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.dust(K, t, 12, 7);

    // the two-lane card is the hero of this chapter
    const kL = rise(t, s0('c2s1') + 0.05, 0.6) * span(t, s0('c2s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.splitLanes(K, W / 2, 800, 880, 520, kL, t);

    // the 5 volt figure on the bottom band
    const k1 = rise(t, tVolt - 0.1, 0.5) * span(t, tVolt - 0.1, tData + 0.6);
    if (k1 > 0.001) {
      veil(K, 1075, 1372, k1);
      figure(K, '5 VOLT', 'LISTRIK', W / 2, 1288, 120, acc, k1, {
        unitColor: 'rgba(236,234,227,0.8)',
      });
    }

    // trust stamp while the phone trusts the cable
    const kS = rise(t, tPercaya - 0.1, 0.45) * span(t, tPercaya - 0.1, tPenyerang - 0.3);
    if (kS > 0.001) K.stamp('DIPERCAYA', 540, 480, 54, '#ffffff', kS, { rot: -0.1, text: '#ffffff' });
  }

  function over(t) {
    pills(K, t, [
      { str: 'DUA JALUR', a: s0('c2s1') + 0.05, b: tVolt + 0.4, icon: 'cable', fill: acc },
      { str: 'LISTRIK 5 VOLT', a: tVolt - 0.15, b: tData + 0.5, icon: 'bolt', fill: acc },
      { str: 'JALUR DATA', a: tData - 0.1, b: tPercaya + 0.5, icon: 'download', fill: acc },
      { str: 'DIPERCAYA', a: tPercaya - 0.1, b: tPenyerang + 0.5, icon: 'check', fill: acc },
      { str: 'PENYAMAR', a: tPenyerang - 0.1, b: END - 0.5, icon: 'eye', fill: acc },
    ]);
  }

  return { draw, over };
}
