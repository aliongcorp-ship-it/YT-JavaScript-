// stage.js — the props of the storage room of "Memori HP Penuh? 6 Penyebab dan Cara Mengatasinya":
// the painted concrete wall, the steel shelving rack with its boxes, the pendant lamp, the phone dock,
// the labelled boxes of the five causes, the six numbered crates, the bin, the cache cubes, the photo
// prints, the app tiles, the cloud, the storage gauge, the desk calendar, the folder of downloads,
// the file cards, the service sign and the fingertip.
// Everything is built in code; no image files.
// Local frame: x right, y up, +z towards the viewer; y = 0 is the bench top.
import { THREE, box, lathe, quad, cyl, ring, extrude, rrPath, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rslab, flat, up } from './props.js';
import { DIM } from './models.js';
import { TAU, mk, cv, seeded, merged, M4, seg, q4, brushedGrain } from './geo.js';

const lerp = (a, b, k) => a + (b - a) * k;
let GRAIN = null;
const grain = () => GRAIN || (GRAIN = brushedGrain(512, 47, false, 1.5));
/** Dark brushed steel. */
export const steel = (o = {}) => mat({ color: lin('#3a414a'), rough: 0.42, metal: 0.85, env: 0.6, aniso: 0.5, brush: 'u', nrm: grain(), nrmK: 0.15, nrmScale: 2, ...o });
/** Brushed brass. */
export const brass = (o = {}) => mat({ color: lin('#c7a25a'), rough: 0.3, metal: 1, env: 0.8, aniso: 0.5, brush: 'u', nrm: grain(), nrmK: 0.15, nrmScale: 2, ...o });
/** Moulded plastic / rubber. */
export const plastic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.6, env: 0.12, ...o });
/** Cardboard and paper: matte, no reflections. */
export const paper = (hex, o = {}) => mat({ color: lin(hex), rough: 0.84, env: 0.04, ...o });
/** Corrugated cardboard. */
export const card = (hex = '#c59b6a', o = {}) => mat({ color: lin(hex), rough: 0.88, env: 0.03, bump: { k: 300, a: 0.05, axis: 'y' }, ...o });
/** Wood. */
export const wood = (hex = '#5a3d2b', o = {}) => mat({ color: lin(hex), rough: 0.7, env: 0.02, spec: 0.12, bump: null, ...o });
/** Clear glass. */
export const glass = (o = {}) => mat({ color: lin('#dfeaf0'), rough: 0.03, env: 1, alpha: 0.08, coat: 1, coatRough: 0.02, fresnel: 0.9, double: true, ...o });
/** Ellipsoid of revolution around z (radius r, half length l along z). */
const ellipsoid = (r, l, seg = 12, rows = 8) =>
  lathe(
    Array.from({ length: rows + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / rows) * Math.PI;
      return [r * Math.cos(a), l * Math.sin(a)];
    }),
    seg,
  );
/** The ≈ sign drawn by hand: the UI fonts do not carry U+2248. */
export function approxSign(g, x, y, s, color) {
  const w = s * 0.62;
  const cy = y - s * 0.37;
  const amp = s * 0.04;
  const sep = s * 0.105;
  g.save();
  g.strokeStyle = color;
  g.lineWidth = s * 0.078;
  g.lineCap = 'round';
  for (const dy of [-sep, sep]) {
    const y0 = cy + dy;
    g.beginPath();
    g.moveTo(x + s * 0.05, y0 + amp);
    g.bezierCurveTo(x + w * 0.3, y0 - amp * 2.4, x + w * 0.36, y0 - amp * 2.4, x + w / 2, y0);
    g.bezierCurveTo(x + w * 0.64, y0 + amp * 2.4, x + w * 0.7, y0 + amp * 2.4, x + w - s * 0.05, y0 - amp);
    g.stroke();
  }
  g.restore();
  return w;
}

