// Chapter 1 — the hook. The phone sits on its cradle, plugged in, and the percentage does not move:
// the trouble is usually outside the phone. The camera then opens onto the cable, the adapter and the
// port, and the six causes are announced.
import { DIM } from './models.js';

export function c1(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, rise, span, rig, P, at, draw3d, plate, tag, leader, bigNum, mono, disp, glow, MOVE } = K;
  const ch = CH.c1;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.4;
  const B4 = s0('c1s4') - 0.35;
  const B5 = s0('c1s5') - 0.5;
  const B6 = s0('c1s6') - 0.4;
  const END = ch.end + 0.5;
  const tNaik = wt('c1s1', 'naik-naik');
  const tRusak = wt('c1s2', 'rusak');
  const tKabel = wt('c1s3', 'kabel');
  const tAdaptor = wt('c1s3', 'adaptor');
  const tPort = wt('c1s3', 'port');
  const tMudah = wt('c1s4', 'mudah');
  const tEnam = wt('c1s5', 'enam');
  const tSatu = wt('c1s5', 'satu');
  const tRumah = wt('c1s6', 'rumah');

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('error', tNaik - 0.05, { gain: 0.5 });
  K.ev('pop', tRusak - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tKabel - 0.05, { gain: 0.6 });
  K.ev('pop', tAdaptor - 0.05, { gain: 0.6 });
  K.ev('pop', tPort - 0.05, { gain: 0.6 });
  K.ev('pop', tMudah - 0.05, { gain: 0.5 });
  K.ev('whoosh', B5 - 0.1, { gain: 0.6 });
  K.ev('thud', tEnam + 0.3, { gain: 0.7 });
  K.ev('tick', tSatu, { gain: 0.5 });
  K.ev('tick', tSatu + 0.38, { gain: 0.5 });
  K.ev('chime', tRumah - 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0, 1.74, 0], yaw: -11, pitch: 5, dist: 10.6, fov: 30, blur: 0 }],
    [B3, { look: [0, 1.74, 0], yaw: -4, pitch: 5, dist: 10.1, fov: 30, blur: 0, ease: MOVE.drift }],
    // open onto the set-up: cable, adapter on the strip, the port
    [B3 + 1.5, { look: [0.95, 1.2, -0.6], yaw: 10, pitch: 14, dist: 13.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0.95, 1.2, -0.6], yaw: 5, pitch: 13, dist: 13.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B5 + 1.2, { look: [0.55, 1.2, -0.2], yaw: -6, pitch: 13, dist: 12.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.55, 1.2, -0.2], yaw: -12, pitch: 13, dist: 11.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('hook');
    ST.ui(ST.hook.phone, { mode: 'battery', pct: 12, bolt: '#8a8f98', title: 'TIDAK MENGISI', titleColor: '#ef4444', sub: 'TERCOLOK 10 MENIT' });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  const px = (p) => P(p[0], p[1], p[2]);

  function over(t) {
    const H = ST.hook;
    if (t < B3 + 0.6) {
      // the percentage that does not move
      const a = px(at(H.phone, 0.22, 0.1, DIM.d / 2));
      leader('TIDAK NAIK', a.x, a.y, W / 2 + 250, a.y - 150, C.red, rise(t, tNaik - 0.2, 0.5) * span(t, tNaik - 0.2, B3 + 0.2), { sub: '12% · 10 MENIT' });
    }
    plate('BELUM TENTU BATERAI', W / 2, 392, rise(t, B2 + 0.1) * span(t, B2 + 0.1, B3), { align: 'center', size: 44 });
    if (t >= B3 && t < B5 + 0.4) {
      const o = span(t, B3 + 0.9, B5 + 0.1);
      const k = px(H.cable.userData.point(0.42));
      leader('KABEL', k.x, k.y, k.x - 150, k.y + 190, C.orange, rise(t, tKabel - 0.15, 0.45) * o);
      const a = px(at(H.adapter, 0, 0.1, 0.23));
      leader('ADAPTOR', a.x, a.y, a.x + 60, a.y - 170, C.orange, rise(t, tAdaptor - 0.15, 0.45) * o);
      const p = px(H.port.p);
      leader('PORT', p.x, p.y, p.x - 250, p.y + 110, C.orange, rise(t, tPort - 0.15, 0.45) * o);
    }
    plate('CEK DARI YANG MUDAH', W / 2, 392, rise(t, tMudah - 0.25) * span(t, tMudah - 0.25, B5), { align: 'center', size: 44 });
    if (t >= B5 - 0.2) {
      // six causes
      // a soft window: the scrim covers the whole set, so it fades over a quarter of a second
      const sm = (x) => x * x * (3 - 2 * x);
      const k = sm(clamp(prog(t, tEnam - 0.2, tEnam + 0.05))) * (1 - sm(clamp(prog(t, B6 - 0.2, B6 + 0.1))));
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= k;
        // a dark scrim so the figure reads over the set
        for (const [r, a] of [[620, 0.78], [400, 0.86]]) {
          const g = ctx.createRadialGradient(W / 2, 840, 0, W / 2, 840, r);
          g.addColorStop(0, `rgba(5,7,10,${a})`);
          g.addColorStop(0.55, `rgba(5,7,10,${a * 0.8})`);
          g.addColorStop(1, 'rgba(5,7,10,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 840 - r, W, r * 2);
        }
        bigNum('6', W / 2, 880, 380, C.orange, { align: 'center', weight: 800 });
        disp('PENYEBAB', W / 2, 990, 78, C.paper, { align: 'center', weight: 800 });
        mono('UTAMA', W / 2, 1052, 30, C.orange, { align: 'center', ls: 8 });
        ctx.restore();
      }
      // one by one: six dots
      const o = span(t, tSatu - 0.1, B6 + 0.1, 0.3, 0.3);
      for (let i = 0; i < 6; i++) {
        const kk = rise(t, tSatu - 0.05 + i * 0.16, 0.3) * o;
        if (kk <= 0) continue;
        ctx.save();
        ctx.globalAlpha *= clamp(kk * 2.4);
        ctx.beginPath();
        ctx.arc(W / 2 - 125 + i * 50, 1128, 13, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? C.orange : 'rgba(233,230,220,0.32)';
        ctx.fill();
        ctx.restore();
      }
    }
    plate('BISA DIPERBAIKI SENDIRI', W / 2, 1296, rise(t, B6 + 0.15) * span(t, B6 + 0.15, END), { align: 'center', size: 44 });
    tag('DI RUMAH', W / 2, 1372, rise(t, tRumah - 0.2, 0.4) * span(t, tRumah - 0.2, END), { align: 'center', size: 28 });
  }

  return { draw, over };
}
