// Chapter 6 — the takeaway: the balance sways (the dollar side hangs higher), the fundamentals
// sit in two cards, the Fed is the one to watch, and the comment call closes the video.
import { pills, stat, row } from './stage.js';
import * as A from './art.js';

export function c6(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const tPanik = wt('c6s1', 'Panik');
  const tUndv = wt('c6s2', 'undervalue');
  const tFund = wt('c6s3', '3');
  const tFed27 = wt('c6s4', '2027');
  const tSek = wt('c6s5', 'sekarang');
  const tKomen = wt('c6s6', 'komentar');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tUndv - 0.1, { gain: 0.55 });
  K.ev('ding', tFund + 0.2, { gain: 0.5 });
  K.ev('tick', tFed27, { gain: 0.5 });
  K.ev('click', tSek - 0.05, { gain: 0.4 });
  K.ev('pop', tKomen - 0.1, { gain: 0.55 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 17);

    // the balance scale sways gently; the dollar side hangs higher
    const kSc = rise(t, CH.c6.start + 0.3, 0.6) * span(t, CH.c6.start + 0.3, END - 0.35, 0.35, 0.5);
    A.balanceScale(K, 345, 770, 0.88, kSc, t);

    // the undervalue stamp while BI's judgement is told
    const kSt = rise(t, tUndv - 0.1, 0.45) * span(t, tUndv - 0.1, tFund - 0.35);
    if (kSt > 0.001) K.stamp('UNDVALUE', 770, 500, 60, acc, kSt, { rot: -0.13, text: acc });
  }

  function over(t) {
    // two fundamental cards on the right, staggered on the sentence
    const k1 = rise(t, tFund - 0.1, 0.5) * span(t, tFund - 0.1, END - 1.6);
    if (k1 > 0.001) {
      stat(K, 660, 540, 360, 260, k1, {
        icon: 'wave',
        value: '3,01%',
        label: 'INFLASI NOV',
        label2: 'TERKENDALI',
        color: acc,
        vSize: 96,
      });
    }
    const k2 = rise(t, tFund + 0.35, 0.5) * span(t, tFund + 0.35, END - 1.3);
    if (k2 > 0.001) {
      stat(K, 660, 825, 360, 260, k2, {
        icon: 'bank',
        value: '6,25%',
        label: 'BI RATE',
        label2: 'SUDAH NAIK',
        color: acc,
        vSize: 96,
      });
    }
    // the one to watch
    const k3 = rise(t, tFed27 - 0.1, 0.5) * span(t, tFed27 - 0.1, tKomen + 0.6);
    if (k3 > 0.001) {
      row(K, 660, 1110, 360, k3, {
        h: 120,
        icon: 'bell',
        title: 'THE FED 2027',
        sub: 'masih agresif',
        color: '#f0a33c',
      });
    }
    // the comment call
    const k4 = rise(t, tKomen - 0.1, 0.5) * span(t, tKomen - 0.1, END - 0.55);
    if (k4 > 0.001) {
      row(K, 150, 1252, 780, k4, {
        h: 120,
        icon: 'comment',
        title: 'TULIS DI KOMENTAR',
        sub: '1 dolar berapa rupiah hari ini?',
        color: acc,
      });
    }

    pills(K, t, [
      { str: 'PANIK?', a: s0('c6s1') + 0.05, b: tUndv + 0.4, icon: 'cross', fill: acc },
      { str: 'UNDVALUE', a: tUndv - 0.15, b: tFund + 0.5, icon: 'eye', fill: acc },
      { str: 'FUNDAMENTAL', a: tFund - 0.1, b: tFed27 + 0.5, icon: 'shield', fill: acc },
      { str: 'AWASI THE FED', a: tFed27 - 0.1, b: tSek + 0.5, icon: 'bell', fill: acc },
      { str: 'RENCANAKAN', a: tSek - 0.1, b: tKomen + 0.5, icon: 'calendar', fill: acc },
      { str: 'KOMENTAR', a: tKomen - 0.1, b: END - 0.5, icon: 'comment', fill: acc },
    ]);
  }

  return { draw, over };
}
