// Chapter 4 — the difference in use, in four rounds: power (the coins), the sun, the eyes, the price.
// The LCD spends the same on any picture; the AMOLED saves on dark pictures and can spend as much
// or more on white ones. In the sun the high-end AMOLED is brighter. Some AMOLED panels dim by
// flickering very fast, which sensitive eyes notice; the LCD is steadier. And the AMOLED costs
// more, to make and to replace.
import { DIM } from './models.js';

export function c4(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, rig, P, at, draw3d, plate, tag, leader, ok, badge, mono, card, sprite, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const L = ST.LCD;
  const A = ST.AMOLED;
  const U = ST.use;
  const B1 = s0('c4s1') - 0.3;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const B4 = s0('c4s4') - 0.35;
  const B5 = s0('c4s5') - 0.35;
  const B6 = s0('c4s6') - 0.35;
  const END = ch.end + 0.5;
  const tBedanya = wt('c4s1', 'bedanya');
  const tPertama = wt('c4s1', 'Pertama');
  const tDaya = wt('c4s2', 'daya');
  const tHemat = wt('c4s2', 'hemat');
  const tPutih = wt('c4s3', 'putih');
  const tBoros = wt('c4s3', 'borosnya');
  const tBahkan = wt('c4s3', 'bahkan');
  const tSinar = wt('c4s4', 'sinar');
  const tKelas = wt('c4s4', 'kelas');
  const tTerang = wt('c4s4', 'terang');
  const tMata = wt('c4s5', 'mata');
  const tRedup = wt('c4s5', 'meredup');
  const tKedip = wt('c4s5', 'berkedip');
  const tSensitif = wt('c4s5', 'sensitif');
  const tLelah = wt('c4s5', 'lelah');
  const tLCD = wt('c4s5', 'LCD');
  const tStabil = wt('c4s5', 'stabil');
  const tHarga = wt('c4s6', 'harga');
  const tMahal = wt('c4s6', 'mahal');
  const tBiaya = wt('c4s6', 'biaya');
  const tGanti = wt('c4s6', 'ganti');
  const tTinggi = wt('c4s6', 'tinggi');

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  K.ev('pop', tPertama - 0.05, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 5; i++) K.ev('tick', tDaya - 0.15 + i * 0.2, { gain: 0.5 });
  K.ev('ding', tHemat - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  for (let i = 0; i < 4; i++) K.ev('tick', tBoros - 0.35 + i * 0.2, { gain: 0.5 });
  K.ev('error', tBahkan + 0.1, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.1, { gain: 0.5 });
  K.ev('chime', tSinar + 0.2, { gain: 0.5 });
  K.ev('ding', tTerang - 0.05, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.1, { gain: 0.5 });
  K.ev('pop', tMata - 0.05, { gain: 0.5 });
  K.ev('error', tKedip + 0.1, { gain: 0.45 });
  K.ev('error', tLelah - 0.05, { gain: 0.45 });
  K.ev('ding', tStabil - 0.05, { gain: 0.5 });
  K.ev('whoosh', B6 + 0.1, { gain: 0.5 });
  K.ev('pop', tHarga - 0.05, { gain: 0.5 });
  K.ev('ding', tMahal - 0.05, { gain: 0.5 });
  K.ev('thud', tGanti - 0.05, { gain: 0.55 });
  K.ev('chime', tTinggi - 0.05, { gain: 0.5 });

  // the four rounds, shown as a row of chips
  const TOPICS = [
    ['1 BATERAI', tPertama],
    ['2 SINAR MATAHARI', wt('c4s4', 'Kedua')],
    ['3 MATA', wt('c4s5', 'Ketiga')],
    ['4 HARGA', wt('c4s6', 'Keempat')],
  ];
  function topics(t) {
    const size = 22;
    const ws = TOPICS.map(([s]) => K.measure(s, 700, size, K.MONO, 2) + size * 1.7);
    const gap = 14;
    let x = (W - (ws.reduce((a, b) => a + b, 0) + gap * 3)) / 2;
    let cur = -1;
    TOPICS.forEach(([, t0], i) => {
      if (t >= t0 - 0.2) cur = i;
    });
    TOPICS.forEach(([s, t0], i) => {
      const k = rise(t, t0 - 0.2, 0.4);
      if (k > 0) tag(s, x, 392, k, { size, fill: i === cur ? acc : C.panel, color: i === cur ? C.ink : C.dim });
      x += ws[i] + gap;
    });
  }

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [B1, { look: [0, 1.75, 0.2], yaw: -8, pitch: 8, dist: 14.8, fov: 30, blur: 0 }],
    [B2, { look: [0, 1.75, 0.2], yaw: -3, pitch: 9, dist: 14.6, fov: 30, blur: 0, ease: MOVE.drift }],
    [B4, { look: [0, 1.75, 0.2], yaw: 2, pitch: 9, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B5, { look: [0, 1.75, 0.2], yaw: 5, pitch: 7, dist: 14.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [B6, { look: [0, 1.75, 0.2], yaw: -2, pitch: 8, dist: 14.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [0, 1.75, 0.2], yaw: 3, pitch: 9, dist: 13.9, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const px = (p) => P(p[0], p[1], p[2]);

  function draw(t) {
    ST.begin();
    ST.zone('use');
    const a = U.phoneA;
    const b = U.phoneB;
    let mode = 'photo';
    let lift = 0.55;
    let ga = 1;
    let gb = 1;
    let crack = false;
    if (t >= tPutih - 0.15) {
      mode = 'white';
      lift = 0;
    }
    if (t >= B4 - 0.05) {
      mode = 'sun';
      lift = 0;
      ga = 0.7;
    }
    if (t >= B5 - 0.05) {
      mode = 'photo';
      lift = 0.55;
      ga = 0.46;
      gb = 0.46;
    }
    // the AMOLED dims by switching on and off very fast (shown slowed down)
    if (t >= tKedip - 0.1 && t < tLCD - 0.1) gb = ((t - tKedip) * 3) % 1 < 0.5 ? 0.62 : 0.28;
    if (t >= B6) {
      ga = 0.8;
      gb = 0.8;
    }
    if (t >= tGanti - 0.1) crack = true;
    ST.ui(a, { mode, lift, gain: ga, crack });
    ST.ui(b, { mode, gain: gb, crack });
    // the coins: power in rounds 1 and 4
    let ka = 0;
    let kb = 0;
    if (t >= tDaya - 0.2) ka = 5 * prog(t, tDaya - 0.2, tDaya + 0.9);
    if (t >= tHemat - 0.3) kb = 3 * prog(t, tHemat - 0.3, tHemat + 0.6);
    if (t >= tBoros - 0.4) kb = 3 + 4 * prog(t, tBoros - 0.4, tBoros + 0.5);
    ST.coinsA.userData.drop(ka);
    ST.coinsB.userData.drop(kb);
    // round 2: the sun
    ST.sun = E.inOutCubic(prog(t, tSinar - 0.3, tSinar + 0.9)) * (1 - E.inOutCubic(prog(t, B5 - 0.1, B5 + 0.8)));
    // round 3: the room goes down, the eye looks at the screens
    ST.dim = 0.5 * E.inOutCubic(prog(t, tRedup - 0.2, tRedup + 0.9)) * (1 - E.inOutCubic(prog(t, B6 - 0.1, B6 + 0.7)));
    const ek = E.outCubic(prog(t, tMata - 0.2, tMata + 0.4)) * (1 - E.inCubic(prog(t, B6 - 0.5, B6 - 0.1)));
    ST.eyeU.visible = ek > 0.01;
    if (ST.eyeU.visible) {
      const ya = lerp(0.85, -0.85, E.inOutCubic(prog(t, tLCD - 0.35, tLCD + 0.45)));
      ST.eyeU.position.set(0, 1.75 - (1 - ek) * 0.5, 0.9);
      ST.eyeU.rotation.set(0, ya, 0, 'YXZ');
      ST.eyeU.scale.setScalar(0.3 + 0.7 * ek);
    }
    const sk = ST.sun;
    const sprites = sk > 0.01 ? [sprite([-0.2, 2.3, -5.15], 1.6, [1, 0.8, 0.45], 0.22 * sk, true), sprite([-0.2, 2.3, -5.1], 2.5, [1, 0.7, 0.35], 0.1 * sk, true)] : [];
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  /** Brightness over time: the AMOLED pulses, the LCD is a flat line. */
  function wave(t, k) {
    if (k <= 0) return;
    const x0 = 384;
    const y0 = 540;
    const w = 312;
    const gx = x0 + 24;
    const gw = w - 48;
    const kk = E.outCubic(prog(t, tKedip - 0.25, tKedip + 0.75));
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    card(x0, y0, w, 222, 1, { fill: C.panel });
    mono('KECERAHAN', gx, y0 + 40, 20, C.dim, { ls: 2 });
    const row = (label, col, y, sq) => {
      mono(label, gx, y, 20, col, { ls: 2 });
      ctx.save();
      ctx.beginPath();
      ctx.rect(gx - 4, y + 8, (gw + 8) * kk, 52);
      ctx.clip();
      ctx.strokeStyle = 'rgba(236,234,227,0.14)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, y + 34);
      ctx.lineTo(gx + gw, y + 34);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (sq) {
        const n = 4;
        ctx.moveTo(gx, y + 46);
        for (let i = 0; i < n; i++) {
          const xa = gx + (gw * (i + 0.5)) / n;
          const xb = gx + (gw * (i + 1)) / n;
          ctx.lineTo(xa, y + 46);
          ctx.lineTo(xa, y + 20);
          ctx.lineTo(xb, y + 20);
          ctx.lineTo(xb, y + 46);
        }
      } else {
        ctx.moveTo(gx, y + 34);
        ctx.lineTo(gx + gw, y + 34);
      }
      ctx.stroke();
      ctx.restore();
    };
    row('AMOLED', A, y0 + 84, true);
    row('LCD', L, y0 + 150, false);
    ctx.restore();
  }

  function over(t) {
    topics(t);
    const Y = 470;
    plate('APA BEDANYA SAAT DIPAKAI?', W / 2, Y, rise(t, tBedanya - 0.2) * span(t, tBedanya - 0.2, tPertama - 0.3), { align: 'center', size: 40, fill: acc });
    plate('PERTAMA: BATERAI', W / 2, Y, rise(t, tPertama - 0.2) * span(t, tPertama - 0.2, B2 + 0.1), { align: 'center', size: 40, fill: acc });
    plate('DAYA LCD HAMPIR SAMA', W / 2, Y, rise(t, tDaya - 0.3) * span(t, tDaya - 0.3, tHemat - 0.6), { align: 'center', size: 40, fill: acc });
    plate('AMOLED LEBIH HEMAT', W / 2, Y, rise(t, tHemat - 0.45) * span(t, tHemat - 0.45, B3 + 0.1), { align: 'center', size: 40, fill: acc });
    plate('GAMBAR PUTIH TERANG', W / 2, Y, rise(t, tPutih - 0.3) * span(t, tPutih - 0.3, tBoros - 0.6), { align: 'center', size: 40, fill: acc });
    plate('AMOLED SAMA BOROS', W / 2, Y, rise(t, tBoros - 0.45) * span(t, tBoros - 0.45, tBahkan - 0.15), { align: 'center', size: 40, fill: acc });
    plate('BAHKAN LEBIH BOROS', W / 2, Y, rise(t, tBahkan - 0.05) * span(t, tBahkan - 0.05, B4 + 0.1), { align: 'center', size: 40, fill: acc });
    plate('DI BAWAH SINAR MATAHARI', W / 2, Y, rise(t, tSinar - 0.3) * span(t, tSinar - 0.3, tKelas - 0.3), { align: 'center', size: 40, fill: acc });
    plate('AMOLED KELAS ATAS LEBIH TERANG', W / 2, Y, rise(t, tKelas - 0.2) * span(t, tKelas - 0.2, B5 + 0.1), { align: 'center', size: 36, fill: acc });
    plate('UNTUK MATA', W / 2, Y, rise(t, tMata - 0.3) * span(t, tMata - 0.3, tRedup - 0.3), { align: 'center', size: 40, fill: acc });
    plate('AMOLED MEREDUP DENGAN KEDIPAN', W / 2, Y, rise(t, tRedup - 0.2) * span(t, tRedup - 0.2, tSensitif - 0.3), { align: 'center', size: 36, fill: acc });
    plate('MATA SENSITIF CEPAT LELAH', W / 2, Y, rise(t, tSensitif - 0.2) * span(t, tSensitif - 0.2, tLCD - 0.3), { align: 'center', size: 36, fill: C.red });
    plate('LCD LEBIH STABIL', W / 2, Y, rise(t, tLCD - 0.2) * span(t, tLCD - 0.2, B6 + 0.1), { align: 'center', size: 40, fill: L });
    plate('KEEMPAT: HARGA', W / 2, Y, rise(t, tHarga - 0.3) * span(t, tHarga - 0.3, tMahal - 0.3), { align: 'center', size: 40, fill: acc });
    plate('AMOLED LEBIH MAHAL DIPRODUKSI', W / 2, Y, rise(t, tMahal - 0.2) * span(t, tMahal - 0.2, tBiaya - 0.3), { align: 'center', size: 36, fill: acc });
    plate('BIAYA GANTI LAYAR LEBIH TINGGI', W / 2, Y, rise(t, tBiaya + 0.1) * span(t, tBiaya + 0.1, END), { align: 'center', size: 36, fill: acc });

    // the coin stacks
    const topA = ST.pt(-0.33, ST.coinsA.userData.top() + 0.04, 0.32);
    const topB = ST.pt(0.33, ST.coinsB.userData.top() + 0.04, 0.32);
    if (t < B5 + 0.3) {
      const o = span(t, tDaya + 0.3, B5 - 0.1);
      leader('LCD', topA.x, topA.y, 520, 1010, L, rise(t, tDaya + 0.3, 0.45) * o, { sub: t < tPutih - 0.1 ? 'HAMPIR SAMA' : 'TETAP', size: 26 });
      const sub = t < tBoros - 0.3 ? 'LEBIH HEMAT' : t < tBahkan - 0.1 ? 'SAMA BOROS' : 'LEBIH BOROS';
      leader('AMOLED', topB.x, topB.y, 560, 1100, A, rise(t, tHemat - 0.2, 0.45) * span(t, tHemat - 0.2, B5 - 0.1), { sub, size: 26 });
    }
    if (t >= B4 && t < B5 + 0.3) {
      const o = span(t, tKelas - 0.3, B5 + 0.1);
      const a = px(at(U.phoneA, 0, DIM.h / 2 - 0.1, DIM.d / 2));
      leader('LCD', a.x, a.y, a.x, a.y - 80, L, rise(t, tKelas - 0.3, 0.45) * o, { size: 26 });
      const b = px(at(U.phoneB, 0, DIM.h / 2 - 0.1, DIM.d / 2));
      leader('AMOLED', b.x, b.y, b.x, b.y - 56, A, rise(t, tKelas + 0.2, 0.45) * o, { sub: 'LEBIH TERANG', size: 26 });
    }
    if (t >= B5 && t < B6 + 0.3) {
      const o = span(t, tKedip - 0.3, B6 + 0.1);
      wave(t, rise(t, tKedip - 0.3, 0.45) * o);
      const b = px(at(U.phoneB, 0, 0.45, DIM.d / 2));
      const k = rise(t, tSensitif - 0.1, 0.4) * o;
      badge('eye', b.x, b.y, 44, k, C.red);
      tag('MATA LELAH', b.x, b.y + 84, k, { align: 'center', size: 22, color: C.red });
      const a = px(at(U.phoneA, 0, 0.45, DIM.d / 2));
      const k2 = rise(t, tStabil - 0.2, 0.4) * o;
      ok(a.x, a.y, 44, k2);
      tag('LEBIH STABIL', a.x, a.y + 84, k2, { align: 'center', size: 22 });
    }
    if (t >= B6) {
      const o = span(t, tMahal - 0.2, END);
      leader('LCD', topA.x, topA.y, 520, 1010, L, rise(t, tMahal - 0.2, 0.45) * o, { sub: t < tGanti - 0.2 ? 'LEBIH MURAH' : 'GANTI: MURAH', size: 26 });
      leader('AMOLED', topB.x, topB.y, 560, 1100, A, rise(t, tMahal + 0.1, 0.45) * o, { sub: t < tGanti - 0.2 ? 'LEBIH MAHAL' : 'GANTI: MAHAL', size: 26 });
    }
  }

  return { draw, over };
}
