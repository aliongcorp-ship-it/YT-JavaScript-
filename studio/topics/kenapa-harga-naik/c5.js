// Chapter 5 — wages versus prices. Almost always prices win: wages move once a year, prices
// move every month. Last year 1.3% against 1.4% — a small difference that keeps piling up
// until the salary never feels like enough. The scale tips, and stays tipped.
import { figure, veil, pills, pillRow, stat } from './stage.js';

export function c5(K, ST) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const tHarga = wt('c5s1', 'harga');
  const tUpah = wt('c5s1', 'upah');
  const B2 = s0('c5s2') - 0.35;
  const tSekali = wt('c5s2', 'sekali');
  const tTiap = wt('c5s2', 'tiap');
  const B3 = s0('c5s3') - 0.35;
  const t13 = wt('c5s3', '1,3');
  const t14 = wt('c5s3', '1,4');
  const B4 = s0('c5s4') - 0.35;
  const tMenumpuk = wt('c5s4', 'menumpuk');
  const tCukup = wt('c5s4', 'cukup');
  const END = ch.end + 0.5;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tUpah, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.45 });
  K.ev('tick', tSekali, { gain: 0.5 });
  K.ev('tick', tTiap, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', t13 - 0.1, { gain: 0.5 });
  K.ev('pop', t14 - 0.1, { gain: 0.5 });
  K.ev('thud', tMenumpuk + 0.5, { gain: 0.45 });

  function draw(t) {
    const v = ST.view(t, [[0, 'scale']]);
    ST.show(v);
    // "siapa yang menang, harga atau upah?"
    const k0 = rise(t, tHarga - 0.15) * span(t, tHarga - 0.15, B2 - 0.15);
    if (k0 > 0.001) {
      pillRow(
        K,
        [
          { str: 'HARGA', k: rise(t, tHarga - 0.15) * k0, fill: acc, icon: 'coin' },
          { str: 'UPAH', k: rise(t, tUpah - 0.15) * k0, icon: 'clock' },
        ],
        1075,
      );
    }
    // "Upah naik sekali setahun, harga naik tiap bulan"
    const k1 = rise(t, tSekali - 0.2, 0.5) * span(t, tSekali - 0.2, B4 - 0.15);
    if (k1 > 0.001) {
      stat(K, W / 2 - 490, 720, 460, 320, k1, { icon: 'clock', value: '1×', label: 'UPAH', label2: 'SETAHUN', color: '#6fb6e8', vSize: 150 });
      stat(K, W / 2 + 30, 720, 460, 320, k1, { icon: 'calendar', value: '12×', label: 'HARGA', label2: 'TIAP BULAN', color: acc, vSize: 150 });
    }
    // "upah naik 1,3 persen, harga naik 1,4 persen"
    const k2 = rise(t, t13 - 0.15, 0.5) * span(t, t13 - 0.15, B4 - 0.1);
    if (k2 > 0.001) {
      veil(K, 1140, 1400, k2);
      figure(K, '1,3%', 'UPAH', W / 2 - 240, 1330, 120, '#6fb6e8', k2, { unitColor: '#ffffff' });
      const k14 = rise(t, t14 - 0.15, 0.5) * span(t, t14 - 0.15, B4 - 0.1);
      figure(K, '1,4%', 'HARGA', W / 2 + 250, 1330, 120, acc, k14, { unitColor: '#ffffff' });
    }
    // "terus menumpuk ... tidak pernah cukup"
    const k3 = rise(t, tMenumpuk - 0.1, 0.4) * span(t, tMenumpuk - 0.1, END - 0.7);
    if (k3 > 0.001) K.stamp('MENUMPUK', W / 2, 1160, 120, acc, k3);
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'HARGA ATAU UPAH?', a: tHarga - 0.15, b: tUpah + 0.8, fill: acc, icon: 'bang' },
        { str: 'HAMPIR SELALU HARGA', a: B2 + 0.3, b: tSekali - 0.1, fill: acc, icon: 'cross' },
        { str: 'SEKALI SETAHUN', a: tSekali - 0.1, b: tTiap - 0.1, icon: 'clock' },
        { str: 'TIAP BULAN', a: tTiap - 0.1, b: B3 + 0.1, fill: acc, icon: 'calendar' },
        { str: 'SELISIHNYA TERDENGAR KECIL', a: tMenumpuk - 0.1, b: tCukup + 0.4, size: 37, icon: 'warn' },
        { str: 'GAJI TIDAK PERNAH CUKUP', a: tCukup - 0.1, b: END, size: 38, fill: acc, icon: 'coin' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
