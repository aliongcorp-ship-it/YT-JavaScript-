// Chapter 5 — what the heat does: the battery ages faster, the chip throttles, the usual triggers,
// and the warning signs that mean "stop and get it serviced".
export function chapter5(K, ST) {
  const { ctx, G, ev, C, CH, wt, block, sans, pop, prog, E, clamp, lerp, rgba, P, tag, callout, card, meter, draw3d, cam, flow, waves, ico, badge, iconPill, bigPill, arrow, fit, pillW, heatCss, SANS, TAU, rr } = K;
  const acc = CH.c5.accent;
  const tTerus = wt('c5s1', 'terus-menerus');
  const tDampak = wt('c5s1', 'dampak.');
  const tRentan = wt('c5s2', 'rentan');
  const tBaterai = wt('c5s2', 'baterai.');
  const tSuhu = wt('c5s2', 'Suhu');
  const tReaksi = wt('c5s2', 'reaksi');
  const tKapas = wt('c5s2', 'kapasitasnya');
  const tTurun = wt('c5s2', 'turun');
  const tApple = wt('c5s3', 'Apple,');
  const tSaran = wt('c5s3', 'menyarankan');
  const tBawah = wt('c5s3', 'bawah');
  const t35 = wt('c5s3', '35°C');
  const tPengaman = wt('c5s4', 'pengaman.');
  const tTerlalu = wt('c5s4', 'terlalu');
  const tTurunkan = wt('c5s4', 'menurunkan');
  const tKecepatan = wt('c5s4', 'kecepatan');
  const tGame = wt('c5s4', 'game');
  const tSendat = wt('c5s4', 'tersendat.');
  const tMain = wt('c5s5', 'main');
  const tDicas = wt('c5s5', 'dicas,');
  const tRuangan = wt('c5s5', 'ruangan');
  const tTua = wt('c5s5', 'tua.');
  const tPeringatan = wt('c5s6', 'peringatan');
  const tGembung = wt('c5s6', 'menggembung,');
  const tBerhenti = wt('c5s6', 'berhenti');
  const tBawa = wt('c5s6', 'bawa');
  const tServis = wt('c5s6', 'servis.');

  ev('whoosh', tTerus - 0.2, { gain: 0.6 });
  ev('pop', tTerus);
  ev('error', tDampak, { gain: 0.8 });
  ev('whoosh', 109.9, { gain: 0.7 });
  ev('pop', tBaterai);
  ev('whoosh', tSuhu - 0.1, { gain: 0.6 });
  ev('click', tReaksi, { gain: 0.8 });
  ev('ding', tKapas, { gain: 0.7 });
  ev('thud', tTurun, { gain: 0.7 });
  ev('whoosh', 116.5);
  ev('pop', tApple);
  ev('click', tSaran, { gain: 0.8 });
  ev('thud', t35, { gain: 0.9 });
  ev('chime', tBawah + 0.2, { gain: 0.6 });
  ev('whoosh', 121.9);
  ev('pop', tPengaman);
  ev('error', tTerlalu, { gain: 0.7 });
  ev('whoosh', tTurunkan - 0.1, { gain: 0.6 });
  ev('click', tKecepatan, { gain: 0.9 });
  ev('pop', tGame);
  ev('error', tSendat, { gain: 0.8 });
  ev('pop', tMain);
  ev('click', tDicas, { gain: 0.9 });
  ev('pop', tRuangan);
  ev('pop', tTua);
  ev('error', tPeringatan, { gain: 0.8 });
  ev('thud', tGembung, { gain: 0.9 });
  ev('pop', tBerhenti);
  ev('ding', tBawa, { gain: 0.7 });
  ev('chime', tServis, { gain: 0.6 });

  const PI = Math.PI;
  const CAM = [
    [107.2, { c: [0, 1.42, 0], yaw: PI - 0.42, pitch: 0.08, dist: 11.6 }],
    [109.6, { c: [0, 1.42, 0], yaw: PI - 0.3, pitch: 0.08, dist: 11.3 }],
    [110.7, { c: [-0.4, 1.42, 0], yaw: PI - 0.3, pitch: 0.08, dist: 9.4 }],
    [116.4, { c: [-0.4, 1.42, 0], yaw: PI - 0.2, pitch: 0.08, dist: 9.2 }],
    [117.4, { c: [-1.9, 1.42, 0], yaw: PI - 0.2, pitch: 0.08, dist: 9.2 }],
    [118.2, { c: [-1.9, 1.42, 0], yaw: PI - 0.2, pitch: 0.08, dist: 9.2 }],
    [119.0, { c: [0.4, 1.42, 0], yaw: 0.3, pitch: 0.06, dist: 9.4 }],
    [129.9, { c: [0.4, 1.42, 0], yaw: 0.42, pitch: 0.06, dist: 9.1 }],
    [131.0, { c: [0.4, 1.42, 0], yaw: 0.3, pitch: 0.06, dist: 10.6 }],
    [135.4, { c: [0.4, 1.42, 0], yaw: 0.2, pitch: 0.06, dist: 10.4 }],
    [136.2, { c: [0.4, 1.42, 0], yaw: 0.26, pitch: 0.06, dist: 11.4 }],
    [140.7, { c: [0.4, 1.42, 0], yaw: 0.2, pitch: 0.06, dist: 11.2 }],
  ];
  /** Numbered tip card: icon, two lines of text. */
  const row = (x, y, w, h, icon, l1, l2, color, k) => {
    if (k <= 0.001) return;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(k, k);
    ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.globalAlpha *= clamp(k * 2);
    card(x, y, w, h, { r: 32, glow: color, glowA: 0.45 });
    ctx.fillStyle = rgba(color, 0.18);
    ctx.beginPath();
    ctx.arc(x + 70, y + h / 2, 44, 0, TAU);
    ctx.fill();
    ico(icon, x + 70, y + h / 2, 52, color, 5);
    sans(l1, x + 136, y + h / 2 - 24, 30, '#ffffff', { baseline: 'middle', ls: 1 });
    sans(l2, x + 136, y + h / 2 + 24, 30, color, { baseline: 'middle', font: `800 30px ${SANS}`, ls: 1 });
    ctx.restore();
  };

  const draw = (t) => {
    ST.begin();
    // ---- which parts of the phone are on show
    const openBack = t >= 110.0 && t < 117.5;
    if (openBack) ST.layers('mid', 'disp');
    ST.phone.visible = !(t >= 117.5 && t < 121.97);
    // ---- screens
    if (t >= 121.97 && t < 135.9) {
      if (t >= 124.1 && t < 128.1) ST.screen((g, w, h) => ST.uiWarn(g, w, h, t));
      else {
        // after the throttle the game stutters: time advances in uneven jumps
        const st = t >= 128.1 ? Math.floor(t * 7) / 7 + 0.1 * Math.sin(Math.floor(t * 7) * 2.4) : t;
        ST.screen((g, w, h) => ST.uiGame(g, w, h, st));
      }
    }
    if (t >= 135.9) ST.screen((g, w, h) => ST.uiWarn(g, w, h, t));
    if (t >= 128.3 && t < 130.2) ST.phone.position.x = 0.012 * Math.sin(t * 46) * prog(t, 128.3, 128.8);
    // ---- 5A: left alone, the heat builds up
    const thA = prog(t, 107.2, 107.8) * (1 - prog(t, 109.9, 110.4));
    if (thA > 0) {
      K.r3d.thermal = thA;
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
      ST.source(-0.24, 0.74, 0, 0.6, 0.82 + 0.1 * pulse);
      ST.source(0, -0.34, 0, 0.8, 0.5 + 0.1 * pulse);
      ST.source(0, 0, 0, 1.4, 0.2);
    }
    // ---- 5B: the battery heats up
    if (openBack) ST.hot('battery', prog(t, tSuhu - 0.25, tSuhu + 0.6) * (1 - prog(t, 116.9, 117.3)), 0.8, 0.82);
    // ---- 5E: the three triggers stack up
    const thE = prog(t, tDicas + 0.2, tDicas + 0.8) * (1 - prog(t, 135.5, 135.9));
    if (thE > 0) {
      K.r3d.thermal = thE;
      ST.source(-0.24, 0.74, 0, 0.6, 0.85);
      ST.source(0, -0.34, 0, 0.75, 0.25 + 0.45 * prog(t, tTua - 0.2, tTua + 0.5));
      ST.source(0, 0.2, 0, 2.2, 0.34 * prog(t, tRuangan - 0.2, tRuangan + 0.5));
    }
    if (t > tMain - 0.5 && t < 135.9) {
      const plug = E.outCubic(prog(t, tMain - 0.45, tMain + 0.05)) * (1 - E.inCubic(prog(t, 135.4, 135.85)));
      ST.show('cableF').position.set(0, 0.14 - (1 - plug) * 0.9, 0);
    }
    // ---- 5F: the swollen battery
    const kSw = pop(t, tGembung - 0.2, 0.5);
    const sw = ST.objs.swollen;
    sw.visible = t > tGembung - 0.2;
    if (sw.visible) {
      sw.position.set(0.84, 0.14 + 0.64 + 0.03 * Math.sin(t * 2.2), 0);
      sw.rotation.set(0, PI - 0.8, 0.04);
      sw.scale.set(lerp(0.5, 1, kSw), lerp(0.5, 1, kSw), lerp(0.5, 1.6, kSw));
    }
    ST.P.screen.material.glow = 1 - Math.max(thE, t > 135.9 ? 0 : 0);

    const c = cam(t, CAM);
    draw3d(ST.root, c.pos, c.target, { fov: c.fov });

    // ---- 5A overlays
    if (t < 110.3) {
      const kA = 1 - prog(t, 109.8, 110.2);
      iconPill('TERUS-MENERUS', 540, 344, acc, pop(t, tTerus - 0.05, 0.42) * kA, { icon: 'thermo', fs: 36, h: 80 });
      const kD = pop(t, tDampak - 0.05, 0.42) * kA;
      if (kD > 0) {
        ctx.save();
        ctx.translate(540, 1384);
        ctx.scale(kD, kD);
        G.badge(ctx, 0, -44, 'ADA DAMPAKNYA', C.red, { align: 'center', fs: 40, h: 88, icon: 'warn' });
        ctx.restore();
      }
    }

    // ---- 5B overlays: the battery
    if (openBack) {
      const kB = 1 - prog(t, 116.9, 117.3);
      const h = P(...ST.at(0.42, 0.16, -0.03));
      callout('BATERAI', 70, 470, h.x, h.y, acc, prog(t, tBaterai - 0.1, tBaterai + 0.25) * kB, { from: 'right', h: 62, fs: 30 });
      // chemical reactions speed up: jittering particles on the cell
      const kR = prog(t, tReaksi - 0.1, tReaksi + 0.4) * kB;
      if (kR > 0) {
        const q = [ST.at(-0.4, 0.18, -0.035), ST.at(0.4, 0.18, -0.035), ST.at(0.4, -0.86, -0.035), ST.at(-0.4, -0.86, -0.035)].map((p) => P(...p));
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(q[0].x, q[0].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(q[i].x, q[i].y);
        ctx.closePath();
        ctx.clip();
        for (let i = 0; i < 22; i++) {
          const u = 0.08 + 0.84 * ((i * 0.618) % 1);
          const v = 0.08 + 0.84 * ((i * 0.377) % 1);
          const jx = 0.05 * Math.sin(t * (5 + (i % 5)) + i);
          const jy = 0.05 * Math.cos(t * (4 + (i % 4)) + i * 1.7);
          const x = lerp(lerp(q[0].x, q[1].x, u + jx), lerp(q[3].x, q[2].x, u + jx), v + jy);
          const y = lerp(lerp(q[0].y, q[1].y, u + jx), lerp(q[3].y, q[2].y, u + jx), v + jy);
          ctx.fillStyle = heatCss(0.2 + 0.5 * ((i * 0.29 + t * 0.8) % 1), 0.9 * kR);
          ctx.shadowColor = heatCss(0.5, 0.9);
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(x, y, 7 + (i % 3) * 2, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
      // capacity: the same phone, two temperatures
      const kC = pop(t, tSuhu - 0.1, 0.45) * kB;
      if (kC > 0) {
        const x = 664;
        const w = 376;
        const y = 420;
        ctx.save();
        ctx.translate(x + w / 2, y + 200);
        ctx.scale(kC, kC);
        ctx.translate(-(x + w / 2), -(y + 200));
        ctx.globalAlpha *= clamp(kC * 2);
        card(x, y, w, 400, { r: 36, glow: acc, glowA: 0.4 });
        sans('KAPASITAS BATERAI', x + w / 2, y + 50, 27, '#ffffff', { align: 'center', baseline: 'middle', ls: 1.5 });
        const run = prog(t, tSuhu + 0.2, 116.3);
        const hot = lerp(1, 0.68, E.inOutCubic(run));
        const norm = lerp(1, 0.92, run);
        [
          ['SUHU NORMAL', norm, C.cyan],
          ['SUHU TINGGI', hot, C.red],
        ].forEach(([lab, val, col], i) => {
          const yy = y + 120 + i * 140;
          sans(lab, x + 34, yy, 25, '#ffffff', { baseline: 'middle', alpha: 0.9, ls: 1 });
          sans(`${Math.round(val * 100)}%`, x + w - 34, yy, 34, col, { baseline: 'middle', align: 'right', font: `900 34px ${SANS}` });
          meter(x + 34, yy + 34, w - 68, 30, val, col, { grad: i ? ['#ffd60a', '#ff3b5c'] : undefined });
        });
        ctx.restore();
      }
      tag('KAPASITAS TURUN', 'LEBIH CEPAT', 850, 1010, C.red, pop(t, tTurun - 0.05, 0.42) * kB, { fs: 32, subFs: 30, maxW: 360 });
    }

    // ---- 5C: Apple suggests staying under 35 °C
    if (t >= 117.5 && t < 121.97) {
      const kC = prog(t, 117.7, 118.2) * (1 - prog(t, 121.6, 121.95));
      bigPill('SARAN APPLE', 540, 330, C.cyan, pop(t, tApple, 0.42) * kC, { fs: 34, h: 72 });
      const x = 130;
      const w = 820;
      const y = 420;
      ctx.save();
      ctx.globalAlpha *= kC;
      card(x, y, w, 760, { r: 44, glow: acc, glowA: 0.35 });
      sans('SUHU UDARA SAAT HP DIPAKAI', x + w / 2, y + 62, 28, '#ffffff', { align: 'center', baseline: 'middle', alpha: 0.85, ls: 1.5 });
      // scale 20..45 C
      const sx = x + 90;
      const sw = w - 180;
      const sy = y + 470;
      const sh = 46;
      const X = (v) => sx + ((v - 20) / 25) * sw;
      const g = ctx.createLinearGradient(sx, 0, sx + sw, 0);
      g.addColorStop(0, '#3ddc97');
      g.addColorStop(0.55, '#ffd60a');
      g.addColorStop(0.6, '#ff9f0a');
      g.addColorStop(1, '#ff3b5c');
      rr(ctx, sx, sy, sw, sh, sh / 2);
      ctx.fillStyle = g;
      ctx.fill();
      for (let v = 20; v <= 45; v += 5) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fillRect(X(v) - 2, sy + sh + 10, 4, 14);
        sans(`${v}°`, X(v), sy + sh + 52, 26, '#ffffff', { align: 'center', baseline: 'middle', alpha: v === 35 ? 1 : 0.7, font: v === 35 ? `900 26px ${SANS}` : `700 26px ${SANS}` });
      }
      // the limit
      const k35 = pop(t, t35 - 0.05, 0.42);
      const lim = E.outCubic(prog(t, tSaran, t35));
      if (lim > 0) {
        ctx.save();
        ctx.globalAlpha *= lim;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(255,255,255,0.9)';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.moveTo(X(35), sy - 150);
        ctx.lineTo(X(35), sy + sh + 30);
        ctx.stroke();
        ctx.restore();
      }
      if (k35 > 0) {
        ctx.save();
        ctx.translate(X(35), sy - 190);
        ctx.scale(k35, k35);
        sans('35', -34, 0, 150, '#ffffff', { align: 'center', baseline: 'middle', font: `900 150px ${SANS}`, shadow: rgba(acc, 0.95), blur: 44 });
        sans('°C', 104, -14, 70, acc, { align: 'center', baseline: 'middle', font: `900 70px ${SANS}` });
        ctx.restore();
      }
      sans('BATAS', X(35), sy - 96, 24, '#ffffff', { align: 'center', baseline: 'middle', alpha: lim, ls: 2 });
      // the room: a needle that stays in the green
      const amb = lerp(27, 32, E.inOutCubic(prog(t, 118.4, 121.4)));
      const nx = X(amb);
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(255,255,255,0.8)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.moveTo(nx, sy - 8);
      ctx.lineTo(nx - 18, sy - 44);
      ctx.lineTo(nx + 18, sy - 44);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      sans('SUHU RUANGAN', sx, sy - 200, 22, '#ffffff', { baseline: 'middle', alpha: 0.75, ls: 1.5 });
      sans(`${Math.round(amb)}°C`, sx, sy - 150, 60, C.green, { baseline: 'middle', font: `900 60px ${SANS}` });
      ctx.restore();
      const kB = pop(t, tBawah + 0.15, 0.42) * kC;
      if (kB > 0) {
        ctx.save();
        ctx.translate(540, 1290);
        ctx.scale(kB, kB);
        G.badge(ctx, 0, -44, 'DI BAWAH 35°C', C.green, { align: 'center', fs: 40, h: 88, icon: 'check' });
        ctx.restore();
      }
    }

    // ---- 5D: the chip protects itself by slowing down
    if (t >= 121.97 && t < 130.3) {
      const kD = 1 - prog(t, 129.95, 130.25);
      iconPill('PENGAMAN', 850, 344, acc, pop(t, tPengaman - 0.05, 0.42) * kD, { icon: 'chip', fs: 34, h: 76 });
      const kC = pop(t, tTerlalu - 0.1, 0.45) * kD;
      if (kC > 0) {
        const x = 664;
        const w = 376;
        const y = 420;
        const slow = E.inOutCubic(prog(t, tTurunkan, tKecepatan + 0.6));
        ctx.save();
        ctx.translate(x + w / 2, y + 190);
        ctx.scale(kC, kC);
        ctx.translate(-(x + w / 2), -(y + 190));
        ctx.globalAlpha *= clamp(kC * 2);
        card(x, y, w, 380, { r: 36, glow: slow > 0.5 ? C.red : acc, glowA: 0.45 });
        sans('KECEPATAN PROSESOR', x + w / 2, y + 50, 26, '#ffffff', { align: 'center', baseline: 'middle', alpha: 0.85, ls: 1.5 });
        const pct = Math.round(lerp(100, 45, slow));
        sans(`${pct}`, x + w / 2 - 30, y + 150, 124, slow > 0.5 ? C.red : '#ffffff', { align: 'center', baseline: 'middle', font: `900 124px ${SANS}`, shadow: rgba(slow > 0.5 ? C.red : acc, 0.8), blur: 30 });
        sans('%', x + w / 2 + 96, y + 164, 56, slow > 0.5 ? C.red : acc, { align: 'center', baseline: 'middle', font: `900 56px ${SANS}` });
        meter(x + 34, y + 236, w - 68, 32, lerp(1, 0.45, slow), acc, { grad: ['#3ddc97', '#ffd60a', '#ff3b5c'] });
        sans('FPS', x + 34, y + 326, 26, '#ffffff', { baseline: 'middle', alpha: 0.85, ls: 1.5 });
        const fps = Math.round(lerp(60, 22, slow));
        sans(`${fps}`, x + w - 34, y + 326, 44, slow > 0.5 ? C.red : C.green, { baseline: 'middle', align: 'right', font: `900 44px ${SANS}` });
        ctx.restore();
      }
      tag('GAME', 'TERSENDAT', 850, 1000, C.red, pop(t, tSendat - 0.05, 0.42) * kD, { fs: 38, subFs: 34, maxW: 360 });
    }

    // ---- 5E: the usual triggers
    if (t >= 130.3 && t < 135.9) {
      const kE = 1 - prog(t, 135.5, 135.9);
      row(664, 384, 376, 150, 'game', 'MAIN GAME', 'SAMBIL DICAS', acc, pop(t, tMain, 0.42) * kE);
      row(664, 556, 376, 150, 'sun', 'DI RUANGAN', 'PANAS', C.orange, pop(t, tRuangan - 0.05, 0.42) * kE);
      row(664, 728, 376, 150, 'battery', 'BATERAI', 'SUDAH TUA', C.yellow, pop(t, tTua - 0.35, 0.42) * kE);
      const top = P(0, ST.baseY + ST.DIM.h / 2 + 0.05, 0);
      waves(top.x, top.y - 4, t, { alpha: prog(t, tDicas + 0.3, tDicas + 0.9) * kE, n: 4, gap: 52, h: 70, lw: 7 });
    }

    // ---- 5F: warning signs
    if (t >= 135.9) {
      if (t > tGembung - 0.2) {
        const h = P(...sw.position.toArray());
        const g = ctx.createRadialGradient(h.x, h.y, 60, h.x, h.y, 330);
        g.addColorStop(0, rgba(C.red, 0.5 * kSw));
        g.addColorStop(1, rgba(C.red, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(h.x, h.y, 330, 0, TAU);
        ctx.fill();
        callout('MENGGEMBUNG', 736, 700, h.x + 30, h.y - 50, C.red, prog(t, tGembung, tGembung + 0.3), { from: 'bottom', h: 60, fs: 28 });
      }
      const k1 = pop(t, tBerhenti - 0.05, 0.42) * (1 - prog(t, tBawa - 0.2, tBawa + 0.05));
      if (k1 > 0) {
        ctx.save();
        ctx.translate(540, 352);
        ctx.scale(k1, k1);
        G.badge(ctx, 0, -44, 'BERHENTI PAKAI', C.red, { align: 'center', fs: 40, h: 88, icon: 'no' });
        ctx.restore();
      }
      const k2 = pop(t, tBawa - 0.05, 0.42);
      if (k2 > 0) {
        ctx.save();
        ctx.translate(540, 352);
        ctx.scale(k2, k2);
        G.badge(ctx, 0, -44, 'BAWA KE TEMPAT SERVIS', C.green, { align: 'center', fs: 38, h: 88, icon: 'wrench' });
        ctx.restore();
      }
    }
  };

  return [block('c5s1', 'c5s6', [CH.c5.start + 0.25, CH.c5.end - 0.3], { plain: true }, draw)];
}
