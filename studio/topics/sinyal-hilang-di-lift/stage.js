// stage.js — the props that stand on the stage of "Kenapa Sinyal HP Hilang di Dalam Lift? Ini Alasannya":
// the cell tower, the three wall samples (glass, brick, concrete), the microwave, the signal booster,
// the Faraday cage and the pool of wave-front arcs. Everything is built in code; no image files.
import { THREE, box, cyl, lathe, dome, ring, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rslab, up } from './props.js';
import { TAU, mk, cv, seeded, q4, merged, seg, hexRgb, mixRgb, rgb, brushedGrain } from './geo.js';

// ------------------------------------------------------------------ cell tower
/**
 * Lattice mast with three sector antennas. Local frame: base centre at the origin, y up.
 * userData: h, antY (height of the antennas), antR (distance of the panels from the axis).
 */
export function buildTower(h, o = {}) {
  const root = new THREE.Group();
  const bw = o.base ?? h * 0.11;
  const tw = o.top ?? h * 0.03;
  const r = h * 0.0045 + 0.03;
  const steel = mat({ color: lin(o.color || '#a7acb1'), rough: 0.5, metal: 0.7, env: 0.5 });
  const list = [];
  const P = (sx, sz, k) => [sx * (bw + (tw - bw) * k), h * k, sz * (bw + (tw - bw) * k)];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) list.push(seg(P(sx, sz, 0), P(sx, sz, 1), r * 1.5, 6));
  const bays = o.bays ?? 9;
  for (let i = 0; i < bays; i++) {
    const k0 = i / bays;
    const k1 = (i + 1) / bays;
    for (const [a, b] of [
      [[-1, -1], [1, -1]],
      [[1, -1], [1, 1]],
      [[1, 1], [-1, 1]],
      [[-1, 1], [-1, -1]],
    ]) {
      list.push(seg(P(a[0], a[1], k1), P(b[0], b[1], k1), r, 5));
      list.push(seg(P(a[0], a[1], k0), P(b[0], b[1], k1), r * 0.8, 5));
    }
  }
  // aviation bands: two painted sections on the legs
  const band = mat({ color: lin('#b5553f'), rough: 0.6, env: 0.2 });
  const bands = [];
  for (const [k0, k1] of [
    [0.3, 0.42],
    [0.62, 0.74],
  ])
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) bands.push(seg(P(sx, sz, k0), P(sx, sz, k1), r * 1.9, 6));
  root.add(mk(merged(list), steel), mk(merged(bands), band));
  // sector antennas near the top
  const ant = mat({ color: lin('#d9d6cd'), rough: 0.5, env: 0.3 });
  const ah = h * 0.16;
  const aw = h * 0.03;
  const ad = h * 0.014;
  const ar = tw * 2.4 + aw;
  const arms = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    const m = mk(box(aw, ah, ad), ant);
    m.position.set(Math.cos(a) * ar, h * 0.86, Math.sin(a) * ar);
    m.rotation.y = -a + Math.PI / 2;
    root.add(m);
    arms.push(seg([Math.cos(a) * tw, h * 0.86, Math.sin(a) * tw], [Math.cos(a) * ar, h * 0.86, Math.sin(a) * ar], r, 5));
    arms.push(seg([Math.cos(a) * tw, h * 0.8, Math.sin(a) * tw], [Math.cos(a) * ar, h * 0.82, Math.sin(a) * ar], r * 0.8, 5));
  }
  root.add(mk(merged(arms), steel));
  const rod = up(mk(cyl(r * 0.8, h * 0.09, 6), steel));
  rod.position.y = h * 1.045;
  const lamp = mk(dome(h * 0.006 + 0.04, 0, h * 0.006 + 0.04, 10, 4), mat({ color: [0, 0, 0], emissive: [2.4, 0.4, 0.22], unlit: true }));
  lamp.position.y = h * 1.09;
  root.add(rod, lamp);
  root.userData = { h, antY: h * 0.86, antR: ar };
  return root;
}

