// Chapter 5 — why it is still banned: the risk is small but the stakes are large (hundreds of people),
// and the simpler reason — you should hear the safety briefing instead of hunting for signal.
export function c5(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, chip, callout, disp, mono, sans, panel, waves, link, verdict, badge, ico, row, seats, rgba, glow, G, TAU, measure, W, H } = K;
  const { M, A, baseM, DIM } = ST;
  const ch = K.CH.c5;
  const acc = ch.accent;
  const ev = K.ev;
  const RED = '#ff5d73';
  const AMB = '#ffc53d';
  const tDilarang = wt('c5s1', 'dilarang');
  const tRisikonya = wt('c5s1', 'risikonya');
  const tKecil = wt('c5s1', 'kecil');
  const tTaruhannya = wt('c5s1', 'taruhannya');
  const tBesar = wt('c5s1', 'besar');
  const tRisiko = wt('c5s2', 'risiko');
  const tSekecil = wt('c5s2', 'sekecil');
  const tRatusan = wt('c5s2', 'ratusan');
  const tOrang = wt('c5s2', 'orang');
  const tSederhana = wt('c5s3', 'sederhana');
  const tMendengar = wt('c5s3', 'mendengar');
  const tPengumuman = wt('c5s3', 'pengumuman');
  const tTidak2 = wt('c5s3', 'tidak');
  const tMencari = wt('c5s3', 'mencari');
  const tAktifkan = wt('c5s4', 'aktifkan');
  const tMode = wt('c5s4', 'mode');
  const tWiFi = wt('c5s4', 'WiFi');
  const A0 = ch.start;
  const B0 = s0('c5s2') - 0.35;
  const C0 = s0('c5s3') - 0.35;
  const D0 = s0('c5s4') - 0.35;
  const D1 = ch.end + 0.6;

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('pop', tDilarang, { gain: 0.8 });
  ev('tick', tKecil, { gain: 0.7 });
  ev('thud', tBesar, { gain: 0.8 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('pop', tRisiko, { gain: 0.6 });
  for (let i = 0; i < 8; i++) ev('keypop', tRatusan + i * 0.07, { p: i * 2, gain: 0.55 });
  ev('ding', tOrang, { gain: 0.7 });
  ev('whoosh', C0, { gain: 0.7 });
  ev('pop', tSederhana, { gain: 0.6 });
  ev('chime', tMendengar, { gain: 0.7 });
  ev('error', tTidak2 + 0.1, { gain: 0.5 });
  ev('whoosh', D0, { gain: 0.7 });
  ev('click', tMode, { gain: 0.9 });
  ev('click', tWiFi, { p: 3, gain: 0.9 });
  ev('chime', tWiFi + 0.3, { gain: 0.6 });

  // ------------------------------------------------------------ A: small risk, big stakes
  function plane(t, o = {}) {
    ST.begin({ phone: false, plane: true });
    const u = prog(t, A0, D1);
    A.position.set(lerp(-0.6, 0.5, u) + 0.1 * Math.sin(t * 0.6), (o.y ?? 4.2) + 0.08 * Math.sin(t * 0.9), 0);
    A.rotation.set(-0.03, Math.PI / 2 - 0.3 + (o.yaw ?? 0), -0.08);
    A.scale.setScalar(o.scale ?? 0.42);
    A.userData.update(t, 1);
    const c = cam(t, [
      [A0, { c: [0, o.cy ?? 2.6, 0], yaw: 0.03, pitch: 0.1, dist: o.dist ?? 24.5 }],
      [D1, { c: [0, o.cy ?? 2.6, 0], yaw: 0.1, pitch: 0.11, dist: (o.dist ?? 24.5) - 1 }],
    ]);
    K.draw3d(ST.root, c, { floor: false, shadow: 0, alpha: o.alpha ?? 1 });
  }

  function shotA(t) {
    plane(t, { y: 4.5, cy: 2.9, scale: 0.55 });
    kick('JADI KENAPA', 540, 372, acc, rise(t, s0('c5s1') + 0.05, 0.5), { size: 26, align: 'center' });
    head([['Masih dilarang?', acc]], 540, 468, prog(t, tDilarang - 0.5, tDilarang + 0.3), { size: 84, align: 'center' });
    // the balance: a small weight against a large one
    const cx = 540;
    const py = 880;
    const tilt = lerp(0, 0.2, E.inOutCubic(prog(t, tBesar - 0.35, tBesar + 0.25))) - 0.06 * E.outCubic(prog(t, tKecil - 0.2, tKecil + 0.3)) * (1 - prog(t, tBesar - 0.35, tBesar));
    const k0 = prog(t, tRisikonya - 0.5, tRisikonya + 0.2);
    ctx.save();
    ctx.globalAlpha *= clamp(k0 * 2.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, py);
    ctx.lineTo(cx, py + 300);
    ctx.moveTo(cx - 110, py + 300);
    ctx.lineTo(cx + 110, py + 300);
    ctx.stroke();
    ctx.translate(cx, py);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-370, 0);
    ctx.lineTo(370, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, TAU);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    const pan = (sx, r, col, label, sub, k, big) => {
      if (k <= 0) return;
      const e = E.outBack(clamp(k));
      ctx.save();
      ctx.translate(sx * 370, 0);
      ctx.rotate(-tilt);
      ctx.globalAlpha *= clamp(k * 2.4);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-r, 150);
      ctx.moveTo(0, 0);
      ctx.lineTo(r, 150);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 150 - r * 0.62, r * e, 0, TAU);
      ctx.fillStyle = rgba(col, 0.2);
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.stroke();
      if (big) G.icon(ctx, 'users', 0, 150 - r * 0.62, r * 0.9, col, 5);
      ctx.restore();
      // labels stay upright
      ctx.save();
      ctx.translate(sx * 370, 0);
      ctx.rotate(-tilt);
      ctx.globalAlpha *= clamp(k * 2.4);
      disp(label, 0, 232, big ? 40 : 34, C.ink, { align: 'center', weight: 800, shadow: 'rgba(0,0,0,0.8)', blur: 14 });
      mono(sub, 0, 270, 22, col, { align: 'center', ls: 3 });
      ctx.restore();
    };
    pan(-1, 50, C.green, 'Risiko kecil', 'KECIL', prog(t, tKecil - 0.25, tKecil + 0.25), false);
    pan(1, 104, AMB, 'Taruhan besar', 'BESAR', prog(t, tTaruhannya - 0.1, tTaruhannya + 0.4), true);
    ctx.restore();
  }

  // ------------------------------------------------------------ B: hundreds of people
  function shotB(t) {
    plane(t, { y: 4.25, cy: 2.9, scale: 0.55 });
    kick('TIDAK ADA YANG MAU', 64, 336, acc, rise(t, s0('c5s2') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['Risiko sekecil', C.ink],
        ['apa pun.', acc],
      ],
      64,
      420,
      prog(t, tRisiko - 0.6, tRisiko + 0.3),
      { size: 60, lh: 64 },
    );
    const cols = 12;
    const rows = 15;
    const dx = 46;
    const dy = 31;
    const x0 = 540 - ((cols - 1) * dx) / 2;
    const y0 = 760;
    const k = prog(t, tRatusan - 0.3, tOrang + 0.5);
    const kp = prog(t, B0 + 0.2, B0 + 0.9);
    ctx.save();
    ctx.globalAlpha *= clamp(kp * 2.2);
    panel(230, 700, 620, 600, { r: 40 });
    mono('KABIN PENUMPANG', 270, 752, 22, C.dim, { ls: 3 });
    ctx.restore();
    seats(x0, y0 + 30, cols, rows, k, acc, { dx, dy, r: 12 });
    const kn = prog(t, tRatusan - 0.2, tRatusan + 0.3);
    if (kn > 0) {
      const n = Math.round(G.count(t, tRatusan - 0.2, 1.2, 0, 180));
      ctx.save();
      ctx.globalAlpha *= clamp(kn * 2.4);
      const nw = measure(String(n), 800, 64, K.DISPLAY, -1.9);
      num(n, 808 - nw, 766, 64, acc, { shadow: true });
      mono('ORANG', 808, 800, 20, C.dim, { align: 'right', ls: 3 });
      ctx.restore();
    }
    if (kp > 0) chip('RISIKO KECIL', 270, 1250, C.green, prog(t, tSekecil - 0.2, tSekecil + 0.3), { size: 22 });
  }

  // ------------------------------------------------------------ C: hear the briefing, don't hunt for signal
  function shotC(t) {
    ST.begin({ phone: true });
    M.userData.setScreen((g, w, h) => ST.uiSearch(g, w, h, t));
    M.position.set(-0.95, baseM, 0);
    M.rotation.set(0, 0.36 + 0.04 * Math.sin(t * 0.8), 0);
    const c = cam(t, [
      [C0, { c: [0.25, 1.5, 0], yaw: 0.0, pitch: 0.06, dist: 14.4 }],
      [D0, { c: [0.25, 1.5, 0], yaw: 0.05, pitch: 0.07, dist: 13.9 }],
    ]);
    K.draw3d(ST.root, c);
    kick('ALASAN LEBIH SEDERHANA', 64, 372, acc, rise(t, s0('c5s3') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['Agar kamu', C.ink],
        ['mendengar.', acc],
      ],
      64,
      462,
      prog(t, tMendengar - 0.6, tMendengar + 0.3),
      { size: 66, lh: 72 },
    );
    // the announcement
    const ka = prog(t, tPengumuman - 0.3, tPengumuman + 0.4);
    if (ka > 0) {
      const e = E.outExpo(ka);
      ctx.save();
      ctx.globalAlpha *= clamp(ka * 2.4);
      ctx.translate((1 - e) * 70, 0);
      panel(440, 620, 580, 300, { r: 36, glow: rgba(acc, 0.6), glowA: 0.35 });
      badge('speaker', 530, 730, 48, E.outBack(ka), acc, { fill: rgba(acc, 0.12), lw: 3 });
      waves(580, 730, 0, t * 1.4, acc, { n: 4, r0: 22, gap: 24, spread: 0.55, lw: 5 });
      disp('Pengumuman', 620, 842, 44, C.ink, { weight: 800 });
      disp('keselamatan', 620, 892, 44, acc, { weight: 800 });
      ctx.restore();
    }
    const ke = prog(t, tMendengar - 0.1, tMendengar + 0.4);
    if (ke > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ke * 2.4);
      ctx.translate((1 - E.outExpo(ke)) * 70, 0);
      panel(440, 950, 580, 150, { r: 32 });
      badge('ear', 530, 1025, 42, E.outBack(ke), C.green, { fill: rgba(C.green, 0.12), lw: 3 });
      disp('Mendengar', 610, 1038, 46, C.ink, { weight: 800 });
      ctx.restore();
      verdict('check', 950, 1025, 30, t, tMendengar + 0.3, C.green);
    }
    // the phone, busy hunting for signal
    const side = P(...ST.at(M, DIM.w / 2, 0.1, DIM.d / 2));
    const ks = prog(t, tTidak2 - 0.1, tTidak2 + 0.5);
    if (ks > 0 && side.vis) {
      callout('Sibuk mencari sinyal', side.x, side.y, 450, 1236, RED, ks, { sub: 'TIDAK MENDENGAR', right: false, size: 32 });
      verdict('cross', side.x, side.y, 28, t, tMencari, RED);
    }
  }

  // ------------------------------------------------------------ D: the safest routine
  function shotD(t) {
    ST.begin({ phone: true });
    const on = E.inOutCubic(prog(t, tMode - 0.2, tMode + 0.1));
    const wf = E.inOutCubic(prog(t, tWiFi - 0.2, tWiFi + 0.1));
    M.userData.setScreen((g, w, h) => ST.uiMode(g, w, h, { on, rows: [1 - on, wf, 1 - on, 1] }));
    M.position.set(-0.9, baseM, 0);
    M.rotation.set(0, 0.32 + 0.04 * Math.sin(t * 0.8), 0);
    const c = cam(t, [
      [D0, { c: [0.25, 1.5, 0], yaw: 0.0, pitch: 0.06, dist: 14.4 }],
      [D1, { c: [0.25, 1.5, 0], yaw: 0.05, pitch: 0.07, dist: 13.9 }],
    ]);
    K.draw3d(ST.root, c);
    kick('CARA PALING AMAN', 64, 372, acc, rise(t, s0('c5s4') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['Caranya', C.ink],
        ['tetap sama.', acc],
      ],
      64,
      462,
      prog(t, tAktifkan - 0.6, tAktifkan + 0.3),
      { size: 66, lh: 72 },
    );
    row(440, 700, 580, { icon: 'plane', title: 'Mode pesawat', sub: 'Aktifkan sebelum lepas landas', color: '#ff9f0a', on, onColor: '#ff9f0a', k: prog(t, tAktifkan - 0.2, tAktifkan + 0.4), h: 136, tag: '1' });
    row(440, 870, 580, { icon: 'wifi', title: 'WiFi', sub: 'Nyalakan jika perlu', color: C.green, on: wf, onColor: C.green, k: prog(t, tWiFi - 0.9, tWiFi - 0.3), h: 136, tag: '2' });
    const kv = prog(t, tWiFi + 0.3, tWiFi + 0.9);
    if (kv > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kv * 2.4);
      ctx.translate((1 - E.outExpo(kv)) * 60, 0);
      panel(440, 1010, 580, 250, { r: 36, glow: rgba(C.green, 0.6), glowA: 0.35 });
      badge('shield', 540, 1135, 52, E.outBack(kv), C.green, { fill: rgba(C.green, 0.12), lw: 3 });
      disp('Paling aman', 620, 1122, 46, C.ink, { weight: 800 });
      mono('RISIKO KECIL', 622, 1166, 22, C.green, { ls: 3 });
      ctx.restore();
      verdict('check', 950, 1135, 32, t, tWiFi + 0.6, C.green);
    }
    K.sweep(K.corners(M, DIM.w, DIM.h, DIM.d), prog(t, tWiFi + 0.9, tWiFi + 1.8), { r: DIM.r, h: DIM.h, alpha: 0.3 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, D1 + 1, () => shotD(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
