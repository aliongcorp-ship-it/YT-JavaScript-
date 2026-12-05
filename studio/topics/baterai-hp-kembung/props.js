// Props for "HP Kena Air? Ini yang Harus Dilakukan": wall charger, cable, bedside table, a glass of
// water with bubbles, water droplets, a bowl of rice, a hair dryer, a desk fan, a microfibre cloth, a
// phone case and a close-up circuit board with a water bridge, mineral deposits and corrosion.
// Local frame: x right, y up, +z towards the viewer. Every texture is drawn here; no image files.
import { THREE, slabParts, box, cyl, lathe, ring, dome, extrude, rrPath, mat, tex, lin } from '../../web/engine/pro3d.js';

const TAU = Math.PI * 2;
const mk = (g, m) => new THREE.Mesh(g, m);
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (x) => {
  const t = x < 0 ? 0 : x > 1 ? 1 : x;
  return t * t * (3 - 2 * t);
};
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
/** Rounded slab (thickness along z) as one group. */
const rslab = (w, h, d, r, material, e) => {
  const sp = slabParts(w, h, d, r, e, 8, 3);
  const g = new THREE.Group();
  g.add(mk(sp.front, material), mk(sp.back, material), mk(sp.side, material));
  return g;
};
/** Lay a slab flat: its thickness runs along y and its h along -z. */
const flat = (g) => {
  g.rotation.x = -Math.PI / 2;
  return g;
};
/** Stand a lathe (revolved around z) on its axis: +z becomes +y. */
const up = (m) => {
  m.rotation.x = -Math.PI / 2;
  return m;
};
/** Ellipsoid of revolution around z. */
const ellipsoid = (r, l, seg = 12, rows = 8) =>
  lathe(
    Array.from({ length: rows + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / rows) * Math.PI;
      return [r * Math.cos(a), l * Math.sin(a)];
    }),
    seg,
  );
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
    const U = g.attributes.uv ? g.attributes.uv.array : new Float32Array((P.length / 3) * 2);
    nm.getNormalMatrix(m);
    for (let i = 0; i < P.length; i += 3) {
      v.set(P[i], P[i + 1], P[i + 2]).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      n.set(N[i], N[i + 1], N[i + 2]).applyMatrix3(nm).normalize();
      nor.push(n.x, n.y, n.z);
    }
    for (let i = 0; i < U.length; i++) uv.push(U[i]);
  }
  const b = new THREE.BufferGeometry();
  b.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  b.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  b.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return b;
}
const M4 = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

// ------------------------------------------------------------------ charger, cable, table (from #8)
export function buildCharger(o = {}) {
  const root = new THREE.Group();
  const white = mat({ color: lin('#8b919f'), rough: 0.5, metal: 0, env: 0.22, coat: 0.1, coatRough: 0.3, heat: false });
  const pin = mat({ color: lin('#c3c8d2'), rough: 0.22, metal: 1, env: 0.9, heat: false });
  const dark = mat({ color: lin('#14161c'), rough: 0.5, metal: 0.1, env: 0.3, heat: false });
  const W = 0.78;
  const H = 0.78;
  const D = 0.66;
  const body = rslab(W, H, D, 0.17, white, 0.06);
  body.position.y = H / 2;
  root.add(body);
  for (const sx of [-1, 1]) {
    const p = mk(cyl(0.05, 0.5, 14), pin);
    p.position.set(sx * 0.18, H / 2, -D / 2 - 0.2);
    root.add(p);
  }
  const port = mk(box(0.3, 0.12, 0.03), dark);
  port.position.set(0, H / 2, D / 2 + 0.005);
  root.add(port);
  const led = mk(box(0.06, 0.06, 0.02), mat({ color: lin('#30d158'), emissive: [0.2, 1.5, 0.6], heat: false }));
  led.position.set(0.24, H / 2 + 0.2, D / 2 + 0.005);
  root.add(led);
  root.userData = { DIM: { w: W, h: H, d: D }, port: [0, H / 2, D / 2 + 0.03] };
  root.scale.setScalar(o.scale ?? 1);
  return root;
}

