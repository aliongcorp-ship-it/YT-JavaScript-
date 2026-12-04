// 3D assets for "Kenapa Baterai HP Sekarang Tidak Bisa Dilepas?".
// A code-drawn phone that opens layer by layer (back glass, graphite + charging coil, vapor chamber,
// mid-frame with mainboard and battery, display) plus the parts used in the close-ups.
// Every texture is drawn here; no image files are loaded.
// Local frame: x right, y up, +z towards the screen (the back of the phone is -z).
import { THREE, slabParts, box, quad, cyl, ring, dome, rrPath, extrude, lathe, mat, tex, lin } from '../../web/engine/pro3d.js';

const TAU = Math.PI * 2;
const mk = (g, m) => new THREE.Mesh(g, m);
export const mkCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const cv = (w, h, draw) => {
  const c = mkCanvas(w, h);
  draw(c.getContext('2d'), w, h);
  return c;
};
const rr = (c, x, y, w, h, r) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
const rnd = (() => {
  let s = 20240611;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
})();
const rrnd = (a, b) => a + rnd() * (b - a);

/** Polygon (counter-clockwise) with rounded corners -> outline points. */
export function roundPoly(P, r, seg = 6) {
  const out = [];
  const n = P.length;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i + n - 1) % n];
    const p1 = P[i];
    const p2 = P[(i + 1) % n];
    const v0 = [p0[0] - p1[0], p0[1] - p1[1]];
    const v1 = [p2[0] - p1[0], p2[1] - p1[1]];
    const l0 = Math.hypot(v0[0], v0[1]);
    const l1 = Math.hypot(v1[0], v1[1]);
    const q = Math.min(r, l0 / 2, l1 / 2);
    const a = [p1[0] + (v0[0] / l0) * q, p1[1] + (v0[1] / l0) * q];
    const b = [p1[0] + (v1[0] / l1) * q, p1[1] + (v1[1] / l1) * q];
    for (let k = 0; k <= seg; k++) {
      const t = k / seg;
      const u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * p1[0] + t * t * b[0], u * u * a[1] + 2 * u * t * p1[1] + t * t * b[1]]);
    }
  }
  return out;
}

/** Non-indexed grid surface from fn(u, v) -> [x, y, z]; normals from finite differences. */
function gridGeo(nu, nv, fn, flip = false, uvFn = (a, b) => [a, b]) {
  const p = [];
  const n = [];
  const u = [];
  const e = 1e-3;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const q = (a, b) => fn(a / nu, b / nv);
      const emit = (a, b) => {
        const P = q(a, b);
        const Pu = q(Math.min(1, a + e), b);
        const Pv = q(a, Math.min(1, b + e));
        const tu = [Pu[0] - P[0], Pu[1] - P[1], Pu[2] - P[2]];
        const tv = [Pv[0] - P[0], Pv[1] - P[1], Pv[2] - P[2]];
        let nx = tu[1] * tv[2] - tu[2] * tv[1];
        let ny = tu[2] * tv[0] - tu[0] * tv[2];
        let nz = tu[0] * tv[1] - tu[1] * tv[0];
        const l = Math.hypot(nx, ny, nz) || 1;
        const s = flip ? -1 : 1;
        p.push(P[0], P[1], P[2]);
        n.push((s * nx) / l, (s * ny) / l, (s * nz) / l);
        const uv = uvFn(a / nu, b / nv);
        u.push(uv[0], uv[1]);
      };
      if (flip) {
        emit(i, j);
        emit(i + 1, j + 1);
        emit(i + 1, j);
        emit(i, j);
        emit(i, j + 1);
        emit(i + 1, j + 1);
      } else {
        emit(i, j);
        emit(i + 1, j);
        emit(i + 1, j + 1);
        emit(i, j);
        emit(i + 1, j + 1);
        emit(i, j + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  return g;
}

// ------------------------------------------------------------------ layout (shared with the scenes)
export const DIM = { w: 1.2, h: 2.52, d: 0.13, r: 0.15 };
/** Where things sit inside the phone (local coordinates). */
export const AT = {
  soc: [-0.24, 0.74, -0.02],
  modem: [-0.3, 0.44, -0.012],
  battery: [0, -0.34, -0.03],
  screen: [0, 0, DIM.d / 2],
  cam: [0.3, 0.86, -DIM.d / 2],
  vc: [0, 0.1, -0.04],
  coil: [0, -0.36, -0.05],
  usb: [0, -DIM.h / 2, 0],
  disp: [0, 0, 0.05],
};
export const DIE = {
  cpu: { x: 0.06, y: 0.08, w: 0.52, h: 0.44, col: '#ffb547', label: 'CPU' },
  gpu: { x: 0.62, y: 0.08, w: 0.32, h: 0.52, col: '#ff5d73', label: 'GPU' },
  npu: { x: 0.06, y: 0.58, w: 0.34, h: 0.34, col: '#4da3ff', label: 'NPU' },
  cache: { x: 0.44, y: 0.58, w: 0.18, h: 0.18, col: '#3ddc97', label: 'CACHE' },
  io: { x: 0.66, y: 0.66, w: 0.28, h: 0.26, col: '#b08cff', label: 'I/O' },
};
export const SCREEN_PX = { w: 360, h: 776 };

// ------------------------------------------------------------------ textures
function brushed(c, w, h, n, a, horizontal = true) {
  for (let i = 0; i < n; i++) {
    const l = 40 + rnd() * 220;
    c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${a * (0.3 + rnd() * 0.7)})`;
    if (horizontal) c.fillRect(rnd() * w - l / 2, rnd() * h, l, 1);
    else c.fillRect(rnd() * w, rnd() * h - l / 2, 1, l);
  }
}
function emboss(c, x, y, w, h, r, a = 1) {
  rr(c, x, y, w, h, r);
  c.fillStyle = `rgba(255,236,208,${0.07 * a})`;
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = `rgba(255,240,214,${0.3 * a})`;
  c.beginPath();
  c.moveTo(x + r, y + 1);
  c.lineTo(x + w - r, y + 1);
  c.moveTo(x + 1, y + r);
  c.lineTo(x + 1, y + h - r);
  c.stroke();
  c.strokeStyle = `rgba(60,24,6,${0.34 * a})`;
  c.beginPath();
  c.moveTo(x + r, y + h - 1);
  c.lineTo(x + w - r, y + h - 1);
  c.moveTo(x + w - 1, y + r);
  c.lineTo(x + w - 1, y + h - r);
  c.stroke();
}
function matrixCode(c, x, y, s, n, col) {
  c.fillStyle = col;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const corner = (i < 3 && j < 3) || (i >= n - 3 && j < 3) || (i < 3 && j >= n - 3);
      const edge = (i === 0 || j === 0 || i === n - 1 || j === n - 1) && corner;
      if (corner ? edge || (i === 1 && j === 1) || (i === n - 2 && j === 1) || (i === 1 && j === n - 2) : rnd() > 0.48) c.fillRect(x + (i * s) / n, y + (j * s) / n, s / n + 0.4, s / n + 0.4);
    }
}

function backTexture(c, w, h) {
  // satin graphite glass: deep, with a diagonal sheen and a very fine sparkle
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#434b5e');
  g.addColorStop(0.4, '#2a303e');
  g.addColorStop(1, '#151821');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const s = c.createLinearGradient(0, 0, w, h * 0.8);
  s.addColorStop(0.22, 'rgba(255,255,255,0)');
  s.addColorStop(0.46, 'rgba(190,210,255,0.16)');
  s.addColorStop(0.7, 'rgba(255,255,255,0)');
  c.fillStyle = s;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 22000; i++) {
    c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.012 + rnd() * 0.04})`;
    c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
  }
  // maker's mark
  const s2 = 70;
  const x = w / 2 - s2 / 2;
  const y = h * 0.62;
  rr(c, x, y, s2, s2, 17);
  c.strokeStyle = 'rgba(214,224,255,0.42)';
  c.lineWidth = 2.5;
  c.stroke();
  c.fillStyle = 'rgba(214,224,255,0.55)';
  c.font = '900 36px Inter';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('JS', w / 2, y + s2 / 2 + 2);
}

function pcbTexture(c, w, h) {
  // board bounding box: x -0.54..0.54, y 0.30..1.16 (600 px per unit); canvas x = 0 is local x = +0.54
  const X = (x) => (0.54 - x) * 600;
  const Y = (y) => (1.16 - y) * 600;
  c.fillStyle = '#0a1c2b';
  c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, 'rgba(40,110,130,0.22)');
  g.addColorStop(1, 'rgba(10,30,60,0.1)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const D4 = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  for (let i = 0; i < 190; i++) {
    let x = rrnd(0, w);
    let y = rrnd(0, h);
    c.strokeStyle = `rgba(${rnd() > 0.3 ? '58,140,160' : '30,90,150'},${rrnd(0.2, 0.55)})`;
    c.lineWidth = rrnd(1.4, 3.4);
    c.beginPath();
    c.moveTo(x, y);
    let dir = (rnd() * 4) | 0;
    const n = 2 + ((rnd() * 4) | 0);
    for (let k = 0; k < n; k++) {
      const l = rrnd(18, 100);
      x += D4[dir][0] * l;
      y += D4[dir][1] * l;
      c.lineTo(x, y);
      dir = (dir + (rnd() > 0.5 ? 1 : 3)) % 4;
      if (rnd() > 0.55) {
        const l2 = rrnd(10, 36);
        const d2 = [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ][(rnd() * 4) | 0];
        x += d2[0] * l2;
        y += d2[1] * l2;
        c.lineTo(x, y);
      }
    }
    c.stroke();
    c.fillStyle = '#d7a544';
    c.beginPath();
    c.arc(x, y, 3.4, 0, TAU);
    c.fill();
    c.fillStyle = '#0a1c2b';
    c.beginPath();
    c.arc(x, y, 1.4, 0, TAU);
    c.fill();
  }
  for (const [bx, by, n, s] of [
    [-0.24, 0.74, 13, 12],
    [-0.3, 0.44, 9, 11],
    [0.04, 0.45, 6, 11],
  ])
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        c.fillStyle = '#c99a3a';
        c.beginPath();
        c.arc(X(bx) + (i - (n - 1) / 2) * s, Y(by) + (j - (n - 1) / 2) * s, 2.3, 0, TAU);
        c.fill();
      }
  for (let i = 0; i < 70; i++) {
    c.fillStyle = '#d7a544';
    c.beginPath();
    c.arc(rrnd(6, w - 6), rrnd(6, h - 6), rrnd(2.5, 4.5), 0, TAU);
    c.fill();
  }
  c.fillStyle = 'rgba(232,240,255,0.8)';
  c.font = '700 13px JBMono';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  for (const [s, x, y] of [
    ['U1', -0.42, 0.95],
    ['U2', -0.45, 0.53],
    ['U3', -0.03, 0.52],
    ['U4', -0.4, 1.12],
    ['J1', 0.14, 0.325],
    ['J2', 0.33, 0.5],
    ['C14', 0.12, 0.44],
    ['R22', -0.1, 0.62],
    ['L5', -0.1, 1.0],
    ['TP7', 0.3, 0.4],
  ])
    c.fillText(s, X(x), Y(y));
  c.strokeStyle = 'rgba(232,240,255,0.45)';
  c.lineWidth = 1.5;
  for (const [x, y, ww, hh] of [
    [-0.24, 0.74, 0.34, 0.34],
    [-0.3, 0.44, 0.26, 0.18],
    [0.04, 0.45, 0.15, 0.15],
    [0.22, 0.345, 0.16, 0.06],
    [0.42, 0.535, 0.18, 0.06],
  ]) {
    c.strokeRect(X(x + ww / 2), Y(y + hh / 2), ww * 600, hh * 600);
  }
  // gold edge pads
  for (let x = -0.5; x <= 0.5; x += 0.028) {
    c.fillStyle = '#d7a544';
    c.fillRect(X(x) - 5, Y(0.315), 10, 10);
  }
  for (let y = 0.66; y <= 1.12; y += 0.03) {
    c.fillStyle = '#d7a544';
    c.fillRect(X(-0.515), Y(y) - 4, 9, 8);
  }
}

