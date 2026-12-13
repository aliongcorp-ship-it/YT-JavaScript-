// Chapter 5 — the price of sealed batteries: cells age, replacement means heat and slow pulling,
// a punctured cell can burn, so people buy a new phone, and the EU is about to change the rules.
export function c5(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, span, shot, cam, head, kick, callout, disp, mono, sans, num, chip, ico, badge, verdict, timer, meter, dim, pulse, panel, measure, hash, TAU, SANS, DISPLAY, rr } = K;
  const { M, R, objs, baseM, baseR, DIM, RDIM } = ST;
  const ch = K.CH.c5;
  const acc = ch.accent;
  const ev = K.ev;
  const t1 = s0('c5s1');
  const t2 = s0('c5s2');
  const t3 = s0('c5s3');
  const t4 = s0('c5s4');
  const t5 = s0('c5s5');
  const t6 = s0('c5s6');
  const tLi = wt('c5s1', 'lithium-ion');
  const tMenua = wt('c5s1', 'menua');
  const tRatus = wt('c5s1', 'ratusan');
  const tTurun = wt('c5s1', 'turun');
  const tDua = wt('c5s2', 'dua');
  const tSekarang = wt('c5s2', 'Sekarang');
  const tDirekat = wt('c5s2', 'direkat');
  const tPanas = wt('c5s2', 'dipanaskan');
  const tTarik = wt('c5s2', 'ditarik');
  const tTusuk = wt('c5s3', 'tertusuk');
  const tTusuk2 = wt('c5s3', 'tertusuk', 1);
  const tBakar = wt('c5s3', 'terbakar');
  const tBaru = wt('c5s4', 'baru');
  const tPadahal = wt('c5s4', 'Padahal');
  const tRusak = wt('c5s4', 'rusak');
  const tUmur = wt('c5s5', 'umur');
  const tPendek = wt('c5s5', 'pendek');
  const tFeb = wt('c5s6', 'Februari 2027');
  const tUni = wt('c5s6', 'Uni');
  const tLepas = wt('c5s6', 'dilepas');
  const tSendiri = wt('c5s6', 'sendiri');
  const A0 = ch.start;
  const B0 = t2 - 0.3;
  const B2 = tSekarang - 0.3;
  const C0 = t3 - 0.3;
  const D0 = t4 - 0.3;
  const D2 = tPadahal - 0.3;
  const E0 = t5 - 0.3;
  const F0 = t6 - 0.3;
  const F1 = ch.end + 0.3;
  const pr = (p) => P(p[0], p[1], p[2]);

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('pop', tLi, { gain: 0.6 });
  ev('tick', tMenua, { gain: 0.7 });
  for (let i = 0; i < 10; i++) ev('tick', tRatus + i * 0.12, { p: i, gain: 0.45 });
  ev('error', tTurun + 0.5, { gain: 0.5 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('click', B0 + 0.5, { gain: 0.8 });
  ev('pop', B0 + 0.9, { gain: 0.7 });
  ev('ding', tDua + 1.1, { gain: 0.6 });
  ev('whoosh', B2, { gain: 0.7 });
  ev('pop', tDirekat, { gain: 0.6 });
  ev('whoosh', tPanas - 0.5, { gain: 0.6 });
  ev('pop', tPanas, { gain: 0.7 });
  ev('tick', tTarik, { gain: 0.8 });
  ev('whoosh', C0, { gain: 0.6 });
  ev('thud', tTusuk, { gain: 0.9 });
  ev('error', tTusuk + 0.1, { gain: 0.7 });
  ev('whoosh', tTusuk2 - 0.2, { gain: 0.6 });
  ev('error', tBakar, { gain: 0.8 });
  ev('whoosh', D0, { gain: 0.7 });
  ev('pop', tBaru, { gain: 0.7 });
  ev('whoosh', D2, { gain: 0.7 });
  ev('pop', D2 + 0.5, { gain: 0.6 });
  ev('pop', D2 + 0.8, { gain: 0.6 });
  ev('error', tRusak, { gain: 0.7 });
  ev('whoosh', E0, { gain: 0.7 });
  ev('pop', tUmur, { gain: 0.6 });
  ev('error', tPendek, { gain: 0.6 });
  ev('whoosh', F0, { gain: 0.7 });
  ev('chime', tFeb, { gain: 0.7 });
  ev('pop', tUni, { gain: 0.6 });
  ev('ding', tLepas, { gain: 0.7 });
  ev('ding', tSendiri, { gain: 0.7 });

  // ------------------------------------------------------------ screen UIs
  let lastPct = -1;
  function uiHealth(pct) {
    if (pct === lastPct) return;
    lastPct = pct;
    M.userData.setScreen((g, w, h) => {
      g.save();
      rr(g, 0, 0, w, h, 38);
      g.clip();
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#0b1226');
      bg.addColorStop(1, '#151d3c');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.font = `700 25px ${SANS}`;
      g.fillText('Kesehatan baterai', w / 2, 118);
      const bx = w / 2 - 92;
      const by = 196;
      const bw = 184;
      const bh = 300;
      g.strokeStyle = 'rgba(255,255,255,0.9)';
      g.lineWidth = 8;
      rr(g, bx, by, bw, bh, 28);
      g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.9)';
      rr(g, w / 2 - 26, by - 24, 52, 18, 6);
      g.fill();
      const col = pct > 90 ? '#3ddc97' : pct > 83 ? '#ffd60a' : '#ff9f0a';
      const fh = (bh - 30) * (pct / 100);
      g.fillStyle = col;
      rr(g, bx + 15, by + bh - 15 - fh, bw - 30, fh, 14);
      g.fill();
      g.fillStyle = '#ffffff';
      g.font = `800 88px ${DISPLAY}`;
      g.fillText(Math.round(pct) + '%', w / 2, 606);
      g.font = `600 22px ${SANS}`;
      g.fillStyle = 'rgba(255,255,255,0.68)';
      g.fillText('Kapasitas', w / 2, 672);
      g.restore();
    });
  }
  function uiWarn() {
    M.userData.setScreen((g, w, h) => {
      g.save();
      rr(g, 0, 0, w, h, 38);
      g.clip();
      const bg = g.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#2a0d14');
      bg.addColorStop(1, '#12070c');
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const bx = w / 2 - 92;
      const by = 236;
      const bw = 184;
      const bh = 300;
      g.strokeStyle = '#ff5d73';
      g.lineWidth = 8;
      rr(g, bx, by, bw, bh, 28);
      g.stroke();
      g.fillStyle = '#ff5d73';
      rr(g, w / 2 - 26, by - 24, 52, 18, 6);
      g.fill();
      rr(g, bx + 15, by + bh - 15 - 34, bw - 30, 34, 12);
      g.fill();
      g.fillStyle = '#ffffff';
      g.font = `800 50px ${DISPLAY}`;
      g.fillText('Baterai rusak', w / 2, 624);
      g.font = `600 23px ${SANS}`;
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.fillText('Tidak bisa dilepas', w / 2, 676);
      g.restore();
    });
  }

  // ------------------------------------------------------------ A: cells age
  function shotA(t) {
    ST.begin();
    M.position.set(0.74, baseM, 0);
    M.rotation.y = lerp(0.3, -0.2, E.inOutCubic(prog(t, A0, B0)));
    const drop = E.inOutCubic(prog(t, tTurun - 0.4, tTurun + 0.5));
    const pct = Math.round(lerp(100, 80, drop));
    uiHealth(pct);
    const c = cam(t, [
      [A0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 12.9 }],
      [B0, { c: [0, 1.4, 0], yaw: -0.03, pitch: 0.07, dist: 12.4 }],
    ]);
    K.draw3d(ST.root, c);
    const a = span(t, t1, tLi - 0.2, 0.4, 0.3);
    if (a > 0) {
      ctx.save();
      ctx.globalAlpha *= a;
      kick('KONSEKUENSI', 64, 500, acc, rise(t, t1 + 0.05, 0.5));
      head([['Ada', C.ink], ['harganya.', acc]], 64, 596, prog(t, t1 + 0.15, t1 + 1.0), { size: 74, lh: 78 });
      ctx.restore();
    }
    const b = span(t, tLi - 0.1, tRatus - 0.2, 0.4, 0.3);
    if (b > 0) {
      ctx.save();
      ctx.globalAlpha *= b;
      kick('BATERAI', 64, 500, acc, rise(t, tLi - 0.05, 0.5));
      head([['Lithium-ion', C.ink], ['pasti menua.', acc]], 64, 596, prog(t, tLi, tLi + 0.9), { size: 66, lh: 72 });
      ctx.restore();
    }
    const d = span(t, tRatus - 0.1, B0 + 0.2, 0.4, 0.3);
    if (d > 0) {
      ctx.save();
      ctx.globalAlpha *= d;
      kick('SETELAH', 64, 500, acc, rise(t, tRatus - 0.05, 0.5));
      const cyc = Math.round(500 * E.outCubic(prog(t, tRatus, tRatus + 1.4)));
      num(String(cyc), 60, 660, 150, C.ink, { weight: 800 });
      mono('KALI DICAS', 66, 716, 24, C.dim, { ls: 5 });
      const km = prog(t, tTurun - 0.5, tTurun);
      if (km > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(km * 2);
        mono('KAPASITAS', 66, 812, 22, C.dim, { ls: 5 });
        const col = pct > 90 ? C.green : pct > 83 ? C.yellow : C.orange;
        meter(66, 834, 380, 26, pct / 100, col);
        num(pct + '%', 66, 946, 84, col, { weight: 800 });
        ctx.restore();
      }
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ B1: it used to take two minutes
  function shotB1(t) {
    ST.begin({ retro: true });
    R.position.x = 0.45;
    R.rotation.set(0, Math.PI + 0.08 * Math.sin(t * 0.8), 0);
    R.userData.setScreen((g, w, h) => ST.uiRetro(g, w, h));
    const kc = E.outCubic(prog(t, B0 + 0.35, B0 + 0.75));
    R.userData.cover(kc * 0.5);
    R.userData.P.cover.position.x = -1.0 * kc;
    R.userData.P.cover.position.y = -0.3 * kc;
    R.userData.P.cover.rotation.z = 0.14 * kc;
    const kb = E.outCubic(prog(t, B0 + 0.7, B0 + 1.15));
    R.userData.battery(kb);
    R.userData.P.battery.position.x = -0.85 * kb;
    R.userData.P.battery.position.y = 0.4 * kb;
    R.userData.P.battery.rotation.z = 0.1 * kb;
    const c = cam(t, [
      [B0, { c: [0.25, 1.75, 0], yaw: 0.1, pitch: 0.08, dist: 15.4 }],
      [B2, { c: [0.25, 1.75, 0], yaw: 0.04, pitch: 0.09, dist: 15.0 }],
    ]);
    K.draw3d(ST.root, c);
    kick('DULU', 64, 500, acc, rise(t, t2 + 0.05, 0.5));
    head([['Urusan', C.ink], ['dua menit.', acc]], 64, 560, prog(t, tDua - 0.3, tDua + 0.6), { size: 60, lh: 64 });
    const left = 1 - E.inOutQuad(prog(t, tDua + 0.1, tDua + 1.3));
    const secs = Math.round(left * 120);
    timer(150, 790, 84, left, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 'MENIT', acc, prog(t, tDua - 0.1, tDua + 0.4));
  }

  // ------------------------------------------------------------ B2 + C: heat, pull slowly, puncture
  function shotB2(t) {
    ST.begin();
    const L = M.userData.L;
    M.position.set(0.1, baseM, 0);
    M.rotation.y = Math.PI + 0.62;
    const kopen = E.inOutCubic(prog(t, B2 - 0.2, B2 + 0.7));
    M.userData.liftBack(kopen * 0.9);
    L.back.position.x = -1.55 * kopen;
    L.back.position.y = 0.25 * kopen;
    for (const name of ['graph', 'vc']) {
      L[name].position.x = -1.55 * kopen;
      L[name].position.y = 0.25 * kopen;
      L[name].position.z = -0.56 * kopen;
    }
    // heat pad slides onto the cell, then away
    const pad = objs.pad;
    const kin = E.outCubic(prog(t, tPanas - 0.55, tPanas - 0.05));
    const kout = E.inOutCubic(prog(t, tTarik - 0.1, tTarik + 0.5));
    const hot = prog(t, tPanas - 0.1, tPanas + 0.5) * (1 - prog(t, tTarik - 0.2, tTarik + 0.4));
    if (kin > 0 && kout < 1) {
      pad.visible = true;
      const a = ST.at(M, lerp(-2.4, 0, kin) - 2.2 * kout, 0.06, -0.09);
      pad.position.set(a[0], a[1], a[2]);
      pad.rotation.set(0, Math.PI + 0.62, 0);
      pad.scale.setScalar(0.62);
    }
    M.userData.P.cell.material.emissive = [0.55 * hot, 0.16 * hot, 0.02 * hot];
    // the tab is pulled, slowly
    const kpull = E.inOutCubic(prog(t, tTarik - 0.05, C0 + 0.4)) * 0.62;
    M.userData.pullBattery(kpull);
    // the wrong move: a pick under the edge of the cell
    const pick = objs.pick;
    const kpick = E.outCubic(prog(t, tTarik - 0.3, tTarik + 0.2));
    const jab = E.inOutCubic(prog(t, tTusuk - 0.35, tTusuk));
    if (kpick > 0) {
      pick.visible = true;
      const tab = ST.at(M.userData.P.battery, 0, -0.965 - 0.075 - 0.45 * kpull, 0.03);
      const edge = ST.at(M.userData.P.battery, -0.52, -0.38, -0.01);
      const x = lerp(tab[0], edge[0] - 0.42 * (1 - jab) * 0.6, jab);
      const y = lerp(tab[1] - 0.42, edge[1] - 0.36, jab);
      const z = lerp(tab[2] + 0.02, edge[2] + 0.06, jab);
      pick.position.set(x, y, z);
      pick.rotation.set(0, Math.PI + 0.62, lerp(0, -0.5, jab));
    }
    // puncture: a dark hole, then heat
    const burn = prog(t, tTusuk2 - 0.2, tBakar + 0.3);
    const shake = t > tTusuk && t < tTusuk + 0.5 ? Math.sin((t - tTusuk) * 80) * 0.012 * (1 - (t - tTusuk) * 2) : 0;
    M.userData.P.battery.position.x = shake;
    M.userData.P.cell.material.emissive = [0.5 * hot + 0.5 * burn, 0.14 * hot + 0.1 * burn, 0.02 * hot + 0.01 * burn];
    const c = cam(t, [
      [B2, { c: [0.3, 1.3, 0], yaw: 0.0, pitch: 0.1, dist: 12.2 }],
      [tTarik, { c: [0.2, 1.2, 0], yaw: 0.05, pitch: 0.1, dist: 11.2 }],
      [C0 + 0.4, { c: [0.25, 1.16, 0], yaw: 0.1, pitch: 0.1, dist: 9.6 }],
      [D0, { c: [0.25, 1.16, 0], yaw: 0.16, pitch: 0.11, dist: 9.2 }],
    ]);
    K.draw3d(ST.root, c);
    // labels
    kick('SEKARANG', 64, 470, acc, rise(t, tSekarang, 0.5));
    const out = 1 - prog(t, C0 - 0.2, C0 + 0.1);
    let a = pr(ST.at(M.userData.P.battery, 0.3, -0.6, -0.03));
    callout('Direkat lem', a.x, a.y, 64, 1290, C.ink, prog(t, tDirekat - 0.15, tDirekat + 0.4) * (1 - prog(t, tPanas - 0.5, tPanas - 0.1)), { sub: 'DI BAWAH SEL', size: 36, right: false });
    a = pr(ST.at(pad, 0, 0.2, -0.05));
    callout('Panas', a.x, a.y, 620, 430, C.orange, prog(t, tPanas - 0.4, tPanas + 0.1) * (1 - prog(t, tTarik - 0.1, tTarik + 0.2)), { sub: 'LEMBUTKAN LEM', size: 38, right: false });
    a = pr(ST.at(M.userData.P.battery, 0, -1.2, 0.03));
    callout('Tarik pelan-pelan', a.x, a.y, 64, 1290, acc, prog(t, tTarik, tTarik + 0.5) * out, { sub: 'LEWAT TAB', size: 36, right: false });
    // puncture mark
    const hole = pr(ST.at(M.userData.P.battery, -0.5, -0.38, -0.03));
    const kh = prog(t, tTusuk - 0.02, tTusuk + 0.12);
    if (kh > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kh * 3);
      ctx.fillStyle = '#05060a';
      ctx.beginPath();
      ctx.ellipse(hole.x, hole.y, 9, 7, 0.4, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 3;
      ctx.shadowColor = C.red;
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.restore();
      pulse(hole.x, hole.y, t, tTusuk, C.red, { r0: 10, r1: 170, life: 0.7 });
      callout('Tertusuk', hole.x, hole.y, 700, 520, C.red, prog(t, tTusuk + 0.1, tTusuk + 0.6), { sub: 'SEL BATERAI', size: 42, right: false });
    }
    // it can burn
    const kb = prog(t, tBakar - 0.1, tBakar + 0.4);
    if (kb > 0) {
      const e = E.outBack(clamp(kb));
      ctx.save();
      ctx.translate(hole.x, hole.y - 74);
      ctx.scale(e, e);
      ctx.globalAlpha *= clamp(kb * 2);
      ctx.shadowColor = C.orange;
      ctx.shadowBlur = 40;
      ico('flame', 0, 0, 110, C.orange);
      ctx.shadowBlur = 0;
      ico('flame', 0, 8, 56, C.yellow);
      ctx.restore();
      pulse(hole.x, hole.y - 74, t, tBakar, C.orange, { r0: 30, r1: 230, life: 0.8 });
      chip('BAHAYA TERTUSUK', 64, 620, C.red, kb, { size: 30 });
    }
  }

  // ------------------------------------------------------------ D1: buy a new phone
  function shotD1(t) {
    ST.begin();
    uiWarn();
    M.position.set(0.74, baseM, 0);
    M.rotation.y = lerp(0.35, 0.0, E.inOutCubic(prog(t, D0, D2)));
    const c = cam(t, [
      [D0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 12.9 }],
      [D2, { c: [0, 1.4, 0], yaw: -0.03, pitch: 0.07, dist: 12.4 }],
    ]);
    K.draw3d(ST.root, c);
    kick('PILIHAN', 64, 500, acc, rise(t, t4 + 0.1, 0.5));
    head([['Beli HP', C.ink], ['baru.', acc]], 64, 596, prog(t, t4 + 0.5, t4 + 1.4), { size: 74, lh: 78 });
    // a boxed new phone
    const k = prog(t, tBaru - 0.2, tBaru + 0.4);
    if (k > 0) {
      const e = E.outBack(clamp(k));
      ctx.save();
      ctx.translate(250, 930);
      ctx.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e);
      ctx.globalAlpha *= clamp(k * 2);
      panel(-150, -110, 300, 220, { r: 26, glow: acc, glowA: 0.5 });
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 5;
      rr(ctx, -34, -72, 68, 124, 14);
      ctx.stroke();
      ctx.fillStyle = C.green;
      rr(ctx, -20, -38, 40, 56, 6);
      ctx.fill();
      mono('BARU', 0, 84, 26, acc, { align: 'center', ls: 8 });
      ctx.restore();
      K.arrow(ctx, 420, 930, 520, 930, C.ink, 5, 20, E.outCubic(clamp(k)));
    }
  }

  // ------------------------------------------------------------ D2: often only the battery is faulty
  function shotD2(t) {
    ST.begin();
    M.position.set(0.16, baseM, 0);
    M.rotation.y = Math.PI + 1.2 + 0.04 * Math.sin(t * 0.6);
    M.userData.explode(E.inOutCubic(prog(t, D2 - 0.2, D2 + 0.8)) * 0.7);
    const c = cam(t, [
      [D2, { c: [0.06, 1.4, 0], yaw: 0.0, pitch: 0.1, dist: 14.9 }],
      [E0, { c: [0.06, 1.4, 0], yaw: 0.04, pitch: 0.1, dist: 14.5 }],
    ]);
    K.draw3d(ST.root, c);
    kick('PADAHAL', 64, 440, acc, rise(t, tPadahal, 0.5));
    head([['Hanya baterai', C.ink], ['yang rusak.', acc]], 64, 530, prog(t, tPadahal + 0.1, tPadahal + 1.0), { size: 50, lh: 56 });
    const rows = [
      ['Layar', 'check', C.green, D2 + 0.5, ST.at(M.userData.L.disp, 0.1, -0.4, 0.07)],
      ['Kamera', 'check', C.green, D2 + 0.8, ST.at(M.userData.L.back, 0.3, 0.86, -0.07)],
      ['Baterai', 'cross', C.red, tRusak, ST.at(M.userData.P.battery, -0.2, -0.5, -0.03)],
    ];
    rows.forEach(([text, kind, col, t0, p], j) => {
      const y = 700 + j * 96;
      const k = prog(t, t0 - 0.1, t0 + 0.4);
      if (k <= 0) return;
      const e = E.outExpo(k);
      const q = pr(p);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.2);
      ctx.fillStyle = C.line;
      ctx.fillRect(64, y - 46, 280 * e, 1.5);
      verdict(kind, 92, y, 26, t, t0, col);
      disp(text, 142 + (1 - e) * 24, y + 18, 50, C.ink, { shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 });
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.globalAlpha *= 0.55;
      ctx.beginPath();
      ctx.moveTo(300, y);
      ctx.lineTo(lerp(300, q.x - 14, e), lerp(y, q.y, e));
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(q.x, q.y, 6, 0, TAU);
      ctx.fillStyle = col;
      ctx.fill();
      ctx.restore();
    });
  }

  // ------------------------------------------------------------ E: shorter useful life
  function shotE(t) {
    const k = prog(t, E0, E0 + 0.5);
    if (k <= 0) return;
    kick('AKIBATNYA', 64, 470, acc, rise(t, t5 + 0.05, 0.5));
    head([['Umur pakai', C.ink], ['lebih pendek.', acc]], 64, 566, prog(t, tUmur - 0.2, tUmur + 0.7), { size: 70, lh: 76 });
    const x0 = 100;
    const x1 = 980;
    const y = 930;
    const cut = lerp(x0 + 0.38 * (560 - x0), 560, E.outCubic(prog(t, tUmur + 0.1, tUmur + 1.0)));
    const rest = lerp(cut, x1, E.outCubic(prog(t, tPendek - 0.3, tPendek + 0.5)));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2);
    ctx.fillStyle = C.line;
    ctx.fillRect(x0, y + 150, x1 - x0, 2);
    for (let i = 0; i <= 8; i++) ctx.fillRect(x0 + ((x1 - x0) * i) / 8, y + 150, 2, i % 4 === 0 ? 18 : 10);
    mono('UMUR PAKAI', x0, y + 204, 22, C.dim, { ls: 5 });
    // battery bar
    mono('BATERAI', x0, y - 30, 22, C.amber, { ls: 5 });
    meter(x0, y - 14, cut - x0, 40, 1, C.amber);
    // phone bar: solid until the battery dies, wasted after
    mono('HP', x0, y + 62, 22, C.ink, { ls: 5 });
    meter(x0, y + 80, cut - x0, 40, 1, C.blue);
    if (rest > cut + 2) {
      ctx.save();
      ctx.globalAlpha *= 0.5;
      rr(ctx, cut + 6, y + 80, rest - cut - 6, 40, 20);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(cut, y + 80, rest - cut, 40);
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 5;
      for (let x = cut - 40; x < rest + 40; x += 22) {
        ctx.beginPath();
        ctx.moveTo(x, y + 124);
        ctx.lineTo(x + 44, y + 76);
        ctx.stroke();
      }
      ctx.restore();
      sans('Masih bagus, tapi ditinggal', (cut + x1) / 2, y + 146, 24, C.dim, { align: 'center', weight: 500, alpha: prog(t, tPendek + 0.2, tPendek + 0.6) });
    }
    // the cut
    const kc = prog(t, tPendek - 0.2, tPendek + 0.3);
    if (kc > 0) {
      ctx.globalAlpha *= clamp(kc * 2);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 5;
      ctx.shadowColor = C.red;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.moveTo(cut, y - 34);
      ctx.lineTo(cut, y + 134);
      ctx.stroke();
      ctx.shadowBlur = 0;
      mono('BATERAI HABIS', cut, y - 52, 22, C.red, { align: 'center', ls: 3 });
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ F: the EU rules
  function shotF(t) {
    ST.begin({ retro: true });
    R.rotation.set(0, Math.PI + 0.1 * Math.sin(t * 0.7), 0);
    R.userData.setScreen((g, w, h) => ST.uiRetro(g, w, h));
    R.position.set(0.55, baseR, 0);
    const kc = E.inOutCubic(prog(t, tLepas - 0.3, tLepas + 0.6));
    R.userData.cover(kc * 0.5);
    R.userData.P.cover.position.x = -0.78 * kc;
    R.userData.P.cover.position.y = -0.3 * kc;
    R.userData.P.cover.rotation.z = 0.06 * kc;
    const kb = E.inOutCubic(prog(t, tSendiri - 0.3, tSendiri + 0.5));
    R.userData.battery(kb * 0.8);
    const c = cam(t, [
      [F0, { c: [0.2, 1.33, 0], yaw: 0.0, pitch: 0.07, dist: 14.9 }],
      [F1, { c: [0.2, 1.33, 0], yaw: 0.04, pitch: 0.08, dist: 14.6 }],
    ]);
    K.draw3d(ST.root, c);
    kick('MULAI', 64, 470, acc, rise(t, t6 + 0.05, 0.5));
    num('Februari', 60, 590, 76, C.ink, { weight: 800 });
    num('2027', 60, 720, 150, acc, { weight: 800 });
    // EU emblem: a ring of twelve stars
    const ke = prog(t, tUni - 0.15, tUni + 0.4);
    if (ke > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ke * 2);
      const cx = 132;
      const cy = 850;
      const sc = 0.8 + 0.2 * E.outBack(clamp(ke));
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      rr(ctx, -68, -46, 136, 92, 12);
      ctx.fillStyle = '#1b3fa0';
      ctx.fill();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU - Math.PI / 2;
        ico('star', Math.cos(a) * 30, Math.sin(a) * 30, 13, '#ffd60a');
      }
      ctx.restore();
      disp('Uni Eropa', 222, 866, 50, C.ink, { shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 });
      sans('mewajibkan', 224, 910, 30, C.dim, { weight: 500 });
    }
    const kl = prog(t, tLepas - 0.15, tLepas + 0.4);
    if (kl > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kl * 2);
      verdict('check', 92, 1020, 26, t, tLepas - 0.1, C.green);
      disp('Baterai bisa dilepas', 142, 1034, 34, C.ink, { shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 });
      ctx.restore();
    }
    const ks = prog(t, tSendiri - 0.15, tSendiri + 0.4);
    if (ks > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ks * 2);
      verdict('check', 92, 1110, 26, t, tSendiri - 0.1, C.green);
      disp('Bisa diganti sendiri', 142, 1124, 34, C.ink, { shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 });
      ctx.restore();
    }
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.15, () => shotA(t), 0.2, 0.3);
    shot(t, B0 - 0.15, B2 + 0.15, () => shotB1(t), 0.3, 0.3);
    shot(t, B2 - 0.15, D0 + 0.15, () => shotB2(t), 0.3, 0.3);
    shot(t, D0 - 0.15, D2 + 0.15, () => shotD1(t), 0.3, 0.3);
    shot(t, D2 - 0.15, E0 + 0.15, () => shotD2(t), 0.3, 0.3);
    shot(t, E0 - 0.15, F0 + 0.15, () => shotE(t), 0.3, 0.3);
    shot(t, F0 - 0.15, F1, () => shotF(t), 0.3, 0.3);
  }

  return { draw, over() {} };
}
