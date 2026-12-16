// ─────────────────────────────────────────────────────────────────────────────
// Kenapa Harga Naik — the market TABLE set: basket of groceries, price tags,
// receipt, wallet, calendar; the FORECOURT set (pump, hose, barrel) for c3; the
// brass balance scale for c5. Each composition is rendered once into a plate.
// Camera plates: `hero` (pump, c1/c6 anchor), `front` (the table wide, c1/c2),
// `macro` (totals over the receipt, c4), `pom` (the fuel chain, c3),
// `scale` (the balance, c5).
// ─────────────────────────────────────────────────────────────────────────────
import { THREE, box, cyl, lathe, mat, tex, lin, Raster, normalMap, slabParts } from '../../web/engine/pro3d.js';
import { createPlates } from '../../web/engine/plates.js';
import { orbitPos } from '../../web/engine/rig.js';

const M = 108;
const PW = 1080 + M * 2;
const PH = 1920 + M * 2;
const mk = (g, m) => new THREE.Mesh(g, m);
const mkCanvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
};
const cv = (w, h, draw) => {
  const c = mkCanvas(w, h);
  draw(c.getContext('2d'), w, h);
  return c;
};
const seeded = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const norm3 = (v) => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

/** Quad from four corners: a bottom-left, b bottom-right, c top-right, d top-left as seen from the side the normal points to. */
function q4(a, b, c, d, n, uv = [0, 0, 1, 1]) {
  const P = [a, b, c, a, c, d];
  const U = [
    [uv[0], uv[3]], [uv[2], uv[3]], [uv[2], uv[1]],
    [uv[0], uv[3]], [uv[2], uv[1]], [uv[0], uv[1]],
  ];
  const pos = [], nor = [], uvs = [];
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
const wallMat = (canvas) => mat({ color: [1, 1, 1], tex: tex(canvas, { mips: true }), rough: 0.9, env: 0.05 });

/** Half-sphere profile bottom→top: [[radius, height], ...] for lathe(). */
function circleProfile(r) {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI;
    pts.push([Math.max(0.004, Math.sin(a) * r), (1 - Math.cos(a)) * r]);
  }
  return pts;
}

