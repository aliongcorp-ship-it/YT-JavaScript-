// Chapter 3 — battery and port. The battery page of an iPhone (below 80 %), the direct test on an
// Android (plug in, watch the level rise), then the port: the plug is wiggled, charging cuts out, and
// the phone heats up.
import { DIM } from './models.js';
import { FLAT } from './set.js';

export function c3(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, P, at, draw3d, plate, kicker, leader, ok, badge, MOVE } = K;
  const ch = CH.c3;
  const acc = ch.accent;
  const tBuka = wt('c3s1', 'buka');
  const tKondisi = wt('c3s1', 'kondisi');
  const t80 = wt('c3s2', '80 %');
  const tDaya = wt('c3s2', 'daya');
  const B2 = s0('c3s3') - 0.45; // the phone lies down
  const tAndroid = wt('c3s3', 'Android');
  const tUji = wt('c3s3', 'uji');
  const tCas = wt('c3s3', 'cas');
  const tNaik = wt('c3s3', 'naik');
  const B3 = s0('c3s4') - 0.35; // the port
  const tColok = wt('c3s4', 'Colokkan');
  const tGoyang = wt('c3s4', 'goyangkan');
  const tPutus = wt('c3s5', 'terputus-putus');
  const tAus = wt('c3s5', 'aus');
  const tHot = s0('c3s6') - 0.1;
  const tPanas = wt('c3s6', 'panas');
  const END = ch.end + 0.5;
  const BAT = { mode: 'battery', v: 76 };
  const step01 = (t, t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('keypop', tBuka - 0.1, { gain: 0.5 });
  K.ev('pop', tKondisi - 0.05, { gain: 0.5 });
  K.ev('error', t80 - 0.05, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('whoosh', tUji - 0.3, { gain: 0.4 });
  K.ev('keypop', tCas - 0.05, { gain: 0.6 });
  K.ev('ding', tNaik - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('pop', tColok - 0.05, { gain: 0.5 });
  for (let i = 0; i < 5; i++) K.ev('tick', tGoyang + 0.12 + i * 0.33, { gain: 0.4 });
  K.ev('error', tPutus - 0.05, { gain: 0.45 });
  K.ev('thud', tAus - 0.05, { gain: 0.5 });
  K.ev('error', tPanas - 0.05, { gain: 0.45 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [ch.start, { look: [0, 2.0, 0.1], yaw: -7, pitch: 8, dist: 14.2, fov: 30, blur: 0 }],
    [B2 - 0.2, { look: [0, 2.0, 0.1], yaw: 3, pitch: 8, dist: 13.6, fov: 30, blur: 0, ease: MOVE.drift }],
    [B2 + 1.3, { look: [0, 0.15, 2.3], yaw: -8, pitch: 42, dist: 11.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0, 0.15, 2.3], yaw: -4, pitch: 42, dist: 11.2, fov: 30, blur: 0, ease: MOVE.drift }],
    // the port, close
    [B3 + 1.6, { look: [0, 0.12, 2.75], yaw: 16, pitch: 30, dist: 8.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [tHot - 0.2, { look: [0, 0.12, 2.75], yaw: 10, pitch: 31, dist: 8.2, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [0, 0.12, 2.7], yaw: 6, pitch: 32, dist: 8.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const px = (p) => P(p[0], p[1], p[2]);

  function draw(t) {
    ST.begin();
    ST.zone('battery');
    const p = ST.props();
    const ph = p.phone;
    const kDown = E.inOutCubic(prog(t, B2, B2 + 1.2));
    ST.pose(ph, kDown);
    p.riser.position.z = -3.8 * kDown;

    // ---- the cable and its plug: the tip sits in the port, the plug rocks around it
    const port = [FLAT[0], FLAT[1], FLAT[2] + DIM.h / 2];
    const ins = lerp(-0.55, 0.08, step01(t, tCas - 0.4, 0.4));
    const wig = span(t, tGoyang - 0.1, tPutus + 1.3, 0.35, 0.6);
    const ph1 = (t - tGoyang) * Math.PI * 2 * 1.5;
    const yaw = ((5.5 * Math.PI) / 180) * Math.sin(ph1) * wig;
    const pitch = ((2.6 * Math.PI) / 180) * Math.sin(ph1 * 1.37 + 1.1) * wig;
    const cy = Math.cos(pitch);
    const d = [Math.sin(yaw) * cy, Math.sin(pitch), -Math.cos(yaw) * cy];
    const e = [port[0] - d[0] * (0.39 - ins), port[1] - d[1] * (0.39 - ins), port[2] - d[2] * (0.39 - ins)];
    const a = [e[0] - d[0] * 0.32, e[1] - d[1] * 0.32, e[2] - d[2] * 0.32];
    const slide = (1 - E.outCubic(prog(t, tUji - 0.35, tUji + 0.5))) * 1.6;
    if (t >= tUji - 0.4) {
      p.cable.visible = true;
      p.cable.userData.setPath([
        [2.9, 0.045, 6.8 + slide],
        [2.0, 0.045, 6.0 + slide],
        [0.9, 0.05, 5.2 + slide],
        [0.3, 0.085, 4.75 + slide],
        [a[0], a[1], a[2] + slide],
        [e[0], e[1], e[2] + slide],
      ]);
    }

    // ---- screen
    const v = Math.round(41 + 6 * prog(t, tCas + 0.4, B3 + 0.4));
    let on = 1;
    if (t >= tGoyang && t < tPutus + 1.3) on = Math.sin(ph1) > 0.1 ? 0 : 1;
    if (t >= tPutus + 1.3) on = 0;
    const hot = Math.round((2 + 6.6 * E.inOutCubic(prog(t, tHot + 0.3, tPanas + 1.0))) * 10) / 10;
    if (t < tBuka - 0.2) ST.ui(ph, { mode: 'home' });
    else if (t < tBuka + 0.3) ST.ui(ph, { ...BAT, x: step01(t, tBuka - 0.2, 0.5) }, { mode: 'home' });
    else if (t < B2) ST.ui(ph, BAT);
    else if (t < B2 + 0.5) ST.ui(ph, { mode: 'home', x: step01(t, B2, 0.5) }, BAT);
    else if (t < tCas - 0.15) ST.ui(ph, { mode: 'home' });
    else if (t < tCas + 0.2) ST.ui(ph, { mode: 'charge', v: 41, on: 1, x: step01(t, tCas - 0.15, 0.35) }, { mode: 'home' });
    else if (t < tHot) ST.ui(ph, { mode: 'charge', v, on });
    else if (t < tHot + 0.5) ST.ui(ph, { mode: 'hot', v: hot, x: step01(t, tHot, 0.5) }, { mode: 'charge', v, on: 0 });
    else ST.ui(ph, { mode: 'hot', v: hot });

    // ---- heat rising off the phone
    const sprites = [];
    const hk = prog(t, tHot + 0.2, tHot + 1.0);
    if (hk > 0) {
      for (let i = 0; i < 22; i++) {
        const u = (t * 0.5 + i * 0.618) % 1;
        sprites.push({
          p: [-0.5 + ((i * 0.37) % 1) + 0.06 * Math.sin(t * 2 + i), 0.2 + u * 1.1, 2.5 + ((i * 0.61) % 1) * 0.75],
          r: 0.05 + 0.09 * u,
          col: [1, 0.42, 0.14],
          a: 0.4 * Math.sin(Math.PI * u) * hk,
          add: true,
        });
      }
    }
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites }));
  }

  function over(t) {
    const ph = ST.props().phone;
    const oK = 1 - prog(t, ch.end - 0.3, ch.end);
    if (t < B3) kicker(2, rise(t, ch.start + 0.2) * oK);
    else kicker(3, rise(t, B3 + 0.1) * oK);

    // the battery page
    plate('KONDISI BATERAI', W / 2, 392, rise(t, tKondisi - 0.3) * span(t, tKondisi - 0.3, t80 - 0.45), { align: 'center', size: 44, fill: acc });
    plate('DI BAWAH 80 %', W / 2, 392, rise(t, t80 - 0.35) * span(t, t80 - 0.35, tDaya - 0.3), { align: 'center', size: 44, fill: C.red });
    plate('DAYA TAHAN PENDEK', W / 2, 392, rise(t, tDaya - 0.15) * span(t, tDaya - 0.15, B2 + 0.1), { align: 'center', size: 44, fill: C.red });
    const o1 = span(t, t80 - 0.2, B2 + 0.1);
    const a = px(at(ph, 0.12, 0.38, DIM.d / 2));
    leader('76 %', a.x, a.y, 880, a.y - 50, C.red, rise(t, t80 - 0.2, 0.45) * o1, { sub: 'PERLU DIGANTI' });

    // the direct test
    plate('ANGKANYA JARANG DITAMPILKAN', W / 2, 392, rise(t, tAndroid - 0.1) * span(t, tAndroid - 0.1, tUji - 0.2), { align: 'center', size: 38, fill: acc });
    plate('UJI LANGSUNG: CAS SEBENTAR', W / 2, 392, rise(t, tUji - 0.1) * span(t, tUji - 0.1, tNaik - 0.4), { align: 'center', size: 38, fill: acc });
    const o2 = span(t, tNaik - 0.3, B3 + 0.2);
    plate('DAYA NAIK NORMAL', W / 2, 392, rise(t, tNaik - 0.3) * o2, { align: 'center', size: 44, fill: C.green });
    ok(W / 2, 484, 36, rise(t, tNaik - 0.2, 0.45) * o2);

    // the port
    plate('COLOKKAN KABEL', W / 2, 392, rise(t, tColok - 0.2) * span(t, tColok - 0.2, tGoyang - 0.2), { align: 'center', size: 44, fill: acc });
    plate('GOYANGKAN SEDIKIT UJUNGNYA', W / 2, 392, rise(t, tGoyang - 0.1) * span(t, tGoyang - 0.1, tPutus - 0.3), { align: 'center', size: 38, fill: acc });
    plate('PENGISIAN TERPUTUS-PUTUS', W / 2, 392, rise(t, tPutus - 0.2) * span(t, tPutus - 0.2, tAus - 0.5), { align: 'center', size: 38, fill: C.red });
    plate('PORT SUDAH AUS', W / 2, 392, rise(t, tAus - 0.45) * span(t, tAus - 0.45, tHot), { align: 'center', size: 44, fill: C.red });
    const o3 = span(t, tAus - 0.4, tHot + 0.05);
    const b = px(at(ph, 0, -DIM.h / 2, 0));
    leader('PORT CHARGER', b.x, b.y, 230, b.y - 90, C.red, rise(t, tAus - 0.4, 0.45) * o3, { sub: 'SUDAH AUS' });
    const o4 = span(t, tPanas - 0.5, END);
    plate('CEPAT PANAS SAAT DICAS?', W / 2, 392, rise(t, tPanas - 0.5) * o4, { align: 'center', size: 40, fill: C.red });
    badge('thermo', 900, 640, 44, rise(t, tPanas - 0.4, 0.45) * o4, C.red);
  }

  return { draw, over };
}