export function buildCable(o = {}) {
  const root = new THREE.Group();
  const r = o.r ?? 0.04;
  const m = mat({ color: lin(o.color || '#737986'), rough: 0.55, metal: 0, env: 0.2, heat: false });
  const N = o.n ?? 56;
  const geo = cyl(r, 1, 12);
  const segs = [];
  for (let i = 0; i < N; i++) {
    const s = mk(geo, m);
    root.add(s);
    segs.push(s);
  }
  const plug = rslab(0.26, 0.1, 0.34, 0.04, m, 0.02);
  root.add(plug);
  const tip = mk(box(0.16, 0.05, 0.14), mat({ color: lin('#c3c8d2'), rough: 0.25, metal: 1, env: 0.9, heat: false }));
  tip.position.z = 0.22;
  plug.add(tip);
  const Z = new THREE.Vector3(0, 0, 1);
  const d = new THREE.Vector3();
  let path = [[0, 0, 0]];
  const cr = (p, u) => {
    const n = p.length - 1;
    const f = Math.min(1, Math.max(0, u)) * n;
    const i = Math.min(n - 1, Math.floor(f));
    const t = f - i;
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(n, i + 2)];
    const out = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const a = 2 * p1[k];
      const b = p2[k] - p0[k];
      const c = 2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k];
      const e = -p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k];
      out[k] = 0.5 * (a + b * t + c * t * t + e * t * t * t);
    }
    return out;
  };
  root.userData = {
    plug,
    /** Point on the current path at u (0..1), for callouts. */
    point: (u) => cr(path, u),
    /** pts: [[x, y, z], ...] from the charger to the phone; the plug is at the last point. */
    setPath(pts) {
      path = pts;
      for (let i = 0; i < N; i++) {
        const p0 = cr(pts, i / N);
        const p1 = cr(pts, (i + 1) / N);
        const s = segs[i];
        s.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
        d.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
        const l = d.length() || 1e-6;
        s.scale.set(1, 1, l * 1.12);
        s.quaternion.setFromUnitVectors(Z, d.multiplyScalar(1 / l));
      }
      const e = cr(pts, 1);
      const q = cr(pts, 1 - 0.5 / N);
      d.set(e[0] - q[0], e[1] - q[1], e[2] - q[2]).normalize();
      plug.quaternion.setFromUnitVectors(Z, d);
      plug.position.set(e[0] + d.x * 0.1, e[1] + d.y * 0.1, e[2] + d.z * 0.1);
    },
  };
  return root;
}

export function buildTable(o = {}) {
  const root = new THREE.Group();
  const wood = mat({ color: lin('#4a3a31'), rough: 0.55, metal: 0.02, env: 0.25, bump: { k: 160, a: 0.06, axis: 'x' }, heat: false });
  const top = mat({ color: lin('#4d3d34'), rough: 0.62, metal: 0.02, env: 0.18, coat: 0.06, coatRough: 0.4, heat: false });
  const metalM = mat({ color: lin('#aeb4c0'), rough: 0.3, metal: 0.9, env: 0.8, heat: false });
  const W = 2.3;
  const D = 1.7;
  const H = 1.25;
  const body = mk(box(W * 0.92, H - 0.24, D * 0.9), wood);
  body.position.y = 0.14 + (H - 0.24) / 2;
  root.add(body);
  const slab = flat(rslab(W, D, 0.1, 0.07, top, 0.02));
  slab.position.y = H - 0.05;
  root.add(slab);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const l = mk(cyl(0.05, 0.16, 12), metalM);
      l.rotation.x = Math.PI / 2;
      l.position.set(sx * W * 0.4, 0.08, sz * D * 0.38);
      root.add(l);
    }
  const dr = mk(box(W * 0.8, 0.34, 0.03), top);
  dr.position.set(0, H - 0.36, D * 0.45 + 0.012);
  root.add(dr);
  const knob = mk(cyl(0.045, 0.08, 14), metalM);
  knob.position.set(0, H - 0.36, D * 0.45 + 0.06);
  root.add(knob);
  root.userData = { DIM: { w: W, h: H, d: D }, top: H };
  return root;
}

// ------------------------------------------------------------------ water
const WATER = { color: lin('#bfe3ff'), rough: 0.03, metal: 0, env: 1, alpha: 0.14, coat: 1, coatRough: 0.015, fresnel: 1, heat: false };

/**
 * Glass of water. userData: R, H, BASE, level, setLevel(l), update(t, k) with k = bubble activity 0..1.
 * The inner wall sits a hair behind the axis and the outer wall a hair in front, so the renderer
 * paints the far wall first, then the water, then the near wall.
 */
