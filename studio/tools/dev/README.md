# Dev tools

Run from `studio/` (the scripts resolve `@napi-rs/canvas` from `studio/node_modules`).

## 3D layer probes

- `node tools/dev/r3d_test.mjs` — renders a few objects from several camera angles to `/tmp/t3d_*.png`
  (also prints the time per frame).
- `node tools/dev/r3d_cull.mjs` — prints the screen-space triangle area and the double-sided flag
  for a camera-facing and a back-facing plane (back faces must have a positive area and be skipped).

- `node tools/dev/smoke.mjs <topic> [step]` — draws every Nth frame of a topic with the Node canvas backend
  and prints the first exception (and the time per frame); no browser needed.

## Image preparation (web-sourced product shots -> topic assets)

- `node tools/dev/grid.mjs <in> <out> [maxW]` — downscale an image and draw a labelled pixel grid on it.
- `node tools/dev/crop_box.mjs <in> <out> <x0> <y0> <x1> <y1> [w] [h]` — fixed box crop and scale.
- `node tools/dev/crop_phone.mjs <in> <outPrefix> <aspect h/w> <both|front|back> [maxH]` — cut a phone
  view out of a product shot on a white or transparent background.
- `node tools/dev/split_phone.mjs <in> <outPrefix> [maxDim]` — older back/front splitter, superseded by
  `crop_phone.mjs`.
- `node tools/dev/mirror_fill.mjs <in> <out> <x0> <y0> <x1> <y1> <centreX> <hiddenFromX> [w] [h] [flat] [mirrorFromX]` —
  rebuild the part of a phone back that another phone hides in the product shot (mirrored frame edge and
  corners; `mirrorFromX` keeps a camera island from being duplicated; `flat` erases a logo).
- `node tools/dev/shear_fill.mjs <in> <out> <x0> <y0> <x1> <y1> <centreX> <seamX> <slope> [w] [h] [flat]` —
  same job as `mirror_fill.mjs` for a back whose tone runs diagonally (the hidden part takes the seam tone
  shifted along the diagonal, only the frame band and the corners are mirrored); `flat` erases a logo.
- `node tools/dev/row_interp.mjs <in> <out> <x0> <y0> <x1> <y1> [blend]` — per-row blend between the left and
  right edge colours (erases text that sits on a horizontally uniform area).
- `node tools/dev/clone_band.mjs <in> <out> <x0> <y0> <x1> <y1> <seamY> [feather]` — replace a band with a
  mirrored copy of the rows below it (removes a promo text overlay from a wallpaper).
- `node tools/dev/montage.mjs <out> <cols> <cellW> <cellH> <files...>` — contact sheet.
- `node tools/dev/crop.mjs <in> <out> <x> <y> <w> <h> [scale]` — crop a region of a still for inspection.

Stills and contact sheets of a topic: `node tools/still.mjs <topic> --t 1,2.5,10 [--out dir] [--sheet 3] [--scale 0.5]`.
