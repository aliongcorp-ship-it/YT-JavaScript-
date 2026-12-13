// Chapter 6 — the recap: three things to remember under a stepper (chipset, RAM, battery), then the
// closing: with a 3–4 juta budget you can get a phone that runs smoothly.
import { specUI, hexRgb3, frameGlow } from './c1.js';

export function c6(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, rig, draw3d, disp, serif, rr, plate, tag, stamp, MOVE } = K;
  const { phones, LINE, pods, podChip, podBat } = ST;
  const ch = CH.c6;
  const acc = ch.accent;
  const A = ch.start;
  const END = ch.end + 0.5;
  const A1 = s0('c6s2') - 0.3;
  const A2 = s0('c6s3') - 0.3;
  const A3 = s0('c6s4') - 0.3;
  const G = s0('c6s5') - 0.4;
  const tTiga = wt('c6s1', 'tiga');
  const tChip = wt('c6s2', 'chipset.');
  const tPerforma = wt('c6s2', 'performa.');
  const tRam = wt('c6s3', 'RAM.');
  const t8 = wt('c6s3', '8 GB');
  const tBat = wt('c6s4', 'baterai.');
  const tKapasitas = wt('c6s4', 'kapasitas');
  const tEfisien = wt('c6s4', 'efisiensi');
  const tBudget = wt('c6s5', 'budget');
  const tKamu = wt('c6s5', 'kamu');
  const tLancar = wt('c6s5', 'lancar.');
  const tThanks = s1('c6s5') + 0.9;
  const glow = frameGlow(phones);
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const io = (t, a, d) => E.inOutCubic(prog(t, a, a + d));

  K.ev('whoosh', A + 0.1, { gain: 0.5 });
  K.ev('pop', tTiga - 0.1, { gain: 0.5 });
  K.ev('pop', tTiga + 0.02, { gain: 0.4 });
  K.ev('pop', tTiga + 0.14, { gain: 0.4 });
  K.ev('whoosh', A1 - 0.1, { gain: 0.4 });
  K.ev('ding', tChip - 0.05, { gain: 0.55 });
  K.ev('whoosh', A2 - 0.1, { gain: 0.4 });
  K.ev('ding', tRam - 0.05, { gain: 0.55 });
  K.ev('tick', t8 - 0.05, { gain: 0.5 });
  K.ev('whoosh', A3 - 0.1, { gain: 0.4 });
  K.ev('ding', tBat - 0.05, { gain: 0.55 });
  K.ev('tick', tKapasitas - 0.05, { gain: 0.5 });
  K.ev('tick', tEfisien - 0.05, { gain: 0.5 });
  K.ev('whoosh', G, { gain: 0.5 });
  K.ev('pop', tBudget - 0.05, { gain: 0.5 });
  K.ev('thud', tLancar - 0.05, { gain: 0.7 });
  K.ev('chime', tThanks, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  // wide: the three plinths; then one pod at a time, centred (the others shrink away)
  const POD = ST.podX.map((x, i) => [x, [0.9, 0.85, 1.13][i], ST.podZ[i]]);
  const camP = rig([
    [A, { look: [0, 1.0, -0.5], yaw: -5, pitch: 11, dist: 19.8, fov: 30, blur: 0 }],
    [A1, { look: [0, 1.0, -0.5], yaw: -3, pitch: 11, dist: 19.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [A1 + 0.7, { look: POD[0], yaw: -5, pitch: 13, dist: 12.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [A2 - 0.1, { look: POD[0], yaw: -2, pitch: 13, dist: 12.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [A2 + 0.7, { look: POD[1], yaw: 3, pitch: 14, dist: 11.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [A3 - 0.1, { look: POD[1], yaw: 0, pitch: 14, dist: 10.6, fov: 30, blur: 0, ease: MOVE.drift }],
    [A3 + 0.7, { look: POD[2], yaw: 5, pitch: 13, dist: 13.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [G, { look: POD[2], yaw: 2, pitch: 13, dist: 13.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);
  const camL = rig([
    [G, { look: [0, 1.45, -1.2], yaw: -1.4, pitch: 7, dist: 25.2, fov: 30, blur: 0 }],
    [END, { look: [0, 1.45, -1.2], yaw: 1.6, pitch: 7, dist: 24.6, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  // ---------------------------------------------------------------- the stepper
  const CHIPS = ['CHIPSET', 'RAM', 'BATERAI'];
  /** state: 0 = still to come, 1 = the item being told, 2 = told. */
  const chip = (i, k, state) => {
    if (k <= 0) return;
    const x = 40 + i * 340;
    const y = 336;
    const w = 320;
    const h = 104;
    const e = E.outExpo(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.translate(0, (1 - e) * 22);
    rr(ctx, x + 3, y + 8, w, h, 18);
    ctx.fillStyle = C.soft;
    ctx.fill();
    rr(ctx, x, y, w, h, 18);
    ctx.fillStyle = state === 1 ? acc : C.panel;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = state === 1 ? acc : 'rgba(236,231,221,0.28)';
    ctx.stroke();
    serif(String(i + 1), x + 56, y + 72, 60, state === 1 ? C.ink : state === 2 ? acc : C.dim, { align: 'center', weight: 600 });
    disp(CHIPS[i], x + 106, y + 68, 40, state === 1 ? C.ink : state === 2 ? C.paper : C.dim, { weight: 800 });
    ctx.restore();
  };

  function draw(t) {
    ST.begin();
    if (t < G) {
      ST.zone('pod');
      const ph = ST.pl[0].userData.h;
      const act = [span(t, A1, A2, 0.5, 0.4), span(t, A2, A3, 0.5, 0.4), span(t, A3, G, 0.5, 0.4)];
      const out = [A2, A3, G];
      const intro = 1 - io(t, A1 - 0.3, 0.6);
      pods.forEach((p, i) => {
        const sel = (i === 0 ? 1 : io(t, A1 + (i - 1) * 0 + [0, A2 - A1, A3 - A1][i] - 0.3, 0.6)) * (1 - io(t, out[i] - 0.3, 0.6));
        const on = Math.max(intro, sel);
        const pl = ST.pl[i];
        p.visible = pl.visible = on > 0.002;
        p.scale.setScalar(Math.max(0.002, on));
        pl.scale.setScalar(Math.max(0.002, on));
        p.position.y = ph + 0.12 * sel + 0.04 * sel * Math.sin((t - A1) * 3.2);
      });
      podChip.children[0].userData.glow(act[0] * (0.8 + 0.2 * Math.sin(t * 4)), [0.3, 0.9, 1.2]);
      const f = E.inOutCubic(prog(t, tKapasitas - 0.2, tKapasitas + 0.9));
      podBat.userData.setLevel(lerp(0.35, 0.92, f), mix([1.0, 0.66, 0.16], [0.2, 1.0, 0.5], f));
      draw3d(ST.root, ST.cam(camP(t)), { ...ST.fx(t), alpha: 1 - prog(t, G - 0.3, G) });
    } else {
      ST.zone('lineup');
      LINE.forEach((it, i) => {
        ST.ui(i, specUI(it));
        const sw = span(t, tLancar - 0.2 + i * 0.16, tLancar + 1.0 + i * 0.16, 0.3, 0.6);
        glow(i, 0.6 * sw, hexRgb3(it.accent));
      });
      const a = prog(t, G, G + 0.3);
      if (a > 0.001) draw3d(ST.root, ST.cam(camL(t)), { ...ST.fx(t), alpha: a });
    }
  }

  function over(t) {
    if (t < G) {
      const out = span(t, A + 0.2, G);
      const starts = [A1, A2, A3];
      const ends = [A2, A3, G];
      CHIPS.forEach((_, i) => chip(i, rise(t, tTiga - 0.15 + i * 0.12) * out, t < starts[i] ? 0 : t < ends[i] ? 1 : 2));
      if (t < A1) {
        plate('INGAT 3 HAL INI', W / 2, 1330, rise(t, tTiga - 0.1) * span(t, A + 0.2, A1), { align: 'center', size: 50, fill: acc });
      } else if (t < A2) {
        const o = span(t, A1, A2);
        plate('CHIPSET', W / 2, 1330, rise(t, tChip - 0.1) * o, { align: 'center', size: 50, fill: acc });
        tag('PENENTU PERFORMA', W / 2, 1248, rise(t, tPerforma - 0.15, 0.4) * o, { align: 'center', size: 30, color: acc });
      } else if (t < A3) {
        const o = span(t, A2, A3);
        plate('RAM', W / 2, 1330, rise(t, tRam - 0.1) * o, { align: 'center', size: 50, fill: acc });
        tag('8 GB CUKUP UNTUK HARIAN', W / 2, 1248, rise(t, t8 - 0.15, 0.4) * o, { align: 'center', size: 30, color: C.green });
      } else {
        const o = span(t, A3, G);
        plate('BATERAI', W / 2, 1330, rise(t, tBat - 0.1) * o, { align: 'center', size: 50, fill: acc });
        tag('KAPASITAS', W / 2 - 20, 1248, rise(t, tKapasitas - 0.15, 0.4) * o, { align: 'right', size: 30, color: acc });
        tag('EFISIENSI CHIPSET', W / 2 + 20, 1248, rise(t, tEfisien - 0.15, 0.4) * o, { align: 'left', size: 30, color: C.green });
      }
    } else {
      const o = span(t, G + 0.2, END);
      plate('BUDGET 3–4 JUTA', W / 2, 392, rise(t, tBudget - 0.1) * o, { align: 'center', size: 46, fill: acc });
      stamp('HP LANCAR', W / 2, 545, 84, C.green, rise(t, tLancar - 0.1, 0.35) * o);
      plate('TERIMA KASIH SUDAH MENONTON', W / 2, 1330, rise(t, tThanks, 0.4) * o, { align: 'center', size: 36, fill: C.panel, color: C.paper });
    }
  }
  return { draw, over };
}
