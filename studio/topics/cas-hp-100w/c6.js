// Chapter 6 — the takeaway: capability, not a threat; pick a good cable and a real charger; CTA.
import { heroScene } from './hero.js';
import { chargerModel } from './models.js';

export function chapter6(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, stamp, callout, ring, verdict, pop, prog, E, clamp, lerp, rr, rgba, card, P, faceOn, screenUI, bigPill, pillW, print100, draw3d, orbit, tube, mesh, slab, M, TAU, THREE, SANS } = K;
  const acc = CH.c6.accent;
  const hero = heroScene(K);

  const tA = s0('c6s1');
  const t100 = w0('c6s1', 9);
  const tAman = w0('c6s2', 0);
  const tAmbil = w0('c6s2', 5);
  const tC = s0('c6s3');
  const tKem = w0('c6s3', 7);
  const tAnc = w0('c6s3', 8);
  const tD = s0('c6s4');
  const tBagus = w0('c6s4', 4);
  const tCharger = w0('c6s4', 6);
  const tSertif = w0('c6s4', 8);
  const tE = s0('c6s5');
  const tTipis = w0('c6s5', 3);
  const tBatas = w0('c6s5', 6);
  const t5A = w0('c6s5', 11);
  const tF = s0('c6s6');
  const tMurah = w0('c6s6', 2);
  const tJelas = w0('c6s6', 5);
  const tG = s0('c6s7');
  const tGiliran = w0('c6s7', 1);
  const tBerapa = w0('c6s7', 3);
  const tH = s0('c6s8');
  const tTulis = w0('c6s8', 0);
  const endA = tD - 0.15;
  const endB = tG - 0.15;
  const endC = K.vo.total + 1;

  ev('whoosh', tA - 0.25, { gain: 0.6 });
  ev('pop', t100, { gain: 0.8 });
  ev('thud', tAman);
  ev('ding', tAman + 0.12, { gain: 0.6 });
  ev('pop', tAmbil, { gain: 0.8 });
  ev('whoosh', tC - 0.2, { gain: 0.6 });
  ev('ding', tKem, { gain: 0.7 });
  ev('error', tAnc, { gain: 0.6 });
  ev('whoosh', tD - 0.25);
  ev('pop', tD, { gain: 0.7 });
  ev('ding', tBagus, { gain: 0.6 });
  ev('pop', tCharger, { gain: 0.8 });
  ev('ding', tSertif, { gain: 0.6 });
  ev('pop', tE, { gain: 0.7 });
  ev('error', tBatas, { gain: 0.6 });
  ev('pop', t5A);
  ev('ding', t5A + 0.12, { gain: 0.6 });
  ev('whoosh', tF - 0.2, { gain: 0.6 });
  ev('error', tMurah, { gain: 0.7 });
  ev('pop', tJelas, { gain: 0.6 });
  ev('whoosh', tG - 0.25);
  ev('pop', tGiliran, { gain: 0.8 });
  ev('pop', tBerapa);
  ev('chime', tBerapa + 0.2, { gain: 0.5 });
  ev('pop', tH, { gain: 0.8 });
  for (let i = 0; i < 8; i++) ev('keypop', tTulis + 0.1 + i * 0.11, { gain: 0.6 });

  const screenOn = (ph, f, o) => faceOn(ph.userData.screen, 0, 0, 0.022, 0.7, 0, 0.022, 0, -1.5, 0.022, () => screenUI(1, f, o));
  const tw = (str, fs) => {
    ctx.font = `700 ${fs}px ${SANS}`;
    return ctx.measureText(str).width;
  };

  // ---- A: safe; capability, not a threat
  function shotA(t) {
    stage(t, tA, endA, (t) => {
      hero.update(0.1, 0.1, 0.065);
      hero.lift(0, 0);
      hero.charger.userData.ledMat.emissiveIntensity = 1.6;
      const yaw = lerp(-0.4, 0.1, prog(t, tA - 0.3, endA));
      const tg = [0.45, 0.9, 0.1];
      draw3d(hero.root, orbit(tg, yaw, 0.72, 26), tg, { r: 5.0, center: [0.45, 0.1], accent: acc });
      print100(hero.charger, 1);
      screenOn(hero.phone, 0.12 + 0.5 * prog(t, tA, endA));
      const pc = P(-0.3, 0.95, -2.9);
      ring(pc.x, pc.y, t, t100, acc, { r0: 30, r1: 230, lw: 7 });
      if (t > tAman - 0.05 && t < tC + 0.1) stamp('AMAN', 540, 440, t, tAman, C.green, { icon: 'check', fs: 130 });
      const ka = pop(t, tAmbil, 0.36) * (1 - prog(t, tC - 0.3, tC));
      bigPill('AMBIL SESUAI KEBUTUHAN', 540, 1300, C.cyan, ka, { fs: 40 });
      const kk = pop(t, tKem, 0.36);
      const w1 = bigPill('KEMAMPUAN', 290, 430, C.green, kk, { fs: 48, h: 92 });
      verdict('check', 290 + w1 / 2 + 8, 430 - 44, 30, t, tKem + 0.15, C.green);
      const kn = pop(t, tAnc, 0.36);
      const w2 = bigPill('ANCAMAN', 770, 430, C.red, kn, { fs: 48, h: 92 });
      verdict('cross', 770 + w2 / 2 + 8, 430 - 44, 30, t, tAnc + 0.15, C.red);
    });
  }

  // ---- B: good cable, real charger; thin cables limit the current; avoid cheap chargers
  const rootB = new THREE.Group();
  const good = chargerModel();
  good.scale.setScalar(0.72);
  good.position.set(1.55, 0, -1.7);
  good.rotation.y = -0.35;
  const bad = new THREE.Group();
  bad.add(mesh(slab(1.1, 1.1, 1.1, 0.16, 0.07), M('#3a3d48', { roughness: 0.7 }), 0, 0.55, 0));
  bad.add(mesh(slab(0.5, 0.17, 0.08, 0.08, 0.02), M('#0c0d12', { roughness: 0.4 }), 0, 0.55, 0.55));
  bad.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.5, -0.5), new THREE.Vector3(0.2, 0.25, -1.2), new THREE.Vector3(1.0, 0.1, -2.0), new THREE.Vector3(2.2, 0.08, -2.5)]), 24, 0.06, 8), M('#1c1e26', { roughness: 0.7 })));
  bad.position.set(2.35, 0, 1.3);
  bad.rotation.y = -0.5;
  const mkCable = (x, r, color) => {
    const g = new THREE.Group();
    const pts = [
      [0, r, -2.6],
      [0.25, r, -1.6],
      [-0.25, r, -0.6],
      [0.2, r, 0.4],
      [0, r + 0.02, 1.25],
    ];
    g.add(mesh(tube(pts, r, { segs: 48, radial: 10 }), M(color, { roughness: 0.55 })));
    const plug = new THREE.Group();
    plug.add(mesh(slab(0.72, 0.28, 0.62, 0.11, 0.04), M('#e6e8ee', { roughness: 0.5 }), 0, 0, 0.1), mesh(slab(0.56, 0.16, 0.44, 0.08, 0.02), M('#c5ccd8', { roughness: 0.3, metalness: 0.9 }), 0, 0, 0.6));
    plug.position.set(0, 0.16, 1.25);
    g.add(plug);
    g.position.set(x, 0, 0);
    return g;
  };
  const thick = mkCable(-2.35, 0.14, '#e6e8ee');
  const thin = mkCable(-0.95, 0.045, '#c9ccd6');
  rootB.add(good, bad, thick, thin);

  function shotB(t) {
    stage(t, tD, endB, (t) => {
      const k1 = pop(t, tD - 0.05, 0.45);
      const k2 = pop(t, tE - 0.05, 0.45);
      const k3 = pop(t, tF - 0.05, 0.45);
      good.visible = thick.visible = k1 > 0;
      good.scale.setScalar(Math.max(0.001, k1) * 0.72);
      thick.scale.setScalar(Math.max(0.001, k1));
      thin.visible = k2 > 0;
      thin.scale.setScalar(Math.max(0.001, k2));
      bad.visible = k3 > 0;
      bad.scale.setScalar(Math.max(0.001, k3));
      good.userData.ledMat.emissiveIntensity = 1.6;
      const yaw = lerp(0.16, 0.04, prog(t, tD, endB));
      const tg = [0, 0.3, 0];
      draw3d(rootB, orbit(tg, yaw, 0.8, 27), tg, { r: 4.9, center: [0, 0], accent: acc });
      print100(good, 1);
      faceOn(bad, 0, 1.1, 0, 0.5, 1.1, 0, 0, 1.1, 0.5, () => {
        ctx.fillStyle = '#8b90a0';
        ctx.font = `900 54px ${SANS}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', 0, 0);
      });
      // good cable
      const pk = P(-2.35, 0.2, -0.6);
      const kc = pop(t, tBagus - 0.5, 0.36);
      if (kc > 0) {
        callout('KABEL USB-C BAGUS', 40, 372, pk.x, pk.y - 6, C.green, clamp(kc), { h: 64, fs: 30, from: 'bottom' });
        verdict('check', 40 + pillW('KABEL USB-C BAGUS', 30) - 4, 372 - 4, 28, t, tBagus, C.green);
      }
      // real charger
      const pg = P(1.55, 0.95, -1.7);
      const kg = pop(t, tCharger, 0.36);
      if (kg > 0) {
        callout('CHARGER ASLI', 540, 372, pg.x, pg.y - 4, C.green, clamp(kg), { h: 64, fs: 30, from: 'bottom' });
        verdict('check', 540 + pillW('CHARGER ASLI', 30) - 4, 372 - 4, 28, t, tSertif, C.green);
        const ks = pop(t, tSertif, 0.34);
        if (ks > 0) {
          const w = pillW('atau bersertifikat', 26);
          ctx.save();
          ctx.translate(552 + w / 2, 478);
          ctx.scale(ks, ks);
          K.pill(ctx, -w / 2, -27, 'atau bersertifikat', '#4a5370', { h: 54, fs: 26 });
          ctx.restore();
        }
      }
      // thin cable limits the current
      const pt = P(-0.95, 0.12, 1.2);
      const kt = pop(t, tTipis, 0.36);
      if (kt > 0) {
        callout('TERLALU TIPIS', 350, 1250, pt.x, pt.y + 40, C.red, clamp(kt), { h: 64, fs: 30, from: 'top' });
        verdict('cross', 350 + pillW('TERLALU TIPIS', 30) - 4, 1250 - 4, 28, t, tBatas, C.red);
        sans('arus terbatas', 362, 1350, 28, 'rgba(255,255,255,0.7)', { baseline: 'middle', alpha: prog(t, tBatas, tBatas + 0.3) });
      }
      const k5 = pop(t, t5A, 0.36);
      bigPill('5A', 200, 1220, acc, k5, { fs: 64, h: 108 });
      // cheap charger
      const pb = P(2.35, 0.9, 1.3);
      const km = pop(t, tMurah, 0.36);
      if (km > 0) {
        callout('CHARGER MURAH', 690, 1250, pb.x, pb.y + 30, C.red, clamp(km), { h: 64, fs: 30, from: 'top' });
        verdict('cross', 690 + pillW('CHARGER MURAH', 30) - 4, 1250 - 4, 28, t, tMurah + 0.2, C.red);
        sans('spesifikasi tidak jelas', 702, 1350, 28, 'rgba(255,255,255,0.7)', { baseline: 'middle', alpha: prog(t, tJelas, tJelas + 0.3) });
      }
    });
  }

  // ---- C: your turn
  function shotC(t) {
    stage(t, tG, endC, (t) => {
      hero.update(0.1, 0.1, 0.065);
      hero.lift(0, 0);
      hero.charger.userData.ledMat.emissiveIntensity = 1.6;
      const yaw = lerp(-0.2, 0.22, prog(t, tG - 0.3, endC));
      const tg = [0.45, 1.2, 0.1];
      draw3d(hero.root, orbit(tg, yaw, 0.72, 27), tg, { r: 5.0, center: [0.45, 0.1], accent: acc });
      print100(hero.charger, 1);
      screenOn(hero.phone, 0.62, { label: '?' });
      const kq = pop(t, tBerapa, 0.4);
      if (kq > 0) {
        ctx.save();
        ctx.translate(540, 425);
        ctx.scale(kq, kq);
        card(-440, -116, 880, 232, { glow: acc, glowA: 0.28 });
        sans('BERAPA WATT', 0, -44, 68, '#ffffff', { align: 'center', baseline: 'middle' });
        sans('CHARGER HP KAMU?', 0, 46, 56, acc, { align: 'center', baseline: 'middle' });
        ctx.restore();
        ring(540, 425, t, tBerapa, acc, { r0: 80, r1: 520, lw: 8 });
      }
      const kc = pop(t, tH - 0.1, 0.4);
      if (kc > 0) {
        const str = 'Tulis watt charger HP kamu...';
        const n = Math.floor(clamp((t - tTulis) / 0.9) * str.length);
        const shown = str.slice(0, n);
        ctx.save();
        ctx.translate(540, 1300);
        ctx.scale(kc * (1 + 0.012 * Math.sin(t * 5)), kc * (1 + 0.012 * Math.sin(t * 5)));
        rr(ctx, -440, -80, 880, 160, 80);
        ctx.fillStyle = 'rgba(20,26,52,0.96)';
        ctx.shadowColor = rgba(acc, 0.5);
        ctx.shadowBlur = 30;
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.lineWidth = 5;
        ctx.strokeStyle = acc;
        ctx.stroke();
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.arc(-356, 0, 48, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#0b0d14';
        ctx.beginPath();
        ctx.arc(-356, -12, 16, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-356, 40, 28, Math.PI, 0);
        ctx.fill();
        sans(shown, -282, 0, 40, n ? '#ffffff' : 'rgba(255,255,255,0.5)', { baseline: 'middle' });
        if (Math.floor(t * 2.5) % 2 === 0) {
          ctx.fillStyle = acc;
          ctx.fillRect(-282 + tw(shown, 40) + 8, -26, 5, 52);
        }
        ctx.restore();
      }
    }, { hold: true });
  }

  return [
    { a: 'c6s1', b: 'c6s3', endT: endA, draw: shotA },
    { a: 'c6s4', b: 'c6s6', endT: endB, draw: shotB },
    { a: 'c6s7', b: 'c6s8', endT: endC, until: K.vo.total + 1, draw: shotC },
  ];
}
