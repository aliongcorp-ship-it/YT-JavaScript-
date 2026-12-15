// stage.js — the props of the home desk of this short: the panelled wall, the phone stand, the
// plaques and the numbered tokens, the Wi-Fi router, the submarine cable in its layers, the sea
// model with its ship and anchor, the network board, the satellite, the bars and tiles of the
// report and the leaning cards. Everything is built in code; no image files.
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
 * video, mic, chat, bank, coin, cross, clock, bell, car, user, phoneoff, call, card, photo, mask, crack, anchor, boat, cut, link, quake.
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
  } else if (name === 'anchor') {
    g.beginPath();
    g.arc(x, y - s * 0.33, s * 0.07, 0, TAU);
    g.stroke();
    line([[0, -0.26], [0, 0.38]]);
    line([[-0.18, -0.14], [0.18, -0.14]]);
    g.beginPath();
    g.arc(x, y + s * 0.08, s * 0.3, Math.PI * 0.12, Math.PI * 0.88);
    g.stroke();
    line([[-0.29, 0.19], [-0.36, 0.06]]);
    line([[0.29, 0.19], [0.36, 0.06]]);
  } else if (name === 'boat') {
    line([[-0.42, 0.12], [-0.28, 0.36], [0.28, 0.36], [0.42, 0.12], [-0.42, 0.12]]);
    line([[-0.18, 0.12], [-0.18, -0.12], [0.08, -0.12], [0.08, 0.12]]);
    line([[0.22, 0.12], [0.22, -0.32]]);
  } else if (name === 'cut') {
    line([[-0.28, -0.3], [0.22, 0.2]]);
    line([[0.28, -0.3], [-0.22, 0.2]]);
    g.beginPath();
    g.arc(x - s * 0.28, y + s * 0.3, s * 0.09, 0, TAU);
    g.stroke();
    g.beginPath();
    g.arc(x + s * 0.28, y + s * 0.3, s * 0.09, 0, TAU);
    g.stroke();
  } else if (name === 'link') {
    rrect(g, x - s * 0.38, y - s * 0.15, s * 0.4, s * 0.3, s * 0.15);
    g.stroke();
    rrect(g, x - s * 0.02, y - s * 0.15, s * 0.4, s * 0.3, s * 0.15);
    g.stroke();
  } else if (name === 'quake') {
    line([[-0.42, 0.3], [-0.2, 0.3], [-0.1, -0.22], [0.02, 0.2], [0.12, -0.08], [0.2, 0.3], [0.42, 0.3]]);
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

// ------------------------------------------------------------------ the Wi-Fi router
export const ROUTER = { w: 1.5, d: 0.95, h: 0.2 };
function routerTop(g, w, h) {
  g.fillStyle = '#1b1e24';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#0d0f12';
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 14; i++) {
      rrect(g, 46 + i * 31, 56 + j * 23, 20, 8, 4);
      g.fill();
    }
}
/**
 * A Wi-Fi router: a matte body on four feet, four antennas at the back and a row of five lights on
 * its front edge. userData.led(i, k, hex) lights light i (0 power, 1 wifi, 2 lan, 3 internet,
 * 4 guest); the lights are numbered from the left.
 */
