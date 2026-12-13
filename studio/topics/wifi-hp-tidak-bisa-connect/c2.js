// Chapter 2 — the causes. The six plaques of causes stand in front of the phone and each lights up
// when it is named. The phone shows WiFi off with airplane mode on, then a password with one wrong
// letter. The router slides far away and a brick wall rises between it and the phone: the meter
// drops to one bar. The router comes back stuck, red, and the devices around it go dark. The 5 GHz
// card sinks out of sight, and the network settings of the phone show a warning after an update.
import { POS, causePos, packets, routerTop, waveRun } from './set.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, kf, rise, span, rig, pop, draw3d, pill, mixHex, MOVE } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const B1 = s0('c2s1') - 0.35;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const B5 = s0('c2s5') - 0.35;
  const B6 = s0('c2s6') - 0.35;
  const END = ch.end + 0.5;
  const tWiFi = wt('c2s1', 'WiFi');
  const tMati = wt('c2s1', 'mati');
  const tMode = wt('c2s1', 'mode');
  const tKata = wt('c2s2', 'kata');
  const tSalah = wt('c2s2', 'Salah');
  const tMenolak = wt('c2s2', 'menolak');
  const tSinyal = wt('c2s3', 'Sinyal');
  const tLemah = wt('c2s3', 'lemah');
  const tJarak = wt('c2s3', 'Jarak');
  const tTerhalang = wt('c2s3', 'terhalang');
  const tPutus = wt('c2s3', 'putus-nyambung');
  const tRouter = wt('c2s4', 'Router');
  const tMacet = wt('c2s4', 'macet');
  const tSemua = wt('c2s4', 'semua');
  const tTerputus = wt('c2s4', 'terputus');
  const tJaringan = wt('c2s5', 'jaringan');
  const tTidak = wt('c2s5', 'tidak');
  const tTerlihat = wt('c2s5', 'terlihat');
  const tFrekuensi = wt('c2s5', 'frekuensi');
  const tPengaturan = wt('c2s6', 'pengaturan');
  const tBermasalah = wt('c2s6', 'bermasalah');
  const tUpdate = wt('c2s6', 'update');
  // when each cause is named
  const T0 = [tWiFi - 0.1, tKata - 0.1, tSinyal - 0.1, tRouter - 0.1, tJaringan - 0.1, tPengaturan - 0.1];
  const FAR = [2.7, 0, -0.6];
  const PHONE_TOP = [0, 2.3, 0.1];
  const WALL_PT = [POS.brick[0] + 0.25, 1.3, POS.brick[2]];

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  for (let i = 0; i < 6; i++) K.ev('pop', ch.start + 0.25 + i * 0.1, { gain: 0.35 });
  for (const t0 of T0) K.ev('tick', t0 + 0.05, { gain: 0.45 });
  K.ev('error', tMati - 0.05, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('error', tSalah - 0.05, { gain: 0.4 });
  K.ev('error', tMenolak - 0.05, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('error', tLemah + 0.3, { gain: 0.4 });
  K.ev('whoosh', tJarak - 0.5, { gain: 0.45 });
  K.ev('thud', tTerhalang + 0.25, { gain: 0.4 });
  K.ev('error', tPutus - 0.05, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('error', tMacet - 0.05, { gain: 0.45 });
  for (let i = 0; i < 3; i++) K.ev('pop', tSemua - 0.3 + i * 0.1, { gain: 0.4 });
  K.ev('error', tTerputus - 0.05, { gain: 0.4 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('pop', B5 + 0.1, { gain: 0.4 });
  K.ev('pop', B5 + 0.3, { gain: 0.4 });
  K.ev('whoosh', tTidak + 0.2, { gain: 0.4 });
  K.ev('whoosh', B6 + 0.1, { gain: 0.5 });
  K.ev('error', tBermasalah - 0.05, { gain: 0.45 });
  K.ev('pop', tUpdate - 0.2, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [-0.05, 1.3, 0.5], yaw: 8, pitch: 12, dist: 14.6, fov: 30, blur: 0 }],
    [B1 + 1.2, { look: [-0.05, 1.3, 0.5], yaw: 5, pitch: 12, dist: 14.1, fov: 30, blur: 0, ease: MOVE.drift }],
    // the phone: WiFi off and airplane mode
    [tWiFi + 0.5, { look: [0.12, 1.2, 0.3], yaw: -4, pitch: 8, dist: 12.4, fov: 30, blur: 0.7, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [B2, { look: [0.12, 1.2, 0.3], yaw: -6, pitch: 8, dist: 12.2, fov: 30, blur: 0.7, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // macro: the password with one wrong letter
    [tSalah + 0.3, { look: [0.0, 1.75, 0.2], yaw: 5, pitch: 6, dist: 6.4, fov: 30, blur: 1.6, focus: [0, 1.8, 0.05], ease: MOVE.push }],
    [B3, { look: [0.0, 1.75, 0.2], yaw: 8, pitch: 6, dist: 6.1, fov: 30, blur: 1.6, focus: [0, 1.8, 0.05], ease: MOVE.drift }],
    // far away, behind a wall
    [tJarak + 0.4, { look: [0.85, 1.0, 0.2], yaw: 26, pitch: 16, dist: 16.5, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.85, 1.0, 0.2], yaw: 30, pitch: 16, dist: 16.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the router is stuck: the devices around it
    [tSemua + 0.3, { look: [0.9, 1.05, 0.2], yaw: -30, pitch: 13, dist: 11.9, fov: 30, blur: 0.5, focus: [1.6, 0.5, 0.2], ease: MOVE.glide }],
    [B5, { look: [0.9, 1.05, 0.2], yaw: -34, pitch: 13, dist: 11.6, fov: 30, blur: 0.5, focus: [1.6, 0.5, 0.2], ease: MOVE.drift }],
    // the frequency cards
    [tTidak + 0.5, { look: [0.92, 1.12, 0.5], yaw: 14, pitch: 12, dist: 11.8, fov: 30, blur: 0.7, focus: [1.4, 0.5, 0.9], ease: MOVE.glide }],
    [B6, { look: [0.92, 1.12, 0.5], yaw: 18, pitch: 12, dist: 11.5, fov: 30, blur: 0.7, focus: [1.4, 0.5, 0.9], ease: MOVE.drift }],
    // the network settings: a slow orbit around the row
    [B6 + 1.4, { look: [0.17, 1.05, 0.6], yaw: -4, pitch: 15, dist: 13.3, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.17, 1.05, 0.6], yaw: 6, pitch: 15, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('cause');
    const p = ST.props();
    const ph = p.phone;
    // ---- the six plaques; the cause being named is lit, the ones before it stay dim
    p.causes.forEach((b, i) => {
      const k = pop(t, ch.start + 0.25 + i * 0.1, 0.42);
      if (k <= 0) return;
      const tp = causePos(i);
      b.visible = true;
      b.position.set(tp[0], (1 - Math.min(1, k)) * 0.5, tp[2]);
      b.rotation.set(0, -tp[0] * 0.12, 0);
      b.scale.setScalar(Math.max(0.001, k));
      const on = E.outCubic(prog(t, T0[i], T0[i] + 0.3));
      const off = i < 5 ? E.inOutCubic(prog(t, T0[i + 1], T0[i + 1] + 0.3)) : 0;
      b.userData.lit(on * (1 - 0.7 * off), i === 5 ? mixHex(acc, C.red, E.inOutCubic(prog(t, tBermasalah - 0.1, tBermasalah + 0.3))) : acc);
    });
    // ---- the router: fine, far away behind a wall, stuck, fine again
    const far = E.inOutCubic(prog(t, tJarak - 0.5, tJarak + 0.5)) * (1 - E.inOutCubic(prog(t, B4 + 0.05, B4 + 0.75)));
    const stuck = E.inOutCubic(prog(t, B4 + 0.5, B4 + 0.9)) * (1 - E.inOutCubic(prog(t, B5 + 0.1, B5 + 0.5)));
    p.router.position.set(lerp(POS.router[0], FAR[0], far), 0, lerp(POS.router[2], FAR[2], far));
    const blink = 0.55 + 0.45 * Math.sin(t * 9);
    const fine = 1 - stuck;
    p.router.userData.leds([0, 1, 2, 3, 4].map((i) => (i < 3 ? lerp(blink, 1, fine) : lerp(0.06, 1, fine))), mixHex('#ff6b5e', '#7fd1a8', fine));
    const weak = E.inOutCubic(prog(t, tLemah - 0.2, tLemah + 0.6)) * (1 - E.inOutCubic(prog(t, B4 + 0.3, B4 + 0.9)));
    p.router.userData.wave(waveRun(t).map((v) => v * fine * (1 - 0.65 * weak)), '#7fd1a8');
    // ---- the brick wall between the phone and the router
    const bk = E.outCubic(prog(t, tTerhalang - 0.35, tTerhalang + 0.25)) * (1 - E.inCubic(prog(t, B4 + 0.05, B4 + 0.6)));
    p.brick.visible = bk > 0.001;
    p.brick.position.set(POS.brick[0], -(1 - bk) * 1.5, POS.brick[2]);
    // ---- the meter: full, one bar behind the wall, nothing while the router is stuck
    const gIn = E.outCubic(prog(t, ch.start + 0.2, ch.start + 1.0));
    p.meter.visible = gIn > 0.001;
    p.meter.position.set(POS.meter[0] - (1 - gIn) * 3.4, 0, POS.meter[2]);
    const level = kf(t, [
      [tLemah - 0.3, 5],
      [tLemah + 0.7, 1],
      [B4 + 0.3, 1],
      [B4 + 0.9, 0],
      [B5 + 0.1, 0],
      [B5 + 0.8, 4],
    ]);
    p.meter.userData.set(level, mixHex('#59c3f0', '#ff6b5e', E.inOutCubic(prog(t, tLemah - 0.2, tLemah + 0.6)) * (1 - E.inOutCubic(prog(t, B5 + 0.1, B5 + 0.6)))));
    // ---- the packets: they stop at the wall
    const block = E.inOutCubic(prog(t, tTerhalang - 0.2, tTerhalang + 0.5));
    const end = [lerp(PHONE_TOP[0], WALL_PT[0], block), lerp(PHONE_TOP[1], WALL_PT[1], block), lerp(PHONE_TOP[2], WALL_PT[2], block)];
    const pk = t < B4 + 0.05 ? (1 - 0.5 * block) * (1 - E.inOutCubic(prog(t, B4 - 0.5, B4 + 0.05))) : 0;
    const sprites = packets(K, t, routerTop(p), end, 6, 0.45, [0.5, 1.0, 0.75], pk * 0.9, 0.6);
    // ---- the devices that lose their connection
    p.devices.forEach((b, i) => {
      const k = pop(t, tSemua - 0.3 + i * 0.1, 0.42) * (1 - E.inCubic(prog(t, B5 + 0.05 + i * 0.05, B5 + 0.5 + i * 0.05)));
      if (k <= 0) return;
      const tp = POS.devices[i];
      b.visible = true;
      b.position.set(tp[0], (1 - Math.min(1, k)) * 0.5, tp[2]);
      b.rotation.set(0, -0.52 + i * 0.2, 0); // turned towards the camera, which watches from the left
      b.scale.setScalar(Math.max(0.001, k));
      b.userData.lit(E.outCubic(prog(t, tTerputus - 0.2 + i * 0.08, tTerputus + 0.1 + i * 0.08)), C.red);
    });
    // ---- the two frequency bands: the 5 GHz card sinks out of sight
    const f5 = pop(t, B5 + 0.1, 0.42);
    if (f5 > 0) {
      const sink = E.inCubic(prog(t, tTidak + 0.3, tTidak + 0.95));
      const q = p.freqs[0];
      q.visible = sink < 0.999;
      q.position.set(POS.freq5[0], (1 - Math.min(1, f5)) * 0.5 - sink * 1.3, POS.freq5[2]);
      q.rotation.y = 0.18; // turned towards the camera, which watches from the right
      q.scale.setScalar(Math.max(0.001, f5));
      q.userData.lit(E.outCubic(prog(t, B5 + 0.3, B5 + 0.6)) * (1 - sink), '#59c3f0');
    }
    const f24 = pop(t, B5 + 0.3, 0.42) * (1 - E.inCubic(prog(t, B6 + 0.05, B6 + 0.5)));
    if (f24 > 0) {
      const q = p.freqs[1];
      q.visible = true;
      q.position.set(POS.freq24[0], (1 - Math.min(1, f24)) * 0.5, POS.freq24[2]);
      q.rotation.y = 0.3;
      q.scale.setScalar(Math.max(0.001, f24));
      q.userData.lit(E.outCubic(prog(t, tTerlihat - 0.1, tTerlihat + 0.3)), '#7fd1a8');
    }
    // ---- the update that broke the network settings
    const uk = pop(t, tUpdate - 0.2, 0.42);
    if (uk > 0) {
      p.update.visible = true;
      p.update.position.set(POS.update[0], (1 - Math.min(1, uk)) * 0.5, POS.update[2]);
      p.update.rotation.set(0, -0.2, 0);
      p.update.scale.setScalar(Math.max(0.001, uk));
      p.update.userData.lit(E.outCubic(prog(t, tUpdate, tUpdate + 0.3)), C.red);
    }
    // ---- the screen
    ST.screens(
      ph,
      t,
      [
        [ch.start + 0.3, { mode: 'quick', wifi: 0, plane: 1, vpn: 0 }],
        [B2 + 0.3, { mode: 'pass', n: 11 * prog(t, tKata - 0.2, tSalah - 0.25), show: 0 }],
        [tSalah - 0.1, { mode: 'pass', n: 11, bad: 7, show: 0 }],
        [tMenolak - 0.1, { mode: 'pass', n: 11, bad: 7, show: 0, err: 1 }],
        [B3 + 0.3, { mode: 'list', state: 'scan', spin: t * 4 }],
        [tLemah + 0.5, { mode: 'list', state: 'no' }],
        [B5 + 0.3, { mode: 'list', state: 'scan', spin: t * 4, ghost5: 1 }],
        [B6 + 0.3, { mode: 'net', up: 0 }],
        [tUpdate - 0.1, { mode: 'net', up: 1 }],
      ],
      { mode: 'list', state: 'scan', spin: 0 },
      0.3,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // WiFi off
    P('WIFI MATI', B1 + 0.3, tMode - 0.2, { icon: 'wifi' });
    P('ATAU MODE PESAWAT', tMode - 0.1, B2 + 0.1, { fill: C.red, icon: 'plane' });
    // the password
    P('KATA SANDI', B2 + 0.3, tSalah - 0.2, { icon: 'lock' });
    P('SALAH SATU HURUF', tSalah - 0.1, tMenolak - 0.2, { fill: C.red, icon: 'bang' });
    P('DITOLAK', tMenolak - 0.1, B3 + 0.1, { fill: C.red, icon: 'cross' });
    // a weak signal
    P('SINYAL LEMAH', B3 + 0.3, tJarak - 0.2, { icon: 'signal' });
    P('TERLALU JAUH', tJarak - 0.1, tTerhalang - 0.2);
    P('TERHALANG DINDING', tTerhalang - 0.1, tPutus - 0.2, { icon: 'door' });
    P('PUTUS-NYAMBUNG', tPutus - 0.1, B4 + 0.1, { fill: C.red, icon: 'wave' });
    // a stuck router
    P('ROUTER MACET', B4 + 0.3, tSemua - 0.2, { fill: C.red, icon: 'bang' });
    P('SEMUA PERANGKAT TERPUTUS', tSemua - 0.1, B5 + 0.1, { size: 40, fill: C.red, icon: 'laptop' });
    // a network that is not visible
    P('JARINGAN TIDAK TERLIHAT', B5 + 0.3, tFrekuensi - 0.2, { size: 40, icon: 'eye' });
    P('FREKUENSI 5 GHz', tFrekuensi - 0.1, B6 + 0.1, { icon: 'wifi' });
    // the network settings
    P('PENGATURAN JARINGAN', B6 + 0.3, tUpdate - 0.2, { icon: 'gear' });
    P('SETELAH UPDATE SISTEM', tUpdate - 0.1, END, { size: 40, icon: 'download' });
  }

  return { draw, over };
}