function batteryTexture(c, w, h) {
  // battery bounding box: x -0.5..0.5, y -0.98..0.30 (500 px per unit)
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#22252d');
  g.addColorStop(0.5, '#191b21');
  g.addColorStop(1, '#131519');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = `rgba(255,255,255,${0.01 + rnd() * 0.035})`;
    c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
  }
  // pouch seal
  c.strokeStyle = 'rgba(255,255,255,0.09)';
  c.lineWidth = 10;
  rr(c, 9, 9, w - 18, h - 18, 22);
  c.stroke();
  c.strokeStyle = 'rgba(0,0,0,0.45)';
  c.lineWidth = 2;
  rr(c, 16, 16, w - 32, h - 32, 16);
  c.stroke();
  // protection circuit strip under tape
  c.fillStyle = '#0d0e12';
  c.fillRect(18, 18, w - 36, 52);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  for (let x = 40; x < w - 60; x += 46) c.fillRect(x, 30, 22, 26);
  const ink = 'rgba(214,221,235,0.92)';
  c.fillStyle = ink;
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.font = '800 40px Inter';
  c.fillText('Li-ion Polymer', 40, 138);
  c.font = '700 19px JBMono';
  c.fillStyle = 'rgba(214,221,235,0.6)';
  c.fillText('BATTERY  ·  1ICP5/62/85', 40, 170);
  c.fillStyle = 'rgba(214,221,235,0.35)';
  c.fillRect(40, 190, w - 80, 2);
  c.fillStyle = ink;
  c.font = '900 84px Inter';
  c.fillText('5000', 38, 282);
  const w5 = c.measureText('5000').width;
  c.font = '800 36px Inter';
  c.fillText('mAh', 38 + w5 + 14, 282);
  c.font = '700 32px JBMono';
  c.fillText('19.4 Wh', 40, 336);
  c.fillText('3.87 V', 232, 336);
  // warning marks
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(72, 386);
  c.lineTo(110, 452);
  c.lineTo(34, 452);
  c.closePath();
  c.stroke();
  c.fillStyle = ink;
  c.fillRect(69, 406, 6, 22);
  c.beginPath();
  c.arc(72, 438, 3.6, 0, TAU);
  c.fill();
  c.strokeRect(140, 398, 44, 46);
  c.beginPath();
  c.moveTo(130, 392);
  c.lineTo(194, 456);
  c.moveTo(194, 392);
  c.lineTo(130, 456);
  c.stroke();
  c.beginPath();
  c.arc(250, 422, 26, 0, TAU);
  c.stroke();
  c.beginPath();
  c.moveTo(232, 440);
  c.lineTo(268, 404);
  c.stroke();
  matrixCode(c, 352, 380, 108, 18, 'rgba(214,221,235,0.85)');
  c.font = '700 17px Inter';
  c.fillStyle = 'rgba(214,221,235,0.72)';
  c.fillText('JANGAN DIBONGKAR, DITUSUK,', 40, 506);
  c.fillText('ATAU DIPANASKAN', 40, 530);
  c.fillText('JANGAN DIBUANG KE SAMPAH', 40, 566);
  c.font = '700 15px JBMono';
  c.fillStyle = 'rgba(214,221,235,0.45)';
  c.fillText('SN 28J5-00417-2603', 40, 606);
}

function vcTexture(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#e6a468');
  g.addColorStop(0.5, '#cf8650');
  g.addColorStop(1, '#b26c38');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  brushed(c, w, h, 2600, 0.07);
  const s = 46;
  for (let y = 34, j = 0; y < h - 60; y += s, j++)
    for (let x = 34 + (j % 2 ? s / 2 : 0); x < w - 70; x += s) {
      // leave the L-shaped corner (top right in the texture) plain
      if (x > w * 0.56 && y < h * 0.24) continue;
      emboss(c, x, y, s - 12, s - 12, 9);
    }
  c.strokeStyle = 'rgba(70,30,10,0.5)';
  c.lineWidth = 3;
  rr(c, 20, 20, w - 40, h - 40, 26);
  c.stroke();
  c.strokeStyle = 'rgba(255,236,208,0.4)';
  c.lineWidth = 2;
  rr(c, 24, 24, w - 48, h - 48, 24);
  c.stroke();
  c.fillStyle = 'rgba(70,30,10,0.6)';
  c.font = '700 20px JBMono';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillText('VC-0428-A', 46, h - 44);
  matrixCode(c, 46, 50, 70, 12, 'rgba(70,30,10,0.55)');
}

