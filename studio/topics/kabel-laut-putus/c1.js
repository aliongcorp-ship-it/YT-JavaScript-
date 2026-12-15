// Chapter 1 — the hook. The phone shows full signal bars, but the video spins and a web page never
// finishes loading; the router behind it blinks red on its internet light. Two plaques rise beside
// the phone. Then the camera follows the story to a cable on the desk that has parted in two, and
// two cards give the dates of the cuts of October and November 2026.
import { plaque, card } from './set.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE, TAU } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const END = ch.end + 0.5;
  const tPenuh = wt('c1s1', 'penuh');
  const tTapi = wt('c1s1', 'tapi');
  const tMacet = wt('c1s1', 'macet');
  const tHalaman = wt('c1s1', 'halaman');
  const tWeb = wt('c1s1', 'web');
  const tPonselmu = wt('c1s2', 'ponselmu');
  const tSemua = wt('c1s3', 'semua');
  const tKabel = wt('c1s3', 'kabel');
  const tDan = wt('c1s3', 'dan');
  const tPutus = wt('c1s3', 'putus');
  const tOktober = wt('c1s4', 'Oktober');
  const tNovember = wt('c1s4', 'November');
  const tDua = wt('c1s4', 'dua');
  const tInternet = wt('c1s4', 'internet');
  const RED = '#ff6b5e';

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('ding', 0.7, { gain: 0.3 });
  K.ev('pop', tPenuh - 0.15, { gain: 0.4 });
  K.ev('error', tMacet, { gain: 0.35 });
  K.ev('pop', tMacet - 0.15, { gain: 0.4 });
  K.ev('click', tWeb - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('error', tPutus, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tOktober - 0.1, { gain: 0.4 });
  K.ev('pop', tNovember - 0.1, { gain: 0.4 });
  K.ev('chime', tInternet, { gain: 0.35 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // the phone and the router
    [0, { look: [0.28, 1.45, 0.2], yaw: 4, pitch: 8, dist: 13.2, fov: 30, blur: 0.5, focus: [0, 1.5, 0] }],
    [B2 - 0.5, { look: [0.28, 1.45, 0.2], yaw: 1, pitch: 8, dist: 13.0, fov: 30, blur: 0.5, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // "belum tentu ponselmu": a little closer
    [B2 + 0.9, { look: [0.25, 1.45, 0.2], yaw: -2, pitch: 9, dist: 12.8, fov: 30, blur: 0.5, focus: [0, 1.5, 0], ease: MOVE.glide }],
    [B3, { look: [0.25, 1.45, 0.2], yaw: -3, pitch: 9, dist: 12.6, fov: 30, blur: 0.5, focus: [0, 1.5, 0], ease: MOVE.drift }],
    // the cable that has parted
    [tSemua + 0.3, { look: [2.8, 0.75, 1.2], yaw: 6, pitch: 13, dist: 11.6, fov: 30, blur: 0.3, focus: [2.75, 0.3, 1.3], ease: MOVE.glide }],
    [B4 - 0.3, { look: [2.8, 0.75, 1.2], yaw: 3, pitch: 13, dist: 11.3, fov: 30, blur: 0.3, focus: [2.75, 0.3, 1.3], ease: MOVE.drift }],
    // the two dates
    [tOktober + 0.1, { look: [0, 1.15, 0.5], yaw: 0, pitch: 11, dist: 13.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0, 1.15, 0.5], yaw: -3, pitch: 11, dist: 13.3, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.zone('hook');
    ST.begin();
    const p = ST.props();
    const ph = p.phone;
    // ---- the router: power and wifi are on, the internet light blinks red
    const blink = (hz) => (Math.sin(t * TAU * hz) > 0 ? 1 : 0.12);
    p.router.userData.led(0, 1, '#7fd1a8');
    p.router.userData.led(1, 1, '#7fd1a8');
    p.router.userData.led(2, blink(3.1), '#7fd1a8');
    p.router.userData.led(3, blink(t > tPonselmu ? 2.4 : 1.1), RED);
    // ---- full signal, slow internet
    plaque(K, p.plaques[0], t, tPenuh - 0.15, B3, { pos: [-1.0, 0, 1.3], hex: '#7fd1a8' });
    plaque(K, p.plaques[1], t, tMacet - 0.15, B3 + 0.05, { pos: [1.0, 0, 1.3], hex: RED });
    // ---- the cable that has parted
    const bk = pop(t, B3 + 0.25, 0.5) * (1 - E.inCubic(prog(t, B4 - 0.05, B4 + 0.25)));
    if (bk > 0.12) {
      p.broken.visible = true;
      p.broken.position.set(ST.REST.hook.broken[0], (1 - Math.min(1, bk)) * 0.4, ST.REST.hook.broken[2]);
      p.broken.scale.setScalar(bk);
    }
    const sprites = [];
    if (bk > 0.6) sprites.push(K.sprite([2.75, 0.22, 1.3], 0.6, [1, 0.2, 0.14], 0.3 + 0.16 * Math.sin(t * 9), true));
    // ---- the two dates
    card(K, p.cards[0], t, tOktober - 0.1, END, { pos: [-1.1, 0, 1.5], yaw: 0.12, hex: RED, lit: tOktober + 0.3 });
    card(K, p.cards[1], t, tNovember - 0.1, END, { pos: [1.1, 0, 1.5], yaw: -0.12, hex: RED, lit: tNovember + 0.3 });
    // ---- the screens
    ST.screens(
      ph,
      ST.drawPhone,
      t,
      [
        [tWeb - 0.1, { mode: 'web', t }],
        [tInternet - 0.1, { mode: 'local', k: 0, t }],
      ],
      { mode: 'buffer', t },
      0.35,
    );
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('SINYAL PENUH', 0.5, tTapi - 0.2, { icon: 'signal' });
    P('TAPI VIDEONYA MACET', tTapi - 0.1, tHalaman - 0.2, { fill: C.red, icon: 'video' });
    P('HALAMAN WEB LOADING TERUS', tHalaman - 0.1, B2 + 0.1, { fill: C.red, size: 40, icon: 'search' });
    P('BELUM TENTU PONSELMU', B2 + 0.3, B3 + 0.1, { icon: 'phone' });
    P('HAMPIR SEMUA INTERNET ANTARNEGARA', B3 + 0.3, tKabel - 0.2, { size: 38, icon: 'cloud' });
    P('LEWAT KABEL DI DASAR LAUT', tKabel - 0.1, tDan - 0.2, { icon: 'cable' });
    P('KABEL ITU BISA PUTUS', tDan - 0.1, B4 + 0.1, { fill: C.red, icon: 'crack' });
    P('OKTOBER & NOVEMBER 2026', B4 + 0.3, tDua - 0.2, { icon: 'clock' });
    P('DUA KABEL LAUT TERGANGGU', tDua - 0.1, tInternet - 0.2, { fill: C.red, icon: 'bang' });
    P('INTERNET SATU NEGARA MELAMBAT', tInternet - 0.1, END, { fill: C.red, size: 40, icon: 'speed' });
  }

  return { draw, over };
}
