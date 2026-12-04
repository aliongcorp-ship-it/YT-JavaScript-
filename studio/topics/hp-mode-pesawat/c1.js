// Chapter 1 — hook: the phone is asked for airplane mode; the answer is older than the phone;
// the real reason is the ground network, not the aircraft.
export function c1(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, strike, chip, callout, disp, mono, sans, waves, link, pulse, sweep, corners, rgba, glow, G, TAU } = K;
  const { M, B, A, T, baseM, DIM } = ST;
  const ch = K.CH.c1;
  const acc = ch.accent;
  const ev = K.ev;
  const tMode = wt('c1s1', 'mode');
  const tQ = wt('c1s2', 'kenapa');
  const tTua = wt('c1s3', 'lebih');
  const tAturan = wt('c1s3', 'Aturannya');
  const tLahir = wt('c1s3', 'lahir');
  const tBukan = wt('c1s4', 'bukan');
  const tKeamanan = wt('c1s4', 'keamanan');
  const tJaringan = wt('c1s4', 'jaringan');
  const A0 = ch.start;
  const B0 = s0('c1s2') - 0.3;
  const C0 = s0('c1s3') - 0.3;
  const D0 = s0('c1s4') - 0.3;
  const D1 = ch.end + 0.6;

  ev('whoosh', 0.2, { gain: 0.7 });
  ev('whoosh', 1.0, { gain: 0.4 });
  ev('click', tMode - 0.25, { gain: 0.9 });
  ev('chime', tMode, { gain: 0.6 });
  ev('whoosh', B0, { gain: 0.6 });
  ev('pop', tQ, { gain: 0.8 });
  ev('whoosh', C0, { gain: 0.7 });
  ev('thud', tTua, { gain: 0.6 });
  ev('keypop', tAturan, { gain: 0.7 });
  ev('keypop', tLahir, { p: 4, gain: 0.7 });
  ev('whoosh', D0, { gain: 0.7 });
  ev('error', tBukan + 0.25, { gain: 0.6 });
  ev('ding', tJaringan, { gain: 0.7 });

  /** Screen point of a phone-local coordinate (screen texture 360 x 776). */
  const scr = (px, py) => ST.at(M, (px / 360 - 0.5) * DIM.w, (0.5 - py / 776) * DIM.h, DIM.d / 2);
  const modeOn = (g, w, h) => ST.uiMode(g, w, h, { on: 1, rows: [0, 0, 0, 1] });

  // ------------------------------------------------------------ A: "mode pesawat"
  function shotA(t) {
    ST.begin({ phone: true, plane: true });
    const on = E.inOutCubic(prog(t, tMode - 0.3, tMode + 0.05));
    M.userData.setScreen((g, w, h) => ST.uiMode(g, w, h, { on, rows: [1 - on, 1 - on, 1 - on, 1] }));
    M.rotation.set(0, lerp(-0.55, 0.14, E.inOutCubic(prog(t, 0, 3.4))) + 0.03 * Math.sin(t * 0.9), 0);
    // the airliner crosses behind the phone
    const u = prog(t, -0.4, B0 + 0.5);
    A.position.set(lerp(-8.2, 8.2, u), 3.0 + 0.12 * Math.sin(t * 0.9), -3.4);
    A.rotation.set(0, Math.PI / 2, -0.12);
    A.scale.setScalar(0.42);
    A.userData.update(t, 1);
    const c = cam(t, [
      [A0, { c: [0, 1.5, 0], yaw: -0.05, pitch: 0.05, dist: 10.8 }],
      [tMode - 0.5, { c: [0, 2.2, 0], yaw: 0.04, pitch: 0.05, dist: 15.2 }],
      [B0, { c: [0, 2.2, 0], yaw: 0.08, pitch: 0.06, dist: 14.6 }],
    ]);
    K.draw3d(ST.root, c);
    kick('SEBENTAR LAGI LEPAS LANDAS', 64, 372, acc, rise(t, 0.5, 0.5), { size: 26 });
    // signal leaving the phone until airplane mode is switched on
    const top = P(...ST.at(M, 0, DIM.h / 2, 0));
    const ks = 1 - on;
    if (ks > 0.01 && top.vis) {
      ctx.save();
      ctx.globalAlpha *= ks;
      waves(top.x, top.y - 6, -Math.PI / 2, t * 1.5, C.cyan, { n: 4, r0: 22, gap: 30, spread: 0.7, lw: 5 });
      ctx.restore();
    }
    const sw = P(...scr(316, 243));
    if (on > 0 && sw.vis) pulse(sw.x, sw.y, t, tMode - 0.25, acc, { r0: 30, r1: 260, lw: 7, life: 0.8 });
    callout('Mode pesawat', sw.x, sw.y, sw.x + 150, sw.y - 96, acc, prog(t, tMode - 0.1, tMode + 0.6), { sub: 'ON', size: 34 });
    sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, tMode + 0.5, tMode + 1.4), { r: DIM.r, h: DIM.h, alpha: 0.34 });
  }

  // ------------------------------------------------------------ B: "kenapa harus begitu?"
  function shotB(t) {
    ST.begin({ phone: true });
    M.userData.setScreen(modeOn);
    const u = E.inOutCubic(prog(t, B0, B0 + 1.4));
    M.rotation.set(0, lerp(0.14, -0.2, u) + 0.03 * Math.sin(t * 0.9), 0);
    const c = cam(t, [
      [B0, { c: [0, 2.2, 0], yaw: 0.08, pitch: 0.06, dist: 14.6 }],
      [C0, { c: [0, 2.02, 0], yaw: -0.05, pitch: 0.07, dist: 13.6 }],
    ]);
    K.draw3d(ST.root, c);
    kick('TAPI SEBENARNYA', 540, 380, acc, rise(t, s0('c1s2') + 1.6, 0.5), { size: 26, align: 'center' });
    head(
      [
        ['Kenapa', acc],
        ['harus begitu?', C.ink],
      ],
      540,
      478,
      prog(t, tQ - 0.1, tQ + 0.8),
      { size: 96, lh: 100, align: 'center' },
    );
  }

  // ------------------------------------------------------------ C: older than the phone
  function shotC(t) {
    ST.begin({ phone: true, brick: true });
    const u = E.inOutCubic(prog(t, C0, C0 + 1.3));
    M.position.set(lerp(0, 1.08, u), baseM, 0.25);
    M.rotation.set(0, lerp(-0.2, -0.36, u), 0);
    B.position.set(lerp(-3.2, -1.2, u), 1.09, -0.35);
    B.rotation.set(0, lerp(1.1, 0.42, u) + 0.05 * Math.sin(t * 0.7), 0);
    const c = cam(t, [
      [C0, { c: [0, 2.02, 0], yaw: -0.05, pitch: 0.07, dist: 13.6 }],
      [C0 + 1.4, { c: [0, 1.78, 0], yaw: 0.02, pitch: 0.06, dist: 14.8 }],
      [D0, { c: [0, 1.78, 0], yaw: 0.08, pitch: 0.07, dist: 14.5 }],
    ]);
    K.draw3d(ST.root, c);
    kick('JAWABANNYA', 64, 344, acc, rise(t, tTua - 0.4, 0.5), { size: 26 });
    const kn = prog(t, tTua - 0.3, tTua + 0.1);
    if (kn > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kn * 2.4);
      const y = G.count(t, tTua - 0.1, 0.9, 1975, 1991);
      num(Math.round(y), 60, 516 + (1 - E.outExpo(kn)) * 60, 172, acc, { shadow: true });
      ctx.restore();
    }
    timeline(t);
  }
  // timeline under the two phones (drawn above the HUD scrim)
  function timeline(t) {
    const yl = 1424;
    const x91 = 232;
    const x07 = 808;
    const kl = prog(t, C0 + 0.9, C0 + 1.9);
    ctx.save();
    ctx.globalAlpha *= clamp(kl * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, yl);
    ctx.lineTo(lerp(110, 970, E.outCubic(kl)), yl);
    ctx.stroke();
    const tick = (x, label, sub, col, k) => {
      if (k <= 0) return;
      const e = E.outBack(clamp(k));
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, yl, 9 * e, 0, TAU);
      ctx.fill();
      glow(ctx, x, yl, 60, col, 0.5);
      mono(label, x, yl + 44, 30, C.ink, { align: 'center', ls: 2 });
      mono(sub, x, yl - 26, 20, col, { align: 'center', ls: 3 });
      ctx.restore();
    };
    tick(x91, '1991', 'ATURAN', acc, prog(t, tAturan - 0.2, tAturan + 0.3));
    tick(x07, '2007', 'HP PERTAMA', C.cyan, prog(t, tLahir - 0.5, tLahir));
    // the gap between them
    const kg = prog(t, tLahir - 0.1, tLahir + 0.7);
    if (kg > 0) {
      const e = E.outCubic(kg);
      ctx.globalAlpha = clamp(kg * 2.4);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(lerp((x91 + x07) / 2, x91 + 22, e), yl);
      ctx.lineTo(lerp((x91 + x07) / 2, x07 - 22, e), yl);
      ctx.stroke();
      disp('16 tahun lebih tua', (x91 + x07) / 2, yl - 16, 30, C.ink, { align: 'center', weight: 700, shadow: 'rgba(0,0,0,0.9)', blur: 14 });
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ D: not the aircraft, the ground network
  function shotD(t) {
    ST.begin({ phone: false, plane: true, towers: true, towerScale: 0.6 });
    const u = E.inOutCubic(prog(t, D0, D0 + 1.6));
    A.position.set(lerp(-0.5, 0.1, u), 3.05 + 0.1 * Math.sin(t * 0.8), 0);
    A.rotation.set(-0.07, 1.02, -0.1);
    A.scale.setScalar(0.6);
    A.userData.update(t, 1);
    T.forEach((tw, i) => tw.position.set((i - 2) * 1.2, 0, i % 2 ? 0.35 : -0.25));
    const load = prog(t, tJaringan - 0.2, tJaringan + 0.6);
    T.forEach((tw, i) => tw.userData.update(t + i * 0.13, load * 0.7));
    timeline(t);
    const c = cam(t, [
      [D0, { c: [0, 2.2, 0], yaw: 0.06, pitch: 0.09, dist: 22.5 }],
      [D1, { c: [0, 2.2, 0], yaw: 0.14, pitch: 0.1, dist: 21.5 }],
    ]);
    K.draw3d(ST.root, c, { floor: { r0: 4.2, r1: 9.5 }, shadow: 0.4 });
    const pl = P(...ST.at(A, 0, -0.3, 0.2));
    T.forEach((tw, i) => {
      const tp = P(...ST.at(tw, 0, 2.2, 0));
      const k = prog(t, tJaringan - 0.1 + i * 0.08, tJaringan + 0.6 + i * 0.08);
      link(tp.x, tp.y, pl.x, pl.y, C.cyan, k, { ph: t * 0.9 + i * 0.21, dot: 30 });
      if (k > 0) waves(tp.x, tp.y - 6, -Math.PI / 2, t * 1.6 + i * 0.3, C.cyan, { n: 3, r0: 14, gap: 22, spread: 0.75, lw: 4, alpha: clamp(k * 2) });
    });
    kick('ALASAN UTAMANYA', 540, 356, acc, rise(t, s0('c1s4') + 0.1, 0.5), { size: 26 });
    strike('Keamanan pesawat', 540, 438, 62, prog(t, tKeamanan - 0.35, tKeamanan + 0.1), prog(t, tBukan + 0.3, tBukan + 0.7), C.ink, { align: 'center', strikeColor: C.red });
    head([['Jaringan di darat', acc]], 540, 540, prog(t, tJaringan - 0.15, tJaringan + 0.6), { size: 82, align: 'center' });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, D1 + 1, () => shotD(t), 0.35, 0.01);
  }

  function over(t) {
    shot(t, C0 - 0.2, D0 + 0.2, () => timeline(t), 0.35, 0.35);
  }

  return { draw, over };
}
