// Chapter 4 — what airplane mode actually switches off: every transmitter (cellular, WiFi, Bluetooth),
// but not GPS, which only receives; in-flight WiFi comes from satellites or a ground network.
export function c4(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, chip, callout, disp, mono, sans, panel, waves, link, verdict, badge, ico, row, rgba, glow, G, TAU, measure, W, H } = K;
  const { M, A, SAT, T, baseM, DIM } = ST;
  const ch = K.CH.c4;
  const acc = ch.accent;
  const ev = K.ev;
  const RED = '#ff5d73';
  const tSeluler = wt('c4s1', 'seluler');
  const tWiFi = wt('c4s1', 'WiFi');
  const tBT = wt('c4s1', 'Bluetooth');
  const tGPS = wt('c4s2', 'GPS');
  const tMenerima = wt('c4s2', 'menerima');
  const tTidak2 = wt('c4s2', 'tidak', 1);
  const tMemancarkan = wt('c4s2', 'memancarkan');
  const tMenyalakan = wt('c4s3', 'menyalakan');
  const tWiFi2 = wt('c4s3', 'WiFi');
  const tInternet = wt('c4s3', 'Internet');
  const tSatelit = wt('c4s3', 'satelit');
  const tDarat = wt('c4s3', 'darat');
  const tBukan = wt('c4s3', 'bukan');
  const tMenara = wt('c4s3', 'menara');
  const tTidak3 = wt('c4s4', 'tidak');
  const tHanya = wt('c4s4', 'hanya');
  const tPemancarnya = wt('c4s4', 'pemancarnya');
  const A0 = ch.start;
  const B0 = s0('c4s2') - 0.35;
  const C0 = s0('c4s3') - 0.35;
  const D0 = s0('c4s4') - 0.35;
  const D1 = ch.end + 0.6;
  const ROWS = [
    ['cell', 'Seluler', 'Jaringan seluler', C.cyan, tSeluler],
    ['wifi', 'WiFi', 'Jaringan lokal', C.green, tWiFi],
    ['bt', 'Bluetooth', 'Perangkat dekat', C.blue, tBT],
  ];

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('click', tSeluler, { gain: 0.8 });
  ev('click', tWiFi, { p: 2, gain: 0.8 });
  ev('click', tBT, { p: 4, gain: 0.8 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('chime', tGPS, { gain: 0.7 });
  ev('ding', tMenerima, { gain: 0.6 });
  ev('error', tTidak2, { gain: 0.6 });
  ev('whoosh', C0, { gain: 0.7 });
  ev('click', tWiFi2, { gain: 0.8 });
  ev('pop', tSatelit, { gain: 0.7 });
  ev('pop', tDarat, { p: 3, gain: 0.7 });
  ev('error', tBukan + 0.1, { gain: 0.6 });
  ev('whoosh', D0, { gain: 0.7 });
  ev('chime', tTidak3 + 0.2, { gain: 0.6 });
  ev('thud', tHanya + 0.1, { gain: 0.6 });
  ev('ding', tPemancarnya, { gain: 0.7 });

  // ------------------------------------------------------------ A: every transmitter goes dark
  function shotA(t) {
    ST.begin({ phone: true });
    const sw = [tSeluler, tWiFi, tBT].map((tw) => 1 - E.inOutCubic(prog(t, tw - 0.12, tw + 0.2)));
    M.userData.setScreen((g, w, h) => ST.uiMode(g, w, h, { on: 1, rows: [sw[0], sw[1], sw[2], 1] }));
    M.position.set(-0.85, baseM, 0);
    M.rotation.set(0, 0.3 + 0.04 * Math.sin(t * 0.8), 0);
    const c = cam(t, [
      [A0, { c: [0.25, 1.5, 0], yaw: 0.0, pitch: 0.06, dist: 14.6 }],
      [B0, { c: [0.25, 1.5, 0], yaw: 0.05, pitch: 0.07, dist: 14.0 }],
    ]);
    K.draw3d(ST.root, c);
    kick('MODE PESAWAT', 64, 372, acc, rise(t, s0('c4s1') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['Semua pemancar', C.ink],
        ['dimatikan.', acc],
      ],
      64,
      462,
      prog(t, tSeluler - 1.1, tSeluler - 0.2),
      { size: 66, lh: 72 },
    );
    // the three signals leaving the phone, each cut at its word
    const top = P(...ST.at(M, 0, DIM.h / 2, 0));
    ROWS.forEach(([, , , col, tw], i) => {
      const k = prog(t, A0 + 0.4 + i * 0.15, A0 + 0.9 + i * 0.15) * (1 - prog(t, tw - 0.15, tw + 0.1));
      if (k <= 0 || !top.vis) return;
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2);
      waves(top.x - 60 + i * 60, top.y - 4, -Math.PI / 2, t * 1.5 + i * 0.37, col, { n: 3, r0: 16, gap: 22 + i * 3, spread: 0.6, lw: 5 });
      ctx.restore();
    });
    ROWS.forEach(([icon, title, sub, col, tw], i) => {
      const on = sw[i];
      row(440, 650 + i * 150, 580, { icon, title, sub, color: on > 0.5 ? col : 'rgba(255,255,255,0.45)', on, onColor: C.green, k: prog(t, A0 + 0.35 + i * 0.14, A0 + 0.9 + i * 0.14), h: 124, tag: on > 0.5 ? 'ON' : 'OFF' });
      const y = 650 + i * 150;
      if (on < 0.5) G.burst(ctx, 440 + 580 - 80, y, t - tw, RED, { n: 12, r: 84, life: 0.45, s: 6 });
    });
  }

  // ------------------------------------------------------------ B: GPS stays on — it only receives
  function shotB(t) {
    ST.begin({ phone: true, sat: true });
    M.userData.setScreen((g, w, h) => ST.uiMode(g, w, h, { on: 1, rows: [0, 0, 0, 1] }));
    M.position.set(-1.15, baseM, 0);
    M.rotation.set(0, 0.34 + 0.04 * Math.sin(t * 0.8), 0);
    const k = E.outCubic(prog(t, B0 - 0.2, B0 + 1.2));
    SAT.position.set(lerp(3.6, 1.5, k), lerp(4.4, 3.25, k) + 0.05 * Math.sin(t * 0.9), -0.4);
    SAT.rotation.set(0.5, -0.5 + 0.08 * Math.sin(t * 0.5), 0.12);
    SAT.scale.setScalar(0.45);
    const c = cam(t, [
      [B0, { c: [0.2, 2.0, 0], yaw: 0.0, pitch: 0.06, dist: 16.4 }],
      [C0, { c: [0.2, 2.0, 0], yaw: 0.06, pitch: 0.07, dist: 15.8 }],
    ]);
    K.draw3d(ST.root, c);
    kick('YANG TIDAK DIMATIKAN', 64, 372, acc, rise(t, s0('c4s2') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['GPS tetap', C.ink],
        ['menyala.', acc],
      ],
      64,
      462,
      prog(t, tGPS - 0.6, tGPS + 0.3),
      { size: 66, lh: 72 },
    );
    const sd = P(...ST.at(SAT, 0, -0.34, 0.1));
    const tp = P(...ST.at(M, 0, DIM.h / 2, 0));
    const dx = tp.x - sd.x;
    const dy = tp.y - sd.y;
    const l = Math.hypot(dx, dy) || 1;
    const nx = (-dy / l) * 34;
    const ny = (dx / l) * 34;
    // downlink: satellite -> phone
    const kd = prog(t, tMenerima - 0.3, tMenerima + 0.4);
    link(sd.x + nx, sd.y + ny, tp.x + nx, tp.y + ny, C.cyan, kd, { ph: t * 0.9, dot: 30 });
    // uplink: blocked
    const ku = prog(t, tTidak2 - 0.2, tTidak2 + 0.4);
    link(tp.x - nx, tp.y - ny, sd.x - nx, sd.y - ny, RED, ku, { ph: 0, alpha: 0.5, dash: [4, 14] });
    if (kd > 0) {
      const mx = (sd.x + tp.x) / 2 + nx * 2.2;
      const my = (sd.y + tp.y) / 2 + ny * 2.2;
      callout('Menerima', sd.x + nx, sd.y + ny, mx + 50, my + 78, C.cyan, kd, { sub: 'SINYAL SATELIT', right: false, size: 32 });
    }
    if (ku > 0) {
      const mx = (sd.x + tp.x) / 2 - nx * 2.6;
      const my = (sd.y + tp.y) / 2 - ny * 2.6;
      callout('Tidak memancarkan', tp.x - nx, tp.y - ny, mx - 70, my - 52, RED, ku, { sub: 'PEMANCAR MATI', right: true, size: 32 });
      verdict('cross', tp.x - nx * 0.6, tp.y - ny * 0.6 - 10, 30, t, tTidak2 + 0.1, RED);
    }
  }

  // ------------------------------------------------------------ C: in-flight WiFi — satellite or ground, not a cell tower
  function shotC(t) {
    ST.begin({ phone: false, plane: true, towers: true, sat: true });
    const u = prog(t, C0, D0);
    A.position.set(lerp(-0.5, 0.3, u), 3.45 + 0.08 * Math.sin(t * 0.9), 0);
    A.rotation.set(0, Math.PI / 2 - 0.25, -0.05);
    A.scale.setScalar(0.5);
    A.userData.update(t, 1);
    SAT.position.set(2.15, 5.55 + 0.05 * Math.sin(t * 0.9), -0.6);
    SAT.rotation.set(0.5, -0.5 + 0.08 * Math.sin(t * 0.5), 0.12);
    SAT.scale.setScalar(0.36);
    const g1 = T[0];
    const g2 = T[4];
    T.forEach((o, i) => (o.visible = i === 0 || i === 4));
    g1.position.set(-2.3, 0, 0.3);
    g2.position.set(2.3, 0, 0.3);
    g1.userData.update(t, 0.1);
    g2.userData.update(t, 0.1);
    const c = cam(t, [
      [C0, { c: [0, 3.0, 0], yaw: 0.02, pitch: 0.14, dist: 26.5 }],
      [D0, { c: [0, 3.0, 0], yaw: 0.08, pitch: 0.15, dist: 25.5 }],
    ]);
    K.draw3d(ST.root, c, { floor: { r0: 4.4, r1: 9.5 }, shadow: 0.4 });
    kick('SETELAH TERBANG', 64, 372, acc, rise(t, s0('c4s3') + 0.05, 0.5), { size: 26 });
    head(
      [
        ['WiFi boleh', C.ink],
        ['dinyalakan lagi.', acc],
      ],
      64,
      462,
      prog(t, tMenyalakan - 0.6, tMenyalakan + 0.3),
      { size: 66, lh: 72 },
    );
    const pl = P(...ST.at(A, 0, 0.36, 0));
    const sd = P(...ST.at(SAT, 0, -0.34, 0.1));
    // WiFi around the cabin
    const kw = prog(t, tWiFi2 - 0.2, tWiFi2 + 0.4);
    if (kw > 0 && pl.vis) {
      ctx.save();
      ctx.globalAlpha *= clamp(kw * 2);
      K.rings(pl.x, pl.y, t * 1.3, C.green, { n: 3, r0: 26, r1: 150, lw: 5, alpha: 0.9 });
      ctx.restore();
      chip('WiFi ON', pl.x, pl.y - 170, C.green, kw, { align: 'center', size: 26 });
    }
    // the two ways the internet reaches the aircraft
    const ks = prog(t, tSatelit - 0.4, tSatelit + 0.3);
    link(sd.x, sd.y, pl.x + 60, pl.y - 20, C.cyan, ks, { ph: t * 0.9, dot: 28 });
    callout('Satelit', sd.x, sd.y, sd.x - 150, sd.y + 132, C.cyan, ks, { sub: 'JARINGAN SATELIT', right: true, size: 30 });
    const t1 = P(...ST.at(g1, 0, 2.3, 0));
    const kg = prog(t, tDarat - 0.4, tDarat + 0.3);
    link(t1.x, t1.y, pl.x - 60, pl.y + 20, acc, kg, { ph: t * 0.9 + 0.5, dot: 28 });
    callout('Jaringan darat', t1.x, t1.y, 70, t1.y - 150, acc, kg, { sub: 'STASIUN DARAT', right: false, size: 30 });
    // not an ordinary cell tower
    const t2 = P(...ST.at(g2, 0, 2.3, 0));
    const kb = prog(t, tBukan - 0.1, tBukan + 0.5);
    if (kb > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kb * 2.4);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      const r = 74 * E.outBack(kb);
      ctx.beginPath();
      ctx.moveTo(t2.x - r, t2.y - r);
      ctx.lineTo(t2.x + r, t2.y + r);
      ctx.moveTo(t2.x + r, t2.y - r);
      ctx.lineTo(t2.x - r, t2.y + r);
      ctx.stroke();
      ctx.restore();
      callout('Menara seluler biasa', t2.x, t2.y, 1010, t2.y - 150, RED, kb, { sub: 'TIDAK DIPAKAI', right: true, size: 30 });
    }
  }

  // ------------------------------------------------------------ D: it does not switch the phone off
  function shotD(t) {
    ST.begin({ phone: true });
    M.userData.setScreen((g, w, h) => ST.uiMode(g, w, h, { on: 1, rows: [0, 0, 0, 1] }));
    M.position.set(-0.9, baseM, 0);
    M.rotation.set(0, 0.32 + 0.04 * Math.sin(t * 0.8), 0);
    const c = cam(t, [
      [D0, { c: [0.25, 1.5, 0], yaw: 0.0, pitch: 0.06, dist: 14.4 }],
      [D1, { c: [0.25, 1.5, 0], yaw: 0.05, pitch: 0.07, dist: 13.9 }],
    ]);
    K.draw3d(ST.root, c);
    kick('JADI', 64, 372, acc, rise(t, s0('c4s4') + 0.05, 0.5), { size: 26 });
    const kOut = 1 - prog(t, tHanya - 0.4, tHanya - 0.05);
    if (kOut > 0) {
      ctx.save();
      ctx.globalAlpha *= kOut;
      head(
        [
          ['Mode pesawat tidak', C.ink],
          ['mematikan HP kamu.', acc],
        ],
        64,
        462,
        prog(t, tTidak3 - 0.5, tTidak3 + 0.4),
        { size: 62, lh: 68 },
      );
      ctx.restore();
    }
    const kIn = prog(t, tHanya - 0.05, tHanya + 0.7);
    if (kIn > 0) {
      head(
        [
          ['Hanya mematikan', C.ink],
          ['pemancarnya.', acc],
        ],
        64,
        462,
        kIn,
        { size: 62, lh: 68 },
      );
    }
    // two verdicts
    const card = (y, icon, title, big, col, k, kind) => {
      if (k <= 0) return;
      const e = E.outExpo(k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      ctx.translate((1 - e) * 70, 0);
      panel(440, y - 86, 580, 172, { r: 32, glow: rgba(col, 0.6), glowA: 0.35 });
      badge(icon, 520, y, 40, E.outBack(k), col, { fill: rgba(col, 0.12), lw: 3 });
      sans(title, 584, y - 26, 28, C.dim, { weight: 600 });
      disp(big, 584, y + 44, 76, col, { weight: 800, shadow: rgba(col, 0.5), blur: 24 });
      ctx.restore();
      verdict(kind, 950, y, 34, t, k > 0.6 ? tTidak3 + 0.5 : tHanya + 0.5, col);
    };
    const k1 = prog(t, tTidak3 + 0.1, tTidak3 + 0.7);
    const k2 = prog(t, tHanya + 0.1, tHanya + 0.7);
    card(690, 'phone', 'HP kamu', 'NYALA', C.green, k1, 'check');
    card(890, 'cell', 'Pemancar', 'MATI', RED, k2, 'cross');
    // the four radios
    const tags = [
      ['cell', 'Seluler', false],
      ['wifi', 'WiFi', false],
      ['bt', 'Bluetooth', false],
      ['gps', 'GPS', true],
    ];
    tags.forEach(([icon, name, on], i) => {
      const k = prog(t, tPemancarnya + 0.1 + i * 0.1, tPemancarnya + 0.5 + i * 0.1);
      if (k <= 0) return;
      const x = 440 + (i % 2) * 296;
      const y = 1070 + Math.floor(i / 2) * 96;
      const col = on ? C.green : 'rgba(255,255,255,0.5)';
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      ctx.translate((1 - E.outExpo(k)) * 40, 0);
      K.rr(ctx, x, y - 36, 284, 72, 24);
      ctx.fillStyle = 'rgba(11,15,28,0.9)';
      ctx.fill();
      ctx.strokeStyle = rgba(col, 0.6);
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ico(icon, x + 44, y, 38, col, 4, 1);
      disp(name, x + 80, y + 11, 32, on ? C.ink : 'rgba(255,255,255,0.6)', { weight: 700 });
      G.icon(ctx, on ? 'check' : 'cross', x + 244, y, 28, on ? C.green : RED, 5);
      ctx.restore();
    });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, D1 + 1, () => shotD(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