export function buildRouter() {
  const { w, d, h } = ROUTER;
  const root = new THREE.Group();
  const Y = h / 2 + 0.03;
  const body = flat(rslab(w, d, h, 0.14, plastic('#22262d', { rough: 0.5, env: 0.22 })));
  body.position.y = Y;
  const top = mk(quad(w - 0.16, d - 0.16), mat({ tex: tex(cv(512, 320, routerTop), { mips: true }), rough: 0.55, env: 0.12 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = Y + h / 2 + 0.002;
  root.add(body, top);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const f = up(mk(cyl(0.06, 0.03, 12), plastic('#121418', { rough: 0.8 })));
      f.position.set(sx * (w / 2 - 0.2), 0.015, sz * (d / 2 - 0.18));
      root.add(f);
    }
  const ant = (x, rz) => {
    const g = new THREE.Group();
    const rod = up(mk(cyl(0.03, 0.95, 12, 0.02), plastic('#17191d', { rough: 0.42, env: 0.3 })));
    rod.position.y = 0.475;
    const hinge = up(mk(cyl(0.05, 0.12, 14), plastic('#17191d', { rough: 0.5 })));
    g.add(rod, hinge);
    g.position.set(x, Y + h / 2, z0);
    g.rotation.z = rz;
    root.add(g);
  };
  const z0 = -d / 2 + 0.1;
  ant(-0.52, 0.1);
  ant(-0.18, -0.04);
  ant(0.18, 0.04);
  ant(0.52, -0.1);
  const OFF = lin('#2a2d33');
  const leds = [];
  for (let i = 0; i < 5; i++) {
    const m = mat({ color: OFF, rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
    const q = mk(box(0.07, 0.028, 0.012), m);
    q.position.set(-0.44 + i * 0.22, Y, d / 2 + 0.004);
    root.add(q);
    leds.push(m);
  }
  root.userData = {
    led(i, k, hex = '#7fd1a8') {
      const c = lin(hex);
      const kk = clamp01(k);
      leds[i].emissive = c.map((v) => v * 1.6 * kk);
      leds[i].color = kk > 0.02 ? c.map((v) => v * (0.3 + 0.7 * kk)) : OFF;
    },
  };
  for (let i = 0; i < 5; i++) root.userData.led(i, 0);
  return root;
}

// ------------------------------------------------------------------ the submarine cable
export const CABLE = { r: 0.34, len: 3.1 };
const FIBRES = ['#4da3ff', '#ff9d42', '#3ddc97', '#c98b5a', '#9aa1ad', '#f4efe4', '#ff5d73', '#b08cff'];
/** A closed cylinder along x from xa to xb, its axis at height y. */
function xcyl(xa, xb, rad, material, y, seg = 40) {
  const L = xb - xa;
  const m = mk(lathe([[0.001, -L / 2], [rad, -L / 2], [rad, L / 2], [0.001, L / 2]], seg), material);
  m.rotation.y = Math.PI / 2;
  m.position.set((xa + xb) / 2, y, 0);
  return m;
}
/**
 * A submarine cable, stripped step by step along +x: the plastic jacket, the steel wires, the copper
 * tube, the steel tube and the glass fibres. Its middle is at x = 0, it lies on the desk.
 * userData.x = { jacket, steel, copper, tube, fibre }: the middle of each layer.
 */
export function buildCableCut() {
  const { r, len } = CABLE;
  const root = new THREE.Group();
  const X = { jacket: -1.05, steel: -0.22, copper: 0.4, tube: 0.9, fibre: 1.33 };
  const jacket = plastic('#14161a', { rough: 0.5, env: 0.25 });
  const wire = steel({ color: lin('#b4bac3'), rough: 0.34 });
  const copper = mat({ color: lin('#c97b45'), rough: 0.3, metal: 1, env: 0.8 });
  const tube = steel({ color: lin('#cfd4db'), rough: 0.3 });
  root.add(xcyl(-1.55, -0.55, r, jacket, r, 56));
  root.add(xcyl(-0.55, 0.1, 0.215, plastic('#2a2e35', { rough: 0.7 }), r));
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    const w = xcyl(-0.55, 0.1, 0.046, wire, r + Math.sin(a) * 0.262, 10);
    w.position.z = Math.cos(a) * 0.262;
    root.add(w);
  }
  root.add(xcyl(0.1, 0.7, 0.17, copper, r));
  root.add(xcyl(0.7, 1.1, 0.105, tube, r));
  root.add(xcyl(1.1, 1.55, 0.03, plastic('#f1ede4', { rough: 0.5 }), r, 10));
  const fib = [];
  FIBRES.forEach((hex, i) => {
    const a = (i / 8) * TAU;
    const m = mat({ color: lin(hex), rough: 0.3, env: 0.4, emissive: lin(hex).map((v) => v * 0.22) });
    const f = xcyl(1.1, 1.55, 0.021, m, r + Math.sin(a) * 0.062, 8);
    f.position.z = Math.cos(a) * 0.062;
    root.add(f);
    fib.push([m, hex]);
  });
  // the cut face at the far left: the layers as rings
  [[0.3, wire], [0.17, copper], [0.105, tube]].forEach(([rad, m], i) => {
    const d = mk(cyl(rad, 0.004, 40), m);
    d.rotation.y = -Math.PI / 2;
    d.position.set(-1.552 - i * 0.004, r, 0);
    root.add(d);
  });
  root.userData = {
    x: X,
    len,
    /** The light that runs through the fibres (0..1). */
    glow(k) {
      const kk = clamp01(k);
      for (const [m, hex] of fib) m.emissive = lin(hex).map((v) => v * (0.22 + 1.3 * kk));
    },
  };
  return root;
}
/** A folding rule standing on a foot: its zero mark is at the desk, one mark every 0.34 units. */
export function buildRuler() {
  const root = new THREE.Group();
  const W = 0.22;
  const H = 0.86;
  const slab = rslab(W, H, 0.02, 0.02, plastic('#e2b33c', { rough: 0.5, env: 0.2 }));
  slab.position.y = H / 2;
  const face = mk(
    quad(W - 0.01, H - 0.01),
    mat({
      tex: tex(
        cv(176, 688, (g, w, h) => {
          g.fillStyle = '#e9bd45';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#1b1e24';
          const yOf = (u) => h - (u / H) * h;
          for (let i = 0; i <= 20; i++) {
            const long = i % 10 === 0;
            const mid = i % 5 === 0;
            const len = long ? 72 : mid ? 50 : 30;
            g.fillRect(w - len, yOf((i / 20) * 0.68) - (long ? 3 : 2), len, long ? 6 : 4);
          }
          g.textAlign = 'left';
          g.textBaseline = 'middle';
          g.font = '800 56px Inter';
          [['0', 0.03], ['1', 0.34], ['2', 0.68]].forEach(([s, u]) => g.fillText(s, 24, yOf(u)));
          g.font = '700 30px Inter';
          g.fillText('cm', 24, yOf(0.8));
        }),
        { mips: true },
      ),
      rough: 0.5,
      env: 0.1,
    }),
  );
  face.position.set(0, H / 2, 0.0115);
  const foot = mk(box(W + 0.04, 0.02, 0.2), plastic('#e2b33c', { rough: 0.5, env: 0.2 }));
  foot.position.set(0, 0.01, -0.03);
  root.add(slab, face, foot);
  return root;
}
/** A label on a thin pole; the plate faces +z, the foot is at the origin. */
export function buildFlag(text, hex = '#5aa9f0') {
  const root = new THREE.Group();
  const H = 1.0;
  const pole = up(mk(cyl(0.012, H, 8), steel()));
  pole.position.y = H / 2;
  const foot = up(mk(cyl(0.09, 0.02, 20), steel()));
  foot.position.y = 0.01;
  const plate = rslab(0.7, 0.27, 0.024, 0.04, paper('#fbf8f1', { rough: 0.6 }));
  plate.position.set(0, H + 0.1, 0);
  const face = mk(
    quad(0.66, 0.23),
    mat({
      tex: tex(
        cv(528, 184, (g, cw, ch) => {
          g.fillStyle = '#fbf8f1';
          g.fillRect(0, 0, cw, ch);
          g.fillStyle = hex;
          g.fillRect(0, ch - 20, cw, 20);
          g.fillStyle = '#1b1e24';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          let fs = 84;
          g.font = `800 ${fs}px Inter`;
          const tw = g.measureText(text).width;
          if (tw > cw * 0.9) {
            fs = Math.floor((fs * cw * 0.9) / tw);
            g.font = `800 ${fs}px Inter`;
          }
          g.fillText(text, cw / 2, (ch - 20) / 2 + 4);
        }),
        { mips: true },
      ),
      rough: 0.6,
      env: 0.05,
    }),
  );
  face.position.set(0, H + 0.1, 0.013);
  root.add(pole, foot, plate, face);
  return root;
}
/** A cable that has parted in the middle: two jackets with their fibres sticking out of the break. */
export function buildBrokenCable(o = {}) {
  const r = o.r ?? 0.2;
  const gap = o.gap ?? 0.36;
  const L = o.len ?? 1.25;
  const root = new THREE.Group();
  const jm = plastic('#14161a', { rough: 0.5, env: 0.25 });
  const cu = mat({ color: lin('#c97b45'), rough: 0.3, metal: 1, env: 0.8 });
  for (const sx of [-1, 1]) {
    const g = new THREE.Group();
    const body = mk(lathe([[0.001, 0], [r, 0], [r, L], [0.001, L]], 40), jm);
    body.rotation.y = (sx * Math.PI) / 2;
    g.add(body);
    const collar = mk(ring(0.15, 0.09, -0.012, 0.012, 28), cu);
    g.add(collar);
    FIBRES.slice(0, 6).forEach((hex, i) => {
      const a = (i / 6) * TAU;
      const f = mk(cyl(0.016, 0.16, 8), mat({ color: lin(hex), rough: 0.3, env: 0.4, emissive: lin(hex).map((v) => v * 0.25) }));
      f.position.set(Math.cos(a) * 0.06, Math.sin(a) * 0.06, -0.07);
      f.rotation.set(Math.sin(a) * 0.22, -Math.cos(a) * 0.22, 0);
      g.add(f);
    });
    g.position.set((sx * gap) / 2, r, 0);
    root.add(g);
  }
  root.userData = { gap, r };
  return root;
}

// ------------------------------------------------------------------ the sea model
export const SEA = { x: 1.5, z: 0.95, h: 0.22, wy: 1.5, wz0: -1.0, wz1: -0.05, cz: 0.1, cr: 0.07 };
function sandCanvas(g, w, h) {
  const rnd = seeded(71);
  g.fillStyle = '#c7ab7b';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) {
    g.fillStyle = rnd() > 0.5 ? `rgba(255,240,205,${0.05 + rnd() * 0.1})` : `rgba(96,70,36,${0.05 + rnd() * 0.1})`;
    g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 1.5 + rnd() * 2);
  }
  for (let j = 0; j < 14; j++) {
    const y = (j + 0.5) * (h / 14);
    g.strokeStyle = 'rgba(110,82,44,0.22)';
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x <= w; x += 16) {
      const yy = y + 7 * Math.sin(x * 0.012 + j * 1.7) + 4 * Math.sin(x * 0.031 + j);
      if (x) g.lineTo(x, yy);
      else g.moveTo(x, yy);
    }
    g.stroke();
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(${90 + rnd() * 50},${80 + rnd() * 40},${70 + rnd() * 30},0.5)`;
    g.beginPath();
    g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 5, 2 + rnd() * 3, 0, 0, TAU);
    g.fill();
  }
}
/**
 * A model of the sea: the seabed with a cable on it, the surface of the water above on four posts.
 * The cable is in two parts. userData.cable({ lift, cut, piece }): the right-hand part rises at its
 * free end (lift 0..1), loses its damaged end (cut 0..1) and gets a new piece spliced on (piece
 * 0..1). userData.end() is the free end of the right-hand part, userData.mid() the middle of the
 * break (both in the local frame).
 */
export function buildDiorama() {
  const { x, z, h, wy, wz0, wz1, cz, cr } = SEA;
  const root = new THREE.Group();
  const sand = paper('#b99c6b', { rough: 0.95 });
  const sp = slabParts(2 * x, 2 * z, h, 0.1, 0.03, 6, 2);
  const bed = new THREE.Group();
  bed.add(mk(sp.front, sand), mk(sp.back, sand), mk(sp.side, sand));
  flat(bed);
  bed.position.y = h / 2;
  const top = mk(quad(2 * x - 0.1, 2 * z - 0.1), mat({ tex: tex(cv(1024, 540, sandCanvas), { mips: true }), rough: 0.95, env: 0.02 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = h + 0.003;
  root.add(bed, top);
  // a few stones, clear of the cable and of the way of the anchor
  const stone = mat({ color: lin('#6f6a62'), rough: 0.9, env: 0.05 });
  for (const [sx, sz, sr] of [[-1.1, -0.55, 0.16], [-0.35, -0.7, 0.11], [1.05, -0.6, 0.14], [1.1, 0.68, 0.12], [-1.0, 0.7, 0.1]]) {
    const st = up(mk(ellipsoid(sr, sr * 0.6, 10, 6), stone));
    st.position.set(sx, h + sr * 0.25, sz);
    root.add(st);
  }
  // the cable
  const cy = h + cr - 0.015;
  const jm = plastic('#14161a', { rough: 0.5, env: 0.25 });
  const cu = mat({ color: lin('#c97b45'), rough: 0.3, metal: 1, env: 0.8 });
  const X0 = 0.12;
  const PX = 1.45;
  const L0 = PX - X0;
  const L1 = L0 - 0.18;
  const left = xcyl(-1.45, X0, cr, jm, cy, 20);
  left.position.z = cz;
  root.add(left);
  const fray = (dir) => {
    const g = new THREE.Group();
    FIBRES.slice(0, 5).forEach((hex, i) => {
      const a = (i / 5) * TAU;
      const f = mk(cyl(0.011, 0.09, 6), mat({ color: lin(hex), rough: 0.3, env: 0.4, emissive: lin(hex).map((v) => v * 0.25) }));
      f.rotation.y = (dir * Math.PI) / 2;
      f.position.set((dir * 0.04), Math.sin(a) * 0.03, Math.cos(a) * 0.03);
      g.add(f);
    });
    return g;
  };
  const frayL = fray(1);
  frayL.position.set(X0, cy, cz);
  root.add(frayL);
  const piv = new THREE.Group();
  piv.position.set(PX, cy, cz);
  const seg = mk(lathe([[0.001, 0], [cr, 0], [cr, 1], [0.001, 1]], 20), jm);
  seg.rotation.y = -Math.PI / 2;
  piv.add(seg);
  const tip = new THREE.Group();
  const frayR = fray(-1);
  const splice = xcyl(-0.18, 0, cr + 0.012, plastic('#2b3038', { rough: 0.4, env: 0.3 }), 0, 20);
  const bandM = mat({ color: lin('#e2b33c'), rough: 0.45, env: 0.2, emissive: [0, 0, 0] });
  const band = mk(ring(cr + 0.02, cr + 0.008, -0.03, 0.03, 20), bandM);
  band.rotation.y = Math.PI / 2;
  band.position.x = -0.09;
  splice.add(band);
  tip.add(frayR, splice);
  piv.add(tip);
  root.add(piv);
  // the surface of the water, on four posts that stand beside the seabed
  const water = mat({ color: lin('#6fb9e0'), rough: 0.12, env: 0.55, coat: 0.7, coatRough: 0.04 });
  const plate = flat(rslab(2 * x + 0.32, wz1 - wz0, 0.05, 0.08, water));
  plate.position.set(0, wy, (wz0 + wz1) / 2);
  root.add(plate);
  for (const sx of [-1, 1])
    for (const pz of [wz0 + 0.1, wz1 - 0.1]) {
      const p = up(mk(cyl(0.028, wy - 0.025, 12), steel()));
      p.position.set(sx * (x + 0.07), (wy - 0.025) / 2, pz);
      root.add(p);
    }
  root.userData = {
    x,
    cy,
    cz,
    cable(o = {}) {
      const lift = clamp01(o.lift ?? 0);
      const cut = clamp01(o.cut ?? 0);
      const piece = clamp01(o.piece ?? 0);
      const a = lift * 0.95;
      const L = lerp(L0, L1, cut);
      piv.rotation.z = -a;
      seg.scale.z = L;
      tip.position.x = -L;
      frayL.visible = frayR.visible = piece < 0.5;
      splice.visible = piece > 0.02;
      splice.scale.setScalar(Math.max(0.02, piece));
      const c = lin(o.hex || '#7fd1a8');
      bandM.emissive = c.map((v) => v * 1.4 * (o.glow ?? 0));
    },
    /** Free end of the right-hand part. */
    end() {
      const a = -piv.rotation.z;
      const L = seg.scale.z;
      return [PX - L * Math.cos(a), cy + L * Math.sin(a), cz];
    },
    /** Middle of the break, once the damaged end is gone. */
    mid() {
      const a = -piv.rotation.z;
      return [PX - (L0 - 0.09) * Math.cos(a), cy + (L0 - 0.09) * Math.sin(a), cz];
    },
  };
  root.userData.cable({});
  return root;
}
/** A ship's anchor: the ring is at the origin, the arms lie in the x–y plane, the crown at y = -0.6. */
export function buildAnchor() {
  const root = new THREE.Group();
  const m = steel({ color: lin('#2b3038'), rough: 0.5, env: 0.5, aniso: 0 });
  const parts = [seg([0, -0.05, 0], [0, -0.6, 0], 0.034, 10), seg([-0.17, -0.14, 0], [0.17, -0.14, 0], 0.026, 8)];
  for (const sx of [-1, 1]) {
    let prev = [0, -0.6, 0];
    for (let i = 1; i <= 5; i++) {
      const a = -Math.PI / 2 + sx * (i / 5) * 1.22;
      const p = [0.25 * Math.cos(a), -0.35 + 0.25 * Math.sin(a), 0];
      parts.push(seg(prev, p, 0.031 - i * 0.002, 8));
      prev = p;
    }
    parts.push([box(0.11, 0.11, 0.022), M4(prev[0], prev[1] + 0.02, 0, 0, 0, sx * 0.6)]);
  }
  root.add(mk(merged(parts), m));
  const rg = mk(ring(0.07, 0.04, -0.014, 0.014, 20), m);
  rg.position.y = 0.02;
  root.add(rg);
  return root;
}
/** A thin line between two points: userData.set(a, b), both in the frame of its parent. */
export function buildLine(r = 0.016, hex = '#2b3038') {
  const m = mk(cyl(r, 1, 8), steel({ color: lin(hex), rough: 0.5, aniso: 0 }));
  const Zv = new THREE.Vector3(0, 0, 1);
  const d = new THREE.Vector3();
  m.userData.set = (a, b) => {
    d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const l = d.length() || 1e-6;
    m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    m.scale.set(1, 1, l);
    m.quaternion.setFromUnitVectors(Zv, d.multiplyScalar(1 / l));
  };
  m.userData.set([0, 0, 0], [0, 1, 0]);
  return m;
}
/**
 * A ship model, bow towards +x, its keel at y = 0. o.kind: 'cargo' (containers) or 'repair' (cable
 * drum, yellow hull). userData.davit: the tip of the crane arm, in the local frame.
 */
export function buildShip(o = {}) {
  const kind = o.kind || 'cargo';
  const s = (o.len ?? 1.7) / 1.7;
  const root = new THREE.Group();
  const hw = 0.28 * s;
  const hull = (y0, y1, k, material) => {
    const w = hw * k;
    const m = mk(
      extrude(
        [
          [-0.85 * s, -w],
          [0.4 * s, -w],
          [0.85 * s, 0],
          [0.4 * s, w],
          [-0.85 * s, w],
        ],
        y1 - y0,
      ),
      material,
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = y0;
    return m;
  };
  const top = kind === 'repair' ? '#d9a441' : '#22344a';
  root.add(hull(0, 0.1, 1, plastic('#8c3b32', { rough: 0.6 })), hull(0.1, 0.3, 1, plastic(top, { rough: 0.45, env: 0.25 })), hull(0.3, 0.312, 0.94, plastic('#8d949e', { rough: 0.7 })));
  const white = plastic('#eceae3', { rough: 0.5, env: 0.2 });
  const house = mk(box(0.42 * s, 0.36, 0.4 * s), white);
  house.position.set(-0.58 * s, 0.312 + 0.18, 0);
  const bridge = mk(box(0.3 * s, 0.12, 0.46 * s), white);
  bridge.position.set(-0.56 * s, 0.312 + 0.36 + 0.06, 0);
  const glass = mat({ color: lin('#16233a'), rough: 0.1, env: 0.7, coat: 0.8 });
  const win = mk(box(0.26 * s, 0.06, 0.004), glass);
  win.position.set(-0.56 * s, 0.312 + 0.42, 0.23 * s + 0.002);
  const funnel = up(mk(cyl(0.07 * s, 0.2, 16), plastic(kind === 'repair' ? '#22344a' : '#c4553f', { rough: 0.45 })));
  funnel.position.set(-0.7 * s, 0.312 + 0.36 + 0.1, 0);
  const mast = up(mk(cyl(0.012, 0.3, 6), steel()));
  mast.position.set(-0.46 * s, 0.312 + 0.48 + 0.15, 0);
  root.add(house, bridge, win, funnel, mast);
  if (kind === 'cargo') {
    const cols = ['#b5533c', '#3f6f8f', '#c9a23f', '#4f8a6b', '#7a5c8f'];
    let n = 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++)
        for (let k = 0; k < (i === 1 ? 2 : 1); k++) {
          const c = mk(box(0.21 * s, 0.13, 0.19 * s), plastic(cols[n++ % cols.length], { rough: 0.6 }));
          c.position.set((-0.2 + i * 0.235) * s, 0.312 + 0.065 + k * 0.13, (j - 0.5) * 0.21 * s);
          root.add(c);
        }
  } else {
    const drum = mk(cyl(0.19 * s, 0.24 * s, 28), plastic('#e2b33c', { rough: 0.5 }));
    drum.position.set(-0.08 * s, 0.312 + 0.22 * s, 0);
    root.add(drum);
    for (const sz of [-1, 1]) {
      const fl = mk(cyl(0.23 * s, 0.02, 28), steel());
      fl.position.set(-0.08 * s, 0.312 + 0.22 * s, sz * 0.13 * s);
      root.add(fl);
    }
    const cab = mk(box(0.3 * s, 0.2, 0.3 * s), plastic('#3f6f8f', { rough: 0.5 }));
    cab.position.set(0.24 * s, 0.312 + 0.1, 0);
    root.add(cab);
  }
  // the davit at the bow, on the side that faces the viewer
  const dx = 0.52 * s;
  const dz = hw - 0.05;
  const tipY = 0.312 + 0.62;
  const tipZ = hw + 0.2;
  root.add(mk(merged([seg([dx, 0.312, dz], [dx, 0.312 + 0.54, dz], 0.026, 8), seg([dx, 0.312 + 0.54, dz], [dx, tipY, tipZ], 0.02, 8), seg([dx, 0.312 + 0.3, dz], [dx, 0.312 + 0.52, dz + 0.1], 0.012, 6)]), steel()));
  const pulley = mk(cyl(0.036, 0.03, 12), steel());
  pulley.rotation.y = Math.PI / 2;
  pulley.position.set(dx, tipY, tipZ);
  root.add(pulley);
  root.userData = { davit: [dx, tipY - 0.03, tipZ] };
  return root;
}

// ------------------------------------------------------------------ the network board
export const BOARD = { w: 3.0, h: 1.9, sw: 2.8, sh: 1.75, y0: 0.42, lean: 0.16 };
/**
 * A board on two legs, leaning back: a dark frame and a screen of 960 x 600 that shows the network
 * map. userData: px { w, h }, screen (the mesh), setScreen(draw) like a laptop's.
 */
export function buildBoard() {
  const { w, h, sw, sh, y0, lean } = BOARD;
  const root = new THREE.Group();
  const g = new THREE.Group();
  g.position.set(0, y0 + h / 2, 0);
  g.rotation.x = -lean;
  const frame = rslab(w, h, 0.07, 0.08, steel({ color: lin('#2a2f37'), rough: 0.45 }));
  const bezel = mk(quad(w - 0.1, h - 0.1), mat({ color: [0.006, 0.006, 0.009], rough: 0.12, env: 0.25, coat: 0.6, coatRough: 0.04 }));
  bezel.position.z = 0.038;
  const screen = mk(quad(sw, sh), mat({ color: [0.004, 0.004, 0.006], tex: null, glow: 1, rough: 0.08, env: 0.03, coat: 0.08, coatRough: 0.03 }));
  screen.position.z = 0.042;
  screen.userData.noShadow = true;
  g.add(frame, bezel, screen);
  root.add(g);
  for (const sx of [-1, 1]) {
    const leg = mk(box(0.09, y0 + 0.08, 0.12), steel());
    leg.position.set(sx * (w / 2 - 0.35), (y0 + 0.08) / 2, 0.1);
    const foot = mk(box(0.16, 0.03, 0.62), steel());
    foot.position.set(sx * (w / 2 - 0.35), 0.015, 0);
    root.add(leg, foot);
  }
  const canvas = mkCanvas(960, 600);
  const ctx = canvas.getContext('2d');
  root.userData = {
    px: { w: 960, h: 600 },
    screen,
    /** Show a picture on the board (draw(g, w, h)); null turns it off. */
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

// ------------------------------------------------------------------ the satellite
function panelTex(g, w, h) {
  g.fillStyle = '#16305c';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(160,200,255,0.5)';
  g.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    g.beginPath();
    g.moveTo((i * w) / 6, 0);
    g.lineTo((i * w) / 6, h);
    g.stroke();
  }
  for (let j = 1; j < 3; j++) {
    g.beginPath();
    g.moveTo(0, (j * h) / 3);
    g.lineTo(w, (j * h) / 3);
    g.stroke();
  }
}
/** A small satellite on a rod; userData.lit(k, hex) lights its beacon. */
export function buildSatellite() {
  const root = new THREE.Group();
  const H = 1.75;
  const base = up(mk(cyl(0.2, 0.03, 28), steel()));
  base.position.y = 0.015;
  const rod = up(mk(cyl(0.014, H, 8), steel()));
  rod.position.y = H / 2;
  const body = new THREE.Group();
  body.position.y = H + 0.02;
  body.rotation.set(0.2, 0.45, 0.1);
  const bus = mk(box(0.34, 0.3, 0.3), brass({ color: lin('#c9a24a'), rough: 0.38 }));
  const pm = mat({ tex: tex(cv(256, 128, panelTex), { mips: true }), rough: 0.3, env: 0.5, coat: 0.5 });
  const boom = mk(box(1.5, 0.02, 0.03), steel());
  const dish = mk(dome(0.16, 0, 0.07, 24), plastic('#eceae3', { rough: 0.4, env: 0.3, double: true }));
  dish.rotation.x = Math.PI / 2;
  dish.position.set(0, -0.16, 0.05);
  const feed = up(mk(cyl(0.012, 0.16, 6), steel()));
  feed.position.set(0, -0.24, 0.05);
  const OFF = lin('#2a2d33');
  const bm = mat({ color: OFF, rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const beacon = mk(box(0.05, 0.05, 0.02), bm);
  beacon.position.set(0.09, 0.08, 0.16);
  body.add(bus, boom, dish, feed, beacon);
  for (const sx of [-1, 1]) {
    const p = mk(box(0.56, 0.016, 0.3), pm);
    p.position.x = sx * 0.47;
    body.add(p);
  }
  root.add(base, rod, body);
  root.userData = {
    lit(k, hex = '#7fd1a8') {
      const c = lin(hex);
      const kk = clamp01(k);
      bm.emissive = c.map((v) => v * 1.6 * kk);
      bm.color = kk > 0.02 ? c.map((v) => v * (0.3 + 0.7 * kk)) : OFF;
    },
  };
  root.userData.lit(0);
  return root;
}
