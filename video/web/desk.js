import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createEditor, ED, SEMIS, CW } from './editor.js';
import { lerp, easeInOut, rng, rgba, rr } from './util.js';

function tex(w, h, draw, aniso = 8) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function wood(g, w, h, base, dark, seed, planks) {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  const r = rng(seed);
  for (let i = 0; i < 240; i++) {
    const y = r() * h;
    const amp = 1.5 + r() * 5;
    const ph = r() * 6.283;
    const fr = 0.002 + r() * 0.005;
    g.strokeStyle = rgba(dark, 0.03 + r() * 0.09);
    g.lineWidth = 0.6 + r() * 2.4;
    g.beginPath();
    for (let x = 0; x <= w; x += 12) {
      const yy = y + Math.sin(x * fr + ph) * amp;
      if (x === 0) g.moveTo(x, yy);
      else g.lineTo(x, yy);
    }
    g.stroke();
  }
  if (planks) {
    g.strokeStyle = rgba(dark, 0.35);
    g.lineWidth = 3;
    for (let y = 0; y <= h; y += h / 8) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(w, y);
      g.stroke();
    }
  }
}

function keysTex() {
  return tex(1024, 312, (g, w, h) => {
    g.fillStyle = '#23262c';
    g.fillRect(0, 0, w, h);
    const rows = [
      Array(14).fill(62),
      Array(14).fill(62),
      [...Array(12).fill(62), 130],
      [110, ...Array(10).fill(62), 160],
      [120, 62, 62, 330, 62, 62, 62, 62, 120],
    ];
    rows.forEach((row, ri) => {
      const total = row.reduce((a, b) => a + b, 0) + 6 * (row.length - 1);
      let x = (w - total) / 2;
      const y = 14 + ri * 57;
      row.forEach((kw, ki) => {
        rr(g, x, y, kw, 50, 8);
        let col = '#3b4049';
        if (ri === 0 && ki === 0) col = '#ff5f57';
        if (ri === 2 && ki === row.length - 1) col = '#ffd60a';
        g.fillStyle = col;
        g.fill();
        x += kw + 6;
      });
    });
  });
}

