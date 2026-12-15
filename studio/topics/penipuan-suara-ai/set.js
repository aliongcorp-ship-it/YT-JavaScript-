// set.js — the home desk of this short: an oak desk under a panelled wall, the phone on its
// stand, a laptop on the right and a smart speaker beside the phone. Six zones along x (40 units
// apart): the hook, how the voice is cloned, the scale in Indonesia, the urgency trap, the six
// ways to protect yourself and the lesson.
// Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, mat } from '../../web/engine/pro3d.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { TAU, mk, mkCanvas, cv, seeded, planeXZ, mipsOf } from './geo.js';
import { SEAT, LAMP, TOKEN, LAPTOP, buildWall, buildStand, seatPhone, buildPlaque, buildToken, buildSafe, buildPassCard, buildLaptop, buildSpeaker, buildClock, buildBar, buildTiles, buildMoney, buildLeanCard, buildFinger } from './stage.js';
import { drawPhone, drawLaptop } from './screens.js';

export const ZONES = { hook: 0, cause: 40, scale: 80, trap: 120, guard: 160, sum: 200 };
/** The desk top. */
export const TABLE = { x0: -7, x1: 7, z0: -3.6, z1: 5, px: 256 };
/** Pixels of the laptop screen. */
export const LAPTOP_PX = { w: 960, h: 600 };
/** Where the props stand (zone-local). */
export const POS = {
  laptop: [3.6, 0, -0.7],
  speaker: [1.3, 0, -0.1],
  clock: [5.55, 0, -0.3],
  cardA: [-1.4, 0, 1.45],
  cardB: [3.1, 0, 0.4],
  safe: [1.05, 0, 1.15],
  pass: [
    [0.55, 0.012, 1.5],
    [1.05, 0.012, 1.62],
    [1.55, 0.012, 1.5],
  ],
  bars: [
    [3.2, 0, -0.2],
    [3.85, 0, -0.2],
  ],
  tiles: [1.0, 0, 1.2],
};
/** Zones whose furniture stands elsewhere; mount: false takes the phone off the desk. */
const ZONE_POS = {
  // the laptop stays out of the picture until the last shot of the hook
  hook: { laptop: [4.3, 0, -0.7] },
  // the laptop stands further back: the plaques in front of it do not reach its keyboard in the picture
  cause: { laptop: [3.6, 0, -1.3] },
  scale: { laptop: [1.2, 0, -0.7], speaker: [-1.25, 0, -0.6], tiles: [1.2, 0, 1.7], mount: false },
  // the stories of the scammer: a smaller laptop with the script stands right of the phone, the alarm
  // clock in front of its keyboard; the speaker stays left of the phone, behind it
  trap: { laptop: [1.95, 0, -1.9], laptopS: 0.72, speaker: [-1.38, 0, -0.2], clock: [1.95, 0, 2.5] },
  // no laptop in the last two chapters: there it would only be a sliver at the right edge
  guard: { tiles: [2.55, 0, 1.6], laptop: [5.2, 0, -0.7] },
  sum: { laptop: [5.2, 0, -0.7] },
};
/** The grid of tiles of each zone (cols, rows, pitch). */
const TILES = {
  hook: { cols: 9, rows: 5, pitch: 0.44 },
  cause: { cols: 9, rows: 5, pitch: 0.44 },
  scale: { cols: 12, rows: 5, pitch: 0.44 },
  trap: { cols: 9, rows: 5, pitch: 0.44 },
  guard: { cols: 8, rows: 5, pitch: 0.44 },
  sum: { cols: 9, rows: 5, pitch: 0.44 },
};
/** Every plaque of the video; each zone builds the ones it shows. */
export const PLAQUES = [
  { icon: 'phoneoff', text: 'NOMOR\nBARU' },
  { icon: 'wave', text: 'SUARA\nMIRIP' },
  { icon: 'mask', text: 'DEEPFAKE' },
  { icon: 'coin', text: 'INVESTASI\nPALSU' },
  { icon: 'call', text: 'SUARA\nTIRUAN' },
  { icon: 'car', text: 'KECELAKAAN' },
  { icon: 'crack', text: 'PONSEL\nRUSAK' },
  { icon: 'bank', text: 'REKENING\nTERBLOKIR' },
  { icon: 'wave', text: 'SUARA' },
  { icon: 'photo', text: 'FOTO' },
  { icon: 'video', text: 'VIDEO' },
  { icon: 'bank', text: 'REKENING\nBARU' },
  { icon: 'phoneoff', text: 'TUTUP' },
  { icon: 'call', text: 'HUBUNGI\nLAGI' },
  { icon: 'bank', text: 'BARU\nTRANSFER' },
  { icon: 'video', text: 'BATASI\nUNGGAHAN' },
  { icon: 'lock', text: 'TANPA\nAKSES' },
  { icon: 'key', text: 'TANPA\nSANDI' },
  { icon: 'clock', text: '3–10\nDETIK' },
  { icon: 'mask', text: 'TIRUAN\nAI' },
  { icon: 'mic', text: 'INTONASI' },
  { icon: 'chat', text: 'GAYA\nBICARA' },
];
const ZONE_PLAQUES = {
  hook: [0, 1],
  cause: [16, 17, 18, 19, 20, 21],
  scale: [2, 3, 4],
  trap: [5, 6, 7, 8, 9, 10],
  guard: [11, 15],
  sum: [4, 12, 13, 14],
};
/** Where token i (0..5) stands in the row in front of the phone. */
export const tokenPos = (i) => [(i - 2.5) * 0.5, 0, 1.95 + 0.07 * Math.abs(i - 2.5)];
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const prog = (t, a, b) => clamp01((t - a) / (b - a));
const E3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const in3 = (x) => x * x * x;
const out3 = (x) => 1 - Math.pow(1 - x, 3);
const lerp = (a, b, k) => a + (b - a) * k;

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

