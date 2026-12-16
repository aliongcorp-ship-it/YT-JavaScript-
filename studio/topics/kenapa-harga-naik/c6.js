// Chapter 6 — why it matters to your wallet. In the CPI number wages, pensions and prices are
// set: 3% inflation turns 100 rupiah into 97. It is the life of a financial plan, not just
// economic news — check the release at BPS every month, then tell us what rose in your city.
import { figure, veil, pills, pillRow, row } from './stage.js';

export function c6(K, ST) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const tGaji = wt('c6s1', 'gaji');
  const tPensiun = wt('c6s1', 'pensiun');
  const tHarga = wt('c6s1', 'harga');
  const B2 = s0('c6s2') - 0.35;
  const t3 = wt('c6s2', '3');
  const tSeratus = wt('c6s2', 'seratus');
  const t97 = wt('c6s2', '97');
  const B3 = s0('c6s3') - 0.35;
  const tNyawa = wt('c6s3', 'nyawa');
  const tKeuangan = wt('c6s3', 'keuangan');
  const B4 = s0('c6s4') - 0.35;
  const tCek = wt('c6s4', 'Cek');
  const tBPS = wt('c6s4', 'BPS');
  const tMenit = wt('c6s4', 'menit');
  const B5 = s0('c6s5') - 0.35;
  const tKomentar = wt('c6s5', 'Tulis');
  const END = ch.end + 0.5;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tGaji, { gain: 0.45 });
  K.ev('pop', tPensiun, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('tick', t3, { gain: 0.5 });
  K.ev('thud', t97 + 0.5, { gain: 0.5 });
  K.ev('chime', tNyawa - 0.1, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('click', tCek, { gain: 0.5 });
  K.ev('ding', tBPS, { gain: 0.45 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.45 });
  K.ev('pop', tKomentar - 0.1, { gain: 0.55 });

  function draw(t) {
    const v = ST.view(t, [[0, 'hero'], [B4, 'front']]);
    ST.show(v);
    // "seratus rupiah kamu jadi 97 rupiah"
    const k1 = rise(t, tSeratus - 0.15, 0.5) * span(t, tSeratus - 0.15, t97 - 0.2);
    if (k1 > 0.001) {
      veil(K, 1080, 1370, k1);
      figure(K, '100', 'RUPIAH', W / 2, 1295, 170, '#ffffff', k1, { unitColor: acc });
    }
    const k2 = rise(t, t97 - 0.2, 0.5) * span(t, t97 - 0.2, B3 - 0.15);
    if (k2 > 0.001) {
      veil(K, 1080, 1370, k2);
      figure(K, '97', 'RUPIAH', W / 2, 1295, 195, C_red(), k2, { unitColor: '#ffffff' });
    }
    // "nyawa dari rencana keuangan kamu"
    const k3 = rise(t, tNyawa - 0.1, 0.4) * span(t, tNyawa - 0.1, B4 - 0.15);
    if (k3 > 0.001) K.stamp('NYAWA KEUANGAN', W / 2, 1170, 105, acc, k3);
    // "Cek rilisnya tiap awal bulan di situs BPS"
    const k4 = rise(t, tBPS - 0.15, 0.45) * span(t, tBPS - 0.15, B5 - 0.1);
    if (k4 > 0.001) {
      row(K, W / 2 - 350, 1130, 700, k4, { icon: 'globe', title: 'BPS.GO.ID', sub: 'rilis IHK tiap awal bulan · gratis', color: acc });
    }
  }

  function over(t) {
    const hold1 = span(t, 0, B2 - 0.2);
    pillRow(
      K,
      [
        { str: 'GAJI', k: rise(t, tGaji - 0.15) * hold1, icon: 'coin' },
        { str: 'PENSIUN', k: rise(t, tPensiun - 0.15) * hold1, icon: 'clock' },
        { str: 'HARGA', k: rise(t, tHarga - 0.15) * hold1, fill: acc, icon: 'hash' },
      ],
      1055,
    );
    pills(
      K,
      t,
      [
        { str: 'DI ANGKA ITULAH SEMUA DIATUR', a: tGaji - 0.1, b: B2 + 0.1, size: 37, fill: acc, icon: 'gear' },
        { str: 'CPI NAIK 3 PERSEN', a: t3 - 0.2, b: tSeratus - 0.1, icon: 'arrowR' },
        { str: '100 JADI 97 RUPIAH', a: t97 - 0.1, b: B3 + 0.1, fill: acc, icon: 'cross' },
        { str: 'BUKAN CUMA BERITA EKONOMI', a: tNyawa - 0.1, b: tKeuangan + 0.6, size: 37, icon: 'eye' },
        { str: 'TIAP AWAL BULAN', a: tCek - 0.1, b: tMenit - 0.2, fill: acc, icon: 'calendar' },
        { str: 'GRATIS · SATU MENIT', a: tMenit - 0.3, b: B5 + 0.1, icon: 'clock' },
        { str: 'TULIS DI KOMENTAR', a: tKomentar - 0.1, b: END, fill: acc, ok: true, icon: 'comment' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}

function C_red() {
  return '#ff6b5e';
}
