// Chapter 2 — the 2013 phone: clip off the plastic cover, lift the battery, drop in a charged spare,
// two minutes and no tools; then what that design costs in space, and the gap it leaves.
import { stacks } from './diag.js';

export function c2(K, ST) {
  const { ctx, s0, s1, wt, prog, E, lerp, clamp, P, C, rise, span, shot, cam, kick, callout, disp, mono, sans, num, chip, timer, ico, badge, arrow, dim, pulse, panel, measure, TAU, hash } = K;
  const { R, objs, baseR, RDIM } = ST;
  const ch = K.CH.c2;
  const acc = ch.accent;
  const ev = K.ev;
  const tA = s0('c2s1');
  const tB = s0('c2s2');
  const tC = s0('c2s3');
  const tD = s0('c2s4');
  const tE = s0('c2s5');
  const tF = s0('c2s6');
  const tOpen = wt('c2s1', 'dibuka');
  const tLift = wt('c2s2', 'diangkat');
  const tSwap = wt('c2s2', 'diganti');
  const tSeat = wt('c2s2', 'cadangan') + 0.45;
  const tTwo = wt('c2s3', 'dua');
  const tNoTool = wt('c2s3', 'alat');
  const tNoCost = wt('c2s3', 'biaya');
  const tRumah = wt('c2s4', 'rumah');
  const tKunci = wt('c2s4', 'pengunci');
  const tKontak = wt('c2s4', 'kontak');
  const tRuang = wt('c2s5', 'memakan');
  const tTebal = wt('c2s5', 'tebal');
  const tKecil = wt('c2s5', 'kecil');
  const tCelah = wt('c2s6', 'celah');
  const tAir = wt('c2s6', 'air');
  const tDebu = wt('c2s6', 'debu');
  const tTekan = wt('c2s6', 'tekanan');
  const A0 = ch.start;
  const B0 = tD - 0.25;
  const C0 = tE - 0.25;
  const D0 = tF - 0.25;
  const D1 = ch.end + 0.3;

  ev('click', tA + 0.6, { gain: 0.9 });
  ev('whoosh', tOpen - 0.1, { gain: 0.6 });
  ev('pop', tLift + 0.2, { gain: 0.7 });
  ev('whoosh', tSwap - 0.1, { gain: 0.6 });
  ev('thud', tSeat, { gain: 0.7 });
  ev('click', tC + 0.95, { gain: 0.9 });
  ev('ding', tTwo + 2.3, { gain: 0.6 });
  ev('pop', tNoTool, { gain: 0.6 });
  ev('pop', tNoCost, { gain: 0.6 });
  ev('whoosh', B0, { gain: 0.7 });
  ev('pop', tRumah, { gain: 0.6 });
  ev('pop', tKunci, { gain: 0.6 });
  ev('pop', tKontak, { gain: 0.6 });
  ev('whoosh', C0, { gain: 0.7 });
  for (let i = 0; i < 5; i++) ev('tick', C0 + 0.3 + i * 0.09, { gain: 0.6 });
  ev('whoosh', D0, { gain: 0.7 });
  ev('error', tCelah + 0.1, { gain: 0.6 });
  ev('pop', tAir, { gain: 0.5 });
  ev('pop', tDebu, { gain: 0.5 });
  ev('pop', tTekan, { gain: 0.5 });

  // ------------------------------------------------------------ A: open, swap, close
  function shotA(t) {
    ST.begin({ retro: true });
    R.rotation.set(0, Math.PI + 0.05 * Math.sin(t * 0.7), 0);
    R.userData.setScreen((g, w, h) => ST.uiRetro(g, w, h));
    const kc = E.inOutCubic(prog(t, tA + 0.5, tOpen + 0.45));
    const kback = E.inOutCubic(prog(t, tC + 0.1, tC + 0.95));
    const ko = kc * (1 - kback);
    R.userData.cover(ko * 0.5);
    const cv = R.userData.P.cover;
    cv.position.x = -1.5 * ko;
    cv.position.y = -0.36 * ko;
    cv.rotation.z = 0.16 * ko;
    // the old cell lifts out to the upper right and leaves when the cover comes back
    const kb = E.inOutCubic(prog(t, tLift - 0.1, tLift + 0.9));
    const kout = E.inCubic(prog(t, tC - 0.15, tC + 0.7));
    R.userData.battery(1);
    const seat = ST.at(R.userData.P.battery, 0, 0, 0);
    R.userData.battery(kb);
    const bt = R.userData.P.battery;
    bt.position.x = -1.25 * kb - 2.6 * kout;
    bt.position.y = 0.56 * kb + 0.5 * kout;
    bt.rotation.z = 0.12 * kb + 0.5 * kout;
    // the charged spare flies in, seats, and sinks into the bay with the cover
    const sp = objs.spare;
    const u = E.inOutCubic(prog(t, tSwap - 0.05, tSeat));
    if (t > tSwap - 0.1) {
      sp.visible = true;
      sp.position.set(lerp(2.7, seat[0], u), lerp(0.5, seat[1], u) + Math.sin(Math.PI * u) * 0.3, lerp(1.5, seat[2] - 0.7 * kback, u));
      sp.rotation.set(0, Math.PI, (1 - u) * 0.6);
    }
    const c = cam(t, [
      [A0, { c: [0.78, 1.36, 0], yaw: 0.3, pitch: 0.07, dist: 11.8 }],
      [tB, { c: [0.78, 1.36, 0], yaw: 0.14, pitch: 0.07, dist: 11.4 }],
      [tC + 1.0, { c: [0.52, 1.4, 0], yaw: -0.12, pitch: 0.06, dist: 10.2 }],
      [B0 + 0.3, { c: [0.52, 1.4, 0], yaw: -0.2, pitch: 0.06, dist: 10.0 }],
    ]);
    K.draw3d(ST.root, c);
    // callouts
    const a = ST.at(cv, 0.1, 0.75, 0);
    callout('Tutup plastik', P(a[0], a[1], a[2]).x, P(a[0], a[1], a[2]).y, 610, 452, acc, prog(t, tA + 1.0, tA + 1.6) * (1 - prog(t, tB - 0.1, tB + 0.2)), { sub: 'CUKUP DENGAN KUKU' });
    const b = ST.at(bt, 0.1, 0.3, 0);
    callout('Baterai', P(b[0], b[1], b[2]).x, P(b[0], b[1], b[2]).y, 590, 408, acc, prog(t, tLift + 0.5, tLift + 1.1) * (1 - prog(t, tSwap - 0.2, tSwap + 0.1)), { sub: 'TINGGAL DIANGKAT' });
    const bay = ST.at(R, 0, -0.2, -0.012);
    const q = P(bay[0], bay[1], bay[2]);
    callout('Baterai cadangan', q.x + 70, q.y + 60, 610, 1260, C.green, prog(t, tSwap + 0.5, tSwap + 1.1) * (1 - prog(t, tC - 0.2, tC + 0.1)), { sub: 'SUDAH DICAS' });
    // two minutes, no tools, no cost
    const kT = prog(t, tTwo - 0.1, tTwo + 0.4) * (1 - prog(t, B0 - 0.3, B0));
    if (kT > 0) {
      const left = 1 - E.inOutQuad(prog(t, tTwo, tTwo + 2.3));
      const secs = Math.round(left * 120);
      timer(806, 640, 116, left, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, 'MENIT', acc, kT);
      const row = (y, icon, text, t0) => {
        const k = prog(t, t0 - 0.05, t0 + 0.4);
        if (k <= 0) return;
        const e = E.outExpo(k);
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2) * (1 - prog(t, B0 - 0.3, B0));
        badge(icon, 700 + (1 - e) * 30, y, 30, 1, C.ink);
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(678, y + 22);
        ctx.lineTo(722, y - 22);
        ctx.stroke();
        disp(text, 752 + (1 - e) * 30, y + 14, 40, C.ink, { shadow: 'rgba(0,0,0,0.7)', blur: 14, sy: 3 });
        ctx.restore();
      };
      row(838, 'wrench', 'Tanpa alat', tNoTool - 0.2);
      row(926, 'coin', 'Tanpa biaya', tNoCost - 0.3);
    }
  }

  // ------------------------------------------------------------ B: what the design requires
  function shotB(t) {
    ST.begin({ retro: true });
    R.rotation.set(0, Math.PI, 0);
    const k = E.inOutCubic(prog(t, B0 - 0.1, B0 + 0.9));
    R.userData.explode(k, 1.3);
    // highlight each part when it is named
    const hl = (t0) => Math.max(0, 1 - Math.abs(t - (t0 + 0.25)) / 0.55);
    const g = K.rgba;
    const e1 = hl(tRumah) * 0.5;
    R.userData.P.floor.material.emissive = [0.5 * e1, 0.36 * e1, 0.12 * e1];
    const e2 = hl(tKunci) * 0.55;
    for (const m of R.userData.P.clips.children) m.material.emissive = [0.6 * e2, 0.42 * e2, 0.12 * e2];
    const e3 = hl(tKontak) * 0.7;
    for (const m of R.userData.P.contacts.children) m.material.emissive = [0.8 * e3, 0.55 * e3, 0.1 * e3];
    void g;
    const c = cam(t, [
      [B0, { c: [0.35, 1.3, 0], yaw: -0.8, pitch: 0.12, dist: 13.4 }],
      [B0 + 1.2, { c: [0.35, 1.3, 0], yaw: -0.86, pitch: 0.12, dist: 13.0 }],
      [C0 + 0.3, { c: [0.35, 1.3, 0], yaw: -0.9, pitch: 0.13, dist: 12.8 }],
    ]);
    K.draw3d(ST.root, c);
    const pr = (p) => P(p[0], p[1], p[2]);
    const a1 = pr(ST.at(R, 0.1, -0.62, 0.03));
    callout('Rumah baterai', a1.x, a1.y, 330, 1340, acc, prog(t, tRumah - 0.15, tRumah + 0.45), { sub: 'TEMPAT BATERAI', size: 34, right: true });
    // glow outline on the cover when its clips are named
    const kg = Math.max(0, 1 - Math.abs(t - (tKunci + 0.3)) / 0.7);
    if (kg > 0) {
      const hw = RDIM.w / 2 - 0.01;
      const hh = RDIM.h / 2 - 0.01;
      const q = [
        [-hw, -hh],
        [hw, -hh],
        [hw, hh],
        [-hw, hh],
      ].map(([x, y]) => pr(ST.at(R.userData.P.cover, x, y, -0.01)));
      ctx.save();
      ctx.globalAlpha *= kg;
      ctx.shadowColor = acc;
      ctx.shadowBlur = 30;
      ctx.strokeStyle = acc;
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(q[0].x, q[0].y);
      for (let i = 1; i < 4; i++) ctx.lineTo(q[i].x, q[i].y);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    const a2 = pr(ST.at(R.userData.P.cover, 0.56, -0.9, 0.03));
    callout('Pengunci', a2.x, a2.y, 640, 1340, acc, prog(t, tKunci - 0.15, tKunci + 0.45), { sub: 'KLIP DI TUTUP', size: 34, right: false });
    const a3 = pr(ST.at(R, -0.22, 0.34, 0.0));
    callout('Kontak', a3.x, a3.y, 650, 470, acc, prog(t, tKontak - 0.15, tKontak + 0.45), { sub: 'PIN EMAS', size: 34 });
  }

  // ------------------------------------------------------------ C: it all takes space
  function shotC(t) {
    const k = prog(t, C0 + 0.15, C0 + 1.5);
    const info = stacks(K, { k, x: 100, y: 560, w: 280, gapX: 180, scale: 2.05, hi: Math.max(0, 1 - Math.abs(t - (tRuang + 0.5)) / 0.9), cell: prog(t, tKecil - 0.2, tKecil + 0.3) });
    if (!info) return;
    const [a, b] = info;
    const kd = prog(t, tTebal - 0.35, tTebal + 0.35);
    dim(a.x + a.w + 46, a.y0, a.x + a.w + 46, a.y1, 'Lebih tebal', acc, kd, { size: 24, dx: 40 });
    dim(b.x + b.w + 46, b.y0, b.x + b.w + 46, b.y1, 'Lebih tipis', C.blue, kd, { size: 24, dx: 40 });
    kick('IRISAN MELINTANG', 64, 404, acc, rise(t, C0 + 0.3, 0.5));
    const kk = prog(t, tKecil - 0.1, tKecil + 0.4);
    if (kk > 0) chip('BATERAI LEBIH KECIL', a.x + a.w / 2, a.y1 + 46, acc, kk, { align: 'center', size: 22 });
  }

  // ------------------------------------------------------------ D: the gap
  function shotD(t) {
    ST.begin({ retro: true });
    R.rotation.set(0, Math.PI, 0);
    R.userData.setScreen((g, w, h) => ST.uiRetro(g, w, h));
    const open = E.outCubic(prog(t, D0, D0 + 0.9));
    const lift = 0.14 * open;
    R.userData.cover(lift);
    const c = cam(t, [
      [D0, { c: [-0.3, 1.37, 0], yaw: -0.9, pitch: 0.16, dist: 9.9 }],
      [D1, { c: [-0.3, 1.37, 0], yaw: -0.8, pitch: 0.17, dist: 9.4 }],
    ]);
    K.draw3d(ST.root, c);
    // the seam: the gap between the body and the lifted cover
    const seam = [];
    for (let i = 0; i <= 8; i++) {
      const y = lerp(-0.98, 0.62, i / 8);
      const p = ST.at(R, RDIM.w / 2 - 0.004, y, -RDIM.d / 2 - lift * 0.85 * 0.5 + 0.006);
      seam.push(P(p[0], p[1], p[2]));
    }
    const kg = prog(t, tCelah - 0.1, tCelah + 0.4);
    if (kg > 0) {
      ctx.save();
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.shadowColor = C.red;
      ctx.shadowBlur = 22;
      ctx.globalAlpha *= clamp(kg * 2);
      ctx.beginPath();
      ctx.moveTo(seam[0].x, seam[0].y);
      for (let i = 1; i < seam.length; i++) ctx.lineTo(seam[i].x, seam[i].y);
      ctx.stroke();
      ctx.restore();
    }
    // intruders: water, dust, pressure
    const dir = { x: seam[4].x - seam[3].x, y: seam[4].y - seam[3].y };
    const dl = Math.hypot(dir.x, dir.y) || 1;
    const nx = -dir.y / dl;
    const ny = dir.x / dl;
    const left = nx < 0 ? 1 : -1; // outside of the phone
    const intr = (t0, n, draw, speed, reach0 = 250) => {
      const k = prog(t, t0 - 0.05, t0 + 0.5);
      if (k <= 0) return;
      for (let i = 0; i < n; i++) {
        const ph = ((t - t0) * speed + hash(i * 7 + 1) * 0.6) % 1;
        const j = (hash(i * 3 + 2) - 0.5) * 0.9;
        const s0 = seam[Math.max(0, Math.min(8, Math.round(4 + j * 4)))];
        const reach = ph < 0.6 ? E.inQuad(ph / 0.6) : 1;
        const past = ph < 0.6 ? 0 : (ph - 0.6) / 0.4;
        const d = lerp(reach0 + hash(i) * 90, 0, reach) - past * 60 * left;
        const x = s0.x + nx * left * d + dir.x * (hash(i * 5) - 0.5) * 2;
        const y = s0.y + ny * left * d + dir.y * (hash(i * 5) - 0.5) * 2;
        const a = Math.min(1, k * 2) * (ph < 0.6 ? Math.min(1, ph * 6) : 1 - past);
        draw(x, y, a, i);
      }
    };
    intr(tAir, 9, (x, y, a) => {
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.fillStyle = C.cyan;
      ctx.beginPath();
      ctx.arc(x, y, 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.arc(x - 3, y - 3, 2.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }, 0.75);
    intr(tDebu, 14, (x, y, a, i) => {
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.fillStyle = i % 2 ? '#d9b98a' : '#b89a6e';
      ctx.beginPath();
      ctx.arc(x, y, 3.5 + (i % 3), 0, TAU);
      ctx.fill();
      ctx.restore();
    }, 0.6);
    const kp = prog(t, tTekan - 0.1, tTekan + 0.3);
    if (kp > 0) {
      for (let i = 0; i < 3; i++) {
        const s = seam[2 + i * 2];
        const wob = 10 * Math.sin(t * 9 + i);
        arrow(s.x + nx * left * (170 + wob), s.y + ny * left * (170 + wob), s.x + nx * left * 40, s.y + ny * left * 40, C.ink, kp, 6, 22);
      }
    }
    const s = seam[6];
    callout('Celah', s.x, s.y, 70, 690, C.red, prog(t, tCelah - 0.1, tCelah + 0.45), { sub: 'AIR · DEBU · TEKANAN', size: 46, subSize: 22, right: false });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.15, () => shotA(t), 0.2, 0.3);
    shot(t, B0 - 0.15, C0 + 0.15, () => shotB(t), 0.3, 0.3);
    shot(t, C0 - 0.15, D0 + 0.15, () => shotC(t), 0.3, 0.3);
    shot(t, D0 - 0.15, D1, () => shotD(t), 0.3, 0.3);
  }

  return { draw, over() {} };
}
