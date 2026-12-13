// Chapter 4 — the three engineering reasons: water and dust resistance (IP68), space, and materials
// (glass and metal: premium, wireless charging passes through glass but not metal, and glass is rigid).
import { stacks } from './diag.js';

export function c4(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, span, shot, cam, head, kick, callout, disp, mono, sans, num, chip, ico, badge, verdict, timer, meter, dim, pulse, panel, measure, outlineNum, sweep, corners, hash, TAU } = K;
  const { M, R, objs, baseM, baseR, DIM, RDIM } = ST;
  const ch = K.CH.c4;
  const acc = ch.accent;
  const ev = K.ev;
  const t1 = s0('c4s1');
  const t2 = s0('c4s2');
  const t3 = s0('c4s3');
  const t4 = s0('c4s4');
  const t5 = s0('c4s5');
  const t6 = s0('c4s6');
  const t7 = s0('c4s7');
  const t8 = s0('c4s8');
  const tAir = wt('c4s1', 'tahan');
  const tDebu1 = wt('c4s1', 'debu');
  const tGaris = wt('c4s2', 'garis');
  const tLem = wt('c4s2', 'lem');
  const tIP = wt('c4s3', 'IP68');
  const tDebu = wt('c4s3', 'debu');
  const tRendam = wt('c4s3', 'tahan');
  const tDepth = wt('c4s3', '1,5 m');
  const tMin = wt('c4s3', '30 menit');
  const tCert = wt('c4s4', 'bersertifikat');
  const tRuang = wt('c4s5', 'ruang');
  const tRumah = wt('c4s5', 'rumah');
  const tPlastik = wt('c4s5', 'plastik');
  const tMm = wt('c4s5', 'milimeter');
  const tTipis = wt('c4s6', 'tipis');
  const tBesar = wt('c4s6', 'besar');
  const tBoth = wt('c4s6', 'keduanya');
  const tMaterial = wt('c4s7', 'material');
  const tKaca = wt('c4s7', 'Kaca');
  const tLogam = wt('c4s7', 'logam');
  const tPremium = wt('c4s7', 'premium');
  const tTembus = wt('c4s7', 'ditembus');
  const tNirkabel = wt('c4s7', 'nirkabel');
  const tLogam2 = wt('c4s7', 'Logam', 1);
  const tKaku = wt('c4s8', 'kaku');
  const tBuka = wt('c4s8', 'dibuka-tutup');
  const A0 = ch.start;
  const B0 = t2 - 0.3;
  const C0 = t3 - 0.3;
  const D0 = t4 - 0.3;
  const E0 = t5 - 0.3;
  const F0 = t6 - 0.3;
  const G0 = t7 - 0.3;
  const H0 = t8 - 0.3;
  const H1 = ch.end + 0.3;
  const lock = (g, w, h) => ST.uiLock(g, w, h);
  const pr = (p) => P(p[0], p[1], p[2]);
  const ORD = ['PERTAMA', 'KEDUA', 'KETIGA'];

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('pop', tAir, { gain: 0.7 });
  ev('pop', tDebu1, { gain: 0.6 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('ding', tGaris, { gain: 0.7 });
  ev('whoosh', C0, { gain: 0.7 });
  ev('pop', tIP, { gain: 0.8 });
  ev('pop', tDebu, { gain: 0.6 });
  ev('pop', tRendam, { gain: 0.6 });
  ev('tick', tDepth, { gain: 0.8 });
  ev('tick', tMin, { gain: 0.8 });
  ev('whoosh', D0, { gain: 0.7 });
  for (let i = 0; i < 5; i++) ev('keypop', tCert - 0.5 + i * 0.1, { p: i * 2, gain: 0.6 });
  ev('whoosh', E0, { gain: 0.7 });
  ev('pop', tRuang, { gain: 0.7 });
  for (let i = 0; i < 5; i++) ev('tick', tRumah + 0.1 + i * 0.12, { gain: 0.5 });
  for (let i = 0; i < 8; i++) ev('tick', tMm + i * 0.09, { p: i, gain: 0.5 });
  ev('whoosh', F0, { gain: 0.7 });
  ev('pop', tTipis, { gain: 0.7 });
  ev('pop', tBesar, { gain: 0.7 });
  ev('ding', tBoth, { gain: 0.7 });
  ev('whoosh', G0, { gain: 0.7 });
  ev('pop', tMaterial, { gain: 0.7 });
  ev('pop', tKaca, { gain: 0.6 });
  ev('pop', tLogam, { gain: 0.6 });
  ev('chime', tPremium, { gain: 0.6 });
  ev('whoosh', tTembus - 0.5, { gain: 0.7 });
  ev('ding', tNirkabel, { gain: 0.6 });
  ev('thud', tLogam2 + 0.3, { gain: 0.7 });
  ev('error', tLogam2 + 0.45, { gain: 0.6 });
  ev('whoosh', H0, { gain: 0.7 });
  ev('pop', tKaku, { gain: 0.6 });
  ev('error', tBuka + 0.2, { gain: 0.6 });

  /** Title card for a numbered reason. */
  function reasonCard(t, n, lines, t0, y = 560) {
    const k = prog(t, t0, t0 + 0.9);
    kick(`ALASAN ${ORD[n - 1]}`, 64, y - 96, acc, rise(t, t0 + 0.1, 0.5));
    outlineNum('0' + n, 60, y + 96, 190, acc, k);
    head(lines, 64, y + 220, prog(t, t0 + 0.3, t0 + 1.1), { size: 78, lh: 82 });
  }

  /** Water beading and running down the glass. */
  function drops(t, t0, n = 24) {
    const k = prog(t, t0, t0 + 0.7);
    if (k <= 0) return;
    const z = DIM.d / 2 + 0.003;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const x = (hash(i * 7.7 + 1.3) - 0.5) * (DIM.w - 0.2);
      const speed = 0.1 + hash(i * 1.9) * 0.26;
      const y = 1.12 - (((t - t0) * speed + hash(i * 3.1 + 0.7) * 2.2) % 2.2);
      const p = pr(ST.at(M, x, y, z));
      const r = 4 + hash(i * 5.3) * 6;
      ctx.globalAlpha = k * (0.45 + 0.4 * hash(i * 2.3));
      const g = ctx.createLinearGradient(p.x, p.y - r * 3, p.x, p.y);
      g.addColorStop(0, 'rgba(160,215,255,0)');
      g.addColorStop(1, 'rgba(160,215,255,0.5)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - r * 0.35, p.y - r * 3.4, r * 0.7, r * 3.4);
      ctx.fillStyle = 'rgba(200,235,255,0.8)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, r * 0.78, r, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(p.x - r * 0.25, p.y - r * 0.35, r * 0.24, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  /** Wireless charging waves: arcs leaving a centre along a direction. */
  function waves(t, t0, o) {
    const k = prog(t, t0, t0 + 0.5);
    if (k <= 0) return;
    const a = Math.atan2(o.dy, o.dx);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = o.color;
    for (let i = 0; i < 5; i++) {
      const ph = ((t - t0) * 0.6 + i / 5) % 1;
      const r = lerp(o.r0, o.rMax, ph);
      if (r > o.rStop) continue;
      const passed = r > o.rThrough ? 0.5 : 1;
      ctx.globalAlpha = k * Math.min(1, ph * 6) * (1 - ph * 0.55) * (o.alpha ?? 0.9) * passed;
      ctx.shadowColor = o.color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(o.cx, o.cy, r, a - 0.42, a + 0.42);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------ A: reason 1
  function shotA(t) {
    ST.begin();
    M.userData.setScreen(lock);
    M.position.set(0.74, baseM, 0);
    M.rotation.y = lerp(0.5, 0.2, E.inOutCubic(prog(t, A0, B0)));
    const c = cam(t, [
      [A0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 12.9 }],
      [B0, { c: [0, 1.4, 0], yaw: -0.03, pitch: 0.07, dist: 12.4 }],
    ]);
    K.draw3d(ST.root, c);
    drops(t, tAir - 0.1);
    reasonCard(t, 1, [['Tahan air', C.ink], ['dan debu', acc]], Math.max(t1, A0 + 1.45));
    const k = prog(t, tDebu1 - 0.1, tDebu1 + 0.4);
    if (k > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2);
      badge('dust', 96, 940, 34, E.outBack(clamp(k)), C.ink);
      disp('Debu', 150, 956, 44, C.ink, { shadow: 'rgba(0,0,0,0.7)', blur: 14, sy: 3 });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ B: one line of glue
  function shotB(t) {
    ST.begin();
    M.userData.setScreen(lock);
    const L = M.userData.L;
    M.position.set(-0.42, baseM, 0);
    M.rotation.y = Math.PI + 0.5;
    const k = E.inOutCubic(prog(t, B0 - 0.1, B0 + 0.9));
    M.userData.liftBack(k * 0.8);
    L.back.position.x = -1.3 * k;
    const gl = E.outCubic(prog(t, tGaris - 0.5, tGaris + 0.2)) * (0.75 + 0.25 * Math.sin(t * 7));
    M.userData.P.gasket.material.emissive = [0.35 * gl, 0.9 * gl, 1.0 * gl];
    const c = cam(t, [
      [B0, { c: [0, 1.36, 0], yaw: 0.0, pitch: 0.2, dist: 13.0 }],
      [C0, { c: [0, 1.36, 0], yaw: 0.05, pitch: 0.22, dist: 12.4 }],
    ]);
    K.draw3d(ST.root, c);
    const a = pr(ST.at(M, -0.56, -0.62, -0.056));
    pulse(a.x, a.y, t, tGaris, acc, { r0: 12, r1: 150, life: 0.8 });
    callout('Satu garis lem', a.x, a.y, 520, 1280, acc, prog(t, tGaris - 0.2, tGaris + 0.4), { sub: 'DI SEKELILING HP', size: 44, right: false });
    // water and dust stop at the line
    const n = 16;
    for (let i = 0; i < n; i++) {
      const t0 = tLem - 0.6 + hash(i * 3.3) * 2.4;
      const ph = ((t - t0) * 0.8) % 1;
      if (t < t0) continue;
      const yy = lerp(-1.0, 1.0, hash(i * 9.1));
      const base = pr(ST.at(M, -0.6, yy, -0.056));
      const reach = ph < 0.55 ? E.inQuad(ph / 0.55) : 1 - E.outQuad((ph - 0.55) / 0.45) * 0.5;
      const x = base.x + lerp(190 + hash(i) * 60, 10, reach);
      const y = base.y - 34 * (ph > 0.55 ? Math.sin(((ph - 0.55) / 0.45) * Math.PI) : 0);
      ctx.save();
      ctx.globalAlpha *= Math.min(1, (t - t0) * 4) * (ph < 0.9 ? 1 : (1 - ph) * 10) * 0.9;
      if (i % 2) {
        ctx.fillStyle = C.cyan;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = '#d9b98a';
        ctx.fillRect(x - 4, y - 4, 8, 8);
      }
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ C: IP68
  function shotC(t) {
    ST.begin();
    M.userData.setScreen(lock);
    M.position.set(0.78, baseM, 0);
    M.rotation.y = lerp(0.45, -0.25, E.inOutCubic(prog(t, C0, D0)));
    const c = cam(t, [
      [C0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.05, dist: 12.9 }],
      [D0, { c: [0, 1.4, 0], yaw: -0.03, pitch: 0.06, dist: 12.4 }],
    ]);
    K.draw3d(ST.root, c);
    // the tank: water surface, body, bubbles
    const x0 = 548;
    const x1 = 1020;
    const top = 520;
    const bottom = 1310;
    const kw = prog(t, C0 + 0.1, C0 + 0.8);
    ctx.save();
    ctx.globalAlpha *= kw;
    const g = ctx.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, 'rgba(90,170,255,0.30)');
    g.addColorStop(1, 'rgba(20,70,190,0.46)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x0, bottom);
    ctx.lineTo(x0, top);
    for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, top + Math.sin(x * 0.03 + t * 2.4) * 5 + Math.sin(x * 0.011 - t * 1.3) * 4);
    ctx.lineTo(x1, bottom);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(170,220,255,0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 12) {
      const y = top + Math.sin(x * 0.03 + t * 2.4) * 5 + Math.sin(x * 0.011 - t * 1.3) * 4;
      if (x === x0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(170,220,255,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x0, top - 36, x1 - x0, bottom - top + 36);
    for (let i = 0; i < 22; i++) {
      const ph = ((t - C0) * (0.16 + hash(i * 4.1) * 0.2) + hash(i * 1.7)) % 1;
      const bx = lerp(x0 + 30, x1 - 30, hash(i * 6.3));
      const by = lerp(bottom - 20, top + 20, ph);
      const br = 3 + hash(i * 2.9) * 6;
      ctx.strokeStyle = `rgba(210,238,255,${0.55 * (1 - ph * 0.5)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(bx + Math.sin(t * 3 + i) * 5, by, br, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    // depth and duration
    dim(x0 - 34, top, x0 - 34, bottom, '1,5 m', acc, prog(t, tDepth - 0.2, tDepth + 0.4), { size: 28, dx: -4 });
    const kT = prog(t, tMin - 0.2, tMin + 0.4);
    if (kT > 0) {
      const left = 1 - E.inOutQuad(prog(t, tMin, tMin + 2.2)) * 0.0;
      timer(884, 420, 62, left, '30', 'MENIT', acc, kT);
    }
    // left column
    kick('STANDAR', 64, 500, acc, rise(t, t3 + 0.05, 0.5));
    num('IP68', 60, 650, 150, C.ink, { weight: 800 });
    const row = (y, icon, text, t0, color) => {
      const k = prog(t, t0 - 0.15, t0 + 0.4);
      if (k <= 0) return;
      const e = E.outExpo(k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.2);
      badge(icon, 92 + (1 - e) * -24, y, 30, 1, color);
      disp(text, 142 + (1 - e) * -24, y + 13, 36, C.ink, { weight: 700, shadow: 'rgba(0,0,0,0.7)', blur: 14, sy: 3 });
      ctx.restore();
    };
    row(770, 'dust', 'Debu tidak masuk', tDebu, C.ink);
    row(860, 'drop', 'Tahan direndam', tRendam, acc);
  }

  // ------------------------------------------------------------ D: flagship certification
  function shotD(t) {
    ST.begin();
    M.userData.setScreen(lock);
    M.position.set(0.74, baseM, 0);
    M.rotation.y = lerp(-0.5, 0.1, E.inOutCubic(prog(t, D0, E0)));
    const c = cam(t, [
      [D0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 12.9 }],
      [E0, { c: [0, 1.4, 0], yaw: 0.03, pitch: 0.07, dist: 12.4 }],
    ]);
    K.draw3d(ST.root, c);
    kick('KELAS ATAS', 64, 500, acc, rise(t, t4 + 0.05, 0.5));
    head([['Hampir semua', C.ink], ['bersertifikat', acc]], 64, 590, prog(t, t4 + 0.2, t4 + 1.1), { size: 60, lh: 66 });
    // a row of phones, each ticked
    for (let i = 0; i < 5; i++) {
      const t0 = tCert - 0.5 + i * 0.1;
      const k = prog(t, t0, t0 + 0.35);
      if (k <= 0) continue;
      const x = 96 + i * 78;
      const y = 760;
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 3;
      K.rr(ctx, x - 22, y - 40, 44, 80, 10);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();
      verdict('check', x + 18, y + 34, 15, t, t0 + 0.05, C.green);
      ctx.restore();
    }
    chip('IP68', 64, 880, acc, prog(t, tCert, tCert + 0.4), { size: 30 });
    sans('Debu rapat · tahan rendam', 190, 889, 28, C.dim, { weight: 500 });
  }

  // ------------------------------------------------------------ E: reason 2, the stack morphs
  function shotE(t) {
    if (t < tRumah - 0.5) {
      // the sealed phone stays on stage while the reason is named
      ST.begin();
      M.userData.setScreen(lock);
      M.position.set(0.74, baseM, 0);
      M.rotation.y = 0.1;
      const c = cam(t, [[E0, { c: [0, 1.4, 0], yaw: 0.03, pitch: 0.07, dist: 12.4 }]]);
      K.draw3d(ST.root, c, { alpha: 1 - prog(t, tRumah - 0.8, tRumah - 0.5) });
      reasonCard(t, 2, [['Ruang', acc]], t5, 560);
      return;
    }
    const morph = E.inOutCubic(prog(t, tRumah - 0.1, tPlastik + 0.5));
    const info = stacks(K, { k: prog(t, tRumah - 0.5, tRumah + 0.6), x: 100, y: 560, w: 280, gapX: 180, scale: 2.05, morph, hi: 1 - morph, cell: prog(t, tMm - 0.2, tMm + 0.3) });
    if (!info) return;
    const [a, b] = info;
    kick('IRISAN MELINTANG', 64, 404, acc, rise(t, tRumah - 0.3, 0.5));
    // the millimetres that are now free
    const kr = prog(t, tMm - 0.2, tMm + 0.9);
    if (kr > 0) {
      const x = b.x + b.w + 46;
      const n = 26;
      ctx.save();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 2;
      ctx.globalAlpha *= clamp(kr * 2);
      for (let i = 0; i <= n; i++) {
        const kk = clamp(kr * n * 1.2 - i);
        if (kk <= 0) break;
        const y = lerp(b.y0, b.y1, i / n);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (i % 5 === 0 ? 26 : 14) * kk, y);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x, b.y0);
      ctx.lineTo(x, lerp(b.y0, b.y1, clamp(kr)));
      ctx.stroke();
      ctx.restore();
      chip('SETIAP MILIMETER', x + 4, b.y1 + 46, acc, prog(t, tMm + 0.2, tMm + 0.7), { align: 'center', size: 22 });
    }
    void a;
  }

  // ------------------------------------------------------------ F: thinner, or a bigger battery
  function shotF(t) {
    ST.begin();
    M.userData.setScreen(lock);
    R.userData.setScreen((g, w, h) => ST.uiRetro(g, w, h));
    R.visible = true;
    R.position.set(-0.8, baseR, 0);
    M.position.set(0.8, baseM, 0);
    const turn = E.inOutCubic(prog(t, F0, F0 + 1.0));
    R.rotation.y = lerp(0.5, 1.12, turn);
    M.rotation.y = lerp(0.5, 1.12, turn);
    const c = cam(t, [
      [F0, { c: [0, 1.0, 0], yaw: 0.0, pitch: 0.06, dist: 13.0 }],
      [H0, { c: [0, 1.0, 0], yaw: -0.04, pitch: 0.07, dist: 12.5 }],
    ]);
    K.draw3d(ST.root, c);
    const kd = prog(t, tTipis - 0.3, tTipis + 0.4);
    const a1 = pr(ST.at(M, -DIM.w / 2, 0.75, DIM.d / 2));
    const a2 = pr(ST.at(M, -DIM.w / 2, 0.75, -DIM.d / 2));
    dim(a1.x, a1.y, a2.x, a2.y, 'Tipis', acc, kd, { size: 26, dy: -44 });
    const b1 = pr(ST.at(R, RDIM.w / 2, -0.75, RDIM.d / 2));
    const b2 = pr(ST.at(R, RDIM.w / 2, -0.75, -RDIM.d / 2));
    dim(b1.x, b1.y, b2.x, b2.y, 'Tebal', C.amber, kd, { size: 26, dy: 44 });
    mono('DULU', 300, 318, 24, C.amber, { align: 'center', ls: 5, alpha: clamp(kd * 2) });
    mono('SEKARANG', 780, 318, 24, acc, { align: 'center', ls: 5, alpha: clamp(kd * 2) });
    // capacity bars
    const kb = prog(t, tBesar - 0.4, tBesar + 0.6);
    if (kb > 0) {
      const grow = E.outCubic(prog(t, tBesar - 0.3, tBesar + 0.5));
      ctx.save();
      ctx.globalAlpha *= clamp(kb * 2);
      mono('2800 mAh', 196, 1196, 22, C.amber, { align: 'right', ls: 2 });
      meter(216, 1178, 300, 24, 0.56 * grow, C.amber);
      mono('5000 mAh', 196, 1250, 22, acc, { align: 'right', ls: 2 });
      meter(216, 1232, 300, 24, 1.0 * grow, acc);
      ctx.restore();
    }
    const kk = prog(t, tBoth - 0.15, tBoth + 0.4);
    if (kk > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2);
      verdict('check', 600, 1216, 24, t, tBoth - 0.1, C.green);
      disp('Kadang keduanya', 642, 1230, 36, C.ink, { shadow: 'rgba(0,0,0,0.7)', blur: 14, sy: 3 });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ G: reason 3, glass and metal
  function shotG(t) {
    ST.begin();
    M.userData.setScreen(lock);
    const L = M.userData.L;
    const kx = E.inOutCubic(prog(t, tTembus - 0.6, tTembus + 0.3));
    M.position.set(lerp(0.74, 0.7, kx), baseM, 0);
    M.rotation.y = lerp(Math.PI + 0.6, Math.PI / 2, kx);
    M.userData.explode(kx * 0.55);
    // charger on the left, facing the back of the phone
    const ch = objs.charger;
    const kch = E.outCubic(prog(t, tTembus - 0.5, tTembus + 0.3));
    if (kch > 0) {
      ch.visible = true;
      ch.rotation.set(0, Math.PI / 2, 0);
      ch.position.set(lerp(-3.0, -1.55, kch), baseM - 0.36, 0);
    }
    // metal plate slides in and blocks the field
    const kp = E.outCubic(prog(t, tLogam2 - 0.35, tLogam2 + 0.3));
    const pl = objs.plate;
    if (kp > 0) {
      pl.visible = true;
      pl.rotation.set(0, Math.PI / 2, 0);
      pl.position.set(-0.95, lerp(-0.8, baseM - 0.36, kp), 0);
    }
    // the coil lights up while it is being charged
    const charged = prog(t, tTembus + 0.3, tTembus + 0.9) * (1 - prog(t, tLogam2 + 0.1, tLogam2 + 0.5));
    const pulse1 = 0.7 + 0.3 * Math.sin(t * 9);
    for (const m of M.userData.P.coil.children) m.material.emissive = [1.0 * charged * pulse1, 0.5 * charged * pulse1, 0.12 * charged * pulse1];
    objs.charger.userData.led.material.emissive = kp > 0.6 ? K.lin('#ff5d73') : K.lin('#3ddc97');
    const c = cam(t, [
      [G0, { c: [0, 1.4, 0], yaw: 0.0, pitch: 0.06, dist: 12.9 }],
      [tTembus - 0.6, { c: [0, 1.4, 0], yaw: -0.03, pitch: 0.07, dist: 12.5 }],
      [tTembus + 0.5, { c: [0.1, 1.36, 0], yaw: -0.45, pitch: 0.12, dist: 15.4 }],
      [H0, { c: [0.1, 1.36, 0], yaw: -0.4, pitch: 0.13, dist: 15.0 }],
    ]);
    K.draw3d(ST.root, c);
    const out = 1 - prog(t, tTembus - 0.7, tTembus - 0.2);
    if (t < tTembus - 0.2) {
      sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, tPremium - 0.1, tPremium + 0.8), { r: DIM.r, h: DIM.h, alpha: 0.5 });
      let a = pr(ST.at(M, -0.15, 0.95, -0.066));
      callout('Kaca', a.x, a.y, 64, 470, acc, prog(t, tKaca - 0.2, tKaca + 0.4) * out, { sub: 'PUNGGUNG', size: 38, right: false });
      a = pr(ST.at(M, 0.6, -0.5, 0.0));
      callout('Logam', a.x, a.y, 64, 1300, acc, prog(t, tLogam - 0.2, tLogam + 0.4) * out, { sub: 'RANGKA', size: 38, right: false });
      const kp2 = prog(t, tPremium - 0.1, tPremium + 0.4);
      if (kp2 > 0) chip('PREMIUM', 64, 1090, acc, kp2, { size: 30 });
    } else {
      const q0 = pr(ST.at(ch, 0, 0, 0.05));
      const q1 = pr(ST.at(L.graph, 0, -0.36, -0.05));
      const dx = q1.x - q0.x;
      const dy = q1.y - q0.y;
      const dl = Math.hypot(dx, dy) || 1;
      const glassX = pr(ST.at(L.back, 0, -0.36, -0.066)).x;
      const plateX = pr(ST.at(pl, 0, 0, 0)).x;
      const rGlass = ((glassX - q0.x) / dx) * dl;
      const rPlate = ((plateX - q0.x) / dx) * dl;
      const stop = kp > 0.3 ? lerp(dl + 60, rPlate - 6, clamp((kp - 0.3) / 0.5)) : dl + 60;
      waves(t, tTembus - 0.1, { cx: q0.x, cy: q0.y, dx, dy, r0: 50, rMax: dl + 60, rStop: stop, rThrough: rGlass, color: C.green });
      const a = pr(ST.at(L.back, 0, 0.95, -0.066));
      callout('Kaca', a.x, a.y, 250, 440, acc, prog(t, tTembus + 0.2, tTembus + 0.7), { sub: 'DITEMBUS GELOMBANG', size: 34, right: false });
      const b = pr(ST.at(L.graph, 0, -1.02, -0.05));
      callout('Nirkabel', b.x, b.y, 420, 1320, C.green, prog(t, tNirkabel - 0.2, tNirkabel + 0.4), { sub: 'KUMPARAN PENGISI', size: 36, right: false });
      const d = pr(ST.at(ch, 0, -0.5, 0));
      callout('Pengisi daya', d.x, d.y, 40, 1320, C.ink, prog(t, tTembus + 0.1, tTembus + 0.6), { sub: 'TANPA KABEL', size: 34, right: false });
      if (kp > 0.5) {
        const e = pr(ST.at(pl, 0, 0.55, 0));
        verdict('cross', e.x, e.y, 34, t, tLogam2 + 0.4, C.red);
        callout('Logam', e.x + 6, e.y - 40, 640, 440, C.red, prog(t, tLogam2 + 0.1, tLogam2 + 0.6), { sub: 'TIDAK BISA DITEMBUS', size: 34, right: false });
      }
    }
    if (t < tKaca - 0.35) reasonCard(t, 3, [['Material', acc]], t7, 560);
  }

  // ------------------------------------------------------------ H: rigid glass cannot be a clip-on cover
  function shotH(t) {
    const k = prog(t, H0, H0 + 0.6);
    if (k <= 0) return;
    const flex = 0.5 + 0.5 * Math.sin((t - H0) * 3.2);
    const cols = [
      { x: 300, title: 'PLASTIK', sub: 'Lentur, bisa dilepas', color: C.amber, bend: 0.34 * flex, ok: true },
      { x: 780, title: 'KACA', sub: 'Kaku, tidak bisa', color: acc, bend: 0, ok: false },
    ];
    cols.forEach((col, ci) => {
      const kk = clamp(k * 1.6 - ci * 0.3);
      if (kk <= 0) return;
      const e = E.outExpo(kk);
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2);
      const y = 780;
      const w = 350;
      const h = 28;
      const bulge = col.bend * 190;
      ctx.translate(col.x, y + (1 - e) * 30);
      // the panel, seen edge-on, bending as it is clipped on
      ctx.lineCap = 'round';
      ctx.strokeStyle = col.color;
      ctx.lineWidth = h;
      ctx.shadowColor = K.rgba(col.color, 0.6);
      ctx.shadowBlur = 26;
      ctx.beginPath();
      ctx.moveTo(-w / 2, 0);
      ctx.quadraticCurveTo(0, -bulge * 2, w / 2, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;
      // clip teeth
      ctx.fillStyle = '#cfd4de';
      for (const sx of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sx * (w / 2 - 16), -h / 2 - 2);
        ctx.lineTo(sx * (w / 2 - 4), -h / 2 - 20);
        ctx.lineTo(sx * (w / 2 + 8), -h / 2 - 20);
        ctx.lineTo(sx * (w / 2 + 8), h / 2 + 2);
        ctx.lineTo(sx * (w / 2 - 16), h / 2 + 2);
        ctx.closePath();
        ctx.fill();
      }
      mono(col.title, 0, -190, 30, col.color, { align: 'center', ls: 6 });
      disp(col.sub, 0, 150, 38, C.ink, { align: 'center', shadow: 'rgba(0,0,0,0.7)', blur: 14, sy: 3 });
      ctx.restore();
      if (col.ok) verdict('check', col.x + 140, 588, 28, t, tKaku - 0.3, C.green);
      else verdict('cross', col.x + 140, 588, 28, t, tBuka + 0.15, C.red);
    });
    kick('TUTUP BUKA-TUTUP', 64, 430, acc, rise(t, H0 + 0.2, 0.5));
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.15, () => shotA(t), 0.2, 0.3);
    shot(t, B0 - 0.15, C0 + 0.15, () => shotB(t), 0.3, 0.3);
    shot(t, C0 - 0.15, D0 + 0.15, () => shotC(t), 0.3, 0.3);
    shot(t, D0 - 0.15, E0 + 0.15, () => shotD(t), 0.3, 0.3);
    shot(t, E0 - 0.15, F0 + 0.15, () => shotE(t), 0.3, 0.3);
    shot(t, F0 - 0.15, G0 + 0.15, () => shotF(t), 0.3, 0.3);
    shot(t, G0 - 0.15, H0 + 0.15, () => shotG(t), 0.3, 0.3);
    shot(t, H0 - 0.15, H1, () => shotH(t), 0.3, 0.3);
  }

  return { draw, over() {} };
}
