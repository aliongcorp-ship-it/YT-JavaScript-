// One-shot receiver for the voice-over built by the `studio` workflow (light job on a GitHub runner).
// The render machine cannot reach the text-to-speech endpoint, so the runner synthesizes the MP3 and
// posts it here as a tar.gz of studio/topics/<slug>/vo/. Nothing is written to the repository.
//
//   node studio/tools/vo_relay.mjs --topic <slug> --token <one-time token> [--port 8787] [--timeout 900]
//
// The server accepts exactly one authenticated upload, unpacks it into studio/topics/<slug>/vo/ and exits.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const STUDIO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const topic = arg('topic', '');
const token = arg('token', '');
const port = parseInt(arg('port', '8787'), 10);
const timeout = parseInt(arg('timeout', '900'), 10) * 1000;
if (!/^[a-z0-9-]+$/.test(topic) || token.length < 16) {
  console.error('usage: vo_relay.mjs --topic <slug> --token <at least 16 characters> [--port 8787] [--timeout 900]');
  process.exit(2);
}
const MAX = 32 * 1024 * 1024;
const want = crypto.createHash('sha256').update(token).digest();
const timer = setTimeout(() => {
  console.error('vo_relay: timed out without an upload');
  process.exit(1);
}, timeout);

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const okPath = req.method === 'POST' && url.pathname === `/vo/${topic}`;
  const given = crypto.createHash('sha256').update(String(req.headers.authorization || '').replace(/^Bearer\s+/i, '')).digest();
  const authOk = crypto.timingSafeEqual(given, want);
  if (!okPath || !authOk) {
    // every refused request is logged: a proxy in front of the sandbox can drop the method, the path
    // or the Authorization header, and the workflow annotation alone would not show which
    console.error(`vo_relay: refused ${req.method} ${url.pathname} (path ${okPath ? 'ok' : 'wrong'}, token ${authOk ? 'ok' : 'wrong'})`);
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('not found');
    return;
  }
  const chunks = [];
  let size = 0;
  let aborted = false;
  req.on('data', (c) => {
    size += c.length;
    if (size > MAX) {
      aborted = true;
      res.writeHead(413, { 'Content-Type': 'text/plain' });
      res.end('too large');
      req.destroy();
    } else chunks.push(c);
  });
  req.on('end', () => {
    if (aborted) return;
    clearTimeout(timer);
    const tmp = path.join(STUDIO, 'out', `vo_${process.pid}.tar.gz`);
    fs.mkdirSync(path.dirname(tmp), { recursive: true });
    fs.writeFileSync(tmp, Buffer.concat(chunks));
    const listed = spawnSync('tar', ['-tzf', tmp], { encoding: 'utf8' });
    const names = (listed.stdout || '').split('\n').filter(Boolean);
    const safe = names.length > 0 && names.every((n) => /^vo\/[A-Za-z0-9._-]+$/.test(n));
    if (listed.status !== 0 || !safe) {
      fs.unlinkSync(tmp);
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      res.end('unexpected archive');
      console.error('vo_relay: rejected archive', names.slice(0, 5));
      server.close();
      process.exit(1);
    }
    const dir = path.join(STUDIO, 'topics', topic);
    fs.mkdirSync(dir, { recursive: true });
    const unpacked = spawnSync('tar', ['-xzf', tmp, '-C', dir, '--no-same-owner', '--no-same-permissions'], { encoding: 'utf8' });
    fs.unlinkSync(tmp);
    if (unpacked.status !== 0) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('unpack failed');
      console.error('vo_relay: unpack failed', unpacked.stderr);
      server.close();
      process.exit(1);
    }
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
    console.log(`vo_relay: received ${names.join(', ')} (${size} bytes) -> topics/${topic}/vo/`);
    server.close();
    process.exit(0);
  });
});
server.listen(port, '0.0.0.0', () => console.log(`vo_relay: listening on 0.0.0.0:${port} for POST /vo/${topic}`));
