// Chapter 3 — the dirty port, enlarged. Lint packs the cavity, the plug cannot seat and the current
// breaks. A wooden toothpick clears it, a steel needle is refused, and the plug then seats.
import { ZONES } from './set.js';
import { seeded } from './geo.js';

export function c3(K, ST) {
  const { ctx, W, C, CH, s0, wt, prog, E, clamp, lerp, rise, span, rig, draw3d, plate, tag, leader, stamp, ok, ban, pulse, badge, sprite, MOVE } = K;
  const ch = CH.c3;
  const Z = ST.port;
  const M = Z.model;
  const MP = M.position;
  const ZX = ZONES.port;
  const B1 = s0('c3s1') - 0.3;
  const B3 = s0('c3s3') - 0.35;
  const B4 = s0('c3s4') - 0.35;
  const B5 = s0('c3s5') - 0.35;
  const B6 = s0('c3s6') - 0.35;
  const END = ch.end + 0.5;
  const tPort = wt('c3s1', 'port');
  const tDebu = wt('c3s2', 'debu');
  const tMenancap = wt('c3s3', 'menancap');
  const tTerputus = wt('c3s3', 'terputus');
  const tMatikan = wt('c3s4', 'matikan');
  const tTusuk = wt('c3s4', 'tusuk');
  const tLogam = wt('c3s5', 'logam');
  const tPin = wt('c3s5', 'pin');
  const tColok = wt('c3s6', 'colokkan');
  const tPick0 = B4 + 0.3;
  const tPick1 = tTusuk - 0.25;
  const tSweep0 = tTusuk - 0.2;
  const tSweep1 = tTusuk + 0.85;
  const acc = ch.accent;

  K.ev('whoosh', B1 - 0.1, { gain: 0.5 });
  K.ev('pop', tPort - 0.05, { gain: 0.6 });
  K.ev('pop', tDebu - 0.05, { gain: 0.5 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('thud', B3 + 1.0, { gain: 0.6 });
  K.ev('error', tTerputus - 0.05, { gain: 0.6 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tMatikan - 0.05, { gain: 0.5 });
  K.ev('tick', tSweep0 + 0.1, { gain: 0.5 });
  K.ev('tick', tSweep0 + 0.5, { gain: 0.5 });
  K.ev('tick', tSweep0 + 0.9, { gain: 0.5 });
  K.ev('whoosh', B5 + 0.05, { gain: 0.5 });
  K.ev('error', tLogam - 0.05, { gain: 0.6 });
  K.ev('whoosh', B6 + 0.1, { gain: 0.5 });
  K.ev('thud', tColok + 0.5, { gain: 0.6 });
  K.ev('chime', tColok + 0.75, { gain: 0.6 });

  // ---------------------------------------------------------------- cameras (macro, shallow focus)
  const cam = rig([
    [B1, { look: [0, 0.52, 0.9], yaw: -24, pitch: 13, dist: 6.6, fov: 30, blur: 8 }],
    [B3, { look: [0, 0.48, 0.95], yaw: -15, pitch: 11, dist: 4.3, fov: 30, blur: 8, ease: MOVE.drift }],
    // the plug arrives and stops short
    [B3 + 1.0, { look: [0.05, 0.52, 1.15], yaw: -32, pitch: 10, dist: 5.8, fov: 30, blur: 8, ease: MOVE.glide }],
    [B4, { look: [0.05, 0.52, 1.15], yaw: -28, pitch: 10, dist: 5.5, fov: 30, blur: 8, ease: MOVE.drift }],
    // the toothpick
    [B4 + 1.0, { look: [0, 0.47, 1.1], yaw: -20, pitch: 14, dist: 4.8, fov: 30, blur: 8, ease: MOVE.glide }],
    [B5, { look: [0, 0.47, 1.1], yaw: -14, pitch: 14, dist: 4.6, fov: 30, blur: 8, ease: MOVE.drift }],
    // the needle
    [B5 + 0.9, { look: [-0.1, 0.5, 1.15], yaw: 20, pitch: 11, dist: 5.2, fov: 30, blur: 8, ease: MOVE.glide }],
    [B6, { look: [-0.1, 0.5, 1.15], yaw: 24, pitch: 11, dist: 5.0, fov: 30, blur: 8, ease: MOVE.drift }],
    // the plug seats
    [B6 + 1.0, { look: [0.05, 0.52, 1.2], yaw: -54, pitch: 13, dist: 6.4, fov: 30, blur: 8, ease: MOVE.glide }],
    [END, { look: [0.05, 0.52, 1.2], yaw: -48, pitch: 12, dist: 6.0, fov: 30, blur: 8, ease: MOVE.drift }],
  ]);

  // dust that drifts in front of the port
  const rnd = seeded(7);
  const DUST = Array.from({ length: 18 }, () => ({ o: [(rnd() - 0.5) * 1.5, 0.22 + rnd() * 0.6, 0.9 + rnd() * 1.0], r: 0.012 + rnd() * 0.02, ph: rnd() * 6.28, sp: 0.3 + rnd() * 0.5 }));
  const dust = (t, k) =>
    k <= 0
      ? []
      : DUST.map((d) => sprite([ZX + d.o[0] + 0.05 * Math.sin(t * d.sp + d.ph), d.o[1] + 0.04 * Math.sin(t * d.sp * 0.7 + d.ph * 2), d.o[2] + 0.05 * Math.cos(t * d.sp * 0.8 + d.ph)], d.r, [0.78, 0.7, 0.6], 0.4 * k, false));

  /** Tip of the toothpick (zone-local): in from the right, along the floor of the cavity, out to the left. */
  const pickTip = (t) => {
    const a = E.outCubic(prog(t, tPick0, tPick1));
    const b = E.inOutCubic(prog(t, tSweep0, tSweep1));
    const c = E.inCubic(prog(t, tSweep1 + 0.05, tSweep1 + 0.95));
    let p = [lerp(1.5, 0.24, a), lerp(0.16, 0.412, a), lerp(2.7, 1.2, a)];
    p = [lerp(p[0], -0.24, b), p[1], lerp(p[2], 0.93, b)];
    p = [lerp(p[0], -1.5, c), lerp(p[1], 0.2, c), lerp(p[2], 2.5, c)];
    return p;
  };
  const PD = [-0.324, -0.094, -0.941]; // the direction the pick points
  const ND = [0.479, -0.053, -0.876]; // the direction the needle points
  const needleTip = (t) => {
    const a = E.outCubic(prog(t, B5 + 0.05, tLogam - 0.05));
    const r = E.inCubic(prog(t, B6 - 0.6, B6 + 0.1));
    return [lerp(lerp(-1.9, -0.05, a), -2.1, r), lerp(lerp(0.7, 0.47, a), 0.8, r), lerp(lerp(2.7, 1.24, a), 2.8, r)];
  };

  function draw(t) {
    ST.begin();
    ST.zone('port');
    // the plug: stops short on the lint, later seats
    let pz = 4.7;
    if (t >= B3 && t < B4 + 0.9) {
      const a = E.outCubic(prog(t, B3 + 0.1, B3 + 1.05));
      const back = E.inCubic(prog(t, B4 - 0.1, B4 + 0.7));
      pz = lerp(lerp(4.4, 1.47, a), 4.7, back);
    } else if (t >= B6 + 0.1) {
      pz = lerp(4.4, 1.05, E.outCubic(prog(t, B6 + 0.15, tColok + 0.5)));
    }
    Z.plug.visible = Z.cord.visible = pz < 4.65;
    Z.plug.position.set(0, 0.45, pz);
    Z.cord.userData.setPath([
      [0, 0.45, pz + 1.6],
      [0.03, 0.42, pz + 2.2],
      [0.35, 0.18, pz + 2.9],
      [1.1, 0.11, pz + 3.5],
      [2.4, 0.11, pz + 3.9],
    ]);
    // the toothpick
    const tip = pickTip(t);
    Z.pick.visible = t >= tPick0 && t < tSweep1 + 1.1;
    Z.pick.rotation.set(-0.1, Math.PI + 0.33, 0);
    Z.pick.position.set(tip[0] - PD[0] * 0.9, tip[1] - PD[1] * 0.9, tip[2] - PD[2] * 0.9);
    // the lint: each clump leaves with the tip when it passes, and drops on the bench on the way out
    const lumps = M.userData.lumps;
    const rest = M.userData.rest;
    for (let i = 0; i < lumps.length; i++) {
      const l = lumps[i];
      const r = rest[i];
      const off = [((i * 37) % 7) / 7 - 0.5, ((i * 53) % 5) / 5 - 0.5, ((i * 29) % 3) / 3 - 0.5];
      if (t < tSweep0 || tip[0] > r.p[0] + 0.03) {
        l.position.set(r.p[0], r.p[1], r.p[2]);
      } else {
        const tRel = tSweep1 + 0.3 + i * 0.03;
        const p0 = pickTip(Math.min(t, tRel));
        if (t < tRel) l.position.set(p0[0] + off[0] * 0.04 - MP.x, p0[1] - 0.012 + off[1] * 0.02 - MP.y, p0[2] + 0.02 + off[2] * 0.03 - MP.z);
        else {
          const f = prog(t, tRel, tRel + 0.4);
          l.position.set(p0[0] + off[0] * 0.14 - MP.x, lerp(p0[1] - 0.012, 0.03, f * f) - MP.y, p0[2] + 0.05 + off[2] * 0.1 - MP.z);
        }
      }
    }
    // the needle: comes in, stops, is turned away
    Z.needle.visible = t >= B5 && t < B6 + 0.15;
    const nt = needleTip(t);
    Z.needle.rotation.set(-0.06, Math.PI - 0.5, 0);
    Z.needle.position.set(nt[0] - ND[0] * 1.625, nt[1] - ND[1] * 1.625, nt[2] - ND[2] * 1.625);
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t, { sprites: dust(t, 1 - prog(t, B4 + 0.2, B4 + 1.0)) }));
  }

  const px = (p) => ST.pt(p[0], p[1], p[2]);

  function over(t) {
    plate('PENYEBAB 3', W / 2, 392, rise(t, tPort - 0.15) * span(t, tPort - 0.15, B3 + 0.1), { align: 'center', size: 44, fill: acc });
    if (t < B3 + 0.4) {
      const a = px([0.03, 0.415, 0.99]);
      leader('DEBU + SERAT KAIN', a.x, a.y, a.x + 170, a.y - 210, acc, rise(t, tDebu - 0.15, 0.45) * span(t, tDebu - 0.15, B3 + 0.2), { sub: 'MENUMPUK DI DASAR PORT' });
    }
    if (t >= B3 && t < B4 + 0.4) {
      const o = span(t, B3 + 0.9, B4 + 0.1);
      const a = px([0.1, 0.45, 1.0]);
      leader('TIDAK MENANCAP SEMPURNA', a.x, a.y, a.x - 210, a.y - 230, C.red, rise(t, tMenancap - 0.2, 0.45) * o, { size: 32 });
      stamp('ARUS TERPUTUS', W / 2 + 60, 1260, 70, C.red, rise(t, tTerputus - 0.1, 0.35) * o);
      pulse(a.x, a.y, t, tTerputus, C.red, { r0: 20, r1: 190 });
    }
    if (t >= B4 && t < B5 + 0.4) {
      const o = span(t, B4 + 0.2, B5 + 0.1);
      plate('MATIKAN HP', W / 2, 392, rise(t, tMatikan - 0.15) * o, { align: 'center', size: 44, fill: acc });
      const a = px(pickTip(t));
      leader('TUSUK GIGI KAYU / PLASTIK', a.x, a.y, a.x + 120, a.y - 250, acc, rise(t, tTusuk - 0.2, 0.45) * span(t, tTusuk - 0.2, tSweep1 + 0.5), { size: 32 });
    }
    if (t >= B5 && t < B6 + 0.3) {
      const o = span(t, B5 + 0.5, B6 + 0.1);
      plate('JANGAN LOGAM', W / 2, 392, rise(t, tLogam - 0.2) * o, { align: 'center', size: 44, fill: C.red, color: '#fff' });
      const nt = needleTip(t);
      const m = px([nt[0] - ND[0] * 0.2, nt[1] - ND[1] * 0.2, nt[2] - ND[2] * 0.2]);
      ban(m.x + 30, m.y - 120, 70, rise(t, tLogam - 0.1, 0.4) * o);
      const p = px([0, 0.45, 1.0]);
      leader('PIN BISA RUSAK', p.x, p.y, p.x + 230, p.y + 210, C.red, rise(t, tPin - 0.15, 0.45) * o, { sub: 'DI DALAM PORT' });
    }
    if (t >= B6) {
      const o = span(t, B6 + 0.3, END);
      plate('KEMBALI MENGISI', W / 2, 392, rise(t, tColok + 0.55) * o, { align: 'center', size: 44, fill: C.green });
      const a = px([0, 0.66, 1.55]);
      ok(a.x + 190, a.y - 120, 44, rise(t, tColok + 0.75, 0.4) * o);
    }
  }

  return { draw, over };
}
