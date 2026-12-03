// Chapter 2 — the binary world: only 0 and 1, place values, and a fraction that never ends.
export function chapter2(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, type, windowFrame, stamp, verdict, pop, prog, E, clamp, lerp, rr, rgba, glow, ring, bitCell, arrow, glassC } = K;
  const { SANS, MONO, TAU, hash } = G;
  const acc = CH.c2.accent;

  // ------------------------------------------------------------------ 0 and 1
  const tZero = w0('c2s1', 5);
  const tOne = w0('c2s1', 7);
  ev('pop', s0('c2s1') - 0.1, { gain: 0.7 });
  ev('keypop', tZero, { p: 0 });
  ev('keypop', tOne, { p: 7 });

  function bits(t) {
    stage(t, s0('c2s1'), s1('c2s1'), (t) => {
      const cols = 15;
      const rows = 18;
      const gx = 72;
      const gy = 322;
      const dx = 67;
      const dy = 64;
      const a0 = s0('c2s1') - 0.25;
      ctx.save();
      ctx.font = `700 36px ${MONO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const ph = hash(i * 1.37);
          const tt = Math.floor(t * (4 + ph * 6) + ph * 10);
          const bit = hash(i * 7.7 + tt * 3.3) > 0.5 ? 1 : 0;
          const wave = 0.5 + 0.5 * Math.sin(t * 2.4 - (c + r) * 0.33);
          const k = prog(t, a0 + (c + r) * 0.014, a0 + 0.3 + (c + r) * 0.014);
          ctx.fillStyle = rgba(bit ? acc : '#9db4ff', (0.1 + 0.26 * wave) * k);
          ctx.fillText(String(bit), gx + c * dx, gy + r * dy);
        }
      }
      ctx.restore();
      // dark pool behind the hero digits
      glow(ctx, W / 2, 860, 700, '#060916', 0.96);
      glow(ctx, W / 2, 860, 560, acc, 0.16);
      // chip
      const kc = pop(t, s0('c2s1') - 0.05, 0.4);
      if (kc > 0) {
        ctx.save();
        ctx.translate(W / 2, 470);
        ctx.scale(kc, kc);
        K.device('chip', 0, 0, 150, acc);
        ctx.restore();
      }
      const hero = [
        ['0', 300, tZero, 'nol'],
        ['1', 780, tOne, 'satu'],
      ];
      for (const [d, x, t0, label] of hero) {
        const k = pop(t, t0, 0.42);
        if (k <= 0) continue;
        const beat = 1 + 0.06 * Math.exp(-(t - t0) * 5) * Math.cos((t - t0) * 22);
        ctx.save();
        ctx.translate(x, 850);
        ctx.scale(k * beat, k * beat);
        mono(d, 0, 0, 430, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.95), blur: 60 });
        ctx.restore();
        ring(x, 850, t, t0, acc, { r0: 120, r1: 330, a: 0.6, lw: 8 });
        sans(label, x, 1140, 54, C.ink, { align: 'center', alpha: clamp(k) });
      }
      // divider
      const kd = prog(t, tZero, tZero + 0.4);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 14]);
      ctx.beginPath();
      ctx.moveTo(W / 2, 850 - 230 * kd);
      ctx.lineTo(W / 2, 850 + 230 * kd);
      ctx.stroke();
      ctx.restore();
    });
  }

  // ------------------------------------------------------------------ place values
  const FR = ['1/2', '1/4', '1/8', '1/16', '1/32', '1/64'];
  const DV = ['0.5', '0.25', '0.125', '0.0625', '0.03125', '0.015625'];
  const BITS = [
    [1, 0, 0, 0, 0, 0],
    [0, 1, 0, 0, 0, 0],
    [0, 0, 0, 1, 1, 0],
  ];
  const SEG = [0.5, 0.25, 0.1];
  const SEGW = [
    [[0, 0.5]],
    [[0.25, 0.5]],
    [
      [0.0625, 0.0625],
      [0.09375, 0.03125],
      [0.09765625, 0.00390625],
      [0.099609375, 0.001953125],
    ],
  ];
  const tEx = [s0('c2s2'), s0('c2s3'), s0('c2s4')];
  const tBits = w0('c2s4', 3);
  const bitT = (i) => tBits + i * 0.24;
  [0, 1, 2, 3, 4, 5].forEach((i) => ev('keypop', bitT(i), { p: [0, 2, 4, 7, 9, 12][i], gain: 0.8 }));
  ev('keypop', w0('c2s2', 2), { p: 7 });
  ev('keypop', w0('c2s3', 2), { p: 4 });
  const STREAM = '0.0001100110011...';
  const tStream = w0('c2s5', 0);
  const streamN = type(STREAM.slice(6), tStream, 3.1, 0.6);

  function places(t) {
    stage(t, s0('c2s2'), s1('c2s5'), (t) => {
      const ex = t < tEx[1] - 0.12 ? 0 : t < tEx[2] - 0.12 ? 1 : 2;
      const dec = ['0.5', '0.25', '0.1'][ex];
      const bin = ['0.1', '0.01', '0.000110…'][ex];
      const k = pop(t, tEx[ex], 0.36);
      const y0 = 452;
      // headline
      ctx.save();
      ctx.translate(100, y0);
      ctx.scale(k, k);
      mono(dec, 0, 0, 130, C.ink, { baseline: 'middle' });
      ctx.restore();
      const ka = prog(t, tEx[ex] + 0.15, tEx[ex] + 0.5);
      arrow(440, y0, 520, y0, acc, ka, 8, 26);
      const tBin = [w0('c2s2', 2), w0('c2s3', 2), w0('c2s4', 3)][ex];
      const kb = pop(t, tBin, 0.36);
      const bs = ex === 2 ? 76 : 130;
      if (kb > 0) {
        ctx.save();
        ctx.translate(570 + (bin.length * bs * 0.6) / 2, y0);
        ctx.scale(kb, kb);
        mono(bin, 0, 0, bs, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.85), blur: 26 });
        mono('2', bin.length * bs * 0.6 * 0.5 + 26, bs * 0.42, bs * 0.42, acc, { align: 'center', baseline: 'middle', alpha: 0.8 });
        ctx.restore();
      }
      // table
      const x0 = 90;
      const cw = 150;
      const bits = BITS[ex];
      const kT = prog(t, s0('c2s2') - 0.2, s0('c2s2') + 0.2);
      for (let i = 0; i < 6; i++) {
        const x = x0 + i * cw + cw / 2;
        const tb = ex === 2 ? bitT(i) : tEx[ex] + 0.1;
        const kb2 = ex === 2 ? pop(t, tb, 0.3) : 1;
        const on = bits[i] === 1 && kb2 > 0;
        mono(FR[i], x, 628, 40, on ? acc : 'rgba(255,255,255,0.5)', { align: 'center', alpha: kT, shadow: on ? rgba(acc, 0.8) : null, blur: 14 });
        bitCell(ctx, x - 55, 664, 110, 118, on ? '1' : '0', {
          fs: 70,
          alpha: kT,
          fill: on ? acc : '#0f1428',
          color: on ? '#06101c' : 'rgba(255,255,255,0.3)',
          stroke: on ? acc : 'rgba(255,255,255,0.16)',
          glow: on ? rgba(acc, 0.9) : null,
          blur: 26,
        });
        if (on && ex === 2) ring(x, 723, t, tb, acc, { r0: 50, r1: 130, a: 0.6 });
        mono(DV[i], x, 836, 27, on ? C.ink : 'rgba(255,255,255,0.36)', { align: 'center', alpha: kT });
      }
      // value bar
      const by = 884;
      const bw = 900;
      ctx.save();
      ctx.globalAlpha *= kT;
      rr(ctx, x0, by, bw, 58, 16);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 2;
      ctx.stroke();
      const kf = E.outCubic(prog(t, tEx[ex] + 0.15, tEx[ex] + 0.95));
      const segs = SEGW[ex];
      let vis = 0;
      for (const [start, width] of segs) {
        const a = start * bw * kf;
        const w = width * bw * kf;
        if (w < 0.5) continue;
        ctx.fillStyle = acc;
        rr(ctx, x0 + a + 1, by + 4, Math.max(2, w - 2), 50, Math.min(12, w / 2));
        ctx.fill();
        vis = a + w;
      }
      ctx.restore();
      const kv = prog(t, tEx[ex] + 0.5, tEx[ex] + 0.9);
      sans(`= ${SEG[ex]}`, x0 + vis + 22, by + 42, 44, C.ink, { alpha: kv, shadow: 'rgba(0,0,0,0.9)', blur: 10 });
      // binary stream
      const ks = prog(t, tBits - 0.1, tBits + 0.2);
      if (ks > 0) {
        const fs = 80;
        const cw2 = fs * 0.6;
        const sx = (W - STREAM.length * cw2) / 2;
        const sy = 1128;
        const n = Math.min(6, Math.floor((t - tBits) / 0.24) + 1) + streamN(t);
        ctx.save();
        ctx.globalAlpha *= ks;
        rr(ctx, 60, sy - 96, 960, 196, 30);
        ctx.fillStyle = 'rgba(8,11,24,0.86)';
        ctx.fill();
        ctx.strokeStyle = rgba(acc, 0.35);
        ctx.lineWidth = 2;
        ctx.stroke();
        mono(STREAM.slice(0, Math.max(0, n)), sx, sy, fs, C.ink, { baseline: 'middle' });
        // repeating groups
        for (let g = 0; g < 3; g++) {
          const gi = 3 + g * 4;
          const kn = prog(t, (g === 0 ? tBits + 0.24 * 4 : tStream + (g - 1) * 1.3 + 0.2), (g === 0 ? tBits + 0.24 * 4 : tStream + (g - 1) * 1.3 + 0.6));
          if (kn <= 0) continue;
          ctx.globalAlpha = ks * kn;
          rr(ctx, sx + gi * cw2 + 3, sy + 46, 4 * cw2 - 6, 10, 5);
          ctx.fillStyle = acc;
          ctx.fill();
          ctx.globalAlpha = ks * kn * 0.16;
          rr(ctx, sx + gi * cw2 + 3, sy - 52, 4 * cw2 - 6, 96, 10);
          ctx.fill();
        }
        ctx.restore();
        const kl = prog(t, tStream + 1.6, tStream + 2.0);
        if (kl > 0) {
          sans('pola 0011 berulang', W / 2, sy + 134, 40, acc, { align: 'center', alpha: kl });
          K.icon(ctx, 'loop', W / 2, sy - 150, 64, acc, 7);
        }
      }
    });
  }

  // ------------------------------------------------------------------ the cut
  const tCut = w0('c2s6', 6); // cut as "komputer harus memotongnya" starts, so the 52-bit tray stays readable
  ev('whoosh', s0('c2s6') - 0.15, { gain: 0.7 });
  ev('click', tCut, { gain: 1.2 });
  ev('thud', tCut + 0.05, { gain: 0.55 });
  for (let i = 0; i < 52; i += 4) ev('tick', tCut + 0.35 + i * 0.018, { gain: 0.5 });
  const F52 = '0001100110011001100110011001100110011001100110011001101';

  function lemniscate(x, y, a, color, t) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = a * 0.1;
    ctx.lineCap = 'round';
    ctx.shadowColor = rgba(color, 0.8);
    ctx.shadowBlur = 22;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const th = (i / 90) * TAU;
      const d = 1 + Math.sin(th) ** 2;
      const px = x + ((a * Math.cos(th)) / d) * 1.3;
      const py = y + ((a * Math.sin(th) * Math.cos(th)) / d) * 2.1;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    const th = t * 2.6;
    const d = 1 + Math.sin(th) ** 2;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + ((a * Math.cos(th)) / d) * 1.3, y + ((a * Math.sin(th) * Math.cos(th)) / d) * 2.1, a * 0.085, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function scissors(x, y, s, color, open) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = s * 0.1;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = rgba(color, 0.8);
    ctx.shadowBlur = 14;
    const a = 0.12 + open * 0.36;
    for (const dir of [-1, 1]) {
      // blade (down) and handle (up) cross at the pivot
      ctx.beginPath();
      ctx.moveTo(-dir * Math.sin(a) * s * 0.75, Math.cos(a) * s * 0.75);
      ctx.lineTo(dir * Math.sin(a) * s * 0.3, -Math.cos(a) * s * 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(dir * Math.sin(a) * s * 0.52, -Math.cos(a) * s * 0.52, s * 0.16, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.07, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function cut(t) {
    stage(t, s0('c2s6'), s1('c2s6'), (t) => {
      const kinf = pop(t, s0('c2s6') + 0.05, 0.4);
      if (kinf > 0) {
        ctx.save();
        ctx.translate(W / 2, 420);
        ctx.scale(kinf, kinf);
        lemniscate(0, 0, 112, acc, t);
        ctx.restore();
        sans('tidak pernah selesai', W / 2, 548, 44, C.ink, { align: 'center', alpha: clamp(kinf) });
      }
      // scrolling strip
      const fs = 76;
      const cw = fs * 0.6;
      const y = 800;
      const cutX = 650;
      const scroll = Math.min(t, tCut) * 230;
      const kc = prog(t, tCut, tCut + 0.18);
      glassC(ctx, 60, y - 110, 960, 220, { r: 30, glow: acc, glowA: 0.18 });
      ctx.save();
      rr(ctx, 62, y - 108, 956, 216, 28);
      ctx.clip();
      const first = Math.floor(scroll / cw);
      for (let i = -1; i < 24; i++) {
        const idx = first + i;
        const x = 70 + i * cw - (scroll - first * cw);
        if (x < 20 || x > W - 20) continue;
        const bit = '0011'[(((idx % 4) + 4) % 4)];
        let dy = 0;
        let rot = 0;
        let al = 1;
        if (x + cw / 2 > cutX && kc > 0) {
          const d = Math.max(0, t - tCut - ((x - cutX) / 900) * 0.45);
          dy = 620 * d * d;
          rot = d * (hash(idx * 3.3) - 0.5) * 5;
          al = clamp(1 - d / 0.9);
        }
        if (al <= 0) continue;
        ctx.save();
        ctx.translate(x + cw / 2, y + dy);
        ctx.rotate(rot);
        ctx.globalAlpha = al;
        mono(bit, 0, 0, fs, bit === '1' ? acc : 'rgba(255,255,255,0.55)', { align: 'center', baseline: 'middle', shadow: bit === '1' ? rgba(acc, 0.8) : null, blur: 18 });
        ctx.restore();
      }
      ctx.restore();
      // cut line + scissors
      if (kc > 0) {
        ctx.save();
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 6;
        ctx.setLineDash([16, 12]);
        ctx.shadowColor = rgba(C.red, 0.9);
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.moveTo(cutX, y - 110);
        ctx.lineTo(cutX, lerp(y - 110, y + 120, E.outCubic(kc)));
        ctx.stroke();
        ctx.restore();
        scissors(cutX, y - 176, 86, C.red, 1 - prog(t, tCut, tCut + 0.2) * 0.8);
        const kl = prog(t, tCut + 0.25, tCut + 0.6);
        sans('tersimpan', 350, y + 156, 38, C.green, { align: 'center', alpha: kl });
        sans('dipotong', 850, y + 156, 38, C.red, { align: 'center', alpha: kl });
      }
      // 52-bit tray
      const kt = prog(t, tCut + 0.2, tCut + 0.5);
      if (kt > 0) {
        ctx.save();
        ctx.globalAlpha *= kt;
        K.glassC(ctx, 60, 980, 960, 400, { r: 34, glow: acc, glowA: 0.2 });
        sans('0.1 dalam biner', 110, 1058, 40, C.dim);
        mono('0.0001100110011…', 110, 1136, 50, C.ink, { baseline: 'middle' });
        const n = Math.floor(clamp((t - tCut - 0.35) / (52 * 0.018)) * 52);
        const cx0 = 110;
        const cell = 16.6;
        for (let i = 0; i < 52; i++) {
          const on = i < n;
          const b = F52[i];
          rr(ctx, cx0 + i * cell, 1196, cell - 3, 62, 5);
          ctx.fillStyle = on ? (b === '1' ? acc : 'rgba(255,255,255,0.16)') : 'rgba(255,255,255,0.05)';
          ctx.fill();
        }
        sans('52 bit tersimpan', 110, 1322, 40, C.green, { alpha: prog(t, tCut + 0.9, tCut + 1.2) });
        sans('selebihnya dipotong', 970, 1322, 36, C.red, { align: 'right', alpha: prog(t, tCut + 1.15, tCut + 1.45) });
        ctx.restore();
      }
    }, { impacts: [[tCut, 10]] });
  }

  return [
    { a: 'c2s1', b: 'c2s1', draw: bits },
    { a: 'c2s2', b: 'c2s5', draw: places },
    { a: 'c2s6', b: 'c2s6', draw: cut },
  ];
}
