// Chapter 1 — the habit. A phone plays a video on the vanity next to a running shower; steam drifts
// over it. The damage comes from vapour, not from a drop into water, and the chapter says what the
// video will explain.
export function c1(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, draw3d, disp, sans, mono, tag, plate, card, badge, ok, ban, stamp, leader, ico, sprite, MOVE, TAU } = K;
  const { M } = ST;
  const ch = CH.c1;
  const acc = ch.accent;
  const B = s0('c1s2') - 0.4;
  const D = s0('c1s4') - 0.4;
  const E5 = s0('c1s5') - 0.3;
  const END = ch.end + 0.5;
  const tNonton = wt('c1s1', 'menonton');
  const tMedsos = wt('c1s1', 'media');
  const tRusak = wt('c1s2', 'rusak');
  const tUap = wt('c1s2', 'uap');
  const tTahan = wt('c1s3', 'tahan');
  const tAman = wt('c1s3', 'aman');
  const tMusuh = wt('c1s4', 'musuh');
  const tKenapa = wt('c1s5', 'kenapa');
  const tCara = wt('c1s5', 'cara');

  K.ev('pop', tNonton, { gain: 0.45 });
  K.ev('pop', tMedsos, { gain: 0.45 });
  K.ev('whoosh', B, { gain: 0.6 });
  K.ev('tick', tRusak, { gain: 0.5 });
  K.ev('pop', tUap, { gain: 0.6 });
  K.ev('pop', tTahan, { gain: 0.5 });
  K.ev('tick', tAman, { gain: 0.5 });
  K.ev('whoosh', D, { gain: 0.6 });
  K.ev('thud', tMusuh + 0.12, { gain: 0.7 });
  K.ev('whoosh', E5, { gain: 0.5 });
  K.ev('pop', tKenapa, { gain: 0.5 });
  K.ev('pop', tCara, { gain: 0.5 });

  // ---------------------------------------------------------------- phone screen: a video keeps playing
  const uiVid = (t) => (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#17343c');
    bg.addColorStop(1, '#091418');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d4850';
    g.beginPath();
    g.roundRect(18, 96, w - 36, 250, 18);
    g.fill();
    // a looping clip: soft shapes that slide across the frame
    g.save();
    g.beginPath();
    g.roundRect(18, 96, w - 36, 250, 18);
    g.clip();
    for (let i = 0; i < 4; i++) {
      const x = ((t * 34 + i * 120) % (w + 120)) - 60;
      g.fillStyle = i % 2 ? 'rgba(53,208,255,0.34)' : 'rgba(255,122,69,0.4)';
      g.beginPath();
      g.arc(x, 250 + Math.sin(t * 1.3 + i * 2) * 50, 46 + i * 9, 0, TAU);
      g.fill();
    }
    g.restore();
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath();
    g.moveTo(w / 2 - 22, 196);
    g.lineTo(w / 2 + 30, 222);
    g.lineTo(w / 2 - 22, 248);
    g.closePath();
    g.fill();
    const k = (t * 0.09) % 1;
    g.fillStyle = 'rgba(255,255,255,0.2)';
    g.beginPath();
    g.roundRect(26, 372, w - 52, 8, 4);
    g.fill();
    g.fillStyle = acc;
    g.beginPath();
    g.roundRect(26, 372, (w - 52) * k, 8, 4);
    g.fill();
    g.beginPath();
    g.arc(26 + (w - 52) * k, 376, 9, 0, TAU);
    g.fill();
    for (let i = 0; i < 3; i++) {
      const y = 420 + i * 104;
      g.fillStyle = ['#35d0ff', '#ffd166', '#06d6a0'][i];
      g.beginPath();
      g.arc(52, y + 34, 26, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.82)';
      g.fillRect(96, y + 12, 190 - i * 30, 14);
      g.fillStyle = 'rgba(255,255,255,0.4)';
      g.fillRect(96, y + 42, 220 - i * 44, 10);
    }
  };

  // ---------------------------------------------------------------- cameras
  const F = [1.9, 0.1, 0.6];
  const camA = rig(
    [
      [0, { look: [0.4, 3.6, -1.2], yaw: -15, pitch: 7, dist: 31, fov: 30, blur: 18, focus: F }],
      [B, { look: [0.9, 3.3, -1.0], yaw: -8, pitch: 8, dist: 27, fov: 30, blur: 18, focus: F }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [1.9, 1.2, 0.2], yaw: -20, pitch: 15, dist: 13, fov: 30, blur: 60, focus: F }],
      [D, { look: [1.9, 1.1, 0.2], yaw: -6, pitch: 13, dist: 11, fov: 30, blur: 70, focus: F }],
    ],
    { flow: true },
  );
  const camC = rig([
    [D, { look: [1.9, 0.0, 0.5], yaw: 16, pitch: 22, dist: 8.2, fov: 30, blur: 110, focus: F }],
    [E5, { look: [1.9, 0.1, 0.4], yaw: 8, pitch: 20, dist: 9, fov: 30, blur: 100, focus: F, ease: MOVE.drift }],
    [END, { look: [1.0, 3.4, -1.0], yaw: -8, pitch: 8, dist: 27, fov: 30, blur: 18, focus: F, ease: MOVE.pull }],
  ]);

  const SM = { center: [2, 2, 0], half: 18 };
  /** Steam that drifts from the shower side over the phone. */
  const drift = (t, a) => {
    const out = [];
    for (let i = 0; i < 10; i++) {
      const f = (t * 0.055 + i * 0.37) % 1;
      out.push(sprite([4.8 - f * 5.6, 0.8 + (i % 3) * 0.75 + Math.sin(t * 0.5 + i) * 0.25, 0.1 + (i % 4) * 0.55], 0.85 + (i % 3) * 0.4, [0.8, 0.88, 0.9], a * Math.sin(Math.PI * f), false));
    }
    return out;
  };

  function draw(t) {
    ST.begin({ phone: true });
    ST.lie(M, 1.9, 0.6, 0.25);
    ST.screen(M, `vid:${Math.floor(t * 8)}`, uiVid(t));
    const f = ST.fx(t, { steam: t < B ? 0.75 : 1, spray: 1, extra: drift(t, t < B ? 0.04 : 0.1) });
    shot(t, -1, B, () => draw3d(ST.root, camA(t), { ...f, sm: SM }));
    shot(t, B, D, () => draw3d(ST.root, camB(t), { ...f, sm: SM }));
    shot(t, D, END, () => draw3d(ST.root, camC(t), { ...f, sm: SM }));
  }

  function over(t) {
    if (t < B) {
      const p = P(1.9, 0.15, 0.6);
      leader('NONTON VIDEO', p.x, p.y - 6, 300, 1040, acc, rise(t, tNonton) * span(t, tNonton, B), { sub: 'SAMBIL MANDI' });
      leader('MEDIA SOSIAL', p.x, p.y - 6, 800, 1120, C.blue, rise(t, tMedsos) * span(t, tMedsos, B), { sub: 'JUGA DI KAMAR MANDI' });
    } else if (t < D) {
      const out = span(t, B, D);
      const a = span(t, B + 0.1, s0('c1s3') - 0.2);
      plate('RUSAK TANPA JATUH KE AIR', W / 2, 452, rise(t, tRusak) * a, { align: 'center', size: 42 });
      plate('CUKUP KARENA UAP', W / 2, 548, rise(t, tUap) * a, { align: 'center', size: 46, fill: acc });
      const b = out * (1 - prog(t, D - 0.3, D));
      const k = rise(t, tTahan) * b;
      card(150, 420, 780, 170, k, { fill: C.panel });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        badge('shield', 250, 505, 58, rise(t, tTahan) * b, acc);
        disp('TAHAN AIR', 340, 530, 78, C.white, { weight: 800 });
        ok(820, 505, 46, rise(t, tAman) * b);
        ctx.restore();
      }
    } else {
      const a = span(t, D + 0.1, E5 + 0.5);
      stamp('UAP = MUSUH', W / 2, 500, 86, C.red, rise(t, tMusuh, 0.35) * a);
      const k1 = rise(t, tKenapa) * span(t, tKenapa, END);
      const k2 = rise(t, tCara) * span(t, tCara, END);
      card(190, 430, 700, 120, k1, { fill: C.panel });
      card(190, 590, 700, 120, k2, { fill: C.panel });
      if (k1 > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k1 * 2.4);
        ico('steam', 262, 490, 62, C.violet, 7);
        disp('KENAPA UAP BISA MASUK', 318, 508, 46, C.white, { weight: 800 });
        ctx.restore();
      }
      if (k2 > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k2 * 2.4);
        ok(262, 650, 32, k2);
        disp('CARA MENJAGA HP', 318, 668, 46, C.white, { weight: 800 });
        ctx.restore();
      }
    }
  }
  return { draw, over };
}
