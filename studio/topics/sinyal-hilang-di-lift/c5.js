// Chapter 5 — the good news, then the practical advice. The phone is not broken: a scan through
// its parts says so. The battery does drain faster, because the phone keeps searching. To call,
// step out of the lift for a moment. A building with Wi-Fi can carry the call over Wi-Fi. And a
// signal that drops for a moment is no reason to panic: it comes back with the door.
import { THREE, box, cyl, mat, lin } from '../../web/engine/pro3d.js';
import { rslab, flat, up } from './props.js';
import { DW, DH, WAVE } from './set.js';
import { DIM } from './models.js';

export function c5(K, ST) {
  const { ctx, W, C, CH, s0, s1, wt, prog, E, clamp, lerp, rise, span, rig, P, at, draw3d, disp, mono, plate, card, ok, stamp, leader, ico, emit, rel, focusOn, bigNum, pulse, rr, MOVE, TAU } = K;
  const { M } = ST;
  const ch = CH.c5;
  const acc = ch.accent;
  const B = s0('c5s2') - 0.35;
  const Cc = s0('c5s3') - 0.35;
  const D = s0('c5s4') - 0.35;
  const E5 = s0('c5s5') - 0.35;
  const END = ch.end + 0.5;
  const tKabar = wt('c5s1', 'Kabar');
  const tHP = wt('c5s1', 'HP');
  const tTidak = wt('c5s1', 'tidak');
  const tBaterai = wt('c5s2', 'baterai');
  const tMencari = wt('c5s2', 'mencari');
  const tPerlu = wt('c5s3', 'perlu');
  const tKeluar = wt('c5s3', 'keluarlah');
  const tSebentar = wt('c5s3', 'sebentar');
  const tWiFi = wt('c5s4', 'Wi-Fi');
  const tPanggilan = wt('c5s4', 'panggilan');
  const tHilang5 = wt('c5s5', 'hilang');
  const tTidak5 = wt('c5s5', 'tidak');

  K.ev('whoosh', ch.start + 0.1, { gain: 0.5 });
  K.ev('pop', tKabar, { gain: 0.5 });
  K.ev('tick', tHP - 0.2, { gain: 0.4 });
  K.ev('pop', tTidak, { gain: 0.6 });
  K.ev('whoosh', B, { gain: 0.5 });
  K.ev('pop', tBaterai, { gain: 0.5 });
  K.ev('tick', tMencari, { gain: 0.5 });
  K.ev('whoosh', Cc, { gain: 0.5 });
  K.ev('whoosh', tKeluar - 0.5, { gain: 0.6 });
  K.ev('pop', tSebentar, { gain: 0.5 });
  K.ev('whoosh', D, { gain: 0.5 });
  K.ev('pop', tWiFi, { gain: 0.5 });
  K.ev('pop', tPanggilan, { gain: 0.6 });
  K.ev('whoosh', E5, { gain: 0.5 });
  K.ev('thud', tHilang5 + 0.55, { gain: 0.5 });
  K.ev('pop', tTidak5, { gain: 0.6 });

  // ---------------------------------------------------------------- cameras
  const camA = rig(
    [
      [ch.start, { look: [0.6, 16.6, -12.6], yaw: 4, pitch: 1.2, dist: 36, fov: 44, blur: 50 }],
      [B, { look: [0.6, 16.6, -12.6], yaw: 1, pitch: 1, dist: 33, fov: 44, blur: 50 }],
    ],
    { flow: true },
  );
  const camB = rig(
    [
      [B, { look: [0.4, 16.6, -12.6], yaw: 2, pitch: 1.1, dist: 34, fov: 44, blur: 46 }],
      [Cc, { look: [0.4, 16.6, -12.6], yaw: -2, pitch: 1, dist: 32, fov: 44, blur: 46 }],
    ],
    { flow: true },
  );
  // out of the cabin, through the doors, into the lobby
  const camC = rig([
    [Cc, { look: [0.2, 16.2, -12.6], yaw: 2, pitch: 1.4, dist: 56, fov: 50, blur: 30 }],
    [tKeluar - 0.5, { look: [0.2, 16.2, -12.6], yaw: 1, pitch: 1.4, dist: 54, fov: 50, blur: 30 }],
    [tKeluar + 0.95, { look: [5.5, 18.2, -44], yaw: -3, pitch: 2, dist: 23.5, fov: 50, blur: 26, ease: MOVE.glide }],
  ]);
  const camD = rig(
    [
      [D, { look: [5.5, 18.2, -44], yaw: -5, pitch: 2, dist: 24, fov: 50, blur: 14 }],
      [E5, { look: [5.5, 18.2, -44], yaw: -2, pitch: 2, dist: 22.5, fov: 50, blur: 14 }],
    ],
    { flow: true },
  );
  const camE = rig(
    [
      [E5, { look: [0.2, 16.4, -12.6], yaw: 2, pitch: 1.4, dist: 58, fov: 50, blur: 30 }],
      [END, { look: [0.2, 16.4, -12.6], yaw: -2, pitch: 1.2, dist: 55, fov: 50, blur: 30 }],
    ],
    { flow: true },
  );

  // ---------------------------------------------------------------- the lobby's Wi-Fi access point
  const AP = [3.0, 20.8, -37];
  const ap = new THREE.Group();
  {
    const white = mat({ color: lin('#e4e2da'), rough: 0.4, env: 0.3 });
    const dark = mat({ color: lin('#1b1d21'), rough: 0.5, env: 0.2 });
    ap.add(flat(rslab(3.4, 3.4, 0.55, 0.6, white, 0.08)));
    const rod = up(new THREE.Mesh(cyl(0.07, 11.2, 8), dark));
    rod.position.y = 0.25 + 5.6;
    ap.add(rod);
    const led = mat({ color: [0, 0, 0], emissive: [0.3, 1.6, 0.7], unlit: true });
    const l = new THREE.Mesh(box(0.9, 0.05, 0.14), led);
    l.position.set(0, -0.29, 1.25);
    ap.add(l);
    ap.position.set(AP[0], AP[1], AP[2]);
    ap.traverse((o) => {
      o.userData.noShadow = true;
      o.userData.noReflect = true;
    });
    ap.visible = false;
    ST.lobby.add(ap);
  }
  const GREEN = [0.5, 1.1, 0.7];
  const A = [1, 0, 0];
  const Bv = [0, 1, 0];
  const ZR = -11.5; // the wave fronts sit just inside the door wall
  /** Wave fronts that only exist inside the open gap of the doors (k = how far they are open). */
  const gapWaves = (out, t, k, o = {}) => {
    if (k < 0.03) return;
    const hw = DW * k - 0.15;
    emit(out, t, { c: [0, 15, ZR], a: A, b: Bv, t0: o.t0 ?? 0, speed: 7, gap: 2.3, n: 7, rMin: 0.5, rMax: 16.5, w: 0.3, col: o.col || WAVE.blue, alpha: (o.alpha ?? 0.9) * clamp(k * 1.6), loop: true, rect: [-hw, 0.4, hw, DH - 0.4] });
  };
  const ui = (t, o) => {
    const b = o.bars ?? 0;
    ST.ui({
      bars: b,
      dbm: b > 0.3 ? (o.dbm ?? -115 + 62 * (b / 5)) : null,
      status: o.status ?? (b >= 3 ? 'Sinyal kuat' : b >= 0.8 ? 'Sinyal lemah' : 'Tidak ada layanan'),
      searching: o.searching ?? (b < 0.5 ? 1 : 0),
      phase: t * 0.8,
      battery: o.battery ?? 0.72,
      low: (o.battery ?? 0.72) < 0.2 ? 1 : 0,
      wifi: o.wifi,
      call: o.call,
      card: o.card,
      cardSub: o.cardSub,
    });
  };
  /** Screen rectangle of the phone (canvas pixels) for the scan line. */
  const rectOf = () => {
    const pts = [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1],
    ].map(([sx, sy]) => {
      const w = at(M, (sx * DIM.w) / 2, (sy * DIM.h) / 2, DIM.d / 2);
      return P(w[0], w[1], w[2]);
    });
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  };

  function draw(t) {
    if (t < B) {
      // the phone, scanned: every part is in place, it simply hears nothing
      ST.begin();
      ST.zone('cabin');
      ST.door(0);
      ST.indicator(1, 1);
      ui(t, {});
      M.userData.xray(0.8 * E.inOutCubic(prog(t, tHP - 0.35, tHP + 0.45)));
      const cam = camA(t);
      const ph = rel(cam, 0.55, -0.35, 9);
      ST.hold(M, ph, cam.pos);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: 0, dust: 0.5 }));
    } else if (t < Cc) {
      // the battery: the search never stops, so the charge goes down faster
      ST.begin();
      ST.zone('cabin');
      ST.door(0);
      ST.indicator(1, 1);
      const bat = lerp(0.72, 0.34, E.inOutCubic(prog(t, tBaterai - 0.1, s1('c5s2') - 0.15)));
      ui(t, { battery: bat });
      const cam = camB(t);
      const ph = rel(cam, 1.06, -0.4, 9.9);
      ST.hold(M, ph, cam.pos);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: 0, dust: 0.5 }));
    } else if (t < D) {
      // the doors open and the phone leaves the cabin: the bars come back outside
      ST.begin();
      const k = E.inOutCubic(prog(t, tPerlu - 0.1, tKeluar - 0.5));
      const cam = camC(t);
      ST.zone(cam.pos[2] < -12.8 ? 'lobby' : 'cabin');
      ST.door(k);
      ST.indicator(1, 1);
      const ph = rel(cam, 0.9, -1.25, 10.5);
      ST.hold(M, ph, cam.pos);
      const kOut = E.inOutCubic(prog(-ph[2], 6, 16));
      ui(t, { bars: 4.6 * kOut });
      const out = [];
      gapWaves(out, t, k, { t0: tPerlu - 0.6 });
      ST.waves.set(out);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: k, dust: 0.4 }));
    } else if (t < E5) {
      // the lobby: the building's Wi-Fi reaches the phone, so the call can run over Wi-Fi
      ST.begin();
      ST.zone('lobby');
      ST.door(1);
      ap.visible = true;
      const kWifi = rise(t, tWiFi - 0.25, 0.8);
      const kCall = rise(t, tPanggilan - 0.15, 0.5);
      const sec = Math.max(0, Math.floor(t - (tPanggilan - 0.05)));
      ui(t, { bars: 5, dbm: -51, wifi: kCall, call: kCall, card: kCall > 0.5 ? 'Panggilan Wi-Fi' : undefined, cardSub: kCall > 0.5 ? '00:' + String(sec).padStart(2, '0') : undefined });
      const cam = camD(t);
      const ph = rel(cam, 0.9, -1.25, 10.5);
      ST.hold(M, ph, cam.pos);
      const out = [];
      emit(out, t, { c: [AP[0], AP[1] - 0.3, AP[2] + 0.3], a: A, b: Bv, t0: tWiFi - 1.2, speed: 6, gap: 2.6, n: 9, rMin: 1.6, rMax: 30, w: 0.26, col: GREEN, alpha: 0.8 * kWifi, loop: true, a0: Math.PI, a1: TAU, rect: [-17, 0.5, 17, AP[1] - 0.6] });
      ST.waves.set(out);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: 1 }));
    } else {
      // back in the cabin: the door shuts for a moment and the bars fall, then it opens again
      ST.begin();
      ST.zone('cabin');
      const k = 1 - E.inOutCubic(prog(t, tHilang5 - 0.2, tHilang5 + 0.6)) + E.inOutCubic(prog(t, tTidak5 + 0.25, tTidak5 + 1.0));
      ST.door(k);
      ST.indicator(1, 1);
      ui(t, { bars: 4.6 * clamp(k) });
      const cam = camE(t);
      const ph = rel(cam, -0.95, -1.0, 10.4);
      ST.hold(M, ph, cam.pos);
      const out = [];
      gapWaves(out, t, k, { t0: E5 - 1.5 });
      ST.waves.set(out);
      draw3d(ST.root, focusOn(cam, ph), ST.fx(t, { door: k, dust: 0.4 }));
    }
  }

  function over(t) {
    if (t < B) {
      const out = span(t, ch.start + 0.2, B);
      plate('KABAR BAIKNYA', W / 2, 440, rise(t, tKabar - 0.1) * (1 - prog(t, tTidak - 0.4, tTidak - 0.15)) * out, { align: 'center', size: 46 });
      // the scan line
      const ks = prog(t, tHP - 0.3, tHP + 0.9);
      if (ks > 0 && ks < 1) {
        const r = rectOf();
        const y = lerp(r.y0, r.y1, E.inOutCubic(ks));
        const g = ctx.createLinearGradient(0, y - 90, 0, y);
        g.addColorStop(0, 'rgba(141,184,154,0)');
        g.addColorStop(1, 'rgba(141,184,154,0.34)');
        ctx.save();
        ctx.globalAlpha *= Math.min(1, ks * 6, (1 - ks) * 6);
        ctx.fillStyle = g;
        ctx.fillRect(r.x0 - 16, y - 90, r.x1 - r.x0 + 32, 90);
        ctx.fillStyle = acc;
        ctx.fillRect(r.x0 - 16, y, r.x1 - r.x0 + 32, 3);
        ctx.restore();
      }
      const k = rise(t, tTidak - 0.1, 0.35) * out;
      stamp('TIDAK RUSAK', W / 2, 480, 84, acc, k);
      ok(W / 2 + 330, 410, 44, rise(t, tTidak + 0.15, 0.4) * out);
    } else if (t < Cc) {
      const out = span(t, B + 0.1, Cc);
      const bat = lerp(0.72, 0.34, E.inOutCubic(prog(t, tBaterai - 0.1, s1('c5s2') - 0.15)));
      const k = rise(t, tBaterai - 0.25) * out;
      card(56, 690, 460, 400, k, { fill: C.panel, accent: C.orange });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        // the cell
        const bx = 100;
        const by = 740;
        const bw = 330;
        const bh = 150;
        rr(ctx, bx, by, bw, bh, 24);
        ctx.lineWidth = 6;
        ctx.strokeStyle = C.paper;
        ctx.stroke();
        rr(ctx, bx + bw + 8, by + bh * 0.3, 16, bh * 0.4, 6);
        ctx.fillStyle = C.paper;
        ctx.fill();
        const col = bat > 0.5 ? C.paper : bat > 0.3 ? C.orange : C.red;
        rr(ctx, bx + 18, by + 18, Math.max(10, (bw - 36) * clamp(bat)), bh - 36, 12);
        ctx.fillStyle = col;
        ctx.fill();
        bigNum(Math.round(bat * 100), 100, 1020, 124, C.paper, { unit: '%', unitK: 0.36, unitColor: C.dim });
        mono('BATERAI', 318, 962, 24, C.orange, { ls: 3 });
        mono('LEBIH CEPAT HABIS', 100, 1064, 22, C.dim, { ls: 2 });
        ctx.restore();
      }
      const w = at(M, -0.336, -0.774, DIM.d / 2 + 0.004);
      const p = P(w[0], w[1], w[2]);
      pulse(p.x, p.y, t, tMencari - 0.1, acc, { r0: 12, r1: 96, life: 0.8, lw: 5 });
      pulse(p.x, p.y, t, tMencari + 0.5, acc, { r0: 12, r1: 96, life: 0.8, lw: 5 });
      leader('MENCARI JARINGAN', p.x, p.y, 300, 1330, acc, rise(t, tMencari - 0.1) * out, { sub: 'TERUS-MENERUS' });
    } else if (t < D) {
      const out = span(t, Cc + 0.1, D);
      plate('KELUAR DARI LIFT', W / 2, 440, rise(t, tKeluar - 0.1) * out, { align: 'center', size: 48, fill: acc });
      plate('SINYAL KEMBALI', 320, 1290, rise(t, tSebentar - 0.1) * out, { align: 'center', size: 46 });
    } else if (t < E5) {
      const out = span(t, D + 0.1, E5);
      const p = P(AP[0], AP[1] - 0.2, AP[2]);
      leader('WI-FI GEDUNG', p.x, p.y, 250, 860, acc, rise(t, tWiFi - 0.1) * out, { sub: 'TERHUBUNG KE INTERNET' });
      plate('PANGGILAN WI-FI', W / 2, 440, rise(t, tPanggilan - 0.1) * out, { align: 'center', size: 48, fill: acc });
      const k = rise(t, tPanggilan + 0.25, 0.4) * out;
      card(60, 1180, 500, 130, k, { fill: C.panel, accent: acc });
      if (k > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(k * 2.4);
        ico('wifi', 130, 1245, 70, acc, 7);
        disp('TETAP BISA MENELPON', 190, 1262, 34, C.white, { weight: 800 });
        ctx.restore();
      }
    } else {
      const out = span(t, E5 + 0.1, END);
      plate('SINYAL HILANG SEBENTAR', W / 2, 440, rise(t, tHilang5 - 0.1) * (1 - prog(t, tTidak5 - 0.4, tTidak5 - 0.15)) * out, { align: 'center', size: 44 });
      const k = rise(t, tTidak5 - 0.1, 0.35) * out;
      plate('TIDAK PERLU PANIK', W / 2, 440, k, { align: 'center', size: 50, fill: acc });
      ok(W / 2 + 300, 400, 40, rise(t, tTidak5 + 0.2, 0.4) * out);
    }
  }
  return { draw, over };
}
