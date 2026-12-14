// Chapter 1 — the hook. The phone rings: "ANAK", from a new number. A fingertip answers and the
// voice comes out of the smart speaker on the desk, in red: it is not the child's voice. In the
// case of Malang the money is counted out in front of the phone and slides away — Rp80 juta — and
// the card of the case lights up. Two plaques rise: a new number, a voice that sounds alike. Then
// the laptop opens a social feed: the raw material is a public video.
import { plaque, money, fingerSeq } from './set.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const END = ch.end + 0.5;
  const tTelepon = wt('c1s1', 'telepon');
  const tTransfer = wt('c1s1', 'transfer');
  const tBukan = wt('c1s1', 'bukan');
  const tKehilangan = wt('c1s2', 'kehilangan');
  const tRp80 = wt('c1s2', 'Rp80 juta');
  const tSuara = wt('c1s2', 'suara');
  const tNomor = wt('c1s3', 'nomor');
  const tKorban = wt('c1s3', 'korban');
  const tSuaranya = wt('c1s3', 'suaranya');
  const tSangat = wt('c1s3', 'sangat');
  const tBahannya = wt('c1s4', 'bahannya');
  const tVideo = wt('c1s4', 'video');
  const RED = '#ff6b5e';
  const tJawab = tTelepon + 0.3;
  const tKartu = B2 + 0.25;
  const tUang = tKehilangan - 0.35;
  const tHilang = tRp80 + 0.45;

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('ding', 0.7, { gain: 0.35 });
  K.ev('click', tJawab, { gain: 0.5 });
  K.ev('error', tBukan - 0.05, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 8; i++) K.ev('tick', tUang + 0.2 + i * 0.07, { gain: 0.3 });
  K.ev('error', tHilang + 0.3, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tNomor - 0.15, { gain: 0.4 });
  K.ev('pop', tSuaranya - 0.1, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('chime', tVideo - 0.1, { gain: 0.45 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0.3, 1.7, 0.3], yaw: 10, pitch: 8, dist: 10.4, fov: 30, blur: 0.5, focus: [0, 1.5, 0] }],
    [tJawab + 0.6, { look: [0.3, 1.68, 0.3], yaw: 6, pitch: 8, dist: 10.0, fov: 30, blur: 0.5, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [B2, { look: [0.3, 1.68, 0.3], yaw: 4, pitch: 8, dist: 9.8, fov: 30, blur: 0.5, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // the case of Malang: the card and the money
    [tKehilangan + 0.3, { look: [-0.45, 1.36, 0.6], yaw: -4, pitch: 13, dist: 12.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [-0.45, 1.36, 0.6], yaw: -6, pitch: 13, dist: 12.5, fov: 30, blur: 0, ease: MOVE.drift }],
    // the two plaques
    [tNomor + 0.4, { look: [0.1, 1.3, 0.5], yaw: 2, pitch: 12, dist: 12.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.1, 1.3, 0.5], yaw: 5, pitch: 12, dist: 12.3, fov: 30, blur: 0, ease: MOVE.drift }],
    // the laptop: the raw material
    [tVideo + 0.2, { look: [4.3, 1.25, -0.3], yaw: -1, pitch: 9, dist: 11.9, fov: 30, blur: 0.6, focus: [4.3, 1.2, -1.4], ease: MOVE.glide }],
    [END, { look: [4.3, 1.25, -0.3], yaw: 0, pitch: 9, dist: 11.6, fov: 30, blur: 0.6, focus: [4.3, 1.2, -1.4], ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('hook');
    const p = ST.props();
    const ph = p.phone;
    // ---- the phone rings until it is answered
    if (t < tJawab) ph.rotation.z += 0.01 * Math.sin(t * 70) * (0.5 + 0.5 * Math.sin(t * 6));
    if (t < B4 + 0.4) fingerSeq(K, p, t, [[tJawab, ST.px(ph, 256, 650)]]);
    // ---- the voice comes out of the speaker
    const voice = E.outCubic(prog(t, tJawab + 0.1, tJawab + 0.5)) * (1 - E.inCubic(prog(t, B4, B4 + 0.5)));
    p.speaker.userData.ring(voice, RED);
    p.speaker.userData.ripple(t, voice, RED);
    // ---- the case of Malang: the card and the money that leaves
    const ck = pop(t, tKartu, 0.42) * (1 - E.inCubic(prog(t, B3 + 0.05, B3 + 0.35)));
    if (ck > 0) {
      const q = p.cardA;
      q.visible = true;
      q.position.set(-1.4, (1 - Math.min(1, ck)) * 0.5, 1.25);
      q.rotation.set(0, 0.22, 0);
      q.scale.setScalar(Math.max(0.001, ck));
      q.userData.lit(E.outCubic(prog(t, tRp80, tRp80 + 0.3)), RED);
    }
    money(K, p, t, { t0: tUang, dt: 0.07, out: tHilang, dx: 3.8, x: 0.45, z: 1.75, row: 0.5, scale: 0.8 });
    // ---- a new number, a voice that sounds alike
    plaque(K, p.plaques[0], t, tNomor - 0.15, tVideo - 0.5, { pos: [-0.5, 0, 1.85], hex: acc, scale: 0.85 });
    plaque(K, p.plaques[1], t, tSuaranya - 0.1, tVideo - 0.45, { pos: [0.5, 0, 1.85], hex: RED, scale: 0.85 });
    // ---- the screens
    ST.screens(
      ph,
      ST.drawPhone,
      t,
      [[tJawab - 0.05, { mode: 'talk', name: 'ANAK', sub: 'Nomor baru', t, sec: Math.max(0, t - tJawab) }]],
      { mode: 'ring', name: 'ANAK', sub: 'Nomor baru', ph: (t * 0.9) % 1 },
      0.25,
    );
    ST.screens(p.laptop, ST.drawLaptop, t, [[tBahannya - 0.1, { mode: 'video', sel: E.outCubic(prog(t, tVideo, tVideo + 0.8)) }]], { mode: 'off' }, 0.4);
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('TELEPON DARI ANAKMU', 0.5, tTransfer - 0.2, { icon: 'call' });
    P('MINTA TRANSFER MENDADAK', tTransfer - 0.1, tBukan - 0.2, { icon: 'card' });
    P('BISA JADI BUKAN SUARANYA', tBukan - 0.1, B2 + 0.1, { fill: C.red, icon: 'bang' });
    // the case
    P('SEORANG WARGA MALANG', B2 + 0.3, tKehilangan - 0.2);
    P('Rp80 JUTA HILANG', tRp80 - 0.1, tSuara - 0.2, { fill: C.red, icon: 'coin' });
    P('SUARA TEMAN DITIRU AI', tSuara - 0.1, B3 + 0.1, { icon: 'mask' });
    // the new number
    P('NOMOR BARU', B3 + 0.3, tKorban - 0.2, { icon: 'phoneoff' });
    P('KORBAN PERCAYA', tKorban - 0.1, tSangat - 0.2, { icon: 'user' });
    P('SUARANYA SANGAT MIRIP', tSangat - 0.1, B4 + 0.1, { fill: C.red, icon: 'wave' });
    // the raw material
    P('VOICE CLONING', B4 + 0.3, tBahannya - 0.2, { icon: 'mask' });
    P('BAHAN DARI MEDIA SOSIAL', tBahannya - 0.1, END, { size: 40, icon: 'video' });
  }

  return { draw, over };
}
