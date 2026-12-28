// Chapter 4 — four spheres, one point. Two distance-spheres leave a lens ring, three leave
// two candidate points, the fourth kills the one in the sky and fixes the phone's cheap
// clock. The cross-section inset proves the geometry; the solver panel closes the system.
import { figure, veil, pills, row } from './stage.js';
import * as A from './art.js';

export function c4(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const END = ch.end;
  const tLingkaran = wt('c4s1', 'lingkaran');
  const tTitik2 = wt('c4s2', 'titik');
  const tBuang = wt('c4s2', 'buang');
  const tBenar = wt('c4s3', 'benar');
  const tKeempat3 = wt('c4s3', 'keempat');
  const tKeempat4 = wt('c4s4', 'keempat');
  const tJam = wt('c4s4', 'jam');
  const tMurah = wt('c4s4', 'murah');
  const tEmpat5 = wt('c4s5', 'Empat');
  const tTak = wt('c4s5', 'tak');
  const tBersamaan = wt('c4s5', 'bersamaan');

  // diagram geometry (must match trilatStage)
  const CX = 548;
  const CY = 800;
  const R = 215;
  const P_REAL = [CX, CY + R * 0.45];
  const P_WRONG = [CX, 2 * (CY - R * 0.3) - P_REAL[1]];

  // the four-step strip: number, label, sub-label
  const STEPS4 = [
    { n: 1, label: '2 BOLA', sub: 'LINGKARAN', why: 'titik di mana saja' },
    { n: 2, label: '3 BOLA', sub: '2 TITIK', why: 'satu di langit' },
    { n: 3, label: '4 BOLA', sub: '1 TITIK', why: 'sisanya di bumi' },
    { n: 4, label: '+ JAM HP', sub: 'KUNCI SISTEM', why: 'tutup persamaan' },
  ];

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tLingkaran - 0.1, { gain: 0.55 });
  K.ev('tick', tTitik2, { gain: 0.5 });
  K.ev('thud', tBuang + 0.1, { gain: 0.45 });
  K.ev('ding', tBenar - 0.05, { gain: 0.5 });
  K.ev('click', tJam - 0.05, { gain: 0.4 });
  K.ev('pop', tTak - 0.1, { gain: 0.55 });

  /** The staged sphere count, mapped from the sentence boundaries. */
  function stageAt(t) {
    return clamp(
      0.35 +
        0.75 * prog(t, s0('c4s1'), s0('c4s2')) +
        1.0 * prog(t, s0('c4s2'), s0('c4s3')) +
        0.9 * prog(t, s0('c4s3'), s0('c4s4')) +
        0.85 * prog(t, s0('c4s4'), tMurah + 1.2),
      0,
      4
    );
  }

  function draw(t) {
    A.bg(K, acc, 760);
    A.stars(K, t, 0.75);
    A.dust(K, t, 10, 5);

    const stage = stageAt(t);
    const kDiag = rise(t, s0('c4s1') - 0.05, 0.6) *
      span(t, s0('c4s1') - 0.05, s0('c4s4') - 0.4, 0.35, 0.5);

    // ── the four-step strip under the pills ──
    const kSteps = rise(t, s0('c4s1') + 0.1, 0.5) * span(t, s0('c4s1') + 0.1, END - 0.6);
    if (kSteps > 0.001) {
      const { ctx } = K;
      const y0 = 478;
      const xs = [228, 440, 652, 864];
      ctx.save();
      ctx.globalAlpha *= clamp(kSteps);
      ctx.strokeStyle = 'rgba(220,232,245,0.3)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(xs[0], y0);
      ctx.lineTo(xs[3], y0);
      ctx.stroke();
      STEPS4.forEach((st, i) => {
        const litU = clamp(stage - i * 0.92);
        const col = litU > 0.3 ? acc : 'rgba(220,232,245,0.45)';
        K.step(st.n, xs[i], y0, 27, clamp(kSteps) * (0.45 + 0.55 * litU), litU > 0.3 ? acc : '#5a6a80');
        A.caps(K, st.label, xs[i], y0 + 58, 24, col, { align: 'center', weight: 800, k: clamp(kSteps) });
        A.caps(K, st.sub, xs[i], y0 + 86, 18, 'rgba(220,232,245,0.6)', { align: 'center', weight: 700, k: clamp(kSteps * litU) });
        A.caps(K, st.why, xs[i], y0 + 112, 16, acc, { align: 'center', weight: 600, k: clamp(kSteps * litU) });
      });
      ctx.restore();
    }

    // ── the sphere diagram itself ──
    if (kDiag > 0.001) {
      A.trilatStage(K, CX, CY, R, kDiag, t, acc, { stage: stage });
    }

    // ── sentence 1: name the lens ring ──
    K.pulse(CX, CY - R * 0.3, t, tLingkaran, acc, { life: 0.9, r0: 22, r1: 120, a: 0.55 });
    const kLens = rise(t, tLingkaran - 0.15, 0.5) * span(t, tLingkaran - 0.15, tBuang + 0.5);
    if (kLens > 0.001) {
      K.leader('LINGKARAN POTONG', CX, CY - R * 0.3, 300, 668, acc, kLens, {
        sub: 'TEMPAT TITIK BERADA',
        size: 27,
      });
    }

    // ── sentence 2: cross-section proof, bottom left ──
    const kCross = rise(t, s0('c4s2') - 0.1, 0.55) * span(t, s0('c4s2') - 0.1, s0('c4s4') - 0.3, 0.35, 0.5);
    if (kCross > 0.001) {
      A.sphereCrossSection(K, 88, 972, 408, 252, kCross, t, acc, {
        u: prog(t, s0('c4s2'), tBuang + 1.4),
      });
      A.chip(K, 'IRISAN 2D DARI BOLA 3D', 292, 952, kCross, acc, { size: 19 });
    }

    // ── stage captions, right of the receiver ──
    const capY = 1018;
    const capX = 778;
    const kCap1 = rise(t, tLingkaran - 0.05, 0.45) * span(t, tLingkaran - 0.05, tTitik2 - 0.15);
    if (kCap1 > 0.001) {
      A.caps(K, 'DUA BOLA = SATU LINGKARAN', capX, capY, 30, '#ffffff', { align: 'center', weight: 800, k: kCap1 });
      A.caps(K, 'tak hingga titik di atasnya', capX, capY + 40, 24, acc, { align: 'center', weight: 700, k: kCap1 });
    }
    const kCap2 = rise(t, tTitik2 - 0.05, 0.45) * span(t, tTitik2 - 0.05, tBenar - 0.15);
    if (kCap2 > 0.001) {
      A.caps(K, 'TERSISA DUA TITIK', capX, capY, 30, '#ffffff', { align: 'center', weight: 800, k: kCap2 });
      A.caps(K, 'satu di angkasa - buang', capX, capY + 40, 24, '#e4574c', { align: 'center', weight: 700, k: kCap2 });
    }
    const kKeepPulse = rise(t, tKeempat3 - 0.15, 0.45) * span(t, tKeempat3 - 0.15, tJam + 0.3);
    if (kKeepPulse > 0.001) {
      K.pulse(P_REAL[0], P_REAL[1], t, tKeempat3, '#ffffff', { life: 0.9, r0: 18, r1: 110, a: 0.6 });
    }
    const kCap3 = rise(t, tBenar - 0.05, 0.45) * span(t, tBenar - 0.05, tJam - 0.15);
    if (kCap3 > 0.001) {
      A.caps(K, 'YANG KEEMPAT MENUTUPNYA', capX, capY, 30, acc, { align: 'center', weight: 800, k: kCap3 });
      A.caps(K, 'titik langit itu gugur', capX, capY + 40, 24, 'rgba(232,236,242,0.8)', { align: 'center', weight: 700, k: kCap3 });
    }
    const kCap4 = rise(t, tJam - 0.05, 0.45) * span(t, tJam - 0.05, s0('c4s5') - 0.3);
    if (kCap4 > 0.001) {
      A.caps(K, 'KEEMPAT = UNTUK JAM HP', 292, 1018, 30, '#f2c14e', { align: 'center', weight: 800, k: kCap4 });
      A.caps(K, 'bukan untuk posisi', 292, 1058, 24, 'rgba(232,236,242,0.8)', { align: 'center', weight: 700, k: kCap4 });
    }

    // ── sentence 2: leader on the sky point ──
    K.pulse(P_WRONG[0], P_WRONG[1], t, tBuang, '#e4574c', { life: 0.9, r0: 20, r1: 110, a: 0.6 });
    const kWrong = rise(t, tBuang - 0.15, 0.5) * span(t, tBuang - 0.15, tKeempat3 + 0.4);
    if (kWrong > 0.001) {
      K.leader('DI ANGKASA', P_WRONG[0] + 18, P_WRONG[1], 792, 592, '#e4574c', kWrong, {
        sub: 'BUANG SAJA',
        size: 27,
      });
    }

    const kSat4Chip = rise(t, tKeempat3 - 0.1, 0.45) * span(t, tKeempat3 - 0.1, tJam + 0.3);
    if (kSat4Chip > 0.001) {
      A.chip(K, 'PRN 31 = SATELIT KE-4', CX - R * 1.05, CY + R * 0.3 + 92, kSat4Chip, '#f2c14e', { size: 19 });
    }

    // ── sentence 4: why the fourth sphere exists — the two clock stamps ──
    const kPhone4 = rise(t, tJam - 0.1, 0.55) * span(t, tJam - 0.1, s0('c4s5') - 0.3, 0.35, 0.5);
    if (kPhone4 > 0.001) {
      A.signalClockScene(K, 92, 472, 896, 438, kPhone4, t, '#f2c14e', {});
      const kStampLead = rise(t, tMurah - 0.1, 0.5) * span(t, tMurah - 0.1, s0('c4s5') - 0.3);
      if (kStampLead > 0.001) {
        K.leader('JAM HP YANG MURAH', 800, 800, 330, 932, '#f2c14e', kStampLead, {
          sub: 'STEMPELNYA MELENCENG',
          size: 26,
        });
        A.chip(K, 'DT MELENCENG = JARAK MELENCENG', 700, 952, kStampLead, '#e4574c', { size: 20 });
      }
    }

    // ── sentence 5: the solver panel takes the stage ──
    const kCards = rise(t, s0('c4s5') - 0.1, 0.5) * span(t, s0('c4s5') - 0.1, END - 0.6, 0.35, 0.5);
    if (kCards > 0.001) {
      A.solveSteps(K, 92, 488, 896, kCards, t, acc, {
        u: prog(t, tEmpat5, tTak + 0.7),
      });
    }
    const kSolve = rise(t, tTak - 0.2, 0.55) * span(t, tTak - 0.2, END - 0.6, 0.35, 0.5);
    if (kSolve > 0.001) {
      A.solvePanel(K, 88, 740, 904, kSolve, t, acc, {
        u: prog(t, tTak, tBersamaan + 0.8),
      });
    }
    const kFig = rise(t, tTak - 0.1, 0.5) * span(t, tTak - 0.1, END - 0.6);
    if (kFig > 0.001) {
      veil(K, 1075, 1372, kFig);
      figure(K, '4', 'TAK DIKENAL', W / 2, 1296, 158, acc, kFig, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }
  }

  function over(t) {
    // sentence 3 card: one point survives
    const kStat3 = rise(t, tBenar - 0.05, 0.5) * span(t, tBenar - 0.05, tJam + 0.5);
    if (kStat3 > 0.001) {
      row(K, 88, 1196, 404, kStat3, {
        h: 118,
        icon: 'check',
        title: '1 TITIK BENAR',
        sub: 'di permukaan Bumi',
        color: '#2fbf87',
      });
    }
    // sentence 4 row: the cheap clock
    const kRow4 = rise(t, tMurah - 0.05, 0.5) * span(t, tMurah - 0.05, s0('c4s5') - 0.2);
    if (kRow4 > 0.001) {
      row(K, 88, 1196, 404, kRow4, {
        h: 118,
        icon: 'clock',
        title: 'JAM HP MURAH',
        sub: 'itu yang dikoreksi',
        color: '#f2c14e',
      });
    }

    // sentence 1 card: two spheres, one ring
    const kRow1b = rise(t, tLingkaran - 0.05, 0.5) * span(t, tLingkaran - 0.05, tTitik2 - 0.1);
    if (kRow1b > 0.001) {
      row(K, 88, 1196, 404, kRow1b, {
        h: 118,
        icon: 'globe',
        title: '2 BOLA = 1 LINGKARAN',
        sub: 'belum cukup',
        color: acc,
      });
    }

    // sentence 2 card, bottom right (kept clear of the cross-section inset)
    const kRow2b = rise(t, tTitik2 - 0.05, 0.5) * span(t, tTitik2 - 0.05, tBenar - 0.1);
    if (kRow2b > 0.001) {
      row(K, 612, 1196, 380, kRow2b, {
        h: 118,
        icon: 'cross',
        title: 'DUA TITIK TERSISA',
        sub: 'satu harus dibuang',
        color: '#e4574c',
      });
    }

    pills(K, t, [
      { str: '2 BOLA', a: s0('c4s1') + 0.05, b: tTitik2 + 0.4, icon: 'globe', fill: acc },
      { str: '3 BOLA', a: tTitik2 - 0.15, b: tBenar + 0.5, icon: 'layers', fill: acc },
      { str: 'TITIK BENAR', a: tBenar - 0.15, b: tJam + 0.5, icon: 'check', fill: acc },
      { str: 'JAM MURAH', a: tJam - 0.15, b: tEmpat5 + 0.5, icon: 'clock', fill: acc },
      { str: '4 TAK DIKENAL', a: tEmpat5 - 0.15, b: END - 0.5, icon: 'speed', fill: acc },
    ]);
  }

  return { draw, over };
}
