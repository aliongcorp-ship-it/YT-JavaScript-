// Chapter 2 — inside the cell: lithium ions shuttle between the electrodes; a full cell sits at 4,2 V,
// above 4,10 V is high voltage, above 30 °C is high temperature, and the worst case is full and hot.
export function c2(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, stamp, callout, chip, disp, mono, sans, meter, thermo, pulse, badge, arrow, glow, G, TAU } = K;
  const { M, CELL, baseM, DIM } = ST;
  const ch = K.CH.c2;
  const acc = ch.accent;
  const ev = K.ev;
  const U = CELL.userData;
  const tLithium = wt('c2s1', 'lithium');
  const tDi = wt('c2s1', 'Di');
  const tBalik = wt('c2s1', 'bolak-balik');
  const tElektroda = wt('c2s1', 'elektroda');
  const tPenuh = wt('c2s2', 'penuh');
  const tNaik = wt('c2s2', 'naik');
  const t42 = wt('c2s2', '4,2 V');
  const t410 = wt('c2s3', '4,10 V');
  const tTinggi = wt('c2s3', 'tinggi');
  const tMenua = wt('c2s3', 'menua');
  const tSuhu = wt('c2s4', 'Suhu');
  const t30 = wt('c2s4', '30 °C');
  const tTinggi2 = wt('c2s4', 'tinggi');
  const tTerburuk = wt('c2s5', 'terburuk');
  const tPenuh2 = wt('c2s5', 'penuh');
  const tPanas = wt('c2s5', 'panas');
  const A0 = ch.start;
  const B1 = tDi - 0.35;
  const B0 = s0('c2s2') - 0.3;
  const C0 = s0('c2s3') - 0.3;
  const D0 = s0('c2s4') - 0.3;
  const E0 = s0('c2s5') - 0.3;
  const E1 = ch.end + 0.6;

  ev('pop', A0 + 1.5, { gain: 0.7 });
  ev('whoosh', B1, { gain: 0.6 });
  ev('keypop', tBalik, { gain: 0.7 });
  ev('pop', tElektroda, { gain: 0.7 });
  ev('whoosh', B0, { gain: 0.5 });
  for (let i = 0; i < 5; i++) ev('tick', tNaik - 0.2 + i * 0.22, { p: i, gain: 0.5 });
  ev('ding', t42 + 0.2, { gain: 0.7 });
  ev('whoosh', C0, { gain: 0.5 });
  ev('error', tTinggi, { gain: 0.6 });
  ev('thud', tMenua, { gain: 0.6 });
  ev('whoosh', D0, { gain: 0.5 });
  for (let i = 0; i < 4; i++) ev('tick', t30 - 0.2 + i * 0.2, { p: i + 2, gain: 0.5 });
  ev('error', tTinggi2, { gain: 0.6 });
  ev('whoosh', E0, { gain: 0.5 });
  ev('thud', tTerburuk, { gain: 0.7 });
  ev('error', tPanas, { gain: 0.6 });

  const fmt = (v, d = 1) => v.toFixed(d).replace('.', ',');
  // a faint reflection only: the read-outs sit on the floor below the cell
  const CELLF = { r0: 2.6, r1: 7, reflect: 0.08 };

  // ------------------------------------------------------------ A1: the battery inside the phone
  function shotA1(t) {
    ST.begin({ phone: true });
    const u = E.inOutCubic(prog(t, A0, A0 + 1.3));
    M.position.set(-0.62, baseM + 0.15, 0);
    M.rotation.set(0.04, lerp(2.45, 2.9, u), 0);
    M.userData.L.back.visible = false;
    // the graphite sheet, its charging coil and the vapor chamber sit in front of the cell: left in place,
    // the cell pops through them in one frame as it is pulled out
    M.userData.L.graph.visible = false;
    M.userData.L.vc.visible = false;
    M.userData.setScreen(null);
    M.userData.pullBattery(E.outCubic(prog(t, A0 + 0.25, A0 + 1.3)));
    const c = cam(t, [
      [A0, { c: [-0.1, 1.6, 0], yaw: -0.1, pitch: 0.08, dist: 10.8 }],
      [B1, { c: [-0.1, 1.55, 0], yaw: 0.04, pitch: 0.09, dist: 10.3 }],
    ]);
    K.draw3d(ST.root, c);
    kick('BATERAI HP', 64, 372, acc, rise(t, A0 + 0.3, 0.5), { size: 26 });
    const bp = P(...ST.at(M.userData.P.battery, -0.5, 0.12, 0));
    callout('Baterai lithium-ion', bp.x, bp.y, bp.x + 190, bp.y - 50, acc, prog(t, A0 + 1.4, A0 + 2.1), { size: 32, sub: 'ISI ULANG', right: false });
  }

  // ------------------------------------------------------------ A2: ions shuttle between two electrodes
  function shotA2(t) {
    ST.begin({ phone: false, cell: true });
    U.update(t, 0.5 + 0.42 * Math.sin((t - B1) * 1.5), 0);
    const c = cam(t, [
      [B1, { c: [0, 0.55, 0], yaw: -0.06, pitch: 0.2, dist: 14.4 }],
      [B0, { c: [0, 0.55, 0], yaw: 0.05, pitch: 0.22, dist: 14 }],
    ]);
    K.draw3d(ST.root, c, { floor: CELLF });
    kick('DI DALAMNYA', 64, 372, acc, rise(t, B1 + 0.2, 0.5), { size: 26 });
    const pa = P(U.XA, U.EY + U.EH / 2, 0);
    const pc = P(U.XC, U.EY + U.EH / 2, 0);
    callout('Anoda', pa.x, pa.y, pa.x - 40, 468, C.cyan, prog(t, tElektroda - 0.3, tElektroda + 0.3), { size: 30, sub: 'GRAFIT', right: false });
    callout('Katoda', pc.x, pc.y, pc.x - 10, 468, C.violet, prog(t, tElektroda + 0.1, tElektroda + 0.7), { size: 30, sub: 'OKSIDA LITIUM', right: false });
    // the two directions
    const y0 = P(0, U.EY, 0.56).y;
    const xa = P(U.XA + 0.55, 0, 0.56).x;
    const xc = P(U.XC - 0.55, 0, 0.56).x;
    const kb = prog(t, tBalik - 0.1, tBalik + 0.6);
    arrow(xc, y0 - 150, xa, y0 - 150, acc, kb, 6, 22);
    arrow(xa, y0 + 150, xc, y0 + 150, C.cyan, prog(t, tBalik + 0.2, tBalik + 0.9), 6, 22);
    const ip = P(...ST.at(U.ions[3], 0, 0, 0));
    if (ip.vis) {
      pulse(ip.x, ip.y, t, tBalik + 0.1, acc, { r0: 20, r1: 120, lw: 5, life: 0.7 });
      callout('Ion lithium', ip.x, ip.y, 540, 1120, acc, prog(t, tBalik + 0.1, tBalik + 0.8), { size: 34, sub: 'BOLAK-BALIK', right: false });
    }
  }

  /** Voltage read-out under the cell: big value, bar from 3,0 V to 4,2 V, marker at 4,10 V. */
  function volt(t, v, k, hot) {
    if (k <= 0) return;
    const col = hot > 0.5 ? C.red : acc;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    sans('TEGANGAN SEL', 64, 1092, 24, C.dim, { weight: 700 });
    num(fmt(v), 64, 1222, 150, col, { unit: 'V' });
    const x0 = 64;
    const w = 952;
    const y = 1256;
    meter(x0, y, w, 18, (v - 3) / 1.2, col);
    mono('3,0 V', x0, y + 50, 20, C.dim, { ls: 1 });
    const xm = x0 + (w * (4.1 - 3)) / 1.2;
    ctx.fillStyle = C.ink;
    ctx.fillRect(xm - 1.5, y - 14, 3, 46);
    mono('4,10 V', xm, y + 50, 20, hot > 0.5 ? C.red : C.ink, { align: 'center', ls: 1 });
    ctx.restore();
  }

  const cellCam = (t, a, b) =>
    cam(t, [
      [a, { c: [0, 0.55, 0], yaw: 0.05, pitch: 0.22, dist: 14 }],
      [b, { c: [0, 0.55, 0], yaw: -0.04, pitch: 0.24, dist: 13.7 }],
    ]);

  // ------------------------------------------------------------ B: a full cell sits at 4,2 V
  function shotB(t) {
    ST.begin({ phone: false, cell: true });
    const k = E.inOutCubic(prog(t, tPenuh - 0.4, tNaik + 0.7));
    U.update(t, lerp(0.5, 1, k), 0);
    K.draw3d(ST.root, cellCam(t, B0, C0), { floor: CELLF });
    kick('SAAT TERISI PENUH', 64, 372, acc, rise(t, B0 + 0.2, 0.5), { size: 26 });
    volt(t, lerp(3.0, 4.2, k), prog(t, B0 + 0.2, B0 + 0.6), 0);
    const pc = P(0, U.EY, 0.56);
    pulse(pc.x, pc.y, t, t42 + 0.2, acc, { r0: 60, r1: 420, lw: 6, life: 0.9 });
  }

  // ------------------------------------------------------------ C: above 4,10 V is high voltage; the cell ages faster
  function shotC(t) {
    ST.begin({ phone: false, cell: true });
    const ks = prog(t, tTinggi - 0.3, tTinggi + 0.6);
    U.update(t, 1, 0.4 * ks);
    K.draw3d(ST.root, cellCam(t, C0, D0), { floor: CELLF });
    kick('TEGANGAN TINGGI', 64, 372, acc, rise(t, C0 + 0.2, 0.5), { size: 26 });
    volt(t, 4.2, 1, ks);
    const xm = 64 + (952 * (4.1 - 3)) / 1.2;
    pulse(xm, 1265, t, t410, C.red, { r0: 16, r1: 150, lw: 5, life: 0.8 });
    stamp('TEGANGAN TINGGI', 540, 770, 54, C.red, prog(t, tTinggi - 0.1, tTinggi + 0.4));
  }

  // ------------------------------------------------------------ D: above 30 °C is high temperature
  function shotD(t) {
    ST.begin({ phone: false, cell: true });
    const k = E.inOutCubic(prog(t, t30 - 0.5, t30 + 1.2));
    U.update(t, 1, lerp(0.4, 0.75, k));
    K.draw3d(ST.root, cellCam(t, D0, E0), { floor: CELLF });
    kick('SUHU', 64, 372, acc, rise(t, D0 + 0.2, 0.5), { size: 26 });
    const kt = prog(t, D0 + 0.2, D0 + 0.7);
    if (kt > 0) {
      const deg = lerp(25, 40, k);
      ctx.save();
      ctx.globalAlpha *= clamp(kt * 2.2);
      sans('SUHU BATERAI', 64, 1092, 24, C.dim, { weight: 700 });
      num(fmt(deg, 0), 64, 1222, 150, deg > 30 ? C.red : C.ink, { unit: '°C' });
      const x0 = 64;
      const w = 700;
      const y = 1256;
      meter(x0, y, w, 18, (deg - 20) / 30, deg > 30 ? C.red : acc);
      const xm = x0 + (w * 10) / 30;
      ctx.fillStyle = C.ink;
      ctx.fillRect(xm - 1.5, y - 14, 3, 46);
      mono('30 °C', xm, y + 50, 20, deg > 30 ? C.red : C.ink, { align: 'center', ls: 1 });
      thermo(920, 1284, 250, (deg - 20) / 30, deg > 30 ? C.red : acc, kt);
      ctx.restore();
      pulse(xm, 1265, t, t30, C.red, { r0: 16, r1: 150, lw: 5, life: 0.8 });
    }
    stamp('SUHU TINGGI', 540, 770, 54, C.red, prog(t, tTinggi2 - 0.1, tTinggi2 + 0.4));
  }

  // ------------------------------------------------------------ E: the worst case is full and hot
  function shotE(t) {
    ST.begin({ phone: false, cell: true });
    const k = prog(t, E0, tPanas + 0.5);
    U.update(t, 1, lerp(0.75, 1, k));
    glow(ctx, 540, 780, 560, C.red, 0.2 * k);
    K.draw3d(ST.root, cellCam(t, E0, E1), { floor: CELLF, bloom: 0.55 });
    kick('JADI', 64, 372, acc, rise(t, E0 + 0.2, 0.5), { size: 26 });
    chip('PENUH 100 %', 300, 1118, acc, prog(t, tPenuh2 - 0.2, tPenuh2 + 0.3), { size: 30, align: 'center' });
    chip('PANAS', 780, 1118, C.red, prog(t, tPanas - 0.2, tPanas + 0.3), { size: 30, align: 'center' });
    sans('+', 540, 1122, 44, C.ink, { align: 'center', weight: 800 });
    head([['Kondisi terburuk', C.ink]], 540, 1284, prog(t, tTerburuk - 0.2, tTerburuk + 0.5), { size: 84, align: 'center' });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B1 + 0.2, () => shotA1(t), 0.2, 0.3);
    shot(t, B1 - 0.2, B0 + 0.2, () => shotA2(t), 0.3, 0.3);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.3, 0.3);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.3, 0.3);
    shot(t, D0 - 0.2, E0 + 0.2, () => shotD(t), 0.3, 0.3);
    shot(t, E0 - 0.2, E1 + 1, () => shotE(t), 0.3, 0.01);
  }

  /** Drawn above the HUD scrim. */
  function over(t) {
    const k = prog(t, tMenua - 0.3, tMenua + 0.2) * (1 - prog(t, D0 - 0.35, D0));
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    badge('clock', 88, 1388, 26, 1, C.red, { fill: 'rgba(255,93,115,0.14)' });
    disp('Menua lebih cepat', 134, 1402, 44, C.ink, { weight: 700 });
    ctx.restore();
  }

  return { draw, over };
}