// ------------------------------------------------------------------ the wall
export const WALL = { x0: -9, x1: 9, y1: 13.5, z: -3.4 };
let WALL_TEX = null;
function wallCanvas() {
  const W = 2048;
  const H = 1536;
  const X = (x) => ((x - WALL.x0) / (WALL.x1 - WALL.x0)) * W;
  const Y = (y) => H - (y / WALL.y1) * H;
  return cv(W, H, (g) => {
    const rnd = seeded(17);
    // painted concrete: warm grey with soft mottling
    g.fillStyle = '#b4aea3';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      const r = 20 + rnd() * 130;
      g.fillStyle = rnd() > 0.5 ? `rgba(255,250,240,${0.012 + rnd() * 0.02})` : `rgba(60,54,46,${0.012 + rnd() * 0.022})`;
      g.beginPath();
      g.arc(rnd() * W, rnd() * H, r, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.03 + rnd() * 0.05})` : `rgba(40,36,30,${0.03 + rnd() * 0.06})`;
      g.fillRect(rnd() * W, rnd() * H, 1.5 + rnd() * 2.5, 1.5 + rnd() * 2.5);
    }
    // the dado: a band of grey-green paint up to 1.15 units with a cream line on top
    const yd = Y(1.15);
    g.fillStyle = '#506b6c';
    g.fillRect(0, yd, W, H - yd);
    for (let i = 0; i < 900; i++) {
      const r = 16 + rnd() * 90;
      g.fillStyle = rnd() > 0.5 ? `rgba(210,230,225,${0.012 + rnd() * 0.02})` : `rgba(20,34,34,${0.014 + rnd() * 0.024})`;
      g.beginPath();
      g.arc(rnd() * W, yd + rnd() * (H - yd), r, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#e9e2d2';
    g.fillRect(0, yd - 5, W, 10);
    // formwork seams every 3 units and tie holes
    for (let x = -6; x <= 6; x += 3) {
      g.fillStyle = 'rgba(40,36,30,0.3)';
      g.fillRect(X(x) - 1.5, 0, 3, H);
      g.fillStyle = 'rgba(255,255,255,0.14)';
      g.fillRect(X(x) + 1.5, 0, 1.5, H);
    }
    for (let x = -7.5; x <= 7.5; x += 1.5)
      for (const y of [2.0, 3.7, 5.4, 7.1, 8.8]) {
        if (Math.abs(x % 3) < 0.01) continue;
        g.fillStyle = 'rgba(34,30,26,0.5)';
        g.beginPath();
        g.arc(X(x), Y(y), 5, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.16)';
        g.beginPath();
        g.arc(X(x) + 1.5, Y(y) + 1.5, 3.4, 0, TAU);
        g.fill();
      }
    // the pool of the pendant lamp (it hangs at x 2.35) and the fall-off to the left and to the top
    const pool = g.createRadialGradient(X(1.9), Y(2.6), 20, X(1.9), Y(2.6), W * 0.3);
    pool.addColorStop(0, 'rgba(255,240,212,0.34)');
    pool.addColorStop(0.5, 'rgba(255,234,204,0.1)');
    pool.addColorStop(1, 'rgba(255,234,204,0)');
    g.fillStyle = pool;
    g.fillRect(0, 0, W, H);
    const sh = g.createLinearGradient(0, 0, W, 0);
    sh.addColorStop(0, 'rgba(24,28,34,0.42)');
    sh.addColorStop(0.5, 'rgba(24,28,34,0)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
    const top = g.createLinearGradient(0, 0, 0, H * 0.42);
    top.addColorStop(0, 'rgba(20,24,30,0.46)');
    top.addColorStop(1, 'rgba(20,24,30,0)');
    g.fillStyle = top;
    g.fillRect(0, 0, W, H * 0.42);
  });
}
/** The wall behind the bench: one quad with a painted concrete texture. */
export function buildWall() {
  const { x0, x1, y1, z } = WALL;
  if (!WALL_TEX) WALL_TEX = tex(wallCanvas());
  const m = mat({ tex: WALL_TEX, tint: true, rough: 0.93, env: 0.02 });
  const mesh = mk(q4([x0, 0, z], [x1, 0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1]), m);
  mesh.userData.noReflect = true;
  return mesh;
}

// ------------------------------------------------------------------ the shelving rack
export const RACK = { x0: -2.6, x1: 2.6, z0: -3.05, z1: -2.2, y: [0.85, 2.05], top: 2.3 };
/** A steel rack with two shelves; the boxes stand on it in set.js. */
export function buildRack() {
  const root = new THREE.Group();
  const m = steel({ color: lin('#2f363e') });
  const { x0, x1, z0, z1, y, top } = RACK;
  const parts = [];
  for (const x of [x0, x1]) for (const z of [z0, z1]) parts.push([box(0.07, top, 0.07), M4(x, top / 2, z)]);
  for (const yy of y) {
    parts.push([box(x1 - x0 + 0.07, 0.05, z1 - z0 + 0.07), M4(0, yy, (z0 + z1) / 2)]);
    parts.push([box(x1 - x0 + 0.07, 0.1, 0.02), M4(0, yy - 0.03, z1 + 0.03)]);
  }
  parts.push(seg([x0, 0.1, z0], [x1, y[1], z0], 0.018, 6));
  parts.push(seg([x1, 0.1, z0], [x0, y[1], z0], 0.018, 6));
  for (const x of [x0, x1]) parts.push(seg([x, 0.1, z0], [x, y[1], z1], 0.016, 6));
  root.add(mk(merged(parts), m));
  return root;
}

// ------------------------------------------------------------------ the pendant lamp
export const LAMP = [1.75, 3.5, 0.0];
/** An enamelled pendant lamp; userData.set(k) switches the bulb (0..1). */
export function buildLamp() {
  const root = new THREE.Group();
  const cord = mk(cyl(0.012, 12, 6), plastic('#15171a'));
  up(cord);
  cord.position.y = 6.35;
  // the outside of the shade (normals outwards) and its inside (normals inwards, lit by the bulb)
  const OUT = [
    [0.365, -0.02],
    [0.34, 0.0],
    [0.1, 0.25],
    [0.07, 0.3],
  ];
  const shade = mk(lathe(OUT, 36), mat({ color: lin('#2f4f4c'), rough: 0.35, metal: 0.2, env: 0.5, coat: 0.6, coatRough: 0.1 }));
  up(shade);
  const innerM = mat({ color: lin('#f3ead8'), rough: 0.6, env: 0.1, emissive: [0, 0, 0] });
  const inner = mk(
    lathe(
      OUT.slice()
        .reverse()
        .map(([r, z]) => [r - 0.012, z - 0.004]),
      36,
    ),
    innerM,
  );
  up(inner);
  inner.userData.noShadow = true;
  const cap = mk(cyl(0.075, 0.1, 16), brass());
  up(cap);
  cap.position.y = 0.33;
  const bulbM = mat({ color: lin('#fff3d6'), rough: 0.3, env: 0.1, emissive: lin('#ffd9a0').map((v) => v * 3.2) });
  const bulb = mk(
    lathe(
      [
        [0.001, -0.1],
        [0.07, -0.06],
        [0.09, 0.0],
        [0.06, 0.07],
        [0.001, 0.1],
      ],
      16,
    ),
    bulbM,
  );
  up(bulb);
  bulb.position.y = 0.1;
  bulb.userData.noShadow = true;
  root.add(cord, shade, inner, cap, bulb);
  root.position.set(...LAMP);
  root.userData = {
    set(k) {
      bulbM.emissive = lin('#ffd9a0').map((v) => v * 3.2 * k);
      innerM.emissive = lin('#ffd9a0').map((v) => v * 1.2 * k);
    },
  };
  return root;
}

// ------------------------------------------------------------------ the phone dock
/** How the phone sits on the dock: bottom edge at height y0, leaning back by th. */
export const SEAT = { th: 0.14, y0: 0.17, z0: 0.04 };
/** A walnut block with a steel back plate and a brass lip. */
export function buildDock() {
  const root = new THREE.Group();
  const { th, y0, z0 } = SEAT;
  const zc = (y) => z0 - (y - y0) * Math.tan(th);
  const base = rslab(1.16, 0.8, 0.1, 0.12, wood('#5a3d2b'));
  flat(base);
  base.position.set(0, 0.05, -0.06);
  const riser = mk(box(0.74, 0.07, 0.3), wood('#4c3324'));
  riser.position.set(0, 0.135, zc(y0) - 0.02);
  const back = rslab(0.84, 1.04, 0.04, 0.07, steel());
  back.position.set(0, y0 + 0.5, zc(y0 + 0.5) - DIM.d / 2 / Math.cos(th) - 0.022);
  back.rotation.x = -th;
  const lip = mk(box(0.7, 0.06, 0.03), brass());
  lip.position.set(0, y0 + 0.012, zc(y0) + DIM.d / 2 + 0.017);
  root.add(base, riser, back, lip);
  return root;
}
/** Put a phone on the dock. */
export function seatPhone(ph) {
  const { th, y0, z0 } = SEAT;
  ph.rotation.set(-th, 0, 0);
  ph.position.set(0, y0 + (DIM.h / 2) * Math.cos(th), z0 - (DIM.h / 2) * Math.sin(th));
  return ph;
}

// ------------------------------------------------------------------ cardboard boxes
export const BOX = { w: 0.56, h: 0.44, d: 0.46 };
/** The pictogram of a label. */
function drawIcon(g, name, x, y, s, ink) {
  g.save();
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = s * 0.085;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (name === 'photo') {
    g.strokeRect(x - s * 0.46, y - s * 0.36, s * 0.92, s * 0.72);
    g.beginPath();
    g.arc(x + s * 0.2, y - s * 0.12, s * 0.09, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(x - s * 0.4, y + s * 0.3);
    g.lineTo(x - s * 0.12, y - s * 0.02);
    g.lineTo(x + s * 0.06, y + s * 0.16);
    g.lineTo(x + s * 0.2, y + s * 0.04);
    g.lineTo(x + s * 0.4, y + s * 0.3);
    g.stroke();
  } else if (name === 'chat') {
    g.beginPath();
    g.moveTo(x - s * 0.44, y - s * 0.32);
    g.lineTo(x + s * 0.44, y - s * 0.32);
    g.lineTo(x + s * 0.44, y + s * 0.16);
    g.lineTo(x - s * 0.1, y + s * 0.16);
    g.lineTo(x - s * 0.32, y + s * 0.38);
    g.lineTo(x - s * 0.32, y + s * 0.16);
    g.lineTo(x - s * 0.44, y + s * 0.16);
    g.closePath();
    g.stroke();
    for (const dx of [-0.2, 0, 0.2]) {
      g.beginPath();
      g.arc(x + dx * s, y - s * 0.08, s * 0.05, 0, TAU);
      g.fill();
    }
  } else if (name === 'cache') {
    for (const dy of [-0.24, 0, 0.24]) {
      g.beginPath();
      g.moveTo(x, y + dy * s - s * 0.17);
      g.lineTo(x + s * 0.44, y + dy * s);
      g.lineTo(x, y + dy * s + s * 0.17);
      g.lineTo(x - s * 0.44, y + dy * s);
      g.closePath();
      g.stroke();
    }
  } else if (name === 'dup') {
    g.strokeRect(x - s * 0.34, y - s * 0.38, s * 0.52, s * 0.64);
    g.fillStyle = '#f6f2e9';
    g.fillRect(x - s * 0.12, y - s * 0.2, s * 0.52, s * 0.64);
    g.strokeRect(x - s * 0.12, y - s * 0.2, s * 0.52, s * 0.64);
    g.beginPath();
    for (const dy of [-0.04, 0.12, 0.28]) {
      g.moveTo(x - s * 0.01, y + dy * s);
      g.lineTo(x + s * 0.29, y + dy * s);
    }
    g.stroke();
  } else if (name === 'system') {
    g.strokeRect(x - s * 0.26, y - s * 0.26, s * 0.52, s * 0.52);
    g.fillRect(x - s * 0.1, y - s * 0.1, s * 0.2, s * 0.2);
    g.beginPath();
    for (const d of [-0.15, 0, 0.15]) {
      g.moveTo(x + d * s, y - s * 0.26);
      g.lineTo(x + d * s, y - s * 0.42);
      g.moveTo(x + d * s, y + s * 0.26);
      g.lineTo(x + d * s, y + s * 0.42);
      g.moveTo(x - s * 0.26, y + d * s);
      g.lineTo(x - s * 0.42, y + d * s);
      g.moveTo(x + s * 0.26, y + d * s);
      g.lineTo(x + s * 0.42, y + d * s);
    }
    g.stroke();
  } else if (name === 'archive') {
    g.strokeRect(x - s * 0.42, y - s * 0.3, s * 0.84, s * 0.6);
    g.beginPath();
    g.moveTo(x - s * 0.42, y - s * 0.1);
    g.lineTo(x + s * 0.42, y - s * 0.1);
    g.moveTo(x - s * 0.1, y + s * 0.04);
    g.lineTo(x + s * 0.1, y + s * 0.04);
    g.stroke();
  }
  g.restore();
}
function labelCanvas(g, w, h, icon, text) {
  g.fillStyle = '#f6f2e9';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d5ccba';
  g.lineWidth = 4;
  g.strokeRect(2, 2, w - 4, h - 4);
  const ink = '#1c1f24';
  if (icon) drawIcon(g, icon, w / 2, h * 0.36, h * 0.56, ink);
  if (text) {
    g.fillStyle = ink;
    let fs = Math.round(h * 0.25);
    g.font = `800 ${fs}px Inter`;
    const tw = g.measureText(text).width;
    if (tw > w * 0.86) {
      fs = Math.floor((fs * w * 0.86) / tw);
      g.font = `800 ${fs}px Inter`;
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h * 0.83);
  }
}
/**
 * A cardboard box with a sticker on its front (+z). o: w, h, d, hex, icon, text, plain (no sticker).
 * userData.lit(k, hex) lights the band under the sticker.
 */
export function buildBox(o = {}) {
  const { w, h, d } = { ...BOX, ...o };
  const root = new THREE.Group();
  const body = mk(box(w, h, d), card(o.hex || '#c59b6a'));
  body.position.y = h / 2;
  const tape = mk(box(0.1, 0.004, d + 0.004), paper('#eadfc6', { rough: 0.55 }));
  tape.position.y = h + 0.002;
  const seam = mk(box(w + 0.004, 0.008, 0.012), paper('#a98256'));
  seam.position.set(0, h - 0.02, d / 2 + 0.001);
  root.add(body, tape, seam);
  const OFF = lin('#2a2d33');
  const bandM = mat({ color: OFF, rough: 0.5, env: 0.15, emissive: [0, 0, 0] });
  if (!o.plain) {
    const lw = w * 0.8;
    const lh = h * 0.74;
    const label = mk(quad(lw, lh), mat({ tex: tex(cv(248, 176, (g, cw, chh) => labelCanvas(g, cw, chh, o.icon, o.text))), rough: 0.72, env: 0.05 }));
    label.position.set(0, h * 0.54, d / 2 + 0.004);
    const band = mk(quad(lw, 0.045), bandM);
    band.position.set(0, h * 0.54 - lh / 2 - 0.035, d / 2 + 0.005);
    root.add(label, band);
  }
  root.userData = {
    lit(k, hex = '#ffd166') {
      const c = lin(hex);
      bandM.emissive = c.map((v) => v * 1.5 * k);
      bandM.color = k > 0.02 ? c.map((v) => v * (0.3 + 0.7 * k)) : OFF;
    },
  };
  root.userData.lit(0);
  return root;
}

// ------------------------------------------------------------------ the six numbered crates
export const CRATE = { w: 0.4, h: 0.4, d: 0.34 };
/** A small numbered crate; userData.lit(k, hex) lights its plinth. The back shows a question mark. */
export function buildCrate(n) {
  const root = new THREE.Group();
  const { w, h, d } = CRATE;
  const body = mk(box(w, h, d), card('#bd9160'));
  body.position.y = h / 2;
  const lid = mk(box(w + 0.024, 0.05, d + 0.024), card('#a87c4e'));
  lid.position.y = h - 0.012;
  const tape = mk(box(0.07, 0.004, d + 0.03), paper('#eadfc6', { rough: 0.55 }));
  tape.position.y = h + 0.015;
  const glyph = (str) =>
    tex(
      cv(128, 128, (g) => {
        g.clearRect(0, 0, 128, 128);
        g.fillStyle = '#2b2118';
        g.font = '800 104px Inter';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(str, 64, 70);
      }),
    );
  const face = mk(quad(0.29, 0.29), mat({ tex: glyph(String(n)), texAlpha: true, rough: 0.7, env: 0.04 }));
  face.position.set(0, h * 0.46, d / 2 + 0.004);
  const back = mk(quad(0.29, 0.29), mat({ tex: glyph('?'), texAlpha: true, rough: 0.7, env: 0.04 }));
  back.rotation.y = Math.PI;
  back.position.set(0, h * 0.46, -d / 2 - 0.004);
  const OFF = lin('#2c2e33');
  const rimM = mat({ color: OFF, rough: 0.45, env: 0.15, emissive: [0, 0, 0] });
  const rim = mk(box(w + 0.04, 0.035, d + 0.04), rimM);
  rim.position.y = 0.0175;
  root.add(body, lid, tape, face, back, rim);
  root.userData = {
    lit(k, hex = '#ffd166') {
      const c = lin(hex);
      rimM.emissive = c.map((v) => v * 1.6 * k);
      rimM.color = k > 0.02 ? c.map((v) => v * (0.3 + 0.7 * k)) : OFF;
    },
  };
  root.userData.lit(0);
  return root;
}

// ------------------------------------------------------------------ the bin and the cache cubes
/** An open bin. */
export function buildBin() {
  const root = new THREE.Group();
  const m = mat({ color: lin('#3d5a57'), rough: 0.5, metal: 0.3, env: 0.35, double: true });
  const body = mk(
    lathe(
      [
        [0.001, 0],
        [0.24, 0],
        [0.31, 0.62],
        [0.285, 0.62],
        [0.225, 0.05],
        [0.001, 0.05],
      ],
      32,
    ),
    m,
  );
  up(body);
  const rim = mk(ring(0.328, 0.272, -0.016, 0.016, 32), mat({ color: lin('#2b3f3d'), rough: 0.4, metal: 0.4, env: 0.4 }));
  up(rim);
  rim.position.y = 0.62;
  root.add(body, rim);
  return root;
}
/** A small cube of cache. */
export function buildCube(hex = '#dfe5ec') {
  return mk(box(0.11, 0.11, 0.11), plastic(hex, { rough: 0.42, env: 0.25 }));
}

// ------------------------------------------------------------------ the photo prints
/** A photo print: the picture is on the +z side. */
export function buildPrint(photo, w = 0.56, h = 0.42) {
  const root = new THREE.Group();
  const slab = mk(box(w, h, 0.012), paper('#fbf8f1', { rough: 0.6 }));
  slab.position.z = -0.0065;
  const q = mk(quad(w - 0.07, h - 0.07), mat({ tex: photo, rough: 0.35, env: 0.2, coat: 0.3, coatRough: 0.12 }));
  q.position.z = 0.0006;
  root.add(slab, q);
  return root;
}

// ------------------------------------------------------------------ the app tiles
function tileCanvas(g, w, h, kind, hex) {
  g.clearRect(0, 0, w, h);
  const r = w * 0.22;
  g.fillStyle = hex;
  g.beginPath();
  g.moveTo(r, 0);
  g.arcTo(w, 0, w, h, r);
  g.arcTo(w, h, 0, h, r);
  g.arcTo(0, h, 0, 0, r);
  g.arcTo(0, 0, w, 0, r);
  g.closePath();
  g.fill();
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, 'rgba(255,255,255,0.22)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0)');
  gr.addColorStop(1, 'rgba(0,0,0,0.18)');
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = '#ffffff';
  g.fillStyle = '#ffffff';
  g.lineWidth = w * 0.055;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const cx = w / 2;
  const cy = h / 2;
  if (kind === 'game') {
    // a gamepad
    g.beginPath();
    g.moveTo(cx - w * 0.2, cy - h * 0.13);
    g.lineTo(cx + w * 0.2, cy - h * 0.13);
    g.quadraticCurveTo(cx + w * 0.36, cy - h * 0.13, cx + w * 0.36, cy + h * 0.02);
    g.lineTo(cx + w * 0.36, cy + h * 0.12);
    g.quadraticCurveTo(cx + w * 0.36, cy + h * 0.22, cx + w * 0.24, cy + h * 0.16);
    g.lineTo(cx + w * 0.12, cy + h * 0.08);
    g.lineTo(cx - w * 0.12, cy + h * 0.08);
    g.lineTo(cx - w * 0.24, cy + h * 0.16);
    g.quadraticCurveTo(cx - w * 0.36, cy + h * 0.22, cx - w * 0.36, cy + h * 0.12);
    g.lineTo(cx - w * 0.36, cy + h * 0.02);
    g.quadraticCurveTo(cx - w * 0.36, cy - h * 0.13, cx - w * 0.2, cy - h * 0.13);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(cx - w * 0.2, cy - h * 0.02);
    g.lineTo(cx - w * 0.1, cy - h * 0.02);
    g.moveTo(cx - w * 0.15, cy - h * 0.07);
    g.lineTo(cx - w * 0.15, cy + h * 0.03);
    g.stroke();
    g.beginPath();
    g.arc(cx + w * 0.12, cy - h * 0.05, w * 0.03, 0, TAU);
    g.arc(cx + w * 0.2, cy + h * 0.01, w * 0.03, 0, TAU);
    g.fill();
  } else if (kind === 'bag') {
    g.strokeRect(cx - w * 0.24, cy - h * 0.08, w * 0.48, h * 0.34);
    g.beginPath();
    g.arc(cx, cy - h * 0.08, w * 0.13, Math.PI, 0);
    g.stroke();
  } else {
    g.strokeRect(cx - w * 0.28, cy - h * 0.17, w * 0.56, h * 0.38);
    g.beginPath();
    g.arc(cx, cy + h * 0.02, w * 0.11, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(cx + w * 0.16, cy - h * 0.08, w * 0.03, 0, TAU);
    g.fill();
  }
}
/** An app tile that stands on its edge; o: s (size), kind ('game' | 'bag' | 'camera'), hex. */
export function buildTile(o = {}) {
  const s = o.s || 0.62;
  const root = new THREE.Group();
  const slab = rslab(s, s, 0.07, s * 0.22, plastic('#15171b', { rough: 0.35, env: 0.4 }));
  slab.position.y = s / 2;
  const face = mk(quad(s * 0.96, s * 0.96), mat({ tex: tex(cv(256, 256, (g, w, h) => tileCanvas(g, w, h, o.kind, o.hex || '#5ad1c8'))), texAlpha: true, rough: 0.3, env: 0.3, coat: 0.5, coatRough: 0.08, glow: 0.12 }));
  face.position.set(0, s / 2, 0.0365);
  root.add(slab, face);
  return root;
}

// ------------------------------------------------------------------ the cloud
/** A matte white cloud of five ellipsoids. */
export function buildCloud() {
  const root = new THREE.Group();
  const m = mat({ color: lin('#eef1f4'), rough: 0.9, env: 0.05, emissive: lin('#cfd8e3').map((v) => v * 0.1) });
  const parts = [];
  for (const [x, y, r, l] of [
    [-0.44, -0.02, 0.24, 0.28],
    [-0.14, 0.1, 0.34, 0.34],
    [0.24, 0.05, 0.3, 0.32],
    [0.52, -0.05, 0.2, 0.24],
    [0.05, -0.1, 0.3, 0.34],
  ])
    parts.push([ellipsoid(r, l, 18, 12), M4(x, y, 0)]);
  const mesh = mk(merged(parts), m);
  mesh.userData.noShadow = true;
  root.add(mesh);
  return root;
}

// ------------------------------------------------------------------ the storage gauge
/** A glass tube with a column that rises; userData.set(k, hex) sets the level (0..1) and its colour. */
export function buildGauge() {
  const root = new THREE.Group();
  const base = mk(cyl(0.21, 0.06, 28), steel());
  up(base);
  base.position.y = 0.03;
  const foot = mk(cyl(0.13, 0.05, 24), brass());
  up(foot);
  foot.position.y = 0.085;
  const cap = mk(cyl(0.118, 0.05, 24), brass());
  up(cap);
  cap.position.y = 1.265;
  const tube = mk(cyl(0.1, 1.16, 28), glass());
  up(tube);
  tube.position.y = 0.66;
  tube.userData.noShadow = true;
  const fillM = mat({ color: lin('#7fd1a8'), rough: 0.4, env: 0.2, emissive: lin('#7fd1a8').map((v) => v * 0.5) });
  const geo = cyl(0.076, 1.12, 20);
  geo.translate(0, 0, 0.56);
  const fill = mk(geo, fillM);
  up(fill);
  fill.position.y = 0.1;
  root.add(base, foot, cap, tube, fill);
  root.userData = {
    set(k, hex = '#7fd1a8') {
      const c = lin(hex);
      fill.scale.z = Math.max(0.001, k);
      fillM.color = c;
      fillM.emissive = c.map((v) => v * 0.55);
    },
  };
  root.userData.set(0.5);
  return root;
}

// ------------------------------------------------------------------ the desk calendar
function calCanvas(g, w, h) {
  g.fillStyle = '#f6f2e9';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#2f4f4c';
  g.fillRect(0, 0, w, 78);
  g.fillStyle = '#ffffff';
  g.font = '800 44px Inter';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('DESEMBER', w / 2, 41);
  const days = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];
  const cw = (w - 40) / 7;
  g.font = '700 17px Inter';
  g.fillStyle = '#8a8377';
  days.forEach((d, i) => g.fillText(d, 20 + cw * (i + 0.5), 102));
  // 1 December 2026 is a Tuesday
  for (let d = 1; d <= 31; d++) {
    const i = d; // Monday-based index of the day
    const col = i % 7;
    const row = Math.floor(i / 7);
    const x = 20 + cw * (col + 0.5);
    const y = 150 + row * 56;
    if (d === 1) {
      g.strokeStyle = '#d9483b';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(x, y, 24, 0, TAU);
      g.stroke();
      g.fillStyle = '#d9483b';
    } else g.fillStyle = '#2a2d33';
    g.font = '700 26px Inter';
    g.fillText(String(d), x, y + 1);
  }
}
/** A tent calendar: December, with the first day circled. */
export function buildCalendar() {
  const root = new THREE.Group();
  const leaf = (lean, z) => {
    const grp = new THREE.Group();
    const s = mk(box(0.92, 0.72, 0.014), paper('#f6f2e9'));
    s.position.y = 0.36;
    grp.add(s);
    grp.position.z = z;
    grp.rotation.x = -lean;
    return grp;
  };
  const lean = Math.atan(0.2 / 0.7);
  const front = leaf(lean, 0.2);
  const rear = leaf(-lean, -0.2);
  const q = mk(quad(0.9, 0.7), mat({ tex: tex(cv(540, 420, calCanvas)), rough: 0.72, env: 0.05 }));
  q.position.set(0, 0.36, 0.0085);
  front.add(q);
  const rings = [];
  for (let i = 0; i < 9; i++) rings.push([ring(0.034, 0.024, -0.012, 0.012, 12), M4(-0.36 + i * 0.09, 0.705, 0, 0, Math.PI / 2, 0)]);
  root.add(front, rear, mk(merged(rings), steel()));
  return root;
}

// ------------------------------------------------------------------ the folder of downloads
/** A manila folder lying on the bench; userData.sheets are the old files inside. */
export function buildFolder() {
  const root = new THREE.Group();
  const m = paper('#d6b06a', { rough: 0.7 });
  const back = mk(box(0.9, 0.02, 0.62), m);
  back.position.y = 0.012;
  const tab = mk(box(0.32, 0.02, 0.1), m);
  tab.position.set(-0.26, 0.012, -0.35);
  const front = mk(box(0.9, 0.02, 0.62), m);
  front.position.set(0, 0.1, 0.02);
  front.rotation.x = -0.13;
  const label = mk(quad(0.5, 0.16), mat({ tex: tex(cv(300, 96, (g, w, h) => labelCanvas(g, w, h, null, 'UNDUHAN'))), rough: 0.72, env: 0.05 }));
  label.rotation.x = -Math.PI / 2 - 0.13;
  label.position.set(0, 0.127, 0.118);
  const sheets = [];
  for (let i = 0; i < 3; i++) {
    const s = mk(box(0.78, 0.006, 0.54), paper('#fbfaf6', { rough: 0.7 }));
    s.position.set((i - 1) * 0.03, 0.035 + i * 0.012, 0.0);
    s.rotation.y = (i - 1) * 0.06;
    sheets.push(s);
  }
  root.add(back, tab, sheets[0], sheets[1], sheets[2], front, label);
  root.userData = { sheets };
  return root;
}

// ------------------------------------------------------------------ the file cards
function fileCanvas(g, w, h, big, size, hex) {
  g.fillStyle = '#f6f2e9';
  g.fillRect(0, 0, w, h);
  // the page with a folded corner
  const x0 = w * 0.14;
  const y0 = h * 0.07;
  const pw = w * 0.72;
  const ph = h * 0.86;
  const f = w * 0.16;
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#2a2d33';
  g.lineWidth = 6;
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x0 + pw - f, y0);
  g.lineTo(x0 + pw, y0 + f);
  g.lineTo(x0 + pw, y0 + ph);
  g.lineTo(x0, y0 + ph);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(x0 + pw - f, y0);
  g.lineTo(x0 + pw - f, y0 + f);
  g.lineTo(x0 + pw, y0 + f);
  g.closePath();
  g.fillStyle = hex;
  g.fill();
  g.stroke();
  // a play triangle
  g.fillStyle = hex;
  g.beginPath();
  g.moveTo(w / 2 - w * 0.07, y0 + ph * 0.2);
  g.lineTo(w / 2 + w * 0.09, y0 + ph * 0.29);
  g.lineTo(w / 2 - w * 0.07, y0 + ph * 0.38);
  g.closePath();
  g.fill();
  g.fillStyle = '#1c1f24';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${Math.round(w * 0.24)}px Inter`;
  g.fillText(big, w / 2, y0 + ph * 0.55);
  g.font = '700 22px Inter';
  g.fillStyle = '#6f6a60';
  g.fillText('1 menit', w / 2, y0 + ph * 0.72);
  // ≈ size
  g.font = '800 34px Inter';
  g.fillStyle = '#1c1f24';
  const tw = g.measureText(size).width;
  const aw = 34 * 0.62;
  const x = w / 2 - (aw + 8 + tw) / 2;
  approxSign(g, x, y0 + ph * 0.86, 34, '#1c1f24');
  g.textAlign = 'left';
  g.fillText(size, x + aw + 8, y0 + ph * 0.86 + 1);
}
/** A standing card with a video file: big = '4K' | '1080p', size = '350 MB'. userData.lit(k, hex). */
export function buildFileCard(big, size, hex) {
  const root = new THREE.Group();
  const lean = 0.22;
  const card = new THREE.Group();
  card.rotation.x = -lean;
  root.add(card);
  const slab = rslab(0.78, 1.04, 0.03, 0.03, paper('#f6f2e9'));
  slab.position.y = 0.54;
  card.add(slab);
  const q = mk(quad(0.74, 1.0), mat({ tex: tex(cv(370, 500, (g, w, h) => fileCanvas(g, w, h, big, size, hex))), rough: 0.6, env: 0.08 }));
  q.position.set(0, 0.54, 0.0165);
  card.add(q);
  const OFF = lin('#2a2d33');
  const bandM = mat({ color: OFF, rough: 0.5, env: 0.15, emissive: [0, 0, 0] });
  const band = mk(box(0.8, 0.05, 0.05), bandM);
  band.position.set(0, 1.06, 0);
  card.add(band);
  const foot = mk(box(0.5, 0.03, 0.34), steel());
  foot.position.set(0, 0.015, -0.1);
  root.add(foot, mk(merged([seg([0, 0.02, -0.24], [0, 0.72 * Math.cos(lean), -0.72 * Math.sin(lean) - 0.03], 0.016, 6)]), steel()));
  root.userData = {
    lit(k, hex = '#ffd166') {
      const c = lin(hex);
      bandM.emissive = c.map((v) => v * 1.5 * k);
      bandM.color = k > 0.02 ? c.map((v) => v * (0.3 + 0.7 * k)) : OFF;
    },
  };
  root.userData.lit(0);
  return root;
}

// ------------------------------------------------------------------ the service sign
/** A tent sign of the service centre. */
export function buildServiceSign() {
  const root = new THREE.Group();
  const lean = Math.atan(0.18 / 0.62);
  const leaf = (lz, l) => {
    const grp = new THREE.Group();
    const s = mk(box(1.0, 0.66, 0.016), paper('#f6f2e9'));
    s.position.y = 0.33;
    grp.add(s);
    grp.position.z = lz;
    grp.rotation.x = -l;
    return grp;
  };
  const front = leaf(0.18, lean);
  const rear = leaf(-0.18, -lean);
  const q = mk(
    quad(0.98, 0.64),
    mat({
      tex: tex(
        cv(490, 320, (g, w, h) => {
          g.fillStyle = '#f6f2e9';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#161a22';
          g.fillRect(0, 0, w, 88);
          g.fillStyle = '#ffffff';
          g.font = '800 42px Inter';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('SERVIS RESMI', w / 2, 46);
          // wrench
          g.strokeStyle = '#d9483b';
          g.lineCap = 'round';
          g.lineWidth = 22;
          g.beginPath();
          g.moveTo(w / 2 - 46, 250);
          g.lineTo(w / 2 + 20, 168);
          g.stroke();
          g.fillStyle = '#d9483b';
          g.beginPath();
          g.arc(w / 2 + 40, 144, 38, 0, TAU);
          g.fill();
          g.fillStyle = '#f6f2e9';
          g.beginPath();
          g.moveTo(w / 2 + 40, 144);
          g.arc(w / 2 + 40, 144, 40, -1.15, -0.1);
          g.closePath();
          g.fill();
          g.fillStyle = '#3b4250';
          g.font = '700 24px Inter';
          g.fillText('Pemeriksaan penyimpanan', w / 2, 296);
        }),
      ),
      rough: 0.6,
      env: 0.08,
    }),
  );
  q.position.set(0, 0.33, 0.0095);
  front.add(q);
  root.add(front, rear);
  return root;
}

// ------------------------------------------------------------------ fingertip
/** A fingertip: the tip is at the origin, the finger extends along -z (after the half turn inside). */
export function buildFinger() {
  const root = new THREE.Group();
  const skin = mat({ color: lin('#e8b99b'), rough: 0.56, env: 0.14, bump: { k: 500, a: 0.02 } });
  const prof = [
    [0.001, 0],
    [0.045, 0.012],
    [0.075, 0.05],
    [0.088, 0.12],
    [0.09, 0.72],
    [0.084, 0.9],
    [0.062, 1.02],
    [0.03, 1.09],
    [0.001, 1.11],
  ];
  const m = mk(lathe(prof, 18), skin);
  m.rotation.y = Math.PI;
  root.add(m);
  const rad = (z) => {
    for (let i = 1; i < prof.length; i++) if (z <= prof[i][1]) return lerp(prof[i - 1][0], prof[i][0], (z - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1]));
    return prof[prof.length - 1][0];
  };
  const ni = 8;
  const nj = 6;
  const pos = [];
  const nor = [];
  const uvs = [];
  const P = [];
  for (let j = 0; j <= nj; j++)
    for (let i = 0; i <= ni; i++) {
      const a = lerp(-0.9, 0.9, i / ni);
      const z = lerp(0.02 + 0.035 * (a / 0.9) ** 2, 0.155, j / nj);
      const r = rad(z) + 0.004;
      P.push({ p: [Math.sin(a) * r, Math.cos(a) * r, z], n: [Math.sin(a), Math.cos(a), 0], uv: [i / ni, j / nj] });
    }
  const at = (i, j) => P[j * (ni + 1) + i];
  for (let j = 0; j < nj; j++)
    for (let i = 0; i < ni; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j), at(i + 1, j + 1), at(i, j + 1)];
      for (const v of q) {
        pos.push(v.p[0], v.p[1], v.p[2]);
        nor.push(v.n[0], v.n[1], v.n[2]);
        uvs.push(v.uv[0], v.uv[1]);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  const nail = mk(g, mat({ color: lin('#f8e3d9'), rough: 0.24, env: 0.35, coat: 0.7, coatRough: 0.08, double: true }));
  nail.rotation.y = Math.PI;
  root.add(nail);
  return root;
}
