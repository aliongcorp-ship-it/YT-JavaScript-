// stage.js — the props that stand on the showroom bench of "HP Terbaik Harga 3–4 Juta Desember 2026":
// the phone stand, the tent price card, the chipset on its board, the RAM module, the battery cell
// with its charge window, the app tiles with their tray and cabinet, the plinth and the charging dock.
// Everything is built in code; no image files. Local frame: x right, y up, +z towards the viewer.
import { THREE, slabParts, box, cyl, lathe, dome, ring, extrude, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rslab, flat, up } from './props.js';
import { DIM } from './models.js';
import { TAU, mk, cv, seeded, q4, merged, M4, seg, hexRgb, mixRgb, rgb, brushedGrain } from './geo.js';

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const FONT = 'Inter';
const MONO = 'JBMono';
let GRAIN_U = null;
let GRAIN_V = null;
const grainU = () => GRAIN_U || (GRAIN_U = brushedGrain(512, 31, false, 1.5));
const grainV = () => GRAIN_V || (GRAIN_V = brushedGrain(512, 37, true, 1.5));
/** Brushed aluminium. */
export const alu = (o = {}) => mat({ color: lin('#b9bdc4'), rough: 0.32, metal: 1, env: 0.85, aniso: 0.8, brush: 'u', nrm: grainU(), nrmK: 0.2, nrmScale: 2, ...o });
/** Slab with a textured front (+z) and a plain body. */
function texSlab(w, h, d, r, e, mFront, mBody) {
  const sp = slabParts(w, h, d, r, e, 8, 3);
  const g = new THREE.Group();
  g.add(mk(sp.front, mFront), mk(sp.back, mBody), mk(sp.side, mBody));
  return g;
}
const rrect = (c, x, y, w, h, r) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};

// ------------------------------------------------------------------ phone stand
/**
 * Retail stand: a base plate, a wedge whose inclined face carries the object's back and a lip in
 * front of its bottom edge. Nothing touches the object except along those two faces.
 * o: tilt (radians), thick (thickness of the object), len (length of the wedge face), bw / bd (base),
 * ww (width of the wedge and the lip). userData: th, z0 (z of the object's bottom centre), y0 (its height).
 */
export function buildStand(o = {}) {
  const root = new THREE.Group();
  const th = o.tilt ?? 0.28;
  const thick = o.thick ?? DIM.d;
  const len = o.len ?? 1.45;
  const bw = o.bw ?? 1.7;
  const bd = o.bd ?? 1.7;
  const ww = o.ww ?? 0.9;
  const z0 = o.z0 ?? 0.08;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const metal = alu();
  const base = flat(rslab(bw, bd, 0.1, Math.min(0.16, bw * 0.12), metal, 0.02));
  base.position.y = 0.05;
  // wedge: the front face runs from the object's back-bottom corner up along its back
  const f0z = z0 - (thick / 2) * c;
  const f1z = f0z - len * s;
  const f1y = 0.1 + len * c;
  const zb = f1z - Math.min(0.22, len * 0.2);
  const wedge = mk(
    extrude(
      [
        [-zb, 0.1],
        [-f0z, 0.1],
        [-f1z, f1y],
        [-zb, f1y],
      ],
      ww,
    ),
    metal,
  );
  wedge.rotation.y = Math.PI / 2;
  wedge.position.x = -ww / 2;
  const lipH = o.lipH ?? 0.16;
  const lip = mk(box(ww, lipH, 0.06), metal);
  lip.position.set(0, 0.1 + lipH / 2, z0 + (thick / 2) * c + 0.03);
  root.add(base, wedge, lip);
  root.userData = { th, z0, y0: 0.1 + (thick / 2) * s };
  return root;
}
/** Put an object (centre at its local origin, length objH along its local y) on a stand. */
export function seat(obj, stand, objH) {
  const { th, z0, y0 } = stand.userData;
  obj.rotation.set(-th, 0, 0);
  obj.position.set(0, y0 + (objH / 2) * Math.cos(th), z0 - (objH / 2) * Math.sin(th));
  return obj;
}
export const seatPhone = (ph, stand) => seat(ph, stand, DIM.h);

