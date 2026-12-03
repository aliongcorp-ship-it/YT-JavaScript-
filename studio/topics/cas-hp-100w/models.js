// 3D models for the charger topic. Everything is built from code (three.js geometry).
import { slab, THREE } from '../../web/engine/r3d.js';

const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

/** 100 W laptop charger brick lying flat; the USB-C port is on the +z face. */
export function chargerModel() {
  const g = new THREE.Group();
  const body = mesh(slab(1.7, 0.95, 2.5, 0.3, 0.13), M('#e7e9ef', { roughness: 0.5 }), 0, 0.475, 0);
  const port = mesh(slab(0.6, 0.2, 0.08, 0.1, 0.02), M('#14161e', { roughness: 0.3 }), 0, 0.475, 1.25);
  const tongue = mesh(slab(0.42, 0.055, 0.1, 0.027, 0.01), M('#9aa3b5', { roughness: 0.35, metalness: 0.8 }), 0, 0.475, 1.26);
  const ledMat = M('#1d2a22', { roughness: 0.3, emissive: '#34d17a', emissiveIntensity: 0 });
  const led = mesh(new THREE.SphereGeometry(0.055, 16, 10), ledMat, 0.56, 0.95, 0.92);
  const cord = mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.475, -1.2), new THREE.Vector3(0, 0.42, -1.9), new THREE.Vector3(-0.5, 0.2, -2.9), new THREE.Vector3(-1.7, 0.13, -3.7), new THREE.Vector3(-3.4, 0.13, -4.1)]),
      40,
      0.12,
      10,
    ),
    M('#2a2d38', { roughness: 0.6 }),
  );
  g.add(body, port, tongue, led, cord);
  g.userData = { body, port, ledMat, top: 0.95, front: 1.25 };
  return g;
}

/**
 * Phone in local coordinates: x = width, y = length, z = thickness, screen at +z.
 * userData.explode(e) separates the screen, the inner components and the body.
 */
export function phoneModel() {
  const g = new THREE.Group();
  const body = new THREE.Group();
  const frame = mesh(slab(1.5, 3.1, 0.17, 0.25, 0.06), M('#4a5062', { roughness: 0.5, metalness: 0.45 }));
  const back = mesh(slab(1.44, 3.04, 0.04, 0.23, 0.014), M('#3c4252', { roughness: 0.5 }), 0, 0, -0.075);
  const bump = mesh(slab(0.52, 0.6, 0.06, 0.15, 0.02), M('#2a2f3b', { roughness: 0.4 }), 0.36, 1.1, -0.11);
  const lensGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.04, 24);
  const lensMat = M('#07080d', { roughness: 0.12 });
  const l1 = mesh(lensGeo, lensMat, 0.36, 1.24, -0.145);
  const l2 = mesh(lensGeo, lensMat, 0.36, 0.96, -0.145);
  l1.rotation.x = Math.PI / 2;
  l2.rotation.x = Math.PI / 2;
  const port = mesh(slab(0.46, 0.15, 0.12, 0.07, 0.03), M('#b3bac9', { roughness: 0.3, metalness: 0.85 }), 0, -1.545, 0);
  body.add(frame, back, bump, l1, l2, port);

  const screenMat = M('#0b0f1e', { roughness: 0.12 });
  const screen = mesh(slab(1.4, 3.0, 0.04, 0.21, 0.014), screenMat, 0, 0, 0.075);

  const inner = new THREE.Group();
  const battMat = M('#1d2029', { roughness: 0.6 });
  const batt = mesh(slab(1.06, 1.75, 0.1, 0.07, 0.025), battMat, 0, -0.5, 0);
  const pcb = mesh(slab(1.16, 1.0, 0.04, 0.06, 0.012), M('#1d5b47', { roughness: 0.6 }), 0, 0.95, 0);
  const chipMat = M('#14161c', { roughness: 0.4, emissive: '#f2a33a', emissiveIntensity: 0 });
  const chip = mesh(slab(0.36, 0.36, 0.06, 0.04, 0.015), chipMat, 0.22, 0.9, 0.045);
  const protMat = M('#14161c', { roughness: 0.4, emissive: '#7fc29b', emissiveIntensity: 0 });
  const prot = mesh(slab(0.3, 0.22, 0.05, 0.03, 0.012), protMat, -0.27, 0.72, 0.04);
  const sensMat = M('#14161c', { roughness: 0.4, emissive: '#e08a4f', emissiveIntensity: 0 });
  const sens = mesh(slab(0.16, 0.16, 0.05, 0.025, 0.012), sensMat, -0.32, 1.22, 0.04);
  const regMat = M('#14161c', { roughness: 0.4, emissive: '#6fb1d6', emissiveIntensity: 0 });
  const reg = mesh(slab(0.22, 0.22, 0.07, 0.03, 0.015), regMat, 0.3, 1.26, 0.045);
  const capGeo = new THREE.BoxGeometry(0.09, 0.05, 0.04);
  const capMat = M('#c7a56a', { roughness: 0.5 });
  for (const [x, y] of [
    [-0.05, 1.28],
    [0.05, 1.28],
    [-0.42, 0.98],
    [0.44, 0.62],
    [-0.05, 0.6],
  ]) {
    inner.add(mesh(capGeo, capMat, x, y, 0.04));
  }
  inner.add(batt, pcb, chip, prot, sens, reg);
  g.add(body, screen, inner);

  g.userData = {
    body, screen, inner, batt, pcb, chip, prot, sens, reg, screenMat, chipMat, protMat, sensMat, regMat, battMat,
    /** e = 0 assembled, e = 1 fully exploded */
    explode(e) {
      screen.position.z = 0.075 + 1.75 * e;
      inner.position.z = 0.9 * e;
    },
  };
  g.userData.explode(0);
  return g;
}