function graphiteTexture(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#3a3d45');
  g.addColorStop(0.5, '#2a2c33');
  g.addColorStop(1, '#202228');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 20000; i++) {
    c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.06})`;
    c.fillRect(rnd() * w, rnd() * h, 1.4, 1.4);
  }
  brushed(c, w, h, 500, 0.035, false);
  c.strokeStyle = 'rgba(255,255,255,0.08)';
  c.lineWidth = 2;
  rr(c, 14, 14, w - 28, h - 28, 18);
  c.stroke();
}

function midTexture(c, w, h) {
  // mid-frame plate bounding box: x -0.575..0.575, y -1.235..1.235 (500 px per unit)
  const X = (x) => (0.575 - x) * 500;
  const Y = (y) => (1.235 - y) * 500;
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#565d6b');
  g.addColorStop(0.5, '#434955');
  g.addColorStop(1, '#343944');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  brushed(c, w, h, 3200, 0.05, false);
  const pocket = (x0, y0, x1, y1, r, col) => {
    const px = X(x1);
    const py = Y(y1);
    const pw = (x1 - x0) * 500;
    const ph = (y1 - y0) * 500;
    rr(c, px, py, pw, ph, r);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.5)';
    c.lineWidth = 4;
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.12)';
    c.lineWidth = 2;
    rr(c, px + 3, py + 3, pw - 6, ph - 6, r);
    c.stroke();
  };
  pocket(-0.52, -1.0, 0.52, 0.32, 16, '#23262e');
  pocket(-0.53, 0.3, 0.53, 1.15, 14, '#1d2027');
  pocket(-0.52, -1.19, -0.07, -1.02, 8, '#1d2027');
  pocket(0.1, -1.19, 0.5, -1.02, 8, '#1d2027');
  for (let i = 0; i < 26; i++) {
    const x = X(rrnd(-0.53, 0.53));
    const y = Y(rrnd(-1.2, 1.2));
    c.fillStyle = 'rgba(0,0,0,0.55)';
    c.beginPath();
    c.arc(x, y, 7, 0, TAU);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.22)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, 9, 0, TAU);
    c.stroke();
  }
}

function panelTexture(c, w, h) {
  // back of the display: steel shield, copper foil, graphite film (500 px per unit)
  const X = (x) => (0.575 - x) * 500;
  const Y = (y) => (1.235 - y) * 500;
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#4b505b');
  g.addColorStop(1, '#30343d');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  brushed(c, w, h, 2600, 0.05, false);
  // copper foil
  const fx = X(0.46);
  const fy = Y(0.56);
  const fw = 0.92 * 500;
  const fh = 1.56 * 500;
  rr(c, fx, fy, fw, fh, 14);
  const cg = c.createLinearGradient(fx, fy, fx + fw, fy + fh);
  cg.addColorStop(0, '#c98048');
  cg.addColorStop(1, '#a9632f');
  c.fillStyle = cg;
  c.fill();
  c.save();
  rr(c, fx, fy, fw, fh, 14);
  c.clip();
  c.strokeStyle = 'rgba(70,30,10,0.16)';
  c.lineWidth = 1;
  for (let i = -fh; i < fw; i += 7) {
    c.beginPath();
    c.moveTo(fx + i, fy);
    c.lineTo(fx + i + fh, fy + fh);
    c.stroke();
  }
  c.restore();
  // graphite film at the top
  rr(c, X(0.46), Y(1.14), 0.92 * 500, 0.52 * 500, 12);
  c.fillStyle = '#22242a';
  c.fill();
  for (let i = 0; i < 5000; i++) {
    c.fillStyle = `rgba(255,255,255,${0.02 + rnd() * 0.05})`;
    c.fillRect(X(0.46) + rnd() * 0.92 * 500, Y(1.14) + rnd() * 0.52 * 500, 1.5, 1.5);
  }
  // label
  rr(c, X(0.2), Y(-0.52), 250, 120, 8);
  c.fillStyle = '#e9edf5';
  c.fill();
  matrixCode(c, X(0.2) + 12, Y(-0.52) + 12, 96, 16, '#15171c');
  c.fillStyle = '#15171c';
  c.font = '800 20px Inter';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.fillText('DISPLAY', X(0.2) + 120, Y(-0.52) + 40);
  c.font = '700 15px JBMono';
  c.fillText('OLED 120 Hz', X(0.2) + 120, Y(-0.52) + 66);
  c.fillText('6.67" FHD+', X(0.2) + 120, Y(-0.52) + 90);
  // flex tail
  c.fillStyle = '#b5651d';
  c.fillRect(X(0.1), Y(-1.04), 100, 80);
  c.fillStyle = '#15171c';
  c.fillRect(X(0.1) + 14, Y(-1.04) + 8, 72, 20);
}

function shieldTexture(c, label, sub, s = 256, sh = s) {
  const g = c.createLinearGradient(0, 0, s, s);
  g.addColorStop(0, '#c3c8d2');
  g.addColorStop(0.5, '#a9afbb');
  g.addColorStop(1, '#8d94a1');
  c.fillStyle = g;
  c.fillRect(0, 0, s, sh);
  brushed(c, s, sh, 900, 0.07);
  c.strokeStyle = 'rgba(30,36,50,0.5)';
  c.lineWidth = 5;
  rr(c, 14, 14, s - 28, sh - 28, 16);
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.5)';
  c.lineWidth = 2;
  rr(c, 18, 18, s - 36, sh - 36, 14);
  c.stroke();
  c.fillStyle = 'rgba(18,22,34,0.82)';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `900 ${label.length > 5 ? 54 : 78}px Inter`;
  c.fillText(label, s / 2, sh * 0.42);
  c.font = '800 24px JBMono';
  c.fillText(sub, s / 2, sh * 0.63);
  matrixCode(c, s * 0.36, sh * 0.72, s * 0.28, 12, 'rgba(18,22,34,0.7)');
  c.beginPath();
  c.arc(s * 0.13, s * 0.13, 7, 0, TAU);
  c.fill();
}

function dieTexture(c, s) {
  c.fillStyle = '#0d1120';
  c.fillRect(0, 0, s, s);
  for (const k in DIE) {
    const b = DIE[k];
    const x = b.x * s;
    const y = b.y * s;
    const w = b.w * s;
    const h = b.h * s;
    rr(c, x, y, w, h, 8);
    c.fillStyle = '#1b2340';
    c.fill();
    c.save();
    rr(c, x, y, w, h, 8);
    c.clip();
    const cell = 9;
    for (let j = 0; j * cell < h; j++)
      for (let i = 0; i * cell < w; i++) {
        const v = 0.1 + rnd() * 0.32;
        c.fillStyle = `rgba(${b.col === '#ffb547' ? '255,190,110' : b.col === '#ff5d73' ? '255,130,150' : '140,180,255'},${v * 0.42})`;
        c.fillRect(x + i * cell + 1, y + j * cell + 1, cell - 2, cell - 2);
      }
    c.restore();
    c.strokeStyle = 'rgba(210,225,255,0.55)';
    c.lineWidth = 2.5;
    rr(c, x, y, w, h, 8);
    c.stroke();
    // label plate
    const fs = Math.min(46, h * 0.3);
    c.font = `800 ${fs}px JBMono`;
    const tw = c.measureText(b.label).width + 22;
    rr(c, x + w / 2 - tw / 2, y + h / 2 - fs * 0.72, tw, fs * 1.44, 8);
    c.fillStyle = 'rgba(8,10,20,0.86)';
    c.fill();
    c.fillStyle = '#eaf0ff';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(b.label, x + w / 2, y + h / 2 + 2);
  }
}

function speakerTexture(c, w, h) {
  c.fillStyle = '#15171c';
  c.fillRect(0, 0, w, h);
  rr(c, 14, 14, w - 28, h - 28, 10);
  c.fillStyle = '#c79a3c';
  c.fill();
  c.fillStyle = 'rgba(40,26,6,0.75)';
  for (let y = 22; y < h - 20; y += 9) for (let x = 22 + ((y / 9) % 2) * 4.5; x < w - 20; x += 9) c.fillRect(x, y, 4.5, 4.5);
  c.strokeStyle = 'rgba(255,255,255,0.14)';
  c.lineWidth = 3;
  rr(c, 3, 3, w - 6, h - 6, 12);
  c.stroke();
}

function copperTexture(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#e2a066');
  g.addColorStop(0.5, '#cb834b');
  g.addColorStop(1, '#ae6a36');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  brushed(c, w, h, 2600, 0.07);
  const s = 54;
  for (let y = 30, j = 0; y < h - 40; y += s, j++) for (let x = 30 + (j % 2 ? s / 2 : 0); x < w - 60; x += s) emboss(c, x, y, s - 14, s - 14, 10);
  c.strokeStyle = 'rgba(70,30,10,0.5)';
  c.lineWidth = 4;
  rr(c, 18, 18, w - 36, h - 36, 22);
  c.stroke();
}

function fabricTexture(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#93a2c8');
  g.addColorStop(1, '#6c7ba3');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(255,255,255,0.10)';
  c.lineWidth = 1;
  for (let i = -h; i < w; i += 5) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + h, h);
    c.stroke();
  }
  c.strokeStyle = 'rgba(10,16,40,0.12)';
  for (let i = -h; i < w; i += 5) {
    c.beginPath();
    c.moveTo(i + 2.5, h);
    c.lineTo(i + 2.5 + h, 0);
    c.stroke();
  }
  for (let i = 0; i < 12000; i++) {
    c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.04})`;
    c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
  }
}

let TEX = null;
/** All static textures, built once per process. */
export function textures() {
  if (TEX) return TEX;
  TEX = {
    back: tex(cv(600, 1260, backTexture)),
    pcb: tex(cv(648, 516, pcbTexture)),
    battery: tex(cv(500, 640, batteryTexture)),
    vc: tex(cv(528, 858, vcTexture)),
    graphite: tex(cv(480, 630, graphiteTexture)),
    mid: tex(cv(576, 1236, midTexture)),
    panel: tex(cv(576, 1236, panelTexture)),
    socLid: tex(cv(256, 256, (c) => shieldTexture(c, 'SoC', 'CPU · GPU · NPU'))),
    modemLid: tex(cv(384, 256, (c) => shieldTexture(c, 'MODEM', '5G RF', 384, 256))),
    die: tex(cv(512, 512, dieTexture)),
    speaker: tex(cv(256, 80, speakerTexture)),
    copper: tex(cv(800, 320, copperTexture)),
    fabric: tex(cv(512, 512, fabricTexture)),
  };
  return TEX;
}

const metal = (hex, o = {}) => mat({ color: lin(hex), rough: 0.3, metal: 0.95, env: 0.85, ...o });
const FRAME = '#8f96a4';

