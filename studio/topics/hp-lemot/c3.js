// Chapter 3 — the easy steps. Restart: the phone powers off and boots again, the RAM gauge empties.
// Update: the system update runs and the bug is fixed. Clear the cache: the pile on the desk is taken
// away block by block and the storage drops.
import { POS } from './set.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, draw3d, plate, kicker, badge, ok, MOVE } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const B4 = s0('c3s4') - 0.35;
  const B5 = s0('c3s5') - 0.35;
  const END = ch.end + 0.5;
  const tMatikan = wt('c3s1', 'matikan');
  const tTunggu = wt('c3s1', 'tunggu');
  const tNyalakan = wt('c3s1', 'nyalakan');
  const tMenutup = wt('c3s2', 'menutup');
  const tMengosongkan = wt('c3s2', 'mengosongkan');
  const tRAM = wt('c3s2', 'RAM');
  const tLakukan = wt('c3s2', 'Lakukan');
  const tPerbarui = wt('c3s3', 'perbarui');
  const tSemua = wt('c3s3', 'semua');
  const tPembaruan = wt('c3s3', 'Pembaruan');
  const tPerbaikan = wt('c3s3', 'perbaikan');
  const tKeamanan = wt('c3s3', 'keamanan');
  const tHapus = wt('c3s4', 'hapus');
  const tBesar = wt('c3s4', 'besar');
  const tMedia = wt('c3s4', 'media');
  const tMempercepat = wt('c3s5', 'mempercepat');
  const tTapi = wt('c3s5', 'tapi');
  const tMemenuhi = wt('c3s5', 'memenuhi');
  const GONE = Array.from({ length: 10 }, (_, i) => tHapus - 0.1 + (9 - i) * 0.27);

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('click', tMatikan - 0.1, { gain: 0.55 });
  K.ev('thud', tMatikan + 0.3, { gain: 0.35 });
  K.ev('chime', tNyalakan + 0.1, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', tMenutup - 0.1, { gain: 0.5 });
  K.ev('ding', tMengosongkan + 0.3, { gain: 0.5 });
  K.ev('pop', tLakukan, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tPerbarui - 0.25, { gain: 0.5 });
  K.ev('pop', tSemua - 0.1, { gain: 0.5 });
  K.ev('ding', tPerbaikan, { gain: 0.55 });
  K.ev('chime', tKeamanan - 0.05, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tHapus - 0.2, { gain: 0.5 });
  for (const x of GONE) K.ev('tick', x, { gain: 0.35 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('pop', tMempercepat - 0.25, { gain: 0.5 });
  K.ev('error', tTapi + 0.3, { gain: 0.4 });
  K.ev('error', tMemenuhi - 0.05, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.0, 1.85, 0.2], yaw: -6, pitch: 8, dist: 12.6, fov: 30, blur: 0 }],
    [B2, { look: [0.0, 1.85, 0.2], yaw: -2, pitch: 8, dist: 12.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B2 + 1.4, { look: [0.35, 1.8, 0.3], yaw: 4, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.35, 1.8, 0.3], yaw: 7, pitch: 9, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B3 + 1.4, { look: [0.0, 1.85, 0.2], yaw: 0, pitch: 8, dist: 12.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.0, 1.85, 0.2], yaw: -3, pitch: 8, dist: 12.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4 + 1.4, { look: [-0.1, 1.6, 0.4], yaw: -9, pitch: 11, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [-0.1, 1.6, 0.4], yaw: -5, pitch: 11, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B5 + 1.4, { look: [0.35, 1.8, 0.3], yaw: 3, pitch: 9, dist: 14.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.35, 1.8, 0.3], yaw: 0, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('easy');
    const p = ST.props();
    const ph = p.phone;
    const ck = E.inOutCubic(prog(t, tHapus - 0.1, tBesar + 0.4));
    // ---- the gauge: RAM falls after the restart, the storage falls after the cache is cleared
    const g1 = E.outCubic(prog(t, B2 + 0.2, B2 + 0.8)) * (1 - E.inCubic(prog(t, B3, B3 + 0.6)));
    const g2 = E.outCubic(prog(t, B4 + 0.2, B4 + 0.8));
    const gv = g1 + g2;
    if (gv > 0.001) {
      p.gauge.visible = true;
      p.gauge.position.x = POS.gauge[0] + (1 - gv) * 3.4;
      if (t < B3 + 0.6) {
        const f = lerp(0.92, 0.38, E.inOutCubic(prog(t, tMengosongkan - 0.1, tRAM + 0.6)));
        p.gauge.userData.set(f, f < 0.55 ? '#2a9d5c' : '#c98a2b', 'RAM');
      } else {
        const f = lerp(0.96, 0.92, ck);
        p.gauge.userData.set(f, '#d8432f', 'MEMORI');
      }
    }
    // ---- the cache pile: there from the start, taken away block by block from the top
    p.cache.visible = true;
    p.cache.userData.cubes.forEach((c, i) => {
      const k = E.inCubic(prog(t, GONE[9 - i], GONE[9 - i] + 0.4));
      c.position.y = c.userData.home.y + k * 0.5;
      c.scale.setScalar(Math.max(0.001, 1 - k));
    });
    // ---- the bug: fixed by the update
    const fix = prog(t, tPerbaikan, tPerbaikan + 0.5);
    ST.bug(t, 1 - E.inCubic(fix), fix);
    // ---- screen
    const step01 = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const POWER = { mode: 'power' };
    const OFF = { mode: 'off' };
    const BOOT = { mode: 'boot', ph: t };
    const HOME = { mode: 'home' };
    const up = 100 * E.inOutCubic(prog(t, tPerbarui - 0.1, tPerbaikan + 0.45));
    const UPD = { mode: 'update', p: Math.round(up) };
    const STORE = { mode: 'storage', used: Math.round(123 - 5 * ck), total: 128, cacheK: Math.round(ck * 20) / 20 };
    const ADS = { mode: 'ads', n: 3 };
    if (t < ch.start + 0.9) ST.ui(ph, { ...POWER, x: step01(ch.start + 0.4, 0.5) }, ADS);
    else if (t < tMatikan) ST.ui(ph, POWER);
    else if (t < tMatikan + 0.4) ST.ui(ph, { ...OFF, x: step01(tMatikan, 0.4) }, POWER);
    else if (t < tNyalakan) ST.ui(ph, OFF);
    else if (t < tNyalakan + 0.5) ST.ui(ph, { ...BOOT, x: step01(tNyalakan, 0.5) }, OFF);
    else if (t < B2 + 0.2) ST.ui(ph, BOOT);
    else if (t < B2 + 0.7) ST.ui(ph, { mode: 'home', x: step01(B2 + 0.2, 0.5) }, BOOT);
    else if (t < B3) ST.ui(ph, HOME);
    else if (t < B3 + 0.5) ST.ui(ph, { ...UPD, x: step01(B3, 0.5) }, HOME);
    else if (t < B4) ST.ui(ph, UPD);
    else if (t < B4 + 0.5) ST.ui(ph, { ...STORE, x: step01(B4, 0.5) }, UPD);
    else ST.ui(ph, STORE);
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const oK = 1 - prog(t, ch.end - 0.3, ch.end);
    if (t < B3) kicker(1, rise(t, ch.start + 0.2) * oK);
    else if (t < B4) kicker(2, rise(t, B3 + 0.1) * oK);
    else kicker(3, rise(t, B4 + 0.1) * oK);
    // restart
    plate('MATIKAN HP', W / 2, 392, rise(t, tMatikan - 0.15) * span(t, tMatikan - 0.15, tTunggu - 0.2), { align: 'center', size: 44, fill: acc });
    plate('TUNGGU SEBENTAR', W / 2, 392, rise(t, tTunggu) * span(t, tTunggu, tNyalakan - 0.25), { align: 'center', size: 44, fill: acc });
    plate('NYALAKAN LAGI', W / 2, 392, rise(t, tNyalakan - 0.15) * span(t, tNyalakan - 0.15, B2 + 0.1), { align: 'center', size: 44, fill: C.green });
    // RAM
    plate('MENUTUP APLIKASI MACET', W / 2, 392, rise(t, tMenutup - 0.15) * span(t, tMenutup - 0.15, tMengosongkan - 0.2), { align: 'center', size: 40, fill: acc });
    const o2 = span(t, tMengosongkan - 0.1, tLakukan - 0.3);
    plate('RAM TERKOSONGKAN', W / 2, 392, rise(t, tMengosongkan - 0.1) * o2, { align: 'center', size: 44, fill: C.green });
    ok(W / 2, 486, 38, rise(t, tMengosongkan, 0.45) * o2);
    const o3 = span(t, tLakukan, B3 + 0.1);
    plate('SEKALI DALAM SEMINGGU', W / 2, 392, rise(t, tLakukan) * o3, { align: 'center', size: 42, fill: acc });
    badge('calendar', W / 2, 486, 38, rise(t, tLakukan + 0.1, 0.45) * o3, acc);
    // update
    plate('PERBARUI SISTEM', W / 2, 392, rise(t, tPerbarui - 0.3) * span(t, tPerbarui - 0.3, tSemua - 0.2), { align: 'center', size: 44, fill: acc });
    plate('DAN SEMUA APLIKASI', W / 2, 392, rise(t, tSemua - 0.1) * span(t, tSemua - 0.1, tPembaruan - 0.2), { align: 'center', size: 44, fill: acc });
    const o4 = span(t, tPerbaikan - 0.25, B4 + 0.1);
    plate('BUG DIPERBAIKI', W / 2, 392, rise(t, tPerbaikan - 0.25) * o4, { align: 'center', size: 44, fill: C.green });
    badge('bug', W / 2 - 64, 486, 38, rise(t, tPerbaikan - 0.1, 0.45) * o4, C.green);
    badge('shield', W / 2 + 64, 486, 38, rise(t, tKeamanan - 0.1, 0.45) * o4, C.green);
    // cache
    plate('HAPUS CACHE', W / 2, 392, rise(t, tHapus - 0.25) * span(t, tHapus - 0.25, tBesar - 0.2), { align: 'center', size: 44, fill: acc });
    plate('APLIKASI UKURAN BESAR', W / 2, 392, rise(t, tBesar - 0.1) * span(t, tBesar - 0.1, tMedia - 0.3), { align: 'center', size: 40, fill: acc });
    plate('MEDSOS & BROWSER', W / 2, 392, rise(t, tMedia - 0.2) * span(t, tMedia - 0.2, B5 + 0.1), { align: 'center', size: 44, fill: acc });
    // what cache is for
    plate('CACHE MEMPERCEPAT', W / 2, 392, rise(t, tMempercepat - 0.3) * span(t, tMempercepat - 0.3, tTapi - 0.1), { align: 'center', size: 44, fill: C.green });
    plate('TAPI JANGAN MENUMPUK', W / 2, 392, rise(t, tTapi) * span(t, tTapi, tMemenuhi - 0.2), { align: 'center', size: 40, fill: acc });
    plate('MEMENUHI MEMORI', W / 2, 392, rise(t, tMemenuhi - 0.1) * span(t, tMemenuhi - 0.1, END), { align: 'center', size: 44, fill: C.red });
  }

  return { draw, over };
}
