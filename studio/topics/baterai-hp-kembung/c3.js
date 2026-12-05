// Chapter 3 — why it swells: electrolyte turns into gas that stays trapped; overcharging, heat and age
// make it worse, and the swelling cannot be undone.
import { bubbles, heat, cracks, glowDot, spark } from './fx2d.js';
import { uiBattery } from './fx2d.js';

export function c3(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, disp, sans, mono, bigNum, tag, plate, card, warn, ban, stamp, leader, step, pulse, ico, badge, arrow, gauge, thermo, P, draw3d, TAU, at } = K;
  const { M, props, DIM } = ST;
  const ch = CH.c3;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c3s2') - 0.3;
  const C0 = s0('c3s3') - 0.3;
  const D0 = s0('c3s4') - 0.3;
  const E0 = s0('c3s5') - 0.3;
  const F0 = s0('c3s6') - 0.3;
  const F1 = ch.end + 0.6;
  const tCairan = wt('c3s1', 'cairan');
  const tTerurai = wt('c3s1', 'terurai');
  const tGas = wt('c3s1', 'gas');
  const tTerjebak = wt('c3s2', 'terjebak');
  const tGembung = wt('c3s2', 'menggembung');
  const tBalon = wt('c3s2', 'balon');
  const tCas = wt('c3s3', 'dicharge');
  const tMurah = wt('c3s3', 'murahan');
  const tVolt = wt('c3s3', '4,2');
  const tSuhu = wt('c3s4', 'suhu');
  const t45 = wt('c3s4', '45');
  const tCepat = wt('c3s4', 'cepat');
  const tTua = wt('c3s5', 'tua');
  const tBentur = wt('c3s5', 'terbentur');
  const tKosong = wt('c3s5', 'kosong');
  const tKembali = wt('c3s6', 'dikembalikan');
  const tPermanen = wt('c3s6', 'permanen');

  K.ev('pop', tCairan, { gain: 0.5 });
  K.ev('tick', tTerurai, { gain: 0.5 });
  K.ev('whoosh', B0, { gain: 0.6 });
  K.ev('pop', tTerjebak, { gain: 0.5 });
  K.ev('whoosh', tGembung - 0.3, { gain: 0.5 });
  K.ev('pop', tBalon, { gain: 0.5 });
  K.ev('whoosh', C0, { gain: 0.6 });
  K.ev('tick', tMurah, { gain: 0.5 });
  K.ev('error', tVolt, { gain: 0.6 });
  K.ev('whoosh', D0, { gain: 0.6 });
  K.ev('error', t45, { gain: 0.6 });
  K.ev('whoosh', E0, { gain: 0.6 });
  K.ev('pop', tTua, { gain: 0.5 });
  K.ev('thud', tBentur, { gain: 0.7 });
  K.ev('pop', tKosong, { gain: 0.5 });
  K.ev('whoosh', F0, { gain: 0.6 });
  K.ev('error', tKembali, { gain: 0.5 });
  K.ev('thud', tPermanen, { gain: 0.7 });

  const CELL = props.cell;
  const GAS = (() => {
    let s = 517;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    return Array.from({ length: 14 }, () => [(rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.9, 0.07, rnd()]);
  })();
  const gasPts = () => GAS.map(([x, y, z, ph]) => { const p = P(...at(CELL, x, y, z)); return [p.x, p.y, 12 + 14 * ph, ph]; });
  const cause = (n, t, t0) => {
    step(n, 110, 470, 44, prog(t, t0 - 0.1, t0 + 0.35), acc);
    const k = prog(t, t0 + 0.05, t0 + 0.5);
    if (k > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      mono(`PENYEBAB ${n}`, 176, 482, 30, C.ink);
      ctx.restore();
    }
  };

  // ------------------------------------------------------------ A: electrolyte breaks down into gas
  function shotA(t) {
    ST.begin({ cell: true });
    ST.cellFlat(CELL, 0, 0, 0.2, 0.25, 0);
    const c = cam(t, [
      [A0, { c: [0, 0.25, 0], yaw: 0.75, pitch: 0.62, dist: 10.5 }],
      [B0, { c: [0, 0.25, 0], yaw: 0.4, pitch: 0.74, dist: 10 }],
    ]);
    draw3d(ST.root, c);
    // the liquid inside: a blue sheet that sinks as it turns into gas
    const kl = prog(t, tCairan - 0.35, tCairan + 0.3);
    const level = lerp(1, 0.5, E.inOutCubic(prog(t, tTerurai - 0.5, tGas + 0.3)));
    if (kl > 0) {
      const y0 = -0.56;
      const y1 = lerp(y0, 0.56, level);
      const pts = [
        [-0.43, y0],
        [0.43, y0],
        [0.43, y1],
        [-0.43, y1],
      ].map(([x, y]) => P(...at(CELL, x, y, 0.06)));
      ctx.save();
      ctx.globalAlpha *= clamp(kl * 2.4) * 0.62;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.fillStyle = '#2f8fe0';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#bfe3ff';
      ctx.stroke();
      ctx.restore();
    }
    const q = P(...at(CELL, 0.2, -0.2, 0.07));
    badge('drop', 170, 480, 78, prog(t, tCairan - 0.1, tCairan + 0.35), acc);
    leader('Elektrolit', q.x, q.y, 760, 500, acc, prog(t, tCairan - 0.05, tCairan + 0.5), { sub: 'CAIRAN DI DALAM SEL' });
    const kg = prog(t, tTerurai - 0.1, tTerurai + 0.6);
    bubbles(ctx, t, gasPts(), kg, { speed: 0.9 });
    const g = P(...at(CELL, -0.15, 0.3, 0.07));
    leader('Gas', g.x, g.y, 300, 1290, C.red, prog(t, tGas - 0.1, tGas + 0.45), { sub: 'HASIL PENGURAIAN' });
  }

  // ------------------------------------------------------------ B: trapped gas — it swells like a balloon
  function shotB(t) {
    ST.begin({ cell: true });
    const k = lerp(0.12, 1, E.inOutCubic(prog(t, tGembung - 1.0, tGembung + 0.5)));
    CELL.scale.set(1, 1, 2.3);
    ST.cellFlat(CELL, 0, 0, 0, k, 0);
    const c = cam(t, [
      [B0, { c: [0, 0.55, 0], yaw: 1.5, pitch: 0.16, dist: 9.5 }],
      [F1, { c: [0, 0.55, 0], yaw: 1.38, pitch: 0.13, dist: 9 }],
    ]);
    draw3d(ST.root, c);
    const top = P(...at(CELL, 0, 0, 0.03 + 0.1 * k));
    // gas pushing outwards
    const kp = prog(t, tTerjebak - 0.1, tTerjebak + 0.4);
    if (kp > 0) {
      for (const dx of [-170, 0, 170]) arrow(top.x + dx, top.y - 30, top.x + dx * 0.75, top.y - 190, C.red, kp, 9, 28);
      tag('GAS TERJEBAK', 540, 420, kp, { align: 'center', size: 30, fill: C.red, color: C.white });
    }
    bubbles(ctx, t, gasPts(), prog(t, B0 + 0.3, B0 + 0.9), { speed: 1.1, rise: 30 });
    const kb = prog(t, tBalon - 0.15, tBalon + 0.35);
    if (kb > 0) {
      // a balloon, for the comparison
      const sc = 0.4 + 0.6 * E.outBack(clamp(kb));
      ctx.save();
      ctx.translate(800, 1180);
      ctx.scale(sc, sc);
      ctx.globalAlpha *= clamp(kb * 2.6);
      ctx.beginPath();
      ctx.moveTo(0, 96);
      ctx.bezierCurveTo(-120, 30, -104, -150, 0, -150);
      ctx.bezierCurveTo(104, -150, 120, 30, 0, 96);
      ctx.fillStyle = C.red;
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = C.ink;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-14, 118);
      ctx.lineTo(14, 118);
      ctx.lineTo(0, 96);
      ctx.closePath();
      ctx.fillStyle = C.ink;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 118);
      ctx.bezierCurveTo(30, 150, -30, 170, 0, 210);
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
      plate('SEPERTI BALON', 330, 1300, kb, { align: 'center', size: 40 });
    }
  }

  // ------------------------------------------------------------ C: cause 1 — charging too long, cheap charger
  function shotC(t) {
    ST.begin({ phone: true, charger: true, cable: true });
    ST.lie(M, -0.75, 0, 0, 0, 0);
    const CHG = props.charger;
    const CAB = props.cable;
    CHG.position.set(1.35, 0, -0.5);
    CAB.userData.setPath([
      [1.35, 0.39, -0.14],
      [1.35, 0.14, 0.9],
      [0.7, 0.05, 2.05],
      [-0.4, 0.05, 2.2],
      [-0.75, 0.09, 1.5],
    ]);
    const lvl = lerp(18, 100, E.inOutCubic(prog(t, tCas - 0.4, tVolt - 0.5)));
    const over = prog(t, tVolt - 0.5, tVolt + 0.1);
    ST.screen(M, `ch:${Math.round(lvl)}:${Math.round(over * 8)}`, (g, w, h) => uiBattery(g, w, h, lvl, over > 0.5 ? '#ff453a' : '#30d158', over > 0.5 ? 'Tegangan berlebih' : 'Mengisi daya', { bolt: true }));
    const c = cam(t, [
      [C0, { c: [0.25, 0.3, 0.45], yaw: 0.7, pitch: 0.62, dist: 15.5 }],
      [D0, { c: [0.25, 0.3, 0.45], yaw: 0.4, pitch: 0.66, dist: 15 }],
    ]);
    draw3d(ST.root, c);
    cause(1, t, C0 + 0.35);
    const q = P(1.35, 0.85, -0.5);
    warn('bang', q.x + 10, q.y - 110, 120, prog(t, tMurah - 0.1, tMurah + 0.35));
    tag('CHARGER MURAHAN', q.x, q.y - 215, prog(t, tMurah, tMurah + 0.45), { align: 'center', size: 24 });
    // cell voltage
    const kv = prog(t, tVolt - 1.3, tVolt - 0.6);
    const v = lerp(3.7, 4.36, E.inOutCubic(prog(t, tVolt - 1.2, tVolt + 0.5)));
    gauge(800, 1130, 150, (v - 3.0) / 1.5, v > 4.2 ? C.red : acc, kv, { label: v.toFixed(2).replace('.', ','), sub: 'VOLT', danger: 0.8 });
    plate('BATAS AMAN 4,2 V', 800, 1325, prog(t, tVolt - 0.05, tVolt + 0.4), { align: 'center', size: 30, fill: C.red, color: C.white });
  }

  // ------------------------------------------------------------ D: cause 2 — heat above 45 degrees
  function shotD(t) {
    ST.begin({ phone: true, pillow: true });
    ST.lie(M, 0, 0, 0.1, 0.3, 0);
    ST.screen(M, 'off', null);
    const PIL = props.pillow;
    PIL.position.set(0.05, 0.08, 0.05);
    PIL.rotation.y = 0.12;
    const hot = E.inOutCubic(prog(t, tSuhu - 0.6, t45 + 0.5));
    const c = cam(t, [
      [D0, { c: [0, 0.75, 0], yaw: 0.8, pitch: 0.36, dist: 14.5 }],
      [E0, { c: [0, 0.75, 0], yaw: 0.5, pitch: 0.4, dist: 14 }],
    ]);
    draw3d(ST.root, c);
    cause(2, t, D0 + 0.35);
    const top = P(0.05, 0.75, 0.05);
    heat(ctx, t, top.x, top.y, 380, 230, prog(t, tSuhu - 0.4, tSuhu + 0.2), '#ff5a1f', 6);
    glowDot(ctx, top.x, top.y + 60, 330, '255,90,30', 0.22 * hot);
    const deg = lerp(31, 52, hot);
    thermo(130, 1330, 560, (deg - 20) / 40, deg > 45 ? C.red : acc, prog(t, D0 + 0.5, D0 + 1.0));
    bigNum(deg.toFixed(0), 232, 1300, 140, deg > 45 ? C.red : C.ink, { unit: '°C', unitK: 0.5 });
    plate('DI ATAS 45°C', 780, 1330, prog(t, t45 - 0.05, t45 + 0.4), { align: 'center', size: 42, fill: C.red, color: C.white });
    const kc = prog(t, tCepat - 0.2, tCepat + 0.3);
    if (kc > 0) {
      const q = P(-0.9, 0.2, 0.9);
      bubbles(ctx, t, Array.from({ length: 9 }, (_, i) => [q.x - 120 + i * 30, q.y - (i % 3) * 34, 12 + (i % 4) * 4, i * 0.13]), kc, { speed: 2.2, rise: 120 });
      tag('GAS MAKIN CEPAT', 760, 520, kc, { align: 'center', size: 28, fill: C.red, color: C.white });
    }
  }

  // ------------------------------------------------------------ E: cause 3 — old, dropped, stored empty
  function shotE(t) {
    ST.begin({ phone: true });
    ST.lie(M, 0, 0, 0, 0.35, 0);
    const sh = K.impact(t, tBentur, 16);
    M.position.set(-0.65 + sh[0] * 0.004, DIM.h / 2 + 0.03, sh[1] * 0.004);
    M.rotation.set(-0.07, 0.3, sh[0] * 0.004);
    const mode = t < tBentur - 0.1 ? 0 : t < tKosong - 0.3 ? 1 : 2;
    ST.screen(M, `e:${mode}`, (g, w, h) => {
      if (mode === 2) uiBattery(g, w, h, 0, '#ff453a', 'Baterai kosong');
      else uiBattery(g, w, h, mode === 0 ? 64 : 41, '#30d158', mode === 0 ? 'Baterai sehat' : 'Baterai cepat habis');
    });
    const c = cam(t, [
      [E0, { c: [0, 1.5, 0], yaw: 0.14, pitch: 0.1, dist: 14.5 }],
      [F0, { c: [0, 1.5, 0], yaw: 0.0, pitch: 0.12, dist: 14 }],
    ]);
    draw3d(ST.root, c);
    cause(3, t, E0 + 0.35);
    const rows = [
      ['clock', 'Tua', tTua, acc],
      ['bang', 'Terbentur', tBentur, C.red],
      ['battery', 'Kosong', tKosong - 0.3, C.orange],
    ];
    rows.forEach(([ic, label, t0, col], i) => {
      const k = prog(t, t0 - 0.05, t0 + 0.4);
      const y = 640 + i * 220;
      badge(ic, 730, y, 72, k, col, { k: i === 2 ? 0.04 : 1 });
      const kt = clamp(k * 2.2);
      if (kt > 0) {
        ctx.save();
        ctx.globalAlpha *= kt;
        disp(label, 826, y + 17, 46, C.ink, { weight: 800 });
        ctx.restore();
      }
    });
    const q = P(...at(M, 0.42, 0.9, DIM.d / 2));
    cracks(ctx, q.x, q.y, 150, prog(t, tBentur, tBentur + 0.3), '#ffffff');
    spark(ctx, q.x, q.y, 170, prog(t, tBentur, tBentur + 0.45), C.haz, 12, 9);
  }

  // ------------------------------------------------------------ F: it cannot be undone
  function shotF(t) {
    ST.begin({ cell: true });
    const k = lerp(0.75, 1, E.inOutCubic(prog(t, F0, F0 + 1.2)));
    CELL.scale.set(1, 1, 2.3);
    ST.cellFlat(CELL, 0, 0, 0.1, k, 0);
    const push = E.inOutCubic(prog(t, tKembali - 0.9, tKembali + 0.2));
    const c = cam(t, [
      [F0, { c: [0, 0.5, 0], yaw: 1.25, pitch: 0.3, dist: 10 }],
      [F1, { c: [0, 0.5, 0], yaw: 0.95, pitch: 0.34, dist: 10.5 }],
    ]);
    draw3d(ST.root, c);
    const top = P(...at(CELL, 0, 0, 0.03 + 0.1 * k));
    // hands that try to press the gas back in — and fail
    const kp = prog(t, tKembali - 0.9, tKembali - 0.3);
    if (kp > 0) {
      for (const dx of [-200, 0, 200]) arrow(top.x + dx, top.y - 260, top.x + dx * 0.8, top.y - 60, C.ink, kp * (1 - prog(t, tKembali + 0.5, tKembali + 0.9)), 10, 30);
      const kx = prog(t, tKembali + 0.1, tKembali + 0.5);
      if (kx > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kx * 2.4);
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 26;
        ctx.lineCap = 'round';
        const r = 150 * E.outBack(clamp(kx));
        ctx.beginPath();
        ctx.moveTo(top.x - r, top.y - 130 - r);
        ctx.lineTo(top.x + r, top.y - 130 + r);
        ctx.moveTo(top.x + r, top.y - 130 - r);
        ctx.lineTo(top.x - r, top.y - 130 + r);
        ctx.stroke();
        ctx.restore();
      }
      tag('TIDAK BISA DIKEMBALIKAN', 540, 440, prog(t, tKembali - 0.1, tKembali + 0.4), { align: 'center', size: 28, fill: C.red, color: C.white });
    }
    stamp('PERMANEN', 700, 1270, 96, C.red, prog(t, tPermanen - 0.1, tPermanen + 0.35), { rot: -0.07 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, E0 + 0.2, () => shotD(t), 0.35, 0.35);
    shot(t, E0 - 0.2, F0 + 0.2, () => shotE(t), 0.35, 0.35);
    shot(t, F0 - 0.2, F1 + 1, () => shotF(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