// ------------------------------------------------------------------ the modern phone
export function buildPhone(o = {}) {
  const { w, h, d, r } = DIM;
  const T = textures();
  const root = new THREE.Group();
  const L = {};
  for (const k of ['back', 'graph', 'vc', 'mid', 'disp']) {
    L[k] = new THREE.Group();
    root.add(L[k]);
  }
  const P = {};
  const part = (name, geo, material, x, y, z, parent = L.mid) => {
    const m = mk(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    P[name] = m;
    return m;
  };

  // ---- back glass with the camera island
  {
    const g = new THREE.Group();
    const sp = slabParts(w - 0.014, h - 0.014, 0.014, r - 0.007, 0.004, 8, 2);
    g.add(mk(sp.back, mat({ tex: T.back, rough: 0.4, env: 0.3, coat: 0.9, coatRough: 0.1, bump: { k: 1100, a: 0.02 } })));
    g.add(mk(sp.front, mat({ color: lin('#08090d'), rough: 0.75, env: 0.04 })));
    g.add(mk(sp.side, mat({ color: lin('#20263a'), rough: 0.3, env: 0.5, coat: 0.6, coatRough: 0.05 })));
    g.position.z = -d / 2 + 0.007;
    const isl = new THREE.Group();
    isl.position.set(AT.cam[0], AT.cam[1], -d / 2 - 0.011);
    const isp = slabParts(0.47, 0.47, 0.022, 0.12, 0.006, 8, 3);
    isl.add(mk(isp.back, mat({ color: lin('#161b2a'), rough: 0.3, env: 0.4, coat: 1, coatRough: 0.04 })));
    isl.add(mk(isp.front, mat({ color: lin('#08090d'), rough: 0.75, env: 0.04 })));
    isl.add(mk(isp.side, metal('#66708a', { rough: 0.22 })));
    const ringM = metal('#7c869e', { rough: 0.18 });
    const glassM = mat({ color: lin('#04050a'), rough: 0.05, env: 0.55, coat: 1, coatRough: 0.02 });
    const barrelM = mat({ color: lin('#141a2c'), rough: 0.3, metal: 0.6, env: 0.6 });
    const eyeM = mat({ color: lin('#0d1a44'), rough: 0.08, env: 0.7, coat: 1, coatRough: 0.02 });
    for (const [lx, ly, lr] of [
      [0.09, 0.09, 0.084],
      [0.09, -0.09, 0.084],
      [-0.09, -0.09, 0.07],
    ]) {
      const lens = new THREE.Group();
      lens.position.set(lx, ly, -0.011);
      lens.add(mk(ring(lr, lr - 0.017, -0.015, 0, 40), ringM));
      const gl = mk(cyl(lr - 0.017, 0.001, 40), glassM);
      gl.rotation.x = Math.PI;
      gl.position.z = -0.006;
      lens.add(gl);
      lens.add(mk(ring(lr * 0.6, lr * 0.52, -0.0085, -0.006, 32), barrelM));
      lens.add(mk(dome(lr * 0.34, -0.0075, -0.005, 24, 6), eyeM));
      isl.add(lens);
    }
    const fl = mk(cyl(0.03, 0.001, 24), mat({ color: lin('#f1e2b0'), rough: 0.4, env: 0.3, emissive: lin('#3a2f12') }));
    fl.rotation.x = Math.PI;
    fl.position.set(-0.09, 0.09, -0.0115);
    isl.add(fl);
    const mic = mk(cyl(0.011, 0.001, 16), mat({ color: lin('#05060a'), rough: 0.6, env: 0.1 }));
    mic.rotation.x = Math.PI;
    mic.position.set(-0.165, 0.02, -0.0115);
    isl.add(mic);
    g.add(isl);
    L.back.add(g);
    P.back = g;
  }

  // ---- graphite sheet and the wireless charging coil
  {
    const sheet = mk(extrude(rrPath(0.96, 1.26, 0.04, 6, 0, -0.35), 0.004, { flipU: true }), mat({ tex: T.graphite, rough: 0.44, metal: 0.4, env: 0.45, bump: { k: 700, a: 0.05 } }));
    sheet.position.z = -0.05;
    L.graph.add(sheet);
    const coil = new THREE.Group();
    coil.position.set(AT.coil[0], AT.coil[1], -0.05);
    const cm = mat({ color: lin('#c9803f'), rough: 0.34, metal: 0.95, env: 0.8, emissive: [0, 0, 0] });
    for (let i = 0; i < 7; i++) {
      const r1 = 0.42 - i * 0.024;
      coil.add(mk(ring(r1, r1 - 0.015, -0.005, 0, 56), cm));
    }
    L.graph.add(coil);
    P.coil = coil;
  }

  // ---- vapor chamber
  {
    const pts = [
      [-0.46, -0.5],
      [0.46, -0.5],
      [0.46, 0.56],
      [0.06, 0.56],
      [0.06, 0.94],
      [-0.46, 0.94],
    ];
    const vc = mk(extrude(roundPoly(pts, 0.05), 0.008, { bevel: 0.002, flipU: true }), mat({ tex: T.vc, rough: 0.36, metal: 0.92, env: 0.8 }));
    vc.position.z = -0.042;
    L.vc.add(vc);
    P.vc = vc;
  }

  // ---- mid-frame: outer band, plate, mainboard, chips, battery, cameras, speaker
  {
    const sp = slabParts(w, h, d, r, 0.012, 10, 3);
    L.mid.add(mk(sp.side, metal(FRAME, { rough: 0.26, bump: { k: 520, a: 0.04, axis: 'y' } })));
    const band = mat({ color: lin('#4a505e'), rough: 0.55, metal: 0.2, env: 0.3 });
    for (const sx of [-1, 1])
      for (const y of [0.98, -0.98]) {
        const b = mk(box(0.004, 0.014, d * 0.9), band);
        b.position.set(sx * (w / 2 + 0.0006), y, 0);
        L.mid.add(b);
      }
    for (const x of [-0.33, 0.33]) {
      const b = mk(box(0.014, 0.004, d * 0.9), band);
      b.position.set(x, h / 2 + 0.0006, 0);
      L.mid.add(b);
    }
    const btn = metal(FRAME, { rough: 0.2 });
    for (const [x, y, hh] of [
      [w / 2 + 0.006, 0.42, 0.26],
      [-w / 2 - 0.006, 0.58, 0.5],
    ]) {
      const b = mk(box(0.022, hh, 0.05), btn);
      b.position.set(x, y, 0);
      L.mid.add(b);
    }
    const plate = mk(extrude(rrPath(w - 0.05, h - 0.05, r - 0.025, 8), 0.012, { flipU: true }), mat({ tex: T.mid, rough: 0.5, metal: 0.75, env: 0.5 }));
    plate.position.z = 0.028;
    L.mid.add(plate);

    // perimeter adhesive: the single sealed line that keeps water out (IP68)
    const gasket = mk(
      extrude(rrPath(w - 0.05, h - 0.05, r - 0.025, 8), 0.005, { holes: [rrPath(w - 0.105, h - 0.105, r - 0.052, 8)], flipU: true }),
      mat({ color: lin('#1a1c22'), rough: 0.55, env: 0.25, emissive: [0, 0, 0] }),
    );
    gasket.position.z = -0.056;
    L.mid.add(gasket);
    P.gasket = gasket;

    const board = mk(
      extrude(
        roundPoly(
          [
            [-0.54, 0.3],
            [0.54, 0.3],
            [0.54, 0.6],
            [0.08, 0.6],
            [0.08, 1.16],
            [-0.54, 1.16],
          ],
          0.03,
        ),
        0.012,
        { flipU: true },
      ),
      mat({ tex: T.pcb, rough: 0.5, env: 0.3, coat: 0.35, coatRough: 0.12 }),
    );
    board.position.z = 0.016;
    L.mid.add(board);
    P.board = board;
    const zb = 0.016;
    // system-on-chip and modem under their shield cans
    part('socSub', box(0.33, 0.33, 0.006), mat({ color: lin('#0f4030'), rough: 0.5, env: 0.3, coat: 0.3 }), AT.soc[0], AT.soc[1], zb - 0.003);
    part('socLid', box(0.31, 0.31, 0.022), mat({ tex: T.socLid, rough: 0.4, metal: 0.85, env: 0.75 }), AT.soc[0], AT.soc[1], zb - 0.017);
    part('modem', box(0.24, 0.16, 0.018), mat({ tex: T.modemLid, rough: 0.4, metal: 0.85, env: 0.75 }), AT.modem[0], AT.modem[1], zb - 0.009);
    const ic = mat({ color: lin('#16181e'), rough: 0.42, env: 0.3, coat: 0.3 });
    const can = mat({ color: lin('#b3b9c4'), rough: 0.42, metal: 0.85, env: 0.7 });
    part('pmic', box(0.13, 0.13, 0.012), ic, 0.04, 0.45, zb - 0.006);
    part('ufs', box(0.1, 0.16, 0.012), ic, 0.0, 0.86, zb - 0.006);
    part('rf1', box(0.26, 0.1, 0.016), can, -0.26, 1.06, zb - 0.008);
    part('rf2', box(0.14, 0.09, 0.014), can, -0.02, 1.07, zb - 0.007);
    part('ic2', box(0.1, 0.08, 0.01), ic, 0.3, 0.46, zb - 0.005);
    const conn = mat({ color: lin('#101216'), rough: 0.5, env: 0.3 });
    const gold = mat({ color: lin('#d9a441'), rough: 0.3, metal: 1, env: 0.9 });
    for (const [x, y, ww] of [
      [0.22, 0.345, 0.14],
      [0.42, 0.535, 0.16],
      [0.15, 0.56, 0.1],
    ]) {
      part('conn', box(ww, 0.045, 0.012), conn, x, y, zb - 0.006);
      part('pins', box(ww * 0.86, 0.012, 0.004), gold, x, y, zb - 0.013);
    }
    const tan = mat({ color: lin('#b08a5a'), rough: 0.5, env: 0.3 });
    const blk = mat({ color: lin('#1b1d24'), rough: 0.5, env: 0.3 });
    for (let i = 0; i < 26; i++) {
      const x = rrnd(-0.5, 0.5);
      const y = rrnd(0.34, 1.12);
      if (x > 0.06 && y > 0.58) continue;
      if (Math.hypot(x - AT.soc[0], y - AT.soc[1]) < 0.2) continue;
      if (Math.abs(x - AT.modem[0]) < 0.15 && Math.abs(y - AT.modem[1]) < 0.11) continue;
      if (Math.abs(x - 0.04) < 0.09 && Math.abs(y - 0.45) < 0.09) continue;
      const ww = rnd() > 0.5 ? 0.028 : 0.018;
      part('p', box(ww, 0.014, 0.008), rnd() > 0.5 ? tan : blk, x, y, zb - 0.004);
    }
    // camera modules behind the lenses
    const camM = mat({ color: lin('#23262f'), rough: 0.45, metal: 0.7, env: 0.55 });
    const barrel = mat({ color: lin('#0c0d12'), rough: 0.3, env: 0.5 });
    for (const [lx, ly, lr] of [
      [0.09, 0.09, 0.076],
      [0.09, -0.09, 0.076],
      [-0.09, -0.09, 0.062],
    ]) {
      const x = AT.cam[0] + lx;
      const y = AT.cam[1] + ly;
      part('cam', box(lr * 2.3, lr * 2.3, 0.05), camM, x, y, -0.004);
      const b = part('camBarrel', cyl(lr, 0.03, 32), barrel, x, y, -0.044);
      b.rotation.x = Math.PI;
    }
    // battery: a pouch cell glued straight onto the frame, with stretch-release pull tabs
    const bat = new THREE.Group();
    bat.position.set(0, 0, -0.03);
    L.mid.add(bat);
    const cell = mk(extrude(rrPath(1.0, 1.28, 0.035, 6, 0, -0.34), 0.056, { bevel: 0.005, bevelSegments: 2, flipU: true }), mat({ tex: T.battery, rough: 0.56, env: 0.22, bump: { k: 600, a: 0.03 } }));
    bat.add(cell);
    const tabM = mat({ color: lin('#35c27a'), rough: 0.6, env: 0.2 });
    for (const x of [-0.32, 0.32]) {
      const tb = mk(box(0.13, 0.075, 0.004), tabM);
      tb.position.set(x, -1.0, 0.03);
      bat.add(tb);
    }
    const pullGeo = box(0.15, 0.3, 0.004);
    pullGeo.translate(0, -0.15, 0);
    const pull = mk(pullGeo, mat({ color: lin('#e9f7ef'), rough: 0.6, env: 0.2 }));
    pull.position.set(0, -0.965, 0.03);
    pull.scale.y = 0.25;
    bat.add(pull);
    P.battery = bat;
    P.cell = cell;
    P.pull = pull;
    // adhesive strips under the cell (seen when it is pulled out)
    const glue = mat({ color: lin('#d9dce3'), rough: 0.7, env: 0.15 });
    for (const x of [-0.3, 0.3]) part('glue', box(0.2, 1.1, 0.003), glue, x, -0.34, 0.0255);
    part('flex', box(0.16, 0.13, 0.004), mat({ color: lin('#b5651d'), rough: 0.5, env: 0.3 }), 0.22, 0.335, -0.012);
    part('flexConn', box(0.12, 0.04, 0.012), conn, 0.22, 0.345, -0.016);
    // bottom: speaker, USB-C port, haptic motor
    part('speaker', box(0.42, 0.13, 0.05), mat({ tex: T.speaker, rough: 0.5, env: 0.4 }), -0.29, -1.1, -0.004);
    part('usb', box(0.17, 0.13, 0.05), metal('#a3a9b4', { rough: 0.32 }), 0, -1.105, -0.004);
    part('usbSlot', box(0.11, 0.012, 0.03), mat({ color: lin('#07080b'), rough: 0.6, env: 0.1 }), 0, -1.171, -0.004);
    part('haptic', box(0.3, 0.12, 0.045), metal('#7d8492', { rough: 0.36 }), 0.32, -1.1, -0.006);
    // speaker holes and microphone on the bottom edge
    const hole = mat({ color: lin('#06070a'), rough: 0.7, env: 0.05 });
    for (let i = 0; i < 6; i++) part('hole', box(0.022, 0.004, 0.022), hole, -0.44 + i * 0.045, -h / 2 - 0.0004, 0);
  }

  // ---- display: panel back, front glass, screen
  {
    const panel = mk(extrude(rrPath(w - 0.05, h - 0.05, r - 0.025, 8), 0.012, { flipU: true }), mat({ tex: T.panel, rough: 0.46, metal: 0.6, env: 0.5 }));
    panel.position.z = 0.04;
    L.disp.add(panel);
    P.panel = panel;
    const g = new THREE.Group();
    const sp = slabParts(w - 0.014, h - 0.014, 0.013, r - 0.007, 0.004, 8, 2);
    g.add(mk(sp.front, mat({ color: [0.006, 0.006, 0.009], rough: 0.05, env: 0.35, coat: 1, coatRough: 0.02 })));
    g.add(mk(sp.back, mat({ color: lin('#07080b'), rough: 0.7, env: 0.04 })));
    g.add(mk(sp.side, mat({ color: lin('#10131c'), rough: 0.3, env: 0.5 })));
    g.position.z = d / 2 - 0.0065;
    L.disp.add(g);
    P.glass = g;
    const screen = mk(quad(w - 0.06, h - 0.06), mat({ color: [0.004, 0.004, 0.006], tex: null, glow: 1, rough: 0.06, env: 0.16, coat: 0.55, coatRough: 0.02 }));
    screen.position.z = d / 2 + 0.0006;
    screen.userData.noShadow = true;
    L.disp.add(screen);
    P.screen = screen;
  }

  if (o.show) for (const k in L) L[k].visible = o.show.includes(k);
  const screenCanvas = mkCanvas(SCREEN_PX.w, SCREEN_PX.h);
  const screenCtx = screenCanvas.getContext('2d');
  const BAT0 = P.battery.position.clone();
  const PULL0 = P.pull.scale.y;
  root.userData = {
    ...DIM,
    L,
    P,
    AT,
    screenCanvas,
    screenCtx,
    /** Show a UI on the screen (draw(g, w, h)); null turns the screen off. */
    setScreen(draw) {
      if (!draw) {
        P.screen.material.tex = null;
        return;
      }
      screenCtx.setTransform(1, 0, 0, 1, 0, 0);
      screenCtx.globalAlpha = 1;
      screenCtx.globalCompositeOperation = 'source-over';
      screenCtx.clearRect(0, 0, SCREEN_PX.w, SCREEN_PX.h);
      draw(screenCtx, SCREEN_PX.w, SCREEN_PX.h);
      P.screen.material.tex = tex(screenCanvas);
    },
    /** 0 = closed, 1 = layers pulled apart along z. */
    explode(k, s = 1) {
      L.back.position.z = -k * 1.9 * s;
      L.graph.position.z = -k * 1.25 * s;
      L.vc.position.z = -k * 0.62 * s;
      L.disp.position.z = k * 0.75 * s;
      P.gasket.position.z = -0.056 - k * 0.3 * s;
    },
    /** Lift only the back glass off the frame (0..1). */
    liftBack(k, s = 1) {
      L.back.position.z = -k * 0.62 * s;
    },
    /** Pull the cell out of the frame along -z; the pull tab stretches first. */
    pullBattery(k, s = 1) {
      P.pull.scale.y = PULL0 + k * 1.5 * s;
      P.battery.position.z = BAT0.z - Math.max(0, k - 0.15) * 0.55 * s;
    },
    /** World position of a named part. */
    world(name, out = [0, 0, 0]) {
      const a = AT[name];
      const v = root.localToWorld(new THREE.Vector3(a[0], a[1], a[2]));
      out[0] = v.x;
      out[1] = v.y;
      out[2] = v.z;
      return out;
    },
  };
  return root;
}

// ------------------------------------------------------------------ the 2013 phone
export const RDIM = { w: 1.26, h: 2.46, d: 0.19, r: 0.24 };
/** Where things sit inside the old phone (local coordinates). */
export const RAT = {
  bay: [0, -0.2, 0.03],
  battery: [0, -0.2, -0.03],
  cam: [0.06, 0.88, -0.09],
  cover: [0, 0, -RDIM.d / 2],
  home: [0, -1.07, RDIM.d / 2],
  contacts: [0, 0.34, 0.02],
  clip: [0.5, -0.5, -0.07],
  screen: [0, 0.02, RDIM.d / 2],
};
export 

// =============================================================================================
// Airliner: fuselage with a painted livery, swept wings with a real airfoil section, engines,
// tail and navigation lights. Local frame: nose +z, up +y, span along x. Length 6.4 units.
// =============================================================================================
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mix = (a, b, k) => a + (b - a) * k;

/** Thin box between two points. */
function strutGeo(a, b, t) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const g = box(t, len, t);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(1, 1, 1)));
  return g;
}

