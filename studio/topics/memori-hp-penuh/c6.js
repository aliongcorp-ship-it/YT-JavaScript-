// Chapter 6 — the summary. The six crates line up in front of the phone with a question mark on
// their backs and turn over to their numbers as the steps are named, while the camera orbits the
// row. Then the warning: the storage is full again because of the system, and the service sign
// arrives. The crates come back and hop for the goodbye.
import { POS, cratePos } from './set.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, pop, draw3d, pill, mixHex, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const B1 = s0('c6s1') - 0.35;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const END = ch.end + 0.5;
  const CUE = [wt('c6s1', 'bersihkan'), wt('c6s1', 'rapikan'), wt('c6s1', 'atur'), wt('c6s1', 'bersihkan', 1), wt('c6s1', 'hapus'), wt('c6s1', 'pindahkan')];
  const NAMES = ['BERSIHKAN CACHE', 'RAPIKAN GALERI', 'ATUR MEDIA CHAT', 'BERSIHKAN UNDUHAN', 'HAPUS APLIKASI', 'PINDAHKAN KE AWAN'];
  const COLS = ['#9be564', '#ffc857', '#5ad1c8', '#ff8a5c', '#c3a6ff', '#f5e6c8'];
  const TIMES = CUE.map((x) => x - 0.2);
  const tMemori = wt('c6s2', 'memori');
  const tKemungkinan = wt('c6s2', 'kemungkinan');
  const tBesar = wt('c6s2', 'besar');
  const tRuangnya = wt('c6s2', 'ruangnya');
  const tSistem = wt('c6s2', 'sistem');
  const tBawalah = wt('c6s2', 'Bawalah');
  const tServis = wt('c6s2', 'servis');
  const tBagikan = wt('c6s3', 'bagikan');
  const tSampai = wt('c6s3', 'Sampai');
  const tJumpa = wt('c6s3', 'jumpa');
  const SYS = [-1.1, 0, 1.6];

  K.ev('whoosh', B1 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 6; i++) K.ev('tick', B1 + 0.3 + i * 0.09, { gain: 0.3 });
  for (const t0 of TIMES) K.ev('pop', t0 + 0.12, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('error', tMemori + 0.3, { gain: 0.4 });
  K.ev('pop', tKemungkinan - 0.2, { gain: 0.4 });
  K.ev('error', tBesar - 0.05, { gain: 0.4 });
  K.ev('whoosh', tBawalah - 0.4, { gain: 0.45 });
  K.ev('thud', tBawalah + 0.2, { gain: 0.35 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('chime', tBagikan - 0.2, { gain: 0.4 });
  K.ev('chime', tJumpa - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // a slow orbit around the row of crates
    [B1, { look: [0, 1.35, 0.5], yaw: -14, pitch: 16, dist: 13.4, fov: 30, blur: 0 }],
    [CUE[5] + 1.0, { look: [0, 1.35, 0.5], yaw: 14, pitch: 16, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the storage is full again
    [B2 + 0.9, { look: [0, 1.5, 0.3], yaw: 3, pitch: 12, dist: 11.6, fov: 30, blur: 0.6, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [tBawalah - 0.2, { look: [0, 1.5, 0.3], yaw: -3, pitch: 12, dist: 11.3, fov: 30, blur: 0.6, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // the service sign
    [tServis + 0.2, { look: [0.6, 1.2, 0.4], yaw: 8, pitch: 12, dist: 10.4, fov: 30, blur: 0.6, focus: [1.5, 0.4, 0.85], ease: MOVE.pull }],
    [B3, { look: [0.6, 1.2, 0.4], yaw: 6, pitch: 12, dist: 10.2, fov: 30, blur: 0.6, focus: [1.5, 0.4, 0.85], ease: MOVE.drift }],
    // goodbye
    [B3 + 1.0, { look: [0, 1.6, 0.5], yaw: 2, pitch: 15, dist: 14.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [tJumpa + 0.6, { look: [0, 1.6, 0.5], yaw: -5, pitch: 15, dist: 14.8, fov: 30, blur: 0, ease: MOVE.pull }],
    [END, { look: [0, 1.6, 0.5], yaw: -9, pitch: 15, dist: 15.4, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('sum');
    const p = ST.props();
    const ph = p.phone;
    // ---- the six crates: a question mark first, the number once the step is named
    p.crates.forEach((tk, i) => {
      const k1 = pop(t, B1 + 0.3 + i * 0.09, 0.42) * (1 - E.inCubic(prog(t, B2 + 0.1 + i * 0.05, B2 + 0.4 + i * 0.05)));
      const k2 = pop(t, tBagikan - 0.25 + i * 0.07, 0.42);
      const k = Math.max(k1, k2);
      if (k <= 0) return;
      const fl = E.inOutCubic(prog(t, TIMES[i] - 0.1, TIMES[i] + 0.45));
      const hop = 0.22 * Math.sin(Math.PI * fl) + 0.3 * Math.sin(Math.PI * prog(t, tBagikan + 0.25 + i * 0.07, tBagikan + 0.67 + i * 0.07)) + 0.3 * Math.sin(Math.PI * prog(t, tJumpa + i * 0.07, tJumpa + 0.42 + i * 0.07));
      const tp = cratePos(i);
      tk.visible = true;
      tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5 + hop, tp[2]);
      tk.rotation.set(0, -tp[0] * 0.12 + Math.PI * (1 - fl), 0);
      tk.scale.setScalar(Math.max(0.001, k));
      tk.userData.lit(E.outCubic(prog(t, TIMES[i] + 0.25, TIMES[i] + 0.55)), COLS[i]);
    });
    // ---- the gauge: low and green, full again, then low again
    const full = E.inOutCubic(prog(t, tMemori, tBesar + 0.3)) * (1 - E.inOutCubic(prog(t, tBagikan - 0.3, tBagikan + 0.5)));
    p.gauge.visible = true;
    p.gauge.position.set(POS.gauge[0], 0, POS.gauge[2]);
    p.gauge.userData.set(lerp(0.46, 0.96, full), mixHex('#7fd1a8', '#ff6b5e', full));
    // ---- the system box
    const bk = pop(t, tKemungkinan - 0.2, 0.42) * (1 - E.inCubic(prog(t, B3 + 0.1, B3 + 0.45)));
    if (bk > 0) {
      const b = p.boxes[4];
      b.visible = true;
      b.position.set(SYS[0], (1 - Math.min(1, bk)) * 0.5, SYS[2]);
      b.rotation.set(0, 0.16, 0);
      b.scale.setScalar(Math.max(0.001, bk));
      b.userData.lit(E.outCubic(prog(t, tKemungkinan, tKemungkinan + 0.3)), C.red);
    }
    // ---- the service sign
    const srv = E.outCubic(prog(t, tBawalah - 0.4, tBawalah + 0.25)) * (1 - E.inCubic(prog(t, B3 + 0.1, B3 + 0.6)));
    if (srv > 0.001) {
      p.service.visible = true;
      p.service.position.set(POS.service[0] + (1 - srv) * 3.4, 0, POS.service[2]);
      p.service.rotation.y = -0.3;
    }
    // ---- the screen
    const OKUI = { mode: 'ok' };
    const FULL = { mode: 'storage', hi: t >= tSistem - 0.1 ? 4 : -1, dim: E.outCubic(prog(t, tSistem - 0.1, tSistem + 0.2)) };
    const SHARE = { mode: 'share' };
    ST.screens(
      ph,
      t,
      [
        [B2 + 0.3, FULL],
        [B3 + 0.4, OKUI],
        [tSampai - 0.15, SHARE],
      ],
      OKUI,
      0.3,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // the six steps, each with its number
    NAMES.forEach((name, i) => {
      const a = TIMES[i] - 0.25;
      const b = i === NAMES.length - 1 ? B2 + 0.1 : TIMES[i + 1] - 0.25;
      pill(name, W / 2, 392, rise(t, a, 0.3) * span(t, a, b, 0.25, 0.2), { size: 40, fill: acc, n: i + 1, nColor: COLS[i] });
    });
    // when to go to the service centre
    P('MEMORI TETAP PENUH', tMemori - 0.2, tKemungkinan - 0.2, { fill: C.red, icon: 'bang' });
    P('KEMUNGKINAN BESAR', tKemungkinan - 0.1, tRuangnya - 0.2);
    P('DIPAKAI SISTEM', tRuangnya - 0.1, tBawalah - 0.3, { icon: 'chip' });
    P('BAWA KE SERVIS RESMI', tBawalah - 0.2, B3 + 0.1, { icon: 'wrench' });
    // goodbye
    P('BAGIKAN KE TEMAN', tBagikan - 0.3, tSampai - 0.3, { icon: 'arrowR' });
    P('SAMPAI JUMPA!', tSampai - 0.2, END, { size: 48, ok: true });
  }

  return { draw, over };
}
