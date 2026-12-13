// Chapter 1 — hook: the 2013 phone opens with a fingernail, the new one is one sealed block;
// three engineering reasons.
export function c1(K, ST) {
  const { ctx, s0, s1, wt, prog, E, lerp, C, rise, span, cam, head, kick, list, word, strike, sweep, corners } = K;
  const { M, R, baseM, baseR, DIM, RDIM } = ST;
  const ch = K.CH.c1;
  const acc = ch.accent;
  const tDulu = wt('c1s1', 'Dulu');
  const tNow = wt('c1s1', 'Sekarang');
  const tQ = s0('c1s2');
  const tWhy = wt('c1s2', 'Kenapa');
  const tA = s0('c1s3');
  const tMalas = wt('c1s3', 'malas');
  const tThree = wt('c1s3', 'tiga');
  const ev = K.ev;
  ev('whoosh', 0.25, { gain: 0.7 });
  ev('click', 0.22, { gain: 0.8 });
  ev('whoosh', 0.78, { gain: 0.5 });
  ev('pop', 1.15, { gain: 0.7 });
  ev('whoosh', tNow - 0.1, { gain: 0.6 });
  ev('whoosh', tQ, { gain: 0.7 });
  ev('pop', tWhy, { gain: 0.7 });
  ev('tick', tMalas, { gain: 0.8 });
  for (let i = 0; i < 3; i++) ev('keypop', tThree + i * 0.16, { p: i * 3, gain: 0.8 });

  function draw(t) {
    ST.begin();
    R.visible = true;
    // the old phone: back to the camera, cover off, battery out
    const out = E.inOutCubic(prog(t, tQ - 0.3, tQ + 0.7));
    R.position.set(lerp(-0.56, -3.4, out), baseR, 0);
    R.rotation.set(0, Math.PI + 0.1 * Math.sin(t * 0.6), 0);
    // the cover is lifted off, then pulled away to the left, out of the picture
    const kc = E.outCubic(prog(t, 0.15, 0.8));
    const ks = E.inOutCubic(prog(t, 0.7, 1.5));
    R.userData.cover(kc * 0.62);
    const cv = R.userData.P.cover;
    cv.position.x = 0.1 * kc + 2.4 * ks;
    cv.position.y = -0.1 * kc - 0.12 * ks;
    cv.rotation.z = -0.1 * kc;
    // the battery comes out of its bay
    const kb = E.outCubic(prog(t, 1.0, 1.9));
    R.userData.battery(kb * 0.55);
    const bt = R.userData.P.battery;
    bt.position.y = 0.12 * kb;
    bt.rotation.z = 0.07 * kb;
    // the new phone: sealed back, then it turns to face us
    M.position.set(0.86, baseM, 0);
    const spin = E.inOutCubic(prog(t, tQ + 0.1, tQ + 1.5));
    M.rotation.set(0, Math.PI - 0.1 * Math.sin(t * 0.5) + spin * Math.PI, 0);
    M.userData.setScreen((g, w, h) => ST.uiLock(g, w, h));
    const ex = E.inOutCubic(prog(t, tThree - 0.5, tThree + 0.7)) * (1 - E.inOutCubic(prog(t, ch.end - 0.5, ch.end + 0.4)));
    M.userData.explode(ex * 0.42);
    const c = cam(t, [
      [0, { c: [0, 1.4, 0], yaw: -0.16, pitch: 0.05, dist: 11.8 }],
      [tQ - 0.3, { c: [0, 1.4, 0], yaw: 0.1, pitch: 0.05, dist: 11.4 }],
      [tQ + 1.3, { c: [0.16, 1.42, 0], yaw: 0.2, pitch: 0.06, dist: 10.3 }],
      [tA + 0.6, { c: [0.1, 1.42, 0], yaw: 0.28, pitch: 0.06, dist: 10.4 }],
      [ch.end, { c: [0.1, 1.42, 0], yaw: 0.36, pitch: 0.07, dist: 10.6 }],
    ]);
    K.draw3d(ST.root, c);
    // light sweeps over the sealed back when the narration says "sekarang"
    sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, tNow - 0.05, tNow + 0.85), { r: DIM.r, h: DIM.h, alpha: 0.34 });
  }

  function over(t) {
    // era words above the two phones
    const a = span(t, tDulu - 0.05, tQ - 0.1, 0.3, 0.3);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha *= a;
      word('Dulu', 356, 366, 50, C.ink, rise(t, tDulu - 0.05, 0.5));
      word('Sekarang', 830, 366, 50, acc, rise(t, tNow - 0.05, 0.5));
      ctx.restore();
    }
    // the question
    const q = span(t, tWhy - 0.05, tA - 0.05, 0.4, 0.3);
    if (q > 0) {
      ctx.save();
      ctx.globalAlpha *= q;
      kick('KENAPA BERUBAH?', 64, 452, acc, rise(t, tWhy - 0.05, 0.5));
      head(
        [
          ['Kenapa', C.ink],
          ['berubah?', acc],
        ],
        64,
        560,
        prog(t, tWhy, tWhy + 0.9),
        { size: 84 },
      );
      ctx.restore();
    }
    // not laziness: a design consequence
    const b = span(t, tA + 0.1, tThree - 0.25, 0.4, 0.3);
    if (b > 0) {
      ctx.save();
      ctx.globalAlpha *= b;
      kick('Jawabannya', 64, 452, acc, rise(t, tA + 0.1, 0.5));
      head(
        [
          ['Bukan karena', C.ink],
          ['produsen malas.', C.dim],
        ],
        64,
        552,
        prog(t, tA + 0.15, tA + 1.1),
        { size: 62 },
      );
      strike('malas', 64 + K.measure('produsen ', 800, 62, K.DISPLAY, -1.4), 552 + 62 * 1.05, 62, 1, prog(t, tMalas, tMalas + 0.3), C.dim, { strikeColor: acc });
      ctx.restore();
    }
    // three reasons
    const c = span(t, tThree - 0.35, ch.end + 0.2, 0.4, 0.3);
    if (c > 0) {
      ctx.save();
      ctx.globalAlpha *= c;
      kick('3 ALASAN TEKNIK', 64, 452, acc, rise(t, tThree - 0.3, 0.5));
      list(
        [
          ['01', 'Tahan air'],
          ['02', 'Ruang'],
          ['03', 'Material'],
        ],
        64,
        500,
        prog(t, tThree - 0.15, tThree + 1.0),
        { color: acc, w: 400 },
      );
      ctx.restore();
    }
  }

  return { draw, over };
}