export function buildGlass(o = {}) {
  const root = new THREE.Group();
  const R = o.r ?? 1.08;
  const H = o.h ?? 3.5;
  const WALL = 0.06;
  const BASE = 0.22;
  const glassM = mat({ color: lin('#d3e2ef'), rough: 0.04, metal: 0, env: 0.9, alpha: 0.05, coat: 1, coatRough: 0.02, fresnel: 0.8, heat: false });
  const outer = up(mk(lathe([[0, 0], [R - 0.1, 0], [R, 0.1], [R, H - 0.03]], 64), glassM));
  const inner = up(mk(lathe([[R - WALL, H - 0.03], [R - WALL, BASE]], 64), glassM));
  const capM = mat({ color: lin('#7fa9c4'), rough: 0.3, metal: 0, env: 0.06, alpha: 0.12, fresnel: 0.15, heat: false });
  const cap = up(mk(lathe([[R - WALL, BASE], [0, BASE]], 64), capM));
  cap.position.z = -0.06;
  const rim = up(mk(lathe([[R, H - 0.03], [R - 0.015, H], [R - WALL + 0.015, H], [R - WALL, H - 0.03]], 64), glassM));
  inner.position.z = -0.06;
  outer.position.z = 0.06;
  rim.position.z = 0.08;
  // a thick base reads as glass: a second, denser disc inside the foot
  const foot = up(mk(lathe([[0, 0.01], [R - 0.12, 0.01], [R - 0.1, BASE - 0.02], [0, BASE - 0.02]], 48), capM));
  foot.position.z = -0.03;
  const RW = R - WALL - 0.012;
  const level0 = o.level ?? H * 0.78;
  const waterM = mat({ color: lin(o.sea ? '#2c8f8c' : '#3f9fdc'), rough: 0.05, metal: 0, env: 0.5, alpha: 0.13, coat: 0.7, coatRough: 0.03, fresnel: 0.45, heat: false });
  const water = up(mk(lathe([[0, BASE + 0.004], [RW, BASE + 0.004], [RW, 1]], 64), waterM));
  const surfM = mat({ color: lin(o.sea ? '#8fd9cf' : '#9fd6f7'), rough: 0.03, metal: 0, env: 0.9, alpha: 0.2, coat: 1, coatRough: 0.02, fresnel: 0.9, heat: false });
  const surf = up(mk(cyl(RW, 0.002, 64), surfM));
  surf.position.y = level0;
  surf.position.z = 0.02;
  water.scale.z = level0 - BASE;
  root.add(inner, cap, foot, water, surf, outer, rim);
  for (const m of [inner, cap, foot, water, surf, outer, rim]) {
    m.userData.noReflect = true;
    m.userData.shadow = 0.3;
  }
  // bubbles: small glossy beads that rise from the bottom to the surface
  const bubM = mat({ color: lin('#eaf7ff'), rough: 0.04, metal: 0, env: 0.9, alpha: 0.3, coat: 1, coatRough: 0.02, fresnel: 1, heat: false });
  const rnd = seeded(o.seed ?? 5150);
  const sph = ellipsoid(1, 1, 12, 8);
  const bubbles = [];
  const NB = o.bubbles ?? 16;
  for (let i = 0; i < NB; i++) {
    const r = 0.022 + rnd() * 0.045;
    const b = mk(sph, bubM);
    b.scale.setScalar(r);
    b.userData = { a: rnd() * TAU, d: 0.15 + rnd() * 0.7, sp: 0.35 + rnd() * 0.4, ph: rnd(), r };
    b.userData.noReflect = true;
    b.visible = false;
    root.add(b);
    bubbles.push(b);
  }
  root.userData = {
    R,
    H,
    BASE,
    level: level0,
    bubbles,
    setLevel(l) {
      this.level = l;
      water.scale.z = Math.max(0.01, l - BASE);
      surf.position.y = l;
    },
    update(t, k = 1) {
      for (const b of bubbles) {
        const u = b.userData;
        const f = (((t * u.sp + u.ph) % 1) + 1) % 1;
        b.visible = k > 0.02 && u.ph < k * 1.05;
        const y = BASE + 0.08 + f * (this.level - BASE - 0.16);
        const wob = 0.05 * Math.sin(t * 5 + u.a);
        b.position.set(Math.cos(u.a) * u.d + wob, y, Math.sin(u.a) * u.d * 0.7);
        b.scale.setScalar(u.r * (0.7 + 0.5 * f));
      }
    },
  };
  return root;
}

