// Chapter 2 — the causes. Macro on the camera island: a fingerprint and dust on the glass scatter
// the light. Then the phone turns round: the autofocus hunts, the vase comes too close, the light
// goes down and the focus lands on the wall behind them. In the dark the ISO climbs and the picture
// fills with speckles. Digital zoom only crops: the picture turns into blocks. And scratches, or a
// cheap lens protector, keep the photo blurry all the time.
import { POS, ISLAND } from './set.js';
import { DIM, AT } from './models.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, kf, draw3d, plate, badge, sprite, MOVE } = K;
  const ch = CH.c2;
  const acc = ch.accent;
  const B1 = s0('c2s1') - 0.35;
  const B2 = s0('c2s2') - 0.35;
  const B3 = s0('c2s3') - 0.35;
  const B4 = s0('c2s4') - 0.35;
  const B5 = s0('c2s5') - 0.35;
  const END = ch.end + 0.5;
  const tKotor = wt('c2s1', 'kotor');
  const tSidik = wt('c2s1', 'sidik');
  const tCahaya = wt('c2s1', 'menyebarkan');
  const tFoto = wt('c2s1', 'foto');
  const tOtomatis = wt('c2s2', 'otomatis');
  const tJarak = wt('c2s2', 'jarak');
  const tGelap = wt('c2s2', 'gelap');
  const tMeleset = wt('c2s2', 'meleset');
  const tKurang = wt('c2s3', 'kurang');
  const tISO = wt('c2s3', 'menaikkan');
  const tBintik = wt('c2s3', 'bintik');
  const tZoom = wt('c2s4', 'zoom');
  const tPotong = wt('c2s4', 'memotong');
  const tDetail = wt('c2s4', 'detailnya');
  const tGores = wt('c2s5', 'goresan');
  const tPelindung = wt('c2s5', 'pelindung');
  const tBuram = wt('c2s5', 'buram');

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tKotor - 0.1, { gain: 0.45 });
  K.ev('tick', tSidik + 0.1, { gain: 0.4 });
  K.ev('error', tFoto + 0.1, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('tick', tOtomatis - 0.2, { gain: 0.45 });
  K.ev('error', tJarak + 0.2, { gain: 0.4 });
  K.ev('error', tGelap + 0.2, { gain: 0.4 });
  K.ev('error', tMeleset + 0.1, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('error', tBintik - 0.1, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('keypop', tZoom + 0.2, { gain: 0.45 });
  K.ev('keypop', tZoom + 0.8, { gain: 0.45 });
  K.ev('error', tDetail - 0.05, { gain: 0.45 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('click', tPelindung + 0.3, { gain: 0.45 });
  K.ev('error', tBuram + 0.1, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [ISLAND[0] + 0.04, ISLAND[1] - 0.02, ISLAND[2]], yaw: -22, pitch: 5, dist: 3.3, fov: 30, blur: 2.2, focus: ISLAND }],
    [tCahaya, { look: ISLAND, yaw: -12, pitch: 4, dist: 2.8, fov: 30, blur: 2.2, focus: ISLAND, ease: MOVE.glide }],
    [B2, { look: ISLAND, yaw: -5, pitch: 4, dist: 2.6, fov: 30, blur: 2.2, focus: ISLAND, ease: MOVE.drift }],
    // the phone turns round: autofocus, too close, too dark, focus missed
    [B2 + 1.4, { look: [0.55, 1.5, 0.4], yaw: -16, pitch: 8, dist: 12.4, fov: 30, blur: 1.3, focus: [0, 1.6, 0.1], ease: MOVE.glide }],
    [B3, { look: [0.55, 1.5, 0.4], yaw: -10, pitch: 8, dist: 12.0, fov: 30, blur: 1.3, focus: [0, 1.6, 0.1], ease: MOVE.drift }],
    // the light goes down
    [B3 + 1.3, { look: [0.05, 1.62, 0.2], yaw: -6, pitch: 7, dist: 10.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.05, 1.62, 0.2], yaw: -2, pitch: 7, dist: 9.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // digital zoom
    [B4 + 1.3, { look: [0.02, 1.6, 0.2], yaw: 4, pitch: 6, dist: 9.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0.02, 1.6, 0.2], yaw: 7, pitch: 6, dist: 8.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // scratches and the cheap protector
    [B5 + 1.4, { look: ISLAND, yaw: -14, pitch: 4, dist: 2.9, fov: 30, blur: 2.2, focus: ISLAND, ease: MOVE.push }],
    [END, { look: ISLAND, yaw: 6, pitch: 4, dist: 2.6, fov: 30, blur: 2.2, focus: ISLAND, ease: MOVE.drift }],
  ]);

  // dust that drifts in front of the lens in the macro shots
  const DUST = Array.from({ length: 22 }, (_, i) => {
    const a = i * 2.399;
    return { x: ISLAND[0] + Math.cos(a) * (0.22 + (i % 6) * 0.11), y: ISLAND[1] - 0.36 + ((i * 37) % 13) * 0.06, z: ISLAND[2] + 0.12 + ((i * 53) % 7) * 0.1, r: 0.007 + (i % 4) * 0.005, ph: i * 1.7 };
  });

  function draw(t) {
    ST.begin();
    ST.zone('cause');
    const p = ST.props();
    const ph = p.phone;
    const c = cam(t);
    const yaw = Math.atan2(c.pos[0] - c.target[0], c.pos[2] - c.target[2]);
    // the phone has its back to us in the two macro shots
    const back = 1 - E.inOutCubic(prog(t, B2, B2 + 1.1)) + E.inOutCubic(prog(t, B5, B5 + 1.1));
    p.mount.rotation.y = back * (Math.PI + yaw * 0.7);
    // ---- the light: the studio goes dark when the object is too dark, and stays dark for the next sentence
    ST.dim = kf(t, [
      [tGelap - 0.2, 0],
      [tGelap + 0.5, 0.7],
      [B3 + 0.8, 0.9],
      [B4 - 0.2, 0.9],
      [B4 + 0.6, 0],
    ]);
    // ---- the vase comes too close, then goes back
    const near = E.inOutCubic(prog(t, tJarak - 0.1, tJarak + 0.8)) * (1 - E.inOutCubic(prog(t, B3 - 0.2, B3 + 0.6)));
    p.vase.visible = true;
    p.vase.position.set(POS.vase[0] - 0.55 * near, 0, POS.vase[2] - 0.4 * near);
    // ---- the lens: smudge first, scratches and the protector at the end
    const inA = t < B2 + 0.5;
    p.lens.smudge.userData.set(inA ? 1 : 0);
    p.lens.scratch.userData.set(t > B5 + 0.3 ? E.outCubic(prog(t, B5 + 0.3, B5 + 1.0)) : 0);
    const pr = p.lens.protector;
    if (t > tPelindung - 0.4) {
      const k = E.outCubic(prog(t, tPelindung - 0.4, tPelindung + 0.3));
      pr.visible = true;
      pr.position.set(AT.cam[0] + (1 - k) * 0.8, AT.cam[1] + (1 - k) * 0.12, -DIM.d / 2 - 0.046 - (1 - k) * 0.14);
    }
    // ---- the screen
    const HUNT = { mode: 'view', blur: 0.25 + 0.35 * Math.abs(Math.sin(t * 2.6)), fk: 1, sx: 180, sy: 300, ph: t };
    const NEAR = { mode: 'view', blur: 0.92, fk: 1, sx: 180, sy: 300, ph: t };
    const DARKV = { mode: 'view', blur: 0.92, dark: 0.62, fk: 1, sx: 180, sy: 300, ph: t };
    const MISS = { mode: 'view', blur: 0.8, dark: 0.3, fk: 2, sx: 268, sy: 150 };
    const isoK = E.inOutCubic(prog(t, tISO - 0.2, tBintik));
    const ISO = { mode: 'view', dark: 0.72, noise: 0.25 + 0.75 * isoK, seed: Math.floor(t * 30), iso: Math.round(lerp(400, 6400, isoK) / 100) * 100, fk: 1, sx: 180, sy: 300, ph: t };
    const zk = E.inOutCubic(prog(t, tZoom + 0.2, tPotong + 0.3));
    const ZOOM = { mode: 'view', zoom: 1 + 4 * zk, pix: E.inOutCubic(prog(t, tPotong - 0.4, tDetail)), fx: 0.5, fy: 0.38, crop: zk < 0.999 ? zk : 0, cropA: 1 - E.inOutCubic(prog(t, tPotong + 0.2, tPotong + 0.6)), sx: 180, sy: 300, zi: zk < 0.3 ? 1 : zk < 0.7 ? 2 : 3 };
    ST.screens(ph, t, [[B2 + 1.0, HUNT], [tJarak, NEAR], [tGelap, DARKV], [tMeleset, MISS], [B3 + 0.2, ISO], [B4 + 0.2, ZOOM]], null, 0.3);
    // ---- the focus of the camera itself: it hunts between the phone and the vase, then lands on the wall
    if (t > B2 + 0.9 && t < B3 + 0.9) {
      const hunt = 0.5 + 0.5 * Math.sin(t * 3.1) * Math.sin(t * 1.3 + 0.7);
      const far = E.inOutCubic(prog(t, tMeleset - 0.2, tMeleset + 0.5)) * (1 - E.inOutCubic(prog(t, B3 - 0.1, B3 + 0.8)));
      K.focusOn(c, ST.world([lerp(0, 1.5, hunt) * (1 - far), 1.6, lerp(lerp(0.1, 0.85, hunt), -3.4, far)]));
    }
    // ---- particles: dust in the macro shots, a glow where the light scatters on the smudge
    const sprites = [];
    if (t < B2 + 0.4 || t > B5 + 0.8) sprites.push(...DUST.map((m) => sprite([m.x + Math.sin(t * 0.5 + m.ph) * 0.05, m.y + Math.cos(t * 0.4 + m.ph) * 0.04, m.z], m.r, [1, 0.9, 0.7], 0.55, true)));
    if (t < B2) {
      const glow = E.inOutCubic(prog(t, tCahaya - 0.2, tCahaya + 0.5)) * (0.75 + 0.25 * Math.sin(t * 2.2));
      if (glow > 0.01) sprites.push(sprite([ISLAND[0], ISLAND[1], ISLAND[2] + 0.03], 0.34, [1, 0.9, 0.72], 0.2 * glow, true));
    }
    draw3d(ST.root, ST.cam(c), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => plate(str, W / 2, 392, rise(t, a) * span(t, a, b), { align: 'center', size: 44, fill: acc, ...o });
    const Bd = (name, a, b, color = acc) => badge(name, W / 2, 500, 40, rise(t, a + 0.1, 0.45) * span(t, a, b), color);
    // a dirty lens
    P('LENSA KOTOR', B1 + 0.3, tSidik - 0.2);
    P('SIDIK JARI DAN DEBU', tSidik - 0.1, tCahaya - 0.2);
    Bd('finger', tSidik - 0.1, tCahaya - 0.2);
    P('MENYEBARKAN CAHAYA', tCahaya - 0.1, tFoto - 0.2);
    Bd('sun', tCahaya - 0.1, tFoto - 0.2);
    P('FOTO TERLIHAT KABUR', tFoto - 0.1, B2 + 0.1, { fill: C.red });
    Bd('eye', tFoto - 0.1, B2 + 0.1, C.red);
    // focus
    P('FOKUS OTOMATIS', B2 + 0.9, tJarak - 0.2);
    Bd('search', B2 + 0.9, tJarak - 0.2);
    P('JARAK TERLALU DEKAT', tJarak - 0.1, tGelap - 0.2);
    P('OBJEK TERLALU GELAP', tGelap - 0.1, tMeleset - 0.2);
    Bd('moon', tGelap - 0.1, tMeleset - 0.2);
    P('FOKUS MELESET', tMeleset - 0.1, B3 + 0.1, { fill: C.red });
    Bd('cross', tMeleset - 0.1, B3 + 0.1, C.red);
    // light
    P('CAHAYA KURANG', B3 + 0.5, tISO - 0.2);
    Bd('moon', B3 + 0.5, tISO - 0.2);
    P('KEPEKAAN CAHAYA NAIK', tISO - 0.1, tBintik - 0.2);
    Bd('speed', tISO - 0.1, tBintik - 0.2);
    P('PENUH BINTIK', tBintik - 0.1, B4 + 0.1, { fill: C.red });
    Bd('grid', tBintik - 0.1, B4 + 0.1, C.red);
    // digital zoom
    P('ZOOM DIGITAL', B4 + 0.5, tPotong - 0.2);
    Bd('search', B4 + 0.5, tPotong - 0.2);
    P('HANYA MEMOTONG', tPotong - 0.1, tDetail - 0.2);
    Bd('grid', tPotong - 0.1, tDetail - 0.2);
    P('DETAIL HILANG', tDetail - 0.1, B5 + 0.1, { fill: C.red });
    Bd('cross', tDetail - 0.1, B5 + 0.1, C.red);
    // scratches
    P('GORESCAN PADA LENSA', B5 + 0.6, tPelindung - 0.2);
    Bd('crack', B5 + 0.6, tPelindung - 0.2);
    P('KACA PELINDUNG KURANG BAGUS', tPelindung - 0.1, tBuram - 0.2, { size: 36 });
    Bd('shield', tPelindung - 0.1, tBuram - 0.2);
    P('BURAM TERUS-MENERUS', tBuram - 0.1, END, { fill: C.red });
    Bd('eye', tBuram - 0.1, END, C.red);
  }

  return { draw, over };
}
