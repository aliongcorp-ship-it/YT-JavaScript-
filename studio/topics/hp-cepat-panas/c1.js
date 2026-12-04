// Chapter 1 — hook: the phone runs warm, 40 °C on the thermal view, then we take it apart.
export function chapter1(K, ST) {
  const { ctx, G, ev, C, CH, s0, wt, block, sans, pop, prog, E, clamp, lerp, rgba, P, bigPill, card, draw3d, cam, waves, legend, heatCss, SANS, TAU, rr } = K;
  const acc = CH.c1.accent;
  const tPanas = wt('c1s1', 'panas?');
  const tTenang = wt('c1s1', 'Tenang,');
  const tAlasan = s0('c1s2');
  const tTembus = wt('c1s2', 'menembus');
  const t40 = wt('c1s2', '40°C');
  const tBedah = wt('c1s3', 'bedah:');
  const tDari = wt('c1s3', 'dari');
  const tKe = wt('c1s3', 'ke');
  const tKapan = wt('c1s3', 'kapan');

  ev('pop', 0.5);
  ev('whoosh', tPanas - 0.1, { gain: 0.6 });
  ev('ding', tTenang + 0.15, { gain: 0.6 });
  ev('whoosh', tAlasan - 0.1);
  ev('whoosh', 5.45, { gain: 0.7 });
  ev('thud', t40, { gain: 0.9 });
  ev('ding', t40 + 0.12, { gain: 0.6 });
  ev('whoosh', tBedah - 0.2);
  ev('pop', tDari + 0.2);
  ev('pop', tKe + 0.2);
  ev('pop', tKapan + 0.2);

  const PI = Math.PI;
  const CAM = [
    [0.0, { c: [0, 1.42, 0], yaw: -0.55, pitch: 0.07, dist: 9.4 }],
    [4.5, { c: [0, 1.42, 0], yaw: -0.22, pitch: 0.07, dist: 9.0 }],
    [5.7, { c: [-0.5, 1.42, 0], yaw: PI - 0.5, pitch: 0.08, dist: 9.0 }],
    [8.1, { c: [-0.5, 1.42, 0], yaw: PI - 0.6, pitch: 0.08, dist: 9.0 }],
    [9.5, { c: [0.3, 1.6, -0.62], yaw: PI - 1.02, pitch: 0.16, dist: 13.8 }],
    [13.6, { c: [0.3, 1.6, -0.62], yaw: PI - 0.9, pitch: 0.15, dist: 13.4 }],
  ];
  const QS = [
    { t: tDari + 0.15, n: '1', l1: 'DARI MANA', l2: 'PANASNYA?', c: CH.c2.accent },
    { t: tKe + 0.15, n: '2', l1: 'KE MANA', l2: 'PERGINYA?', c: CH.c4.accent },
    { t: tKapan + 0.15, n: '3', l1: 'KAPAN HARUS', l2: 'KHAWATIR?', c: CH.c5.accent },
  ];

  const draw = (t) => {
    ST.begin();
    const temp = lerp(33, 38.6, E.outCubic(prog(t, 0.45, 4.4))) + 1.4 * prog(t, 5.0, 7.0);
    ST.screen((g, w, h) => ST.uiTemp(g, w, h, { temp, t }));
    ST.phone.position.y = ST.baseY + 0.04 * Math.sin(t * 1.3);
    ST.U.explode(E.inOutCubic(prog(t, 8.45, 10.3)));
    const th = prog(t, 5.5, 6.5) * (1 - prog(t, 8.0, 8.7));
    if (th > 0) {
      K.r3d.thermal = th;
      const grow = prog(t, 5.5, 7.2);
      ST.source(-0.24, 0.74, 0, lerp(0.2, 0.5, grow), 0.85);
      ST.source(0, -0.34, 0, lerp(0.3, 0.7, grow), 0.38);
      ST.source(-0.3, 0.44, 0, 0.3, 0.3);
    }
    const c = cam(t, CAM);
    draw3d(ST.root, c.pos, c.target, { fov: c.fov });

    // ---- 1A: the phone runs warm
    const kA = 1 - prog(t, 4.5, 4.9);
    if (kA > 0) {
      const top = P(0, ST.phone.position.y + ST.DIM.h / 2 + 0.04, 0);
      waves(top.x, top.y - 4, t, { alpha: prog(t, tPanas - 0.3, tPanas + 0.3) * kA, n: 4, gap: 52, h: 105, lw: 7 });
      const kT = pop(t, tPanas - 0.25, 0.45) * kA;
      if (kT > 0) {
        const lv = clamp((temp - 30) / 12);
        ctx.save();
        ctx.translate(172, 850);
        ctx.scale(kT, kT);
        card(-104, -250, 208, 500, { r: 40 });
        ctx.lineWidth = 10;
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        rr(ctx, -25, -196, 50, 262, 25);
        ctx.stroke();
        const col = heatCss(lerp(0.1, 0.62, lv));
        ctx.fillStyle = col;
        ctx.fillRect(-11, 56 - 226 * lv, 22, 226 * lv + 6);
        ctx.beginPath();
        ctx.arc(0, 96, 44, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 4;
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.moveTo(40, 56 - i * 45);
          ctx.lineTo(i % 2 ? 58 : 70, 56 - i * 45);
          ctx.stroke();
        }
        sans(`${Math.round(temp)}°C`, 0, 206, 52, col, { align: 'center', baseline: 'middle', font: `900 52px ${SANS}` });
        ctx.restore();
      }
      const kN = pop(t, tTenang + 0.1, 0.42) * kA;
      if (kN > 0) {
        ctx.save();
        ctx.translate(540, 1384);
        ctx.scale(kN, kN);
        G.badge(ctx, 0, -44, 'TIDAK SELALU BERBAHAYA', C.green, { align: 'center', fs: 38, h: 88, icon: 'check' });
        ctx.restore();
      }
    }

    // ---- 1B: thermal view, 40 °C
    const kB = prog(t, 5.5, 5.9) * (1 - prog(t, 8.0, 8.4));
    if (kB > 0) {
      const scan = prog(t, 5.5, 6.5);
      if (scan > 0 && scan < 1) {
        const a = P(0, ST.baseY + ST.DIM.h / 2 + 0.1, 0);
        const b = P(0, ST.baseY - ST.DIM.h / 2 - 0.1, 0);
        const y = lerp(a.y, b.y, scan);
        ctx.save();
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 30;
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fillRect(a.x - 330, y - 3, 660, 6);
        ctx.restore();
      }
      legend(972, 760, 280, kB, { mark: clamp((temp - 25) / 25), left: true });
      const k40 = pop(t, t40, 0.4) * kB;
      if (k40 > 0) {
        const h = P(...ST.world('soc'));
        const x = 800;
        const y = 540;
        ctx.save();
        ctx.strokeStyle = rgba(acc, 0.9);
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - 130, y + 26);
        ctx.lineTo(lerp(x - 130, h.x, E.outCubic(prog(t, t40, t40 + 0.4))), lerp(y + 26, h.y, E.outCubic(prog(t, t40, t40 + 0.4))));
        ctx.stroke();
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.arc(h.x, h.y, 9, 0, TAU);
        ctx.fill();
        ctx.translate(x, y);
        ctx.scale(k40, k40);
        sans('40', -26, 0, 196, '#ffffff', { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.95), blur: 44, font: `900 196px ${SANS}` });
        sans('°C', 104, -30, 84, acc, { align: 'center', baseline: 'middle', font: `900 84px ${SANS}` });
        sans('SUHU PERMUKAAN', 0, 124, 27, '#ffffff', { align: 'center', baseline: 'middle', alpha: 0.85, ls: 2 });
        ctx.restore();
        K.ring(h.x, h.y, t, t40, acc, { r0: 20, r1: 190, lw: 8 });
      }
      const kT2 = pop(t, tTembus - 0.1, 0.4) * kB * (1 - prog(t, t40 - 0.2, t40));
      if (kT2 > 0) bigPill('KENAPA BISA?', 800, 520, acc, kT2, { fs: 44, h: 84 });
    }

    // ---- 1C: we take it apart
    const kC = prog(t, 8.3, 8.7);
    if (kC > 0) {
      const kb = pop(t, tBedah, 0.42) * (1 - prog(t, tDari - 0.1, tDari + 0.2));
      if (kb > 0) bigPill('KITA BEDAH', 540, 1372, acc, kb, { fs: 52, h: 96 });
      QS.forEach((q, i) => {
        const k = pop(t, q.t, 0.42);
        if (k <= 0) return;
        const x = 60 + i * 330;
        const y = 322;
        ctx.save();
        ctx.translate(x + 150, y + 78);
        ctx.scale(k, k);
        ctx.globalAlpha *= clamp(k * 2);
        card(-150, -78, 300, 156, { r: 30, glow: q.c, glowA: 0.5 });
        ctx.fillStyle = q.c;
        ctx.beginPath();
        ctx.arc(-98, 0, 34, 0, TAU);
        ctx.fill();
        sans(q.n, -98, 3, 46, '#0b0d14', { align: 'center', baseline: 'middle', font: `900 46px ${SANS}` });
        const f1 = K.fit(q.l1, 176, 27);
        const f2 = K.fit(q.l2, 176, 27);
        sans(q.l1, -52, -22, f1, '#ffffff', { baseline: 'middle' });
        sans(q.l2, -52, 22, f2, q.c, { baseline: 'middle', font: `800 ${f2}px ${SANS}` });
        ctx.restore();
      });
    }
  };

  return [block('c1s1', 'c1s3', [-0.06, CH.c1.end - 0.3], { plain: true, din: 0.01 }, draw)];
}
