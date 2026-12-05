// Chapter 3 — the numbers: after one year at 25 °C a cell kept at 100 % keeps 80 % of its capacity,
// a cell kept at 40 % keeps 96 %; at 40 °C the gap widens to 65 % against 85 % (Battery University, BU-808).
export function c3(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, chip, disp, mono, sans, vbar, timer, pulse, arrow, measure, DISPLAY, G, TAU } = K;
  const { M, DIM } = ST;
  const ch = K.CH.c3;
  const acc = ch.accent;
  const ev = K.ev;
  const tSeberapa = wt('c3s1', 'Seberapa');
  const tBattery = wt('c3s1', 'Battery');
  const t25 = wt('c3s2', '25 °C');
  const tSetahun = wt('c3s2', 'setahun');
  const t80 = wt('c3s2', '80 %');
  const t40 = wt('c3s3', '40 %');
  const t96 = wt('c3s3', '96 %');
  const t40c = wt('c3s4', '40 °C');
  const t65 = wt('c3s4', '65 %');
  const t85 = wt('c3s4', '85 %');
  const A0 = ch.start;
  const B0 = s0('c3s2') - 0.3;
  const C0 = s0('c3s3') - 0.3;
  const D0 = s0('c3s4') - 0.3;
  const D1 = ch.end + 0.6;

  ev('pop', tSeberapa, { gain: 0.7 });
  ev('keypop', tBattery, { gain: 0.7 });
  ev('whoosh', B0, { gain: 0.6 });
  ev('tick', t25, { gain: 0.6 });
  ev('pop', tSetahun, { gain: 0.6 });
  ev('thud', t80, { gain: 0.7 });
  ev('whoosh', C0, { gain: 0.5 });
  ev('pop', t40, { gain: 0.7 });
  ev('ding', t96, { gain: 0.7 });
  ev('whoosh', D0, { gain: 0.5 });
  ev('error', t40c, { gain: 0.6 });
  ev('thud', t65, { gain: 0.7 });
  ev('ding', t85, { gain: 0.7 });

  /** Big centred percentage inside a bar. */
  const pct = (v, x, y, size, col, k) => {
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    const s = String(Math.round(v));
    const w = measure(s, 800, size, DISPLAY, -size * 0.03);
    num(s, x - w / 2 - size * 0.14, y, size, col, { unit: '%' });
    ctx.restore();
  };

  // ------------------------------------------------------------ A: how big is the difference?
  function shotA(t) {
    ST.begin({ phone: true });
    M.position.set(0, 2.62, 0);
    M.rotation.set(-0.04, lerp(-0.3, 0.12, E.inOutCubic(prog(t, A0, A0 + 2.6))) + 0.03 * Math.sin(t * 0.9), 0);
    ST.screen('chg:full', (g, w, h) => ST.uiCharge(g, w, h, { time: '06:00', pct: 100 }));
    const c = cam(t, [
      [A0, { c: [0, 3.04, 0], yaw: -0.04, pitch: 0.07, dist: 13.8 }],
      [B0, { c: [0, 3.0, 0], yaw: 0.03, pitch: 0.08, dist: 13.3 }],
    ]);
    K.draw3d(ST.root, c);
    kick('SEBERAPA BESAR', 64, 372, acc, rise(t, A0 + 0.3, 0.5), { size: 26 });
    head([['Seberapa besar bedanya?', C.ink]], 540, 474, prog(t, tSeberapa - 0.1, tSeberapa + 0.7), { size: 76, align: 'center' });
    chip('SUMBER: BATTERY UNIVERSITY', 540, 540, acc, prog(t, tBattery - 0.15, tBattery + 0.4), { size: 24, align: 'center' });
  }

  // ------------------------------------------------------------ B-D: capacity left after one year
  const BY = 1290;
  const BH = 540;
  const BW = 250;
  const XL = 270;
  const XR = 810;
  function chart(t) {
    const hot = prog(t, t40c - 0.2, t40c + 0.5);
    const vL = hot > 0 ? G.count(t, t65 - 0.7, 0.9, 80, 65) : G.count(t, t80 - 0.7, 0.9, 100, 80);
    const kR = prog(t, t40 - 0.4, t40 + 0.1);
    const vR = hot > 0 ? G.count(t, t85 - 0.7, 0.9, 96, 85) : G.count(t, t96 - 0.7, 0.9, 100, 96);
    kick('SUMBER: BATTERY UNIVERSITY', 64, 372, acc, rise(t, B0 + 0.2, 0.5), { size: 26 });
    head([['Kapasitas setelah 1 tahun', C.ink]], 64, 474, prog(t, B0 + 0.3, B0 + 1.0), { size: 70 });
    // left: stored full
    const kL = prog(t, t25 - 0.5, t25);
    vbar(XL, BY, BW, BH, vL / 100, C.red, kL, { lost: 1 - vL / 100 });
    pct(vL, XL, 1150, 92, C.ink, kL);
    chip('DISIMPAN PENUH', XL, BY - BH - 62, C.red, kL, { size: 24, align: 'center' });
    if (vL < 99.5) mono(`−${Math.round(100 - vL)} %`, XL, 838, 34, C.ink, { align: 'center', ls: 1 });
    // right: stored at 40 %
    vbar(XR, BY, BW, BH, vR / 100, C.green, kR, { lost: 1 - vR / 100 });
    pct(vR, XR, 1150, 92, C.ink, kR);
    chip('DISIMPAN 40 %', XR, BY - BH - 62, C.green, kR, { size: 24, align: 'center' });
    if (vR < 99.5) mono(`−${Math.round(100 - vR)} %`, XR + BW / 2 + 14, 800, 28, C.green, { ls: 1 });
    // middle: temperature and time
    const deg = lerp(25, 40, E.inOutCubic(hot));
    chip(`SUHU ${Math.round(deg)} °C`, 540, 810, deg > 30 ? C.red : C.cyan, prog(t, t25 - 0.2, t25 + 0.3), { size: 26, align: 'center' });
    const kt = prog(t, tSetahun - 0.2, tSetahun + 0.4);
    timer(540, 990, 86, 1, '1', 'TAHUN', acc, kt);
    pulse(540, 990, t, tSetahun, acc, { r0: 90, r1: 220, lw: 5, life: 0.7 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.3);
    shot(t, B0 - 0.2, D1 + 1, () => chart(t), 0.3, 0.01);
  }

  /** Drawn above the HUD scrim. */
  function over(t) {
    const k1 = prog(t, t96 + 0.5, t96 + 1.0) * (1 - prog(t, t65 - 0.6, t65 - 0.1));
    const k2 = prog(t, t85 + 0.3, t85 + 0.8);
    disp('Selisih 16 %', 540, 1384, 46, C.ink, { align: 'center', weight: 700, alpha: clamp(k1 * 2) });
    disp('Selisih 20 %', 540, 1384, 46, C.ink, { align: 'center', weight: 700, alpha: clamp(k2 * 2) });
  }

  return { draw, over };
}
