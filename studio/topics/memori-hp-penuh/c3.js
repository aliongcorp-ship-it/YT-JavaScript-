// Chapter 3 — the easy steps. Step 1: the cache cubes that piled up on the bench fly into the bin
// while a fingertip taps "Hapus cache". Step 2: the blurry print, the duplicate and the screenshot
// leave the row for the bin. Step 3: the fingertip switches the automatic saving off and the old
// chat media goes into the bin too.
import { POS, STEP_POS, arcTo, stepCrate } from './set.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, kicker, MOVE } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const B1 = s0('c3s1') - 0.35;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const END = ch.end + 0.5;
  const tBersihkan = wt('c3s1', 'bersihkan');
  const tBuka = wt('c3s1', 'Buka');
  const tPilih = wt('c3s1', 'pilih');
  const tAplikasi = wt('c3s1', 'aplikasi');
  const tLalu = wt('c3s1', 'lalu');
  const tKetuk = wt('c3s1', 'ketuk');
  const tHapus = wt('c3s1', 'hapus');
  const tData = wt('c3s1', 'Data');
  const tRapikan = wt('c3s2', 'rapikan');
  const tHapus2 = wt('c3s2', 'Hapus');
  const tBuram = wt('c3s2', 'buram');
  const tVideo = wt('c3s2', 'video');
  const tDuplikat = wt('c3s2', 'duplikat');
  const tTangkapan = wt('c3s2', 'tangkapan');
  const tTidak2 = wt('c3s2', 'tidak');
  const tAtur = wt('c3s3', 'atur');
  const tMatikan = wt('c3s3', 'Matikan');
  const tHapus3 = wt('c3s3', 'hapus');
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
  const BINP = [POS.bin[0], 0.34, POS.bin[2]];
  // the gallery row: [x, z]; prints 2 and 3 are the duplicates
  const ROW = [
    [0.72, 1.25],
    [1.0, 1.25],
    [1.28, 1.25],
    [1.38, 1.17],
    [1.62, 1.25],
  ];
  const GONE = [Infinity, tBuram - 0.15, Infinity, tDuplikat - 0.15, tTangkapan - 0.15];
  const CHAT_ROW = [0.8, 1.1, 1.4];

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('whoosh', tBuka - 0.3, { gain: 0.45 });
  K.ev('click', tKetuk, { gain: 0.5 });
  K.ev('ding', tHapus + 0.3, { gain: 0.45 });
  for (let i = 0; i < 8; i++) K.ev('keypop', tHapus + 0.6 + i * 0.12, { gain: 0.35 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('whoosh', tHapus2 - 0.4, { gain: 0.45 });
  for (const t0 of [GONE[1], GONE[3], GONE[4]]) K.ev('pop', t0 + 0.55, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('click', tMatikan, { gain: 0.5 });
  K.ev('click', tHapus3, { gain: 0.5 });
  K.ev('chime', tHapus3 + 0.8, { gain: 0.45 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.3, 1.2, 0.5], yaw: -8, pitch: 12, dist: 12.6, fov: 30, blur: 0 }],
    [tBuka + 0.4, { look: [0.3, 1.2, 0.5], yaw: -3, pitch: 12, dist: 12.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the tap on "Hapus cache"
    [tKetuk - 0.2, { look: [0.2, 1.3, 0.3], yaw: 6, pitch: 9, dist: 9.6, fov: 30, blur: 0.7, focus: [0, 1.4, 0], ease: MOVE.glide }],
    [B2, { look: [0.2, 1.3, 0.3], yaw: 8, pitch: 9, dist: 9.3, fov: 30, blur: 0.7, focus: [0, 1.4, 0], ease: MOVE.drift }],
    // the row of prints
    [B2 + 1.4, { look: [0.7, 0.95, 0.5], yaw: -6, pitch: 15, dist: 10.0, fov: 30, blur: 0.5, focus: [1.1, 0.3, 1.2], ease: MOVE.glide }],
    [B3, { look: [0.7, 0.95, 0.5], yaw: -2, pitch: 15, dist: 9.7, fov: 30, blur: 0.5, focus: [1.1, 0.3, 1.2], ease: MOVE.drift }],
    // the chat settings
    [B3 + 1.5, { look: [0.35, 1.25, 0.4], yaw: 5, pitch: 10, dist: 10.2, fov: 30, blur: 0.6, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [END, { look: [0.35, 1.25, 0.4], yaw: 9, pitch: 10, dist: 9.8, fov: 30, blur: 0.6, focus: [0, 1.5, 0], ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('easy');
    const p = ST.props();
    const ph = p.phone;
    // ---- the bin arrives for step 1 and stays
    const binK = E.outCubic(prog(t, tBuka - 0.3, tBuka + 0.35));
    p.bin.visible = binK > 0.001;
    p.bin.position.set(POS.bin[0] + (1 - binK) * 3.4, 0, POS.bin[2]);
    // ---- step 1: the cache cubes drop in, then fly into the bin
    p.cubes.forEach((c, i) => {
      const P = PILE[i];
      const land = prog(t, B1 + 0.25 + i * 0.09, B1 + 0.7 + i * 0.09);
      if (land <= 0) return;
      c.visible = true;
      c.position.set(P[0], P[1] + 3.0 * (1 - land) ** 2, P[2]);
      c.rotation.set(0, 0.3 * i, 0);
      arcTo(c, t, tHapus + 0.05 + i * 0.12, 0.6, P, [BINP[0] + ((i % 3) - 1) * 0.04, BINP[1], BINP[2]], 0.75, { rot0: [0, 0.3 * i, 0], spin: [1.4, 1.2, 0], scale: 0.8 });
    });
    // ---- the fingertip
    const finger = (tap, t0) => {
      const kIn = E.outCubic(prog(t, t0 - 0.55, t0));
      const kOut = E.inCubic(prog(t, t0 + 0.4, t0 + 1.0));
      if (kIn <= 0 || kOut >= 1) return;
      const away = (1 - kIn) * 0.9 + kOut * 1.1;
      const d = [0.42, -0.5, 0.76];
      p.finger.visible = true;
      p.finger.position.set(tap[0] + d[0] * away, tap[1] + d[1] * away, tap[2] + d[2] * away);
      K.face(p.finger, [tap[0] - d[0], tap[1] - d[1], tap[2] - d[2]]);
    };
    if (t < B2) finger(ST.px(ph, 180, 501), tKetuk);
    else if (t < B3) p.finger.visible = false;
    else if (t < tMatikan + 1.0) finger(ST.px(ph, 286, 188), tMatikan);
    else finger(ST.px(ph, 180, 487), tHapus3);
    // ---- step 2: the gallery row; the blurry print, the duplicate and the screenshot go into the bin
    p.prints.forEach((q, i) => {
      const k = pop(t, B2 + 0.3 + i * 0.08, 0.42);
      if (k <= 0) return;
      const [x, z] = ROW[i];
      q.visible = true;
      q.position.set(x, 0.21 + (1 - Math.min(1, k)) * 0.4, z);
      q.rotation.set(-0.24, -0.1, 0);
      q.scale.setScalar(Math.max(0.001, k));
      const gone = E.inCubic(prog(t, B3 + 0.05 + i * 0.04, B3 + 0.55 + i * 0.04));
      if (gone > 0) {
        q.position.x += 3.6 * gone;
        if (gone >= 0.999) q.visible = false;
      }
      arcTo(q, t, GONE[i], 0.6, [x, 0.21, z], BINP, 0.7, { rot0: [-0.24, -0.1, 0], spin: [-1.2, 0.5, 0], scale: 0.55 });
    });
    // ---- step 3: the chat media that was saved automatically, then removed
    CHAT_ROW.forEach((x, i) => {
      const q = p.prints[i];
      const k = pop(t, tAtur - 0.2 + i * 0.1, 0.42);
      if (k <= 0) return;
      q.visible = true;
      q.position.set(x, 0.21 + (1 - Math.min(1, k)) * 0.4, 1.25);
      q.rotation.set(-0.24, -0.1, 0);
      q.scale.setScalar(Math.max(0.001, k));
      arcTo(q, t, tHapus3 + 0.1 + i * 0.13, 0.6, [x, 0.21, 1.25], BINP, 0.7, { rot0: [-0.24, -0.1, 0], spin: [-1.2, 0.5, 0], scale: 0.55 });
    });
    // ---- the screen
    const STORE = { mode: 'storage', apps: prog(t, tPilih - 0.15, tPilih + 0.25), appHi: t >= tAplikasi - 0.1 ? 0 : -1 };
    const APP = { mode: 'app', cache: 1 - prog(t, tKetuk + 0.1, tKetuk + 0.5), tap: prog(t, tKetuk, tKetuk + 0.5), done: prog(t, tHapus + 0.35, tHapus + 0.75) };
    const sel = (t >= tBuram - 0.15 ? 1 : 0) + (t >= tDuplikat - 0.15 ? 1 : 0) + (t >= tTangkapan - 0.15 ? 1 : 0);
    const GAL = { mode: 'gallery', sel, del: prog(t, tTidak2 - 0.15, tTidak2 + 0.35) };
    const CHAT = { mode: 'chat', auto: 1 - prog(t, tMatikan + 0.05, tMatikan + 0.35), tap: prog(t, tMatikan, tMatikan + 0.5), del: prog(t, tHapus3 + 0.1, tHapus3 + 0.6), done: prog(t, tHapus3 + 0.7, tHapus3 + 1.1) };
    ST.screens(
      ph,
      t,
      [
        [tPilih - 0.15, STORE],
        [tKetuk - 0.2, APP],
        [B2 + 0.2, GAL],
        [B3 + 0.2, CHAT],
      ],
      { mode: 'storage' },
      0.3,
    );
    // ---- the crate of the step
    stepCrate(K, ST, t, 1, B1 + 0.2, B2 + 0.1, { hex: acc, pos: STEP_POS });
    stepCrate(K, ST, t, 2, B2 + 0.3, B3 + 0.1, { hex: acc, pos: STEP_POS });
    stepCrate(K, ST, t, 3, B3 + 0.3, END, { hex: acc, pos: STEP_POS });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // step 1
    kicker(1, rise(t, B1 + 0.2) * span(t, B1 + 0.2, B2 + 0.1));
    P('BERSIHKAN CACHE', B1 + 0.5, tBuka - 0.2, { icon: 'trash' });
    P('BUKA PENGATURAN PENYIMPANAN', tBuka - 0.1, tPilih - 0.2, { size: 40, icon: 'search' });
    P('PILIH APLIKASI TERBESAR', tPilih - 0.1, tLalu - 0.2, { size: 40, icon: 'list' });
    P('KETUK HAPUS CACHE', tKetuk - 0.1, tData - 0.2, { icon: 'cross' });
    P('DATA LOGIN TETAP AMAN', tData - 0.1, B2 + 0.1, { icon: 'lock' });
    // step 2
    kicker(2, rise(t, B2 + 0.3) * span(t, B2 + 0.3, B3 + 0.1));
    P('RAPIKAN GALERI', B2 + 0.5, tHapus2 - 0.2, { icon: 'photo' });
    P('HAPUS FOTO BURAM', tBuram - 0.2, tVideo - 0.2, { icon: 'cross' });
    P('VIDEO DUPLIKAT', tDuplikat - 0.2, tTangkapan - 0.2, { icon: 'layers' });
    P('TANGKAPAN LAYAR', tTangkapan - 0.1, B3 + 0.1, { icon: 'phone' });
    // step 3
    kicker(3, rise(t, B3 + 0.3) * span(t, B3 + 0.3, END));
    P('ATUR MEDIA CHAT', B3 + 0.5, tMatikan - 0.2, { icon: 'comment' });
    P('MATIKAN SIMPAN OTOMATIS', tMatikan - 0.1, tHapus3 - 0.2, { size: 40, icon: 'switch' });
    P('HAPUS MEDIA LAMA', tHapus3 - 0.1, END, { icon: 'trash' });
  }

  return { draw, over };
}
