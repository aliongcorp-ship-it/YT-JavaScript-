// Cut a fixed box out of an image and scale it to w x h.
//   node tools/dev/crop_box.mjs <in> <out> <x0> <y0> <x1> <y1> [w] [h]     (pixel coordinates, inclusive)
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [src, out, x0s, y0s, x1s, y1s, ws, hs] = process.argv.slice(2);
const im = await loadImage(src);
const x0 = +x0s, y0 = +y0s, x1 = +x1s, y1 = +y1s;
const w = ws ? +ws : x1 - x0 + 1, h = hs ? +hs : y1 - y0 + 1;
const c = createCanvas(w, h);
const g = c.getContext('2d');
g.imageSmoothingQuality = 'high';
g.drawImage(im, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, w, h);
fs.writeFileSync(out, c.toBuffer('image/png'));
console.log(out, `${w}x${h}`, 'from', `${x1 - x0 + 1}x${y1 - y0 + 1}`);
