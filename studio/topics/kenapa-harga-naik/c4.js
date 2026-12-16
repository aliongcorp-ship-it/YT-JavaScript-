// Chapter 4 — the receipt. The same basket, a year apart: 100 dollars used to fill it, now the
// identical contents need 103.70. Nothing about the goods changed — only the number on the
// receipt: +3.7% in a year, without you noticing. front → macro.
import { figure, veil, pills, row } from './stage.js';

export function c4(K, ST) {
  const { W, CH, s0, wt, rise, span } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const tSekarang = wt('c4s1', 'Sekarang');
  const tSama = wt('c4s1', 'sama');
  const B2 = s0('c4s2') - 0.35;
  const tSeratus = wt('c4s2', 'Seratus');
  const tPenuh = wt('c4s2', 'penuh');
  const tButuh = wt('c4s3', 'butuh');
  const t103 = wt('c4s3', '103,70');
  const B4 = s0('c4s4') - 0.35;
  const tBerubah = wt('c4s4', 'berubah');
  const tStruk = wt('c4s4', 'struk');
  const B5 = s0('c4s5') - 0.35;
  const tNaik = wt('c4s5', 'Naik');
  const t37 = wt('c4s5', '3,7');
  const END = ch.end + 0.5;

  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('tick', tSeratus, { gain: 0.5 });
  K.ev('pop', t103 - 0.1, { gain: 0.55 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.45 });
  K.ev('keypop', tStruk - 0.1, { gain: 0.45 });
  K.ev('thud', t37 + 0.4, { gain: 0.45 });

  function draw(t) {
    const v = ST.view(t, [[0, 'front'], [B2, 'macro']]);
    ST.show(v);
    // "Seratus dolar tahun lalu ... sampai penuh"
    const k1 = rise(t, tSeratus - 0.15, 0.5) * span(t, tSeratus - 0.15, tButuh - 0.2);
    if (k1 > 0.001) {
      veil(K, 1080, 1370, k1);
      figure(K, '$100', 'TAHUN LALU', W / 2, 1295, 165, '#ffffff', k1, { unitColor: acc });
    }
    // "Tahun ini ... 103,70 dolar"
    const k2 = rise(t, tButuh - 0.15, 0.5) * span(t, tButuh - 0.15, B4 - 0.15);
    if (k2 > 0.001) {
      veil(K, 1080, 1370, k2);
      figure(K, '$103,70', 'TAHUN INI', W / 2, 1295, 155, acc, k2, { unitColor: '#ffffff' });
    }
    // "Yang berubah cuma angka di struk belanja"
    const k3 = rise(t, tBerubah - 0.15, 0.45) * span(t, tBerubah - 0.15, B5 - 0.1);
    if (k3 > 0.001) {
      row(K, W / 2 - 340, 1140, 680, k3, { icon: 'file', title: 'STRUK BELANJA', sub: 'barangnya tidak berubah', color: acc });
    }
    // "Naik 3,7 persen"
    const k4 = rise(t, tNaik - 0.15, 0.5) * span(t, tNaik - 0.15, END - 0.7);
    if (k4 > 0.001) {
      veil(K, 1080, 1370, k4);
      figure(K, '3,7%', 'PER TAHUN', W / 2, 1295, 175, acc, k4, { unitColor: '#ffffff' });
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'ISI SAMA PERSIS', a: tSekarang - 0.1, b: tSama + 0.5, fill: acc, icon: 'box' },
        { str: 'BEDA WAKTU BELANJA', a: tSama - 0.05, b: B2 + 0.1, icon: 'calendar' },
        { str: 'TAHUN LALU: $100', a: tSeratus - 0.1, b: tPenuh + 0.3, icon: 'coin' },
        { str: 'TAHUN INI: $103,70', a: tButuh - 0.1, b: B4 + 0.1, fill: acc, icon: 'coin' },
        { str: 'YANG BERUBAH CUMA ANGKANYA', a: tBerubah - 0.1, b: tStruk + 0.6, size: 37, icon: 'hash' },
        { str: 'TANPA KAMU SADARI', a: t37 + 0.3, b: END, fill: acc, icon: 'eye' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
