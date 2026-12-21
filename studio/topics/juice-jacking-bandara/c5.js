// Chapter 5 — how to stay safe: the four-row checklist that fills up sentence by sentence.
export function chapter5(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, glow, pop, prog, E, clamp, lerp, rr, rgba, icon, glassC, bolt, verdict, TAU } = K;
  const acc = CH.c5.accent;
  const ROWS = ['c5s2', 'c5s3', 'c5s4', 'c5s5'];
  const ROW_Y = [540, 716, 892, 1068];
  const ROW_TEXT = [
    'COLOK KE STOPONTAK, BUKAN TIANG',
    'JALUR DATA DIPUTUS DI KABEL',
    'ISI POWER BANK DULU DI KAMAR',
    'PENGISIAN TANPA KABEL DATA',
  ];

  // ---- events
  ev('pop', s0('c5s1') + 0.15, { gain: 0.75 });
  ROWS.forEach((id, i) => {
    ev('pop', s0(id) + 0.1, { gain: 0.75 });
    ev('ding', s0(id) + 0.6, { gain: 0.55 });
  });
  ev('chime', s0('c5s5') + 1.3, { gain: 0.7 });

  /** One glyph per row, drawn inside the row's icon tile. */
  function rowGlyph(i, x, y) {
    ctx.save();
    ctx.strokeStyle = acc;
    ctx.fillStyle = acc;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (i === 0) {
      bolt(x, y, 52, acc);
    } else if (i === 1) {
      ctx.beginPath();
      ctx.moveTo(x - 34, y);
      ctx.lineTo(x - 10, y);
      ctx.moveTo(x + 10, y);
      ctx.lineTo(x + 34, y);
      ctx.stroke();
      icon(ctx, 'cut', x, y, 54, acc, 5);
    } else if (i === 2) {
      rr(ctx, x - 32, y - 24, 58, 48, 9);
      ctx.stroke();
      rr(ctx, x + 28, y - 11, 9, 22, 4);
      ctx.fill();
      bolt(x - 3, y, 30, acc);
    } else {
      ctx.beginPath();
      ctx.arc(x, y + 26, 14, 0, TAU);
      ctx.fill();
      for (const r of [26, 40]) {
        ctx.beginPath();
        ctx.arc(x, y + 26, r, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function checklist(t) {
    stage(t, s0('c5s1'), s1('c5s5'), (t) => {
      const k = pop(t, s0('c5s1') + 0.15, 0.5);
      if (k <= 0) return;
      ctx.save();
      ctx.translate(540, 830);
      ctx.scale(k, k);
      ctx.translate(-540, -830);
      glassC(ctx, 70, 380, 940, 900, { r: 40, glow: acc, glowA: 0.18 });
      const kh = prog(t, s0('c5s1') + 0.3, s0('c5s1') + 0.7);
      if (kh > 0) sans('4 CARA AMAN COLOK DI MANA SAJA', 540, 466, 40, C.ink, { align: 'center', alpha: clamp(kh * 1.4) });

      // ghost rows show the shape of the list before each row arrives
      ROW_Y.forEach((y, i) => {
        const t0 = s0(ROWS[i]);
        if (t < t0 - 0.05) {
          rr(ctx, 110, y, 860, 150, 26);
          ctx.fillStyle = 'rgba(255,255,255,0.03)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.1)';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      });

      ROW_Y.forEach((y, i) => {
        const t0 = s0(ROWS[i]);
        const kr = pop(t, t0 + 0.1, 0.45);
        if (kr <= 0) return;
        const ccx = 540;
        ctx.save();
        ctx.translate(ccx, y + 75);
        ctx.scale(kr, kr);
        ctx.translate(-ccx, -(y + 75));
        rr(ctx, 110, y, 860, 150, 26);
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fill();
        ctx.strokeStyle = rgba(acc, 0.55);
        ctx.lineWidth = 3;
        ctx.stroke();
        // icon tile
        rr(ctx, 140, y + 35, 80, 80, 20);
        ctx.fillStyle = rgba(acc, 0.14);
        ctx.fill();
        ctx.strokeStyle = rgba(acc, 0.7);
        ctx.lineWidth = 2.5;
        ctx.stroke();
        rowGlyph(i, 180, y + 75);
        sans(ROW_TEXT[i], 250, y + 78, 35, 'rgba(255,255,255,0.92)', { baseline: 'middle', alpha: clamp(prog(t, t0 + 0.2, t0 + 0.5)) });
        ctx.restore();
        // the check lands a beat after the row
        if (t >= t0 + 0.55) verdict('check', 912, y + 75, 44, t, t0 + 0.55, C.green);
      });
      ctx.restore();
    });
  }

  return [{ a: 'c5s1', b: 'c5s5', draw: checklist }];
}
