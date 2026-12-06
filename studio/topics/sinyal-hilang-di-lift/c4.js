// Chapter 4 — the door is the switch. Open: the waves come in through the gap and the bars come
// back. Closed: gone within a second. The emergency button still works: it has its own cable and
// antenna outside the cabin, and some buildings add a signal booster so the phone can still call.
import { DW, DH, WAVE } from './set.js';
import { DIM } from './models.js';
import { buildCable } from './props.js';

export function c4(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, rig, P, draw3d, disp, sans, mono, plate, card, ok, stamp, leader, ico, emit, rel, faceCam, focusOn, bigNum, toggle, pulse, MOVE, TAU } = K;
  const { M } = ST;
  const ch = CH.c4;
  const acc = ch.accent;
  const B = s0('c4s2') - 0.35;
  const Cc = s0('c4s3') - 0.35;
  const D = s0('c4s4') - 0.35;
  const E5 = s0('c4s5') - 0.35;
  const F = s0('c4s6') - 0.35;
  const G = s0('c4s7') - 0.35;
  const END = ch.end + 0.5;
  const tPintu = wt('c4s1', 'pintu');
  const tMasuk = wt('c4s1', 'masuk');
  const tCelah = wt('c4s1', 'celah');
  const tNaik = wt('c4s2', 'naik');
  const tTerhubung = wt('c4s2', 'terhubung');
  const tMenutup = wt('c4s3', 'menutup');
  const tHilang = wt('c4s3', 'hilang');
  const tPintu2 = wt('c4s4', 'pintu');
  const tSaklar = wt('c4s4', 'saklar');
  const tSinyal = wt('c4s4', 'sinyal');
  const tTombol = wt('c4s5', 'tombol');
  const tDipakai = wt('c4s5', 'dipakai');
  const tKabel = wt('c4s6', 'kabel');
  const tAntena = wt('c4s6', 'antena');
  const tPenguat = wt('c4s7', 'penguat');
  const tMenelepon = wt('c4s7', 'menelepon');

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tPintu, { gain: 0.5 });
  K.ev('tick', tMasuk, { gain: 0.5 });
  K.ev('whoosh', B, { gain: 0.5 });
  K.ev('pop', tNaik, { gain: 0.6 });
  K.ev('pop', tTerhubung, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.5 });
  K.ev('thud', tMenutup + 0.95, { gain: 0.7 });
  K.ev('tick', tHilang, { gain: 0.6 });
  K.ev('whoosh', D, { gain: 0.5 });
  K.ev('pop', tSaklar, { gain: 0.6 });
  K.ev('whoosh', E5, { gain: 0.6 });
  K.ev('pop', tTombol, { gain: 0.6 });
  K.ev('whoosh', F - 0.45, { gain: 0.5 });
  K.ev('whoosh', F, { gain: 0.6 });
  K.ev('pop', tKabel, { gain: 0.5 });
  K.ev('pop', tAntena, { gain: 0.5 });
  K.ev('whoosh', G, { gain: 0.6 });
  K.ev('pop', tPenguat, { gain: 0.6 });
  K.ev('pop', tMenelepon, { gain: 0.5 });

  // ---------------------------------------------------------------- the door as a switch
  const doorK = (t) => {
    if (t < B) return E.inOutCubic(prog(t, tPintu - 0.2, tPintu + 1.1));
    if (t < Cc) return 1;
    if (t < D) return 1 - E.inOutCubic(prog(t, tMenutup - 0.15, tMenutup + 1.0));
    if (t < E5) return E.inOutCubic(prog(t, tPintu2 - 0.1, tPintu2 + 0.7)) * (1 - E.inOutCubic(prog(t, tSinyal - 0.4, tSinyal + 0.3)));
    return 0;
  };
  const tFall = tMenutup + 0.4;
  const barsAt = (t) => {
    if (t < B) return 2.5 * E.inOutCubic(prog(t, tPintu + 0.5, tPintu + 1.7));
    if (t < Cc) return 2.5 + 2.5 * E.outCubic(prog(t, tNaik - 0.15, tNaik + 0.45));
    if (t < D) return 5 * (1 - E.inOutCubic(prog(t, tFall, tFall + 1.0)));
    return 5 * doorK(t);
  };
  const phoneUi = (t) => {
    const b = barsAt(t);
    ST.ui({
      bars: b,
      dbm: b > 0.3 ? -115 + 62 * (b / 5) : null,
      status: b >= 3 ? 'Sinyal kuat' : b >= 0.8 ? 'Sinyal lemah' : 'Tidak ada layanan',
      searching: b < 0.5 ? 1 : 0,
      phase: t * 0.8,
      battery: 0.72,
      cardSub: t >= tTerhubung - 0.2 && t < Cc ? 'Terhubung kembali' : undefined,
    });
  };

  const A = [1, 0, 0];
  const Bv = [0, 1, 0];
  const ZR = -11.5; // the wave fronts sit just inside the door wall
  /** Wave fronts that only exist inside the open gap of the doors (k = how far they are open). */
  const gapWaves = (out, t, k, o = {}) => {
    if (k < 0.03) return;
    const hw = DW * k - 0.15;
    emit(out, t, { c: [0, 15, ZR], a: A, b: Bv, t0: o.t0 ?? 0, speed: 7, gap: 2.3, n: 7, rMin: 0.5, rMax: 16.5, w: 0.3, col: o.col || WAVE.blue, alpha: (o.alpha ?? 0.9) * clamp(k * 1.6), loop: true, rect: [-hw, 0.4, hw, DH - 0.4] });
  };

  // ---------------------------------------------------------------- cameras
  const camA = rig(
    [
      [ch.start, { look: [0.2, 16.2, -12.6], yaw: 7, pitch: 1.6, dist: 60, fov: 50, blur: 30 }],
      [B, { look: [0.2, 16.2, -12.6], yaw: 2, pitch: 1.3, dist: 56, fov: 50, blur: 30 }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [0.12, 16.0, -12.6], yaw: -5, pitch: 1.4, dist: 52, fov: 50, blur: 34 }],
      [Cc, { look: [0.12, 16.0, -12.6], yaw: -1.5, pitch: 1.2, dist: 49, fov: 50, blur: 34 }],
    ],
    { flow: true },
  );
  const camC = rig(
    [
      [Cc, { look: [0.2, 16.2, -12.6], yaw: 3, pitch: 1.5, dist: 58, fov: 50, blur: 30 }],
      [D, { look: [0.2, 16.2, -12.6], yaw: -2, pitch: 1.2, dist: 55, fov: 50, blur: 30 }],
    ],
    { flow: true },
  );
  const camD = rig(
    [
      [D, { look: [0, 16.4, -12.6], yaw: 0, pitch: 1.5, dist: 62, fov: 50, blur: 26 }],
      [E5, { look: [0, 16.4, -12.6], yaw: 0, pitch: 1.5, dist: 59, fov: 50, blur: 26 }],
    ],
    { flow: true },
  );
  // the operating panel with the emergency button, then a whip tilt up to its cable
  const camE = rig([
    [E5, { look: [10.6, 16.4, -9.7], yaw: -50, pitch: 4, dist: 22, fov: 50, blur: 0 }],
    [F - 0.5, { look: [10.6, 16.8, -9.7], yaw: -46, pitch: 4, dist: 21, fov: 50, blur: 0 }],
    [F, { look: [10.4, 27.5, -9.7], yaw: -44, pitch: 5, dist: 22, fov: 50, blur: 0, ease: MOVE.settle }],
  ]);
  // the roof: the cable runs along the rim to the junction box and on to the antenna
  const camF = rig(
    [
      [F, { look: [1.2, 30, -9], yaw: 8, pitch: 26, dist: 60, fov: 44, blur: 0 }],
      [G, { look: [2.0, 30.4, -9], yaw: 5, pitch: 25, dist: 56, fov: 44, blur: 0 }],
    ],
    { flow: true },
  );
  const camG = rig(
    [
      [G, { look: [2.4, 29.6, -9], yaw: 6, pitch: 25, dist: 52, fov: 44, blur: 0 }],
      [END, { look: [2.8, 29.2, -9], yaw: 2, pitch: 23, dist: 47, fov: 44, blur: 0 }],
    ],
    { flow: true },
  );

  // ---------------------------------------------------------------- the roof: cable, junction box, antenna
  const CAB = [
    [10.55, 25.4, -9.7],
    [10.55, 33.3, -9.7],
    [10.35, 34.7, -10.3],
    [9.5, 35.05, -11.5],
    [7.8, 35.05, -12.3],
    [4, 35.05, -12.3],
    [-2, 35.05, -12.3],
    [-8.4, 35.05, -12.3],
  ];
  const link = buildCable({ r: 0.09, n: 30, color: '#1a1c20' });
  link.userData.setPath([
    [-8.3, 35.05, -12.3],
    [-5, 35.05, -12.3],
    [-1, 35.05, -12.3],
    [1.7, 35.05, -12.3],
    [2.3, 35.5, -12.3],
    [2.3, 36.9, -12.3],
  ]);
  link.userData.plug.visible = false;
  link.traverse((o) => {
    o.userData.noShadow = true;
  });
  link.visible = false;
  ST.cabin.add(link);
  const ANT = [2.3, 37.8, -12.3]; // the panel of the outside antenna
  const AMP = [5.5, 35.6, -12.3];
  const DOME = [8.5, 34.2, -12.3];
  /** all = the whole booster (amplifier, dome); otherwise only the outside antenna on its mast. */
  const boosterParts = (all) => {
    ST.booster.visible = true;
    ST.booster.children.forEach((c, i) => (c.visible = all || i === 4 || i === 5));
  };
  const GREEN = [0.5, 1.1, 0.7];
  const AIR = [-30, 44, -12.3]; // the outside signal, seen above the roof

  function draw(t) {
    if (t < E5) {
      // inside the cabin, looking at the doors: open, closed, open, closed
      ST.begin();
      ST.zone('cabin');
      const k = doorK(t);
      ST.door(k);
      ST.indicator(1, 1);
      phoneUi(t);
      const out = [];
      gapWaves(out, t, k, { t0: tPintu - 0.6 });
      ST.waves.set(out);
      const cam = t < B ? camA(t) : t < Cc ? camB(t) : t < D ? camC(t) : camD(t);
      const off = t < B ? [1.05, -1.2, 10.6] : t < Cc ? [0.7, -0.72, 8.4] : t < D ? [1.05, -1.15, 10.4] : [-1.05, -1.25, 11];
      const ph = rel(cam, off[0], off[1], off[2]);
      ST.hold(M, ph, cam.pos);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: k, dust: 0.4 }));
    } else if (t < F) {
      // the emergency button: it does not need the radio
      ST.begin();
      ST.zone('cabin');
      ST.door(0);
      ST.indicator(1, 1);
      M.visible = false;
      ST.cab.visible = true;
      const kE = rise(t, tTombol - 0.1, 0.4);
      ST.cop(0, kE * (0.78 + 0.22 * Math.sin(t * 11)));
      const f = ST.fx(t, { door: 0, dust: 0.3 });
      // the call runs inside the panel and up its cable
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.9 + i / 4) % 1;
        const y = lerp(11.9, 33.2, u);
        f.sprites.push({ p: [y < 25.3 ? 10.96 : 10.42, y, -9.7], r: 0.16, col: [1.7, 1.05, 0.32], a: 0.95 * Math.sin(Math.PI * u) * kE, add: true });
      }
      draw3d(ST.root, camE(t), f);
    } else if (t < G) {
      // the roof: the cable leaves the cabin, the antenna outside has its own link
      ST.begin();
      ST.zone('cut');
      ST.door(0);
      M.visible = false;
      ST.cab.visible = true;
      ST.jbox.visible = true;
      link.visible = true;
      boosterParts(false);
      const out = [];
      emit(out, t, { c: AIR, a: A, b: Bv, t0: F - 3, speed: 8, gap: 3.2, n: 10, rMin: 2, rMax: 34.5, w: 0.3, col: WAVE.blue, alpha: 0.9, loop: true, rect: [-60, 35, 2.6, 60] });
      ST.waves.set(out);
      const f = ST.fx(t);
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.55 + i / 5) % 1;
        const p = ST.cab.userData.point(u);
        f.sprites.push({ p: [p[0] - 0.1, p[1] + 0.12, p[2] + 0.14], r: 0.2, col: [1.7, 1.05, 0.32], a: 0.9 * Math.sin(Math.PI * u), add: true });
      }
      draw3d(ST.root, camF(t), f);
    } else {
      // the booster: outside antenna, amplifier, dome under the roof; the phone can call again
      ST.begin();
      ST.zone('cut');
      ST.door(0);
      ST.cab.visible = true;
      ST.jbox.visible = true;
      boosterParts(true);
      const kIn = rise(t, tPenguat - 0.5, 0.9);
      const kCall = rise(t, tMenelepon - 1.5, 0.9);
      const cam = camG(t);
      // the phone floats in front of the cutaway: no service, then the booster brings the bars back
      const up = E.outCubic(prog(t, G + 0.05, G + 0.8));
      M.position.set(...rel(cam, -1.52, lerp(-4.3, -0.12, up), 10));
      faceCam(M, cam, { yaw: 9, pitch: -4 });
      const sec = Math.max(0, Math.floor(t - (tMenelepon - 1.4)));
      ST.ui({ bars: 4 * kCall, dbm: kCall > 0.2 ? -66 : null, status: kCall > 0.5 ? 'Sinyal kuat' : 'Tidak ada layanan', searching: kCall < 0.5 ? 1 : 0, phase: t * 0.8, battery: 0.72, call: kCall, card: kCall > 0.5 ? 'Panggilan aktif' : undefined, cardSub: kCall > 0.5 ? '00:' + String(sec).padStart(2, '0') : undefined });
      const out = [];
      emit(out, t, { c: AIR, a: A, b: Bv, t0: G - 3, speed: 8, gap: 3.2, n: 10, rMin: 2, rMax: 34.5, w: 0.3, col: WAVE.blue, alpha: 0.9, loop: true, rect: [-60, 35, 2.6, 60] });
      emit(out, t, { c: [DOME[0], DOME[1], -11.6], a: A, b: Bv, t0: tPenguat - 1.2, speed: 7, gap: 3.1, n: 8, rMin: 0.8, rMax: 30, w: 0.26, col: GREEN, alpha: 0.85 * kIn, loop: true, a0: Math.PI, a1: TAU, rect: [-10.7, 0.4, 10.7, 33.6] });
      ST.waves.set(out);
      const f = ST.fx(t);
      // antenna -> amplifier -> dome
      const runs = [
        [ANT, [2.3, 35.2, -12.3], [3.7, 35.0, -12.3]],
        [AMP, [7.3, 35.0, -12.3], DOME],
      ];
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
          const u = (t * 1.1 + i / 2 + j * 0.3) % 1;
          const [p0, p1, p2] = runs[j];
          const a = u < 0.5 ? p0 : p1;
          const b = u < 0.5 ? p1 : p2;
          const v = u < 0.5 ? u * 2 : u * 2 - 1;
          f.sprites.push({ p: [lerp(a[0], b[0], v), lerp(a[1], b[1], v) + 0.1, lerp(a[2], b[2], v) + 0.16], r: 0.2, col: j === 0 ? [0.5, 0.9, 1.6] : GREEN, a: 0.95 * Math.sin(Math.PI * u) * kIn, add: true });
        }
      draw3d(ST.root, cam, f);
    }
  }

  function over(t) {
    if (t < B) {
      const out = span(t, ch.start + 0.2, B);
      plate('PINTU TERBUKA', W / 2, 420, rise(t, tPintu - 0.1) * out, { align: 'center', size: 46 });
      const p = P(-4.4, 23, ZR);
      leader('CELAH PINTU', p.x, p.y, 190, 720, C.blue, rise(t, tCelah - 0.15) * out, { sub: 'JALUR MASUK SINYAL' });
      plate('GELOMBANG MASUK', 320, 1290, rise(t, tMasuk - 0.1) * out, { align: 'center', size: 44, fill: C.blue });
    } else if (t < Cc) {
      const out = span(t, B + 0.1, Cc);
      plate('SINYAL KEMBALI', 245, 440, rise(t, tNaik - 0.15) * out, { align: 'center', size: 48 });
      const k = rise(t, tTerhubung - 0.1, 0.4) * out;
      card(60, 1180, 400, 130, k, { fill: C.panel, accent: C.green });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ok(116, 1245, 34, k);
        disp('TERHUBUNG', 166, 1263, 42, C.white, { weight: 800 });
        ctx.restore();
      }
    } else if (t < D) {
      const out = span(t, Cc + 0.1, D);
      plate('PINTU MENUTUP', W / 2, 420, rise(t, tMenutup - 0.15) * out, { align: 'center', size: 46 });
      // the stopwatch: the bars are gone one second after they start to fall
      const k = rise(t, tFall - 0.15, 0.4) * out;
      card(70, 990, 440, 220, k, { fill: C.panel, accent: C.orange });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        const s = clamp(t - tFall, 0, 1).toFixed(1).replace('.', ',');
        bigNum(s, 110, 1150, 130, C.paper, { unit: 'DETIK', unitK: 0.24, unitColor: C.orange });
        mono('SEJAK PINTU MENUTUP', 110, 1182, 19, C.dim, { ls: 2 });
        ctx.restore();
      }
      plate('SINYAL HILANG', 320, 1300, rise(t, tHilang - 0.1, 0.4) * out, { align: 'center', size: 50, fill: C.red, color: C.white });
    } else if (t < E5) {
      const out = span(t, D + 0.1, E5);
      const on = doorK(t);
      plate('PINTU = SAKLAR', W / 2, 420, rise(t, tSaklar - 0.2) * out, { align: 'center', size: 52, fill: acc });
      const k = rise(t, tPintu2 - 0.3) * out;
      toggle(590, 1220, 320, on, on > 0.5 ? C.green : C.red, k);
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        const open = on > 0.5;
        disp(open ? 'PINTU TERBUKA' : 'PINTU TERTUTUP', 750, 1120, 40, C.paper, { align: 'center', weight: 800 });
        mono(open ? 'SINYAL MASUK' : 'SINYAL HILANG', 750, 1345, 24, open ? C.green : C.red, { align: 'center', ls: 3 });
        ctx.restore();
      }
    } else if (t < F) {
      const out = span(t, E5 + 0.1, F - 0.5);
      const p = P(10.8, 11.7, -9.7);
      pulse(p.x, p.y, t, tTombol, C.orange, { r0: 26, r1: 190, life: 0.8, lw: 6 });
      pulse(p.x, p.y, t, tTombol + 0.35, C.orange, { r0: 26, r1: 190, life: 0.8, lw: 6 });
      leader('TOMBOL DARURAT', p.x, p.y, 290, 1130, C.orange, rise(t, tTombol - 0.1) * out, { sub: 'TIDAK BUTUH SINYAL HP' });
      plate('TETAP BISA DIPAKAI', W / 2, 1290, rise(t, tDipakai - 0.1) * out, { align: 'center', size: 46 });
    } else if (t < G) {
      const out = span(t, F + 0.1, G);
      const p = P(-3.5, 35.05, -12.3);
      leader('KABEL', p.x, p.y, 230, 880, C.orange, rise(t, tKabel - 0.1) * out, { sub: 'DARI TOMBOL DARURAT' });
      const q = P(ANT[0], ANT[1] + 0.6, ANT[2]);
      leader('ANTENA LUAR', q.x, q.y, 740, 520, C.blue, rise(t, tAntena - 0.1) * out, { sub: 'JALUR SENDIRI' });
      plate('KABEL ATAU ANTENA SENDIRI', W / 2, 1300, rise(t, tKabel + 0.4) * out, { align: 'center', size: 42 });
    } else {
      const out = span(t, G + 0.1, END);
      const p = P(AMP[0], AMP[1] + 0.3, AMP[2]);
      leader('PENGUAT SINYAL', p.x, p.y, 730, 500, C.green, rise(t, tPenguat - 0.1) * out, { sub: 'ANTENA, PENGUAT, KABIN' });
      const k = rise(t, tMenelepon - 0.9, 0.4) * out;
      card(410, 1200, 635, 150, k, { fill: C.panel, accent: C.green });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ico('call', 485, 1275, 76, C.green, 7);
        disp('TETAP BISA MENELPON', 550, 1293, 42, C.white, { weight: 800 });
        ctx.restore();
      }
    }
  }
  return { draw, over };
}
