// stage.js — the props on the night service bench of "HP Tidak Bisa Dicas? Ini 6 Penyebab dan Cara
// Mengatasinya": the phone cradle, the wall adapter, the power strip, the power bank, the laptop, the
// enlarged USB-C port with its lint, toothpick and needle, the phone case, the app tokens, the service
// sign and the desk lamp. Everything is built in code; no image files.
// Local frame: x right, y up, +z towards the viewer.
import { THREE, slabParts, box, cyl, lathe, extrude, rrPath, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rslab, flat, up } from './props.js';
import { DIM, AT } from './models.js';
import { TAU, mk, cv, seeded, merged, M4, seg, brushedGrain } from './geo.js';

const FONT = 'Inter';
const MONO = 'JBMono';
let GRAIN_U = null;
const grainU = () => GRAIN_U || (GRAIN_U = brushedGrain(512, 31, false, 1.5));
/** Brushed aluminium. */
export const alu = (o = {}) => mat({ color: lin('#aeb3bb'), rough: 0.34, metal: 1, env: 0.8, aniso: 0.8, brush: 'u', nrm: grainU(), nrmK: 0.2, nrmScale: 2, ...o });
export const rubber = (hex = '#1a1d22') => mat({ color: lin(hex), rough: 0.86, env: 0.06 });
export const steel = (hex = '#c3c8d2') => mat({ color: lin(hex), rough: 0.25, metal: 1, env: 0.9 });
const dark = () => mat({ color: lin('#06070a'), rough: 0.65, env: 0.06 });
/** Slab with a textured front (+z) and a plain body. */
function texSlab(w, h, d, r, e, mFront, mBody) {
  const sp = slabParts(w, h, d, r, e, 8, 3);
  const g = new THREE.Group();
  g.add(mk(sp.front, mFront), mk(sp.back, mBody), mk(sp.side, mBody));
  return g;
}
const rrect2 = (c, x, y, w, h, r) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
// ------------------------------------------------------------------ phone cradle
/**
 * Two rubber rails on a base plate. The phone leans back on the rails (tilt th); its bottom edge rests
 * on a shelf at height y0 and is held by a small lip. The gap between the rails leaves room for the
 * charging plug. userData: th, y0 (height of the bottom edge), z0 (its z).
 */
export function buildCradle(o = {}) {
  const root = new THREE.Group();
  const th = o.tilt ?? 0.3;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const y0 = o.y0 ?? 0.75;
  const z0 = o.z0 ?? 0.25;
  const len = o.len ?? 1.5;
  const yB = y0 - (DIM.d / 2) * s;
  const zB = z0 - (DIM.d / 2) * c;
  const zS = z0 + (DIM.d / 2) * c + 0.08;
  const zT = zB - len * s;
  const zK = zT - 0.4;
  const m = rubber();
  const base = flat(rslab(1.7, 1.9, 0.1, 0.22, m, 0.02));
  base.position.set(0, 0.05, -0.2);
  // outline in (x = -z, y); extruded along the rail's width
  const outline = [
    [-zK, 0.1],
    [-zS, 0.1],
    [-zS, yB + 0.15],
    [-(zS - 0.08), yB + 0.15],
    [-(zS - 0.08), yB],
    [-zB, yB],
    [-zT, yB + len * c],
    [-zK, yB + len * c],
  ];
  const rail = extrude(outline, 0.24);
  for (const sx of [-1, 1]) {
    const r = mk(rail, m);
    r.rotation.y = Math.PI / 2;
    r.position.x = sx * 0.43 - 0.12;
    root.add(r);
  }
  root.add(base);
  root.userData = { th, y0, z0 };
  return root;
}
/** Put a phone on a cradle. */
export function seatPhone(ph, cradle) {
  const { th, y0, z0 } = cradle.userData;
  ph.rotation.set(-th, 0, 0);
  ph.position.set(0, y0 + (DIM.h / 2) * Math.cos(th), z0 - (DIM.h / 2) * Math.sin(th));
  return ph;
}
/** World position (in the cradle's frame) of the phone's USB port and the direction the plug enters. */
export const portOf = (cradle) => {
  const { th, y0, z0 } = cradle.userData;
  return { p: [0, y0, z0], d: [0, Math.cos(th), -Math.sin(th)] };
};

