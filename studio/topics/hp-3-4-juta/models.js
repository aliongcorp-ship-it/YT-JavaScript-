// The phone for "Baterai HP Kembung? Jangan Ditusuk!" (the layered phone of videos #6-#9, upgraded).
// The cell is now a pouch that can swell (pillow caps on both faces), the display and the back glass
// hinge open along their left edge when the cell pushes them, and the label is a hazard-yellow sticker.
// Local frame: x right, y up, +z towards the screen (the back of the phone is -z).
import { THREE, slabParts, box, quad, cyl, ring, dome, rrPath, extrude, lathe, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rslab, flat, up } from './props.js';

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
        // finite differences one step inside the grid at the far edges (a step past them is zero
        // and would leave the last row of normals empty)
        const au = a + e <= nu ? a + e : a - e;
        const bv = b + e <= nv ? b + e : b - e;
        const Pu = q(au, b);
        const Pv = q(a, bv);
        const su = au > a ? 1 : -1;
        const sv = bv > b ? 1 : -1;
        const tu = [(Pu[0] - P[0]) * su, (Pu[1] - P[1]) * su, (Pu[2] - P[2]) * su];
        const tv = [(Pv[0] - P[0]) * sv, (Pv[1] - P[1]) * sv, (Pv[2] - P[2]) * sv];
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

/**
 * Pouch cell: a rounded slab whose faces bulge. bt / bb = extra height at the centre of the +z / -z
 * face (world units); the bulge stops short of the sealed flange. Returns the +z cap (flip = false) or
 * the -z cap (flip = true) as a grid surface that sits on the slab's face.
 */
