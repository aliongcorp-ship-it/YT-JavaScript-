// Scan a finished MP4 for single-frame jumps: camera pops, bad splices, dropped or doubled frames.
//   FFMPEG=/path/to/ffmpeg node tools/scan.mjs <file.mp4> [--shards 16] [--top 12] [--fps 30]
// The whole video is decoded to 90x160 gray frames and every frame is compared with the one before
// it. A spike far above its neighbours is a one-frame discontinuity; wipes and cuts are smooth ramps.
// Use it on the final file before delivery: a still or a contact sheet cannot show a one-frame pop.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const file = process.argv[2];
if (!file) {
  console.error('usage: node tools/scan.mjs <file.mp4> [--shards N]');
  process.exit(2);
}
const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i >= 0 ? process.argv[i + 1] : d;
};
const shards = +arg('shards', 0);
const ffmpeg = process.env.FFMPEG || 'ffmpeg';
const W = 90;
const H = 160;
const N = W * H;
const tmp = path.join(os.tmpdir(), `scan-${process.pid}.raw`);
const run = spawnSync(ffmpeg, ['-loglevel', 'error', '-y', '-i', file, '-vf', `scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', tmp], { stdio: 'inherit' });
if (run.status !== 0) {
  console.error('ffmpeg failed; set FFMPEG to an ffmpeg binary (for example the one from imageio-ffmpeg)');
  process.exit(run.status || 1);
}
const buf = fs.readFileSync(tmp);
fs.unlinkSync(tmp);
const frames = Math.floor(buf.length / N);
const d = new Float32Array(frames);
let dup = 0;
for (let f = 1; f < frames; f++) {
  const a = (f - 1) * N;
  const b = f * N;
  let s = 0;
  for (let i = 0; i < N; i++) s += Math.abs(buf[b + i] - buf[a + i]);
  d[f] = s / N;
  if (d[f] === 0) dup++;
}
const local = (f, r = 8) => {
  let m = 0;
  let n = 0;
  for (let k = Math.max(1, f - r); k <= Math.min(frames - 1, f + r); k++) if (k !== f) { m += d[k]; n++; }
  return m / n;
};
// the frame rate comes from the file: a 30 fps video has half the frames of a 60 fps one
const probe = spawnSync(ffmpeg, ['-hide_banner', '-i', file], { encoding: 'utf8' });
const fps = +arg('fps', 0) || +(/(?:^|\s)(\d+(?:\.\d+)?) fps/.exec(probe.stderr || '')?.[1] ?? 30);
const T = (f) => (f / fps).toFixed(3);
console.log(`frames ${frames} at ${fps} fps, duplicate frames ${dup}`);
const spikes = [];
const review = [];
for (let f = 1; f < frames; f++) {
  const m = local(f);
  if (d[f] > 6 * m + 2.5) spikes.push(f);
  else if (d[f] > 1.2 && d[f] > 3.2 * m) review.push(f);
}
if (spikes.length) {
  console.log(`one-frame jumps: ${spikes.length}`);
  for (const f of spikes) console.log(`  frame ${f}  t ${T(f)}s  diff ${d[f].toFixed(2)}  neighbours ${local(f).toFixed(2)}`);
} else {
  console.log('one-frame jumps: none');
}
// smaller isolated changes: designed pops (a word, a stamp, a callout) are here too, so this is a
// list to look at, not a failure. A state switch that should have been eased is usually near the top.
if (review.length) {
  const top = +arg('top', 12);
  console.log(`isolated changes to review: ${review.length} (largest ${Math.min(review.length, top)})`);
  for (const f of review.sort((a, b) => d[b] - d[a]).slice(0, top)) console.log(`  frame ${f}  t ${T(f)}s  diff ${d[f].toFixed(2)}  neighbours ${local(f).toFixed(2)}`);
}
if (shards > 1) {
  // the frame where each render shard starts: a splice shows up as a jump on that frame
  for (let k = 1; k < shards; k++) {
    const b = Math.floor((frames * k) / shards);
    const row = [];
    for (let j = b - 2; j <= b + 2; j++) row.push(d[j].toFixed(2));
    console.log(`shard ${k} starts at frame ${b} (t ${T(b)}s): ${row.join(' ')}`);
  }
}
process.exit(spikes.length ? 1 : 0);
