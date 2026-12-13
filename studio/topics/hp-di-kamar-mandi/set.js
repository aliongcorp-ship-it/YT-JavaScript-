// set.js — the bathroom set of "Kenapa HP Tidak Boleh Dibawa ke Kamar Mandi? Ini Alasannya".
// World frame: y = 0 is the vanity top (the support plane of the bathroom shots), x right, +z towards
// the viewer. The shower runs behind a glass partition on the right, the door and the dry hallway are
// on the left. Units: 1 = 7 cm (the phone is 2.52 long). Everything is built here; no image files.
import { THREE, box, cyl, lathe, dome, mat, tex, lin } from '../../web/engine/pro3d.js';
import { buildPhone, buildCharger, buildCable, buildDryer, buildBowl, buildCloth, DIM, AT, SCREEN_PX } from './models.js';
import { rslab, flat, up } from './props.js';

const TAU = Math.PI * 2;
export const FLOOR_Y = -12;
export const WALL_Z = -4.6;
export const LEFT_X = -9.2; // inner face of the left wall
export const LEFT_O = -10.4; // outer face (hallway side)
export const GLASS_X = 5.0;
export const RIGHT_X = 13;
const FRONT_Z = 12.4;
const TOP_Y = 18;
const DOOR = { z0: 0.4, z1: 8.4, y1: 10.5 };
const TILT = 0.0105; // a phone lying on its back rests on the camera bump and its lower edge
const LIFT_Y = DIM.d / 2 + 0.018;

const mk = (g, m) => new THREE.Mesh(g, m);
const mkCanvas = (w, h) => {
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
const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const frac = (x) => x - Math.floor(x);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const sstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixRgb = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/** Quad from four corners (a bottom-left, b bottom-right, c top-right, d top-left), uv = [u0, v0, u1, v1]. */
function q4(a, b, c, d, n, uv = [0, 0, 1, 1]) {
  const P = [a, b, c, a, c, d];
  const U = [
    [uv[0], uv[1]],
    [uv[2], uv[1]],
    [uv[2], uv[3]],
    [uv[0], uv[1]],
    [uv[2], uv[3]],
    [uv[0], uv[3]],
  ];
  const pos = [];
  const nor = [];
  const uvs = [];
  P.forEach((p, i) => {
    pos.push(p[0], p[1], p[2]);
    nor.push(n[0], n[1], n[2]);
    uvs.push(U[i][0], U[i][1]);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return g;
}
/** Horizontal quad (normal up); the texture's top edge is the far (-z) side. */
const planeXZ = (x0, x1, z0, z1, y = 0) => q4([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0]);
/** Many transformed copies of a geometry as one mesh geometry. list = [[geometry, Matrix4], ...]. */
function merged(list) {
  const pos = [];
  const nor = [];
  const uv = [];
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const nm = new THREE.Matrix3();
  for (const [g0, m] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    const P = g.attributes.position.array;
    const N = g.attributes.normal.array;
    const U = g.attributes.uv ? g.attributes.uv.array : null;
    nm.getNormalMatrix(m);
    for (let i = 0; i < P.length; i += 3) {
      v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      n.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize();
      nor.push(n.x, n.y, n.z);
      if (U) uv.push(U[(i / 3) * 2], U[(i / 3) * 2 + 1]);
      else uv.push(0, 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(s, s, s));
const mipsOf = (canvas, pxPerUnit) => {
  const out = [1, 4, 16].map((d) => {
    const c = mkCanvas(Math.max(2, Math.round(canvas.width / d)), Math.max(2, Math.round(canvas.height / d)));
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.drawImage(canvas, 0, 0, c.width, c.height);
    return tex(c);
  });
  out.texels = pxPerUnit;
  out.tex = out[0];
  return out;
};

// ------------------------------------------------------------------ textures
/** Glazed tiles: tw x th units, grout gap, per-tile shade variation, soft gradient and speckle. */
function tileCanvas(wU, hU, o) {
  const px = o.px || 72;
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(o.seed || 7);
  const a = hexRgb(o.base);
  const b = hexRgb(o.alt || o.base);
  const gap = (o.gap ?? 0.1) * px;
  const nx = Math.max(1, Math.round(W / (o.tw * px)));
  const ny = Math.max(1, Math.round(H / (o.th * px)));
  const sx = W / nx;
  const sy = H / ny;
  return cv(W, H, (g) => {
    g.fillStyle = o.grout;
    g.fillRect(0, 0, W, H);
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const x = i * sx + gap / 2;
        const y = j * sy + gap / 2;
        const w = sx - gap;
        const h = sy - gap;
        const r = (o.r ?? 0.07) * px;
        g.fillStyle = rgb(mixRgb(a, b, rnd()));
        g.beginPath();
        g.roundRect(x, y, w, h, r);
        g.fill();
        const gr = g.createLinearGradient(0, y, 0, y + h);
        gr.addColorStop(0, 'rgba(255,255,255,0.10)');
        gr.addColorStop(0.45, 'rgba(255,255,255,0)');
        gr.addColorStop(1, 'rgba(0,0,0,0.14)');
        g.fillStyle = gr;
        g.fillRect(x, y, w, h);
      }
    for (let i = 0; i < (o.specks ?? 6000); i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.015 + rnd() * 0.035})`;
      g.fillRect(rnd() * W, rnd() * H, 2.5, 2.5);
    }
  });
}

function stoneCanvas(wU, hU, px, pool) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(31);
  return cv(W, H, (g) => {
    g.fillStyle = '#9d978c';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '90,80,66'},${0.02 + rnd() * 0.05})`;
      g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 3, 2 + rnd() * 3);
    }
    // veins
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(120,112,100,${0.08 + rnd() * 0.14})`;
      g.lineWidth = 1 + rnd() * 2.4;
      g.beginPath();
      let x = rnd() * W;
      let y = rnd() * H;
      g.moveTo(x, y);
      for (let k = 0; k < 9; k++) {
        x += (rnd() - 0.3) * W * 0.12;
        y += (rnd() - 0.5) * H * 0.16;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // warm pool of the vanity downlight, baked into the support plane
    if (pool) {
      const cx = pool[0] * W;
      const cy = pool[1] * H;
      const gr = g.createRadialGradient(cx, cy, 0, cx, cy, pool[2] * W);
      gr.addColorStop(0, 'rgba(255,238,204,0.42)');
      gr.addColorStop(0.5, 'rgba(255,236,202,0.16)');
      gr.addColorStop(1, 'rgba(255,238,205,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
      const ed = g.createLinearGradient(0, 0, W, 0);
      ed.addColorStop(0, 'rgba(20,30,34,0.3)');
      ed.addColorStop(0.3, 'rgba(20,30,34,0)');
      ed.addColorStop(1, 'rgba(20,30,34,0.34)');
      g.fillStyle = ed;
      g.fillRect(0, 0, W, H);
    }
  });
}

function woodCanvas(wU, hU, px, base, dark) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(57);
  return cv(W, H, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${dark},${0.05 + rnd() * 0.12})`;
      g.fillRect(0, rnd() * H, W, 1 + rnd() * 3);
    }
    for (let i = 0; i < 6; i++) {
      g.strokeStyle = `rgba(${dark},0.16)`;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(rnd() * W, rnd() * H, 40 + rnd() * 90, 8 + rnd() * 14, 0, 0, TAU);
      g.stroke();
    }
  });
}

function cabinetCanvas() {
  const rnd = seeded(77);
  return cv(1024, 1024, (g, w, h) => {
    g.fillStyle = '#24474c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.03})`;
      g.fillRect(rnd() * w, rnd() * h, 2, 6);
    }
    g.fillStyle = '#0d2024';
    for (let i = 1; i < 4; i++) g.fillRect((i * w) / 4 - 3, 0, 6, h);
    g.fillRect(0, 0, w, 8);
    g.fillStyle = '#c99a4a';
    for (let i = 0; i < 4; i++) g.fillRect((i * w) / 4 + 26, 150, 10, 150);
  });
}

