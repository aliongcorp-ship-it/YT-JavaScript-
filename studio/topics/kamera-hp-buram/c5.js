// Chapter 5 — the finishing touches. The settings: the megapixel card flips from 12 MP to 50 MP and
// the beauty and filter switches go off. The update: the arrow sinks into its ring while the
// progress runs to 100 %. The habits: a cloth wipes the lens again, the keys are turned away from
// the phone, and the print turns sharp.
import { ISLAND } from './set.js';
import { DIM, AT } from './models.js';
import { SEAT } from './stage.js';

export function c5(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, kf, rise, span, rig, draw3d, plate, badge, ban, sprite, MOVE } = K;
  const ch = CH.c5;
  const acc = ch.accent;
  const B1 = s0('c5s1') - 0.35;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const END = ch.end + 0.5;
  const tResolusi = wt('c5s1', 'resolusi');
  const tTertinggi = wt('c5s1', 'tertinggi');
  const tMatikan = wt('c5s1', 'matikan');
  const tFilter = wt('c5s1', 'filter');
  const tPerbarui = wt('c5s2', 'perbarui');
  const tSistem = wt('c5s2', 'sistem');
  const tPembaruan = wt('c5s2', 'pembaruan');
  const tPerbaikan = wt('c5s2', 'perbaikan');
  const tMembersihkan = wt('c5s3', 'membersihkan');
  const tJangan = wt('c5s3', 'jangan');
  const tMenaruh = wt('c5s3', 'menaruh');
  const tKunci = wt('c5s3', 'kunci');
  const tKebiasaan = wt('c5s3', 'kebiasaan');
  const tKaca = wt('c5s3', 'kaca');
  const tBersih = wt('c5s3', 'bersih');
  const tKamera = wt('c5s3', 'kamera');
  const tTajam = wt('c5s3', 'tajam');
  const SIDE = [1.1, 0, -0.2];
  const PRINT_X = -1.15;
  const KEYS = [1.2, 0, 0.35];
  const CLOTH = [-0.45, 0.03, 0.95];
  // the cloth: in from the right, across to the left, back to the right, then down to the desk
  const U0 = tMembersihkan + 0.1;
  const U1 = U0 + 0.9;
  const U2 = U1 + 0.65;
  const U3 = tJangan - 0.35;
  const P1a = U0 + 0.38 * (U1 - U0);
  const P1b = U0 + 0.62 * (U1 - U0);
  const P2a = U1 + 0.1 + 0.38 * (U2 - U1 - 0.1);
  const P2b = U1 + 0.1 + 0.62 * (U2 - U1 - 0.1);
  let keyPt = null;

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tResolusi - 0.1, { gain: 0.45 });
  K.ev('keypop', tTertinggi - 0.2, { gain: 0.45 });
  K.ev('click', tMatikan + 0.25, { gain: 0.5 });
  K.ev('click', tFilter + 0.25, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  K.ev('tick', tSistem + 0.3, { gain: 0.4 });
  K.ev('ding', tPerbaikan - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 - 0.2, { gain: 0.5 });
  K.ev('keypop', (P1a + P1b) / 2, { gain: 0.4 });
  K.ev('keypop', (P2a + P2b) / 2, { gain: 0.4 });
  K.ev('whoosh', tJangan - 0.5, { gain: 0.45 });
  K.ev('error', tKunci + 0.1, { gain: 0.4 });
  K.ev('chime', tBersih - 0.05, { gain: 0.45 });
  K.ev('ding', tTajam - 0.05, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // the settings
    [ch.start, { look: [0.33, 1.5, 0.3], yaw: 5, pitch: 14, dist: 10.4, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1] }],
    [B2, { look: [0.33, 1.5, 0.3], yaw: 0, pitch: 14, dist: 10.4, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.drift }],
    // the update
    [B2 + 1.0, { look: [0.3, 1.45, 0.3], yaw: -4, pitch: 14, dist: 9.2, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.glide }],
    [B3 - 0.3, { look: [0.3, 1.45, 0.3], yaw: -6, pitch: 14, dist: 9.0, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.drift }],
    // the habit: the lens
    [B3 + 0.9, { look: ISLAND, yaw: -10, pitch: 4, dist: 3.0, fov: 30, blur: 2.0, focus: ISLAND, ease: MOVE.push }],
    [tJangan - 0.6, { look: ISLAND, yaw: -4, pitch: 4, dist: 2.7, fov: 30, blur: 2.0, focus: ISLAND, ease: MOVE.drift }],
    // the keys, the print
    [tJangan + 0.5, { look: [-0.22, 1.35, 0.4], yaw: 6, pitch: 12, dist: 12.0, fov: 30, blur: 0.6, focus: [-0.6, 1.2, 0.6], ease: MOVE.pull }],
    [END, { look: [-0.22, 1.35, 0.4], yaw: -3, pitch: 12, dist: 12.0, fov: 30, blur: 0.6, focus: [-0.6, 1.2, 0.6], ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('final');
    const p = ST.props();
    const ph = p.phone;
    const c = cam(t);
    const yaw = Math.atan2(c.pos[0] - c.target[0], c.pos[2] - c.target[2]);
    const back = E.inOutCubic(prog(t, B3 - 0.2, B3 + 0.9));
    p.mount.rotation.y = back * (Math.PI + yaw * 0.7);
    p.vase.visible = false;
    // the print steps aside and comes back for the last shot
    const prIn = E.outCubic(prog(t, tJangan - 0.2, tJangan + 0.4));
    p.print.position.x = PRINT_X - 3.2 * (1 - prIn);
    p.print.userData.set(t >= tTajam ? ST.prints.sharp : ST.prints.blur);
    // ---- the megapixel card flips to 50 MP
    const mIn = E.outCubic(prog(t, ch.start + 0.25, ch.start + 0.85)) * (1 - E.inCubic(prog(t, B2 + 0.05, B2 + 0.55)));
    const flip = E.inOutCubic(prog(t, tTertinggi - 0.35, tTertinggi + 0.25));
    if (mIn > 0.001) {
      p.mp.visible = true;
      p.mp.position.set(SIDE[0] + (1 - mIn) * 2.6, 0.12 * Math.sin(Math.PI * flip), SIDE[2]);
      p.mp.rotation.y = -0.3;
      p.mp.userData.spin.rotation.y = Math.PI * flip;
    }
    // ---- the update arrow sinks into its ring
    const uIn = E.outCubic(prog(t, B2 + 0.35, B2 + 0.95));
    const up = E.inOutCubic(prog(t, tSistem, tPerbaikan));
    if (uIn > 0.001 && t < B3 + 0.9) {
      p.update.visible = true;
      p.update.position.set(SIDE[0] + (1 - uIn) * 2.6, 0, SIDE[2]);
      p.update.rotation.y = -0.3;
      p.update.userData.head.position.y = 0.92 - 0.2 * up + 0.03 * Math.sin(t * 9) * (1 - up);
      p.update.userData.set(0.3 + 0.7 * up);
    }
    // ---- the habit: the cloth wipes the lens
    const isl = ST.local(K.at(ph, AT.cam[0], AT.cam[1], -DIM.d / 2 - 0.04));
    p.lens.smudge.userData.set(1 - kf(t, [[P1a, 0], [P1b, 0.7], [P2a, 0.7], [P2b, 1]]));
    if (t > U0 - 0.05 && t < B3 + 0.6) {
      const dx = lerp(lerp(0.95, -0.95, E.inOutCubic(prog(t, U0, U1))), 0.95, E.inOutCubic(prog(t, U1 + 0.1, U2)));
      const down = E.inOutCubic(prog(t, U3, U3 + 0.7));
      p.cloth.visible = true;
      p.cloth.rotation.order = 'YXZ';
      p.cloth.rotation.set(lerp(-SEAT.th, -Math.PI / 2, down), lerp(p.mount.rotation.y, 0.35, down), 0.1 * Math.sin(t * 5) * (1 - down));
      p.cloth.position.set(lerp(isl[0] + dx, CLOTH[0], down), lerp(isl[1] + 0.03 * Math.sin(t * 5) * (1 - down), CLOTH[1], down), lerp(isl[2] + 0.07, CLOTH[2], down));
    }
    // ---- the keys are turned away from the phone
    const kIn = E.outCubic(prog(t, tJangan + 0.05, tJangan + 0.65)) * (1 - E.inCubic(prog(t, tKebiasaan - 0.35, tKebiasaan + 0.25)));
    keyPt = null;
    if (kIn > 0.001) {
      const nudge = E.inOutCubic(prog(t, tMenaruh, tKunci));
      p.keys.visible = true;
      p.keys.position.set(KEYS[0] + (1 - kIn) * 2.8 - 0.3 * nudge, 0, KEYS[2] - 0.15 * nudge);
      p.keys.rotation.y = -0.4 + 0.5 * nudge + 0.08 * Math.sin(t * 14) * nudge * (1 - prog(t, tKunci, tKunci + 0.3));
      p.keys.scale.setScalar(1.6);
      keyPt = ST.pt(p.keys.position.x, 0.12, p.keys.position.z);
    }
    // ---- the screen
    const SET = { mode: 'settings', mp: flip > 0.5 ? 1 : 0, beauty: 1 - E.inOutCubic(prog(t, tMatikan + 0.15, tMatikan + 0.4)), filter: 1 - E.inOutCubic(prog(t, tFilter + 0.15, tFilter + 0.4)), ois: 1 };
    const UPD = { mode: 'update', p: up };
    const VIEW = { mode: 'view', fk: 2, sx: 180, sy: 300 };
    ST.screens(ph, t, [[B2 + 0.2, UPD], [B3 - 0.2, VIEW]], SET, 0.3);
    // ---- sparkles: the lens is clean, the print is sharp
    const sprites = [];
    const s1 = prog(t, tBersih - 0.1, tBersih + 0.75);
    if (s1 > 0 && s1 < 1)
      for (let i = 0; i < 5; i++) {
        const a = i * 1.26 + 0.5;
        const k = Math.sin(Math.PI * Math.min(1, Math.max(0, s1 * 1.3 - i * 0.06)));
        sprites.push(sprite([ISLAND[0] + Math.cos(a) * 0.3, ISLAND[1] + Math.sin(a) * 0.3, ISLAND[2] + 0.03], 0.03 + 0.035 * k, [1, 0.96, 0.75], 0.9 * k, true));
      }
    const s2 = prog(t, tTajam - 0.05, tTajam + 0.8);
    if (s2 > 0 && s2 < 1)
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + 0.4;
        const k = Math.sin(Math.PI * Math.min(1, Math.max(0, s2 * 1.3 - i * 0.05)));
        sprites.push(sprite([PRINT_X + Math.cos(a) * 0.6, 0.55 + Math.sin(a) * 0.42, 1.0], 0.05 + 0.05 * k, [1, 0.95, 0.7], 0.9 * k, true));
      }
    draw3d(ST.root, ST.cam(c), ST.fx(t, { sprites }));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => plate(str, W / 2, 392, rise(t, a) * span(t, a, b), { align: 'center', size: 44, fill: acc, ...o });
    const Bd = (name, a, b, color = acc) => badge(name, W / 2, 500, 40, rise(t, a + 0.1, 0.45) * span(t, a, b), color);
    P('RESOLUSI TERTINGGI', tResolusi - 0.2, tMatikan - 0.3);
    Bd('camera', tResolusi - 0.2, tMatikan - 0.3);
    P('MATIKAN MODE BEAUTY', tMatikan - 0.2, tFilter - 0.3);
    Bd('switch', tMatikan - 0.2, tFilter - 0.3);
    P('DAN FILTER', tFilter - 0.2, B2 + 0.1);
    Bd('cross', tFilter - 0.2, B2 + 0.1);
    P('PERBARUI SISTEM & APLIKASI', tPerbarui - 0.2, tPembaruan - 0.3, { size: 40 });
    Bd('arrowR', tPerbarui - 0.2, tPembaruan - 0.3);
    P('PEMBARUAN MEMBAWA PERBAIKAN', tPembaruan - 0.2, B3 + 0.1, { size: 36 });
    Bd('check', tPembaruan - 0.2, B3 + 0.1);
    P('BERSIHKAN LENSA SEBELUM MEMOTRET', tMembersihkan - 0.2, tJangan - 0.3, { size: 34 });
    Bd('check', tMembersihkan - 0.2, tJangan - 0.3);
    P('JANGAN DI SAKU BERSAMA KUNCI', tJangan - 0.2, tKebiasaan - 0.3, { fill: C.red, size: 38 });
    if (keyPt) ban(keyPt.x, keyPt.y, 80, rise(t, tKunci - 0.15, 0.45) * span(t, tJangan - 0.2, tKebiasaan - 0.3));
    P('KEBIASAAN KECIL', tKebiasaan - 0.2, tKaca - 0.3);
    Bd('list', tKebiasaan - 0.2, tKaca - 0.3);
    P('KACA LENSA TETAP BERSIH', tKaca - 0.2, tKamera - 0.3);
    Bd('check', tKaca - 0.2, tKamera - 0.3);
    P('KAMERA TETAP TAJAM', tKamera - 0.2, END);
    Bd('camera', tKamera - 0.2, END);
  }

  return { draw, over };
}
