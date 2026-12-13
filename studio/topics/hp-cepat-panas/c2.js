// Chapter 2 — four heat sources inside the phone: chip, battery, screen, modem.
// One continuous take: the open phone, close-ups of each source, then the closed phone in the thermal view.
export function chapter2(K, ST) {
  const { ctx, G, ev, C, CH, wt, block, sans, pop, prog, E, clamp, lerp, rgba, P, tag, callout, card, meter, draw3d, cam, flow, waves, ico, badge, iconPill, fit, SANS, TAU, rr } = K;
  const acc = CH.c2.accent;
  const AT = ST.AT;
  const DIE = ST.DIE;
  const tAda = wt('c2s1', 'Ada');
  const tChip = wt('c2s2', 'chip.');
  const tCPU = wt('c2s2', 'CPU');
  const tGPU = wt('c2s2', 'GPU');
  const tKerja = wt('c2s2', 'bekerja');
  const tHampir = wt('c2s2', 'hampir');
  const tPanas1 = wt('c2s2', 'panas.');
  const tBat = wt('c2s3', 'baterai.');
  const tDicas = wt('c2s3', 'dicas,');
  const tSebagian = wt('c2s3', 'sebagian');
  const tJadi = wt('c2s3', 'menjadi');
  const tLayar = wt('c2s4', 'layar.');
  const tTerang = wt('c2s4', 'terang,');
  const tDaya = wt('c2s4', 'daya');
  const tModem = wt('c2s5', 'modem.');
  const tLemah = wt('c2s5', 'lemah,');
  const tNaik = wt('c2s5', 'menaikkan');
  const tJadi2 = wt('c2s6', 'Jadi');
  const tPenting = wt('c2s6', 'penting,');
  const tPergi = wt('c2s6', 'pergi.');

  ev('pop', tAda - 0.05);
  ev('pop', tAda + 0.08, { gain: 0.7 });
  ev('pop', tAda + 0.21, { gain: 0.7 });
  ev('pop', tAda + 0.34, { gain: 0.7 });
  ev('whoosh', tChip - 0.75);
  ev('ding', tChip + 0.1, { gain: 0.7 });
  ev('click', tCPU, { gain: 0.8 });
  ev('click', tGPU, { gain: 0.8 });
  ev('pop', tKerja - 0.1);
  ev('whoosh', tHampir - 0.05, { gain: 0.6 });
  ev('whoosh', tBat - 0.75);
  ev('ding', tBat + 0.1, { gain: 0.7 });
  ev('click', tDicas, { gain: 0.9 });
  ev('ding', tDicas + 0.2, { gain: 0.6 });
  ev('whoosh', tJadi - 0.1, { gain: 0.6 });
  ev('whoosh', tLayar - 0.8);
  ev('ding', tLayar + 0.1, { gain: 0.7 });
  ev('click', tTerang + 0.1, { gain: 0.8 });
  ev('pop', tDaya - 0.25);
  ev('whoosh', tModem - 0.8);
  ev('ding', tModem + 0.1, { gain: 0.7 });
  ev('error', tLemah, { gain: 0.6 });
  ev('whoosh', tNaik - 0.05, { gain: 0.6 });
  ev('whoosh', tJadi2 - 0.7);
  ev('pop', tJadi2 + 0.05);
  ev('pop', tJadi2 + 0.3, { gain: 0.7 });
  ev('pop', tJadi2 + 0.55, { gain: 0.7 });
  ev('pop', tJadi2 + 0.8, { gain: 0.7 });
  ev('thud', tPenting, { gain: 0.8 });
  ev('whoosh', tPergi - 0.1, { gain: 0.6 });

  const PI = Math.PI;
  const CAM = [
    [13.0, { c: [0, 1.42, 0], yaw: PI - 0.45, pitch: 0.1, dist: 9.6 }],
    [17.9, { c: [0, 1.42, 0], yaw: PI - 0.36, pitch: 0.1, dist: 9.2 }],
    [19.4, { c: [-0.2, 2.1, 0], yaw: PI - 0.3, pitch: 0.16, dist: 4.5 }],
    [25.2, { c: [-0.2, 2.1, 0], yaw: PI - 0.18, pitch: 0.16, dist: 4.1 }],
    [26.5, { c: [0, 0.95, 0], yaw: PI + 0.3, pitch: 0.1, dist: 7.4 }],
    [31.1, { c: [0, 0.95, 0], yaw: PI + 0.38, pitch: 0.1, dist: 7.1 }],
    [32.4, { c: [0, 1.42, 0], yaw: 0.34, pitch: 0.08, dist: 10.8 }],
    [36.2, { c: [0, 1.42, 0], yaw: 0.46, pitch: 0.08, dist: 10.4 }],
    [37.5, { c: [-0.3, 1.8, 0], yaw: PI + 0.3, pitch: 0.14, dist: 5.6 }],
    [41.6, { c: [-0.3, 1.8, 0], yaw: PI + 0.2, pitch: 0.14, dist: 5.3 }],
    [42.9, { c: [-0.62, 1.42, 0], yaw: PI - 0.62, pitch: 0.1, dist: 9.6 }],
    [48.0, { c: [-0.62, 1.42, 0], yaw: PI - 0.5, pitch: 0.1, dist: 9.3 }],
  ];
  // The four sources: badges in two columns beside the phone, each with a leader to its part.
  const SRC = [
    { ico: 'chip', label: 'CHIP', x: 936, y: 470, side: -1, p: () => ST.world('soc') },
    { ico: 'battery', label: 'BATERAI', x: 144, y: 1010, side: 1, p: () => ST.at(0.3, -0.34, -0.03) },
    { ico: 'screen', label: 'LAYAR', x: 144, y: 740, side: 1, p: () => ST.at(0.6, 0.42, 0) },
    { ico: 'antenna', label: 'MODEM', x: 936, y: 700, side: -1, p: () => ST.world('modem') },
  ];
  const draw = (t) => {
    ST.begin();
    const kF = prog(t, 42.0, 42.8);
    if (kF <= 0) ST.layers('mid', 'disp');
    if (t > tDicas - 0.7 && t < 31.6) {
      const plug = E.outCubic(prog(t, tDicas - 0.6, tDicas)) * (1 - E.inCubic(prog(t, 31.0, 31.5)));
      ST.show('cableB').position.set(0, 0.14 - (1 - plug) * 0.9, 0);
    }

    // ---- 2B: the chip
    const kB = prog(t, 18.9, 19.3) * (1 - prog(t, 25.2, 25.7));
    if (kB > 0) {
      ST.U.openLid(E.inOutCubic(prog(t, tChip - 0.15, tChip + 0.85)) * (1 - E.inOutCubic(prog(t, 25.0, 25.8))));
      const pulse = 0.72 + 0.12 * Math.sin(t * 9);
      ST.block('cpu', prog(t, tCPU, tCPU + 0.25) * (1 - prog(t, 25.2, 25.7)) * pulse);
      ST.block('gpu', prog(t, tGPU, tGPU + 0.25) * (1 - prog(t, 25.2, 25.7)) * pulse);
      ST.hot('soc', prog(t, tKerja, tPanas1) * kB, 0.36, 0.95);
    }
    // ---- 2C: the battery
    if (t > 25.9 && t < 31.7) ST.hot('battery', prog(t, tSebagian, tJadi + 0.5) * (1 - prog(t, 31.2, 31.6)), 0.8, 0.78);
    // ---- 2D: the screen
    const kBright = lerp(0.28, 1, E.inOutCubic(prog(t, tTerang - 0.15, tTerang + 0.9)));
    if (t > 31.6 && t < 37.2) {
      ST.screen((g, w, h) => ST.uiBright(g, w, h, kBright));
      ST.P.screen.material.glow = 0.5 + 0.8 * kBright;
    }
    // ---- 2E: the modem
    if (t > 36.9 && t < 42.3) ST.hot('modem', E.inOutCubic(prog(t, tNaik - 0.1, tNaik + 0.9)) * (1 - prog(t, 41.9, 42.3)), 0.24, 0.95);
    // ---- 2F: everything at once, seen through the thermal view
    if (kF > 0) {
      ST.layers('back', 'graph', 'vc', 'mid', 'disp');
      const z = (1 - E.outCubic(kF)) * -2.4;
      ST.U.L.back.position.z = z;
      ST.U.L.graph.position.z = z * 0.7;
      ST.U.L.vc.position.z = z * 0.4;
      K.r3d.thermal = prog(t, 42.3, 43.3);
      ST.source(-0.24, 0.74, 0, 0.42, 0.85);
      ST.source(0, -0.34, 0, 0.62, 0.5);
      ST.source(-0.3, 0.44, 0, 0.3, 0.45);
      ST.source(0, -0.2, 0, 1.3, 0.2);
    }

    const c = cam(t, CAM);
    draw3d(ST.root, c.pos, c.target, { fov: c.fov });

    // ---- 2A: four sources
    const kA = 1 - prog(t, 17.85, 18.2);
    if (t < 18.3)
      SRC.forEach((s, i) => {
        const t0 = tAda - 0.05 + i * 0.13;
        const k = pop(t, t0, 0.42) * kA;
        if (k <= 0) return;
        const x = s.x;
        const y = s.y;
        const q = P(...s.p());
        const kl = E.outCubic(prog(t, t0 + 0.12, t0 + 0.5)) * kA;
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2) * kA;
        ctx.strokeStyle = rgba(acc, 0.9);
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x + s.side * 60, y);
        ctx.lineTo(lerp(x + s.side * 60, q.x, kl), lerp(y, q.y, kl));
        ctx.stroke();
        ctx.fillStyle = acc;
        ctx.beginPath();
        ctx.arc(lerp(x + s.side * 60, q.x, kl), lerp(y, q.y, kl), 8, 0, TAU);
        ctx.fill();
        ctx.restore();
        badge(s.ico, x, y, 66, k, acc, { k: i === 1 ? 0.55 : 1 });
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2) * kA;
        ctx.fillStyle = '#0b0d14';
        ctx.strokeStyle = acc;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x - 48, y - 46, 24, 0, TAU);
        ctx.fill();
        ctx.stroke();
        sans(String(i + 1), x - 48, y - 44, 30, '#ffffff', { align: 'center', baseline: 'middle', font: `900 30px ${SANS}` });
        sans(s.label, x, y + 104, 27, '#ffffff', { align: 'center', baseline: 'middle', ls: 1.5 });
        ctx.restore();
      });

    // ---- 2B overlays
    if (kB > 0) {
      const h = P(...ST.world('soc'));
      callout('CHIP (SoC)', 70, 392, h.x - 70, h.y - 90, acc, prog(t, tChip, tChip + 0.35) * kB, { from: 'right', h: 62, fs: 30 });
      const d = 0.22;
      const pc = P(...ST.at(AT.soc[0] + (0.5 - (DIE.cpu.x + DIE.cpu.w / 2)) * d, AT.soc[1] + (0.5 - (DIE.cpu.y + DIE.cpu.h / 2)) * d, 0.006));
      const pg = P(...ST.at(AT.soc[0] + (0.5 - (DIE.gpu.x + DIE.gpu.w / 2)) * d, AT.soc[1] + (0.5 - (DIE.gpu.y + DIE.gpu.h / 2)) * d, 0.006));
      callout('CPU', 110, pc.y - 300, pc.x - 10, pc.y - 36, C.yellow, prog(t, tCPU, tCPU + 0.3) * kB, { from: 'bottom', h: 66, fs: 34 });
      callout('GPU', 770, pg.y - 300, pg.x + 10, pg.y - 36, C.red, prog(t, tGPU, tGPU + 0.3) * kB, { from: 'bottom', h: 66, fs: 34 });
      const kCard = pop(t, tKerja - 0.1, 0.42) * kB;
      if (kCard > 0) {
        const x = 110;
        const y = 1150;
        const w = 860;
        const hh = 232;
        ctx.save();
        ctx.translate(540, y + hh / 2);
        ctx.scale(kCard, kCard);
        ctx.translate(-540, -(y + hh / 2));
        ctx.globalAlpha *= clamp(kCard * 2);
        card(x, y, w, hh, { r: 34, glow: acc, glowA: 0.35 });
        sans('DAYA LISTRIK', x + 40, y + 46, 26, '#ffffff', { baseline: 'middle', alpha: 0.85, ls: 1.5 });
        sans('BEBAN TINGGI', x + w - 40, y + 46, 24, acc, { baseline: 'middle', align: 'right', alpha: prog(t, tKerja, tKerja + 0.3), ls: 1.5 });
        const load = 0.84 + 0.12 * Math.sin(t * 7) * Math.sin(t * 2.3);
        meter(x + 40, y + 74, w - 80, 30, load * prog(t, tKerja, tKerja + 0.5), acc, { grad: ['#ffd60a', '#ff5d3a'] });
        // where the power goes
        const ks = E.inOutCubic(prog(t, tHampir, tPanas1));
        const bx = x + 40;
        const bw = w - 80;
        const by = y + 138;
        const bh = 38;
        rr(ctx, bx, by, bw, bh, bh / 2);
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fill();
        ctx.save();
        rr(ctx, bx, by, bw, bh, bh / 2);
        ctx.clip();
        const kw = bw * 0.13;
        ctx.fillStyle = C.cyan;
        ctx.fillRect(bx, by, kw, bh);
        if (ks > 0) {
          const g = ctx.createLinearGradient(bx + kw, 0, bx + bw, 0);
          g.addColorStop(0, '#ffd60a');
          g.addColorStop(1, '#ff5d3a');
          ctx.fillStyle = g;
          ctx.fillRect(bx + kw, by, (bw - kw) * ks, bh);
        }
        ctx.restore();
        ctx.fillStyle = C.cyan;
        ctx.beginPath();
        ctx.arc(bx + 10, by + 68, 8, 0, TAU);
        ctx.fill();
        sans('KERJA', bx + 28, by + 69, 24, '#ffffff', { baseline: 'middle' });
        ctx.globalAlpha *= ks;
        ctx.fillStyle = '#ff9f0a';
        ctx.beginPath();
        ctx.arc(bx + bw - 118, by + 68, 8, 0, TAU);
        ctx.fill();
        sans('PANAS', bx + bw, by + 69, 26, '#ffb547', { baseline: 'middle', align: 'right', font: `900 26px ${SANS}` });
        ctx.restore();
      }
    }

    // ---- 2C overlays
    const kC = prog(t, 25.9, 26.3) * (1 - prog(t, 31.3, 31.7));
    if (kC > 0) {
      const h = P(...ST.at(0.44, -0.1, -0.03));
      callout('BATERAI', 56, 600, h.x, h.y, acc, prog(t, tBat, tBat + 0.35) * kC, { from: 'right', h: 62, fs: 30 });
      flow([ST.at(0, -1.2, -0.04), ST.at(0.5, -1.1, -0.04), ST.at(0.55, -0.8, -0.04), ST.at(0.55, 0.2, -0.04), ST.at(0.32, 0.36, -0.04), ST.at(0.22, 0.18, -0.04)], t, {
        k: prog(t, tDicas, tDicas + 0.7) * (1 - prog(t, 31.0, 31.4)),
        c0: 0.0,
        c1: 0.32,
        lw: 8,
        speed: 150,
      });
      iconPill('MENGISI DAYA', 790, 520, C.yellow, pop(t, tDicas, 0.42) * kC, { icon: 'bolt', fs: 34, h: 76 });
      const heat = prog(t, tSebagian, tJadi + 0.4) * kC;
      const top = P(...ST.at(0, 0.3, -0.03));
      waves(top.x, top.y - 4, t, { alpha: heat, n: 4, gap: 46, h: 100, lw: 7 });
      tag('SEBAGIAN ENERGI', 'BERUBAH JADI PANAS', 540, 1392, acc, pop(t, tJadi - 0.1, 0.42) * kC, { fs: 34, subFs: 26, maxW: 620 });
    }

    // ---- 2D overlays
    if (t > 31.6 && t < 37.2) {
      const kL = prog(t, tLayar, tLayar + 0.35) * (1 - prog(t, 36.3, 36.7));
      callout('LAYAR', 84, 420, 540 - 215, 720, acc, kL, { from: 'right', h: 62, fs: 30 });
      const heat = prog(t, tTerang + 0.3, tDaya + 0.6) * (1 - prog(t, 36.3, 36.7));
      const top = P(0, ST.baseY + ST.DIM.h / 2 + 0.05, 0);
      waves(top.x, top.y - 4, t, { alpha: heat, n: 5, gap: 48, h: 100, lw: 7 });
      const kM = pop(t, tDaya - 0.3, 0.42) * (1 - prog(t, 36.3, 36.7));
      if (kM > 0) {
        const x = 110;
        const y = 1180;
        const w = 860;
        const hh = 180;
        ctx.save();
        ctx.translate(540, y + hh / 2);
        ctx.scale(kM, kM);
        ctx.translate(-540, -(y + hh / 2));
        ctx.globalAlpha *= clamp(kM * 2);
        card(x, y, w, hh, { r: 34, glow: acc, glowA: 0.35 });
        ico('screen', x + 66, y + 58, 46, C.yellow, 5);
        sans('DAYA LAYAR', x + 110, y + 58, 30, '#ffffff', { baseline: 'middle', ls: 1.5 });
        meter(x + 40, y + 104, w - 80, 34, 0.18 + 0.82 * kBright * prog(t, tDaya - 0.3, tDaya + 0.3), acc, { grad: ['#ffd60a', '#ff5d3a'] });
        ctx.restore();
      }
    }

    // ---- 2E overlays
    if (t > 36.9 && t < 42.3) {
      const kE = 1 - prog(t, 41.8, 42.2);
      const weak = E.inOutCubic(prog(t, tLemah - 0.1, tLemah + 0.7));
      const up = E.inOutCubic(prog(t, tNaik - 0.1, tNaik + 0.9));
      const m = P(...ST.world('modem'));
      callout('MODEM', 84, 430, m.x - 30, m.y - 30, acc, prog(t, tModem, tModem + 0.35) * kE, { from: 'right', h: 62, fs: 30 });
      // radio waves leaving the antenna side
      if (up > 0) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.shadowColor = rgba(acc, 0.9);
        ctx.shadowBlur = 18;
        for (let i = 0; i < 4; i++) {
          const u = (t * 0.9 + i / 4) % 1;
          ctx.strokeStyle = rgba(acc, (1 - u) * up * kE);
          ctx.lineWidth = 9 * (1 - u * 0.5);
          ctx.beginPath();
          ctx.arc(m.x + 150, m.y, 60 + u * 330, -0.62, 0.62);
          ctx.stroke();
        }
        ctx.restore();
      }
      // signal card
      const kS = pop(t, tModem + 0.3, 0.42) * kE;
      if (kS > 0) {
        const x = 690;
        const y = 384;
        const w = 310;
        const hh = 232;
        ctx.save();
        ctx.translate(x + w / 2, y + hh / 2);
        ctx.scale(kS, kS);
        ctx.translate(-(x + w / 2), -(y + hh / 2));
        ctx.globalAlpha *= clamp(kS * 2);
        card(x, y, w, hh, { r: 30, glow: weak > 0.5 ? C.red : acc, glowA: 0.4 });
        sans('SINYAL', x + 30, y + 44, 26, '#ffffff', { baseline: 'middle', alpha: 0.85, ls: 1.5 });
        ico('signal', x + 110, y + 128, 130, weak > 0.5 ? C.red : C.green, 4, Math.round(4 - 3 * weak));
        sans(weak > 0.5 ? 'LEMAH' : 'KUAT', x + w - 30, y + hh - 40, 32, weak > 0.5 ? C.red : C.green, { baseline: 'middle', align: 'right', font: `900 32px ${SANS}` });
        ctx.restore();
      }
      // transmit power
      const kP = pop(t, tNaik - 0.25, 0.42) * kE;
      if (kP > 0) {
        const x = 110;
        const y = 1180;
        const w = 860;
        const hh = 180;
        ctx.save();
        ctx.translate(540, y + hh / 2);
        ctx.scale(kP, kP);
        ctx.translate(-540, -(y + hh / 2));
        ctx.globalAlpha *= clamp(kP * 2);
        card(x, y, w, hh, { r: 34, glow: acc, glowA: 0.35 });
        ico('antenna', x + 62, y + 58, 48, acc, 5);
        sans('DAYA PANCAR', x + 104, y + 58, 30, '#ffffff', { baseline: 'middle', ls: 1.5 });
        sans('NAIK', x + w - 40, y + 58, 30, acc, { baseline: 'middle', align: 'right', font: `900 30px ${SANS}`, alpha: up });
        meter(x + 40, y + 104, w - 80, 34, 0.22 + 0.7 * up, acc, { grad: ['#ffd60a', '#ff5d3a'] });
        ctx.restore();
      }
    }

    // ---- 2F overlays
    if (kF > 0) {
      const kSpots = 1 - prog(t, tPenting - 0.35, tPenting - 0.05);
      const spots = [
        ['1 CHIP', ST.world('soc'), tJadi2 + 0.05, 560],
        ['2 BATERAI', ST.at(0.3, -0.34, -0.065), tJadi2 + 0.3, 900],
        ['4 MODEM', ST.world('modem'), tJadi2 + 0.55, 700],
        ['3 LAYAR', ST.at(0.6, -0.5, 0), tJadi2 + 0.8, 1040],
      ];
      for (const [label, p, t0, y] of spots) {
        const q = P(...p);
        callout(label, 1024 - K.pillW(label, 28), y, q.x, q.y, acc, prog(t, t0, t0 + 0.35) * kSpots, { from: 'left', h: 58, fs: 28 });
      }
      const kQ = pop(t, tPenting, 0.45);
      if (kQ > 0) {
        [-0.34, 0.3, -0.34, -0.98].forEach((y, i) => {
          const x = i % 2 ? 0.3 : -0.34;
          flow([ST.at(x, y, -0.07), ST.at(x, y, -0.5), ST.at(x - 0.12, y, -0.95)], t, { k: prog(t, tPenting + 0.1 + i * 0.09, tPenting + 0.7 + i * 0.09), lw: 10, speed: 120 });
        });
        ctx.save();
        ctx.translate(820, 760);
        ctx.scale(kQ, kQ);
        ctx.globalAlpha *= clamp(kQ * 2);
        card(-190, -150, 380, 300, { r: 36, glow: acc, glowA: 0.55 });
        sans('KE MANA', 0, -84, 46, '#ffffff', { align: 'center', baseline: 'middle', font: `900 46px ${SANS}` });
        sans('PANASNYA', 0, -24, 46, acc, { align: 'center', baseline: 'middle', font: `900 46px ${SANS}` });
        sans('PERGI?', 0, 36, 46, '#ffffff', { align: 'center', baseline: 'middle', font: `900 46px ${SANS}` });
        K.qBadge(0, 104, 30, pop(t, tPergi, 0.4), acc, '?');
        ctx.restore();
      }
    }
  };

  return [block('c2s1', 'c2s6', [CH.c2.start + 0.25, CH.c2.end - 0.3], { plain: true }, draw)];
}
