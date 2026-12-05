// Chapter 4 — cycle life by charge voltage (Battery University, BU-808): 4,20 V/cell 300–500 cycles,
// 4,10 V 600–1.000, 4,0 V 1.200–2.000; the exact figure depends on the cell, the pattern is clear.
export function c4(K, ST) {
  const { ctx, s0, wt, prog, E, lerp, clamp, P, C, rise, shot, cam, head, kick, chip, disp, mono, sans, pulse, measure, DISPLAY, rr, rgba, G, TAU } = K;
  const { CELL } = ST;
  const ch = K.CH.c4;
  const acc = ch.accent;
  const ev = K.ev;
  const U = CELL.userData;
  const tBerapa = wt('c4s1', 'berapa');
  const t420 = wt('c4s2', '4,20 V');
  const t300 = wt('c4s2', '300–500');
  const t410 = wt('c4s3', '4,10 V');
  const t600 = wt('c4s3', '600–1.000');
  const t40 = wt('c4s4', '4,0 V');
  const t1200 = wt('c4s4', '1.200–2.000');
  const tBattery = wt('c4s5', 'Battery');
  const tTergantung = wt('c4s5', 'tergantung');
  const tPolanya = wt('c4s5', 'polanya');
  const tRendah = wt('c4s5', 'rendah');
  const tAwet = wt('c4s5', 'awet');
  const A0 = ch.start;
  const B0 = s0('c4s2') - 0.3;
  const C0 = s0('c4s3') - 0.3;
  const D0 = s0('c4s4') - 0.3;
  const E0 = s0('c4s5') - 0.3;
  const E1 = ch.end + 0.6;

  ev('pop', tBerapa, { gain: 0.7 });
  ev('whoosh', B0, { gain: 0.5 });
  ev('tick', t420, { gain: 0.6 });
  ev('ding', t300, { gain: 0.6 });
  ev('whoosh', C0, { gain: 0.5 });
  ev('tick', t410, { gain: 0.6 });
  ev('ding', t600, { gain: 0.6 });
  ev('whoosh', D0, { gain: 0.5 });
  ev('tick', t40, { gain: 0.6 });
  ev('ding', t1200, { gain: 0.7 });
  ev('whoosh', E0, { gain: 0.5 });
  ev('keypop', tBattery, { gain: 0.6 });
  ev('pop', tTergantung, { gain: 0.6 });
  ev('chime', tAwet, { gain: 0.7 });

  const ROWS = [
    { v: '4,20 V', a: 300, b: 500, col: C.red, t0: t300, k0: t420, y: 1070 },
    { v: '4,10 V', a: 600, b: 1000, col: C.amber, t0: t600, k0: t410, y: 1166 },
    { v: '4,0 V', a: 1200, b: 2000, col: C.green, t0: t1200, k0: t40, y: 1262 },
  ];
  const X0 = 64;
  const XW = 952;
  // a faint reflection only: the bars sit on the floor below the cell
  const CELLF = { r0: 2.6, r1: 7, reflect: 0.14 };

  // one continuous path for the whole chapter, so nothing jumps when the rows give way to the pattern
  const cellCam = (t, cy) =>
    cam(t, [
      [A0, { c: [0, cy, 0], yaw: 0.06, pitch: 0.215, dist: 14.05 }],
      [E0, { c: [0, cy, 0], yaw: 0.04, pitch: 0.22, dist: 14 }],
      [E1, { c: [0, cy, 0], yaw: -0.04, pitch: 0.24, dist: 13.8 }],
    ]);

  /** One bar row: voltage on the left, cycle range on the right, the range drawn on a 0–2.000 track. */
  function row(r, t) {
    const k = prog(t, r.k0 - 0.3, r.k0 + 0.1);
    if (k <= 0) return;
    const e = E.outExpo(k);
    const s = `${r.a}–${r.b}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    mono(r.v, X0, r.y, 38, r.col, { ls: 1 });
    const kn = prog(t, r.t0 - 0.4, r.t0 + 0.3);
    if (kn > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kn * 2.4);
      const w = measure(s, 800, 48, DISPLAY, -1.05);
      disp(s, X0 + XW, r.y, 48, C.ink, { align: 'right', weight: 700 });
      sans('siklus', X0 + XW - w - 14, r.y - 2, 26, C.dim, { align: 'right', weight: 600 });
      ctx.restore();
    }
    const by = r.y + 20;
    rr(ctx, X0, by, XW, 24, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    const xa = X0 + (XW * r.a * e) / 2000;
    const xb = X0 + (XW * r.b * e) / 2000;
    if (xb - xa > 2) {
      rr(ctx, xa, by, xb - xa, 24, 12);
      ctx.fillStyle = r.col;
      ctx.shadowColor = rgba(r.col, 0.6);
      ctx.shadowBlur = 16;
      ctx.fill();
    }
    ctx.restore();
    pulse(X0 + (XW * r.b) / 2000, by + 12, t, r.t0, r.col, { r0: 14, r1: 110, lw: 5, life: 0.7 });
  }

  /** Share of the ions at the anode for the voltage shown at time t. */
  const socAt = (t) => {
    const wave = 0.5 + 0.4 * Math.sin((t - A0) * 1.4);
    const settled = lerp(lerp(1, 0.72, E.inOutCubic(prog(t, t410 - 0.4, t410 + 0.6))), 0.5, E.inOutCubic(prog(t, t40 - 0.4, t40 + 0.6)));
    // the shuttle eases into "full" around B0: a hard switch here pops the whole pattern in one frame
    return lerp(wave, settled, E.inOutCubic(prog(t, B0 - 0.6, B0 + 0.6)));
  };
  const voltAt = (t) => {
    if (t < B0) return null;
    const v = t < t410 - 0.4 ? 4.2 : t < t40 - 0.4 ? lerp(4.2, 4.1, E.inOutCubic(prog(t, t410 - 0.4, t410 + 0.6))) : lerp(4.1, 4.0, E.inOutCubic(prog(t, t40 - 0.4, t40 + 0.6)));
    return { v, col: v > 4.15 ? C.red : v > 4.05 ? C.amber : C.green };
  };

  function draw(t) {
    const inE = t >= E0 - 0.2;
    ST.begin({ phone: false, cell: true });
    U.update(t, socAt(t), 0);
    // the cell eases down while the rows leave, so the pattern can sit under it
    const cy = lerp(0.55, 0.78, E.inOutCubic(prog(t, E0 - 0.2, E0 + 0.7)));
    K.draw3d(ST.root, cellCam(t, cy), { floor: CELLF });
    // ---- A: how many times can it be recharged?
    const kA = 1 - prog(t, B0 - 0.35, B0);
    if (kA > 0) {
      ctx.save();
      ctx.globalAlpha *= kA;
      kick('TEGANGAN', 64, 372, acc, rise(t, A0 + 0.3, 0.5), { size: 26 });
      head(
        [
          ['Berapa kali', C.ink],
          ['bisa diisi ulang?', acc],
        ],
        540,
        1140,
        prog(t, tBerapa - 0.3, tBerapa + 0.6),
        { size: 76, lh: 86, align: 'center' },
      );
      ctx.restore();
    }
    // ---- B-D: one row per voltage; the rows leave when the pattern is spelled out
    const kRows = 1 - prog(t, E0 - 0.1, E0 + 0.4);
    if (t >= B0 - 0.3 && kRows > 0) {
      ctx.save();
      ctx.globalAlpha *= kRows;
      kick('UMUR SIKLUS', 64, 372, acc, rise(t, B0 + 0.2, 0.5), { size: 26 });
      const va = voltAt(t);
      if (va) chip(`TEGANGAN ${va.v.toFixed(2).replace('.', ',')} V`, 540, 430, va.col, prog(t, B0 + 0.2, B0 + 0.6), { size: 28, align: 'center' });
      for (const r of ROWS) row(r, t);
      ctx.restore();
    }
    // ---- E: the pattern
    if (inE) {
      kick('POLANYA', 64, 372, acc, rise(t, tPolanya - 0.2, 0.5), { size: 26 });
      head(
        [
          ['Tegangan lebih rendah', C.ink],
          ['baterai lebih awet', acc],
        ],
        540,
        1190,
        prog(t, tRendah - 0.4, tRendah + 0.5),
        { size: 76, lh: 86, align: 'center' },
      );
    }
  }

  /** Drawn above the HUD scrim. */
  function over(t) {
    const k = prog(t, tTergantung - 0.2, tTergantung + 0.3) * (1 - prog(t, E1 - 0.5, E1));
    if (k <= 0) return;
    chip('ANGKA: BATTERY UNIVERSITY · TERGANTUNG JENIS BATERAI', 540, 1362, C.dim, k, { size: 20, align: 'center' });
  }

  return { draw, over };
}
