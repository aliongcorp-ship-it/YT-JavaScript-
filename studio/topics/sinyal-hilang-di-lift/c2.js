// Chapter 2 — what a signal is. Radio waves run from the antennas of the tower to the small antenna
// inside the phone. They pass glass, brick and concrete, weaker each time. Inside the lift they are
// not merely blocked: they are reflected.
import { DX, TOWER_DIO, TOWER_CUT, WAVE } from './set.js';
import { DIM, AT } from './models.js';

export function c2(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, at, draw3d, disp, sans, mono, tag, plate, card, ok, ban, stamp, leader, ico, emit, bars, MOVE, TAU } = K;
  const { M } = ST;
  const ch = CH.c2;
  const acc = ch.accent;
  const B = s0('c2s2') - 0.35;
  const Cc = s0('c2s3') - 0.35;
  const D = s0('c2s4') - 0.35;
  const E5 = s0('c2s5') - 0.35;
  const F = s0('c2s6') - 0.35;
  const END = ch.end + 0.5;
  const tGelombang = wt('c2s1', 'gelombang');
  const tMenara = wt('c2s1', 'menara');
  const tHp = wt('c2s1', 'HP', 1);
  const tKaca = wt('c2s2', 'kaca');
  const tTembok = wt('c2s2', 'tembok');
  const tBeton = wt('c2s2', 'beton');
  const tBerkurang = wt('c2s2', 'berkurang');
  const tAntena = wt('c2s3', 'antena');
  const tData = wt('c2s3', 'data');
  const tKuat = wt('c2s4', 'kuat');
  const tPenuh = wt('c2s4', 'penuh');
  const tLemah = wt('c2s5', 'lemah');
  const tTurun = wt('c2s5', 'turun');
  const tTerhalang = wt('c2s6', 'terhalang');
  const tDipantulkan = wt('c2s6', 'dipantulkan');

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tGelombang, { gain: 0.5 });
  K.ev('pop', tMenara, { gain: 0.5 });
  K.ev('pop', tHp, { gain: 0.5 });
  K.ev('whoosh', B, { gain: 0.5 });
  K.ev('tick', tKaca, { gain: 0.5 });
  K.ev('tick', tTembok, { gain: 0.5 });
  K.ev('tick', tBeton, { gain: 0.5 });
  K.ev('pop', tBerkurang, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.6 });
  K.ev('pop', tAntena, { gain: 0.6 });
  K.ev('pop', tData, { gain: 0.5 });
  K.ev('whoosh', D, { gain: 0.5 });
  K.ev('pop', tPenuh, { gain: 0.6 });
  K.ev('whoosh', E5, { gain: 0.5 });
  K.ev('pop', tTurun, { gain: 0.5 });
  K.ev('whoosh', F, { gain: 0.6 });
  K.ev('thud', tDipantulkan + 0.1, { gain: 0.7 });

  // ---------------------------------------------------------------- diorama layout
  const PH = [DX + 10.6, 0.02 + DIM.h * 2, 0]; // the phone stands on the floor at four times its size
  const tower = [TOWER_DIO.x, TOWER_DIO.h * 0.86, 0];
  const A = [1, 0, 0];
  const Bv = [0, 1, 0];
  const XG = DX - 5.4; // glass
  const XB = DX - 0.2; // brick
  const XC = DX + 5.0; // concrete
  const XP = DX + 10.6; // phone
  const TOP = 30;
  const bands = [
    [DX - 40, XG - 0.25, 0.9, 0.34],
    [XG + 0.25, XB - 0.72, 0.64, 0.27],
    [XB + 0.72, XC - 1.4, 0.42, 0.2],
    [XC + 1.4, XP - 0.35, 0.22, 0.14],
  ];
  const camWide = rig(
    [
      [ch.start, { look: [DX - 0.4, 11, 0], yaw: -4, pitch: 7, dist: 72, fov: 42, blur: 0 }],
      [Cc, { look: [DX, 10.6, 0], yaw: 3, pitch: 6, dist: 68, fov: 42, blur: 0 }],
    ],
    { flow: true },
  );
  const camX = rig(
    [
      [Cc, { look: [XP - 1.9, 5.3, 0], yaw: 18, pitch: 4, dist: 29, fov: 36, blur: 0 }],
      [D, { look: [XP - 1.6, 5.2, 0], yaw: 9, pitch: 3, dist: 26.5, fov: 36, blur: 0 }],
    ],
    { flow: true },
  );
  // strong against weak: the phone on the right, the wave fronts of the (off-screen) tower sweeping in from the left
  const camBar = rig(
    [
      [D, { look: [XP - 3.0, 6.0, 0], yaw: 31, pitch: 5, dist: 30, fov: 40, blur: 0 }],
      [F, { look: [XP - 2.8, 6.0, 0], yaw: 26, pitch: 5, dist: 28.5, fov: 40, blur: 0 }],
    ],
    { flow: true },
  );
  const CXW = 11.3;
  const wall = -CXW;
  const camCut = rig(
    [
      [F, { look: [-8, 13.5, -3], yaw: 13, pitch: 16, dist: 100, fov: 46, blur: 0 }],
      [END, { look: [-8, 13.5, -3], yaw: 7, pitch: 15, dist: 97, fov: 46, blur: 0 }],
    ],
    { flow: true },
  );

  function draw(t) {
    const out = [];
    if (t < F) {
      ST.begin();
      ST.zone('dio');
      M.scale.setScalar(4);
      ST.hold(M, PH, [DX + 6, 9, 60]);
      const xr = t < D ? rise(t, Cc + 0.05, 0.8) * (1 - prog(t, D - 0.3, D)) : 0;
      M.userData.xray(xr);
      ST.antGlow(xr * (0.6 + 0.4 * Math.sin(t * 9)));
      if (t < Cc) {
        // tower -> phone, then through the three wall samples
        const k = E.outCubic(prog(t, B + 0.05, B + 1.5));
        ST.dioSlabs(k);
        const t0 = ch.start - 1.4;
        if (k < 0.01) emit(out, t, { c: tower, a: A, b: Bv, t0, speed: 6.5, gap: 3.1, n: 9, rMax: 27, w: 0.34, col: WAVE.blue, alpha: 0.9, loop: true, rect: [DX - 40, 0, XP - 0.35, TOP] });
        else for (const [x0, x1, al, w] of bands) emit(out, t, { c: tower, a: A, b: Bv, t0, speed: 6.5, gap: 3.1, n: 9, rMax: 27, w, col: WAVE.blue, alpha: al, loop: true, rect: [x0, 0, x1, TOP] });
        ST.ui({ bars: 4, dbm: -78, status: 'Sinyal lemah', battery: 0.72 });
        ST.waves.set(out);
        draw3d(ST.root, camWide(t), ST.fx(t));
      } else if (t < D) {
        // inside the phone: the antenna strip and the modem
        ST.dioSlabs(0);
        emit(out, t, { c: tower, a: A, b: Bv, t0: Cc - 2.2, speed: 6.5, gap: 3.1, n: 9, rMax: 27, w: 0.2, col: WAVE.blue, alpha: 0.42, loop: true, rect: [XC + 1.4, 0, XP - 0.4, TOP] });
        ST.ui({ bars: 4, dbm: -78, status: 'Sinyal lemah', battery: 0.72 });
        const f = ST.fx(t);
        f.sprites = [0, 0.33, 0.66].map((o) => {
          const u = (t * 1.3 + o) % 1;
          return { p: at(M, lerp(0.3, AT.modem[0] + 0.06, u), lerp(DIM.h / 2 - 0.17, AT.modem[1], u), 0.06), r: 0.16, col: [0.5, 0.95, 1.5], a: 0.9 * Math.sin(Math.PI * u) * xr, add: true };
        });
        ST.waves.set(out);
        draw3d(ST.root, camX(t), f);
      } else {
        // strong waves: full bars; weak waves: the bars fall
        ST.dioSlabs(0);
        const cb = camBar(t);
        ST.hold(M, PH, cb.pos, { pitchK: 0.4 });
        const weak = E.inOutCubic(prog(t, E5 + 0.2, E5 + 1.3));
        const al = lerp(0.95, 0.3, weak);
        emit(out, t, { c: tower, a: A, b: Bv, t0: D - 2.6, speed: 6.5, gap: 3.1, n: 9, rMax: lerp(22.6, 17.5, weak), w: lerp(0.46, 0.13, weak), col: WAVE.blue, alpha: al, loop: true, rect: [tower[0] + 1.2, 0, XP - 0.45, TOP] });
        const barsN = lerp(5, 1, weak);
        ST.ui({ bars: barsN, dbm: lerp(-53, -109, weak), status: weak < 0.5 ? 'Sinyal kuat' : 'Sinyal lemah', cardSub: weak < 0.5 ? 'Terhubung ke menara' : 'Menara terlalu jauh', battery: 0.72 });
        ST.waves.set(out);
        draw3d(ST.root, camBar(t), ST.fx(t));
      }
    } else {
      // the lift: the waves stop at the steel wall and bounce back
      ST.begin();
      ST.zone('cut');
      ST.door(0);
      ST.ui({ bars: 0, dbm: null, status: 'Tidak ada layanan', searching: 1, phase: t * 0.8, battery: 0.72 });
      M.position.set(4, 0.02 + DIM.h / 2, 2);
      M.rotation.set(-0.32, -0.5, 0);
      const t0 = F - 2.6;
      const d = wall - TOWER_CUT.x;
      emit(out, t, { c: [TOWER_CUT.x, TOWER_CUT.h * 0.86, 0], a: A, b: Bv, t0, speed: 8, gap: 3.2, n: 6, rMax: d, w: 0.34, col: WAVE.blue, alpha: 0.9, loop: true, hold: true, rect: [-70, 0, wall, 40] });
      emit(out, t, { c: [2 * wall - TOWER_CUT.x, TOWER_CUT.h * 0.86, 0], a: A, b: Bv, t0: t0 + d / 8, speed: 8, gap: 3.2, n: 6, rMax: d, w: 0.28, col: WAVE.red, alpha: 0.75, loop: true, hold: true, rect: [-70, 0, wall, 40] });
      ST.waves.set(out);
      draw3d(ST.root, camCut(t), ST.fx(t));
    }
  }

  function over(t) {
    if (t < B) {
      const out = span(t, ch.start + 0.2, B);
      plate('GELOMBANG RADIO', W / 2, 420, rise(t, tGelombang - 0.1) * out, { align: 'center', size: 46, fill: acc });
      const p = P(tower[0], tower[1], 0);
      leader('ANTENA MENARA', p.x, p.y, 300, 640, acc, rise(t, tMenara - 0.1) * out, { sub: 'PEMANCAR' });
      const q = P(XP, 9.6, 0.3);
      leader('ANTENA HP', q.x, q.y, 790, 1180, C.orange, rise(t, tHp - 0.1) * out, { sub: 'PENERIMA' });
    } else if (t < Cc) {
      const out = span(t, B + 0.1, Cc);
      const y = 470;
      const rows = [
        ['KACA', XG, tKaca, 0.9],
        ['TEMBOK', XB, tTembok, 0.64],
        ['BETON', XC, tBeton, 0.42],
      ];
      for (const [name, x, t0, lv] of rows) {
        const p = P(x, 14.4, -1);
        tag(name, p.x, y, rise(t, t0 - 0.1) * out, { align: 'center', size: 28, color: acc });
        bars(p.x - 37, y + 96, 60, 5 * lv, acc, rise(t, t0 + 0.1) * out, { w: 11, gap: 5 });
      }
      plate('KEKUATAN BERKURANG', W / 2, 1270, rise(t, tBerkurang - 0.1) * out, { align: 'center', size: 44 });
    } else if (t < D) {
      const out = span(t, Cc + 0.1, D);
      const p = P(...at(M, 0.3, DIM.h / 2 - 0.17, 0.05));
      leader('ANTENA KECIL', p.x, p.y, 300, 600, C.orange, rise(t, tAntena - 0.1) * out, { sub: 'DI DALAM HP' });
      const q = P(...at(M, AT.modem[0], AT.modem[1], 0.05));
      leader('MODEM', q.x, q.y, 232, 900, acc, rise(t, tData - 0.5) * out, { sub: 'GELOMBANG JADI DATA' });
    } else if (t < F) {
      const out = span(t, D + 0.1, F);
      if (t < E5) {
        plate('SINYAL KUAT', 330, 520, rise(t, tKuat - 0.1) * out, { align: 'center', size: 50, fill: acc });
        bars(170, 800, 210, 5, acc, rise(t, tPenuh - 0.15) * out, { w: 54, gap: 22 });
        sans('BAR PENUH', 330, 880, 40, C.paper, { align: 'center', weight: 700 });
      } else {
        plate('SINYAL LEMAH', 330, 520, rise(t, tLemah - 0.1) * out, { align: 'center', size: 50, fill: C.orange });
        bars(170, 800, 210, 5 * (1 - E.inOutCubic(prog(t, E5 + 0.2, E5 + 1.3)) * 0.8), C.orange, rise(t, E5 + 0.2) * out, { w: 54, gap: 22 });
        sans('BAR TURUN', 330, 880, 40, C.paper, { align: 'center', weight: 700 });
      }
    } else {
      const out = span(t, F + 0.1, END);
      plate('BUKAN CUMA TERHALANG', W / 2, 420, rise(t, tTerhalang - 0.1) * out, { align: 'center', size: 44 });
      stamp('DIPANTULKAN', W / 2, 1260, 84, C.red, rise(t, tDipantulkan - 0.1, 0.35) * out);
    }
  }
  return { draw, over };
}
