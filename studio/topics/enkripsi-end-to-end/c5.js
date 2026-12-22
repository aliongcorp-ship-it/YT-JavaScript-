// Chapter 5 — the catch: the message locks automatically, but metadata keeps logging —
// who, when, how big — as a visible tag list beside a hidden cipher card.
import { pills, row } from './stage.js';
import * as A from './art.js';

export function c5(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const tOto = wt('c5s2', 'otomatis');
  const tMeta = wt('c5s3', 'tercatat');
  const tData = wt('c5s4', 'metadata');
  const tIsi = wt('c5s5', 'isi');
  const END = ch.end;

  K.ev('whoosh', CH.c5.start + 0.15, { gain: 0.45 });
  K.ev('click', tOto - 0.05, { gain: 0.45 });
  K.ev('pop', tMeta - 0.1, { gain: 0.6 });
  K.ev('tick', tData + 0.05, { gain: 0.5 });
  K.ev('ding', tIsi + 0.15, { gain: 0.45 });

  function draw(t) {
    A.bg(K, acc, 755);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 17);
    A.glyphField(K, t, 10, 8);
    const kG = rise(t, CH.c5.start + 0.3, 0.8) * span(t, CH.c5.start + 0.3, END - 0.3, 0.4, 0.5);
    if (kG > 0.001) A.netGrid(K, t, 10);

    // the hidden content — a cipher card with almost nothing revealed
    const kC = rise(t, CH.c5.start + 0.5, 0.6) * span(t, CH.c5.start + 0.5, END - 0.35, 0.35, 0.5);
    A.cipherCard(K, 310, 955, 430, kC, {
      acc, t, reveal: 0.12,
      plain: ['Isinya tetap', 'terkunci'],
    });

    // three message apps along the bottom, arriving as s1 names them
    const app0 = s0('c5s1') + 0.5;
    const a1 = rise(t, app0, 0.5) * span(t, app0, END - 0.4, 0.3, 0.45);
    const a2 = rise(t, app0 + 0.25, 0.5) * span(t, app0 + 0.25, END - 0.4, 0.3, 0.45);
    const a3 = rise(t, app0 + 0.5, 0.5) * span(t, app0 + 0.5, END - 0.4, 0.3, 0.45);
    A.appTile(K, 235, 1245, 132, a1, { label: 'Chat', icon: 'comment', acc });
    A.appTile(K, 540, 1245, 132, a2, { label: 'DM', icon: 'call', acc });
    A.appTile(K, 845, 1245, 132, a3, { label: 'App', icon: 'lock', acc });

    // the metadata tag — the leak the chapter is about
    const kT = rise(t, tMeta - 0.15, 0.6) * span(t, tMeta - 0.15, END - 0.35, 0.3, 0.45);
    A.metadataTag(K, 740, 625, 430, kT, { acc, t });

    // the auto-lock switch
    const kW = rise(t, tOto - 0.1, 0.5) * span(t, tOto - 0.1, tMeta + 1.0, 0.3, 0.4);
    if (kW > 0.001) {
      K.toggle(745, 885, 165, true, A.hx(acc), kW);
      A.caps(K, 'KUNCI OTOMATIS', 745, 985, 24,
        `rgba(236,234,227,${(0.8 * kW).toFixed(3)})`, { ls: 7, align: 'center' });
    }

    // the stamp: metadata itself
    const kS = rise(t, tMeta - 0.1, 0.45) * span(t, tMeta - 0.1, tData + 0.9);
    if (kS > 0.001) K.stamp('TERCATAT', 250, 615, 54, acc, kS, { rot: -0.12, text: acc });
  }

  function over(t) {
    const a1 = s0('c5s1') + 0.05;
    const a2 = tOto - 0.15;
    const a3 = tMeta - 0.15;
    const a4 = tData - 0.1;
    const a5 = tIsi - 0.1;
    pills(K, t, [
      { str: 'APLIKASI PESAN', a: a1, b: a2 + 0.55, icon: 'comment', fill: acc },
      { str: 'TERKUNCI OTOMATIS', a: a2, b: a3 + 0.55, icon: 'switch', fill: acc },
      { str: 'METADATA', a: a3, b: a4 + 0.55, icon: 'clock', fill: acc },
      { str: 'SIAPA KAPAN BERAPA', a: a4, b: a5 + 0.55, icon: 'list', fill: acc },
      { str: 'TANPA ISI PESAN', a: a5, b: END - 0.5, icon: 'shield', fill: acc },
    ]);
  }

  return { draw, over };
}