function pillowGeo(w, h, t, bt, bb, r, flip = false, nx = 24, ny = 30) {
  const hw = w / 2;
  const hh = h / 2;
  const edge = 0.1;
  const g = (s) => {
    const u = Math.min(1, Math.abs(s) / (1 - edge));
    return Math.pow(1 - u * u, 0.55);
  };
  const amp = flip ? bb : bt;
  const z0 = flip ? -t / 2 : t / 2;
  const fn = (u, v) => {
    const a = u * 2 - 1;
    const b = v * 2 - 1;
    let x = a * hw;
    let y = b * hh;
    const qx = Math.abs(x) - (hw - r);
    const qy = Math.abs(y) - (hh - r);
    if (qx > 0 && qy > 0) {
      const l = Math.hypot(qx, qy);
      if (l > r) {
        x = Math.sign(x) * (hw - r + (qx * r) / l);
        y = Math.sign(y) * (hh - r + (qy * r) / l);
      }
    }
    return [x, y, z0 + amp * g(a) * g(b)];
  };
  return gridGeo(nx, ny, fn, flip, (u, v) => [flip ? 1 - u : u, 1 - v]);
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
  // battery bounding box: x -0.5..0.5, y -0.98..0.30 (500 px per unit); the label faces the display (+z)
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#cfd4dc');
  g.addColorStop(0.5, '#b9bfc9');
  g.addColorStop(1, '#a4abb6');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  brushed(c, w, h, 1800, 0.06, false);
  // pouch seal: a cross-hatched flange around the cell
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.rect(20, 20, w - 40, h - 40);
  c.clip('evenodd');
  c.fillStyle = 'rgba(40,46,58,0.22)';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(30,36,48,0.28)';
  c.lineWidth = 1.2;
  for (let i = -h; i < w + h; i += 7) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i + h, h);
    c.moveTo(i + h, 0);
    c.lineTo(i, h);
    c.stroke();
  }
  c.restore();
  // protection circuit strip and flex tail at the top
  c.fillStyle = '#15171c';
  rr(c, 26, 26, w - 52, 58, 8);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.1)';
  for (let x = 44; x < w - 70; x += 46) c.fillRect(x, 38, 22, 26);
  c.fillStyle = '#b5651d';
  c.fillRect(w - 130, 70, 76, 46);
  // hazard-yellow label
  const lx = 40;
  const ly = 132;
  const lw = w - 80;
  const lh = 470;
  rr(c, lx, ly, lw, lh, 14);
  c.fillStyle = '#ffd400';
  c.fill();
  c.lineWidth = 5;
  c.strokeStyle = '#101216';
  c.stroke();
  c.fillStyle = '#101216';
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.font = '900 40px Inter';
  c.fillText('Li-ion', lx + 26, ly + 58);
  c.font = '700 18px JBMono';
  c.fillText('1ICP5/62/85', lx + 26, ly + 86);
  c.font = '900 86px Inter';
  c.fillText('5000', lx + 20, ly + 180);
  const w5 = c.measureText('5000').width;
  c.font = '800 34px Inter';
  c.fillText('mAh', lx + 26 + w5 + 12, ly + 180);
  c.font = '700 28px JBMono';
  c.fillText('3.87 V   19.4 Wh', lx + 26, ly + 224);
  // warning strip
  c.fillStyle = '#101216';
  c.fillRect(lx + 18, ly + 250, lw - 36, 62);
  c.fillStyle = '#ffd400';
  c.font = '800 34px Inter';
  c.textAlign = 'center';
  c.fillText('JANGAN DITUSUK', lx + lw / 2, ly + 294);
  // pictograms: warning triangle, no trash, flame
  c.strokeStyle = '#101216';
  c.fillStyle = '#101216';
  c.lineWidth = 5;
  c.lineJoin = 'round';
  const px = lx + 74;
  const py = ly + 392;
  c.beginPath();
  c.moveTo(px, py - 42);
  c.lineTo(px + 46, py + 36);
  c.lineTo(px - 46, py + 36);
  c.closePath();
  c.stroke();
  c.fillRect(px - 3.5, py - 16, 7, 26);
  c.beginPath();
  c.arc(px, py + 22, 4.5, 0, TAU);
  c.fill();
  const tx = lx + lw / 2;
  c.strokeRect(tx - 26, py - 24, 52, 56);
  c.beginPath();
  c.moveTo(tx - 40, py - 34);
  c.lineTo(tx + 40, py + 42);
  c.moveTo(tx + 40, py - 34);
  c.lineTo(tx - 40, py + 42);
  c.stroke();
  const fx = lx + lw - 74;
  c.beginPath();
  c.moveTo(fx, py - 44);
  c.bezierCurveTo(fx + 38, py - 10, fx + 34, py + 40, fx, py + 40);
  c.bezierCurveTo(fx - 34, py + 40, fx - 32, py + 4, fx - 12, py - 10);
  c.bezierCurveTo(fx - 10, py + 4, fx - 2, py + 8, fx + 2, py + 6);
  c.bezierCurveTo(fx + 10, py - 10, fx + 5, py - 28, fx, py - 44);
  c.fill();
  c.font = '700 15px JBMono';
  c.textAlign = 'left';
  c.fillText('SN 28J5-00417-2603', lx + 26, ly + lh - 18);
  matrixCode(c, lx + lw - 100, ly + lh - 84, 72, 14, '#101216');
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
  // the spec lines are plain bars: this label is on the back of the display, so through the screen it
  // would read mirrored
  rr(c, X(0.2) + 120, Y(-0.52) + 22, 106, 17, 4);
  c.fillStyle = '#15171c';
  c.fill();
  c.fillStyle = 'rgba(21,23,28,0.6)';
  rr(c, X(0.2) + 120, Y(-0.52) + 52, 84, 11, 4);
  c.fill();
  rr(c, X(0.2) + 120, Y(-0.52) + 74, 98, 11, 4);
  c.fill();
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

