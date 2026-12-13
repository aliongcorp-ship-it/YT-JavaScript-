// Chapter 4 — the load. Apps that are rarely used leave the rack beside the phone, and the ones that
// stay show that they keep running in the background. Then photos and videos fly to the laptop and
// to the cloud, the gauge shows the free space that must be left, and downloads and watched videos
// go too.
import { POS } from './set.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, draw3d, plate, kicker, badge, ok, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const B4 = s0('c4s4') - 0.35;
  const END = ch.end + 0.5;
  const tHapus = wt('c4s1', 'hapus');
  const tAplikasi = wt('c4s1', 'aplikasi');
  const tJarang = wt('c4s1', 'jarang');
  const tDipakai = wt('c4s1', 'dipakai');
  const tSetiap = wt('c4s1', 'Setiap');
  const tAplikasi2 = wt('c4s1', 'aplikasi', 1);
  const tLatar = wt('c4s1', 'latar');
  const tKosongkan = wt('c4s2', 'kosongkan');
  const tPindahkan = wt('c4s2', 'Pindahkan');
  const tFoto = wt('c4s2', 'foto');
  const tVideo = wt('c4s2', 'video');
  const tKomputer = wt('c4s2', 'komputer');
  const tAwan = wt('c4s2', 'awan');
  const tSisakan = wt('c4s3', 'Sisakan');
  const tRuang = wt('c4s3', 'ruang');
  const tMinimal = wt('c4s3', 'minimal');
  const tSepuluh = wt('c4s3', '10 %');
  const tMenulis = wt('c4s3', 'menulis');
  const tCepat = wt('c4s3', 'cepat');
  const tHapus4 = wt('c4s4', 'Hapus');
  const tFile = wt('c4s4', 'file');
  const tUnduhan = wt('c4s4', 'unduhan');
  const tVideo4 = wt('c4s4', 'video');
  const tDitonton = wt('c4s4', 'ditonton');
  const tBiasanya = wt('c4s4', 'Biasanya');
  const tBanyak = wt('c4s4', 'banyak');
  const tTempat = wt('c4s4', 'tempat');
  // tiles 5, 4 (front row) and 1 (back row) are the ones that go
  const GONE = [
    [5, tJarang - 0.1],
    [4, tJarang + 0.12],
    [1, tDipakai - 0.1],
  ];
  const FLY = [
    [0, tFoto - 0.15, 'laptop'],
    [1, tVideo - 0.15, 'laptop'],
    [2, tKomputer + 0.1, 'cloud'],
    [3, tAwan - 0.35, 'cloud'],
  ];
  const FROM = [0, 1.95, 0.55];
  const TO = { laptop: [POS.laptop[0], 1.05, POS.laptop[2] + 0.1], cloud: [POS.cloud[0], POS.cloud[1], POS.cloud[2] + 0.3] };

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tHapus - 0.2, { gain: 0.5 });
  for (const [, x] of GONE) K.ev('tick', x, { gain: 0.45 });
  K.ev('error', tSetiap + 0.2, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tKosongkan - 0.2, { gain: 0.5 });
  for (const [, x] of FLY) K.ev('whoosh', x, { gain: 0.4 });
  K.ev('ding', tAwan + 0.55, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tSepuluh - 0.1, { gain: 0.55 });
  K.ev('chime', tCepat - 0.05, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tFile - 0.15, { gain: 0.5 });
  K.ev('tick', tUnduhan + 0.25, { gain: 0.45 });
  K.ev('tick', tVideo4 + 0.45, { gain: 0.45 });
  K.ev('ding', tTempat, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [-0.3, 1.75, 0.3], yaw: 7, pitch: 10, dist: 14.6, fov: 30, blur: 0 }],
    [B2, { look: [-0.3, 1.75, 0.3], yaw: 3, pitch: 10, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B2 + 1.4, { look: [0.0, 1.9, 0.2], yaw: -3, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.0, 1.9, 0.2], yaw: -6, pitch: 9, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B3 + 1.4, { look: [0.4, 1.8, 0.3], yaw: 2, pitch: 9, dist: 13.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.4, 1.8, 0.3], yaw: 5, pitch: 9, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4 + 1.4, { look: [0.2, 1.8, 0.3], yaw: 0, pitch: 9, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.2, 1.8, 0.3], yaw: -4, pitch: 9, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('load');
    const p = ST.props();
    const ph = p.phone;
    // ---- the rack of apps: three tiles go, the others show that they keep running
    const rk = E.outCubic(prog(t, ch.start + 0.3, ch.start + 1.0)) * (1 - E.inCubic(prog(t, B2 - 0.1, B2 + 0.6)));
    if (rk > 0.001) {
      p.rackB.visible = true;
      p.rackB.position.x = POS.rackB[0] - (1 - rk) * 3.4;
      const run = prog(t, tSetiap + 0.1, tSetiap + 0.6);
      p.rackB.userData.tiles.forEach((tile, i) => {
        const gone = GONE.find(([j]) => j === i);
        const k = gone ? 1 - E.inCubic(prog(t, gone[1], gone[1] + 0.35)) : 1;
        tile.scale.setScalar(Math.max(0.001, k));
        tile.visible = k > 0.001;
        tile.userData.led(run, run > 0.5 ? '#d8432f' : '#7fd1a8');
      });
    }
    // ---- photos and videos leave for the laptop and the cloud
    const lk = E.outCubic(prog(t, B2 + 0.3, B2 + 1.1)) * (1 - E.inCubic(prog(t, B4 - 0.2, B4 + 0.5)));
    if (lk > 0.001) {
      p.laptop.visible = true;
      p.cloud.visible = true;
      p.laptop.position.x = POS.laptop[0] - (1 - lk) * 3.6;
      p.cloud.position.x = POS.cloud[0] - (1 - lk) * 3.6;
      p.cloud.position.y = POS.cloud[1] + 0.06 * Math.sin(t * 1.3);
      for (const [i, t0, to] of FLY) ST.fly(p.cards[i], t, t0, FROM, TO[to]);
    }
    // ---- the gauge
    const gv = E.outCubic(prog(t, tPindahkan - 0.5, tPindahkan + 0.1));
    if (gv > 0.001) {
      p.gauge.visible = true;
      p.gauge.position.x = POS.gauge[0] + (1 - gv) * 3.4;
      const mv = E.inOutCubic(prog(t, tFoto - 0.1, tAwan + 0.7));
      const dl = E.inOutCubic(prog(t, tUnduhan + 0.1, tDitonton + 0.6));
      const f = lerp(lerp(0.92, 0.84, mv), 0.7, dl);
      const free = t >= tSepuluh - 0.15 ? 0.1 : 0;
      p.gauge.userData.set(f, f > 0.9 ? '#d8432f' : f > 0.8 ? '#c98a2b' : '#2a9d5c', 'MEMORI', free);
    }
    // ---- screen
    const step01 = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const HOME = { mode: 'home' };
    const mv = E.inOutCubic(prog(t, tFoto - 0.1, tAwan + 0.7));
    const dl = E.inOutCubic(prog(t, tUnduhan + 0.1, tDitonton + 0.6));
    const used = Math.round(lerp(lerp(118, 108, mv), 90, dl));
    const STORE = { mode: 'storage', used, total: 128, cacheK: 1, del: dl };
    if (t < B2) ST.ui(ph, HOME);
    else if (t < B2 + 0.5) ST.ui(ph, { ...STORE, x: step01(B2, 0.5) }, HOME);
    else ST.ui(ph, STORE);
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const oK = 1 - prog(t, ch.end - 0.3, ch.end);
    if (t < B2) kicker(4, rise(t, ch.start + 0.2) * oK);
    else if (t < B3) kicker(5, rise(t, B2 + 0.1) * oK);
    else kicker(5, rise(t, B3 + 0.1) * oK);
    // apps
    plate('HAPUS APLIKASI', W / 2, 392, rise(t, tHapus - 0.25) * span(t, tHapus - 0.25, tJarang - 0.15), { align: 'center', size: 44, fill: acc });
    plate('YANG JARANG DIPAKAI', W / 2, 392, rise(t, tJarang - 0.1) * span(t, tJarang - 0.1, tSetiap - 0.2), { align: 'center', size: 44, fill: acc });
    plate('TETAP BERJALAN DI LATAR', W / 2, 392, rise(t, tSetiap) * span(t, tSetiap, B2 + 0.1), { align: 'center', size: 40, fill: C.red });
    // memory
    plate('KOSONGKAN MEMORI', W / 2, 392, rise(t, tKosongkan - 0.25) * span(t, tKosongkan - 0.25, tPindahkan - 0.15), { align: 'center', size: 44, fill: acc });
    const o2 = span(t, tPindahkan, B3 + 0.1);
    plate('PINDAHKAN FOTO & VIDEO', W / 2, 392, rise(t, tPindahkan) * o2, { align: 'center', size: 38, fill: acc });
    badge('laptop', W / 2 - 64, 486, 38, rise(t, tKomputer - 0.1, 0.45) * o2, acc);
    badge('cloud', W / 2 + 64, 486, 38, rise(t, tAwan - 0.1, 0.45) * o2, acc);
    // keep 10 % free
    plate('SISAKAN RUANG KOSONG', W / 2, 392, rise(t, tSisakan - 0.2) * span(t, tSisakan - 0.2, tSepuluh - 0.2), { align: 'center', size: 40, fill: acc });
    const o3 = span(t, tSepuluh - 0.1, tMenulis - 0.15);
    plate('MINIMAL 10 %', W / 2, 392, rise(t, tSepuluh - 0.1) * o3, { align: 'center', size: 46, fill: C.green });
    badge('disk', W / 2, 486, 38, rise(t, tSepuluh, 0.45) * o3, C.green);
    const o4 = span(t, tMenulis - 0.05, B4 + 0.1);
    plate('MENULIS DATA LEBIH CEPAT', W / 2, 392, rise(t, tMenulis - 0.05) * o4, { align: 'center', size: 38, fill: C.green });
    ok(W / 2, 486, 38, rise(t, tCepat - 0.1, 0.45) * o4);
    // big files
    plate('HAPUS FILE UNDUHAN', W / 2, 392, rise(t, tHapus4 - 0.15) * span(t, tHapus4 - 0.15, tVideo4 - 0.15), { align: 'center', size: 42, fill: acc });
    plate('DAN VIDEO LAMA', W / 2, 392, rise(t, tVideo4 - 0.1) * span(t, tVideo4 - 0.1, tBiasanya - 0.2), { align: 'center', size: 44, fill: acc });
    const o5 = span(t, tBiasanya - 0.1, END);
    plate('PALING BANYAK MEMAKAN TEMPAT', W / 2, 392, rise(t, tBiasanya - 0.1) * o5, { align: 'center', size: 34, fill: C.red });
    badge('trash', W / 2, 486, 38, rise(t, tBanyak - 0.1, 0.45) * o5, C.red);
  }

  return { draw, over };
}
