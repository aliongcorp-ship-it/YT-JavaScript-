// Chapter 1 — the hook: a live chat phone, floating bubbles, the name of the technique stamped
// while it is spoken, and the padlock that lands on the conversation.
import { pills } from './stage.js';
import * as A from './art.js';

export function c1(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const tMustahil = wt('c1s2', 'mustahil');
  const tE2E = wt('c1s2', 'end-to-end');
  const tKunci = wt('c1s3', 'dikunci');
  const tKurir = wt('c1s4', 'kurir');
  const tBedah = wt('c1s5', 'bedah');
  const END = ch.end;

  K.ev('whoosh', 0.3, { gain: 0.45 });
  K.ev('pop', tMustahil - 0.1, { gain: 0.6 });
  K.ev('tick', tE2E - 0.05, { gain: 0.5 });
  K.ev('ding', tKunci + 0.2, { gain: 0.45 });
  K.ev('click', tBedah - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 760);
    A.floorLine(K, 1348);
    A.dust(K, t, 14, 3);
    A.glyphField(K, t, 3, 9);
    const kG = rise(t, CH.c1.start + 0.3, 0.8) * span(t, CH.c1.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 2);

    // the phone with a live two-sided thread
    const kP = rise(t, CH.c1.start + 0.5, 0.7) * span(t, CH.c1.start + 0.5, END - 0.35, 0.35, 0.5);
    A.chatPhone(K, 745, 850, 400, kP, { acc, t, name: 'Dina' });

    // two floating bubbles feeding the thread
    const kB1 = rise(t, 1.0, 0.55) * span(t, 1.0, END - 0.35, 0.3, 0.45);
    A.chatBubble(K, 270, 640, 330, kB1, { acc, dir: 'in', time: '09:41' });
    const kB2 = rise(t, tE2E - 0.7, 0.55) * span(t, tE2E - 0.7, END - 0.35, 0.3, 0.45);
    A.chatBubble(K, 300, 905, 330, kB2, { acc, dir: 'out', ticks: 2, time: '09:42' });

    // the padlock lands on the conversation
    const kL = rise(t, tKunci - 0.1, 0.55) * span(t, tKunci - 0.1, END - 0.4, 0.3, 0.45);
    A.padlock(K, 285, 1135, 175, kL, { acc });

    // hook stamp
    const kS = rise(t, tMustahil - 0.1, 0.45) * span(t, tMustahil - 0.1, tKunci + 0.4);
    if (kS > 0.001) K.stamp('MUSTAHIL?', 300, 500, 56, acc, kS, { rot: -0.13, text: acc });
  }

  function over(t) {
    const a1 = s0('c1s1') + 0.05;
    const a2 = tE2E - 0.15;
    const a3 = tKunci - 0.15;
    const a4 = tKurir - 0.1;
    const a5 = tBedah - 0.1;
    pills(K, t, [
      { str: 'MILIARAN PESAN', a: a1, b: a2 + 0.55, icon: 'wave', fill: acc },
      { str: 'END-TO-END ENCRYPTION', a: a2, b: a3 + 0.55, icon: 'lock', fill: acc },
      { str: 'TERKUNCI DI HP', a: a3, b: a4 + 0.55, icon: 'key', fill: acc },
      { str: 'KURIR BUTA', a: a4, b: a5 + 0.55, icon: 'box', fill: acc },
      { str: 'KITA BEDAH', a: a5, b: END - 0.5, icon: 'search', fill: acc },
    ]);
  }

  return { draw, over };
}
