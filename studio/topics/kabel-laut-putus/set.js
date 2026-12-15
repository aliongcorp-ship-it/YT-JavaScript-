// set.js — the home desk of this short: an oak desk under a panelled wall, the phone on its stand,
// a Wi-Fi router, the submarine cable in its layers, a model of the sea with a ship and an anchor,
// the network board and a satellite. Six zones along x (40 units apart): the hook, the cable and
// its layers, why cables break, why the internet slows down, how a cable is repaired and what to
// do about it. Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, mat } from '../../web/engine/pro3d.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { TAU, mk, mkCanvas, cv, seeded, planeXZ, mipsOf } from './geo.js';
import { SEAT, LAMP, SEA, buildWall, buildStand, seatPhone, buildPlaque, buildToken, buildRouter, buildCableCut, buildRuler, buildFlag, buildBrokenCable, buildDiorama, buildAnchor, buildLine, buildShip, buildBoard, buildSatellite, buildTiles, buildLeanCard } from './stage.js';
import { drawPhone, drawBoard } from './screens.js';

export const ZONES = { hook: 0, cause: 40, scale: 80, trap: 120, guard: 160, sum: 200 };
/** The desk top. */
export const TABLE = { x0: -7, x1: 7, z0: -3.6, z1: 5, px: 256 };
/** Where the standing props of each zone are (zone-local); mount: null takes the phone off the desk. */
const REST = {
  hook: { mount: [0, 0, 0], router: [1.7, 0, -2.4], broken: [2.75, 0, 1.3] },
  cause: { mount: null, cable: [0.2, 0, 0.1], sat: [1.25, 0, -1.6], ruler: [-1.72, 0, 0.1] },
  scale: { mount: null, sea: [0, 0, 0.75], ship: [-0.4, SEA.wy + 0.025, 0.3], anchor: [0.12, 1.35, 0.98], tiles: [4.6, 0, 0.6] },
  trap: { mount: null, board: [0, 0, -0.3] },
  guard: { mount: null, sea: [0, 0, 0.75], ship: [-0.22, SEA.wy + 0.025, 0.3], sat: [1.55, 0, 2.0] },
  sum: { mount: [-1.7, 0, 0], board: [2.8, 0, -0.5] },
};
/** The labels on the poles behind the cable (zone cause), from left to right. */
const FLAGS = [
  ['PLASTIK', '#3a414a'],
  ['BAJA', '#8d949e'],
  ['TEMBAGA', '#c97b45'],
  ['SERAT KACA', '#5aa9f0'],
];
/** Where the flags stand behind the cable: [x, z] (zone-local). */
export const FLAG_POS = [
  [-0.95, -0.5],
  [-0.12, -0.5],
  [0.72, -0.5],
  [1.62, -0.5],
];
/** Where token i (0..3) stands in the row in front of the phone (zone sum). */
export const tokenPos = (i) => [-1.7 + (i - 1.5) * 0.5, 0, 1.95 + 0.07 * Math.abs(i - 1.5)];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const prog = (t, a, b) => clamp01((t - a) / (b - a));
const out3 = (x) => 1 - Math.pow(1 - x, 3);
const in3 = (x) => x * x * x;

