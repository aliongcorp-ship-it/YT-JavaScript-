// Chapter 4 — the server sees only garbage: a garbled cipher card out of the server rack,
// the eavesdropper's blind eye, and the crack-time stamp.
import { pills } from './stage.js';
import * as A from './art.js';

export function c4(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const tAcak = wt('c4s1', 'acak');
  const tArti = wt('c4s2', 'arti');
  const tSadap = wt('c4s3', 'menangkap');
  const tTahun = wt('c4s4', 'tahun');
  const tButa = wt('c4s5', 'buta');
  const END = ch.end;

  K.ev('whoosh', CH.c4.start + 0.15, { gain: 0.45 });
  K.ev('pop', tAcak - 0.1, { gain: 0.6 });
  K.ev('tick', tArti + 0.05, { gain: 0.5 });
  K.ev('error', tSadap + 0.15, { gain: 0.4 });
  K.ev('ding', tTahun + 0.2, { gain: 0.45 });
  K.ev('thud', tButa - 0.05, { gain: 0.5 });

  const plain = ['Pesanmu hari ini', 'jam 9 lewat 41', 'sampai ke temanmu'];

  function draw(t) {
    A.bg(K, acc, 750);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 13);
    A.glyphField(K, t, 8, 8);
    const kG = rise(t, CH.c4.start + 0.3, 0.8) * span(t, CH.c4.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 8);

    // the server rack — on stage from the opening
    const kR = rise(t, CH.c4.start + 0.5, 0.65) * span(t, CH.c4.start + 0.5, END - 0.35, 0.35, 0.5);
    A.serverRack(K, 295, 780, 340, kR, { acc, t });

    // the garbled message leaving it
    const kC = rise(t, tAcak - 0.1, 0.6) * span(t, tAcak - 0.1, END - 0.4, 0.3, 0.45);
    A.cipherCard(K, 745, 620, 480, kC, { acc, t, plain, reveal: 0 });

    // the packet crossing the wire — already ciphertext
    const kF = rise(t, tAcak + 0.5, 0.5) * span(t, tAcak + 0.5, END - 0.55, 0.3, 0.4);
    A.flowPath(K, t, [345, 545], [560, 510], kF, { acc, bow: -65, n: 2, speed: 0.4, head: false });

    // the eavesdropper's eye, crossed out
    const kE = rise(t, tArti - 0.1, 0.55) * span(t, tArti - 0.1, END - 0.4, 0.3, 0.45);
    A.eyeBan(K, 775, 1085, 300, kE, { t });

    // closing stamp — the eavesdropper never gets in (keeps the pill text unique)
    const kS = rise(t, tButa - 0.1, 0.45) * span(t, tButa - 0.1, END - 0.55);
    if (kS > 0.001) K.stamp('TIDAK KEBOBOLAN', 300, 1180, 52, acc, kS, { rot: -0.11, text: acc });
  }

  function over(t) {
    const a1 = s0('c4s1') + 0.05;
    const a2 = tArti - 0.15;
    const a3 = tSadap - 0.15;
    const a4 = tTahun - 0.15;
    const a5 = tButa - 0.1;
    pills(K, t, [
      { str: 'TEKS ACAK', a: a1, b: a2 + 0.55, icon: 'hash', fill: acc },
      { str: 'TANPA ARTI', a: a2, b: a3 + 0.55, icon: 'photo', fill: acc },
      { str: 'PENYADAP BUTA', a: a3, b: a4 + 0.55, icon: 'eye', fill: acc },
      { str: 'JUTAAN TAHUN', a: a4, b: a5 + 0.55, icon: 'clock', fill: acc },
      { str: 'KOTAK MATI', a: a5, b: END - 0.5, icon: 'cross', fill: acc },
    ]);
  }

  return { draw, over };
}