/** Non-indexed tube along [x,y,z] points; flat-shaded, good for chains and hoses. */
function tube(pts, r, n = 6) {
  const V = pts.map((p) => ({ x: p[0], y: p[1], z: p[2] }));
  const stations = Math.max(6, (V.length - 1) * 8);
  const cs = [];
  for (let s = 0; s <= stations; s++) {
    const u = (s / stations) * (V.length - 1);
    const i = Math.min(V.length - 2, Math.floor(u));
    const f = u - i;
    const a = V[i], b = V[i + 1];
    const p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f };
    let t = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    const tl = Math.hypot(t.x, t.y, t.z) || 1;
    t = { x: t.x / tl, y: t.y / tl, z: t.z / tl };
    const up = Math.abs(t.y) > 0.95 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
    let N = { x: up.y * t.z - up.z * t.y, y: up.z * t.x - up.x * t.z, z: up.x * t.y - up.y * t.x };
    const nl = Math.hypot(N.x, N.y, N.z) || 1;
    N = { x: N.x / nl, y: N.y / nl, z: N.z / nl };
    const B = { x: t.y * N.z - t.z * N.y, y: t.z * N.x - t.x * N.z, z: t.x * N.y - t.y * N.x };
    const ring = [];
    for (let k = 0; k < n; k++) {
      const a2 = (k / n) * Math.PI * 2;
      const co = Math.cos(a2) * r, si = Math.sin(a2) * r;
      ring.push({ x: p.x + N.x * co + B.x * si, y: p.y + N.y * co + B.y * si, z: p.z + N.z * co + B.z * si });
    }
    cs.push({ p, ring });
  }
  const pos = [], uv = [];
  for (let s = 0; s < cs.length - 1; s++) {
    const A = cs[s].ring, B2 = cs[s + 1].ring;
    const u0 = s / stations, u1 = (s + 1) / stations;
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n;
      const v0 = k / n, v1 = (k + 1) / n;
      pos.push(A[k].x, A[k].y, A[k].z, A[k2].x, A[k2].y, A[k2].z, B2[k].x, B2[k].y, B2[k].z);
      uv.push(u0, v0, u0, v1, u1, v0);
      pos.push(A[k2].x, A[k2].y, A[k2].z, B2[k2].x, B2[k2].y, B2[k2].z, B2[k].x, B2[k].y, B2[k].z);
      uv.push(u0, v1, u1, v1, u1, v0);
    }
  }
  for (const s of [0, cs.length - 1]) {
    const c = cs[s];
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n;
      const a = c.ring[k], b = c.ring[k2];
      if (s === 0) pos.push(c.p.x, c.p.y, c.p.z, a.x, a.y, a.z, b.x, b.y, b.z);
      else pos.push(c.p.x, c.p.y, c.p.z, b.x, b.y, b.z, a.x, a.y, a.z);
      uv.push(0.5, 0.5, 0.5, 0, 0.5, 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** Ribbon strip along [x,y,z] points of width w; u along the length, v across; faces up. */
function ribbon(pts, w) {
  const V = pts.map((p) => ({ x: p[0], y: p[1], z: p[2] }));
  const at = (s, k) => {
    const i = Math.max(0, Math.min(V.length - 2, Math.floor(s)));
    const f = s - i;
    const a = V[i], b = V[i + 1];
    const p = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f };
    let t = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    const tl = Math.hypot(t.x, t.y, t.z) || 1;
    t = { x: t.x / tl, y: t.y / tl, z: t.z / tl };
    let wd = { x: -t.z, y: 0, z: t.x };
    if (Math.hypot(wd.x, wd.z) < 1e-4) wd = { x: 1, y: 0, z: 0 };
    const nl = Math.hypot(wd.x, wd.y, wd.z) || 1;
    const s2 = (w / 2) * k;
    return { x: p.x + (wd.x / nl) * s2, y: p.y + (wd.y / nl) * s2, z: p.z + (wd.z / nl) * s2 };
  };
  const pos = [], uv = [], nor = [];
  for (let i = 0; i < V.length - 1; i++) {
    const L0 = at(i, -1), R0 = at(i, 1), L1 = at(i + 1, -1), R1 = at(i + 1, 1);
    pos.push(L0.x, L0.y, L0.z, L1.x, L1.y, L1.z, R1.x, R1.y, R1.z);
    uv.push(0, 0, 0, 1, 1, 1);
    pos.push(L0.x, L0.y, L0.z, R1.x, R1.y, R1.z, R0.x, R0.y, R0.z);
    uv.push(0, 0, 1, 1, 1, 0);
    for (let j = 0; j < 6; j++) nor.push(0, 1, 0);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

// ── procedural textures ────────────────────────────────────────────────────
function wallCanvas() {
  return cv(1024, 1024, (g, w, h) => {
    g.fillStyle = '#ded7c6'; g.fillRect(0, 0, w, h);
    const r = seeded(11);
    for (let i = 0; i < 320; i++) {
      const x = r() * w, y = r() * h, ww = 12 + r() * 70, hh = 5 + r() * 26;
      g.globalAlpha = 0.045 + r() * 0.07;
      g.fillStyle = r() < 0.5 ? '#cfc5ae' : '#efe8d8';
      g.fillRect(x, y, ww, hh);
    }
    g.globalAlpha = 1;
    for (let y = 300; y < h; y += 340) {
      g.fillStyle = 'rgba(150,138,116,0.16)'; g.fillRect(0, y, w, 2);
      g.fillStyle = 'rgba(255,252,242,0.4)'; g.fillRect(0, y + 2, w, 1);
    }
  });
}

function tableCanvas() {
  return cv(2048, 1616, (g, w, h) => {
    g.fillStyle = '#8d6f4e'; g.fillRect(0, 0, w, h);
    const r = seeded(7);
    for (let i = 0; i < 26; i++) {
      const y = (i / 26) * h + r() * 12;
      g.globalAlpha = 0.1 + r() * 0.12;
      g.fillStyle = i % 2 ? '#6f5236' : '#a5825c';
      g.fillRect(0, y, w, 4 + r() * 14);
    }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(58,42,28,0.5)'; g.fillRect(0, 1140, w, 5);
    g.fillStyle = 'rgba(255,235,200,0.16)'; g.fillRect(0, 1145, w, 3);
  });
}

function groundCanvas() {
  return cv(1024, 768, (g, w, h) => {
    g.fillStyle = '#cdc6b6'; g.fillRect(0, 0, w, h);
    const r = seeded(13);
    for (let i = 0; i < 900; i++) {
      const x = r() * w, y = r() * h, s = 1 + r() * 3.5;
      g.globalAlpha = 0.1 + r() * 0.16;
      g.fillStyle = r() < 0.55 ? '#b9b2a1' : '#ded7c6';
      g.fillRect(x, y, s, s);
    }
    g.globalAlpha = 1;
    g.fillStyle = 'rgba(90,86,76,0.35)';
    g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
  });
}

function weaveCanvas() {
  return cv(256, 256, (g) => {
    g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#cfc2a2'; g.lineWidth = 6;
    for (let i = -256; i < 512; i += 24) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 256, 256); g.stroke();
    }
    g.strokeStyle = '#f4ecd8'; g.lineWidth = 3;
    for (let i = -256; i < 512; i += 24) {
      g.beginPath(); g.moveTo(i + 12, 0); g.lineTo(i + 268, 256); g.stroke();
    }
  });
}

function receiptCanvas() {
  return cv(400, 1200, (g, w, h) => {
    g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, w, h);
    const r = seeded(29);
    g.fillStyle = '#2a2a2a';
    g.fillRect(130, 34, 140, 26);
    g.fillRect(166, 92, 68, 16);
    g.fillStyle = '#777'; g.fillRect(40, 140, 320, 3);
    let y = 176;
    const rows = ['BERAS 5 KG', 'MINYAK 2 L', 'TELUR 1 KG', 'GAS 3 KG', 'SABUN', 'ROKOK', 'TEH', 'GULA 1 KG'];
    for (const name of rows) {
      g.fillStyle = '#3a3a3a'; g.fillRect(44, y + 6, 150 + r() * 60, 10);
      g.fillRect(300, y + 6, 56, 10);
      y += 44;
    }
    g.fillStyle = '#999'; g.fillRect(40, y + 8, 320, 3); y += 30;
    g.fillStyle = '#222'; g.fillRect(44, y + 10, 130, 18); g.fillRect(240, y + 10, 116, 18);
    g.fillStyle = '#999'; g.fillRect(40, y + 52, 320, 3);
    g.fillStyle = '#333';
    for (let i = 0; i < 24; i++) g.fillRect(40 + i * 15, y + 74, 6, 70);
  });
}

