// Chapter 4 — battery. Two identical 5.000 mAh cells: the efficient chip makes one last, the hungry
// one drains the other. Then fast charging, and the rule "capacity is not everything".
export function c4(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, rise, span, rig, draw3d, plate, tag, badge, bigNum, ban, ico, pulse, lerp, MOVE } = K;
  const { batA, batB, chipA, chipH, dock, batC, bolt, pods } = ST;
  const ch = CH.c4;
  const acc = ch.accent;
  const A = ch.start;
  const END = ch.end + 0.5;
  const tKapasitas = wt('c4s1', 'Kapasitas');
  const tBesar = wt('c4s1', 'besar');
  const tAwet = wt('c4s1', 'awet.');
  const B = s0('c4s2') - 0.2;
  const tHemat = wt('c4s2', 'hemat');
  const tTahan = wt('c4s2', 'tahan');
  const Cc = s0('c4s3') - 0.2;
  const tBoros = wt('c4s3', 'boros');
  const tCepat = wt('c4s3', 'cepat.');
  const D = s0('c4s4') - 0.2;
  const tIsi = wt('c4s4', 'isi');
  const t45 = wt('c4s4', '45 W');
  const tAtas = wt('c4s4', 'atas');
  const Ee = s0('c4s5') - 0.2;
  const tJangan = wt('c4s5', 'jangan');
  const tAngka = wt('c4s5', 'angka');
  const tEfisiensi = wt('c4s5', 'efisiensi');
  const F = s0('c4s6') - 0.2;
  const tCek = wt('c4s6', 'cek');
  const tChip = wt('c4s6', 'chipset,');
  const tRam = wt('c4s6', 'RAM,');
  const tBat = wt('c4s6', 'baterai.');
  const GREEN = [0.2, 1.0, 0.5];
  const RED = [1.0, 0.22, 0.1];
  const AMBER = [1.0, 0.66, 0.16];

  K.ev('whoosh', A + 0.1, { gain: 0.5 });
  K.ev('pop', tKapasitas - 0.05, { gain: 0.5 });
  K.ev('pop', tBesar - 0.05, { gain: 0.6 });
  K.ev('tick', tAwet, { gain: 0.5 });
  K.ev('whoosh', B, { gain: 0.5 });
  K.ev('pop', tHemat - 0.05, { gain: 0.6 });
  K.ev('ding', tTahan - 0.05, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.5 });
  K.ev('pop', tBoros - 0.05, { gain: 0.6 });
  K.ev('error', tCepat - 0.2, { gain: 0.4 });
  K.ev('whoosh', D - 0.05, { gain: 0.6 });
  K.ev('pop', tIsi - 0.05, { gain: 0.5 });
  K.ev('chime', t45 - 0.05, { gain: 0.6 });
  K.ev('whoosh', Ee - 0.05, { gain: 0.6 });
  K.ev('error', tAngka - 0.05, { gain: 0.4 });
  K.ev('ding', tEfisiensi - 0.05, { gain: 0.55 });
  K.ev('whoosh', F - 0.05, { gain: 0.6 });
  K.ev('pop', tCek - 0.05, { gain: 0.5 });
  K.ev('ding', tChip, { gain: 0.5 });
  K.ev('ding', tRam, { gain: 0.5 });
  K.ev('ding', tBat, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const BOTH = { look: [0, 1.15, 0.2], pitch: 8 };
  const LEFT = { look: [-1.72, 0.95, 0.7], pitch: 24 };
  const RIGHT = { look: [1.72, 0.95, 0.7], pitch: 24 };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const cam1 = rig([
    [A, { ...BOTH, yaw: -3, dist: 17.8, fov: 30, blur: 0 }],
    [B - 0.3, { ...BOTH, yaw: 1, dist: 17.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [B + 0.6, { ...LEFT, yaw: -5, dist: 14.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [Cc - 0.2, { ...LEFT, yaw: -1, dist: 14.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [Cc + 0.6, { ...RIGHT, yaw: 5, dist: 14.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [D, { ...RIGHT, yaw: 2, dist: 14.0, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);
  const camD = rig([
    [D, { look: [0, 1.75, 0], yaw: -5, pitch: 6, dist: 16.6, fov: 30, blur: 0 }],
    [Ee, { look: [0, 1.75, 0], yaw: 4, pitch: 6, dist: 15.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);
  const cam2 = rig([
    [Ee, { look: [0, 1.05, 0.5], yaw: 3, pitch: 12, dist: 18.4, fov: 30, blur: 0 }],
    [F, { look: [0, 1.05, 0.5], yaw: -2, pitch: 12, dist: 17.6, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);
  const camP = rig(
    [
      [F, { look: [0, 1.0, -0.5], yaw: -5, pitch: 11, dist: 19.8, fov: 30, blur: 0 }],
      [END, { look: [0, 1.0, -0.5], yaw: 4, pitch: 11, dist: 18.8, fov: 30, blur: 0 }],
    ],
    { flow: true },
  );

  function draw(t) {
    ST.begin();
    chipA.visible = chipH.visible = true;
    if (t < D) {
      ST.zone('batt');
      // one pair at a time: the other battery and its chip slide out of the frame
      const awayA = E.inOutCubic(prog(t, Cc - 0.1, Cc + 0.4));
      const awayB = E.inOutCubic(prog(t, B - 0.1, B + 0.6)) * (1 - E.inOutCubic(prog(t, Cc, Cc + 0.55)));
      batA.position.x = chipA.position.x = -1.5 - 9 * awayA;
      batB.position.x = chipH.position.x = 1.5 + 9 * awayB;
      const kin = rise(t, B - 0.3, 0.3);
      chipA.visible = chipH.visible = kin > 0;
      chipA.scale.setScalar(Math.max(0.001, kin));
      chipH.scale.setScalar(Math.max(0.001, kin));
      // the efficient cell keeps its charge, the hungry one loses it
      const drain = E.inOutCubic(prog(t, tBoros - 0.3, D - 0.2));
      batA.userData.setLevel(0.95 - 0.12 * prog(t, B, D), GREEN);
      batB.userData.setLevel(lerp(0.95, 0.16, drain), mix(GREEN, RED, clamp(drain * 3)));
      const gA = span(t, B + 0.3, Cc, 0.5, 0.3);
      chipA.userData.glow(gA * (0.8 + 0.2 * Math.sin(t * 4)), [0.2, 1.0, 0.5]);
      chipH.userData.glow(span(t, Cc + 0.3, D, 0.5, 0.3) * (0.8 + 0.2 * Math.sin(t * 4)), [1.4, 0.3, 0.12]);
      draw3d(ST.root, ST.cam(cam1(t)), { ...ST.fx(t), alpha: 1 - prog(t, D - 0.3, D) });
    } else if (t < Ee) {
      ST.zone('dock');
      // charging: the bar fills, the ring breathes
      const f = prog(t, D + 0.2, Ee - 0.3);
      batC.userData.setLevel(lerp(0.12, 0.92, E.inOutCubic(f)), mix(AMBER, GREEN, f));
      dock.userData.ring(0.5 + 0.5 * Math.sin((t - D) * 4.5), [0.25, 1.0, 0.5]);
      const kb = rise(t, t45 - 0.35, 0.5);
      bolt.visible = kb > 0.01;
      bolt.position.set(0, 3.0 + (1 - kb) * 0.5, 0);
      bolt.scale.setScalar(0.85);
      draw3d(ST.root, ST.cam(camD(t)), { ...ST.fx(t), alpha: Math.min(prog(t, D, D + 0.3), 1 - prog(t, Ee - 0.3, Ee)) });
    } else if (t < F) {
      ST.zone('batt');
      batA.position.x = chipA.position.x = -1.5;
      batB.position.x = chipH.position.x = 1.5;
      chipA.scale.setScalar(1);
      chipH.scale.setScalar(1);
      batA.userData.setLevel(0.83, GREEN);
      batB.userData.setLevel(0.16, RED);
      chipA.userData.glow(0.7 + 0.3 * Math.sin(t * 4), [0.2, 1.0, 0.5]);
      chipH.userData.glow(0.7 + 0.3 * Math.sin(t * 4), [1.4, 0.3, 0.12]);
      draw3d(ST.root, ST.cam(cam2(t)), { ...ST.fx(t), alpha: Math.min(prog(t, Ee, Ee + 0.3), 1 - prog(t, F - 0.3, F)) });
    } else {
      ST.zone('pod');
      const ph = ST.pl[0].userData.h;
      pods.forEach((p) => {
        p.visible = true;
        p.position.y = ph;
      });
      draw3d(ST.root, ST.cam(camP(t)), { ...ST.fx(t), alpha: prog(t, F, F + 0.3) });
    }
  }

  /** Horizontal meter with a label on the left. */
  const bar = (label, x, y, w, frac, color, k) => {
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    K.rr(ctx, x, y - 14, w, 28, 14);
    ctx.fillStyle = 'rgba(236,231,221,0.16)';
    ctx.fill();
    K.rr(ctx, x, y - 14, Math.max(28, w * E.outCubic(clamp(frac)) * k), 28, 14);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
    tag(label, x, y - 52, k, { size: 26, color });
  };

  function over(t) {
    if (t < B + 0.2) {
      const o = span(t, tKapasitas - 0.2, B + 0.2);
      plate('KAPASITAS BESAR', W / 2, 392, rise(t, tKapasitas - 0.2) * o, { align: 'center', size: 46, fill: acc });
      const k = rise(t, tBesar - 0.1, 0.5) * o;
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        bigNum('5.000', 150, 1320, 130, C.paper, { unit: 'mAh', unitColor: acc });
        ctx.restore();
      }
      // "tidak selalu berarti awet"
      const ka = rise(t, tAwet - 0.15, 0.4) * o;
      plate('AWET?', 790, 1275, ka, { size: 46, fill: C.panel, color: C.paper });
    } else if (t < Cc) {
      const o = span(t, B + 0.2, Cc + 0.1);
      plate('CHIPSET HEMAT', W / 2, 392, rise(t, tHemat - 0.15) * o, { align: 'center', size: 46, fill: C.green });
      bar('LEBIH TAHAN LAMA', 250, 1348, 580, 0.95, C.green, rise(t, tTahan - 0.25, 0.6) * o);
    } else if (t < D) {
      const o = span(t, Cc + 0.2, D);
      plate('CHIPSET BOROS', W / 2, 392, rise(t, tBoros - 0.15) * o, { align: 'center', size: 46, fill: C.red });
      bar('LEBIH CEPAT HABIS', 250, 1348, 580, 0.4, C.red, rise(t, tCepat - 0.35, 0.6) * o);
    } else if (t < Ee) {
      const o = span(t, D + 0.2, Ee);
      plate('ISI DAYA CEPAT', W / 2, 392, rise(t, tIsi - 0.15) * o, { align: 'center', size: 46, fill: acc });
      const k = rise(t, t45 - 0.1, 0.5) * o;
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        bigNum('45', 770, 960, 140, C.paper, { unit: 'W', unitColor: acc });
        ctx.restore();
      }
      const k2 = rise(t, tAtas - 0.15, 0.45) * o;
      tag('KE ATAS', 790, 1020, k2, { size: 28, color: acc });
      badge('bolt', 790, 840, 40, k, acc);
    } else if (t < F) {
      const o = span(t, Ee + 0.2, F);
      plate('JANGAN CUMA ANGKA', W / 2, 392, rise(t, tJangan - 0.15) * o, { align: 'center', size: 46, fill: acc });
      const k1 = rise(t, tAngka - 0.1, 0.5) * o;
      badge('cross', 230, 1262, 32, k1, C.red);
      plate('ANGKA KAPASITAS', 280, 1262, k1, { size: 36, fill: C.panel, color: C.paper });
      const k2 = rise(t, tEfisiensi - 0.1, 0.5) * o;
      badge('check', 230, 1344, 32, k2, C.green);
      plate('EFISIENSI CHIPSET', 280, 1344, k2, { size: 36, fill: C.panel, color: C.paper });
    } else {
      const o = span(t, F + 0.2, END);
      plate('CEK TIGA HAL', W / 2, 392, rise(t, tCek - 0.15) * o, { align: 'center', size: 46, fill: acc });
      [['1 CHIPSET', tChip], ['2 RAM', tRam], ['3 BATERAI', tBat]].forEach(([txt, t0], i) => {
        const p = ST.pt(ST.podX[i], 0, ST.podZ[i] + 0.92);
        plate(txt, p.x, 1330, rise(t, t0 - 0.05, 0.4) * o, { align: 'center', size: 38, fill: C.green });
      });
    }
  }
  return { draw, over };
}
