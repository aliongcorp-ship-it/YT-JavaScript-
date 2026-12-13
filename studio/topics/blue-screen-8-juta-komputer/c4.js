// Chapter 4 — the impact. Behind a soft, darkened wall of blue screens, the counters and the rows of
// the damage: flights cancelled and delayed, hospitals, banks and 911, the manual check-in in
// Indonesia with its queue at Soekarno-Hatta, and the loss of the big American companies.
import { figure, veil, fmt, stat, row, pills } from './stage.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, rise, span, count, ctx } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const B4 = s0('c4s4') - 0.35;
  const END = ch.end + 0.5;
  const t4700 = wt('c4s1', '4.700');
  const t42 = wt('c4s1', '42');
  const tRs = wt('c4s2', 'Rumah');
  const tBank = wt('c4s2', 'bank');
  const t911 = wt('c4s2', '911');
  const tIndo = wt('c4s3', 'Indonesia');
  const tCitilink = wt('c4s3', 'Citilink');
  const tManual = wt('c4s3', 'manual');
  const tAntrean = wt('c4s3', 'antrean');
  const tRugi = wt('c4s4', 'merugi');
  const t54 = wt('c4s4', '5,4');
  const TAG = 28;
  const wCitilink = K.measure('CITILINK', 700, TAG, K.MONO, 2) + TAG * 1.7;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('error', t4700 - 0.05, { gain: 0.4 });
  K.ev('error', t42 - 0.05, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tRs - 0.15, { gain: 0.4 });
  K.ev('pop', tBank - 0.15, { gain: 0.4 });
  K.ev('pop', t911 - 0.15, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tCitilink - 0.1, { gain: 0.4 });
  K.ev('error', tManual - 0.05, { gain: 0.4 });
  for (let i = 0; i < 12; i++) K.ev('tick', tAntrean - 0.2 + i * 0.13, { gain: 0.25 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('thud', t54 - 0.05, { gain: 0.45 });

  function draw(t) {
    const v = ST.view(t, [[0, 'wall']]);
    ST.show(v, { soft: true, dim: 0.38 });
    // ---- the flights
    const k1a = rise(t, t4700 - 0.35, 0.45) * span(t, t4700 - 0.35, B2 + 0.1);
    if (k1a > 0.001) stat(K, 50, 590, 470, 430, k1a, { icon: 'plane', color: C.red, value: fmt(count(t, t4700 - 0.1, 1.0, 0, 4700)), label: 'PENERBANGAN', label2: 'DIBATALKAN' });
    const k1b = rise(t, t42 - 0.3, 0.45) * span(t, t42 - 0.3, B2 + 0.1);
    if (k1b > 0.001) stat(K, 560, 590, 470, 430, k1b, { icon: 'clock', color: acc, value: fmt(count(t, t42 - 0.1, 1.0, 0, 42000)), label: 'PENERBANGAN', label2: 'TERTUNDA' });
    // ---- hospitals, banks, 911
    const hold = span(t, 0, B3 + 0.1);
    row(K, 90, 590, 900, rise(t, tRs - 0.2, 0.45) * hold, { h: 160, icon: 'hospital', color: C.red, title: 'RUMAH SAKIT', sub: 'Operasi ditunda' });
    row(K, 90, 770, 900, rise(t, tBank - 0.2, 0.45) * hold, { h: 160, icon: 'bank', color: acc, title: 'BANK', sub: 'Berhenti melayani' });
    row(K, 90, 950, 900, rise(t, t911 - 0.2, 0.45) * hold, { h: 160, icon: 'call', color: C.red, title: 'LAYANAN 911', sub: 'Ikut terganggu' });
    // ---- Indonesia: manual check-in and the queue
    const k3 = rise(t, tIndo - 0.3, 0.5) * span(t, tIndo - 0.3, B4 + 0.1);
    if (k3 > 0.001) {
      K.card(70, 560, 940, 560, k3, { r: 28, accent: acc, fill: 'rgba(11,13,18,0.92)' });
      ctx.save();
      ctx.globalAlpha *= Math.min(1, k3 * 2.4);
      K.badge('globe', 142, 632, 40, 1, acc);
      K.disp('INDONESIA', 204, 652, 56, C.paper, { weight: 800 });
      K.tag('CITILINK', 110, 742, rise(t, tCitilink - 0.1, 0.4), { size: TAG });
      K.tag('INDONESIA AIRASIA', 110 + wCitilink + 18, 742, rise(t, tCitilink + 0.3, 0.4), { size: TAG });
      K.plate('CHECK-IN MANUAL', 110, 846, rise(t, tManual - 0.1, 0.4), { size: 42, fill: C.red });
      // the queue at the airport
      const n = Math.round(4 + 14 * prog(t, tAntrean - 0.2, tAntrean + 1.6));
      for (let i = 0; i < n; i++) {
        const x = 124 + i * 45;
        ctx.fillStyle = i < 4 ? 'rgba(236,234,227,0.55)' : acc;
        ctx.beginPath();
        ctx.arc(x, 940, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        K.rr(ctx, x - 15, 958, 30, 34, 12);
        ctx.fill();
      }
      K.mono('ANTREAN SOEKARNO-HATTA', 110, 1056, 26, C.dim, { ls: 2, alpha: rise(t, tAntrean - 0.3, 0.4) });
      ctx.restore();
    }
    // ---- the loss
    const k4 = rise(t, t54 - 0.2, 0.45) * span(t, t54 - 0.2, END);
    if (k4 > 0.001) {
      veil(K, 1060, 1350, k4);
      K.mono('KERUGIAN PERUSAHAAN BESAR AS', W / 2, 1162, 26, C.paper, { align: 'center', ls: 2, alpha: Math.min(1, k4 * 2.2) });
      figure(K, fmt(count(t, t54 - 0.1, 1.1, 0, 5.4), 1), 'MILIAR DOLAR', W / 2, 1298, 150, '#ffffff', k4, { unitColor: acc });
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'PENERBANGAN', a: ch.start + 0.4, b: t4700 - 0.25, icon: 'plane' },
        { str: '4.700 DIBATALKAN', a: t4700 - 0.15, b: t42 - 0.2, fill: C.red, icon: 'cross' },
        { str: '42.000 TERTUNDA', a: t42 - 0.1, b: B2 + 0.1, icon: 'clock' },
        { str: 'RUMAH SAKIT', a: B2 + 0.3, b: tBank - 0.2, icon: 'hospital' },
        { str: 'BANK', a: tBank - 0.1, b: t911 - 0.2, icon: 'bank' },
        { str: 'LAYANAN 911', a: t911 - 0.1, b: B3 + 0.1, icon: 'call' },
        { str: 'INDONESIA', a: B3 + 0.3, b: tCitilink - 0.1, icon: 'globe' },
        { str: 'CITILINK & AIRASIA', a: tCitilink, b: tManual - 0.2, size: 40 },
        { str: 'CHECK-IN MANUAL', a: tManual - 0.1, b: tAntrean + 0.1, fill: C.red, icon: 'list' },
        { str: 'ANTREAN MEMANJANG', a: tAntrean + 0.2, b: B4 + 0.1, icon: 'walk' },
        { str: 'PERUSAHAAN BESAR AS', a: B4 + 0.3, b: tRugi - 0.2 },
        { str: 'MERUGI 5,4 MILIAR DOLAR', a: tRugi - 0.1, b: END, fill: C.red, icon: 'coin', size: 40 },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
