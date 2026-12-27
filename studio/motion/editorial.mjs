// JavaScript-28 editorial engine: flat 2D motion graphics at native 1080x1920.
// No neon, bloom, bokeh or progress indicators. Captions keep the look of engine.mjs.
//   node topics/<slug>/render.mjs --shard i --shards n   -> out/seg_i.mp4 (+ out/events.json)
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

export const W = 1080, H = 1920, TAU = Math.PI * 2;
const main = createCanvas(W, H), mainG = main.getContext('2d');
const layer = createCanvas(W, H), layerG = layer.getContext('2d');
export let g = mainG;
/** Run `fn` with all drawing helpers pointed at another 2D context (cached layers). */
export function withContext(ctx, fn) { const prev = g; g = ctx; try { fn(); } finally { g = prev; } }

export const C = {
  bg: '#111722', bg2: '#0C111A', panel: '#1A2333', panel2: '#222D40', line: 'rgba(242,237,228,0.14)',
  cream: '#F2EDE4', mute: '#97A0AE', amb: '#F2A33A', gold: '#FFD27A', red: '#DF6350', blue: '#6C9FD8', teal: '#6DB8A8', ink: '#090D14', paper: '#EDE6D8',
};

// ---------------------------------------------------------------- math and easing
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const expo = (x) => (x >= 1 ? 1 : x <= 0 ? 0 : 1 - Math.pow(2, -10 * x));
export const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
/** Gentle overshoot: settles without bouncing. */
export const back = (x) => { x = clamp(x) - 1; return 1 + 2.2 * x * x * x + 1.2 * x * x; };
export const inn = (t, t0, d = 0.5) => out3((t - t0) / d);
export const fade = (t, t1, d = 0.25) => 1 - smooth((t - t1) / d);
export function seeded(n) { let k = n % 2147483647 || 1; return () => ((k = (k * 16807) % 2147483647) / 2147483647); }

