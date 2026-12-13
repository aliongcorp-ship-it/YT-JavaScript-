// set.js — the showroom bench of "HP Terbaik Harga 3–4 Juta Desember 2026": an oak table in front of a
// slatted wall, with seven zones along x (40 units apart): the line-up of five phones on their stands,
// the opened phone, the chipset bench, the RAM desk, the battery bench, the charging dock and the
// three plinths. Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, box, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, DIM, AT, SCREEN_PX } from './models.js';
import { flat } from './props.js';
import { TAU, mk, cv, seeded, q4, planeXZ, merged, M4, mipsOf, hexRgb, mixRgb, rgb, clamp01 } from './geo.js';
import { buildStand, seat, seatPhone, buildTent, buildChip, buildRam, buildBattery, buildTile, buildTray, buildCabinet, buildPlinth, buildDock, buildBolt, texSlab } from './stage.js';

export const ZONES = { lineup: 0, tear: 40, bench: 80, desk: 120, batt: 160, dock: 200, pod: 240 };
export const WALL_Z = -7;
/** The five phones of the line-up, cheapest first. Prices are the ones of the script (December 2026). */
export const LINE = [
  { name: 'Redmi Note 14 5G', short: 'REDMI NOTE 14', price: '3,2', chip: 'Dimensity 7025 Ultra', ram: '8 GB', bat: '5.110 mAh', back: ['#44557c', '#1a2238'], frame: '#7f8aa3', accent: '#6fb6e8' },
  { name: 'Redmi Note 15 5G', short: 'REDMI NOTE 15', price: '3,5', chip: 'Snapdragon 6 Gen 3', ram: '6 GB', bat: '5.520 mAh', back: ['#9ccdb8', '#3d6a5a'], frame: '#9fb8ad', accent: '#7fd1a8' },
  { name: 'vivo V50 Lite', short: 'VIVO V50 LITE', price: '3,6', chip: 'Snapdragon 685', ram: '8 GB', bat: '6.500 mAh', back: ['#d2c7b0', '#857a64'], frame: '#b9b2a2', accent: '#f08a5d' },
  { name: 'POCO X7 5G', short: 'POCO X7', price: '3,8', chip: 'Dimensity 7300 Ultra', ram: '8 GB', bat: '5.110 mAh', back: ['#e3c04c', '#8c6c14'], frame: '#b9a25a', accent: '#f0b24a' },
  { name: 'realme P3 5G', short: 'REALME P3', price: '4', chip: 'Snapdragon 6 Gen 4', ram: '12 GB', bat: '6.000 mAh', back: ['#8473ad', '#3b3059'], frame: '#8f86a8', accent: '#b79cf0' },
];

