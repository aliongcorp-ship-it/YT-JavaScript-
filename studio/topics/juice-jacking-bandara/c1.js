// Chapter 1 — the hook: airport terminal, charging pillar and a phone that asks for data access.
import { pills } from './stage.js';
import * as A from './art.js';

export function c1(K) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const tJuice = wt('c1s2', 'juice');
  const tPort = wt('c1s4', 'port');
  const tFbi = wt('c1s5', 'FBI');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tJuice - 0.1, { gain: 0.55 });
  K.ev('error', tPort + 0.2, { gain: 0.4 });
  K.ev('ding', tFbi + 0.1, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 3);

    // terminal rises first (kept clear of the pill line at y 392)
    const kT = rise(t, s0('c1s1') + 0.05, 0.6) * span(t, s0('c1s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.airportTerminal(K, W / 2, 720, 0.62, kT, t);

    // pillar and phone settle below
    const kP = rise(t, tJuice - 0.1, 0.55) * span(t, tJuice - 0.1, END - 0.35, 0.35, 0.5);
    A.chargingStation(K, 280, 1150, 0.58, kP, t);
    const kPh = rise(t, tJuice + 0.15, 0.55) * span(t, tJuice + 0.15, END - 0.35, 0.35, 0.5);
    A.phone(K, 800, 1150, 0.58, kPh, t, { rot: 0.04, warn: true });
  }

  function over(t) {
    pills(K, t, [
      { str: 'KEJUTAN', a: s0('c1s1') + 0.05, b: tJuice + 0.4, icon: 'bang', fill: acc },
      { str: 'JUICE JACKING', a: tJuice - 0.15, b: tPort + 0.5, icon: 'usb', fill: acc },
      { str: 'SATU PORT', a: tPort - 0.1, b: tFbi + 0.5, icon: 'cable', fill: acc },
      { str: 'PERINGATAN FBI', a: tFbi - 0.1, b: END - 0.5, icon: 'bell', fill: acc },
    ]);
  }

  return { draw, over };
}
