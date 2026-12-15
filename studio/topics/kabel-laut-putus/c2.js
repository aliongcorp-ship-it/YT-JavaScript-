// Chapter 2 — the cable itself. On the desk lies a submarine cable, stripped step by step: the
// plastic jacket, the steel wires, the copper tube and the glass fibres. A report card gives the
// share of intercontinental traffic and the satellite behind blinks red: not that way. A folding
// rule beside the cut face shows how thin the cable is; four labels rise behind the layers while
// the fibres light up; a second card gives the size of the world's network.
import { card, flag, FLAG_POS } from './set.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, pop, draw3d, pill, MOVE, TAU } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const END = ch.end + 0.5;
  const t99 = wt('c2s1', '99%');
  const tBukan = wt('c2s1', 'bukan');
  const tBesar = wt('c2s2', 'besar');
  const tDalam = wt('c2s2', 'dalam');
  const t2cm = wt('c2s2', '2 cm');
  const tSelang = wt('c2s2', 'selang');
  const tSerat = wt('c2s3', 'serat');
  const tMembawa = wt('c2s3', 'membawa');
  const tCahaya = wt('c2s3', 'cahaya');
  const tTembaga = wt('c2s3', 'tembaga');
  const tBaja = wt('c2s3', 'baja');
  const tPlastik = wt('c2s3', 'plastik');
  const t600 = wt('c2s4', '600');
  const tPanjang = wt('c2s4', 'panjang');
  const tJuta = wt('c2s4', '1,5 juta');
  const RED = '#ff6b5e';

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('pop', t99 - 0.1, { gain: 0.4 });
  K.ev('error', tBukan, { gain: 0.3 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('pop', B2 + 0.35, { gain: 0.4 });
  K.ev('tick', t2cm, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tSerat - 0.1, { gain: 0.4 });
  K.ev('chime', tCahaya - 0.1, { gain: 0.35 });
  K.ev('pop', tTembaga - 0.1, { gain: 0.4 });
  K.ev('pop', tBaja - 0.1, { gain: 0.4 });
  K.ev('pop', tPlastik - 0.1, { gain: 0.4 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', t600 - 0.1, { gain: 0.4 });
  K.ev('chime', tJuta - 0.1, { gain: 0.35 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // the whole cable and the first card
    [0, { look: [1.45, 0.6, 0.2], yaw: 8, pitch: 14, dist: 15, fov: 30, blur: 0.4, focus: [0.2, 0.3, 0.1] }],
    [B2 - 0.5, { look: [1.45, 0.6, 0.2], yaw: 4, pitch: 14, dist: 14.6, fov: 30, blur: 0.4, focus: [0.2, 0.3, 0.1], ease: MOVE.drift }],
    // the cut face and the folding rule
    [tBesar + 0.3, { look: [-0.95, 0.45, 0.1], yaw: -22, pitch: 12, dist: 9.8, fov: 30, blur: 0.4, focus: [-1.4, 0.3, 0.1], ease: MOVE.glide }],
    [B3 - 0.3, { look: [-0.95, 0.45, 0.1], yaw: -17, pitch: 12, dist: 9.6, fov: 30, blur: 0.4, focus: [-1.4, 0.3, 0.1], ease: MOVE.drift }],
    // the layers and their names
    [tSerat + 0.4, { look: [0.3, 0.62, 0], yaw: 9, pitch: 13, dist: 12.4, fov: 30, blur: 0.3, focus: [0.2, 0.4, 0.1], ease: MOVE.glide }],
    [B4 - 0.3, { look: [0.3, 0.62, 0], yaw: 4, pitch: 13, dist: 12.2, fov: 30, blur: 0.3, focus: [0.2, 0.4, 0.1], ease: MOVE.drift }],
    // the second card
    [t600 + 0.3, { look: [1.6, 0.6, 0.2], yaw: 4, pitch: 13, dist: 13.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [1.6, 0.6, 0.2], yaw: 0, pitch: 13, dist: 13.3, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.zone('cause');
    ST.begin();
    const p = ST.props();
    // ---- the share of the traffic; the satellite is not the way
    card(K, p.cards[0], t, t99 - 0.1, B2, { pos: [2.6, 0, 0.4], yaw: -0.14, hex: acc, lit: t99 + 0.3 });
    const sat = t > tBukan - 0.1 && t < B2 ? (Math.sin((t - tBukan) * TAU * 2.2) > 0 ? 1 : 0.15) : 0;
    p.sat.userData.lit(sat, RED);
    // the satellite has had its beat: it shrinks away before the camera goes to the cable itself
    const sk = 1 - E.inCubic(prog(t, B2 - 0.15, B2 + 0.25));
    p.sat.visible = sk > 0.02;
    p.sat.scale.setScalar(sk);
    // ---- the folding rule beside the cut face
    const rk = pop(t, B2 + 0.35, 0.42) * (1 - E.inCubic(prog(t, B3, B3 + 0.3)));
    if (rk > 0.12) {
      const r = p.ruler;
      const at = ST.REST.cause.ruler;
      r.visible = true;
      r.position.set(at[0], (1 - Math.min(1, rk)) * 0.5, at[2]);
      r.scale.setScalar(rk);
    }
    // ---- the four layers get their names
    flag(K, p.flags[3], t, tSerat - 0.1, B4, FLAG_POS[3]);
    flag(K, p.flags[2], t, tTembaga - 0.1, B4, FLAG_POS[2]);
    flag(K, p.flags[1], t, tBaja - 0.1, B4, FLAG_POS[1]);
    flag(K, p.flags[0], t, tPlastik - 0.1, B4, FLAG_POS[0]);
    // ---- the light that runs through the fibres
    p.cable.userData.glow(E.outCubic(prog(t, tMembawa, tCahaya + 0.3)) * (0.75 + 0.25 * Math.sin(t * 5)));
    // ---- the size of the world's network
    card(K, p.cards[1], t, t600 - 0.1, END, { pos: [2.6, 0, 0.4], yaw: -0.14, hex: acc, lit: tJuta });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('99% LALU LINTAS ANTARBENUA', 0.5, tBukan - 0.2, { size: 40, icon: 'cloud' });
    P('LEWAT KABEL, BUKAN SATELIT', tBukan - 0.1, B2 + 0.1, { icon: 'cable' });
    P('KABELNYA TIDAK BESAR', B2 + 0.3, tDalam - 0.2, { icon: 'list' });
    P('DI LAUT DALAM: ±2 CM', tDalam - 0.1, tSelang - 0.2, { icon: 'drop' });
    P('SEUKURAN SELANG TAMAN', tSelang - 0.1, B3 + 0.1, { icon: 'cable' });
    P('SERAT KACA SETIPIS RAMBUT', B3 + 0.3, tMembawa - 0.2, { icon: 'search' });
    P('DATA DIBAWA SEBAGAI CAHAYA', tMembawa - 0.1, tTembaga - 0.2, { icon: 'bolt' });
    P('DILINDUNGI TEMBAGA, BAJA, PLASTIK', tTembaga - 0.1, B4 + 0.1, { size: 38, icon: 'shield' });
    P('±600 SISTEM KABEL AKTIF', B4 + 0.3, tPanjang - 0.2, { icon: 'grid' });
    P('PANJANG TOTAL 1,5 JUTA KM', tPanjang - 0.1, END, { icon: 'cable' });
  }

  return { draw, over };
}
