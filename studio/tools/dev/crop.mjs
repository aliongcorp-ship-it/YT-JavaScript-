// node tools/dev/crop.mjs in.png out.png x y w h [scale]
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [inp, out, x, y, w, h, sc = '1'] = process.argv.slice(2);
const img = await loadImage(fs.readFileSync(inp));
const s = Number(sc);
const c = createCanvas(Math.round(w * s), Math.round(h * s));
const g = c.getContext('2d');
g.imageSmoothingQuality = 'high';
g.drawImage(img, Number(x), Number(y), Number(w), Number(h), 0, 0, c.width, c.height);
fs.writeFileSync(out, c.toBuffer('image/png'));