function tagCanvas(text, accent) {
  return cv(320, 190, (g, w, h) => {
    g.fillStyle = '#fdf8ea'; g.fillRect(0, 0, w, h);
    g.strokeStyle = accent; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#20201d';
    g.font = '700 58px sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2);
  });
}

function cartonCanvas() {
  return cv(256, 320, (g, w, h) => {
    const g1 = g.createLinearGradient(0, 0, 0, h);
    g1.addColorStop(0, '#e8eef6'); g1.addColorStop(1, '#ccd8e8');
    g.fillStyle = g1; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2c5fa8'; g.fillRect(0, 140, w, 74);
    g.fillStyle = '#fff';
    g.font = '700 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('SUSU', w / 2, 178);
    g.fillStyle = '#f2b84b'; g.fillRect(24, 40, 208, 60);
  });
}

function eggCanvas() {
  return cv(256, 160, (g, w, h) => {
    const g1 = g.createLinearGradient(0, 0, 0, h);
    g1.addColorStop(0, '#cbb894'); g1.addColorStop(1, '#a8916a');
    g.fillStyle = g1; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(70,50,30,0.35)'; g.lineWidth = 4;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = 'rgba(70,50,30,0.5)';
    g.font = '700 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('TELUR', w / 2, h / 2);
  });
}

function calendarCanvas() {
  return cv(512, 360, (g, w, h) => {
    g.fillStyle = '#f5f1e4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c23b2e'; g.fillRect(0, 0, w, 96);
    g.fillStyle = '#fff'; g.font = '700 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('2026', w / 2, 50);
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
    g.fillStyle = '#333'; g.font = '700 30px sans-serif';
    for (let i = 0; i < 12; i++) {
      g.fillText(months[i], 40 + (i % 4) * 144, 150 + Math.floor(i / 4) * 70);
    }
  });
}

function leatherCanvas() {
  return cv(256, 256, (g, w, h) => {
    const g1 = g.createLinearGradient(0, 0, 0, h);
    g1.addColorStop(0, '#6f4a2e'); g1.addColorStop(1, '#5a3a22');
    g.fillStyle = g1; g.fillRect(0, 0, w, h);
    const r = seeded(31);
    for (let i = 0; i < 700; i++) {
      g.globalAlpha = 0.05 + r() * 0.07;
      g.fillStyle = r() < 0.5 ? '#3d2716' : '#8a6242';
      g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
    }
    g.globalAlpha = 1;
  });
}

function noteCanvas() {
  return cv(256, 160, (g, w, h) => {
    g.fillStyle = '#fbf7ea'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d9d2bd'; g.lineWidth = 2;
    for (let y = 30; y < h; y += 26) { g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke(); }
  });
}

function concreteCanvas() {
  return cv(512, 512, (g, w, h) => {
    g.fillStyle = '#b3ab9c'; g.fillRect(0, 0, w, h);
    const r = seeded(37);
    for (let i = 0; i < 1500; i++) {
      g.globalAlpha = 0.06 + r() * 0.1;
      g.fillStyle = r() < 0.5 ? '#98907f' : '#c9c2b1';
      g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4);
    }
    g.globalAlpha = 1;
  });
}

function stationWallCanvas() {
  return cv(512, 512, (g, w, h) => {
    g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c96a5a'; g.fillRect(0, 120, w, 90);
    g.fillStyle = '#2b6cb0'; g.fillRect(0, 380, w, 60);
    const r = seeded(41);
    for (let i = 0; i < 500; i++) {
      g.globalAlpha = 0.05 + r() * 0.06;
      g.fillStyle = r() < 0.5 ? '#c9c2b1' : '#f5f1e4';
      g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
    }
    g.globalAlpha = 1;
  });
}

function barrelCanvas() {
  return cv(512, 256, (g, w, h) => {
    g.fillStyle = '#2c6fb5'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f0f4f8'; g.fillRect(0, 92, w, 70);
    g.fillStyle = '#1c3f66'; g.font = '700 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('MINYAK', w / 2, 128);
    g.fillStyle = '#245a96';
    g.fillRect(0, 24, w, 10); g.fillRect(0, 222, w, 10);
  });
}

