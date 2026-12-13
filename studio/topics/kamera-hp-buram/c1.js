// Chapter 1 — the hook. The phone stands on its tripod and the viewfinder hunts for focus without
// finding it; the print on the easel is blurry too. Then the good news: for a moment the picture
// snaps sharp. A sand timer turns over: a few minutes are enough. Six lens caps line up in front of
// the phone, and the last one turns its back on us: the step nobody remembers.
import { POS, capPos } from './set.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, pop, draw3d, plate, badge, ban, ok, mixHex, MOVE, sprite } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const END = ch.end + 0.5;
  const tBuram = wt('c1s1', 'buram');
  const tKabar = wt('c1s1', 'kabar');
  const tBelum = wt('c1s1', 'belum');
  const tRusak = wt('c1s1', 'rusak');
  const tSepele = wt('c1s2', 'sepele');
  const tMenit = wt('c1s2', 'menit');
  const tEnam = wt('c1s3', 'enam');
  const tTajam = wt('c1s3', 'tajam');
  const tTanpa1 = wt('c1s3', 'tanpa');
  const tTanpa2 = wt('c1s3', 'tanpa', 1);
  const tTerakhir = wt('c1s4', 'terakhir');
  const tTerlupakan = wt('c1s4', 'terlupakan');
  const NAMES = Array.from({ length: 6 }, (_, i) => tEnam + i * 0.13);
  const FLIP0 = tTerakhir - 0.5;
  const LAND = tTerakhir + 0.45;
  const TP6 = capPos(5);

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('error', tBuram - 0.05, { gain: 0.45 });
  K.ev('chime', tKabar - 0.1, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('click', tSepele - 0.3, { gain: 0.45 });
  K.ev('tick', tMenit - 0.1, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (const t0 of NAMES) K.ev('pop', t0 - 0.05, { gain: 0.45 });
  K.ev('error', tTanpa1 + 0.2, { gain: 0.35 });
  K.ev('error', tTanpa2 + 0.2, { gain: 0.35 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('whoosh', FLIP0, { gain: 0.45 });
  K.ev('thud', LAND - 0.05, { gain: 0.4 });
  K.ev('chime', tTerlupakan - 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0.1, 1.7, 0.3], yaw: -12, pitch: 9, dist: 15.4, fov: 30, blur: 0 }],
    [tBuram + 0.5, { look: [-0.05, 1.66, 0.3], yaw: -4, pitch: 8, dist: 12.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [-0.05, 1.66, 0.3], yaw: -1, pitch: 8, dist: 12.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // the sand timer comes in on the right
    [tSepele + 0.3, { look: [0.3, 1.6, 0.3], yaw: 6, pitch: 9, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.3, 1.6, 0.3], yaw: 8, pitch: 9, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the row of caps in front of the phone
    [B3 + 1.5, { look: [0, 1.0, 0.5], yaw: 0, pitch: 20, dist: 13.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0, 1.0, 0.5], yaw: -3, pitch: 20, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // macro: the sixth cap with its back to us
    [tTerakhir + 0.2, { look: [TP6[0], 0.3, TP6[2]], yaw: 16, pitch: 4, dist: 4.2, fov: 30, blur: 2.4, focus: [TP6[0], 0.22, TP6[2]], ease: MOVE.push }],
    [END, { look: [TP6[0], 0.3, TP6[2]], yaw: 21, pitch: 4, dist: 3.9, fov: 30, blur: 2.4, focus: [TP6[0], 0.22, TP6[2]], ease: MOVE.drift }],
  ]);

  // dust in the air of the macro shot
  const MOTES = Array.from({ length: 18 }, (_, i) => {
    const a = i * 2.399;
    return { x: TP6[0] + Math.cos(a) * (0.5 + (i % 5) * 0.28), y: 0.25 + ((i * 37) % 11) * 0.11, z: TP6[2] - 0.3 - ((i * 53) % 7) * 0.3, r: 0.014 + (i % 4) * 0.008, ph: i * 1.7 };
  });

  function draw(t) {
    ST.begin();
    ST.zone('hook');
    const p = ST.props();
    const ph = p.phone;
    // ---- the viewfinder hunts, then finds focus for a moment
    const HUNT = { mode: 'view', blur: 0.62 + 0.3 * Math.sin(t * 2.3) * Math.sin(t * 0.9 + 1), fk: 1, ph: t };
    const LOCK = { mode: 'view', blur: 0.03, fk: 2, sx: 180, sy: 330 };
    const BAD = { mode: 'photo', blur: 0.85, note: 'FOTO BURAM' };
    ST.screens(ph, t, [[tKabar - 0.15, LOCK], [B2 + 0.1, BAD], [B3 + 0.1, LOCK]], HUNT, 0.35);
    // ---- the sand timer: a few minutes are enough
    const tm = E.outCubic(prog(t, B2 + 0.15, B2 + 0.8)) * (1 - E.inCubic(prog(t, B3 + 0.05, B3 + 0.6)));
    p.vase.visible = tm <= 0.001 && t < B4;
    if (tm > 0.001) {
      const fk = E.inOutCubic(prog(t, tSepele - 0.25, tSepele + 0.55));
      p.timer.visible = true;
      p.timer.position.set(POS.timer[0] + (1 - tm) * 2.6, Math.sin(fk * Math.PI) * 0.45, POS.timer[2]);
      p.timer.userData.spin.rotation.z = fk * Math.PI;
    }
    // ---- six caps pop up in a row
    p.caps.forEach((tk, i) => {
      const k = pop(t, NAMES[i], 0.42);
      if (k <= 0) return;
      const tp = capPos(i);
      tk.visible = true;
      tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5, tp[2]);
      tk.rotation.set(-0.22, -tp[0] * 0.1, 0);
      tk.scale.setScalar(Math.max(0.001, k));
      tk.userData.lit(E.outCubic(prog(t, NAMES[i], NAMES[i] + 0.3)), acc);
    });
    // ---- the sixth turns its back on us
    const c6 = p.caps[5];
    if (c6.visible) {
      const fk = E.inOutCubic(prog(t, FLIP0, LAND));
      c6.rotation.y = -TP6[0] * 0.1 + fk * Math.PI;
      c6.position.y = Math.sin(fk * Math.PI) * 0.5;
      c6.userData.lit(1, mixHex(acc, C.red, E.inOutCubic(prog(t, tTerlupakan - 0.1, tTerlupakan + 0.3))));
    }
    const motes = t > B4 + 0.6 ? MOTES.map((m) => sprite([m.x + Math.sin(t * 0.5 + m.ph) * 0.08, m.y + Math.cos(t * 0.4 + m.ph) * 0.06, m.z], m.r, [1, 0.86, 0.62], 0.5, true)) : [];
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites: motes }));
  }

  function over(t) {
    plate('FOTO BURAM?', W / 2, 392, rise(t, 0.5) * span(t, 0.5, tKabar - 0.2), { align: 'center', size: 44, fill: C.red });
    plate('KABAR BAIKNYA', W / 2, 392, rise(t, tKabar - 0.1) * span(t, tKabar - 0.1, tBelum - 0.2), { align: 'center', size: 44, fill: C.green });
    const o1 = span(t, tBelum - 0.15, B2 + 0.1);
    plate('BELUM TENTU RUSAK', W / 2, 392, rise(t, tBelum - 0.15) * o1, { align: 'center', size: 44, fill: C.green });
    ok(W / 2, 500, 38, rise(t, tRusak - 0.2, 0.45) * o1);
    // a few minutes
    plate('PENYEBABNYA SEPELE', W / 2, 392, rise(t, B2 + 0.3) * span(t, B2 + 0.3, tSepele + 0.55), { align: 'center', size: 42, fill: acc });
    plate('BISA DIATASI SENDIRI', W / 2, 392, rise(t, tSepele + 0.65) * span(t, tSepele + 0.65, tMenit - 0.45), { align: 'center', size: 42, fill: acc });
    const o2 = span(t, tMenit - 0.35, B3 + 0.1);
    plate('HITUNGAN MENIT', W / 2, 392, rise(t, tMenit - 0.35) * o2, { align: 'center', size: 44, fill: acc });
    badge('clock', W / 2, 500, 40, rise(t, tMenit - 0.2, 0.45) * o2, acc);
    // six ways
    plate('6 CARA MUDAH', W / 2, 392, rise(t, tEnam - 0.3) * span(t, tEnam - 0.3, tTajam - 0.2), { align: 'center', size: 44, fill: acc });
    plate('FOTO LEBIH TAJAM', W / 2, 392, rise(t, tTajam - 0.1) * span(t, tTajam - 0.1, tTanpa1 - 0.2), { align: 'center', size: 44, fill: acc });
    const o3a = span(t, tTanpa1 - 0.1, tTanpa2 - 0.2);
    plate('TANPA APLIKASI TAMBAHAN', W / 2, 392, rise(t, tTanpa1 - 0.1) * o3a, { align: 'center', size: 38, fill: acc });
    badge('grid', W / 2, 500, 38, rise(t, tTanpa1, 0.45) * o3a, acc);
    ban(W / 2, 500, 46, rise(t, tTanpa1 + 0.25, 0.45) * o3a);
    const o3b = span(t, tTanpa2 - 0.1, B4 + 0.1);
    plate('TANPA KE SERVIS', W / 2, 392, rise(t, tTanpa2 - 0.1) * o3b, { align: 'center', size: 44, fill: acc });
    badge('wrench', W / 2, 500, 38, rise(t, tTanpa2, 0.45) * o3b, acc);
    ban(W / 2, 500, 46, rise(t, tTanpa2 + 0.25, 0.45) * o3b);
    // the last one
    plate('SIMAK SAMPAI AKHIR', W / 2, 392, rise(t, B4 + 0.3) * span(t, B4 + 0.3, tTerakhir - 0.25), { align: 'center', size: 44, fill: acc });
    plate('CARA TERAKHIR', W / 2, 392, rise(t, tTerakhir - 0.2) * span(t, tTerakhir - 0.2, tTerlupakan - 0.15), { align: 'center', size: 44, fill: acc });
    const o5 = span(t, tTerlupakan - 0.1, END);
    plate('SERING TERLUPAKAN', W / 2, 392, rise(t, tTerlupakan - 0.1) * o5, { align: 'center', size: 44, fill: C.red });
    badge('bell', W / 2, 500, 40, rise(t, tTerlupakan, 0.45) * o5, C.red);
  }

  return { draw, over };
}
