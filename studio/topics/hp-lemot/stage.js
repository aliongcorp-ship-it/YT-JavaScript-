// stage.js — the props of the study desk of "HP Lemot: 7 Cara Mengatasinya Tanpa ke Servis":
// the beech phone stand, the window wall with a dusk skyline, the mug, the laptop, the cloud, the
// cactus, the books, the level bar, the app tiles on their riser, the cache pile, the bug, the old
// keypad phone, the toolbox, the easel with the seven steps and the photo cards. Everything is built
// in code; no image files. Local frame: x right, y up, +z towards the viewer.
import { THREE, box, lathe, quad, cyl, mat, tex, lin, slabParts } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { rslab, flat } from './props.js';
import { DIM } from './models.js';
import { TAU, mk, cv, seeded, merged, M4, seg, brushedGrain, planeXZ } from './geo.js';

let GRAIN = null;
const grain = () => GRAIN || (GRAIN = brushedGrain(512, 47, false, 1.5));
/** Brushed aluminium. */
export const alu = (o = {}) => mat({ color: lin('#9aa0a8'), rough: 0.38, metal: 1, env: 0.7, aniso: 0.7, brush: 'u', nrm: grain(), nrmK: 0.2, nrmScale: 2, ...o });
/** Moulded plastic / rubber. */
export const plastic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.6, env: 0.12, ...o });
/** Cardboard and paper: matte, no reflections. */
export const paper = (hex, o = {}) => mat({ color: lin(hex), rough: 0.84, env: 0.04, ...o });
/** Beech wood. */
export const wood = (hex = '#c9a36b', o = {}) => mat({ color: lin(hex), rough: 0.55, env: 0.12, bump: { k: 160, a: 0.04, axis: 'x' }, ...o });
/** Ellipsoid of revolution around z. */
const ellipsoid = (r, l, seg = 10, rows = 8) =>
  lathe(
    Array.from({ length: rows + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / rows) * Math.PI;
      return [r * Math.cos(a), l * Math.sin(a)];
    }),
    seg,
  );

// ------------------------------------------------------------------ phone stand
/** How the phone sits on the stand: bottom edge at height y0, leaning back by th. */
export const SEAT = { th: 0.22, y0: 0.5, z0: 0.3 };
/**
 * Phone stand: a beech base, a back plate the phone leans on, a ledge with a rubber lip. The plate's
 * front face lies just behind the phone's back.
 */
export function buildStand() {
  const root = new THREE.Group();
  const { th, y0, z0 } = SEAT;
  const body = wood();
  const pad = plastic('#1a1d22', { rough: 0.85, env: 0.05 });
  const base = flat(rslab(1.3, 1.15, 0.1, 0.16, body, 0.03));
  base.position.set(0, 0.05, 0.1);
  root.add(base);
  const L = 1.45;
  const T = 0.07;
  const by = 0.1;
  const zf = (y) => z0 - (y - y0) * Math.tan(th) - DIM.d / 2 / Math.cos(th) - 0.004;
  const ym = by + (L / 2) * Math.cos(th);
  const zm = zf(ym);
  const sup = mk(box(0.9, L, T), body);
  sup.rotation.x = -th;
  sup.position.set(0, ym - (T / 2) * Math.sin(th), zm - (T / 2) * Math.cos(th));
  root.add(sup);
  const yl = y0 - (DIM.d / 2) * Math.sin(th) - 0.003;
  const ledge = mk(box(0.9, 0.1, 0.3), body);
  ledge.position.set(0, yl - 0.05, z0 - 0.02);
  const lip = mk(box(0.9, 0.12, 0.05), pad);
  lip.position.set(0, yl + 0.02, z0 + (DIM.d / 2) * Math.cos(th) + 0.03);
  root.add(ledge, lip);
  return root;
}
/** Put a phone on the stand. */
export function seatPhone(ph) {
  const { th, y0, z0 } = SEAT;
  ph.rotation.set(-th, 0, 0);
  ph.position.set(0, y0 + (DIM.h / 2) * Math.cos(th), z0 - (DIM.h / 2) * Math.sin(th));
  return ph;
}

// ------------------------------------------------------------------ window wall
export const WALL_Z = -6.6;
/** The window opening in the wall. */
export const WIN = { x0: -2.7, x1: 2.7, y0: 1.1, y1: 8.4 };
function skylineCanvas() {
  const rnd = seeded(61);
  return cv(1024, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#141f3c');
    gr.addColorStop(0.4, '#33436e');
    gr.addColorStop(0.62, '#8a5f7c');
    gr.addColorStop(0.78, '#d98a62');
    gr.addColorStop(1, '#e9b274');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // thin clouds
    for (let i = 0; i < 9; i++) {
      const x = rnd() * w;
      const y = 250 + rnd() * 330;
      const cw = 120 + rnd() * 220;
      g.fillStyle = `rgba(240,190,170,${0.08 + rnd() * 0.1})`;
      rr(g, x, y, cw, 10 + rnd() * 14, 10);
      g.fill();
    }
    // the far row, then the near row of buildings
    for (let layer = 0; layer < 2; layer++) {
      let x = -20;
      while (x < w) {
        const bw = 46 + rnd() * 74;
        const bh = (layer ? 170 : 100) + rnd() * (layer ? 250 : 150);
        g.fillStyle = layer ? '#161d2e' : '#3a476c';
        g.fillRect(x, h - bh, bw, bh);
        if (layer)
          for (let wy = h - bh + 16; wy < h - 12; wy += 24)
            for (let wx = x + 9; wx < x + bw - 12; wx += 17)
              if (rnd() < 0.36) {
                g.fillStyle = rnd() < 0.8 ? '#ffd98a' : '#bfe3ff';
                g.fillRect(wx, wy, 8, 11);
              }
        x += bw + 3 + rnd() * 10;
      }
    }
  });
}
/**
 * The wall behind the desk: painted panels around a window, the dusk skyline seen through it, a
 * white frame with mullions, a sill, a curtain rod and two pleated curtains.
 */
