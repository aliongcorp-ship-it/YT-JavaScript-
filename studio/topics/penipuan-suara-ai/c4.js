// Chapter 4 — the trap of urgency. The call is on: the voice comes out of the speaker and the
// alarm clock next to the phone starts to ring — hurry. On the laptop the scammer's script ticks
// off three stories (an accident, a broken phone, a blocked account) and three plaques rise in
// front of the phone. Then the transfer: the money in front of the phone slides away to a new
// account. The OJK's advice: hang up and check through another channel — voice, photo and video
// can all be faked.
import { plaque, money } from './set.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const B1 = s0('c4s1') - 0.35;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const B4 = s0('c4s4') - 0.35;
  const END = ch.end + 0.5;
  const tBiasanya = wt('c4s1', 'biasanya');
  const tMendesak = wt('c4s1', 'mendesak');
  const tKecelakaan = wt('c4s2', 'kecelakaan');
  const tPonsel = wt('c4s2', 'ponsel');
  const tRekening = wt('c4s2', 'rekening');
  const tTransfer = wt('c4s3', 'transfer');
  const tTanpa = wt('c4s3', 'tanpa');
  const tMemeriksa = wt('c4s4', 'memeriksa');
  const tSuara = wt('c4s4', 'suara');
  const tFoto = wt('c4s4', 'foto');
  const tVideo = wt('c4s4', 'video');
  const tDirekayasa = wt('c4s4', 'direkayasa');
  const RED = '#ff6b5e';
  // the wide shot of the whole desk: the three plaques stand in front of the phone, the clock in front of the laptop
  const PLQ = [
    [-0.55, 0, 2.4],
    [0.25, 0, 2.5],
    [1.05, 0, 2.4],
  ];
  const PLQ2 = PLQ;
  const tUang = B3 + 0.45;
  const tKirim = tTransfer + 0.3;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  for (let i = 0; i < 6; i++) K.ev('tick', tMendesak + i * 0.13, { gain: 0.35 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('pop', tKecelakaan - 0.1, { gain: 0.4 });
  K.ev('pop', tPonsel - 0.1, { gain: 0.4 });
  K.ev('pop', tRekening - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 8; i++) K.ev('tick', tUang + 0.2 + i * 0.06, { gain: 0.3 });
  K.ev('click', tTransfer, { gain: 0.5 });
  K.ev('error', tKirim + 0.3, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('pop', tSuara - 0.1, { gain: 0.4 });
  K.ev('pop', tFoto - 0.1, { gain: 0.4 });
  K.ev('pop', tVideo - 0.1, { gain: 0.4 });
  K.ev('error', tDirekayasa - 0.05, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // one wide shot of the whole desk: speaker, phone and laptop stand side by side
    [ch.start, { look: [0.45, 1.3, 0.35], yaw: -2, pitch: 11.5, dist: 16.3, fov: 30, blur: 0 }],
    [B2, { look: [0.45, 1.3, 0.35], yaw: 0, pitch: 11.5, dist: 16.1, fov: 30, blur: 0, ease: MOVE.drift }],
    // the stories: plaques in front of the phone, the script on the laptop
    [tKecelakaan + 0.3, { look: [0.45, 1.25, 0.45], yaw: 1, pitch: 13.5, dist: 16.1, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.45, 1.25, 0.45], yaw: 3, pitch: 13.5, dist: 15.9, fov: 30, blur: 0, ease: MOVE.drift }],
    // the transfer
    [tTransfer + 0.2, { look: [0.45, 1.35, 0.4], yaw: -1, pitch: 12.5, dist: 16.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.45, 1.35, 0.4], yaw: -3, pitch: 12.5, dist: 15.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // check through another channel
    [tSuara + 0.2, { look: [0.5, 1.2, 0.35], yaw: 0, pitch: 12, dist: 16.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.5, 1.2, 0.35], yaw: 2, pitch: 12, dist: 16.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('trap');
    const p = ST.props();
    const ph = p.phone;
    // ---- the voice on the line
    const voice = 1 - E.inCubic(prog(t, tMemeriksa, tMemeriksa + 0.4));
    p.speaker.userData.ring(voice, RED);
    p.speaker.userData.ripple(t, voice, RED);
    // ---- the alarm clock: the hands race, the bells ring
    const hurry = E.outCubic(prog(t, tMendesak - 0.1, tMendesak + 0.3)) * (1 - E.inCubic(prog(t, tMemeriksa, tMemeriksa + 0.4)));
    const mm = (t * 24) % 60;
    p.clock.visible = true;
    p.clock.scale.setScalar(0.8);
    p.clock.userData.set(9 + mm / 60, mm);
    p.clock.userData.ring(hurry, t);
    // ---- the three stories, then the three things that can be faked
    const plq = (i, t0, t1, hex, at, size = 1) => {
      const b = p.plaques[i];
      const k = pop(t, t0, 0.42) * (1 - E.inCubic(prog(t, t1, t1 + 0.3)));
      if (k <= 0.12) return;
      b.visible = true;
      b.position.set(at[0], (1 - Math.min(1, k)) * 0.5, at[2]);
      b.rotation.set(0, -at[0] * 0.12, 0);
      b.scale.setScalar(k * size);
      b.userData.lit(E.outCubic(prog(t, t0 + 0.1, t0 + 0.4)), hex);
    };
    plq(5, tKecelakaan - 0.1, B3 + 0.05, RED, PLQ[0], 1.1);
    plq(6, tPonsel - 0.1, B3 + 0.09, RED, PLQ[1], 1.1);
    plq(7, tRekening - 0.1, B3 + 0.13, RED, PLQ[2], 1.1);
    plq(8, tSuara - 0.1, END, acc, PLQ2[0], 1.1);
    plq(9, tFoto - 0.1, END, acc, PLQ2[1], 1.1);
    plq(10, tVideo - 0.1, END, acc, PLQ2[2], 1.1);
    // ---- the money leaves to the new account
    money(K, p, t, { t0: tUang, dt: 0.06, out: tKirim, dx: -3.8, x: 0.3, z: 1.65, row: 0.5 });
    // ---- the screens
    ST.screens(
      ph,
      ST.drawPhone,
      t,
      [
        [tTransfer - 0.2, { mode: 'transfer', amount: 'Rp80.000.000', to: 'Rekening baru', p: E.inOutCubic(prog(t, tTransfer + 0.1, tTransfer + 1.5)) }],
        [tMemeriksa - 0.1, { mode: 'end', name: 'ANAK', sub: 'Nomor baru' }],
      ],
      { mode: 'talk', name: 'ANAK', sub: 'Nomor baru', t, sec: Math.max(0, t - ch.start + 40) },
      0.3,
    );
    ST.screens(
      p.laptop,
      ST.drawLaptop,
      t,
      [
        [B2 + 0.2, { mode: 'script', k1: prog(t, tKecelakaan, tKecelakaan + 0.3), k2: prog(t, tPonsel, tPonsel + 0.3), k3: prog(t, tRekening, tRekening + 0.3), sec: 60 - (t - B2) * 1.4, t, name: 'ANAK' }],
        [
          B4 + 0.2,
          { mode: 'verify', k: 0.2 * prog(t, tSuara, tSuara + 0.2) + 0.35 * prog(t, tFoto, tFoto + 0.2) + 0.45 * prog(t, tVideo, tVideo + 0.2) },
        ],
      ],
      { mode: 'off' },
      0.4,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('TERDENGAR SEPERTI ORANG KITA', B1 + 0.3, tBiasanya - 0.2, { size: 40, icon: 'user' });
    P('RASA MENDESAK', tMendesak - 0.1, B2 + 0.1, { fill: C.red, icon: 'clock' });
    // the stories
    P('CERITA DARURAT', B2 + 0.3, tKecelakaan - 0.2, { fill: C.red, icon: 'bang' });
    P('KECELAKAAN', tKecelakaan - 0.1, tPonsel - 0.2, { icon: 'car' });
    P('PONSEL RUSAK', tPonsel - 0.1, tRekening - 0.2, { icon: 'crack' });
    P('REKENING TERBLOKIR', tRekening - 0.1, B3 + 0.1, { icon: 'bank' });
    // the goal
    P('TUJUANNYA SATU', B3 + 0.3, tTransfer - 0.2);
    P('TRANSFER KE REKENING BARU', tTransfer - 0.1, tTanpa - 0.2, { size: 40, fill: C.red, icon: 'bank' });
    P('TANPA SEMPAT VERIFIKASI', tTanpa - 0.1, B4 + 0.1, { size: 40, icon: 'cross' });
    // the advice
    P('PESAN OJK', B4 + 0.3, tMemeriksa - 0.2, { icon: 'bank' });
    P('PERIKSA ULANG LEWAT JALUR LAIN', tMemeriksa - 0.1, tSuara - 0.2, { size: 40, ok: true });
    P('SUARA, FOTO, VIDEO', tSuara - 0.1, tDirekayasa - 0.2, { icon: 'wave' });
    P('BISA DIREKAYASA', tDirekayasa - 0.1, END, { fill: C.red, icon: 'mask' });
  }

  return { draw, over };
}
