// Chapter 3 — 64 bits: how a number is stored, and why the stored values are slightly off.
export function chapter3(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, type, stamp, verdict, pop, prog, E, clamp, lerp, rr, rgba, glow, ring, bitCell, arrow, marker, glassC, callout } = K;
  const { SANS, MONO, TAU, hash } = G;
  const acc = CH.c3.accent;
  const SIGN = '#ff453a';
  const EXPO = '#64d2ff';
  const MANT = acc;
  const M52 = '1001100110011001100110011001100110011001100110011010';
  const EXP = '01111111011';

  // ------------------------------------------------------------------ 64-bit register
  const tCount = w0('c3s1', 5);
  const tSign = w0('c3s2', 0);
  const tExpo = w0('c3s2', 1);
  const tMant = w0('c3s2', 2);
  const tFill = w0('c3s3', 0);
  const tFull = w0('c3s3', 5);
  ev('whoosh', s0('c3s1') - 0.15, { gain: 0.6 });
  for (let i = 0; i < 16; i++) ev('tick', s0('c3s1') - 0.1 + i * 0.045, { gain: 0.45 });
  ev('ding', tCount + 1.0, { gain: 0.5 });
  ev('pop', tSign, { gain: 0.8 });
  ev('pop', tExpo, { gain: 0.8 });
  ev('pop', tMant, { gain: 0.8 });
  for (let i = 0; i < 52; i += 3) ev('tick', tFill + i * 0.05, { gain: 0.4 });
  ev('error', tFull, { gain: 0.7 });

  function register(t) {
    stage(t, s0('c3s1'), s1('c3s3'), (t) => {
      const shift = lerp(120, 0, E.inOutCubic(prog(t, s0('c3s3') - 0.35, s0('c3s3') + 0.15)));
      ctx.translate(0, shift);
      // counter
      const n = Math.round(clamp((t - tCount) / 1.0) * 64);
      const kc = pop(t, s0('c3s1') - 0.05, 0.4);
      const beat = 1 + 0.08 * Math.exp(-(t - tCount - 1.0) * 6) * (t > tCount + 1.0 ? 1 : 0);
      ctx.save();
      ctx.translate(W / 2, 440);
      ctx.scale(kc * beat, kc * beat);
      mono(String(n), -70, 0, 150, C.ink, { align: 'right', baseline: 'middle' });
      sans('bit', -40, 22, 70, C.dim, { baseline: 'middle' });
      ctx.restore();
      // cells
      const cw = 50;
      const gap = 8;
      const x0 = 80;
      const rows = [540, 618, 696, 774];
      const ch = 62;
      for (let i = 0; i < 64; i++) {
        const r = Math.floor(i / 16);
        const c = i % 16;
        const x = x0 + c * (cw + gap);
        const y = rows[r];
        const kin = pop(t, s0('c3s1') - 0.1 + i * 0.012, 0.3);
        if (kin <= 0) continue;
        const seg = i === 0 ? 0 : i < 12 ? 1 : 2;
        const ts = [tSign, tExpo, tMant][seg];
        const col = [SIGN, EXPO, MANT][seg];
        const on = prog(t, ts + (i % 16) * 0.012, ts + 0.25 + (i % 16) * 0.012);
        let bit = '';
        if (seg === 0 && t >= ts) bit = '0';
        else if (seg === 1 && t >= ts) bit = EXP[i - 1];
        else if (seg === 2 && t >= tFill) {
          const k = Math.floor((t - tFill) / 0.05);
          if (i - 12 < k) bit = M52[i - 12];
        }
        ctx.save();
        ctx.translate(x + cw / 2, y + ch / 2);
        ctx.scale(kin, kin);
        const flash = on > 0 && on < 1 ? 1 - Math.abs(on - 0.5) * 2 : 0;
        bitCell(ctx, -cw / 2, -ch / 2, cw, ch, bit, {
          fs: 38,
          r: 10,
          lw: 2.5,
          fill: on > 0 ? rgba(col, 0.2 + 0.55 * flash) : '#0f1428',
          stroke: on > 0 ? col : 'rgba(255,255,255,0.16)',
          color: on > 0 ? C.ink : 'rgba(255,255,255,0.3)',
          glow: on > 0 ? rgba(col, 0.8) : null,
          blur: 14,
        });
        ctx.restore();
      }
      // legend
      const leg = [
        ['1', 'bit tanda', SIGN, tSign],
        ['11', 'bit eksponen', EXPO, tExpo],
        ['52', 'bit angka', MANT, tMant],
      ];
      leg.forEach(([num, label, col, t0], i) => {
        const k = pop(t, t0, 0.4);
        if (k <= 0) return;
        const x = 80 + i * 315;
        const y = 900;
        ctx.save();
        ctx.translate(x + 145, y + 80);
        ctx.scale(k, k);
        ctx.translate(-145, -80);
        glassC(ctx, 0, 0, 290, 160, { r: 26, glow: col, glowA: 0.35 });
        rr(ctx, 22, 28, 10, 104, 5);
        ctx.fillStyle = col;
        ctx.fill();
        mono(num, 54, 62, 70, col, { baseline: 'middle', shadow: rgba(col, 0.8), blur: 18 });
        sans(label, 54, 122, 31, C.ink, { baseline: 'middle' });
        ctx.restore();
      });
      ctx.translate(0, -shift);
      // leftover stream and "not enough" badge
      const kl = prog(t, tFull - 0.1, tFull + 0.3);
      if (kl > 0) {
        const y = 1180;
        const left = '011001100110…';
        const n = Math.floor(clamp((t - tFull) / 0.09) * left.length);
        ctx.save();
        ctx.globalAlpha *= kl;
        rr(ctx, 60, y - 80, 960, 190, 30);
        ctx.fillStyle = 'rgba(40,8,12,0.72)';
        ctx.fill();
        ctx.strokeStyle = rgba(C.red, 0.6);
        ctx.lineWidth = 2.5;
        ctx.stroke();
        sans('sisa bit 0.1 yang tidak muat', 100, y - 22, 34, 'rgba(255,255,255,0.75)');
        mono(left.slice(0, n), 100, y + 48, 62, C.red, { baseline: 'middle', shadow: rgba(C.red, 0.8), blur: 18 });
        ctx.restore();
        const kb = pop(t, tFull + 0.25, 0.4);
        if (kb > 0) {
          ctx.save();
          ctx.translate(850, y + 8);
          ctx.rotate(-0.08);
          ctx.scale(kb, kb);
          K.pill(ctx, -150, -40, 'TIDAK CUKUP', C.red, { h: 80, fs: 38 });
          ctx.restore();
        }
      }
    });
  }

  // ------------------------------------------------------------------ exact vs stored
  const L = [
    { cy: 470, id: 'c3s4', label: '0.1', val: '0.1000000000000000055511151…', vcol: acc, vt: w0('c3s4', 3), marks: [{ dx: 95, t: w0('c3s4', 2), label: 'disimpan', col: acc }], arr: { t: w0('c3s4', 7), text: 'lebih besar', col: C.red } },
    { cy: 790, id: 'c3s5', label: '0.2', val: '0.2000000000000000111022302…', vcol: acc, vt: w0('c3s5', 2), marks: [{ dx: 95, t: w0('c3s5', 2), label: 'disimpan', col: acc }], arr: { t: w0('c3s5', 4), text: 'lebih besar', col: C.red } },
    { cy: 1150, id: 'c3s6', label: '0.3', val: '0.3000000000000000444089210…', vcol: acc, vt: w0('c3s6', 2), val2: '0.2999999999999999888977698…', vcol2: C.cyan, vt2: w0('c3s7', 3), marks: [{ dx: 120, t: w0('c3s6', 1), label: '0.1 + 0.2', col: acc, mono: true }, { dx: -120, t: w0('c3s7', 3), label: '0.3 disimpan', col: C.cyan }], arr: { t: w0('c3s6', 4), text: 'di atas', col: C.red } },
  ];
  L.forEach((l) => {
    ev('pop', s0(l.id), { gain: 0.8 });
    l.marks.forEach((m) => ev('keypop', m.t, { p: m.dx > 0 ? 7 : 0, gain: 0.9 }));
  });

  function lanes(t) {
    stage(t, s0('c3s4'), s1('c3s7'), (t) => {
      const X0 = 640;
      const AY = 20;
      for (const l of L) {
        // the first lane leads so the frame never empties between the two blocks
        const k = pop(t, s0(l.id) - (l === L[0] ? 0.3 : 0.05), 0.4);
        if (k <= 0) continue;
        const third = l.id === 'c3s6';
        const ph = third ? 370 : 290;
        ctx.save();
        ctx.translate(W / 2, l.cy);
        ctx.scale(k, k);
        ctx.translate(-W / 2, -l.cy);
        glassC(ctx, 60, l.cy - ph / 2, 960, ph, { r: 32, glow: acc, glowA: 0.16 });
        mono(l.label, 100, l.cy - 6, 96, C.ink, { baseline: 'middle' });
        K.axis(310, 980, l.cy + AY, 'rgba(255,255,255,0.3)', prog(t, s0(l.id), s0(l.id) + 0.5));
        // exact marker
        const tExact = third ? w0('c3s6', 6) : s0(l.id) + 0.2;
        marker(X0, l.cy + AY, '#ffffff', third ? '0.3' : `${l.label} eksak`, { k: pop(t, tExact, 0.3), up: third, h: 34, fs: 30, dx: third ? 0 : -66 });
        for (const m of l.marks) {
          marker(X0 + m.dx, l.cy + AY, m.col, m.label, { k: pop(t, m.t, 0.32), up: false, h: 34, fs: 30, mono: m.mono });
          ring(X0 + m.dx, l.cy + AY, t, m.t, m.col, { r0: 14, r1: 80, a: 0.6, lw: 5 });
        }
        // direction arrow
        const ka = prog(t, l.arr.t, l.arr.t + 0.35);
        if (ka > 0) {
          const x1 = X0 + (third ? 40 : 12);
          const x2 = X0 + l.marks[0].dx - 12;
          arrow(x1, l.cy - 50, x2, l.cy - 50, l.arr.col, ka, 6, 20);
          sans(l.arr.text, (x1 + x2) / 2 + (third ? 30 : 20), l.cy - 72, 32, l.arr.col, { align: 'center', alpha: ka });
        }
        const kv = prog(t, l.vt, l.vt + 0.35);
        mono(l.val, 310, l.cy + 124, 30, l.vcol, { alpha: kv });
        if (l.val2) {
          const kv2 = prog(t, l.vt2, l.vt2 + 0.35);
          mono(l.val2, 310, l.cy + 164, 30, l.vcol2, { alpha: kv2 });
        }
        ctx.restore();
      }
    });
  }

  // ------------------------------------------------------------------ the sum
  const RES = '0.30000000000000004';
  const tSum = w0('c3s8', 1);
  const sumN = type(RES, tSum, 7.5, 0.55);
  ev('pop', s0('c3s8') - 0.05, { gain: 0.8 });
  ev('ding', s1('c3s8') - 0.75, { gain: 0.55 });

  function sum(t) {
    stage(t, s0('c3s8'), s1('c3s8'), (t) => {
      const X = 60;
      const Y = 340;
      glassC(ctx, X, Y, 960, 1060, { r: 38, glow: acc, glowA: 0.3 + 0.12 * Math.sin(t * 2.4) });
      sans('penjumlahan', X + 70, Y + 120, 38, C.dim);
      const k1 = pop(t, s0('c3s8') - 0.05, 0.36);
      const k2 = pop(t, s0('c3s8') + 0.1, 0.36);
      mono('0.1', X + 890, Y + 270, 130, C.ink, { align: 'right', baseline: 'middle', alpha: clamp(k1) });
      mono('+', X + 110, Y + 430, 130, C.cyan, { baseline: 'middle', alpha: clamp(k2) });
      mono('0.2', X + 890, Y + 430, 130, C.ink, { align: 'right', baseline: 'middle', alpha: clamp(k2) });
      const kl = prog(t, s0('c3s8') + 0.25, s0('c3s8') + 0.6);
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(X + 100, Y + 540);
      ctx.lineTo(lerp(X + 100, X + 900, E.outCubic(kl)), Y + 540);
      ctx.stroke();
      ctx.restore();
      const n = sumN(t);
      const fs = 70;
      const cw = fs * 0.6;
      const xr = X + 900;
      const x0 = xr - RES.length * cw;
      const y = Y + 690;
      if (n > 0) {
        mono(RES.slice(0, Math.min(3, n)), x0, y, fs, C.ink, { baseline: 'middle' });
        if (n > 3) {
          const pulse = 0.7 + 0.3 * Math.sin(t * 6);
          mono(RES.slice(3, n), x0 + 3 * cw, y, fs, acc, { baseline: 'middle', shadow: rgba(acc, 0.9), blur: 26 * pulse });
        }
        if (n < RES.length && Math.floor(t * 5) % 2 === 0) {
          ctx.fillStyle = C.yellow;
          ctx.fillRect(x0 + n * cw + 4, y - fs * 0.5, 6, fs);
        }
      }
      const kb = prog(t, s1('c3s8') - 1.15, s1('c3s8') - 0.75);
      if (kb > 0) {
        const bx0 = x0 + 3 * cw + 4;
        const bx1 = xr - 4;
        const by = y + 62;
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
        mono('+0.00000000000000004', (bx0 + bx1) / 2, by + 56, 36, acc, { align: 'center', alpha: clamp(kb * 2) });
      }
      const kc = prog(t, s1('c3s8') - 0.75, s1('c3s8') - 0.4);
      if (kc > 0) {
        ctx.save();
        ctx.globalAlpha *= kc;
        K.pill(ctx, X + 150, Y + 900, 'HAMPIR 0.3', C.green, { h: 76, fs: 36 });
        K.pill(ctx, X + 520, Y + 900, 'TAPI ≠ 0.3', C.red, { h: 76, fs: 36 });
        ctx.restore();
      }
    }, { endT: s0('c4s1') - 0.32 });
  }

  return [
    { a: 'c3s1', b: 'c3s3', draw: register },
    { a: 'c3s4', b: 'c3s7', draw: lanes },
    { a: 'c3s8', b: 'c3s8', draw: sum },
  ];
}
