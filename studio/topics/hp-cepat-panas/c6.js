// Chapter 6 — small habits that help: take the case off, don't bury the phone, lower the load,
// use airplane mode where there is no signal; then the takeaway and the call to comment.
export function chapter6(K, ST) {
  const { ctx, G, ev, C, CH, wt, block, sans, pop, prog, E, clamp, lerp, rgba, P, tag, callout, card, meter, draw3d, cam, flow, waves, ico, badge, iconPill, bigPill, arrow, fit, pillW, heatCss, SANS, TAU, rr } = K;
  const acc = CH.c6.accent;
  const tKebiasaan = wt('c6s1', 'kebiasaan');
  const tMembantu = wt('c6s1', 'membantu.');
  const tCasing = wt('c6s2', 'casing');
  const tMengisi = wt('c6s2', 'mengisi');
  const tJangan = wt('c6s3', 'Jangan');
  const tBantal = wt('c6s3', 'bantal');
  const tTertutup = wt('c6s3', 'tertutup.');
  const tTurunkan = wt('c6s4', 'Turunkan');
  const tMatikan = wt('c6s4', 'matikan');
  const tSinyal = wt('c6s5', 'sinyal,');
  const tAktifkan = wt('c6s5', 'aktifkan');
  const tNormal = wt('c6s6', 'normal,');
  const tSelama = wt('c6s6', 'selama');
  const tSering = wt('c6s7', 'sering');
  const tTulis = wt('c6s7', 'Tulis');
  const tKomentar = wt('c6s7', 'komentar!');

  ev('pop', tKebiasaan);
  ev('chime', tMembantu, { gain: 0.6 });
  ev('whoosh', 144.6);
  ev('pop', tCasing - 0.2);
  ev('whoosh', tCasing + 0.1, { gain: 0.6 });
  ev('ding', tMengisi, { gain: 0.6 });
  ev('whoosh', 147.4);
  ev('pop', tJangan + 0.1);
  ev('thud', tBantal + 0.5, { gain: 0.6 });
  ev('whoosh', tTertutup - 0.3, { gain: 0.6 });
  ev('whoosh', 150.0);
  ev('pop', tTurunkan);
  ev('click', tMatikan, { gain: 0.9 });
  ev('click', tMatikan + 0.4, { gain: 0.9 });
  ev('click', tMatikan + 0.8, { gain: 0.9 });
  ev('pop', tSinyal - 0.4);
  ev('click', tAktifkan + 0.1, { gain: 0.9 });
  ev('whoosh', 157.3);
  ev('chime', tNormal, { gain: 0.7 });
  ev('pop', tSelama);
  ev('whoosh', 161.5);
  ev('pop', tSering - 0.3);
  ev('thud', tTulis, { gain: 0.8 });
  ev('chime', tKomentar, { gain: 0.7 });

  const PI = Math.PI;
  const CAM = [
    [141.0, { c: [0, 1.42, 0], yaw: PI - 0.42, pitch: 0.08, dist: 11.4 }],
    [144.5, { c: [0, 1.42, 0], yaw: PI - 0.32, pitch: 0.08, dist: 11.1 }],
    [145.4, { c: [-0.42, 1.42, 0], yaw: PI - 0.5, pitch: 0.08, dist: 10.2 }],
    [147.2, { c: [-0.42, 1.42, 0], yaw: PI - 0.42, pitch: 0.08, dist: 10.0 }],
    [148.4, { c: [-0.42, 1.75, 0], yaw: PI - 0.36, pitch: 0.22, dist: 11.2 }],
    [150.0, { c: [-0.42, 1.75, 0], yaw: PI - 0.28, pitch: 0.22, dist: 11.0 }],
    [151.2, { c: [0.42, 1.42, 0], yaw: 0.3, pitch: 0.06, dist: 10.4 }],
    [156.8, { c: [0.42, 1.42, 0], yaw: 0.2, pitch: 0.06, dist: 10.2 }],
    [158.0, { c: [0, 1.42, 0], yaw: 0.26, pitch: 0.06, dist: 11.2 }],
    [161.2, { c: [0, 1.42, 0], yaw: 0.16, pitch: 0.06, dist: 10.9 }],
    [162.4, { c: [0.42, 1.42, 0], yaw: 0.22, pitch: 0.06, dist: 11.9 }],
    [168.8, { c: [0.42, 1.42, 0], yaw: 0.1, pitch: 0.06, dist: 11.5 }],
  ];
  /** Numbered tip card with a progress row. */
  const tip = (n, title, l1, l2, icon, color, k) => {
    if (k <= 0.001) return;
    const x = 664;
    const w = 376;
    const y = 500;
    const h = 340;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(k, k);
    ctx.translate(-(x + w / 2), -(y + h / 2));
    ctx.globalAlpha *= clamp(k * 2);
    card(x, y, w, h, { r: 40, glow: color, glowA: 0.5 });
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + 72, y + 78, 42, 0, TAU);
    ctx.fill();
    sans(String(n), x + 72, y + 81, 54, '#0b0d14', { align: 'center', baseline: 'middle', font: `900 54px ${SANS}` });
    ico(icon, x + w - 78, y + 78, 66, color, 6);
    const f1 = fit(title, w - 64, 38, 900);
    sans(title, x + 32, y + 176, f1, '#ffffff', { baseline: 'middle', font: `900 ${f1}px ${SANS}`, ls: 1 });
    const f2 = fit(l1, w - 64, 27, 700);
    sans(l1, x + 32, y + 230, f2, '#ffffff', { baseline: 'middle', alpha: 0.85 });
    if (l2) {
      const f3 = fit(l2, w - 64, 27, 700);
      sans(l2, x + 32, y + 270, f3, '#ffffff', { baseline: 'middle', alpha: 0.85 });
    }
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < n ? color : 'rgba(255,255,255,0.2)';
      ctx.beginPath();
      ctx.arc(x + w / 2 + (i - 1.5) * 32, y + h - 30, 7, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  };

  const draw = (t) => {
    ST.begin();
    // ---- thermal view while we look at the back of the phone
    const th = prog(t, 141.0, 141.6) * (1 - prog(t, 150.0, 150.5));
    if (th > 0) {
      K.r3d.thermal = th;
      const kCase = 1 - prog(t, tCasing + 0.1, tCasing + 0.9);
      const kPil = prog(t, tBantal - 0.2, tBantal + 0.4) * (1 - prog(t, tTertutup - 0.5, tTertutup + 0.1));
      ST.source(-0.24, 0.74, 0, 1.2, lerp(0.3, 0.62, Math.max(kCase, kPil)));
      ST.source(0, -0.2, 0, 1.0, lerp(0.12, 0.3, Math.max(kCase, kPil)));
    }
    // ---- 6B: the case goes on, then comes off
    if (t > 144.6 && t < tCasing + 1.0) {
      const on = E.outCubic(prog(t, 144.6, 145.05));
      const off = E.inCubic(prog(t, tCasing + 0.15, tCasing + 0.95));
      const kase = ST.show('kase');
      kase.position.set(0, ST.baseY + (1 - on) * 2.4 + off * 3.0, 0);
    }
    // ---- 6C: charging on a pillow, then left in the open
    const kPil = E.outCubic(prog(t, tJangan - 0.1, tJangan + 0.6)) * (1 - E.inOutCubic(prog(t, tTertutup - 0.55, tTertutup + 0.1)));
    if (t > tJangan - 0.1 && t < tTertutup + 0.15) {
      ST.phone.position.y = ST.baseY + 0.36 * kPil;
      const pil = ST.show('pillow');
      pil.position.set(lerp(-2.8, 0, kPil), 0.34, 0);
      pil.rotation.set(-PI / 2, 0, 0);
    }
    if (t > tJangan - 0.3 && t < 150.4) {
      const plug = E.outCubic(prog(t, tJangan - 0.25, tJangan + 0.25)) * (1 - E.inCubic(prog(t, 150.0, 150.35)));
      ST.show('cableB').position.set(0, ST.phone.position.y - ST.DIM.h / 2 - (1 - plug) * 0.9, 0);
    }
    // ---- screens
    if (t >= 150.4 && t < 152.1) {
      const k = lerp(1, 0.3, E.inOutCubic(prog(t, tTurunkan - 0.05, tTurunkan + 0.7)));
      ST.screen((g, w, h) => ST.uiBright(g, w, h, k));
    }
    if (t >= 152.1 && t < 157.4) {
      const off = (d) => prog(t, tMatikan + d, tMatikan + d + 0.2) < 0.5;
      ST.screen((g, w, h) =>
        ST.uiToggles(g, w, h, {
          bright: 0.3,
          wifi: off(0.1),
          bt: off(0.5),
          gps: off(0.9),
          plane: prog(t, tAktifkan + 0.1, tAktifkan + 0.3) >= 0.5,
          signal: t < tSinyal - 0.2 ? 2 : 0,
        }),
      );
    }
    if (t >= 157.4) ST.screen((g, w, h) => ST.uiTemp(g, w, h, { temp: lerp(37.6, 36.2, prog(t, 157.4, 161.0)), t }));

    const c = cam(t, CAM);
    draw3d(ST.root, c.pos, c.target, { fov: c.fov });

    const top = P(0, ST.phone.position.y + ST.DIM.h / 2 + 0.05, 0);

    // ---- 6A
    if (t < 144.8) {
      const kA = 1 - prog(t, 144.4, 144.75);
      waves(top.x, top.y - 4, t, { alpha: 0.75 * kA, n: 4, gap: 52, h: 90, lw: 7 });
      iconPill('KEBIASAAN SEDERHANA', 540, 344, acc, pop(t, tKebiasaan - 0.05, 0.42) * kA, { icon: 'check', fs: 32, h: 76 });
      const kB = pop(t, tMembantu - 0.05, 0.42) * kA;
      if (kB > 0) {
        ctx.save();
        ctx.translate(540, 1384);
        ctx.scale(kB, kB);
        G.badge(ctx, 0, -44, 'BISA MEMBANTU', C.green, { align: 'center', fs: 40, h: 88, icon: 'check' });
        ctx.restore();
      }
    }

    // ---- 6B / 6C
    if (t > 144.6 && t < 150.5) {
      const k1 = pop(t, tCasing - 0.2, 0.45) * (1 - prog(t, tJangan - 0.35, tJangan - 0.05));
      tip(1, 'LEPAS CASING', 'saat main game berat', 'atau mengisi daya', 'case', acc, k1);
      const k2 = pop(t, tJangan + 0.1, 0.45) * (1 - prog(t, 150.1, 150.4));
      tip(2, 'JANGAN TERTUTUP', 'jangan mengisi daya', 'di bawah bantal', 'pillow', acc, k2);
      const open = prog(t, tTertutup - 0.1, tTertutup + 0.4);
      waves(top.x, top.y - 4, t, { alpha: open * (1 - prog(t, 150.1, 150.4)), n: 4, gap: 52, h: 90, lw: 7 });
    }

    // ---- 6D / 6E
    if (t > 150.4 && t < 157.5) {
      const k3 = pop(t, tTurunkan, 0.45) * (1 - prog(t, tSinyal - 0.6, tSinyal - 0.3));
      tip(3, 'KURANGI BEBAN', 'turunkan kecerahan,', 'matikan fitur yang tak dipakai', 'sun', acc, k3);
      const k4 = pop(t, tSinyal - 0.3, 0.45) * (1 - prog(t, 157.1, 157.4));
      tip(4, 'MODE PESAWAT', 'di tempat tanpa sinyal', '', 'plane', acc, k4);
    }

    // ---- 6F: normal, as long as the heat can get out
    if (t > 157.5 && t < 161.6) {
      const kF = 1 - prog(t, 161.2, 161.55);
      waves(top.x, top.y - 4, t, { alpha: prog(t, 158.2, 158.8) * kF, n: 4, gap: 52, h: 90, lw: 7 });
      const kN = pop(t, tNormal - 0.05, 0.42) * kF;
      if (kN > 0) {
        ctx.save();
        ctx.translate(540, 344);
        ctx.scale(kN, kN);
        G.badge(ctx, 0, -44, 'NORMAL', C.green, { align: 'center', fs: 46, h: 92, icon: 'check' });
        ctx.restore();
      }
      tag('SELAMA PANASNYA', 'MASIH BISA KELUAR', 540, 1384, acc, pop(t, tSelama - 0.05, 0.42) * kF, { fs: 35, subFs: 33, maxW: 560 });
    }

    // ---- 6G: call to comment
    if (t > 161.6) {
      const kQ = pop(t, tSering - 0.3, 0.45);
      if (kQ > 0) {
        ctx.save();
        ctx.translate(540, 356);
        ctx.scale(kQ, kQ);
        ctx.globalAlpha *= clamp(kQ * 2);
        sans('HP KAMU SERING', 0, -34, 44, '#ffffff', { align: 'center', baseline: 'middle', font: `900 44px ${SANS}`, ls: 1 });
        sans('PANAS?', 0, 30, 62, acc, { align: 'center', baseline: 'middle', font: `900 62px ${SANS}`, shadow: rgba(acc, 0.9), blur: 30 });
        ctx.restore();
      }
      const kC = pop(t, tTulis - 0.05, 0.45);
      if (kC > 0) {
        const x = 650;
        const w = 390;
        const y = 600;
        const h = 330;
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.scale(kC, kC);
        ctx.translate(-(x + w / 2), -(y + h / 2));
        ctx.globalAlpha *= clamp(kC * 2);
        // speech bubble
        ctx.shadowColor = rgba(acc, 0.55);
        ctx.shadowBlur = 36;
        rr(ctx, x, y, w, h - 40, 44);
        ctx.fillStyle = 'rgba(16,20,44,0.96)';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(x + 60, y + h - 42);
        ctx.lineTo(x + 40, y + h);
        ctx.lineTo(x + 120, y + h - 42);
        ctx.closePath();
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = rgba(acc, 0.9);
        rr(ctx, x, y, w, h - 40, 44);
        ctx.stroke();
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.arc(x + 78, y + 84, 46, 0, TAU);
        ctx.fill();
        G.icon(ctx, 'comment', x + 78, y + 84, 56, '#0b0d14', 6);
        for (let i = 0; i < 3; i++) {
          const u = 0.5 + 0.5 * Math.sin(t * 5 - i * 0.9);
          ctx.fillStyle = rgba('#ffffff', 0.35 + 0.65 * u);
          ctx.beginPath();
          ctx.arc(x + w - 120 + i * 34, y + 84 - u * 10, 10, 0, TAU);
          ctx.fill();
        }
        sans('TULIS DI', x + w / 2, y + 166, 34, '#ffffff', { align: 'center', baseline: 'middle', ls: 2 });
        sans('KOMENTAR', x + w / 2, y + 218, 50, acc, { align: 'center', baseline: 'middle', font: `900 50px ${SANS}`, ls: 1 });
        ctx.restore();
      }
    }
  };

  return [block('c6s1', 'c6s7', [CH.c6.start + 0.25, CH.c6.end + 2], { plain: true, until: CH.c6.end + 2 }, draw)];
}
