// Chapter 1 — hook: the free charging kiosk, the juice jacking stamp, the FBI warning.
export function chapter1(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, stamp, ring, glow, pop, prog, E, clamp, lerp, rr, rgba, icon, glassC, phone, bolt, axis, marker, cpill, TAU } = K;
  const acc = CH.c1.accent;

  // ---- events
  ev('pop', s0('c1s1'), { gain: 0.85 });
  ev('click', s0('c1s1') + 0.55);
  ev('pop', w0('c1s1', 9) + 0.1, { gain: 0.7 });
  ev('error', w0('c1s2', 8), { gain: 0.85 });
  ev('thud', w0('c1s3', 1));
  ev('ding', w0('c1s3', 1) + 0.14, { gain: 0.6 });
  ev('keypop', w0('c1s4', 1), { p: 0 });
  ev('pop', w0('c1s4', 3), { gain: 0.6 });
  ev('keypop', w0('c1s4', 8), { p: 7 });
  ev('whoosh', Math.max(0, s0('c1s5') - 0.12), { gain: 0.7 });
  ev('thud', s0('c1s5') + 0.05);

  const tWarn = w0('c1s2', 8);
  const tStamp = w0('c1s3', 1);
  const tBat0 = s0('c1s1') + 0.35;
  const tBat1 = w0('c1s1', 9) + 0.35;

  /** Airport charging kiosk + phone on the right, filling battery, then the trap. */
  function hero(t) {
    stage(t, s0('c1s1'), s1('c1s2'), (t) => {
      // --- kiosk
      const kk = pop(t, s0('c1s1'), 0.5);
      if (kk > 0) {
        ctx.save();
        ctx.translate(340, 835);
        ctx.scale(kk, kk);
        ctx.translate(-340, -835);
        glassC(ctx, 80, 380, 520, 910, { r: 36, glow: acc, glowA: 0.16 + 0.08 * Math.sin(t * 1.8) });
        mono('STASIUN CHARGING', 340, 452, 30, 'rgba(255,255,255,0.8)', { align: 'center' });
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(120, 494, 440, 2);
        // three USB ports
        const px = [110, 290, 470];
        for (let i = 0; i < 3; i++) {
          const x = px[i];
          rr(ctx, x, 560, 120, 110, 18);
          ctx.fillStyle = '#0a0e1a';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 3;
          ctx.stroke();
          rr(ctx, x + 18, 596, 84, 38, 8);
          ctx.fillStyle = 'rgba(255,255,255,0.14)';
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.fillRect(x + 30, 610, 60, 5);
        }
        mono('USB', 350, 716, 26, 'rgba(255,255,255,0.5)', { align: 'center' });
        ctx.restore();
      }
      // --- cable from the middle port to the phone
      const kc = prog(t, s0('c1s1') + 0.35, s0('c1s1') + 1.05);
      if (kc > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(214,222,240,0.9)';
        ctx.lineWidth = 17;
        ctx.beginPath();
        ctx.moveTo(350, 676);
        ctx.bezierCurveTo(350, 850, 560, 800, 682, 892);
        const end = E.outCubic(kc);
        // approximate progressive draw with a clipped stroke
        ctx.save();
        ctx.beginPath();
        ctx.rect(340, 660, 360 * end + 10, 300);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(350, 676);
        ctx.bezierCurveTo(350, 850, 560, 800, 682, 892);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      }
      // --- phone with the filling battery
      const kp = pop(t, s0('c1s1') + 0.2, 0.5);
      if (kp > 0) {
        ctx.save();
        ctx.translate(840, 995);
        ctx.scale(kp, kp);
        ctx.translate(-840, -995);
        phone(680, 720, 320, 550, { glow: t > tBat1 ? C.green : null });
        const k = E.outCubic(clamp(prog(t, tBat0, tBat1)));
        // battery outline + fill
        rr(ctx, 740, 880, 200, 110, 18);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 5;
        ctx.stroke();
        rr(ctx, 946, 912, 14, 44, 5);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fill();
        if (k > 0.02) {
          const fw = 172 * k;
          rr(ctx, 754, 894, fw, 82, 12);
          ctx.fillStyle = k > 0.97 ? C.green : '#30d158';
          ctx.fill();
          if (k > 0.2) bolt(740 + fw / 2 + 14, 935, 58, 'rgba(6,10,16,0.85)');
        }
        const pct = Math.round(lerp(0, 100, k));
        mono(`${pct}%`, 840, 1060, 56, k > 0.97 ? C.green : C.ink, { align: 'center', shadow: k > 0.97 ? rgba(C.green, 0.7) : null, blur: 18 });
        sans('BATERAI PENUH', 840, 1140, 30, 'rgba(255,255,255,0.6)', { align: 'center', alpha: clamp(prog(t, tBat1 - 0.2, tBat1 + 0.1)) });
        ctx.restore();
      }
      // --- the trap: the middle port lights up red
      const kw = prog(t, tWarn - 0.1, tWarn + 0.25);
      if (kw > 0) {
        ctx.save();
        ctx.globalAlpha *= kw;
        glow(ctx, 350, 615, 190, C.red, 0.22 + 0.12 * Math.sin(t * 5));
        ctx.strokeStyle = rgba(C.red, 0.9);
        ctx.lineWidth = 5;
        ctx.setLineDash([16, 12]);
        ctx.beginPath();
        ctx.arc(350, 615, 118, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        ring(350, 615, t, tWarn, C.red, { r0: 60, r1: 300, a: 0.75 });
        const kwv = pop(t, tWarn, 0.4);
        if (kwv > 0) {
          ctx.save();
          ctx.translate(546, 434);
          ctx.scale(kwv, kwv);
          icon(ctx, 'warn', 0, 0, 96, C.red, 10);
          ctx.restore();
        }
      }
    }, { impacts: [[tWarn, 10]] });
  }

  /** The JUICE JACKING stamp, then the 2011 → now timeline. */
  function named(t) {
    stage(t, s0('c1s3'), s1('c1s4'), (t) => {
      stamp('JUICE JACKING', W / 2, 640, t, tStamp, C.red, { fs: 96, rot: -0.09, burstR: 360 });
      // the essence under the stamp, at the word that names it
      const ksub = prog(t, w0('c1s3', 5) + 0.1, w0('c1s3', 5) + 0.45);
      if (ksub > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(ksub * 1.4);
        cpill('MENGURAS DATA', 540, 810, C.red, { h: 64, fs: 30 });
        ctx.restore();
      }
      // timeline: when the term appeared and that it is still used
      const k = prog(t, s0('c1s4'), s0('c1s4') + 0.5);
      if (k > 0) {
        axis(170, 910, 1030, 'rgba(255,255,255,0.4)', k);
        marker(260, 1030, acc, '2011', { k, fs: 34 });
        marker(845, 1030, C.green, 'SEKARANG', { k, fs: 30, mono: false });
        const kt = prog(t, s0('c1s4') + 0.5, s1('c1s4') - 0.2);
        if (kt > 0 && kt < 1) {
          const x = lerp(260, 845, E.inOutCubic(kt));
          glow(ctx, x, 1030, 60, C.yellow, 0.5);
          ctx.fillStyle = C.yellow;
          ctx.beginPath();
          ctx.arc(x, 1030, 13, 0, TAU);
          ctx.fill();
        }
        const kp = prog(t, w0('c1s4', 3), w0('c1s4', 3) + 0.3);
        if (kp > 0) {
          ctx.save();
          ctx.globalAlpha *= clamp(kp * 1.4);
          cpill('MASIH DIPAKAI PARA PENYERANG', 540, 1120, '#3a4263', { h: 62, fs: 28 });
          ctx.restore();
        }
      }
    });
  }

  /** FBI warning card. */
  function fbi(t) {
    stage(t, s0('c1s5'), s1('c1s5'), (t) => {
      const k = pop(t, s0('c1s5'), 0.5);
      if (k <= 0) return;
      ctx.save();
      ctx.translate(540, 820);
      ctx.scale(k, k);
      ctx.translate(-540, -820);
      glassC(ctx, 120, 560, 840, 520, { r: 36, glow: C.red, glowA: 0.22 });
      const kw = pop(t, s0('c1s5') + 0.12, 0.4);
      if (kw > 0) {
        ctx.save();
        ctx.translate(268, 790);
        ctx.scale(kw, kw);
        icon(ctx, 'warn', 0, 0, 180, C.red, 15);
        ctx.restore();
      }
      const kt = prog(t, s0('c1s5') + 0.2, s0('c1s5') + 0.5);
      mono('FBI', 430, 760, 120, C.ink, { baseline: 'middle', alpha: kt, shadow: rgba(C.red, 0.5), blur: 22 });
      sans('PERINGATAN RESMI', 434, 880, 42, 'rgba(255,255,255,0.85)', { alpha: clamp(prog(t, s0('c1s5') + 0.35, s0('c1s5') + 0.65)) });
      const kp = prog(t, w0('c1s5', 6), w0('c1s5', 6) + 0.3);
      if (kp > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kp * 1.4);
        K.pill(ctx, 434, 934, 'SOAL COLOKAN PUBLIK', C.red, { h: 64, fs: 30 });
        ctx.restore();
      }
      ctx.restore();
    });
  }

  return [
    { a: 'c1s1', b: 'c1s2', draw: hero },
    { a: 'c1s3', b: 'c1s4', draw: named },
    { a: 'c1s5', b: 'c1s5', draw: fbi },
  ];
}
