// Chapter 2 — 1991: the brick phone, a network built for phones that stay put, one airborne phone
// seen by many towers, the ground network in chaos, and a ban that was never withdrawn.
export function c2(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, strike, chip, callout, disp, mono, sans, panel, waves, link, pulse, meter, stamp, badge, ico, rgba, glow, G, TAU, measure } = K;
  const { B, A, T, baseM } = ST;
  const ch = K.CH.c2;
  const acc = ch.accent;
  const ev = K.ev;
  const t1991 = wt('c2s1', '1991');
  const tBesar = wt('c2s1', 'besar');
  const tAntena = wt('c2s1', 'antenanya');
  const tSinyal = wt('c2s1', 'sinyalnya');
  const tDiam = wt('c2s2', 'diam');
  const tBayang = wt('c2s2', 'Bayangkan');
  const tUdara = wt('c2s2', 'udara');
  const tTerlihat = wt('c2s2', 'terlihat');
  const tMenara = wt('c2s2', 'menara');
  const tPindah = wt('c2s3', 'berpindah-pindah');
  const tKacau = wt('c2s3', 'kacau');
  const tReg = wt('c2s3', 'regulator');
  const tLarang = wt('c2s3', 'melarang');
  const tNegara = s0('c2s4');
  const tIkut = wt('c2s4', 'mengikuti');
  const tCabut = wt('c2s4', 'dicabut');
  const tHari = wt('c2s4', 'hari');
  const tHampir = wt('c2s5', 'hampir');
  const A0 = ch.start;
  const B0 = s0('c2s2') - 0.35;
  const C0 = tPindah - 0.45;
  const D0 = tNegara - 0.35;
  const E0 = s0('c2s5') - 0.35;
  const E1 = ch.end + 0.6;
  const OMEGA = 1.45;
  const RED = '#ff5d73';

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('thud', t1991, { gain: 0.6 });
  ev('pop', tBesar, { gain: 0.7 });
  ev('pop', tAntena, { p: 3, gain: 0.7 });
  ev('ding', tSinyal, { gain: 0.7 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('pop', tDiam, { gain: 0.7 });
  ev('whoosh', tBayang - 0.2, { gain: 0.8 });
  for (let i = 0; i < 5; i++) ev('keypop', tTerlihat + i * 0.14, { p: i * 2, gain: 0.7 });
  ev('whoosh', tPindah, { gain: 0.8 });
  ev('whoosh', tPindah + 1.6, { gain: 0.6 });
  ev('error', tKacau - 0.1, { gain: 0.8 });
  ev('thud', tLarang, { gain: 0.9 });
  ev('whoosh', D0, { gain: 0.7 });
  for (let i = 0; i < 7; i++) ev('keypop', tIkut + 0.1 + i * 0.13, { p: i * 2, gain: 0.6 });
  ev('tick', tCabut, { gain: 0.7 });
  ev('ding', tHari, { gain: 0.7 });
  ev('whoosh', E0, { gain: 0.7 });
  ev('pop', tHampir, { gain: 0.7 });

  // ------------------------------------------------------------ A: the 1991 brick
  function shotA(t) {
    ST.begin({ phone: false, brick: true });
    B.position.set(0, 1.09, 0);
    B.rotation.set(0, lerp(-0.6, 0.28, E.inOutCubic(prog(t, A0, B0))) + 0.04 * Math.sin(t * 0.8), 0);
    const c = cam(t, [
      [A0, { c: [0, 1.62, 0], yaw: -0.05, pitch: 0.05, dist: 11.4 }],
      [B0, { c: [0, 1.62, 0], yaw: 0.06, pitch: 0.06, dist: 10.6 }],
    ]);
    K.draw3d(ST.root, c);
    kick('TAHUN', 64, 372, acc, rise(t, t1991 - 0.3, 0.5), { size: 26 });
    const kn = prog(t, t1991 - 0.2, t1991 + 0.2);
    if (kn > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kn * 2.4);
      num(1991, 60, 530 + (1 - E.outExpo(kn)) * 50, 150, acc, { shadow: true });
      ctx.restore();
    }
    chip('BARANG BARU', 64, 590, C.ink, prog(t, t1991 + 1.0, t1991 + 1.5), { size: 22 });
    // callouts on the body and the antenna
    const tip = P(...ST.at(B, 0.252, 1.81, 0));
    const mid = P(...ST.at(B, 0.252, 1.3, 0));
    const left = P(...ST.at(B, -0.42, 0.1, 0.18));
    callout('Besar', left.x, left.y, 70, left.y - 70, C.ink, prog(t, tBesar - 0.15, tBesar + 0.4), { sub: 'TEBAL & BERAT', right: false, size: 34 });
    callout('Antena panjang', mid.x, mid.y, mid.x + 150, mid.y + 40, C.ink, prog(t, tAntena - 0.15, tAntena + 0.4), { sub: 'EKSTERNAL', right: false, size: 32 });
    const ks = prog(t, tSinyal - 0.2, tSinyal + 0.4);
    if (ks > 0 && tip.vis) {
      ctx.save();
      ctx.globalAlpha *= clamp(ks * 2);
      waves(tip.x, tip.y, -Math.PI / 2, t * 1.7, acc, { n: 5, r0: 18, gap: 34, spread: 0.95, lw: 7 });
      ctx.restore();
      callout('Sinyal kuat', tip.x, tip.y, tip.x + 150, tip.y + 6, acc, ks, { sub: 'DAYA TINGGI', right: false, size: 34 });
    }
  }

  // ------------------------------------------------------------ B/C/E: the ground network
  function scene(t, dim = 1) {
    ST.begin({ phone: false, brick: true, plane: true, towers: true });
    B.position.set(1.15, 0.14 + 0.95 * 0.75, 0.9);
    B.scale.setScalar(0.75);
    B.rotation.set(0, -0.3, 0);
    const fly = prog(t, tBayang - 0.3, C0);
    const phi = OMEGA * Math.max(0, t - C0);
    const x0 = -0.3;
    const px = t < C0 ? lerp(-9, x0, E.outCubic(fly)) : x0 + 3.0 * Math.sin(phi);
    const pz = t < C0 ? 0 : 1.3 - 1.3 * Math.cos(phi);
    const vx = t < C0 ? 1 : 3.0 * OMEGA * Math.cos(phi);
    const vz = t < C0 ? 0 : 1.3 * OMEGA * Math.sin(phi);
    const th = Math.atan2(vx, vz || 1e-6);
    const lat = (x0 - px) * Math.cos(th) - (1.3 - pz) * Math.sin(th);
    A.position.set(px, 4.25 + 0.12 * Math.sin(t * 0.8), pz);
    A.rotation.set(-0.04, th, t < C0 ? 0 : -clamp(lat * 0.16, -0.5, 0.5));
    A.scale.setScalar(0.5);
    A.userData.update(t, 1);
    const chaos = prog(t, tKacau - 0.5, tKacau) * (1 - prog(t, tLarang + 1.2, tLarang + 2.2));
    T.forEach((tw, i) => tw.userData.update(t + i * 0.13, 0.35 + 0.65 * chaos));
    const c = cam(t, [
      [B0, { c: [0.45, 1.95, 0.3], yaw: 0.1, pitch: 0.08, dist: 15.2 }],
      [tBayang - 0.3, { c: [0.45, 1.95, 0.3], yaw: 0.12, pitch: 0.08, dist: 14.8 }],
      [tUdara + 0.5, { c: [0, 3.1, 0], yaw: 0.0, pitch: 0.2, dist: 27.5 }],
      [E1, { c: [0, 3.1, 0], yaw: 0.05, pitch: 0.21, dist: 26.2 }],
    ]);
    K.draw3d(ST.root, c, { floor: { r0: 4.4, r1: 9.5 }, shadow: 0.4, alpha: dim });
    return { px, pz };
  }

  function shotB(t) {
    const { px, pz } = scene(t);
    const pl = P(px, 4.0, pz);
    // one phone that stays put: a single steady link to the nearest tower
    const tip = P(...ST.at(B, 0.252, 1.81 * 0.75, 0));
    const t0 = P(...ST.at(T[2], 0, 2.3, 0));
    const k1 = prog(t, tDiam - 0.3, tDiam + 0.4) * (1 - prog(t, tBayang - 0.3, tBayang + 0.2));
    link(t0.x, t0.y, tip.x, tip.y, C.cyan, k1, { ph: t * 0.8, dot: 28 });
    if (k1 > 0.5) {
      const mx = (t0.x + tip.x) / 2;
      const my = (t0.y + tip.y) / 2;
      callout('Diam di satu tempat', mx, my, 400, 640, C.cyan, prog(t, tDiam, tDiam + 0.5), { sub: '1 HP · 1 MENARA', right: false, size: 30 });
    }
    kick('JARINGAN 1991', 64, 372, acc, rise(t, s0('c2s2') + 0.1, 0.5), { size: 26 });
    const kOut = 1 - prog(t, tBayang - 0.25, tBayang + 0.1);
    if (kOut > 0) {
      ctx.save();
      ctx.globalAlpha *= kOut;
      head(
        [
          ['Dirancang untuk', C.ink],
          ['HP yang diam.', acc],
        ],
        64,
        462,
        prog(t, s0('c2s2') + 0.6, s0('c2s2') + 1.5),
        { size: 66, lh: 72 },
      );
      ctx.restore();
    }
    // from the air: every tower sees the same phone
    const k2 = prog(t, tBayang + 0.1, tBayang + 0.9);
    if (k2 > 0) {
      head(
        [
          ['Dari udara,', C.ink],
          ['1 HP, 5 menara', acc],
        ],
        64,
        462,
        k2,
        { size: 66, lh: 72 },
      );
      T.forEach((tw, i) => {
        const tp = P(...ST.at(tw, 0, 2.3, 0));
        const k = prog(t, tTerlihat - 0.5 + i * 0.14, tTerlihat + 0.1 + i * 0.14);
        link(tp.x, tp.y, pl.x, pl.y, acc, k, { ph: t * 0.9 + i * 0.2, dot: 26 });
        if (k > 0) {
          ctx.save();
          ctx.globalAlpha *= clamp(k * 2);
          waves(tp.x, tp.y - 4, -Math.PI / 2, t * 1.5 + i * 0.3, acc, { n: 3, r0: 12, gap: 20, spread: 0.8, lw: 4 });
          ctx.restore();
        }
      });
      chip('1 HP', pl.x + 280, pl.y - 6, acc, prog(t, tTerlihat - 0.3, tTerlihat + 0.2), { align: 'center', size: 26 });
    }
  }

  function shotC(t) {
    const { px, pz } = scene(t);
    const pl = P(px, 4.7, pz);
    const chaos = prog(t, tKacau - 0.5, tKacau);
    // hand-overs: every tower that is close enough holds a link; in chaos they all flicker
    T.forEach((tw, i) => {
      const tp = P(...ST.at(tw, 0, 2.3, 0));
      const d = Math.hypot(tw.position.x - px, tw.position.z - pz);
      const near = clamp((3.4 - d) / 1.2);
      const fl = chaos > 0 ? (G.hash(Math.floor(t * 14) + i * 7.3) > 0.45 ? 1 : 0.15) : 1;
      const a = Math.max(near, chaos) * fl;
      if (a > 0.02) link(tp.x, tp.y, pl.x, pl.y, chaos > 0.5 ? RED : acc, 1, { ph: t * 1.6 + i * 0.23, dot: 24, alpha: a });
    });
    const kOut = 1 - prog(t, tKacau - 0.5, tKacau - 0.15);
    if (kOut > 0) {
      ctx.save();
      ctx.globalAlpha *= kOut;
      kick('Pindah cepat', 64, 372, RED, rise(t, tPindah, 0.5), { size: 26 });
      head([['Berpindah-pindah', C.ink], ['dengan cepat.', acc]], 64, 462, prog(t, tPindah + 0.1, tPindah + 1.0), { size: 66, lh: 72 });
      ctx.restore();
    }
    // chaos
    const kc = prog(t, tKacau - 0.25, tKacau + 0.1);
    if (kc > 0) {
      const sh = G.shake(t, tKacau - 0.2, 14, 0.5);
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.globalAlpha *= clamp(kc * 2.5);
      mono('JARINGAN DI DARAT', 540, 352, 26, RED, { align: 'center', ls: 4 });
      disp('KACAU', 540, 492, 156 * (0.7 + 0.3 * E.outBack(kc)), RED, { align: 'center', weight: 800, shadow: RED, blur: 40 });
      ctx.restore();
    }
    // the ban
    const kb = prog(t, tLarang - 0.25, tLarang + 0.12);
    if (kb > 0) {
      ctx.save();
      ctx.globalAlpha *= 0.5 * clamp(kb * 2);
      ctx.fillStyle = '#05070f';
      ctx.fillRect(0, 0, K.W, K.H);
      ctx.restore();
      stamp('DILARANG', 540, 800, 112, RED, kb, { rot: -0.12 });
      chip('FCC · AMERIKA SERIKAT · 1991', 540, 960, C.ink, prog(t, tReg + 0.2, tReg + 0.7), { align: 'center', size: 24 });
    }
  }

  // ------------------------------------------------------------ D: the others follow, nobody withdrew it
  const LANDS = ['Amerika Serikat', 'Eropa', 'Jepang', 'Australia', 'Kanada', 'Brasil', 'India', 'Indonesia'];
  function shotD(t) {
    scene(t, 0.32);
    const k = prog(t, D0 + 0.1, D0 + 0.8);
    const e = E.outExpo(k);
    const px = 70;
    const py = 470;
    const pw = 940;
    const ph = 830;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    ctx.translate(0, (1 - e) * 70);
    panel(px, py, pw, ph, { r: 40, glow: rgba(acc, 0.5), glowA: 0.35 });
    badge('doc', px + 86, py + 96, 40, E.outBack(clamp(k * 1.4)), acc, { fill: rgba(acc, 0.1) });
    disp('Larangan HP selama terbang', px + 150, py + 86, 44, C.ink, { weight: 800 });
    mono('MULAI 1991', px + 150, py + 128, 22, acc, { ls: 3 });
    ctx.fillStyle = C.line;
    ctx.fillRect(px + 44, py + 178, (pw - 88) * e, 1.5);
    // the countries that followed
    sans('Negara lain mengikuti', px + 44, py + 232, 30, C.dim, { weight: 600 });
    let cx = px + 44;
    let cy = py + 292;
    LANDS.forEach((name, i) => {
      const kk = prog(t, tIkut + i * 0.13, tIkut + 0.3 + i * 0.13);
      const w = measure(name, 700, 26, K.MONO, 2) + 39;
      if (cx + w > px + pw - 44) {
        cx = px + 44;
        cy += 74;
      }
      if (kk > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kk * 2.4);
        ctx.translate(cx + w / 2, cy);
        ctx.scale(0.8 + 0.2 * E.outBack(kk), 0.8 + 0.2 * E.outBack(kk));
        K.rr(ctx, -w / 2, -25, w, 50, 25);
        ctx.fillStyle = i === 0 ? acc : 'rgba(255,255,255,0.07)';
        ctx.fill();
        mono(name, 0, 1, 26, i === 0 ? '#0b0d14' : C.ink, { align: 'center', baseline: 'middle', ls: 2 });
        ctx.restore();
      }
      cx += w + 14;
    });
    // 1991 -> today
    const ty = py + 610;
    const x0 = px + 80;
    const x1 = px + pw - 80;
    const kt = prog(t, tCabut - 2.2, tCabut + 0.4);
    const kk = prog(t, tCabut - 2.4, tCabut - 1.6);
    if (kk > 0) {
      ctx.globalAlpha *= clamp(kk * 2.4);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, ty);
      ctx.lineTo(x1, ty);
      ctx.stroke();
      const f = E.inOutCubic(kt);
      ctx.strokeStyle = acc;
      ctx.shadowColor = acc;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(x0, ty);
      ctx.lineTo(lerp(x0, x1, f), ty);
      ctx.stroke();
      ctx.shadowBlur = 0;
      for (const [x, lab] of [
        [x0, '1991'],
        [x1, '2026'],
      ]) {
        ctx.beginPath();
        ctx.arc(x, ty, 13, 0, TAU);
        ctx.fillStyle = '#0b0f1c';
        ctx.fill();
        ctx.strokeStyle = x === x0 || f > 0.98 ? acc : 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 4;
        ctx.stroke();
        mono(lab, x, ty + 58, 28, C.ink, { align: 'center', ls: 2 });
      }
      const dx = lerp(x0, x1, f);
      glow(ctx, dx, ty, 70, acc, 0.7);
      ctx.beginPath();
      ctx.arc(dx, ty, 9, 0, TAU);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      disp('Tidak pernah dicabut', (x0 + x1) / 2, ty - 54, 40, C.ink, { align: 'center', weight: 800 });
    }
    ctx.restore();
    stamp('MASIH BERLAKU', 760, py + 742, 46, C.green, prog(t, tHari - 0.1, tHari + 0.25), { rot: -0.08 });
  }

  // ------------------------------------------------------------ E: the reason has almost expired
  function shotE(t) {
    scene(t);
    kick('PADAHAL', 64, 372, acc, rise(t, s0('c2s5') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['Alasannya', C.ink],
        ['hampir tidak berlaku.', acc],
      ],
      64,
      462,
      prog(t, tHampir - 0.9, tHampir + 0.1),
      { size: 62, lh: 68 },
    );
    // the links thin out
    const pl = P(...ST.at(A, 0, -0.3, 0));
    const fade = 1 - 0.85 * E.inOutCubic(prog(t, tHampir - 0.6, tHampir + 0.6));
    T.forEach((tw, i) => {
      const tp = P(...ST.at(tw, 0, 2.3, 0));
      link(tp.x, tp.y, pl.x, pl.y, acc, 1, { ph: t * 0.7 + i * 0.23, dot: 22, alpha: 0.8 * fade });
    });
  }

  /** Meter in the lower third (drawn above the HUD scrim). */
  function meterCard(t) {
    const km = prog(t, tHampir - 0.5, tHampir + 0.2);
    if (km <= 0) return;
    const f = lerp(1, 0.07, E.inOutCubic(prog(t, tHampir - 0.4, tHampir + 0.9)));
    ctx.save();
    ctx.globalAlpha *= clamp(km * 2.4);
    ctx.translate(0, (1 - E.outExpo(km)) * 50);
    panel(70, 1362, 940, 118, { r: 30 });
    mono('ALASAN 1991', 108, 1422, 24, C.dim, { baseline: 'middle', ls: 3 });
    meter(350, 1402, 430, 38, f, acc, { grad: [C.green, acc] });
    const str = String(Math.round(f * 100));
    num(str, 990 - measure('%', 700, 22, K.DISPLAY) - 6, 1440, 56, f > 0.5 ? acc : C.green);
    sans('%', 990, 1440, 24, C.dim, { align: 'right', weight: 700 });
    ctx.restore();
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, E0 + 0.2, () => shotD(t), 0.35, 0.35);
    shot(t, E0 - 0.2, E1 + 1, () => shotE(t), 0.35, 0.01);
  }

  function over(t) {
    shot(t, E0 - 0.2, E1 + 1, () => meterCard(t), 0.35, 0.01);
  }

  return { draw, over };
}
