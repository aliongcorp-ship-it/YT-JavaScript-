// Chapter 1 — the hook. The phone on its dock shows the "Memori hampir penuh" dialog while the
// storage gauge on the left fills up and turns red; then it relaxes: the phone is not necessarily
// broken. Five boxes of causes pile up in front of the phone and a bin slides in: the files can be
// cleaned in minutes. Six numbered crates line up, the photos stay beside them, and the last crate
// turns its back on us with a question mark.
import { POS, boxPos, cratePos } from './set.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, pop, draw3d, pill, mixHex, MOVE, sprite } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const END = ch.end + 0.5;
  const tPenuh = wt('c1s1', 'penuh');
  const tTenang = wt('c1s1', 'Tenang');
  const tBelum = wt('c1s1', 'belum');
  const tRusak = wt('c1s1', 'rusak');
  const tFile = wt('c1s2', 'file');
  const tBersihkan = wt('c1s2', 'bersihkan');
  const tMenit = wt('c1s2', 'menit');
  const tEnam = wt('c1s3', 'enam');
  const tMengosongkan = wt('c1s3', 'mengosongkan');
  const tTanpa = wt('c1s3', 'tanpa');
  const tFoto = wt('c1s3', 'foto');
  const tVideo = wt('c1s3', 'video');
  const tPenting = wt('c1s3', 'penting');
  const tPenyebab = wt('c1s4', 'penyebab');
  const tTerakhir = wt('c1s4', 'terakhir');
  const tTerlupakan = wt('c1s4', 'terlupakan');
  const BOXES = Array.from({ length: 5 }, (_, i) => tFile - 0.25 + i * 0.14);
  const CRATES = Array.from({ length: 6 }, (_, i) => tEnam + i * 0.13);
  const PHOTOS = [tFoto - 0.25, tVideo - 0.25];
  const FLIP0 = tTerakhir - 0.5;
  const LAND = tTerakhir + 0.45;
  const TP6 = cratePos(5);
  const RED = '#ff6b5e';
  const GREEN = '#7fd1a8';

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('error', tPenuh - 0.05, { gain: 0.45 });
  K.ev('chime', tTenang - 0.1, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  for (const t0 of BOXES) K.ev('pop', t0 - 0.05, { gain: 0.4 });
  K.ev('whoosh', tBersihkan - 0.45, { gain: 0.45 });
  K.ev('tick', tMenit - 0.1, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (const t0 of CRATES) K.ev('pop', t0 - 0.05, { gain: 0.45 });
  for (const t0 of PHOTOS) K.ev('pop', t0 - 0.05, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('whoosh', FLIP0, { gain: 0.45 });
  K.ev('thud', LAND - 0.05, { gain: 0.4 });
  K.ev('chime', tTerlupakan - 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0.1, 1.6, 0.3], yaw: -12, pitch: 9, dist: 14.6, fov: 30, blur: 0 }],
    [tTenang + 0.6, { look: [0.0, 1.55, 0.3], yaw: -4, pitch: 8, dist: 12.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [0.0, 1.55, 0.3], yaw: -1, pitch: 8, dist: 12.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the boxes pile up in front of the phone and the bin comes in on the right
    [tBersihkan + 0.4, { look: [0.1, 1.3, 0.5], yaw: 5, pitch: 11, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.1, 1.3, 0.5], yaw: 7, pitch: 11, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the row of crates, the photos on the left
    [B3 + 1.5, { look: [-0.15, 1.0, 0.5], yaw: 0, pitch: 18, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [-0.15, 1.0, 0.5], yaw: -3, pitch: 18, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // macro: the sixth crate with its back to us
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
    // ---- the gauge: it fills up and turns red, then relaxes; it steps aside for the photos
    const up = E.inOutCubic(prog(t, 0.3, tPenuh + 0.45));
    const calm = E.inOutCubic(prog(t, tTenang - 0.1, tTenang + 0.8));
    const out = E.inCubic(prog(t, B3 + 0.1, B3 + 0.7));
    p.gauge.visible = out < 0.999;
    p.gauge.position.set(POS.gauge[0] - 3.4 * out, 0, POS.gauge[2]);
    p.gauge.userData.set(lerp(lerp(0.5, 0.96, up), 0.6, calm), mixHex(mixHex('#ffc857', RED, E.inOutCubic(prog(t, tPenuh - 0.1, tPenuh + 0.4))), GREEN, calm));
    // ---- the screen: the warning turns from red to amber
    ST.screens(ph, t, [[tTenang - 0.15, { mode: 'full', used: 0.8 }]], { mode: 'full' }, 0.35);
    // ---- five boxes of causes pile up, then make room for the six crates
    p.boxes.forEach((b, i) => {
      const k = pop(t, BOXES[i], 0.42) * (1 - E.inCubic(prog(t, B3 + 0.05 + i * 0.04, B3 + 0.4 + i * 0.04)));
      if (k <= 0) return;
      const tp = boxPos(i);
      b.visible = true;
      b.position.set(tp[0], (1 - Math.min(1, k)) * 0.5, tp[2]);
      b.rotation.set(0, -tp[0] * 0.12, 0);
      b.scale.setScalar(Math.max(0.001, k));
      b.userData.lit(E.outCubic(prog(t, tBersihkan - 0.2 + i * 0.1, tBersihkan + 0.1 + i * 0.1)), acc);
    });
    // ---- the bin: the files can be cleaned
    const binK = E.outCubic(prog(t, tBersihkan - 0.45, tBersihkan + 0.2)) * (1 - E.inCubic(prog(t, B3 + 0.1, B3 + 0.7)));
    if (binK > 0.001) {
      p.bin.visible = true;
      p.bin.position.set(POS.bin[0] + (1 - binK) * 3.4, 0, POS.bin[2]);
    }
    // ---- six crates pop up in a row
    p.crates.forEach((tk, i) => {
      const k = pop(t, CRATES[i], 0.42);
      if (k <= 0) return;
      const tp = cratePos(i);
      tk.visible = true;
      tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5, tp[2]);
      tk.rotation.set(0, -tp[0] * 0.12, 0);
      tk.scale.setScalar(Math.max(0.001, k));
      tk.userData.lit(E.outCubic(prog(t, CRATES[i], CRATES[i] + 0.3)), acc);
    });
    // ---- the photos that stay
    [
      [-1.45, 0.95, 0.22],
      [-1.12, 0.5, 0.1],
    ].forEach(([x, z, ry], i) => {
      const k = pop(t, PHOTOS[i], 0.42);
      if (k <= 0) return;
      const q = p.prints[i * 2];
      q.visible = true;
      q.position.set(x, 0.21 + (1 - Math.min(1, k)) * 0.4, z);
      q.rotation.set(-0.24, ry, 0);
      q.scale.setScalar(Math.max(0.001, k));
    });
    // ---- the sixth turns its back on us
    const c6 = p.crates[5];
    if (c6.visible) {
      const fk = E.inOutCubic(prog(t, FLIP0, LAND));
      c6.rotation.y = -TP6[0] * 0.12 + fk * Math.PI;
      c6.position.y = Math.sin(fk * Math.PI) * 0.5;
      c6.userData.lit(1, mixHex(acc, C.red, E.inOutCubic(prog(t, tTerlupakan - 0.1, tTerlupakan + 0.3))));
    }
    const motes = t > B4 + 0.6 ? MOTES.map((m) => sprite([m.x + Math.sin(t * 0.5 + m.ph) * 0.08, m.y + Math.cos(t * 0.4 + m.ph) * 0.06, m.z], m.r, [1, 0.86, 0.62], 0.5, true)) : [];
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites: motes }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('MEMORI PENUH?', 0.5, tTenang - 0.2, { fill: C.red, icon: 'bang' });
    P('TENANG', tTenang - 0.1, tBelum - 0.2, { fill: C.green });
    P('BELUM TENTU RUSAK', tBelum - 0.15, B2 + 0.1, { fill: C.green, ok: true });
    // the causes
    P('FILE MENUMPUK DIAM-DIAM', B2 + 0.3, tBersihkan - 0.2, { size: 40, icon: 'layers' });
    P('BISA DIBERSIHKAN SENDIRI', tBersihkan - 0.1, tMenit - 0.45, { size: 40, icon: 'trash' });
    P('HITUNGAN MENIT', tMenit - 0.35, B3 + 0.1, { icon: 'clock' });
    // six ways
    P('6 CARA MUDAH', tEnam - 0.3, tMengosongkan - 0.2);
    P('KOSONGKAN RUANG', tMengosongkan - 0.1, tTanpa - 0.2);
    P('TANPA HAPUS FOTO & VIDEO', tTanpa - 0.1, tPenting - 0.2, { size: 38, icon: 'photo' });
    P('YANG PENTING', tPenting - 0.1, B4 + 0.1, { ok: true });
    // the last one
    P('SIMAK SAMPAI AKHIR', B4 + 0.3, tPenyebab - 0.25);
    P('PENYEBAB TERAKHIR', tPenyebab - 0.2, tTerlupakan - 0.15);
    P('SERING TERLUPAKAN', tTerlupakan - 0.1, END, { fill: C.red, icon: 'bell' });
  }

  return { draw, over };
}
