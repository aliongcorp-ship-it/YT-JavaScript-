// Chapter 4 — real risks: battery damage, copied data, unstable power, a busy shared port.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';

export function c4(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const tDisalin = wt('c4s2', 'disalin');
  const tStabil = wt('c4s3', 'stabil');
  const tRamai = wt('c4s4', 'ramai');
  const tTahu = wt('c4s5', 'tahu');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('thud', tDisalin + 0.3, { gain: 0.45 });
  K.ev('error', tStabil + 0.2, { gain: 0.4 });
  K.ev('tick', tRamai, { gain: 0.5 });
  K.ev('pop', tTahu - 0.1, { gain: 0.5 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 5);

    // phone left, bug right
    const kPh = rise(t, s0('c4s1') + 0.05, 0.6) * span(t, s0('c4s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.phone(K, 350, 800, 0.85, kPh, t, { rot: 0.03, warn: true });
    const kB = rise(t, tDisalin - 0.1, 0.55) * span(t, tDisalin - 0.1, END - 0.35, 0.35, 0.5);
    A.malwareBug(K, 750, 800, 0.9, kB, t);

    // data figure on the bottom band
    const k1 = rise(t, tDisalin - 0.1, 0.5) * span(t, tDisalin - 0.1, tStabil + 0.6);
    if (k1 > 0.001) {
      veil(K, 1075, 1372, k1);
      figure(K, 'FOTO + KONTAK', 'BISA DISALIN', W / 2, 1288, 100, acc, k1, {
        unitColor: 'rgba(236,234,227,0.8)',
      });
    }

    // unstable power stamp
    const kS = rise(t, tStabil - 0.1, 0.45) * span(t, tStabil - 0.1, tRamai + 0.6);
    if (kS > 0.001) K.stamp('DAYA TAK STABIL', 540, 480, 50, acc, kS, { rot: -0.1, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'BUKAN RUSAK', a: s0('c4s1') + 0.05, b: tDisalin + 0.4, icon: 'battery', fill: acc },
      { str: 'DATA DISALIN', a: tDisalin - 0.15, b: tStabil + 0.5, icon: 'download', fill: acc },
      { str: 'DAYA TAK STABIL', a: tStabil - 0.1, b: tRamai + 0.5, icon: 'bolt', fill: acc },
      { str: 'RAMAI', a: tRamai - 0.1, b: tTahu + 0.5, icon: 'walk', fill: acc },
      { str: 'TAK TAHU', a: tTahu - 0.1, b: END - 0.5, icon: 'eye', fill: acc },
    ]);
  }

  return { draw, over };
}
