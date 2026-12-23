// Chapter 1 — the hook: a browser searching for shoes, ad cards dealing in from the side,
// the "not a coincidence" stamp, and the trace being sold.
import { pills } from './stage.js';
import * as A from './art.js';

export function c1(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const tKeb = wt('c1s2', 'kebetulan');
  const tCookie = wt('c1s3', 'cookie');
  const tJual = wt('c1s4', 'dijual');
  const tBong = wt('c1s5', 'bongkar');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tKeb - 0.1, { gain: 0.6 });
  K.ev('tick', tCookie - 0.05, { gain: 0.5 });
  K.ev('ding', tJual + 0.15, { gain: 0.45 });
  K.ev('click', tBong - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 3);
    A.glyphField(K, t, 3, 9);
    const kG = rise(t, CH.c1.start + 0.3, 0.8) * span(t, CH.c1.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 2);

    // the browser, searching for shoes — the hero from the opening
    const kB = rise(t, CH.c1.start + 0.5, 0.7) * span(t, CH.c1.start + 0.5, END - 0.35, 0.35, 0.5);
    A.browserWin(K, 755, 865, 470, kB, { acc, t, tab: 'toko-sepatu.id', query: 'sepatu lari' });

    // three ad cards deal in while s1 says "muncul di mana-mana"
    const a1 = s0('c1s1') + 0.7;
    const d1 = rise(t, a1, 0.55) * span(t, a1, END - 0.4, 0.3, 0.45);
    A.adCard(K, 255, 620, 330, d1, { acc, rot: -0.06, head: 'SEPATU LARI PRO' });
    const a2 = a1 + 0.25;
    const d2 = rise(t, a2, 0.55) * span(t, a2, END - 0.4, 0.3, 0.45);
    A.adCard(K, 305, 895, 330, d2, { acc, rot: 0.05, head: 'SEPATU DISKON' });
    const a3 = a1 + 0.5;
    const d3 = rise(t, a3, 0.55) * span(t, a3, END - 0.4, 0.3, 0.45);
    A.adCard(K, 255, 1165, 330, d3, { acc, rot: -0.04, head: 'SEPATU IMPOR' });

    // the trace leaving the browser and feeding the ads
    const kF = rise(t, tJual - 0.4, 0.5) * span(t, tJual - 0.4, END - 0.55, 0.3, 0.4);
    A.flowPath(K, t, [625, 1045], [435, 1010], kF, { acc, bow: 64, n: 2, speed: 0.45, head: false });

    // hook stamp
    const kS = rise(t, tKeb - 0.1, 0.45) * span(t, tKeb - 0.1, tCookie + 1.0);
    if (kS > 0.001) K.stamp('BUKAN KEBETULAN', 660, 505, 54, acc, kS, { rot: -0.12, text: acc });
  }

  function over(t) {
    const a1 = s0('c1s1') + 0.05;
    const a2 = tKeb - 0.15;
    const a3 = tCookie - 0.1;
    const a4 = tJual - 0.1;
    const a5 = tBong - 0.1;
    pills(K, t, [
      { str: 'BARU LIMA MENIT', a: a1, b: a2 + 0.55, icon: 'clock', fill: acc },
      { str: 'BUKAN MIKROFON', a: a2, b: a3 + 0.55, icon: 'mic', fill: acc },
      { str: 'JEJAK COOKIE', a: a3, b: a4 + 0.55, icon: 'disk', fill: acc },
      { str: 'DIJUAL PENGIKLAN', a: a4, b: a5 + 0.55, icon: 'coin', fill: acc },
      { str: 'KITA BONGKAR', a: a5, b: END - 0.5, icon: 'search', fill: acc },
    ]);
  }

  return { draw, over };
}