// ── the TABLE set (c1 front, c2, c4, c5, c6) ──────────────────────────────
function buildTableSet() {
  const root = new Group0();
  const gnd = mk(planeXZ(-16, 16, -8, 26, 0), mat({ floor: {}, double: true }));
  gnd.material.floor = { cx: 0, cz: 6, r0: 70, r1: 80, color: [0.62, 0.6, 0.55], alpha: 1, reflect: 0.05, shadow: 0.6, uvScale: 1 };
  root.add(gnd);
  // a warm plaster wall behind the table
  const wm = wallMat(wallCanvas());
  root.add(mk(q4([-16, 0, -6.5], [16, 0, -6.5], [16, 12, -6.5], [-16, 12, -6.5], [0, 0, 1]), wm));

  const tf = mipsOf(tableCanvas(), 114);
  const tableTop = mk(planeXZ(-9, 9, -3.2, 11, 0.78), mat({ floor: {}, double: true }));
  tableTop.material.floor = { cx: 0, cz: 3.9, r0: 60, r1: 70, color: [1, 1, 1], alpha: 1, reflect: 0.18, shadow: 0.6, uvScale: 1, ...tf };
  root.add(tableTop);

  const weave = mat({ color: [1, 1, 1], tex: tex(weaveCanvas(), { mips: true, wrap: true }), rough: 0.9, env: 0.05, nrm: normalMap(weaveCanvas(), 1.6, true), nrmScale: 4, nrmK: 0.7 });
  const basket = new Group0();
  basket.position.set(0, 0, 1);
  basket.rotation.z = -0.035; basket.rotation.x = 0.05; basket.rotation.y = -0.12;
  const BW = 3.2, BD = 2.2, BH = 0.72;
  const base = rslab(BW, BD, 0.14, 0.14, weave);
  base.position.y = 0.85; // top at 0.92, standing on the table (table top = 0.78)
  base.rotation.x = -Math.PI / 2;
  basket.add(base);
  const rail = (w) => rslab(w, 0.15, 0.2, 0.06, weave);
  const railF = rail(BW + 0.16); railF.position.set(0, 0.78 + BH + 0.06, BD / 2 + 0.05);
  const railB = railF.clone(); railB.position.z = -BD / 2 - 0.05;
  const railL = rail(BD + 0.16); railL.rotation.y = Math.PI / 2; railL.position.set(-BW / 2 - 0.05, 0.78 + BH + 0.06, 0);
  const railR = railL.clone(); railR.position.x = BW / 2 + 0.05;
  basket.add(railF, railB, railL, railR);
  const wallF = rslab(BW, BH, 0.16, 0.07, weave); wallF.position.set(0, 0.78 + BH / 2, BD / 2 - 0.02); wallF.rotation.x = 0.13;
  const wallB = wallF.clone(); wallB.position.z = -BD / 2 + 0.02; wallB.rotation.x = -0.13;
  const wallL = rslab(BD, BH, 0.16, 0.07, weave); wallL.rotation.y = Math.PI / 2; wallL.position.set(-BW / 2 + 0.02, 0.78 + BH / 2, 0); wallL.rotation.z = -0.13;
  const wallR = wallL.clone(); wallR.position.x = BW / 2 - 0.02; wallR.rotation.z = 0.13;
  basket.add(wallF, wallB, wallL, wallR);
  const handle = mk(new THREE.TorusGeometry(1.7, 0.07, 8, 40, Math.PI), plastic('#6b4a2a', { rough: 0.6 }));
  handle.position.set(0, 0.78 + BH + 0.14, 0);
  basket.add(handle);
  root.add(basket);

  // ── contents (world y sits on the basket floor at 0.92)
  const F = 0.92;
  const bag = mk(lathe(circleProfile(0.34).map(([x, y]) => [x, y * 2.6])), mat({ color: lin('#e8a95c'), rough: 0.85, env: 0.05 }));
  bag.rotation.set(-Math.PI / 2, 0, 0.3, 'ZYX');
  bag.position.set(-0.85, F, -0.55); basket.add(bag);
  const oil = mk(cyl(0.33, 1.55, 20), plastic('#e8b01e', { rough: 0.3, env: 0.5, alpha: 0.9 }));
  oil.rotation.x = -Math.PI / 2;
  oil.position.set(1.12, F + 0.775, -0.38); basket.add(oil);
  const oilCap = mk(cyl(0.14, 0.18, 16), plastic('#264d8c', { rough: 0.5 }));
  oilCap.rotation.x = -Math.PI / 2;
  oilCap.position.set(1.12, F + 1.55 + 0.09, -0.38); basket.add(oilCap);
  const carton = mk(box(0.78, 1.45, 0.78), mat({ color: [1, 1, 1], tex: tex(cartonCanvas(), { mips: true }), rough: 0.6, env: 0.1 }));
  carton.position.set(0.5, F + 0.725, -0.42); carton.rotation.y = 0.3; basket.add(carton);
  const fold = mk(box(0.24, 0.16, 0.78), plastic('#e7edf5', { rough: 0.6 }));
  fold.position.set(0.5, F + 1.45 + 0.08, -0.42); fold.rotation.y = 0.3; basket.add(fold);
  const eggBox = mk(box(1.05, 0.44, 0.78), mat({ color: [1, 1, 1], tex: tex(eggCanvas(), { mips: true }), rough: 0.85, env: 0.05 }));
  eggBox.position.set(0.98, F + 0.45, 0.5); eggBox.rotation.y = -0.2; basket.add(eggBox);
  const eggM = plastic('#c9955a', { rough: 0.5, env: 0.08 });
  const eggP = circleProfile(0.15).map(([r, z]) => [r, z * 1.3]);
  for (let i = 0; i < 5; i++) {
    const e = mk(lathe(eggP, 12), eggM);
    e.rotation.x = -Math.PI / 2;
    e.position.set(0.62 + (i % 3) * 0.3, F + 0.67, 0.28 + Math.floor(i / 3) * 0.32);
    basket.add(e);
  }
  const tomM = mat({ color: lin('#d12a1e'), rough: 0.6, env: 0.1, emissive: [0.05, 0.004, 0.002] });
  for (const [x, z, s] of [[-0.2, 0.55, 1], [0.28, 0.7, 0.92], [-0.55, 0.75, 0.8]]) {
    const t = mk(lathe(circleProfile(0.32 * s)), tomM);
    t.rotation.x = -Math.PI / 2;
    t.position.set(x, F + 0.3, z);
    basket.add(t);
    const stem = mk(cyl(0.03, 0.12, 8, 0.05), plastic('#33732a', { rough: 0.8 }));
    stem.rotation.x = -Math.PI / 2;
    stem.position.set(x, F + 0.3 + 0.64 * s + 0.05, z); basket.add(stem);
  }
  const lettu = mk(lathe(circleProfile(0.42).map(([r, z]) => [r, z * 0.6]), 16),
    plastic('#4c9940', { rough: 0.85, env: 0.05 }));
  lettu.rotation.x = -Math.PI / 2; lettu.position.set(-0.5, F + 0.1, 0.66); basket.add(lettu);

  // price tags hanging on the front wall
  const tags = [['15K', '#e2674f', -0.95], ['8K', '#f2b84b', 0.1], ['22K', '#6fb6e8', 1.05]];
  for (const [txt, accent, tx] of tags) {
    const tg = rslab(0.84, 0.5, 0.04, 0.05, mat({ color: [1, 1, 1], tex: tex(tagCanvas(txt, accent), { mips: true }), rough: 0.7, env: 0.1 }));
    tg.position.set(tx, 0.78 + 0.35, 1.2); tg.rotation.x = 0.13;
    basket.add(tg);
    const str = mk(box(0.02, 0.36, 0.02), plastic('#333333', { rough: 0.9 }));
    str.position.set(tx, 0.78 + 0.63, 1.19); str.rotation.x = 0.13;
    basket.add(str);
  }

  // the receipt — lying on the table, curling at the end
  const recPts = [
    [0.4, 0.79, 2.45], [0.55, 0.785, 3.1], [0.9, 0.785, 3.9], [1.4, 0.79, 4.7],
    [2.0, 0.82, 5.35], [2.5, 0.9, 5.72], [2.82, 1.15, 5.78], [2.9, 1.45, 5.52],
  ];
  root.add(mk(ribbon(recPts, 0.95), mat({ color: [1, 1, 1], tex: tex(receiptCanvas(), { mips: true }), rough: 0.85, env: 0.05, double: true, emissive: [0.03, 0.03, 0.028] })));

  // wallet, coins, calendar
  const leather = mat({ color: [1, 1, 1], tex: tex(leatherCanvas(), { mips: true, wrap: true }), rough: 0.65, env: 0.15, nrm: normalMap(leatherCanvas(), 1.2, true), nrmScale: 2, nrmK: 0.4 });
  const wallet = new Group0(); wallet.position.set(-2.9, 0.78, 2.9); wallet.rotation.y = 0.45;
  const wb = rslab(1.75, 1.15, 0.26, 0.1, leather); wb.rotation.x = -Math.PI / 2; wb.position.y = 0.13; wallet.add(wb);
  const flap = rslab(1.75, 1.1, 0.16, 0.08, leather); flap.rotation.x = -Math.PI / 2 + 0.12; flap.position.y = 0.32; wallet.add(flap);
  const note = mk(box(1.2, 0.02, 0.6), mat({ color: [1, 1, 1], tex: tex(noteCanvas(), { mips: true }), rough: 0.9 }));
  note.position.set(0.1, 0.27, -0.2); note.rotation.y = -0.2; wallet.add(note);
  root.add(wallet);
  const coinM = plastic('#d9ad47', { rough: 0.3, metal: 0.7, env: 0.5 });
  for (let i = 0; i < 4; i++) {
    const coin = mk(cyl(0.3, 0.07, 22), coinM);
    coin.rotation.x = -Math.PI / 2;
    coin.position.set(-1.7 + (i % 2) * 0.34, 0.78 + 0.035 + Math.floor(i / 2) * 0.07, 4.3 + (i % 3) * 0.16);
    root.add(coin);
  }
  const cal = new Group0(); cal.position.set(-2.3, 0.78, 5.2); cal.rotation.y = 0.5;
  const calBase = rslab(1.7, 1.0, 0.16, 0.07, plastic('#dbd7c7', { rough: 0.7 }));
  calBase.rotation.x = -Math.PI / 2; calBase.position.y = 0.08; cal.add(calBase);
  const calPage = mk(box(1.55, 1.0, 0.03), mat({ color: [1, 1, 1], tex: tex(calendarCanvas(), { mips: true }), rough: 0.8, env: 0.05 }));
  calPage.position.set(0, 0.72, 0.1); calPage.rotation.x = -0.18; cal.add(calPage);
  root.add(cal);
  return root;
}

