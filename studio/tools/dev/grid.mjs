// Downscale an image and draw a labelled coordinate grid (original pixel coordinates) on it.
//   node tools/dev/grid.mjs <in> <out> [maxW]
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [src, out, maxWs = '1400'] = process.argv.slice(2);
const im = await loadImage(src);
const s = Math.min(1, +maxWs / im.width);
const w = Math.round(im.width * s), h = Math.round(im.height * s);
const c = createCanvas(w, h);
const g = c.getContext('2d');
g.drawImage(im, 0, 0, w, h);
const step = im.width > 2000 ? 200 : im.width > 900 ? 100 : 50;
g.font = '18px sans-serif';
g.textBaseline = 'top';
for (let x = 0; x <= im.width; x += step) {
  g.strokeStyle = x % (step * 2) ? 'rgba(0,255,255,0.5)' : 'rgba(255,0,255,0.8)';
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(x * s, 0); g.lineTo(x * s, h); g.stroke();
  g.fillStyle = '#000'; g.fillRect(x * s + 2, 2, 44, 20); g.fillStyle = '#0f0'; g.fillText(String(x), x * s + 4, 4);
}
for (let y = 0; y <= im.height; y += step) {
  g.strokeStyle = y % (step * 2) ? 'rgba(0,255,255,0.5)' : 'rgba(255,0,255,0.8)';
  g.lineWidth = 1;
  g.beginPath(); g.moveTo(0, y * s); g.lineTo(w, y * s); g.stroke();
  g.fillStyle = '#000'; g.fillRect(2, y * s + 2, 44, 20); g.fillStyle = '#0f0'; g.fillText(String(y), 4, y * s + 4);
}
fs.writeFileSync(out, c.toBuffer('image/jpeg', 88));
console.log(out, `${w}x${h}`, 'scale', s.toFixed(4), 'orig', im.width, im.height);