// ------------------------------------------------------------------ wall adapter
function adapterFace(watt, dk, w, h) {
  return cv(512, Math.round((512 * h) / w), (c, cw, ch) => {
    c.fillStyle = dk ? '#22262d' : '#bdb9af';
    c.fillRect(0, 0, cw, ch);
    c.strokeStyle = dk ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.12)';
    c.lineWidth = 4;
    rrect2(c, 14, 14, cw - 28, ch - 28, 40);
    c.stroke();
    c.fillStyle = dk ? '#e9e6dc' : '#1b1e23';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `900 ${Math.round(ch * 0.4)}px ${FONT}`;
    c.fillText(watt, cw / 2, ch * 0.46);
    c.font = `800 ${Math.round(ch * 0.11)}px ${MONO}`;
    c.fillStyle = dk ? '#8fa3b8' : '#5a5f68';
    c.fillText('ADAPTOR', cw / 2, ch * 0.79);
  });
}
/**
 * Wall charger lying on its side: prongs at -x, USB port at +x, label on the front (+z).
 * o: watt (label), dark (bigger, dark body). userData: w, h, d, top (height of the port when it stands on its prongs).
 */
export function buildAdapter(o = {}) {
  const root = new THREE.Group();
  const dk = !!o.dark;
  const w = o.w ?? (dk ? 1.05 : 0.86);
  const h = o.h ?? (dk ? 0.74 : 0.64);
  const d = o.d ?? 0.44;
  const bodyM = mat({ color: lin(dk ? '#22262d' : '#bdb9af'), rough: dk ? 0.45 : 0.6, env: dk ? 0.28 : 0.12 });
  const body = texSlab(w, h, d, 0.12, 0.03, mat({ tex: tex(adapterFace(o.watt || '5 W', dk, w, h)), rough: dk ? 0.45 : 0.6, env: dk ? 0.28 : 0.12 }), bodyM);
  body.position.y = h / 2;
  const pins = mk(merged([[cyl(0.035, 0.3, 16), M4(-w / 2 - 0.15, h / 2, -0.15, 0, Math.PI / 2, 0)], [cyl(0.035, 0.3, 16), M4(-w / 2 - 0.15, h / 2, 0.15, 0, Math.PI / 2, 0)]]), steel());
  const port = mk(box(0.02, 0.12, 0.3), dark());
  port.position.set(w / 2 + 0.002, h / 2, 0);
  root.add(body, pins, port);
  root.userData = { w, h, d, top: w };
  return root;
}

