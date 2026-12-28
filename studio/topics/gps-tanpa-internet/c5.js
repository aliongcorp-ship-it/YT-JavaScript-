// Chapter 5 — atomic clocks and Einstein's correction. A satellite clock must be right to
// nanoseconds because one microsecond is 300 metres; relativity makes the orbit clock run
// fast (+45 gravity, -7 motion, +38 net per day), so the factory pre-tunes its frequency.
import { figure, veil, pills, row } from './stage.js';
import * as A from './art.js';

export function c5(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp, rr } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const END = ch.end;
  const tAtom = wt('c5s1', 'atom');
  const tJam1 = wt('c5s1', 'jam');
  const t1us = wt('c5s2', '1');
  const t300 = wt('c5s2', '300');
  const tMikro2 = wt('c5s2', 'mikrodetik');
  const tCepat = wt('c5s3', 'cepat');
  const tGravitasi = wt('c5s3', 'gravitasi');
  const t45 = wt('c5s4', '45');
  const t7 = wt('c5s4', '7');
  const t38 = wt('c5s5', '38');
  const t11 = wt('c5s5', '11');
  const tPrasetel = wt('c5s6', 'diprasetel');
  const tFreq = wt('c5s6', '10,22999999543');

  // the two relativistic terms, as the bars spell them
  const GAIN_ROWS = [
    {
      chip: 'RELATIVITAS UMUM',
      col: '#e4574c',
      y: 560,
    },
    {
      chip: 'RELATIVITAS KHUSUS',
      col: '#8fa3bd',
      y: 648,
    },
  ];

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('ding', tAtom - 0.05, { gain: 0.5 });
  K.ev('tick', t1us, { gain: 0.5 });
  K.ev('pop', t300 - 0.1, { gain: 0.55 });
  K.ev('thud', tCepat + 0.1, { gain: 0.45 });
  K.ev('pop', t45 - 0.1, { gain: 0.55 });
  K.ev('tick', t7, { gain: 0.5 });
  K.ev('ding', t38 + 0.1, { gain: 0.5 });
  K.ev('click', tFreq - 0.1, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 750);
    A.stars(K, t, 0.7);
    A.dust(K, t, 10, 9);
    const { ctx } = K;

    // ── sentence 1: the caesium fountain hero ──
    const kAtom = rise(t, s0('c5s1') - 0.05, 0.6) *
      span(t, s0('c5s1') - 0.05, s0('c5s2') + 0.9, 0.35, 0.5);
    if (kAtom > 0.001) {
      A.atomFountainScene(K, 92, 462, 896, 472, kAtom, t, acc, {
        u: prog(t, s0('c5s1'), tAtom + 0.6),
      });
      A.chip(K, 'ATOM BERGETAR, JAM BERJALAN', 540, 962, kAtom, acc, { size: 20 });
      const kAtomChip = rise(t, tJam1 + 1.2, 0.5) * span(t, tJam1 + 1.2, s0('c5s2') + 0.6);
      if (kAtomChip > 0.001) {
        A.chip(K, 'SEPRESISI ATOM', 540, 492, kAtomChip, acc, { size: 22 });
      }
    }

    // ── sentence 2: one microsecond is 300 metres; the ghost pin slides ──
    const kDrift = rise(t, s0('c5s2') - 0.1, 0.55) *
      span(t, s0('c5s2') - 0.1, s0('c5s3') - 0.3, 0.35, 0.5);
    if (kDrift > 0.001) {
      A.driftScene(K, 92, 478, 896, 330, kDrift, t, acc, {
        u: 0.14 * prog(t, s0('c5s2'), s0('c5s3')),
      });
      const kDriftChip = rise(t, t300 - 0.15, 0.45) * span(t, t300 - 0.15, s0('c5s3') - 0.3);
      if (kDriftChip > 0.001) {
        A.chip(K, 'ERROR MULAI TERLIHAT', 540, 462, kDriftChip, '#e4574c', { size: 20 });
      }
      // the 1-microsecond ruler under the drift map
      const kRul2 = rise(t, tMikro2 - 0.1, 0.5) * span(t, tMikro2 - 0.1, s0('c5s3') - 0.3);
      if (kRul2 > 0.001) {
        const x0 = 170;
        const x1 = 910;
        const y0 = 884;
        ctx.save();
        ctx.globalAlpha *= clamp(kRul2);
        K.mono('1 MIKRODETIK', x0, y0 - 26, 20, '#ffffff', { ls: 2 });
        ctx.strokeStyle = 'rgba(220,232,245,0.4)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y0);
        ctx.stroke();
        for (let i = 0; i <= 20; i++) {
          const tx = x0 + ((x1 - x0) * i) / 20;
          ctx.lineWidth = i % 5 === 0 ? 3.5 : 2;
          ctx.strokeStyle = i >= 18 ? '#e4574c' : 'rgba(220,232,245,0.65)';
          ctx.beginPath();
          ctx.moveTo(tx, y0 - 9);
          ctx.lineTo(tx, y0 + (i % 5 === 0 ? 16 : 9));
          ctx.stroke();
        }
        ctx.fillStyle = '#e4574c';
        ctx.beginPath();
        ctx.arc(x1, y0, 9, 0, K.TAU);
        ctx.fill();
        K.mono('= 300 METER', x1, y0 - 26, 20, '#e4574c', { align: 'right', ls: 2 });
        ctx.restore();
      }
    }
    const kFig300 = rise(t, t300 - 0.1, 0.5) * span(t, t300 - 0.1, tCepat - 0.25, 0.35, 0.45);
    if (kFig300 > 0.001) {
      veil(K, 1075, 1372, kFig300);
      figure(K, '300', 'METER', W / 2, 1300, 162, acc, kFig300, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }

    // ── sentence 3: twin clocks, the orbit one gains ──
    const kTwin = rise(t, s0('c5s3') - 0.1, 0.6) *
      span(t, s0('c5s3') - 0.1, s0('c5s4') - 0.3, 0.35, 0.5);
    if (kTwin > 0.001) {
      A.clockCompare(K, 92, 468, 896, kTwin, t, acc, {
        skew: 0.16 * prog(t, s0('c5s3'), tGravitasi + 1.2),
        h: 440,
      });
      const kOrbitPulse = rise(t, tCepat - 0.1, 0.45) * span(t, tCepat - 0.1, s0('c5s4') - 0.3);
      if (kOrbitPulse > 0.001) {
        K.pulse(361, 499, t, tCepat, acc, { life: 0.9, r0: 30, r1: 140, a: 0.55 });
      }
      const kGroundPulse = rise(t, tGravitasi - 0.1, 0.45) * span(t, tGravitasi - 0.1, s0('c5s4') - 0.3);
      if (kGroundPulse > 0.001) {
        K.pulse(737, 776, t, tGravitasi, '#ffffff', { life: 0.9, r0: 24, r1: 110, a: 0.5 });
      }
      const kWell = rise(t, tGravitasi - 0.1, 0.5) * span(t, tGravitasi - 0.1, s0('c5s4') - 0.3);
      if (kWell > 0.001) {
        K.leader('GRAVITASI LEBIH LEMAH', 620, 812, 330, 880, acc, kWell, {
          sub: 'DI SUMUR ITU, WAKTU JALAN CEPAT',
          size: 26,
        });
        A.caps(K, 'LEBIH CEPAT DI ORBIT', 540, 1006, 34, '#ffffff', { align: 'center', weight: 800, k: kWell });
      }
    }

    // ── sentence 4: the +45 / -7 bookkeeping bars ──
    const kBars = rise(t, s0('c5s4') - 0.1, 0.55) *
      span(t, s0('c5s4') - 0.1, s0('c5s5') - 0.3, 0.35, 0.5);
    if (kBars > 0.001) {
      A.relativityBars(K, 120, 512, 840, kBars, t, acc, {
        u: prog(t, t45 - 0.3, t7 + 1.6),
      });
      const kP45 = rise(t, t45 - 0.1, 0.4) * span(t, t45 - 0.1, t7 + 0.3);
      if (kP45 > 0.001) {
        A.chip(K, GAIN_ROWS[0].chip, 812, GAIN_ROWS[0].y, kP45, GAIN_ROWS[0].col, { size: 20 });
      }
      const kP7 = rise(t, t7 - 0.1, 0.4) * span(t, t7 - 0.1, s0('c5s5') - 0.3);
      if (kP7 > 0.001) {
        A.chip(K, GAIN_ROWS[1].chip, 812, GAIN_ROWS[1].y, kP7, GAIN_ROWS[1].col, { size: 20 });
      }
    }
    const kFig45 = rise(t, t45 - 0.1, 0.5) * span(t, t45 - 0.1, t38 - 0.25, 0.35, 0.45);
    if (kFig45 > 0.001) {
      veil(K, 1075, 1372, kFig45);
      figure(K, '+45', 'MIKRODETIK', W / 2, 1300, 140, '#e4574c', kFig45, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }

    // ── sentence 5: the hourly table and the 38 / 11 figures ──
    const kTable = rise(t, s0('c5s5') - 0.1, 0.55) *
      span(t, s0('c5s5') - 0.1, s0('c5s6') - 0.3, 0.35, 0.5);
    if (kTable > 0.001) {
      A.hourlyTable(K, 92, 478, 896, kTable, t, acc, {
        u: prog(t, s0('c5s5'), t11 + 0.8),
      });
      K.pulse(700, 890, t, t11, '#e4574c', { life: 0.9, r0: 22, r1: 110, a: 0.5 });
      const kNet = rise(t, t38 - 0.1, 0.45) * span(t, t38 - 0.1, s0('c5s6') - 0.3);
      if (kNet > 0.001) {
        A.chip(K, 'NETTO +38', 540, 966, kNet, acc, { size: 22 });
      }
    }
    const kFig38 = rise(t, t38 - 0.1, 0.5) * span(t, t38 - 0.1, t11 - 0.25, 0.35, 0.45);
    if (kFig38 > 0.001) {
      veil(K, 1075, 1372, kFig38);
      figure(K, '38', 'MIKRODETIK/HARI', W / 2, 1300, 128, acc, kFig38, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }
    const kFig11 = rise(t, t11 - 0.1, 0.5) * span(t, t11 - 0.1, tPrasetel - 0.25, 0.35, 0.45);
    if (kFig11 > 0.001) {
      veil(K, 1075, 1372, kFig11);
      figure(K, '11', 'KM PER HARI', W / 2, 1300, 148, '#e4574c', kFig11, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }

    // ── sentence 6: factory pre-set frequency ──
    const kFreq = rise(t, s0('c5s6') - 0.1, 0.55) * span(t, s0('c5s6') - 0.1, END - 0.6, 0.35, 0.5);
    if (kFreq > 0.001) {
      A.freqPanel(K, 120, 492, 840, kFreq, t, acc, {
        u: prog(t, tPrasetel, tFreq + 0.8),
      });
      const kDial = rise(t, tFreq - 0.2, 0.5) * span(t, tFreq - 0.2, END - 0.6);
      if (kDial > 0.001) {
        A.freqDial(K, 220, 902, 640, kDial, t, acc, {
          frac: 0.02 + 0.06 * prog(t, tFreq, END - 1),
        });
        K.mono('NOMINAL 10,23000000000', 220, 848, 19, 'rgba(220,232,245,0.65)', { ls: 2 });
        K.mono('PRASETEL 10,22999999543', 860, 848, 19, acc, { align: 'right', ls: 2 });
        A.caps(K, 'DIKOREKSI SEBELUM TERBANG', 540, 990, 34, '#ffffff', { align: 'center', weight: 800, k: kDial });
        K.pulse(540, 660, t, tFreq, acc, { life: 0.8, r0: 30, r1: 150, a: 0.5 });
        K.leader('SELISIHNYA KECIL', 452, 618, 300, 522, acc, kDial, {
          sub: 'TAPI MENENTUKAN 11 KM',
          size: 24,
        });
      }
    }
  }

  function over(t) {
    // sentence 2 card
    const kStat2 = rise(t, t300 - 0.05, 0.5) * span(t, t300 - 0.05, tCepat + 0.3);
    if (kStat2 > 0.001) {
      row(K, 120, 1196, 840, kStat2, {
        h: 118,
        icon: 'cross',
        title: '1 MIKRODETIK = 300 METER',
        sub: 'sekecil itu batasnya',
        color: '#e4574c',
      });
    }
    // sentence 3 card: gains in orbit
    const kRow3b = rise(t, tCepat - 0.05, 0.5) * span(t, tCepat - 0.05, t45 + 0.4);
    if (kRow3b > 0.001) {
      row(K, 120, 1196, 840, kRow3b, {
        h: 118,
        icon: 'bolt',
        title: 'JAM ORBIT MENDAHULUI',
        sub: 'karena gravitasi lebih lemah',
        color: acc,
      });
    }
    // sentence 6 row
    const kRow6 = rise(t, tPrasetel - 0.05, 0.5) * span(t, tPrasetel - 0.05, END - 0.6);
    if (kRow6 > 0.001) {
      row(K, 120, 1196, 840, kRow6, {
        h: 118,
        icon: 'wrench',
        title: 'PRASETEL DI BUMI',
        sub: 'diparaf sebelum satelit diluncurkan',
        color: acc,
      });
    }

    pills(K, t, [
      { str: 'JAM ATOM', a: s0('c5s1') + 0.05, b: t1us + 0.4, icon: 'clock', fill: acc },
      { str: '1 MIKRODETIK', a: t1us - 0.15, b: tCepat + 0.5, icon: 'speed', fill: acc },
      { str: 'LEBIH CEPAT', a: tCepat - 0.15, b: t45 + 0.5, icon: 'bolt', fill: acc },
      { str: '45 MINUS 7', a: t45 - 0.15, b: t38 + 0.5, icon: 'layers', fill: acc },
      { str: '38 MIKRODETIK', a: t38 - 0.15, b: tPrasetel + 0.5, icon: 'wave', fill: acc },
      { str: 'DIPRASETEL', a: tPrasetel - 0.15, b: END - 0.5, icon: 'gear', fill: acc },
    ]);
  }

  return { draw, over };
}
