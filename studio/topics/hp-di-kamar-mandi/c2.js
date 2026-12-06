// Chapter 2 — the IP code. What the two digits promise: dust-tight, and immersion in still, clean water
// at a set depth and time, on a new phone only. Hot water, soap and steam are not part of the test.
export function c2(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, shot, rig, P, draw3d, disp, mono, tag, plate, card, badge, ok, ban, leader, bigNum, ico, step, measure, lin, MOVE } = K;
  const { M, DIM, props } = ST;
  const ch = CH.c2;
  const acc = ch.accent;
  const B = s0('c2s4') - 0.4;
  const Cc = s0('c2s5') - 0.4;
  const D = s0('c2s6') - 0.4;
  const END = ch.end + 0.5;
  const tIP = wt('c2s1', 'IP67');
  const tIP8 = wt('c2s1', 'IP68');
  const tEnam = wt('c2s2', '6');
  const tDebu = wt('c2s2', 'debu');
  const tTujuh = wt('c2s3', '7 atau 8');
  const tRendam = wt('c2s3', 'direndam');
  const tMeter = wt('c2s4', '1 meter');
  const tMenit = wt('c2s4', '30 menit');
  const tDelapan = wt('c2s4', '8');
  const tPabrikan = wt('c2s4', 'pabrikan');
  const tBersih = wt('c2s5', 'bersih');
  const tPanas = wt('c2s5', 'panas');
  const tSabun = wt('c2s5', 'sabun');
  const tUap = wt('c2s5', 'uap');
  const tBaru = wt('c2s6', 'baru');
  const tLem = wt('c2s6', 'lem');
  const tMenua = wt('c2s6', 'menua');

  K.ev('pop', tIP, { gain: 0.6 });
  K.ev('pop', tIP8, { gain: 0.5 });
  K.ev('whoosh', B, { gain: 0.6 });
  K.ev('tick', tEnam, { gain: 0.6 });
  K.ev('pop', tDebu, { gain: 0.5 });
  K.ev('tick', tTujuh, { gain: 0.6 });
  K.ev('pop', tRendam, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.6 });
  K.ev('pop', tMeter, { gain: 0.6 });
  K.ev('pop', tMenit, { gain: 0.6 });
  K.ev('tick', tDelapan, { gain: 0.5 });
  K.ev('whoosh', D, { gain: 0.6 });
  K.ev('pop', tBersih, { gain: 0.6 });
  K.ev('error', tPanas, { gain: 0.5 });
  K.ev('error', tSabun, { gain: 0.5 });
  K.ev('error', tUap, { gain: 0.5 });
  K.ev('pop', tBaru, { gain: 0.6 });
  K.ev('tick', tLem, { gain: 0.5 });

  // ---------------------------------------------------------------- phone screen: the spec sheet
  const uiSpec = (hl) => (g, w, h) => {
    g.fillStyle = '#0b1f24';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.font = '600 22px Inter';
    g.fillText('SPESIFIKASI', 28, 70);
    ['Layar 6,7 inci', 'Baterai 5000 mAh', 'Memori 8 GB', 'Penyimpanan 256 GB'].forEach((s, i) => {
      const y = 130 + i * 54;
      g.fillStyle = 'rgba(255,255,255,0.16)';
      g.fillRect(28, y + 16, w - 56, 2);
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.font = '500 22px Inter';
      g.fillText(s, 28, y);
    });
    g.fillStyle = 'rgba(53,208,255,0.16)';
    g.beginPath();
    g.roundRect(16, 350, w - 32, 300, 20);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = '600 22px Inter';
    g.fillText('KODE IP', 34, 396);
    const cols = ['#ffffff', hl === 1 ? '#ff7a45' : '#ffffff', hl === 2 ? '#35d0ff' : '#ffffff'];
    g.font = '800 118px InterTight';
    let x = 34;
    ['I', 'P', '6', '7'].forEach((c, i) => {
      g.fillStyle = cols[i === 2 ? 1 : i === 3 ? 2 : 0];
      g.fillText(c, x, 520);
      x += g.measureText(c).width + 2;
    });
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.font = '500 20px Inter';
    g.fillText('Perlindungan debu dan air', 34, 600);
  };

  // ---------------------------------------------------------------- cameras
  const camA = rig(
    [
      [ch.start, { look: [1.0, 1.5, 0.6], yaw: -8, pitch: 5, dist: 12.5, fov: 30, blur: 40, focus: [1.9, 1.3, 0.6] }],
      [B, { look: [1.0, 1.5, 0.6], yaw: 2, pitch: 5, dist: 11.5, fov: 30, blur: 40, focus: [1.9, 1.3, 0.6] }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [2.0, 2.0, 0.3], yaw: -16, pitch: 7, dist: 25, fov: 30, blur: 30, focus: [2.2, 2.6, 0.3] }],
      [Cc, { look: [2.0, 2.0, 0.3], yaw: -6, pitch: 8, dist: 23, fov: 30, blur: 30, focus: [2.2, 2.6, 0.3] }],
    ],
    { flow: true },
  );
  const camC = rig(
    [
      [Cc, { look: [2.2, 3.1, 0.3], yaw: 14, pitch: 11, dist: 16, fov: 30, blur: 45, focus: [2.2, 3.2, 0.3] }],
      [D, { look: [2.2, 3.1, 0.3], yaw: 24, pitch: 12, dist: 14.5, fov: 30, blur: 45, focus: [2.2, 3.2, 0.3] }],
    ],
    { flow: true },
  );
  const camD = rig(
    [
      [D, { look: [1.9, 0.15, 0.5], yaw: 26, pitch: 30, dist: 9.5, fov: 30, blur: 60, focus: [1.9, 0.4, 0.6] }],
      [END, { look: [1.9, 0.15, 0.5], yaw: 14, pitch: 28, dist: 8.5, fov: 30, blur: 70, focus: [1.9, 0.4, 0.6] }],
    ],
    { flow: true },
  );
  const SM = { center: [2, 2, 0], half: 18 };
  const FRESH = lin('#3fbfa0');
  const DRY = lin('#8c7a5c');

  function draw(t) {
    if (t < B) {
      ST.begin({ phone: true });
      ST.stand(M, 1.9, 0, 0.6, 0.1, 0.1);
      ST.screen(M, `spec:${t < tEnam ? 0 : t < tTujuh ? 1 : 2}`, uiSpec(t < tEnam ? 0 : t < tTujuh ? 1 : 2));
      const f = ST.fx(t, { steam: 0.5, spray: 1 });
      shot(t, ch.start - 0.3, B, () => draw3d(ST.root, camA(t), { ...f, sm: SM }));
    } else if (t < D) {
      ST.begin({ phone: true, tank: true });
      props.tank.position.set(2.2, 0, 0.3);
      ST.stand(M, 2.2, 0.1, 0.3, 0.25, 0.05);
      ST.screen(M, 'off', null);
      const f = ST.fx(t, { steam: 0.35, spray: 1 });
      shot(t, B, Cc, () => draw3d(ST.root, camB(t), { ...f, sm: SM }));
      shot(t, Cc, D, () => draw3d(ST.root, camC(t), { ...f, sm: SM }));
    } else {
      ST.begin({ phone: true });
      ST.prone(M, 1.9, 0.6, 0.3);
      M.userData.liftBack(rise(t, D + 0.1, 0.9), 1);
      const k = prog(t, tMenua - 0.2, tMenua + 1.6);
      M.userData.P.gasket.material.color = FRESH.map((x, i) => lerp(x, DRY[i], k));
      const f = ST.fx(t, { steam: 0.5, spray: 1 });
      shot(t, D, END, () => draw3d(ST.root, camD(t), { ...f, sm: SM }));
    }
  }

  // one row of the legend: icon disc, title, mono sub line
  function row(x, y, w, icon, color, title, sub, k) {
    card(x, y, w, 150, k, { fill: C.panel });
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    badge(icon, x + 78, y + 75, 46, k, color);
    disp(title, x + 150, y + 68, 44, C.white, { weight: 800 });
    mono(sub, x + 150, y + 116, 25, color, { ls: 1.5 });
    ctx.restore();
  }

  function over(t) {
    if (t < B) {
      const out = span(t, ch.start, B);
      const size = 200;
      const x0 = 84;
      const y0 = 600;
      const k = rise(t, tIP) * out;
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ctx.translate(0, (1 - E.outExpo(clamp(k))) * 30);
        const wI = measure('IP', 800, size, K.DISPLAY, -size * 0.022);
        const w6 = measure('6', 800, size, K.DISPLAY, -size * 0.022);
        disp('IP', x0, y0, size, C.white, { weight: 800 });
        disp('6', x0 + wI, y0, size, t >= tEnam ? C.orange : C.white, { weight: 800 });
        disp('7', x0 + wI + w6, y0, size, t >= tTujuh ? acc : C.white, { weight: 800 });
        ctx.restore();
      }
      plate('ATAU IP68', x0 + 6, 672, rise(t, tIP8) * out, { size: 38 });
      row(60, 760, 600, 'gas', C.orange, 'ANGKA PERTAMA', 'DEBU TIDAK BISA MASUK', rise(t, tEnam) * out);
      row(60, 940, 600, 'drop', acc, 'ANGKA KEDUA', 'TAHAN DIRENDAM AIR', rise(t, tTujuh) * out);
    } else if (t < Cc) {
      const out = span(t, B, Cc);
      card(60, 1186, 960, 196, rise(t, tMeter - 0.2) * out, { fill: C.panel });
      const k1 = rise(t, tMeter) * out;
      const k2 = rise(t, tMenit) * out;
      const k3 = rise(t, tDelapan) * out;
      if (k1 > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k1 * 2.4);
        bigNum('1', 104, 1332, 132, C.white, { unit: 'meter', unitColor: acc, unitK: 0.42 });
        ctx.restore();
      }
      if (k2 > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k2 * 2.4);
        bigNum('30', 356, 1332, 132, C.white, { unit: 'menit', unitColor: acc, unitK: 0.42 });
        ctx.restore();
      }
      if (k3 > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k3 * 2.4);
        step('8', 736, 1284, 40, k3, acc);
        disp('LEBIH DALAM', 796, 1300, 38, C.white, { weight: 800 });
        ctx.restore();
      }
      plate('SESUAI KETENTUAN PABRIKAN', W / 2, 420, rise(t, tPabrikan) * out, { align: 'center', size: 38 });
    } else if (t < D) {
      const out = span(t, Cc, D);
      plate('AIR BERSIH & DIAM', W / 2, 410, rise(t, tBersih) * out, { align: 'center', size: 46, fill: acc });
      card(60, 1150, 960, 230, rise(t, tPanas - 0.25) * out, { fill: C.panel });
      [
        ['AIR PANAS', 'thermo', tPanas],
        ['AIR SABUN', 'gas', tSabun],
        ['UAP', 'steam', tUap],
      ].forEach(([name, icon, t0], j) => {
        const k = rise(t, t0) * out;
        if (k <= 0) return;
        const x = 220 + j * 320;
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ico(icon, x, 1232, 78, C.white, 7);
        ban(x, 1232, 60, k);
        disp(name, x, 1348, 38, C.white, { align: 'center', weight: 800 });
        ctx.restore();
      });
    } else {
      const out = span(t, D, END);
      plate('HANYA HP BARU', W / 2, 430, rise(t, tBaru) * out, { align: 'center', size: 50 });
      const q = P(...K.at(M, 0, 0.2, -0.06));
      leader('LEM & KARET PELINDUNG', q.x, q.y, 540, 1330, C.amber, rise(t, tLem) * out, { sub: 'BISA MENUA & MENGERING', size: 34 });
    }
  }
  return { draw, over };
}