// ------------------------------------------------------------------ the desk top
function deskCanvas() {
  const { x0, x1, z0, z1, px } = TABLE;
  const W = (x1 - x0) * px;
  const H = (z1 - z0) * px;
  return cv(W, H, (g) => {
    const rnd = seeded(43);
    g.fillStyle = '#a87b51';
    g.fillRect(0, 0, W, H);
    // boards along x, each with its own tone
    const boards = 6;
    const bh = H / boards;
    for (let b = 0; b < boards; b++) {
      const tone = (rnd() - 0.5) * 0.16;
      g.fillStyle = tone > 0 ? `rgba(255,236,200,${tone})` : `rgba(40,20,5,${-tone})`;
      g.fillRect(0, b * bh, W, bh);
    }
    // the grain: long wavy streaks
    for (let i = 0; i < 5200; i++) {
      const y = rnd() * H;
      const xs = rnd() * W;
      const len = W * (0.04 + rnd() * 0.3);
      const a = (rnd() - 0.5) * 10;
      g.strokeStyle = rnd() > 0.35 ? `rgba(70,38,16,${0.04 + rnd() * 0.1})` : `rgba(255,232,196,${0.03 + rnd() * 0.06})`;
      g.lineWidth = 0.8 + rnd() * 2.2;
      g.beginPath();
      g.moveTo(xs, y);
      g.bezierCurveTo(xs + len * 0.3, y + a, xs + len * 0.6, y - a, xs + len, y + (rnd() - 0.5) * 6);
      g.stroke();
    }
    // a few knots
    for (let i = 0; i < 26; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      for (let r = 14; r > 2; r -= 3) {
        g.strokeStyle = `rgba(60,32,14,${0.1 + (14 - r) * 0.02})`;
        g.lineWidth = 1.5;
        g.beginPath();
        g.ellipse(x, y, r * 1.8, r, 0, 0, TAU);
        g.stroke();
      }
    }
    // the seams of the boards
    for (let b = 1; b < boards; b++) {
      g.fillStyle = 'rgba(30,16,6,0.55)';
      g.fillRect(0, b * bh - 1.5, W, 3);
      g.fillStyle = 'rgba(255,236,200,0.1)';
      g.fillRect(0, b * bh + 1.5, W, 1.5);
    }
    // the warm pool of the key light (from the upper left) and the fall-off to the right
    const X = (x) => (x - x0) * px;
    const Y = (z) => (z - z0) * px;
    const pool = g.createRadialGradient(X(-0.7), Y(0.7), 20, X(-0.7), Y(0.7), px * 4.2);
    pool.addColorStop(0, 'rgba(255,238,204,0.22)');
    pool.addColorStop(0.55, 'rgba(255,232,196,0.07)');
    pool.addColorStop(1, 'rgba(255,232,196,0)');
    g.fillStyle = pool;
    g.fillRect(0, 0, W, H);
    const sh = g.createLinearGradient(0, 0, W, 0);
    sh.addColorStop(0.45, 'rgba(10,12,16,0)');
    sh.addColorStop(1, 'rgba(10,12,16,0.45)');
    g.fillStyle = sh;
    g.fillRect(0, 0, W, H);
  });
}

