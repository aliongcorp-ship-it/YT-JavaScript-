// Chapter 6 — the lessons. The desk again, the monitor back to a healthy desktop: the update now goes
// out in stages, one computer at a time. The recovery key and the backup go into a safe place. And
// the reminder that no hacker did this: one miscount was enough. The chapter ends on the question.
import { rollout, vault, gridScreen, bsod } from './screens.js';
import { veil, pills } from './stage.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, stamp } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const B4 = s0('c6s4') - 0.35;
  const END = ch.end + 0.5;
  const tJangan = wt('c6s1', 'jangan');
  const tBertahap = wt('c6s1', 'bertahap');
  const tSimpan = wt('c6s2', 'simpan');
  const tCadangan = wt('c6s2', 'cadangan');
  const tAman = wt('c6s2', 'aman');
  const tHacker = wt('c6s3', 'hacker');
  const tSatu = wt('c6s3', 'Satu');
  const tDunia = wt('c6s3', 'dunia');
  const tPernah = wt('c6s4', 'Pernahkah');
  const tTulis = wt('c6s4', 'Tulis');

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('error', tJangan - 0.05, { gain: 0.35 });
  for (let i = 0; i < 5; i++) K.ev('pop', ch.start + 1.0 + i * ((tBertahap + 1.6 - ch.start - 1.0) / 5), { gain: 0.35 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tSimpan - 0.1, { gain: 0.4 });
  K.ev('pop', tCadangan - 0.1, { gain: 0.4 });
  K.ev('chime', tAman - 0.1, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('thud', tHacker + 0.05, { gain: 0.5 });
  K.ev('error', tSatu - 0.05, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tPernah - 0.1, { gain: 0.4 });
  K.ev('chime', tTulis - 0.1, { gain: 0.45 });

  function draw(t) {
    const v = ST.view(t, [[0, 'ok']]);
    ST.show(v);
    ST.screenSeq(v, t, [
      [0, (g, w, h) => rollout(g, w, h, { n: 5 * prog(t, ch.start + 1.0, tBertahap + 1.6) })],
      [B2, (g, w, h) => vault(g, w, h, { k: prog(t, tAman - 0.1, tAman + 0.3) })],
      [B3, (g, w, h) => gridScreen(g, w, h, { cells: 21, filled: 20, missing: prog(t, tSatu - 0.2, tSatu + 0.3), label: '21 KOLOM', labelColor: '#ff9a85', head: t > tSatu ? 20 : -1 })],
      [B4, (g, w, h) => bsod(g, w, h, { pct: 100, q: prog(t, tPernah - 0.1, tPernah + 0.4) })],
    ]);
    // the stamp lands on the words "bukan ulah hacker"
    const a = tHacker - 0.15;
    const b = tSatu + 1.0;
    const ks = E.outExpo(prog(t, a, a + 0.4)) * span(t, a, b, 0.2, 0.3);
    if (ks > 0.001) {
      veil(K, 1100, 1350, Math.min(1, ks * 1.4));
      stamp('BUKAN HACKER', W / 2, 1236, 104, C.red, ks, { rot: -0.07 });
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: 'JANGAN KIRIM SEKALIGUS', a: ch.start + 0.4, b: tBertahap - 0.2, size: 40, fill: C.red, n: 1, nColor: C.red },
        { str: 'SEKARANG: BERTAHAP', a: tBertahap - 0.1, b: B2 + 0.35, ok: true },
        { str: 'SIMPAN KUNCI PEMULIHAN', a: B2 + 0.45, b: tCadangan - 0.2, size: 40, icon: 'key', n: 2 },
        { str: 'CADANGAN DATA DI TEMPAT AMAN', a: tCadangan - 0.1, b: B3 + 0.1, size: 36, icon: 'shield' },
        { str: 'BUKAN ULAH HACKER', a: B3 + 0.3, b: tSatu - 0.2, fill: C.red, icon: 'cross' },
        { str: 'SATU KESALAHAN HITUNG', a: tSatu - 0.1, b: tDunia - 0.2, size: 40, icon: 'bang' },
        { str: 'DUNIA LUMPUH', a: tDunia - 0.1, b: B4 + 0.4, fill: C.red, icon: 'globe' },
        { str: 'PERNAH BLUE SCREEN?', a: B4 + 0.5, b: tTulis - 0.2, icon: 'bang' },
        { str: 'TULIS DI KOMENTAR', a: tTulis - 0.1, b: END, ok: true, icon: 'comment' },
      ],
      { fill: acc },
    );
  }

  return { draw, over };
}
