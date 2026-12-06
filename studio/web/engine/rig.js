// rig.js — cinematic camera rig for the pro3d rasteriser.
// A shot is a list of orbit keys; the camera travels through them on cubic-bezier eased moves.
//
//   key = { t, look: [x, y, z], yaw, pitch, dist, fov, focus, blur, ease }
//     yaw, pitch   degrees; the camera orbits the look point (yaw 0 = camera on the +z side)
//     dist         distance from the look point
//     fov          vertical field of view in degrees (default 28)
//     focus        distance from the camera, or a world point (default: dist)
//     blur         depth-of-field strength (0 = everything sharp)
//     ease         cubic-bezier [x1, y1, x2, y2] of the move that ENDS at this key
//
//   createRig(keys, { flow: true })  one eased spline through every key: a slow orbit over a whole shot
//   createRig(keys)                  one move per segment, each with its own easing: push-ins with holds
//   cam(t) -> { pos, target, fov, dof: { focus, strength, max } | null }
//
// The rig never cuts: before the first key it rests on the first key, after the last on the last.
const RAD = Math.PI / 180;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

/** Named cubic-bezier easings (CSS timing-function syntax). */
export const MOVE = {
  glide: [0.45, 0, 0.2, 1], // smooth dolly: slow start, long soft landing
  drift: [0.3, 0.05, 0.3, 1], // slow orbit: almost constant speed, soft ends
  push: [0.2, 0.7, 0.2, 1], // macro push-in
  settle: [0.16, 1, 0.3, 1], // quick move that settles
  pull: [0.5, 0, 0.3, 1], // pull back
  linear: [0, 0, 1, 1],
};

/** Cubic-bezier easing: returns f(x) for x in 0..1. */
export function bezier(c = MOVE.glide) {
  const [x1, y1, x2, y2] = c;
  if (x1 === y1 && x2 === y2) return (x) => clamp01(x);
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const fx = (u) => ((ax * u + bx) * u + cx) * u;
  const fy = (u) => ((ay * u + by) * u + cy) * u;
  const dfx = (u) => (3 * ax * u + 2 * bx) * u + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 8; i++) {
      const e = fx(u) - x;
      if (Math.abs(e) < 1e-5) return fy(u);
      const d = dfx(u);
      if (Math.abs(d) < 1e-6) break;
      u -= e / d;
    }
    let lo = 0;
    let hi = 1;
    u = x;
    for (let i = 0; i < 24; i++) {
      const e = fx(u);
      if (Math.abs(e - x) < 1e-5) break;
      if (e < x) lo = u;
      else hi = u;
      u = (lo + hi) / 2;
    }
    return fy(u);
  };
}

/** Camera position for orbit parameters. */
export function orbitPos(look, yaw, pitch, dist) {
  const y = yaw * RAD;
  const p = pitch * RAD;
  return [look[0] + Math.sin(y) * Math.cos(p) * dist, look[1] + Math.sin(p) * dist, look[2] + Math.cos(y) * Math.cos(p) * dist];
}

const SCALARS = ['yaw', 'pitch', 'dist', 'fov', 'blur'];

export function createRig(keys, { flow = false, max = 18 } = {}) {
  const K = keys.map((k, i) => {
    const look = k.look.slice();
    const dist = k.dist ?? 10;
    const pos = orbitPos(look, k.yaw ?? 0, k.pitch ?? 20, dist);
    const target = [look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]];
    const tl = Math.hypot(target[0], target[1], target[2]) || 1;
    let focus = dist;
    if (Array.isArray(k.focus)) {
      const v = [k.focus[0] - pos[0], k.focus[1] - pos[1], k.focus[2] - pos[2]];
      focus = Math.max(0.1, (v[0] * target[0] + v[1] * target[1] + v[2] * target[2]) / tl);
    } else if (typeof k.focus === 'number') focus = k.focus;
    return { t: k.t, look, yaw: k.yaw ?? 0, pitch: k.pitch ?? 20, dist, fov: k.fov ?? 28, focus, blur: k.blur ?? 0, ease: bezier(k.ease || MOVE.glide) };
  });
  const n = K.length;
  const T0 = K[0].t;
  const T1 = K[n - 1].t;

  /** Non-uniform Catmull-Rom (cubic Hermite, zero velocity at both ends) of one value along the keys. */
  const spline = (get, u) => {
    if (n === 1) return get(K[0]);
    let i = 0;
    while (i < n - 2 && u > K[i + 1].t) i++;
    const a = K[i];
    const b = K[i + 1];
    const h = b.t - a.t || 1;
    const s = clamp01((u - a.t) / h);
    const m = (j) => {
      if (j <= 0 || j >= n - 1) return 0;
      return (get(K[j + 1]) - get(K[j - 1])) / (K[j + 1].t - K[j - 1].t || 1);
    };
    const p0 = get(a);
    const p1 = get(b);
    const m0 = m(i) * h;
    const m1 = m(i + 1) * h;
    const s2 = s * s;
    const s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * m1;
  };

  const cam = (t) => {
    const tt = t < T0 ? T0 : t > T1 ? T1 : t;
    let v;
    if (flow || n === 1) {
      const u = n === 1 ? T0 : T0 + K[n - 1].ease((tt - T0) / (T1 - T0 || 1)) * (T1 - T0);
      v = { look: [0, 1, 2].map((j) => spline((k) => k.look[j], u)) };
      for (const s of SCALARS) v[s] = spline((k) => k[s], u);
      v.focus = spline((k) => k.focus, u);
    } else {
      let i = 1;
      while (i < n - 1 && tt > K[i].t) i++;
      const a = K[i - 1];
      const b = K[i];
      const s = b.ease(clamp01((tt - a.t) / (b.t - a.t || 1)));
      v = { look: [0, 1, 2].map((j) => lerp(a.look[j], b.look[j], s)) };
      for (const sc of SCALARS) v[sc] = lerp(a[sc], b[sc], s);
      v.focus = lerp(a.focus, b.focus, s);
    }
    const pos = orbitPos(v.look, v.yaw, v.pitch, v.dist);
    return { pos, target: v.look, fov: v.fov, dof: v.blur > 0.01 ? { focus: v.focus, strength: v.blur, max } : null };
  };
  cam.keys = K;
  cam.duration = T1 - T0;
  return cam;
}
