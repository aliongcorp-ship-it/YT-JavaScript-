// stage.js — the props of the home desk of this short: the panelled wall, the phone stand, the
// plaques and the numbered tokens, the data safe, the password card, the laptop, the smart
// speaker, the alarm clock, the bars and tiles of the report, the bundles of banknotes and the
// leaning card. Everything is built in code; no image files.
// Local frame: x right, y up, +z towards the viewer; y = 0 is the desk top.
import { THREE, box, lathe, quad, cyl, ring, dome, slabParts, extrude, mat, tex, lin } from '../../web/engine/pro3d.js';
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
  const foot = mk(box(w * 0.72, 0.02, d + 0.14), steel());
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

// ------------------------------------------------------------------ the laptop
export const LAPTOP = { w: 3.0, d: 2.0, t: 0.07, sw: 2.8, sh: 1.75, lean: 0.28 };
function deckCanvas(g, w, h) {
  g.fillStyle = '#aab0b9';
  g.fillRect(0, 0, w, h);
  const kx = w * 0.07;
  const ky = h * 0.07;
  const kw = w * 0.86;
  const kh = h * 0.56;
  rrect(g, kx - 8, ky - 8, kw + 16, kh + 16, 12);
  g.fillStyle = '#8f959e';
  g.fill();
  const rows = [14, 14, 13, 12, 9];
  const gap = 6;
  const rh = (kh - gap * 4) / 5;
  rows.forEach((n, r) => {
    const kw2 = (kw - gap * (n - 1)) / n;
    for (let i = 0; i < n; i++) {
      const space = r === 4 && i === 3;
      if (r === 4 && i > 3 && i < 7) continue;
      const ww = space ? kw2 * 4 + gap * 3 : kw2;
      rrect(g, kx + i * (kw2 + gap), ky + r * (rh + gap), ww, rh, 6);
      g.fillStyle = '#1b1e24';
      g.fill();
    }
  });
  rrect(g, w * 0.36, h * 0.72, w * 0.28, h * 0.22, 10);
  g.fillStyle = '#9da3ad';
  g.fill();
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
  const deck = mk(quad(w - 0.14, d - 0.14), mat({ tex: tex(cv(1024, 660, deckCanvas)), rough: 0.5, env: 0.2 }));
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
  lid.add(slab, bezel, screen);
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
export const SPEAKER = { r: 0.4, h: 0.95 };
/**
 * A smart speaker in fabric. userData.ring(k, hex) lights the ring on top; userData.ripple(t, k, hex)
 * sends three rings outwards, as sound does.
 */
export function buildSpeaker() {
  const { r, h } = SPEAKER;
  const root = new THREE.Group();
  const prof = [
    [0.001, 0],
    [r - 0.05, 0],
    [r, 0.05],
    [r, h - 0.06],
    [r - 0.04, h],
    [0.001, h],
  ];
  const body = mk(lathe(prof, 44), mat({ color: lin('#3d424b'), rough: 0.92, env: 0.04, bump: { k: 300, a: 0.08, axis: 'y' } }));
  up(body);
  const cap = mk(cyl(r - 0.05, 0.012, 40), plastic('#1b1e23', { rough: 0.35, env: 0.3 }));
  up(cap);
  cap.position.y = h + 0.004;
  const OFF = lin('#2a2d33');
  const ringM = mat({ color: OFF, rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const rg = mk(ring(r - 0.07, r - 0.13, h + 0.008, h + 0.016, 48), ringM);
  up(rg);
  root.add(body, cap, rg);
  const rip = [];
  for (let i = 0; i < 3; i++) {
    const m = mat({ color: [1, 1, 1], rough: 0.5, env: 0.1, emissive: [0, 0, 0], alpha: 0 });
    const mesh = mk(ring(1, 0.93, 0, 0.004, 64), m);
    up(mesh);
    mesh.position.y = h + 0.03;
    mesh.visible = false;
    root.add(mesh);
    rip.push({ mesh, m });
  }
  root.userData = {
    ring(k, hex = '#7fd1a8') {
      const c = lin(hex);
      ringM.emissive = c.map((v) => v * 1.5 * clamp01(k));
      ringM.color = k > 0.02 ? c.map((v) => v * (0.3 + 0.7 * k)) : OFF;
    },
    ripple(t, k = 1, hex = '#7fd1a8') {
      const c = lin(hex);
      rip.forEach(({ mesh, m }, i) => {
        const u = (t * 0.55 + i / 3) % 1;
        // the rings stay close to the speaker (under 0.8): further out they would pass in front of
        // the phone that stands next to it and run out of the frame
        const a = k * Math.pow(1 - u, 1.6);
        mesh.visible = a > 0.01;
        mesh.scale.setScalar(0.38 + u * 0.42);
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
  g.fillStyle = '#f6f2e9';
  g.beginPath();
  g.arc(w / 2, h / 2, w / 2 - 2, 0, TAU);
  g.fill();
  g.strokeStyle = '#2a2d33';
  g.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const r0 = w * (i % 3 === 0 ? 0.35 : 0.4);
    const r1 = w * 0.45;
    g.lineWidth = i % 3 === 0 ? 12 : 6;
    g.beginPath();
    g.moveTo(w / 2 + Math.sin(a) * r0, h / 2 - Math.cos(a) * r0);
    g.lineTo(w / 2 + Math.sin(a) * r1, h / 2 - Math.cos(a) * r1);
    g.stroke();
  }
}
/** An alarm clock. userData.set(hour, minute) turns the hands; userData.ring(k, t) shakes it. */
export function buildClock() {
  const { r, d } = CLOCK;
  const root = new THREE.Group();
  const Y = r + 0.12;
  const body = mk(cyl(r, d, 48), mat({ color: lin('#c4553f'), rough: 0.35, env: 0.3, coat: 0.5, coatRough: 0.08 }));
  body.position.y = Y;
  const rim = mk(ring(r + 0.012, r - 0.05, d / 2 - 0.01, d / 2 + 0.012, 48), brass());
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
  const hour = hand(0.2, 0.036, 0.014);
  const minute = hand(0.3, 0.026, 0.024);
  const hub = mk(cyl(0.032, 0.03, 16), brass());
  hub.position.set(0, Y, d / 2 + 0.03);
  root.add(body, rim, face, hub);
  const bell = (sx) => {
    const g = new THREE.Group();
    const b = mk(dome(0.15, 0, 0.11, 24, 6), brass());
    up(b);
    g.add(b);
    g.position.set(sx * 0.21, Y + r - 0.035, 0);
    g.rotation.z = -sx * 0.6;
    root.add(g);
    return g;
  };
  const bells = [bell(-1), bell(1)];
  const hammer = mk(cyl(0.02, 0.2, 8), steel());
  up(hammer);
  hammer.position.set(0, Y + r + 0.06, 0);
  const feet = mk(merged([seg([-0.2, 0.1, 0], [-0.31, 0, 0], 0.035, 10), seg([0.2, 0.1, 0], [0.31, 0, 0], 0.035, 10)]), plastic('#1b1e22'));
  root.add(hammer, feet);
  root.userData = {
    set(hh, mm) {
      hour.rotation.z = -(hh / 12) * TAU;
      minute.rotation.z = -(mm / 60) * TAU;
    },
    ring(k, t) {
      const s = Math.sin(t * 38) * 0.045 * clamp01(k);
      root.rotation.z = s;
      bells[0].rotation.z = 0.6 + s * 2;
      bells[1].rotation.z = -0.6 + s * 2;
    },
  };
  root.userData.set(10, 10);
  return root;
}

// ------------------------------------------------------------------ the report: bars and tiles
/** A bar of a bar chart: a rounded prism of height h whose foot is at y = 0. userData.set(k) grows it (0..1). */
export function buildBar(h, hex, w = 0.5) {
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
  root.userData = {
    h,
    set(k) {
      body.scale.y = Math.max(0.001, k);
    },
  };
  return root;
}
/** A grid of small report tiles lying on the desk. userData.tiles = [{ mesh, i, j }] in row-major order. */
export function buildTiles(cols, rows, pitch = 0.44) {
  const root = new THREE.Group();
  const sp = slabParts(0.36, 0.36, 0.06, 0.05, 0.015, 4, 2);
  const plain = paper('#ece7db');
  const side = paper('#d9d2c2');
  const red = paper('#d9634f');
  const tiles = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const mesh = new THREE.Group();
      const top = (i * 7 + j * 3) % 11 === 0 ? red : plain;
      mesh.add(mk(sp.front, top), mk(sp.back, plain), mk(sp.side, side));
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
  root.add(body, top, band);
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
