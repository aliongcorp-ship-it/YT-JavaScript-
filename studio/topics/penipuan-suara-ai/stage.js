// stage.js — the props of the home desk of this short: the panelled wall, the phone stand, the
// plaques and the numbered tokens, the data safe, the password card, the laptop, the smart
// speaker, the alarm clock, the bars and tiles of the report, the bundles of banknotes and the
// leaning card. Everything is built in code; no image files.
// Local frame: x right, y up, +z towards the viewer; y = 0 is the desk top.
import { THREE, box, lathe, quad, cyl, ring, dome, slabParts, extrude, rrPath, mat, tex, lin, normalMap } from '../../web/engine/pro3d.js';
import { rslab, flat, up } from './props.js';
import { DIM, roundPoly } from './models.js';
import { TAU, mk, mkCanvas, cv, seeded, merged, M4, seg, q4, brushedGrain } from './geo.js';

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
 * gear, laptop, tv, phone, shield, lock, download, antenna, plane, check, bang, wave, power, reset, search,
 * video, mic, chat, bank, coin, cross, clock, bell, car, user, phoneoff, call, card, photo, mask, crack.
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
    line([[0.12, 0.12], [0.38, 0.38]]);
  } else if (name === 'video') {
    rrect(g, x - s * 0.4, y - s * 0.3, s * 0.8, s * 0.6, s * 0.08);
    g.stroke();
    g.beginPath();
    g.moveTo(x - s * 0.1, y - s * 0.15);
    g.lineTo(x + s * 0.16, y);
    g.lineTo(x - s * 0.1, y + s * 0.15);
    g.closePath();
    g.fill();
  } else if (name === 'mic') {
    rrect(g, x - s * 0.13, y - s * 0.42, s * 0.26, s * 0.5, s * 0.13);
    g.stroke();
    g.beginPath();
    g.arc(x, y - s * 0.04, s * 0.27, 0.15, Math.PI - 0.15);
    g.stroke();
    line([[0, 0.24], [0, 0.42]]);
    line([[-0.16, 0.42], [0.16, 0.42]]);
  } else if (name === 'chat') {
    rrect(g, x - s * 0.4, y - s * 0.34, s * 0.8, s * 0.54, s * 0.12);
    g.stroke();
    line([[-0.18, 0.2], [-0.26, 0.4], [0.02, 0.2]]);
    dot(-0.16, -0.07, 0.045);
    dot(0, -0.07, 0.045);
    dot(0.16, -0.07, 0.045);
  } else if (name === 'bank') {
    line([[-0.42, -0.16], [0, -0.42], [0.42, -0.16]]);
    line([[-0.42, -0.16], [0.42, -0.16]]);
    for (const dx of [-0.26, 0, 0.26]) line([[dx, -0.06], [dx, 0.26]]);
    line([[-0.42, 0.38], [0.42, 0.38]]);
  } else if (name === 'coin') {
    g.beginPath();
    g.arc(x, y, s * 0.38, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(x, y, s * 0.2, 0, TAU);
    g.stroke();
  } else if (name === 'cross') {
    line([[-0.28, -0.28], [0.28, 0.28]]);
    line([[0.28, -0.28], [-0.28, 0.28]]);
  } else if (name === 'clock') {
    g.beginPath();
    g.arc(x, y, s * 0.38, 0, TAU);
    g.stroke();
    line([[0, -0.22], [0, 0], [0.16, 0.1]]);
  } else if (name === 'bell') {
    g.beginPath();
    g.moveTo(x - s * 0.3, y + s * 0.2);
    g.quadraticCurveTo(x - s * 0.24, y + s * 0.08, x - s * 0.24, y - s * 0.08);
    g.arc(x, y - s * 0.08, s * 0.24, Math.PI, 0);
    g.quadraticCurveTo(x + s * 0.24, y + s * 0.08, x + s * 0.3, y + s * 0.2);
    g.closePath();
    g.stroke();
    dot(0, 0.32, 0.055);
  } else if (name === 'car') {
    line([[-0.42, 0.12], [-0.42, -0.04], [-0.24, -0.08], [-0.12, -0.3], [0.16, -0.3], [0.3, -0.08], [0.42, -0.04], [0.42, 0.12]]);
    line([[-0.42, 0.12], [-0.31, 0.12]]);
    line([[-0.13, 0.12], [0.13, 0.12]]);
    line([[0.31, 0.12], [0.42, 0.12]]);
    dot(-0.22, 0.14, 0.085);
    dot(0.22, 0.14, 0.085);
  } else if (name === 'user') {
    g.beginPath();
    g.arc(x, y - s * 0.16, s * 0.17, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(x, y + s * 0.42, s * 0.32, Math.PI * 1.18, Math.PI * 1.82);
    g.stroke();
  } else if (name === 'phoneoff') {
    rrect(g, x - s * 0.21, y - s * 0.42, s * 0.42, s * 0.84, s * 0.08);
    g.stroke();
    line([[-0.36, -0.36], [0.36, 0.36]]);
  } else if (name === 'call') {
    g.lineWidth = s * 0.15;
    g.beginPath();
    g.arc(x, y + s * 0.36, s * 0.46, -Math.PI * 0.8, -Math.PI * 0.2);
    g.stroke();
  } else if (name === 'card') {
    rrect(g, x - s * 0.4, y - s * 0.26, s * 0.8, s * 0.52, s * 0.07);
    g.stroke();
    line([[-0.4, -0.08], [0.4, -0.08]]);
    line([[-0.26, 0.12], [-0.08, 0.12]]);
  } else if (name === 'photo') {
    rrect(g, x - s * 0.4, y - s * 0.3, s * 0.8, s * 0.6, s * 0.07);
    g.stroke();
    dot(0.2, -0.12, 0.06);
    line([[-0.34, 0.22], [-0.1, -0.04], [0.08, 0.12], [0.2, 0.02], [0.34, 0.2]]);
  } else if (name === 'crack') {
    rrect(g, x - s * 0.21, y - s * 0.42, s * 0.42, s * 0.84, s * 0.08);
    g.stroke();
    line([[0.08, -0.3], [-0.06, -0.1], [0.07, 0.04], [-0.08, 0.26]]);
  } else if (name === 'mask') {
    g.beginPath();
    g.ellipse(x - s * 0.07, y, s * 0.25, s * 0.36, 0, 0, TAU);
    g.stroke();
    g.setLineDash([s * 0.07, s * 0.07]);
    g.beginPath();
    g.ellipse(x + s * 0.11, y, s * 0.25, s * 0.36, 0, 0, TAU);
    g.stroke();
    g.setLineDash([]);
  }
  g.restore();
}
/** The face of a plaque: a pictogram above a caption of one or two lines ('\n'). */
function labelCanvas(g, w, h, icon, text, bg = '#1c2028', ink = '#f3ede0') {
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  const lines = String(text || '').split('\n');
  const two = lines.length > 1;
  if (icon) drawIcon(g, icon, w / 2, h * (two ? 0.3 : 0.36), h * (two ? 0.44 : 0.56), ink);
  if (text) {
    g.fillStyle = ink;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const fs0 = Math.round(h * (two ? 0.2 : 0.25));
    lines.forEach((ln, i) => {
      let fs = fs0;
      g.font = `800 ${fs}px Inter`;
      const tw = g.measureText(ln).width;
      if (tw > w * 0.88) {
        fs = Math.floor((fs * w * 0.88) / tw);
        g.font = `800 ${fs}px Inter`;
      }
      g.fillText(ln, w / 2, two ? h * (0.69 + i * 0.2) : h * 0.83);
    });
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
    // the warm pool of the key light (from the upper left) and the fall-off to the right and to the top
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

// ------------------------------------------------------------------ the warm key light
export const LAMP = [-1.7, 2.95, -0.2];
/** Where the warm key light sits: above the desk on the left, out of every shot. */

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

// ------------------------------------------------------------------ the plaques and the tokens
export const PLAQUE = { w: 0.62, h: 0.62, d: 0.1 };
/**
 * A standing plaque with a pictogram and a caption of one or two lines. o: w, h, d, hex, icon, text,
 * bg, ink. userData.lit(k, hex) lights its band; the back shows a question mark.
 */
export function buildPlaque(o = {}) {
  const { w, h, d } = { ...PLAQUE, ...o };
  const root = new THREE.Group();
  const slab = rslab(w, h, d, 0.06, plastic(o.hex || '#1c2028', { rough: 0.35, env: 0.4 }));
  slab.position.y = h / 2 + 0.02;
  const label = mk(quad(w * 0.9, h * 0.8), mat({ tex: tex(cv(320, 276, (g, cw, ch) => labelCanvas(g, cw, ch, o.icon, o.text, o.bg, o.ink))), rough: 0.55, env: 0.08 }));
  label.position.set(0, h * 0.55 + 0.02, d / 2 + 0.003);
  const back = mk(quad(w * 0.9, h * 0.8), mat({ tex: glyphTex('?'), texAlpha: true, rough: 0.55, env: 0.08 }));
  back.rotation.y = Math.PI;
  back.position.set(0, h * 0.55 + 0.02, -d / 2 - 0.003);
  const band = litBand(w * 0.9, 0.035, d + 0.02);
  band.mesh.position.set(0, h * 0.55 + 0.02 - h * 0.4 - 0.035, 0);
  // a brass frame shows as a thin rim around the slab; the foot is a rounded plate
  const frame = rslab(w + 0.036, h + 0.036, d * 0.6, 0.075, brass({ color: lin('#8f7440'), rough: 0.36 }));
  frame.position.y = h / 2 + 0.02;
  const foot = flat(rslab(w * 0.8, d + 0.16, 0.024, 0.05, steel()));
  foot.position.y = 0.012;
  root.add(slab, frame, label, back, band.mesh, foot);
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
  const slab = rslab(0.56, 0.24, 0.012, 0.035, paper('#fbf8f1', { rough: 0.6 }));
  slab.position.z = -0.0065;
  const q = mk(
    quad(0.52, 0.2),
    mat({
      tex: tex(
        cv(520, 200, (g, w, h) => {
          g.fillStyle = '#fbf8f1';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = 'rgba(42,45,51,0.4)';
          g.lineWidth = 4;
          rrect(g, 8, 8, w - 16, h - 16, 22);
          g.stroke();
          drawIcon(g, 'lock', 78, h / 2, 92, '#2a2d33');
          g.fillStyle = '#2a2d33';
          for (let i = 0; i < 7; i++) {
            g.beginPath();
            g.arc(172 + i * 46, h / 2, 13, 0, TAU);
            g.fill();
          }
        }),
        { mips: true },
      ),
      rough: 0.6,
      env: 0.05,
    }),
  );
  q.position.z = 0.0006;
  root.add(slab, q);
  return root;
}

// ------------------------------------------------------------------ the laptop
export const LAPTOP = { w: 3.0, d: 2.0, t: 0.07, sw: 2.8, sh: 1.75, lean: 0.28 };
function deckCanvas(g, w, h) {
  // aluminium deck: a well with six rows of keys and their legends, grilles left and right, a trackpad
  g.fillStyle = '#aab0b9';
  g.fillRect(0, 0, w, h);
  const kx = w * 0.085;
  const ky = h * 0.06;
  const kw = w * 0.83;
  const kh = h * 0.6;
  rrect(g, kx - w * 0.008, ky - w * 0.008, kw + w * 0.016, kh + w * 0.016, w * 0.012);
  g.fillStyle = '#858b94';
  g.fill();
  const gap = w * 0.006;
  const U = (n) => (n === 1 ? '' : n === 2 ? '◀' : n === 3 ? '▲▼' : n === 4 ? '▶' : n);
  const rows = [
    { h: 0.62, keys: [['esc', 1.3], ['F1', 1], ['F2', 1], ['F3', 1], ['F4', 1], ['F5', 1], ['F6', 1], ['F7', 1], ['F8', 1], ['F9', 1], ['F10', 1], ['F11', 1], ['F12', 1], ['del', 1]] },
    { h: 1, keys: [['`', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['back', 1.6]] },
    { h: 1, keys: [['tab', 1.5], ['Q', 1], ['W', 1], ['E', 1], ['R', 1], ['T', 1], ['Y', 1], ['U', 1], ['I', 1], ['O', 1], ['P', 1], ['[', 1], [']', 1], ['\\', 1.1]] },
    { h: 1, keys: [['caps', 1.8], ['A', 1], ['S', 1], ['D', 1], ['F', 1], ['G', 1], ['H', 1], ['J', 1], ['K', 1], ['L', 1], [';', 1], ["'", 1], ['enter', 1.9]] },
    { h: 1, keys: [['shift', 2.3], ['Z', 1], ['X', 1], ['C', 1], ['V', 1], ['B', 1], ['N', 1], ['M', 1], [',', 1], ['.', 1], ['/', 1], ['shift', 2.3]] },
    { h: 1.05, keys: [['fn', 1], ['ctrl', 1], ['alt', 1], ['cmd', 1.25], ['', 5.2], ['cmd', 1.25], ['alt', 1], [1, 1], [2, 1], [3, 1]] },
  ];
  const sum = rows.reduce((s, r) => s + r.h, 0);
  const unit = (kh - gap * (rows.length - 1)) / sum;
  let y = ky;
  rows.forEach((row) => {
    const rh = unit * row.h;
    const total = row.keys.reduce((s, k) => s + k[1], 0);
    const uw = (kw - gap * (row.keys.length - 1)) / total;
    let x = kx;
    row.keys.forEach(([lab, n]) => {
      const ww = uw * n;
      const rad = Math.min(w * 0.007, rh * 0.3);
      // the side of the key, then its top face
      rrect(g, x, y + w * 0.002, ww, rh, rad);
      g.fillStyle = '#0f1114';
      g.fill();
      rrect(g, x, y, ww, rh - w * 0.003, rad);
      g.fillStyle = '#1e2127';
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.06)';
      g.fillRect(x + rad, y + 1.5, ww - rad * 2, 2);
      if (lab) {
        const word = lab.length > 1;
        const fs = Math.round(rh * (word ? 0.26 : 0.44));
        g.font = `600 ${fs}px Inter`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = '#b4bac4';
        const cy = y + (rh - w * 0.003) / 2 + 1;
        if (word) g.fillText(lab, x + ww / 2, cy);
        else if (typeof lab === 'number') {
          // the arrow keys: small triangles
          const s = rh * 0.14;
          g.beginPath();
          if (lab === 1) {
            g.moveTo(x + ww / 2 - s, cy);
            g.lineTo(x + ww / 2 + s * 0.6, cy - s);
            g.lineTo(x + ww / 2 + s * 0.6, cy + s);
          } else if (lab === 3) {
            g.moveTo(x + ww / 2 + s, cy);
            g.lineTo(x + ww / 2 - s * 0.6, cy - s);
            g.lineTo(x + ww / 2 - s * 0.6, cy + s);
          } else {
            g.moveTo(x + ww / 2, cy - s * 1.5);
            g.lineTo(x + ww / 2 - s, cy - s * 0.3);
            g.lineTo(x + ww / 2 + s, cy - s * 0.3);
            g.moveTo(x + ww / 2, cy + s * 1.5);
            g.lineTo(x + ww / 2 - s, cy + s * 0.3);
            g.lineTo(x + ww / 2 + s, cy + s * 0.3);
          }
          g.fill();
        } else g.fillText(lab, x + ww / 2, cy);
      }
      x += ww + gap;
    });
    y += rh + gap;
  });
  // the grilles beside the keyboard
  g.fillStyle = '#4c5159';
  const dot = Math.max(1.6, w * 0.0016);
  for (const gx of [w * 0.03, w * 0.945]) for (let j = 0; j < 34; j++) for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(gx + i * w * 0.008, ky + w * 0.012 + j * w * 0.0086, dot, 0, TAU);
    g.fill();
  }
  // the trackpad
  rrect(g, w * 0.36, h * 0.715, w * 0.28, h * 0.225, w * 0.01);
  g.fillStyle = '#a1a7b0';
  g.fill();
  g.strokeStyle = '#878d96';
  g.lineWidth = Math.max(1.5, w * 0.0012);
  g.stroke();
}
/**
 * A laptop with a screen canvas of 960 x 600. userData: px { w, h }, draw (the painter of its
 * screens), screen (the mesh), setScreen(draw).
 */
export function buildLaptop(draw) {
  const { w, d, t, sw, sh, lean } = LAPTOP;
  const root = new THREE.Group();
  const alu = steel({ color: lin('#b4bac3'), rough: 0.36, env: 0.65 });
  const base = rslab(w, d, t, 0.12, alu);
  flat(base);
  base.position.y = t / 2 + 0.01;
  const foot = mk(box(w - 0.3, 0.01, d - 0.3), plastic('#1b1e22'));
  foot.position.y = 0.005;
  const deck = mk(quad(w - 0.14, d - 0.14), mat({ tex: tex(cv(2048, 1320, deckCanvas), { mips: true }), rough: 0.5, env: 0.2 }));
  // the hinge and the ports on the left side
  const hinge = mk(cyl(0.028, w * 0.74, 16), plastic('#1b1e22'));
  hinge.rotation.y = Math.PI / 2;
  hinge.position.set(0, t + 0.012, -d / 2 + 0.035);
  root.add(hinge);
  for (const [z, len] of [[-0.5, 0.13], [-0.24, 0.13]]) {
    const port = mk(box(0.012, 0.026, len), plastic('#101216'));
    port.position.set(-w / 2 - 0.002, t / 2 + 0.01, z);
    root.add(port);
  }
  deck.rotation.x = -Math.PI / 2;
  deck.position.set(0, t + 0.01 + 0.004, 0);
  root.add(base, foot, deck);
  const LH = sh + 0.14;
  const LT = 0.05;
  const lid = new THREE.Group();
  lid.position.set(0, t + 0.01, -d / 2 + 0.04);
  const slab = rslab(w, LH, LT, 0.1, alu);
  slab.position.set(0, LH / 2, 0);
  const bezel = mk(quad(w - 0.1, LH - 0.1), mat({ color: [0.006, 0.006, 0.009], rough: 0.12, env: 0.25, coat: 0.6, coatRough: 0.04 }));
  bezel.position.set(0, LH / 2, LT / 2 + 0.003);
  const screen = mk(quad(sw, sh), mat({ color: [0.004, 0.004, 0.006], tex: null, glow: 1, rough: 0.08, env: 0.03, coat: 0.08, coatRough: 0.03 }));
  screen.position.set(0, LH / 2 + 0.02, LT / 2 + 0.007);
  screen.userData.noShadow = true;
  // the camera notch at the top of the screen, with its lens
  const notch = mk(extrude(rrPath(0.4, 0.11, 0.035, 6, 0, 0), 0.004, { z0: 0 }), mat({ color: [0.006, 0.006, 0.009], rough: 0.12, env: 0.25, coat: 0.6, coatRough: 0.04 }));
  notch.position.set(0, LH / 2 + 0.02 + sh / 2 - 0.02, LT / 2 + 0.009);
  const lens = mk(cyl(0.014, 0.004, 16), mat({ color: lin('#16233a'), rough: 0.08, env: 0.7, coat: 1, coatRough: 0.02 }));
  lens.position.set(0, LH / 2 + 0.02 + sh / 2 - 0.03, LT / 2 + 0.013);
  lid.add(slab, bezel, screen, notch, lens);
  lid.rotation.x = -lean;
  root.add(lid);
  const canvas = mkCanvas(960, 600);
  const ctx = canvas.getContext('2d');
  root.userData = {
    px: { w: 960, h: 600 },
    draw,
    screen,
    /** Show a UI on the screen (draw(g, w, h)); null turns the screen off. */
    setScreen(fn) {
      if (!fn) {
        screen.material.tex = null;
        return;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, 960, 600);
      fn(ctx, 960, 600);
      screen.material.tex = tex(canvas);
    },
  };
  return root;
}

// ------------------------------------------------------------------ the smart speaker
export const SPEAKER = { r: 0.34, h: 0.84 };
let FABRIC = null;
/** Woven fabric: a colour tile and its normal map, 48 x 16 stitches for the speaker's side. */
function fabric() {
  if (FABRIC) return FABRIC;
  const CW = 16;
  const NU = 64;
  const NV = 20;
  const stitch = (g, a, b, thread) => {
    for (let j = 0; j < NV; j++)
      for (let i = 0; i < NU; i++) {
        const x = i * CW;
        const y = j * CW;
        const k = (i + j) % 2;
        g.fillStyle = k ? a : b;
        rrect(g, x + 1.5, y + 1.5, CW - 3, CW - 3, 3.5);
        g.fill();
        if (thread) {
          g.fillStyle = k ? 'rgba(170,180,196,0.16)' : 'rgba(140,150,166,0.10)';
          g.fillRect(x + 3.5, y + (k ? 4.5 : 9), CW - 7, 2.5);
        }
      }
  };
  const col = cv(CW * NU, CW * NV, (g) => {
    g.fillStyle = '#16191d';
    g.fillRect(0, 0, CW * NU, CW * NV);
    stitch(g, '#363c45', '#2b3038', true);
  });
  const hgt = cv(CW * NU, CW * NV, (g) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, CW * NU, CW * NV);
    stitch(g, '#fff', '#b4b4b4', false);
  });
  FABRIC = { tex: tex(col, { mips: true, wrap: true }), nrm: normalMap(hgt, 2.0, true) };
  return FABRIC;
}
/**
 * A smart speaker in fabric, with a touch plate on top and four small lights on the front.
 * userData.ring(k, hex) lights the ring on top and the lights; userData.ripple(t, k, hex) sends
 * three rings outwards, as sound does. The rings stay within 0.48 of the axis, so they never reach
 * the phone that stands next to the speaker or the edge of the picture.
 */
