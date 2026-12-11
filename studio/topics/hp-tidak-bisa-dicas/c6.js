// Chapter 6 — the battery itself. The back comes off, the old cell is worn out, a swollen cell must
// not be charged or punctured: that is a job for an authorised service centre, which fits a new
// cell. Then the recap: the six checks in order, and the usual end of the story.
import { SUMPOS } from './set.js';

export function c6(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, rig, draw3d, plate, tag, leader, stamp, ok, ban, meter, card, disp, serif, fit, MOVE } = K;
  const ch = CH.c6;
  const Z = ST.batt;
  const PH = Z.phone;
  const B1 = s0('c6s1') - 0.3;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const B4 = s0('c6s4') - 0.35;
  const B5 = s0('c6s5') - 0.35;
  const B6 = s0('c6s6') - 0.35;
  const B7 = s0('c6s7') - 0.35;
  const END = ch.end + 0.5;
  const tBaterai = wt('c6s1', 'baterainya');
  const tTua = wt('c6s2', 'tua');
  const tKembung = wt('c6s3', 'kembung');
  const tJangan1 = wt('c6s3', 'jangan', 0);
  const tJangan2 = wt('c6s3', 'jangan', 1);
  const tServis = wt('c6s4', 'servis');
  const tBaru = wt('c6s5', 'baru', 0);
  const tBaru2 = wt('c6s5', 'baru', 1);
  const tStep = ['kabel', 'adaptor', 'port', 'stopkontak', 'restart', 'servis'].map((w) => wt('c6s6', w));
  const tSelesai = wt('c6s7', 'selesai');
  const tThanks = s1('c6s7') + 0.9;
  const acc = ch.accent;
  const NAMES = ['KABEL', 'ADAPTOR', 'PORT', 'STOPKONTAK', 'RESTART', 'SERVIS'];

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  K.ev('pop', tBaterai - 0.05, { gain: 0.6 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('click', B2 + 0.3, { gain: 0.5 });
  K.ev('pop', tTua - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('error', tKembung - 0.05, { gain: 0.6 });
  K.ev('error', tJangan1 - 0.05, { gain: 0.5 });
  K.ev('error', tJangan2 - 0.05, { gain: 0.5 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tServis - 0.05, { gain: 0.6 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('click', tBaru - 0.4, { gain: 0.6 });
  K.ev('thud', tBaru + 0.8, { gain: 0.7 });
  K.ev('chime', tBaru2 - 0.05, { gain: 0.6 });
  K.ev('whoosh', B6 - 0.1, { gain: 0.6 });
  tStep.forEach((ts, i) => K.ev(i === 5 ? 'ding' : 'keypop', ts - 0.05, { gain: 0.6 }));
  K.ev('whoosh', B7 + 0.05, { gain: 0.5 });
  K.ev('chime', tSelesai - 0.05, { gain: 0.6 });
  K.ev('chime', tThanks, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const camB = rig([
    [B1, { look: [-0.3, 0.15, 0.5], yaw: -16, pitch: 36, dist: 9.8, fov: 30, blur: 0 }],
    [B2, { look: [-0.3, 0.2, 0.5], yaw: -11, pitch: 35, dist: 9.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the cell under the lifted back
    [B2 + 1.0, { look: [-0.1, 0.35, 0.4], yaw: -6, pitch: 32, dist: 9.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [-0.1, 0.35, 0.4], yaw: -1, pitch: 31, dist: 8.9, fov: 30, blur: 0, ease: MOVE.drift }],
    // swollen
    [B3 + 1.0, { look: [-0.1, 0.35, 0.4], yaw: 12, pitch: 30, dist: 8.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [-0.1, 0.35, 0.4], yaw: 16, pitch: 30, dist: 8.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the service sign
    [B4 + 1.0, { look: [1.3, 0.45, -0.4], yaw: -6, pitch: 24, dist: 17.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B5, { look: [1.3, 0.45, -0.4], yaw: -2, pitch: 24, dist: 16.8, fov: 30, blur: 0, ease: MOVE.drift }],
    // the new cell
    [B5 + 1.0, { look: [-0.1, 0.45, 0.4], yaw: -12, pitch: 32, dist: 9.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B6, { look: [-0.1, 0.45, 0.4], yaw: -8, pitch: 32, dist: 9.5, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);
  const camS = rig([
    [B6, { look: [0.1, 1.0, -0.2], yaw: -5, pitch: 28, dist: 20.8, fov: 30, blur: 0 }],
    [END, { look: [0.1, 1.0, -0.2], yaw: 4, pitch: 28, dist: 20.3, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  /** One step of the recap. state: 1 = being told, 2 = told, 3 = enough, 4 = usually not needed. */
  const chip = (i, cx, cy, k, state) => {
    if (k <= 0) return;
    const w = 236;
    const h = 72;
    const x = clamp(cx - w / 2, 20, W - 20 - w);
    const y = cy - h / 2;
    const col = state === 1 ? acc : state === 3 ? C.green : state === 4 ? C.dim : C.paper;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 2.4);
    card(x, y, w, h, 1, { fill: state === 1 ? acc : C.panel, stroke: state === 1 ? acc : state === 3 ? C.green : 'rgba(236,231,221,0.28)', r: 18, shadow: 7 });
    serif(String(i + 1), x + 44, y + 51, 50, state === 1 ? C.ink : col, { align: 'center', weight: 600 });
    const ts = fit(NAMES[i], w - 92, 34, 800);
    disp(NAMES[i], x + 78, y + 48, ts, state === 1 ? C.ink : state === 4 ? C.dim : C.paper, { weight: 800 });
    ctx.restore();
  };

  function draw(t) {
    ST.begin();
    if (t < B6) {
      ST.zone('batt');
      // the back glass: up to show the cell, higher for the swap, then closed
      const up = E.inOutCubic(prog(t, B2 + 0.25, B2 + 1.15));
      const more = E.inOutCubic(prog(t, tBaru - 0.5, tBaru - 0.1));
      const close = E.inOutCubic(prog(t, tBaru + 0.9, tBaru + 1.5));
      const sw = E.inOutCubic(prog(t, tKembung - 0.25, tKembung + 0.9)) * (1 - E.inOutCubic(prog(t, tBaru + 0.2, tBaru + 0.5)));
      PH.userData.swell(0, sw);
      PH.userData.liftBack((up + 1.2 * more) * (1 - close));
      // the old cell is pulled out, the new one drops in
      const pull = E.inOutCubic(prog(t, tBaru - 0.4, tBaru + 0.3)) * (1 - E.inOutCubic(prog(t, tBaru + 0.35, tBaru + 0.8)));
      PH.userData.pullBattery(pull);
      const swap = t >= tBaru + 0.35;
      PH.userData.P.cell.visible = !swap;
      Z.cell.visible = swap;
      Z.cell.position.z = lerp(-0.9, -0.002, E.inCubic(prog(t, tBaru + 0.35, tBaru + 0.8)));
      Z.sign.visible = t >= B4;
      Z.sign.scale.setScalar(lerp(0.6, 1, E.outCubic(prog(t, B4 + 0.1, B4 + 0.6))));
      draw3d(ST.root, ST.cam(camB(t)), { ...ST.fx(t), alpha: 1 - prog(t, B6 - 0.25, B6) });
    } else {
      ST.zone('sum');
      ST.ui(ST.sum.phone, { mode: 'battery', pct: 13, bolt: '#7fd1a8', title: 'MENGISI', titleColor: '#7fd1a8', sub: 'KEMBALI NORMAL' });
      draw3d(ST.root, ST.cam(camS(t)), { ...ST.fx(t), alpha: prog(t, B6, B6 + 0.3) });
    }
  }

  const px = (p) => ST.pt(p[0], p[1], p[2]);

  function over(t) {
    if (t < B6) {
      plate('PENYEBAB 6', W / 2, 392, rise(t, tBaterai - 0.15) * span(t, tBaterai - 0.15, B2 + 0.1), { align: 'center', size: 44, fill: acc });
      if (t >= B2 && t < B3 + 0.4) {
        const o = span(t, B2 + 0.8, B3 + 0.2);
        meter(900, 1290, 120, 0.78, C.orange, rise(t, tTua - 0.2, 0.6) * o, { label: '78%', sub: 'KESEHATAN BATERAI' });
      }
      if (t >= B3 && t < B4 + 0.4) {
        const o = span(t, B3 + 0.8, B4 + 0.2);
        const a = px([-0.3, 0.25, 0.4]);
        stamp('KEMBUNG', a.x + 250, a.y - 190, 76, C.red, rise(t, tKembung - 0.1, 0.35) * o);
        ban(150, 1250, 34, rise(t, tJangan1 - 0.1, 0.4) * o);
        tag('JANGAN DICAS', 200, 1250, rise(t, tJangan1 - 0.1, 0.4) * o, { size: 30, color: C.red });
        ban(150, 1340, 34, rise(t, tJangan2 - 0.1, 0.4) * o);
        tag('JANGAN DITUSUK', 200, 1340, rise(t, tJangan2 - 0.1, 0.4) * o, { size: 30, color: C.red });
      }
      if (t >= B4 && t < B5 + 0.4) {
        const o = span(t, B4 + 0.8, B5 + 0.2);
        plate('SERVIS RESMI', W / 2, 392, rise(t, tServis - 0.15) * o, { align: 'center', size: 44, fill: acc });
        const a = px([2.4, 0.3, -1.4]);
        leader('GANTI BATERAI', a.x, a.y, a.x - 90, a.y + 215, acc, rise(t, tServis + 0.3, 0.45) * o, { sub: 'OLEH TEKNISI', size: 34 });
      }
      if (t >= B5) {
        const o = span(t, B5 + 0.6, B6 - 0.1);
        plate('BATERAI BARU', W / 2, 392, rise(t, tBaru2 - 0.2) * o, { align: 'center', size: 44, fill: C.green });
        const a = px([-0.3, 0.2, 0.4]);
        ok(a.x + 250, a.y - 170, 44, rise(t, tBaru + 0.9, 0.4) * o);
        meter(900, 1290, 120, 1, C.green, rise(t, tBaru2 - 0.1, 0.6) * o, { label: '100%', sub: 'KESEHATAN BATERAI' });
      }
    } else {
      const o = span(t, B6 + 0.3, END);
      plate('URUTAN CEKNYA', W / 2, 392, rise(t, B6 + 0.3) * span(t, B6 + 0.3, B7 + 0.1), { align: 'center', size: 44, fill: acc });
      for (let i = 0; i < 6; i++) {
        const a = px(SUMPOS[i]);
        const k = rise(t, tStep[i] - 0.12, 0.4) * o;
        const tDone = tSelesai - 0.3 + i * 0.08;
        const state = t < tDone ? (t < (tStep[i + 1] ?? 1e9) - 0.12 ? 1 : 2) : i < 5 ? 3 : 4;
        // front row: one line under the props; back row: above each prop, the phone's label beside it
        const cy = i < 3 ? 1310 : i === 4 ? a.y + 190 : a.y - 90;
        chip(i, i === 4 ? a.x - 300 : a.x, cy, k, state);
      }
      plate('SELESAI SEBELUM LANGKAH TERAKHIR', W / 2, 392, rise(t, tSelesai - 0.2) * span(t, tSelesai - 0.2, tThanks - 0.3), { align: 'center', size: 38, fill: C.green });
      plate('TERIMA KASIH SUDAH MENONTON', W / 2, 392, rise(t, tThanks, 0.4) * o, { align: 'center', size: 36, fill: C.panel, color: C.paper });
    }
  }

  return { draw, over };
}
