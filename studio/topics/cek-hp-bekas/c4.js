// Chapter 4 — sound and camera. Music at full volume and a voice memo (crackle and noise point to
// water damage), the camera on a near and a far subject (fast focus, no blur, no spots), the power
// and volume buttons, then fingerprint and face unlock.
import { DIM } from './models.js';
import { FLAT } from './set.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, P, at, draw3d, plate, kicker, leader, ok, ban, badge, pulse, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const tPutar = wt('c4s1', 'Putar');
  const tVolume = wt('c4s1', 'volume');
  const tPenuh = wt('c4s1', 'penuh');
  const tRekam = wt('c4s1', 'rekam');
  const tPecah = wt('c4s2', 'pecah');
  const tDerau = wt('c4s2', 'berderau');
  const tAir = wt('c4s2', 'air');
  const B3 = s0('c4s3') - 0.4; // the camera
  const tAmbil = wt('c4s3', 'Ambil');
  const tDekat = wt('c4s3', 'dekat');
  const tJauh = wt('c4s3', 'jauh');
  const tCepat = wt('c4s4', 'cepat');
  const tBuram = wt('c4s4', 'buram');
  const tBintik = wt('c4s4', 'berbintik');
  const B5 = s0('c4s5') - 0.68; // the phone lies down
  const tPower = wt('c4s5', 'power');
  const tVolume2 = wt('c4s5', 'volume');
  const tMantap = wt('c4s5', 'mantap');
  const B6 = s0('c4s6') - 0.3; // fingerprint and face
  const tSidik = wt('c4s6', 'sidik');
  const tWajah = wt('c4s6', 'wajah');
  const tKerja = wt('c4s6', 'Keduanya');
  const END = ch.end + 0.5;
  const step01 = (t, t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
  const bump = (t, t0, d = 0.2) => {
    const x = prog(t, t0 - d / 2, t0 + d / 2);
    return x <= 0 || x >= 1 ? 0 : Math.sin(Math.PI * x);
  };
  /** Three presses on the power button, three on the volume button. */
  const tP = [tPower - 0.07, tPower + 0.18, tPower + 0.43];
  const tV = [tVolume2 + 0.33, tVolume2 + 0.58, tVolume2 + 0.83];
  const VOL = [5, 7, 9, 10];
  // the side keys are meshes of the frame: the one on the right is power, the one on the left is volume
  const keys = ST.P.sound.phone.userData.L.mid.children.filter((m) => Math.abs(m.position.x) > DIM.w / 2 + 0.003);
  const keyP = keys.find((m) => m.position.x > 0);
  const keyV = keys.find((m) => m.position.x < 0);
  const PX = keyP.position.x;
  const VX = keyV.position.x;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tPutar - 0.05, { gain: 0.5 });
  for (let i = 0; i < 4; i++) K.ev('tick', tVolume - 0.3 + i * 0.2, { gain: 0.4 });
  K.ev('keypop', tRekam - 0.05, { gain: 0.5 });
  K.ev('error', tPecah - 0.05, { gain: 0.45 });
  K.ev('error', tDerau - 0.05, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('keypop', tAmbil - 0.05, { gain: 0.6 });
  K.ev('keypop', tJauh - 0.05, { gain: 0.6 });
  K.ev('ding', tCepat - 0.05, { gain: 0.5 });
  K.ev('error', tBuram - 0.05, { gain: 0.4 });
  K.ev('error', tBintik - 0.05, { gain: 0.4 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  for (const t0 of tP) K.ev('keypop', t0 - 0.02, { gain: 0.55 });
  for (const t0 of tV) K.ev('keypop', t0 - 0.02, { gain: 0.55 });
  K.ev('ding', tMantap - 0.05, { gain: 0.5 });
  K.ev('pop', tSidik - 0.05, { gain: 0.5 });
  K.ev('ding', tSidik + 0.8, { gain: 0.45 });
  K.ev('pop', tWajah - 0.05, { gain: 0.5 });
  K.ev('ding', tWajah + 0.9, { gain: 0.45 });
  K.ev('chime', tKerja - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0, 2.0, 0.1], yaw: 7, pitch: 8, dist: 14.2, fov: 30, blur: 0 }],
    [B3 - 0.3, { look: [0, 2.0, 0.1], yaw: -3, pitch: 8, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [B3 + 1.2, { look: [0.1, 2.0, 0.1], yaw: -6, pitch: 8, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5 - 0.1, { look: [0.1, 2.0, 0.1], yaw: 2, pitch: 8, dist: 13.6, fov: 30, blur: 0, ease: MOVE.drift }],
    [B5 + 1.2, { look: [0, 0.16, 1.85], yaw: -6, pitch: 56, dist: 11.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B6 - 0.2, { look: [0, 0.16, 1.85], yaw: -2, pitch: 56, dist: 11.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B6 + 1.0, { look: [0, 0.16, 1.8], yaw: 4, pitch: 58, dist: 10.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0, 0.16, 1.8], yaw: 0, pitch: 58, dist: 10.4, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const px = (p) => P(p[0], p[1], p[2]);
  const mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

  function draw(t) {
    ST.begin();
    ST.zone('sound');
    const p = ST.props();
    const ph = p.phone;
    const kDown = E.inOutCubic(prog(t, B5, B5 + 1.0));
    ST.pose(ph, kDown);
    p.riser.position.z = -3.8 * kDown;
    p.plant.visible = t < B5 + 0.3;
    p.plant.position.set(1.5, 0, -1.2);

    // ---- screen
    const lvl = Math.floor(t * 7);
    const mix = step01(t, tJauh - 0.4, 0.45);
    // the focus hunts at each change of subject, then locks
    let focus = 0.15 + 0.85 * step01(t, tDekat - 0.4, 0.3);
    if (t >= tJauh - 0.4) focus = 0.15 + 0.85 * step01(t, tJauh - 0.05, 0.28);
    if (t >= tBuram - 0.15) focus = lerp(1, 0.42, step01(t, tBuram - 0.15, 0.3));
    const spot = step01(t, tBintik - 0.1, 0.3);
    const CAM = { mode: 'cam', mix: Math.round(mix * 50) / 50, focus: Math.round(focus * 50) / 50, spot: Math.round(spot * 50) / 50 };
    const v = VOL[tV.filter((x) => t >= x).length];
    const REC = { mode: 'rec', lvl, sec: 3, noisy: true };
    if (t < tPutar - 0.2) ST.ui(ph, { mode: 'home' });
    else if (t < tPenuh + 0.3) ST.ui(ph, { mode: 'vol', v: Math.round(lerp(3, 10, prog(t, tVolume - 0.3, tPenuh + 0.2))) });
    else if (t < tRekam - 0.1) ST.ui(ph, { mode: 'music', lvl });
    else if (t < tPecah - 0.15) ST.ui(ph, { mode: 'rec', lvl, sec: Math.min(3, Math.floor(t - tRekam + 0.5)) });
    else if (t < tDerau - 0.1) ST.ui(ph, { mode: 'music', lvl, crack: true });
    else if (t < B3 + 0.3) ST.ui(ph, REC);
    else if (t < B3 + 0.7) ST.ui(ph, { ...CAM, x: step01(t, B3 + 0.3, 0.4) }, REC);
    else if (t < B5) ST.ui(ph, CAM);
    else if (t < B5 + 0.5) ST.ui(ph, { mode: 'vol', v: 5, x: step01(t, B5, 0.5) }, CAM);
    else if (t < B6) ST.ui(ph, { mode: 'vol', v });
    else if (t < B6 + 0.4) ST.ui(ph, { mode: 'fp', scan: 0, x: step01(t, B6, 0.4) }, { mode: 'vol', v });
    else if (t < tWajah - 0.35) ST.ui(ph, { mode: 'fp', scan: Math.round(10 * prog(t, tSidik - 0.1, tSidik + 0.8) * 5) / 5 });
    else if (t < tWajah) ST.ui(ph, { mode: 'face', scan: 0, x: step01(t, tWajah - 0.35, 0.3) }, { mode: 'fp', scan: 10 });
    else ST.ui(ph, { mode: 'face', scan: Math.round(10 * prog(t, tWajah - 0.05, tWajah + 0.9) * 5) / 5 });

    // ---- sound: arcs of particles from the speaker, jagged when it crackles
    let sprites = [];
    const kMus = span(t, tPenuh + 0.35, tRekam - 0.1, 0.2, 0.2) + span(t, tPecah - 0.15, tDerau - 0.1, 0.15, 0.2);
    const kNoise = span(t, tDerau - 0.1, B3 + 0.2, 0.2, 0.3) * 0.7;
    if (kMus > 0.01 || kNoise > 0.01) {
      const bad = t >= tPecah - 0.2;
      const col = bad ? [1, 0.45, 0.3] : [1, 0.82, 0.42];
      const k = Math.max(kMus, kNoise);
      const src = ST.local(at(ph, -0.33, -DIM.h / 2, 0.02));
      sprites = sprites.concat(ST.rings(src, t, { n: 3, m: 7, a0: 2.1, a1: 3.05, r0: 0.35, r1: 1.7, speed: 1.1, k, col, jag: bad ? 0.09 : 0, size: 0.08 }));
      sprites = sprites.concat(ST.rings(src, t, { n: 3, m: 7, a0: 0.09, a1: 1.04, r0: 0.35, r1: 1.7, speed: 1.1, k, col, jag: bad ? 0.09 : 0, size: 0.08 }));
    }

    // ---- the finger: power, volume, then the fingerprint sensor
    const prP = Math.max(...tP.map((x) => bump(t, x)));
    const prV = Math.max(...tV.map((x) => bump(t, x)));
    keyP.position.x = PX - 0.012 * prP;
    keyV.position.x = VX + 0.012 * prV;
    const inK = E.outCubic(prog(t, tP[0] - 0.55, tP[0] - 0.08));
    const outK = E.inCubic(prog(t, tWajah - 0.5, tWajah + 0.3));
    if (inK > 0 && outK < 1) {
      const u2 = E.inOutCubic(prog(t, tP[2] + 0.06, tV[0] - 0.07));
      const u3 = E.inOutCubic(prog(t, B6, B6 + 0.7));
      const pP = [FLAT[0] + DIM.w / 2 + 0.03 - 0.012 * prP, FLAT[1], FLAT[2] - 0.42];
      const pV = [FLAT[0] - DIM.w / 2 - 0.03 + 0.012 * prV, FLAT[1], FLAT[2] - 0.58];
      const pF = [FLAT[0], FLAT[1] + DIM.d / 2 + 0.004, FLAT[2] - 0.0255];
      const pos = mix3(mix3(pP, pV, u2), pF, u3);
      const dir = mix3(mix3([-0.85, -0.4, -0.3], [0.85, -0.4, -0.3], u2), [-0.3, -0.55, -0.78], u3);
      const hover = 0.12 * (1 - Math.max(prP, prV)) * (1 - u3) + 0.55 * Math.sin(Math.PI * u2) + 0.5 * Math.sin(Math.PI * u3);
      const f = p.finger;
      f.visible = true;
      f.scale.setScalar(1.35);
      f.position.set(pos[0] + 0.6 * (1 - inK) + 0.5 * outK, pos[1] + hover + 0.5 * (1 - inK) + 0.9 * outK, pos[2] + 0.3 * (1 - inK) + 1.4 * outK);
      K.face(f, [f.position.x + dir[0], f.position.y + dir[1], f.position.z + dir[2]]);
    }
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const ph = ST.props().phone;
    const oK = 1 - prog(t, ch.end - 0.3, ch.end);
    if (t < B3) kicker(4, rise(t, ch.start + 0.2) * oK);
    else kicker(5, rise(t, B3 + 0.1) * oK);

    // sound
    plate('MUSIK, VOLUME PENUH', W / 2, 392, rise(t, tPutar - 0.1) * span(t, tPutar - 0.1, tRekam - 0.2), { align: 'center', size: 44, fill: acc });
    plate('REKAM SUARA SENDIRI', W / 2, 392, rise(t, tRekam - 0.1) * span(t, tRekam - 0.1, tPecah - 0.3), { align: 'center', size: 44, fill: acc });
    plate('SPEAKER PECAH', W / 2, 392, rise(t, tPecah - 0.15) * span(t, tPecah - 0.15, tDerau - 0.25), { align: 'center', size: 44, fill: C.red });
    plate('MIKROFON BERDERAU', W / 2, 392, rise(t, tDerau - 0.15) * span(t, tDerau - 0.15, tAir - 0.85), { align: 'center', size: 44, fill: C.red });
    const oW = span(t, tAir - 0.78, B3 + 0.1);
    plate('PERNAH KENA AIR?', W / 2, 392, rise(t, tAir - 0.78) * oW, { align: 'center', size: 44, fill: C.blue });
    badge('drop', W / 2, 500, 44, rise(t, tAir - 0.68, 0.45) * oW, C.blue);

    // camera
    plate('FOTO OBJEK DEKAT', W / 2, 392, rise(t, tAmbil - 0.1) * span(t, tAmbil - 0.1, tJauh - 0.55), { align: 'center', size: 44, fill: acc });
    plate('FOTO OBJEK JAUH', W / 2, 392, rise(t, tJauh - 0.45) * span(t, tJauh - 0.45, tCepat - 0.3), { align: 'center', size: 44, fill: acc });
    const oF = span(t, tCepat - 0.25, tBuram - 0.35);
    plate('FOKUS HARUS CEPAT', W / 2, 392, rise(t, tCepat - 0.25) * oF, { align: 'center', size: 44, fill: C.green });
    ok(W / 2, 484, 36, rise(t, tCepat - 0.15, 0.45) * oF);
    const oB = span(t, tBuram - 0.2, tBintik - 0.2);
    plate('TIDAK BOLEH BURAM', W / 2, 392, rise(t, tBuram - 0.2) * oB, { align: 'center', size: 44, fill: C.red });
    ban(W / 2, 484, 36, rise(t, tBuram - 0.1, 0.45) * oB);
    const oS = span(t, tBintik - 0.1, B5 + 0.15);
    plate('TIDAK BOLEH BERBINTIK', W / 2, 392, rise(t, tBintik - 0.1) * oS, { align: 'center', size: 44, fill: C.red });
    ban(W / 2, 484, 36, rise(t, tBintik, 0.45) * oS);

    // keys, fingerprint, face
    if (t >= B5 + 0.8) {
      plate('TEKAN TOMBOL POWER & VOLUME', W / 2, 392, rise(t, tPower - 0.3) * span(t, tPower - 0.3, tMantap - 0.5), { align: 'center', size: 38, fill: acc });
      const oL = span(t, tP[0] - 0.1, B6);
      const a = px(at(ph, DIM.w / 2 + 0.01, 0.42, 0));
      leader('POWER', a.x, a.y, 930, a.y - 70, acc, rise(t, tP[0] - 0.1, 0.45) * oL, { size: 26 });
      const b = px(at(ph, -DIM.w / 2 - 0.01, 0.58, 0));
      leader('VOLUME', b.x, b.y, 150, b.y - 70, acc, rise(t, tV[0] - 0.1, 0.45) * oL, { size: 26 });
      for (const t0 of tP) pulse(a.x, a.y, t, t0 - 0.02, acc, { r0: 10, r1: 70, life: 0.4, lw: 4 });
      for (const t0 of tV) pulse(b.x, b.y, t, t0 - 0.02, acc, { r0: 10, r1: 70, life: 0.4, lw: 4 });
      const o2 = span(t, tMantap - 0.4, B6 + 0.1);
      plate('HARUS TERASA MANTAP', W / 2, 392, rise(t, tMantap - 0.4) * o2, { align: 'center', size: 44, fill: C.green });
      ok(W / 2, 484, 36, rise(t, tMantap - 0.3, 0.45) * o2);
      plate('SENSOR SIDIK JARI', W / 2, 392, rise(t, tSidik - 0.35) * span(t, tSidik - 0.35, tWajah - 0.45), { align: 'center', size: 44, fill: acc });
      plate('PENGENALAN WAJAH', W / 2, 392, rise(t, tWajah - 0.35) * span(t, tWajah - 0.35, tKerja - 0.45), { align: 'center', size: 44, fill: acc });
      const o5 = span(t, tKerja - 0.35, END);
      plate('KEDUANYA LANGSUNG BEKERJA', W / 2, 392, rise(t, tKerja - 0.35) * o5, { align: 'center', size: 38, fill: C.green });
      ok(W / 2, 484, 36, rise(t, tKerja - 0.25, 0.45) * o5);
    }
  }

  return { draw, over };
}
