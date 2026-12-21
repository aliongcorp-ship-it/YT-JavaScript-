// Chapter 5 — the contract: a signed document between the app tile and the server rack,
// a ban + MANUAL stamp on the copy-paste world, fast chevrons for day-scale delivery,
// and the ecosystem tiles (map / payment / weather) at the bottom.
import { pills } from './stage.js';
import * as A from './art.js';

export function c5(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const tKon = wt('c5s1', 'kontrak');
  const tMan = wt('c5s3', 'manual');
  const tHari = wt('c5s4', 'hari');
  const tEkos = wt('c5s5', 'peta');
  const END = ch.end;

  K.ev('whoosh', CH.c5.start + 0.15, { gain: 0.45 });
  K.ev('pop', tKon - 0.1, { gain: 0.6 });
  K.ev('tick', tMan, { gain: 0.5 });
  K.ev('ding', tHari + 0.2, { gain: 0.45 });
  K.ev('click', tEkos - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 755);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 17);

    // the two parties
    const kTl = rise(t, s0('c5s2') + 0.1, 0.55) * span(t, s0('c5s2') + 0.1, END - 0.35, 0.3, 0.45);
    A.appTile(K, 205, 610, 140, kTl, { acc, t, phase: 0.5, icon: 'phone' });
    const kTr = rise(t, s0('c5s2') + 0.45, 0.55) * span(t, s0('c5s2') + 0.45, END - 0.35, 0.3, 0.45);
    A.serverRack(K, 880, 615, 230, kTr, { acc, t });

    // the contract itself
    const kD = rise(t, tKon - 0.1, 0.6) * span(t, tKon - 0.1, END - 0.35, 0.35, 0.5);
    A.contractDoc(K, 540, 830, 430, kD, { acc, title: 'KONTRAK API' });

    // handshakes between the parties and the contract
    const kF1 = rise(t, s0('c5s2') + 0.7, 0.45) * span(t, s0('c5s2') + 0.7, END - 0.45, 0.3, 0.4);
    A.flowPath(K, t, [298, 668], [368, 775], kF1, { acc, bow: -34, n: 2, speed: 0.45, head: false });
    const kF2 = rise(t, s0('c5s2') + 1.0, 0.45) * span(t, s0('c5s2') + 1.0, END - 0.45, 0.3, 0.4);
    A.flowPath(K, t, [738, 762], [772, 690], kF2, { acc, bow: 40, n: 2, speed: 0.45, head: false });

    // without API: manual, slow, fragile
    const kB = rise(t, tMan - 0.1, 0.45) * span(t, tMan - 0.1, tHari - 0.4, 0.3, 0.4);
    if (kB > 0.001) K.ban(200, 870, 70, kB);
    const kS = rise(t, tMan - 0.1, 0.45) * span(t, tMan - 0.1, tHari - 0.4, 0.3, 0.4);
    if (kS > 0.001) K.stamp('MANUAL', 170, 1110, 52, '#e2674f', kS, { rot: -0.13, text: '#ff8a6e' });

    // with API: fast connection chevrons
    const kC = rise(t, tHari - 0.1, 0.5) * span(t, tHari - 0.1, tEkos + 0.3, 0.3, 0.45);
    A.chevrons(K, t, 845, 1035, 44, 1, kC, acc);

    // the ecosystem: map, payment, weather tiles
    const kE1 = rise(t, tEkos - 0.05, 0.5) * span(t, tEkos - 0.05, END - 0.4, 0.3, 0.45);
    A.appTile(K, 250, 1235, 130, kE1, { acc, t, phase: 1.1, icon: 'globe' });
    const kE2 = rise(t, tEkos + 0.2, 0.5) * span(t, tEkos + 0.2, END - 0.4, 0.3, 0.45);
    A.appTile(K, 540, 1235, 130, kE2, { acc, t, phase: 3.3, icon: 'coin' });
    const kE3 = rise(t, tEkos + 0.45, 0.5) * span(t, tEkos + 0.45, END - 0.4, 0.3, 0.45);
    A.appTile(K, 830, 1235, 130, kE3, { acc, t, phase: 5.0, icon: 'sun' });
  }

  function over(t) {
    const a1 = s0('c5s1') + 0.05;
    const a2 = s0('c5s2') - 0.1;
    const a3 = tMan - 0.15;
    const a4 = tHari - 0.15;
    const a5 = tEkos - 0.1;
    pills(K, t, [
      { str: 'SEBUAH KONTRAK', a: a1, b: a2 + 0.55, icon: 'file', fill: acc },
      { str: 'ISI BOLEH BERUBAH', a: a2, b: a3 + 0.55, icon: 'reset', fill: acc },
      { str: 'TANPA API: MANUAL', a: a3, b: a4 + 0.55, icon: 'cross', fill: acc },
      { str: 'HARI, BUKAN BULAN', a: a4, b: a5 + 0.55, icon: 'speed', fill: acc },
      { str: 'SATU EKOSISTEM', a: a5, b: END - 0.5, icon: 'globe', fill: acc },
    ]);
  }

  return { draw, over };
}
