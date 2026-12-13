// Visual identity of "HP Lemot: 7 Cara Mengatasinya Tanpa ke Servis".
// The stage is a study desk by a window at dusk (3D, see set.js): a birch desk with a slate mat in
// front of a window wall that looks out on a skyline. The 2D layer is full-bleed and quiet: the
// two-line chapter title top-left, a watermark, one accent pill per sentence and karaoke captions in a
// dark box. No panels, no page numbers, no chapter counter, no progress bar. All type is locked: it
// only fades, it never moves.
import { SANS, MONO, DISPLAY, clamp, prog, E, rr, rgba, drawText, richRuns, grain, vignette, bloom, chroma, grade, glow } from '../../web/engine/gfx.js';
import { createHud as createBaseHud } from '../../web/engine/hud.js';

export const INK = '#0d0e0c';
export const PAPER = '#eceae3';
export const AMBER = '#e9b44c';
export const PANEL = 'rgba(11, 13, 18, 0.93)';
export const LINE = 'rgba(236, 234, 227, 0.18)';
export const HEADER_H = 300;
export const FOOTER_Y = 1440;
export const SERIF = 'Spectral';
export const YELLOW = '#ffd60a';
const CAP_W = 900;
const TITLE_X = 56;
const TITLE_SIZE = 60;
/** 0 -> 1 opacity ramp; every 2D element uses this and nothing else. */
const fadeIn = (t, t0, d = 0.3) => prog(t, t0, t0 + d);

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

  /** Behind the 3D set: a warm dark room, only visible where nothing was drawn. */
  function drawBackdrop(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0a0d14');
    g.addColorStop(0.4, '#121722');
    g.addColorStop(0.62, '#0e121a');
    g.addColorStop(1, '#080a0f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    glow(ctx, W * 0.5, 860, 820, '#8fa3c4', 0.05);
  }

  /** Chapter change: two dark shutters close from the top and the bottom and open again. */
  function drawWipe(t) {
    for (let i = 1; i < starts.length; i++) {
      const s = starts[i];
      const a = s - 0.34;
      const b = s + 0.6;
      if (t < a || t > b) continue;
      const acc = vo.chapters[i].accent;
      const k = prog(t, a, b);
      // eased at both ends and thin at the centre line, so the shutters never appear or vanish in one frame
      const open = k < 0.34 ? E.inOutCubic(k / 0.34) : 1 - E.inOutCubic((k - 0.34) / 0.66);
      const hh = 1000 * open;
      if (hh < 0.5) continue;
      const cy = H / 2;
      const soft = Math.min(70, hh * 0.9);
      const e = soft / (2 * (hh + soft));
      ctx.save();
      const g = ctx.createLinearGradient(0, cy - hh - soft, 0, cy + hh + soft);
      g.addColorStop(0, 'rgba(8,10,15,0)');
      g.addColorStop(e, 'rgba(8,10,15,0.98)');
      g.addColorStop(1 - e, 'rgba(8,10,15,0.98)');
      g.addColorStop(1, 'rgba(8,10,15,0)');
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
    bloom(ctx, W, H, { a: 0.15, lo: 0.84, streak: 0, lo2: 0.92 });
    grade(ctx, W, H, { k: 0.3 });
    vignette(ctx, W, H, 0.34, 860);
    grain(ctx, W, H, Math.floor(frame / (vo.fps >= 60 ? 2 : 1)), 0.035);
  }

  return { drawBackdrop, drawWipe, drawBrackets, drawPost, pulseAt };
}

export function createHud({ ctx, W, H, vo }) {
  // caption chunks and sentence labels come from the shared HUD, so they always match the voice-over
  const { chunks, labels } = createBaseHud({ ctx, W, H, vo });
  // a label belongs to its own chapter: the last one leaves with the chapter wipe
  for (const ch of vo.chapters) {
    const last = ch.sentences[ch.sentences.length - 1];
    const l = labels.find((x) => x.start === last.start + 0.05);
    if (l) l.end = Math.min(l.end, ch.end - 0.2);
  }
  // the hook sentence turns from "looks fine" to "what you cannot see": its pill follows the turn
  const SPLIT = { c1s1: ['tapi', 'SERING MACET'] };
  for (const ch of vo.chapters) {
    for (const s of ch.sentences) {
      const sp = SPLIT[s.id];
      if (!sp) continue;
      const u = s.units.find((x) => x.show === sp[0]);
      const i = labels.findIndex((x) => x.start === s.start + 0.05);
      if (!u || i < 0) continue;
      const end = labels[i].end;
      labels[i].end = u.s;
      labels.splice(i + 1, 0, { text: sp[1], color: labels[i].color, start: u.s, end });
    }
  }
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
    const y = 78;
    rr(ctx, x, y, 34, 34, 9);
    ctx.fillStyle = YELLOW;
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

  function drawTitle(t) {
    for (let i = 0; i < chapters.length; i++) {
      const ch = chapters[i];
      const t0 = i === 0 ? 0.12 : ch.start + 0.04;
      if (t < t0 || t > ch.end + 0.06) continue;
      const out = prog(t, ch.end - 0.2, ch.end + 0.04);
      if (out >= 1) continue;
      ctx.save();
      ctx.globalAlpha = 1 - out;
      ch.title.forEach((line, j) => {
        const k = fadeIn(t, t0 + j * 0.1, 0.3);
        if (k <= 0) return;
        const size = fitLine(line, 900, TITLE_SIZE);
        const by = 176 + j * 68;
        ctx.save();
        ctx.globalAlpha *= k;
        drawText(ctx, line, TITLE_X, by, { font: `800 ${size}px ${DISPLAY}`, ls: -1, color: j === 1 ? ch.accent : '#ffffff', shadow: 'rgba(0,0,0,0.75)', blur: 16, sy: 3 });
        ctx.restore();
      });
      ctx.restore();
    }
  }

  /** One accent pill per sentence, above the caption box. */
  function drawLabel(t) {
    let lb = null;
    for (const l of labels) {
      if (t >= l.start && t < l.end) {
        lb = l;
        break;
      }
    }
    if (!lb) return;
    const k = fadeIn(t, lb.start, 0.3);
    if (k <= 0) return;
    const y = 1470;
    ctx.save();
    ctx.font = `700 22px ${MONO}`;
    ctx.letterSpacing = '3px';
    const tw = ctx.measureText(lb.text).width;
    const w = tw + 48;
    ctx.globalAlpha = k;
    rr(ctx, W / 2 - w / 2, y - 22, w, 44, 22);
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
    const cy0 = two ? 1576 : 1610;
    const lines = cuts.length - 1;
    // the dark box behind the captions: as wide as the widest line, as tall as the block
    let bw = 0;
    for (let li = 0; li < lines; li++) bw = Math.max(bw, lineW(ws, cuts[li], cuts[li + 1]));
    const bw2 = Math.min(W - 40, bw + 64);
    ctx.globalAlpha = clamp(k * 1.6);
    rr(ctx, W / 2 - bw2 / 2, cy0 - 48, bw2, 96 + lh * (lines - 1), 20);
    ctx.fillStyle = 'rgba(7,9,12,0.88)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(233,230,220,0.14)';
    ctx.stroke();
    let active = -1;
    c.words.forEach((w, i) => {
      // the first word waits for the caption to be fully visible, so its highlight never fades in
      if (t >= w.s - 0.05 && (i > 0 || k >= 1)) active = i;
    });
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    for (let li = 0; li < lines; li++) {
      const a = cuts[li];
      const b = cuts[li + 1];
      const cy = cy0 + li * lh;
      let x = (W - lineW(ws, a, b)) / 2;
      for (let i = a; i < b; i++) {
        const on = i === active;
        ctx.fillStyle = on ? YELLOW : i < active ? '#ffffff' : 'rgba(255,255,255,0.5)';
        let rx = x;
        for (const r of runs[i]) {
          ctx.font = `700 ${r.sup ? fs * 0.6 : fs}px ${DISPLAY}`;
          ctx.fillText(r.t, rx, cy + 2 - (r.sup ? fs * 0.36 : 0));
          ctx.fillStyle = on ? YELLOW : i < active ? '#ffffff' : 'rgba(255,255,255,0.5)';
          rx += ctx.measureText(r.t).width;
        }
        x += ws[i] + gapAfter(i);
      }
    }
    ctx.restore();
  }

  function draw(t) {
    ctx.save();
    // dark scrims keep the title and the captions legible on any scene (never white)
    let g = ctx.createLinearGradient(0, 0, 0, 380);
    g.addColorStop(0, 'rgba(5,7,10,0.86)');
    g.addColorStop(0.6, 'rgba(5,7,10,0.46)');
    g.addColorStop(1, 'rgba(5,7,10,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 380);
    g = ctx.createLinearGradient(0, 1330, 0, 1500);
    g.addColorStop(0, 'rgba(5,7,10,0)');
    g.addColorStop(1, 'rgba(5,7,10,0.94)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 1330, W, 170);
    ctx.fillStyle = 'rgba(5,7,10,0.94)';
    ctx.fillRect(0, 1500, W, H - 1500);
    drawTitle(t);
    drawWatermark();
    drawLabel(t);
    drawCaption(t);
    ctx.restore();
  }

  return { draw, accentAt, chunks, labels };
}
