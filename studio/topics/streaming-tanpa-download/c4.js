// Chapter 4 — the codec: a grid of frames where only the changed blocks are painted, then the
// raw bitrate against the compressed one. Grid on top, the two bars in the middle, the AV1 chip low.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';
import * as A2 from './art2.js';

export function c4(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const END = ch.end;
  const tMentah = s0('c4s2') + 0.05;
  const tHasil = wt('c4s3', '5Mbps');
  const tKunci = s0('c4s4') + 0.05;
  const tAv1 = wt('c4s5', '30%');

  K.ev('whoosh', 0.3, { gain: 0.4 });
  K.ev('keypop', tMentah, { gain: 0.45 });
  K.ev('thud', tHasil, { gain: 0.4 });
  K.ev('tick', tKunci, { gain: 0.45 });
  K.ev('ding', tAv1, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 700);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 15);

    // the frame grid: the I frame is complete, the rest only carry what changed
    const kG = rise(t, s0('c4s1') + 0.05, 0.6) * span(t, s0('c4s1') + 0.05, END - 0.35, 0.35, 0.5);
    const on = 1 + 2 * clamp(prog(t, tKunci, tKunci + 1.2));
    A2.frameGrid(K, W / 2, 660, 720, 380, kG, { color: acc, cols: 4, rows: 3, step: on });

    if (kG > 0.002) {
      K.mono('I = LENGKAP   P / B = HANYA PERUBAHAN', W / 2, 892, 20, 'rgba(232,238,245,0.45)', { align: 'center', ls: 2, alpha: clamp(kG) });
    }

    // raw against compressed
    const kC = rise(t, tMentah, 0.55) * span(t, tMentah, END - 0.5, 0.35, 0.5);
    A2.sizeCompare(K, W / 2, 950, 680, kC, { color: acc });

    // the AV1 saving
    const kA = rise(t, tAv1 - 0.1, 0.5) * span(t, tAv1 - 0.1, END - 0.5);
    if (kA > 0.002) {
      A.chip(K, W / 2, 1130, 'AV1 -30% LEBIH IRIT', kA, { align: 'center', size: 22, color: acc, stroke: K.rgba(acc, 0.5) });
    }

    // the ratio of the whole chapter
    const k1 = rise(t, tHasil - 0.1, 0.5) * span(t, tHasil - 0.1, END - 0.7);
    if (k1 > 0.002) {
      veil(K, 1180, 1372, k1);
      figure(K, '600x', 'LEBIH RINGKAS', W / 2, 1300, 120, acc, k1, { unitColor: 'rgba(232,238,245,0.8)' });
    }
  }

  function over(t) {
    pills(K, t, [
      { str: 'PERKECIL', a: s0('c4s1') + 0.05, b: tMentah + 0.4, icon: 'gear', fill: acc },
      { str: 'VIDEO MENTAH', a: tMentah - 0.1, b: tHasil + 0.5, icon: 'film', fill: acc },
      { str: 'KOMPRESI', a: tHasil - 0.1, b: tKunci + 0.5, icon: 'chip', fill: acc },
      { str: 'HANYA PERUBAHAN', a: tKunci - 0.1, b: tAv1 + 0.5, icon: 'layers', fill: acc },
      { str: 'AV1', a: tAv1 - 0.1, b: END - 0.5, icon: 'speed', fill: acc },
    ]);
  }

  return { draw, over };
}