// ------------------------------------------------------------------ power strip
/** Power strip lying on the bench: three sockets, a switch with a light. userData.socket(i) = x of socket i. */
export function buildStrip() {
  const root = new THREE.Group();
  const W = 3.4;
  const D = 1.05;
  const H = 0.44;
  const top = cv(1024, Math.round((1024 * D) / W), (c, w, h) => {
    c.fillStyle = '#bdb9af';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.26 + i * 0.23);
      const cy = h * 0.5;
      const r = h * 0.36;
      c.fillStyle = '#a9a59b';
      c.beginPath();
      c.arc(cx, cy, r, 0, TAU);
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.28)';
      c.lineWidth = 5;
      c.stroke();
      c.fillStyle = '#17181b';
      for (const dy of [-1, 1]) {
        c.beginPath();
        c.arc(cx, cy + dy * r * 0.4, r * 0.13, 0, TAU);
        c.fill();
      }
      c.fillStyle = 'rgba(0,0,0,0.3)';
      c.fillRect(cx - r * 0.16, cy - r * 0.93, r * 0.32, r * 0.12);
      c.fillRect(cx - r * 0.16, cy + r * 0.81, r * 0.32, r * 0.12);
    }
    // switch
    c.fillStyle = '#2a2d33';
    rrect2(c, w * 0.06, h * 0.28, w * 0.075, h * 0.44, 10);
    c.fill();
    c.fillStyle = 'rgba(0,0,0,0.35)';
    c.font = `800 ${Math.round(h * 0.1)}px ${MONO}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('ON', w * 0.0975, h * 0.16);
  });
  const body = flat(texSlab(W, D, H, 0.14, 0.04, mat({ tex: tex(top), rough: 0.6, env: 0.12 }), mat({ color: lin('#b3afa5'), rough: 0.62, env: 0.1 })));
  body.position.y = H / 2;
  const ledM = mat({ color: [0, 0, 0], emissive: [0, 0, 0], unlit: true });
  const led = mk(box(0.16, 0.02, 0.07), ledM);
  led.position.set(-W / 2 + W * 0.0975, H + 0.011, -D * 0.1);
  led.userData.noShadow = true;
  root.add(body, led);
  root.userData = {
    W,
    D,
    H,
    socket: (i) => -W / 2 + W * (0.26 + i * 0.23),
    /** k = 1 switch on (the light glows), 0 off. */
    setPower(k) {
      ledM.emissive = [1.5 * k, 0.32 * k, 0.08 * k];
    },
  };
  root.userData.setPower(1);
  return root;
}

// ------------------------------------------------------------------ power bank
/** Power bank with four charge lights. userData.setLeds(n). */
export function buildBank() {
  const root = new THREE.Group();
  const W = 1.7;
  const D = 0.86;
  const H = 0.26;
  const top = cv(512, 256, (c, w, h) => {
    c.fillStyle = '#4a5260';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#414956';
    rrect2(c, 18, 18, w - 36, h - 36, 26);
    c.fill();
    c.fillStyle = 'rgba(233,230,220,0.7)';
    c.font = `800 22px ${MONO}`;
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillText('POWER BANK', 42, h - 54);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#0a0c0f';
      c.beginPath();
      c.arc(w - 60 - i * 34, 52, 10, 0, TAU);
      c.fill();
    }
  });
  const body = flat(texSlab(W, D, H, 0.14, 0.04, mat({ tex: tex(top), rough: 0.5, env: 0.3 }), mat({ color: lin('#474f5c'), rough: 0.5, env: 0.3 })));
  body.position.y = H / 2;
  const leds = [];
  for (let i = 0; i < 4; i++) {
    const m = mat({ color: [0, 0, 0], emissive: [0, 0, 0], unlit: true });
    const l = mk(cyl(0.03, 0.012, 16), m);
    l.rotation.x = -Math.PI / 2;
    l.position.set(W / 2 - ((60 + i * 34) / 512) * W, H + 0.006, -D / 2 + (52 / 256) * D);
    l.userData.noShadow = true;
    root.add(l);
    leds.push(m);
  }
  const port = mk(box(0.02, 0.09, 0.26), dark());
  port.position.set(-W / 2 - 0.002, H / 2, 0);
  root.add(body, port);
  root.userData = {
    W,
    D,
    H,
    setLeds(n, col = [0.25, 1.0, 0.5]) {
      leds.forEach((m, i) => {
        const k = i < n ? 1 : 0;
        m.emissive = [col[0] * k, col[1] * k, col[2] * k];
      });
    },
  };
  root.userData.setLeds(4);
  return root;
}

// ------------------------------------------------------------------ laptop
/** Laptop with a glowing screen; the USB port is on the left flank at userData.port. */
export function buildLaptop() {
  const root = new THREE.Group();
  const W = 3.3;
  const D = 2.2;
  const T = 0.12;
  const shell = alu({ color: lin('#8d929b') });
  const kb = cv(768, 512, (c, w, h) => {
    c.fillStyle = '#8d929b';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#1b1e23';
    rrect2(c, 40, 36, w - 80, h * 0.56, 14);
    c.fill();
    const rnd = seeded(4);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 14; i++) {
        c.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.05})`;
        c.fillRect(52 + i * 47.5, 48 + j * 54, 40, 44);
      }
    c.fillStyle = 'rgba(0,0,0,0.22)';
    rrect2(c, w * 0.3, h * 0.68, w * 0.4, h * 0.24, 12);
    c.fill();
  });
  const base = flat(texSlab(W, D, T, 0.12, 0.02, mat({ tex: tex(kb), rough: 0.5, env: 0.22 }), shell));
  base.position.y = T / 2;
  const scr = cv(768, 480, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#16233a');
    g.addColorStop(1, '#0a1322');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.1)';
    rrect2(c, 50, 60, 380, 250, 12);
    c.fill();
    rrect2(c, 300, 170, 400, 230, 12);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 5; i++) c.fillRect(76, 96 + i * 34, 240 - i * 26, 10);
    c.fillStyle = 'rgba(8,12,20,0.9)';
    c.fillRect(0, h - 34, w, 34);
  });
  const lid = texSlab(W, 2.15, 0.06, 0.1, 0.012, mat({ tex: tex(scr), glow: 0.85, rough: 0.22, env: 0.3 }), shell);
  lid.position.y = 2.15 / 2;
  const hinge = new THREE.Group();
  hinge.position.set(0, T, -D / 2 + 0.04);
  hinge.rotation.x = -0.3;
  hinge.add(lid);
  const port = mk(box(0.02, 0.05, 0.15), dark());
  port.position.set(-W / 2 - 0.002, T / 2, 0.55);
  root.add(base, hinge, port);
  root.userData = { W, D, T, port: [-W / 2, T / 2, 0.55] };
  return root;
}

