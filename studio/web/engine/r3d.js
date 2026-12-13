// Software 3D layer for the studio: a z-buffered rasteriser that draws three.js meshes
// into the 2D canvas. It needs no WebGL, so the browser renderer and the Node still tool
// produce identical pixels. Opaque materials only; shadows are a blurred ground projection.
// Relative path on purpose: works in Node and in the browser without an import map.
import * as THREE from '../../node_modules/three/build/three.module.js';

const LUT = new Uint8Array(4097);
for (let i = 0; i <= 4096; i++) {
  const c = i / 4096;
  LUT[i] = Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));
}
const NEAR = 0.05;
const STRIDE = 8; // nx ny nz px py pz iw (pre-multiplied by 1/w) + pad

/**
 * Rounded-rectangle prism with rounded edges. Front face at +z, width along x, height along y.
 * r = plan-view corner radius, e = edge (bevel) radius.
 */
export function slab(w, h, d, r, e = Math.min(r * 0.5, d * 0.45), seg = 6, m = 3) {
  r = Math.min(r, w / 2, h / 2);
  e = Math.min(e, d / 2, r * 0.98);
  const hx = w / 2 - r;
  const hy = h / 2 - r;
  const N = 4 * (seg + 1);
  const pos = [];
  const nor = [];
  const idx = [];
  const ring = (inset, z, nxy, nz) => {
    const start = pos.length / 3;
    for (let c = 0; c < 4; c++) {
      const a0 = (c * Math.PI) / 2;
      const ox = c === 0 || c === 3 ? hx : -hx;
      const oy = c < 2 ? hy : -hy;
      for (let i = 0; i <= seg; i++) {
        const a = a0 + (i / seg) * (Math.PI / 2);
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const rr = Math.max(1e-5, r - inset);
        pos.push(ox + ca * rr, oy + sa * rr, z);
        nor.push(ca * nxy, sa * nxy, nz);
      }
    }
    return start;
  };
  const band = (a, b) => {
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      idx.push(a + i, a + j, b + j, a + i, b + j, b + i);
    }
  };
  const top = [];
  const bot = [];
  for (let j = 0; j <= m; j++) {
    const ph = (j / m) * (Math.PI / 2);
    const inset = e * (1 - Math.cos(ph));
    const zz = d / 2 - e + e * Math.sin(ph);
    top.push(ring(inset, zz, Math.cos(ph), Math.sin(ph)));
    bot.push(ring(inset, -zz, Math.cos(ph), -Math.sin(ph)));
  }
  if (d / 2 - e > 1e-6) band(bot[0], top[0]);
  for (let j = 0; j < m; j++) {
    band(top[j], top[j + 1]);
    band(bot[j + 1], bot[j]);
  }
  const ct = pos.length / 3;
  pos.push(0, 0, d / 2);
  nor.push(0, 0, 1);
  const cb = pos.length / 3;
  pos.push(0, 0, -d / 2);
  nor.push(0, 0, -1);
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    idx.push(ct, top[m] + i, top[m] + j);
    idx.push(cb, bot[m] + j, bot[m] + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

export class Raster {
  constructor(W, H, ss = 2, cy = 860) {
    this.W = W;
    this.H = H;
    this.ss = ss;
    this.cy = cy;
    this.w = W * ss;
    this.h = H * ss;
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.w;
    this.canvas.height = this.h;
    this.cctx = this.canvas.getContext('2d');
    this.img = this.cctx.createImageData(this.w, this.h);
    this.buf = new Uint32Array(this.img.data.buffer);
    this.zb = new Float32Array(this.w * this.h);
    this.zb.fill(Infinity);
    this.cur = [this.w, this.h, 0, 0];
    // output layer at logical resolution (the supersampled buffer is box-filtered into it)
    this.ocanvas = document.createElement('canvas');
    this.ocanvas.width = W;
    this.ocanvas.height = H;
    this.octx = this.ocanvas.getContext('2d');
    this.oimg = this.octx.createImageData(W, H);
    this.obuf = new Uint32Array(this.oimg.data.buffer);
    this.oprev = [0, 0, 0, 0];
    // shadow layer at half resolution
    this.sw = Math.round(W / 2);
    this.sh = Math.round(H / 2);
    this.scanvas = document.createElement('canvas');
    this.scanvas.width = this.sw;
    this.scanvas.height = this.sh;
    this.sctx = this.scanvas.getContext('2d');
    this.simg = this.sctx.createImageData(this.sw, this.sh);
    this.smask = new Float32Array(this.sw * this.sh);
    this.stmp = new Float32Array(this.sw * this.sh);
    this.scur = [this.sw, this.sh, 0, 0];
    this.sprev = [this.sw, this.sh, 0, 0];
    this.hasShadow = false;
    this.shadowColor = [4, 6, 14];
    this.cap = 0;
    this._grow(1 << 14);
    this.vp = new THREE.Matrix4();
    this.nm = new THREE.Matrix3();
    this.tmpV = new THREE.Vector3();
    this._p = new THREE.Vector3();
    this._t = new THREE.Vector3();
    this.nv = 0;
    this.cam = new THREE.Vector3();
    this.light = { key: new THREE.Vector3(), fill: new THREE.Vector3(), rim: new THREE.Vector3(), shadow: new THREE.Vector3() };
    this.amb = { sky: [0.22, 0.26, 0.37], gnd: [0.05, 0.047, 0.07], key: [0.86, 0.83, 0.78], fill: [0.22, 0.27, 0.38], rim: [0.4, 0.5, 0.75] };
    this.mat = new Float64Array(12);
    this._cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 100);
  }

  _grow(n) {
    if (n <= this.cap) return;
    let c = Math.max(this.cap, 1024);
    while (c < n) c *= 2;
    const keep = (old, len) => {
      const a = new Float32Array(c * len);
      if (old) a.set(old);
      return a;
    };
    this.cx = keep(this.cx, 1);
    this.cyv = keep(this.cyv, 1);
    this.cz = keep(this.cz, 1);
    this.cw = keep(this.cw, 1);
    this.wx = keep(this.wx, 1);
    this.wy = keep(this.wy, 1);
    this.wz = keep(this.wz, 1);
    this.nx = keep(this.nx, 1);
    this.ny = keep(this.ny, 1);
    this.nz = keep(this.nz, 1);
    this.sx = keep(this.sx, 1);
    this.sy = keep(this.sy, 1);
    this.sz = keep(this.sz, 1);
    this.fa = keep(this.fa, STRIDE);
    this.ssx = keep(this.ssx, 1);
    this.ssy = keep(this.ssy, 1);
    this.cap = c;
  }

  /** Set the camera for this frame: position, look-at target, vertical field of view in degrees. */
  setCamera(cam, pos, target, fov = 28) {
    pos = Array.isArray(pos) ? this._p.fromArray(pos) : pos;
    target = Array.isArray(target) ? this._t.fromArray(target) : target;
    if (cam.fov !== fov || cam.aspect !== this.W / this.H) {
      cam.fov = fov;
      cam.aspect = this.W / this.H;
      cam.setViewOffset(this.W, this.H, 0, Math.round(this.H / 2 - this.cy), this.W, this.H);
      cam.updateProjectionMatrix();
    }
    cam.position.copy(pos);
    cam.up.set(0, 1, 0);
    cam.lookAt(target);
    cam.updateMatrixWorld(true);
    const e = cam.matrixWorld.elements;
    const L = this.light;
    const set = (v, x, y, z) => v.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z).normalize();
    set(L.key, -0.55, 0.75, 0.62);
    set(L.fill, 0.85, 0.1, 0.45);
    set(L.rim, 0.25, 0.45, -0.85);
    L.shadow.copy(L.key).multiplyScalar(-1);
    if (L.shadow.y > -0.35) {
      L.shadow.y = -0.35;
      L.shadow.normalize();
    }
    this.cam.set(e[12], e[13], e[14]);
  }

  /** World point -> logical canvas pixel. */
  project(v, out = {}) {
    const p = this.tmpV.copy(v).project(this._cam);
    out.x = (p.x * 0.5 + 0.5) * this.W;
    out.y = (1 - (p.y * 0.5 + 0.5)) * this.H;
    out.z = p.z;
    return out;
  }

  /**
   * Rasterise a three.js object tree. opts.shadow = { y, alpha, blur } draws a blurred
   * projection of the scene on the ground plane y.
   */
  render(root, cam, opts = {}) {
    this._cam = cam;
    root.updateMatrixWorld(true);
    this.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    const meshes = [];
    root.traverseVisible((o) => {
      if (o.isMesh && o.geometry && o.geometry.attributes.position) meshes.push(o);
    });
    const sh = opts.shadow;
    this.hasShadow = !!sh;
    this._shadowAlpha = sh ? (sh.alpha ?? 0.45) : 0;
    this._clear();
    this.nv = 0;
    for (const mesh of meshes) {
      const g = mesh.geometry;
      const pos = g.attributes.position.array;
      const nor = g.attributes.normal ? g.attributes.normal.array : null;
      const cnt = g.attributes.position.count;
      const index = g.index ? g.index.array : null;
      const tris = index ? index.length / 3 : cnt / 3;
      const base = this.nv;
      this._grow(base + cnt + tris * 2 + 16);
      this._transform(mesh, pos, nor, cnt, base);
      const m = this._material(mesh.material, opts);
      for (let t = 0; t < tris; t++) {
        const a = base + (index ? index[t * 3] : t * 3);
        const b = base + (index ? index[t * 3 + 1] : t * 3 + 1);
        const c = base + (index ? index[t * 3 + 2] : t * 3 + 2);
        this._tri(a, b, c, m, opts);
      }
      this.nv = base + cnt;
      if (sh && mesh.userData.noShadow !== true) this._shadowMesh(mesh, pos, cnt, index, sh);
    }
    if (sh) this._blurShadow(sh);
  }

  _clear() {
    // wipe what the previous frame drew, then remember that region for the canvas blit
    const [x0, y0, x1, y1] = this.cur;
    if (x1 > x0 && y1 > y0) {
      for (let y = y0; y < y1; y++) {
        const o = y * this.w;
        this.buf.fill(0, o + x0, o + x1);
        this.zb.fill(Infinity, o + x0, o + x1);
      }
    }
    this.prev = this.cur;
    this.cur = [this.w, this.h, 0, 0];
    const [a0, b0, a1, b1] = this.scur;
    if (a1 > a0 && b1 > b0) {
      for (let y = b0; y < b1; y++) this.smask.fill(0, y * this.sw + a0, y * this.sw + a1);
    }
    this.sprev = this.scur;
    this.scur = [this.sw, this.sh, 0, 0];
  }

  _material(mat, opts) {
    const m = this.mat;
    const c = mat.color || { r: 1, g: 1, b: 1 };
    const em = mat.emissive || { r: 0, g: 0, b: 0 };
    const ei = mat.emissiveIntensity ?? 1;
    const rough = mat.roughness ?? 0.6;
    const metal = mat.metalness ?? 0;
    m[0] = c.r;
    m[1] = c.g;
    m[2] = c.b;
    m[3] = em.r * ei;
    m[4] = em.g * ei;
    m[5] = em.b * ei;
    m[6] = 4 + (1 - rough) * (1 - rough) * 180; // shininess
    m[7] = 0.05 + (1 - rough) * (1 - rough) * 0.85; // specular strength
    m[8] = metal;
    m[9] = opts.rim ?? 0.35;
    m[10] = mat.side === THREE.DoubleSide || mat.userData?.double ? 1 : 0;
    m[11] = mat.userData?.unlit ? 1 : 0;
    return m;
  }

  _transform(mesh, pos, nor, cnt, base) {
    const me = mesh.matrixWorld.elements;
    const ne = this.nm.getNormalMatrix(mesh.matrixWorld).elements;
    const vp = this.vp.elements;
    const { cx, cyv, cz, cw, wx, wy, wz, nx, ny, nz } = this;
    for (let i = 0; i < cnt; i++) {
      const x = pos[i * 3];
      const y = pos[i * 3 + 1];
      const z = pos[i * 3 + 2];
      const X = me[0] * x + me[4] * y + me[8] * z + me[12];
      const Y = me[1] * x + me[5] * y + me[9] * z + me[13];
      const Z = me[2] * x + me[6] * y + me[10] * z + me[14];
      const k = base + i;
      wx[k] = X;
      wy[k] = Y;
      wz[k] = Z;
      if (nor) {
        const a = nor[i * 3];
        const b = nor[i * 3 + 1];
        const c = nor[i * 3 + 2];
        nx[k] = ne[0] * a + ne[3] * b + ne[6] * c;
        ny[k] = ne[1] * a + ne[4] * b + ne[7] * c;
        nz[k] = ne[2] * a + ne[5] * b + ne[8] * c;
      } else {
        nx[k] = 0;
        ny[k] = 1;
        nz[k] = 0;
      }
      cx[k] = vp[0] * X + vp[4] * Y + vp[8] * Z + vp[12];
      cyv[k] = vp[1] * X + vp[5] * Y + vp[9] * Z + vp[13];
      cz[k] = vp[2] * X + vp[6] * Y + vp[10] * Z + vp[14];
      cw[k] = vp[3] * X + vp[7] * Y + vp[11] * Z + vp[15];
    }
  }

  _projectVertex(k) {
    const iw = 1 / this.cw[k];
    this.sx[k] = (this.cx[k] * iw * 0.5 + 0.5) * this.w;
    this.sy[k] = (0.5 - this.cyv[k] * iw * 0.5) * this.h;
    this.sz[k] = this.cz[k] * iw;
    const f = this.fa;
    const o = k * STRIDE;
    f[o] = this.nx[k] * iw;
    f[o + 1] = this.ny[k] * iw;
    f[o + 2] = this.nz[k] * iw;
    f[o + 3] = this.wx[k] * iw;
    f[o + 4] = this.wy[k] * iw;
    f[o + 5] = this.wz[k] * iw;
    f[o + 6] = iw;
  }

  _lerpVertex(a, b) {
    const t = (NEAR - this.cw[a]) / (this.cw[b] - this.cw[a]);
    const k = this.nv++;
    this.cx[k] = this.cx[a] + (this.cx[b] - this.cx[a]) * t;
    this.cyv[k] = this.cyv[a] + (this.cyv[b] - this.cyv[a]) * t;
    this.cz[k] = this.cz[a] + (this.cz[b] - this.cz[a]) * t;
    this.cw[k] = NEAR;
    this.wx[k] = this.wx[a] + (this.wx[b] - this.wx[a]) * t;
    this.wy[k] = this.wy[a] + (this.wy[b] - this.wy[a]) * t;
    this.wz[k] = this.wz[a] + (this.wz[b] - this.wz[a]) * t;
    this.nx[k] = this.nx[a] + (this.nx[b] - this.nx[a]) * t;
    this.ny[k] = this.ny[a] + (this.ny[b] - this.ny[a]) * t;
    this.nz[k] = this.nz[a] + (this.nz[b] - this.nz[a]) * t;
    return k;
  }

  _tri(a, b, c, m, opts) {
    const cw = this.cw;
    const clip = cw[a] < NEAR || cw[b] < NEAR || cw[c] < NEAR;
    if (!clip) {
      this._projectVertex(a);
      this._projectVertex(b);
      this._projectVertex(c);
      this._raster(a, b, c, m, opts);
      return;
    }
    const poly = [a, b, c];
    const out = [];
    for (let i = 0; i < 3; i++) {
      const p = poly[i];
      const q = poly[(i + 1) % 3];
      const pin = cw[p] >= NEAR;
      const qin = cw[q] >= NEAR;
      if (pin) out.push(p);
      if (pin !== qin) out.push(this._lerpVertex(p, q));
    }
    for (let i = 1; i + 1 < out.length; i++) {
      this._projectVertex(out[0]);
      this._projectVertex(out[i]);
      this._projectVertex(out[i + 1]);
      this._raster(out[0], out[i], out[i + 1], m, opts);
    }
  }

  _raster(i0, i1, i2, m, opts) {
    let x0 = this.sx[i0];
    let y0 = this.sy[i0];
    let x1 = this.sx[i1];
    let y1 = this.sy[i1];
    let x2 = this.sx[i2];
    let y2 = this.sy[i2];
    let area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
    if (area > -1e-7 && area < 1e-7) return;
    let flip = 1;
    if (area > 0) {
      // back face in screen space (y points down); keep it only for double-sided materials
      if (!m[10]) return;
      const t = i1;
      i1 = i2;
      i2 = t;
      const tx = x1;
      const ty = y1;
      x1 = x2;
      y1 = y2;
      x2 = tx;
      y2 = ty;
      area = -area;
      flip = -1;
    }
    const W = this.w;
    const H = this.h;
    let minY = Math.floor(Math.min(y0, y1, y2) - 0.5);
    let maxY = Math.ceil(Math.max(y0, y1, y2) - 0.5);
    if (minY < 0) minY = 0;
    if (maxY > H - 1) maxY = H - 1;
    if (minY > maxY) return;
    let minX = Math.floor(Math.min(x0, x1, x2) - 0.5);
    let maxX = Math.ceil(Math.max(x0, x1, x2) - 0.5);
    if (minX < 0) minX = 0;
    if (maxX > W - 1) maxX = W - 1;
    if (minX > maxX) return;
    const cur = this.cur;
    if (minX < cur[0]) cur[0] = minX;
    if (minY < cur[1]) cur[1] = minY;
    if (maxX + 1 > cur[2]) cur[2] = maxX + 1;
    if (maxY + 1 > cur[3]) cur[3] = maxY + 1;

    // edge functions are non-negative inside when the triangle has positive area
    const sgn = area > 0 ? 1 : -1;
    const A0 = -(y2 - y1) * sgn;
    const B0 = (x2 - x1) * sgn;
    const C0 = ((y2 - y1) * x1 - (x2 - x1) * y1) * sgn;
    const A1 = -(y0 - y2) * sgn;
    const B1 = (x0 - x2) * sgn;
    const C1 = ((y0 - y2) * x2 - (x0 - x2) * y2) * sgn;
    const A2 = -(y1 - y0) * sgn;
    const B2 = (x1 - x0) * sgn;
    const C2 = ((y1 - y0) * x0 - (x1 - x0) * y0) * sgn;
    const ia = 1 / Math.abs(area);
    const f = this.fa;
    const o0 = i0 * STRIDE;
    const o1 = i1 * STRIDE;
    const o2 = i2 * STRIDE;
    const z0 = this.sz[i0];
    const z1 = this.sz[i1];
    const z2 = this.sz[i2];
    const dz = (A0 * z0 + A1 * z1 + A2 * z2) * ia;
    const buf = this.buf;
    const zb = this.zb;
    const amb = this.amb;
    const L = this.light;
    const kx = L.key.x;
    const ky = L.key.y;
    const kz = L.key.z;
    const fx = L.fill.x;
    const fy = L.fill.y;
    const fz = L.fill.z;
    const rx = L.rim.x;
    const ry = L.rim.y;
    const rz = L.rim.z;
    const camX = this.cam.x;
    const camY = this.cam.y;
    const camZ = this.cam.z;
    const br = m[0];
    const bg = m[1];
    const bb = m[2];
    const er = m[3];
    const eg = m[4];
    const eb = m[5];
    const metal = m[8];
    const rimK = m[9];
    const unlit = m[11];
    const diffK = 1 - 0.55 * metal;
    const specK = m[7];
    const sR = specK * (1 - metal) + specK * 1.2 * metal * (0.4 + br);
    const sG = specK * (1 - metal) + specK * 1.2 * metal * (0.4 + bg);
    const sB = specK * (1 - metal) + specK * 1.2 * metal * (0.4 + bb);
    const envK = 0.55 * metal;
    const f0 = f[o0];
    const f1 = f[o1];
    const f2 = f[o2];
    const a0 = A0 * ia;
    const a1 = A1 * ia;
    const a2 = A2 * ia;
    // per-pixel increments of the interpolated values
    const d0 = a0 * f0 + a1 * f1 + a2 * f2;
    const d1 = a0 * f[o0 + 1] + a1 * f[o1 + 1] + a2 * f[o2 + 1];
    const d2 = a0 * f[o0 + 2] + a1 * f[o1 + 2] + a2 * f[o2 + 2];
    const d3 = a0 * f[o0 + 3] + a1 * f[o1 + 3] + a2 * f[o2 + 3];
    const d4 = a0 * f[o0 + 4] + a1 * f[o1 + 4] + a2 * f[o2 + 4];
    const d5 = a0 * f[o0 + 5] + a1 * f[o1 + 5] + a2 * f[o2 + 5];
    const d6 = a0 * f[o0 + 6] + a1 * f[o1 + 6] + a2 * f[o2 + 6];

    for (let py = minY; py <= maxY; py++) {
      const y = py + 0.5;
      let lo = minX;
      let hi = maxX;
      // span where all three edge functions are >= 0
      let v = B0 * y + C0;
      if (A0 > 1e-12) lo = Math.max(lo, Math.ceil(-v / A0 - 0.5));
      else if (A0 < -1e-12) hi = Math.min(hi, Math.floor(-v / A0 - 0.5));
      else if (v < 0) continue;
      v = B1 * y + C1;
      if (A1 > 1e-12) lo = Math.max(lo, Math.ceil(-v / A1 - 0.5));
      else if (A1 < -1e-12) hi = Math.min(hi, Math.floor(-v / A1 - 0.5));
      else if (v < 0) continue;
      v = B2 * y + C2;
      if (A2 > 1e-12) lo = Math.max(lo, Math.ceil(-v / A2 - 0.5));
      else if (A2 < -1e-12) hi = Math.min(hi, Math.floor(-v / A2 - 0.5));
      else if (v < 0) continue;
      if (lo > hi) continue;
      const xs = lo + 0.5;
      let w0 = (A0 * xs + B0 * y + C0) * ia;
      let w1 = (A1 * xs + B1 * y + C1) * ia;
      let w2 = (A2 * xs + B2 * y + C2) * ia;
      let z = w0 * z0 + w1 * z1 + w2 * z2;
      let n0 = w0 * f0 + w1 * f1 + w2 * f2;
      let n1 = w0 * f[o0 + 1] + w1 * f[o1 + 1] + w2 * f[o2 + 1];
      let n2 = w0 * f[o0 + 2] + w1 * f[o1 + 2] + w2 * f[o2 + 2];
      let p0 = w0 * f[o0 + 3] + w1 * f[o1 + 3] + w2 * f[o2 + 3];
      let p1 = w0 * f[o0 + 4] + w1 * f[o1 + 4] + w2 * f[o2 + 4];
      let p2 = w0 * f[o0 + 5] + w1 * f[o1 + 5] + w2 * f[o2 + 5];
      let iw = w0 * f[o0 + 6] + w1 * f[o1 + 6] + w2 * f[o2 + 6];
      let p = py * W + lo;
      for (let px = lo; px <= hi; px++, p++) {
        if (z < zb[p]) {
          zb[p] = z;
          const inv = 1 / iw;
          let Nx = n0 * inv * flip;
          let Ny = n1 * inv * flip;
          let Nz = n2 * inv * flip;
          const nl = 1 / Math.sqrt(Nx * Nx + Ny * Ny + Nz * Nz);
          Nx *= nl;
          Ny *= nl;
          Nz *= nl;
          let R;
          let G;
          let B;
          if (unlit) {
            R = br;
            G = bg;
            B = bb;
          } else {
            let Vx = camX - p0 * inv;
            let Vy = camY - p1 * inv;
            let Vz = camZ - p2 * inv;
            const vl = 1 / Math.sqrt(Vx * Vx + Vy * Vy + Vz * Vz);
            Vx *= vl;
            Vy *= vl;
            Vz *= vl;
            let d = Nx * kx + Ny * ky + Nz * kz;
            const k1 = d > 0 ? d : 0;
            d = Nx * fx + Ny * fy + Nz * fz;
            const k2 = d > 0 ? d * 0.55 : 0;
            const hemi = Ny * 0.5 + 0.5;
            const lr = amb.gnd[0] + (amb.sky[0] - amb.gnd[0]) * hemi + k1 * amb.key[0] + k2 * amb.fill[0];
            const lg = amb.gnd[1] + (amb.sky[1] - amb.gnd[1]) * hemi + k1 * amb.key[1] + k2 * amb.fill[1];
            const lb = amb.gnd[2] + (amb.sky[2] - amb.gnd[2]) * hemi + k1 * amb.key[2] + k2 * amb.fill[2];
            d = Nx * Vx + Ny * Vy + Nz * Vz;
            const ndv = d > 0 ? d : 0;
            // specular (Blinn-Phong, exponent rounded to a power of two)
            let hx = kx + Vx;
            let hy = ky + Vy;
            let hz = kz + Vz;
            const hl = 1 / Math.sqrt(hx * hx + hy * hy + hz * hz);
            d = (Nx * hx + Ny * hy + Nz * hz) * hl;
            if (d > 0) {
              let s = d * d;
              s *= s;
              s *= s;
              s *= s;
              s *= s;
              R = br * lr * diffK + s * sR;
              G = bg * lg * diffK + s * sG;
              B = bb * lb * diffK + s * sB;
            } else {
              R = br * lr * diffK;
              G = bg * lg * diffK;
              B = bb * lb * diffK;
            }
            // rim / fake environment reflection
            const fr = 1 - ndv;
            const fr2 = fr * fr;
            const rim = fr2 * fr * rimK + fr2 * envK;
            const ry2 = 2 * ndv * Ny - Vy;
            const env = (ry2 * 0.5 + 0.5) * envK;
            R += rim * amb.rim[0] + env * br * amb.sky[0] * 2;
            G += rim * amb.rim[1] + env * bg * amb.sky[1] * 2;
            B += rim * amb.rim[2] + env * bb * amb.sky[2] * 2;
            R += er;
            G += eg;
            B += eb;
          }
          const ir = R <= 0 ? 0 : R >= 1 ? 4096 : (R * 4096) | 0;
          const ig = G <= 0 ? 0 : G >= 1 ? 4096 : (G * 4096) | 0;
          const ib = B <= 0 ? 0 : B >= 1 ? 4096 : (B * 4096) | 0;
          buf[p] = 0xff000000 | (LUT[ib] << 16) | (LUT[ig] << 8) | LUT[ir];
        }
        z += dz;
        n0 += d0;
        n1 += d1;
        n2 += d2;
        p0 += d3;
        p1 += d4;
        p2 += d5;
        iw += d6;
      }
    }
  }

  _shadowMesh(mesh, pos, cnt, index, sh) {
    const me = mesh.matrixWorld.elements;
    const vp = this.vp.elements;
    const L = this.light.shadow;
    const { ssx, ssy, wx, wy, wz } = this;
    const sw = this.sw;
    const shh = this.sh;
    const gy = sh.y;
    const ly = L.y;
    for (let i = 0; i < cnt; i++) {
      const x = pos[i * 3];
      const y = pos[i * 3 + 1];
      const z = pos[i * 3 + 2];
      const X = me[0] * x + me[4] * y + me[8] * z + me[12];
      const Y = me[1] * x + me[5] * y + me[9] * z + me[13];
      const Z = me[2] * x + me[6] * y + me[10] * z + me[14];
      const k = (Y - gy) / ly;
      const qx = X - L.x * k;
      const qy = gy;
      const qz = Z - L.z * k;
      const cxp = vp[0] * qx + vp[4] * qy + vp[8] * qz + vp[12];
      const cyp = vp[1] * qx + vp[5] * qy + vp[9] * qz + vp[13];
      const cwp = vp[3] * qx + vp[7] * qy + vp[11] * qz + vp[15];
      if (cwp < NEAR) {
        ssx[i] = -1e6;
        ssy[i] = -1e6;
        continue;
      }
      ssx[i] = (cxp / cwp * 0.5 + 0.5) * sw;
      ssy[i] = (0.5 - (cyp / cwp) * 0.5) * shh;
    }
    const tris = index ? index.length / 3 : cnt / 3;
    const mask = this.smask;
    const cur = this.scur;
    for (let t = 0; t < tris; t++) {
      const a = index ? index[t * 3] : t * 3;
      const b = index ? index[t * 3 + 1] : t * 3 + 1;
      const c = index ? index[t * 3 + 2] : t * 3 + 2;
      const x0 = ssx[a];
      const y0 = ssy[a];
      const x1 = ssx[b];
      const y1 = ssy[b];
      const x2 = ssx[c];
      const y2 = ssy[c];
      let area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (area > -1e-7 && area < 1e-7) continue;
      if (area < 0) continue; // one facing is enough to fill the silhouette
      let minY = Math.max(0, Math.floor(Math.min(y0, y1, y2) - 0.5));
      let maxY = Math.min(shh - 1, Math.ceil(Math.max(y0, y1, y2) - 0.5));
      let minX = Math.max(0, Math.floor(Math.min(x0, x1, x2) - 0.5));
      let maxX = Math.min(sw - 1, Math.ceil(Math.max(x0, x1, x2) - 0.5));
      if (minY > maxY || minX > maxX) continue;
      if (minX < cur[0]) cur[0] = minX;
      if (minY < cur[1]) cur[1] = minY;
      if (maxX + 1 > cur[2]) cur[2] = maxX + 1;
      if (maxY + 1 > cur[3]) cur[3] = maxY + 1;
      const A0 = -(y2 - y1);
      const B0 = x2 - x1;
      const C0 = (y2 - y1) * x1 - (x2 - x1) * y1;
      const A1 = -(y0 - y2);
      const B1 = x0 - x2;
      const C1 = (y0 - y2) * x2 - (x0 - x2) * y2;
      const A2 = -(y1 - y0);
      const B2 = x1 - x0;
      const C2 = (y1 - y0) * x0 - (x1 - x0) * y0;
      for (let py = minY; py <= maxY; py++) {
        const y = py + 0.5;
        let lo = minX;
        let hi = maxX;
        let v = B0 * y + C0;
        if (A0 > 1e-12) lo = Math.max(lo, Math.ceil(-v / A0 - 0.5));
        else if (A0 < -1e-12) hi = Math.min(hi, Math.floor(-v / A0 - 0.5));
        else if (v < 0) continue;
        v = B1 * y + C1;
        if (A1 > 1e-12) lo = Math.max(lo, Math.ceil(-v / A1 - 0.5));
        else if (A1 < -1e-12) hi = Math.min(hi, Math.floor(-v / A1 - 0.5));
        else if (v < 0) continue;
        v = B2 * y + C2;
        if (A2 > 1e-12) lo = Math.max(lo, Math.ceil(-v / A2 - 0.5));
        else if (A2 < -1e-12) hi = Math.min(hi, Math.floor(-v / A2 - 0.5));
        else if (v < 0) continue;
        if (lo > hi) continue;
        const o = py * sw;
        for (let px = lo; px <= hi; px++) mask[o + px] = 1;
      }
    }
  }

  _blurShadow(sh) {
    const cur = this.scur;
    if (cur[2] <= cur[0] || cur[3] <= cur[1]) return;
    const r = Math.max(1, Math.round(sh.blur ?? 5));
    const sw = this.sw;
    const shh = this.sh;
    const m = this.smask;
    const t = this.stmp;
    const x0 = Math.max(0, cur[0] - r * 2 - 1);
    const x1 = Math.min(sw, cur[2] + r * 2 + 1);
    const y0 = Math.max(0, cur[1] - r * 2 - 1);
    const y1 = Math.min(shh, cur[3] + r * 2 + 1);
    const n = 2 * r + 1;
    for (let pass = 0; pass < 2; pass++) {
      for (let y = y0; y < y1; y++) {
        const o = y * sw;
        let acc = 0;
        for (let x = x0 - r; x <= x0 + r; x++) if (x >= 0 && x < sw) acc += m[o + x];
        for (let x = x0; x < x1; x++) {
          t[o + x] = acc / n;
          const a = x + r + 1;
          const b = x - r;
          if (a < sw) acc += m[o + a];
          if (b >= 0) acc -= m[o + b];
        }
      }
      for (let x = x0; x < x1; x++) {
        let acc = 0;
        for (let y = y0 - r; y <= y0 + r; y++) if (y >= 0 && y < shh) acc += t[y * sw + x];
        for (let y = y0; y < y1; y++) {
          m[y * sw + x] = acc / n;
          const a = y + r + 1;
          const b = y - r;
          if (a < shh) acc += t[a * sw + x];
          if (b >= 0) acc -= t[b * sw + x];
        }
      }
    }
    cur[0] = x0;
    cur[1] = y0;
    cur[2] = x1;
    cur[3] = y1;
  }

  _downsample() {
    const ss = this.ss;
    const W = this.W;
    const H = this.H;
    const ob = this.obuf;
    const b = this.buf;
    const w = this.w;
    const [a0, b0, a1, b1] = this.oprev;
    if (a1 > a0 && b1 > b0) {
      for (let y = b0; y < b1; y++) ob.fill(0, y * W + a0, y * W + a1);
    }
    let [x0, y0, x1, y1] = this.cur;
    if (x1 <= x0 || y1 <= y0) {
      this.oprev = [0, 0, 0, 0];
      return;
    }
    x0 = Math.max(0, Math.floor(x0 / ss));
    y0 = Math.max(0, Math.floor(y0 / ss));
    x1 = Math.min(W, Math.ceil(x1 / ss));
    y1 = Math.min(H, Math.ceil(y1 / ss));
    for (let y = y0; y < y1; y++) {
      let p = y * W + x0;
      let q = y * ss * w + x0 * ss;
      for (let x = x0; x < x1; x++, p++, q += ss) {
        const c0 = b[q];
        const c1 = b[q + 1];
        const c2 = b[q + w];
        const c3 = b[q + w + 1];
        if (((c0 & c1 & c2 & c3) >>> 24) === 255) {
          const r = ((c0 & 255) + (c1 & 255) + (c2 & 255) + (c3 & 255) + 2) >> 2;
          const g = (((c0 >> 8) & 255) + ((c1 >> 8) & 255) + ((c2 >> 8) & 255) + ((c3 >> 8) & 255) + 2) >> 2;
          const bl = (((c0 >> 16) & 255) + ((c1 >> 16) & 255) + ((c2 >> 16) & 255) + ((c3 >> 16) & 255) + 2) >> 2;
          ob[p] = 0xff000000 | (bl << 16) | (g << 8) | r;
        } else {
          const a0_ = c0 >>> 24;
          const a1_ = c1 >>> 24;
          const a2_ = c2 >>> 24;
          const a3_ = c3 >>> 24;
          const sa = a0_ + a1_ + a2_ + a3_;
          if (sa === 0) {
            ob[p] = 0;
            continue;
          }
          const r = (((c0 & 255) * a0_ + (c1 & 255) * a1_ + (c2 & 255) * a2_ + (c3 & 255) * a3_) / sa + 0.5) | 0;
          const g = ((((c0 >> 8) & 255) * a0_ + ((c1 >> 8) & 255) * a1_ + ((c2 >> 8) & 255) * a2_ + ((c3 >> 8) & 255) * a3_) / sa + 0.5) | 0;
          const bl = ((((c0 >> 16) & 255) * a0_ + ((c1 >> 16) & 255) * a1_ + ((c2 >> 16) & 255) * a2_ + ((c3 >> 16) & 255) * a3_) / sa + 0.5) | 0;
          ob[p] = (((sa + 2) >> 2) << 24) | (bl << 16) | (g << 8) | r;
        }
      }
    }
    this.oprev = [x0, y0, x1, y1];
  }

  /**
   * Draw the rasterised layers onto a 2D context (shadow first, then the lit objects).
   * The whole output image is uploaded every frame: the Node canvas backend composites
   * putImageData when a dirty rectangle is given, which would leave stale pixels behind.
   */
  blit(ctx, o = {}) {
    if (o.shadow !== false && this.hasShadow) {
      const d = this.simg.data;
      const m = this.smask;
      const [cr, cg, cb] = this.shadowColor;
      const alpha = (o.shadowAlpha ?? this._shadowAlpha ?? 0.45) * 255;
      for (let q = 0, p = 0; q < m.length; q++, p += 4) {
        d[p] = cr;
        d[p + 1] = cg;
        d[p + 2] = cb;
        d[p + 3] = m[q] * alpha;
      }
      this.sctx.putImageData(this.simg, 0, 0);
      ctx.drawImage(this.scanvas, 0, 0, this.W, this.H);
    }
    if (o.color === false) return;
    this._downsample();
    this.octx.putImageData(this.oimg, 0, 0);
    ctx.drawImage(this.ocanvas, 0, 0);
  }

  /** Project a ground circle (world y) as a 2D path, for floors and rings. */
  groundPath(ctx, cx, y, cz, r, n = 48) {
    const v = this.tmpV;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      v.set(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
      const p = this.project(v);
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
  }
}

export { THREE };
