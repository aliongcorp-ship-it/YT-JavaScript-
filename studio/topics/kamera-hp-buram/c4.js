// Chapter 4 — the next steps. Step 4: the zoom pill on the screen runs up to 5x and the picture
// breaks into blocks; with the loupe (optical) it stays sharp, and the vase comes closer instead.
// Step 5: the phone leaves the stand in one hand and shakes; the second hand, a wall to lean on
// and finally the tripod make it steady, then the optical stabilisation is switched on.
// Step 6: macro on the camera island, the hazy protector is lifted off and the print turns sharp.
import { ISLAND, stepCap } from './set.js';
import { DIM, AT } from './models.js';
import { SEAT } from './stage.js';
import { THREE } from '../../web/engine/pro3d.js';
import { cv, seeded } from './geo.js';
import { rslab } from './props.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, kf, rise, span, rig, draw3d, plate, badge, ban, kicker, sprite, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const B1 = s0('c4s1') - 0.35;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const END = ch.end + 0.5;
  const tHindari = wt('c4s1', 'hindari');
  const tZoom = wt('c4s1', 'zoom', 0);
  const tDigital = wt('c4s1', 'digital');
  const tPakai = wt('c4s1', 'pakai');
  const tOptik = wt('c4s1', 'optik');
  const tLebih = wt('c4s1', 'lebih');
  const tMendekat = wt('c4s1', 'mendekat');
  const tPegang = wt('c4s2', 'pegang');
  const tDua = wt('c4s2', 'dua');
  const tSandarkan = wt('c4s2', 'sandarkan');
  const tDinding = wt('c4s2', 'dinding');
  const tGunakan = wt('c4s2', 'gunakan');
  const tTripod = wt('c4s2', 'tripod');
  const tKalau = wt('c4s2', 'kalau');
  const tStabilisasi = wt('c4s2', 'stabilisasi');
  const tBiarkan = wt('c4s2', 'biarkan');
  const tMenyala = wt('c4s2', 'menyala');
  const tLepaskan = wt('c4s3', 'lepaskan');
  const tBuram = wt('c4s3', 'buram');
  const tFoto = wt('c4s3', 'foto');
  const tTajam = wt('c4s3', 'tajam');
  const tBerarti = wt('c4s3', 'berarti');
  const tBermasalah = wt('c4s3', 'bermasalah');
  const CAP = [-1.0, 0, -0.3];
  const CAP6 = [1.0, 0, -0.3];
  const VASE = [0.98, 0, 0.3];
  const PRINT_X = -1.15;
  const WALL_X = 1.35;
  const SEATED = [0, SEAT.y0 + (DIM.h / 2) * Math.cos(SEAT.th), SEAT.z0 - (DIM.h / 2) * Math.sin(SEAT.th)];
  const HOLD = [0, 2.43, 0.42];
  const LEAN = [WALL_X, 1.235, -0.2];
  const LEAN_TH = 0.22;
  const PROT = [-0.95, 0.8, -DIM.d / 2 - 0.546];
  let protPt = null;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('error', tDigital + 0.3, { gain: 0.45 });
  K.ev('pop', tOptik - 0.1, { gain: 0.45 });
  K.ev('whoosh', tMendekat - 0.2, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('error', tPegang + 0.4, { gain: 0.4 });
  K.ev('pop', tDua - 0.2, { gain: 0.45 });
  K.ev('thud', tSandarkan + 0.3, { gain: 0.45 });
  K.ev('whoosh', tGunakan - 0.3, { gain: 0.4 });
  K.ev('ding', tTripod + 0.35, { gain: 0.5 });
  K.ev('click', tBiarkan + 0.12, { gain: 0.5 });
  K.ev('chime', tMenyala - 0.05, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tLepaskan - 0.05, { gain: 0.5 });
  K.ev('ding', tTajam - 0.05, { gain: 0.5 });
  K.ev('error', tBermasalah - 0.1, { gain: 0.4 });

  // ---------------------------------------------------------------- props of this chapter
  const P0 = ST.P.load;
  /** A hand that holds the phone from the side: the palm beside the edge, the thumb on the front. */
  const buildHand = (sx) => {
    const g = new THREE.Group();
    const skin = K.mat({ color: K.lin('#e8b99b'), rough: 0.56, env: 0.14, bump: { k: 500, a: 0.02 } });
    const palm = rslab(0.5, 0.92, 0.24, 0.11, skin);
    palm.position.set(sx * 0.84, -0.56, -0.02);
    palm.rotation.z = sx * 0.12;
    g.add(palm);
    const th = P0.finger.clone();
    th.scale.setScalar(1.2);
    th.visible = true;
    const tip = [sx * 0.5, -0.02, 0.15];
    const base = [sx * 0.84, -0.82, 0.08];
    th.position.set(...tip);
    K.face(th, [2 * tip[0] - base[0], 2 * tip[1] - base[1], 2 * tip[2] - base[2]]);
    g.add(th);
    return g;
  };
  const handR = buildHand(1);
  const handL = buildHand(-1);
  P0.phone.add(handR, handL);
  /** A piece of white brick wall to lean the phone on. */
  const wall = (() => {
    const g = new THREE.Group();
    const rnd = seeded(19);
    const m = K.mat({
      tex: K.tex(
        cv(512, 1024, (c, w, h) => {
          c.fillStyle = '#cfc5b4';
          c.fillRect(0, 0, w, h);
          for (let r = 0; r < 16; r++)
            for (let q = -1; q < 5; q++) {
              const v = 234 + Math.floor(rnd() * 16);
              c.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
              c.fillRect(q * 128 + (r % 2 ? 64 : 0) + 4, r * 64 + 4, 120, 56);
            }
        }),
      ),
      rough: 0.9,
      env: 0.04,
    });
    const slab = rslab(1.7, 3.3, 0.3, 0.03, m);
    slab.position.y = 1.65;
    g.add(slab);
    return g;
  })();
  ST.Z.load.add(wall);

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // step 4: the screen and the vase
    [ch.start, { look: [0, 1.4, 0.3], yaw: 5, pitch: 14, dist: 9.8, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1] }],
    [B2, { look: [0, 1.4, 0.3], yaw: -2, pitch: 14, dist: 9.4, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.drift }],
    // step 5: the phone in the hand
    [B2 + 1.2, { look: [0, 2.0, 0.35], yaw: -5, pitch: 12, dist: 12.5, fov: 30, blur: 0.6, focus: [0, 2.3, 0.4], ease: MOVE.glide }],
    [tSandarkan - 0.4, { look: [0, 2.0, 0.35], yaw: -2, pitch: 12, dist: 12.2, fov: 30, blur: 0.6, focus: [0, 2.3, 0.4], ease: MOVE.drift }],
    // the wall
    [tDinding + 0.1, { look: [0.55, 1.45, 0.1], yaw: 5, pitch: 12, dist: 12.4, fov: 30, blur: 0.6, focus: [WALL_X, 1.4, -0.2], ease: MOVE.glide }],
    [tGunakan - 0.1, { look: [0.55, 1.45, 0.1], yaw: 6, pitch: 12, dist: 12.2, fov: 30, blur: 0.6, focus: [WALL_X, 1.4, -0.2], ease: MOVE.drift }],
    // back on the tripod
    [tTripod + 0.5, { look: [0, 1.5, 0.3], yaw: 2, pitch: 13, dist: 10.2, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.glide }],
    [tKalau + 0.3, { look: [0, 1.5, 0.3], yaw: 0, pitch: 13, dist: 9.9, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.drift }],
    // the settings
    [tStabilisasi + 0.4, { look: [0, 1.62, 0.3], yaw: -3, pitch: 14, dist: 9.6, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.push }],
    [B3, { look: [0, 1.62, 0.3], yaw: -5, pitch: 14, dist: 9.4, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.drift }],
    // step 6: macro on the island, the protector comes off
    [B3 + 1.5, { look: ISLAND, yaw: -10, pitch: 4, dist: 3.0, fov: 30, blur: 2.0, focus: ISLAND, ease: MOVE.push }],
    [tBuram + 0.3, { look: ISLAND, yaw: -4, pitch: 4, dist: 2.7, fov: 30, blur: 2.0, focus: ISLAND, ease: MOVE.drift }],
    // the print turns sharp
    [tFoto + 0.3, { look: [-0.3, 1.55, 0.4], yaw: 6, pitch: 12, dist: 11.6, fov: 30, blur: 0.6, focus: [-0.6, 1.2, 0.6], ease: MOVE.pull }],
    [END, { look: [-0.3, 1.55, 0.4], yaw: 0, pitch: 12, dist: 11.0, fov: 30, blur: 0.6, focus: [-0.6, 1.2, 0.6], ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('load');
    const p = ST.props();
    const ph = p.phone;
    const c = cam(t);
    const yaw = Math.atan2(c.pos[0] - c.target[0], c.pos[2] - c.target[2]);
    const back = E.inOutCubic(prog(t, B3, B3 + 1.1));
    p.mount.rotation.y = back * (Math.PI + yaw * 0.7);
    handR.visible = handL.visible = false;
    wall.visible = false;
    // the print of the hook steps aside until the last shot
    const prIn = E.outCubic(prog(t, tFoto - 0.5, tFoto + 0.1));
    p.print.position.x = PRINT_X - 3.2 * (1 - prIn);
    p.print.userData.set(t >= tTajam ? ST.prints.sharp : ST.prints.blur);
    // ---- step 4: the loupe stands for the optical zoom, the vase comes closer
    const lk = E.outCubic(prog(t, tPakai - 0.3, tPakai + 0.3)) * (1 - E.inCubic(prog(t, tLebih - 0.45, tLebih + 0.05)));
    if (lk > 0.001) {
      p.loupe.visible = true;
      p.loupe.position.set(1.02 + (1 - lk) * 2.4, 2.15, 0.55);
      p.loupe.rotation.set(0, -0.35, 0.22);
    }
    const near = E.inOutCubic(prog(t, tMendekat - 0.25, tMendekat + 0.6));
    const vOut = E.inCubic(prog(t, B2 + 0.1, B2 + 0.8));
    p.vase.visible = vOut < 1;
    p.vase.position.set(VASE[0] - 0.2 * near + vOut * 3.6, 0, VASE[2] + 0.12 * near);
    // ---- step 5: one hand, two hands, the wall, the tripod
    const lift = E.inOutCubic(prog(t, tPegang - 0.45, tPegang + 0.05)) * (1 - E.inOutCubic(prog(t, tGunakan - 0.3, tTripod + 0.2)));
    const lean = E.inOutCubic(prog(t, tSandarkan - 0.3, tSandarkan + 0.3)) * (1 - E.inOutCubic(prog(t, tGunakan - 0.2, tGunakan + 0.4)));
    const amp = kf(t, [
      [tDua - 0.3, 1],
      [tDua + 0.1, 0.5],
      [tSandarkan - 0.1, 0.5],
      [tSandarkan + 0.35, 0.14],
      [tGunakan - 0.1, 0.14],
      [tTripod + 0.1, 0],
    ]);
    if (lift > 0.0001) {
      const sh = amp * (1 - 0.7 * lean);
      const pos = [0, 1, 2].map((j) => lerp(lerp(SEATED[j], HOLD[j], lift), LEAN[j], lean));
      pos[0] += sh * 0.035 * Math.sin(t * 19.3);
      pos[1] += sh * 0.03 * Math.sin(t * 23.7 + 1);
      ph.position.set(...pos);
      ph.rotation.set(lerp(lerp(-SEAT.th, -0.03, lift), -LEAN_TH, lean), sh * 0.06 * Math.sin(t * 13.7), sh * 0.07 * Math.sin(t * 17.1 + 2));
      const hR = E.outCubic(prog(t, tPegang - 0.4, tPegang + 0.05)) * (1 - E.inCubic(prog(t, tSandarkan - 0.45, tSandarkan - 0.1)));
      const hL = E.outCubic(prog(t, tDua - 0.3, tDua + 0.05)) * (1 - E.inCubic(prog(t, tSandarkan - 0.45, tSandarkan - 0.1)));
      handR.visible = hR > 0.001;
      handL.visible = hL > 0.001;
      handR.position.set((1 - hR) * 0.9, -(1 - hR) * 0.6, 0);
      handL.position.set(-(1 - hL) * 0.9, -(1 - hL) * 0.6, 0);
    }
    const wk = E.outCubic(prog(t, tSandarkan - 0.95, tSandarkan - 0.35)) * (1 - E.inCubic(prog(t, tGunakan + 0.1, tGunakan + 0.7)));
    if (wk > 0.001) {
      wall.visible = true;
      wall.position.set(WALL_X + (1 - wk) * 4.0, 0, -0.68);
    }
    // the finger switches the optical stabilisation on
    const tap = ST.local(K.at(ph, 0.3, -0.4, DIM.d / 2 + 0.004));
    const kIn = E.outCubic(prog(t, tBiarkan - 0.35, tBiarkan + 0.1));
    const kOut = E.inCubic(prog(t, tBiarkan + 0.45, tBiarkan + 0.95));
    if (kIn > 0 && kOut < 1 && t > tKalau) {
      const away = (1 - kIn) * 0.9 + kOut * 1.1;
      const d = [0.5, -0.42, 0.76];
      p.finger.visible = true;
      p.finger.position.set(tap[0] + d[0] * away, tap[1] + d[1] * away, tap[2] + d[2] * away);
      K.face(p.finger, [tap[0] - d[0], tap[1] - d[1], tap[2] - d[2]]);
    }
    // ---- step 6: the hazy protector comes off
    const pr = p.lens.protector;
    if (t > B3 + 0.3) {
      const off = E.inOutCubic(prog(t, tLepaskan - 0.1, tLepaskan + 1.0));
      pr.visible = true;
      pr.position.set(lerp(AT.cam[0], PROT[0], off), lerp(AT.cam[1], PROT[1], off) + 0.1 * Math.sin(off * Math.PI), lerp(-DIM.d / 2 - 0.046, PROT[2], off));
      pr.rotation.set(0.2 * off, Math.PI - 0.45 * off, 0.1 * off);
      protPt = ST.pt(...ST.local(K.at(ph, PROT[0], PROT[1], PROT[2])));
    }
    // ---- the screen
    const zk = E.inOutCubic(prog(t, tHindari, tDigital + 0.4));
    const Z1 = { mode: 'view', fk: 2, sx: 180, sy: 300, zi: 1 };
    const ZDIG = { mode: 'view', zoom: 1 + 4 * zk, pix: E.inOutCubic(prog(t, tZoom - 0.1, tDigital + 0.6)), fx: 0.5, fy: 0.38, crop: zk < 0.999 ? zk : 0, cropA: 1 - E.inOutCubic(prog(t, tDigital + 0.5, tDigital + 0.9)), sx: 180, sy: 300, zi: zk < 0.3 ? 1 : zk < 0.7 ? 2 : 3 };
    const ZOPT = { mode: 'view', zoom: 1 + E.inOutCubic(prog(t, tOptik - 0.2, tOptik + 0.5)), fx: 0.5, fy: 0.38, fk: 2, sx: 180, sy: 300, zi: 2 };
    const ZWIDE = { mode: 'view', zoom: 2 - E.inOutCubic(prog(t, tLebih - 0.35, tLebih + 0.1)), fx: 0.5, fy: 0.38, fk: 2, sx: 180, sy: 300, zi: 1 };
    const ZNEAR = { mode: 'view', zoom: 1 + 0.6 * near, fx: 0.5, fy: 0.38, fk: 2, sx: 180, sy: 300, zi: 1 };
    const SHK = { mode: 'view', blur: 0.1 + 0.6 * amp, fk: 1, sx: 180 + 26 * amp * Math.sin(t * 9.1), sy: 300 + 20 * amp * Math.cos(t * 7.3), ph: t };
    const STILL = { mode: 'view', fk: 2, sx: 180, sy: 300 };
    const SET = { mode: 'settings', ois: E.inOutCubic(prog(t, tBiarkan + 0.1, tBiarkan + 0.35)) };
    ST.screens(
      ph,
      t,
      [
        [tHindari - 0.1, ZDIG],
        [tPakai - 0.15, Z1],
        [tOptik - 0.2, ZOPT],
        [tLebih - 0.35, ZWIDE],
        [tMendekat - 0.25, ZNEAR],
        [B2 + 0.2, SHK],
        [tTripod + 0.25, STILL],
        [tKalau - 0.1, SET],
      ],
      Z1,
      0.3,
    );
    // ---- the cap of the step
    stepCap(K, ST, t, 4, B1 + 0.2, B2 + 0.1, { hex: acc, pos: CAP });
    stepCap(K, ST, t, 5, B2 + 0.3, B3 + 0.1, { hex: acc, pos: CAP });
    stepCap(K, ST, t, 6, tFoto - 0.3, END, { hex: acc, pos: CAP6 });
    // ---- sparkles when the print turns sharp
    const sprites = [];
    const sp = prog(t, tTajam - 0.05, tTajam + 0.8);
    if (sp > 0 && sp < 1)
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.4;
        const k = Math.sin(Math.PI * Math.min(1, Math.max(0, sp * 1.3 - i * 0.05)));
        sprites.push(sprite([PRINT_X + Math.cos(a) * 0.6, 0.55 + Math.sin(a) * 0.42, 1.0], 0.05 + 0.05 * k, [1, 0.95, 0.7], 0.9 * k, true));
      }
    draw3d(ST.root, ST.cam(c), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => plate(str, W / 2, 392, rise(t, a) * span(t, a, b), { align: 'center', size: 44, fill: acc, ...o });
    const Bd = (name, a, b, color = acc) => badge(name, W / 2, 500, 40, rise(t, a + 0.1, 0.45) * span(t, a, b), color);
    // step 4
    kicker(4, rise(t, B1 + 0.2) * span(t, B1 + 0.2, B2 + 0.1));
    P('HINDARI ZOOM DIGITAL', tHindari - 0.3, tPakai - 0.3, { fill: C.red });
    ban(W / 2, 500, 46, rise(t, tZoom + 0.3, 0.45) * span(t, tHindari - 0.3, tPakai - 0.3));
    P('PAKAI ZOOM OPTIK', tPakai - 0.2, tLebih - 0.3);
    Bd('search', tPakai - 0.2, tLebih - 0.3);
    P('ATAU MENDKAT KE OBJEK', tLebih - 0.2, B2 + 0.1);
    Bd('arrowL', tLebih - 0.2, B2 + 0.1);
    // step 5
    kicker(5, rise(t, B2 + 0.3) * span(t, B2 + 0.3, B3 + 0.1));
    P('PEGANG DENGAN STABIL', tPegang - 0.3, tDua - 0.3);
    Bd('finger', tPegang - 0.3, tDua - 0.3);
    P('PAKAI DUA TANGAN', tDua - 0.2, tSandarkan - 0.3);
    Bd('phone', tDua - 0.2, tSandarkan - 0.3);
    P('SANDARKAN DI DINDING', tSandarkan - 0.2, tGunakan - 0.3);
    Bd('box', tSandarkan - 0.2, tGunakan - 0.3);
    P('GUNAKAN TRIPOD', tGunakan - 0.2, tKalau - 0.3);
    Bd('check', tGunakan - 0.2, tKalau - 0.3);
    P('STABILISASI OPTIK', tKalau - 0.2, tBiarkan - 0.3);
    Bd('switch', tKalau - 0.2, tBiarkan - 0.3);
    P('BIARKAN MENYALA', tBiarkan - 0.2, B3 + 0.1);
    Bd('check', tBiarkan - 0.2, B3 + 0.1);
    // step 6
    kicker(6, rise(t, B3 + 0.3) * span(t, B3 + 0.3, END));
    P('LEPASKAN KACA PELINDUNG', tLepaskan - 0.3, tFoto - 0.4);
    Bd('shield', tLepaskan - 0.3, tFoto - 0.4);
    P('FOTO LANGSUNG TAJAM', tFoto - 0.3, tBerarti - 0.3);
    Bd('check', tFoto - 0.3, tBerarti - 0.3);
    P('PELINDUNGNYA BERMASALAH', tBerarti - 0.2, END, { fill: C.red, size: 40 });
    if (protPt) ban(protPt.x, protPt.y, 84, rise(t, tBermasalah - 0.3, 0.45) * span(t, tBerarti - 0.2, END));
  }

  return { draw, over };
}
