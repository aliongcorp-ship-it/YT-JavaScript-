// Chapter 2 — chipset, the brain of the phone. The back of a phone swings open and the SoC lights up;
// then the bench: a fast mid-range chip against an entry-level one, and the rule "read the chip's name".
import { ZONES } from './set.js';

export function c2(K, ST) {
  const { W, C, CH, s0, wt, prog, E, clamp, rise, span, rig, P, draw3d, plate, tag, stamp, leader, badge, ban, pulse, sprite, lerp, MOVE } = K;
  const { T, chipS, chipB, ramB } = ST;
  const ch = CH.c2;
  const acc = ch.accent;
  const A = ch.start;
  const END = ch.end + 0.5;
  const tOtak = wt('c2s1', 'otak');
  const tSemua = wt('c2s1', 'Semua');
  const tIni = wt('c2s1', 'ini.');
  const B = s0('c2s2') - 0.2;
  const tKencang = wt('c2s2', 'kencang');
  const tAplikasi = wt('c2s2', 'aplikasi');
  const tGame = wt('c2s2', 'game');
  const Cc = s0('c2s3') - 0.2;
  const tKelas = wt('c2s3', 'kelas');
  const tBerat = wt('c2s3', 'berat,');
  const tWalau = wt('c2s3', 'walau');
  const D = s0('c2s4') - 0.2;
  const tLihat = wt('c2s4', 'lihat');
  const tNama = wt('c2s4', 'nama');
  const tBukan = wt('c2s4', 'bukan');
  const Ee = s0('c2s5') - 0.2;
  const tPilih = wt('c2s5', 'pilih');
  const tMenengah = wt('c2s5', 'menengah');
  const t5G = wt('c2s5', '5G');
  const F = s0('c2s6') - 0.2;
  const tTetap = wt('c2s6', 'tetap');
  const tBeberapa = wt('c2s6', 'beberapa');
  const YEARS = ['2026', '2027', '2028', '2029'];

  K.ev('whoosh', A + 0.1, { gain: 0.5 });
  K.ev('pop', tOtak - 0.05, { gain: 0.6 });
  K.ev('tick', tSemua, { gain: 0.5 });
  K.ev('tick', tSemua + 0.3, { gain: 0.5 });
  K.ev('tick', tSemua + 0.6, { gain: 0.5 });
  K.ev('ding', tIni + 0.1, { gain: 0.5 });
  K.ev('whoosh', B - 0.05, { gain: 0.6 });
  K.ev('pop', tKencang - 0.05, { gain: 0.6 });
  K.ev('ding', tAplikasi + 0.45, { gain: 0.45 });
  K.ev('ding', tGame + 0.45, { gain: 0.45 });
  K.ev('whoosh', Cc, { gain: 0.5 });
  K.ev('pop', tKelas - 0.05, { gain: 0.5 });
  K.ev('thud', tBerat - 0.05, { gain: 0.7 });
  K.ev('whoosh', tWalau - 0.4, { gain: 0.4 });
  K.ev('pop', tWalau + 0.3, { gain: 0.5 });
  K.ev('whoosh', D, { gain: 0.5 });
  K.ev('pop', tNama - 0.05, { gain: 0.6 });
  K.ev('error', tBukan + 0.1, { gain: 0.45 });
  K.ev('whoosh', Ee, { gain: 0.5 });
  K.ev('pop', tPilih - 0.05, { gain: 0.5 });
  K.ev('chime', t5G - 0.05, { gain: 0.6 });
  K.ev('whoosh', F, { gain: 0.5 });
  K.ev('pop', tTetap - 0.05, { gain: 0.5 });
  YEARS.forEach((_, i) => K.ev('tick', tBeberapa + 0.12 + i * 0.36, { gain: 0.55 }));

  // ---------------------------------------------------------------- cameras
  const camA = rig([
    [A, { look: [0.35, 0.3, 0.15], yaw: -7, pitch: 42, dist: 9.6, fov: 30, blur: 0 }],
    [B, { look: [0.35, 0.3, 0.15], yaw: -2, pitch: 42, dist: 8.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);
  const BIG = [1.75, 0.2, 0.15];
  const SML = [-1.75, 0.2, -0.2];
  const SMR = [-1.75, 0.2, 1.15];
  const camB = rig([
    [B, { look: BIG, yaw: 5, pitch: 32, dist: 10.8, fov: 30, blur: 0 }],
    [Cc, { look: BIG, yaw: 1, pitch: 32, dist: 10.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [Cc + 0.8, { look: SML, yaw: -5, pitch: 42, dist: 9.9, fov: 30, blur: 0, ease: MOVE.glide }],
    [tWalau - 0.45, { look: SML, yaw: -2, pitch: 42, dist: 9.5, fov: 30, blur: 0, ease: MOVE.drift }],
    [tWalau + 0.35, { look: SMR, yaw: -3, pitch: 34, dist: 11.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [D, { look: SMR, yaw: -1, pitch: 34, dist: 11.4, fov: 30, blur: 0, ease: MOVE.drift }],
    [D + 0.8, { look: BIG, yaw: 4, pitch: 32, dist: 10.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [Ee, { look: BIG, yaw: 1, pitch: 32, dist: 9.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [Ee + 0.85, { look: [0.3, 0.2, 0.1], yaw: 0, pitch: 36, dist: 20.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [F, { look: [0.3, 0.2, 0.1], yaw: 1.2, pitch: 36, dist: 20.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [F + 0.85, { look: BIG, yaw: 3, pitch: 30, dist: 11.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: BIG, yaw: -1, pitch: 30, dist: 11.0, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  // "Semua perintah melewati chip ini": dots run along the board to the SoC
  const PATHS = [
    ['usb', 'soc'],
    ['battery', 'soc'],
    ['modem', 'soc'],
    ['cam', 'soc'],
  ];
  const pathPts = (from, to) => {
    T.updateWorldMatrix(true, false);
    const a = T.userData.world(from);
    const b = T.userData.world(to);
    return [a, b];
  };
  const points = PATHS.map(([a, b]) => pathPts(a, b));
  function flow(t) {
    const out = [];
    points.forEach(([a, b], i) => {
      for (let j = 0; j < 2; j++) {
        const t0 = tSemua - 0.15 + i * 0.22 + j * 0.42;
        const u = prog(t, t0, t0 + 0.95);
        if (u <= 0 || u >= 1) continue;
        const e = E.inOutCubic(u);
        out.push(sprite([lerp(a[0], b[0], e), lerp(a[1], b[1], e) + 0.07, lerp(a[2], b[2], e)], 0.085, [0.35, 0.8, 1.6], 0.95 * Math.sin(Math.PI * u) ** 0.5, true));
      }
    });
    return out;
  }

  function draw(t) {
    ST.begin();
    const lid = T.userData.P.socLid.material;
    lid.emissive = [0, 0, 0];
    if (t < B) {
      ST.zone('tear');
      // the back glass swings open like a lid
      T.userData.L.back.rotation.y = 2.2 * E.inOutCubic(prog(t, A + 0.1, A + 1.15));
      const g = rise(t, tOtak - 0.2, 0.6) * (0.8 + 0.2 * Math.sin((t - tOtak) * 5));
      lid.emissive = [0.1 * g, 0.55 * g, 1.5 * g];
      draw3d(ST.root, ST.cam(camA(t)), { ...ST.fx(t, { sprites: flow(t) }), alpha: 1 - prog(t, B - 0.3, B) });
    } else {
      ST.zone('bench');
      // for the side-by-side shot the two chips slide together
      const ke = span(t, Ee + 0.1, F + 0.7, 0.7, 0.6);
      chipS.position.x = ramB.position.x = -1.75 + 0.55 * ke;
      chipB.position.x = 1.75 - 0.25 * ke;
      const kB = span(t, B + 0.2, Cc, 0.5, 0.3) + span(t, D + 0.5, END, 0.6, 0.3) + 0.9 * span(t, Ee + 0.6, F, 0.5, 0.3);
      chipB.userData.glow(kB * (0.8 + 0.2 * Math.sin(t * 4)), [0.2, 0.75, 1.4]);
      chipS.userData.glow(0.7 * span(t, Cc + 0.5, D, 0.4, 0.3), [1.4, 0.3, 0.15]);
      draw3d(ST.root, ST.cam(camB(t)), { ...ST.fx(t), alpha: prog(t, B, B + 0.3) });
    }
  }

  /** Check + label row under the chip. */
  const row = (txt, x, y, k, color, icon = 'check') => {
    if (k <= 0) return;
    badge(icon, x, y, 30, k, color);
    plate(txt, x + 50, y, k, { size: 36, fill: C.panel, color: C.paper });
  };

  function over(t) {
    if (t < B) {
      const o = span(t, tOtak - 0.2, B);
      plate('OTAK HP', W / 2, 392, rise(t, tOtak - 0.2) * o, { align: 'center', size: 46, fill: acc });
      const s = T.userData.world('soc');
      const p = P(s[0], s[1], s[2]);
      leader('CHIPSET', p.x, p.y, p.x - 190, p.y - 70, acc, rise(t, tOtak + 0.1, 0.5) * o, { size: 34 });
      pulse(p.x, p.y, t, tSemua + 0.85, acc, { r0: 30, r1: 150, lw: 6 });
      pulse(p.x, p.y, t, tSemua + 1.25, acc, { r0: 30, r1: 150, lw: 6 });
      tag('SEMUA PERINTAH LEWAT SINI', W / 2, 1330, rise(t, tSemua - 0.1) * span(t, tSemua - 0.1, B), { align: 'center', size: 26, color: acc });
    } else if (t < Cc) {
      const o = span(t, B + 0.2, Cc);
      plate('CHIPSET KENCANG', W / 2, 392, rise(t, tKencang - 0.15) * o, { align: 'center', size: 46, fill: acc });
      row('Aplikasi cepat dibuka', 250, 1262, rise(t, tAplikasi - 0.1, 0.5) * o, C.green);
      row('Game lancar', 250, 1344, rise(t, tGame - 0.1, 0.5) * o, C.green);
    } else if (t < D) {
      const o = span(t, Cc + 0.3, D);
      plate('CHIPSET KELAS BAWAH', W / 2, 392, rise(t, tKelas - 0.15) * o, { align: 'center', size: 46, fill: C.red });
      const p = ST.pt(-1.75, 0.16, -0.1);
      stamp('BERAT', p.x, p.y, 84, C.red, rise(t, tBerat - 0.1, 0.35) * span(t, tBerat - 0.1, D));
      // "walau RAM-nya besar": the module in front of the chip
      const r = ST.pt(-1.75, 0.1, 2.2);
      leader('RAM BESAR 12 GB', r.x, r.y, r.x + 150, r.y - 120, C.green, rise(t, tWalau + 0.1, 0.5) * span(t, tWalau + 0.1, D), { size: 32 });
    } else if (t < Ee) {
      const o = span(t, D + 0.5, Ee);
      plate('LIHAT NAMANYA', W / 2, 392, rise(t, tLihat - 0.15) * o, { align: 'center', size: 46, fill: acc });
      const p = ST.pt(1.75, 0.16, -0.12);
      leader('NAMA CHIPSET', p.x, p.y, p.x - 200, p.y - 120, acc, rise(t, tNama - 0.1, 0.5) * o, { size: 34 });
      // "bukan cuma angka RAM"
      const k = rise(t, tBukan - 0.1, 0.5) * o;
      if (k > 0) {
        const y = 1300;
        badge('cross', 300, y, 30, k, C.red);
        plate('ANGKA RAM', 350, y, k, { size: 36, fill: C.panel, color: C.paper });
        ban(690, y, 34, k);
      }
    } else if (t < F) {
      const o = span(t, Ee + 0.5, F);
      plate('KELAS 3–4 JUTA', W / 2, 392, rise(t, Ee + 0.45) * o, { align: 'center', size: 46, fill: acc });
      const b = ST.pt(chipB.position.x, 0.16, 0);
      const s = ST.pt(chipS.position.x, 0.16, 0);
      const kb = rise(t, tMenengah - 0.1, 0.5) * o;
      badge('check', b.x, b.y - 150, 38, kb, C.green);
      tag('MENENGAH', b.x, b.y - 225, kb, { align: 'center', size: 30, color: C.green });
      const ks = rise(t, tPilih - 0.1, 0.5) * o;
      badge('cross', s.x, s.y - 150, 38, ks, C.red);
      tag('KELAS BAWAH', s.x, s.y - 225, ks, { align: 'center', size: 30, color: C.red });
      plate('PILIH YANG 5G', W / 2, 1330, rise(t, t5G - 0.12, 0.45) * o, { align: 'center', size: 44, fill: C.green });
    } else {
      const o = span(t, F + 0.5, END);
      plate('TETAP RELEVAN', W / 2, 392, rise(t, tTetap - 0.15) * o, { align: 'center', size: 46, fill: acc });
      // the years ahead
      const y = 1300;
      const x0 = 170;
      const dx = (W - 2 * x0) / (YEARS.length - 1);
      const kl = prog(t, tBeberapa, tBeberapa + 0.12 + (YEARS.length - 1) * 0.36);
      if (kl > 0) {
        K.ctx.save();
        K.ctx.globalAlpha *= 0.9;
        K.ctx.strokeStyle = C.line;
        K.ctx.lineWidth = 4;
        K.ctx.beginPath();
        K.ctx.moveTo(x0, y);
        K.ctx.lineTo(x0 + dx * (YEARS.length - 1) * E.outCubic(kl), y);
        K.ctx.stroke();
        K.ctx.restore();
      }
      YEARS.forEach((yr, i) => {
        const k = rise(t, tBeberapa + 0.1 + i * 0.36, 0.4) * o;
        if (k <= 0) return;
        K.ctx.save();
        K.ctx.globalAlpha *= clamp(k * 2.4);
        K.ctx.beginPath();
        K.ctx.arc(x0 + i * dx, y, 13, 0, Math.PI * 2);
        K.ctx.fillStyle = i === 0 ? C.paper : acc;
        K.ctx.fill();
        K.ctx.restore();
        tag(yr, x0 + i * dx, y + 52, k, { align: 'center', size: 30, color: i === 0 ? C.paper : acc });
      });
    }
  }
  return { draw, over };
}
