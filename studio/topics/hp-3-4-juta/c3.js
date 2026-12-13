// Chapter 3 — RAM, the desk. The tray is the desk: apps are laid on it, a small desk forces apps to
// close and reload, and a bigger desk (12 GB) holds everything. The cabinet behind it is the storage.
export function c3(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, rise, span, rig, P, draw3d, plate, tag, stamp, leader, badge, bigNum, arrow, lerp, MOVE } = K;
  const { tray, cab, tiles } = ST;
  const ch = CH.c3;
  const acc = ch.accent;
  const A = ch.start;
  const END = ch.end + 0.5;
  const tMeja = wt('c3s1', 'meja');
  const tSemua = wt('c3s1', 'Semua');
  const B = s0('c3s2') - 0.35;
  const tKecil = wt('c3s2', 'kecil,');
  const tDitutup = wt('c3s2', 'ditutup,');
  const tDimuat = wt('c3s2', 'dimuat');
  const Cc = s0('c3s3') - 0.2;
  const tPerpindahan = wt('c3s3', 'perpindahan');
  const tBerat = wt('c3s3', 'berat.');
  const D = s0('c3s4') - 0.2;
  const tHarian = wt('c3s4', 'harian,');
  const t8 = wt('c3s4', '8 GB');
  const tCukup = wt('c3s4', 'cukup.');
  const Ee = s0('c3s5') - 0.2;
  const tMulti = wt('c3s5', 'multitasking');
  const t12 = wt('c3s5', '12 GB');
  const tLega = wt('c3s5', 'lega.');
  const F = s0('c3s6') - 0.35;
  const tSimpan = wt('c3s6', 'Penyimpanan');
  const tCepat = wt('c3s6', 'cepat');
  const tAplikasi = wt('c3s6', 'aplikasi');
  const tDimuat2 = wt('c3s6', 'dimuat');

  K.ev('whoosh', A + 0.1, { gain: 0.5 });
  K.ev('pop', tMeja - 0.05, { gain: 0.6 });
  tiles.forEach((_, j) => K.ev('tick', tSemua - 0.05 + j * 0.2 + 0.5, { gain: 0.4 }));
  K.ev('whoosh', B, { gain: 0.5 });
  K.ev('pop', tKecil - 0.05, { gain: 0.6 });
  for (let j = 0; j < 5; j++) K.ev('click', tKecil + 0.95 + j * 0.1, { gain: 0.4 });
  K.ev('click', tDitutup + 0.4, { gain: 0.45 });
  K.ev('pop', tDimuat + 0.75, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.4 });
  K.ev('click', tPerpindahan + 0.4, { gain: 0.45 });
  K.ev('thud', tBerat - 0.05, { gain: 0.7 });
  K.ev('whoosh', D, { gain: 0.4 });
  K.ev('pop', t8 - 0.05, { gain: 0.6 });
  K.ev('ding', tCukup - 0.05, { gain: 0.5 });
  K.ev('whoosh', Ee, { gain: 0.5 });
  tiles.forEach((_, j) => K.ev('tick', tMulti + 0.45 + j * 0.09, { gain: 0.35 }));
  K.ev('pop', t12 - 0.05, { gain: 0.6 });
  K.ev('chime', tLega - 0.05, { gain: 0.5 });
  K.ev('whoosh', F, { gain: 0.5 });
  K.ev('pop', tSimpan - 0.05, { gain: 0.5 });
  K.ev('ding', tCepat - 0.05, { gain: 0.5 });
  K.ev('whoosh', tAplikasi - 0.5, { gain: 0.4 });
  tiles.forEach((_, j) => K.ev('tick', tDimuat2 + 0.25 + j * 0.05, { gain: 0.3 }));

  // ---------------------------------------------------------------- cameras
  const WIDE = { look: [0, 1.0, -0.7], pitch: 24 };
  const TRAY = { look: [0, 0.3, 1.0], pitch: 44 };
  const cam = rig([
    [A, { ...WIDE, yaw: -3, dist: 20.8, fov: 30, blur: 0 }],
    [B - 0.3, { ...WIDE, yaw: 1, dist: 20.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [B + 0.6, { ...TRAY, yaw: -3, dist: 17.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [Ee - 0.2, { ...TRAY, yaw: 1, dist: 16.6, fov: 30, blur: 0, ease: MOVE.drift }],
    [Ee + 0.5, { ...TRAY, yaw: 2, dist: 17.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [F - 0.3, { ...TRAY, yaw: 0, dist: 17.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [F + 0.6, { ...WIDE, yaw: -2, dist: 20.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { ...WIDE, yaw: 2, dist: 19.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  // ---------------------------------------------------------------- the apps
  const CW = 0.62 + 0.16;
  const HOME = tiles.map((_, i) => {
    const s = cab.userData.slots[5 + i];
    return [cab.position.x + s[0], s[1], cab.position.z + s[2]];
  });
  const grid = (n) => {
    tray.userData.setSize(n * CW + 0.3, n * CW + 0.3);
    return (i) => {
      const s = tray.userData.slot(i, n, n);
      return [tray.position.x + s[0], 0.125, tray.position.z + s[2]];
    };
  };
  const S3 = grid(3);
  const S2 = grid(2);
  const TRAY3 = tiles.map((_, j) => S3(j));
  const TRAY2 = tiles.map((_, j) => S2(j < 3 ? j : 3));
  const fly = (t, t0, d = 0.55) => E.inOutCubic(prog(t, t0, t0 + d));
  // where every app is over time: 1 = on the desk, 0 = put away in the cabinet
  const keysFor = (j) => {
    const k = [[tSemua - 0.1 + j * 0.2, 0.55, 1]];
    if (j >= 4) k.push([tKecil + 0.45 + (j - 4) * 0.1, 0.5, 0]);
    if (j === 3) k.push([tDitutup - 0.1, 0.5, 0]);
    if (j === 4) k.push([tDimuat - 0.15, 0.9, 1], [tPerpindahan - 0.1, 0.5, 0]);
    if (j === 5) k.push([tPerpindahan + 0.3, 1.5, 1]);
    k.push([tMulti - 0.1 + j * 0.09, 0.55, 1]);
    k.push([tAplikasi - 0.5 + j * 0.03, 0.4, 0], [tDimuat2 - 0.15 + j * 0.05, 0.4, 1]);
    return k;
  };
  const KEYS = tiles.map((_, j) => keysFor(j));
  const track = (t, keys) => {
    let v = 0;
    for (const [t0, d, val] of keys) v = lerp(v, val, fly(t, t0, d));
    return v;
  };

  function draw(t) {
    ST.begin();
    ST.zone('desk');
    // the desk shrinks to two by two and grows back to three by three
    const k = 1 - fly(t, tKecil + 0.2, 0.6) + fly(t, tMulti - 0.25, 0.7);
    const size = lerp(2 * CW + 0.3, 3 * CW + 0.3, k);
    tray.userData.setSize(size, size);
    tiles.forEach((tile, j) => {
      const u = track(t, KEYS[j]);
      const a = HOME[j];
      const bx = lerp(TRAY2[j][0], TRAY3[j][0], k);
      const bz = lerp(TRAY2[j][2], TRAY3[j][2], k);
      tile.position.set(lerp(a[0], bx, u), lerp(a[1], 0.125, u) + Math.sin(Math.PI * u) * 0.9, lerp(a[2], bz, u));
      tile.rotation.set((-u * Math.PI) / 2, 0, 0); // the slab is built upright: -90 degrees lays it flat
    });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  /** Spinner ring. */
  const spin = (x, y, r, t, color, k) => {
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.28;
    ctx.strokeStyle = 'rgba(236,231,221,0.2)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, t * 5.5, t * 5.5 + 1.9);
    ctx.stroke();
    ctx.restore();
  };

  function over(t) {
    if (t < B + 0.3) {
      const o = span(t, tMeja - 0.2, B + 0.3);
      plate('MEJA KERJA', W / 2, 392, rise(t, tMeja - 0.2) * o, { align: 'center', size: 46, fill: acc });
      tag('APLIKASI AKTIF DI SINI', W / 2, 1330, rise(t, tSemua - 0.1) * o, { align: 'center', size: 26, color: acc });
    } else if (t < Cc) {
      const o = span(t, B + 0.3, Cc);
      plate('MEJA KECIL', W / 2, 392, rise(t, tKecil - 0.15) * o, { align: 'center', size: 46, fill: C.red });
      tag('APLIKASI DITUTUP', W / 2, 1330, rise(t, tDitutup - 0.1) * span(t, tDitutup - 0.1, tDimuat - 0.1), { align: 'center', size: 28, color: C.red });
      const k = rise(t, tDimuat - 0.1, 0.4) * o;
      if (k > 0) {
        spin(250, 1330, 22, t, acc, k);
        tag('DIMUAT ULANG', 300, 1330, k, { size: 28, color: acc });
      }
    } else if (t < D) {
      const o = span(t, Cc + 0.2, D);
      plate('PINDAH APLIKASI', W / 2, 392, rise(t, tPerpindahan - 0.15) * o, { align: 'center', size: 46, fill: acc });
      // the slow reload of the app that was put away
      const k = span(t, tPerpindahan + 0.3, D);
      if (k > 0) {
        const x0 = 240;
        const w = 600;
        const f = prog(t, tPerpindahan + 0.3, tPerpindahan + 1.8);
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        K.rr(ctx, x0, 1296, w, 22, 11);
        ctx.fillStyle = 'rgba(236,231,221,0.16)';
        ctx.fill();
        K.rr(ctx, x0, 1296, Math.max(22, w * f), 22, 11);
        ctx.fillStyle = C.orange;
        ctx.fill();
        ctx.restore();
        tag('MEMUAT', x0 + w / 2, 1350, k, { align: 'center', size: 26, color: C.orange });
      }
      stamp('BERAT', W / 2, 880, 84, C.red, rise(t, tBerat - 0.1, 0.35) * span(t, tBerat - 0.1, D));
    } else if (t < Ee) {
      const o = span(t, D + 0.2, Ee);
      plate('PEMAKAIAN HARIAN', W / 2, 392, rise(t, tHarian - 0.3) * o, { align: 'center', size: 46, fill: acc });
      const k = rise(t, t8 - 0.1, 0.5) * o;
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        bigNum('8', 255, 1362, 150, C.paper, { unit: 'GB', unitColor: acc });
        ctx.restore();
      }
      badge('check', 595, 1300, 34, rise(t, tCukup - 0.1, 0.5) * o, C.green);
      plate('CUKUP', 645, 1300, rise(t, tCukup - 0.1, 0.5) * o, { size: 44, fill: C.green });
    } else if (t < F + 0.3) {
      const o = span(t, Ee + 0.2, F + 0.3);
      plate('MULTITASKING · GAME', W / 2, 392, rise(t, tMulti - 0.15) * o, { align: 'center', size: 44, fill: acc });
      const k = rise(t, t12 - 0.1, 0.5) * o;
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        bigNum('12', 215, 1362, 150, C.paper, { unit: 'GB', unitColor: acc });
        ctx.restore();
      }
      plate('LEBIH LEGA', 560, 1300, rise(t, tLega - 0.1, 0.5) * o, { size: 44, fill: C.green });
    } else {
      const o = span(t, F + 0.3, END);
      plate('PENYIMPANAN CEPAT', W / 2, 392, rise(t, tSimpan - 0.15) * o, { align: 'center', size: 46, fill: acc });
      // apps are loaded from the cabinet
      const p = ST.pt(0, 1.4, -2.4);
      const k = rise(t, tAplikasi - 0.2, 0.5) * o;
      arrow(p.x, p.y + 60, p.x, p.y + 250, acc, k, 6, 24);
      tag('APLIKASI DIMUAT DARI SINI', W / 2, 1330, k, { align: 'center', size: 26, color: acc });
    }
  }
  return { draw, over };
}
