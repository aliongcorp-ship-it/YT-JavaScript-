// Chapter 1 — hook: two phones, two brands, one question.
export function chapter1(K, ST) {
  const { ctx, W, G, ev, C, CH, s0, s1, wt, stage, block, sans, stamp, ring, pop, prog, E, clamp, lerp, rgba, P, bigPill, tag, draw3d, BRAND, SANS, TAU } = K;
  const acc = CH.c1.accent;
  const A = ST.phones.iqoo; // Snapdragon
  const B = ST.phones.poco; // Dimensity
  const XA = -0.92;
  const XB = 0.92;
  const t4 = wt('c1s1', '4 jutaan');
  const tSnap = wt('c1s1', 'Snapdragon');
  const tDim = wt('c1s1', 'Dimensity');
  const tMana = s0('c1s2');
  const tKencang = wt('c1s2', 'kencang?');
  const tMengira = wt('c1s2', 'mengira');
  const tUnggul = wt('c1s2', 'unggul');
  const tJawab = s0('c1s3');
  const tTidak = wt('c1s3', 'tidak');
  const tMerek = wt('c1s3', 'mereknya');
  const tVideo = s0('c1s4');
  const tBandingkan = wt('c1s4', 'bandingkan');
  const tSalah = wt('c1s4', 'salah');

  ev('pop', 0.35);
  ev('pop', t4, { gain: 0.8 });
  ev('whoosh', tSnap - 0.1, { gain: 0.6 });
  ev('ding', tSnap + 0.35, { gain: 0.6 });
  ev('whoosh', tDim - 0.1, { gain: 0.6 });
  ev('ding', tDim + 0.35, { gain: 0.6 });
  ev('pop', tMana);
  ev('pop', tKencang, { gain: 0.7 });
  ev('whoosh', tMengira - 0.05, { gain: 0.5 });
  ev('error', tUnggul, { gain: 0.6 });
  ev('thud', tTidak, { gain: 0.8 });
  ev('thud', tMerek + 0.05);
  ev('ding', tMerek + 0.15, { gain: 0.5 });
  ev('whoosh', tVideo - 0.15);
  ev('pop', tBandingkan);
  ev('pop', tSalah + 0.1, { gain: 0.7 });

  const TGT = [0, 1.35, 0];
  const camAt = (t) => [0, 2.0, lerp(13.6, 12.3, E.inOutCubic(prog(t, 0, 16.5)))];
  const FLOOR = { r0: 2.6, r1: 7.2 };

  function pair(t) {
    ST.hideAll();
    const ka = pop(t, 0.3, 0.5);
    const kb = pop(t, 0.42, 0.5);
    const sway = Math.sin(t * 0.9) * 0.2;
    const sa = E.inOutCubic(prog(t, tSnap - 0.1, tSnap + 0.85));
    const sb = E.inOutCubic(prog(t, tDim - 0.1, tDim + 0.85));
    const out = 1 - E.inCubic(prog(t, tVideo - 0.62, tVideo - 0.34)); // gone before the ring block starts fading in
    ST.stand(A, XA, 0, Math.PI + sway + sa * Math.PI, ka * out, 0);
    ST.stand(B, XB, 0, Math.PI - sway + sb * Math.PI, kb * out, 0);
    draw3d(ST.root, camAt(t), TGT, { floor: FLOOR });
  }

  const pair3d = (t) => {
    {
      pair(t);
      const pa = P(XA, 2.95, 0);
      const pb = P(XB, 2.95, 0);
      // the price class
      const k4 = pop(t, t4, 0.4) * (1 - prog(t, tSnap - 0.45, tSnap - 0.2));
      if (k4 > 0) bigPill('Rp 4 JUTAAN', 540, 378, acc, k4, { fs: 50, h: 92 });
      // brand tags
      const ka = pop(t, tSnap + 0.2, 0.4);
      const kb = pop(t, tDim + 0.2, 0.4);
      const shake = t > tJawab && t < tJawab + 0.5 ? Math.sin((t - tJawab) * 60) * 8 * (1 - (t - tJawab) / 0.5) : 0;
      const up = 1 + 0.14 * E.outCubic(prog(t, tMengira, tMengira + 0.3)) * (1 - prog(t, tJawab - 0.3, tJawab));
      if (ka > 0) bigPill('SNAPDRAGON', pa.x + shake, 378, BRAND.S, ka * up, { fs: 40, h: 78 });
      if (kb > 0) bigPill('DIMENSITY', pb.x - shake, 378, BRAND.D, kb, { fs: 40, h: 78 });
      // the question
      const kq = pop(t, tMana, 0.4) * (1 - prog(t, tJawab - 0.3, tJawab - 0.05));
      if (kq > 0) {
        const kv = pop(t, tMana, 0.4) * (1 - prog(t, tMengira - 0.05, tMengira + 0.15));
        if (kv > 0) G.badge(ctx, 540, 600, 'VS', '#ffffff', { align: 'center', fs: 46, h: 88, color: '#0b0d14' });
        const kk = prog(t, tKencang, tKencang + 0.25);
        if (kk > 0) {
          sans('LEBIH', 540, 720, 34, '#ffffff', { align: 'center', baseline: 'middle', alpha: kk });
          sans('KENCANG?', 540, 768, 34, C.yellow, { align: 'center', baseline: 'middle', alpha: kk });
        }
      }
      // the common assumption
      const kg = pop(t, tMengira + 0.15, 0.4) * (1 - prog(t, tJawab - 0.3, tJawab - 0.05));
      if (kg > 0) {
        ctx.save();
        ctx.translate(540, 612);
        ctx.scale(kg, kg);
        ctx.font = `900 150px ${SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = rgba(BRAND.S, 0.9);
        ctx.shadowBlur = 40;
        ctx.fillStyle = BRAND.S;
        ctx.fillText('>', 0, 0);
        ctx.restore();
        const ku = pop(t, tUnggul, 0.4);
        if (ku > 0) {
          ctx.save();
          ctx.translate(540, 868);
          ctx.scale(ku, ku);
          ctx.font = `900 130px ${SANS}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#ffffff';
          ctx.fillText('?', 0, 0);
          ctx.restore();
          ring(540, 868, t, tUnggul, '#ffffff', { r0: 40, r1: 130, lw: 6 });
        }
      }
      // not that simple
      const kn = pop(t, tTidak, 0.42);
      if (kn > 0) {
        ctx.save();
        ctx.translate(540, 640);
        ctx.scale(kn, kn);
        ctx.shadowColor = rgba(acc, 0.9);
        ctx.shadowBlur = 44;
        sans('≠', 0, 0, 190, '#ffffff', { align: 'center', baseline: 'middle', font: `900 190px ${SANS}` });
        ctx.restore();
        ring(540, 640, t, tTidak, acc, { r0: 60, r1: 230, lw: 8 });
      }
    }
  };
  const pairOver = (t) => {
    if (t > tMerek - 0.05) stamp('BUKAN CUMA MEREK', 540, 1320, t, tMerek, acc, { fs: 74, padX: 46 });
  };

  const tRingOut = s0('c2s1') - 0.32; // the ring leaves before the next chapter takes the stage
  const ring3d = (t) => {
    {
      ST.hideAll();
      const base = 0.5 + (t - tVideo) * 0.42;
      const leave = 1 - E.inCubic(prog(t, tRingOut - 0.32, tRingOut));
      const show = ST.PHONES.map((p, i) => pop(t, tVideo - 0.3 + i * 0.08, 0.45));
      ST.carousel(base, { show: show.map((k) => k * leave), back: false, R: 1.55 });
      draw3d(ST.root, [0, 2.15, 14.6], [0, 1.6, 0], { floor: FLOOR });
      bigPill('KITA BANDINGKAN', 540, 356, acc, pop(t, tBandingkan, 0.42) * (1 - prog(t, tRingOut - 0.3, tRingOut - 0.08)), { fs: 48, h: 90 });
    }
  };
  const ringOver = (t) => {
    const ks = pop(t, tSalah + 0.1, 0.4) * (1 - prog(t, tRingOut - 0.3, tRingOut - 0.08));
    if (ks > 0) tag('BIAR NGGAK SALAH BELI', '5 HP · 5 CHIP · 1 SKOR', 540, 1384, C.yellow, ks, { fs: 34, subFs: 24, maxW: 620 });
  };

  return [block('c1s1', 'c1s3', [0.3, s1('c1s3')], {}, pair3d, pairOver), block('c1s4', 'c1s4', [tVideo, s1('c1s4') + 0.5], { hold: true }, ring3d, ringOver)];
}
