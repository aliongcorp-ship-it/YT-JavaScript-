// Chapter 3 — the buffer: the bandwidth line jumps, the tank fills ahead of the playhead, the queue
// beside it drains one cell at a time, and when the reserve runs dry the spinner takes over.
import { figure, veil, pills } from './stage.js';
import * as A from './art.js';
import * as A3 from './art3.js';

export function c3(K) {
  const { W, CH, s0, wt, rise, span, prog, clamp } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const END = ch.end;
  const tCadang = s0('c3s2') + 0.05;
  const tDetik = s0('c3s3') + 0.05;
  const tJatuh = wt('c3s4', 'jaringan');
  const tHabis = wt('c3s5', 'habis');

  K.ev('whoosh', 0.3, { gain: 0.4 });
  K.ev('tick', s0('c3s1') + 0.3, { gain: 0.4 });
  K.ev('pop', tCadang, { gain: 0.5 });
  K.ev('tick', tDetik, { gain: 0.45 });
  K.ev('thud', tJatuh, { gain: 0.4 });
  K.ev('error', tHabis, { gain: 0.4 });

  /** The reserve level: it fills ahead of the playhead, then drains when the line drops. */
  const level = (t) => {
    let lv = 0.18 + 0.62 * clamp(prog(t, tCadang, tDetik + 0.8));
    if (t > tJatuh) lv -= 0.78 * clamp(prog(t, tJatuh, tHabis + 0.6));
    return clamp(lv, 0, 0.94);
  };

  function draw(t) {
    A.bg(K, acc, 700);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 11);

    // the bandwidth line, always moving
    const kG = rise(t, s0('c3s1') + 0.05, 0.6) * span(t, s0('c3s1') + 0.05, END - 0.35, 0.35, 0.5);
    A.jitterGraph(K, W / 2, 640, 880, 300, kG, { color: acc, n: 44, phase: t * 0.9 });

    // the tank, then the spinner when the reserve is gone
    const kT = rise(t, tCadang, 0.55) * span(t, tCadang, tHabis + 0.5, 0.35, 0.45);
    if (kT > 0.002) A.bufferTank(K, W / 2, 970, 520, 300, level(t), kT, { color: acc, t });

    const kSpin = rise(t, tHabis + 0.15, 0.4) * span(t, tHabis + 0.15, END - 0.4);
    if (kSpin > 0.002) {
      A.spinner(K, W / 2, 970, 92, t, kSpin, { color: acc });
      A.chip(K, W / 2, 1120, 'BUFFER HABIS', kSpin, { align: 'center', size: 22, color: acc, stroke: K.rgba(acc, 0.5) });
    }

    // the queue of segments waiting in the player, beside the tank
    const kQ = rise(t, tDetik, 0.5) * span(t, tDetik, END - 0.5);
    A3.segmentQueue(K, 884, 842, 5, Math.min(4, Math.floor((t - tDetik) * 0.55)), kQ, { color: acc, label: 'ANTRIAN' });

    // the live level on the bottom band
    const pct = Math.round(level(t) * 100);
    const k1 = rise(t, tDetik, 0.5) * span(t, tDetik, END - 0.6);
    if (k1 > 0.002) {
      veil(K, 1160, 1372, k1);
      figure(K, `${pct}%`, 'CADANGAN', W / 2, 1290, 140, acc, k1, { unitColor: 'rgba(232,238,245,0.8)' });
    }
  }

  function over(t) {
    pills(K, t, [
      { str: 'TIDAK STABIL', a: s0('c3s1') + 0.05, b: tCadang + 0.4, icon: 'signal', fill: acc },
      { str: 'CADANGAN', a: tCadang - 0.1, b: tDetik + 0.5, icon: 'disk', fill: acc },
      { str: 'DETIK DI DEPAN', a: tDetik - 0.1, b: tJatuh + 0.5, icon: 'clock', fill: acc },
      { str: 'SAAT JATUH', a: tJatuh - 0.1, b: tHabis + 0.4, icon: 'bolt', fill: acc },
      { str: 'BUFFER HABIS', a: tHabis - 0.1, b: END - 0.5, icon: 'reset', fill: acc },
    ]);
  }

  return { draw, over };
}
