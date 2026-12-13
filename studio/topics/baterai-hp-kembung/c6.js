// Chapter 6 — if it is already hot, hissing or smoking: step back, do not touch it, do not fight the fire
// yourself, call the fire service; without flames, sand or cat litter until a technician collects it.
// Ends with the three things to remember.
import { smoke, fire, glowDot } from './fx2d.js';

export function c6(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, shot, cam, disp, sans, mono, tag, plate, card, warn, ban, ok, stamp, leader, step, pulse, ico, badge, arrow, list, P, draw3d, TAU, at } = K;
  const { M, props, DIM } = ST;
  const ch = CH.c6;
  const acc = ch.accent;
  const A0 = ch.start;
  const B0 = s0('c6s2') - 0.05;
  const C0 = s0('c6s3') - 0.3;
  const D0 = s0('c6s4') - 0.3;
  const E0 = s0('c6s5') - 0.3;
  const END = ch.end + 1;
  const tPanas = wt('c6s1', 'panas');
  const tDesis = wt('c6s1', 'mendesis');
  const tAsap = wt('c6s1', 'berasap');
  const tMenjauh = wt('c6s1', 'menjauhlah');
  const tSentuh = wt('c6s1', 'disentuh');
  const tPadam = wt('c6s2', 'memadamkan');
  const tPanggil = wt('c6s2', 'Panggil');
  const tSimpan = wt('c6s3', 'simpan');
  const tKucing = wt('c6s3', 'kucing');
  const tJemput = wt('c6s3', 'teknisi');
  const tIngat = wt('c6s4', 'ingat');
  const tBerhenti = wt('c6s5', 'Berhenti');
  const tJangan = wt('c6s5', 'jangan');
  const tSerahkan = wt('c6s5', 'serahkan');

  K.ev('error', tPanas, { gain: 0.5 });
  K.ev('error', tDesis, { gain: 0.5 });
  K.ev('whoosh', tMenjauh - 0.1, { gain: 0.6 });
  K.ev('error', tSentuh, { gain: 0.6 });
  K.ev('whoosh', B0, { gain: 0.6 });
  K.ev('error', tPadam, { gain: 0.5 });
  K.ev('ding', tPanggil, { gain: 0.7 });
  K.ev('whoosh', C0, { gain: 0.6 });
  K.ev('thud', tSimpan + 0.5, { gain: 0.6 });
  K.ev('pop', tJemput, { gain: 0.5 });
  K.ev('whoosh', D0, { gain: 0.6 });
  K.ev('chime', tIngat, { gain: 0.5 });
  K.ev('pop', tBerhenti, { gain: 0.6 });
  K.ev('pop', tJangan, { gain: 0.6 });
  K.ev('pop', tSerahkan, { gain: 0.6 });
  K.ev('chime', s1('c6s5') + 0.5, { gain: 0.5 });

  // pose only; the projected point has to be taken after draw3d, which is what sets the camera
  const hotPhone = (t) => {
    ST.begin({ phone: true });
    ST.lie(M, 0, 0, 0.25, 1, 0);
    ST.screen(M, 'off', null);
  };
  const hotQ = () => P(...at(M, 0.3, 0, DIM.d / 2 + 0.06));
  const hiss = (t, q, k) => {
    if (k <= 0) return;
    ctx.save();
    ctx.strokeStyle = C.ink;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const ph = (t * 1.6 + i * 0.33) % 1;
      ctx.lineWidth = 9 * (1 - ph) + 2;
      ctx.globalAlpha = (1 - ph) * clamp(k * 2.4);
      ctx.beginPath();
      ctx.arc(q.x - 30, q.y - 10, 70 + ph * 110, -Math.PI * 0.42, -Math.PI * 0.08);
      ctx.stroke();
    }
    ctx.restore();
  };

  // ------------------------------------------------------------ A: hot, hissing, smoking — step back, do not touch
  function shotA(t) {
    hotPhone(t);
    const c = cam(t, [
      [A0, { c: [0, 0.75, 0], yaw: 1.0, pitch: 0.3, dist: 12.5 }],
      [tMenjauh - 0.3, { c: [0, 0.75, 0], yaw: 0.8, pitch: 0.32, dist: 12.5 }],
      [B0, { c: [0, 0.75, 0], yaw: 0.6, pitch: 0.36, dist: 15.5 }],
    ]);
    draw3d(ST.root, c);
    const q = hotQ();
    const hot = prog(t, tPanas - 0.4, tPanas + 0.3);
    glowDot(ctx, q.x, q.y, 330, '255,80,20', 0.5 * hot * (0.8 + 0.2 * Math.sin(t * 9)));
    smoke(ctx, t, q.x, q.y - 20, { t0: tAsap - 0.3, n: 13, rise: 460, spread: 100, r: 42, a: 0.6, life: 2.8, seed: 33, drift: -70 });
    hiss(t, q, prog(t, tDesis - 0.1, tDesis + 0.3));
    badge('thermo', 180, 480, 80, hot, C.red);
    badge('hiss', 350, 480, 80, prog(t, tDesis - 0.1, tDesis + 0.35), C.red);
    badge('gas', 520, 480, 80, prog(t, tAsap - 0.1, tAsap + 0.35), C.dim);
    const km = prog(t, tMenjauh - 0.1, tMenjauh + 0.45);
    if (km > 0) {
      arrow(q.x + 120, q.y + 20, q.x + 420, q.y + 200, C.ink, km, 18, 50);
      plate('MENJAUH', 850, 1310, km, { align: 'center', size: 54 });
    }
    const ks = prog(t, tSentuh - 0.35, tSentuh + 0.05);
    ban(q.x, q.y, 230, ks);
    tag('JANGAN DISENTUH', 300, 1310, prog(t, tMenjauh + 0.3, tMenjauh + 0.75), { align: 'center', size: 30, fill: C.red, color: C.white });
  }

  // ------------------------------------------------------------ B: do not put it out yourself — call the fire service
  function shotB(t) {
    hotPhone(t);
    const c = cam(t, [
      [B0, { c: [0, 0.9, 0], yaw: 0.8, pitch: 0.38, dist: 14 }],
      [C0, { c: [0, 0.9, 0], yaw: 0.5, pitch: 0.42, dist: 14.5 }],
    ]);
    draw3d(ST.root, c);
    const q = hotQ();
    glowDot(ctx, q.x, q.y, 340, '255,80,20', 0.45 * (0.8 + 0.2 * Math.sin(t * 9)));
    const kf = prog(t, tPadam - 0.4, tPadam + 0.3);
    fire(ctx, t, q.x - 10, q.y + 20, 300, 1.25, kf, 5, 9);
    smoke(ctx, t, q.x, q.y - 120, { t0: B0, n: 10, rise: 380, spread: 90, r: 40, a: 0.5, life: 2.6, seed: 41, drift: -50 });
    const kp = prog(t, tPadam - 0.1, tPadam + 0.35);
    badge('drop', 200, 520, 86, kp, C.blue);
    ban(200, 520, 110, prog(t, tPadam + 0.1, tPadam + 0.5));
    const a1 = 1 - prog(t, tPanggil - 0.5, tPanggil - 0.2);
    plate('JANGAN PADAMKAN SENDIRI', 600, 520, kp * a1, { align: 'center', fill: C.red, color: C.white, size: 34 });
    const kc = prog(t, tPanggil - 0.1, tPanggil + 0.4);
    if (kc > 0) {
      badge('call', 190, 520, 92, kc, C.red);
      card(300, 430, 690, 190, kc, { fill: C.red, stroke: C.ink });
      ctx.save();
      ctx.globalAlpha *= clamp(kc * 2.4);
      mono('PANGGIL SEKARANG', 334, 484, 24, C.haz);
      disp('Pemadam kebakaran', 332, 546, 52, C.white, { weight: 800 });
      sans('atau layanan darurat', 334, 592, 30, 'rgba(255,255,255,0.85)', { weight: 600 });
      ctx.restore();
    }
  }

  // ------------------------------------------------------------ C: no flames — sand or cat litter until it is collected
  function shotC(t) {
    ST.begin({ phone: true, sand: true });
    ST.screen(M, 'off', null);
    const drop = E.inQuad(prog(t, tSimpan - 0.5, tSimpan + 0.5));
    const d = t - (tSimpan + 0.5);
    const bounce = d > 0 ? Math.abs(Math.sin(d * 9)) * Math.exp(-d * 5) * 0.1 : 0;
    ST.lie(M, 0, 0.05, 0.12, 0.7, 0, 0.29 + (1 - drop) * 3.2 + bounce);
    const sh = K.impact(t, tSimpan + 0.5, 10);
    const c = cam(t, [
      [C0, { c: [0, 0.8, 0], yaw: 0.7, pitch: 0.5, dist: 14.5 }],
      [D0, { c: [0, 0.8, 0], yaw: 0.4, pitch: 0.56, dist: 14 }],
    ]);
    draw3d(ST.root, { ...c, pos: [c.pos[0] + sh[0] * 0.01, c.pos[1] + sh[1] * 0.01, c.pos[2]] });
    plate('TIDAK ADA API', 300, 470, prog(t, C0 + 0.4, C0 + 0.85), { align: 'center', size: 38 });
    const k1 = prog(t, tSimpan + 0.2, tSimpan + 0.65);
    leader('Pasir', P(0.5, 0.4, 0.9).x, P(0.5, 0.4, 0.9).y, 760, 560, acc, k1, { sub: 'ATAU PASIR KUCING' });
    const k2 = prog(t, tJemput - 0.1, tJemput + 0.4);
    badge('wrench', 190, 1290, 84, k2, C.green);
    if (k2 > 0) {
      ctx.save();
      ctx.globalAlpha *= clamp(k2 * 2.2);
      disp('Teknisi menjemput', 296, 1304, 46, C.ink, { weight: 800 });
      ctx.restore();
    }
    void tKucing;
  }

  // ------------------------------------------------------------ D + E: the three things to remember
  function shotE(t) {
    ST.begin({ phone: true, tray: true });
    ST.lie(M, 0, 0, 0.2, 1, 0, 0.03);
    ST.screen(M, 'off', null);
    const c = cam(t, [
      [D0, { c: [0, 2.0, 0], yaw: 0.6, pitch: 0.5, dist: 15.5 }],
      [END, { c: [0, 2.0, 0], yaw: 0.25, pitch: 0.56, dist: 15.5 }],
    ]);
    draw3d(ST.root, c);
    const kh = prog(t, tIngat - 0.15, tIngat + 0.4);
    plate('INGAT 3 HAL INI', 540, 440, kh, { align: 'center', size: 50 });
    const rows = [
      ['1', 'Berhenti memakai', 'dan cabut dari charger', tBerhenti],
      ['2', 'Jangan ditekan', 'atau ditusuk', tJangan],
      ['3', 'Serahkan pada ahlinya', 'service center resmi', tSerahkan],
    ];
    rows.forEach(([n, title, sub, t0], j) => {
      const k = prog(t, t0 - 0.12, t0 + 0.45);
      list([[n, title, sub]], 90, 520 + j * 150, k, { w: 900, rh: 140, size: 48 });
    });
    const ke = prog(t, s1('c6s5') + 0.35, s1('c6s5') + 0.85);
    if (ke > 0) {
      const q = P(...at(M, 0, 0, DIM.d / 2 + 0.1));
      pulse(q.x, q.y, t, s1('c6s5') + 0.5, acc, { r0: 80, r1: 360, life: 0.9, lw: 8 });
      stamp('JANGAN DITUSUK', 690, 1290, 62, C.red, ke, { rot: -0.06 });
    }
  }

  function draw(t) {
    shot(t, A0 - 0.5, B0 + 0.2, () => shotA(t), 0.2, 0.35);
    shot(t, B0 - 0.2, C0 + 0.2, () => shotB(t), 0.35, 0.35);
    shot(t, C0 - 0.2, D0 + 0.2, () => shotC(t), 0.35, 0.35);
    shot(t, D0 - 0.2, END + 1, () => shotE(t), 0.35, 0.01);
  }

  return { draw, over() {} };
}
