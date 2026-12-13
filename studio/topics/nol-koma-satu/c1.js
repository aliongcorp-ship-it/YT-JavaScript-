// Chapter 1 — hook: the surprise result, "not a bug", and it happens on every computer.
export function chapter1(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, type, windowFrame, stamp, verdict, device, pop, prog, E, clamp, lerp, rr, rgba, drawText, burst, ring, glow } = K;
  const { SANS, MONO, TAU } = G;
  const acc = CH.c1.accent;

  // ---- events
  const tA = w0('c1s1', 0);
  const tB = w0('c1s1', 1);
  const tC = w0('c1s1', 2);
  const tJS = w0('c1s1', 3);
  const tExp = w0('c1s2', 0);
  const tNot = w0('c1s2', 1);
  const tRes = w0('c1s3', 1);
  const tQ = w0('c1s4', 0);
  const tStamp = w0('c1s4', 4);
  ev('keypop', tA, { p: 0 });
  ev('keypop', tB, { p: 4 });
  ev('keypop', tC, { p: 7 });
  ev('pop', tJS);
  ev('pop', tExp, { gain: 0.7 });
  ev('error', tNot, { gain: 0.8 });
  ev('pop', tQ, { gain: 0.8 });
  ev('thud', tStamp);
  ev('ding', tStamp + 0.12, { gain: 0.6 });
  const RES = '0.30000000000000004';
  const resN = type(RES, tRes, 6.4);

  function hook(t) {
    stage(t, s0('c1s1'), s1('c1s4'), (t) => {
      const X = 60;
      const Y = 330;
      const Wd = 960;
      const Hd = 1080;
      const dim = prog(t, tQ - 0.1, tQ + 0.25);
      windowFrame(X, Y, Wd, Hd, 'console — JavaScript', { glow: acc, glowA: 0.25 + 0.2 * Math.sin(t * 2) });
      ctx.save();
      ctx.globalAlpha *= 1 - 0.62 * dim;
      // language tag
      const kj = pop(t, tJS, 0.4);
      if (kj > 0) {
        ctx.save();
        ctx.translate(X + 110 + 38, Y + 150);
        ctx.scale(kj, kj);
        ctx.shadowColor = 'rgba(255,214,10,0.7)';
        ctx.shadowBlur = 26;
        rr(ctx, -38, -38, 76, 76, 16);
        ctx.fillStyle = C.yellow;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#111';
        ctx.font = `900 40px ${SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('JS', 0, 3);
        ctx.restore();
        sans('JavaScript', X + 204, Y + 150, 40, 'rgba(255,255,255,0.72)', { baseline: 'middle', alpha: clamp(kj) });
      }
      // row 1: the expression
      const y1 = 640;
      mono('>', X + 54, y1, 110, C.faint, { baseline: 'middle' });
      const tok = [
        ['0.1', tA, C.ink],
        ['+', tB, C.cyan],
        ['0.2', tC, C.ink],
      ];
      let x = X + 54 + 2 * 66;
      for (const [s, t0, col] of tok) {
        const k = pop(t, t0, 0.3);
        if (k > 0) {
          const cxp = x + (s.length * 66) / 2;
          ctx.save();
          ctx.translate(cxp, y1);
          ctx.scale(k, k);
          mono(s, 0, 0, 110, col, { align: 'center', baseline: 'middle', shadow: col === C.ink ? null : rgba(col, 0.8), blur: 22 });
          ctx.restore();
          ring(cxp, y1, t, t0, col, { r0: 30, r1: 130, a: 0.5, lw: 5 });
        }
        x += s.length * 66 + 66;
      }
      // row 2: the expected answer, struck out
      const y2 = 880;
      const ke = pop(t, tExp, 0.34);
      if (ke > 0) {
        const kn = prog(t, tNot, tNot + 0.3);
        ctx.save();
        ctx.globalAlpha *= lerp(1, 0.5, kn);
        mono('=', X + 54, y2, 90, C.faint, { baseline: 'middle', alpha: clamp(ke) });
        const k2 = pop(t, w0('c1s2', 2) - 0.05, 0.3);
        if (k2 > 0) {
          ctx.save();
          ctx.translate(X + 54 + 108 + 81, y2);
          ctx.scale(k2, k2);
          mono('0.3', 0, 0, 90, C.ink, { align: 'center', baseline: 'middle' });
          ctx.restore();
        }
        K.pill(ctx, X + 470, y2 - 30, 'YANG DIHARAPKAN', '#3a4263', { h: 60, fs: 27 });
        ctx.restore();
        if (kn > 0) {
          ctx.save();
          ctx.strokeStyle = C.red;
          ctx.lineWidth = 12;
          ctx.lineCap = 'round';
          ctx.shadowColor = rgba(C.red, 0.9);
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.moveTo(X + 150, y2 + 6);
          ctx.lineTo(lerp(X + 150, X + 340, E.outCubic(kn)), y2 - 6);
          ctx.stroke();
          ctx.restore();
          verdict('cross', X + 410, y2, 40, t, tNot, C.red);
        }
      }
      // row 3: the real answer
      const y3 = 1150;
      const kr = prog(t, tRes - 0.1, tRes + 0.1);
      if (kr > 0) {
        mono('=', X + 54, y3, 68, C.faint, { baseline: 'middle', alpha: kr });
        const n = resN(t);
        const fs = 68;
        const cw = fs * 0.6;
        const x0 = X + 54 + 2 * cw;
        const head = RES.slice(0, 3);
        const tail = RES.slice(3);
        mono(head, x0, y3, fs, C.ink, { baseline: 'middle' });
        const m = Math.max(0, n - 3);
        if (m > 0) {
          const pulse = 0.75 + 0.25 * Math.sin(t * 6);
          mono(tail.slice(0, m), x0 + 3 * cw, y3, fs, acc, { baseline: 'middle', shadow: rgba(acc, 0.9), blur: 24 * pulse });
          if (n < RES.length && Math.floor(t * 5) % 2 === 0) {
            ctx.fillStyle = C.yellow;
            ctx.fillRect(x0 + n * cw + 4, y3 - fs * 0.5, 6, fs);
          }
        }
        // bracket under the extra digits
        const kb = prog(t, s1('c1s3') - 0.5, s1('c1s3') - 0.1);
        if (kb > 0) {
          const bx0 = x0 + 3 * cw + 4;
          const bx1 = x0 + 19 * cw - 4;
          const by = y3 + 62;
          ctx.save();
          ctx.globalAlpha *= clamp(kb * 2);
          ctx.strokeStyle = acc;
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(bx0, by - 14);
          ctx.lineTo(bx0, by);
          ctx.lineTo(lerp(bx0, bx1, E.outCubic(kb)), by);
          if (kb >= 1) ctx.lineTo(bx1, by - 14);
          ctx.stroke();
          ctx.restore();
          sans('16 digit lebih', (bx0 + bx1) / 2, by + 50, 38, acc, { align: 'center', alpha: clamp(kb * 2) });
        }
      }
      ctx.restore();
      // "Aneh, kan?" then the stamp
      const kq = pop(t, tQ, 0.36);
      const kqOut = prog(t, tStamp - 0.12, tStamp + 0.05);
      if (kq > 0 && kqOut < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - kqOut;
        ctx.translate(W / 2, 830 - kqOut * 120);
        ctx.rotate(Math.sin((t - tQ) * 7) * 0.09 * Math.exp(-(t - tQ) * 1.2));
        ctx.scale(kq, kq);
        mono('?', 0, 0, 380, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.9), blur: 50 });
        ctx.restore();
      }
      stamp('BUKAN BUG', W / 2, 850, t, tStamp, C.green, { fs: 112, icon: 'check', rot: -0.1 });
    }, { impacts: [[tStamp, 20]] });
  }

  // ---- devices
  const dv = ['laptop', 'phone', 'server', 'chip'];
  const dvName = ['Laptop', 'Ponsel', 'Server', 'Mikrokontroler'];
  dv.forEach((_, i) => ev('pop', s0('c1s5') + 0.12 + i * 0.2, { gain: 0.8 }));

  function devices(t) {
    stage(t, s0('c1s5'), s1('c1s5'), (t) => {
      const cw = 450;
      const chh = 470;
      for (let i = 0; i < 4; i++) {
        const k = pop(t, s0('c1s5') + 0.12 + i * 0.2, 0.42);
        if (k <= 0) continue;
        const x = 60 + (i % 2) * 510;
        const y = 350 + Math.floor(i / 2) * 510;
        ctx.save();
        ctx.translate(x + cw / 2, y + chh / 2);
        ctx.scale(k, k);
        ctx.translate(-cw / 2, -chh / 2);
        K.glassC(ctx, 0, 0, cw, chh, { r: 34, glow: acc, glowA: 0.18 });
        glow(ctx, cw / 2, 170, 210, acc, 0.2);
        device(dv[i], cw / 2, 170, 190, i % 2 ? C.cyan : acc);
        sans(dvName[i], cw / 2, 322, 46, C.ink, { align: 'center' });
        // mini result screen
        rr(ctx, 34, 356, cw - 68, 76, 18);
        ctx.fillStyle = 'rgba(5,8,18,0.85)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 2;
        ctx.stroke();
        mono('0.30000000000000004', cw / 2, 394, 30, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.7), blur: 12 });
        ctx.restore();
      }
    });
  }

  return [
    { a: 'c1s1', b: 'c1s4', draw: hook },
    { a: 'c1s5', b: 'c1s5', draw: devices },
  ];
}
