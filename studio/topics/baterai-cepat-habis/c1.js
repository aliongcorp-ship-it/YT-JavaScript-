// Chapter 1 — the hook. The phone stands on its dock on the coffee table and the battery beside it
// runs down: a low-battery warning, a red battery. Then the good news: the battery is not necessarily
// broken, small habits are to blame (a cup of coffee, the charger), and seven wooden tokens line up
// in front of the phone. The seventh ends up under a glass cloche: the step nobody remembers.
import { POS, tokenPos } from './set.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, pop, draw3d, plate, badge, ban, ok, mixHex, MOVE } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const END = ch.end + 0.5;
  const tCepat = wt('c1s1', 'cepat');
  const tHabis = wt('c1s1', 'habis');
  const tKabar = wt('c1s1', 'kabar');
  const tBelum = wt('c1s1', 'belum');
  const tRusak = wt('c1s1', 'rusak');
  const tKebiasaan = wt('c1s2', 'kebiasaan');
  const tUbah = wt('c1s2', 'ubah');
  const tTujuh = wt('c1s3', 'tujuh');
  const tTanpa1 = wt('c1s3', 'tanpa');
  const tTanpa2 = wt('c1s3', 'tanpa', 1);
  const tTerakhir = wt('c1s4', 'terakhir');
  const tTerlupakan = wt('c1s4', 'terlupakan');
  const NAMES = Array.from({ length: 7 }, (_, i) => tTujuh + i * 0.13);
  const LAND = tTerakhir + 0.45;
  const TP7 = tokenPos(6);

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('error', tCepat - 0.05, { gain: 0.45 });
  K.ev('pop', tHabis - 0.05, { gain: 0.5 });
  K.ev('chime', tKabar - 0.1, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tKebiasaan - 0.3, { gain: 0.5 });
  K.ev('click', tKebiasaan + 0.1, { gain: 0.45 });
  K.ev('pop', tUbah - 0.05, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (const t0 of NAMES) K.ev('pop', t0 - 0.05, { gain: 0.45 });
  K.ev('error', tTanpa1 + 0.2, { gain: 0.35 });
  K.ev('error', tTanpa2 + 0.2, { gain: 0.35 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('whoosh', tTerakhir - 0.5, { gain: 0.45 });
  K.ev('thud', LAND - 0.05, { gain: 0.4 });
  K.ev('chime', tTerlupakan - 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0.1, 1.75, 0.3], yaw: -14, pitch: 9, dist: 15.6, fov: 30, blur: 0 }],
    [tCepat + 0.5, { look: [-0.2, 1.72, 0.3], yaw: -5, pitch: 8, dist: 12.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [-0.15, 1.7, 0.3], yaw: -1, pitch: 8, dist: 12.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // the habits come in on the right
    [tKebiasaan + 0.3, { look: [0.25, 1.66, 0.3], yaw: 6, pitch: 9, dist: 14.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.25, 1.66, 0.3], yaw: 8, pitch: 9, dist: 14.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // the row of tokens in front of the phone
    [B3 + 1.5, { look: [0, 1.0, 0.5], yaw: 0, pitch: 20, dist: 13.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0, 1.0, 0.5], yaw: -3, pitch: 20, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // macro: the seventh token under glass
    [tTerakhir + 0.2, { look: [1.25, 0.42, 1.5], yaw: 20, pitch: 13, dist: 5.8, fov: 30, blur: 1.6, focus: [TP7[0], 0.3, TP7[2]], ease: MOVE.push }],
    [END, { look: [1.25, 0.44, 1.5], yaw: 24, pitch: 13, dist: 5.4, fov: 30, blur: 1.6, focus: [TP7[0], 0.3, TP7[2]], ease: MOVE.drift }],
  ]);

  function draw(t) {
    const step01 = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    ST.begin();
    ST.zone('hook');
    const p = ST.props();
    const ph = p.phone;
    // ---- the battery runs down, then the good news
    const drain = E.inOutCubic(prog(t, tCepat - 0.4, tHabis + 0.5));
    const calm = E.inOutCubic(prog(t, tBelum - 0.1, tRusak + 0.4));
    p.battery.userData.set(lerp(lerp(0.24, 0.05, drain), 0.22, calm), mixHex('#d8432f', '#e89a1c', calm));
    // ---- the habits: a cup of coffee and the charger
    const hK = E.outCubic(prog(t, tKebiasaan - 0.6, tKebiasaan + 0.1)) * (1 - E.inCubic(prog(t, B3 + 0.1, B3 + 0.8)));
    if (hK > 0.001) {
      p.cup.visible = true;
      p.cup.position.x = POS.cup[0] + (1 - hK) * 3.4;
      p.charger.visible = true;
      p.charger.position.x = POS.charger[0] + (1 - hK) * 3.4;
      p.charger.userData.led(1);
      p.cable.visible = true;
      const cx = p.charger.position.x;
      p.cable.userData.setPath([
        [cx, 0.15, POS.charger[2] + 0.3],
        [cx - 0.25, 0.04, POS.charger[2] + 0.85],
        [0.5, 0.04, 1.1],
        [0.06, 0.05, 0.66],
        [0, 0.07, 0.38],
        [0, 0.31, 0.262],
      ]);
    }
    // ---- seven tokens pop up in a row
    p.tokens.forEach((tk, i) => {
      const k = pop(t, NAMES[i], 0.42);
      if (k <= 0) return;
      const tp = tokenPos(i);
      tk.visible = true;
      tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5, tp[2]);
      tk.rotation.set(-0.22, -tp[0] * 0.1, 0);
      tk.scale.setScalar(Math.max(0.001, k));
      tk.userData.lit(E.outCubic(prog(t, NAMES[i], NAMES[i] + 0.3)), acc);
    });
    // ---- the cloche comes down over the seventh
    if (t >= tTerakhir - 0.45) {
      const k = E.inCubic(prog(t, tTerakhir - 0.45, LAND));
      p.cloche.visible = true;
      p.cloche.position.set(TP7[0], (1 - k) * 2.6, TP7[2]);
    }
    // ---- screen
    const pct = Math.round(lerp(18, 8, prog(t, 0.4, tHabis + 0.6)));
    const HOME = { mode: 'home', batt: pct / 100 };
    const LOW = { mode: 'low', pct };
    const TIME = { mode: 'time', batt: 0.08, k: E.outCubic(prog(t, B2 + 0.2, B2 + 1.5)) };
    if (t < tCepat - 0.1) ST.ui(ph, HOME);
    else if (t < tCepat + 0.2) ST.ui(ph, { ...LOW, x: step01(tCepat - 0.1) }, HOME);
    else if (t < tKabar - 0.15) ST.ui(ph, LOW);
    else if (t < tKabar + 0.15) ST.ui(ph, { ...HOME, x: step01(tKabar - 0.15) }, LOW);
    else if (t < B2) ST.ui(ph, HOME);
    else if (t < B2 + 0.5) ST.ui(ph, { ...TIME, x: step01(B2, 0.5) }, HOME);
    else if (t < B3) ST.ui(ph, TIME);
    else if (t < B3 + 0.5) ST.ui(ph, { ...HOME, x: step01(B3, 0.5) }, TIME);
    else ST.ui(ph, HOME);
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    plate('BATERAI CEPAT HABIS', W / 2, 392, rise(t, 0.5) * span(t, 0.5, tKabar - 0.2), { align: 'center', size: 44, fill: C.red });
    plate('KABAR BAIKNYA', W / 2, 392, rise(t, tKabar - 0.1) * span(t, tKabar - 0.1, tBelum - 0.2), { align: 'center', size: 44, fill: C.green });
    const o1 = span(t, tBelum - 0.15, B2 + 0.1);
    plate('BELUM TENTU RUSAK', W / 2, 392, rise(t, tBelum - 0.15) * o1, { align: 'center', size: 44, fill: C.green });
    ok(W / 2, 500, 38, rise(t, tRusak - 0.2, 0.45) * o1);
    // the habits
    plate('KEBIASAAN KECIL', W / 2, 392, rise(t, tKebiasaan - 0.2) * span(t, tKebiasaan - 0.2, tUbah - 0.2), { align: 'center', size: 44, fill: acc });
    const o2 = span(t, tUbah - 0.15, B3 + 0.1);
    plate('BISA DIUBAH HARI INI', W / 2, 392, rise(t, tUbah - 0.15) * o2, { align: 'center', size: 40, fill: acc });
    badge('switch', W / 2, 500, 40, rise(t, tUbah, 0.45) * o2, acc, { k: E.inOutCubic(prog(t, tUbah + 0.1, tUbah + 0.6)) });
    // seven ways
    plate('7 CARA MUDAH', W / 2, 392, rise(t, tTujuh - 0.3) * span(t, tTujuh - 0.3, tTanpa1 - 0.2), { align: 'center', size: 44, fill: acc });
    const o3a = span(t, tTanpa1 - 0.1, tTanpa2 - 0.2);
    plate('TANPA APLIKASI TAMBAHAN', W / 2, 392, rise(t, tTanpa1 - 0.1) * o3a, { align: 'center', size: 38, fill: acc });
    badge('box', W / 2, 500, 38, rise(t, tTanpa1, 0.45) * o3a, acc);
    ban(W / 2, 500, 46, rise(t, tTanpa1 + 0.25, 0.45) * o3a);
    const o3b = span(t, tTanpa2 - 0.1, B4 + 0.1);
    plate('TANPA KE SERVIS', W / 2, 392, rise(t, tTanpa2 - 0.1) * o3b, { align: 'center', size: 44, fill: acc });
    badge('wrench', W / 2, 500, 38, rise(t, tTanpa2, 0.45) * o3b, acc);
    ban(W / 2, 500, 46, rise(t, tTanpa2 + 0.25, 0.45) * o3b);
    // the last one
    plate('SIMAK SAMPAI AKHIR', W / 2, 392, rise(t, B4 + 0.3) * span(t, B4 + 0.3, tTerakhir - 0.25), { align: 'center', size: 44, fill: acc });
    plate('CARA TERAKHIR', W / 2, 392, rise(t, tTerakhir - 0.2) * span(t, tTerakhir - 0.2, tTerlupakan - 0.15), { align: 'center', size: 44, fill: acc });
    const o5 = span(t, tTerlupakan - 0.1, END);
    plate('SERING TERLUPAKAN', W / 2, 392, rise(t, tTerlupakan - 0.1) * o5, { align: 'center', size: 44, fill: C.red });
    badge('bell', W / 2, 500, 40, rise(t, tTerlupakan, 0.45) * o5, C.red);
  }

  return { draw, over };
}
