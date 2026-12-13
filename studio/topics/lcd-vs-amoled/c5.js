// Chapter 5 — which one suits you. The shop table: the AMOLED for films, games and dark mode; the
// LCD for long reading and a friendlier price; then the tip: look at both screens in a dark room
// and compare the black; and for AMOLED, do not leave a bright still picture on for too long.
import { DIM } from './models.js';

export function c5(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, rig, P, at, draw3d, plate, tag, leader, ok, ban, badge, mono, MOVE } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const L = ST.LCD;
  const A = ST.AMOLED;
  const Pk = ST.pick;
  const B1 = s0('c5s1') - 0.3;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const B4 = s0('c5s4') - 0.35;
  const B5 = s0('c5s5') - 0.35;
  const END = ch.end + 0.5;
  const tMana = wt('c5s1', 'mana');
  const tFilm = wt('c5s2', 'film');
  const tGame = wt('c5s2', 'game');
  const tMode = wt('c5s2', 'mode');
  const tAmoled = wt('c5s2', 'AMOLED');
  const tMemuaskan = wt('c5s2', 'memuaskan');
  const tBaca = wt('c5s3', 'membaca');
  const tTerjangkau = wt('c5s3', 'terjangkau');
  const tLCD = wt('c5s3', 'LCD');
  const tCukup = wt('c5s3', 'cukup');
  const tLihat = wt('c5s4', 'lihat');
  const tToko = wt('c5s4', 'toko');
  const tRuangan = wt('c5s4', 'ruangan');
  const tGelap = wt('c5s4', 'gelap');
  const tHitamnya = wt('c5s4', 'hitamnya');
  const tHindari = wt('c5s5', 'hindari');
  const tKecerahan = wt('c5s5', 'kecerahan');
  const tPenuh = wt('c5s5', 'penuh');

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  K.ev('pop', tMana - 0.05, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('pop', tFilm - 0.05, { gain: 0.5 });
  K.ev('pop', tGame - 0.05, { gain: 0.5 });
  K.ev('pop', tMode - 0.05, { gain: 0.5 });
  K.ev('ding', tMemuaskan - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tBaca - 0.05, { gain: 0.5 });
  for (let i = 0; i < 3; i++) K.ev('tick', tTerjangkau - 0.25 + i * 0.22, { gain: 0.5 });
  K.ev('ding', tCukup - 0.05, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('pop', tLihat - 0.05, { gain: 0.5 });
  K.ev('tick', tToko + 0.2, { gain: 0.5 });
  K.ev('tick', tRuangan + 0.2, { gain: 0.5 });
  K.ev('thud', tGelap + 0.1, { gain: 0.45 });
  K.ev('chime', tHitamnya - 0.05, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('error', tHindari + 0.1, { gain: 0.45 });
  K.ev('tick', tKecerahan - 0.05, { gain: 0.5 });
  K.ev('tick', tPenuh + 0.35, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0, 1.62, 0], yaw: -8, pitch: 8, dist: 14.6, fov: 30, blur: 0 }],
    [B2, { look: [0, 1.62, 0], yaw: 5, pitch: 8, dist: 14.3, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0, 1.62, 0], yaw: -5, pitch: 8, dist: 14.3, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0, 1.62, 0], yaw: 0, pitch: 7, dist: 14.1, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0, 1.62, 0], yaw: 6, pitch: 8, dist: 13.7, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0, 1.62, 0], yaw: 9, pitch: 8, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const px = (p) => P(p[0], p[1], p[2]);

  function draw(t) {
    ST.begin();
    ST.zone('pick');
    const a = Pk.phoneA;
    const b = Pk.phoneB;
    let mode = 'photo';
    let lift = 0.55;
    let ga = 1;
    let gb = 1;
    if (t >= tFilm - 0.1) mode = 'film';
    if (t >= tGame - 0.1) mode = 'game';
    if (t >= tMode - 0.1) mode = 'dark';
    if (t >= B3) {
      mode = 'read';
      gb = 0.4;
    }
    if (t >= B4) {
      mode = 'photo';
      gb = 1;
    }
    if (t >= tHitamnya - 0.3) {
      mode = 'black';
      lift = 0.75;
    }
    if (t >= B5) {
      mode = 'static';
      ga = 0.45;
    }
    ST.ui(a, { mode, lift, gain: ga });
    ST.ui(b, { mode: t >= B3 && t < B4 ? 'dark' : mode, gain: gb });
    ST.coinsC.userData.drop(3 * prog(t, tTerjangkau - 0.3, tTerjangkau + 0.4));
    // the tip: the room goes dark
    ST.dim = 0.6 * E.inOutCubic(prog(t, tGelap - 0.3, tGelap + 0.7)) * (1 - E.inOutCubic(prog(t, B5 - 0.2, B5 + 0.6)));
    // the eye looks at the left screen, then at the right one, then straight ahead
    const ek = E.outCubic(prog(t, tLihat - 0.3, tLihat + 0.3)) * (1 - E.inCubic(prog(t, B5 - 0.6, B5 - 0.2)));
    ST.eyeP.visible = ek > 0.01;
    if (ST.eyeP.visible) {
      const k1 = E.inOutCubic(prog(t, tToko - 0.2, tToko + 0.5));
      const k2 = E.inOutCubic(prog(t, tRuangan - 0.2, tRuangan + 0.5));
      const ya = lerp(lerp(-0.7, 0.7, k1), 0, k2);
      ST.eyeP.position.set(0, 1.72 - (1 - ek) * 0.6, 1.9);
      ST.eyeP.rotation.set(0, ya, 0, 'YXZ');
      ST.eyeP.scale.setScalar(0.3 + 0.7 * ek);
    }
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    plate('MANA YANG COCOK?', W / 2, 392, rise(t, tMana - 0.3) * span(t, tMana - 0.3, B2 + 0.1), { align: 'center', size: 44, fill: acc });
    if (t >= B2 && t < B3 + 0.3) {
      const o = span(t, tFilm - 0.2, B3 + 0.1);
      [
        ['film', 'FILM', tFilm],
        ['game', 'GAME', tGame],
        ['moon', 'GELAP', tMode],
      ].forEach(([ic, lab, t0], i) => {
        const k = rise(t, t0 - 0.15, 0.4) * o;
        if (k <= 0) return;
        const x = W / 2 + (i - 1) * 100;
        badge(ic, x, 610, 40, k, A);
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        mono(lab, x, 684, 18, C.paper, { align: 'center', ls: 2 });
        ctx.restore();
      });
      plate('AMOLED LEBIH MEMUASKAN', W / 2, 392, rise(t, tAmoled - 0.3) * span(t, tAmoled - 0.3, B3 + 0.1), { align: 'center', size: 44, fill: A });
      const p = px(at(Pk.phoneB, 0, DIM.h / 2 - 0.1, DIM.d / 2));
      ok(p.x, p.y - 70, 40, rise(t, tMemuaskan - 0.1, 0.4) * o);
    }
    if (t >= B3 && t < B4 + 0.3) {
      const o = span(t, tBaca - 0.2, B4 + 0.1);
      [
        ['book', 'BACA LAMA', tBaca, L],
        ['coin', 'TERJANGKAU', tTerjangkau, C.green],
      ].forEach(([ic, lab, t0, col], i) => {
        const k = rise(t, t0 - 0.15, 0.4) * o;
        if (k <= 0) return;
        const x = W / 2 + (i - 1) * 100;
        badge(ic, x, 610, 40, k, col);
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        mono(lab, x, 684, 18, C.paper, { align: 'center', ls: 2 });
        ctx.restore();
      });
      plate('LCD SUDAH CUKUP', W / 2, 392, rise(t, tLCD - 0.3) * span(t, tLCD - 0.3, B4 + 0.1), { align: 'center', size: 44, fill: L });
      const p = px(at(Pk.phoneA, 0, DIM.h / 2 - 0.1, DIM.d / 2));
      ok(p.x, p.y - 70, 40, rise(t, tCukup - 0.1, 0.4) * o);
    }
    if (t >= B4 && t < B5 + 0.3) {
      plate('LIHAT LANGSUNG DI TOKO', W / 2, 392, rise(t, tLihat - 0.3) * span(t, tLihat - 0.3, tRuangan - 0.3), { align: 'center', size: 44, fill: acc });
      plate('DI RUANGAN GELAP', W / 2, 392, rise(t, tRuangan - 0.2) * span(t, tRuangan - 0.2, tHitamnya - 0.4), { align: 'center', size: 44, fill: acc });
      plate('BANDINGKAN HITAMNYA', W / 2, 392, rise(t, tHitamnya - 0.3) * span(t, tHitamnya - 0.3, B5 + 0.1), { align: 'center', size: 44, fill: acc });
      const o = span(t, tHitamnya - 0.2, B5 + 0.1);
      const a = px(at(Pk.phoneA, 0.2, 0.5, DIM.d / 2));
      leader('LCD', a.x, a.y, a.x - 10, a.y - 150, L, rise(t, tHitamnya - 0.2, 0.45) * o, { sub: 'ABU-ABU', size: 28 });
      const b = px(at(Pk.phoneB, -0.2, 0.5, DIM.d / 2));
      leader('AMOLED', b.x, b.y, b.x + 10, b.y - 150, A, rise(t, tHitamnya + 0.1, 0.45) * o, { sub: 'PEKAT', size: 28 });
    }
    if (t >= B5) {
      const o = span(t, tHindari - 0.3, END);
      plate('HINDARI GAMBAR DIAM', W / 2, 392, rise(t, tHindari - 0.3) * o, { align: 'center', size: 44, fill: C.red });
      const b = px(at(Pk.phoneB, 0, 0.2, DIM.d / 2));
      ban(b.x, b.y, 130, rise(t, tHindari - 0.1, 0.45) * o);
      tag('KECERAHAN PENUH', b.x, b.y + 190, rise(t, tKecerahan - 0.1, 0.4) * o, { align: 'center', size: 22 });
      tag('TERLALU LAMA', b.x, b.y + 240, rise(t, tPenuh + 0.3, 0.4) * o, { align: 'center', size: 22, color: C.red });
    }
  }

  return { draw, over };
}
