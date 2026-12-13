// Chapter 4 — inside the phone: the charging chip steps 9 V down to about 4 V and regulates the current.
import { phoneModel, chargerModel } from './models.js';

export function chapter4(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, stamp, callout, ring, verdict, pop, prog, E, clamp, lerp, rr, rgba, card, battery, bolt, P, faceOn, screenUI, bigPill, print100, draw3d, orbit, TAU, THREE } = K;
  const acc = CH.c4.accent;
  const root = new THREE.Group();
  const phone = phoneModel();
  phone.rotation.x = -Math.PI / 2;
  phone.position.set(0, 0.09, 0);
  root.add(phone);
  const ud = phone.userData;
  const frameMat = ud.body.children[0].material;
  const charger = chargerModel();
  root.add(charger);

  const tA = s0('c4s1');
  const tLihat = w0('c4s1', 2);
  const tDalam = w0('c4s1', 4);
  const tB = s0('c4s2');
  const t9V = w0('c4s2', 1);
  const tTurun = w0('c4s2', 4);
  const tChip = w0('c4s2', 6);
  const tJadi = w0('c4s2', 9);
  const t4V = w0('c4s2', 11);
  const tBaterai = w0('c4s2', 14);
  const tC = s0('c4s3');
  const tArus = w0('c4s3', 0);
  const tDiatur = w0('c4s3', 6);
  const tD = s0('c4s4');
  const tBesar = w0('c4s4', 0);
  const tMengecil = w0('c4s4', 4);
  const tBerhenti = w0('c4s4', 9);
  const tE = s0('c4s5');
  const tPanas = w0('c4s5', 3);
  const tTurunkan = w0('c4s5', 7);
  const tF = s0('c4s6');
  const tSensor = w0('c4s6', 1);
  const tPengaman = w0('c4s6', 4);
  const tPengatur = w0('c4s6', 7);
  const tG = s0('c4s7');
  const tMengatur = w0('c4s7', 2);
  const tHP = w0('c4s7', 4);
  const tBukan = w0('c4s7', 5);
  const end = s1('c4s7') + 0.45;

  ev('whoosh', tA - 0.2);
  ev('pop', tA, { gain: 0.7 });
  ev('whoosh', tLihat - 0.1, { gain: 0.8 });
  ev('pop', tDalam + 0.5, { gain: 0.7 });
  ev('pop', t9V);
  ev('tick', tTurun, { gain: 0.8 });
  ev('ding', tChip, { gain: 0.7 });
  ev('tick', tJadi, { gain: 0.8 });
  ev('pop', t4V);
  ev('chime', tBaterai, { gain: 0.5 });
  ev('whoosh', tC - 0.15, { gain: 0.6 });
  ev('pop', tArus, { gain: 0.7 });
  ev('pop', tDiatur, { gain: 0.7 });
  ev('pop', tBesar, { gain: 0.8 });
  ev('pop', tMengecil, { gain: 0.8 });
  ev('pop', tBerhenti, { gain: 0.8 });
  ev('click', tBerhenti + 0.5, { gain: 0.8 });
  ev('error', tPanas, { gain: 0.6 });
  ev('tick', tTurunkan, { gain: 0.8 });
  ev('whoosh', tF - 0.4, { gain: 0.7 });
  ev('ding', tSensor, { gain: 0.6 });
  ev('ding', tPengaman, { gain: 0.6 });
  ev('ding', tPengatur, { gain: 0.6 });
  ev('whoosh', tG - 0.3);
  ev('thud', tHP);
  ev('ding', tHP + 0.12, { gain: 0.6 });
  ev('error', tBukan + 0.1, { gain: 0.7 });

  // charging curve: full current when empty, tapering near full, zero when full
  const curve = (u) => (u <= 0.4 ? 1 : u <= 0.9 ? lerp(1, 0.14, (u - 0.4) / 0.5) : lerp(0.14, 0, (u - 0.9) / 0.1));
  const fill = (t) => 0.05 + 0.25 * prog(t, tBesar, tMengecil) + 0.5 * prog(t, tMengecil, tBerhenti) + 0.2 * prog(t, tBerhenti, tBerhenti + 0.7);
  const heat = (t) => prog(t, tE + 0.1, tPanas + 0.4) * (1 - 0.55 * prog(t, tTurunkan, tTurunkan + 0.8));
  const current = (t) => curve(fill(t)) * lerp(1, 0.45, prog(t, tPanas, tTurunkan + 0.5));

  const thermo = (x, y, h, k, color) => {
    const w = 22;
    ctx.save();
    rr(ctx, x - w / 2, y - h / 2, w, h, w / 2);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.stroke();
    const fh = (h - 16) * clamp(k);
    if (fh > 2) {
      rr(ctx, x - w / 2 + 6, y + h / 2 - 8 - fh, w - 12, fh + 4, (w - 12) / 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y + h / 2 + 8, 20, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.stroke();
    ctx.restore();
  };

  const chart = (t, k) => {
    const x = 90;
    const y = 1150;
    const w = 900;
    const h = 280;
    const f = fill(t);
    const cur = current(t);
    const hot = heat(t);
    card(x, y, w, h, { glow: hot > 0.3 ? C.red : acc, glowA: 0.18 });
    const ax = x + 100;
    const ay = y + 40;
    const aw = 560;
    const ah = 170;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax, ay + ah);
    ctx.lineTo(ax + aw, ay + ah);
    ctx.stroke();
    sans('ARUS', ax - 18, ay + 8, 24, 'rgba(255,255,255,0.62)', { baseline: 'middle', align: 'right' });
    sans('BATERAI', ax + aw / 2, ay + ah + 40, 24, 'rgba(255,255,255,0.62)', { baseline: 'middle', align: 'center' });
    const pt = (u) => [ax + aw * u, ay + ah * (1 - curve(u))];
    // area under the curve up to the current charge
    ctx.beginPath();
    ctx.moveTo(ax, ay + ah);
    for (let i = 0; i <= 60; i++) {
      const u = (i / 60) * f;
      const [px, py] = pt(u);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(ax + aw * f, ay + ah);
    ctx.closePath();
    ctx.fillStyle = rgba(acc, 0.16);
    ctx.fill();
    // the curve itself, drawn in
    ctx.strokeStyle = rgba(acc, 0.9);
    ctx.lineWidth = 6;
    ctx.beginPath();
    const m = Math.max(1, Math.round(60 * k));
    for (let i = 0; i <= m; i++) {
      const [px, py] = pt(i / 60);
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
    // live point
    const dx = ax + aw * f;
    const dy = ay + ah * (1 - cur);
    ctx.setLineDash([8, 10]);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx, ay + ah);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.shadowColor = rgba(acc, 0.9);
    ctx.shadowBlur = 22;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(dx, dy, 13, 0, TAU);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 5;
    ctx.strokeStyle = acc;
    ctx.stroke();
    if (hot > 0.05) {
      ctx.globalAlpha = clamp(hot * 1.5);
      sans('ARUS TURUN', dx - 20, dy - 44, 26, C.red, { baseline: 'middle', align: 'right' });
      ctx.globalAlpha = 1;
    }
    // battery + temperature
    battery(x + w - 112, y + 132, 84, 150, f, C.green);
    mono(`${Math.round(f * 100)}%`, x + w - 112, y + 246, 34, '#ffffff', { align: 'center', baseline: 'middle' });
    thermo(x + w - 206, y + 118, 100, 0.12 + 0.8 * hot, hot > 0.3 ? C.red : acc);
  };

  function state(t) {
    const kin = pop(t, tA - 0.1, 0.5);
    phone.visible = kin > 0;
    phone.scale.setScalar(Math.max(0.001, kin));
    const e = E.inOutCubic(prog(t, tLihat - 0.1, tDalam + 0.6)) * (1 - E.inOutCubic(prog(t, tG - 0.35, tG + 0.45)));
    ud.body.position.x = -2.05 * e;
    ud.inner.position.x = 0;
    ud.screen.position.x = 2.05 * e;
    ud.inner.position.z = 0.9 * e;
    ud.screen.position.z = 0.075 + 1.75 * e;
    ud.chipMat.emissiveIntensity = 2.6 * prog(t, tChip - 0.1, tChip + 0.3);
    ud.sensMat.emissiveIntensity = 2.8 * prog(t, tSensor - 0.1, tSensor + 0.25);
    ud.protMat.emissiveIntensity = 2.8 * prog(t, tPengaman - 0.1, tPengaman + 0.25);
    ud.regMat.emissiveIntensity = 2.8 * prog(t, tPengatur - 0.1, tPengatur + 0.25);
    ud.battMat.emissive.set(C.green);
    ud.battMat.emissiveIntensity = 0.3 * prog(t, tBaterai - 0.1, tBaterai + 0.4);
    frameMat.emissive.set(C.red);
    frameMat.emissiveIntensity = 0.3 * heat(t);
    const kc = pop(t, tBukan - 0.15, 0.45);
    charger.visible = kc > 0;
    charger.scale.setScalar(Math.max(0.001, kc) * 0.5);
    charger.position.set(-2.5, 0, 2.2);
    charger.rotation.y = 0.7;
    charger.userData.ledMat.emissiveIntensity = 0;
    return e;
  }

  const chipAt = (name, t) => {
    const m = ud[name];
    m.updateWorldMatrix(true, false);
    const v = m.getWorldPosition(new THREE.Vector3());
    return P(v.x, v.y + 0.04, v.z);
  };

  function scene(t) {
    stage(t, tA, end, (t) => {
      const e = state(t);
      const kz = E.inOutCubic(prog(t, tF - 0.45, tF + 0.45)) * (1 - E.inOutCubic(prog(t, tG - 0.45, tG + 0.25)));
      const kUp = E.inOutCubic(prog(t, tC - 0.3, tC + 0.5)) * (1 - prog(t, tG - 0.45, tG - 0.05));
      const tg = [0, lerp(1.2, 1.9, kUp * (1 - kz)), lerp(0, -0.85, kz)];
      const yaw = lerp(lerp(0.45, 0.22, prog(t, tA, tF)), 0.08, kz);
      draw3d(root, orbit(tg, yaw, 0.8, lerp(27, 17, kz)), tg, { r: 4.6, center: [0, 0], accent: acc });
      if (charger.visible) print100(charger, 1);
      const f = fill(t);
      faceOn(ud.screen, 0, 0, 0.022, 0.7, 0, 0.022, 0, -1.5, 0.022, () => screenUI(1, t < tC ? 0.12 : f));
      // charge level on the battery itself
      const kb = prog(t, tDalam + 0.5, tDalam + 0.9) * (1 - prog(t, tG - 0.3, tG));
      if (kb > 0) {
        faceOn(ud.batt, 0, 0, 0.05, 0.5, 0, 0.05, 0, -0.85, 0.05, () => {
          ctx.save();
          ctx.globalAlpha *= kb;
          rr(ctx, -30, -50, 60, 104, 11);
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#e8ecf8';
          ctx.stroke();
          rr(ctx, -10, -60, 20, 9, 3);
          ctx.fillStyle = '#e8ecf8';
          ctx.fill();
          const fh = 90 * clamp(f);
          if (fh > 3) {
            rr(ctx, -24, 48 - fh, 48, fh, 6);
            ctx.fillStyle = C.green;
            ctx.fill();
          }
          if (current(t) > 0.05) bolt(0, 0, 44, '#ffd60a');
          ctx.restore();
        });
      }
      // current flowing from the chip into the battery
      const kf = prog(t, tArus, tArus + 0.4) * (1 - prog(t, tG - 0.4, tG - 0.1));
      if (kf > 0) {
        const cur = current(t);
        const n = Math.round(2 + 6 * cur);
        const a = chipAt('chip', t);
        const b = chipAt('batt', t);
        ctx.save();
        ctx.globalAlpha *= kf;
        for (let i = 0; i < n; i++) {
          const u = (t * 1.3 + i / n) % 1;
          const x = lerp(a.x, b.x, u);
          const y = lerp(a.y, b.y - 30, u);
          ctx.fillStyle = i % 2 ? acc : '#ffffff';
          ctx.shadowColor = rgba(acc, 0.9);
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
      // ---- 9 V in, about 4 V out
      const kd = 1 - prog(t, tC - 0.35, tC - 0.05);
      if (kd > 0 && t > t9V - 0.1) {
        const y = 430;
        ctx.save();
        ctx.globalAlpha *= kd;
        const k9 = pop(t, t9V, 0.36);
        bigPill('9V', 180, y, acc, k9, { fs: 64, h: 104 });
        sans('DARI CHARGER', 180, y + 94, 26, 'rgba(255,255,255,0.62)', { align: 'center', baseline: 'middle', alpha: clamp(k9) });
        K.arrow(ctx, 276, y, 344, y, acc, 12, 40, E.outCubic(prog(t, tTurun, tTurun + 0.3)));
        const pc = chipAt('chip', t);
        callout('CHIP PENGISI DAYA', 372, y - 32, pc.x, pc.y, acc, pop(t, tChip, 0.36), { h: 64, fs: 29, from: 'bottom' });
        K.arrow(ctx, 736, y, 804, y, C.green, 12, 40, E.outCubic(prog(t, tJadi, tJadi + 0.3)));
        const k4 = pop(t, t4V, 0.36);
        bigPill('4V', 900, y, C.green, k4, { fs: 64, h: 104 });
        sans('KE BATERAI', 900, y + 94, 26, 'rgba(255,255,255,0.62)', { align: 'center', baseline: 'middle', alpha: clamp(k4) });
        ring(pc.x, pc.y, t, tChip, acc, { r0: 14, r1: 120, lw: 6 });
        const pb = chipAt('batt', t);
        ring(pb.x, pb.y, t, tBaterai, C.green, { r0: 30, r1: 170, lw: 6 });
        ctx.restore();
      }
      // ---- current vs charge
      const kc = prog(t, tC - 0.05, tC + 0.3) * (1 - prog(t, tG - 0.35, tG - 0.05));
      if (kc > 0) {
        ctx.save();
        ctx.globalAlpha *= kc;
        ctx.translate(0, (1 - E.outCubic(kc)) * 40);
        chart(t, E.outCubic(prog(t, tC, tC + 0.9)));
        ctx.restore();
        ring(90 + 100 + 560 * fill(t), 1150 + 40 + 170 * (1 - current(t)), t, tBesar, acc, { r0: 12, r1: 90, lw: 5 });
        ring(90 + 100 + 560 * fill(t), 1150 + 40 + 170 * (1 - current(t)), t, tMengecil, acc, { r0: 12, r1: 90, lw: 5 });
        ring(90 + 100 + 560 * fill(t), 1150 + 40 + 170 * (1 - current(t)), t, tBerhenti + 0.5, C.green, { r0: 12, r1: 90, lw: 5 });
      }
      if (t > tPanas - 0.05 && t < tF - 0.2) {
        const kh = pop(t, tPanas, 0.36) * (1 - prog(t, tF - 0.5, tF - 0.2));
        bigPill('PANAS', 540, 400, C.red, kh, { fs: 48, h: 92 });
      }
      // ---- the three helpers on the board
      const kz2 = prog(t, tF - 0.1, tF + 0.2) * (1 - prog(t, tG - 0.35, tG - 0.05));
      if (kz2 > 0) {
        ctx.save();
        ctx.globalAlpha *= kz2;
        const items = [
          ['SENSOR SUHU', 'sens', tSensor, C.orange, 30],
          ['PENGAMAN BATERAI', 'prot', tPengaman, C.green, 345],
          ['PENGATUR ARUS', 'reg', tPengatur, C.cyan, 730],
        ];
        for (const [lab, name, tt, col, x] of items) {
          const k = pop(t, tt, 0.36);
          if (k <= 0) continue;
          const p = chipAt(name, t);
          callout(lab, x, 372, p.x, p.y, col, clamp(k), { h: 62, fs: 28, from: 'bottom' });
          ring(p.x, p.y, t, tt, col, { r0: 10, r1: 80, lw: 5 });
        }
        ctx.restore();
      }
      // ---- the phone is in charge
      if (t > tHP - 0.05) {
        stamp('HP YANG MENGATUR', 540, 440, t, tHP, C.green, { icon: 'check', fs: 68, rot: -0.06 });
        if (charger.visible) {
          const pc = P(-2.5, 1.0, 2.2);
          verdict('cross', pc.x + 120, pc.y - 40, 34, t, tBukan + 0.1, C.red);
          sans('CHARGER', pc.x + 120, pc.y + 30, 28, 'rgba(255,255,255,0.7)', { align: 'center', baseline: 'middle', alpha: prog(t, tBukan + 0.1, tBukan + 0.4) });
        }
      }
    }, { hold: true });
  }

  return [{ a: 'c4s1', b: 'c4s7', endT: end, draw: scene }];
}
