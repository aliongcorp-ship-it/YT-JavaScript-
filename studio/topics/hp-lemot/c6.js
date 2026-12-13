// Chapter 6 — the summary. The board on the right ticks the seven steps in the order they were
// named. If the phone is still slow after the reset, or the battery dies fast and the phone runs
// hot, the toolbox says: take it to an authorised service centre. Then the gauge: look after the
// phone regularly. The phone says goodbye.
import { POS } from './set.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, draw3d, plate, badge, ok, seven, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const B4 = s0('c6s4') - 0.35;
  const END = ch.end + 0.5;
  const tUrutan = wt('c6s1', 'urutannya');
  const T = [
    wt('c6s1', 'restart'),
    wt('c6s1', 'update'),
    wt('c6s1', 'cache'),
    wt('c6s1', 'aplikasi'),
    wt('c6s1', 'memori'),
    wt('c6s1', 'animasi'),
    wt('c6s1', 'reset'),
  ];
  const tTetap = wt('c6s2', 'tetap');
  const tLemot = wt('c6s2', 'lemot');
  const tSetelah = wt('c6s2', 'setelah');
  const tBaterai = wt('c6s2', 'baterai');
  const tHabis = wt('c6s2', 'habis');
  const tPanas = wt('c6s2', 'panas');
  const tBawa = wt('c6s2', 'bawa');
  const tServis = wt('c6s2', 'servis');
  const tResmi = wt('c6s2', 'resmi');
  const tRawat = wt('c6s3', 'Rawat');
  const tBerkala = wt('c6s3', 'berkala');
  const tPerformanya = wt('c6s3', 'performanya');
  const tTerjaga = wt('c6s3', 'terjaga');
  const tSelamat = wt('c6s4', 'Selamat');
  const tJumpa = wt('c6s4', 'jumpa');
  const tBerikutnya = wt('c6s4', 'berikutnya');

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tUrutan - 0.15, { gain: 0.5 });
  for (const x of T) K.ev('tick', x - 0.05, { gain: 0.5 });
  K.ev('chime', T[6] + 0.35, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('error', tLemot - 0.1, { gain: 0.4 });
  K.ev('error', tHabis - 0.1, { gain: 0.4 });
  K.ev('error', tPanas - 0.1, { gain: 0.4 });
  K.ev('whoosh', tBawa - 0.55, { gain: 0.5 });
  K.ev('thud', tBawa - 0.05, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tBerkala - 0.1, { gain: 0.5 });
  K.ev('ding', tTerjaga, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tSelamat - 0.1, { gain: 0.5 });
  K.ev('chime', tJumpa - 0.05, { gain: 0.55 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0.3, 1.8, 0.3], yaw: 5, pitch: 9, dist: 14.0, fov: 30, blur: 0 }],
    [B2, { look: [0.3, 1.8, 0.3], yaw: 2, pitch: 9, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [B2 + 1.4, { look: [0.0, 1.75, 0.3], yaw: -5, pitch: 10, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.0, 1.75, 0.3], yaw: -2, pitch: 10, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B3 + 1.4, { look: [0.0, 1.8, 0.3], yaw: 3, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.0, 1.8, 0.3], yaw: 0, pitch: 9, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [0.0, 1.85, 0.3], yaw: -4, pitch: 9, dist: 13.6, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('sum');
    const p = ST.props();
    const ph = p.phone;
    // ---- the board: one tick per step
    p.board.visible = true;
    let k = 0;
    for (const x of T) if (t >= x - 0.05) k++;
    p.board.userData.set(k);
    // ---- the toolbox: service
    const tk = E.outCubic(prog(t, tBawa - 0.6, tBawa)) * (1 - E.inCubic(prog(t, B3 - 0.1, B3 + 0.5)));
    if (tk > 0.001) {
      p.toolbox.visible = true;
      p.toolbox.position.x = POS.toolbox[0] - (1 - tk) * 3.4;
    }
    // ---- the gauge: healthy storage
    const gv = E.outCubic(prog(t, B3 + 0.2, B3 + 0.8));
    if (gv > 0.001) {
      p.gauge.visible = true;
      p.gauge.position.x = -1.4 - (1 - gv) * 3.4;
      p.gauge.userData.set(0.62, '#2a9d5c', 'MEMORI');
    }
    // ---- screen
    const step01 = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    const HOME = { mode: 'home' };
    const HOT = { mode: 'hot', v: 36 + 8 * E.inOutCubic(prog(t, tBaterai - 0.3, tPanas + 0.6)), batt: 0.12 };
    const BYE = { mode: 'bye' };
    if (t < B2) ST.ui(ph, HOME);
    else if (t < B2 + 0.5) ST.ui(ph, { ...HOT, x: step01(B2, 0.5) }, HOME);
    else if (t < B3) ST.ui(ph, HOT);
    else if (t < B3 + 0.5) ST.ui(ph, { ...HOME, x: step01(B3, 0.5) }, HOT);
    else if (t < B4) ST.ui(ph, HOME);
    else if (t < B4 + 0.5) ST.ui(ph, { ...BYE, x: step01(B4, 0.5) }, HOME);
    else ST.ui(ph, BYE);
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    // the order
    const o1 = span(t, tUrutan - 0.2, B2 + 0.1);
    plate('URUTANNYA', W / 2, 392, rise(t, tUrutan - 0.2) * o1, { align: 'center', size: 44, fill: acc });
    seven(t, T, { k: o1 });
    // service
    plate('TETAP LEMOT SETELAH RESET', W / 2, 392, rise(t, tTetap - 0.2) * span(t, tTetap - 0.2, tBaterai - 0.2), { align: 'center', size: 36, fill: C.red });
    plate('BATERAI CEPAT HABIS', W / 2, 392, rise(t, tBaterai - 0.15) * span(t, tBaterai - 0.15, tPanas - 0.2), { align: 'center', size: 40, fill: C.red });
    plate('DAN HP CEPAT PANAS', W / 2, 392, rise(t, tPanas - 0.15) * span(t, tPanas - 0.15, tBawa - 0.2), { align: 'center', size: 40, fill: C.red });
    const o2 = span(t, tBawa - 0.1, B3 + 0.1);
    plate('BAWA KE SERVIS RESMI', W / 2, 392, rise(t, tBawa - 0.1) * o2, { align: 'center', size: 42, fill: acc });
    badge('wrench', W / 2, 486, 38, rise(t, tServis - 0.1, 0.45) * o2, acc);
    // regular care
    plate('RAWAT SECARA BERKALA', W / 2, 392, rise(t, tRawat - 0.2) * span(t, tRawat - 0.2, tPerformanya - 0.2), { align: 'center', size: 42, fill: acc });
    const o3 = span(t, tPerformanya - 0.1, B4 + 0.1);
    plate('PERFORMA TETAP TERJAGA', W / 2, 392, rise(t, tPerformanya - 0.1) * o3, { align: 'center', size: 40, fill: C.green });
    badge('calendar', W / 2 - 64, 486, 38, rise(t, tBerkala - 0.1, 0.45) * o3, acc);
    ok(W / 2 + 64, 486, 38, rise(t, tTerjaga - 0.1, 0.45) * o3);
    // goodbye
    plate('SELAMAT MENCOBA', W / 2, 392, rise(t, tSelamat - 0.15) * span(t, tSelamat - 0.15, tJumpa - 0.2), { align: 'center', size: 46, fill: acc });
    const o4 = span(t, tJumpa - 0.15, END);
    plate('SAMPAI JUMPA!', W / 2, 392, rise(t, tJumpa - 0.15) * o4, { align: 'center', size: 48, fill: acc });
    ok(W / 2, 486, 40, rise(t, tBerikutnya - 0.1, 0.45) * o4);
  }

  return { draw, over };
}