// ---------------------------------------------------------------- drawing
export function alpha(a, fn) { if (a <= 0.004) return; g.save(); g.globalAlpha *= clamp(a); fn(); g.restore(); }
export function at(x, y, s, rot, fn) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); fn(); g.restore(); }
export function rise(t, t0, fn, dy = 34, d = 0.6) { if (t < t0) return; const k = expo((t - t0) / d); alpha((t - t0) / (d * 0.5), () => { g.translate(0, (1 - k) * dy); fn(k); }); }
export function pop(t, t0, x, y, fn, d = 0.45) { if (t < t0) return; const k = 0.82 + 0.18 * back((t - t0) / d); alpha((t - t0) / 0.18, () => { g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(); }); }
export function rr(x, y, w, h, r, fill, stroke, lw = 2) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
export function circle(x, y, r, fill, stroke, lw = 2) {
  g.beginPath(); g.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
export function poly(pts, fill, stroke, lw = 2) {
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
}
export function lin(x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => (Array.isArray(s) ? gr.addColorStop(s[0], s[1]) : gr.addColorStop(i / (stops.length - 1), s))); return gr; }
export const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
export function shadow(c, b, y = 0) { g.shadowColor = c; g.shadowBlur = b; g.shadowOffsetY = y; }
export function text(str, x, y, size, color = C.cream, { w = 700, f = 'J', al = 'center', ls = 0 } = {}) {
  g.save(); g.font = `${size}px ${f}${w}`; g.fillStyle = color; g.textAlign = al; g.textBaseline = 'alphabetic'; g.letterSpacing = `${ls}px`;
  g.fillText(str, x + (al === 'center' ? ls / 2 : 0), y); g.restore();
}
export function tw(str, size, w = 700, f = 'J', ls = 0) { g.save(); g.font = `${size}px ${f}${w}`; g.letterSpacing = `${ls}px`; const m = g.measureText(str).width; g.restore(); return m; }
/** Display headline: solid colour, revealed by a rising mask, with a short accent rule. */
export function headline(t, t0, str, x, y, size, { color = C.cream, rule = C.amb } = {}) {
  if (t < t0) return;
  const k = expo((t - t0) / 0.7);
  g.save(); g.beginPath(); g.rect(0, y - size, 1080, size * 1.28); g.clip(); text(str, x, y + (1 - k) * size, size, color, { w: 800, ls: -size * 0.012 }); g.restore();
  if (rule) rr(x - 40 * k, y + size * 0.36, 80 * k, 6, 3, rule);
}
export function panel(x, y, w, h, { r = 24, fill = C.panel, accent = null, lift = 1 } = {}) {
  g.save(); shadow('rgba(0,0,0,0.34)', 34 * lift, 16 * lift); rr(x, y, w, h, r, fill); g.restore();
  rr(x + 0.5, y + 0.5, w - 1, h - 1, r, null, C.line, 1.5);
  if (accent) rr(x + 28, y, 64, 6, [0, 0, 6, 6], accent);
}
export function tag(str, x, y, { color = C.amb, size = 28, solid = false } = {}) {
  const w = tw(str, size, 700, 'J', 2) + 56;
  g.save(); shadow('rgba(0,0,0,0.3)', 18, 8); rr(x - w / 2, y - size, w, size * 2, 10, solid ? color : C.panel2); g.restore();
  if (!solid) rr(x - w / 2, y - size, 7, size * 2, [10, 0, 0, 10], color);
  text(str, x + (solid ? 0 : 3), y + size * 0.36, size, solid ? C.ink : C.cream, { ls: 2, w: 700 });
}
export function check(x, y, s, col, k = 1) {
  if (k <= 0) return;
  k = Math.min(k, 1);
  g.save(); g.strokeStyle = col; g.lineWidth = s * 0.2; g.lineCap = 'round'; g.lineJoin = 'round'; const L = s * 1.6;
  g.setLineDash([L * k + 0.01, L]); g.beginPath(); g.moveTo(x - s / 2, y); g.lineTo(x - s / 8, y + s * 0.38); g.lineTo(x + s / 2, y - s * 0.38); g.stroke(); g.restore();
}
export function cross(x, y, s, col, k = 1) { if (k <= 0) return; trace([[x - s, y - s], [x + s, y + s]], k * 2, col, s * 0.26); trace([[x + s, y - s], [x - s, y + s]], k * 2 - 1, col, s * 0.26); }
/** Polyline that draws itself from start (k = 0) to end (k = 1). Returns the pen position. */
export function trace(pts, k, color, lw, dash = null) {
  if (k <= 0) return null;
  const len = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(total); }
  const want = total * clamp(k); let head = pts[0];
  g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; if (dash) g.setLineDash(dash);
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const prev = i > 1 ? len[i - 2] : 0;
    if (len[i - 1] <= want) { g.lineTo(pts[i][0], pts[i][1]); head = pts[i]; continue; }
    const f = (want - prev) / (len[i - 1] - prev || 1);
    head = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; g.lineTo(head[0], head[1]); break;
  }
  g.stroke(); g.restore(); return head;
}
export function arrow(pts, k, color, lw = 6) {
  const h = trace(pts, k, color, lw); if (!h || k < 0.15) return;
  let i = pts.length - 1; const a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
  trace([[h[0] - Math.cos(a - 0.55) * lw * 3.2, h[1] - Math.sin(a - 0.55) * lw * 3.2], h, [h[0] - Math.cos(a + 0.55) * lw * 3.2, h[1] - Math.sin(a + 0.55) * lw * 3.2]], 1, color, lw);
}
/** Data packet travelling along a polyline, looping. */
export function packets(pts, t, color, n = 3, speed = 0.55, r = 9) {
  const seg = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); total += d; }
  for (let j = 0; j < n; j++) {
    let d = (((t * speed + j / n) % 1) + 1) % 1 * total, i = 0;
    while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
    const f = d / (seg[i] || 1), x = lerp(pts[i][0], pts[i + 1][0], f), y = lerp(pts[i][1], pts[i + 1][1], f);
    rr(x - r, y - r, r * 2, r * 2, 4, color);
  }
}

// ---------------------------------------------------------------- background: flat colour, fine paper grain
const GRAIN = (() => {
  const c = createCanvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), r = seeded(1701);
  for (let i = 0; i < im.data.length; i += 4) { const v = r() < 0.5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.floor(r() * 9); }
  x.putImageData(im, 0, 0); return c;
})();
export function paper(top = C.bg, bottom = C.bg2) {
  g.fillStyle = lin(0, 0, 0, 1920, [top, bottom]); g.fillRect(-200, -100, 1480, 2120);
  g.drawImage(GRAIN, 0, 0);
}
/** Faint measured grid, like drafting paper; drifts very slowly. */
export function grid(t, a = 0.05, step = 90) {
  g.save(); g.strokeStyle = `rgba(242,237,228,${a})`; g.lineWidth = 1;
  const off = (t * 6) % step;
  for (let x = -step + off; x < 1080 + step; x += step) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1420); g.stroke(); }
  for (let y = off; y < 1420; y += step) { g.beginPath(); g.moveTo(0, y); g.lineTo(1080, y); g.stroke(); }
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

