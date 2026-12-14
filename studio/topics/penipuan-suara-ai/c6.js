// Chapter 6 — the lesson. The phone shows a voice on the line with a question mark and the speaker
// plays it in red: it may not belong to the person you love. Then the habit that cannot be copied:
// three plaques in front of the phone — hang up, call again, only then transfer — while the phone
// hangs up, calls the old number and reaches the real person. The six tokens line up and light up
// one after the other: the six ways. The desk pulls back and the picture fades.
import { plaque, tokenPos, fingerSeq } from './set.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const B1 = s0('c6s1') - 0.35;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const END = ch.end + 0.5;
  const tBukan = wt('c6s1', 'bukan');
  const tTutup = wt('c6s2', 'tutup');
  const tHubungi = wt('c6s2', 'hubungi');
  const tTransfer = wt('c6s2', 'transfer');
  const tKomentar = wt('c6s3', 'komentar');
  const tSiapa = wt('c6s3', 'siapa');
  const tVideo = wt('c6s3', 'video');
  const RED = '#ff6b5e';
  const GREEN = '#7fd1a8';
  const COLS = ['#9be564', '#ffc857', '#5ad1c8', '#ff8a5c', '#c3a6ff', '#f5e6c8'];
  const PLQ = [
    [-0.8, 0, 1.7],
    [0, 0, 1.75],
    [0.8, 0, 1.7],
  ];
  const tSambung = tHubungi + 0.55;
  const TOK_T = Array.from({ length: 6 }, (_, i) => tKomentar + i * 0.13);

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('error', tBukan - 0.05, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('click', tTutup, { gain: 0.5 });
  K.ev('pop', tTutup - 0.1, { gain: 0.4 });
  K.ev('pop', tHubungi - 0.1, { gain: 0.4 });
  K.ev('chime', tSambung + 0.1, { gain: 0.4 });
  K.ev('pop', tTransfer - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 6; i++) K.ev('pop', B3 + 0.3 + i * 0.1, { gain: 0.35 });
  for (const t0 of TOK_T) K.ev('tick', t0 - 0.05, { gain: 0.4 });
  K.ev('chime', tVideo - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.1, 1.3, 0.4], yaw: 6, pitch: 11, dist: 13.0, fov: 30, blur: 0 }],
    [B2, { look: [0.1, 1.3, 0.4], yaw: 2, pitch: 11, dist: 12.7, fov: 30, blur: 0, ease: MOVE.drift }],
    // the habit: three plaques
    [tTutup + 0.4, { look: [-0.05, 1.3, 0.5], yaw: -3, pitch: 13, dist: 12.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [-0.05, 1.3, 0.5], yaw: -5, pitch: 13, dist: 12.5, fov: 30, blur: 0, ease: MOVE.drift }],
    // the six ways, then the whole desk
    [tKomentar + 0.3, { look: [0.1, 1.3, 0.7], yaw: 0, pitch: 16, dist: 13.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [tVideo + 0.3, { look: [0.05, 1.25, 0.4], yaw: 5, pitch: 13, dist: 14.2, fov: 30, blur: 0, ease: MOVE.pull }],
    [END, { look: [0.05, 1.25, 0.4], yaw: 9, pitch: 13, dist: 13.9, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('sum');
    const p = ST.props();
    const ph = p.phone;
    // ---- the voice: the copy, then the real one
    const fake = 1 - E.inCubic(prog(t, tTutup, tTutup + 0.3));
    const real = E.outCubic(prog(t, tSambung, tSambung + 0.3));
    const vk = Math.max(fake, real);
    const vhex = real > 0.02 ? GREEN : RED;
    p.speaker.userData.ring(vk, vhex);
    p.speaker.userData.ripple(t, vk, vhex);
    // ---- whose voice is it?
    plaque(K, p.plaques[4], t, tBukan - 0.1, B2 + 0.05, { pos: [-0.15, 0, 1.9], hex: RED });
    // ---- the habit: hang up, call again, only then transfer
    if (t < B3) fingerSeq(K, p, t, [[tTutup, ST.px(ph, 180, 650)]]);
    const plq = (i, t0) => {
      const b = p.plaques[i];
      const k = pop(t, t0, 0.42) * (1 - E.inCubic(prog(t, B3 + 0.05 + (i - 12) * 0.04, B3 + 0.35 + (i - 12) * 0.04)));
      if (k <= 0) return;
      const at = PLQ[i - 12];
      b.visible = true;
      b.position.set(at[0], (1 - Math.min(1, k)) * 0.5, at[2]);
      b.rotation.set(0, -at[0] * 0.12, 0);
      b.scale.setScalar(Math.max(0.001, k));
      b.userData.lit(E.outCubic(prog(t, t0 + 0.1, t0 + 0.4)), GREEN);
    };
    plq(12, tTutup - 0.1);
    plq(13, tHubungi - 0.1);
    plq(14, tTransfer - 0.1);
    // ---- the six ways
    p.tokens.forEach((tk, i) => {
      const k = pop(t, B3 + 0.3 + i * 0.1, 0.42);
      if (k <= 0) return;
      const tp = tokenPos(i);
      const hop = 0.16 * Math.sin(Math.PI * prog(t, TOK_T[i] - 0.1, TOK_T[i] + 0.35));
      tk.visible = true;
      tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5 + hop, tp[2]);
      tk.rotation.set(0, -tp[0] * 0.12, 0);
      tk.scale.setScalar(Math.max(0.001, k));
      tk.userData.lit(E.outCubic(prog(t, TOK_T[i] - 0.05, TOK_T[i] + 0.3)), COLS[i]);
    });
    // ---- the screen
    ST.screens(
      ph,
      ST.drawPhone,
      t,
      [
        [tTutup + 0.1, { mode: 'end', name: 'ANAK', sub: 'Nomor baru' }],
        [tHubungi - 0.1, { mode: 'calling', name: 'ANAK', sub: 'Nomor lama', t, k: prog(t, tSambung - 0.4, tSambung) }],
        [tTransfer - 0.1, { mode: 'ok', name: 'ANAK', sub: 'Nomor lama', t }],
      ],
      { mode: 'who', t },
      0.3,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('SUARA YANG KAMU DENGAR', B1 + 0.3, tBukan - 0.2, { icon: 'wave' });
    P('BISA JADI BUKAN MILIKNYA', tBukan - 0.1, B2 + 0.1, { fill: C.red, icon: 'bang' });
    // the habit
    P('YANG TIDAK BISA DITIRU', B2 + 0.3, tTutup - 0.2, { icon: 'shield' });
    P('TUTUP', tTutup - 0.1, tHubungi - 0.2, { n: 1, nColor: COLS[0] });
    P('HUBUNGI LAGI', tHubungi - 0.1, tTransfer - 0.2, { n: 2, nColor: COLS[1] });
    P('BARU TRANSFER', tTransfer - 0.1, B3 + 0.1, { n: 3, nColor: COLS[2] });
    // the call to action
    P('TULIS DI KOMENTAR', B3 + 0.3, tSiapa - 0.2, { icon: 'comment' });
    P('SIAPA YANG PALING PERLU', tSiapa - 0.1, tVideo - 0.2, { size: 40, icon: 'user' });
    P('KIRIMI VIDEO INI', tVideo - 0.1, END, { ok: true });
  }

  return { draw, over };
}