// ------------------------------------------------------------------ wall samples
function brickCanvas(wU, hU, px) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(41);
  const bw = 1.7 * px;
  const bh = 0.56 * px;
  const m = 0.07 * px;
  return cv(W, H, (g) => {
    g.fillStyle = '#b3ab9d';
    g.fillRect(0, 0, W, H);
    const rows = Math.round(H / bh);
    const cols = Math.round(W / bw);
    for (let j = 0; j < rows; j++)
      for (let i = -1; i < cols; i++) {
        const x = i * bw + (j & 1 ? bw / 2 : 0);
        const y = j * bh;
        const c = mixRgb([138, 78, 58], [112, 62, 48], rnd());
        g.fillStyle = rgb(c);
        g.fillRect(x + m / 2, y + m / 2, bw - m, bh - m);
        g.fillStyle = `rgba(0,0,0,${0.04 + rnd() * 0.1})`;
        g.fillRect(x + m / 2, y + m / 2, bw - m, bh - m);
      }
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rnd() * 0.06})`;
      g.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
  });
}
function concreteCanvas(wU, hU, px) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(43);
  return cv(W, H, (g) => {
    g.fillStyle = '#8e908c';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = 40 + rnd() * 200;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const v = rnd() > 0.5 ? '255,255,255' : '0,0,0';
      gr.addColorStop(0, `rgba(${v},${0.04 + rnd() * 0.06})`);
      gr.addColorStop(1, `rgba(${v},0)`);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rnd() * 0.06})`;
      g.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
    // formwork panels and tie holes
    g.strokeStyle = 'rgba(40,42,42,0.55)';
    g.lineWidth = Math.max(1.5, px * 0.035);
    g.beginPath();
    for (let y = 0; y <= H; y += 3.5 * px) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
    g.moveTo(W / 2, 0);
    g.lineTo(W / 2, H);
    g.stroke();
    g.fillStyle = 'rgba(30,32,32,0.8)';
    for (let y = 1.75 * px; y < H; y += 3.5 * px) for (const x of [0.25, 0.75]) {
      g.beginPath();
      g.arc(x * W, y, px * 0.1, 0, TAU);
      g.fill();
    }
  });
}

/**
 * Three wall samples standing in a row along x: glass, brick, concrete. Local frame: the group
 * origin is the foot of the glass pane; the slabs stand 5.2 units apart, each 14 high and 7 deep.
 */
export function buildSlabs() {
  const root = new THREE.Group();
  const H = 14;
  const D = 7;
  const add = (parent, g, m, x = 0, o = {}) => {
    const me = mk(g, m);
    me.position.x = x;
    if (o.noShadow) me.userData.noShadow = true;
    parent.add(me);
    return me;
  };
  // glass: a thin pane in a dark frame
  const glassG = new THREE.Group();
  root.add(glassG);
  const glass = mat({ color: lin('#cfe3e6'), rough: 0.04, env: 1, alpha: 0.16, coat: 1, coatRough: 0.02, fresnel: 0.85, double: true });
  const frame = mat({ color: lin('#2b2e33'), rough: 0.4, metal: 0.8, env: 0.5 });
  const pane = add(glassG, box(0.3, H, D), glass, 0, { noShadow: true });
  pane.userData.shadow = 0.25;
  for (const [w, h, y, z] of [
    [0.5, H + 0.3, H / 2, D / 2],
    [0.5, H + 0.3, H / 2, -D / 2],
    [0.5, 0.4, H + 0.05, 0],
    [0.5, 0.4, 0.05, 0],
  ]) {
    const f = add(glassG, box(w, h, z === 0 ? D + 0.5 : 0.4), frame, 0);
    f.position.y = y;
    f.position.z = z;
  }
  // brick wall
  const brick = add(root, box(1.3, H, D), mat({ tex: tex(brickCanvas(D, H, 64)), rough: 0.86, env: 0.08 }), 5.2);
  // concrete wall
  const conc = add(root, box(2.6, H, D), mat({ tex: tex(concreteCanvas(D, H, 64)), rough: 0.9, env: 0.06 }), 10.4);
  root.userData = { H, D, x: [0, 5.2, 10.4], thick: [0.3, 1.3, 2.6], parts: [glassG, brick, conc] };
  return root;
}

