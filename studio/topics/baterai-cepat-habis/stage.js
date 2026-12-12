// stage.js — the props of the living-room table of "Baterai HP Cepat Habis: 7 Cara Menghematnya":
// the walnut dock, the sofa with its cushions, the plaster wall, the lamp, the plant, the battery,
// the seven tokens, the glass cloche, the cup, the charger, the app tiles, the signal mast, the
// calendar, the new battery box, the bar blocks, the toggle switches, the sync tokens, the pillow,
// the dial gauge, the service case and the update arrow. Everything is built in code; no image files.
// Local frame: x right, y up, +z towards the viewer; y = 0 is the table top.
import { THREE, box, lathe, quad, cyl, dome, ring, extrude, mat, tex, lin, slabParts } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { rslab, flat, up } from './props.js';
import { DIM } from './models.js';
import { TAU, mk, mkCanvas, cv, seeded, merged, M4, seg, brushedGrain } from './geo.js';

/** Materials whose colour follows the time of day (the sofa and the wall). */
export const NIGHT_MATS = [];
let GRAIN = null;
const grain = () => GRAIN || (GRAIN = brushedGrain(512, 47, false, 1.5));
/** Brushed aluminium. */
export const alu = (o = {}) => mat({ color: lin('#a7adb6'), rough: 0.36, metal: 1, env: 0.75, aniso: 0.7, brush: 'u', nrm: grain(), nrmK: 0.2, nrmScale: 2, ...o });
/** Brushed brass. */
export const brass = (o = {}) => mat({ color: lin('#c7a25a'), rough: 0.3, metal: 1, env: 0.8, aniso: 0.5, brush: 'u', nrm: grain(), nrmK: 0.15, nrmScale: 2, ...o });
/** Moulded plastic / rubber. */
export const plastic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.6, env: 0.12, ...o });
/** Cardboard and paper: matte, no reflections. */
export const paper = (hex, o = {}) => mat({ color: lin(hex), rough: 0.84, env: 0.04, ...o });
/** Wood. */
export const wood = (hex = '#6a4a35', o = {}) => mat({ color: lin(hex), rough: 0.5, env: 0.14, bump: { k: 160, a: 0.05, axis: 'x' }, ...o });
/** Upholstery. */
export const fabric = (hex, o = {}) => mat({ color: lin(hex), rough: 0.96, env: 0.02, bump: { k: 260, a: 0.09, axis: 'y' }, ...o });
/** Glazed ceramic. */
export const ceramic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.32, env: 0.3, coat: 0.4, coatRough: 0.08, ...o });
/** Clear glass. */
export const glass = (o = {}) => mat({ color: lin('#dfeaf0'), rough: 0.03, env: 1, alpha: 0.08, coat: 1, coatRough: 0.02, fresnel: 0.9, double: true, ...o });