// ------------------------------------------------------------------ rice
/** Bowl of rice: glazed ceramic bowl, a mound and a few hundred separate grains on top. */
export function buildBowl() {
  const root = new THREE.Group();
  const cer = mat({ color: lin('#6a7180'), rough: 0.3, metal: 0, env: 0.4, coat: 0.7, coatRough: 0.08, heat: false });
  const bowl = up(
    mk(
      lathe(
        [
          [0, 0],
          [0.56, 0],
          [0.64, 0.05],
          [1.12, 0.58],
          [1.28, 0.94],
          [1.32, 1.0],
          [1.26, 1.0],
          [1.14, 0.66],
          [0.52, 0.14],
          [0, 0.12],
        ],
        72,
      ),
      cer,
    ),
  );
  const ringM = mat({ color: lin('#a8683c'), rough: 0.3, metal: 0.95, env: 0.8, heat: false });
  const band = up(mk(lathe([[1.285, 0.93], [1.325, 0.95], [1.335, 0.985], [1.3, 0.99]], 72), ringM));
  const riceM = mat({ color: lin('#a9a598'), rough: 0.85, metal: 0, env: 0.1, bump: { k: 380, a: 0.3 }, heat: false });
  const prof = [
    [1.2, 0.7],
    [1.08, 0.8],
    [0.78, 0.89],
    [0.4, 0.945],
    [0, 0.96],
  ];
  const mound = up(mk(lathe(prof, 56), riceM));
  root.add(bowl, band, mound);
  const height = (r) => {
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i];
      const b = prof[i + 1];
      if (r <= a[0] && r >= b[0]) return lerp(a[1], b[1], (a[0] - r) / (a[0] - b[0] || 1));
    }
    return prof[0][1];
  };
  const grainM = mat({ color: lin('#cfcab9'), rough: 0.5, metal: 0, env: 0.22, heat: false });
  const g = ellipsoid(0.021, 0.05, 8, 6);
  const rnd = seeded(8128);
  const list = [];
  for (let i = 0; i < 300; i++) {
    const r = Math.sqrt(rnd()) * 1.16;
    const a = rnd() * TAU;
    list.push([g, M4(Math.cos(a) * r, height(r) + 0.008 + rnd() * 0.012, Math.sin(a) * r, rnd() * TAU, rnd() * TAU, rnd() * TAU, 0.9 + rnd() * 0.35)]);
  }
  const grains = mk(merged(list), grainM);
  root.add(grains);
  root.userData = { DIM: { w: 2.64, h: 1.0, d: 2.64 }, top: 0.96, rim: 1.0 };
  return root;
}

// ------------------------------------------------------------------ hair dryer
/** Hair dryer pointing along +z; userData.nozzle is the mouth. Rotate the group to aim it. */
export function buildDryer() {
  const root = new THREE.Group();
  const body = mat({ color: lin('#3b404d'), rough: 0.36, metal: 0.1, env: 0.4, coat: 0.55, coatRough: 0.1, heat: false });
  const accent = mat({ color: lin('#a8683c'), rough: 0.3, metal: 0.95, env: 0.8, heat: false });
  const dark = mat({ color: lin('#0a0b0f'), rough: 0.65, env: 0.08, heat: false });
  const barrel = mk(
    lathe(
      [
        [0, -0.62],
        [0.2, -0.62],
        [0.3, -0.5],
        [0.32, -0.2],
        [0.32, 0.3],
        [0.27, 0.52],
        [0.21, 0.66],
      ],
      44,
    ),
    body,
  );
  const throat = mk(
    lathe(
      [
        [0.21, 0.66],
        [0.185, 0.66],
        [0.185, 0.46],
        [0, 0.46],
      ],
      44,
    ),
    dark,
  );
  const lip = mk(ring(0.225, 0.185, 0.6, 0.68, 44), accent);
  const rear = mk(lathe([[0, -0.625], [0.2, -0.625], [0.22, -0.6], [0, -0.6]], 44), dark);
  const vent = mk(ring(0.26, 0.2, -0.6, -0.56, 44), accent);
  const handle = rslab(0.24, 1.02, 0.28, 0.1, body, 0.04);
  handle.position.set(0, -0.74, -0.26);
  handle.rotation.x = 0.2;
  const sw = mk(box(0.03, 0.2, 0.07), accent);
  sw.position.set(0.125, -0.56, -0.23);
  const cord = mk(cyl(0.035, 0.5, 10), dark);
  cord.position.set(0, -1.44, -0.4);
  cord.rotation.x = Math.PI / 2 - 0.3;
  root.add(barrel, throat, lip, rear, vent, handle, sw, cord);
  root.userData = { nozzle: [0, 0, 0.72], back: [0, 0, -0.7], DIM: { w: 0.64, h: 1.9, d: 1.36 } };
  return root;
}