// themes (optional, one per chapter): { light: page is bright, so the header uses ink; cut: how the chapter enters }
export function run({ K, scenes, label, events, themes = [], transitionOverlay = null, worldPush = 0.025 }) {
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
      const curIdx = spoken.length ? s.units.indexOf(spoken.at(-1)) : -1;
      // Highlight transitions must never pop in one frame: word colour, the
      // underline bar and the glow all crossfade over ~0.1-0.22 s, including
      // when the highlighted word moves to the next caption line.
      const GOLD = [255, 210, 122, 1], CREAM = [241, 236, 227, 1], DIM = [241, 236, 227, 0.3];
      const mixa = (c1, c2, k) => c1.map((v, j) => lerp(v, c2[j], k));
      const css = (c) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${c[3].toFixed(3)})`;
      const amtOf = (idx) => {
        const u = s.units[idx];
        if (!u) return 0;
        const nxt = s.units[idx + 1];
        return smooth((t - u.s) / 0.12) * (nxt ? 1 - smooth((t - nxt.s) / 0.12) : 1);
      };
      const pos = new Map();
      lines.forEach((line, li) => {
        let x = 540 - (line.reduce((q, o) => q + o.w, 0) + sp * (line.length - 1)) / 2;
        const y = 1560 - ((lines.length - 1) * lh) / 2 + li * lh;
        for (const { u, w } of line) { pos.set(u, { x, y, w }); x += w + sp; }
      });
      alpha(a, () => {
        g.translate(0, (1 - expo((t - t0) / 0.45)) * 26);
        if (curIdx >= 0) {
          const curU = s.units[curIdx], p = pos.get(curU);
          const prevU = curIdx > 0 ? s.units[curIdx - 1] : null, q = prevU ? pos.get(prevU) : null;
          const glow = (o) => {
            const gx = o.x + o.w / 2, gy = o.y + size * 0.22, r = o.w * 0.7;
            const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r);
            gr.addColorStop(0, 'rgba(246,164,49,0.22)'); gr.addColorStop(1, 'rgba(246,164,49,0)');
            g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(gx - r, gy - r, r * 2, r * 2); g.restore();
          };
          if (q && q.y === p.y) {
            // Same line: glide with a smoothstep (expo jumped ~40% of the glide in its first frame).
            const k = smooth((t - curU.s) / 0.22);
            rr(lerp(q.x, p.x, k) - 2, p.y + size * 0.2, lerp(q.w, p.w, k) + 4, 7, 4, C.amb);
            alpha(1 - k, () => glow(q));
            alpha(k, () => glow(p));
          } else {
            // Line change (or first word): crossfade bar and glow, never teleport.
            if (q) alpha(amtOf(curIdx - 1), () => { rr(q.x - 2, q.y + size * 0.2, q.w + 4, 7, 4, C.amb); glow(q); });
            alpha(amtOf(curIdx), () => { rr(p.x - 2, p.y + size * 0.2, p.w + 4, 7, 4, C.amb); glow(p); });
          }
        }
        s.units.forEach((u, idx) => {
          const { x, y } = pos.get(u), amt = amtOf(idx);
          const base = smooth((t - u.s) / 0.1);
          g.save(); g.font = `${size}px J800`; g.textAlign = 'left';
          g.fillStyle = css(mixa(mixa(DIM, CREAM, base), GOLD, amt));
          shadow(css(mixa([0, 0, 0, 0.85], [246, 164, 49, 0.8], amt)), lerp(13, 32, amt), lerp(4, 0, amt));
          g.fillText(u.show, x, y - 4 * amt); g.restore();
        });
      });
    });
  }

  function chrome(t, ci) {
    const light = themes[ci]?.light, main_ = light ? C.ink : C.cream, sub = light ? '#4A5160' : C.mute;
    if (!light) { g.fillStyle = lin(0, 0, 0, 230, ['rgba(9,13,20,0.82)', 'rgba(9,13,20,0)']); g.fillRect(0, 0, 1080, 230); }
    rr(48, 56, 48, 48, 11, C.amb);
    text('</>', 72, 88, 22, C.ink, { f: 'M', w: 800 });
    text('JavaScript-28', 112, 93, 36, main_, { al: 'left', w: 800, ls: 1 });
    text(label, 1030, 90, 23, sub, { al: 'right', ls: 4, w: 700 });
    const c = CH[ci], k = expo((t - c.start) / 0.6), theme = themes[ci] ?? {};
    const outEnd = c.end - (theme.chromeOut ?? 0), outDuration = theme.chromeOutDuration ?? 0.2;
    const out = ci < CH.length - 1 ? smooth((outEnd - t) / outDuration) : 1;
    alpha(clamp((t - c.start) / 0.3) * out, () => {
      rr(48, 140, 6, 40 * k, 3, C.amb);
      text(c.title[0], 70 - (1 - k) * 24, 171, 32, main_, { al: 'left', w: 800, ls: 4 });
    });
  }

  function world(t, ci) {
    const c = CH[ci], p = clamp((t - c.start) / (c.end - c.start));
    g.save();
    const z = 1 + worldPush * p; // a slow, barely visible push keeps still frames alive
    g.translate(540, 800); g.scale(z, z); g.translate(-540, -800);
    scenes[ci](t, t - c.start, p);
    g.restore();
  }

  function frame(t) {
    let ci = 0;
    CH.forEach((c, i) => { if (t >= c.start) ci = i; });
    const c = CH[ci], D = 0.42, k = ci ? clamp((t - c.start) / D) : 1;
    g = mainG; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    if (k < 1) {
      const e = inOut(k), cut = themes[ci]?.cut ?? 'push';
      const prev = () => world(Math.max(CH[ci - 1].start, c.start - 0.001), ci - 1);
      const next = () => { g = layerG; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); world(t, ci); g = mainG; };
      next();
      if (cut === 'blinds') { // three slats with accent edges, staggered like an editor's panel wipe
        prev();
        for (let i = 0; i < 3; i++) {
          const q = expo(clamp(k * 1.5 - i * 0.22)), x = i * 360, y = (i % 2 ? -1 : 1) * 1920 * (1 - q);
          g.save(); g.beginPath(); g.rect(x, y, 361, 1920); g.clip(); g.drawImage(layer, 0, 0); g.restore();
          if (q < 0.995) { rr(x, i % 2 ? y + 1920 - 8 : y - 8, 360, 16, 0, C.amb); }
        }
      } else if (cut === 'swipe') { // whip pan with directional smear
        const dx = -1080 * e, smear = Math.sin(Math.PI * k) * 150;
        for (let j = 0; j < 6; j++) { g.save(); g.globalAlpha = 1 / (j + 1); const o = (j / 5 - 0.5) * smear; g.translate(dx + o, 0); prev(); g.restore(); g.save(); g.globalAlpha = 1 / (j + 1); g.drawImage(layer, dx + 1080 + o, 0); g.restore(); }
      } else {
      g.save();
      if (cut === 'push') g.translate(-260 * e, 0);
      else if (cut === 'up') g.translate(0, -260 * e);
      else if (cut === 'zoom') { g.translate(540, 800); g.scale(1 + 0.5 * e, 1 + 0.5 * e); g.translate(-540, -800); }
      prev(); g.restore();
      if (cut !== 'dissolve') { g.fillStyle = `rgba(5,8,14,${0.6 * e})`; g.fillRect(0, 0, 1080, 1920); }
      g.save(); shadow('rgba(0,0,0,0.55)', 50);
      if (cut === 'push') g.drawImage(layer, 1080 * (1 - e), 0);
      else if (cut === 'up') g.drawImage(layer, 0, 1920 * (1 - e));
      else if (cut === 'down') g.drawImage(layer, 0, -1920 * (1 - e));
      else if (cut === 'iris') { g.shadowColor = 'transparent'; g.beginPath(); g.arc(540, 820, 1400 * e, 0, TAU); g.clip(); g.drawImage(layer, 0, 0); }
      else if (cut === 'wipe') { g.shadowColor = 'transparent'; const x = -500 + 2100 * e; g.beginPath(); g.moveTo(-100, -100); g.lineTo(x + 300, -100); g.lineTo(x - 300, 2020); g.lineTo(-100, 2020); g.closePath(); g.save(); g.clip(); g.drawImage(layer, 0, 0); g.restore(); trace([[x + 300, -100], [x - 300, 2020]], 1, C.amb, 16); }
      else {
        g.globalAlpha = e;
        if (cut === 'dissolve') g.shadowColor = 'transparent';
        else { g.translate(540, 800); const z = 0.82 + 0.18 * e; g.scale(z, z); g.translate(-540, -800); }
        g.drawImage(layer, 0, 0);
      }
      g.restore();
      }
    } else world(t, ci);
    if (transitionOverlay) transitionOverlay(t, ci, k);
    g.fillStyle = lin(0, 1370, 0, 1920, [[0, 'rgba(9,13,20,0)'], [0.16, 'rgba(9,13,20,0.93)'], [1, 'rgba(9,13,20,0.98)']]); g.fillRect(0, 1370, 1080, 550);
    captions(t); chrome(t, ci);
    if (t > TOTAL - 0.6) { g.fillStyle = `rgba(0,0,0,${smooth((t - TOTAL + 0.6) / 0.6)})`; g.fillRect(0, 0, 1080, 1920); }
  }

  const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
  const ev = events.map(([type, t, gain = 1]) => ({ type, t: +t.toFixed(3), gain }));
  if (arg('stills')) {
    const dir = arg('out', OUT); mkdirSync(dir, { recursive: true });
    const list = arg('stills') === 'auto'
      ? SL.map((s) => s.end - 0.12)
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
      frame(f / FPS);
      const buf = Buffer.from(mainG.getImageData(0, 0, W, H).data.buffer);
      if (!p.stdin.write(buf)) await new Promise((r) => p.stdin.once('drain', r));
      if ((f - from) % 600 === 0) console.log(`shard ${shard}: ${f - from}/${to - from}`);
    }
    p.stdin.end(); await done;
  })();
}
