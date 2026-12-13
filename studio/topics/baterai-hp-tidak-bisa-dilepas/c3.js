// Chapter 3 — the sealed phone: one closed block of glass and metal, glued together,
// with a pouch battery stuck straight onto the frame. No latch, no cover, no gap.
export function c3(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, span, shot, cam, head, kick, callout, disp, mono, ico, verdict, pulse, TAU } = K;
  const { M, baseM } = ST;
  const ch = K.CH.c3;
  const acc = ch.accent;
  const ev = K.ev;
  const tA = s0('c3s1');
  const tB = s0('c3s2');
  const tC = s0('c3s3');
  const tD = s0('c3s4');
  const tBlok = wt('c3s1', 'satu');
  const tRapat = wt('c3s1', 'tertutup');
  const tKaca = wt('c3s2', 'kaca');
  const tLogam = wt('c3s2', 'logam');
  const tLem = wt('c3s2', 'lem');
  const tTipis = wt('c3s3', 'tipis');
  const tKantong = wt('c3s3', 'kantong');
  const tTempel = wt('c3s3', 'menempel');
  const tKunci = wt('c3s4', 'pengunci');
  const tTutup = wt('c3s4', 'tutup');
  const tCelah = wt('c3s4', 'celah');
  const A0 = ch.start;
  const B0 = tB - 0.3;
  const C0 = tD - 0.3;
  const C1 = ch.end + 0.3;
  const lock = (g, w, h) => ST.uiLock(g, w, h);

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('pop', tBlok, { gain: 0.7 });
  ev('thud', tRapat + 0.3, { gain: 0.6 });
  ev('whoosh', B0, { gain: 0.7 });
  for (let i = 0; i < 4; i++) ev('tick', B0 + 0.25 + i * 0.1, { gain: 0.5 });
  ev('pop', tKaca, { gain: 0.6 });
  ev('pop', tLogam, { gain: 0.6 });
  ev('ding', tLem, { gain: 0.6 });
  ev('whoosh', tC - 0.1, { gain: 0.6 });
  ev('pop', tKantong, { gain: 0.6 });
  ev('whoosh', C0, { gain: 0.7 });
  ev('error', tKunci, { gain: 0.6 });
  ev('error', tTutup, { gain: 0.6 });
  ev('error', tCelah, { gain: 0.6 });

  // ------------------------------------------------------------ A: one block
  function shotA(t) {
    ST.begin();
    M.userData.setScreen(lock);
    M.position.set(0.72, baseM, 0);
    M.rotation.y = Math.PI + lerp(-0.6, 0.45, E.inOutCubic(prog(t, A0, B0 + 0.2)));
    const c = cam(t, [
      [A0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 13.0 }],
      [B0 + 0.2, { c: [0, 1.4, 0], yaw: 0.06, pitch: 0.07, dist: 12.3 }],
    ]);
    K.draw3d(ST.root, c);
    kick('SEKARANG', 64, 500, acc, rise(t, tA + 0.1, 0.5));
    head(
      [
        ['Satu blok', C.ink],
        ['tertutup', acc],
        ['rapat.', acc],
      ],
      64,
      596,
      prog(t, tBlok - 0.15, tBlok + 0.9),
      { size: 74, lh: 78 },
    );
  }

  // ------------------------------------------------------------ B: glass, metal, glue, pouch cell
  function shotB(t) {
    ST.begin();
    M.userData.setScreen(lock);
    const L = M.userData.L;
    M.position.set(-0.33, baseM, 0);
    M.rotation.y = Math.PI + 0.95 + 0.04 * Math.sin(t * 0.5);
    const k = E.inOutCubic(prog(t, B0 - 0.1, B0 + 1.0));
    const k2 = E.inOutCubic(prog(t, tC - 0.2, tC + 0.9));
    M.userData.explode(k * 0.7);
    // for the close-up the back glass, graphite sheet and vapor chamber slide away
    for (const name of ['back', 'graph', 'vc']) L[name].position.y = 3.0 * k2;
    // the adhesive line lights up when it is named
    const gl = Math.max(0, 1 - Math.abs(t - (tLem + 0.35)) / 0.75);
    M.userData.P.gasket.material.emissive = [0.9 * gl, 0.95 * gl, 1.0 * gl];
    const c = cam(t, [
      [B0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.1, dist: 13.6 }],
      [tC, { c: [0, 1.4, 0], yaw: 0.03, pitch: 0.1, dist: 13.2 }],
      [tC + 1.0, { c: [-0.14, 1.12, 0], yaw: 0.1, pitch: 0.08, dist: 9.6 }],
      [C0 + 0.3, { c: [-0.14, 1.12, 0], yaw: 0.16, pitch: 0.08, dist: 9.2 }],
    ]);
    K.draw3d(ST.root, c);
    const pr = (p) => P(p[0], p[1], p[2]);
    const out = 1 - prog(t, tC - 0.3, tC + 0.1);
    // kaca
    let a = pr(ST.at(L.back, 0.1, 0.9, -0.066));
    callout('Kaca', a.x, a.y, a.x - 60, 420, acc, prog(t, tKaca - 0.2, tKaca + 0.4) * out, { sub: 'PUNGGUNG', size: 38, right: false });
    // logam
    a = pr(ST.at(M, 0.6, -0.62, 0.0));
    callout('Logam', a.x, a.y, 64, 1300, acc, prog(t, tLogam - 0.2, tLogam + 0.4) * out, { sub: 'RANGKA', size: 38, right: false });
    // lem
    a = pr(ST.at(M, -0.56, -0.5, -0.056));
    callout('Lem', a.x, a.y, 720, 1300, acc, prog(t, tLem - 0.2, tLem + 0.4) * out, { sub: 'DI SEKELILING', size: 38, right: false });
    // pouch cell
    const b = pr(ST.at(M.userData.P.battery, -0.3, 0.05, -0.03));
    callout('Baterai kantong', b.x, b.y, 650, 600, acc, prog(t, tTipis - 0.2, tTipis + 0.45), { sub: 'TIPIS · TANPA RUMAH', size: 42, right: false });
    const d = pr(ST.at(M.userData.P.battery, -0.3, -0.8, -0.03));
    callout('Menempel di rangka', d.x, d.y, 650, 1180, C.ink, prog(t, tTempel - 0.2, tTempel + 0.45), { sub: 'TANPA PENGUNCI', size: 36, right: false });
  }

  // ------------------------------------------------------------ C: no latch, no cover, no gap
  function shotC(t) {
    ST.begin();
    M.userData.setScreen(lock);
    M.position.set(0.74, baseM, 0);
    M.rotation.y = lerp(0.55, -0.4, E.inOutCubic(prog(t, C0, C1)));
    const c = cam(t, [
      [C0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 12.8 }],
      [C1, { c: [0, 1.4, 0], yaw: -0.04, pitch: 0.07, dist: 12.2 }],
    ]);
    K.draw3d(ST.root, c);
    kick('TIDAK ADA', 64, 500, acc, rise(t, tD + 0.05, 0.5));
    const rows = [
      ['Pengunci', tKunci],
      ['Tutup', tTutup],
      ['Celah', tCelah],
    ];
    rows.forEach(([text, t0], j) => {
      const y = 610 + j * 112;
      const k = prog(t, t0 - 0.15, t0 + 0.3);
      if (k <= 0) return;
      const e = E.outExpo(k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      ctx.fillStyle = C.line;
      ctx.fillRect(64, y - 60, 380 * e, 1.5);
      verdict('cross', 92, y, 28, t, t0 - 0.12, acc);
      disp(text, 146 + (1 - e) * 24, y + 20, 58, C.ink, { shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 });
      ctx.restore();
    });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.3);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.3, 0.3);
    shot(t, C0 - 0.2, C1, () => shotC(t), 0.3, 0.3);
  }

  return { draw, over() {} };
}
