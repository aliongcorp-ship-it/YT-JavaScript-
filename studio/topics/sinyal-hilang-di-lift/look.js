// Visual identity of "Kenapa Sinyal HP Hilang di Dalam Lift? Ini Alasannya".
// The stage is a brushed-steel lift cabin and its lobby (3D, see set.js). The 2D layer is quiet and
// editorial: a charcoal header with a fine vertical grain, a chapter numeral in italic serif, the
// two-line title, a watermark, and a charcoal footer with karaoke captions. Warm bone text, muted
// chapter colours, no glow.
import { SANS, MONO, DISPLAY, TAU, clamp, prog, E, rr, rgba, drawText, richRuns, grain, vignette, bloom, chroma, grade } from '../../web/engine/gfx.js';
import { createHud as createBaseHud } from '../../web/engine/hud.js';

export const INK = '#12151a';
export const PAPER = '#ece7dd';
export const BRASS = '#c9a25a';
export const PANEL = 'rgba(18, 21, 26, 0.92)';
export const LINE = 'rgba(236, 231, 221, 0.18)';
export const HEADER_H = 300;
export const FOOTER_Y = 1440;
export const SERIF = 'Spectral';
const CAP_W = 940;
const TITLE_X = 56;
const TITLE_SIZE = 60;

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

  /** Behind the 3D set: a charcoal sweep with a soft neutral pool, only visible where nothing was drawn. */
  function drawBackdrop(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b0d11');
    g.addColorStop(0.42, '#15181e');
    g.addColorStop(0.62, '#12151a');
    g.addColorStop(1, '#08090c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const p = ctx.createRadialGradient(W * 0.5, 860, 0, W * 0.5, 860, 820);
    p.addColorStop(0, 'rgba(150,160,176,0.16)');
    p.addColorStop(0.5, 'rgba(120,130,146,0.06)');
    p.addColorStop(1, 'rgba(120,130,146,0)');
    ctx.fillStyle = p;
    ctx.fillRect(0, 0, W, H);
  }

  /** Chapter change: two steel-dark leaves close over the stage and open again. */
  function drawWipe(t) {
    for (let i = 1; i < starts.length; i++) {
      const s = starts[i];
      const a = s - 0.34;
      const b = s + 0.6;
      if (t < a || t > b) continue;
      const acc = vo.chapters[i].accent;
      const k = prog(t, a, b);
      const open = k < 0.34 ? E.outExpo(k / 0.34) : 1 - E.inCubic((k - 0.34) / 0.66);
      const hh = 300 * open;
      if (hh < 1) continue;
      const cy = (HEADER_H + FOOTER_Y) / 2;
      const soft = 70;
      ctx.save();
      const g = ctx.createLinearGradient(0, cy - hh - soft, 0, cy + hh + soft);
      g.addColorStop(0, 'rgba(10,12,16,0)');
      g.addColorStop(0.14, 'rgba(10,12,16,0.98)');
      g.addColorStop(0.86, 'rgba(10,12,16,0.98)');
      g.addColorStop(1, 'rgba(10,12,16,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, cy - hh - soft, W, hh * 2 + soft * 2);
      ctx.fillStyle = acc;
      ctx.fillRect(0, cy - hh, W, 2);
      ctx.fillRect(0, cy + hh - 2, W, 2);
      ctx.restore();
    }
  }

  function drawBrackets() {}

  function drawPost(t, frame) {
    chroma(ctx, W, H, { amt: 0.3 });
    bloom(ctx, W, H, { a: 0.12, lo: 0.84, streak: 0, lo2: 0.92 });
    grade(ctx, W, H, { k: 0.3 });
    vignette(ctx, W, H, 0.32, 860);
    grain(ctx, W, H, Math.floor(frame / (vo.fps >= 60 ? 2 : 1)), 0.035);
  }

  return { drawBackdrop, drawWipe, drawBrackets, drawPost, pulseAt };
}

export function createHud({ ctx, W, H, vo }) {
  // caption chunks and sentence labels come from the shared HUD, so they always match the voice-over
  const { chunks, labels } = createBaseHud({ ctx, W, H, vo });
  const chapters = vo.chapters;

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

  function drawWatermark() {
    const text = vo.channel || 'JavaScript-28';
    ctx.save();
    ctx.font = `700 26px ${DISPLAY}`;
    const tw = ctx.measureText(text).width;
    const x = W - 56 - (tw + 46);
    const y = 54;
    rr(ctx, x, y, 34, 34, 8);
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = `900 18px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JS', x + 17, y + 18);
    ctx.fillStyle = 'rgba(236,231,221,0.86)';
    ctx.font = `700 26px ${DISPLAY}`;
    ctx.textAlign = 'left';
    ctx.fillText(text, x + 46, y + 18);
    ctx.restore();
  }

  function drawTitle(t) {
    for (let i = 0; i < chapters.length; i++) {
      const ch = chapters[i];
      const t0 = i === 0 ? 0.12 : ch.start + 0.04;
      if (t < t0 || t > ch.end + 0.06) continue;
      const out = prog(t, ch.end - 0.2, ch.end + 0.04);
      if (out >= 1) continue;
      const dx = -26 * E.inCubic(out);
      ctx.save();
      ctx.globalAlpha = 1 - E.inCubic(out);
      // chapter numeral in italic serif, then a hairline
      const kn = E.outExpo(prog(t, t0, t0 + 0.6));
      if (kn > 0) {
        ctx.save();
        ctx.globalAlpha *= clamp(kn * 1.6);
        ctx.font = `italic 600 40px ${SERIF}`;
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = ch.accent;
        ctx.fillText(String(i + 1).padStart(2, '0'), TITLE_X + dx, 92 + (1 - kn) * 10);
        const nw = ctx.measureText(String(i + 1).padStart(2, '0')).width;
        ctx.fillStyle = 'rgba(236,231,221,0.34)';
        ctx.fillRect(TITLE_X + dx + nw + 18, 79, 120 * kn, 2);
        ctx.restore();
      }
      ch.title.forEach((line, j) => {
        const k = E.outExpo(prog(t, t0 + 0.06 + j * 0.1, t0 + 0.7 + j * 0.1));
        if (k <= 0) return;
        const size = fitLine(line, 900, TITLE_SIZE);
        const by = 172 + j * 70;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, by - size * 0.98, W, size * 1.28);
        ctx.clip();
        drawText(ctx, line, TITLE_X + dx, by + (1 - k) * size * 1.16, { font: `800 ${size}px ${DISPLAY}`, ls: -1, color: j === 1 ? ch.accent : '#f1ede4' });
        ctx.restore();
      });
      // a short rule in the chapter colour draws on under the title
      const k0 = E.outExpo(prog(t, t0 + 0.3, t0 + 0.9));
      ctx.fillStyle = ch.accent;
      ctx.fillRect(TITLE_X + dx, 262, 132 * k0, 5);
      ctx.restore();
    }
  }

  function drawHeader(t) {
    ctx.save();
    const g = ctx.createLinearGradient(0, 0, 0, HEADER_H);
    g.addColorStop(0, '#1b1f26');
    g.addColorStop(1, '#12151a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, HEADER_H);
    // brushed grain: fine vertical lines, static
    ctx.fillStyle = 'rgba(255,255,255,0.022)';
    for (let x = 3; x < W; x += 7) ctx.fillRect(x, 0, 1, HEADER_H);
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    for (let x = 0; x < W; x += 11) ctx.fillRect(x, 0, 2, HEADER_H);
    ctx.fillStyle = 'rgba(236,231,221,0.10)';
    ctx.fillRect(0, HEADER_H - 5, W, 1);
    ctx.fillStyle = BRASS;
    ctx.fillRect(0, HEADER_H - 3, W, 3);
    drawWatermark();
    drawTitle(t);
    ctx.restore();
  }

  /** Section tag above the captions: a small plate in the chapter colour with tracked mono caps. */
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
    const y = 1490;
    ctx.save();
    ctx.font = `700 22px ${MONO}`;
    ctx.letterSpacing = '3px';
    const tw = ctx.measureText(lb.text).width;
    const w = tw + 44;
    ctx.globalAlpha = clamp(k * 2.4);
    ctx.translate(0, (1 - e) * 12);
    rr(ctx, W / 2 - w / 2, y - 21, w, 42, 21);
    ctx.fillStyle = accentAt(t);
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
    const cy0 = two ? 1580 : 1614;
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
          // the spoken word sits on a block in the chapter colour
          const pk = prog(t, c.words[i].s - 0.05, c.words[i].s + 0.2);
          const sc = 1 + 0.06 * Math.sin(Math.PI * pk);
          ctx.save();
          ctx.translate(x + ws[i] / 2, cy);
          ctx.scale(sc, sc);
          ctx.translate(-(x + ws[i] / 2), -cy);
          rr(ctx, x - 8, cy - fs * 0.62, ws[i] + 16, fs * 1.24, 9);
          ctx.fillStyle = accentAt(t);
          ctx.fill();
          ctx.fillStyle = INK;
        } else ctx.fillStyle = i < active ? '#ffffff' : 'rgba(236,231,221,0.5)';
        let rx = x;
        for (const r of runs[i]) {
          ctx.font = `700 ${r.sup ? fs * 0.6 : fs}px ${DISPLAY}`;
          ctx.fillText(r.t, rx, cy + 2 - (r.sup ? fs * 0.36 : 0));
          ctx.fillStyle = on ? INK : i < active ? '#ffffff' : 'rgba(236,231,221,0.5)';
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
    ctx.fillStyle = '#0c0e12';
    ctx.fillRect(0, FOOTER_Y, W, H - FOOTER_Y);
    ctx.fillStyle = 'rgba(236,231,221,0.10)';
    ctx.fillRect(0, FOOTER_Y, W, 1);
    ctx.fillStyle = BRASS;
    ctx.fillRect(0, FOOTER_Y + 1, W, 3);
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
