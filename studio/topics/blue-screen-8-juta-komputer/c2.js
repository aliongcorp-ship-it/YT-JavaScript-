// Chapter 2 — the sender. The desk from the left: the monitor shows the security sensor at work, a
// shield that keeps watch over the core of the system. Then the update window: Channel File 291 is
// downloaded to every computer at 04.09 UTC. The file turns out to be broken; the timeline shows the
// 78 minutes before it was pulled, far too late for the millions that had already taken it.
import { sensorWin, updateWin } from './screens.js';
import { figure, veil, timeline, pills } from './stage.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, rise, span } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const END = ch.end + 0.5;
  const tCrowd = wt('c2s1', 'CrowdStrike');
  const tFalcon = wt('c2s1', 'Falcon');
  const tPenjaga = wt('c2s2', 'penjaga');
  const tAncaman = wt('c2s2', 'ancaman');
  const tMenyala = wt('c2s2', 'menyala');
  const tPukul = wt('c2s3', 'Pukul');
  const tKirim = wt('c2s3', 'mengirim');
  const tChannel = wt('c2s3', 'Channel');
  const tRusak = wt('c2s4', 'rusak');
  const t78 = wt('c2s4', '78');
  const tDitarik = wt('c2s4', 'ditarik');
  const tJutaan = wt('c2s4', 'jutaan');

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tCrowd - 0.1, { gain: 0.4 });
  K.ev('pop', tFalcon - 0.1, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('chime', tPenjaga - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('tick', tPukul - 0.1, { gain: 0.5 });
  for (let i = 0; i < 8; i++) K.ev('tick', tKirim + i * 0.16, { gain: 0.3 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('error', tRusak - 0.05, { gain: 0.5 });
  K.ev('thud', tDitarik + 0.3, { gain: 0.4 });
  K.ev('error', tJutaan + 0.5, { gain: 0.4 });

  function draw(t) {
    const v = ST.view(t, [[0, 'side']]);
    ST.show(v);
    ST.screenSeq(v, t, [
      [
        0,
        (g, w, h) =>
          sensorWin(g, w, h, {
            pulse: t > tPenjaga - 0.3 ? (t * 0.8) % 1 : 0,
            line1: t < tPenjaga ? 'Memeriksa setiap proses' : 'Menjaga inti sistem',
            line2: t < tMenyala ? 'di latar belakang' : 'sejak komputer menyala',
            load: 0.5 + 0.22 * Math.sin(t * 2.2),
          }),
      ],
      [B3, (g, w, h) => updateWin(g, w, h, { k: prog(t, tKirim, tChannel + 1.3), bad: t >= tRusak, clock: t < tDitarik ? '04:09' : '05:27' })],
    ]);
    const k1 = rise(t, tPukul - 0.1, 0.4) * span(t, tPukul - 0.1, tChannel - 0.2);
    if (k1 > 0.001) {
      veil(K, 1100, 1350, k1);
      figure(K, '04.09', 'UTC', W / 2, 1292, 150, '#ffffff', k1, { unitColor: acc });
    }
    const k2 = rise(t, t78 - 0.2, 0.45) * span(t, t78 - 0.2, END);
    if (k2 > 0.001) {
      veil(K, 1100, 1350, k2);
      timeline(K, 150, 1212, 780, '04.09', '05.27', k2, C.red, '78 MENIT', prog(t, t78, tDitarik + 0.7));
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'CROWDSTRIKE', a: ch.start + 0.25, b: tCrowd + 0.9, icon: 'shield' },
        { str: 'PERUSAHAAN KEAMANAN SIBER', a: tCrowd + 1.0, b: tFalcon - 0.2, size: 38 },
        { str: 'FALCON', a: tFalcon - 0.1, b: B2 + 0.1, icon: 'chip' },
        { str: 'PENJAGA DI INTI SISTEM', a: B2 + 0.3, b: tAncaman - 0.2, icon: 'chip' },
        { str: 'SEJAK KOMPUTER MENYALA', a: tAncaman - 0.1, b: B3 + 0.1, icon: 'power' },
        { str: 'PUKUL 04.09 UTC', a: B3 + 0.3, b: tChannel - 0.2, icon: 'clock' },
        { str: 'CHANNEL FILE 291', a: tChannel - 0.1, b: B4 + 0.1, icon: 'file' },
        { str: 'FILE RUSAK', a: B4 + 0.25, b: t78 + 0.5, fill: C.red, icon: 'bang' },
        { str: '78 MENIT KEMUDIAN DITARIK', a: t78 + 0.6, b: tJutaan - 0.2, size: 40, icon: 'reset' },
        { str: 'JUTAAN KOMPUTER KEBURU MENGUNDUH', a: tJutaan - 0.1, b: END, size: 36, fill: C.red, icon: 'download' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
