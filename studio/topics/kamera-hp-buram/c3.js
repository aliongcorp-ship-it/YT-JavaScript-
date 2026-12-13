// Chapter 3 — the easy steps. Macro on the camera island again: a microfiber cloth wipes the
// fingerprint away, then the camera pulls back and a box of tissues is turned down. The phone turns
// round: a fingertip taps the flowers on the screen, holds, and the focus locks. Then the studio is
// dark until the softbox comes on, the night mode takes over and the picture turns sharp.
import { POS, ISLAND, stepCap } from './set.js';
import { DIM, AT } from './models.js';
import { SEAT } from './stage.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, kf, rise, span, rig, draw3d, plate, badge, ban, kicker, MOVE } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const B1 = s0('c3s1') - 0.35;
  const B2 = s0('c3s2') - 0.35;
  const B3 = s0('c3s3') - 0.35;
  const END = ch.end + 0.5;
  const tBersihkan = wt('c3s1', 'bersihkan');
  const tUsap = wt('c3s1', 'usap');
  const tMikrofiber = wt('c3s1', 'mikrofiber');
  const tJangan = wt('c3s1', 'jangan');
  const tAtur = wt('c3s2', 'atur');
  const tKetuk = wt('c3s2', 'ketuk');
  const tTahan = wt('c3s2', 'tahan');
  const tKunci = wt('c3s2', 'kunci');
  const tCari = wt('c3s3', 'cari');
  const tNyalakan = wt('c3s3', 'nyalakan');
  const tJendela = wt('c3s3', 'jendela');
  const tMalam = wt('c3s3', 'malam');
  const tTerang = wt('c3s3', 'terang');
  const tTajam = wt('c3s3', 'tajam');
  // the cloth: in from the right, across to the left, back to the right, then down to the desk
  const U0 = tBersihkan - 0.2;
  const U1 = tUsap + 0.1;
  const U2 = tMikrofiber + 0.75;
  const U3 = tJangan - 0.05;
  // when the cloth is over the island on the first and on the second pass
  const P1a = U0 + 0.38 * (U1 - U0);
  const P1b = U0 + 0.62 * (U1 - U0);
  const P2a = U1 + 0.1 + 0.38 * (U2 - U1 - 0.1);
  const P2b = U1 + 0.1 + 0.62 * (U2 - U1 - 0.1);
  const TIS = [1.2, 0, 0.85];
  const CLOTH = [-0.45, 0.03, 0.95];
  const VASE = [0.98, 0, 0.3];
  const CAP = [-1.0, 0, -0.3];

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tBersihkan - 0.1, { gain: 0.45 });
  K.ev('whoosh', U0, { gain: 0.4 });
  K.ev('keypop', (P1a + P1b) / 2, { gain: 0.4 });
  K.ev('keypop', (P2a + P2b) / 2, { gain: 0.4 });
  K.ev('ding', U2 + 0.1, { gain: 0.4 });
  K.ev('whoosh', tJangan - 0.2, { gain: 0.45 });
  K.ev('error', tJangan + 0.5, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('click', tKetuk, { gain: 0.5 });
  K.ev('tick', tTahan, { gain: 0.4 });
  K.ev('chime', tKunci + 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('ding', tNyalakan + 0.1, { gain: 0.5 });
  K.ev('pop', tMalam, { gain: 0.4 });
  K.ev('chime', tTajam - 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: ISLAND, yaw: -12, pitch: 4, dist: 3.0, fov: 30, blur: 2.0, focus: ISLAND }],
    [tJangan - 0.6, { look: ISLAND, yaw: -3, pitch: 4, dist: 2.6, fov: 30, blur: 2.0, focus: ISLAND, ease: MOVE.drift }],
    // pull back: the cloth and the tissues on the desk
    [tJangan + 0.9, { look: [0.15, 1.05, 0.6], yaw: 5, pitch: 13, dist: 10.8, fov: 30, blur: 0.6, focus: [0.3, 0.4, 0.9], ease: MOVE.glide }],
    [B2, { look: [0.15, 1.05, 0.6], yaw: 6, pitch: 13, dist: 10.5, fov: 30, blur: 0.6, focus: [0.3, 0.4, 0.9], ease: MOVE.drift }],
    // the phone turns round: tap to focus
    [B2 + 1.5, { look: [0, 1.4, 0.3], yaw: 4, pitch: 14, dist: 9.8, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.glide }],
    [B3, { look: [0, 1.4, 0.3], yaw: 2, pitch: 14, dist: 9.4, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.drift }],
    // the light
    [B3 + 1.6, { look: [0.35, 1.7, 0.2], yaw: -12, pitch: 8, dist: 13.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0.35, 1.7, 0.2], yaw: 4, pitch: 8, dist: 13.0, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('easy');
    const p = ST.props();
    const ph = p.phone;
    const c = cam(t);
    const yaw = Math.atan2(c.pos[0] - c.target[0], c.pos[2] - c.target[2]);
    const back = 1 - E.inOutCubic(prog(t, B2, B2 + 1.1));
    p.mount.rotation.y = back * (Math.PI + yaw * 0.7);
    // the print of the hook steps aside for this chapter
    p.print.position.x = POS.print[0] - 3.2 * E.inOutCubic(prog(t, ch.start + 0.2, ch.start + 1.2));
    // ---- step 1: the cloth wipes the lens
    const isl = ST.local(K.at(ph, AT.cam[0], AT.cam[1], -DIM.d / 2 - 0.04));
    p.lens.smudge.userData.set(1 - kf(t, [[P1a, 0], [P1b, 0.65], [P2a, 0.65], [P2b, 1]]));
    if (t > U0 - 0.05 && t < B2 + 0.85) {
      const dx = lerp(lerp(0.95, -0.95, E.inOutCubic(prog(t, U0, U1))), 0.95, E.inOutCubic(prog(t, U1 + 0.1, U2)));
      const down = E.inOutCubic(prog(t, U3, U3 + 0.75));
      const out = E.inCubic(prog(t, B2 + 0.1, B2 + 0.8));
      p.cloth.visible = true;
      p.cloth.rotation.order = 'YXZ';
      p.cloth.rotation.set(lerp(-SEAT.th, -Math.PI / 2, down), lerp(p.mount.rotation.y, 0.35, down), 0.1 * Math.sin(t * 5) * (1 - down));
      p.cloth.position.set(lerp(lerp(isl[0] + dx, CLOTH[0], down), -3.6, out), lerp(isl[1] + 0.03 * Math.sin(t * 5) * (1 - down), CLOTH[1], down), lerp(isl[2] + 0.07, CLOTH[2], down));
    }
    // the tissues are turned down
    const tis = E.outCubic(prog(t, tJangan + 0.15, tJangan + 0.85)) * (1 - E.inCubic(prog(t, B2 + 0.1, B2 + 0.8)));
    if (tis > 0.001) {
      p.tissue.visible = true;
      p.tissue.position.set(TIS[0] + (1 - tis) * 3.2, 0, TIS[2]);
      p.tissue.rotation.y = -0.3;
    }
    // ---- step 2: a fingertip taps the flowers on the screen and holds
    const tap = ST.local(K.at(ph, 0, 0.279, DIM.d / 2 + 0.004));
    const kIn = E.outCubic(prog(t, tKetuk - 0.5, tKetuk));
    const kOut = E.inCubic(prog(t, tKunci + 0.55, tKunci + 1.15));
    if (kIn > 0 && kOut < 1 && t > B2 + 0.9) {
      const away = (1 - kIn) * 0.9 + kOut * 1.1;
      const d = [0.42, -0.5, 0.76];
      p.finger.visible = true;
      p.finger.position.set(tap[0] + d[0] * away, tap[1] + d[1] * away, tap[2] + d[2] * away);
      K.face(p.finger, [tap[0] - d[0], tap[1] - d[1], tap[2] - d[2]]);
    }
    // ---- step 3: the softbox comes on
    const on = E.inOutCubic(prog(t, tNyalakan - 0.1, tNyalakan + 0.9));
    ST.dim = 0.9 * (1 - on);
    p.softbox.userData.set(on);
    // the vase comes in when the phone turns round
    const vin = E.outCubic(prog(t, B2 + 0.5, B2 + 1.4));
    p.vase.visible = vin > 0.001;
    p.vase.position.set(VASE[0] + (1 - vin) * 3.4, 0, VASE[2]);
    // ---- the screen
    const HUNT = { mode: 'view', blur: 0.5 + 0.3 * Math.sin(t * 2.2), fk: 1, sx: 180 + 30 * Math.sin(t * 1.7), sy: 300 + 20 * Math.cos(t * 2.1), ph: t };
    const TAP = { mode: 'view', blur: 0.35, fk: 1, sx: 180, sy: 300, ph: t, tap: prog(t, tKetuk, tKetuk + 0.5) };
    const LOCK = { mode: 'view', blur: 0.02, fk: 2, sx: 180, sy: 300 };
    const DARK = { mode: 'view', dark: 0.72, noise: 0.8, seed: Math.floor(t * 30), iso: 3200, fk: 1, sx: 180, sy: 300, ph: t };
    const LIT = { mode: 'view', blur: 0.45, noise: 0.25, seed: Math.floor(t * 30), iso: 800, fk: 1, sx: 180, sy: 300, ph: t };
    const NIGHT = { mode: 'view', blur: 0.45, night: 1, exp: '1/4 dtk', fk: 1, sx: 180, sy: 300, ph: t };
    const FAST = { mode: 'view', blur: 0.3, night: 1, exp: '1/120 dtk', fk: 1, sx: 180, sy: 300, ph: t };
    const SHARP = { mode: 'view', blur: 0, fk: 2, sx: 180, sy: 300 };
    ST.screens(ph, t, [[tKetuk - 0.05, TAP], [tKunci - 0.1, LOCK], [B3 + 0.2, DARK], [tNyalakan + 0.1, LIT], [tMalam - 0.1, NIGHT], [tTerang - 0.1, FAST], [tTajam - 0.3, SHARP]], HUNT, 0.3);
    // ---- the cap of the step
    stepCap(K, ST, t, 1, B1 + 0.2, B2 + 0.1, { hex: acc, pos: CAP });
    stepCap(K, ST, t, 2, B2 + 0.3, B3 + 0.1, { hex: acc, pos: CAP });
    stepCap(K, ST, t, 3, B3 + 0.3, END, { hex: acc, pos: CAP });
    draw3d(ST.root, ST.cam(c), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => plate(str, W / 2, 392, rise(t, a) * span(t, a, b), { align: 'center', size: 44, fill: acc, ...o });
    const Bd = (name, a, b, color = acc) => badge(name, W / 2, 500, 40, rise(t, a + 0.1, 0.45) * span(t, a, b), color);
    // step 1
    kicker(1, rise(t, B1 + 0.2) * span(t, B1 + 0.2, B2 + 0.1));
    P('BERSIHKAN LENSA', B1 + 0.5, tUsap - 0.2);
    P('KAIN MIKROFIBER', tUsap - 0.1, tJangan - 0.2);
    P('JANGAN BAJU ATAU TISU', tJangan - 0.1, B2 + 0.1, { fill: C.red });
    const q = ST.pt(TIS[0], 0.3, TIS[2]);
    ban(q.x, q.y, 74, rise(t, tJangan + 0.55, 0.45) * span(t, tJangan + 0.1, B2 + 0.1));
    // step 2
    kicker(2, rise(t, B2 + 0.3) * span(t, B2 + 0.3, B3 + 0.1));
    P('ATUR FOKUSNYA', B2 + 0.8, tKetuk - 0.2);
    P('KETUK LAYAR', tKetuk - 0.1, tTahan - 0.2);
    Bd('finger', tKetuk - 0.1, tTahan - 0.2);
    P('TAHAN SEBENTAR', tTahan - 0.1, tKunci - 0.2);
    Bd('clock', tTahan - 0.1, tKunci - 0.2);
    P('KUNCI FOKUS', tKunci - 0.1, B3 + 0.1);
    Bd('lock', tKunci - 0.1, B3 + 0.1);
    // step 3
    kicker(3, rise(t, B3 + 0.3) * span(t, B3 + 0.3, END));
    P('CARI CAHAYA', B3 + 0.7, tNyalakan - 0.2);
    Bd('search', B3 + 0.7, tNyalakan - 0.2);
    P('NYALAKAN LAMPU', tNyalakan - 0.1, tJendela - 0.2);
    Bd('lamp', tNyalakan - 0.1, tJendela - 0.2);
    P('DEKATKAN KE JENDELA', tJendela - 0.1, tMalam - 0.2);
    Bd('sun', tJendela - 0.1, tMalam - 0.2);
    P('MODE MALAM', tMalam - 0.1, tTerang - 0.2);
    Bd('moon', tMalam - 0.1, tTerang - 0.2);
    P('TEMPAT TERANG', tTerang - 0.1, tTajam - 0.35);
    Bd('speed', tTerang - 0.1, tTajam - 0.35);
    P('FOTO LEBIH TAJAM', tTajam - 0.25, END);
    Bd('check', tTajam - 0.25, END);
  }

  return { draw, over };
}
