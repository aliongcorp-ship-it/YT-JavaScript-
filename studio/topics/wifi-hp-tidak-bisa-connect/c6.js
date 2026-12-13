// Chapter 6 — the recap. The phone stands connected, the router breathes green. A fingertip taps
// each of the six tokens in turn and they light up: the order. If it still fails, the router turns
// red, the other devices stay connected and the antenna board shows that the adapter is the
// problem; the service sign comes in. Then the phone says goodbye, and the last shot is the router
// with its waves: see you in the next video.
import { POS, tokenPos, packets, routerTop, waveRun, fingerSeq } from './set.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, mixHex, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const B1 = s0('c6s1') - 0.35;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const END = ch.end + 0.5;
  const tNyalakan = wt('c6s1', 'nyalakan');
  const tPeriksa = wt('c6s1', 'periksa');
  const tDekatkan = wt('c6s1', 'dekatkan');
  const tRestart1 = wt('c6s1', 'restart');
  const tLupakan = wt('c6s1', 'lupakan');
  const tRestart2 = wt('c6s1', 'restart', 1);
  const tTetap = wt('c6s2', 'tetap');
  const tPerangkat = wt('c6s2', 'perangkat');
  const tKemungkinan = wt('c6s2', 'kemungkinan');
  const tAntena = wt('c6s2', 'antena');
  const tBawalah = wt('c6s2', 'Bawalah');
  const tVideo = wt('c6s3', 'video');
  const tBagikan = wt('c6s3', 'bagikan');
  const tTeman = wt('c6s3', 'teman');
  const tPutus = wt('c6s3', 'putus');
  const tSampai = wt('c6s3', 'Sampai');
  const STEP_T = [tNyalakan, tPeriksa, tDekatkan, tRestart1, tLupakan, tRestart2];
  const GREEN = '#7fd1a8';
  const RED = '#ff6b5e';
  const NOTE = ['NYALAKAN WIFI', 'PERIKSA SANDI', 'DEKATKAN KE ROUTER', 'RESTART ROUTER', 'LUPKAN JARINGAN', 'RESTART HP'];
  const COLS = ['#9be564', '#ffc857', '#5ad1c8', '#ff8a5c', '#c3a6ff', '#f5e6c8'];
  const TD = [0.25, 0.15, 0.96];
  const top = (i) => {
    const p = tokenPos(i);
    return [p[0], 0.432, p[2]];
  };
  const lerp01 = (a, b, k) => a + (b - a) * k;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  for (const t0 of STEP_T) K.ev('tick', t0 - 0.05, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('error', tTetap + 0.5, { gain: 0.4 });
  K.ev('pop', tPerangkat - 0.2, { gain: 0.4 });
  K.ev('pop', tKemungkinan - 0.15, { gain: 0.4 });
  K.ev('error', tAntena - 0.05, { gain: 0.4 });
  K.ev('whoosh', tBawalah - 0.3, { gain: 0.4 });
  K.ev('pop', tBawalah + 0.2, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tVideo - 0.2, { gain: 0.4 });
  K.ev('click', tBagikan, { gain: 0.5 });
  K.ev('chime', tTeman - 0.1, { gain: 0.45 });
  K.ev('chime', tSampai - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.15, 1.15, 0.5], yaw: -6, pitch: 15, dist: 13.8, fov: 30, blur: 0 }],
    [B2, { look: [0.15, 1.15, 0.5], yaw: 2, pitch: 15, dist: 13.5, fov: 30, blur: 0, ease: MOVE.drift }],
    // the antenna board and the service sign
    [tAntena + 0.3, { look: [1.0, 1.2, 0.5], yaw: 4, pitch: 10, dist: 11.3, fov: 30, blur: 0.6, focus: [0.9, 1.2, 0.6], ease: MOVE.glide }],
    [B3, { look: [1.0, 1.2, 0.5], yaw: 8, pitch: 10, dist: 11.0, fov: 30, blur: 0.6, focus: [0.9, 1.2, 0.6], ease: MOVE.drift }],
    // goodbye
    [tBagikan + 0.4, { look: [0.5, 1.35, 0.3], yaw: -4, pitch: 9, dist: 11.2, fov: 30, blur: 0.6, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [tSampai, { look: [0.5, 1.35, 0.3], yaw: -7, pitch: 9, dist: 10.9, fov: 30, blur: 0.6, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // the router: see you in the next video
    [tSampai + 1.3, { look: [0.75, 1.05, 0.2], yaw: -8, pitch: 9, dist: 10.2, fov: 30, blur: 0.6, focus: [0.8, 1.2, 0.1], ease: MOVE.push }],
    [END, { look: [0.75, 1.05, 0.2], yaw: -11, pitch: 9, dist: 9.9, fov: 30, blur: 0.6, focus: [0.8, 1.2, 0.1], ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('sum');
    const p = ST.props();
    const ph = p.phone;
    // ---- the router: green, red while the phone still fails, green again
    const fail = E.inOutCubic(prog(t, tTetap + 0.3, tTetap + 0.8)) * (1 - E.inOutCubic(prog(t, B3 + 0.05, B3 + 0.6)));
    const blink = 0.55 + 0.45 * Math.sin(t * 9);
    p.router.userData.leds([0, 1, 2, 3, 4].map((i) => (i < 2 ? lerp01(1, blink, fail) : lerp01(1, 0.06, fail))), mixHex(GREEN, RED, fail));
    p.router.userData.wave(waveRun(t).map((v) => v * (1 - fail)), GREEN);
    // ---- the meter and the packets
    const mIn = E.outCubic(prog(t, ch.start + 0.2, ch.start + 1.0));
    p.meter.visible = mIn > 0.001;
    p.meter.position.set(POS.meter[0] - (1 - mIn) * 3.4, 0, POS.meter[2]);
    p.meter.userData.set(5 * (1 - fail), mixHex(GREEN, RED, fail));
    const sprites = packets(K, t, routerTop(p), [0, 2.3, 0.1], 6, 0.5, [0.5, 1.0, 0.75], (1 - fail) * 0.9, 0.6);
    // ---- the six tokens light up one after the other
    p.tokens.forEach((tk, i) => {
      const k = pop(t, ch.start + 0.3 + i * 0.1, 0.42) * (1 - E.inCubic(prog(t, B2 + 0.1 + i * 0.05, B2 + 0.5 + i * 0.05)));
      if (k <= 0) return;
      const tp = tokenPos(i);
      const hop = 0.2 * Math.sin(Math.PI * prog(t, STEP_T[i] - 0.1, STEP_T[i] + 0.4));
      tk.visible = true;
      tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5 + hop, tp[2]);
      tk.rotation.set(0, -tp[0] * 0.12, 0);
      tk.scale.setScalar(Math.max(0.001, k));
      tk.userData.lit(E.outCubic(prog(t, STEP_T[i] - 0.05, STEP_T[i] + 0.3)), COLS[i]);
    });
    // ---- the fingertip taps each token
    if (t < B2 + 0.1) fingerSeq(K, p, t, STEP_T.map((t0, i) => [t0, top(i), TD]));
    // ---- still failing: the other devices are fine, the antenna of the phone is not
    const dk = pop(t, tPerangkat - 0.2, 0.42) * (1 - E.inCubic(prog(t, tBawalah + 0.5, tBawalah + 1.0)));
    if (dk > 0) {
      p.devices.forEach((b, i) => {
        const tp = POS.devices[i];
        b.visible = true;
        b.position.set(tp[0], (1 - Math.min(1, dk)) * 0.5, tp[2]);
        b.rotation.set(0, -0.18 + i * 0.18, 0);
        b.scale.setScalar(Math.max(0.001, dk));
        b.userData.lit(1, GREEN);
      });
    }
    const ak = pop(t, tKemungkinan - 0.15, 0.42) * (1 - E.inCubic(prog(t, tBawalah - 0.6, tBawalah - 0.2)));
    if (ak > 0) {
      p.antenna.visible = true;
      p.antenna.position.set(POS.antenna[0], (1 - Math.min(1, ak)) * 0.5, POS.antenna[2]);
      p.antenna.rotation.set(0, -0.3, 0);
      p.antenna.scale.setScalar(Math.max(0.001, ak));
      p.antenna.userData.lit(E.outCubic(prog(t, tAntena - 0.1, tAntena + 0.3)), C.red);
    }
    const sv = E.outCubic(prog(t, tBawalah - 0.2, tBawalah + 0.3)) * (1 - E.inCubic(prog(t, B3 + 0.05, B3 + 0.6)));
    if (sv > 0.001) {
      p.service.visible = true;
      p.service.position.set(POS.service[0], (1 - sv) * 0.5, POS.service[2]);
      p.service.rotation.set(0, -0.28, 0);
    }
    // ---- the screen
    ST.screens(
      ph,
      t,
      [
        [tTetap - 0.1, { mode: 'bad' }],
        [B3 + 0.2, { mode: 'ok' }],
        [tVideo - 0.15, { mode: 'share' }],
      ],
      { mode: 'list', state: 'ok' },
      0.25,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // the order of the six steps, each with its number
    P('URUTAN 6 LANGKAH', ch.start + 0.4, STEP_T[0] - 0.3);
    NOTE.forEach((name, i) => {
      const a = STEP_T[i] - 0.25;
      const b = i === NOTE.length - 1 ? B2 + 0.1 : STEP_T[i + 1] - 0.25;
      pill(name, W / 2, 392, rise(t, a, 0.3) * span(t, a, b, 0.25, 0.2), { size: 40, fill: acc, n: i + 1, nColor: COLS[i] });
    });
    // still failing
    P('TETAP TIDAK CONNECT?', B2 + 0.3, tPerangkat - 0.2, { fill: C.red, icon: 'bang' });
    P('PERANGKAT LAIN NORMAL', tPerangkat - 0.1, tKemungkinan - 0.2, { size: 40, icon: 'laptop' });
    P('ANTENA WIFI BERMASALAH', tAntena - 0.1, tBawalah - 0.2, { size: 40, fill: C.red, icon: 'chip' });
    P('BAWA KE SERVIS RESMI', tBawalah - 0.1, B3 + 0.1, { icon: 'shield' });
    // share
    P('VIDEO INI MEMBANTU', B3 + 0.3, tBagikan - 0.2);
    P('BAGIKAN KE TEMAN', tBagikan - 0.1, tPutus - 0.2, { icon: 'arrowR' });
    P('YANG WIFI-NYA PUTUS', tPutus - 0.1, tSampai - 0.2, { size: 40 });
    P('SAMPAI JUMPA', tSampai - 0.1, END, { ok: true });
  }

  return { draw, over };
}