export function buildWall() {
  const root = new THREE.Group();
  const z = WALL_Z;
  const paint = mat({ color: lin('#55627a'), rough: 0.92, env: 0.03 });
  const piece = (x0, x1, y0, y1) => {
    const m = mk(quad(x1 - x0, y1 - y0), paint);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
    root.add(m);
  };
  piece(-14, WIN.x0, 0, 14);
  piece(WIN.x1, 14, 0, 14);
  piece(WIN.x0, WIN.x1, WIN.y1, 14);
  piece(WIN.x0, WIN.x1, 0, WIN.y0);
  // the view: an unlit picture behind the opening
  const sky = mk(quad(8.6, 9.6), mat({ tex: tex(skylineCanvas()), unlit: true }));
  sky.position.set(0, (WIN.y0 + WIN.y1) / 2, z - 0.9);
  sky.userData.noShadow = true;
  root.add(sky);
  const fr = mat({ color: lin('#d6d0c2'), rough: 0.5, env: 0.15 });
  const bar = (w, h, x, y, d = 0.22) => {
    const m = mk(box(w, h, d), fr);
    m.position.set(x, y, z + d / 2 - 0.1);
    root.add(m);
  };
  const fw = 0.16;
  const ym = (WIN.y0 + WIN.y1) / 2;
  bar(fw, WIN.y1 - WIN.y0 + fw * 2, WIN.x0 - fw / 2, ym);
  bar(fw, WIN.y1 - WIN.y0 + fw * 2, WIN.x1 + fw / 2, ym);
  bar(WIN.x1 - WIN.x0, fw, 0, WIN.y1 + fw / 2);
  bar(WIN.x1 - WIN.x0, fw, 0, WIN.y0 - fw / 2);
  bar(0.1, WIN.y1 - WIN.y0, 0, ym, 0.14);
  bar(WIN.x1 - WIN.x0, 0.1, 0, 4.9, 0.14);
  const sill = mk(box(WIN.x1 - WIN.x0 + 0.7, 0.12, 0.6), fr);
  sill.position.set(0, WIN.y0 - 0.06, z + 0.3);
  root.add(sill);
  // curtains: vertical folds
  const cur = paper('#a8674a', { rough: 0.9, env: 0.03 });
  const folds = [];
  for (const sx of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const x = sx * (WIN.x1 + 0.14 + i * 0.2);
      folds.push([cyl(0.115, 9.0, 10), M4(x, 4.7, z + 0.3 + (i % 2) * 0.05, -Math.PI / 2, 0, 0)]);
    }
  root.add(mk(merged(folds), cur));
  const rod = mk(cyl(0.045, 9.9, 10), mat({ color: lin('#2a2d33'), rough: 0.4, metal: 0.8, env: 0.6 }));
  rod.rotation.y = Math.PI / 2;
  rod.position.set(0, 9.3, z + 0.32);
  root.add(rod);
  return root;
}

