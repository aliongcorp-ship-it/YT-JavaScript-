// Chapter 2 — the Rp 4 million class: which chips, which phones, what price.
export function chapter2(K, ST) {
  const { ctx, W, G, ev, C, CH, s0, s1, wt, stage, block, sans, stamp, callout, ring, pop, prog, E, clamp, lerp, rgba, P, bigPill, strikePill, tag, draw3d, card, rr, BRAND, BRAND_NAME, SANS, TAU, SCORE } = K;
  const acc = CH.c2.accent;
  const t4 = wt('c2s1', '4 jutaan');
  const tSnap = wt('c2s1', 'Snapdragon');
  const t7s = wt('c2s1', '7s Gen 3');
  const t6 = wt('c2s1', '6 Gen 3');
  const tDim = s0('c2s2');
  const t7300 = wt('c2s2', '7300');
  const t7400 = wt('c2s2', '7400');
  const t8350 = wt('c2s2', '8350');
  const tHP = s0('c2s3');
  const tName = ST.PHONES.map((p) => wt('c2s3', p.said || p.name));
  const tHarga = s0('c2s4');
  const t4juta = wt('c2s4', '4 juta');
  const tVarian = wt('c2s4', 'tergantung');
  const tMirip = s0('c2s5');
  const tBeda = wt('c2s5', 'beda');
  const tKunci = wt('c2s5', 'Kuncinya:');
  const tJangan = wt('c2s5', 'jangan');
  const tMerek = wt('c2s5', 'mereknya,');
  const tKelas = wt('c2s5', 'kelasnya');

  ev('pop', s0('c2s1') - 0.1, { gain: 0.6 });
  [1, 2, 3].forEach((k) => ev('click', s0('c2s1') + 0.1 + ((t4 + 0.6 - s0('c2s1') - 0.1) * k) / 4, { gain: 0.35 }));
  ev('pop', t4, { gain: 0.7 });
  ev('pop', tSnap, { gain: 0.7 });
  ev('thud', t7s, { gain: 0.7 });
  ev('ding', t7s + 0.1, { gain: 0.5 });
  ev('thud', t6, { gain: 0.7 });
  ev('ding', t6 + 0.1, { gain: 0.5 });
  ev('pop', tDim, { gain: 0.7 });
  ev('thud', t7300, { gain: 0.7 });
  ev('ding', t7300 + 0.1, { gain: 0.5 });
  ev('thud', t7400, { gain: 0.7 });
  ev('ding', t7400 + 0.1, { gain: 0.5 });
  ev('thud', t8350, { gain: 0.8 });
  ev('ding', t8350 + 0.1, { gain: 0.6 });
  ev('whoosh', tHP - 0.2);
  tName.forEach((tn, i) => {
    ev('whoosh', tn - 0.3, { gain: 0.5 });
    ev('pop', tn + 0.15, { gain: 0.8 });
    ev('click', tn + 0.75, { gain: 0.5 });
  });
  ev('pop', t4juta);
  ev('pop', tVarian, { gain: 0.6 });
  ev('whoosh', tMirip + 0.1, { gain: 0.5 });
  ev('pop', tBeda, { gain: 0.8 });
  ev('whoosh', tKunci - 0.1, { gain: 0.5 });
  ev('error', tMerek, { gain: 0.6 });
  ev('thud', tKelas + 0.1);
  ev('ding', tKelas + 0.2, { gain: 0.6 });

  // ---- chips on the floor: Snapdragon row behind, Dimensity row in front
  const ROW_S = -1.3;
  const ROW_D = 1.3;
  const chipPos = { '7s3': [-0.95, ROW_S], '6g3': [0.95, ROW_S], '7300': [-1.95, ROW_D], '7400': [0, ROW_D], '8350': [1.95, ROW_D] };
  const chipT = { '7s3': t7s, '6g3': t6, '7300': t7300, '7400': t7400, '8350': t8350 };
  const CHIP_TGT = [0, 0, -0.35];

  const chips3d = (t) => {
    {
      ST.hideAll();
      for (const c of ST.CHIPS) {
        const [x, z] = chipPos[c.key];
        ST.place(ST.chips[c.key], x, z, pop(t, chipT[c.key] - 0.05, 0.5), 0);
      }
      const push = E.inOutCubic(prog(t, s0('c2s1'), tHP));
      draw3d(ST.root, [0, lerp(18.2, 17.2, push), lerp(12.8, 12.0, push)], CHIP_TGT, { floor: { r0: 3.4, r1: 8.5, reflect: 0.35 } });
      // price counter: fills the stage from the first word until the first chip is named
      const kp = pop(t, s0('c2s1') - 0.12, 0.4) * (1 - E.inCubic(prog(t, t7s - 0.5, t7s - 0.2)));
      if (kp > 0) {
        const pc = clamp(prog(t, s0('c2s1') + 0.1, t4 + 0.6)) * 4;
        const n = 1 + Math.min(3, Math.floor(pc));
        const hop = pc < 4 ? (1 - (pc % 1)) * 22 : 0;
        ctx.save();
        ctx.translate(540, 860);
        ctx.scale(kp, kp);
        card(-450, -230, 900, 460, { glow: acc, glowA: 0.35 });
        sans('KELAS HARGA', 0, -138, 46, 'rgba(255,255,255,0.78)', { align: 'center', baseline: 'middle', font: `800 46px ${SANS}` });
        sans(`Rp ${n} JUTAAN`, 0, 36 - hop, 118, '#ffffff', { align: 'center', baseline: 'middle', font: `900 118px ${SANS}` });
        ctx.fillStyle = acc;
        rr(ctx, -150, 150, 300, 10, 5);
        ctx.fill();
        ctx.restore();
      }
      // brand headers
      const ps = P(0, 0, ROW_S - 1.2);
      bigPill('SNAPDRAGON', ps.x, ps.y - 6, BRAND.S, pop(t, tSnap, 0.4), { fs: 40, h: 76 });
      const pd = P(-1.95, 0, ROW_D - 1.0);
      bigPill('DIMENSITY', pd.x + 40, pd.y - 20, BRAND.D, pop(t, tDim, 0.4), { fs: 40, h: 76 });
      // chip names
      for (const c of ST.CHIPS) {
        const k = pop(t, chipT[c.key] + 0.1, 0.4);
        if (k <= 0) continue;
        const [x, z] = chipPos[c.key];
        const p = P(x, 0, z + 1.02);
        ctx.save();
        ctx.translate(p.x, p.y + 8);
        ctx.scale(k, k);
        sans(c.label, 0, 0, 40, BRAND[c.brand], { align: 'center', baseline: 'middle', font: `800 40px ${SANS}`, shadow: 'rgba(0,0,0,0.9)', blur: 14 });
        ctx.restore();
      }
    }
  };
  const chipsOver = (t) => {
    bigPill('KELAS HARGA ± Rp 4 JUTA', 540, 1396, acc, pop(t, t7s - 0.3, 0.4), { fs: 36, h: 72 });
  };

  // ---- phones on a ring: each one comes to the front when it is named
  const RING_CAM = [0, 2.15, 14.6];
  const RING_TGT = [0, 1.6, 0];
  const LIFT = ST.PHONES.map((p) => ((SCORE[p.chip] - 600) / 800) * 0.72);

  function ringBase(t) {
    let base = 0;
    for (let i = 1; i < ST.PHONES.length; i++) base -= (TAU / ST.PHONES.length) * E.inOutCubic(prog(t, tName[i] - 0.32, tName[i] + 0.5));
    return base;
  }

  const ring3d = (t) => {
    {
      ST.hideAll();
      const base = ringBase(t);
      const show = ST.PHONES.map((p, i) => pop(t, tHP + 0.05 + i * 0.07, 0.45));
      const spin = ST.PHONES.map((p, i) => TAU * E.inOutCubic(prog(t, tName[i] + 0.05, tName[i] + 1.05)));
      const up = E.inOutCubic(prog(t, tMirip + 0.1, tMirip + 1.0)) * (1 - E.inOutCubic(prog(t, tKunci - 0.25, tKunci + 0.35)));
      const lift = LIFT.map((l, i) => l * up * (1 + 0.04 * Math.sin(t * 2.2 + i)));
      ST.carousel(base, { show, spin, lift });
      const push = E.inOutCubic(prog(t, tHP, tName[0] + 0.6)) * (1 - E.inOutCubic(prog(t, tHarga - 0.3, tHarga + 0.5)));
      draw3d(ST.root, [RING_CAM[0], RING_CAM[1], RING_CAM[2] - 1.2 * push], RING_TGT, { floor: { r0: 2.6, r1: 7.2 } });
      // stems that turn the lift into a bar chart
      if (up > 0.01) {
        ST.PHONES.forEach((p, i) => {
          if (lift[i] < 0.02) return;
          const th = base + (i * TAU) / ST.PHONES.length;
          const a = P(Math.sin(th) * 1.3, 0, Math.cos(th) * 1.3);
          const b = P(Math.sin(th) * 1.3, lift[i], Math.cos(th) * 1.3);
          ctx.save();
          ctx.globalAlpha *= clamp(up * 2);
          ctx.strokeStyle = BRAND[p.brand];
          ctx.lineCap = 'round';
          const grad = ctx.createLinearGradient(0, a.y, 0, b.y);
          grad.addColorStop(0, rgba(BRAND[p.brand], 0.25));
          grad.addColorStop(1, rgba(BRAND[p.brand], 1));
          ctx.strokeStyle = grad;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.fillStyle = BRAND[p.brand];
          ctx.beginPath();
          ctx.arc(a.x, a.y, 11, 0, TAU);
          ctx.fill();
          ctx.restore();
        });
      }
      // name + chip of the phone in front
      let cur = -1;
      for (let i = 0; i < tName.length; i++) if (t >= tName[i] + 0.1) cur = i;
      if (cur >= 0 && t < tHarga + 0.2) {
        const p = ST.PHONES[cur];
        const end = cur + 1 < tName.length ? tName[cur + 1] - 0.3 : tHarga - 0.1;
        const k = pop(t, tName[cur] + 0.12, 0.4) * (1 - prog(t, end, end + 0.2));
        bigPill(BRAND_NAME[p.brand], 540, 356, BRAND[p.brand], k, { fs: 44, h: 84 });
      }
      // price
      const kp = pop(t, t4juta, 0.42) * (1 - prog(t, tMirip - 0.35, tMirip - 0.1));
      if (kp > 0) {
        bigPill('± Rp 4 JUTA', 540, 368, C.yellow, kp, { fs: 58, h: 104 });
      }
      // performance teaser: the 8350 phone floats far above the others
      const kb = pop(t, tBeda, 0.4) * (1 - prog(t, tKunci - 0.3, tKunci - 0.05));
      if (kb > 0) {
        const p = P(0.62, 2.75 + 0.72 * up, 1.3);
        callout('BEDA JAUH', 690, p.y - 34, p.x, p.y, BRAND.D, clamp(kb), { h: 66, fs: 34, from: 'left' });
        ring(p.x - 30, p.y, t, tBeda, BRAND.D, { r0: 30, r1: 190, lw: 7 });
      }
      // the key
      const kj = pop(t, tJangan, 0.4) * (1 - prog(t, tKelas + 0.6, tKelas + 0.9));
      if (kj > 0) strikePill('JANGAN BANDINGKAN MEREKNYA', 540, 368, kj, E.outCubic(prog(t, tMerek, tMerek + 0.3)), { fs: 34, h: 76 });
    }
  };
  const ringOver = (t) => {
    let cur = -1;
    for (let i = 0; i < tName.length; i++) if (t >= tName[i] + 0.1) cur = i;
    if (cur >= 0 && t < tHarga + 0.2) {
      const p = ST.PHONES[cur];
      const end = cur + 1 < tName.length ? tName[cur + 1] - 0.3 : tHarga - 0.1;
      tag(p.name, `CHIP: ${p.chip}`, 540, 1396, BRAND[p.brand], pop(t, tName[cur] + 0.12, 0.4) * (1 - prog(t, end, end + 0.2)), { fs: 36, subFs: 26, maxW: 640 });
    }
    const kv = pop(t, tVarian, 0.4) * (1 - prog(t, tMirip - 0.35, tMirip - 0.1));
    if (kv > 0) tag('TERGANTUNG VARIAN & PROMO', 'HARGA BISA NAIK-TURUN', 540, 1396, C.yellow, kv, { fs: 32, subFs: 24, maxW: 640 });
    if (t > tKelas) stamp('BANDINGKAN KELASNYA', 540, 1372, t, tKelas + 0.1, acc, { fs: 62, padX: 40, rot: -0.05 });
  };

  return [block('c2s1', 'c2s2', [s0('c2s1'), tHP - 0.05], {}, chips3d, chipsOver), block('c2s3', 'c2s5', [tHP, s1('c2s5') + 0.5], { hold: true }, ring3d, ringOver)];
}
