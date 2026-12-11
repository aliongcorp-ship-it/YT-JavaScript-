// Chapter 2 — cable and adapter. A cable breaks where it bends, right behind the plug, and nobody
// sees it; a second cable proves it. Then the adapter: 5 W is too small for a phone in use.
import { DIM } from './models.js';

export function c2(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, rise, span, rig, P, at, draw3d, plate, tag, leader, stamp, ok, pulse, bigNum, disp, mono, card, rr, MOVE } = K;
  const ch = CH.c2;
  const Z = ST.cable;
  const B1 = s0('c2s1') - 0.3;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const B5 = s0('c2s5') - 0.3;
  const B6 = s0('c2s6') - 0.35;
  const B7 = s0('c2s7') - 0.35;
  const END = ch.end + 0.5;
  const tKabel = wt('c2s1', 'kabel');
  const tKonektor = wt('c2s2', 'konektor');
  const tLuar = wt('c2s2', 'luar');
  const tCoba = wt('c2s3', 'coba');
  const tBagus = wt('c2s3', 'bagus');
  const tAdaptor = wt('c2s4', 'adaptornya');
  const tLima = wt('c2s5', '5 W');
  const tLambat = wt('c2s5', 'lambat');
  const tBoros = wt('c2s6', 'boros');
  const tMasuk = wt('c2s6', 'masuk');
  const tSesuai = wt('c2s7', 'sesuai');

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  K.ev('pop', tKabel - 0.05, { gain: 0.6 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('error', tKonektor - 0.05, { gain: 0.55 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('ding', tBagus - 0.05, { gain: 0.6 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tAdaptor - 0.05, { gain: 0.6 });
  K.ev('thud', tLima + 0.25, { gain: 0.6 });
  K.ev('error', tLambat - 0.05, { gain: 0.5 });
  K.ev('whoosh', B6 + 0.05, { gain: 0.5 });
  K.ev('tick', tBoros - 0.05, { gain: 0.6 });
  K.ev('whoosh', B7 + 0.05, { gain: 0.5 });
  K.ev('chime', tSesuai - 0.05, { gain: 0.6 });

  // ---------------------------------------------------------------- cameras
  const FR = [Z.fray.position.x, 0.06, Z.fray.position.z];
  const cam = rig([
    [B1, { look: [0.1, 0.5, 0.4], yaw: -8, pitch: 30, dist: 14.6, fov: 30, blur: 0 }],
    [B2, { look: [0.1, 0.5, 0.4], yaw: -3, pitch: 29, dist: 14.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // the break behind the plug
    [B2 + 1.1, { look: [FR[0] - 0.3, 0.3, FR[2]], yaw: -26, pitch: 30, dist: 5.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [FR[0] - 0.3, 0.3, FR[2]], yaw: -18, pitch: 29, dist: 5.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // the second cable on the phone
    [B3 + 1.1, { look: [1.2, 0.35, -0.9], yaw: 6, pitch: 46, dist: 9.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [1.2, 0.35, -0.9], yaw: 10, pitch: 45, dist: 9.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // the two adapters
    [B4 + 1.0, { look: [-0.7, 0.6, -1.2], yaw: -12, pitch: 26, dist: 8.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B6, { look: [-0.7, 0.6, -1.2], yaw: -6, pitch: 25, dist: 8.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the phone in use while it charges
    [B6 + 1.0, { look: [1.25, 0.35, -1.3], yaw: 12, pitch: 44, dist: 8.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B7, { look: [1.25, 0.35, -1.3], yaw: 16, pitch: 43, dist: 8.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the adapter that fits
    [B7 + 1.0, { look: [-0.2, 0.65, -2.2], yaw: 14, pitch: 24, dist: 6.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [-0.2, 0.65, -2.2], yaw: 8, pitch: 23, dist: 6.4, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('cable');
    if (t < B3 + 0.55) ST.ui(Z.phone, { off: true });
    else if (t < B6 + 0.4) ST.ui(Z.phone, { mode: 'battery', pct: 13, bolt: '#7fd1a8', title: 'MENGISI', titleColor: '#7fd1a8', sub: 'KABEL LAIN' });
    else ST.ui(Z.phone, { mode: 'battery', pct: 14, bolt: '#7fd1a8', title: 'DIPAKAI', titleColor: '#e9b44c', sub: 'LAYAR MENYALA' });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  // zone-local point -> pixel; a point that at() already turned into a world position goes through pw()
  const px = (p) => ST.pt(p[0], p[1], p[2]);
  const pw = (p) => P(p[0], p[1], p[2]);
  /** Two bars: what the adapter gives, what the phone uses. */
  const wattBars = (t, k) => {
    if (k <= 0) return;
    const x0 = 130;
    const y0 = 1130;
    const w = 820;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    card(x0, y0, w, 236, 1, { fill: C.panel, accent: C.orange });
    disp('DIPAKAI SAMBIL DICAS', x0 + 36, y0 + 56, 32, C.paper, { weight: 800 });
    [['MASUK', 5, C.blue, B6 + 0.55], ['KELUAR', 7, C.red, tBoros - 0.2]].forEach(([lab, v, col, t0], i) => {
      const y = y0 + 116 + i * 62;
      mono(lab, x0 + 36, y + 9, 24, C.dim, { ls: 2 });
      const bw = (w - 330) * (v / 8) * E.outCubic(prog(t, t0, t0 + 0.6));
      ctx.fillStyle = 'rgba(233,230,220,0.12)';
      rr(ctx, x0 + 180, y - 17, (w - 330) * (8 / 8), 34, 9);
      ctx.fill();
      ctx.fillStyle = col;
      rr(ctx, x0 + 180, y - 17, Math.max(8, bw), 34, 9);
      ctx.fill();
      disp(v + ' W', x0 + w - 36, y + 12, 34, C.paper, { align: 'right', weight: 800 });
    });
    ctx.restore();
  };

  function over(t) {
    const acc = ch.accent;
    plate('PENYEBAB 1', W / 2, 392, rise(t, tKabel - 0.15) * span(t, tKabel - 0.15, B2 + 0.1), { align: 'center', size: 44, fill: acc });
    if (t >= B2 && t < B3 + 0.5) {
      const a = px(FR);
      const o = span(t, B2 + 0.9, B3 + 0.2);
      leader('RUSAK DI DEKAT KONEKTOR', a.x, a.y, a.x - 40, a.y - 210, C.red, rise(t, tKonektor - 0.2, 0.5) * o, { sub: 'TANPA TERLIHAT DARI LUAR', size: 30 });
      pulse(a.x, a.y, t, tKonektor, C.red, { r0: 16, r1: 150 });
    }
    if (t >= B3 && t < B4 + 0.5) {
      const o = span(t, B3 + 0.9, B4 + 0.2);
      plate('COBA KABEL LAIN', W / 2, 392, rise(t, tCoba - 0.15) * o, { align: 'center', size: 44, fill: acc });
      const a = px(Z.cabB.userData.point(0.8));
      leader('MASIH BAGUS', a.x, a.y, a.x - 300, a.y - 110, C.green, rise(t, tBagus - 0.15, 0.45) * o);
      const s = pw(at(Z.phone, 0, 0.1, DIM.d / 2));
      ok(s.x + 150, s.y - 30, 38, rise(t, tBagus + 0.1, 0.4) * o);
    }
    if (t >= B4 && t < B6 + 0.4) {
      const o = span(t, B4 + 0.8, B6 + 0.2);
      plate('CEK ADAPTOR', W / 2, 392, rise(t, tAdaptor - 0.2) * span(t, tAdaptor - 0.2, B5 + 0.1), { align: 'center', size: 44, fill: acc });
      // 5 W: very slow
      const a = pw(at(Z.ad5, 0.05, 0.32, 0.22));
      leader('DAYA KECIL', a.x, a.y, a.x + 150, a.y - 260, acc, rise(t, tLima - 0.2, 0.45) * o, { sub: '5 W' });
      const c = px(Z.cabB.userData.point(0.5));
      stamp('LAMBAT', c.x + 40, c.y + 40, 80, C.red, rise(t, tLambat - 0.1, 0.35) * o);
    }
    if (t >= B6 && t < B7 + 0.5) wattBars(t, span(t, B6 + 0.7, B7 + 0.2));
    if (t >= B7) {
      const o = span(t, B7 + 0.8, END);
      const a = pw(at(Z.ad30, 0.1, 0.37, 0.22));
      plate('SESUAI KEBUTUHAN', W / 2, 392, rise(t, tSesuai - 0.2) * o, { align: 'center', size: 44, fill: C.green });
      leader('30 W', a.x, a.y, a.x + 190, a.y + 250, C.green, rise(t, tSesuai - 0.1, 0.45) * o, { sub: 'ADAPTOR YANG TEPAT' });
      ok(a.x + 250, a.y - 150, 40, rise(t, tSesuai + 0.15, 0.4) * o);
    }
  }

  return { draw, over };
}