// ------------------------------------------------------------------ tent card
/**
 * Folded tent card (an inverted V) with a label on its front face. draw(g, w, h) paints the label.
 * The card stands on y = 0; its ridge is at z = 0.
 */
export function buildTent(w, h, draw, o = {}) {
  const root = new THREE.Group();
  const phi = o.tilt ?? 0.42;
  const t = 0.018;
  const a = h * Math.tan(phi);
  const e = t / Math.cos(phi);
  const ti = t / Math.sin(phi);
  const paper = mat({ color: lin(o.paper || '#e9e4d8'), rough: 0.8, env: 0.12 });
  const body = mk(
    extrude(
      [
        [-a, 0],
        [-a + e, 0],
        [0, h - ti],
        [a - e, 0],
        [a, 0],
        [0, h],
      ],
      w,
    ),
    paper,
  );
  body.rotation.y = Math.PI / 2;
  body.position.x = -w / 2;
  const len = h / Math.cos(phi);
  const m = (o.margin ?? 0.05) / len;
  const mx = o.marginX ?? 0.05;
  const P = (u, x) => [x, h * u + Math.sin(phi) * 0.004, a * (1 - u) + Math.cos(phi) * 0.004];
  const cv0 = cv(Math.round(o.pxW ?? 512), Math.round((o.pxW ?? 512) * ((h - 0.1) / (w - 0.1))), draw);
  const face = mk(q4(P(m, -w / 2 + mx), P(m, w / 2 - mx), P(1 - m, w / 2 - mx), P(1 - m, -w / 2 + mx), [0, Math.sin(phi), Math.cos(phi)]), mat({ tex: tex(cv0), rough: 0.7, env: 0.1 }));
  root.add(body, face);
  const ctx = cv0.getContext('2d');
  root.userData = {
    w,
    h,
    /** Repaint the label: draw(g, w, h). */
    set(d) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv0.width, cv0.height);
      d(ctx, cv0.width, cv0.height);
      face.material.tex.d = ctx.getImageData(0, 0, cv0.width, cv0.height).data;
    },
  };
  return root;
}

