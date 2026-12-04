// Cut a phone view out of a product image (white or transparent background).
//   node tools/dev/crop_phone.mjs <in> <outPrefix> <aspect h/w> <part: both|front|back> [maxH]
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [src, prefix, aspectS, part = 'both', maxH = '1024'] = process.argv.slice(2);
const aspect = parseFloat(aspectS);
const im = await loadImage(src);
const s = Math.min(1, parseInt(maxH, 10) / im.height);
const w = Math.round(im.width * s), h = Math.round(im.height * s);
const c = createCanvas(w, h); const g = c.getContext('2d');
g.drawImage(im, 0, 0, w, h);
const px = g.getImageData(0, 0, w, h).data;
const bg = new Uint8Array(w * h);
const isBg = (i) => { if (px[i * 4 + 3] < 16) return true; const r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2]; return r > 228 && gg > 228 && b > 228 && Math.max(r, gg, b) - Math.min(r, gg, b) < 30; };
const st = new Int32Array(w * h); let sp = 0;
const push = (i) => { if (!bg[i] && isBg(i)) { bg[i] = 1; st[sp++] = i; } };
for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
while (sp) { const i = st[--sp]; const x = i % w; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < (h - 1) * w) push(i + w); }
const lab = new Uint8Array(w * h); const comps = [];
for (let i = 0; i < w * h; i++) {
  if (bg[i] || lab[i]) continue;
  const q = [i]; lab[i] = 1; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
  while (q.length) { const j = q.pop(); n++; const x = j % w, y = (j - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const k of [j - 1, j + 1, j - w, j + w]) { if (k < 0 || k >= w * h || lab[k] || bg[k]) continue; if (Math.abs((k % w) - x) > 1) continue; lab[k] = 1; q.push(k); } }
  comps.push({ n, x0, x1, y0, y1 });
}
comps.sort((a, b) => b.n - a.n);
const A = comps[0]; const B = comps[1];
const aH = A.y1 - A.y0 + 1; const aW = A.x1 - A.x0 + 1;
let views;
if (B && B.n > A.n * 0.45 && Math.abs((B.y1 - B.y0 + 1) - aH) < aH * 0.12) {
  const L = A.x0 < B.x0 ? A : B, R = A.x0 < B.x0 ? B : A;
  views = { back: { x0: L.x0, x1: L.x1, y0: L.y0, y1: L.y1 }, front: { x0: R.x0, x1: R.x1, y0: R.y0, y1: R.y1 } };
} else if (aW > (aH / aspect) * 1.25) {
  const fw = Math.round(aH / aspect); const xs = A.x1 - fw + 1;
  views = { back: { x0: A.x0, x1: xs - 1, y0: A.y0, y1: A.y1 }, front: { x0: xs, x1: A.x1, y0: A.y0, y1: A.y1 } };
} else views = { [part === 'back' ? 'back' : 'front']: { x0: A.x0, x1: A.x1, y0: A.y0, y1: A.y1 } };
for (const name of ['back', 'front']) {
  if (part !== 'both' && part !== name) continue;
  const v = views[name]; if (!v) continue;
  const cw = v.x1 - v.x0 + 1, ch = v.y1 - v.y0 + 1;
  const full = name === 'back' ? Math.round(ch / aspect) : cw;
  const o = createCanvas(Math.max(cw, full), ch); const og = o.getContext('2d'); const od = og.createImageData(o.width, ch);
  let er = 0, eg = 0, eb = 0, en = 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < o.width; x++) {
    const sx = v.x0 + x; const i = (v.y0 + y) * w + sx; const p = (y * o.width + x) * 4;
    const inside = x < cw && !bg[i] && (x === 0 || !bg[i - 1]) && (x >= cw - 1 || !bg[i + 1]) && (y === 0 || !bg[i - w]) && (y === ch - 1 || !bg[i + w]);
    od.data[p] = px[i * 4]; od.data[p + 1] = px[i * 4 + 1]; od.data[p + 2] = px[i * 4 + 2]; od.data[p + 3] = inside ? 255 : 0;
    if (inside) { er += px[i * 4]; eg += px[i * 4 + 1]; eb += px[i * 4 + 2]; en++; }
  }
  er = Math.round(er / en); eg = Math.round(eg / en); eb = Math.round(eb / en);
  // extend an occluded back view: per-row median of the panel just left of the cut, then mirror the left edge highlight
  if (o.width > cw) {
    const lo = Math.max(0, cw - 44), hi = Math.max(lo + 1, cw - 14);
    const med = new Float32Array(ch * 3);
    for (let y = 0; y < ch; y++) for (let chn = 0; chn < 3; chn++) {
      const arr = []; for (let x = lo; x < hi; x++) { const p = (y * o.width + x) * 4; if (od.data[p + 3]) arr.push(od.data[p + chn]); }
      arr.sort((p, q) => p - q); med[y * 3 + chn] = arr.length ? arr[arr.length >> 1] : 0;
    }
    for (let y = 0; y < ch; y++) for (let x = cw - 9; x < o.width; x++) {
      const p = (y * o.width + x) * 4; const m = cw - 1 - (x - cw); const edge = o.width - 1 - x < 7 && m >= 0;
      const bx = x < cw ? (x - (cw - 9)) / 9 : 1; // blend across the seam
      for (let chn = 0; chn < 3; chn++) { const want = edge ? od.data[(y * o.width + m) * 4 + chn] : med[y * 3 + chn]; od.data[p + chn] = Math.round(od.data[p + chn] * (1 - bx) + want * bx); }
      od.data[p + 3] = 255;
    }
  }
  for (let p = 0; p < o.width * ch; p++) if (!od.data[p * 4 + 3]) { od.data[p * 4] = er; od.data[p * 4 + 1] = eg; od.data[p * 4 + 2] = eb; }
  og.putImageData(od, 0, 0);
  let lead = 0; for (let x = 0; x < o.width; x++) if (od.data[x * 4 + 3]) { lead = x; break; }
  const f = `${prefix}-${name}.png`; fs.writeFileSync(f, o.toBuffer('image/png'));
  console.log(f, `${o.width}x${ch}`, 'aspect', (ch / o.width).toFixed(3), 'r/w', (lead / o.width).toFixed(3), 'visible', cw, 'avg', er, eg, eb);
}
