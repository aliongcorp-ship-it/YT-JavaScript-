// node tools/dev/montage.mjs out.jpg cols cellW cellH file1 file2 ...
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [out, cols, cw, ch, ...files] = process.argv.slice(2);
const C = parseInt(cols, 10), W = parseInt(cw, 10), H = parseInt(ch, 10);
const rows = Math.ceil(files.length / C);
const big = createCanvas(C * W, rows * H);
const g = big.getContext('2d');
g.fillStyle = '#333'; g.fillRect(0, 0, big.width, big.height);
for (let i = 0; i < files.length; i++) {
  try {
    const im = await loadImage(files[i]);
    const s = Math.min(W / im.width, H / im.height);
    const w = im.width * s, h = im.height * s;
    const x = (i % C) * W, y = Math.floor(i / C) * H;
    g.fillStyle = '#777'; g.fillRect(x, y, W, H);
    g.drawImage(im, x + (W - w) / 2, y + (H - h) / 2, w, h);
    g.fillStyle = '#000'; g.fillRect(x, y, 60, 34);
    g.fillStyle = '#0f0'; g.font = '22px sans-serif'; g.textBaseline = 'top';
    g.fillText(String(i), x + 8, y + 6);
  } catch (e) { console.log('fail', files[i], String(e).slice(0, 80)); }
}
fs.writeFileSync(out, big.toBuffer('image/jpeg', 88));
console.log(out, big.width, big.height);