export function buildSpeaker() {
  const { r, h } = SPEAKER;
  const root = new THREE.Group();
  const F = fabric();
  const y0 = 0.05;
  const y1 = h - 0.09;
  const side = mk(lathe([[r, y0], [r, y1]], 56), mat({ tex: F.tex, rough: 0.96, env: 0.02, nrm: F.nrm, nrmK: 0.8 }));
  up(side);
  const base = mk(lathe([[0.001, 0], [r - 0.05, 0], [r - 0.01, 0.012], [r - 0.003, y0 - 0.004], [r - 0.016, y0 + 0.006]], 56), plastic('#15171a', { rough: 0.75 }));
  up(base);
  const top = mk(lathe([[r + 0.003, y1 - 0.014], [r + 0.005, y1 + 0.002], [r - 0.006, h - 0.04], [r - 0.04, h - 0.01], [r - 0.1, h], [0.001, h]], 56), plastic('#1c1f24', { rough: 0.28, env: 0.4 }));
  up(top);
  const OFF = lin('#2a2d33');
  const ringM = mat({ color: OFF, rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const rg = mk(ring(r - 0.11, r - 0.16, h + 0.002, h + 0.009, 56), ringM);
  up(rg);
  const dotM = mat({ color: lin('#d8dde6'), rough: 0.4, env: 0.1, emissive: [0.1, 0.1, 0.11] });
  const dots = new THREE.Group();
  for (const a of [-0.39, -0.13, 0.13, 0.39]) {
    const q = mk(box(0.024, 0.024, 0.008), dotM);
    q.position.set(Math.sin(a) * (r + 0.001), 0.12, Math.cos(a) * (r + 0.001));
    q.rotation.y = a;
    dots.add(q);
  }
  root.add(side, base, top, rg, dots);
  const rip = [];
  for (let i = 0; i < 3; i++) {
    const m = mat({ color: [1, 1, 1], rough: 0.5, env: 0.1, emissive: [0, 0, 0], alpha: 0 });
    const mesh = mk(ring(1, 0.93, 0, 0.004, 64), m);
    up(mesh);
    mesh.position.y = h + 0.03;
    mesh.visible = false;
    mesh.userData.ripple = true;
    root.add(mesh);
    rip.push({ mesh, m });
  }
  root.userData = {
    ring(k, hex = '#7fd1a8') {
      const c = lin(hex);
      const kk = clamp01(k);
      ringM.emissive = c.map((v) => v * 1.5 * kk);
      ringM.color = kk > 0.02 ? c.map((v) => v * (0.3 + 0.7 * kk)) : OFF;
      dotM.emissive = c.map((v) => v * (0.1 + 0.9 * kk));
    },
    ripple(t, k = 1, hex = '#7fd1a8') {
      const c = lin(hex);
      rip.forEach(({ mesh, m }, i) => {
        const u = (t * 0.55 + i / 3) % 1;
        const a = k * Math.pow(1 - u, 1.6);
        mesh.visible = a > 0.01;
        mesh.scale.setScalar(0.34 + u * 0.14);
        m.alpha = a * 0.85;
        m.emissive = c.map((v) => v * 0.8);
        m.color = c;
      });
    },
  };
  root.userData.ring(0);
  return root;
}

// ------------------------------------------------------------------ the alarm clock
export const CLOCK = { r: 0.4, d: 0.24 };
function clockFace(g, w, h) {
  g.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;
  const R = w / 2 - 2;
  g.fillStyle = '#f6f2e9';
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();
  // the dial sits a little below the rim: a soft shade towards the edge
  const sh = g.createRadialGradient(cx, cy, R * 0.7, cx, cy, R);
  sh.addColorStop(0, 'rgba(120,96,60,0)');
  sh.addColorStop(1, 'rgba(120,96,60,0.24)');
  g.fillStyle = sh;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();
  g.strokeStyle = '#2a2d33';
  g.lineCap = 'butt';
  // the minute track
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    const big = i % 5 === 0;
    const r0 = R * (big ? 0.87 : 0.905);
    const r1 = R * 0.955;
    g.lineWidth = big ? 7 : 3;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * r0, cy - Math.cos(a) * r0);
    g.lineTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1);
    g.stroke();
  }
  // the hours: numerals at the quarters, bars in between
  g.fillStyle = '#2a2d33';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `800 ${Math.round(R * 0.24)}px Inter`;
  [['12', 0], ['3', 1], ['6', 2], ['9', 3]].forEach(([s, q]) => {
    const a = (q / 4) * TAU;
    g.fillText(s, cx + Math.sin(a) * R * 0.71, cy - Math.cos(a) * R * 0.71 + R * 0.012);
  });
  g.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    if (i % 3 === 0) continue;
    const a = (i / 12) * TAU;
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * R * 0.62, cy - Math.cos(a) * R * 0.62);
    g.lineTo(cx + Math.sin(a) * R * 0.76, cy - Math.cos(a) * R * 0.76);
    g.stroke();
  }
}
/** An alarm clock. userData.set(hour, minute) turns the hands; userData.ring(k, t) shakes it. */
export function buildClock() {
  const { r, d } = CLOCK;
  const root = new THREE.Group();
  const Y = r + 0.12;
  const body = mk(cyl(r, d, 56), mat({ color: lin('#c4553f'), rough: 0.35, env: 0.3, coat: 0.5, coatRough: 0.08 }));
  body.position.y = Y;
  const rim = mk(ring(r + 0.012, r - 0.05, d / 2 - 0.01, d / 2 + 0.012, 56), brass());
  rim.position.y = Y;
  const face = mk(quad(r * 1.76, r * 1.76), mat({ tex: tex(cv(512, 512, clockFace)), texAlpha: true, rough: 0.55, env: 0.08 }));
  face.position.set(0, Y, d / 2 + 0.004);
  const hand = (len, wd, z) => {
    const grp = new THREE.Group();
    grp.position.set(0, Y, d / 2 + z);
    const b = mk(box(wd, len, 0.008), plastic('#16181c'));
    b.position.y = len / 2 - 0.02;
    grp.add(b);
    root.add(grp);
    return grp;
  };
  const hour = hand(0.17, 0.036, 0.014);
  const minute = hand(0.25, 0.026, 0.024);
  const hub = mk(cyl(0.032, 0.03, 16), brass());
  hub.position.set(0, Y, d / 2 + 0.03);
  root.add(body, rim, face, hub);
  const bell = (sx) => {
    const g = new THREE.Group();
    const bellProf = [[0.001, 0], [0.15, 0]];
    for (let i = 1; i <= 7; i++) {
      const a = ((i / 7) * Math.PI) / 2;
      bellProf.push([0.15 * Math.cos(a), 0.11 * Math.sin(a)]);
    }
    const b = up(mk(lathe(bellProf, 28), brass()));
    const nut = mk(cyl(0.024, 0.03, 12), brass());
    up(nut);
    nut.position.y = 0.12;
    g.add(b, nut);
    g.position.set(sx * 0.21, Y + r - 0.035, 0);
    g.rotation.z = -sx * 0.6;
    root.add(g);
    return g;
  };
  const bells = [bell(-1), bell(1)];
  const hammer = new THREE.Group();
  hammer.add(up(mk(cyl(0.012, 0.17, 8), steel())));
  const ball = mk(ellipsoid(0.034, 0.034, 12, 8), steel());
  ball.position.y = 0.1;
  hammer.add(ball);
  hammer.position.set(0, Y + r + 0.055, 0);
  // two legs that end in rubber feet on the desk
  const feet = mk(merged([seg([-0.2, 0.12, 0], [-0.3, 0.034, 0], 0.03, 10), seg([0.2, 0.12, 0], [0.3, 0.034, 0], 0.03, 10)]), plastic('#1b1e22'));
  const pads = mk(merged([[cyl(0.046, 0.03, 14), M4(-0.3, 0.015, 0, -Math.PI / 2)], [cyl(0.046, 0.03, 14), M4(0.3, 0.015, 0, -Math.PI / 2)]]), plastic('#15171a', { rough: 0.8 }));
  root.add(hammer, feet, pads);
  root.userData = {
    set(hh, mm) {
      hour.rotation.z = -(hh / 12) * TAU;
      minute.rotation.z = -(mm / 60) * TAU;
    },
    ring(k, t) {
      const s = Math.sin(t * 38) * 0.045 * clamp01(k);
      root.rotation.z = s;
      // the foot that goes down stays on the desk
      root.position.y = Math.abs(s) * 0.3;
      bells[0].rotation.z = 0.6 + s * 2;
      bells[1].rotation.z = -0.6 + s * 2;
    },
  };
  root.userData.set(10, 10);
  return root;
}

