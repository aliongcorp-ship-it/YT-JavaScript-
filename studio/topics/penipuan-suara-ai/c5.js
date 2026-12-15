// Chapter 5 — the six ways to protect yourself. Each step has its token. 1: a fingertip hangs up
// the call and the phone calls the old number back; the speaker turns green, it is the real
// voice. 2: the phone asks the question only the family can answer. 3: the transfer form stays
// unconfirmed and the money stays on the desk; a plaque marks the new account. 4: three password
// cards stand up and the safe behind them lights: the voice can be copied, the family secret
// cannot. 5: the tiles of uploads fill the desk and most of them sink away. 6: if the money is
// already gone, the phone shows what to do: the bank, IASC, Kontak OJK 157.
import { plaque, money, passCards, tiles, stepToken, fingerSeq } from './set.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const B1 = s0('c5s1') - 0.35;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const B4 = s0('c5s4') - 0.35;
  const B5 = s0('c5s5') - 0.35;
  const B6 = s0('c5s6') - 0.35;
  const END = ch.end + 0.5;
  const tTutup = wt('c5s1', 'Tutup');
  const tHubungi = wt('c5s1', 'hubungi');
  const tLama = wt('c5s1', 'lama');
  const tTanyakan = wt('c5s2', 'tanyakan');
  const tNama = wt('c5s2', 'nama');
  const tRekening = wt('c5s3', 'rekening');
  const tBelum = wt('c5s3', 'belum');
  const tBuat = wt('c5s4', 'buat');
  const tSuara = wt('c5s4', 'Suara');
  const tRahasia = wt('c5s4', 'rahasia');
  const tBatasi = wt('c5s5', 'batasi');
  const tUnggahan = wt('c5s5', 'unggahan');
  const tMenampilkan = wt('c5s5', 'menampilkan');
  const tTerlanjur = wt('c5s6', 'terlanjur');
  const tTransfer = wt('c5s6', 'transfer');
  const tBank = wt('c5s6', 'bank');
  const tLapor = wt('c5s6', 'lapor');
  const t157 = wt('c5s6', '157');
  const RED = '#ff6b5e';
  const GREEN = '#7fd1a8';
  const TOKEN = [2.0, 0, 0.3];
  // the uploads: three rows of seven small tiles in front of the speaker and the laptop
  const layTiles = (p) => {
    const T = p.tiles.userData.tiles;
    T.forEach((tl, n) => {
      const i = n % 7;
      tl.mesh.position.x = (i - 3) * 0.28;
      tl.mesh.position.z = ((n - i) / 7) * 0.3;
      if (tl.mesh.visible) tl.mesh.scale.multiplyScalar(0.68);
    });
    p.tiles.position.set(1.3, 0, 1.15);
  };
  const tSambung = tLama + 0.6;
  const tUang = B3 + 0.3;
  const tKirim = tTransfer + 0.2;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('click', tTutup, { gain: 0.5 });
  K.ev('pop', tHubungi - 0.1, { gain: 0.4 });
  K.ev('chime', tSambung + 0.1, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('pop', tTanyakan - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 8; i++) K.ev('tick', tUang + 0.2 + i * 0.06, { gain: 0.3 });
  K.ev('pop', tRekening - 0.1, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 3; i++) K.ev('pop', tBuat + 0.1 + i * 0.1, { gain: 0.4 });
  K.ev('error', tSuara - 0.05, { gain: 0.35 });
  K.ev('ding', tRahasia + 0.1, { gain: 0.4 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('pop', tBatasi - 0.1, { gain: 0.4 });
  for (let i = 0; i < 10; i++) K.ev('tick', tMenampilkan - 0.1 + i * 0.13, { gain: 0.25 });
  K.ev('whoosh', B6 + 0.1, { gain: 0.5 });
  K.ev('error', tKirim + 0.3, { gain: 0.4 });
  K.ev('pop', tBank - 0.1, { gain: 0.4 });
  K.ev('chime', t157 + 0.1, { gain: 0.45 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.48, 1.3, 0.3], yaw: 6, pitch: 10, dist: 13.0, fov: 30, blur: 0.5, focus: [0, 1.4, 0] }],
    [B2, { look: [0.48, 1.3, 0.3], yaw: 2, pitch: 10, dist: 12.8, fov: 30, blur: 0.5, focus: [0, 1.4, 0], ease: MOVE.drift }],
    // the family question
    [tTanyakan + 0.4, { look: [0.45, 1.3, 0.25], yaw: -4, pitch: 8, dist: 13.2, fov: 30, blur: 0.8, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [B3, { look: [0.45, 1.3, 0.25], yaw: -7, pitch: 8, dist: 13.0, fov: 30, blur: 0.8, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // the money stays
    [tRekening + 0.2, { look: [0.42, 1.3, 0.6], yaw: 3, pitch: 14, dist: 13.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.42, 1.3, 0.6], yaw: 6, pitch: 14, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the family password
    [tBuat + 0.8, { look: [0.42, 1.3, 0.5], yaw: -4, pitch: 13, dist: 13.7, fov: 30, blur: 0.5, focus: [1.1, 0.4, 0.6], ease: MOVE.glide }],
    [B5, { look: [0.42, 1.3, 0.5], yaw: -7, pitch: 13, dist: 13.5, fov: 30, blur: 0.5, focus: [1.1, 0.4, 0.6], ease: MOVE.drift }],
    // fewer uploads
    [tUnggahan + 0.4, { look: [0.87, 1.3, 0.6], yaw: 3, pitch: 16, dist: 13.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B6, { look: [0.87, 1.3, 0.6], yaw: 6, pitch: 16, dist: 13.5, fov: 30, blur: 0, ease: MOVE.drift }],
    // the money is gone: call the bank
    [tTerlanjur + 0.4, { look: [0.42, 1.3, 0.5], yaw: -3, pitch: 12, dist: 13.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.42, 1.3, 0.5], yaw: -6, pitch: 12, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('guard');
    const p = ST.props();
    const ph = p.phone;
    // ---- the voice: the copy on the line, then the real one on the old number, then the copy again
    const fake = 1 - E.inCubic(prog(t, tTutup, tTutup + 0.3));
    const real = E.outCubic(prog(t, tSambung, tSambung + 0.3)) * (1 - E.inCubic(prog(t, B2 + 0.1, B2 + 0.5)));
    const fake2 = E.outCubic(prog(t, tSuara - 0.1, tSuara + 0.2)) * (1 - E.inCubic(prog(t, tRahasia - 0.2, tRahasia + 0.2)));
    const vk = Math.max(fake, real, fake2);
    const vhex = real > 0.02 ? GREEN : RED;
    p.speaker.userData.ring(vk, vhex);
    p.speaker.userData.ripple(t, vk, vhex);
    // ---- 1: hang up
    if (t < B2) fingerSeq(K, p, t, [[tTutup, ST.px(ph, 180, 650)]]);
    // ---- 3: the new account, and the money that stays
    plaque(K, p.plaques[11], t, tRekening - 0.1, B4 + 0.05, { pos: [0.55, 0, 1.25], hex: RED });
    // the money stays until the uploads take over the desk, and comes back when it is too late
    if (t < B6) money(K, p, t, { t0: tUang, dt: 0.06, away: B5 + 0.1, x: -0.6, z: 1.6, row: 0.5, scale: 0.8 });
    else money(K, p, t, { t0: B6 + 0.3, dt: 0.06, out: tKirim, dx: -3.8, x: -0.6, z: 1.6, row: 0.5, scale: 0.8 });
    // ---- 4: the family password and the safe
    passCards(K, p, t, tBuat + 0.1, B5 + 0.05, {
      pos: [
        [0.1, 0.012, 1.55],
        [0.66, 0.012, 1.67],
        [1.22, 0.012, 1.55],
      ],
    });
    const sk = pop(t, tRahasia - 0.1, 0.42) * (1 - E.inCubic(prog(t, B5 + 0.05, B5 + 0.35)));
    if (sk > 0.12) {
      // the safe stands left of the phone, behind the money, clear of the speaker
      p.safe.visible = true;
      p.safe.position.set(-1.15, (1 - Math.min(1, sk)) * 0.5, 0.75);
      p.safe.rotation.y = 0.12;
      p.safe.scale.setScalar(sk);
      p.safe.userData.lit(E.outCubic(prog(t, tRahasia, tRahasia + 0.3)), GREEN);
    }
    // ---- 5: fewer uploads
    plaque(K, p.plaques[15], t, tBatasi - 0.1, B6 + 0.05, { pos: [-0.55, 0, 1.55], hex: acc });
    const late = t >= B6;
    tiles(K, p, t, { t0: tUnggahan - 0.2, dt: 0.03, max: 21, keep: late ? 0 : 6, tOut: late ? B6 + 0.1 : tMenampilkan - 0.1, dtOut: late ? 0.01 : 0.04 });
    layTiles(p);
    // ---- the screens
    ST.screens(
      ph,
      ST.drawPhone,
      t,
      [
        [tTutup + 0.1, { mode: 'end', name: 'ANAK', sub: 'Nomor baru' }],
        [tHubungi - 0.1, { mode: 'calling', name: 'ANAK', sub: 'Nomor lama', t, k: prog(t, tSambung - 0.4, tSambung) }],
        [tSambung + 0.3, { mode: 'ok', name: 'ANAK', sub: 'Nomor lama', t }],
        [tTanyakan - 0.1, { mode: 'ask', q1: 'Nama hewan peliharaan?', q2: 'Jawabannya hanya di rumah' }],
        [B3 + 0.3, { mode: 'transfer', amount: 'Rp80.000.000', to: 'Rekening baru', p: 0 }],
        [B4 + 0.3, { mode: 'ask', q1: 'Kata sandi keluarga?', q2: 'Hanya keluarga yang tahu' }],
        [B5 + 0.3, { mode: 'lock' }],
        [tTerlanjur - 0.1, { mode: 'bank' }],
      ],
      { mode: 'talk', name: 'ANAK', sub: 'Nomor baru', t, sec: Math.max(0, t - ch.start + 40) },
      0.3,
    );
    ST.screens(p.laptop, ST.drawLaptop, t, [[B5 + 0.2, { mode: 'video', sel: 1 }]], { mode: 'off' }, 0.4);
    // ---- the token of the step
    stepToken(K, ST, t, 1, B1 + 0.2, B2 + 0.1, { hex: acc, pos: TOKEN });
    stepToken(K, ST, t, 2, B2 + 0.3, B3 + 0.1, { hex: acc, pos: TOKEN });
    stepToken(K, ST, t, 3, B3 + 0.3, B4 + 0.1, { hex: acc, pos: TOKEN });
    stepToken(K, ST, t, 4, B4 + 0.3, B5 + 0.1, { hex: acc, pos: TOKEN });
    stepToken(K, ST, t, 5, B5 + 0.3, B6 + 0.1, { hex: acc, pos: TOKEN });
    stepToken(K, ST, t, 6, B6 + 0.3, END, { hex: acc, pos: TOKEN });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // 1
    P('JANGAN PANIK', B1 + 0.5, tTutup - 0.2);
    P('TUTUP TELEPON', tTutup - 0.1, tHubungi - 0.2, { icon: 'phoneoff' });
    P('HUBUNGI NOMOR LAMA', tHubungi - 0.1, B2 + 0.1, { icon: 'call' });
    // 2
    P('TANYA YANG HANYA KELUARGA TAHU', B2 + 0.5, tNama - 0.2, { size: 40, icon: 'user' });
    P('NAMA HEWAN PELIHARAAN', tNama - 0.1, B3 + 0.1, { size: 40 });
    // 3
    P('JANGAN TRANSFER', B3 + 0.5, tRekening - 0.2, { fill: C.red, icon: 'cross' });
    P('REKENING BARU', tRekening - 0.1, tBelum - 0.2, { fill: C.red, icon: 'bank' });
    P('YANG BELUM PERNAH DIPAKAI', tBelum - 0.1, B4 + 0.1, { size: 40 });
    // 4
    P('KATA SANDI KELUARGA', B4 + 0.5, tSuara - 0.2, { icon: 'key' });
    P('SUARA BISA DITIRU', tSuara - 0.1, tRahasia - 0.2, { fill: C.red, icon: 'wave' });
    P('RAHASIA KELUARGA TIDAK', tRahasia - 0.1, B5 + 0.1, { ok: true });
    // 5
    P('BATASI UNGGAHAN', B5 + 0.5, tMenampilkan - 0.2, { icon: 'video' });
    P('YANG MENAMPILKAN SUARAMU', tMenampilkan - 0.1, B6 + 0.1, { size: 40 });
    // 6
    P('SUDAH TERLANJUR TRANSFER?', B6 + 0.5, tBank - 0.2, { size: 40, fill: C.red, icon: 'bang' });
    P('HUBUNGI BANK', tBank - 0.1, tLapor - 0.2, { icon: 'bank' });
    P('LAPOR KE IASC', tLapor - 0.1, t157 - 0.2, { icon: 'shield' });
    P('KONTAK OJK 157', t157 - 0.1, END, { ok: true });
  }

  return { draw, over };
}
