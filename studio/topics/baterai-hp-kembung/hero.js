// Stage objects for "Baterai HP Kembung? Jangan Ditusuk!": the phone with its swelling cell, a second
// phone for the "screen or back" shot, the loose cell and the props of each chapter. Everything sits on
// the cutting mat of the kit's floor (y = 0), unless a scene lifts it.
import { THREE } from '../../web/engine/pro3d.js';
import { buildPhone, DIM, AT, SCREEN_PX, buildCharger, buildCable, buildCase, buildCell, buildPillow, buildTray, buildNeedle, buildTape, buildClamp, buildDriver, buildTub, buildIce, buildBin, buildPlane, buildSign } from './models.js';

const TILT = 0.0105; // a phone lying on its back rests on the camera bump and its lower edge
const LIFT_Y = DIM.d / 2 + 0.018;

export function buildStage(K) {
  const root = new THREE.Group();
  const M = buildPhone();
  const M2 = buildPhone();
  const CHG = buildCharger();
  const CAB = buildCable({ r: 0.03, n: 40, color: '#2a2d34' });
  const CASE = buildCase(DIM, AT);
  M.add(CASE); // the case sits in the phone's own frame
  const props = {
    phone: M,
    phone2: M2,
    charger: CHG,
    cable: CAB,
    needle: buildNeedle(),
    tray: buildTray(),
    pillow: buildPillow(),
    tape: buildTape(),
    clamp: buildClamp(),
    driver: buildDriver(),
    sand: buildTub({ fill: 'sand' }),
    water: buildTub({ fill: 'water' }),
    ice: buildIce(),
    bin: buildBin(),
    plane: buildPlane(),
    sign: buildSign(),
    cell: buildCell(),
    cell2: buildCell(),
  };
  for (const k in props) {
    props[k].userData.key = k;
    root.add(props[k]);
  }
  const phones = [M, M2];

  const reset = (o) => {
    o.position.set(0, 0, 0);
    o.rotation.order = 'YXZ';
    o.rotation.set(0, 0, 0);
    o.scale.setScalar(1);
  };
  const screenKey = new Map();
  const screen = (ph, key, draw) => {
    if (screenKey.get(ph) === key) return;
    screenKey.set(ph, key);
    ph.userData.setScreen(draw);
  };

  /** Reset the stage: a prop is shown unless its flag is explicitly true. The phone lies on the mat. */
  function begin(o = {}) {
    for (const k in props) {
      const x = props[k];
      x.visible = o[k] === true;
      reset(x);
    }
    for (const ph of phones) {
      ph.userData.swell(0, 0);
      ph.userData.explode(0);
      ph.userData.liftBack(0);
      ph.userData.pullBattery(0);
      ph.userData.xray(0);
      for (const k in ph.userData.L) {
        ph.userData.L[k].visible = true;
        ph.userData.L[k].rotation.set(0, 0, 0);
      }
      ph.userData.L.back.position.set(-DIM.w / 2, 0, -DIM.d / 2);
      ph.userData.L.disp.position.set(-DIM.w / 2, 0, DIM.d / 2);
      ph.userData.P.gasket.position.z = -0.056;
      ph.userData.P.battery.position.set(0, 0, -0.03);
      ph.userData.P.pull.scale.y = 0.2;
      lie(ph, 0, 0, 0, 0, 0);
      screenKey.set(ph, null);
    }
    CASE.visible = o.case === true;
    CAB.userData.setPath([
      [0, 0.02, 0],
      [0, 0.03, 0],
      [0, 0.04, 0],
    ]);
  }

  /** Phone lying on its back (screen up) at (x, z), turned by yaw; the top of the phone points to -z. */
  function lie(ph, x = 0, z = 0, yaw = 0, k = 0, kb = 0, y = 0) {
    ph.position.set(x, LIFT_Y + y, z);
    ph.rotation.set(-Math.PI / 2 + TILT, yaw, 0);
    ph.userData.swell(k, kb);
  }
  /** Phone lying face down (back up) at (x, z). */
  function prone(ph, x = 0, z = 0, yaw = 0, k = 0, kb = 0, y = 0) {
    ph.position.set(x, DIM.d / 2 + 0.004 + y, z);
    ph.rotation.set(Math.PI / 2, yaw, Math.PI);
    ph.userData.swell(k, kb);
  }
  /** Loose cell lying flat (label up) at (x, z); the top edge points to -z. */
  function cellFlat(c, x = 0, z = 0, yaw = 0, k = 0, kb = 0, y = 0) {
    c.position.set(x, DIM.d / 2 + 0.002 + y, z);
    c.rotation.set(-Math.PI / 2, yaw, 0);
    c.userData.swell(k, kb);
  }

  begin();
  return { root, props, M, M2, CHG, CAB, CASE, DIM, AT, SCREEN_PX, begin, lie, prone, cellFlat, screen, LIFT_Y };
}
