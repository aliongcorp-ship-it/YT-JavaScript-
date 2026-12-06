// Chapter 3 — why vapour gets in. Vapour molecules are far smaller than a drop and slip through the
// gaps at the buttons, the speaker and the connector; inside a cold phone they condense on the board.
// Soap and hot water make it easier, and a shower spray is not part of the IP test.
export function c3(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, draw3d, disp, mono, tag, plate, card, badge, ban, stamp, leader, ico, thermo, sprite, at, hash, MOVE, TAU } = K;
  const { M, DIM } = ST;
  const ch = CH.c3;
  const acc = ch.accent;
  const B = s0('c3s2') - 0.4;
  const Cc = s0('c3s3') - 0.4;
  const D = s0('c3s4') - 0.4;
  const Ee = s0('c3s5') - 0.4;
  const F = s0('c3s6') - 0.4;
  const END = ch.end + 0.5;
  const tMolekul = wt('c3s1', 'molekul');
  const tKecil = wt('c3s1', 'kecil');
  const tTetes = wt('c3s1', 'tetes');
  const tTombol = wt('c3s2', 'tombol');
  const tSpeaker = wt('c3s2', 'speaker');
  const tKonektor = wt('c3s2', 'konektor');
  const tDingin = wt('c3s3', 'dingin');
  const tMengembun = wt('c3s3', 'mengembun');
  const tPapan = wt('c3s3', 'papan');
  const tSabun = wt('c3s4', 'Sabun');
  const tMerembes = wt('c3s4', 'merembes');
  const tPanas = wt('c3s5', 'panas');
  const tMelunak = wt('c3s5', 'melunak');
  const tSemprot = wt('c3s6', 'semprotan');
  const tTermasuk = wt('c3s6', 'termasuk');

  K.ev('pop', tMolekul, { gain: 0.5 });
  K.ev('pop', tTetes, { gain: 0.6 });
  K.ev('whoosh', B, { gain: 0.6 });
  K.ev('tick', tTombol, { gain: 0.5 });
  K.ev('tick', tSpeaker, { gain: 0.5 });
  K.ev('tick', tKonektor, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.6 });
  K.ev('pop', tDingin, { gain: 0.5 });
  K.ev('pop', tMengembun, { gain: 0.6 });
  K.ev('whoosh', D, { gain: 0.6 });
  K.ev('pop', tSabun, { gain: 0.6 });
  K.ev('tick', tMerembes, { gain: 0.5 });
  K.ev('whoosh', Ee, { gain: 0.6 });
  K.ev('pop', tPanas, { gain: 0.5 });
  K.ev('error', tMelunak, { gain: 0.5 });
  K.ev('whoosh', F, { gain: 0.6 });
  K.ev('thud', tSemprot + 0.12, { gain: 0.7 });
  K.ev('error', tTermasuk, { gain: 0.6 });

  const VAP = [0.75, 0.95, 1.1];
  /** Vapour molecules drifting in a box [x, y, z, w, h, d] (world units). */
  function vapour(t, n, box, a) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const h1 = hash(i * 3.1 + 1);
      const h2 = hash(i * 5.7 + 2);
      const h3 = hash(i * 7.3 + 3);
      const h4 = hash(i * 9.9 + 4);
      const f = (t * (0.05 + h4 * 0.05) + h1) % 1;
      out.push(sprite([box[0] + h2 * box[3] - f * 0.5 + Math.sin(t * 0.7 + i) * 0.08, box[1] + h3 * box[4] + f * 0.5, box[2] + h4 * box[5] + Math.cos(t * 0.6 + i * 1.7) * 0.08], 0.02 + h1 * 0.014, VAP, a * Math.min(1, f * 6, (1 - f) * 6), true));
    }
    return out;
  }
  /** Molecules converging on a gap. */
  function stream(t, target, dir, n) {
    const out = [];
    const L = Math.hypot(dir[0], dir[1], dir[2]);
    for (let i = 0; i < n; i++) {
      const h1 = hash(i * 2.3 + 11);
      const h2 = hash(i * 4.1 + 12);
      const h3 = hash(i * 6.7 + 13);
      const f = (t * (0.26 + h1 * 0.14) + h2) % 1;
      const d = (1 - f) * (1.0 + h3 * 0.8);
      const j = (1 - f) * 0.24;
      out.push(sprite([target[0] + (dir[0] / L) * d + (h1 - 0.5) * j, target[1] + (dir[1] / L) * d + (h2 - 0.5) * j, target[2] + (dir[2] / L) * d + (h3 - 0.5) * j], 0.018 + h3 * 0.012, VAP, 0.9 * Math.min(1, f * 5) * Math.min(1, (1 - f) * 8), true));
    }
    return out;
  }
  /** Soap bubbles around a point. */
  function bubbles(t, n, c) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const h1 = hash(i * 1.7 + 31);
      const h2 = hash(i * 3.3 + 32);
      const h3 = hash(i * 5.9 + 33);
      const f = (t * (0.12 + h1 * 0.1) + h2) % 1;
      out.push(sprite([c[0] + (h1 - 0.5) * 1.6, c[1] + 0.02 + f * 0.55, c[2] + (h3 - 0.5) * 0.5], 0.03 + h2 * 0.06, [1.0, 1.05, 1.1], 0.55 * Math.sin(Math.PI * f), true));
    }
    return out;
  }
  const uiDim = (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#143038');
    bg.addColorStop(1, '#0a181c');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
  };
  // the phone left standing in the shower: the lock screen is still on behind the wet glass
  const uiLock = (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1b3d46');
    bg.addColorStop(1, '#0b1c21');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.font = '800 96px InterTight';
    g.fillText('09.41', w / 2, 250);
    g.font = '600 24px Inter';
    g.fillStyle = 'rgba(255,255,255,0.72)';
    g.fillText('Kamis, 3 Desember', w / 2, 300);
    g.textAlign = 'left';
  };

  // ---------------------------------------------------------------- cameras
  const camA = rig(
    [
      [ch.start, { look: [1.8, 0.25, 0.45], yaw: -18, pitch: 24, dist: 6.4, fov: 30, blur: 100, focus: [1.8, 0.2, 0.4] }],
      [B, { look: [1.8, 0.25, 0.45], yaw: -6, pitch: 23, dist: 5.7, fov: 30, blur: 110, focus: [1.8, 0.2, 0.4] }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [2.0, 0.3, 1.2], yaw: 30, pitch: 16, dist: 5.9, fov: 30, blur: 90, focus: [1.9, 0.1, 1.5] }],
      [Cc, { look: [2.0, 0.3, 1.2], yaw: 20, pitch: 15, dist: 5.4, fov: 30, blur: 100, focus: [1.9, 0.1, 1.5] }],
    ],
    { flow: true },
  );
  const camC = rig(
    [
      [Cc, { look: [1.3, 1.3, 0.6], yaw: -10, pitch: 4, dist: 10, fov: 30, blur: 50, focus: [1.9, 1.3, 0.6] }],
      [D, { look: [1.3, 1.3, 0.6], yaw: 2, pitch: 4, dist: 9.2, fov: 30, blur: 55, focus: [1.9, 1.3, 0.6] }],
    ],
    { flow: true },
  );
  const camD = rig(
    [
      [D, { look: [1.9, 0.25, 1.7], yaw: -16, pitch: 13, dist: 5.4, fov: 30, blur: 100, focus: [1.9, 0.1, 1.8] }],
      [Ee, { look: [1.9, 0.25, 1.7], yaw: -4, pitch: 12, dist: 5.0, fov: 30, blur: 110, focus: [1.9, 0.1, 1.8] }],
    ],
    { flow: true },
  );
  const camE = rig(
    [
      [Ee, { look: [1.9, 0.2, 0.5], yaw: 24, pitch: 30, dist: 9.2, fov: 30, blur: 60, focus: [1.9, 0.4, 0.6] }],
      [F, { look: [1.9, 0.2, 0.5], yaw: 12, pitch: 28, dist: 8.4, fov: 30, blur: 70, focus: [1.9, 0.4, 0.6] }],
    ],
    { flow: true },
  );
  const camF = rig(
    [
      [F, { look: [4.6, 1.8, 0.4], yaw: -32, pitch: 5, dist: 22, fov: 30, blur: 30, focus: [3.3, 1.3, 2.4] }],
      [END, { look: [4.6, 1.8, 0.4], yaw: -22, pitch: 5, dist: 20.5, fov: 30, blur: 30, focus: [3.3, 1.3, 2.4] }],
    ],
    { flow: true },
  );
  const SM = { center: [2, 2, 0], half: 18 };

  function draw(t) {
    if (t < B) {
      ST.begin({ phone: true });
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.bigDrop(rise(t, tTetes - 0.5, 0.5));
      ST.screen(M, 'dim', uiDim);
      const f = ST.fx(t, { steam: 0.6, spray: 1, extra: vapour(t, 90, [0.7, 0.3, -0.5, 2.5, 1.2, 2.2], 0.9) });
      shot(t, ch.start - 0.3, B, () => draw3d(ST.root, camA(t), { ...f, sm: SM }));
    } else if (t < Cc) {
      ST.begin({ phone: true });
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.screen(M, 'dim', uiDim);
      const ex = [...stream(t, at(M, DIM.w / 2, 0.42, 0), [1, 0.3, 0.2], 18), ...stream(t, at(M, -0.33, -DIM.h / 2, 0), [-0.4, 0.3, 1], 18), ...stream(t, at(M, 0, -DIM.h / 2, 0), [0.2, 0.3, 1], 18)];
      const f = ST.fx(t, { steam: 0.4, spray: 1, extra: ex });
      shot(t, B, Cc, () => draw3d(ST.root, camB(t), { ...f, sm: SM }));
    } else if (t < D) {
      ST.begin({ phone: true, wetBoard: prog(t, tMengembun - 0.1, tMengembun + 2.4) });
      ST.stand(M, 1.9, 0, 0.6, 0.05, 0.06);
      M.userData.xray(rise(t, Cc + 0.1, 0.8));
      ST.screen(M, 'dim', uiDim);
      const f = ST.fx(t, { steam: 0.4, spray: 1, extra: vapour(t, 40, [1.0, 0.4, 0.3, 1.8, 1.8, 0.8], 0.7) });
      shot(t, Cc, D, () => draw3d(ST.root, camC(t), { ...f, sm: SM }));
    } else if (t < Ee) {
      ST.begin({ phone: true, wet: 0.8 });
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.screen(M, 'dim', uiDim);
      const f = ST.fx(t, { steam: 0.4, spray: 1, extra: bubbles(t, 46, [1.9, 0.12, 1.95]) });
      shot(t, D, Ee, () => draw3d(ST.root, camD(t), { ...f, sm: SM }));
    } else if (t < F) {
      ST.begin({ phone: true });
      ST.prone(M, 1.9, 0.6, 0.3);
      M.userData.liftBack(0.6, 1);
      ST.gasketGlow(prog(t, tPanas, tMelunak + 1.2));
      const f = ST.fx(t, { steam: 0.8, spray: 1, extra: vapour(t, 50, [0.9, 0.5, -0.4, 2.0, 1.0, 2.0], 0.6) });
      shot(t, Ee, F, () => draw3d(ST.root, camE(t), { ...f, sm: SM }));
    } else {
      // thinner steam on the glass so the phone reads through it
      ST.begin({ phone: true, fog: 0.5 });
      ST.stand(M, 3.3, 0, 2.4, -0.45, 0.1);
      ST.screen(M, 'lock', uiLock);
      const f = ST.fx(t, { steam: 1, spray: 1 });
      shot(t, F, END, () => draw3d(ST.root, camF(t), { ...f, sm: SM }));
    }
  }

  function over(t) {
    if (t < B) {
      const out = span(t, ch.start, B);
      const q = P(...at(M, 0.2, 0.2, 0.5));
      leader('MOLEKUL UAP', q.x, q.y, 330, 560, acc, rise(t, tMolekul) * out, { sub: 'SANGAT KECIL', size: 34 });
      const d = P(...at(M, -0.16, 0.52, DIM.d / 2 + 0.05));
      leader('TETES AIR', d.x, d.y, 760, 1180, C.blue, rise(t, tTetes) * out, { sub: 'JAUH LEBIH BESAR', size: 34 });
    } else if (t < Cc) {
      const out = span(t, B, Cc);
      const b = P(...at(M, DIM.w / 2 + 0.01, 0.42, 0));
      leader('TOMBOL', b.x, b.y, 800, 600, acc, rise(t, tTombol) * out, { sub: 'CELAH MIKROSKOPIS', size: 34 });
      const s = P(...at(M, -0.33, -DIM.h / 2 - 0.01, 0));
      leader('SPEAKER', s.x, s.y, 250, 1120, acc, rise(t, tSpeaker) * out, { sub: 'CELAH MIKROSKOPIS', size: 34 });
      const u = P(...at(M, 0, -DIM.h / 2 - 0.01, 0));
      leader('KONEKTOR', u.x, u.y, 790, 1290, acc, rise(t, tKonektor) * out, { sub: 'CELAH MIKROSKOPIS', size: 34 });
    } else if (t < D) {
      const out = span(t, Cc, D);
      const k = rise(t, tDingin) * out;
      card(60, 420, 400, 130, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ico('thermo', 122, 485, 70, C.blue, 7, 0.3);
        disp('HP DINGIN', 180, 502, 46, C.white, { weight: 800 });
        ctx.restore();
      }
      plate('MENGEMBUN', 260, 620, rise(t, tMengembun) * out, { align: 'center', size: 44, fill: acc });
      const q = P(...M.userData.world('soc'));
      leader('TETES AIR', q.x, q.y, 280, 900, C.blue, rise(t, tPapan - 0.5) * out, { sub: 'DI PAPAN MESIN', size: 34 });
    } else if (t < Ee) {
      const out = span(t, D, Ee);
      plate('SABUN & SAMPO', W / 2, 440, rise(t, tSabun) * out, { align: 'center', size: 48 });
      plate('AIR LEBIH MUDAH MEREMBES', W / 2, 540, rise(t, tMerembes) * out, { align: 'center', size: 40, fill: acc });
    } else if (t < F) {
      const out = span(t, Ee, F);
      plate('AIR PANAS & UAP', W / 2, 430, rise(t, tPanas) * out, { align: 'center', size: 46 });
      plate('LEM PELINDUNG MELEMAH', W / 2, 530, rise(t, tMelunak) * out, { align: 'center', size: 44, fill: C.red, color: C.white });
      thermo(930, 1160, 430, prog(t, tPanas, tMelunak + 1.0), C.red, rise(t, tPanas) * out);
    } else {
      const out = span(t, F, END);
      stamp('SPRAY SHOWER', W / 2, 470, 78, C.red, rise(t, tSemprot, 0.35) * out);
      plate('TIDAK TERMASUK UJI IP67 / IP68', W / 2, 590, rise(t, tTermasuk) * out, { align: 'center', size: 38 });
    }
  }
  return { draw, over };
}
