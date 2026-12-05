// Chapter 5 — what never to do: press, clamp or tape it flat; puncture, pry or charge it; soak, freeze or
// bin it; and never take it on a plane.
import { smoke, glowDot } from './fx2d.js';

export function c5(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, disp, sans, mono, tag, plate, card, warn, ban, stamp, leader, step, pulse, ico, badge, arrow, P, draw3d, TAU, at, THREE, mat, lin } = K;
  const { M, props, DIM } = ST;
  const ch = CH.c5;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c5s2') - 0.3;
  const C0 = s0('c5s3') - 0.3;
  const D0 = s0('c5s4') - 0.3;
  const D1 = ch.end + 0.6;
  const tTekan = wt('c5s1', 'ditekan');
  const tJepit = wt('c5s1', 'dijepit');
  const tLakban = wt('c5s1', 'lakban');
  const tTusuk = wt('c5s2', 'ditusuk');
  const tBongkar = wt('c5s2', 'dibongkar');
  const tCas = wt('c5s2', 'dicas');
  const tRendam = wt('c5s3', 'direndam');
  const tBeku = wt('c5s3', 'dibekukan');
  const tBuang = wt('c5s3', 'dibuang');
  const tPesawat = wt('c5s4', 'pesawat');
  const tTerbang = wt('c5s4', 'terbang');

  K.ev('error', tTekan, { gain: 0.5 });
  K.ev('thud', tJepit + 0.5, { gain: 0.6 });
  K.ev('error', tLakban, { gain: 0.5 });
  K.ev('whoosh', B0, { gain: 0.6 });
  K.ev('error', tTusuk, { gain: 0.5 });
  K.ev('error', tBongkar, { gain: 0.5 });
  K.ev('error', tCas, { gain: 0.5 });
  K.ev('whoosh', C0, { gain: 0.6 });
  K.ev('thud', tRendam + 0.45, { gain: 0.6 });
  K.ev('error', tBeku, { gain: 0.5 });
  K.ev('error', tBuang, { gain: 0.5 });
  K.ev('whoosh', D0, { gain: 0.6 });
  K.ev('error', tPesawat, { gain: 0.6 });
  K.ev('thud', tTerbang - 0.1, { gain: 0.7 });

  // two strips of duct tape across the phone (only in shot A)
  const tapeMat = mat({ color: lin('#9aa1ab'), rough: 0.42, metal: 0.3, env: 0.5 });
  const strips = [-0.55, 0.45].map((y) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(DIM.w + 0.5, 0.22, 0.014), tapeMat);
    m.position.set(0, y, DIM.d / 2 + 0.135);
    m.userData.noShadow = true;
    return m;
  });
  const setTape = (on, k = 1) => {
    for (const s of strips) {
      if (on) M.add(s);
      else M.remove(s);
      s.scale.set(clamp(k), 1, 1);
    }
  };
  const banAt = (q, t, t0, r = 120) => ban(q.x, q.y, r, prog(t, t0 - 0.05, t0 + 0.35));
  const NS = 1.6;

  // ------------------------------------------------------------ A: press, clamp, tape
  function shotA(t) {
    ST.begin({ phone: true, clamp: true, tape: true });
    ST.lie(M, 0, 0, 0.1, 1, 0);
    ST.screen(M, 'off', null);
    const CL = props.clamp;
    const down = E.inCubic(prog(t, tJepit - 0.1, tJepit + 0.5));
    CL.position.set(-0.2, lerp(2.6, 0.12, down), 0);
    const TP = props.tape;
    const roll = E.outCubic(prog(t, tLakban - 0.5, tLakban));
    TP.position.set(-1.9, 0, 1.5 - roll * 0.6);
    TP.scale.setScalar(1.2);
    setTape(t >= tLakban - 0.1, prog(t, tLakban - 0.1, tLakban + 0.5));
    const sh = K.impact(t, tJepit + 0.5, 12);
    const c = cam(t, [
      [A0, { c: [0, 0.75, 0], yaw: 1.0, pitch: 0.34, dist: 14 }],
      [D1, { c: [0, 0.75, 0], yaw: 0.7, pitch: 0.38, dist: 13.5 }],
    ]);
    draw3d(ST.root, { ...c, pos: [c.pos[0] + sh[0] * 0.01, c.pos[1] + sh[1] * 0.01, c.pos[2]] });
    const q = P(...at(M, 0, 0, DIM.d / 2 + 0.15));
    // pressed down by hand
    const k1 = prog(t, tTekan - 0.25, tTekan + 0.15);
    if (k1 > 0 && t < tJepit - 0.1) {
      arrow(q.x, q.y - 330, q.x, q.y - 90, C.ink, k1, 16, 44);
      badge('press', q.x - 210, q.y - 240, 80, k1, C.ink);
      ban(q.x - 210, q.y - 240, 104, prog(t, tTekan + 0.1, tTekan + 0.5));
    }
    tag('JANGAN DITEKAN', 300, 470, prog(t, tTekan, tTekan + 0.4) * (1 - prog(t, tJepit - 0.3, tJepit)), { align: 'center', size: 30, fill: C.red, color: C.white });
    tag('JANGAN DIJEPIT', 300, 470, prog(t, tJepit, tJepit + 0.4) * (1 - prog(t, tLakban - 0.3, tLakban)), { align: 'center', size: 30, fill: C.red, color: C.white });
    tag('JANGAN DITUTUP LAKBAN', 380, 470, prog(t, tLakban, tLakban + 0.4), { align: 'center', size: 30, fill: C.red, color: C.white });
    banAt(q, t, tLakban + 0.9, 250);
  }

  // ------------------------------------------------------------ B: puncture, pry open, charge again
  function shotB(t) {
    ST.begin({ phone: true, needle: true, driver: true, charger: true, cable: true });
    ST.lie(M, 0, 0, 0, 1, 0);
    ST.screen(M, 'off', null);
    const N = props.needle;
    const nd = E.outCubic(prog(t, tTusuk - 0.6, tTusuk));
    const tipY = lerp(4.6, 0.95, nd) + 0.05 * Math.sin(t * 6);
    N.rotation.set(Math.PI / 2, 0, 0);
    N.scale.setScalar(NS);
    N.position.set(0.1, tipY + 1.16 * NS, -0.2);
    const DV = props.driver;
    const pry = E.inOutCubic(prog(t, tBongkar - 0.3, tBongkar + 0.4));
    DV.rotation.set(0, -Math.PI / 2, 0);
    DV.position.set(0.6 + 0.69 + (1 - pry) * 0.9, 0.2 + pry * 0.12, 0.35);
    M.userData.L.disp.rotation.y = -(0.1 + 0.2 * pry);
    const CHG = props.charger;
    const CAB = props.cable;
    CHG.position.set(1.9, 0, 1.3);
    const plug = E.inOutCubic(prog(t, tCas - 0.4, tCas + 0.1));
    CAB.userData.setPath([
      [1.9, 0.39, 1.66],
      [1.9, 0.1, 2.2],
      [1.1, 0.05, 2.45],
      [0.3, 0.05, 2.2],
      [0.0, 0.09, lerp(2.6, 1.5, plug)],
    ]);
    const c = cam(t, [
      [B0, { c: [0.6, 0.6, 0.3], yaw: 1.0, pitch: 0.4, dist: 15.5 }],
      [C0, { c: [0.6, 0.6, 0.3], yaw: 0.75, pitch: 0.44, dist: 15 }],
    ]);
    draw3d(ST.root, c);
    const q = P(...at(M, 0, 0, DIM.d / 2 + 0.15));
    const nq = P(0.1, tipY, -0.2);
    banAt(nq, t, tTusuk + 0.05, 120);
    const dq = P(0.75, 0.3, 0.35);
    banAt(dq, t, tBongkar + 0.1, 110);
    const cq = P(1.9, 0.45, 1.3);
    banAt(cq, t, tCas + 0.1, 130);
    const rows = [
      ['JANGAN DITUSUK', tTusuk],
      ['JANGAN DIBONGKAR PAKSA', tBongkar],
      ['JANGAN DICAS LAGI', tCas],
    ];
    rows.forEach(([s, t0], i) => {
      const k = prog(t, t0 - 0.05, t0 + 0.4);
      const a = 1 - prog(t, rows[i + 1] ? rows[i + 1][1] - 0.25 : 99, rows[i + 1] ? rows[i + 1][1] : 100);
      tag(s, 330, 470, k * a, { align: 'center', size: 30, fill: C.red, color: C.white });
    });
    void q;
  }

  // ------------------------------------------------------------ C: soak, freeze, bin
  function shotC(t) {
    ST.begin({ phone: true, water: true, ice: true, bin: true });
    ST.screen(M, 'off', null);
    const X = [-1.65, 0, 1.65];
    props.water.position.set(X[0], 0, 0);
    props.ice.position.set(X[1], 0, 0.1);
    props.bin.position.set(X[2], 0, -0.2);
    // the phone hops from one bad idea to the next
    const hop = (a, b, i, j) => {
      const k = E.inOutCubic(prog(t, a, b));
      return [lerp(X[i], X[j], k), Math.sin(Math.PI * k) * 1.5];
    };
    let x = X[0];
    let y = 1.6 * (1 - E.inQuad(prog(t, tRendam - 0.5, tRendam + 0.45)));
    if (t >= tBeku - 0.45) {
      [x, y] = hop(tBeku - 0.45, tBeku + 0.15, 0, 1);
      y += 0.62;
    }
    if (t >= tBuang - 0.45) {
      [x, y] = hop(tBuang - 0.45, tBuang + 0.15, 1, 2);
      y += 1.62;
    }
    ST.lie(M, x, 0.15, 0.1, 0.55, 0, y);
    const sh = K.impact(t, tRendam + 0.45, 10);
    const c = cam(t, [
      [C0, { c: [0, 1.0, 0], yaw: 0.3, pitch: 0.4, dist: 20.5 }],
      [D0, { c: [0, 1.0, 0], yaw: 0.1, pitch: 0.42, dist: 20 }],
    ]);
    draw3d(ST.root, { ...c, pos: [c.pos[0] + sh[0] * 0.01, c.pos[1] + sh[1] * 0.01, c.pos[2]] });
    const items = [
      ['drop', 'Direndam', tRendam, X[0], 0.5, 190],
      ['snow', 'Dibekukan', tBeku, X[1], 0.7, 540],
      ['trash', 'Dibuang', tBuang, X[2], 1.0, 890],
    ];
    for (const [ic, label, t0, px, py, sx] of items) {
      const k = prog(t, t0 - 0.1, t0 + 0.35);
      const q = P(px, py + 0.2, 0.2);
      badge(ic, sx, 470, 70, k, acc);
      const kt = clamp(k * 2.2);
      if (kt > 0) {
        ctx.save();
        ctx.globalAlpha *= kt;
        disp(label, sx, 590, 40, C.ink, { align: 'center', weight: 800 });
        ctx.restore();
      }
      ban(q.x, q.y, 135, prog(t, t0 + 0.1, t0 + 0.5));
    }
  }

  // ------------------------------------------------------------ D: never on a plane
  function shotD(t) {
    ST.begin({ phone: true, plane: true });
    ST.screen(M, 'off', null);
    const PL = props.plane;
    PL.position.set(0.55, 0.5, -0.2);
    PL.rotation.set(0.12, 1.0, -0.1);
    ST.lie(M, -1.55, 0.55, 0.5, 1, 0);
    const c = cam(t, [
      [D0, { c: [0, 0.8, 0], yaw: 0.55, pitch: 0.38, dist: 16.5 }],
      [D1, { c: [0, 0.8, 0], yaw: 0.3, pitch: 0.42, dist: 16 }],
    ]);
    draw3d(ST.root, c);
    const q = P(0.55, 0.6, -0.2);
    const kb = prog(t, tPesawat - 0.1, tPesawat + 0.4);
    ban(q.x, q.y, 290, kb);
    plate('JANGAN NAIK PESAWAT', 540, 470, kb, { align: 'center', fill: C.red, color: C.white, size: 44 });
    stamp('DILARANG TERBANG', 690, 1310, 60, C.red, prog(t, tTerbang - 0.15, tTerbang + 0.3), { rot: -0.06 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, D1 + 1, () => shotD(t), 0.35, 0.01);
    if (t > B0 + 0.25) setTape(false);
  }

  return { draw, over() {} };
}
