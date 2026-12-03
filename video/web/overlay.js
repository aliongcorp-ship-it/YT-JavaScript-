import { clamp, lerp, prog, easeOut, easeOutBack, rr, icon, wrap } from './util.js';
import { prepare, drawLine } from './code.js';

const SANS = 'Inter';
const MONO = 'JBMono';
const APPC = prepare(['const user = buatUser();', 'console.log(user.nama);']);

export function createOverlay({ ctx, W, H, T }) {
  const chunks = [];
  const labels = [];
  for (const ch of T.chapters) {
    for (const s of ch.sentences) {
      let cur = [];
      s.words.forEach((w, i) => {
        cur.push(w);
        const next = s.words[i + 1];
        const punct = /[,.?!:;]$/.test(w.w);
        const len = cur.reduce((a, x) => a + x.w.length, 0);
        if (!next || punct || cur.length >= 4 || len >= 18) {
          chunks.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e });
          cur = [];
        }
      });
      if (s.label) labels.push({ text: s.label, color: s.labelColor || '#ffd60a', start: s.start + 0.05 });
    }
  }
  chunks.forEach((c, i) => {
    const n = chunks[i + 1];
    c.show = c.start - 0.05;
    c.hide = n && n.start - c.end < 0.9 ? n.start - 0.05 : c.end + 0.4;
  });
  labels.forEach((l, i) => {
    l.end = labels[i + 1] ? labels[i + 1].start : T.total + 1;
  });
  const titles = T.chapters.map((c, i) => ({
    l1: c.title[0],
    l2: c.title[1],
    accent: c.accent,
    start: c.start,
    end: i + 1 < T.chapters.length ? T.chapters[i + 1].start : T.total + 1,
  }));

  function drawTitle(t, dark) {
    for (let i = 0; i < titles.length; i++) {
      const ti = titles[i];
      if (t < ti.start - 0.3 || t > ti.end + 0.4) continue;
      const a = Math.min(i === 0 ? 1 : prog(t, ti.start, ti.start + 0.35), 1 - prog(t, ti.end - 0.25, ti.end));
      if (a <= 0) continue;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `800 58px ${SANS}`;
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.shadowColor = dark > 0.5 ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.95)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = dark > 0.5 ? '#ffffff' : '#0f1115';
      ctx.fillText(ti.l1, 56, 150);
      ctx.fillStyle = ti.accent;
      ctx.fillText(ti.l2, 56, 220);
      ctx.restore();
    }
  }

  function drawLabel(t) {
    let lb = null;
    for (const l of labels) {
      if (t >= l.start && t < l.end) {
        lb = l;
        break;
      }
    }
    if (!lb) return;
    const k = prog(t, lb.start, lb.start + 0.28);
    const sc = lerp(0.7, 1, easeOutBack(k));
    const x = 56;
    const y = 1470;
    const h = 64;
    ctx.save();
    ctx.font = `800 31px ${SANS}`;
    ctx.letterSpacing = '1.5px';
    const w = ctx.measureText(lb.text).width + 58;
    ctx.globalAlpha = clamp(k * 1.6);
    ctx.translate(x, y + h / 2);
    ctx.scale(sc, sc);
    ctx.translate(-x, -(y + h / 2));
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    rr(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = lb.color;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = lb.color === '#ffd60a' || lb.color === '#ff9f0a' ? '#111' : '#fff';
    ctx.textBaseline = 'middle';
    ctx.fillText(lb.text, x + 29, y + h / 2 + 2);
    ctx.restore();
  }

  function drawCaption(t) {
    let c = null;
    for (const x of chunks) {
      if (t >= x.show && t < x.hide) {
        c = x;
        break;
      }
    }
    if (!c) return;
    const k = prog(t, c.show, c.show + 0.12);
    let fs = 54;
    const sp = 16;
    ctx.font = `800 ${fs}px ${SANS}`;
    let ws = c.words.map((w) => ctx.measureText(w.w).width);
    let total = ws.reduce((a, b) => a + b, 0) + sp * (c.words.length - 1);
    if (total > 930) {
      fs = Math.floor((fs * 930) / total);
      ctx.font = `800 ${fs}px ${SANS}`;
      ws = c.words.map((w) => ctx.measureText(w.w).width);
      total = ws.reduce((a, b) => a + b, 0) + sp * (c.words.length - 1);
    }
    const bw = total + 64;
    const bh = 98;
    const bx = (W - bw) / 2;
    const by = 1560;
    ctx.save();
    ctx.globalAlpha = clamp(k * 1.5);
    ctx.translate(0, (1 - easeOut(k)) * 16);
    rr(ctx, bx, by, bw, bh, 24);
    ctx.fillStyle = 'rgba(14,16,22,0.92)';
    ctx.fill();
    let active = -1;
    c.words.forEach((w, i) => {
      if (t >= w.s - 0.04) active = i;
    });
    let x = bx + 32;
    ctx.textBaseline = 'middle';
    c.words.forEach((w, i) => {
      if (i === active) {
        rr(ctx, x - 9, by + 16, ws[i] + 18, bh - 32, 12);
        ctx.fillStyle = '#ffd60a';
        ctx.fill();
        ctx.fillStyle = '#111';
      } else {
        ctx.fillStyle = '#ffffff';
      }
      ctx.fillText(w.w, x, by + bh / 2 + 3);
      x += ws[i] + sp;
    });
    ctx.restore();
  }

  function drawWatermark() {
    const text = 'JavaScript-28';
    ctx.save();
    ctx.font = `800 34px ${SANS}`;
    const tw = ctx.measureText(text).width;
    const ic = 44;
    const gap = 10;
    const padX = 10;
    const x = W - 56 - padX - tw;
    const y = 80;
    const bw = padX + ic + gap + tw + padX;
    rr(ctx, W - 56 - bw, y - 38, bw, 56, 16);
    ctx.fillStyle = 'rgba(14,16,22,0.88)';
    ctx.fill();
    rr(ctx, x - ic - gap, y - 34, ic, ic, 10);
    ctx.fillStyle = '#ffd60a';
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = `900 25px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JS', x - ic / 2 - gap, y - 11);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `800 34px ${SANS}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawBrackets(a) {
    ctx.save();
    ctx.globalAlpha = 0.7 * a;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'square';
    const x0 = 40;
    const x1 = W - 40;
    const y0 = 244;
    const y1 = 1440;
    const L = 46;
    ctx.beginPath();
    ctx.moveTo(x0, y0 + L);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0 + L, y0);
    ctx.moveTo(x1 - L, y0);
    ctx.lineTo(x1, y0);
    ctx.lineTo(x1, y0 + L);
    ctx.moveTo(x0, y1 - L);
    ctx.lineTo(x0, y1);
    ctx.lineTo(x0 + L, y1);
    ctx.moveTo(x1 - L, y1);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1, y1 - L);
    ctx.stroke();
    ctx.restore();
  }

  function drawCard(c) {
    const k = clamp(c.k);
    if (k <= 0) return;
    ctx.save();
    ctx.font = `600 28px ${SANS}`;
    const subLines = c.sub ? Math.max(1, Math.ceil(ctx.measureText(c.sub).width / (c.w - 68))) : 0;
    const h = 92 + (c.big ? 92 : 0) + (c.rows ? c.rows.length * 62 : 0) + (c.sub ? subLines * 40 + 8 : 0) + 14;
    ctx.globalAlpha = clamp(k * 1.6);
    const sc = lerp(0.86, 1, easeOutBack(k));
    ctx.translate(c.x, c.y);
    ctx.scale(sc, sc);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 12;
    rr(ctx, 0, 0, c.w, h, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.font = `800 24px ${SANS}`;
    ctx.letterSpacing = '2.5px';
    ctx.fillStyle = '#8a93a6';
    ctx.fillText(c.title, 34, 54);
    ctx.letterSpacing = '0px';
    let y = 54;
    if (c.big) {
      y += 86;
      let x = 34;
      for (const p of c.big) {
        if (p.arrow) {
          icon(ctx, 'arrow', x + 34, y - 20, 56, p.color || '#111');
          x += 82;
          continue;
        }
        ctx.font = p.mono ? `700 58px ${MONO}` : `800 60px ${SANS}`;
        ctx.fillStyle = p.color || '#111';
        ctx.fillText(p.text, x, y);
        x += ctx.measureText(p.text).width + 22;
      }
    }
    if (c.rows) {
      for (const r of c.rows) {
        y += 62;
        ctx.font = `700 36px ${MONO}`;
        ctx.fillStyle = '#111';
        ctx.fillText(r.k, 34, y);
        const kw = ctx.measureText(r.k).width;
        ctx.fillStyle = r.color || '#111';
        ctx.fillText(r.v, 34 + kw + 26, y);
      }
    }
    if (c.sub) {
      ctx.font = `600 28px ${SANS}`;
      ctx.fillStyle = '#5b6475';
      wrap(ctx, c.sub, 34, y + 50, c.w - 68, 40);
    }
    ctx.restore();
  }

  function drawApp(a, t) {
    const K = clamp(a.k);
    if (K <= 0) return;
    ctx.save();
    ctx.globalAlpha = K;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const shake = a.errT > 0 ? 16 * Math.sin(a.errT * 55) * Math.exp(-a.errT * 7) : 0;

    const px = 60;
    const py = 320;
    const pw = 960;
    const ph = 200;
    rr(ctx, px, py, pw, ph, 24);
    ctx.fillStyle = '#0e1729';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(125,165,255,0.3)';
    ctx.stroke();
    const ys = [py + 88, py + 154];
    ctx.font = `500 38px ${MONO}`;
    APPC.forEach((ln, i) => drawLine(ctx, ln, px + 96, ys[i], 38 * 0.6, {}));
    const pyy = lerp(ys[0], ys[1], a.ptr) - 13;
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath();
    ctx.moveTo(px + 34, pyy - 16);
    ctx.lineTo(px + 66, pyy);
    ctx.lineTo(px + 34, pyy + 16);
    ctx.closePath();
    ctx.fill();
    if (a.note > 0) {
      ctx.save();
      ctx.globalAlpha = K * clamp(a.note);
      ctx.font = `500 32px ${MONO}`;
      ctx.fillStyle = '#8a93a6';
      ctx.fillText('// undefined', px + 96 + 25 * 22.8 + 26, ys[0]);
      ctx.restore();
    }
    if (a.compile > 0) {
      const sc = lerp(0.5, 1, easeOutBack(clamp(a.compile)));
      ctx.save();
      ctx.translate(px + pw - 170, py);
      ctx.scale(sc, sc);
      ctx.globalAlpha = K * clamp(a.compile * 2);
      rr(ctx, -140, -28, 280, 56, 28);
      ctx.fillStyle = '#30d158';
      ctx.fill();
      icon(ctx, 'check', -104, 0, 30, '#06210f');
      ctx.font = `800 26px ${SANS}`;
      ctx.fillStyle = '#06210f';
      ctx.textBaseline = 'middle';
      ctx.fillText('COMPILE OK', -76, 2);
      ctx.restore();
    }

    const wx = 60 + shake;
    const wy = 550;
    const ww = 960;
    const wh = 430;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    rr(ctx, wx, wy, ww, wh, 28);
    ctx.fillStyle = '#f6f7fb';
    ctx.fill();
    ctx.restore();
    ctx.save();
    rr(ctx, wx, wy, ww, wh, 28);
    ctx.clip();
    ctx.fillStyle = '#e3e6ee';
    ctx.fillRect(wx, wy, ww, 64);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(wx + 36 + i * 32, wy + 32, 9, 0, 6.3);
      ctx.fillStyle = c;
      ctx.fill();
    });
    rr(ctx, wx + 150, wy + 14, 520, 36, 18);
    ctx.fillStyle = '#f6f7fb';
    ctx.fill();
    ctx.font = `600 22px ${SANS}`;
    ctx.fillStyle = '#8a93a6';
    ctx.fillText('app.com/profil', wx + 176, wy + 40);
    ctx.beginPath();
    ctx.arc(wx + 120, wy + 200, 62, 0, 6.3);
    ctx.fillStyle = '#cfd5e2';
    ctx.fill();
    [['NAMA', 'Budi'], ['UMUR', '28']].forEach(([lab, val], i) => {
      const fy = wy + 124 + i * 150;
      ctx.font = `700 24px ${SANS}`;
      ctx.fillStyle = '#8a93a6';
      ctx.fillText(lab, wx + 230, fy + 8);
      rr(ctx, wx + 230, fy + 24, 650, 74, 16);
      if (a.empty > 0.5) {
        ctx.fillStyle = '#ffe5e3';
        ctx.fill();
        ctx.font = `700 36px ${MONO}`;
        ctx.fillStyle = '#ff3b30';
        ctx.fillText('undefined', wx + 254, fy + 74);
      } else if (a.load > 0.5) {
        ctx.fillStyle = '#e3e6ee';
        ctx.fill();
        ctx.save();
        rr(ctx, wx + 230, fy + 24, 650, 74, 16);
        ctx.clip();
        const sh = (t * 0.9) % 1;
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.fillRect(wx + 230 + sh * 800 - 140, fy + 24, 140, 74);
        ctx.restore();
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.font = `700 36px ${SANS}`;
        ctx.fillStyle = '#1b1e2a';
        ctx.fillText(val, wx + 254, fy + 74);
      }
    });
    if (a.err > 0) {
      const bh = lerp(124, 66, clamp(a.empty)) * easeOut(clamp(a.err));
      ctx.fillStyle = '#ff3b30';
      ctx.fillRect(wx, wy + 64, ww, bh);
      icon(ctx, 'warn', wx + 62, wy + 64 + Math.min(bh, 66) / 2, 44, '#ffffff');
      ctx.font = `800 38px ${SANS}`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText('TypeError', wx + 106, wy + 64 + 46);
      if (bh > 108) {
        ctx.font = `600 26px ${SANS}`;
        ctx.fillText("Cannot read properties of undefined (reading 'nama')", wx + 106, wy + 64 + 96);
      }
    }
    ctx.restore();

    const cx = 60;
    const cy = 1010;
    rr(ctx, cx, cy, 960, 220, 24);
    ctx.fillStyle = '#0b0f18';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(125,165,255,0.25)';
    ctx.stroke();
    ctx.font = `800 22px ${SANS}`;
    ctx.letterSpacing = '3px';
    ctx.fillStyle = '#6f7890';
    ctx.fillText('CONSOLE', cx + 30, cy + 46);
    ctx.letterSpacing = '0px';
    a.cons.forEach((l, i) => {
      if (l.k <= 0) return;
      ctx.save();
      ctx.globalAlpha = K * clamp(l.k);
      const y = cy + 104 + i * 46;
      let x = cx + 34;
      if (l.icon) {
        icon(ctx, l.icon, x + 14, y - 10, 28, l.color);
        x += 44;
      }
      ctx.font = `500 30px ${MONO}`;
      ctx.fillStyle = l.color;
      ctx.fillText(l.text, x, y);
      ctx.restore();
    });
    ctx.restore();
  }

  function drawAnalogy(a) {
    const k = clamp(a.k);
    if (k <= 0) return;
    const w = 940;
    const h = 250;
    ctx.save();
    ctx.globalAlpha = clamp(k * 1.6);
    const sc = lerp(0.86, 1, easeOutBack(k));
    ctx.translate(70 + w / 2, 1190 + h / 2);
    ctx.scale(sc, sc);
    ctx.translate(-w / 2, -h / 2);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 12;
    rr(ctx, 0, 0, w, h, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    const rows = [['BAHASA', 'Halo dunia. Apa kabar.', '.'], ['KODE', 'sapa(); tanya();', ';']];
    rows.forEach(([tag, text, mark], i) => {
      const ra = i === 0 ? 1 : clamp(a.k2);
      if (ra <= 0) return;
      ctx.save();
      ctx.globalAlpha *= ra;
      const ry = 40 + i * 104;
      rr(ctx, 34, ry, 150, 58, 29);
      ctx.fillStyle = '#e8ecf4';
      ctx.fill();
      ctx.font = `800 24px ${SANS}`;
      ctx.fillStyle = '#5b6475';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.fillText(tag, 109, ry + 31);
      ctx.textAlign = 'left';
      ctx.font = `500 44px ${MONO}`;
      const cw = 44 * 0.6;
      let tx = 222;
      for (const chr of text) {
        if (chr === mark) {
          rr(ctx, tx - 3, ry + 6, cw + 6, 46, 10);
          ctx.fillStyle = '#ffd60a';
          ctx.fill();
          ctx.fillStyle = '#111';
        } else {
          ctx.fillStyle = '#1b1e2a';
        }
        ctx.fillText(chr, tx, ry + 31);
        tx += cw;
      }
      ctx.restore();
    });
    ctx.restore();
  }

  function draw(st, t) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.letterSpacing = '0px';
    if (st.vignette > 0) {
      const g = ctx.createRadialGradient(W / 2, 820, 520, W / 2, 820, 1300);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${0.5 * st.vignette})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    const band = (rgb, a) => {
      if (a <= 0.001) return;
      const g = ctx.createLinearGradient(0, 1300, 0, 1440);
      g.addColorStop(0, `rgba(${rgb},0)`);
      g.addColorStop(1, `rgba(${rgb},${0.97 * a})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 1300, W, 140);
      ctx.fillStyle = `rgba(${rgb},${0.97 * a})`;
      ctx.fillRect(0, 1439, W, H - 1439);
    };
    band('244,246,249', st.scrim);
    band('7,11,22', st.dark);
    if (st.brackets > 0) drawBrackets(st.brackets);
    for (const it of st.items) {
      if (it.type === 'card') drawCard(it);
      else if (it.type === 'app') drawApp(it, t);
      else if (it.type === 'analogy') drawAnalogy(it);
    }
    if (st.scrim > 0) {
      const g = ctx.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, `rgba(244,246,249,${0.96 * st.scrim})`);
      g.addColorStop(0.7, `rgba(244,246,249,${0.88 * st.scrim})`);
      g.addColorStop(1, 'rgba(244,246,249,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, 300);
    }
    drawTitle(t, st.dark);
    drawLabel(t);
    drawCaption(t);
    drawWatermark();
    if (st.fade > 0) {
      ctx.fillStyle = `rgba(0,0,0,${st.fade})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  return { draw };
}
