// Chapter 1 — the hook. A desk at night: the monitor has turned blue and the counter of the error
// collection runs up while the narration counts the computers. Then the wall of monitors of a control
// room, where the blue spreads from the centre outwards: offices, banks, hospitals. Back at the desk:
// one update, sent to everyone at once. The chapter closes on the promise of a way out.
import { bsod, desktop } from './screens.js';
import { figure, veil, fmt, pillRow, pills } from './stage.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, rise, span, count } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const END = ch.end + 0.5;
  const tFile = wt('c1s1', 'file');
  const tJuta = wt('c1s1', '8,5');
  const tMacet = wt('c1s1', 'macet');
  const tKantor = wt('c1s2', 'kantor');
  const tBank = wt('c1s2', 'bank');
  const tRumah = wt('c1s2', 'rumah');
  const tBukan = wt('c1s2', 'bukan');
  const tSemua = wt('c1s3', 'semua');
  const tCara = wt('c1s4', 'cara');

  K.ev('error', 0.2, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 5; i++) K.ev('error', B2 + 0.5 + i * 0.22, { gain: 0.3 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tSemua - 0.1, { gain: 0.4 });
  K.ev('thud', tSemua + 0.9, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('chime', tCara - 0.1, { gain: 0.45 });

  function draw(t) {
    const v = ST.view(t, [
      [0, 'hero'],
      [B2, 'wall'],
      [B3, 'hero'],
    ]);
    ST.show(v);
    const heroScreen = (g, w, h) => bsod(g, w, h, { pct: 100 * prog(t, 0.3, tMacet + 0.4) });
    // the blue spreads from the centre of the wall outwards
    const wallScreen = (g, w, h, i, rank) => {
      const on = B2 + 0.5 + rank * 0.22;
      const k = prog(t, on, on + 0.3);
      if (k < 1) desktop(g, w, h);
      if (k > 0) {
        g.globalAlpha = k;
        bsod(g, w, h, { pct: 100 * prog(t, on, on + 1.4), qr: false });
        g.globalAlpha = 1;
      }
    };
    // the screen of a plate fades with the plate, so that it never pops at the cut
    if (v.key === 'hero') {
      if (v.prev === 'wall' && v.a < 1) ST.wall({ key: 'wall', a: 1 - v.a }, wallScreen);
      ST.screen(v, heroScreen);
    } else {
      if (v.prev === 'hero' && v.a < 1) ST.screen({ key: 'hero', a: 1 - v.a }, heroScreen);
      ST.wall(v, wallScreen);
    }
    const k = rise(t, tJuta - 0.15, 0.45) * span(t, tJuta - 0.15, B2 + 0.1);
    if (k > 0.001) {
      veil(K, 1100, 1350, k);
      figure(K, fmt(count(t, tJuta - 0.1, 1.1, 0, 8.5), 1), 'JUTA', W / 2, 1292, 150, '#ffffff', k, { unitColor: acc });
    }
  }

  function over(t) {
    pills(
      K,
      t,
      [
        { str: '19 JULI 2024', a: 0.5, b: tFile - 0.2, icon: 'calendar' },
        { str: 'SATU FILE KECIL', a: tFile - 0.1, b: tJuta + 0.15, icon: 'file' },
        { str: 'KOMPUTER WINDOWS', a: tJuta + 0.25, b: B2 + 0.1, fill: C.red, icon: 'laptop' },
        { str: 'BUKAN SERANGAN SIBER', a: tBukan - 0.1, b: B3 + 0.1, size: 40, fill: C.red, icon: 'cross' },
        { str: 'SATU UPDATE KEAMANAN', a: B3 + 0.3, b: tSemua - 0.2, icon: 'download' },
        { str: 'DIKIRIM KE SEMUA SEKALIGUS', a: tSemua - 0.1, b: B4 + 0.1, size: 38, fill: C.red, icon: 'bolt' },
        { str: 'SIMAK SAMPAI AKHIR', a: B4 + 0.3, b: tCara - 0.25 },
        { str: 'CARA AGAR TIDAK JADI KORBAN', a: tCara - 0.15, b: END, size: 38, ok: true },
      ],
      { fill: acc },
    );
    // the places add up while the narrator lists them
    const hold = span(t, 0, tBukan - 0.2);
    pillRow(
      K,
      [
        { str: 'KANTOR', k: rise(t, tKantor - 0.15) * hold, icon: 'laptop' },
        { str: 'BANK', k: rise(t, tBank - 0.15) * hold, icon: 'bank' },
        { str: 'RUMAH SAKIT', k: rise(t, tRumah - 0.15) * hold, icon: 'hospital' },
      ],
      392,
    );
  }

  return { draw, over };
}
