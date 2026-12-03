// Render harness: serves the repo, drives the studio page in headless Chrome and
// writes preview frames, stills or H.264 segments.
//   node studio/pipeline/render.mjs --topic <slug> --mode preview|stills|full [--shard i --shards n] [--frames 1,2,3]
import puppeteer from 'puppeteer';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const STUDIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(STUDIO, '..');
const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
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

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  const filePath = path.join(ROOT, path.normalize(urlPath));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end();
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      return res.end('not found');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await puppeteer.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none', '--disable-lcd-text'],
  defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 },
  protocolTimeout: 900000,
});
let failed = false;
try {
  const page = await browser.newPage();
  page.on('console', (m) => console.log('[page]', m.text()));
  page.on('pageerror', (e) => {
    console.error('[pageerror]', e.message);
    failed = true;
  });
  await page.goto(`http://127.0.0.1:${port}/studio/web/index.html?topic=${encodeURIComponent(topic)}`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.READY === true || !!window.BOOT_ERROR', { timeout: 180000 });
  const bootError = await page.evaluate(() => window.BOOT_ERROR || null);
  if (bootError) throw new Error('boot failed: ' + bootError);
  const info = await page.evaluate(() => window.getInfo());
  const { fps, frames } = info;
  console.log(`[shard ${shard}] mode=${mode} fps=${fps} frames=${frames} total=${info.total.toFixed(2)}s events=${info.events.length}`);

  if (shard === 0) {
    const diag = await page.evaluate(() => ({
      ua: navigator.userAgent,
      diag: window.__diag || null,
      errors: window.__errors || [],
      fonts: [...document.fonts].map((f) => `${f.family}|${f.weight}|${f.status}`),
    }));
    fs.writeFileSync(path.join(OUT, 'boot.json'), JSON.stringify(diag));
    fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(info.events));
  }

  const grab = async (i) => Buffer.from(await page.evaluate((n) => window.renderFrame(n), i), 'base64');

  if (mode === 'preview' || mode === 'stills') {
    let times;
    if (mode === 'stills') {
      times = String(arg('frames', ''))
        .split(',')
        .map((s) => parseFloat(s))
        .filter((t) => Number.isFinite(t) && t >= 0 && t < info.total);
      if (!times.length) throw new Error('stills mode needs --frames');
    } else {
      times = [];
      for (let t = 1; t < info.total; t += 2) times.push(t);
    }
    const mine = times.map((t, i) => [i, Math.round(t * fps)]).filter(([i]) => i % shards === shard);
    for (const [i, f] of mine) {
      const name = mode === 'stills' ? `still_${times[i].toFixed(2).padStart(7, '0')}.jpg` : `prev_${String(i).padStart(5, '0')}.jpg`;
      fs.writeFileSync(path.join(OUT, name), await grab(f));
    }
    console.log(`[shard ${shard}] ${mode} frames: ${mine.length}`);
  } else {
    const from = Math.floor((frames * shard) / shards);
    const to = Math.floor((frames * (shard + 1)) / shards);
    const outFile = path.join(OUT, `seg_${shard}.mp4`);
    const ff = spawn(
      FFMPEG,
      [
        '-y', '-loglevel', 'error',
        '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
        '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-g', String(fps), '-bf', '0',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
        outFile,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const t0 = Date.now();
    for (let i = from; i < to; i++) {
      const buf = await grab(i);
      if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
      if ((i - from) % 150 === 0) console.log(`[shard ${shard}] frame ${i} (${i - from}/${to - from}) ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end();
    const [code] = await once(ff, 'close');
    if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
    console.log(`[shard ${shard}] done ${to - from} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
} catch (e) {
  console.error(e);
  failed = true;
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
