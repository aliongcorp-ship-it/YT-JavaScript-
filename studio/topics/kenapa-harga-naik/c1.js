// Chapter 1 — the hook. Prices rising everywhere: bensin, tiket pesawat, belanja bulanan.
// Behind all of them one number — CPI — which quietly sets the contents of your wallet every
// month. A two-minute promise, and the warning that wages are about to be left behind.
import { figure, veil, pills, timeline } from './stage.js';

export function c1(K, ST) {
  const { W, CH, s0, wt, prog, rise, span } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const tBensin = wt('c1s1', 'Bensin');
  const tTiket = wt('c1s1', 'tiket');
  const tBelanja = wt('c1s1', 'belanja');
  const tAngka = wt('c1s1', 'angka');
  const tCPI = wt('c1s2', 'CPI');
  const B3 = s0('c1s3') - 0.35;
  const tDua = wt('c1s3', 'dua');
  const tPaham = wt('c1s3', 'paham');
  const tGaji = wt('c1s4', 'gaji');
  const tTertinggal = wt('c1s4', 'tertinggal');
  const END = ch.end + 0.5;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tAngka - 0.1, { gain: 0.5 });
  K.ev('pop', tCPI - 0.1, { gain: 0.55 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('ding', tPaham + 0.2, { gain: 0.4 });
  K.ev('tick', tGaji, { gain: 0.5 });
  K.ev('thud', tTertinggal + 0.5, { gain: 0.4 });

  function draw(t) {
    const v = ST.view(t, [[0, 'hero'], [B3, 'front']]);
    ST.show(v);
    // "Penyebabnya satu angka"
    const k1 = rise(t, tAngka - 0.15, 0.5) * span(t, tAngka - 0.15, tCPI - 0.2);
    if (k1 > 0.001) {
      veil(K, 1080, 1370, k1);
      figure(K, '1', 'ANGKA', W / 2, 1295, 175, '#ffffff', k1, { unitColor: acc });
    }
    // "Angka itu bernama CPI"
    const k2 = rise(t, tCPI - 0.1, 0.5) * span(t, tCPI - 0.1, B3 - 0.15);
    if (k2 > 0.001) {
      veil(K, 1080, 1370, k2);
      figure(K, 'CPI', '', W / 2, 1295, 195, acc, k2);
    }
    // "Dalam dua menit" — the promise, as a small timer
    const k3 = rise(t, tDua - 0.1) * span(t, tDua - 0.1, END - 0.9);
    if (k3 > 0.001) {
      const p = prog(t, tDua, tPaham + 1.4);
      timeline(K, W / 2 - 450, 1215, 900, 'SEKARANG', '+2 MENIT', k3, acc, 'PAHAM', p);
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'BENSIN NAIK', a: tBensin - 0.1, b: tTiket + 0.7, icon: 'drop' },
        { str: 'TIKET PESAWAT', a: tTiket - 0.05, b: tBelanja + 0.7, icon: 'plane' },
        { str: 'BELANJA BULANAN', a: tBelanja - 0.05, b: tAngka + 0.5, icon: 'box' },
        { str: 'SATU ANGKA', a: tAngka - 0.05, b: tCPI + 0.35, fill: acc, icon: 'hash' },
        { str: 'CPI MENGATUR DOMPETMU', a: tCPI + 0.4, b: B3 + 0.1, size: 40, fill: acc, icon: 'coin' },
        { str: 'DUA MENIT SAJA', a: B3 + 0.35, b: tPaham + 0.9, icon: 'clock' },
        { str: 'SEBELUM GAJI TERTINGGAL', a: tTertinggal - 0.1, b: END, size: 38, icon: 'walk' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
