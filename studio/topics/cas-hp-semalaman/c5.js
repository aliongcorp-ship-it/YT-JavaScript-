// Chapter 5 — heat: never charge under a pillow, blanket or mattress; use a hard flat surface, unplug
// before sleep, use the original charger; lithium-ion batteries are linked to an estimated 198,000
// US structure fires since 2011 (NIST figure reported by US fire services).
export function c5(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, stamp, callout, chip, disp, mono, sans, verdict, pulse, badge, waves, ico, measure, DISPLAY, lin, glow, G, TAU } = K;
  const { M, CH, CAB, TB, BED, DIM } = ST;
  const ch = K.CH.c5;
  const acc = ch.accent;
  const ev = K.ev;
  const B = BED.userData;
  const TOP = TB.userData.top;
  const tBahaya = wt('c5s1', 'bahaya');
  const tPanas = wt('c5s1', 'panas');
  const tPetugas = wt('c5s2', 'Petugas');
  const tJangan = wt('c5s2', 'jangan');
  const tBantal = wt('c5s2', 'bantal');
  const tSelimut = wt('c5s2', 'selimut');
  const tKasur = wt('c5s2', 'kasur');
  const tKeras = wt('c5s3', 'keras');
  const tCabut = wt('c5s3', 'cabut');
  const tAsli = wt('c5s4', 'asli');
  const tTerbakar = wt('c5s4', 'terbakar');
  const tHubung = wt('c5s4', 'hubung');
  const t198 = wt('c5s5', '198.000');
  const tAmerika = wt('c5s5', 'Amerika');
  const A0 = ch.start;
  const B0 = s0('c5s2') - 0.3;
  const C0 = s0('c5s3') - 0.3;
  const D0 = s0('c5s4') - 0.3;
  const E0 = s0('c5s5') - 0.3;
  const E1 = ch.end + 0.6;
  const NIGHT = { color: lin('#171c2c') };

  ev('thud', tBahaya, { gain: 0.6 });
  ev('error', tPanas, { gain: 0.5 });
  ev('whoosh', B0, { gain: 0.5 });
  ev('pop', tPetugas, { gain: 0.6 });
  ev('error', tJangan, { gain: 0.7 });
  ev('pop', tBantal, { gain: 0.7 });
  ev('pop', tSelimut, { p: 2, gain: 0.7 });
  ev('pop', tKasur, { p: 4, gain: 0.7 });
  ev('whoosh', C0, { gain: 0.6 });
  ev('ding', tKeras, { gain: 0.7 });
  ev('pop', tCabut, { gain: 0.8 });
  ev('whoosh', D0, { gain: 0.6 });
  ev('ding', tAsli, { gain: 0.7 });
  ev('error', tTerbakar, { gain: 0.7 });
  ev('pop', tHubung, { gain: 0.7 });
  ev('whoosh', E0, { gain: 0.6 });
  for (let i = 0; i < 6; i++) ev('tick', t198 - 0.3 + i * 0.2, { p: i, gain: 0.5 });
  ev('thud', t198 + 1.0, { gain: 0.7 });

  const TILT = 0.33; // the pillow is propped up by the far end of the phone
  /**
   * Phone flat on the mattress, screen up, with the pillow resting on its far end; charger on the floor
   * beside the bed and the cable routed over the edge of the mattress. Nothing intersects: the pillow
   * is hinged on its far edge and clears the phone by a centimetre.
   */
  function bedScene(t, lift = 0) {
    ST.begin({ phone: true, bed: true, charger: true, cable: true });
    M.scale.setScalar(0.8);
    M.position.set(0.25, B.top + 0.056, -0.912);
    M.rotation.set(-Math.PI / 2, 0, 0.1);
    const py = B.top + 0.2 * Math.cos(TILT) + 0.7 * Math.sin(TILT);
    const pz = -2.3 + 0.7 * Math.cos(TILT) - 0.2 * Math.sin(TILT);
    // lifted, the pillow is pulled clear out of frame, so nothing hangs over the phone
    B.pillow.position.set(B.pillowPos[0] - 3.4 * lift, py + 0.3 * lift, pz + 0.1 * lift);
    B.pillow.rotation.set(-TILT * (1 - lift), 0, 0.22 * lift);
    CH.position.set(2.55, 0, 0.3);
    CH.rotation.set(0, -Math.PI / 2, 0);
    const port = ST.at(CH, ...CH.userData.port);
    // the plug is wider than the lying phone is thick, so the cable stops short of the edge and the
    // plug sits outside it, in line with the phone's axis
    const a2 = ST.at(M, 0, -DIM.h / 2 - 1.3, 0);
    const pre = ST.at(M, 0, -DIM.h / 2 - 0.8, 0);
    const bot = ST.at(M, 0, -DIM.h / 2 - 0.34, 0);
    CAB.userData.setPath([port, [2.2, 0.3, 0.5], [2.08, 0.85, 0.6], [1.92, B.top + 0.26, 0.8], [1.5, B.top + 0.06, 1.0], [0.95, B.top + 0.05, 1.14], a2, pre, bot]);
    ST.screen('chg:full', (g, w, h) => ST.uiCharge(g, w, h, { time: '02:00', pct: 100 }));
  }
  const bedCam = (t, a, b) =>
    cam(t, [
      [a, { c: [0.15, 1.3, -0.95], yaw: 0.16, pitch: 0.6, dist: 11.4 }],
      [b, { c: [0.15, 1.34, -0.95], yaw: 0.08, pitch: 0.64, dist: 11.0 }],
    ]);
  /** Red heat on top of the 3D layer (the phone glows under the pillow). */
  function heat(t, a) {
    const p = P(...ST.at(M, 0, 0.2, 0.1));
    if (!p.vis || a <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, p.x, p.y, 300, C.red, 0.22 * a * (0.8 + 0.2 * Math.sin(t * 4)));
    ctx.restore();
    waves(p.x - 70, p.y - 150, -Math.PI / 2, t * 0.9, C.orange, { n: 4, r0: 56, gap: 52, spread: 0.55, lw: 8, alpha: 0.9 * a });
    waves(p.x + 100, p.y - 120, -Math.PI / 2, t * 0.9 + 0.5, C.red, { n: 4, r0: 56, gap: 52, spread: 0.55, lw: 8, alpha: 0.85 * a });
  }

  // ------------------------------------------------------------ A: trapped heat
  function shotA(t) {
    bedScene(t, 0);
    K.draw3d(ST.root, bedCam(t, A0, B0), { floor: NIGHT, shadow: 0.5, bloom: 0.14, bloomLo: 0.88 });
    heat(t, prog(t, A0 + 0.2, A0 + 1.2));
    // type goes on top of the 3D layer, so the bed can never slice it
    kick('BAHAYA LAIN', 64, 372, acc, rise(t, A0 + 0.3, 0.5), { size: 26 });
    head([['Panas yang terperangkap', C.ink]], 540, 470, prog(t, tPanas - 0.5, tPanas + 0.4), { size: 72, align: 'center' });
  }

  // ------------------------------------------------------------ B: fire services: never under a pillow, blanket or mattress
  function shotB(t) {
    const lift = E.inOutCubic(prog(t, B0 + 0.2, B0 + 1.5));
    bedScene(t, lift);
    K.draw3d(ST.root, bedCam(t, B0, C0), { floor: NIGHT, shadow: 0.5, bloom: 0.14, bloomLo: 0.88 });
    heat(t, 1);
    kick('PETUGAS PEMADAM KEBAKARAN', 64, 372, acc, rise(t, tPetugas - 0.2, 0.5), { size: 26 });
    stamp('DILARANG', 540, 478, 64, C.red, prog(t, tJangan - 0.1, tJangan + 0.4));
    const pp = P(...ST.at(M, 0, 0.5, 0.1));
    callout('HP di bawah bantal', pp.x, pp.y, pp.x + 60, pp.y - 110, C.red, prog(t, tJangan + 0.5, tJangan + 1.2), { size: 32, right: false });
    [
      ['BANTAL', 220, tBantal],
      ['SELIMUT', 540, tSelimut],
      ['KASUR', 860, tKasur],
    ].forEach(([name, x, t0]) => {
      const k = prog(t, t0 - 0.2, t0 + 0.3);
      badge('no', x, 1176, 30, k, C.red, { fill: 'rgba(255,93,115,0.14)' });
      chip(name, x, 1256, C.red, k, { size: 26, align: 'center' });
    });
  }

  /** Phone hovering above the bedside table, charger on the table, cable between them. */
  function tableScene(t, unplug = 0) {
    ST.begin({ phone: true, charger: true, cable: true, table: true });
    M.position.set(-0.5, TOP + 0.34 + DIM.h / 2, 0);
    M.rotation.set(-0.08, 0.14, 0);
    CH.position.set(1.12, TOP, 0.18);
    CH.rotation.set(0, -Math.PI / 2 - 0.25, 0);
    const port = ST.at(CH, ...CH.userData.port);
    const b0 = ST.at(M, 0, -DIM.h / 2 + 0.02, 0.02);
    const bot = [lerp(b0[0], b0[0] + 0.62, unplug), lerp(b0[1], TOP + 0.07, unplug), lerp(b0[2], b0[2] + 0.5, unplug)];
    CAB.userData.setPath([port, [port[0] - 0.28, TOP + 0.12, 0.42], [0.1, TOP + 0.05, 0.62], [-0.3, TOP + 0.07, 0.52], [bot[0] + 0.02, bot[1] - 0.2 * (1 - unplug), bot[2] + 0.16 * (1 - unplug)], bot]);
    ST.screen(unplug > 0.5 ? 'chg:full' : 'chg:80', (g, w, h) => ST.uiCharge(g, w, h, { time: '22:30', pct: unplug > 0.5 ? 100 : 80 }));
    return bot;
  }

  // ------------------------------------------------------------ C: hard flat surface, unplug before sleep
  function shotC(t) {
    const unplug = E.inOutCubic(prog(t, tCabut - 0.3, tCabut + 0.4));
    const bot = tableScene(t, unplug);
    const c = cam(t, [
      [C0, { c: [0.1, 2.86, 0], yaw: 0.08, pitch: 0.12, dist: 13.8 }],
      [D0, { c: [0.1, 2.8, 0], yaw: -0.03, pitch: 0.14, dist: 13.3 }],
    ]);
    K.draw3d(ST.root, c);
    kick('GUNAKAN', 64, 372, acc, rise(t, C0 + 0.2, 0.5), { size: 26 });
    // one rule at a time, above the phone
    const k1 = prog(t, tKeras - 0.4, tKeras + 0.1) * (1 - prog(t, tCabut - 0.5, tCabut - 0.2));
    const k2 = prog(t, tCabut - 0.2, tCabut + 0.3);
    verdict('check', 92, 452, 28, t, tKeras - 0.1, C.green);
    disp('Permukaan keras & datar', 140, 468, 48, C.ink, { weight: 700, alpha: clamp(k1 * 2) });
    verdict('check', 92, 452, 28, t, tCabut + 0.1, acc);
    disp('Cabut sebelum tidur', 140, 468, 48, C.ink, { weight: 700, alpha: clamp(k2 * 2) });
    const tp = P(...ST.at(TB, 0.5, TOP, 0.8));
    if (tp.vis) pulse(tp.x, tp.y, t, tKeras, C.green, { r0: 20, r1: 180, lw: 5, life: 0.7 });
    const bp = P(bot[0], bot[1] - 0.05, bot[2]);
    if (bp.vis) pulse(bp.x, bp.y, t, tCabut, acc, { r0: 20, r1: 160, lw: 5, life: 0.7 });
  }

  // ------------------------------------------------------------ D: the original charger; a short circuit can burn
  function shotD(t) {
    ST.begin({ phone: true, charger: true, cable: true });
    M.position.set(-0.7, 2.5, 0);
    M.rotation.set(-0.05, 0.42, 0);
    CH.position.set(0.92, 2.2, 0.3);
    CH.rotation.set(0, -Math.PI / 2 - 0.35, 0);
    CH.scale.setScalar(1.5);
    const port = ST.at(CH, ...CH.userData.port);
    const bot = ST.at(M, 0, -DIM.h / 2 + 0.02, 0.02);
    CAB.userData.setPath([port, [port[0] - 0.4, port[1] - 0.55, 0.5], [0.0, 1.35, 0.66], [-0.62, 1.3, 0.5], [bot[0] + 0.02, bot[1] - 0.22, bot[2] + 0.16], bot]);
    ST.screen('chg:full', (g, w, h) => ST.uiCharge(g, w, h, { time: '22:30', pct: 100 }));
    const hot = prog(t, tTerbakar - 0.3, tTerbakar + 0.5);
    const c = cam(t, [
      [D0, { c: [0, 2.3, 0], yaw: 0.03, pitch: 0.1, dist: 12.6 }],
      [E0, { c: [0, 2.3, 0], yaw: -0.05, pitch: 0.12, dist: 12.2 }],
    ]);
    K.draw3d(ST.root, c, { bloom: 0.42 + 0.2 * hot });
    kick('PENGISI DAYA', 64, 372, acc, rise(t, D0 + 0.2, 0.5), { size: 26 });
    const cp = P(...ST.at(CH, 0, 0.39, 0.34));
    verdict('check', cp.x, cp.y, 30, t, tAsli - 0.1, C.green);
    callout('Charger asli', cp.x, cp.y, cp.x + 120, cp.y - 230, C.green, prog(t, tAsli - 0.2, tAsli + 0.4), { size: 34, sub: 'DARI PABRIKAN' });
    if (hot > 0) {
      const pp = P(...ST.at(M, 0, 0, 0.1));
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, pp.x, pp.y, 380, C.red, 0.3 * hot * (0.8 + 0.2 * Math.sin(t * 5)));
      ctx.restore();
      badge('flame', 716, 906, 32, prog(t, tTerbakar - 0.1, tTerbakar + 0.3), C.orange, { fill: 'rgba(255,159,10,0.16)' });
      disp('Bisa terbakar', 768, 924, 50, C.ink, { weight: 700 });
    }
    const mid = P(...CAB.userData.point(0.55));
    if (mid.vis) {
      pulse(mid.x, mid.y, t, tHubung, C.red, { r0: 16, r1: 170, lw: 6, life: 0.7 });
      callout('Hubung singkat', mid.x, mid.y, mid.x + 200, mid.y + 104, C.red, prog(t, tHubung - 0.1, tHubung + 0.5), { size: 32, right: false });
    }
  }

  // ------------------------------------------------------------ E: the number
  function shotE(t) {
    ST.begin({ phone: false });
    kick('BATERAI LITHIUM ION', 64, 372, acc, rise(t, E0 - 0.02, 0.5), { size: 26 });
    // the count runs from the first frame of the shot and lands on the spoken figure
    const v = Math.round(G.count(t, E0 + 0.15, t198 + 1.1 - (E0 + 0.15), 0, 198000));
    const s = v.toLocaleString('id-ID');
    // laid out on the final width and right-aligned, so the figure grows to the left instead of jittering
    const wf = measure('198.000', 800, 190, DISPLAY, -5.7);
    const w = measure(s, 800, 190, DISPLAY, -5.7);
    const kn = prog(t, E0 + 0.1, E0 + 0.45);
    if (kn > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kn * 2.2);
      num(s, 540 - wf / 2 + (wf - w), 800 + (1 - E.outExpo(kn)) * 24, 190, acc);
      disp('kebakaran bangunan', 540, 906, 54, C.ink, { align: 'center', weight: 700 });
      ctx.restore();
    }
    const k2 = prog(t, tAmerika - 0.3, tAmerika + 0.3);
    if (k2 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k2 * 2.2);
      sans('di Amerika Serikat sejak 2011', 540, 972, 36, C.dim, { align: 'center', weight: 600 });
      chip('ESTIMASI NIST', 540, 1052, C.dim, 1, { size: 22, align: 'center' });
      ctx.restore();
    }
    // a row of flames that lights up with the counter
    const n = 18;
    const lit = (v / 198000) * n;
    for (let i = 0; i < n; i++) {
      const k = clamp(lit - i);
      const x = 114 + i * 50;
      const y = 1210 - 8 * Math.sin(t * 5 + i * 0.9) * k;
      ico('flame', x, y, 40, k > 0 ? C.orange : 'rgba(255,255,255,0.2)', 3, k);
    }
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.3);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.3, 0.3);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.3, 0.3);
    shot(t, D0 - 0.2, E0 + 0.06, () => shotD(t), 0.3, 0.3);
    shot(t, E0 - 0.04, E1 + 1, () => shotE(t), 0.3, 0.01);
  }

  return { draw, over() {} };
}