// fuselage profile [radius, z] from the tail cone to the nose
const FUS = [[0, -3.2], [0.05, -3.16], [0.13, -2.9], [0.22, -2.4], [0.3, -1.7], [0.34, -0.9], [0.345, 0.4], [0.345, 1.7], [0.33, 2.2], [0.29, 2.6], [0.21, 2.9], [0.11, 3.08], [0.04, 3.16], [0, 3.19]];
/** Texture v (0 tail .. 1 nose) for a fuselage station z. */
const FUS_V = (() => {
  const c = [0];
  for (let i = 1; i < FUS.length; i++) c.push(c[i - 1] + Math.hypot(FUS[i][0] - FUS[i - 1][0], FUS[i][1] - FUS[i - 1][1]));
  const total = c[c.length - 1];
  return (z) => {
    for (let i = 1; i < FUS.length; i++)
      if (z <= FUS[i][1]) return (c[i - 1] + ((c[i] - c[i - 1]) * (z - FUS[i - 1][1])) / (FUS[i][1] - FUS[i - 1][1] || 1)) / total;
    return 1;
  };
})();
/** Fuselage radius at a station. */
const FUS_R = (z) => {
  for (let i = 1; i < FUS.length; i++) if (z <= FUS[i][1]) return mix(FUS[i - 1][0], FUS[i][0], clamp01((z - FUS[i - 1][1]) / (FUS[i][1] - FUS[i - 1][1] || 1)));
  return 0;
};
const FUS_SX = 0.95;
const FUS_SY = 1.06;
/** Height of the tail upsweep at a station. */
const FUS_UP = (z) => 0.17 * Math.pow(clamp01((-z - 1.0) / 2.2), 1.6);

