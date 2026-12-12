// stage.js — the props of the second-hand phone shop counter of "HP Bekas: 7 Hal yang Harus Dicek Sebelum Membeli":
// the display riser, the shelf wall of phone boxes, the price tag, the box with the IMEI sticker, the SIM
// tray and card, the fingertip, the potted plant and the checklist stand. Everything is built in code; no
// image files. Local frame: x right, y up, +z towards the viewer.
import { THREE, box, lathe, quad, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { rslab, flat } from './props.js';
import { DIM } from './models.js';
import { TAU, mk, cv, seeded, merged, M4, brushedGrain, planeXZ } from './geo.js';

let GRAIN = null;
const grain = () => GRAIN || (GRAIN = brushedGrain(512, 47, false, 1.5));
/** Brushed aluminium. */
export const alu = (o = {}) => mat({ color: lin('#9aa0a8'), rough: 0.38, metal: 1, env: 0.7, aniso: 0.7, brush: 'u', nrm: grain(), nrmK: 0.2, nrmScale: 2, ...o });
/** Moulded plastic / rubber. */
export const plastic = (hex, o = {}) => mat({ color: lin(hex), rough: 0.6, env: 0.12, ...o });
/** Cardboard and paper: matte, no reflections. */
export const paper = (hex, o = {}) => mat({ color: lin(hex), rough: 0.84, env: 0.04, ...o });
/** Ellipsoid of revolution around z. */
const ellipsoid = (r, l, seg = 10, rows = 8) =>
  lathe(
    Array.from({ length: rows + 1 }, (_, i) => {
      const a = -Math.PI / 2 + (i / rows) * Math.PI;
      return [r * Math.cos(a), l * Math.sin(a)];
    }),
    seg,
  );

// ------------------------------------------------------------------ display riser
/** How the phone sits on the riser: bottom edge at height y0, leaning back by th. */
export const SEAT = { th: 0.2, y0: 0.6, z0: 0.3 };
/**
 * Display riser: a base plate, two ledge blocks with a gap for the charging plug, a front lip and a back
 * support. The phone leans on the support with its bottom edge on the ledges.
 */
export function buildRiser() {
  const root = new THREE.Group();
  const { th, y0, z0 } = SEAT;
  const body = alu();
  const pad = plastic('#15171b', { rough: 0.85, env: 0.05 });
  const base = flat(rslab(1.1, 1.0, 0.08, 0.12, body, 0.02));
  base.position.set(0, 0.04, 0.12);
  root.add(base);
  for (const sx of [-1, 1]) {
    const blk = mk(box(0.3, y0 - 0.1, 0.24), body);
    blk.position.set(sx * 0.36, 0.08 + (y0 - 0.1) / 2, z0 + 0.01);
    const lip = mk(box(0.3, 0.09, 0.035), pad);
    lip.position.set(sx * 0.36, y0 + 0.025, z0 + 0.0895);
    root.add(blk, lip);
  }
  // the front face of the support lies just behind the phone's back
  const L = 1.2;
  const by = 0.08;
  const bz = z0 - (by - y0) * Math.tan(th) - DIM.d / 2 / Math.cos(th) - 0.004;
  const sup = mk(box(0.8, L, 0.05), body);
  sup.rotation.x = -th;
  sup.position.set(0, by + (L / 2) * Math.cos(th) + 0.025 * Math.sin(th), bz - (L / 2) * Math.sin(th) - 0.025 * Math.cos(th));
  root.add(sup);
  return root;
}
/** Put a phone on the riser. */
export function seatPhone(ph) {
  const { th, y0, z0 } = SEAT;
  ph.rotation.set(-th, 0, 0);
  ph.position.set(0, y0 + (DIM.h / 2) * Math.cos(th), z0 - (DIM.h / 2) * Math.sin(th));
  return ph;
}

// ------------------------------------------------------------------ shelf wall
function wallCanvas() {
  const rnd = seeded(41);
  return cv(1024, 512, (g, w, h) => {
    g.fillStyle = '#3b4946';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.015 + rnd() * 0.04})`;
      g.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
    // vertical grooves of a slatted panel
    for (let x = 0; x < w; x += w / 52) {
      g.fillStyle = 'rgba(0,0,0,0.3)';
      g.fillRect(x, 0, 2, h);
      g.fillStyle = 'rgba(255,255,255,0.05)';
      g.fillRect(x + 2, 0, 2, h);
    }
  });
}
/**
 * The shop's shelf wall: a slatted back panel, three boards with a warm light strip under the front
 * edge, and rows of phone boxes in muted colours. o.z: z of the back panel.
 */
export function buildShelves(o = {}) {
  const root = new THREE.Group();
  const W = 26;
  const H = 13;
  const z = o.z ?? -6.6;
  const wall = mk(quad(W, H), mat({ tex: tex(wallCanvas()), rough: 0.86, env: 0.04 }));
  wall.position.set(0, H / 2, z);
  root.add(wall);
  const wood = mat({ color: lin('#8a6846'), rough: 0.6, env: 0.15, bump: { k: 200, a: 0.05, axis: 'x' } });
  const led = mat({ color: lin('#ffe6c0'), emissive: lin('#ffd9a8').map((v) => v * 1.1), rough: 0.6, env: 0 });
  const rnd = seeded(77);
  const PAL = ['#a5865f', '#c4bba6', '#7b8187', '#34425a', '#93604c', '#788a75', '#2b2e34'].map((c) => paper(c));
  const groups = PAL.map(() => []);
  for (const y of [1.9, 3.9, 5.9]) {
    const board = mk(box(W, 0.1, 1.1), wood);
    board.position.set(0, y, z + 0.6);
    const strip = mk(box(W, 0.035, 0.035), led);
    strip.position.set(0, y - 0.075, z + 1.12);
    strip.userData.noShadow = true;
    root.add(board, strip);
    let x = -W / 2 + 0.6;
    while (x < W / 2 - 1.3) {
      const ci = Math.floor(rnd() * PAL.length);
      if (rnd() < 0.22) {
        // a stack of flat boxes
        const n = 2 + Math.floor(rnd() * 2);
        for (let i = 0; i < n; i++) groups[(ci + i) % PAL.length].push([box(1.0, 0.3, 0.86), M4(x + 0.5, y + 0.05 + 0.15 + i * 0.31, z + 0.62, 0, (rnd() - 0.5) * 0.12, 0)]);
        x += 1.0 + 0.2 + rnd() * 0.3;
      } else {
        const bw = 0.72 + rnd() * 0.26;
        const bh = 1.45 + rnd() * 0.3;
        groups[ci].push([box(bw, bh, 0.5), M4(x + bw / 2, y + 0.05 + bh / 2, z + 0.5, 0, (rnd() - 0.5) * 0.08, 0)]);
        x += bw + 0.1 + rnd() * 0.35;
      }
    }
  }
  groups.forEach((list, i) => {
    if (list.length) root.add(mk(merged(list), PAL[i]));
  });
  return root;
}

// ------------------------------------------------------------------ price tag
/** The label of the phone in the shop: a small card on a pole, high enough to be read from the front. */
export function buildTag() {
  const root = new THREE.Group();
  const c = cv(372, 252, (g, w, h) => {
    g.fillStyle = '#d6d0c1';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1b1d22';
    g.font = '900 58px Inter';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('HP BEKAS', w / 2, 74);
    g.fillStyle = '#a8463a';
    g.fillRect(40, 122, w - 80, 5);
    g.fillStyle = '#3a3d44';
    g.font = '700 30px JBMono';
    g.fillText('GRADE A', w / 2, 164);
    g.fillStyle = '#5c6068';
    g.font = '700 21px JBMono';
    g.fillText('MULUS · NORMAL', w / 2, 210);
  });
  const lean = new THREE.Group();
  lean.position.y = 1.0;
  lean.rotation.x = -0.2;
  const plate = mk(box(0.62, 0.42, 0.02), paper('#b9b3a4'));
  plate.position.set(0, 0.24, 0);
  const face = mk(quad(0.62, 0.42), mat({ tex: tex(c), rough: 0.8, env: 0.04 }));
  // clear of the plate by more than the depth-test bias, or the text vanishes in wide shots
  face.position.set(0, 0.24, 0.016);
  lean.add(plate, face);
  const metal = mat({ color: lin('#2a2d33'), rough: 0.4, metal: 0.8, env: 0.6 });
  const pole = mk(
    lathe(
      [
        [0, 0],
        [0.025, 0],
        [0.025, 1.04],
        [0, 1.04],
      ],
      12,
    ),
    metal,
  );
  pole.rotation.x = -Math.PI / 2;
  pole.position.z = -0.03;
  const foot = mk(
    lathe(
      [
        [0, 0],
        [0.22, 0],
        [0.22, 0.025],
        [0.19, 0.05],
        [0, 0.05],
      ],
      24,
    ),
    metal,
  );
  foot.rotation.x = -Math.PI / 2;
  foot.position.z = -0.03;
  root.add(lean, pole, foot);
  return root;
}

// ------------------------------------------------------------------ box with the IMEI sticker
/** The phone's box, lying flat: the lid carries the line drawing and the IMEI sticker. */
export function buildBox(imei) {
  const root = new THREE.Group();
  const W = 1.15;
  const D = 2.5;
  const H = 0.5;
  const body = mk(box(W, H, D), paper('#b3a892'));
  body.position.y = H / 2;
  const top = cv(690, 1500, (g, w) => {
    g.fillStyle = '#c2b8a2';
    g.fillRect(0, 0, w, 1500);
    g.strokeStyle = 'rgba(60,50,35,0.3)';
    g.lineWidth = 4;
    g.strokeRect(24, 24, w - 48, 1452);
    // the line drawing on the lid
    g.strokeStyle = 'rgba(40,36,30,0.7)';
    g.lineWidth = 8;
    rr(g, w / 2 - 150, 120, 300, 600, 44);
    g.stroke();
    g.beginPath();
    g.arc(w / 2, 168, 12, 0, TAU);
    g.stroke();
    g.fillStyle = 'rgba(40,36,30,0.75)';
    g.font = '800 56px Inter';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('SMARTPHONE', w / 2, 812);
    // the sticker
    g.fillStyle = '#e6e2d8';
    rr(g, 30, 920, w - 60, 500, 18);
    g.fill();
    g.fillStyle = '#1b1d22';
    g.textAlign = 'left';
    g.font = '700 40px JBMono';
    g.fillText('IMEI 1', 60, 985);
    g.font = '700 60px JBMono';
    g.fillText(imei, 60, 1085);
    const rnd = seeded(5);
    let x = 60;
    while (x < w - 80) {
      const bw = 2 + Math.floor(rnd() * 4) * 2;
      g.fillRect(x, 1160, bw, 150);
      x += bw + 2 + Math.floor(rnd() * 3) * 2;
    }
    g.font = '700 30px JBMono';
    g.fillText('SN 4KQ7-2M9X', 60, 1368);
  });
  const lid = mk(planeXZ(-W / 2, W / 2, -D / 2, D / 2, H + 0.002), mat({ tex: tex(top), rough: 0.82, env: 0.04 }));
  root.add(body, lid);
  root.userData = { W, D, H };
  return root;
}

// ------------------------------------------------------------------ SIM tray and card
/** The SIM tray (slides out of the phone's left side) and the buyer's card that goes on it. */
export function buildSim() {
  const tray = new THREE.Group();
  tray.add(mk(box(0.24, 0.012, 0.17), mat({ color: lin('#aab0ba'), rough: 0.3, metal: 1, env: 0.8 })));
  const sim = new THREE.Group();
  sim.add(mk(box(0.15, 0.008, 0.13), paper('#d4dde8', { rough: 0.5, env: 0.2 })));
  const chip = mk(box(0.05, 0.002, 0.05), mat({ color: lin('#d9a441'), rough: 0.3, metal: 1, env: 0.9 }));
  chip.position.set(-0.03, 0.005, 0);
  sim.add(chip);
  return { tray, sim };
}

// ------------------------------------------------------------------ fingertip
/** A fingertip whose tip is at the origin and whose body runs back along -z (turn it with a quaternion). */
export function buildFinger() {
  const root = new THREE.Group();
  const r = 0.085;
  const prof = [
    [0, -0.9],
    [r * 0.72, -0.87],
    [r, -0.8],
    [r, -0.13],
    [r * 0.93, -0.055],
    [r * 0.62, -0.014],
    [0, 0],
  ];
  root.add(mk(lathe(prof, 20), mat({ color: lin('#c4947a'), rough: 0.62, env: 0.1 })));
  const nail = mk(
    lathe(
      [
        [0, 0],
        [0.035, 0.001],
        [0.05, 0.006],
        [0.05, 0.012],
        [0, 0.014],
      ],
      16,
    ),
    mat({ color: lin('#e0c5b6'), rough: 0.3, env: 0.3, coat: 0.5, coatRough: 0.08 }),
  );
  nail.rotation.x = -Math.PI / 2;
  nail.position.set(0, r * 0.9, -0.2);
  root.add(nail);
  return root;
}

// ------------------------------------------------------------------ potted plant
/** A small succulent: the near object of the camera test. */
export function buildPlant() {
  const root = new THREE.Group();
  const pot = mk(
    lathe(
      [
        [0, 0],
        [0.15, 0],
        [0.2, 0.27],
        [0.215, 0.3],
        [0.185, 0.3],
        [0.17, 0.27],
        [0, 0.27],
      ],
      24,
    ),
    mat({ color: lin('#966852'), rough: 0.8, env: 0.06 }),
  );
  pot.rotation.x = -Math.PI / 2;
  root.add(pot);
  const leafM = mat({ color: lin('#5b8760'), rough: 0.55, env: 0.15, coat: 0.2, coatRough: 0.3 });
  const rnd = seeded(9);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + rnd() * 0.4;
    const tilt = i === 0 ? 0.05 : 0.45 + rnd() * 0.5;
    const leaf = mk(ellipsoid(0.055, 0.19), leafM);
    leaf.rotation.x = -Math.PI / 2 + tilt;
    leaf.position.y = 0.12;
    const g = new THREE.Group();
    g.position.y = 0.27;
    g.rotation.y = a;
    g.add(leaf);
    root.add(g);
  }
  return root;
}

// ------------------------------------------------------------------ checklist stand
/** The seven checks, written on a board that stands on a pole. userData.set(n) ticks the first n rows. */
export function buildChecklist() {
  const root = new THREE.Group();
  const W = 1.05;
  const H = 1.9;
  const Y0 = 1.0;
  const lean = new THREE.Group();
  lean.position.y = Y0;
  lean.rotation.x = -0.1;
  const board = mk(box(W, H, 0.04), paper('#6a4f37', { rough: 0.7, env: 0.08 }));
  board.position.set(0, H / 2, 0);
  const paperCv = cv(552, 972, () => {});
  const sheet = mk(quad(0.92, 1.62), mat({ tex: tex(paperCv), rough: 0.86, env: 0.04 }));
  sheet.position.set(0, H / 2 - 0.06, 0.026);
  const clip = mk(box(0.4, 0.1, 0.05), mat({ color: lin('#aeb3bb'), rough: 0.3, metal: 1, env: 0.8 }));
  clip.position.set(0, H - 0.07, 0.035);
  lean.add(board, sheet, clip);
  const pole = mk(
    lathe(
      [
        [0, 0],
        [0.035, 0],
        [0.035, Y0 + 0.1],
        [0, Y0 + 0.1],
      ],
      16,
    ),
    mat({ color: lin('#2a2d33'), rough: 0.4, metal: 0.8, env: 0.6 }),
  );
  pole.rotation.x = -Math.PI / 2;
  pole.position.z = -0.06;
  const foot = mk(
    lathe(
      [
        [0, 0],
        [0.34, 0],
        [0.34, 0.03],
        [0.3, 0.06],
        [0, 0.06],
      ],
      28,
    ),
    mat({ color: lin('#2a2d33'), rough: 0.4, metal: 0.8, env: 0.6 }),
  );
  foot.rotation.x = -Math.PI / 2;
  foot.position.z = -0.06;
  root.add(lean, pole, foot);
  const ROWS = ['LAYAR', 'BATERAI', 'PORT', 'SUARA', 'KAMERA', 'IMEI', 'RESET'];
  let n = '';
  const draw = (k, bad) => {
    const g = paperCv.getContext('2d');
    g.fillStyle = '#d3cec1';
    g.fillRect(0, 0, 552, 972);
    g.fillStyle = '#1b1d22';
    g.font = '800 46px Inter';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('CEK HP BEKAS', 40, 66);
    g.fillStyle = '#8a8478';
    g.fillRect(40, 104, 472, 3);
    ROWS.forEach((s, i) => {
      const y = 176 + i * 116;
      g.strokeStyle = '#55585f';
      g.lineWidth = 5;
      g.strokeRect(44, y - 28, 56, 56);
      g.fillStyle = '#2a2d33';
      g.font = '800 50px Inter';
      g.fillText(s, 128, y + 3);
      g.fillStyle = '#8a8478';
      g.font = '700 30px JBMono';
      g.fillText(String(i + 1), 494, y + 3);
      if (i === bad) {
        g.strokeStyle = '#c8402f';
        g.lineWidth = 11;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(54, y - 18);
        g.lineTo(90, y + 18);
        g.moveTo(90, y - 18);
        g.lineTo(54, y + 18);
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
    rows: ROWS,
    top: Y0 + H * Math.cos(0.1),
    /** Tick the first k rows; row `bad` (default -1: none) shows a red cross instead. */
    set(k, bad = -1) {
      const key = k + ':' + bad;
      if (key === n) return;
      n = key;
      draw(k, bad);
      sheet.material.tex = tex(paperCv);
    },
  };
  root.userData.set(0);
  return root;
}
