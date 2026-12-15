// Chapter 3 — the scale in Indonesia. The phone is off the desk; the laptop is the report of the
// OJK and IASC. The counter runs up to 1,379 reports that point at AI while the tiles of the
// reports fill the desk. Then all but one tile sink away: only 13 reports at the end of 2024 — and
// the second bar shoots up to 1,366 for 2025 to mid-2026. Three plaques name the modus that were
// reported: deepfake videos of public figures, fake investments, calls with a cloned voice (the
// speaker plays it). At the end the card of the total: 737,686 reports of fraud.
import { tiles } from './set.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const B1 = s0('c3s1') - 0.35;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const B4 = s0('c3s4') - 0.35;
  const B5 = s0('c3s5') - 0.35;
  const END = ch.end + 0.5;
  const tMencatat = wt('c3s1', 'mencatat');
  const t1379 = wt('c3s1', '1.379');
  const t13 = wt('c3s2', '13');
  const tMelonjak = wt('c3s2', 'melonjak');
  const t1366 = wt('c3s2', '1.366');
  const tDeepfake = wt('c3s3', 'deepfake');
  const tInvestasi = wt('c3s3', 'investasi');
  const tSuara = wt('c3s4', 'suara');
  const tIASC = wt('c3s5', 'IASC');
  const t737 = wt('c3s5', '737.686');
  const tSampai = wt('c3s5', 'sampai');
  const RED = '#ff6b5e';
  const PLQ = [
    [-3.58, 0, 1.3],
    [-2.86, 0, 1.4],
    [-2.14, 0, 1.5],
  ];
  // the reports: four rows of ten small tiles on the desk in front of the laptop
  const layTiles = (p) => {
    const T = p.tiles.userData.tiles;
    T.forEach((tl, n) => {
      const i = n % 10;
      tl.mesh.position.x = (i - 4.5) * 0.27;
      tl.mesh.position.z = ((n - i) / 10) * 0.42;
      if (tl.mesh.visible) tl.mesh.scale.multiplyScalar(0.62);
    });
    p.tiles.position.set(1.35, 0, 0.85);
  };

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  for (let i = 0; i < 14; i++) K.ev('tick', tMencatat + i * 0.2, { gain: 0.22 });
  K.ev('ding', t1379 + 1.3, { gain: 0.35 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('pop', t13 - 0.1, { gain: 0.4 });
  K.ev('whoosh', t1366 - 0.2, { gain: 0.5 });
  K.ev('thud', t1366 + 1.2, { gain: 0.35 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tDeepfake - 0.1, { gain: 0.4 });
  K.ev('pop', tInvestasi - 0.1, { gain: 0.4 });
  K.ev('pop', tSuara - 0.1, { gain: 0.4 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('chime', t737 + 0.2, { gain: 0.45 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [1.3, 1.0, 0.3], yaw: 8, pitch: 16, dist: 12.8, fov: 30, blur: 0 }],
    [B2, { look: [1.3, 1.0, 0.3], yaw: 3, pitch: 16, dist: 12.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the two bars
    [t13 + 0.3, { look: [1.8, 1.2, 0.1], yaw: 4, pitch: 11, dist: 16.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [1.8, 1.2, 0.1], yaw: 7, pitch: 11, dist: 15.7, fov: 30, blur: 0, ease: MOVE.drift }],
    // the modus: three plaques
    [tDeepfake + 0.2, { look: [-2.55, 0.85, 0.8], yaw: 1, pitch: 12, dist: 11.6, fov: 30, blur: 0.5, focus: [-2.8, 0.4, 1.4], ease: MOVE.glide }],
    [B5, { look: [-2.55, 0.85, 0.8], yaw: 3, pitch: 12, dist: 11.4, fov: 30, blur: 0.5, focus: [-2.8, 0.4, 1.4], ease: MOVE.drift }],
    // the total: the card stands in front of the keyboard, below the screen with the list of modus
    [t737 - 0.3, { look: [1.92, 1.25, 0.3], yaw: -2, pitch: 14, dist: 16.0, fov: 30, blur: 0.6, focus: [2.6, 0.5, 2.9], ease: MOVE.glide }],
    [END, { look: [1.92, 1.25, 0.3], yaw: -5, pitch: 14, dist: 15.7, fov: 30, blur: 0.6, focus: [2.6, 0.5, 2.9], ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('scale');
    const p = ST.props();
    // ---- the tiles of the reports: all of them, only one, all of them again
    if (t < t13 - 0.45) tiles(K, p, t, { t0: tMencatat, dt: 0.045, max: 40 });
    else if (t < t1366 - 0.5) tiles(K, p, t, { t0: tMencatat, dt: 0.045, max: 40, keep: 1, tOut: t13 - 0.4, dtOut: 0.012 });
    else if (t < B3 + 0.7) tiles(K, p, t, { t0: t1366 - 0.5, dt: 0.03, max: 40, from: 1, keep: 0, tOut: B3 + 0.1, dtOut: 0.006 });
    layTiles(p);
    // ---- the two periods
    const sink = E.inCubic(prog(t, B5, B5 + 0.5));
    // the bars rise once the camera has arrived at them
    const up = E.outCubic(prog(t, t13 + 0.3, t13 + 0.8));
    const b1 = E.outCubic(prog(t, t13 + 0.3, t13 + 0.65));
    const b2 = E.outCubic(prog(t, t1366 - 0.1, t1366 + 1.3));
    p.bars.forEach((b, i) => {
      // the bars pop up beside the laptop and shrink away again; they never pass through the desk
      const s = up * (1 - sink);
      b.visible = s > 0.04;
      b.position.set(i ? 3.72 : 3.12, 0, -0.2);
      b.scale.setScalar(Math.max(0.04, s));
      b.userData.set(i ? b2 : b1);
    });
    // ---- the modus that were reported
    const plq = (i, t0, hex) => {
      const b = p.plaques[i];
      const k = pop(t, t0, 0.42) * (1 - E.inCubic(prog(t, B5 + 0.05, B5 + 0.35)));
      if (k <= 0.12) return;
      const at = PLQ[i - 2];
      b.visible = true;
      b.position.set(at[0], (1 - Math.min(1, k)) * 0.5, at[2]);
      b.rotation.set(0, 0.12, 0);
      b.scale.setScalar(k);
      b.userData.lit(E.outCubic(prog(t, t0 + 0.1, t0 + 0.4)), hex);
    };
    plq(2, tDeepfake - 0.1, acc);
    plq(3, tInvestasi - 0.1, RED);
    plq(4, tSuara - 0.1, acc);
    // ---- the cloned voice on the line
    const vk = E.outCubic(prog(t, tSuara - 0.1, tSuara + 0.3)) * (1 - E.inCubic(prog(t, B5, B5 + 0.4)));
    p.speaker.userData.ring(vk, RED);
    p.speaker.userData.ripple(t, vk, RED);
    // ---- the card of the total
    const ck = pop(t, tIASC - 0.1, 0.42);
    if (ck > 0.12) {
      const q = p.cardB;
      q.visible = true;
      q.position.set(2.6, (1 - Math.min(1, ck)) * 0.5, 3.0);
      q.rotation.set(0, -0.1, 0);
      q.scale.setScalar(ck * 0.78);
      q.userData.lit(E.outCubic(prog(t, t737, t737 + 0.3)), '#5aa9f0');
    }
    // ---- the report on the laptop
    const R = (o) => ({ mode: 'reports', n: 1379, b1: 1, b2: 1, m1: 0, m2: 0, m3: 0, m4: 0, ...o });
    ST.screens(
      p.laptop,
      ST.drawLaptop,
      t,
      [
        [ch.start + 0.3, R({ n: K.count(t, tMencatat, t1379 - tMencatat + 0.9, 0, 1379), b1: 0, b2: 0 })],
        [t13 - 0.2, R({ b1: E.outCubic(prog(t, t13, t13 + 0.3)), b2: 0 })],
        [t1366 - 0.2, R({ b2: E.outCubic(prog(t, t1366, t1366 + 1.2)) })],
        [tDeepfake - 0.2, R({ m1: prog(t, tDeepfake, tDeepfake + 0.3) })],
        [tSuara - 0.2, R({ m1: 1, m2: prog(t, tSuara, tSuara + 0.3) })],
      ],
      { mode: 'off' },
      0.4,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('OJK & IASC', B1 + 0.3, t1379 - 0.2, { icon: 'bank' });
    P('1.379 LAPORAN BERBASIS AI', t1379 - 0.1, B2 + 0.1, { size: 40, icon: 'mask' });
    // the jump
    P('BARU 13 LAPORAN', B2 + 0.3, tMelonjak - 0.2, { icon: 'clock' });
    P('LONJAK KE 1.366', t1366 - 0.1, B3 + 0.1, { fill: C.red, icon: 'bang' });
    // the modus
    P('MODUS TERBANYAK', B3 + 0.3, tDeepfake - 0.2);
    P('VIDEO DEEPFAKE TOKOH PUBLIK', tDeepfake - 0.1, tInvestasi - 0.2, { size: 40, icon: 'mask' });
    P('INVESTASI PALSU', tInvestasi - 0.1, B4 + 0.1, { fill: C.red, icon: 'coin' });
    P('PANGGILAN SUARA TIRUAN', B4 + 0.3, B5 + 0.1, { icon: 'call' });
    // the total
    P('TOTAL 737.686 LAPORAN', t737 - 0.1, tSampai - 0.2, { size: 40, icon: 'bank' });
    P('SAMPAI 28 OKTOBER 2026', tSampai - 0.1, END, { ok: true });
  }

  return { draw, over };
}
