// Chapter 1 — the hook: one dollar, one record number. The bill rises, the rupiah fan presses
// in, and the two numbers of the story (today vs a year ago) take the bottom band.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';

export function c1(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const tNum = wt('c1s2', 'Rp18.438');
  const tFig = s0('c1s2') - 0.1;
  const tRekor = wt('c1s3', 'rekor');
  const tLama = wt('c1s4', 'Rp16.685');
  const tPersen = wt('c1s4', '10,5');
  const tBahas = wt('c1s5', 'dampaknya');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tNum - 0.1, { gain: 0.6 });
  K.ev('ding', tRekor + 0.15, { gain: 0.45 });
  K.ev('tick', tLama, { gain: 0.5 });
  K.ev('thud', tPersen + 0.5, { gain: 0.35 });
  K.ev('click', tBahas - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 3);

    // the dollar is there from the opening, then lifts into place on the record sentence
    const kD = rise(t, 0.35, 0.6) * span(t, 0.35, END - 0.35, 0.35, 0.5);
    const fy = Math.sin(t * 0.8) * 10;
    const lift = 64 * (1 - rise(t, tFig, 0.6));
    A.dollarBill(K, 350, 690 + fy + lift, 480, -0.055 + Math.sin(t * 0.6 + 1) * 0.02, kD);

    // the rupiah fan settles in from the right
    const kR = rise(t, tFig, 0.6) * span(t, tFig, END - 0.35, 0.35, 0.5);
    A.rupiahFan(K, 750, 985 - fy * 0.6, 430, kR);

    // big figures on the bottom band
    const k1 = rise(t, tFig, 0.5) * span(t, tFig, tLama - 0.25);
    if (k1 > 0.001) {
      veil(K, 1075, 1372, k1);
      figure(K, 'Rp18.438', '', W / 2, 1288, 156, acc, k1);
    }
    const k2 = rise(t, tLama - 0.1, 0.5) * span(t, tLama - 0.1, END - 0.6);
    if (k2 > 0.001) {
      veil(K, 1075, 1372, k2);
      figure(K, 'Rp16.685', 'SETAHUN LALU', W / 2, 1288, 112, '#ffffff', k2, {
        unitColor: 'rgba(236,234,227,0.8)',
      });
    }

    // the record stamp
    const kS = rise(t, tRekor - 0.1, 0.45) * span(t, tRekor - 0.1, tLama - 0.35);
    if (kS > 0.001) K.stamp('REKOR!', 838, 520, 66, acc, kS, { rot: -0.15, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'PERTANYAAN', a: s0('c1s1') + 0.05, b: tNum + 0.4, icon: 'search', fill: acc },
      { str: 'HARI INI', a: tNum - 0.15, b: tRekor + 0.6, icon: 'clock', fill: acc },
      { str: 'REKOR SEJARAH', a: tRekor - 0.1, b: tLama + 0.5, icon: 'bolt', fill: acc },
      { str: 'SETAHUN LALU', a: tLama - 0.1, b: tPersen + 1.4, icon: 'calendar', fill: acc },
      { str: 'KITA BAHAS', a: tBahas - 0.1, b: END - 0.5, icon: 'book', fill: acc },
    ]);
  }

  return { draw, over };
}
