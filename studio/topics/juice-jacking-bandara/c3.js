// Chapter 3 — how the attack works: hidden device, fake charger, data offer, malware in.
import { pills } from './stage.js';
import * as A from './art.js';

export function c3(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const tMenyamar = wt('c3s2', 'menyamar');
  const tData = wt('c3s3', 'data');
  const tMalware = wt('c3s4', 'malware');
  const tDicuri = wt('c3s5', 'dicuri');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('error', tMenyamar + 0.2, { gain: 0.45 });
  K.ev('pop', tData - 0.1, { gain: 0.55 });
  K.ev('thud', tMalware + 0.3, { gain: 0.45 });
  K.ev('error', tDicuri + 0.2, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 11);

    // hidden device at the top
    const kA = rise(t, s0('c3s1') + 0.05, 0.55) * span(t, s0('c3s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.attackerBox(K, W / 2, 580, 0.9, kA, t);

    // pillar left, phone right
    const kP = rise(t, tMenyamar - 0.1, 0.55) * span(t, tMenyamar - 0.1, END - 0.35, 0.35, 0.5);
    A.chargingStation(K, 260, 1050, 0.7, kP, t);
    const kPh = rise(t, tData - 0.1, 0.55) * span(t, tData - 0.1, END - 0.35, 0.35, 0.5);
    A.phone(K, 820, 1050, 0.7, kPh, t, { rot: -0.04, warn: true });

    // malware bug in the middle on the malware sentence
    const kB = rise(t, tMalware - 0.1, 0.5) * span(t, tMalware - 0.1, END - 0.6);
    A.malwareBug(K, W / 2, 880, 0.9, kB, t);

    // stolen stamp
    const kS = rise(t, tDicuri - 0.1, 0.45) * span(t, tDicuri - 0.1, END - 0.7);
    if (kS > 0.001) K.stamp('DICURI', 540, 1180, 60, acc, kS, { rot: -0.12, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'PASANG ALAT', a: s0('c3s1') + 0.05, b: tMenyamar + 0.4, icon: 'box', fill: acc },
      { str: 'MENYAMAR', a: tMenyamar - 0.15, b: tData + 0.5, icon: 'eye', fill: acc },
      { str: 'TAWARAN DATA', a: tData - 0.1, b: tMalware + 0.5, icon: 'download', fill: acc },
      { str: 'MALWARE', a: tMalware - 0.1, b: tDicuri + 0.5, icon: 'bug', fill: acc },
      { str: 'DICURI', a: tDicuri - 0.1, b: END - 0.5, icon: 'cross', fill: acc },
    ]);
  }

  return { draw, over };
}