// battery cell (shared by the phone and the loose cell prop)
const CW = 1.0;
const CH = 1.28;
const CT = 0.056;
const CR = 0.035;
const CE = 0.006;
const BULGE = 0.1; // extra height of a fully swollen cell at its centre
const LIFT = 0.1; // display hinge angle when the cell is fully swollen (about 6 degrees)
const LIFT_B = 0.095; // the same for the back glass
const DISP_BULGE = 0.055; // the display bows outwards by this much at the centre
const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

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
    // the back glass hinges along its left edge, so a swollen cell can push it open
    const B = new THREE.Group();
    B.position.set(w / 2, 0, d / 2);
    L.back.add(B);
    B.add(g);
    L.back.position.set(-w / 2, 0, -d / 2);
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
    // battery: a pouch cell glued straight onto the frame, with stretch-release pull tabs.
    // The slab carries the label; two pillow caps on its faces swell when the cell gases.
    const bat = new THREE.Group();
    bat.position.set(0, 0, -0.03);
    L.mid.add(bat);
    const cell = new THREE.Group();
    cell.position.set(0, -0.34, CT / 2 - 0.03);
    bat.add(cell);
    const csp = slabParts(CW, CH, CT, CR, CE, 6, 2);
    const foil = mat({ tex: T.battery, rough: 0.5, env: 0.3, bump: { k: 600, a: 0.03 } });
    const foilBack = mat({ color: lin('#9aa1ac'), rough: 0.5, env: 0.3 });
    cell.add(mk(csp.front, foil), mk(csp.back, foilBack), mk(csp.side, mat({ color: lin('#8b929e'), rough: 0.5, metal: 0.3, env: 0.3 })));
    const capT = mk(pillowGeo(CW - CE * 2, CH - CE * 2, CT, 0, 0, CR - CE, false), foil);
    const capB = mk(pillowGeo(CW - CE * 2, CH - CE * 2, CT, 0, 0, CR - CE, true), foilBack);
    cell.add(capT, capB);
    P.capT = capT;
    P.capB = capB;
    const tabM = mat({ color: lin('#35c27a'), rough: 0.6, env: 0.2 });
    for (const x of [-0.32, 0.32]) {
      const tb = mk(box(0.13, 0.075, 0.004), tabM);
      tb.position.set(x, -1.0, 0.03);
      bat.add(tb);
    }
    const pullGeo = box(0.15, 0.3, 0.004);
    pullGeo.translate(0, -0.15, 0);
    // the pull tab stays short and muted: a long bright strip reads as a white bar under the phone
    const pull = mk(pullGeo, mat({ color: lin('#7f8f88'), rough: 0.7, env: 0.1 }));
    pull.position.set(0, -0.965, 0.03);
    pull.scale.y = 0.2;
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
    // the display hinges along its left edge
    const D = new THREE.Group();
    D.position.set(w / 2, 0, -d / 2);
    L.disp.add(D);
    L.disp.position.set(-w / 2, 0, d / 2);
    const panel = mk(extrude(rrPath(w - 0.05, h - 0.05, r - 0.025, 8), 0.012, { flipU: true }), mat({ tex: T.panel, rough: 0.46, metal: 0.6, env: 0.5 }));
    panel.position.z = 0.04;
    D.add(panel);
    P.panel = panel;
    const g = new THREE.Group();
    const sp = slabParts(w - 0.014, h - 0.014, 0.013, r - 0.007, 0.004, 8, 2);
    g.add(mk(sp.front, mat({ color: [0.006, 0.006, 0.009], rough: 0.05, env: 0.35, coat: 1, coatRough: 0.02 })));
    g.add(mk(sp.back, mat({ color: lin('#07080b'), rough: 0.7, env: 0.04 })));
    g.add(mk(sp.side, mat({ color: lin('#10131c'), rough: 0.3, env: 0.5 })));
    g.position.z = d / 2 - 0.0065;
    D.add(g);
    P.glass = g;
    const screen = mk(pillowGeo(w - 0.06, h - 0.06, 0, 0, 0, r - 0.03, false, 20, 40), mat({ color: [0.004, 0.004, 0.006], tex: null, glow: 1, rough: 0.06, env: 0.03, coat: 0.08, coatRough: 0.03 }));
    // 0.0022 in front of the glass: the depth pre-pass lets a surface within 0.005 % of the stored depth
    // overwrite it, so a screen 0.0006 above the glass vanished in the wide shots (camera 18+ units away)
    screen.position.z = d / 2 + 0.0022;
    screen.userData.noShadow = true;
    D.add(screen);
    P.screen = screen;
  }

  if (o.show) for (const k in L) L[k].visible = o.show.includes(k);
  const screenCanvas = mkCanvas(SCREEN_PX.w, SCREEN_PX.h);
  const screenCtx = screenCanvas.getContext('2d');
  const BAT0 = P.battery.position.clone();
  const PULL0 = P.pull.scale.y;
  let swT = 0;
  let swB = 0;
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
      L.back.position.z = -d / 2 - k * 1.9 * s;
      L.graph.position.z = -k * 1.25 * s;
      L.vc.position.z = -k * 0.62 * s;
      L.disp.position.z = d / 2 + k * 0.75 * s;
      P.gasket.position.z = -0.056 - k * 0.3 * s;
    },
    /** Lift only the back glass off the frame (0..1). */
    liftBack(k, s = 1) {
      L.back.position.z = -d / 2 - k * 0.62 * s;
    },
    /**
     * Swollen cell: k = how far it pushes the display (0..1), kb = how far it pushes the back glass.
     * The caps are rebuilt only when the value changes. Call it before explode / liftBack.
     */
    swell(k, kb = 0) {
      L.disp.position.set(-w / 2, 0, d / 2);
      L.back.position.set(-w / 2, 0, -d / 2);
      const q = Math.round(c01(k) * 250) / 250;
      const qb = Math.round(c01(kb) * 250) / 250;
      if (q !== swT || qb !== swB) {
        swT = q;
        swB = qb;
        P.capT.geometry = pillowGeo(CW - CE * 2, CH - CE * 2, CT, q * BULGE, 0, CR - CE, false);
        P.capB.geometry = pillowGeo(CW - CE * 2, CH - CE * 2, CT, 0, qb * BULGE, CR - CE, true);
        P.screen.geometry = pillowGeo(w - 0.06, h - 0.06, 0, q * DISP_BULGE, 0, r - 0.03, false, 20, 40);
      }
      L.disp.rotation.y = -q * LIFT;
      L.back.rotation.y = qb * LIFT_B;
    },
    /** X-ray: the display turns into a ghost so the cell inside becomes visible (0..1). */
    xray(k) {
      const a = 1 - 0.9 * c01(k);
      for (const m of [P.screen, P.panel, ...P.glass.children]) m.material.alpha = a;
    },
    /** Pull the cell out of the frame along -z; the pull tab stretches first. */
    pullBattery(k, s = 1) {
      P.pull.scale.y = PULL0 + k * 0.42 * s;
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


// ------------------------------------------------------------------ props of video #10
const seeded = (sd) => () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);

