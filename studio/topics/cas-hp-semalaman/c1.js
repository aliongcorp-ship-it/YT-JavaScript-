// Chapter 1 — hook: charging overnight is practical, but it shortens the battery's life; the fix is easy.
export function c1(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, strike, callout, disp, sans, panel, meter, stamp, verdict, pulse, sweep, corners, lin, glow, ico, G, TAU } = K;
  const { M, CH, CAB, TB, DIM } = ST;
  const ch = K.CH.c1;
  const acc = ch.accent;
  const ev = K.ev;
  const tPenuh = wt('c1s1', 'penuh');
  const tTidur = wt('c1s1', 'tidur');
  const tPraktis = wt('c1s2', 'praktis');
  const tTernyata = wt('c1s2', 'Ternyata');
  const tUmur = wt('c1s2', 'umur');
  const tBukan = wt('c1s3', 'bukan');
  const tCara = wt('c1s3', 'cara');
  const tMudah = wt('c1s4', 'mudah');
  const A0 = ch.start;
  const B0 = s0('c1s2') - 0.3;
  const C0 = s0('c1s3') - 0.3;
  const D0 = s0('c1s4') - 0.3;
  const D1 = ch.end + 0.6;
  const NIGHT = { color: lin('#1b2350') };

  ev('whoosh', 0.2, { gain: 0.7 });
  ev('chime', tPenuh + 0.3, { gain: 0.6 });
  ev('keypop', tTidur + 0.2, { gain: 0.7 });
  ev('whoosh', B0, { gain: 0.5 });
  ev('pop', tPraktis, { gain: 0.8 });
  ev('error', tTernyata, { gain: 0.6 });
  ev('thud', tUmur, { gain: 0.6 });
  ev('whoosh', C0, { gain: 0.6 });
  ev('error', tBukan + 0.3, { gain: 0.55 });
  ev('ding', tCara, { gain: 0.7 });
  ev('whoosh', D0, { gain: 0.6 });
  ev('chime', tMudah, { gain: 0.7 });

  /** Screen point of a phone-local coordinate (screen texture 360 x 776). */
  const scr = (px, py) => ST.at(M, (px / 360 - 0.5) * DIM.w, (0.5 - py / 776) * DIM.h, DIM.d / 2);

  const STARS = (() => {
    let s = 77;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    return Array.from({ length: 46 }, () => [70 + rnd() * 940, 390 + rnd() * 330, 1.2 + rnd() * 2.2, rnd() * TAU]);
  })();
  /** Moon and stars behind the stage (drawn before the 3D layer). */
  function night(t, a = 1) {
    ctx.save();
    for (const [x, y, r, ph] of STARS) {
      ctx.globalAlpha = a * (0.3 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.6 + ph)));
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = a;
    glow(ctx, 852, 470, 250, '#ffd98a', 0.26);
    ico('moon', 852, 470, 112, '#ffe9a8');
    ctx.restore();
  }

  const TOP = TB.userData.top;
  /** Phone above the bedside table, charger on the table, cable between them. */
  function bedside(t, yaw = 0.16) {
    ST.begin({ phone: true, charger: true, cable: true, table: true });
    M.position.set(-0.5, TOP + 0.34 + DIM.h / 2, 0);
    M.rotation.set(-0.1, yaw, 0);
    CH.position.set(1.12, TOP, 0.18);
    CH.rotation.set(0, -Math.PI / 2 - 0.25, 0);
    const port = ST.at(CH, ...CH.userData.port);
    const bot = ST.at(M, 0, -DIM.h / 2 + 0.02, 0.02);
    CAB.userData.setPath([port, [port[0] - 0.28, TOP + 0.12, 0.42], [0.1, TOP + 0.05, 0.62], [-0.36, TOP + 0.07, 0.5], [bot[0] + 0.02, bot[1] - 0.2, bot[2] + 0.16], bot]);
  }

  // ------------------------------------------------------------ A: charging overnight
  function shotA(t) {
    bedside(t, lerp(-0.3, 0.16, E.inOutCubic(prog(t, 0, 3.4))) + 0.02 * Math.sin(t * 0.9));
    const pct = lerp(22, 100, E.inOutCubic(prog(t, 0.7, tPenuh + 0.5)));
    const hrs = 23 + 7 * E.inOutCubic(prog(t, 0.9, tTidur + 1.5));
    const hh = Math.floor(hrs) % 24;
    const mm = Math.floor((hrs % 1) * 6) * 10;
    const time = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    ST.screen(`chg:${Math.round(pct)}:${time}`, (g, w, h) => ST.uiCharge(g, w, h, { time, pct }));
    night(t);
    const c = cam(t, [
      [A0, { c: [0.1, 2.55, 0], yaw: -0.1, pitch: 0.07, dist: 13.8 }],
      [B0, { c: [0.1, 2.6, 0], yaw: 0.02, pitch: 0.08, dist: 13.2 }],
    ]);
    K.draw3d(ST.root, c, { floor: NIGHT });
    kick('SEBELUM TIDUR', 64, 372, acc, rise(t, 0.5, 0.5), { size: 26 });
    const ring = P(...scr(180, 440));
    const kf = prog(t, tPenuh + 0.2, tPenuh + 0.9);
    if (ring.vis) pulse(ring.x, ring.y, t, tPenuh + 0.2, C.green, { r0: 60, r1: 300, lw: 7, life: 0.8 });
    const ra = P(...scr(262, 366));
    callout('100 %', ra.x, ra.y, ra.x + 200, ra.y - 185, C.green, kf, { sub: 'TERISI PENUH', size: 40 });
    const kj = prog(t, tTidur - 0.1, tTidur + 0.5);
    if (kj > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kj * 2.4);
      const dy = (1 - E.outExpo(kj)) * 30;
      num(7, 712, 800 + dy, 190, acc);
      sans('jam ditinggal tidur', 716, 852 + dy, 30, C.dim, { weight: 600 });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ B: practical, but it shortens the battery's life
  function shotB(t) {
    bedside(t, lerp(0.16, 0.05, E.inOutCubic(prog(t, B0, B0 + 1.4))) + 0.02 * Math.sin(t * 0.9));
    ST.screen('chg:full', (g, w, h) => ST.uiCharge(g, w, h, { time: '06:00', pct: 100 }));
    // it is 06:00 by now: the moon is gone
    const c = cam(t, [
      [B0, { c: [0.1, 2.6, 0], yaw: 0.02, pitch: 0.08, dist: 13.2 }],
      [C0, { c: [0.42, 2.6, 0], yaw: -0.04, pitch: 0.08, dist: 12.8 }],
    ]);
    K.draw3d(ST.root, c, { floor: NIGHT });
    verdict('check', 640, 520, 30, t, tPraktis - 0.1, C.green);
    disp('Praktis', 690, 534, 54, C.ink, { weight: 700, shadow: 'rgba(0,0,0,0.8)', blur: 14, sy: 2 });
    stamp('TERNYATA', 790, 640, 46, C.red, prog(t, tTernyata - 0.05, tTernyata + 0.4));
    const kp = prog(t, tUmur - 0.7, tUmur - 0.2);
    if (kp > 0) {
      const v = G.count(t, tUmur - 0.5, 1.6, 100, 72);
      ctx.save();
      ctx.globalAlpha *= clamp(kp * 2.2);
      panel(566, 760, 450, 196, { glow: C.red, glowA: 0.35 * prog(t, tUmur, tUmur + 0.8) });
      sans('UMUR BATERAI', 596, 812, 24, C.dim, { weight: 700 });
      num(Math.round(v), 596, 904, 86, v < 99 ? C.red : C.ink, { unit: '%' });
      meter(596, 924, 390, 12, v / 100, C.red);
      ctx.restore();
    }
    kick('MEMPERPENDEK UMUR BATERAI', 566, 728, acc, rise(t, tUmur - 0.5, 0.5), { size: 22 });
  }

  // ------------------------------------------------------------ C: not the battery, the way it is charged
  function shotC(t) {
    ST.begin({ phone: true, charger: true, cable: true });
    const u = E.inOutCubic(prog(t, C0, C0 + 1.3));
    M.position.set(-0.52, 2.62, 0);
    M.rotation.set(-0.06, lerp(0.05, 0.34, u), 0);
    CH.position.set(1.02, lerp(1.7, 2.25, u), 0.15);
    CH.rotation.set(0, -Math.PI / 2 - 0.3, 0);
    const port = ST.at(CH, ...CH.userData.port);
    const bot = ST.at(M, 0, -DIM.h / 2 + 0.02, 0.02);
    CAB.userData.setPath([port, [port[0] - 0.3, port[1] - 0.5, 0.4], [0.1, 1.62, 0.6], [-0.4, 1.5, 0.46], [bot[0] + 0.02, bot[1] - 0.22, bot[2] + 0.16], bot]);
    ST.screen('chg:full', (g, w, h) => ST.uiCharge(g, w, h, { time: '06:00', pct: 100 }));
    const c = cam(t, [
      [C0, { c: [0.1, 2.9, 0], yaw: -0.03, pitch: 0.07, dist: 13.9 }],
      [D0, { c: [0.1, 2.86, 0], yaw: 0.05, pitch: 0.08, dist: 13.5 }],
    ]);
    K.draw3d(ST.root, c, { floor: NIGHT });
    kick('MASALAHNYA', 64, 372, acc, rise(t, s0('c1s3') + 0.05, 0.5), { size: 26 });
    strike('Baterainya', 64, 452, 60, prog(t, tBukan - 0.5, tBukan - 0.05), prog(t, tBukan + 0.1, tBukan + 0.5), C.ink, { strikeColor: C.red });
    head([['Cara mengisi daya', acc]], 64, 536, prog(t, tCara - 0.15, tCara + 0.6), { size: 80 });
    const mid = P(...CAB.userData.point(0.5));
    if (mid.vis) callout('Pengisi daya', mid.x, mid.y, mid.x + 190, mid.y + 96, acc, prog(t, tCara + 0.3, tCara + 1.0), { size: 30 });
  }

  // ------------------------------------------------------------ D: the fix is easy
  function shotD(t) {
    ST.begin({ phone: true });
    const u = E.inOutCubic(prog(t, D0, D0 + 1.2));
    M.position.set(0, 2.62, 0);
    M.rotation.set(-0.04, lerp(0.34, 0.1, u) + 0.03 * Math.sin(t * 0.9), 0);
    const lim = Math.round(lerp(100, 80, E.inOutCubic(prog(t, D0 + 0.7, tMudah + 0.3))) / 5) * 5;
    ST.screen(`lim:${lim}`, (g, w, h) => ST.uiLimit(g, w, h, { limit: lim }));
    const c = cam(t, [
      [D0, { c: [0, 2.92, 0], yaw: 0.05, pitch: 0.07, dist: 13.6 }],
      [D1, { c: [0, 2.9, 0], yaw: -0.03, pitch: 0.08, dist: 13.1 }],
    ]);
    K.draw3d(ST.root, c, { floor: NIGHT });
    kick('KABAR BAIKNYA', 64, 372, acc, rise(t, s0('c1s4') + 0.05, 0.5), { size: 26 });
    head([['Sangat mudah', C.ink]], 64, 462, prog(t, tMudah - 0.35, tMudah + 0.35), { size: 80 });
    verdict('check', 650, 436, 34, t, tMudah + 0.1, C.green);
    const ring = P(...scr(180, 318));
    if (ring.vis) pulse(ring.x, ring.y, t, tMudah + 0.3, C.green, { r0: 50, r1: 280, lw: 7, life: 0.8 });
    sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, tMudah + 0.5, tMudah + 1.4), { r: DIM.r, h: DIM.h, alpha: 0.32 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, D1 + 1, () => shotD(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
