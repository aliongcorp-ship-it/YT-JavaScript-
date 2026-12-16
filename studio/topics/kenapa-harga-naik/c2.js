// Chapter 2 — what CPI is. One basket of the things people actually buy, watched by BPS every
// month; the percentage it produces is the inflation every news site quotes. front → macro.
import { figure, veil, pills, pillRow, spark } from './stage.js';

export function c2(K, ST) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const tIHK = wt('c2s1', 'Indeks');
  const tDaftar = wt('c2s1', 'daftar');
  const B2 = s0('c2s2') - 0.35;
  const tBeras = wt('c2s2', 'beras');
  const tMinyak = wt('c2s2', 'minyak');
  const tTelur = wt('c2s2', 'telur');
  const tAngkut = wt('c2s2', 'angkut');
  const B3 = s0('c2s3') - 0.35;
  const tBPS = wt('c2s3', 'Badan');
  const tPersen = wt('c2s3', 'persen');
  const tLalu = wt('c2s3', 'lalu');
  const B4 = s0('c2s4') - 0.35;
  const tInflasi = wt('c2s4', 'inflasi');
  const tDikutip = wt('c2s4', 'dikutip');
  const END = ch.end + 0.5;

  K.ev('whoosh', B2 - 0.3, { gain: 0.45 });
  K.ev('pop', tIHK - 0.1, { gain: 0.5 });
  K.ev('keypop', tBeras - 0.1, { gain: 0.4 });
  K.ev('keypop', tTelur - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('tick', tPersen, { gain: 0.5 });
  K.ev('chime', tInflasi - 0.1, { gain: 0.5 });

  function draw(t) {
    const v = ST.view(t, [[0, 'front'], [B3, 'macro']]);
    ST.show(v);
    // "CPI adalah singkatan dari Indeks Harga Konsumen"
    const k1 = rise(t, tIHK - 0.1, 0.5) * span(t, tIHK - 0.1, B2 - 0.1);
    if (k1 > 0.001) {
      veil(K, 1080, 1370, k1);
      figure(K, 'IHK', 'INDEKS HARGA KONSUMEN', W / 2, 1295, 170, '#ffffff', k1, { unitColor: acc, unitK: 0.3 });
    }
    // "Tiap awal bulan BPS menghitung berapa persen harga naik"
    const k2 = rise(t, tPersen - 0.25, 0.5) * span(t, tPersen - 0.25, B4 - 0.15);
    if (k2 > 0.001) {
      spark(K, W / 2 - 330, 560, 660, 440, k2, { label: 'IHK', sub: 'vs TAHUN LALU', color: acc, n: 10 });
    }
    // "angka itu ... inflasi"
    const k3 = rise(t, tInflasi - 0.1, 0.4) * span(t, tInflasi - 0.1, END - 0.6);
    if (k3 > 0.001) K.stamp('INFLASI', W / 2, 1180, 130, acc, k3);
  }

  function over(t) {
    const hold2 = span(t, B2 - 0.1, B3 - 0.2);
    pillRow(
      K,
      [
        { str: 'BERAS', k: rise(t, tBeras - 0.15) * hold2, icon: 'box' },
        { str: 'MINYAK GORENG', k: rise(t, tMinyak - 0.15) * hold2, icon: 'drop' },
        { str: 'TELUR', k: rise(t, tTelur - 0.15) * hold2, icon: 'coin' },
        { str: 'ONGKOS ANGKUT', k: rise(t, tAngkut - 0.15) * hold2, icon: 'arrowR' },
      ],
      1040,
    );
    pills(
      K,
      t,
      [
        { str: 'INDEKS HARGA KONSUMEN', a: tIHK - 0.1, b: tDaftar + 0.6, fill: acc, icon: 'list' },
        { str: 'DAFTAR BELANJA RAKYAT', a: tDaftar - 0.05, b: B2 + 0.1, icon: 'box' },
        { str: 'DIPANTAU TIAP BULAN', a: tBPS - 0.1, b: tPersen - 0.1, icon: 'calendar' },
        { str: 'DIBANDING TAHUN LALU', a: tLalu - 0.15, b: B4 + 0.1, fill: acc, icon: 'clock' },
        { str: 'YANG DIKUTIP SEMUA BERITA', a: tDikutip - 0.1, b: END, size: 38, icon: 'eye' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
