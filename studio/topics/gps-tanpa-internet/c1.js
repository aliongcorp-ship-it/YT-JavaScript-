// Chapter 1 — the hook: GPS finds us with no internet and nobody on the other end.
// The Earth and its orbit ring are the backdrop; the phone does the thinking, the
// satellites only shout. Four beams converge on one pin, then the journey strip.
import { figure, veil, pills, row } from './stage.js';
import * as A from './art.js';

export function c1(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const END = ch.end;
  const tInternet = wt('c1s1', 'internet');
  const tSatelit = wt('c1s1', 'satelit');
  const tTahu = wt('c1s2', 'tahu');
  const tTeriak = wt('c1s2', 'berteriak');
  const tPonsel = wt('c1s3', 'Ponsel');
  const tWaktu = wt('c1s3', 'waktu');
  const tEmpat = wt('c1s4', 'Empat');
  const tTitik = wt('c1s4', 'titik');
  const tOrbit5 = wt('c1s5', 'orbit');

  // picture geometry (kept in one place so every stage agrees)
  const EX = 560;
  const EY = 862;
  const ER = 252;
  const PIN = [642, 716];
  const PHONE = [198, 988];
  const HERO = [845, 545];
  const CHIP = [832, 898];

  // the four satellites of the convergence shot: position, size, label
  const SATS4 = [
    { x: 262, y: 468, s: 118, rot: -0.18, label: 'PRN 12', dx: -70 },
    { x: 922, y: 478, s: 118, rot: 0.16, label: 'PRN 07', dx: 66 },
    { x: 918, y: 882, s: 112, rot: 0.1, label: 'PRN 23', dx: 62 },
    { x: 242, y: 642, s: 104, rot: -0.1, label: 'PRN 31', dx: -64 },
  ];

  // the journey strip of the closing sentence: orbit -> signal -> time -> distance -> screen
  const MILESTONES = [
    { u: 0.04, label: 'ORBIT', sub: '20.200 KM' },
    { u: 0.27, label: 'SINYAL', sub: 'SECEPAT CAHAYA' },
    { u: 0.5, label: 'WAKTU', sub: 'SELISIH TIBA' },
    { u: 0.73, label: 'JARAK', sub: '4 SATELIT' },
    { u: 0.96, label: 'LAYAR', sub: 'TITIK KAMU' },
  ];

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tInternet - 0.1, { gain: 0.55 });
  K.ev('ding', tTeriak - 0.05, { gain: 0.5 });
  K.ev('tick', tPonsel, { gain: 0.5 });
  K.ev('pop', tEmpat - 0.1, { gain: 0.55 });
  K.ev('thud', tTitik + 0.1, { gain: 0.45 });
  K.ev('click', tOrbit5 - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 780);
    A.stars(K, t, 0.9);
    A.dust(K, t, 10, 3);

    // ── the Earth and its orbit rings, present from the first frame ──
    const kE = rise(t, 0.25, 0.7) * span(t, 0.25, END - 0.35, 0.35, 0.5);
    A.shadow(K, EX, EY + ER + 18, ER * 0.92, 26, 0.42 * kE);
    A.orbitRing(K, EX, EY, ER * 1.72, ER * 0.6, -0.32, kE * 0.8, acc, { lw: 2.2 });
    A.orbitRing(K, EX, EY, ER * 1.95, ER * 0.72, 0.42, kE * 0.4, '#9db8d8', { lw: 1.8 });
    A.earth(K, EX, EY, ER, kE, t, { rot: t * 0.008, glowColor: acc, stations: true, equator: true, polarNight: true });
    const kRingLab = rise(t, tInternet + 0.2, 0.5) * span(t, tInternet + 0.2, tTeriak - 0.2);
    if (kRingLab > 0.001) {
      A.chip(K, 'ORBIT BINTANG', EX - 320, EY - 190, kRingLab, acc, { size: 20 });
      A.chip(K, '6 LAPANGAN ORBIT', EX + 330, EY - 250, kRingLab, acc, { size: 19 });
      const FACTS1 = ['31 SATELIT AKTIF', '6 BIDANG ORBIT', 'TINGGI 20.200 KM', 'TEMPUH SINYAL 67 MS'];
      FACTS1.forEach((fact, fi) => {
        K.mono(fact, 836, 922 + fi * 30, 19, 'rgba(220,232,245,0.75)', { ls: 2 });
      });
      A.chip(K, 'TANPA KUOTA', PHONE[0] + 14, PHONE[1] + 292, kRingLab, acc, { size: 20 });
    }

    // place labels ride the turning globe for the opening sentences
    const kLab = rise(t, tInternet + 0.3, 0.5) * span(t, tInternet + 0.3, tTeriak - 0.1);
    if (kLab > 0.001) {
      A.townLabels(K, EX, EY, ER, kLab, t, { rot: t * 0.008 });
      A.globeLabels(K, EX, EY, ER, kLab * 0.85, {
        rot: t * 0.008,
        only: ['AMERIKA UTARA', 'AMERIKA SELATAN', 'AFRIKA', 'EROPA', 'ASIA', 'AUSTRALIA'],
      });
      A.chip(K, 'BUMI', EX + 250, EY - 240, kLab, '#ffffff', { size: 20 });
      K.pulse(EX, EY, t, tInternet, acc, { life: 1.1, r0: 40, r1: 220, a: 0.5 });
      K.leader('STASIUN PEMANTAU', EX - ER * 0.5, EY - ER * 0.22, 252, 700, acc, kLab, {
        sub: 'DI PERMUKAAN BUMI',
        size: 25,
      });
      K.leader('BUMI DI BAWAH', EX + ER * 0.3, EY + ER * 0.55, 700, 1120, '#ffffff', kLab, {
        sub: 'SEMUA SINYAL MULAI DI SINI',
        size: 25,
      });
    }

    // ── the phone: map first, then it becomes the calculator ──
    const kPh = rise(t, 0.35, 0.6) * span(t, 0.35, tOrbit5 - 0.3);
    const phY = PHONE[1] + Math.sin(t * 0.9) * 7;
    const modeU = prog(t, s0('c1s3') - 0.15, s0('c1s3') + 0.45);
    if (kPh > 0.001) {
      A.shadow(K, PHONE[0], PHONE[1] + 258, 150, 24, 0.4 * kPh);
      if (modeU < 0.999) {
        A.phone(K, PHONE[0], phY, 228, -0.07, kPh * (1 - modeU), t, {
          mode: 'map',
          color: acc,
          routeK: rise(t, tInternet, 0.5),
          pinK: rise(t, s0('c1s1') + 0.5, 0.5),
          discK: rise(t, s0('c1s1') + 0.7, 0.5),
        });
      }
      const kPhonePulse = rise(t, tWaktu - 0.1, 0.45) * span(t, tWaktu - 0.1, tEmpat + 0.3);
      if (kPhonePulse > 0.001) {
        K.pulse(PHONE[0], phY - 40, t, tWaktu, acc, { life: 0.9, r0: 26, r1: 150, a: 0.6 });
      }
      if (modeU > 0.001) {
        A.phone(K, PHONE[0], phY, 228, -0.07, kPh * modeU, t, {
          mode: 'calc',
          color: acc,
          calcK: rise(t, s0('c1s3') + 0.1, 0.7),
          rows: [
            ['SELISIH WAKTU', '#e8ecf2'],
            ['CAHAYA', acc],
            ['JARAK', '#2fbf87'],
          ],
        });
      }
    }
    // crossed-out wifi badge over the phone on the opening line
    const kBan = rise(t, tInternet - 0.1, 0.45) * span(t, tInternet - 0.1, tTeriak + 0.6);
    if (kBan > 0.001) {
      K.badge('wifi', PHONE[0] + 96, PHONE[1] - 252, 30, kBan, '#e8ecf2');
      K.ban(PHONE[0] + 96, PHONE[1] - 252, 36, kBan, {});
    }

    // ── the shouting satellite (sentence 2) ──
    const kHero = rise(t, s0('c1s2') - 0.05, 0.55) * span(t, s0('c1s2') - 0.05, s0('c1s3') + 0.4);
    if (kHero > 0.001) {
      A.glow(K, HERO[0], HERO[1], 300, acc, 0.14 * kHero);
      A.satellite(K, HERO[0], HERO[1], 208, 0.14 + Math.sin(t * 0.6) * 0.03, kHero, t, { phase: 3, label: 'GPS' });
      const kWav = rise(t, tTeriak - 0.15, 0.4) * span(t, tTeriak - 0.15, s0('c1s3') + 0.2);
      A.waveArcs(K, HERO[0] - 60, HERO[1] + 40, 2.35, kWav, t, acc, { n: 3, r1: 150, speed: 0.7 });
      const kEye = rise(t, tTahu - 0.1, 0.45) * span(t, tTahu - 0.1, s0('c1s3') + 0.2);
      if (kEye > 0.001) {
        K.badge('eye', HERO[0] - 150, HERO[1] + 128, 27, kEye * 0.9, '#e8ecf2');
        A.crossMark(K, HERO[0] - 150, HERO[1] + 128, 34, '#e4574c', kEye);
        A.chip(K, 'SATELIT TIDAK MELACAK', HERO[0] - 60, HERO[1] + 186, kEye, acc, { size: 20 });
      }
      const kHeroChip = rise(t, tTeriak - 0.2, 0.45) * span(t, tTeriak - 0.2, s0('c1s3') + 0.2);
      if (kHeroChip > 0.001) {
        A.chip(K, 'MEMANCARKAN TERUS', HERO[0] + 30, HERO[1] - 150, kHeroChip, acc, { size: 20 });
        K.pulse(HERO[0] - 30, HERO[1] + 20, t, tTeriak, acc, { life: 0.9, r0: 20, r1: 130, a: 0.6 });
      }
      const kBeam = rise(t, tTeriak - 0.1, 0.5) * span(t, tTeriak - 0.1, s0('c1s3') + 0.2);
      if (kBeam > 0.001) {
        A.signalBeam(K, HERO[0] - 40, HERO[1] + 30, PHONE[0] + 60, PHONE[1] - 180, kBeam, t, acc, { bend: -70, lw: 3.5 });
      }
    }

    // ── the GNSS chip doing the arithmetic (sentence 3) ──
    const kChip = rise(t, tPonsel - 0.1, 0.55) * span(t, tPonsel - 0.1, tEmpat + 0.8);
    if (kChip > 0.001) {
      A.shadow(K, CHIP[0], CHIP[1] + 108, 120, 20, 0.38 * kChip);
      A.gnssChip(K, CHIP[0], CHIP[1], 172, kChip, t, acc);
      const kLead = rise(t, tWaktu - 0.1, 0.5) * span(t, tWaktu - 0.1, tEmpat + 0.4);
      if (kLead > 0.001) {
        K.leader('CHIP GNSS', CHIP[0] - 40, CHIP[1] - 70, CHIP[0] - 60, CHIP[1] - 190, acc, kLead, {
          sub: 'HITUNG SENDIRI',
          size: 30,
        });
      }
    }

    // ── four satellites, four distances, one meeting point (sentence 4) ──
    const kFig4 = rise(t, tTitik - 0.1, 0.5);
    const kSats = rise(t, tEmpat - 0.15, 0.55) * span(t, tEmpat - 0.15, s0('c1s5') - 0.35);
    if (kSats > 0.001) {
      for (const s of SATS4) {
        A.satellite(K, s.x, s.y, s.s, s.rot + Math.sin(t * 0.7 + s.x) * 0.02, kSats, t, { phase: s.x / 97 });
        A.chip(K, s.label, s.x + s.dx, s.y - s.s * 0.62, kSats, acc, { size: 17 });
      }
    }
    const kBeams = rise(t, tEmpat + 0.25, 0.6) * span(t, tEmpat + 0.25, s0('c1s5') - 0.35);
    if (kBeams > 0.001) {
      for (const s of SATS4) {
        A.signalBeam(K, s.x, s.y + 18, PIN[0], PIN[1], kBeams, t, acc, { bend: 26, lw: 3.2, pulses: 2, head: 15 });
      }
      A.pin(K, PIN[0], PIN[1], 74, '#e4574c', rise(t, tTitik - 0.05, 0.5) * span(t, tTitik - 0.05, s0('c1s5') - 0.35));
    }
    const kPinChip = rise(t, tTitik - 0.05, 0.45) * span(t, tTitik - 0.05, s0('c1s5') - 0.3);
    if (kPinChip > 0.001) {
      A.chip(K, 'TITIKNYA DI SINI', PIN[0], PIN[1] - 118, kPinChip, acc, { size: 20 });
    }
    const kBeamChip = rise(t, tEmpat + 0.6, 0.45) * span(t, tEmpat + 0.6, s0('c1s5') - 0.35);
    if (kBeamChip > 0.001) {
      A.chip(K, 'SINYAL MASUK TERUS', 540, 500, kBeamChip, acc, { size: 20 });
    }
    const kSol = rise(t, tTitik - 0.05, 0.45) * span(t, tTitik - 0.05, s0('c1s5') - 0.3);
    if (kSol > 0.001) {
      A.solutionPoint(K, PIN[0], PIN[1], 12, kSol, acc);
      K.pulse(PIN[0], PIN[1], t, tTitik, acc, { life: 0.9, r0: 24, r1: 170, a: 0.7 });
      K.pulse(PIN[0], PIN[1], t, tTitik + 0.45, '#ffffff', { life: 0.9, r0: 18, r1: 120, a: 0.5 });
    }
    if (kFig4 > 0.001) {
      const kFigSpan = span(t, tTitik - 0.1, s0('c1s5') - 0.25);
      veil(K, 1075, 1372, kFig4 * kFigSpan);
      figure(K, '4', 'SATELIT', W / 2, 1296, 168, acc, kFig4 * kFigSpan, {
        unitColor: 'rgba(232,236,242,0.85)',
      });
    }

    // ── the journey strip (sentence 5) ──
    const kTrip = rise(t, tOrbit5 - 0.1, 0.55) * span(t, tOrbit5 - 0.1, END - 0.6, 0.35, 0.5);
    if (kTrip > 0.001) {
      const y0 = 552;
      const x0 = 118;
      const x1 = 962;
      const { ctx } = K;
      ctx.save();
      ctx.globalAlpha *= clamp(kTrip);
      ctx.strokeStyle = 'rgba(220,232,245,0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y0);
      ctx.stroke();
      const sweep = clamp((t - (tOrbit5 - 0.1)) / 2.6);
      ctx.strokeStyle = acc;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + (x1 - x0) * sweep, y0);
      ctx.stroke();
      for (const m of MILESTONES) {
        const mx = x0 + (x1 - x0) * m.u;
        const lit = clamp(sweep * 4.6 - m.u * 3.4);
        ctx.fillStyle = lit > 0.4 ? acc : 'rgba(220,232,245,0.5)';
        ctx.beginPath();
        ctx.arc(mx, y0, 11, 0, K.TAU);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        A.caps(K, m.label, mx, y0 - 26, 25, lit > 0.4 ? '#ffffff' : 'rgba(232,236,242,0.6)', {
          align: 'center',
          weight: 800,
          k: clamp(kTrip * (0.4 + lit)),
        });
        A.caps(K, m.sub, mx, y0 + 52, 19, acc, {
          align: 'center',
          weight: 700,
          k: clamp(kTrip * lit),
        });
      }
      ctx.restore();
      // closing figure teaser
      const kFig5 = rise(t, tOrbit5 + 0.9, 0.5) * span(t, tOrbit5 + 0.9, END - 0.6);
      if (kFig5 > 0.001) {
        veil(K, 1075, 1372, kFig5);
        figure(K, '20.200', 'KM', W / 2, 1296, 150, '#ffffff', kFig5, { unitColor: acc });
      }
    }

    A.floorLine(K, 1348, 0.7);
  }

  function over(t) {
    // sentence 2: the blind satellite card
    const kCard2 = rise(t, tTahu - 0.1, 0.5) * span(t, tTahu - 0.1, tPonsel + 0.7);
    if (kCard2 > 0.001) {
      row(K, 612, 1008, 398, kCard2, {
        h: 118,
        icon: 'eye',
        title: 'SATELIT BUTA',
        sub: 'tidak tahu kita ada',
        color: acc,
      });
    }
    // sentence 3: the chip card
    const kCard3 = rise(t, tPonsel + 0.2, 0.5) * span(t, tPonsel + 0.2, tEmpat + 0.5);
    if (kCard3 > 0.001) {
      row(K, 612, 1008, 398, kCard3, {
        h: 118,
        icon: 'chip',
        title: 'CHIP GNSS',
        sub: 'hitung selisih waktu',
        color: '#2fbf87',
      });
    }

    // sentence 5 card: the whole journey in one line
    const kCard5 = rise(t, tOrbit5 + 0.3, 0.5) * span(t, tOrbit5 + 0.3, END - 0.6);
    if (kCard5 > 0.001) {
      row(K, 612, 1008, 398, kCard5, {
        h: 118,
        icon: 'rocket',
        title: 'DARI ORBIT KE LAYAR',
        sub: '20.200 km dalam 67 ms',
        color: acc,
      });
    }
    // sentence 1 card: works offline
    const kCard1b = rise(t, tInternet + 0.2, 0.5) * span(t, tInternet + 0.2, tTahu - 0.25);
    if (kCard1b > 0.001) {
      row(K, 612, 1008, 398, kCard1b, {
        h: 118,
        icon: 'wifi',
        title: 'TANPA INTERNET',
        sub: 'mode pesawat pun jalan',
        color: acc,
      });
    }

    pills(K, t, [
      { str: 'TANPA INTERNET', a: s0('c1s1') + 0.05, b: tTeriak + 0.4, icon: 'wifi', fill: acc },
      { str: 'SATELIT BUTA', a: tTahu - 0.15, b: tPonsel + 0.5, icon: 'eye', fill: acc },
      { str: 'PONSEL HITUNG', a: tPonsel - 0.1, b: tEmpat + 0.5, icon: 'phone', fill: acc },
      { str: '4 SATELIT', a: tEmpat - 0.15, b: tTitik + 1.2, icon: 'signal', fill: acc },
      { str: 'CARA KERJANYA', a: tOrbit5 - 0.15, b: END - 0.5, icon: 'gear', fill: acc },
    ]);
  }

  return { draw, over };
}
