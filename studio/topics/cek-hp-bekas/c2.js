// Chapter 2 — the screen. White test screen, black test screen, the four defects (dead pixels, a line,
// a yellow patch, the ghost of an old menu), burn-in on an ageing AMOLED, then the touch test: the
// finger sweeps the whole surface and taps the four corners.
import { DIM } from './models.js';
import { TOUCH, touchAt, DEFECT } from './set.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, P, at, draw3d, plate, kicker, leader, ok, ban, pulse, MOVE } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const tPutih = wt('c2s1', 'putih');
  const tHitam = wt('c2s1', 'hitam');
  const tBack = s0('c2s2') - 0.4;
  const tTitik = wt('c2s2', 'titik');
  const tGaris = wt('c2s2', 'garis');
  const tBercak = wt('c2s2', 'bercak');
  const tBayang = wt('c2s2', 'bayangan');
  const tBurn = wt('c2s3', 'burn-in');
  const tAMOLED = wt('c2s3', 'AMOLED');
  const B4 = s0('c2s4') - 1.15; // the phone goes down on the mat
  const tGeser = wt('c2s4', 'geser');
  const tSudut = wt('c2s4', 'sudutnya');
  const B5 = s0('c2s5') - 0.3;
  const tResponsif = wt('c2s5', 'responsif');
  const tLayar = wt('c2s5', 'layar');
  const tSendiri = wt('c2s5', 'sendiri');
  const END = ch.end + 0.5;
  const W0 = { mode: 'white', dead: 0, line: 0, yellow: 0, ghost: 0, gain: 0.9 };
  const GREY = { mode: 'grey', mix: 1, k: 1 };
  /** Arrival time of every touched cell: the sweep over the surface, then the four corners. */
  const N = TOUCH.cells.length;
  const times = TOUCH.cells.map((_, i) => lerp(tGeser + 0.05, tSudut - 0.4, i / (N - 5)));
  times.push(tSudut - 0.02, tSudut + 0.28, tSudut + 0.6, tSudut + 0.92);
  const step01 = (t, t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
  const bump = (t, t0, d = 1) => {
    const x = prog(t, t0, t0 + d);
    return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);
  };

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('keypop', tPutih - 0.1, { gain: 0.5 });
  K.ev('keypop', tHitam - 0.05, { gain: 0.5 });
  K.ev('error', tTitik - 0.05, { gain: 0.4 });
  K.ev('error', tGaris - 0.05, { gain: 0.4 });
  K.ev('error', tBercak - 0.05, { gain: 0.4 });
  K.ev('error', tBayang - 0.05, { gain: 0.45 });
  K.ev('thud', tBurn - 0.05, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  for (let i = N - 4; i < N; i++) K.ev('tick', times[i] - 0.03, { gain: 0.5 });
  K.ev('ding', tResponsif - 0.05, { gain: 0.5 });
  K.ev('error', tSendiri - 0.05, { gain: 0.45 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0, 2.0, 0.1], yaw: -8, pitch: 8, dist: 14.2, fov: 30, blur: 0 }],
    [tPutih - 0.6, { look: [0, 2.0, 0.1], yaw: -3, pitch: 8, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [tBayang - 0.2, { look: [0, 2.0, 0.1], yaw: 4, pitch: 8, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // burn-in: a push-in that keeps the whole phone below the plate
    [tBurn + 0.3, { look: [0.05, 2.05, 0.1], yaw: -4, pitch: 7, dist: 10.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.05, 2.05, 0.1], yaw: -1, pitch: 7, dist: 9.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the phone lies down on the mat for the touch test
    [B4 + 1.2, { look: [0, 0.16, 1.75], yaw: 0, pitch: 58, dist: 11.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0, 0.16, 1.75], yaw: 3, pitch: 57, dist: 11.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [0, 0.16, 1.75], yaw: -3, pitch: 56, dist: 11.0, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const px = (p) => P(p[0], p[1], p[2]);

  function draw(t) {
    ST.begin();
    ST.zone('screen');
    const p = ST.props();
    const ph = p.phone;
    const kDown = E.inOutCubic(prog(t, B4, B4 + 1.2));
    ST.pose(ph, kDown);
    p.riser.position.z = -3.8 * kDown;

    // ---- screen
    if (t < tPutih - 0.25) ST.ui(ph, { mode: 'home' });
    else if (t < tPutih + 0.35) ST.ui(ph, { ...W0, x: step01(t, tPutih - 0.25, 0.6) }, { mode: 'home' });
    else if (t < tHitam - 0.15) ST.ui(ph, W0);
    else if (t < tHitam + 0.2) ST.ui(ph, { mode: 'black', x: step01(t, tHitam - 0.15, 0.35) }, W0);
    else if (t < tBack) ST.ui(ph, { mode: 'black' });
    else if (t < tBack + 0.35) ST.ui(ph, { ...W0, x: step01(t, tBack, 0.35) }, { mode: 'black' });
    else if (t < tBayang + 0.6)
      ST.ui(ph, { mode: 'white', dead: step01(t, tTitik, 0.2), line: step01(t, tGaris, 0.2), yellow: step01(t, tBercak, 0.3), ghost: step01(t, tBayang, 0.3), gain: 0.9 });
    else if (t < B4) ST.ui(ph, { mode: 'grey', mix: step01(t, tBayang + 0.6, 0.5), k: 1 + 0.3 * bump(t, tBurn - 0.1, 1.2) });
    else if (t < B4 + 0.5) ST.ui(ph, { mode: 'touch', n: 0, x: step01(t, B4, 0.5) }, GREY);
    else ST.ui(ph, { mode: 'touch', n: touchAt(times, t)[2] });

    // ---- the finger
    const inK = E.outCubic(prog(t, tGeser - 0.6, tGeser - 0.05));
    const outK = E.inCubic(prog(t, B5, B5 + 0.8));
    if (inK > 0 && outK < 1) {
      const [fx, fy] = touchAt(times, t);
      const tip = ST.local(at(ph, fx, fy, DIM.d / 2 + 0.004));
      const f = p.finger;
      f.visible = true;
      f.scale.setScalar(1.35);
      f.position.set(tip[0] + 0.5 * outK, tip[1] + 0.6 * (1 - inK) + 0.9 * outK, tip[2] + 1.4 * outK);
      K.face(f, [f.position.x - 0.3, f.position.y - 0.55, f.position.z - 0.78]);
    }
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const ph = ST.props().phone;
    kicker(1, rise(t, ch.start + 0.2) * (1 - prog(t, ch.end - 0.3, ch.end)));
    plate('LAYAR PUTIH POLOS', W / 2, 392, rise(t, tPutih - 0.25) * span(t, tPutih - 0.25, tHitam - 0.15), { align: 'center', size: 44, fill: acc });
    plate('LAYAR HITAM POLOS', W / 2, 392, rise(t, tHitam - 0.1) * span(t, tHitam - 0.1, tBack + 0.1), { align: 'center', size: 44, fill: C.panel, color: C.paper });
    plate('CARI CACAT DI LAYAR', W / 2, 392, rise(t, tTitik - 0.3) * span(t, tTitik - 0.3, tBayang - 0.2), { align: 'center', size: 44, fill: acc });
    plate('BAYANGAN MENU LAMA', W / 2, 392, rise(t, tBayang - 0.15) * span(t, tBayang - 0.15, tBurn - 0.25), { align: 'center', size: 44, fill: acc });
    plate('BURN-IN', W / 2, 392, rise(t, tBurn - 0.2) * span(t, tBurn - 0.2, tAMOLED - 0.3), { align: 'center', size: 44, fill: C.red });
    plate('LAYAR AMOLED BERUMUR', W / 2, 392, rise(t, tAMOLED - 0.25) * span(t, tAMOLED - 0.25, B4 - 0.1), { align: 'center', size: 44, fill: acc });

    // the defects, each named where it sits
    const oL = span(t, tTitik - 0.1, s0('c2s3') - 0.1);
    const a = px(at(ph, DEFECT.dead[0], DEFECT.dead[1], DIM.d / 2));
    leader('TITIK MATI', a.x, a.y, 190, a.y - 80, C.red, rise(t, tTitik - 0.1, 0.45) * oL, { size: 28 });
    const b = px(at(ph, DEFECT.line[0], DEFECT.line[1], DIM.d / 2));
    leader('GARIS', b.x, b.y, 880, b.y - 80, C.red, rise(t, tGaris - 0.1, 0.45) * oL, { size: 28 });
    const c = px(at(ph, DEFECT.yellow[0], DEFECT.yellow[1], DIM.d / 2));
    leader('BERCAK KUNING', c.x, c.y, 200, c.y - 80, C.amber, rise(t, tBercak - 0.1, 0.45) * oL, { size: 28 });
    const d = px(at(ph, DEFECT.ghost[0], DEFECT.ghost[1], DIM.d / 2));
    leader('BAYANGAN MENU', d.x, d.y, 850, d.y - 110, C.red, rise(t, tBayang - 0.1, 0.45) * span(t, tBayang - 0.1, tBurn - 0.05, 0.35, 0.3), { size: 28 });
    leader('BAYANGAN MENU', d.x, d.y, 850, d.y - 150, C.red, rise(t, tBurn - 0.05, 0.45) * span(t, tBurn - 0.05, B4 + 0.1), { size: 28, sub: 'BURN-IN' });

    // the touch test
    if (t >= B4 + 0.6) {
      plate('GESER DI SELURUH LAYAR', W / 2, 392, rise(t, tGeser - 0.1) * span(t, tGeser - 0.1, tSudut - 0.75), { align: 'center', size: 44, fill: acc });
      plate('TERMASUK KEEMPAT SUDUT', W / 2, 392, rise(t, tSudut - 0.65) * span(t, tSudut - 0.65, B5 + 0.2), { align: 'center', size: 44, fill: acc });
      for (let i = N - 4; i < N; i++) {
        const [qx, qy] = TOUCH.xy[i];
        const q = px(at(ph, qx, qy, DIM.d / 2));
        pulse(q.x, q.y, t, times[i] - 0.02, acc, { r0: 14, r1: 90, life: 0.5, lw: 5 });
      }
      const oR = span(t, tResponsif - 0.25, tLayar - 0.15);
      plate('HARUS RESPONSIF', W / 2, 392, rise(t, tResponsif - 0.25) * oR, { align: 'center', size: 44, fill: C.green });
      ok(W / 2, 484, 36, rise(t, tResponsif - 0.15, 0.45) * oR);
      const oN = span(t, tLayar - 0.05, END);
      plate('TIDAK BOLEH BERGERAK SENDIRI', W / 2, 392, rise(t, tLayar - 0.05) * oN, { align: 'center', size: 38, fill: C.red });
      ban(W / 2, 484, 36, rise(t, tSendiri - 0.3, 0.45) * oN);
    }
  }

  return { draw, over };
}