// ── the FORECOURT set (c3) ─────────────────────────────────────────────────
function buildPumpSet() {
  const root = new Group0();
  const gf = mipsOf(groundCanvas(), 32);
  const gnd = mk(planeXZ(-16, 16, -8, 26, 0), mat({ floor: {}, double: true }));
  gnd.material.floor = { cx: 0, cz: 6, r0: 70, r1: 80, color: [1, 1, 1], alpha: 1, reflect: 0.08, shadow: 0.6, uvScale: 1, ...gf };
  root.add(gnd);
  const apron = rslab(9.5, 2.6, 0.24, 0.2, mat({ color: [1, 1, 1], tex: tex(concreteCanvas(), { mips: true, wrap: true }), rough: 0.95, env: 0.05 }));
  apron.rotation.x = -Math.PI / 2; apron.position.set(0, 0.12, -0.05); root.add(apron);
  const wm = wallMat(stationWallCanvas());
  root.add(mk(q4([-15, 0, -6.5], [15, 0, -6.5], [15, 13, -6.5], [-15, 13, -6.5], [0, 0, 1]), wm));
  root.add(mk(q4([-14.8, 0, 15], [-14.8, 0, -9], [-14.8, 13, -9], [-14.8, 13, 15], [1, 0, 0]), wm));
  root.add(mk(q4([14.8, 0, -9], [14.8, 0, 15], [14.8, 13, 15], [14.8, 13, -9], [-1, 0, 0]), wm));

  // the pump
  const bodyM = plastic('#f0ede6', { rough: 0.4, metal: 0.1, env: 0.4 });
  const plinth = rslab(3.6, 1.9, 0.26, 0.1, mat({ color: [1, 1, 1], tex: tex(concreteCanvas(), { mips: true, wrap: true }), rough: 0.95, env: 0.05 }));
  plinth.rotation.x = -Math.PI / 2; plinth.position.set(0, 0.13, -0.2); root.add(plinth);
  const body = mk(box(3.0, 4.3, 1.5), bodyM);
  body.position.set(0, 0.26 + 2.15, -0.2); root.add(body);
  const face = mk(new THREE.PlaneGeometry(2.4, 1.5), mat({ color: lin('#141a24'), rough: 0.2, metal: 0.2, env: 0.6, emissive: [0.02, 0.05, 0.09] }));
  face.position.set(0, 3.7, 0.56); root.add(face);
  for (let i = 0; i < 3; i++) {
    const rowM = mk(box(1.9, 0.22, 0.04), mat({ color: lin('#1a1f2a'), rough: 0.4, emissive: [0.25, 0.3, 0.36] }));
    rowM.position.set(0, 4.25 - i * 0.42, 0.58); root.add(rowM);
  }
  const canopy = mk(box(2.3, 0.66, 1.6), plastic('#e0342a', { rough: 0.5, env: 0.3 }));
  canopy.position.set(0, 4.56 + 0.33, 0.7); root.add(canopy);
  const light = mk(box(2.1, 0.44, 0.18), mat({ color: lin('#fff2d4'), rough: 0.4, emissive: [0.9, 0.8, 0.55] }));
  light.position.set(0, 4.56 + 0.33, 1.59); root.add(light);

  // nozzle in its holster, hose down to the barrel
  const holster = mk(box(0.4, 0.5, 0.6), plastic('#2a2a2e', { rough: 0.7 }));
  holster.position.set(1.62, 3.4, 0.0); root.add(holster);
  const grip = rslab(0.26, 0.62, 0.34, 0.08, plastic('#28282c', { rough: 0.5 }));
  grip.position.set(1.86, 3.4, 0.24); grip.rotation.z = -0.35; root.add(grip);
  const spout = mk(tube([[1.95, 3.66, 0.3], [2.14, 4.1, 0.36]], 0.06, 8), steel('#b9bcc2', { rough: 0.3 }));
  root.add(spout);
  const hose = mk(tube([[1.86, 3.3, 0.3], [2.35, 2.3, 0.75], [2.5, 1.5, 1.1], [2.1, 1.1, 1.4], [1.7, 1.06, 1.55]], 0.055, 6), plastic('#24242a', { rough: 0.7 }));
  root.add(hose);

  // barrel + jerrycan
  const barrel = mk(cyl(0.5, 1.6, 24), mat({ color: [1, 1, 1], tex: tex(barrelCanvas(), { mips: true, wrap: true }), rough: 0.5, metal: 0.3, env: 0.4 }));
  barrel.position.set(1.55, 0.5, 1.6); barrel.rotation.y = Math.PI / 2; root.add(barrel);
  const jerry = mk(box(1.1, 0.54, 0.8), plastic('#d9811a', { rough: 0.6 }));
  jerry.position.set(-1.55, 0.27, 1.3); jerry.rotation.y = 0.3; root.add(jerry);
  const jcap = mk(cyl(0.12, 0.1, 12), plastic('#333333', { rough: 0.6 }));
  jcap.rotation.x = -Math.PI / 2;
  jcap.position.set(-1.55, 0.59, 1.3); root.add(jcap);
  return root;
}

