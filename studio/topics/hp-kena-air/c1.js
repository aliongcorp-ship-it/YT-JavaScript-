// Chapter 1 — hook: the phone falls into water, the rice myth is wrong, the first step is to switch it off.
export function c1(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, head, kick, disp, chip, strike, verdict, pulse, P, draw3d, TAU, DISPLAY } = K;
  const { M, GLASS, BOWL, DIM } = ST;
  const ch = CH.c1;
  const acc = ch.accent;
  const A0 = 0;
  const B0 = s0('c1s2') - 0.3;
  const C0 = s0('c1s3') - 0.3;
  const D0 = s0('c1s4') - 0.3;
  const D1 = ch.end + 0.6;
  const tDrop = wt('c1s1', 'jatuh') - 0.1;
  const tSplash = tDrop + 0.75;
  const tPanik = wt('c1s1', 'Jangan');
  const tAsal = wt('c1s1', 'tapi');
  const tRice = wt('c1s2', 'beras');
  const tStrike = wt('c1s2', 'justru');
  const tOff = wt('c1s4', 'matikan');
  const LV0 = GLASS.userData.level;
  const TXT = { weight: 800, shadow: 'rgba(0,0,0,0.8)', blur: 14, sy: 2 };

  K.ev('whoosh', tDrop - 0.1, { gain: 0.5 });
  K.ev('thud', tSplash, { gain: 0.7 });
  K.ev('pop', tPanik, { gain: 0.6 });
  K.ev('error', tAsal, { gain: 0.5 });
  K.ev('whoosh', B0, { gain: 0.6 });
  K.ev('error', tStrike, { gain: 0.6 });
  K.ev('whoosh', C0, { gain: 0.6 });
  K.ev('chime', C0 + 0.5, { gain: 0.5 });
  K.ev('keypop', tOff - 0.6, { gain: 0.6 });
  K.ev('ding', tOff + 0.3, { gain: 0.6 });

  // droplets thrown up by the splash (2D, ballistic)
  const SPL = (() => {
    let s = 606;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    return Array.from({ length: 14 }, () => ({ a: -Math.PI * (0.12 + rnd() * 0.76), v: 420 + rnd() * 520, r: 4 + rnd() * 8, d: rnd() * 0.08 }));
  })();
  function splash(t, q) {
    const d = t - tSplash;
    if (d < 0 || d > 1.3) return;
    for (let i = 0; i < 3; i++) {
      const f = prog(t, tSplash + i * 0.16, tSplash + 1.0 + i * 0.16);
      if (f <= 0 || f >= 1) continue;
      ctx.save();
      ctx.globalAlpha *= (1 - f) * 0.75;
      ctx.strokeStyle = '#bfe6ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, 46 + 120 * E.outCubic(f), 10 + 26 * E.outCubic(f), 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    for (const p of SPL) {
      const tt = d - p.d;
      if (tt < 0 || tt > 0.95) continue;
      const x = q.x + Math.cos(p.a) * p.v * tt * 0.62;
      const y = q.y + Math.sin(p.a) * p.v * tt + 1250 * tt * tt;
      if (y > q.y + 30) continue;
      ctx.save();
      ctx.globalAlpha *= 1 - prog(tt, 0.55, 0.95);
      ctx.fillStyle = 'rgba(190,228,255,0.82)';
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(x - p.r * 0.3, y - p.r * 0.35, p.r * 0.3, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ A: the phone falls into a glass of water
  function shotA(t) {
    ST.begin({ phone: true, glass: true });
    ST.screen('home', ST.uiHome);
    const GX = -0.71;
    GLASS.position.set(GX, 0, 0);
    GLASS.scale.setScalar(0.64);
    const fall = E.inQuad(prog(t, tDrop, tSplash));
    const d = t - tSplash;
    const bob = d > 0 ? Math.sin(d * 7) * Math.exp(-d * 2.4) * 0.06 : 0;
    M.position.set(GX, lerp(5.4, 0.97, fall) + bob, 0);
    M.rotation.set(lerp(-0.3, -0.1, fall), lerp(0.9, 0.42, fall), lerp(-0.55, 0.12, fall));
    M.scale.setScalar(lerp(0.6, 0.5, fall));
    const g = GLASS.userData;
    g.setLevel(LV0 + 0.07 * E.outCubic(prog(t, tSplash, tSplash + 0.6)));
    g.update(t, 0.35 + 0.65 * prog(t, tSplash, tSplash + 0.5));
    const sh = K.impact(t, tSplash, 12);
    const c = cam(t, [
      [A0, { c: [0, 1.49, 0], yaw: 0.3, pitch: 0.1, dist: 13.5 }],
      [tSplash, { c: [0, 1.49, 0], yaw: 0.2, pitch: 0.12, dist: 13.1 }],
      [B0, { c: [0, 1.49, 0], yaw: 0.06, pitch: 0.13, dist: 12.9 }],
    ]);
    draw3d(ST.root, { ...c, pos: [c.pos[0] + sh[0] * 0.012, c.pos[1] + sh[1] * 0.012, c.pos[2]] }, { floor: { reflect: 0.1 }, bloom: 0.16 });
    splash(t, P(...ST.at(GLASS, 0, g.level, 0)));
    kick('JATUH KE AIR', 64, 372, acc, rise(t, 0.3, 0.5), { size: 26 });
    head([['HP kamu', C.ink], ['jatuh ke air?', acc]], 64, 462, prog(t, tSplash - 0.15, tSplash + 0.55), { size: 84, lh: 88 });
    verdict('check', 606, 792, 32, t, tPanik, C.green);
    const kp = prog(t, tPanik, tPanik + 0.45);
    disp('Jangan panik', 654, 812 + (1 - E.outExpo(kp)) * 18, 56, C.ink, { ...TXT, alpha: clamp(kp * 2.2) });
    verdict('cross', 606, 902, 32, t, tAsal, C.red);
    const ka = prog(t, tAsal, tAsal + 0.45);
    disp('Jangan asal', 654, 922 + (1 - E.outExpo(ka)) * 18, 56, C.ink, { ...TXT, alpha: clamp(ka * 2.2) });
    disp('bertindak', 654, 986 + (1 - E.outExpo(ka)) * 18, 56, C.ink, { ...TXT, alpha: clamp(ka * 2.2) });
  }

  // ------------------------------------------------------------ B: the rice myth
  function shotB(t) {
    ST.begin({ phone: true, bowl: true });
    ST.screen('home', ST.uiHome);
    M.position.set(-0.72, 1.36, 0);
    M.rotation.set(-0.08, 0.35, 0.04);
    M.scale.setScalar(0.78);
    BOWL.position.set(0.85, 0, 0.1);
    BOWL.scale.setScalar(0.7);
    const c = cam(t, [
      [B0, { c: [0.2, 1.5, 0], yaw: 0.12, pitch: 0.22, dist: 13.5 }],
      [C0, { c: [0.2, 1.5, 0], yaw: -0.04, pitch: 0.18, dist: 13.0 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.14 });
    ST.drops(t, 1, 0);
    const b = P(...ST.at(BOWL, 0, 0.9, 0));
    const k = prog(t, tRice, tRice + 0.5);
    if (k > 0) {
      const e = E.outBack(k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.5);
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(b.x, b.y, 150 * e, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(b.x - 106 * e, b.y - 106 * e);
      ctx.lineTo(b.x + 106 * e, b.y + 106 * e);
      ctx.stroke();
      ctx.restore();
    }
    kick('MITOS', 64, 372, C.orange, rise(t, B0 + 0.3, 0.5), { size: 26 });
    head([['Langsung', C.ink]], 64, 462, prog(t, B0 + 0.35, B0 + 0.95), { size: 76 });
    const k2 = prog(t, tRice - 0.6, tRice - 0.05);
    disp('taruh di', 64, 540 + (1 - E.outExpo(k2)) * 18, 76, C.ink, { ...TXT, alpha: clamp(k2 * 2.2), ls: -76 * 0.022 });
    const w = K.measure('taruh di', 800, 76, DISPLAY, -76 * 0.022);
    strike('beras?', 64 + w + 20, 540, 76, k2, prog(t, tStrike, tStrike + 0.45), C.orange);
    chip('JUSTRU BISA MERUSAK', W - 64, 1316, C.red, rise(t, tStrike + 0.2, 0.5), { align: 'right', size: 24 });
  }

  // ------------------------------------------------------------ C: it can still be saved — switch it off
  function shotC(t) {
    ST.begin({ phone: true });
    const slide = E.inOutCubic(prog(t, tOff - 0.8, tOff - 0.2));
    const dark = E.inOutCubic(prog(t, tOff - 0.12, tOff + 0.22));
    const sw = prog(t, D0, D0 + 0.45);
    ST.screen(`pw:${Math.round(sw * 12)}:${Math.round(slide * 24)}:${Math.round(dark * 12)}`, (g, w, h) => {
      if (sw >= 1) return ST.uiPower(g, w, h, slide, dark);
      ST.uiHome(g, w, h);
      if (sw > 0) {
        g.save();
        g.globalAlpha = sw;
        ST.uiPower(g, w, h, slide, dark);
        g.restore();
      }
    });
    const u = E.outCubic(prog(t, C0, C0 + 1.4));
    M.position.set(0, 2.62, 0);
    M.rotation.set(-0.04, lerp(-0.42, 0.12, u) + 0.03 * Math.sin(t * 0.9), 0);
    const c = cam(t, [
      [C0, { c: [0, 2.96, 0], yaw: 0.05, pitch: 0.07, dist: 13.9 }],
      [D1, { c: [0, 2.94, 0], yaw: -0.04, pitch: 0.08, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1, 0.3 * prog(t, D0, D0 + 3.2));
    const a1 = 1 - prog(t, D0 - 0.25, D0 + 0.1);
    if (a1 > 0) {
      ctx.save();
      ctx.globalAlpha *= a1;
      kick('KABAR BAIK', 64, 372, C.green, rise(t, C0 + 0.3, 0.5), { size: 26 });
      head([['Masih bisa', C.ink], ['diselamatkan', C.green]], 64, 462, prog(t, C0 + 0.35, C0 + 1.0), { size: 76 });
      ctx.restore();
    }
    const k2 = prog(t, D0 + 0.1, D0 + 0.75);
    if (k2 > 0) {
      kick('LANGKAH PERTAMA', 64, 372, C.green, rise(t, D0 + 0.1, 0.5), { size: 26 });
      head([['Segera', C.ink], ['matikan HP', C.green]], 64, 462, k2, { size: 84, lh: 88 });
    }
    const ring = P(...ST.at(M, 0, 0.2, DIM.d / 2));
    pulse(ring.x, ring.y, t, tOff + 0.25, C.green, { r0: 60, r1: 380, lw: 7, life: 0.9 });
    verdict('check', 790, 900, 34, t, tOff + 0.35, C.green);
    const km = prog(t, tOff + 0.35, tOff + 0.8);
    disp('HP mati', 840, 922 + (1 - E.outExpo(km)) * 18, 62, C.ink, { ...TXT, alpha: clamp(km * 2.2) });
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D1 + 1, () => shotC(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
