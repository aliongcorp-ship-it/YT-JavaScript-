// Chapter 2 — 100 W is capacity, not pressure: the charger has a menu, the phone chooses.
import { chargerModel, phoneModel, trayModel } from './models.js';

export function chapter2(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, stamp, callout, ring, verdict, pop, prog, E, clamp, lerp, rr, rgba, card, P, faceOn, screenUI, bigPill, draw3d, orbit, pill, SANS, MONO, THREE } = K;
  const acc = CH.c2.accent;
  const root = new THREE.Group();
  const charger = chargerModel();
  const tray = trayModel(acc);
  const phone = phoneModel();
  phone.rotation.order = 'YXZ';
  root.add(charger, tray, phone);

  const tS = s0('c2s1');
  const tSanggup = w0('c2s1', 2);
  const tW = w0('c2s1', 4);
  const tKap = w0('c2s2', 2);
  const tTekan = w0('c2s2', 4);
  const tResto = s0('c2s3');
  const tMenu = w0('c2s3', 5);
  const tPilih = w0('c2s3', 6);
  const tPilih2 = w0('c2s3', 8);
  const tPaksa = s0('c2s4');
  const tMemaksa = w0('c2s4', 3);
  const tSebalik = s0('c2s5');
  const tPesan = w0('c2s5', 4);
  const tPesan2 = w0('c2s5', 6);
  const tKirim = w0('c2s5', 7);
  const tKirim2 = w0('c2s5', 9);
  const tJadi = s0('c2s6');
  const tW2 = w0('c2s6', 1);
  const tAncaman = w0('c2s6', 6);
  const ROWS = [
    ['5V', '3A', '15W'],
    ['9V', '3A', '27W'],
    ['15V', '3A', '45W'],
    ['20V', '3A', '60W'],
    ['20V', '5A', '100W'],
  ];
  ev('pop', tS - 0.2);
  ev('whoosh', tSanggup - 0.1, { gain: 0.6 });
  ev('ding', tW + 0.45, { gain: 0.6 });
  ev('pop', tKap);
  ev('error', tTekan, { gain: 0.7 });
  ev('whoosh', tResto - 0.45);
  ROWS.forEach((r, i) => ev('pop', tResto + 0.75 + i * 0.22, { gain: 0.6 }));
  ev('click', tPilih2, { gain: 0.8 });
  ev('whoosh', tPaksa - 0.3, { gain: 0.6 });
  ev('error', tMemaksa, { gain: 0.8 });
  ev('whoosh', tSebalik - 0.2, { gain: 0.6 });
  ev('pop', tPesan);
  ev('click', tPesan2 + 0.55, { gain: 0.8 });
  ev('pop', tKirim);
  ev('chime', tKirim2 + 0.2, { gain: 0.6 });
  ev('whoosh', tJadi - 0.4);
  ev('pop', tW2, { gain: 0.8 });
  ev('thud', tAncaman);
  ev('ding', tAncaman + 0.12, { gain: 0.6 });

  const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

  function state(t) {
    const kB = E.inOutCubic(prog(t, tResto - 0.5, tResto + 0.25));
    const kC = E.inOutCubic(prog(t, tJadi - 0.45, tJadi + 0.3));
    let p = mix3([-1.5, 0, 0], [-2.02, 0, -0.3], kB);
    p = mix3(p, [0, 0, 0.5], kC);
    charger.position.set(p[0], p[1], p[2]);
    charger.rotation.y = lerp(lerp(0.55, 1.0, kB), 0.45, kC) + 0.05 * Math.sin(t * 0.7);
    charger.scale.setScalar(lerp(lerp(0.72, 0.55, kB), 1.3, kC));
    charger.userData.ledMat.emissiveIntensity = 1.6;
    const kt = pop(t, tS - 0.2, 0.5) * (1 - kB);
    tray.visible = kt > 0.01;
    tray.scale.setScalar(Math.max(0.001, kt) * 0.5);
    tray.position.set(1.45, 0, 0.3);
    tray.rotation.y = -0.35 + 0.04 * Math.sin(t * 0.5);
    tray.userData.set(100 * E.outCubic(prog(t, tSanggup - 0.1, tW + 0.45)));
    const kp = kB * (1 - kC);
    phone.visible = kp > 0.01;
    phone.scale.setScalar(Math.max(0.001, kp) * 0.6);
    phone.position.set(2.02, 1.0, 0.4);
    phone.rotation.set(-0.2, -0.5, 0);
    phone.userData.explode(0);
    return { kB, kC };
  }

  function scene3d(t) {
    stage(t, CH.c2.start + 0.15, s1('c2s6') + 0.45, (t) => {
      const { kB, kC } = state(t);
      let tg = mix3([0, 0.3, 0], [0, 0.7, 0], kB);
      tg = mix3(tg, [0, 0.45, 0.3], kC);
      const yaw = lerp(lerp(-0.15, 0, kB), 0.35, kC);
      const pitch = lerp(lerp(0.8, 0.42, kB), 0.62, kC);
      draw3d(root, orbit(tg, yaw, pitch, lerp(lerp(19.5, 21, kB), 11.5, kC)), tg, { r: 4.6, center: [0, 0.1], accent: acc });
      K.print100(charger, kC > 0 ? pop(t, tW2 - 0.1, 0.4) : 1, (Math.PI / 2) * kB * (1 - kC));
      if (phone.visible) faceOn(phone.userData.screen, 0, 0, 0.022, 0.7, 0, 0.022, 0, -1.5, 0.022, () => screenUI(kB, 0.35, { label: 'HP' }));
    }, { hold: true });
  }

  function overlay(t) {
    // ---- A: the charger can deliver 100 W
    const outA = 1 - prog(t, tResto - 0.55, tResto - 0.25);
    if (outA > 0) {
      const n = Math.round(100 * E.outCubic(prog(t, tSanggup - 0.1, tW + 0.45)));
      ctx.save();
      ctx.globalAlpha *= outA;
      const k0 = pop(t, tSanggup - 0.2, 0.4);
      if (k0 > 0) {
        ctx.save();
        ctx.translate(600, 410);
        ctx.scale(k0, k0);
        const pulse = 1 + 0.05 * Math.sin(t * 7) * (n >= 100 ? 1 : 0);
        mono(String(n), -30, 0, 132 * pulse, acc, { align: 'right', baseline: 'middle', shadow: rgba(acc, 0.8), blur: 26 });
        mono('W', -14, 14, 84, '#ffffff', { baseline: 'middle' });
        ctx.restore();
        sans('1 KUBUS = 1 W', 540, 505, 28, 'rgba(255,255,255,0.62)', { align: 'center', baseline: 'middle', alpha: clamp(k0) });
      }
      bigPill('KAPASITAS', 290, 610, C.green, pop(t, tKap, 0.36), { fs: 44 });
      const kT = pop(t, tTekan, 0.36);
      if (kT > 0) {
        bigPill('TEKANAN', 770, 610, C.red, kT, { fs: 44 });
        verdict('cross', 955, 610, 34, t, tTekan + 0.08, C.red);
      }
      ctx.restore();
    }
    // ---- B: the menu
    const km = prog(t, tResto + 0.2, tResto + 0.6) * (1 - prog(t, tPaksa - 0.35, tPaksa - 0.05));
    if (km > 0) {
      const X = 340;
      const Y = 410;
      const Wd = 460;
      const Hd = 640;
      ctx.save();
      ctx.globalAlpha *= km;
      ctx.translate(0, (1 - E.outCubic(km)) * 40);
      card(X, Y, Wd, Hd, { glow: acc, glowA: 0.22 });
      sans('MENU DAYA', X + 36, Y + 70, 38, acc, { baseline: 'middle' });
      sans('CHARGER', X + Wd - 36, Y + 70, 24, 'rgba(255,255,255,0.5)', { align: 'right', baseline: 'middle' });
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(X + 30, Y + 112, Wd - 60, 2);
      const sel = E.outCubic(prog(t, tPilih, tPilih + 0.35));
      ROWS.forEach((r, i) => {
        const k = pop(t, tResto + 0.75 + i * 0.22, 0.34);
        if (k <= 0) return;
        const y = Y + 180 + i * 92;
        const on = i === 1 ? sel : 0;
        ctx.save();
        ctx.translate(X + Wd / 2, y);
        ctx.scale(k, k);
        if (on > 0) {
          rr(ctx, -Wd / 2 + 22, -38, Wd - 44, 76, 20);
          ctx.fillStyle = rgba(C.cyan, 0.2 * on);
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = rgba(C.cyan, 0.9 * on);
          ctx.stroke();
        }
        mono(r[0], -Wd / 2 + 44, 0, 42, on > 0.5 ? C.cyan : C.ink, { baseline: 'middle' });
        mono('×', -Wd / 2 + 168, 0, 32, C.dim, { baseline: 'middle' });
        mono(r[1], -Wd / 2 + 206, 0, 42, on > 0.5 ? C.cyan : C.ink, { baseline: 'middle' });
        mono('=', 52, 0, 32, C.dim, { baseline: 'middle' });
        mono(r[2], Wd / 2 - 44, 0, 42, i === 4 ? acc : on > 0.5 ? C.cyan : C.ink, { align: 'right', baseline: 'middle' });
        ctx.restore();
      });
      ctx.restore();
      const kp = pop(t, tPilih2, 0.36);
      if (kp > 0) {
        const p = P(2.02, 1.0, 0.4);
        callout('HP MEMILIH', 790, 1290, p.x - 30, p.y + 150, C.cyan, clamp(kp), { h: 62, fs: 29, from: 'top' });
      }
    }
    // ---- B: the charger cannot force the phone
    const kf = prog(t, tPaksa - 0.05, tPaksa + 0.3) * (1 - prog(t, tSebalik - 0.3, tSebalik));
    if (kf > 0) {
      ctx.save();
      ctx.globalAlpha *= kf;
      const y = 800;
      const shake = Math.sin(t * 60) * 7 * (1 - prog(t, tMemaksa, tMemaksa + 0.5));
      const reach = E.outCubic(prog(t, tPaksa, tMemaksa)) * 250;
      K.arrow(ctx, 280, y, 280 + reach + shake, y, acc, 18, 60);
      if (t > tMemaksa) {
        ctx.fillStyle = C.red;
        rr(ctx, 566, y - 120, 22, 240, 11);
        ctx.fill();
        verdict('cross', 577, y - 150, 42, t, tMemaksa, C.red);
        ctx.setLineDash([16, 18]);
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(610, y);
        ctx.lineTo(820, y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      bigPill('TIDAK BISA MEMAKSA', 540, 480, C.red, pop(t, tMemaksa - 0.1, 0.36), { fs: 42 });
      ctx.restore();
    }
    // ---- B: the phone orders, the charger sends
    const ko = prog(t, tSebalik - 0.05, tSebalik + 0.3) * (1 - prog(t, tJadi - 0.4, tJadi - 0.1));
    if (ko > 0) {
      ctx.save();
      ctx.globalAlpha *= ko;
      bigPill('HP MEMESAN', 700, 470, C.cyan, pop(t, tPesan, 0.36), { fs: 40 });
      bigPill('CHARGER MENGIRIM', 330, 1150, acc, pop(t, tKirim, 0.36), { fs: 40 });
      // order ticket travelling phone -> charger
      const kt = E.inOutCubic(prog(t, tPesan + 0.1, tPesan2 + 0.6));
      if (t > tPesan) {
        const x = lerp(760, 250, kt);
        const y = 700 - Math.sin(kt * Math.PI) * 60;
        const sc = pop(t, tPesan + 0.05, 0.3);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sc * 0.85, sc * 0.85);
        rr(ctx, -150, -66, 300, 132, 22);
        ctx.fillStyle = '#f4f6ff';
        ctx.fill();
        ctx.fillStyle = C.cyan;
        ctx.fillRect(-150, -66, 300, 40);
        sans('PESANAN', 0, -45, 26, '#0b0d14', { align: 'center', baseline: 'middle' });
        mono('9V · 2A', 0, 22, 54, '#141a2e', { align: 'center', baseline: 'middle' });
        ctx.restore();
      }
      // energy flowing charger -> phone
      const ke = prog(t, tKirim + 0.1, tKirim + 0.5);
      if (ke > 0) {
        const x0 = 270;
        const x1 = 800;
        const y = 900;
        ctx.lineCap = 'round';
        ctx.strokeStyle = rgba(acc, 0.28);
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.lineTo(lerp(x0, x1, E.outCubic(ke)), y);
        ctx.stroke();
        for (let i = 0; i < 9; i++) {
          const u = ((t * 0.9 + i / 9) % 1) * E.outCubic(ke);
          const px = lerp(x0, x1, u);
          ctx.fillStyle = i % 3 === 0 ? '#ffffff' : acc;
          ctx.shadowColor = rgba(acc, 0.9);
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(px, y, 13, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
        K.arrow(ctx, x1 - 40, y, x1 + 26, y, acc, 12, 46, 1);
      }
      ctx.restore();
    }
    // ---- C: not a threat
    if (t > tAncaman - 0.05) stamp('BUKAN ANCAMAN', 540, 420, t, tAncaman, C.green, { icon: 'check', fs: 84, rot: -0.07 });
  }

  return [
    { a: 'c2s1', b: 'c2s6', endT: s1('c2s6') + 0.45, draw: scene3d },
    { a: 'c2s1', b: 'c2s6', endT: s1('c2s6') + 0.45, draw: overlay },
  ];
}
