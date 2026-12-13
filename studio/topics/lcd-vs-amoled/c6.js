// Chapter 6 — the summary. Three things to remember: the LCD (backlight, grey black, no burn-in,
// cheaper), the AMOLED (self-lit pixels, true black, thinner, burn-in risk) and your own habits
// (dark mode saves power on AMOLED, not on LCD). Then the closing.
import { DIM } from './models.js';

export function c6(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, rig, P, at, draw3d, plate, tag, leader, badge, step, mono, disp, card, fit, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const L = ST.LCD;
  const A = ST.AMOLED;
  const Sm = ST.sum;
  const B1 = s0('c6s1') - 0.3;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const B4 = s0('c6s4') - 0.35;
  const B5 = s0('c6s5') - 0.35;
  const B6 = s0('c6s6') - 0.35;
  const END = ch.end + 0.5;
  const tTiga = wt('c6s1', 'tiga');
  const tLampu = wt('c6s2', 'lampu');
  const tHitam2 = wt('c6s2', 'Hitamnya');
  const tAbu = wt('c6s2', 'abu-abu');
  const tTahan = wt('c6s2', 'tahan');
  const tMurah = wt('c6s2', 'murah');
  const tCahaya = wt('c6s3', 'cahaya');
  const tHitam3 = wt('c6s3', 'Hitamnya');
  const tPekat = wt('c6s3', 'pekat');
  const tTipis = wt('c6s3', 'tipis');
  const tBurn = wt('c6s3', 'burn-in');
  const tMenentukan = wt('c6s4', 'menentukan');
  const tMode = wt('c6s4', 'mode');
  const tHemat = wt('c6s4', 'menghemat');
  const tAmoled = wt('c6s4', 'AMOLED');
  const tTidak = wt('c6s4', 'tidak');
  const tPilih = wt('c6s5', 'pilih');
  const tBukan = wt('c6s5', 'bukan');
  const tTulis = wt('c6s6', 'tulis');
  const tTerima = wt('c6s6', 'Terima');

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  for (let i = 0; i < 3; i++) K.ev('pop', tTiga - 0.15 + i * 0.18, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('pop', tLampu - 0.05, { gain: 0.5 });
  K.ev('pop', tAbu - 0.05, { gain: 0.5 });
  K.ev('pop', tTahan - 0.05, { gain: 0.5 });
  K.ev('ding', tMurah - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tCahaya - 0.05, { gain: 0.5 });
  K.ev('pop', tPekat - 0.05, { gain: 0.5 });
  K.ev('pop', tTipis - 0.05, { gain: 0.5 });
  K.ev('error', tBurn - 0.05, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 5; i++) K.ev('tick', tHemat - 0.25 + i * 0.17, { gain: 0.5 });
  for (let i = 0; i < 3; i++) K.ev('tick', tAmoled - 0.25 + i * 0.22, { gain: 0.5 });
  K.ev('ding', tTidak - 0.05, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('chime', tPilih - 0.05, { gain: 0.5 });
  K.ev('pop', tBukan - 0.05, { gain: 0.5 });
  K.ev('whoosh', B6 + 0.1, { gain: 0.5 });
  K.ev('pop', tTulis - 0.05, { gain: 0.5 });
  K.ev('chime', tTerima - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0, 1.7, 0], yaw: -6, pitch: 8, dist: 14.6, fov: 30, blur: 0 }],
    [B2, { look: [0, 1.7, 0], yaw: 0, pitch: 8, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the LCD on the left, the list on the right
    [B2 + 1.2, { look: [-0.55, 1.7, 0], yaw: 5, pitch: 8, dist: 14.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [-0.55, 1.7, 0], yaw: 8, pitch: 8, dist: 14.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // the AMOLED on the right, the list on the left
    [B3 + 1.2, { look: [0.55, 1.7, 0], yaw: -5, pitch: 8, dist: 14.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.55, 1.7, 0], yaw: -8, pitch: 8, dist: 14.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4 + 1.2, { look: [0, 1.7, 0], yaw: 0, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B6, { look: [0, 1.7, 0], yaw: 3, pitch: 8, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [0, 1.7, 0], yaw: 0, pitch: 7, dist: 15.4, fov: 30, blur: 0, ease: MOVE.glide }],
  ]);

  const px = (p) => P(p[0], p[1], p[2]);

  function draw(t) {
    ST.begin();
    ST.zone('sum');
    const a = Sm.phoneA;
    const b = Sm.phoneB;
    let ma = 'photo';
    let mb = 'photo';
    let la = 0.55;
    let ga = 1;
    let gb = 1;
    if (t >= B2) gb = 0.3;
    if (t >= tHitam2 - 0.15) {
      ma = 'black';
      la = 0.75;
    }
    if (t >= tTahan - 0.15) {
      ma = 'static';
      la = 0.55;
    }
    if (t >= tMurah - 0.15) ma = 'photo';
    if (t >= B3) {
      ga = 0.3;
      gb = 1;
    }
    if (t >= tHitam3 - 0.15) mb = 'black';
    if (t >= tBurn - 0.15) mb = 'static';
    if (t >= B4) {
      ma = 'photo';
      mb = 'photo';
      ga = 1;
      gb = 1;
    }
    if (t >= tMode - 0.15 && t < B5) {
      ma = 'dark';
      mb = 'dark';
    }
    ST.ui(a, { mode: ma, lift: la, gain: ga });
    ST.ui(b, { mode: mb, gain: gb });
    ST.coinsSA.userData.drop(5 * prog(t, tHemat - 0.3, tHemat + 0.6));
    ST.coinsSB.userData.drop(3 * prog(t, tAmoled - 0.3, tAmoled + 0.4));
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  /** A column of recap chips: rows = [[icon, text, t0, colour], ...]. */
  function chips(rows, x, o) {
    rows.forEach(([ic, text, t0, col], j) => {
      const k = rise(tNow, t0 - 0.15, 0.4) * o;
      if (k <= 0) return;
      const y = 540 + j * 122;
      card(x, y, 440, 98, k, { fill: C.panel, accent: col });
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.4);
      badge(ic, x + 56, y + 49, 30, 1, col);
      disp(text, x + 104, y + 61, fit(text, 316, 32), C.paper, { weight: 800 });
      ctx.restore();
    });
  }
  let tNow = 0;

  function over(t) {
    tNow = t;
    if (t < B2 + 0.3) {
      const o = span(t, tTiga - 0.3, B2 + 0.1);
      plate('3 HAL UNTUK DIINGAT', W / 2, 392, rise(t, tTiga - 0.3) * o, { align: 'center', size: 44, fill: acc });
      [
        ['LCD', L],
        ['AMOLED', A],
        ['KEBIASAAN', C.green],
      ].forEach(([lab, col], i) => {
        const k = rise(t, tTiga - 0.15 + i * 0.18, 0.4) * o;
        if (k <= 0) return;
        const x = W / 2 + (i - 1) * 150;
        step(i + 1, x, 610, 42, k, col);
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        mono(lab, x, 690, 18, C.paper, { align: 'center', ls: 2 });
        ctx.restore();
      });
    }
    if (t >= B2 && t < B3 + 0.3) {
      const o = span(t, B2 + 0.5, B3 + 0.1);
      plate('LCD MEMAKAI LAMPU LATAR', W / 2, 392, rise(t, tLampu - 0.3) * span(t, tLampu - 0.3, tHitam2 - 0.3), { align: 'center', size: 44, fill: L });
      plate('HITAMNYA ABU-ABU', W / 2, 392, rise(t, tHitam2 - 0.2) * span(t, tHitam2 - 0.2, tTahan - 0.3), { align: 'center', size: 44, fill: L });
      plate('TAHAN GAMBAR DIAM', W / 2, 392, rise(t, tTahan - 0.2) * span(t, tTahan - 0.2, tMurah - 0.3), { align: 'center', size: 44, fill: L });
      plate('LEBIH MURAH', W / 2, 392, rise(t, tMurah - 0.2) * span(t, tMurah - 0.2, B3 + 0.1), { align: 'center', size: 44, fill: L });
      chips(
        [
          ['lamp', 'LAMPU LATAR', tLampu, L],
          ['eye', 'HITAM ABU-ABU', tAbu, L],
          ['grid', 'TAHAN GAMBAR DIAM', tTahan, C.green],
          ['coin', 'LEBIH MURAH', tMurah, C.green],
        ],
        590,
        o,
      );
    }
    if (t >= B3 && t < B4 + 0.3) {
      const o = span(t, B3 + 0.5, B4 + 0.1);
      plate('CAHAYA DARI TIAP PIKSEL', W / 2, 392, rise(t, tCahaya - 0.3) * span(t, tCahaya - 0.3, tHitam3 - 0.3), { align: 'center', size: 44, fill: A });
      plate('HITAMNYA PEKAT', W / 2, 392, rise(t, tHitam3 - 0.2) * span(t, tHitam3 - 0.2, tTipis - 0.3), { align: 'center', size: 44, fill: A });
      plate('LEBIH TIPIS', W / 2, 392, rise(t, tTipis - 0.2) * span(t, tTipis - 0.2, tBurn - 0.3), { align: 'center', size: 44, fill: A });
      plate('BISA BURN-IN', W / 2, 392, rise(t, tBurn - 0.2) * span(t, tBurn - 0.2, B4 + 0.1), { align: 'center', size: 44, fill: C.red });
      chips(
        [
          ['grid', 'CAHAYA SENDIRI', tCahaya, A],
          ['moon', 'HITAM PEKAT', tPekat, A],
          ['layers', 'LEBIH TIPIS', tTipis, A],
          ['crack', 'BISA BURN-IN', tBurn, C.red],
        ],
        50,
        o,
      );
    }
    if (t >= B4 && t < B5 + 0.3) {
      plate('PEMAKAIANMU YANG MENENTUKAN', W / 2, 392, rise(t, tMenentukan - 0.4) * span(t, tMenentukan - 0.4, tMode - 0.3), { align: 'center', size: 38, fill: acc });
      plate('MODE GELAP HEMAT DI AMOLED', W / 2, 392, rise(t, tHemat - 0.3) * span(t, tHemat - 0.3, tTidak - 0.3), { align: 'center', size: 40, fill: A });
      plate('TETAPI TIDAK DI LCD', W / 2, 392, rise(t, tTidak - 0.2) * span(t, tTidak - 0.2, B5 + 0.1), { align: 'center', size: 40, fill: L });
      const o = span(t, tHemat - 0.1, B5 + 0.1);
      const topA = ST.pt(-0.33, ST.coinsSA.userData.top() + 0.04, 0.32);
      const topB = ST.pt(0.33, ST.coinsSB.userData.top() + 0.04, 0.32);
      leader('LCD', topA.x, topA.y, 520, 1010, L, rise(t, tHemat - 0.1, 0.45) * o, { sub: 'TETAP', size: 26 });
      leader('AMOLED', topB.x, topB.y, 560, 1100, A, rise(t, tAmoled - 0.2, 0.45) * o, { sub: 'HEMAT', size: 26 });
    }
    if (t >= B5 && t < B6 + 0.3) {
      plate('PILIH SESUAI KEBUTUHAN', W / 2, 392, rise(t, tPilih - 0.3) * span(t, tPilih - 0.3, tBukan - 0.3), { align: 'center', size: 44, fill: acc });
      plate('BUKAN SEKADAR MENGIKUTI TREN', W / 2, 392, rise(t, tBukan - 0.2) * span(t, tBukan - 0.2, B6 + 0.1), { align: 'center', size: 38, fill: acc });
      const o = span(t, tPilih - 0.1, B6 + 0.1);
      const a = px(at(Sm.phoneA, 0, DIM.h / 2 - 0.1, DIM.d / 2));
      leader('LCD', a.x, a.y, a.x, a.y - 80, L, rise(t, tPilih - 0.1, 0.45) * o, { sub: 'MURAH · STABIL', size: 26 });
      const b = px(at(Sm.phoneB, 0, DIM.h / 2 - 0.1, DIM.d / 2));
      leader('AMOLED', b.x, b.y, b.x, b.y - 80, A, rise(t, tPilih + 0.2, 0.45) * o, { sub: 'PEKAT · HIDUP', size: 26 });
    }
    if (t >= B6) {
      const o = span(t, tTulis - 0.3, END);
      plate('TULIS DI KOMENTAR', W / 2, 392, rise(t, tTulis - 0.3) * span(t, tTulis - 0.3, tTerima - 0.3), { align: 'center', size: 44, fill: acc });
      plate('TERIMA KASIH SUDAH MENONTON', W / 2, 392, rise(t, tTerima - 0.2, 0.4) * o, { align: 'center', size: 36, fill: C.panel, color: C.paper });
      badge('comment', W / 2, 590, 56, rise(t, tTulis - 0.2, 0.45) * o, acc);
    }
  }

  return { draw, over };
}
