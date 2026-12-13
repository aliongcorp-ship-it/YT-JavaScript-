// Render harness (Node canvas backend, no browser): drives the studio engine and writes preview
// frames, stills or H.264 segments.
//   node studio/pipeline/render.mjs --topic <slug> --mode preview|stills|full|smoke|plates
//        [--shard i --shards n] [--frames 1,2,3] [--from f --to f] [--out file.mp4] [--step 10] [--force]
//
//   preview  one frame every 2 s            -> out/prev_XXXXX.jpg
//   stills   the times in --frames          -> out/still_TTT.TT.jpg
//   full     frames [from, to) of a shard   -> out/seg_<shard>.mp4 (+ .json stamp; an up-to-date segment is skipped)
//   smoke    draws every --step-th frame without writing anything (catches exceptions before the long render)
//   plates   builds every 3D plate of the topic once (scenes.warm), so parallel shards only load them
//
// Rendering runs on the machine that invokes this script. It is never run on GitHub-hosted runners.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { createCanvas } from '@napi-rs/canvas';
import { STUDIO, bootstrap, sourceHash } from './bootstrap.mjs';

const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const flag = (k) => argv.includes(`--${k}`);
const topic = arg('topic');
const mode = arg('mode', 'preview');
const shard = parseInt(arg('shard', '0'), 10);
const shards = parseInt(arg('shards', '1'), 10);
const OUT = path.join(STUDIO, 'out');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
if (!topic) {
  console.error('missing --topic');
  process.exit(2);
}
fs.mkdirSync(OUT, { recursive: true });

const W = 1080;
const H = 1920;
const sig = await sourceHash(topic);
bootstrap({ platesDir: path.join(OUT, 'plates', topic), sig });

const { createEngine } = await import(pathToFileURL(path.join(STUDIO, 'web/engine/engine.js')).href);
const vo = JSON.parse(fs.readFileSync(path.join(STUDIO, 'topics', topic, 'vo/vo.json'), 'utf8'));
const scenesModule = await import(pathToFileURL(path.join(STUDIO, 'topics', topic, 'scenes.js')).href);
const canvas = createCanvas(W, H);
const ctx = canvas.getContext('2d');
const assets = scenesModule.loadAssets ? await scenesModule.loadAssets(`${path.join(STUDIO, 'topics', topic, 'assets')}/`) : null;
const engine = createEngine({ ctx, W, H, vo, scenesModule, assets });
const { fps, frames, total } = engine.info;
const log = (...a) => console.log(`[${mode}${shards > 1 ? ` ${shard}/${shards}` : ''}]`, ...a);
log(`topic=${topic} fps=${fps} frames=${frames} total=${total.toFixed(2)}s events=${engine.events.length} sig=${sig.slice(0, 10)}`);

if (shard === 0) {
  fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(engine.events));
  fs.writeFileSync(path.join(OUT, 'boot.json'), JSON.stringify({ node: process.version, backend: '@napi-rs/canvas', sig, plates: path.relative(STUDIO, globalThis.__STUDIO.platesDir) }, null, 1));
}

let failed = false;
try {
  if (mode === 'plates') {
    const n = engine.scenes.warm ? engine.scenes.warm() : 0;
    log(`plates ready: ${n}`);
  } else if (mode === 'preview' || mode === 'stills') {
    let times;
    if (mode === 'stills') {
      times = String(arg('frames', ''))
        .split(',')
        .map((s) => parseFloat(s))
        .filter((t) => Number.isFinite(t) && t >= 0 && t < total);
      if (!times.length) throw new Error('stills mode needs --frames');
    } else {
      times = [];
      for (let t = 1; t < total; t += 2) times.push(t);
    }
    const mine = times.map((t, i) => [i, Math.round(t * fps)]).filter(([i]) => i % shards === shard);
    for (const [i, f] of mine) {
      engine.draw(f / fps, f);
      const name = mode === 'stills' ? `still_${times[i].toFixed(2).padStart(7, '0')}.jpg` : `prev_${String(i).padStart(5, '0')}.jpg`;
      fs.writeFileSync(path.join(OUT, name), canvas.toBuffer('image/jpeg', 90));
    }
    log(`${mode} frames: ${mine.length}`);
  } else if (mode === 'smoke') {
    const step = parseInt(arg('step', '10'), 10);
    const t0 = Date.now();
    let n = 0;
    for (let i = shard; i < frames; i += step * shards) {
      engine.draw(i / fps, i);
      n++;
      if (n % 100 === 0) log(`frame ${i} (${n} drawn) ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    log(`smoke ok: ${n} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  } else if (mode === 'full') {
    const from = arg('from') !== undefined ? parseInt(arg('from'), 10) : Math.floor((frames * shard) / shards);
    const to = arg('to') !== undefined ? parseInt(arg('to'), 10) : Math.floor((frames * (shard + 1)) / shards);
    const outFile = arg('out') ? path.resolve(arg('out')) : path.join(OUT, `seg_${shard}.mp4`);
    const side = outFile.replace(/\.mp4$/, '.json');
    const stamp = JSON.stringify({ from, to, fps, W, H, sig });
    if (!flag('force') && fs.existsSync(outFile) && fs.existsSync(side) && fs.readFileSync(side, 'utf8') === stamp) {
      log(`segment up to date (${from}-${to})`);
    } else {
      const ff = spawn(
        FFMPEG,
        [
          '-y', '-loglevel', 'error',
          '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-framerate', String(fps), '-i', '-',
          '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
          '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', String(fps), '-bf', '0',
          '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
          outFile,
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      );
      ff.on('error', (e) => {
        console.error('ffmpeg:', e.message);
        process.exit(1);
      });
      const t0 = Date.now();
      for (let i = from; i < to; i++) {
        engine.draw(i / fps, i);
        const d = ctx.getImageData(0, 0, W, H).data;
        if (!ff.stdin.write(Buffer.from(d.buffer, d.byteOffset, d.byteLength))) await once(ff.stdin, 'drain');
        if ((i - from) % 150 === 0) log(`frame ${i} (${i - from}/${to - from}) ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
      ff.stdin.end();
      const [code] = await once(ff, 'close');
      if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
      fs.writeFileSync(side, stamp);
      log(`done ${to - from} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${path.relative(STUDIO, outFile)}`);
    }
  } else {
    throw new Error(`unknown mode ${mode}`);
  }
} catch (e) {
  console.error(e && e.stack ? e.stack : e);
  failed = true;
}
process.exit(failed ? 1 : 0);
