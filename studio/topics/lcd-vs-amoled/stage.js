// stage.js — the props of the display showroom of "Layar LCD vs AMOLED: Apa Bedanya dan Mana yang Cocok?":
// the phone stand, the exploded LCD (backlight, liquid crystal, colour filter, front glass), the
// magnified pixel wall, the eyeball, the power coins and the brightness disc. Everything is built in
// code; no image files. Local frame: x right, y up, +z towards the viewer.
import { THREE, slabParts, box, cyl, lathe, ring, dome, extrude, rrPath, quad, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rslab, flat } from './props.js';
import { DIM } from './models.js';
import { TAU, mk, cv, seeded, merged, M4, brushedGrain } from './geo.js';

let GRAIN_U = null;
const grainU = () => GRAIN_U || (GRAIN_U = brushedGrain(512, 31, false, 1.5));
/** Brushed aluminium. */
export const alu = (o = {}) => mat({ color: lin('#aeb3bb'), rough: 0.34, metal: 1, env: 0.8, aniso: 0.8, brush: 'u', nrm: grainU(), nrmK: 0.2, nrmScale: 2, ...o });
export const rubber = (hex = '#1a1d22') => mat({ color: lin(hex), rough: 0.86, env: 0.06 });
export const steel = (hex = '#c3c8d2') => mat({ color: lin(hex), rough: 0.25, metal: 1, env: 0.9 });
export const dark = () => mat({ color: lin('#06070a'), rough: 0.65, env: 0.06 });
const sstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// ------------------------------------------------------------------ phone stand
/**
 * Display stand: a low plinth with a back support and a lip. The phone leans back on the support
 * (tilt th); its bottom edge rests on the plinth at height y0. o.glow: colour of the thin light
 * line on the front of the plinth (the colour code of the phone: blue = LCD, orange = AMOLED).
 * userData: th, y0, z0.
 */
export function buildStand(o = {}) {
  const root = new THREE.Group();
  const th = o.tilt ?? 0.2;
  const y0 = o.y0 ?? 0.3;
  const z0 = o.z0 ?? 0.3;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const body = alu({ color: lin('#565b64'), rough: 0.44, env: 0.5 });
  const plinth = flat(rslab(1.5, 1.2, y0, 0.14, body, 0.03));
  plinth.position.set(0, y0 / 2, -0.2);
  root.add(plinth);
  const rb = rubber('#0f1115');
  const sup = rslab(0.8, 1.7, 0.07, 0.1, rb, 0.015);
  sup.rotation.x = -th;
  const s0 = 0.8;
  sup.position.set(0, y0 + s0 * c - (DIM.d / 2 + 0.04) * s, z0 - s0 * s - (DIM.d / 2 + 0.04) * c);
  root.add(sup);
  const lip = mk(box(0.8, 0.08, 0.05), rb);
  lip.position.set(0, y0 + 0.04, z0 + (DIM.d / 2) * c + 0.04);
  root.add(lip);
  if (o.glow) {
    const line = mk(box(1.0, 0.035, 0.012), mat({ color: lin(o.glow), emissive: lin(o.glow).map((v) => v * 1.5), rough: 0.6, env: 0 }));
    line.position.set(0, y0 * 0.5, 0.405);
    line.userData.noShadow = true;
    root.add(line);
  }
  root.userData = { th, y0, z0 };
  return root;
}
/** Put a phone on a stand. */
export function seatPhone(ph, st) {
  const { th, y0, z0 } = st.userData;
  ph.rotation.set(-th, 0, 0);
  ph.position.set(0, y0 + (DIM.h / 2) * Math.cos(th), z0 - (DIM.h / 2) * Math.sin(th));
  return ph;
}

