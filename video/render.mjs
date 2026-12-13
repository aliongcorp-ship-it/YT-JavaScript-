import puppeteer from 'puppeteer';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const mode = arg('mode', 'preview');
const shard = parseInt(arg('shard', '0'), 10);
const shards = parseInt(arg('shards', '1'), 10);
const OUT = path.join(ROOT, 'out');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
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
  args: [
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--hide-scrollbars',
    '--force-color-profile=srgb',
    '--font-render-hinting=none',
  ],
  defaultViewport: { width: 1080, height: 1920, deviceScaleFactor: 1 },
  protocolTimeout: 600000,
});
let failed = false;
try {
  const page = await browser.newPage();
  page.on('console', (m) => console.log('[page]', m.text()));
  page.on('pageerror', (e) => {
    console.error('[pageerror]', e.message);
    failed = true;
  });
  await page.goto(`http://127.0.0.1:${port}/web/index.html`, { waitUntil: 'networkidle0' });
  await page.waitForFunction('window.READY === true || !!window.BOOT_ERROR', { timeout: 180000 });
  const bootError = await page.evaluate(() => window.BOOT_ERROR || null);
  if (bootError) throw new Error('boot failed: ' + bootError);
  const info = await page.evaluate(() => window.getInfo());
  const { fps, frames } = info;
  console.log(`[shard ${shard}] mode=${mode} fps=${fps} frames=${frames} total=${info.total.toFixed(2)}s`);

  if (shard === 0) {
    const diag = await page.evaluate(() => ({
      ua: navigator.userAgent,
      diag: window.__diag || null,
      errors: window.__errors || [],
      fonts: [...document.fonts].map((f) => `${f.family}|${f.weight}|${f.status}`),
    }));
    fs.writeFileSync(path.join(OUT, 'boot.json'), JSON.stringify(diag));
    fs.writeFileSync(path.join(OUT, 'events.json'), JSON.stringify(info.events));
    fs.copyFileSync(path.join(ROOT, 'build', 'timings.json'), path.join(OUT, 'timings.json'));
  }

  const grab = async (i) => {
    const b64 = await page.evaluate((n) => window.renderFrame(n), i);
    return Buffer.from(b64, 'base64');
  };

  if (mode === 'preview') {
    const times = [];
    for (let t = 1; t < info.total; t += 2) times.push(t);
    const mine = times.map((t, i) => [i, Math.round(t * fps)]).filter(([i]) => i % shards === shard);
    for (const [i, f] of mine) {
      fs.writeFileSync(path.join(OUT, `prev_${String(i).padStart(5, '0')}.jpg`), await grab(f));
    }
    console.log(`[shard ${shard}] preview frames: ${mine.length}`);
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