// ------------------------------------------------------------------ mug, laptop, cloud, cactus, books
/** A mug of coffee; the handle is on the +x side. */
export function buildMug() {
  const root = new THREE.Group();
  const cer = mat({ color: lin('#d8d2c4'), rough: 0.35, env: 0.3, coat: 0.3, coatRough: 0.1 });
  const body = mk(
    lathe(
      [
        [0, 0],
        [0.2, 0],
        [0.235, 0.04],
        [0.235, 0.5],
        [0.21, 0.5],
        [0.21, 0.07],
        [0, 0.07],
      ],
      28,
    ),
    cer,
  );
  body.rotation.x = -Math.PI / 2;
  const coffee = mk(cyl(0.208, 0.01, 24), mat({ color: lin('#3b2416'), rough: 0.2, env: 0.4 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.42;
  const handle = mk(ringOf(0.15, 0.105, 0.03), cer);
  handle.position.set(0.27, 0.27, 0);
  root.add(body, coffee, handle);
  return root;
}
function ringOf(r0, r1, t) {
  return lathe(
    [
      [r0, -t],
      [r0, t],
      [r1, t],
      [r1, -t],
      [r0, -t],
    ],
    20,
  );
}

function laptopScreen() {
  return cv(800, 500, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#20304f');
    gr.addColorStop(1, '#3d2f55');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#eef0f4';
    rr(g, 90, 50, 620, 400, 14);
    g.fill();
    g.fillStyle = '#d5d9e0';
    rr(g, 90, 50, 620, 44, 14);
    g.fill();
    g.fillRect(90, 76, 620, 18);
    ['#e2674f', '#e9b44c', '#6fbf73'].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(116 + i * 26, 72, 8, 0, TAU);
      g.fill();
    });
    g.fillStyle = '#1b1d22';
    g.font = '800 26px Inter';
    g.textBaseline = 'middle';
    g.fillText('Foto & Video', 120, 130);
    const cols = ['#6fa8dc', '#e6a57a', '#7fbf8f', '#c58fb5', '#e3c46a', '#8f9fd6'];
    for (let i = 0; i < 12; i++) {
      const x = 120 + (i % 6) * 96;
      const y = 166 + Math.floor(i / 6) * 124;
      g.fillStyle = cols[i % 6];
      rr(g, x, y, 80, 100, 8);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.35)';
      g.beginPath();
      g.arc(x + 56, y + 26, 10, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(0,0,0,0.18)';
      g.beginPath();
      g.moveTo(x, y + 100);
      g.lineTo(x + 30, y + 50);
      g.lineTo(x + 56, y + 78);
      g.lineTo(x + 80, y + 60);
      g.lineTo(x + 80, y + 100);
      g.closePath();
      g.fill();
    }
  });
}
/** An open laptop; its screen faces +z. */
export function buildLaptop() {
  const root = new THREE.Group();
  const body = alu();
  const W = 2.0;
  const D = 1.3;
  const T = 0.05;
  const base = flat(rslab(W, D, T, 0.09, body, 0.015));
  base.position.y = T / 2;
  const deck = cv(800, 520, (g, w, h) => {
    g.fillStyle = '#8a9099';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#262a31';
    for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) (rr(g, 40 + c * 52 - (r % 2) * 12, 36 + r * 50, 45, 40, 7), g.fill());
    g.fillStyle = '#7b818b';
    rr(g, 190, 316, 420, 160, 12);
    g.fill();
  });
  const deckM = mk(planeXZ(-W / 2 + 0.07, W / 2 - 0.07, -D / 2 + 0.07, D / 2 - 0.07, T + 0.02), mat({ tex: tex(deck), rough: 0.5, env: 0.3 }));
  const lid = new THREE.Group();
  lid.position.set(0, T, -D / 2 + 0.03);
  lid.rotation.x = -0.3;
  const shell = rslab(W, D, 0.035, 0.09, body, 0.012);
  shell.position.y = D / 2;
  const scr = mk(quad(W - 0.14, D - 0.14), mat({ tex: tex(laptopScreen()), rough: 0.3, env: 0.25, glow: 0.45 }));
  scr.position.set(0, D / 2, 0.0175 + 0.022);
  lid.add(shell, scr);
  root.add(base, deckM, lid);
  root.userData = { W, D, T };
  return root;
}

/** The cloud of the cloud storage: a few soft lumps. */
export function buildCloud() {
  const root = new THREE.Group();
  const m = mat({ color: lin('#aebbd0'), rough: 0.9, env: 0.1 });
  const parts = [
    [0, 0, 0, 0.5, 0.34],
    [-0.5, -0.06, 0, 0.36, 0.26],
    [0.52, -0.08, 0, 0.34, 0.24],
    [0.18, 0.2, 0, 0.34, 0.3],
    [-0.22, 0.14, 0, 0.3, 0.26],
  ];
  for (const [x, y, z, r, l] of parts) {
    const e = mk(ellipsoid(r, l, 16, 10), m);
    e.position.set(x, y, z);
    e.userData.noShadow = true;
    root.add(e);
  }
  root.userData = { W: 1.75, H: 0.9 };
  return root;
}

/** A small cactus in a terracotta pot. */
export function buildCactus() {
  const root = new THREE.Group();
  const pot = mk(
    lathe(
      [
        [0, 0],
        [0.22, 0],
        [0.3, 0.42],
        [0.32, 0.46],
        [0.28, 0.46],
        [0.26, 0.42],
        [0, 0.42],
      ],
      24,
    ),
    mat({ color: lin('#b5653f'), rough: 0.8, env: 0.06 }),
  );
  pot.rotation.x = -Math.PI / 2;
  const green = mat({ color: lin('#4f7d58'), rough: 0.7, env: 0.1 });
  const body = mk(ellipsoid(0.17, 0.5, 14, 10), green);
  body.rotation.x = -Math.PI / 2;
  body.position.y = 0.84;
  const armA = mk(ellipsoid(0.09, 0.2, 10, 8), green);
  armA.rotation.x = -Math.PI / 2;
  armA.position.set(0.2, 0.78, 0);
  const armB = mk(ellipsoid(0.08, 0.16, 10, 8), green);
  armB.rotation.x = -Math.PI / 2;
  armB.position.set(-0.18, 0.68, 0.04);
  const flower = mk(ellipsoid(0.06, 0.05, 10, 6), mat({ color: lin('#d9534f'), rough: 0.6, env: 0.1 }));
  flower.position.y = 1.35;
  root.add(pot, body, armA, armB, flower);
  root.userData = { top: 1.4 };
  return root;
}

/** Three books lying flat. */
export function buildBooks() {
  const root = new THREE.Group();
  const cols = ['#7a3b3b', '#2f4f6b', '#c9b48a'];
  let y = 0;
  cols.forEach((c, i) => {
    const h = 0.16 + i * 0.03;
    const w = 1.1 - i * 0.08;
    const d = 0.8 - i * 0.05;
    const b = mk(box(w, h, d), paper(c));
    b.position.set(0, y + h / 2, 0);
    b.rotation.y = (i - 1) * 0.12;
    root.add(b);
    y += h;
  });
  root.userData = { top: y };
  return root;
}

