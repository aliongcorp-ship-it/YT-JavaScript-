// Replace a box by a per-row linear blend between its left and right edge colours (removes text that sits
// on a horizontally uniform background). The left and right ends are feathered over <blend> pixels.
//   node tools/dev/row_interp.mjs <in> <out> <x0> <y0> <x1> <y1> [blend]
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [src, out, x0s, y0s, x1s, y1s, bs = '10'] = process.argv.slice(2);
const im = await loadImage(src);
const W = im.width, H = im.height;
const x0 = +x0s, y0 = +y0s, x1 = +x1s, y1 = +y1s, blend = +bs;
const c = createCanvas(W, H);
const g = c.getContext('2d');
g.drawImage(im, 0, 0);
const img = g.getImageData(0, 0, W, H);
const d = img.data;
const sm = (t) => t * t * (3 - 2 * t);
for (let y = y0; y <= y1; y++) {
  const a = (y * W + x0) * 4, b = (y * W + x1) * 4;
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / (x1 - x0);
    const k = sm(Math.min(1, (x - x0 + 1) / blend, (x1 - x + 1) / blend));
    const p = (y * W + x) * 4;
    for (let ch = 0; ch < 3; ch++) {
      const v = d[a + ch] * (1 - t) + d[b + ch] * t;
      d[p + ch] = Math.round(d[p + ch] * (1 - k) + v * k);
    }
  }
}
g.putImageData(img, 0, 0);
fs.writeFileSync(out, c.toBuffer('image/png'));
console.log(out, 'box', x0, y0, x1, y1);
