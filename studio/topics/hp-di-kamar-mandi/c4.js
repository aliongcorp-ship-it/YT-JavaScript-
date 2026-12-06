// Chapter 4 — the signs. A checklist on the phone fills in as each symptom is named: a broken or
// muffled speaker, a lens that fogs from inside, a flickering screen, charging that stops with a
// liquid warning. Then the charger comes out and the phone dries on its own.
export function c4(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, draw3d, disp, mono, tag, plate, card, badge, ok, ban, stamp, leader, ico, at, hash, MOVE, TAU } = K;
  const { M, DIM, props } = ST;
  const ch = CH.c4;
  const acc = ch.accent;
  const B = s0('c4s2') - 0.35;
  const Cc = s0('c4s3') - 0.35;
  const D = s0('c4s4') - 0.35;
  const Ee = s0('c4s5') - 0.35;
  const F = s0('c4s6') - 0.35;
  const END = ch.end + 0.5;
  const tWaspada = wt('c4s1', 'waspadai');
  const tPecah = wt('c4s2', 'pecah');
  const tBerembun = wt('c4s3', 'berembun');
  const tBerkedip = wt('c4s4', 'berkedip');
  const tGaris = wt('c4s4', 'garis');
  const tWarna = wt('c4s4', 'warna');
  const tBerhenti = wt('c4s5', 'berhenti');
  const tPeringatan = wt('c4s5', 'peringatan');
  const tCabut = wt('c4s6', 'cabut');
  const tKering = wt('c4s6', 'kering');

  K.ev('pop', tWaspada, { gain: 0.6 });
  K.ev('whoosh', B, { gain: 0.6 });
  K.ev('error', tPecah, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.6 });
  K.ev('error', tBerembun, { gain: 0.5 });
  K.ev('whoosh', D, { gain: 0.6 });
  K.ev('error', tBerkedip, { gain: 0.5 });
  K.ev('tick', tGaris, { gain: 0.5 });
  K.ev('tick', tWarna, { gain: 0.5 });
  K.ev('whoosh', Ee, { gain: 0.6 });
  K.ev('error', tBerhenti, { gain: 0.5 });
  K.ev('error', tPeringatan, { gain: 0.7 });
  K.ev('pop', tCabut, { gain: 0.6 });
  K.ev('tick', tKering, { gain: 0.5 });

  // ---------------------------------------------------------------- phone screens
  const ROWS = ['SPEAKER', 'KAMERA', 'LAYAR', 'PENGISIAN'];
  const uiCheck = (n, glitch = 0, t = 0) => (g, w, h) => {
    g.fillStyle = '#0b1f24';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.font = '800 34px InterTight';
    g.fillText('CEK HP KAMU', 28, 86);
    ROWS.forEach((name, i) => {
      const y = 132 + i * 150;
      const on = i < n;
      g.fillStyle = on ? 'rgba(255,209,102,0.2)' : 'rgba(255,255,255,0.07)';
      g.beginPath();
      g.roundRect(18, y, w - 36, 126, 18);
      g.fill();
      g.strokeStyle = on ? '#ffd166' : 'rgba(255,255,255,0.35)';
      g.lineWidth = 3;
      g.beginPath();
      g.roundRect(40, y + 43, 40, 40, 9);
      g.stroke();
      g.fillStyle = on ? '#ffd166' : 'rgba(255,255,255,0.75)';
      g.font = '700 30px InterTight';
      g.fillText(name, 100, y + 76);
      if (on) {
        g.beginPath();
        g.moveTo(w - 70, y + 36);
        g.lineTo(w - 38, y + 92);
        g.lineTo(w - 102, y + 92);
        g.closePath();
        g.fill();
        g.fillStyle = '#0b1f24';
        g.fillRect(w - 72, y + 54, 4, 22);
        g.fillRect(w - 72, y + 80, 4, 5);
      }
    });
    if (glitch > 0) {
      const f = Math.floor(t * 12);
      for (let j = 0; j < 7; j++) {
        const y = hash(f * 3.3 + j) * h;
        const hh = 6 + hash(f * 5.1 + j * 2) * 70;
        g.fillStyle = ['rgba(255,93,115,0.75)', 'rgba(53,208,255,0.7)', 'rgba(6,214,160,0.7)', 'rgba(255,255,255,0.8)'][j % 4];
        g.fillRect(hash(f + j * 7) * 60 - 30, y, w, hh);
      }
      for (let j = 0; j < 9; j++) {
        g.fillStyle = j % 2 ? 'rgba(255,255,255,0.7)' : 'rgba(255,93,115,0.8)';
        g.fillRect(0, hash(f * 1.9 + j * 3) * h, w, 3);
      }
      g.fillStyle = `rgba(255,255,255,${0.1 + 0.3 * hash(f * 2.7)})`;
      g.fillRect(0, 0, w, h);
    }
  };
  const uiCharge = (stopped, warn) => (g, w, h) => {
    g.fillStyle = '#0b1f24';
    g.fillRect(0, 0, w, h);
    const col = stopped ? '#ff5d73' : '#30d158';
    g.strokeStyle = 'rgba(255,255,255,0.8)';
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(92, 210, 160, 250, 22);
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.fillRect(146, 190, 52, 18);
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(106, 224 + 222 * 0.38, 132, 222 * 0.62 - 14, 12);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = '800 30px InterTight';
    g.textAlign = 'center';
    g.fillText(stopped ? 'BERHENTI MENGISI' : 'MENGISI DAYA', w / 2, 540);
    g.textAlign = 'left';
    if (warn) {
      g.fillStyle = 'rgba(4,12,15,0.72)';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#12292f';
      g.beginPath();
      g.roundRect(22, 250, w - 44, 270, 24);
      g.fill();
      g.fillStyle = '#ffd166';
      g.beginPath();
      g.moveTo(w / 2, 284);
      g.lineTo(w / 2 + 56, 378);
      g.lineTo(w / 2 - 56, 378);
      g.closePath();
      g.fill();
      g.fillStyle = '#0b1f24';
      g.fillRect(w / 2 - 4, 318, 8, 34);
      g.fillRect(w / 2 - 4, 358, 8, 8);
      g.fillStyle = '#ffffff';
      g.font = '800 30px InterTight';
      g.textAlign = 'center';
      g.fillText('CAIRAN DI KONEKTOR', w / 2, 436);
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.font = '600 22px Inter';
      g.fillText('Cabut charger', w / 2, 478);
      g.textAlign = 'left';
    }
  };

  // ---------------------------------------------------------------- cameras
  const camA = rig(
    [
      [ch.start, { look: [1.3, 1.3, 0.6], yaw: -8, pitch: 4, dist: 10.8, fov: 30, blur: 40, focus: [1.9, 1.3, 0.6] }],
      [B, { look: [1.3, 1.3, 0.6], yaw: 0, pitch: 4, dist: 10, fov: 30, blur: 45, focus: [1.9, 1.3, 0.6] }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [1.75, 0.3, 1.7], yaw: -16, pitch: 13, dist: 5.6, fov: 30, blur: 100, focus: [1.9, 0.1, 1.8] }],
      [Cc, { look: [1.75, 0.3, 1.7], yaw: -6, pitch: 12, dist: 5.1, fov: 30, blur: 110, focus: [1.9, 0.1, 1.8] }],
    ],
    { flow: true },
  );
  const camC = rig(
    [
      [Cc, { look: [2.05, 0.25, -0.1], yaw: -24, pitch: 34, dist: 5.6, fov: 30, blur: 90, focus: [2.2, 0.15, -0.26] }],
      [D, { look: [2.05, 0.25, -0.1], yaw: -14, pitch: 32, dist: 5.1, fov: 30, blur: 100, focus: [2.2, 0.15, -0.26] }],
    ],
    { flow: true },
  );
  const camD = rig(
    [
      [D, { look: [1.3, 1.3, 0.6], yaw: 8, pitch: 4, dist: 10, fov: 30, blur: 45, focus: [1.9, 1.3, 0.6] }],
      [Ee, { look: [1.3, 1.3, 0.6], yaw: 0, pitch: 4, dist: 9.4, fov: 30, blur: 50, focus: [1.9, 1.3, 0.6] }],
    ],
    { flow: true },
  );
  const camE = rig(
    [
      [Ee, { look: [2.1, 0.45, 0.8], yaw: -20, pitch: 26, dist: 11.5, fov: 30, blur: 60, focus: [1.9, 0.1, 0.9] }],
      [END, { look: [2.1, 0.45, 0.8], yaw: -8, pitch: 24, dist: 10.5, fov: 30, blur: 70, focus: [1.9, 0.1, 0.9] }],
    ],
    { flow: true },
  );
  const SM = { center: [2, 2, 0], half: 18 };
  const CHG = [2.9, -0.2];

  function draw(t) {
    if (t < B) {
      ST.begin({ phone: true });
      ST.stand(M, 1.9, 0, 0.6, 0.05, 0.08);
      ST.screen(M, 'check:0', uiCheck(0));
      const f = ST.fx(t, { steam: 0.5, spray: 1 });
      shot(t, ch.start - 0.3, B, () => draw3d(ST.root, camA(t), { ...f, sm: SM }));
    } else if (t < Cc) {
      ST.begin({ phone: true });
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.screen(M, 'check:1', uiCheck(1));
      const f = ST.fx(t, { steam: 0.4, spray: 1 });
      shot(t, B, Cc, () => draw3d(ST.root, camB(t), { ...f, sm: SM }));
    } else if (t < D) {
      ST.begin({ phone: true });
      ST.prone(M, 1.9, 0.6, 0.25);
      const f = ST.fx(t, { steam: 0.4, spray: 1 });
      shot(t, Cc, D, () => draw3d(ST.root, camC(t), { ...f, sm: SM }));
    } else if (t < Ee) {
      ST.begin({ phone: true });
      ST.stand(M, 1.9, 0, 0.6, 0.05, 0.08);
      const g = t >= tBerkedip ? 1 : 0;
      ST.screen(M, `check:3:${g}:${Math.floor(t * 12)}`, uiCheck(3, g, t));
      const f = ST.fx(t, { steam: 0.4, spray: 1 });
      shot(t, D, Ee, () => draw3d(ST.root, camD(t), { ...f, sm: SM }));
    } else {
      ST.begin({ phone: true, charger: true, cable: true });
      props.charger.position.set(CHG[0], 0, CHG[1]);
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.cableTo(CHG[0], CHG[1], M, rise(t, tCabut, 0.9));
      const stopped = t >= tBerhenti;
      ST.screen(M, `chg:${stopped}:${t >= tPeringatan}`, uiCharge(stopped, t >= tPeringatan));
      const f = ST.fx(t, { steam: 0.7, spray: 1 });
      shot(t, Ee, END, () => draw3d(ST.root, camE(t), { ...f, sm: SM }));
    }
  }

  function over(t) {
    if (t < B) {
      const out = span(t, ch.start, B);
      const k = rise(t, tWaspada) * out;
      card(50, 420, 470, 190, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ico('bang', 110, 515, 70, acc, 9);
        disp('WASPADAI', 160, 500, 54, C.white, { weight: 800 });
        disp('TANDA-TANDA INI', 160, 566, 38, acc, { weight: 800 });
        ctx.restore();
      }
    } else if (t < Cc) {
      const out = span(t, B, Cc);
      const q = P(...at(M, -0.33, -DIM.h / 2 - 0.01, 0));
      // broken sound: dashed arcs that keep leaving the speaker
      const k = rise(t, tPecah - 0.2) * out;
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ctx.strokeStyle = acc;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.setLineDash([16, 13]);
        for (let i = 0; i < 3; i++) {
          const r = 46 + ((t * 90 + i * 60) % 180);
          ctx.globalAlpha = clamp(k * 2.4) * (1 - (r - 46) / 180);
          ctx.beginPath();
          ctx.arc(q.x, q.y + 10, r, Math.PI * 0.2, Math.PI * 0.8);
          ctx.stroke();
        }
        ctx.restore();
      }
      leader('SPEAKER', q.x, q.y, 290, 640, acc, rise(t, tPecah) * out, { sub: 'PECAH ATAU TEREDAM', size: 34 });
    } else if (t < D) {
      const out = span(t, Cc, D);
      const q = P(...M.userData.world('cam'));
      const k = prog(t, tBerembun - 0.3, tBerembun + 1.1) * out;
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= 0.82 * k;
        const g = ctx.createRadialGradient(q.x, q.y, 4, q.x, q.y, 120);
        g.addColorStop(0, 'rgba(236,246,248,0.95)');
        g.addColorStop(0.55, 'rgba(226,240,243,0.7)');
        g.addColorStop(1, 'rgba(226,240,243,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 120, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      leader('KAMERA', q.x, q.y, 330, 1210, acc, rise(t, tBerembun) * out, { sub: 'BEREMBUN DARI DALAM', size: 34 });
    } else if (t < Ee) {
      const out = span(t, D, Ee);
      const q = P(...at(M, -0.3, 0.4, DIM.d / 2));
      leader('LAYAR', q.x, q.y, 270, 700, acc, rise(t, tBerkedip) * out, { sub: 'BERKEDIP', size: 34 });
      leader('GARIS', q.x, q.y + 60, 270, 900, acc, rise(t, tGaris) * out, { size: 34 });
      leader('WARNA ANEH', q.x, q.y - 60, 270, 1100, acc, rise(t, tWarna) * out, { size: 34 });
    } else {
      const out = span(t, Ee, END);
      const q = P(...at(M, 0, -DIM.h / 2 - 0.05, 0));
      leader('PENGISIAN', q.x, q.y, 300, 1240, acc, rise(t, tBerhenti) * span(t, tBerhenti, tCabut - 0.1), { sub: 'BERHENTI MENDADAK', size: 34 });
      plate('PERINGATAN: CAIRAN DI KONEKTOR', W / 2, 440, rise(t, tPeringatan) * span(t, tPeringatan, END), { align: 'center', size: 38, fill: acc });
      const k = rise(t, tCabut) * out;
      card(170, 1180, 740, 150, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ok(250, 1255, 44, k);
        disp('CABUT CHARGER', 320, 1244, 46, C.white, { weight: 800 });
        disp('BIARKAN KERING SENDIRI', 320, 1302, 32, acc, { weight: 800 });
        ctx.restore();
      }
    }
  }
  return { draw, over };
}
