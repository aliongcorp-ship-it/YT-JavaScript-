// Chapter 5 — 30 years of history: the USD/IDR line draws itself, milestone dots pop on the
// sentences that mention them, and the two endpoint figures take the bottom band.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';

export function c5(K) {
  const { W, CH, s0, wt, rise, span, prog } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const tUlang = wt('c5s1', 'rupiah');
  const t1998 = wt('c5s2', '1998');
  const t2020 = wt('c5s3', '2020');
  const t2025 = wt('c5s3', '2025');
  const t2330 = wt('c5s4', '2.330');
  const tEnd = wt('c5s4', '18.438');
  const tPola = wt('c5s5', 'pola');
  const END = ch.end;

  // chart geometry and the sweep window
  const CX = 90;
  const CY = 500;
  const CW = 900;
  const CHH = 520;
  const A0 = s0('c5s1') - 0.15;
  const B0 = tEnd + 3.4;
  const at = (tt) => Math.max(0, Math.min(1, (tt - A0) / (B0 - A0)));

  // the milestone path of the rupiah against the dollar (year-end levels plus the famous spikes)
  const PTS = [
    [0, 2450], [0.033, 4650], [0.067, 16950], [0.1, 7020], [0.3, 9800],
    [0.567, 12156], [0.633, 14695], [0.733, 15230], [0.8, 16678],
    [0.833, 14215], [0.867, 15790], [0.933, 16230], [0.967, 16850], [1, 18438],
  ];
  const MARKS = [
    { u: 0.067, v: 16950, label: '16.950', at: at(t1998), dy: 0 },
    { u: 0.8, v: 16678, label: '16.678', at: at(t2020), dy: 0 },
    { u: 0.967, v: 16850, label: '16.850', at: at(t2025), dy: 96 },
    { u: 1, v: 18438, label: '18.438', at: at(tEnd), dy: 0 },
  ];

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', t1998 - 0.1, { gain: 0.55 });
  K.ev('tick', t2020, { gain: 0.5 });
  K.ev('ding', t2025, { gain: 0.5 });
  K.ev('pop', t2330 - 0.1, { gain: 0.5 });
  K.ev('thud', tEnd + 0.3, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 800);
    A.dust(K, t, 12, 13);

    // the line draws itself across the chapter
    const kC = prog(t, A0, B0);
    if (kC > 0.002) {
      A.historyChart(K, CX, CY, CW, CHH, kC, {
        cardK: rise(t, A0, 0.5),
        color: acc,
        pts: PTS,
        marks: MARKS,
        vmax: 19000,
        years: [['1996', 0], ['2005', 0.3], ['2013', 0.567], ['2020', 0.8], ['2026', 1]],
      });
    }

    // start figure: what it cost thirty years ago
    const k1 = rise(t, t2330 - 0.1, 0.5) * span(t, t2330 - 0.1, tEnd - 0.3);
    if (k1 > 0.001) {
      veil(K, 1075, 1372, k1);
      figure(K, 'Rp2.330', 'TAHUN 1996', W / 2, 1288, 116, '#ffffff', k1, {
        unitColor: 'rgba(236,234,227,0.8)',
      });
    }
    // end figure: today's record
    const k2 = rise(t, tEnd - 0.1, 0.5) * span(t, tEnd - 0.1, END - 0.6);
    if (k2 > 0.001) {
      veil(K, 1075, 1372, k2);
      figure(K, 'Rp18.438', 'HARI INI', W / 2, 1288, 150, acc, k2, {
        unitColor: 'rgba(236,234,227,0.8)',
      });
    }
  }

  function over(t) {
    pills(K, t, [
      { str: 'BERULANG', a: s0('c5s1') + 0.05, b: t1998 + 0.4, icon: 'reset', fill: acc },
      { str: 'TAHUN 1998', a: t1998 - 0.15, b: t2020 + 0.5, icon: 'bang', fill: acc },
      { str: '2020 & 2025', a: t2020 - 0.1, b: t2330 + 0.6, icon: 'cloud', fill: acc },
      { str: '30 TAHUN', a: t2330 - 0.1, b: tEnd + 0.7, icon: 'clock', fill: acc },
      { str: 'POLA SAMA', a: tPola - 0.1, b: END - 0.5, icon: 'layers', fill: acc },
    ]);
  }

  return { draw, over };
}
