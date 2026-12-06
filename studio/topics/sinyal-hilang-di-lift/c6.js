// Chapter 6 — the recap. Three things to remember, one after the other under a stepper: the metal
// box bounces the waves (the microwave), the door is the switch, and the phone is not broken.
// Then the last word: it is only physics.
import { DW, DH, WAVE, MX } from './set.js';
import { DIM } from './models.js';

export function c6(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, rise, span, rig, P, at, draw3d, disp, mono, serif, plate, ok, stamp, tag, emit, rel, focusOn, rr, MOVE, TAU } = K;
  const { M } = ST;
  const ch = CH.c6;
  const acc = ch.accent;
  const A1 = s0('c6s2') - 0.3; // the microwave
  const A2 = s0('c6s3') - 0.45; // the door
  const A3 = s0('c6s4') - 0.4; // the phone
  const G = s0('c6s5') - 0.4; // the closing
  const END = ch.end + 0.5;
  const tTiga = wt('c6s1', 'tiga');
  const tLogam = wt('c6s2', 'logam');
  const tPintu = wt('c6s3', 'pintu');
  const tTerbuka = wt('c6s3', 'terbuka');
  const tMasuk = wt('c6s3', 'masuk');
  const tTertutup = wt('c6s3', 'tertutup');
  const tHilang = wt('c6s3', 'hilang');
  const tHP = wt('c6s4', 'HP');
  const tTidak = wt('c6s4', 'tidak');
  const tKembali = wt('c6s4', 'kembali');
  const tBukan = wt('c6s5', 'bukan');
  const tFisika = wt('c6s5', 'fisika');

  K.ev('pop', tTiga - 0.1, { gain: 0.5 });
  K.ev('pop', tTiga + 0.02, { gain: 0.4 });
  K.ev('pop', tTiga + 0.14, { gain: 0.4 });
  K.ev('whoosh', A1 - 0.15, { gain: 0.5 });
  K.ev('pop', tLogam, { gain: 0.6 });
  K.ev('whoosh', A2 - 0.15, { gain: 0.5 });
  K.ev('pop', tPintu, { gain: 0.6 });
  K.ev('whoosh', tTerbuka - 0.2, { gain: 0.5 });
  K.ev('tick', tMasuk, { gain: 0.5 });
  K.ev('thud', tTertutup + 0.6, { gain: 0.6 });
  K.ev('tick', tHilang, { gain: 0.5 });
  K.ev('pop', tHP, { gain: 0.6 });
  K.ev('pop', tTidak, { gain: 0.6 });
  K.ev('whoosh', tKembali - 0.45, { gain: 0.5 });
  K.ev('pop', tKembali + 0.3, { gain: 0.5 });
  K.ev('whoosh', G, { gain: 0.5 });
  K.ev('pop', tBukan, { gain: 0.5 });
  K.ev('thud', tFisika - 0.05, { gain: 0.7 });

  // ---------------------------------------------------------------- cameras
  const camA = rig(
    [
      [ch.start, { look: [0.2, 16.2, -12.6], yaw: 3, pitch: 1.4, dist: 58, fov: 50, blur: 30 }],
      [A1, { look: [0.2, 16.2, -12.6], yaw: 1, pitch: 1.3, dist: 56, fov: 50, blur: 30 }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [A2, { look: [0.2, 16.2, -12.6], yaw: -2, pitch: 1.4, dist: 58, fov: 50, blur: 30 }],
      [A3, { look: [0.2, 16.2, -12.6], yaw: 1, pitch: 1.3, dist: 55, fov: 50, blur: 30 }],
    ],
    { flow: true },
  );
  const camC = rig(
    [
      [A3, { look: [0.2, 16.2, -12.6], yaw: 1, pitch: 1.3, dist: 55, fov: 50, blur: 30 }],
      [G, { look: [0.2, 16.2, -12.6], yaw: -1, pitch: 1.3, dist: 53, fov: 50, blur: 30 }],
      [END, { look: [0.2, 16.2, -12.6], yaw: -3, pitch: 1.2, dist: 57, fov: 50, blur: 30, ease: MOVE.pull }],
    ],
    { flow: true },
  );
  const camM = rig(
    [
      [A1, { look: [MX - 0.5, 6.0, 0], yaw: 12, pitch: 9, dist: 53, fov: 40, blur: 0 }],
      [A2, { look: [MX - 0.5, 6.0, 0], yaw: 7, pitch: 9, dist: 50, fov: 40, blur: 0 }],
    ],
    { flow: true },
  );

  // ---------------------------------------------------------------- the door as the switch
  const io = (t, a, d) => E.inOutCubic(prog(t, a, a + d));
  const doorK = (t) => io(t, tTerbuka - 0.25, 0.8) * (1 - io(t, tTertutup - 0.2, 0.8)) + io(t, tKembali - 0.5, 1.0);
  const barsK = (t) => io(t, tTerbuka + 0.1, 0.9) * (1 - io(t, tTertutup + 0.2, 0.9)) + io(t, tKembali, 1.0);
  const A = [1, 0, 0];
  const Bv = [0, 1, 0];
  const ZR = -11.5; // the wave fronts sit just inside the door wall
  /** Wave fronts that only exist inside the open gap of the doors (k = how far they are open). */
  const gapWaves = (out, t, k, o = {}) => {
    if (k < 0.03) return;
    const hw = DW * k - 0.15;
    emit(out, t, { c: [0, 15, ZR], a: A, b: Bv, t0: o.t0 ?? 0, speed: 7, gap: 2.3, n: 7, rMin: 0.5, rMax: 16.5, w: 0.3, col: o.col || WAVE.blue, alpha: (o.alpha ?? 0.9) * clamp(k * 1.6), loop: true, rect: [-hw, 0.4, hw, DH - 0.4] });
  };
  // the microwave: the waves of its source and of the four walls they bounce off
  const mw = ST.mw;
  const cav = mw.userData.cav;
  const src = mw.userData.src;
  const ox = mw.position.x;
  const oy = mw.position.y;
  const rect = [ox + cav.x0 + 0.12, oy + cav.y0 + 0.12, ox + cav.x1 - 0.12, oy + cav.y1 - 0.12];
  const c0 = [ox + src[0] - 0.4, oy + src[1], 0.4];
  const walls = [
    [2 * rect[0] - c0[0], c0[1], c0[0] - rect[0]],
    [2 * rect[2] - c0[0], c0[1], rect[2] - c0[0]],
    [c0[0], 2 * rect[1] - c0[1], c0[1] - rect[1]],
    [c0[0], 2 * rect[3] - c0[1], rect[3] - c0[1]],
  ];

  // ---------------------------------------------------------------- the stepper
  const CHIPS = ['LOGAM', 'PINTU', 'HP'];
  /** state: 0 = still to come, 1 = the item being told, 2 = told. */
  const chip = (i, k, state) => {
    if (k <= 0) return;
    const x = 40 + i * 340;
    const y = 404;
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
    if (t < A1 || t >= A2) {
      // the cabin: shut, then the door as the switch, then the phone that is not broken
      const k = doorK(t);
      const bars = 4.6 * clamp(barsK(t));
      ST.begin();
      ST.zone('cabin');
      ST.door(k);
      ST.indicator(1, 1);
      ST.ui({ bars, dbm: bars > 0.3 ? -115 + 62 * (bars / 5) : null, status: bars >= 3 ? 'Sinyal kuat' : bars >= 0.8 ? 'Sinyal lemah' : 'Tidak ada layanan', searching: bars < 0.5 ? 1 : 0, phase: t * 0.8, battery: 0.72 });
      const cam = t < A1 ? camA(t) : t < A3 ? camB(t) : camC(t);
      const ph = rel(cam, 1.15, -1.2, 10.6);
      ST.hold(M, ph, cam.pos);
      const out = [];
      gapWaves(out, t, k, { t0: tTerbuka - 0.6 });
      ST.waves.set(out);
      const a = t < A1 ? 1 - prog(t, A1 - 0.3, A1) : prog(t, A2, A2 + 0.3);
      if (a > 0.001) draw3d(ST.root, focusOn(cam, ph), { ...ST.fx(t, { door: k, dust: 0.4 }), alpha: a });
    } else {
      // the microwave: the same metal box
      ST.begin();
      ST.zone('micro');
      M.visible = false;
      const out = [];
      const t0 = A1 - 0.6;
      emit(out, t, { c: c0, a: A, b: Bv, t0, speed: 6, gap: 1.7, n: 7, rMax: 13, w: 0.3, col: WAVE.copper, alpha: 0.95, loop: true, rect });
      for (const [mx, my, d] of walls) emit(out, t, { c: [mx, my, 0.4], a: A, b: Bv, t0: t0 + d / 6, speed: 6, gap: 1.7, n: 7, rMax: 13, w: 0.24, col: WAVE.bone, alpha: 0.6, loop: true, rect });
      ST.waves.set(out);
      const a = Math.min(prog(t, A1, A1 + 0.3), 1 - prog(t, A2 - 0.3, A2));
      draw3d(ST.root, camM(t), { ...ST.fx(t), alpha: a });
    }
  }

  function over(t) {
    const out = span(t, ch.start + 0.2, G);
    const starts = [tLogam - 0.3, tPintu - 0.2, tHP - 0.2];
    const ends = [A2, A3, G];
    CHIPS.forEach((_, i) => chip(i, rise(t, tTiga - 0.15 + i * 0.12) * out, t < starts[i] ? 0 : t < ends[i] ? 1 : 2));
    if (t < A1) {
      plate('INGAT 3 HAL INI', 330, 1290, rise(t, tTiga - 0.1) * span(t, ch.start + 0.2, A1), { align: 'center', size: 50, fill: acc });
    } else if (t < A2) {
      plate('LOGAM MEMANTULKAN GELOMBANG', W / 2, 1290, rise(t, tLogam - 0.15) * span(t, A1, A2), { align: 'center', size: 42, fill: acc });
    } else if (t < A3) {
      const o = span(t, A2, A3);
      plate('PINTU = SAKLAR', 330, 1290, rise(t, tPintu - 0.1) * o, { align: 'center', size: 48, fill: acc });
      const open = t < tTertutup - 0.1;
      tag(open ? 'TERBUKA: SINYAL MASUK' : 'TERTUTUP: SINYAL HILANG', 330, 1196, rise(t, open ? tTerbuka - 0.1 : tTertutup - 0.1, 0.4) * o, { align: 'center', color: open ? C.green : C.red });
    } else if (t < G) {
      const o = span(t, A3, G);
      plate('HP KAMU TIDAK RUSAK', 330, 1290, rise(t, tTidak - 0.1) * o, { align: 'center', size: 42, fill: acc });
      tag('SINYAL KEMBALI SAAT KELUAR', 330, 1196, rise(t, tKembali - 0.1, 0.4) * o, { align: 'center', color: C.green });
      const w = at(M, -DIM.w / 2, DIM.h / 2, DIM.d / 2);
      const p = P(w[0], w[1], w[2]);
      ok(p.x - 14, p.y - 14, 36, rise(t, tTidak + 0.1, 0.4) * o);
    } else {
      const o = span(t, G, END);
      plate('BUKAN TANDA HP RUSAK', 330, 1290, rise(t, tBukan - 0.1) * o, { align: 'center', size: 40, fill: acc });
      stamp('ITU CUMA FISIKA', W / 2, 480, 84, acc, rise(t, tFisika - 0.1, 0.35) * o);
    }
  }
  return { draw, over };
}
