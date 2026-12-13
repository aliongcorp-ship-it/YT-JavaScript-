// Chapter 6 — recap: sealed batteries are a consequence of thin, water-resistant, wireless-charging
// phones; the rules are turning back; ask the viewer to comment.
export function c6(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, span, shot, cam, head, kick, callout, disp, mono, sans, num, chip, ico, badge, verdict, pulse, sweep, corners, hash, TAU, icon, strike, measure } = K;
  const { M, R, baseM, baseR, DIM, RDIM } = ST;
  const ch = K.CH.c6;
  const acc = ch.accent;
  const ev = K.ev;
  const t1 = s0('c6s1');
  const t2 = s0('c6s2');
  const t3 = s0('c6s3');
  const t4 = s0('c6s4');
  const t5 = s0('c6s5');
  const tTren = wt('c6s1', 'tren');
  const tTipis = wt('c6s2', 'tipis');
  const tAir = wt('c6s2', 'tahan');
  const tKabel = wt('c6s2', 'diisi');
  const tBalik = wt('c6s3', 'berbalik');
  const tDibuka = wt('c6s4', 'dibuka');
  const tSendiri = wt('c6s5', 'sendiri');
  const tTulis = wt('c6s5', 'Tulis');
  const A0 = ch.start;
  const B0 = t2 - 0.3;
  const C0 = t3 - 0.3;
  const D0 = t4 - 0.3;
  const E0 = t5 - 0.3;
  const E1 = ch.end + 0.5;
  const lock = (g, w, h) => ST.uiLock(g, w, h);
  const retro = (g, w, h) => ST.uiRetro(g, w, h);

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('pop', t1 + 0.5, { gain: 0.6 });
  ev('error', tTren, { gain: 0.6 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('pop', tTipis, { gain: 0.7 });
  ev('pop', tAir, { gain: 0.7 });
  ev('pop', tKabel, { gain: 0.7 });
  ev('whoosh', C0, { gain: 0.7 });
  ev('whoosh', t3 + 0.6, { gain: 0.8 });
  ev('chime', tBalik, { gain: 0.7 });
  ev('whoosh', D0, { gain: 0.7 });
  ev('click', tDibuka - 0.5, { gain: 0.8 });
  ev('pop', tDibuka, { gain: 0.7 });
  ev('whoosh', E0, { gain: 0.7 });
  ev('pop', tSendiri, { gain: 0.6 });
  ev('ding', tTulis, { gain: 0.7 });
  ev('chime', tTulis + 0.9, { gain: 0.6 });

  // ------------------------------------------------------------ A: not just a trend
  function shotA(t) {
    ST.begin();
    M.userData.setScreen(lock);
    M.position.set(0.74, baseM, 0);
    M.rotation.y = Math.PI + lerp(0.5, 0.1, E.inOutCubic(prog(t, A0, B0)));
    const c = cam(t, [
      [A0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 12.9 }],
      [B0, { c: [0, 1.4, 0], yaw: -0.03, pitch: 0.07, dist: 12.4 }],
    ]);
    K.draw3d(ST.root, c);
    sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, t1 + 0.6, t1 + 1.5), { r: DIM.r, h: DIM.h, alpha: 0.4 });
    kick('JADI', 64, 500, acc, rise(t, t1 + 0.05, 0.5));
    head(
      [
        ['Bukan sekadar', C.ink],
        ['tren.', acc],
      ],
      64,
      596,
      prog(t, t1 + 0.5, t1 + 1.4),
      { size: 70, lh: 76 },
    );
    strike('tren.', 64, 596 + 76, 70, 1, prog(t, tTren, tTren + 0.3), acc, { strikeColor: C.red });
  }

  // ------------------------------------------------------------ B: what it follows from
  function shotB(t) {
    ST.begin();
    M.userData.setScreen(lock);
    M.position.set(0.74, baseM, 0);
    M.rotation.y = lerp(0.4, -0.25, E.inOutCubic(prog(t, B0, C0)));
    const c = cam(t, [
      [B0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 12.9 }],
      [C0, { c: [0, 1.4, 0], yaw: -0.03, pitch: 0.07, dist: 12.4 }],
    ]);
    K.draw3d(ST.root, c);
    kick('KONSEKUENSI DARI', 64, 500, acc, rise(t, t2 + 0.1, 0.5));
    const rows = [
      ['ruler', 'Tipis', tTipis],
      ['drop', 'Tahan air', tAir],
      ['coil', 'Nirkabel', tKabel],
    ];
    rows.forEach(([ic, text, t0], j) => {
      const y = 610 + j * 112;
      const k = prog(t, t0 - 0.15, t0 + 0.35);
      if (k <= 0) return;
      const e = E.outExpo(k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.2);
      ctx.fillStyle = C.line;
      ctx.fillRect(64, y - 58, 400 * e, 1.5);
      badge(ic, 96 + (1 - e) * -24, y, 34, E.outBack(clamp(k)), acc);
      disp(text, 156 + (1 - e) * -24, y + 18, 54, C.ink, { shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 });
      ctx.restore();
    });
  }

  // ------------------------------------------------------------ C: the rules turn around
  function shotC(t) {
    ST.begin();
    M.userData.setScreen(lock);
    R.visible = true;
    R.userData.setScreen(retro);
    const u = E.inOutCubic(prog(t, t3 + 0.35, tBalik + 0.7));
    const x = lerp(0.82, -0.82, u);
    const arc = Math.sin(Math.PI * u);
    M.position.set(x, baseM, 0.5 * arc);
    R.position.set(-x, baseR, -0.5 * arc);
    M.rotation.y = Math.PI * u + 0.2;
    R.rotation.y = Math.PI * u - 0.2;
    // the turning arrow sits behind the phones
    const ka = prog(t, t3 + 0.2, t3 + 0.9);
    if (ka > 0) {
      ctx.save();
      ctx.translate(540, 1040);
      ctx.rotate(Math.PI * 2 * E.inOutCubic(prog(t, t3 + 0.3, tBalik + 0.8)));
      ctx.globalAlpha *= clamp(ka * 2) * 0.9;
      ctx.strokeStyle = acc;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.shadowColor = acc;
      ctx.shadowBlur = 30;
      ctx.beginPath();
      ctx.arc(0, 0, 330, -Math.PI * 0.2, Math.PI * 1.15);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = acc;
      const a = Math.PI * 1.15;
      const hx = Math.cos(a) * 330;
      const hy = Math.sin(a) * 330;
      ctx.translate(hx, hy);
      ctx.rotate(a + Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(52, 22);
      ctx.lineTo(-52, 22);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const c = cam(t, [
      [C0, { c: [0, 2.0, 0], yaw: 0.0, pitch: 0.08, dist: 16.9 }],
      [D0, { c: [0, 2.0, 0], yaw: 0.03, pitch: 0.09, dist: 16.5 }],
    ]);
    K.draw3d(ST.root, c);
    kick('TAPI SEKARANG', 540, 440, acc, rise(t, t3 + 0.05, 0.5), { size: 26 });
    head(
      [
        ['Aturannya', C.ink],
        ['berbalik.', acc],
      ],
      540,
      526,
      prog(t, t3 + 0.7, t3 + 1.5),
      { size: 76, lh: 80, align: 'center' },
    );
  }

  // ------------------------------------------------------------ D: phones that open again
  function shotD(t) {
    ST.begin({ retro: true });
    R.position.x = 0.45;
    R.rotation.set(0, Math.PI + 0.08 * Math.sin(t * 0.8), 0);
    R.userData.setScreen(retro);
    const kc = E.inOutCubic(prog(t, tDibuka - 0.8, tDibuka - 0.2));
    R.userData.cover(kc * 0.5);
    R.userData.P.cover.position.x = -1.0 * kc;
    R.userData.P.cover.position.y = -0.3 * kc;
    R.userData.P.cover.rotation.z = 0.12 * kc;
    const kb = E.inOutCubic(prog(t, tDibuka - 0.1, tDibuka + 0.7));
    R.userData.battery(kb);
    R.userData.P.battery.position.x = -0.85 * kb;
    R.userData.P.battery.position.y = 0.4 * kb;
    R.userData.P.battery.rotation.z = 0.08 * kb;
    const c = cam(t, [
      [D0, { c: [0.25, 1.75, 0], yaw: 0.08, pitch: 0.08, dist: 15.4 }],
      [E0, { c: [0.25, 1.75, 0], yaw: 0.02, pitch: 0.09, dist: 15.0 }],
    ]);
    K.draw3d(ST.root, c);
    kick('KE DEPANNYA', 64, 470, acc, rise(t, t4 + 0.05, 0.5));
    head(
      [
        ['HP yang bisa', C.ink],
        ['dibuka lagi.', acc],
      ],
      64,
      560,
      prog(t, t4 + 0.6, t4 + 1.5),
      { size: 60, lh: 64 },
    );
  }

  // ------------------------------------------------------------ E: the question
  function shotE(t) {
    ST.begin();
    M.userData.setScreen(lock);
    R.visible = true;
    R.userData.setScreen(retro);
    R.position.set(-0.72, baseR, 0);
    M.position.set(0.72, baseM, 0);
    R.rotation.y = 0.3 + 0.08 * Math.sin(t * 0.6);
    M.rotation.y = -0.3 + 0.08 * Math.sin(t * 0.6 + 1);
    const c = cam(t, [
      [E0, { c: [0, 2.15, 0], yaw: 0.0, pitch: 0.05, dist: 17.4 }],
      [E1, { c: [0, 2.15, 0], yaw: 0.03, pitch: 0.06, dist: 16.6 }],
    ]);
    K.draw3d(ST.root, c);
    kick('PERTANYAAN', 540, 450, acc, rise(t, t5 + 0.05, 0.5), { size: 26 });
    head(
      [
        ['HP kamu masih bisa', C.ink],
        ['ganti baterai sendiri?', acc],
      ],
      540,
      536,
      prog(t, t5 + 0.15, t5 + 1.1),
      { size: 56, lh: 62, align: 'center' },
    );
    const k = prog(t, tTulis - 0.15, tTulis + 0.4);
    if (k > 0) {
      const e = E.outBack(clamp(k));
      const bob = 6 * Math.sin((t - tTulis) * 2.2);
      ctx.save();
      ctx.translate(540, 690 + bob);
      ctx.scale(0.85 + 0.15 * e, 0.85 + 0.15 * e);
      ctx.globalAlpha *= clamp(k * 2);
      const w = measure('Tulis di komentar!', 800, 44, K.DISPLAY, -1) + 150;
      K.rr(ctx, -w / 2, -44, w, 88, 44);
      ctx.fillStyle = acc;
      ctx.shadowColor = K.rgba(acc, 0.6);
      ctx.shadowBlur = 30;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#0b0d14';
      ctx.beginPath();
      ctx.moveTo(-30, 40);
      ctx.lineTo(-52, 70);
      ctx.lineTo(-6, 42);
      ctx.closePath();
      ctx.fill();
      icon(ctx, 'comment', -w / 2 + 58, -2, 44, '#0b0d14', 5);
      disp('Tulis di komentar!', -w / 2 + 102, 14, 44, '#0b0d14', { weight: 800 });
      ctx.restore();
    }
    // closing sweeps
    sweep(corners(R, RDIM.w, RDIM.h, RDIM.d), prog(t, tTulis + 0.9, tTulis + 1.7), { r: RDIM.r, h: RDIM.h, alpha: 0.3 });
    sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, tTulis + 1.3, tTulis + 2.1), { r: DIM.r, h: DIM.h, alpha: 0.3 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.15, () => shotA(t), 0.2, 0.3);
    shot(t, B0 - 0.15, C0 + 0.15, () => shotB(t), 0.3, 0.3);
    shot(t, C0 - 0.15, D0 + 0.15, () => shotC(t), 0.3, 0.3);
    shot(t, D0 - 0.15, E0 + 0.15, () => shotD(t), 0.3, 0.3);
    shot(t, E0 - 0.15, E1 + 1, () => shotE(t), 0.3, 0.01);
  }

  return { draw, over() {} };
}
