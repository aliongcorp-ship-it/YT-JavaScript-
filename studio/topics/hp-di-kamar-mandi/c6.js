// Chapter 6 — the recap. Three things to remember, listed next to the phone, then a last look at the
// steam in the bathroom: the danger is the one you cannot see.
export function c6(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, draw3d, disp, mono, tag, plate, card, ok, stamp, list, ico, sprite, MOVE, TAU } = K;
  const { M } = ST;
  const ch = CH.c6;
  const acc = ch.accent;
  const G = s0('c6s5') - 0.4;
  const END = ch.end + 0.5;
  const tTiga = wt('c6s1', 'tiga');
  const tTahan = wt('c6s2', 'Tahan');
  const tUap = wt('c6s3', 'Uap');
  const tJaga = wt('c6s4', 'Jaga');
  const tBahaya = wt('c6s5', 'bahaya');
  const tEnd = s1('c6s5') + 0.6;

  K.ev('pop', tTiga, { gain: 0.6 });
  K.ev('pop', tTahan, { gain: 0.6 });
  K.ev('pop', tUap, { gain: 0.6 });
  K.ev('pop', tJaga, { gain: 0.6 });
  K.ev('whoosh', G, { gain: 0.6 });
  K.ev('pop', tBahaya, { gain: 0.6 });
  K.ev('thud', tEnd + 0.12, { gain: 0.7 });

  const uiThree = (n) => (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#16343c');
    bg.addColorStop(1, '#091418');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.font = '800 250px InterTight';
    g.fillText('3', w / 2, 400);
    g.font = '700 30px InterTight';
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillText('HAL UNTUK DIINGAT', w / 2, 470);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i < n ? acc : 'rgba(255,255,255,0.2)';
      g.beginPath();
      g.arc(w / 2 + (i - 1) * 70, 570, 20, 0, TAU);
      g.fill();
    }
    g.textAlign = 'left';
  };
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

  const camA = rig(
    [
      [ch.start, { look: [1.1, 1.35, 0.6], yaw: -6, pitch: 4, dist: 11.6, fov: 30, blur: 40, focus: [1.9, 1.3, 0.6] }],
      [G, { look: [1.1, 1.35, 0.6], yaw: 2, pitch: 4, dist: 10.8, fov: 30, blur: 45, focus: [1.9, 1.3, 0.6] }],
    ],
    { flow: true },
  );
  const camB = rig([
    [G, { look: [1.9, 1.0, 0.3], yaw: -12, pitch: 14, dist: 13, fov: 30, blur: 60, focus: [1.9, 0.1, 0.6] }],
    [tEnd, { look: [1.0, 3.4, -1.0], yaw: -6, pitch: 8, dist: 28, fov: 30, blur: 18, focus: [1.9, 0.1, 0.6], ease: MOVE.pull }],
  ]);
  const SM = { center: [2, 2, 0], half: 18 };

  function draw(t) {
    if (t < G) {
      ST.begin({ phone: true });
      ST.stand(M, 1.9, 0, 0.6, 0.05, 0.08);
      const n = t >= tJaga ? 3 : t >= tUap ? 2 : t >= tTahan ? 1 : 0;
      ST.screen(M, `three:${n}`, uiThree(n));
      const f = ST.fx(t, { steam: 0.5, spray: 1 });
      shot(t, ch.start - 0.3, G, () => draw3d(ST.root, camA(t), { ...f, sm: SM }));
    } else {
      ST.begin({ phone: true });
      ST.lie(M, 1.9, 0.6, 0.25);
      ST.screen(M, 'lock', uiLock);
      const f = ST.fx(t, { steam: 1, spray: 1 });
      shot(t, G, END, () => draw3d(ST.root, camB(t), { ...f, sm: SM }));
    }
  }

  function over(t) {
    if (t < G) {
      const out = span(t, ch.start, G);
      plate('INGAT 3 HAL INI', 320, 440, rise(t, tTiga) * out, { align: 'center', size: 46, fill: acc });
      const rows = [
        ['1', 'Tahan air ≠ tahan uap', 'IP67 bukan jaminan', tTahan],
        ['2', 'Uap masuk lewat celah', 'lalu mengembun di dalam', tUap],
        ['3', 'Jaga HP tetap kering', 'yang basah kering sendiri', tJaga],
      ];
      rows.forEach(([n, title, sub, t0], j) => {
        list([[n, title, sub]], 50, 530 + j * 172, prog(t, t0 - 0.15, t0 + 0.5) * out, { w: 540, rh: 158, size: 40, fill: C.panel, color: acc });
      });
    } else {
      const out = span(t, G, END);
      const k = rise(t, tBahaya) * out;
      card(120, 400, 840, 130, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ico('steam', 196, 465, 70, acc, 8);
        disp('BAHAYA YANG TIDAK TERLIHAT', 250, 482, 43, C.white, { weight: 800 });
        ctx.restore();
      }
      stamp('JAGA HP KAMU', W / 2, 650, 84, acc, rise(t, tEnd, 0.35) * out);
    }
  }
  return { draw, over };
}
