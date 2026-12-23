// JavaScript-28 motion engine: self-contained 2D/3D-look renderer. Design space 1080x1920, output 1440x2560.
// A topic's render.mjs imports this file, defines one scene function per chapter and calls run().
//   node topics/<slug>/render.mjs --shard i --shards n   -> out/seg_i.mp4 (+ out/events.json from shard 0)
//   node topics/<slug>/render.mjs --stills auto|t1,t2 --out dir
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'out');
for (const [fam, pkg, w] of [['J', 'plus-jakarta-sans', [500, 600, 700, 800]], ['M', 'jetbrains-mono', [500, 700, 800]]]) {
  for (const n of w) {
    const f = path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${n}-normal.woff2`);
    if (!GlobalFonts.registerFromPath(f, `${fam}${n}`)) throw new Error('font ' + f);
  }
}

export const W = 1440, H = 2560, S = W / 1080, TAU = Math.PI * 2;
const main = createCanvas(W, H), mainG = main.getContext('2d');
const layer = createCanvas(W, H), layerG = layer.getContext('2d');
export let g = mainG;

export const C = { amb: '#F6A431', gold: '#FFD27A', cream: '#F1ECE3', mute: '#9C968E', red: '#F25B40', teal: '#34D1B2', blue: '#4E9CFF', violet: '#9B7BFF', ink: '#05060A' };

// ---------------------------------------------------------------- math and easing
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const expo = (x) => (x >= 1 ? 1 : x <= 0 ? 0 : 1 - Math.pow(2, -10 * x));
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const back = (x) => { x = clamp(x) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
export const spring = (x) => (x <= 0 ? 0 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x));
export const inn = (t, t0, d = 0.5) => ease((t - t0) / d);
export const out = (t, t1, d = 0.3) => 1 - smooth((t - t1) / d);
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
export function seeded(n) { let k = n % 2147483647 || 1; return () => ((k = (k * 16807) % 2147483647) / 2147483647); }

// ---------------------------------------------------------------- drawing
export function alpha(a, fn) { if (a <= 0.004) return; g.save(); g.globalAlpha *= clamp(a); fn(); g.restore(); }
export function at(x, y, s, rot, fn) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); fn(); g.restore(); }
/** Entrance: fade + rise (text and cards). */
export function rise(t, t0, fn, dy = 40, d = 0.6) { const k = expo((t - t0) / d); alpha(clamp((t - t0) / (d * 0.6)), () => { g.translate(0, (1 - k) * dy); fn(k); }); }
/** Entrance: spring scale around a pivot (objects, badges). */
export function pop(t, t0, x, y, fn, from = 0.6, d = 1) { if (t < t0) return; const k = from + (1 - from) * spring((t - t0) / d); alpha((t - t0) / 0.2, () => { g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(); }); }
export function rr(x, y, w, h, r, fill, stroke, lw = 2) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
export function shadow(c, b, y = 0) { g.shadowColor = c; g.shadowBlur = b * S; g.shadowOffsetY = y * S; }
export function lin(x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => (Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / (stops.length - 1), s))); return gr; }
export function circle(x, y, r, fill, stroke, lw = 2) {
  g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
export function glow(x, y, r, color, a = 1) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, color); gr.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
export const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
export function text(str, x, y, size, color = C.cream, { w = 700, f = 'J', al = 'center', ls = 0, glow: gl = 0 } = {}) {
  g.save();
  g.font = `${size}px ${f}${w}`; g.fillStyle = color; g.textAlign = al; g.textBaseline = 'alphabetic'; g.letterSpacing = `${ls}px`;
  if (gl) shadow(color, gl);
  g.fillText(str, x + (al === 'center' ? ls / 2 : 0), y);
  g.restore();
}
export function tw(str, size, w = 700, f = 'J', ls = 0) { g.save(); g.font = `${size}px ${f}${w}`; g.letterSpacing = `${ls}px`; const m = g.measureText(str).width; g.restore(); return m; }
/** Display headline: gradient fill, revealed by a rising mask. */
export function headline(t, t0, str, x, y, size, { c0 = C.cream, c1 = C.amb, al = 'center' } = {}) {
  const k = expo((t - t0) / 0.8); if (t < t0) return;
  g.save(); g.beginPath(); g.rect(0, y - size * 1.05, 1080, size * 1.4); g.clip();
  g.font = `${size}px J800`; g.textAlign = al; g.letterSpacing = `${-size * 0.015}px`;
  g.fillStyle = lin(0, y - size * 0.8, 0, y, [c0, c0, c1]); shadow(rgba(c1, 0.45), 26);
  g.globalAlpha *= clamp((t - t0) / 0.25); g.fillText(str, x, y + (1 - k) * size); g.restore();
}
/** Glass panel with gradient edge and soft shadow. */
export function card(x, y, w, h, r = 28, { accent = null, fill = null } = {}) {
  g.save(); shadow('rgba(0,0,0,0.6)', 44, 20); rr(x, y, w, h, r, fill || lin(x, y, x, y + h, ['rgba(34,38,52,0.95)', 'rgba(12,14,21,0.96)'])); g.restore();
  rr(x, y, w, h, r, null, lin(x, y, x + w, y + h, [accent ? rgba(accent, 0.85) : 'rgba(255,255,255,0.28)', 'rgba(255,255,255,0.05)', accent ? rgba(accent, 0.35) : 'rgba(255,255,255,0.12)']), 2);
}
export function chip(str, x, y, color = C.amb, size = 28) {
  const w = tw(str, size, 700, 'J', 3) + 74;
  card(x - w / 2, y - size, w, size * 2, size, { accent: color });
  circle(x - w / 2 + 30, y, 8, color); glow(x - w / 2 + 30, y, 26, rgba(color, 0.6));
  text(str, x + 16, y + size * 0.36, size, C.cream, { ls: 3 });
}
export function check(x, y, s, col, k = 1) {
  g.save(); g.strokeStyle = col; g.lineWidth = s * 0.22; g.lineCap = 'round'; g.lineJoin = 'round'; const L = s * 1.6;
  g.setLineDash([L * k, L]); g.beginPath(); g.moveTo(x - s / 2, y); g.lineTo(x - s / 8, y + s * 0.38); g.lineTo(x + s / 2, y - s * 0.38); g.stroke(); g.restore();
}
/** Polyline that draws itself from start (k = 0) to end (k = 1). */
export function trace(pts, k, color, lw, glowR = 12) {
  if (k <= 0) return null;
  const len = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(total); }
  let want = total * clamp(k), head = pts[0];
  g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; if (glowR) shadow(color, glowR);
  g.beginPath(); g.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) {
    const prev = i > 1 ? len[i - 2] : 0;
    if (len[i - 1] <= want) { g.lineTo(...pts[i]); head = pts[i]; continue; }
    const f = (want - prev) / (len[i - 1] - prev || 1);
    head = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; g.lineTo(...head); break;
  }
  g.stroke(); g.restore(); return head;
}

// ---------------------------------------------------------------- atmosphere
const STARS = Array.from({ length: 230 }, () => [rnd() * 1080, rnd() * 1920, 0.5 + rnd() * rnd() * 2.6, rnd() * TAU]);
const BOKEH = Array.from({ length: 16 }, () => [rnd() * 1080, rnd() * 1920, 14 + rnd() * 46, rnd() * TAU, 0.4 + rnd()]);
export function backdrop(t, { top = '#05070E', mid = '#10132A', bottom = '#04050A', key = C.amb, fill = C.blue, gy = 700, stars = 1 } = {}) {
  g.fillStyle = lin(0, 0, 0, 1920, [top, mid, bottom]); g.fillRect(-80, -80, 1240, 2080);
  glow(540 + Math.sin(t * 0.21) * 170, gy + Math.cos(t * 0.17) * 90, 780, rgba(key, 0.13));
  glow(140 + Math.cos(t * 0.13) * 140, 1150, 620, rgba(fill, 0.13));
  glow(960, 260 + Math.sin(t * 0.15) * 90, 520, rgba(C.violet, 0.09));
  if (stars) for (const [x, y, r, p] of STARS) {
    g.fillStyle = `rgba(255,240,214,${stars * (0.22 + 0.24 * Math.sin(t * 1.6 + p))})`;
    g.beginPath(); g.arc(x, (y - t * (3 + r * 4) + 5760) % 1920, r, 0, TAU); g.fill();
  }
}
/** Out-of-focus foreground particles: the nearest parallax layer. */
function bokeh(t, a = 1) {
  for (const [x, y, r, p, v] of BOKEH) glow((x + Math.sin(t * 0.3 + p) * 40 + 1080) % 1080, (y - t * 24 * v + 19200) % 1920, r, 'rgba(255,190,110,0.16)', a * (0.5 + 0.5 * Math.sin(t * 0.9 + p)));
}
/** Perspective floor grid that scrolls toward the viewer. */
export function floorGrid(t, y0, color = C.amb, a = 0.25, speed = 0.35) {
  g.save(); g.lineWidth = 1.5;
  for (let i = -9; i <= 9; i++) { g.strokeStyle = lin(0, y0, 0, 1920, [rgba(color, 0), rgba(color, a)]); g.beginPath(); g.moveTo(540 + i * 26, y0); g.lineTo(540 + i * 230, 1920); g.stroke(); }
  for (let i = 0; i < 12; i++) { const k = ((i + t * speed) % 12) / 12; const y = y0 + (1920 - y0) * k * k; g.strokeStyle = rgba(color, a * k); g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
  g.restore();
}

// ---------------------------------------------------------------- post: bloom, vignette, grain
const small = createCanvas(W / 8, H / 8), smallG = small.getContext('2d');
const GRAIN = [0, 1, 2, 3].map((n) => {
  const c = createCanvas(360, 640), x = c.getContext('2d'), im = x.createImageData(360, 640), r = seeded(991 + n * 77);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - 0.5) * 110; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
});
function post(frameNo) {
  smallG.save(); smallG.filter = 'brightness(0.72) contrast(2.1) blur(5px)'; smallG.drawImage(main, 0, 0, W / 8, H / 8); smallG.restore();
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.34; g.drawImage(small, 0, 0, W, H);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const v = g.createRadialGradient(W / 2, H * 0.44, H * 0.24, W / 2, H * 0.48, H * 0.68); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.07; g.drawImage(GRAIN[(frameNo >> 1) % GRAIN.length], 0, 0, W, H);
  g.restore();
}

// ---------------------------------------------------------------- timeline, captions, chrome, CLI
export function load(topicDir) {
  const vo = JSON.parse(readFileSync(path.join(topicDir, 'vo/vo.json'), 'utf8'));
  const sent = {};
  for (const c of vo.chapters) for (const s of c.sentences) sent[s.id] = s;
  const get = (id) => { if (!sent[id]) throw new Error('sentence ' + id); return sent[id]; };
  return {
    vo,
    st: (id) => get(id).start,
    en: (id) => get(id).end,
    wt: (id, word, nth = 0) => {
      const hit = get(id).units.filter((u) => u.show.toLowerCase().replace(/[^a-z0-9-]/g, '') === word.toLowerCase());
      if (!hit[nth]) throw new Error(`word ${word} not in ${id}`);
      return hit[nth].s;
    },
  };
}

function layout(s) {
  let size = 58;
  for (;;) {
    const sp = size * 0.3, lines = [[]];
    let w = 0;
    for (const u of s.units) {
      const uw = tw(u.show, size, 800);
      if (w && w + sp + uw > 920) { lines.push([]); w = 0; }
      lines.at(-1).push({ u, w: uw }); w += (w ? sp : 0) + uw;
    }
    if (lines.length <= 3 || size <= 42) return { size, sp, lines };
    size -= 2;
  }
}

export function run({ K, scenes, tag, events }) {
  const VO = K.vo, FPS = VO.fps, TOTAL = VO.total, CH = VO.chapters;
  if (scenes.length !== CH.length) throw new Error(`${scenes.length} scenes for ${CH.length} chapters`);
  const SL = CH.flatMap((c) => c.sentences), LAY = SL.map(layout);

  function captions(t) {
    SL.forEach((s, i) => {
      const t0 = s.start - 0.15, t1 = i + 1 < SL.length ? SL[i + 1].start - 0.17 : TOTAL;
      if (t < t0 || t > t1) return;
      const a = smooth((t - t0) / 0.18) * smooth((t1 - t) / 0.14);
      const { size, sp, lines } = LAY[i], lh = size * 1.32;
      const spoken = s.units.filter((u) => t >= u.s - 0.03);
      const cur = t <= s.end + 0.15 ? spoken.at(-1) : null;
      const pos = new Map();
      lines.forEach((line, li) => {
        let x = 540 - (line.reduce((q, o) => q + o.w, 0) + sp * (line.length - 1)) / 2;
        const y = 1560 - ((lines.length - 1) * lh) / 2 + li * lh;
        for (const { u, w } of line) { pos.set(u, { x, y, w }); x += w + sp; }
      });
      alpha(a, () => {
        g.translate(0, (1 - expo((t - t0) / 0.45)) * 26);
        if (cur) {
          // the highlight bar glides from the previous word to the current one
          const prev = spoken.at(-2), p = pos.get(cur), q = prev ? pos.get(prev) : p, k = expo((t - cur.s) / 0.22);
          const from = q.y === p.y ? q : p;
          rr(lerp(from.x, p.x, k) - 2, p.y + size * 0.2, lerp(from.w, p.w, k) + 4, 7, 4, C.amb);
          glow(lerp(from.x, p.x, k) + p.w / 2, p.y + size * 0.22, p.w * 0.7, 'rgba(246,164,49,0.22)');
        }
        for (const [u, { x, y }] of pos) {
          const on = u === cur, done = t >= u.s;
          g.save(); g.font = `${size}px J800`; g.textAlign = 'left';
          g.fillStyle = on ? C.gold : done ? C.cream : 'rgba(241,236,227,0.30)';
          if (on) shadow('rgba(246,164,49,0.8)', 24); else shadow('rgba(0,0,0,0.85)', 10, 3);
          g.fillText(u.show, x, y - (on ? 4 : 0)); g.restore();
        }
      });
    });
  }

  function chrome(t, ci) {
    g.fillStyle = lin(0, 0, 0, 290, ['rgba(0,0,0,0.80)', 'rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']); g.fillRect(0, 0, 1080, 290);
    // channel watermark, top left
    g.save(); shadow('rgba(246,164,49,0.6)', 14); rr(48, 52, 50, 50, 13, lin(48, 52, 98, 102, [C.gold, C.amb, '#D9711B'])); g.restore();
    text('</>', 73, 85, 23, '#1A0F02', { f: 'M', w: 800 });
    g.save(); shadow('rgba(0,0,0,0.85)', 10, 2); text('JavaScript-28', 114, 90, 38, C.cream, { al: 'left', w: 800, ls: 1.5 }); g.restore();
    text(tag, 1030, 85, 23, C.mute, { al: 'right', ls: 4, w: 700 });
    // section header: the structure of the explanation stays visible
    const c = CH[ci], k = expo((t - c.start) / 0.7);
    alpha(clamp((t - c.start) / 0.3) * (ci < CH.length - 1 ? smooth((c.end - t) / 0.2) : 1), () => {
      const x = 48 - (1 - k) * 40;
      rr(x, 134, 80, 52, 12, 'rgba(246,164,49,0.14)', C.amb, 2);
      text(String(ci + 1).padStart(2, '0'), x + 40, 171, 29, C.gold, { f: 'M', w: 800 });
      text(c.title[0], x + 102, 172, 34, C.cream, { al: 'left', w: 800, ls: 4 });
      rr(x + 102, 190, tw(c.title[0], 34, 800, 'J', 4) * k, 4, 2, C.amb);
    });
    // chapter timeline
    const gap = 10, w = (984 - gap * (CH.length - 1)) / CH.length;
    CH.forEach((ch, i) => {
      const x = 48 + i * (w + gap), p = clamp((t - ch.start) / (ch.end - ch.start));
      rr(x, 1866, w, 8, 4, 'rgba(255,255,255,0.16)');
      if (p > 0) rr(x, 1866, Math.max(8, w * p), 8, 4, C.amb);
      if (i === ci) glow(x + w * p, 1870, 30, 'rgba(255,200,110,0.8)');
    });
  }

  function world(t, ci) {
    const c = CH[ci], p = clamp((t - c.start) / (c.end - c.start)), dir = ci % 2 ? 1 : -1;
    g.save();
    // slow camera: push in with a slight drift, alternating direction per chapter
    const z = 1.0 + 0.05 * inOut(p);
    g.translate(540 + dir * lerp(-8, 8, p) + Math.sin(t * 0.7) * 2.5, 760 + Math.cos(t * 0.55) * 2.5); g.scale(z, z); g.translate(-540, -760);
    scenes[ci](t, t - c.start, p);
    g.restore();
  }

  function frame(t, frameNo = Math.round(t * FPS)) {
    let ci = 0;
    CH.forEach((c, i) => { if (t >= c.start) ci = i; });
    const c = CH[ci];
    // zoom-through transition: the old picture flies past, the new one arrives from depth (never both at once)
    const inK = ci ? clamp((t - c.start) / 0.45) : 1, outK = ci < CH.length - 1 ? clamp((t - (c.end - 0.26)) / 0.26) : 0;
    g = mainG; g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.fillStyle = C.ink; g.fillRect(0, 0, 1080, 1920);
    if (inK < 1 || outK > 0) {
      g = layerG; g.setTransform(S, 0, 0, S, 0, 0); g.clearRect(0, 0, 1080, 1920); world(t, ci);
      g = mainG;
      const scale = outK > 0 ? 1 + 0.35 * outK * outK : lerp(0.84, 1, expo(inK));
      const a = outK > 0 ? 1 - outK * outK : clamp(inK * 2.2);
      const blur = outK > 0 ? outK : 1 - inK;
      for (let i = 0; i < 5; i++) {
        const s = scale * (1 + i * 0.035 * blur);
        g.globalAlpha = a / (i + 1);
        g.drawImage(layer, 540 - 540 * s, 760 - 760 * s, 1080 * s, 1920 * s);
      }
      g.globalAlpha = 1;
    } else world(t, ci);
    bokeh(t, 0.8);
    g.fillStyle = lin(0, 1360, 0, 1920, [[0, 'rgba(5,6,10,0)'], [0.22, 'rgba(5,6,10,0.90)'], [1, 'rgba(5,6,10,0.97)']]); g.fillRect(0, 1360, 1080, 560);
    post(frameNo);
    g.setTransform(S, 0, 0, S, 0, 0);
    captions(t); chrome(t, ci);
    if (t > TOTAL - 0.5) { g.fillStyle = `rgba(0,0,0,${smooth((t - TOTAL + 0.5) / 0.5)})`; g.fillRect(0, 0, 1080, 1920); }
  }

  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
  const ev = events.map(([type, t, gain = 0.6]) => ({ type, t: +t.toFixed(3), gain }));
  if (arg('stills')) {
    const dir = arg('out', OUT); mkdirSync(dir, { recursive: true });
    const list = arg('stills') === 'auto'
      ? SL.flatMap((s) => [s.start + (s.end - s.start) * 0.5, s.end - 0.05])
      : arg('stills').split(',').map(Number);
    list.forEach((t, i) => { const t0 = Date.now(); frame(t); writeFileSync(path.join(dir, `still_${String(i).padStart(2, '0')}_${t.toFixed(2)}.png`), main.toBuffer('image/png')); console.log(`still ${t.toFixed(2)} ${Date.now() - t0}ms`); });
    return Promise.resolve();
  }
  const shard = +arg('shard', 0), shards = +arg('shards', 1);
  mkdirSync(OUT, { recursive: true });
  if (shard === 0) writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(ev));
  let ff = process.env.FFMPEG;
  if (!ff) { try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); ff = 'ffmpeg'; } catch { ff = execFileSync('python', ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())']).toString().trim(); } }
  const n = Math.round(TOTAL * FPS), from = Math.floor((n * shard) / shards), to = Math.floor((n * (shard + 1)) / shards);
  const p = spawn(ff, ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '15', path.join(OUT, `seg_${shard}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => p.on('close', (c) => (c ? rej(new Error('ffmpeg ' + c)) : res())));
  return (async () => {
    for (let f = from; f < to; f++) {
      frame(f / FPS, f);
      const buf = Buffer.from(mainG.getImageData(0, 0, W, H).data.buffer);
      if (!p.stdin.write(buf)) await new Promise((r) => p.stdin.once('drain', r));
      if ((f - from) % 300 === 0) console.log(`shard ${shard}: ${f - from}/${to - from}`);
    }
    p.stdin.end(); await done;
  })();
}
