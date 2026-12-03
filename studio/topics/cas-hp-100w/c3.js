// Chapter 3 — the negotiation: two tiny CC pins carry the talk, the charger offers, the phone orders.
import { heroScene } from './hero.js';
import { plugModel } from './models.js';

export function chapter3(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, stamp, callout, ring, verdict, pop, prog, E, clamp, lerp, rr, rgba, card, P, faceOn, screenUI, bigPill, bubble, print100, draw3d, orbit, TAU, THREE } = K;
  const acc = CH.c3.accent;
  const hero = heroScene(K);
  const rootB = new THREE.Group();
  const plug = plugModel(acc);
  plug.position.set(0, 0.5, 0);
  rootB.add(plug);

  const tA = s0('c3s1');
  const tColok = w0('c3s1', 3);
  const tDua = w0('c3s1', 4);
  const tBicara = w0('c3s1', 7);
  const tB = s0('c3s2');
  const tBukan = w0('c3s2', 1);
  const tDuaPin = w0('c3s2', 7);
  const tCC = w0('c3s2', 11);
  const tC = s0('c3s3');
  const tAku = w0('c3s3', 3);
  const PDO = [
    ['5V', w0('c3s3', 5)],
    ['9V', w0('c3s3', 6)],
    ['15V', w0('c3s3', 7)],
    ['20V', w0('c3s3', 9)],
  ];
  const tD = s0('c3s4');
  const tJawab = w0('c3s4', 2);
  const tKirim = w0('c3s4', 3);
  const t9b = w0('c3s4', 4);
  const t2A = w0('c3s4', 5);
  const tE = s0('c3s5');
  const tSetuju = w0('c3s5', 1);
  const tTeg = w0('c3s5', 3);
  const tBerubah = w0('c3s5', 4);
  const t9c = w0('c3s5', 8);
  const tF = s0('c3s6');
  const tKirim2 = w0('c3s6', 5);
  const t18 = w0('c3s6', 9);
  const tG = s0('c3s7');
  const tTidak = w0('c3s7', 2);
  const tTetap = w0('c3s7', 5);
  const tH = s0('c3s8');
  const t100 = w0('c3s8', 1);
  const tTidak2 = w0('c3s8', 3);
  const endA = tB - 0.12;
  const endB = tD - 0.15;
  const endC = s1('c3s8') + 0.45;

  ev('whoosh', tA - 0.25, { gain: 0.6 });
  ev('click', tColok + 0.05);
  ev('pop', tDua);
  ev('chime', tBicara, { gain: 0.5 });
  ev('whoosh', tB - 0.2);
  ev('pop', tBukan, { gain: 0.8 });
  ev('error', tBukan + 0.25, { gain: 0.5 });
  ev('ding', tDuaPin, { gain: 0.6 });
  ev('pop', tCC, { gain: 0.8 });
  ev('pop', tC, { gain: 0.7 });
  PDO.forEach(([, tt], i) => ev(i === 3 ? 'ding' : 'pop', tt, { gain: 0.7 }));
  ev('whoosh', tD - 0.25);
  ev('pop', tJawab);
  ev('keypop', tKirim, { gain: 0.7 });
  ev('pop', t9b, { gain: 0.8 });
  ev('pop', t2A, { gain: 0.8 });
  ev('ding', tSetuju, { gain: 0.6 });
  ev('pop', tTeg, { gain: 0.7 });
  for (let i = 0; i < 6; i++) ev('tick', tBerubah + 0.1 + i * 0.16, { gain: 0.7 });
  ev('chime', t9c + 0.2, { gain: 0.5 });
  ev('pop', tF + 0.1, { gain: 0.7 });
  ev('pop', t18);
  ev('ding', t18 + 0.12, { gain: 0.6 });
  ev('whoosh', tG - 0.15, { gain: 0.6 });
  ev('error', tTidak, { gain: 0.7 });
  ev('click', tTetap, { gain: 0.9 });
  ev('thud', t100, { gain: 0.9 });
  ev('error', t100 + 0.2, { gain: 0.6 });
  ev('thud', tTidak2 + 0.1);
  ev('ding', tTidak2 + 0.22, { gain: 0.6 });

  const mixHex = (a, b, k) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], k))).join(',')})`;
  };

  const dots = (x, y, t, color, gap = 26) => {
    for (let i = 0; i < 3; i++) {
      const b = Math.max(0, Math.sin(t * 9 - i * 1.3));
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x + (i - 1) * gap, y - b * 10, 8, 0, TAU);
      ctx.fill();
    }
  };

  const lock = (x, y, s, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 100, s / 100);
    ctx.lineWidth = 13;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, -16, 24, Math.PI, 0);
    ctx.lineTo(24, 6);
    ctx.moveTo(-24, -16);
    ctx.lineTo(-24, 6);
    ctx.stroke();
    rr(ctx, -38, 0, 76, 58, 12);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = '#0b0d14';
    ctx.beginPath();
    ctx.arc(0, 24, 9, 0, TAU);
    ctx.fill();
    ctx.fillRect(-4, 24, 8, 16);
    ctx.restore();
  };

  const gauge = (x, y, w, v, color, locked) => {
    card(x, y, w, 236, { glow: color, glowA: 0.2 });
    sans(locked ? 'TETAP' : 'TEGANGAN', x + 34, y + 54, 30, 'rgba(255,255,255,0.62)', { baseline: 'middle' });
    mono(v.toFixed(1), x + w - 104, y + 56, 68, color, { align: 'right', baseline: 'middle' });
    mono('V', x + w - 92, y + 60, 46, '#ffffff', { baseline: 'middle' });
    if (locked) lock(x + 172, y + 30, 46, color);
    const bx = x + 34;
    const by = y + 116;
    const bw = w - 68;
    const bh = 42;
    rr(ctx, bx, by, bw, bh, 21);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    rr(ctx, bx, by, Math.max(42, (bw * v) / 20), bh, 21);
    ctx.fillStyle = color;
    ctx.fill();
    for (const tv of [5, 9, 15, 20]) {
      const tx = bx + (bw * tv) / 20;
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      ctx.fillRect(tx - 1.5, by + bh + 8, 3, 12);
      mono(String(tv), tx, by + bh + 42, 26, 'rgba(255,255,255,0.5)', { align: 'center', baseline: 'middle' });
    }
  };

  // ---- cable path helpers (for signal dots travelling along the wire)
  let seg = null;
  const pathAt = (u) => {
    const pts = hero.path();
    if (!seg || seg.pts !== pts) {
      const L = [0];
      for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
      seg = { pts, L, total: L[L.length - 1] };
    }
    const { L, total } = seg;
    const d = clamp(u) * total;
    let i = 1;
    while (i < L.length - 1 && L[i] < d) i++;
    const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
    const a = pts[i - 1];
    const b = pts[i];
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  };
  const cableDots = (t, t0, t1, dir, color, n = 8, speed = 0.45, r = 7) => {
    const a = prog(t, t0, t0 + 0.4) * (1 - prog(t, t1 - 0.3, t1));
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.shadowColor = color;
    ctx.shadowBlur = 16;
    for (let i = 0; i < n; i++) {
      let u = ((t - t0) * speed + i / n) % 1;
      if (dir < 0) u = 1 - u;
      const p = pathAt(u);
      const q = P(p[0], p[1], p[2]);
      ctx.fillStyle = i % 2 ? color : '#ffffff';
      ctx.beginPath();
      ctx.arc(q.x, q.y, r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  // ---- A: plug in, both sides start talking
  function shotA(t) {
    stage(t, tA, endA, (t) => {
      const kp = E.inOutCubic(prog(t, tColok - 0.6, tColok + 0.06));
      hero.update(lerp(1.6, 0.1, kp), 0.1, 0.065);
      hero.lift(0, 0);
      hero.charger.userData.ledMat.emissiveIntensity = t > tColok + 0.1 ? 1.6 : 0;
      const yaw = lerp(-0.5, -0.28, prog(t, tA - 0.3, tB));
      const tg = [0.5, 0.25, -0.6];
      draw3d(hero.root, orbit(tg, yaw, 0.62, 23), tg, { r: 5.0, center: [0.45, 0.1], accent: acc });
      print100(hero.charger, 1);
      const kon = prog(t, tColok + 0.15, tColok + 0.45);
      if (kon > 0) faceOn(hero.phone.userData.screen, 0, 0, 0.022, 0.7, 0, 0.022, 0, -1.5, 0.022, () => screenUI(kon, 0.12));
      const pp = P(hero.portP.x, hero.portP.y, hero.portP.z);
      ring(pp.x, pp.y, t, tColok + 0.05, acc, { r0: 20, r1: 170, lw: 8 });
      const kk = pop(t, tColok + 0.05, 0.3) * (1 - prog(t, tColok + 0.75, tColok + 1.05));
      if (kk > 0) {
        ctx.save();
        ctx.translate(pp.x + 150, pp.y + 46);
        ctx.scale(kk, kk);
        sans('KLIK!', 0, 0, 48, acc, { align: 'center', baseline: 'middle' });
        ctx.restore();
      }
      const kb = pop(t, tDua, 0.36);
      if (kb > 0) {
        const pc = P(-0.3, 1.35, -2.9);
        const ph = P(0.2, 0.3, 0.6);
        ctx.save();
        ctx.globalAlpha *= clamp(kb * 2);
        bubble(pc.x - 175, pc.y - 172, 350, 100, pc.x, pc.y - 6, acc);
        sans('CHARGER', pc.x - 145, pc.y - 122, 34, acc, { baseline: 'middle' });
        dots(pc.x + 105, pc.y - 122, t, '#ffffff');
        bubble(ph.x + 40, ph.y - 212, 250, 100, ph.x + 10, ph.y - 10, C.cyan);
        sans('HP', ph.x + 76, ph.y - 162, 34, C.cyan, { baseline: 'middle' });
        dots(ph.x + 190, ph.y - 162, t + 0.5, '#ffffff');
        ctx.restore();
      }
      cableDots(t, tBicara - 0.2, endA + 0.2, 1, acc, 6, 0.5, 7);
      cableDots(t, tBicara + 0.1, endA + 0.2, -1, C.cyan, 6, 0.5, 7);
    });
  }

  // ---- B: inside the plug, the two CC pins; the charger introduces itself
  function shotB(t) {
    stage(t, tB - 0.1, endB, (t) => {
      const e = E.inOutCubic(prog(t, tBukan - 0.3, tBukan + 0.4));
      plug.userData.explode(e);
      const kcc = prog(t, tDuaPin - 0.1, tDuaPin + 0.3);
      plug.userData.ccMat.emissiveIntensity = 2.6 * kcc;
      const yaw = lerp(0.62, 0.4, prog(t, tB - 0.3, tD));
      const tg = [-0.8, 1.5, -0.6];
      draw3d(rootB, orbit(tg, yaw, 0.38, 15.5), tg, { r: 3.8, center: [0.2, -0.8], accent: acc });
      plug.updateMatrixWorld(true);
      const pin = (i, side) => {
        const m = plug.userData.pins.find((p) => p.userData.index === i && p.userData.side === side);
        m.updateMatrixWorld(true);
        const v = m.localToWorld(new THREE.Vector3(0, 0, 0.5));
        return P(v.x, v.y, v.z);
      };
      const kn = pop(t, tBukan, 0.36) * (1 - prog(t, tC - 0.3, tC));
      if (kn > 0) {
        const w = bigPill('BUKAN LEWAT KABEL LISTRIK', 540, 440, C.red, kn, { fs: 40 });
        verdict('cross', 540 + w / 2 + 14, 440 - 40, 30, t, tBukan + 0.25, C.red);
      }
      const kp = pop(t, tDuaPin, 0.36) * (1 - prog(t, endB - 0.25, endB));
      if (kp > 0) {
        const a = pin(4, 1);
        ring(a.x, a.y, t, tDuaPin, acc, { r0: 10, r1: 120, lw: 7 });
        callout('PIN CC ×2', 50, 880, a.x - 2, a.y, acc, clamp(kp), { h: 64, fs: 31, from: 'right' });
        const kc = pop(t, tCC, 0.3);
        if (kc > 0) sans('2 pin kecil', 54, 984, 30, 'rgba(255,255,255,0.7)', { baseline: 'middle', alpha: clamp(kc) });
      }
      const kd = prog(t, tC - 0.05, tC + 0.3) * (1 - prog(t, endB - 0.25, endB));
      if (kd > 0) {
        const x = 70;
        const y = 330;
        const w = 940;
        const h = 310;
        ctx.save();
        ctx.globalAlpha *= kd;
        ctx.translate(0, (1 - E.outCubic(kd)) * 40);
        bubble(x, y, w, h, 900, y + h + 90, acc);
        sans('CHARGER MEMPERKENALKAN DIRI', x + 40, y + 60, 34, acc, { baseline: 'middle' });
        const xs = [x + 130, x + 350, x + 580, x + 810];
        PDO.forEach(([lab, tt], i) => {
          const k = pop(t, tt, 0.34);
          if (k > 0) bigPill(lab, xs[i], y + 172, i === 3 ? acc : C.cyan, k, { fs: 56, h: 96, pad: 56 });
        });
        sans('"AKU BISA ..."', x + 40, y + 262, 30, 'rgba(255,255,255,0.6)', { baseline: 'middle', alpha: prog(t, tAku, tAku + 0.3) });
        ctx.restore();
      }
    });
  }

  // ---- C: the phone orders 9 V / 2 A, the charger agrees, 18 W flows; without negotiation it stays at 5 V
  function shotC(t) {
    stage(t, tD - 0.15, endC, (t) => {
      hero.update(0.1, 0.1, 0.065);
      hero.lift(0, 0);
      hero.charger.userData.ledMat.emissiveIntensity = 1.6;
      const yaw = lerp(-0.3, 0.02, prog(t, tD - 0.3, endC));
      const tg = [0.45, 0.9, 0.1];
      draw3d(hero.root, orbit(tg, yaw, 0.72, 26), tg, { r: 5.0, center: [0.45, 0.1], accent: acc });
      print100(hero.charger, 1);
      const frac = t < tG ? 0.12 + 0.22 * prog(t, tF, tG) : 0.12;
      faceOn(hero.phone.userData.screen, 0, 0, 0.022, 0.7, 0, 0.022, 0, -1.5, 0.022, () => screenUI(1, frac, t >= tG ? { label: '?', bolt: '#98a1bd' } : {}));
      const v = t < tG ? lerp(5, 9, E.inOutCubic(prog(t, tBerubah, t9c + 0.2))) : lerp(9, 5, E.inOutCubic(prog(t, tG + 0.05, tTetap + 0.2)));
      const col = mixHex(C.cyan, acc, clamp((v - 5) / 4));
      // the order
      const kb = pop(t, tJawab, 0.36) * (1 - prog(t, tE + 0.1, tE + 0.4));
      if (kb > 0) {
        const ph = P(0.2, 0.3, 0.9);
        const x = 60;
        const y = 350;
        const w = 550;
        const h = 210;
        ctx.save();
        ctx.globalAlpha *= clamp(kb * 2);
        bubble(x, y, w, h, ph.x + 120, ph.y - 30, C.cyan);
        sans('HP MENJAWAB', x + 36, y + 54, 32, C.cyan, { baseline: 'middle' });
        mono('KIRIM', x + 36, y + 138, 64, C.ink, { baseline: 'middle', alpha: prog(t, tKirim, tKirim + 0.15) });
        mono('9V', x + 272, y + 138, 64, C.cyan, { baseline: 'middle', alpha: prog(t, t9b, t9b + 0.15) });
        mono('·', x + 372, y + 138, 64, C.dim, { baseline: 'middle', alpha: prog(t, t9b, t9b + 0.15) });
        mono('2A', x + 414, y + 138, 64, C.cyan, { baseline: 'middle', alpha: prog(t, t2A, t2A + 0.15) });
        ctx.restore();
      }
      cableDots(t, tJawab, tE + 0.2, -1, C.cyan, 6, 0.5, 7);
      // the charger agrees
      const ks = pop(t, tSetuju, 0.36) * (1 - prog(t, tF + 0.1, tF + 0.4));
      if (ks > 0) {
        bigPill('SETUJU', 300, 440, C.green, ks, { fs: 42, h: 80 });
        verdict('check', 140, 440, 36, t, tSetuju, C.green);
      }
      // voltage gauge
      const kg = pop(t, tTeg, 0.36);
      if (kg > 0) {
        const gx = 580;
        const gy = 350;
        ctx.save();
        ctx.translate(gx + 220, gy + 118);
        ctx.scale(kg, kg);
        ctx.translate(-(gx + 220), -(gy + 118));
        gauge(gx, gy, 440, v, col, t >= tTetap);
        ctx.restore();
        ring(580 + 34 + (372 * v) / 20, 350 + 116 + 21, t, t9c + 0.2, acc, { r0: 14, r1: 120, lw: 6 });
      }
      // 9 V x 2 A = 18 W
      const kf = pop(t, tF + 0.1, 0.36) * (1 - prog(t, tG - 0.25, tG));
      if (kf > 0) {
        ctx.save();
        ctx.translate(540, 1300);
        ctx.scale(kf, kf);
        card(-360, -82, 720, 164, { glow: acc, glowA: 0.22 });
        mono('9V', -300, 0, 76, C.cyan, { baseline: 'middle' });
        mono('×', -150, 0, 60, C.dim, { baseline: 'middle', align: 'center' });
        mono('2A', -60, 0, 76, C.cyan, { baseline: 'middle' });
        mono('=', 80, 0, 60, C.dim, { baseline: 'middle', align: 'center' });
        const k18 = pop(t, t18, 0.36);
        if (k18 > 0) {
          ctx.save();
          ctx.translate(250, 0);
          ctx.scale(k18, k18);
          mono('18W', 0, 0, 88, acc, { align: 'center', baseline: 'middle', shadow: rgba(acc, 0.8), blur: 24 });
          ctx.restore();
        }
        ctx.restore();
      }
      cableDots(t, tKirim2, tG, 1, acc, 9, 0.45, 8);
      // no negotiation: stays at 5 V
      const kt = pop(t, tTidak, 0.36) * (1 - prog(t, tH - 0.2, tH + 0.05));
      if (kt > 0) {
        const w = bigPill('TIDAK BISA NEGOSIASI', 500, 1290, C.red, kt, { fs: 40 });
        verdict('cross', 500 + w / 2 + 14, 1290 - 40, 30, t, tTidak + 0.2, C.red);
      }
      // never 100 W
      const k100 = pop(t, t100, 0.36);
      if (k100 > 0) {
        ctx.save();
        ctx.translate(540, 1140);
        ctx.scale(k100, k100);
        mono('100W', 0, 0, 170, 'rgba(255,255,255,0.92)', { align: 'center', baseline: 'middle' });
        const kx = E.outCubic(prog(t, t100 + 0.2, t100 + 0.5));
        if (kx > 0) {
          ctx.strokeStyle = C.red;
          ctx.lineWidth = 18;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-310, 34);
          ctx.lineTo(-310 + 620 * kx, 34 - 68 * kx);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (t > tTidak2) stamp('TIDAK PERNAH', 540, 1350, t, tTidak2 + 0.1, C.red, { icon: 'cross', fs: 74, rot: -0.05 });
    }, { hold: true });
  }

  return [
    { a: 'c3s1', b: 'c3s1', endT: endA, draw: shotA },
    { a: 'c3s2', b: 'c3s3', endT: endB, draw: shotB },
    { a: 'c3s4', b: 'c3s8', endT: endC, draw: shotC },
  ];
}
