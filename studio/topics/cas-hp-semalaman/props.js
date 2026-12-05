// Props for "Kenapa HP Tidak Boleh Dicharge Semalaman?": wall charger, cable, bedside table, bed with a
// pillow and a cut-away battery cell whose lithium ions shuttle between the electrodes.
// Local frame: x right, y up, +z towards the viewer. Every material is plain; no image files are loaded.
import { THREE, slabParts, box, cyl, lathe, mat, lin } from '../../web/engine/pro3d.js';

const mk = (g, m) => new THREE.Mesh(g, m);
const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (x) => {
  const t = x < 0 ? 0 : x > 1 ? 1 : x;
  return t * t * (3 - 2 * t);
};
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

/** Wall charger: rounded white block, two round pins towards -z, USB port on the +z face. */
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

/** Cable laid along a Catmull-Rom spline through control points; a plug sits at the last point. */
export function buildCable(o = {}) {
  const root = new THREE.Group();
  const r = o.r ?? 0.04;
  const m = mat({ color: lin(o.color || '#737986'), rough: 0.55, metal: 0, env: 0.2, heat: false });
  const N = o.n ?? 64;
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

/** Bedside table: a drawer unit on short legs; userData.top is the height of the surface. */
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

/** Bed with a headboard, mattress, a pillow (own group, can be lifted) and a blanket. */
export function buildBed(o = {}) {
  const root = new THREE.Group();
  const wood = mat({ color: lin('#3a2e2a'), rough: 0.6, metal: 0.02, env: 0.2, heat: false });
  const sheet = mat({ color: lin('#3b3b42'), rough: 0.9, metal: 0, env: 0.08, bump: { k: 500, a: 0.05 }, heat: false });
  const pillowM = mat({ color: lin('#66666e'), rough: 0.92, metal: 0, env: 0.08, bump: { k: 420, a: 0.06 }, heat: false });
  const blanketM = mat({ color: lin('#2b2c38'), rough: 0.92, metal: 0, env: 0.1, bump: { k: 300, a: 0.09 }, heat: false });
  const panelM = mat({ color: lin('#2c2422'), rough: 0.75, metal: 0.02, env: 0.12, bump: { k: 380, a: 0.05 }, heat: false });
  const W = 3.8;
  const L = 5.0;
  const TOP = 1.06; // mattress top
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const l = mk(box(0.2, 0.16, 0.2), wood);
      l.position.set(sx * (W / 2 - 0.2), 0.08, sz * (L / 2 - 0.2));
      root.add(l);
    }
  const base = mk(box(W, 0.4, L), wood);
  base.position.y = 0.36;
  root.add(base);
  const head = mk(box(W + 0.1, 2.1, 0.24), wood);
  head.position.set(0, 1.15, -L / 2 - 0.1);
  root.add(head);
  // upholstered inset on the headboard
  const inset = mk(box(W - 0.5, 1.3, 0.04), panelM);
  inset.position.set(0, 1.45, -L / 2 + 0.03);
  root.add(inset);
  const mat1 = flat(rslab(W - 0.2, L - 0.2, 0.5, 0.22, sheet, 0.12));
  mat1.position.y = TOP - 0.25;
  root.add(mat1);
  const pillow = new THREE.Group();
  pillow.add(flat(rslab(2.6, 1.4, 0.4, 0.36, pillowM, 0.16)));
  const pillowPos = [0, TOP + 0.2, -L / 2 + 0.95];
  pillow.position.set(...pillowPos);
  root.add(pillow);
  const bl = flat(rslab(W + 0.06, 0.9, 0.2, 0.16, blanketM, 0.08));
  bl.position.set(0, TOP + 0.1, 2.6);
  root.add(bl);
  const fold = flat(rslab(W + 0.08, 0.6, 0.26, 0.12, sheet, 0.08));
  fold.position.set(0, TOP + 0.17, 1.9);
  root.add(fold);
  root.userData = { DIM: { w: W, h: 2.2, d: L }, pillow, pillowPos, top: TOP, W, L };
  return root;
}

/**
 * Cut-away battery cell: a machined tray with a copper anode collector (left) carrying graphite layers,
 * a porous separator and an aluminium cathode collector (right) carrying oxide layers, all in a faintly
 * tinted electrolyte; the lithium ions are small spheres that shuttle between the two electrodes.
 * userData.update(t, soc, stress): soc 0..1 = share of the ions stored at the anode, stress 0..1 = heat.
 */