// ------------------------------------------------------------------ cord and the enlarged USB-C port
/** Cable without a plug: a tube along a Catmull-Rom path. userData.setPath(pts), point(u), end(). */
export function buildCord(r = 0.04, n = 40, color = '#737986') {
  const root = new THREE.Group();
  const m = mat({ color: lin(color), rough: 0.55, metal: 0, env: 0.2, heat: false });
  const geo = cyl(r, 1, 12);
  const segs = [];
  for (let i = 0; i < n; i++) {
    const s = mk(geo, m);
    root.add(s);
    segs.push(s);
  }
  const Z = new THREE.Vector3(0, 0, 1);
  const d = new THREE.Vector3();
  let path = [[0, 0, 0]];
  const cr = (p, u) => {
    const k = p.length - 1;
    const f = Math.min(1, Math.max(0, u)) * k;
    const i = Math.min(k - 1, Math.floor(f));
    const t = f - i;
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(k, i + 2)];
    const out = [0, 0, 0];
    for (let a = 0; a < 3; a++) {
      const A = 2 * p1[a];
      const B = p2[a] - p0[a];
      const Cc = 2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a];
      const Ee = -p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a];
      out[a] = 0.5 * (A + B * t + Cc * t * t + Ee * t * t * t);
    }
    return out;
  };
  root.userData = {
    /** Point on the current path at u (0..1). */
    point: (u) => cr(path, u),
    /** Last point and the direction of the last segment. */
    end: () => {
      const e = cr(path, 1);
      const q = cr(path, 1 - 0.5 / n);
      d.set(e[0] - q[0], e[1] - q[1], e[2] - q[2]).normalize();
      return { p: e, d: [d.x, d.y, d.z] };
    },
    setPath(pts) {
      path = pts;
      for (let i = 0; i < n; i++) {
        const p0 = cr(pts, i / n);
        const p1 = cr(pts, (i + 1) / n);
        const s = segs[i];
        s.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
        d.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
        const l = d.length() || 1e-6;
        s.scale.set(1, 1, l * 1.12);
        s.quaternion.setFromUnitVectors(Z, d.multiplyScalar(1 / l));
      }
    },
  };
  return root;
}
/** The copper strands of a cable that broke under its sheath. */
export function buildFray() {
  const root = new THREE.Group();
  const rnd = seeded(8);
  const m = mat({ color: lin('#c8763a'), rough: 0.4, metal: 1, env: 0.8 });
  for (let i = 0; i < 9; i++) {
    const a = rnd() * TAU;
    const r0 = 0.012 + rnd() * 0.014;
    const r1 = 0.03 + rnd() * 0.07;
    const s = mk(cyl(0.006, 1, 6), m);
    const p0 = [Math.cos(a) * r0, Math.sin(a) * r0, -0.09];
    const p1 = [Math.cos(a) * r1, Math.sin(a) * r1 + 0.02, 0.09 + rnd() * 0.05];
    const d = new THREE.Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
    const l = d.length();
    s.position.set((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2);
    s.scale.set(1, 1, l);
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.multiplyScalar(1 / l));
    root.add(s);
  }
  // the torn sheath: two short dark collars
  const sh = mat({ color: lin('#3b4048'), rough: 0.6, env: 0.15 });
  for (const z of [-0.12, 0.12]) {
    const c = mk(cyl(0.052, 0.06, 14), sh);
    c.position.z = z;
    root.add(c);
  }
  return root;
}
/**
 * USB-C plug, enlarged for the port model. Local +z is the insertion direction; the metal tip runs
 * from z = 0 to z = 0.5 and the body sits behind it.
 */
