// stage.js — the props of the home desk of "WiFi HP Tidak Bisa Connect? 6 Penyebab dan Cara Mengatasinya":
// the panelled wall, the floating shelf with its books and plant, the desk lamp, the phone stand,
// the WiFi router with its antennas, LEDs, signal waves and power plug, the signal meter, the six
// cause plaques, the six numbered tokens, the brick wall, the frequency cards, the VPN shield, the
// data safe, the password cards, the desk calendar, the service sign, the antenna board and the
// fingertip. Everything is built in code; no image files.
// Local frame: x right, y up, +z towards the viewer; y = 0 is the desk top.
import { THREE, box, lathe, quad, cyl, ring, extrude, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rslab, flat, up } from './props.js';
import { DIM, roundPoly } from './models.js';
import { TAU, mk, cv, seeded, merged, M4, seg, q4, brushedGrain } from './geo.js';

const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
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
/** Wood. */
export const wood = (hex = '#5a3d2b', o = {}) => mat({ color: lin(hex), rough: 0.7, env: 0.02, spec: 0.12, bump: null, ...o });
/** Glazed ceramic. */
export const ceramic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.32, env: 0.35, coat: 0.5, coatRough: 0.08, ...o });
/** Ellipsoid of revolution around z (radius r, half length l along z). */
const ellipsoid = (r, l, seg = 12, rows = 8) =>
  lathe(
    Array.from({ length: rows + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / rows) * Math.PI;
      return [r * Math.cos(a), l * Math.sin(a)];
    }),
    seg,
  );
