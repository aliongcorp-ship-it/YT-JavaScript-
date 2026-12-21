// Chapter 2 — what juice jacking is: one cable, two lanes, and what sits behind the wall.
export function chapter2(K) {
  const { ctx, W, G, ev, C, CH, s0, s1, w0, stage, mono, sans, glow, pop, prog, E, clamp, lerp, rr, rgba, icon, glassC, phone, packet, verdict, callout, device, TAU } = K;
  const acc = CH.c2.accent;

  // ---- events
  ev('pop', s0('c2s1'), { gain: 0.85 });
  ev('pop', w0('c2s2', 7), { gain: 0.7 });
  ev('pop', w0('c2s2', 9), { gain: 0.7 });
  ev('ding', w0('c2s3', 7), { gain: 0.7 });
  ev('error', w0('c2s4', 2), { gain: 0.8 });
  ev('whoosh', Math.max(0, s0('c2s5') - 0.1), { gain: 0.6 });
  ev('pop', s0('c2s5'), { gain: 0.8 });
  ev('click', w0('c2s5', 9), { gain: 0.7 });

  const tData = w0('c2s4', 2);
  const tScan = tData + 0.15;

  /** Cross-section of a USB cable: power lane, data lane, phone on the right. */
  function lanes(t) {
    stage(t, s0('c2s1'), s1('c2s4'), (t) => {
      const kIn = prog(t, s0('c2s1'), s0('c2s1') + 0.45);
      if (kIn <= 0) return;
      const bad = prog(t, tData, tData + 0.4);
      ctx.save();
      ctx.globalAlpha *= clamp(kIn * 1.3);
      glassC(ctx, 70, 430, 940, 830, { r: 40, glow: acc, glowA: 0.14 });
      mono('KABEL USB', 540, 502, 28, 'rgba(255,255,255,0.7)', { align: 'center' });

      // --- plug on the left
      const kp = pop(t, s0('c2s1') + 0.1, 0.45);
      if (kp > 0) {
        ctx.save();
        ctx.translate(175, 760);
        ctx.scale(kp, kp);
        ctx.translate(-175, -760);
        ctx.fillStyle = '#cfd6e8';
        rr(ctx, 75, 690, 32, 22, 5);
        ctx.fill();
        rr(ctx, 75, 806, 32, 22, 5);
        ctx.fill();
        rr(ctx, 100, 600, 150, 320, 26);
        const g = ctx.createLinearGradient(100, 600, 250, 920);
        g.addColorStop(0, '#2a3149');
        g.addColorStop(1, '#171d30');
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 3;
        ctx.stroke();
        rr(ctx, 130, 738, 92, 44, 10);
        ctx.fillStyle = 'rgba(4,6,12,0.85)';
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillRect(146, 754, 60, 6);
        mono('USB-A', 175, 968, 24, 'rgba(255,255,255,0.55)', { align: 'center' });
        ctx.restore();
      }

      // --- the two lanes
      const kl = prog(t, s0('c2s1') + 0.3, s0('c2s1') + 0.8);
      if (kl > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kl);
        const hot = prog(t, s0('c2s3'), s0('c2s3') + 0.4);
        // power lane
        rr(ctx, 270, 600, 510, 120, 24);
        ctx.fillStyle = rgba('#64d2ff', 0.1 + 0.06 * hot);
        ctx.fill();
        ctx.strokeStyle = rgba('#64d2ff', 0.5 + 0.3 * hot);
        ctx.lineWidth = 3;
        ctx.stroke();
        // data lane (turns red when the risk is named)
        rr(ctx, 270, 830, 510, 120, 24);
        ctx.fillStyle = bad > 0 ? rgba('#ff453a', 0.08 + 0.1 * bad) : 'rgba(255,255,255,0.05)';
        ctx.fill();
        ctx.strokeStyle = bad > 0 ? rgba('#ff453a', 0.5 + 0.4 * bad) : 'rgba(255,255,255,0.22)';
        ctx.stroke();
        // power dots flow left -> right
        for (let i = 0; i < 4; i++) {
          const x = 460 + ((t * 170 + i * 52) % 200);
          ctx.fillStyle = rgba('#ff9f0a', 0.9);
          ctx.beginPath();
          ctx.arc(x, 660, 13, 0, TAU);
          ctx.fill();
          glow(ctx, x, 660, 34, '#ff9f0a', 0.35);
        }
        // data packets flow right -> left
        const dp = clamp(prog(t, s0('c2s2'), s0('c2s2') + 0.5));
        if (dp > 0) {
          for (let i = 0; i < 3; i++) {
            const x = 650 - ((t * 150 + i * 66) % 200);
            packet(x, 890, 44, bad > 0.5 ? '#ff453a' : '#8f9bb3', dp * (bad > 0 ? 1 : 0.75));
          }
        }
        ctx.restore();
      }

      // --- labels on each lane, at their spoken words
      const kd = prog(t, w0('c2s2', 7), w0('c2s2', 7) + 0.3);
      if (kd > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kd * 1.4);
        K.pill(ctx, 295, 626, 'DAYA', '#64d2ff', { h: 68, fs: 30 });
        ctx.restore();
      }
      const kr = prog(t, w0('c2s2', 9), w0('c2s2', 9) + 0.3);
      if (kr > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kr * 1.4);
        K.pill(ctx, 295, 856, 'DATA', prog(t, tData, tData + 0.3) > 0.5 ? C.red : '#8f9bb3', { h: 68, fs: 30 });
        ctx.restore();
      }
      // lane notes
      const kn1 = prog(t, s0('c2s2'), s0('c2s2') + 0.4);
      if (kn1 > 0) mono('5V / ARUS', 285, 772, 26, rgba('#64d2ff', 0.85), { alpha: clamp(kn1) });
      const kn2 = prog(t, s0('c2s2') + 0.2, s0('c2s2') + 0.6);
      if (kn2 > 0) mono('D+ D- / SINYAL', 285, 1002, 26, 'rgba(255,255,255,0.55)', { alpha: clamp(kn2) });

      // --- verdicts on each lane
      if (t >= w0('c2s3', 7)) verdict('check', 735, 660, 46, t, w0('c2s3', 7), C.green);
      if (t >= tData) verdict('cross', 735, 890, 46, t, tData, C.red);

      // --- phone on the right with the data that gets read
      const kph = pop(t, s0('c2s1') + 0.25, 0.5);
      if (kph > 0) {
        ctx.save();
        ctx.translate(890, 860);
        ctx.scale(kph, kph);
        ctx.translate(-890, -860);
        phone(800, 540, 180, 640, { glow: bad > 0.5 ? C.red : null });
        // battery chip
        rr(ctx, 830, 640, 120, 40, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fill();
        rr(ctx, 836, 646, 74, 28, 7);
        ctx.fillStyle = C.green;
        ctx.fill();
        // four app squares: photos, contacts, messages, bank
        const sq = [
          [828, 750], [903, 750], [828, 825], [903, 825],
        ];
        sq.forEach(([x, y], i) => {
          const flip = clamp(prog(t, tScan + i * 0.16, tScan + i * 0.16 + 0.25));
          rr(ctx, x, y, 60, 60, 14);
          ctx.fillStyle = flip > 0.5 ? rgba(C.red, 0.3) : 'rgba(255,255,255,0.12)';
          ctx.fill();
          ctx.strokeStyle = flip > 0.5 ? rgba(C.red, 0.9) : 'rgba(255,255,255,0.3)';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.fillStyle = flip > 0.5 ? '#ffb3ad' : 'rgba(255,255,255,0.65)';
          if (i === 0) {
            // photo glyph
            ctx.beginPath();
            ctx.arc(x + 20, y + 22, 8, 0, TAU);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(x + 12, y + 46);
            ctx.lineTo(x + 26, y + 32);
            ctx.lineTo(x + 40, y + 46);
            ctx.closePath();
            ctx.fill();
          } else if (i === 1) {
            // person glyph
            ctx.beginPath();
            ctx.arc(x + 30, y + 22, 10, 0, TAU);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x + 30, y + 52, 17, Math.PI, 0);
            ctx.fill();
          } else if (i === 2) {
            // envelope
            ctx.strokeStyle = ctx.fillStyle;
            ctx.lineWidth = 3;
            ctx.strokeRect(x + 12, y + 18, 36, 26);
            ctx.beginPath();
            ctx.moveTo(x + 12, y + 18);
            ctx.lineTo(x + 30, y + 34);
            ctx.lineTo(x + 48, y + 18);
            ctx.stroke();
          } else {
            // coin
            ctx.beginPath();
            ctx.arc(x + 30, y + 30, 15, 0, TAU);
            ctx.stroke();
            ctx.font = `800 20px ${K.MONO}`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('Rp', x + 30, y + 31);
          }
        });
        // scan line while the data is being read
        const ks = prog(t, tScan, tScan + 0.9);
        if (ks > 0 && ks < 1) {
          const y = lerp(620, 1140, E.inOutCubic(ks));
          const g = ctx.createLinearGradient(0, y - 34, 0, y + 6);
          g.addColorStop(0, rgba(C.red, 0));
          g.addColorStop(1, rgba(C.red, 0.55));
          ctx.fillStyle = g;
          ctx.fillRect(814, y - 34, 152, 40);
          ctx.fillStyle = rgba(C.red, 0.95);
          ctx.fillRect(814, y, 152, 4);
        }
        ctx.restore();
      }

      // --- one line that separates the two jobs
      const kl2 = prog(t, tData + 0.4, tData + 0.8);
      if (kl2 > 0) sans('SATU MENGISI, SATU MEMBACA', 540, 1180, 32, 'rgba(255,255,255,0.8)', { align: 'center', alpha: clamp(kl2 * 1.4) });
      ctx.restore();
    });
  }

  /** What sits behind a public socket: the managing computer. */
  function wall(t) {
    stage(t, s0('c2s5'), s1('c2s5'), (t) => {
      const k = prog(t, s0('c2s5'), s0('c2s5') + 0.45);
      if (k <= 0) return;
      ctx.save();
      ctx.globalAlpha *= clamp(k * 1.3);
      glassC(ctx, 70, 430, 940, 830, { r: 40, glow: acc, glowA: 0.14 });

      // wall with a socket
      rr(ctx, 110, 540, 400, 600, 20);
      ctx.fillStyle = '#12162a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.045)';
        ctx.fillRect(120, 620 + i * 130, 380, 3);
      }
      K.socket(190, 720, 240, 270);
      // plugged-in charger
      const kp = pop(t, s0('c2s5') + 0.15, 0.45);
      if (kp > 0) {
        ctx.save();
        ctx.translate(310, 830);
        ctx.scale(kp, kp);
        ctx.translate(-310, -830);
        K.brick(245, 760, 130, 150);
        ctx.restore();
      }

      // dashed cut line: what is on the other side
      const kd = prog(t, s0('c2s5') + 0.3, s0('c2s5') + 0.8);
      if (kd > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kd);
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 4;
        ctx.setLineDash([18, 16]);
        ctx.beginPath();
        ctx.moveTo(565, 500);
        ctx.lineTo(565, 1180);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // cable running through the wall to the managing computer
      const kc = prog(t, w0('c2s5', 7), w0('c2s5', 7) + 0.7);
      if (kc > 0) {
        ctx.save();
        ctx.strokeStyle = rgba(acc, 0.9);
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.setLineDash([26, 18]);
        ctx.lineDashOffset = -t * 60;
        ctx.beginPath();
        ctx.moveTo(375, 850);
        ctx.bezierCurveTo(500, 850, 560, 800, 700, 810);
        const e = E.outCubic(clamp(kc));
        ctx.save();
        ctx.beginPath();
        ctx.rect(360, 770, 360 * e + 16, 120);
        ctx.clip();
        ctx.beginPath();
        ctx.moveTo(375, 850);
        ctx.bezierCurveTo(500, 850, 560, 800, 700, 810);
        ctx.stroke();
        ctx.restore();
        ctx.restore();
      }

      // the machine behind the wall
      const ks = pop(t, w0('c2s5', 8), 0.5);
      if (ks > 0) {
        ctx.save();
        ctx.translate(790, 880);
        ctx.scale(ks, ks);
        ctx.translate(-790, -880);
        glow(ctx, 790, 880, 320, acc, 0.12);
        device('server', 790, 900, 300, acc);
        // status LEDs
        for (let i = 0; i < 3; i++) {
          const on = Math.floor(t * 3 + i) % 2 === 0;
          ctx.fillStyle = on ? C.green : 'rgba(255,255,255,0.25)';
          ctx.beginPath();
          ctx.arc(690 + i * 34, 760, 9, 0, TAU);
          ctx.fill();
        }
        mono('SERVER', 790, 1105, 28, 'rgba(255,255,255,0.6)', { align: 'center' });
        ctx.restore();
      }

      // callout to the machine
      const kc2 = prog(t, w0('c2s5', 9), w0('c2s5', 9) + 0.35);
      if (kc2 > 0) callout('KOMPUTER PENGELOLA', 585, 560, 760, 800, acc, kc2, { from: 'bottom', fs: 27 });

      // caption of the idea
      const kw = prog(t, w0('c2s5', 12), w0('c2s5', 12) + 0.3);
      if (kw > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kw * 1.4);
        K.pill(ctx, 195, 1010, 'DI BALIK DINDING', '#3a4263', { h: 60, fs: 27 });
        ctx.restore();
      }
      ctx.restore();
    });
  }

  return [
    { a: 'c2s1', b: 'c2s4', draw: lanes },
    { a: 'c2s5', b: 'c2s5', draw: wall },
  ];
}
