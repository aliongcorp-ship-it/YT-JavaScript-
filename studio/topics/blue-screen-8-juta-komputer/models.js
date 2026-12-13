// models.js — the 3D set of "Satu Update, 8,5 Juta Komputer Mati" (video #22) and its plates.
//
// The set is a dark office desk at night: a desktop monitor (the only real light), a tower, a keyboard,
// a mouse and a mug, in front of a panelled wall. A second set is a wall of monitors in a control room.
// Each composition is rendered once, 2x2 supersampled and a little larger than the frame, into a plate;
// the 2D scene draws the plate, breathes on it and animates the screen on top (screens.js).
// Local frame: x right, y up, +z towards the viewer; y = 0 is the desk top (the floor of the room set).
import { THREE, box, cyl, lathe, ring, slabParts, mat, tex, lin, Raster } from '../../web/engine/pro3d.js';
import { createPlates } from '../../web/engine/plates.js';
import { orbitPos } from '../../web/engine/rig.js';
import { SW, SH, rr, warp, bsod, desktop, sensorWin, gridScreen, safeMode } from './screens.js';

const TAU = Math.PI * 2;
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
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, k) => a + (b - a) * k;
const norm = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** Quad from four corners: a bottom-left, b bottom-right, c top-right, d top-left as seen from the side the normal points to. */
function q4(a, b, c, d, n, uv = [0, 0, 1, 1]) {
  const P = [a, b, c, a, c, d];
  const U = [
    [uv[0], uv[3]],
    [uv[2], uv[3]],
    [uv[2], uv[1]],
    [uv[0], uv[3]],
    [uv[2], uv[1]],
    [uv[0], uv[1]],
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
/** Horizontal quad (normal up); the canvas top edge is the far (-z) side. */
const planeXZ = (x0, x1, z0, z1, y = 0) => q4([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0]);
/** Floor texture with a three-level mip chain (the floor sampler needs it). */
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
/** Rounded slab (thickness along z) as one group. */
const rslab = (w, h, d, r, material, e = Math.min(r * 0.4, d * 0.45)) => {
  const sp = slabParts(w, h, d, r, e, 8, 3);
  const g = new THREE.Group();
  g.add(mk(sp.front, material), mk(sp.back, material), mk(sp.side, material));
  return g;
};
const steel = (hex = '#2a2f38', o = {}) => mat({ color: lin(hex), rough: 0.38, metal: 0.9, env: 0.6, ...o });
const plastic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.55, env: 0.12, ...o });

// ------------------------------------------------------------------ dimensions
/** The monitor: a 16:9 screen, its bezel, the neck and the base. */
export const MON = { w: 4.2, h: (4.2 * 9) / 16, bz: 0.08, chin: 0.16, d: 0.12, y: 2.1, z: -1.0 };
const DESK = { x0: -10, x1: 10, z0: -3.5, z1: 12, px: 102 };
const WALL = { x0: -14, x1: 14, y0: -1, y1: 12, z: -3.4 };
const ROOM = { x0: -16, x1: 16, z0: -2, z1: 26, px: 40, mw: 2.4, mh: 1.35, gx: 0.26, gy: 0.26, cols: 5, rows: 5 };
/** Bleed of the plates around the frame, so the 2D camera can push in without showing an edge. */
export const M = 108;
export const PW = 1080 + M * 2;
export const PH = 1920 + M * 2;

// ------------------------------------------------------------------ textures
const texCache = new Map();
const cached = (key, make) => {
  if (!texCache.has(key)) texCache.set(key, make());
  return texCache.get(key);
};

function deskCanvas() {
  return cv(2048, 1587, (g, w, h) => {
    const rnd = seeded(11);
    g.fillStyle = '#33251c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 10; i++) {
      const y = (i / 10) * h;
      g.fillStyle = `rgba(${18 + rnd() * 30},${10 + rnd() * 16},${6 + rnd() * 10},${0.2 + rnd() * 0.22})`;
      g.fillRect(0, y, w, h / 10 - 2);
      g.fillStyle = 'rgba(0,0,0,0.4)';
      g.fillRect(0, y, w, 2);
    }
    for (let i = 0; i < 5200; i++) {
      const y = rnd() * h;
      const x = rnd() * w;
      const l = 60 + rnd() * 520;
      g.strokeStyle = rnd() > 0.5 ? `rgba(255,220,190,${0.02 + rnd() * 0.05})` : `rgba(10,6,4,${0.05 + rnd() * 0.12})`;
      g.lineWidth = 1 + rnd() * 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + l * 0.3, y + (rnd() - 0.5) * 6, x + l * 0.6, y + (rnd() - 0.5) * 6, x + l, y + (rnd() - 0.5) * 4);
      g.stroke();
    }
  });
}

