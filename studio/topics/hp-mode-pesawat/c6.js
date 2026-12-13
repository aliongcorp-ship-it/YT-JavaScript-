// Chapter 6 — what comes next: Europe allows 5G on board through a small cabin transmitter;
// the rule is old but still in force for safety; ask the viewer to comment.
export function c6(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, num, chip, callout, disp, mono, sans, panel, waves, link, verdict, badge, ico, row, bubble, rgba, glow, G, TAU, measure, W, H, icon, rr, sweep, corners } = K;
  const { M, A, baseM, DIM } = ST;
  const ch = K.CH.c6;
  const acc = ch.accent;
  const ev = K.ev;
  const tEropa = wt('c6s1', 'Eropa');
  const tMaskapai = wt('c6s1', 'maskapai');
  const t5G = wt('c6s1', '5G');
  const tPemancar = wt('c6s1', 'pemancar');
  const tKabin = wt('c6s1', 'kabin');
  const tLain = wt('c6s2', 'lain');
  const tMode = wt('c6s2', 'mode');
  const tIngat = wt('c6s2', 'ingat');
  const tAturan = wt('c6s2', 'aturan');
  const tLama = wt('c6s2', 'lama');
  const tMasih = wt('c6s2', 'masih');
  const tDemi = wt('c6s2', 'demi');
  const tKeamanan = wt('c6s2', 'keamanan');
  const tMenelepon = wt('c6s3', 'menelepon');
  const tPesawat = wt('c6s3', 'pesawat');
  const tTulis = wt('c6s3', 'Tulis');
  const A0 = ch.start;
  const B0 = s0('c6s2') - 0.35;
  const C0 = s0('c6s3') - 0.35;
  const END = K.vo.total;

  ev('whoosh', A0 + 0.1, { gain: 0.7 });
  ev('pop', tEropa + 0.2, { gain: 0.6 });
  ev('ding', t5G, { gain: 0.7 });
  ev('pop', tPemancar, { p: 3, gain: 0.7 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('pop', tLama, { gain: 0.7 });
  ev('pop', tMasih, { p: 3, gain: 0.7 });
  ev('chime', tKeamanan, { gain: 0.7 });
  ev('whoosh', C0, { gain: 0.7 });
  ev('error', tMenelepon + 0.2, { gain: 0.5 });
  ev('ding', tTulis, { gain: 0.8 });
  ev('chime', tTulis + 1.0, { gain: 0.6 });

  // ------------------------------------------------------------ A: 5G in the cabin
  function shotA(t) {
    ST.begin({ phone: false, plane: true });
    const u = prog(t, A0, B0);
    A.position.set(lerp(-0.4, 0.15, u), 3.0 + 0.08 * Math.sin(t * 0.9), 0);
    A.rotation.set(-0.03, 1.12 - 0.12 * u, -0.06);
    A.scale.setScalar(0.62);
    A.userData.update(t, 1);
    const c = cam(t, [
      [A0, { c: [0, 2.35, 0], yaw: 0.03, pitch: 0.08, dist: 22.5 }],
      [B0, { c: [0, 2.35, 0], yaw: 0.09, pitch: 0.09, dist: 21.2 }],
    ]);
    K.draw3d(ST.root, c, { floor: false, shadow: 0 });
    kick('DI EROPA', 64, 372, acc, rise(t, tEropa + 0.05, 0.5), { size: 26 });
    head(
      [
        ['5G di dalam', C.ink],
        ['pesawat.', acc],
      ],
      64,
      462,
      prog(t, t5G - 0.6, t5G + 0.3),
      { size: 66, lh: 72 },
    );
    // the ring of stars
    const ks = prog(t, tEropa + 0.1, tEropa + 0.9);
    if (ks > 0) {
      const cx = 850;
      const cy = 400;
      ctx.save();
      ctx.globalAlpha *= clamp(ks * 2.4);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU - Math.PI / 2 + (t - tEropa) * 0.25;
        const r = 96 * E.outBack(clamp(ks * 1.4 - i * 0.03));
        ico('star', cx + Math.cos(a) * r, cy + Math.sin(a) * r, 30, '#ffd60a', 3, 1);
      }
      mono('EROPA', cx, cy + 8, 26, '#ffd60a', { align: 'center', ls: 4 });
      ctx.restore();
    }
    // the small transmitter inside the cabin
    const pc = P(...ST.at(A, 0, 0.12, 0.4));
    const kb = prog(t, tPemancar - 0.2, tPemancar + 0.5);
    if (kb > 0 && pc.vis) {
      ctx.save();
      ctx.globalAlpha *= clamp(kb * 2.4);
      const e = E.outBack(kb);
      ctx.save();
      ctx.translate(pc.x, pc.y);
      ctx.scale(e, e);
      ctx.shadowColor = acc;
      ctx.shadowBlur = 30;
      rr(ctx, -30, -22, 60, 44, 10);
      ctx.fillStyle = '#0b0f1c';
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = acc;
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, TAU);
      ctx.fillStyle = acc;
      ctx.fill();
      ctx.restore();
      K.rings(pc.x, pc.y, t * 1.2, acc, { n: 3, r0: 44, r1: 190, lw: 5, alpha: 0.9 });
      ctx.restore();
      callout('Pemancar kecil', pc.x, pc.y + 22, 640, pc.y + 250, acc, kb, { sub: 'DI KABIN', right: false, size: 34 });
    }
    chip('5G', 540, 1280, acc, prog(t, t5G - 0.1, t5G + 0.4), { align: 'center', size: 30 });
  }

  // ------------------------------------------------------------ B: an old rule, still in force
  function shotB(t) {
    ST.begin({ phone: true });
    M.userData.setScreen((g, w, h) => ST.uiMode(g, w, h, { on: 1, rows: [0, 0, 0, 1] }));
    M.position.set(-0.9, baseM, 0);
    M.rotation.set(0, 0.32 + 0.04 * Math.sin(t * 0.8), 0);
    const c = cam(t, [
      [B0, { c: [0.25, 1.5, 0], yaw: 0.0, pitch: 0.06, dist: 14.4 }],
      [C0, { c: [0.25, 1.5, 0], yaw: 0.05, pitch: 0.07, dist: 13.9 }],
    ]);
    K.draw3d(ST.root, c);
    kick('INGAT', 64, 372, acc, rise(t, tIngat + 0.05, 0.5), { size: 26 });
    const kOut = 1 - prog(t, tAturan - 0.6, tAturan - 0.2);
    if (kOut > 0) {
      ctx.save();
      ctx.globalAlpha *= kOut;
      head(
        [
          ['Lain kali diminta', C.ink],
          ['mode pesawat,', acc],
        ],
        64,
        462,
        prog(t, tLain - 0.3, tLain + 0.6),
        { size: 62, lh: 68 },
      );
      ctx.restore();
    }
    head(
      [
        ['Aturan lama,', C.ink],
        ['demi keamanan.', acc],
      ],
      64,
      462,
      prog(t, tAturan - 0.3, tAturan + 0.5),
      { size: 66, lh: 72 },
    );
    const items = [
      ['doc', 'Aturan lama', 'SEJAK 1991', acc, tLama - 0.2],
      ['cycle', 'Masih dipakai', 'SAMPAI HARI INI', C.cyan, tMasih - 0.2],
      ['shield', 'Demi keamanan', 'RISIKO KECIL, TARUHAN BESAR', C.green, tDemi - 0.2],
    ];
    items.forEach(([ic, title, sub, col, t0], i) => {
      const k = prog(t, t0, t0 + 0.6);
      if (k <= 0) return;
      const y = 660 + i * 178;
      const e = E.outExpo(k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      ctx.translate((1 - e) * 80, 0);
      panel(440, y - 72, 580, 148, { r: 32, glow: rgba(col, 0.55), glowA: 0.3 });
      badge(ic, 524, y, 42, E.outBack(k), col, { fill: rgba(col, 0.12), lw: 3 });
      disp(title, 596, y - 6, 44, C.ink, { weight: 800 });
      mono(sub, 598, y + 34, 20, col, { ls: 2 });
      ctx.restore();
    });
    sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, tKeamanan + 0.2, tKeamanan + 1.1), { r: DIM.r, h: DIM.h, alpha: 0.3 });
  }

  // ------------------------------------------------------------ C: the question
  function shotC(t) {
    ST.begin({ phone: true });
    M.userData.setScreen((g, w, h) => ST.uiCall(g, w, h, t));
    M.position.set(-0.72, baseM, 0);
    M.rotation.set(0, 0.3 + 0.05 * Math.sin(t * 0.7), 0);
    const c = cam(t, [
      [C0, { c: [0.1, 1.5, 0], yaw: 0.0, pitch: 0.06, dist: 14.6 }],
      [END, { c: [0.1, 1.5, 0], yaw: 0.08, pitch: 0.07, dist: 13.8 }],
    ]);
    K.draw3d(ST.root, c);
    kick('PERTANYAAN', 540, 372, acc, rise(t, s0('c6s3') + 0.05, 0.5), { size: 26, align: 'center' });
    head(
      [
        ['Pernah mencoba', C.ink],
        ['menelepon di pesawat?', acc],
      ],
      540,
      462,
      prog(t, tMenelepon - 0.8, tMenelepon + 0.1),
      { size: 58, lh: 64, align: 'center' },
    );
    // comment bubble
    const k = prog(t, tTulis - 0.2, tTulis + 0.35);
    if (k > 0) {
      const bob = 6 * Math.sin((t - tTulis) * 2.2);
      const bx = 470;
      const by = 760 + bob;
      bubble(bx, by, 520, 190, acc, k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      icon(ctx, 'comment', bx + 78, by + 82, 64, acc, 6);
      disp('Tulis di', bx + 140, by + 78, 50, C.ink, { weight: 800 });
      disp('komentar!', bx + 140, by + 136, 50, acc, { weight: 800 });
      ctx.restore();
      // typing cursor
      const cur = Math.floor((t - tTulis) * 2.4) % 2 === 0 && t - tTulis < 2.4;
      if (cur) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + 400, by + 100, 5, 52);
        ctx.restore();
      }
      K.pulse(bx + 260, by + 95, t, tTulis, acc, { r0: 60, r1: 330, lw: 6, life: 0.8 });
      K.pulse(bx + 260, by + 95, t, tTulis + 0.9, acc, { r0: 60, r1: 330, lw: 4, life: 0.9, a: 0.5 });
    }
    // closing tag
    const ke = prog(t, tTulis + 1.4, tTulis + 2.1);
    if (ke > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ke * 2.4);
      ctx.translate(0, (1 - E.outExpo(ke)) * 40);
      panel(470, 1020, 520, 130, { r: 34 });
      mono('FOLLOW', 510, 1072, 20, C.dim, { ls: 3 });
      disp('JavaScript-28', 510, 1122, 44, C.ink, { weight: 800 });
      rr(ctx, 908, 1052, 52, 52, 14);
      ctx.fillStyle = '#ffd60a';
      ctx.fill();
      sans('JS', 934, 1079, 24, '#0b0d14', { align: 'center', baseline: 'middle', weight: 900 });
      ctx.restore();
    }
    sweep(corners(M, DIM.w, DIM.h, DIM.d), prog(t, tTulis + 0.6, tTulis + 1.5), { r: DIM.r, h: DIM.h, alpha: 0.34 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, END + 1, () => shotC(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
