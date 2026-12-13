// Chapter 4 — the heavier steps. Step 4: a fingertip pulls the power plug of the router out and puts
// it on the desk, the LEDs go dark while a countdown runs, the plug goes back in and the router
// comes back green. Step 5: the fingertip taps "Lupakan jaringan" and connects again. Step 6: the
// power button is held, the screen goes black and the phone boots. If it still fails: the network
// settings are reset; the data safe stays and the password cards fly away.
import { POS, STEP_POS, stepToken, arcTo, packets, routerTop, waveRun, fingerSeq } from './set.js';
import { ROUTER } from './stage.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, kicker, bigNum, card, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const B1 = s0('c4s1') - 0.35;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const B4 = s0('c4s4') - 0.35;
  const END = ch.end + 0.5;
  const tCabut = wt('c4s1', 'Cabut');
  const tTunggu = wt('c4s1', 'tunggu');
  const tColokkan = wt('c4s1', 'colokkan');
  const tLupakan = wt('c4s2', 'lupakan');
  const tSambung = wt('c4s2', 'sambung');
  const tIni = wt('c4s2', 'Ini');
  const tMenghapus = wt('c4s2', 'menghapus');
  const tTekan = wt('c4s3', 'Tekan');
  const tMati = wt('c4s3', 'mati');
  const tNyalakan = wt('c4s3', 'nyalakan');
  const tReset = wt('c4s4', 'reset');
  const tFoto = wt('c4s4', 'Foto');
  const tAman = wt('c4s4', 'aman');
  const tSandi = wt('c4s4', 'sandi');
  const tHilang = wt('c4s4', 'hilang');
  const GREEN = '#7fd1a8';
  // the plug: in the socket, and pulled out by PULL and resting on the desk
  const PULL = 0.55;
  const DROP = 0.09;
  const PLUG0 = [POS.router[0] - ROUTER.w / 2 - 0.24, 0.04 + ROUTER.h / 2, POS.router[2] + 0.12];
  const PLUG1 = [PLUG0[0] - PULL, PLUG0[1] - DROP, PLUG0[2]];
  const grip = (p) => [p[0], p[1] + 0.05, p[2] + 0.03];
  const FD = [0.3, 0.12, 0.95];
  const SD = [0.92, -0.15, 0.36];
  // the plug travels with the fingertip
  const pulled = (t) => E.inOutCubic(prog(t, tCabut + 0.05, tCabut + 0.47)) * (1 - E.inOutCubic(prog(t, tColokkan, tColokkan + 0.42)));
  const tTap = tSambung + 0.5;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('click', tCabut, { gain: 0.5 });
  K.ev('thud', tCabut + 0.5, { gain: 0.3 });
  for (let i = 0; i < 10; i++) K.ev('tick', tTunggu + 0.05 + i * 0.12, { gain: 0.3 });
  K.ev('click', tColokkan + 0.4, { gain: 0.5 });
  K.ev('chime', tColokkan + 1.2, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('click', tLupakan, { gain: 0.5 });
  K.ev('pop', tLupakan + 0.3, { gain: 0.4 });
  K.ev('click', tTap, { gain: 0.5 });
  K.ev('chime', tTap + 0.75, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('click', tTekan, { gain: 0.5 });
  K.ev('thud', tMati, { gain: 0.4 });
  K.ev('chime', tNyalakan + 0.8, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('click', tReset, { gain: 0.5 });
  K.ev('pop', tFoto - 0.2, { gain: 0.4 });
  K.ev('ding', tAman, { gain: 0.4 });
  for (let i = 0; i < 3; i++) K.ev('pop', tSandi - 0.3 + i * 0.1, { gain: 0.35 });
  for (let i = 0; i < 3; i++) K.ev('whoosh', tHilang + i * 0.08, { gain: 0.3 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.3, 1.0, 0.4], yaw: -6, pitch: 13, dist: 14.2, fov: 30, blur: 0 }],
    [B1 + 1.5, { look: [0.3, 1.0, 0.4], yaw: -3, pitch: 13, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [tCabut - 0.3, { look: [0.68, 1.15, 0.4], yaw: 4, pitch: 14, dist: 9.8, fov: 30, blur: 0.8, focus: [0.8, 0.2, 0.4], ease: MOVE.glide }],
    [B2, { look: [0.68, 1.15, 0.4], yaw: 7, pitch: 14, dist: 9.5, fov: 30, blur: 0.8, focus: [0.8, 0.2, 0.4], ease: MOVE.drift }],
    // the page of the network
    [tLupakan + 0.3, { look: [0.78, 1.45, 0.3], yaw: 6, pitch: 8, dist: 10.5, fov: 30, blur: 0.8, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [B3, { look: [0.78, 1.45, 0.3], yaw: 9, pitch: 8, dist: 10.2, fov: 30, blur: 0.8, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // the power button
    [tTekan + 0.3, { look: [0.78, 1.45, 0.3], yaw: 12, pitch: 8, dist: 10.5, fov: 30, blur: 0.7, focus: [0.3, 1.5, 0], ease: MOVE.glide }],
    [B4, { look: [0.78, 1.45, 0.3], yaw: 15, pitch: 8, dist: 10.2, fov: 30, blur: 0.7, focus: [0.3, 1.5, 0], ease: MOVE.drift }],
    // the reset
    [tReset + 0.4, { look: [0.5, 1.05, 0.4], yaw: -4, pitch: 11, dist: 10.6, fov: 30, blur: 0.6, focus: [0.6, 1.2, 0.5], ease: MOVE.glide }],
    [END, { look: [0.5, 1.05, 0.4], yaw: -7, pitch: 11, dist: 10.3, fov: 30, blur: 0.6, focus: [0.6, 1.2, 0.5], ease: MOVE.drift }],
  ]);

  /** The countdown figure with its unit, centred on x. */
  function countDown(n) {
    const ctx = K.ctx;
    const size = 112;
    ctx.save();
    ctx.font = `800 ${size}px ${K.DISPLAY}`;
    ctx.letterSpacing = `${-size * 0.03}px`;
    const w = ctx.measureText(String(n)).width;
    ctx.font = `700 ${size * 0.36}px ${K.DISPLAY}`;
    ctx.letterSpacing = '0px';
    const uw = ctx.measureText('detik').width;
    ctx.restore();
    bigNum(String(n), W / 2 - (w + size * 0.07 + uw) / 2, 592, size, C.paper, { unit: 'detik', align: 'left' });
  }

  function draw(t) {
    ST.begin();
    ST.zone('load');
    const p = ST.props();
    const ph = p.phone;
    // ---- the router: unplugged and dark, plugged in and booting
    const out = pulled(t);
    const plug = p.router.userData.plug;
    plug.position.set(-ROUTER.w / 2 - PULL * out, 0.04 + ROUTER.h / 2 - DROP * out, 0.12);
    plug.userData.pull(PULL * out, DROP * out);
    const leds = [0, 1, 2, 3, 4].map((i) => (t < tCabut ? 1 : t < tColokkan + 0.5 ? 1 - E.outCubic(prog(t, tCabut + 0.1, tCabut + 0.45)) : E.outCubic(prog(t, tColokkan + 0.55 + i * 0.09, tColokkan + 0.75 + i * 0.09))));
    p.router.userData.leds(leds, GREEN);
    const live = t < tCabut ? 1 : t < tColokkan + 1.0 ? 0 : E.inOutCubic(prog(t, tColokkan + 1.0, tColokkan + 1.5));
    p.router.userData.wave(waveRun(t).map((v) => v * live), GREEN);
    // ---- the meter and the packets
    const mIn = E.outCubic(prog(t, ch.start + 0.2, ch.start + 1.0));
    p.meter.visible = mIn > 0.001;
    p.meter.position.set(POS.meter[0] - (1 - mIn) * 3.4, 0, POS.meter[2]);
    p.meter.userData.set(5 * live, GREEN);
    const sprites = packets(K, t, routerTop(p), [0, 2.3, 0.1], 6, 0.5, [0.5, 1.0, 0.75], live * 0.9, 0.6);
    // ---- the fingertip
    if (t < tCabut + 1.7) fingerSeq(K, p, t, [[tCabut, grip(PLUG0), FD], [tCabut + 0.55, grip(PLUG1), FD]]);
    else if (t < tColokkan + 1.7) fingerSeq(K, p, t, [[tColokkan, grip(PLUG1), FD], [tColokkan + 0.5, grip(PLUG0), FD]]);
    else if (t < B3) fingerSeq(K, p, t, [[tLupakan, ST.px(ph, 180, 370)], [tTap, ST.px(ph, 110, 263)]]);
    else if (t < B4) fingerSeq(K, p, t, [[tTekan, ST.side(ph, 0.35), SD], [tMati - 0.15, ST.side(ph, 0.35), SD]]);
    else fingerSeq(K, p, t, [[tReset, ST.px(ph, 253, 448)]]);
    // ---- what the reset does: the data stays, the saved passwords go
    const sk = pop(t, tFoto - 0.2, 0.42);
    if (sk > 0) {
      p.safe.visible = true;
      p.safe.position.set(POS.safe[0], (1 - Math.min(1, sk)) * 0.5, POS.safe[2]);
      p.safe.rotation.y = -0.25;
      p.safe.scale.setScalar(Math.max(0.001, sk));
      p.safe.userData.lit(E.outCubic(prog(t, tAman - 0.1, tAman + 0.3)), GREEN);
    }
    p.pass.forEach((q, i) => {
      const k = pop(t, tSandi - 0.3 + i * 0.1, 0.42);
      if (k <= 0) return;
      const P = POS.pass[i];
      const yaw = [-0.25, 0.1, 0.3][i];
      q.visible = true;
      q.position.set(P[0], P[1] + (1 - Math.min(1, k)) * 0.3, P[2]);
      q.rotation.set(-Math.PI / 2, 0, yaw);
      q.scale.setScalar(Math.max(0.001, k));
      arcTo(q, t, tHilang + i * 0.08, 0.6, P, [P[0] + 3.0, 0.5, P[2] + 0.8], 0.7, { rot0: [-Math.PI / 2, 0, yaw], spin: [0.8, 1.6, 0], scale: 0.7 });
    });
    // ---- the screen
    ST.screens(
      ph,
      t,
      [
        [B2 + 0.2, { mode: 'detail', tapLupa: prog(t, tLupakan, tLupakan + 0.5), tapSambung: 0, gone: 0 }],
        [tLupakan + 0.25, { mode: 'detail', gone: 1 }],
        [tTap - 0.35, { mode: 'list', state: 'scan', spin: t * 4, hi: t >= tTap - 0.1 ? 0 : -1 }],
        [tTap + 0.75, { mode: 'list', state: 'ok' }],
        [tTekan - 0.1, { mode: 'power', sel: 1 }],
        [tMati - 0.05, { off: 1 }],
        [tNyalakan - 0.05, { mode: 'boot', spin: t * 5 }],
        [tNyalakan + 0.75, { mode: 'lock' }],
        [B4 + 0.3, { mode: 'reset', tap: prog(t, tReset, tReset + 0.5), done: 0 }],
        [tReset + 0.3, { mode: 'reset', done: 1 }],
      ],
      { mode: 'ok' },
      0.25,
    );
    // ---- the token of the step
    stepToken(K, ST, t, 4, B1 + 0.2, B2 + 0.1, { hex: acc, pos: STEP_POS });
    stepToken(K, ST, t, 5, B2 + 0.3, B3 + 0.1, { hex: acc, pos: STEP_POS });
    stepToken(K, ST, t, 6, B3 + 0.3, B4 + 0.1, { hex: acc, pos: STEP_POS });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // step 4
    kicker(4, rise(t, B1 + 0.2) * span(t, B1 + 0.2, B2 + 0.1));
    P('RESTART ROUTER', B1 + 0.5, tCabut - 0.2, { icon: 'reset' });
    P('CABUT KABEL DAYA', tCabut - 0.1, tTunggu - 0.2, { icon: 'cable' });
    P('TUNGGU 10 DETIK', tTunggu - 0.1, tColokkan - 0.2, { icon: 'clock' });
    P('COLOKKAN LAGI', tColokkan - 0.1, B2 + 0.1, { ok: true });
    // the countdown while the router is off
    const cd = rise(t, tTunggu - 0.1, 0.35) * span(t, tTunggu - 0.1, tColokkan + 0.05, 0.3, 0.2);
    if (cd > 0.001) {
      card(W / 2 - 250, 476, 500, 150, cd, { r: 26 });
      K.ctx.save();
      K.ctx.globalAlpha *= Math.min(1, cd * 2.4);
      countDown(Math.max(0, Math.ceil(10 * (1 - prog(t, tTunggu, tColokkan - 0.1)))));
      K.ctx.restore();
    }
    // step 5
    kicker(5, rise(t, B2 + 0.3) * span(t, B2 + 0.3, B3 + 0.1));
    P('LUPKAN JARINGAN', B2 + 0.5, tSambung - 0.2, { icon: 'trash' });
    P('SAMBUNG KEMBALI', tSambung - 0.1, tIni - 0.2, { icon: 'wifi' });
    P('SAMBUNGAN LAMA DIHAPUS', tMenghapus - 0.1, B3 + 0.1, { size: 40, ok: true });
    // step 6
    kicker(6, rise(t, B3 + 0.3) * span(t, B3 + 0.3, B4 + 0.1));
    P('RESTART HP', B3 + 0.5, tTekan - 0.2, { icon: 'reset' });
    P('TEKAN & TAHAN DAYA', tTekan - 0.1, tMati - 0.2, { size: 40, icon: 'power' });
    P('LAYAR MATI', tMati - 0.1, tNyalakan - 0.2);
    P('NYALAKAN LAGI', tNyalakan - 0.1, B4 + 0.1, { ok: true });
    // if it still fails
    P('KALAU MASIH GAGAL', B4 + 0.3, tReset - 0.2);
    P('RESET PENGATURAN JARINGAN', tReset - 0.1, tFoto - 0.2, { size: 40, icon: 'reset' });
    P('FOTO & DATA AMAN', tFoto - 0.1, tSandi - 0.2, { ok: true });
    P('SANDI WIFI TERHAPUS', tSandi - 0.1, END, { fill: C.red, icon: 'trash' });
  }

  return { draw, over };
}
