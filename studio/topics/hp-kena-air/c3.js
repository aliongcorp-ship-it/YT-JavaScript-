// Chapter 3 — three myths that make things worse: rice, a hair dryer, the sun; then what the makers say.
export function c3(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, head, kick, disp, chip, list, panel, badge, verdict, callout, thermo, ico, glow, corners, P, draw3d, TAU, G } = K;
  const { M, BOWL, DRYER, DIM } = ST;
  const ch = CH.c3;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c3s2') - 0.3;
  const C0 = s0('c3s3') - 0.3;
  const D0 = s0('c3s4') - 0.3;
  const E0 = s0('c3s5') - 0.3;
  const E1 = ch.end + 0.6;
  const tTiga = wt('c3s1', 'tiga');
  const tBeras = wt('c3s2', 'beras');
  const tUji = wt('c3s2', 'pengujian');
  const tJustru = wt('c3s2', 'justru');
  const tPartikel = wt('c3s2', 'partikelnya');
  const tKering = wt('c3s3', 'pengering');
  const tLeleh = wt('c3s3', 'melelehkan');
  const tDorong = wt('c3s3', 'mendorong');
  const tJemur = wt('c3s4', 'dijemur');
  const tPanas = wt('c3s4', 'Panasnya');
  const tBaterai = wt('c3s4', 'baterai');
  const tApple = wt('c3s5', 'Apple');
  const tSamsung = wt('c3s5', 'Samsung');
  const tPanas2 = wt('c3s5', 'sumber');
  const tBeras2 = wt('c3s5', 'beras');
  const TXT = { weight: 800, shadow: 'rgba(0,0,0,0.8)', blur: 14, sy: 2 };

  K.ev('whoosh', B0, { gain: 0.5 });
  K.ev('error', tJustru, { gain: 0.6 });
  K.ev('whoosh', C0, { gain: 0.5 });
  K.ev('error', tLeleh, { gain: 0.5 });
  K.ev('whoosh', D0, { gain: 0.5 });
  K.ev('error', tPanas + 0.6, { gain: 0.5 });
  K.ev('whoosh', E0, { gain: 0.5 });
  K.ev('pop', tPanas2, { gain: 0.6 });
  K.ev('pop', tBeras2, { gain: 0.6 });

  const mp = (x, y, z) => P(...ST.at(M, x, y, z));
  const noSign = (x, y, r, k) => {
    if (k <= 0) return;
    const e = E.outBack(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.5);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, r * e, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.71 * e, y - r * 0.71 * e);
    ctx.lineTo(x + r * 0.71 * e, y + r * 0.71 * e);
    ctx.stroke();
    ctx.restore();
  };
  // hot air: wavy lines travelling from x0 to x1
  function heat(t, x0, x1, y, k, o = {}) {
    if (k <= 0.01) return;
    const n = o.n ?? 5;
    const gap = o.gap ?? 34;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const yy = y + (i - (n - 1) / 2) * gap;
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, 'rgba(255,159,10,0)');
      g.addColorStop(0.25, `rgba(255,170,60,${0.75 * k})`);
      g.addColorStop(1, 'rgba(255,90,40,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let x = x0; x <= x1; x += 8) {
        const f = (x - x0) / (x1 - x0);
        const v = yy + Math.sin(x * 0.045 - t * 7 + i * 1.3) * 11 * Math.sin(f * Math.PI);
        if (x === x0) ctx.moveTo(x, v);
        else ctx.lineTo(x, v);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ A: three myths
  function shotA(t) {
    ST.begin({ phone: true });
    M.position.set(-0.95, 1.36, 0);
    M.rotation.set(-0.06, 0.32, 0.03);
    M.scale.setScalar(0.78);
    const c = cam(t, [
      [A0, { c: [0.2, 1.5, 0], yaw: 0.1, pitch: 0.1, dist: 13.6 }],
      [B0, { c: [0.2, 1.5, 0], yaw: 0.0, pitch: 0.1, dist: 13.2 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1, 0.1);
    kick('TIGA MITOS', 64, 372, acc, rise(t, A0 + 0.35, 0.5), { size: 26 });
    head([['Yang paling sering', C.ink], ['dipercaya', acc]], 64, 462, prog(t, A0 + 0.4, A0 + 1.0), { size: 76 });
    list(
      [
        ['1', 'Beras'],
        ['2', 'Pengering rambut'],
        ['3', 'Jemur di matahari'],
      ],
      540,
      640,
      prog(t, tTiga - 0.3, tTiga + 1.3),
      { rh: 122, size: 44, w: 440, color: acc },
    );
  }

  // ------------------------------------------------------------ B: myth 1 — rice absorbs the least
  function shotB(t) {
    ST.begin({ phone: false, bowl: true });
    BOWL.position.set(-0.8, 0, 0);
    BOWL.scale.setScalar(0.66);
    const c = cam(t, [
      [B0, { c: [0.2, 0.9, 0], yaw: 0.14, pitch: 0.3, dist: 13.6 }],
      [C0, { c: [0.2, 0.9, 0], yaw: 0.02, pitch: 0.28, dist: 13.2 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.14 });
    const b = P(...ST.at(BOWL, 0, 0.95, 0));
    noSign(b.x, b.y - 10, 128, prog(t, tJustru, tJustru + 0.5));
    kick('MITOS 1 · BERAS', 64, 372, acc, rise(t, B0 + 0.3, 0.5), { size: 26 });
    head([['Beras justru paling', C.ink]], 64, 462, prog(t, tBeras - 0.3, tBeras + 0.3), { size: 72 });
    head([['sedikit menyerap air', acc]], 64, 536, prog(t, tJustru - 0.3, tJustru + 0.3), { size: 72 });
    // the test: water lost from a wet sponge in 24 hours (Gazelle, 2014)
    const kc = prog(t, tUji - 0.3, tUji + 0.4);
    if (kc > 0) {
      const x0 = 540;
      const rows = [
        ['Udara terbuka', 7.6, C.cyan],
        ['Silica gel', 6.1, C.blue],
        ['Beras', 4.0, C.red],
      ];
      ctx.save();
      ctx.globalAlpha *= clamp(kc * 2.2);
      K.sans('Air yang hilang dalam 24 jam', x0, 668, 26, C.dim, { weight: 700 });
      rows.forEach(([name, v, col], i) => {
        const y = 730 + i * 112;
        const kk = E.outCubic(prog(t, tUji + 0.1 + i * 0.35, tUji + 1.2 + i * 0.35));
        K.sans(name, x0, y, 30, i === 2 ? C.ink : C.dim, { weight: i === 2 ? 800 : 600 });
        K.meter(x0, y + 16, 330, 26, (v / 7.6) * kk, col);
        const val = (v * kk).toFixed(1).replace('.', ',');
        K.num(val, x0 + (v / 7.6) * 330 * kk + 14, y + 40, 44, col, { unit: 'ml', unitK: 0.5 });
      });
      K.mono('UJI GAZELLE 2014 · SPONS BASAH', x0, 1066, 18, C.dim);
      ctx.restore();
    }
    ctx.save();
    ctx.textAlign = 'left';
    callout('Partikel kecil', b.x - 40, b.y - 50, 70, 676, C.orange, prog(t, tPartikel - 0.1, tPartikel + 0.6), { sub: 'MENYUMBAT PORT', size: 34, right: false, above: true });
    ctx.restore();
  }

  // ------------------------------------------------------------ C: myth 2 — the hair dryer
  function shotC(t) {
    ST.begin({ phone: true, dryer: true });
    DRYER.position.set(-1.05, 2.0, 0);
    DRYER.rotation.set(0, Math.PI / 2, 0);
    DRYER.scale.setScalar(0.85);
    M.position.set(0.95, 1.45, 0);
    M.rotation.set(-0.05, -0.3, 0);
    M.scale.setScalar(0.82);
    const c = cam(t, [
      [C0, { c: [-0.1, 1.5, 0], yaw: 0.1, pitch: 0.1, dist: 13.6 }],
      [D0, { c: [-0.1, 1.5, 0], yaw: -0.03, pitch: 0.1, dist: 13.2 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1, 0);
    const nz = P(...ST.at(DRYER, 0, 0, 0.78));
    const edge = mp(-DIM.w / 2, 0, DIM.d / 2);
    heat(t, nz.x + 14, edge.x - 10, nz.y + 10, prog(t, tKering - 0.2, tKering + 0.6), { n: 5, gap: 36 });
    // the glue along the frame softens: the outline glows
    const kg = prog(t, tLeleh - 0.1, tLeleh + 0.9);
    if (kg > 0) {
      const q = [mp(-DIM.w / 2, DIM.h / 2, 0), mp(DIM.w / 2, DIM.h / 2, 0), mp(DIM.w / 2, -DIM.h / 2, 0), mp(-DIM.w / 2, -DIM.h / 2, 0)];
      ctx.save();
      ctx.globalAlpha *= 0.85 * kg;
      ctx.strokeStyle = C.orange;
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.shadowColor = C.orange;
      ctx.shadowBlur = 26;
      ctx.beginPath();
      ctx.moveTo(q[0].x, q[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(q[i].x, q[i].y);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    // water is pushed deeper
    const kd = prog(t, tDorong - 0.1, tDorong + 0.5);
    if (kd > 0) {
      for (let i = 0; i < 3; i++) {
        const a = mp(-DIM.w / 2 - 0.16, 0.5 - i * 0.5, DIM.d / 2);
        const b = mp(-DIM.w / 2 + 0.14, 0.5 - i * 0.5, DIM.d / 2);
        K.arrow(a.x, a.y, b.x, b.y, C.cyan, clamp(kd * 1.6 - i * 0.2), 5, 18);
      }
    }
    kick('MITOS 2 · PENGERING RAMBUT', 64, 372, acc, rise(t, C0 + 0.3, 0.5), { size: 26 });
    head([['Panas melelehkan', C.ink]], 64, 462, prog(t, tLeleh - 0.4, tLeleh + 0.2), { size: 72 });
    const a2 = 1 - prog(t, tDorong - 0.4, tDorong - 0.05);
    if (a2 > 0) {
      ctx.save();
      ctx.globalAlpha *= a2;
      head([['lem pelapis', acc]], 64, 536, prog(t, tLeleh, tLeleh + 0.5), { size: 72 });
      ctx.restore();
    }
    head([['mendorong air masuk', C.cyan]], 64, 536, prog(t, tDorong, tDorong + 0.5), { size: 72 });
  }

  // ------------------------------------------------------------ D: myth 3 — the sun
  function shotD(t) {
    ST.begin({ phone: true });
    M.position.set(-0.55, 1.45, 0);
    M.rotation.set(-0.05, 0.25, 0);
    M.scale.setScalar(0.82);
    const c = cam(t, [
      [D0, { c: [0.1, 1.5, 0], yaw: -0.08, pitch: 0.1, dist: 13.6 }],
      [E0, { c: [0.1, 1.5, 0], yaw: 0.04, pitch: 0.1, dist: 13.2 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1 - 0.6 * prog(t, tPanas, tPanas + 3), 0);
    const ks = prog(t, tJemur - 0.3, tJemur + 0.5);
    const kp = prog(t, tPanas - 0.1, tPanas + 2.4);
    // the phone heats up
    if (kp > 0) {
      const q = [mp(-DIM.w / 2, DIM.h / 2, 0), mp(DIM.w / 2, DIM.h / 2, 0), mp(DIM.w / 2, -DIM.h / 2, 0), mp(-DIM.w / 2, -DIM.h / 2, 0)];
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha *= 0.15 * kp;
      ctx.fillStyle = '#ff6a2a';
      ctx.beginPath();
      ctx.moveTo(q[0].x, q[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(q[i].x, q[i].y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const sx = 838;
    const sy = 700;
    ctx.save();
    ctx.globalAlpha *= clamp(ks * 2);
    glow(ctx, sx, sy, 330, '#ffb340', 0.42 * ks);
    ctx.translate(sx, sy);
    ctx.rotate(t * 0.25);
    ico('sun', 0, 0, 190, '#ffd60a', 11, 1);
    ctx.restore();
    // rays towards the phone
    const top = mp(0.1, DIM.h / 2, 0);
    if (ks > 0) {
      ctx.save();
      ctx.strokeStyle = '#ffc53d';
      ctx.lineCap = 'round';
      ctx.lineWidth = 4;
      for (let i = 0; i < 5; i++) {
        const f = i / 4;
        const x0 = lerp(sx - 110, sx - 30, f);
        const y0 = lerp(sy + 60, sy + 120, f);
        const x1 = lerp(top.x - 110, top.x + 150, f);
        const y1 = top.y - 30 - (1 - Math.abs(f - 0.5) * 2) * 26;
        const ph = ((t * 0.9 + i * 0.23) % 1 + 1) % 1;
        ctx.globalAlpha = clamp(ks * 2) * (0.25 + 0.5 * Math.sin(ph * Math.PI));
        ctx.setLineDash([26, 22]);
        ctx.lineDashOffset = -t * 90;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();
    }
    thermo(944, 1150, 300, lerp(0.22, 0.94, E.inOutCubic(kp)), C.red, prog(t, tJemur, tJemur + 0.6));
    kick('MITOS 3 · DIJEMUR', 64, 372, acc, rise(t, D0 + 0.3, 0.5), { size: 26 });
    head([['Panas merusak', C.ink]], 64, 462, prog(t, tPanas - 0.3, tPanas + 0.3), { size: 76 });
    head([['komponen & baterai', acc]], 64, 540, prog(t, tBaterai - 0.9, tBaterai - 0.3), { size: 76 });
    const p = mp(0.3, -0.5, DIM.d / 2);
    callout('Suhu naik', p.x, p.y, 640, 1130, C.red, prog(t, tPanas + 0.5, tPanas + 1.1), { sub: 'TERLALU PANAS', size: 34 });
  }

  // ------------------------------------------------------------ E: what the makers say
  function quote(t, t0, y, icon, src, l1, l2) {
    const k = prog(t, t0, t0 + 0.6);
    if (k <= 0) return;
    const e = E.outExpo(k);
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    ctx.translate(0, (1 - e) * 34);
    panel(380, y, 640, 214, { glow: C.red, glowA: 0.22 });
    badge(icon, 476, y + 107, 58, 1, C.red);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(432, y + 151);
    ctx.lineTo(520, y + 63);
    ctx.stroke();
    K.mono(src, 566, y + 60, 22, C.dim);
    disp(l1, 566, y + 124, 48, C.ink, { weight: 800 });
    disp(l2, 566, y + 178, 48, C.red, { weight: 800 });
    ctx.restore();
  }
  function shotE(t) {
    ST.begin({ phone: true });
    M.position.set(-1.0, 1.4, 0);
    M.rotation.set(-0.06, 0.34, 0.03);
    M.scale.setScalar(0.74);
    const c = cam(t, [
      [E0, { c: [0.2, 1.5, 0], yaw: 0.06, pitch: 0.1, dist: 13.6 }],
      [E1, { c: [0.2, 1.5, 0], yaw: -0.04, pitch: 0.1, dist: 13.2 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1, 0.1);
    kick('KATA PABRIKAN', 64, 372, acc, rise(t, E0 + 0.3, 0.5), { size: 26 });
    head([['Apple & Samsung', C.ink]], 64, 462, prog(t, tApple - 0.3, tApple + 0.3), { size: 76 });
    head([['tegas: jangan dipanaskan', acc]], 64, 540, prog(t, tPanas2 - 0.5, tPanas2 + 0.1), { size: 68 });
    quote(t, tSamsung - 0.1, 640, 'flame', 'APPLE · SAMSUNG', 'Jangan gunakan', 'sumber panas');
    quote(t, tBeras2 - 0.9, 890, 'bowl', 'APPLE', 'Jangan masukkan', 'ke dalam beras');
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
