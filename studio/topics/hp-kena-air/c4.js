// Chapter 4 — the right steps: switch off and unplug, remove the case and wipe, tap with the port down,
// dry in moving cool air, wait 5 to 24 hours before charging, rinse seawater with fresh water.
export function c4(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, shot, cam, head, kick, disp, chip, callout, timer, badge, rr, rgba, icon, P, draw3d, TAU, G } = K;
  const { M, GLASS, GLASS2, FAN, CLOTH, CASE, CAB, CH: CHG } = ST;
  const ch = CH.c4;
  const acc = ch.accent;
  const B0 = s0('c4s2') - 0.3;
  const C0 = s0('c4s3') - 0.3;
  const D0 = s0('c4s4') - 0.3;
  const E0 = s0('c4s5') - 0.3;
  const F0 = s0('c4s6') - 0.3;
  const F1 = ch.end + 0.6;
  const tMatikan = wt('c4s1', 'matikan');
  const tCabut = wt('c4s1', 'cabut');
  const tLepas = wt('c4s2', 'lepaskan');
  const tSeka = wt('c4s2', 'seka');
  const tTepuk = wt('c4s3', 'tepuk-tepuk');
  const tPort = wt('c4s3', 'port');
  const tKeluar = wt('c4s3', 'air');
  const tLetak = wt('c4s4', 'letakkan');
  const tKipas = wt('c4s4', 'kipas');
  const tDicas = wt('c4s5', 'dicas');
  const tTunggu = wt('c4s5', 'Tunggu');
  const t5 = wt('c4s5', '5 jam');
  const t24 = wt('c4s5', '24 jam');
  const tLaut = wt('c4s6', 'laut');
  const tBilas = wt('c4s6', 'bilas');
  const tBersih = wt('c4s6', 'bersih');
  const tGaram = wt('c4s6', 'garam');
  const TXT = { weight: 800, shadow: 'rgba(0,0,0,0.8)', blur: 14, sy: 2 };

  K.ev('whoosh', B0, { gain: 0.5 });
  K.ev('keypop', tMatikan - 0.6, { gain: 0.6 });
  K.ev('pop', tCabut, { gain: 0.6 });
  K.ev('whoosh', C0, { gain: 0.5 });
  K.ev('pop', tLepas, { gain: 0.6 });
  K.ev('whoosh', D0, { gain: 0.5 });
  K.ev('thud', tTepuk, { gain: 0.5 });
  K.ev('thud', tTepuk + 0.3, { gain: 0.4 });
  K.ev('whoosh', E0, { gain: 0.5 });
  K.ev('error', tDicas, { gain: 0.5 });
  K.ev('tick', t5, { gain: 0.6 });
  K.ev('tick', t24, { gain: 0.6 });
  K.ev('whoosh', F0, { gain: 0.5 });
  K.ev('chime', tBersih, { gain: 0.5 });

  const mp = (x, y, z) => P(...ST.at(M, x, y, z));
  const noSign = (x, y, r, k) => {
    if (k <= 0) return;
    const e = E.outBack(clamp(k));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.5);
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x, y, r * e, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.71 * e, y - r * 0.71 * e);
    ctx.lineTo(x + r * 0.71 * e, y + r * 0.71 * e);
    ctx.stroke();
    ctx.restore();
  };
  /** Air stream: wavy lines running from a to b (canvas points). */
  function flow(t, a, b, k, color, o = {}) {
    if (k <= 0.01) return;
    const n = o.n ?? 5;
    const gap = o.gap ?? 30;
    const amp = o.amp ?? 10;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    const nx = -uy;
    const ny = ux;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * gap;
      const g = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      g.addColorStop(0, rgba(color, 0));
      g.addColorStop(0.22, rgba(color, 0.72 * k));
      g.addColorStop(1, rgba(color, 0));
      ctx.strokeStyle = g;
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let s = 0; s <= L; s += 8) {
        const w = Math.sin(s * 0.045 - t * 7 + i * 1.3) * amp * Math.sin((s / L) * Math.PI);
        const x = a.x + ux * s + nx * (off + w);
        const y = a.y + uy * s + ny * (off + w);
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  /** Five pills: done, current (fills while the step plays) and still to come. */
  function strip(t, i, a, b) {
    const x0 = 64;
    const w = 176;
    const gap = 20;
    const y = 604;
    const k = prog(t, a, a + 0.5);
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2);
    for (let j = 0; j < 5; j++) {
      const x = x0 + j * (w + gap);
      rr(ctx, x, y, w, 10, 5);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fill();
      if (j < i) {
        rr(ctx, x, y, w, 10, 5);
        ctx.fillStyle = C.green;
        ctx.fill();
      } else if (j === i) {
        rr(ctx, x, y, Math.max(10, w * prog(t, a, b)), 10, 5);
        ctx.fillStyle = acc;
        ctx.shadowColor = acc;
        ctx.shadowBlur = 16;
        ctx.fill();
      }
    }
    ctx.restore();
  }
  const step = (t, i, a, b, title, color) => {
    strip(t, i, a, b);
    kick(`LANGKAH ${i + 1} DARI 5`, 64, 372, acc, rise(t, a + 0.3, 0.5), { size: 26 });
    head(title, 64, 462, prog(t, a + 0.35, a + 1.0), { size: 76 });
  };
  // water running out of the port (2D)
  function fall(t, t0, q) {
    const d = t - t0;
    if (d < 0) return;
    for (let i = 0; i < 10; i++) {
      const f = ((d * 1.15 + i / 10) % 1 + 1) % 1;
      const x = q.x + (G.hash(i * 3.1) - 0.5) * 44;
      const y = q.y + 16 + f * f * 380;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, d * 3) * (1 - f * 0.8);
      ctx.fillStyle = 'rgba(170,220,255,0.85)';
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 8, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.arc(x - 1.5, y - 2.5, 1.8, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ 1: switch off, unplug
  function shot1(t) {
    ST.begin({ phone: true, charger: true, cable: true });
    M.position.set(-0.5, 1.62, 0);
    M.rotation.set(-0.05, 0.28, 0);
    M.scale.setScalar(0.82);
    CHG.position.set(0.95, 0, 0.2);
    CHG.rotation.set(0, -Math.PI / 2 - 0.3, 0);
    CHG.scale.setScalar(0.9);
    const port = ST.at(CHG, ...CHG.userData.port);
    const bot = ST.at(M, 0, -ST.DIM.h / 2 + 0.02, 0.02);
    const pull = E.inOutCubic(prog(t, tCabut - 0.1, tCabut + 0.6));
    const end = [bot[0] + pull * 0.06, bot[1] - pull * 0.42, bot[2] + pull * 0.12];
    CAB.userData.setPath([port, [port[0] - 0.3, port[1] - 0.3, 0.5], [0.2, 0.05, 0.78], [bot[0] + 0.3, 0.1, 0.56], [end[0] + 0.02, end[1] - 0.2, end[2] + 0.16], end]);
    const slide = E.inOutCubic(prog(t, tMatikan - 0.8, tMatikan - 0.2));
    const dark = E.inOutCubic(prog(t, tMatikan - 0.12, tMatikan + 0.22));
    ST.screen(`p1:${Math.round(slide * 24)}:${Math.round(dark * 12)}`, (g, w, h) => (dark >= 1 ? ST.uiOff(g, w, h) : ST.uiPower(g, w, h, slide, dark)));
    const c = cam(t, [
      [ch.start, { c: [0.1, 1.88, 0], yaw: 0.08, pitch: 0.12, dist: 13.7 }],
      [B0, { c: [0.1, 1.88, 0], yaw: -0.03, pitch: 0.12, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1, 0.05);
    step(t, 0, ch.start, B0, [['Matikan HP', C.ink], ['& cabut kabel', acc]]);
    const p = P(...bot);
    callout('Cabut kabel', p.x, p.y + 16, p.x + 150, p.y + 150, C.red, prog(t, tCabut, tCabut + 0.6), { size: 34 });
  }

  // ------------------------------------------------------------ 2: remove the case, wipe the outside
  function shot2(t) {
    ST.begin({ phone: true, case: true, cloth: true });
    ST.screen('off', ST.uiOff);
    const yaw = lerp(0.1, -0.55, E.inOutCubic(prog(t, B0, B0 + 1.0)));
    M.position.set(-0.45, 1.62, 0);
    M.rotation.set(-0.05, yaw, 0);
    M.scale.setScalar(0.82);
    const off = E.inOutCubic(prog(t, tLepas - 0.2, tLepas + 0.8));
    CASE.position.set(off * 0.12, off * 0.04, -off * 1.75);
    // the cloth slides in from the right, then wipes from the top of the phone to the bottom
    const kin = E.outCubic(prog(t, tSeka - 0.5, tSeka));
    const wipe = E.inOutCubic(prog(t, tSeka, tSeka + 1.5));
    const ly = lerp(0.8, -0.8, wipe);
    const cp = ST.at(M, lerp(1.5, 0, kin), ly, ST.DIM.d / 2 + 0.1);
    CLOTH.position.set(cp[0], cp[1], cp[2]);
    CLOTH.rotation.set(-0.05, yaw, 0.12 * Math.sin(t * 9) * (wipe > 0 && wipe < 1 ? 1 : 0));
    CLOTH.scale.setScalar(0.7 * clamp(kin * 2.5));
    CLOTH.visible = kin > 0.01;
    const c = cam(t, [
      [B0, { c: [0.1, 1.88, 0], yaw: -0.03, pitch: 0.12, dist: 13.4 }],
      [C0, { c: [0.1, 1.88, 0], yaw: -0.1, pitch: 0.12, dist: 13.0 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1, 0, { maxY: wipe > 0 ? ly : 9 });
    step(t, 1, B0, C0, [['Lepas casing,', C.ink], ['seka dengan kain', acc]]);
    const q = P(...ST.at(M, 0.3, -0.5, ST.DIM.d / 2));
    callout('Kain lembut', q.x, q.y, q.x + 210, q.y + 120, C.cyan, prog(t, tSeka + 0.2, tSeka + 0.8), { sub: 'TANPA BULU', size: 34 });
  }

  // ------------------------------------------------------------ 3: tap it with the port facing down
  function shot3(t) {
    ST.begin({ phone: true });
    ST.screen('off', ST.uiOff);
    const flip = E.inOutCubic(prog(t, tPort - 0.3, tPort + 0.7));
    const d = t - tTepuk;
    const tap = d > 0 && d < 1.2 ? Math.sin(d * 21) * Math.exp(-d * 3.2) * 0.07 : 0;
    M.position.set(-0.2, 1.72 - Math.abs(tap), 0);
    M.rotation.set(-0.05, 0.28, Math.PI * flip + tap * 0.6);
    M.scale.setScalar(0.82);
    const c = cam(t, [
      [C0, { c: [0.1, 1.98, 0], yaw: -0.1, pitch: 0.1, dist: 13.4 }],
      [D0, { c: [0.1, 1.98, 0], yaw: 0.0, pitch: 0.1, dist: 13.0 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    ST.drops(t, 1, 0.25 * flip);
    const port = P(...ST.at(M, 0, -ST.DIM.h / 2, 0));
    fall(t, tKeluar - 0.1, port);
    step(t, 2, C0, D0, [['Tepuk-tepuk,', C.ink], ['port ke bawah', acc]]);
    callout('Port', port.x, port.y + 4, port.x + 170, port.y + 70, C.cyan, prog(t, tPort + 0.5, tPort + 1.1), { sub: 'MENGHADAP BAWAH', size: 34 });
  }

  // ------------------------------------------------------------ 4: a dry place with moving air
  function shot4(t) {
    ST.begin({ phone: true, fan: true, cloth: true });
    ST.screen('off', ST.uiOff);
    FAN.position.set(-1.1, 0, 0);
    FAN.rotation.set(0, Math.PI / 2, 0);
    FAN.scale.setScalar(0.78);
    FAN.userData.spin(t * 16);
    const lay = E.inOutCubic(prog(t, D0, D0 + 1.0));
    M.position.set(0.6, lerp(1.2, 0.09, lay), 0.05);
    M.rotation.set(lerp(-0.3, -Math.PI / 2, lay), 0, 0.12 * lay);
    M.scale.setScalar(0.82);
    CLOTH.position.set(0.6, 0.02, 0.1);
    CLOTH.rotation.set(-Math.PI / 2, 0, 0.12);
    CLOTH.scale.set(1.9, 2.5, 1);
    const c = cam(t, [
      [D0, { c: [0, 1.35, 0.1], yaw: 0.14, pitch: 0.5, dist: 13.7 }],
      [E0, { c: [0, 1.35, 0.1], yaw: 0.02, pitch: 0.48, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.08 }, bloom: 0.16 });
    const a = P(...ST.at(FAN, 0, 1.5, 0.16));
    const b = P(...ST.at(M, 0, 0, 0));
    flow(t, a, b, prog(t, tKipas - 0.9, tKipas - 0.1), C.cyan, { n: 6, gap: 30, amp: 12 });
    step(t, 3, D0, E0, [['Tempat kering', C.ink], ['+ udara sejuk', acc]]);
    chip('ANGIN SEJUK, BUKAN PANAS', W / 2, 1290, C.cyan, rise(t, tKipas, 0.5), { align: 'center', size: 24 });
  }

  // ------------------------------------------------------------ 5: do not charge yet — wait 5 to 24 hours
  function shot5(t) {
    ST.begin({ phone: true, charger: true, cable: true });
    M.position.set(1.2, 1.36, 0);
    M.rotation.set(-0.05, -0.3, 0);
    M.scale.setScalar(0.72);
    CHG.position.set(-1.25, 0, 0.1);
    CHG.rotation.set(0, Math.PI / 2 - 0.35, 0);
    CHG.scale.setScalar(0.9);
    const port = ST.at(CHG, ...CHG.userData.port);
    CAB.userData.setPath([port, [port[0] + 0.3, port[1] - 0.25, 0.4], [port[0] + 0.7, 0.05, 0.6], [port[0] + 1.0, 0.05, 0.75], [port[0] + 1.25, 0.05, 0.6]]);
    const kd = prog(t, tTunggu - 0.4, tTunggu + 0.5);
    ST.screen(`dry:${Math.round(kd * 40)}`, (g, w, h) => ST.uiDry(g, w, h, kd));
    const c = cam(t, [
      [E0, { c: [0, 1.62, 0], yaw: -0.06, pitch: 0.12, dist: 13.7 }],
      [F0, { c: [0, 1.62, 0], yaw: 0.04, pitch: 0.12, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    const cq = P(...ST.at(CHG, 0, 0.4, 0));
    noSign(cq.x, cq.y, 130, prog(t, tDicas - 0.1, tDicas + 0.5));
    step(t, 4, E0, F0, [['Jangan dicas', C.red], ['tunggu kering', acc]]);
    // the wait: 5 hours at least, up to a day
    const hrs = t < t5 ? 5 * E.inOutCubic(prog(t, tTunggu, t5)) : lerp(5, 24, E.inOutCubic(prog(t, t5 + 0.3, t24)));
    const k = prog(t, tTunggu - 0.2, tTunggu + 0.4);
    const late = t >= t5 + 0.3;
    timer(540, 890, 150, 1 - hrs / 24, t < t5 ? 'Tunggu' : late ? `${Math.round(hrs)} jam` : '5 jam', t < t5 ? 'JANGAN DICAS' : late ? 'BISA SAMPAI' : 'MINIMAL', G.mixHex(acc, C.amber, prog(t, t5 + 0.3, t5 + 0.6)), k);
  }

  // ------------------------------------------------------------ 6: seawater — rinse with fresh water
  function shot6(t) {
    ST.begin({ phone: true, glass: true, glass2: true });
    GLASS2.position.set(-0.85, 0, 0);
    GLASS2.scale.setScalar(0.62);
    GLASS.position.set(0.85, 0, 0);
    GLASS.scale.setScalar(0.62);
    GLASS.userData.update(t, 1);
    GLASS2.userData.update(t, 0.4);
    ST.screen('off', ST.uiOff);
    M.position.set(0.85, 0.9, 0);
    M.rotation.set(-0.1, -0.35, 0.1);
    M.scale.setScalar(0.48);
    const c = cam(t, [
      [F0, { c: [0, 1.45, 0], yaw: 0.1, pitch: 0.12, dist: 13.7 }],
      [F1, { c: [0, 1.45, 0], yaw: -0.03, pitch: 0.12, dist: 13.3 }],
    ]);
    draw3d(ST.root, c, { floor: { reflect: 0.1 }, bloom: 0.16 });
    // salt in the sea water
    const g = GLASS2.userData;
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const u = G.hash(i * 5.3);
      const v = G.hash(i * 9.1 + 2);
      const a = u * TAU + t * 0.3 * (i % 2 ? 1 : -1);
      const r = 0.15 + v * 0.36;
      const uu = (((v * 7 + t * 0.12 * (i % 3 ? 1 : -1)) % 1) + 1) % 1;
      const q = P(...ST.at(GLASS2, Math.cos(a) * r, g.BASE + 0.15 + uu * (g.level - g.BASE - 0.3), Math.sin(a) * r * 0.7));
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#f4f7fb';
      ctx.fillRect(q.x - 3, q.y - 3, 6, 6);
    }
    ctx.restore();
    const a = P(...ST.at(GLASS2, 0.62, 1.75, 0));
    const b = P(...ST.at(GLASS, -0.62, 1.75, 0));
    const ka = prog(t, tBilas - 0.1, tBilas + 0.6);
    if (ka > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(ka * 2);
      ctx.strokeStyle = acc;
      ctx.fillStyle = acc;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const mx = (a.x + b.x) / 2;
      const my = a.y - 70;
      const e = E.outCubic(ka);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(lerp(a.x, mx, e), lerp(a.y, my, e), lerp(a.x, b.x - 14, e), lerp(a.y, b.y, e));
      ctx.stroke();
      if (ka > 0.85) {
        ctx.beginPath();
        ctx.moveTo(b.x + 4, b.y + 4);
        ctx.lineTo(b.x - 26, b.y - 6);
        ctx.lineTo(b.x - 8, b.y - 30);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      disp('Bilas', mx, my - 8 + (1 - E.outExpo(ka)) * 16, 46, C.ink, { ...TXT, align: 'center', alpha: clamp(ka * 2.2) });
    }
    chip('AIR LAUT', a.x - 20, 1318, C.red, rise(t, tLaut - 0.4, 0.5), { align: 'center', size: 24 });
    chip('AIR BERSIH', b.x + 20, 1318, C.cyan, rise(t, tBersih - 0.2, 0.5), { align: 'center', size: 24 });
    strip(t, 5, F0, F1);
    kick('KALAU AIR LAUT', 64, 372, acc, rise(t, F0 + 0.3, 0.5), { size: 26 });
    head([['Bilas dulu', C.ink], ['dengan air bersih', acc]], 64, 462, prog(t, tBilas - 0.5, tBilas + 0.1), { size: 76 });
    const q = P(...ST.at(GLASS2, -0.2, 1.2, 0.5));
    callout('Air garam', q.x, q.y, 70, 760, C.red, prog(t, tGaram - 0.5, tGaram + 0.1), { sub: 'PALING CEPAT MERUSAK', size: 34, right: false, above: true });
  }

  function draw(t) {
    shot(t, ch.start - 0.5, B0 + 0.2, () => shot1(t), 0.3, 0.01);
    shot(t, B0 - 0.2, C0 + 0.2, () => shot2(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shot3(t), 0.35, 0.35);
    shot(t, D0 - 0.2, E0 + 0.2, () => shot4(t), 0.35, 0.35);
    shot(t, E0 - 0.2, F0 + 0.2, () => shot5(t), 0.35, 0.35);
    shot(t, F0 - 0.2, F1 + 1, () => shot6(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