// ------------------------------------------------------------------ chipset
function lidCanvas(label, sub, tone = 0) {
  const s = 512;
  return cv(s, s, (c) => {
    const g = c.createLinearGradient(0, 0, s, s);
    const base = tone > 0 ? ['#d2d6dc', '#b9bec7', '#9da4b0'] : ['#c3c8d2', '#a9afbb', '#8d94a1'];
    g.addColorStop(0, base[0]);
    g.addColorStop(0.5, base[1]);
    g.addColorStop(1, base[2]);
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
    const rnd = seeded(5);
    for (let i = 0; i < 1400; i++) {
      const l = 30 + rnd() * 200;
      c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rnd() * 0.06})`;
      c.fillRect(rnd() * s - l / 2, rnd() * s, l, 1);
    }
    c.strokeStyle = 'rgba(30,36,50,0.5)';
    c.lineWidth = 6;
    rrect(c, 20, 20, s - 40, s - 40, 22);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.45)';
    c.lineWidth = 2;
    rrect(c, 26, 26, s - 52, s - 52, 18);
    c.stroke();
    c.fillStyle = 'rgba(18,22,34,0.86)';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const lines = String(label).split('\n');
    const fs = lines.length > 1 ? 62 : lines[0].length > 9 ? 60 : 84;
    c.font = `900 ${fs}px ${FONT}`;
    lines.forEach((ln, i) => c.fillText(ln, s / 2, s * 0.4 + (i - (lines.length - 1) / 2) * fs * 1.05));
    if (sub) {
      c.font = `800 30px ${MONO}`;
      c.fillText(sub, s / 2, s * 0.66);
    }
    // data-matrix code and a pin-1 dot
    const r2 = seeded(9);
    const n = 10;
    const cell = (s * 0.2) / n;
    c.fillStyle = 'rgba(18,22,34,0.72)';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (x === 0 || y === n - 1 || r2() > 0.5) c.fillRect(s * 0.4 + x * cell, s * 0.74 + y * cell, cell - 1, cell - 1);
    c.beginPath();
    c.arc(s * 0.14, s * 0.14, 9, 0, TAU);
    c.fill();
  });
}
function boardCanvas(w, h, seed) {
  const rnd = seeded(seed);
  return cv(w, h, (c) => {
    c.fillStyle = '#0c2a22';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      // copper traces: straight runs with a 45 degree jog
      let x = rnd() * w;
      let y = rnd() * h;
      c.strokeStyle = `rgba(70,170,130,${0.16 + rnd() * 0.2})`;
      c.lineWidth = 1.5 + rnd() * 2;
      c.beginPath();
      c.moveTo(x, y);
      const n = 2 + ((rnd() * 4) | 0);
      for (let k = 0; k < n; k++) {
        if (rnd() > 0.5) x += (rnd() - 0.5) * w * 0.4;
        else y += (rnd() - 0.5) * h * 0.4;
        c.lineTo(x, y);
      }
      c.stroke();
      c.fillStyle = 'rgba(214,180,110,0.5)';
      c.beginPath();
      c.arc(x, y, 3.2, 0, TAU);
      c.fill();
    }
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.04})`;
      c.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
  });
}
/**
 * Chipset on a carrier board, lying on the table (y = 0 is the board's underside).
 * o: s (package size), board ([w, d] or null), label, sub, seed. userData.glow(k) lights the lid edge.
 */
export function buildChip(o = {}) {
  const root = new THREE.Group();
  const s = o.s ?? 1.3;
  const bw = o.board ? o.board[0] : s * 1.5;
  const bd = o.board ? o.board[1] : s * 1.5;
  const by = o.board ? 0.06 : 0;
  const pcbM = mat({ tex: tex(boardCanvas(512, Math.round((512 * bd) / bw), o.seed ?? 3)), rough: 0.5, env: 0.3, coat: 0.35, coatRough: 0.12 });
  if (o.board) {
    const board = flat(texSlab(bw, bd, by, 0.08, 0.01, pcbM, mat({ color: lin('#0a2019'), rough: 0.6, env: 0.2 })));
    board.position.y = by / 2;
    root.add(board);
  }
  const sub = flat(texSlab(s, s, 0.05, 0.03, 0.008, pcbM, mat({ color: lin('#10352a'), rough: 0.5, env: 0.25 })));
  sub.position.y = by + 0.025;
  const lidM = mat({ tex: tex(lidCanvas(o.label || 'SoC', o.sub || 'CPU · GPU · NPU', o.tone || 0)), rough: 0.38, metal: 0.9, env: 0.8, emissive: [0, 0, 0] });
  const lid = flat(texSlab(s * 0.8, s * 0.8, 0.07, 0.05, 0.012, lidM, mat({ color: lin('#aeb4bf'), rough: 0.35, metal: 0.9, env: 0.8 })));
  lid.position.y = by + 0.05 + 0.035;
  root.add(sub, lid);
  // decoupling capacitors around the package
  const cap = [];
  const n = Math.round(s * 5);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n - 0.5;
    for (const [x, z, rx] of [
      [u * s * 0.92, s * 0.45, 0],
      [u * s * 0.92, -s * 0.45, 0],
      [s * 0.45, u * s * 0.92, Math.PI / 2],
      [-s * 0.45, u * s * 0.92, Math.PI / 2],
    ])
      cap.push([box(0.05, 0.03, 0.028), M4(x, by + 0.065, z, 0, rx, 0)]);
  }
  const capM = mat({ color: lin('#b08a5a'), rough: 0.5, env: 0.3 });
  root.add(mk(merged(cap), capM));
  root.userData = {
    s,
    lidY: by + 0.12,
    glow(k, col = [0.2, 0.7, 1.2]) {
      lidM.emissive = [col[0] * k * 0.25, col[1] * k * 0.25, col[2] * k * 0.25];
    },
  };
  return root;
}