// ------------------------------------------------------------------ the report: bars and tiles
/**
 * A bar of a bar chart: a rounded prism of height h whose foot is at y = 0, a glossy cap and a flag
 * with its value. userData.set(k) grows it (0..1); the cap and the flag ride on its top.
 */
export function buildBar(h, hex, w = 0.5, label = '') {
  const root = new THREE.Group();
  const r = Math.min(0.06, h * 0.45, w * 0.45);
  const sp = slabParts(w, h, w, r, Math.min(0.03, r * 0.5), 6, 3);
  const m = plastic(hex, { rough: 0.42, env: 0.25, coat: 0.25, coatRough: 0.1 });
  const body = new THREE.Group();
  const slab = new THREE.Group();
  slab.add(mk(sp.front, m), mk(sp.back, m), mk(sp.side, m));
  slab.position.y = h / 2;
  body.add(slab);
  root.add(body);
  const cs = slabParts(w + 0.03, w + 0.03, 0.035, 0.05, 0.012, 4, 2);
  const capM = plastic(hex, { rough: 0.22, env: 0.4, coat: 0.7, coatRough: 0.05 });
  const cap = new THREE.Group();
  cap.add(mk(cs.front, capM), mk(cs.back, capM), mk(cs.side, capM));
  flat(cap);
  root.add(cap);
  const flag = new THREE.Group();
  const pole = up(mk(cyl(0.011, 0.16, 8), steel()));
  pole.position.y = 0.08;
  const plate = rslab(0.46, 0.21, 0.022, 0.035, paper('#fbf8f1', { rough: 0.6 }));
  plate.position.set(0, 0.16 + 0.1, 0);
  const face = mk(
    quad(0.42, 0.17),
    mat({
      tex: tex(
        cv(336, 136, (g, cw, ch) => {
          g.fillStyle = '#fbf8f1';
          g.fillRect(0, 0, cw, ch);
          g.fillStyle = hex;
          g.fillRect(0, ch - 16, cw, 16);
          g.fillStyle = '#1b1e24';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          let fs = 84;
          g.font = `800 ${fs}px Inter`;
          const tw = g.measureText(label).width;
          if (tw > cw * 0.9) {
            fs = Math.floor((fs * cw * 0.9) / tw);
            g.font = `800 ${fs}px Inter`;
          }
          g.fillText(label, cw / 2, (ch - 16) / 2 + 4);
        }),
        { mips: true },
      ),
      rough: 0.6,
      env: 0.05,
    }),
  );
  face.position.set(0, 0.16 + 0.1, 0.0125);
  flag.add(pole, plate, face);
  root.add(flag);
  root.userData = {
    h,
    set(k) {
      const kk = Math.max(0.001, k);
      body.scale.y = kk;
      cap.position.y = h * kk + 0.0175;
      flag.position.y = h * kk + 0.035;
    },
  };
  root.userData.set(1);
  return root;
}
/** A grid of small report tiles lying on the desk. userData.tiles = [{ mesh, i, j }] in row-major order. */
export function buildTiles(cols, rows, pitch = 0.44) {
  const root = new THREE.Group();
  const sp = slabParts(0.36, 0.36, 0.06, 0.05, 0.02, 4, 2);
  // the top of a tile is a little report: a heading and four lines
  const sheet = (bg, ink, bar) =>
    tex(
      cv(128, 128, (g, w) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, w, w);
        g.fillStyle = bar;
        rrect(g, 16, 18, 46, 13, 4);
        g.fill();
        g.fillStyle = ink;
        for (let i = 0; i < 4; i++) {
          rrect(g, 16, 46 + i * 17, i === 3 ? 58 : 96, 7, 3);
          g.fill();
        }
      }),
      { mips: true },
    );
  const plain = mat({ tex: sheet('#ece7db', 'rgba(60,66,78,0.30)', 'rgba(60,66,78,0.44)'), rough: 0.84, env: 0.04 });
  const red = mat({ tex: sheet('#d9634f', 'rgba(255,240,230,0.55)', 'rgba(255,240,230,0.82)'), rough: 0.84, env: 0.04 });
  const under = paper('#e4dfd2');
  const side = paper('#cfc8b6');
  const tiles = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const mesh = new THREE.Group();
      const top = (i * 7 + j * 3) % 11 === 0 ? red : plain;
      mesh.add(mk(sp.front, top), mk(sp.back, under), mk(sp.side, side));
      flat(mesh);
      mesh.position.set((i - (cols - 1) / 2) * pitch, 0.03, j * pitch);
      mesh.visible = false;
      root.add(mesh);
      tiles.push({ mesh, i, j });
    }
  root.userData = { tiles, cols, rows, pitch };
  return root;
}