// ------------------------------------------------------------------ the exploded LCD
function lcCanvas(W, H) {
  const px = 150;
  return cv(Math.round(W * px), Math.round(H * px), (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(150,190,235,0.13)';
    g.fillRect(0, 0, w, h);
    const st = px * 0.13;
    g.strokeStyle = 'rgba(205,228,255,0.3)';
    g.lineWidth = 1.5;
    g.beginPath();
    for (let x = st / 2; x < w; x += st) {
      g.moveTo(x, 0);
      g.lineTo(x, h);
    }
    for (let y = st / 2; y < h; y += st) {
      g.moveTo(0, y);
      g.lineTo(w, y);
    }
    g.stroke();
    // a few tilted crystals: the layer that turns the light on and off
    const rnd = seeded(21);
    for (let y = st / 2; y < h; y += st)
      for (let x = st / 2; x < w; x += st) {
        if (rnd() > 0.3) continue;
        const a = (rnd() - 0.5) * 1.3 + Math.PI / 2;
        const l = st * 0.3;
        g.strokeStyle = `rgba(235,244,255,${0.25 + rnd() * 0.35})`;
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l);
        g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        g.stroke();
      }
  });
}
function filterCanvas(W, H) {
  const n = Math.round(W * 24); // stripes
  const px = 8;
  const w = n * px;
  const h = Math.round((w * H) / W);
  return cv(w, h, (g) => {
    g.clearRect(0, 0, w, h);
    const cols = ['255,40,40', '40,255,70', '50,90,255'];
    for (let i = 0; i < n; i++) {
      g.fillStyle = `rgba(${cols[i % 3]},0.86)`;
      g.fillRect(i * px, 0, px, h);
      g.fillStyle = 'rgba(0,0,0,0.3)';
      g.fillRect(i * px + px - 1, 0, 1, h);
    }
  });
}
/**
 * The layers of an LCD, pulled apart along z: backlight (always on) -> liquid crystal -> colour
 * filter -> front glass with the picture. userData:
 *   W, H, yc (height of the layer centres), L (groups: back, lc, cf, glass), gap (spacing when open)
 *   set(k)            0 = closed, 1 = pulled apart (the picture fades out as it opens)
 *   setLight(v)       brightness of the backlight 0..1 (the colour filter glows with it)
 *   setImage(draw)    draw(g, w, h) paints the picture on the front glass; null = black
 *   z(name)           current z of a layer
 */
export function buildLcdStack(o = {}) {
  const W = o.w ?? 2.0;
  const H = o.h ?? 3.3;
  const Y0 = 0.14;
  const yc = Y0 + H / 2 + 0.09;
  const gap = o.gap ?? 0.6;
  const root = new THREE.Group();
  const rail = flat(rslab(W + 0.5, 2.6, Y0, 0.1, alu({ color: lin('#5d626b'), rough: 0.44, env: 0.5 }), 0.02));
  rail.position.set(0, Y0 / 2, 0.85);
  root.add(rail);
  const frameM = steel('#737984');
  const L = {};
  const layer = (name, build) => {
    const g = new THREE.Group();
    g.position.set(0, yc, 0);
    build(g);
    root.add(g);
    L[name] = g;
  };
  layer('back', (g) => {
    // a dark tray with the lamp inset: the light leaves the panel only through the lit window
    const tray = rslab(W + 0.14, H + 0.14, 0.09, 0.08, rubber('#14171c'), 0.02);
    tray.position.z = -0.05;
    g.add(tray);
    const lamp = mk(quad(W - 0.44, H - 0.44), mat({ color: lin('#8f98a6'), emissive: [0, 0, 0], rough: 0.8, env: 0.04 }));
    lamp.position.z = 0.001;
    g.add(lamp);
    L.lamp = lamp;
  });
  layer('lc', (g) => {
    const glass = mk(quad(W, H), mat({ tex: tex(lcCanvas(W, H)), texAlpha: true, rough: 0.2, env: 0.2, fresnel: 0.3, double: true }));
    const fr = mk(extrude(rrPath(W + 0.1, H + 0.1, 0.06, 6), 0.03, { holes: [rrPath(W, H, 0.02, 4)] }), frameM);
    fr.position.z = -0.015;
    g.add(glass, fr);
  });
  layer('cf', (g) => {
    const film = mk(quad(W, H), mat({ tex: tex(filterCanvas(W, H)), texAlpha: true, glow: 0, rough: 0.3, env: 0.2, double: true }));
    const fr = mk(extrude(rrPath(W + 0.1, H + 0.1, 0.06, 6), 0.03, { holes: [rrPath(W, H, 0.02, 4)] }), frameM);
    fr.position.z = -0.015;
    g.add(film, fr);
    L.film = film;
  });
  layer('glass', (g) => {
    const bezel = mk(extrude(rrPath(W + 0.1, H + 0.1, 0.08, 6), 0.04, { holes: [rrPath(W, H, 0.02, 4)] }), rubber('#0b0d11'));
    bezel.position.z = -0.02;
    const clear = mk(quad(W, H), mat({ color: lin('#9fb4c8'), alpha: 0.07, rough: 0.08, env: 0.25, fresnel: 0.35, double: true }));
    const img = mk(quad(W, H), mat({ color: [0.004, 0.004, 0.006], tex: null, glow: 1, rough: 0.08, env: 0.03, coat: 0.3, coatRough: 0.04 }));
    img.position.z = 0.002;
    img.userData.noShadow = true;
    g.add(bezel, clear, img);
    L.img = img;
  });
  const PXW = 360;
  const PXH = Math.round((360 * H) / W);
  const canvas = cv(PXW, PXH, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
  });
  const Z0 = { back: 0, lc: 0.07, cf: 0.14, glass: 0.21 };
  let kNow = -1;
  let light = -1;
  root.userData = {
    W,
    H,
    yc,
    gap,
    L,
    canvas,
    z: (name) => L[name].position.z,
    set(k) {
      k = Math.min(1, Math.max(0, k));
      if (k === kNow) return;
      kNow = k;
      L.back.position.z = Z0.back;
      L.lc.position.z = Z0.lc + k * gap;
      L.cf.position.z = Z0.cf + k * gap * 2;
      L.glass.position.z = Z0.glass + k * gap * 3;
      // the picture belongs to the closed panel: it fades as the layers part
      const a = 1 - sstep(0.04, 0.45, k);
      L.img.material.alpha = a;
      L.img.visible = a > 0.004;
    },
    setLight(v) {
      v = Math.min(1, Math.max(0, v));
      if (v === light) return;
      light = v;
      L.lamp.material.emissive = [1.25 * v, 1.32 * v, 1.45 * v];
      L.film.material.glow = 0.7 * v;
    },
    setImage(draw) {
      const g = canvas.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#000';
      g.fillRect(0, 0, PXW, PXH);
      if (draw) draw(g, PXW, PXH);
      L.img.material.tex = tex(canvas);
    },
  };
  root.userData.set(0);
  root.userData.setLight(0);
  return root;
}

