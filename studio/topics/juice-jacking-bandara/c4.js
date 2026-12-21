// Chapter 4 — what is at risk: the loot tiles, saved passwords, hijacked accounts, the ransom lock.
export function chapter4(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, glow, pop, prog, E, clamp, lerp, rr, rgba, icon, glassC, phone, padlock, coin, windowFrame, TAU } = K;
  const acc = CH.c4.accent;
  const ta = s0('c4s3') + 0.7;
  const tb = s0('c4s3') + 2.3;
  const tc = s0('c4s3') + 3.7;
  const n1 = K.type('sosial: diambil', ta, 14, 0.45);
  const n2 = K.type('email: diambil', tb, 14, 0.45);
  const n3 = K.type('rekening: diambil', tc, 13, 0.45);

  // ---- events
  ev('pop', w0('c4s1', 3), { gain: 0.8 });
  ev('pop', w0('c4s1', 5), { gain: 0.8 });
  ev('pop', w0('c4s1', 7), { gain: 0.8 });
  ev('pop', w0('c4s1', 11), { gain: 0.8 });
  ev('pop', s0('c4s2') + 0.2, { gain: 0.7 });
  ev('click', w0('c4s2', 5) + 0.1, { gain: 0.6 });
  ev('error', w0('c4s2', 8), { gain: 0.8 });
  ev('pop', s0('c4s3') + 0.2, { gain: 0.7 });
  ev('pop', s0('c4s3') + 0.5, { gain: 0.6 });
  ev('thud', w0('c4s4', 3));
  ev('ding', w0('c4s4', 7), { gain: 0.6 });
  ev('pop', s0('c4s5') + 0.1, { gain: 0.7 });
  ev('tick', s0('c4s5') + 1.2, { gain: 0.4 });
  ev('tick', s0('c4s5') + 2.4, { gain: 0.4 });

  /** Four things a stolen connection can take. */
  function loot(t) {
    stage(t, s0('c4s1'), s1('c4s1'), (t) => {
      const tiles = [
        { x: 70, y: 470, t0: w0('c4s1', 3), label: 'FOTO' },
        { x: 570, y: 470, t0: w0('c4s1', 5), label: 'KONTAK' },
        { x: 70, y: 810, t0: w0('c4s1', 7), label: 'KATA SANDI' },
        { x: 570, y: 810, t0: w0('c4s1', 11), label: 'REKENING' },
      ];
      tiles.forEach((tl, i) => {
        const k = pop(t, tl.t0, 0.45);
        if (k <= 0) return;
        const ccx = tl.x + 220;
        const ccy = tl.y + 150;
        ctx.save();
        ctx.translate(ccx, ccy);
        ctx.scale(k, k);
        ctx.translate(-ccx, -ccy);
        glassC(ctx, tl.x, tl.y, 440, 300, { r: 30, glow: acc, glowA: 0.16 });
        const ix = tl.x + 220;
        const iy = tl.y + 112;
        ctx.save();
        ctx.strokeStyle = acc;
        ctx.fillStyle = acc;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (i === 0) {
          rr(ctx, ix - 66, iy - 48, 132, 96, 14);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ix - 30, iy - 14, 15, 0, TAU);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(ix - 52, iy + 34);
          ctx.lineTo(ix - 10, iy - 4);
          ctx.lineTo(ix + 24, iy + 20);
          ctx.lineTo(ix + 52, iy - 2);
          ctx.lineTo(ix + 62, iy + 34);
          ctx.closePath();
          ctx.fill();
        } else if (i === 1) {
          ctx.beginPath();
          ctx.arc(ix, iy - 26, 32, 0, TAU);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ix, iy + 66, 58, Math.PI, 0);
          ctx.stroke();
        } else if (i === 2) {
          ctx.beginPath();
          ctx.arc(ix - 34, iy, 34, 0, TAU);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ix - 2, iy);
          ctx.lineTo(ix + 66, iy);
          ctx.lineTo(ix + 66, iy + 24);
          ctx.moveTo(ix + 40, iy);
          ctx.lineTo(ix + 40, iy + 22);
          ctx.stroke();
        } else {
          ctx.restore();
          coin(ix, iy, 56, 'Rp', '#ffd60a', 1);
          ctx.save();
          ctx.strokeStyle = acc;
          ctx.fillStyle = acc;
          ctx.lineWidth = 8;
          ctx.lineCap = 'round';
        }
        ctx.restore();
        sans(tl.label, ix, tl.y + 244, 42, C.ink, { align: 'center' });
        ctx.restore();
      });
    });
  }

  /** The browser with the saved passwords and the breach sweep. */
  function browser(t) {
    stage(t, s0('c4s2'), s1('c4s2'), (t) => {
      const k = pop(t, s0('c4s2') + 0.2, 0.5);
      if (k <= 0) return;
      ctx.save();
      ctx.translate(540, 810);
      ctx.scale(k, k);
      ctx.translate(-540, -810);
      windowFrame(90, 460, 900, 700, 'browser - kata sandi', { glow: acc, glowA: 0.15 });
      const sites = ['mail.kamu.id', 'bank.kamu.id', 'sosial.kamu.id'];
      const rowsY = [600, 750, 900];
      const tSweep = w0('c4s2', 8);
      const sweep = prog(t, tSweep, tSweep + 0.9);
      sites.forEach((sname, i) => {
        const kr = prog(t, s0('c4s2') + 0.45 + i * 0.2, s0('c4s2') + 0.8 + i * 0.2);
        if (kr <= 0) return;
        const y = rowsY[i];
        const hit = sweep > (y - 560) / 560;
        ctx.save();
        ctx.globalAlpha *= clamp(kr * 1.4);
        rr(ctx, 140, y, 800, 120, 20);
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        ctx.fill();
        ctx.strokeStyle = hit ? rgba(C.red, 0.85) : 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 3;
        ctx.stroke();
        mono(sname, 180, y + 62, 34, hit ? '#ffb3ad' : 'rgba(255,255,255,0.85)', { baseline: 'middle' });
        for (let d = 0; d < 8; d++) {
          ctx.beginPath();
          ctx.arc(750 + d * 26, y + 60, 8, 0, TAU);
          ctx.fillStyle = hit ? rgba(C.red, 0.9) : 'rgba(255,255,255,0.55)';
          ctx.fill();
        }
        ctx.restore();
      });
      // the breach sweep line
      if (sweep > 0 && sweep < 1) {
        const y = lerp(580, 1040, E.inOutCubic(sweep));
        const g = ctx.createLinearGradient(0, y - 40, 0, y + 8);
        g.addColorStop(0, rgba(C.red, 0));
        g.addColorStop(1, rgba(C.red, 0.6));
        ctx.fillStyle = g;
        ctx.fillRect(130, y - 40, 820, 48);
        ctx.fillStyle = rgba(C.red, 0.95);
        ctx.fillRect(130, y, 820, 5);
      }
      // verdict once the sweep finished
      const kv = prog(t, tSweep + 0.8, tSweep + 1.1);
      if (kv > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kv * 1.4);
        K.cpill('SEMUA TERBUKA', 700, 1060, C.red, { h: 64, fs: 28 });
        ctx.restore();
      }
      ctx.restore();
    });
  }

  /** The accounts walking over to the attacker's terminal. */
  function hijack(t) {
    stage(t, s0('c4s3'), s1('c4s3'), (t) => {
      const tiles = [
        { y: 540, t0: s0('c4s3') + 0.2, label: 'SOSIAL', glyph: 'comment' },
        { y: 740, t0: w0('c4s3', 4), label: 'EMAIL', glyph: 'mail' },
        { y: 940, t0: w0('c4s3', 12), label: 'BANK', glyph: 'coin' },
      ];
      tiles.forEach((tl, i) => {
        const k = pop(t, tl.t0, 0.45);
        if (k <= 0) return;
        ctx.save();
        ctx.translate(230, tl.y + 85);
        ctx.scale(k, k);
        ctx.translate(-230, -(tl.y + 85));
        glassC(ctx, 90, tl.y, 280, 170, { r: 24, glow: acc, glowA: 0.12 });
        const gx = 160;
        const gy = tl.y + 78;
        ctx.save();
        ctx.strokeStyle = acc;
        ctx.fillStyle = acc;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (tl.glyph === 'comment') {
          icon(ctx, 'comment', gx, gy, 74, acc, 7);
        } else if (tl.glyph === 'mail') {
          ctx.strokeRect(gx - 40, gy - 28, 80, 56);
          ctx.beginPath();
          ctx.moveTo(gx - 40, gy - 28);
          ctx.lineTo(gx, gy + 6);
          ctx.lineTo(gx + 40, gy - 28);
          ctx.stroke();
        } else {
          ctx.restore();
          coin(gx, gy, 40, 'Rp', '#ffd60a', 1);
          ctx.save();
          ctx.strokeStyle = acc;
          ctx.fillStyle = acc;
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
        }
        ctx.restore();
        sans(tl.label, 265, tl.y + 138, 32, 'rgba(255,255,255,0.85)', { align: 'center' });
        ctx.restore();
        // arrow into the terminal
        const ka = prog(t, tl.t0 + 0.3, tl.t0 + 0.7);
        if (ka > 0) K.arrow(384, tl.y + 85, 544, tl.y + 85, C.red, ka, 6, 20);
      });

      // attacker terminal
      const kw = pop(t, s0('c4s3') + 0.5, 0.5);
      if (kw > 0) {
        ctx.save();
        ctx.translate(785, 820);
        ctx.scale(kw, kw);
        ctx.translate(-785, -820);
        windowFrame(560, 540, 450, 560, 'server penyerang', { glow: C.red, glowA: 0.2 });
        const lines = [
          { s: 'sosial: diambil', y: 700, n: n1 },
          { s: 'email: diambil', y: 770, n: n2 },
          { s: 'rekening: diambil', y: 840, n: n3 },
        ];
        lines.forEach((ln) => {
          const n = ln.n(t);
          if (n > 0) K.codeLine(ctx, ln.s, 600, ln.y, { size: 27, k: n / ln.s.length, cursor: false });
        });
        // extraction progress
        const kp = prog(t, s0('c4s3') + 0.6, s1('c4s3') - 0.5);
        mono('EKSTRAKSI', 610, 930, 26, 'rgba(255,255,255,0.6)');
        rr(ctx, 610, 960, 350, 40, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fill();
        if (kp > 0) {
          rr(ctx, 616, 966, 338 * clamp(kp), 28, 8);
          ctx.fillStyle = C.red;
          ctx.fill();
        }
        ctx.restore();
      }
    });
  }

  /** The ransom lock on the phone, then the calendar that keeps filling. */
  function ransom(t) {
    stage(t, s0('c4s4'), s1('c4s5'), (t) => {
      // phone with the lock
      const kp = pop(t, s0('c4s4') + 0.1, 0.5);
      if (kp > 0) {
        ctx.save();
        ctx.translate(290, 870);
        ctx.scale(kp, kp);
        ctx.translate(-290, -870);
        phone(140, 560, 300, 620, { screen: '#0a0608', glow: C.red });
        const kl = pop(t, w0('c4s4', 3), 0.45);
        if (kl > 0) {
          ctx.save();
          ctx.translate(290, 820);
          ctx.scale(kl, kl);
          glow(ctx, 0, 0, 260, C.red, 0.3);
          padlock(0, 0, 200, '#ff6b61');
          ctx.restore();
        }
        const kr = prog(t, w0('c4s4', 7), w0('c4s4', 7) + 0.3);
        if (kr > 0) {
          ctx.save();
          ctx.globalAlpha *= clamp(kr * 1.4);
          K.cpill('DITEBUS DENGAN UANG', 290, 1052, C.red, { h: 60, fs: 26 });
          ctx.restore();
        }
        ctx.restore();
      }
      // the calendar that keeps filling
      const kc = pop(t, s0('c4s5') + 0.1, 0.5);
      if (kc > 0) {
        ctx.save();
        ctx.translate(755, 890);
        ctx.scale(kc, kc);
        ctx.translate(-755, -890);
        glassC(ctx, 520, 620, 470, 540, { r: 30, glow: acc, glowA: 0.16 });
        K.cpill('BERLANJUT', 755, 656, '#3a4263', { h: 56, fs: 26 });
        const fill = clamp(prog(t, s0('c4s5') + 0.5, s1('c4s5') - 0.6));
        const lit = Math.floor(fill * 28.99);
        for (let i = 0; i < 28; i++) {
          const cx = 555 + (i % 7) * 58;
          const cy = 760 + Math.floor(i / 7) * 58;
          rr(ctx, cx, cy, 46, 46, 10);
          ctx.fillStyle = i < lit ? rgba(acc, 0.85) : 'rgba(255,255,255,0.07)';
          ctx.fill();
          ctx.strokeStyle = i < lit ? rgba(acc, 1) : 'rgba(255,255,255,0.14)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        mono(`HARI KE ${lit}`, 755, 1060, 34, acc, { align: 'center' });
        sans('MASALAH TIDAK SELESAI DALAM SEKEJAP', 755, 1120, 24, 'rgba(255,255,255,0.55)', { align: 'center', alpha: clamp(fill * 3) });
        ctx.restore();
      }
    });
  }

  return [
    { a: 'c4s1', b: 'c4s1', draw: loot },
    { a: 'c4s2', b: 'c4s2', draw: browser },
    { a: 'c4s3', b: 'c4s3', draw: hijack },
    { a: 'c4s4', b: 'c4s5', draw: ransom },
  ];
}
