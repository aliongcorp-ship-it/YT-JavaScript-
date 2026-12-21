// Chapter 4 — methods and status codes: GET / POST / DELETE keycaps on the left, the three
// status cards (200 / 404 / 500) on the right, a request lane between them.
import { pills } from './stage.js';
import * as A from './art.js';

export function c4(K) {
  const { CH, s0, wt, rise, span } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const tGet = wt('c4s1', 'GET');
  const t200 = wt('c4s2', '200');
  const t404 = wt('c4s2', '404');
  const t500 = wt('c4s2', '500');
  const tDel = wt('c4s4', 'DELETE');
  const tPul = wt('c4s5', 'puluhan');
  const END = ch.end;

  K.ev('whoosh', CH.c4.start + 0.15, { gain: 0.45 });
  K.ev('pop', tGet - 0.1, { gain: 0.6 });
  K.ev('tick', t200, { gain: 0.5 });
  K.ev('ding', t404 + 0.1, { gain: 0.45 });
  K.ev('error', t500 + 0.15, { gain: 0.5 });
  K.ev('thud', tDel, { gain: 0.45 });
  K.ev('click', tPul - 0.05, { gain: 0.4 });

  function draw(t) {
    A.bg(K, acc, 750);
    A.floorLine(K, 1348);
    A.dust(K, t, 10, 13);
    A.glyphField(K, t, 5, 8);

    // column headers
    const kHd = rise(t, s0('c4s1') + 0.2, 0.5);
    if (kHd > 0.001) {
      A.caps(K, 'METODE REQUEST', 285, 474, 26, `rgba(236,234,227,${0.55 * kHd})`, { align: 'center' });
      A.caps(K, 'STATUS CODE', 795, 474, 26, `rgba(236,234,227,${0.55 * kHd})`, { align: 'center' });
    }

    // method keycaps
    const kG = rise(t, s0('c4s1') + 0.15, 0.5) * span(t, s0('c4s1') + 0.15, END - 0.35, 0.3, 0.45);
    A.chip(K, 'GET', 285, 575, kG, { color: '#30d158' });
    const kPo = rise(t, tGet + 0.5, 0.5) * span(t, tGet + 0.5, END - 0.35, 0.3, 0.45);
    A.chip(K, 'POST', 285, 755, kPo, { color: '#64d2ff' });
    const kDe = rise(t, tDel - 0.25, 0.5) * span(t, tDel - 0.25, END - 0.35, 0.3, 0.45);
    A.chip(K, 'DELETE', 285, 935, kDe, { color: '#ff453a' });

    // status cards, staggered on the three numbers
    const k1 = rise(t, t200 - 0.1, 0.5) * span(t, t200 - 0.1, END - 0.35, 0.3, 0.45);
    A.statusCard(K, '200', 'BERHASIL', 795, 575, 340, k1, '#30d158');
    const k2 = rise(t, t404 - 0.1, 0.5) * span(t, t404 - 0.1, END - 0.35, 0.3, 0.45);
    A.statusCard(K, '404', 'TIDAK ADA', 795, 775, 340, k2, '#ffd60a');
    const k3 = rise(t, t500 - 0.1, 0.5) * span(t, t500 - 0.1, END - 0.35, 0.3, 0.45);
    A.statusCard(K, '500', 'SERVER ERROR', 795, 975, 340, k3, '#ff453a');

    // a request lane from GET to 200
    const kF = rise(t, t200, 0.45) * span(t, t200, END - 0.5, 0.3, 0.4);
    A.flowPath(K, t, [378, 575], [612, 575], kF, { acc, bow: -36, n: 2, speed: 0.5 });

    // the one-phone-many-requests stamp
    const kS = rise(t, tPul - 0.1, 0.45) * span(t, tPul - 0.1, END - 0.7);
    if (kS > 0.001) K.stamp('PULUHAN REQUEST', 540, 1185, 54, acc, kS, { rot: -0.1, text: acc });
  }

  function over(t) {
    const a1 = s0('c4s1') + 0.05;
    const a2 = t200 - 0.15;
    const a3 = s0('c4s3') - 0.1;
    const a4 = tDel - 0.1;
    const a5 = tPul - 0.1;
    pills(K, t, [
      { str: 'GET DAN POST', a: a1, b: a2 + 0.55, icon: 'switch', fill: acc },
      { str: 'STATUS CODE', a: a2, b: a3 + 0.55, icon: 'signal', fill: acc },
      { str: 'LOGIN DAN BERANDA', a: a3, b: a4 + 0.55, icon: 'lock', fill: acc },
      { str: 'KERANJANG BELANJA', a: a4, b: a5 + 0.55, icon: 'box', fill: acc },
      { str: 'PULUHAN REQUEST', a: a5, b: END - 0.5, icon: 'bolt', fill: acc },
    ]);
  }

  return { draw, over };
}