/** USB-C plug, tip toward +z. userData.explode(e) lifts the metal shell to show the pins. */
export function plugModel(accent = '#e08a4f') {
  const g = new THREE.Group();
  const over = mesh(slab(2.5, 0.9, 2.1, 0.4, 0.16), M('#e6e8ee', { roughness: 0.5 }), 0, 0, -1.75);
  const relief = mesh(new THREE.CylinderGeometry(0.3, 0.44, 0.8, 24), M('#cfd3dc', { roughness: 0.55 }), 0, 0, -3.1);
  relief.rotation.x = Math.PI / 2;
  const cable = mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, -3.4), new THREE.Vector3(0, 0, -9)), 8, 0.27, 12), M('#e6e8ee', { roughness: 0.55 }));
  const shell = mesh(slab(2.06, 0.62, 1.5, 0.31, 0.05), M('#c5ccd8', { roughness: 0.28, metalness: 0.9 }), 0, 0, 0);
  const tongue = mesh(slab(1.8, 0.2, 1.25, 0.1, 0.03), M('#1b1e27', { roughness: 0.5 }), 0, 0, 0.08);
  const pinGeo = new THREE.BoxGeometry(0.09, 0.05, 1.0);
  const gold = M('#d8a23c', { roughness: 0.35, metalness: 0.85 });
  const ccMat = M('#d8a23c', { roughness: 0.35, metalness: 0.6, emissive: accent, emissiveIntensity: 0 });
  const pins = [];
  for (const side of [1, -1]) {
    for (let i = 0; i < 12; i++) {
      const isCC = i === 4;
      const p = mesh(pinGeo, isCC ? ccMat : gold, (i - 5.5) * 0.142, side * 0.125, 0.14);
      p.userData = { side, index: i, isCC };
      pins.push(p);
      g.add(p);
    }
  }
  g.add(over, relief, cable, shell, tongue);
  g.userData = {
    shell, tongue, pins, ccMat, over,
    explode(e) {
      shell.position.set(0, 1.5 * e, 0.9 * e);
    },
  };
  return g;
}

/** 10 x 10 tray of 1 W cubes = the 100 W the charger can deliver. */
export function trayModel(accent = '#5fb3b3') {
  const g = new THREE.Group();
  const base = mesh(slab(4.1, 0.18, 4.1, 0.25, 0.07), M('#161c33', { roughness: 0.6 }), 0, 0.09, 0);
  g.add(base);
  const geo = new THREE.BoxGeometry(0.27, 0.27, 0.27);
  const cubes = [];
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      const mat = M('#2a3350', { roughness: 0.5, emissive: accent, emissiveIntensity: 0 });
      const m = mesh(geo, mat, (c - 4.5) * 0.36, 0.18 + 0.135, (r - 4.5) * 0.36);
      m.userData = { r, c, i: r * 10 + c, mat, home: m.position.clone() };
      cubes.push(m);
      g.add(m);
    }
  }
  const off = new THREE.Color('#2a3350');
  const on = new THREE.Color(accent);
  g.userData = {
    cubes, base,
    /** light the first n cubes (fractional n fades the last one in) */
    set(n, boost = 0.55) {
      for (const m of cubes) {
        const k = Math.max(0, Math.min(1, n - m.userData.i));
        m.userData.mat.color.copy(off).lerp(on, k);
        m.userData.mat.emissiveIntensity = k * boost;
      }
    },
  };
  return g;
}