// ------------------------------------------------------------------ microwave
/** Stainless microwave on its feet. Local frame: base centre at the origin, front towards +z. */
export function buildMicrowave() {
  const root = new THREE.Group();
  const W = 15;
  const H = 9;
  const D = 10;
  const T = 0.5;
  const PX = 3.4; // width of the control compartment
  const grainH = brushedGrain(512, 71, false, 1.5);
  const grainV = brushedGrain(512, 72, true, 1.5);
  const steelH = mat({ color: lin('#b4b8bd'), rough: 0.32, metal: 1, env: 0.85, aniso: 0.85, brush: 'u', nrm: grainH, nrmK: 0.2, nrmScale: 3 });
  const steelV = mat({ color: lin('#b9bdc2'), rough: 0.3, metal: 1, env: 0.85, aniso: 0.85, brush: 'v', nrm: grainV, nrmK: 0.2, nrmScale: 3 });
  const pol = mat({ color: lin('#cfd3d7'), rough: 0.12, metal: 1, env: 1 });
  const dark = mat({ color: lin('#14161a'), rough: 0.45, env: 0.2 });
  const enamel = mat({ color: lin('#7f8589'), rough: 0.35, env: 0.3, emissive: [0.1, 0.08, 0.05] });
  const add = (g, m, x = 0, y = 0, z = 0, o = {}) => {
    const me = g.isMesh ? g : mk(g, m); // g may already be a finished mesh (up(mk(...)))
    me.position.set(x, y, z);
    if (o.noShadow) me.userData.noShadow = true;
    root.add(me);
    return me;
  };
  // shell
  add(box(W, T, D), steelH, 0, H - T / 2, 0);
  add(box(W, T, D), steelH, 0, T / 2, 0);
  add(box(T, H, D), steelH, -W / 2 + T / 2, H / 2, 0);
  add(box(T, H, D), steelH, W / 2 - T / 2, H / 2, 0);
  add(box(W, H, T), steelH, 0, H / 2, -D / 2 + T / 2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(up(mk(cyl(0.4, 0.3, 14), dark)), sx * (W / 2 - 1), -0.12, sz * (D / 2 - 1));
  // cavity (inner faces)
  const X0 = -W / 2 + T;
  const X1 = W / 2 - PX;
  const Y0 = T;
  const Y1 = H - T;
  const Z0 = -D / 2 + T;
  const Z1 = D / 2 - 0.45;
  add(q4([X0, Y0, Z1], [X0, Y0, Z0], [X0, Y1, Z0], [X0, Y1, Z1], [1, 0, 0]), enamel, 0, 0, 0, { noShadow: true });
  add(q4([X1, Y0, Z0], [X1, Y0, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [-1, 0, 0]), enamel, 0, 0, 0, { noShadow: true });
  add(q4([X0, Y1, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X0, Y1, Z1], [0, -1, 0]), enamel, 0, 0, 0, { noShadow: true });
  add(q4([X0, Y0, Z1], [X1, Y0, Z1], [X1, Y0, Z0], [X0, Y0, Z0], [0, 1, 0]), enamel, 0, 0, 0, { noShadow: true });
  add(q4([X0, Y0, Z0], [X1, Y0, Z0], [X1, Y1, Z0], [X0, Y1, Z0], [0, 0, 1]), enamel, 0, 0, 0, { noShadow: true });
  // turntable and a bowl
  const XC = (X0 + X1) / 2;
  const plate = add(up(mk(cyl(3.0, 0.12, 48), mat({ color: lin('#cfe0e2'), rough: 0.05, env: 0.9, alpha: 0.3, coat: 1, coatRough: 0.02, fresnel: 0.9 }))), XC, Y0 + 0.42, 0, { noShadow: true });
  plate.userData.noReflect = true;
  add(up(mk(ring(2.2, 2.0, 0, 0.14, 40), dark)), XC, Y0 + 0.14, 0, { noShadow: true });
  const bowl = add(
    up(
      mk(
        lathe(
          [
            [0, 0],
            [0.9, 0],
            [1.0, 0.06],
            [1.7, 0.8],
            [1.9, 1.3],
            [1.94, 1.36],
            [1.84, 1.36],
            [1.6, 0.82],
            [0.86, 0.16],
            [0, 0.14],
          ],
          48,
        ),
        mat({ color: lin('#e6e2d8'), rough: 0.2, env: 0.4, coat: 0.8, coatRough: 0.05 }),
      ),
    ),
    XC,
    Y0 + 0.5,
    0,
  );
  add(up(mk(cyl(1.72, 0.02, 40), mat({ color: lin('#c98a4a'), rough: 0.25, env: 0.5 }))), XC, Y0 + 1.62, 0, { noShadow: true });
  // magnetron lamp on the right wall of the cavity
  add(q4([X1 - 0.02, 4.6, -0.9], [X1 - 0.02, 4.6, 0.9], [X1 - 0.02, 6.0, 0.9], [X1 - 0.02, 6.0, -0.9], [-1, 0, 0]), mat({ color: [0, 0, 0], emissive: [2.2, 1.7, 1.0], unlit: true }), 0, 0, 0, { noShadow: true });
  // door: frame around the window
  const DX0 = -W / 2;
  const DX1 = W / 2 - PX + 0.5;
  const wx0 = X0 + 0.5;
  const wx1 = X1 - 0.7;
  const wy0 = 1.1;
  const wy1 = H - 1.1;
  const zf = D / 2 - 0.22;
  add(box(wx0 - DX0, H, 0.44), steelV, (wx0 + DX0) / 2, H / 2, zf);
  add(box(DX1 - wx1, H, 0.44), steelV, (wx1 + DX1) / 2, H / 2, zf);
  add(box(wx1 - wx0, H - wy1, 0.44), steelV, (wx0 + wx1) / 2, (H + wy1) / 2, zf);
  add(box(wx1 - wx0, wy0, 0.44), steelV, (wx0 + wx1) / 2, wy0 / 2, zf);
  // window: tinted glass with a perforated screen behind it
  const glassM = mat({ color: lin('#0c0f12'), rough: 0.05, env: 0.8, alpha: 0.34, coat: 1, coatRough: 0.02, fresnel: 0.45 });
  const wg = add(q4([wx0, wy0, D / 2 - 0.12], [wx1, wy0, D / 2 - 0.12], [wx1, wy1, D / 2 - 0.12], [wx0, wy1, D / 2 - 0.12], [0, 0, 1]), glassM, 0, 0, 0, { noShadow: true });
  wg.userData.noReflect = true;
  const pxU = 64;
  const scr = cv(Math.round((wx1 - wx0) * pxU), Math.round((wy1 - wy0) * pxU), (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(10,11,13,0.94)';
    const pitch = 0.105 * pxU;
    for (let y = pitch / 2; y < h; y += pitch) for (let x = pitch / 2 + ((Math.round(y / pitch) & 1) * pitch) / 2; x < w; x += pitch) {
      g.beginPath();
      g.arc(x, y, pitch * 0.27, 0, TAU);
      g.fill();
    }
  });
  const sm = add(q4([wx0, wy0, D / 2 - 0.5], [wx1, wy0, D / 2 - 0.5], [wx1, wy1, D / 2 - 0.5], [wx0, wy1, D / 2 - 0.5], [0, 0, 1]), mat({ tex: tex(scr), texAlpha: true, unlit: true, color: [0.02, 0.02, 0.024], alpha: 1, double: true }), 0, 0, 0, { noShadow: true });
  sm.userData.noReflect = true;
  // handle
  add(box(0.34, 5.2, 0.34), pol, wx1 + 0.55, H / 2, D / 2 + 0.4);
  for (const y of [2.2, H - 2.2]) add(box(0.26, 0.26, 0.5), pol, wx1 + 0.55, y, D / 2 + 0.1);
  // control panel
  const cx0 = DX1;
  const cx1 = W / 2;
  const panelCv = cv(Math.round((cx1 - cx0) * 80), Math.round(H * 80), (g, w, h) => {
    g.fillStyle = '#111317';
    g.fillRect(0, 0, w, h);
    // display
    g.fillStyle = '#050607';
    g.beginPath();
    g.roundRect(w * 0.12, h * 0.06, w * 0.76, h * 0.13, 10);
    g.fill();
    g.fillStyle = '#e0a84a';
    g.font = '700 64px JBMono';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('0:45', w / 2, h * 0.128);
    // buttons
    const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '+'];
    for (let i = 0; i < 12; i++) {
      const bx = w * (0.26 + (i % 3) * 0.24);
      const by = h * (0.3 + Math.floor(i / 3) * 0.105);
      g.fillStyle = '#23262c';
      g.beginPath();
      g.roundRect(bx - w * 0.09, by - h * 0.035, w * 0.18, h * 0.07, 8);
      g.fill();
      g.fillStyle = '#c9c5bb';
      g.font = '700 30px Inter';
      g.fillText(labels[i], bx, by + 2);
    }
  });
  add(q4([cx0, 0, D / 2 - 0.02], [cx1, 0, D / 2 - 0.02], [cx1, H, D / 2 - 0.02], [cx0, H, D / 2 - 0.02], [0, 0, 1]), mat({ tex: tex(panelCv), glow: 0.9, rough: 0.18, env: 0.5, coat: 1, coatRough: 0.03 }), 0, 0, 0, { noShadow: true });
  const knob = add(mk(cyl(0.62, 0.5, 32), pol), (cx0 + cx1) / 2, 2.0, D / 2 + 0.2);
  knob.rotation.x = 0;
  add(box(0.1, 0.5, 0.06), dark, (cx0 + cx1) / 2, 2.2, D / 2 + 0.47, { noShadow: true });
  root.userData = { W, H, D, cav: { x0: X0, x1: X1, y0: Y0, y1: Y1, z0: Z0, z1: Z1 }, src: [X1, 5.3, 0.4], bowl: [XC, Y0 + 1.7, 0] };
  return root;
}

// ------------------------------------------------------------------ signal booster
/** Repeater for the cabin roof: amplifier, outside panel antenna, inside dome. Local origin: roof level. */
export function buildBooster() {
  const root = new THREE.Group();
  const grey = mat({ color: lin('#c9cbc8'), rough: 0.45, env: 0.3 });
  const dark = mat({ color: lin('#1b1d21'), rough: 0.5, env: 0.2 });
  const amp = rslab(3.6, 1.7, 2.2, 0.16, grey, 0.06);
  amp.position.y = 0.95;
  root.add(amp);
  const led = mat({ color: [0, 0, 0], emissive: [0.3, 1.6, 0.7], unlit: true });
  for (let i = 0; i < 3; i++) {
    const l = mk(box(0.16, 0.16, 0.04), led);
    l.position.set(-0.9 + i * 0.5, 1.25, 1.12);
    l.userData.noShadow = true;
    root.add(l);
  }
  // outside antenna on a short mast
  const mast = up(mk(cyl(0.09, 3.0, 10), dark));
  mast.position.set(-3.2, 1.5, 0);
  const panel = mk(box(0.6, 2.6, 0.3), mat({ color: lin('#dedcd4'), rough: 0.5, env: 0.3 }));
  panel.position.set(-3.2, 3.4, 0);
  panel.rotation.z = 0.18;
  root.add(mast, panel);
  // inside antenna: a dome under the roof
  const domeM = mat({ color: lin('#e4e2da'), rough: 0.4, env: 0.3 });
  const inn = up(mk(dome(0.9, 0, 0.5, 24, 6), domeM));
  inn.position.set(3.0, -0.05, 0);
  root.add(inn);
  const cab = [seg([-1.8, 0.8, 0], [-3.2, 0.8, 0], 0.07, 6), seg([-3.2, 0.8, 0], [-3.2, 2.2, 0], 0.07, 6), seg([1.8, 0.6, 0], [3.0, 0.6, 0], 0.07, 6), seg([3.0, 0.6, 0], [3.0, 0, 0], 0.07, 6)];
  root.add(mk(merged(cab), dark));
  root.userData = { out: [-3.2, 3.4, 0], in: [3.0, -0.3, 0] };
  return root;
}

// ------------------------------------------------------------------ Faraday cage
/** Wire cage around a box of half sizes (cx, cz) and height ch: thin bars on a 4-unit grid. */
export function buildCage(cx, cz, ch, o = {}) {
  const list = [];
  const r = o.r ?? 0.06;
  const step = o.step ?? 4;
  const xs = [];
  for (let x = -cx; x <= cx + 1e-6; x += step) xs.push(x);
  const zs = [];
  for (let z = -cz; z <= cz + 1e-6; z += step) zs.push(z);
  const ys = [];
  for (let y = 0; y <= ch + 1e-6; y += step) ys.push(y);
  for (const x of xs) for (const z of [-cz, cz]) list.push(seg([x, 0, z], [x, ch, z], r, 4));
  for (const z of zs) for (const x of [-cx, cx]) list.push(seg([x, 0, z], [x, ch, z], r, 4));
  for (const y of ys) {
    list.push(seg([-cx, y, -cz], [cx, y, -cz], r, 4), seg([-cx, y, cz], [cx, y, cz], r, 4));
    list.push(seg([-cx, y, -cz], [-cx, y, cz], r, 4), seg([cx, y, -cz], [cx, y, cz], r, 4));
  }
  for (const x of xs) list.push(seg([x, ch, -cz], [x, ch, cz], r, 4));
  for (const z of zs) list.push(seg([-cx, ch, z], [cx, ch, z], r, 4));
  const m = mk(merged(list), mat({ color: [0, 0, 0], emissive: [1.6, 1.5, 1.3], unlit: true, alpha: 0, double: true }));
  m.userData.noShadow = true;
  m.userData.noReflect = true;
  m.visible = false;
  return m;
}

// ------------------------------------------------------------------ wave fronts
/**
 * Pool of wave-front arcs (thin bands) that is refilled every frame.
 * set([{ c, a, b, r, w, t0, t1, col, alpha }]): the arc is centred at c in the plane spanned by the
 * unit vectors a and b, radius r, band width w, from angle t0 to t1 (radians).
 */
export function makeWaves(parent, n = 56, segs = 48) {
  const pool = [];
  const BIG = new THREE.Box3(new THREE.Vector3(-1e4, -1e4, -1e4), new THREE.Vector3(1e4, 1e4, 1e4));
  for (let i = 0; i < n; i++) {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(segs * 18);
    const nor = new Float32Array(segs * 18);
    const uv = new Float32Array(segs * 12);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.boundingBox = BIG;
    const m = mat({ color: [0, 0, 0], emissive: [1, 1, 1], unlit: true, alpha: 0, double: true });
    const mesh = new THREE.Mesh(g, m);
    mesh.userData.noShadow = true;
    mesh.userData.noReflect = true;
    mesh.visible = false;
    parent.add(mesh);
    pool.push({ mesh, g, pos, nor, segs });
  }
  function set(arcs) {
    for (let i = 0; i < pool.length; i++) {
      const p = pool[i];
      const A = arcs[i];
      if (!A || !(A.alpha > 0.004) || !(A.t1 > A.t0) || !(A.r > 0)) {
        p.mesh.visible = false;
        continue;
      }
      const { pos, nor, segs: ns } = p;
      const a = A.a;
      const b = A.b;
      const c = A.c;
      const nx = a[1] * b[2] - a[2] * b[1];
      const ny = a[2] * b[0] - a[0] * b[2];
      const nz = a[0] * b[1] - a[1] * b[0];
      const hw = (A.w ?? 0.1) / 2;
      const n = Math.max(1, Math.min(ns, Math.ceil((A.t1 - A.t0) / 0.08)));
      let o = 0;
      for (let k = 0; k < ns; k++) {
        if (k >= n) {
          for (let q = 0; q < 18; q++) {
            pos[o + q] = 0;
            nor[o + q] = 0;
          }
          o += 18;
          continue;
        }
        const ta = A.t0 + ((A.t1 - A.t0) * k) / n;
        const tb = A.t0 + ((A.t1 - A.t0) * (k + 1)) / n;
        const ca = Math.cos(ta);
        const sa = Math.sin(ta);
        const cb = Math.cos(tb);
        const sb = Math.sin(tb);
        const r0 = A.r - hw;
        const r1 = A.r + hw;
        const V = [
          [ca, sa, r0],
          [ca, sa, r1],
          [cb, sb, r1],
          [ca, sa, r0],
          [cb, sb, r1],
          [cb, sb, r0],
        ];
        for (const [cs, sn, rr] of V) {
          pos[o] = c[0] + (a[0] * cs + b[0] * sn) * rr;
          pos[o + 1] = c[1] + (a[1] * cs + b[1] * sn) * rr;
          pos[o + 2] = c[2] + (a[2] * cs + b[2] * sn) * rr;
          nor[o] = nx;
          nor[o + 1] = ny;
          nor[o + 2] = nz;
          o += 3;
        }
      }
      p.g.attributes.position.needsUpdate = true;
      p.g.attributes.normal.needsUpdate = true;
      p.mesh.material.emissive = A.col;
      p.mesh.material.alpha = Math.min(1, A.alpha);
      p.mesh.visible = true;
    }
  }
  return { set, pool };
}

/**
 * Runs of angles [t0, t1] where the circle (cx, cy, r) lies inside rect = [x0, y0, x1, y1]
 * (the plane is xy). Used to keep a wave front inside a room or cut it at a wall.
 */
export function arcRuns(cx, cy, r, rect, t0 = 0, t1 = TAU, step = 0.04) {
  const runs = [];
  const N = Math.max(2, Math.ceil((t1 - t0) / step));
  const dt = (t1 - t0) / N;
  let s = null;
  for (let i = 0; i <= N; i++) {
    const t = t0 + dt * i;
    const x = cx + Math.cos(t) * r;
    const y = cy + Math.sin(t) * r;
    const inside = x >= rect[0] && x <= rect[2] && y >= rect[1] && y <= rect[3];
    if (inside && s === null) s = t;
    if (!inside && s !== null) {
      runs.push([s, t - dt]);
      s = null;
    }
  }
  if (s !== null) runs.push([s, t1]);
  return runs.filter(([a, b]) => b - a > 0.06);
}
