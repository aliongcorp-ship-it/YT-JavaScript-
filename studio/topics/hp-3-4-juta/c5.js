// Chapter 5 — five examples, one after the other: each phone steps forward with its price and the
// spec the script names, then the caveat that prices and stock change.
import { specUI, hexRgb3, frameGlow } from './c1.js';

export function c5(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, rise, span, rig, draw3d, plate, tag, badge, bigNum, MOVE } = K;
  const { phones, lineGroups, tents, LINE } = ST;
  const ch = CH.c5;
  const acc = ch.accent;
  const A = ch.start;
  const END = ch.end + 0.5;
  const tContoh = wt('c5s1', 'contoh');
  const T = [s0('c5s2'), s0('c5s3'), s0('c5s4'), s0('c5s5'), s0('c5s6')].map((x) => x - 0.25);
  const T5 = s0('c5s7') - 0.3;
  const NEXT = [...T.slice(1), T5];
  const tPrice = [wt('c5s2', 'Rp3,2 juta'), wt('c5s3', 'Rp3,5 juta'), wt('c5s4', 'Rp3,6 juta'), wt('c5s5', 'Rp3,8 juta'), wt('c5s6', 'Rp4 juta')];
  const tFeat = [null, wt('c5s3', 'Snapdragon'), wt('c5s4', 'baterai'), wt('c5s5', 'Dimensity'), wt('c5s6', 'Snapdragon')];
  const tBerubah = wt('c5s7', 'berubah,');
  const tCek = wt('c5s7', 'cek');
  const FEAT = [null, ['chip', 'SNAPDRAGON 6 GEN 3'], ['battery', 'BATERAI 6.500 mAh'], ['chip', 'DIMENSITY 7300 ULTRA'], ['chip', 'SNAPDRAGON 6 GEN 4']];
  const glow = frameGlow(phones);

  K.ev('whoosh', A + 0.1, { gain: 0.5 });
  K.ev('pop', tContoh - 0.05, { gain: 0.5 });
  T.forEach((t0, i) => {
    K.ev('whoosh', t0, { gain: 0.4 });
    K.ev('pop', t0 + 0.4, { gain: 0.5 });
    K.ev('ding', tPrice[i] - 0.05, { gain: 0.5 });
    if (tFeat[i]) K.ev('tick', tFeat[i] - 0.05, { gain: 0.5 });
  });
  K.ev('whoosh', T5, { gain: 0.5 });
  K.ev('pop', tBerubah - 0.05, { gain: 0.5 });
  K.ev('ding', tCek - 0.05, { gain: 0.55 });

  // ---------------------------------------------------------------- cameras
  // wide: the whole V; close: the phone on the left half, its price and its spec on the right
  const WIDE = { look: [0, 1.45, -1.2], pitch: 7 };
  const keys = [
    [A, { ...WIDE, yaw: -1.4, dist: 25.2, fov: 30, blur: 0 }],
    [T[0] - 0.2, { ...WIDE, yaw: 0, dist: 24.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ];
  LINE.forEach((it, i) => {
    const b = lineGroups[i].userData.base;
    const at = { look: [b.x + 0.8, 1.2, b.z + 0.5], pitch: 7 };
    keys.push([T[i] + 0.55, { ...at, yaw: -3, dist: 14.0, fov: 30, blur: 0, ease: MOVE.glide }]);
    keys.push([NEXT[i] - 0.2, { ...at, yaw: -1, dist: 13.3, fov: 30, blur: 0, ease: MOVE.drift }]);
  });
  keys.push([T5 + 0.7, { ...WIDE, yaw: 0.3, dist: 25.2, fov: 30, blur: 0, ease: MOVE.glide }]);
  keys.push([END, { ...WIDE, yaw: 1.2, dist: 25.6, fov: 30, blur: 0, ease: MOVE.drift }]);
  const cam = rig(keys);

  // ---------------------------------------------------------------- who is in front
  const io = (t, a, d) => E.inOutCubic(prog(t, a, a + d));
  /** 1 in the two wide shots and while phone i is the one being told; 0 (slid out) otherwise. */
  const on = (i, t) =>
    Math.max(1 - io(t, T[0] - 0.3, 0.7), (i === 0 ? 1 : io(t, T[i] - 0.15, 0.65)) * (1 - io(t, NEXT[i] - 0.3, 0.7)), io(t, T5 - 0.3, 0.7));

  function draw(t) {
    ST.begin();
    ST.zone('lineup');
    LINE.forEach((it, i) => {
      const k = on(i, t);
      const b = lineGroups[i].userData.base;
      const dx = (b.x < 0 ? -1 : 1) * 9 * (1 - k);
      lineGroups[i].position.x = b.x + dx;
      tents[i].position.x = tents[i].userData.base.x + dx;
      lineGroups[i].rotation.y = b.ry + 0.2 * k; // turned to the camera of the close-up
      ST.ui(i, specUI(it));
      glow(i, 0.55 * k * (1 + 0.5 * Math.sin((t - T[i]) * 5)), hexRgb3(it.accent));
    });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    if (t < T[0] + 0.2) {
      const o = span(t, A + 0.3, T[0] + 0.2);
      plate('CONTOH HP 3–4 JUTA', W / 2, 392, rise(t, A + 0.4) * o, { align: 'center', size: 46, fill: acc });
      plate('5 PILIHAN', W / 2, 1330, rise(t, tContoh - 0.1) * o, { align: 'center', size: 42 });
      return;
    }
    if (t < T5) {
      LINE.forEach((it, i) => {
        const o = span(t, T[i] + 0.1, NEXT[i] - 0.15, 0.35, 0.3);
        if (o <= 0) return;
        plate(it.name.toUpperCase(), W / 2, 392, o, { align: 'center', size: 46, fill: it.accent });
        const kp = rise(t, tPrice[i] - 0.1, 0.45) * o;
        tag(i < 2 ? 'MULAI' : 'SEKITAR', 648, 770, kp, { size: 28, color: it.accent });
        if (kp > 0) {
          ctx.save();
          ctx.globalAlpha *= clamp(kp * 2.4);
          bigNum('Rp' + it.price, 640, 872, 94, C.paper, { unit: 'juta', unitColor: it.accent });
          ctx.restore();
        }
        if (FEAT[i]) {
          const kf = rise(t, tFeat[i] - 0.1, 0.45) * o;
          badge(FEAT[i][0], 658, 962, 26, kf, it.accent);
          plate(FEAT[i][1], 698, 962, kf, { size: 26, fill: C.panel, color: C.paper });
        }
      });
      return;
    }
    const o = span(t, T5 + 0.3, END);
    plate('HARGA BISA BERUBAH', W / 2, 392, rise(t, tBerubah - 0.15) * o, { align: 'center', size: 46, fill: acc });
    const kc = rise(t, tCek - 0.1, 0.45) * o;
    badge('search', 150, 1330, 30, kc, C.green);
    plate('CEK TOKO RESMI SEBELUM MEMBELI', 200, 1330, kc, { size: 34, fill: C.panel, color: C.paper });
  }
  return { draw, over };
}