// ── the SCALE set (c5) ─────────────────────────────────────────────────────
function buildScaleSet() {
  const root = new Group0();
  const brass = plastic('#d4a642', { rough: 0.3, metal: 0.8, env: 0.6 });
  const dark = plastic('#5a3d1f', { rough: 0.7, metal: 0.2 });
  const base = rslab(2.3, 1.5, 0.4, 0.16, brass); base.rotation.x = -Math.PI / 2; base.position.y = 0.2; root.add(base);
  const stem = mk(cyl(0.26, 3.3, 16, 0.16), brass);
  stem.rotation.x = -Math.PI / 2;
  stem.position.set(0, 0.4 + 1.65, 0); root.add(stem);
  const tiltZ = -0.1;
  const beam = rslab(4.8, 0.14, 0.24, 0.06, brass);
  beam.position.set(0, 3.7, 0); beam.rotation.z = tiltZ; root.add(beam);
  const finial = mk(lathe(circleProfile(0.24).map(([x, y]) => [x, y * 0.9])), brass);
  finial.rotation.x = -Math.PI / 2;
  finial.position.set(0, 3.78, 0); root.add(finial);
  const pivot = mk(cyl(0.3, 0.3, 16), brass);
  pivot.rotation.x = Math.PI / 2; pivot.position.set(0, 3.62, 0); root.add(pivot);

  const ex = 2.4;
  const pans = [];
  for (const side of [-1, 1]) {
    const x = side * ex;
    const y = 3.7 + side * ex * Math.sin(tiltZ);
    const pan = mk(cyl(0.72, 0.22, 24, 1.0), brass);
    pan.rotation.x = -Math.PI / 2;
    pan.position.set(x, y - 0.95, 0); pans.push({ side, x, y: y - 0.95 }); root.add(pan);
    const rim = mk(new THREE.TorusGeometry(1.0, 0.05, 8, 30), brass);
    rim.rotation.x = Math.PI / 2; rim.position.set(x, y - 0.85, 0); root.add(rim);
    for (const dx of [-0.55, 0, 0.55]) {
      root.add(mk(tube([[x + dx * 0.4, y - 0.84, 0], [x + dx, y - 0.4, 0], [x, y - 0.02, 0]], 0.028, 4), dark));
    }
  }
  for (let i = 0; i < 7; i++) {
    const coin = mk(cyl(0.26, 0.06, 20), brass);
    coin.rotation.x = -Math.PI / 2;
    coin.position.set(pans[0].x + ((i % 3) - 1) * 0.34, pans[0].y + 0.16 + Math.floor(i / 3) * 0.07, (((i * 7) % 5) - 2) * 0.2);
    root.add(coin);
  }
  const goods = mat({ color: [1, 1, 1], tex: tex(eggCanvas(), { mips: true }), rough: 0.85, env: 0.05 });
  const gBox = mk(box(1.0, 0.42, 0.72), goods);
  gBox.position.set(pans[1].x, pans[1].y + 0.32, 0); gBox.rotation.y = -0.2; root.add(gBox);
  const oilM = mk(cyl(0.26, 1.0, 18), plastic('#e8b01e', { rough: 0.3, env: 0.5, alpha: 0.9 }));
  oilM.position.set(pans[1].x - 0.1, pans[1].y + 0.72, 0.05); root.add(oilM);
  const capM = mk(cyl(0.11, 0.14, 12), plastic('#264d8c', { rough: 0.5 }));
  capM.position.set(pans[1].x - 0.1, pans[1].y + 1.28, 0.05); root.add(capM);
  return root;
}

