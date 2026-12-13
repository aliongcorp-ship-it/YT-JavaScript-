// Chapter 2 — the causes: the screen, the apps in the background, heavy apps, a weak signal and
// the age of the battery. The battery prop on the left runs down from shot to shot. The last shot
// sends it away and brings a calendar: after 2-3 years the capacity blocks step down, and a new
// battery in a box is the sensible answer.
import { POS } from './set.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, kf, rig, pop, draw3d, plate, badge, sprite, MOVE } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const B1 = s0('c2s1') - 0.35;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const B5 = s0('c2s5') - 0.35;
  const END = ch.end + 0.5;
  const tLayar = wt('c2s1', 'layar');
  const tTerang = wt('c2s1', 'terang');
  const tGerak = wt('c2s1', 'geraknya');
  const tAplikasi = wt('c2s2', 'aplikasi');
  const tLatar = wt('c2s2', 'latar');
  const tBuka = wt('c2s2', 'buka');
  const tGame = wt('c2s3', 'game');
  const tVideo = wt('c2s3', 'video');
  const tMenguras = wt('c2s3', 'menguras');
  const tLemah = wt('c2s4', 'lemah');
  const tMencari = wt('c2s4', 'mencari');
  const tLift = wt('c2s4', 'lift');
  const tBasement = wt('c2s4', 'basement');
  const tUmur = wt('c2s5', 'umur');
  const t23 = wt('c2s5', '2–3');
  const tMenurun = wt('c2s5', 'menurun');
  const tGanti = wt('c2s5', 'ganti');
  const TILES = Array.from({ length: 6 }, (_, i) => tAplikasi - 0.45 + i * 0.08);

  K.ev('whoosh', B1 + 0.05, { gain: 0.5 });
  K.ev('error', tTerang - 0.05, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  for (const t0 of TILES) K.ev('pop', t0 - 0.03, { gain: 0.4 });
  K.ev('error', tLatar + 0.5, { gain: 0.35 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tGame - 0.4, { gain: 0.5 });
  K.ev('pop', tVideo - 0.3, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tLemah - 0.4, { gain: 0.45 });
  K.ev('error', tMencari - 0.05, { gain: 0.4 });
  K.ev('error', tLift + 0.1, { gain: 0.35 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('pop', tUmur - 0.5, { gain: 0.45 });
  K.ev('thud', tMenurun - 0.1, { gain: 0.35 });
  K.ev('thud', tMenurun + 0.35, { gain: 0.35 });
  K.ev('thud', tMenurun + 0.8, { gain: 0.35 });
  K.ev('chime', tGanti + 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0.1, 1.75, 0.3], yaw: -8, pitch: 9, dist: 14.4, fov: 30, blur: 0 }],
    [tTerang + 0.6, { look: [0.05, 1.72, 0.3], yaw: -2, pitch: 8, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [0.05, 1.72, 0.3], yaw: 1, pitch: 8, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the apps that run in the background, on the right
    [tAplikasi + 0.5, { look: [0.45, 1.68, 0.3], yaw: 8, pitch: 9, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.45, 1.68, 0.3], yaw: 10, pitch: 9, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // game and video
    [tGame + 0.4, { look: [0.42, 1.6, 0.3], yaw: 5, pitch: 9, dist: 13.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.42, 1.6, 0.3], yaw: 3, pitch: 9, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the mast that keeps searching
    [tLemah + 0.5, { look: [0.6, 1.75, 0.2], yaw: -5, pitch: 7, dist: 13.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [tLift, { look: [0.6, 1.75, 0.2], yaw: -8, pitch: 7, dist: 13.6, fov: 30, blur: 0, ease: MOVE.drift }],
    [tBasement + 0.9, { look: [0.45, 1.7, 0.2], yaw: -3, pitch: 8, dist: 12.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0.45, 1.7, 0.2], yaw: -1, pitch: 8, dist: 12.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // the calendar on the left
    [tUmur + 0.3, { look: [-0.25, 1.6, 0.3], yaw: -6, pitch: 8, dist: 13.2, fov: 30, blur: 0, ease: MOVE.glide }],
    // macro: 2-3 years
    [t23 + 0.45, { look: [-0.95, 0.7, 0.3], yaw: 14, pitch: 7, dist: 6.4, fov: 30, blur: 1.5, focus: [-1.12, 0.55, 0.35], ease: MOVE.push }],
    [tMenurun - 0.35, { look: [-0.95, 0.72, 0.3], yaw: 11, pitch: 7, dist: 6.0, fov: 30, blur: 1.5, focus: [-1.12, 0.55, 0.35], ease: MOVE.drift }],
    // the capacity blocks and the new battery
    [tMenurun + 0.9, { look: [0.32, 1.55, 0.4], yaw: 4, pitch: 9, dist: 14.0, fov: 30, blur: 0, ease: MOVE.pull }],
    [END, { look: [0.36, 1.55, 0.4], yaw: 7, pitch: 9, dist: 13.6, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    const io = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const out = (t0, d = 0.35) => E.inCubic(prog(t, t0, t0 + d));
    ST.begin();
    ST.zone('cause');
    const p = ST.props();
    const ph = p.phone;
    const sprites = [];

    // ---- the battery on the left runs down through the chapter, then leaves
    const lvl = kf(t, [
      [B1, 0.62],
      [B2, 0.47],
      [B3, 0.33],
      [B4, 0.21],
      [tLift, 0.18],
      [B5, 0.07],
    ]);
    const leave = out(B5, 0.6);
    p.battery.visible = leave < 1;
    p.battery.position.x = POS.battery[0] - leave * 3.8;
    p.battery.userData.set(lvl);

    // ---- shot 1: the brighter the screen, the faster it scrolls
    const bright = lerp(0.3, 1, io(tTerang - 0.35, 0.9));
    sprites.push(sprite([0, 1.62, 0.6], 1.5, [1, 0.95, 0.82], 0.13 * bright * (1 - out(B2, 0.4)), true));

    // ---- shot 2: six apps that run in the background
    const tilesOut = out(B3, 0.35);
    p.tiles.forEach((tl, i) => {
      const k = pop(t, TILES[i], 0.42) * (1 - tilesOut);
      if (k <= 0) return;
      const col = i % 2;
      const row = Math.floor(i / 2);
      tl.visible = true;
      tl.position.set(1.18 + col * 0.74 + (row % 2) * 0.1, 0.56 + row * 0.74, 0.2 - row * 0.12 + col * 0.2);
      tl.rotation.set(-0.12, -0.3, 0);
      tl.scale.setScalar(Math.max(0.001, k));
      tl.userData.led(0.62 + 0.38 * Math.sin(t * 5 + i * 1.3), '#ff5a4a');
    });

    // ---- shot 3: the heavy apps
    const bigOut = out(B4, 0.35);
    p.big.forEach((tl, i) => {
      const t0 = i === 0 ? tGame - 0.4 : tVideo - 0.3;
      const k = pop(t, t0, 0.42) * (1 - bigOut);
      if (k <= 0) return;
      tl.visible = true;
      tl.position.set(i === 0 ? 1.25 : 1.98, i === 0 ? 0.62 : 1.5, i === 0 ? 0.45 : 0.12);
      tl.rotation.set(-0.12, i === 0 ? -0.36 : -0.22, 0);
      tl.scale.setScalar(Math.max(0.001, k));
      tl.userData.led(E.outCubic(prog(t, t0, t0 + 0.3)), '#ff5a4a');
    });

    // ---- shot 4: the mast that never stops searching; the room goes dark in the lift
    const tw = pop(t, tLemah - 0.45, 0.45) * (1 - out(B5, 0.4));
    if (tw > 0) {
      p.tower.visible = true;
      p.tower.position.set(...POS.tower);
      p.tower.scale.setScalar(Math.max(0.001, tw));
      p.tower.userData.set((t - tLemah) * 0.85, E.outCubic(prog(t, tLemah - 0.2, tLemah + 0.3)), '#ff8a5c');
    }
    ST.dim = 0.62 * io(tLift - 0.3, 1.2) * (1 - io(B5 + 0.1, 0.9));

    // ---- shot 5: the age of the battery
    const cal = E.outCubic(prog(t, tUmur - 0.75, tUmur - 0.05));
    if (cal > 0) {
      p.calendar.visible = true;
      p.calendar.position.set(lerp(-4.4, -1.12, cal), 0, 0.3);
      p.calendar.rotation.y = 0.3;
      p.calendar.scale.setScalar(0.9);
    }
    const bt = [tMenurun - 0.15, tMenurun + 0.3, tMenurun + 0.75];
    p.bars.visible = t >= bt[0] - 0.05;
    p.bars.position.set(1.3, 0, 0.35);
    p.bars.rotation.y = -0.3;
    for (let i = 0; i < 3; i++) p.bars.userData.set(i, E.outCubic(prog(t, bt[i], bt[i] + 0.55)));
    const box = E.outCubic(prog(t, tGanti - 0.35, tGanti + 0.3));
    if (box > 0) {
      p.cellBox.visible = true;
      p.cellBox.position.set(lerp(4.6, 1.55, box), 0, 1.1);
      p.cellBox.rotation.y = -0.35;
    }

    // ---- screen
    const HOME = { mode: 'home', batt: lvl };
    const BRIGHT = { mode: 'bright', v: bright, ph: (t - B1) * 0.22 + Math.max(0, t - tGerak) * 0.8, batt: lvl };
    const BG = { mode: 'bgapps', on: [1, 1, 1, 1, 1, 1], batt: lvl };
    const GAME = { mode: 'game', ph: (t - B3) * 0.55, batt: lvl };
    const VIDEO = { mode: 'video', ph: (t - tVideo) * 0.5, batt: lvl };
    const SIGNAL = { mode: 'signal', ph: t * 1.3, sig: 0, batt: lvl };
    const HEALTH = { mode: 'health', p: lerp(100, 72, io(tMenurun - 0.5, 1.1)), batt: lvl };
    ST.screens(ph, t, [
      [B1 + 0.2, BRIGHT],
      [B2 + 0.2, BG],
      [tBuka - 0.25, HOME],
      [B3 + 0.3, GAME],
      [tVideo + 0.4, VIDEO],
      [B4 + 0.2, SIGNAL],
      [B5 + 0.3, HEALTH],
    ], HOME);

    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const Y = 392;
    const o1 = span(t, tLayar - 0.3, B2 + 0.1);
    plate('LAYAR TERLALU TERANG', W / 2, Y, rise(t, tLayar - 0.3) * o1, { align: 'center', size: 44, fill: acc });
    badge('sun', W / 2, 500, 40, rise(t, tTerang - 0.15, 0.45) * o1, acc);
    const o2 = span(t, tAplikasi - 0.3, B3 + 0.1);
    plate('APLIKASI LATAR BELAKANG', W / 2, Y, rise(t, tAplikasi - 0.3) * o2, { align: 'center', size: 40, fill: acc });
    badge('grid', W / 2, 500, 40, rise(t, tLatar - 0.1, 0.45) * o2, C.red);
    const o3 = span(t, tGame - 0.4, B4 + 0.1);
    plate('GAME DAN VIDEO', W / 2, Y, rise(t, tGame - 0.4) * o3, { align: 'center', size: 44, fill: acc });
    badge('game', W / 2, 500, 40, rise(t, tMenguras - 0.1, 0.45) * o3, C.red);
    const o4 = span(t, tLemah - 0.3, tLift - 0.25);
    plate('SINYAL LEMAH', W / 2, Y, rise(t, tLemah - 0.3) * o4, { align: 'center', size: 44, fill: acc });
    badge('signal', W / 2, 500, 40, rise(t, tMencari - 0.1, 0.45) * o4, C.red);
    const o4b = span(t, tLift - 0.15, B5 + 0.1);
    plate('LIFT DAN BASEMENT', W / 2, Y, rise(t, tLift - 0.15) * o4b, { align: 'center', size: 44, fill: acc });
    badge('search', W / 2, 500, 40, rise(t, tBasement - 0.1, 0.45) * o4b, C.red);
    const o5 = span(t, tUmur - 0.3, tMenurun - 0.5);
    plate('UMUR BATERAI', W / 2, Y, rise(t, tUmur - 0.3) * o5, { align: 'center', size: 44, fill: acc });
    badge('calendar', W / 2, 500, 40, rise(t, t23 - 0.1, 0.45) * o5, acc);
    const o5b = span(t, tMenurun - 0.4, tGanti - 0.25);
    plate('KAPASITAS MENURUN', W / 2, Y, rise(t, tMenurun - 0.4) * o5b, { align: 'center', size: 44, fill: C.amber });
    const o5c = span(t, tGanti - 0.2, END);
    plate('GANTI BATERAI', W / 2, Y, rise(t, tGanti - 0.2) * o5c, { align: 'center', size: 44, fill: C.green });
    badge('battery', W / 2, 500, 40, rise(t, tGanti + 0.1, 0.45) * o5c, C.green);
  }

  return { draw, over };
}