// ------------------------------------------------------------------ the bundles of banknotes
/** A bundle of banknotes with a paper band; its foot is at y = 0. */
export function buildMoney() {
  const root = new THREE.Group();
  const sp = slabParts(0.92, 0.46, 0.11, 0.015, 0.01, 4, 2);
  const body = new THREE.Group();
  body.add(mk(sp.front, paper('#c56a5c', { rough: 0.8 })), mk(sp.back, paper('#c56a5c', { rough: 0.8 })), mk(sp.side, paper('#b45d50', { rough: 0.85 })));
  flat(body);
  body.position.y = 0.055;
  const top = mk(
    quad(0.9, 0.44),
    mat({
      tex: tex(
        cv(360, 176, (g, w, h) => {
          g.fillStyle = '#c56a5c';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#e7b3a6';
          g.lineWidth = 4;
          rrect(g, 10, 10, w - 20, h - 20, 8);
          g.stroke();
          g.fillStyle = '#f1d9cf';
          g.font = '800 44px Inter';
          g.textBaseline = 'middle';
          g.fillText('Rp', 26, 58);
          g.beginPath();
          g.arc(w - 64, h / 2, 34, 0, TAU);
          g.stroke();
        }),
      ),
      rough: 0.8,
      env: 0.04,
    }),
  );
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.113;
  const band = mk(box(0.16, 0.116, 0.468), paper('#efe6d2'));
  band.position.y = 0.058;
  const strap = mk(
    quad(0.16, 0.468),
    mat({
      tex: tex(
        cv(96, 280, (g, w, h) => {
          g.fillStyle = '#efe6d2';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = 'rgba(120,96,60,0.6)';
          g.lineWidth = 3;
          g.strokeRect(7, 7, w - 14, h - 14);
          g.beginPath();
          g.arc(w / 2, h / 2, 30, 0, TAU);
          g.stroke();
          g.fillStyle = '#7a5a34';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = '800 30px Inter';
          g.fillText('Rp', w / 2, h / 2 + 2);
          g.font = '700 15px Inter';
          g.fillText('BANK', w / 2, h / 2 - 62);
          g.fillText('100.000', w / 2, h / 2 + 62);
        }),
        { mips: true },
      ),
      rough: 0.8,
      env: 0.04,
    }),
  );
  strap.rotation.x = -Math.PI / 2;
  strap.position.y = 0.118;
  root.add(body, top, band, strap);
  return root;
}

