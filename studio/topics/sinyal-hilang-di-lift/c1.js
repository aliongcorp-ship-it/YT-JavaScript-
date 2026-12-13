// Chapter 1 — the hook. The doors close, the bars drop to zero. Outside the building the bars are
// full, so the phone is not broken, and thick concrete is only half the story: the real cause is
// the metal room around you.
import { TOWER_FAR, TOWER_CUT, SLAB_CUT, WAVE } from './set.js';

export function c1(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, draw3d, disp, sans, mono, tag, plate, card, ok, ban, stamp, leader, ico, emit, rel, focusOn, MOVE, TAU } = K;
  const { M } = ST;
  const ch = CH.c1;
  const acc = ch.accent;
  const B = s0('c1s2') - 0.35;
  const Cc = s0('c1s3') - 0.35;
  const D = s0('c1s4') - 0.35;
  const E5 = s0('c1s5') - 0.35;
  const END = ch.end + 0.5;
  const tPintu = wt('c1s1', 'pintu');
  const tHilang = wt('c1s1', 'hilang');
  const tPenuh = wt('c1s2', 'penuh');
  const tRusak = wt('c1s3', 'rusak');
  const tTidak = wt('c1s3', 'tidak');
  const tBeton = wt('c1s4', 'beton');
  const tSebagian = wt('c1s4', 'sebagian');
  const tLogam = wt('c1s5', 'logam');
  const tIni = s0('c1s6');

  K.ev('whoosh', 0.2, { gain: 0.5 });
  K.ev('thud', tHilang - 0.1, { gain: 0.7 });
  K.ev('whoosh', B, { gain: 0.6 });
  K.ev('pop', tPenuh, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.6 });
  K.ev('pop', tRusak, { gain: 0.6 });
  K.ev('tick', tTidak, { gain: 0.6 });
  K.ev('whoosh', D, { gain: 0.6 });
  K.ev('pop', tBeton, { gain: 0.5 });
  K.ev('pop', tSebagian, { gain: 0.5 });
  K.ev('whoosh', E5, { gain: 0.6 });
  K.ev('thud', tLogam + 0.1, { gain: 0.7 });
  K.ev('pop', tIni, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const camA = rig(
    [
      [0, { look: [0.2, 16.6, -12.6], yaw: 3, pitch: 1.5, dist: 62, fov: 50, blur: 34, focus: [3.9, 16.6, 38.6] }],
      [B, { look: [0.2, 16.6, -12.6], yaw: -1.5, pitch: 1.2, dist: 57, fov: 50, blur: 34, focus: [3.9, 16.6, 38.6] }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [5.5, 18.2, -44], yaw: -7, pitch: 2, dist: 25, fov: 50, blur: 26 }],
      [Cc, { look: [5.5, 18.2, -44], yaw: -3, pitch: 2, dist: 23.5, fov: 50, blur: 26 }],
    ],
    { flow: true },
  );
  const camC = rig(
    [
      [Cc, { look: [1.2, 16.8, -12.6], yaw: 5, pitch: 1, dist: 34, fov: 44, blur: 60, focus: [2.2, 16.0, 10] }],
      [D, { look: [1.2, 16.8, -12.6], yaw: 1, pitch: 1, dist: 31, fov: 44, blur: 60, focus: [2.2, 16.0, 10] }],
    ],
    { flow: true },
  );
  const camD = rig(
    [
      [D, { look: [-9, 13.5, -3], yaw: 7, pitch: 15, dist: 102, fov: 46, blur: 0 }],
      [E5, { look: [-9, 13.5, -3], yaw: 12, pitch: 17, dist: 97, fov: 46, blur: 0 }],
    ],
    { flow: true },
  );
  const camE = rig([
    [E5, { look: [-8, 14, -2], yaw: 16, pitch: 21, dist: 96, fov: 46, blur: 0 }],
    [tIni, { look: [-8, 14, -2], yaw: 10, pitch: 19, dist: 93, fov: 46, blur: 0, ease: MOVE.drift }],
    [END, { look: [-8, 14.5, -2], yaw: 4, pitch: 16, dist: 95, fov: 46, blur: 0, ease: MOVE.pull }],
  ]);

  const CXW = 11.3; // outer face of the left wall
  const tower = [TOWER_CUT.x, TOWER_CUT.h * 0.86, 0];
  const wall = -CXW;
  const A = [1, 0, 0];
  const Bv = [0, 1, 0];

  function draw(t) {
    if (t < B) {
      // the doors close and the bars fall with them
      ST.begin();
      ST.zone('cabin');
      const k = 1 - E.inOutCubic(prog(t, tPintu - 0.45, tHilang - 0.25));
      ST.door(k);
      const bars = 4.4 * Math.pow(k, 1.6);
      ST.ui({ bars, dbm: -112 + 60 * k, status: bars >= 3 ? 'Sinyal kuat' : bars >= 0.8 ? 'Sinyal lemah' : 'Tidak ada layanan', searching: k < 0.5 ? 1 - k * 2 : 0, phase: t * 0.8, battery: 0.72 });
      ST.indicator(1, 1);
      const cam = camA(t);
      const ph = rel(cam, 1.0, -1.25, 10.8);
      ST.hold(M, ph, cam.pos);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: k, dust: 0.5 }));
    } else if (t < Cc) {
      // outside the building: full bars
      ST.begin();
      ST.zone('lobby');
      ST.door(1);
      ST.ui({ bars: 5, dbm: -51, status: 'Sinyal kuat', net: '4G', battery: 0.72 });
      const cam = camB(t);
      const ph = rel(cam, 0.9, -1.3, 10.5);
      ST.hold(M, ph, cam.pos);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: 1 }));
    } else if (t < D) {
      // inside again, doors shut: "searching"
      ST.begin();
      ST.zone('cabin');
      ST.door(0);
      ST.ui({ bars: 0, dbm: null, status: 'Tidak ada layanan', searching: 1, phase: t * 0.8, battery: 0.72 });
      const cam = camC(t);
      const ph = rel(cam, 0.35, -0.9, 8.6);
      ST.hold(M, ph, cam.pos);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: 0, dust: 0.5 }));
    } else {
      // the cabin with its roof lifted off; the concrete sample stands next to it
      ST.begin();
      ST.zone('cut');
      ST.door(0);
      ST.ui({ bars: 0, dbm: null, status: 'Tidak ada layanan', searching: 1, phase: t * 0.8, battery: 0.72 });
      M.position.set(4, 0.02 + ST.DIM.h / 2, 2);
      M.rotation.set(-0.32, -0.5, 0);
      const out = [];
      const late = t >= E5;
      if (!late) {
        ST.cutSlabs(E.outCubic(prog(t, D + 0.1, D + 1.3)), false);
        emit(out, t, { c: tower, a: A, b: Bv, t0: D - 1.6, speed: 8, gap: 3.2, n: 8, rMax: SLAB_CUT - 1.5 - TOWER_CUT.x, w: 0.34, col: WAVE.blue, alpha: 0.9, hold: true, rect: [-70, 0, SLAB_CUT - 1.4, 40] });
        emit(out, t, { c: tower, a: A, b: Bv, t0: D - 1.6, speed: 8, gap: 3.2, n: 8, rMin: SLAB_CUT + 1.5 - TOWER_CUT.x, rMax: wall - TOWER_CUT.x, w: 0.22, col: WAVE.blue, alpha: 0.36, rect: [SLAB_CUT + 1.4, 0, wall, 40] });
      } else {
        ST.cutSlabs(1, false);
        // the metal room: the waves stop at the wall and bounce back
        emit(out, t, { c: tower, a: A, b: Bv, t0: E5 - 2.4, speed: 8, gap: 3.2, n: 8, rMax: wall - TOWER_CUT.x, w: 0.34, col: WAVE.blue, alpha: 0.9, hold: true, rect: [-70, 0, wall, 40] });
        emit(out, t, { c: [2 * wall - TOWER_CUT.x, TOWER_CUT.h * 0.86, 0], a: A, b: Bv, t0: E5 - 2.4 + (wall - TOWER_CUT.x) / 8, speed: 8, gap: 3.2, n: 8, rMax: wall - TOWER_CUT.x, w: 0.28, col: WAVE.red, alpha: 0.75, hold: true, rect: [-70, 0, wall, 40] });
        ST.cage.visible = true;
        ST.cage.material.alpha = 0.26 * rise(t, E5 + 0.2, 0.9);
      }
      ST.waves.set(out);
      draw3d(ST.root, late ? camE(t) : camD(t), ST.fx(t));
    }
  }

  function over(t) {
    if (t < B) {
      const out = span(t, 0.3, B);
      plate('PINTU MENUTUP', W / 2, 420, rise(t, tPintu - 0.1) * out, { align: 'center', size: 44 });
      plate('SINYAL HILANG', 320, 1290, rise(t, tHilang - 0.1, 0.4) * out, { align: 'center', size: 50, fill: C.red, color: C.white });
    } else if (t < Cc) {
      const out = span(t, B + 0.1, Cc);
      const p = P(TOWER_FAR.x, TOWER_FAR.h * 0.86 - 20, TOWER_FAR.z);
      leader('MENARA SELULER', p.x, p.y, 330, 610, C.blue, rise(t, B + 0.5) * out, { sub: 'DI LUAR GEDUNG' });
      plate('BAR SINYAL PENUH', W / 2, 1270, rise(t, tPenuh - 0.15) * out, { align: 'center', size: 48 });
    } else if (t < D) {
      const out = span(t, Cc + 0.1, D);
      stamp('HP RUSAK?', W / 2, 470, 84, C.red, rise(t, tRusak - 0.1, 0.35) * out);
      const k = rise(t, tTidak, 0.4) * out;
      card(250, 590, 580, 130, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ok(330, 655, 40, k);
        disp('PADAHAL TIDAK', 400, 674, 58, C.white, { weight: 800 });
        ctx.restore();
      }
    } else if (t < E5) {
      const out = span(t, D + 0.1, E5);
      const p = P(SLAB_CUT, 14, 0);
      leader('BETON TEBAL?', p.x, p.y, 330, 520, acc, rise(t, tBeton - 0.1) * out, { sub: 'DUGAAN YANG UMUM' });
      plate('HANYA SEBAGIAN BENAR', W / 2, 1250, rise(t, tSebagian - 0.1) * out, { align: 'center', size: 46 });
    } else {
      const out = span(t, E5 + 0.1, END);
      stamp('KOTAK LOGAM', W / 2, 440, 84, acc, rise(t, tLogam - 0.1, 0.35) * out);
      plate('INI PENJELASANNYA', W / 2, 1270, rise(t, tIni) * out, { align: 'center', size: 46 });
    }
  }
  return { draw, over };
}
