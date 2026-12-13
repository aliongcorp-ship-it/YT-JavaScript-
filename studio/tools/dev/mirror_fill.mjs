// Cut a phone back out of a product shot where another phone hides its right edge.
// The hidden part is filled from the visible left half (the back is symmetric):
//   mirror : every hidden pixel takes the colour of its mirror image across <centreX>
//   plain  : hidden pixels left of <mirrorFromX> take the row colour just before the seam (used when the
//            visible half holds a camera island that must not be duplicated); the frame edge and the
//            rounded corners are still mirrored.
// flat = comma separated x0:y0:x1:y1:sampleX boxes (source coordinates) painted with the row colour at
// sampleX; use it to erase a logo that the mirror would otherwise duplicate.
//   node tools/dev/mirror_fill.mjs <in> <out> <x0> <y0> <x1> <y1> <centreX> <hiddenFromX> [w] [h] [flat] [mirrorFromX]
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [src, out, x0s, y0s, x1s, y1s, cxs, hxs, ws, hs, flat, mfs] = process.argv.slice(2);
const im = await loadImage(src);
const x0 = +x0s, y0 = +y0s, x1 = +x1s, y1 = +y1s, cx = +cxs, hx = +hxs;
const mf = mfs ? +mfs : hx;
const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
const w = ws ? +ws : cw, h = hs ? +hs : ch;
const s = createCanvas(cw, ch);
const sg = s.getContext('2d');
sg.drawImage(im, x0, y0, cw, ch, 0, 0, cw, ch);
const d = sg.getImageData(0, 0, cw, ch);
const BL = +(process.env.BL || 18); // seam blend width
const PL = 60; // plain -> mirror blend width
const SM = +(process.env.SM || 40); // vertical smoothing of the seam colour profile
const EDGE = 16; // top/bottom rows that keep the mirrored frame
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// seam colour profile, smoothed vertically so the plain region has no row streaks
const sx = hx - x0 - 4;
const prof = [];
for (let y = 0; y < ch; y++) {
  let r = 0, g = 0, b = 0, n = 0;
  for (let dy = -SM; dy <= SM; dy++) {
    const yy = Math.min(ch - 1, Math.max(0, y + dy));
    const i = (yy * cw + sx) * 4;
    r += d.data[i]; g += d.data[i + 1]; b += d.data[i + 2]; n++;
  }
  prof.push([r / n, g / n, b / n]);
}
for (let y = 0; y < ch; y++) {
  for (let x = hx - x0 - BL; x < cw; x++) {
    const mx = Math.round(2 * (cx - x0) - x);
    const a = (y * cw + x) * 4;
    if (mx < 0 || mx >= cw) continue;
    const b = (y * cw + mx) * 4;
    const k = ss(hx - x0 - BL, hx - x0, x); // 0 = original, 1 = filled
    // 1 = plain row colour, 0 = mirror; the top and bottom frame bands are always mirrored
    const edge = Math.min(y, ch - 1 - y) < EDGE ? 0 : 1;
    const pm = x < mf - x0 ? edge * (1 - ss(mf - x0 - PL, mf - x0, x)) : 0;
    for (let c = 0; c < 3; c++) {
      const mir = d.data[b + c];
      const fill = prof[y][c] * pm + mir * (1 - pm);
      d.data[a + c] = Math.round(d.data[a + c] * (1 - k) + fill * k);
    }
  }
}
for (const f of (flat || '').split(',').filter(Boolean)) {
  const [fx0, fy0, fx1, fy1, fsx] = f.split(':').map(Number);
  for (let y = fy0 - y0; y <= fy1 - y0; y++) {
    const q = (y * cw + (fsx - x0)) * 4;
    for (let x = fx0 - x0; x <= fx1 - x0; x++) {
      const a = (y * cw + x) * 4;
      d.data[a] = d.data[q]; d.data[a + 1] = d.data[q + 1]; d.data[a + 2] = d.data[q + 2];
    }
  }
}
sg.putImageData(d, 0, 0);
const o = createCanvas(w, h);
const og = o.getContext('2d');
og.imageSmoothingQuality = 'high';
og.drawImage(s, 0, 0, w, h);
fs.writeFileSync(out, o.toBuffer('image/png'));
console.log(out, `${w}x${h}`, 'from', `${cw}x${ch}`, 'hidden from', hx - x0, 'mirror from', mf - x0);
