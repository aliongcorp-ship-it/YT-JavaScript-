// Chapter 2 — the constellation: 31 satellites on six tilted planes, 55 degrees, 20,200 km up,
// and never fewer than four over the horizon. The labelled orbit diagram carries the first half;
// the roster panel counts the fleet; the altitude bars give the scale; the horizon fan closes it.
import { figure, veil, pills, row } from './stage.js';
import * as A from './art.js';

export function c2(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp, rr } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const END = ch.end;
  const tDua = wt('c2s1', 'dua');
  const tTiga = wt('c2s1', 'tiga');
  const tSatelit2 = wt('c2s2', 'satelit');
  const tBidang = wt('c2s2', 'bidang');
  const t55 = wt('c2s3', '55');
  const tSehari = wt('c2s3', 'sehari');
  const tAlt = wt('c2s4', '20.200');
  const tKm = wt('c2s4', 'kilometer');
  const t4 = wt('c2s5', '4');
  const tCakrawala = wt('c2s5', 'cakrawala');

  const DCX = 540;
  const DCY = 718;
  const DSCALE = 402;

  // altitude ladder rows: label, kilometres, bar share of the GPS altitude, note
  const ALT_ROWS = [
    {
      label: 'ISS (STASIUN LUAR ANGKASA)',
      km: 408,
      share: 0.02,
      note: '408 KM',
      col: '#8fa3bd',
    },
    {
      label: 'GPS',
      km: 20200,
      share: 1.0,
      note: '20.200 KM',
      col: '#f2c14e',
    },
    {
      label: 'GEOSTASIONER',
      km: 35786,
      share: 1.0,
      note: '35.786 KM',
      col: '#8fa3bd',
    },
  ];

  // the four satellites of the horizon shot, left to right across the sky
  const HORIZON_SATS = [
    { x: 205, y: 505, s: 92, rot: -0.16, label: 'PRN 03' },
    { x: 425, y: 438, s: 98, rot: -0.05, label: 'PRN 18' },
    { x: 655, y: 442, s: 98, rot: 0.07, label: 'PRN 24' },
    { x: 868, y: 512, s: 92, rot: 0.18, label: 'PRN 29' },
  ];
  const OBSERVER = [462, 596];

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tTiga - 0.05, { gain: 0.5 });
  K.ev('ding', tSatelit2 - 0.1, { gain: 0.55 });
  K.ev('tick', tBidang, { gain: 0.5 });
  K.ev('pop', t55 - 0.1, { gain: 0.55 });
  K.ev('thud', tAlt - 0.05, { gain: 0.5 });
  K.ev('click', t4 - 0.05, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 730);
    A.stars(K, t, 0.85);
    A.dust(K, t, 10, 7);

    // ── the six-plane diagram, assembling plane by plane ──
    const tTableIn = tBidang + 0.55;
    const tTableOut = s0('c2s3') - 0.05;
    const kDiag = rise(t, s0('c2s1') + 0.1, 0.6) *
      span(t, s0('c2s1') + 0.1, tTableIn - 0.15, 0.35, 0.4);
    const kDiag2 = rise(t, tTableOut - 0.4, 0.5) *
      span(t, tTableOut - 0.4, s0('c2s4') - 0.3, 0.35, 0.5);
    const kDiagAll = clamp(kDiag + kDiag2);
    if (kDiagAll > 0.001) {
      const up = 1.2 + 4.8 * prog(t, s0('c2s1') + 0.3, tBidang + 0.3);
      const incl = rise(t, t55 - 0.2, 0.6) * span(t, t55 - 0.2, s0('c2s4') - 0.3);
      A.orbitDiagram(K, DCX, DCY, DSCALE, kDiagAll, t, acc, {
        up: up,
        showInclination: incl > 0.5,
      });
      // ground track sweeping across the little globe on the twice-a-day sentence
      const kTrack = rise(t, tSehari - 0.4, 0.5) * span(t, tSehari - 0.4, s0('c2s4') - 0.3);
      if (kTrack > 0.001) {
        A.groundTrack(K, DCX, DCY, DSCALE * 0.34, kTrack, '#ffffff', {
          u: prog(t, tSehari - 0.4, tSehari + 2.2),
        });
        A.chip(K, '2 KALI SEHARI', DCX + 210, DCY + 150, kTrack, acc, { size: 20 });
      }
    }

    // ── the short history under the assembling diagram ──
    const kHist = rise(t, s0('c2s1') + 0.3, 0.5) * span(t, s0('c2s1') + 0.3, tSatelit2 - 0.2);
    if (kHist > 0.001) {
      A.historyStrip(K, 120, 952, 840, kHist, t, acc, {
        u: prog(t, s0('c2s1') + 0.3, tSatelit2),
      });
    }
    // ── the 11:58 period dial, bottom left, on the twice-a-day sentence ──
    const kDial = rise(t, tSehari - 0.6, 0.5) * span(t, tSehari - 0.6, s0('c2s4') - 0.3);
    if (kDial > 0.001) {
      A.periodDial(K, 88, 958, 384, 202, kDial, t, acc, {});
    }

    // ── "not two, not three" caps over the assembling diagram ──
    const kCap1 = rise(t, tDua - 0.1, 0.45) * span(t, tDua - 0.1, tSatelit2 - 0.2);
    if (kCap1 > 0.001) {
      A.caps(K, 'BUKAN DUA.', DCX, 478, 34, '#ffffff', { align: 'center', weight: 800, k: kCap1 });
    }
    const kCap2 = rise(t, tTiga - 0.1, 0.45) * span(t, tTiga - 0.1, tSatelit2 - 0.2);
    if (kCap2 > 0.001) {
      A.caps(K, 'BUKAN TIGA.', DCX, 478, 34, acc, { align: 'center', weight: 800, k: kCap2 });
    }

    const kCamChip = rise(t, tTableOut + 0.1, 0.45) * span(t, tTableOut + 0.1, s0('c2s4') - 0.3);
    if (kCamChip > 0.001) {
      A.chip(K, 'DI ATAS KITA', 380, 486, kCamChip, acc, { size: 20 });
    }

    // ── the roster panel counts the fleet on the bidang sentence ──
    const kTable = rise(t, tTableIn, 0.55) * span(t, tTableIn, tTableOut + 0.35, 0.35, 0.45);
    if (kTable > 0.001) {
      A.constellationTable(K, 88, 462, 904, kTable, t, acc, {
        up: 31 * prog(t, tTableIn + 0.2, tTableOut),
        label: '31 SATELIT OPERASIONAL',
      });
    }

    // ── the six-plane legend while the tilt is being told ──
    const kLegend = rise(t, s0('c2s3') - 0.05, 0.55) *
      span(t, s0('c2s3') - 0.05, s0('c2s4') - 0.3, 0.35, 0.5);
    if (kLegend > 0.001) {
      A.planeLegend(K, 610, 458, 378, kLegend, t, acc, {
        up: 6 * prog(t, t55, tSehari + 1.2),
      });
      A.chip(K, 'BIDANG = LAPANGAN ORBIT', 799, 1012, kLegend, acc, { size: 19 });
      K.pulse(DCX, DCY, t, t55, acc, { life: 1.0, r0: 30, r1: 160, a: 0.55 });
      const kLegCap = rise(t, t55 + 0.4, 0.45) * span(t, t55 + 0.4, s0('c2s4') - 0.3);
      if (kLegCap > 0.001) {
        A.caps(K, 'ENAM BIDANG, SEMUA MIRING SAMA', 799, 946, 26, '#ffffff', {
          align: 'center',
          weight: 800,
          k: kLegCap,
        });
        K.mono('A - B - C - D - E - F', 799, 978, 20, acc, { align: 'center', ls: 3 });
      }
    }

    // ── the 31 figure lives through the roster, then hands over to 55 ──
    const kFig31 = rise(t, tSatelit2 - 0.1, 0.5) * span(t, tSatelit2 - 0.1, t55 - 0.25);
    if (kFig31 > 0.001) {
      veil(K, 1075, 1372, kFig31);
      figure(K, '31', 'SATELIT', W / 2, 1296, 168, acc, kFig31, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }
    const kFig55 = rise(t, t55 - 0.1, 0.5) * span(t, t55 - 0.1, tAlt - 0.25);
    if (kFig55 > 0.001) {
      veil(K, 1075, 1372, kFig55);
      figure(K, '55', 'DERAJAT', W / 2, 1296, 150, '#ffffff', kFig55, { unitColor: acc });
    }

    // ── altitude ladder (sentence 4) ──
    const kAlt = rise(t, s0('c2s4') - 0.1, 0.55) * span(t, s0('c2s4') - 0.1, s0('c2s5') - 0.3, 0.35, 0.5);
    if (kAlt > 0.001) {
      const { ctx } = K;
      const bx = 150;
      const bw = 620;
      const by0 = 852;
      const stepY = 92;
      ctx.save();
      ctx.globalAlpha *= clamp(kAlt);
      K.mono('TANGGA KETINGGIAN ORBIT', bx, by0 - 34, 20, 'rgba(220,232,245,0.7)', { ls: 2 });
      ALT_ROWS.forEach((rowm, i) => {
        const ry = by0 + i * stepY;
        const ru = clamp(kAlt * 1.5 - i * 0.35);
        K.mono(rowm.label, bx, ry - 10, 20, i === 1 ? acc : 'rgba(220,232,245,0.8)', { ls: 2 });
        rr(ctx, bx, ry, bw, 34, 10);
        ctx.fillStyle = 'rgba(220,232,245,0.10)';
        ctx.fill();
        const barW = Math.max(14, bw * rowm.share * ru);
        rr(ctx, bx, ry, barW, 34, 10);
        ctx.fillStyle = rowm.col;
        ctx.globalAlpha *= clamp(kAlt);
        ctx.fill();
        K.disp(rowm.note, bx + bw + 150, ry + 28, 40, i === 1 ? acc : '#ffffff', { align: 'center', weight: 800 });
      });
      ctx.restore();
      A.chip(K, 'GPS DI TENGAH TANGGA', 460, 952, clamp(kAlt), acc, { size: 19 });
      K.pulse(770, 961, t, tAlt, acc, { life: 0.9, r0: 20, r1: 110, a: 0.55 });
      const kAltChip = rise(t, tAlt + 0.1, 0.5) * span(t, tAlt + 0.1, s0('c2s5') - 0.3);
      if (kAltChip > 0.001) {
        A.chip(K, 'HAMPIR 50 KALI LEBIH TINGGI DARI ISS', 540, 1152, kAltChip, acc, { size: 21 });
      }
    }
    const kFigAlt = rise(t, tAlt - 0.1, 0.5) * span(t, tAlt - 0.1, t4 - 0.3, 0.35, 0.45);
    if (kFigAlt > 0.001) {
      veil(K, 1075, 1372, kFigAlt);
      figure(K, '20.200', 'KM', W / 2, 1296, 150, acc, kFigAlt, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }

    // ── the horizon fan (sentence 5) ──
    const kHor = rise(t, s0('c2s5') - 0.15, 0.6) * span(t, s0('c2s5') - 0.15, END - 0.35, 0.35, 0.5);
    if (kHor > 0.001) {
      A.surfaceCloseup(K, 540, 1620, 1020, kHor, t, acc, {
        rx: OBSERVER[0],
        ry: OBSERVER[1] + 8,
        shellK: 0,
      });
      A.horizonFan(K, OBSERVER[0], OBSERVER[1], HORIZON_SATS.map((s) => [s.x, s.y]), clamp(kHor), acc, { fanR: 900 });
      for (const s of HORIZON_SATS) {
        A.satellite(K, s.x, s.y, s.s, s.rot + Math.sin(t * 0.7 + s.x * 0.01) * 0.02, kHor, t, { phase: s.x / 89 });
        A.chip(K, s.label, s.x, s.y - s.s * 0.66, kHor, acc, { size: 17 });
      }
      A.pin(K, OBSERVER[0], OBSERVER[1] - 2, 66, '#e4574c', kHor);
      A.chip(K, '4 TITIK DI LANGIT', 205, 606, kHor, acc, { size: 19 });
      K.pulse(OBSERVER[0], OBSERVER[1], t, t4, '#ffffff', { life: 0.9, r0: 22, r1: 120, a: 0.55 });
      const kPrnChip = rise(t, t4 + 0.3, 0.45) * span(t, t4 + 0.3, END - 0.6);
      if (kPrnChip > 0.001) {
        A.chip(K, 'PRN = NAMA SATELITNYA', 540, 640, kPrnChip, acc, { size: 20 });
      }
      const kObs = rise(t, t4 - 0.1, 0.45) * span(t, t4 - 0.1, END - 0.6);
      if (kObs > 0.001) {
        K.leader('KAMU DI SINI', OBSERVER[0] + 10, OBSERVER[1] - 24, OBSERVER[0] - 190, OBSERVER[1] - 130, acc, kObs, {
          sub: 'CAKRAWALA KAMU',
          size: 28,
        });
      }
      const kHorCap = rise(t, tCakrawala - 0.15, 0.5) * span(t, tCakrawala - 0.15, END - 0.6);
      if (kHorCap > 0.001) {
        A.caps(K, 'MINIMAL 4 DI LANGIT', 540, 1028, 36, '#ffffff', { align: 'center', weight: 800, k: kHorCap });
      }
    }
    const kFig4 = rise(t, t4 - 0.1, 0.5) * span(t, t4 - 0.1, END - 0.6);
    if (kFig4 > 0.001) {
      veil(K, 1075, 1372, kFig4);
      figure(K, '4', 'SATELIT', W / 2, 1296, 168, acc, kFig4, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }
  }

  function over(t) {
    // sentence 4 side card: the altitude in one line
    const kCard = rise(t, tKm - 0.1, 0.5) * span(t, tKm - 0.1, t4 + 0.4);
    if (kCard > 0.001) {
      row(K, 120, 1186, 840, kCard, {
        h: 118,
        icon: 'rocket',
        title: '20.200 KM DI ATAS KITA',
        sub: 'hampir 50 kali orbit ISS',
        color: acc,
      });
    }

    pills(K, t, [
      { str: 'KONSTELASI', a: s0('c2s1') + 0.05, b: tSatelit2 + 0.4, icon: 'globe', fill: acc },
      { str: '31 SATELIT', a: tSatelit2 - 0.15, b: tBidang + 0.9, icon: 'signal', fill: acc },
      { str: '55 DERAJAT', a: t55 - 0.15, b: tAlt + 0.5, icon: 'layers', fill: acc },
      { str: '20.200 KM', a: tAlt - 0.15, b: t4 + 0.5, icon: 'rocket', fill: acc },
      { str: 'MINIMAL 4', a: t4 - 0.15, b: END - 0.5, icon: 'eye', fill: acc },
    ]);
  }

  return { draw, over };
}