// ------------------------------------------------------------------ the magnified pixel wall
/**
 * A magnified AMOLED: cols x rows pixels, each with a red, green and blue subpixel that lights on its
 * own. userData: W, H, yc, cols, rows, fb (the frame buffer: a cols x rows canvas), and
 * set(key, draw): draw(g, cols, rows) paints the frame buffer; the wall only repaints when key changes.
 */
export function buildPixelWall(o = {}) {
  const cols = o.cols ?? 12;
  const rows = o.rows ?? 25;
  const ts = o.tile ?? 0.16;
  const W = cols * ts;
  const H = rows * ts;
  const Y0 = 0.12;
  const yc = Y0 + 0.05 + H / 2;
  const root = new THREE.Group();
  const base = flat(rslab(W + 0.5, 0.9, Y0, 0.1, alu({ color: lin('#5d626b'), rough: 0.44, env: 0.5 }), 0.02));
  base.position.set(0, Y0 / 2, 0);
  root.add(base);
  const body = rslab(W + 0.1, H + 0.1, 0.07, 0.05, dark(), 0.012);
  body.position.set(0, yc, -0.04);
  root.add(body);
  const PX = 36;
  const tileCv = cv(cols * PX, rows * PX, (g, w, h) => {
    g.fillStyle = '#040405';
    g.fillRect(0, 0, w, h);
  });
  const tg = tileCv.getContext('2d');
  const fb = cv(cols, rows, () => {});
  const fbg = fb.getContext('2d', { willReadFrequently: true });
  const tm = mat({ color: [0.004, 0.004, 0.006], tex: tex(tileCv), glow: 1, rough: 0.22, env: 0.05, coat: 0.25, coatRough: 0.05 });
  const tiles = mk(quad(W, H), tm);
  tiles.position.set(0, yc, -0.004);
  tiles.userData.noShadow = true;
  root.add(tiles);
  let key = null;
  root.userData = {
    W,
    H,
    yc,
    cols,
    rows,
    fb,
    set(k, draw) {
      if (k === key) return;
      key = k;
      fbg.setTransform(1, 0, 0, 1, 0, 0);
      fbg.globalAlpha = 1;
      fbg.globalCompositeOperation = 'source-over';
      fbg.clearRect(0, 0, cols, rows);
      if (draw) draw(fbg, cols, rows);
      const d = fbg.getImageData(0, 0, cols, rows).data;
      tg.fillStyle = '#040405';
      tg.fillRect(0, 0, tileCv.width, tileCv.height);
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const p = (j * cols + i) * 4;
          const r = d[p];
          const g = d[p + 1];
          const b = d[p + 2];
          const x = i * PX;
          const y = j * PX;
          // the three subpixels: each one only ever emits its own colour
          tg.fillStyle = `rgb(${12 + r * 0.95},${7 + g * 0.02},${7 + b * 0.02})`;
          tg.fillRect(x + 3, y + 3, 9, 30);
          tg.fillStyle = `rgb(${7 + r * 0.02},${12 + g * 0.95},${7 + b * 0.02})`;
          tg.fillRect(x + 13.5, y + 3, 9, 30);
          tg.fillStyle = `rgb(${7 + r * 0.02},${7 + g * 0.02},${14 + b * 0.95})`;
          tg.fillRect(x + 24, y + 3, 9, 30);
        }
      tm.tex = tex(tileCv);
    },
  };
  root.userData.set('off', null);
  return root;
}

