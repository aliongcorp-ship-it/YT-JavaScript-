// Chapter 3 — open the chip: CPU, GPU, ISP, modem; Adreno vs Mali; cores and clocks.
export function chapter3(K, ST) {
  const { ctx, W, G, ev, C, CH, s0, s1, wt, stage, block, sans, stamp, callout, ring, pop, prog, E, clamp, lerp, rgba, P, bigPill, tag, draw3d, card, BRAND, BRAND_NAME, SANS, TAU, mono, drawText, rr } = K;
  const acc = CH.c3.accent;
  const tBuka = wt('c3s1', 'buka');
  const tCPU = wt('c3s2', 'CPU');
  const tGPU = wt('c3s2', 'GPU');
  const tISP = wt('c3s3', 'ISP');
  const tModem = wt('c3s3', 'modem');
  const tDua = s0('c3s4');
  const tSnap = wt('c3s4', 'Snapdragon');
  const tAdreno = wt('c3s4', 'Adreno');
  const tDim = wt('c3s4', 'Dimensity');
  const tMali = wt('c3s4', 'Mali');
  const t4nm = wt('c3s5', '4 nm');
  const t5G = wt('c3s5', '5G');
  const tInti = wt('c3s6', 'jumlah');
  const tClock = wt('c3s6', 'kecepatan');
  const tJenis = wt('c3s6', 'jenis');
  const tAdreno2 = wt('c3s6', 'Adreno');
  const tOptimasi = wt('c3s6', 'optimasi');
  const tMali2 = wt('c3s6', 'Mali');
  const tDuaInti = wt('c3s6', 'dua');
  const t8350 = wt('c3s6', '8350');
  const tEnam = wt('c3s6', 'enam');
  const tB = tAdreno2 - 0.5;

  ev('pop', s0('c3s1') - 0.2);
  ev('whoosh', tBuka - 0.1);
  ev('thud', tBuka + 0.75, { gain: 0.6 });
  ev('pop', tCPU);
  ev('pop', tGPU);
  ev('pop', tISP);
  ev('pop', tModem);
  ev('whoosh', tDua - 0.15);
  ev('pop', tSnap, { gain: 0.8 });
  ev('ding', tAdreno, { gain: 0.6 });
  ev('pop', tDim, { gain: 0.8 });
  ev('ding', tMali, { gain: 0.6 });
  ev('thud', t4nm, { gain: 0.7 });
  ev('thud', t5G, { gain: 0.7 });
  ev('whoosh', s0('c3s6') - 0.15);
  ev('pop', tInti, { gain: 0.8 });
  ev('pop', tClock, { gain: 0.8 });
  ev('pop', tJenis, { gain: 0.8 });
  ev('whoosh', tB, { gain: 0.6 });
  ev('ding', tAdreno2, { gain: 0.6 });
  ev('pop', tOptimasi, { gain: 0.7 });
  ev('pop', tMali2, { gain: 0.7 });
  ev('thud', tDuaInti, { gain: 0.8 });
  ev('ding', tDuaInti + 0.1, { gain: 0.5 });
  ev('thud', tEnam, { gain: 0.9 });
  ev('ding', tEnam + 0.1, { gain: 0.6 });

  const A = ST.chips['7s3'];
  const B = ST.chips['7400'];
  const Cc = ST.chips['8350'];
  const BL = { cpu: [0.31, 0.25], gpu: [0.78, 0.28], isp: [0.2, 0.63], npu: [0.5, 0.76], modem: [0.8, 0.76] };
  /** Screen position of a die block of a chip. */
  const blockAt = (chip, name, lift = 0) => {
    const s = chip.userData.s * 0.66 * chip.scale.x;
    const [u, v] = BL[name];
    return P(chip.position.x + (u - 0.5) * s, 0.08 + lift, chip.position.z + (v - 0.5) * s);
  };
  const glowBlock = (chip, name, a) => {
    for (const k in chip.userData.blocks) chip.userData.blocks[k].material.alpha = k === name ? a * 0.8 : 0;
  };
  /** Camera at elevation el (deg) and distance D, aimed so the world origin lands on screen row y. */
  const FOCAL = (H_px) => (H_px * 0.5) / Math.tan((28 * Math.PI) / 360);
  const camFor = (elDeg, D, y) => {
    const el = (elDeg * Math.PI) / 180;
    const d = ((y - 864) * D) / FOCAL(1920);
    const cam = [0, D * Math.sin(el) + d * Math.cos(el), D * Math.cos(el) - d * Math.sin(el)];
    return [cam, [0, d * Math.cos(el), -d * Math.sin(el)]];
  };
  const EL = 36;
  const pulse = (t, a, b) => E.outCubic(prog(t, a, a + 0.25)) * (1 - prog(t, b - 0.12, b + 0.12));

  // ---- one big chip, lid lifted: the parts every chipset has
  const BIG_S = 0.8;
  const PARTS = [
    { key: 'cpu', t: tCPU, text: 'CPU · APLIKASI', side: -1, dy: -150, col: '#ff8a5c' },
    { key: 'gpu', t: tGPU, text: 'GPU · GRAFIS & GAME', side: 1, dy: -150, col: '#5cc8ff' },
    { key: 'isp', t: tISP, text: 'ISP · OLAH FOTO', side: -1, dy: 190, col: '#c58cff' },
    { key: 'modem', t: tModem, text: 'MODEM · SINYAL', side: 1, dy: 190, col: '#ffd166' },
  ];

  const big3d = (t) => {
    ST.hideAll();
    ST.place(ST.big, 0, 0, BIG_S * pop(t, s0('c3s1') - 0.25, 0.5), 0);
    ST.big.userData.explode(E.inOutCubic(prog(t, tBuka - 0.1, tBuka + 0.85)));
    const al = { cpu: pulse(t, tCPU, tGPU), gpu: pulse(t, tGPU, tISP), isp: pulse(t, tISP, tModem), npu: 0, modem: pulse(t, tModem, tDua + 1) };
    for (const k in al) ST.big.userData.blocks[k].material.alpha = al[k] * 0.8;
    const push = E.inOutCubic(prog(t, s0('c3s1'), tDua));
    const [cam, tgt] = camFor(EL, lerp(14.4, 13.2, push), 1000);
    draw3d(ST.root, cam, tgt, { floor: { r0: 3.0, r1: 8, reflect: 0.4 } });
    for (const p of PARTS) {
      const k = pop(t, p.t, 0.4);
      if (k <= 0) continue;
      const q = blockAt(ST.big, p.key);
      const fs = 28;
      const w = K.pillW(p.text, fs);
      const x = p.side < 0 ? 44 : W - 44 - w;
      callout(p.text, x, q.y + p.dy - 29, q.x, q.y, p.col, clamp(k), { h: 58, fs, from: p.side < 0 ? 'right' : 'left' });
      ring(q.x, q.y, t, p.t, p.col, { r0: 14, r1: 90, lw: 5 });
    }
  };
  const bigOver = (t) => {
    bigPill('SEMUA CHIPSET PUNYA BAGIAN YANG SAMA', 540, 1372, acc, pop(t, s0('c3s2') + 0.1, 0.4), { fs: 29, h: 64 });
  };

  // ---- two chips side by side: Adreno vs Mali, 4 nm, 5G
  const two3d = (t) => {
    ST.hideAll();
    ST.place(A, -1.0, 0, pop(t, tSnap - 0.1, 0.45), 0);
    ST.place(B, 1.0, 0, pop(t, tDim - 0.1, 0.45), 0);
    A.userData.explode(E.inOutCubic(prog(t, tSnap + 0.1, tSnap + 0.9)));
    B.userData.explode(E.inOutCubic(prog(t, tDim + 0.1, tDim + 0.9)));
    glowBlock(A, 'gpu', E.outCubic(prog(t, tAdreno, tAdreno + 0.3)));
    glowBlock(B, 'gpu', E.outCubic(prog(t, tMali, tMali + 0.3)));
    const push = E.inOutCubic(prog(t, tDua, s0('c3s6')));
    const [cam, tgt] = camFor(EL, lerp(14.2, 13.2, push), 960);
    draw3d(ST.root, cam, tgt, { floor: { r0: 3.0, r1: 8, reflect: 0.4 } });
    bigPill('SNAPDRAGON', 300, 356, BRAND.S, pop(t, tSnap, 0.4), { fs: 40, h: 76 });
    bigPill('DIMENSITY', 780, 356, BRAND.D, pop(t, tDim, 0.4), { fs: 40, h: 76 });
    const qa = blockAt(A, 'gpu');
    const qb = blockAt(B, 'gpu');
    ring(qa.x, qa.y, t, tAdreno, '#5cc8ff', { r0: 16, r1: 110, lw: 6 });
    ring(qb.x, qb.y, t, tMali, '#5cc8ff', { r0: 16, r1: 110, lw: 6 });
  };
  const twoOver = (t) => {
    tag('GPU: ADRENO', null, 300, 1200, BRAND.S, pop(t, tAdreno, 0.4), { fs: 36, maxW: 420 });
    tag('GPU: MALI', null, 780, 1200, BRAND.D, pop(t, tMali, 0.4), { fs: 36, maxW: 420 });
    const k4 = pop(t, t4nm, 0.42);
    const k5 = pop(t, t5G, 0.42);
    bigPill('4 NM', 400, 1352, acc, k4, { fs: 42, h: 72 });
    if (k5 > 0) sans('+', 545, 1350, 56, '#ffffff', { align: 'center', baseline: 'middle', alpha: clamp(k5) });
    bigPill('5G', 690, 1352, acc, k5, { fs: 42, h: 72 });
  };

  // ---- what differs: CPU cores and clocks, then GPU cores
  const CORE = [
    { chip: '7s Gen 3', brand: 'S', rows: [['2.5', '2.4', '2.4', '2.4'], ['1.8', '1.8', '1.8', '1.8']], big: [true, false], sum: '1 + 3 + 4 INTI', gpu: 'GPU: ADRENO 810' },
    { chip: '7400', brand: 'D', rows: [['2.6', '2.6', '2.6', '2.6'], ['2.0', '2.0', '2.0', '2.0']], big: [true, false], sum: '4 + 4 INTI', gpu: 'GPU: MALI-G615' },
  ];

  function coreCard(x, y, w, c, t, i) {
    const k = pop(t, tInti - 0.1 + i * 0.12, 0.42);
    if (k <= 0) return;
    const col = BRAND[c.brand];
    const cs = 92;
    const gap = 12;
    const h = 468;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(k, k);
    ctx.translate(-w / 2, -h / 2);
    card(0, 0, w, h, { glow: col, glowA: 0.4 });
    drawText(ctx, `${BRAND_NAME[c.brand]} ${c.chip}`, 28, 54, { size: 31, color: col });
    let n = 0;
    c.rows.forEach((row, r) => {
      row.forEach((ghz, j) => {
        const kc = pop(t, tInti + 0.1 + n * 0.045, 0.3);
        n++;
        if (kc <= 0) return;
        const cx = (w - (4 * cs + 3 * gap)) / 2 + j * (cs + gap);
        const cy = 82 + r * (cs + gap);
        ctx.save();
        ctx.translate(cx + cs / 2, cy + cs / 2);
        ctx.scale(kc, kc);
        rr(ctx, -cs / 2, -cs / 2, cs, cs, 18);
        ctx.fillStyle = c.big[r] ? col : 'rgba(255,255,255,0.1)';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = c.big[r] ? 'rgba(255,255,255,0.85)' : rgba(col, 0.9);
        ctx.stroke();
        const kg = pop(t, tClock + n * 0.03, 0.3);
        if (kg > 0) {
          const ink = c.big[r] ? '#0b0d14' : '#ffffff';
          drawText(ctx, ghz, 0, -4, { size: 32, align: 'center', baseline: 'middle', color: ink, alpha: clamp(kg), font: `800 32px ${SANS}` });
          drawText(ctx, 'GHz', 0, 26, { size: 17, align: 'center', baseline: 'middle', color: ink, alpha: clamp(kg), font: `700 17px ${SANS}` });
        }
        ctx.restore();
      });
    });
    const ks = prog(t, tInti + 0.5, tInti + 0.75);
    drawText(ctx, c.sum, w / 2, 340, { size: 34, align: 'center', color: '#ffffff', alpha: ks, font: `800 34px ${SANS}` });
    const kgpu = pop(t, tJenis, 0.4);
    if (kgpu > 0) {
      ctx.save();
      ctx.translate(w / 2, 410);
      ctx.scale(kgpu, kgpu);
      rr(ctx, -w / 2 + 28, -34, w - 56, 68, 18);
      ctx.fillStyle = 'rgba(92,200,255,0.16)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#5cc8ff';
      ctx.stroke();
      drawText(ctx, c.gpu, 0, 2, { size: 30, align: 'center', baseline: 'middle', color: '#bfe9ff', font: `800 30px ${SANS}` });
      ctx.restore();
    }
    ctx.restore();
  }

  const X3 = [-1.2, 0, 1.2];
  const S3 = 0.72;
  const cores3d = (t) => {
    ST.hideAll();
    const kB = E.inOutCubic(prog(t, tB, tB + 0.85));
    ST.place(A, lerp(-1.2, X3[0], kB), 0, lerp(1, S3, kB), 0);
    ST.place(B, lerp(1.2, X3[1], kB), 0, lerp(1, S3, kB), 0);
    ST.place(Cc, X3[2], 0, S3 * pop(t, tB + 0.25, 0.45), 0);
    for (const ch of [A, B, Cc]) ch.userData.explode(kB);
    const gA = pulse(t, tAdreno2, tMali2) + E.outCubic(prog(t, tMali2, tMali2 + 0.3)) * 0.35;
    glowBlock(A, 'gpu', clamp(gA));
    glowBlock(B, 'gpu', E.outCubic(prog(t, tMali2, tMali2 + 0.3)));
    glowBlock(Cc, 'gpu', E.outCubic(prog(t, t8350, t8350 + 0.3)));
    B.userData.setCores(E.outBack(prog(t, tDuaInti - 0.1, tDuaInti + 0.45)));
    Cc.userData.setCores(E.outBack(prog(t, tEnam - 0.1, tEnam + 0.45)));
    const [cam, tgt] = camFor(EL, lerp(15, 13.6, kB), lerp(1130, 800, kB));
    draw3d(ST.root, cam, tgt, { floor: { r0: 3.2, r1: 9, reflect: 0.4 } });
    // CPU core cards
    if (kB < 0.98) {
      ctx.save();
      ctx.globalAlpha *= 1 - prog(t, tB - 0.1, tB + 0.25);
      coreCard(40, 318, 480, CORE[0], t, 0);
      coreCard(560, 318, 480, CORE[1], t, 1);
      ctx.restore();
    }
    // GPU core counts
    if (kB > 0.3) {
      const k1 = pop(t, tOptimasi, 0.4);
      if (k1 > 0) bigPill('OPTIMASI MATANG', 200, 950, BRAND.S, k1, { fs: 28, h: 58 });
      const bigNum = (x, str, k) => {
        if (k <= 0) return;
        ctx.save();
        ctx.translate(x, 948);
        ctx.scale(k, k);
        sans(str, 0, 0, 74, '#7fd4ff', { align: 'center', baseline: 'middle', font: `900 74px ${SANS}`, shadow: 'rgba(0,0,0,0.9)', blur: 18 });
        ctx.restore();
      };
      bigNum(540, '2 INTI', pop(t, tDuaInti, 0.42));
      bigNum(880, '6 INTI', pop(t, tEnam, 0.42));
    }
  };
  const coresOver = (t) => {
    const kB = E.inOutCubic(prog(t, tB, tB + 0.85));
    if (kB < 0.5) return;
    tag('ADRENO 810', null, 200, 1064, '#5cc8ff', pop(t, tAdreno2, 0.4), { fs: 28, maxW: 320 });
    tag('MALI-G615', null, 540, 1064, '#5cc8ff', pop(t, tMali2, 0.4), { fs: 28, maxW: 320 });
    tag('MALI-G615', null, 880, 1064, '#5cc8ff', pop(t, t8350, 0.4), { fs: 28, maxW: 320 });
    bigPill('SNAPDRAGON', 200, 1352, BRAND.S, pop(t, tAdreno2, 0.4), { fs: 30, h: 60 });
    bigPill('DIMENSITY', 710, 1352, BRAND.D, pop(t, tMali2, 0.4), { fs: 30, h: 60 });
  };

  return [
    block('c3s1', 'c3s3', [s0('c3s1') - 0.25, tDua - 0.1], {}, big3d, bigOver),
    block('c3s4', 'c3s5', [tDua - 0.1, s0('c3s6') - 0.1], {}, two3d, twoOver),
    block('c3s6', 'c3s6', [s0('c3s6') - 0.1, s1('c3s6') + 0.5], { hold: true }, cores3d, coresOver),
  ];
}
