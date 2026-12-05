// Chapter 5 — IP67 and IP68: what the rating means, why it fades, and that water damage is not covered.
export function c5(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, head, kick, disp, chip, panel, stamp, badge, callout, timer, meter, ico, pop, P, draw3d, TAU, G } = K;
  const { M, GLASS3, DIM } = ST;
  const ch = CH.c5;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c5s2') - 0.3;
  const C0 = s0('c5s3') - 0.3;
  const D0 = s0('c5s4') - 0.3;
  const E0 = s0('c5s5') - 0.3;
  const E1 = ch.end + 0.6;
  const tTahan = wt('c5s1', 'tahan');
  const tBatas = wt('c5s1', 'batasnya');
  const tUji = wt('c5s2', 'diuji');
  const tIP67 = wt('c5s2', 'IP67');
  const t1m = wt('c5s2', '1 meter');
  const t30 = wt('c5s2', '30 menit');
  const tIP68 = wt('c5s3', 'IP68');
  const tSamsung = wt('c5s3', 'Samsung');
  const t15 = wt('c5s3', '1,5 meter');
  const tApple = wt('c5s3', 'Apple');
  const t6 = wt('c5s3', '6 meter');
  const tPermanen = wt('c5s4', 'permanen');
  const tLem = wt('c5s4', 'Lem');
  const tMenipis = wt('c5s4', 'menipis');
  const tJatuh = wt('c5s4', 'jatuh');
  const tCelah = wt('c5s4', 'celah');
  const tGaransi = wt('c5s5', 'garansi');
  const tTermasuk = wt('c5s5', 'bahkan');
  const TXT = { weight: 800, shadow: 'rgba(0,0,0,0.8)', blur: 14, sy: 2 };
  const SURF = 2.15; // water surface in the tank (world y)
  const M1 = 1.2; // world units that stand for one metre

  K.ev('pop', tTahan, { gain: 0.6 });
  K.ev('whoosh', B0, { gain: 0.5 });
  K.ev('ding', tIP67, { gain: 0.5 });
  K.ev('tick', t30, { gain: 0.6 });
  K.ev('whoosh', C0, { gain: 0.5 });
  K.ev('pop', t15, { gain: 0.6 });
  K.ev('pop', t6, { gain: 0.6 });
  K.ev('whoosh', D0, { gain: 0.5 });
  K.ev('error', tJatuh, { gain: 0.5 });
  K.ev('whoosh', E0, { gain: 0.5 });
  K.ev('thud', tGaransi + 0.2, { gain: 0.6 });

  const mp = (x, y, z) => P(...ST.at(M, x, y, z));
  const tank = (t, depth) => {
    ST.begin({ phone: true, glass3: true });
    ST.screen('home', ST.uiHome);
    GLASS3.position.set(-0.4, 0, 0);
    const g = GLASS3.userData;
    g.setLevel(SURF);
    g.update(t, 0.35);
    M.position.set(-0.4, SURF - depth * M1, 0);
    M.rotation.set(-0.06, 0.3 + 0.05 * Math.sin(t * 0.7), 0.04 * Math.sin(t * 0.9));
    M.scale.setScalar(0.55);
    const c = cam(t, [
      [B0, { c: [0, 1.7, 0], yaw: 0.08, pitch: 0.1, dist: 14.8 }],
      [C0, { c: [0, 1.7, 0], yaw: 0.0, pitch: 0.1, dist: 14.4 }],
      [D0, { c: [0, 1.7, 0], yaw: -0.05, pitch: 0.1, dist: 14.2 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    const y = (w) => P(0, w, 0).y;
    return { y };
  };

  // ------------------------------------------------------------ A: water resistant — within limits
  function shotA(t) {
    ST.begin({ phone: true });
    ST.screen('home', ST.uiHome);
    M.position.set(-0.4, 1.62, 0);
    M.rotation.set(-0.05, 0.32 + 0.04 * Math.sin(t * 0.8), 0);
    M.scale.setScalar(0.82);
    const c = cam(t, [
      [A0, { c: [0.1, 1.88, 0], yaw: 0.08, pitch: 0.1, dist: 13.7 }],
      [B0, { c: [0.1, 1.88, 0], yaw: -0.02, pitch: 0.1, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, prog(t, A0 + 0.4, A0 + 1.8), 0.3 * prog(t, tTahan, tTahan + 2.6));
    kick('TAHAN AIR?', 64, 372, acc, rise(t, A0 + 0.4, 0.5), { size: 26 });
    head([['Tahan air?', C.ink]], 64, 462, prog(t, tTahan - 0.5, tTahan + 0.1), { size: 84 });
    head([['Ada batasnya', acc]], 64, 550, prog(t, tBatas - 0.4, tBatas + 0.2), { size: 84 });
    const kb = pop(t, tTahan - 0.1, 0.5);
    badge('shield', 812, 850, 120, kb, acc, { lw: 4 });
    disp('IP68', 812, 1070, 84, acc, { ...TXT, align: 'center', alpha: clamp(prog(t, tTahan, tTahan + 0.4) * 2) });
  }

  // ------------------------------------------------------------ B: IP67 — 1 metre for 30 minutes
  function shotB(t) {
    const { y } = tank(t, 1);
    kick('UJI LABORATORIUM', 64, 372, acc, rise(t, B0 + 0.3, 0.5), { size: 26 });
    chip('AIR BERSIH · TENANG', 434, 692, C.cyan, rise(t, tUji - 0.1, 0.5), { align: 'center', size: 22 });
    disp('IP67', 64, 486, 112, acc, TXT);
    head([['tahan 1 meter, 30 menit', C.ink]], 64, 566, prog(t, t1m - 0.4, t1m + 0.2), { size: 60 });
    // depth ruler
    const kr = prog(t, t1m - 0.5, t1m + 0.2);
    if (kr > 0) {
      const x = 812;
      const y0 = y(SURF);
      const y1 = y(SURF - M1);
      ctx.save();
      ctx.globalAlpha *= clamp(kr * 2.2);
      ctx.strokeStyle = C.cyan;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, lerp(y0, y1, E.outCubic(kr)));
      ctx.stroke();
      for (const [yy, lab] of [
        [y0, '0 m'],
        [y1, '1 m'],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x - 16, yy);
        ctx.lineTo(x + 16, yy);
        ctx.stroke();
        K.mono(lab, x + 30, yy + 1, 28, C.ink, { baseline: 'middle' });
      }
      ctx.restore();
      K.dim(x - 60, y0, x - 60, y1, '1 METER', acc, prog(t, t1m, t1m + 0.6), { dx: -6, size: 24 });
    }
    timer(926, 1190, 96, 1 - 0.75 * E.inOutCubic(prog(t, t30 - 0.3, t30 + 1.2)), '30', 'MENIT', acc, prog(t, t30 - 0.4, t30 + 0.2));
  }

  // ------------------------------------------------------------ C: IP68 — deeper: 1.5 m and 6 m
  function shotC(t) {
    const d = lerp(1, 1.5, E.inOutCubic(prog(t, tSamsung - 0.2, t15 + 0.2))) + 4.5 * E.inOutCubic(prog(t, tApple - 0.1, t6 + 0.3));
    const { y } = tank(t, Math.min(d, 1.62));
    kick('LEBIH DALAM', 64, 372, acc, rise(t, C0 + 0.3, 0.5), { size: 26 });
    disp('IP68', 64, 486, 112, acc, TXT);
    head([['lebih dalam lagi', C.ink]], 64, 566, prog(t, tIP68 - 0.2, tIP68 + 0.4), { size: 60 });
    // depth gauge (linear, 6 m at the bottom)
    const k = prog(t, C0 + 0.4, C0 + 0.9);
    if (k > 0) {
      const x = 800;
      const y0 = 668;
      const y6 = 1284;
      const yy = (m) => lerp(y0, y6, m / 6);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.2);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y6);
      ctx.stroke();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x, yy(1));
      ctx.lineTo(x, yy(Math.min(6, d)));
      ctx.stroke();
      for (const m of [0, 1, 1.5, 6]) {
        ctx.strokeStyle = m === 1 ? 'rgba(255,255,255,0.4)' : C.ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - 14, yy(m));
        ctx.lineTo(x + 14, yy(m));
        ctx.stroke();
      }
      K.mono('0', x + 30, y0, 24, C.dim, { baseline: 'middle' });
      K.mono('1 m', x + 30, yy(1), 24, C.dim, { baseline: 'middle' });
      ctx.restore();
      const k1 = prog(t, tSamsung - 0.2, tSamsung + 0.3);
      if (k1 > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k1 * 2.2);
        K.mono('1,5 m', x + 30, yy(1.5), 28, C.blue, { baseline: 'middle' });
        K.sans('Samsung', x + 150, yy(1.5) + 1, 24, C.blue, { weight: 700, baseline: 'middle' });
        ctx.restore();
      }
      const k2 = prog(t, tApple - 0.1, tApple + 0.4);
      if (k2 > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k2 * 2.2);
        K.mono('6 m', x + 30, y6 - 26, 30, acc, { baseline: 'middle' });
        K.sans('Apple', x + 116, y6 - 25, 26, acc, { weight: 700, baseline: 'middle' });
        ctx.restore();
      }
      // the phone marker
      const my = yy(Math.min(6, d));
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = acc;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(x, my, 13, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ D: the seal wears out, a fall opens a gap
  function shotD(t) {
    ST.begin({ phone: true });
    ST.screen('off', ST.uiOff);
    M.position.set(-0.45, 1.62, 0);
    M.rotation.set(-0.05, 0.62, 0);
    M.scale.setScalar(0.82);
    const ex = E.inOutCubic(prog(t, D0 + 0.2, D0 + 1.5));
    M.userData.explode(0.42 * ex);
    const c = cam(t, [
      [D0, { c: [0.1, 1.88, 0], yaw: -0.02, pitch: 0.12, dist: 13.7 }],
      [E0, { c: [0.1, 1.88, 0], yaw: -0.1, pitch: 0.14, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    // the adhesive gasket between the frame and the glass
    const gz = M.userData.P.gasket.position.z;
    const kl = prog(t, tLem - 0.2, tLem + 0.5);
    if (kl > 0) {
      const w = DIM.w / 2 - 0.03;
      const h = DIM.h / 2 - 0.03;
      const q = [mp(-w, h, gz), mp(w, h, gz), mp(w, -h, gz), mp(-w, -h, gz)];
      const pulse = 0.7 + 0.3 * Math.sin(t * 5);
      ctx.save();
      ctx.globalAlpha *= kl * pulse;
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 7;
      ctx.lineJoin = 'round';
      ctx.shadowColor = C.orange;
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.moveTo(q[0].x, q[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(q[i].x, q[i].y);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      callout('Lem & karet pelapis', q[1].x, q[1].y + 30, 600, 700, C.orange, prog(t, tLem + 0.1, tLem + 0.8), { sub: 'DI TEPI BINGKAI', size: 32 });
    }
    // the seal gets thinner with age
    const kp = prog(t, tMenipis - 0.6, tMenipis + 0.1);
    if (kp > 0) {
      const f = lerp(1, 0.34, E.inOutCubic(prog(t, tMenipis - 0.2, tMenipis + 1.6)));
      ctx.save();
      ctx.globalAlpha *= clamp(kp * 2.2);
      const col = G.mixHex(C.red, acc, clamp((f - 0.4) / 0.3));
      panel(600, 800, 420, 216, { glow: col, glowA: 0.25 });
      K.sans('KETAHANAN AIR', 630, 850, 24, C.dim, { weight: 700 });
      K.disp(f > 0.7 ? 'Baru' : f > 0.45 ? 'Mulai menipis' : 'Menipis', 630, 918, 46, f < 0.45 ? C.red : C.ink, { weight: 800 });
      meter(630, 950, 360, 18, f, col);
      ctx.restore();
    }
    // a fall or a repair opens a gap
    const kg = prog(t, tJatuh - 0.1, tJatuh + 0.5);
    if (kg > 0) {
      const a = mp(-DIM.w / 2, 0.35, DIM.d / 2);
      const b = mp(-DIM.w / 2, -0.5, DIM.d / 2);
      ctx.save();
      ctx.globalAlpha *= clamp(kg * 2.4);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = C.red;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const f = i / n;
        const x = lerp(a.x, b.x, f) + (i % 2 ? 16 : -6) * (i === 0 || i === n ? 0 : 1);
        const y = lerp(a.y, b.y, f);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
      const m = mp(-DIM.w / 2, -0.08, DIM.d / 2);
      callout('Celah terbuka', m.x, m.y, 600, 1130, C.red, prog(t, tCelah - 0.3, tCelah + 0.3), { sub: 'AIR BISA MASUK', size: 34 });
    }
    kick('TIDAK PERMANEN', 64, 372, C.red, rise(t, D0 + 0.3, 0.5), { size: 26 });
    const a1 = 1 - prog(t, tJatuh - 0.4, tJatuh - 0.05);
    if (a1 > 0) {
      ctx.save();
      ctx.globalAlpha *= a1;
      head([['Tidak permanen', C.red]], 64, 462, prog(t, tPermanen - 0.5, tPermanen + 0.1), { size: 76 });
      head([['pelapis menipis', acc]], 64, 540, prog(t, tMenipis - 0.4, tMenipis + 0.2), { size: 76 });
      ctx.restore();
    }
    head([['Jatuh atau dibongkar', C.ink], ['membuka celah', C.red]], 64, 462, prog(t, tJatuh - 0.05, tJatuh + 0.55), { size: 76 });
  }

  // ------------------------------------------------------------ E: water damage is not covered by warranty
  function shotE(t) {
    ST.begin({ phone: true });
    ST.screen('off', ST.uiOff);
    M.position.set(-1.0, 1.5, 0);
    M.rotation.set(-0.05, 0.34, 0.03);
    M.scale.setScalar(0.74);
    const c = cam(t, [
      [E0, { c: [0.1, 1.7, 0], yaw: 0.06, pitch: 0.1, dist: 13.7 }],
      [E1, { c: [0.1, 1.7, 0], yaw: -0.04, pitch: 0.1, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1, 0.1);
    const k = prog(t, E0 + 0.35, E0 + 1.0);
    if (k > 0) {
      const e = E.outExpo(k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.2);
      ctx.translate(0, (1 - e) * 34);
      panel(380, 660, 640, 520, { glow: C.red, glowA: 0.25 });
      K.mono('KARTU GARANSI', 424, 722, 24, C.dim);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(424, 746);
      ctx.lineTo(976, 746);
      ctx.stroke();
      badge('shield', 478, 836, 52, 1, acc);
      K.disp('Garansi', 556, 856, 62, C.ink, { weight: 800 });
      K.sans('Kerusakan akibat air', 424, 950, 36, C.ink, { weight: 700 });
      K.mono('TERMASUK HP DENGAN IP68', 424, 1148, 22, acc);
      ctx.restore();
      stamp('TIDAK DITANGGUNG', 706, 1018, 50, C.red, prog(t, tGaransi - 0.1, tGaransi + 0.4));
    }
    kick('PALING PENTING', 64, 372, C.red, rise(t, E0 + 0.3, 0.5), { size: 26 });
    head([['Kerusakan akibat air', C.ink]], 64, 462, prog(t, wt('c5s5', 'kerusakan') - 0.4, wt('c5s5', 'kerusakan') + 0.2), { size: 72 });
    head([['tidak ditanggung garansi', C.red]], 64, 540, prog(t, tGaransi - 0.6, tGaransi), { size: 68 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.3, 0.01);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, E0 + 0.2, () => shotD(t), 0.35, 0.35);
    shot(t, E0 - 0.2, E1 + 1, () => shotE(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