/** Non-indexed geometry from a (ni + 1) x (nj + 1) grid of { p, n, uv }; every triangle faces along its normals. */
export function gridGeo(P, ni, nj) {
  const pos = [];
  const nor = [];
  const uv = [];
  const at = (i, j) => P[j * (ni + 1) + i];
  const put = (v) => {
    pos.push(v.p[0], v.p[1], v.p[2]);
    nor.push(v.n[0], v.n[1], v.n[2]);
    uv.push(v.uv[0], v.uv[1]);
  };
  for (let j = 0; j < nj; j++)
    for (let i = 0; i < ni; i++) {
      const a = at(i, j);
      const b = at(i + 1, j);
      const c = at(i + 1, j + 1);
      const d = at(i, j + 1);
      for (const [x, y, z] of [
        [a, b, c],
        [a, c, d],
      ]) {
        const ux = y.p[0] - x.p[0];
        const uy = y.p[1] - x.p[1];
        const uz = y.p[2] - x.p[2];
        const vx = z.p[0] - x.p[0];
        const vy = z.p[1] - x.p[1];
        const vz = z.p[2] - x.p[2];
        const nx = uy * vz - uz * vy;
        const ny = uz * vx - ux * vz;
        const nz = ux * vy - uy * vx;
        if (nx * x.n[0] + ny * x.n[1] + nz * x.n[2] >= 0) {
          put(x);
          put(y);
          put(z);
        } else {
          put(x);
          put(z);
          put(y);
        }
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

/**
 * Soft cushion: a superellipsoid (e = 0.3 boxy .. 1 round); the half with x >= 0, open towards -x
 * (o.full closes it into a whole cushion). o.xf places it (THREE.Matrix4) and o.uvf maps a point in
 * its final place to a texture coordinate.
 */
export function cushionGeo(w, h, d, o = {}) {
  const { e = 0.4, nu = 32, nv = 16, xf = null, uvf = null } = o;
  const a = w / 2;
  const b = h / 2;
  const c = d / 2;
  const sp = (v) => Math.sign(v) * Math.pow(Math.abs(v), e);
  const pt = (i, j) => {
    const u = -Math.PI / 2 + (i / nu) * (o.full ? Math.PI * 2 : Math.PI);
    const v = -Math.PI / 2 + (j / nv) * Math.PI;
    const cv = sp(Math.cos(v));
    return [a * cv * sp(Math.cos(u)), b * sp(Math.sin(v)), c * cv * sp(Math.sin(u))];
  };
  const v3 = new THREE.Vector3();
  const P = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      let p = pt(i, j);
      let n;
      if (j === 0) n = [0, -1, 0];
      else if (j === nv) n = [0, 1, 0];
      else {
        const du = pt(Math.min(nu, i + 1), j);
        const du0 = pt(Math.max(0, i - 1), j);
        const dv = pt(i, j + 1);
        const dv0 = pt(i, j - 1);
        const U = [du[0] - du0[0], du[1] - du0[1], du[2] - du0[2]];
        const V = [dv[0] - dv0[0], dv[1] - dv0[1], dv[2] - dv0[2]];
        n = [V[1] * U[2] - V[2] * U[1], V[2] * U[0] - V[0] * U[2], V[0] * U[1] - V[1] * U[0]];
        const l = Math.hypot(n[0], n[1], n[2]) || 1;
        n = [n[0] / l, n[1] / l, n[2] / l];
      }
      if (xf) {
        p = v3.set(p[0], p[1], p[2]).applyMatrix4(xf).toArray();
        n = v3.set(n[0], n[1], n[2]).transformDirection(xf).toArray();
      }
      P.push({ p, n, uv: uvf ? uvf(p) : [p[0] / w + 0.5, 0.5 - p[1] / h] });
    }
  return gridGeo(P, nu, nv);
}

/**
 * The light of a window that falls into the room: the panes of a grid, drawn soft. map(a, b) turns
 * the window's own coordinates (a across, b up) into canvas pixels. o: cols, rows, gap, alpha,
 * color, op (composite operation), S (softness in canvas pixels).
 */
export function windowLight(g, w, h, map, o = {}) {
  const S = o.S || 8;
  const c = mkCanvas(Math.ceil(w / S), Math.ceil(h / S));
  const s = c.getContext('2d');
  s.fillStyle = o.color || '#ffffff';
  const cols = o.cols || 3;
  const rows = o.rows || 3;
  const gap = o.gap ?? 0.04;
  const ga = (gap * (o.a1 ?? 1)) / cols;
  const gb = (gap * (o.b1 ?? 1)) / rows;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const pa = (i / cols) * (o.a1 ?? 1) + ga / 2;
      const pb = ((i + 1) / cols) * (o.a1 ?? 1) - ga / 2;
      const qa = (j / rows) * (o.b1 ?? 1) + gb / 2;
      const qb = ((j + 1) / rows) * (o.b1 ?? 1) - gb / 2;
      s.beginPath();
      [
        [pa, qa],
        [pb, qa],
        [pb, qb],
        [pa, qb],
      ].forEach(([a, b], k) => {
        const p = map(a, b);
        if (k) s.lineTo(p[0] / S, p[1] / S);
        else s.moveTo(p[0] / S, p[1] / S);
      });
      s.closePath();
      s.fill();
    }
  g.save();
  g.globalAlpha = o.alpha ?? 1;
  g.globalCompositeOperation = o.op || 'source-over';
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(c, 0, 0, w, h);
  g.restore();
}

// ------------------------------------------------------------------ phone dock
/** How the phone sits on the dock: bottom edge at height y0, leaning back by th. */
export const SEAT = { th: 0.2, y0: 0.34, z0: 0.25 };
/**
 * Phone dock: a dark steel plate, two brass ledges the phone stands on and a brass frame it leans
 * against. The space under the phone stays free for the charging cable.
 */
export function buildDock() {
  const root = new THREE.Group();
  const { th, y0, z0 } = SEAT;
  const steel = mat({ color: lin('#2a2c30'), rough: 0.45, metal: 0.9, env: 0.6 });
  const br = brass();
  const base = flat(rslab(1.3, 1.0, 0.05, 0.2, steel, 0.015));
  base.position.set(0, 0.025, 0);
  root.add(base);
  const zf = z0 - DIM.d / 2 / Math.cos(th) - 0.006;
  const zl = z0 + DIM.d / 2 + 0.012;
  const parts = [];
  for (const sx of [-1, 1]) {
    parts.push([box(0.3, 0.03, zl - zf + 0.08), M4(sx * 0.33, y0 - 0.015, (zf + zl) / 2 + 0.02)]);
    parts.push(seg([sx * 0.42, 0.04, z0 + 0.04], [sx * 0.42, y0 - 0.02, z0 + 0.04], 0.026, 8));
  }
  const L = 1.25;
  const zt = zf - L * Math.sin(th) - 0.03;
  const yt = y0 + L * Math.cos(th);
  for (const sx of [-1, 1]) parts.push(seg([sx * 0.36, 0.04, zf - 0.03], [sx * 0.36, yt, zt], 0.026, 8));
  parts.push(seg([-0.4, yt, zt], [0.4, yt, zt], 0.03, 8));
  parts.push(seg([-0.4, 0.07, zf - 0.03], [0.4, 0.07, zf - 0.03], 0.03, 8));
  root.add(mk(merged(parts), br));
  return root;
}
/** Put a phone on the dock. */
export function seatPhone(ph) {
  const { th, y0, z0 } = SEAT;
  ph.rotation.set(-th, 0, 0);
  ph.position.set(0, y0 + (DIM.h / 2) * Math.cos(th), z0 - (DIM.h / 2) * Math.sin(th));
  return ph;
}

// ------------------------------------------------------------------ sofa and wall
export const SOFA = { x0: -17, x1: 17, y0: -2.2, y1: 7, seatY: -0.35, front: -3.2, back: -14.4, top: 5.2 };
export const WALL_Z = -14.6;
const sofaUV = (p) => [(p[0] - SOFA.x0) / (SOFA.x1 - SOFA.x0), (SOFA.y1 - p[1]) / (SOFA.y1 - SOFA.y0)];
/** The seat: its top face runs along z, so it reads the bottom strip of the sofa canvas. */
const seatUV = (p) => [sofaUV(p)[0], sofaUV([p[0], SOFA.y0 + ((SOFA.front - p[2]) / 9.3) * 1.85])[1]];
let SOFA_TEX = null;
function sofaCanvas() {
  const W = 2048;
  const H = 512;
  const X = (x) => ((x - SOFA.x0) / (SOFA.x1 - SOFA.x0)) * W;
  const Y = (y) => ((SOFA.y1 - y) / (SOFA.y1 - SOFA.y0)) * H;
  return cv(W, H, (g) => {
    const rnd = seeded(73);
    g.fillStyle = '#73846c';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,235' : '18,28,18'},${0.03 + rnd() * 0.05})`;
      g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 6, 1.5);
    }
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(255,250,235,0.10)');
    gr.addColorStop(0.5, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(10,16,10,0.18)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    // the light of the window on the back cushions
    windowLight(g, W, H, (a, b) => [X(-9.5 + a * 15 + b * 5.5), Y(-0.9 + b * 8.6)], { alpha: 0.36, color: '#fff0cc', S: 6 });
  });
}
/** The sofa: three seat cushions, three back cushions and two throw cushions, in front of the wall. */
export function buildSofa() {
  const root = new THREE.Group();
  if (!SOFA_TEX) SOFA_TEX = tex(sofaCanvas());
  const m = mat({ tex: SOFA_TEX, tint: true, rough: 0.96, env: 0.02, bump: { k: 260, a: 0.09, axis: 'y' } });
  NIGHT_MATS.push(m);
  const dark = fabric('#4b564a');
  const base = mk(box(34, 1.5, 11.2), dark);
  base.position.set(0, -1.6, -8.8);
  const back = mk(box(34, 5.4, 1.2), dark);
  back.position.set(0, 1.6, -13.9);
  root.add(base, back);
  for (let i = -1; i <= 1; i++) {
    root.add(mk(cushionGeo(10.9, 1.5, 9.3, { e: 0.3, xf: M4(i * 11.05, -1.1, -7.85), uvf: seatUV }), m));
    root.add(mk(cushionGeo(10.9, 5.9, 2.4, { e: 0.38, xf: M4(i * 11.05, 2.25, -12.3, -0.2), uvf: sofaUV }), m));
  }
  root.add(mk(cushionGeo(3.3, 3.3, 1.2, { e: 0.55, xf: M4(-4.3, 1.2, -10.6, -0.32, 0.3) }), fabric('#cfc6b2')));
  root.add(mk(cushionGeo(3.1, 3.1, 1.1, { e: 0.55, xf: M4(4.6, 1.1, -10.5, -0.3, -0.35) }), fabric('#9c624c')));
  return root;
}
let WALL_TEX = null;
function wallCanvas() {
  const W = 1024;
  const H = 512;
  // x -22..22, y -2..16
  const X = (x) => ((x + 22) / 44) * W;
  const Y = (y) => ((16 - y) / 18) * H;
  return cv(W, H, (g) => {
    const rnd = seeded(5);
    g.fillStyle = '#b9b0a2';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '60,50,40'},${0.02 + rnd() * 0.04})`;
      g.fillRect(rnd() * W, rnd() * H, 3 + rnd() * 9, 2 + rnd() * 5);
    }
    windowLight(g, W, H, (a, b) => [X(-12 + a * 15 + b * 5.5), Y(2.6 + b * 8.6)], { alpha: 0.42, color: '#fff3d6', S: 5 });
  });
}
/** The plaster wall behind the sofa, with a framed print. */
export function buildWall() {
  const root = new THREE.Group();
  if (!WALL_TEX) WALL_TEX = tex(wallCanvas());
  const wm = mat({ tex: WALL_TEX, tint: true, rough: 0.95, env: 0.02 });
  NIGHT_MATS.push(wm);
  const wall = mk(quad(44, 18), wm);
  wall.position.set(0, 7, WALL_Z);
  root.add(wall);
  // a framed print above the sofa
  const fr = mk(box(5.6, 4.0, 0.16), wood('#8a6a4a'));
  fr.position.set(3.4, 9.2, WALL_Z + 0.08);
  const art = mk(
    quad(5.0, 3.4),
    mat({
      tex: tex(
        cv(500, 340, (g) => {
          g.fillStyle = '#efe8da';
          g.fillRect(0, 0, 500, 340);
          g.fillStyle = '#b5684c';
          g.beginPath();
          g.arc(170, 190, 96, 0, TAU);
          g.fill();
          g.fillStyle = '#7f917a';
          g.fillRect(260, 90, 150, 190);
          g.fillStyle = '#d9b25f';
          g.beginPath();
          g.arc(330, 150, 52, 0, TAU);
          g.fill();
        }),
      ),
      rough: 0.8,
      env: 0.04,
    }),
  );
  art.position.set(3.4, 9.2, WALL_Z + 0.17);
  root.add(fr, art);
  return root;
}

// ------------------------------------------------------------------ lamp, plant
/** A small mushroom lamp; userData.set(k) lights the shade (0..1). */
export function buildLamp() {
  const root = new THREE.Group();
  const base = mk(
    lathe(
      [
        [0, 0],
        [0.2, 0],
        [0.22, 0.03],
        [0.16, 0.1],
        [0.07, 0.3],
        [0.05, 0.5],
        [0, 0.5],
      ],
      24,
    ),
    ceramic('#d6c9b2'),
  );
  up(base);
  const shadeM = mat({ color: lin('#ddd6c8'), rough: 0.35, env: 0.25, coat: 0.3, coatRough: 0.1, emissive: [0, 0, 0] });
  const shade = mk(dome(0.42, 0, 0.36, 32, 10), shadeM);
  up(shade);
  shade.position.y = 0.46;
  root.add(base, shade);
  root.userData = {
    set(k) {
      shadeM.emissive = lin('#ffc98a').map((v) => v * 1.7 * k);
    },
  };
  return root;
}
/** A pilea in a terracotta pot. */
export function buildPlant() {
  const root = new THREE.Group();
  const pot = mk(
    lathe(
      [
        [0, 0],
        [0.26, 0],
        [0.34, 0.5],
        [0.36, 0.52],
        [0.3, 0.52],
        [0.28, 0.46],
        [0, 0.46],
      ],
      28,
    ),
    mat({ color: lin('#b0624a'), rough: 0.8, env: 0.05 }),
  );
  up(pot);
  const soil = mk(cyl(0.28, 0.01, 20), mat({ color: lin('#3a2c22'), rough: 0.95, env: 0.02 }));
  up(soil);
  soil.position.y = 0.47;
  root.add(pot, soil);
  const leafM = mat({ color: lin('#4f7a55'), rough: 0.45, env: 0.2, coat: 0.3, coatRough: 0.2, double: true });
  const stemM = mat({ color: lin('#6f8c5c'), rough: 0.6, env: 0.1 });
  const rnd = seeded(11);
  const stems = [];
  const Z = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + rnd() * 0.5;
    const h = 0.45 + rnd() * 0.8;
    const out = 0.14 + rnd() * 0.34;
    const tip = [Math.cos(a) * out, 0.48 + h, Math.sin(a) * out];
    stems.push(seg([Math.cos(a) * 0.05, 0.47, Math.sin(a) * 0.05], tip, 0.012, 5));
    const leaf = mk(cyl(0.13 + rnd() * 0.08, 0.008, 16), leafM);
    leaf.position.set(tip[0], tip[1], tip[2]);
    const tilt = 0.25 + rnd() * 0.5;
    leaf.quaternion.setFromUnitVectors(Z, new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt)));
    root.add(leaf);
  }
  root.add(mk(merged(stems), stemM));
  return root;
}

// ------------------------------------------------------------------ the battery
export const BATT = { W: 0.8, H: 1.5, D: 0.44 };
/**
 * The battery that stands beside the phone: an off-white body, a brushed cap and five segments
 * behind glass. userData.set(level 0..1, hex) lights the segments; the top one fades with the fraction.
 */
export function buildBattery() {
  const root = new THREE.Group();
  const { W, H, D } = BATT;
  const body = plastic('#e9e4da', { rough: 0.42, env: 0.2, coat: 0.25, coatRough: 0.2 });
  const sp = slabParts(W, H, D, 0.13, 0.05, 8, 3);
  const g = new THREE.Group();
  g.add(mk(sp.front, body), mk(sp.back, body), mk(sp.side, body));
  g.position.y = H / 2;
  const cap = mk(box(0.3, 0.12, 0.2), alu());
  cap.position.y = H + 0.055;
  const glassM = mat({ color: lin('#14171c'), rough: 0.12, env: 0.6, coat: 1, coatRough: 0.03 });
  const pane = mk(quad(W - 0.14, H - 0.14), glassM);
  pane.position.set(0, H / 2, D / 2 + 0.012);
  root.add(g, cap, pane);
  const n = 5;
  const sh = (H - 0.3) / n;
  const segs = [];
  const OFF = lin('#262a31');
  for (let i = 0; i < n; i++) {
    const m = mat({ color: OFF, rough: 0.4, env: 0.1, emissive: [0, 0, 0] });
    const s = mk(box(W - 0.26, sh - 0.06, 0.03), m);
    s.position.set(0, 0.15 + sh * (i + 0.5), D / 2 + 0.03);
    root.add(s);
    segs.push(m);
  }
  root.userData = {
    top: H + 0.12,
    set(level, hex = level > 0.45 ? '#2fbf71' : level > 0.18 ? '#e89a1c' : '#d8432f') {
      const lv = Math.max(0, Math.min(1, level)) * n;
      const col = lin(hex);
      segs.forEach((m, i) => {
        const k = Math.max(0, Math.min(1, lv - i));
        m.emissive = col.map((v) => v * 0.25 * k);
        m.color = k > 0.02 ? col.map((v) => v * (0.2 + 0.8 * k)) : OFF;
      });
    },
  };
  root.userData.set(0.6);
  return root;
}

// ------------------------------------------------------------------ the seven tokens
export const TOK = { R: 0.21, gap: 0.44 };
/** A numbered wooden token that stands on its edge; userData.lit(k, hex) lights its rim. */
export function buildToken(n) {
  const root = new THREE.Group();
  const { R } = TOK;
  const disc = mk(cyl(R, 0.07, 30), wood('#b98a5a', { rough: 0.55 }));
  disc.position.set(0, R, 0);
  const num = mk(
    quad(0.3, 0.3),
    mat({
      tex: tex(
        cv(128, 128, (g) => {
          g.clearRect(0, 0, 128, 128);
          g.fillStyle = '#3a2416';
          g.font = '800 96px Inter';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(String(n), 64, 70);
        }),
      ),
      texAlpha: true,
      rough: 0.7,
      env: 0.05,
    }),
  );
  num.position.set(0, R, 0.035 + 0.012);
  const rimM = mat({ color: lin('#3a3d42'), rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const rim = mk(ring(R + 0.03, R - 0.004, -0.025, 0.025, 30), rimM);
  rim.position.set(0, R, 0);
  root.add(disc, num, rim);
  root.userData = {
    lit(k, hex = '#ffd166') {
      const c = lin(hex);
      rimM.emissive = c.map((v) => v * 0.35 * k);
      rimM.color = k > 0.02 ? c.map((v) => v * (0.3 + 0.7 * k)) : lin('#3a3d42');
    },
  };
  return root;
}
/** A glass cloche on a wooden base; it covers a token. */
export function buildCloche() {
  const root = new THREE.Group();
  const base = mk(cyl(0.56, 0.06, 36), wood('#8a6a4a'));
  up(base);
  base.position.y = 0.03;
  const bell = mk(dome(0.46, 0, 0.66, 36, 12), glass());
  up(bell);
  bell.position.y = 0.06;
  const knob = mk(cyl(0.05, 0.09, 14), glass());
  up(knob);
  knob.position.y = 0.06 + 0.66 + 0.03;
  root.add(base, bell, knob);
  root.userData = { top: 0.06 + 0.66 + 0.08 };
  return root;
}

// ------------------------------------------------------------------ cup, charger
/** A cup of coffee on a saucer; the handle is on the +x side. */
export function buildCup() {
  const root = new THREE.Group();
  const cer = ceramic('#b9694c');
  const saucer = mk(
    lathe(
      [
        [0, 0],
        [0.34, 0],
        [0.42, 0.05],
        [0.4, 0.058],
        [0.2, 0.022],
        [0, 0.022],
      ],
      30,
    ),
    cer,
  );
  up(saucer);
  const body = mk(
    lathe(
      [
        [0, 0.02],
        [0.17, 0.02],
        [0.2, 0.05],
        [0.245, 0.44],
        [0.22, 0.44],
        [0.175, 0.08],
        [0, 0.08],
      ],
      28,
    ),
    cer,
  );
  up(body);
  const coffee = mk(cyl(0.205, 0.01, 24), mat({ color: lin('#3b2416'), rough: 0.2, env: 0.4 }));
  up(coffee);
  coffee.position.y = 0.36;
  const handle = mk(ring(0.13, 0.095, -0.022, 0.022, 22), cer);
  handle.position.set(0.27, 0.24, 0);
  root.add(saucer, body, coffee, handle);
  return root;
}
/** A charger brick lying on the table; its port is on the +z side. userData.led(k) lights the dot. */
export function buildCharger() {
  const root = new THREE.Group();
  const body = flat(rslab(0.52, 0.6, 0.3, 0.09, plastic('#f1eee8', { rough: 0.45, coat: 0.2, coatRough: 0.15 }), 0.04));
  body.position.y = 0.15;
  const prongs = [];
  for (const sx of [-1, 1]) prongs.push([box(0.05, 0.03, 0.2), M4(sx * 0.1, 0.15, -0.38)]);
  const ledM = mat({ color: lin('#2a2d33'), rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const led = mk(cyl(0.03, 0.012, 14), ledM);
  up(led);
  led.position.set(0.14, 0.306, 0.16);
  root.add(body, mk(merged(prongs), alu()), led);
  root.userData = {
    port: [0, 0.15, 0.3],
    led(k, hex = '#7fd1a8') {
      ledM.emissive = lin(hex).map((v) => v * 1.6 * k);
      ledM.color = lin(k > 0.02 ? hex : '#2a2d33');
    },
  };
  return root;
}

// ------------------------------------------------------------------ app tiles
export const TILE_COLS = ['#3f6fb5', '#c24a3f', '#3f9a63', '#c98a2b', '#7d5bb5', '#b8507f', '#2f8f8a', '#c46a2f'];
export const TILE_GLYPHS = ['chat', 'cam', 'play', 'note', 'globe', 'mail', 'game', 'cart'];
/** A pictogram in a box of size s centred on (x, y). */
export function glyph(g, name, x, y, s, col = '#ffffff') {
  const h = s / 2;
  g.save();
  g.translate(x, y);
  g.fillStyle = col;
  g.strokeStyle = col;
  g.lineWidth = s * 0.09;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  if (name === 'chat') {
    rr(g, -h * 0.8, -h * 0.66, s * 0.8, s * 0.58, s * 0.18);
    g.fill();
    g.beginPath();
    g.moveTo(-h * 0.42, h * 0.26);
    g.lineTo(-h * 0.52, h * 0.74);
    g.lineTo(-h * 0.02, h * 0.26);
    g.fill();
  } else if (name === 'play') {
    g.moveTo(-h * 0.36, -h * 0.58);
    g.lineTo(h * 0.62, 0);
    g.lineTo(-h * 0.36, h * 0.58);
    g.closePath();
    g.fill();
  } else if (name === 'note') {
    g.ellipse(-h * 0.24, h * 0.46, h * 0.28, h * 0.2, -0.3, 0, TAU);
    g.fill();
    g.fillRect(-h * 0.02, -h * 0.62, s * 0.085, s * 0.54);
    g.moveTo(h * 0.06, -h * 0.6);
    g.quadraticCurveTo(h * 0.62, -h * 0.5, h * 0.56, -h * 0.06);
    g.stroke();
  } else if (name === 'globe') {
    g.arc(0, 0, h * 0.72, 0, TAU);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, h * 0.3, h * 0.72, 0, 0, TAU);
    g.stroke();
    g.beginPath();
    g.moveTo(-h * 0.72, 0);
    g.lineTo(h * 0.72, 0);
    g.stroke();
  } else if (name === 'mail') {
    rr(g, -h * 0.8, -h * 0.54, s * 0.8, s * 0.54, s * 0.08);
    g.stroke();
    g.moveTo(-h * 0.74, -h * 0.42);
    g.lineTo(0, h * 0.1);
    g.lineTo(h * 0.74, -h * 0.42);
    g.stroke();
  } else if (name === 'game') {
    rr(g, -h * 0.86, -h * 0.38, s * 0.86, s * 0.44, s * 0.2);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,0.55)';
    g.fillRect(-h * 0.6, -h * 0.06, h * 0.36, h * 0.12);
    g.fillRect(-h * 0.48, -h * 0.18, h * 0.12, h * 0.36);
    g.beginPath();
    g.arc(h * 0.3, -h * 0.1, h * 0.09, 0, TAU);
    g.arc(h * 0.52, h * 0.06, h * 0.09, 0, TAU);
    g.fill();
  } else if (name === 'cart') {
    g.moveTo(-h * 0.82, -h * 0.62);
    g.lineTo(-h * 0.54, -h * 0.62);
    g.lineTo(-h * 0.26, h * 0.2);
    g.lineTo(h * 0.58, h * 0.2);
    g.lineTo(h * 0.76, -h * 0.36);
    g.lineTo(-h * 0.44, -h * 0.36);
    g.stroke();
    g.beginPath();
    g.arc(-h * 0.16, h * 0.5, h * 0.1, 0, TAU);
    g.arc(h * 0.46, h * 0.5, h * 0.1, 0, TAU);
    g.fill();
  } else if (name === 'wrench') {
    g.moveTo(h * 0.62, -h * 0.8);
    g.lineTo(h * 0.3, -h * 0.48);
    g.lineTo(h * 0.48, -h * 0.3);
    g.lineTo(h * 0.8, -h * 0.62);
    g.bezierCurveTo(h * 0.86, -h * 0.2, h * 0.5, h * 0.06, h * 0.2, -h * 0.06);
    g.lineTo(-h * 0.6, h * 0.74);
    g.lineTo(-h * 0.78, h * 0.56);
    g.lineTo(h * 0.02, -h * 0.24);
    g.bezierCurveTo(-h * 0.1, -h * 0.54, h * 0.16, -h * 0.9, h * 0.62, -h * 0.8);
    g.closePath();
    g.stroke();
  } else if (name === 'cam') {
    rr(g, -h * 0.8, -h * 0.42, s * 0.8, s * 0.56, s * 0.1);
    g.stroke();
    g.beginPath();
    g.arc(0, h * 0.04, h * 0.26, 0, TAU);
    g.stroke();
    g.fillRect(-h * 0.26, -h * 0.62, h * 0.52, h * 0.2);
  }
  g.restore();
}
function tileCanvas(hex, name) {
  return cv(256, 256, (g, w) => {
    g.fillStyle = hex;
    g.fillRect(0, 0, w, w);
    const gr = g.createLinearGradient(0, 0, 0, w);
    gr.addColorStop(0, 'rgba(255,255,255,0.16)');
    gr.addColorStop(1, 'rgba(0,0,0,0.14)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, w);
    glyph(g, name, w / 2, w / 2, w * 0.52);
  });
}
/** An app tile: a rounded slab with its icon on the front (+z) and a status light. userData.led(k, hex). */
export function buildTile(hex, name, size = 0.52) {
  const g = new THREE.Group();
  const sp = slabParts(size, size, size * 0.17, size * 0.23, size * 0.05, 6, 3);
  const side = plastic(hex, { rough: 0.4, env: 0.2, coat: 0.3, coatRough: 0.1 });
  const front = mat({ tex: tex(tileCanvas(hex, name)), rough: 0.4, env: 0.2, coat: 0.3, coatRough: 0.1 });
  g.add(mk(sp.front, front), mk(sp.back, side), mk(sp.side, side));
  const ledM = mat({ color: lin('#2a2d33'), rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const led = mk(cyl(size * 0.07, 0.02, 14), ledM);
  led.position.set(size * 0.33, size * 0.33, size * 0.085 + 0.012);
  g.add(led);
  g.userData = {
    size,
    led(k, hex2 = '#7fd1a8') {
      ledM.emissive = lin(hex2).map((v) => v * 1.6 * k);
      ledM.color = lin(k > 0.02 ? hex2 : '#2a2d33');
    },
  };
  return g;
}

// ------------------------------------------------------------------ signal mast
/** A small cell mast; userData.set(ph, k, hex) sends three rings out of its tip (k = strength 0..1). */
export function buildTower() {
  const root = new THREE.Group();
  const H = 2.0;
  const metal = mat({ color: lin('#8e949c'), rough: 0.4, metal: 0.9, env: 0.6 });
  const base = mk(cyl(0.3, 0.06, 24), metal);
  up(base);
  base.position.y = 0.03;
  const pole = mk(cyl(0.045, H, 10, 0.028), metal);
  up(pole);
  pole.position.y = H / 2;
  const parts = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    parts.push([box(0.09, 0.4, 0.05), M4(Math.cos(a) * 0.13, H - 0.32, Math.sin(a) * 0.13, 0, -a + Math.PI / 2, 0)]);
  }
  const tipM = mat({ color: lin('#3a3d42'), rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const tip = mk(cyl(0.05, 0.08, 12), tipM);
  up(tip);
  tip.position.y = H + 0.03;
  root.add(base, pole, mk(merged(parts), plastic('#e9e4da', { rough: 0.5 })), tip);
  const rings = [0, 1, 2].map(() => {
    const m = mat({ color: [1, 1, 1], unlit: true, alpha: 0, double: true });
    const r = mk(ring(1, 0.93, -0.006, 0.006, 48), m);
    r.position.set(0, H + 0.03, 0);
    r.userData.noShadow = true;
    root.add(r);
    return r;
  });
  root.userData = {
    top: H + 0.08,
    set(ph, k = 1, hex = '#7cc6fe') {
      const c = lin(hex);
      tipM.emissive = c.map((v) => v * 1.6 * k);
      tipM.color = lin(k > 0.02 ? hex : '#3a3d42');
      rings.forEach((r, i) => {
        const u = (ph + i / 3) % 1;
        const s = 0.12 + 0.95 * u;
        r.scale.set(s, s, 1);
        r.material.alpha = 0.85 * (1 - u) * k;
        r.material.color = c;
        r.visible = k > 0.01;
      });
    },
  };
  root.userData.set(0, 0);
  return root;
}

// ------------------------------------------------------------------ calendar, new battery box
/** A desk calendar: the page says how many years the battery has lived. */
export function buildCalendar() {
  const root = new THREE.Group();
  const tilt = new THREE.Group();
  tilt.position.set(0, 0.05, 0);
  tilt.rotation.x = -0.16;
  const body = mk(box(1.0, 1.06, 0.08), paper('#e9e3d6'));
  body.position.y = 0.53;
  const page = mk(
    quad(0.94, 1.0),
    mat({
      tex: tex(
        cv(376, 400, (g, w, h) => {
          g.fillStyle = '#fbf8f1';
          g.fillRect(0, 0, w, h);
          g.fillStyle = '#c24a3f';
          g.fillRect(0, 0, w, 74);
          g.fillStyle = '#fff';
          g.font = '800 34px Inter';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('UMUR BATERAI', w / 2, 39);
          g.fillStyle = '#1b1d22';
          g.font = '800 190px Inter';
          g.fillText('2–3', w / 2, 222);
          g.font = '700 58px Inter';
          g.fillStyle = '#5a5d64';
          g.fillText('tahun', w / 2, 350);
        }),
      ),
      rough: 0.8,
      env: 0.04,
    }),
  );
  page.position.set(0, 0.53, 0.04 + 0.012);
  tilt.add(body, page);
  const foot = mk(box(0.7, 0.06, 0.5), wood('#8a6a4a'));
  foot.position.set(0, 0.03, -0.06);
  root.add(tilt, foot);
  root.userData = { top: 1.15 };
  return root;
}
/** A box with a new battery inside. */
export function buildCellBox() {
  const root = new THREE.Group();
  const body = mk(box(0.95, 0.66, 0.5), paper('#c9a877'));
  body.position.y = 0.33;
  const label = mk(
    quad(0.86, 0.56),
    mat({
      tex: tex(
        cv(344, 224, (g, w, h) => {
          g.fillStyle = '#fbf8f1';
          g.fillRect(0, 0, w, h);
          g.strokeStyle = '#2a9d5c';
          g.lineWidth = 9;
          rr(g, 40, 50, 170, 96, 16);
          g.stroke();
          g.fillStyle = '#2a9d5c';
          g.fillRect(54, 64, 118, 68);
          g.fillRect(214, 78, 16, 40);
          g.fillStyle = '#1b1d22';
          g.font = '800 44px Inter';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('BATERAI BARU', w / 2, 186);
        }),
      ),
      rough: 0.8,
      env: 0.04,
    }),
  );
  label.position.set(0, 0.33, 0.25 + 0.012);
  root.add(body, label);
  return root;
}

// ------------------------------------------------------------------ bar blocks
/** Three blocks that rise out of the table, tall to short: userData.bars = [{ mesh, h }, ...]; set(i, k) raises block i. */
export function buildBars() {
  const root = new THREE.Group();
  const defs = [
    { h: 2.05, hex: '#6fcf97' },
    { h: 1.5, hex: '#8b8f97' },
    { h: 0.95, hex: '#8b8f97' },
  ];
  const bars = defs.map((d, i) => {
    const m = mk(box(0.5, 1, 0.5), plastic(d.hex, { rough: 0.5, env: 0.15, coat: 0.2, coatRough: 0.2 }));
    m.position.set((i - 1) * 0.62, 0, 0);
    root.add(m);
    return { mesh: m, h: d.h };
  });
  root.userData = {
    bars,
    set(i, k) {
      const b = bars[i];
      const hh = Math.max(0.001, b.h * k);
      b.mesh.scale.y = hh;
      b.mesh.position.y = hh / 2;
    },
  };
  for (let i = 0; i < 3; i++) root.userData.set(i, 0);
  return root;
}

// ------------------------------------------------------------------ toggle switch
/** A toggle switch on a small panel with its name; userData.set(on 0..1, hex). */
export function buildSwitch(label, o = {}) {
  const root = new THREE.Group();
  const W = o.w ?? 0.92;
  const H = o.h ?? 0.7;
  const tilt = new THREE.Group();
  tilt.position.set(0, 0.04, 0);
  tilt.rotation.x = -0.14;
  const sp = slabParts(W, H, 0.14, 0.12, 0.03, 8, 3);
  const shell = plastic('#ece7dc', { rough: 0.5, env: 0.15, coat: 0.2, coatRough: 0.2 });
  const g = new THREE.Group();
  g.add(mk(sp.front, shell), mk(sp.back, shell), mk(sp.side, shell));
  g.position.y = H / 2;
  tilt.add(g);
  const face = mk(
    quad(W - 0.06, H - 0.06),
    mat({
      tex: tex(
        cv(344, 256, (c, w, h) => {
          c.fillStyle = '#ece7dc';
          c.fillRect(0, 0, w, h);
          c.fillStyle = '#1b1d22';
          c.font = `800 ${label.length > 7 ? 46 : 58}px Inter`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(label, w / 2, 70);
          c.fillStyle = '#20242b';
          rr(c, 62, 136, 220, 84, 42);
          c.fill();
        }),
      ),
      rough: 0.6,
      env: 0.1,
    }),
  );
  face.position.set(0, H / 2, 0.07 + 0.012);
  tilt.add(face);
  const track = mk(
    quad(0.5, 0.2),
    mat({
      tex: tex(
        cv(400, 160, (c, w, h) => {
          c.clearRect(0, 0, w, h);
          c.fillStyle = '#fff';
          rr(c, 4, 4, w - 8, h - 8, 76);
          c.fill();
        }),
      ),
      texAlpha: true,
      tint: true,
      rough: 0.4,
      env: 0.2,
      emissive: [0, 0, 0],
    }),
  );
  track.position.set(0, H / 2 - 0.155, 0.07 + 0.024);
  const knob = mk(cyl(0.082, 0.07, 24), plastic('#fbf8f1', { rough: 0.35, env: 0.25, coat: 0.4, coatRough: 0.08 }));
  knob.position.set(-0.12, H / 2 - 0.155, 0.07 + 0.024 + 0.04);
  tilt.add(track, knob);
  root.add(tilt);
  const foot = mk(box(W * 0.7, 0.05, 0.34), shell);
  foot.position.set(0, 0.025, -0.05);
  root.add(foot);
  const OFF = lin('#3a3d42');
  root.userData = {
    top: H + 0.06,
    set(on, hex = '#6fcf97') {
      const k = Math.max(0, Math.min(1, on));
      knob.position.x = -0.12 + 0.24 * k;
      const c = lin(hex);
      track.material.emissive = c.map((v) => v * 0.9 * k);
      track.material.color = OFF.map((v, i) => v + (c[i] - v) * k);
    },
  };
  root.userData.set(0);
  return root;
}

// ------------------------------------------------------------------ sync tokens
/** A round token with a ring of two arrows that turns around it; userData.set(angle, k, hex). */
export function buildSync(name) {
  const root = new THREE.Group();
  const R = 0.36;
  const cy = 0.6;
  const disc = mk(cyl(R, 0.08, 32), plastic('#f1eee8', { rough: 0.45, env: 0.2, coat: 0.25, coatRough: 0.15 }));
  disc.position.set(0, cy, 0);
  const face = mk(
    quad(R * 1.72, R * 1.72),
    mat({
      tex: tex(
        cv(256, 256, (g, w) => {
          g.fillStyle = '#f1eee8';
          g.fillRect(0, 0, w, w);
          glyph(g, name, w / 2, w / 2, w * 0.62, '#2f6fe0');
        }),
      ),
      rough: 0.5,
      env: 0.15,
    }),
  );
  face.position.set(0, cy, 0.04 + 0.012);
  const spin = new THREE.Group();
  spin.position.set(0, cy, 0.02);
  const ringM = mat({ color: lin('#2f6fe0'), rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const ro = 0.5;
  const ri = 0.43;
  const arc = (a0, a1) => {
    const pts = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push([Math.cos(a) * ro, Math.sin(a) * ro]);
    }
    for (let i = n; i >= 0; i--) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push([Math.cos(a) * ri, Math.sin(a) * ri]);
    }
    const head = [
      [Math.cos(a1 - 0.04) * (ro + 0.075), Math.sin(a1 - 0.04) * (ro + 0.075)],
      [Math.cos(a1 + 0.34) * ((ro + ri) / 2), Math.sin(a1 + 0.34) * ((ro + ri) / 2)],
      [Math.cos(a1 - 0.04) * (ri - 0.075), Math.sin(a1 - 0.04) * (ri - 0.075)],
    ];
    return [extrude(pts, 0.035), extrude(head, 0.035)];
  };
  for (const [a0, a1] of [
    [0.35, 2.75],
    [0.35 + Math.PI, 2.75 + Math.PI],
  ])
    for (const g of arc(a0, a1)) {
      const m = mk(g, ringM);
      spin.add(m);
    }
  const foot = mk(box(0.4, 0.06, 0.3), plastic('#3a3d42'));
  foot.position.set(0, 0.03, -0.04);
  root.add(disc, face, spin, foot);
  const OFF = lin('#8b8f97');
  root.userData = {
    top: cy + ro + 0.1,
    set(angle, k = 1, hex = '#2f6fe0') {
      spin.rotation.z = angle;
      const c = lin(hex);
      ringM.emissive = c.map((v) => v * 0.7 * k);
      ringM.color = OFF.map((v, i) => v + (c[i] - v) * k);
    },
  };
  root.userData.set(0, 1);
  return root;
}

// ------------------------------------------------------------------ pillow
export const PILLOW = { w: 2.8, h: 2.8, d: 1.0 };
/** The cushion of the sofa that ends up on the phone. */
export function buildPillow() {
  const root = new THREE.Group();
  root.add(mk(cushionGeo(PILLOW.w, PILLOW.h, PILLOW.d, { e: 0.62, full: true }), fabric('#b8965a')));
  return root;
}

// ------------------------------------------------------------------ dial gauge
/** A round gauge on a foot; userData.set(frac 0..1) turns the needle from the red to the green end. */
export function buildDial() {
  const root = new THREE.Group();
  const R = 0.62;
  const cy = R + 0.08;
  const shell = mk(cyl(R, 0.2, 40), alu());
  shell.position.set(0, cy, 0);
  const face = mk(
    quad(R * 1.86, R * 1.86),
    mat({
      tex: tex(
        cv(400, 400, (g, w) => {
          const c = w / 2;
          g.fillStyle = '#fbf8f1';
          g.fillRect(0, 0, w, w);
          const a0 = Math.PI * 0.83;
          const a1 = Math.PI * 2.17;
          const zone = (f0, f1, col) => {
            g.strokeStyle = col;
            g.lineWidth = 20;
            g.beginPath();
            g.arc(c, c + 10, 150, a0 + (a1 - a0) * f0, a0 + (a1 - a0) * f1);
            g.stroke();
          };
          zone(0, 0.4, '#e2674f');
          zone(0.4, 0.7, '#f2b84b');
          zone(0.7, 1, '#5fd08a');
          g.strokeStyle = '#1b1d22';
          for (let i = 0; i <= 20; i++) {
            const a = a0 + ((a1 - a0) * i) / 20;
            const r0 = i % 5 === 0 ? 118 : 128;
            g.lineWidth = i % 5 === 0 ? 5 : 3;
            g.beginPath();
            g.moveTo(c + Math.cos(a) * r0, c + 10 + Math.sin(a) * r0);
            g.lineTo(c + Math.cos(a) * 138, c + 10 + Math.sin(a) * 138);
            g.stroke();
          }
          g.fillStyle = '#1b1d22';
          g.font = '800 30px Inter';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('KESEHATAN', c, c + 92);
          g.font = '700 24px Inter';
          g.fillStyle = '#5a5d64';
          g.fillText('BATERAI', c, c + 124);
        }),
      ),
      rough: 0.6,
      env: 0.1,
    }),
  );
  face.position.set(0, cy, 0.1 + 0.012);
  const needle = new THREE.Group();
  needle.position.set(0, cy - 0.03, 0.1 + 0.03);
  const nd = mk(box(0.035, 0.44, 0.02), plastic('#c24a3f', { rough: 0.4 }));
  nd.position.y = 0.19;
  const hub = mk(cyl(0.06, 0.04, 16), plastic('#1b1d22'));
  hub.position.z = 0.01;
  needle.add(nd, hub);
  const foot = mk(box(0.6, 0.08, 0.36), plastic('#3a3d42'));
  foot.position.set(0, 0.04, -0.04);
  root.add(shell, face, needle, foot);
  root.userData = {
    top: cy + R,
    set(frac) {
      const f = Math.max(0, Math.min(1, frac));
      needle.rotation.z = 2.05 - 4.1 * f;
    },
  };
  root.userData.set(1);
  return root;
}

// ------------------------------------------------------------------ service case, update arrow
/** The case of an authorised service centre. */
export function buildService() {
  const root = new THREE.Group();
  const W = 1.05;
  const H = 0.66;
  const D = 0.42;
  const shell = mat({ color: lin('#2f5d57'), rough: 0.42, metal: 0.55, env: 0.5, coat: 0.3, coatRough: 0.12 });
  const sp = slabParts(W, H, D, 0.09, 0.03, 8, 3);
  const g = new THREE.Group();
  g.add(mk(sp.front, shell), mk(sp.back, shell), mk(sp.side, shell));
  g.position.y = H / 2;
  const label = mk(
    quad(W - 0.12, H - 0.12),
    mat({
      tex: tex(
        cv(372, 216, (c, w, h) => {
          c.fillStyle = '#2f5d57';
          c.fillRect(0, 0, w, h);
          glyph(c, 'wrench', 76, h / 2, 104, '#f1e7d0');
          c.fillStyle = '#f1e7d0';
          c.font = '800 50px Inter';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('SERVIS', 236, 78);
          c.fillText('RESMI', 236, 138);
        }),
      ),
      rough: 0.5,
      env: 0.3,
    }),
  );
  label.position.set(0, H / 2, D / 2 + 0.012);
  const parts = [seg([-0.26, H, 0], [-0.26, H + 0.13, 0], 0.025, 8), seg([0.26, H, 0], [0.26, H + 0.13, 0], 0.025, 8), seg([-0.28, H + 0.13, 0], [0.28, H + 0.13, 0], 0.03, 8)];
  root.add(g, label, mk(merged(parts), alu()));
  root.userData = { top: H + 0.16 };
  return root;
}
/** The update symbol as an object: an arrow that sinks into a tray. userData.set(k 0..1, hex). */
export function buildUpdate() {
  const root = new THREE.Group();
  const trayM = mat({ color: lin('#3a3d42'), rough: 0.45, env: 0.2, emissive: [0, 0, 0] });
  const parts = [
    [box(0.86, 0.1, 0.3), M4(0, 0.05, 0)],
    [box(0.1, 0.42, 0.3), M4(-0.38, 0.26, 0)],
    [box(0.1, 0.42, 0.3), M4(0.38, 0.26, 0)],
  ];
  const tray = mk(merged(parts), trayM);
  const arrowM = plastic('#6fcf97', { rough: 0.4, env: 0.2, coat: 0.3, coatRough: 0.1, emissive: [0, 0, 0] });
  const arrow = new THREE.Group();
  const shaft = mk(box(0.2, 0.5, 0.2), arrowM);
  shaft.position.y = 0.62;
  const head = mk(
    extrude(
      [
        [-0.3, 0.4],
        [0, 0.08],
        [0.3, 0.4],
      ],
      0.2,
    ),
    arrowM,
  );
  head.position.z = -0.1;
  arrow.add(shaft, head);
  root.add(tray, arrow);
  const OFF = lin('#3a3d42');
  root.userData = {
    top: 1.6,
    /** k = how far the arrow has sunk into the tray (0 up, 1 down); lit = colour of the tray when it lands. */
    set(k, lit = 0, hex = '#6fcf97') {
      arrow.position.y = 0.5 * (1 - k);
      const c = lin(hex);
      arrowM.emissive = c.map((v) => v * 0.35 * lit);
      trayM.emissive = c.map((v) => v * 0.9 * lit);
      trayM.color = OFF.map((v, i) => v + (c[i] - v) * lit);
    },
  };
  root.userData.set(0, 0);
  return root;
}