export function buildCell(o = {}) {
  const root = new THREE.Group();
  const W = 3.6;
  const H = 1.8;
  const D = 1.1;
  const T = 0.09;
  const caseM = mat({ color: lin('#262c3c'), rough: 0.36, metal: 0.8, env: 0.55, heat: false });
  const rimM = mat({ color: lin('#596275'), rough: 0.28, metal: 0.9, env: 0.7, heat: false });
  const graphiteM = mat({ color: lin('#3a3f4b'), rough: 0.5, metal: 0.55, env: 0.35, bump: { k: 300, a: 0.08 }, heat: false });
  const copperM = mat({ color: lin('#b06a3a'), rough: 0.34, metal: 1, env: 0.8, heat: false });
  const aluM = mat({ color: lin('#b9bec9'), rough: 0.3, metal: 1, env: 0.85, heat: false });
  const cathodeM = mat({ color: lin('#5848c2'), rough: 0.46, metal: 0.45, env: 0.45, bump: { k: 300, a: 0.07 }, heat: false });
  const sepM = mat({ color: lin('#c3c9d6'), rough: 0.8, metal: 0, env: 0.16, bump: { k: 520, a: 0.12 }, heat: false });
  const tabM = mat({ color: lin('#8f96a4'), rough: 0.32, metal: 1, env: 0.7, heat: false });
  const ionM = mat({ color: lin('#f5c518'), rough: 0.3, metal: 0.2, env: 0.5, emissive: [0.42, 0.28, 0.03], heat: false });
  const fluidM = mat({ color: lin('#9fd8d0'), rough: 0.2, metal: 0, env: 0.15, alpha: 0.032, coat: 0.22, coatRough: 0.08, heat: false });
  const floor = mk(box(W, T, D), caseM);
  floor.position.y = T / 2;
  const back = mk(box(W, H, T), caseM);
  back.position.set(0, H / 2, -D / 2 + T / 2);
  const lw = mk(box(T, H, D), caseM);
  lw.position.set(-W / 2 + T / 2, H / 2, 0);
  const rw = mk(box(T, H, D), caseM);
  rw.position.set(W / 2 - T / 2, H / 2, 0);
  root.add(floor, back, lw, rw);
  // machined rim along the top of the walls and a low front lip: the tray reads as a cut-away
  const lip = mk(box(W, 0.2, T), caseM);
  lip.position.set(0, 0.1, D / 2 - T / 2);
  const rimB = mk(box(W + 0.03, 0.05, T + 0.05), rimM);
  rimB.position.set(0, H + 0.025, -D / 2 + T / 2);
  root.add(lip, rimB);
  for (const sx of [-1, 1]) {
    const r = mk(box(T + 0.05, 0.05, D + 0.03), rimM);
    r.position.set(sx * (W / 2 - T / 2), H + 0.025, 0);
    root.add(r);
  }
  const XA = -1.3;
  const XC = 1.3;
  const EH = 1.3;
  const EY = T + 0.08 + EH / 2;
  // current collectors with their electrode layers
  const cu = mk(box(0.03, EH, 0.8), copperM);
  cu.position.set(XA - 0.14, EY, 0);
  const al = mk(box(0.03, EH, 0.8), aluM);
  al.position.set(XC + 0.14, EY, 0);
  root.add(cu, al);
  const anode = new THREE.Group();
  const cathode = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const g = mk(box(0.034, EH - 0.03 - (i % 2) * 0.03, 0.78), graphiteM);
    g.position.set(XA - 0.085 + i * 0.052, EY, 0);
    anode.add(g);
    const c = mk(box(0.034, EH - 0.03 - (i % 2) * 0.03, 0.78), cathodeM);
    c.position.set(XC + 0.085 - i * 0.052, EY, 0);
    cathode.add(c);
  }
  anode.position.set(0, 0, 0);
  cathode.position.set(0, 0, 0);
  root.add(anode, cathode);
  const sep = mk(box(0.03, EH + 0.06, 0.86), sepM);
  sep.position.set(0, EY, 0);
  root.add(sep);
  // electrolyte: a faint tinted volume with a glossy front
  const fluid = mk(box(W - T * 2 - 0.01, H - T - 0.03, D - T * 2 - 0.01), fluidM);
  fluid.position.set(0, T + (H - T) / 2, 0);
  fluid.userData.noShadow = true;
  fluid.userData.noReflect = true;
  root.add(fluid);
  for (const x of [XA, XC]) {
    const tb = mk(box(0.34, 0.06, 0.26), tabM);
    tb.position.set(x + (x < 0 ? -0.14 : 0.14), H + 0.08, 0);
    root.add(tb);
  }
  const R = 0.066;
  const sph = lathe(
    Array.from({ length: 15 }, (_, i) => {
      const a = -Math.PI / 2 + (i / 14) * Math.PI;
      return [R * Math.cos(a), R * Math.sin(a)];
    }),
    24,
  );
  const N = 18;
  const ions = [];
  // three columns by six rows, staggered in depth: every ion reads as its own sphere from the front
  const slots = (x0, dx) => {
    const out = [];
    for (let c = 0; c < 3; c++) for (let r = 0; r < 6; r++) out.push([x0 + c * dx, T + 0.2 + r * 0.2, (r + c) % 2 ? 0.13 : -0.13]);
    return out;
  };
  const sA = slots(XA + 0.3, 0.2);
  const sC = slots(XC - 0.3, -0.2);
  // scattered departure order, so the ions do not leave row by row
  const order = [...Array(N).keys()].sort((a, b) => ((a * 7919) % 97) - ((b * 7919) % 97));
  order.forEach((idx, rank) => {
    const m = mk(sph, ionM);
    m.userData = { a: sA[idx], c: sC[idx], th: (rank + 0.5) / N, ph: idx * 1.7 };
    root.add(m);
    ions.push(m);
  });
  root.userData = {
    DIM: { w: W, h: H, d: D },
    XA,
    XC,
    EY,
    EH,
    ions,
    update(t, soc, stress = 0) {
      for (const m of ions) {
        const u = m.userData;
        const f = smooth((soc - (u.th - 0.07)) / 0.14);
        const hop = Math.sin(f * Math.PI) * 0.3;
        const j = 0.012 + 0.03 * stress;
        m.position.set(lerp(u.c[0], u.a[0], f) + j * Math.sin(t * 9 + u.ph), lerp(u.c[1], u.a[1], f) + hop + j * Math.cos(t * 7.3 + u.ph * 1.3), u.a[2] + 0.5 * j * Math.sin(t * 5.1 + u.ph));
      }
      const e = 0.85 + 0.1 * Math.sin(t * 3.2) + 0.25 * stress;
      // heat shows as a dull red in the anode layers and as a hotter orange in the ions
      graphiteM.emissive = [0.2 * stress, 0.03 * stress, 0.012 * stress];
      ionM.emissive = [lerp(0.42, 1.1, stress) * e, lerp(0.28, 0.2, stress) * e, lerp(0.03, 0.06, stress) * e];
    },
  };
  return root;
}