// ------------------------------------------------------------------ the leaning cards
/** Text that shrinks until it fits maxW. */
function fitText(g, str, x, y, size, maxW, weight, family, color, align = 'center') {
  g.font = `${weight} ${size}px ${family}`;
  const w = g.measureText(str).width;
  if (w > maxW) size = Math.floor((size * maxW) / w);
  g.font = `${weight} ${size}px ${family}`;
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
/** A report card: a coloured head, a big figure and one or two lines under it. */
const report = ({ head, headColor = '#2f6fb3', big, bigColor = '#1b1e24', sub, sub2 }) => (g, w, h) => {
  g.fillStyle = '#f4efe4';
  g.fillRect(0, 0, w, h);
  g.fillStyle = headColor;
  g.fillRect(0, 0, w, h * 0.22);
  fitText(g, head, w * 0.07, h * 0.115, Math.round(h * 0.105), w * 0.86, 700, 'JBMono', '#f4efe4', 'left');
  fitText(g, big, w / 2, h * (sub2 ? 0.5 : 0.54), Math.round(h * (sub2 ? 0.3 : 0.36)), w * 0.88, 800, 'InterTight', bigColor);
  fitText(g, sub, w / 2, h * (sub2 ? 0.775 : 0.865), Math.round(h * 0.085), w * 0.88, 600, 'Inter', '#5a5f68');
  if (sub2) fitText(g, sub2, w / 2, h * 0.905, Math.round(h * 0.075), w * 0.88, 600, 'Inter', '#5a5f68');
};
const RED = '#b0483a';
const CARDS = {
  okt: { w: 1.3, h: 0.8, draw: report({ head: 'KABEL PUTUS', headColor: RED, big: '2 OKT 2026', sub: 'Filipina–Singapura' }) },
  nov: { w: 1.3, h: 0.8, draw: report({ head: 'KABEL PUTUS', headColor: RED, big: '18 NOV 2026', sub: 'Pakistan · SEA-ME-WE 5' }) },
  p99: { w: 1.3, h: 0.8, draw: report({ head: 'LALU LINTAS ANTARBENUA', big: '99%', sub: 'lewat kabel bawah laut' }) },
  s600: { w: 1.5, h: 0.8, draw: report({ head: 'KABEL DUNIA', big: '600+', sub: 'sistem kabel aktif', sub2: '1,5 juta kilometer' }) },
  p80: { w: 1.3, h: 1.0, draw: report({ head: 'PENYEBAB GANGGUAN', headColor: RED, big: '80%', sub: 'jangkar & alat tangkap ikan', sub2: '20% gempa & lainnya' }) },
  n150: { w: 1.7, h: 0.95, draw: report({ head: 'ICPC · LAPORAN TAHUNAN', big: '150–200', sub: 'gangguan kabel per tahun' }) },
  luar: { w: 1.45, h: 0.8, draw: report({ head: 'SERVER LUAR NEGERI', headColor: RED, big: 'LAMBAT', bigColor: RED, sub: 'jalur panjang & padat' }) },
  lokal: { w: 1.45, h: 0.8, draw: report({ head: 'SERVER LOKAL', headColor: '#2f8a5f', big: 'NORMAL', bigColor: '#2f8a5f', sub: 'tidak lewat kabel laut' }) },
  g300: { w: 1.5, h: 0.9, draw: report({ head: 'FILIPINA–SINGAPURA', headColor: RED, big: '300 Gbps', sub: 'kapasitas yang hilang' }) },
  m3: { w: 1.4, h: 0.9, draw: report({ head: 'RATA-RATA', big: '±3 MINGGU', sub: 'kapal baru berlayar' }) },
  pak: { w: 1.4, h: 0.95, draw: report({ head: 'PAKISTAN · SEA-ME-WE 5', headColor: RED, big: '10 HARI', sub: '18–28 November 2026' }) },
  m3400: { w: 1.4, h: 0.95, draw: report({ head: 'INDONESIA · PALAPA RING', headColor: RED, big: '3.400 M', sub: 'rusak setelah gempa', sub2: 'dijaga satelit' }) },
};
/** The cards of each zone, in the order the scenes use them. */
const ZONE_CARDS = {
  hook: ['okt', 'nov'],
  cause: ['p99', 's600'],
  scale: ['p80', 'n150'],
  trap: ['luar', 'lokal', 'g300'],
  guard: ['m3', 'pak', 'm3400'],
  sum: [],
};
const ZONE_PLAQUES = {
  hook: [
    { icon: 'signal', text: 'SINYAL\nPENUH' },
    { icon: 'wifi', text: 'INTERNET\nLEMOT' },
  ],
};

// ------------------------------------------------------------------ props in motion
/**
 * A plaque pops up at t0 and leaves at t1. o: pos [x, y, z], yaw, hex (band colour), k (band 0..1),
 * scale. Returns its scale (0 while it is away).
 */
export function plaque(K, b, t, t0, t1 = Infinity, o = {}) {
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(prog(t, t1, t1 + 0.3)));
  // below 12 % it would only be a dark speck on the desk
  if (k <= 0.12) return 0;
  const at = o.pos || [0, 0, 1.6];
  b.visible = true;
  b.position.set(at[0], at[1] + (1 - Math.min(1, k)) * 0.5, at[2]);
  b.rotation.set(0, o.yaw ?? -at[0] * 0.12, 0);
  b.scale.setScalar(k * (o.scale ?? 1));
  b.userData.lit(o.k ?? K.E.outCubic(prog(t, t0 + 0.1, t0 + 0.4)), o.hex || '#ffd166');
  return k;
}
/**
 * A label on a pole pops up at t0 and leaves at t1. at: [x, z] of its foot (zone-local).
 */
export function flag(K, b, t, t0, t1 = Infinity, at = [0, 0]) {
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(prog(t, t1, t1 + 0.3)));
  // below 12 % it would only be a dark speck on the desk
  if (k <= 0.12) return 0;
  b.visible = true;
  b.position.set(at[0], (1 - Math.min(1, k)) * 0.5, at[1]);
  b.scale.setScalar(k);
  return k;
}
/** The token of step n (1..4) pops up at t0 and leaves at t1; o.hex lights its rim. */
export function stepToken(K, ST, t, n, t0, t1 = Infinity, o = {}) {
  const tk = ST.props().tokens[n - 1];
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(prog(t, t1, t1 + 0.3)));
  // below 12 % it would only be a dark speck on the desk
  if (k <= 0.12) return;
  const at = o.pos || tokenPos(n - 1);
  tk.visible = true;
  tk.position.set(at[0], (1 - Math.min(1, k)) * 0.5, at[2]);
  tk.rotation.set(0, -at[0] * 0.1, 0);
  tk.scale.setScalar(k);
  tk.userData.lit(K.E.outCubic(prog(t, t0, t0 + 0.3)), o.hex || '#ffd166');
}
/**
 * A card that leans on the desk pops up at t0 and leaves at t1. o: pos [x, y, z], yaw, hex (band
 * colour), k (band 0..1), lit (when the band lights up, default t0 + 0.1).
 */
