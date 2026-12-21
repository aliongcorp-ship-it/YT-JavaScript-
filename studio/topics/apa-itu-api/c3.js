// Chapter 3 — request/response: a browser window asks, a server rack answers, the JSON card
// carries the payload, and the latency gets stamped.
import { pills } from './stage.js';
import * as A from './art.js';

export function c3(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const tReq = wt('c3s1', 'request');
  const tJson = wt('c3s3', 'JSON');
  const tMili = wt('c3s5', 'milidetik');
  const END = ch.end;

  K.ev('whoosh', CH.c3.start + 0.15, { gain: 0.45 });
  K.ev('pop', tReq - 0.1, { gain: 0.6 });
  K.ev('tick', tJson - 0.05, { gain: 0.5 });
  K.ev('ding', tJson + 0.7, { gain: 0.4 });
  K.ev('thud', tMili + 0.4, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 740);
    A.floorLine(K, 1348);
    A.dust(K, t, 12, 11);

    // the browser asking — on stage from the chapter opening so the definition sentence
    // never plays over an empty stage
    const kBr = rise(t, CH.c3.start + 0.6, 0.6) * span(t, CH.c3.start + 0.6, END - 0.35, 0.35, 0.5);
    A.browserWin(K, 305, 645, 545, 365, kBr, { acc, t, url: 'api.cuaca.id/v1/cuaca', tab: 'cuaca' });

    // the server answering
    const kRk = rise(t, CH.c3.start + 1.2, 0.6) * span(t, CH.c3.start + 1.2, END - 0.35, 0.35, 0.5);
    A.serverRack(K, 805, 880, 360, kRk, { acc, t });

    // request lane up, response lane down — only once both endpoints are on stage
    const kFq = rise(t, CH.c3.start + 1.9, 0.5) * span(t, CH.c3.start + 1.9, tJson + 0.4, 0.3, 0.45);
    A.flowPath(K, t, [470, 452], [690, 680], kFq, { acc, bow: -75, n: 3, speed: 0.42 });
    const kFs = rise(t, CH.c3.start + 2.5, 0.5) * span(t, CH.c3.start + 2.5, tJson + 0.7, 0.3, 0.45);
    A.flowPath(K, t, [700, 1045], [435, 812], kFs, { acc, bow: 85, n: 3, speed: 0.38, reverse: true });

    // the JSON payload card
    const kJ = rise(t, tJson - 0.1, 0.55) * span(t, tJson - 0.1, END - 0.35, 0.35, 0.5);
    A.jsonCard(K, 400, 1060, 460, kJ, {
      acc, t, title: 'response.json',
      rows: [['kota', '"Jakarta"', 'str'], ['cuaca', '"hujan"', 'str'], ['suhu', '28', 'num']],
    });

    // latency stamp
    const kS = rise(t, tMili - 0.1, 0.45) * span(t, tMili - 0.1, END - 0.7);
    if (kS > 0.001) K.stamp('MILIDETIK', 845, 485, 58, acc, kS, { rot: -0.12, text: acc });
  }

  function over(t) {
    pills(K, t, [
      { str: 'REQUEST DAN RESPONSE', a: s0('c3s1') + 0.05, b: s0('c3s2') + 0.55, icon: 'wave', fill: acc },
      { str: 'PERMINTAAN DIKIRIM', a: s0('c3s2') - 0.1, b: tJson + 0.55, icon: 'rocket', fill: acc },
      { str: 'RESPONSE BERUPA JSON', a: tJson - 0.1, b: s0('c3s4') + 0.55, icon: 'box', fill: acc },
      { str: 'FORMAT RINGAN', a: s0('c3s4') - 0.1, b: tMili + 0.55, icon: 'file', fill: acc },
      { str: 'PULUHAN MILIDETIK', a: tMili - 0.1, b: END - 0.5, icon: 'clock', fill: acc },
    ]);
  }

  return { draw, over };
}
