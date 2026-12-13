// Disk cache for 3D plates (Node renderer only).
//
// A plate is one still render of the 3D set: the software rasteriser in pro3d.js is far too slow to
// run on every frame of a video, so a topic renders each composition once (2x2 supersampled, a little
// larger than the frame so a 2D camera can push in without softening) and the 2D scene then draws the
// plate and animates on top of it. Plates are temporary render output: they live in studio/out/plates,
// are never committed, and are deleted after delivery.
//
//   const plates = createPlates({ dir: globalThis.__STUDIO?.platesDir, sig: globalThis.__STUDIO?.sig });
//   const img = plates.get('c1_desk', () => renderDesk());   // canvas, built on first use
//
// `sig` is the source hash of the renderer; a plate whose signature differs is rebuilt.
import fs from 'node:fs';
import path from 'node:path';
import { createCanvas, ImageData } from '@napi-rs/canvas';

export function createPlates({ dir = null, sig = '', max = 6 } = {}) {
  const mem = new Map();
  const safe = (k) => String(k).replace(/[^A-Za-z0-9_.-]+/g, '_');
  const base = (k) => path.join(dir, safe(k));

  function load(k) {
    if (!dir) return null;
    try {
      const meta = JSON.parse(fs.readFileSync(base(k) + '.json', 'utf8'));
      if (meta.sig !== sig) return null;
      const raw = fs.readFileSync(base(k) + '.rgba');
      const c = createCanvas(meta.w, meta.h);
      const id = new ImageData(new Uint8ClampedArray(raw.buffer, raw.byteOffset, raw.byteLength), meta.w, meta.h);
      c.getContext('2d').putImageData(id, 0, 0);
      return c;
    } catch {
      return null;
    }
  }

  function save(k, canvas) {
    if (!dir) return;
    fs.mkdirSync(dir, { recursive: true });
    const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    const tmp = `${base(k)}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, Buffer.from(d.data.buffer, d.data.byteOffset, d.data.byteLength));
    fs.renameSync(tmp, base(k) + '.rgba');
    fs.writeFileSync(base(k) + '.json', JSON.stringify({ sig, w: canvas.width, h: canvas.height }));
  }

  return {
    /** The plate for `key`; `build()` returns a canvas and runs only when the plate is missing or stale. */
    get(key, build) {
      const k = safe(key);
      if (mem.has(k)) {
        const c = mem.get(k);
        mem.delete(k);
        mem.set(k, c);
        return c;
      }
      let c = load(k);
      if (!c) {
        c = build();
        save(k, c);
      }
      mem.set(k, c);
      while (mem.size > max) mem.delete(mem.keys().next().value);
      return c;
    },
    /** How many plates are currently held in memory (for the render log). */
    size: () => mem.size,
  };
}
