// Chapter 6 — recap: three things to remember, then save the video and tell the story in the comments.
export function c6(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, shot, cam, head, kick, disp, panel, badge, bubble, callout, ico, pop, glow, P, draw3d, TAU, G } = K;
  const { M } = ST;
  const ch = CH.c6;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c6s4') - 0.3;
  const C0 = s0('c6s5') - 0.3;
  const D1 = ch.end + 1;
  const tIngat = wt('c6s1', 'ingat');
  const tSatu = wt('c6s1', 'Satu');
  const tDicas = wt('c6s1', 'dicas');
  const tDua = wt('c6s2', 'dua');
  const tUdara = wt('c6s2', 'udara');
  const tTiga = wt('c6s3', 'Tiga');
  const tServis = wt('c6s3', 'servis');
  const tSimpan = wt('c6s4', 'Simpan');
  const tPanik = wt('c6s4', 'panik');
  const tKomen = wt('c6s5', 'Ceritakan');
  const TXT = { weight: 800, shadow: 'rgba(0,0,0,0.8)', blur: 14, sy: 2 };

  K.ev('whoosh', A0 + 0.2, { gain: 0.4 });
  K.ev('pop', tSatu, { gain: 0.6 });
  K.ev('pop', tDua, { gain: 0.6 });
  K.ev('pop', tTiga, { gain: 0.6 });
  K.ev('whoosh', B0, { gain: 0.5 });
  K.ev('chime', tSimpan + 0.3, { gain: 0.6 });
  K.ev('whoosh', C0, { gain: 0.5 });
  K.ev('ding', tKomen, { gain: 0.5 });

  // ------------------------------------------------------------ A: the three things to remember
  function card(t, t0, y, num, iconName, title, sub, color) {
    const k = prog(t, t0 - 0.1, t0 + 0.5);
    if (k <= 0) return;
    const e = E.outExpo(k);
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.2);
    ctx.translate((1 - e) * 60, 0);
    panel(380, y, 640, 150, { glow: color, glowA: 0.22 });
    K.outlineNum(num, 404, y + 106, 92, color, 1);
    badge(iconName, 536, y + 75, 42, 1, color);
    K.disp(title, 598, y + 68, 35, C.ink, { weight: 800 });
    K.sans(sub, 598, y + 110, 25, C.dim, { weight: 600 });
    ctx.restore();
  }
  function shotA(t) {
    ST.begin({ phone: true });
    ST.screen('off', ST.uiOff);
    M.position.set(-1.05, 1.5, 0);
    M.rotation.set(-0.05, 0.34 + 0.03 * Math.sin(t * 0.8), 0.03);
    M.scale.setScalar(0.74);
    const c = cam(t, [
      [A0, { c: [0.2, 1.7, 0], yaw: 0.08, pitch: 0.1, dist: 13.7 }],
      [B0, { c: [0.2, 1.7, 0], yaw: -0.03, pitch: 0.1, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1 - 0.5 * prog(t, tSatu, tServis), 0.2);
    kick('RINGKASAN', 64, 372, acc, rise(t, A0 + 0.4, 0.5), { size: 26 });
    head([['Ingat', C.ink], ['tiga hal ini', acc]], 64, 462, prog(t, tIngat - 0.5, tIngat + 0.1), { size: 84, lh: 88 });
    card(t, tSatu, 640, '1', 'power', 'Matikan secepatnya', 'Jangan dicas saat basah', C.green);
    card(t, tDua, 810, '2', 'fan', 'Keringkan dengan udara', 'Bukan panas, bukan beras', C.cyan);
    card(t, tTiga, 980, '3', 'wrench', 'Bawa ke servis resmi', 'Kalau tetap bermasalah', acc);
  }

  // ------------------------------------------------------------ B: save this video
  function shotB(t) {
    ST.begin({ phone: true });
    ST.screen('off', ST.uiOff);
    M.position.set(-0.75, 1.62, 0);
    M.rotation.set(-0.05, 0.3 + 0.04 * Math.sin(t * 0.8), 0);
    M.scale.setScalar(0.82);
    const c = cam(t, [
      [B0, { c: [0.1, 1.88, 0], yaw: -0.03, pitch: 0.1, dist: 13.7 }],
      [C0, { c: [0.1, 1.88, 0], yaw: 0.05, pitch: 0.1, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 0.5, 0.2);
    kick('SIMPAN', 64, 372, acc, rise(t, B0 + 0.3, 0.5), { size: 26 });
    head([['Simpan video ini', C.ink]], 64, 462, prog(t, tSimpan - 0.3, tSimpan + 0.3), { size: 80 });
    head([['supaya tidak panik', acc]], 64, 546, prog(t, tPanik - 0.6, tPanik), { size: 68 });
    const k = pop(t, tSimpan + 0.1, 0.55);
    if (k > 0) {
      const x = 790;
      const y = 900;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(k, k);
      glow(ctx, 0, 0, 300, acc, 0.3);
      ctx.beginPath();
      ctx.arc(0, 0, 150, 0, TAU);
      ctx.fillStyle = 'rgba(7,10,20,0.82)';
      ctx.fill();
      ctx.strokeStyle = acc;
      ctx.lineWidth = 5;
      ctx.stroke();
      ico('save', 0, 0, 170, acc, 14, 1);
      ctx.restore();
      K.pulse(x, y, t, tSimpan + 0.3, acc, { r0: 150, r1: 330, lw: 6, life: 0.9 });
    }
  }

  // ------------------------------------------------------------ C: tell your story in the comments
  function shotC(t) {
    ST.begin({ phone: true });
    ST.screen('ask', (g, w, h) => ST.uiAsk(g, w, h, t));
    M.position.set(-0.55, 1.62, 0);
    M.rotation.set(-0.04, lerp(0.3, 0.1, E.inOutCubic(prog(t, C0, C0 + 1.4))) + 0.03 * Math.sin(t * 0.9), 0);
    M.scale.setScalar(0.82);
    const c = cam(t, [
      [C0, { c: [0.1, 1.88, 0], yaw: 0.05, pitch: 0.08, dist: 13.7 }],
      [D1, { c: [0.1, 1.86, 0], yaw: -0.04, pitch: 0.08, dist: 13.1 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    kick('PENGALAMANMU', 64, 372, acc, rise(t, C0 + 0.3, 0.5), { size: 26 });
    head([['HP kamu pernah', C.ink], ['kena air?', acc]], 64, 462, prog(t, C0 + 0.4, C0 + 1.0), { size: 84, lh: 88 });
    const k = prog(t, tKomen - 0.1, tKomen + 0.5);
    if (k > 0) {
      bubble(580, 800, 420, 200, acc, k);
      ctx.save();
      ctx.globalAlpha *= clamp(k * 2.2);
      K.disp('Ceritakan', 616, 880, 54, C.ink, { weight: 800 });
      K.disp('di komentar', 616, 946, 54, acc, { weight: 800 });
      ctx.restore();
    }
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.3, 0.01);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D1 + 1, () => shotC(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