// ------------------------------------------------------------------ level gauge
export const GAUGE = { W: 0.34, H: 2.1, D: 0.1 };
/**
 * A level gauge that stands beside the phone: a dark column, a fill that rises from the bottom,
 * ticks at 25 / 50 / 75 %, a label cap on top and a flag with the percentage that follows the level.
 * userData.set(frac, hex, text).
 */
export function buildGauge() {
  const root = new THREE.Group();
  const { W, H, D } = GAUGE;
  const tilt = new THREE.Group();
  tilt.position.set(0, 0.05, 0);
  tilt.rotation.x = -0.12;
  const trackM = mat({ color: lin('#20242b'), rough: 0.5, env: 0.2 });
  const sp = slabParts(W, H, D, W / 2, 0.02, 10, 3);
  const track = new THREE.Group();
  track.add(mk(sp.front, trackM), mk(sp.back, trackM), mk(sp.side, trackM));
  track.position.y = H / 2;
  tilt.add(track);
  const FW = W - 0.1;
  const FH = H - 0.1;
  const Y0 = 0.05;
  const fillM = mat({ color: lin('#d8432f'), rough: 0.45, env: 0.1, emissive: [0.1, 0.02, 0.01] });
  const fill = mk(box(FW, FH, 0.03), fillM);
  fill.position.set(0, Y0 + FH / 2, D / 2 + 0.022);
  tilt.add(fill);
  const tickM = mat({ color: lin('#eceae3'), rough: 0.6, env: 0.05 });
  for (const f of [0.25, 0.5, 0.75]) {
    const tk = mk(box(FW, 0.016, 0.038), tickM);
    tk.position.set(0, Y0 + FH * f, D / 2 + 0.022);
    tilt.add(tk);
  }
  // the free zone at the top (shown when a minimum of free space is asked for)
  const zoneM = mat({ color: lin('#2a9d5c'), rough: 0.45, env: 0.1, emissive: lin('#2a9d5c').map((v) => v * 0.3) });
  const zone = mk(box(FW, FH * 0.1, 0.034), zoneM);
  zone.position.set(0, Y0 + FH * 0.95, D / 2 + 0.022);
  zone.visible = false;
  tilt.add(zone);
  // label cap
  const capCv = cv(400, 100, () => {});
  const capBack = mk(box(0.68, 0.21, 0.04), trackM);
  capBack.position.set(0, H + 0.15, 0);
  const cap = mk(quad(0.62, 0.155), mat({ tex: tex(capCv), rough: 0.7, env: 0.04 }));
  cap.position.set(0, H + 0.15, 0.022);
  tilt.add(capBack, cap);
  // the flag with the percentage
  const flagCv = cv(260, 100, () => {});
  const flag = new THREE.Group();
  const flagBack = mk(box(0.44, 0.18, 0.04), trackM);
  flagBack.position.z = -0.02;
  const flagM = mk(quad(0.4, 0.154), mat({ tex: tex(flagCv), rough: 0.7, env: 0.04 }));
  flagM.position.z = 0.002;
  flag.add(flagBack, flagM);
  flag.position.set(W / 2 + 0.03 + 0.22, Y0 + FH / 2, D / 2 + 0.02);
  tilt.add(flag);
  const foot = mk(box(0.5, 0.06, 0.42), trackM);
  foot.position.set(0, 0.03, -0.04);
  root.add(tilt, foot);
  let key = '';
  const label = (cv, text, hex) => {
    const g = cv.getContext('2d');
    g.fillStyle = '#20242b';
    g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = hex;
    g.font = `800 ${Math.round(cv.height * 0.6)}px Inter`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, cv.width / 2, cv.height * 0.54);
  };
  root.userData = {
    W,
    H,
    top: H + 0.3,
    /** frac 0..1, hex colour of the fill, text of the cap, free = share of the top that stays free (green). */
    set(frac, hex, text = '', free = 0) {
      const f = Math.max(0.02, Math.min(1, frac));
      fill.scale.y = f;
      fill.position.y = Y0 + (FH * f) / 2;
      fillM.color = lin(hex);
      fillM.emissive = lin(hex).map((v) => v * 0.28);
      flag.position.y = Y0 + FH * f;
      zone.visible = free > 0;
      if (free > 0) {
        zone.scale.y = free / 0.1;
        zone.position.y = Y0 + FH * (1 - free / 2);
      }
      const k = Math.round(frac * 100) + '|' + text;
      if (k === key) return;
      key = k;
      label(flagCv, Math.round(frac * 100) + ' %', '#eceae3');
      flagM.material.tex = tex(flagCv);
      label(capCv, text, '#eceae3');
      cap.material.tex = tex(capCv);
    },
  };
  root.userData.set(0.5, '#d8432f', 'MEMORI');
  return root;
}

