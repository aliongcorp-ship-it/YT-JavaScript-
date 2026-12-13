// Cut a phone back out of a product shot where another phone hides its right part, and continue the
// diagonal sheen of the back instead of mirroring it (a mirror leaves a vertical band on a back whose
// tone runs diagonally).
//   fill    : every pixel right of <seamX> takes the tone of the seam column, shifted down by
//             slope * (x - seamX) rows, so a diagonal light edge carries on to the top-right corner
//   mirror  : the frame band along the outline (right edge, top and bottom bands, rounded corners) is
//             mirrored across <centreX>; the back surface itself is never mirrored
//   flat    : x0:y0:x1:y1 boxes (source coordinates) whose content is replaced by a per-row blend
//             between the tone left of the box and the tone at the seam (erases a logo)
//   node tools/dev/shear_fill.mjs <in> <out> <x0> <y0> <x1> <y1> <centreX> <seamX> <slope> [w] [h] [flat]
// env: BL seam blend width (18), SM vertical smoothing of the seam profile (40), EDGE frame band width (24)
import fs from 'node:fs';
import { createCanvas, loadImage } from '@napi-rs/canvas';
const [src, out, x0s, y0s, x1s, y1s, cxs, sxs, sls, ws, hs, flat] = process.argv.slice(2);
const im = await loadImage(src);
const x0 = +x0s, y0 = +y0s, x1 = +x1s, y1 = +y1s, cx = +cxs, sx = +sxs, slope = +sls;
const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
const w = ws ? +ws : cw, h = hs ? +hs : ch;
const BL = +(process.env.BL || 18);
const SM = +(process.env.SM || 40);
const EDGE = +(process.env.EDGE || 46);
const s = createCanvas(cw, ch);
const sg = s.getContext('2d');
sg.drawImage(im, x0, y0, cw, ch, 0, 0, cw, ch);
const d = sg.getImageData(0, 0, cw, ch);
const px = d.data;
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const cs = sx - x0; // seam column in crop coordinates
// seam tone profile: mean of the columns just left of the seam, smoothed vertically
const raw = [];
for (let y = 0; y < ch; y++) {
  let r = 0, g = 0, b = 0, n = 0;
  for (let x = cs - 12; x <= cs - 5; x++) {
    const i = (y * cw + x) * 4;
    r += px[i]; g += px[i + 1]; b += px[i + 2]; n++;
  }
  raw.push([r / n, g / n, b / n]);
}
const prof = raw.map((_, y) => {
  let r = 0, g = 0, b = 0, n = 0;
  for (let dy = -SM; dy <= SM; dy++) {
    const p = raw[Math.min(ch - 1, Math.max(0, y + dy))];
    r += p[0]; g += p[1]; b += p[2]; n++;
  }
  return [r / n, g / n, b / n];
});
const profAt = (y) => {
  const v = Math.min(ch - 61, Math.max(0, y)); // never sample the bottom frame band
  const a = Math.floor(v), b = Math.min(ch - 1, a + 1), f = v - a;
  return [0, 1, 2].map((c) => prof[a][c] * (1 - f) + prof[b][c] * f);
};
const cxc = cx - x0; // centre in crop coordinates
// outline mask of the original: the white backdrop and the frame band next to it (EDGE px wide).
// Only these pixels are mirrored, so the rounded corners and the frame come from the visible half
// while the back surface keeps the diagonal fill.
// The crop can start inside the frame, so the outline is measured on a padded copy of the source.
const PAD = 48;
const pw = cw + PAD * 2, ph = ch + PAD * 2;
const pc = createCanvas(pw, ph);
const pg = pc.getContext('2d');
pg.drawImage(im, PAD - x0, PAD - y0);
const pd = pg.getImageData(0, 0, pw, ph).data;
const outside = new Uint8Array(pw * ph);
for (let i = 0; i < pw * ph; i++) outside[i] = pd[i * 4] > 232 && pd[i * 4 + 1] > 232 && pd[i * 4 + 2] > 232 ? 1 : 0;
const near = outside.slice();
for (let it = 0; it < EDGE; it++) {
  const prev = near.slice();
  for (let y = 0; y < ph; y++) {
    for (let x = 0; x < pw; x++) {
      const i = y * pw + x;
      if (prev[i]) continue;
      if ((x > 0 && prev[i - 1]) || (x < pw - 1 && prev[i + 1]) || (y > 0 && prev[i - pw]) || (y < ph - 1 && prev[i + pw])) near[i] = 1;
    }
  }
}
const mask = new Float32Array(pw * ph);
for (let y = 0; y < ph; y++) {
  for (let x = 0; x < pw; x++) {
    let a = 0, n = 0;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= pw || yy >= ph) continue;
        a += near[yy * pw + xx]; n++;
      }
    }
    mask[y * pw + x] = a / n;
  }
}
for (let y = 0; y < ch; y++) {
  for (let x = cs - BL; x < cw; x++) {
    const mx = Math.round(2 * cxc - x);
    if (mx < 0 || mx >= cw) continue;
    const a = (y * cw + x) * 4, b = (y * cw + mx) * 4;
    const k = ss(cs - BL, cs, x); // 0 = original, 1 = filled
    const wm = mask[(y + PAD) * pw + (mx + PAD)];
    const p = profAt(y + slope * (x - cs));
    for (let c = 0; c < 3; c++) {
      const fill = p[c] * (1 - wm) + px[b + c] * wm;
      px[a + c] = Math.round(px[a + c] * (1 - k) + fill * k);
    }
  }
}
// logo boxes: per-row blend from the tone left of the box to the seam tone
for (const f of (flat || '').split(',').filter(Boolean)) {
  const [fx0, fy0, fx1, fy1] = f.split(':').map(Number);
  for (let y = fy0 - y0; y <= fy1 - y0; y++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let x = fx0 - x0 - 10; x <= fx0 - x0 - 3; x++) {
      const i = (y * cw + x) * 4;
      r += px[i]; g += px[i + 1]; b += px[i + 2]; n++;
    }
    const left = [r / n, g / n, b / n];
    const right = profAt(y);
    const len = Math.min(fx1 - x0, cs - 1) - (fx0 - x0);
    for (let x = fx0 - x0; x <= Math.min(fx1 - x0, cs - 1); x++) {
      const t = (x - (fx0 - x0)) / len;
      const a = (y * cw + x) * 4;
      for (let c = 0; c < 3; c++) px[a + c] = Math.round(left[c] * (1 - t) + right[c] * t);
    }
  }
}
// the crop can start one pixel above the phone: repeat the first frame row instead of leaving a white line
for (let x = 0; x < cw; x++) for (let c = 0; c < 3; c++) px[x * 4 + c] = px[(cw + x) * 4 + c];
sg.putImageData(d, 0, 0);
const o = createCanvas(w, h);
const og = o.getContext('2d');
og.imageSmoothingQuality = 'high';
og.drawImage(s, 0, 0, w, h);
fs.writeFileSync(out, o.toBuffer('image/png'));
console.log(out, `${w}x${h}`, 'from', `${cw}x${ch}`, 'seam at', cs, 'slope', slope);
