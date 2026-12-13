// Chapter 5 — the repair. The same desk, closer: the screen is still blue, because there is no magic
// button, and a row of small computers shows what "one by one" means. Then Safe Mode, the driver
// folder of the sensor, the broken file C-00000291 selected and deleted, a restart and a normal
// desktop again. The catch: BitLocker asks for a 48-digit key that is often stored on a server that
// is down as well. Ten days later, 99 percent of the computers are back.
import { bsod, safeMode, explorer, bitlocker, recover, normalWin, bootLogo } from './screens.js';
import { veil, minis, pills } from './stage.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, rise, span } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const B4 = s0('c5s4') - 0.35;
  const B5 = s0('c5s5') - 0.35;
  const END = ch.end + 0.5;
  const tSatu = wt('c5s1', 'satu');
  const tHari = wt('c5s1', 'berhari-hari');
  const tSafe = wt('c5s2', 'Safe');
  const tFolder = wt('c5s2', 'folder');
  const tHapus = wt('c5s3', 'Hapus');
  const tRestart = wt('c5s3', 'restart');
  const tNormal = wt('c5s3', 'normal');
  const t48 = wt('c5s4', '48');
  const tServer = wt('c5s4', 'server');
  const t99 = wt('c5s5', '99');
  const tSepuluh = wt('c5s5', 'sepuluh');
  const N = 8;
  const tA = tSatu - 0.1;
  const tB = tHari + 0.9;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('error', ch.start + 0.5, { gain: 0.35 });
  for (let i = 0; i < N; i++) K.ev('tick', tA + ((i + 1) * (tB - tA)) / N, { gain: 0.35 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('click', tSafe - 0.1, { gain: 0.5 });
  K.ev('pop', tFolder - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('click', tHapus - 0.05, { gain: 0.5 });
  K.ev('whoosh', tHapus + 0.7, { gain: 0.4 });
  K.ev('thud', tHapus + 1.3, { gain: 0.35 });
  K.ev('click', tRestart, { gain: 0.5 });
  K.ev('chime', tNormal - 0.1, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 8; i++) K.ev('keypop', t48 - 0.3 + i * 0.2, { gain: 0.3 });
  K.ev('error', tServer - 0.05, { gain: 0.45 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('chime', t99 + 1.4, { gain: 0.5 });

  function draw(t) {
    const v = ST.view(t, [[0, 'safe']]);
    ST.show(v);
    ST.screenSeq(v, t, [
      [0, (g, w, h) => bsod(g, w, h, { pct: 100 })],
      [tSafe - 0.2, (g, w, h) => safeMode(g, w, h)],
      [tFolder - 0.2, (g, w, h) => explorer(g, w, h, { sel: prog(t, tHapus - 0.1, tHapus + 0.25), del: prog(t, tHapus + 0.7, tHapus + 1.3), done: prog(t, tHapus + 1.2, tHapus + 1.6) })],
      [tRestart, (g, w, h) => bootLogo(g, w, h, { spin: t * 7 })],
      [tNormal - 0.1, (g, w, h) => normalWin(g, w, h, {})],
      [B4, (g, w, h) => bitlocker(g, w, h, { k: prog(t, t48 - 0.3, t48 + 1.3), stuck: prog(t, tServer - 0.1, tServer + 0.3) })],
      [B5, (g, w, h) => recover(g, w, h, { pct: 0.99 * prog(t, t99 - 0.4, t99 + 1.5), label: t < tSepuluh ? 'komputer pulih' : 'komputer pulih · hari ke-10' })],
    ]);
    // one by one: the row of small computers is repaired from left to right
    const kRow = rise(t, tA - 0.15, 0.4) * span(t, tA - 0.15, B2 + 0.1);
    if (kRow > 0.001) {
      veil(K, 1090, 1360, kRow);
      const fixed = N * prog(t, tA, tB);
      minis(K, 1214, N, fixed, kRow);
      K.mono(`HARI KE-${Math.min(10, 1 + Math.floor(fixed))}`, W / 2, 1322, 30, C.paper, { align: 'center', ls: 3, alpha: kRow });
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'TIDAK ADA TOMBOL AJAIB', a: ch.start + 0.4, b: tSatu - 0.2, size: 40, fill: C.red, icon: 'cross' },
        { str: 'DIPERBAIKI SATU PER SATU', a: tSatu - 0.1, b: B2 + 0.1, size: 40, icon: 'list' },
        { str: 'SAFE MODE', a: B2 + 0.3, b: tFolder - 0.2, icon: 'power' },
        { str: 'FOLDER DRIVER CROWDSTRIKE', a: tFolder - 0.1, b: B3 + 0.1, size: 38, icon: 'folder' },
        { str: 'HAPUS C-00000291', a: B3 + 0.3, b: tRestart - 0.2, fill: C.red, icon: 'trash' },
        { str: 'RESTART', a: tRestart - 0.1, b: tNormal - 0.2, icon: 'reset' },
        { str: 'KEMBALI NORMAL', a: tNormal - 0.1, b: B4 + 0.1, ok: true },
        { str: 'BITLOCKER', a: B4 + 0.3, b: t48 - 0.2, icon: 'lock' },
        { str: 'KUNCI 48 DIGIT', a: t48 - 0.1, b: tServer - 0.2, icon: 'key' },
        { str: 'SERVER IKUT MACET', a: tServer - 0.1, b: B5 + 0.1, fill: C.red, icon: 'bang' },
        { str: '99% PULIH', a: B5 + 0.3, b: tSepuluh - 0.2, ok: true },
        { str: '10 HARI KEMUDIAN', a: tSepuluh - 0.1, b: END, icon: 'calendar' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
