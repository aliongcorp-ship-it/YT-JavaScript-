// Chapter 6 — the summary. The checklist on its stand is ticked off in the spoken order, a seller who
// refuses a check loses the sale, and the phone comes back as a safe choice; then the closing.
import { DIM } from './models.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, draw3d, plate, seven, ok, ban, badge, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const tUrutan = wt('c6s1', 'urutannya');
  const ITEMS = ['layar', 'baterai', 'port', 'suara', 'kamera', 'IMEI', 'reset'].map((w) => wt('c6s1', w));
  const B2 = s0('c6s2') - 0.35;
  const tTolak = wt('c6s2', 'menolak');
  const tCari = wt('c6s2', 'cari');
  const B3 = s0('c6s3') - 0.45;
  const tSendiri = wt('c6s3', 'sendiri');
  const tJangan = wt('c6s3', 'jangan');
  const tAman = wt('c6s3', 'aman');
  const B4 = s0('c6s4') - 0.35;
  const tBerburu = wt('c6s4', 'berburu');
  const tJumpa = wt('c6s4', 'jumpa');
  const END = ch.end + 0.5;
  const step01 = (t, t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  for (const x of ITEMS) K.ev('pop', x - 0.05, { gain: 0.5 });
  K.ev('error', tTolak - 0.05, { gain: 0.45 });
  K.ev('whoosh', tCari - 0.1, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tSendiri - 0.05, { gain: 0.5 });
  K.ev('pop', tJangan - 0.05, { gain: 0.5 });
  K.ev('chime', tAman - 1.3, { gain: 0.5 });
  K.ev('pop', tBerburu - 0.05, { gain: 0.5 });
  K.ev('chime', tJumpa - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [-0.83, 2.05, 0.1], yaw: -6, pitch: 8, dist: 14.8, fov: 30, blur: 0 }],
    [B2, { look: [-0.83, 2.05, 0.1], yaw: 2, pitch: 8, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B3, { look: [-0.83, 2.05, 0.1], yaw: 5, pitch: 8, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4, { look: [-0.83, 2.05, 0.1], yaw: -2, pitch: 8, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [-0.83, 2.05, 0.1], yaw: 0, pitch: 7, dist: 15.2, fov: 30, blur: 0, ease: MOVE.glide }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('sum');
    const p = ST.props();
    const ph = p.phone;
    p.clip.visible = true;
    // the seller refuses one check: the phone leaves, another unit comes back
    const away = E.inOutCubic(prog(t, tCari - 0.15, tCari + 0.85)) * (1 - E.outCubic(prog(t, B3 + 0.05, B3 + 0.95)));
    const dx = 4.4 * away;
    p.riser.position.x = dx;
    ST.pose(ph, 0);
    ph.position.x += dx;
    const refused = t >= tTolak - 0.1 && t < B3 + 0.3;
    p.clip.userData.set(t < B3 + 0.3 ? ITEMS.filter((x) => t >= x - 0.05).length : 7, refused ? 3 : -1);

    // ---- screen
    if (t < tTolak - 0.2) ST.ui(ph, { mode: 'home' });
    else if (t < tTolak + 0.2) ST.ui(ph, { mode: 'lock', x: step01(t, tTolak - 0.2, 0.4) }, { mode: 'home' });
    else if (t < B3 + 0.2) ST.ui(ph, { mode: 'lock' });
    else if (t < B3 + 0.7) ST.ui(ph, { mode: 'ready', x: step01(t, B3 + 0.2, 0.5) }, { mode: 'lock' });
    else if (t < tJumpa - 0.45) ST.ui(ph, { mode: 'ready' });
    else if (t < tJumpa) ST.ui(ph, { mode: 'bye', x: step01(t, tJumpa - 0.45, 0.45) }, { mode: 'ready' });
    else ST.ui(ph, { mode: 'bye' });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    // the order
    plate('URUTAN PENGECEKAN', W / 2, 392, rise(t, tUrutan - 0.3) * span(t, tUrutan - 0.3, B2 + 0.1), { align: 'center', size: 44, fill: acc });
    seven(t, ITEMS, { k: span(t, ITEMS[0] - 0.3, B2 + 0.1) });

    // the seller refuses
    const o2 = span(t, tTolak - 0.3, tCari - 0.25);
    plate('PENJUAL MENOLAK?', W / 2, 392, rise(t, tTolak - 0.3) * o2, { align: 'center', size: 44, fill: C.red });
    ban(W / 2, 500, 40, rise(t, tTolak - 0.2, 0.45) * o2);
    plate('CARI UNIT LAIN', W / 2, 392, rise(t, tCari - 0.15) * span(t, tCari - 0.15, B3 + 0.15), { align: 'center', size: 44, fill: acc });

    // the promise
    plate('CEK SENDIRI', W / 2, 392, rise(t, tSendiri - 0.2) * span(t, tSendiri - 0.2, tJangan - 0.2), { align: 'center', size: 44, fill: acc });
    plate('JANGAN TERBURU-BURU', W / 2, 392, rise(t, tJangan - 0.1) * span(t, tJangan - 0.1, tAman - 1.45), { align: 'center', size: 42, fill: acc });
    const o6 = span(t, tAman - 1.35, B4 + 0.1);
    plate('PILIHAN YANG AMAN', W / 2, 392, rise(t, tAman - 1.35) * o6, { align: 'center', size: 44, fill: C.green });
    ok(W / 2, 500, 38, rise(t, tAman - 1.25, 0.45) * o6);

    // closing
    plate('SELAMAT BERBURU HP BEKAS', W / 2, 392, rise(t, tBerburu - 0.3) * span(t, tBerburu - 0.3, tJumpa - 0.3), { align: 'center', size: 40, fill: acc });
    const o8 = span(t, tJumpa - 0.2, END);
    plate('SAMPAI JUMPA', W / 2, 392, rise(t, tJumpa - 0.2) * o8, { align: 'center', size: 44, fill: acc });
    badge('comment', W / 2, 500, 44, rise(t, tJumpa - 0.1, 0.45) * o8, acc);
  }

  return { draw, over };
}
