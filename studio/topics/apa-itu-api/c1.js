// Chapter 1 — the hook: a food app on the phone, floating app tiles feeding it, and the name
// of the thing (API) stamped while it is spoken.
import { pills } from './stage.js';
import * as A from './art.js';

export function c1(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const tTahu = wt('c1s2', 'tahu');
  const tAPI = wt('c1s3', 'API');
  const tBongkar = wt('c1s5', 'bongkar');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tAPI - 0.15, { gain: 0.6 });
  K.ev('tick', tTahu - 0.05, { gain: 0.5 });
  K.ev('ding', tBongkar + 0.1, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 3);
    A.glyphField(K, t, 3, 9);

    // the phone with a live app UI, in from the opening
    const kP = rise(t, 0.45, 0.7) * span(t, 0.45, END - 0.35, 0.35, 0.5);
    A.phoneUI(K, 735, 845, 395, kP, { acc, t, title: 'Menu hari ini', rows: ['Nasi goreng', 'Es teh', 'Sate ayam'] });

    // floating app tiles feeding the phone
    const kT1 = rise(t, 0.95, 0.55) * span(t, 0.95, END - 0.35, 0.3, 0.45);
    A.appTile(K, 250, 615, 140, kT1, { acc, t, phase: 0, icon: 'comment' });
    const kT2 = rise(t, tTahu - 0.45, 0.55) * span(t, tTahu - 0.45, END - 0.35, 0.3, 0.45);
    A.appTile(K, 165, 870, 130, kT2, { acc, t, phase: 2.1, icon: 'search' });
    const kT3 = rise(t, tAPI - 0.35, 0.55) * span(t, tAPI - 0.35, END - 0.35, 0.3, 0.45);
    A.appTile(K, 305, 1085, 136, kT3, { acc, t, phase: 4.2, icon: 'box' });

    // packet flows from the tiles into the phone
    const kF1 = rise(t, tTahu, 0.5) * span(t, tTahu, END - 0.5, 0.3, 0.45);
    A.flowPath(K, t, [335, 640], [545, 760], kF1, { acc, bow: -55, n: 2, speed: 0.42 });
    const kF2 = rise(t, tAPI, 0.5) * span(t, tAPI, END - 0.5, 0.3, 0.45);
    A.flowPath(K, t, [380, 1065], [575, 975], kF2, { acc, bow: 60, n: 2, speed: 0.36 });

    // the name of the thing, stamped while it is spoken
    const kS = rise(t, tAPI - 0.1, 0.45) * span(t, tAPI - 0.1, tBongkar + 1.2);
    if (kS > 0.001) K.stamp('API!', 285, 520, 88, acc, kS, { rot: -0.14, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'DI BALIK LAYAR', a: s0('c1s1') + 0.05, b: tTahu + 0.55, icon: 'phone', fill: acc },
      { str: 'SATU PERTANYAAN', a: tTahu - 0.15, b: tAPI + 0.55, icon: 'search', fill: acc },
      { str: 'TULANG PUNGGUNG', a: tAPI - 0.1, b: s0('c1s4') + 0.55, icon: 'layers', fill: acc },
      { str: 'DATA DARI PIHAK LAIN', a: s0('c1s4') - 0.1, b: tBongkar + 0.55, icon: 'wave', fill: acc },
      { str: 'KITA BONGKAR', a: tBongkar - 0.1, b: END - 0.5, icon: 'book', fill: acc },
    ]);
  }

  return { draw, over };
}