/** The wall behind the desk; glow is the light of the screen on it (a CSS colour) or null. */
function wallCanvas(glow) {
  return cv(2048, 1024, (g, w, h) => {
    const rnd = seeded(23);
    g.fillStyle = glow ? '#1c2733' : '#0b1018';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const r = 20 + rnd() * 110;
      g.fillStyle = rnd() > 0.5 ? `rgba(220,235,255,${0.008 + rnd() * 0.014})` : `rgba(4,8,14,${0.014 + rnd() * 0.03})`;
      g.beginPath();
      g.arc(rnd() * w, rnd() * h, r, 0, TAU);
      g.fill();
    }
    if (glow) {
      const X = (x) => ((x - WALL.x0) / (WALL.x1 - WALL.x0)) * w;
      for (let x = -12; x <= 12; x += 2) {
        g.fillStyle = 'rgba(4,8,14,0.55)';
        g.fillRect(X(x) - 2, 0, 4, h);
        g.fillStyle = 'rgba(210,230,255,0.08)';
        g.fillRect(X(x) + 2, 0, 2, h);
      }
      const cx = X(0);
      const cy = h - ((MON.y + 0.2 - WALL.y0) / (WALL.y1 - WALL.y0)) * h;
      const q = g.createRadialGradient(cx, cy, 10, cx, cy, w * 0.27);
      q.addColorStop(0, glow);
      q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, w, h);
    }
    const top = g.createLinearGradient(0, 0, 0, h * 0.5);
    top.addColorStop(0, 'rgba(3,5,9,0.72)');
    top.addColorStop(1, 'rgba(3,5,9,0)');
    g.fillStyle = top;
    g.fillRect(0, 0, w, h * 0.5);
  });
}

