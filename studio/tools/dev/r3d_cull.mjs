import { createCanvas } from '@napi-rs/canvas';
import path from 'node:path';
const ROOT = '/home/user/YT-JavaScript-/studio';
globalThis.document = { createElement: () => createCanvas(8, 8) };
const { Raster, THREE } = await import(path.join(ROOT, 'web/engine/r3d.js'));
const r = new Raster(1080, 1920, 2);
const cam = new THREE.PerspectiveCamera();
r.setCamera(cam, [0, 0, 10], [0, 0, 0], 28);
for (const flip of [false, true]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshStandardMaterial({ color: '#ff0000' }));
  m.position.z = 2;
  if (flip) m.rotation.y = Math.PI;
  const root = new THREE.Group();
  root.add(m);
  const orig = r._raster.bind(r);
  const areas = [];
  r._raster = function (a, b, c, mt, o) {
    const x0 = this.sx[a], y0 = this.sy[a], x1 = this.sx[b], y1 = this.sy[b], x2 = this.sx[c], y2 = this.sy[c];
    areas.push(((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)).toFixed(0), mt[10]);
    return orig(a, b, c, mt, o);
  };
  r.render(root, cam, {});
  r._raster = orig;
  console.log('flip', flip, 'areas/flag', areas.join(' '));
}
