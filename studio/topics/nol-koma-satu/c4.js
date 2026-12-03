// Chapter 4 — the consequences: === fails, the tiny difference, and a checkout that does not add up.
export function chapter4(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, type, windowFrame, stamp, verdict, pop, prog, E, clamp, lerp, rr, rgba, glow, ring, arrow, glassC, callout, drawText } = K;
  const { SANS, MONO, TAU, hash } = G;
  const acc = CH.c4.accent;

  // ------------------------------------------------------------------ === is false
  const T = [w0('c4s1', 3), w0('c4s1', 4), w0('c4s1', 5), w0('c4s1', 6), w0('c4s1', 7)];
  const tQ = w0('c4s2', 0);
  const tFalse = w0('c4s2', 1);
  ev('keypop', T[0], { p: 0 });
  ev('keypop', T[1], { p: 4 });
  ev('keypop', T[2], { p: 7 });
  ev('pop', T[3], { gain: 0.9 });
  ev('keypop', T[4], { p: 12 });
  ev('pop', tQ, { gain: 0.8 });
  ev('error', tFalse);
  ev('thud', tFalse + 0.02, { gain: 0.7 });

  function compare(t) {
    stage(t, s0('c4s1'), s1('c4s2'), (t) => {
      const X = 60;
      const Y = 350;
      const bad = prog(t, tFalse, tFalse + 0.2);
      windowFrame(X, Y, 960, 480, 'perbandingan', { glow: bad > 0 ? C.red : acc, glowA: 0.25 + 0.5 * bad });
      const fs = 84;
      const cw = fs * 0.6;
      const toks = [
        ['0.1', T[0], C.ink],
        ['+', T[1], C.cyan],
        ['0.2', T[2], C.ink],
        ['===', T[3], C.yellow],
        ['0.3', T[4], C.ink],
      ];
      const total = toks.reduce((a, [s]) => a + s.length, 0) + (toks.length - 1);
      let x = (W - total * cw) / 2;
      const y = Y + 270;
      for (const [s, t0, col] of toks) {
        const k = pop(t, t0, 0.3);
        const ghost = prog(t, s0('c4s1') - 0.1, s0('c4s1') + 0.3);
        if (k <= 0) {
          // ghost slot until the word is spoken
          ctx.save();
          ctx.globalAlpha *= ghost;
          rr(ctx, x - 6, y - 58, s.length * cw + 12, 116, 18);
          ctx.setLineDash([10, 9]);
          ctx.strokeStyle = 'rgba(255,255,255,0.24)';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.restore();
          mono(s, x + (s.length * cw) / 2, y, fs, 'rgba(255,255,255,0.3)', { align: 'center', baseline: 'middle', alpha: ghost });
        } else {
          ctx.save();
          ctx.translate(x + (s.length * cw) / 2, y);
          ctx.scale(k, k);
          mono(s, 0, 0, fs, col, { align: 'center', baseline: 'middle', shadow: col === C.ink ? null : rgba(col, 0.85), blur: 24 });
          ctx.restore();
        }
        if (s === '===') {
          const kb = prog(t, t0 + 0.15, t0 + 0.5);
          if (kb > 0) {
            ctx.save();
            ctx.globalAlpha *= kb;
            rr(ctx, x - 8, y - 62, s.length * cw + 16, 124, 20);
            ctx.strokeStyle = rgba(C.yellow, 0.8);
            ctx.lineWidth = 3;
            ctx.setLineDash([12, 10]);
            ctx.stroke();
            ctx.restore();
            callout('SAMA DENGAN PERSIS', x - 40, y + 118, x + (s.length * cw) / 2, y + 66, C.yellow, kb, { from: 'top', h: 60, fs: 29 });
          }
        }
        x += (s.length + 1) * cw;
      }
      // result
      const kq = pop(t, tQ, 0.36);
      const kqOut = prog(t, tFalse - 0.1, tFalse + 0.05);
      if (kq > 0 && kqOut < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - kqOut;
        ctx.translate(W / 2, 1080);
        ctx.rotate(Math.sin((t - tQ) * 8) * 0.08);
        ctx.scale(kq, kq);
        mono('?', 0, 0, 300, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.9), blur: 50 });
        ctx.restore();
      }
      const kf = prog(t, tFalse, tFalse + 0.2);
      if (kf > 0) {
        const sc = lerp(2.2, 1, E.outExpo(kf));
        ctx.save();
        ctx.translate(W / 2 - 60, 1080);
        ctx.scale(sc, sc);
        ctx.globalAlpha *= clamp(kf * 4);
        mono('false', 0, 0, 200, C.red, { align: 'center', baseline: 'middle', shadow: rgba(C.red, 0.95), blur: 50 });
        ctx.restore();
        verdict('cross', W / 2 + 300, 1080, 74, t, tFalse + 0.05, C.red);
        const kn = prog(t, tFalse + 0.5, tFalse + 0.9);
        mono('padahal 0.1 + 0.2 = 0.30000000000000004', W / 2, 1290, 34, 'rgba(255,255,255,0.62)', { align: 'center', alpha: kn });
      }
    }, { impacts: [[tFalse, 22]], endT: s0('c4s3') - 0.12 });
  }

  // ------------------------------------------------------------------ the difference
  const tDiff = s0('c4s3') + 0.25;
  const tSci = w0('c4s3', 2);
  const tNotZero = w0('c4s4', 3);
  ev('pop', s0('c4s3') - 0.05, { gain: 0.8 });
  const DIFF = '0.00000000000000005551';
  const diffN = type(DIFF, tDiff, 34, 0.5);
  ev('ding', tSci, { gain: 0.6 });
  ev('thud', tNotZero, { gain: 0.6 });

  function difference(t) {
    stage(t, s0('c4s3'), s1('c4s4'), (t) => {
      const X = 60;
      const Y = 345;
      glassC(ctx, X, Y, 960, 540, { r: 36, glow: acc, glowA: 0.28 });
      sans('selisih', X + 70, Y + 96, 36, C.dim);
      mono('0.1 + 0.2 === 0.3', X + 890, Y + 84, 30, 'rgba(255,255,255,0.5)', { align: 'right' });
      mono('false', X + 890, Y + 124, 30, C.red, { align: 'right', alpha: 0.9 });
      const fs = 60;
      const cw = fs * 0.6;
      const xr = X + 900;
      const k1 = pop(t, s0('c4s3') - 0.05, 0.36);
      ctx.translate(0, 22);
      mono('0.30000000000000004', xr, Y + 200, fs, C.ink, { align: 'right', baseline: 'middle', alpha: clamp(k1) });
      const k2 = pop(t, s0('c4s3') + 0.08, 0.36);
      mono('−', X + 110, Y + 300, fs, C.cyan, { baseline: 'middle', alpha: clamp(k2) });
      mono('0.29999999999999999', xr, Y + 300, fs, C.ink, { align: 'right', baseline: 'middle', alpha: clamp(k2) });
      const kl = prog(t, s0('c4s3') + 0.2, s0('c4s3') + 0.5);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(X + 90, Y + 365);
      ctx.lineTo(lerp(X + 90, xr + 10, E.outCubic(kl)), Y + 365);
      ctx.stroke();
      ctx.restore();
      const n = diffN(t);
      if (n > 0) {
        const x0 = xr - DIFF.length * cw;
        const y = Y + 450;
        mono(DIFF.slice(0, n), x0, y, fs, acc, { baseline: 'middle', shadow: rgba(acc, 0.9), blur: 24 });
        if (n < DIFF.length) {
          ctx.fillStyle = C.yellow;
          ctx.fillRect(x0 + n * cw + 3, y - fs * 0.5, 5, fs);
        }
      }
      // scientific notation badge
      const ks = pop(t, tSci, 0.42);
      if (ks > 0) {
        const bx = 60;
        const by = 920;
        ctx.save();
        ctx.translate(W / 2, by + 150);
        ctx.scale(ks, ks);
        ctx.translate(-W / 2, -(by + 150));
        glassC(ctx, bx, by, 960, 300, { r: 36, glow: acc, glowA: 0.45 + 0.15 * Math.sin(t * 3) });
        sans('sekitar', bx + 70, by + 80, 36, C.dim);
        drawText(ctx, '≈ 5,55 × 10', bx + 70, by + 210, { size: 124, font: `900 124px ${SANS}`, color: acc, shadow: rgba(acc, 0.8), blur: 26 });
        drawText(ctx, '−17', bx + 70 + 124 * 0.56 * 9.2, by + 132, { size: 78, font: `900 78px ${SANS}`, color: acc, shadow: rgba(acc, 0.8), blur: 20 });
        ctx.restore();
        ring(W / 2, by + 150, t, tSci, acc, { r0: 120, r1: 520, a: 0.4, lw: 6 });
      }
      // not zero
      const kz = prog(t, tNotZero, tNotZero + 0.2);
      if (kz > 0) {
        const sc = lerp(2, 1, E.outExpo(kz));
        ctx.save();
        ctx.translate(300, 1340);
        ctx.scale(sc, sc);
        ctx.globalAlpha *= clamp(kz * 4);
        drawText(ctx, '≠ 0', 0, 0, { size: 150, family: MONO, font: `800 150px ${MONO}`, color: C.red, align: 'center', baseline: 'middle', shadow: rgba(C.red, 0.9), blur: 40 });
        ctx.restore();
        sans('bukan nol', 520, 1352, 62, C.ink, { baseline: 'middle', alpha: prog(t, tNotZero + 0.2, tNotZero + 0.5) });
      }
    }, { impacts: [[tNotZero, 12]] });
  }

  // ------------------------------------------------------------------ shopping cart
  const tRow = [s0('c4s5') + 0.1, s0('c4s5') + 0.4];
  const tTotal = w0('c4s5', 6);
  const tBad = w0('c4s5', 9);
  const tPay = w0('c4s5', 11);
  const tHuh = w0('c4s6', 2);
  ev('pop', tRow[0], { gain: 0.7 });
  ev('pop', tRow[1], { gain: 0.7 });
  ev('keypop', tTotal, { p: 7 });
  ev('error', tBad, { gain: 0.8 });
  ev('pop', tPay, { gain: 0.8 });
  ev('pop', tHuh, { gain: 0.9 });

  function cart(t) {
    stage(t, s0('c4s5'), s1('c4s6'), (t) => {
      const X = 60;
      const Y = 345;
      const bad = prog(t, tBad, tBad + 0.2);
      windowFrame(X, Y, 960, 520, 'keranjang belanja', { glow: bad > 0 ? C.red : acc, glowA: 0.25 + 0.45 * bad });
      const rows = [
        ['Item A', '0.1'],
        ['Item B', '0.2'],
      ];
      rows.forEach(([name, price], i) => {
        const k = pop(t, tRow[i], 0.34);
        if (k <= 0) return;
        const y = Y + 165 + i * 105;
        ctx.save();
        ctx.globalAlpha *= clamp(k);
        rr(ctx, X + 60, y - 36, 72, 72, 18);
        ctx.fillStyle = rgba(i ? C.cyan : acc, 0.18);
        ctx.fill();
        ctx.strokeStyle = i ? C.cyan : acc;
        ctx.lineWidth = 3;
        ctx.stroke();
        K.icon(ctx, 'dot', X + 96, y, 30, i ? C.cyan : acc);
        sans(name, X + 165, y, 48, C.ink, { baseline: 'middle' });
        mono(price, X + 900, y, 56, C.ink, { align: 'right', baseline: 'middle' });
        ctx.restore();
      });
      const kd = prog(t, tTotal - 0.2, tTotal);
      ctx.save();
      ctx.globalAlpha *= kd;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(X + 60, Y + 320, 840, 3);
      sans('Total', X + 60, Y + 410, 54, C.ink, { baseline: 'middle' });
      ctx.restore();
      const kt = pop(t, tTotal, 0.36);
      if (kt > 0) {
        ctx.save();
        ctx.translate(X + 900, Y + 410);
        ctx.scale(kt, kt);
        mono('0.30000000000000004', 0, 0, 50, C.red, { align: 'right', baseline: 'middle', shadow: rgba(C.red, 0.9), blur: 24 });
        ctx.restore();
      }
      // mismatch badge between cart and terminal
      const kb = pop(t, tBad, 0.4);
      if (kb > 0) {
        ctx.save();
        ctx.translate(W / 2, 915);
        ctx.scale(kb, kb);
        ctx.fillStyle = C.red;
        ctx.shadowColor = rgba(C.red, 0.9);
        ctx.shadowBlur = 30;
        ctx.beginPath();
        ctx.arc(0, 0, 50, 0, TAU);
        ctx.fill();
        ctx.shadowBlur = 0;
        drawText(ctx, '≠', 0, 4, { size: 70, family: MONO, font: `800 70px ${MONO}`, color: '#fff', align: 'center', baseline: 'middle' });
        ctx.restore();
        ring(W / 2, 915, t, tBad, C.red, { r0: 50, r1: 170, a: 0.7 });
        ctx.save();
        ctx.strokeStyle = rgba(C.red, 0.8);
        ctx.lineWidth = 4;
        ctx.setLineDash([12, 10]);
        ctx.beginPath();
        ctx.moveTo(W / 2 - 70, 915);
        ctx.lineTo(W / 2 - 250, 915);
        ctx.moveTo(W / 2 + 70, 915);
        ctx.lineTo(W / 2 + 250, 915);
        ctx.stroke();
        ctx.restore();
      }
      // payment terminal
      const kp = pop(t, tPay, 0.4);
      if (kp > 0) {
        const tx = 250;
        const ty = 990;
        const tw = 580;
        const th = 400;
        ctx.save();
        ctx.translate(W / 2, ty + th / 2);
        ctx.scale(kp, kp);
        ctx.translate(-W / 2, -(ty + th / 2));
        glassC(ctx, tx, ty, tw, th, { r: 44, top: 'rgba(46,54,84,0.96)', bottom: 'rgba(22,27,48,0.97)' });
        rr(ctx, tx + 46, ty + 40, tw - 92, 176, 22);
        ctx.fillStyle = '#07101c';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 2;
        ctx.stroke();
        sans('TAGIHAN', tx + 80, ty + 92, 30, 'rgba(255,255,255,0.55)', { ls: 2 });
        mono('0.3', tx + 80, ty + 164, 84, C.ink, { baseline: 'middle' });
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 3; c++) {
            rr(ctx, tx + 60 + c * 96, ty + 244 + r * 62, 78, 44, 12);
            ctx.fillStyle = 'rgba(255,255,255,0.1)';
            ctx.fill();
          }
        }
        rr(ctx, tx + 356, ty + 244, 164, 106, 18);
        ctx.fillStyle = C.green;
        ctx.fill();
        sans('BAYAR', tx + 438, ty + 297, 38, '#06140a', { align: 'center', baseline: 'middle' });
        ctx.restore();
      }
      // confused cashier
      const kh = pop(t, tHuh, 0.4);
      if (kh > 0) {
        ctx.save();
        ctx.translate(905, 1010);
        ctx.rotate(Math.sin((t - tHuh) * 7) * 0.14);
        ctx.scale(kh, kh);
        mono('?', 0, 0, 250, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.95), blur: 46 });
        ctx.restore();
      }
    }, { impacts: [[tHuh, 9]] });
  }

  return [
    { a: 'c4s1', b: 'c4s2', draw: compare },
    { a: 'c4s3', b: 'c4s4', draw: difference },
    { a: 'c4s5', b: 'c4s6', draw: cart },
  ];
}