export function card(K, b, t, t0, t1 = Infinity, o = {}) {
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(prog(t, t1, t1 + 0.3)));
  // below 12 % it would only be a dark speck on the desk
  if (k <= 0.12) return 0;
  const at = o.pos || [0, 0, 1.5];
  b.visible = true;
  b.position.set(at[0], at[1] + (1 - Math.min(1, k)) * 0.5, at[2]);
  b.rotation.set(0, o.yaw ?? 0, 0);
  b.scale.setScalar(k);
  const tl = o.lit ?? t0 + 0.1;
  b.userData.lit(K.E.outCubic(prog(t, tl, tl + 0.3)), o.hex || '#ffd166');
  return k;
}
/**
 * The tiles of the grid: tile n (row-major) drops in at t0 + n * dt. o.max: only the first max tiles
 * take part; o.from: the tiles before this number are already there.
 */
export function tiles(K, p, t, o = {}) {
  let any = false;
  p.tiles.userData.tiles.forEach((tl, n) => {
    if (n >= (o.max ?? Infinity)) {
      tl.mesh.visible = false;
      return;
    }
    const a = n < (o.from ?? 0) ? -1e9 : (o.t0 ?? 0) + n * (o.dt ?? 0.03);
    const e = K.E.outCubic(prog(t, a, a + 0.3));
    if (e <= 0) {
      tl.mesh.visible = false;
      return;
    }
    const sc = 0.5 + 0.5 * e;
    // below 12 % a tile would only be a speck on the desk
    if (sc < 0.12) {
      tl.mesh.visible = false;
      return;
    }
    tl.mesh.visible = true;
    any = true;
    tl.mesh.position.y = 0.03 + (1 - e) * 0.22;
    tl.mesh.scale.setScalar(sc);
  });
  p.tiles.visible = any;
}

