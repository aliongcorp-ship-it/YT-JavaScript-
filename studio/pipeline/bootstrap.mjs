// Node bootstrap shared by the renderer (pipeline/render.mjs) and the still tool (tools/still.mjs):
// the canvas factory the engine expects, the bundled fonts, and where 3D plates are cached.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';

export const STUDIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const FONTS = [
  ['Inter', 'inter/files', [400, 500, 600, 700, 800, 900]],
  ['InterTight', 'inter-tight/files', [500, 600, 700, 800, 900]],
  ['JBMono', 'jetbrains-mono/files', [400, 500, 700, 800]],
  ['Spectral', 'spectral/files', [400, 500, 600, 700]],
  ['Spectral', 'spectral/files', [500, 600], 'italic'],
];

/**
 * Prepare the process for the engine. `platesDir` is the cache directory for 3D plates (null keeps
 * plates in memory only) and `sig` is the source hash that invalidates stale plates.
 */
export function bootstrap({ platesDir = null, sig = '' } = {}) {
  globalThis.document = { createElement: () => createCanvas(8, 8) };
  const fd = path.join(STUDIO, 'node_modules/@fontsource');
  for (const [alias, dir, weights, style = 'normal'] of FONTS) {
    for (const w of weights) {
      const f = path.join(fd, dir, `${dir.split('/')[0]}-latin-${w}-${style}.woff2`);
      if (!GlobalFonts.registerFromPath(f, alias)) throw new Error('font ' + f);
    }
  }
  globalThis.__STUDIO = { platesDir, sig };
}

/** Source hash of everything that decides what a frame looks like: topic code and timing, engine, renderer. */
export async function sourceHash(topic) {
  const crypto = await import('node:crypto');
  const fs = await import('node:fs');
  const files = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== 'assets' && e.name !== 'node_modules') walk(p);
      } else if (/\.(js|mjs|json)$/.test(e.name) && e.name !== 'package-lock.json') files.push(p);
    }
  };
  walk(path.join(STUDIO, 'topics', topic));
  walk(path.join(STUDIO, 'web', 'engine'));
  files.push(path.join(STUDIO, 'pipeline', 'bootstrap.mjs'), path.join(STUDIO, 'pipeline', 'render.mjs'));
  const h = crypto.createHash('sha1');
  for (const f of files.sort()) {
    h.update(path.relative(STUDIO, f));
    h.update(fs.readFileSync(f));
  }
  return h.digest('hex');
}