// ── the plates ─────────────────────────────────────────────────────────────
const PLATES = {
  // the hook: the pump on the forecourt, three-quarter from the right
  hero: { cam: { look: [-0.3, 3.0, 0.2], yaw: 24, pitch: 8, dist: 28, fov: 30 }, blur: 0.5, focus: [0, 3.2, 0] },
  // the table wide: basket, tags, receipt
  front: { cam: { look: [0, 1.6, 1.4], yaw: 0, pitch: 15, dist: 18.5, fov: 30 }, blur: 0.4, focus: [0, 1.2, 1.4] },
  // the totals: over the receipt and the basket
  macro: { cam: { look: [0.5, 1.1, 2.2], yaw: 16, pitch: 24, dist: 14, fov: 30 }, blur: 0.5, focus: [0.6, 1.0, 2.6] },
  // the fuel chain
  pom: { cam: { look: [0.8, 2.8, 0.4], yaw: -46, pitch: 7, dist: 22, fov: 30 }, blur: 0.5, focus: [0.5, 3.2, 0] },
  // the balance
  scale: { cam: { look: [3.6, 2.6, 3.0], yaw: 6, pitch: 12, dist: 24, fov: 30 }, blur: 0.4, focus: [3.6, 2.6, 3.0] },
};

const LIGHTS = {
  table: {
    key: { dir: norm3([-0.4, 0.8, 0.45]), col: [1.35, 1.24, 1.05] },
    fill: { dir: norm3([0.7, 0.3, 0.55]), col: [0.34, 0.36, 0.42] },
    rim: { dir: norm3([-0.15, 0.4, -0.9]), col: [0.85, 0.78, 0.62] },
    sky: [0.3, 0.29, 0.26], gnd: [0.14, 0.12, 0.1],
  },
  pump: {
    key: { dir: norm3([-0.35, 0.8, 0.5]), col: [1.3, 1.26, 1.16] },
    fill: { dir: norm3([0.7, 0.35, 0.5]), col: [0.3, 0.34, 0.42] },
    rim: { dir: norm3([0.2, 0.45, -0.85]), col: [0.8, 0.82, 0.9] },
    sky: [0.26, 0.29, 0.34], gnd: [0.12, 0.12, 0.13],
  },
};
const softbox = (n, c, a, b, ha, hb, col) => ({ n, c, a, b, ha, hb, col });
const BOXES = {
  table: [
    softbox([0, -1, 0], [0, 55, 14], [1, 0, 0], [0, 0, 1], 30, 26, [0.36, 0.33, 0.27]),
    softbox([-1, 0, 0], [64, 24, 4], [0, 1, 0], [0, 0, 1], 14, 24, [0.3, 0.3, 0.34]),
    softbox([1, 0, 0], [-60, 20, 10], [0, 1, 0], [0, 0, 1], 14, 24, [0.36, 0.32, 0.26]),
  ],
  pump: [
    softbox([0, -1, 0], [0, 58, 12], [1, 0, 0], [0, 0, 1], 30, 26, [0.34, 0.35, 0.38]),
    softbox([-1, 0, 0], [70, 26, 6], [0, 1, 0], [0, 0, 1], 14, 24, [0.26, 0.3, 0.38]),
    softbox([1, 0, 0], [-64, 22, 12], [0, 1, 0], [0, 0, 1], 14, 24, [0.34, 0.32, 0.28]),
  ],
};

