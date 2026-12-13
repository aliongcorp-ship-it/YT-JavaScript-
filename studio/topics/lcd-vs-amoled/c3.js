// Chapter 3 — AMOLED. The magnified pixel wall shows a picture in which every pixel lights itself:
// no backlight. Black is black because the pixels switch off. The picture comes back with more
// contrast; seen from above the panel is one thin sheet next to the layered LCD; and a picture that
// stays too long leaves a ghost on a grey test screen: burn-in.
import { drawSceneLow } from './set.js';
import { seeded } from './geo.js';

export function c3(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, rig, P, at, draw3d, plate, tag, leader, ban, badge, mono, card, stamp, sprite, rr, MOVE } = K;
  const ch = CH.c3;
  const Wl = ST.wall;
  const U = Wl.userData;
  const S = ST.stackB;
  const UB = S.userData;
  const acc = ch.accent;
  const L = ST.LCD;
  const B1 = s0('c3s1') - 0.3;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const B4 = s0('c3s4') - 0.4;
  const B5 = s0('c3s5') - 0.35;
  const B6 = s0('c3s6') - 0.35;
  const END = ch.end + 0.5;
  const tCara = wt('c3s1', 'cara');
  const tBeda = wt('c3s1', 'berbeda');
  const tPiksel = wt('c3s2', 'pikselnya');
  const tCahaya = wt('c3s2', 'cahaya');
  const tTanpa = wt('c3s2', 'tanpa');
  const tHitam = wt('c3s3', 'hitam');
  const tMati = wt('c3s3', 'mati');
  const tPekat = wt('c3s3', 'pekat');
  const tKontras = wt('c3s4', 'Kontrasnya');
  const tWarna = wt('c3s4', 'warnanya');
  const tLapisan = wt('c3s5', 'lapisan');
  const tTipis = wt('c3s5', 'tipis');
  const tDiam = wt('c3s6', 'diam');
  const tTinggal = wt('c3s6', 'meninggalkan');
  const tBayangan = wt('c3s6', 'bayangan');
  const tBurn = wt('c3s6', 'burn-in');

  // the first pixels: each one switches on by itself
  const SEEDS = [
    [5, 9],
    [2, 14],
    [9, 12],
    [6, 6],
  ];
  const tSeed = [B1 + 0.25, B1 + 0.75, tCara, tBeda];
  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  tSeed.forEach((t0) => K.ev('pop', t0 - 0.05, { gain: 0.5 }));
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('ding', tCahaya - 0.05, { gain: 0.5 });
  K.ev('error', tTanpa + 0.1, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 5; i++) K.ev('tick', tHitam + i * 0.28, { gain: 0.5 });
  K.ev('thud', tMati - 0.05, { gain: 0.5 });
  K.ev('chime', tPekat - 0.05, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('ding', tKontras + 0.6, { gain: 0.5 });
  K.ev('pop', tWarna + 0.6, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('error', tLapisan + 0.5, { gain: 0.45 });
  K.ev('pop', tTipis - 0.1, { gain: 0.5 });
  K.ev('whoosh', B6 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 6; i++) K.ev('tick', tDiam + i * 0.2, { gain: 0.45 });
  K.ev('error', tTinggal + 0.1, { gain: 0.45 });
  K.ev('thud', tBurn - 0.05, { gain: 0.55 });

  // ---------------------------------------------------------------- the wall
  const { cols, rows } = U;
  const ts = U.W / cols;
  /** Zone-local point of pixel (i, j) (fractional = between pixels). */
  const pix = (i, j, dz = 0.03) => [Wl.position.x - U.W / 2 + (i + 0.5) * ts, U.yc + U.H / 2 - (j + 0.5) * ts, dz];
  const wp = (i, j) => {
    const p = pix(i, j);
    return ST.pt(p[0], p[1], p[2]);
  };
  const rnd = seeded(5);
  const ORD = new Float32Array(cols * rows);
  for (let i = 0; i < ORD.length; i++) ORD[i] = rnd();
  const moonCol = (t) => Math.round(lerp(3, 9, prog(t, tDiam - 0.2, tTinggal - 0.15)));

  function picture(t) {
    if (t >= B6 - 0.1) {
      // the picture stays; only the moon moves: the hours pass. Then the grey test screen.
      const m = moonCol(t);
      const gk = E.outCubic(prog(t, tTinggal, tTinggal + 0.45));
      const vivid = t < tDiam - 0.2;
      return [`b${m}|${gk.toFixed(2)}|${vivid ? 1 : 0}`, (g, c, r) => drawSceneLow(g, c, r, gk > 0 ? { moon: m, ghost: gk } : { moon: m, vivid })];
    }
    const lit = SEEDS.filter((_, i) => t >= tSeed[i]).length;
    const on = E.inOutCubic(prog(t, tPiksel - 0.15, tPiksel + 0.95));
    const off = E.inOutCubic(prog(t, tHitam - 0.1, tMati + 0.1));
    if (off >= 1) return ['off', null];
    const vivid = t >= B4;
    return [`${lit}|${on.toFixed(3)}|${off.toFixed(3)}|${vivid ? 1 : 0}`, (g, c, r) => {
      drawSceneLow(g, c, r, { vivid, moon: vivid ? 3 : 8 });
      if (on < 1) {
        for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) if (ORD[j * c + i] >= on) g.clearRect(i, j, 1, 1);
        for (let k = 0; k < lit; k++) {
          g.fillStyle = '#fff2c0';
          g.fillRect(SEEDS[k][0], SEEDS[k][1], 1, 1);
        }
      }
      if (off > 0) for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) if ((j / r) * 0.55 + ORD[j * c + i] * 0.45 < off) g.clearRect(i, j, 1, 1);
    }];
  }

  function glints(t) {
    const out = [];
    if (t < tPiksel + 0.3)
      SEEDS.forEach(([i, j], n) => {
        const d = t - tSeed[n];
        if (d < 0) return;
        const k = (0.3 + 0.7 * Math.exp(-d / 0.3)) * (1 - prog(t, tPiksel - 0.1, tPiksel + 0.3));
        out.push(sprite(pix(i, j, 0.05), 0.11, [1, 0.86, 0.55], 0.75 * k, true));
      });
    if (t >= B4 + 0.4 && t < B5 + 0.2) {
      const k = prog(t, B4 + 0.4, B4 + 0.9) * (1 - prog(t, B5 - 0.2, B5 + 0.2));
      [
        [3.5, 4.5, 0.2],
        [1, 13, 0.09],
        [5, 13, 0.09],
        [9, 11, 0.09],
        [3, 10, 0.09],
      ].forEach(([i, j, r], n) => {
        out.push(sprite(pix(i, j, 0.05), r, [1, 0.9, 0.7], (0.3 + 0.22 * Math.sin(t * 3.1 + n * 1.7)) * k, true));
      });
    }
    return out;
  }

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [-0.75, 2.15, 0], yaw: -20, pitch: 7, dist: 16.6, fov: 30, blur: 0 }],
    [B3, { look: [-0.75, 2.15, 0], yaw: -13, pitch: 6, dist: 16.3, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4, { look: [-0.75, 2.15, 0], yaw: -6, pitch: 5, dist: 16.1, fov: 30, blur: 0, ease: MOVE.drift }],
    [B5, { look: [-0.75, 2.15, 0], yaw: 0, pitch: 5, dist: 16.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // from above: the layers of the LCD next to the thin AMOLED
    [B5 + 1.5, { look: [0.55, 2.6, 0.7], yaw: -14, pitch: 58, dist: 17.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B6, { look: [0.55, 2.6, 0.7], yaw: -10, pitch: 58, dist: 16.9, fov: 30, blur: 0, ease: MOVE.drift }],
    [B6 + 1.5, { look: [-0.75, 2.15, 0], yaw: -10, pitch: 5, dist: 16.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [-0.75, 2.15, 0], yaw: -4, pitch: 5, dist: 15.9, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('amoled');
    const [key, fn] = picture(t);
    U.set(key, fn);
    // the LCD beside it opens for the layer comparison
    const kOpen = E.inOutCubic(prog(t, B5 + 0.35, B5 + 1.45)) * (1 - E.inOutCubic(prog(t, tTipis - 0.8, tTipis - 0.1)));
    UB.set(kOpen);
    UB.setLight(t >= B5 && t < B6 - 0.1 ? 1 : 0);
    if (t >= B5 && t < B6 - 0.1) ST.stackUi(S, { mode: 'photo', lift: 0.55 });
    ST.dim = 0.3 * E.inOutCubic(prog(t, tMati - 0.2, tMati + 0.6)) * (1 - E.inOutCubic(prog(t, B4 - 0.2, B4 + 0.5)));
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites: glints(t) }));
  }

  /** The two blacks side by side: the LCD's dark grey and the AMOLED's black. */
  const swatch = (k) => {
    if (k <= 0) return;
    const x0 = 36;
    const y0 = 1010;
    const s = 88;
    const y = y0 + 58;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    card(x0, y0, 232, 214, 1, { fill: C.panel });
    mono('HITAM', x0 + 22, y0 + 38, 20, C.dim, { ls: 2 });
    ctx.fillStyle = '#202227';
    rr(ctx, x0 + 22, y, s, s, 12);
    ctx.fill();
    ctx.fillStyle = '#000';
    rr(ctx, x0 + 122, y, s, s, 12);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(236,234,227,0.35)';
    rr(ctx, x0 + 122, y, s, s, 12);
    ctx.stroke();
    mono('LCD', x0 + 22 + s / 2, y + s + 30, 20, L, { align: 'center', ls: 2 });
    mono('AMOLED', x0 + 122 + s / 2, y + s + 30, 20, acc, { align: 'center', ls: 2 });
    ctx.restore();
  };

  function over(t) {
    plate('CARA KERJA BERBEDA', W / 2, 392, rise(t, tCara - 0.2) * span(t, tCara - 0.2, B2 + 0.1), { align: 'center', size: 44, fill: acc });
    if (t < B2 + 0.3) {
      const o = span(t, tSeed[0] + 0.1, B2 + 0.1);
      const a = wp(...SEEDS[0]);
      leader('1 PIKSEL', a.x, a.y, a.x + 250, a.y - 40, acc, rise(t, tSeed[0] + 0.1, 0.45) * o, { sub: '1 CAHAYA', size: 28 });
    }
    if (t >= B2 && t < B3 + 0.3) {
      const o = span(t, tCahaya - 0.3, B3 + 0.1);
      const a = wp(8.5, 4.5);
      leader('PIKSEL', a.x, a.y, a.x + 260, a.y - 60, acc, rise(t, tCahaya - 0.2, 0.45) * o, { sub: 'MENYALA SENDIRI', size: 28 });
      const k = rise(t, tTanpa - 0.1, 0.4) * o;
      badge('lamp', 930, 720, 46, k, C.red);
      ban(930, 720, 54, k);
      tag('TANPA LAMPU LATAR', 930, 812, k, { align: 'center', size: 22 });
    }
    if (t >= B3 && t < B4 + 0.3) {
      plate('PIKSEL BENAR-BENAR MATI', W / 2, 392, rise(t, tMati - 0.45) * span(t, tMati - 0.45, tPekat - 0.5), { align: 'center', size: 44, fill: acc });
      plate('HITAM PEKAT', W / 2, 392, rise(t, tPekat - 0.35) * span(t, tPekat - 0.35, B4 + 0.1), { align: 'center', size: 44, fill: acc });
      const o = span(t, tPekat - 0.3, B4 + 0.1);
      const a = wp(9, 12);
      leader('HITAM AMOLED', a.x, a.y, a.x + 210, a.y - 30, acc, rise(t, tPekat - 0.3, 0.45) * o, { sub: 'PEKAT', size: 28 });
      swatch(rise(t, tPekat - 0.1, 0.45) * o);
    }
    plate('KONTRAS TINGGI', W / 2, 392, rise(t, tKontras - 0.1) * span(t, tKontras - 0.1, tWarna - 0.3), { align: 'center', size: 44, fill: acc });
    plate('WARNA LEBIH HIDUP', W / 2, 392, rise(t, tWarna - 0.15) * span(t, tWarna - 0.15, B5 + 0.1), { align: 'center', size: 44, fill: acc });
    if (t >= B5 && t < B6 + 0.3) {
      plate('TANPA LAPISAN LAMPU', W / 2, 392, rise(t, tLapisan - 0.3) * span(t, tLapisan - 0.3, tTipis - 1.0), { align: 'center', size: 44, fill: acc });
      plate('AMOLED LEBIH TIPIS', W / 2, 392, rise(t, tTipis - 0.8) * span(t, tTipis - 0.8, B6 + 0.1), { align: 'center', size: 44, fill: acc });
      // the lamp layer of the LCD, which the AMOLED does not have
      const o1 = span(t, tLapisan + 0.1, tTipis - 0.85);
      const a = ST.pt(S.position.x - 0.5, UB.yc + UB.H / 2 + 0.07, S.position.z + UB.z('back'));
      leader('LAPISAN LAMPU', a.x, a.y, a.x - 150, a.y - 90, L, rise(t, tLapisan + 0.1, 0.45) * o1, { size: 28 });
      ban(a.x, a.y, 30, rise(t, tLapisan + 0.5, 0.4) * o1);
      // thickness
      const o2 = span(t, tTipis - 0.5, B6 + 0.1);
      const b = ST.pt(S.position.x - 0.8, UB.yc + UB.H / 2 + 0.07, S.position.z + 0.17);
      leader('LCD', b.x, b.y, b.x - 190, b.y - 60, L, rise(t, tTipis - 0.5, 0.45) * o2, { sub: 'LEBIH TEBAL', size: 28 });
      const c = ST.pt(Wl.position.x + 0.5, U.yc + U.H / 2 + 0.03, -0.06);
      leader('AMOLED', c.x, c.y, c.x - 200, c.y - 110, acc, rise(t, tTipis - 0.3, 0.45) * o2, { sub: 'LEBIH TIPIS', size: 28 });
    }
    if (t >= B6) {
      plate('GAMBAR DIAM TERLALU LAMA', W / 2, 392, rise(t, tDiam - 0.3) * span(t, tDiam - 0.3, tTinggal - 0.05), { align: 'center', size: 40, fill: acc });
      plate('BAYANGAN PERMANEN', W / 2, 392, rise(t, tTinggal + 0.1) * span(t, tTinggal + 0.1, tBurn - 0.3), { align: 'center', size: 44, fill: acc });
      stamp('BURN-IN', W / 2, 392, 64, C.red, rise(t, tBurn - 0.1, 0.35) * span(t, tBurn - 0.1, END));
      const a = wp(moonCol(t) + 0.5, 4.5);
      leader('BAYANGAN', a.x, a.y, a.x + 240, a.y + 150, C.red, rise(t, tBayangan - 0.15, 0.45) * span(t, tBayangan - 0.15, END), { sub: 'PERMANEN', size: 28 });
    }
  }

  return { draw, over };
}
