// Chapter 2 — how the voice is copied. The laptop opens the social feed and a clip of three to ten
// seconds is picked from the soundtrack; the smart speaker plays it. Then the cloning tool: the
// copy grows into the original, with its intonation and its way of speaking, and three plaques
// name what was copied. The phone stays locked: no access to it and no password are needed, the
// password cards fly away. The recordings that are already on the internet spread over the desk as
// tiles: the more of them, the easier the voice is to copy.
import { plaque, passCards } from './set.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const B1 = s0('c2s1') - 0.35;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const END = ch.end + 0.5;
  const t310 = wt('c2s1', '3–10');
  const tDetik = wt('c2s1', 'detik');
  const tSuara = wt('c2s1', 'suara');
  const tVideo = wt('c2s1', 'video');
  const tAlgoritma = wt('c2s2', 'Algoritma');
  const tMembuat = wt('c2s2', 'membuat');
  const tTiruan = wt('c2s2', 'tiruan');
  const tLengkap = wt('c2s2', 'lengkap');
  const tIntonasi = wt('c2s2', 'intonasi');
  const tGaya = wt('c2s2', 'gaya');
  const tAkses = wt('c2s3', 'akses');
  const tTidak = wt('c2s3', 'tidak', 1);
  const tKata = wt('c2s3', 'kata');
  const tCukup = wt('c2s3', 'Cukup');
  const tSemakin = wt('c2s4', 'semakin');
  const tSemakin2 = wt('c2s4', 'semakin', 1);
  const tMudah = wt('c2s4', 'mudah');
  const RED = '#ff6b5e';
  const BLUE = '#8fd0ff';
  const LAP = [3.6, 0, 1.0];
  const yawOf = (x) => -(x - LAP[0]) * 0.1;
  // the recordings: three rows of five small tiles in front of the speaker, the middle ones first
  const REC = { cols: 5, rows: 3, pitch: 0.3, size: 0.68, x: 0.725, z: 0.62, first: 5 };
  const recKey = (n) => Math.abs((n % REC.cols) - (REC.cols - 1) / 2) + Math.floor(n / REC.cols) * 1.1;
  const REC_RANK = [];
  [...Array(REC.cols * REC.rows).keys()]
    .sort((a, b) => recKey(a) - recKey(b) || a - b)
    .forEach((n, r) => (REC_RANK[n] = r));

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('click', t310 - 0.1, { gain: 0.5 });
  K.ev('pop', t310 - 0.1, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('pop', tTiruan - 0.1, { gain: 0.4 });
  K.ev('pop', tIntonasi - 0.1, { gain: 0.4 });
  K.ev('pop', tGaya - 0.1, { gain: 0.4 });
  K.ev('chime', tGaya + 0.4, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tAkses - 0.1, { gain: 0.4 });
  K.ev('pop', tTidak - 0.1, { gain: 0.4 });
  for (let i = 0; i < 3; i++) K.ev('whoosh', tKata + i * 0.08, { gain: 0.3 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 12; i++) K.ev('tick', tSemakin - 0.2 + i * 0.12, { gain: 0.25 });
  K.ev('error', tMudah - 0.05, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [3.6, 1.05, -0.1], yaw: 6, pitch: 15, dist: 12.2, fov: 30, blur: 0.5, focus: [3.6, 1.2, -2.1] }],
    [B1 + 1.6, { look: [3.6, 1.05, -0.1], yaw: 5, pitch: 15, dist: 11.9, fov: 30, blur: 0.5, focus: [3.6, 1.2, -2.1], ease: MOVE.drift }],
    [B2, { look: [3.6, 1.05, -0.1], yaw: 1, pitch: 15, dist: 11.7, fov: 30, blur: 0.5, focus: [3.6, 1.2, -2.1], ease: MOVE.drift }],
    // the clone: the plaques in front of the laptop
    [tLengkap + 0.3, { look: [3.7, 1.0, -0.1], yaw: -3, pitch: 15, dist: 12.2, fov: 30, blur: 0.4, focus: [3.7, 0.5, 1.5], ease: MOVE.glide }],
    [B3, { look: [3.7, 1.0, -0.1], yaw: -6, pitch: 15, dist: 11.9, fov: 30, blur: 0.4, focus: [3.7, 0.5, 1.5], ease: MOVE.drift }],
    // the phone: locked, and no password
    [tAkses + 0.2, { look: [-0.1, 1.3, 0.3], yaw: 2, pitch: 12, dist: 13.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [-0.1, 1.3, 0.3], yaw: 5, pitch: 12, dist: 12.9, fov: 30, blur: 0, ease: MOVE.drift }],
    // the recordings spread over the desk
    [tSemakin + 0.5, { look: [-0.3, 1.45, 0.9], yaw: 0, pitch: 24, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [-0.3, 1.45, 0.9], yaw: 3, pitch: 24, dist: 13.7, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('cause');
    const p = ST.props();
    const ph = p.phone;
    // the laptop leaves the picture together with the camera and stays away for the last two shots,
    // so that no edge of its lid shows at the right border
    const lk = prog(t, B3, tAkses + 0.2);
    p.laptop.position.x += 1.3 * lk * lk * (3 - 2 * lk);
    // ---- the voice: a sample from the feed, the clone, then the copies
    const samp = E.outCubic(prog(t, t310, t310 + 0.3)) * (1 - E.inCubic(prog(t, B2, B2 + 0.4)));
    const clone = E.outCubic(prog(t, tTiruan - 0.2, tTiruan + 0.3)) * (1 - E.inCubic(prog(t, B3, B3 + 0.4)));
    const spread = E.outCubic(prog(t, tMudah - 0.3, tMudah + 0.3));
    const vk = Math.max(samp, clone, spread);
    const vhex = spread > 0.02 ? RED : clone > 0.02 ? acc : BLUE;
    p.speaker.userData.ring(vk, vhex);
    // the speaker stands outside the picture while the camera is on the laptop: its rings only start
    // when it comes into the picture with the phone
    p.speaker.userData.ripple(t, vk * E.outCubic(prog(t, tAkses - 0.5, tAkses + 0.1)), vhex);
    // ---- what the clone has: three plaques in front of the laptop, then two in front of the phone
    const out = B3 + 0.05;
    plaque(K, p.plaques[18], t, t310 - 0.1, out, { pos: [2.65, 0, 1.5], yaw: yawOf(2.65), hex: acc, scale: 0.8 });
    plaque(K, p.plaques[19], t, tTiruan - 0.1, out + 0.04, { pos: [3.35, 0, 1.55], yaw: yawOf(3.35), hex: acc, scale: 0.8 });
    plaque(K, p.plaques[20], t, tIntonasi - 0.1, out + 0.08, { pos: [4.05, 0, 1.6], yaw: yawOf(4.05), hex: acc, scale: 0.8 });
    plaque(K, p.plaques[21], t, tGaya - 0.1, out + 0.12, { pos: [4.75, 0, 1.65], yaw: yawOf(4.75), hex: acc, scale: 0.8 });
    plaque(K, p.plaques[16], t, tAkses - 0.1, END, { pos: [-1.45, 0, 1.25], hex: acc });
    plaque(K, p.plaques[17], t, tTidak - 0.1, END, { pos: [-0.75, 0, 1.3], hex: acc });
    // ---- the password cards: not needed
    passCards(K, p, t, B3 + 0.2, B4 + 0.05, {
      out: tKata,
      pos: [
        [0.05, 0.012, 1.45],
        [0.67, 0.012, 1.57],
        [1.29, 0.012, 1.45],
      ],
    });
    // ---- the recordings: a few in front of the speaker, then more and more
    p.tiles.visible = true;
    p.tiles.position.set(REC.x, 0, REC.z);
    p.tiles.userData.tiles.forEach((tl, n) => {
      if (n >= REC.cols * REC.rows) {
        tl.mesh.visible = false;
        return;
      }
      const i = n % REC.cols;
      const j = (n - i) / REC.cols;
      const r = REC_RANK[n];
      const a = r < REC.first ? tCukup + r * 0.07 : tSemakin - 0.2 + (r - REC.first) * 0.04;
      const e = E.outCubic(prog(t, a, a + 0.3));
      if (e <= 0) {
        tl.mesh.visible = false;
        return;
      }
      tl.mesh.visible = true;
      tl.mesh.position.set((i - (REC.cols - 1) / 2) * REC.pitch, 0.03 + (1 - e) * 0.22, j * REC.pitch);
      tl.mesh.rotation.y = ((n * 37) % 7 - 3) * 0.03;
      tl.mesh.scale.setScalar(REC.size * (0.5 + 0.5 * e));
    });
    // ---- the screens
    ST.screens(ph, ST.drawPhone, t, [[B3 + 0.25, { mode: 'lock' }]], { mode: 'off' }, 0.3);
    ST.screens(
      p.laptop,
      ST.drawLaptop,
      t,
      [
        [t310 - 0.2, { mode: 'video', sel: E.outCubic(prog(t, t310 - 0.1, tDetik + 0.4)) }],
        [tAlgoritma - 0.1, { mode: 'clone', p: E.inOutCubic(prog(t, tMembuat - 0.2, tLengkap + 0.2)), k1: prog(t, tIntonasi, tIntonasi + 0.3), k2: prog(t, tGaya, tGaya + 0.3), t }],
        [tCukup - 0.2, { mode: 'video', sel: 1 }],
        [tSemakin - 0.2, { mode: 'clone', p: 1, k1: 1, k2: 1, t }],
      ],
      { mode: 'video', sel: 0 },
      0.4,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    // the raw material
    P('CUMA 3–10 DETIK SUARA', B1 + 0.3, tSuara - 0.2, { icon: 'clock' });
    P('DARI VIDEO ATAU PESAN SUARA', tVideo - 0.1, B2 + 0.1, { size: 40, icon: 'video' });
    // the clone
    P('ALGORITMA AI MEMBUAT TIRUAN', B2 + 0.3, tLengkap - 0.2, { size: 40, icon: 'mask' });
    P('INTONASI & GAYA BICARA IKUT', tLengkap - 0.1, B3 + 0.1, { size: 40, icon: 'mic' });
    // nothing is needed but the recordings
    P('TANPA AKSES KE PONSELMU', B3 + 0.3, tTidak - 0.2, { size: 40, icon: 'lock' });
    P('TANPA KATA SANDI', tTidak - 0.1, tCukup - 0.2, { icon: 'key' });
    P('CUKUP REKAMAN DI INTERNET', tCukup - 0.1, B4 + 0.1, { size: 40, icon: 'wifi' });
    // the more, the easier
    P('MAKIN BANYAK REKAMAN', B4 + 0.3, tSemakin2 - 0.2, { icon: 'mic' });
    P('MAKIN MUDAH DITIRU', tSemakin2 - 0.1, END, { fill: C.red, icon: 'bang' });
  }

  return { draw, over };
}
