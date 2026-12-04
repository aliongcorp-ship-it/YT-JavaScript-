// Persistent HUD: chapter title, watermark, insight label and karaoke captions.
// No progress bar and no page numbers: the picture carries the pacing, not a timeline.
// All text comes from vo.json, so captions are always the words that were spoken.
import { SANS, MONO, clamp, prog, E, rr, rgba, drawText, pill, pop, richRuns } from './gfx.js';

export function createHud({ ctx, W, H, vo }) {
  const chunks = [];
  const labels = [];
  const chapters = vo.chapters;
  const total = vo.total;

  for (const ch of chapters) {
    for (const s of ch.sentences) {
      const cur = [];
      const flush = () => {
        if (cur.length) chunks.push({ words: cur.slice(), start: cur[0].s, end: cur[cur.length - 1].e });
        cur.length = 0;
      };
      s.units.forEach((u, i) => {
        const next = s.units[i + 1];
        cur.push({ w: u.show, s: u.s, e: u.e });
        const ends = /[.?!]$/.test(u.show);
        const gap = next ? next.s - u.e : 9;
        // a lone punctuation mark stays with the word before it instead of becoming its own caption
        const join = next && /^[.,!?;:]+$/.test(next.show);
        if (!next || (!join && (cur.length >= 6 || (ends && cur.length >= 2 && gap > 0.3) || gap > 0.7 || (cur.length >= 3 && u.show.length + next.show.length > 44)))) flush();
      });
      flush();
      if (s.label) labels.push({ text: s.label, color: ch.accent, start: s.start + 0.05 });
    }
  }
  chunks.forEach((c, i) => {
    const n = chunks[i + 1];
    c.show = c.start - 0.08;
    c.hide = n && n.start - c.end < 1.0 ? n.start - 0.08 : c.end + 0.5;
  });
  labels.forEach((l, i) => {
    const n = labels[i + 1];
    l.end = n ? n.start : total + 1;
  });

  const accentAt = (t) => {
    let a = chapters[0].accent;
    for (const ch of chapters) if (t >= ch.start) a = ch.accent;
    return a;
  };

  function drawTitle(t) {
    for (let i = 0; i < chapters.length; i++) {
      const ch = chapters[i];
      if (t < ch.start - 0.05 || t > ch.end + 0.3) continue;
      const a = Math.min(i === 0 ? prog(t, 0.1, 0.45) : prog(t, ch.start, ch.start + 0.35), 1 - prog(t, ch.end - 0.22, ch.end));
      if (a <= 0) continue;
      const dx = (1 - E.outCubic(i === 0 ? prog(t, 0.1, 0.55) : prog(t, ch.start, ch.start + 0.45))) * -40;
      ctx.save();
      ctx.globalAlpha = a;
      // accent bar beside the title (static: not a progress indicator)
      ctx.fillStyle = ch.accent;
      rr(ctx, 56 + dx, 118, 8, 124, 4);
      ctx.fill();
      drawText(ctx, ch.title[0], 84 + dx, 172, { size: 60, color: '#ffffff', shadow: 'rgba(0,0,0,0.85)', blur: 22, sy: 4 });
      drawText(ctx, ch.title[1], 84 + dx, 242, { size: 60, color: ch.accent, shadow: 'rgba(0,0,0,0.85)', blur: 22, sy: 4 });
      ctx.restore();
    }
  }

  function drawWatermark() {
    const text = vo.channel || 'JavaScript-28';
    ctx.save();
    ctx.font = `800 32px ${SANS}`;
    const tw = ctx.measureText(text).width;
    const w = tw + 86;
    const x = W - 48 - w;
    const y = 62;
    rr(ctx, x, y, w, 58, 16);
    ctx.fillStyle = 'rgba(10,12,22,0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    rr(ctx, x + 10, y + 9, 40, 40, 10);
    ctx.fillStyle = '#ffd60a';
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = `900 22px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JS', x + 30, y + 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 32px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(text, x + 62, y + 31);
    ctx.restore();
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
    const k = prog(t, lb.start, lb.start + 0.3);
    const sc = 0.72 + 0.28 * E.outBack(k);
    ctx.save();
    ctx.globalAlpha = clamp(k * 1.8);
    ctx.translate(56, 1470 + 32);
    ctx.scale(sc, sc);
    ctx.translate(-56, -(1470 + 32));
    pill(ctx, 56, 1470, lb.text, lb.color);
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
    const k = prog(t, c.show, c.show + 0.14);
    const sp = 16;
    const n = c.words.length;
    ctx.save();
    const runs = c.words.map((w) => richRuns(w.w));
    const measure = (fs) =>
      runs.map((rs) =>
        rs.reduce((a, r) => {
          ctx.font = `800 ${r.sup ? fs * 0.6 : fs}px ${SANS}`;
          return a + ctx.measureText(r.t).width;
        }, 0),
      );
    // a punctuation-only word hugs the word before it (no gap)
    const PUNCT = /^[.,!?;:]+$/;
    const gapAfter = (i) => (i + 1 < n && PUNCT.test(c.words[i + 1].w) ? 0 : sp);
    const lineW = (ws, a, b) => ws.slice(a, b).reduce((x, y) => x + y, 0) + (b - a > 1 ? Array.from({ length: b - a - 1 }, (_, j) => gapAfter(a + j)).reduce((x, y) => x + y, 0) : 0);
    let fs = 56;
    let ws = measure(fs);
    let totalW = lineW(ws, 0, n);
    if (totalW > 940) {
      fs = Math.max(44, Math.floor((fs * 940) / totalW));
      ws = measure(fs);
      totalW = lineW(ws, 0, n);
    }
    let cuts = [0, n];
    if (totalW > 940 && n > 1) {
      // still too long for one line: split into two balanced lines
      let best = null;
      for (let i = 1; i < n; i++) {
        const m = Math.max(lineW(ws, 0, i), lineW(ws, i, n));
        if (!best || m < best.m) best = { i, m };
      }
      fs = Math.max(38, Math.floor(fs * Math.min(1, 940 / best.m)));
      ws = measure(fs);
      cuts = [0, best.i, n];
    }
    const lh = 68;
    const bh = cuts.length === 3 ? 104 + lh : 104;
    const bw = Math.max(...cuts.slice(1).map((b, j) => lineW(ws, cuts[j], b))) + 72;
    const bx = (W - bw) / 2;
    const by = 1556;
    ctx.globalAlpha = clamp(k * 1.6);
    ctx.translate(0, (1 - E.outCubic(k)) * 18);
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 34;
    ctx.shadowOffsetY = 12;
    rr(ctx, bx, by, bw, bh, 28);
    ctx.fillStyle = 'rgba(8,10,19,0.93)';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.10)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    let active = -1;
    c.words.forEach((w, i) => {
      // the first word waits for the caption to be fully visible, so its dark-on-yellow highlight never fades in
      if (t >= w.s - 0.05 && (i > 0 || k >= 1)) active = i;
    });
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    for (let li = 0; li + 1 < cuts.length; li++) {
      const a = cuts[li];
      const b = cuts[li + 1];
      const cy = by + 52 + li * lh;
      let x = bx + (bw - lineW(ws, a, b)) / 2;
      for (let i = a; i < b; i++) {
        if (i === active) {
          const pk = pop(t, c.words[i].s - 0.05, 0.22);
          const pad = 10;
          ctx.save();
          ctx.translate(x + ws[i] / 2, cy);
          ctx.scale(0.9 + 0.1 * pk, 0.9 + 0.1 * pk);
          ctx.shadowColor = 'rgba(255,214,10,0.55)';
          ctx.shadowBlur = 22;
          rr(ctx, -ws[i] / 2 - pad, -35, ws[i] + pad * 2, 70, 14);
          ctx.fillStyle = '#ffd60a';
          ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#0b0d14';
        } else {
          ctx.fillStyle = i < active ? '#ffffff' : 'rgba(255,255,255,0.92)';
        }
        let rx = x;
        for (const r of runs[i]) {
          ctx.font = `800 ${r.sup ? fs * 0.6 : fs}px ${SANS}`;
          ctx.fillText(r.t, rx, cy + 3 - (r.sup ? fs * 0.36 : 0));
          rx += ctx.measureText(r.t).width;
        }
        ctx.font = `800 ${fs}px ${SANS}`;
        x += ws[i] + gapAfter(i);
      }
    }
    ctx.restore();
  }

  function draw(t) {
    ctx.save();
    // dark scrims keep the title and captions legible on any scene (never white)
    let g = ctx.createLinearGradient(0, 0, 0, 380);
    g.addColorStop(0, 'rgba(4,6,14,0.86)');
    g.addColorStop(0.6, 'rgba(4,6,14,0.5)');
    g.addColorStop(1, 'rgba(4,6,14,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 380);
    g = ctx.createLinearGradient(0, 1240, 0, 1500);
    g.addColorStop(0, 'rgba(4,6,14,0)');
    g.addColorStop(1, 'rgba(4,6,14,0.92)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 1240, W, 260);
    ctx.fillStyle = 'rgba(4,6,14,0.92)';
    ctx.fillRect(0, 1500, W, H - 1500);
    drawTitle(t);
    drawWatermark();
    drawLabel(t);
    drawCaption(t);
    ctx.restore();
  }

  return { draw, accentAt, chunks, labels };
}
