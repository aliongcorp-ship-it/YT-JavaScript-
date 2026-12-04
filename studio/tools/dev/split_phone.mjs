// Split a "back + front" product image into two cut-out PNG textures.
//   node tools/dev/split_phone.mjs <in> <outPrefix> [maxDim]
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [src, prefix, maxDim = '1100'] = process.argv.slice(2);
const im = await loadImage(src);
const s = Math.min(1, parseInt(maxDim, 10) / Math.max(im.width, im.height));
const w = Math.round(im.width * s), h = Math.round(im.height * s);
const c = createCanvas(w, h); const g = c.getContext('2d');
g.drawImage(im, 0, 0, w, h);
const d = g.getImageData(0, 0, w, h); const px = d.data;
const bg = new Uint8Array(w * h);
const isBg = (i) => { const a = px[i * 4 + 3]; if (a < 16) return true; const r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2]; return r > 232 && gg > 232 && b > 232 && Math.max(r, gg, b) - Math.min(r, gg, b) < 28; };
const st = new Int32Array(w * h); let sp = 0;
const push = (i) => { if (!bg[i] && isBg(i)) { bg[i] = 1; st[sp++] = i; } };
for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
while (sp) { const i = st[--sp]; const x = i % w; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < (h - 1) * w) push(i + w); }
const lab = new Int32Array(w * h); const comps = [];
for (let i = 0; i < w * h; i++) {
  if (bg[i] || lab[i]) continue;
  const id = comps.length; const q = [i]; lab[i] = 1; let n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
  while (q.length) { const j = q.pop(); n++; const x = j % w, y = (j - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const k of [j - 1, j + 1, j - w, j + w]) { if (k < 0 || k >= w * h || lab[k] || bg[k]) continue; const kx = k % w; if (Math.abs(kx - x) > 1) continue; lab[k] = 1; q.push(k); } }
  comps.push({ n, x0, x1, y0, y1 });
}
comps.sort((a, b) => b.n - a.n);
const top = comps.slice(0, 2).sort((a, b) => a.x0 - b.x0);
const names = ['back', 'front'];
top.forEach((cp, k) => {
  const cw = cp.x1 - cp.x0 + 1, ch = cp.y1 - cp.y0 + 1;
  const o = createCanvas(cw, ch); const og = o.getContext('2d'); const od = og.createImageData(cw, ch);
  let er = 0, eg = 0, eb = 0, en = 0;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = (cp.y0 + y) * w + cp.x0 + x; const p = (y * cw + x) * 4;
    // erode 1px: keep only pixels whose 4 neighbours are inside the component
    const inside = !bg[i] && (x === 0 || !bg[i - 1]) && (x === cw - 1 || !bg[i + 1]) && (y === 0 || !bg[i - w]) && (y === ch - 1 || !bg[i + w]);
    od.data[p] = px[i * 4]; od.data[p + 1] = px[i * 4 + 1]; od.data[p + 2] = px[i * 4 + 2]; od.data[p + 3] = inside ? 255 : 0;
    if (inside) { er += px[i * 4]; eg += px[i * 4 + 1]; eb += px[i * 4 + 2]; en++; }
  }
  er = Math.round(er / en); eg = Math.round(eg / en); eb = Math.round(eb / en);
  for (let p = 0; p < cw * ch; p++) if (!od.data[p * 4 + 3]) { od.data[p * 4] = er; od.data[p * 4 + 1] = eg; od.data[p * 4 + 2] = eb; }
  og.putImageData(od, 0, 0);
  // corner radius estimate: leading opaque x on the first row
  let lead = 0; for (let x = 0; x < cw; x++) if (od.data[(0 * cw + x) * 4 + 3]) { lead = x; break; }
  const f = `${prefix}-${names[k]}.png`; fs.writeFileSync(f, o.toBuffer('image/png'));
  console.log(f, `${cw}x${ch}`, 'aspect', (ch / cw).toFixed(3), 'r/w', (lead / cw).toFixed(3), 'avg', er, eg, eb);
});
