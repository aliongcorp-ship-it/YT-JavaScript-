// Chapter 6 — the pay-off: civilian GPS is accurate to 3-5 metres, the ionosphere still
// leaves a residue that two frequencies mop up, the link is one-way radio, and the phone
// does every bit of the solving. The exploded receiver and the comment call close the film.
import { figure, veil, pills, row } from './stage.js';
import * as A from './art.js';

export function c6(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const END = ch.end;
  const t35 = wt('c6s1', '3-5');
  const tAkurat = wt('c6s1', 'akurat');
  const tFrekuensi = wt('c6s2', 'frekuensi');
  const tIonosfer = wt('c6s2', 'ionosfer');
  const tInternet = wt('c6s3', 'internet');
  const tArah = wt('c6s3', 'arah', 0);
  const tTahu = wt('c6s4', 'tahu');
  const tHitung = wt('c6s4', 'menghitung');
  const tPeta = wt('c6s5', 'peta');
  const tKomentar = wt('c6s5', 'komentar');

  const PINMAP = [791, 685];

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('ding', t35 - 0.1, { gain: 0.55 });
  K.ev('tick', tFrekuensi, { gain: 0.5 });
  K.ev('pop', tIonosfer - 0.05, { gain: 0.5 });
  K.ev('thud', tArah + 0.1, { gain: 0.45 });
  K.ev('click', tHitung - 0.05, { gain: 0.4 });
  K.ev('pop', tKomentar - 0.1, { gain: 0.55 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.stars(K, t, 0.7);
    A.dust(K, t, 10, 13);
    A.floorLine(K, 1348, 0.7);

    // ── sentence 1: the accuracy patch on the city map ──
    const kMap = rise(t, s0('c6s1') - 0.05, 0.6) *
      span(t, s0('c6s1') - 0.05, s0('c6s2') - 0.3, 0.35, 0.5);
    if (kMap > 0.001) {
      A.cityMap(K, 92, 466, 896, 430, kMap, t, acc, {
        routeU: prog(t, s0('c6s1'), tAkurat),
        discU: rise(t, tAkurat - 0.1, 0.5),
        pinU: rise(t, s0('c6s1') + 0.3, 0.5),
        discR: 0.07,
        label: 'PETA DI LAYAR HP',
      });
      const kRings = rise(t, t35 - 0.1, 0.55) * span(t, t35 - 0.1, s0('c6s2') - 0.3);
      if (kRings > 0.001) {
        A.accuracyRings(K, PINMAP[0], PINMAP[1], 150, kRings, t, acc);
        K.pulse(PINMAP[0], PINMAP[1], t, tAkurat, acc, { life: 0.9, r0: 26, r1: 150, a: 0.5 });
        A.chip(K, 'SEMAKIN KECIL, SEMAKIN PASTI', 300, 560, kRings, acc, { size: 19 });
        K.leader('POSISI KAMU', PINMAP[0], PINMAP[1] - 30, PINMAP[0] - 40, PINMAP[1] - 150, acc, kRings, {
          sub: 'DITENTUKAN 3-5 M',
          size: 27,
        });
      }
    }
    const kFig35 = rise(t, t35 - 0.1, 0.5) * span(t, t35 - 0.1, tFrekuensi - 0.25, 0.35, 0.45);
    if (kFig35 > 0.001) {
      veil(K, 1075, 1372, kFig35);
      figure(K, '3-5', 'METER', W / 2, 1300, 168, acc, kFig35, {
        unitColor: 'rgba(233,228,216,0.85)',
      });
    }

    // ── sentence 2a: down through the layers ──
    const kJourney = rise(t, s0('c6s2') - 0.1, 0.55) *
      span(t, s0('c6s2') - 0.1, tIonosfer + 0.6, 0.35, 0.45);
    if (kJourney > 0.001) {
      A.signalJourney(K, 92, 462, 896, 478, kJourney, t, acc);
      const LAYER_SEQ = ['LUAR ANGKASA', 'IONOSFER', 'TROPOSFER', 'PERMUKAAN'];
      const kSeq = rise(t, tFrekuensi - 0.1, 0.45) * span(t, tFrekuensi - 0.1, tIonosfer + 0.5);
      if (kSeq > 0.001) {
        K.mono(LAYER_SEQ.join('  >  '), 540, 972, 20, 'rgba(233,228,216,0.7)', { align: 'center', ls: 2 });
      }
      const kIonLead = rise(t, tFrekuensi - 0.05, 0.5) * span(t, tFrekuensi - 0.05, tIonosfer + 0.5);
      if (kIonLead > 0.001) {
        K.leader('SISA PERLAMBATAN', 620, 462 + 478 * 0.46, 760, 640, acc, kIonLead, {
          sub: 'DI DALAM IONOSFER',
          size: 26,
        });
      }
    }

    // ── sentence 2b: two frequencies, two bends ──
    const kDual = rise(t, tIonosfer + 0.4, 0.55) *
      span(t, tIonosfer + 0.4, s0('c6s3') - 0.3, 0.35, 0.5);
    if (kDual > 0.001) {
      A.dualFrequency(K, 92, 462, 896, 478, kDual, t, acc, {});
      const kDualCap = rise(t, tIonosfer + 0.35, 0.5) * span(t, tIonosfer + 0.35, s0('c6s3') - 0.3);
      if (kDualCap > 0.001) {
        A.caps(K, 'DUA FREKUENSI = SISA BISA DIUKUR', 540, 1116, 31, '#ffffff', {
          align: 'center',
          weight: 800,
          k: kDualCap,
        });
        K.pulse(836, 918, t, tIonosfer + 0.4, acc, { life: 0.9, r0: 24, r1: 120, a: 0.5 });
      }
    }

    // ── sentence 3: one-way radio, no reply path ──
    const kOne = rise(t, s0('c6s3') - 0.1, 0.55) *
      span(t, s0('c6s3') - 0.1, s0('c6s4') - 0.3, 0.35, 0.5);
    if (kOne > 0.001) {
      A.satellite(K, 302, 572, 150, 0.14, kOne, t, { phase: 11, label: 'GPS' });
      A.waveArcs(K, 364, 612, 0.85, kOne, t, acc, { n: 3, r1: 170, speed: 0.6 });
      const kPhone6 = rise(t, tArah - 0.1, 0.5) * span(t, tArah - 0.1, s0('c6s4') - 0.3);
      if (kPhone6 > 0.001) {
        A.shadow(K, 832, 1096, 120, 20, 0.38 * kPhone6);
        A.phone(K, 832, 892, 212, -0.06, kPhone6, t, {
          mode: 'map',
          color: acc,
          routeK: 1,
          pinK: 1,
          discK: 1,
          bars: 0,
          noSignal: true,
        });
      }
      const kOW = rise(t, tInternet - 0.1, 0.5) * span(t, tInternet - 0.1, s0('c6s4') - 0.3);
      if (kOW > 0.001) {
        A.oneWay(K, 398, 624, 748, 842, kOW, t, acc);
        A.chip(K, 'TANPA BALASAN', 330, 714, kOW, '#b26a5b', { size: 20 });
        A.chip(K, 'TETAP SATU ARAH', 540, 990, kOW, acc, { size: 20 });
        A.chip(K, 'TURUN SAJA', 540, 690, kOW, acc, { size: 21 });
        A.chip(K, 'BALAS? TIDAK BISA', 540, 812, kOW, '#b26a5b', { size: 21 });
        const kBan6 = rise(t, tInternet + 0.4, 0.45) * span(t, tInternet + 0.4, s0('c6s4') - 0.3);
        if (kBan6 > 0.001) {
          K.badge('wifi', 832, 668, 28, kBan6, '#e9e4d8');
          K.ban(832, 668, 34, kBan6, {});
          A.caps(K, 'BUKAN INTERNET', 540, 1086, 34, '#ffffff', { align: 'center', weight: 800, k: kBan6 });
        }
      }
    }

    // ── sentence 4: the phone does the solving ──
    const kInt = rise(t, s0('c6s4') - 0.1, 0.6) *
      span(t, s0('c6s4') - 0.1, s0('c6s5') - 0.3, 0.35, 0.5);
    if (kInt > 0.001) {
      // the satellite, turned away and none the wiser (behind the phone stack)
      const kSatDim = rise(t, s0('c6s4') - 0.05, 0.55) * span(t, s0('c6s4') - 0.05, s0('c6s5') - 0.3);
      if (kSatDim > 0.001) {
        A.satellite(K, 258, 548, 118, 0.55, kSatDim * 0.75, t, { phase: 2 });
      }
      A.receiverInternals(K, 92, 486, 896, 452, kInt, t, acc, {
        u: prog(t, s0('c6s4'), tHitung + 0.6),
      });
      if (kSatDim > 0.001) {
        K.mono('?', 482, 468, 64, '#ffffff', { align: 'center', ls: 0 });
        A.chip(K, 'DIA TIDAK TAHU', 258, 458, kSatDim, '#93a3ad', { size: 19 });
      }
      const kSteps6 = rise(t, tHitung - 0.2, 0.5) * span(t, tHitung - 0.2, s0('c6s5') - 0.3);
      if (kSteps6 > 0.001) {
        A.decodeSteps(K, 92, 956, 896, kSteps6, t, acc, {
          u: prog(t, tHitung - 0.2, s0('c6s5')),
        });
      }
      K.pulse(430, 800, t, tHitung, acc, { life: 0.9, r0: 24, r1: 120, a: 0.5 });
      const kIntCap = rise(t, tHitung - 0.15, 0.5) * span(t, tHitung - 0.15, s0('c6s5') - 0.3);
      if (kIntCap > 0.001) {
        A.caps(K, 'PONSELMU YANG MENGHITUNG', 540, 1140, 36, '#ffffff', { align: 'center', weight: 800, k: kIntCap });
        K.leader('CHIP GNSS BEKERJA', 430, 700, 300, 630, acc, kIntCap, {
          sub: '4 JARAK, 1 TITIK',
          size: 26,
        });
      }
    }

    // ── sentence 5: check your map, then comment ──
    const kEnd = rise(t, s0('c6s5') - 0.1, 0.55) * span(t, s0('c6s5') - 0.1, END - 0.6, 0.35, 0.5);
    if (kEnd > 0.001) {
      const kPhoneEnd = rise(t, tPeta - 0.1, 0.5) * span(t, tPeta - 0.1, END - 0.6);
      if (kPhoneEnd > 0.001) {
        A.shadow(K, 540, 1088, 170, 24, 0.4 * kPhoneEnd);
        A.phone(K, 540, 864, 248, -0.04, kPhoneEnd, t, {
          mode: 'map',
          color: acc,
          routeK: prog(t, tPeta, tKomentar),
          pinK: rise(t, s0('c6s5') + 0.4, 0.5),
          discK: rise(t, s0('c6s5') + 0.8, 0.5),
        });
        A.caps(K, 'POSISI KAMU SEKARANG?', 540, 506, 34, '#ffffff', { align: 'center', weight: 800, k: kPhoneEnd });
      }
    }
  }

  function over(t) {
    // sentence 3 row
    const kRow3 = rise(t, tArah - 0.05, 0.5) * span(t, tArah - 0.05, tHitung + 0.4);
    if (kRow3 > 0.001) {
      row(K, 120, 1196, 840, kRow3, {
        h: 118,
        icon: 'tower',
        title: 'RADIO SATU ARAH',
        sub: 'satelit berteriak, ponsel mendengar',
        color: acc,
      });
    }
    // the comment call
    const kRow5 = rise(t, tKomentar - 0.1, 0.5) * span(t, tKomentar - 0.1, END - 0.55);
    if (kRow5 > 0.001) {
      row(K, 150, 1196, 780, kRow5, {
        h: 122,
        icon: 'comment',
        title: 'TULIS DI KOMENTAR',
        sub: 'posisi kamu sekarang akurat sampai berapa meter?',
        color: acc,
      });
    }

    // sentence 1 card under the map
    const kRow1c = rise(t, tAkurat - 0.05, 0.5) * span(t, tAkurat - 0.05, s0('c6s2') - 0.3);
    if (kRow1c > 0.001) {
      row(K, 120, 985, 840, kRow1c, {
        h: 118,
        icon: 'signal',
        title: 'GPS SIPIL: 3-5 METER',
        sub: 'cukup untuk jalan kaki',
        color: acc,
      });
    }
    // sentence 4 card
    const kRow4c = rise(t, tHitung - 0.05, 0.5) * span(t, tHitung - 0.05, tPeta + 0.3);
    if (kRow4c > 0.001) {
      row(K, 120, 1196, 840, kRow4c, {
        h: 118,
        icon: 'phone',
        title: 'PONSEL MENGHITUNG',
        sub: 'satelit tidak tahu apa-apa',
        color: acc,
      });
    }

    // sentence 2 card: the ionosphere residue
    const kRow2c = rise(t, tFrekuensi - 0.05, 0.5) * span(t, tFrekuensi - 0.05, tInternet + 0.4);
    if (kRow2c > 0.001) {
      row(K, 120, 1196, 840, kRow2c, {
        h: 118,
        icon: 'layers',
        title: 'SISA DI IONOSFER',
        sub: 'dua frekuensi mengukurnya',
        color: acc,
      });
    }

    pills(K, t, [
      { str: '3-5 METER', a: s0('c6s1') + 0.05, b: tFrekuensi + 0.4, icon: 'signal', fill: acc },
      { str: 'IONOSFER', a: tIonosfer - 0.15, b: tInternet + 0.5, icon: 'layers', fill: acc },
      { str: 'SATU ARAH', a: tArah - 0.15, b: tTahu + 0.5, icon: 'tower', fill: acc },
      { str: 'PONSEL HITUNG', a: tHitung - 0.15, b: tPeta + 0.5, icon: 'phone', fill: acc },
      { str: 'KOMENTAR', a: tKomentar - 0.15, b: END - 0.5, icon: 'comment', fill: acc },
    ]);
  }

  return { draw, over };
}
