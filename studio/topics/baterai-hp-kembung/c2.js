// Chapter 2 — the signs: lifted screen or back, a gap at the edge, a phone that rocks on a flat table,
// heat, fast drain and a sweet chemical smell; hissing or smoke is already an emergency.
import { smoke, heat, glowDot } from './fx2d.js';
import { uiLock, uiBattery, uiHot } from './fx2d.js';

export function c2(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, disp, sans, mono, tag, plate, card, warn, ban, stamp, leader, pulse, ico, badge, arrow, level, P, draw3d, TAU, at } = K;
  const { M, M2, DIM } = ST;
  const ch = CH.c2;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c2s2') - 0.3;
  const C0 = s0('c2s3') - 0.3;
  const D0 = s0('c2s4') - 0.3;
  const E0 = s0('c2s5') - 0.3;
  const E1 = ch.end + 0.6;
  const tLayar = wt('c2s1', 'layar');
  const tPenutup = wt('c2s1', 'penutup');
  const tMelengkung = wt('c2s1', 'melengkung');
  const tPinggir = wt('c2s2', 'pinggir');
  const tCelah = wt('c2s2', 'celah');
  const tPeringatan = wt('c2s2', 'peringatan');
  const tLetak = wt('c2s3', 'Letakkan');
  const tRata = wt('c2s3', 'rata');
  const tGoyang = wt('c2s3', 'bergoyang');
  const tPanas = wt('c2s4', 'panas');
  const tHabis = wt('c2s4', 'habis');
  const tBau = wt('c2s4', 'bau');
  const tDesis = wt('c2s5', 'mendesis');
  const tAsap = wt('c2s5', 'asap');
  const tDarurat = wt('c2s5', 'darurat');

  K.ev('pop', tLayar, { gain: 0.5 });
  K.ev('pop', tPenutup, { gain: 0.5 });
  K.ev('tick', tMelengkung, { gain: 0.5 });
  K.ev('whoosh', B0, { gain: 0.6 });
  K.ev('tick', tCelah, { gain: 0.6 });
  K.ev('error', tPeringatan, { gain: 0.5 });
  K.ev('whoosh', C0, { gain: 0.6 });
  K.ev('thud', tLetak + 0.45, { gain: 0.6 });
  K.ev('error', tRata, { gain: 0.5 });
  K.ev('whoosh', D0, { gain: 0.6 });
  K.ev('pop', tPanas, { gain: 0.5 });
  K.ev('pop', tHabis, { gain: 0.5 });
  K.ev('pop', tBau, { gain: 0.5 });
  K.ev('whoosh', E0, { gain: 0.6 });
  K.ev('error', tDesis, { gain: 0.5 });
  K.ev('error', tDarurat - 0.1, { gain: 0.7 });

  // ------------------------------------------------------------ A: screen or back lifted, body bowed
  function shotA(t) {
    ST.begin({ phone: true, phone2: true });
    ST.lie(M, -0.95, 0, 0, 1, 0);
    ST.prone(M2, 0.95, 0, Math.PI, 0, 1);
    ST.screen(M, 'off', null);
    ST.screen(M2, 'off', null);
    const c = cam(t, [
      [A0, { c: [0, 0.75, 0], yaw: 0.95, pitch: 0.4, dist: 15 }],
      [B0, { c: [0, 0.75, 0], yaw: 0.6, pitch: 0.46, dist: 14.5 }],
    ]);
    draw3d(ST.root, c);
    const q1 = P(...at(M, 0.57, 0.45, DIM.d / 2 + 0.1));
    const q2 = P(...at(M2, 0.57, 0.45, -DIM.d / 2 - 0.1));
    pulse(q1.x, q1.y, t, tLayar, acc, { r0: 24, r1: 170, life: 0.6 });
    leader('Layar terangkat', q1.x, q1.y, 250, 520, acc, prog(t, tLayar - 0.05, tLayar + 0.5));
    pulse(q2.x, q2.y, t, tPenutup, acc, { r0: 24, r1: 170, life: 0.6 });
    leader('Penutup belakang', q2.x, q2.y, 780, 620, acc, prog(t, tPenutup - 0.05, tPenutup + 0.5), { sub: 'TERANGKAT' });
    const km = prog(t, tMelengkung - 0.1, tMelengkung + 0.4);
    if (km > 0) {
      // the bow of the body, drawn as an arc over the phone
      const a = P(...at(M, 0, 1.26, DIM.d / 2 + 0.06));
      const b = P(...at(M, 0, -1.26, DIM.d / 2 + 0.06));
      ctx.save();
      ctx.globalAlpha *= clamp(km * 2.4);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(a.x - 46, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2 - 96, (a.y + b.y) / 2, b.x - 46, b.y);
      ctx.stroke();
      ctx.restore();
      plate('BODI MELENGKUNG', 300, 1330, km, { align: 'center', fill: C.red, color: C.white, size: 38 });
    }
  }

  // ------------------------------------------------------------ B: a thin gap at the edge
  function shotB(t) {
    ST.begin({ phone: true });
    ST.lie(M, 0, 0, 0, 1, 0);
    ST.screen(M, 'off', null);
    const c = cam(t, [
      [B0, { c: [0.3, 0.3, 0.1], yaw: 1.5, pitch: 0.24, dist: 9 }],
      [C0, { c: [0.35, 0.28, 0.1], yaw: 1.32, pitch: 0.19, dist: 7.8 }],
    ]);
    draw3d(ST.root, c);
    // a scan line that runs along the edge
    const ks = prog(t, tPinggir - 0.2, tPinggir + 1.2);
    const a = P(...at(M, 0.62, 1.2, 0.05));
    const b = P(...at(M, 0.62, -1.2, 0.05));
    if (ks > 0 && ks < 1) {
      const x = lerp(a.x, b.x, ks);
      const y = lerp(a.y, b.y, ks);
      ctx.save();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 90, y);
      ctx.lineTo(x + 90, y);
      ctx.stroke();
      ctx.restore();
    }
    tag('PERIKSA PINGGIR BODI', 540, 440, rise(t, tPinggir - 0.3, 0.5), { align: 'center', size: 26 });
    const g = P(...at(M, 0.6, 0.2, DIM.d / 2 + 0.04));
    const kc = prog(t, tCelah - 0.1, tCelah + 0.45);
    if (kc > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kc * 2.4);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(g.x, g.y, 150 * E.outBack(clamp(kc)), 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    leader('Celah tipis', g.x, g.y, 300, 1240, C.red, kc, { sub: 'TIDAK BIASANYA' });
    warn('bang', 850, 1210, 160, prog(t, tPeringatan - 0.05, tPeringatan + 0.4));
  }

  // ------------------------------------------------------------ C: it no longer lies flat — it rocks
  function shotC(t) {
    ST.begin({ phone: true });
    ST.screen(M, 'off', null);
    M.rotation.order = 'ZYX';
    const fall = E.inQuad(prog(t, tLetak - 0.5, tLetak + 0.45));
    const d = t - (tLetak + 0.45);
    const bounce = d > 0 ? Math.abs(Math.sin(d * 9)) * Math.exp(-d * 5) * 0.12 : 0;
    // rocking about the bulge: starts when the narration says the phone is no longer flat
    const amp = 0.075 * E.inOutCubic(prog(t, tRata - 0.4, tRata + 0.3));
    const rock = amp * Math.sin((t - tRata) * 5.2);
    M.rotation.set(-Math.PI / 2 + 0.0105, 0, rock);
    M.position.set(0, DIM.d / 2 + 0.018 + (1 - fall) * 2.4 + bounce + Math.abs(Math.sin(rock)) * 0.6, 0);
    M.userData.swell(1, 0);
    const sh = K.impact(t, tLetak + 0.45, 9);
    const c = cam(t, [
      [C0, { c: [0, 0.7, 0], yaw: 1.57, pitch: 0.2, dist: 10.5 }],
      [tRata - 0.5, { c: [0, 0.7, 0], yaw: 1.57, pitch: 0.17, dist: 9.5 }],
      [D0, { c: [0, 0.7, 0], yaw: 1.42, pitch: 0.18, dist: 9.5 }],
    ]);
    draw3d(ST.root, { ...c, pos: [c.pos[0] + sh[0] * 0.01, c.pos[1] + sh[1] * 0.01, c.pos[2]] });
    level(250, 470, 580, rock / 0.075, rise(t, C0 + 0.4, 0.5));
    const kr = prog(t, tRata - 0.1, tRata + 0.4);
    plate('TIDAK LAGI RATA', 540, 640, kr, { align: 'center', fill: C.red, color: C.white, size: 42 });
    const kg = prog(t, tGoyang - 0.1, tGoyang + 0.4);
    if (kg > 0) {
      const q = P(...at(M, 0, 0, DIM.d / 2 + 0.1));
      ctx.save();
      ctx.globalAlpha *= clamp(kg * 2.4);
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const sg of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(q.x, q.y + 150, 260, -Math.PI / 2 + sg * 0.12, -Math.PI / 2 + sg * 0.62, sg < 0);
        ctx.stroke();
        const a = -Math.PI / 2 + sg * 0.62;
        const ex = q.x + Math.cos(a) * 260;
        const ey = q.y + 150 + Math.sin(a) * 260;
        ctx.beginPath();
        ctx.moveTo(ex - sg * 30, ey - 4);
        ctx.lineTo(ex, ey);
        ctx.lineTo(ex + sg * 6, ey - 32);
        ctx.stroke();
      }
      ctx.restore();
      tag('BISA BERGOYANG', 540, 1330, kg, { align: 'center', size: 28 });
    }
  }

  // ------------------------------------------------------------ D: hot, fast drain, sweet chemical smell
  function shotD(t) {
    ST.begin({ phone: true });
    ST.lie(M, 0, 0, 0, 1, 0);
    M.position.set(-0.7, DIM.h / 2 + 0.03, 0);
    M.rotation.set(-0.07, 0.3, 0);
    const deg = lerp(36, 49, E.inOutCubic(prog(t, tPanas - 0.5, tPanas + 0.8)));
    const mode = t < tHabis - 0.15 ? 0 : t < tBau - 0.15 ? 1 : 2;
    ST.screen(M, `d:${mode}:${mode === 0 ? Math.round(deg) : 0}`, (g, w, h) => {
      if (mode === 0) uiHot(g, w, h, deg);
      else if (mode === 1) uiBattery(g, w, h, Math.max(4, 12 - (t - tHabis) * 3), '#ff453a', 'Baterai lemah');
      else uiBattery(g, w, h, 3, '#ff453a', 'Cepat habis');
    });
    const c = cam(t, [
      [D0, { c: [0, 1.5, 0], yaw: 0.12, pitch: 0.1, dist: 14.5 }],
      [E0, { c: [0, 1.5, 0], yaw: -0.02, pitch: 0.12, dist: 14 }],
    ]);
    draw3d(ST.root, c);
    const top = P(-0.7, DIM.h + 0.15, 0);
    heat(ctx, t, top.x, top.y, 300, 250, prog(t, tPanas - 0.4, tPanas + 0.2), '#ff5a1f', 5);
    const rows = [
      ['thermo', 'Panas', tPanas, C.red],
      ['battery', 'Cepat habis', tHabis - 0.4, acc],
      ['smell', 'Bau kimia', tBau, C.violet],
    ];
    rows.forEach(([ic, label, t0, col], i) => {
      const k = prog(t, t0 - 0.05, t0 + 0.4);
      const y = 560 + i * 230;
      badge(ic, 760, y, 74, k, col, { k: i === 1 ? 0.2 : 1 });
      const kt = clamp(k * 2.2);
      if (kt > 0) {
        ctx.save();
        ctx.globalAlpha *= kt;
        disp(label, 852, y + 18, i === 2 ? 42 : 40, C.ink, { weight: 800 });
        if (i === 2) sans('manis', 852, y + 58, 28, C.dim, { weight: 600 });
        ctx.restore();
      }
    });
  }

  // ------------------------------------------------------------ E: hissing or smoke — an emergency
  function shotE(t) {
    ST.begin({ phone: true });
    ST.lie(M, 0, 0, 0.25, 1, 0);
    ST.screen(M, 'off', null);
    const c = cam(t, [
      [E0, { c: [0, 0.75, 0], yaw: 1.05, pitch: 0.3, dist: 12.5 }],
      [E1, { c: [0, 0.75, 0], yaw: 0.75, pitch: 0.34, dist: 12 }],
    ]);
    draw3d(ST.root, c);
    const q = P(...at(M, 0.5, 0.1, DIM.d / 2 + 0.05));
    glowDot(ctx, q.x, q.y, 260, '255,90,30', 0.35 * prog(t, tDesis - 0.3, tDesis + 0.5));
    smoke(ctx, t, q.x, q.y - 20, { t0: tAsap - 0.25, n: 12, rise: 420, spread: 90, r: 40, a: 0.55, life: 2.8, seed: 21, drift: -60 });
    // hiss arcs
    const kh = prog(t, tDesis - 0.1, tDesis + 0.3);
    if (kh > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(kh * 2.4);
      ctx.strokeStyle = C.ink;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ph = (t * 1.6 + i * 0.33) % 1;
        ctx.lineWidth = 9 * (1 - ph) + 2;
        ctx.globalAlpha = (1 - ph) * clamp(kh * 2.4);
        ctx.beginPath();
        ctx.arc(q.x - 30, q.y - 10, 70 + ph * 110, -Math.PI * 0.42, -Math.PI * 0.08);
        ctx.stroke();
      }
      ctx.restore();
    }
    badge('hiss', 190, 500, 84, prog(t, tDesis - 0.1, tDesis + 0.35), C.red);
    const ka = prog(t, tAsap - 0.1, tAsap + 0.35);
    if (ka > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ka * 2.4);
      disp('Asap', 300, 522, 54, C.ink, { weight: 800 });
      ctx.restore();
    }
    // emergency frame
    const kd = prog(t, tDarurat - 0.35, tDarurat + 0.1);
    if (kd > 0) {
      ctx.save();
      ctx.globalAlpha *= kd * (0.55 + 0.45 * Math.sin(t * 16));
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 26;
      ctx.strokeRect(13, 360, W - 26, 1060);
      ctx.restore();
    }
    stamp('DARURAT', 700, 1270, 96, C.red, prog(t, tDarurat - 0.1, tDarurat + 0.35), { rot: -0.06 });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, E0 + 0.2, () => shotD(t), 0.35, 0.35);
    shot(t, E0 - 0.2, E1 + 1, () => shotE(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