function fuselageGeo() {
  const g = lathe(FUS, 44);
  const P = g.attributes.position.array;
  const N = g.attributes.normal.array;
  for (let i = 0; i < P.length; i += 3) {
    const z = P[i + 2];
    const k = clamp01((-z - 1.0) / 2.2);
    const dup = z < -1.0 ? (-0.17 * 1.6 * Math.pow(k, 0.6)) / 2.2 : 0; // d(up)/dz
    P[i] *= FUS_SX;
    P[i + 1] = P[i + 1] * FUS_SY + FUS_UP(z);
    const nx = N[i] / FUS_SX;
    const ny = N[i + 1] / FUS_SY;
    const nz = N[i + 2] - dup * ny;
    const l = Math.hypot(nx, ny, nz) || 1;
    N[i] = nx / l;
    N[i + 1] = ny / l;
    N[i + 2] = nz / l;
  }
  return g;
}

function fuselageTexture(c, w, h) {
  const su = (side, d) => (((side + d) % 1) + 1) % 1;
  const band = (u0, u1, color, z0 = -3.3, z1 = 3.3) => {
    c.fillStyle = color;
    for (const off of [-1, 0, 1]) c.fillRect((u0 + off) * w, FUS_V(z0) * h, (u1 - u0) * w, (FUS_V(z1) - FUS_V(z0)) * h);
  };
  c.fillStyle = '#e9edf5';
  c.fillRect(0, 0, w, h);
  // grey belly
  const b = c.createLinearGradient(0.57 * w, 0, 0.93 * w, 0);
  b.addColorStop(0, 'rgba(160,172,198,0)');
  b.addColorStop(0.2, '#a7b2ca');
  b.addColorStop(0.8, '#a7b2ca');
  b.addColorStop(1, 'rgba(160,172,198,0)');
  c.fillStyle = b;
  c.fillRect(0.57 * w, 0, 0.36 * w, h);
  // cheatlines: channel yellow over navy, under the windows on both sides
  for (const s of [0, 0.5]) {
    band(su(s, -0.05), su(s, -0.028), '#1c2a5e', -2.75, 2.75);
    band(su(s, -0.03), su(s, -0.014), '#ffd60a', -2.8, 2.8);
  }
  // tail cone and radome
  band(0, 1, '#39415a', -3.3, -2.98);
  band(0, 1, '#cdd4e2', 3.02, 3.3);
  // panel seams
  c.strokeStyle = 'rgba(40,52,84,0.22)';
  c.lineWidth = 2;
  for (const z of [-2.2, -1.1, 0.2, 1.3, 2.45]) {
    c.beginPath();
    c.moveTo(0, FUS_V(z) * h);
    c.lineTo(w, FUS_V(z) * h);
    c.stroke();
  }
  // doors
  for (const s of [0, 0.5])
    for (const z of [2.42, -1.55]) {
      const x = su(s, 0.03) * w;
      rr(c, x - 26, FUS_V(z) * h - 48, 52, 96, 12);
      c.strokeStyle = 'rgba(40,52,84,0.55)';
      c.lineWidth = 3;
      c.stroke();
      rr(c, x - 9, FUS_V(z) * h - 30, 18, 22, 6);
      c.fillStyle = '#0d1424';
      c.fill();
    }
  // cabin windows
  for (let z = -2.15; z <= 2.2; z += 0.115) {
    if (Math.abs(z - 2.42) < 0.24 || Math.abs(z + 1.55) < 0.24) continue;
    for (const s of [0, 0.5]) {
      const x = su(s, 0.054) * w;
      const y = FUS_V(z) * h;
      rr(c, x - 11, y - 9, 22, 19, 7);
      c.fillStyle = '#0c1322';
      c.fill();
      rr(c, x - 7, y - 6, 8, 6, 3);
      c.fillStyle = 'rgba(150,190,255,0.35)';
      c.fill();
    }
  }
  // cockpit windshield
  c.fillStyle = '#0b1220';
  c.beginPath();
  const y0 = FUS_V(2.74) * h;
  const y1 = FUS_V(3.0) * h;
  c.moveTo(0.115 * w, y0);
  c.lineTo(0.385 * w, y0);
  c.lineTo(0.33 * w, y1);
  c.lineTo(0.17 * w, y1);
  c.closePath();
  c.fill();
  c.strokeStyle = '#e9edf5';
  c.lineWidth = 5;
  for (const u of [0.2, 0.25, 0.3]) {
    c.beginPath();
    c.moveTo(u * w, y0);
    c.lineTo(mix(u, 0.25, 0.35) * w, y1);
    c.stroke();
  }
}

function logoTexture(c, s) {
  c.fillStyle = '#ffd60a';
  c.fillRect(0, 0, s, s);
  c.fillStyle = '#0b0d14';
  c.font = `900 ${s * 0.5}px Inter`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('JS', s / 2, s * 0.53);
}

/**
 * Airfoil-section lifting surface: span along x (side = +1 / -1), chord along z (leading edge +z).
 * Returns [upper, lower] geometries; the normals point outwards on both.
 */
function wingGeo({ span, root, tip, sweep, tRoot = 0.13, tTip = 0.1, dihedral = 0, side = 1, nu = 12, nv = 8 }) {
  const surf = (sign) =>
    gridGeo(
      nu,
      nv,
      (u, v) => {
        const ch = mix(root, tip, v);
        const tr = mix(tRoot, tTip, v);
        const yt = 5 * tr * ch * (0.2969 * Math.sqrt(u) - 0.126 * u - 0.3516 * u * u + 0.2843 * u * u * u - 0.1015 * u * u * u * u);
        const camber = 0.022 * ch * 4 * u * (1 - u);
        return [side * v * span, sign * yt + camber + dihedral * v * span, (0.5 - u) * ch - sweep * v];
      },
      sign * side > 0,
    );
  return [surf(1), surf(-1)];
}