function towerCanvas() {
  return cv(256, 600, (g, w, h) => {
    const rnd = seeded(5);
    g.fillStyle = '#171a20';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${0.015 + rnd() * 0.03})` : `rgba(0,0,0,${0.05 + rnd() * 0.1})`;
      g.fillRect(rnd() * w, rnd() * h, 1.2, 30 + rnd() * 160);
    }
    for (let y = 310; y < 560; y += 9)
      for (let x = 28; x < w - 28; x += 9) {
        g.fillStyle = 'rgba(0,0,0,0.78)';
        g.beginPath();
        g.arc(x, y, 2.6, 0, TAU);
        g.fill();
      }
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fillRect(20, 262, w - 40, 2);
  });
}

function keysCanvas() {
  return cv(1024, 360, (g, w, h) => {
    g.fillStyle = '#0c0e12';
    g.fillRect(0, 0, w, h);
    const rows = [14, 14, 13, 12, 9];
    const pad = 14;
    const gap = 8;
    const rh = (h - pad * 2 - 4 * gap) / 5;
    let y = pad;
    rows.forEach((n, r) => {
      const kw = (w - pad * 2 - (n - 1) * gap) / n;
      for (let i = 0; i < n; i++) {
        const space = r === 4 && i === 3;
        if (r === 4 && i > 3 && i < 7) continue;
        const ww = space ? kw * 4 + gap * 3 : kw;
        const x = pad + i * (kw + gap);
        rr(g, x, y, ww, rh, 7);
        g.fillStyle = '#1d2129';
        g.fill();
        rr(g, x + 2, y + 2, ww - 4, rh * 0.55, 5);
        g.fillStyle = 'rgba(255,255,255,0.055)';
        g.fill();
      }
      y += rh + gap;
    });
  });
}

function floorCanvas() {
  return cv(1024, 1024, (g, w, h) => {
    g.fillStyle = '#10151d';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(0,0,0,0.6)';
    g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo((i / 4) * w, 0);
      g.lineTo((i / 4) * w, h);
      g.moveTo(0, (i / 4) * h);
      g.lineTo(w, (i / 4) * h);
      g.stroke();
    }
  });
}

// ------------------------------------------------------------------ the props
function buildMonitor(screenTex) {
  const { w: SWD, h: SHT, bz: BZ, chin: CHIN, d: D, y: SY } = MON;
  const root = new THREE.Group();
  const BW = SWD + BZ * 2;
  const BH = SHT + BZ + CHIN;
  const sp = slabParts(BW, BH, D, 0.06, 0.02, 6, 3);
  const body = new THREE.Group();
  body.add(mk(sp.front, mat({ color: [0.006, 0.006, 0.009], rough: 0.1, env: 0.3, coat: 0.7, coatRough: 0.03 })), mk(sp.back, plastic('#14171d')), mk(sp.side, steel('#20242c', { rough: 0.32 })));
  body.position.set(0, SY - SHT / 2 - CHIN + BH / 2, -D / 2);
  root.add(body);
  const zs = 0.004;
  const screen = mk(q4([-SWD / 2, -SHT / 2, zs], [SWD / 2, -SHT / 2, zs], [SWD / 2, SHT / 2, zs], [-SWD / 2, SHT / 2, zs], [0, 0, 1]), mat({ color: [0.004, 0.004, 0.006], tex: screenTex, glow: 1, rough: 0.07, env: 0.03, coat: 0.08, coatRough: 0.03 }));
  screen.position.set(0, SY, 0);
  screen.userData.noShadow = true;
  root.add(screen);
  const led = mk(cyl(0.018, 0.006, 12), mat({ color: [0.02, 0.02, 0.02], emissive: [0.2, 0.8, 1.5], rough: 0.4 }));
  led.position.set(BW / 2 - 0.24, SY - SHT / 2 - CHIN / 2, 0.004);
  root.add(led);
  const neck = mk(box(0.42, 1.32, 0.1), steel('#262b33'));
  neck.position.set(0, 0.06 + 0.66, -D - 0.03);
  root.add(neck);
  const base = rslab(1.9, 1.05, 0.07, 0.12, steel('#2b3039'));
  base.rotation.x = -Math.PI / 2;
  base.position.set(0, 0.036, -D - 0.02);
  root.add(base);
  return { root, screen };
}

function buildTower() {
  const w = 1.15;
  const h = 2.7;
  const d = 2.5;
  const sp = slabParts(w, h, d, 0.05, 0.025, 6, 3);
  const root = new THREE.Group();
  root.add(mk(sp.front, mat({ tex: cached('tower', () => tex(towerCanvas())), rough: 0.42, metal: 0.55, env: 0.35 })), mk(sp.back, plastic('#12151a')), mk(sp.side, steel('#1d2129', { rough: 0.4, metal: 0.7 })));
  const ledM = mat({ color: [0.02, 0.02, 0.02], emissive: [0.1, 0.5, 1.2], rough: 0.4 });
  const pr = mk(ring(0.085, 0.118, 0, 0.012, 28), ledM);
  pr.position.set(0, h / 2 - 0.42, d / 2 + 0.002);
  root.add(pr);
  const strip = mk(box(0.03, h * 0.6, 0.012), ledM);
  strip.position.set(-w / 2 + 0.07, -0.1, d / 2 + 0.004);
  root.add(strip);
  root.userData.led = ledM;
  return root;
}

function buildKeyboard() {
  const w = 3.7;
  const d = 1.3;
  const t = 0.13;
  const sp = slabParts(w, d, t, 0.07, 0.03, 6, 3);
  const root = new THREE.Group();
  root.add(mk(sp.front, mat({ tex: cached('keys', () => tex(keysCanvas())), rough: 0.5, env: 0.15 })), mk(sp.back, plastic('#0e1014')), mk(sp.side, plastic('#15181e')));
  root.rotation.x = -Math.PI / 2;
  return root;
}

function buildMouse() {
  const prof = Array.from({ length: 9 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 8) * Math.PI;
    return [0.3 * Math.cos(a), 0.5 * Math.sin(a)];
  });
  const m = mk(lathe(prof, 20), mat({ color: lin('#1a1d23'), rough: 0.35, env: 0.3, coat: 0.4, coatRough: 0.1 }));
  m.scale.set(1, 0.55, 1);
  return m;
}

function buildMug() {
  const root = new THREE.Group();
  const m = mat({ color: lin('#c9c2b4'), rough: 0.32, env: 0.35, coat: 0.5, coatRough: 0.08 });
  const body = mk(
    lathe(
      [
        [0.001, 0],
        [0.25, 0],
        [0.28, 0.03],
        [0.28, 0.64],
        [0.25, 0.64],
        [0.24, 0.07],
        [0.001, 0.07],
      ],
      28,
    ),
    m,
  );
  body.rotation.x = -Math.PI / 2;
  root.add(body);
  const handle = mk(ring(0.1, 0.15, -0.035, 0.035, 24), m);
  handle.rotation.y = Math.PI / 2;
  handle.position.set(0.34, 0.33, 0);
  root.add(handle);
  return root;
}

function buildDesk() {
  const root = new THREE.Group();
  const fm = mipsOf(deskCanvas(), DESK.px);
  const desk = mk(planeXZ(DESK.x0, DESK.x1, DESK.z0, DESK.z1, 0), mat({ floor: {}, double: true }));
  desk.material.floor = { cx: 0, cz: 2, r0: 80, r1: 90, color: [1, 1, 1], alpha: 1, reflect: 0.2, shadow: 0.62, uvScale: 1, ...fm };
  root.add(desk);
  const wall = mk(q4([WALL.x0, WALL.y0, WALL.z], [WALL.x1, WALL.y0, WALL.z], [WALL.x1, WALL.y1, WALL.z], [WALL.x0, WALL.y1, WALL.z], [0, 0, 1]), mat({ tex: null, rough: 0.9, env: 0.03 }));
  wall.userData.noReflect = true;
  root.add(wall);
  const mon = buildMonitor(null);
  mon.root.position.set(0, 0, MON.z);
  root.add(mon.root);
  const tower = buildTower();
  tower.position.set(3.85, 1.35, -1.15);
  root.add(tower);
  const kb = buildKeyboard();
  kb.position.set(0.1, 0.075, 1.2);
  root.add(kb);
  const mouse = buildMouse();
  mouse.position.set(2.7, 0.0, 1.35);
  root.add(mouse);
  const mug = buildMug();
  mug.position.set(-3.35, 0, 0.35);
  mug.rotation.y = 0.5;
  root.add(mug);
  return { root, screen: mon.screen, wall, tower };
}

function buildRoom() {
  const root = new THREE.Group();
  const wall = mk(q4([ROOM.x0, -1, ROOM.z0], [ROOM.x1, -1, ROOM.z0], [ROOM.x1, 14, ROOM.z0], [ROOM.x0, 14, ROOM.z0], [0, 0, 1]), mat({ tex: cached('roomwall', () => tex(wallCanvas(null))), rough: 0.9, env: 0.03 }));
  wall.userData.noReflect = true;
  root.add(wall);
  const fm = mipsOf(floorCanvas(), ROOM.px);
  const floor = mk(planeXZ(ROOM.x0, ROOM.x1, ROOM.z0, ROOM.z1, 0), mat({ floor: {}, double: true }));
  floor.material.floor = { cx: 0, cz: 6, r0: 80, r1: 90, color: [1, 1, 1], alpha: 1, reflect: 0.34, shadow: 0.5, uvScale: 4, ...fm };
  root.add(floor);
  const screenTex = cached('wallbsod', () => tex(cv(SW, SH, (g, w, h) => bsod(g, w, h, { pct: 100, qr: false }))));
  const screenM = mat({ color: [0.004, 0.004, 0.006], tex: screenTex, glow: 1, rough: 0.07, env: 0.03, coat: 0.08, coatRough: 0.03 });
  const bez = mat({ color: [0.006, 0.006, 0.009], rough: 0.16, env: 0.2 });
  const bodyM = plastic('#101216');
  const list = [];
  const { mw: MW, mh: MH, gx: GX, gy: GY, cols, rows } = ROOM;
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const x = (c - (cols - 1) / 2) * (MW + GX);
      const y = 1.25 + r * (MH + GY);
      const z = ROOM.z0 + 0.1;
      const g = new THREE.Group();
      const sp = slabParts(MW + 0.1, MH + 0.1, 0.1, 0.04, 0.015, 4, 2);
      g.add(mk(sp.front, bez), mk(sp.back, bodyM), mk(sp.side, bodyM));
      const s = mk(q4([-MW / 2, -MH / 2, 0.054], [MW / 2, -MH / 2, 0.054], [MW / 2, MH / 2, 0.054], [-MW / 2, MH / 2, 0.054], [0, 0, 1]), screenM);
      s.userData.noShadow = true;
      g.add(s);
      g.position.set(x, y, z);
      root.add(g);
      const rank = Math.abs(r - (rows - 1) / 2) + Math.abs(c - (cols - 1) / 2);
      list.push({ i: r * cols + c, rank, corners: [[x - MW / 2, y + MH / 2, z + 0.054], [x + MW / 2, y + MH / 2, z + 0.054], [x + MW / 2, y - MH / 2, z + 0.054], [x - MW / 2, y - MH / 2, z + 0.054]] });
    }
  return { root, list };
}

// ------------------------------------------------------------------ the plates
const SCREENS = {
  bsod: (g, w, h) => bsod(g, w, h, { pct: 100 }),
  sensor: (g, w, h) => sensorWin(g, w, h, {}),
  grid: (g, w, h) => gridScreen(g, w, h, { cells: 21, filled: 0, label: '21 KOLOM' }),
  safe: (g, w, h) => safeMode(g, w, h),
  desk: (g, w, h) => desktop(g, w, h, { clock: '08:30' }),
};
const PLATES = {
  // the hook: the desk, three-quarter view from the right
  hero: { cam: { look: [0.35, 1.62, 0], yaw: 15, pitch: 9, dist: 21, fov: 30 }, blur: 0.5, focus: [0, 2.0, -1.0], screen: 'bsod', glow: 'rgba(50,130,255,0.5)', spot: [0.5, 1.2, 2.6], led: [0.15, 0.5, 1.4] },
  // "di mana-mana": the wall of monitors
  wall: { cam: { look: [0.4, 5.15, -1.9], yaw: 30, pitch: 1, dist: 30, fov: 30 } },
  // the sender: the desk from the left
  side: { cam: { look: [-0.05, 1.55, 0], yaw: -21, pitch: 10, dist: 20, fov: 30 }, blur: 0.5, focus: [0, 2.0, -1.0], screen: 'sensor', glow: 'rgba(60,150,220,0.3)', spot: [0.6, 1.0, 1.4], led: [0.2, 0.9, 0.6] },
  // the 21 columns: frontal on the screen
  front: { cam: { look: [0, 2.0, -1.0], yaw: 0, pitch: 3, dist: 16, fov: 30 }, screen: 'grid', glow: 'rgba(40,170,150,0.26)', spot: [0.3, 0.9, 0.8], led: [0.1, 0.9, 0.7] },
  // the repair: closer, almost frontal
  safe: { cam: { look: [0.2, 1.9, 0], yaw: 7, pitch: 7, dist: 16.5, fov: 30 }, blur: 0.4, focus: [0, 2.0, -1.0], screen: 'safe', glow: 'rgba(200,210,230,0.12)', spot: [0.5, 0.55, 0.65], led: [0.9, 0.7, 0.2] },
  // the lessons: the desk from the left, wider
  ok: { cam: { look: [-0.05, 1.62, 0], yaw: -13, pitch: 9, dist: 21, fov: 30 }, blur: 0.5, focus: [0, 2.0, -1.0], screen: 'desk', glow: 'rgba(70,200,160,0.3)', spot: [0.6, 1.3, 1.1], led: [0.2, 0.9, 0.6] },
};
const LIGHTS = {
  desk: { key: { dir: [-0.45, 0.75, 0.48], col: [0.3, 0.31, 0.36] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.1, 0.11, 0.15] }, rim: { dir: [-0.1, 0.35, -0.93], col: [0.3, 0.34, 0.44] }, sky: [0.07, 0.08, 0.11], gnd: [0.03, 0.03, 0.04] },
  wall: { key: { dir: [-0.3, 0.8, 0.5], col: [0.16, 0.2, 0.32] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.06, 0.08, 0.14] }, rim: { dir: [0.2, 0.4, -0.9], col: [0.2, 0.26, 0.4] }, sky: [0.05, 0.06, 0.1], gnd: [0.02, 0.03, 0.05] },
};
const softbox = (n, c, a, b, ha, hb, col) => ({ n, c, a, b, ha, hb, col });
const BOXES = {
  desk: [softbox([0, -1, 0], [0, 60, 12], [1, 0, 0], [0, 0, 1], 30, 26, [0.34, 0.35, 0.39]), softbox([-1, 0, 0], [70, 22, 0], [0, 1, 0], [0, 0, 1], 12, 22, [0.2, 0.26, 0.4]), softbox([1, 0, 0], [-62, 22, 8], [0, 1, 0], [0, 0, 1], 12, 22, [0.36, 0.33, 0.3]), softbox([0, 0, -1], [0, 16, 80], [1, 0, 0], [0, 0, 1], 30, 20, [0.1, 0.11, 0.14])],
  wall: [softbox([0, -1, 0], [0, 60, 12], [1, 0, 0], [0, 0, 1], 30, 26, [0.2, 0.25, 0.38]), softbox([0, 0, -1], [0, 16, 80], [1, 0, 0], [0, 0, 1], 30, 20, [0.06, 0.08, 0.14])],
};

export function createSet(K) {
  const { ctx } = K;
  const desk = buildDesk();
  const room = buildRoom();
  let R = null;
  const raster = () => R || (R = new Raster(PW, PH, 2));
  const plates = createPlates({ dir: globalThis.__STUDIO?.platesDir || null, sig: globalThis.__STUDIO?.sig || '', max: 8 });

  function build(key) {
    const cfg = PLATES[key];
    const isWall = key === 'wall';
    const root = isWall ? room.root : desk.root;
    if (!isWall) {
      desk.screen.material.tex = cached(`screen:${cfg.screen}`, () => tex(cv(SW, SH, SCREENS[cfg.screen])));
      desk.wall.material.tex = cached(`wall:${cfg.glow}`, () => tex(wallCanvas(cfg.glow)));
      desk.tower.userData.led.emissive = cfg.led;
    }
    const pos = orbitPos(cfg.cam.look, cfg.cam.yaw, cfg.cam.pitch, cfg.cam.dist);
    const r = raster();
    r.setCamera(pos, cfg.cam.look, cfg.cam.fov);
    r.lights(LIGHTS[isWall ? 'wall' : 'desk']);
    r.softboxes = BOXES[isWall ? 'wall' : 'desk'];
    r.rimK = 0.5;
    const o = { floorY: 0, shadow: 0.6, blur: 4, reflectBlur: 2, ao: 0.85, aoRadius: 0.6 };
    if (cfg.blur) {
      const d = [0, 1, 2].map((j) => cfg.cam.look[j] - pos[j]);
      const l = Math.hypot(d[0], d[1], d[2]) || 1;
      o.dof = { focus: Math.max(0.1, [0, 1, 2].reduce((s, j) => s + (cfg.focus[j] - pos[j]) * d[j], 0) / l), strength: cfg.blur, max: 18 };
    }
    if (cfg.spot) {
      // the light of the screen on the keyboard and the desk
      o.spots = [{ pos: [0, MON.y, MON.z + 0.06], dir: norm([0, -0.5, 0.87]), cos0: Math.cos(0.5), cos1: Math.cos(1.05), col: cfg.spot, range: 11 }];
      o.sm = { center: [0, 1, 0.5], half: 9 };
      o.vol = { density: 0.03, anisotropy: 0.3, time: 0, noise: 0.2, steps: 10, maxDist: 14 };
    }
    r.render(root, o);
    const c = mkCanvas(PW, PH);
    r.blit(c.getContext('2d'), { alpha: 1 });
    return c;
  }

  // ---- where the screens are on the frame (the projection of the plate camera, without the rasteriser)
  const quads = new Map();
  const _v = new THREE.Vector3();
  const project = (W, H) => {
    const cam = new THREE.Vector3();
    const V = new THREE.Matrix4();
    let f = 1;
    return {
      set(pos, target, fov) {
        cam.set(pos[0], pos[1], pos[2]);
        V.lookAt(cam, _v.set(target[0], target[1], target[2]), THREE.Object3D.DEFAULT_UP).setPosition(cam).invert();
        f = H / 2 / Math.tan((fov * Math.PI) / 360);
      },
      at(p) {
        const e = V.elements;
        const vx = e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12];
        const vy = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13];
        const iw = -1 / (e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]);
        return { x: W / 2 + vx * iw * f - M, y: H * 0.45 - vy * iw * f - M };
      },
    };
  };
  const quadOf = (key) => {
    if (!quads.has(key)) {
      const cfg = PLATES[key];
      const pr = project(PW, PH);
      pr.set(orbitPos(cfg.cam.look, cfg.cam.yaw, cfg.cam.pitch, cfg.cam.dist), cfg.cam.look, cfg.cam.fov);
      if (key === 'wall') quads.set(key, room.list.map((m) => ({ i: m.i, rank: m.rank, q: m.corners.map(pr.at) })));
      else {
        const { w, h, y, z } = MON;
        quads.set(key, [[-w / 2, y + h / 2, z + 0.004], [w / 2, y + h / 2, z + 0.004], [w / 2, y - h / 2, z + 0.004], [-w / 2, y - h / 2, z + 0.004]].map(pr.at));
      }
    }
    return quads.get(key);
  };

  const get = (key) => plates.get(key, () => build(key));
  const softCache = new Map();
  /** A blurred copy of a plate (for the backgrounds of the figures and cards). */
  const soft = (key) => {
    if (!softCache.has(key)) {
      const s = mkCanvas(Math.round(PW / 7), Math.round(PH / 7));
      const g = s.getContext('2d');
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(get(key), 0, 0, s.width, s.height);
      softCache.set(key, s);
    }
    return softCache.get(key);
  };

  /**
   * Which plate is on screen at t. seq = [[time, key], ...]; the plate of the last entry that has
   * started is shown and fades in over the one before it.
   */
  const view = (t, seq, fade = 0.45) => {
    let i = 0;
    while (i < seq.length - 1 && t >= seq[i + 1][0]) i++;
    const a = i === 0 ? 1 : K.E.inOutCubic(K.prog(t, seq[i][0], seq[i][0] + fade));
    return { key: seq[i][1], prev: i > 0 ? seq[i - 1][1] : null, a };
  };
  /** Draw the plate of a view. o.soft: blurred; o.dim: darken by this much. */
  const show = (v, o = {}) => {
    if (v.prev && v.a < 1) ctx.drawImage(get(v.prev), -M, -M);
    ctx.save();
    ctx.globalAlpha *= v.a;
    if (o.soft) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(o.soft ? soft(v.key) : get(v.key), -M, -M);
    if (o.dim) {
      ctx.fillStyle = `rgba(4,6,10,${o.dim})`;
      ctx.fillRect(-M, -M, PW, PH);
    }
    ctx.restore();
  };

  const content = mkCanvas(SW, SH);
  const g2 = content.getContext('2d');
  const drawInto = (draw) => {
    g2.setTransform(1, 0, 0, 1, 0, 0);
    g2.globalAlpha = 1;
    g2.globalCompositeOperation = 'source-over';
    draw(g2, SW, SH);
  };
  /**
   * The screen of the monitor of a desk plate: draw(g, w, h). A second content can be faded in over
   * the first one (mix 0..1), so that a change of screen is never a one-frame jump.
   */
  const screen = (v, draw, draw2 = null, mix = 0) => {
    drawInto(draw);
    ctx.save();
    ctx.globalAlpha *= v.a;
    warp(ctx, content, quadOf(v.key));
    ctx.restore();
    if (draw2 && mix > 0.001) {
      drawInto(draw2);
      ctx.save();
      ctx.globalAlpha *= v.a * Math.min(1, mix);
      warp(ctx, content, quadOf(v.key));
      ctx.restore();
    }
  };
  /**
   * A sequence of screen contents [[time, draw], ...]: the content of the last entry that has started,
   * faded in over the one before it.
   */
  const screenSeq = (v, t, seq, fade = 0.25) => {
    let i = 0;
    while (i < seq.length - 1 && t >= seq[i + 1][0]) i++;
    if (i > 0 && t < seq[i][0] + fade) screen(v, seq[i - 1][1], seq[i][1], K.prog(t, seq[i][0], seq[i][0] + fade));
    else screen(v, seq[i][1]);
  };
  /** The screens of the wall: draw(g, w, h, index, rank). */
  const wall = (v, draw) => {
    ctx.save();
    ctx.globalAlpha *= v.a;
    for (const m of quadOf('wall')) {
      drawInto((g, w, h) => draw(g, w, h, m.i, m.rank));
      warp(ctx, content, m.q, 10);
    }
    ctx.restore();
  };

  return {
    M, PW, PH, MON, plates: Object.keys(PLATES),
    get, view, show, screen, screenSeq, wall, quadOf,
    /** Build every plate (the `plates` mode of the renderer); returns how many there are. */
    warm() {
      for (const k of Object.keys(PLATES)) get(k);
      return Object.keys(PLATES).length;
    },
  };
}
