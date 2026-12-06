// Browser entry: load fonts, voice-over timings and the topic scenes, then expose the render API.
import { createEngine } from './engine.js';

const W = 1080;
const H = 1920;
const topic = new URLSearchParams(location.search).get('topic');
const canvas = document.getElementById('out');
const ctx = canvas.getContext('2d', { alpha: false });
window.__diag = { topic };

const FONTS = [
  ['Inter', 'inter/files/inter-latin-400-normal.woff2', '400'],
  ['Inter', 'inter/files/inter-latin-500-normal.woff2', '500'],
  ['Inter', 'inter/files/inter-latin-600-normal.woff2', '600'],
  ['Inter', 'inter/files/inter-latin-700-normal.woff2', '700'],
  ['Inter', 'inter/files/inter-latin-800-normal.woff2', '800'],
  ['Inter', 'inter/files/inter-latin-900-normal.woff2', '900'],
  ['InterTight', 'inter-tight/files/inter-tight-latin-500-normal.woff2', '500'],
  ['InterTight', 'inter-tight/files/inter-tight-latin-600-normal.woff2', '600'],
  ['InterTight', 'inter-tight/files/inter-tight-latin-700-normal.woff2', '700'],
  ['InterTight', 'inter-tight/files/inter-tight-latin-800-normal.woff2', '800'],
  ['InterTight', 'inter-tight/files/inter-tight-latin-900-normal.woff2', '900'],
  ['JBMono', 'jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2', '400'],
  ['JBMono', 'jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2', '500'],
  ['JBMono', 'jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2', '700'],
  ['JBMono', 'jetbrains-mono/files/jetbrains-mono-latin-800-normal.woff2', '800'],
  ['Spectral', 'spectral/files/spectral-latin-400-normal.woff2', '400'],
  ['Spectral', 'spectral/files/spectral-latin-500-normal.woff2', '500'],
  ['Spectral', 'spectral/files/spectral-latin-600-normal.woff2', '600'],
  ['Spectral', 'spectral/files/spectral-latin-700-normal.woff2', '700'],
  ['Spectral', 'spectral/files/spectral-latin-500-italic.woff2', '500', 'italic'],
  ['Spectral', 'spectral/files/spectral-latin-600-italic.woff2', '600', 'italic'],
];

async function loadFonts() {
  await Promise.all(
    FONTS.map(async ([family, file, weight, style = 'normal']) => {
      const f = new FontFace(family, `url(/studio/node_modules/@fontsource/${file})`, { weight, style });
      await f.load();
      document.fonts.add(f);
    }),
  );
  // guard: JetBrains Mono advance is exactly 0.6 em
  ctx.font = '500 46px JBMono';
  const w = ctx.measureText('MMMMMMMMMM').width;
  if (Math.abs(w - 276) > 2) throw new Error(`font guard failed: JBMono 10M = ${w}px`);
  ctx.font = '800 46px Inter';
  if (ctx.measureText('JavaScript').width < 150) throw new Error('font guard failed: Inter');
  ctx.font = '800 46px InterTight';
  if (ctx.measureText('JavaScript').width < 150) throw new Error('font guard failed: InterTight');
  ctx.font = '600 46px Spectral';
  if (ctx.measureText('JavaScript').width < 150) throw new Error('font guard failed: Spectral');
  ctx.font = 'italic 600 46px Spectral';
  if (ctx.measureText('JavaScript').width < 150) throw new Error('font guard failed: Spectral italic');
  window.__diag.fonts = FONTS.map(([f, , w2, st = 'normal']) => `${f}|${w2}|${st}`);
}

async function boot() {
  if (!topic) throw new Error('missing ?topic=');
  await loadFonts();
  const res = await fetch(`/studio/topics/${topic}/vo/vo.json`);
  if (!res.ok) throw new Error(`vo.json ${res.status}`);
  const vo = await res.json();
  const scenesModule = await import(`/studio/topics/${topic}/scenes.js`);
  const assets = scenesModule.loadAssets ? await scenesModule.loadAssets(`/studio/topics/${topic}/assets/`) : null;
  const engine = createEngine({ ctx, W, H, vo, scenesModule, assets });
  window.getInfo = () => engine.info;
  window.renderFrame = (n) => {
    engine.draw(n / vo.fps, n);
    return canvas.toDataURL('image/jpeg', 0.93).split(',')[1];
  };
  engine.draw(0, 0);
  window.READY = true;
}

boot().catch((e) => {
  window.BOOT_ERROR = String((e && e.stack) || e);
});
