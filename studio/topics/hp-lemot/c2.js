// Chapter 2 — the causes. The storage gauge fills up beside the phone, the background apps eat RAM
// while the cache piles up on the desk, an old app version brings a bug that crawls over the screen,
// the phone runs hot and the battery is old, and pop-up ads drain the last of it.
import { POS } from './set.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, draw3d, plate, badge, MOVE } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const B5 = s0('c2s5') - 0.35;
  const END = ch.end + 0.5;
  const tKenali = wt('c2s1', 'kenali');
  const tMemori = wt('c2s1', 'Memori');
  const tHampir = wt('c2s1', 'hampir');
  const tPenuh = wt('c2s1', 'penuh');
  const tAplikasi = wt('c2s2', 'Aplikasi');
  const tLatar = wt('c2s2', 'latar');
  const tRAM = wt('c2s2', 'RAM');
  const tCache = wt('c2s2', 'cache');
  const tLama = wt('c2s3', 'lama');
  const tBug = wt('c2s3', 'bug');
  const tPanas = wt('c2s4', 'kepanasan');
  const tKinerja = wt('c2s4', 'kinerjanya');
  const tBaterai = wt('c2s4', 'baterai');
  const tTua = wt('c2s4', 'tua');
  const tApp5 = wt('c2s5', 'aplikasi');
  const tBerbahaya = wt('c2s5', 'berbahaya');
  const tIklan = wt('c2s5', 'iklan');
  const tMuncul = wt('c2s5', 'muncul');
  const tMenguras = wt('c2s5', 'menguras');
  const CUBES = Array.from({ length: 10 }, (_, i) => tCache - 0.4 + i * 0.07 + 0.4);

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tKenali - 0.2, { gain: 0.5 });
  K.ev('whoosh', tMemori - 0.5, { gain: 0.45 });
  K.ev('error', tPenuh - 0.05, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tRAM - 0.1, { gain: 0.5 });
  for (const x of CUBES) K.ev('tick', x, { gain: 0.35 });
  K.ev('error', tCache + 0.3, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tLama - 0.25, { gain: 0.5 });
  K.ev('error', tBug - 0.1, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('error', tPanas - 0.2, { gain: 0.45 });
  K.ev('whoosh', tBaterai - 0.55, { gain: 0.45 });
  K.ev('pop', tTua - 0.05, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('error', tBerbahaya - 0.2, { gain: 0.45 });
  const POPS = [tIklan - 0.1, tIklan + 0.55, tMuncul + 0.45];
  for (const x of POPS) K.ev('pop', x, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.35, 1.8, 0.3], yaw: -8, pitch: 9, dist: 14.8, fov: 30, blur: 0 }],
    [B2, { look: [0.35, 1.8, 0.3], yaw: -2, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B2 + 1.5, { look: [0.05, 1.75, 0.3], yaw: 6, pitch: 10, dist: 14.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.05, 1.75, 0.3], yaw: 9, pitch: 10, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // push in: the bug on the screen
    [tBug + 0.2, { look: [0.0, 1.85, 0.2], yaw: -3, pitch: 8, dist: 12.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.0, 1.85, 0.2], yaw: 0, pitch: 8, dist: 12.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4 + 1.4, { look: [0.35, 1.85, 0.3], yaw: 4, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0.35, 1.85, 0.3], yaw: 7, pitch: 9, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B5 + 1.4, { look: [0.0, 1.85, 0.2], yaw: -2, pitch: 8, dist: 12.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.0, 1.85, 0.2], yaw: -6, pitch: 8, dist: 12.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('cause');
    const p = ST.props();
    const ph = p.phone;
    // ---- the gauge: storage, then RAM, then the battery's health
    const g1 = E.outCubic(prog(t, tMemori - 0.5, tMemori + 0.1)) * (1 - E.inCubic(prog(t, B3, B3 + 0.6)));
    const g2 = E.outCubic(prog(t, tBaterai - 0.55, tBaterai + 0.05)) * (1 - E.inCubic(prog(t, B5, B5 + 0.6)));
    const gv = g1 + g2;
    if (gv > 0.001) {
      p.gauge.visible = true;
      p.gauge.position.x = POS.gauge[0] + (1 - gv) * 3.4;
      if (t < B2) p.gauge.userData.set(lerp(0.6, 0.96, E.inOutCubic(prog(t, tMemori - 0.2, tPenuh + 0.5))), '#d8432f', 'MEMORI');
      else if (t < B3 + 0.6) {
        const base = lerp(0.96, 0.5, E.inOutCubic(prog(t, B2, B2 + 0.8)));
        p.gauge.userData.set(lerp(base, 0.92, E.inOutCubic(prog(t, tLatar - 0.1, tRAM + 0.5))), '#c98a2b', 'RAM');
      } else p.gauge.userData.set(lerp(1.0, 0.62, E.inOutCubic(prog(t, tBaterai - 0.2, tTua + 0.5))), '#c98a2b', 'BATERAI');
    }
    // ---- the cache piles up on the left
    if (t >= tCache - 0.4) {
      p.cache.visible = true;
      p.cache.userData.cubes.forEach((c, i) => {
        const k = E.outCubic(prog(t, tCache - 0.4 + i * 0.07, tCache + i * 0.07 + 0.05));
        c.position.y = c.userData.home.y + (1 - k) * 1.6;
        c.scale.setScalar(Math.max(0.001, k));
      });
    }
    // ---- the bug crawls over the screen
    ST.bug(t, E.outCubic(prog(t, tBug - 0.6, tBug - 0.15)));
    // ---- screen
    const step01 = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const STORE = { mode: 'storage', used: 123, total: 128 };
    const SW = { mode: 'switch', ph: t * 0.9 };
    const APPS = { mode: 'apps', n: 0 };
    const HOT = { mode: 'hot', v: Math.round(36 + 8 * E.inOutCubic(prog(t, B4 + 0.3, tPanas + 1.2))), batt: 0.15 };
    const ADS = { mode: 'ads', n: t < POPS[0] ? 0 : 3, a: POPS.map((x) => E.outCubic(prog(t, x, x + 0.3))) };
    if (t < B2) ST.ui(ph, STORE);
    else if (t < B2 + 0.5) ST.ui(ph, { ...SW, x: step01(B2, 0.5) }, STORE);
    else if (t < B3) ST.ui(ph, SW);
    else if (t < B3 + 0.5) ST.ui(ph, { ...APPS, x: step01(B3, 0.5) }, SW);
    else if (t < B4) ST.ui(ph, APPS);
    else if (t < B4 + 0.5) ST.ui(ph, { ...HOT, x: step01(B4, 0.5) }, APPS);
    else if (t < B5) ST.ui(ph, HOT);
    else if (t < B5 + 0.5) ST.ui(ph, { ...ADS, x: step01(B5, 0.5) }, HOT);
    else ST.ui(ph, ADS);
    // ---- heat rising off the phone
    const sprites = [];
    const hk = prog(t, B4 + 0.4, B4 + 1.2) * (1 - prog(t, B5 - 0.2, B5 + 0.4));
    if (hk > 0) {
      for (let i = 0; i < 20; i++) {
        const u = (t * 0.5 + i * 0.618) % 1;
        sprites.push({
          p: [-0.45 + ((i * 0.37) % 1) * 0.9 + 0.05 * Math.sin(t * 2 + i), 2.7 + u * 1.2, -0.2 + ((i * 0.61) % 1) * 0.3],
          r: 0.05 + 0.09 * u,
          col: [1, 0.42, 0.14],
          a: 0.4 * Math.sin(Math.PI * u) * hk,
          add: true,
        });
      }
    }
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    // storage
    plate('KENALI PENYEBABNYA', W / 2, 392, rise(t, tKenali - 0.3) * span(t, tKenali - 0.3, tMemori - 0.2), { align: 'center', size: 44, fill: acc });
    const o1 = span(t, tHampir - 0.3, B2 + 0.1);
    plate('MEMORI HAMPIR PENUH', W / 2, 392, rise(t, tHampir - 0.3) * o1, { align: 'center', size: 44, fill: C.red });
    badge('disk', W / 2, 486, 38, rise(t, tHampir - 0.2, 0.45) * o1, C.red);
    // RAM and cache
    plate('APLIKASI LATAR BELAKANG', W / 2, 392, rise(t, tAplikasi - 0.1) * span(t, tAplikasi - 0.1, tRAM - 0.15), { align: 'center', size: 40, fill: acc });
    plate('MEMAKAN RAM', W / 2, 392, rise(t, tRAM - 0.1) * span(t, tRAM - 0.1, tCache - 0.2), { align: 'center', size: 44, fill: acc });
    plate('CACHE MENUMPUK', W / 2, 392, rise(t, tCache - 0.1) * span(t, tCache - 0.1, B3 + 0.1), { align: 'center', size: 44, fill: C.red });
    // updates and the bug
    plate('JARANG DIPERBARUI', W / 2, 392, rise(t, tLama - 0.3) * span(t, tLama - 0.3, tBug - 0.3), { align: 'center', size: 44, fill: acc });
    const o3 = span(t, tBug - 0.25, B4 + 0.1);
    plate('MEMBAWA BUG', W / 2, 392, rise(t, tBug - 0.25) * o3, { align: 'center', size: 44, fill: C.red });
    badge('bug', W / 2, 486, 38, rise(t, tBug - 0.15, 0.45) * o3, C.red);
    // heat and battery
    plate('SERING KEPANASAN', W / 2, 392, rise(t, tPanas - 0.3) * span(t, tPanas - 0.3, tKinerja - 0.1), { align: 'center', size: 44, fill: C.red });
    plate('KINERJA TURUN', W / 2, 392, rise(t, tKinerja - 0.05) * span(t, tKinerja - 0.05, tBaterai - 0.3), { align: 'center', size: 44, fill: C.red });
    const o4 = span(t, tBaterai - 0.2, B5 + 0.1);
    plate('BATERAI SUDAH TUA', W / 2, 392, rise(t, tBaterai - 0.2) * o4, { align: 'center', size: 44, fill: acc });
    badge('battery', W / 2, 486, 38, rise(t, tBaterai - 0.1, 0.45) * o4, acc);
    // malware and ads
    plate('APLIKASI BERBAHAYA', W / 2, 392, rise(t, tApp5 - 0.3) * span(t, tApp5 - 0.3, tIklan - 0.2), { align: 'center', size: 44, fill: C.red });
    plate('IKLAN MUNCUL SENDIRI', W / 2, 392, rise(t, tIklan - 0.1) * span(t, tIklan - 0.1, tMenguras - 0.3), { align: 'center', size: 40, fill: C.red });
    const o5 = span(t, tMenguras - 0.2, END);
    plate('MENGURAS KINERJA', W / 2, 392, rise(t, tMenguras - 0.2) * o5, { align: 'center', size: 44, fill: C.red });
    badge('ads', W / 2, 486, 38, rise(t, tMenguras - 0.1, 0.45) * o5, C.red);
  }

  return { draw, over };
}