// ------------------------------------------------------------------ app tiles
export const TILE_COLS = ['#3f6fb5', '#c24a3f', '#3f9a63', '#c98a2b', '#7d5bb5', '#b8507f', '#2f8f8a', '#c46a2f'];
export const TILE_GLYPHS = ['chat', 'cam', 'play', 'note', 'globe', 'mail', 'game', 'cart'];
/** White pictograms for the tiles, drawn in a box of size s centred on (x, y). */
function glyph(g, name, x, y, s, col = '#ffffff') {
  const h = s / 2;
  g.save();
  g.strokeStyle = col;
  g.fillStyle = col;
  g.lineWidth = s * 0.1;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (name === 'chat') {
    rr(g, x - h * 0.8, y - h * 0.66, s * 0.8, s * 0.58, s * 0.16);
    g.fill();
    g.beginPath();
    g.moveTo(x - h * 0.4, y + h * 0.3);
    g.lineTo(x - h * 0.5, y + h * 0.78);
    g.lineTo(x + h * 0.02, y + h * 0.4);
    g.closePath();
    g.fill();
  } else if (name === 'cam') {
    rr(g, x - h * 0.84, y - h * 0.5, s * 0.84, s * 0.62, s * 0.1);
    g.stroke();
    g.beginPath();
    g.arc(x, y + h * 0.12, h * 0.26, 0, TAU);
    g.stroke();
  } else if (name === 'play') {
    g.beginPath();
    g.moveTo(x - h * 0.4, y - h * 0.66);
    g.lineTo(x + h * 0.66, y);
    g.lineTo(x - h * 0.4, y + h * 0.66);
    g.closePath();
    g.fill();
  } else if (name === 'note') {
    g.beginPath();
    g.ellipse(x - h * 0.3, y + h * 0.5, h * 0.3, h * 0.22, -0.4, 0, TAU);
    g.fill();
    g.fillRect(x - h * 0.06, y - h * 0.7, s * 0.07, s * 0.6);
    g.beginPath();
    g.moveTo(x - h * 0.06, y - h * 0.7);
    g.lineTo(x + h * 0.6, y - h * 0.46);
    g.lineTo(x + h * 0.6, y - h * 0.1);
    g.lineTo(x - h * 0.06, y - h * 0.34);
    g.closePath();
    g.fill();
  } else if (name === 'globe') {
    g.beginPath();
    g.arc(x, y, h * 0.74, 0, TAU);
    g.stroke();
    g.beginPath();
    g.ellipse(x, y, h * 0.32, h * 0.74, 0, 0, TAU);
    g.moveTo(x - h * 0.74, y);
    g.lineTo(x + h * 0.74, y);
    g.stroke();
  } else if (name === 'mail') {
    rr(g, x - h * 0.84, y - h * 0.56, s * 0.84, s * 0.56, s * 0.07);
    g.stroke();
    g.beginPath();
    g.moveTo(x - h * 0.78, y - h * 0.44);
    g.lineTo(x, y + h * 0.1);
    g.lineTo(x + h * 0.78, y - h * 0.44);
    g.stroke();
  } else if (name === 'game') {
    rr(g, x - h * 0.86, y - h * 0.44, s * 0.86, s * 0.44, s * 0.2);
    g.stroke();
    g.beginPath();
    g.moveTo(x - h * 0.48, y - h * 0.18);
    g.lineTo(x - h * 0.48, y + h * 0.18);
    g.moveTo(x - h * 0.66, y);
    g.lineTo(x - h * 0.3, y);
    g.stroke();
    g.beginPath();
    g.arc(x + h * 0.32, y - h * 0.1, s * 0.06, 0, TAU);
    g.arc(x + h * 0.56, y + h * 0.1, s * 0.06, 0, TAU);
    g.fill();
  } else if (name === 'cart') {
    g.beginPath();
    g.moveTo(x - h * 0.86, y - h * 0.62);
    g.lineTo(x - h * 0.6, y - h * 0.62);
    g.lineTo(x - h * 0.36, y + h * 0.28);
    g.lineTo(x + h * 0.6, y + h * 0.28);
    g.lineTo(x + h * 0.8, y - h * 0.34);
    g.lineTo(x - h * 0.52, y - h * 0.34);
    g.stroke();
    g.beginPath();
    g.arc(x - h * 0.26, y + h * 0.6, s * 0.07, 0, TAU);
    g.arc(x + h * 0.5, y + h * 0.6, s * 0.07, 0, TAU);
    g.fill();
  } else if (name === 'warn') {
    g.beginPath();
    g.moveTo(x, y - h * 0.8);
    g.lineTo(x + h * 0.84, y + h * 0.66);
    g.lineTo(x - h * 0.84, y + h * 0.66);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.moveTo(x, y - h * 0.26);
    g.lineTo(x, y + h * 0.16);
    g.stroke();
    g.beginPath();
    g.arc(x, y + h * 0.42, s * 0.05, 0, TAU);
    g.fill();
  } else if (name === 'clock') {
    g.beginPath();
    g.arc(x, y, h * 0.76, 0, TAU);
    g.stroke();
    g.beginPath();
    g.moveTo(x, y - h * 0.42);
    g.lineTo(x, y);
    g.lineTo(x + h * 0.32, y + h * 0.2);
    g.stroke();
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
    glyph(g, name, w / 2, w / 2, w * 0.5);
  });
}
/** An app tile: a rounded slab with its icon on the front (+z) and a small status light. */
export function buildTile(hex, name) {
  const g = new THREE.Group();
  const sp = slabParts(0.52, 0.52, 0.09, 0.12, 0.025, 6, 3);
  const side = plastic(hex, { rough: 0.4, env: 0.2, coat: 0.3, coatRough: 0.1 });
  const front = mat({ tex: tex(tileCanvas(hex, name)), rough: 0.4, env: 0.2, coat: 0.3, coatRough: 0.1 });
  g.add(mk(sp.front, front), mk(sp.back, side), mk(sp.side, side));
  const ledM = mat({ color: lin('#2a2d33'), rough: 0.4, env: 0.2, emissive: [0, 0, 0] });
  const led = mk(cyl(0.035, 0.02, 14), ledM);
  led.position.set(0.17, 0.17, 0.05);
  g.add(led);
  g.userData = {
    /** Light the status light (k 0..1) in a colour. */
    led(k, hex = '#7fd1a8') {
      ledM.emissive = lin(hex).map((v) => v * 1.6 * k);
      ledM.color = lin(k > 0.02 ? hex : '#2a2d33');
    },
  };
  return g;
}
/** A row of n tiles on a rail, raised by o.rise. userData.tiles = [tile, ...]. */
export function buildRack(n, o = {}) {
  const root = new THREE.Group();
  const gap = o.gap ?? 0.64;
  const w = (n - 1) * gap + 0.84;
  const y0 = o.rise ?? 0;
  const wd = wood('#b98f5e');
  if (y0 > 0) {
    const riser = mk(box(w, y0, 0.5), wd);
    riser.position.set(0, y0 / 2, -0.06);
    root.add(riser);
  }
  const rail = mk(box(w, 0.09, 0.36), wd);
  rail.position.set(0, y0 + 0.045, 0);
  root.add(rail);
  const th = 0.2;
  const tiles = [];
  for (let i = 0; i < n; i++) {
    const t = buildTile(TILE_COLS[(o.off ?? 0) + i], TILE_GLYPHS[(o.off ?? 0) + i]);
    t.position.set((i - (n - 1) / 2) * gap, y0 + 0.09 + 0.26 * Math.cos(th) + 0.012, 0.03);
    t.rotation.x = -th;
    root.add(t);
    tiles.push(t);
  }
  root.userData = { tiles, w, top: y0 + 0.09 + 0.52 * Math.cos(th) };
  return root;
}
/** Two rows of three tiles (back row first in userData.tiles) for the "hapus aplikasi" shot. */
export function buildRack2() {
  const root = new THREE.Group();
  const back = buildRack(3, { rise: 0.56, off: 0 });
  back.position.set(0, 0, -0.52);
  const front = buildRack(3, { off: 3 });
  root.add(back, front);
  root.userData = { tiles: [...back.userData.tiles, ...front.userData.tiles], w: back.userData.w, top: back.userData.top };
  return root;
}

