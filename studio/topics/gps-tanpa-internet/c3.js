// Chapter 3 — time becomes distance. Every satellite broadcasts its own position and its
// clock reading; the phone subtracts the arrival stamps and multiplies by the speed of
// light. The pseudorange scene grows the ruled beam and the sphere surface it implies.
import { figure, veil, pills, row } from './stage.js';
import * as A from './art.js';

export function c3(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp, rr } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const END = ch.end;
  const tPosisi = wt('c3s1', 'posisi');
  const tWaktu1 = wt('c3s1', 'waktu');
  const tCahaya = wt('c3s2', 'cahaya');
  const t299 = wt('c3s2', '299.792');
  const tSelisih = wt('c3s3', 'selisih');
  const tKali = wt('c3s3', 'mengalikannya');
  const tJarak = wt('c3s4', 'jarak');
  const tPseudo = wt('c3s4', 'pseudorange');
  const tTahu = wt('c3s5', 'tahu');
  const tBola = wt('c3s5', 'bola');

  // kilometre markers along the 20,200 km ruler of sentence 2
  const KM_MARKS = [
    { km: 0, label: '0 KM' },
    { km: 5000, label: '5.000' },
    { km: 10000, label: '10.000' },
    { km: 15000, label: '15.000' },
    { km: 20200, label: '20.200 KM' },
  ];

  // the two clock stamps the phone subtracts
  const STAMPS = [
    { x: 132, y: 1016, title: 'Satelit kirim', val: '12:00:00,000' },
    { x: 948, y: 1016, title: 'HP terima', val: '+67 MS' },
  ];

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tPosisi - 0.1, { gain: 0.5 });
  K.ev('ding', tWaktu1 - 0.05, { gain: 0.5 });
  K.ev('tick', t299 - 0.1, { gain: 0.5 });
  K.ev('pop', tSelisih - 0.1, { gain: 0.55 });
  K.ev('thud', tKali + 0.2, { gain: 0.45 });
  K.ev('click', tPseudo - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 740);
    A.stars(K, t, 0.8);
    A.dust(K, t, 10, 11);

    // ── sentence 1-2: the satellite shouting position + time ──
    const kStack = rise(t, s0('c3s1') - 0.05, 0.6) *
      span(t, s0('c3s1') - 0.05, s0('c3s3') - 0.25, 0.35, 0.5);
    if (kStack > 0.001) {
      A.broadcastStack(K, 92, 458, 896, 500, kStack, t, acc, { label: 'PRN 12' });
      const kCodePulse = rise(t, tPosisi + 0.2, 0.45) * span(t, tPosisi + 0.2, s0('c3s3') - 0.25);
      if (kCodePulse > 0.001) {
        K.pulse(540, 536, t, tPosisi, acc, { life: 0.9, r0: 26, r1: 140, a: 0.5 });
      }
      const kTwo = rise(t, tWaktu1 - 0.1, 0.5) * span(t, tWaktu1 - 0.1, s0('c3s3') - 0.25);
      if (kTwo > 0.001) {
        A.chip(K, 'POSISI', 330, 512, kTwo, acc, { size: 22 });
        A.chip(K, 'WAKTU', 752, 512, kTwo, '#2fbf87', { size: 22 });
      }
    }

    // ── sentence 2: the light-speed ruler under the broadcast ──
    const kRuler = rise(t, tCahaya - 0.1, 0.5) * span(t, tCahaya - 0.1, s0('c3s3') - 0.25, 0.35, 0.45);
    if (kRuler > 0.001) {
      const { ctx } = K;
      const x0 = 132;
      const x1 = 948;
      const y0 = 1004;
      ctx.save();
      ctx.globalAlpha *= clamp(kRuler);
      ctx.strokeStyle = 'rgba(220,232,245,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y0);
      ctx.stroke();
      for (const m of KM_MARKS) {
        const mx = x0 + ((x1 - x0) * m.km) / 20200;
        ctx.strokeStyle = m.km === 20200 ? acc : 'rgba(220,232,245,0.6)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(mx, y0 - 10);
        ctx.lineTo(mx, y0 + 10);
        ctx.stroke();
        K.mono(m.label, mx, y0 + 36, 18, m.km === 20200 ? acc : 'rgba(220,232,245,0.65)', { align: 'center', ls: 1 });
      }
      // the pulse that rides the ruler endlessly at light speed
      const pu = ((t * 0.45) % 1 + 1) % 1;
      const px2 = x0 + (x1 - x0) * pu;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px2, y0, 8, 0, K.TAU);
      ctx.fill();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px2, y0, 16, 0, K.TAU);
      ctx.stroke();
      ctx.restore();
      for (const s of STAMPS) {
        K.mono(s.title.toUpperCase(), s.x, s.y - 52, 18, 'rgba(220,232,245,0.65)', { align: s.x < 540 ? 'left' : 'right', ls: 2 });
        K.disp(s.val, s.x, s.y - 14, 44, '#ffffff', { align: s.x < 540 ? 'left' : 'right', weight: 800 });
        void rr;
      }
    }
    K.pulse(540, 1004, t, t299, acc, { life: 0.9, r0: 24, r1: 130, a: 0.5 });
    const kRulCap = rise(t, t299 - 0.2, 0.5) * span(t, t299 - 0.2, tSelisih - 0.3);
    if (kRulCap > 0.001) {
      A.caps(K, 'CAHAYA MENEMPUH 20.200 KM DALAM 67 MILIDETIK', 540, 1086, 28, '#ffffff', {
        align: 'center',
        weight: 800,
        k: kRulCap,
      });
    }
    const kFigC = rise(t, t299 - 0.1, 0.5) * span(t, t299 - 0.1, tSelisih - 0.3, 0.35, 0.45);
    if (kFigC > 0.001) {
      veil(K, 1075, 1372, kFigC);
      figure(K, '299.792', 'KM/DETIK', W / 2, 1300, 132, acc, kFigC, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }

    // ── sentence 3-4: pseudorange scene, beam ruled, sphere growing ──
    const kPseudo = rise(t, s0('c3s3') - 0.15, 0.55) *
      span(t, s0('c3s3') - 0.15, s0('c3s5') - 0.3, 0.35, 0.5);
    if (kPseudo > 0.001) {
      const uBeam = prog(t, tSelisih - 0.1, tJarak + 0.8);
      A.pseudorangeScene(K, 92, 452, 896, 540, kPseudo, t, acc, { u: uBeam, chips: 1 });
      K.pulse(809, 538, t, tSelisih, acc, { life: 0.9, r0: 26, r1: 130, a: 0.55 });
      const kRecvPulse = rise(t, tKali - 0.1, 0.45) * span(t, tKali - 0.1, tPseudo + 0.4);
      if (kRecvPulse > 0.001) {
        K.pulse(289, 916, t, tKali, acc, { life: 0.9, r0: 22, r1: 130, a: 0.65 });
        A.chip(K, 'JARAKNYA SAMA KE MANA-MANA', 540, 1000, kRecvPulse, acc, { size: 20 });
      }
      const kMul = rise(t, tKali - 0.1, 0.5) * span(t, tKali - 0.1, tPseudo + 0.4);
      if (kMul > 0.001) {
        // the multiplication, drawn as a small equation plate bottom centre
        const { ctx } = K;
        const ex = 300;
        const ey = 1030;
        ctx.save();
        ctx.globalAlpha *= clamp(kMul);
        rr(ctx, ex, ey, 480, 74, 16);
        ctx.fillStyle = 'rgba(9,13,19,0.94)';
        ctx.fill();
        ctx.strokeStyle = K.rgba(acc, 0.7);
        ctx.lineWidth = 2;
        ctx.stroke();
        K.mono('SELISIH WAKTU', ex + 30, ey + 48, 22, '#ffffff', { ls: 1 });
        A.mulX(K, ex + 232, ey + 37, 26, acc, 1);
        K.mono('CAHAYA', ex + 262, ey + 48, 22, acc, { ls: 1 });
        K.mono('= JARAK', ex + 368, ey + 48, 22, '#2fbf87', { ls: 1 });
        ctx.restore();
      }
    }

    // ── sentence 4: what the ephemeris contains ──
    const kEph = rise(t, tJarak + 0.1, 0.55) * span(t, tJarak + 0.1, s0('c3s5') - 0.3, 0.35, 0.5);
    if (kEph > 0.001) {
      A.ephemerisPanel(K, 92, 478, 540, kEph, t, acc, { prn: 12 });
      K.pulse(540, 774, t, tJarak, acc, { life: 0.9, r0: 18, r1: 90, a: 0.5 });
      const kMsg = rise(t, tPseudo - 0.35, 0.55) * span(t, tPseudo - 0.35, s0('c3s5') - 0.3);
      if (kMsg > 0.001) {
        A.messageTimeline(K, 92, 852, 896, kMsg, t, acc, { h: 168 });
        K.pulse(92 + 896 * 0.3, 852 + 84, t, tPseudo, acc, { life: 0.9, r0: 24, r1: 120, a: 0.55 });
        K.leader('EPHEMERIS DI SF2-SF3', 632, 640, 790, 560, acc, rise(t, tPseudo - 0.6, 0.5) * span(t, tPseudo - 0.6, s0('c3s5') - 0.3), {
          sub: 'POSISI PENUH SATELIT ITU',
          size: 25,
        });
      }
      const kBits = rise(t, tJarak + 0.9, 0.5) * span(t, tJarak + 0.9, tPseudo + 0.2, 0.35, 0.45);
      if (kBits > 0.001) {
        A.bitRiver(K, 92, 1046, 896, kBits, t, acc, {});
      }
    }
    const kFigP = rise(t, tPseudo - 0.1, 0.5) * span(t, tPseudo - 0.1, tBola - 0.3, 0.35, 0.45);
    if (kFigP > 0.001) {
      veil(K, 1075, 1372, kFigP);
      figure(K, 'PSEUDORANGE', 'JARAK', W / 2, 1300, 104, acc, kFigP, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }

    // ── sentence 5: one satellite = one sphere surface ──
    const kSurf = rise(t, s0('c3s5') - 0.15, 0.6) * span(t, s0('c3s5') - 0.15, END - 0.35, 0.35, 0.5);
    if (kSurf > 0.001) {
      A.surfaceCloseup(K, 540, 1620, 1020, kSurf, t, acc, {
        rx: 462,
        ry: 604,
        shellK: rise(t, tBola - 0.2, 0.6),
      });
      A.satellite(K, 838, 548, 150, 0.14, kSurf, t, { phase: 9 });
      const kBeam5 = rise(t, tTahu - 0.1, 0.5) * span(t, tTahu - 0.1, END - 0.6);
      if (kBeam5 > 0.001) {
        A.signalBeam(K, 812, 578, 470, 598, kBeam5, t, acc, { bend: -40, lw: 3.5 });
        A.pin(K, 462, 596, 70, '#e4574c', kBeam5);
        K.pulse(462, 596, t, tBola, '#ffffff', { life: 1.0, r0: 20, r1: 120, a: 0.55 });
      }
      const kSurfChip = rise(t, tBola - 0.15, 0.5) * span(t, tBola - 0.15, END - 0.6);
      if (kSurfChip > 0.001) {
        K.leader('PERMUKAAN BOLA', 500, 560, 300, 480, acc, kSurfChip, {
          sub: 'JARAK SAMA KE SATELIT',
          size: 28,
        });
        A.caps(K, 'KAMU ADA DI SINI - DI MANA SAJA DI LENGKUNG INI', 540, 1028, 30, '#ffffff', {
          align: 'center',
          weight: 800,
          k: kSurfChip,
        });
      }
    }
    const kFigB = rise(t, tBola - 0.1, 0.5) * span(t, tBola - 0.1, END - 0.6);
    if (kFigB > 0.001) {
      veil(K, 1075, 1372, kFigB);
      figure(K, '1', 'BOLA', W / 2, 1300, 168, '#ffffff', kFigB, { unitColor: acc });
    }
  }

  function over(t) {
    // sentence 1 side card
    const kCard1 = rise(t, tPosisi - 0.1, 0.5) * span(t, tPosisi - 0.1, t299 - 0.3);
    if (kCard1 > 0.001) {
      row(K, 120, 1192, 840, kCard1, {
        h: 116,
        icon: 'clock',
        title: 'DUA HAL: POSISI + WAKTU',
        sub: 'itu saja isi pancarannya',
        color: acc,
      });
    }
    // sentence 4 card
    const kCard4 = rise(t, s0('c3s4') - 0.05, 0.5) * span(t, s0('c3s4') - 0.05, tPseudo - 0.2);
    if (kCard4 > 0.001) {
      row(K, 120, 1192, 840, kCard4, {
        h: 116,
        icon: 'signal',
        title: '50 BIT PER DETIK',
        sub: 'pesan navigasi tanpa henti',
        color: acc,
      });
    }

    pills(K, t, [
      { str: 'POSISI + WAKTU', a: s0('c3s1') + 0.05, b: t299 + 0.4, icon: 'clock', fill: acc },
      { str: 'SECEPAT CAHAYA', a: tCahaya - 0.15, b: tSelisih + 0.5, icon: 'bolt', fill: acc },
      { str: 'SELISIH WAKTU', a: tSelisih - 0.15, b: tJarak + 0.5, icon: 'speed', fill: acc },
      { str: 'PSEUDORANGE', a: tPseudo - 0.15, b: tTahu + 0.5, icon: 'signal', fill: acc },
      { str: 'PERMUKAAN BOLA', a: tBola - 0.15, b: END - 0.5, icon: 'globe', fill: acc },
    ]);
  }

  return { draw, over };
}
