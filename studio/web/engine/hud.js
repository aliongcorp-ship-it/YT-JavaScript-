// Persistent HUD (v5): chapter lockup with a glint, channel mark, section kicker and captions.
// No progress bar and no chapter counter: the picture never tells the viewer how far along the video is.
// The lens stack in fx.js runs before this layer, so all text stays crisp.
// All text comes from vo.json, so captions are always the words that were spoken.
import { SANS, MONO, DISPLAY, clamp, prog, lerp, E, rr, rgba, drawText, richRuns } from './gfx.js';

const TITLE_X = 56;
const TITLE_SIZE = 60;
const CAP_W = 940;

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
  // A chunk that is followed by another one inside the sentence is held past its own audio and
  // leaves in a dissolve: two chunks that swap in the same frame read as a one-frame pop.
  chunks.forEach((c, i) => {
    const n = chunks[i + 1];
    c.show = c.start - 0.08;
    c.out = null;
    c.hide = n && n.start - c.end < 1.0 ? n.start + 0.06 : c.end + 0.5;
  });
  // the outgoing chunk starts fading before the next one appears, so the two never swap in a frame
  for (let i = 1; i < chunks.length; i++) {
    const prev = chunks[i - 1];
    const c = chunks[i];
    if (c.show < prev.hide) {
      prev.out = c.show - 0.16;
      if (prev.out < prev.show + 0.2) prev.out = prev.show + 0.2;
      prev.hide = Math.max(prev.hide, prev.out + 0.16);
    }
  }
  labels.forEach((l, i) => {
    const n = labels[i + 1];
    l.end = n ? n.start : total + 1;
  });

  const accentAt = (t) => {
    let a = chapters[0].accent;
    for (const ch of chapters) if (t >= ch.start) a = ch.accent;
    return a;
  };

  /** Largest size (<= fs) at which str fits maxW in the display face. */
  function fitLine(str, maxW, fs, weight = 800) {
    ctx.save();
    ctx.font = `${weight} ${fs}px ${DISPLAY}`;
    ctx.letterSpacing = '-1px';
    const w = ctx.measureText(str).width;
    ctx.restore();
    return w <= maxW ? fs : Math.floor((fs * maxW) / w);
  }

  function drawTitle(t) {
    const n = chapters.length;
    for (let i = 0; i < n; i++) {
      const ch = chapters[i];
      const t0 = i === 0 ? 0.12 : ch.start + 0.04;
      if (t < t0 || t > ch.end + 0.06) continue;
      const out = prog(t, ch.end - 0.2, ch.end + 0.04);
      if (out >= 1) continue;
      const dx = -26 * E.inCubic(out);
      ctx.save();
      ctx.globalAlpha = 1 - E.inCubic(out);
      // headline: each line rises out of its own mask
      ch.title.forEach((line, j) => {
        const k = E.outExpo(prog(t, t0 + 0.06 + j * 0.09, t0 + 0.7 + j * 0.09));
        if (k <= 0) return;
        const size = fitLine(line, 900, TITLE_SIZE);
        const by = 150 + j * 68;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, by - size * 0.98, W, size * 1.28);
        ctx.clip();
        drawText(ctx, line, TITLE_X + dx, by + (1 - k) * size * 1.16, { font: `800 ${size}px ${DISPLAY}`, ls: -1, color: j === 0 ? '#ffffff' : ch.accent, shadow: 'rgba(0,0,0,0.8)', blur: 18, sy: 3 });
        // a glint runs across the accent line once the lockup has landed
        if (j === 1) {
          const sk = E.inOutCubic(prog(t, t0 + 0.5, t0 + 1.4));
          if (sk > 0 && sk < 1) {
            ctx.font = `800 ${size}px ${DISPLAY}`;
            ctx.letterSpacing = '-1px';
            const lw = ctx.measureText(line).width;
            const xs = TITLE_X + dx + lerp(-170, lw + 170, sk);
            const sg = ctx.createLinearGradient(xs - 120, 0, xs + 120, 0);
            sg.addColorStop(0, 'rgba(255,255,255,0)');
            sg.addColorStop(0.5, 'rgba(255,255,255,0.92)');
            sg.addColorStop(1, 'rgba(255,255,255,0)');
            drawText(ctx, line, TITLE_X + dx, by, { font: `800 ${size}px ${DISPLAY}`, ls: -1, color: sg });
          }
        }
        ctx.restore();
      });
      ctx.restore();
    }
  }

  function drawWatermark() {
    const text = vo.channel || 'JavaScript-28';
    ctx.save();
    ctx.font = `700 26px ${DISPLAY}`;
    const tw = ctx.measureText(text).width;
    const x = W - 56 - (tw + 46);
    const y = 78;
    rr(ctx, x, y, 34, 34, 9);
    ctx.fillStyle = '#ffd60a';
    ctx.fill();
    ctx.fillStyle = '#0b0d14';
    ctx.font = `900 18px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JS', x + 17, y + 18);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.font = `700 26px ${DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(text, x + 46, y + 18);
    ctx.restore();
  }

  /** Section kicker above the captions: a small accent square and tracked mono caps. */
  function drawLabel(t) {
    let lb = null;
    for (const l of labels) {
      if (t >= l.start && t < l.end) {
        lb = l;
        break;
      }
    }
    if (!lb) return;
    const k = prog(t, lb.start, lb.start + 0.36);
    if (k <= 0) return;
    const e = E.outExpo(k);
    const y = 1490;
    ctx.save();
    ctx.globalAlpha = clamp(k * 2.2);
    ctx.fillStyle = lb.color;
    const s = 14 * (0.4 + 0.6 * e);
    rr(ctx, 56 + (14 - s) / 2, y - s / 2, s, s, 3);
    ctx.fill();
    ctx.font = `700 23px ${MONO}`;
    ctx.letterSpacing = '3px';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const tw = ctx.measureText(lb.text).width;
    ctx.beginPath();
    ctx.rect(84, y - 24, (tw + 10) * e, 48);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.86)';
    ctx.fillText(lb.text, 84 - (1 - e) * 16, y + 1);
    ctx.restore();
  }

  /**
   * Draw one caption chunk. `fade` scales the chunk's own alpha (the outgoing chunk dissolves
   * instead of vanishing in a frame) and `lift` raises it a little while it goes.
   */
  function paintCaption(c, t, fade, lift) {
    const k = prog(t, c.show, c.show + 0.16);
    // the outgoing chunk dissolves over its last 0.14 s instead of disappearing in one frame
    const out = c.out === undefined ? 1 : 1 - prog(t, c.out, c.out + 0.14);
    const sp = 15;
    const n = c.words.length;
    ctx.save();
    const runs = c.words.map((w) => richRuns(w.w));
    const measure = (fs) =>
      runs.map((rs) =>
        rs.reduce((a, r) => {
          ctx.font = `700 ${r.sup ? fs * 0.6 : fs}px ${DISPLAY}`;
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
    if (totalW > CAP_W) {
      fs = Math.max(44, Math.floor((fs * CAP_W) / totalW));
      ws = measure(fs);
      totalW = lineW(ws, 0, n);
    }
    let cuts = [0, n];
    if (totalW > CAP_W && n > 1) {
      // still too long for one line: split into two balanced lines
      let best = null;
      for (let i = 1; i < n; i++) {
        const m = Math.max(lineW(ws, 0, i), lineW(ws, i, n));
        if (!best || m < best.m) best = { i, m };
      }
      fs = Math.max(40, Math.floor(fs * Math.min(1, CAP_W / best.m)));
      ws = measure(fs);
      cuts = [0, best.i, n];
    }
    const lh = 68;
    const two = cuts.length === 3;
    const cy0 = two ? 1576 : 1610;
    ctx.globalAlpha = clamp(k * 1.6) * out * fade;
    ctx.translate(0, (1 - E.outCubic(k)) * 14 - lift);
    let active = -1;
    c.words.forEach((w, i) => {
      // the first word waits for the caption to be fully visible, so its highlight never fades in
      if (t >= w.s - 0.05 && (i > 0 || k >= 1)) active = i;
    });
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.75)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 3;
    for (let li = 0; li + 1 < cuts.length; li++) {
      const a = cuts[li];
      const b = cuts[li + 1];
      const cy = cy0 + li * lh;
      let x = (W - lineW(ws, a, b)) / 2;
      for (let i = a; i < b; i++) {
        const on = i === active;
        if (on) {
          // the spoken word lifts slightly and takes the channel yellow
          const pk = prog(t, c.words[i].s - 0.05, c.words[i].s + 0.2);
          const sc = 1 + 0.07 * Math.sin(Math.PI * pk);
          ctx.save();
          ctx.translate(x + ws[i] / 2, cy);
          ctx.scale(sc, sc);
          ctx.translate(-(x + ws[i] / 2), -cy);
          ctx.fillStyle = '#ffd60a';
        } else ctx.fillStyle = i < active ? '#ffffff' : 'rgba(255,255,255,0.5)';
        let rx = x;
        for (const r of runs[i]) {
          ctx.font = `700 ${r.sup ? fs * 0.6 : fs}px ${DISPLAY}`;
          ctx.fillText(r.t, rx, cy + 2 - (r.sup ? fs * 0.36 : 0));
          rx += ctx.measureText(r.t).width;
        }
        if (on) ctx.restore();
        x += ws[i] + gapAfter(i);
      }
    }
    ctx.restore();
  }

  /**
   * The spoken caption: the chunk on screen, plus the one that just ended while it dissolves.
   * A hard swap between two chunks reads as a one-frame pop on a still shot; the dissolve spreads
   * the change over ~0.14 s and keeps the karaoke highlight of both chunks intact.
   */
  function drawCaption(t) {
    let c = null;
    let prev = null;
    for (const x of chunks) {
      if (t >= x.show && t < x.hide) c = x;
      else if (x.hide <= t && (!prev || x.hide > prev.hide)) prev = x;
    }
    if (prev && t - prev.hide < 0.14) {
      const d = prog(t, prev.hide, prev.hide + 0.14);
      paintCaption(prev, t, 1 - d, 10 * d);
    }
    if (c) paintCaption(c, t, 1, 0);
  }

  function draw(t) {
    ctx.save();
    // dark scrims keep the title and captions legible on any scene (never white)
    let g = ctx.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, 'rgba(3,5,11,0.9)');
    g.addColorStop(0.62, 'rgba(3,5,11,0.5)');
    g.addColorStop(1, 'rgba(3,5,11,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 360);
    g = ctx.createLinearGradient(0, 1330, 0, 1500);
    g.addColorStop(0, 'rgba(3,5,11,0)');
    g.addColorStop(1, 'rgba(3,5,11,0.94)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 1330, W, 170);
    ctx.fillStyle = 'rgba(3,5,11,0.94)';
    ctx.fillRect(0, 1500, W, H - 1500);
    drawTitle(t);
    drawWatermark();
    drawLabel(t);
    drawCaption(t);
    ctx.restore();
  }

  return { draw, accentAt, chunks, labels };
}
