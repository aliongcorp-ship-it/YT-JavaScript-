// Chapter 4 — what to do: stop using it and unplug, power it off without pressing the bulge, take the
// case off, put it on a flat non-flammable surface away from heat, sun, children and pets, then call an
// authorised service centre or a battery recycler; only a trained technician replaces the cell.
import { uiLock, uiPower } from './fx2d.js';

export function c4(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, disp, sans, mono, tag, plate, card, warn, ban, ok, stamp, leader, step, pulse, ico, badge, arrow, P, draw3d, TAU, at } = K;
  const { M, props, DIM, CASE } = ST;
  const ch = CH.c4;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c4s2') - 0.3;
  const C0 = s0('c4s3') - 0.3;
  const D0 = s0('c4s4') - 0.3;
  const E0 = s0('c4s5') - 0.3;
  const F0 = s0('c4s6') - 0.3;
  const F1 = ch.end + 0.6;
  const tBerhenti = wt('c4s1', 'berhenti');
  const tCabut = wt('c4s1', 'cabut');
  const tMatikan = wt('c4s2', 'matikan');
  const tTekan = wt('c4s2', 'menekan');
  const tLepas = wt('c4s3', 'lepas');
  const tLetak = wt('c4s3', 'letakkan');
  const tDatar = wt('c4s3', 'datar');
  const tPanas = wt('c4s4', 'panas');
  const tSun = wt('c4s4', 'sinar');
  const tAnak = wt('c4s4', 'anak-anak');
  const tHewan = wt('c4s4', 'hewan');
  const tHubungi = wt('c4s5', 'hubungi');
  const tDaur = wt('c4s5', 'daur');
  const tBawa = wt('c4s5', 'bawa');
  const tGanti = wt('c4s6', 'diganti');
  const tTeknisi = wt('c4s6', 'teknisi');

  K.ev('pop', tBerhenti, { gain: 0.6 });
  K.ev('click', tCabut + 0.25, { gain: 0.7 });
  K.ev('whoosh', B0, { gain: 0.6 });
  K.ev('keypop', tMatikan - 0.3, { gain: 0.6 });
  K.ev('ding', tMatikan + 0.9, { gain: 0.5 });
  K.ev('error', tTekan, { gain: 0.5 });
  K.ev('whoosh', C0, { gain: 0.6 });
  K.ev('whoosh', tLepas, { gain: 0.5 });
  K.ev('thud', tLetak + 0.75, { gain: 0.6 });
  K.ev('whoosh', D0, { gain: 0.6 });
  K.ev('error', tPanas, { gain: 0.5 });
  K.ev('error', tSun, { gain: 0.5 });
  K.ev('error', tAnak, { gain: 0.5 });
  K.ev('error', tHewan, { gain: 0.5 });
  K.ev('whoosh', E0, { gain: 0.6 });
  K.ev('ding', tHubungi, { gain: 0.6 });
  K.ev('pop', tDaur, { gain: 0.5 });
  K.ev('whoosh', F0, { gain: 0.6 });
  K.ev('chime', tGanti, { gain: 0.5 });
  K.ev('thud', tTeknisi + 0.1, { gain: 0.7 });

  const stepTag = (n, t, t0) => {
    step(n, 110, 470, 46, prog(t, t0 - 0.1, t0 + 0.35), acc);
    const k = prog(t, t0 + 0.05, t0 + 0.5);
    if (k > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      mono(`LANGKAH ${n}`, 178, 482, 30, C.ink);
      ctx.restore();
    }
  };
  const CHG = props.charger;
  const CAB = props.cable;

  // ------------------------------------------------------------ A: stop using it, unplug it
  function shotA(t) {
    ST.begin({ phone: true, charger: true, cable: true });
    ST.lie(M, -0.75, 0, 0, 1, 0);
    CHG.position.set(1.35, 0, -0.5);
    const out = E.inOutCubic(prog(t, tCabut - 0.1, tCabut + 0.5));
    CAB.userData.setPath([
      [1.35, 0.39, -0.14],
      [1.35, 0.14, 0.9],
      [0.7, 0.05, 2.1],
      [-0.3 + out * 0.4, 0.05, 2.3 + out * 0.5],
      [-0.75 + out * 0.3, 0.09 + out * 0.25, 1.5 + out * 0.75],
    ]);
    ST.screen(M, 'lock', (g, w, h) => uiLock(g, w, h));
    const c = cam(t, [
      [A0, { c: [0.25, 0.3, 0.45], yaw: 0.7, pitch: 0.62, dist: 15.5 }],
      [B0, { c: [0.25, 0.3, 0.45], yaw: 0.45, pitch: 0.66, dist: 15 }],
    ]);
    draw3d(ST.root, c);
    stepTag(1, t, A0 + 0.35);
    const q = P(...at(M, 0, 0, DIM.d / 2 + 0.12));
    const kb = prog(t, tBerhenti - 0.1, tBerhenti + 0.35);
    if (kb > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kb * 2.4);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(q.x, q.y, 170, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(q.x - 120, q.y - 120);
      ctx.lineTo(q.x + 120, q.y + 120);
      ctx.stroke();
      ctx.restore();
      plate('BERHENTI MEMAKAI', 700, 520, kb, { align: 'center', fill: C.red, color: C.white, size: 40 });
    }
    const kc = prog(t, tCabut - 0.05, tCabut + 0.4);
    if (kc > 0) {
      const a = P(-0.75, 0.1, 1.45);
      const b = P(-0.45, 0.35, 2.25);
      arrow(a.x + 30, a.y - 10, b.x + 60, b.y + 40, C.ink, kc, 9, 28);
      tag('CABUT DARI CHARGER', 700, 1320, kc, { align: 'center', size: 28 });
    }
  }

  // ------------------------------------------------------------ B: power it off — without pressing the bulge
  function shotB(t) {
    ST.begin({ phone: true });
    ST.lie(M, 0, 0, 0.15, 1, 0);
    const sw = prog(t, tMatikan - 0.35, tMatikan + 0.2);
    const slide = E.inOutCubic(prog(t, tMatikan + 0.35, tMatikan + 1.0));
    const dark = E.inOutCubic(prog(t, tMatikan + 0.95, tMatikan + 1.3));
    ST.screen(M, `pw:${Math.round(sw * 12)}:${Math.round(slide * 24)}:${Math.round(dark * 12)}`, (g, w, h) => {
      uiLock(g, w, h);
      if (sw > 0) {
        g.save();
        g.globalAlpha = sw;
        uiPower(g, w, h, slide, dark);
        g.restore();
      }
    });
    const c = cam(t, [
      [B0, { c: [0, 0.45, 0], yaw: 0.75, pitch: 0.66, dist: 12.5 }],
      [C0, { c: [0, 0.45, 0], yaw: 0.5, pitch: 0.72, dist: 12 }],
    ]);
    draw3d(ST.root, c);
    stepTag(2, t, B0 + 0.35);
    const q = P(...at(M, 0, 0, DIM.d / 2 + 0.1));
    pulse(q.x, q.y, t, tMatikan + 1.25, acc, { r0: 80, r1: 320, life: 0.8, lw: 8 });
    const kt = prog(t, tTekan - 0.15, tTekan + 0.35);
    if (kt > 0) {
      badge('press', 230, 1240, 96, kt, C.ink);
      ban(230, 1240, 122, prog(t, tTekan + 0.1, tTekan + 0.5));
      plate('TANPA MENEKAN', 660, 1250, kt, { align: 'center', size: 42 });
    }
  }

  // ------------------------------------------------------------ C: case off, then onto a flat, non-flammable surface
  function shotC(t) {
    ST.begin({ phone: true, case: true, tray: true });
    const tray = props.tray;
    tray.position.set(0.9, 0, 0);
    const off = E.inOutCubic(prog(t, tLepas - 0.1, tLepas + 0.8));
    // the case lifts off the phone and is set down beside it
    CASE.position.set(-off * 2.3, -off * 0.5, Math.sin(Math.PI * off) * 1.5 - off * 0.075);
    CASE.rotation.z = off * 0.25;
    const move = E.inOutCubic(prog(t, tLetak - 0.1, tLetak + 0.75));
    const lift = Math.sin(Math.PI * move) * 0.5;
    ST.lie(M, lerp(-1.5, 0.9, move), 0, 0, 1, 0, lerp(0, 0.03, move) + lift);
    ST.screen(M, 'off', null);
    const sh = K.impact(t, tLetak + 0.75, 8);
    const c = cam(t, [
      [C0, { c: [0, 0.5, 0], yaw: 0.6, pitch: 0.58, dist: 15.5 }],
      [D0, { c: [0.2, 0.5, 0], yaw: 0.35, pitch: 0.62, dist: 15 }],
    ]);
    draw3d(ST.root, { ...c, pos: [c.pos[0] + sh[0] * 0.01, c.pos[1] + sh[1] * 0.01, c.pos[2]] });
    stepTag(3, t, C0 + 0.35);
    const a = P(-1.5, 0.3, 0);
    const k1 = prog(t, tLepas - 0.05, tLepas + 0.4);
    if (k1 > 0) {
      arrow(a.x - 40, a.y - 200, a.x - 250, a.y - 250, C.ink, k1, 9, 28);
      tag('LEPAS CASING', 250, 1300, k1 * (1 - prog(t, tLetak + 0.2, tLetak + 0.6)), { align: 'center', size: 28 });
    }
    const k2 = prog(t, tDatar - 0.1, tDatar + 0.45);
    if (k2 > 0) {
      const q = P(0.9, 0.1, 1.6);
      leader('Permukaan datar', q.x, q.y, 640, 1340, acc, k2, { sub: 'TIDAK MUDAH TERBAKAR' });
    }
  }

  // ------------------------------------------------------------ D: away from heat, sun, children and pets
  function shotD(t) {
    ST.begin({ phone: true, tray: true });
    ST.lie(M, 0, 0, 0, 1, 0, 0.03);
    ST.screen(M, 'off', null);
    const c = cam(t, [
      [D0, { c: [0, 1.25, 0], yaw: 0.6, pitch: 0.5, dist: 15.5 }],
      [E0, { c: [0, 1.25, 0], yaw: 0.35, pitch: 0.54, dist: 15 }],
    ]);
    draw3d(ST.root, c);
    tag('JAUHKAN DARI', 540, 420, rise(t, D0 + 0.3, 0.5), { align: 'center', size: 28 });
    const items = [
      ['thermo', 'Panas', tPanas, 220, 560, C.red],
      ['sun', 'Matahari', tSun, 860, 560, C.orange],
      ['child', 'Anak-anak', tAnak, 220, 800, acc],
      ['paw', 'Hewan', tHewan, 860, 800, C.violet],
    ];
    for (const [ic, label, t0, x, y, col] of items) {
      const k = prog(t, t0 - 0.1, t0 + 0.35);
      badge(ic, x - 110, y, 76, k, col);
      ban(x - 110, y, 98, prog(t, t0 + 0.1, t0 + 0.5));
      const kt = clamp(k * 2.2);
      if (kt > 0) {
        ctx.save();
        ctx.globalAlpha *= kt;
        disp(label, x - 6, y + 18, 46, C.ink, { weight: 800 });
        ctx.restore();
      }
    }
  }

  // ------------------------------------------------------------ E: call the service centre or a battery recycler
  function shotE(t) {
    ST.begin({ phone: true, tray: true, sign: true });
    ST.lie(M, -1.45, 0, 0, 1, 0, 0.03);
    props.tray.position.set(-1.45, 0, 0);
    ST.screen(M, 'off', null);
    const SIGN = props.sign;
    SIGN.position.set(1.08, 0, -0.45);
    SIGN.rotation.y = -0.2;
    SIGN.scale.setScalar(0.86);
    const c = cam(t, [
      [E0, { c: [0, 1.45, 0], yaw: 0.3, pitch: 0.26, dist: 17 }],
      [F0, { c: [0, 1.45, 0], yaw: 0.08, pitch: 0.28, dist: 16.5 }],
    ]);
    draw3d(ST.root, c);
    const k1 = prog(t, tHubungi - 0.1, tHubungi + 0.4);
    card(92, 506, 486, 340, k1, { fill: C.paper, stroke: C.ink });
    stepTag(4, t, E0 + 0.35);
    badge('call', 190, 580, 80, k1, acc);
    if (k1 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k1 * 2.2);
      disp('Service center', 292, 572, 40, C.ink, { weight: 800 });
      sans('resmi', 292, 614, 30, C.dim, { weight: 600 });
      ctx.restore();
    }
    const k2 = prog(t, tDaur - 0.1, tDaur + 0.4);
    badge('recycle', 190, 752, 80, k2, C.green);
    if (k2 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k2 * 2.2);
      disp('Daur ulang', 292, 744, 40, C.ink, { weight: 800 });
      sans('baterai', 292, 786, 30, C.dim, { weight: 600 });
      ctx.restore();
    }
    const k3 = prog(t, tBawa - 0.1, tBawa + 0.45);
    if (k3 > 0) {
      const a = P(-1.45, 0.3, 0.4);
      const b = P(0.7, 0.5, 0.2);
      arrow(a.x + 60, a.y + 30, b.x - 30, b.y + 70, C.ink, k3, 10, 30);
      tag('BAWA SESUAI PETUNJUK', 620, 1330, k3, { align: 'center', size: 28 });
    }
  }

  // ------------------------------------------------------------ F: only a trained technician replaces it
  function shotF(t) {
    ST.begin({ phone: true });
    ST.prone(M, 0, 0, Math.PI, 0, 1);
    ST.screen(M, 'off', null);
    const open = E.inOutCubic(prog(t, tGanti - 0.9, tGanti + 0.1));
    M.userData.swell(0, 1);
    M.userData.liftBack(open * 0.9);
    M.userData.pullBattery(E.inOutCubic(prog(t, tGanti - 0.2, tGanti + 0.9)));
    const c = cam(t, [
      [F0, { c: [0, 0.75, 0], yaw: 0.75, pitch: 0.46, dist: 13.5 }],
      [F1, { c: [0, 0.75, 0], yaw: 0.45, pitch: 0.5, dist: 13 }],
    ]);
    draw3d(ST.root, c);
    badge('wrench', 190, 500, 88, prog(t, F0 + 0.4, F0 + 0.8), acc);
    if (t > F0 + 0.5) {
      ctx.save();
      ctx.globalAlpha *= clamp(prog(t, F0 + 0.5, F0 + 0.9) * 2.2);
      disp('Ganti baterai', 300, 492, 46, C.ink, { weight: 800 });
      sans('hanya oleh teknisi', 300, 540, 32, C.dim, { weight: 600 });
      ctx.restore();
    }
    stamp('TEKNISI TERLATIH', 690, 1290, 62, acc, prog(t, tTeknisi - 0.1, tTeknisi + 0.35), { rot: -0.07 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, E0 + 0.2, () => shotD(t), 0.35, 0.35);
    shot(t, E0 - 0.2, F0 + 0.2, () => shotE(t), 0.35, 0.35);
    shot(t, F0 - 0.2, F1 + 1, () => shotF(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
