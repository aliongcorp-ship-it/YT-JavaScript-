// Chapter 3 — the easy steps. The screen is dimmed, its brightness goes automatic and the dark
// mode comes on; the usage page shows where the power goes; the apps in the background are
// stopped one by one (their tiles go dark); and the power-saving switch on the right is flipped.
// The token of the step being explained stands in front of the dock.
import { stepToken } from './set.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, kf, rig, pop, draw3d, plate, badge, MOVE } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const B1 = s0('c3s1') - 0.35;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const B4 = s0('c3s4') - 0.35;
  const END = ch.end + 0.5;
  const tRedupkan = wt('c3s1', 'redupkan');
  const tOtomatis = wt('c3s1', 'otomatis');
  const tGelap = wt('c3s1', 'gelap');
  const tTerbesar = wt('c3s2', 'terbesar');
  const tHentikan = wt('c3s3', 'hentikan');
  const tTutup = wt('c3s3', 'tutup');
  const tBatasi = wt('c3s3', 'batasi');
  const tNyalakan = wt('c3s4', 'nyalakan');
  const tHemat = wt('c3s4', 'hemat');
  const tPerforma = wt('c3s4', 'performa');
  const tLatar = wt('c3s4', 'latar');
  const TILES = Array.from({ length: 6 }, (_, i) => tHentikan - 0.5 + i * 0.08);
  const OFF = Array.from({ length: 6 }, (_, i) => (i < 3 ? tTutup - 0.2 + i * 0.24 : tBatasi - 0.15 + (i - 3) * 0.22));

  K.ev('whoosh', B1 + 0.05, { gain: 0.5 });
  K.ev('pop', tRedupkan - 0.25, { gain: 0.5 });
  K.ev('tick', tOtomatis - 0.15, { gain: 0.5 });
  K.ev('tick', tGelap - 0.25, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tHentikan - 0.25, { gain: 0.5 });
  for (const t0 of TILES) K.ev('pop', t0 - 0.03, { gain: 0.35 });
  for (const t0 of OFF) K.ev('tick', t0 + 0.05, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tNyalakan - 0.25, { gain: 0.5 });
  K.ev('click', tHemat - 0.1, { gain: 0.5 });
  K.ev('chime', tHemat + 0.1, { gain: 0.45 });
  K.ev('tick', tLatar - 0.05, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0.25, 1.7, 0.3], yaw: -8, pitch: 9, dist: 14.2, fov: 30, blur: 0 }],
    [tRedupkan + 0.7, { look: [0.2, 1.7, 0.3], yaw: -2, pitch: 8, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [0.15, 1.7, 0.3], yaw: 1, pitch: 8, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the usage page
    [tTerbesar + 0.3, { look: [0.0, 1.72, 0.3], yaw: 4, pitch: 7, dist: 11.4, fov: 30, blur: 0, ease: MOVE.push }],
    [B3, { look: [0.0, 1.72, 0.3], yaw: 6, pitch: 7, dist: 11.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the apps on the right
    [tHentikan + 0.6, { look: [0.5, 1.75, 0.3], yaw: 9, pitch: 8, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.5, 1.75, 0.3], yaw: 11, pitch: 8, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // macro: the switch
    [tHemat + 0.35, { look: [1.42, 0.62, 0.5], yaw: 10, pitch: 9, dist: 6.6, fov: 30, blur: 1.4, focus: [1.5, 0.45, 0.6], ease: MOVE.push }],
    [tPerforma + 0.3, { look: [1.38, 0.64, 0.5], yaw: 7, pitch: 9, dist: 6.3, fov: 30, blur: 1.4, focus: [1.5, 0.45, 0.6], ease: MOVE.drift }],
    // back to the whole table
    [tLatar + 0.6, { look: [0.4, 1.7, 0.3], yaw: 0, pitch: 9, dist: 13.8, fov: 30, blur: 0, ease: MOVE.pull }],
    [END, { look: [0.35, 1.7, 0.3], yaw: -4, pitch: 9, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    const io = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    // smoothstep: a gentle ramp for the dark theme, so no single frame carries the whole change
    const ss = (t0, d) => { const x = prog(t, t0, t0 + d); return x * x * (3 - 2 * x); };
    ST.begin();
    ST.zone('easy');
    const p = ST.props();
    const ph = p.phone;
    const lvl = kf(t, [
      [B1, 0.5],
      [B2, 0.46],
      [B3, 0.42],
      [B4, 0.39],
      [END, 0.36],
    ]);
    p.battery.position.set(-1.1, 0, 0.5);
    p.battery.userData.set(lvl);

    // ---- the token of the step
    stepToken(K, ST, t, 1, tRedupkan - 0.25, tHentikan - 0.4, { hex: acc });
    stepToken(K, ST, t, 2, tHentikan - 0.25, tNyalakan - 0.4, { hex: acc });
    stepToken(K, ST, t, 3, tNyalakan - 0.25, END + 1, { hex: acc });

    // ---- the power-saving switch waits on the right
    const sw = io(tHemat - 0.12, 0.3);
    p.sw[0].visible = true;
    p.sw[0].position.set(1.5, 0, 0.55);
    p.sw[0].rotation.y = -0.32;
    p.sw[0].userData.set(sw, '#f2b84b');

    // ---- the apps in the background: their lights go out one by one
    const on = OFF.map((t0) => 1 - io(t0, 0.25));
    const lim = 1 - 0.12 * io(B4, 0.5);
    const blink = Math.sin(Math.PI * prog(t, tLatar - 0.1, tLatar + 0.9));
    p.tiles.forEach((tl, i) => {
      const k = pop(t, TILES[i], 0.42);
      if (k <= 0) return;
      const col = i % 2;
      const row = Math.floor(i / 2);
      tl.visible = true;
      tl.position.set(1.15 + col * 0.74 + (row % 2) * 0.1, 1.14 + row * 0.72, -0.05 - row * 0.1 + col * 0.2);
      tl.rotation.set(-0.12, -0.3, 0);
      tl.scale.setScalar(Math.max(0.001, k * lim));
      if (t < B4) tl.userData.led(on[i] * (0.62 + 0.38 * Math.sin(t * 5 + i * 1.3)), '#ff5a4a');
      else tl.userData.led(blink * 0.9, '#f2b84b');
    });

    // ---- screen
    const DISPLAY = { mode: 'display', v: lerp(1, 0.32, io(tRedupkan - 0.1, 1.6)), auto: io(tOtomatis - 0.2, 0.3), dark: ss(tGelap - 0.3, 0.45), batt: lvl };
    const USAGE = { mode: 'usage', k: E.outCubic(prog(t, B2 + 0.3, B2 + 1.5)), top: true, batt: lvl };
    const BG = { mode: 'bgapps', on, batt: lvl };
    const SAVER = { mode: 'saver', on: sw, batt: lvl };
    ST.screens(ph, t, [
      [B1 + 0.2, DISPLAY],
      [B2 + 0.25, USAGE],
      [B3 + 0.25, BG],
      [B4 + 0.25, SAVER],
    ], { mode: 'home', batt: lvl });

    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const Y = 392;
    const o1 = span(t, tRedupkan - 0.3, tOtomatis - 0.3);
    plate('REDUPKAN LAYAR', W / 2, Y, rise(t, tRedupkan - 0.3) * o1, { align: 'center', size: 44, fill: acc });
    badge('sun', W / 2, 500, 40, rise(t, tRedupkan, 0.45) * o1, acc);
    const o1b = span(t, tOtomatis - 0.2, tGelap - 0.35);
    plate('KECERAHAN OTOMATIS', W / 2, Y, rise(t, tOtomatis - 0.2) * o1b, { align: 'center', size: 44, fill: acc });
    const o1c = span(t, tGelap - 0.25, B2 + 0.1);
    plate('MODE GELAP', W / 2, Y, rise(t, tGelap - 0.25) * o1c, { align: 'center', size: 44, fill: acc });
    badge('moon', W / 2, 500, 40, rise(t, tGelap - 0.05, 0.45) * o1c, acc);
    const o2 = span(t, B2 + 0.2, B3 + 0.1);
    plate('PENGGUNA DAYA TERBESAR', W / 2, Y, rise(t, B2 + 0.2) * o2, { align: 'center', size: 40, fill: acc });
    badge('bolt', W / 2, 500, 40, rise(t, tTerbesar - 0.1, 0.45) * o2, acc);
    const o3 = span(t, tHentikan - 0.3, tTutup - 0.3);
    plate('HENTIKAN APLIKASI LATAR', W / 2, Y, rise(t, tHentikan - 0.3) * o3, { align: 'center', size: 42, fill: acc });
    const o3b = span(t, tTutup - 0.2, tBatasi - 0.25);
    plate('TUTUP YANG TIDAK DIPAKAI', W / 2, Y, rise(t, tTutup - 0.2) * o3b, { align: 'center', size: 40, fill: acc });
    const o3c = span(t, tBatasi - 0.15, B4 + 0.1);
    plate('BATASI YANG OTOMATIS', W / 2, Y, rise(t, tBatasi - 0.15) * o3c, { align: 'center', size: 42, fill: acc });
    badge('cross', W / 2, 500, 40, rise(t, tBatasi + 0.1, 0.45) * o3c, C.red);
    const o4 = span(t, tNyalakan - 0.3, tPerforma - 0.3);
    plate('MODE HEMAT DAYA', W / 2, Y, rise(t, tNyalakan - 0.3) * o4, { align: 'center', size: 44, fill: acc });
    badge('battery', W / 2, 500, 40, rise(t, tHemat, 0.45) * o4, C.amber);
    const o4b = span(t, tPerforma - 0.2, tLatar - 0.25);
    plate('PERFORMA TURUN', W / 2, Y, rise(t, tPerforma - 0.2) * o4b, { align: 'center', size: 44, fill: acc });
    badge('speed', W / 2, 500, 40, rise(t, tPerforma + 0.1, 0.45) * o4b, C.amber);
    const o4c = span(t, tLatar - 0.15, END);
    plate('AKTIVITAS LATAR DIBATASI', W / 2, Y, rise(t, tLatar - 0.15) * o4c, { align: 'center', size: 40, fill: acc });
    badge('lock', W / 2, 500, 40, rise(t, tLatar + 0.1, 0.45) * o4c, acc);
  }

  return { draw, over };
}