// ------------------------------------------------------------------ RAM module
/** Memory module lying on the table: a board with eight chips and gold fingers. o: w, n chips, label. */
export function buildRam(o = {}) {
  const root = new THREE.Group();
  const w = o.w ?? 2.2;
  const d = w * 0.34;
  const t = 0.04;
  const pcb = cv(768, 256, (c) => {
    c.fillStyle = '#10261f';
    c.fillRect(0, 0, 768, 256);
    const rnd = seeded(21);
    for (let i = 0; i < 160; i++) {
      c.strokeStyle = `rgba(80,180,140,${0.12 + rnd() * 0.18})`;
      c.lineWidth = 1.5;
      c.beginPath();
      const x = rnd() * 768;
      const y = rnd() * 256;
      c.moveTo(x, y);
      c.lineTo(x + (rnd() - 0.5) * 120, y + (rnd() - 0.5) * 60);
      c.stroke();
    }
  });
  const board = flat(texSlab(w, d, t, 0.03, 0.006, mat({ tex: tex(pcb), rough: 0.5, env: 0.3, coat: 0.3, coatRough: 0.12 }), mat({ color: lin('#0c2019'), rough: 0.6, env: 0.2 })));
  board.position.y = t / 2;
  root.add(board);
  const n = o.n ?? 8;
  const cw = (w * 0.82) / n;
  const chipM = mat({ color: lin('#15171c'), rough: 0.4, env: 0.35, coat: 0.3, coatRough: 0.1 });
  const list = [];
  for (let i = 0; i < n; i++) list.push([box(cw * 0.74, 0.035, d * 0.5), M4(-w * 0.41 + cw * (i + 0.5), t + 0.0175, -d * 0.06)]);
  root.add(mk(merged(list), chipM));
  // gold fingers along the near edge
  const gold = mat({ color: lin('#d9a441'), rough: 0.3, metal: 1, env: 0.9 });
  const fl = [];
  const nf = Math.round(w * 22);
  for (let i = 0; i < nf; i++) {
    if (Math.abs(i - nf * 0.62) < 1.2) continue; // the key notch
    fl.push([box((w * 0.9) / nf - 0.012, 0.006, d * 0.11), M4(-w * 0.45 + ((w * 0.9) / nf) * (i + 0.5), t + 0.003, d * 0.4)]);
  }
  root.add(mk(merged(fl), gold));
  if (o.label) {
    // a small sticker with the capacity on the middle chips
    const st = cv(256, 96, (c) => {
      c.fillStyle = '#e9e4d8';
      c.fillRect(0, 0, 256, 96);
      c.fillStyle = '#14171c';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = `900 54px ${FONT}`;
      c.fillText(o.label, 128, 50);
    });
    const sticker = flat(texSlab(w * 0.3, d * 0.22, 0.004, 0.01, 0.001, mat({ tex: tex(st), rough: 0.7, env: 0.1 }), mat({ color: lin('#e9e4d8'), rough: 0.8, env: 0.1 })));
    sticker.position.set(0, t + 0.037, -d * 0.06);
    root.add(sticker);
  }
  root.userData = { w, d };
  return root;
}

