// Chapter 5 — the last steps. The animation scale goes down and the background apps are limited,
// the phone feels lighter. The board on the right keeps the score. If nothing helped, the factory
// reset waits on the screen; first the important photos are backed up to the laptop and the cloud,
// then the data is wiped and the phone says hello again. If it is still slow, the hardware is to
// blame and the toolbox comes out.
import { POS } from './set.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, draw3d, plate, kicker, badge, ok, MOVE } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const B4 = s0('c5s4') - 0.35;
  const END = ch.end + 0.5;
  const tKurangi = wt('c5s1', 'kurangi');
  const tAnimasi = wt('c5s1', 'animasi');
  const tLayar = wt('c5s1', 'layar');
  const tBatasi = wt('c5s1', 'batasi');
  const tAplikasi = wt('c5s1', 'aplikasi');
  const tLatar = wt('c5s1', 'latar');
  const tRingan = wt('c5s1', 'ringan');
  const tSemua = wt('c5s2', 'semua');
  const tReset = wt('c5s2', 'reset');
  const tPabrik = wt('c5s2', 'pabrik');
  const tCadangkan = wt('c5s3', 'Cadangkan');
  const tData = wt('c5s3', 'data');
  const tPenting = wt('c5s3', 'penting');
  const tSemuaData = wt('c5s3', 'semua');
  const tTerhapus = wt('c5s3', 'terhapus');
  const tSetelah = wt('c5s4', 'Setelah');
  const tKembali = wt('c5s4', 'kembali');
  const tBaru = wt('c5s4', 'baru');
  const tKalau = wt('c5s4', 'Kalau');
  const tMasih = wt('c5s4', 'masih');
  const tLemot = wt('c5s4', 'lemot');
  const tKemungkinan = wt('c5s4', 'kemungkinan');
  const tPerangkat = wt('c5s4', 'perangkat');
  const tKerasnya = wt('c5s4', 'kerasnya');
  const FLY = [
    [0, tData - 0.2, 'laptop'],
    [1, tPenting - 0.2, 'cloud'],
    [2, tPenting + 0.25, 'laptop'],
    [3, tPenting + 0.7, 'cloud'],
  ];
  const FROM = [0, 1.95, 0.55];
  const TO = { laptop: [POS.laptop[0], 1.05, POS.laptop[2] + 0.1], cloud: [POS.cloud[0], POS.cloud[1], POS.cloud[2] + 0.3] };
  const WIPE0 = tSemuaData - 0.1;
  const WIPE1 = tTerhapus + 0.55;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tKurangi - 0.2, { gain: 0.5 });
  K.ev('click', tAnimasi + 0.2, { gain: 0.5 });
  K.ev('click', tBatasi + 0.25, { gain: 0.5 });
  K.ev('chime', tRingan - 0.05, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tSemua - 0.1, { gain: 0.5 });
  K.ev('error', tReset - 0.15, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tCadangkan - 0.1, { gain: 0.5 });
  for (const [, x] of FLY) K.ev('whoosh', x, { gain: 0.4 });
  K.ev('ding', FLY[3][1] + 0.8, { gain: 0.5 });
  K.ev('click', WIPE0, { gain: 0.55 });
  K.ev('whoosh', WIPE0 + 0.1, { gain: 0.4 });
  K.ev('chime', WIPE1 + 0.1, { gain: 0.55 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tBaru - 0.1, { gain: 0.5 });
  K.ev('error', tLemot - 0.05, { gain: 0.45 });
  K.ev('whoosh', tKemungkinan - 0.1, { gain: 0.5 });
  K.ev('thud', tPerangkat + 0.1, { gain: 0.45 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.1, 1.85, 0.2], yaw: -4, pitch: 8, dist: 13.6, fov: 30, blur: 0 }],
    [B2, { look: [0.1, 1.85, 0.2], yaw: 0, pitch: 8, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B2 + 1.4, { look: [0.3, 1.8, 0.3], yaw: 4, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.3, 1.8, 0.3], yaw: 7, pitch: 9, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B3 + 1.4, { look: [-0.1, 1.9, 0.2], yaw: -5, pitch: 9, dist: 14.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [-0.1, 1.9, 0.2], yaw: -8, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4 + 1.4, { look: [0.1, 1.8, 0.3], yaw: 0, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.1, 1.8, 0.3], yaw: 4, pitch: 9, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('final');
    const p = ST.props();
    const ph = p.phone;
    // ---- the board keeps the score
    p.board.visible = true;
    const bad = t >= tLemot + 0.1 ? 6 : -1;
    p.board.userData.set(t >= WIPE1 ? 7 : t >= tAnimasi + 0.7 ? 6 : 5, bad);
    // ---- the laptop and the cloud take the backup
    const lk = 1 - E.inCubic(prog(t, tKalau - 0.4, tKalau + 0.3));
    if (lk > 0.001) {
      p.laptop.visible = true;
      p.cloud.visible = true;
      p.laptop.position.x = POS.laptop[0] - (1 - lk) * 3.6;
      p.cloud.position.x = POS.cloud[0] - (1 - lk) * 3.6;
      p.cloud.position.y = POS.cloud[1] + 0.06 * Math.sin(t * 1.3);
      for (const [i, t0, to] of FLY) ST.fly(p.cards[i], t, t0, FROM, TO[to]);
    }
    // ---- the toolbox: hardware
    const tk = E.outCubic(prog(t, tKemungkinan - 0.1, tKemungkinan + 0.5));
    if (tk > 0.001) {
      p.toolbox.visible = true;
      p.toolbox.position.x = POS.toolbox[0] - (1 - tk) * 3.4;
    }
    // ---- screen
    const step01 = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const HOME = { mode: 'home' };
    const ANIM = { mode: 'anim', v: t >= tAnimasi + 0.2 ? 0.5 : 1, bg: t >= tBatasi + 0.25 ? 1 : 0, ph: t };
    const RESET = { mode: 'reset', p: 100 * E.inOutCubic(prog(t, WIPE0, WIPE1)) };
    const HELLO = { mode: 'hello' };
    if (t < ch.start + 0.9) ST.ui(ph, { ...ANIM, x: step01(ch.start + 0.4, 0.5) }, HOME);
    else if (t < B2) ST.ui(ph, ANIM);
    else if (t < B2 + 0.5) ST.ui(ph, { ...RESET, x: step01(B2, 0.5) }, ANIM);
    else if (t < B4 + 0.2) ST.ui(ph, RESET);
    else if (t < B4 + 0.7) ST.ui(ph, { ...HELLO, x: step01(B4 + 0.2, 0.5) }, RESET);
    else ST.ui(ph, HELLO);
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const oK = 1 - prog(t, ch.end - 0.3, ch.end);
    if (t < B2) kicker(6, rise(t, ch.start + 0.2) * oK);
    else kicker(7, rise(t, B2 + 0.1) * oK);
    // animations
    plate('KURANGI ANIMASI LAYAR', W / 2, 392, rise(t, tKurangi - 0.25) * span(t, tKurangi - 0.25, tBatasi - 0.15), { align: 'center', size: 42, fill: acc });
    plate('BATASI APLIKASI LATAR', W / 2, 392, rise(t, tBatasi - 0.1) * span(t, tBatasi - 0.1, tLatar - 0.15), { align: 'center', size: 42, fill: acc });
    const o1 = span(t, tLatar, B2 + 0.1);
    plate('HP TERASA LEBIH RINGAN', W / 2, 392, rise(t, tLatar) * o1, { align: 'center', size: 40, fill: C.green });
    ok(W / 2, 486, 38, rise(t, tRingan - 0.1, 0.45) * o1);
    // reset
    plate('SEMUA CARA BELUM BERHASIL', W / 2, 392, rise(t, tSemua - 0.15) * span(t, tSemua - 0.15, tReset - 0.2), { align: 'center', size: 38, fill: acc });
    const o2 = span(t, tReset - 0.15, B3 + 0.1);
    plate('RESET KE SETELAN PABRIK', W / 2, 392, rise(t, tReset - 0.15) * o2, { align: 'center', size: 38, fill: C.red });
    badge('wrench', W / 2, 486, 38, rise(t, tPabrik - 0.1, 0.45) * o2, C.red);
    // backup
    const o3 = span(t, tCadangkan - 0.1, tSemuaData - 0.2);
    plate('CADANGKAN DATA PENTING', W / 2, 392, rise(t, tCadangkan - 0.1) * o3, { align: 'center', size: 38, fill: acc });
    badge('laptop', W / 2 - 64, 486, 38, rise(t, tData, 0.45) * o3, acc);
    badge('cloud', W / 2 + 64, 486, 38, rise(t, tPenting, 0.45) * o3, acc);
    const o4 = span(t, tSemuaData - 0.1, B4 + 0.1);
    plate('SEMUA DATA TERHAPUS', W / 2, 392, rise(t, tSemuaData - 0.1) * o4, { align: 'center', size: 42, fill: C.red });
    badge('trash', W / 2, 486, 38, rise(t, tTerhapus - 0.1, 0.45) * o4, C.red);
    // like new
    const o5 = span(t, tSetelah - 0.1, tKalau - 0.15);
    plate('HP KEMBALI SEPERTI BARU', W / 2, 392, rise(t, tSetelah - 0.1) * o5, { align: 'center', size: 40, fill: C.green });
    ok(W / 2, 486, 38, rise(t, tBaru - 0.1, 0.45) * o5);
    // still slow
    plate('MASIH LEMOT?', W / 2, 392, rise(t, tMasih - 0.15) * span(t, tMasih - 0.15, tKemungkinan - 0.15), { align: 'center', size: 46, fill: C.red });
    const o6 = span(t, tKemungkinan - 0.1, END);
    plate('MASALAH PERANGKAT KERAS', W / 2, 392, rise(t, tKemungkinan - 0.1) * o6, { align: 'center', size: 38, fill: C.red });
    badge('wrench', W / 2 - 64, 486, 38, rise(t, tPerangkat - 0.1, 0.45) * o6, C.red);
    badge('chip', W / 2 + 64, 486, 38, rise(t, tKerasnya - 0.1, 0.45) * o6, C.red);
  }

  return { draw, over };
}
