// Chapter 3 — the mistake. Frontal on the monitor: the new rule draws its 21 columns of data, the
// sensor fills 20 of them, and the 21st is the column that never existed. The reading head walks
// through the cells, reaches the missing one and steps into the memory of another program: the
// screen freezes and turns blue. Then the computer restarts, loads the same sensor and stops again.
import { gridScreen, bsod, bootLogo } from './screens.js';
import { figure, veil, pills } from './stage.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, rise, span } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const B4 = s0('c3s4') - 0.35;
  const END = ch.end + 0.5;
  const tButuh = wt('c3s1', 'butuh');
  const t21 = wt('c3s1', '21');
  const t20 = wt('c3s2', '20');
  const tKolom = wt('c3s2', 'Kolom');
  const tBaca = wt('c3s3', 'membaca');
  const tMasuk = wt('c3s3', 'masuk');
  const tBerhenti = wt('c3s3', 'berhenti');
  const tRestart = wt('c3s4', 'restart');
  const tMemuat = wt('c3s4', 'memuat');
  const tMacet = wt('c3s4', 'macet');
  const tBerulang = wt('c3s4', 'berulang');
  const LOOP = 2.1;
  const T0 = ch.start + 0.7;
  const T1 = t21 + 0.2;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  for (let i = 0; i < 21; i++) K.ev('tick', T0 + (i * (T1 - T0)) / 21, { gain: 0.22 });
  K.ev('pop', t21 - 0.05, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', t20 - 0.05, { gain: 0.45 });
  K.ev('error', tKolom - 0.05, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 10; i++) K.ev('tick', tBaca - 0.2 + i * ((tMasuk - 0.7 - (tBaca - 0.2)) / 10), { gain: 0.25 });
  K.ev('error', tMasuk - 0.1, { gain: 0.5 });
  K.ev('thud', tBerhenti, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  for (let t0 = tRestart; t0 < END; t0 += LOOP) {
    K.ev('click', t0, { gain: 0.4 });
    K.ev('error', t0 + 0.85, { gain: 0.45 });
  }

  function draw(t) {
    const v = ST.view(t, [[0, 'front']]);
    ST.show(v);
    // the grid, then the loop: restart, load the same sensor, stop again
    const seq = [
      [
        0,
        (g, w, h) =>
          gridScreen(g, w, h, {
            cells: 21 * prog(t, T0, T1),
            filled: 20 * prog(t, t20 - 0.2, t20 + 0.9),
            missing: prog(t, tKolom - 0.1, tKolom + 0.3),
            label: t < B2 ? '21 KOLOM' : '20 TERSEDIA',
            labelColor: t < B2 ? '#ffffff' : '#ff9a85',
            head: t < tBaca - 0.2 ? -1 : 20 * prog(t, tBaca - 0.2, tMasuk - 0.7) + prog(t, tMasuk - 0.25, tMasuk + 0.15),
            oob: prog(t, tMasuk - 0.4, tMasuk - 0.05),
            freeze: prog(t, tBerhenti - 0.15, tBerhenti + 0.05),
            bsod: prog(t, tBerhenti, tBerhenti + 0.3),
            pct: 0,
          }),
      ],
    ];
    for (let t0 = tRestart; t0 < END + 1; t0 += LOOP) {
      seq.push([t0, (g, w, h) => bootLogo(g, w, h, { spin: t * 7 })]);
      seq.push([t0 + 0.85, (g, w, h) => bsod(g, w, h, { pct: 100 * prog(t, t0 + 0.85, t0 + LOOP) })]);
    }
    ST.screenSeq(v, t, seq, 0.22);
    const k1 = rise(t, t21 - 0.15, 0.4) * span(t, t21 - 0.15, B2 + 0.1);
    if (k1 > 0.001) {
      veil(K, 1100, 1350, k1);
      figure(K, '21', 'KOLOM', W / 2, 1292, 150, '#ffffff', k1, { unitColor: acc });
    }
    const k2 = rise(t, t20 - 0.15, 0.4) * span(t, t20 - 0.15, B3 + 0.1);
    if (k2 > 0.001) {
      veil(K, 1100, 1350, k2);
      figure(K, '20', 'KOLOM', W / 2, 1292, 150, C.red, k2, { unitColor: '#ffffff' });
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'SATU KESALAHAN HITUNG', a: ch.start + 0.4, b: tButuh - 0.25, fill: C.red, icon: 'bang' },
        { str: 'ATURAN BARU: 21 KOLOM', a: tButuh - 0.15, b: B2 + 0.1, icon: 'grid' },
        { str: 'SENSOR HANYA MENYIAPKAN 20', a: B2 + 0.3, b: tKolom - 0.2, size: 40 },
        { str: 'KOLOM KE-21 TIDAK PERNAH ADA', a: tKolom - 0.1, b: B3 + 0.1, size: 38, fill: C.red, icon: 'cross' },
        { str: 'MEMBACA DI LUAR BATAS', a: B3 + 0.3, b: tBerhenti - 0.2, icon: 'arrowR' },
        { str: 'WINDOWS LANGSUNG BERHENTI', a: tBerhenti - 0.1, b: B4 + 0.4, size: 40, fill: C.red, icon: 'power' },
        { str: 'RESTART SENDIRI', a: B4 + 0.5, b: tMemuat - 0.15, icon: 'reset' },
        { str: 'MEMUAT SENSOR YANG SAMA', a: tMemuat - 0.05, b: tMacet - 0.15, icon: 'chip', size: 40 },
        { str: 'MACET LAGI', a: tMacet - 0.05, b: tBerulang + 0.65, fill: C.red, icon: 'bang' },
        { str: 'BOOT LOOP', a: tBerulang + 0.75, b: END, fill: C.red, icon: 'reset' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
