// Web-sourced images used by the scenes: phone product shots (cut out of their white backgrounds
// with tools/dev/crop_phone.mjs) and supporting stock photos. Sources are listed in release-notes.md.
const FILES = {
  'poco-front': 'poco-x7-front.png',
  'poco-back': 'poco-x7-back.png',
  'redmi-front': 'redmi-note-14-pro-front.png',
  'redmi-back': 'redmi-note-14-pro-back.png',
  'a36-front': 'galaxy-a36-front.png',
  'a36-back': 'galaxy-a36-back.png',
  'iqoo-front': 'iqoo-z10-front.png',
  'iqoo-back': 'iqoo-z10-back.png',
  'gt30-front': 'infinix-gt-30-pro-front.png',
  'gt30-back': 'infinix-gt-30-pro-back.png',
  'photo-gaming': 'photo-gaming.jpg',
  'photo-camera': 'photo-camera.jpg',
  'photo-battery': 'photo-battery.jpg',
};

/** Load every image as a drawable bitmap. base = directory URL (browser) or path (Node). */
export async function loadAssets(base) {
  const node = typeof window === 'undefined';
  const load = node
    ? (await import('@napi-rs/canvas')).loadImage
    : (src) =>
        new Promise((res, rej) => {
          const i = new Image();
          i.onload = () => res(i);
          i.onerror = () => rej(new Error(`image ${src}`));
          i.src = src;
        });
  const out = {};
  await Promise.all(
    Object.entries(FILES).map(async ([k, f]) => {
      out[k] = await load(base + f);
    }),
  );
  return out;
}
