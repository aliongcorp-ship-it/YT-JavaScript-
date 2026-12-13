// Chapter 1 — hook: a swollen phone hides flammable gas; the needle "fix" is the most dangerous advice.
import { bubbles, fire, glowDot, spark } from './fx2d.js';

export function c1(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, head, disp, sans, mono, tag, plate, card, warn, ban, ok, stamp, leader, pulse, ico, badge, arrow, P, draw3d, TAU, at } = K;
  const { M, props, DIM } = ST;
  const ch = CH.c1;
  const acc = ch.accent;
  const A0 = 0;
  const B0 = s0('c1s2') - 0.3;
  const C0 = s0('c1s3') - 0.3;
  const D0 = s0('c1s4') - 0.3;
  const D1 = ch.end + 0.6;
  const tKembung = wt('c1s1', 'kembung');
  const tGas = wt('c1s1', 'gas');
  const tBakar = wt('c1s1', 'terbakar');
  const tJustru = wt('c1s2', 'justru');
  const tTusuk = wt('c1s2', 'tusuk');
  const tJarum = wt('c1s2', 'jarum');
  const tUdara = wt('c1s3', 'udara');
  const tReaksi = wt('c1s3', 'bereaksi');
  const tApi = wt('c1s3', 'api');
  const tTenang = wt('c1s4', 'Tenang');
  const tSekarang = wt('c1s4', 'sekarang');
  const NS = 1.6; // needle scale

  K.ev('pop', tKembung, { gain: 0.6 });
  K.ev('error', tBakar, { gain: 0.5 });
  K.ev('whoosh', B0, { gain: 0.6 });
  K.ev('error', tJustru + 0.1, { gain: 0.6 });
  K.ev('tick', tJarum, { gain: 0.6 });
  K.ev('whoosh', C0, { gain: 0.6 });
  K.ev('thud', tUdara, { gain: 0.7 });
  K.ev('error', tReaksi, { gain: 0.5 });
  K.ev('whoosh', tApi - 0.2, { gain: 0.5 });
  K.ev('whoosh', D0, { gain: 0.6 });
  K.ev('chime', tTenang + 0.1, { gain: 0.5 });
  K.ev('ding', tSekarang, { gain: 0.6 });

  // gas pockets inside the cell (phone frame), seen through the ghosted display
  const GAS = (() => {
    let s = 311;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    return Array.from({ length: 16 }, () => [(rnd() - 0.5) * 0.72, (rnd() - 0.5) * 1.0, 0.11, rnd()]);
  })();

  // ------------------------------------------------------------ A: the swollen phone, the gas inside
  function shotA(t) {
    ST.begin({ phone: true });
    ST.lie(M, 0, 0, 0.3, 1, 0);
    ST.screen(M, 'off', null);
    M.userData.xray(E.inOutCubic(prog(t, tGas - 1.1, tGas - 0.25)));
    const c = cam(t, [
      [A0, { c: [0, 0.5, 0], yaw: 1.2, pitch: 0.3, dist: 13.5 }],
      [tGas - 1.1, { c: [0, 0.5, 0], yaw: 0.9, pitch: 0.38, dist: 13 }],
      [B0, { c: [0, 0.5, 0], yaw: 0.55, pitch: 0.6, dist: 13.5 }],
    ]);
    draw3d(ST.root, c);
    const q = P(...at(M, 0.57, 0.5, DIM.d / 2 + 0.1));
    warn('bang', 176, 470, 150, rise(t, 0.3, 0.5));
    pulse(q.x, q.y, t, tKembung, acc, { r0: 30, r1: 210, life: 0.7 });
    leader('Layar terangkat', q.x, q.y, 790, 520, acc, prog(t, tKembung - 0.05, tKembung + 0.5), { sub: 'BATERAI KEMBUNG' });
    const kg = prog(t, tGas - 0.25, tGas + 0.35);
    if (kg > 0) {
      bubbles(ctx, t, GAS.map(([x, y, z, ph]) => { const p = P(...at(M, x, y, z)); return [p.x, p.y, 15 + 16 * ph, ph]; }), kg, { speed: 0.7 });
      const g = P(...at(M, -0.2, -0.45, 0.1));
      leader('Gas di dalam sel', g.x, g.y, 300, 1290, C.red, prog(t, tGas - 0.05, tGas + 0.5), { sub: 'BISA TERBAKAR' });
    }
    warn('flame', 880, 1230, 150, prog(t, tBakar - 0.05, tBakar + 0.4));
  }

  // ------------------------------------------------------------ B: the myth — "prick it with a needle"
  function shotB(t) {
    ST.begin({ phone: true, needle: true });
    ST.lie(M, 0, 0, 0.2, 1, 0);
    ST.screen(M, 'off', null);
    const N = props.needle;
    const drop = E.outCubic(prog(t, tTusuk - 0.75, tTusuk + 0.1));
    const tipY = lerp(4.8, 0.85, drop) + 0.05 * Math.sin(t * 6) * drop;
    N.rotation.set(Math.PI / 2, 0, 0);
    N.scale.setScalar(NS);
    N.position.set(0.15, tipY + 1.16 * NS, 0.2);
    const c = cam(t, [
      [B0, { c: [0, 0.95, 0], yaw: 0.95, pitch: 0.2, dist: 13.5 }],
      [C0, { c: [0, 0.95, 0], yaw: 0.62, pitch: 0.24, dist: 13 }],
    ]);
    draw3d(ST.root, c);
    const k1 = prog(t, tTusuk - 0.5, tTusuk + 0.1);
    card(64, 396, 650, 200, k1, { rot: -0.02 });
    if (k1 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k1 * 2.4);
      mono('SARAN YANG SERING TERDENGAR', 98, 446, 21, C.dim);
      disp('Tusuk pakai jarum', 96, 514, 56, C.ink);
      sans('supaya gasnya keluar', 98, 562, 30, C.dim, { weight: 600 });
      ctx.restore();
    }
    const tip = P(0.15, tipY, 0.2);
    ban(tip.x, tip.y - 70, 130, prog(t, tJarum - 0.1, tJarum + 0.35));
    stamp('PALING BERBAHAYA', 700, 1305, 54, C.red, prog(t, tJustru + 0.1, tJustru + 0.55), { rot: -0.08 });
  }

  // ------------------------------------------------------------ C: punctured, air meets lithium — fire
  function shotC(t) {
    ST.begin({ cell: true, needle: true });
    const CELL = props.cell;
    const N = props.needle;
    ST.cellFlat(CELL, 0, 0, 0.25, 0.85, 0);
    const pierce = E.inCubic(prog(t, tUdara - 0.75, tUdara));
    const leave = E.outCubic(prog(t, tApi - 0.3, tApi + 0.3));
    const tipY = lerp(4.6, 0.08, pierce) + leave * 2.4;
    N.rotation.set(Math.PI / 2, 0, 0);
    N.scale.setScalar(NS);
    N.position.set(0.1, tipY + 1.16 * NS, -0.05);
    const sh = K.impact(t, tUdara, 12);
    const c = cam(t, [
      [C0, { c: [0, 0.4, 0], yaw: 0.8, pitch: 0.42, dist: 10.5 }],
      [tApi, { c: [0, 0.4, 0], yaw: 0.45, pitch: 0.36, dist: 10 }],
      [D0, { c: [0, 0.4, 0], yaw: 0.3, pitch: 0.34, dist: 10.5 }],
    ]);
    draw3d(ST.root, { ...c, pos: [c.pos[0] + sh[0] * 0.012, c.pos[1] + sh[1] * 0.012, c.pos[2]] });
    const p0 = P(0.1, 0.2, -0.05);
    // air rushing in along the needle
    const ka = prog(t, tUdara - 0.1, tUdara + 0.35) * (1 - prog(t, tReaksi + 0.5, tReaksi + 0.9));
    if (ka > 0) {
      for (const dx of [-120, 0, 120]) arrow(p0.x + dx * 1.25, p0.y - 330, p0.x + dx * 0.3, p0.y - 120, C.blue, ka, 8, 26);
      tag('UDARA MASUK', p0.x, p0.y - 380, ka, { align: 'center', fill: C.blue, color: C.white });
    }
    const kr = prog(t, tReaksi - 0.05, tReaksi + 0.45);
    if (kr > 0) {
      glowDot(ctx, p0.x, p0.y, 150 * kr, '255,120,30', 0.55 * kr * (1 - prog(t, tApi, tApi + 0.6)));
      spark(ctx, p0.x, p0.y, 150, prog(t, tReaksi, tReaksi + 0.5), C.haz, 12, 8);
      tag('REAKSI DENGAN LITHIUM', 540, 470, kr * (1 - prog(t, tApi - 0.2, tApi + 0.1)), { align: 'center', size: 28, fill: C.red, color: C.white });
    }
    const burn = prog(t, tApi - 0.15, tApi + 0.45);
    fire(ctx, t, p0.x, p0.y + 18, 300, 1.7, burn, 5, 5);
    stamp('BISA API', 770, 520, 76, C.red, prog(t, tApi + 0.05, tApi + 0.5), { rot: 0.08 });
  }

  // ------------------------------------------------------------ D: calm — safer steps exist
  function shotD(t) {
    ST.begin({ phone: true });
    ST.lie(M, 0, 0, 0.3, 1, 0);
    ST.screen(M, 'off', null);
    const c = cam(t, [
      [D0, { c: [-1.0, 0.75, 0.7], yaw: 0.6, pitch: 0.5, dist: 15 }],
      [D1, { c: [-1.0, 0.75, 0.7], yaw: 0.3, pitch: 0.62, dist: 15.5 }],
    ]);
    draw3d(ST.root, c);
    const k1 = prog(t, tTenang - 0.15, tTenang + 0.4);
    card(64, 392, 660, 236, k1);
    if (k1 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k1 * 2.4);
      mono('TENANG', 98, 446, 24, C.green);
      disp('Ada langkah', 96, 514, 58, C.ink);
      disp('yang lebih aman', 96, 584, 58, C.green);
      ctx.restore();
    }
    ['Berhenti memakai', 'Jangan ditusuk', 'Hubungi ahlinya'].forEach((s, i) => {
      const k = prog(t, tTenang + 0.9 + i * 0.45, tTenang + 1.3 + i * 0.45);
      const y = 716 + i * 76;
      ok(104, y, 27, k);
      const kt = clamp(k * 2.2);
      if (kt > 0) {
        ctx.save();
        ctx.globalAlpha *= kt;
        disp(s, 150, y + 15, 42, C.ink, { weight: 700 });
        ctx.restore();
      }
    });
    plate('LAKUKAN SEKARANG', 540, 1340, prog(t, tSekarang - 0.1, tSekarang + 0.4), { align: 'center', fill: C.green, color: C.white, size: 44 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, D1 + 1, () => shotD(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
