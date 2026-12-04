// Chapter 3 — energy can't be lost: electrical power in becomes useful work and heat;
// 3-6 W while gaming; faster transistors need more voltage, so the power climbs.
export function chapter3(K, ST) {
  const { ctx, G, ev, C, CH, wt, block, sans, pop, prog, E, clamp, lerp, rgba, P, tag, callout, card, meter, draw3d, cam, waves, ico, iconPill, arrow, fit, pillW, SANS, TAU, rr } = K;
  const acc = CH.c3.accent;
  const AT = ST.AT;
  const DIE = ST.DIE;
  const tAda = wt('c3s1', 'Ada');
  const tEnergi = wt('c3s1', 'energi');
  const tTidak = wt('c3s1', 'tidak');
  const tDaya = wt('c3s2', 'Daya');
  const tMasuk = wt('c3s2', 'masuk');
  const tBerubah = wt('c3s2', 'berubah');
  const tDua = wt('c3s2', 'dua');
  const tKerja = wt('c3s2', 'kerja');
  const tPanas = wt('c3s2', 'panas.');
  const tGame = wt('c3s3', 'game');
  const tW = wt('c3s3', '3-6 W');
  const tHampir = wt('c3s3', 'hampir');
  const tKencang = wt('c3s4', 'kencang');
  const tPanas3 = wt('c3s4', 'panas:');
  const tTrans = wt('c3s4', 'transistor');
  const tTeg = wt('c3s4', 'tegangan');
  const tDayanya = wt('c3s4', 'dayanya');
  const tLonjak = wt('c3s4', 'melonjak.');

  ev('pop', tAda);
  ev('ding', tEnergi, { gain: 0.8 });
  ev('thud', tTidak + 0.1, { gain: 0.8 });
  ev('pop', tDaya);
  ev('click', tMasuk, { gain: 0.8 });
  ev('whoosh', tBerubah - 0.1, { gain: 0.6 });
  ev('pop', tDua);
  ev('ding', tKerja, { gain: 0.7 });
  ev('thud', tPanas, { gain: 0.8 });
  ev('whoosh', 56.95);
  ev('pop', tGame);
  ev('thud', tW, { gain: 0.9 });
  ev('ding', tW + 0.15, { gain: 0.6 });
  ev('whoosh', tHampir - 0.2, { gain: 0.6 });
  ev('whoosh', 62.5);
  ev('click', tKencang, { gain: 0.8 });
  ev('click', tTrans, { gain: 0.8 });
  ev('click', tTeg, { gain: 0.8 });
  ev('click', tDayanya, { gain: 0.8 });
  ev('thud', tLonjak, { gain: 0.9 });
  ev('chime', tLonjak + 0.2, { gain: 0.6 });

  const PI = Math.PI;
  const CAM = [
    [48.2, { c: [0, 1.5, 0], yaw: 0.26, pitch: 0.06, dist: 11.0 }],
    [56.7, { c: [0, 1.5, 0], yaw: 0.4, pitch: 0.06, dist: 10.6 }],
    [57.9, { c: [0.36, 1.42, 0], yaw: 0.3, pitch: 0.06, dist: 10.0 }],
    [62.4, { c: [0.36, 1.42, 0], yaw: 0.42, pitch: 0.06, dist: 9.7 }],
    [63.7, { c: [-0.43, 2.1, 0], yaw: PI - 0.3, pitch: 0.16, dist: 4.6 }],
    [69.5, { c: [-0.43, 2.1, 0], yaw: PI - 0.16, pitch: 0.16, dist: 4.3 }],
  ];
  const ORB_T = 1.15;

  /** Outlined label box for the equation banner. */
  const box = (x, y, w, h, color, text, a, lit = 1) => {
    if (a <= 0.001) return;
    ctx.save();
    ctx.globalAlpha *= clamp(a * 2);
    rr(ctx, x, y, w, h, 20);
    ctx.fillStyle = 'rgba(12,17,36,0.94)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = rgba(color, 0.3 + 0.7 * lit);
    ctx.stroke();
    if (lit > 0.01) {
      ctx.shadowColor = rgba(color, 0.85 * lit);
      ctx.shadowBlur = 26;
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
    sans(text, x + w / 2, y + h / 2 + 2, 34, lit > 0.5 ? color : '#ffffff', { align: 'center', baseline: 'middle', font: `800 34px ${SANS}`, ls: 1.5 });
    ctx.restore();
  };
  const orb = (x, y, r, a) => {
    if (a <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= a;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6);
    g.addColorStop(0, 'rgba(255,255,255,0.98)');
    g.addColorStop(0.28, rgba(acc, 0.95));
    g.addColorStop(1, rgba(acc, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.6, 0, TAU);
    ctx.fill();
    ctx.restore();
  };
  /** Small meter card: icon, label, optional status word and a bar. */
  const mcard = (x, y, w, h, icon, label, color, k, frac, status, wave, tt) => {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(k, k);
    ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.globalAlpha *= clamp(k * 2);
    card(x, y, w, h, { r: 30, glow: color, glowA: 0.4 });
    ico(icon, x + 52, y + 44, 40, color, 4.5);
    sans(label, x + 90, y + 45, 28, '#ffffff', { baseline: 'middle', ls: 1.5 });
    if (status) sans(status, x + w - 30, y + 45, 26, color, { baseline: 'middle', align: 'right', font: `900 26px ${SANS}`, ls: 1 });
    if (wave) {
      // clock signal: the square wave gets denser as the speed rises
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      const wx = x + w - 30 - 132;
      const wy = y + 80;
      ctx.beginPath();
      for (let i = 0; i <= 132; i += 2) {
        const ph = (i / 132) * lerp(2.5, 9, wave) + tt * lerp(1, 4, wave);
        const v = Math.sin(ph * TAU) > 0 ? 1 : 0;
        const yy = wy - v * 22;
        if (i === 0) ctx.moveTo(wx + i, yy);
        else ctx.lineTo(wx + i, yy);
      }
      ctx.stroke();
      ctx.restore();
    }
    meter(x + 30, y + h - 46, w - (wave ? 190 : 60), 26, frac, color, { grad: color === C.red ? ['#ffd60a', '#ff3b5c'] : undefined });
    ctx.restore();
  };

  const draw = (t) => {
    ST.begin();
    if (t >= 62.97) ST.layers('mid', 'disp');
    if (t < 63.0) ST.screen((g, w, h) => ST.uiGame(g, w, h, t));
    const kA = prog(t, 48.5, 48.9) * (1 - prog(t, 51.95, 52.25));
    const u = (((t - 48.5) / ORB_T) % 1 + 1) % 1;
    // ---- 3C: the phone turns into a thermal image
    const th = prog(t, tHampir - 0.15, tHampir + 0.6) * (1 - prog(t, 62.45, 62.8));
    ST.P.screen.material.glow = (1 + 1.1 * kA * E.inCubic(prog(u, 0.8, 1)) * (1 - prog(u, 0.96, 1))) * (1 - th);
    if (th > 0) {
      K.r3d.thermal = th;
      ST.source(-0.24, 0.74, 0, 0.5, 0.9);
      ST.source(0, -0.34, 0, 0.7, 0.5);
      ST.source(0.3, 0.44, 0, 0.3, 0.3);
      ST.source(0, 0, 0.07, 1.2, 0.22);
    }
    // ---- 3D: inside the chip
    const speed = lerp(0.3, 1, E.inOutCubic(prog(t, tKencang - 0.2, tPanas3 + 0.4)));
    if (t > 63.0) {
      ST.U.openLid(E.inOutCubic(prog(t, 63.15, 64.0)));
      const pulse = 0.55 + 0.45 * Math.sin(t * lerp(5, 20, speed));
      for (const k in DIE) ST.block(k, prog(t, tTrans - 0.1, tTrans + 0.3) * pulse * 0.9);
      ST.hot('soc', prog(t, tPanas3 - 0.2, tPanas3 + 0.6) * lerp(0.3, 1, E.inOutCubic(prog(t, tTeg, tLonjak + 0.5))), 0.36, 0.95);
    }

    const c = cam(t, CAM);
    draw3d(ST.root, c.pos, c.target, { fov: c.fov });

    // ---- 3A: energy goes in and does not vanish
    if (kA > 0) {
      const e = P(...ST.at(-0.6, 0, 0.07));
      for (let j = 6; j >= 0; j--) {
        const uu = u - j * 0.035;
        if (uu < 0) continue;
        const v = E.inOutCubic(uu);
        const bx = (1 - v) * (1 - v) * 60 + 2 * (1 - v) * v * 110 + v * v * e.x;
        const by = (1 - v) * (1 - v) * 1130 + 2 * (1 - v) * v * e.y + v * v * e.y;
        orb(bx, by, 40 - j * 3.5, kA * clamp(uu * 8) * (1 - prog(uu, 0.86, 1)) * (j === 0 ? 1 : 0.5));
      }
      iconPill('ENERGI', 165, 770, acc, pop(t, tAda, 0.42) * kA, { icon: 'bolt', fs: 34, h: 76 });
    }

    // ---- equation banner: ENERGY IN = ENERGY OUT -> WORK + HEAT
    const kB = pop(t, tEnergi - 0.1, 0.45) * (1 - prog(t, 56.85, 57.2));
    if (kB > 0) {
      const split = E.inOutCubic(prog(t, tBerubah, tDua + 0.25));
      const kKerja = prog(t, tKerja, tKerja + 0.3);
      const kPanas = prog(t, tPanas, tPanas + 0.3);
      const fs = 34;
      const h = 84;
      const y = 314;
      const wIn = pillW('ENERGI MASUK', fs);
      const wOut = pillW('ENERGI KELUAR', fs);
      const wK = pillW('KERJA', fs);
      const wP = pillW('PANAS', fs);
      const eq = 44;
      const wO = lerp(wOut, wK + eq + wP, split);
      const total = wIn + eq + wO;
      let x = 540 - total / 2;
      ctx.save();
      ctx.translate(540, y + h / 2);
      ctx.scale(kB, kB);
      ctx.translate(-540, -(y + h / 2));
      box(x, y, wIn, h, acc, 'ENERGI MASUK', 1, 1);
      x += wIn;
      sans('=', x + eq / 2, y + h / 2 + 2, 46, '#ffffff', { align: 'center', baseline: 'middle', font: `900 46px ${SANS}` });
      x += eq;
      box(x, y, wO, h, '#ffffff', 'ENERGI KELUAR', 1 - split, 0.4);
      box(x, y, wK, h, C.cyan, 'KERJA', split, kKerja);
      if (split > 0.01) sans('+', x + wK + eq / 2, y + h / 2 + 2, 46, '#ffffff', { align: 'center', baseline: 'middle', font: `900 46px ${SANS}`, alpha: split });
      box(x + wK + eq, y, wP, h, C.orange, 'PANAS', split, kPanas);
      ctx.restore();
    }
    const kS = pop(t, tTidak + 0.1, 0.42) * (1 - prog(t, 51.9, 52.2));
    if (kS > 0) {
      ctx.save();
      ctx.translate(540, 1384);
      ctx.scale(kS, kS);
      G.badge(ctx, 0, -44, 'TIDAK BISA HILANG', C.green, { align: 'center', fs: 38, h: 88, icon: 'check' });
      ctx.restore();
    }

    // ---- 3B: electrical power in, work and heat out
    const kOut = 1 - prog(t, 56.85, 57.2);
    const kD = pop(t, tDaya, 0.42) * kOut;
    if (kD > 0) {
      iconPill('DAYA LISTRIK', 165, 770, acc, kD, { icon: 'bolt', fs: 30, h: 72 });
      const e = P(...ST.at(-0.62, 0, 0.07));
      const ka = prog(t, tMasuk - 0.1, tMasuk + 0.4) * kOut;
      arrow(40, e.y, e.x - 16, e.y, acc, ka, 12, 30);
      if (ka > 0.9) {
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        for (let i = 0; i < 3; i++) {
          const v = (t * 0.9 + i / 3) % 1;
          ctx.globalAlpha = Math.sin(PI * v);
          ctx.beginPath();
          ctx.arc(lerp(46, e.x - 40, v), e.y, 5, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    const kK = prog(t, tKerja, tKerja + 0.4) * kOut;
    if (kK > 0) {
      const e = P(...ST.at(0.62, 0.4, 0.07));
      arrow(e.x + 16, e.y, 1012, e.y, C.cyan, kK, 7, 24);
      iconPill('KERJA', 890, e.y - 78, C.cyan, pop(t, tKerja, 0.42) * kOut, { icon: 'game', fs: 32, h: 72 });
      sans('berguna', 890, e.y + 46, 26, '#ffffff', { align: 'center', baseline: 'middle', alpha: 0.8 * prog(t, tKerja + 0.2, tKerja + 0.5) * kOut });
    }
    const kP = prog(t, tPanas, tPanas + 0.4) * kOut;
    if (kP > 0) {
      const e = P(...ST.at(0.62, -0.4, 0.07));
      arrow(e.x + 16, e.y, 1012, e.y, C.orange, kP, 18, 38);
      iconPill('PANAS', 890, e.y + 82, C.orange, pop(t, tPanas, 0.42) * kOut, { icon: 'thermo', fs: 32, h: 72 });
    }

    // ---- 3C: 3-6 W while gaming, almost all of it heat
    const kC = prog(t, 57.3, 57.7) * (1 - prog(t, 62.45, 62.8));
    if (kC > 0) {
      const x = 668;
      const w = 372;
      ctx.save();
      ctx.globalAlpha *= kC;
      card(x, 410, w, 440, { r: 36, glow: acc, glowA: 0.4 });
      sans('DAYA SAAT MAIN GAME', x + w / 2, 462, 25, '#ffffff', { align: 'center', baseline: 'middle', alpha: 0.85, ls: 1.5 });
      const kW = pop(t, tW, 0.42);
      if (kW > 0) {
        ctx.save();
        ctx.translate(x + w / 2, 590);
        ctx.scale(kW, kW);
        sans('3-6', -36, 0, 136, '#ffffff', { align: 'center', baseline: 'middle', font: `900 136px ${SANS}`, shadow: rgba(acc, 0.95), blur: 40 });
        sans('W', 138, 4, 76, acc, { align: 'center', baseline: 'middle', font: `900 76px ${SANS}` });
        ctx.restore();
      }
      const rise = E.inOutCubic(prog(t, tGame, tW - 0.1));
      const mx = x + 36;
      const mw = w - 72;
      meter(mx, 706, mw, 32, lerp(0.12, 0.75, rise), acc, { grad: ['#ffd60a', '#ff5d3a'] });
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      for (const [f, lab] of [
        [0, '0'],
        [0.375, '3'],
        [0.75, '6'],
        [1, '8 W'],
      ]) {
        const tx = mx + mw * f;
        ctx.fillRect(tx - 1.5, 746, 3, 10);
        sans(lab, tx, 780, 22, '#ffffff', { align: 'center', baseline: 'middle', alpha: 0.75 });
      }
      ctx.restore();
      tag('HAMPIR SEMUANYA', 'JADI PANAS', x + w / 2, 1010, C.orange, pop(t, tHampir - 0.1, 0.42) * kC, { fs: 32, subFs: 30, maxW: 360 });
    }

    // ---- 3D: faster transistors need more voltage, so the power climbs
    if (t > 63.3) {
      const x = 650;
      const w = 384;
      const up1 = E.inOutCubic(prog(t, tKencang - 0.2, tPanas3 + 0.4));
      const up2 = E.inOutCubic(prog(t, tTeg - 0.1, tTeg + 0.7));
      const up3 = E.inOutCubic(prog(t, tDayanya - 0.05, tLonjak + 0.45));
      mcard(x, 380, w, 136, 'chip', 'KECEPATAN', acc, pop(t, 63.35, 0.42), lerp(0.25, 0.8, up1), up1 > 0.5 ? 'NAIK' : '', up1, t);
      mcard(x, 536, w, 136, 'bolt', 'TEGANGAN', C.yellow, pop(t, tTrans, 0.42), lerp(0.3, 0.86, up2), up2 > 0.5 ? 'NAIK' : '', 0, t);
      mcard(x, 692, w, 136, 'thermo', 'DAYA', C.red, pop(t, tDayanya - 0.15, 0.42), lerp(0.2, 1, up3), up3 > 0.5 ? 'MELONJAK' : '', 0, t);
      const kF = pop(t, tLonjak, 0.45);
      if (kF > 0) {
        ctx.save();
        ctx.translate(x + w / 2, 916);
        ctx.scale(kF, kF);
        ctx.globalAlpha *= clamp(kF * 2);
        card(-w / 2, -74, w, 148, { r: 30, glow: acc, glowA: 0.5 });
        sans('DAYA', -44, -26, 44, '#ffffff', { align: 'center', baseline: 'middle', font: `900 44px ${SANS}` });
        sans('≈', 52, -26, 44, acc, { align: 'center', baseline: 'middle', font: `900 44px ${SANS}` });
        const f2 = fit('TEGANGAN² × KECEPATAN', w - 60, 27, 800);
        sans('TEGANGAN² × KECEPATAN', 0, 30, f2, acc, { align: 'center', baseline: 'middle', font: `800 ${f2}px ${SANS}`, ls: 1 });
        ctx.restore();
      }
      const h = P(...ST.at(AT.soc[0] + 0.09, AT.soc[1] + 0.09, 0.006));
      callout('TRANSISTOR', 56, 404, h.x, h.y, acc, prog(t, tTrans, tTrans + 0.35) * (1 - prog(t, 69.0, 69.4)), { from: 'right', h: 62, fs: 30 });
    }
  };

  return [block('c3s1', 'c3s4', [CH.c3.start + 0.25, CH.c3.end - 0.3], { plain: true }, draw)];
}