// ------------------------------------------------------------------ cache pile, bug, old phone
/** A pile of ten small blocks: the cache that piles up. userData.cubes = [mesh, ...] (bottom row first). */
export function buildCache() {
  const root = new THREE.Group();
  const rnd = seeded(31);
  const cols = ['#5d7f8f', '#7f8f9a', '#8a7f6a', '#6b7f6e'];
  const cubes = [];
  const s = 0.2;
  let y = 0;
  [4, 3, 2, 1].forEach((n, li) => {
    for (let i = 0; i < n; i++) {
      const c = mk(box(s, s, s), paper(cols[(i + li) % cols.length], { rough: 0.7, env: 0.08 }));
      c.position.set((i - (n - 1) / 2) * (s + 0.012), y + s / 2, (rnd() - 0.5) * 0.03);
      c.rotation.y = (rnd() - 0.5) * 0.22;
      c.userData.home = c.position.clone();
      root.add(c);
      cubes.push(c);
    }
    y += s;
  });
  root.userData = { cubes, top: y };
  return root;
}

/** A small beetle; it crawls along +z. */
export function buildBug() {
  const root = new THREE.Group();
  const shell = mat({ color: lin('#b4432f'), rough: 0.3, env: 0.4, coat: 0.6, coatRough: 0.08 });
  const dark = mat({ color: lin('#1c1a1a'), rough: 0.5, env: 0.2 });
  const body = mk(ellipsoid(0.11, 0.15, 16, 10), shell);
  body.position.y = 0.115;
  const head = mk(ellipsoid(0.06, 0.06, 12, 8), dark);
  head.position.set(0, 0.1, 0.17);
  const parts = [];
  for (const z of [-0.08, 0, 0.08])
    for (const sx of [-1, 1]) {
      parts.push(seg([sx * 0.07, 0.09, z], [sx * 0.2, 0.0, z + (z > 0 ? 0.05 : z < 0 ? -0.05 : 0)], 0.012, 6));
    }
  for (const sx of [-1, 1]) parts.push(seg([sx * 0.03, 0.13, 0.2], [sx * 0.09, 0.22, 0.3], 0.009, 6));
  const legs = mk(merged(parts), dark);
  const seam = mk(box(0.012, 0.012, 0.25), dark);
  seam.position.set(0, 0.223, -0.01);
  root.add(body, head, legs, seam);
  root.userData = { size: 0.3 };
  return root;
}