// ------------------------------------------------------------------ the two standing cards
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
/** "Kasus Malang — Rp80 juta". */
function cardA(g, w, h) {
  g.fillStyle = '#f4efe4';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#b0483a';
  g.fillRect(0, 0, w, h * 0.22);
  fitText(g, 'KASUS MALANG', w * 0.07, h * 0.115, Math.round(h * 0.115), w * 0.86, 700, 'JBMono', '#f4efe4', 'left');
  fitText(g, 'Rp80 juta', w / 2, h * 0.54, Math.round(h * 0.34), w * 0.88, 800, 'InterTight', '#1b1e24');
  fitText(g, 'Suara teman dekat ditiru AI', w / 2, h * 0.865, Math.round(h * 0.085), w * 0.88, 600, 'Inter', '#5a5f68');
}
/** "IASC — 737.686 laporan penipuan". */
function cardB(g, w, h) {
  g.fillStyle = '#f4efe4';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#2f6fb3';
  g.fillRect(0, 0, w, h * 0.22);
  fitText(g, 'IASC · LAPORAN PENIPUAN', w * 0.07, h * 0.115, Math.round(h * 0.105), w * 0.86, 700, 'JBMono', '#f4efe4', 'left');
  fitText(g, '737.686', w / 2, h * 0.55, Math.round(h * 0.4), w * 0.9, 800, 'InterTight', '#1b1e24');
  fitText(g, 'sampai 28 Oktober 2026', w / 2, h * 0.875, Math.round(h * 0.085), w * 0.88, 600, 'Inter', '#5a5f68');
}

// ------------------------------------------------------------------ props in motion
/** The token of step n (1..6) pops up at t0 and leaves at t1; o.hex lights its rim. */
export function stepToken(K, ST, t, n, t0, t1 = Infinity, o = {}) {
  const tk = ST.props().tokens[n - 1];
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(K.prog(t, t1, t1 + 0.3)));
  // below 12 % it would only be a dark speck on the desk
  if (k <= 0.12) return;
  const at = o.pos || tokenPos(n - 1);
  tk.visible = true;
  tk.position.set(at[0], (1 - Math.min(1, k)) * 0.5, at[2]);
  tk.rotation.set(0, -at[0] * 0.12, 0);
  tk.scale.setScalar(k);
  tk.userData.lit(K.E.outCubic(K.prog(t, t0, t0 + 0.3)), o.hex || '#ffd166');
}
/**
 * A plaque pops up at t0 and leaves at t1. o: pos [x, y, z], yaw, hex (band colour), k (band 0..1).
 * Returns its scale (0 while it is away).
 */
