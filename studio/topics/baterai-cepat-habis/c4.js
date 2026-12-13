// Chapter 4 — the load. Three switches (GPS, Bluetooth, 5G) go off one after the other; the two
// sync tokens stop turning and only the one that is opened turns again; and the last shot is the
// warning: the phone runs hot, and the cushion of the sofa ends up on top of it while it charges.
import { POS, stepToken } from './set.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, kf, rig, pop, draw3d, plate, badge, ban, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const B1 = s0('c4s1') - 0.35;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const B4 = s0('c4s4') - 0.35;
  const END = ch.end + 0.5;
  const tMatikan = wt('c4s1', 'matikan');
  const tGPS = wt('c4s1', 'gps');
  const tBluetooth = wt('c4s1', 'bluetooth');
  const t5G = wt('c4s1', '5g');
  const tBatasi = wt('c4s2', 'batasi');
  const tEmail = wt('c4s2', 'email');
  const tSaat = wt('c4s3', 'saat');
  const tMembuka = wt('c4s3', 'membuka');
  const tSuhu = wt('c4s4', 'suhu');
  const tKepanasan = wt('c4s4', 'kepanasan');
  const tMenaruh = wt('c4s4', 'menaruh');
  const tBantal = wt('c4s4', 'bantal');
  const SW = [tGPS, tBluetooth, t5G];
  const SWPOS = [
    [1.1, 0, 0.85],
    [1.78, 0, 0.35],
    [2.4, 0, -0.15],
  ];
  const LAND = tBantal + 0.1;

  K.ev('whoosh', B1 + 0.05, { gain: 0.5 });
  K.ev('pop', tMatikan - 0.25, { gain: 0.5 });
  for (let i = 0; i < 3; i++) K.ev('tick', SW[i] - 0.1, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tBatasi - 0.25, { gain: 0.5 });
  K.ev('pop', tBatasi - 0.45, { gain: 0.4 });
  K.ev('pop', tBatasi - 0.33, { gain: 0.4 });
  K.ev('tick', tBatasi + 0.3, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('ding', tSaat, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('error', tKepanasan - 0.05, { gain: 0.4 });
  K.ev('whoosh', tMenaruh - 1.0, { gain: 0.4 });
  K.ev('thud', LAND - 0.03, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0.7, 1.6, 0.3], yaw: -6, pitch: 10, dist: 14.6, fov: 30, blur: 0 }],
    [tGPS + 0.2, { look: [0.8, 1.5, 0.3], yaw: 3, pitch: 10, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [0.8, 1.5, 0.3], yaw: 5, pitch: 10, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the sync tokens
    [tBatasi + 0.6, { look: [0.6, 1.5, 0.3], yaw: 9, pitch: 9, dist: 13.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.6, 1.5, 0.3], yaw: 11, pitch: 9, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [tMembuka + 0.5, { look: [0.45, 1.6, 0.3], yaw: 5, pitch: 8, dist: 12.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.45, 1.6, 0.3], yaw: 3, pitch: 8, dist: 12.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the phone runs hot
    [tKepanasan + 0.5, { look: [0.1, 1.68, 0.3], yaw: -3, pitch: 8, dist: 12.8, fov: 30, blur: 0, ease: MOVE.push }],
    // the cushion comes down
    [tMenaruh + 0.2, { look: [0.2, 1.75, 0.4], yaw: -6, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.pull }],
    [END, { look: [0.2, 1.75, 0.4], yaw: -9, pitch: 9, dist: 14.0, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    const io = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const out = (t0, d = 0.35) => E.inCubic(prog(t, t0, t0 + d));
    ST.begin();
    ST.zone('load');
    const p = ST.props();
    const ph = p.phone;
    const lvl = kf(t, [
      [B1, 0.42],
      [B2, 0.4],
      [B3, 0.38],
      [B4, 0.36],
      [tKepanasan, 0.33],
      [END, 0.2],
    ]);
    p.battery.position.set(-1.0, 0, 0.55);
    p.battery.userData.set(lvl);

    // ---- the token of the step
    stepToken(K, ST, t, 4, tMatikan - 0.25, tBatasi - 0.4, { hex: acc });
    stepToken(K, ST, t, 5, tBatasi - 0.25, tSuhu - 0.45, { hex: acc });

    // ---- shot 1: three switches go off
    const on = SW.map((t0) => 1 - io(t0 - 0.15, 0.3));
    const swOut = out(B2, 0.35);
    p.sw.forEach((s, i) => {
      if (i === 0) return;
      const k = pop(t, B1 + 0.45 + i * 0.14, 0.42) * (1 - swOut);
      if (k <= 0) return;
      s.visible = true;
      s.position.set(...SWPOS[i - 1]);
      s.rotation.y = -0.3;
      s.scale.setScalar(Math.max(0.001, 0.85 * k));
      s.userData.set(on[i - 1], '#6fcf97');
    });

    // ---- shot 2: the sync tokens stop; shot 3: only the one that is opened turns again
    const u = prog(t, tBatasi, tBatasi + 1);
    const v = prog(t, tSaat - 0.1, tSaat + 1.4);
    const t0 = tBatasi - 0.45;
    const ang = 2.6 * (Math.min(t, tBatasi) - t0) + 2.6 * (u - (u * u) / 2) + 3.9 * (v - (v * v) / 2);
    const still = 1 - io(tBatasi - 0.1, 0.6);
    const again = io(tSaat - 0.1, 0.3) * (1 - io(tSaat + 1.3, 0.3));
    p.sync.forEach((s, i) => {
      const k = pop(t, t0 + i * 0.12, 0.42) * (i === 0 ? 1 - out(B3, 0.35) : 1 - out(B4, 0.35));
      if (k <= 0) return;
      s.visible = true;
      s.position.set(i === 0 ? 1.2 : 1.95, 0, i === 0 ? 0.65 : 0.3);
      s.rotation.y = -0.3;
      s.scale.setScalar(Math.max(0.001, k));
      s.userData.set(ang, i === 0 ? still : Math.max(still, again), '#2f6fe0');
    });

    // ---- shot 4: charging, the phone runs hot, the cushion lands on it
    const hK = E.outCubic(prog(t, B4 + 0.3, B4 + 0.95));
    if (hK > 0.001) {
      p.charger.visible = true;
      p.charger.position.x = POS.charger[0] + (1 - hK) * 3.4;
      p.charger.userData.led(1);
      p.cable.visible = true;
      const cx = p.charger.position.x;
      p.cable.userData.setPath([
        [cx, 0.15, POS.charger[2] + 0.3],
        [cx - 0.25, 0.04, POS.charger[2] + 0.85],
        [0.5, 0.04, 1.1],
        [0.06, 0.05, 0.66],
        [0, 0.07, 0.38],
        [0, 0.31, 0.262],
      ]);
    }
    const fly = io(tMenaruh - 1.0, 1.0);
    if (fly > 0) {
      const k = E.inCubic(prog(t, tMenaruh - 0.05, LAND));
      const d = Math.max(0, t - LAND);
      const bounce = Math.exp(-d / 0.12) * Math.sin(d * 30) * 0.05;
      const H = [0.02, 6.4, 1.5];
      const R = [0.02, 1.5, 0.62];
      const pos = [0, 1, 2].map((j) => lerp(lerp(POS.pillow[j], H[j], fly), R[j], k));
      pos[1] += Math.sin(Math.PI * fly) * 1.0 + bounce;
      p.pillow.position.set(...pos);
      p.pillow.rotation.set(lerp(lerp(-0.3, -0.9, fly), -0.32, k), lerp(-0.25, 0.05, fly), 0.03);
    }

    // ---- screen
    const HOME = { mode: 'home', batt: lvl };
    const QUICK = { mode: 'quick', on, batt: lvl };
    const SYNC = { mode: 'sync', on: [still, still], spin: still, ph: t * 1.2, batt: lvl };
    const APP = { mode: 'app', p: again > 0.05 ? 1 : 0, ph: t * 1.2, batt: lvl };
    const HOT = { mode: 'hot', v: lerp(34, 44, io(tSuhu - 0.3, 2.2)), batt: lvl };
    ST.screens(ph, t, [
      [B1 + 0.2, QUICK],
      [B2 + 0.2, SYNC],
      [B3 + 0.2, APP],
      [B4 + 0.2, HOT],
    ], HOME);

    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const Y = 392;
    const o1 = span(t, tMatikan - 0.3, tGPS - 0.3);
    plate('MATIKAN FITUR', W / 2, Y, rise(t, tMatikan - 0.3) * o1, { align: 'center', size: 44, fill: acc });
    const o1b = span(t, tGPS - 0.2, B2 + 0.1);
    plate('GPS, BLUETOOTH, 5G', W / 2, Y, rise(t, tGPS - 0.2) * o1b, { align: 'center', size: 44, fill: acc });
    badge('switch', W / 2, 500, 40, rise(t, tGPS + 0.1, 0.45) * o1b, acc);
    const o2 = span(t, tBatasi - 0.3, tEmail - 0.3);
    plate('BATASI SINKRONISASI', W / 2, Y, rise(t, tBatasi - 0.3) * o2, { align: 'center', size: 44, fill: acc });
    const o2b = span(t, tEmail - 0.2, B3 + 0.1);
    plate('EMAIL & MEDIA SOSIAL', W / 2, Y, rise(t, tEmail - 0.2) * o2b, { align: 'center', size: 42, fill: acc });
    badge('loop', W / 2, 500, 40, rise(t, tEmail + 0.1, 0.45) * o2b, acc);
    const o3 = span(t, tSaat - 0.3, B4 + 0.1);
    plate('SINKRONKAN SAAT DIBUKA', W / 2, Y, rise(t, tSaat - 0.3) * o3, { align: 'center', size: 40, fill: acc });
    badge('finger', W / 2, 500, 40, rise(t, tMembuka - 0.1, 0.45) * o3, acc);
    const o4 = span(t, tSuhu - 0.3, tKepanasan - 0.3);
    plate('HINDARI SUHU PANAS', W / 2, Y, rise(t, tSuhu - 0.3) * o4, { align: 'center', size: 44, fill: acc });
    badge('thermo', W / 2, 500, 40, rise(t, tSuhu, 0.45) * o4, C.red);
    const o4b = span(t, tKepanasan - 0.2, tMenaruh - 0.3);
    plate('BATERAI KEPANASAN', W / 2, Y, rise(t, tKepanasan - 0.2) * o4b, { align: 'center', size: 44, fill: C.red });
    const o4c = span(t, tMenaruh - 0.2, END);
    plate('JANGAN DI BAWAH BANTAL', W / 2, Y, rise(t, tMenaruh - 0.2) * o4c, { align: 'center', size: 40, fill: C.red });
    badge('thermo', W / 2, 500, 38, rise(t, tBantal, 0.45) * o4c, acc);
    ban(W / 2, 500, 46, rise(t, tBantal + 0.2, 0.45) * o4c);
  }

  return { draw, over };
}