/** The "HP jadul": a keypad phone that stands on a small foot. */
export function buildOldPhone() {
  const root = new THREE.Group();
  const lean = new THREE.Group();
  lean.rotation.x = -0.26;
  const bodyM = mat({ color: lin('#39465e'), rough: 0.45, env: 0.25 });
  const sp = slabParts(0.66, 1.5, 0.17, 0.14, 0.03, 6, 3);
  lean.add(mk(sp.front, bodyM), mk(sp.back, bodyM), mk(sp.side, bodyM));
  const scr = cv(240, 180, (g, w) => {
    g.fillStyle = '#9fb58a';
    g.fillRect(0, 0, w, 180);
    g.fillStyle = '#1d2a1a';
    g.font = '700 24px JBMono';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('Sinyal', w / 2, 46);
    g.fillText('lemah', w / 2, 78);
    g.font = '700 18px JBMono';
    g.fillText('Baterai 12%', w / 2, 136);
  });
  const bez = mk(box(0.56, 0.44, 0.012), mat({ color: lin('#15181d'), rough: 0.3, env: 0.4 }));
  bez.position.set(0, 0.42, 0.087);
  const screen = mk(quad(0.5, 0.375), mat({ tex: tex(scr), rough: 0.3, env: 0.3, glow: 0.25 }));
  screen.position.set(0, 0.42, 0.115);
  lean.add(bez, screen);
  const keyM = mat({ color: lin('#c9ccd2'), rough: 0.5, env: 0.2 });
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 3; c++) {
      const k = rslab(0.15, 0.1, 0.03, 0.03, keyM, 0.008);
      k.position.set((c - 1) * 0.185, -0.07 - r * 0.135, 0.098);
      lean.add(k);
    }
  const nav = rslab(0.3, 0.09, 0.03, 0.045, mat({ color: lin('#8f96a3'), rough: 0.4, env: 0.3 }), 0.008);
  nav.position.set(0, 0.105, 0.098);
  lean.add(nav);
  lean.position.set(0, 0.75, 0);
  const foot = mk(box(0.4, 0.07, 0.34), plastic('#1a1d22', { rough: 0.8 }));
  foot.position.set(0, 0.035, -0.1);
  root.add(lean, foot);
  root.userData = { top: 1.48 };
  return root;
}

// ------------------------------------------------------------------ toolbox
/** A red toolbox with a handle and two latches. */
export function buildToolbox() {
  const root = new THREE.Group();
  const red = mat({ color: lin('#a8392e'), rough: 0.42, metal: 0.25, env: 0.35, coat: 0.3, coatRough: 0.15 });
  const dark = mat({ color: lin('#22252a'), rough: 0.5, metal: 0.7, env: 0.5 });
  const W = 1.2;
  const D = 0.58;
  const H = 0.52;
  const body = mk(box(W, H * 0.62, D), red);
  body.position.y = H * 0.31;
  const lid = mk(box(W + 0.03, H * 0.34, D + 0.03), red);
  lid.position.y = H * 0.62 + 0.02 + H * 0.17;
  const seam = mk(box(W + 0.014, 0.03, D + 0.014), dark);
  seam.position.y = H * 0.62 + 0.01;
  root.add(body, lid, seam);
  for (const sx of [-1, 1]) {
    const post = mk(box(0.05, 0.16, 0.05), dark);
    post.position.set(sx * 0.3, H + 0.1, 0);
    const latch = mk(box(0.1, 0.14, 0.03), dark);
    latch.position.set(sx * 0.34, H * 0.66, D / 2 + 0.02);
    root.add(post, latch);
  }
  const grip = mk(box(0.72, 0.055, 0.07), dark);
  grip.position.set(0, H + 0.2, 0);
  root.add(grip);
  root.userData = { W, D, H, top: H + 0.23 };
  return root;
}

// ------------------------------------------------------------------ easel with the seven steps
export const ROWS7 = ['RESTART', 'UPDATE', 'CACHE', 'APLIKASI', 'MEMORI', 'ANIMASI', 'RESET'];
/** The seven steps on a sheet clipped to a small easel. userData.set(n) ticks the first n rows. */
export function buildBoard() {
  const root = new THREE.Group();
  const W = 1.08;
  const H = 1.86;
  const Y0 = 0.3;
  const lean = new THREE.Group();
  lean.position.y = Y0;
  lean.rotation.x = -0.14;
  const wd = wood('#b98f5e');
  const frame = mk(box(W, H, 0.05), wd);
  frame.position.set(0, H / 2, 0);
  const sheetCv = cv(552, 950, () => {});
  const sheet = mk(quad(0.96, 1.65), mat({ tex: tex(sheetCv), rough: 0.86, env: 0.04 }));
  sheet.position.set(0, H / 2 - 0.05, 0.05);
  const clip = mk(box(0.36, 0.09, 0.05), mat({ color: lin('#aeb3bb'), rough: 0.3, metal: 1, env: 0.8 }));
  clip.position.set(0, H - 0.06, 0.06);
  lean.add(frame, sheet, clip);
  for (const sx of [-1, 1]) {
    const leg = mk(box(0.07, Y0 + 0.2, 0.07), wd);
    leg.position.set(sx * 0.42, (Y0 + 0.2) / 2, -0.065);
    root.add(leg);
  }
  // the prop leg stays behind the leaning board (it ends below the point where the sheet tilts back)
  const back = mk(box(0.07, 1.1, 0.07), wd);
  back.rotation.x = 0.2;
  back.position.set(0, 0.55, -0.3);
  root.add(lean, back);
  let key = '';
  const draw = (k, bad) => {
    const g = sheetCv.getContext('2d');
    g.fillStyle = '#e9e6dc';
    g.fillRect(0, 0, 552, 950);
    g.fillStyle = '#1f2a44';
    g.font = '800 44px Inter';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('7 LANGKAH', 40, 64);
    g.fillStyle = '#b9b3a4';
    g.fillRect(40, 100, 472, 3);
    ROWS7.forEach((s, i) => {
      const y = 172 + i * 112;
      g.strokeStyle = '#5b6270';
      g.lineWidth = 5;
      g.strokeRect(44, y - 27, 54, 54);
      g.fillStyle = '#22262e';
      g.font = '800 44px Inter';
      g.textAlign = 'left';
      g.fillText(s, 126, y + 3);
      g.fillStyle = '#8a8f99';
      g.font = '700 28px JBMono';
      g.textAlign = 'right';
      g.fillText(String(i + 1), 512, y + 3);
      g.textAlign = 'left';
      if (i === bad) {
        g.strokeStyle = '#c8402f';
        g.lineWidth = 11;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(54, y - 17);
        g.lineTo(88, y + 17);
        g.moveTo(88, y - 17);
        g.lineTo(54, y + 17);
        g.stroke();
      } else if (i < k) {
        g.strokeStyle = '#2f9e62';
        g.lineWidth = 12;
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(52, y);
        g.lineTo(68, y + 17);
        g.lineTo(102, y - 22);
        g.stroke();
      }
    });
  };
  root.userData = {
    rows: ROWS7,
    top: Y0 + H * Math.cos(0.14),
    /** Tick the first k rows; row `bad` (default -1: none) shows a red cross instead. */
    set(k, bad = -1) {
      const kk = k + ':' + bad;
      if (kk === key) return;
      key = kk;
      draw(k, bad);
      sheet.material.tex = tex(sheetCv);
    },
  };
  root.userData.set(0);
  return root;
}