// ------------------------------------------------------------------ the leaning card
/** A standing card that leans back; its picture is drawn by o.draw(g, w, h). userData.lit(k, hex). */
export function buildLeanCard(o = {}) {
  const root = new THREE.Group();
  const W = o.w || 0.86;
  const H = o.h || 0.56;
  const lean = 0.22;
  const card = new THREE.Group();
  card.rotation.x = -lean;
  root.add(card);
  const slab = rslab(W, H, 0.03, 0.04, paper(o.hex || '#f6f2e9'));
  slab.position.y = H / 2 + 0.03;
  card.add(slab);
  const q = mk(quad(W - 0.04, H - 0.04), mat({ tex: tex(cv(Math.round((W - 0.04) * 500), Math.round((H - 0.04) * 500), o.draw)), rough: 0.6, env: 0.08 }));
  q.position.set(0, H / 2 + 0.03, 0.019);
  card.add(q);
  const band = litBand(W, 0.045, 0.05);
  band.mesh.position.set(0, H + 0.03, 0);
  card.add(band.mesh);
  const foot = mk(box(W * 0.7, 0.03, 0.34), steel());
  foot.position.set(0, 0.015, -0.1);
  root.add(foot, mk(merged([seg([0, 0.02, -0.24], [0, H * 0.8 * Math.cos(lean), -H * 0.8 * Math.sin(lean) - 0.03], 0.016, 6)]), steel()));
  root.userData = { lit: band.lit };
  return root;
}