// ------------------------------------------------------------------ the set
export function buildSet(K) {
  const root = new THREE.Group();
  const Z = {};
  const P = {};
  for (const [name, x] of Object.entries(ZONES)) {
    Z[name] = new THREE.Group();
    Z[name].position.x = x;
    Z[name].visible = false;
    root.add(Z[name]);
  }

  // ---- desk, wall and props: one of each per zone
  const fm = mipsOf(deskCanvas(), TABLE.px);
  const floors = {};
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x + TABLE.x0, x + TABLE.x1, TABLE.z0, TABLE.z1, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 1, r0: 40, r1: 44, color: [1, 1, 1], alpha: 1, reflect: 0.12, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const g = Z[name];
    const p = {};
    p.wall = buildWall();
    p.mount = new THREE.Group();
    p.stand = buildStand();
    p.phone = seatPhone(buildPhone());
    p.mount.add(p.stand, p.phone);
    g.add(p.wall, p.mount);
    p.cards = (ZONE_CARDS[name] || []).map((k) => buildLeanCard(CARDS[k]));
    p.plaques = (ZONE_PLAQUES[name] || []).map((o) => buildPlaque(o));
    // (a zone without cards and plaques would call add() with nothing, and three.js logs that as an error)
    if (p.cards.length + p.plaques.length) g.add(...p.cards, ...p.plaques);
    if (name === 'hook') {
      p.router = buildRouter();
      p.broken = buildBrokenCable();
      g.add(p.router, p.broken);
    } else if (name === 'cause') {
      p.cable = buildCableCut();
      p.ruler = buildRuler();
      p.flags = FLAGS.map(([s, hex]) => buildFlag(s, hex));
      p.sat = buildSatellite();
      g.add(p.cable, p.ruler, ...p.flags, p.sat);
    } else if (name === 'scale') {
      p.sea = buildDiorama();
      p.ship = buildShip({ kind: 'cargo' });
      p.anchor = buildAnchor();
      p.line = buildLine();
      p.tiles = buildTiles(8, 5, 0.44);
      g.add(p.sea, p.ship, p.anchor, p.line, p.tiles);
    } else if (name === 'trap') {
      p.board = buildBoard();
      g.add(p.board);
    } else if (name === 'guard') {
      p.sea = buildDiorama();
      p.ship = buildShip({ kind: 'repair' });
      p.line = buildLine();
      p.sat = buildSatellite();
      g.add(p.sea, p.ship, p.line, p.sat);
    } else if (name === 'sum') {
      p.board = buildBoard();
      p.tokens = [1, 2, 3, 4].map((n) => buildToken(n));
      g.add(p.board, ...p.tokens);
    }
    P[name] = p;
  }

  // ---- lighting: a warm key from the upper left (LAMP), a cool fill from the right, a rim from behind
  const r3d = K.r3d;
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [0.52, 0.51, 0.48] },
    { n: [-1, 0, 0], c: [x + 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.33, 0.4, 0.56] },
    { n: [1, 0, 0], c: [x - 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.65, 0.585, 0.49] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 20, col: [0.13, 0.14, 0.17] },
  ];
  const LDIR = (() => {
    const d = [0.35 - LAMP[0], 0.6 - (LAMP[1] + 0.1), 0.55 - LAMP[2]];
    const l = Math.hypot(d[0], d[1], d[2]);
    return d.map((v) => v / l);
  })();
  let cur = '';
  const apply = () => {
    r3d.lights({ key: { dir: [-0.45, 0.75, 0.48], col: [0.33, 0.32, 0.31] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.16, 0.18, 0.23] }, rim: { dir: [-0.1, 0.35, -0.93], col: [0.39, 0.44, 0.53] }, sky: [0.12, 0.13, 0.16], gnd: [0.06, 0.06, 0.06] });
    r3d.softboxes = boxes(ZONES[cur] || 0);
    r3d.rimK = 0.5;
  };
  /** Switch the stage: one of ZONES. */
  const zone = (name) => {
    if (name === cur) return;
    cur = name;
    for (const k of Object.keys(ZONES)) {
      const on = k === name;
      Z[k].visible = on;
      floors[k].visible = on;
    }
    apply();
  };
  /** A rig camera written in the zone's own frame (x = 0 at its centre), moved to the current zone. */
  const cam = (c) => {
    const zx = ZONES[cur] || 0;
    return { ...c, pos: [c.pos[0] + zx, c.pos[1], c.pos[2]], target: [c.target[0] + zx, c.target[1], c.target[2]] };
  };
  /** Zone-local world point -> canvas pixel (camera of the last draw3d). */
  const pt = (x, y, z) => K.P(x + (ZONES[cur] || 0), y, z);

  /** Render options for draw3d; o.sprites = 3D particles (zone-local points). */
  const fx = (t, o = {}) => {
    apply();
    const zx = ZONES[cur] || 0;
    return {
      sprites: (o.sprites || []).map((s) => ({ ...s, p: [s.p[0] + zx, s.p[1], s.p[2]] })),
      spots: [{ pos: [zx + LAMP[0], LAMP[1] + 0.1, LAMP[2]], dir: LDIR, cos0: Math.cos(0.5), cos1: Math.cos(0.95), col: [3.0, 2.25, 1.4], range: 13 }],
      vol: { density: 0.06, anisotropy: 0.3, time: t, noise: 0.25, steps: 12, maxDist: 15 },
      sm: { center: [zx, 1, 0], half: 12 },
      fog: null,
    };
  };

  // ---- screens: the phone and the network board
  const uiKey = new Map();
  const uiTmp = new Map();
  /** The screen of a device: draw(g, w, h, o); from = the screen it fades in over. */
  const ui = (dev, draw, o, from = null) => {
    const key = JSON.stringify([o, from]);
    if (uiKey.get(dev) === key) return;
    uiKey.set(dev, key);
    if (from && !uiTmp.has(dev)) {
      const px = dev.userData.px || SCREEN_PX;
      uiTmp.set(dev, mkCanvas(px.w, px.h).getContext('2d'));
    }
    dev.userData.setScreen((g, w, h) => {
      const x = from ? o.x ?? 1 : 1;
      if (x >= 1) {
        draw(g, w, h, o);
        return;
      }
      // The new screen is drawn on a canvas of its own and laid over the old one: the painters set
      // the alpha of their layers themselves, so they cannot be faded through the context they draw into.
      draw(g, w, h, from);
      const t = uiTmp.get(dev);
      t.setTransform(1, 0, 0, 1, 0, 0);
      t.globalAlpha = 1;
      t.globalCompositeOperation = 'source-over';
      t.clearRect(0, 0, w, h);
      draw(t, w, h, o);
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = x;
      g.drawImage(t.canvas, 0, 0);
      g.restore();
    });
  };
  /**
   * A sequence of screens: seq = [[t0, options], ...] in time order. The last one that has started
   * is on screen; for d seconds after it starts it fades in over the one before (or over `first`).
   */
  const screens = (dev, draw, t, seq, first = null, d = 0.4) => {
    let i = 0;
    while (i < seq.length && t >= seq[i][0]) i++;
    if (i === 0) return ui(dev, draw, first || seq[0][1]);
    const now = seq[i - 1][1];
    const prev = i > 1 ? seq[i - 2][1] : first;
    if (prev && t < seq[i - 1][0] + d) ui(dev, draw, { ...now, x: K.E.inOutCubic(prog(t, seq[i - 1][0], seq[i - 1][0] + d)) }, prev);
    else ui(dev, draw, now);
  };

  const resetProp = (b) => {
    b.visible = false;
    b.position.set(0, 0, 0);
    b.rotation.set(0, 0, 0);
    b.scale.setScalar(1);
  };
  /** Put the props of the current zone back to their rest state; every shot then sets what it shows. */
  const begin = () => {
    const p = P[cur];
    const r = REST[cur];
    for (const k of ['broken', 'ruler', 'flags', 'cards', 'plaques', 'tokens', 'tiles', 'anchor', 'line']) if (p[k]) (Array.isArray(p[k]) ? p[k] : [p[k]]).forEach(resetProp);
    for (const b of p.plaques) b.userData.lit(0);
    for (const b of p.cards) b.userData.lit(0);
    if (p.tokens) for (const b of p.tokens) b.userData.lit(0);
    if (p.tiles) p.tiles.userData.tiles.forEach((tl) => (tl.mesh.visible = false));
    p.mount.visible = !!r.mount;
    p.mount.position.set(...(r.mount || [0, 0, 0]));
    p.mount.rotation.set(0, 0, 0);
    p.mount.scale.setScalar(1);
    seatPhone(p.phone);
    p.phone.visible = true;
    for (const k of ['router', 'cable', 'sat', 'sea', 'ship', 'board']) {
      if (!p[k]) continue;
      p[k].visible = true;
      p[k].position.set(...r[k]);
      p[k].rotation.set(0, 0, 0);
      p[k].scale.setScalar(1);
    }
    if (p.router) for (let i = 0; i < 5; i++) p.router.userData.led(i, 0);
    if (p.cable) p.cable.userData.glow(0);
    if (p.sat) p.sat.userData.lit(0);
    if (p.sea) p.sea.userData.cable({});
    if (p.board) p.board.userData.setScreen(null);
  };
  const local = (p) => [p[0] - (ZONES[cur] || 0), p[1], p[2]];

  return {
    root, Z, P, DIM, SCREEN_PX, TABLE, REST,
    drawPhone, drawBoard, ui, screens, begin, zone, fx, cam, pt,
    /** Zone-local point of a pixel of the phone screen (360 x 776). */
    px: (ph, sx, sy) => local(K.at(ph, (sx / SCREEN_PX.w - 0.5) * (DIM.w - 0.06), (0.5 - sy / SCREEN_PX.h) * (DIM.h - 0.06), DIM.d / 2 + 0.004)),
    /** World point (with the zone offset) -> the zone's own frame. */
    local,
    /** A zone-local point -> world. */
    world: (p) => [p[0] + (ZONES[cur] || 0), p[1], p[2]],
    /** The props of the current zone. */
    props: () => P[cur],
    get zoneName() {
      return cur;
    },
  };
}
