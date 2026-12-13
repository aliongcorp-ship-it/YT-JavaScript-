// Chapter 5 — the finishing touches. The update arrow sinks into its tray and the app list turns
// green; the gauge of the battery health swings down, a new battery in its box and the case of the
// service centre arrive; and the last shot is about habits: unplug when full, never let the phone
// run flat.
import { POS, stepToken } from './set.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, pop, draw3d, plate, badge, ban, MOVE } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const B1 = s0('c5s1') - 0.35;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const END = ch.end + 0.5;
  const tPerbarui = wt('c5s1', 'perbarui');
  const tPembaruan = wt('c5s1', 'pembaruan');
  const tPerbaikan = wt('c5s1', 'perbaikan');
  const tAwet = wt('c5s1', 'awet');
  const tCek = wt('c5s2', 'cek');
  const tTurun = wt('c5s2', 'turun');
  const tGanti = wt('c5s2', 'ganti');
  const tServis = wt('c5s2', 'servis');
  const tCabut = wt('c5s3', 'cabut');
  const tPenuh = wt('c5s3', 'penuh');
  const tJangan = wt('c5s3', 'jangan');
  const tMati = wt('c5s3', 'mati');
  const UNPLUG = tPenuh + 0.15;

  K.ev('whoosh', B1 + 0.05, { gain: 0.5 });
  K.ev('pop', tPerbarui - 0.25, { gain: 0.5 });
  K.ev('click', tPembaruan - 0.1, { gain: 0.5 });
  K.ev('chime', tPembaruan + 0.05, { gain: 0.45 });
  for (let i = 0; i < 3; i++) K.ev('tick', tPembaruan + 0.5 + i * 0.45, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tCek - 0.25, { gain: 0.5 });
  K.ev('error', tTurun - 0.1, { gain: 0.4 });
  K.ev('pop', tGanti - 0.3, { gain: 0.45 });
  K.ev('pop', tServis - 0.3, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('ding', tPenuh - 0.05, { gain: 0.45 });
  K.ev('click', UNPLUG + 0.1, { gain: 0.5 });
  K.ev('error', tMati - 0.05, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0.45, 1.62, 0.3], yaw: -6, pitch: 9, dist: 14.0, fov: 30, blur: 0 }],
    [tPerbarui + 0.7, { look: [0.55, 1.5, 0.3], yaw: 4, pitch: 9, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [0.55, 1.5, 0.3], yaw: 6, pitch: 9, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the gauge
    [tCek + 0.6, { look: [0.6, 1.5, 0.3], yaw: 9, pitch: 9, dist: 13.2, fov: 30, blur: 0, ease: MOVE.glide }],
    // macro: the needle swings down
    [tTurun + 0.3, { look: [1.35, 0.86, -0.2], yaw: 12, pitch: 6, dist: 6.6, fov: 30, blur: 1.5, focus: [1.35, 0.8, -0.1], ease: MOVE.push }],
    [tGanti + 0.1, { look: [1.35, 0.78, 0.15], yaw: 15, pitch: 7, dist: 7.6, fov: 30, blur: 1.3, focus: [1.5, 0.5, 0.9], ease: MOVE.drift }],
    [tServis + 0.7, { look: [0.6, 1.45, 0.4], yaw: 7, pitch: 10, dist: 13.6, fov: 30, blur: 0, ease: MOVE.pull }],
    [B3, { look: [0.6, 1.45, 0.4], yaw: 5, pitch: 10, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // charging
    [tCabut + 0.4, { look: [0.45, 1.5, 0.4], yaw: -2, pitch: 9, dist: 12.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.35, 1.55, 0.4], yaw: -6, pitch: 9, dist: 13.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    const io = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const out = (t0, d = 0.35) => E.inCubic(prog(t, t0, t0 + d));
    ST.begin();
    ST.zone('final');
    const p = ST.props();
    const ph = p.phone;
    p.battery.position.set(-1.05, 0, 0.55);

    // ---- the token of the step
    stepToken(K, ST, t, 6, tPerbarui - 0.25, tCek - 0.4, { hex: acc });
    stepToken(K, ST, t, 7, tCek - 0.25, tCabut - 0.4, { hex: acc });

    // ---- shot 1: the update arrow sinks into its tray
    const upK = pop(t, B1 + 0.45, 0.42) * (1 - out(B2, 0.35));
    if (upK > 0) {
      p.update.visible = true;
      p.update.position.set(1.5, 0, 0.45);
      p.update.rotation.y = -0.3;
      p.update.scale.setScalar(Math.max(0.001, upK));
      p.update.userData.set(io(tPerbarui - 0.1, tPembaruan - tPerbarui - 0.1), io(tPembaruan - 0.1, 0.3), '#6fcf97');
    }

    // ---- shot 2: the gauge, the new battery, the service case
    const gauge = lerp(1, 0.62, io(tTurun - 0.6, 1.0));
    const dK = pop(t, B2 + 0.4, 0.42) * (1 - out(B3, 0.35));
    if (dK > 0) {
      p.dial.visible = true;
      p.dial.position.set(1.35, 0, -0.25);
      p.dial.rotation.y = -0.2;
      p.dial.scale.setScalar(Math.max(0.001, 1.15 * dK));
      p.dial.userData.set(gauge);
    }
    const box = E.outCubic(prog(t, tGanti - 0.35, tGanti + 0.3)) * (1 - out(B3, 0.35));
    if (box > 0) {
      p.cellBox.visible = true;
      p.cellBox.position.set(lerp(4.4, 1.0, box), 0, 0.95);
      p.cellBox.rotation.y = -0.25;
    }
    const srv = E.outCubic(prog(t, tServis - 0.35, tServis + 0.3)) * (1 - out(B3, 0.35));
    if (srv > 0) {
      p.service.visible = true;
      p.service.position.set(lerp(4.6, 2.05, srv), 0, 0.8);
      p.service.rotation.y = -0.35;
    }

    // ---- shot 3: charging, then the plug comes out
    const un = io(UNPLUG, 0.5);
    const hK = E.outCubic(prog(t, B3 + 0.3, B3 + 0.95));
    if (hK > 0.001) {
      p.charger.visible = true;
      p.charger.position.x = POS.charger[0] + (1 - hK) * 3.4;
      p.charger.userData.led(1 - un);
      p.cable.visible = true;
      const cx = p.charger.position.x;
      const mix = (a, b) => a.map((v, j) => lerp(v, b[j], un));
      p.cable.userData.setPath([
        [cx, 0.15, POS.charger[2] + 0.3],
        [cx - 0.25, 0.04, POS.charger[2] + 0.85],
        [0.6, 0.04, 1.15],
        mix([0.06, 0.05, 0.66], [0.45, 0.04, 1.05]),
        mix([0, 0.07, 0.38], [0.3, 0.04, 1.0]),
        mix([0, 0.31, 0.262], [0.2, 0.04, 0.9]),
      ]);
    }

    // ---- the battery: steady, then full, then flat
    const charge = io(tCabut - 1.6, tPenuh - tCabut + 1.3);
    const flat = io(tJangan - 0.1, 1.3);
    const lvl = t < B3 ? 0.5 : lerp(lerp(0.5, 1, charge), 0, flat);
    p.battery.userData.set(lvl);

    // ---- screen
    const HOME = { mode: 'home', batt: lvl };
    const UPDATE = { mode: 'update', p: 100 * io(tPerbarui - 0.1, tPembaruan - tPerbarui - 0.1), ph: t * 1.2, batt: lvl };
    const APPS = { mode: 'apps', n: Math.floor(6 * prog(t, tPembaruan + 0.3, tAwet + 0.1) + 0.001), batt: lvl };
    const HEALTH = { mode: 'health', p: lerp(100, 68, io(tTurun - 0.6, 1.0)), batt: lvl };
    const CHARGE = { mode: 'charge', p: lerp(0.55, 1, charge), plug: un < 0.5 ? 1 : 0, batt: lvl };
    const DEAD = { mode: 'dead', k: io(tMati - 0.1, 0.7) };
    ST.screens(ph, t, [
      [B1 + 0.2, UPDATE],
      [tPembaruan + 0.2, APPS],
      [B2 + 0.25, HEALTH],
      [B3 + 0.25, CHARGE],
      [UNPLUG + 0.5, HOME],
      [tMati - 0.1, DEAD],
    ], HOME);

    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const Y = 392;
    const o1 = span(t, tPerbarui - 0.3, tPembaruan - 0.25);
    plate('PERBARUI SISTEM & APLIKASI', W / 2, Y, rise(t, tPerbarui - 0.3) * o1, { align: 'center', size: 38, fill: acc });
    badge('cloud', W / 2, 500, 40, rise(t, tPerbarui, 0.45) * o1, acc);
    const o1b = span(t, tPembaruan - 0.15, B2 + 0.1);
    plate('BATERAI LEBIH AWET', W / 2, Y, rise(t, tPembaruan - 0.15) * o1b, { align: 'center', size: 44, fill: C.green });
    badge('battery', W / 2, 500, 40, rise(t, tPerbaikan, 0.45) * o1b, C.green);
    const o2 = span(t, tCek - 0.3, tTurun - 0.35);
    plate('CEK KESEHATAN BATERAI', W / 2, Y, rise(t, tCek - 0.3) * o2, { align: 'center', size: 40, fill: acc });
    badge('search', W / 2, 500, 40, rise(t, tCek + 0.1, 0.45) * o2, acc);
    const o2b = span(t, tTurun - 0.25, tGanti - 0.3);
    plate('KAPASITAS TURUN BANYAK', W / 2, Y, rise(t, tTurun - 0.25) * o2b, { align: 'center', size: 38, fill: C.red });
    const o2c = span(t, tGanti - 0.2, B3 + 0.1);
    plate('GANTI DI SERVIS RESMI', W / 2, Y, rise(t, tGanti - 0.2) * o2c, { align: 'center', size: 42, fill: acc });
    badge('wrench', W / 2, 500, 40, rise(t, tServis, 0.45) * o2c, acc);
    const o3 = span(t, tCabut - 0.3, tJangan - 0.3);
    plate('CABUT SAAT PENUH', W / 2, Y, rise(t, tCabut - 0.3) * o3, { align: 'center', size: 44, fill: acc });
    badge('cable', W / 2, 500, 40, rise(t, tPenuh, 0.45) * o3, acc);
    const o3b = span(t, tJangan - 0.2, END);
    plate('JANGAN BIARKAN MATI', W / 2, Y, rise(t, tJangan - 0.2) * o3b, { align: 'center', size: 42, fill: C.red });
    badge('power', W / 2, 500, 38, rise(t, tMati, 0.45) * o3b, acc);
    ban(W / 2, 500, 46, rise(t, tMati + 0.2, 0.45) * o3b);
  }

  return { draw, over };
}