export function buildBigPlug() {
  const root = new THREE.Group();
  const bodyM = mat({ color: lin('#2b3038'), rough: 0.5, env: 0.22 });
  const body = rslab(1.0, 0.36, 1.0, 0.14, bodyM, 0.05);
  body.position.z = -0.5;
  const tip = mk(extrude(rrPath(0.52, 0.11, 0.054, 8), 0.5, { holes: [rrPath(0.46, 0.05, 0.024, 6)] }), steel('#b9bec7'));
  const inside = mk(box(0.44, 0.036, 0.47), dark());
  inside.position.z = 0.24;
  const relief = mk(cyl(0.17, 0.7, 16), bodyM);
  relief.position.z = -1.3;
  root.add(body, tip, inside, relief);
  root.userData = { tip: 0.5 };
  return root;
}
/**
 * A piece of the phone's bottom edge, enlarged, with its USB-C port: metal shell, dark cavity, tongue
 * with gold pins and lint packed in the lower half of the cavity. The port opens towards +z; its
 * centre on the front face is userData.port. userData.lumps = the lint meshes (rest positions in
 * userData.rest, in the model's frame).
 */
export function buildPortModel() {
  const root = new THREE.Group();
  const BW = 1.56;
  const BH = 0.46;
  const BD = 0.8;
  const sw = 0.62;
  const sh = 0.2;
  const iw = sw - 0.07;
  const ih = sh - 0.07;
  const frame = alu({ color: lin('#8f96a4'), rough: 0.3 });
  const bar = mk(extrude(rrPath(BW, BH, 0.07, 6), BD, { holes: [rrPath(iw, ih, ih / 2 - 0.001, 8)] }), frame);
  bar.position.z = -BD / 2;
  const back = mk(box(iw, ih, 0.02), dark());
  back.position.z = BD / 2 - 0.5;
  const shell = mk(extrude(rrPath(sw, sh, sh / 2 - 0.001, 8), 0.07, { holes: [rrPath(iw, ih, ih / 2 - 0.001, 8)] }), steel('#b9bec7'));
  shell.position.z = BD / 2 - 0.05;
  const tongue = mk(box(iw - 0.1, 0.026, 0.34), mat({ color: lin('#15171c'), rough: 0.5, env: 0.2 }));
  tongue.position.z = BD / 2 - 0.25;
  const pins = [];
  for (let i = 0; i < 12; i++)
    for (const sy of [-1, 1]) pins.push([box(0.02, 0.006, 0.3), M4(-(iw - 0.16) / 2 + (i * (iw - 0.16)) / 11, sy * 0.0155, 0)]);
  const pinM = mk(merged(pins), mat({ color: lin('#d9a441'), rough: 0.3, metal: 1, env: 0.9 }));
  pinM.position.z = BD / 2 - 0.25;
  // two feet so the bar sits above the bench
  const feet = mk(merged([[box(0.3, 0.22, 0.6), M4(-0.55, -BH / 2 - 0.11, -0.05)], [box(0.3, 0.22, 0.6), M4(0.55, -BH / 2 - 0.11, -0.05)]]), rubber());
  root.add(bar, back, shell, tongue, pinM, feet);
  // lint: soft grey-brown clumps packed in front of the tongue and along the floor of the cavity
  const rnd = seeded(3);
  const lintM = mat({ color: lin('#7d7468'), rough: 0.96, env: 0.02 });
  const lumps = [];
  const rest = [];
  for (let i = 0; i < 14; i++) {
    const r = 0.022 + rnd() * 0.016;
    const prof = [];
    for (let j = 0; j <= 6; j++) {
      const a = -Math.PI / 2 + (j / 6) * Math.PI;
      prof.push([r * Math.cos(a), r * 0.8 * Math.sin(a)]);
    }
    const lump = mk(lathe(prof, 8), lintM);
    const front = i < 8;
    const p = front ? [(rnd() - 0.5) * (iw - 0.1), -ih / 2 + r * 0.7 + rnd() * 0.015, BD / 2 - 0.05 + rnd() * 0.03] : [(rnd() - 0.5) * (iw - 0.12), -ih / 2 + r * 0.6, BD / 2 - 0.1 - rnd() * 0.2];
    lump.position.set(p[0], p[1], p[2]);
    lump.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    root.add(lump);
    lumps.push(lump);
    rest.push({ p, r: [lump.rotation.x, lump.rotation.y, lump.rotation.z], s: 0.8 + rnd() * 0.6 });
  }
  root.userData = { BW, BH, BD, sw, sh, port: [0, 0, BD / 2], lumps, rest, top: BH / 2 };
  return root;
}
/** Wooden toothpick at 2x, pointing along +z (tip at +z). */
export function buildPick() {
  const m = mat({ color: lin('#cfae7e'), rough: 0.72, env: 0.08 });
  return mk(
    lathe(
      [
        [0, -1.5],
        [0.045, -1.2],
        [0.06, -0.5],
        [0.06, 0.5],
        [0.04, 1.1],
        [0, 1.5],
      ],
      12,
    ),
    m,
  );
}
/** Steel needle, pointing along +z. */
export function buildNeedle() {
  return mk(
    lathe(
      [
        [0, -1.3],
        [0.05, -1.3],
        [0.05, -1.0],
        [0.028, -0.9],
        [0.028, 0.7],
        [0.008, 1.15],
        [0, 1.3],
      ],
      12,
    ),
    // bright and only half metallic: a mirror-polished needle just reflects the dark studio
    mat({ color: lin('#e6e9ee'), rough: 0.32, metal: 0.5, env: 0.45 }),
  );
}

