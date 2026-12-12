// Chapter 1 — the hook. A used phone stands on the shop's display riser next to its price tag and looks
// fine; the white test screen then shows what the tag does not tell, the seven checks line up, and the
// promise: a few minutes that prevent regret.
import { DIM } from './models.js';
import { DEFECT } from './set.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, P, at, draw3d, plate, tag, leader, badge, seven, MOVE } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const END = ch.end + 0.5;
  const tMulus = wt('c1s1', 'mulus');
  const tTapi = wt('c1s1', 'tapi');
  const tRusak = wt('c1s1', 'kerusakan');
  const tTidak = wt('c1s1', 'tidak');
  const tTujuh = wt('c1s2', 'tujuh');
  const tMenit = wt('c1s3', 'menit');
  const tSelamat = wt('c1s3', 'menyelamatkan');
  const NAMES = Array.from({ length: 7 }, (_, i) => tTujuh + i * 0.13);
  const WHITE = { mode: 'white', dead: 1, line: 1, yellow: 1, ghost: 1 };

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('pop', tMulus - 0.05, { gain: 0.5 });
  K.ev('error', tRusak - 0.05, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  for (const t0 of NAMES) K.ev('pop', t0 - 0.1, { gain: 0.45 });
  K.ev('pop', tMenit - 0.05, { gain: 0.5 });
  K.ev('chime', tSelamat - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0.3, 2.05, 0.1], yaw: -16, pitch: 9, dist: 15.2, fov: 30, blur: 0 }],
    [tTapi - 0.2, { look: [0.3, 2.05, 0.1], yaw: -10, pitch: 9, dist: 14.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // push in: the test screen shows what the tag does not tell
    [tTidak, { look: [0, 1.74, 0.1], yaw: -3, pitch: 7, dist: 12.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2, { look: [0, 1.74, 0.1], yaw: 0, pitch: 7, dist: 11.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [B2 + 1.5, { look: [0.1, 2.05, 0.1], yaw: 6, pitch: 8, dist: 14.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.1, 2.05, 0.1], yaw: 9, pitch: 8, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [0.1, 2.05, 0.1], yaw: 3, pitch: 8, dist: 13.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const px = (p) => P(p[0], p[1], p[2]);

  function draw(t) {
    ST.begin();
    ST.zone('hook');
    const p = ST.props();
    p.tag.visible = true;
    const k = prog(t, tRusak - 0.15, tTidak - 0.15);
    const back = prog(t, B2, B2 + 0.6);
    if (k <= 0 || back >= 1) ST.ui(p.phone, { mode: 'home' });
    else if (back > 0) ST.ui(p.phone, { mode: 'home', x: E.inOutCubic(back) }, WHITE);
    else if (k >= 1) ST.ui(p.phone, WHITE);
    else ST.ui(p.phone, { mode: 'reveal', k: E.inOutCubic(k) });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const ph = ST.props().phone;
    plate('TERLIHAT MULUS', W / 2, 392, rise(t, tMulus - 0.45) * span(t, tMulus - 0.45, tTapi - 0.05), { align: 'center', size: 44, fill: acc });
    tag('YANG TIDAK TERLIHAT', W / 2, 392, rise(t, tTapi, 0.4) * span(t, tTapi, B2), { align: 'center', size: 30 });
    if (t >= tRusak && t < B2 + 0.3) {
      const o = span(t, tRusak + 0.1, B2 + 0.1);
      const a = px(at(ph, DEFECT.dead[0], DEFECT.dead[1], DIM.d / 2));
      leader('TITIK MATI', a.x, a.y, 200, a.y - 70, C.red, rise(t, tRusak + 0.25, 0.45) * o, { size: 26 });
      const b = px(at(ph, DEFECT.line[0], DEFECT.line[1], DIM.d / 2));
      leader('GARIS', b.x, b.y, 870, b.y - 70, C.red, rise(t, tRusak + 0.55, 0.45) * o, { size: 26 });
      const c = px(at(ph, DEFECT.yellow[0], DEFECT.yellow[1], DIM.d / 2));
      leader('BERCAK KUNING', c.x, c.y, 210, c.y - 70, C.amber, rise(t, tRusak + 0.85, 0.45) * o, { size: 26 });
    }
    if (t >= B2 && t < B3 + 0.3) {
      const o = span(t, B2 + 0.2, B3 + 0.1);
      plate('7 HAL YANG WAJIB DICEK', W / 2, 392, rise(t, tTujuh - 0.35) * o, { align: 'center', size: 44, fill: acc });
      seven(t, NAMES.map((_, i) => tTujuh + i * 0.13), { k: o });
    }
    if (t >= B3) {
      const o1 = span(t, tMenit - 0.4, tSelamat - 0.3);
      plate('HANYA BEBERAPA MENIT', W / 2, 392, rise(t, tMenit - 0.4) * o1, { align: 'center', size: 44, fill: acc });
      badge('clock', W / 2, 500, 46, rise(t, tMenit - 0.3, 0.45) * o1, acc);
      const o2 = span(t, tSelamat - 0.3, END);
      plate('HINDARI PENYESALAN', W / 2, 392, rise(t, tSelamat - 0.3) * o2, { align: 'center', size: 44, fill: acc });
      badge('shield', W / 2, 500, 46, rise(t, tSelamat - 0.2, 0.45) * o2, C.green);
    }
  }

  return { draw, over };
}
