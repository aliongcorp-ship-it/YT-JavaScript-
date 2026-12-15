// Chapter 3 — why cables break. A model of the sea: the seabed with the cable on it, the surface of
// the water above with a cargo ship. The ship's anchor goes down, hooks the cable and is dragged
// along; the cable is tugged off the seabed and glows red where it is held. A card gives the share
// of faults that come from anchors and fishing gear. Then the whole model shakes as in an
// earthquake and the cable parts. Finally a grid of report tiles fills the desk: the number of
// faults a year.
import { card, tiles } from './set.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, lerp, draw3d, pill, MOVE } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const B4 = s0('c3s4') - 0.35;
  const END = ch.end + 0.5;
  const tTapi = wt('c3s1', 'tapi');
  const tKapal = wt('c3s1', 'kapal');
  const tJangkar = wt('c3s2', 'Jangkar');
  const tSeret = wt('c3s2', 'terseret');
  const tAlat = wt('c3s2', 'alat');
  const t80 = wt('c3s2', '80%');
  const tGempa = wt('c3s3', 'Gempa');
  const tTahun = wt('c3s4', 'tahun');
  const t150 = wt('c3s4', '150–200');
  const RED = '#ff6b5e';
  // the card stands in front of the model
  const CARD = [0.15, 0, 3.6];
  // the anchor: it appears at the davit, goes down, is dragged along, and is hauled up again
  const tA = tKapal - 0.3;
  const tLand = tJangkar + 0.7;
  const tDragEnd = tSeret + 1.1;
  const tUp = t80 - 0.9;
  const tSnap = tGempa + 0.5;

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('pop', tA, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('thud', tLand, { gain: 0.45 });
  K.ev('error', tDragEnd - 0.2, { gain: 0.3 });
  K.ev('pop', t80 - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('thud', tGempa + 0.05, { gain: 0.6 });
  K.ev('error', tSnap, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 12; i++) K.ev('tick', tTahun - 0.2 + i * 0.15, { gain: 0.22 });
  K.ev('pop', t150 - 0.1, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // the model of the sea
    [0, { look: [0.1, 0.95, 0.6], yaw: 9, pitch: 12, dist: 12.8, fov: 30, blur: 0.4, focus: [0, 1.0, 0.6] }],
    [tKapal, { look: [0.1, 0.95, 0.6], yaw: 4, pitch: 12, dist: 12.4, fov: 30, blur: 0.4, focus: [0, 1.0, 0.6], ease: MOVE.drift }],
    // the anchor on the cable
    [tJangkar + 0.3, { look: [0, 0.85, 0.7], yaw: -3, pitch: 13, dist: 11.6, fov: 30, blur: 0.4, focus: [0.1, 0.6, 0.85], ease: MOVE.glide }],
    [tUp, { look: [0, 0.85, 0.7], yaw: -6, pitch: 13, dist: 11.4, fov: 30, blur: 0.4, focus: [0.1, 0.6, 0.85], ease: MOVE.drift }],
    // the card
    // the card in front of the model: the camera cranes up, so that the card is below the model
    [t80 + 0.2, { look: [0.15, 0.9, 1.0], yaw: 2, pitch: 24, dist: 16.5, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3 - 0.2, { look: [0.15, 0.9, 1.0], yaw: 5, pitch: 24, dist: 16.3, fov: 30, blur: 0, ease: MOVE.drift }],
    // the earthquake: a little closer
    [tGempa + 0.1, { look: [0.15, 0.9, 1.0], yaw: 0, pitch: 24, dist: 15.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4 - 0.5, { look: [0.15, 0.9, 1.0], yaw: -2, pitch: 24, dist: 15.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the tiles of the reports
    [tTahun + 0.1, { look: [4.6, 0.5, 0.9], yaw: 0, pitch: 24, dist: 14.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [4.6, 0.5, 0.9], yaw: -2, pitch: 24, dist: 13.9, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.zone('scale');
    ST.begin();
    const p = ST.props();
    const sea = p.sea;
    const seaAt = ST.REST.scale.sea;
    const shipAt = ST.REST.scale.ship;
    // ---- the anchor drags the cable; later the earthquake breaks it
    const drag = E.inOutCubic(prog(t, tSeret, tDragEnd));
    const up = E.inOutCubic(prog(t, tUp, tUp + 0.8));
    const quake = t > tGempa ? Math.exp(-(t - tGempa) * 1.5) : 0;
    const snap = E.outCubic(prog(t, tSnap, tSnap + 0.25));
    const lift = Math.max(0.4 * drag * (1 - E.inOutCubic(prog(t, tUp, tUp + 0.5))), 0.12 * quake * Math.abs(Math.sin(t * 31)));
    sea.userData.cable({ lift, cut: snap });
    const shakeX = 0.05 * quake * Math.sin(t * 43);
    const shakeY = 0.012 * quake * Math.sin(t * 57);
    sea.position.set(seaAt[0] + shakeX, seaAt[1] + shakeY, seaAt[2]);
    const shipX = shipAt[0] + 0.3 * drag + shakeX;
    p.ship.position.set(shipX, shipAt[1] + shakeY, shipAt[2]);
    const dav = p.ship.userData.davit;
    const tip = [shipX + dav[0], shipAt[1] + dav[1] + shakeY, shipAt[2] + dav[2]];
    const end = sea.userData.end();
    const onCable = [seaAt[0] + end[0] + shakeX, seaAt[1] + end[1] + 0.67 + shakeY, seaAt[2] + end[2]];
    const hang = [tip[0], tip[1] - 0.55, tip[2] + 0.12];
    // hauled back on board it shrinks away, instead of dangling under the water
    const ak = pop(t, tA, 0.42) * (1 - E.inCubic(prog(t, B3, B3 + 0.3))) * (1 - up);
    if (ak > 0.12) {
      const a = p.anchor;
      const k = E.inOutCubic(prog(t, tJangkar, tLand)) * (1 - up);
      a.visible = true;
      a.position.set(lerp(hang[0], onCable[0], k), lerp(hang[1], onCable[1], k), lerp(hang[2], onCable[2], k));
      a.rotation.set(0, 0, 0.28 * drag * (1 - up));
      a.scale.setScalar(ak);
      const ln = p.line;
      ln.visible = true;
      ln.userData.set([tip[0], tip[1] - 0.02, tip[2]], [a.position.x, a.position.y + 0.03, a.position.z]);
    }
    // ---- red where the cable is held, and at the break
    const sprites = [];
    const warn = Math.max(drag * (1 - up), snap);
    if (warn > 0.02) {
      const mid = sea.userData.mid();
      sprites.push(K.sprite([seaAt[0] + mid[0] + shakeX, seaAt[1] + mid[1] + shakeY, seaAt[2] + mid[2]], 0.5, [0.9, 0.12, 0.08], 0.3 * warn * (0.8 + 0.2 * Math.sin(t * 9)), true));
    }
    // ---- the share of faults from anchors and fishing gear
    card(K, p.cards[0], t, t80 - 0.1, B3, { pos: CARD, yaw: 0, hex: RED, lit: t80 + 0.3 });
    // ---- the faults of a year: a grid of reports
    p.tiles.position.set(...ST.REST.scale.tiles);
    tiles(K, p, t, { t0: tTahun - 0.2, dt: 0.045 });
    card(K, p.cards[1], t, t150 - 0.1, END, { pos: [4.6, 0, -0.75], yaw: 0, hex: acc, lit: t150 + 0.3 });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('KABEL TERLIHAT RAPUH', 0.5, tTapi - 0.2, { icon: 'crack' });
    P('GANGGUAN DATANG DARI KAPAL', tTapi - 0.1, B2 + 0.1, { icon: 'box' });
    P('JANGKAR TERSERET', B2 + 0.3, tAlat - 0.2, { fill: C.red, icon: 'bang' });
    P('ALAT TANGKAP IKAN', tAlat - 0.1, t80 - 0.2, { fill: C.red, icon: 'drop' });
    P('±80% DARI SEMUA GANGGUAN', t80 - 0.1, B3 + 0.1, { fill: C.red, icon: 'bang' });
    P('GEMPA & ARUS DASAR LAUT', B3 + 0.3, B4 + 0.1, { icon: 'crack' });
    P('150–200 GANGGUAN PER TAHUN', B4 + 0.3, END, { icon: 'calendar' });
  }

  return { draw, over };
}