// ------------------------------------------------------------------ phone case
/** Silicone case around a phone (same local frame as the phone). */
export function buildCase(hex = '#39485a') {
  const root = new THREE.Group();
  const m = mat({ color: lin(hex), rough: 0.82, env: 0.08 });
  const w = DIM.w + 0.07;
  const h = DIM.h + 0.07;
  const r = DIM.r + 0.035;
  const back = mk(extrude(rrPath(w, h, r, 8), 0.03, { holes: [rrPath(0.56, 0.56, 0.14, 8, AT.cam[0], AT.cam[1])] }), m);
  back.position.z = -DIM.d / 2 - 0.035;
  const rim = mk(extrude(rrPath(w, h, r, 8), DIM.d + 0.012, { holes: [rrPath(DIM.w + 0.006, DIM.h + 0.006, DIM.r + 0.003, 8)] }), m);
  rim.position.z = -DIM.d / 2 - 0.012;
  root.add(back, rim);
  return root;
}

// ------------------------------------------------------------------ app tokens
function tokenCanvas(kind, col) {
  return cv(192, 192, (c, w) => {
    const g = c.createLinearGradient(0, 0, w, w);
    g.addColorStop(0, col);
    g.addColorStop(1, '#1c2026');
    c.fillStyle = g;
    rrect2(c, 0, 0, w, w, 44);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.94)';
    c.strokeStyle = 'rgba(255,255,255,0.94)';
    c.lineWidth = 12;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const k = w / 2;
    if (kind === 'chat') {
      rrect2(c, 44, 50, 104, 76, 22);
      c.fill();
      c.beginPath();
      c.moveTo(70, 122);
      c.lineTo(64, 150);
      c.lineTo(96, 124);
      c.closePath();
      c.fill();
    } else if (kind === 'video') {
      c.beginPath();
      c.moveTo(74, 54);
      c.lineTo(142, 96);
      c.lineTo(74, 138);
      c.closePath();
      c.fill();
    } else if (kind === 'music') {
      c.beginPath();
      c.moveTo(80, 132);
      c.lineTo(80, 58);
      c.lineTo(134, 48);
      c.lineTo(134, 120);
      c.stroke();
      c.beginPath();
      c.arc(66, 134, 14, 0, TAU);
      c.arc(120, 122, 14, 0, TAU);
      c.fill();
    } else if (kind === 'map') {
      c.beginPath();
      c.arc(k, 80, 34, Math.PI, 0);
      c.lineTo(k, 152);
      c.closePath();
      c.fill();
      c.fillStyle = col;
      c.beginPath();
      c.arc(k, 80, 12, 0, TAU);
      c.fill();
    } else if (kind === 'game') {
      rrect2(c, 38, 68, 116, 62, 30);
      c.stroke();
      c.beginPath();
      c.moveTo(74, 86);
      c.lineTo(74, 114);
      c.moveTo(60, 100);
      c.lineTo(88, 100);
      c.stroke();
      c.beginPath();
      c.arc(120, 92, 6, 0, TAU);
      c.arc(134, 110, 6, 0, TAU);
      c.fill();
    } else {
      // mail
      rrect2(c, 42, 62, 108, 74, 10);
      c.stroke();
      c.beginPath();
      c.moveTo(46, 68);
      c.lineTo(k, 104);
      c.lineTo(146, 68);
      c.stroke();
    }
  });
}
/** Small app token: a rounded slab with a pictogram on its front (+z). */
export function buildToken(kind, col) {
  return texSlab(0.46, 0.46, 0.1, 0.11, 0.02, mat({ tex: tex(tokenCanvas(kind, col)), rough: 0.42, env: 0.28, coat: 0.5, coatRough: 0.08 }), mat({ color: lin('#d0ccc2'), rough: 0.55, env: 0.15 }));
}