export function buildAirliner(o = {}) {
  const root = new THREE.Group();
  const acc = o.accent || '#1d2b5e';
  const paint = mat({ tex: tex(cv(1024, 2048, fuselageTexture)), rough: 0.3, metal: 0.02, env: 0.6, coat: 0.7, coatRough: 0.04, heat: false });
  const wingM = mat({ color: lin('#dde3ee'), rough: 0.32, metal: 0.12, env: 0.62, coat: 0.5, coatRough: 0.05, double: true, heat: false });
  const finM = mat({ color: lin(acc), rough: 0.3, metal: 0.05, env: 0.6, coat: 0.7, coatRough: 0.04, double: true, heat: false });
  const nacM = mat({ color: lin('#e6eaf2'), rough: 0.28, metal: 0.05, env: 0.7, coat: 0.6, coatRough: 0.04, heat: false });
  const darkM = mat({ color: lin('#191d27'), rough: 0.42, metal: 0.8, env: 0.6, heat: false });
  const steelM = mat({ color: lin('#c3cad8'), rough: 0.24, metal: 0.92, env: 0.85, heat: false });
  const L = {};
  const P = {};

  // fuselage
  L.fus = new THREE.Group();
  L.fus.add(mk(fuselageGeo(), paint));
  root.add(L.fus);

  // wings
  L.wings = new THREE.Group();
  for (const side of [1, -1]) {
    const w = new THREE.Group();
    const [up, lo] = wingGeo({ span: 2.75, root: 1.3, tip: 0.38, sweep: 1.35, tRoot: 0.13, tTip: 0.1, dihedral: 0.09, side });
    w.add(mk(up, wingM), mk(lo, wingM));
    // winglet
    const wl = new THREE.Group();
    const [wu, wlo] = wingGeo({ span: 0.34, root: 0.38, tip: 0.16, sweep: 0.16, tRoot: 0.1, tTip: 0.09, side, nu: 8, nv: 4 });
    wl.add(mk(wu, finM), mk(wlo, finM));
    wl.position.set(side * 2.75, 0.09 * 2.75, -1.35);
    wl.rotation.z = side * 1.15;
    w.add(wl);
    w.position.set(side * 0.26, -0.13, 0.42);
    L.wings.add(w);
    // engine
    const e = new THREE.Group();
    e.add(mk(lathe([[0, -0.5], [0.09, -0.5], [0.135, -0.44], [0.185, -0.1], [0.2, 0.2], [0.196, 0.4], [0.176, 0.46], [0.156, 0.44], [0.15, 0.3], [0, 0.3]], 28), nacM));
    e.add(mk(cyl(0.148, 0.012, 28), darkM));
    e.add(mk(dome(0.06, 0.3, 0.085, 20, 6), steelM));
    e.add(mk(lathe([[0, -0.68], [0.045, -0.62], [0.08, -0.52], [0.088, -0.46]], 20), steelM));
    e.add(mk(strutGeo([0, 0.16, 0.1], [0, 0.36, -0.12], 0.06), wingM));
    e.position.set(side * 1.12, -0.47, 0.52);
    L.wings.add(e);
  }
  root.add(L.wings);

  // tail
  L.tail = new THREE.Group();
  const fin = new THREE.Group();
  const [fu, fl] = wingGeo({ span: 1.2, root: 1.1, tip: 0.44, sweep: 0.86, tRoot: 0.1, tTip: 0.09, side: 1 });
  fin.add(mk(fu, finM), mk(fl, finM));
  fin.rotation.z = Math.PI / 2;
  fin.position.set(0, 0.27 + FUS_UP(-2.4), -2.42);
  L.tail.add(fin);
  const logo = tex(cv(256, 256, logoTexture));
  const logoM = mat({ tex: logo, rough: 0.35, env: 0.5, coat: 0.5, heat: false });
  for (const sx of [1, -1]) {
    const d = mk(cyl(0.2, 0.012, 36), logoM);
    d.rotation.y = (sx * Math.PI) / 2;
    d.position.set(sx * 0.05, 0.27 + FUS_UP(-2.4) + 0.62, -2.42 - 0.72);
    L.tail.add(d);
    const st = new THREE.Group();
    const [su, sl] = wingGeo({ span: 1.05, root: 0.72, tip: 0.3, sweep: 0.62, tRoot: 0.1, tTip: 0.09, dihedral: 0.07, side: sx });
    st.add(mk(su, wingM), mk(sl, wingM));
    st.position.set(sx * 0.12, 0.12 + FUS_UP(-2.7), -2.72);
    L.tail.add(st);
  }
  root.add(L.tail);

  // lights: steady navigation lights, blinking beacon and strobes, landing lights
  const light = (x, y, z, r, s = 0.035) => {
    const m = mat({ color: [0.04, 0.04, 0.05], emissive: [r[0], r[1], r[2]], rough: 0.4, heat: false });
    const mesh = mk(dome(s, 0, s, 12, 4), m);
    const g = new THREE.Group();
    g.add(mesh, mk(dome(s, 0, s, 12, 4), m).rotateX(Math.PI));
    g.position.set(x, y, z);
    root.add(g);
    return m;
  };
  P.navL = light(2.75 + 0.26, -0.13 + 0.09 * 2.75, 0.42 - 1.35 - 0.1, [3.2, 0.25, 0.2]);
  P.navR = light(-2.75 - 0.26, -0.13 + 0.09 * 2.75, 0.42 - 1.35 - 0.1, [0.2, 3.0, 0.5]);
  P.tail = light(0, 0.2 + FUS_UP(-3.0), -3.12, [2.6, 2.6, 2.8]);
  P.beacon = light(0, 0.37, 0.3, [0, 0, 0], 0.04);
  P.strobeL = light(2.75 + 0.3, -0.13 + 0.09 * 2.75 + 0.05, 0.42 - 1.35 - 0.22, [0, 0, 0]);
  P.strobeR = light(-2.75 - 0.3, -0.13 + 0.09 * 2.75 + 0.05, 0.42 - 1.35 - 0.22, [0, 0, 0]);
  P.landL = light(0.62, -0.2, 0.95, [3.4, 3.3, 3.0], 0.045);
  P.landR = light(-0.62, -0.2, 0.95, [3.4, 3.3, 3.0], 0.045);

  root.userData = {
    L,
    P,
    /** Beacon and strobes blink; landing lights follow `k`. */
    update(t, k = 1) {
      const bl = (t * 1.05) % 1 < 0.12 ? 1 : 0;
      const st = (t * 0.95 + 0.5) % 1 < 0.05 || ((t * 0.95 + 0.5) % 1 > 0.12 && (t * 0.95 + 0.5) % 1 < 0.17) ? 1 : 0;
      P.beacon.emissive = [3.4 * bl, 0.2 * bl, 0.15 * bl];
      P.strobeL.emissive = P.strobeR.emissive = [4 * st, 4 * st, 4.4 * st];
      P.landL.emissive = P.landR.emissive = [3.4 * k, 3.3 * k, 3.0 * k];
    },
  };
  root.scale.setScalar(o.scale ?? 1);
  return root;
}

// =============================================================================================
// Cell tower: tapered lattice mast in red and white bands, three sector antennas, a dish and a beacon.
// =============================================================================================
export function buildTower(o = {}) {
  const root = new THREE.Group();
  const H = o.h ?? 3.2;
  const steel = mat({ color: lin('#d9dee8'), rough: 0.4, metal: 0.6, env: 0.6, heat: false });
  const red = mat({ color: lin('#c8412f'), rough: 0.45, metal: 0.3, env: 0.5, heat: false });
  const dark = mat({ color: lin('#2a303c'), rough: 0.5, metal: 0.4, env: 0.5, heat: false });
  const panel = mat({ color: lin('#eef1f6'), rough: 0.35, metal: 0.1, env: 0.6, coat: 0.4, heat: false });
  const segs = 7;
  const hw = (y) => mix(0.4, 0.13, y / H);
  const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let i = 0; i < segs; i++) {
    const ya = (i / segs) * H;
    const yb = ((i + 1) / segs) * H;
    const ha = hw(ya);
    const hb = hw(yb);
    const m = i % 2 ? red : steel;
    for (let c = 0; c < 4; c++) {
      const [sx, sz] = C[c];
      const [nx, nz] = C[(c + 1) % 4];
      root.add(mk(strutGeo([sx * ha, ya, sz * ha], [sx * hb, yb, sz * hb], 0.04), m));
      root.add(mk(strutGeo([sx * hb, yb, sz * hb], [nx * hb, yb, nz * hb], 0.024), m));
      root.add(mk(strutGeo([sx * ha, ya, sz * ha], [nx * hb, yb, nz * hb], 0.02), m));
    }
  }
  // sector antennas on a ring near the top
  for (let a = 0; a < 3; a++) {
    const ang = (a / 3) * TAU + 0.5;
    const g = new THREE.Group();
    g.add(mk(box(0.13, 0.6, 0.06), panel));
    const feed = mk(box(0.05, 0.1, 0.1), dark);
    feed.position.set(0, 0, -0.07);
    g.add(feed);
    g.position.set(Math.cos(ang) * 0.22, H - 0.42, Math.sin(ang) * 0.22);
    g.rotation.y = -ang + Math.PI / 2;
    root.add(g);
    root.add(mk(strutGeo([Math.cos(ang) * 0.1, H - 0.42, Math.sin(ang) * 0.1], [Math.cos(ang) * 0.2, H - 0.42, Math.sin(ang) * 0.2], 0.03), dark));
  }
  // microwave dish
  const dish = new THREE.Group();
  dish.add(mk(lathe([[0, 0], [0.1, 0.012], [0.19, 0.05], [0.25, 0.1], [0.255, 0.1], [0.19, 0.04], [0.1, 0.004], [0, -0.01]], 24), panel));
  dish.rotation.x = Math.PI / 2;
  dish.position.set(0.2, H - 1.05, 0.1);
  root.add(dish);
  // top mast and beacon
  root.add(mk(strutGeo([0, H, 0], [0, H + 0.42, 0], 0.03), dark));
  const bm = mat({ color: [0.05, 0.02, 0.02], emissive: [3, 0.2, 0.15], rough: 0.4, heat: false });
  const b = mk(dome(0.045, 0, 0.05, 12, 4), bm);
  b.rotation.x = -Math.PI / 2;
  b.position.set(0, H + 0.44, 0);
  root.add(b);
  root.userData = {
    beacon: bm,
    /** k = 0..1 activity (0 calm, 1 overloaded): the beacon blinks faster and turns amber. */
    update(t, k = 0) {
      const rate = 0.8 + 2.6 * k;
      const on = (t * rate) % 1 < 0.5 ? 1 : 0.12;
      bm.emissive = [mix(3.2, 3.6, k) * on, mix(0.2, 1.9, k) * on, mix(0.15, 0.1, k) * on];
    },
  };
  root.scale.setScalar(o.scale ?? 1);
  return root;
}