// ───────────────────────────────────────────────────────────────────────────
export function createSet(K) {
  const { ctx } = K;
  const table = buildTableSet();
  const pump = buildPumpSet();
  const scale = buildScaleSet();
  let R = null;
  const raster = () => R || (R = new Raster(PW, PH, 2));
  const plates = createPlates({ dir: globalThis.__STUDIO?.platesDir || null, sig: globalThis.__STUDIO?.sig || '', max: 8 });

  function build(key) {
    const cfg = PLATES[key];
    const root = new Group0();
    const set = key === 'hero' || key === 'pom' ? 'pump' : key === 'scale' ? 'scale' : 'table';
    if (set === 'pump') root.add(pump);
    else if (set === 'scale') {
      root.add(table);
      scale.position.set(3.6, 0.78, 3.0);
      root.add(scale);
    } else root.add(table);
    const pos = orbitPos(cfg.cam.look, cfg.cam.yaw, cfg.cam.pitch, cfg.cam.dist);
    const r = raster();
    r.setCamera(pos, cfg.cam.look, cfg.cam.fov);
    r.lights(LIGHTS[set === 'pump' ? 'pump' : 'table']);
    r.softboxes = BOXES[set === 'pump' ? 'pump' : 'table'];
    r.rimK = 0.5;
    const o = { floorY: set === 'pump' ? 0 : 0.78, shadow: 0.6, blur: 4, reflectBlur: 2, ao: 0.85, aoRadius: 0.6 };
    if (cfg.blur) {
      const d = [0, 1, 2].map((j) => cfg.cam.look[j] - pos[j]);
      const l = Math.hypot(d[0], d[1], d[2]) || 1;
      o.dof = { focus: Math.max(0.1, [0, 1, 2].reduce((s, j) => (cfg.focus[j] - pos[j]) * d[j], 0) / l), strength: cfg.blur, max: 18 };
    }
    r.render(root, o);
    const c = mkCanvas(PW, PH);
    r.blit(c.getContext('2d'), { alpha: 1 });
    return c;
  }

  const get = (key) => plates.get(key, () => build(key));
  const softCache = new Map();
  /** A blurred copy of a plate (background of figures and cards). */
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

  /** Which plate is on screen at t; the new one fades in over the previous. */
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

  return {
    M, PW, PH, plates: Object.keys(PLATES),
    get, view, show, soft,
    /** Build every plate (the `plates` mode of the renderer). */
    warm() {
      for (const k of Object.keys(PLATES)) get(k);
      return Object.keys(PLATES).length;
    },
  };
}

// THREE.Group without importing the whole namespace at call sites
function Group0() {
  return new THREE.Group();
}
