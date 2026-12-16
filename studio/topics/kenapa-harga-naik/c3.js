// Chapter 3 — the chain. The world price of oil moves every day; days later the pump follows;
// the airline's fuel bill follows that, which is why a plane ticket never comes down on its own.
// One number abroad rewrites the price of almost everything on the shelf. pom → front.
import { figure, veil, pills } from './stage.js';

export function c3(K, ST) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const tMinyak = wt('c3s1', 'minyak');
  const tBergerak = wt('c3s1', 'bergerak');
  const B2 = s0('c3s2') - 0.35;
  const tBensin = wt('c3s2', 'bensin');
  const tKemudian = wt('c3s2', 'kemudian');
  const B3 = s0('c3s3') - 0.35;
  const tMaskapai = wt('c3s3', 'maskapai');
  const tTerbesar = wt('c3s3', 'terbesar');
  const B4 = s0('c3s4') - 0.35;
  const tTiket = wt('c3s4', 'tiket');
  const tMurah = wt('c3s4', 'murah');
  const B5 = s0('c3s5') - 0.35;
  const tSatu = wt('c3s5', 'Satu');
  const tRak = wt('c3s5', 'rak');
  const END = ch.end + 0.5;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('tick', tMinyak, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tBensin - 0.1, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('thud', tTerbesar + 0.3, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tTiket - 0.1, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('chime', tSatu - 0.1, { gain: 0.5 });

  function draw(t) {
    const v = ST.view(t, [[0, 'pom'], [B5, 'front']]);
    ST.show(v);
    // "satu angka di dunia ... di rak toko"
    const k2 = rise(t, tSatu - 0.15, 0.5) * span(t, tSatu - 0.15, END - 0.8);
    if (k2 > 0.001) {
      veil(K, 1080, 1370, k2);
      figure(K, '1', 'ANGKA DI DUNIA', W / 2, 1295, 165, '#ffffff', k2, { unitColor: acc, unitK: 0.3 });
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'HARGA MINYAK DUNIA', a: tMinyak - 0.1, b: tBergerak + 0.4, fill: acc, icon: 'globe' },
        { str: 'BENSIN DI POM IKUT NAIK', a: tBensin - 0.1, b: tKemudian + 0.2, size: 40, icon: 'drop' },
        { str: 'BAHAN BAKAR MASKAPAI NAIK', a: tMaskapai - 0.1, b: tTerbesar + 0.2, size: 38, fill: acc, icon: 'plane' },
        { str: 'TAGIHAN TERBESAR PENERBANGAN', a: tTerbesar - 0.15, b: B4 + 0.1, size: 36, fill: acc, icon: 'warn' },
        { str: 'TIKET TIDAK TURUN SENDIRI', a: tTiket - 0.1, b: tMurah + 0.4, size: 38, icon: 'cross' },
        { str: 'DI RAK TOKO', a: tRak - 0.2, b: END, fill: acc, icon: 'box' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
