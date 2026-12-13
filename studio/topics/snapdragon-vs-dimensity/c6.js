// Chapter 6 — the verdict: choose by need, compare within a tier, then the comment prompt.
export function chapter6(K, ST) {
  const { ctx, W, G, ev, C, CH, s0, s1, wt, stage, block, sans, stamp, callout, ring, pop, prog, E, clamp, lerp, rgba, P, bigPill, strikePill, tag, draw3d, card, verdict, icon, BRAND, BRAND_NAME, SANS, MONO, TAU, mono, drawText, rr } = K;
  const acc = CH.c6.accent;
  const tPilih = wt('c6s1', 'pilih');
  const tMana = wt('c6s1', 'mana?');
  const tSnap = wt('c6s2', 'Snapdragon');
  const tGame = wt('c6s2', 'game');
  const tStabil = wt('c6s2', 'stabil');
  const tDukungan = wt('c6s2', 'dukungan');
  const tLuas = wt('c6s2', 'luas');
  const tDim = wt('c6s3', 'Dimensity');
  const tPerforma = wt('c6s3', 'performa');
  const tTinggi = wt('c6s3', 'tinggi');
  const tRupiah = wt('c6s3', 'rupiah');
  const tPenting = wt('c6s4', 'penting');
  const tBandingkan = wt('c6s4', 'bandingkan');
  const tSekelas = wt('c6s4', 'sekelas');
  const tLalu = wt('c6s4', 'lalu');
  const tUtuh = wt('c6s4', 'utuh');
  const tTahu = wt('c6s5', 'tahu');
  const tMenang = wt('c6s5', 'menang');
  const tMerek = wt('c6s5', 'mereknya');
  const tKelas = wt('c6s5', 'kelas');
  const tHP = wt('c6s5', 'HP');
  const tTepat = wt('c6s5', 'tepat');
  const tPakai = wt('c6s6', 'pakai');
  const tChip = wt('c6s6', 'chip');
  const tTulis = wt('c6s6', 'Tulis');
  const tKomentar = wt('c6s6', 'komentar');
  const tTail = s1('c6s6') + 0.45;
  const END = K.vo.total + 1;

  ev('pop', s0('c6s1') + 0.05);
  ev('pop', tMana, { gain: 0.9 });
  ev('whoosh', tSnap - 0.15, { gain: 0.7 });
  ev('pop', tGame, { gain: 0.9 });
  ev('pop', tDukungan, { gain: 0.9 });
  ev('whoosh', tDim - 0.15, { gain: 0.7 });
  ev('pop', tPerforma, { gain: 0.9 });
  ev('ding', tRupiah, { gain: 0.7 });
  ev('whoosh', s0('c6s4') - 0.2);
  ev('pop', tBandingkan);
  ev('ding', tSekelas, { gain: 0.7 });
  ev('whoosh', tLalu - 0.1, { gain: 0.7 });
  ev('thud', tUtuh, { gain: 0.7 });
  ev('whoosh', s0('c6s5') - 0.2);
  ev('thud', tMerek + 0.1, { gain: 0.8 });
  ev('thud', tKelas + 0.05, { gain: 1 });
  ev('ding', tTepat, { gain: 0.7 });
  ev('whoosh', s0('c6s6') - 0.2);
  ev('pop', tChip);
  ev('pop', tTulis, { gain: 0.9 });
  ev('ding', tKomentar, { gain: 0.8 });
  ev('whoosh', tTail - 0.15, { gain: 0.6 });
  ev('ding', tTail + 0.25, { gain: 0.7 });

  /** Camera at elevation el (deg) and distance D, aimed so the world origin lands on screen row y. */
  const camFor = (elDeg, D, y, x = 0) => {
    const el = (elDeg * Math.PI) / 180;
    const d = ((y - 864) * D) / (960 / Math.tan((28 * Math.PI) / 360));
    return [[x, D * Math.sin(el) + d * Math.cos(el), D * Math.cos(el) - d * Math.sin(el)], [0, d * Math.cos(el), -d * Math.sin(el)]];
  };
  const front = (ph) => {
    ph.userData.screen.visible = false;
  };
  const qBadge = (x, y, r, k, color, ch) => {
    if (k <= 0) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    ctx.shadowColor = rgba(color, 0.8);
    ctx.shadowBlur = 30;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    sans(ch, 0, 4, r * 1.25, '#0b0d14', { align: 'center', baseline: 'middle', font: `900 ${r * 1.25}px ${SANS}` });
    ctx.restore();
  };

  // ---- A: two phones, two reasons
  const L = ST.phones.iqoo;
  const R = ST.phones.gt30;
  const a3d = (t) => {
    ST.hideAll();
    front(L);
    front(R);
    const kl = pop(t, s0('c6s1') - 0.2, 0.5);
    const kr = pop(t, s0('c6s1') - 0.1, 0.5);
    const out = 1 - E.inCubic(prog(t, tAOut - 0.3, tAOut));
    const focusL = E.inOutCubic(prog(t, tSnap - 0.1, tSnap + 0.4)) * (1 - E.inOutCubic(prog(t, tDim - 0.1, tDim + 0.4)));
    const focusR = E.inOutCubic(prog(t, tDim - 0.1, tDim + 0.4));
    ST.stand(L, -1.15 - 0.12 * focusL + 0.1 * focusR, 0.2 * focusL, 0.34 + Math.sin(t * 0.8) * 0.05, 0.62 * kl * (1 + 0.1 * focusL) * out, 0);
    ST.stand(R, 1.15 + 0.12 * focusR - 0.1 * focusL, 0.2 * focusR, -0.34 + Math.sin(t * 0.8 + 1) * 0.05, 0.62 * kr * (1 + 0.1 * focusR) * out, 0);
    const [cam, tgt] = camFor(8, lerp(14.2, 13.4, E.inOutCubic(prog(t, s0('c6s1'), s1('c6s3')))), 930);
    draw3d(ST.root, cam, tgt, { floor: { r0: 2.8, r1: 7.5, reflect: 0.5 } });
    bigPill('SNAPDRAGON', 270, 356, BRAND.S, pop(t, s0('c6s1') + 0.15, 0.4), { fs: 36, h: 68 });
    bigPill('DIMENSITY', 810, 356, BRAND.D, pop(t, s0('c6s1') + 0.25, 0.4), { fs: 36, h: 68 });
    const kq = pop(t, tMana - 0.05, 0.4) * (1 - prog(t, tSnap - 0.3, tSnap));
    qBadge(540, 680, 64, kq, acc, '?');
  };
  function reasonCard(x, title, col, k, rows) {
    if (k <= 0) return;
    const w = 480;
    const h = 262;
    const y = 962;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(k, k);
    ctx.translate(-w / 2, -h / 2);
    card(0, 0, w, h, { glow: col, glowA: 0.4 });
    rr(ctx, 22, 20, w - 44, 62, 31);
    ctx.fillStyle = col;
    ctx.fill();
    drawText(ctx, title, w / 2, 52, { size: 30, align: 'center', baseline: 'middle', color: '#0b0d14', font: `900 30px ${SANS}` });
    rows.forEach(([str, kr, tt], i) => {
      if (kr <= 0) return;
      const yy = 128 + i * 70;
      ctx.save();
      ctx.globalAlpha *= clamp(kr * 2);
      ctx.fillStyle = '#3ddc97';
      ctx.beginPath();
      ctx.arc(52, yy, 23, 0, TAU);
      ctx.fill();
      icon(ctx, 'check', 52, yy, 30, '#0b0d14', 5.5);
      drawText(ctx, str, 92, yy + 1, { size: 27, baseline: 'middle', color: '#ffffff', font: `800 27px ${SANS}` });
      ctx.restore();
      ring(52, yy, tt, tt, '#3ddc97', { r0: 20, r1: 70, lw: 5 });
    });
    ctx.restore();
  }
  const aOver = (t) => {
    reasonCard(40, 'PILIH SNAPDRAGON', BRAND.S, pop(t, tSnap, 0.42), [
      ['GAME PALING STABIL', pop(t, tGame, 0.36), tGame],
      ['DUKUNGAN APLIKASI LUAS', pop(t, tDukungan, 0.36), tDukungan],
    ]);
    reasonCard(560, 'PILIH DIMENSITY', BRAND.D, pop(t, tDim, 0.42), [
      ['PERFORMA TERTINGGI', pop(t, tPerforma, 0.36), tPerforma],
      ['PER RUPIAH', pop(t, tRupiah, 0.36), tRupiah],
    ]);
  };

  // ---- B: compare chips of the same tier, then look at the whole phone
  const PAIRS = [['6g3', -1.32, -1.0], ['7300', -0.15, -1.0], ['7s3', -1.32, 1.0], ['7400', -0.15, 1.0]];
  const TOPX = 1.28;
  const PX = [-1.72, -0.86, 0, 0.86, 1.72];
  const PSC = 0.62; // scale of the four tier chips
  const TSC = 0.8; // scale of the 8350 above them
  const tB0 = s0('c6s4') - 0.1; // stage start of this block
  const tAOut = tB0 - 0.32; // block A hands over here: its phones shrink away first
  const shut = (ch) => {
    ch.userData.explode(0);
    for (const k in ch.userData.blocks) ch.userData.blocks[k].material.alpha = 0;
    ch.userData.setCores(0);
  };
  const b3d = (t) => {
    ST.hideAll();
    PAIRS.forEach(([key, x, z], i) => {
      const ch = ST.chips[key];
      ST.place(ch, x, z, PSC * pop(t, tB0 - 0.28 + i * 0.07, 0.42), 0);
      shut(ch);
    });
    const top = ST.chips['8350'];
    ST.place(top, TOPX, 0, TSC * pop(t, tBandingkan + 0.15, 0.42), 0);
    shut(top);
    ST.PHONES.forEach((p, i) => {
      const ph = ST.phones[p.key];
      front(ph);
      const s = 0.4 * E.outBack(prog(t, tLalu - 0.05 + i * 0.07, tLalu + 0.45 + i * 0.07));
      ST.stand(ph, PX[i], -2.2, -PX[i] * 0.06, s, 0);
    });
    const push = E.inOutCubic(prog(t, s0('c6s4'), s1('c6s4')));
    const [cam, tgt] = camFor(30, lerp(17.0, 16.0, push), 900);
    draw3d(ST.root, cam, tgt, { floor: { r0: 3.6, r1: 9, reflect: 0.45 } });
    bigPill('BANDINGKAN YANG SETARA', 540, 372, acc, pop(t, tBandingkan, 0.4), { fs: 40, h: 76 });
    // "≈" between the two chips of a tier
    for (const z of [-1.0, 1.0]) {
      const k = pop(t, tSekelas - 0.05, 0.36);
      if (k <= 0) continue;
      const q = P(-0.735, 0.1, z);
      ctx.save();
      ctx.translate(q.x, q.y - 2);
      ctx.scale(k, k);
      sans('≈', 0, 0, 64, acc, { align: 'center', baseline: 'middle', font: `900 64px ${SANS}`, shadow: 'rgba(0,0,0,0.85)', blur: 16 });
      ctx.restore();
    }
    // chip names
    for (const [key, x, z, sc, dt] of [...PAIRS.map(([key, x, z], i) => [key, x, z, PSC, tBandingkan - 0.1 + i * 0.08]), ['8350', TOPX, 0, TSC, tBandingkan + 0.3]]) {
      const kn = pop(t, dt, 0.36);
      if (kn <= 0) continue;
      const q = P(x, 0, z + 0.75 * sc);
      const c = ST.CHIPS.find((c) => c.key === key);
      sans(c.label, q.x, q.y + 26, 26, BRAND[c.brand], { align: 'center', baseline: 'middle', alpha: clamp(kn), font: `800 26px ${SANS}`, shadow: 'rgba(0,0,0,0.85)', blur: 10 });
    }
    const k3 = pop(t, tSekelas + 0.15, 0.36);
    if (k3 > 0) tag('DI ATASNYA', null, P(TOPX, 0, 0.68).x, P(TOPX, 0, 0.68).y + 92, BRAND.D, k3, { fs: 26, maxW: 300 });
  };
  const bOver = (t) => {
    const k = pop(t, tLalu, 0.4);
    if (k > 0) bigPill('LIHAT HP-NYA SECARA UTUH', 540, 1338, acc, k, { fs: 38, h: 76 });
  };

  // ---- C: the brand loses, the tier and the phone win
  const ROW = [-1.6, -0.8, 0, 0.8, 1.6];
  const row3d = (t, y, s, a, b) => {
    ST.hideAll();
    ST.PHONES.forEach((p, i) => {
      const ph = ST.phones[p.key];
      front(ph);
      const k = pop(t, a + i * 0.07, 0.45);
      ST.stand(ph, ROW[i], 0, -ROW[i] * 0.1 + Math.sin(t * 0.9 + i) * 0.05, s * k, 0.04 * Math.sin(t * 2 + i * 0.8) * k);
    });
    const push = E.inOutCubic(prog(t, a, b));
    const [cam, tgt] = camFor(10, lerp(16.4, 15.5, push), y);
    draw3d(ST.root, cam, tgt, { floor: { r0: 3.2, r1: 8.5, reflect: 0.5 } });
  };
  const c3d = (t) => row3d(t, 1090, 0.56, s0('c6s5') - 0.15, s1('c6s5'));
  const cOver = (t) => {
    const ks = E.outCubic(prog(t, tMerek, tMerek + 0.3));
    const k = pop(t, tMenang - 0.1, 0.4);
    if (k > 0) {
      strikePill('SNAPDRAGON', 290, 384, k, ks, { fs: 38, h: 78 });
      strikePill('DIMENSITY', 790, 384, k, ks, { fs: 38, h: 78 });
    }
    if (t > tKelas) stamp('KELAS CHIP + HP YANG TEPAT', 540, 560, t, tKelas + 0.05, acc, { fs: 56, padX: 38 });
  };

  // ---- D: your turn + end card
  const d3d = (t) => row3d(t, 1120, 0.56, s0('c6s6') - 0.15, END);
  const dOver = (t) => {
    // question card
    const kq = pop(t, tChip - 0.1, 0.42) * (1 - prog(t, tTail - 0.1, tTail + 0.12));
    if (kq > 0) {
      ctx.save();
      ctx.translate(540, 470);
      ctx.scale(kq, kq);
      card(-470, -130, 940, 260, { glow: acc, glowA: 0.3 });
      sans('KAMU PAKAI CHIP APA?', 0, -46, 66, '#ffffff', { align: 'center', baseline: 'middle', font: `900 66px ${SANS}` });
      sans('DI HP SEKARANG?', 0, 50, 56, acc, { align: 'center', baseline: 'middle', font: `900 56px ${SANS}` });
      ctx.restore();
      ring(540, 470, t, tChip - 0.1, acc, { r0: 90, r1: 560, lw: 8 });
    }
    // end card
    const ke = pop(t, tTail, 0.45);
    if (ke > 0) {
      ctx.save();
      ctx.translate(540, 470);
      ctx.scale(ke, ke);
      card(-470, -130, 940, 260, { glow: acc, glowA: 0.3 });
      sans('PILIH SESUAI KEBUTUHAN', 0, -46, 62, '#ffffff', { align: 'center', baseline: 'middle', font: `900 62px ${SANS}` });
      sans('BANDINGKAN CHIP YANG SETARA', 0, 50, 42, acc, { align: 'center', baseline: 'middle', font: `900 42px ${SANS}` });
      ctx.restore();
    }
    // comment box with typed text
    const kc = pop(t, tTulis - 0.12, 0.4);
    if (kc > 0) {
      const str = 'Tulis chip HP kamu...';
      const n = Math.floor(clamp((t - tTulis) / 0.9) * str.length);
      const shown = str.slice(0, n);
      ctx.save();
      ctx.translate(540, 1338);
      const pulse = 1 + 0.012 * Math.sin(t * 5);
      ctx.scale(kc * pulse, kc * pulse);
      rr(ctx, -440, -78, 880, 156, 78);
      ctx.fillStyle = 'rgba(20,26,52,0.96)';
      ctx.shadowColor = rgba(acc, 0.5);
      ctx.shadowBlur = 30;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 5;
      ctx.strokeStyle = acc;
      ctx.stroke();
      ctx.fillStyle = acc;
      ctx.beginPath();
      ctx.arc(-356, 0, 48, 0, TAU);
      ctx.fill();
      icon(ctx, 'comment', -356, 0, 50, '#0b0d14', 6);
      sans(shown, -282, 0, 40, n ? '#ffffff' : 'rgba(255,255,255,0.5)', { baseline: 'middle', font: `800 40px ${SANS}` });
      if (Math.floor(t * 2.5) % 2 === 0) {
        ctx.fillStyle = acc;
        ctx.fillRect(-282 + K.textWidth(ctx, shown, 40) + 8, -26, 5, 52);
      }
      ctx.restore();
    }
  };

  return [
    block('c6s1', 'c6s3', [s0('c6s1') - 0.3, tAOut], {}, a3d, aOver),
    block('c6s4', 'c6s4', [s0('c6s4') - 0.1, s0('c6s5') - 0.1], {}, b3d, bOver),
    block('c6s5', 'c6s5', [s0('c6s5') - 0.1, s0('c6s6') - 0.1], {}, c3d, cOver),
    block('c6s6', 'c6s6', [s0('c6s6') - 0.1, END], { hold: true, until: END }, d3d, dOver),
  ];
}
