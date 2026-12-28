// Chapter 6 — the summary and the close: four steps in a row, a warning beat for a forced 4K, then
// the channel card. Steps on top, the card in the middle, the two reference rates at the bottom.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';
import * as A2 from './art2.js';
import { PAPER } from './look.js';

export function c6(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const END = ch.end;
  const tLangkah = s0('c6s2') + 0.05;
  const tPatok = wt('c6s3', '25Mbps');
  const tPaksa = s0('c6s4') + 0.05;
  const tCta = s0('c6s5') + 0.05;

  K.ev('whoosh', 0.3, { gain: 0.4 });
  K.ev('pop', tLangkah, { gain: 0.45 });
  K.ev('tick', tPatok, { gain: 0.4 });
  K.ev('error', tPaksa, { gain: 0.35 });
  K.ev('chime', tCta, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 16, 23);

    // the four steps of the whole video
    const kSteps = rise(t, tLangkah, 0.6) * span(t, tLangkah, END - 0.4, 0.35, 0.5);
    A2.stepFlow(K, W / 2, 700, kSteps, { color: acc, gap: 250, caption: 'POTONG, SIMPAN, TEBAK, KIRIM' });

    // the warning beat: a forced 4K on a thin line
    const kWarn = rise(t, tPaksa, 0.4) * span(t, tPaksa, tCta - 0.15);
    if (kWarn > 0.002) {
      A.spinner(K, W / 2, 1010, 80, t, kWarn, { color: acc });
      A.chip(K, W / 2, 1120, '4K DI SINYAL 4G', kWarn, { align: 'center', size: 22, color: acc, stroke: K.rgba(acc, 0.5) });
    }

    // the channel card
    const kCard = rise(t, tCta, 0.5) * span(t, tCta, END - 0.4);
    if (kCard > 0.002) {
      A.panel(K, 220, 900, 640, 220, kCard, { r: 24, accent: acc });
      K.disp('JavaScript-28', W / 2, 1000, 62, acc, { align: 'center', weight: 800, alpha: clamp(kCard) });
      K.mono('TEKNOLOGI TANPA RIBET', W / 2, 1062, 24, PAPER, { align: 'center', ls: 4, alpha: clamp(kCard) });
    }

    // the two reference rates
    const k1 = rise(t, tPatok - 0.1, 0.5) * span(t, tPatok - 0.1, END - 0.7);
    if (k1 > 0.002) {
      veil(K, 1210, 1372, k1);
      figure(K, '25', 'MBPS UNTUK 4K', W / 2, 1300, 120, acc, k1, { unitColor: 'rgba(232,238,245,0.8)' });
    }
  }

  function over(t) {
    pills(K, t, [
      { str: 'RINGKASAN', a: s0('c6s1') + 0.05, b: tLangkah + 0.4, icon: 'book', fill: acc },
      { str: 'EMPAT LANGKAH', a: tLangkah - 0.1, b: tPatok + 0.5, icon: 'gear', fill: acc },
      { str: 'PATOKAN', a: tPatok - 0.1, b: tPaksa + 0.5, icon: 'speed', fill: acc },
      { str: 'JANGAN MAKSA', a: tPaksa - 0.1, b: tCta + 0.4, icon: 'cross', fill: acc },
      { str: 'JAVASCRIPT-28', a: tCta - 0.1, b: END - 0.5, icon: 'comment', fill: acc },
    ]);
  }

  return { draw, over };
}