// ------------------------------------------------------------------ desk fan
/** Desk fan facing +z; userData.spin(a) turns the blades, userData.mouth is the centre of the grille. */
export function buildFan() {
  const root = new THREE.Group();
  const metal = mat({ color: lin('#8d93a0'), rough: 0.3, metal: 0.9, env: 0.8, heat: false });
  const dark = mat({ color: lin('#2a2e39'), rough: 0.45, metal: 0.1, env: 0.3, coat: 0.3, coatRough: 0.2, heat: false });
  const bladeM = mat({ color: lin('#566178'), rough: 0.32, metal: 0.2, env: 0.45, coat: 0.4, coatRough: 0.1, heat: false, double: true });
  const base = up(
    mk(
      lathe(
        [
          [0, 0],
          [0.56, 0],
          [0.6, 0.04],
          [0.56, 0.1],
          [0.12, 0.14],
          [0, 0.14],
        ],
        44,
      ),
      dark,
    ),
  );
  const stand = up(mk(cyl(0.05, 0.98, 16), metal));
  stand.position.y = 0.14 + 0.49;
  const head = new THREE.Group();
  head.position.set(0, 1.5, 0);
  root.add(base, stand, head);
  const motor = mk(
    lathe(
      [
        [0, -0.44],
        [0.14, -0.44],
        [0.19, -0.36],
        [0.19, -0.08],
        [0.12, -0.02],
        [0, -0.02],
      ],
      32,
    ),
    dark,
  );
  const R = 0.68;
  head.add(motor);
  head.add(mk(ring(R + 0.035, R, -0.03, 0.12, 64), metal));
  for (const r of [0.22, 0.36, 0.5]) head.add(mk(ring(r + 0.012, r, 0.085, 0.105, 56), metal));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const sp = mk(box(0.014, R, 0.014), metal);
    sp.position.set((Math.sin(a) * R) / 2, (Math.cos(a) * R) / 2, 0.1);
    sp.rotation.z = -a;
    head.add(sp);
  }
  const rotor = new THREE.Group();
  rotor.position.z = 0.02;
  head.add(rotor);
  const sph = ellipsoid(1, 1, 16, 8);
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Group();
    b.rotation.z = (i * TAU) / 5;
    const m = mk(sph, bladeM);
    m.scale.set(0.1, 0.25, 0.012);
    m.position.set(0, 0.35, 0);
    m.rotation.y = 0.5;
    b.add(m);
    rotor.add(b);
  }
  rotor.add(mk(cyl(0.11, 0.09, 28), metal));
  root.userData = {
    rotor,
    head,
    R,
    mouth: [0, 1.5, 0.14],
    spin(a) {
      rotor.rotation.z = a;
    },
  };
  return root;
}

