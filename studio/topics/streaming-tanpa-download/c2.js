// Chapter 2 — the mechanism: the film strip is cut into segments, the manifest lists them, and the
// player pulls them one after another over HTTP. Strip on top, manifest left, segments right.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';
import * as A2 from './art2.js';

export function c2(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const END = ch.end;
  const tSeg = wt('c2s1', '2-10');
  const tMan = s0('c2s2') + 0.05;
  const tDaftar = s0('c2s3') + 0.05;
  const tKecil = s0('c2s3b') + 0.05;
  const tSambung = s0('c2s4') + 0.05;
  const tHttp = s0('c2s5') + 0.05;

  K.ev('whoosh', 0.3, { gain: 0.4 });
  K.ev('tick', tSeg, { gain: 0.5 });
  K.ev('pop', tMan, { gain: 0.5 });
  K.ev('keypop', tDaftar, { gain: 0.4 });
  K.ev('click', tSambung, { gain: 0.4 });
  K.ev('ding', tHttp, { gain: 0.4 });

  /** The playhead walks the strip once per segment, forever. */
  const head = (t) => clamp(((t - ch.start) % 6) / 4.2);

  function draw(t) {
    A.bg(K, acc, 700);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 7);

    // the film strip with the walking playhead
    const kStrip = rise(t, s0('c2s1') + 0.05, 0.6) * span(t, s0('c2s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.filmStrip(K, W / 2, 620, 900, 170, 6, kStrip, { color: acc, head: head(t) });

    // the manifest card on the left, its cursor row moving with the playhead
    const kM = rise(t, tMan, 0.55) * span(t, tMan, END - 0.4, 0.35, 0.5);
    const cursor = Math.min(5, Math.floor(((t - ch.start) / 6) * 6) % 6);
    A.manifestCard(K, 300, 930, 420, 400, kM, { color: acc, rows: 6, cursor: cursor, sweep: (t - ch.start) / 6 });

    // the segments that have already been pulled, on the right
    const kSeg = rise(t, tSambung, 0.55) * span(t, tSambung, END - 0.4, 0.35, 0.5);
    A.segmentStack(K, 830, 930, 280, 104, 3, kSeg, { color: acc, offset: t * 0.7 });

    // one packet at a time from the manifest to the player
    const kPkt = rise(t, tSambung, 0.4) * span(t, tSambung, END - 0.5, 0.3, 0.5);
    if (kPkt > 0.002) A2.packetFlow(K, 520, 930, 690, 930, t, kPkt, { color: acc, n: 4, bend: 46, size: 7 });

    // the length of one segment
    const k1 = rise(t, tSeg - 0.1, 0.5) * span(t, tSeg - 0.1, END - 0.7);
    if (k1 > 0.002) {
      veil(K, 1160, 1372, k1);
      figure(K, '2-10', 'DETIK PER SEGMEN', W / 2, 1290, 132, acc, k1, { unitColor: 'rgba(232,238,245,0.8)' });
    }
  }

  function over(t) {
    pills(K, t, [
      { str: 'POTONGAN PENDEK', a: s0('c2s1') + 0.05, b: tMan + 0.4, icon: 'box', fill: acc },
      { str: 'MANIFEST', a: tMan - 0.1, b: tDaftar + 0.5, icon: 'list', fill: acc },
      { str: 'DAFTAR PUTAR', a: tDaftar - 0.1, b: tKecil + 0.4, icon: 'file', fill: acc },
      { str: 'FILE KECIL', a: tKecil - 0.1, b: tSambung + 0.4, icon: 'folder', fill: acc },
      { str: 'SAMBUNG', a: tSambung - 0.1, b: tHttp + 0.5, icon: 'arrowR', fill: acc },
      { str: 'HTTP', a: tHttp - 0.1, b: END - 0.5, icon: 'globe', fill: acc },
    ]);
  }

  return { draw, over };
}