// ------------------------------------------------------------------ fingertip
/** A fingertip: the tip is at the origin, the finger extends along -z (after the half turn inside). */
export function buildFinger() {
  const root = new THREE.Group();
  const FLAT = 0.86;
  // radius along the finger: the pad, two joints, the knuckle, then the long part towards the hand
  const prof = [
    [0.001, 0],
    [0.039, 0.008],
    [0.067, 0.03],
    [0.085, 0.065],
    [0.095, 0.11],
    [0.099, 0.17],
    [0.098, 0.27],
    [0.102, 0.33],
    [0.099, 0.39],
    [0.1, 0.5],
    [0.107, 0.64],
    [0.112, 0.69],
    [0.108, 0.74],
    [0.113, 0.9],
    [0.12, 1.15],
    [0.127, 1.45],
    [0.131, 1.75],
    [0.001, 1.76],
  ];
  const len = prof.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - prof[i][0], p[1] - prof[i][1]), 0);
  /** Share of the profile length at z (the texture's v). */
  const vAt = (z) => {
    let s = 0;
    for (let i = 1; i < prof.length; i++) {
      const l = Math.hypot(prof[i][0] - prof[i - 1][0], prof[i][1] - prof[i - 1][1]);
      if (z <= prof[i][1]) return (s + (l * (z - prof[i - 1][1])) / (prof[i][1] - prof[i - 1][1])) / len;
      s += l;
    }
    return 1;
  };
  const skinTex = tex(
    cv(256, 512, (g, w, h) => {
      g.fillStyle = '#d9a180';
      g.fillRect(0, 0, w, h);
      // the tip and the pad are redder
      const tip = g.createLinearGradient(0, 0, 0, h * 0.16);
      tip.addColorStop(0, 'rgba(222,128,112,0.42)');
      tip.addColorStop(1, 'rgba(222,128,112,0)');
      g.fillStyle = tip;
      g.fillRect(0, 0, w, h * 0.16);
      const pad = g.createLinearGradient(0, 0, w, 0);
      pad.addColorStop(0.25, 'rgba(222,128,112,0)');
      pad.addColorStop(0.75, 'rgba(222,128,112,0.26)');
      pad.addColorStop(1, 'rgba(222,128,112,0)');
      g.fillStyle = pad;
      g.fillRect(0, 0, w, h);
      // the creases of the two joints: deeper on the pad side (u = 0.75), a blush on the knuckle (u = 0.25)
      for (const [z, n] of [[0.33, 2], [0.69, 3]]) {
        const y = vAt(z) * h;
        for (let i = 0; i < n; i++) {
          const yy = y + (i - (n - 1) / 2) * 7;
          g.fillStyle = 'rgba(150,84,66,0.20)';
          g.fillRect(0, yy - 1.5, w, 3);
          g.fillStyle = 'rgba(150,84,66,0.26)';
          g.fillRect(w * 0.5, yy - 1.5, w * 0.5, 3);
        }
        const kn = g.createRadialGradient(w * 0.25, y, 2, w * 0.25, y, 46);
        kn.addColorStop(0, 'rgba(214,120,104,0.30)');
        kn.addColorStop(1, 'rgba(214,120,104,0)');
        g.fillStyle = kn;
        g.fillRect(0, y - 50, w, 100);
      }
      const rnd = seeded(11);
      for (let i = 0; i < 900; i++) {
        g.fillStyle = rnd() > 0.5 ? 'rgba(255,236,220,0.05)' : 'rgba(120,70,50,0.05)';
        g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 5, 1.5);
      }
      // the far end fades out, so that the finger never shows a cut end in the picture
      g.globalCompositeOperation = 'destination-in';
      const fade = g.createLinearGradient(0, h * 0.32, 0, h * 0.8);
      fade.addColorStop(0, 'rgba(0,0,0,1)');
      fade.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = fade;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    }),
    { mips: true },
  );
  const skin = mat({ tex: skinTex, texAlpha: true, rough: 0.58, env: 0.12 });
  const m = mk(lathe(prof, 24), skin);
  m.rotation.y = Math.PI;
  m.scale.y = FLAT;
  root.add(m);
  const rad = (z) => {
    for (let i = 1; i < prof.length; i++) if (z <= prof[i][1]) return lerp(prof[i - 1][0], prof[i][0], (z - prof[i - 1][1]) / (prof[i][1] - prof[i - 1][1]));
    return prof[prof.length - 1][0];
  };
  // the nail: rounded at the free edge and at the root, a little above the skin
  const ni = 10;
  const nj = 8;
  const pos = [];
  const nor = [];
  const uvs = [];
  const P = [];
  for (let j = 0; j <= nj; j++)
    for (let i = 0; i <= ni; i++) {
      const a = lerp(-0.82, 0.82, i / ni);
      const e = (a / 0.82) ** 2;
      const z = lerp(0.018 + 0.04 * e, 0.17 - 0.03 * e, j / nj);
      const r = rad(z) + 0.0045;
      P.push({ p: [Math.sin(a) * r, Math.cos(a) * r * FLAT, z], n: [Math.sin(a), Math.cos(a), 0], uv: [i / ni, j / nj] });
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
  const nailTex = tex(
    cv(128, 128, (g2, w, h) => {
      g2.fillStyle = '#f1cfc4';
      g2.fillRect(0, 0, w, h);
      g2.fillStyle = '#fbf0ea';
      g2.fillRect(0, 0, w, h * 0.13);
      g2.beginPath();
      g2.ellipse(w / 2, h, w * 0.3, h * 0.2, 0, 0, TAU);
      g2.fill();
      g2.fillStyle = 'rgba(255,255,255,0.18)';
      g2.fillRect(w * 0.36, h * 0.2, w * 0.1, h * 0.6);
    }),
    { mips: true },
  );
  const nail = mk(g, mat({ tex: nailTex, rough: 0.22, env: 0.4, coat: 0.8, coatRough: 0.06, double: true }));
  nail.rotation.y = Math.PI;
  root.add(nail);
  return root;
}
