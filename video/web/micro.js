import * as THREE from 'three';
import { PL, drawPlate } from './plate.js';
import { rng } from './util.js';

function tex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createMicro({ renderer, W, H }) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#070b16');
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 60);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 2.2));
  const dl = new THREE.DirectionalLight(0xffffff, 1.6);
  dl.position.set(-2, 3, 4);
  scene.add(dl);

  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 24),
    new THREE.MeshBasicMaterial({
      map: tex(256, 384, (g, w, h) => {
        const gr = g.createRadialGradient(128, 200, 10, 128, 200, 300);
        gr.addColorStop(0, '#1c2e55');
        gr.addColorStop(0.55, '#0e1730');
        gr.addColorStop(1, '#060912');
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
      }),
      toneMapped: false,
    }),
  );
  bg.position.set(0, 0, -7);
  scene.add(bg);

  const grid = new THREE.GridHelper(16, 32, 0x3d5f9a, 0x1c2c4d);
  grid.position.y = -1.62;
  grid.material.transparent = true;
  grid.material.opacity = 0.5;
  scene.add(grid);

  const N = 140;
  const r = rng(11);
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (r() - 0.5) * 6;
    pos[i * 3 + 1] = (r() - 0.5) * 6;
    pos[i * 3 + 2] = -0.6 - r() * 5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = tex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  });
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ size: 0.04, map: dot, transparent: true, opacity: 0.5, depthWrite: false, color: 0x8fb8ff, toneMapped: false }),
  );
  scene.add(pts);

  const pc = document.createElement('canvas');
  pc.width = PL.W;
  pc.height = PL.H;
  const pctx = pc.getContext('2d');
  const ptex = new THREE.CanvasTexture(pc);
  ptex.colorSpace = THREE.SRGBColorSpace;
  ptex.anisotropy = 8;
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(PL.W / 1000, PL.H / 1000),
    new THREE.MeshBasicMaterial({ map: ptex, transparent: true, toneMapped: false }),
  );
  scene.add(plate);

  const semiTex = tex(128, 160, (g) => {
    g.fillStyle = '#ffd60a';
    g.fillRect(0, 0, 128, 160);
    g.fillStyle = '#1a1a1a';
    g.font = '700 130px "JetBrains Mono"';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(';', 64, 84);
  });
  const enterTex = tex(256, 160, (g) => {
    g.fillStyle = '#e5e7eb';
    g.fillRect(0, 0, 256, 160);
    g.strokeStyle = '#111';
    g.lineWidth = 14;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(196, 46);
    g.lineTo(196, 104);
    g.lineTo(64, 104);
    g.moveTo(96, 72);
    g.lineTo(62, 104);
    g.lineTo(96, 136);
    g.stroke();
  });

  const blocks = [];
  function makeBlock(w, h, d, map, color, em) {
    const side = new THREE.MeshStandardMaterial({ color, roughness: 0.5, emissive: em, emissiveIntensity: 0.25, transparent: true });
    const front = new THREE.MeshStandardMaterial({ map, roughness: 0.5, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.35, transparent: true });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, side, side, front, side]);
    mesh.visible = false;
    scene.add(mesh);
    blocks.push({ mesh, side, front });
  }
  for (let i = 0; i < 4; i++) makeBlock(0.075, 0.094, 0.045, semiTex, '#f5c400', '#ffb300');
  makeBlock(0.105, 0.094, 0.05, enterTex, '#d1d5db', '#9ca3af');
  makeBlock(0.075, 0.094, 0.045, semiTex, '#f5c400', '#ffb300');

  function render(st, t) {
    for (const p of st.plates) drawPlate(pctx, p);
    ptex.needsUpdate = true;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      const s = st.blocks[i];
      if (!s || s.a <= 0.001) {
        b.mesh.visible = false;
        continue;
      }
      b.mesh.visible = true;
      b.mesh.position.set(s.x, s.y, 0.04);
      b.mesh.scale.set(s.s * (s.sx ?? 1), s.s * (s.sy ?? 1), s.s);
      b.mesh.rotation.z = s.rz || 0;
      b.side.opacity = s.a;
      b.front.opacity = s.a;
      b.side.emissiveIntensity = 0.25 + 1.0 * (s.glow || 0);
      b.front.emissiveIntensity = 0.35 + 0.6 * (s.glow || 0);
    }
    pts.rotation.y = t * 0.02;
    camera.position.set(st.cam.pos[0] + 0.1 * Math.sin(t * 0.23), st.cam.pos[1] + 0.05 * Math.sin(t * 0.17), st.cam.pos[2]);
    camera.lookAt(st.cam.look[0], st.cam.look[1], st.cam.look[2]);
    renderer.render(scene, camera);
  }

  return { render };
}
