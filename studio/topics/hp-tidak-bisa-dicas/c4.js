// Chapter 4 — the power source. A loose fit or a dead socket, a power bank that ran dry, a laptop USB
// port that only gives 2–4 W, and the fix: move to another socket.
export function c4(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, rig, P, at, draw3d, plate, tag, leader, stamp, ok, pulse, card, disp, mono, rr, MOVE } = K;
  const ch = CH.c4;
  const Z = ST.power;
  const B1 = s0('c4s1') - 0.3;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const B4 = s0('c4s4') - 0.35;
  const B5 = s0('c4s5') - 0.35;
  const END = ch.end + 0.5;
  const tSumber = wt('c4s1', 'sumber');
  const tLonggar = wt('c4s2', 'longgar');
  const tMati = wt('c4s2', 'mati');
  const tTerisi = wt('c4s2', 'terisi');
  const tHabis = wt('c4s3', 'kehabisan');
  const tUsb = wt('c4s4', 'USB');
  const tWatt = wt('c4s4', '2–4 W');
  const tJauh = wt('c4s4', 'jauh');
  const tPindah = wt('c4s5', 'pindah');
  const tStopkontak = wt('c4s5', 'stopkontak');
  const tLain = wt('c4s5', 'lain');
  const tMove0 = tPindah - 0.3;
  const tMove1 = tStopkontak + 0.5;
  const tOn = tLain + 0.1;
  const acc = ch.accent;

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  K.ev('pop', tSumber - 0.05, { gain: 0.6 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('error', tLonggar - 0.05, { gain: 0.5 });
  K.ev('error', tMati - 0.05, { gain: 0.6 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('tick', tHabis, { gain: 0.6 });
  K.ev('tick', tHabis + 0.15, { gain: 0.6 });
  K.ev('tick', tHabis + 0.3, { gain: 0.6 });
  K.ev('error', tHabis + 0.8, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tUsb - 0.05, { gain: 0.6 });
  K.ev('tick', tWatt - 0.05, { gain: 0.6 });
  K.ev('thud', tJauh + 0.3, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('pop', tPindah - 0.05, { gain: 0.6 });
  K.ev('thud', tMove1, { gain: 0.6 });
  K.ev('click', tOn, { gain: 0.7 });
  K.ev('chime', tOn + 0.3, { gain: 0.6 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0.25, 0.4, 0.1], yaw: -9, pitch: 30, dist: 19.2, fov: 30, blur: 0 }],
    [B2, { look: [0.25, 0.4, 0.1], yaw: -5, pitch: 29, dist: 18.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // the strip and its adapter
    [B2 + 1.0, { look: [-0.85, 0.8, 0.3], yaw: -14, pitch: 19, dist: 7.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [-0.85, 0.8, 0.3], yaw: -9, pitch: 18, dist: 7.0, fov: 30, blur: 0, ease: MOVE.drift }],
    // the power bank
    [B3 + 1.0, { look: [-2.15, 0.2, -1.35], yaw: 14, pitch: 38, dist: 7.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [-2.15, 0.2, -1.35], yaw: 18, pitch: 37, dist: 6.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // the laptop feeding the phone
    [B4 + 1.0, { look: [1.3, 0.4, 0.0], yaw: 8, pitch: 32, dist: 15.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [1.3, 0.4, 0.0], yaw: 12, pitch: 31, dist: 14.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // the other socket
    [B5 + 1.0, { look: [1.15, 0.45, 0.7], yaw: -17, pitch: 33, dist: 16.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [1.15, 0.45, 0.7], yaw: -13, pitch: 32, dist: 15.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const LAP = [
    [-0.23, 0.06, -2.62],
    [-0.5, 0.06, -2.5],
    [-0.8, 0.05, -1.9],
    [-0.4, 0.045, -1.2],
    [0.4, 0.045, -0.9],
    [1.3, 0.045, 0.2],
    [1.6, 0.045, 1.8],
    [2.0, 0.05, 2.9],
    [2.55, 0.07, 3.1],
    [2.6, 0.075, 2.8],
    [2.6, 0.075, 2.47],
  ];

  function draw(t) {
    ST.begin();
    ST.zone('power');
    // the strip and its adapter: loose, then dead, then moved to the next socket
    let lift = 0;
    let tilt = 0;
    let sock = 1;
    let power = 1;
    if (t >= B2 && t < B3) {
      lift = 0.13 + 0.02 * Math.sin(t * 7);
      tilt = 0.08 + 0.03 * Math.sin(t * 5.3);
      power = t < tMati ? 1 : 0;
    } else if (t >= B3 && t < B5) power = 0;
    else if (t >= B5) {
      const up = E.outCubic(prog(t, tMove0, tMove0 + 0.35));
      const dn = E.inCubic(prog(t, tMove1 - 0.3, tMove1));
      lift = 0.85 * Math.max(0, up - dn);
      sock = lerp(1, 2, E.inOutCubic(prog(t, tMove0 + 0.25, tMove1 - 0.3)));
      power = t < tOn ? 0 : 1;
    }
    Z.seatAdapter(lift, tilt, sock);
    Z.strip.userData.setPower(power);
    // the power bank: one light left, then none
    let leds = 1;
    if (t >= tHabis) leds = t < tHabis + 0.8 ? (Math.floor((t - tHabis) * 7) % 2 ? 1 : 0) : 0;
    Z.bank.userData.setLeds(leds, [1.0, 0.35, 0.2]);
    // the laptop takes over the phone's port for one beat
    const lap = t >= B4 && t < B5;
    Z.lapCab.visible = lap;
    Z.cable.visible = !lap;
    if (lap) Z.lapCab.userData.setPath(LAP);
    if (t < B4) ST.ui(Z.phone, { mode: 'battery', pct: 12, cross: true, title: 'TIDAK MENGISI', titleColor: '#ef4444' });
    else if (t < B5) ST.ui(Z.phone, { mode: 'battery', pct: 12, bolt: '#e9b44c', title: 'MENGISI LAMBAT', titleColor: '#e9b44c', sub: 'USB LAPTOP' });
    else if (t < tOn + 0.2) ST.ui(Z.phone, { mode: 'battery', pct: 12, cross: true, title: 'TIDAK MENGISI', titleColor: '#ef4444' });
    else ST.ui(Z.phone, { mode: 'battery', pct: 13, bolt: '#7fd1a8', title: 'MENGISI', titleColor: '#7fd1a8', sub: 'STOPKONTAK LAIN' });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  const px = (p) => ST.pt(p[0], p[1], p[2]);
  const pw = (p) => P(p[0], p[1], p[2]);

  /** Two bars on the same scale: what a laptop port gives, what the charger gives. */
  const wattCard = (t, k) => {
    if (k <= 0) return;
    const x0 = 60;
    const y0 = 1100;
    const w = 640;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    card(x0, y0, w, 236, 1, { fill: C.panel, accent: C.orange });
    disp('DAYA YANG MASUK', x0 + 30, y0 + 56, 32, C.paper, { weight: 800 });
    [
      ['USB LAPTOP', 3, C.orange, '2–4 W', tWatt - 0.1],
      ['CHARGER', 30, C.green, '30 W', tJauh - 0.1],
    ].forEach(([lab, v, col, val, t0], i) => {
      const y = y0 + 116 + i * 62;
      mono(lab, x0 + 30, y + 9, 22, C.dim, { ls: 1 });
      const full = w - 350;
      const bw = full * (v / 30) * E.outCubic(prog(t, t0, t0 + 0.6));
      ctx.fillStyle = 'rgba(233,230,220,0.12)';
      rr(ctx, x0 + 206, y - 17, full, 34, 9);
      ctx.fill();
      ctx.fillStyle = col;
      rr(ctx, x0 + 206, y - 17, Math.max(8, bw), 34, 9);
      ctx.fill();
      disp(val, x0 + w - 30, y + 12, 32, C.paper, { align: 'right', weight: 800 });
    });
    ctx.restore();
  };

  function over(t) {
    plate('PENYEBAB 4', W / 2, 392, rise(t, tSumber - 0.15) * span(t, tSumber - 0.15, B2 + 0.1), { align: 'center', size: 44, fill: acc });
    if (t >= B2 && t < B3 + 0.4) {
      const o = span(t, B2 + 0.8, B3 + 0.2);
      const a = px([-0.564, 0.5, 0.5]);
      leader('LONGGAR', a.x, a.y, a.x + 250, a.y - 200, acc, rise(t, tLonggar - 0.2, 0.45) * o, { sub: 'TIDAK MENGUNCANG', size: 34 });
      stamp('MATI', a.x + 250, a.y + 70, 80, C.red, rise(t, tMati - 0.1, 0.35) * o);
      tag('HP TIDAK TERISI', W / 2, 1296, rise(t, tTerisi - 0.25, 0.4) * o, { align: 'center', size: 28, color: C.red });
    }
    if (t >= B3 && t < B4 + 0.4) {
      const o = span(t, B3 + 0.8, B4 + 0.2);
      const a = pw(at(Z.bank, 0.48, 0.27, -0.255));
      leader('POWER BANK HABIS', a.x, a.y, a.x + 150, a.y - 230, C.red, rise(t, tHabis - 0.1, 0.45) * o, { sub: '0%', size: 34 });
      pulse(a.x, a.y, t, tHabis + 0.8, C.red, { r0: 16, r1: 150 });
    }
    if (t >= B4 && t < B5 + 0.4) {
      const o = span(t, B4 + 0.8, B5 + 0.2);
      const a = pw(at(Z.laptop, -1.65, 0.06, 0.55));
      leader('PORT USB LAPTOP', a.x, a.y, a.x - 40, a.y + 240, acc, rise(t, tUsb - 0.15, 0.45) * o, { sub: '2–4 W', size: 34 });
      wattCard(t, span(t, tWatt - 0.3, B5 + 0.2));
    }
    if (t >= B5) {
      const o = span(t, B5 + 0.8, END);
      plate('PINDAH STOPKONTAK', W / 2, 392, rise(t, tPindah - 0.15) * o, { align: 'center', size: 44, fill: acc });
      const a = px([-0.152 + 0.37, 1.0, 0.52]);
      ok(a.x + 150, a.y - 170, 42, rise(t, tMove1 + 0.2, 0.4) * o);
    }
  }

  return { draw, over };
}
