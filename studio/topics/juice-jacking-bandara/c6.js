// Chapter 6 — takeaway: free is not always safe; choose your own power bank and comment.
import { pills, row } from './stage.js';
import * as A from './art.js';

export function c6(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const tGratis = wt('c6s1', 'gratis');
  const tKerugian = wt('c6s2', 'kerugian');
  const tPilih = wt('c6s3', 'power');
  const tKomen = wt('c6s5', 'komentar');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('error', tGratis + 0.2, { gain: 0.4 });
  K.ev('thud', tKerugian + 0.3, { gain: 0.4 });
  K.ev('ding', tPilih + 0.1, { gain: 0.5 });
  K.ev('pop', tKomen - 0.1, { gain: 0.55 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 17);

    // shield on top, power bank below
    const kSh = rise(t, CH.c6.start + 0.3, 0.6) * span(t, CH.c6.start + 0.3, END - 0.35, 0.35, 0.5);
    A.shieldTag(K, W / 2, 600, 1.0, kSh, 'PILIH SENDIRI', acc);
    const kPb = rise(t, tPilih - 0.1, 0.55) * span(t, tPilih - 0.1, END - 0.35, 0.35, 0.5);
    A.powerBank(K, W / 2, 900, 0.9, kPb, t);
  }

  function over(t) {
    // comment call at the bottom
    const k4 = rise(t, tKomen - 0.1, 0.5) * span(t, tKomen - 0.1, END - 0.55);
    if (k4 > 0.001) {
      row(K, 150, 1252, 780, k4, {
        h: 120,
        icon: 'comment',
        title: 'TULIS DI KOMENTAR',
        sub: 'pernah lihat charger mencurigakan?',
        color: acc,
      });
    }

    pills(K, t, [
      { str: 'GRATIS?', a: s0('c6s1') + 0.05, b: tKerugian + 0.4, icon: 'cross', fill: acc },
      { str: 'KERUGIAN', a: tKerugian - 0.15, b: tPilih + 0.5, icon: 'bang', fill: acc },
      { str: 'PILIH SENDIRI', a: tPilih - 0.1, b: tKomen + 0.5, icon: 'shield', fill: acc },
      { str: 'KOMENTAR', a: tKomen - 0.1, b: END - 0.5, icon: 'comment', fill: acc },
    ]);
  }

  return { draw, over };
}
