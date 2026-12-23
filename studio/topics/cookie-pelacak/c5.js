// Chapter 5 — controls: the fingerprint draws in ring by ring, the jar empties while
// "hapus dan blokir" is spoken, the consent modal rises, and the choice stamp lands.
import { pills } from './stage.js';
import * as A from './art.js';

export function c5(K) {
  const { CH, s0, wt, rise, span, prog } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const tSidik = wt('c5s1', 'sidik');
  const tPrivat = wt('c5s2', 'privat');
  const tBlokir = wt('c5s3', 'memblokir');
  const tIzin = wt('c5s4', 'izin');
  const tPilih = wt('c5s5', 'memilih');
  const END = ch.end;

  K.ev('whoosh', CH.c5.start + 0.15, { gain: 0.45 });
  K.ev('pop', tSidik - 0.1, { gain: 0.6 });
  K.ev('tick', tPrivat + 0.05, { gain: 0.5 });
  K.ev('click', tBlokir + 0.05, { gain: 0.45 });
  K.ev('ding', tIzin + 0.15, { gain: 0.45 });
  K.ev('click', tPilih - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 755);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 17);
    A.glyphField(K, t, 10, 8);
    const kG = rise(t, CH.c5.start + 0.3, 0.8) * span(t, CH.c5.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 10);

    // the fingerprint — rings draw in one after another
    const kF = rise(t, CH.c5.start + 0.5, 0.7) * span(t, CH.c5.start + 0.5, END - 0.35, 0.35, 0.5);
    A.fingerPrint(K, 305, 795, 430, kF, { acc });

    // the jar appears at "memblokir", cookies vanish through the rest of s3
    const kJ = rise(t, tBlokir - 0.2, 0.6) * span(t, tBlokir - 0.2, END - 0.35, 0.3, 0.45);
    const left = 5 * (1 - prog(t, tBlokir + 0.1, s0('c5s4') - 0.1));
    A.cookieJar(K, 845, 770, 340, kJ, { cookies: left });

    // the consent modal rises at "wajib minta izin"
    const kB = rise(t, tIzin - 0.15, 0.6) * span(t, tIzin - 0.15, END - 0.35, 0.3, 0.45);
    A.consentBanner(K, 540, 1160, 660, kB, { acc });

    // the choice stamp
    const kS = rise(t, tPilih - 0.1, 0.45) * span(t, tPilih - 0.1, END - 0.5);
    if (kS > 0.001) K.stamp('KAMU PUTUSKAN', 300, 505, 54, acc, kS, { rot: -0.12, text: acc });
  }

  function over(t) {
    const a1 = s0('c5s1') + 0.05;
    const a2 = tPrivat - 0.15;
    const a3 = tBlokir - 0.1;
    const a4 = tIzin - 0.1;
    const a5 = tPilih - 0.1;
    pills(K, t, [
      { str: 'SIDIK JARI PERANGKAT', a: a1, b: a2 + 0.55, icon: 'hash', fill: acc },
      { str: 'MODE PRIVAT', a: a2, b: a3 + 0.55, icon: 'eye', fill: acc },
      { str: 'HAPUS & BLOKIR', a: a3, b: a4 + 0.55, icon: 'cross', fill: acc },
      { str: 'WAJIB MINTA IZIN', a: a4, b: a5 + 0.55, icon: 'check', fill: acc },
      { str: 'HAK MEMILIH', a: a5, b: END - 0.5, icon: 'switch', fill: acc },
    ]);
  }

  return { draw, over };
}
