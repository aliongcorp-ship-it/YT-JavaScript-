// Chapter 5 — how a cable is repaired. The model of the sea again, now with a repair ship: a line
// goes down from its davit, the cable is lifted off the seabed, the damaged end is cut off, a new
// piece is spliced on and the cable goes back down. Three cards tell how long it takes: the three
// weeks before a ship sails, the ten days in Pakistan, and the 3,400 metres in Indonesia, where a
// satellite keeps the connection alive.
import { card } from './set.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE, TAU } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const B4 = s0('c5s4') - 0.35;
  const END = ch.end + 0.5;
  const tKapal = wt('c5s1', 'kapal');
  const tAngkat = wt('c5s1', 'mengangkat');
  const tPotong = wt('c5s1', 'memotong');
  const tSambung = wt('c5s1', 'menyambungkannya');
  const tRata = wt('c5s2', 'Rata-rata');
  const t3mg = wt('c5s2', '3 minggu');
  const tPakistan = wt('c5s3', 'Pakistan');
  const t18 = wt('c5s3', '18 November 2026');
  const t10 = wt('c5s3', '10 hari');
  const tIndonesia = wt('c5s4', 'Indonesia');
  const tGempa = wt('c5s4', 'gempa');
  const t3400 = wt('c5s4', '3.400 meter');
  const tAkses = wt('c5s4', 'akses');
  const RED = '#ff6b5e';
  const GREEN = '#7fd1a8';
  const CARD = [0.2, 0, 3.6];

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('ding', tKapal, { gain: 0.3 });
  K.ev('whoosh', tAngkat - 0.1, { gain: 0.4 });
  K.ev('click', tPotong, { gain: 0.5 });
  K.ev('thud', tPotong + 0.7, { gain: 0.3 });
  K.ev('chime', tSambung + 0.6, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tRata - 0.1, { gain: 0.4 });
  K.ev('pop', tPakistan - 0.1, { gain: 0.4 });
  K.ev('error', t18, { gain: 0.3 });
  K.ev('chime', t10, { gain: 0.35 });
  K.ev('pop', tIndonesia - 0.1, { gain: 0.4 });
  K.ev('thud', tGempa, { gain: 0.5 });
  K.ev('pop', t3400 - 0.1, { gain: 0.3 });
  K.ev('chime', tAkses, { gain: 0.35 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // the repair ship over the cable
    [0, { look: [0, 1.0, 0.6], yaw: 8, pitch: 11, dist: 13.4, fov: 30, blur: 0.4, focus: [0.2, 1.2, 0.6] }],
    [tAngkat - 0.2, { look: [0, 1.0, 0.6], yaw: 3, pitch: 11, dist: 13.0, fov: 30, blur: 0.4, focus: [0.2, 1.2, 0.6], ease: MOVE.drift }],
    // the cable at the davit
    [tAngkat + 1.2, { look: [0.1, 0.95, 0.7], yaw: -2, pitch: 12, dist: 12.2, fov: 30, blur: 0.4, focus: [0.3, 0.8, 0.85], ease: MOVE.glide }],
    [B2 - 0.2, { look: [0.1, 0.95, 0.7], yaw: -5, pitch: 12, dist: 12.0, fov: 30, blur: 0.4, focus: [0.3, 0.8, 0.85], ease: MOVE.drift }],
    // the three cards in front of the model: the camera cranes up, so that the card is below it
    [tRata - 0.1, { look: [0.2, 0.9, 1.0], yaw: 2, pitch: 24, dist: 16.5, fov: 30, blur: 0, ease: MOVE.glide }],
    [t3400 - 0.6, { look: [0.2, 0.9, 1.0], yaw: 4, pitch: 24, dist: 16.3, fov: 30, blur: 0, ease: MOVE.drift }],
    [t3400 + 0.2, { look: [0.2, 0.9, 1.0], yaw: 1, pitch: 24, dist: 16.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.2, 0.9, 1.0], yaw: -2, pitch: 24, dist: 16.0, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.zone('guard');
    ST.begin();
    const p = ST.props();
    const sea = p.sea;
    const seaAt = ST.REST.guard.sea;
    const shipAt = ST.REST.guard.ship;
    // ---- lift the cable, cut the damaged end off, splice a new piece on, lower it again
    const lift = E.inOutCubic(prog(t, tAngkat, tAngkat + 1.3)) * (1 - E.inOutCubic(prog(t, tSambung + 1.0, tSambung + 2.2)));
    const cut = E.inOutCubic(prog(t, tPotong, tPotong + 0.7));
    const piece = E.outCubic(prog(t, tSambung, tSambung + 0.9));
    sea.userData.cable({ lift, cut, piece, glow: piece * (0.7 + 0.3 * Math.sin(t * 4)), hex: GREEN });
    const dav = p.ship.userData.davit;
    const end = sea.userData.end();
    const lk = pop(t, tAngkat - 0.4, 0.4) * (1 - E.inCubic(prog(t, tSambung + 2.0, tSambung + 2.3)));
    if (lk > 0.12) {
      const ln = p.line;
      ln.visible = true;
      ln.userData.set([shipAt[0] + dav[0], shipAt[1] + dav[1] - 0.02, shipAt[2] + dav[2]], [seaAt[0] + end[0], seaAt[1] + end[1], seaAt[2] + end[2]]);
    }
    // ---- the satellite that keeps the connection alive
    const sk = E.outCubic(prog(t, tAkses, tAkses + 0.3));
    // the satellite is not there before: it pops up when it is named
    p.sat.visible = sk > 0.02;
    p.sat.scale.setScalar(Math.max(0.02, sk));
    p.sat.userData.lit(sk * (Math.sin(t * TAU * 1.4) > 0 ? 1 : 0.25), GREEN);
    const sprites = [];
    if (sk > 0.02) {
      const s = ST.REST.guard.sat;
      sprites.push(K.sprite([s[0], s[1] + 1.85, s[2]], 0.5, [0.1, 0.6, 0.3], 0.22 * sk, true));
    }
    // ---- how long it takes
    card(K, p.cards[0], t, tRata - 0.1, B3, { pos: CARD, yaw: -0.12, hex: acc, lit: t3mg });
    card(K, p.cards[1], t, tPakistan - 0.1, B4, { pos: CARD, yaw: -0.12, hex: GREEN, lit: t10 });
    card(K, p.cards[2], t, tIndonesia - 0.1, END, { pos: CARD, yaw: -0.12, hex: RED, lit: t3400 });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('BUTUH KAPAL KHUSUS', 0.5, tAngkat - 0.2, { icon: 'wrench' });
    P('KABEL DIANGKAT DARI DASAR LAUT', tAngkat - 0.1, tPotong - 0.2, { size: 40, icon: 'cable' });
    P('BAGIAN RUSAK DIPOTONG', tPotong - 0.1, tSambung - 0.2, { fill: C.red, icon: 'crack' });
    P('DISAMBUNG LAGI', tSambung - 0.1, B2 + 0.1, { fill: C.green, icon: 'check' });
    P('BUTUH BERMINGGU-MINGGU', B2 + 0.3, tRata - 0.2, { icon: 'clock' });
    P('KAPAL BARU BERLAYAR ±3 MINGGU', tRata - 0.1, B3 + 0.1, { size: 40, icon: 'calendar' });
    P('PAKISTAN · SEA-ME-WE 5', B3 + 0.3, t18 - 0.2, { icon: 'cable' });
    P('PUTUS 18 NOVEMBER 2026', t18 - 0.1, t10 - 0.2, { fill: C.red, icon: 'crack' });
    P('PULIH 10 HARI KEMUDIAN', t10 - 0.1, B4 + 0.1, { fill: C.green, icon: 'check' });
    P('INDONESIA · PALAPA RING', B4 + 0.3, tGempa - 0.2, { icon: 'cable' });
    P('RUSAK SETELAH GEMPA', tGempa - 0.1, t3400 - 0.2, { fill: C.red, icon: 'crack' });
    P('KEDALAMAN 3.400 METER', t3400 - 0.1, tAkses - 0.2, { icon: 'drop' });
    P('AKSES INTERNET DIJAGA SATELIT', tAkses - 0.1, END, { size: 40, icon: 'signal' });
  }

  return { draw, over };
}
