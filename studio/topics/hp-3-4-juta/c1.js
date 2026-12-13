// Chapter 1 — the hook. Five phones on their stands; three of them shout for attention (RAM, battery,
// chipset); the wrong pick feels slow; and the order that matters: chipset first, then RAM, then battery.
import { DIM } from './models.js';

/** Screen of a line-up phone: its short name, its price and its three specs. */
export const specUI = (it) => ({ accent: it.accent, kicker: it.short, title: ['Rp' + it.price + ' juta'], rows: [['CHIP', it.chip], ['RAM', it.ram], ['BATERAI', it.bat]] });
export const hexRgb3 = (h) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
/** Light the frame of line-up phone i with a colour (k = strength). */
export const frameGlow = (phones) => (i, k, col) => {
  const m = phones[i].userData.L.mid.children[0].material;
  m.emissive = [col[0] * k, col[1] * k, col[2] * k];
};

export function c1(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, rise, span, rig, P, at, draw3d, plate, stamp, leader, MOVE } = K;
  const { phones, lineGroups, tents, LINE } = ST;
  const ch = CH.c1;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const B5 = s0('c1s5') - 0.5;
  const END = ch.end + 0.5;
  const tBanyak = wt('c1s1', 'banyak');
  const tRam = wt('c1s2', 'RAM-nya');
  const tBat = wt('c1s2', 'baterainya');
  const tChip = wt('c1s2', 'chipsetnya');
  const tLambat = wt('c1s3', 'lambat');
  const tMana = wt('c1s4', 'mana');
  const tChip2 = wt('c1s5', 'chipset');
  const tRam2 = wt('c1s5', 'RAM');
  const tBat2 = wt('c1s5', 'baterai');

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('pop', tBanyak, { gain: 0.5 });
  K.ev('pop', tRam - 0.05, { gain: 0.6 });
  K.ev('pop', tBat - 0.05, { gain: 0.6 });
  K.ev('pop', tChip - 0.05, { gain: 0.6 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('thud', tLambat - 0.05, { gain: 0.7 });
  K.ev('whoosh', B4, { gain: 0.5 });
  K.ev('pop', tMana, { gain: 0.6 });
  K.ev('whoosh', B5 - 0.1, { gain: 0.6 });
  K.ev('thud', tChip2 + 0.35, { gain: 0.6 });
  K.ev('thud', tRam2 + 0.35, { gain: 0.6 });
  K.ev('thud', tBat2 + 0.35, { gain: 0.6 });

  // ---------------------------------------------------------------- cameras
  // the line-up is a shallow V: the wide shot sits at 22 and the frame stays almost square to it
  const SLOW = 3;
  const SB = lineGroups[SLOW].userData.base;
  const camL = rig([
    [0, { look: [0, 1.45, -1.2], yaw: -1.4, pitch: 7, dist: 25.4, fov: 30, blur: 0 }],
    [B2, { look: [0, 1.45, -1.2], yaw: 0, pitch: 7, dist: 25.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [tChip + 0.5, { look: [0, 1.45, -1.2], yaw: 1.4, pitch: 7, dist: 24.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the others step aside: one phone, one price card
    [B3 + 0.8, { look: [SB.x, 1.2, SB.z + 0.5], yaw: -6, pitch: 7, dist: 12.3, fov: 30, blur: 20, ease: MOVE.glide }],
    [B4 - 0.25, { look: [SB.x, 1.2, SB.z + 0.5], yaw: -2, pitch: 7, dist: 11.5, fov: 30, blur: 20, ease: MOVE.drift }],
    [B4 + 0.9, { look: [0, 1.45, -1.2], yaw: 0.3, pitch: 7, dist: 25.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0, 1.45, -1.2], yaw: 1.2, pitch: 7, dist: 25.6, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);
  const camP = rig(
    [
      [B5, { look: [0, 1.0, -0.5], yaw: -6, pitch: 11, dist: 19.8, fov: 30, blur: 0 }],
      [END, { look: [0, 1.0, -0.5], yaw: 5, pitch: 11, dist: 18.6, fov: 30, blur: 0 }],
    ],
    { flow: true },
  );

  // ---------------------------------------------------------------- the three that shout
  const HI = [
    { i: 4, t: tRam, label: 'RAM BESAR', ui: { kicker: 'RAM BESAR', big: '12', unit: 'GB' } },
    { i: 2, t: tBat, label: 'BATERAI JUMBO', ui: { kicker: 'BATERAI JUMBO', big: '6.500', unit: 'mAh' } },
    { i: 1, t: tChip, label: 'CHIPSET KENCANG', ui: { kicker: 'CHIPSET KENCANG', big: '5G', unit: '' } },
  ];
  const spec = specUI;
  const hex = hexRgb3;
  const glow = frameGlow(phones);

  function draw(t) {
    if (t < B5) {
      ST.begin();
      ST.zone('lineup');
      // around the close-up every other phone (and its card) slides out of the frame and comes back
      const away = E.inOutCubic(prog(t, B3 + 0.05, B3 + 0.75)) * (1 - E.inOutCubic(prog(t, B4 - 0.2, B4 + 0.6)));
      LINE.forEach((it, i) => {
        const hi = HI.find((h) => h.i === i);
        const on = hi ? rise(t, hi.t - 0.15, 0.5) : 0;
        let o = spec(it);
        if (hi && on > 0) o = { ...hi.ui, accent: it.accent };
        if (i === SLOW && t >= B3 + 0.3 && t < B4 + 0.5) o = { accent: '#e2674f', spin: (t * 0.8) % 1 };
        ST.ui(i, o);
        const g = lineGroups[i];
        const b = g.userData.base;
        const dx = i === SLOW ? 0 : (b.x > SB.x ? 1 : -1) * 9 * away;
        g.position.x = b.x + dx;
        tents[i].position.x = tents[i].userData.base.x + dx;
        g.rotation.y = b.ry + (i < 2 ? 0.2 : -0.2) * on;
        glow(i, 0, [0, 0, 0]);
        if (hi && on > 0) glow(i, 0.5 * on * (1 + 0.5 * Math.sin((t - hi.t) * 5)), hex(it.accent));
        if (i === SLOW && t >= B3 + 0.3 && t < B4 + 0.5) glow(i, 0.7 * (0.6 + 0.4 * Math.sin(t * 7)), [1, 0.25, 0.15]);
      });
      draw3d(ST.root, ST.cam(camL(t)), { ...ST.fx(t), alpha: 1 - prog(t, B5 - 0.3, B5) });
    } else {
      ST.begin();
      ST.zone('pod');
      const ph = ST.pl[0].userData.h;
      [tChip2 - 0.4, tRam2 - 0.4, tBat2 - 0.4].forEach((t0, i) => {
        const p = ST.pods[i];
        p.visible = t >= t0;
        p.position.y = ph + (1 - E.outCubic(prog(t, t0, t0 + 0.75))) * 5;
      });
      const a = prog(t, B5, B5 + 0.3);
      if (a > 0.001) draw3d(ST.root, ST.cam(camP(t)), { ...ST.fx(t), alpha: a });
    }
  }

  /** Callout above the top edge of phone i. */
  const topOf = (i, dy, text, color, k, size = 30) => {
    if (k <= 0) return;
    const w = at(phones[i], 0, DIM.h / 2, DIM.d / 2);
    const p = P(w[0], w[1], w[2]);
    leader(text, p.x, p.y, p.x, p.y - dy, color, k, { size });
  };

  function over(t) {
    if (t < B5) {
      plate('BUDGET 3–4 JUTA', W / 2, 392, rise(t, 0.5) * span(t, ch.start + 0.25, B2), { align: 'center', size: 46 });
      plate('PILIHAN BANYAK', W / 2, 1330, rise(t, tBanyak - 0.1) * span(t, tBanyak - 0.1, B2 + 0.2), { align: 'center', size: 42 });
      // the three that shout
      const o2 = span(t, B2 + 0.1, B3 + 0.3);
      HI.forEach((h, j) => topOf(h.i, j === 1 ? 130 : 40, h.label, LINE[h.i].accent, rise(t, h.t - 0.1, 0.4) * o2, j === 1 ? 30 : 26));
      // the wrong pick
      // across the loading ring: the phone that feels slow
      stamp('LAMBAT', W / 2, 720, 84, C.red, rise(t, tLambat - 0.1, 0.35) * span(t, tLambat - 0.1, B4));
      // which one first?
      const o4 = span(t, B4 + 0.4, B5);
      plate('MANA DULU?', W / 2, 392, rise(t, tMana - 0.15) * o4, { align: 'center', size: 46 });
      [['RAM?', 4, 0.1], ['BATERAI?', 2, 0.25], ['CHIPSET?', 1, 0.4]].forEach(([txt, i, d], j) => topOf(i, j === 1 ? 130 : 40, txt, LINE[i].accent, rise(t, tMana + d, 0.4) * o4, j === 1 ? 30 : 26));
    } else {
      const o = span(t, B5 + 0.2, END);
      plate('JAWABANNYA', W / 2, 392, rise(t, B5 + 0.3) * o, { align: 'center', size: 46 });
      [['1 CHIPSET', tChip2], ['2 RAM', tRam2], ['3 BATERAI', tBat2]].forEach(([txt, t0], i) => {
        const p = ST.pt(ST.podX[i], 0, ST.podZ[i] + 0.92);
        plate(txt, p.x, 1330, rise(t, t0 - 0.05, 0.4) * o, { align: 'center', size: 38 });
      });
    }
  }
  return { draw, over };
}
