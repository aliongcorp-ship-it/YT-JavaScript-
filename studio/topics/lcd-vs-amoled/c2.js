// Chapter 2 — LCD. The layers of an LCD are pulled apart: a backlight that never goes out, the liquid
// crystal that turns the light on and off, the colour filter and the front glass. The light travels
// through them to the eye. Closed again, the panel shows black as a dark grey, because the lamp is
// still on behind it; a picture that stays leaves nothing behind, and the light does not flicker.
import { buildCoins } from './stage.js';

export function c2(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, rig, P, at, draw3d, plate, tag, leader, ok, mono, disp, card, sprite, face, MOVE } = K;
  const ch = CH.c2;
  const S = ST.stack;
  const U = S.userData;
  const acc = ch.accent;
  const B1 = s0('c2s1') - 0.3;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.4;
  const B5 = s0('c2s5') - 0.35;
  const B6 = s0('c2s6') - 0.35;
  const END = ch.end + 0.5;
  const tLcd = wt('c2s1', 'LCD');
  const tLiquid = wt('c2s1', 'liquid');
  const tKristal = wt('c2s1', 'kristal');
  const tLampu = wt('c2s2', 'lampu');
  const tTerus = wt('c2s2', 'terus');
  const tCahaya = wt('c2s3', 'Cahaya');
  const tKC = wt('c2s3', 'kristal');
  const tFilter = wt('c2s3', 'filter');
  const tMata = wt('c2s3', 'mata');
  const tSelalu = wt('c2s4', 'selalu');
  const tHitam = wt('c2s4', 'hitam');
  const tAbu = wt('c2s4', 'abu-abu');
  const tDiam = wt('c2s5', 'diam');
  const tBayangan = wt('c2s5', 'bayangan');
  const tStabil = wt('c2s5', 'stabil');
  const tKedip = wt('c2s5', 'kedipan');
  const tMurah = wt('c2s6', 'murah');

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  K.ev('pop', tLcd - 0.05, { gain: 0.5 });
  K.ev('pop', tLiquid - 0.05, { gain: 0.5 });
  K.ev('pop', tKristal - 0.05, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('ding', tLampu - 0.1, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('tick', tKC - 0.05, { gain: 0.5 });
  K.ev('tick', tFilter - 0.05, { gain: 0.5 });
  K.ev('pop', tMata - 0.1, { gain: 0.6 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('error', tHitam - 0.05, { gain: 0.45 });
  K.ev('thud', tAbu + 0.1, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('ding', tBayangan - 0.05, { gain: 0.5 });
  K.ev('pop', tStabil - 0.05, { gain: 0.5 });
  K.ev('whoosh', B6 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 3; i++) K.ev('tick', tMurah - 1.15 + i * 0.3, { gain: 0.5 });
  K.ev('chime', tMurah + 0.3, { gain: 0.5 });

  // the eye sits at the front left, where the light leaves the glass
  const EYE = [-0.9, U.yc, 3.5];
  const coins = buildCoins(3);
  coins.position.set(0.62, 0.14, 1.3);
  ST.Z.lcd.add(coins);

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0, 1.65, 0.15], yaw: -22, pitch: 9, dist: 15.4, fov: 30, blur: 0 }],
    [B2, { look: [0, 1.65, 0.15], yaw: -17, pitch: 8, dist: 15.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // the layers part
    [B2 + 1.5, { look: [0, 1.7, 0.8], yaw: -40, pitch: 9, dist: 15.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0, 1.7, 0.8], yaw: -44, pitch: 9, dist: 15.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // from the side: the light travels through the layers to the eye
    [B3 + 1.6, { look: [0, 1.8, 1.7], yaw: -84, pitch: 8, dist: 16.5, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4 - 0.2, { look: [0, 1.8, 1.7], yaw: -81, pitch: 8, dist: 16.3, fov: 30, blur: 0, ease: MOVE.drift }],
    // closed again, straight on: what black looks like
    [B4 + 1.3, { look: [0, 1.65, 0.1], yaw: -9, pitch: 6, dist: 15.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0, 1.65, 0.1], yaw: -3, pitch: 6, dist: 14.7, fov: 30, blur: 0, ease: MOVE.drift }],
    [B6, { look: [0, 1.65, 0.1], yaw: 5, pitch: 6, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B6 + 1.2, { look: [0.35, 1.6, 0.5], yaw: 12, pitch: 13, dist: 15.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.35, 1.6, 0.5], yaw: 16, pitch: 13, dist: 14.6, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const BEAM = [-0.9, 0, 0.9];
  const TINT = [
    [1.0, 0.22, 0.16],
    [0.2, 1.0, 0.3],
    [0.26, 0.42, 1.0],
  ];
  /** Light on its way: white from the backlight, coloured once it has passed the colour filter. */
  function beams(t) {
    const k = span(t, tCahaya - 0.15, B4 - 0.3, 0.4, 0.35);
    if (k <= 0) return [];
    const out = [];
    const zc = U.z('cf');
    const zg = U.z('glass');
    const z1 = EYE[2] - U.gap * 3 - 0.42;
    const N = 15;
    for (let b = 0; b < 3; b++)
      for (let i = 0; i < N; i++) {
        const u = (t * 0.4 + i / N + b * 0.37) % 1;
        const z = 0.08 + u * (z1 - 0.08);
        const past = z > zc;
        const col = past ? TINT[(i + b) % 3] : [0.92, 0.96, 1.0];
        // the three beams meet in the eye
        const conv = z > zg ? E.inOutCubic(prog(z, zg, z1)) : 0;
        out.push(sprite([EYE[0], U.yc + BEAM[b] * (1 - conv), z], 0.085, col, 0.85 * k, true));
      }
    return out;
  }

  function draw(t) {
    ST.begin();
    ST.zone('lcd');
    // the layers open for the mechanism and close again for the black-level demonstration
    const k = t < B4 - 0.1 ? E.inOutCubic(prog(t, B2 + 0.15, B2 + 1.35)) : 1 - E.inOutCubic(prog(t, B4 - 0.1, B4 + 1.0));
    U.set(k);
    U.setLight(t < tLampu - 0.25 ? 0.1 : 0.1 + 0.9 * E.outCubic(prog(t, tLampu - 0.25, tLampu + 0.3)));
    if (t < B4 + 0.45) ST.stackUi(S, { mode: 'photo', lift: 0.55 });
    else if (t < B5 + 0.1) ST.stackUi(S, { mode: 'black', lift: 0.75 });
    else {
      // the clock runs while the picture stays
      const mins = 21 * 60 + 14 + Math.round(150 * prog(t, B5 + 0.2, B5 + 3.4));
      ST.stackUi(S, { mode: 'static', lift: 0.55, clock: `${String(Math.floor(mins / 60)).padStart(2, '0')}.${String(mins % 60).padStart(2, '0')}` });
    }
    // the eye flies in for the light path and leaves before the camera comes round
    const ek = E.outCubic(prog(t, tMata - 1.0, tMata - 0.3)) * (1 - E.inCubic(prog(t, B4 - 0.8, B4 - 0.35)));
    ST.eye.visible = ek > 0.01;
    if (ST.eye.visible) {
      ST.eye.position.set(EYE[0], EYE[1], EYE[2] + (1 - ek) * 1.6);
      ST.eye.scale.setScalar(0.35 + 0.65 * ek);
      face(ST.eye, [EYE[0], EYE[1], U.z('glass')]);
    }
    coins.userData.drop(3 * prog(t, tMurah - 1.25, tMurah - 0.35));
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites: beams(t) }));
  }

  const px = (p) => P(p[0], p[1], p[2]);

  /** Brightness over time: a flat line. */
  const steady = (t, k) => {
    if (k <= 0) return;
    const x0 = 24;
    const y0 = 700;
    const w = 214;
    const h = 150;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    card(x0, y0, w, h, 1, { fill: C.panel, accent: C.green });
    mono('KECERAHAN', x0 + 26, y0 + 42, 20, C.dim, { ls: 2 });
    ctx.strokeStyle = 'rgba(236,234,227,0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 + 26, y0 + 108);
    ctx.lineTo(x0 + w - 26, y0 + 108);
    ctx.stroke();
    ctx.strokeStyle = C.green;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0 + 26, y0 + 108);
    ctx.lineTo(x0 + 26 + (w - 52) * E.outCubic(prog(t, tStabil - 0.2, tStabil + 0.7)), y0 + 108);
    ctx.stroke();
    disp('STABIL', x0 + 26, y0 + 80, 28, C.paper, { weight: 800 });
    ctx.restore();
  };

  function over(t) {
    plate('LCD', W / 2, 392, rise(t, tLcd - 0.1) * span(t, tLcd - 0.1, tLiquid - 0.25), { align: 'center', size: 52, fill: acc });
    plate('LIQUID CRYSTAL DISPLAY', W / 2, 392, rise(t, tLiquid - 0.2) * span(t, tLiquid - 0.2, tKristal - 0.2), { align: 'center', size: 44, fill: acc });
    plate('LAYAR KRISTAL CAIR', W / 2, 392, rise(t, tKristal - 0.15) * span(t, tKristal - 0.15, B2 + 0.1), { align: 'center', size: 44, fill: acc });
    if (t >= B2 && t < B3 + 0.6) {
      const o = span(t, tLampu - 0.3, B3 + 0.4);
      const a = px(at(U.L.back, -0.6, 1.2, 0.01));
      leader('LAMPU LATAR', a.x, a.y, a.x + 60, 424, acc, rise(t, tLampu - 0.2, 0.45) * o, { sub: t >= tTerus - 0.2 ? 'TERUS MENYALA' : ' ' });
    }
    if (t >= B3 && t < B4 + 0.4) {
      const o = span(t, B3 + 1.2, B4 - 0.15);
      const top = (g) => px(at(g, -1.05, 1.72, 0));
      const b = top(U.L.back);
      const l = top(U.L.lc);
      const f = top(U.L.cf);
      const e = px(at(ST.eye, 0, 0.42, 0));
      leader('LAMPU LATAR', b.x, b.y, b.x + 60, 446, acc, rise(t, B3 + 1.3, 0.45) * o, { size: 28 });
      leader('KRISTAL CAIR', l.x, l.y, l.x + 40, 528, C.paper, rise(t, tKC - 0.15, 0.45) * o, { size: 28 });
      leader('FILTER WARNA', f.x, f.y, f.x + 60, 446, C.green, rise(t, tFilter - 0.15, 0.45) * o, { size: 28 });
      leader('MATA KAMU', e.x, e.y, e.x - 10, 528, C.orange, rise(t, tMata - 0.15, 0.45) * o, { size: 28 });
    }
    if (t >= B4 && t < B5 + 0.3) {
      const o = span(t, B4 + 1.0, B5 + 0.1);
      plate('LAMPU TETAP MENYALA', W / 2, 392, rise(t, tSelalu - 0.3) * span(t, tSelalu - 0.3, tHitam - 0.2), { align: 'center', size: 44, fill: acc });
      plate('HITAM TIDAK PERNAH PEKAT', W / 2, 392, rise(t, tHitam - 0.15) * span(t, tHitam - 0.15, tAbu - 0.2), { align: 'center', size: 40, fill: acc });
      plate('MELALINKAN ABU-ABU GELAP', W / 2, 392, rise(t, tAbu - 0.15) * span(t, tAbu - 0.15, B5), { align: 'center', size: 40, fill: acc });
      const a = px(at(U.L.glass, 0.3, 0.2, 0.01));
      leader('HITAM LCD', a.x, a.y, a.x + 350, a.y - 70, acc, rise(t, tHitam - 0.2, 0.45) * o, { sub: 'ABU-ABU GELAP' });
    }
    if (t >= B5 && t < B6 + 0.3) {
      const o = span(t, B5 + 0.5, B6 + 0.1);
      plate('GAMBAR DIAM', W / 2, 392, rise(t, tDiam - 0.3) * span(t, tDiam - 0.3, B6), { align: 'center', size: 44, fill: acc });
      const c = px(at(U.L.glass, -0.72, 0.78, 0.01));
      leader('JAM BERJALAN', c.x, c.y, 170, c.y - 30, acc, rise(t, B5 + 0.7, 0.45) * o, { sub: 'GAMBAR TETAP' });
      const r = px(at(U.L.glass, 0.72, 0.78, 0.01));
      ok(r.x + 110, r.y + 20, 42, rise(t, tBayangan - 0.1, 0.4) * o);
      tag('TANPA BURN-IN', r.x + 110, r.y + 100, rise(t, tBayangan + 0.1, 0.4) * o, { align: 'center', size: 22 });
      steady(t, rise(t, tStabil - 0.2, 0.45) * o);
      tag('TANPA KEDIPAN', 131, 900, rise(t, tKedip - 0.1, 0.4) * o, { align: 'center', size: 22 });
    }
    if (t >= B6) {
      const o = span(t, B6 + 0.8, END);
      plate('LEBIH MURAH', W / 2, 392, rise(t, tMurah - 0.25) * o, { align: 'center', size: 44, fill: C.green });
      const a = px([0.62 + ST.Z.lcd.position.x, 0.42, 1.3]);
      tag('HARGA LEBIH RENDAH', a.x + 190, a.y - 110, rise(t, tMurah + 0.1, 0.4) * o, { align: 'center', size: 22 });
    }
  }

  return { draw, over };
}
