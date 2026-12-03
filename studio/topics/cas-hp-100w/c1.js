// Chapter 1 — hook: a 100 W laptop charger on a phone. Safe, or will it explode?
import { heroScene } from './hero.js';

export function chapter1(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, sans, stamp, callout, ring, pop, prog, E, clamp, lerp, rgba, P, faceOn, screenUI, bigPill, draw3d, orbit, impact, SANS } = K;
  const acc = CH.c1.accent;
  const hero = heroScene(K);
  const tCh = w0('c1s1', 0);
  const tLap = w0('c1s1', 1);
  const tW = w0('c1s1', 2);
  const tCas = w0('c1s1', 4);
  const tHP = w0('c1s1', 5);
  const tAman = w0('c1s1', 6);
  const tAtau = w0('c1s1', 7);
  const tMel = w0('c1s1', 8);
  const tBoom = w0('c1s1', 9);
  const tTenang = s0('c1s2');
  const tAman2 = w0('c1s2', 2);
  const tKabel = w0('c1s3', 5);
  const tDalamHP = w0('c1s3', 9);
  const tYuk = s0('c1s4');
  const tBongkar = w0('c1s4', 2);
  ev('pop', tCh);
  ev('pop', tLap, { gain: 0.7 });
  ev('pop', tW, { gain: 0.8 });
  ev('click', tCas + 0.12);
  ev('ding', tCas + 0.3, { gain: 0.5 });
  ev('pop', tAman);
  ev('pop', tAtau, { gain: 0.6 });
  ev('error', tMel, { gain: 0.7 });
  ev('thud', tBoom, { gain: 0.9 });
  ev('whoosh', tTenang - 0.1, { gain: 0.6 });
  ev('thud', tAman2);
  ev('ding', tAman2 + 0.12, { gain: 0.6 });
  ev('pop', tKabel, { gain: 0.7 });
  ev('pop', tDalamHP, { gain: 0.7 });
  ev('whoosh', tBongkar - 0.1);
  ev('pop', tBongkar + 0.1, { gain: 0.7 });

  const TARGET = [0.45, 0.2, -0.35];

  function state(t) {
    const kc = pop(t, tCh, 0.5);
    hero.charger.visible = kc > 0;
    hero.charger.scale.setScalar(Math.max(0.001, kc));
    const kph = pop(t, tLap + 0.05, 0.45);
    hero.phone.visible = kph > 0;
    hero.phone.scale.setScalar(Math.max(0.001, kph));
    const kcab = E.outCubic(prog(t, tLap, tLap + 0.45));
    const kp = E.inOutCubic(prog(t, tCas - 0.45, tCas + 0.12));
    hero.cable.visible = hero.plugC.visible = hero.plugP.visible = kcab > 0.02;
    const kl = E.inOutCubic(prog(t, tBongkar - 0.15, tBongkar + 0.9));
    hero.update(lerp(1.05, 0.1, kp) + 1.3 * kl, 0.1, 0.065 * kcab);
    hero.lift(kl, 0.8 * kl);
    hero.charger.userData.ledMat.emissiveIntensity = t > tCas + 0.1 ? 1.6 : 0;
  }

  function scene3d(t) {
    stage(t, 0.3, s1('c1s4') + 0.45, (t) => {
      state(t);
      const push = E.inOutCubic(prog(t, s0('c1s3') - 0.3, s1('c1s3') + 0.2));
      const [ix, iy] = impact(t, tBoom, 0.16);
      const yaw = lerp(-0.24, 0.14, prog(t, 0, 14.4));
      draw3d(hero.root, orbit(TARGET, yaw, 0.76, lerp(27, 24, push)), [TARGET[0] + ix, TARGET[1] + iy, TARGET[2]], { r: 5.0, center: [0.45, 0.1], accent: acc });
      // printed rating on the charger
      K.print100(hero.charger, pop(t, tW, 0.4));
      // phone screen
      const kon = prog(t, tCas + 0.18, tCas + 0.5);
      if (kon > 0) faceOn(hero.phone.userData.screen, 0, 0, 0.022, 0.7, 0, 0.022, 0, -1.5, 0.022, () => screenUI(kon, 0.12 + 0.05 * prog(t, tCas, 14)));
    }, { hold: true });
  }

  function overlay(t) {
    // labels for the two devices
    const k1 = pop(t, tCh + 0.25, 0.4) * (1 - prog(t, tAman - 0.45, tAman - 0.15));
    if (k1 > 0) {
      const p = P(-0.3, 0.95, -2.2);
      callout('CHARGER LAPTOP', 56, 400, p.x - 150, p.y - 40, acc, clamp(k1), { h: 62, fs: 29, from: 'right' });
    }
    const k2 = pop(t, tHP, 0.4) * (1 - prog(t, tTenang - 0.5, tTenang - 0.2));
    if (k2 > 0) {
      const p = P(0.2, 0.2, 1.2);
      callout('HP', 100, 1150, p.x - 170, p.y + 70, C.cyan, clamp(k2), { h: 62, fs: 29, from: 'right' });
    }
    // the question
    const out = 1 - prog(t, tTenang - 0.25, tTenang + 0.1);
    if (out > 0) {
      const ka = pop(t, tAman, 0.36);
      const km = pop(t, tMel, 0.36);
      const ko = prog(t, tAtau, tAtau + 0.2);
      ctx.save();
      ctx.globalAlpha *= out;
      bigPill('AMAN?', 215, 400, C.green, ka, { fs: 46 });
      if (ko > 0) sans('ATAU', 540, 400, 34, 'rgba(255,255,255,0.7)', { align: 'center', baseline: 'middle', alpha: ko });
      bigPill('MELEDAK?', 800, 400, C.red, km, { fs: 46 });
      ctx.restore();
      const pb = P(0.9, 0.2, 0.9);
      G.burst(ctx, pb.x, pb.y, t - tBoom, C.orange, { n: 22, r: 250, life: 0.7 });
      ring(pb.x, pb.y, t, tBoom, C.orange, { r0: 30, r1: 260, lw: 10 });
    }
    // the answer
    if (t > tAman2 - 0.05 && t < s0('c1s3') + 0.3) {
      stamp('AMAN', 540, 430, t, tAman2, C.green, { icon: 'check', fs: 150 });
    }
    // what happens inside
    const kk = prog(t, tKabel, tKabel + 0.4) * (1 - prog(t, tYuk - 0.3, tYuk));
    if (kk > 0) {
      const p = P(...hero.cableMid);
      callout('DALAM KABEL', 700, 1250, p.x, p.y, acc, kk, { h: 62, fs: 29, from: 'top' });
      ring(p.x, p.y, t, tKabel, acc, { r0: 16, r1: 120, lw: 6 });
    }
    const kh = prog(t, tDalamHP, tDalamHP + 0.4) * (1 - prog(t, tYuk - 0.3, tYuk));
    if (kh > 0) {
      const p = P(0.2, 0.2, 1.6);
      callout('DALAM HP', 90, 1180, p.x - 150, p.y, C.cyan, kh, { h: 62, fs: 29, from: 'right' });
      ring(p.x, p.y, t, tDalamHP, C.cyan, { r0: 30, r1: 190, lw: 6 });
    }
    // the promise
    const kb = pop(t, tBongkar, 0.4);
    if (kb > 0) bigPill('KITA BONGKAR', 540, 400, acc, kb, { fs: 54, h: 96 });
  }

  return [
    { a: 'c1s1', b: 'c1s4', endT: s1('c1s4') + 0.45, draw: scene3d },
    { a: 'c1s1', b: 'c1s4', endT: s1('c1s4') + 0.45, draw: overlay },
  ];
}