/** Loose pouch cell (the hero of the gas scenes). userData.swell(k, kb) bulges the +z / -z face. */
export function buildCell() {
  const T = textures();
  const root = new THREE.Group();
  const sp = slabParts(CW, CH, CT, CR, CE, 6, 2);
  const foil = mat({ tex: T.battery, rough: 0.5, env: 0.3, bump: { k: 600, a: 0.03 } });
  const foilBack = mat({ color: lin('#9aa1ac'), rough: 0.5, env: 0.3 });
  root.add(mk(sp.front, foil), mk(sp.back, foilBack), mk(sp.side, mat({ color: lin('#8b929e'), rough: 0.5, metal: 0.3, env: 0.3 })));
  const capT = mk(pillowGeo(CW - CE * 2, CH - CE * 2, CT, 0, 0, CR - CE, false), foil);
  const capB = mk(pillowGeo(CW - CE * 2, CH - CE * 2, CT, 0, 0, CR - CE, true), foilBack);
  root.add(capT, capB);
  // protection strip, flex tail and pull tabs at the top edge
  root.add(mk(box(0.8, 0.07, 0.02), mat({ color: lin('#15171c'), rough: 0.6, env: 0.15 })).translateX(0).translateY(CH / 2 + 0.02));
  const flex = mk(box(0.16, 0.13, 0.012), mat({ color: lin('#b5651d'), rough: 0.5, env: 0.3 }));
  flex.position.set(0.26, CH / 2 + 0.07, 0);
  root.add(flex);
  const tabM = mat({ color: lin('#35c27a'), rough: 0.6, env: 0.2 });
  for (const x of [-0.32, 0.32]) {
    const tb = mk(box(0.13, 0.075, 0.006), tabM);
    tb.position.set(x, -CH / 2 - 0.03, 0);
    root.add(tb);
  }
  let swT = 0;
  let swB = 0;
  root.userData = {
    DIM: { w: CW, h: CH, d: CT },
    /** k / kb = bulge of the label side / the back side, 0..1. */
    swell(k, kb = 0) {
      const q = Math.round(c01(k) * 250) / 250;
      const qb = Math.round(c01(kb) * 250) / 250;
      if (q === swT && qb === swB) return;
      swT = q;
      swB = qb;
      capT.geometry = pillowGeo(CW - CE * 2, CH - CE * 2, CT, q * BULGE, 0, CR - CE, false);
      capB.geometry = pillowGeo(CW - CE * 2, CH - CE * 2, CT, 0, qb * BULGE, CR - CE, true);
    },
  };
  return root;
}

