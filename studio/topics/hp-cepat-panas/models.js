// 3D assets for "Kenapa HP Cepat Panas? Ini yang Terjadi di Dalamnya".
// A code-drawn phone that opens layer by layer (back glass, graphite + charging coil, vapor chamber,
// mid-frame with mainboard and battery, display) plus the parts used in the close-ups.
// Every texture is drawn here; no image files are loaded.
// Local frame: x right, y up, +z towards the screen (the back of the phone is -z).
import { THREE, slabParts, box, quad, cyl, ring, dome, rrPath, extrude, mat, tex, lin } from '../../web/engine/pro3d.js';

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
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#41517a');
  g.addColorStop(0.42, '#2a3554');
  g.addColorStop(1, '#161c31');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const s = c.createLinearGradient(0, 0, w, h * 0.7);
  s.addColorStop(0.28, 'rgba(255,255,255,0)');
  s.addColorStop(0.5, 'rgba(170,200,255,0.13)');
  s.addColorStop(0.72, 'rgba(255,255,255,0)');
  c.fillStyle = s;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 16000; i++) {
    c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.015 + rnd() * 0.045})`;
    c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
  }
  // small maker's mark
  const s2 = 74;
  const x = w / 2 - s2 / 2;
  const y = h * 0.6;
  rr(c, x, y, s2, s2, 18);
  c.strokeStyle = 'rgba(210,222,255,0.5)';
  c.lineWidth = 3;
  c.stroke();
  c.fillStyle = 'rgba(210,222,255,0.62)';
  c.font = '900 38px Inter';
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

// ------------------------------------------------------------------ the phone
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

  // ---- back glass with the camera island
  {
    const g = new THREE.Group();
    const sp = slabParts(w - 0.014, h - 0.014, 0.014, r - 0.007, 0.004, 8, 2);
    g.add(mk(sp.back, mat({ tex: T.back, rough: 0.5, env: 0.28, coat: 0.45, coatRough: 0.24, bump: { k: 900, a: 0.03 } })));
    g.add(mk(sp.front, mat({ color: lin('#090b10'), rough: 0.75, env: 0.04 })));
    g.add(mk(sp.side, mat({ color: lin('#1c2440'), rough: 0.3, env: 0.5, coat: 0.5 })));
    g.position.z = -d / 2 + 0.007;
    const isl = new THREE.Group();
    isl.position.set(AT.cam[0], AT.cam[1], -d / 2 - 0.011);
    const isp = slabParts(0.47, 0.47, 0.022, 0.12, 0.006, 8, 3);
    isl.add(mk(isp.back, mat({ color: lin('#1b2340'), rough: 0.32, env: 0.4, coat: 0.8, coatRough: 0.06 })));
    isl.add(mk(isp.front, mat({ color: lin('#090b10'), rough: 0.75, env: 0.04 })));
    isl.add(mk(isp.side, metal('#55617f', { rough: 0.24 })));
    const ringM = metal('#6c7690', { rough: 0.2 });
    const glassM = mat({ color: lin('#04050a'), rough: 0.05, env: 0.55, coat: 1, coatRough: 0.02 });
    const barrelM = mat({ color: lin('#141a2c'), rough: 0.3, metal: 0.6, env: 0.6 });
    const eyeM = mat({ color: lin('#0b1230'), rough: 0.08, env: 0.7, coat: 1, coatRough: 0.02 });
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
    const cm = mat({ color: lin('#c9803f'), rough: 0.34, metal: 0.95, env: 0.8 });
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
    L.mid.add(mk(sp.side, metal(FRAME, { rough: 0.28, bump: { k: 520, a: 0.045, axis: 'y' } })));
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
    const btn = metal(FRAME, { rough: 0.22 });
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
    const part = (name, geo, material, x, y, z, parent = L.mid) => {
      const m = mk(geo, material);
      m.position.set(x, y, z);
      parent.add(m);
      P[name] = m;
      return m;
    };
    // system-on-chip: substrate, die with labelled blocks, shield can that can lift off
    const soc = new THREE.Group();
    soc.position.set(AT.soc[0], AT.soc[1], zb);
    L.mid.add(soc);
    part('socSub', box(0.33, 0.33, 0.006), mat({ color: lin('#0f4030'), rough: 0.5, env: 0.3, coat: 0.3 }), 0, 0, -0.003, soc);
    const dieS = 0.22;
    const die = part('die', quad(dieS, dieS), mat({ color: [0.02, 0.02, 0.03], tex: T.die, glow: 0.25, rough: 0.2, metal: 0.5, env: 0.7 }), 0, 0, -0.0066, soc);
    die.rotation.y = Math.PI;
    const blocks = {};
    for (const k in DIE) {
      const b = DIE[k];
      const q = part('blk_' + k, quad(b.w * dieS, b.h * dieS), mat({ color: lin(b.col), unlit: true, alpha: 0 }), (0.5 - (b.x + b.w / 2)) * dieS, (0.5 - (b.y + b.h / 2)) * dieS, -0.0078, soc);
      q.rotation.y = Math.PI;
      q.userData.noShadow = true;
      q.userData.noReflect = true;
      blocks[k] = q;
    }
    const lid = new THREE.Group();
    lid.position.z = -0.006;
    soc.add(lid);
    part('socLid', box(0.31, 0.31, 0.024), mat({ tex: T.socLid, rough: 0.4, metal: 0.85, env: 0.75 }), 0, 0, -0.012, lid);
    P.soc = soc;
    P.lid = lid;
    P.blocks = blocks;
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
    // battery
    const bat = mk(extrude(rrPath(1.0, 1.28, 0.035, 6, 0, -0.34), 0.056, { bevel: 0.005, bevelSegments: 2, flipU: true }), mat({ tex: T.battery, rough: 0.56, env: 0.22, bump: { k: 600, a: 0.03 } }));
    bat.position.z = -0.03;
    L.mid.add(bat);
    P.battery = bat;
    part('flex', box(0.16, 0.13, 0.004), mat({ color: lin('#b5651d'), rough: 0.5, env: 0.3 }), 0.22, 0.335, -0.012);
    part('flexConn', box(0.12, 0.04, 0.012), conn, 0.22, 0.345, -0.016);
    // bottom: speaker, USB-C port, haptic motor
    part('speaker', box(0.42, 0.13, 0.05), mat({ tex: T.speaker, rough: 0.5, env: 0.4 }), -0.29, -1.1, -0.004);
    part('usb', box(0.17, 0.13, 0.05), metal('#a3a9b4', { rough: 0.32 }), 0, -1.105, -0.004);
    part('usbSlot', box(0.11, 0.012, 0.03), mat({ color: lin('#07080b'), rough: 0.6, env: 0.1 }), 0, -1.171, -0.004);
    part('haptic', box(0.3, 0.12, 0.045), metal('#7d8492', { rough: 0.36 }), 0.32, -1.1, -0.006);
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
    },
    /** Lift the shield can off the SoC (0..1). */
    openLid(k) {
      P.lid.position.set(-0.2 * k, 0.3 * k, -0.006 - 0.34 * k);
      P.lid.rotation.set(-1.0 * k, 0, 0.25 * k);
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
    update() {},
  };
  if (o.explode) root.userData.explode(o.explode);
  if (o.lid) root.userData.openLid(o.lid);
  return root;
}

// ------------------------------------------------------------------ close-up parts
/** Cutaway block of the vapor chamber: the front face carries the animated cross-section. */
export function cutawayModel(o = {}) {
  const w = o.w ?? 2.5;
  const h = o.h ?? 0.66;
  const d = o.d ?? 1.0;
  const T = textures();
  const g = new THREE.Group();
  const body = mk(box(w, h, d), mat({ tex: T.copper, rough: 0.36, metal: 0.92, env: 0.8 }));
  g.add(body);
  const face = mk(quad(w, h), mat({ color: [0.02, 0.02, 0.03], tex: null, glow: 0.9, rough: 0.5, env: 0.05 }));
  face.position.z = d / 2 + 0.002;
  g.add(face);
  // the chip underneath the hot end and the frame at the cold end
  const sub = mk(box(0.7, 0.05, 0.7), mat({ color: lin('#0f4030'), rough: 0.5, env: 0.3, coat: 0.3 }));
  sub.position.set(-w * 0.28, -h / 2 - 0.025, 0);
  g.add(sub);
  const die = mk(box(0.36, 0.03, 0.36), mat({ color: lin('#1b2340'), rough: 0.2, metal: 0.6, env: 0.7, emissive: lin('#3a1204') }));
  die.position.set(-w * 0.28, -h / 2 - 0.065, 0);
  g.add(die);
  const sink = mk(box(0.16, h * 1.25, d * 1.05), metal('#8f96a4', { rough: 0.3 }));
  sink.position.set(w / 2 + 0.08, 0, 0);
  g.add(sink);
  const canvas = mkCanvas(1000, 264);
  const ctx = canvas.getContext('2d');
  g.userData = {
    w,
    h,
    d,
    face,
    die,
    canvas,
    ctx,
    /** Paint the cross-section (draw(g, 1000, 264)). */
    paint(draw) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      draw(ctx, 1000, 264);
      face.material.tex = tex(canvas);
    },
    update() {},
  };
  return g;
}

/** Flat plate standing upright (thermal comparison). */
export function plateModel(o = {}) {
  const w = o.w ?? 0.9;
  const h = o.h ?? 1.3;
  const T = textures();
  const g = new THREE.Group();
  const m = mk(box(w, h, 0.035), mat({ tex: T.copper, rough: 0.36, metal: 0.92, env: 0.8 }));
  g.add(m);
  const chip = mk(box(0.26, 0.26, 0.05), mat({ color: lin('#1b2340'), rough: 0.3, metal: 0.5, env: 0.6 }));
  chip.position.z = -0.04;
  g.add(chip);
  g.userData = { w, h, plate: m, chip, update() {} };
  return g;
}

/** Thick protective case: back plate with a camera cut-out and a raised rim. */
export function caseModel() {
  const { w, h, d, r } = DIM;
  const g = new THREE.Group();
  const sil = mat({ color: lin('#2c3554'), rough: 0.78, env: 0.14, bump: { k: 240, a: 0.1 } });
  const back = mk(
    extrude(rrPath(w + 0.1, h + 0.1, r + 0.05, 8), 0.035, { holes: [rrPath(0.52, 0.52, 0.14, 8, AT.cam[0], AT.cam[1])], bevel: 0.006, bevelSegments: 2 }),
    sil,
  );
  back.position.z = -d / 2 - 0.062;
  g.add(back);
  const rim = mk(slabParts(w + 0.1, h + 0.1, d + 0.075, r + 0.05, 0.022, 8, 3).side, sil);
  rim.position.z = -0.012;
  g.add(rim);
  g.userData = { update() {} };
  return g;
}

/** Soft pillow: a super-elliptic slab lying in the XY plane, thickness along z. */
export function pillowModel(o = {}) {
  const a = o.a ?? 1.5;
  const b = o.b ?? 1.05;
  const t = o.t ?? 0.36;
  const T = textures();
  const p = 2.6;
  const prof = (u) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), p)), 1 / p);
  const top = gridGeo(26, 20, (s, v) => {
    const u = s * 2 - 1;
    const w2 = v * 2 - 1;
    return [a * u * (1 - 0.05 * w2 * w2), b * w2 * (1 - 0.05 * u * u), t * prof(u) * prof(w2) + 0.012];
  });
  const bottom = gridGeo(26, 20, (s, v) => {
    const u = s * 2 - 1;
    const w2 = v * 2 - 1;
    return [a * u * (1 - 0.05 * w2 * w2), b * w2 * (1 - 0.05 * u * u), -(t * prof(u) * prof(w2) + 0.012)];
  }, true);
  const g = new THREE.Group();
  const m = mat({ tex: T.fabric, rough: 0.92, env: 0.06, bump: { k: 160, a: 0.12 } });
  const tm = mk(top, m);
  const bm = mk(bottom, m);
  g.add(tm, bm);
  g.userData = { a, b, t, update() {} };
  return g;
}

/** USB-C cable: plug and a curved lead. The plug tip points to +y. */
export function cableModel(o = {}) {
  const T = textures();
  const g = new THREE.Group();
  const tip = mk(box(0.15, 0.12, 0.045), metal('#b9bec8', { rough: 0.25 }));
  tip.position.y = 0.06;
  g.add(tip);
  const shell = mk(box(0.24, 0.3, 0.1), mat({ color: lin('#e8ebf2'), rough: 0.45, env: 0.3, coat: 0.3 }));
  shell.position.y = -0.15;
  g.add(shell);
  const curve = new THREE.CatmullRomCurve3(o.path ? o.path.map((p) => new THREE.Vector3(p[0], p[1], p[2])) : [new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0, -0.7, 0), new THREE.Vector3(0.25, -1.05, 0.1), new THREE.Vector3(0.9, -1.2, 0.3), new THREE.Vector3(2.2, -1.25, 0.8)]);
  const tube = new THREE.TubeGeometry(curve, 40, 0.036, 10, false).toNonIndexed();
  g.add(mk(tube, mat({ color: lin('#e8ebf2'), rough: 0.5, env: 0.25 })));
  g.userData = { update() {} };
  return g;
}

/** Battery with a swollen back face (local -z), for the warning shot. */
export function swollenBattery(o = {}) {
  const w = 1.0;
  const h = 1.28;
  const t = 0.056;
  const bulge = o.bulge ?? 0.12;
  const T = textures();
  const g = new THREE.Group();
  const back = gridGeo(
    18,
    22,
    (u, v) => [(u - 0.5) * w, (v - 0.5) * h, -t / 2 - bulge * (1 - (2 * u - 1) ** 2) * (1 - (2 * v - 1) ** 2)],
    true,
    (a, b) => [1 - a, 1 - b],
  );
  g.add(mk(back, mat({ tex: T.battery, rough: 0.56, env: 0.22 })));
  const side = mat({ color: lin('#1a1c22'), rough: 0.6, env: 0.2 });
  const strip = (x0, y0, x1, y1, flip) =>
    gridGeo(
      1,
      1,
      (s, v) => [x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, v === 0 ? -t / 2 : t / 2],
      flip,
    );
  g.add(mk(strip(-w / 2, -h / 2, w / 2, -h / 2, false), side));
  g.add(mk(strip(-w / 2, h / 2, w / 2, h / 2, true), side));
  g.add(mk(strip(-w / 2, -h / 2, -w / 2, h / 2, true), side));
  g.add(mk(strip(w / 2, -h / 2, w / 2, h / 2, false), side));
  const front = mk(quad(w, h), side);
  front.position.z = t / 2;
  g.add(front);
  g.userData = { update() {} };
  return g;
}