// ------------------------------------------------------------------ photo cards
function picCanvas(i) {
  return cv(310, 220, (g, w, h) => {
    g.fillStyle = '#f1eee6';
    g.fillRect(0, 0, w, h);
    const x0 = 14;
    const y0 = 14;
    const pw = w - 28;
    const ph = h - 50;
    g.save();
    g.beginPath();
    g.rect(x0, y0, pw, ph);
    g.clip();
    if (i === 0) {
      const gr = g.createLinearGradient(0, y0, 0, y0 + ph);
      gr.addColorStop(0, '#3d4f7c');
      gr.addColorStop(1, '#e39a62');
      g.fillStyle = gr;
      g.fillRect(x0, y0, pw, ph);
      g.fillStyle = '#ffd98a';
      g.beginPath();
      g.arc(x0 + pw * 0.72, y0 + ph * 0.34, 18, 0, TAU);
      g.fill();
      g.fillStyle = '#2a3552';
      g.beginPath();
      g.moveTo(x0, y0 + ph);
      g.lineTo(x0 + pw * 0.3, y0 + ph * 0.36);
      g.lineTo(x0 + pw * 0.52, y0 + ph * 0.7);
      g.lineTo(x0 + pw * 0.72, y0 + ph * 0.48);
      g.lineTo(x0 + pw, y0 + ph * 0.82);
      g.lineTo(x0 + pw, y0 + ph);
      g.closePath();
      g.fill();
    } else if (i === 1) {
      g.fillStyle = '#8fc4e6';
      g.fillRect(x0, y0, pw, ph * 0.55);
      g.fillStyle = '#2f6f9a';
      g.fillRect(x0, y0 + ph * 0.55, pw, ph * 0.45);
      g.fillStyle = '#fff';
      g.beginPath();
      g.moveTo(x0 + pw * 0.42, y0 + ph * 0.2);
      g.lineTo(x0 + pw * 0.42, y0 + ph * 0.6);
      g.lineTo(x0 + pw * 0.66, y0 + ph * 0.6);
      g.closePath();
      g.fill();
      g.fillStyle = '#6b4a34';
      g.fillRect(x0 + pw * 0.38, y0 + ph * 0.6, pw * 0.3, 9);
    } else if (i === 2) {
      g.fillStyle = '#1f2a44';
      g.fillRect(x0, y0, pw, ph);
      const rnd = seeded(7);
      for (let x = x0; x < x0 + pw; ) {
        const bw = 22 + rnd() * 22;
        const bh = 30 + rnd() * 80;
        g.fillStyle = '#39456a';
        g.fillRect(x, y0 + ph - bh, bw, bh);
        g.fillStyle = '#ffd98a';
        for (let k = 0; k < 4; k++) g.fillRect(x + 5 + rnd() * (bw - 12), y0 + ph - bh + 8 + rnd() * (bh - 20), 5, 6);
        x += bw + 2;
      }
    } else {
      g.fillStyle = '#cfe3c4';
      g.fillRect(x0, y0, pw, ph);
      for (let k = 0; k < 6; k++) {
        const x = x0 + 24 + k * 44;
        g.fillStyle = k % 2 ? '#3f7a55' : '#2f6145';
        g.beginPath();
        g.moveTo(x, y0 + ph * 0.2);
        g.lineTo(x + 22, y0 + ph * 0.82);
        g.lineTo(x - 22, y0 + ph * 0.82);
        g.closePath();
        g.fill();
        g.fillStyle = '#6b4a34';
        g.fillRect(x - 3, y0 + ph * 0.82, 6, ph * 0.18);
      }
    }
    g.restore();
    g.fillStyle = '#8a8f99';
    g.font = '700 20px JBMono';
    g.textBaseline = 'middle';
    g.fillText(['gunung', 'pantai', 'kota', 'hutan'][i % 4], x0, h - 18);
  });
}
/** A photo card (picture on the +z face). */
export function buildCard(i) {
  const root = new THREE.Group();
  const sp = slabParts(0.62, 0.44, 0.02, 0.04, 0.006, 5, 2);
  const front = mat({ tex: tex(picCanvas(i)), rough: 0.6, env: 0.08 });
  const pm = paper('#e9e5da');
  root.add(mk(sp.front, front), mk(sp.back, pm), mk(sp.side, pm));
  root.userData = { W: 0.62, H: 0.44 };
  return root;
}
