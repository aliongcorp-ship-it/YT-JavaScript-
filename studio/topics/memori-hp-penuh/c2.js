// Chapter 2 — the causes. The five boxes of causes stand in front of the phone and each lights up
// when it is named. Macro on the 4K card: one minute of video eats hundreds of megabytes. The phone
// shows the chat media that is saved automatically, then the cache cubes pile up on the bench, the
// duplicates and the folder of downloads arrive, and the gauge climbs to the red while the camera
// orbits the row: the system data is the biggest part and cannot be deleted.
import { POS, boxPos } from './set.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, kf, rise, span, rig, pop, draw3d, pill, ban, mixHex, MOVE } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const B1 = s0('c2s1') - 0.35;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const B5 = s0('c2s5') - 0.35;
  const END = ch.end + 0.5;
  const tFoto = wt('c2s1', 'foto');
  const tResolusi = wt('c2s1', 'beresolusi');
  const tSatu = wt('c2s1', 'Satu');
  const tRatusan = wt('c2s1', 'ratusan');
  const tMedia = wt('c2s2', 'media');
  const tFoto2 = wt('c2s2', 'Foto');
  const tVideo2 = wt('c2s2', 'video');
  const tStiker = wt('c2s2', 'stiker');
  const tPernah = wt('c2s2', 'pernah');
  const tOtomatis = wt('c2s2', 'otomatis');
  const tTersimpan = wt('c2s2', 'tersimpan');
  const tGaleri = wt('c2s2', 'galeri');
  const tCache = wt('c2s3', 'Cache');
  const tData = wt('c2s3', 'Data');
  const tMempercepat = wt('c2s3', 'mempercepat');
  const tTapi = wt('c2s3', 'tapi');
  const tLama = wt('c2s3', 'lama-lama');
  const tFile = wt('c2s4', 'File');
  const tGanda = wt('c2s4', 'ganda');
  const tUnduhan = wt('c2s4', 'unduhan');
  const tTerlupakan = wt('c2s4', 'terlupakan');
  const tSistem = wt('c2s5', 'sistem');
  const tKategori = wt('c2s5', 'Kategori');
  const tTerlihat = wt('c2s5', 'terlihat');
  const tBesar = wt('c2s5', 'besar');
  const tSebagiannya = wt('c2s5', 'sebagiannya');
  // when each cause is named
  const T0 = [tFoto - 0.1, tMedia - 0.1, tCache - 0.1, tFile - 0.1, tSistem - 0.1];
  // the cache cubes fall one by one
  const CUBES = Array.from({ length: 8 }, (_, i) => tCache + 0.05 + i * 0.6);
  const PILE = [
    [1.0, 0.055, 0.95],
    [1.14, 0.055, 0.86],
    [1.28, 0.055, 0.97],
    [1.42, 0.055, 0.88],
    [1.07, 0.055, 1.1],
    [1.21, 0.165, 0.92],
    [1.35, 0.165, 0.9],
    [1.28, 0.275, 0.92],
  ];
  const SYS = boxPos(4);

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  for (let i = 0; i < 5; i++) K.ev('pop', ch.start + 0.25 + i * 0.1, { gain: 0.35 });
  for (const t0 of T0) K.ev('tick', t0 + 0.05, { gain: 0.45 });
  K.ev('whoosh', tSatu - 0.55, { gain: 0.45 });
  K.ev('error', tRatusan - 0.05, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  for (const t0 of [tFoto2 - 0.2, tVideo2 - 0.2, tStiker - 0.2]) K.ev('pop', t0, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (const t0 of CUBES) K.ev('keypop', t0 + 0.48, { gain: 0.4 });
  K.ev('error', tLama + 0.2, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('pop', tGanda - 0.25, { gain: 0.4 });
  K.ev('pop', tGanda - 0.09, { gain: 0.4 });
  K.ev('whoosh', tUnduhan - 0.4, { gain: 0.45 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('error', tBesar - 0.05, { gain: 0.45 });
  K.ev('error', tSebagiannya + 0.3, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.1, 1.35, 0.5], yaw: -10, pitch: 12, dist: 13.6, fov: 30, blur: 0 }],
    [B1 + 1.2, { look: [0.1, 1.35, 0.5], yaw: -6, pitch: 12, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // macro: the 4K card
    [tSatu + 0.3, { look: [1.25, 0.62, 0.7], yaw: -8, pitch: 6, dist: 4.6, fov: 30, blur: 2.0, focus: [1.25, 0.6, 0.75], ease: MOVE.push }],
    [B2, { look: [1.25, 0.62, 0.7], yaw: -4, pitch: 6, dist: 4.3, fov: 30, blur: 2.0, focus: [1.25, 0.6, 0.75], ease: MOVE.drift }],
    // the chat media
    [B2 + 1.3, { look: [0.35, 1.3, 0.4], yaw: -12, pitch: 9, dist: 11.0, fov: 30, blur: 0.8, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [B3, { look: [0.35, 1.3, 0.4], yaw: -6, pitch: 9, dist: 10.6, fov: 30, blur: 0.8, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // the cache piles up
    [B3 + 1.3, { look: [0.45, 1.0, 0.5], yaw: 8, pitch: 14, dist: 10.4, fov: 30, blur: 0.6, focus: [1.2, 0.3, 0.9], ease: MOVE.glide }],
    [B4, { look: [0.45, 1.0, 0.5], yaw: 12, pitch: 14, dist: 10.1, fov: 30, blur: 0.6, focus: [1.2, 0.3, 0.9], ease: MOVE.drift }],
    // the duplicates and the folder of downloads
    [B4 + 1.3, { look: [0.95, 0.55, 0.9], yaw: 6, pitch: 16, dist: 6.6, fov: 30, blur: 1.4, focus: [1.1, 0.2, 0.9], ease: MOVE.glide }],
    [B5, { look: [0.95, 0.55, 0.9], yaw: 10, pitch: 16, dist: 6.2, fov: 30, blur: 1.4, focus: [1.1, 0.2, 0.9], ease: MOVE.drift }],
    // the system: a slow orbit around the row
    [B5 + 1.4, { look: [0, 1.05, 0.6], yaw: -14, pitch: 15, dist: 12.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0, 1.05, 0.6], yaw: 12, pitch: 15, dist: 12.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('cause');
    const p = ST.props();
    const ph = p.phone;
    // ---- the five boxes; the cause being named is lit, the ones before it stay dim
    p.boxes.forEach((b, i) => {
      const k = pop(t, ch.start + 0.25 + i * 0.1, 0.42);
      if (k <= 0) return;
      const tp = boxPos(i);
      b.visible = true;
      b.position.set(tp[0], (1 - Math.min(1, k)) * 0.5, tp[2]);
      b.rotation.set(0, -tp[0] * 0.12, 0);
      b.scale.setScalar(Math.max(0.001, k));
      const on = E.outCubic(prog(t, T0[i], T0[i] + 0.3));
      const off = i < 4 ? E.inOutCubic(prog(t, T0[i + 1], T0[i + 1] + 0.3)) : 0;
      b.userData.lit(on * (1 - 0.7 * off), i === 4 ? mixHex(acc, C.red, E.inOutCubic(prog(t, tBesar - 0.1, tBesar + 0.3))) : acc);
    });
    // ---- the gauge climbs with every cause
    const gIn = E.outCubic(prog(t, ch.start + 0.2, ch.start + 1.0));
    p.gauge.visible = gIn > 0.001;
    p.gauge.position.set(POS.gauge[0] - (1 - gIn) * 3.4, 0, POS.gauge[2]);
    p.gauge.userData.set(
      kf(t, [
        [tFoto, 0.55],
        [tMedia, 0.62],
        [tCache, 0.7],
        [tFile, 0.78],
        [tSistem, 0.86],
        [tBesar + 0.3, 0.96],
      ]),
      mixHex('#ffc857', '#ff6b5e', E.inOutCubic(prog(t, tBesar - 0.1, tBesar + 0.4))),
    );
    // ---- one minute of 4K video
    const fk = E.outCubic(prog(t, tSatu - 0.55, tSatu + 0.15)) * (1 - E.inCubic(prog(t, B2 + 0.05, B2 + 0.6)));
    if (fk > 0.001) {
      const f = p.files[0];
      f.visible = true;
      f.position.set(POS.file4k[0] + (1 - fk) * 3.6, 0, POS.file4k[2]);
      f.rotation.y = -0.3;
      f.userData.lit(E.outCubic(prog(t, tRatusan - 0.15, tRatusan + 0.2)), acc);
    }
    // ---- the chat media comes out of the phone and is saved on the bench
    [
      [0.95, 1.15],
      [1.3, 1.0],
      [1.65, 1.15],
    ].forEach(([x, z], i) => {
      const t0 = [tFoto2 - 0.2, tVideo2 - 0.2, tStiker - 0.2][i];
      const k = E.inOutCubic(prog(t, t0, t0 + 0.6));
      if (k <= 0) return;
      const out = E.inCubic(prog(t, B3 + 0.05 + i * 0.05, B3 + 0.6 + i * 0.05));
      const q = p.prints[i];
      q.visible = out < 0.999;
      q.position.set(lerp(0, x, k) + 3.6 * out, lerp(1.35, 0.21, k) + Math.sin(Math.PI * k) * 0.35, lerp(0.15, z, k));
      q.rotation.set(lerp(0, -0.24, k), lerp(0, -0.12, k), 0);
      q.scale.setScalar(lerp(0.35, 1, k));
    });
    // ---- the cache cubes pile up
    p.cubes.forEach((c, i) => {
      const P = PILE[i];
      const k = prog(t, CUBES[i], CUBES[i] + 0.5);
      if (k <= 0) return;
      const bounce = Math.sin(Math.PI * prog(t, CUBES[i] + 0.5, CUBES[i] + 0.72)) * 0.05;
      c.visible = true;
      c.position.set(P[0], P[1] + 3.0 * (1 - k) ** 2 + bounce, P[2]);
      c.rotation.set((1 - k) * 2.2 * (i % 2 ? 1 : -1), 0.3 * i + (1 - k) * 1.5, 0);
    });
    // ---- the duplicates and the folder of downloads
    [
      [0.62, 1.05],
      [0.74, 0.93],
    ].forEach(([x, z], i) => {
      const k = pop(t, tGanda - 0.25 + i * 0.16, 0.42) * (1 - E.inCubic(prog(t, B5 + 0.05 + i * 0.05, B5 + 0.55 + i * 0.05)));
      if (k <= 0) return;
      const q = p.prints[2 + i];
      q.visible = true;
      q.position.set(x, 0.21 + (1 - Math.min(1, k)) * 0.4, z);
      q.rotation.set(-0.24, -0.08, 0);
      q.scale.setScalar(Math.max(0.001, k));
    });
    const fo = E.outCubic(prog(t, tUnduhan - 0.4, tUnduhan + 0.2)) * (1 - E.inCubic(prog(t, B5 + 0.1, B5 + 0.7)));
    if (fo > 0.001) {
      p.folder.visible = true;
      p.folder.position.set(POS.folder[0] + (1 - fo) * 3.6, 0, POS.folder[2]);
      p.folder.rotation.y = -0.2;
    }
    // ---- the screen
    const S = (i) => ({ mode: 'storage', hi: i, dim: E.outCubic(prog(t, T0[i], T0[i] + 0.3)) });
    ST.screens(
      ph,
      t,
      [
        [T0[0], S(0)],
        [T0[1], S(1)],
        [tFoto2 - 0.25, { mode: 'chat', auto: 1 }],
        [tTersimpan - 0.1, { mode: 'gallery', sel: 0 }],
        [T0[2], S(2)],
        [T0[3], S(3)],
        [T0[4], S(4)],
      ],
      { mode: 'storage' },
      0.3,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // photos and videos
    P('FOTO & VIDEO', B1 + 0.3, tResolusi - 0.2, { icon: 'photo' });
    P('RESOLUSI TINGGI', tResolusi - 0.1, tSatu - 0.2, { icon: 'video' });
    P('1 MENIT VIDEO', tSatu - 0.1, tRatusan - 0.2, { icon: 'clock' });
    P('RATUSAN MEGABITA', tRatusan - 0.1, B2 + 0.1, { fill: C.red, icon: 'disk' });
    // chat media
    P('MEDIA DARI CHAT', B2 + 0.4, tFoto2 - 0.2, { icon: 'comment' });
    P('FOTO, VIDEO, STIKER', tFoto2 - 0.1, tPernah - 0.2, { icon: 'layers' });
    P('PERNAH DIBUKA', tPernah - 0.1, tOtomatis - 0.2);
    P('OTOMATIS TERSIMPAN', tOtomatis - 0.1, tGaleri - 0.2, { icon: 'switch' });
    P('DI GALERI', tGaleri - 0.1, B3 + 0.1, { icon: 'photo' });
    // cache
    P('CACHE MENUMPUK', B3 + 0.3, tData - 0.2, { icon: 'layers' });
    P('DATA SEMENTARA', tData - 0.1, tMempercepat - 0.2, { icon: 'clock' });
    P('MEMPERCEPAT APLIKASI', tMempercepat - 0.1, tTapi - 0.2, { size: 40, icon: 'speed' });
    P('LAMA-LAMA MEMAKAN RUANG', tLama - 0.1, B4 + 0.1, { size: 40, fill: C.red, icon: 'disk' });
    // duplicates and downloads
    P('FILE GANDA', B4 + 0.3, tUnduhan - 0.2, { icon: 'layers' });
    P('FILE UNDUHAN', tUnduhan - 0.1, tTerlupakan - 0.2, { icon: 'disk' });
    P('TERLUPAKAN', tTerlupakan - 0.1, B5 + 0.1, { icon: 'bell' });
    // the system
    P('SISTEM & DATA APLIKASI', B5 + 0.4, tKategori - 0.2, { size: 40, icon: 'chip' });
    P('TERLIHAT BESAR', tTerlihat - 0.1, tSebagiannya - 0.2, { fill: C.red, icon: 'disk' });
    P('SEBAGIAN TIDAK BISA DIHAPUS', tSebagiannya - 0.1, END, { size: 40, icon: 'lock' });
    const q = ST.pt(SYS[0], 0.3, SYS[2]);
    ban(q.x, q.y, 74, rise(t, tSebagiannya + 0.3, 0.45) * span(t, tSebagiannya + 0.1, END));
  }

  return { draw, over };
}
