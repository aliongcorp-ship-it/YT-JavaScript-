// Chapter 5 — the edge server and adaptive bitrate: the map draws arcs from the viewer to the edge
// nodes, the ladder on the left changes rung, the rack on the right serves, the ruler and the
// two-bitrate comparison state the trade in the middle.
import { pills } from './stage.js';
import * as A from './art.js';
import * as A2 from './art2.js';
import * as A3 from './art3.js';

export function c5(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const END = ch.end;
  const tCdn = s0('c5s2') + 0.05;
  const tUbah = s0('c5s3') + 0.05;
  const tFisika = s0('c5s3b') + 0.05;
  const tAbr = wt('c5s4', '240p');
  const tNaik = s0('c5s5') + 0.05;

  K.ev('whoosh', 0.3, { gain: 0.4 });
  K.ev('pop', tCdn, { gain: 0.45 });
  K.ev('tick', tUbah, { gain: 0.4 });
  K.ev('keypop', tAbr, { gain: 0.4 });
  K.ev('ding', tNaik, { gain: 0.4 });

  /** The ladder drops a rung and climbs back: narrow line, then wide again. */
  const active = (t) => {
    if (t < tNaik) return 3;
    return 3 - 2 * Math.sin(Math.PI * clamp(prog(t, tNaik, tNaik + 2.2)));
  };

  function draw(t) {
    A.bg(K, acc, 700);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 19);

    // the map: arcs from the viewer to the edge nodes
    const kM = rise(t, s0('c5s1') + 0.05, 0.6) * span(t, s0('c5s1') + 0.05, END - 0.35, 0.35, 0.5);
    A2.regionMap(K, W / 2, 620, 860, 380, kM, { color: acc, arcs: clamp(prog(t, tCdn, tCdn + 1.6)), t });

    // the quality ladder on the left
    const kL = rise(t, tAbr - 0.1, 0.55) * span(t, tAbr - 0.1, END - 0.4, 0.35, 0.5);
    A2.qualityLadder(K, 250, 1160, kL, { color: acc, active: active(t) });

    // the edge rack on the right
    const kR = rise(t, tCdn, 0.55) * span(t, tCdn, END - 0.4, 0.35, 0.5);
    A2.serverRack(K, 830, 1080, 240, 320, kR, { color: acc, t, units: 5 });

    // the physics of the short hop: a thousand kilometres in five milliseconds
    const kRul = rise(t, tFisika, 0.55) * span(t, tFisika, END - 0.5);
    A3.latencyRuler(K, 540, 950, 300, kRul, { color: acc, mark: 0.5, km: '1.000 km', ms: '5 ms', to: '2000 km' });

    // the same frame at two bitrates: detail against blocks
    const kQ = rise(t, tAbr - 0.1, 0.55) * span(t, tAbr - 0.1, END - 0.5);
    A3.qualityCompare(K, 540, 1100, 300, 100, kQ, { color: acc, left: '5 Mbps', right: '1 Mbps' });
  }

  function over(t) {
    pills(K, t, [
      { str: 'SERVER TETANGGA', a: s0('c5s1') + 0.05, b: tCdn + 0.4, icon: 'globe', fill: acc },
      { str: 'CDN', a: tCdn - 0.1, b: tUbah + 0.5, icon: 'tower', fill: acc },
      { str: 'BERUBAH SENDIRI', a: tUbah - 0.1, b: tFisika + 0.4, icon: 'speed', fill: acc },
      { str: 'KECEPATAN FISIKA', a: tFisika - 0.1, b: tAbr + 0.4, icon: 'bolt', fill: acc },
      { str: 'ADAPTIVE BITRATE', a: tAbr - 0.1, b: tNaik + 0.5, icon: 'list', fill: acc },
      { str: 'NAIK ATAU TURUN', a: tNaik - 0.1, b: END - 0.5, icon: 'arrowR', fill: acc },
    ]);
  }

  return { draw, over };
}
