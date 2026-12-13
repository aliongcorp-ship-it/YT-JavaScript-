// Chapter 3 — today: phones are smarter and quieter, one tower serves hundreds of them, research finds
// almost no interference; the one exception is 5G next to the radio altimeter band in the US.
export function c3(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, chip, callout, disp, mono, sans, panel, waves, link, gauge, verdict, badge, ico, row, rgba, glow, G, TAU, measure, W, H } = K;
  const { M, A, T, crowd, baseM, DIM } = ST;
  const ch = K.CH.c3;
  const acc = ch.accent;
  const ev = K.ev;
  const AMB = '#ffc53d';
  const RED = '#ff5d73';
  const tPintar = wt('c3s1', 'pintar');
  const tKecil = wt('c3s1', 'kecil');
  const tSatu = wt('c3s1', 'satu');
  const tRatusan = wt('c3s1', 'ratusan');
  const tRiset = s0('c3s2');
  const tHampir = wt('c3s2', 'hampir');
  const tGanggu = wt('c3s2', 'mengganggu');
  const tPengecualian = wt('c3s3', 'pengecualian');
  const tAS = wt('c3s3', 'Amerika');
  const t5G = wt('c3s3', '5G');
  const tFrek = wt('c3s3', 'frekuensi');
  const tBerdekatan = wt('c3s3', 'berdekatan');
  const tRadio = wt('c3s3', 'radio');
  const tAlat = wt('c3s3', 'alat');
  const tPerbarui = wt('c3s4', 'memperbarui');
  const t5Gb = wt('c3s4', '5G');
  const tDibatasi = wt('c3s4', 'dibatasi');
  const tBandara = wt('c3s4', 'bandara');
  const tRisikonya = wt('c3s5', 'risikonya');
  const tKecil2 = wt('c3s5', 'kecil');
  const A0 = ch.start;
  const B0 = tRiset - 0.35;
  const C0 = s0('c3s3') - 0.35;
  const C2 = tAS - 0.3;
  const D0 = s0('c3s4') - 0.35;
  const E0 = s0('c3s5') - 0.35;
  const E1 = ch.end + 0.6;
  const CROWD = [
    [-0.5, -2.9, 0.1],
    [0.45, -2.9, 0.05],
    [1.4, -2.9, 0],
    [2.35, -2.9, -0.1],
    [-0.1, -1.9, 0.1],
    [0.9, -1.9, 0.05],
    [1.9, -1.9, -0.05],
    [2.75, -1.9, -0.15],
    [2.3, -0.9, -0.2],
  ];

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('pop', tPintar, { gain: 0.7 });
  ev('pop', tKecil, { p: 5, gain: 0.6 });
  ev('keypop', tSatu, { gain: 0.7 });
  for (let i = 0; i < 6; i++) ev('keypop', tRatusan + 0.1 + i * 0.09, { p: i * 2, gain: 0.6 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('pop', tRiset + 0.5, { gain: 0.6 });
  ev('chime', tHampir, { gain: 0.7 });
  ev('whoosh', C0, { gain: 0.7 });
  ev('error', tPengecualian, { gain: 0.6 });
  ev('whoosh', C2, { gain: 0.7 });
  ev('pop', t5G, { gain: 0.7 });
  ev('pop', tRadio, { p: 4, gain: 0.7 });
  ev('error', tBerdekatan + 0.1, { gain: 0.6 });
  ev('ding', tAlat, { gain: 0.6 });
  ev('whoosh', D0, { gain: 0.7 });
  ev('click', tPerbarui, { gain: 0.8 });
  ev('click', tDibatasi, { gain: 0.8 });
  ev('whoosh', E0, { gain: 0.7 });
  ev('pop', tRisikonya, { gain: 0.6 });
  ev('chime', tKecil2, { gain: 0.7 });

  // ------------------------------------------------------------ A: smarter phones, one tower for hundreds
  function shotA(t) {
    ST.begin({ phone: true, towers: true });
    M.userData.setScreen((g, w, h) => ST.uiLock(g, w, h));
    M.position.set(-0.75, baseM, 0.5);
    M.rotation.set(0, 0.38 + 0.04 * Math.sin(t * 0.8), 0);
    const tw = T[2];
    T.forEach((o, i) => (o.visible = i === 2));
    tw.position.set(1.2, 0, -0.9);
    tw.scale.setScalar(1);
    tw.userData.update(t, 0.25);
    const kc = E.outExpo(prog(t, tSatu - 0.3, tSatu + 0.7));
    crowd.forEach((m, i) => {
      const [x, z, yaw] = CROWD[i];
      const k = E.outBack(clamp(prog(t, tSatu - 0.25 + i * 0.06, tSatu + 0.25 + i * 0.06)));
      m.visible = k > 0;
      m.position.set(x, lerp(-1.3, 0.14 + 1.26 * 0.45, k), z);
      m.rotation.set(0, yaw + 0.05 * Math.sin(t * 0.7 + i), 0);
      m.scale.setScalar(0.45);
    });
    const c = cam(t, [
      [A0, { c: [0.1, 1.55, 0], yaw: 0.0, pitch: 0.08, dist: 15.2 }],
      [tSatu - 0.3, { c: [0.1, 1.55, 0], yaw: 0.03, pitch: 0.08, dist: 14.8 }],
      [tSatu + 0.9, { c: [0.5, 1.55, -0.3], yaw: 0.06, pitch: 0.13, dist: 17.4 }],
      [B0, { c: [0.5, 1.55, -0.3], yaw: 0.1, pitch: 0.14, dist: 17.0 }],
    ]);
    K.draw3d(ST.root, c, { floor: { r0: 3.4, r1: 8.5 } });
    kick('SEKARANG', 64, 372, acc, rise(t, s0('c3s1') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['HP jauh', C.ink],
        ['lebih pintar.', acc],
      ],
      64,
      462,
      prog(t, tPintar - 0.5, tPintar + 0.4),
      { size: 66, lh: 72 },
    );
    // a much smaller signal
    const top = P(...ST.at(M, 0, DIM.h / 2, 0));
    const ks = prog(t, tKecil - 0.3, tKecil + 0.2) * (1 - prog(t, tSatu - 0.35, tSatu));
    if (ks > 0 && top.vis) {
      ctx.save();
      ctx.globalAlpha *= clamp(ks * 2);
      waves(top.x, top.y - 4, -Math.PI / 2, t * 1.2, C.cyan, { n: 3, r0: 12, gap: 15, spread: 0.6, lw: 4 });
      ctx.restore();
      callout('Sinyal kecil', top.x + 40, top.y + 30, top.x + 150, top.y + 86, C.cyan, prog(t, tKecil - 0.2, tKecil + 0.3), { sub: 'DAYA RENDAH', right: false, size: 32 });
    }
    // one tower, hundreds of phones
    const ant = P(...ST.at(tw, 0, 1.9 * 1.15, 0));
    if (kc > 0) {
      crowd.forEach((m, i) => {
        const tp = P(...ST.at(m, 0, DIM.h / 2 * 0.8, 0));
        link(ant.x, ant.y, tp.x, tp.y, acc, clamp(kc * 1.6 - i * 0.07), { ph: t * 0.8 + i * 0.13, dot: 20, alpha: 0.55, lw: 2 });
      });
      chip('1 MENARA', ant.x, ant.y - 76, acc, prog(t, tSatu, tSatu + 0.4), { align: 'center', size: 24 });
      const k = prog(t, tRatusan - 0.1, tRatusan + 1.2);
      if (k > 0) {
        const n = Math.round(G.count(t, tRatusan - 0.1, 1.1, 1, 300));
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        num(n, 716, 776, 104, acc, { shadow: true });
        disp('HP', 716 + measure(String(n), 800, 104, K.DISPLAY, -3.1) + 12, 776, 46, C.ink, { weight: 800, shadow: 'rgba(0,0,0,0.7)', blur: 16 });
        mono('SATU MENARA', 720, 818, 22, C.dim, { ls: 3 });
        ctx.restore();
      }
    }
  }

  // ------------------------------------------------------------ B: research — almost no interference
  function instrument(x, y, r, kind, t, k, color, ok) {
    if (k <= 0) return;
    const e = E.outBack(clamp(k));
    const spec = {
      ALT: { label: 'KETINGGIAN', val: '2.400', unit: 'M', a: -0.9 + 0.04 * Math.sin(t * 1.3) },
      HDG: { label: 'ARAH', val: '284', unit: '°', a: -0.4 + 0.03 * Math.sin(t * 0.9 + 1) },
      SPD: { label: 'KECEPATAN', val: '452', unit: 'KN', a: 0.5 + 0.03 * Math.sin(t * 1.1 + 2) },
    }[kind];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.8 + 0.2 * e, 0.8 + 0.2 * e);
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = 'rgba(7,10,20,0.95)';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = rgba(color, 0.85);
    ctx.stroke();
    ctx.lineCap = 'round';
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      const r0 = r * 0.78;
      const r1 = r * (i % 4 ? 0.84 : 0.9);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineWidth = i % 4 ? 2 : 3;
      ctx.strokeStyle = i % 4 ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.8)';
      ctx.stroke();
    }
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = r * 0.035;
    ctx.beginPath();
    ctx.moveTo(-Math.cos(spec.a) * r * 0.12, -Math.sin(spec.a) * r * 0.12);
    ctx.lineTo(Math.cos(spec.a) * r * 0.66, Math.sin(spec.a) * r * 0.66);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.08, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    disp(spec.val, 0, r * 0.46, r * 0.26, C.ink, { align: 'center', weight: 800 });
    mono(spec.unit, 0, r * 0.46 + r * 0.17, r * 0.1, color, { align: 'center', ls: 2 });
    mono(spec.label, 0, -r * 0.5, r * 0.095, C.dim, { align: 'center', ls: 2 });
    ctx.restore();
    if (ok > 0) verdict('check', x + r * 0.72, y - r * 0.72, r * 0.2, t, ok, C.green);
  }

  function shotB(t) {
    ST.begin({ phone: true });
    M.userData.setScreen((g, w, h) => ST.uiLock(g, w, h));
    M.position.set(-1.35, baseM, 0);
    M.rotation.set(0, 0.5 + 0.04 * Math.sin(t * 0.8), 0);
    const c = cam(t, [
      [B0, { c: [-0.15, 1.55, 0], yaw: 0.0, pitch: 0.06, dist: 14.2 }],
      [C0, { c: [-0.15, 1.55, 0], yaw: 0.05, pitch: 0.07, dist: 13.8 }],
    ]);
    K.draw3d(ST.root, c);
    kick('RISET', 64, 372, acc, rise(t, tRiset + 0.05, 0.5), { size: 26 });
    head(
      [
        ['Hampir tidak', C.ink],
        ['mengganggu navigasi.', acc],
      ],
      64,
      462,
      prog(t, tHampir - 0.5, tHampir + 0.4),
      { size: 62, lh: 68 },
    );
    // the cockpit instruments
    const kp = prog(t, tRiset + 0.2, tRiset + 0.9);
    ctx.save();
    ctx.globalAlpha *= clamp(kp * 2.2);
    panel(430, 620, 600, 700, { r: 44 });
    mono('INSTRUMEN KOKPIT', 470, 676, 22, C.dim, { ls: 3 });
    ctx.restore();
    instrument(640, 900, 168, 'ALT', t, prog(t, tRiset + 0.35, tRiset + 0.85), acc, tHampir + 0.1);
    instrument(850, 800, 104, 'HDG', t, prog(t, tRiset + 0.5, tRiset + 1.0), C.cyan, tHampir + 0.25);
    instrument(850, 1080, 104, 'SPD', t, prog(t, tRiset + 0.65, tRiset + 1.15), C.violet, tHampir + 0.4);
    // the phone's weak signal washes over the panel
    const top = P(...ST.at(M, 0, DIM.h * 0.3, 0));
    if (top.vis) {
      ctx.save();
      ctx.globalAlpha *= 0.8;
      waves(top.x + 40, top.y, -0.25, t * 1.2, C.cyan, { n: 4, r0: 40, gap: 46, spread: 0.5, lw: 4, alpha: 0.8 });
      ctx.restore();
    }
    const kv = prog(t, tGanggu - 0.1, tGanggu + 0.5);
    if (kv > 0) chip('HAMPIR TIDAK MENGGANGGU', 730, 1256, C.green, kv, { align: 'center', size: 24 });
  }

  // ------------------------------------------------------------ C: the exception — 5G next to the radio altimeter
  function sceneC(t, dim = 1, o = {}) {
    ST.begin({ phone: false, plane: true, towers: true });
    const u = prog(t, C0, E1);
    A.position.set(lerp(-2.2, 1.6, u), (o.y ?? 4.15) + 0.08 * Math.sin(t * 0.9), 0);
    A.rotation.set(0, Math.PI / 2, -0.06);
    A.scale.setScalar(o.scale ?? 0.4);
    A.userData.update(t, 1);
    const tw = T[1];
    T.forEach((ob, i) => (ob.visible = i === 1 && o.tower !== false));
    tw.position.set(-1.35, 0, 0.2);
    tw.scale.setScalar(1);
    tw.userData.update(t, 0.6);
    const c = cam(t, [
      [C0, { c: [0, 2.55, 0], yaw: 0.04, pitch: 0.1, dist: 24.5 }],
      [E1, { c: [0, 2.55, 0], yaw: 0.1, pitch: 0.11, dist: 23.5 }],
    ]);
    K.draw3d(ST.root, c, { floor: { r0: 4.2, r1: 9.5 }, shadow: 0.4, alpha: dim });
    return tw;
  }
  /** The radio altimeter's ranging beam and the tower's 5G waves. */
  function beams(t, tw, kAlt, k5G) {
    const pl = P(...ST.at(A, 0, -0.35, 0));
    const g0 = P(A.position.x, 0, A.position.z);
    if (kAlt > 0 && pl.vis && g0.vis) {
      ctx.save();
      ctx.globalAlpha *= clamp(kAlt * 2);
      const hw = 120 * kAlt;
      const gr = ctx.createLinearGradient(0, pl.y, 0, g0.y);
      gr.addColorStop(0, rgba(AMB, 0.55));
      gr.addColorStop(1, rgba(AMB, 0.05));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.moveTo(pl.x - 8, pl.y);
      ctx.lineTo(pl.x + 8, pl.y);
      ctx.lineTo(g0.x + hw, g0.y);
      ctx.lineTo(g0.x - hw, g0.y);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = AMB;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 12]);
      ctx.lineDashOffset = -t * 60;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(pl.x + s * 8, pl.y);
        ctx.lineTo(g0.x + s * hw, g0.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (let i = 1; i <= 4; i++) {
        const f = i / 5;
        const y = lerp(pl.y, g0.y, f);
        const w = lerp(8, hw, f);
        ctx.globalAlpha = clamp(kAlt * 2) * 0.8;
        ctx.beginPath();
        ctx.moveTo(g0.x - w, y);
        ctx.lineTo(g0.x + w, y);
        ctx.stroke();
      }
      ctx.restore();
    }
    const tp = P(...ST.at(tw, 0, 2.3, 0));
    if (k5G > 0 && tp.vis) {
      ctx.save();
      ctx.globalAlpha *= clamp(k5G * 2);
      waves(tp.x, tp.y, -Math.PI / 2, t * 1.8, acc, { n: 5, r0: 16, gap: 34, spread: 0.8, lw: 6 });
      ctx.restore();
    }
    return { pl, g0, tp };
  }

  function shotC1(t) {
    const tw = sceneC(t);
    const { pl, tp } = beams(t, tw, prog(t, C0 + 0.5, C0 + 1.3), prog(t, C0 + 0.8, C0 + 1.6));
    kick('TAPI', 540, 372, acc, rise(t, s0('c3s3') + 0.05, 0.5), { size: 26, align: 'center' });
    head(
      [
        ['Satu', C.ink],
        ['pengecualian.', acc],
      ],
      540,
      462,
      prog(t, tPengecualian - 0.5, tPengecualian + 0.3),
      { size: 76, lh: 80, align: 'center' },
    );
  }

  function spectrum(t) {
    const k = prog(t, C2 + 0.05, C2 + 0.7);
    if (k <= 0) return;
    const e = E.outExpo(k);
    const px = 60;
    const py = 596;
    const pw = 960;
    const ph = 716;
    const fx = (f) => px + 50 + ((f - 3.0) / 1.6) * (pw - 100);
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    ctx.translate(0, (1 - e) * 70);
    panel(px, py, pw, ph, { r: 44, glow: rgba(acc, 0.5), glowA: 0.3 });
    mono('SPEKTRUM FREKUENSI · AMERIKA SERIKAT', px + 50, py + 66, 22, C.dim, { ls: 3 });
    const by = py + 262;
    const bh = 140;
    const band = (f0, f1, col, kk, lines, sz) => {
      if (kk <= 0) return;
      const ee = E.outExpo(clamp(kk));
      const x0 = fx(f0);
      const x1 = lerp(x0, fx(f1), ee);
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2.4);
      ctx.shadowColor = col;
      ctx.shadowBlur = 30;
      K.rr(ctx, x0, by, x1 - x0, bh, 18);
      ctx.fillStyle = rgba(col, 0.22);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = col;
      ctx.lineWidth = 3;
      ctx.stroke();
      const cx = (fx(f0) + fx(f1)) / 2;
      lines.forEach((ln, i) => disp(ln, cx, by + bh / 2 + (i - (lines.length - 1) / 2) * sz * 1.02 + sz * 0.36, sz, C.ink, { align: 'center', weight: 800 }));
      ctx.restore();
    };
    band(3.7, 3.98, acc, prog(t, t5G - 0.2, t5G + 0.4), ['5G'], 76);
    band(4.2, 4.4, AMB, prog(t, tRadio - 0.2, tRadio + 0.4), ['RADIO', 'ALTIMETER'], 27);
    // the sources above the bands
    const k5 = prog(t, t5G - 0.1, t5G + 0.5);
    if (k5 > 0) {
      const x = (fx(3.7) + fx(3.98)) / 2;
      ctx.save();
      ctx.globalAlpha *= clamp(k5 * 2.4);
      ico('tower', x, by - 96, 110, acc, 7, 1);
      waves(x, by - 150, Math.PI / 2, t * 1.8, acc, { n: 3, r0: 14, gap: 22, spread: 0.7, lw: 5 });
      ctx.restore();
    }
    const ka = prog(t, tRadio - 0.1, tRadio + 0.5);
    if (ka > 0) {
      const x = (fx(4.2) + fx(4.4)) / 2;
      ctx.save();
      ctx.globalAlpha *= clamp(ka * 2.4);
      ico('plane', x, by - 118, 120, AMB, 7, 1);
      ctx.strokeStyle = AMB;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 10]);
      ctx.lineDashOffset = -t * 50;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + s * 6, by - 80);
        ctx.lineTo(x + s * 42, by - 8);
        ctx.stroke();
      }
      ctx.restore();
    }
    // the gap between them
    const kg = prog(t, tBerdekatan - 0.15, tBerdekatan + 0.4);
    if (kg > 0) {
      const xa = fx(3.98) + 6;
      const xb = fx(4.2) - 6;
      const y = by + bh + 28;
      ctx.save();
      ctx.globalAlpha *= clamp(kg * 2.4);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(xa, y - 12);
      ctx.lineTo(xa, y);
      ctx.lineTo(xb, y);
      ctx.lineTo(xb, y - 12);
      ctx.stroke();
      const w = measure('BERDEKATAN', 700, 24, K.MONO, 2) + 78;
      const cx = (xa + xb) / 2;
      K.rr(ctx, cx - w / 2, y + 14, w, 54, 27);
      ctx.fillStyle = 'rgba(255,93,115,0.16)';
      ctx.fill();
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2;
      ctx.stroke();
      G.icon(ctx, 'warn', cx - w / 2 + 34, y + 41, 28, RED, 4);
      mono('BERDEKATAN', cx + 16, y + 42, 24, RED, { align: 'center', baseline: 'middle', ls: 2 });
      ctx.restore();
    }
    // axis
    const kx = prog(t, tFrek - 0.3, tFrek + 0.3);
    if (kx > 0) {
      const y = by + bh + 112;
      ctx.save();
      ctx.globalAlpha *= clamp(kx * 2.4);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fillRect(px + 50, y, (pw - 100) * E.outCubic(kx), 2);
      for (const f of [3.0, 3.5, 4.0, 4.5]) {
        ctx.fillRect(fx(f) - 1, y - 8, 2, 16);
        mono(f.toFixed(1).replace('.', ','), fx(f), y + 40, 22, C.dim, { align: 'center', ls: 1 });
      }
      mono('GHZ', fx(4.6) + 8, y + 40, 22, C.dim, { align: 'right', ls: 1 });
      ctx.restore();
    }
    // what the altimeter does
    const kk = prog(t, tAlat - 0.15, tAlat + 0.5);
    if (kk > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kk * 2.4);
      ctx.translate((1 - E.outExpo(kk)) * 40, 0);
      badge('radio', px + 96, py + ph - 74, 34, E.outBack(kk), AMB, { fill: rgba(AMB, 0.12) });
      disp('Alat ukur ketinggian', px + 150, py + ph - 84, 40, C.ink, { weight: 700 });
      mono('RADIO ALTIMETER', px + 150, py + ph - 44, 22, AMB, { ls: 3 });
      ctx.restore();
    }
    ctx.restore();
  }

  function shotC2(t) {
    kick('DI AMERIKA SERIKAT', 64, 372, acc, rise(t, tAS + 0.05, 0.5), { size: 26 });
    head(
      [
        ['5G dan radio altimeter', C.ink],
        ['berdekatan.', acc],
      ],
      64,
      452,
      prog(t, t5G - 0.5, t5G + 0.3),
      { size: 58, lh: 64 },
    );
    spectrum(t);
  }

  // ------------------------------------------------------------ D: two fixes
  function shotD(t) {
    ST.begin({ phone: false });
    kick('KARENA ITU', 64, 372, acc, rise(t, s0('c3s4') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['Dua langkah', C.ink],
        ['pembaruan.', acc],
      ],
      64,
      462,
      prog(t, s0('c3s4') + 0.6, s0('c3s4') + 1.4),
      { size: 66, lh: 72 },
    );
    // map: the airport zone and the towers outside it
    const cx = 540;
    const cy = 770;
    const km = prog(t, D0 + 0.2, D0 + 1.0);
    ctx.save();
    ctx.globalAlpha *= clamp(km * 2.2);
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 330);
    rg.addColorStop(0, rgba(acc, 0.16));
    rg.addColorStop(1, rgba(acc, 0));
    ctx.fillStyle = rg;
    ctx.fillRect(cx - 330, cy - 330, 660, 660);
    ctx.strokeStyle = rgba(acc, 0.9);
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 12]);
    ctx.lineDashOffset = -t * 26;
    ctx.beginPath();
    ctx.arc(cx, cy, 228 * E.outCubic(km), 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    // runway
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.32);
    K.rr(ctx, -200, -15, 400, 30, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 18]);
    ctx.beginPath();
    ctx.moveTo(-180, 0);
    ctx.lineTo(180, 0);
    ctx.stroke();
    ctx.restore();
    // the aircraft on approach with its altimeter beam
    const ap = E.outCubic(prog(t, D0 + 0.3, D0 + 2.2));
    ctx.save();
    ctx.translate(lerp(cx + 250, cx + 36, ap), lerp(cy - 130, cy - 18, ap));
    ctx.rotate(-0.32 - Math.PI / 2 + Math.PI);
    ico('plane', 0, 0, 92, C.ink, 7, 1);
    ctx.restore();
    mono('ZONA BANDARA', cx, cy + 262, 22, acc, { align: 'center', ls: 4 });
    ctx.restore();
    // 5G towers outside the zone
    const kz = prog(t, t5Gb - 0.3, t5Gb + 0.4);
    if (kz > 0) {
      const tws = [
        [150, 930],
        [930, 930],
        [930, 610],
      ];
      tws.forEach(([x, y], i) => {
        const k = clamp(kz * 1.5 - i * 0.2);
        if (k <= 0) return;
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        badge('tower', x, y, 40 * E.outBack(k), k, acc, { fill: rgba(acc, 0.12), lw: 3 });
        waves(x, y - 44, -Math.PI / 2, t * 1.6 + i * 0.3, acc, { n: 3, r0: 12, gap: 20, spread: 0.75, lw: 4 });
        ctx.restore();
      });
    }
    // the two steps
    row(70, 1128, 940, { icon: 'radio', title: 'Altimeter diperbarui', sub: 'Maskapai diminta mengganti alat lama', color: AMB, on: prog(t, tPerbarui, tPerbarui + 0.3), onColor: C.green, k: prog(t, tPerbarui - 0.5, tPerbarui + 0.1), h: 118, tag: '1' });
    row(70, 1262, 940, { icon: 'tower', title: '5G dibatasi', sub: 'Dibatasi di sekitar bandara', color: acc, on: prog(t, tDibatasi, tDibatasi + 0.3), onColor: C.green, k: prog(t, t5Gb - 0.5, t5Gb + 0.1), h: 118, tag: '2' });
  }

  // ------------------------------------------------------------ E: the risk is real but small
  function shotE(t) {
    sceneC(t, 0.3, { y: 3.78, scale: 0.36, tower: false });
    kick('JADI', 540, 372, acc, rise(t, s0('c3s5') + 0.05, 0.5), { size: 26, align: 'center' });
    head(
      [
        ['Risikonya ada,', C.ink],
        ['tapi kecil.', acc],
      ],
      540,
      462,
      prog(t, tRisikonya - 0.4, tRisikonya + 0.4),
      { size: 70, lh: 76, align: 'center' },
    );
    const kg = prog(t, E0 + 0.3, E0 + 1.0);
    const f = lerp(0.72, 0.1, E.inOutCubic(prog(t, tKecil2 - 0.5, tKecil2 + 0.3)));
    const col = f > 0.4 ? AMB : C.green;
    gauge(540, 1000, 236, f, col, kg, { label: f > 0.4 ? 'ADA' : 'KECIL', sub: 'RISIKO' });
    if (kg > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kg * 2.2);
      mono('0', 262, 1210, 26, C.dim, { align: 'center' });
      mono('100', 818, 1210, 26, C.dim, { align: 'center' });
      ctx.restore();
    }
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, C2 + 0.2, () => shotC1(t), 0.35, 0.35);
    shot(t, C2 - 0.2, D0 + 0.2, () => shotC2(t), 0.35, 0.35);
    shot(t, D0 - 0.2, E0 + 0.2, () => shotD(t), 0.35, 0.35);
    shot(t, E0 - 0.2, E1 + 1, () => shotE(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