export function plaque(K, b, t, t0, t1 = Infinity, o = {}) {
  const k = K.pop(t, t0, 0.42) * (1 - K.E.inCubic(K.prog(t, t1, t1 + 0.3)));
  // below 12 % it would only be a dark speck on the desk
  if (k <= 0.12) return 0;
  const at = o.pos || [0, 0, 1.6];
  b.visible = true;
  b.position.set(at[0], at[1] + (1 - Math.min(1, k)) * 0.5, at[2]);
  b.rotation.set(0, o.yaw ?? -at[0] * 0.12, 0);
  b.scale.setScalar(k * (o.scale ?? 1));
  b.userData.lit(o.k ?? K.E.outCubic(K.prog(t, t0 + 0.1, t0 + 0.4)), o.hex || '#ffd166');
  return k;
}
/**
 * The money: eight bundles in two stacks of four in front of the phone. o: t0 (the first bundle
 * lands), dt (delay between two bundles), out (the moment the money leaves), dx / dz (how far it
 * slides away), x and z (where the stacks stand), row (the two stacks one behind the other, this far
 * apart), away (the moment the money shrinks away on the spot), scale (size of the stacks).
 */
export function money(K, p, t, o = {}) {
  const t0 = o.t0 ?? 0;
  const dt = o.dt ?? 0.16;
  const leave = o.out === undefined ? 0 : K.E.inCubic(K.prog(t, o.out, o.out + 0.9));
  const away = o.away === undefined ? 0 : K.E.inCubic(K.prog(t, o.away, o.away + 0.4));
  const z = o.z ?? 1.5;
  const x = o.x ?? 0;
  p.money.forEach((b, i) => {
    const a = t0 + i * dt;
    const e = K.E.outCubic(K.prog(t, a, a + 0.34));
    if (e <= 0 || leave >= 1 || away >= 1) {
      b.visible = false;
      return;
    }
    const lvl = i % 4;
    // o.row: the two stacks stand one behind the other, this far apart, instead of side by side
    const side = o.row === undefined ? (i < 4 ? -0.52 : 0.52) : 0;
    const back = o.row === undefined ? 0 : i < 4 ? -o.row / 2 : o.row / 2;
    b.visible = true;
    b.position.set(x + side + (o.dx ?? 0) * leave, lvl * 0.116 + (1 - e) * 0.9, z + back + (o.dz ?? 0) * leave + (lvl % 2) * 0.02);
    b.rotation.set(0, (lvl - 1.5) * 0.05 + leave * 0.4, 0);
    const sc = (0.55 + 0.45 * e) * (1 - away) * (o.scale ?? 1);
    // below 12 % a bundle would only be a speck on the desk
    if (sc < 0.12) {
      b.visible = false;
      return;
    }
    b.scale.setScalar(sc);
  });
}
/**
 * The tiles of the grid: tile n (row-major) drops in at t0 + n * dt. With o.keep, every tile from
 * number keep on shrinks away on the spot from o.tOut. o.max: only the first max tiles take part;
 * o.from: the tiles before this number are already there.
 */
