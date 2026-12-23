// Chapter 2 — what a cookie is: the hero cookie, a ticket stub whose fields deal in
// while they are named, and the first-party / third-party pair at the bottom.
import { pills } from './stage.js';
import * as A from './art.js';

export function c2(K) {
  const { CH, s0, wt, rise, span, prog, E, clamp } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const tTiket = wt('c2s2', 'tiket');
  const tIsi = wt('c2s3', 'kedaluwarsanya');
  const tLogin = wt('c2s4', 'login');
  const tKetiga = wt('c2s5', 'ketiga');
  const END = ch.end;

  K.ev('whoosh', CH.c2.start + 0.15, { gain: 0.45 });
  K.ev('pop', tTiket - 0.1, { gain: 0.6 });
  K.ev('tick', tIsi + 0.05, { gain: 0.5 });
  K.ev('ding', tLogin + 0.15, { gain: 0.45 });
  K.ev('click', tKetiga - 0.05, { gain: 0.4 });

  const rows = [['nama', 'sess_8f3a'], ['nilai', 'a8f3…c21'],
                ['domain', 'toko-sepatu.id'], ['kedaluwarsa', '30 hari']];

  function draw(t) {
    A.bg(K, acc, 745);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 7);
    A.glyphField(K, t, 4, 8);
    const kG = rise(t, CH.c2.start + 0.3, 0.8) * span(t, CH.c2.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 4);

    // the hero cookie — on stage from the opening, slow idle turn
    const kC = rise(t, CH.c2.start + 0.5, 0.65) * span(t, CH.c2.start + 0.5, END - 0.35, 0.35, 0.5);
    A.cookieCard(K, 330, 845, 500, kC, { t });

    // the ticket appears at "tiket masuk", its fields deal in during s3
    const kT = rise(t, tTiket - 0.15, 0.6) * span(t, tTiket - 0.15, END - 0.35, 0.3, 0.45);
    const shown = rows.length * E.outExpo(prog(t, s0('c2s3') + 0.15, s0('c2s3') + 2.35));
    A.ticketStub(K, 800, 715, 430, kT, { acc, rows, shown });

    // session badge while "tetap login" is spoken
    const kCap = rise(t, tLogin - 0.1, 0.45) * span(t, tLogin - 0.1, END - 0.45);
    if (kCap > 0.001) A.caps(K, 'SESI TETAP AKTIF', 800, 940, 26,
      `rgba(236,234,227,${(0.9 * kCap).toFixed(3)})`, { ls: 8, align: 'center' });

    // first-party / third-party pair at the bottom
    const kA = rise(t, tKetiga - 0.15, 0.55) * span(t, tKetiga - 0.15, END - 0.4, 0.3, 0.45);
    A.siteNode(K, 245, 1175, 210, kA, { acc, letter: 'A', domain: 'situs-a.id' });
    const kB = rise(t, tKetiga + 0.05, 0.55) * span(t, tKetiga + 0.05, END - 0.4, 0.3, 0.45);
    A.siteNode(K, 620, 1175, 210, kB, { acc: '#8f98a8', letter: 'B', domain: 'situs-b.id' });
    const kF = rise(t, tKetiga + 0.35, 0.5) * span(t, tKetiga + 0.35, END - 0.45, 0.3, 0.4);
    A.flowPath(K, t, [355, 1175], [515, 1175], kF, { acc, bow: -54, n: 2, speed: 0.4, head: false });
  }

  function over(t) {
    const a1 = s0('c2s1') + 0.05;
    const a2 = tTiket - 0.15;
    const a3 = tIsi - 0.1;
    const a4 = tLogin - 0.1;
    const a5 = tKetiga - 0.1;
    pills(K, t, [
      { str: 'FILE KECIL', a: a1, b: a2 + 0.55, icon: 'file', fill: acc },
      { str: 'TIKET MASUK', a: a2, b: a3 + 0.55, icon: 'door', fill: acc },
      { str: 'ISINYA', a: a3, b: a4 + 0.55, icon: 'list', fill: acc },
      { str: 'TETAP LOGIN', a: a4, b: a5 + 0.55, icon: 'lock', fill: acc },
      { str: 'PIHAK KETIGA', a: a5, b: END - 0.5, icon: 'globe', fill: acc },
    ]);
  }

  return { draw, over };
}
