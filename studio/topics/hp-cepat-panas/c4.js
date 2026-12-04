// Chapter 4 — no fan: heat spreads by conduction, the vapor chamber carries it, convection takes it
// into the air, and a thick case or a pillow holds it back.
export function chapter4(K, ST) {
  const { ctx, G, ev, C, CH, wt, block, sans, pop, prog, E, clamp, lerp, rgba, P, tag, callout, card, meter, draw3d, cam, flow, waves, ico, badge, iconPill, bigPill, arrow, fit, pillW, heatCss, SANS, TAU, rr, THREE } = K;
  const acc = CH.c4.accent;
  const cut = ST.objs.cut;
  const plateA = ST.objs.plateA;
  const plateB = ST.objs.plateB;
  const tKipas = wt('c4s1', 'kipas.');
  const tPanas = wt('c4s1', 'Panas');
  const tSeluruh = wt('c4s1', 'seluruh');
  const tKeluar = wt('c4s1', 'keluar');
  const tKonduksi = wt('c4s2', 'konduksi:');
  const tChip = wt('c4s2', 'chip,');
  const tPelat = wt('c4s2', 'pelat');
  const tPermukaan = wt('c4s2', 'permukaan.');
  const tVapor = wt('c4s3', 'vapor');
  const tTembaga = wt('c4s3', 'tembaga');
  const tCairan = wt('c4s3', 'cairan.');
  const tMenguap = wt('c4s4', 'menguap,');
  const tMenyebar = wt('c4s4', 'menyebar');
  const tMengembun = wt('c4s4', 'mengembun');
  const tDingin = wt('c4s4', 'dingin.');
  const tTitik = wt('c4s5', 'titik');
  const tTersebar = wt('c4s5', 'tersebar');
  const tCepat = wt('c4s5', 'cepat');
  const tBiasa = wt('c4s5', 'biasa.');
  const tPindah = wt('c4s6', 'pindah');
  const tKonveksi = wt('c4s6', 'konveksi.');
  const tCasing = wt('c4s7', 'casing');
  const tBantal = wt('c4s7', 'bantal');
  const tMenahan = wt('c4s7', 'menahan');

  ev('pop', tKipas - 0.1);
  ev('error', tKipas + 0.05, { gain: 0.6 });
  ev('whoosh', tPanas - 0.1, { gain: 0.6 });
  ev('ding', tSeluruh, { gain: 0.7 });
  ev('pop', tKeluar);
  ev('whoosh', 75.6);
  ev('pop', tKonduksi);
  ev('click', tChip, { gain: 0.9 });
  ev('click', tPelat, { gain: 0.9 });
  ev('click', tPermukaan, { gain: 0.9 });
  ev('whoosh', tVapor - 0.25, { gain: 0.7 });
  ev('pop', tVapor);
  ev('click', tTembaga, { gain: 0.9 });
  ev('ding', tCairan, { gain: 0.7 });
  ev('pop', tMenguap);
  ev('whoosh', tMenyebar - 0.1, { gain: 0.6 });
  ev('pop', tMengembun);
  ev('ding', tDingin, { gain: 0.6 });
  ev('whoosh', 92.5);
  ev('pop', tTitik);
  ev('ding', tTersebar, { gain: 0.7 });
  ev('chime', tCepat, { gain: 0.6 });
  ev('click', tBiasa, { gain: 0.8 });
  ev('whoosh', 97.4);
  ev('pop', tPindah);
  ev('thud', tKonveksi, { gain: 0.8 });
  ev('whoosh', tCasing - 0.25, { gain: 0.6 });
  ev('thud', tCasing + 0.45, { gain: 0.7 });
  ev('whoosh', tBantal - 0.1, { gain: 0.6 });
  ev('error', tMenahan, { gain: 0.7 });

  const PI = Math.PI;
  const CAM = [
    [69.9, { c: [0, 1.42, 0], yaw: PI - 0.42, pitch: 0.08, dist: 9.6 }],
    [75.3, { c: [0, 1.42, 0], yaw: PI - 0.3, pitch: 0.08, dist: 9.3 }],
    [76.5, { c: [0, 1.46, 0], yaw: PI - 0.12, pitch: 0.03, dist: 10.8 }],
    [86.6, { c: [0, 1.46, 0], yaw: PI - 0.04, pitch: 0.03, dist: 10.4 }],
    [92.2, { c: [0, 1.46, 0], yaw: PI + 0.04, pitch: 0.03, dist: 10.2 }],
    [93.3, { c: [0, 0.82, 0], yaw: PI, pitch: 0.08, dist: 9.6 }],
    [97.2, { c: [0, 0.82, 0], yaw: PI + 0.05, pitch: 0.08, dist: 9.4 }],
    [98.1, { c: [0, 1.42, 0], yaw: PI - 0.42, pitch: 0.08, dist: 9.6 }],
    [103.0, { c: [0, 1.42, 0], yaw: PI - 0.3, pitch: 0.08, dist: 9.3 }],
    [104.3, { c: [0, 1.85, 0], yaw: PI - 0.36, pitch: 0.22, dist: 11.2 }],
    [107.0, { c: [0, 1.85, 0], yaw: PI - 0.28, pitch: 0.22, dist: 10.9 }],
  ];
  // ---- the cut-away heat spreader: its front face is a 1000 x 264 canvas
  const FW = 1000;
  const FH = 264;
  cut.rotation.y = PI;
  cut.position.set(0, 1.46, 0);
  cut.userData.paint((g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#e09a5c');
    gr.addColorStop(1, '#b3642e');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(70,30,10,0.3)';
    g.lineWidth = 3;
    for (let x = -h; x < w; x += 28) {
      g.beginPath();
      g.moveTo(x, h);
      g.lineTo(x + h, 0);
      g.stroke();
    }
  });
  const v3 = new THREE.Vector3();
  const cutPt = (u, v) => {
    cut.updateWorldMatrix(true, false);
    v3.set((u / FW - 0.5) * cut.userData.w, (0.5 - v / FH) * cut.userData.h, cut.userData.d / 2 + 0.002);
    cut.localToWorld(v3);
    return [v3.x, v3.y, v3.z];
  };
  /** Draw in face coordinates (u right, v down, 1000 x 264). */
  const onFace = (fn) => {
    const O = P(...cutPt(0, 0));
    const X = P(...cutPt(FW, 0));
    const Y = P(...cutPt(0, FH));
    ctx.save();
    ctx.transform((X.x - O.x) / FW, (X.y - O.y) / FW, (Y.x - O.x) / FH, (Y.y - O.y) / FH, O.x, O.y);
    fn();
    ctx.restore();
  };
  const CAV = { x: 34, y: 34, w: 932, h: 196, r: 30 };
  const LIQ = 176;

  const draw = (t) => {
    ST.begin();
    const inCut = t >= 75.9 && t < 92.55;
    const inPlates = t >= 92.55 && t < 97.55;
    ST.phone.visible = !inCut && !inPlates;
    cut.visible = inCut;
    plateA.visible = inPlates;
    plateB.visible = inPlates;
    plateA.position.set(0.62, 0.75, 0);
    plateB.position.set(-0.62, 0.75, 0);

    // ---- 4A: no fan, so the heat has to spread through the body
    const kThA = prog(t, tPanas - 0.3, tPanas + 0.3) * (1 - prog(t, 75.5, 75.9));
    if (kThA > 0) {
      K.r3d.thermal = kThA;
      ST.source(-0.24, 0.74, 0, lerp(0.22, 1.5, E.inOutCubic(prog(t, tPanas + 0.1, tSeluruh + 0.9))), 0.86);
      ST.source(0, -0.34, 0, 0.6, 0.22);
    }
    // ---- 4E: copper vs vapor chamber
    if (inPlates) {
      const on = prog(t, tTitik - 0.6, tTitik - 0.2);
      K.r3d.thermal = on;
      K.r3d.heat.push({ x: 0.62, y: 0.75, z: -0.04, r: 0.2, t: 0.96 * on });
      K.r3d.heat.push({ x: -0.62, y: 0.75, z: -0.04, r: lerp(0.2, 0.92, E.inOutCubic(prog(t, tTitik - 0.1, tCepat + 0.5))), t: 0.8 * on });
    }
    // ---- 4F: convection carries the heat into the air
    const kThF = prog(t, 97.6, 98.2) * (1 - prog(t, 103.0, 103.6));
    if (kThF > 0) {
      K.r3d.thermal = kThF;
      const cool = prog(t, tPindah, tKonveksi + 0.4);
      ST.source(-0.24, 0.74, 0, 1.25, lerp(0.62, 0.36, cool));
      ST.source(0, -0.2, 0, 1.0, lerp(0.3, 0.16, cool));
    }
    // ---- 4G: a thick case and a pillow hold it back
    if (t > 103.0) {
      // the phone ends up standing on a pillow, with a thick case on its back
      const lift = E.inOutCubic(prog(t, tBantal - 0.25, tBantal + 0.45));
      ST.phone.position.y = ST.baseY + 0.36 * lift;
      const kCase = E.outCubic(prog(t, tCasing - 0.1, tCasing + 0.55));
      const kase = ST.show('kase', t > tCasing - 0.1);
      kase.position.set(0, ST.phone.position.y + (1 - kCase) * 2.4, 0);
      const kPil = E.outCubic(prog(t, tBantal - 0.15, tBantal + 0.55));
      const pil = ST.show('pillow', t > tBantal - 0.15);
      pil.position.set(lerp(-2.8, 0, kPil), 0.34, 0);
      pil.rotation.set(-PI / 2, 0, 0);
      const kThG = prog(t, tCasing + 0.3, tCasing + 0.9);
      K.r3d.thermal = kThG;
      const hot = prog(t, tMenahan - 0.2, tMenahan + 0.9);
      ST.source(-0.24, 0.74, 0, 1.3, lerp(0.4, 0.95, hot));
      ST.source(0, -0.2, 0, 1.0, lerp(0.2, 0.55, hot));
    }

    const c = cam(t, CAM);
    draw3d(ST.root, c.pos, c.target, { fov: c.fov });

    // ---- 4A overlays
    const kA = 1 - prog(t, 75.4, 75.8);
    if (kA > 0) {
      const kFan = pop(t, tKipas - 0.1, 0.42) * kA;
      if (kFan > 0) {
        badge('fan', 168, 500, 70, kFan, acc);
        ctx.save();
        ctx.globalAlpha *= clamp(kFan * 2) * kA;
        ctx.strokeStyle = C.red;
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(168, 500, 70, 0, TAU);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(168 - 48, 500 - 48);
        ctx.lineTo(168 + 48, 500 + 48);
        ctx.stroke();
        sans('TANPA KIPAS', 168, 610, 28, '#ffffff', { align: 'center', baseline: 'middle', ls: 1.5 });
        ctx.restore();
      }
      const kHot = pop(t, tPanas - 0.05, 0.42) * kA;
      if (kHot > 0) {
        badge('thermo', 912, 500, 70, kHot, C.orange);
        ctx.save();
        ctx.globalAlpha *= clamp(kHot * 2) * kA;
        sans('PANAS', 912, 610, 28, '#ffffff', { align: 'center', baseline: 'middle', ls: 1.5 });
        ctx.restore();
      }
      const k1 = pop(t, tSeluruh - 0.1, 0.42) * (1 - prog(t, tKeluar - 0.25, tKeluar));
      tag('MERAMBAT', 'KE SELURUH BODI', 540, 1392, acc, k1, { fs: 34, subFs: 28, maxW: 520 });
      const k2 = pop(t, tKeluar - 0.05, 0.42) * kA;
      tag('KELUAR', 'KE UDARA', 540, 1392, acc, k2, { fs: 34, subFs: 28, maxW: 520 });
      const top = P(0, ST.baseY + ST.DIM.h / 2 + 0.05, 0);
      waves(top.x, top.y - 4, t, { alpha: prog(t, tKeluar - 0.1, tKeluar + 0.3) * kA, n: 4, gap: 52, h: 105, lw: 7 });
    }

    // ---- 4B-4D: the cut-away
    if (inCut) {
      const kB = 1 - prog(t, tVapor - 0.45, tVapor - 0.15);
      // 4B: conduction — the heat front climbs from the chip through the metal to the surface
      const kHeat = E.inOutCubic(prog(t, tChip, tPermukaan + 0.5));
      if (kHeat > 0) {
        onFace(() => {
          ctx.beginPath();
          ctx.rect(0, 0, FW, FH);
          ctx.clip();
          const R = lerp(40, 1150, kHeat);
          const g = ctx.createRadialGradient(220, FH, 0, 220, FH, R);
          g.addColorStop(0, heatCss(1, 0.95));
          g.addColorStop(0.35, heatCss(0.72, 0.8));
          g.addColorStop(0.7, heatCss(0.45, 0.5));
          g.addColorStop(1, heatCss(0.25, 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, FW, FH);
          const ks = prog(t, tPermukaan - 0.1, tPermukaan + 0.35) * kB;
          if (ks > 0) {
            ctx.shadowColor = heatCss(0.6, 1);
            ctx.shadowBlur = 26;
            ctx.strokeStyle = heatCss(0.2, ks);
            ctx.lineWidth = 9;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(20, 5);
            ctx.lineTo(lerp(20, FW - 20, E.outCubic(ks)), 5);
            ctx.stroke();
          }
        });
      }
      const d = P(...cutPt(220, FH + 30));
      ctx.save();
      const kd = prog(t, tChip - 0.15, tChip + 0.25) * kB;
      if (kd > 0) {
        const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, 120);
        g.addColorStop(0, heatCss(1, 0.9 * kd));
        g.addColorStop(0.4, heatCss(0.7, 0.5 * kd));
        g.addColorStop(1, heatCss(0.5, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(d.x, d.y, 120, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      bigPill('KONDUKSI', 540, 420, acc, pop(t, tKonduksi - 0.05, 0.42) * kB, { fs: 54, h: 98 });
      const p1 = P(...cutPt(430, 130));
      const p2 = P(...cutPt(780, 6));
      callout('CHIP', 120, 1160, d.x, d.y + 6, C.red, prog(t, tChip, tChip + 0.3) * kB, { from: 'top', h: 62, fs: 30 });
      callout('PELAT LOGAM', 250, 560, p1.x, p1.y, C.orange, prog(t, tPelat, tPelat + 0.3) * kB, { from: 'bottom', h: 62, fs: 30 });
      callout('PERMUKAAN', 690, 560, p2.x, p2.y, C.yellow, prog(t, tPermukaan, tPermukaan + 0.3) * kB, { from: 'bottom', h: 62, fs: 30 });
      const top = P(...cutPt(500, -40));
      waves(top.x, top.y, t, { alpha: prog(t, tPermukaan + 0.1, tPermukaan + 0.5) * kB, n: 5, gap: 120, h: 90, lw: 7 });

      // 4C/4D: the plate is a vapor chamber — a cavity with a little liquid
      const kV = E.inOutCubic(prog(t, tVapor - 0.15, tVapor + 0.6));
      if (kV > 0) {
        const kLiq = E.inOutCubic(prog(t, tCairan - 0.75, tCairan - 0.05));
        const kEv = prog(t, tMenguap - 0.1, tMenguap + 0.4);
        const kSp = prog(t, tMenyebar - 0.1, tMenyebar + 0.5);
        const kCd = prog(t, tMengembun - 0.1, tMengembun + 0.4);
        onFace(() => {
          const hh = CAV.h * kV;
          ctx.save();
          rr(ctx, CAV.x, CAV.y + (CAV.h - hh) / 2, CAV.w, hh, Math.min(CAV.r, hh / 2));
          ctx.clip();
          const g = ctx.createLinearGradient(0, CAV.y, 0, CAV.y + CAV.h);
          g.addColorStop(0, '#0d1428');
          g.addColorStop(1, '#070b18');
          ctx.fillStyle = g;
          ctx.fillRect(CAV.x, CAV.y, CAV.w, CAV.h);
          // hot end (above the chip) and cold end
          if (kEv > 0) {
            const gh = ctx.createRadialGradient(210, 150, 0, 210, 150, 300);
            gh.addColorStop(0, `rgba(255,90,40,${0.6 * kEv})`);
            gh.addColorStop(1, 'rgba(255,90,40,0)');
            ctx.fillStyle = gh;
            ctx.fillRect(CAV.x, CAV.y, CAV.w, CAV.h);
          }
          if (kCd > 0) {
            const gc = ctx.createRadialGradient(850, 110, 0, 850, 110, 260);
            gc.addColorStop(0, `rgba(90,180,255,${0.55 * kCd})`);
            gc.addColorStop(1, 'rgba(90,180,255,0)');
            ctx.fillStyle = gc;
            ctx.fillRect(CAV.x, CAV.y, CAV.w, CAV.h);
          }
          // liquid
          if (kLiq > 0) {
            const lv = LIQ + (CAV.y + CAV.h - LIQ) * (1 - kLiq);
            const gl = ctx.createLinearGradient(0, lv, 0, CAV.y + CAV.h);
            gl.addColorStop(0, 'rgba(86,170,255,0.95)');
            gl.addColorStop(1, 'rgba(30,90,200,0.95)');
            ctx.fillStyle = gl;
            ctx.beginPath();
            ctx.moveTo(CAV.x, CAV.y + CAV.h);
            for (let u = CAV.x; u <= CAV.x + CAV.w; u += 12) ctx.lineTo(u, lv + Math.sin(u * 0.035 + t * 3) * 3);
            ctx.lineTo(CAV.x + CAV.w, CAV.y + CAV.h);
            ctx.closePath();
            ctx.fill();
            // liquid creeping back to the hot end
            if (kCd > 0) {
              ctx.strokeStyle = `rgba(255,255,255,${0.5 * kCd})`;
              ctx.lineWidth = 4;
              ctx.setLineDash([14, 16]);
              ctx.lineDashOffset = t * 60;
              ctx.beginPath();
              ctx.moveTo(900, 208);
              ctx.lineTo(160, 208);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          }
          // vapour: bubbles leave the liquid above the chip, travel along the top, condense at the far end
          if (kEv > 0) {
            for (let i = 0; i < 12; i++) {
              const s = (t * 0.9 + i / 12) % 1;
              const u = 120 + ((i * 53) % 260) + Math.sin(s * 6 + i) * 14;
              ctx.fillStyle = `rgba(210,235,255,${(1 - s) * 0.85 * kEv})`;
              ctx.beginPath();
              ctx.arc(u, lerp(LIQ - 4, 78, s), 5 + (i % 3) * 2, 0, TAU);
              ctx.fill();
            }
          }
          if (kSp > 0) {
            for (let i = 0; i < 30; i++) {
              const s = (t * 0.32 + i / 30) % 1;
              const u = lerp(190, 900, s);
              const v = 78 + Math.sin(s * 9 + i * 1.7) * 26 + (i % 4) * 6;
              ctx.fillStyle = `rgba(225,240,255,${Math.sin(PI * s) * 0.8 * kSp})`;
              ctx.beginPath();
              ctx.arc(u, v, 4.5 + (i % 3) * 1.5, 0, TAU);
              ctx.fill();
            }
          }
          if (kCd > 0) {
            for (let i = 0; i < 10; i++) {
              const s = (t * 0.55 + i / 10) % 1;
              const u = 690 + ((i * 61) % 240);
              const fall = clamp((s - 0.55) / 0.45);
              const v = lerp(CAV.y + 12, LIQ, fall * fall);
              ctx.fillStyle = `rgba(150,210,255,${0.95 * kCd * (1 - prog(fall, 0.85, 1))})`;
              ctx.beginPath();
              ctx.arc(u, v, lerp(0, 9, clamp(s / 0.55)) * (1 - 0.3 * fall), 0, TAU);
              ctx.fill();
            }
          }
          ctx.restore();
          rr(ctx, CAV.x, CAV.y + (CAV.h - hh) / 2, CAV.w, hh, Math.min(CAV.r, hh / 2));
          ctx.lineWidth = 5;
          ctx.strokeStyle = 'rgba(255,214,170,0.9)';
          ctx.stroke();
        });
        bigPill('VAPOR CHAMBER', 540, 420, acc, pop(t, tVapor - 0.05, 0.42) * (1 - prog(t, 92.0, 92.4)), { fs: 50, h: 94 });
        const kC = 1 - prog(t, tMenguap - 0.4, tMenguap - 0.1);
        const pc = P(...cutPt(520, 14));
        const pl = P(...cutPt(640, 206));
        callout('PELAT TEMBAGA', 150, 560, pc.x, pc.y, C.orange, prog(t, tTembaga, tTembaga + 0.3) * kC, { from: 'bottom', h: 62, fs: 30 });
        callout('CAIRAN', 640, 1160, pl.x, pl.y, C.cyan, prog(t, tCairan - 0.1, tCairan + 0.25) * kC, { from: 'top', h: 62, fs: 30 });
        const kD = 1 - prog(t, 92.0, 92.4);
        const pe = P(...cutPt(230, 120));
        const ps = P(...cutPt(540, 84));
        const pm = P(...cutPt(850, 60));
        callout('MENGUAP', 100, 1160, pe.x, pe.y, C.red, prog(t, tMenguap, tMenguap + 0.3) * kD, { from: 'top', h: 62, fs: 30 });
        callout('MENYEBAR', 440, 560, ps.x, ps.y, C.cyan, prog(t, tMenyebar, tMenyebar + 0.3) * kD, { from: 'bottom', h: 62, fs: 30 });
        callout('MENGEMBUN', 700, 1160, pm.x, pm.y, C.blue, prog(t, tMengembun, tMengembun + 0.3) * kD, { from: 'top', h: 62, fs: 30 });
        tag('LEBIH DINGIN', '', 850, 480, C.blue, pop(t, tDingin - 0.1, 0.4) * kD, { fs: 30, maxW: 300 });
      }
    }

    // ---- 4E: one hot spot, two plates
    if (inPlates) {
      const kE = 1 - prog(t, 97.1, 97.5);
      const a = P(...plateA.position.toArray());
      const b = P(...plateB.position.toArray());
      tag('TEMBAGA', 'BIASA', a.x, 1300, C.orange, pop(t, 93.3, 0.42) * kE, { fs: 32, subFs: 28, maxW: 300 });
      tag('VAPOR', 'CHAMBER', b.x, 1300, acc, pop(t, 93.45, 0.42) * kE, { fs: 32, subFs: 28, maxW: 300 });
      const k1 = pop(t, tTitik - 0.1, 0.42) * (1 - prog(t, tTersebar - 0.25, tTersebar));
      bigPill('SATU TITIK KECIL', 540, 420, C.orange, k1, { fs: 42, h: 84 });
      const k2 = pop(t, tTersebar - 0.05, 0.42) * kE;
      if (k2 > 0) {
        ctx.save();
        ctx.translate(540, 420);
        ctx.scale(k2, k2);
        G.badge(ctx, 0, -42, 'TERSEBAR LEBIH CEPAT', acc, { align: 'center', fs: 38, h: 84, icon: 'check' });
        ctx.restore();
      }
      const k3 = pop(t, tCepat - 0.05, 0.4) * kE;
      iconPill('CEPAT', b.x, 560, acc, k3, { icon: 'bolt', fs: 32, h: 72 });
      iconPill('LAMBAT', a.x, 560, C.red, pop(t, tCepat + 0.3, 0.4) * kE, { icon: 'no', fs: 32, h: 72 });
    }

    // ---- 4F: convection
    if (t > 97.6 && t < 103.6) {
      const kF = 1 - prog(t, 103.1, 103.5);
      const top = P(0, ST.baseY + ST.DIM.h / 2 + 0.05, 0);
      const kW = prog(t, tPindah - 0.2, tPindah + 0.3) * kF;
      waves(top.x, top.y - 4, t, { alpha: kW, n: 5, gap: 62, h: 120, lw: 8 });
      // heat leaving the back surface
      for (let i = 0; i < 4; i++) {
        const q = P(...ST.at(-0.36 + i * 0.24, 0.1, -0.09));
        const u = (t * 0.7 + i * 0.25) % 1;
        ctx.save();
        ctx.globalAlpha *= Math.sin(PI * u) * kW;
        ctx.fillStyle = heatCss(lerp(0.75, 0.3, u));
        ctx.shadowColor = heatCss(0.6, 0.9);
        ctx.shadowBlur = 16;
        ctx.beginPath();
        ctx.arc(q.x + (i - 1.5) * 6, q.y - 30 - u * 120, lerp(13, 7, u), 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      bigPill('KONVEKSI', 540, 420, acc, pop(t, tKonveksi - 0.05, 0.45) * kF, { fs: 56, h: 100 });
      tag('PANAS PINDAH', 'KE UDARA', 540, 1392, acc, pop(t, tPindah, 0.42) * kF, { fs: 34, subFs: 28, maxW: 520 });
    }

    // ---- 4G: trapped
    if (t > 103.6) {
      const kS = pop(t, tMenahan - 0.05, 0.42);
      if (kS > 0) {
        ctx.save();
        ctx.translate(540, 344);
        ctx.scale(kS, kS);
        G.badge(ctx, 0, -44, 'PANAS TERTAHAN', C.red, { align: 'center', fs: 40, h: 88, icon: 'warn' });
        ctx.restore();
      }
    }
  };

  return [block('c4s1', 'c4s7', [CH.c4.start + 0.25, CH.c4.end - 0.3], { plain: true }, draw)];
}