// ------------------------------------------------------------------ service sign
/** Standing plaque "SERVIS RESMI". */
export function buildSign() {
  const root = new THREE.Group();
  const face = cv(768, 320, (c, w, h) => {
    c.fillStyle = '#14181d';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#e9b44c';
    c.fillRect(0, 0, w, 24);
    c.fillRect(0, h - 10, w, 10);
    // wrench pictogram
    c.strokeStyle = '#e9b44c';
    c.lineWidth = 22;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(78, 236);
    c.lineTo(150, 150);
    c.stroke();
    c.beginPath();
    c.arc(168, 124, 38, 0.5, Math.PI * 2 - 0.5 + Math.PI * 0.5);
    c.stroke();
    c.fillStyle = '#e9e6dc';
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    c.font = `900 96px ${FONT}`;
    c.fillText('SERVIS', 232, 128);
    c.fillStyle = '#e9b44c';
    c.fillText('RESMI', 232, 228);
  });
  const plate = texSlab(2.6, 1.08, 0.08, 0.08, 0.02, mat({ tex: tex(face), rough: 0.5, env: 0.2 }), mat({ color: lin('#1b1e23'), rough: 0.6, env: 0.15 }));
  plate.position.set(0, 0.72, 0);
  plate.rotation.x = -0.14;
  const feet = mk(merged([[box(0.14, 0.2, 0.6), M4(-1.0, 0.1, 0)], [box(0.14, 0.2, 0.6), M4(1.0, 0.1, 0)]]), rubber());
  root.add(plate, feet);
  root.userData = { w: 2.6, h: 1.08 };
  return root;
}

// ------------------------------------------------------------------ desk lamp
/** Desk lamp: base, two arm segments and a cone head with a glowing disc. userData.head, aim(target). */
export function buildLamp() {
  const root = new THREE.Group();
  const m = mat({ color: lin('#2a2e35'), rough: 0.45, metal: 0.6, env: 0.4 });
  const base = up(mk(lathe([[0, 0], [0.62, 0], [0.62, 0.07], [0.5, 0.1], [0, 0.1]], 40), m));
  const arm = mk(merged([seg([0, 0.1, 0], [0, 2.0, 0], 0.05, 10), seg([0, 2.0, 0], [-0.4, 2.6, 0.7], 0.05, 10), seg([0, 1.9, 0], [0.02, 2.12, 0.02], 0.1, 12)]), m);
  const head = new THREE.Group();
  head.position.set(-0.4, 2.6, 0.7);
  const cone = mk(
    lathe(
      [
        [0, -0.12],
        [0.12, -0.1],
        [0.16, 0.08],
        [0.54, 0.62],
        [0.5, 0.62],
        [0.14, 0.12],
        [0, 0.1],
      ],
      36,
    ),
    m,
  );
  const bulb = mk(cyl(0.4, 0.012, 32), mat({ color: [0, 0, 0], emissive: [1.5, 1.02, 0.5], unlit: true }));
  bulb.position.z = 0.56;
  bulb.userData.noShadow = true;
  head.add(cone, bulb);
  root.add(base, arm, head);
  const v = new THREE.Vector3();
  root.userData = {
    head,
    /** Point the head at a world point (the lamp is not rotated itself). */
    aim(target) {
      root.updateWorldMatrix(true, true);
      v.set(target[0], target[1], target[2]);
      head.lookAt(v);
    },
  };
  return root;
}

export { texSlab, rrect2 };