const rrect = (g, x, y, w, h, r) => {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

// ------------------------------------------------------------------ pictograms
/**
 * A line pictogram centred on (x, y), s = its size. Names: wifi, wifioff, key, signal, router, eye,
 * gear, laptop, tv, phone, shield, lock, download, antenna, plane, check, bang, wave, power, reset, search.
 */
export function drawIcon(g, name, x, y, s, ink) {
  g.save();
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineWidth = s * 0.085;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const line = (pts) => {
    g.beginPath();
    pts.forEach(([px, py], i) => (i ? g.lineTo(x + px * s, y + py * s) : g.moveTo(x + px * s, y + py * s)));
    g.stroke();
  };
  const dot = (px, py, r) => {
    g.beginPath();
    g.arc(x + px * s, y + py * s, r * s, 0, TAU);
    g.fill();
  };
  if (name === 'wifi' || name === 'wifioff') {
    for (const r of [0.26, 0.46, 0.66]) {
      g.beginPath();
      g.arc(x, y + s * 0.3, r * s, -Math.PI * 0.76, -Math.PI * 0.24);
      g.stroke();
    }
    dot(0, 0.3, 0.065);
    if (name === 'wifioff') line([[-0.36, -0.36], [0.36, 0.38]]);
  } else if (name === 'key') {
    g.beginPath();
    g.arc(x - s * 0.22, y, s * 0.17, 0, TAU);
    g.stroke();
    line([[-0.05, 0], [0.42, 0]]);
    line([[0.24, 0], [0.24, 0.17]]);
    line([[0.4, 0], [0.4, 0.14]]);
  } else if (name === 'signal') {
    for (let i = 0; i < 4; i++) {
      const h = 0.16 + i * 0.15;
      g.fillRect(x - s * 0.4 + i * s * 0.23, y + s * 0.36 - h * s, s * 0.14, h * s);
    }
  } else if (name === 'router') {
    rrect(g, x - s * 0.42, y + s * 0.02, s * 0.84, s * 0.3, s * 0.08);
    g.stroke();
    line([[-0.22, 0.02], [-0.32, -0.36]]);
    line([[0.22, 0.02], [0.32, -0.36]]);
    for (const dx of [-0.2, 0, 0.2]) dot(dx, 0.17, 0.045);
  } else if (name === 'eye') {
    g.beginPath();
    g.moveTo(x - s * 0.42, y);
    g.quadraticCurveTo(x, y - s * 0.44, x + s * 0.42, y);
    g.quadraticCurveTo(x, y + s * 0.44, x - s * 0.42, y);
    g.stroke();
    dot(0, 0, 0.12);
  } else if (name === 'gear') {
    g.beginPath();
    const step = TAU / 8;
    for (let k = 0; k < 8; k++) {
      const a = k * step;
      for (const [r, da] of [
        [0.3, -0.24],
        [0.42, -0.13],
        [0.42, 0.13],
        [0.3, 0.24],
      ]) {
        const px = x + Math.cos(a + da * step) * r * s;
        const py = y + Math.sin(a + da * step) * r * s;
        if (k === 0 && r === 0.3 && da < 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
    }
    g.closePath();
    g.stroke();
    g.beginPath();
    g.arc(x, y, s * 0.12, 0, TAU);
    g.stroke();
  } else if (name === 'laptop') {
    rrect(g, x - s * 0.32, y - s * 0.3, s * 0.64, s * 0.44, s * 0.05);
    g.stroke();
    line([[-0.46, 0.32], [0.46, 0.32]]);
  } else if (name === 'tv') {
    rrect(g, x - s * 0.4, y - s * 0.32, s * 0.8, s * 0.52, s * 0.06);
    g.stroke();
    line([[-0.16, 0.38], [0.16, 0.38]]);
  } else if (name === 'phone') {
    rrect(g, x - s * 0.21, y - s * 0.42, s * 0.42, s * 0.84, s * 0.08);
    g.stroke();
    line([[-0.06, 0.28], [0.06, 0.28]]);
  } else if (name === 'shield') {
    g.beginPath();
    g.moveTo(x, y - s * 0.42);
    g.lineTo(x + s * 0.34, y - s * 0.28);
    g.lineTo(x + s * 0.34, y + s * 0.02);
    g.quadraticCurveTo(x + s * 0.3, y + s * 0.3, x, y + s * 0.44);
    g.quadraticCurveTo(x - s * 0.3, y + s * 0.3, x - s * 0.34, y + s * 0.02);
    g.lineTo(x - s * 0.34, y - s * 0.28);
    g.closePath();
    g.stroke();
    line([[-0.14, 0.0], [-0.03, 0.12], [0.16, -0.12]]);
  } else if (name === 'lock') {
    rrect(g, x - s * 0.28, y - s * 0.04, s * 0.56, s * 0.42, s * 0.07);
    g.stroke();
    g.beginPath();
    g.arc(x, y - s * 0.04, s * 0.18, Math.PI, 0);
    g.stroke();
  } else if (name === 'download') {
    line([[0, -0.4], [0, 0.14]]);
    line([[-0.18, -0.04], [0, 0.16], [0.18, -0.04]]);
    line([[-0.36, 0.2], [-0.36, 0.4], [0.36, 0.4], [0.36, 0.2]]);
  } else if (name === 'antenna') {
    line([[0, 0.42], [0, -0.12]]);
    dot(0, -0.14, 0.07);
    for (const r of [0.22, 0.38]) {
      g.beginPath();
      g.arc(x, y - s * 0.14, r * s, -0.95, -0.2);
      g.stroke();
      g.beginPath();
      g.arc(x, y - s * 0.14, r * s, Math.PI + 0.2, Math.PI + 0.95);
      g.stroke();
    }
  } else if (name === 'plane') {
    line([[0, 0.42], [0, -0.38]]);
    g.beginPath();
    for (const [px, py] of [
      [0, -0.1],
      [-0.42, 0.14],
      [-0.42, 0.25],
      [0, 0.07],
      [0.42, 0.25],
      [0.42, 0.14],
    ])
      g.lineTo(x + px * s, y + py * s);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x - s * 0.17, y + s * 0.4);
    g.lineTo(x, y + s * 0.3);
    g.lineTo(x + s * 0.17, y + s * 0.4);
    g.stroke();
  } else if (name === 'check') {
    line([[-0.3, 0.02], [-0.08, 0.24], [0.32, -0.22]]);
  } else if (name === 'bang') {
    line([[0, -0.34], [0, 0.08]]);
    dot(0, 0.3, 0.06);
  } else if (name === 'wave') {
    for (const r of [0.2, 0.38]) {
      g.beginPath();
      g.arc(x - s * 0.26, y + s * 0.26, r * s, -Math.PI / 2, 0);
      g.stroke();
    }
    dot(-0.26, 0.26, 0.07);
  } else if (name === 'power') {
    g.beginPath();
    g.arc(x, y + s * 0.04, s * 0.32, -Math.PI * 0.3, Math.PI * 1.3);
    g.stroke();
    line([[0, -0.42], [0, -0.02]]);
  } else if (name === 'reset') {
    g.beginPath();
    g.arc(x, y, s * 0.32, -Math.PI * 0.35, Math.PI * 1.25);
    g.stroke();
    line([[0.02, -0.42], [0.16, -0.24], [-0.1, -0.2]]);
  } else if (name === 'search') {
    g.beginPath();
    g.arc(x - s * 0.08, y - s * 0.08, s * 0.26, 0, TAU);
    g.stroke();
    line([[0.12, 0.12], [0.38, 0.38]]);
  }
  g.restore();
}
/** The face of a plaque: a pictogram above a caption. */
function labelCanvas(g, w, h, icon, text, bg = '#1c2028', ink = '#f3ede0') {
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  if (icon) drawIcon(g, icon, w / 2, h * 0.36, h * 0.56, ink);
  if (text) {
    g.fillStyle = ink;
    let fs = Math.round(h * 0.25);
    g.font = `800 ${fs}px Inter`;
    const tw = g.measureText(text).width;
    if (tw > w * 0.88) {
      fs = Math.floor((fs * w * 0.88) / tw);
      g.font = `800 ${fs}px Inter`;
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h * 0.83);
  }
}
const glyphTex = (str, col = '#f4efe4') =>
  tex(
    cv(256, 256, (g) => {
      g.clearRect(0, 0, 256, 256);
      g.fillStyle = col;
      g.font = '800 190px Inter';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(str, 128, 138);
    }),
  );
/** A band that lights up in a colour. */
function litBand(w, h, d) {
  const OFF = lin('#2a2d33');
  const m = mat({ color: OFF, rough: 0.5, env: 0.15, emissive: [0, 0, 0] });
  const mesh = mk(box(w, h, d), m);
  return {
    mesh,
    lit(k, hex = '#ffd166') {
      const c = lin(hex);
      m.emissive = c.map((v) => v * 1.5 * k);
      m.color = k > 0.02 ? c.map((v) => v * (0.3 + 0.7 * k)) : OFF;
    },
  };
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
    const rnd = seeded(23);
    // painted panelling: deep blue-green with soft mottling
    g.fillStyle = '#3d5863';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2400; i++) {
      const r = 20 + rnd() * 120;
      g.fillStyle = rnd() > 0.5 ? `rgba(235,250,255,${0.01 + rnd() * 0.018})` : `rgba(12,26,32,${0.012 + rnd() * 0.024})`;
      g.beginPath();
      g.arc(rnd() * W, rnd() * H, r, 0, TAU);
      g.fill();
    }
    // faint vertical brush marks
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.012 + rnd() * 0.02})` : `rgba(0,0,0,${0.015 + rnd() * 0.03})`;
      g.fillRect(x, y, 1.5 + rnd() * 2, 40 + rnd() * 200);
    }
    // the grooves of the panels every 1.2 units
    for (let x = -8.4; x <= 8.4; x += 1.2) {
      g.fillStyle = 'rgba(10,22,28,0.5)';
      g.fillRect(X(x) - 2.5, 0, 5, H);
      g.fillStyle = 'rgba(220,240,245,0.16)';
      g.fillRect(X(x) + 2.5, 0, 2.5, H);
    }
    // the cream picture rail
    const yr = Y(4.9);
    g.fillStyle = '#e9e2d2';
    g.fillRect(0, yr - 9, W, 18);
    g.fillStyle = 'rgba(10,22,28,0.35)';
    g.fillRect(0, yr + 9, W, 7);
    // the pool of the desk lamp (it stands on the left) and the fall-off to the right and to the top
    const pool = g.createRadialGradient(X(-1.1), Y(2.3), 20, X(-1.1), Y(2.3), W * 0.28);
    pool.addColorStop(0, 'rgba(255,238,206,0.4)');
    pool.addColorStop(0.5, 'rgba(255,232,200,0.12)');
    pool.addColorStop(1, 'rgba(255,232,200,0)');
    g.fillStyle = pool;
    g.fillRect(0, 0, W, H);
    const sh = g.createLinearGradient(0, 0, W, 0);
    sh.addColorStop(0.45, 'rgba(10,18,24,0)');
    sh.addColorStop(1, 'rgba(10,18,24,0.5)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
    const top = g.createLinearGradient(0, 0, 0, H * 0.42);
    top.addColorStop(0, 'rgba(8,16,22,0.5)');
    top.addColorStop(1, 'rgba(8,16,22,0)');
    g.fillStyle = top;
    g.fillRect(0, 0, W, H * 0.42);
  });
}
/** The wall behind the desk: one quad with a painted texture. */
export function buildWall() {
  const { x0, x1, y1, z } = WALL;
  if (!WALL_TEX) WALL_TEX = tex(wallCanvas());
  const m = mat({ tex: WALL_TEX, tint: true, rough: 0.9, env: 0.03 });
  const mesh = mk(q4([x0, 0, z], [x1, 0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1]), m);
  mesh.userData.noReflect = true;
  return mesh;
}

// ------------------------------------------------------------------ the shelf
export const SHELF = { x0: -2.5, x1: 2.5, y: 2.45, z0: -3.38, z1: -2.74 };
/** A floating oak shelf with books, a small stack and a plant. */
export function buildShelf() {
  const root = new THREE.Group();
  const { x0, x1, y, z0, z1 } = SHELF;
  const board = mk(box(x1 - x0, 0.07, z1 - z0), wood('#b88a5a'));
  board.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  root.add(board);
  for (const x of [-1.8, 1.8]) {
    root.add(mk(merged([seg([x, y - 0.035, z1 - 0.08], [x, y - 0.44, z0 + 0.03], 0.018, 8)]), brass()));
    const plate = mk(box(0.05, 0.44, 0.02), brass());
    plate.position.set(x, y - 0.22, z0 + 0.012);
    root.add(plate);
  }
  const rnd = seeded(5);
  const COLS = ['#c8553d', '#e9c46a', '#2a9d8f', '#264653', '#e76f51', '#8ab17d', '#f4a261', '#5b6c8f', '#b56576'];
  let x = -2.2;
  for (let i = 0; i < 9; i++) {
    const w = 0.09 + rnd() * 0.07;
    const h = 0.48 + rnd() * 0.26;
    const d = 0.4 + rnd() * 0.1;
    const b = mk(box(w, h, d), paper(COLS[i % COLS.length], { rough: 0.7 }));
    const lean = i === 8 ? 0.24 : 0;
    b.position.set(x + w / 2 + (lean ? 0.07 : 0), y + 0.035 + h / 2 - (lean ? 0.01 : 0), z0 + 0.1 + d / 2);
    b.rotation.z = -lean;
    root.add(b);
    x += w + 0.012 + (lean ? 0.1 : 0);
  }
  // two books lying flat
  [
    [0.6, 0.1, '#5b6c8f', 0.12],
    [0.52, 0.08, '#e9c46a', -0.2],
  ].forEach(([w, h, hex, rot], i) => {
    const b = mk(box(w, h, 0.42), paper(hex, { rough: 0.7 }));
    b.position.set(0.55, y + 0.035 + 0.05 + i * 0.1, z0 + 0.32);
    b.rotation.y = rot;
    root.add(b);
  });
  // the plant
  const px = 1.6;
  const pz = z0 + 0.34;
  const pot = mk(
    lathe(
      [
        [0.001, 0],
        [0.15, 0],
        [0.2, 0.3],
        [0.175, 0.3],
        [0.15, 0.05],
        [0.001, 0.05],
      ],
      28,
    ),
    ceramic('#c9714b', { coat: 0.1, rough: 0.7 }),
  );
  up(pot);
  pot.position.set(px, y + 0.035, pz);
  const soil = mk(cyl(0.172, 0.01, 20), paper('#3a2a20'));
  up(soil);
  soil.position.set(px, y + 0.035 + 0.27, pz);
  const leafGeo = ellipsoid(0.075, 0.4, 10, 8);
  leafGeo.scale(0.26, 1, 1);
  const parts = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + rnd() * 0.5;
    const lean = 0.1 + rnd() * 0.32;
    const m = new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeRotationX(-Math.PI / 2 + lean));
    const ax = [Math.sin(lean) * Math.sin(a), Math.cos(lean), Math.sin(lean) * Math.cos(a)];
    m.setPosition(px + Math.sin(a) * 0.05 + ax[0] * 0.36, y + 0.035 + 0.27 + ax[1] * 0.36, pz + Math.cos(a) * 0.05 + ax[2] * 0.36);
    parts.push([leafGeo, m]);
  }
  root.add(pot, soil, mk(merged(parts), mat({ color: lin('#3d7a4c'), rough: 0.5, env: 0.2, double: true })));
  return root;
}

// ------------------------------------------------------------------ the desk lamp
export const LAMP = [-1.7, 2.95, -0.2];
/** A desk lamp with a mustard shade; the bulb sits at LAMP. */
export function buildLamp() {
  const root = new THREE.Group();
  const BASE = [-2.1, 0, -1.05];
  const dark = steel({ color: lin('#22262c') });
  const base = mk(cyl(0.3, 0.05, 36), dark);
  up(base);
  base.position.set(BASE[0], 0.025, BASE[2]);
  const dir = new THREE.Vector3(0.35 - LAMP[0], 0.5 - LAMP[1], 0.55 - LAMP[2]).normalize();
  const top = [LAMP[0] - dir.x * 0.3, LAMP[1] - dir.y * 0.3, LAMP[2] - dir.z * 0.3];
  const elbow = [BASE[0] - 0.3, 1.8, BASE[2]];
  root.add(mk(merged([seg([BASE[0], 0.05, BASE[2]], elbow, 0.028, 10), seg(elbow, top, 0.028, 10)]), dark));
  const joint = mk(cyl(0.06, 0.1, 20), brass());
  joint.rotation.y = Math.PI / 2;
  joint.position.set(...elbow);
  const H = new THREE.Group();
  const OUT = [
    [0.34, 0.0],
    [0.32, 0.03],
    [0.1, 0.27],
    [0.07, 0.31],
  ];
  const shade = mk(lathe(OUT, 36), mat({ color: lin('#d9a441'), rough: 0.35, metal: 0.3, env: 0.5, coat: 0.5, coatRough: 0.1 }));
  up(shade);
  const innerM = mat({ color: lin('#f6edd9'), rough: 0.6, env: 0.1, emissive: lin('#ffd9a0').map((v) => v * 0.9) });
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
  const bulbM = mat({ color: lin('#fff3d6'), rough: 0.3, env: 0.1, emissive: lin('#ffd9a0').map((v) => v * 3.0) });
  const bulb = mk(
    lathe(
      [
        [0.001, -0.09],
        [0.06, -0.05],
        [0.08, 0.0],
        [0.05, 0.06],
        [0.001, 0.09],
      ],
      16,
    ),
    bulbM,
  );
  up(bulb);
  bulb.position.y = 0.1;
  bulb.userData.noShadow = true;
  H.add(shade, inner, bulb);
  H.position.set(...LAMP);
  H.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
  root.add(base, joint, H);
  return root;
}

// ------------------------------------------------------------------ the phone stand
/** How the phone sits on the stand: bottom edge at height y0, leaning back by th. */
export const SEAT = { th: 0.14, y0: 0.17, z0: 0.04 };
/** An aluminium easel: a base plate, a back plate and a brass lip. */
export function buildStand() {
  const root = new THREE.Group();
  const { th, y0, z0 } = SEAT;
  const zc = (y) => z0 - (y - y0) * Math.tan(th);
  const alu = steel({ color: lin('#b4bac3'), rough: 0.34, env: 0.7 });
  const base = rslab(1.0, 0.76, 0.05, 0.1, alu);
  flat(base);
  base.position.set(0, 0.025, -0.05);
  const back = rslab(0.8, 1.3, 0.03, 0.07, alu);
  back.position.set(0, y0 + 0.62, zc(y0 + 0.62) - DIM.d / 2 / Math.cos(th) - 0.017);
  back.rotation.x = -th;
  const lip = mk(box(0.66, 0.05, 0.05), brass());
  lip.position.set(0, y0 + 0.008, zc(y0) + DIM.d / 2 + 0.027);
  const strut = mk(merged([seg([0, 0.05, -0.36], [0, y0 + 0.9, zc(y0 + 0.9) - DIM.d / 2 - 0.03], 0.02, 8)]), alu);
  root.add(base, back, lip, strut);
  return root;
}
/** Put a phone on the stand. */
export function seatPhone(ph) {
  const { th, y0, z0 } = SEAT;
  ph.rotation.set(-th, 0, 0);
  ph.position.set(0, y0 + (DIM.h / 2) * Math.cos(th), z0 - (DIM.h / 2) * Math.sin(th));
  return ph;
}

// ------------------------------------------------------------------ the router
export const ROUTER = { w: 1.04, h: 0.2, d: 0.62 };
const ventCanvas = (g, w, h) => {
  g.fillStyle = '#dfe3e7';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#343941';
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 16; c++) {
      rrect(g, 20 + c * 30, 22 + r * 42, 20, 14, 7);
      g.fill();
    }
};
/** Outline of an arc band (outer radius r, width t) between the angles a0 and a1. */
function arcOutline(r, t, a0, a1, n = 22) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  for (let i = n; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([(r - t) * Math.cos(a), (r - t) * Math.sin(a)]);
  }
  return out;
}
/**
 * The power plug with its cable; the tip is at the origin and the cable runs off to the left, to
 * the wall. userData.pull(d, drop) re-poses the cable when the plug is pulled out by d and lowered
 * by drop (its far end stays where it is).
 */
function buildPlug(y0) {
  const root = new THREE.Group();
  const black = plastic('#17191d', { rough: 0.45, env: 0.25 });
  const tip = mk(cyl(0.017, 0.07, 10), steel({ color: lin('#c9ced6') }));
  tip.rotation.y = Math.PI / 2;
  tip.position.x = 0.01;
  const barrel = mk(cyl(0.034, 0.15, 14), black);
  barrel.rotation.y = Math.PI / 2;
  barrel.position.x = -0.09;
  const grip = rslab(0.2, 0.1, 0.1, 0.03, black);
  grip.position.x = -0.24;
  // the cable: unit cylinders posed along a curve
  const N = 30;
  const geo = cyl(0.024, 1, 8);
  const segs = [];
  for (let i = 0; i < N; i++) {
    const s = mk(geo, black);
    root.add(s);
    segs.push(s);
  }
  const Zv = new THREE.Vector3(0, 0, 1);
  const d = new THREE.Vector3();
  const bez = (u, d0, drop) => {
    const P0 = [-0.34 - d0, -drop, 0];
    const P1 = [-0.62 - d0, -drop, -0.5];
    const P2 = [-0.78 - d0 * 0.4, -y0 + 0.03, -1.45];
    const P3 = [-1.5, -y0 + 0.03, -3.95];
    const v = 1 - u;
    return [0, 1, 2].map((i) => v * v * v * P0[i] + 3 * v * v * u * P1[i] + 3 * v * u * u * P2[i] + u * u * u * P3[i]);
  };
  let cur = '';
  const pull = (d0 = 0, drop = 0) => {
    const key = `${d0.toFixed(4)}|${drop.toFixed(4)}`;
    if (key === cur) return;
    cur = key;
    for (let i = 0; i < N; i++) {
      const a = bez(i / N, d0, drop);
      const b = bez((i + 1) / N, d0, drop);
      const s = segs[i];
      s.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const l = d.length() || 1e-6;
      s.scale.set(1, 1, l * 1.12);
      s.quaternion.setFromUnitVectors(Zv, d.multiplyScalar(1 / l));
    }
  };
  pull(0, 0);
  root.add(tip, barrel, grip);
  root.userData = { pull };
  return root;
}
/**
 * The WiFi router. userData: plug (the power plug, a child group), leds(on[5], hex), wave(on[3], hex).
 */
export function buildRouter() {
  const root = new THREE.Group();
  const { w, h, d } = ROUTER;
  const body = rslab(w, d, h, 0.07, plastic('#e8ebee', { rough: 0.42, env: 0.3 }));
  flat(body);
  body.position.y = 0.04 + h / 2;
  const top = mk(quad(w * 0.8, d * 0.62), mat({ tex: tex(cv(512, 192, ventCanvas)), rough: 0.5, env: 0.2 }));
  top.rotation.x = -Math.PI / 2;
  top.position.set(0, 0.04 + h + 0.0015, 0);
  root.add(body, top);
  for (const x of [-0.4, 0.4])
    for (const z of [-0.22, 0.22]) {
      const f = mk(cyl(0.04, 0.04, 12), plastic('#1b1e22'));
      up(f);
      f.position.set(x, 0.02, z);
      root.add(f);
    }
  // the row of status LEDs on the front
  const OFF = lin('#20242a');
  const ledM = [];
  for (let i = 0; i < 5; i++) {
    const m = mat({ color: OFF, rough: 0.3, env: 0.3, emissive: [0, 0, 0] });
    const led = mk(box(0.07, 0.024, 0.012), m);
    led.position.set(-0.3 + i * 0.15, 0.04 + h * 0.5, d / 2 + 0.004);
    ledM.push(m);
    root.add(led);
  }
  // four antennas
  for (const [x, tilt] of [
    [-0.42, 0.2],
    [-0.14, 0.05],
    [0.14, -0.05],
    [0.42, -0.2],
  ]) {
    const g = new THREE.Group();
    const a = mk(cyl(0.026, 0.8, 12, 0.017), plastic('#dfe3e7', { rough: 0.4, env: 0.3 }));
    up(a);
    a.position.y = 0.42;
    const hinge = mk(cyl(0.036, 0.07, 12), plastic('#c9ced4'));
    up(hinge);
    hinge.position.y = 0.035;
    g.add(a, hinge);
    g.position.set(x, 0.04 + h - 0.02, -d / 2 + 0.07);
    g.rotation.z = tilt;
    root.add(g);
  }
  // the signal waves above the antennas
  const waves = new THREE.Group();
  const waveM = [];
  for (const r of [0.26, 0.42, 0.58]) {
    const m = mat({ color: OFF, rough: 0.4, env: 0.15, emissive: [0, 0, 0] });
    waves.add(mk(extrude(arcOutline(r, 0.055, Math.PI / 2 - 0.8, Math.PI / 2 + 0.8), 0.03, { z0: -0.015 }), m));
    waveM.push(m);
  }
  const dotM = mat({ color: OFF, rough: 0.4, env: 0.15, emissive: [0, 0, 0] });
  waves.add(mk(cyl(0.06, 0.03, 20), dotM));
  waves.position.set(0, 0.04 + h + 0.62, -d / 2 + 0.07);
  root.add(waves);
  // the power jack and the plug on the left side
  const jack = mk(box(0.012, 0.07, 0.09), plastic('#15171a'));
  jack.position.set(-w / 2 - 0.004, 0.04 + h / 2, 0.12);
  const plug = buildPlug(0.04 + h / 2);
  plug.position.set(-w / 2, 0.04 + h / 2, 0.12);
  root.add(jack, plug);
  const set = (m, k, c, gain) => {
    m.emissive = c.map((v) => v * gain * k);
    m.color = k > 0.02 ? c.map((v) => v * (0.25 + 0.75 * k)) : OFF;
  };
  root.userData = {
    plug,
    waves,
    /** on: five levels (0..1); hex: the colour. */
    leds(on, hex = '#7fd1a8') {
      const c = lin(hex);
      ledM.forEach((m, i) => set(m, clamp01(on[i] ?? 0), c, 2.4));
    },
    /** on: three levels (0..1) for the arcs and one for the dot. */
    wave(on, hex = '#7fd1a8') {
      const c = lin(hex);
      waveM.forEach((m, i) => set(m, clamp01(on[i] ?? 0), c, 1.5));
      set(dotM, clamp01(on[3] ?? Math.min(1, (on[0] ?? 0) * 1.6)), c, 1.5);
    },
  };
  root.userData.leds([0, 0, 0, 0, 0]);
  root.userData.wave([0, 0, 0]);
  return root;
}

// ------------------------------------------------------------------ the signal meter
/** Five bars on a steel foot; userData.set(level, hex) lights the bars up to the level (0..5). */
export function buildMeter() {
  const root = new THREE.Group();
  // a walnut plinth, so that the bars show above the row of plaques in front of the phone
  const PL = 0.4;
  const plinth = rslab(0.88, 0.38, PL, 0.04, wood('#4a3324'));
  flat(plinth);
  plinth.position.y = PL / 2;
  const base = rslab(0.8, 0.32, 0.05, 0.05, steel());
  flat(base);
  base.position.y = PL + 0.025;
  root.add(plinth, base);
  const OFF = lin('#20242a');
  const bars = [];
  for (let i = 0; i < 5; i++) {
    const h = 0.16 + i * 0.11;
    const m = mat({ color: OFF, rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
    const b = mk(box(0.1, h, 0.1), m);
    b.position.set(-0.28 + i * 0.14, PL + 0.05 + h / 2, 0);
    bars.push(m);
    root.add(b);
  }
  root.userData = {
    set(level, hex = '#7fd1a8') {
      const c = lin(hex);
      bars.forEach((m, i) => {
        const k = clamp01(level - i);
        m.emissive = c.map((v) => v * 1.6 * k);
        m.color = k > 0.02 ? c.map((v) => v * (0.25 + 0.75 * k)) : OFF;
      });
    },
  };
  root.userData.set(0);
  return root;
}

// ------------------------------------------------------------------ the cause plaques and the tokens
export const CAUSE = { w: 0.46, h: 0.5, d: 0.1 };
/**
 * A standing plaque with a pictogram and a caption. o: w, h, d, hex, icon, text.
 * userData.lit(k, hex) lights its band; the back shows a question mark.
 */
export function buildCause(o = {}) {
  const { w, h, d } = { ...CAUSE, ...o };
  const root = new THREE.Group();
  const slab = rslab(w, h, d, 0.05, plastic(o.hex || '#1c2028', { rough: 0.35, env: 0.4 }));
  slab.position.y = h / 2 + 0.02;
  const label = mk(quad(w * 0.9, h * 0.78), mat({ tex: tex(cv(248, 216, (g, cw, ch) => labelCanvas(g, cw, ch, o.icon, o.text))), rough: 0.55, env: 0.08 }));
  label.position.set(0, h * 0.55 + 0.02, d / 2 + 0.002);
  const back = mk(quad(w * 0.9, h * 0.78), mat({ tex: glyphTex('?'), texAlpha: true, rough: 0.55, env: 0.08 }));
  back.rotation.y = Math.PI;
  back.position.set(0, h * 0.55 + 0.02, -d / 2 - 0.002);
  const band = litBand(w * 0.9, 0.03, d + 0.02);
  band.mesh.position.set(0, h * 0.55 + 0.02 - h * 0.39 - 0.03, 0);
  const foot = mk(box(w * 0.72, 0.02, d + 0.12), steel());
  foot.position.y = 0.01;
  root.add(slab, label, back, band.mesh, foot);
  root.userData = { lit: band.lit };
  return root;
}
export const TOKEN = { r: 0.21, t: 0.1 };
/** A numbered token standing on its edge; userData.lit(k, hex) lights its rim. The back shows a question mark. */
export function buildToken(n) {
  const root = new THREE.Group();
  const { r, t } = TOKEN;
  const body = mk(cyl(r, t, 48), steel({ color: lin('#2b3038'), rough: 0.36, aniso: 0 }));
  body.position.y = r + 0.012;
  const face = mk(quad(r * 1.7, r * 1.7), mat({ tex: glyphTex(String(n)), texAlpha: true, rough: 0.5, env: 0.1 }));
  face.position.set(0, r + 0.012, t / 2 + 0.002);
  const back = mk(quad(r * 1.7, r * 1.7), mat({ tex: glyphTex('?'), texAlpha: true, rough: 0.5, env: 0.1 }));
  back.rotation.y = Math.PI;
  back.position.set(0, r + 0.012, -t / 2 - 0.002);
  const band = litBand(0, 0, 0);
  const rimM = band.mesh.material;
  const rim = mk(ring(r + 0.012, r - 0.03, -t / 2 - 0.004, t / 2 + 0.004, 48), rimM);
  rim.position.y = r + 0.012;
  const foot = mk(box(0.16, 0.024, t + 0.1), steel());
  foot.position.y = 0.012;
  root.add(body, face, back, rim, foot);
  root.userData = { lit: band.lit };
  return root;
}

// ------------------------------------------------------------------ the brick wall
function brickCanvas(g, w, h) {
  const rnd = seeded(31);
  g.fillStyle = '#b9aa96';
  g.fillRect(0, 0, w, h);
  const rows = 8;
  const bh = h / rows;
  const bw = w / 4;
  for (let r = 0; r < rows; r++)
    for (let c = -1; c < 5; c++) {
      const x = c * bw + (r % 2) * bw * 0.5 + 4;
      const y = r * bh + 4;
      g.fillStyle = ['#a8553f', '#b5604a', '#9c4c39', '#bd6b52'][Math.floor(rnd() * 4)];
      g.fillRect(x, y, bw - 8, bh - 8);
      for (let i = 0; i < 40; i++) {
        g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
        g.fillRect(x + rnd() * (bw - 8), y + rnd() * (bh - 8), 2 + rnd() * 5, 2 + rnd() * 4);
      }
    }
}
/** A piece of brick wall: its big faces look along x. */
export function buildBrick() {
  const root = new THREE.Group();
  const H = 1.25;
  const D = 1.35;
  const T = 0.3;
  const core = mk(box(T - 0.002, H, D - 0.002), paper('#b9aa96'));
  core.position.y = H / 2;
  const tm = mat({ tex: tex(cv(512, 512, brickCanvas)), rough: 0.9, env: 0.03 });
  const x = T / 2;
  const f1 = mk(q4([x, 0, D / 2], [x, 0, -D / 2], [x, H, -D / 2], [x, H, D / 2], [1, 0, 0]), tm);
  const f2 = mk(q4([-x, 0, -D / 2], [-x, 0, D / 2], [-x, H, D / 2], [-x, H, -D / 2], [-1, 0, 0]), tm);
  const cap = mk(box(T + 0.06, 0.07, D + 0.06), paper('#d8cfc0'));
  cap.position.y = H + 0.035;
  root.add(core, f1, f2, cap);
  return root;
}

// ------------------------------------------------------------------ the frequency cards
/** A standing card with a frequency band: big = '5' | '2,4'. userData.lit(k, hex). */
export function buildFreq(big, hex) {
  const root = new THREE.Group();
  const lean = 0.22;
  const card = new THREE.Group();
  card.rotation.x = -lean;
  root.add(card);
  const slab = rslab(0.7, 0.92, 0.03, 0.03, paper('#f6f2e9'));
  slab.position.y = 0.5;
  card.add(slab);
  const q = mk(
    quad(0.66, 0.88),
    mat({
      tex: tex(
        cv(330, 440, (g, w, h) => {
          g.fillStyle = '#f6f2e9';
          g.fillRect(0, 0, w, h);
          drawIcon(g, 'wifi', w / 2, h * 0.24, h * 0.32, '#2a2d33');
          g.fillStyle = '#1c1f24';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = `800 ${Math.round(w * 0.3)}px Inter`;
          g.fillText(big, w / 2, h * 0.6);
          g.font = '800 34px Inter';
          g.fillStyle = hex;
          g.fillText('GHz', w / 2, h * 0.84);
        }),
      ),
      rough: 0.6,
      env: 0.08,
    }),
  );
  q.position.set(0, 0.5, 0.0165);
  card.add(q);
  const band = litBand(0.72, 0.05, 0.05);
  band.mesh.position.set(0, 0.96, 0);
  card.add(band.mesh);
  const foot = mk(box(0.5, 0.03, 0.34), steel());
  foot.position.set(0, 0.015, -0.1);
  root.add(foot, mk(merged([seg([0, 0.02, -0.24], [0, 0.7 * Math.cos(lean), -0.7 * Math.sin(lean) - 0.03], 0.016, 6)]), steel()));
  root.userData = { lit: band.lit };
  return root;
}

// ------------------------------------------------------------------ the VPN shield
/** A violet shield with the letters VPN. */
export function buildShield() {
  const root = new THREE.Group();
  const OUT = [
    [-0.25, 0.32],
    [-0.25, 0.02],
    [0, -0.36],
    [0.25, 0.02],
    [0.25, 0.32],
  ];
  const body = mk(extrude(roundPoly(OUT, 0.07, 5), 0.07, { bevel: 0.012, z0: -0.035 }), plastic('#8f7bea', { rough: 0.3, env: 0.4, coat: 0.6, coatRough: 0.06 }));
  body.position.y = 0.4;
  const txt = mk(
    quad(0.36, 0.15),
    mat({
      tex: tex(
        cv(256, 104, (g, w, h) => {
          g.clearRect(0, 0, w, h);
          g.fillStyle = '#ffffff';
          g.font = '800 76px Inter';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('VPN', w / 2, h / 2 + 4);
        }),
      ),
      texAlpha: true,
      rough: 0.4,
      env: 0.1,
    }),
  );
  txt.position.set(0, 0.5, 0.05);
  root.add(body, txt);
  return root;
}

// ------------------------------------------------------------------ the data safe
/** A small safe; userData.lit(k, hex) lights the strip above its door. */
export function buildSafe() {
  const root = new THREE.Group();
  const body = rslab(0.6, 0.5, 0.46, 0.05, steel({ color: lin('#2f363e') }));
  body.position.y = 0.29;
  const door = rslab(0.5, 0.4, 0.03, 0.04, steel({ color: lin('#596270') }));
  door.position.set(0, 0.29, 0.246);
  const dial = mk(cyl(0.075, 0.03, 28), brass());
  dial.position.set(-0.08, 0.29, 0.275);
  const knob = mk(cyl(0.03, 0.04, 16), steel());
  knob.position.set(-0.08, 0.29, 0.3);
  const handle = mk(box(0.04, 0.2, 0.03), brass());
  handle.position.set(0.13, 0.29, 0.275);
  const band = litBand(0.5, 0.03, 0.02);
  band.mesh.position.set(0, 0.29 + 0.215, 0.236);
  root.add(body, door, dial, knob, handle, band.mesh);
  for (const x of [-0.22, 0.22])
    for (const z of [-0.14, 0.14]) {
      const f = mk(cyl(0.04, 0.04, 12), plastic('#15171a'));
      up(f);
      f.position.set(x, 0.02, z);
      root.add(f);
    }
  root.userData = { lit: band.lit };
  return root;
}

// ------------------------------------------------------------------ the password cards
/** A card with a lock and a row of dots: the picture is on the +z side. */
export function buildPassCard() {
  const root = new THREE.Group();
  const slab = mk(box(0.56, 0.24, 0.012), paper('#fbf8f1', { rough: 0.6 }));
  slab.position.z = -0.0065;
  const q = mk(
    quad(0.52, 0.2),
    mat({
      tex: tex(
        cv(260, 100, (g, w, h) => {
          g.fillStyle = '#fbf8f1';
          g.fillRect(0, 0, w, h);
          drawIcon(g, 'lock', 36, h / 2, 46, '#2a2d33');
          g.fillStyle = '#2a2d33';
          for (let i = 0; i < 7; i++) {
            g.beginPath();
            g.arc(88 + i * 24, h / 2, 7, 0, TAU);
            g.fill();
          }
        }),
      ),
      rough: 0.6,
      env: 0.05,
    }),
  );
  q.position.z = 0.0006;
  root.add(slab, q);
  return root;
}

// ------------------------------------------------------------------ the desk calendar
function calCanvas(g, w, h) {
  g.fillStyle = '#f6f2e9';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#b5533c';
  g.fillRect(0, 0, w, 78);
  g.fillStyle = '#ffffff';
  g.font = '800 44px Inter';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('MARET', w / 2, 41);
  const days = ['SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB', 'MIN'];
  const cw = (w - 40) / 7;
  g.font = '700 17px Inter';
  g.fillStyle = '#8a8377';
  days.forEach((d, i) => g.fillText(d, 20 + cw * (i + 0.5), 102));
  // 1 March 2027 is a Monday
  for (let d = 1; d <= 31; d++) {
    const i = d - 1;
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
/** A tent calendar: March, with the first day circled. */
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
          g.fillText('Pemeriksaan antena WiFi', w / 2, 296);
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

// ------------------------------------------------------------------ the antenna board
/** A small board with a meander antenna; userData.lit(k, hex) lights its top band. */
export function buildAntenna() {
  const root = new THREE.Group();
  const lean = 0.2;
  const card = new THREE.Group();
  card.rotation.x = -lean;
  root.add(card);
  const slab = rslab(0.7, 0.54, 0.03, 0.03, plastic('#0f3d36', { rough: 0.4, env: 0.3 }));
  slab.position.y = 0.32;
  card.add(slab);
  const q = mk(
    quad(0.66, 0.5),
    mat({
      tex: tex(
        cv(396, 300, (g, w, h) => {
          g.fillStyle = '#0f3d36';
          g.fillRect(0, 0, w, h);
          // the chip
          g.fillStyle = '#15181d';
          g.fillRect(36, 150, 86, 86);
          g.fillStyle = '#d9b45a';
          for (let i = 0; i < 5; i++) {
            g.fillRect(46 + i * 15, 140, 7, 10);
            g.fillRect(46 + i * 15, 236, 7, 10);
          }
          // the meander trace
          g.strokeStyle = '#d9b45a';
          g.lineWidth = 9;
          g.lineJoin = 'round';
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(122, 193);
          g.lineTo(160, 193);
          for (let i = 0; i < 6; i++) {
            const x = 160 + i * 34;
            g.lineTo(x, i % 2 ? 80 : 220);
            g.lineTo(x + 34, i % 2 ? 80 : 220);
          }
          g.stroke();
          g.fillStyle = '#e9f3ef';
          g.font = '800 30px Inter';
          g.textAlign = 'left';
          g.textBaseline = 'middle';
          g.fillText('ANTENA', 36, 50);
        }),
      ),
      rough: 0.45,
      env: 0.2,
    }),
  );
  q.position.set(0, 0.32, 0.0165);
  card.add(q);
  const band = litBand(0.72, 0.05, 0.05);
  band.mesh.position.set(0, 0.6, 0);
  card.add(band.mesh);
  const foot = mk(box(0.5, 0.03, 0.3), steel());
  foot.position.set(0, 0.015, -0.08);
  root.add(foot);
  root.userData = { lit: band.lit };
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
