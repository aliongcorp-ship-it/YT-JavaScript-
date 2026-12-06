// Chapter 3 — why metal stops it. Metal conducts, and a steel or aluminium wall throws the wave
// back. Inside the cabin almost nothing is left, in either direction: that is a Faraday cage, the
// same idea as the metal box of a microwave.
import { TOWER_CUT, WAVE, MX } from './set.js';
import { DIM } from './models.js';

export function c3(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, at, draw3d, disp, sans, mono, tag, plate, card, ok, ban, stamp, leader, ico, emit, bigNum, arrow, MOVE, TAU } = K;
  const { M } = ST;
  const ch = CH.c3;
  const acc = ch.accent;
  const B = s0('c3s2') - 0.35;
  const Cc = s0('c3s3') - 0.35;
  const D = s0('c3s4') - 0.35;
  const E5 = s0('c3s5') - 0.35;
  const F = s0('c3s6') - 0.35;
  const END = ch.end + 0.5;
  const tListrik = wt('c3s1', 'listrik');
  const tTidak = wt('c3s1', 'tidak');
  const tBaja = wt('c3s2', 'baja');
  const tAluminium = wt('c3s2', 'aluminium');
  const tMemantulkan = wt('c3s2', 'memantulkan');
  const tHampir = wt('c3s3', 'hampir');
  const tLuar = wt('c3s4', 'luar');
  const tDalam = wt('c3s4', 'kamu') - 0.15;
  const tSangkar = wt('c3s5', 'sangkar');
  const tMicrowave = wt('c3s6', 'microwave');
  const tKotak = wt('c3s6', 'kotak');

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tListrik, { gain: 0.5 });
  K.ev('tick', tTidak, { gain: 0.6 });
  K.ev('whoosh', B, { gain: 0.5 });
  K.ev('pop', tBaja, { gain: 0.5 });
  K.ev('pop', tAluminium, { gain: 0.5 });
  K.ev('thud', tMemantulkan + 0.1, { gain: 0.6 });
  K.ev('whoosh', Cc, { gain: 0.6 });
  K.ev('pop', tHampir, { gain: 0.6 });
  K.ev('whoosh', D, { gain: 0.5 });
  K.ev('tick', tLuar + 0.5, { gain: 0.6 });
  K.ev('tick', tDalam + 0.4, { gain: 0.6 });
  K.ev('whoosh', E5, { gain: 0.6 });
  K.ev('thud', tSangkar + 0.1, { gain: 0.7 });
  K.ev('whoosh', F, { gain: 0.6 });
  K.ev('pop', tMicrowave, { gain: 0.6 });
  K.ev('pop', tKotak, { gain: 0.5 });

  const A = [1, 0, 0];
  const Bv = [0, 1, 0];
  const CXW = 11.3;
  const wall = -CXW;
  const tower = [TOWER_CUT.x, TOWER_CUT.h * 0.86, 0];
  const mirror = [2 * wall - TOWER_CUT.x, TOWER_CUT.h * 0.86, 0];
  const dTower = wall - TOWER_CUT.x;
  const camA = rig(
    [
      [ch.start, { look: [-15, 14, 0], yaw: 22, pitch: 11, dist: 60, fov: 44, blur: 0 }],
      [B, { look: [-14, 14, 0], yaw: 17, pitch: 12, dist: 56, fov: 44, blur: 0 }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [-8, 13.5, -3], yaw: 12, pitch: 16, dist: 100, fov: 46, blur: 0 }],
      [Cc, { look: [-8, 13.5, -3], yaw: 7, pitch: 15, dist: 97, fov: 46, blur: 0 }],
    ],
    { flow: true },
  );
  // "from outside it cannot get in" (outside the wall) and then the cut inside: "from inside it cannot get out"
  const CUT = tDalam - 0.4;
  const camD = rig(
    [
      [D, { look: [-9, 14, -2], yaw: 13, pitch: 15, dist: 92, fov: 46, blur: 0 }],
      [CUT, { look: [-8, 14, -2], yaw: 8, pitch: 14, dist: 86, fov: 46, blur: 0 }],
    ],
    { flow: true },
  );
  const camC = rig(
    [
      [Cc, { look: [0.5, 13, -3], yaw: 9, pitch: 33, dist: 70, fov: 44, blur: 0 }],
      [D, { look: [0.5, 13, -3], yaw: 6, pitch: 32, dist: 67, fov: 44, blur: 0 }],
    ],
    { flow: true },
  );
  const camC2 = rig(
    [
      [CUT, { look: [0.5, 13, -3], yaw: 8, pitch: 33, dist: 68, fov: 44, blur: 0 }],
      [E5, { look: [0.5, 12, -3], yaw: 3, pitch: 30, dist: 62, fov: 44, blur: 0 }],
    ],
    { flow: true },
  );
  const camE = rig([
    [E5, { look: [-5, 14, -2], yaw: 12, pitch: 21, dist: 92, fov: 46, blur: 0 }],
    [F, { look: [-4, 14, -2], yaw: 7, pitch: 19, dist: 96, fov: 46, blur: 0, ease: MOVE.pull }],
  ]);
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
  const camF = rig(
    [
      [F, { look: [MX - 0.7, 5.4, 0], yaw: 17, pitch: 10, dist: 45, fov: 40, blur: 0 }],
      [END, { look: [MX - 0.5, 5.4, 0], yaw: 10, pitch: 9, dist: 41, fov: 40, blur: 0 }],
    ],
    { flow: true },
  );
  // the phone inside the cabin and the waves it tries to send
  const PH = [4, 0.02 + DIM.h / 2, 2];
  const srcP = [PH[0], PH[1] + DIM.h / 2, PH[2]];
  const room = [-10.7, 0.3, 10.7, 33.7];

  function draw(t) {
    const out = [];
    ST.begin();
    if (t < F) {
      ST.zone('cut');
      ST.door(0);
      ST.ui({ bars: 0, dbm: null, status: 'Tidak ada layanan', searching: 1, phase: t * 0.8, battery: 0.72 });
      M.position.set(PH[0], PH[1], PH[2]);
      M.rotation.set(-0.32, -0.5, 0);
      const t0 = ch.start - 2.2;
      if (t < Cc) {
        // outside: the wave stops at the wall and comes back
        emit(out, t, { c: tower, a: A, b: Bv, t0, speed: 8, gap: 3.2, n: 6, rMax: dTower, w: 0.34, col: WAVE.blue, alpha: 0.9, loop: true, hold: true, rect: [-70, 0, wall, 40] });
        emit(out, t, { c: mirror, a: A, b: Bv, t0: t0 + dTower / 8, speed: 8, gap: 3.2, n: 6, rMax: dTower, w: 0.3, col: WAVE.red, alpha: 0.8, loop: true, hold: true, rect: [-70, 0, wall, 40] });
        ST.waves.set(out);
        draw3d(ST.root, t < B ? camA(t) : camB(t), ST.fx(t));
      } else if (t < D) {
        ST.waves.set(out);
        draw3d(ST.root, camC(t), ST.fx(t));
      } else if (t < CUT) {
        // outside: the wave stops at the wall and comes back
        emit(out, t, { c: tower, a: A, b: Bv, t0, speed: 8, gap: 3.2, n: 6, rMax: dTower, w: 0.34, col: WAVE.blue, alpha: 0.9, loop: true, hold: true, rect: [-70, 0, wall, 40] });
        emit(out, t, { c: mirror, a: A, b: Bv, t0: t0 + dTower / 8, speed: 8, gap: 3.2, n: 6, rMax: dTower, w: 0.3, col: WAVE.red, alpha: 0.8, loop: true, hold: true, rect: [-70, 0, wall, 40] });
        ST.waves.set(out);
        draw3d(ST.root, camD(t), ST.fx(t));
      } else if (t < E5) {
        // inside: the phone sends, the walls throw it back
        const k = rise(t, CUT + 0.1, 0.5);
        const t1 = CUT - 0.5;
        emit(out, t, { c: srcP, a: A, b: Bv, t0: t1, speed: 7, gap: 2.2, n: 6, rMax: 13, w: 0.22, col: WAVE.blue, alpha: 0.85 * k, loop: true, rect: room });
        for (const [mx, d] of [
          [2 * room[0] - srcP[0], srcP[0] - room[0]],
          [2 * room[2] - srcP[0], room[2] - srcP[0]],
        ])
          emit(out, t, { c: [mx, srcP[1], srcP[2]], a: A, b: Bv, t0: t1 + d / 7, speed: 7, gap: 2.2, n: 6, rMax: 13, w: 0.2, col: WAVE.red, alpha: 0.75 * k, loop: true, rect: room });
        ST.waves.set(out);
        draw3d(ST.root, camC2(t), ST.fx(t));
      } else {
        ST.cage.visible = true;
        ST.cage.material.alpha = 0.26 * rise(t, E5 + 0.1, 0.9);
        ST.waves.set(out);
        draw3d(ST.root, camE(t), ST.fx(t));
      }
    } else {
      // the microwave: the same metal box
      ST.zone('micro');
      const t0 = F - 0.6;
      emit(out, t, { c: c0, a: A, b: Bv, t0, speed: 6, gap: 1.7, n: 7, rMax: 13, w: 0.3, col: WAVE.copper, alpha: 0.95, loop: true, rect });
      for (const [mx, my, d] of walls) emit(out, t, { c: [mx, my, 0.4], a: A, b: Bv, t0: t0 + d / 6, speed: 6, gap: 1.7, n: 7, rMax: 13, w: 0.24, col: WAVE.bone, alpha: 0.6, loop: true, rect });
      ST.waves.set(out);
      draw3d(ST.root, camF(t), ST.fx(t));
    }
  }

  function over(t) {
    if (t < B) {
      const out = span(t, ch.start + 0.2, B);
      plate('LOGAM MENGHANTARKAN LISTRIK', W / 2, 420, rise(t, tListrik - 0.15) * out, { align: 'center', size: 42, fill: acc });
      const k = rise(t, tTidak, 0.4) * out;
      card(150, 1150, 780, 150, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ban(236, 1225, 46, k);
        disp('GELOMBANG RADIO TIDAK LEWAT', 306, 1244, 43, C.white, { weight: 800 });
        ctx.restore();
      }
    } else if (t < Cc) {
      const out = span(t, B + 0.1, Cc);
      const p = P(-10.9, 24, -6);
      leader('BAJA', p.x, p.y, 250, 520, acc, rise(t, tBaja - 0.1) * out, { sub: 'DINDING LIFT' });
      const q = P(10.9, 24, -6);
      leader('ALUMINIUM', q.x, q.y, 800, 520, acc, rise(t, tAluminium - 0.1) * out, { sub: 'DINDING LIFT' });
      stamp('MEMANTUL KEMBALI', W / 2, 1260, 70, C.red, rise(t, tMemantulkan - 0.1, 0.35) * out);
    } else if (t < D) {
      const out = span(t, Cc + 0.1, D);
      plate('DI DALAM KABIN', W / 2, 420, rise(t, Cc + 0.2) * out, { align: 'center', size: 42 });
      const k = rise(t, tHampir - 0.1) * out;
      card(190, 1080, 700, 250, k, { fill: C.panel, accent: acc });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        bigNum('0', 540, 1270, 170, acc, { align: 'center', sym: 'approx', unit: 'SINYAL', unitK: 0.22, unitColor: C.paper });
        ctx.restore();
      }
    } else if (t < E5) {
      const out = span(t, D + 0.1, E5);
      const rows = [
        ['DARI LUAR: TIDAK BISA MASUK', tLuar, 440],
        ['DARI DALAM: TIDAK BISA KELUAR', tDalam, 1200],
      ];
      for (const [str, t0, y] of rows) {
        const k = rise(t, t0 - 0.15) * out;
        card(130, y, 820, 130, k, { fill: C.panel });
        if (k > 0) {
          ctx.save();
          ctx.globalAlpha *= clamp(k * 2.4);
          ban(206, y + 65, 40, k);
          disp(str, 268, y + 82, 43, C.white, { weight: 800 });
          ctx.restore();
        }
      }
    } else if (t < F) {
      const out = span(t, E5 + 0.1, F);
      plate('RUANG LOGAM TERTUTUP', W / 2, 420, rise(t, E5 + 0.25) * out, { align: 'center', size: 42 });
      stamp('SANGKAR FARADAY', W / 2, 1260, 78, acc, rise(t, tSangkar - 0.1, 0.35) * out);
    } else {
      const out = span(t, F + 0.1, END);
      plate('SAMA SEPERTI MICROWAVE', W / 2, 420, rise(t, tMicrowave - 0.1) * out, { align: 'center', size: 44, fill: acc });
      const p = P(ox - 3, oy + 9, -2);
      leader('KOTAK LOGAM', p.x, p.y, 290, 560, acc, rise(t, tKotak - 0.1) * out, { sub: 'GELOMBANG TERKURUNG' });
    }
  }
  return { draw, over };
}
