// Chapter 6 — the summary. The seven tokens line up in front of the phone as the steps are named;
// then the day goes by on the lock screen and the lamp takes over (the battery is still there at
// night); then the warning: if it still dies, the service case arrives; and the goodbye.
import { POS, tokenRow } from './set.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, kf, rig, draw3d, plate, badge, ban, ok, step, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const B1 = s0('c6s1') - 0.35;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const B4 = s0('c6s4') - 0.35;
  const END = ch.end + 0.5;
  const CUE = ['redupkan', 'hentikan', 'nyalakan', 'matikan', 'batasi', 'perbarui', 'cek'].map((w) => wt('c6s1', w));
  const NAMES = ['REDUPKAN LAYAR', 'HENTIKAN APLIKASI LATAR', 'NYALAKAN MODE HEMAT', 'MATIKAN FITUR', 'BATASI SINKRONISASI', 'PERBARUI SISTEM', 'CEK KESEHATAN BATERAI'];
  const TIMES = CUE.map((x) => x - 0.2);
  const tKebiasaan = wt('c6s2', 'kebiasaan');
  const tBertahan = wt('c6s2', 'bertahan');
  const tMalam = wt('c6s2', 'malam');
  const tTanpa = wt('c6s2', 'tanpa');
  const tTetap = wt('c6s3', 'tetap');
  const tMati = wt('c6s3', 'mati');
  const tBawa = wt('c6s3', 'bawa');
  const tServis = wt('c6s3', 'servis');
  const tBagikan = wt('c6s4', 'bagikan');
  const tSampai = wt('c6s4', 'sampai');
  const tJumpa = wt('c6s4', 'jumpa');

  K.ev('whoosh', B1 + 0.05, { gain: 0.5 });
  for (const t0 of TIMES) K.ev('pop', t0 - 0.03, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('ding', tMalam - 0.05, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('error', tMati - 0.05, { gain: 0.4 });
  K.ev('pop', tBawa - 0.35, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tBagikan - 0.05, { gain: 0.4 });
  K.ev('chime', tJumpa - 0.05, { gain: 0.5 });
  K.ev('pop', tJumpa + 0.4, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // a slow orbit around the row of tokens
    [B1, { look: [0, 1.56, 0.5], yaw: -12, pitch: 17, dist: 14.4, fov: 30, blur: 0 }],
    [CUE[6] + 1.0, { look: [0, 1.53, 0.5], yaw: 12, pitch: 17, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // the day goes by
    [B2 + 0.9, { look: [-0.25, 1.7, 0.2], yaw: 6, pitch: 9, dist: 13.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [tMalam + 0.7, { look: [-0.2, 1.7, 0.2], yaw: -2, pitch: 8, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // it still dies: the service case
    [tMati + 0.4, { look: [0.2, 1.6, 0.3], yaw: 4, pitch: 9, dist: 12.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [tServis + 0.6, { look: [0.5, 1.45, 0.4], yaw: 9, pitch: 10, dist: 13.2, fov: 30, blur: 0, ease: MOVE.glide }],
    // goodbye
    [B4 + 0.9, { look: [0.2, 1.55, 0.4], yaw: 3, pitch: 11, dist: 13.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [tJumpa + 0.6, { look: [0, 1.5, 0.5], yaw: -6, pitch: 13, dist: 14.4, fov: 30, blur: 0, ease: MOVE.pull }],
    [END, { look: [0, 1.5, 0.5], yaw: -12, pitch: 14, dist: 15.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    const io = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const out = (t0, d = 0.35) => E.inCubic(prog(t, t0, t0 + d));
    ST.begin();
    ST.zone('sum');
    const p = ST.props();
    const ph = p.phone;

    // ---- the seven tokens, one after the other; they hop when the video is shared and at the end
    const hop = (t0) => (tt, i) => 0.3 * Math.sin(Math.PI * prog(tt, t0 + i * 0.08, t0 + i * 0.08 + 0.42));
    tokenRow(K, ST, t, TIMES, { hex: acc, hop: (tt, i) => hop(tBagikan)(tt, i) + hop(tJumpa)(tt, i) });

    // ---- the day goes by, the lamp takes over, the battery is still there at night
    const day = io(tKebiasaan - 0.2, tMalam + 0.6 - tKebiasaan + 0.2);
    const night = io(tBertahan - 0.6, 1.8) * (1 - io(B4, 1.2));
    ST.night = night;
    p.lamp.userData.set(night);
    const flat = io(tTetap - 0.1, tMati - tTetap + 0.4);
    const lvl = t < B2 ? 0.85 : t < B3 ? lerp(0.85, 0.38, day) : lerp(0.38, 0.04, flat);
    const leave = out(B4 - 0.2, 0.5);
    const back = E.outCubic(prog(t, tSampai - 1.2, tSampai - 0.4));
    p.battery.visible = leave < 1 || back > 0;
    p.battery.position.x = POS.battery[0] - leave * 3.8 + back * 3.8;
    p.battery.userData.set(back > 0 ? 0.86 : lvl);

    // ---- the service case
    const srv = E.outCubic(prog(t, tBawa - 0.4, tBawa + 0.25)) * (1 - out(B4, 0.4));
    if (srv > 0) {
      p.service.visible = true;
      p.service.position.set(lerp(4.4, 1.55, srv), 0, 0.6);
      p.service.rotation.y = -0.3;
    }

    // ---- screen
    const HOME = { mode: 'home', batt: back > 0 ? 0.86 : lvl };
    const DAY = { mode: 'day', hour: lerp(7, 21.5, day), batt: lerp(1, 0.38, day) };
    const DEAD = { mode: 'dead', k: io(tMati - 0.1, 0.7) };
    const BYE = { mode: 'bye' };
    ST.screens(ph, t, [
      [B2 + 0.2, DAY],
      [B3 + 0.2, HOME],
      [tMati - 0.1, DEAD],
      [B4 + 0.3, HOME],
      [tSampai - 0.15, BYE],
    ], HOME);

    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const Y = 392;
    NAMES.forEach((name, i) => {
      const a = i === 0 ? B1 + 0.3 : TIMES[i] - 0.25;
      const b = i === NAMES.length - 1 ? B2 + 0.1 : TIMES[i + 1] - 0.25;
      const o = span(t, a, b, 0.25, 0.2);
      plate(name, W / 2, Y, rise(t, a, 0.3) * o, { align: 'center', size: 40, fill: acc });
      step(i + 1, W / 2, 500, 38, rise(t, a, 0.35) * o, acc);
    });
    const o2 = span(t, tBertahan - 0.3, tTanpa - 0.3);
    plate('BERTAHAN SAMPAI MALAM', W / 2, Y, rise(t, tBertahan - 0.3) * o2, { align: 'center', size: 40, fill: acc });
    badge('moon', W / 2, 500, 40, rise(t, tMalam - 0.1, 0.45) * o2, acc);
    const o2b = span(t, tTanpa - 0.2, B3 + 0.1);
    plate('TANPA APLIKASI TAMBAHAN', W / 2, Y, rise(t, tTanpa - 0.2) * o2b, { align: 'center', size: 38, fill: acc });
    badge('box', W / 2, 500, 38, rise(t, tTanpa, 0.45) * o2b, acc);
    ban(W / 2, 500, 46, rise(t, tTanpa + 0.25, 0.45) * o2b);
    const o3 = span(t, tTetap - 0.3, tMati - 0.3);
    plate('TETAP CEPAT HABIS', W / 2, Y, rise(t, tTetap - 0.3) * o3, { align: 'center', size: 44, fill: C.red });
    badge('battery', W / 2, 500, 40, rise(t, tTetap, 0.45) * o3, C.red);
    const o3b = span(t, tMati - 0.2, tBawa - 0.3);
    plate('HP MATI SENDIRI', W / 2, Y, rise(t, tMati - 0.2) * o3b, { align: 'center', size: 44, fill: C.red });
    const o3c = span(t, tBawa - 0.2, B4 + 0.1);
    plate('BAWA KE SERVIS RESMI', W / 2, Y, rise(t, tBawa - 0.2) * o3c, { align: 'center', size: 42, fill: acc });
    badge('wrench', W / 2, 500, 40, rise(t, tServis, 0.45) * o3c, acc);
    const o4 = span(t, tBagikan - 0.3, tSampai - 0.3);
    plate('BAGIKAN KE TEMAN', W / 2, Y, rise(t, tBagikan - 0.3) * o4, { align: 'center', size: 44, fill: acc });
    badge('arrowR', W / 2, 500, 40, rise(t, tBagikan, 0.45) * o4, acc);
    const o4b = span(t, tSampai - 0.2, END);
    plate('SAMPAI JUMPA!', W / 2, Y, rise(t, tSampai - 0.2) * o4b, { align: 'center', size: 48, fill: acc });
    ok(W / 2, 500, 40, rise(t, tJumpa, 0.45) * o4b);
  }

  return { draw, over };
}
