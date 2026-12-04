// Replace a horizontal band of an image with a mirrored copy of the rows below it (used to remove a promo
// text overlay from a phone wallpaper without inpainting artefacts). The copy is mirrored about <seamY>,
// so it joins the untouched rows below the band without a step; the top edge is feathered.
//   node tools/dev/clone_band.mjs <in> <out> <x0> <y0> <x1> <y1> <seamY> [feather]
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [src, out, x0s, y0s, x1s, y1s, sys, fs_ = '60'] = process.argv.slice(2);
const im = await loadImage(src);
const W = im.width, H = im.height;
const x0 = +x0s, y0 = +y0s, x1 = +x1s, y1 = +y1s, seam = +sys, feather = +fs_;
const c = createCanvas(W, H);
const g = c.getContext('2d');
g.drawImage(im, 0, 0);
const img = g.getImageData(0, 0, W, H);
const d = img.data;
const sm = (t) => t * t * (3 - 2 * t);
for (let y = y0; y <= y1; y++) {
  const sy = Math.min(H - 1, 2 * seam - y);
  const k = sm(Math.min(1, (y - y0 + 1) / feather));
  for (let x = x0; x <= x1; x++) {
    const a = (y * W + x) * 4, b = (sy * W + x) * 4;
    for (let ch = 0; ch < 3; ch++) d[a + ch] = Math.round(d[a + ch] * (1 - k) + d[b + ch] * k);
  }
}
g.putImageData(img, 0, 0);
fs.writeFileSync(out, c.toBuffer('image/png'));
console.log(out, 'band', y0, y1, 'from', 2 * seam - y1, 2 * seam - y0);
