// Chapter 1 — the hook: one click, and a 2 GB film already plays. The player card sits on the left,
// the segment stack feeds it from the right, and the two numbers of the story take the bottom band.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';
import * as A2 from './art2.js';

export function c1(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const END = ch.end;
  const tFile = wt('c1s2', '2GB');
  const tPotong = s0('c1s3') + 0.05;
  const tKirim = s0('c1s4') + 0.05;
  const tStream = wt('c1s5', 'streaming');

  K.ev('whoosh', 0.3, { gain: 0.4 });
  K.ev('pop', s0('c1s1') + 0.2, { gain: 0.55 });
  K.ev('tick', tFile, { gain: 0.5 });
  K.ev('pop', tPotong, { gain: 0.45 });
  K.ev('click', tKirim, { gain: 0.4 });
  K.ev('ding', tStream, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 780);
    A.floorLine(K, 1348);
    A.dust(K, t, 16, 3);

    // the packets slide in from the right and disappear behind the player card
    const kPkt = rise(t, tKirim, 0.5) * span(t, tKirim, END - 0.5, 0.3, 0.5);
    if (kPkt > 0.002) {
      A2.packetFlow(K, 780, 900, 540, 780, t, kPkt, { color: '#6fb3c4', n: 5, bend: 60, size: 8, path: false });
    }

    // the segment stack, four blocks, breathing slowly
    const kS = rise(t, tPotong, 0.6) * span(t, tPotong, END - 0.35, 0.35, 0.5);
    A.segmentStack(K, 870, 860, 260, 104, 4, kS, { color: '#6fb3c4', offset: t * 0.8, label: 'SEGMEN' });

    // the player card, the hero of the chapter
    const kP = rise(t, s0('c1s1') + 0.05, 0.6) * span(t, s0('c1s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.playerCard(K, 380, 760, 500, kP, { color: acc, quality: '1080p', pulse: (t * 0.8) % 1 });

    // the file size on the bottom band, before the cut
    const k1 = rise(t, tFile - 0.1, 0.5) * span(t, tFile - 0.1, tPotong - 0.15);
    if (k1 > 0.002) {
      veil(K, 1160, 1372, k1);
      figure(K, '2GB', 'FILE FILM', W / 2, 1290, 150, acc, k1, { unitColor: 'rgba(232,238,245,0.8)' });
    }

    // the word that names the trick
    const kS2 = rise(t, tStream - 0.1, 0.45) * span(t, tStream - 0.1, END - 0.4);
    if (kS2 > 0.002) K.stamp('STREAMING', 840, 520, 52, acc, kS2, { rot: -0.12, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'KLIK PLAY', a: s0('c1s1') + 0.05, b: tFile + 0.4, icon: 'film', fill: acc },
      { str: 'FILE FILM', a: tFile - 0.1, b: tPotong + 0.5, icon: 'disk', fill: acc },
      { str: 'POTONGAN', a: tPotong - 0.1, b: tKirim + 0.6, icon: 'layers', fill: acc },
      { str: 'SATU PER SATU', a: tKirim - 0.1, b: tStream + 0.5, icon: 'arrowR', fill: acc },
      { str: 'STREAMING', a: tStream - 0.1, b: END - 0.5, icon: 'bolt', fill: acc },
    ]);
  }

  return { draw, over };
}
