// Chapter 4 — the heavier steps. Step 4: macro on the folder of downloads; the old files fly into
// the bin. Step 5: the app tiles stand on the bench, the game towers over a photo and is removed.
// Step 6: the photos fly up into the cloud while the gauge on the left falls and turns green.
import { POS, STEP_POS, STEP3, arcTo, stepCrate } from './set.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, pop, draw3d, pill, kicker, mixHex, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const B1 = s0('c4s1') - 0.35;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const END = ch.end + 0.5;
  const tBersihkan = wt('c4s1', 'bersihkan');
  const tFolder = wt('c4s1', 'Folder');
  const tBerkas = wt('c4s1', 'berkas');
  const tTidak = wt('c4s1', 'tidak');
  const tHapus = wt('c4s2', 'hapus');
  const tSatu = wt('c4s2', 'Satu');
  const tGame = wt('c4s2', 'game');
  const tGigabita = wt('c4s2', 'gigabita');
  const tJauh = wt('c4s2', 'jauh');
  const tFoto = wt('c4s2', 'foto');
  const tPindahkan = wt('c4s3', 'pindahkan');
  const tFoto2 = wt('c4s3', 'foto');
  const tVideo = wt('c4s3', 'video');
  const tPenyimpanan = wt('c4s3', 'penyimpanan');
  const tMemori = wt('c4s3', 'Memori');
  const tLega = wt('c4s3', 'lega');
  const tSemua = wt('c4s3', 'semua');
  const FOLDER = [1.05, 0, 0.9];
  const BIN = [2.0, 0, 0.75];
  const BINP = [2.0, 0.28, 0.75];
  const PHOTO = [0.6, 0.21, 1.3];
  const CLOUD = POS.cloud;
  const TILES = POS.tile;
  const OUT = tFoto + 0.3;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('whoosh', tFolder - 0.45, { gain: 0.45 });
  K.ev('whoosh', tBerkas - 0.65, { gain: 0.4 });
  for (let i = 0; i < 3; i++) K.ev('pop', tBerkas + 0.55 + i * 0.28, { gain: 0.4 });
  K.ev('ding', tTidak + 0.5, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 3; i++) K.ev('pop', tHapus - 0.3 + i * 0.12, { gain: 0.4 });
  K.ev('error', tGigabita - 0.05, { gain: 0.4 });
  K.ev('pop', tJauh - 0.25, { gain: 0.4 });
  K.ev('whoosh', OUT, { gain: 0.45 });
  K.ev('thud', OUT + 0.45, { gain: 0.35 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('whoosh', tPindahkan - 0.45, { gain: 0.45 });
  K.ev('pop', tFoto2 - 0.1, { gain: 0.35 });
  K.ev('pop', tVideo - 0.1, { gain: 0.35 });
  K.ev('chime', tLega - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.3, 1.2, 0.5], yaw: -6, pitch: 12, dist: 12.4, fov: 30, blur: 0 }],
    [tFolder + 0.3, { look: [0.3, 1.2, 0.5], yaw: -2, pitch: 12, dist: 12.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // macro: the folder of downloads
    [tBerkas + 0.2, { look: [1.5, 0.4, 0.85], yaw: 4, pitch: 17, dist: 5.9, fov: 30, blur: 1.6, focus: [1.3, 0.15, 0.9], ease: MOVE.push }],
    [B2, { look: [1.5, 0.4, 0.85], yaw: 8, pitch: 17, dist: 5.6, fov: 30, blur: 1.6, focus: [1.3, 0.15, 0.9], ease: MOVE.drift }],
    // the app tiles
    [B2 + 1.5, { look: [0.75, 1.0, 0.5], yaw: -8, pitch: 12, dist: 10.6, fov: 30, blur: 0.5, focus: [1.2, 0.4, 0.8], ease: MOVE.glide }],
    [tSatu - 0.1, { look: [0.75, 1.0, 0.5], yaw: -5, pitch: 12, dist: 10.3, fov: 30, blur: 0.5, focus: [1.2, 0.4, 0.8], ease: MOVE.drift }],
    // macro: the game next to a photo
    [tGame + 0.3, { look: [1.05, 0.5, 0.8], yaw: 6, pitch: 7, dist: 5.3, fov: 30, blur: 1.6, focus: [1.15, 0.45, 0.8], ease: MOVE.push }],
    [B3, { look: [1.05, 0.5, 0.8], yaw: 10, pitch: 7, dist: 5.0, fov: 30, blur: 1.6, focus: [1.15, 0.45, 0.8], ease: MOVE.drift }],
    // the cloud: a slow orbit
    [tPindahkan + 0.5, { look: [0.4, 1.6, 0.2], yaw: -10, pitch: 8, dist: 12.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.4, 1.6, 0.2], yaw: 10, pitch: 8, dist: 12.4, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('load');
    const p = ST.props();
    const ph = p.phone;
    // ---- step 4: the folder of downloads, the bin, and the old files that fly into it
    const fo = E.outCubic(prog(t, tFolder - 0.45, tFolder + 0.2));
    p.folder.visible = fo > 0.001 && t < B2 + 0.2;
    p.folder.position.set(FOLDER[0] + (1 - fo) * 3.6, 0, FOLDER[2]);
    const binK = E.outCubic(prog(t, tBerkas - 0.65, tBerkas - 0.05));
    p.bin.visible = binK > 0.001 && t < B2 + 0.2;
    p.bin.position.set(BIN[0] + (1 - binK) * 3.6, 0, BIN[2]);
    p.folder.userData.sheets.forEach((s, i) => {
      const a = [FOLDER[0] + (i - 1) * 0.03, 0.035 + i * 0.012, FOLDER[2]];
      const r = arcTo(s, t, tBerkas - 0.05 + i * 0.28, 0.65, a, BINP, 0.85, { rot0: [0, (i - 1) * 0.06, 0], spin: [0.9, 1.5, 0.3], scale: 0.5 });
      if (r === 0) {
        s.visible = true;
        s.position.set(a[0] - FOLDER[0], a[1], a[2] - FOLDER[2]);
        s.rotation.set(0, (i - 1) * 0.06, 0);
        s.scale.setScalar(1);
      } else if (r === 1) {
        s.position.x -= FOLDER[0];
        s.position.z -= FOLDER[2];
      }
    });
    // ---- step 5: the app tiles; the game towers over a photo and is removed
    p.tiles.forEach((q, i) => {
      const k = pop(t, tHapus - 0.3 + i * 0.12, 0.42) * (1 - E.inCubic(prog(t, B3 + 0.05 + i * 0.04, B3 + 0.45 + i * 0.04)));
      if (k <= 0) return;
      const tp = TILES[i];
      const rm = i === 0 ? E.inCubic(prog(t, OUT, OUT + 0.5)) : 0;
      q.visible = k > 0.001;
      q.position.set(tp[0], tp[1] + (1 - Math.min(1, k)) * 0.5, tp[2]);
      q.rotation.set(-0.12 - 1.1 * rm, -0.22, 0);
      q.scale.setScalar(Math.max(0.001, k * (1 - rm)));
    });
    const pk = pop(t, tJauh - 0.25, 0.42) * (1 - E.inCubic(prog(t, B3 + 0.1, B3 + 0.5)));
    if (pk > 0.001) {
      const q = p.prints[0];
      q.visible = true;
      q.position.set(PHOTO[0], 0.21 + (1 - Math.min(1, pk)) * 0.4, PHOTO[2]);
      q.rotation.set(-0.24, 0.1, 0);
      q.scale.setScalar(Math.max(0.001, pk));
    }
    // ---- step 6: the photos fly up into the cloud
    const cl = E.outCubic(prog(t, tPindahkan - 0.45, tPindahkan + 0.35));
    p.cloud.visible = cl > 0.001;
    p.cloud.position.set(CLOUD[0] + (1 - cl) * 3.2, CLOUD[1] + (1 - cl) * 0.9 + 0.05 * Math.sin(t * 1.3), CLOUD[2]);
    [
      [0.85, 1.25, tFoto2 - 0.1],
      [1.2, 1.2, tVideo - 0.1],
    ].forEach(([x, z, t0], i) => {
      const q = p.prints[i * 2];
      const k = pop(t, tPindahkan - 0.2 + i * 0.1, 0.42);
      if (k <= 0) return;
      q.visible = true;
      q.position.set(x, 0.21 + (1 - Math.min(1, k)) * 0.4, z);
      q.rotation.set(-0.24, -0.1, 0);
      q.scale.setScalar(Math.max(0.001, k));
      arcTo(q, t, t0, 0.85, [x, 0.21, z], CLOUD, 0.5, { rot0: [-0.24, -0.1, 0], spin: [-0.9, 1.2, 0], scale: 0.18 });
    });
    // ---- the gauge falls and turns green
    const gIn = E.outCubic(prog(t, tMemori - 0.7, tMemori + 0.1));
    p.gauge.visible = gIn > 0.001;
    p.gauge.position.set(POS.gauge[0] - (1 - gIn) * 3.4, 0, POS.gauge[2]);
    const fall = E.inOutCubic(prog(t, tMemori, tLega + 0.3));
    p.gauge.userData.set(lerp(0.8, 0.46, fall), mixHex('#ffc857', '#7fd1a8', fall));
    // ---- the screen
    const DL = { mode: 'downloads', sel: prog(t, tBerkas - 0.2, tBerkas + 0.5), del: prog(t, tTidak - 0.1, tTidak + 0.4), done: prog(t, tTidak + 0.5, tTidak + 0.9) };
    const APPS = { mode: 'apps', hi: prog(t, tGame - 0.2, tGame + 0.2), rm: prog(t, OUT, OUT + 0.45) };
    const CLOUDUI = { mode: 'cloud', p: prog(t, tPindahkan, tLega), ok: prog(t, tLega + 0.1, tLega + 0.5) };
    ST.screens(
      ph,
      t,
      [
        [B2 + 0.2, APPS],
        [B3 + 0.2, CLOUDUI],
      ],
      { mode: 'storage', k: STEP3 },
      0.3,
    );
    // ---- the crate of the step
    stepCrate(K, ST, t, 4, B1 + 0.2, B2 + 0.1, { hex: acc, pos: STEP_POS });
    stepCrate(K, ST, t, 5, B2 + 0.3, B3 + 0.1, { hex: acc, pos: STEP_POS });
    stepCrate(K, ST, t, 6, B3 + 0.3, END, { hex: acc, pos: STEP_POS });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // step 4
    kicker(4, rise(t, B1 + 0.2) * span(t, B1 + 0.2, B2 + 0.1));
    P('BERSIHKAN UNDUHAN', B1 + 0.5, tFolder - 0.2, { icon: 'trash' });
    P('FOLDER UNDUHAN', tFolder - 0.1, tBerkas - 0.2, { icon: 'box' });
    P('BERKAS LAMA', tBerkas - 0.1, tTidak - 0.2, { icon: 'clock' });
    P('TIDAK DIPAKAI LAGI', tTidak - 0.1, B2 + 0.1, { icon: 'cross' });
    // step 5
    kicker(5, rise(t, B2 + 0.3) * span(t, B2 + 0.3, B3 + 0.1));
    P('HAPUS APLIKASI JARANG DIPAKAI', B2 + 0.5, tSatu - 0.2, { size: 40, icon: 'trash' });
    P('SATU GAME', tSatu - 0.1, tGigabita - 0.2, { icon: 'game' });
    P('BISA BEBERAPA GIGABITA', tGigabita - 0.2, tJauh - 0.2, { size: 40, icon: 'disk' });
    P('LEBIH BESAR DARI FOTO', tJauh - 0.1, B3 + 0.1, { size: 40, icon: 'photo' });
    // step 6
    kicker(6, rise(t, B3 + 0.3) * span(t, B3 + 0.3, END));
    P('PINDAHKAN FOTO & VIDEO', B3 + 0.5, tPenyimpanan - 0.2, { size: 40, icon: 'cloud' });
    P('KE PENYIMPANAN AWAN', tPenyimpanan - 0.1, tMemori - 0.2, { size: 40, icon: 'cloud' });
    P('MEMORI JADI LEGA', tMemori - 0.1, tSemua - 0.2, { ok: true });
    P('FILE TETAP BISA DIBUKA', tSemua - 0.1, END, { size: 40, icon: 'phone' });
  }

  return { draw, over };
}
