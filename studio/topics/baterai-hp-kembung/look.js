// Visual identity of "Baterai HP Kembung? Jangan Ditusuk!": a teardown bench with safety signage.
// The stage is a light bench with a green cutting mat (3D), the header is a paper label with the
// chapter title on a hazard-yellow marker block, the footer is a black panel with karaoke captions,
// and the progress bar is a battery that charges up. Everything is vector-drawn.
import { SANS, MONO, DISPLAY, TAU, clamp, prog, lerp, E, rr, rgba, glow, drawText, richRuns, vignette, grain, mixHex } from '../../web/engine/gfx.js';
import { createHud as createBaseHud } from '../../web/engine/hud.js';

export const INK = '#101216';
export const PAPER = '#ece8df';
export const HAZ = '#ffd400';
export const HEADER_H = 334;
export const FOOTER_Y = 1436;
const CAP_W = 940;
const TITLE_X = 56;
const TITLE_SIZE = 60;

/** Diagonal hazard stripes clipped to a rectangle. off moves the pattern (px). */
export function stripes(ctx, x, y, w, h, o = {}) {
  const p = o.period || 44;
  const sw = o.sw || p / 2;
  const off = o.off || 0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = o.bg ?? INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = o.fg ?? HAZ;
  const n = Math.ceil((w + h) / p) + 3;
  for (let i = -n; i < n; i++) {
    const x0 = x + i * p + (off % p);
    ctx.beginPath();
    ctx.moveTo(x0, y + h);
    ctx.lineTo(x0 + sw, y + h);
    ctx.lineTo(x0 + sw + h, y);
    ctx.lineTo(x0 + h, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function createFx({ ctx, W, H, vo }) {
  const starts = vo.chapters.map((c) => c.start);
  const pulseAt = (t) => {
    let p = 0;
    for (const s of starts) {
      const d = t - s;
      if (d >= 0 && d < 0.9) p = Math.max(p, 1 - d / 0.9);
    }
    return p;
  };

  /** The wall behind the bench; the 3D floor covers the stage. */
  function drawBackdrop() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#c9c5bb');
    g.addColorStop(0.4, '#d8d4cb');
    g.addColorStop(1, '#c4c0b6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    glow(ctx, W * 0.5, 800, 900, '#f6f3ec', 0.3);
  }

  /**
   * Chapter change: a hazard tape opens like a seam across the stage, carries the chapter number
   * and closes again. The scenes cross-fade underneath.
   */
  function drawWipe(t) {
    for (let i = 1; i < starts.length; i++) {
      const s = starts[i];
      const a = s - 0.34;
      const b = s + 0.6;
      if (t < a || t > b) continue;
      const k = prog(t, a, b);
      const open = k < 0.34 ? E.outExpo(k / 0.34) : 1 - E.inCubic((k - 0.34) / 0.66);
      const hh = 250 * open;
      if (hh < 1) continue;
      const cy = (HEADER_H + FOOTER_Y) / 2;
      ctx.save();
      ctx.translate(W / 2, cy);
      ctx.rotate(-0.07);
      // soft shadow of the tape on the bench
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 18;
      ctx.fillStyle = INK;
      ctx.fillRect(-W, -hh, W * 2, hh * 2);
      ctx.restore();
      stripes(ctx, -W, -hh, W * 2, hh * 2, { period: 112, sw: 56, off: t * 520 });
      ctx.fillStyle = INK;
      ctx.fillRect(-W, -hh, W * 2, 8);
      ctx.fillRect(-W, hh - 8, W * 2, 8);
      // number plate
      const pk = clamp((open - 0.45) / 0.4);
      if (pk > 0) {
        const pw = 250;
        const ph = 150;
        ctx.save();
        ctx.globalAlpha = pk;
        ctx.translate(0, (1 - E.outBack(pk)) * 24);
        rr(ctx, -pw / 2, -ph / 2, pw, ph, 14);
        ctx.fillStyle = INK;
        ctx.fill();
        ctx.strokeStyle = HAZ;
        ctx.lineWidth = 5;
        rr(ctx, -pw / 2 + 9, -ph / 2 + 9, pw - 18, ph - 18, 8);
        ctx.stroke();
        ctx.font = `800 96px ${MONO}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = HAZ;
        ctx.fillText(String(i + 1).padStart(2, '0'), 0, 4);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  function drawBrackets() {}

  function drawPost(t, frame) {
    // the bench is bright, so the lens only darkens the corners a little and adds fine grain
    vignette(ctx, W, H, 0.2, 880);
    grain(ctx, W, H, Math.floor(frame / (vo.fps >= 60 ? 2 : 1)), 0.03);
  }

  return { drawBackdrop, drawWipe, drawBrackets, drawPost, pulseAt };
}

export function createHud({ ctx, W, H, vo }) {
  // caption chunks and sentence labels come from the shared HUD, so they always match the voice-over
  const { chunks, labels } = createBaseHud({ ctx, W, H, vo });
  const chapters = vo.chapters;
  const total = vo.total;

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

  /** Progress bar drawn as a battery that fills up; the chapter starts are cell dividers. */
  function drawProgress(t) {
    const acc = accentAt(t);
    const k = clamp(t / total);
    const x = 56;
    const y = 24;
    const w = 944;
    const h = 34;
    ctx.save();
    rr(ctx, x + w + 4, y + 9, 12, 16, 4);
    ctx.fillStyle = INK;
    ctx.fill();
    rr(ctx, x, y, w, h, 9);
    ctx.fillStyle = 'rgba(16,18,22,0.08)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.stroke();
    const iw = w - 12;
    const fw = Math.max(h - 12, iw * k);
    rr(ctx, x + 6, y + 6, fw, h - 12, 5);
    ctx.fillStyle = acc;
    ctx.fill();
    ctx.fillStyle = PAPER;
    for (const ch of chapters) if (ch.start > 0) ctx.fillRect(x + 6 + iw * (ch.start / total) - 1.5, y + 6, 3, h - 12);
    ctx.restore();
  }

  function drawWatermark() {
    const text = vo.channel || 'JavaScript-28';
    ctx.save();
    ctx.font = `700 26px ${DISPLAY}`;
    const tw = ctx.measureText(text).width;
    const x = W - 56 - (tw + 46);
    const y = 82;
    rr(ctx, x, y, 34, 34, 8);
    ctx.fillStyle = INK;
    ctx.fill();
    ctx.fillStyle = HAZ;
    ctx.font = `900 18px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JS', x + 17, y + 18);
    ctx.fillStyle = INK;
    ctx.font = `700 26px ${DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(text, x + 46, y + 18);
    ctx.restore();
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
      // chapter chip in the chapter colour and a rule that draws on
      const k0 = E.outExpo(prog(t, t0, t0 + 0.55));
      const idx = String(i + 1).padStart(2, '0');
      const tot = '/ ' + String(n).padStart(2, '0');
      ctx.font = `700 22px ${MONO}`;
      ctx.letterSpacing = '2px';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      const cw = ctx.measureText(idx + ' ' + tot).width + 30;
      ctx.fillStyle = ch.accent;
      rr(ctx, TITLE_X + dx, 82 + (1 - k0) * 8, cw, 38, 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(idx, TITLE_X + dx + 15, 102 + (1 - k0) * 8);
      const w0 = ctx.measureText(idx).width;
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillText(tot, TITLE_X + dx + 15 + w0 + 8, 102 + (1 - k0) * 8);
      ctx.fillStyle = INK;
      ctx.fillRect(TITLE_X + dx + cw + 16, 99, 86 * k0, 4);
      ctx.letterSpacing = '0px';
      // headline: the first line rises out of its mask, the second is marked with a hazard block
      ch.title.forEach((line, j) => {
        const k = E.outExpo(prog(t, t0 + 0.06 + j * 0.1, t0 + 0.7 + j * 0.1));
        if (k <= 0) return;
        const size = fitLine(line, 900, TITLE_SIZE);
        const by = 190 + j * 68;
        if (j === 1) {
          const mk = E.outExpo(prog(t, t0 + 0.26, t0 + 0.86));
          ctx.font = `800 ${size}px ${DISPLAY}`;
          ctx.letterSpacing = '-1px';
          const lw = ctx.measureText(line).width;
          ctx.fillStyle = HAZ;
          ctx.fillRect(TITLE_X + dx - 12, by - size * 0.78, (lw + 24) * mk, size * 1.0);
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, by - size * 0.98, W, size * 1.28);
        ctx.clip();
        drawText(ctx, line, TITLE_X + dx, by + (1 - k) * size * 1.16, { font: `800 ${size}px ${DISPLAY}`, ls: -1, color: INK });
        ctx.restore();
      });
      ctx.restore();
    }
  }

  function drawHeader(t) {
    ctx.save();
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, HEADER_H);
    const g = ctx.createLinearGradient(0, 0, 0, HEADER_H);
    g.addColorStop(0, 'rgba(255,255,255,0.5)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, HEADER_H);
    ctx.fillStyle = INK;
    ctx.fillRect(0, HEADER_H - 19, W, 3);
    stripes(ctx, 0, HEADER_H - 16, W, 16, { period: 40, sw: 20 });
    ctx.fillStyle = INK;
    ctx.fillRect(0, HEADER_H, W, 3);
    drawProgress(t);
    drawWatermark();
    drawTitle(t);
    ctx.restore();
  }

  /** Section tag above the captions: a hazard-yellow plate with tracked mono caps. */
  function drawLabel(t) {
    let lb = null;
    for (const l of labels) {
      if (t >= l.start && t < l.end) {
        lb = l;
        break;
      }
    }
    if (!lb) return;
    const k = prog(t, lb.start, lb.start + 0.32);
    if (k <= 0) return;
    const e = E.outExpo(k);
    const y = 1486;
    ctx.save();
    ctx.font = `700 22px ${MONO}`;
    ctx.letterSpacing = '3px';
    const tw = ctx.measureText(lb.text).width;
    const w = tw + 44;
    ctx.globalAlpha = clamp(k * 2.4);
    ctx.translate(0, (1 - e) * 12);
    rr(ctx, W / 2 - w / 2, y - 21, w, 42, 6);
    ctx.fillStyle = HAZ;
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lb.text, W / 2 + 1.5, y + 2);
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
    const k = prog(t, c.show, c.show + 0.16);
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
    ctx.globalAlpha = clamp(k * 1.6);
    ctx.translate(0, (1 - E.outCubic(k)) * 14);
    let active = -1;
    c.words.forEach((w, i) => {
      // the first word waits for the caption to be fully visible, so its highlight never fades in
      if (t >= w.s - 0.05 && (i > 0 || k >= 1)) active = i;
    });
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    for (let li = 0; li + 1 < cuts.length; li++) {
      const a = cuts[li];
      const b = cuts[li + 1];
      const cy = cy0 + li * lh;
      let x = (W - lineW(ws, a, b)) / 2;
      for (let i = a; i < b; i++) {
        const on = i === active;
        if (on) {
          // the spoken word sits on a hazard-yellow block
          const pk = prog(t, c.words[i].s - 0.05, c.words[i].s + 0.2);
          const sc = 1 + 0.06 * Math.sin(Math.PI * pk);
          ctx.save();
          ctx.translate(x + ws[i] / 2, cy);
          ctx.scale(sc, sc);
          ctx.translate(-(x + ws[i] / 2), -cy);
          rr(ctx, x - 8, cy - fs * 0.62, ws[i] + 16, fs * 1.24, 9);
          ctx.fillStyle = HAZ;
          ctx.fill();
          ctx.fillStyle = INK;
        } else ctx.fillStyle = i < active ? '#ffffff' : 'rgba(255,255,255,0.52)';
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

  function drawFooter(t) {
    ctx.save();
    ctx.fillStyle = '#0d0e11';
    ctx.fillRect(0, FOOTER_Y, W, H - FOOTER_Y);
    ctx.fillStyle = INK;
    ctx.fillRect(0, FOOTER_Y - 19, W, 3);
    stripes(ctx, 0, FOOTER_Y - 16, W, 16, { period: 40, sw: 20 });
    ctx.fillStyle = INK;
    ctx.fillRect(0, FOOTER_Y - 22, W, 3);
    drawLabel(t);
    drawCaption(t);
    ctx.restore();
  }

  function draw(t) {
    drawFooter(t);
    drawHeader(t);
  }

  return { draw, accentAt, chunks, labels };
}