// ------------------------------------------------------------------ battery cell
function cellCanvas(cap, accent) {
  return cv(512, 928, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#2a2e36');
    g.addColorStop(0.5, '#3a3f49');
    g.addColorStop(1, '#262a31');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    const rnd = seeded(17);
    for (let i = 0; i < 900; i++) {
      const y = rnd() * h;
      c.fillStyle = `rgba(255,255,255,${0.01 + rnd() * 0.03})`;
      c.fillRect(0, y, w, 1);
    }
    // label block
    rrect(c, 44, 60, w - 88, 300, 18);
    c.fillStyle = '#e9e4d8';
    c.fill();
    c.fillStyle = accent;
    c.fillRect(44, 60, w - 88, 26);
    c.fillStyle = '#14171c';
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    c.font = `900 96px ${FONT}`;
    c.fillText(cap, 76, 206);
    c.font = `800 40px ${FONT}`;
    c.fillText('mAh', 78, 262);
    c.font = `700 28px ${MONO}`;
    c.fillStyle = 'rgba(20,23,28,0.7)';
    c.fillText('Li-ion · 3.87 V', 78, 320);
    // safety pictograms
    c.strokeStyle = 'rgba(233,228,216,0.55)';
    c.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      const x = 76 + i * 84;
      rrect(c, x, 760, 60, 60, 10);
      c.stroke();
    }
    c.fillStyle = 'rgba(233,228,216,0.55)';
    c.font = `800 26px ${MONO}`;
    c.fillText('CE  Li-ion  00', 76, 866);
    // the window that shows the charge
    rrect(c, w - 150, 400, 86, 330, 14);
    c.fillStyle = '#07080a';
    c.fill();
    c.strokeStyle = 'rgba(233,228,216,0.35)';
    c.lineWidth = 3;
    c.stroke();
    for (let i = 1; i < 5; i++) {
      c.fillStyle = 'rgba(233,228,216,0.3)';
      c.fillRect(w - 150, 400 + (330 * i) / 5 - 1, 86, 2);
    }
  });
}
/**
 * Prismatic cell standing on a small foot. The charge window is a real 3D bar in front of the label.
 * userData.setLevel(k, rgb) sets the charge 0..1 and its colour (linear rgb).
 */
export function buildBattery(o = {}) {
  const root = new THREE.Group();
  const w = o.w ?? 1.2;
  const h = o.h ?? 2.1;
  const d = o.d ?? 0.3;
  const fy = 0.12;
  const foot = mk(box(w + 0.2, fy, d + 0.26), mat({ color: lin('#1b1e23'), rough: 0.55, env: 0.25 }));
  foot.position.y = fy / 2;
  const body = texSlab(w, h, d, 0.07, 0.02, mat({ tex: tex(cellCanvas(o.cap || '5000', o.accent || '#f08a5d')), rough: 0.42, metal: 0.5, env: 0.5 }), mat({ color: lin('#2b2f37'), rough: 0.4, metal: 0.6, env: 0.5 }));
  body.position.y = fy + h / 2;
  // terminals on top
  const term = mat({ color: lin('#c9cdd4'), rough: 0.25, metal: 1, env: 0.9 });
  const tl = [];
  for (const x of [-w * 0.26, w * 0.26]) tl.push([cyl(0.075, 0.07, 20), M4(x, fy + h + 0.035, 0, -Math.PI / 2, 0, 0)]);
  root.add(foot, body, mk(merged(tl), term));
  // charge bar: bottom at the window's lower edge
  const wx = w / 2 - 0.107; // centre of the window in the label (w - 150 + 43 of 512)
  const ww = (86 / 512) * w - 0.03;
  const wh = (330 / 928) * h - 0.03;
  const wy0 = fy + h / 2 - h / 2 + ((928 - 730) / 928) * h + 0.015;
  const barM = mat({ color: [0, 0, 0], emissive: [0.2, 1.0, 0.5], unlit: true });
  const bar = mk(box(ww, wh, 0.012), barM);
  bar.position.set(wx, wy0 + wh / 2, d / 2 + 0.008);
  bar.userData.noShadow = true;
  root.add(bar);
  let last = -1;
  root.userData = {
    w,
    h,
    d,
    top: fy + h + 0.07,
    /** k = charge 0..1; col = linear rgb of the bar. */
    setLevel(k, col = [0.2, 1.0, 0.5]) {
      const kk = Math.max(0.004, clamp01(k));
      bar.scale.y = kk;
      bar.position.y = wy0 + (wh * kk) / 2;
      barM.emissive = col;
    },
  };
  root.userData.setLevel(1);
  return root;
}

