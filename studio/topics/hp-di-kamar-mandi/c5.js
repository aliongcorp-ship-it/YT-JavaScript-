// Chapter 5 — what to do. Leave the phone outside; if it has to come in, keep it away from the shower
// and wet hands, never charge it in a damp room, and use a waterproof pouch. A wet phone gets a cloth
// and moving air, never a hair dryer and never a bowl of rice.
export function c5(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, draw3d, disp, mono, tag, plate, card, badge, ok, ban, stamp, leader, ico, arrow, sprite, at, hash, MOVE, TAU, THREE } = K;
  const { M, DIM, props } = ST;
  const ch = CH.c5;
  const acc = ch.accent;
  const B = s0('c5s2') - 0.35;
  const Cc = s0('c5s3') - 0.35;
  const D = s0('c5s4') - 0.35;
  const Ee = s0('c5s5') - 0.35;
  const F = s0('c5s6') - 0.35;
  const END = ch.end + 0.5;
  const tTinggal = wt('c5s1', 'tinggalkan');
  const tJauh = wt('c5s2', 'jauhkan');
  const tBasah = wt('c5s2', 'basah');
  const tMengisi = wt('c5s3', 'mengisi');
  const tLembap = wt('c5s3', 'lembap');
  const tKantong = wt('c5s4', 'kantong');
  const tEkstra = wt('c5s4', 'perlindungan');
  const tKain = wt('c5s5', 'kain');
  const tAngin = wt('c5s5', 'berangin');
  const tPengering = wt('c5s6', 'pengering');
  const tBeras = wt('c5s6', 'beras');

  K.ev('pop', tTinggal, { gain: 0.6 });
  K.ev('whoosh', B, { gain: 0.6 });
  K.ev('pop', tJauh, { gain: 0.6 });
  K.ev('error', tBasah, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.6 });
  K.ev('error', tMengisi, { gain: 0.6 });
  K.ev('whoosh', D, { gain: 0.6 });
  K.ev('pop', tKantong, { gain: 0.6 });
  K.ev('tick', tEkstra, { gain: 0.5 });
  K.ev('whoosh', Ee, { gain: 0.6 });
  K.ev('pop', tKain, { gain: 0.6 });
  K.ev('pop', tAngin, { gain: 0.5 });
  K.ev('whoosh', F, { gain: 0.6 });
  K.ev('error', tPengering, { gain: 0.6 });
  K.ev('error', tBeras, { gain: 0.6 });

  const uiLock = (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#16343c');
    bg.addColorStop(1, '#091418');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.font = '800 96px InterTight';
    g.fillText('09.41', w / 2, 250);
    g.font = '600 24px Inter';
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.fillText('Kamis, 3 Desember', w / 2, 300);
    g.textAlign = 'left';
  };
  const uiDim = (g, w, h) => {
    g.fillStyle = '#0b1f24';
    g.fillRect(0, 0, w, h);
  };

  // ---------------------------------------------------------------- cameras
  const camA = rig(
    [
      [ch.start, { look: [-11.6, 1.0, -1.6], yaw: -62, pitch: 16, dist: 15.5, fov: 30, blur: 60, focus: [-12, 0.1, -2.2] }],
      [B, { look: [-11.6, 1.0, -1.6], yaw: -55, pitch: 16, dist: 14, fov: 30, blur: 70, focus: [-12, 0.1, -2.2] }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [2.6, 2.3, 0.4], yaw: -8, pitch: 9, dist: 20.5, fov: 30, blur: 30, focus: [1.9, 0.1, 0.6] }],
      [Cc, { look: [2.6, 2.3, 0.4], yaw: 0, pitch: 9, dist: 19, fov: 30, blur: 30, focus: [1.9, 0.1, 0.6] }],
    ],
    { flow: true },
  );
  const camC = rig(
    [
      [Cc, { look: [2.2, 0.6, 0.6], yaw: -14, pitch: 20, dist: 11.5, fov: 30, blur: 50, focus: [2.2, 0.4, 0.4] }],
      [D, { look: [2.2, 0.6, 0.6], yaw: -6, pitch: 19, dist: 10.8, fov: 30, blur: 55, focus: [2.2, 0.4, 0.4] }],
    ],
    { flow: true },
  );
  const camD = rig(
    [
      [D, { look: [1.9, 0.25, 0.6], yaw: 14, pitch: 24, dist: 8.4, fov: 30, blur: 70, focus: [1.9, 0.3, 0.6] }],
      [Ee, { look: [1.9, 0.25, 0.6], yaw: 6, pitch: 23, dist: 7.8, fov: 30, blur: 80, focus: [1.9, 0.3, 0.6] }],
    ],
    { flow: true },
  );
  const camE = rig(
    [
      [Ee, { look: [2.0, 0.3, 0.7], yaw: -16, pitch: 28, dist: 9.6, fov: 30, blur: 60, focus: [1.9, 0.15, 0.6] }],
      [F, { look: [2.0, 0.3, 0.7], yaw: -6, pitch: 26, dist: 9, fov: 30, blur: 70, focus: [1.9, 0.15, 0.6] }],
    ],
    { flow: true },
  );
  const camF = rig(
    [
      [F, { look: [1.46, 0.9, 1.0], yaw: 4, pitch: 15, dist: 18.6, fov: 30, blur: 45, focus: [0.9, 0.5, 0.8] }],
      [END, { look: [1.46, 0.9, 1.0], yaw: 0, pitch: 14, dist: 17.8, fov: 30, blur: 50, focus: [0.9, 0.5, 0.8] }],
    ],
    { flow: true },
  );
  const SM = { center: [2, 2, 0], half: 18 };
  const CHG = [2.9, -0.2];
  const box = new THREE.Box3();
  const low = (o) => {
    o.updateWorldMatrix(true, true);
    box.setFromObject(o);
    return box.min.y;
  };
  /** Moving air: soft puffs that travel across the phone. */
  const breeze = (t, a) => {
    const out = [];
    for (let i = 0; i < 8; i++) {
      const f = (t * 0.35 + i * 0.29) % 1;
      out.push(sprite([0.2 + f * 3.6, 0.5 + (i % 3) * 0.45, 0.2 + (i % 4) * 0.4], 0.5, [0.85, 0.95, 1.0], a * Math.sin(Math.PI * f), false));
    }
    return out;
  };
  /** Hot air leaving the dryer. */
  const hot = (t) => {
    const out = [];
    for (let i = 0; i < 22; i++) {
      const h1 = hash(i * 2.9 + 51);
      const h2 = hash(i * 4.3 + 52);
      const f = (t * (0.7 + h1 * 0.4) + h2) % 1;
      out.push(sprite([0.4 + f * 0.8, 1.62 + (h1 - 0.5) * 0.5 * (0.4 + f), 1.0 + (h2 - 0.5) * 0.5 * (0.4 + f)], 0.05 + f * 0.1, [1.2, 0.6, 0.25], 0.5 * (1 - f), true));
    }
    return out;
  };

  function draw(t) {
    if (t < B) {
      ST.begin({ phone: true, zone: 'hall' });
      ST.lie(M, -12, -2.2, 0.2);
      ST.screen(M, 'lock', uiLock);
      const f = ST.fx(t, { steam: 0, spray: 0 });
      shot(t, ch.start - 0.3, B, () => draw3d(ST.root, camA(t), { ...f, sm: SM }));
    } else if (t < Cc) {
      ST.begin({ phone: true });
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.screen(M, 'lock', uiLock);
      const f = ST.fx(t, { steam: 0.8, spray: 1 });
      shot(t, B, Cc, () => draw3d(ST.root, camB(t), { ...f, sm: SM }));
    } else if (t < D) {
      ST.begin({ phone: true, charger: true, cable: true });
      props.charger.position.set(CHG[0], 0, CHG[1]);
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.cableTo(CHG[0], CHG[1], M, 0);
      ST.screen(M, 'lock', uiLock);
      const f = ST.fx(t, { steam: 1, spray: 1 });
      shot(t, Cc, D, () => draw3d(ST.root, camC(t), { ...f, sm: SM }));
    } else if (t < Ee) {
      ST.begin({ phone: true, pouch: true });
      props.pouch.rotation.x = -Math.PI / 2;
      props.pouch.rotation.y = 0.25;
      props.pouch.position.set(1.9, 0.24, 0.6);
      ST.lie(M, 1.9, 0.6, 0.25, 0.06);
      ST.screen(M, 'lock', uiLock);
      const f = ST.fx(t, { steam: 0.6, spray: 1 });
      shot(t, D, Ee, () => draw3d(ST.root, camD(t), { ...f, sm: SM }));
    } else if (t < F) {
      ST.begin({ phone: true, cloth: true, wet: 1 - 0.75 * prog(t, tKain - 0.2, tKain + 1.4) });
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.screen(M, 'dim', uiDim);
      // the cloth slides over the phone and back to the side
      const k = E.outCubic(prog(t, tKain - 0.9, tKain - 0.1)) * (1 - E.inCubic(prog(t, tKain + 0.9, tKain + 1.7)));
      props.cloth.rotation.x = -Math.PI / 2;
      props.cloth.rotation.y = 0.25 + Math.sin(t * 5) * 0.06 * k;
      props.cloth.position.set(lerp(3.3, 2.0, k), lerp(0.03, 0.2, k), lerp(1.5, 0.7, k));
      const f = ST.fx(t, { steam: 0.3, spray: 0, extra: breeze(t, 0.1 * prog(t, tAngin - 0.6, tAngin + 0.4)) });
      shot(t, Ee, F, () => draw3d(ST.root, camE(t), { ...f, sm: SM }));
    } else {
      ST.begin({ phone: true, dryer: true, bowl: true, wet: 1 });
      ST.lie(M, 0.9, 0.6, 0.25);
      ST.screen(M, 'dim', uiDim);
      props.dryer.rotation.y = Math.PI / 2;
      props.dryer.position.set(-0.4, 0, 1.0);
      props.dryer.position.y = -low(props.dryer) + 0.02;
      props.bowl.position.set(2.7, 0, 1.2);
      const f = ST.fx(t, { steam: 0.3, spray: 0, extra: hot(t) });
      shot(t, F, END, () => draw3d(ST.root, camF(t), { ...f, sm: SM }));
    }
  }

  function over(t) {
    if (t < B) {
      const out = span(t, ch.start, B);
      const q = P(-12, 0.15, -2.2);
      leader('DI LUAR KAMAR MANDI', q.x, q.y, 560, 620, acc, rise(t, tTinggal) * out, { sub: 'TEMPAT KERING', size: 34 });
      ok(q.x + 190, q.y - 10, 44, rise(t, tTinggal + 0.3) * out);
    } else if (t < Cc) {
      const out = span(t, B, Cc);
      plate('JAUHKAN DARI SHOWER', W / 2, 430, rise(t, tJauh) * out, { align: 'center', size: 46, fill: acc });
      const k = rise(t, tBasah) * out;
      card(60, 1190, 520, 130, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ico('drop', 130, 1255, 60, C.blue);
        ban(130, 1255, 46, k);
        disp('TANGAN BASAH', 200, 1270, 44, C.white, { weight: 800 });
        ctx.restore();
      }
    } else if (t < D) {
      const out = span(t, Cc, D);
      const q = P(CHG[0], 0.4, CHG[1]);
      ban(q.x, q.y, 120, rise(t, tMengisi) * out);
      plate('JANGAN MENGISI DAYA', W / 2, 430, rise(t, tMengisi) * out, { align: 'center', size: 46 });
      plate('DI RUANGAN LEMBAP', W / 2, 525, rise(t, tLembap) * out, { align: 'center', size: 42, fill: C.red, color: C.white });
    } else if (t < Ee) {
      const out = span(t, D, Ee);
      plate('KANTONG KEDAP AIR', W / 2, 430, rise(t, tKantong) * out, { align: 'center', size: 46, fill: acc });
      tag('PERLINDUNGAN EKSTRA', W / 2, 520, rise(t, tEkstra) * out, { align: 'center', size: 28 });
    } else if (t < F) {
      const out = span(t, Ee, F);
      plate('KERINGKAN DENGAN KAIN', W / 2, 430, rise(t, tKain - 0.4) * out, { align: 'center', size: 44 });
      const k = rise(t, tAngin) * out;
      card(250, 1190, 580, 130, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ok(325, 1255, 42, k);
        disp('DI TEMPAT BERANGIN', 390, 1270, 42, C.white, { weight: 800 });
        ctx.restore();
      }
    } else {
      const out = span(t, F, END);
      const d = P(-0.4, 1.6, 1.0);
      ban(d.x, d.y, 130, rise(t, tPengering) * out);
      plate('JANGAN PENGERING RAMBUT', W / 2, 430, rise(t, tPengering) * out, { align: 'center', size: 42, fill: C.red, color: C.white });
      const b = P(2.7, 0.6, 1.2);
      ban(b.x, b.y, 130, rise(t, tBeras) * out);
      plate('JANGAN BERAS', W / 2, 525, rise(t, tBeras) * out, { align: 'center', size: 42, fill: C.red, color: C.white });
    }
  }
  return { draw, over };
}
