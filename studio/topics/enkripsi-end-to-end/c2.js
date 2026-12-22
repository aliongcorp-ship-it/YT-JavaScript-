// Chapter 2 — the analogy: a sealed letter with a wax seal, the server as courier that only
// carries it, and the owner's key that opens it.
import { pills } from './stage.js';
import * as A from './art.js';

export function c2(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const tSegel = wt('c2s2', 'bersegel');
  const tKurir = wt('c2s3', 'kurir');
  const tIsi = wt('c2s4', 'isinya');
  const tKunci = wt('c2s5', 'kunci');
  const END = ch.end;

  K.ev('whoosh', CH.c2.start + 0.15, { gain: 0.45 });
  K.ev('pop', tSegel - 0.1, { gain: 0.6 });
  K.ev('tick', tKurir - 0.05, { gain: 0.5 });
  K.ev('ding', tKunci + 0.15, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 745);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 7);
    A.glyphField(K, t, 4, 8);
    const kG = rise(t, CH.c2.start + 0.3, 0.8) * span(t, CH.c2.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 4);

    // the sealed letter hero — on stage from the chapter opening
    const kL = rise(t, CH.c2.start + 0.5, 0.65) * span(t, CH.c2.start + 0.5, END - 0.35, 0.35, 0.5);
    A.sealedLetter(K, 440, 850, 600, kL, { acc });

    // the courier server
    const kR = rise(t, tKurir - 0.4, 0.6) * span(t, tKurir - 0.4, END - 0.35, 0.3, 0.45);
    A.serverRack(K, 880, 700, 220, kR, { acc, t });

    // the letter travels to the courier
    const kF = rise(t, tKurir + 0.3, 0.5) * span(t, tKurir + 0.3, END - 0.5, 0.3, 0.4);
    A.flowPath(K, t, [745, 845], [795, 775], kF, { acc, bow: -44, n: 2, speed: 0.45, head: false });

    // the owner's key
    const kK = rise(t, tKunci - 0.1, 0.55) * span(t, tKunci - 0.1, END - 0.4, 0.3, 0.45);
    A.keyDetail(K, 770, 1130, 330, kK, { metal: 'brass', tag: 'PEMILIK' });

    // the seal stamp
    const kS = rise(t, tSegel - 0.1, 0.45) * span(t, tSegel - 0.1, tKurir + 0.8);
    if (kS > 0.001) K.stamp('BERSEGEL', 620, 490, 54, acc, kS, { rot: -0.12, text: acc });
  }

  function over(t) {
    const a1 = s0('c2s1') + 0.05;
    const a2 = tSegel - 0.15;
    const a3 = tKurir - 0.1;
    const a4 = tIsi - 0.1;
    const a5 = tKunci - 0.1;
    pills(K, t, [
      { str: 'DUA UJUNG', a: a1, b: a2 + 0.55, icon: 'book', fill: acc },
      { str: 'SURAT BERSEGEL', a: a2, b: a3 + 0.55, icon: 'file', fill: acc },
      { str: 'TIDAK PERNAH BUKA', a: a3, b: a4 + 0.55, icon: 'box', fill: acc },
      { str: 'TANPA TAHU ISI', a: a4, b: a5 + 0.55, icon: 'eye', fill: acc },
      { str: 'KUNCI DI PEMILIK', a: a5, b: END - 0.5, icon: 'key', fill: acc },
    ]);
  }

  return { draw, over };
}
