// Chapter 6 — insight: power is safe, data is not; the safe picture; the closing call to action.
export function chapter6(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, glow, pop, prog, E, clamp, lerp, rr, rgba, icon, glassC, phone, bolt, packet, verdict, TAU } = K;
  const acc = CH.c6.accent;

  // ---- events
  ev('pop', s0('c6s1') + 0.35, { gain: 0.8 });
  ev('ding', s0('c6s1') + 0.5, { gain: 0.7 });
  ev('pop', s0('c6s2') + 0.1, { gain: 0.7 });
  ev('pop', s0('c6s2') + 0.45, { gain: 0.7 });
  ev('ding', s0('c6s2') + 0.65, { gain: 0.6 });
  ev('error', s0('c6s2') + 0.95, { gain: 0.7 });
  ev('pop', s0('c6s3') + 0.1, { gain: 0.8 });
  ev('click', s0('c6s3') + 0.7, { gain: 0.6 });
  ev('ding', s0('c6s3') + 1.0, { gain: 0.6 });
  ev('pop', s0('c6s4') + 0.15, { gain: 0.7 });
  ev('pop', s0('c6s5') + 0.15, { gain: 0.8 });
  ev('chime', s0('c6s5') + 0.55, { gain: 0.7 });

  /** The headline verdict: juice jacking is real, and preventable. */
  function verdictBlock(t) {
    stage(t, s0('c6s1'), s1('c6s1'), (t) => {
      const kp = prog(t, s0('c6s1') + 0.2, s0('c6s1') + 0.55);
      if (kp > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kp * 1.4);
        K.cpill('JUICE JACKING', 540, 500, '#3a4263', { h: 66, fs: 32 });
        ctx.restore();
      }
      if (t >= s0('c6s1') + 0.35) verdict('check', 540, 790, 130, t, s0('c6s1') + 0.35, C.green);
      const kt = prog(t, s0('c6s1') + 0.6, s0('c6s1') + 0.95);
      if (kt > 0) sans('BISA DICEGAH', 540, 1010, 66, C.ink, { align: 'center', alpha: clamp(kt * 1.4), shadow: 'rgba(0,0,0,0.7)', blur: 16 });
      const ks = prog(t, s0('c6s1') + 0.9, s0('c6s1') + 1.25);
      if (ks > 0) sans('dengan langkah sederhana', 540, 1085, 34, 'rgba(255,255,255,0.65)', { align: 'center', alpha: clamp(ks * 1.4) });
    });
  }

  /** Two rows: the power lane is fine, the data lane is the danger. */
  function compare(t) {
    stage(t, s0('c6s2'), s1('c6s2'), (t) => {
      // row 1: power
      const k1 = pop(t, s0('c6s2') + 0.1, 0.45);
      if (k1 > 0) {
        ctx.save();
        ctx.translate(540, 650);
        ctx.scale(k1, k1);
        ctx.translate(-540, -650);
        glassC(ctx, 90, 520, 900, 260, { r: 30, glow: C.green, glowA: 0.16 });
        ctx.beginPath();
        ctx.arc(215, 650, 64, 0, TAU);
        ctx.fillStyle = rgba(C.green, 0.15);
        ctx.fill();
        ctx.strokeStyle = rgba(C.green, 0.8);
        ctx.lineWidth = 4;
        ctx.stroke();
        bolt(215, 650, 62, C.green);
        sans('LISTRIK DI COLOKAN', 330, 615, 46, C.ink, { alpha: clamp(prog(t, s0('c6s2') + 0.3, s0('c6s2') + 0.6)) });
        const kpn = prog(t, s0('c6s2') + 0.4, s0('c6s2') + 0.7);
        if (kpn > 0) {
          ctx.save();
          ctx.globalAlpha *= clamp(kpn * 1.4);
          K.pill(ctx, 330, 655, 'AMAN', C.green, { h: 58, fs: 28 });
          ctx.restore();
        }
        if (t >= s0('c6s2') + 0.65) verdict('check', 900, 650, 54, t, s0('c6s2') + 0.65, C.green);
        ctx.restore();
      }
      // row 2: data
      const k2 = pop(t, s0('c6s2') + 0.45, 0.45);
      if (k2 > 0) {
        ctx.save();
        ctx.translate(540, 970);
        ctx.scale(k2, k2);
        ctx.translate(-540, -970);
        glassC(ctx, 90, 840, 900, 260, { r: 30, glow: C.red, glowA: 0.18 });
        ctx.beginPath();
        ctx.arc(215, 970, 64, 0, TAU);
        ctx.fillStyle = rgba(C.red, 0.14);
        ctx.fill();
        ctx.strokeStyle = rgba(C.red, 0.8);
        ctx.lineWidth = 4;
        ctx.stroke();
        packet(215, 970, 64, C.red);
        sans('JALUR DATA', 330, 935, 46, C.ink, { alpha: clamp(prog(t, s0('c6s2') + 0.6, s0('c6s2') + 0.9)) });
        const kpn = prog(t, s0('c6s2') + 0.7, s0('c6s2') + 1.0);
        if (kpn > 0) {
          ctx.save();
          ctx.globalAlpha *= clamp(kpn * 1.4);
          K.pill(ctx, 330, 975, 'BERBAHAYA', C.red, { h: 58, fs: 28 });
          ctx.restore();
        }
        if (t >= s0('c6s2') + 0.95) verdict('cross', 900, 970, 54, t, s0('c6s2') + 0.95, C.red);
        ctx.restore();
      }
    });
  }

  /** The safe picture: your own charger in the wall, your own phone. */
  function safe(t) {
    stage(t, s0('c6s3'), s1('c6s3'), (t) => {
      const k = pop(t, s0('c6s3') + 0.1, 0.5);
      if (k <= 0) return;
      ctx.save();
      ctx.translate(540, 880);
      ctx.scale(k, k);
      ctx.translate(-540, -880);
      // socket + your charger
      K.socket(140, 560, 260, 300);
      ctx.fillStyle = '#cfd6e8';
      rr(ctx, 214, 662, 18, 70, 5);
      ctx.fill();
      rr(ctx, 308, 662, 18, 70, 5);
      ctx.fill();
      rr(ctx, 175, 726, 190, 180, 26);
      const g = ctx.createLinearGradient(175, 726, 365, 906);
      g.addColorStop(0, '#f2f5ff');
      g.addColorStop(1, '#c9d2e8');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 3;
      ctx.stroke();
      bolt(270, 812, 74, '#ffd60a');
      mono('CHARGER', 270, 875, 24, '#3a4263', { align: 'center' });
      // cable to the phone
      const kc = prog(t, s0('c6s3') + 0.35, s0('c6s3') + 0.95);
      if (kc > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(214,222,240,0.92)';
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(270, 912);
        ctx.bezierCurveTo(300, 1060, 470, 1040, 645, 985);
        const e = E.outCubic(clamp(kc));
        ctx.save();
        ctx.beginPath();
        ctx.rect(250, 900, 420 * e + 30, 200);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(270, 912);
        ctx.bezierCurveTo(300, 1060, 470, 1040, 645, 985);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      }
      // the phone, happily charging
      phone(645, 640, 300, 560, { glow: C.green });
      rr(ctx, 695, 770, 200, 96, 16);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 5;
      ctx.stroke();
      rr(ctx, 706, 782, 178, 72, 10);
      ctx.fillStyle = C.green;
      ctx.fill();
      bolt(795, 818, 54, 'rgba(6,10,16,0.85)');
      if (t >= s0('c6s3') + 0.9) verdict('check', 795, 985, 78, t, s0('c6s3') + 0.9, C.green);
      const kp = prog(t, s0('c6s3') + 1.15, s0('c6s3') + 1.5);
      if (kp > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kp * 1.4);
        K.cpill('AMAN DI SINI', 795, 1105, C.green, { h: 60, fs: 28 });
        ctx.restore();
      }
      ctx.restore();
    });
  }

  /** Comment prompt, then the channel card (held through the outro tail). */
  const endT = K.vo.total - 0.15;
  function cta(t) {
    stage(t, s0('c6s4'), s1('c6s5'), (t) => {
      const kb = pop(t, s0('c6s4') + 0.15, 0.45);
      if (kb > 0) {
        ctx.save();
        ctx.translate(540, 585);
        ctx.scale(kb, kb);
        ctx.translate(-540, -585);
        icon(ctx, 'comment', 540, 575, 240, '#64d2ff', 18);
        ctx.restore();
      }
      const kp = prog(t, s0('c6s4') + 0.5, s0('c6s4') + 0.85);
      if (kp > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kp * 1.4);
        K.cpill('TULIS DI KOMENTAR', 540, 745, '#64d2ff', { h: 64, fs: 30 });
        ctx.restore();
      }
      const kc = pop(t, s0('c6s5') + 0.15, 0.5);
      if (kc > 0) {
        ctx.save();
        ctx.translate(540, 1035);
        ctx.scale(kc, kc);
        ctx.translate(-540, -1035);
        glassC(ctx, 140, 870, 800, 330, { r: 36, glow: acc, glowA: 0.25 });
        rr(ctx, 190, 960, 130, 130, 30);
        ctx.fillStyle = acc;
        ctx.fill();
        mono('JS', 255, 1028, 60, '#0b0d14', { align: 'center', baseline: 'middle' });
        const kt = prog(t, s0('c6s5') + 0.3, s0('c6s5') + 0.6);
        if (kt > 0) {
          const a = clamp(kt * 1.4);
          sans('JavaScript-28', 360, 1022, 58, C.ink, { alpha: a });
          sans('tips keamanan digital', 362, 1085, 30, 'rgba(255,255,255,0.6)', { alpha: a });
        }
        const kf = prog(t, s0('c6s5') + 0.5, s0('c6s5') + 0.85);
        if (kf > 0) {
          ctx.save();
          ctx.globalAlpha *= clamp(kf * 1.4);
          K.pill(ctx, 775, 995, 'IKUTI', acc, { h: 60, fs: 28 });
          ctx.restore();
        }
        ctx.restore();
      }
    }, { endT });
  }

  return [
    { a: 'c6s1', b: 'c6s1', draw: verdictBlock },
    { a: 'c6s2', b: 'c6s2', draw: compare },
    { a: 'c6s3', b: 'c6s3', draw: safe },
    { a: 'c6s4', b: 'c6s5', draw: cta, endT },
  ];
}