function fabricCanvas(a, b) {
  const rnd = seeded(91);
  return cv(256, 256, (g, w, h) => {
    g.fillStyle = a;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2)
      for (let x = 0; x < w; x += 2) {
        const v = ((x + y) & 2 ? 1 : -1) * (5 + rnd() * 9);
        g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`;
        g.fillRect(x, y, 2, 2);
      }
    g.fillStyle = b;
    g.fillRect(0, 34, w, 16);
    g.fillRect(0, 60, w, 6);
  });
}

/** Steam fog on the glass: denser at the top, with clear runs where drops ran down. */
function fogCanvas() {
  const W = 512;
  const H = 1024;
  const rnd = seeded(123);
  const c = mkCanvas(W, H);
  const g = c.getContext('2d');
  const img = g.createImageData(W, H);
  const runs = Array.from({ length: 9 }, () => [rnd() * W, 0.25 + rnd() * 0.6, 5 + rnd() * 9]);
  const wav = Array.from({ length: 5 }, () => [rnd() * TAU, 0.01 + rnd() * 0.02]);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      let edge = 0.66;
      for (const [ph, amp] of wav) edge += Math.sin(u * 9 + ph) * amp;
      let a = sstep(edge, edge - 0.5, v) * 0.4;
      for (const [rx, rv, rw] of runs) if (v > rv && Math.abs(u - rx) < rw / W) a *= 0.25 + 0.75 * sstep(rw * 0.4, rw, Math.abs(u - rx) * W);
      a *= 0.85 + 0.15 * rnd();
      const i = (y * W + x) * 4;
      img.data[i] = 226;
      img.data[i + 1] = 238;
      img.data[i + 2] = 238;
      img.data[i + 3] = Math.round(clamp01(a) * 255);
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function printCanvas() {
  return cv(256, 340, (g, w, h) => {
    g.fillStyle = '#e9e2d3';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c99a4a';
    g.fillRect(0, 0, w, 14);
    g.fillRect(0, h - 14, w, 14);
    g.fillRect(0, 0, 14, h);
    g.fillRect(w - 14, 0, 14, h);
    g.fillStyle = '#2f8f86';
    g.beginPath();
    g.arc(w * 0.42, h * 0.46, 62, 0, TAU);
    g.fill();
    g.fillStyle = '#d9795f';
    g.beginPath();
    g.arc(w * 0.6, h * 0.58, 46, 0, TAU);
    g.fill();
    g.strokeStyle = '#08222a';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(46, h * 0.78);
    g.bezierCurveTo(90, h * 0.6, 150, h * 0.9, 210, h * 0.7);
    g.stroke();
  });
}

// ------------------------------------------------------------------ the set
export function buildSet(K) {
  const root = new THREE.Group();
  const env = new THREE.Group();
  root.add(env);
  const add = (mesh, o = {}) => {
    if (o.noShadow) mesh.userData.noShadow = true;
    if (o.noReflect) mesh.userData.noReflect = true;
    if (o.shadow != null) mesh.userData.shadow = o.shadow;
    env.add(mesh);
    return mesh;
  };

  // materials
  const tileM = (t, o = {}) => mat({ tex: t, rough: 0.16, env: 0.7, double: true, ...o });
  const backTex = tex(tileCanvas(RIGHT_X - LEFT_X, TOP_Y - FLOOR_Y, { px: 72, tw: 2.2, th: 4.4, gap: 0.1, base: '#1c6a72', alt: '#175a63', grout: '#86a9a6', seed: 11, specks: 9000 }));
  const sideTex = tex(tileCanvas(FRONT_Z - WALL_Z, TOP_Y - FLOOR_Y, { px: 72, tw: 2.2, th: 4.4, gap: 0.1, base: '#1c6a72', alt: '#175a63', grout: '#86a9a6', seed: 23, specks: 7000 }));
  const floorTex = tex(tileCanvas(RIGHT_X + 30, FRONT_Z - WALL_Z, { px: 46, tw: 4.4, th: 4.4, gap: 0.16, base: '#39444a', alt: '#2f393f', grout: '#59656a', seed: 5, specks: 5000 }));
  const paintM = mat({ color: lin('#c8b79b'), rough: 0.85, env: 0.06, double: true });
  const brass = mat({ color: lin('#c99a4a'), rough: 0.24, metal: 1, env: 0.9 });
  const ceramic = mat({ color: lin('#c2cac7'), rough: 0.14, env: 0.45, coat: 1, coatRough: 0.03 });
  const stone = mat({ color: lin('#c9c3b7'), rough: 0.35, env: 0.3, coat: 0.5, coatRough: 0.1 });
  const H = TOP_Y - FLOOR_Y;
  const V0 = (0 - FLOOR_Y) / H; // texture row of the support plane

  // ---- back wall (bathroom part), split at the support plane
  add(mk(q4([LEFT_X, 0, WALL_Z], [RIGHT_X, 0, WALL_Z], [RIGHT_X, TOP_Y, WALL_Z], [LEFT_X, TOP_Y, WALL_Z], [0, 0, 1], [0, 0, 1, V0]), tileM(backTex)));
  add(mk(q4([LEFT_X, FLOOR_Y, WALL_Z], [RIGHT_X, FLOOR_Y, WALL_Z], [RIGHT_X, 0, WALL_Z], [LEFT_X, 0, WALL_Z], [0, 0, 1], [0, V0, 1, 1]), tileM(backTex)), { noShadow: true, noReflect: true });
  // ---- right wall
  add(mk(q4([RIGHT_X, 0, WALL_Z], [RIGHT_X, 0, FRONT_Z], [RIGHT_X, TOP_Y, FRONT_Z], [RIGHT_X, TOP_Y, WALL_Z], [-1, 0, 0], [0, 0, 1, V0]), tileM(sideTex)), { noReflect: true });
  add(mk(q4([RIGHT_X, FLOOR_Y, WALL_Z], [RIGHT_X, FLOOR_Y, FRONT_Z], [RIGHT_X, 0, FRONT_Z], [RIGHT_X, 0, WALL_Z], [-1, 0, 0], [0, V0, 1, 1]), tileM(sideTex)), { noShadow: true, noReflect: true });
  // ---- left wall: tiled inner face with the door opening, painted body
  const LW = FRONT_Z - WALL_Z;
  const U = (z) => (FRONT_Z - z) / LW;
  const inner = (z0, z1, y0, y1) => {
    const up = y0 >= 0;
    add(mk(q4([LEFT_X + 0.01, y0, z1], [LEFT_X + 0.01, y0, z0], [LEFT_X + 0.01, y1, z0], [LEFT_X + 0.01, y1, z1], [1, 0, 0], [U(z1), (TOP_Y - y1) / H, U(z0), (TOP_Y - y0) / H]), tileM(sideTex)), { noShadow: !up, noReflect: true });
  };
  inner(FRONT_Z, DOOR.z1, 0, TOP_Y);
  inner(DOOR.z1, DOOR.z0, DOOR.y1, TOP_Y);
  inner(DOOR.z0, WALL_Z, 0, TOP_Y);
  inner(FRONT_Z, DOOR.z1, FLOOR_Y, 0);
  inner(DOOR.z0, WALL_Z, FLOOR_Y, 0);
  const wallBox = (z0, z1, y0, y1) => {
    const b = mk(box(LEFT_X - LEFT_O, y1 - y0, z1 - z0), paintM);
    b.position.set((LEFT_X + LEFT_O) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    add(b, { noShadow: true, noReflect: true });
  };
  wallBox(WALL_Z, DOOR.z0, FLOOR_Y, TOP_Y);
  wallBox(DOOR.z1, FRONT_Z, FLOOR_Y, TOP_Y);
  wallBox(DOOR.z0, DOOR.z1, DOOR.y1, TOP_Y);
  // brass door frame
  for (const z of [DOOR.z0, DOOR.z1]) {
    const j = mk(box(0.14, DOOR.y1 - FLOOR_Y, 0.3), brass);
    j.position.set(LEFT_X + 0.07, (DOOR.y1 + FLOOR_Y) / 2, z);
    add(j, { noShadow: true });
  }
  const head = mk(box(0.14, 0.3, DOOR.z1 - DOOR.z0 + 0.3), brass);
  head.position.set(LEFT_X + 0.07, DOOR.y1, (DOOR.z0 + DOOR.z1) / 2);
  add(head);
  // hallway side of that wall (painted), split at the plane so the console can reflect its upper half
  add(mk(q4([LEFT_O - 0.01, 0, WALL_Z], [LEFT_O - 0.01, 0, FRONT_Z], [LEFT_O - 0.01, TOP_Y, FRONT_Z], [LEFT_O - 0.01, TOP_Y, WALL_Z], [-1, 0, 0]), paintM));
  add(mk(q4([LEFT_O - 0.01, FLOOR_Y, WALL_Z], [LEFT_O - 0.01, FLOOR_Y, FRONT_Z], [LEFT_O - 0.01, 0, FRONT_Z], [LEFT_O - 0.01, 0, WALL_Z], [-1, 0, 0]), paintM), { noShadow: true, noReflect: true });
  // hallway back wall
  add(mk(q4([-30, 0, WALL_Z], [LEFT_O, 0, WALL_Z], [LEFT_O, TOP_Y, WALL_Z], [-30, TOP_Y, WALL_Z], [0, 0, 1]), paintM));
  add(mk(q4([-30, FLOOR_Y, WALL_Z], [LEFT_O, FLOOR_Y, WALL_Z], [LEFT_O, 0, WALL_Z], [-30, 0, WALL_Z], [0, 0, 1]), paintM), { noShadow: true, noReflect: true });
  // ---- floor
  add(mk(planeXZ(-30, RIGHT_X, WALL_Z, FRONT_Z, FLOOR_Y), mat({ tex: floorTex, rough: 0.3, env: 0.5, coat: 0.8, coatRough: 0.08, double: true })), { noShadow: true, noReflect: true });

  // ---- vanity: the top is the support plane (planar reflection + soft shadow)
  const CX0 = LEFT_X;
  const CX1 = GLASS_X - 0.4;
  const counterCanvas = stoneCanvas(CX1 - CX0, 9.2, 144, [(1.9 - CX0) / (CX1 - CX0), (0.6 + 4.6) / 9.2, 0.3]);
  const counterTop = mk(planeXZ(CX0, CX1, WALL_Z, 4.6), mat({ floor: {}, double: true }));
  counterTop.material.floor = { cx: 0, cz: 0, r0: 60, r1: 80, color: [0.9, 0.88, 0.86], alpha: 1, reflect: 0.2, shadow: 0.75, uvScale: 1, ...mipsOf(counterCanvas, 144) };
  add(counterTop);
  const slabBody = mk(box(CX1 - CX0, 0.5, 9.2), stone);
  slabBody.position.set((CX0 + CX1) / 2, -0.27, 0);
  add(slabBody, { noShadow: true, noReflect: true });
  const cab = mk(box(CX1 - CX0 - 0.3, -FLOOR_Y - 0.5, 8.7), mat({ tex: tex(cabinetCanvas()), rough: 0.4, env: 0.3, coat: 0.4, coatRough: 0.15 }));
  cab.position.set((CX0 + CX1) / 2, (FLOOR_Y - 0.5) / 2, -0.2);
  add(cab, { noShadow: true, noReflect: true });

  // ---- mirror with a warm LED halo
  const mirror = rslab(7.4, 9.6, 0.12, 0.5, mat({ color: lin('#b9c8cc'), rough: 0.04, metal: 1, env: 1 }), 0.03);
  mirror.position.set(-2.4, 6.5, WALL_Z + 0.1);
  add(mirror);
  const halo = rslab(8.1, 10.3, 0.05, 0.8, mat({ color: [0, 0, 0], emissive: [2.5, 2.1, 1.6], unlit: true }), 0.02);
  halo.position.set(-2.4, 6.5, WALL_Z + 0.04);
  add(halo, { noShadow: true, noReflect: true });

  // ---- basin, tap, soap, tumbler, towels
  const basin = up(
    mk(
      lathe(
        [
          [0, 0],
          [1.45, 0],
          [1.7, 0.08],
          [2.0, 0.6],
          [2.1, 1.2],
          [2.06, 1.3],
          [1.96, 1.3],
          [1.86, 1.18],
          [1.6, 0.5],
          [1.25, 0.2],
          [0, 0.18],
        ],
        56,
      ),
      ceramic,
    ),
  );
  basin.position.set(-3.7, 0, -1.5);
  add(basin);
  const drain = up(mk(cyl(0.2, 0.03, 20), brass));
  drain.position.set(-3.7, 0.2, -1.5);
  add(drain);
  const tapBody = up(mk(cyl(0.2, 2.5, 20), brass));
  tapBody.position.set(-3.7, 1.25, -3.7);
  add(tapBody);
  const spout = mk(box(0.24, 0.2, 1.8), brass);
  spout.position.set(-3.7, 2.4, -2.85);
  add(spout);
  const tip = up(mk(cyl(0.11, 0.34, 16), brass));
  tip.position.set(-3.7, 2.16, -2.05);
  add(tip);
  const lever = mk(box(0.56, 0.1, 0.14), brass);
  lever.position.set(-3.4, 2.6, -3.7);
  add(lever);
  const amber = mat({ color: lin('#7a4a1c'), rough: 0.1, env: 0.6, coat: 1, coatRough: 0.03 });
  const soap = up(
    mk(
      lathe(
        [
          [0, 0],
          [0.4, 0],
          [0.44, 0.08],
          [0.44, 1.25],
          [0.28, 1.55],
          [0.13, 1.66],
          [0.13, 1.8],
        ],
        28,
      ),
      amber,
    ),
  );
  soap.position.set(-6.5, 0, -3.0);
  add(soap);
  const pump = up(mk(cyl(0.06, 0.46, 12), brass));
  pump.position.set(-6.5, 2.0, -3.0);
  add(pump);
  const pumpHead = mk(box(0.1, 0.08, 0.52), brass);
  pumpHead.position.set(-6.5, 2.22, -2.8);
  add(pumpHead);
  const cup = up(mk(cyl(0.36, 1.0, 24), ceramic));
  cup.position.set(-5.4, 0.5, -3.3);
  add(cup);
  const brush = mk(box(0.07, 1.5, 0.05), mat({ color: lin('#3fbfa0'), rough: 0.4, env: 0.3 }));
  brush.position.set(-5.32, 1.0, -3.3);
  brush.rotation.z = -0.16;
  add(brush);
  const bristles = mk(box(0.09, 0.24, 0.1), mat({ color: lin('#d7dedc'), rough: 0.9, env: 0.05 }));
  bristles.position.set(-5.46, 1.66, -3.24);
  bristles.rotation.z = -0.16;
  add(bristles);
  const towelA = mat({ tex: tex(fabricCanvas('#c96f55', '#e3d9c6')), rough: 0.95, env: 0.04, bump: { k: 420, a: 0.2 } });
  const towelB = mat({ tex: tex(fabricCanvas('#d6cfbf', '#3fbfa0')), rough: 0.95, env: 0.04, bump: { k: 420, a: 0.2 } });
  const t1 = flat(rslab(3.2, 2.3, 0.42, 0.2, towelA, 0.1));
  t1.position.set(-6.7, 0.21, 2.4);
  add(t1);
  const t2 = flat(rslab(3.0, 2.1, 0.38, 0.2, towelB, 0.1));
  t2.position.set(-6.65, 0.61, 2.35);
  t2.rotation.y = 0.1;
  add(t2);

  // ---- glass partition with fog and droplets
  const glassM = mat({ color: lin('#5f7f80'), rough: 0.03, env: 1, alpha: 0.03, fresnel: 0.35, double: true });
  const GZ1 = 5.2;
  add(mk(q4([GLASS_X, 0, WALL_Z], [GLASS_X, 0, GZ1], [GLASS_X, 15, GZ1], [GLASS_X, 15, WALL_Z], [-1, 0, 0]), glassM), { shadow: 0.18 });
  add(mk(q4([GLASS_X, FLOOR_Y, WALL_Z], [GLASS_X, FLOOR_Y, GZ1], [GLASS_X, 0, GZ1], [GLASS_X, 0, WALL_Z], [-1, 0, 0]), glassM), { noShadow: true });
  const fogM = mat({ tex: tex(fogCanvas()), texAlpha: true, alpha: 1, color: [0.34, 0.4, 0.4], emissive: [0.04, 0.05, 0.05], unlit: true, double: true });
  const fogMesh = mk(q4([GLASS_X - 0.02, 0, WALL_Z], [GLASS_X - 0.02, 0, GZ1], [GLASS_X - 0.02, 15, GZ1], [GLASS_X - 0.02, 15, WALL_Z], [-1, 0, 0]), fogM);
  add(fogMesh, { noShadow: true });
  const dropM = mat({ color: lin('#d6eef2'), rough: 0.02, env: 1, alpha: 0.2, coat: 1, coatRough: 0.01, fresnel: 0.5 });
  {
    const rnd = seeded(404);
    const list = [];
    for (let i = 0; i < 90; i++) {
      const r = 0.04 + rnd() * rnd() * 0.16;
      list.push([dome(r, 0, r * 0.42, 12, 4), M4(GLASS_X - 0.03, 0.3 + rnd() * 12, WALL_Z + 0.3 + rnd() * (GZ1 - WALL_Z - 0.6), 0, -Math.PI / 2, 0)]);
    }
    const d = mk(merged(list), dropM);
    add(d, { noShadow: true });
  }
  const post = mk(box(0.12, 15 - FLOOR_Y, 0.12), brass);
  post.position.set(GLASS_X, (15 + FLOOR_Y) / 2, GZ1);
  add(post, { noShadow: true });
  const rail = mk(box(0.12, 0.12, GZ1 - WALL_Z), brass);
  rail.position.set(GLASS_X, 15, (GZ1 + WALL_Z) / 2);
  add(rail);

  // ---- shower: riser and arm on the back wall, rain head, mixer, shelf with bottles
  const SHX = 8.2;
  const SHZ = -1.6;
  const riser = up(mk(cyl(0.11, 15.5, 14), brass));
  riser.position.set(SHX, 5.75, WALL_Z + 0.3);
  add(riser);
  const arm = mk(cyl(0.11, 2.9, 14), brass);
  arm.position.set(SHX, 13.4, WALL_Z + 0.3 + 1.45);
  add(arm);
  const headMesh = up(mk(cyl(1.5, 0.16, 40), brass));
  headMesh.position.set(SHX, 13.2, SHZ);
  add(headMesh);
  const face = up(mk(cyl(1.38, 0.02, 40), mat({ color: lin('#3a3020'), rough: 0.4, metal: 0.6, env: 0.4, bump: { k: 26, a: 0.5 } })));
  face.position.set(SHX, 13.1, SHZ);
  add(face, { noShadow: true });
  const mixer = mk(box(1.6, 0.9, 0.3), brass);
  mixer.position.set(SHX, 1.5, WALL_Z + 0.15);
  add(mixer);
  const shelf = mk(box(3.6, 0.12, 0.9), brass);
  shelf.position.set(10.6, 2.6, WALL_Z + 0.45);
  add(shelf);
  const bottleA = up(mk(cyl(0.3, 1.6, 20), mat({ color: lin('#2a8f8a'), rough: 0.25, env: 0.5, coat: 0.6, coatRough: 0.06 })));
  bottleA.position.set(9.7, 3.46, WALL_Z + 0.45);
  add(bottleA);
  const bottleB = up(mk(cyl(0.26, 1.25, 20), mat({ color: lin('#cdbf9f'), rough: 0.3, env: 0.4, coat: 0.5, coatRough: 0.08 })));
  bottleB.position.set(10.5, 3.28, WALL_Z + 0.45);
  add(bottleB);
  const bottleC = up(mk(cyl(0.22, 0.9, 20), mat({ color: lin('#b5563f'), rough: 0.3, env: 0.4, coat: 0.5, coatRough: 0.08 })));
  bottleC.position.set(11.3, 3.1, WALL_Z + 0.45);
  add(bottleC);

  // ---- hallway console (the dry place outside the bathroom): its top is the support plane there
  const CON = { x0: -13.5, x1: LEFT_O - 0.1, z0: -4.4, z1: 0 };
  const consoleCanvas = woodCanvas(CON.x1 - CON.x0, CON.z1 - CON.z0, 200, '#8a6a4c', '60,40,24');
  const consoleTop = mk(planeXZ(CON.x0, CON.x1, CON.z0, CON.z1), mat({ floor: {}, double: true }));
  consoleTop.material.floor = { cx: 0, cz: 0, r0: 60, r1: 80, color: [1, 1, 1], alpha: 1, reflect: 0.1, shadow: 0.7, uvScale: 1, ...mipsOf(consoleCanvas, 200) };
  add(consoleTop);
  const conBody = mk(box(CON.x1 - CON.x0, 0.32, CON.z1 - CON.z0), mat({ color: lin('#7b5d42'), rough: 0.5, env: 0.25, bump: { k: 160, a: 0.06, axis: 'x' } }));
  conBody.position.set((CON.x0 + CON.x1) / 2, -0.18, (CON.z0 + CON.z1) / 2);
  add(conBody, { noShadow: true, noReflect: true });
  for (const x of [CON.x0 + 0.25, CON.x1 - 0.25])
    for (const z of [CON.z0 + 0.25, CON.z1 - 0.25]) {
      const leg = up(mk(cyl(0.09, -FLOOR_Y - 0.34, 12), brass));
      leg.position.set(x, (FLOOR_Y - 0.34) / 2, z);
      add(leg, { noShadow: true, noReflect: true });
    }
  const pic = mk(q4([LEFT_O - 0.04, 3.9, CON.z0 + 0.7], [LEFT_O - 0.04, 3.9, CON.z1 - 0.7], [LEFT_O - 0.04, 7.5, CON.z1 - 0.7], [LEFT_O - 0.04, 7.5, CON.z0 + 0.7], [-1, 0, 0]), mat({ tex: tex(printCanvas()), rough: 0.7, env: 0.1 }));
  add(pic);

  // ------------------------------------------------------------------ phone and props
  const M = buildPhone();
  const CHG = buildCharger();
  const CAB = buildCable({ r: 0.03, n: 40, color: '#2a2d34' });
  const props = { phone: M, charger: CHG, cable: CAB, dryer: buildDryer(), bowl: buildBowl(), cloth: buildCloth() };

  // test tank for the IP chapter: glass box, still water, a ruler
  const tank = new THREE.Group();
  {
    const TW = 4.4;
    const TH = 5.6;
    const TD = 3.2;
    // glass, water and the water surface are single sheets (one layer each): the tank fills the frame
    // in its shots and every extra see-through layer is paid for in full
    const tg = mat({ color: lin('#d3e6ea'), alpha: 0.07, emissive: [0.05, 0.06, 0.06], unlit: true, double: true });
    const water = mat({ color: lin('#2f8fd6'), alpha: 0.3, emissive: [0.02, 0.05, 0.08], unlit: true, double: true });
    const surf = mat({ color: lin('#9fd6f7'), rough: 0.03, env: 0.9, alpha: 0.32, coat: 1, coatRough: 0.02, fresnel: 0.9, double: true });
    const sheet = (a, b, c, d, n, m) => {
      const me = mk(q4(a, b, c, d, n), m);
      me.userData.shadow = 0.25;
      return me;
    };
    const X = TW / 2;
    const Z = TD / 2;
    const hx = X - 0.08;
    const hz = Z - 0.08;
    const y0 = 0.08;
    const y1 = 0.08 + TH * 0.82;
    const w = new THREE.Group();
    w.add(
      sheet([-hx, y0, hz], [hx, y0, hz], [hx, y1, hz], [-hx, y1, hz], [0, 0, 1], water),
      sheet([-hx, y0, -hz], [-hx, y0, hz], [-hx, y1, hz], [-hx, y1, -hz], [-1, 0, 0], water),
      sheet([hx, y0, hz], [hx, y0, -hz], [hx, y1, -hz], [hx, y1, hz], [1, 0, 0], water),
    );
    const s = sheet([-hx, y1, hz], [hx, y1, hz], [hx, y1, -hz], [-hx, y1, -hz], [0, 1, 0], surf);
    const walls = [
      sheet([-X, 0, Z], [X, 0, Z], [X, TH, Z], [-X, TH, Z], [0, 0, 1], tg),
      sheet([-X, 0, -Z], [X, 0, -Z], [X, TH, -Z], [-X, TH, -Z], [0, 0, -1], tg),
      sheet([-X, 0, -Z], [-X, 0, Z], [-X, TH, Z], [-X, TH, -Z], [-1, 0, 0], tg),
      sheet([X, 0, -Z], [X, 0, Z], [X, TH, Z], [X, TH, -Z], [1, 0, 0], tg),
    ];
    const base = mk(box(TW + 0.1, 0.1, TD + 0.1), mat({ color: lin('#20262c'), rough: 0.4, env: 0.3 }));
    base.position.y = 0.05;
    const ruler = mk(box(0.5, TH - 0.5, 0.04), mat({ tex: tex(cv(64, 512, (g, w2, h2) => {
      g.fillStyle = '#e9e2d0';
      g.fillRect(0, 0, w2, h2);
      g.fillStyle = '#101216';
      for (let i = 0; i <= 50; i++) g.fillRect(0, (i * h2) / 51, i % 5 === 0 ? w2 * 0.7 : w2 * 0.4, 3);
    })), rough: 0.6, env: 0.2 }));
    ruler.position.set(-X + 0.5, TH / 2, -Z + 0.3);
    // dark metal edges carry the shape of the glass box
    const edgeM = mat({ color: lin('#2a3138'), rough: 0.3, metal: 0.8, env: 0.6 });
    const post = (x, z) => {
      const p = mk(box(0.07, TH, 0.07), edgeM);
      p.position.set(x, TH / 2, z);
      return p;
    };
    const rimX = (z) => {
      const r = mk(box(TW, 0.07, 0.07), edgeM);
      r.position.set(0, TH, z);
      return r;
    };
    const rimZ = (x) => {
      const r = mk(box(0.07, 0.07, TD), edgeM);
      r.position.set(x, TH, 0);
      return r;
    };
    tank.add(w, s, base, ruler, ...walls, post(-X, -Z), post(X, -Z), post(-X, Z), post(X, Z), rimX(-Z), rimX(Z), rimZ(-X), rimZ(X));
    tank.userData = { DIM: { w: TW, h: TH, d: TD }, level: 0.08 + TH * 0.82 };
  }
  props.tank = tank;

  // waterproof pouch: clear sleeve with a zip strip
  const pouch = new THREE.Group();
  {
    const pm = mat({ color: lin('#d9eef0'), rough: 0.1, env: 0.45, alpha: 0.05, coat: 0.35, coatRough: 0.05, fresnel: 0.6, double: true });
    // a clear sleeve: six flat faces, so the reflection stays even across the whole sheet
    const X = 0.81;
    const Y = 1.5;
    const Z = 0.24;
    const sleeve = new THREE.Group();
    for (const [a, b, c, d, n] of [
      [[-X, -Y, Z], [X, -Y, Z], [X, Y, Z], [-X, Y, Z], [0, 0, 1]],
      [[X, -Y, -Z], [-X, -Y, -Z], [-X, Y, -Z], [X, Y, -Z], [0, 0, -1]],
      [[-X, -Y, -Z], [-X, -Y, Z], [-X, Y, Z], [-X, Y, -Z], [-1, 0, 0]],
      [[X, -Y, Z], [X, -Y, -Z], [X, Y, -Z], [X, Y, Z], [1, 0, 0]],
      [[-X, Y, Z], [X, Y, Z], [X, Y, -Z], [-X, Y, -Z], [0, 1, 0]],
      [[-X, -Y, -Z], [X, -Y, -Z], [X, -Y, Z], [-X, -Y, Z], [0, -1, 0]],
    ])
      sleeve.add(mk(q4(a, b, c, d, n), pm));
    const zip = mk(box(1.5, 0.12, 0.36), mat({ color: lin('#3fbfa0'), rough: 0.4, env: 0.3 }));
    zip.position.y = 1.38;
    const tab = mk(box(0.16, 0.3, 0.1), mat({ color: lin('#c99a4a'), rough: 0.3, metal: 1, env: 0.8 }));
    tab.position.set(0.62, 1.5, 0);
    pouch.add(sleeve, zip, tab);
    for (const m of [...sleeve.children, zip, tab]) m.userData.shadow = 0.3;
    for (const m of sleeve.children) m.userData.noShadow = true; // a clear sheet casts nothing and must not shadow itself
    pouch.userData = { DIM: { w: 1.62, h: 3.0, d: 0.48 } };
  }
  props.pouch = pouch;

  for (const k in props) {
    props[k].userData.key = k;
    root.add(props[k]);
  }

  // condensation on the phone: drops on the screen glass and along the right edge
  const drops = new THREE.Group();
  const boardDrops = new THREE.Group();
  {
    const rnd = seeded(2024);
    const placed = [];
    for (let i = 0; i < 46; i++) {
      const r = 0.016 + rnd() * rnd() * 0.06;
      let x = 0;
      let y = 0;
      for (let k = 0; k < 20; k++) {
        x = (rnd() - 0.5) * 1.0;
        y = (rnd() - 0.5) * 2.3;
        if (placed.every(([px, py, pr]) => Math.hypot(px - x, py - y) > pr + r + 0.012)) break;
      }
      placed.push([x, y, r]);
      const d = mk(dome(r, 0, r * 0.5, 14, 5), dropM);
      d.position.set(x, y, DIM.d / 2 + 0.0012);
      d.userData = { th: rnd() * 0.7, r };
      d.userData.noShadow = true;
      drops.add(d);
    }
    for (let i = 0; i < 14; i++) {
      const r = 0.012 + rnd() * 0.022;
      const d = mk(dome(r, 0, r * 0.5, 12, 4), dropM);
      d.position.set(DIM.w / 2 + 0.0005, -1.0 + rnd() * 2.0, (rnd() - 0.5) * 0.08);
      d.rotation.y = Math.PI / 2;
      d.userData = { th: rnd() * 0.7, r };
      d.userData.noShadow = true;
      drops.add(d);
    }
    for (let i = 0; i < 34; i++) {
      const r = 0.012 + rnd() * 0.03;
      const x = (rnd() - 0.5) * 1.0;
      const y = 0.34 + rnd() * 0.78;
      if (x > 0.06 && y < 0.62) continue; // the board is L-shaped
      const d = mk(dome(r, 0, r * 0.55, 12, 4), dropM);
      d.position.set(x, y, 0.03);
      d.userData = { th: rnd() * 0.7, r };
      d.userData.noShadow = true;
      boardDrops.add(d);
    }
    M.add(drops, boardDrops);
  }
  // one large drop on the screen (the size comparison in the vapour chapter)
  const bigDrop = mk(dome(0.2, 0, 0.085, 28, 8), dropM);
  bigDrop.position.set(-0.16, 0.52, DIM.d / 2 + 0.001);
  bigDrop.userData.noShadow = true;
  M.add(bigDrop);
  const bigDropK = (k) => {
    bigDrop.visible = k > 0.01;
    bigDrop.scale.set(k, k, 0.35 + 0.65 * k);
  };

  const reset = (o) => {
    o.position.set(0, 0, 0);
    o.rotation.order = 'YXZ';
    o.rotation.set(0, 0, 0);
    o.scale.setScalar(1);
  };
  const screenKey = new Map();
  const screen = (ph, key, draw) => {
    if (screenKey.get(ph) === key) return;
    screenKey.set(ph, key);
    ph.userData.setScreen(draw);
  };
  /** 0..1: how much condensation sits on the phone. */
  const wet = (k) => {
    drops.visible = k > 0.001;
    for (const d of drops.children) {
      const s = sstep(d.userData.th, d.userData.th + 0.3, k);
      d.scale.set(s, s, s * 0.9 + 0.1 * s);
      d.visible = s > 0.02;
    }
  };
  const wetBoard = (k) => {
    boardDrops.visible = k > 0.001;
    for (const d of boardDrops.children) {
      const s = sstep(d.userData.th, d.userData.th + 0.3, k);
      d.scale.setScalar(s);
      d.visible = s > 0.02;
    }
  };
  const zone = (z) => {
    counterTop.visible = z !== 'hall';
    consoleTop.visible = z === 'hall';
  };

  /** Reset the stage: a prop is shown only when its flag is true. The phone lies on the vanity. */
  function begin(o = {}) {
    for (const k in props) {
      const x = props[k];
      x.visible = o[k] === true;
      reset(x);
    }
    const ph = M;
    ph.userData.swell(0, 0);
    ph.userData.explode(0);
    ph.userData.liftBack(0);
    ph.userData.pullBattery(0);
    ph.userData.xray(0);
    for (const k in ph.userData.L) {
      ph.userData.L[k].visible = true;
      ph.userData.L[k].rotation.set(0, 0, 0);
    }
    ph.userData.L.back.position.set(-DIM.w / 2, 0, -DIM.d / 2);
    ph.userData.L.disp.position.set(-DIM.w / 2, 0, DIM.d / 2);
    ph.userData.P.gasket.position.z = -0.056;
    ph.userData.P.battery.position.set(0, 0, -0.03);
    ph.userData.P.pull.scale.y = 0.2;
    ph.userData.P.gasket.material.emissive = [0, 0, 0];
    lie(ph, 0, 0, 0, 0);
    screenKey.set(ph, null);
    wet(o.wet ?? 0);
    bigDropK(o.bigDrop ?? 0);
    wetBoard(o.wetBoard ?? 0);
    zone(o.zone || 'bath');
    fogMesh.material.alpha = o.fog ?? 1;
    CAB.userData.setPath([
      [0, 0.02, 0],
      [0, 0.03, 0],
      [0, 0.04, 0],
    ]);
  }

  /** Phone lying on its back (screen up) at (x, z), turned by yaw; the top of the phone points to -z. */
  function lie(ph, x = 0, z = 0, yaw = 0, y = 0) {
    ph.position.set(x, LIFT_Y + y, z);
    ph.rotation.set(-Math.PI / 2 + TILT, yaw, 0);
  }
  /** Phone standing upright (screen towards +z), leaning back by lean. */
  function stand(ph, x = 0, y = 0, z = 0, yaw = 0, lean = 0.12) {
    ph.position.set(x, y + DIM.h / 2, z);
    ph.rotation.set(-lean, yaw, 0);
  }
  /** Phone lying face down (back up). */
  function prone(ph, x = 0, z = 0, yaw = 0, y = 0) {
    ph.position.set(x, DIM.d / 2 + 0.004 + y, z);
    ph.rotation.set(Math.PI / 2, yaw, Math.PI);
  }
  /** Cable from a charger at (x, z) to the phone's USB port; u = 0 plugged in, 1 pulled away. */
  function cableTo(cx, cz, ph, u = 0) {
    const port = K.at(ph, 0, -DIM.h / 2 - 0.03 - u * 1.1, 0);
    const a = [cx, 0.39, cz + 0.36];
    CAB.userData.setPath([a, [a[0], 0.16, a[2] + 0.5], [(a[0] + port[0]) / 2 + 0.3, 0.04, (a[2] + port[2]) / 2 + 0.9], [port[0], 0.07, port[2] + 0.6], port]);
  }
  /** The perimeter adhesive glows (heat softening it). */
  const gasketGlow = (k) => {
    M.userData.P.gasket.material.emissive = [2.4 * k, 0.75 * k, 0.12 * k];
  };

  // ------------------------------------------------------------------ steam, spray, light
  const rndS = seeded(99);
  const STEAM = Array.from({ length: 26 }, (_, i) => {
    const shower = i < 16;
    return {
      x: shower ? 5.8 + rndS() * 6 : 0.2 + rndS() * 4.4,
      z: shower ? -3.6 + rndS() * 6.5 : -3.2 + rndS() * 5.5,
      y0: shower ? -8 + rndS() * 6 : 0.4 + rndS() * 3,
      rise: shower ? 14 + rndS() * 6 : 6 + rndS() * 4,
      r: shower ? 1.5 + rndS() * 1.3 : 0.9 + rndS() * 0.9,
      sp: 0.03 + rndS() * 0.03,
      ph: rndS(),
      wob: 0.5 + rndS() * 0.8,
      a: shower ? 0.13 : 0.09,
      drift: shower ? -1.5 : -1.2,
    };
  });
  const rndW = seeded(555);
  const SPRAY = Array.from({ length: 110 }, () => ({ a: rndW() * TAU, d: Math.sqrt(rndW()) * 1.3, sp: 0.75 + rndW() * 0.3, ph: rndW(), r: 0.035 + rndW() * 0.035 }));
  const SPOTS = [
    { pos: [8.2, 17.5, -1.2], dir: [0, -1, 0], cos0: 0.93, cos1: 0.8, col: [1.3, 1.7, 1.9], range: 34 }, // shower downlight
    { pos: [-1.2, 16, 3.2], dir: norm([0.08, -1, -0.3]), cos0: 0.9, cos1: 0.7, col: [1.3, 1.1, 0.8], range: 30 }, // vanity downlight
  ];
  const STEAM_COL = [0.8, 0.88, 0.9];
  const SPRAY_COL = [0.8, 0.95, 1.05];

  /** Atmosphere for draw3d: steam puffs, shower spray, height fog, spot lights and their volumetric cones. */
  function fx(t, o = {}) {
    const steam = o.steam ?? 1;
    const spray = o.spray ?? 1;
    const sprites = o.extra ? o.extra.slice() : [];
    if (steam > 0.01)
      for (const s of STEAM) {
        const f = frac(t * s.sp + s.ph);
        const fade = Math.sin(Math.PI * f);
        sprites.push({
          p: [s.x + Math.sin(t * 0.3 + s.ph * TAU) * s.wob + f * s.drift, s.y0 + f * s.rise, s.z + Math.cos(t * 0.23 + s.ph * 9) * s.wob],
          r: s.r * (0.7 + 0.6 * f),
          col: STEAM_COL,
          a: s.a * steam * fade,
          add: false,
        });
      }
    if (spray > 0.01)
      for (const s of SPRAY) {
        const f = frac(t * s.sp + s.ph);
        const y = 13.0 - f * 24.5;
        const sp = 0.25 + 0.75 * f;
        const x = 8.2 + Math.cos(s.a) * s.d * sp;
        const z = -1.6 + Math.sin(s.a) * s.d * sp;
        for (let k = 0; k < 3; k++) sprites.push({ p: [x, y + k * 0.28, z], r: s.r * (1 - k * 0.15), col: SPRAY_COL, a: 0.5 * spray * (1 - k * 0.3), add: true });
      }
    return {
      sprites,
      fog: steam > 0.01 ? { color: [0.3, 0.38, 0.4], density: 0.009 * steam, height: -4, falloff: 0.1 } : null,
      spots: SPOTS,
      vol: steam > 0.01 ? { density: 0.08 * steam, anisotropy: 0.45, time: t, noise: 0.6, steps: 12, maxDist: 42, only: 0 } : null,
    };
  }

  begin();
  return { root, env, props, M, CHG, CAB, DIM, AT, SCREEN_PX, begin, lie, stand, prone, screen, wet, wetBoard, bigDrop: bigDropK, zone, cableTo, gasketGlow, fx, LIFT_Y, SPOTS, CON, DOOR };
}