// ------------------------------------------------------------------ app tiles, tray and cabinet
function tileCanvas(kind, col) {
  return cv(256, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    const base = hexRgb(col);
    g.addColorStop(0, rgb(mixRgb(base, [255, 255, 255], 0.2)));
    g.addColorStop(1, rgb(mixRgb(base, [0, 0, 0], 0.28)));
    rrect(c, 0, 0, w, h, 56);
    c.fillStyle = g;
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.96)';
    c.strokeStyle = 'rgba(255,255,255,0.96)';
    c.lineWidth = 16;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const k = 128;
    if (kind === 'chat') {
      rrect(c, 58, 66, 140, 100, 30);
      c.fill();
      c.beginPath();
      c.moveTo(92, 160);
      c.lineTo(84, 196);
      c.lineTo(126, 162);
      c.closePath();
      c.fill();
    } else if (kind === 'camera') {
      rrect(c, 56, 82, 144, 96, 20);
      c.stroke();
      c.beginPath();
      c.arc(k, 130, 28, 0, TAU);
      c.stroke();
      c.fillRect(98, 62, 60, 16);
    } else if (kind === 'game') {
      rrect(c, 48, 88, 160, 86, 40);
      c.stroke();
      c.beginPath();
      c.moveTo(96, 112);
      c.lineTo(96, 150);
      c.moveTo(77, 131);
      c.lineTo(115, 131);
      c.stroke();
      c.beginPath();
      c.arc(158, 118, 8, 0, TAU);
      c.arc(176, 144, 8, 0, TAU);
      c.fill();
    } else if (kind === 'map') {
      c.beginPath();
      c.arc(k, 104, 44, Math.PI, 0);
      c.lineTo(k, 200);
      c.closePath();
      c.fill();
      c.fillStyle = col;
      c.beginPath();
      c.arc(k, 104, 16, 0, TAU);
      c.fill();
    } else if (kind === 'music') {
      c.beginPath();
      c.moveTo(104, 176);
      c.lineTo(104, 76);
      c.lineTo(176, 62);
      c.lineTo(176, 160);
      c.stroke();
      c.beginPath();
      c.arc(86, 178, 20, 0, TAU);
      c.arc(158, 162, 20, 0, TAU);
      c.fill();
    } else if (kind === 'video') {
      c.beginPath();
      c.moveTo(96, 70);
      c.lineTo(186, 128);
      c.lineTo(96, 186);
      c.closePath();
      c.fill();
    } else if (kind === 'mail') {
      rrect(c, 52, 78, 152, 100, 14);
      c.stroke();
      c.beginPath();
      c.moveTo(58, 86);
      c.lineTo(k, 136);
      c.lineTo(198, 86);
      c.stroke();
    } else if (kind === 'shop') {
      rrect(c, 66, 98, 124, 96, 14);
      c.stroke();
      c.beginPath();
      c.arc(k, 98, 30, Math.PI, 0);
      c.stroke();
    } else if (kind === 'web') {
      c.beginPath();
      c.arc(k, k, 62, 0, TAU);
      c.stroke();
      c.beginPath();
      c.ellipse(k, k, 26, 62, 0, 0, TAU);
      c.moveTo(66, k);
      c.lineTo(190, k);
      c.stroke();
    } else if (kind === 'clock') {
      c.beginPath();
      c.arc(k, k, 62, 0, TAU);
      c.stroke();
      c.beginPath();
      c.moveTo(k, 86);
      c.lineTo(k, k);
      c.lineTo(160, 150);
      c.stroke();
    } else {
      // photos: a sun over two hills
      c.beginPath();
      c.arc(168, 92, 20, 0, TAU);
      c.fill();
      c.beginPath();
      c.moveTo(48, 184);
      c.lineTo(104, 108);
      c.lineTo(140, 150);
      c.lineTo(164, 124);
      c.lineTo(208, 184);
      c.closePath();
      c.fill();
    }
  });
}
/** App tile: a rounded slab with a pictogram on its front (+z). */
export function buildTile(kind, col) {
  const g = texSlab(0.62, 0.62, 0.09, 0.14, 0.02, mat({ tex: tex(tileCanvas(kind, col)), rough: 0.35, env: 0.35, coat: 0.6, coatRough: 0.06 }), mat({ color: lin('#e9e4d8'), rough: 0.5, env: 0.2 }));
  return g;
}
/**
 * The "desk": a felt-lined tray whose footprint can grow (userData.setSize(w, d)). The tray floor is
 * at y = 0.08; the rim is 0.2 high.
 */
