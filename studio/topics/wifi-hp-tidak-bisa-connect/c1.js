// Chapter 1 — the hook. The phone on its stand shows "Tidak tersambung" while the router on the
// right breathes red and the signal meter on the left is full: the signal is fine. Then the router
// turns green with its waves: the phone is not necessarily broken. Six plaques of causes rise in
// front of the phone, then six numbered tokens: the ways to fix it. The last plaque turns its back
// on us with a question mark.
import { POS, causePos, tokenPos, waveRun } from './set.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, pop, draw3d, pill, mixHex, MOVE, sprite } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const END = ch.end + 0.5;
  const tConnect = wt('c1s1', 'connect');
  const tSinyal = wt('c1s1', 'sinyalnya');
  const tTenang = wt('c1s1', 'Tenang');
  const tBelum = wt('c1s1', 'belum');
  const tPengaturan = wt('c1s2', 'pengaturan');
  const tRouter = wt('c1s2', 'router');
  const tAtasi = wt('c1s2', 'atasi');
  const tMenit = wt('c1s2', 'menit');
  const tEnam = wt('c1s3', 'enam');
  const tMenyambungkannya = wt('c1s3', 'menyambungkannya');
  const tTanpa = wt('c1s3', 'tanpa');
  const tServis = wt('c1s3', 'servis');
  const tPenyebab = wt('c1s4', 'penyebab');
  const tTerakhir = wt('c1s4', 'terakhir');
  const tTerlupakan = wt('c1s4', 'terlupakan');
  const CAUSES = Array.from({ length: 6 }, (_, i) => tPengaturan - 0.25 + i * 0.12);
  const TOKENS = Array.from({ length: 6 }, (_, i) => tEnam + i * 0.13);
  const FLIP0 = tTerakhir - 0.5;
  const LAND = tTerakhir + 0.45;
  const TP6 = causePos(5);
  const RED = '#ff6b5e';
  const GREEN = '#7fd1a8';

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('error', tConnect - 0.05, { gain: 0.45 });
  K.ev('chime', tTenang - 0.1, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  for (const t0 of CAUSES) K.ev('pop', t0 - 0.05, { gain: 0.4 });
  for (let i = 0; i < 6; i++) K.ev('tick', tAtasi - 0.2 + i * 0.09, { gain: 0.35 });
  K.ev('tick', tMenit - 0.1, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (const t0 of TOKENS) K.ev('pop', t0 - 0.05, { gain: 0.45 });
  K.ev('pop', tTanpa - 0.1, { gain: 0.35 });
  K.ev('pop', tServis - 0.1, { gain: 0.35 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('whoosh', FLIP0, { gain: 0.45 });
  K.ev('thud', LAND - 0.05, { gain: 0.4 });
  K.ev('chime', tTerlupakan - 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0.2, 1.55, 0.3], yaw: 12, pitch: 9, dist: 14.6, fov: 30, blur: 0 }],
    [tTenang + 0.6, { look: [0.1, 1.5, 0.3], yaw: 4, pitch: 8, dist: 12.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [0.1, 1.5, 0.3], yaw: 1, pitch: 8, dist: 12.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // the plaques of causes rise in front of the phone
    [tAtasi + 0.4, { look: [0.1, 1.3, 0.5], yaw: -5, pitch: 11, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.1, 1.3, 0.5], yaw: -7, pitch: 11, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the row of tokens
    [B3 + 1.5, { look: [-0.15, 1.0, 0.5], yaw: 0, pitch: 18, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [-0.15, 1.0, 0.5], yaw: 3, pitch: 18, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // macro: the sixth plaque with its back to us
    [tTerakhir + 0.2, { look: [TP6[0], 0.3, TP6[2]], yaw: 16, pitch: 4, dist: 4.2, fov: 30, blur: 2.4, focus: [TP6[0], 0.25, TP6[2]], ease: MOVE.push }],
    [END, { look: [TP6[0], 0.3, TP6[2]], yaw: 21, pitch: 4, dist: 3.9, fov: 30, blur: 2.4, focus: [TP6[0], 0.25, TP6[2]], ease: MOVE.drift }],
  ]);

  // dust in the air of the macro shot
  const MOTES = Array.from({ length: 18 }, (_, i) => {
    const a = i * 2.399;
    return { x: TP6[0] + Math.cos(a) * (0.5 + (i % 5) * 0.28), y: 0.25 + ((i * 37) % 11) * 0.11, z: TP6[2] - 0.3 - ((i * 53) % 7) * 0.3, r: 0.014 + (i % 4) * 0.008, ph: i * 1.7 };
  });

  function draw(t) {
    ST.begin();
    ST.zone('hook');
    const p = ST.props();
    const ph = p.phone;
    // ---- the meter: the signal of the router is full
    const mIn = E.outCubic(prog(t, 0.3, 1.1)) * (1 - E.inCubic(prog(t, B3 + 0.1, B3 + 0.7)));
    p.meter.visible = mIn > 0.001;
    p.meter.position.set(POS.meter[0] - (1 - mIn) * 3.4, 0, POS.meter[2]);
    p.meter.userData.set(5 * E.outCubic(prog(t, tSinyal - 0.4, tSinyal + 0.5)), '#59c3f0');
    // ---- the router: red and breathing, then green with its waves
    const calm = E.inOutCubic(prog(t, tTenang - 0.1, tTenang + 0.4));
    const blink = 0.55 + 0.45 * Math.sin(t * 9);
    p.router.userData.leds([0, 1, 2, 3, 4].map((i) => (i < 2 ? lerp(blink, 1, calm) : lerp(0.06, 1, calm))), mixHex(RED, GREEN, calm));
    p.router.userData.wave(waveRun(t).map((v) => v * calm), GREEN);
    // ---- the screen: the warning turns from red to amber
    ST.screens(ph, t, [[tTenang - 0.15, { mode: 'nonet', calm: 1 }]], { mode: 'nonet', calm: 0 }, 0.35);
    // ---- six plaques of causes, then the six tokens
    p.causes.forEach((b, i) => {
      const k1 = pop(t, CAUSES[i], 0.42) * (1 - E.inCubic(prog(t, B3 + 0.05 + i * 0.04, B3 + 0.4 + i * 0.04)));
      const k2 = pop(t, B4 + 0.35 + i * 0.08, 0.42);
      const k = Math.max(k1, k2);
      if (k <= 0) return;
      const tp = causePos(i);
      b.visible = true;
      b.position.set(tp[0], (1 - Math.min(1, k)) * 0.5, tp[2]);
      b.rotation.set(0, -tp[0] * 0.12, 0);
      b.scale.setScalar(Math.max(0.001, k));
      b.userData.lit(E.outCubic(prog(t, tAtasi - 0.2 + i * 0.09, tAtasi + 0.1 + i * 0.09)), acc);
    });
    p.tokens.forEach((tk, i) => {
      const k = pop(t, TOKENS[i], 0.42) * (1 - E.inCubic(prog(t, B4 + 0.05 + i * 0.04, B4 + 0.4 + i * 0.04)));
      if (k <= 0) return;
      const tp = tokenPos(i);
      const hop = 0.18 * Math.sin(Math.PI * prog(t, tTanpa - 0.1, tTanpa + 0.35)) + 0.18 * Math.sin(Math.PI * prog(t, tServis - 0.1, tServis + 0.35));
      tk.visible = true;
      tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5 + hop, tp[2]);
      tk.rotation.set(0, -tp[0] * 0.12, 0);
      tk.scale.setScalar(Math.max(0.001, k));
      tk.userData.lit(E.outCubic(prog(t, TOKENS[i], TOKENS[i] + 0.3)), acc);
    });
    // ---- the sixth plaque turns its back on us
    const c6 = p.causes[5];
    if (c6.visible) {
      const fk = E.inOutCubic(prog(t, FLIP0, LAND));
      c6.rotation.y = -TP6[0] * 0.12 + fk * Math.PI;
      c6.position.y = Math.sin(fk * Math.PI) * 0.5;
      c6.userData.lit(1, mixHex(acc, C.red, E.inOutCubic(prog(t, tTerlupakan - 0.1, tTerlupakan + 0.3))));
    }
    const motes = t > B4 + 0.6 ? MOTES.map((m) => sprite([m.x + Math.sin(t * 0.5 + m.ph) * 0.08, m.y + Math.cos(t * 0.4 + m.ph) * 0.06, m.z], m.r, [1, 0.86, 0.62], 0.5, true)) : [];
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites: motes }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('WIFI TIDAK CONNECT?', 0.5, tTenang - 0.2, { fill: C.red, icon: 'bang' });
    P('TENANG', tTenang - 0.1, tBelum - 0.2, { fill: C.green });
    P('BELUM TENTU RUSAK', tBelum - 0.15, B2 + 0.1, { fill: C.green, ok: true });
    // the causes
    P('DI PENGATURAN HP', B2 + 0.3, tRouter - 0.2, { icon: 'gear' });
    P('ATAU DI ROUTER', tRouter - 0.1, tAtasi - 0.2, { icon: 'wifi' });
    P('BISA DIATASI SENDIRI', tAtasi - 0.1, tMenit - 0.45, { size: 40, icon: 'wrench' });
    P('HITUNGAN MENIT', tMenit - 0.35, B3 + 0.1, { icon: 'clock' });
    // six ways
    P('6 CARA MUDAH', tEnam - 0.3, tMenyambungkannya - 0.2);
    P('TANPA RESET PABRIK', tTanpa - 0.1, tServis - 0.2, { icon: 'reset' });
    P('TANPA KE SERVIS', tServis - 0.1, B4 + 0.1, { icon: 'cross' });
    // the last one
    P('SIMAK SAMPAI AKHIR', B4 + 0.3, tPenyebab - 0.25);
    P('PENYEBAB TERAKHIR', tPenyebab - 0.2, tTerlupakan - 0.15);
    P('SERING TERLUPAKAN', tTerlupakan - 0.1, END, { fill: C.red, icon: 'bell' });
  }

  return { draw, over };
}
