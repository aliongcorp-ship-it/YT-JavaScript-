// Chapter 3 — key pair: the ornate public key travels to the padlock, the private key stays
// home, and the pair matches (asymmetric cryptography).
import { pills } from './stage.js';
import * as A from './art.js';

export function c3(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const tPas = wt('c3s1', 'pasangan');
  const tPub = wt('c3s2', 'publik');
  const tPriv = wt('c3s3', 'privat');
  const tCocok = wt('c3s4', 'cocok');
  const tAsim = wt('c3s5', 'asimetris');
  const END = ch.end;

  K.ev('whoosh', CH.c3.start + 0.15, { gain: 0.45 });
  K.ev('pop', tPas - 0.1, { gain: 0.6 });
  K.ev('tick', tPub + 0.05, { gain: 0.5 });
  K.ev('ding', tPriv + 0.1, { gain: 0.45 });
  K.ev('thud', tCocok + 0.3, { gain: 0.5 });

  function draw(t) {
    A.bg(K, acc, 750);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 11);
    A.glyphField(K, t, 6, 8);
    const kG = rise(t, CH.c3.start + 0.3, 0.8) * span(t, CH.c3.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 6);

    // the padlock at centre — the thing the pair works on
    const kP = rise(t, CH.c3.start + 0.5, 0.65) * span(t, CH.c3.start + 0.5, END - 0.35, 0.35, 0.5);
    A.padlock(K, 540, 800, 265, kP, { acc });

    // the public key (brass, tag PUBLIK)
    const kPub = rise(t, tPub - 0.2, 0.6) * span(t, tPub - 0.2, END - 0.35, 0.3, 0.45);
    A.keyDetail(K, 255, 605, 360, kPub, { metal: 'brass', tag: 'PUBLIK' });

    // the private key (steel, tag PRIVAT) — the other half of the pair
    const kPriv = rise(t, tPriv - 0.2, 0.6) * span(t, tPriv - 0.2, END - 0.35, 0.3, 0.45);
    A.keyDetail(K, 825, 985, 360, kPriv, { metal: 'steel', tag: 'PRIVAT', flip: true });

    // public key travels to the lock
    const kF1 = rise(t, tPub + 0.6, 0.5) * span(t, tPub + 0.6, tCocok + 0.6, 0.3, 0.4);
    A.flowPath(K, t, [435, 620], [485, 705], kF1, { acc, bow: -55, n: 2, speed: 0.42, head: false });

    // the lock answers toward the private key
    const kF2 = rise(t, tCocok - 0.2, 0.5) * span(t, tCocok - 0.2, END - 0.55, 0.3, 0.4);
    A.flowPath(K, t, [615, 880], [715, 965], kF2, { acc, bow: 45, n: 2, speed: 0.42, reverse: true, head: false });

    // pairing caption
    const kC = rise(t, tCocok - 0.15, 0.45) * span(t, tCocok - 0.15, tAsim + 0.9);
    if (kC > 0.001) A.caps(K, 'KUNCI COCOK — PESAN TERBUKA', 540, 1255, 28,
      `rgba(236,234,227,${(0.92 * kC).toFixed(3)})`, { ls: 9, align: 'center' });
  }

  function over(t) {
    const a1 = s0('c3s1') + 0.05;
    const a2 = tPub - 0.15;
    const a3 = tPriv - 0.15;
    const a4 = tCocok - 0.15;
    const a5 = tAsim - 0.1;
    pills(K, t, [
      { str: 'PASANGAN KUNCI', a: a1, b: a2 + 0.55, icon: 'key', fill: acc },
      { str: 'KUNCI PUBLIK', a: a2, b: a3 + 0.55, icon: 'globe', fill: acc },
      { str: 'KUNCI PRIVAT', a: a3, b: a4 + 0.55, icon: 'lock', fill: acc },
      { str: 'PASANGAN COCOK', a: a4, b: a5 + 0.55, icon: 'check', fill: acc },
      { str: 'KRIPTOGRAFI ASIMETRIS', a: a5, b: END - 0.5, icon: 'hash', fill: acc },
    ]);
  }

  return { draw, over };
}
