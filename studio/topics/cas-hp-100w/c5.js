// Chapter 5 — faster or not? It depends on the phone: 100 W vs 5 W, 1,5 h vs 3 h, and the phone's own limit.
import { heroScene } from './hero.js';
import { chargerModel, phoneModel, trayModel } from './models.js';

export function chapter5(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, stamp, callout, ring, verdict, pop, prog, E, clamp, lerp, rr, rgba, card, P, faceOn, screenUI, bigPill, print100, draw3d, orbit, tube, mesh, slab, M, TAU, THREE, SANS } = K;
  const acc = CH.c5.accent;
  const hero = heroScene(K);

  const tA = s0('c5s1');
  const tLebih = w0('c5s1', 3);
  const tTergantung = s0('c5s2');
  const tB = s0('c5s3');
  const tFast = w0('c5s3', 4);
  const t100 = w0('c5s3', 8);
  const t5W = w0('c5s3', 16);
  const tC = s0('c5s4');
  const t15 = w0('c5s4', 7);
  const t3 = w0('c5s4', 9);
  const tD = s0('c5s5');
  const tBatas = w0('c5s5', 3);
  const tE = s0('c5s6');
  const t18 = w0('c5s6', 6);
  const t27 = w0('c5s6', 8);
  const tF = s0('c5s7');
  const tSisa = w0('c5s7', 0);
  const tG = s0('c5s8');
  const tTidak = w0('c5s8', 3);
  const tHP = w0('c5s8', 9);
  const endA = tB - 0.15;
  const endB = tD - 0.15;
  const endC = s1('c5s8') + 0.45;
  const tStart = tB + 0.6;

  ev('whoosh', tA - 0.25, { gain: 0.6 });
  ev('pop', tLebih);
  ev('pop', tTergantung);
  ev('ding', tTergantung + 0.1, { gain: 0.5 });
  ev('whoosh', tB - 0.25);
  ev('pop', tFast, { gain: 0.8 });
  ev('pop', t100);
  ev('pop', t5W);
  ev('ding', t15, { gain: 0.7 });
  ev('chime', t15 + 0.15, { gain: 0.5 });
  ev('pop', t3);
  ev('error', t3 + 0.1, { gain: 0.5 });
  ev('whoosh', tD - 0.25);
  ev('error', tBatas, { gain: 0.6 });
  ev('pop', t18);
  ev('pop', t27);
  ev('ding', t27 + 0.1, { gain: 0.5 });
  ev('click', tSisa + 0.2, { gain: 0.8 });
  ev('whoosh', tG - 0.2, { gain: 0.6 });
  ev('ding', tTidak + 0.1, { gain: 0.6 });
  ev('thud', tHP);
  ev('ding', tHP + 0.12, { gain: 0.6 });

  const fmtJam = (m) => `${(m / 60).toFixed(1).replace('.', ',')} JAM`;
  const screenOn = (ph, f, o) => faceOn(ph.userData.screen, 0, 0, 0.022, 0.7, 0, 0.022, 0, -1.5, 0.022, () => screenUI(1, f, o));

  // ---- A: the question
  function shotA(t) {
    stage(t, tA, endA, (t) => {
      hero.update(0.1, 0.1, 0.065);
      hero.lift(0, 0);
      hero.charger.userData.ledMat.emissiveIntensity = 1.6;
      const yaw = lerp(-0.25, 0.05, prog(t, tA - 0.3, endA));
      const tg = [0.45, 0.9, 0.1];
      draw3d(hero.root, orbit(tg, yaw, 0.72, 26), tg, { r: 5.0, center: [0.45, 0.1], accent: acc });
      print100(hero.charger, 1);
      screenOn(hero.phone, 0.12);
      const kq = pop(t, tLebih, 0.36) * (1 - prog(t, tTergantung - 0.25, tTergantung));
      bigPill('LEBIH CEPAT?', 540, 430, acc, kq, { fs: 58, h: 104 });
      const kt = pop(t, tTergantung, 0.36);
      bigPill('TERGANTUNG HP-NYA', 540, 430, C.cyan, kt, { fs: 50, h: 96 });
      const ph = P(0.2, 0.3, 1.0);
      ring(ph.x, ph.y, t, tTergantung + 0.1, C.cyan, { r0: 30, r1: 230, lw: 7 });
    });
  }

  // ---- B: the race, 100 W against an old 5 W charger
  const rootB = new THREE.Group();
  const chA = chargerModel();
  chA.scale.setScalar(0.6);
  chA.position.set(-2.45, 0, -1.5);
  chA.rotation.y = 0.35;
  const phA = phoneModel();
  phA.rotation.x = -Math.PI / 2;
  phA.position.set(-1.3, 0.09, 1.2);
  const chB = new THREE.Group();
  chB.add(mesh(slab(1.05, 1.05, 1.05, 0.22, 0.09), M('#e7e9ef', { roughness: 0.5 }), 0, 0.525, 0));
  chB.add(mesh(slab(0.5, 0.17, 0.08, 0.08, 0.02), M('#14161e', { roughness: 0.3 }), 0, 0.525, 0.525));
  chB.add(mesh(slab(0.34, 0.05, 0.1, 0.024, 0.01), M('#9aa3b5', { roughness: 0.35, metalness: 0.8 }), 0, 0.525, 0.535));
  chB.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.5, -0.5), new THREE.Vector3(0.1, 0.3, -1.1), new THREE.Vector3(0.6, 0.12, -1.9), new THREE.Vector3(1.5, 0.1, -2.6)]), 24, 0.07, 8), M('#2a2d38', { roughness: 0.6 })));
  chB.position.set(2.45, 0, -1.5);
  chB.rotation.y = -0.35;
  const phB = phoneModel();
  phB.rotation.x = -Math.PI / 2;
  phB.position.set(1.3, 0.09, 1.2);
  const cableMat = M('#e6e8ee', { roughness: 0.55 });
  const mkPlug = (x) => {
    const g = new THREE.Group();
    g.add(mesh(slab(0.38, 0.22, 0.52, 0.1, 0.04), cableMat, 0, 0, -0.34), mesh(slab(0.27, 0.09, 0.24, 0.045, 0.02), M('#c5ccd8', { roughness: 0.3, metalness: 0.9 }), 0, 0, 0.02));
    g.position.set(x, 0.09, 2.845);
    g.rotation.y = Math.PI;
    return g;
  };
  rootB.add(chA, phA, chB, phB, mkPlug(-1.3), mkPlug(1.3));
  const cabA = new THREE.Mesh(tube([[-2.16, 0.285, -0.7], [-2.0, 0.2, -0.2], [-2.55, 0.08, 0.6], [-2.78, 0.08, 1.9], [-2.3, 0.08, 3.5], [-1.3, 0.09, 3.45]], 0.065, { segs: 48, radial: 10 }), cableMat);
  const cabB = new THREE.Mesh(tube([[2.25, 0.45, -0.9], [2.05, 0.2, -0.3], [2.55, 0.08, 0.6], [2.78, 0.08, 1.9], [2.3, 0.08, 3.5], [1.3, 0.09, 3.45]], 0.065, { segs: 48, radial: 10 }), cableMat);
  rootB.add(cabA, cabB);

  const fA = (t) => 0.08 + 0.92 * prog(t, tStart, t15);
  const fB = (t) => 0.08 + 0.92 * prog(t, tStart, t3 + 0.8);

  function timerCard(t, x, y, w, h, title, color, f, mins, tPop, label) {
    card(x, y, w, h, { glow: color, glowA: 0.2 });
    sans(title, x + 34, y + 48, 27, 'rgba(255,255,255,0.62)', { baseline: 'middle' });
    const k = pop(t, tPop, 0.36);
    const txt = label;
    if (k > 0) {
      ctx.save();
      ctx.translate(x + 34, y + 118);
      ctx.scale(k, k);
      mono(txt, 0, 0, 66, color, { baseline: 'middle', shadow: rgba(color, 0.7), blur: 20 });
      ctx.restore();
    } else {
      mono(fmtJam(mins), x + 34, y + 118, 66, 'rgba(255,255,255,0.85)', { baseline: 'middle' });
    }
    const bx = x + 34;
    const by = y + h - 44;
    const bw = w - 68;
    rr(ctx, bx, by, bw, 18, 9);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();
    if (f > 0.01) {
      rr(ctx, bx, by, Math.max(18, bw * f), 18, 9);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  function shotB(t) {
    stage(t, tB, endB, (t) => {
      const kin = pop(t, tB - 0.05, 0.5);
      rootB.scale.setScalar(Math.max(0.001, kin));
      chA.userData.ledMat.emissiveIntensity = 1.6;
      const tg = [0, 0.3, 0.6];
      draw3d(rootB, orbit(tg, 0, 0.85, 27), tg, { r: 4.9, center: [0, 0.6], accent: acc });
      print100(chA, 1);
      faceOn(chB, 0, 1.05, 0, 0.5, 1.05, 0, 0, 1.05, 0.5, () => {
        ctx.fillStyle = '#39415a';
        ctx.font = `900 40px ${SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('5W', 0, 0);
      });
      screenOn(phA, fA(t));
      screenOn(phB, fB(t));
      // labels
      const kf = pop(t, tFast, 0.36);
      bigPill('USB-C FAST CHARGING', 540, 420, C.cyan, kf, { fs: 32, h: 70 });
      const k1 = pop(t, t100, 0.36);
      bigPill('100W', 190, 420, acc, k1, { fs: 52, h: 92 });
      const k5 = pop(t, t5W, 0.36);
      bigPill('5W', 890, 420, '#98a1bd', k5, { fs: 52, h: 92 });
      // timers
      const kc = prog(t, tC - 0.1, tC + 0.25);
      if (kc > 0) {
        ctx.save();
        ctx.globalAlpha *= kc;
        ctx.translate(0, (1 - E.outCubic(kc)) * 40);
        const a = fA(t);
        const b = fB(t);
        timerCard(t, 80, 1200, 420, 210, 'CHARGER 100W', acc, a, 90 * a, t15, '1,5 JAM');
        timerCard(t, 580, 1200, 420, 210, 'CHARGER 5W', '#98a1bd', b, 180 * b, t3, '3 JAM');
        sans('VS', 540, 1305, 38, 'rgba(255,255,255,0.5)', { align: 'center', baseline: 'middle' });
        ctx.restore();
        verdict('check', 80 + 420 - 56, 1200 + 48, 30, t, t15 + 0.1, C.green);
      }
    });
  }

  // ---- C: the phone only takes what it can use
  const rootC = new THREE.Group();
  const tray = trayModel(acc);
  tray.scale.setScalar(0.62);
  tray.position.set(-1.25, 0, -0.2);
  tray.rotation.y = 0.3;
  const phC = phoneModel();
  phC.rotation.x = -Math.PI / 2;
  phC.position.set(1.95, 0.09, 0.5);
  const cabC = new THREE.Mesh(tube([[0.0, 0.16, -1.2], [0.5, 0.1, -1.95], [2.9, 0.08, -1.6], [3.3, 0.08, 0.5], [2.9, 0.08, 2.45], [1.95, 0.09, 2.35]], 0.065, { segs: 56, radial: 10 }), cableMat);
  const plugC = mkPlug(1.95);
  plugC.position.z = 2.145;
  rootC.add(tray, phC, cabC, plugC);

  const taken = (t) => Math.round(lerp(0, 18, E.outCubic(prog(t, t18 - 0.35, t18 + 0.1))) + 9 * E.outCubic(prog(t, t27 - 0.3, t27 + 0.1)));

  function shotC(t) {
    stage(t, tD, endC, (t) => {
      const kin = pop(t, tD - 0.05, 0.5);
      rootC.scale.setScalar(Math.max(0.001, kin));
      const n = taken(t);
      tray.userData.set(n, 0.75);
      const yaw = lerp(-0.2, 0.02, prog(t, tD, endC));
      const tg = [0.2, 0.5, 0.3];
      draw3d(rootC, orbit(tg, yaw, 0.8, 26), tg, { r: 4.9, center: [0.2, 0.2], accent: acc });
      screenOn(phC, 0.3 + 0.55 * prog(t, tE, tHP), t > tHP ? { bolt: C.green } : {});
      // the limit
      const kb = pop(t, tBatas, 0.36) * (1 - prog(t, tE - 0.25, tE));
      bigPill('ADA BATASNYA', 540, 420, C.red, kb, { fs: 52, h: 98 });
      const k18 = pop(t, t18, 0.36) * (1 - prog(t, tG - 0.3, tG - 0.05));
      const k27 = pop(t, t27, 0.36) * (1 - prog(t, tG - 0.3, tG - 0.05));
      bigPill('18W', 290, 420, acc, k18, { fs: 56, h: 100 });
      if (k27 > 0) sans('ATAU', 540, 420, 34, 'rgba(255,255,255,0.7)', { align: 'center', baseline: 'middle', alpha: clamp(k27) });
      bigPill('27W', 790, 420, acc, k27, { fs: 56, h: 100 });
      // how much of the 100 W is used
      const kbar = prog(t, tE - 0.05, tE + 0.3) * (1 - prog(t, tG - 0.3, tG - 0.05));
      if (kbar > 0) {
        const x = 90;
        const y = 1200;
        const w = 900;
        const h = 200;
        ctx.save();
        ctx.globalAlpha *= kbar;
        ctx.translate(0, (1 - E.outCubic(kbar)) * 40);
        card(x, y, w, h, { glow: acc, glowA: 0.2 });
        sans('DAYA YANG DIAMBIL HP', x + 36, y + 52, 28, 'rgba(255,255,255,0.62)', { baseline: 'middle' });
        mono(`${n}W`, x + w - 36, y + 56, 62, acc, { align: 'right', baseline: 'middle' });
        const bx = x + 36;
        const by = y + 112;
        const bw = w - 72;
        const bh = 48;
        rr(ctx, bx, by, bw, bh, 24);
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fill();
        if (n > 0) {
          rr(ctx, bx, by, Math.max(48, (bw * n) / 100), bh, 24);
          ctx.fillStyle = acc;
          ctx.fill();
        }
        sans('100W', bx + bw - 24, by + bh / 2, 26, 'rgba(255,255,255,0.45)', { align: 'right', baseline: 'middle' });
        const ks = prog(t, tSisa, tSisa + 0.3);
        if (ks > 0) {
          sans('SISA TETAP DI CHARGER', bx + (bw * n) / 100 + 30, by + bh / 2, 28, '#ffffff', { baseline: 'middle', alpha: ks });
        }
        ctx.restore();
      }
      // not a threat to the battery
      const kr = pop(t, tTidak, 0.36);
      if (kr > 0) {
        const w = bigPill('BATERAI TIDAK CEPAT RUSAK', 520, 1300, C.green, kr, { fs: 40 });
        verdict('check', 520 + w / 2 + 14, 1300 - 40, 30, t, tTidak + 0.15, C.green);
      }
      if (t > tHP - 0.05) stamp('HP YANG MENGATUR', 540, 440, t, tHP, C.green, { icon: 'check', fs: 68, rot: -0.06 });
    }, { hold: true });
  }

  return [
    { a: 'c5s1', b: 'c5s2', endT: endA, draw: shotA },
    { a: 'c5s3', b: 'c5s4', endT: endB, draw: shotB },
    { a: 'c5s5', b: 'c5s8', endT: endC, draw: shotC },
  ];
}
