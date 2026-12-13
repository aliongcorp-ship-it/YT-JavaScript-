// Chapter 5 — the last touches. The VPN tile is switched off and the shield sinks into the desk.
// The 5 GHz card sinks out of sight and the phone joins the 2,4 GHz network. The system and the
// firmware of the router are updated, a calendar with one day circled arrives: restart the router
// once a month. The waves keep pulsing and the packets flow.
import { POS, packets, routerTop, waveRun, fingerSeq } from './set.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const B1 = s0('c5s1') - 0.35;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const END = ch.end + 0.5;
  const tMatikan = wt('c5s1', 'Matikan');
  const tKarena = wt('c5s1', 'karena');
  const tTidak = wt('c5s2', 'tidak');
  const tSambung = wt('c5s2', 'sambung');
  const tPerbarui = wt('c5s3', 'Perbarui');
  const tFirmware = wt('c5s3', 'firmware');
  const tSebulan = wt('c5s3', 'sebulan');
  const tKebiasaan = wt('c5s3', 'Kebiasaan');
  const tSambungan = wt('c5s3', 'sambungan');
  const tStabil = wt('c5s3', 'stabil');
  const GREEN = '#7fd1a8';

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', ch.start + 0.2, { gain: 0.4 });
  K.ev('click', tMatikan + 0.1, { gain: 0.5 });
  K.ev('thud', tMatikan + 1.0, { gain: 0.3 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('pop', B2 + 0.15, { gain: 0.4 });
  K.ev('pop', B2 + 0.3, { gain: 0.4 });
  K.ev('whoosh', tTidak + 0.1, { gain: 0.4 });
  K.ev('chime', tSambung + 0.1, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 8; i++) K.ev('tick', tPerbarui + 0.1 + i * 0.17, { gain: 0.25 });
  K.ev('pop', tFirmware - 0.2, { gain: 0.4 });
  K.ev('ding', tFirmware + 1.2, { gain: 0.4 });
  K.ev('whoosh', tSebulan - 0.4, { gain: 0.4 });
  K.ev('chime', tKebiasaan - 0.1, { gain: 0.45 });
  K.ev('chime', tStabil - 0.05, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.5, 1.2, 0.4], yaw: 6, pitch: 11, dist: 11.4, fov: 30, blur: 0.6, focus: [0.5, 1.2, 0.4] }],
    [B2, { look: [0.5, 1.2, 0.4], yaw: 3, pitch: 11, dist: 11.0, fov: 30, blur: 0.6, focus: [0.5, 1.2, 0.4], ease: MOVE.drift }],
    // the two bands
    [tSambung + 0.3, { look: [0.8, 1.0, 0.5], yaw: -4, pitch: 12, dist: 10.2, fov: 30, blur: 0.6, focus: [1.4, 0.5, 0.9], ease: MOVE.glide }],
    [B3, { look: [0.8, 1.0, 0.5], yaw: -7, pitch: 12, dist: 9.9, fov: 30, blur: 0.6, focus: [1.4, 0.5, 0.9], ease: MOVE.drift }],
    // the updates and the calendar
    [tFirmware + 0.4, { look: [0.6, 1.15, 0.4], yaw: 5, pitch: 11, dist: 11.0, fov: 30, blur: 0.5, focus: [0.8, 1.0, 0.5], ease: MOVE.glide }],
    [tKebiasaan + 0.4, { look: [0.6, 1.15, 0.4], yaw: 9, pitch: 11, dist: 10.6, fov: 30, blur: 0.5, focus: [0.8, 1.0, 0.5], ease: MOVE.drift }],
    // a slow orbit of the whole desk
    [tStabil + 0.2, { look: [0.3, 1.25, 0.4], yaw: -8, pitch: 12, dist: 13.2, fov: 30, blur: 0, ease: MOVE.pull }],
    [END, { look: [0.3, 1.25, 0.4], yaw: 8, pitch: 12, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('final');
    const p = ST.props();
    const ph = p.phone;
    // ---- the router: its LEDs chase while the firmware is written
    const fwK = t >= tFirmware - 0.1 && t < tFirmware + 1.2;
    p.router.userData.leds([0, 1, 2, 3, 4].map((i) => (fwK ? 0.35 + 0.65 * Math.max(0, Math.sin(t * 10 - i * 1.2)) : 1)), GREEN);
    p.router.userData.wave(waveRun(t), GREEN);
    // ---- the shield sinks when the VPN is switched off
    const sk = pop(t, ch.start + 0.15, 0.42);
    const sink = E.inCubic(prog(t, tMatikan + 0.45, tMatikan + 1.05));
    if (sk > 0 && sink < 0.999) {
      p.shield.visible = true;
      p.shield.position.set(POS.shield[0], (1 - Math.min(1, sk)) * 0.5 - sink * 1.0, POS.shield[2]);
      p.shield.rotation.set(0, -0.2, 0);
      p.shield.scale.setScalar(Math.max(0.001, sk));
    }
    // ---- the two frequency bands
    const f5 = pop(t, B2 + 0.15, 0.42);
    if (f5 > 0) {
      const s5 = E.inCubic(prog(t, tTidak + 0.1, tTidak + 0.75));
      const q = p.freqs[0];
      q.visible = s5 < 0.999;
      q.position.set(POS.freq5[0], (1 - Math.min(1, f5)) * 0.5 - s5 * 1.3, POS.freq5[2]);
      q.rotation.y = -0.22;
      q.scale.setScalar(Math.max(0.001, f5));
      q.userData.lit(E.outCubic(prog(t, B2 + 0.4, B2 + 0.7)) * (1 - s5), '#59c3f0');
    }
    const f24 = pop(t, B2 + 0.3, 0.42) * (1 - E.inCubic(prog(t, B3 + 0.05, B3 + 0.5)));
    if (f24 > 0) {
      const q = p.freqs[1];
      q.visible = true;
      q.position.set(POS.freq24[0], (1 - Math.min(1, f24)) * 0.5, POS.freq24[2]);
      q.rotation.y = 0.12;
      q.scale.setScalar(Math.max(0.001, f24));
      q.userData.lit(E.outCubic(prog(t, tSambung - 0.1, tSambung + 0.3)), GREEN);
    }
    // ---- the firmware of the router, then the calendar
    const uk = pop(t, tFirmware - 0.2, 0.42) * (1 - E.inCubic(prog(t, tSebulan - 0.75, tSebulan - 0.4)));
    if (uk > 0) {
      p.update.visible = true;
      p.update.position.set(0.9, (1 - Math.min(1, uk)) * 0.5, 1.0);
      p.update.rotation.set(0, -0.2, 0);
      p.update.scale.setScalar(Math.max(0.001, uk));
      p.update.userData.lit(E.outCubic(prog(t, tFirmware, tFirmware + 0.3)), acc);
    }
    const ca = E.outCubic(prog(t, tSebulan - 0.35, tSebulan + 0.25));
    if (ca > 0.001) {
      p.calendar.visible = true;
      p.calendar.position.set(POS.calendar[0] + (1 - ca) * 3.6, 0, POS.calendar[2]);
      p.calendar.rotation.y = -0.3;
    }
    // ---- the meter and the packets
    const mIn = E.outCubic(prog(t, tKebiasaan + 0.6, tKebiasaan + 1.4));
    p.meter.visible = mIn > 0.001;
    p.meter.position.set(POS.meter[0] - (1 - mIn) * 3.4, 0, POS.meter[2]);
    p.meter.userData.set(5, GREEN);
    const pk = t < B3 ? E.inOutCubic(prog(t, tSambung, tSambung + 0.5)) : 1;
    const sprites = packets(K, t, routerTop(p), [0, 2.3, 0.1], 6, 0.5, [0.5, 1.0, 0.75], pk * 0.9, 0.6);
    // ---- the fingertip
    if (t < B2) fingerSeq(K, p, t, [[tMatikan + 0.1, ST.px(ph, 98, 263)]]);
    // ---- the screen
    ST.screens(
      ph,
      t,
      [
        [tMatikan - 0.05, { mode: 'quick', wifi: 1, plane: 0, vpn: 0, tap: 2, tapK: prog(t, tMatikan + 0.1, tMatikan + 0.6) }],
        [B2 + 0.25, { mode: 'list', state: 'scan', spin: t * 4, ghost5: 1 }],
        [tSambung - 0.05, { mode: 'list', state: 'ok' }],
        [B3 + 0.25, { mode: 'update', p: prog(t, tPerbarui, tFirmware + 0.3), fw: prog(t, tFirmware, tFirmware + 1.2) }],
      ],
      { mode: 'quick', wifi: 1, plane: 0, vpn: 1 },
      0.25,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // VPN
    P('MATIKAN VPN', B1 + 0.4, tKarena - 0.2, { icon: 'shield' });
    P('VPN MENGGANGGU SAMBUNGAN', tKarena - 0.1, B2 + 0.1, { size: 40 });
    // the bands
    P('5 GHz TIDAK TERLIHAT', B2 + 0.3, tSambung - 0.2, { icon: 'eye' });
    P('SAMBUNG KE 2,4 GHz', tSambung - 0.1, B3 + 0.1, { ok: true });
    // the updates and the habit
    P('PERBARUI SISTEM HP', B3 + 0.4, tFirmware - 0.2, { icon: 'download' });
    P('FIRMWARE ROUTER', tFirmware - 0.1, tSebulan - 0.2, { icon: 'chip' });
    P('RESTART SEBULAN SEKALI', tSebulan - 0.1, tKebiasaan - 0.2, { size: 40, icon: 'calendar' });
    P('KEBIASAAN KECIL', tKebiasaan - 0.1, tSambungan - 0.2);
    P('WIFI TETAP STABIL', tStabil - 0.1, END, { ok: true });
  }

  return { draw, over };
}