// =============================================================================================
// Satellite: gold-foil bus, two solar wings, a dish pointing at the earth.
// =============================================================================================
function foilTexture(c, w, h) {
  c.fillStyle = '#b98a2e';
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) {
    const x = rrnd(0, w);
    const y = rrnd(0, h);
    const s = rrnd(8, 34);
    const l = rrnd(30, 78);
    c.fillStyle = `hsla(${rrnd(38, 50)},${rrnd(55, 85)}%,${l}%,0.55)`;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + rrnd(-s, s), y + rrnd(-s, s));
    c.lineTo(x + rrnd(-s, s), y + rrnd(-s, s));
    c.closePath();
    c.fill();
  }
}
function solarTexture(c, w, h) {
  c.fillStyle = '#0d1b4a';
  c.fillRect(0, 0, w, h);
  const nx = 8;
  const ny = 3;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const x = (i / nx) * w + 3;
      const y = (j / ny) * h + 3;
      const g = c.createLinearGradient(x, y, x + w / nx, y + h / ny);
      g.addColorStop(0, '#1b3fa8');
      g.addColorStop(0.5, '#2456d6');
      g.addColorStop(1, '#122a78');
      c.fillStyle = g;
      c.fillRect(x, y, w / nx - 6, h / ny - 6);
      c.strokeStyle = 'rgba(190,210,255,0.35)';
      c.lineWidth = 1;
      for (let k = 1; k < 4; k++) {
        c.beginPath();
        c.moveTo(x + (k * (w / nx - 6)) / 4, y);
        c.lineTo(x + (k * (w / nx - 6)) / 4, y + h / ny - 6);
        c.stroke();
      }
    }
}
export function buildSatellite(o = {}) {
  const root = new THREE.Group();
  const foil = mat({ tex: tex(cv(256, 256, foilTexture)), rough: 0.34, metal: 0.9, env: 0.85, bump: { k: 60, a: 0.1 }, heat: false });
  const solar = mat({ tex: tex(cv(512, 192, solarTexture)), rough: 0.22, metal: 0.35, env: 0.8, coat: 0.6, emissive: [0.015, 0.04, 0.11], double: true, heat: false });
  const white = mat({ color: lin('#e8ecf4'), rough: 0.35, env: 0.6, coat: 0.4, heat: false });
  const dark = mat({ color: lin('#30363f'), rough: 0.5, metal: 0.6, env: 0.5, heat: false });
  root.add(mk(box(0.52, 0.6, 0.66), foil));
  for (const sx of [1, -1]) {
    root.add(mk(strutGeo([sx * 0.26, 0, 0], [sx * 0.42, 0, 0], 0.035), dark));
    const p = mk(box(1.5, 0.02, 0.6), solar);
    p.position.set(sx * 1.17, 0, 0);
    root.add(p);
    root.add(mk(strutGeo([sx * 0.42, 0, -0.3], [sx * 1.92, 0, -0.3], 0.02), dark));
    root.add(mk(strutGeo([sx * 0.42, 0, 0.3], [sx * 1.92, 0, 0.3], 0.02), dark));
  }
  const dish = new THREE.Group();
  dish.add(mk(lathe([[0, 0], [0.13, 0.016], [0.26, 0.066], [0.36, 0.14], [0.366, 0.14], [0.26, 0.054], [0.13, 0.006], [0, -0.012]], 28), white));
  dish.add(mk(strutGeo([0, 0, 0], [0, 0, 0.26], 0.018), dark));
  const feed = mk(cyl(0.04, 0.05, 12), dark);
  feed.rotation.x = Math.PI / 2;
  feed.position.set(0, 0, 0.27);
  dish.add(feed);
  dish.rotation.x = Math.PI / 2;
  dish.position.set(0, -0.3, 0.05);
  root.add(dish);
  root.add(mk(strutGeo([0.16, 0.3, -0.2], [0.16, 0.56, -0.2], 0.02), dark));
  root.add(mk(strutGeo([-0.16, 0.3, 0.2], [-0.16, 0.5, 0.2], 0.02), dark));
  root.scale.setScalar(o.scale ?? 1);
  return root;
}

// =============================================================================================
// 1991 brick phone: thick body, stubby antenna, monochrome LCD and a rubber keypad.
// =============================================================================================
function brickTexture(c, w, h) {
  c.fillStyle = '#1b1e25';
  c.fillRect(0, 0, w, h);
  // earpiece slots
  c.fillStyle = '#0a0c10';
  for (let i = 0; i < 4; i++) rr(c, w / 2 - 62, 46 + i * 13, 124, 6, 3), c.fill();
  // LCD
  const lx = 44;
  const ly = 112;
  const lw = w - 88;
  const lh = 150;
  rr(c, lx - 10, ly - 10, lw + 20, lh + 20, 14);
  c.fillStyle = '#0d0f14';
  c.fill();
  const g = c.createLinearGradient(0, ly, 0, ly + lh);
  g.addColorStop(0, '#a9bd8c');
  g.addColorStop(1, '#8fa577');
  rr(c, lx, ly, lw, lh, 6);
  c.fillStyle = g;
  c.fill();
  c.fillStyle = '#1d2a16';
  // signal bars and battery
  for (let i = 0; i < 5; i++) c.fillRect(lx + 16 + i * 15, ly + 40 - i * 6, 10, 8 + i * 6);
  c.fillRect(lx + lw - 74, ly + 18, 46, 20);
  c.fillRect(lx + lw - 26, ly + 23, 5, 10);
  c.fillRect(lx + lw - 70, ly + 22, 30, 12);
  c.font = '700 54px JBMono';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('1991', lx + lw / 2, ly + 100);
  // keypad
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const kx = 58;
  const ky = 330;
  const kw = (w - 116 - 2 * 16) / 3;
  const kh = 78;
  for (let i = 0; i < 12; i++) {
    const x = kx + (i % 3) * (kw + 16);
    const y = ky + Math.floor(i / 3) * (kh + 16);
    rr(c, x, y + 5, kw, kh, 12);
    c.fillStyle = '#0c0e12';
    c.fill();
    const kg = c.createLinearGradient(0, y, 0, y + kh);
    kg.addColorStop(0, '#e4e7ee');
    kg.addColorStop(1, '#aab0bd');
    rr(c, x, y, kw, kh, 12);
    c.fillStyle = kg;
    c.fill();
    c.fillStyle = '#1b1e25';
    c.font = '800 44px Inter';
    c.fillText(keys[i], x + kw / 2, y + kh / 2 + 3);
  }
  // function keys
  for (let i = 0; i < 3; i++) {
    rr(c, 58 + i * ((w - 116) / 3 + 0) + 4, ky + 4 * (kh + 16) + 6, (w - 116) / 3 - 8, 44, 10);
    c.fillStyle = i === 1 ? '#c8412f' : '#3a4150';
    c.fill();
  }
  // brand strip
  c.fillStyle = '#6d7484';
  c.font = '700 22px JBMono';
  c.fillText('JS-1991', w / 2, h - 34);
}
export function buildBrick(o = {}) {
  const root = new THREE.Group();
  const body = mat({ color: lin("#30343f"), rough: 0.5, metal: 0.08, env: 0.35, bump: { k: 260, a: 0.07 }, heat: false });
  const face = mat({ tex: tex(cv(360, 800, brickTexture)), rough: 0.42, metal: 0.05, env: 0.4, coat: 0.25, coatRough: 0.2, heat: false });
  const dark = mat({ color: lin('#13151a'), rough: 0.5, metal: 0.1, env: 0.35, heat: false });
  const BW = 0.84;
  const BH = 1.9;
  const BD = 0.36;
  const g = box(BW, BH, BD);
  // soften the silhouette: pull the corners in
  const P = g.attributes.position.array;
  for (let i = 0; i < P.length; i += 3) {
    if (Math.abs(P[i + 2]) > BD / 2 - 1e-6) {
      P[i] *= 0.94;
      P[i + 1] *= 0.97;
    }
  }
  root.add(mk(g, body));
  const f = mk(quad(BW * 0.94, BH * 0.97), face);
  f.position.z = BD / 2 + 0.002;
  root.add(f);
  const ant = mk(cyl(0.055, 0.86, 14, 0.04), dark);
  ant.rotation.x = -Math.PI / 2;
  ant.position.set(BW * 0.3, BH / 2 + 0.4, 0);
  root.add(ant);
  const collar = mk(cyl(0.06, 0.07, 14), dark);
  collar.rotation.x = -Math.PI / 2;
  collar.position.set(BW * 0.3, BH / 2 + 0.02, 0);
  root.add(collar);
  root.userData = { DIM: { w: BW, h: BH, d: BD } };
  root.scale.setScalar(o.scale ?? 1);
  return root;
}