export function createDesk({ renderer, W, H }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e3e9ee');
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 80);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb9aa98, 1.75));
  const sun = new THREE.DirectionalLight(0xfff2e2, 2.3);
  sun.position.set(-3.2, 5.2, 4.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 0.5, far: 20 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xdde8ff, 0.45);
  fill.position.set(4, 2.5, 3);
  scene.add(fill);

  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
  const add = (m, cast = true, recv = true) => {
    m.castShadow = cast;
    m.receiveShadow = recv;
    scene.add(m);
    return m;
  };

  const floorTex = tex(1024, 1024, (g, w, h) => wood(g, w, h, '#b98557', '#6e4423', 7, true));
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(7, 7);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), M('#ffffff', { map: floorTex, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.78;
  add(floor, false, true);

  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 16),
    M('#ffffff', {
      map: tex(256, 512, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#f1f4f7');
        gr.addColorStop(1, '#d3dbe3');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      }, 1),
      roughness: 0.95,
    }),
  );
  wall.position.set(0, 5, -1.4);
  add(wall, false, true);

  const deskTex = tex(1024, 512, (g, w, h) => wood(g, w, h, '#dba873', '#8f5d30', 3, false));
  const desk = new THREE.Mesh(new RoundedBoxGeometry(3.7, 0.09, 1.95, 4, 0.025), M('#ffffff', { map: deskTex, roughness: 0.55 }));
  desk.position.set(0, -0.045, 0);
  add(desk);
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.7, 1.7), M('#2f333a', { roughness: 0.85 }));
  body.position.set(0, -0.44, -0.05);
  add(body);

  const mat = new THREE.Mesh(new RoundedBoxGeometry(1.9, 0.012, 0.86, 2, 0.006), M('#2b2f37', { roughness: 0.9 }));
  mat.position.set(0.05, 0.006, 0.34);
  add(mat, false, true);

  const MON = { x: 0, y: 0.84, z: -0.36, sw: 0.76, sh: (0.76 * 16) / 9 };
  const monBody = new THREE.Mesh(new RoundedBoxGeometry(0.82, 1.44, 0.05, 4, 0.02), M('#15171b', { roughness: 0.45, metalness: 0.2 }));
  monBody.position.set(MON.x, MON.y, MON.z);
  add(monBody);
  const editor = createEditor();
  const screenTex = new THREE.CanvasTexture(editor.canvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  screenTex.anisotropy = 8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(MON.sw, MON.sh), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  screen.position.set(MON.x, MON.y, MON.z + 0.026);
  scene.add(screen);
  const neck = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.5, 0.05, 2, 0.01), M('#2a2e35', { roughness: 0.5, metalness: 0.3 }));
  neck.position.set(0, 0.25, MON.z - 0.07);
  add(neck);
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.03, 0.28, 3, 0.012), M('#2a2e35', { roughness: 0.5, metalness: 0.3 }));
  base.position.set(0, 0.015, MON.z - 0.06);
  add(base);
  const screenLight = new THREE.PointLight(0x30d158, 0, 4, 2);
  screenLight.position.set(0, 0.84, 0.3);
  scene.add(screenLight);

  const kb = new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.035, 0.32, 3, 0.012), M('#23262c', { roughness: 0.6 }));
  kb.position.set(0, 0.03, 0.36);
  add(kb);
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.28), new THREE.MeshStandardMaterial({ map: keysTex(), roughness: 0.6 }));
  keys.rotation.x = -Math.PI / 2;
  keys.position.set(0, 0.0485, 0.36);
  add(keys, false, true);
  const enterY = 0.058;
  const enterKey = new THREE.Mesh(
    new RoundedBoxGeometry(0.115, 0.02, 0.043, 3, 0.006),
    new THREE.MeshStandardMaterial({ color: '#ffd60a', roughness: 0.45, emissive: '#ff9d00', emissiveIntensity: 0.08 }),
  );
  enterKey.position.set(0.367, enterY, 0.357);
  add(enterKey);

  const mouse = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.05, 0.18, 5, 0.024), M('#e8eaed', { roughness: 0.4 }));
  mouse.position.set(0.72, 0.037, 0.38);
  add(mouse);

  const mugMat = M('#ff6b4a', { roughness: 0.35 });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.062, 0.14, 40), mugMat);
  mug.position.set(-1.15, 0.07, -0.05);
  add(mug);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.062, 32), M('#3b2416', { roughness: 0.3 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.set(-1.15, 0.1405, -0.05);
  scene.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 12, 28, Math.PI), mugMat);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(-1.15 - 0.068, 0.072, -0.05);
  add(handle);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.16, 32), M('#f5f5f5', { roughness: 0.5 }));
  pot.position.set(1.2, 0.08, -0.45);
  add(pot);
  const leafMat = M('#3fa66b', { roughness: 0.6 });
  const rp = rng(5);
  for (let i = 0; i < 9; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.42, 8), leafMat);
    const az = (i / 9) * 6.283 + rp() * 0.5;
    const tilt = 0.25 + rp() * 0.5;
    leaf.rotation.order = 'YXZ';
    leaf.rotation.y = az;
    leaf.rotation.x = tilt;
    leaf.position.set(1.2 + Math.sin(az) * 0.07, 0.16 + 0.19 * Math.cos(tilt), -0.45 + Math.cos(az) * 0.07);
    add(leaf);
  }

  const semiLab = tex(128, 128, (g) => {
    g.clearRect(0, 0, 128, 128);
    g.fillStyle = '#1a1a1a';
    g.font = '700 104px "JetBrains Mono"';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(';', 64, 66);
  }, 4);
  const capGeo = new RoundedBoxGeometry(0.075, 0.05, 0.075, 3, 0.012);
  const sx = (px) => MON.x + (px / ED.W - 0.5) * MON.sw;
  const sy = (py) => MON.y + (0.5 - py / ED.H) * MON.sh;
  const rk = rng(21);
  const caps = SEMIS.map((sm, i) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: '#ffd60a', roughness: 0.45, emissive: '#ff9d00', emissiveIntensity: 0.15 }));
    m.castShadow = true;
    g.add(m);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.066), new THREE.MeshBasicMaterial({ map: semiLab, transparent: true, toneMapped: false }));
    lab.rotation.x = -Math.PI / 2;
    lab.position.y = 0.0256;
    g.add(lab);
    g.visible = false;
    scene.add(g);
    return {
      g,
      m,
      start: new THREE.Vector3(sx(ED.GX + (sm.col + 0.5) * CW), sy(ED.GY + sm.line * ED.LH - 16), MON.z + 0.045),
      end: new THREE.Vector3(-0.68 + (rk() - 0.5) * 0.3, 0.037 + (i % 3) * 0.004, 0.42 + (rk() - 0.5) * 0.3),
      yaw: rk() * 6.283,
      tilt: (rk() - 0.5) * 0.5,
    };
  });

  function updateCaps(st) {
    for (let i = 0; i < caps.length; i++) {
      const c = caps[i];
      const q = st.caps[i];
      const vis = q.p > 0 && q.back < 1;
      c.g.visible = vis;
      if (!vis) continue;
      let x;
      let y;
      let z;
      let rx;
      let rz;
      let ry;
      if (q.back > 0) {
        const u = q.back;
        const e = easeInOut(u);
        x = lerp(c.end.x, c.start.x, e);
        z = lerp(c.end.z, c.start.z, e);
        y = lerp(c.end.y, c.start.y, e) + 0.5 * 4 * u * (1 - u);
        rx = (1 - e) * 8;
        rz = (1 - e) * 5 + c.tilt * (1 - e);
        ry = lerp(c.yaw, 0, e);
      } else {
        const u = q.p;
        x = lerp(c.start.x, c.end.x, u);
        z = lerp(c.start.z, c.end.z, u);
        y = lerp(c.start.y, c.end.y, u * u) + 0.5 * 4 * u * (1 - u);
        if (q.landT > 0) y += 0.06 * Math.abs(Math.sin(q.landT * 13)) * Math.exp(-q.landT * 8);
        rx = (1 - u) * 9;
        rz = (1 - u) * 6 + c.tilt * u;
        ry = c.yaw * u;
      }
      c.g.position.set(x, y, z);
      c.g.rotation.set(rx, ry, rz);
      c.m.emissiveIntensity = 0.15 + 1.4 * q.glow;
    }
  }

  function render(st) {
    if (editor.draw(st.editor)) screenTex.needsUpdate = true;
    camera.position.set(st.cam.pos[0], st.cam.pos[1], st.cam.pos[2]);
    camera.lookAt(st.cam.look[0], st.cam.look[1], st.cam.look[2]);
    updateCaps(st);
    screenLight.color.set(st.glowColor);
    screenLight.intensity = st.glow * 2.2;
    enterKey.material.emissiveIntensity = 0.08 + 1.6 * st.enterGlow;
    enterKey.position.y = enterY - 0.012 * st.enterPress;
    renderer.render(scene, camera);
  }

  return { render };
}
