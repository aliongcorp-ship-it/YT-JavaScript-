// Chapter 5 — three safe ways: round, use integers, compare with a tolerance; decimal.js for money.
export function chapter5(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, type, windowFrame, verdict, pop, prog, E, clamp, lerp, rr, rgba, glow, ring, arrow, glassC, callout, codeLine, drawText } = K;
  const { SANS, MONO, TAU, hash } = G;
  const acc = CH.c5.accent;

  // ------------------------------------------------------------------ three ways
  const t3 = s0('c5s1') + 0.15;
  [0, 1, 2].forEach((i) => ev('pop', t3 + i * 0.3, { gain: 0.85 }));
  ev('chime', t3, { gain: 0.6 });

  function three(t) {
    stage(t, s0('c5s1'), s1('c5s1'), (t) => {
      const cards = [
        ['01', 'Bulatkan', 'toFixed() atau ×100 lalu ÷100', 'check'],
        ['02', 'Pakai bilangan bulat', 'hitung harga dalam sen', 'coin'],
        ['03', 'Pakai toleransi', 'bandingkan selisihnya', 'loop'],
      ];
      cards.forEach(([num, title, sub, ic], i) => {
        const k = pop(t, t3 + i * 0.3, 0.44);
        if (k <= 0) return;
        const y = 350 + i * 345;
        ctx.save();
        ctx.translate(W / 2, y + 150);
        ctx.scale(k, k);
        ctx.translate(-W / 2, -(y + 150));
        glassC(ctx, 60, y, 960, 300, { r: 36, glow: acc, glowA: 0.3 });
        mono(num, 110, y + 150, 140, acc, { baseline: 'middle', shadow: rgba(acc, 0.8), blur: 24 });
        sans(title, 290, y + 118, 50, C.ink, { baseline: 'middle' });
        sans(sub, 290, y + 196, 34, C.dim, { baseline: 'middle', font: `500 34px ${SANS}` });
        ctx.fillStyle = rgba(acc, 0.16);
        ctx.beginPath();
        ctx.arc(892, y + 150, 66, 0, TAU);
        ctx.fill();
        K.icon(ctx, ic, 892, y + 150, 66, acc, 9);
        ctx.restore();
      });
    });
  }

  // ------------------------------------------------------------------ 1. round
  const tFix = w0('c5s2', 2);
  const fixN = type('(0.1 + 0.2).toFixed(2)', tFix, 26, 0.5);
  const tFixRes = w0('c5s2', 4) + 0.25;
  const tMul = w0('c5s2', 5);
  const tRound = w0('c5s2', 7);
  const tDiv = w0('c5s2', 9);
  const tOk = w0('c5s2', 9) + 0.45;
  const roundN = type('Math.round((0.1 + 0.2) * 100) / 100', tMul, 15, 0.45);
  ev('pop', s0('c5s2') - 0.05, { gain: 0.7 });
  ev('pop', tFixRes, { gain: 0.8 });
  ev('keypop', tMul, { p: 0 });
  ev('keypop', tRound, { p: 4 });
  ev('keypop', tDiv, { p: 7 });
  ev('ding', tOk, { gain: 0.7 });

  function round(t) {
    stage(t, s0('c5s2'), s1('c5s2'), (t) => {
      const X = 60;
      const Y = 345;
      windowFrame(X, Y, 960, 290, 'cara 1 — bulatkan', { glow: acc, glowA: 0.3 });
      const n = fixN(t);
      codeLine(ctx, '(0.1 + 0.2).toFixed(2)', X + 60, Y + 178, { size: 50, k: 1, alpha: 0.18 * (1 - prog(t, tFix, tFix + 0.2)) });
      codeLine(ctx, '(0.1 + 0.2).toFixed(2)', X + 60, Y + 178, { size: 50, k: n / 22, t, cursor: n > 0 && n < 22 });
      const kr = pop(t, tFixRes, 0.36);
      if (kr > 0) {
        ctx.save();
        ctx.translate(X + 830, Y + 178);
        ctx.scale(kr, kr);
        rr(ctx, -110, -46, 220, 92, 20);
        ctx.fillStyle = rgba(acc, 0.18);
        ctx.fill();
        ctx.strokeStyle = acc;
        ctx.lineWidth = 3;
        ctx.stroke();
        mono('"0.30"', 0, 0, 46, acc, { align: 'center', baseline: 'middle' });
        ctx.restore();
      }
      // pipeline
      const steps = [
        ['× 100', '30.000000000000004', tMul, 78, 22, C.ink],
        ['Math.round', '30', tRound, 42, 60, C.ink],
        ['÷ 100', '0.3', tDiv, 78, 96, acc],
      ];
      steps.forEach(([op, val, t0, fs, vfs, vcol], i) => {
        const k = pop(t, t0, 0.4);
        const x = 60 + i * 335;
        const y = 690;
        if (k <= 0) {
          ctx.save();
          ctx.globalAlpha *= 0.3 * prog(t, s0('c5s2') - 0.1, s0('c5s2') + 0.3);
          glassC(ctx, x, y, 290, 300, { r: 30, shadow: false });
          mono(op, x + 145, y + 128, fs, 'rgba(255,255,255,0.5)', { align: 'center', baseline: 'middle' });
          ctx.restore();
          return;
        }
        ctx.save();
        ctx.translate(x + 145, y + 150);
        ctx.scale(k, k);
        ctx.translate(-145, -150);
        glassC(ctx, 0, 0, 290, 300, { r: 30, glow: i === 2 ? acc : null, glowA: 0.5 });
        sans(`langkah ${i + 1}`, 145, 52, 28, C.dim, { align: 'center' });
        mono(op, 145, 128, fs, i === 2 ? acc : C.ink, { align: 'center', baseline: 'middle', shadow: i === 2 ? rgba(acc, 0.8) : null, blur: 20 });
        rr(ctx, 20, 190, 250, 82, 18);
        ctx.fillStyle = 'rgba(5,8,18,0.8)';
        ctx.fill();
        mono(val, 145, 231, vfs, vcol, { align: 'center', baseline: 'middle', shadow: i === 2 ? rgba(acc, 0.8) : null, blur: 18 });
        ctx.restore();
        if (i < 2) arrow(x + 296, y + 150, x + 330, y + 150, acc, prog(t, steps[i + 1][2] - 0.15, steps[i + 1][2] + 0.15), 6, 18);
      });
      // code line
      const m = roundN(t);
      const cy = 1085;
      ctx.save();
      ctx.globalAlpha *= prog(t, tMul - 0.1, tMul + 0.1);
      rr(ctx, 60, cy - 56, 960, 112, 26);
      ctx.fillStyle = 'rgba(8,11,24,0.86)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 2;
      ctx.stroke();
      codeLine(ctx, 'Math.round((0.1 + 0.2) * 100) / 100', 110, cy, { size: 36, k: m / 36, t, cursor: m > 0 && m < 36 });
      if (m >= 36) mono('// 0.3', 110 + 36 * 21.6 + 18, cy, 36, acc, { baseline: 'middle', alpha: prog(t, tOk - 0.2, tOk) });
      ctx.restore();
      // result
      const ko = prog(t, tOk, tOk + 0.22);
      if (ko > 0) {
        const sc = lerp(1.8, 1, E.outExpo(ko));
        ctx.save();
        ctx.translate(400, 1290);
        ctx.scale(sc, sc);
        ctx.globalAlpha *= clamp(ko * 4);
        mono('0.3', 0, 0, 170, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.95), blur: 46 });
        ctx.restore();
        verdict('check', 660, 1290, 70, t, tOk + 0.05, acc);
        sans('tepat', 800, 1300, 56, C.ink, { baseline: 'middle', alpha: prog(t, tOk + 0.2, tOk + 0.5) });
      }
    }, { impacts: [[tOk, 8]], endT: s0('c5s3') - 0.12 });
  }

  // ------------------------------------------------------------------ 2. integers
  const tC1 = s0('c5s3') + 0.3;
  const tC2 = s0('c5s3') + 0.6;
  const tLab = w0('c5s3', 5);
  const tSum = w0('c5s3', 9);
  const tDiv2 = w0('c5s3', 11);
  const tOk2 = s1('c5s3') - 0.55;
  const intN = type('(10 + 20) / 100', tSum, 14, 0.5);
  ev('pop', s0('c5s3') - 0.05, { gain: 0.7 });
  ev('keypop', tC1, { p: 0 });
  ev('keypop', tC2, { p: 4 });
  ev('keypop', tSum + 0.3, { p: 7 });
  ev('pop', tDiv2, { gain: 0.8 });
  ev('ding', tOk2, { gain: 0.7 });

  function integers(t) {
    stage(t, s0('c5s3'), s1('c5s3'), (t) => {
      const y = 560;
      const k1 = pop(t, tC1, 0.42);
      const k2 = pop(t, tC2, 0.42);
      const k3 = pop(t, tSum + 0.3, 0.42);
      K.coin(210, y, 130, '10', C.yellow, k1, 'sen');
      K.coin(500, y, 130, '20', C.yellow, k2, 'sen');
      sans('+', 355, y, 90, C.dim, { align: 'center', baseline: 'middle', alpha: clamp(k2) });
      arrow(650, y, 730, y, acc, prog(t, tSum, tSum + 0.3), 8, 24);
      K.coin(870, y, 130, '30', acc, k3, 'sen');
      const kl = prog(t, tLab, tLab + 0.35);
      mono('0.1', 210, y + 190, 44, 'rgba(255,255,255,0.7)', { align: 'center', alpha: clamp(k1) * kl });
      mono('0.2', 500, y + 190, 44, 'rgba(255,255,255,0.7)', { align: 'center', alpha: clamp(k2) * kl });
      mono('0.3', 870, y + 190, 44, acc, { align: 'center', alpha: clamp(k3) });
      // divide by 100
      const kd = pop(t, tDiv2, 0.4);
      if (kd > 0) {
        ctx.save();
        ctx.translate(W / 2, 850);
        ctx.scale(kd, kd);
        rr(ctx, -190, -52, 380, 104, 52);
        ctx.fillStyle = rgba(acc, 0.16);
        ctx.fill();
        ctx.strokeStyle = acc;
        ctx.lineWidth = 3;
        ctx.stroke();
        mono('÷ 100', 0, 0, 64, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.8), blur: 20 });
        ctx.restore();
      }
      // code
      const X = 60;
      const Y = 950;
      windowFrame(X, Y, 960, 440, 'cara 2 — bilangan bulat', { glow: acc, glowA: 0.3 });
      const n = intN(t);
      codeLine(ctx, '(10 + 20) / 100', X + 80, Y + 170, { size: 84, k: 1, alpha: 0.16 * (1 - prog(t, tSum, tSum + 0.2)) });
      codeLine(ctx, '(10 + 20) / 100', X + 80, Y + 170, { size: 84, k: n / 15, t, cursor: n > 0 && n < 15 });
      const ko = prog(t, tOk2, tOk2 + 0.22);
      if (ko > 0) {
        const sc = lerp(1.7, 1, E.outExpo(ko));
        ctx.save();
        ctx.translate(X + 330, Y + 330);
        ctx.scale(sc, sc);
        ctx.globalAlpha *= clamp(ko * 4);
        mono('= 0.3', 0, 0, 120, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.95), blur: 40 });
        ctx.restore();
        verdict('check', X + 720, Y + 330, 66, t, tOk2 + 0.05, acc);
      }
    }, { impacts: [[tOk2, 8]], endT: s0('c5s4') - 0.12 });
  }

  // ------------------------------------------------------------------ 3. tolerance
  const tNo = w0('c5s4', 1);
  const tAbs = w0('c5s4', 5);
  const absN = type('const selisih = Math.abs(a - b)', tAbs, 22, 0.45);
  const tEps = w0('c5s4', 8);
  const epsN = type('selisih < Number.EPSILON', tEps, 22, 0.45);
  const tTrue = w0('c5s4', 10) + 0.55;
  ev('pop', s0('c5s4') - 0.05, { gain: 0.7 });
  ev('error', tNo + 0.2, { gain: 0.6 });
  ev('keypop', w0('c5s4', 6), { p: 4 });
  ev('pop', tEps + 0.2, { gain: 0.8 });
  ev('ding', tTrue, { gain: 0.7 });

  function tolerance(t) {
    stage(t, s0('c5s4'), s1('c5s4'), (t) => {
      const X = 60;
      // the wrong way
      const kn = prog(t, tNo + 0.2, tNo + 0.55);
      glassC(ctx, X, 345, 960, 240, { r: 32, glow: kn > 0 ? C.red : null, glowA: 0.35 * kn });
      ctx.save();
      ctx.globalAlpha *= lerp(1, 0.45, kn);
      mono('0.1 + 0.2 === 0.3', X + 60, 345 + 135, 64, C.ink, { baseline: 'middle' });
      mono('false', X + 900, 345 + 135, 64, C.red, { align: 'right', baseline: 'middle' });
      ctx.restore();
      if (kn > 0) {
        ctx.save();
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.shadowColor = rgba(C.red, 0.9);
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.moveTo(X + 40, 345 + 140);
        ctx.lineTo(lerp(X + 40, X + 920, E.outCubic(kn)), 345 + 128);
        ctx.stroke();
        ctx.restore();
      }
      // the right way
      const Y = 620;
      windowFrame(X, Y, 960, 340, 'cara 3 — toleransi', { glow: acc, glowA: 0.3 });
      const n1 = absN(t);
      const g1 = 0.16 * (1 - prog(t, tAbs, tAbs + 0.2));
      const g2 = 0.16 * (1 - prog(t, tEps, tEps + 0.2));
      codeLine(ctx, 'const selisih = Math.abs(a - b)', X + 60, Y + 150, { size: 42, k: 1, alpha: g1 });
      codeLine(ctx, 'selisih < Number.EPSILON', X + 60, Y + 250, { size: 42, k: 1, alpha: g2 });
      codeLine(ctx, 'const selisih = Math.abs(a - b)', X + 60, Y + 150, { size: 42, k: n1 / 32, t, cursor: n1 > 0 && n1 < 32 });
      const n2 = epsN(t);
      codeLine(ctx, 'selisih < Number.EPSILON', X + 60, Y + 250, { size: 42, k: n2 / 25, t, cursor: n2 > 0 && n2 < 25 });
      const kt = pop(t, tTrue, 0.36);
      if (kt > 0) {
        ctx.save();
        ctx.translate(X + 800, Y + 250);
        ctx.scale(kt, kt);
        rr(ctx, -100, -44, 200, 88, 20);
        ctx.fillStyle = rgba(acc, 0.18);
        ctx.fill();
        ctx.strokeStyle = acc;
        ctx.lineWidth = 3;
        ctx.stroke();
        mono('true', 0, 0, 50, acc, { align: 'center', baseline: 'middle' });
        ctx.restore();
      }
      // number line with the tolerance band
      const ay = 1215;
      const kx = prog(t, w0('c5s4', 6) - 0.1, w0('c5s4', 6) + 0.4);
      K.axis(110, 970, ay, 'rgba(255,255,255,0.3)', kx);
      const kb = E.outCubic(prog(t, tEps + 0.1, tEps + 0.7));
      if (kb > 0) {
        const half = 215 * kb;
        ctx.save();
        rr(ctx, 540 - half, ay - 56, half * 2, 112, 22);
        ctx.fillStyle = rgba(acc, 0.16);
        ctx.fill();
        ctx.strokeStyle = rgba(acc, 0.9);
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 10]);
        ctx.stroke();
        ctx.restore();
        sans('toleransi', 400, ay - 70, 34, acc, { align: 'center', alpha: kb });
        mono('Number.EPSILON', 540, ay + 118, 32, 'rgba(255,255,255,0.7)', { align: 'center', alpha: prog(t, w0('c5s4', 10), w0('c5s4', 10) + 0.3) });
      }
      K.marker(540, ay, '#ffffff', 'b = 0.3', { k: kx, up: false, h: 36, fs: 30, dx: -70 });
      const ka = pop(t, w0('c5s4', 6), 0.4);
      if (ka > 0) {
        K.marker(625, ay, acc, 'a = 0.1 + 0.2', { k: ka, up: false, h: 36, fs: 30, dx: 110 });
        ring(625, ay, t, w0('c5s4', 6), acc, { r0: 14, r1: 90, a: 0.6 });
        // gap bracket
        ctx.save();
        ctx.strokeStyle = acc;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(540, ay - 30);
        ctx.lineTo(540, ay - 48);
        ctx.lineTo(625, ay - 48);
        ctx.lineTo(625, ay - 30);
        ctx.stroke();
        ctx.restore();
        sans('selisih kecil', 583, ay - 62, 28, acc, { align: 'center', alpha: clamp(ka) });
      }
    });
  }

  // ------------------------------------------------------------------ decimal.js
  const tLib = w0('c5s5', 3);
  const npmN = type('npm i decimal.js', tLib, 24, 0.5);
  const l1N = type('const a = new Decimal(0.1)', s0('c5s5') + 0.2, 30, 0.45);
  const l2N = type('a.plus(0.2).toString()', w0('c5s5', 5), 26, 0.45);
  const tOk3 = w0('c5s5', 7) + 0.5;
  ev('pop', s0('c5s5') - 0.05, { gain: 0.7 });
  ev('pop', tLib, { gain: 0.6 });
  ev('ding', tOk3, { gain: 0.7 });

  function decimal(t) {
    stage(t, s0('c5s5'), s1('c5s5'), (t) => {
      const X = 60;
      const Y = 345;
      glassC(ctx, X, Y, 960, 420, { r: 36, glow: acc, glowA: 0.3 });
      // logo tile
      const kl = pop(t, s0('c5s5') - 0.05, 0.4);
      ctx.save();
      ctx.translate(X + 150, Y + 170);
      ctx.scale(kl, kl);
      ctx.shadowColor = rgba(acc, 0.8);
      ctx.shadowBlur = 30;
      rr(ctx, -90, -90, 180, 180, 40);
      ctx.fillStyle = acc;
      ctx.fill();
      ctx.shadowBlur = 0;
      mono('0.3', 0, 0, 76, '#06140a', { align: 'center', baseline: 'middle' });
      ctx.restore();
      mono('decimal.js', X + 290, Y + 150, 104, C.ink, { baseline: 'middle' });
      sans('aritmetika desimal presisi tinggi', X + 292, Y + 240, 33, C.dim, { font: `500 33px ${SANS}` });
      // npm line
      const n = npmN(t);
      ctx.save();
      rr(ctx, X + 60, Y + 296, 840, 84, 20);
      ctx.fillStyle = 'rgba(5,8,18,0.85)';
      ctx.fill();
      mono('$', X + 92, Y + 338, 40, acc, { baseline: 'middle' });
      codeLine(ctx, 'npm i decimal.js', X + 140, Y + 338, { size: 40, k: n / 17, t, cursor: true });
      ctx.restore();
      // code
      const Y2 = 810;
      windowFrame(X, Y2, 960, 580, 'uang.js', { glow: acc, glowA: 0.3 });
      const a = l1N(t);
      codeLine(ctx, 'const a = new Decimal(0.1)', X + 60, Y2 + 160, { size: 46, k: a / 27, t, cursor: a > 0 && a < 27 });
      const b = l2N(t);
      codeLine(ctx, 'a.plus(0.2).toString()', X + 60, Y2 + 270, { size: 46, k: b / 22, t, cursor: b > 0 && b < 22 });
      const ko = prog(t, tOk3, tOk3 + 0.22);
      if (ko > 0) {
        const sc = lerp(1.7, 1, E.outExpo(ko));
        ctx.save();
        ctx.translate(X + 360, Y2 + 440);
        ctx.scale(sc, sc);
        ctx.globalAlpha *= clamp(ko * 4);
        mono('"0.3"', 0, 0, 130, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.95), blur: 40 });
        ctx.restore();
        verdict('check', X + 740, Y2 + 440, 66, t, tOk3 + 0.05, acc);
      }
    }, { impacts: [[tOk3, 8]], endT: s0('c6s1') - 0.3 });
  }

  return [
    { a: 'c5s1', b: 'c5s1', draw: three },
    { a: 'c5s2', b: 'c5s2', draw: round },
    { a: 'c5s3', b: 'c5s3', draw: integers },
    { a: 'c5s4', b: 'c5s4', draw: tolerance },
    { a: 'c5s5', b: 'c5s5', draw: decimal },
  ];
}