// ------------------------------------------------------------------ cloth and case
/** Microfibre cloth: a soft woven slab facing +z. */
export function buildCloth() {
  const c = cv(256, 256, (g, w, h) => {
    g.fillStyle = '#56698a';
    g.fillRect(0, 0, w, h);
    const rnd = seeded(77);
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const v = ((x + y) & 2 ? 1 : -1) * (6 + rnd() * 10);
        g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 255})` : `rgba(0,0,0,${-v / 255})`;
        g.fillRect(x, y, 2, 2);
      }
    }
    g.strokeStyle = 'rgba(210,222,240,0.5)';
    g.lineWidth = 2;
    g.setLineDash([7, 6]);
    g.strokeRect(12, 12, w - 24, h - 24);
  });
  const m = mat({ tex: tex(c), rough: 0.95, metal: 0, env: 0.06, bump: { k: 700, a: 0.14 }, heat: false, double: true });
  const root = rslab(1.05, 0.95, 0.035, 0.07, m, 0.012);
  root.userData = { DIM: { w: 1.05, h: 0.95, d: 0.035 } };
  return root;
}

/** Phone case in the phone's own frame: a shell around the back and the sides, open at the screen. */
export function buildCase(DIM, AT) {
  const root = new THREE.Group();
  const m = mat({ color: lin('#3b4759'), rough: 0.85, metal: 0, env: 0.1, bump: { k: 900, a: 0.05 }, heat: false });
  const W = DIM.w + 0.1;
  const H = DIM.h + 0.1;
  const R = DIM.r + 0.05;
  const wall = mk(extrude(rrPath(W, H, R, 8), 0.17, { holes: [rrPath(W - 0.07, H - 0.07, R - 0.035, 8)] }), m);
  wall.position.z = -0.11;
  const back = mk(extrude(rrPath(W, H, R, 8), 0.03, { holes: [rrPath(0.56, 0.56, 0.15, 8, AT.cam[0], AT.cam[1])] }), m);
  back.position.z = -0.14;
  root.add(wall, back);
  root.userData = { DIM: { w: W, h: H, d: 0.2 } };
  return root;
}

// ------------------------------------------------------------------ circuit board close-up
function pcbTexture(w, h, gapPx, rightEndPx) {
  return cv(w, h, (g) => {
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0f4037');
    bg.addColorStop(1, '#0a2c28');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const rnd = seeded(4099);
    // copper under the solder mask: bundles of parallel traces with 45 degree bends
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (let b = 0; b < 26; b++) {
      const n = 3 + Math.floor(rnd() * 5);
      let x = rnd() * w;
      let y = rnd() * h;
      const horiz = rnd() > 0.5;
      const len = 120 + rnd() * 420;
      const pitch = 11;
      for (let i = 0; i < n; i++) {
        g.strokeStyle = `rgba(34,112,94,${0.55 + rnd() * 0.3})`;
        g.lineWidth = 4;
        g.beginPath();
        const o = (i - n / 2) * pitch;
        const k = 26 + rnd() * 40;
        if (horiz) {
          g.moveTo(x, y + o);
          g.lineTo(x + len * 0.5, y + o);
          g.lineTo(x + len * 0.5 + k, y + o + k);
          g.lineTo(x + len, y + o + k);
        } else {
          g.moveTo(x + o, y);
          g.lineTo(x + o, y + len * 0.5);
          g.lineTo(x + o + k, y + len * 0.5 + k);
          g.lineTo(x + o + k, y + len);
        }
        g.stroke();
      }
    }
    // vias and pads
    for (let i = 0; i < 150; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      g.fillStyle = '#c9a24a';
      g.beginPath();
      g.arc(x, y, 3.2, 0, TAU);
      g.fill();
      g.fillStyle = '#08201d';
      g.beginPath();
      g.arc(x, y, 1.3, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 14; i++) {
      const x = rnd() * w * 0.9;
      const y = rnd() * h * 0.9;
      g.fillStyle = '#c9a24a';
      for (let k = 0; k < 6; k++) g.fillRect(x + k * 13, y, 7, 13);
    }
    // the two exposed traces that meet at the gap
    const cy = h * 0.56;
    for (const sx of [-1, 1]) {
      const x0 = w / 2 + sx * gapPx;
      const x1 = sx < 0 ? w * 0.06 : rightEndPx;
      g.strokeStyle = '#b9773a';
      g.lineWidth = 26;
      g.beginPath();
      g.moveTo(x0, cy);
      g.lineTo(x1, cy);
      g.stroke();
      g.strokeStyle = 'rgba(255,214,160,0.5)';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x0 + sx * 6, cy - 6);
      g.lineTo(x1, cy - 6);
      g.stroke();
    }
    // silkscreen
    g.fillStyle = 'rgba(232,240,236,0.78)';
    g.font = '700 15px monospace';
    const marks = ['U1', 'U7', 'C12', 'R7', 'L3', 'J4', 'TP2', 'Q9', 'C31', 'R18', 'U12', 'D2'];
    marks.forEach((m, i) => g.fillText(m, 30 + ((i * 173) % (w - 120)), 34 + ((i * 97) % (h - 60))));
    g.strokeStyle = 'rgba(232,240,236,0.5)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) g.strokeRect(40 + rnd() * (w - 200), 40 + rnd() * (h - 150), 50 + rnd() * 90, 36 + rnd() * 70);
  });
}

/**
 * Close-up of a circuit board standing upright (facing +z). Two copper traces stop short of each other
 * at the centre; a water bead can bridge them, dry into mineral specks, and the copper can corrode.
 * userData: gap (world-local point), path (points along the traces through the gap), victim (chip that
 * the short damages), setWater(k), setMinerals(k), setCorrosion(k), setDamage(k).
 */
export function buildBoard() {
  const root = new THREE.Group();
  const W = 3.3;
  const H = 2.0;
  const T = 0.08;
  const GAP = 0.13;
  const YG = -0.12;
  const ZT = T / 2;
  const RX = 0.62; // the right trace ends at the chip
  const board = mk(extrude(rrPath(W, H, 0.06, 6), T, { z0: -T / 2 }), mat({ tex: tex(pcbTexture(1024, 620, (GAP / W) * 1024, (0.5 + (RX + 0.14) / W) * 1024)), rough: 0.42, env: 0.3, coat: 0.45, coatRough: 0.12, heat: false }));
  root.add(board);
  const can = mat({ color: lin('#7d8492'), rough: 0.45, metal: 0.8, env: 0.55, heat: false });
  const ic = mat({ color: lin('#15171d'), rough: 0.42, env: 0.3, coat: 0.3, heat: false });
  const tan = mat({ color: lin('#b08a5a'), rough: 0.5, env: 0.3, heat: false });
  const blk = mat({ color: lin('#1b1d24'), rough: 0.5, env: 0.3, heat: false });
  const gold = mat({ color: lin('#d9a441'), rough: 0.3, metal: 1, env: 0.9, heat: false });
  const part = (g, m, x, y, z) => {
    const o = mk(g, m);
    o.position.set(x, y, z);
    o.userData.noShadow = true;
    root.add(o);
    return o;
  };
  part(box(0.92, 0.7, 0.09), can, -1.02, 0.52, ZT + 0.045);
  part(box(0.5, 0.5, 0.06), ic, 0.1, 0.6, ZT + 0.03);
  part(box(0.34, 0.24, 0.05), ic, 0.95, 0.62, ZT + 0.025);
  part(box(0.22, 0.22, 0.05), ic, 1.38, 0.62, ZT + 0.025);
  const rnd = seeded(31337);
  for (let i = 0; i < 30; i++) {
    const x = -1.5 + rnd() * 3.0;
    const y = 0.2 + rnd() * 0.7;
    if (Math.abs(x + 1.02) < 0.56 && Math.abs(y - 0.52) < 0.44) continue;
    if (Math.abs(x - 0.1) < 0.32 && Math.abs(y - 0.6) < 0.32) continue;
    if (Math.abs(x - 0.95) < 0.24 && Math.abs(y - 0.62) < 0.2) continue;
    if (Math.abs(x - 1.38) < 0.18 && Math.abs(y - 0.62) < 0.18) continue;
    part(box(rnd() > 0.5 ? 0.07 : 0.045, 0.034, 0.03), rnd() > 0.5 ? tan : blk, x, y, ZT + 0.015);
  }
  for (const x of [-1.25, -0.72, 0.72, 1.3]) {
    part(box(0.32, 0.09, 0.06), blk, x, -0.82, ZT + 0.03);
    part(box(0.26, 0.02, 0.012), gold, x, -0.82, ZT + 0.066);
  }
  // the two traces: short copper segments, so the copper can turn from the gap outwards
  const CU = [0.62, 0.26, 0.07];
  const BAD = [0.1, 0.16, 0.12];
  const segs = [];
  const trace = (sx, x0, x1, n) => {
    const sl = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const xc = x0 + sl * (i + 0.5);
      const m = mat({ color: CU.slice(), rough: 0.3, metal: 1, env: 0.85, heat: false });
      const sg = part(box(sl * 0.995, 0.062, 0.014), m, sx * xc, YG, ZT + 0.007);
      sg.userData = { th: (xc - GAP) / 1.2 };
      segs.push(sg);
    }
  };
  trace(-1, GAP, 1.32, 8);
  trace(1, GAP, RX, 4);
  // the chip the short circuit damages
  const victimM = mat({ color: lin('#15171d'), rough: 0.42, env: 0.3, coat: 0.3, emissive: [0, 0, 0], heat: false });
  const CX = RX + 0.14;
  const victim = part(box(0.26, 0.2, 0.05), victimM, CX, YG, ZT + 0.025);
  part(box(0.03, 0.062, 0.014), gold, RX - 0.005, YG, ZT + 0.007);
  for (let i = 0; i < 4; i++)
    for (const sy of [-1, 1]) part(box(0.024, 0.04, 0.01), gold, CX - 0.09 + i * 0.06, YG + sy * 0.115, ZT + 0.005);
  // water bead, mineral specks and corrosion
  const waterM = mat({ ...WATER, color: lin('#9fd4ff'), alpha: 0.2 });
  const bead = mk(dome(1, 0, 0.42, 40, 10), waterM);
  bead.position.set(0, YG, ZT + 0.014);
  bead.userData.noReflect = true;
  root.add(bead);
  const minM = mat({ color: lin('#d9dde2'), rough: 0.8, metal: 0, env: 0.15, heat: false });
  const badM = [mat({ color: lin('#5aa886'), rough: 0.9, metal: 0, env: 0.1, heat: false }), mat({ color: lin('#6a4a2c'), rough: 0.9, metal: 0, env: 0.1, heat: false }), mat({ color: lin('#1d2b25'), rough: 0.95, metal: 0, env: 0.05, heat: false })];
  const dot = dome(1, 0, 0.7, 10, 4);
  const minerals = [];
  const crust = [];
  for (let i = 0; i < 26; i++) {
    const m = mk(dot, minM);
    const sx = rnd() > 0.5 ? 1 : -1;
    const x = sx * (GAP * 0.2 + rnd() * (sx > 0 ? 0.4 : 0.44));
    const y = YG + (rnd() - 0.5) * 0.3;
    m.position.set(x, y, ZT + 0.014);
    m.userData = { r: 0.008 + rnd() * 0.014, th: rnd() };
    m.userData.noShadow = true;
    m.visible = false;
    root.add(m);
    minerals.push(m);
  }
  for (let i = 0; i < 46; i++) {
    const m = mk(dot, badM[i % 3]);
    const sx = i % 2 ? 1 : -1;
    const x = sx * (GAP + 0.02 + rnd() * (sx > 0 ? RX - GAP - 0.05 : 1.16));
    const y = YG + (rnd() - 0.5) * 0.085;
    m.position.set(x, y, ZT + 0.014);
    m.userData = { r: 0.014 + rnd() * 0.03, th: (Math.abs(x) - GAP) / 1.2 + rnd() * 0.1 };
    m.userData.noShadow = true;
    m.visible = false;
    root.add(m);
    crust.push(m);
  }
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  root.userData = {
    DIM: { w: W, h: H, d: T },
    YG,
    GAP,
    RX,
    CX,
    ZT,
    beadR: 0.34,
    path: [[-1.32, YG, ZT + 0.03], [0, YG, ZT + 0.03], [RX, YG, ZT + 0.03]],
    victim: [CX, YG, ZT + 0.06],
    setWater(k) {
      const kk = clamp01(k);
      bead.visible = kk > 0.01;
      bead.scale.set(0.02 + 0.34 * kk, 0.02 + 0.3 * kk, 0.03 + 0.2 * kk);
    },
    setMinerals(k) {
      for (const m of minerals) {
        const a = smooth((k * 1.4 - m.userData.th) / 0.4);
        m.visible = a > 0.01;
        m.scale.setScalar(m.userData.r * a);
      }
    },
    setCorrosion(k) {
      for (const sg of segs) {
        const a = smooth((k * 1.15 - sg.userData.th) / 0.2);
        sg.material.color = [lerp(CU[0], BAD[0], a), lerp(CU[1], BAD[1], a), lerp(CU[2], BAD[2], a)];
        sg.material.metal = 1 - 0.85 * a;
        sg.material.rough = 0.3 + 0.6 * a;
      }
      for (const m of crust) {
        const a = smooth((k * 1.3 - m.userData.th) / 0.22);
        m.visible = a > 0.01;
        m.scale.setScalar(m.userData.r * a);
      }
    },
    setDamage(k) {
      victimM.emissive = [0.5 * k, 0.045 * k, 0.03 * k];
      victimM.color = [lerp(0.007, 0.09, k), lerp(0.008, 0.012, k), lerp(0.012, 0.014, k)];
    },
  };
  root.userData.setWater(0);
  return root;
}

// geometry helpers shared with models.js
export { rslab, flat, up };
