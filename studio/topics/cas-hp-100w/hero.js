// The hero composition: 100 W charger brick, cable and phone on the floor.
import { chargerModel, phoneModel } from './models.js';

export function heroScene(K) {
  const { THREE, M, mesh, slab, tube } = K;
  const root = new THREE.Group();
  const charger = chargerModel();
  charger.position.set(-0.3, 0, -2.9);
  charger.rotation.y = 0.25;
  root.add(charger);

  const phone = phoneModel();
  const flat = { p: new THREE.Vector3(0.2, 0.085, 1.75), a: 0.16 };
  phone.position.copy(flat.p);
  phone.rotation.order = 'YXZ';
  phone.rotation.set(-Math.PI / 2, 0, flat.a);
  root.add(phone);

  const plugMat = M('#e6e8ee', { roughness: 0.5 });
  const metal = M('#c5ccd8', { roughness: 0.3, metalness: 0.9 });
  const mkPlug = () => {
    const g = new THREE.Group();
    g.add(mesh(slab(0.38, 0.22, 0.52, 0.1, 0.04), plugMat, 0, 0, -0.34), mesh(slab(0.27, 0.09, 0.24, 0.045, 0.02), metal, 0, 0, 0.02));
    return g;
  };
  const plugC = mkPlug();
  const plugP = mkPlug();
  root.add(plugC, plugP);
  const cableMat = M('#e6e8ee', { roughness: 0.55 });
  const cable = new THREE.Mesh(new THREE.BufferGeometry(), cableMat);
  root.add(cable);

  const portC = new THREE.Vector3(0.009, 0.475, -1.689);
  const dirC = new THREE.Vector3(0.247, 0, 0.969);
  const portP = new THREE.Vector3(0.446, 0.085, 3.275);
  const dirP = new THREE.Vector3(0.159, 0, 0.987);
  const MID = [
    [1.45, 0.08, 4.3],
    [2.05, 0.08, 3.3],
    [2.15, 0.08, 1.6],
    [2.0, 0.08, 0.2],
    [1.55, 0.1, -0.35],
    [0.95, 0.15, -0.25],
  ];
  const tmp = new THREE.Vector3();
  const place = (plug, port, dir, gap) => {
    plug.position.copy(port).addScaledVector(dir, gap);
    tmp.copy(plug.position).addScaledVector(dir, -1);
    plug.lookAt(tmp);
    return [plug.position.x + dir.x * 0.6, plug.position.y, plug.position.z + dir.z * 0.6];
  };
  let last = '';
  let cur = [];
  /** gapP / gapC: how far the plug tips are from their ports (0.1 = plugged in). */
  function update(gapP = 0.1, gapC = 0.1, radius = 0.065) {
    const key = `${gapP.toFixed(3)}|${gapC.toFixed(3)}|${radius.toFixed(3)}`;
    if (key === last) return;
    last = key;
    const a0 = place(plugC, portC, dirC, gapC);
    const b0 = place(plugP, portP, dirP, gapP);
    const pts = [a0, [a0[0] + dirC.x * 0.55, 0.33, a0[2] + dirC.z * 0.55], ...MID.slice().reverse(), [b0[0] + dirP.x * 0.4, 0.09, b0[2] + dirP.z * 0.4], b0];
    cur = pts;
    cable.geometry.dispose();
    cable.geometry = tube(pts, Math.max(0.001, radius), { segs: 64, radial: 10 });
  }
  update();

  return {
    root, charger, phone, cable, plugC, plugP, portC, portP, dirP, update, flat, path: () => cur,
    cableMid: [2.15, 0.08, 1.6],
    center: [0.45, 0, 0.1],
    /** lift and tilt the phone (k = 0 flat on the floor, k = 1 standing and opened) */
    lift(k, explode = 0) {
      phone.position.set(lerp(flat.p.x, 1.05, k), lerp(flat.p.y, 1.5, k), lerp(flat.p.z, 1.5, k));
      phone.rotation.set(lerp(-Math.PI / 2, -0.3, k), lerp(0, -0.75, k), lerp(flat.a, 0, k));
      phone.userData.explode(explode);
    },
  };
}
function lerp(a, b, k) {
  return a + (b - a) * k;
}
