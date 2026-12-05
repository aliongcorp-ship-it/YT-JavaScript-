// Chapter 6 — the fix: iPhone Charge Limit (80–100 % in 5 % steps), Samsung Battery protection
// (Maximum 80 %, Adaptive), no memory effect, and the three rules for tonight.
export function c6(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, stamp, chip, disp, mono, sans, meter, slider, list, rule, verdict, pulse, bubble, ico, sweep, corners, G, TAU } = K;
  const { M, DIM } = ST;
  const ch = K.CH.c6;
  const acc = ch.accent;
  const ev = K.ev;
  const tKabar = wt('c6s1', 'Kabar');
  const tPengatur = wt('c6s1', 'pengatur');
  const tIphone = wt('c6s2', 'iPhone');
  const t80 = wt('c6s2', '80 %');
  const tBatas = wt('c6s2', 'batas');
  const tSamsung = wt('c6s3', 'Samsung');
  const tMaximum = wt('c6s3', 'Maximum');
  const t80b = wt('c6s3', '80 %');
  const tAdaptive = wt('c6s3', 'Adaptive');
  const tBangun = wt('c6s3', 'bangun');
  const tEfek = wt('c6s4', 'efek');
  const tMemori = wt('c6s4', 'memori');
  const tSedikit = wt('c6s4', 'sedikit');
  const tMalam = wt('c6s5', 'malam');
  const tSecukupnya = wt('c6s5', 'secukupnya');
  const tSejuk = wt('c6s5', 'sejuk');
  const tBantal = wt('c6s5', 'bantal');
  const tBerapa = wt('c6s6', 'berapa');
  const tKomentar = wt('c6s6', 'komentar');
  const A0 = ch.start;
  const B0 = s0('c6s2') - 0.3;
  const C0 = s0('c6s3') - 0.3;
  const D0 = s0('c6s4') - 0.3;
  const E0 = s0('c6s5') - 0.3;
  const F0 = s0('c6s6') - 0.3;
  const F1 = ch.end + 0.6;

  ev('chime', tKabar, { gain: 0.6 });
  ev('pop', tPengatur, { gain: 0.7 });
  ev('whoosh', B0, { gain: 0.6 });
  ev('keypop', tIphone, { gain: 0.7 });
  for (let i = 0; i < 4; i++) ev('tick', t80 - 0.5 + i * 0.16, { p: i, gain: 0.5 });
  ev('ding', t80 + 0.2, { gain: 0.7 });
  ev('pop', tBatas, { gain: 0.6 });
  ev('whoosh', C0, { gain: 0.6 });
  ev('keypop', tSamsung, { gain: 0.7 });
  ev('ding', tMaximum + 0.3, { gain: 0.6 });
  ev('ding', tAdaptive + 0.3, { p: 2, gain: 0.6 });
  ev('pop', tBangun, { gain: 0.6 });
  ev('whoosh', D0, { gain: 0.6 });
  ev('error', tEfek, { gain: 0.5 });
  ev('thud', tMemori, { gain: 0.7 });
  ev('ding', tSedikit + 0.4, { gain: 0.7 });
  ev('whoosh', E0, { gain: 0.6 });
  ev('ding', tSecukupnya + 0.2, { gain: 0.6 });
  ev('ding', tSejuk + 0.2, { p: 2, gain: 0.6 });
  ev('ding', tBantal + 0.2, { p: 4, gain: 0.6 });
  ev('whoosh', F0, { gain: 0.6 });
  ev('pop', tBerapa, { gain: 0.7 });
  ev('chime', tKomentar + 0.2, { gain: 0.7 });

  /** Phone at the left third, turned towards the text column on the right. */
  function phoneLeft(t, yaw = 0.3) {
    ST.begin({ phone: true });
    M.position.set(-0.95, 2.62, 0);
    M.rotation.set(-0.03, yaw + 0.03 * Math.sin(t * 0.9), 0);
    return cam(t, [
      [t, { c: [-0.1, 2.72, 0], yaw: 0.02, pitch: 0.06, dist: 13.6 }],
      [t + 1, { c: [-0.1, 2.72, 0], yaw: -0.02, pitch: 0.07, dist: 13.4 }],
    ]);
  }

  // ------------------------------------------------------------ A: modern phones have the setting built in
  function shotA(t) {
    ST.begin({ phone: true });
    M.position.set(0, 2.62, 0);
    M.rotation.set(-0.04, lerp(-0.3, 0.12, E.inOutCubic(prog(t, A0, A0 + 2.4))) + 0.03 * Math.sin(t * 0.9), 0);
    const lim = Math.round(lerp(100, 80, E.inOutCubic(prog(t, tPengatur - 0.6, tPengatur + 0.3))) / 5) * 5;
    ST.screen(`lim:${lim}`, (g, w, h) => ST.uiLimit(g, w, h, { limit: lim }));
    const c = cam(t, [
      [A0, { c: [0, 2.94, 0], yaw: -0.04, pitch: 0.07, dist: 13.8 }],
      [B0, { c: [0, 2.9, 0], yaw: 0.03, pitch: 0.08, dist: 13.3 }],
    ]);
    K.draw3d(ST.root, c);
    kick('KABAR BAIKNYA', 64, 372, acc, rise(t, tKabar - 0.1, 0.5), { size: 26 });
    head(
      [
        ['HP modern', C.ink],
        ['sudah punya pengatur', acc],
      ],
      540,
      452,
      prog(t, tPengatur - 0.9, tPengatur + 0.3),
      { size: 70, lh: 78, align: 'center' },
    );
  }

  // ------------------------------------------------------------ B: iPhone charge limit
  function shotB(t) {
    const lim = Math.round(lerp(100, 80, E.inOutCubic(prog(t, t80 - 0.6, t80 + 0.25))) / 5) * 5;
    ST.screen(`lim:${lim}`, (g, w, h) => ST.uiLimit(g, w, h, { limit: lim }));
    K.draw3d(ST.root, phoneLeft(t, 0.34));
    kick('IPHONE', 64, 372, acc, rise(t, s0('c6s2') + 0.05, 0.4), { size: 26 });
    chip('iPhone 15 ke atas', 520, 520, C.cyan, prog(t, tIphone - 0.2, tIphone + 0.3), { size: 24 });
    const kn = prog(t, t80 - 0.8, t80 - 0.3);
    if (kn > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kn * 2.2);
      num(String(lim), 512, 770, 210, C.green, { unit: '%' });
      sans('Batas pengisian daya', 524, 836, 36, C.ink, { weight: 600 });
      ctx.restore();
    }
    slider(524, 930, 470, (lim - 80) / 20, C.green, prog(t, t80 - 0.8, t80 - 0.3), { knob: 20 });
    mono('80', 524, 984, 22, C.dim, { ls: 1 });
    mono('100', 994, 984, 22, C.dim, { align: 'right', ls: 1 });
    for (let i = 0; i <= 4; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(524 + (470 * i) / 4 - 1, 950, 2, 10);
    }
    sans('atau pilih batas lain', 524, 1066, 32, C.dim, { weight: 600, alpha: prog(t, tBatas - 0.2, tBatas + 0.3) });
    const ring = P(...ST.at(M, (180 / 360 - 0.5) * DIM.w, (0.5 - 318 / 776) * DIM.h, DIM.d / 2));
    if (ring.vis) pulse(ring.x, ring.y, t, t80 + 0.2, C.green, { r0: 40, r1: 220, lw: 6, life: 0.8 });
  }

  // ------------------------------------------------------------ C: Samsung battery protection
  function shotC(t) {
    const sel = t >= tAdaptive - 0.1 ? 1 : 2;
    ST.screen(`prot:${sel}`, (g, w, h) => ST.uiProtect(g, w, h, { sel }));
    K.draw3d(ST.root, phoneLeft(t, 0.34));
    kick('SAMSUNG', 64, 372, acc, rise(t, s0('c6s3') + 0.05, 0.4), { size: 26 });
    chip('One UI 6.1 ke atas', 520, 520, C.cyan, prog(t, tSamsung - 0.2, tSamsung + 0.3), { size: 24 });
    const k1 = prog(t, tMaximum - 0.3, tMaximum + 0.2);
    if (k1 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k1 * 2.2);
      verdict('check', 548, 646, 26, t, tMaximum + 0.2, C.green);
      disp('Maximum', 596, 662, 58, C.ink, { weight: 700 });
      sans('berhenti di 80 %', 598, 714, 32, C.dim, { weight: 600 });
      meter(598, 742, 380, 12, 0.8 * E.outCubic(prog(t, t80b - 0.3, t80b + 0.5)), C.green);
      ctx.restore();
    }
    const k2 = prog(t, tAdaptive - 0.3, tAdaptive + 0.2);
    if (k2 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k2 * 2.2);
      verdict('check', 548, 866, 26, t, tAdaptive + 0.2, C.green);
      disp('Adaptive', 596, 882, 58, C.ink, { weight: 700 });
      sans('ditunda sampai kamu bangun', 598, 934, 30, C.dim, { weight: 600 });
      meter(598, 962, 380, 12, 0.8 + 0.2 * E.inOutCubic(prog(t, tBangun - 0.2, tBangun + 0.9)), C.cyan);
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ D: no memory effect
  function shotD(t) {
    const p = t < tSedikit - 0.2 ? 20 : t < tSedikit + 0.5 ? 50 : 80;
    ST.screen(`chg:${p}`, (g, w, h) => ST.uiCharge(g, w, h, { time: p === 20 ? '22:10' : p === 50 ? '23:40' : '01:20', pct: p }));
    K.draw3d(ST.root, phoneLeft(t, 0.34));
    kick('LITHIUM ION', 64, 372, acc, rise(t, D0 + 0.2, 0.5), { size: 26 });
    stamp('TANPA EFEK MEMORI', 742, 548, 36, C.green, prog(t, tMemori - 0.15, tMemori + 0.35));
    [
      [610, 0.3, '20 %', 0],
      [768, 0.6, '50 %', 0.4],
      [926, 0.9, '80 %', 0.8],
    ].forEach(([x, f, label, d]) => {
      const k = prog(t, tSedikit - 0.6 + d, tSedikit - 0.1 + d);
      if (k <= 0) return;
      ico('battery', x, 790, 120, C.green, 9, f * E.outCubic(k));
      mono(label, x, 886, 26, C.dim, { align: 'center', ls: 1 });
    });
    verdict('check', 548, 1020, 26, t, tSedikit + 0.4, C.green);
    disp('Tidak masalah', 596, 1036, 54, C.ink, { weight: 700, alpha: prog(t, tSedikit + 0.2, tSedikit + 0.7) });
    sans('isi sedikit demi sedikit', 598, 1086, 30, C.dim, { weight: 600, alpha: prog(t, tSedikit + 0.2, tSedikit + 0.7) });
  }

  // ------------------------------------------------------------ E: three rules for tonight
  const RULES = [
    ['01', 'Isi secukupnya', 'sekitar 80 %', tSecukupnya],
    ['02', 'Tempat yang sejuk', 'permukaan keras & datar', tSejuk],
    ['03', 'Jangan di bawah bantal', 'panas terperangkap', tBantal],
  ];
  /** Phone on the right third with the charge limit set, the rules in a column on the left. */
  function shotE(t) {
    ST.begin({ phone: true });
    M.position.set(1.25, 2.62, 0);
    M.rotation.set(-0.03, lerp(-0.5, -0.34, E.inOutCubic(prog(t, E0, E0 + 1.4))) + 0.03 * Math.sin(t * 0.9), 0);
    const lim = Math.round(lerp(100, 80, E.inOutCubic(prog(t, tSecukupnya - 0.5, tSecukupnya + 0.4))) / 5) * 5;
    ST.screen(`lim:${lim}`, (g, w, h) => ST.uiLimit(g, w, h, { limit: lim }));
    const c = cam(t, [
      [E0, { c: [0.1, 2.74, 0], yaw: 0.02, pitch: 0.06, dist: 13.8 }],
      [F0, { c: [0.1, 2.72, 0], yaw: -0.02, pitch: 0.07, dist: 13.4 }],
    ]);
    K.draw3d(ST.root, c);
    kick('MULAI MALAM INI', 64, 372, acc, rise(t, E0 + 0.2, 0.5), { size: 26 });
    head([['Mulai malam ini', C.ink]], 64, 478, prog(t, tMalam - 0.3, tMalam + 0.4), { size: 80 });
    RULES.forEach(([idx, title, sub, t0], j) => {
      const y = 640 + j * 206;
      // the first row lands with the headline, so the column is never empty; its check waits for the word
      const tr = j === 0 ? tMalam + 0.3 : t0 - 0.35;
      const k = prog(t, tr, tr + 0.65);
      if (k <= 0) return;
      const e = E.outExpo(k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.2);
      rule(64, y, 560, k);
      const dy = (1 - e) * 18;
      mono(idx, 64, y + 40 + dy, 22, acc, { ls: 2 });
      disp(title, 140, y + 98 + dy, 46, C.ink, { weight: 700, shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 });
      sans(sub, 140, y + 138 + dy, 25, C.dim, { weight: 500 });
      ctx.restore();
      verdict('check', 96, y + 82, 24, t, t0 + 0.2, C.green);
    });
    const ring = P(...ST.at(M, (180 / 360 - 0.5) * DIM.w, (0.5 - 318 / 776) * DIM.h, DIM.d / 2));
    if (ring.vis) pulse(ring.x, ring.y, t, tSecukupnya + 0.3, C.green, { r0: 40, r1: 200, lw: 6, life: 0.8 });
  }

  // ------------------------------------------------------------ F: the question
  function shotF(t) {
    ST.begin({ phone: true });
    M.position.set(0, 2.62, 0);
    M.rotation.set(-0.04, lerp(0.34, 0.1, E.inOutCubic(prog(t, F0, F0 + 1.6))) + 0.03 * Math.sin(t * 0.9), 0);
    ST.screen(`ask:${Math.round(t * 6)}`, (g, w, h) => ST.uiAsk(g, w, h, t));
    const c = cam(t, [
      [F0, { c: [0, 2.8, 0], yaw: 0.03, pitch: 0.07, dist: 14.8 }],
      [F1, { c: [0, 2.78, 0], yaw: -0.03, pitch: 0.08, dist: 14.2 }],
    ]);
    K.draw3d(ST.root, c);
    kick('KEBIASAANMU', 64, 372, acc, rise(t, F0 + 0.2, 0.5), { size: 26 });
    head(
      [
        ['Sampai berapa', C.ink],
        ['persen?', acc],
      ],
      540,
      452,
      prog(t, tBerapa - 0.3, tBerapa + 0.5),
      { size: 76, lh: 84, align: 'center' },
    );
    sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, tKomentar + 0.6, tKomentar + 1.5), { r: DIM.r, h: DIM.h, alpha: 0.3 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.3);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.3, 0.3);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.3, 0.3);
    shot(t, D0 - 0.2, E0 + 0.2, () => shotD(t), 0.3, 0.3);
    shot(t, E0 - 0.2, F0 + 0.2, () => shotE(t), 0.3, 0.3);
    shot(t, F0 - 0.2, F1 + 1, () => shotF(t), 0.3, 0.01);
  }

  /** Drawn above the HUD scrim. */
  function over(t) {
    const k = prog(t, tKomentar - 0.15, tKomentar + 0.35);
    if (k <= 0) return;
    bubble(300, 1262, 480, 86, acc, k);
    disp('Tulis di komentar!', 540, 1306, 40, C.ink, { align: 'center', weight: 700, alpha: clamp(k * 2) });
  }

  return { draw, over };
}