export function tiles(K, p, t, o = {}) {
  let any = false;
  p.tiles.userData.tiles.forEach((tl, n) => {
    if (n >= (o.max ?? Infinity)) {
      tl.mesh.visible = false;
      return;
    }
    const a = n < (o.from ?? 0) ? -1e9 : (o.t0 ?? 0) + n * (o.dt ?? 0.03);
    const e = K.E.outCubic(K.prog(t, a, a + 0.3));
    const s0 = o.keep === undefined ? Infinity : o.tOut + (n - o.keep) * (o.dtOut ?? 0.03);
    const sink = n >= (o.keep ?? Infinity) ? K.E.inCubic(K.prog(t, s0, s0 + 0.4)) : 0;
    if (e <= 0 || sink >= 1) {
      tl.mesh.visible = false;
      return;
    }
    const sc = (0.5 + 0.5 * e) * (1 - sink);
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
/**
 * The three password cards stand in a row in front of the phone from t0 and leave at t1. With o.out
 * they fly away to the right at that moment. o.pos: [[x, y, z], ...] (default POS.pass), o.lean.
 */
export function passCards(K, p, t, t0, t1 = Infinity, o = {}) {
  const P0 = o.pos || POS.pass;
  p.pass.forEach((q, i) => {
    const k = K.pop(t, t0 + i * 0.1, 0.42) * (1 - K.E.inCubic(K.prog(t, t1, t1 + 0.3)));
    if (k <= 0.12) return;
    // the right card leaves first and the others follow, so that the cards never cross or touch
    const fly = o.out === undefined ? 0 : K.E.inCubic(K.prog(t, o.out + (2 - i) * 0.15, o.out + (2 - i) * 0.15 + 0.7));
    if (fly >= 1) return;
    const P = P0[i];
    const yaw = [-0.22, 0.04, 0.26][i];
    q.visible = true;
    // the card stands on its edge; while it pops in it comes down from above, and it rises while it
    // turns away, so that no corner ever dips into the desk (the overshoot of the pop grows upwards)
    q.position.set(P[0] + fly * 3.4, P[1] + 0.12 * Math.max(1, k) + (1 - Math.min(1, k)) * 0.3 + Math.sin(fly * Math.PI * 0.5) * 0.9, P[2] + fly * 0.6);
    q.rotation.set(-(o.lean ?? 0.25) - fly * 2.4, yaw + fly * 1.6, 0);
    q.scale.setScalar(k);
  });
}
/**
 * The fingertip that taps a list of points in turn: taps = [[time, [x, y, z], dir?], ...] (zone-local).
 * dir is the direction from the tip towards the hand (default: from the lower right, in front).
 * It comes in before the first tap, glides from one point to the next and leaves after the last one.
 */
export function fingerSeq(K, p, t, taps) {
  // the hand comes from the right, in front, almost level: it never dips into the desk
  const DEF = [0.5, -0.12, 0.86];
  // the tip stays this far in front of the glass: the pad touches it, it does not sink into it
  const CLEAR = 0.028;
  const dirOf = (tap) => tap[2] || DEF;
  const first = taps[0][0];
  const last = taps[taps.length - 1][0];
  const kIn = out3(prog(t, first - 0.55, first));
  const kOut = in3(prog(t, last + 0.4, last + 1.0));
  if (kIn <= 0 || kOut >= 1) return;
  let pt = taps[0][1];
  let D = dirOf(taps[0]);
  let lift = 0;
  for (let i = 1; i < taps.length; i++) {
    const k = E3(prog(t, taps[i][0] - 0.5, taps[i][0] - 0.08));
    if (k <= 0) break;
    const a = taps[i - 1];
    const b = taps[i];
    const da = dirOf(a);
    const db = dirOf(b);
    pt = [0, 1, 2].map((j) => lerp(a[1][j], b[1][j], k));
    D = [0, 1, 2].map((j) => lerp(da[j], db[j], k));
    // it lifts off between two different points and keeps pressing between two identical ones
    const dist = Math.hypot(b[1][0] - a[1][0], b[1][1] - a[1][1], b[1][2] - a[1][2]);
    lift = Math.sin(Math.PI * k) * Math.min(0.12, dist * 0.6);
  }
  const away = (1 - kIn) * 0.9 + kOut * 1.1 + lift + CLEAR;
  p.finger.visible = true;
  p.finger.position.set(pt[0] + D[0] * away, pt[1] + D[1] * away, pt[2] + D[2] * away);
  K.face(p.finger, [pt[0] - D[0], pt[1] - D[1], pt[2] - D[2]]);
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
    const zp = { ...POS, ...(ZONE_POS[name] || {}) };
    const wall = buildWall();
    const mount = new THREE.Group();
    const stand = buildStand();
    const phone = seatPhone(buildPhone());
    mount.add(stand, phone);
    const laptop = buildLaptop(drawLaptop);
    const speaker = buildSpeaker();
    const clock = buildClock();
    const plaques = {};
    for (const i of ZONE_PLAQUES[name] || []) plaques[i] = buildPlaque(PLAQUES[i]);
    const tokens = Array.from({ length: 6 }, (_, i) => buildToken(i + 1));
    const safe = buildSafe();
    const pass = Array.from({ length: 3 }, () => buildPassCard());
    const bars = [buildBar(0.1, '#f2b84b', 0.5, '13'), buildBar(2.7, '#5aa9f0', 0.5, '1.366')];
    const tg = TILES[name];
    const tilesG = buildTiles(tg.cols, tg.rows, tg.pitch);
    const moneyB = Array.from({ length: 8 }, () => buildMoney());
    const cardMalang = buildLeanCard({ w: 1.25, h: 0.9, draw: cardA });
    const cardIasc = buildLeanCard({ w: 2.6, h: 0.95, draw: cardB });
    const finger = buildFinger();
    Z[name].add(wall, mount, laptop, speaker, clock, ...Object.values(plaques), ...tokens, safe, ...pass, ...bars, tilesG, ...moneyB, cardMalang, cardIasc, finger);
    P[name] = { wall, mount, stand, phone, laptop, speaker, clock, plaques, tokens, safe, pass, bars, tiles: tilesG, money: moneyB, cardA: cardMalang, cardB: cardIasc, finger, zp };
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

  // ---- screens: the phone and the laptop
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
    if (prev && t < seq[i - 1][0] + d) ui(dev, draw, { ...now, x: E3(prog(t, seq[i - 1][0], seq[i - 1][0] + d)) }, prev);
    else ui(dev, draw, now);
  };

  const resetProp = (b) => {
    b.visible = false;
    b.position.set(0, 0, 0);
    b.rotation.set(0, 0, 0);
    b.scale.setScalar(1);
  };
  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    for (const p of Object.values(P)) {
      const zp = p.zp;
      seatPhone(p.phone);
      p.phone.visible = true;
      p.mount.visible = zp.mount !== false;
      p.mount.position.set(0, 0, 0);
      p.mount.rotation.set(0, 0, 0);
      p.laptop.visible = true;
      p.laptop.position.set(...zp.laptop);
      p.laptop.rotation.set(0, 0, 0);
    p.laptop.scale.setScalar(zp.laptopS || 1);
      p.speaker.visible = true;
      p.speaker.position.set(...zp.speaker);
      p.speaker.userData.ring(0);
      p.speaker.userData.ripple(0, 0);
      for (const k of ['clock', 'safe', 'tiles', 'cardA', 'cardB', 'finger']) resetProp(p[k]);
      p.clock.position.set(...zp.clock);
      p.clock.userData.set(10, 10);
      p.clock.userData.ring(0, 0);
      p.safe.position.set(...zp.safe);
      p.safe.userData.lit(0);
      p.tiles.position.set(...zp.tiles);
      for (const b of Object.values(p.plaques)) {
        resetProp(b);
        b.userData.lit(0);
      }
      for (const b of p.tokens) {
        resetProp(b);
        b.userData.lit(0);
      }
      for (const b of p.pass) resetProp(b);
      for (const b of p.bars) {
        resetProp(b);
        b.userData.set(0);
      }
      for (const b of p.money) resetProp(b);
      p.cardA.userData.lit(0);
      p.cardB.userData.lit(0);
    }
  };
  begin();
  const local = (p) => [p[0] - (ZONES[cur] || 0), p[1], p[2]];

  return {
    root, Z, P, DIM, SCREEN_PX, LAPTOP_PX, TABLE, POS, SEAT, TOKEN, LAPTOP,
    drawPhone, drawLaptop, ui, screens, begin, zone, fx, cam, pt,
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
