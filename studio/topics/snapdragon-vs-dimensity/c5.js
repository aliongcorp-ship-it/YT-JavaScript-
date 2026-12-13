// Chapter 5 — scores are not everything: gaming, camera, battery, daily use.
import { BAR_X, BAR_W, BAR_K } from './hero.js';

export function chapter5(K, ST) {
  const { ctx, W, G, ev, C, CH, s0, s1, wt, stage, block, sans, stamp, callout, ring, pop, prog, E, clamp, lerp, rgba, P, bigPill, strikePill, tag, draw3d, card, verdict, BRAND, BRAND_NAME, SANS, MONO, TAU, mono, drawText, rr, SCORE } = K;
  const A = K.assets;
  const acc = CH.c5.accent;
  const COL = { game: '#ff8a4c', cam: '#b08cff', bat: '#3ddc97' };
  const tBukan = wt('c5s1', 'bukan');
  const tGaming = wt('c5s2', 'gaming');
  const tGPU = wt('c5s2', 'GPU');
  const tPendingin = wt('c5s2', 'pendinginan');
  const tStabil = wt('c5s2', 'stabil');
  const tKamera = wt('c5s3', 'kamera');
  const tSensor = wt('c5s3', 'sensor');
  const tOptimasi = wt('c5s3', 'optimasi');
  const tISP = wt('c5s3', 'ISP');
  const tBaterai = wt('c5s4', 'baterai');
  const tEfisiensi = wt('c5s4', 'efisiensi');
  const tKapasitas = wt('c5s4', 'kapasitas');
  const tJangan = wt('c5s4', 'jangan');
  const tMah = wt('c5s4', 'mAh');
  const tHarian = wt('c5s5', 'harian');
  const tLancar = wt('c5s5', 'lancar');

  ev('pop', s0('c5s1') + 0.1);
  ev('thud', tBukan + 0.1, { gain: 0.8 });
  ev('whoosh', s0('c5s2') - 0.2);
  ev('pop', tGaming);
  ev('pop', tGPU, { gain: 0.9 });
  ev('pop', tPendingin, { gain: 0.9 });
  ev('ding', tStabil, { gain: 0.7 });
  ev('whoosh', s0('c5s3') - 0.2);
  ev('pop', tKamera);
  ev('pop', tSensor, { gain: 0.9 });
  ev('pop', tOptimasi, { gain: 0.9 });
  ev('thud', tISP + 0.2, { gain: 0.7 });
  ev('whoosh', s0('c5s4') - 0.2);
  ev('pop', tBaterai);
  ev('pop', tEfisiensi, { gain: 0.9 });
  ev('pop', tKapasitas, { gain: 0.9 });
  ev('thud', tMah + 0.1, { gain: 0.8 });
  ev('whoosh', s0('c5s5') - 0.2);
  ev('ding', tLancar, { gain: 0.9 });
  ev('pop', tLancar + 0.12, { gain: 0.7 });
  ev('pop', tLancar + 0.24, { gain: 0.7 });
  ev('pop', tLancar + 0.36, { gain: 0.7 });
  ev('pop', tLancar + 0.48, { gain: 0.7 });
  ev('pop', tLancar + 0.6, { gain: 0.7 });

  /** Camera at elevation el (deg) and distance D, aimed so the world origin lands on screen row y. */
  const camFor = (elDeg, D, y, x = 0) => {
    const el = (elDeg * Math.PI) / 180;
    const d = ((y - 864) * D) / (960 / Math.tan((28 * Math.PI) / 360));
    return [[x, D * Math.sin(el) + d * Math.cos(el), D * Math.cos(el) - d * Math.sin(el)], [0, d * Math.cos(el), -d * Math.sin(el)]];
  };

  /** Full-width photo backdrop with a dark veil so the phone and the pills stay readable. */
  function panel(img, k, color, o = {}) {
    if (k <= 0 || !img) return;
    const x = 40;
    const y = 318;
    const w = 1000;
    const h = 900;
    K.photo(img, x, y, w, h, k, { r: 40, color, fx: o.fx ?? 0.5, fy: o.fy ?? 0.5, zoom: o.zoom ?? 1.04 });
    ctx.save();
    rr(ctx, x, y, w, h, 40);
    ctx.clip();
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    const v = o.veil ?? 1;
    g.addColorStop(0, `rgba(6,9,22,${0.62 * v})`);
    g.addColorStop(0.4, `rgba(6,9,22,${0.3 * v})`);
    g.addColorStop(1, `rgba(6,9,22,${0.86 * v})`);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
  }

  const uiOnce = (ph, key, draw) => {
    if (ph.userData.ui === key) return;
    ST.screen(ph, draw);
    ph.userData.ui = key;
  };
  const punch = (g, w) => {
    g.fillStyle = '#05060c';
    g.beginPath();
    g.arc(w / 2, 20, 7, 0, TAU);
    g.fill();
  };

  // ---- "skor bukan segalanya": the chart dims, the claim gets struck through
  const intro3d = (t) => {
    ST.hideAll();
    ST.BARS.forEach((b, i) => {
      const m = ST.bars[b.key];
      m.visible = true;
      m.position.set(BAR_X[i], 0, 0);
      m.scale.set(BAR_W, (SCORE[b.key] / 1000) * BAR_K * 0.85, BAR_W);
      for (let o = 0; o < 3; o++) m.material.color[o] = m.userData.base[o] * lerp(1, 0.4, prog(t, s0('c5s1'), s0('c5s1') + 0.4));
    });
    const [cam, tgt] = camFor(13, 23, 1130);
    draw3d(ST.root, cam, tgt, { floor: { r0: 4.2, r1: 9, reflect: 0.45, alpha: 0.9 } });
  };
  const introOver = (t) => {
    strikePill('SKOR = SEGALANYA', 560, 440, pop(t, s0('c5s1') + 0.1, 0.4), E.outCubic(prog(t, tBukan, tBukan + 0.3)), { fs: 54, h: 112 });
  };

  // ---- gaming: GPU and cooling decide
  const GT = ST.phones.gt30;
  function uiGame(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0b1030');
    sky.addColorStop(0.52, '#27408f');
    sky.addColorStop(0.53, '#0a1228');
    sky.addColorStop(1, '#050814');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(130,180,255,0.4)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) {
      const y = h * 0.53 + Math.pow(i / 8, 1.8) * h * 0.47;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
    for (let i = -6; i <= 6; i++) {
      g.beginPath();
      g.moveTo(w / 2 + i * 9, h * 0.53);
      g.lineTo(w / 2 + i * 75, h);
      g.stroke();
    }
    // a few targets on the horizon
    for (const [x, y, r] of [[70, 250, 16], [190, 232, 12], [128, 215, 9]]) {
      g.fillStyle = '#ff8a4c';
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 2;
      g.stroke();
    }
    // crosshair
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(w / 2, h * 0.46, 26, 0, TAU);
    g.moveTo(w / 2 - 44, h * 0.46);
    g.lineTo(w / 2 - 12, h * 0.46);
    g.moveTo(w / 2 + 12, h * 0.46);
    g.lineTo(w / 2 + 44, h * 0.46);
    g.moveTo(w / 2, h * 0.46 - 44);
    g.lineTo(w / 2, h * 0.46 - 12);
    g.moveTo(w / 2, h * 0.46 + 12);
    g.lineTo(w / 2, h * 0.46 + 44);
    g.stroke();
    // HUD
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.fillRect(12, 40, 150, 16);
    g.fillStyle = '#3ddc97';
    g.fillRect(12, 40, 118, 16);
    g.font = '800 24px JBMono';
    g.textAlign = 'right';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.fillText('60 FPS', w - 14, 50);
    g.textAlign = 'left';
    g.font = '800 18px JBMono';
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillText('GPU 100%', 14, h - 86);
    // thumb pads
    g.strokeStyle = 'rgba(255,255,255,0.5)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(58, h - 46, 26, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(w - 58, h - 46, 26, 0, TAU);
    g.stroke();
    punch(g, w);
  }

  const game3d = (t) => {
    ST.hideAll();
    panel(A['photo-gaming'], pop(t, s0('c5s2') - 0.05, 0.5), COL.game, { fy: 0.4, veil: 0.55 });
    uiOnce(GT, 'game', uiGame);
    ST.stand(GT, 0.78, 0.3, -0.3 + Math.sin(t * 0.7) * 0.05, 0.86 * pop(t, tGaming - 0.25, 0.5), 0);
    const [cam, tgt] = camFor(10, lerp(14.2, 13.5, E.inOutCubic(prog(t, s0('c5s2'), s1('c5s2')))), 1130);
    draw3d(ST.root, cam, tgt, { floor: { r0: 2.4, r1: 6.5, reflect: 0.5, alpha: 0.8 } });
    bigPill('GAMING', 540, 356, COL.game, pop(t, tGaming, 0.4), { fs: 44, h: 80 });
  };
  function fpsCard(t) {
    const k = pop(t, tStabil - 0.15, 0.42);
    if (k <= 0) return;
    const x = 56;
    const y = 700;
    const w = 510;
    const h = 340;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(k, k);
    ctx.translate(-w / 2, -h / 2);
    card(0, 0, w, h, { glow: COL.game, glowA: 0.35 });
    drawText(ctx, 'FPS SAAT GAME BERAT', 26, 46, { size: 25, color: '#ffffff', font: `800 25px ${SANS}` });
    const gx = 62;
    const gy = 76;
    const gw = w - 92;
    const gh = 150;
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 2; i++) {
      const yy = gy + (gh * i) / 2;
      ctx.beginPath();
      ctx.moveTo(gx, yy);
      ctx.lineTo(gx + gw, yy);
      ctx.stroke();
    }
    drawText(ctx, '60', gx - 12, gy + 6, { size: 20, align: 'right', color: 'rgba(255,255,255,0.7)', font: `700 20px ${MONO}` });
    drawText(ctx, '30', gx - 12, gy + gh / 2 + 6, { size: 20, align: 'right', color: 'rgba(255,255,255,0.7)', font: `700 20px ${MONO}` });
    const kd = E.outCubic(prog(t, tStabil, tStabil + 0.9));
    const N = 48;
    // weak GPU / hot phone: frames drop
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      if (u > kd) break;
      const px = gx + gw * u;
      const py = gy + 8 + (u > 0.28 ? (u - 0.28) * 120 : 0) + Math.sin(u * 31) * 8 * (0.3 + u);
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
    // strong GPU + big cooler: flat
    ctx.strokeStyle = '#3ddc97';
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      if (u > kd) break;
      const px = gx + gw * u;
      const py = gy + 8 + Math.sin(u * 10) * 2;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
    const dot = (yy, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(34, yy, 9, 0, TAU);
      ctx.fill();
    };
    dot(258, '#3ddc97');
    drawText(ctx, 'GPU KUAT + PENDINGIN BESAR', 54, 266, { size: 22, color: '#ffffff', font: `800 22px ${SANS}` });
    dot(298, 'rgba(255,255,255,0.5)');
    drawText(ctx, 'GPU LEMAH / HP PANAS', 54, 306, { size: 22, color: 'rgba(255,255,255,0.7)', font: `800 22px ${SANS}` });
    ctx.restore();
  }
  const gameOver = (t) => {
    bigPill('GPU', 150, 470, COL.game, pop(t, tGPU, 0.4), { fs: 44, h: 80 });
    bigPill('PENDINGINAN', 220, 580, COL.game, pop(t, tPendingin, 0.4), { fs: 36, h: 70 });
    fpsCard(t);
    const k = pop(t, tStabil + 0.5, 0.4);
    if (k > 0) tag('LEBIH STABIL', null, 540, 1338, '#3ddc97', k, { fs: 36, maxW: 700 });
  };

  // ---- camera: sensor and software, not just the ISP
  const RM = ST.phones.redmi;
  function uiCam(g, w, h) {
    const img = A['photo-camera'];
    const s = Math.max(w / img.width, h / img.height) * 1.1;
    g.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
    const v = g.createLinearGradient(0, 0, 0, h);
    v.addColorStop(0, 'rgba(0,0,0,0.55)');
    v.addColorStop(0.2, 'rgba(0,0,0,0)');
    v.addColorStop(0.72, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.8)');
    g.fillStyle = v;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 3;
    const m = 34;
    const L = 30;
    for (const [x, y, dx, dy] of [[m, 96, 1, 1], [w - m, 96, -1, 1], [m, h - 190, 1, -1], [w - m, h - 190, -1, -1]]) {
      g.beginPath();
      g.moveTo(x + dx * L, y);
      g.lineTo(x, y);
      g.lineTo(x, y + dy * L);
      g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.beginPath();
    g.arc(w / 2, h - 74, 34, 0, TAU);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(w / 2, h - 74, 26, 0, TAU);
    g.fill();
    g.font = '800 18px JBMono';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffd166';
    g.fillText('FOTO  1x', w / 2, h - 136);
    punch(g, w);
  }
  const cam3d = (t) => {
    ST.hideAll();
    panel(A['photo-camera'], pop(t, s0('c5s3') - 0.05, 0.5), COL.cam, { fx: 0.45 });
    uiOnce(RM, 'cam', uiCam);
    ST.stand(RM, 0.78, 0.3, -0.3 + Math.sin(t * 0.7) * 0.05, 0.86 * pop(t, tKamera - 0.25, 0.5), 0);
    const [cam, tgt] = camFor(10, lerp(14.2, 13.5, E.inOutCubic(prog(t, s0('c5s3'), s1('c5s3')))), 1130);
    draw3d(ST.root, cam, tgt, { floor: { r0: 2.4, r1: 6.5, reflect: 0.5, alpha: 0.8 } });
    bigPill('KAMERA', 540, 356, COL.cam, pop(t, tKamera, 0.4), { fs: 44, h: 80 });
  };
  const camOver = (t) => {
    bigPill('SENSOR', 170, 470, COL.cam, pop(t, tSensor, 0.4), { fs: 42, h: 78 });
    bigPill('OPTIMASI SOFTWARE', 270, 580, COL.cam, pop(t, tOptimasi, 0.4), { fs: 32, h: 68 });
    strikePill('HANYA ISP', 190, 690, pop(t, tISP - 0.25, 0.4), E.outCubic(prog(t, tISP, tISP + 0.3)), { fs: 38, h: 80 });
    const k = pop(t, tOptimasi + 0.35, 0.4);
    if (k > 0) tag('HASIL FOTO = SENSOR + SOFTWARE', null, 540, 1338, COL.cam, k, { fs: 34, maxW: 820 });
  };

  // ---- battery: efficiency and capacity matter equally
  const IQ = ST.phones.iqoo;
  function uiBat(g, w, h) {
    g.fillStyle = '#07101c';
    g.fillRect(0, 0, w, h);
    const bx = 58;
    const by = 170;
    const bw = 140;
    const bh = 250;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8;
    g.lineJoin = 'round';
    g.strokeRect(bx, by, bw, bh);
    g.fillStyle = '#ffffff';
    g.fillRect(bx + bw / 2 - 24, by - 22, 48, 16);
    const fill = g.createLinearGradient(0, by + bh, 0, by);
    fill.addColorStop(0, '#1f9d63');
    fill.addColorStop(1, '#3ddc97');
    g.fillStyle = fill;
    g.fillRect(bx + 14, by + 14 + (bh - 28) * 0.18, bw - 28, (bh - 28) * 0.82);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.font = '900 44px Inter';
    g.fillText('82%', w / 2, by + bh + 62);
    g.font = '800 22px JBMono';
    g.fillStyle = '#3ddc97';
    g.fillText('7300 mAh', w / 2, by + bh + 112);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.font = '700 17px JBMono';
    g.fillText('EFISIENSI CHIP', w / 2, 96);
    punch(g, w);
  }
  const bat3d = (t) => {
    ST.hideAll();
    panel(A['photo-battery'], pop(t, s0('c5s4') - 0.05, 0.5), COL.bat, { fx: 0.5 });
    uiOnce(IQ, 'bat', uiBat);
    ST.stand(IQ, 0.78, 0.3, -0.3 + Math.sin(t * 0.7) * 0.05, 0.86 * pop(t, tBaterai - 0.25, 0.5), 0);
    const [cam, tgt] = camFor(10, lerp(14.2, 13.5, E.inOutCubic(prog(t, s0('c5s4'), s1('c5s4')))), 1130);
    draw3d(ST.root, cam, tgt, { floor: { r0: 2.4, r1: 6.5, reflect: 0.5, alpha: 0.8 } });
    bigPill('BATERAI', 540, 356, COL.bat, pop(t, tBaterai, 0.4), { fs: 44, h: 80 });
  };
  const batOver = (t) => {
    bigPill('EFISIENSI CHIP', 220, 470, COL.bat, pop(t, tEfisiensi, 0.4), { fs: 34, h: 70 });
    const ke = pop(t, tKapasitas - 0.1, 0.4);
    if (ke > 0) {
      ctx.save();
      ctx.translate(220, 558);
      ctx.scale(ke, ke);
      ctx.shadowColor = 'rgba(0,0,0,0.7)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#ffffff';
      rr(ctx, -44, -26, 88, 16, 8);
      ctx.fill();
      rr(ctx, -44, 10, 88, 16, 8);
      ctx.fill();
      ctx.restore();
    }
    bigPill('KAPASITAS BATERAI', 240, 646, COL.bat, pop(t, tKapasitas, 0.4), { fs: 32, h: 68 });
    strikePill('ANGKA mAh', 200, 780, pop(t, tJangan, 0.4), E.outCubic(prog(t, tMah - 0.05, tMah + 0.25)), { fs: 40, h: 84 });
    const k = pop(t, tKapasitas + 0.4, 0.4);
    if (k > 0) tag('SAMA PENTINGNYA', null, 540, 1338, COL.bat, k, { fs: 36, maxW: 700 });
  };

  // ---- daily use: all five are smooth
  const LINE = [[0, 1.3], [-0.8, 0.5], [0.8, 0.5], [-1.5, -0.4], [1.5, -0.4]];
  const daily3d = (t) => {
    ST.hideAll();
    ST.PHONES.forEach((p, i) => {
      const ph = ST.phones[p.key];
      ph.userData.screen.visible = false;
      const [x, z] = LINE[i];
      ST.stand(ph, x, z, -x * 0.16, 0.5 * pop(t, s0('c5s5') - 0.1 + i * 0.07, 0.45), 0);
    });
    const push = E.inOutCubic(prog(t, s0('c5s5'), s1('c5s5')));
    const [cam, tgt] = camFor(12, lerp(14.6, 13.8, push), 1150);
    draw3d(ST.root, cam, tgt, { floor: { r0: 3.0, r1: 8, reflect: 0.5 } });
    bigPill('PEMAKAIAN HARIAN', 540, 400, acc, pop(t, tHarian, 0.4), { fs: 40, h: 76 });
    ST.PHONES.forEach((p, i) => {
      const [x, z] = LINE[i];
      const q = P(x, 2.6 * 0.5 + 0.25, z);
      verdict('check', q.x, q.y, 30, t, tLancar + 0.12 + i * 0.12, '#3ddc97');
    });
  };
  const dailyOver = (t) => {
    const k = pop(t, tLancar, 0.45);
    if (k > 0) bigPill('SEMUA LANCAR', 540, 560, '#3ddc97', k, { fs: 64, h: 112 });
    const k2 = pop(t, tLancar + 0.5, 0.4);
    if (k2 > 0) tag('5 HP · 5 CHIP', 'AMAN BUAT HARIAN', 540, 1338, acc, k2, { fs: 36, subFs: 26, maxW: 700 });
  };

  return [
    block('c5s1', 'c5s1', [s0('c5s1') - 0.3, s0('c5s2') - 0.1], {}, intro3d, introOver),
    block('c5s2', 'c5s2', [s0('c5s2') - 0.1, s0('c5s3') - 0.1], {}, game3d, gameOver),
    block('c5s3', 'c5s3', [s0('c5s3') - 0.1, s0('c5s4') - 0.1], {}, cam3d, camOver),
    block('c5s4', 'c5s4', [s0('c5s4') - 0.1, s0('c5s5') - 0.1], {}, bat3d, batOver),
    block('c5s5', 'c5s5', [s0('c5s5') - 0.1, s1('c5s5') + 0.5], { hold: true }, daily3d, dailyOver),
  ];
}
