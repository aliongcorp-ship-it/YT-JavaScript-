// Chapter 1 — the hook. Two phones show the same night picture. They look alike until the camera
// comes round to the front, where the black of the LCD is a dark grey and the black of the AMOLED
// is black; then the three things a wrong choice costs, and the question the video answers.
import { DIM } from './models.js';
import { LCD, AMOLED } from './set.js';

export function c1(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, rise, span, rig, P, at, draw3d, plate, tag, leader, badge, mono, MOVE } = K;
  const ch = CH.c1;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.4;
  const B4 = s0('c1s4') - 0.35;
  const B5 = s0('c1s5') - 0.5;
  const END = ch.end + 0.5;
  const tSama = wt('c1s1', 'sama');
  const tBelum = wt('c1s1', 'belum');
  const tLCD = wt('c1s2', 'LCD');
  const tAMOLED = wt('c1s2', 'AMOLED');
  const tMirip = wt('c1s3', 'mirip');
  const tCara = wt('c1s3', 'cara');
  const tMata = wt('c1s4', 'mata');
  const tBaterai = wt('c1s4', 'baterai');
  const tLayar = wt('c1s4', 'layar');
  const tBeda = wt('c1s5', 'bedanya');
  const tCocok = wt('c1s5', 'cocok');

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('pop', tSama - 0.05, { gain: 0.5 });
  K.ev('tick', tBelum - 0.05, { gain: 0.5 });
  K.ev('pop', tLCD - 0.05, { gain: 0.6 });
  K.ev('pop', tAMOLED - 0.05, { gain: 0.6 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tMirip - 0.05, { gain: 0.5 });
  K.ev('thud', tCara + 0.2, { gain: 0.5 });
  K.ev('error', tMata - 0.05, { gain: 0.45 });
  K.ev('error', tBaterai - 0.05, { gain: 0.45 });
  K.ev('error', tLayar - 0.05, { gain: 0.45 });
  K.ev('whoosh', B5 - 0.1, { gain: 0.5 });
  K.ev('chime', tCocok - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0, 1.72, 0], yaw: -15, pitch: 10, dist: 15.2, fov: 30, blur: 0 }],
    [B3, { look: [0, 1.72, 0], yaw: -9, pitch: 9, dist: 14.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // straight on: the two blacks can be compared
    [B3 + 1.7, { look: [0, 1.7, 0], yaw: 0, pitch: 6, dist: 13.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0, 1.7, 0], yaw: 3, pitch: 6, dist: 12.7, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [0, 1.7, 0], yaw: 7, pitch: 6, dist: 12.3, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('hook');
    ST.ui(ST.hook.phoneA, { mode: 'photo', lift: 0.55 });
    ST.ui(ST.hook.phoneB, { mode: 'photo' });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  const px = (p) => P(p[0], p[1], p[2]);

  function over(t) {
    const H = ST.hook;
    plate('GAMBAR YANG SAMA', W / 2, 392, rise(t, tSama - 0.5) * span(t, tSama - 0.5, tBelum - 0.1), { align: 'center', size: 44 });
    tag('BELUM TENTU SAMA', W / 2, 392, rise(t, tBelum - 0.1, 0.4) * span(t, tBelum - 0.1, B2), { align: 'center', size: 30 });
    if (t >= B2 && t < B3 + 0.5) {
      const o = span(t, tLCD - 0.3, B3 + 0.2);
      const a = px(at(H.phoneA, 0, DIM.h / 2 - 0.1, DIM.d / 2));
      leader('LCD', a.x, a.y, a.x, a.y - 150, LCD, rise(t, tLCD - 0.2, 0.45) * o, { sub: 'LAMPU LATAR' });
      const b = px(at(H.phoneB, 0, DIM.h / 2 - 0.1, DIM.d / 2));
      leader('AMOLED', b.x, b.y, b.x, b.y - 150, AMOLED, rise(t, tAMOLED - 0.2, 0.45) * o, { sub: 'PIKSEL MENYALA' });
    }
    plate('TERLIHAT MIRIP', W / 2, 392, rise(t, tMirip - 0.35) * span(t, tMirip - 0.35, tCara - 0.15), { align: 'center', size: 44 });
    plate('CARA KERJA BERBEDA', W / 2, 392, rise(t, tCara - 0.1) * span(t, tCara - 0.1, B4), { align: 'center', size: 44 });
    if (t >= B4 && t < B5 + 0.3) {
      const o = span(t, B4 + 0.1, B5 + 0.1);
      [
        ['eye', 'MATA LELAH', tMata, LCD],
        ['battery', 'BATERAI BOROS', tBaterai, C.orange],
        ['crack', 'LAYAR RUSAK', tLayar, C.red],
      ].forEach(([ic, lab, t0, col], i) => {
        const k = rise(t, t0 - 0.15, 0.4) * o;
        if (k <= 0) return;
        const x = W / 2 + (i - 1) * 300;
        badge(ic, x, 404, 54, k, col);
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        mono(lab, x, 498, 24, C.paper, { align: 'center', ls: 2 });
        ctx.restore();
      });
    }
    plate('APA BEDANYA?', W / 2, 392, rise(t, tBeda - 0.35) * span(t, tBeda - 0.35, tCocok - 0.25), { align: 'center', size: 44 });
    plate('MANA YANG COCOK?', W / 2, 392, rise(t, tCocok - 0.2) * span(t, tCocok - 0.2, END), { align: 'center', size: 44 });
  }

  return { draw, over };
}
