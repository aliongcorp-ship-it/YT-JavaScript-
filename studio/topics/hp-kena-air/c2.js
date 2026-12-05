// Chapter 2 — what water does inside: a conductive bridge, a short circuit, corrosion that comes later.
export function c2(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, head, kick, disp, chip, stamp, verdict, pulse, callout, dim, badge, ico, P, draw3d, TAU, G } = K;
  const { BOARD } = ST;
  const ch = CH.c2;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c2s2') - 0.3;
  const C0 = s0('c2s3') - 0.3;
  const D0 = s0('c2s4') - 0.3;
  const E0 = s0('c2s5') - 0.3;
  const E1 = ch.end + 0.6;
  const tAir = wt('c2s1', 'air');
  const tMin = wt('c2s1', 'mineral');
  const tHantar = wt('c2s1', 'menghantarkan');
  const tRapat = wt('c2s2', 'rapat');
  const tJembatan = wt('c2s2', 'menjembatani');
  const tHubung = wt('c2s2', 'hubung');
  const tArus = wt('c2s3', 'arusnya');
  const tRusak = wt('c2s3', 'rusak');
  const tMatikan = wt('c2s3', 'matikan');
  const tKering = wt('c2s4', 'kering');
  const tMineral = wt('c2s4', 'mineral');
  const tKarat = wt('c2s4', 'berkarat');
  const tMakan = wt('c2s4', 'memakan');
  const tNormal = wt('c2s5', 'normal');
  const tMati = wt('c2s5', 'mati');
  const TXT = { weight: 800, shadow: 'rgba(0,0,0,0.8)', blur: 14, sy: 2 };
  const B = BOARD.userData;

  K.ev('whoosh', B0, { gain: 0.5 });
  K.ev('pop', tMin, { gain: 0.5 });
  K.ev('whoosh', C0, { gain: 0.5 });
  K.ev('error', tHubung, { gain: 0.6 });
  K.ev('thud', tRusak, { gain: 0.6 });
  K.ev('ding', tMatikan + 0.2, { gain: 0.5 });
  K.ev('whoosh', D0, { gain: 0.5 });
  K.ev('tick', tKarat, { gain: 0.6 });
  K.ev('whoosh', E0, { gain: 0.5 });
  K.ev('error', tMati, { gain: 0.6 });

  const stage = () => {
    ST.begin({ phone: false, board: true });
    BOARD.rotation.x = -Math.PI / 2;
    BOARD.position.set(0, 0.04, 0);
  };
  const bp = (x, y = B.YG, z = B.ZT + 0.03) => P(...ST.at(BOARD, x, y, z));
  const WIDE = [0, 0.1, 0.25];
  const MACRO = [0, 0.06, B.YG];

  // mineral ions drifting inside the bead
  const IONS = (() => {
    let s = 1234;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    return Array.from({ length: 14 }, (_, i) => ({ a: rnd() * TAU, r: 0.2 + rnd() * 0.7, ph: rnd() * TAU, sp: 0.5 + rnd() * 0.8, pos: i % 2 === 0 }));
  })();
  function ions(t, k, q, rx, ry) {
    if (k <= 0.01) return;
    for (const io of IONS) {
      const a = io.a + t * io.sp * (io.pos ? 1 : -1);
      const r = io.r * (0.72 + 0.28 * Math.sin(t * 1.4 + io.ph));
      const x = q.x + Math.cos(a) * r * rx * 0.82;
      const y = q.y + Math.sin(a) * r * ry * 0.82;
      ctx.save();
      ctx.globalAlpha *= clamp(k * 1.6);
      ctx.fillStyle = io.pos ? '#ffd27a' : '#7fd8ff';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(6,10,20,0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.lineTo(x + 4, y);
      if (io.pos) {
        ctx.moveTo(x, y - 4);
        ctx.lineTo(x, y + 4);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
  // charge carriers running along the traces, through the bead, into the chip
  function current(t, k, speed = 0.5) {
    if (k <= 0.01) return;
    const pts = B.path.map((p) => bp(p[0], p[1], p[2]));
    const len = [0];
    for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const total = len[len.length - 1];
    const N = 13;
    ctx.save();
    for (let i = 0; i < N; i++) {
      const u = (((t * speed + i / N) % 1) + 1) % 1;
      const d = u * total;
      let j = 1;
      while (j < len.length - 1 && len[j] < d) j++;
      const f = (d - len[j - 1]) / (len[j] - len[j - 1] || 1);
      const x = lerp(pts[j - 1].x, pts[j].x, f);
      const y = lerp(pts[j - 1].y, pts[j].y, f);
      const edge = Math.min(1, u * 9, (1 - u) * 9);
      ctx.globalAlpha = k * edge;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 15);
      g.addColorStop(0, 'rgba(255,244,200,1)');
      g.addColorStop(0.35, 'rgba(255,197,61,0.85)');
      g.addColorStop(1, 'rgba(255,197,61,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  // a short burst of sparks at the gap
  function spark(t, t0, q) {
    const d = t - t0;
    if (d < 0 || d > 1.1) return;
    pulse(q.x, q.y, t, t0, '#fff3c4', { r0: 20, r1: 260, lw: 7, life: 0.6 });
    pulse(q.x, q.y, t, t0 + 0.18, acc, { r0: 20, r1: 340, lw: 5, life: 0.8 });
    const a = 1 - prog(d, 0.45, 1.1);
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.strokeStyle = '#fff6d8';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * TAU + Math.floor(t * 18) * 0.9;
      const r0 = 26;
      const r1 = 62 + 34 * G.hash(i * 7 + Math.floor(t * 18));
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(q.x + Math.cos(ang) * r0, q.y + Math.sin(ang) * r0 * 0.6);
      ctx.lineTo(q.x + Math.cos(ang + 0.16) * (r0 + r1) * 0.5, q.y + Math.sin(ang + 0.16) * (r0 + r1) * 0.3);
      ctx.lineTo(q.x + Math.cos(ang) * r1, q.y + Math.sin(ang) * r1 * 0.6);
      ctx.stroke();
    }
    ctx.restore();
  }
  const beadSize = () => {
    const q = bp(0);
    const a = bp(B.beadR, B.YG);
    const b = bp(0, B.YG + B.beadR * 0.88);
    return { q, rx: Math.abs(a.x - q.x), ry: Math.abs(b.y - q.y) };
  };

  // ------------------------------------------------------------ A: water with minerals conducts
  function shotA(t) {
    stage();
    const wk = E.outCubic(prog(t, tAir - 0.2, tAir + 1.1));
    B.setWater(0.45 * wk);
    const c = cam(t, [
      [A0, { c: WIDE, yaw: 0.14, pitch: 0.8, dist: 12.8 }],
      [B0, { c: WIDE, yaw: 0.0, pitch: 0.78, dist: 12.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.08 }, bloom: 0.14 });
    const { q, rx, ry } = beadSize();
    ions(t, prog(t, tMin - 0.1, tMin + 0.5), q, rx, ry);
    kick('AIR + MINERAL', 64, 372, acc, rise(t, A0 + 0.4, 0.5), { size: 26 });
    head([['Air kotor', C.ink], ['menghantarkan listrik', acc]], 64, 462, prog(t, tHantar - 0.5, tHantar + 0.25), { size: 76 });
    callout('Air masuk', q.x, q.y - ry * 0.4, q.x + 150, q.y - 190, C.cyan, prog(t, tAir + 0.2, tAir + 0.9), { sub: 'BAWAH KACA', size: 32 });
    chip('MENGANDUNG MINERAL', q.x, q.y + 250, acc, rise(t, tMin, 0.5), { align: 'center', size: 22 });
  }

  // ------------------------------------------------------------ B: the bridge and the short circuit
  function shotB(t) {
    stage();
    B.setWater(0.45 + 0.55 * E.outCubic(prog(t, tJembatan - 0.2, tJembatan + 0.8)));
    const c = cam(t, [
      [B0, { c: WIDE, yaw: 0.0, pitch: 0.78, dist: 12.3 }],
      [B0 + 1.5, { c: MACRO, yaw: 0.0, pitch: 0.62, dist: 8.3 }],
      [C0, { c: MACRO, yaw: -0.1, pitch: 0.62, dist: 8.0 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.08 }, bloom: 0.14 });
    const { q, rx, ry } = beadSize();
    ions(t, 1, q, rx, ry);
    spark(t, tHubung + 0.1, q);
    kick('PAPAN INDUK', 64, 372, acc, rise(t, B0 + 0.5, 0.5), { size: 26 });
    head([['Jalur sangat rapat', C.ink]], 64, 462, prog(t, tRapat - 0.5, tRapat + 0.2), { size: 76 });
    const l = bp(-B.GAP, B.YG, B.ZT + 0.02);
    const r = bp(B.GAP, B.YG, B.ZT + 0.02);
    const kd = prog(t, tRapat - 0.1, tRapat + 0.6) * (1 - prog(t, tJembatan + 0.2, tJembatan + 0.6));
    dim(l.x, l.y + 86, r.x, r.y + 86, 'RAPAT', C.cyan, kd, { size: 22, dy: 34 });
    const kb = prog(t, tJembatan + 0.3, tJembatan + 0.9);
    head([['Dijembatani air', C.ink]], 64, 540, kb, { size: 76 });
    stamp('HUBUNG SINGKAT', 716, 1130, 50, C.red, prog(t, tHubung - 0.05, tHubung + 0.4));
  }

  // ------------------------------------------------------------ C: the current takes the water path
  function shotC(t) {
    stage();
    B.setWater(1);
    const live = 1 - prog(t, tMatikan - 0.1, tMatikan + 0.4);
    B.setDamage(E.outCubic(prog(t, tRusak - 0.2, tRusak + 0.5)));
    const c = cam(t, [
      [C0, { c: MACRO, yaw: -0.1, pitch: 0.62, dist: 8.0 }],
      [D0, { c: [0.08, 0.06, B.YG], yaw: 0.05, pitch: 0.62, dist: 8.0 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.08 }, bloom: 0.16 });
    const { q, rx, ry } = beadSize();
    ions(t, 1, q, rx, ry);
    current(t, prog(t, tArus - 0.3, tArus + 0.3) * live);
    const v = bp(B.CX, B.YG, B.ZT + 0.07);
    pulse(v.x, v.y, t, tRusak, C.red, { r0: 30, r1: 240, lw: 6, life: 0.8 });
    const a1 = 1 - prog(t, tMatikan - 0.5, tMatikan - 0.15);
    if (a1 > 0) {
      ctx.save();
      ctx.globalAlpha *= a1;
      kick('JIKA HP MASIH MENYALA', 64, 372, C.red, rise(t, C0 + 0.3, 0.5), { size: 26 });
      head([['Arus lewat air', C.ink]], 64, 462, prog(t, tArus - 0.4, tArus + 0.2), { size: 76 });
      head([['komponen rusak', C.red]], 64, 540, prog(t, tRusak - 0.3, tRusak + 0.3), { size: 76 });
      ctx.restore();
    }
    callout('Komponen rusak', v.x - 10, v.y + 16, v.x - 110, v.y + 150, C.red, prog(t, tRusak + 0.1, tRusak + 0.8) * (1 - prog(t, tMatikan - 0.5, tMatikan - 0.15)), { sub: 'SEKETIKA', size: 32, right: true });
    const km = prog(t, tMatikan - 0.1, tMatikan + 0.5);
    if (km > 0) {
      kick('JADI', 64, 372, C.green, rise(t, tMatikan - 0.1, 0.5), { size: 26 });
      head([['Segera', C.ink], ['matikan HP', C.green]], 64, 462, km, { size: 84, lh: 88 });
      badge('power', 190, 1160, 62, E.outBack(clamp(km * 1.4)), C.green);
      disp('Arus berhenti', 276, 1182 + (1 - E.outExpo(km)) * 18, 50, C.ink, { ...TXT, alpha: clamp(km * 2.2) });
    }
  }

  // ------------------------------------------------------------ D: it dries, minerals stay, copper corrodes
  function shotD(t) {
    stage();
    B.setDamage(1 - prog(t, D0, D0 + 1.2));
    B.setWater(1 - E.inOutCubic(prog(t, tKering - 1.0, tKering + 0.9)));
    B.setMinerals(prog(t, tMineral - 0.2, tMineral + 1.3));
    B.setCorrosion(prog(t, tKarat - 0.2, tMakan + 1.0));
    const c = cam(t, [
      [D0, { c: [0.08, 0.06, B.YG], yaw: 0.05, pitch: 0.62, dist: 8.0 }],
      [E0, { c: MACRO, yaw: 0.14, pitch: 0.66, dist: 8.4 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.08 }, bloom: 0.14 });
    const q = bp(0);
    kick('SETELAH KERING', 64, 372, C.orange, rise(t, D0 + 0.3, 0.5), { size: 26 });
    head([['Endapan mineral', C.ink]], 64, 462, prog(t, tMineral - 0.4, tMineral + 0.2), { size: 76 });
    callout('Endapan mineral', q.x, q.y - 10, q.x + 150, q.y - 196, C.cyan, prog(t, tMineral + 0.1, tMineral + 0.8) * (1 - prog(t, tKarat + 0.4, tKarat + 0.8)), { size: 32 });
    const kr = prog(t, tKarat - 0.2, tKarat + 0.4);
    head([['membuat karat', C.orange]], 64, 540, kr, { size: 76 });
    const l = bp(-0.62);
    callout('Karat', l.x, l.y, l.x - 120, l.y + 190, C.orange, prog(t, tMakan - 0.2, tMakan + 0.5), { sub: 'MEMAKAN TEMBAGA', size: 34 });
  }

  // ------------------------------------------------------------ E: the phone can die days later
  function shotE(t) {
    stage();
    B.setWater(0);
    B.setMinerals(1);
    B.setCorrosion(1);
    const c = cam(t, [
      [E0, { c: MACRO, yaw: 0.14, pitch: 0.66, dist: 8.4 }],
      [E0 + 1.4, { c: WIDE, yaw: 0.1, pitch: 0.8, dist: 12.4 }],
      [E1, { c: WIDE, yaw: 0.03, pitch: 0.78, dist: 12.1 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.08 }, bloom: 0.14 });
    kick('BISA TERLAMBAT', 64, 372, C.red, rise(t, E0 + 0.4, 0.5), { size: 26 });
    head([['Tadi normal,', C.ink], ['kini mati mendadak', C.red]], 64, 462, prog(t, tNormal - 0.6, tNormal + 0.2), { size: 76 });
    // day timeline
    const k = prog(t, E0 + 0.5, E0 + 1.1);
    if (k > 0) {
      const x0 = 120;
      const x1 = 960;
      const y = 1196;
      const f = E.inOutCubic(prog(t, tNormal - 0.5, tMati + 0.25));
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.2)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(lerp(x0, x1, k), y);
      ctx.stroke();
      const dead = prog(t, tMati - 0.05, tMati + 0.2);
      ctx.strokeStyle = dead > 0 ? C.red : C.green;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(lerp(x0, x1, f), y);
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const x = lerp(x0, x1, i / 4);
        const on = f >= i / 4 - 0.001;
        ctx.fillStyle = on ? (dead > 0 && i === 4 ? C.red : C.green) : 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.arc(x, y, on ? 11 : 7, 0, TAU);
        ctx.fill();
        K.mono(`HARI ${i + 1}`, x, y + 46, 22, on ? C.ink : C.dim, { align: 'center' });
      }
      const mx = lerp(x0, x1, f);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(mx, y, 17, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
      const lab = dead > 0.5 ? 'MATI MENDADAK' : 'MASIH NORMAL';
      K.mono(lab, clamp(mx, 200, 880), y - 40, 26, dead > 0.5 ? C.red : C.green, { align: 'center' });
      ctx.restore();
    }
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
