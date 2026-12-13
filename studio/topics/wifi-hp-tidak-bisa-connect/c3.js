// Chapter 3 — the easy steps. Step 1: a fingertip taps the WiFi tile and the airplane mode tile of
// the quick settings; the router's waves start to pulse. Step 2: the password is typed again, the
// eye shows the letters and the phone connects. Step 3: the router is far away and the meter shows
// one bar; the phone slides closer and the meter fills up.
import { POS, STEP_POS, stepToken, packets, routerTop, waveRun, fingerSeq } from './set.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, draw3d, pill, kicker, mixHex, MOVE } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const B1 = s0('c3s1') - 0.35;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const B4 = s0('c3s4') - 0.35;
  const END = ch.end + 0.5;
  const tNyalakan = wt('c3s1', 'nyalakan');
  const tMatikan = wt('c3s1', 'matikan');
  const tKetuk = wt('c3s2', 'ketuk');
  const tKetik = wt('c3s3', 'Ketik');
  const tTampilkan = wt('c3s3', 'tampilkan');
  const tHuruf = wt('c3s3', 'huruf');
  const tMeleset = wt('c3s3', 'meleset');
  const tDekatkan = wt('c3s4', 'dekatkan');
  const tKalau = wt('c3s4', 'Kalau');
  const tPenuh = wt('c3s4', 'penuh');
  const tJaraknya = wt('c3s4', 'jaraknya');
  const FAR = [2.25, 0, -0.5];
  const GREEN = '#7fd1a8';

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('click', tNyalakan, { gain: 0.5 });
  K.ev('ding', tNyalakan + 0.25, { gain: 0.4 });
  K.ev('click', tMatikan, { gain: 0.5 });
  K.ev('ding', tMatikan + 0.25, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.45 });
  K.ev('click', tKetuk, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 11; i++) K.ev('keypop', tKetik - 0.1 + i * 0.123, { gain: 0.4 });
  K.ev('click', tTampilkan, { gain: 0.5 });
  K.ev('chime', tMeleset + 0.15, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('error', B4 + 0.8, { gain: 0.35 });
  K.ev('whoosh', tDekatkan - 0.1, { gain: 0.45 });
  K.ev('chime', tPenuh - 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.2, 1.25, 0.4], yaw: 8, pitch: 12, dist: 12.6, fov: 30, blur: 0 }],
    [tNyalakan + 0.5, { look: [0.45, 1.25, 0.3], yaw: 2, pitch: 10, dist: 11.6, fov: 30, blur: 0.7, focus: [0, 1.4, 0], ease: MOVE.glide }],
    [B2, { look: [0.45, 1.25, 0.3], yaw: 0, pitch: 10, dist: 11.4, fov: 30, blur: 0.7, focus: [0, 1.4, 0], ease: MOVE.drift }],
    // the tap on the WiFi tile
    [tKetuk + 0.5, { look: [0.0, 1.75, 0.2], yaw: -6, pitch: 7, dist: 7.6, fov: 30, blur: 1.4, focus: [0, 1.8, 0.05], ease: MOVE.push }],
    [B3, { look: [0.0, 1.75, 0.2], yaw: -8, pitch: 7, dist: 7.4, fov: 30, blur: 1.4, focus: [0, 1.8, 0.05], ease: MOVE.drift }],
    // the password
    [tKetik + 0.4, { look: [0.0, 1.75, 0.2], yaw: 5, pitch: 6, dist: 6.6, fov: 30, blur: 1.6, focus: [0, 1.8, 0.05], ease: MOVE.glide }],
    [B4, { look: [0.0, 1.75, 0.2], yaw: 8, pitch: 6, dist: 6.4, fov: 30, blur: 1.6, focus: [0, 1.8, 0.05], ease: MOVE.drift }],
    // the phone moves to the router
    [tDekatkan + 0.6, { look: [0.6, 1.1, 0.3], yaw: 4, pitch: 13, dist: 15.5, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.6, 1.1, 0.3], yaw: 8, pitch: 13, dist: 15.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('easy');
    const p = ST.props();
    const ph = p.phone;
    // ---- the router and the phone: WiFi on, then the phone moves closer
    const on = E.inOutCubic(prog(t, tNyalakan + 0.1, tNyalakan + 0.5));
    const far = E.inOutCubic(prog(t, B4 + 0.1, B4 + 0.9));
    const near = E.inOutCubic(prog(t, tDekatkan - 0.1, tDekatkan + 1.3));
    const full = E.inOutCubic(prog(t, tPenuh - 0.6, tPenuh + 0.3));
    p.router.position.set(lerp(POS.router[0], FAR[0], far), 0, lerp(POS.router[2], FAR[2], far));
    p.mount.position.x = 0.4 * near;
    p.router.userData.leds([0, 1, 2, 3, 4].map(() => on), mixHex('#ffc857', GREEN, on));
    p.router.userData.wave(waveRun(t).map((v) => v * on), GREEN);
    // ---- the meter: nothing while WiFi is off, one bar far away, full near the router
    const mIn = E.outCubic(prog(t, ch.start + 0.2, ch.start + 1.0));
    p.meter.visible = mIn > 0.001;
    p.meter.position.set(POS.meter[0] - (1 - mIn) * 3.4, 0, POS.meter[2]);
    p.meter.userData.set(on * lerp(5, 1, far) + 4 * full * far, mixHex('#59c3f0', '#ff6b5e', far * (1 - full)));
    // ---- the packets
    const top = [p.mount.position.x, 2.3, 0.1];
    const pk = t < B3 ? on * (1 - E.inOutCubic(prog(t, B3 - 0.4, B3))) : t < B4 ? E.inOutCubic(prog(t, tMeleset + 0.1, tMeleset + 0.5)) * (1 - E.inOutCubic(prog(t, B4 - 0.4, B4))) : full * far;
    const sprites = packets(K, t, routerTop(p), top, 6, 0.5, [0.5, 1.0, 0.75], pk * 0.9, 0.6);
    // ---- the fingertip
    if (t < B3 + 0.5) fingerSeq(K, p, t, [[tNyalakan, ST.px(ph, 98, 163)], [tMatikan, ST.px(ph, 262, 163)], [tKetuk, ST.px(ph, 98, 163)]]);
    else fingerSeq(K, p, t, [[tTampilkan, ST.px(ph, 306, 175)]]);
    // ---- the screen
    const Q = (wifi, plane, tap, tapK) => ({ mode: 'quick', wifi, plane, vpn: 0, tap, tapK });
    const P1 = { mode: 'pass', n: Math.floor(11 * prog(t, tKetik - 0.1, tKetik + 1.25) + 0.001), show: 0 };
    ST.screens(
      ph,
      t,
      [
        [tNyalakan - 0.15, Q(1, 1, 0, prog(t, tNyalakan, tNyalakan + 0.5))],
        [tMatikan - 0.15, Q(1, 0, 1, prog(t, tMatikan, tMatikan + 0.5))],
        [tKetuk - 0.1, Q(1, 0, 0, prog(t, tKetuk, tKetuk + 0.5))],
        [B3 + 0.2, P1],
        [tTampilkan - 0.1, { mode: 'pass', n: 11, show: 1 }],
        [tMeleset + 0.1, { mode: 'pass', n: 11, show: 1, ok: 1 }],
        [B4 + 0.3, { mode: 'list', state: 'scan', spin: t * 4 }],
        [tPenuh - 0.2, { mode: 'list', state: 'ok' }],
      ],
      Q(0, 1, -1, 0),
      0.25,
    );
    // ---- the token of the step
    stepToken(K, ST, t, 1, B1 + 0.2, B3 + 0.1, { hex: acc, pos: STEP_POS });
    stepToken(K, ST, t, 2, B3 + 0.3, B4 + 0.1, { hex: acc, pos: STEP_POS });
    stepToken(K, ST, t, 3, B4 + 0.3, END, { hex: acc, pos: STEP_POS });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // step 1
    kicker(1, rise(t, B1 + 0.2) * span(t, B1 + 0.2, B3 + 0.1));
    P('NYALAKAN WIFI', B1 + 0.5, tMatikan - 0.2, { icon: 'wifi' });
    P('MATIKAN MODE PESAWAT', tMatikan - 0.1, B2 + 0.1, { icon: 'plane' });
    P('BUKA PANEL CEPAT', B2 + 0.3, tKetuk - 0.2, { icon: 'grid' });
    P('KETUK IKON WIFI', tKetuk - 0.1, B3 + 0.1, { ok: true });
    // step 2
    kicker(2, rise(t, B3 + 0.3) * span(t, B3 + 0.3, B4 + 0.1));
    P('PERIKSA KATA SANDI', B3 + 0.5, tKetik - 0.2, { icon: 'lock' });
    P('KETIK ULANG', tKetik - 0.1, tTampilkan - 0.2, { icon: 'hash' });
    P('TAMPILKAN SANDI', tTampilkan - 0.1, tHuruf - 0.2, { icon: 'eye' });
    P('TIDAK ADA YANG MELESET', tHuruf - 0.1, B4 + 0.1, { ok: true });
    // step 3
    kicker(3, rise(t, B4 + 0.3) * span(t, B4 + 0.3, END));
    P('DEKATKAN KE ROUTER', B4 + 0.5, tKalau - 0.2, { icon: 'walk' });
    P('SINYAL PENUH', tPenuh - 0.1, tJaraknya - 0.2, { ok: true });
    P('JARAKNYA MASALAHNYA', tJaraknya - 0.1, END, { size: 40 });
  }

  return { draw, over };
}
