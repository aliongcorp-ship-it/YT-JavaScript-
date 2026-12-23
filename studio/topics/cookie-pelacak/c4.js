// Chapter 4 — profile and auction: the dossier fills its rows while they are named,
// the bid board races on s3, the winner chip lands on s4, and the tailored ad closes.
import { pills } from './stage.js';
import * as A from './art.js';

export function c4(K) {
  const { CH, s0, wt, rise, span, prog, E, clamp } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const tProfil = wt('c4s1', 'profil');
  const tCatat = wt('c4s2', 'tercatat');
  const tLelang = wt('c4s3', 'dilelang');
  const tTinggi = wt('c4s4', 'tertinggi');
  const tKhusus = wt('c4s5', 'khusus');
  const END = ch.end;

  K.ev('whoosh', CH.c4.start + 0.15, { gain: 0.45 });
  K.ev('pop', tProfil - 0.1, { gain: 0.6 });
  K.ev('tick', tCatat + 0.05, { gain: 0.5 });
  K.ev('ding', tLelang + 0.1, { gain: 0.45 });
  K.ev('chime', tTinggi + 0.15, { gain: 0.5 });
  K.ev('click', tKhusus - 0.05, { gain: 0.4 });

  const rows = [['Minat', 'Sepatu & lari', 0.92], ['Lokasi', 'Jakarta', 0.7],
                ['Usia', '25–34 tahun', 0.6], ['Belanja', '4x / bulan', 0.75]];

  function draw(t) {
    A.bg(K, acc, 750);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 13);
    A.glyphField(K, t, 8, 8);
    const kG = rise(t, CH.c4.start + 0.3, 0.8) * span(t, CH.c4.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 8);

    // the dossier, rows deal in while s1/s2 name them
    const kP = rise(t, CH.c4.start + 0.5, 0.65) * span(t, CH.c4.start + 0.5, END - 0.35, 0.35, 0.5);
    const shown = rows.length * E.outExpo(prog(t, s0('c4s1') + 0.7, s0('c4s1') + 3.7));
    A.profileCard(K, 335, 845, 460, kP, { acc, rows, shown });

    // the auction board races while the slot is "lelang dalam sekejap"
    const kB = rise(t, tLelang - 0.15, 0.6) * span(t, tLelang - 0.15, END - 0.35, 0.3, 0.45);
    const p = E.outExpo(prog(t, tLelang - 0.1, tLelang + 1.5));
    const winA = rise(t, tTinggi - 0.05, 0.4) * span(t, tTinggi - 0.05, END - 0.45);
    A.auctionBoard(K, 805, 700, 440, kB, {
      acc, t, bids: [0.92 * p, 0.61 * p, 0.44 * p], winner: 0, winA,
    });

    // the tailored ad closing the chapter
    const kA = rise(t, tKhusus - 0.15, 0.55) * span(t, tKhusus - 0.15, END - 0.4, 0.3, 0.45);
    A.adCard(K, 810, 1135, 360, kA, { acc, rot: -0.03, head: 'SEPATU PILIHANMU' });
  }

  function over(t) {
    const a1 = s0('c4s1') + 0.05;
    const a2 = tCatat - 0.15;
    const a3 = tLelang - 0.1;
    const a4 = tTinggi - 0.1;
    const a5 = tKhusus - 0.1;
    pills(K, t, [
      { str: 'PROFIL DIRIMU', a: a1, b: a2 + 0.55, icon: 'photo', fill: acc },
      { str: 'MINAT & LOKASI', a: a2, b: a3 + 0.55, icon: 'signal', fill: acc },
      { str: 'LELANG SEKEJAP', a: a3, b: a4 + 0.55, icon: 'bolt', fill: acc },
      { str: 'PEMENANG TAMPIL', a: a4, b: a5 + 0.55, icon: 'check', fill: acc },
      { str: 'KHUSUS UNTUKMU', a: a5, b: END - 0.5, icon: 'key', fill: acc },
    ]);
  }

  return { draw, over };
}
