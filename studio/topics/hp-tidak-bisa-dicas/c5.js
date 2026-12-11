// Chapter 5 — the software. Apps in the background drain more than the charger gives, the system
// stops recognising the charger, a restart brings it back. Then the phone runs hot: the case comes
// off and charging pauses until it cools.
import { DIM } from './models.js';
import { TOKPOS, ZONES } from './set.js';
import { seeded } from './geo.js';

export function c5(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, rig, draw3d, plate, tag, leader, stamp, ok, meter, sprite, THREE, MOVE } = K;
  const ch = CH.c5;
  const Z = ST.soft;
  const PH = Z.phone;
  const B1 = s0('c5s1') - 0.3;
  const B2 = s0('c5s2') - 0.35;
  const B3 = s0('c5s3') - 0.35;
  const B4 = s0('c5s4') - 0.35;
  const B5 = s0('c5s5') - 0.35;
  const B6 = s0('c5s6') - 0.35;
  const B7 = s0('c5s7') - 0.35;
  const END = ch.end + 0.5;
  const tSoftware = wt('c5s1', 'software');
  const tAplikasi = wt('c5s2', 'Aplikasi');
  const tMemakai = wt('c5s2', 'memakai');
  const tSistem = wt('c5s3', 'sistemnya');
  const tMacet = wt('c5s3', 'macet');
  const tRestart = wt('c5s4', 'restart');
  const tDicas = wt('c5s4', 'dicas');
  const tKembali = wt('c5s5', 'kembali');
  const tPanas = wt('c5s6', 'panas');
  const tLepas = wt('c5s6', 'lepas');
  const tDingin = wt('c5s6', 'dingin');
  const tTinggi = wt('c5s7', 'tinggi');
  const tBerhenti = wt('c5s7', 'berhenti');
  const tCase0 = tLepas - 0.1;
  const tBoot = tRestart + 0.35;
  const tCharge = tDicas + 0.25;
  const acc = ch.accent;
  const APPS = [
    ['Chat', '#3b6ea8'],
    ['Video', '#a8483f'],
    ['Musik', '#a8823a'],
    ['Peta', '#3f8a62'],
    ['Game', '#6f5aa8'],
  ];

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  K.ev('pop', tSoftware - 0.05, { gain: 0.6 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 6; i++) K.ev('tick', tAplikasi + i * 0.22, { gain: 0.45 });
  K.ev('pop', tMemakai - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('error', tMacet - 0.05, { gain: 0.6 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tRestart - 0.05, { gain: 0.6 });
  K.ev('click', tBoot, { gain: 0.7 });
  K.ev('ding', tCharge, { gain: 0.6 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('chime', tKembali - 0.05, { gain: 0.6 });
  K.ev('whoosh', B6 + 0.05, { gain: 0.5 });
  K.ev('error', tPanas - 0.05, { gain: 0.5 });
  K.ev('whoosh', tCase0, { gain: 0.6 });
  K.ev('thud', tCase0 + 1.15, { gain: 0.6 });
  K.ev('whoosh', B7 + 0.05, { gain: 0.5 });
  K.ev('error', tBerhenti - 0.05, { gain: 0.6 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0, 1.9, -0.3], yaw: -8, pitch: 5, dist: 11.6, fov: 30, blur: 0 }],
    [B2, { look: [0, 1.9, -0.3], yaw: -3, pitch: 5, dist: 11.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the apps around the phone
    [B2 + 1.0, { look: [0, 2.0, -0.3], yaw: 7, pitch: 4, dist: 10.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0, 2.0, -0.3], yaw: 11, pitch: 4, dist: 10.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the stuck screen
    [B3 + 1.0, { look: [0, 1.8, -0.1], yaw: -9, pitch: 4, dist: 8.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0, 1.8, -0.1], yaw: -5, pitch: 4, dist: 8.5, fov: 30, blur: 0, ease: MOVE.drift }],
    // restart
    [B4 + 1.0, { look: [0, 1.8, -0.1], yaw: 5, pitch: 4, dist: 8.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [0, 1.8, -0.1], yaw: 9, pitch: 4, dist: 8.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // charging again
    [B5 + 0.9, { look: [0, 1.8, -0.1], yaw: -4, pitch: 4, dist: 8.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B6, { look: [0, 1.8, -0.1], yaw: -8, pitch: 4, dist: 8.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // hot: the case comes off
    [B6 + 1.0, { look: [-0.9, 1.35, 0.2], yaw: -8, pitch: 11, dist: 12.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B7, { look: [-0.9, 1.35, 0.2], yaw: -4, pitch: 11, dist: 11.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the pause
    [B7 + 1.0, { look: [-0.1, 1.62, -0.1], yaw: 6, pitch: 5, dist: 9.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [-0.1, 1.62, -0.1], yaw: 2, pitch: 5, dist: 9.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  // ---------------------------------------------------------------- the phone's frame (it leans on the cradle)
  const TH = PH.rotation.x;
  const CT = Math.cos(TH);
  const ST_ = Math.sin(TH);
  const PP = PH.position;
  /** Point of the phone's own frame -> zone-local point. */
  const ph = (x, y, z) => [PP.x + x, PP.y + y * CT - z * ST_, PP.z + y * ST_ + z * CT];
  const px = (p) => ST.pt(p[0], p[1], p[2]);
  const qP = new THREE.Quaternion().setFromEuler(PH.rotation);
  const qPinv = qP.clone().invert();
  // where the case ends up: flat on the bench, left of the cradle
  const CASE = [-1.6, DIM.d / 2 + 0.036, 1.0];
  const qCase = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0.25, 0, 'YXZ'));
  const caseQ = qPinv.clone().multiply(qCase);
  const caseP = new THREE.Vector3(CASE[0] - PP.x, CASE[1] - PP.y, CASE[2] - PP.z).applyQuaternion(qPinv);
  // slides out to the left behind the phone first, so it never covers the screen
  const caseK1 = [-1.0, 0.1, -0.12];
  const qI = new THREE.Quaternion();
  const qA = new THREE.Quaternion();
  const qB = new THREE.Quaternion();

  // heat: warm motes that rise along the edges of the phone
  const rnd = seeded(11);
  const HEAT = Array.from({ length: 18 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (0.6 + rnd() * 0.1), ph: rnd(), sp: 0.22 + rnd() * 0.16, r: 0.07 + rnd() * 0.07, y0: -1.0 + rnd() * 0.6 }));
  const heat = (t, k) => {
    if (k <= 0) return [];
    const out = [];
    for (const h of HEAT) {
      const f = (t * h.sp + h.ph) % 1;
      const p = ph(h.x + 0.04 * Math.sin(t * 1.3 + h.ph * 9), h.y0 + f * 2.5, -0.03);
      out.push(sprite([ZONES.soft + p[0], p[1], p[2]], h.r * (0.7 + f), [1.0, 0.4, 0.14], 0.3 * k * Math.sin(Math.PI * f), true));
    }
    return out;
  };

  function draw(t) {
    ST.begin();
    ST.zone('soft');
    // the screen
    if (t < B3) ST.ui(PH, { mode: 'apps', rows: APPS, sub: '9 AKTIF', accent: acc });
    else if (t < tBoot) ST.ui(PH, { mode: 'frozen', spin: 0.3, accent: acc });
    else if (t < tCharge) ST.ui(PH, { mode: 'restart', accent: acc });
    else if (t < B6) ST.ui(PH, { mode: 'battery', pct: 13, bolt: '#7fd1a8', title: 'MENGISI', titleColor: '#7fd1a8', sub: 'KEMBALI NORMAL' });
    else ST.ui(PH, { mode: 'hot' });
    // the app tokens: running, frozen, spinning through the restart, then gone
    Z.tokens.forEach((tk, i) => {
      const p = TOKPOS[i];
      let y = p[1];
      let sc = 1;
      let ry = 0;
      if (t < B3) {
        const t0 = tAplikasi + i * 0.22;
        y += 0.07 * Math.sin(t * 2.2 + i * 1.3) * prog(t, t0, t0 + 0.3);
        sc = 1 + 0.18 * Math.sin(Math.PI * prog(t, t0, t0 + 0.5));
      } else if (t < B4) y += 0.07 * Math.sin(B3 * 2.2 + i * 1.3);
      else if (t < tCharge) ry = (t - B4) * 5.5 * (1 - prog(t, tCharge - 0.6, tCharge));
      else if (t < B6) y += 0.04 * Math.sin(t * 1.6 + i * 1.3);
      else sc = 1 - E.inCubic(prog(t, B6 + 0.1, B6 + 0.6));
      tk.visible = sc > 0.01;
      tk.position.set(p[0], y, p[2]);
      tk.rotation.set(-0.12, ry, 0);
      tk.scale.setScalar(sc);
    });
    // the case: off the phone and onto the bench
    const k1 = E.inOutCubic(prog(t, tCase0, tCase0 + 0.55));
    const k2 = E.inOutCubic(prog(t, tCase0 + 0.5, tCase0 + 1.2));
    Z.case.position.set(lerp(lerp(0, caseK1[0], k1), caseP.x, k2), lerp(lerp(0, caseK1[1], k1), caseP.y, k2), lerp(lerp(0, caseK1[2], k1), caseP.z, k2));
    qA.copy(qI).slerp(caseQ, k2);
    Z.case.quaternion.copy(qA);
    const hk = prog(t, B6 + 0.2, B6 + 0.9) * (1 - 0.55 * prog(t, tDingin, END));
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites: heat(t, hk) }));
  }

  function over(t) {
    plate('PENYEBAB 5', W / 2, 392, rise(t, tSoftware - 0.15) * span(t, tSoftware - 0.15, B2 + 0.1), { align: 'center', size: 44, fill: acc });
    if (t >= B2 && t < B3 + 0.4) {
      const o = span(t, B2 + 0.8, B3 + 0.2);
      plate('APLIKASI LATAR BELAKANG', W / 2, 392, rise(t, tAplikasi - 0.15) * o, { align: 'center', size: 40, fill: acc });
      meter(215, 1270, 120, 0.88, C.red, rise(t, tMemakai - 0.2, 0.6) * o, { label: 'BOROS', sub: 'LEBIH DARI YANG MASUK' });
    }
    if (t >= B3 && t < B4 + 0.4) {
      const o = span(t, B3 + 0.8, B4 + 0.2);
      plate('SISTEM MACET', W / 2, 392, rise(t, tSistem - 0.2) * o, { align: 'center', size: 44, fill: C.red, color: '#fff' });
      const a = px(ph(0.5, 0.95, 0.1));
      stamp('MACET', Math.min(a.x + 190, W - 215), a.y - 20, 76, C.red, rise(t, tMacet - 0.1, 0.35) * o);
    }
    if (t >= B4 && t < B5 + 0.4) {
      const o = span(t, B4 + 0.8, B5 + 0.2);
      plate('RESTART HP', W / 2, 392, rise(t, tRestart - 0.15) * o, { align: 'center', size: 44, fill: acc });
      const a = px(ph(0.42, 0.5, 0.08));
      ok(a.x + 180, a.y, 44, rise(t, tCharge + 0.15, 0.4) * o);
    }
    if (t >= B5 && t < B6 + 0.4) {
      const o = span(t, B5 + 0.7, B6 + 0.2);
      plate('KEMBALI MENGISI', W / 2, 392, rise(t, tKembali - 0.15) * o, { align: 'center', size: 44, fill: C.green });
      const a = px(ph(0.42, 0.5, 0.08));
      ok(a.x + 180, a.y, 44, rise(t, tKembali + 0.1, 0.4) * o);
    }
    if (t >= B6 && t < B7 + 0.4) {
      const o = span(t, B6 + 0.8, B7 + 0.2);
      plate('LEPAS CASING', W / 2, 392, rise(t, tLepas - 0.15) * o, { align: 'center', size: 44, fill: acc });
      const a = px([CASE[0] + 0.25, 0.12, CASE[2] - 0.7]);
      leader('BIARKAN DINGIN', a.x, a.y, a.x + 60, a.y - 250, C.blue, rise(t, tDingin - 0.15, 0.45) * o, { size: 34 });
    }
    if (t >= B7) {
      const o = span(t, B7 + 0.8, END);
      plate('SUHU TERLALU TINGGI', W / 2, 392, rise(t, tTinggi - 0.15) * o, { align: 'center', size: 44, fill: C.red, color: '#fff' });
      tag('PENGISIAN DIJEDA', W / 2, 1296, rise(t, tBerhenti - 0.1, 0.4) * o, { align: 'center', size: 30, color: C.red });
    }
  }

  return { draw, over };
}
