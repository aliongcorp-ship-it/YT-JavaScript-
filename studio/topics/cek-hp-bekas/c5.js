// Chapter 5 — IMEI and account. The code *#06# brings up the IMEI, which must match the number on the
// box and on the SIM tray; the buyer's own SIM must get signal and make a call; the seller resets the
// phone to factory settings in front of the buyer, and the phone must set up without the old owner's account.
import { DIM } from './models.js';
import { FLAT, TRAY_IN, TRAY_OUT } from './set.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, P, at, draw3d, plate, kicker, leader, ok, stamp, badge, mono, pulse, MOVE } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const tKetik = wt('c5s1', 'Ketik');
  const tKode = wt('c5s1', '*#06#');
  const tAplikasi = wt('c5s1', 'aplikasi');
  const B2 = s0('c5s2') - 0.45; // the phone lies down beside its box
  const tSama = wt('c5s2', 'sama');
  const tDus = wt('c5s2', 'dus');
  const tBaki = wt('c5s2', 'baki');
  const tPasang = wt('c5s3', 'pasang');
  const tMuncul = wt('c5s3', 'muncul');
  const tTelepon = wt('c5s3', 'menelepon');
  const tBlokir = wt('c5s3', 'diblokir');
  const B4 = s0('c5s4') - 0.5; // back on the riser
  const tReset = wt('c5s4', 'reset');
  const tDepan = wt('c5s4', 'depan');
  const tSiap = s0('c5s5') - 0.1;
  const tTanpa = wt('c5s5', 'tanpa');
  const tDiminta = wt('c5s5', 'diminta');
  const tBatalkan = wt('c5s5', 'batalkan');
  const END = ch.end + 0.5;
  const KEYS = [0, 0.62, 1.3, 1.95, 2.6].map((d) => tKode + d);
  const BOX_X = -1.75;
  const step01 = (t, t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tKetik - 0.05, { gain: 0.5 });
  for (const x of KEYS) K.ev('keypop', x, { gain: 0.55 });
  K.ev('ding', tAplikasi - 0.05, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('ding', tSama - 0.05, { gain: 0.5 });
  K.ev('pop', tDus - 0.05, { gain: 0.5 });
  K.ev('keypop', tBaki - 0.1, { gain: 0.5 });
  K.ev('whoosh', tPasang - 0.15, { gain: 0.4 });
  K.ev('keypop', tPasang + 1.1, { gain: 0.5 });
  K.ev('ding', tMuncul - 0.05, { gain: 0.5 });
  K.ev('pop', tTelepon - 0.05, { gain: 0.5 });
  K.ev('chime', tBlokir - 1.2, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tReset - 0.05, { gain: 0.5 });
  for (let i = 0; i < 6; i++) K.ev('tick', tReset + 0.2 + i * 0.4, { gain: 0.3 });
  K.ev('ding', tSiap + 0.1, { gain: 0.5 });
  K.ev('chime', tTanpa - 0.05, { gain: 0.5 });
  K.ev('error', tDiminta - 0.3, { gain: 0.45 });
  K.ev('thud', tBatalkan - 0.1, { gain: 0.6 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0, 2.0, 0.1], yaw: -7, pitch: 8, dist: 14.2, fov: 30, blur: 0 }],
    [B2 + 0.05, { look: [0, 2.0, 0.1], yaw: 3, pitch: 8, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [B2 + 1.5, { look: [-0.88, 0.2, 1.85], yaw: 0, pitch: 58, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [s0('c5s3') - 0.2, { look: [-0.88, 0.2, 1.85], yaw: 3, pitch: 58, dist: 12.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [s0('c5s3') + 1.2, { look: [-0.8, 0.2, 1.85], yaw: -3, pitch: 58, dist: 12.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4 - 0.2, { look: [-0.8, 0.2, 1.85], yaw: 0, pitch: 58, dist: 12.5, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4 + 1.3, { look: [0, 2.0, 0.1], yaw: -6, pitch: 8, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0, 2.0, 0.1], yaw: 4, pitch: 8, dist: 13.6, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('imei');
    const p = ST.props();
    const ph = p.phone;
    const kDown = E.inOutCubic(prog(t, B2, B2 + 1.2)) * (1 - E.inOutCubic(prog(t, B4, B4 + 1.2)));
    ST.pose(ph, kDown);
    p.riser.position.z = -3.8 * kDown;

    // ---- the box slides in beside the phone
    const bx = BOX_X - 4.4 * (1 - E.outCubic(prog(t, B2 + 0.25, B2 + 1.25))) - 4.4 * E.inCubic(prog(t, B4, B4 + 0.6));
    p.box.visible = t >= B2 + 0.2 && t < B4 + 0.65;
    p.box.position.set(bx, 0, FLAT[2]);

    // ---- the SIM tray slides out for the check, then goes back in with the buyer's card
    const k = E.inOutCubic(prog(t, tBaki - 0.3, tBaki + 0.1)) * (1 - E.inOutCubic(prog(t, tPasang + 0.65, tPasang + 1.15)));
    p.tray.visible = t >= tBaki - 0.35 && t < tPasang + 1.3;
    p.tray.position.set(lerp(TRAY_IN[0], TRAY_OUT[0], k), TRAY_IN[1], TRAY_IN[2]);
    const fly = E.outCubic(prog(t, tPasang - 0.2, tPasang + 0.45));
    p.sim.visible = t >= tPasang - 0.25 && t < tPasang + 1.3;
    p.sim.position.set(lerp(-2.6, p.tray.position.x, fly), TRAY_OUT[1] + 0.012 + 0.9 * (1 - fly), lerp(3.6, TRAY_OUT[2], fly));
    p.sim.rotation.set(0, (1 - fly) * 1.2, 0);

    // ---- screen
    const sig = Math.round(4 * prog(t, tMuncul - 0.2, tMuncul + 0.3));
    const call = t < tTelepon - 0.1 ? 0 : t < tTelepon + 0.85 ? 1 : 2;
    const sec = Math.min(9, Math.floor(t - (tTelepon + 0.85)) + 1);
    const SIMC = { mode: 'sim', sig: 4, call: 2, sec };
    if (t < tKetik - 0.2) ST.ui(ph, { mode: 'home' });
    else if (t < tKetik + 0.1) ST.ui(ph, { mode: 'dial', n: 0, x: step01(t, tKetik - 0.2, 0.3) }, { mode: 'home' });
    else if (t < tAplikasi - 0.15) ST.ui(ph, { mode: 'dial', n: KEYS.filter((x) => t >= x).length });
    else if (t < tAplikasi + 0.25) ST.ui(ph, { mode: 'imei', x: step01(t, tAplikasi - 0.15, 0.4) }, { mode: 'dial', n: 5 });
    else if (t < tPasang + 1.15) ST.ui(ph, { mode: 'imei' });
    else if (t < tPasang + 1.5) ST.ui(ph, { mode: 'sim', sig: 0, call: 0, sec: 0, x: step01(t, tPasang + 1.15, 0.35) }, { mode: 'imei' });
    else if (t < B4 + 0.5) ST.ui(ph, { mode: 'sim', sig, call, sec });
    else if (t < B4 + 0.9) ST.ui(ph, { mode: 'reset', p: 0, x: step01(t, B4 + 0.5, 0.4) }, SIMC);
    else if (t < tSiap) ST.ui(ph, { mode: 'reset', p: Math.round(100 * prog(t, tReset - 0.1, tSiap - 0.1)) });
    else if (t < tSiap + 0.4) ST.ui(ph, { mode: 'hello', x: step01(t, tSiap, 0.4) }, { mode: 'reset', p: 100 });
    else if (t < tTanpa - 0.1) ST.ui(ph, { mode: 'hello' });
    else if (t < tTanpa + 0.3) ST.ui(ph, { mode: 'ready', x: step01(t, tTanpa - 0.1, 0.4) }, { mode: 'hello' });
    else if (t < tDiminta - 0.45) ST.ui(ph, { mode: 'ready' });
    else if (t < tDiminta - 0.05) ST.ui(ph, { mode: 'lock', x: step01(t, tDiminta - 0.45, 0.4) }, { mode: 'ready' });
    else ST.ui(ph, { mode: 'lock' });

    // ---- signal
    let sprites = [];
    const kSig = span(t, tMuncul - 0.2, tTelepon + 0.6, 0.2, 0.4);
    if (kSig > 0.01) {
      const src = ST.local(at(ph, 0, DIM.h / 2, 0));
      sprites = ST.rings(src, t, { n: 3, m: 8, a0: 0.35, a1: Math.PI - 0.35, r0: 0.3, r1: 1.5, speed: 0.8, k: kSig, col: [0.45, 1, 0.6], size: 0.07 });
    }
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const oK = 1 - prog(t, ch.end - 0.3, ch.end);
    if (t < B4) kicker(6, rise(t, ch.start + 0.2) * oK);
    else kicker(7, rise(t, B4 + 0.1) * oK);

    // the code
    plate('KETIK *#06#', W / 2, 392, rise(t, tKetik - 0.1) * span(t, tKetik - 0.1, tAplikasi - 0.4), { align: 'center', size: 44, fill: acc });
    badge('hash', W / 2, 500, 44, rise(t, tKetik, 0.45) * span(t, tKetik, tAplikasi - 0.4), acc);
    plate('NOMOR IMEI MUNCUL', W / 2, 392, rise(t, tAplikasi - 0.3) * span(t, tAplikasi - 0.3, B2 + 0.1), { align: 'center', size: 44, fill: acc });

    // the number on the phone, on the box and on the tray
    if (t >= B2 + 0.8 && t < B4 + 0.3) {
      const o1 = span(t, tSama - 0.25, s0('c5s3') - 0.1);
      plate('NOMOR HARUS SAMA', W / 2, 392, rise(t, tSama - 0.25) * o1, { align: 'center', size: 44, fill: acc });
      const a = ST.pt(FLAT[0], 0.162, FLAT[2] - 0.265);
      const b = ST.pt(BOX_X - 0.0575, 0.502, FLAT[2] + 0.558);
      const g = ST.pt(-0.8875, 0.2, 1.3);
      pulse(a.x, a.y, t, tSama - 0.05, acc, { r0: 30, r1: 170, life: 0.7, lw: 6 });
      pulse(b.x, b.y, t, tDus - 0.05, acc, { r0: 30, r1: 170, life: 0.7, lw: 6 });
      ok(g.x, g.y, 40, rise(t, tDus - 0.15, 0.45) * o1);
      const o2 = span(t, tBaki - 0.2, s0('c5s3') - 0.1);
      const c = ST.pt(TRAY_OUT[0] - 0.06, TRAY_OUT[1], TRAY_OUT[2]);
      leader('BAKI SIM', c.x, c.y, g.x, c.y + 190, acc, rise(t, tBaki - 0.2, 0.45) * o2, { size: 26, sub: 'IMEI SAMA' });

      // the buyer's own card
      plate('PASANG KARTU SIM SENDIRI', W / 2, 392, rise(t, tPasang - 0.15) * span(t, tPasang - 0.15, tMuncul - 0.5), { align: 'center', size: 40, fill: acc });
      plate('SINYAL MUNCUL', W / 2, 392, rise(t, tMuncul - 0.2) * span(t, tMuncul - 0.2, tTelepon - 0.25), { align: 'center', size: 44, fill: C.green });
      plate('BISA MENELPON', W / 2, 392, rise(t, tTelepon - 0.15) * span(t, tTelepon - 0.15, tBlokir - 1.25), { align: 'center', size: 44, fill: C.green });
      const o6 = span(t, tBlokir - 1.2, B4 + 0.1);
      plate('IMEI TIDAK DIBLOKIR', W / 2, 392, rise(t, tBlokir - 1.2) * o6, { align: 'center', size: 44, fill: C.green });
      ok(W / 2, 484, 36, rise(t, tBlokir - 1.1, 0.45) * o6);
    }

    // the reset
    if (t >= B4 + 0.3) {
      plate('RESET KE SETELAN PABRIK', W / 2, 392, rise(t, tReset - 0.2) * span(t, tReset - 0.2, tDepan - 0.3), { align: 'center', size: 40, fill: acc });
      const o7 = span(t, tDepan - 0.2, tSiap);
      plate('DI DEPAN MATA KAMU', W / 2, 392, rise(t, tDepan - 0.2) * o7, { align: 'center', size: 44, fill: acc });
      badge('eye', W / 2, 500, 44, rise(t, tDepan - 0.1, 0.45) * o7, acc);
      plate('HARUS BISA DISIAPKAN', W / 2, 392, rise(t, tSiap + 0.2) * span(t, tSiap + 0.2, tTanpa - 0.2), { align: 'center', size: 42, fill: acc });
      const o8 = span(t, tTanpa - 0.15, tDiminta - 0.55);
      plate('TANPA AKUN PEMILIK LAMA', W / 2, 392, rise(t, tTanpa - 0.15) * o8, { align: 'center', size: 40, fill: C.green });
      ok(W / 2, 500, 38, rise(t, tTanpa - 0.05, 0.45) * o8);
      const o9 = span(t, tDiminta - 0.4, END);
      plate('JIKA DIMINTA: BATALKAN', W / 2, 392, rise(t, tDiminta - 0.4) * o9, { align: 'center', size: 42, fill: C.red });
      // the stamp lands on the empty band at the foot of the lock screen, so the lock and its message stay readable
      const sb = ST.pt(...ST.local(at(ST.props().phone, 0, -0.94, DIM.d / 2)));
      stamp('BATALKAN', sb.x, sb.y, 42, C.red, rise(t, tBatalkan - 0.15, 0.4) * o9, { rot: -0.08 });
    }
  }

  return { draw, over };
}
