// Chapter 5 — the last touches. The 4K card steps back and the 1080p card takes its place: a
// minute of video drops from 350 MB to 100 MB. The gauge is checked regularly, then the folder of
// downloads and the calendar come back and the old photos go up into the cloud: small habits keep
// the storage light.
import { POS, AFTER, arcTo } from './set.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, card, bigNum, MOVE } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const B1 = s0('c5s1') - 0.35;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const END = ch.end + 0.5;
  const tResolusi = wt('c5s1', 'resolusi');
  const tLebih = wt('c5s1', 'lebih');
  const tRendah = wt('c5s1', 'rendah');
  const tVideo = wt('c5s1', 'video');
  const tUkuran = wt('c5s1', 'Ukuran');
  const tTurun = wt('c5s1', 'turun');
  const tPantau = wt('c5s2', 'Pantau');
  const tRutin = wt('c5s2', 'rutin');
  const tBuka = wt('c5s2', 'Buka');
  const tLihat = wt('c5s2', 'lihat');
  const tPaling = wt('c5s2', 'paling');
  const tFolder = wt('c5s3', 'folder');
  const tSebulan = wt('c5s3', 'sebulan');
  const tJangan = wt('c5s3', 'jangan');
  const tKebiasaan = wt('c5s3', 'Kebiasaan');
  const tMemori = wt('c5s3', 'memori');
  const C4K = [1.0, 0, 0.55];
  const C1080 = [1.6, 0, 1.15];
  const FOLDER = [1.05, 0, 1.2];
  const CAL = [1.75, 0, 0.5];
  const CLOUD = POS.cloud;
  const PHOTOS = [
    [-0.9, 1.5],
    [-0.5, 1.6],
  ];

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', ch.start + 0.3, { gain: 0.4 });
  K.ev('whoosh', tUkuran - 0.5, { gain: 0.45 });
  K.ev('click', tRendah, { gain: 0.45 });
  K.ev('chime', tTurun - 0.05, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('tick', tPantau + 0.1, { gain: 0.45 });
  K.ev('tick', tLihat - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('whoosh', tFolder - 0.35, { gain: 0.45 });
  K.ev('whoosh', tSebulan - 0.35, { gain: 0.45 });
  K.ev('thud', tSebulan + 0.2, { gain: 0.35 });
  K.ev('whoosh', tJangan - 0.5, { gain: 0.4 });
  K.ev('pop', tJangan + 0.95, { gain: 0.35 });
  K.ev('pop', tJangan + 1.15, { gain: 0.35 });
  K.ev('chime', tKebiasaan - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.85, 1.2, 0.5], yaw: -8, pitch: 11, dist: 12.0, fov: 30, blur: 0 }],
    [tVideo - 0.2, { look: [0.85, 1.2, 0.5], yaw: -4, pitch: 11, dist: 11.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // macro: the two cards
    [tUkuran - 0.3, { look: [1.3, 0.62, 0.9], yaw: -6, pitch: 6, dist: 5.7, fov: 30, blur: 1.5, focus: [1.6, 0.6, 1.15], ease: MOVE.push }],
    [B2, { look: [1.3, 0.62, 0.9], yaw: -2, pitch: 6, dist: 5.4, fov: 30, blur: 1.5, focus: [1.6, 0.6, 1.15], ease: MOVE.drift }],
    // the gauge and the phone: a slow orbit
    [B2 + 1.5, { look: [-0.3, 1.3, 0.3], yaw: 9, pitch: 10, dist: 11.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [-0.3, 1.3, 0.3], yaw: -6, pitch: 10, dist: 11.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the habits
    [B3 + 1.5, { look: [0.4, 1.45, 0.3], yaw: 4, pitch: 9, dist: 13.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.4, 1.45, 0.3], yaw: -3, pitch: 9, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('final');
    const p = ST.props();
    const ph = p.phone;
    // ---- the two file cards: 4K steps back, 1080p takes its place
    const leave = E.inCubic(prog(t, B2 + 0.05, B2 + 0.65));
    const k4 = pop(t, ch.start + 0.3, 0.42);
    if (k4 > 0 && leave < 0.999) {
      const f = p.files[0];
      f.visible = true;
      f.position.set(C4K[0] + 3.6 * leave, (1 - Math.min(1, k4)) * 0.5, C4K[2]);
      f.rotation.y = -0.25;
      f.scale.setScalar(Math.max(0.001, k4));
      f.userData.lit(1 - E.inOutCubic(prog(t, tUkuran - 0.5, tUkuran)), '#ff8a5c');
    }
    const k2 = E.outCubic(prog(t, tUkuran - 0.5, tUkuran + 0.15));
    if (k2 > 0.001 && leave < 0.999) {
      const f = p.files[1];
      f.visible = true;
      f.position.set(C1080[0] + (1 - k2) * 3.6 + 3.6 * leave, 0, C1080[2]);
      f.rotation.y = -0.3;
      f.userData.lit(E.outCubic(prog(t, tTurun - 0.15, tTurun + 0.2)), '#9be564');
    }
    // ---- the gauge: checked regularly, then green and low
    const gIn = E.outCubic(prog(t, B2 + 0.2, B2 + 1.0));
    p.gauge.visible = gIn > 0.001;
    p.gauge.position.set(POS.gauge[0] - (1 - gIn) * 3.4, 0, POS.gauge[2]);
    const check = Math.sin(Math.PI * prog(t, tPantau, tPantau + 1.1)) * 0.07 + Math.sin(Math.PI * prog(t, tLihat - 0.1, tLihat + 1.0)) * 0.07;
    p.gauge.userData.set(0.46 + check, '#7fd1a8');
    // ---- the habits: the folder, the calendar, the old photos into the cloud
    const fo = E.outCubic(prog(t, tFolder - 0.35, tFolder + 0.25));
    p.folder.visible = fo > 0.001;
    p.folder.position.set(FOLDER[0] + (1 - fo) * 3.6, 0, FOLDER[2]);
    p.folder.rotation.y = -0.1;
    const ca = E.outCubic(prog(t, tSebulan - 0.35, tSebulan + 0.25));
    p.calendar.visible = ca > 0.001;
    p.calendar.position.set(CAL[0] + (1 - ca) * 3.6, 0, CAL[2]);
    p.calendar.rotation.set(0, -0.3, 0.05 * Math.sin((t - tSebulan) * 9) * Math.exp(-Math.max(0, t - tSebulan - 0.25) * 2.2) * (t > tSebulan + 0.25 ? 1 : 0));
    const cl = E.outCubic(prog(t, tJangan - 0.5, tJangan + 0.3));
    p.cloud.visible = cl > 0.001;
    p.cloud.position.set(CLOUD[0] + (1 - cl) * 3.2, CLOUD[1] + (1 - cl) * 0.9 + 0.05 * Math.sin(t * 1.3), CLOUD[2]);
    PHOTOS.forEach(([x, z], i) => {
      const q = p.prints[i * 2];
      const k = pop(t, tJangan - 0.25 + i * 0.1, 0.42);
      if (k <= 0) return;
      q.visible = true;
      q.position.set(x, 0.21 + (1 - Math.min(1, k)) * 0.4, z);
      q.rotation.set(-0.24, 0.15, 0);
      q.scale.setScalar(Math.max(0.001, k));
      arcTo(q, t, tJangan + 0.1 + i * 0.2, 0.9, [x, 0.21, z], CLOUD, 0.7, { rot0: [-0.24, 0.15, 0], spin: [-0.9, 1.2, 0], scale: 0.18 });
    });
    // ---- the screen
    const CAM = { mode: 'camera', q: E.inOutCubic(prog(t, tLebih - 0.1, tRendah + 0.3)) };
    const STORE = { mode: 'storage', k: AFTER, apps: prog(t, tLihat - 0.2, tLihat + 0.3), appHi: t >= tPaling - 0.1 ? 0 : -1 };
    const OKUI = { mode: 'ok' };
    ST.screens(
      ph,
      t,
      [
        [B2 + 0.2, STORE],
        [tKebiasaan - 0.1, OKUI],
      ],
      CAM,
      0.3,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // the size of one minute of video
    const num = (v, a, b, color) => {
      const k = rise(t, a, 0.4) * span(t, a, b);
      if (k <= 0.001) return;
      card(W / 2 - 290, 476, 580, 150, k, { r: 26 });
      K.ctx.save();
      K.ctx.globalAlpha *= Math.min(1, k * 2.4);
      bigNum(v, W / 2, 592, 112, color, { sym: 'approx', unit: 'MB' });
      K.ctx.restore();
    };
    P('RESOLUSI LEBIH RENDAH', B1 + 0.4, tVideo - 0.2, { size: 38, icon: 'camera' });
    P('UNTUK VIDEO SEHARI-HARI', tVideo - 0.1, tUkuran - 0.2, { size: 38, icon: 'video' });
    P('UKURAN FILE TURUN JAUH', tUkuran - 0.1, B2 + 0.1, { size: 40, icon: 'disk' });
    num(350, tVideo - 0.1, tTurun - 0.45, C.paper);
    num(100, tTurun - 0.15, B2 + 0.1, '#9be564');
    // keep an eye on it
    P('PANTAU PENYIMPANAN', B2 + 0.4, tRutin - 0.2, { icon: 'search' });
    P('SECARA RUTIN', tRutin - 0.1, tBuka - 0.2, { icon: 'calendar' });
    P('BUKA PENGATURAN PENYIMPANAN', tBuka - 0.1, tLihat - 0.2, { size: 36, icon: 'list' });
    P('LIHAT APLIKASI TERBESAR', tLihat - 0.1, B3 + 0.1, { size: 38, icon: 'chip' });
    // habits
    P('PERIKSA FOLDER UNDUHAN', B3 + 0.4, tSebulan - 0.2, { size: 38, icon: 'box' });
    P('SEBULAN SEKALI', tSebulan - 0.1, tJangan - 0.2, { icon: 'calendar' });
    P('JANGAN TUMPUK FOTO LAMA', tJangan - 0.1, tKebiasaan - 0.2, { size: 38, icon: 'photo' });
    P('KEBIASAAN KECIL', tKebiasaan - 0.1, tMemori - 0.2);
    P('MEMORI TETAP LEGA', tMemori - 0.1, END, { ok: true });
  }

  return { draw, over };
}