// ------------------------------------------------------------------ textures
function oakCanvas(wU, hU, px, seed) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(seed);
  return cv(W, H, (g) => {
    g.fillStyle = '#a8845c';
    g.fillRect(0, 0, W, H);
    const pw = 1.15 * px;
    const rows = Math.ceil(H / pw);
    for (let j = 0; j < rows; j++) {
      const y = j * pw;
      let x = -rnd() * 7 * px;
      while (x < W) {
        const len = (8 + rnd() * 7) * px;
        g.fillStyle = rgb(mixRgb([172, 136, 96], [146, 110, 74], rnd()));
        g.fillRect(x, y, len, pw);
        for (let i = 0; i < 64; i++) {
          const gy = y + rnd() * pw;
          g.strokeStyle = `rgba(${rnd() > 0.62 ? '255,236,200' : '74,46,24'},${0.04 + rnd() * 0.1})`;
          g.lineWidth = 0.6 + rnd() * 1.4;
          g.beginPath();
          g.moveTo(x, gy);
          const wob = (rnd() - 0.5) * 7;
          g.bezierCurveTo(x + len * 0.3, gy + wob, x + len * 0.7, gy - wob, x + len, gy + (rnd() - 0.5) * 3);
          g.stroke();
        }
        g.fillStyle = 'rgba(44,26,12,0.5)';
        g.fillRect(x + len - 1, y, 1.5, pw);
        x += len;
      }
      g.fillStyle = 'rgba(44,26,12,0.55)';
      g.fillRect(0, y, W, 1.5);
    }
  });
}
function backCanvas(c0, c1) {
  return cv(600, 1260, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const s = c.createLinearGradient(0, 0, w, h * 0.8);
    s.addColorStop(0.22, 'rgba(255,255,255,0)');
    s.addColorStop(0.46, 'rgba(255,255,255,0.14)');
    s.addColorStop(0.7, 'rgba(255,255,255,0)');
    c.fillStyle = s;
    c.fillRect(0, 0, w, h);
    const rnd = seeded(7);
    for (let i = 0; i < 20000; i++) {
      c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.012 + rnd() * 0.04})`;
      c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
    }
    const s2 = 70;
    rr(c, w / 2 - s2 / 2, h * 0.62, s2, s2, 17);
    c.strokeStyle = 'rgba(255,255,255,0.4)';
    c.lineWidth = 2.5;
    c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    c.font = '900 36px Inter';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('JS', w / 2, h * 0.62 + s2 / 2 + 2);
  });
}
function matCanvas() {
  return cv(512, 704, (g, w, h) => {
    g.fillStyle = '#1d3a30';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(190,230,210,0.16)';
    g.lineWidth = 1;
    for (let x = 0; x <= w; x += 16) {
      g.beginPath();
      g.moveTo(x + 0.5, 0);
      g.lineTo(x + 0.5, h);
      g.stroke();
    }
    for (let y = 0; y <= h; y += 16) {
      g.beginPath();
      g.moveTo(0, y + 0.5);
      g.lineTo(w, y + 0.5);
      g.stroke();
    }
    g.strokeStyle = 'rgba(190,230,210,0.34)';
    g.lineWidth = 2;
    for (let x = 0; x <= w; x += 80) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
    for (let y = 0; y <= h; y += 80) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
  });
}

// ------------------------------------------------------------------ phone screen
/** Status screen of a line-up phone. o: accent, kicker, title [lines], big, unit, rows [[k, v]], spin (0..1 or null). */
function drawUI(g, w, h, o = {}) {
  const acc = o.accent || '#f0b24a';
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#151b26');
  bg.addColorStop(1, '#07090d');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  const gl = g.createRadialGradient(w * 0.5, 250, 0, w * 0.5, 250, 340);
  gl.addColorStop(0, acc + '55');
  gl.addColorStop(1, acc + '00');
  g.fillStyle = gl;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.font = '700 22px Inter';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('09.41', 28, 38);
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 2.5;
  rr(g, w - 78, 27, 44, 22, 6);
  g.stroke();
  g.fillRect(w - 74, 31, 30, 14);
  g.fillRect(w - 31, 33, 4, 10);
  g.fillStyle = '#000';
  g.beginPath();
  g.arc(w / 2, 32, 8, 0, TAU);
  g.fill();
  g.fillStyle = acc;
  g.font = '800 22px JBMono';
  g.fillText(o.kicker || '', 28, 116);
  g.fillStyle = '#fff';
  g.font = '900 44px Inter';
  (o.title || []).forEach((ln, i) => g.fillText(ln, 28, 176 + i * 50));
  if (o.big) {
    g.font = '900 104px Inter';
    const bw = g.measureText(o.big).width;
    g.fillStyle = '#fff';
    g.fillText(o.big, 24, o.title && o.title.length ? 420 : 330);
    if (o.unit) {
      g.font = '800 34px Inter';
      g.fillStyle = acc;
      g.fillText(o.unit, 30 + bw, o.title && o.title.length ? 420 : 330);
    }
  }
  const y0 = o.title && o.title.length ? 510 : 450;
  (o.rows || []).forEach(([k, v], i) => {
    const y = y0 + i * 62;
    g.fillStyle = 'rgba(255,255,255,0.08)';
    rr(g, 22, y - 26, w - 44, 50, 12);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.62)';
    g.font = '700 16px JBMono';
    g.textAlign = 'left';
    g.fillText(k, 36, y);
    g.fillStyle = '#fff';
    g.font = '800 20px Inter';
    g.textAlign = 'right';
    g.fillText(v, w - 38, y);
  });
  for (let i = 0; i < 4; i++) {
    rr(g, 30 + i * 78, h - 112, 62, 62, 16);
    g.fillStyle = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444'][i];
    g.fill();
  }
  if (o.spin != null) {
    // a loading ring in the middle of the screen
    g.fillStyle = 'rgba(7,9,13,0.72)';
    g.fillRect(0, 0, w, h);
    g.lineWidth = 12;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.beginPath();
    g.arc(w / 2, 330, 62, 0, TAU);
    g.stroke();
    g.strokeStyle = acc;
    g.beginPath();
    g.arc(w / 2, 330, 62, o.spin * TAU, o.spin * TAU + 1.9);
    g.stroke();
    g.fillStyle = '#fff';
    g.font = '800 28px Inter';
    g.textAlign = 'center';
    g.fillText('Memuat…', w / 2, 440);
  }
}

// ------------------------------------------------------------------ the set
export function buildSet(K) {
  const root = new THREE.Group();
  const Z = {};
  for (const [name, x] of Object.entries(ZONES)) {
    Z[name] = new THREE.Group();
    Z[name].position.x = x;
    Z[name].visible = false;
    root.add(Z[name]);
  }

  // ---- table top (planar reflection, soft shadows) and the slatted wall, one of each per zone
  const fm = mipsOf(oakCanvas(56, 56, 24, 11), 24);
  const floors = {};
  const slatM = mat({ color: lin('#8a745f'), rough: 0.62, env: 0.18, bump: { k: 110, a: 0.05, axis: 'y' } });
  const feltM = mat({ color: lin('#14161a'), rough: 0.95, env: 0.03 });
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x - 28, x + 28, -12, 44, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 8, r0: 36, r1: 52, color: [1.0, 0.97, 0.93], alpha: 1, reflect: 0.16, shadow: 0.62, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const list = [];
    const W = 56;
    const H = 18;
    for (let sx = -W / 2; sx <= W / 2; sx += 0.5) list.push([box(0.3, H, 0.22), M4(x + sx, H / 2, WALL_Z)]);
    const slats = mk(merged(list), slatM);
    const back = mk(q4([x - W / 2, 0, WALL_Z - 0.13], [x + W / 2, 0, WALL_Z - 0.13], [x + W / 2, H, WALL_Z - 0.13], [x - W / 2, H, WALL_Z - 0.13], [0, 0, 1]), feltM);
    slats.visible = back.visible = false;
    root.add(slats, back);
    floors[name].userData = { slats, back };
  }

  // ---- line-up: five phones on stands, a tent card in front of each. The row is a shallow V that
  // opens towards the camera, so the five fill the tall frame (a straight row leaves them tiny).
  const LX = [-2.55, -1.3, 0, 1.3, 2.55];
  const LZ = [-3.0, -1.5, 0, -1.5, -3.0];
  const LR = LX.map((x, i) => Math.atan2(-x, 20 - LZ[i])); // each one turned to the camera
  const phones = [];
  const tents = [];
  const lineGroups = [];
  LINE.forEach((it, i) => {
    const g = new THREE.Group();
    g.position.set(LX[i], 0, LZ[i]);
    g.rotation.y = LR[i];
    g.userData.base = { x: LX[i], z: LZ[i], ry: LR[i] };
    const st = buildStand();
    const ph = buildPhone();
    ph.userData.P.back.children[0].material.tex = tex(backCanvas(it.back[0], it.back[1]));
    ph.userData.L.mid.children[0].material.color = lin(it.frame);
    seatPhone(ph, st);
    g.add(st, ph);
    Z.lineup.add(g);
    phones.push(ph);
    lineGroups.push(g);
    const tent = buildTent(0.92, 0.62, () => {}, { pxW: 512 });
    tent.position.set(LX[i], 0, LZ[i] + 1.55);
    tent.userData.base = { x: LX[i], z: LZ[i] + 1.55 };
    Z.lineup.add(tent);
    tents.push(tent);
  });
  /** Paint a tent card: a small caps line and a big figure. */
  const paintTent = (tent, top, big, accent) =>
    tent.userData.set((g, w, h) => {
      g.fillStyle = '#ece7dd';
      g.fillRect(0, 0, w, h);
      g.fillStyle = accent;
      g.fillRect(0, 0, w, 16);
      g.fillStyle = '#14171c';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `800 ${Math.round(h * 0.19)}px JBMono`;
      g.fillText(top, w / 2, h * 0.33);
      g.font = `900 ${Math.round(h * 0.4)}px Inter`;
      g.fillText(big, w / 2, h * 0.67);
    });
  LINE.forEach((it, i) => paintTent(tents[i], it.short, 'Rp' + it.price + ' jt', it.accent));
  const uiKey = new Map();
  /** Screen of line-up phone i (see drawUI); only redraws when a value changes. */
  const ui = (i, o = {}) => {
    const key = JSON.stringify(o);
    if (uiKey.get(i) === key) return;
    uiKey.set(i, key);
    phones[i].userData.setScreen((g, w, h) => drawUI(g, w, h, o));
  };

  // ---- opened phone on a cutting mat
  const matM = flat(texSlab(3.4, 4.6, 0.03, 0.08, 0.008, mat({ tex: tex(matCanvas()), rough: 0.8, env: 0.08 }), mat({ color: lin('#12241d'), rough: 0.8, env: 0.08 })));
  matM.position.set(-0.3, 0.015, 0);
  const T = buildPhone();
  T.rotation.set(Math.PI / 2, Math.PI, 0, 'YXZ');
  T.position.set(0, 0.03 + DIM.d / 2, 0);
  Z.tear.add(matM, T);

  // ---- chipset bench: a small chip, a bigger one, a RAM module
  const chipS = buildChip({ s: 1.0, board: [2.3, 1.9], label: 'KELAS\nBAWAH', sub: '4G · LAMBAT', seed: 5 });
  chipS.position.set(-1.75, 0, 0);
  const chipB = buildChip({ s: 1.45, board: [2.9, 2.3], label: 'Snapdragon\n6 Gen 3', sub: 'KELAS MENENGAH · 5G', seed: 8, tone: 1 });
  chipB.position.set(1.75, 0, 0);
  const ramB = buildRam({ w: 2.0, label: '12 GB' });
  ramB.position.set(-1.75, 0, 2.2);
  Z.bench.add(chipS, chipB, ramB);

  // ---- RAM desk: a tray that grows, a cabinet of app tiles
  const tray = buildTray();
  tray.position.set(0, 0, 1.0);
  const cab = buildCabinet(5, 3);
  cab.position.set(0, 0, -2.7);
  Z.desk.add(tray, cab);
  const TILES = [
    ['chat', '#3b82f6'],
    ['camera', '#ef4444'],
    ['game', '#8b5cf6'],
    ['map', '#22c55e'],
    ['music', '#f59e0b'],
    ['video', '#ec4899'],
    ['mail', '#06b6d4'],
    ['shop', '#f97316'],
    ['web', '#6366f1'],
  ];
  const tiles = TILES.map(([k, c]) => {
    const t = buildTile(k, c);
    Z.desk.add(t);
    return t;
  });

  // ---- battery bench: two identical cells, an efficient chip and a hungry one
  const batA = buildBattery({ cap: '5000', accent: '#7fd1a8' });
  batA.position.set(-1.5, 0, -0.3);
  const batB = buildBattery({ cap: '5000', accent: '#f08a5d' });
  batB.position.set(1.5, 0, -0.3);
  const chipA = buildChip({ s: 0.95, label: 'HEMAT', sub: 'EFISIEN', seed: 4 });
  chipA.position.set(-1.5, 0, 1.6);
  const chipH = buildChip({ s: 1.25, label: 'BOROS', sub: 'DAYA TINGGI', seed: 6 });
  chipH.position.set(1.5, 0, 1.6);
  Z.batt.add(batA, batB, chipA, chipH);

  // ---- charging dock
  const dock = buildDock();
  const batC = buildBattery({ cap: '5000', accent: '#f0b24a' });
  batC.position.set(0, dock.userData.h, 0);
  const bolt = buildBolt(0.9);
  bolt.position.set(0, 3.7, 0);
  Z.dock.add(dock, batC, bolt);

  // ---- three plinths in a shallow V: chipset behind-left, RAM in front, battery behind-right
  const PX = [-1.8, 0, 1.8];
  const PZ = [-1.5, 0, -1.5];
  const pl = PX.map((x, i) => {
    const p = buildPlinth({ r: 0.9, h: 0.5 });
    p.position.set(x, 0, PZ[i]);
    Z.pod.add(p);
    return p;
  });
  const PH = pl[0].userData.h;
  /** Lean a flat part (lying in its local XZ plane, top face +y) back on a stand, top face to the camera. */
  const lean = (obj, stand, depth) => {
    const { th, z0, y0 } = stand.userData;
    obj.rotation.set(Math.PI / 2 - th, 0, 0);
    obj.position.set(0, y0 + (depth / 2) * Math.cos(th), z0 - (depth / 2) * Math.sin(th));
    return obj;
  };
  const gC = new THREE.Group();
  const stC = buildStand({ tilt: 0.5, thick: 0.12, len: 0.9, bw: 1.3, bd: 1.2, ww: 0.9, lipH: 0.08 });
  const podChip = new THREE.Group();
  const cc = buildChip({ s: 1.3, label: 'CHIPSET', sub: 'CPU · GPU · NPU', seed: 12, tone: 1 });
  cc.position.y = -0.06;
  podChip.add(cc);
  lean(podChip, stC, 1.3);
  gC.add(stC, podChip);
  gC.position.set(PX[0], PH, PZ[0]);
  const gR = new THREE.Group();
  const stR = buildStand({ tilt: 0.45, thick: 0.082, len: 0.4, bw: 1.6, bd: 0.8, ww: 1.2, lipH: 0.08 });
  const podRam = new THREE.Group();
  const rm = buildRam({ w: 1.6, n: 4, label: '8 GB' });
  rm.position.y = -0.041;
  podRam.add(rm);
  lean(podRam, stR, 1.6 * 0.34);
  gR.add(stR, podRam);
  gR.position.set(PX[1], PH, PZ[1]);
  const podBat = buildBattery({ w: 0.95, h: 1.6, d: 0.28, cap: '5000', accent: '#f08a5d' });
  podBat.position.set(PX[2], PH, PZ[2]);
  Z.pod.add(gC, gR, podBat);
  const pods = [gC, gR, podBat];

  // ---- lighting (the same studio set-up in every zone)
  const r3d = K.r3d;
  const LIGHTS = { key: { dir: [-0.35, 0.86, 0.36], col: [1.12, 1.05, 0.95] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.24, 0.28, 0.36] }, rim: { dir: [0.4, 0.4, -0.82], col: [0.7, 0.74, 0.86] }, sky: [0.17, 0.18, 0.2], gnd: [0.05, 0.048, 0.045] };
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [1.5, 1.44, 1.36] },
    { n: [1, 0, 0], c: [x - 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.5, 1.2, 0.9] },
    { n: [-1, 0, 0], c: [x + 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.8, 1.0, 1.3] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 1, 0], ha: 30, hb: 20, col: [0.24, 0.26, 0.3] },
  ];
  let cur = '';
  /** Switch the stage: one of ZONES. */
  const zone = (name) => {
    if (name === cur) return;
    cur = name;
    for (const k of Object.keys(ZONES)) {
      Z[k].visible = k === name;
      floors[k].visible = k === name;
      floors[k].userData.slats.visible = floors[k].userData.back.visible = k === name;
    }
    r3d.lights(LIGHTS);
    r3d.softboxes = boxes(ZONES[name]);
    r3d.rimK = 0.5;
  };
  /** A rig camera written in the zone's own frame (x = 0 at its centre), moved to the current zone. */
  const cam = (c) => {
    const zx = ZONES[cur] || 0;
    return { ...c, pos: [c.pos[0] + zx, c.pos[1], c.pos[2]], target: [c.target[0] + zx, c.target[1], c.target[2]] };
  };
  /** Zone-local world point -> canvas pixel (camera of the last draw3d). */
  const pt = (x, y, z) => K.P(x + (ZONES[cur] || 0), y, z);
  /** Render options for draw3d: o.sprites = depth-tested 3D particles. */
  const fx = (t, o = {}) => ({ sprites: o.sprites || [], fog: null, spots: null, vol: null, sm: null });

  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('lineup');
    for (const p of phones) {
      p.visible = true;
      p.userData.explode(0);
      p.userData.xray(0);
      p.userData.L.mid.children[0].material.emissive = [0, 0, 0];
      uiKey.clear();
    }
    for (const g of lineGroups) g.position.set(g.userData.base.x, 0, g.userData.base.z);
    for (const g of lineGroups) g.rotation.y = g.userData.base.ry;
    for (const t of tents) t.position.set(t.userData.base.x, 0, t.userData.base.z);
    T.userData.explode(0);
    T.userData.xray(0);
    T.userData.L.back.rotation.y = 0;
    tray.userData.setSize(3, 2);
    batA.userData.setLevel(1);
    batB.userData.setLevel(1);
    batC.userData.setLevel(1);
    dock.userData.ring(0);
    bolt.visible = false;
    for (const p of pods) p.visible = true;
    chipS.userData.glow(0);
    chipB.userData.glow(0);
    chipA.userData.glow(0);
    chipH.userData.glow(0);
  };
  begin();

  return {
    root, Z, phones, tents, lineGroups, LINE, ui, paintTent, T, matM, chipS, chipB, ramB, tray, cab, tiles, TILES, batA, batB, chipA, chipH, dock, batC, bolt, pl, pods, podChip, podRam, podBat, podX: PX, podZ: PZ,
    DIM, AT, SCREEN_PX, begin, zone, fx, cam, pt, get zoneName() { return cur; },
  };
}
