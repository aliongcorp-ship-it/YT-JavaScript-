# Dev probes for the 3D layer (`web/engine/r3d.js`)

Run from `studio/` (the scripts resolve `@napi-rs/canvas` from `studio/node_modules`):

- `node tools/dev/r3d_test.mjs` — renders a few objects from several camera angles to `/tmp/t3d_*.png`
  (also prints the time per frame).
- `node tools/dev/r3d_cull.mjs` — prints the screen-space triangle area and the double-sided flag
  for a camera-facing and a back-facing plane (back faces must have a positive area and be skipped).
- `node tools/dev/crop.mjs in.png out.png x y w h [scale]` — crops a region of a still for inspection.