// ------------------------------------------------------------------ the eye
/** Eyeball looking along +z (turn it with K.face). */
export function buildEye(o = {}) {
  const r = o.r ?? 0.36;
  const root = new THREE.Group();
  const prof = [];
  for (let i = 0; i <= 18; i++) {
    const a = -Math.PI / 2 + (i / 18) * Math.PI;
    prof.push([Math.max(0, r * Math.cos(a)), r * Math.sin(a)]);
  }
  root.add(mk(lathe(prof, 36), mat({ color: lin('#efece4'), rough: 0.32, env: 0.25, coat: 0.7, coatRough: 0.06 })));
  // iris and pupil bulge out like a cornea, so the eye still reads in profile
  root.add(mk(dome(r * 0.6, r * 0.8, r * 0.2, 36, 8), mat({ color: lin('#2f78c4'), rough: 0.3, env: 0.3, coat: 1, coatRough: 0.03 })));
  root.add(mk(dome(r * 0.3, r * 0.985, r * 0.045, 28, 4), mat({ color: lin('#040507'), rough: 0.2, env: 0.4, coat: 1, coatRough: 0.02 })));
  root.userData = { r };
  return root;
}

// ------------------------------------------------------------------ coins
function coinFace() {
  return cv(160, 160, (g, w) => {
    const gr = g.createRadialGradient(w * 0.42, w * 0.38, 4, w / 2, w / 2, w * 0.52);
    gr.addColorStop(0, '#f6d98a');
    gr.addColorStop(0.6, '#d9a441');
    gr.addColorStop(1, '#a8772a');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
    g.strokeStyle = 'rgba(110,72,16,0.75)';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(w / 2, w / 2, w * 0.39, 0, TAU);
    g.stroke();
    g.fillStyle = 'rgba(96,60,12,0.9)';
    g.font = '900 58px Inter';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Rp', w / 2, w / 2 + 3);
  });
}
let COIN_TEX = null;
/** A stack of n coins; userData.drop(k) drops them in one after another (k = 0..n). */
export function buildCoins(n, o = {}) {
  const r = o.r ?? 0.27;
  const h = o.h ?? 0.075;
  const root = new THREE.Group();
  if (!COIN_TEX) COIN_TEX = tex(coinFace());
  const face = mat({ tex: COIN_TEX, rough: 0.3, metal: 1, env: 0.85 });
  const edge = mat({ color: lin('#c2902f'), rough: 0.36, metal: 1, env: 0.85 });
  const coins = [];
  for (let i = 0; i < n; i++) {
    const c = new THREE.Group();
    const disc = mk(cyl(r, h, 40), face);
    disc.rotation.x = -Math.PI / 2;
    const rim = mk(ring(r + 0.012, r - 0.035, -h / 2 - 0.002, h / 2 + 0.002, 40), edge);
    rim.rotation.x = -Math.PI / 2;
    c.add(disc, rim);
    c.rotation.y = i * 1.7;
    root.add(c);
    coins.push(c);
  }
  const rest = (i) => h / 2 + i * (h + 0.004);
  root.userData = {
    n,
    h,
    r,
    top: () => rest(n),
    drop(k) {
      for (let i = 0; i < n; i++) {
        const c = coins[i];
        const d = Math.min(1, Math.max(0, k - i));
        c.visible = d > 0;
        // fall from above and settle with a small squash
        const e = 1 - (1 - d) * (1 - d);
        c.position.y = rest(i) + (1 - e) * 1.5;
      }
    },
  };
  root.userData.drop(0);
  return root;
}

// ------------------------------------------------------------------ brightness disc (the sun)
/** Flat glowing disc facing +z with a soft halo: the sun of the outdoor scene. */
export function buildSun(o = {}) {
  const r = o.r ?? 0.9;
  const root = new THREE.Group();
  const disc = mk(cyl(r, 0.01, 48), mat({ color: lin('#fff4cf'), emissive: [2.4, 2.1, 1.5], rough: 1, env: 0 }));
  disc.userData.noShadow = true;
  root.add(disc);
  root.userData = { r, disc };
  return root;
}

export { slabParts, M4, merged };