/** Soft pillow lying on the mat: the phone charging under it traps the heat. */
export function buildPillow() {
  const root = new THREE.Group();
  const W = 2.3;
  const H = 1.6;
  const T = 0.22;
  const R = 0.3;
  const E = 0.05;
  const B = 0.23;
  const cloth = tex(
    cv(512, 360, (c, w, h) => {
      c.fillStyle = '#566a86';
      c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.13)';
      for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 12, h);
      c.strokeStyle = 'rgba(20,30,50,0.1)';
      c.lineWidth = 1;
      for (let i = -h; i < w; i += 5) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + h, h);
        c.stroke();
      }
      for (let i = 0; i < 9000; i++) {
        c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.05})`;
        c.fillRect(rnd() * w, rnd() * h, 1.6, 1.6);
      }
    }),
  );
  const m = mat({ tex: cloth, rough: 0.92, env: 0.04, bump: { k: 500, a: 0.07 } });
  const sp = slabParts(W, H, T, R, E, 8, 3);
  const body = new THREE.Group();
  body.add(mk(sp.front, m), mk(sp.back, m), mk(sp.side, m));
  body.add(mk(pillowGeo(W - E * 2, H - E * 2, T, B, 0, R - E, false, 22, 16), m));
  body.add(mk(pillowGeo(W - E * 2, H - E * 2, T, 0, B, R - E, true, 22, 16), m));
  body.rotation.x = -Math.PI / 2;
  body.position.y = T / 2 + B;
  root.add(body);
  root.userData = { DIM: { w: W, h: H, d: T }, top: T + 2 * B, low: 0 };
  return root;
}

/** Stainless tray: the flat, non-flammable surface for a swollen phone. */
export function buildTray() {
  const root = new THREE.Group();
  const steel = mat({ color: lin('#b4bac4'), rough: 0.36, metal: 0.9, env: 0.75, bump: { k: 300, a: 0.03, axis: 'x' } });
  const W = 1.9;
  const D = 3.0;
  const Hh = 0.09;
  const base = flat(rslab(W, D, 0.03, 0.14, steel, 0.008));
  base.position.y = 0.015;
  const rim = mk(extrude(rrPath(W, D, 0.14, 8), Hh, { holes: [rrPath(W - 0.14, D - 0.14, 0.08, 8)] }), steel);
  rim.rotation.x = -Math.PI / 2;
  root.add(base, rim);
  root.userData = { DIM: { w: W, h: D, d: Hh }, top: 0.03 };
  return root;
}

/** Syringe needle along +z (tip at +z). */
export function buildNeedle() {
  const root = new THREE.Group();
  const hub = mat({ color: lin('#ff7a1a'), rough: 0.45, env: 0.3 });
  const steel = mat({ color: lin('#c9ced6'), rough: 0.2, metal: 1, env: 0.9 });
  root.add(
    mk(
      lathe(
        [
          [0, -0.3],
          [0.1, -0.3],
          [0.1, -0.24],
          [0.075, -0.2],
          [0.06, -0.02],
          [0.03, 0.04],
          [0.016, 0.07],
        ],
        20,
      ),
      hub,
    ),
  );
  const can = mk(cyl(0.02, 1.0, 10), steel);
  can.position.z = 0.57;
  root.add(can);
  root.add(
    mk(
      lathe(
        [
          [0.02, 1.07],
          [0, 1.16],
        ],
        10,
      ),
      steel,
    ),
  );
  root.userData = { tip: [0, 0, 1.16], hub: [0, 0, -0.3] };
  return root;
}

/** Roll of duct tape lying on its side. */
export function buildTape() {
  const root = new THREE.Group();
  const tapeM = mat({ color: lin('#8f96a1'), rough: 0.42, metal: 0.35, env: 0.5 });
  const core = mat({ color: lin('#9a7a55'), rough: 0.9, env: 0.05 });
  const R = 0.5;
  const r = 0.31;
  const Hh = 0.26;
  root.add(up(mk(ring(R, r, 0, Hh, 48), tapeM)));
  root.add(up(mk(ring(r, r - 0.035, -0.002, Hh + 0.002, 48), core)));
  root.userData = { DIM: { w: R * 2, h: Hh, d: R * 2 }, top: Hh };
  return root;
}

/** C-clamp standing on its screw handle. */
export function buildClamp() {
  const root = new THREE.Group();
  const paint = mat({ color: lin('#c23a2b'), rough: 0.5, metal: 0.2, env: 0.35, bump: { k: 400, a: 0.04 } });
  const steel = mat({ color: lin('#b9bec8'), rough: 0.28, metal: 1, env: 0.85 });
  const pts = [
    [-0.5, 0.42],
    [0.42, 0.42],
    [0.42, 0.6],
    [-0.22, 0.6],
    [-0.22, 1.36],
    [0.42, 1.36],
    [0.42, 1.54],
    [-0.5, 1.54],
  ];
  root.add(mk(extrude(roundPoly(pts, 0.06), 0.16, { bevel: 0.012, z0: -0.08 }), paint));
  const screw = up(mk(cyl(0.04, 0.7, 14), steel));
  screw.position.set(0.2, 0.36, 0);
  const pad = up(mk(cyl(0.085, 0.04, 20), steel));
  pad.position.set(0.2, 0.73, 0);
  const bar = mk(cyl(0.022, 0.42, 10), steel);
  bar.position.set(0.2, 0.03, 0);
  const knob = mk(cyl(0.05, 0.07, 12), steel);
  knob.position.set(0.2, 0.03, 0);
  root.add(screw, pad, bar, knob);
  root.userData = { DIM: { w: 0.92, h: 1.54, d: 0.16 }, top: 1.54, jaw: [0.2, 0.75, 0] };
  return root;
}

/** Screwdriver lying along +z (tip at +z). */
export function buildDriver() {
  const root = new THREE.Group();
  const inner = new THREE.Group();
  const handle = mat({ color: lin('#f2b705'), rough: 0.5, env: 0.25, bump: { k: 300, a: 0.05 } });
  const grip = mat({ color: lin('#17191e'), rough: 0.7, env: 0.1 });
  const steel = mat({ color: lin('#c3c8d2'), rough: 0.22, metal: 1, env: 0.9 });
  inner.add(
    mk(
      lathe(
        [
          [0, -0.5],
          [0.07, -0.5],
          [0.09, -0.44],
          [0.09, -0.12],
          [0.06, -0.04],
          [0.06, 0.0],
        ],
        16,
      ),
      handle,
    ),
  );
  const band = mk(cyl(0.094, 0.1, 16), grip);
  band.position.z = -0.3;
  inner.add(band);
  const shaft = mk(cyl(0.022, 0.62, 10), steel);
  shaft.position.z = 0.31;
  inner.add(shaft);
  const tip = mk(box(0.06, 0.012, 0.08), steel);
  tip.position.z = 0.65;
  inner.add(tip);
  inner.position.y = 0.094;
  root.add(inner);
  root.userData = { DIM: { w: 0.19, h: 0.19, d: 1.2 }, tip: [0, 0.094, 0.69] };
  return root;
}

/** Steel tub with sand (fill: 'sand') or water (fill: 'water'). userData.level = surface height. */
export function buildTub(o = {}) {
  const root = new THREE.Group();
  const steel = mat({ color: lin('#aab0ba'), rough: 0.4, metal: 0.85, env: 0.7, bump: { k: 260, a: 0.03, axis: 'x' } });
  const W = 1.9;
  const D = 3.0;
  const Hh = 0.5;
  const wall = 0.05;
  const base = flat(rslab(W, D, 0.04, 0.16, steel, 0.01));
  base.position.y = 0.02;
  const rim = mk(extrude(rrPath(W, D, 0.16, 8), Hh, { holes: [rrPath(W - wall * 2, D - wall * 2, 0.12, 8)] }), steel);
  rim.rotation.x = -Math.PI / 2;
  const lip = mk(extrude(rrPath(W + 0.1, D + 0.1, 0.2, 8), 0.035, { holes: [rrPath(W - wall * 2, D - wall * 2, 0.12, 8)] }), steel);
  lip.rotation.x = -Math.PI / 2;
  lip.position.y = Hh - 0.035;
  root.add(base, rim, lip);
  const level = o.level ?? 0.36;
  if (o.fill === 'sand') {
    const sd = seeded(808);
    const sand = tex(
      cv(512, 800, (c, w, h) => {
        c.fillStyle = '#d6c391';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 500; i++) {
          const x = sd() * w;
          const y = sd() * h;
          const r = 20 + sd() * 70;
          const gr = c.createRadialGradient(x, y, 0, x, y, r);
          const a = 0.05 + sd() * 0.09;
          gr.addColorStop(0, sd() > 0.5 ? `rgba(255,246,214,${a})` : `rgba(96,72,36,${a})`);
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = gr;
          c.fillRect(x - r, y - r, r * 2, r * 2);
        }
        for (let i = 0; i < 26000; i++) {
          const v = sd();
          c.fillStyle = v > 0.6 ? `rgba(255,248,222,${0.1 + sd() * 0.25})` : v > 0.2 ? `rgba(110,84,44,${0.1 + sd() * 0.25})` : `rgba(60,44,24,${0.1 + sd() * 0.3})`;
          c.fillRect(sd() * w, sd() * h, 1.5 + sd() * 2, 1.5 + sd() * 2);
        }
      }),
    );
    const fill = flat(rslab(W - wall * 2 - 0.012, D - wall * 2 - 0.012, 0.02, 0.11, mat({ tex: sand, rough: 0.96, env: 0.03, bump: { k: 900, a: 0.18 } }), 0.004));
    fill.position.y = level - 0.01;
    root.add(fill);
  } else if (o.fill === 'water') {
    const fill = flat(
      rslab(W - wall * 2 - 0.012, D - wall * 2 - 0.012, 0.02, 0.11, mat({ color: lin('#5fb4e6'), rough: 0.04, env: 0.8, alpha: 0.34, coat: 1, coatRough: 0.02, fresnel: 0.6 }), 0.004),
    );
    fill.position.y = level;
    fill.userData.shadow = 0.25;
    root.add(fill);
  }
  root.userData = { DIM: { w: W, h: D, d: Hh }, top: Hh, level };
  return root;
}

/** A few ice cubes. */
export function buildIce() {
  const root = new THREE.Group();
  const ice = mat({ color: lin('#cfeaff'), rough: 0.08, env: 0.9, alpha: 0.34, coat: 1, coatRough: 0.03, fresnel: 1 });
  for (const [x, z, s, ry, y] of [
    [-0.42, 0.1, 0.52, 0.3, 0],
    [0.3, -0.2, 0.46, -0.5, 0],
    [0.06, 0.44, 0.4, 0.9, 0],
    [-0.24, 0.06, 0.38, 0.2, 0.52],
  ]) {
    const g = rslab(s, s, s, 0.06, ice, 0.03);
    g.position.set(x, y + s / 2, z);
    g.rotation.y = ry;
    g.userData.shadow = 0.4;
    root.add(g);
  }
  root.userData = { DIM: { w: 1.3, h: 0.9, d: 1.1 }, top: 0.9 };
  return root;
}

/** Household bin with a lid. */
export function buildBin() {
  const root = new THREE.Group();
  const body = mat({ color: lin('#2f8a57'), rough: 0.55, env: 0.2, bump: { k: 300, a: 0.03 } });
  const lidM = mat({ color: lin('#1f6b43'), rough: 0.5, env: 0.25 });
  root.add(
    up(
      mk(
        lathe(
          [
            [0, 0],
            [0.5, 0],
            [0.54, 0.03],
            [0.66, 1.3],
            [0.7, 1.32],
            [0.7, 1.38],
            [0.62, 1.38],
          ],
          40,
        ),
        body,
      ),
    ),
  );
  root.add(
    up(
      mk(
        lathe(
          [
            [0.62, 1.38],
            [0.72, 1.38],
            [0.72, 1.44],
            [0.5, 1.5],
            [0, 1.52],
          ],
          40,
        ),
        lidM,
      ),
    ),
  );
  const knob = up(mk(cyl(0.07, 0.08, 16), lidM));
  knob.position.y = 1.55;
  root.add(knob);
  root.userData = { DIM: { w: 1.44, h: 1.6, d: 1.44 }, top: 1.6 };
  return root;
}

/** Toy airliner, nose towards +z, origin at the centre of the fuselage. */
export function buildPlane() {
  const root = new THREE.Group();
  const skin = tex(
    cv(512, 256, (c, w, h) => {
      // u (x) runs around the fuselage: 0 is the +x side, 0.25 the top, 0.5 the -x side, 0.75 the belly;
      // v (y) runs from the tail (0) to the nose (1)
      c.fillStyle = '#eef0f4';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#c9ced8';
      c.fillRect(w * 0.6, 0, w * 0.3, h);
      // cheat line and windows just above the side line on both sides
      for (const [uLine, uWin] of [
        [0.95, 0.012],
        [0.52, 0.47],
      ]) {
        c.fillStyle = '#1766c9';
        c.fillRect(w * uLine, h * 0.22, w * 0.03, h * 0.66);
        c.fillStyle = '#1a1d24';
        for (let i = 0; i < 10; i++) c.fillRect(w * uWin, h * (0.33 + i * 0.042), w * 0.022, h * 0.022);
        c.fillRect(w * uWin, h * 0.9, w * 0.03, h * 0.035);
      }
    }),
  );
  const fus = mat({ tex: skin, rough: 0.35, env: 0.4, coat: 0.6, coatRough: 0.08 });
  const white = mat({ color: lin('#e6e9ee'), rough: 0.4, env: 0.4, coat: 0.5, coatRough: 0.1 });
  const blue = mat({ color: lin('#1766c9'), rough: 0.4, env: 0.4, coat: 0.5, coatRough: 0.1 });
  const dark = mat({ color: lin('#23262d'), rough: 0.5, env: 0.3 });
  root.add(
    mk(
      lathe(
        [
          [0, -1.35],
          [0.07, -1.3],
          [0.16, -1.0],
          [0.2, -0.5],
          [0.2, 0.75],
          [0.17, 1.05],
          [0.1, 1.25],
          [0, 1.32],
        ],
        28,
      ),
      fus,
    ),
  );
  const wing = (pts, y, m) => {
    const g = mk(extrude(pts, 0.035, { z0: -0.0175 }), m);
    g.rotation.x = -Math.PI / 2;
    g.position.y = y;
    root.add(g);
  };
  const rw = [
    [0.15, -0.35],
    [1.25, 0.2],
    [1.25, 0.45],
    [0.15, 0.3],
  ];
  wing(rw, -0.05, white);
  wing(
    rw.map(([x, y]) => [-x, y]).reverse(),
    -0.05,
    white,
  );
  const rs = [
    [0.08, 1.0],
    [0.5, 1.2],
    [0.5, 1.32],
    [0.08, 1.22],
  ];
  wing(rs, 0.06, white);
  wing(
    rs.map(([x, y]) => [-x, y]).reverse(),
    0.06,
    white,
  );
  const fin = mk(
    extrude(
      [
        [-0.75, 0.15],
        [-1.2, 0.62],
        [-1.35, 0.62],
        [-1.3, 0.15],
      ],
      0.03,
      { z0: -0.015 },
    ),
    blue,
  );
  fin.rotation.y = -Math.PI / 2;
  root.add(fin);
  for (const sx of [-1, 1]) {
    const e = mk(
      lathe(
        [
          [0, -0.2],
          [0.045, -0.19],
          [0.09, -0.1],
          [0.09, 0.18],
          [0.078, 0.18],
          [0.078, 0.12],
          [0, 0.12],
        ],
        18,
      ),
      white,
    );
    e.position.set(sx * 0.52, -0.13, 0.02);
    const intake = mk(cyl(0.078, 0.004, 18), dark);
    intake.position.set(sx * 0.52, -0.13, 0.142);
    root.add(e, intake);
  }
  root.userData = { DIM: { w: 2.5, h: 0.8, d: 2.7 } };
  return root;
}

/** Standing sign of an authorised service centre. */
export function buildSign() {
  const root = new THREE.Group();
  const W = 2.4;
  const H = 1.0;
  const y0 = 0.55;
  const face = tex(
    cv(720, 300, (c, w, h) => {
      c.fillStyle = '#f4f2ec';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#1766c9';
      c.fillRect(0, 0, w, 96);
      c.fillStyle = '#ffffff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '800 58px Inter';
      c.fillText('SERVICE CENTER', w / 2, 50);
      c.fillStyle = '#101216';
      c.font = '900 112px Inter';
      c.textAlign = 'left';
      c.fillText('RESMI', 170, 196);
      // wrench
      c.save();
      c.translate(96, 196);
      c.rotate(-Math.PI / 4);
      c.fillStyle = '#101216';
      c.fillRect(-9, -40, 18, 92);
      c.beginPath();
      c.arc(0, -52, 30, 0.25 * Math.PI, 2.75 * Math.PI);
      c.lineTo(0, -52);
      c.fill();
      c.restore();
      // check
      c.beginPath();
      c.arc(w - 104, 196, 56, 0, Math.PI * 2);
      c.fillStyle = '#0f8a4b';
      c.fill();
      c.strokeStyle = '#ffffff';
      c.lineWidth = 16;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(w - 134, 198);
      c.lineTo(w - 112, 222);
      c.lineTo(w - 72, 172);
      c.stroke();
    }),
  );
  const dark = mat({ color: lin('#2a2e36'), rough: 0.5, env: 0.25 });
  const sb = slabParts(W, H, 0.07, 0.08, 0.01, 8, 3);
  const board = new THREE.Group();
  board.add(mk(sb.front, mat({ tex: face, rough: 0.5, env: 0.2 })), mk(sb.back, dark), mk(sb.side, dark));
  board.position.set(0, y0 + H / 2, 0);
  root.add(board);
  const post = mat({ color: lin('#3a3f49'), rough: 0.5, metal: 0.6, env: 0.5 });
  for (const sx of [-1, 1]) {
    const p = mk(box(0.07, y0 + 0.2, 0.07), post);
    p.position.set(sx * (W / 2 - 0.25), (y0 + 0.2) / 2, -0.06);
    const f = mk(box(0.12, 0.05, 0.6), post);
    f.position.set(sx * (W / 2 - 0.25), 0.025, -0.06);
    root.add(p, f);
  }
  root.userData = { DIM: { w: W, h: y0 + H, d: 0.07 }, top: y0 + H };
  return root;
}

// props (charger, cable, table, bed, cell) live in props.js
export * from './props.js';
