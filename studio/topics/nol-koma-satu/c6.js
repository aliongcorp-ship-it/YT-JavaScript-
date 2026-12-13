// Chapter 6 — insight: not a JavaScript bug, the same in every language, IEEE 754, and a challenge.
export function chapter6(K) {
  const { ctx, W, H, G, ev, C, CH, s0, s1, w0, stage, mono, sans, type, windowFrame, stamp, verdict, pop, prog, E, clamp, lerp, rr, rgba, glow, ring, arrow, glassC, drawText, vo } = K;
  const { SANS, MONO, TAU, hash } = G;
  const acc = CH.c6.accent;

  // ------------------------------------------------------------------ not a bug
  const tStamp = w0('c6s1', 2);
  ev('pop', s0('c6s1') - 0.05, { gain: 0.8 });
  ev('thud', tStamp);
  ev('ding', tStamp + 0.12, { gain: 0.6 });

  function notBug(t) {
    stage(t, s0('c6s1'), s1('c6s1'), (t) => {
      const k = pop(t, s0('c6s1') - 0.05, 0.44);
      ctx.save();
      ctx.translate(W / 2, 560);
      ctx.scale(k, k);
      glow(ctx, 0, 0, 420, C.yellow, 0.22);
      ctx.shadowColor = 'rgba(255,214,10,0.75)';
      ctx.shadowBlur = 50;
      rr(ctx, -140, -140, 280, 280, 56);
      ctx.fillStyle = C.yellow;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#111';
      ctx.font = `900 150px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('JS', 0, 8);
      ctx.restore();
      K.shine(ctx, W / 2 - 140, 420, 280, 280, prog(t, s0('c6s1') + 0.3, s0('c6s1') + 1.0), 0.5);
      stamp('BUKAN BUG', W / 2, 950, t, tStamp, C.green, { fs: 112, icon: 'check', rot: -0.08 });
      sans('memang begitu cara kerjanya', W / 2, 1230, 46, C.ink, { align: 'center', alpha: prog(t, w0('c6s1', 4), w0('c6s1', 4) + 0.4) });
    }, { impacts: [[tStamp, 18]] });
  }

  // ------------------------------------------------------------------ every language
  const LANGS = [
    ['Python', '#4b8bbe', 0],
    ['Java', '#f89820', 1],
    ['C', '#a8b9cc', 2],
    ['Go', '#00add8', 4],
  ];
  LANGS.forEach(([, , u]) => ev('pop', w0('c6s2', u), { gain: 0.85 }));

  function languages(t) {
    stage(t, s0('c6s2'), s1('c6s2'), (t) => {
      LANGS.forEach(([name, col, u], i) => {
        const k = pop(t, w0('c6s2', u), 0.42);
        const x = 60 + (i % 2) * 510;
        const y = 350 + Math.floor(i / 2) * 510;
        if (k <= 0) {
          // ghost slot until the language is named
          ctx.save();
          ctx.globalAlpha *= prog(t, s0('c6s2') - 0.1, s0('c6s2') + 0.3);
          rr(ctx, x, y, 450, 450, 36);
          ctx.fillStyle = 'rgba(255,255,255,0.025)';
          ctx.fill();
          ctx.setLineDash([14, 12]);
          ctx.strokeStyle = rgba(col, 0.45);
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.setLineDash([]);
          sans(name, x + 100, y + 98, 68, 'rgba(255,255,255,0.28)', { baseline: 'middle' });
          ctx.restore();
          return;
        }
        ctx.save();
        ctx.translate(x + 225, y + 225);
        ctx.scale(k, k);
        ctx.translate(-225, -225);
        glassC(ctx, 0, 0, 450, 450, { r: 36, glow: col, glowA: 0.4 });
        rr(ctx, 0, 0, 450, 16, 8);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(64, 96, 16, 0, TAU);
        ctx.fill();
        sans(name, 100, 98, 68, C.ink, { baseline: 'middle' });
        mono('0.1 + 0.2', 44, 212, 58, C.ink, { baseline: 'middle' });
        arrow(44, 276, 110, 276, 'rgba(255,255,255,0.5)', 1, 5, 16);
        rr(ctx, 28, 316, 394, 96, 20);
        ctx.fillStyle = 'rgba(5,8,18,0.85)';
        ctx.fill();
        mono('0.30000000000000004', 225, 364, 31, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.7), blur: 12 });
        ctx.restore();
      });
    });
  }

  // ------------------------------------------------------------------ IEEE 754
  const tIeee = w0('c6s3', 3);
  const t754 = w0('c6s3', 4);
  ev('whoosh', s0('c6s3') - 0.15, { gain: 0.6 });
  ev('pop', tIeee, { gain: 0.9 });
  ev('thud', t754, { gain: 0.6 });
  ev('chime', t754 + 0.1, { gain: 0.6 });

  function ieee(t) {
    stage(t, s0('c6s3'), s1('c6s3'), (t) => {
      const cx = W / 2;
      const cy = 640;
      const k = pop(t, s0('c6s3') - 0.05, 0.46);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(k, k);
      glow(ctx, 0, 0, 430, acc, 0.2);
      // tick ring
      ctx.save();
      ctx.rotate(t * 0.25);
      ctx.strokeStyle = rgba(acc, 0.75);
      for (let i = 0; i < 72; i++) {
        ctx.lineWidth = i % 6 === 0 ? 6 : 3;
        const r0 = 262;
        const r1 = i % 6 === 0 ? 292 : 278;
        const a = (i / 72) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.restore();
      ctx.shadowColor = rgba(acc, 0.8);
      ctx.shadowBlur = 40;
      ctx.fillStyle = '#0c1124';
      ctx.beginPath();
      ctx.arc(0, 0, 240, 0, TAU);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 10;
      ctx.strokeStyle = acc;
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = rgba(acc, 0.5);
      ctx.beginPath();
      ctx.arc(0, 0, 212, 0, TAU);
      ctx.stroke();
      // globe meridians
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 208, 0, TAU);
      ctx.clip();
      ctx.strokeStyle = rgba(acc, 0.2);
      ctx.lineWidth = 2.5;
      for (const rx of [52, 104, 156]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, 208, 0, 0, TAU);
        ctx.stroke();
      }
      for (const ry of [70, 140]) {
        ctx.beginPath();
        ctx.moveTo(-208, ry);
        ctx.lineTo(208, ry);
        ctx.moveTo(-208, -ry);
        ctx.lineTo(208, -ry);
        ctx.stroke();
      }
      ctx.restore();
      const ki = pop(t, tIeee, 0.36);
      if (ki > 0) {
        ctx.save();
        ctx.scale(ki, ki);
        sans('IEEE', 0, -78, 104, C.ink, { align: 'center', baseline: 'middle' });
        ctx.restore();
      }
      const k7 = prog(t, t754, t754 + 0.2);
      if (k7 > 0) {
        const sc = lerp(2, 1, E.outExpo(k7));
        ctx.save();
        ctx.translate(0, 62);
        ctx.scale(sc, sc);
        ctx.globalAlpha *= clamp(k7 * 4);
        mono('754', 0, 0, 180, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.9), blur: 40 });
        ctx.restore();
      }
      ctx.restore();
      ring(cx, cy, t, t754, acc, { r0: 240, r1: 420, a: 0.6, lw: 8 });
      // description card
      const kc = prog(t, s0('c6s3') + 0.3, s0('c6s3') + 0.7);
      ctx.save();
      ctx.globalAlpha *= kc;
      ctx.translate(0, (1 - E.outCubic(kc)) * 40);
      glassC(ctx, 60, 990, 960, 400, { r: 36, glow: acc, glowA: 0.22 });
      sans('Standar internasional', 110, 1092, 62, C.ink);
      sans('untuk angka floating-point', 110, 1166, 42, C.dim, { font: `500 42px ${SANS}` });
      const pills = [
        ['BINARY64', C.cyan, t754 + 0.3],
        ['64 BIT', C.purple, t754 + 0.5],
        ['SEJAK 1985', '#3a4263', t754 + 0.7],
      ];
      ctx.font = `800 34px ${SANS}`;
      ctx.letterSpacing = '1.5px';
      const pw = pills.map(([txt]) => ctx.measureText(txt).width + 60);
      ctx.letterSpacing = '0px';
      const pgap = 26;
      let px = (W - (pw.reduce((a, b) => a + b, 0) + pgap * (pills.length - 1))) / 2;
      pills.forEach(([txt, col, t0], i) => {
        const kk = pop(t, t0, 0.36);
        if (kk > 0) {
          ctx.save();
          ctx.translate(px + pw[i] / 2, 1262);
          ctx.scale(kk, kk);
          K.pill(ctx, -pw[i] / 2, -38, txt, col, { h: 76, fs: 34 });
          ctx.restore();
        }
        px += pw[i] + pgap;
      });
      ctx.restore();
    }, { impacts: [[t754, 10]] });
  }

  // ------------------------------------------------------------------ takeaway
  const tAngka = w0('c6s4', 4);
  const tApprox = w0('c6s4', 8);
  const tNotExact = w0('c6s4', 10);
  const tUse = w0('c6s4', 10) + 0.6;
  ev('pop', s0('c6s4') - 0.05, { gain: 0.8 });
  ev('keypop', tAngka, { p: 4, gain: 0.8 });
  ev('keypop', tApprox, { p: 7 });
  ev('error', tNotExact, { gain: 0.55 });
  ev('ding', tUse, { gain: 0.6 });

  function takeaway(t) {
    stage(t, s0('c6s4'), s1('c6s4'), (t) => {
      const X = 60;
      const Y = 345;
      glassC(ctx, X, Y, 960, 1050, { r: 40, glow: acc, glowA: 0.3 });
      const kh = pop(t, s0('c6s4') - 0.05, 0.4);
      ctx.save();
      ctx.translate(X + 120, Y + 118);
      ctx.scale(kh, kh);
      K.icon(ctx, 'dot', 0, 0, 60, acc);
      ctx.restore();
      sans('Ingat!', X + 170, Y + 120, 92, acc, { baseline: 'middle', alpha: clamp(kh), shadow: rgba(acc, 0.8), blur: 24 });
      // row 1
      const k1 = pop(t, tAngka, 0.4);
      if (k1 > 0) {
        ctx.save();
        ctx.translate(X + 150, Y + 320);
        ctx.scale(k1, k1);
        sans('≈', 0, 0, 230, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.8), blur: 30 });
        ctx.restore();
        sans('angka desimal', X + 300, Y + 268, 60, C.ink, { baseline: 'middle', alpha: clamp(k1) });
      }
      sans('adalah pendekatan', X + 300, Y + 352, 60, acc, { baseline: 'middle', alpha: prog(t, tApprox, tApprox + 0.3) });
      // ghost rows keep the card from looking empty before each point is made
      const ga = prog(t, s0('c6s4') + 0.1, s0('c6s4') + 0.5);
      sans('bukan nilai eksak', X + 220, Y + 582, 66, 'rgba(255,255,255,0.2)', { baseline: 'middle', alpha: ga * (1 - prog(t, tNotExact, tNotExact + 0.15)) });
      sans('pakai 3 cara aman', X + 220, Y + 732, 66, 'rgba(255,255,255,0.2)', { baseline: 'middle', alpha: ga * (1 - prog(t, tUse, tUse + 0.15)) });
      const kd = prog(t, tNotExact - 0.2, tNotExact);
      ctx.save();
      ctx.globalAlpha *= kd;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(X + 60, Y + 470, 840, 3);
      ctx.restore();
      // row 2
      verdict('cross', X + 120, Y + 580, 52, t, tNotExact, C.red);
      sans('bukan nilai eksak', X + 220, Y + 582, 66, C.ink, { baseline: 'middle', alpha: prog(t, tNotExact + 0.1, tNotExact + 0.4) });
      // row 3
      verdict('check', X + 120, Y + 730, 52, t, tUse, C.green);
      sans('pakai 3 cara aman', X + 220, Y + 732, 66, C.ink, { baseline: 'middle', alpha: prog(t, tUse + 0.1, tUse + 0.4) });
      // mini number line
      const kn = prog(t, tApprox + 0.3, tApprox + 0.9);
      if (kn > 0) {
        const ay = Y + 880;
        ctx.save();
        ctx.globalAlpha *= kn;
        K.axis(X + 100, X + 860, ay, 'rgba(255,255,255,0.3)', kn);
        K.marker(X + 520, ay, '#ffffff', '0.1', { k: kn, up: false, h: 34, fs: 34 });
        K.marker(X + 600, ay, acc, 'tersimpan', { k: pop(t, tApprox + 0.7, 0.34), up: true, h: 40, fs: 30, mono: false });
        sans('mendekati, bukan tepat', X + 480, ay + 128, 38, C.dim, { align: 'center', font: `500 38px ${SANS}` });
        ctx.restore();
      }
    }, { endT: s0('c6s5') - 0.12 });
  }

  // ------------------------------------------------------------------ try it yourself
  const T = [w0('c6s5', 3), w0('c6s5', 4), w0('c6s5', 5)];
  const tAsk = w0('c6s5', 6);
  const tWrite = w0('c6s5', 6) + 0.55;
  ev('keypop', T[0], { p: 0 });
  ev('keypop', T[1], { p: 4 });
  ev('keypop', T[2], { p: 7 });
  ev('pop', tAsk, { gain: 0.9 });
  ev('pop', tWrite, { gain: 0.9 });
  ev('chime', tWrite + 0.15, { gain: 0.5 });

  function tryIt(t) {
    stage(t, s0('c6s5'), s1('c6s5'), (t) => {
      const X = 60;
      const Y = 345;
      windowFrame(X, Y, 960, 560, 'console — coba sendiri', { glow: acc, glowA: 0.3 });
      const fs = 130;
      const cw = fs * 0.6;
      const y = Y + 235;
      mono('>', X + 60, y, fs, C.faint, { baseline: 'middle' });
      const toks = [
        ['0.1', T[0], C.ink],
        ['+', T[1], C.cyan],
        ['0.7', T[2], C.ink],
      ];
      let x = X + 60 + 2 * cw;
      for (const [s, t0, col] of toks) {
        const k = pop(t, t0, 0.3);
        if (k <= 0) {
          mono(s, x + (s.length * cw) / 2, y, fs, 'rgba(255,255,255,0.3)', { align: 'center', baseline: 'middle', alpha: prog(t, s0('c6s5') - 0.1, s0('c6s5') + 0.3) });
        } else {
          ctx.save();
          ctx.translate(x + (s.length * cw) / 2, y);
          ctx.scale(k, k);
          mono(s, 0, 0, fs, col, { align: 'center', baseline: 'middle', shadow: col === C.ink ? null : rgba(col, 0.85), blur: 24 });
          ctx.restore();
          ring(x + (s.length * cw) / 2, y, t, t0, col, { r0: 30, r1: 140, a: 0.5, lw: 5 });
        }
        x += (s.length + 1) * cw;
      }
      const ka = pop(t, tAsk, 0.4);
      if (ka > 0) {
        const blink = 0.55 + 0.45 * Math.sin((t - tAsk) * 7);
        ctx.save();
        ctx.translate(X + 60 + cw, Y + 440);
        ctx.scale(ka, ka);
        mono('=', 0, 0, fs, C.faint, { align: 'center', baseline: 'middle' });
        mono('?', cw * 1.6, 0, fs, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.9), blur: 40 * blink });
        ctx.restore();
        sans('hasilnya berapa?', X + 470, Y + 442, 56, C.ink, { baseline: 'middle', alpha: clamp(ka) });
      }
      // comment card (ghost outline first)
      const kg = prog(t, s0('c6s5') + 0.2, s0('c6s5') + 0.6) * (1 - prog(t, tWrite - 0.05, tWrite + 0.15));
      if (kg > 0) {
        ctx.save();
        ctx.globalAlpha *= kg;
        rr(ctx, X, 950, 960, 430, 38);
        ctx.setLineDash([16, 14]);
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
      const kw = pop(t, tWrite, 0.44);
      if (kw > 0) {
        const Y2 = 950;
        ctx.save();
        ctx.translate(W / 2, Y2 + 215);
        ctx.scale(kw, kw);
        ctx.translate(-W / 2, -(Y2 + 215));
        glassC(ctx, X, Y2, 960, 430, { r: 38, glow: acc, glowA: 0.4 });
        K.icon(ctx, 'comment', X + 120, Y2 + 118, 96, acc, 10);
        sans('Tulis di komentar', X + 210, Y2 + 120, 78, C.ink, { baseline: 'middle' });
        rr(ctx, X + 60, Y2 + 220, 840, 130, 30);
        ctx.fillStyle = 'rgba(5,8,18,0.88)';
        ctx.fill();
        ctx.strokeStyle = rgba(acc, 0.7);
        ctx.lineWidth = 3;
        ctx.stroke();
        mono('0.1 + 0.7 = ?', X + 110, Y2 + 285, 54, 'rgba(255,255,255,0.8)', { baseline: 'middle' });
        if (Math.floor(t * 2.5) % 2 === 0) {
          ctx.fillStyle = acc;
          ctx.fillRect(X + 110 + 13 * 32.4 + 8, Y2 + 250, 6, 70);
        }
        K.pill(ctx, X + 690, Y2 + 247, 'KIRIM', acc, { h: 76, fs: 34 });
        ctx.restore();
      }
    }, { endT: s0('c6s6') - 0.12 });
  }

  // ------------------------------------------------------------------ final card
  const F = [w0('c6s6', 0), w0('c6s6', 1), w0('c6s6', 2), w0('c6s6', 3), w0('c6s6', 6), w0('c6s6', 9)];
  ev('keypop', F[0], { p: 0 });
  ev('keypop', F[1], { p: 4 });
  ev('keypop', F[2], { p: 7 });
  ev('error', F[3], { gain: 0.5 });
  ev('keypop', F[4], { p: 12 });
  ev('thud', F[5]);
  ev('ding', F[5] + 0.12, { gain: 0.7 });
  ev('chime', s1('c6s6') + 0.5, { gain: 0.7 });

  function final(t) {
    stage(t, s0('c6s6'), vo.total, (t) => {
      const fs = 150;
      const cw = fs * 0.6;
      const y1 = 520;
      const toks = [
        ['0.1', F[0], C.ink],
        ['+', F[1], C.cyan],
        ['0.2', F[2], C.ink],
      ];
      let x = (W - 9 * cw) / 2;
      for (const [s, t0, col] of toks) {
        const k = pop(t, t0, 0.32);
        if (k > 0) {
          ctx.save();
          ctx.translate(x + (s.length * cw) / 2, y1);
          ctx.scale(k, k);
          mono(s, 0, 0, fs, col, { align: 'center', baseline: 'middle', shadow: col === C.ink ? null : rgba(col, 0.85), blur: 26 });
          ctx.restore();
        }
        x += (s.length + 1) * cw;
      }
      const kn = prog(t, F[3], F[3] + 0.22);
      if (kn > 0) {
        const sc = lerp(2.2, 1, E.outExpo(kn));
        const breathe = 1 + 0.03 * Math.sin((t - F[3]) * 3) * prog(t, F[3] + 1, F[3] + 2);
        ctx.save();
        ctx.translate(W / 2, 790);
        ctx.scale(sc * breathe, sc * breathe);
        ctx.globalAlpha *= clamp(kn * 4);
        mono('!==', 0, 0, 210, C.red, { align: 'center', baseline: 'middle', shadow: rgba(C.red, 0.95), blur: 56 });
        ctx.restore();
      }
      const k3 = pop(t, F[4], 0.34);
      if (k3 > 0) {
        ctx.save();
        ctx.translate(W / 2, 1060);
        ctx.scale(k3, k3);
        mono('0.3', 0, 0, fs, C.ink, { align: 'center', baseline: 'middle' });
        ctx.restore();
      }
      stamp('NORMAL', W / 2, 1290, t, F[5], C.green, { fs: 124, icon: 'check', rot: -0.07 });
      // recap chips during the end hold
      const chips = [
        ['BUKAN BUG', C.green],
        ['IEEE 754', acc],
        ['SEMUA BAHASA', C.cyan],
      ];
      ctx.save();
      ctx.font = `800 32px ${SANS}`;
      ctx.letterSpacing = '1.5px';
      const widths = chips.map(([txt]) => ctx.measureText(txt).width + 60);
      ctx.restore();
      let cxp = (W - (widths.reduce((a, b) => a + b, 0) + 28 * (chips.length - 1))) / 2;
      chips.forEach(([txt, col], i) => {
        const k = pop(t, s1('c6s6') + 0.35 + i * 0.22, 0.4);
        if (k > 0) {
          ctx.save();
          ctx.translate(cxp + widths[i] / 2, 380);
          ctx.scale(k, k);
          K.pill(ctx, -widths[i] / 2, -36, txt, col, { h: 72, fs: 32 });
          ctx.restore();
        }
        cxp += widths[i] + 28;
      });
    }, { impacts: [[F[5], 18]], hold: true });
  }

  return [
    { a: 'c6s1', b: 'c6s1', draw: notBug },
    { a: 'c6s2', b: 'c6s2', draw: languages },
    { a: 'c6s3', b: 'c6s3', draw: ieee },
    { a: 'c6s4', b: 'c6s4', draw: takeaway },
    { a: 'c6s5', b: 'c6s5', draw: tryIt },
    { a: 'c6s6', b: 'c6s6', draw: final, until: vo.total },
  ];
}
