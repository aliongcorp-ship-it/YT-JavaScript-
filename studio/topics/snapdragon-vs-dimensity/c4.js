// Chapter 4 — AnTuTu v10: five bars, the ranges behind them, and what the numbers say.
import { BAR_X, BAR_W, BAR_K } from './hero.js';

export function chapter4(K, ST) {
  const { ctx, W, G, ev, C, CH, s0, s1, wt, stage, block, sans, stamp, callout, ring, pop, prog, E, clamp, lerp, rgba, P, bigPill, qBadge, tag, draw3d, BRAND, BRAND_NAME, SANS, TAU, mono, drawText, SCORE, SCORE_RANGE } = K;
  const acc = CH.c4.accent;
  const t8350 = wt('c4s2', '8350');
  const t7s = wt('c4s3', '7s Gen 3');
  const t7400 = wt('c4s4', '7400');
  const t6 = wt('c4s4', '6 Gen 3');
  const tRata = wt('c4s5', 'rata-rata');
  const tBeda = wt('c4s5', 'berbeda');
  const tMenang = wt('c4s6', 'menang');
  const tTelak = wt('c4s6', 'telak');
  const tKelasHarga = wt('c4s6', 'kelas');
  const tM7 = wt('c4s7', 'menang');
  const t7300 = wt('c4s7', '7300');
  const tKelas = wt('c4s8', 'kelas');
  const tMerek = wt('c4s8', 'mereknya');

  const RISE = { '8350': t8350, '7s Gen 3': t7s, '7400': t7400, '7300': t7300, '6 Gen 3': t6 };
  const SCORE_T = { '8350': wt('c4s2', '1,4 juta'), '7s Gen 3': wt('c4s3', '800 ribu'), '7400': wt('c4s4', '700 ribu'), '7300': t7300 + 0.4, '6 Gen 3': wt('c4s4', '600 ribu') };
  const FMT = { '8350': '1,4 JUTA', '7s Gen 3': '800 RIBU', '7400': '700 RIBU', '7300': '650 RIBU', '6 Gen 3': '600 RIBU' };
  const CH_K = BAR_K * 0.85;
  const H = {};
  for (const b of ST.BARS) H[b.key] = (SCORE[b.key] / 1000) * CH_K;
  const win = (t, a, b) => prog(t, a, a + 0.3) * (1 - prog(t, b - 0.25, b));
  const BASE_Y = 1130;
  // every bar carries its chip: the chips wait on the floor, each bar lifts its own when its score is named
  const CHIP_KEY = { '8350': '8350', '7s Gen 3': '7s3', '7400': '7400', '7300': '7300', '6 Gen 3': '6g3' };
  const CHIP_S = 0.5;
  const shut = (ch) => {
    ch.userData.explode(0);
    for (const k in ch.userData.blocks) ch.userData.blocks[k].material.alpha = 0;
    ch.userData.setCores(0);
  };

  ev('pop', s0('c4s1') + 0.1);
  ev('whoosh', t8350 - 1.0, { gain: 0.5 });
  ev('whoosh', t8350 - 0.15);
  ev('thud', t8350 + 0.5, { gain: 0.9 });
  ev('ding', SCORE_T['8350'], { gain: 0.7 });
  ev('whoosh', t7s - 0.15, { gain: 0.7 });
  ev('thud', t7s + 0.5, { gain: 0.7 });
  ev('pop', SCORE_T['7s Gen 3'], { gain: 0.8 });
  ev('whoosh', t7400 - 0.15, { gain: 0.7 });
  ev('thud', t7400 + 0.5, { gain: 0.7 });
  ev('pop', SCORE_T['7400'], { gain: 0.8 });
  ev('whoosh', t6 - 0.15, { gain: 0.7 });
  ev('thud', t6 + 0.5, { gain: 0.7 });
  ev('pop', SCORE_T['6 Gen 3'], { gain: 0.8 });
  ev('pop', tRata);
  ev('pop', tBeda, { gain: 0.8 });
  ev('whoosh', tMenang - 0.2);
  ev('ding', tMenang, { gain: 0.9 });
  ev('thud', tTelak + 0.1, { gain: 0.7 });
  ev('whoosh', tM7 - 0.2, { gain: 0.7 });
  ev('thud', t7300 + 0.5, { gain: 0.8 });
  ev('ding', t7300 + 0.75, { gain: 0.7 });
  ev('whoosh', tKelas - 0.2);
  ev('thud', tKelas + 0.08, { gain: 1 });
  ev('ding', tMerek, { gain: 0.6 });

  /** Camera at elevation el (deg) and distance D, aimed so the world origin lands on screen row y. */
  const camFor = (elDeg, D, y, x = 0) => {
    const el = (elDeg * Math.PI) / 180;
    const d = ((y - 864) * D) / ((960) / Math.tan((28 * Math.PI) / 360));
    return [[x, D * Math.sin(el) + d * Math.cos(el), D * Math.cos(el) - d * Math.sin(el)], [0, d * Math.cos(el), -d * Math.sin(el)]];
  };
  const topOf = (i, h) => P(BAR_X[i], h, 0);

  const chart3d = (t) => {
    ST.hideAll();
    const kW = win(t, tMenang - 0.25, tM7 - 0.15);
    const k7 = win(t, tM7 - 0.15, tKelas - 0.3);
    ST.BARS.forEach((b, i) => {
      const m = ST.bars[b.key];
      const kr = E.outBack(prog(t, RISE[b.key], RISE[b.key] + 0.6));
      m.visible = kr > 0.001;
      m.position.set(BAR_X[i], 0, 0);
      m.scale.set(BAR_W, Math.max(0.001, H[b.key] * kr), BAR_W);
      let dim = 1;
      if (b.key !== '8350') dim = lerp(1, 0.42, kW);
      if (b.key !== '7s Gen 3' && b.key !== '7300') dim = lerp(dim, 0.42, k7);
      if (b.key === '8350') dim = 1 + 0.3 * kW;
      if (b.key === '7s Gen 3') dim = lerp(dim, 1.25, k7);
      for (let o = 0; o < 3; o++) m.material.color[o] = m.userData.base[o] * dim;
    });
    ST.BARS.forEach((b, i) => {
      const ch = ST.chips[CHIP_KEY[b.key]];
      const kr = E.outBack(prog(t, RISE[b.key], RISE[b.key] + 0.6));
      const kc = pop(t, s0('c4s1') - 0.15 + i * 0.08, 0.45) * (1 - E.inCubic(prog(t, tRata - 0.5, tRata - 0.1)));
      const up = clamp(kr);
      ch.visible = kc > 0.001;
      ch.scale.setScalar(Math.max(0.001, CHIP_S * kc));
      ch.position.set(BAR_X[i], (H[b.key] * kr + 0.52) * up, 0);
      ch.rotation.set(0.5 * up, 0, 0);
      shut(ch);
    });
    const push = E.inOutCubic(prog(t, s0('c4s1'), s1('c4s8')));
    // intro: close on the five chips on the floor; then pull back to the chart view
    const kCam = E.inOutCubic(prog(t, t8350 - 1.05, t8350 + 0.3));
    const sway = Math.sin(t * 0.35) * 0.4;
    const [c0, g0] = camFor(34, lerp(21.8, 21.2, E.outCubic(prog(t, s0('c4s1') - 0.3, t8350 - 0.6))), 840, sway);
    const [c1, g1] = camFor(13, lerp(24.2, 23, push), BASE_Y, sway);
    const cam = c0.map((v, j) => lerp(v, c1[j], kCam));
    const tgt = g0.map((v, j) => lerp(v, g1[j], kCam));
    draw3d(ST.root, cam, tgt, { floor: { r0: 4.2, r1: 9, reflect: 0.45, alpha: 0.9 } });
    // the range behind every average: an I-beam on the bar top
    const kw = pop(t, tRata, 0.45);
    if (kw > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kw * 1.5);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ST.BARS.forEach((b, i) => {
        if (!ST.bars[b.key].visible) return;
        const [lo, hi] = SCORE_RANGE[b.key];
        const a = topOf(i, (lo / 1000) * CH_K);
        const c = topOf(i, (hi / 1000) * CH_K);
        const mid = (a.y + c.y) / 2;
        const half = ((a.y - c.y) / 2) * clamp(kw);
        ctx.beginPath();
        ctx.moveTo(a.x, mid + half);
        ctx.lineTo(a.x, mid - half);
        ctx.moveTo(a.x - 22, mid + half);
        ctx.lineTo(a.x + 22, mid + half);
        ctx.moveTo(a.x - 22, mid - half);
        ctx.lineTo(a.x + 22, mid - half);
        ctx.stroke();
      });
      ctx.restore();
    }
  };

  const chartOver = (t) => {
    const kW = win(t, tMenang - 0.25, tM7 - 0.15);
    const k7 = win(t, tM7 - 0.15, tKelas - 0.3);
    // score above, name below
    ST.BARS.forEach((b, i) => {
      const col = BRAND[b.brand];
      const kn = pop(t, RISE[b.key] + 0.1, 0.35);
      if (kn <= 0) return;
      const base = topOf(i, 0);
      sans(b.key, base.x, 1192, 28, col, { align: 'center', baseline: 'middle', alpha: clamp(kn), font: `800 28px ${SANS}`, shadow: 'rgba(0,0,0,0.8)', blur: 10 });
      const ks = pop(t, SCORE_T[b.key], 0.36);
      if (ks <= 0) return;
      const tp = topOf(i, H[b.key]);
      let a = 1;
      if (b.key !== '8350') a = lerp(1, 0.55, kW);
      if (b.key !== '7s Gen 3' && b.key !== '7300') a = lerp(a, 0.55, k7);
      ctx.save();
      ctx.translate(tp.x, tp.y + 52);
      ctx.scale(ks, ks);
      sans(FMT[b.key], 0, 0, 28, '#ffffff', { align: 'center', baseline: 'middle', alpha: clamp(ks) * a, font: `900 28px ${SANS}`, shadow: 'rgba(0,0,0,0.55)', blur: 8 });
      ctx.restore();
    });
    // intro: five chips, one score, and a question mark over every chip until its bar rises
    const kp = pop(t, wt('c4s1', 'siapa') - 0.1, 0.4) * (1 - prog(t, t8350 - 0.8, t8350 - 0.5));
    if (kp > 0) bigPill('5 CHIP · 1 SKOR', 540, 470, acc, kp, { fs: 44, h: 84 });
    ST.BARS.forEach((b, i) => {
      const kq = pop(t, s0('c4s1') + 0.3 + i * 0.09, 0.4) * (1 - prog(t, RISE[b.key] - 0.35, RISE[b.key] - 0.1));
      if (kq <= 0) return;
      const q = P(BAR_X[i], 1.0, 0);
      qBadge(q.x, q.y, 40, kq, acc, '?');
    });
    // legend
    const kl = pop(t, s0('c4s1') + 0.3, 0.4) * (1 - prog(t, tRata - 0.35, tRata - 0.1));
    if (kl > 0) {
      bigPill('SNAPDRAGON', 300, 318, BRAND.S, kl, { fs: 24, h: 48 });
      bigPill('DIMENSITY', 780, 318, BRAND.D, kl, { fs: 24, h: 48 });
    }
    // headline per beat
    const k1 = win(t, tRata, tMenang - 0.2);
    if (k1 > 0) bigPill('RATA-RATA DARI BANYAK PENGUJIAN', 540, 340, acc, k1, { fs: 34, h: 68 });
    const k2 = win(t, tMenang, tM7 - 0.15);
    if (k2 > 0) bigPill('8350 MENANG TELAK', 540, 340, acc, k2, { fs: 40, h: 76 });
    const k3 = win(t, tM7, tKelas - 0.3);
    if (k3 > 0) bigPill('7s GEN 3 > 7300', 540, 340, BRAND.S, k3, { fs: 40, h: 76 });
    // supporting tags at the bottom
    const ka = pop(t, wt('c4s1', 'AnTuTu'), 0.4) * (1 - prog(t, tRata - 0.35, tRata - 0.1));
    if (ka > 0) tag('ANTUTU VERSI 10', 'SKOR KISARAN · BUKAN ANGKA PASTI', 540, 1338, acc, ka, { fs: 34, subFs: 24, maxW: 760 });
    const kb = pop(t, tBeda, 0.4) * (1 - prog(t, tMenang - 0.4, tMenang - 0.15));
    if (kb > 0) tag('BISA SEDIKIT BERBEDA', 'DI TIAP HP & VARIAN', 540, 1338, C.yellow, kb, { fs: 34, subFs: 24, maxW: 760 });
    const kc = pop(t, tKelasHarga, 0.4) * (1 - prog(t, tM7 - 0.35, tM7 - 0.1));
    if (kc > 0) tag('DI KELAS HARGA ± Rp 4 JUTA', null, 540, 1338, acc, kc, { fs: 34, maxW: 760 });
    const kd = pop(t, t7300 + 0.45, 0.4) * (1 - prog(t, tKelas - 0.4, tKelas - 0.15));
    if (kd > 0) tag('DUA CHIP KELAS 7', 'BEDA 150 RIBU', 540, 1338, BRAND.S, kd, { fs: 34, subFs: 24, maxW: 760 });
    // 8350 vs the runner-up: the gap
    const kg = pop(t, tTelak, 0.42) * (1 - prog(t, tM7 - 0.3, tM7 - 0.05));
    if (kg > 0) {
      const a = topOf(0, H['8350']);
      const b = topOf(1, H['7s Gen 3']);
      const x = a.x + BAR_W * 80 + 26;
      const y1 = lerp(a.y, b.y, clamp(kg));
      ctx.save();
      ctx.globalAlpha *= clamp(kg * 2);
      ctx.strokeStyle = acc;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, a.y);
      ctx.lineTo(x, y1);
      ctx.moveTo(x - 16, a.y);
      ctx.lineTo(x + 16, a.y);
      ctx.moveTo(x - 16, y1);
      ctx.lineTo(x + 16, y1);
      ctx.stroke();
      ctx.restore();
      bigPill('600 RB LEBIH TINGGI', x + 190, (a.y + b.y) / 2, acc, kg, { fs: 28, h: 60 });
    }
    // 7s Gen 3 vs 7300: level line and the 150 rb gap
    const kq = pop(t, tM7, 0.5) * (1 - prog(t, tKelas - 0.35, tKelas - 0.1));
    if (kq > 0) {
      const a = topOf(1, H['7s Gen 3']);
      const b = topOf(3, H['7300']);
      const x0 = a.x + BAR_W * 80;
      const x1 = lerp(x0, b.x + BAR_W * 80, E.outCubic(clamp(kq)));
      ctx.save();
      ctx.globalAlpha *= clamp(kq * 2);
      ctx.strokeStyle = C.yellow;
      ctx.lineWidth = 5;
      ctx.setLineDash([16, 12]);
      ctx.beginPath();
      ctx.moveTo(x0, a.y);
      ctx.lineTo(x1, a.y);
      ctx.stroke();
      ctx.setLineDash([]);
      const kk = pop(t, t7300 + 0.5, 0.4);
      if (kk > 0) {
        const y1 = lerp(a.y, b.y, clamp(kk));
        ctx.beginPath();
        ctx.moveTo(b.x, a.y);
        ctx.lineTo(b.x, y1);
        ctx.moveTo(b.x - 16, a.y);
        ctx.lineTo(b.x + 16, a.y);
        ctx.moveTo(b.x - 16, y1);
        ctx.lineTo(b.x + 16, y1);
        ctx.stroke();
      }
      ctx.restore();
      if (kk > 0) bigPill('SELISIH 150 RB', b.x + 20, a.y - 52, C.yellow, kk, { fs: 28, h: 58 });
    }
    // the takeaway
    if (t > tKelas) stamp('KELAS > MEREK', 610, 560, t, tKelas + 0.05, acc, { fs: 84, padX: 40 });
  };

  return [block('c4s1', 'c4s8', [s0('c4s1') - 0.3, s1('c4s8') + 0.5], { hold: true }, chart3d, chartOver)];
}