export function buildTray() {
  const root = new THREE.Group();
  const felt = cv(512, 512, (c, w, h) => {
    c.fillStyle = '#26302c';
    c.fillRect(0, 0, w, h);
    const rnd = seeded(61);
    for (let i = 0; i < 26000; i++) {
      c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rnd() * 0.07})`;
      c.fillRect(rnd() * w, rnd() * h, 2, 2);
    }
  });
  const feltM = mat({ tex: tex(felt, { wrap: true }), rough: 0.95, env: 0.03 });
  const floor = flat(texSlab(1, 1, 0.08, 0.02, 0.01, feltM, mat({ color: lin('#1a1d21'), rough: 0.6, env: 0.15 })));
  floor.position.y = 0.04;
  const wood = mat({ color: lin('#6b4a33'), rough: 0.5, env: 0.25, bump: { k: 90, a: 0.05, axis: 'x' } });
  const rim = [];
  const T = 0.12;
  const H = 0.2;
  const mkRim = (sx, sz) => rim.push([box(sx, H, sz), M4(0, 0.04 + H / 2, 0)]);
  // four bars; their transforms are rewritten by setSize
  const bars = [mk(box(1, H, T), wood), mk(box(1, H, T), wood), mk(box(T, H, 1), wood), mk(box(T, H, 1), wood)];
  root.add(floor, ...bars);
  root.userData = {
    /** Outer size of the tray (world units). */
    setSize(w, d) {
      floor.scale.set(w - T, d - T, 1); // the slab is flat: local x = world x, local y = world -z
      bars[0].scale.x = w;
      bars[0].position.set(0, 0.04 + H / 2, -d / 2 + T / 2);
      bars[1].scale.x = w;
      bars[1].position.set(0, 0.04 + H / 2, d / 2 - T / 2);
      bars[2].scale.z = d - 2 * T;
      bars[2].position.set(-w / 2 + T / 2, 0.04 + H / 2, 0);
      bars[3].scale.z = d - 2 * T;
      bars[3].position.set(w / 2 - T / 2, 0.04 + H / 2, 0);
      root.userData.w = w;
      root.userData.d = d;
    },
    /** Slot centre of a grid of cols x rows on the tray (tile size 0.62, gap g). */
    slot(i, cols, rows, g = 0.16) {
      const w = root.userData.w;
      const d = root.userData.d;
      const cw = 0.62 + g;
      const x = (i % cols) - (cols - 1) / 2;
      const z = Math.floor(i / cols) - (rows - 1) / 2;
      const sx = cols * cw + 0.3;
      const sz = rows * cw + 0.3;
      return [(x * cw * w) / sx, 0.08, (z * cw * d) / sz];
    },
  };
  root.userData.setSize(3, 2);
  return root;
}
/**
 * Storage cabinet: a grid of cubbies (cols x rows) for the app tiles. The cubby centres are returned
 * in userData.slots (local coordinates); the tile stands upright in its cubby.
 */
export function buildCabinet(cols = 5, rows = 3) {
  const root = new THREE.Group();
  const cw = 0.78;
  const ch = 0.86;
  const T = 0.07;
  const W = cols * cw + T;
  const H = rows * ch + T;
  const D = 0.5;
  const wood = mat({ color: lin('#5b3f2c'), rough: 0.5, env: 0.22, bump: { k: 80, a: 0.05, axis: 'y' } });
  const back = mat({ color: lin('#17191d'), rough: 0.8, env: 0.05 });
  const list = [];
  for (let i = 0; i <= cols; i++) list.push([box(T, H, D), M4(-W / 2 + T / 2 + i * cw, H / 2, 0)]);
  for (let j = 0; j <= rows; j++) list.push([box(W, T, D), M4(0, T / 2 + j * ch, 0)]);
  root.add(mk(merged(list), wood));
  const bp = mk(box(W - T, H - T, 0.04), back);
  bp.position.set(0, H / 2, -D / 2 + 0.03);
  root.add(bp);
  const slots = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) slots.push([-W / 2 + T / 2 + cw * (i + 0.5), T + ch * (j + 0.5), 0.04]);
  root.userData = { W, H, D, cols, rows, slots };
  return root;
}

// ------------------------------------------------------------------ plinth, dock, bolt
/** Round plinth (lathe) with a bevelled top. */
export function buildPlinth(o = {}) {
  const r = o.r ?? 0.95;
  const h = o.h ?? 0.5;
  const stone = mat({ color: lin(o.color || '#d8d3c8'), rough: 0.55, env: 0.25, bump: { k: 60, a: 0.03 } });
  const m = up(
    mk(
      lathe(
        [
          [0, 0],
          [r, 0],
          [r, h - 0.05],
          [r - 0.05, h],
          [0, h],
        ],
        48,
      ),
      stone,
    ),
  );
  const g = new THREE.Group();
  g.add(m);
  g.userData = { r, h };
  return g;
}
/** Charging dock: a puck with a slot for the cell and a light ring. userData.ring(k) lights the ring. */
export function buildDock() {
  const root = new THREE.Group();
  const r = 1.15;
  const h = 0.22;
  const body = up(
    mk(
      lathe(
        [
          [0, 0],
          [r, 0],
          [r, h - 0.04],
          [r - 0.04, h],
          [0, h],
        ],
        56,
      ),
      mat({ color: lin('#23262c'), rough: 0.5, env: 0.3, coat: 0.3, coatRough: 0.1 }),
    ),
  );
  const ringM = mat({ color: [0, 0, 0], emissive: [0, 0, 0], unlit: true });
  const rg = up(mk(ring(r - 0.1, r - 0.17, h, h + 0.012, 64), ringM));
  rg.userData.noShadow = true;
  root.add(body, rg);
  root.userData = { r, h, ring(k, col = [0.3, 1.0, 0.55]) { ringM.emissive = [col[0] * k, col[1] * k, col[2] * k]; } };
  return root;
}
/** Lightning bolt as a solid (extruded outline), centred on the origin, thickness along z. */
export function buildBolt(h = 1.0, material) {
  const s = h / 2;
  const pts = [
    [0.14, 1.0],
    [-0.5, -0.08],
    [-0.04, -0.08],
    [-0.18, -1.0],
    [0.5, 0.16],
    [0.04, 0.16],
  ].map(([x, y]) => [x * s, y * s]);
  const g = mk(extrude(pts, 0.12, { bevel: 0.012 }), material || mat({ color: [0, 0, 0], emissive: [1.6, 1.0, 0.25], unlit: true }));
  g.position.z = -0.06;
  const grp = new THREE.Group();
  grp.add(g);
  grp.userData = { h };
  return grp;
}

export { texSlab, lidCanvas, boardCanvas, tileCanvas };
