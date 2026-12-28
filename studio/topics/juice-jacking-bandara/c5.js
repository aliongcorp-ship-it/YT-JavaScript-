// Chapter 5 — stay safe: own power bank, own charger, data blocker, data access off.
import { pills } from './stage.js';
import * as A from './art.js';

export function c5(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const tBawa = wt('c5s2', 'rumah');
  const tBlocker = wt('c5s3', 'blocker');
  const tListrik = wt('c5s4', 'listrik');
  const tMatikan = wt('c5s5', 'Matikan');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tBawa - 0.1, { gain: 0.5 });
  K.ev('ding', tBlocker + 0.1, { gain: 0.5 });
  K.ev('tick', tListrik, { gain: 0.5 });
  K.ev('click', tMatikan - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 13);

    // power bank left, blocker right (shifted down to clear the pill row)
    const kPb = rise(t, s0('c5s1') + 0.05, 0.6) * span(t, s0('c5s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.powerBank(K, 300, 690, 0.85, kPb, t);
    const kDb = rise(t, tBlocker - 0.1, 0.55) * span(t, tBlocker - 0.1, END - 0.35, 0.35, 0.5);
    A.dataBlocker(K, 780, 690, 0.85, kDb, t);

    // phone below, safe (no warning)
    const kPh = rise(t, tBawa - 0.1, 0.55) * span(t, tBawa - 0.1, END - 0.35, 0.35, 0.5);
    A.phone(K, W / 2, 1150, 0.65, kPh, t, { rot: 0, warn: false });

    // safe stamp
    const kS = rise(t, tListrik - 0.1, 0.45) * span(t, tListrik - 0.1, tMatikan + 0.6);
    if (kS > 0.001) K.stamp('HANYA LISTRIK', 540, 480, 54, acc, kS, { rot: -0.1, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'POWER BANK', a: s0('c5s1') + 0.05, b: tBawa + 0.4, icon: 'battery', fill: acc },
      { str: 'BAWA SENDIRI', a: tBawa - 0.15, b: tBlocker + 0.5, icon: 'box', fill: acc },
      { str: 'DATA BLOCKER', a: tBlocker - 0.1, b: tListrik + 0.5, icon: 'shield', fill: acc },
      { str: 'HANYA LISTRIK', a: tListrik - 0.1, b: tMatikan + 0.5, icon: 'bolt', fill: acc },
      { str: 'MATIKAN DATA', a: tMatikan - 0.1, b: END - 0.5, icon: 'power', fill: acc },
    ]);
  }

  return { draw, over };
}
