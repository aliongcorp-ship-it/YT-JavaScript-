// 3D models for snapdragon-vs-dimensity: textured phones, chips that can be opened, bars, and code-drawn textures.
import { THREE, slabParts, box, quad, mat, tex, lin } from '../../web/engine/pro3d.js';

const mk = (g, m) => new THREE.Mesh(g, m);
const rr = (c, x, y, w, h, r) => {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
};
const rnd = (() => {
  let s = 1234567;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
})();

// JavaScript badge used as the watermark on the 3D objects.
export function jsBadge(c, size = 256) {
  c.fillStyle = '#f7df1e';
  rr(c, 0, 0, size, size, size * 0.16);
  c.fill();
  c.fillStyle = '#111';
  c.font = `900 ${Math.round(size * 0.5)}px Inter`;
  c.textAlign = 'right';
  c.textBaseline = 'alphabetic';
  c.fillText('JS', size * 0.9, size * 0.9);
  return c;
}

export function lidTexture(c, label, sub, accent) {
  const S = 512;
  c.fillStyle = '#b9bec9';
  c.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const y = rnd() * S;
    const x = rnd() * S;
    const l = 40 + rnd() * 160;
    c.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '40,46,60'},${0.03 + rnd() * 0.06})`;
    c.fillRect(x, y, l, 1);
  }
  c.strokeStyle = 'rgba(20,24,34,0.55)';
  c.lineWidth = 6;
  rr(c, 22, 22, S - 44, S - 44, 26);
  c.stroke();
  c.fillStyle = 'rgba(8,10,18,0.96)';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `900 ${label.length > 7 ? 66 : 84}px Inter`;
  c.fillText(label, S / 2, S * 0.42);
  c.font = '900 40px Inter';
  c.fillStyle = accent;
  c.fillText(sub, S / 2, S * 0.6);
  c.fillStyle = 'rgba(8,10,18,0.8)';
  c.font = '800 25px JBMono';
  c.fillText('SoC  4 nm  5G', S / 2, S * 0.76);
  // JavaScript watermark
  c.save();
  c.translate(S * 0.775, S * 0.045);
  jsBadge(c, 88);
  c.restore();
  c.fillStyle = 'rgba(20,24,34,0.6)';
  c.beginPath();
  c.arc(58, 58, 9, 0, 7);
  c.fill();
  return c;
}

export function pcbTexture(c) {
  const S = 256;
  c.fillStyle = '#0b2b2a';
  c.fillRect(0, 0, S, S);
  c.strokeStyle = 'rgba(60,200,170,0.35)';
  c.lineWidth = 2;
  for (let i = 0; i < 46; i++) {
    let x = rnd() * S;
    let y = rnd() * S;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 3; k++) {
      if (rnd() > 0.5) x += (rnd() - 0.5) * 90;
      else y += (rnd() - 0.5) * 90;
      c.lineTo(x, y);
    }
    c.stroke();
    c.fillStyle = 'rgba(210,180,90,0.8)';
    c.beginPath();
    c.arc(x, y, 3, 0, 7);
    c.fill();
  }
  return c;
}

export const BLOCKS = {
  cpu: { x: 0.04, y: 0.04, w: 0.54, h: 0.42, label: 'CPU', col: '#ff8a5c' },
  gpu: { x: 0.6, y: 0.04, w: 0.36, h: 0.48, label: 'GPU', col: '#5cc8ff' },
  isp: { x: 0.04, y: 0.5, w: 0.32, h: 0.26, label: 'ISP', col: '#c58cff' },
  npu: { x: 0.38, y: 0.56, w: 0.24, h: 0.4, label: 'NPU', col: '#6ee7a8' },
  modem: { x: 0.64, y: 0.56, w: 0.32, h: 0.4, label: 'MODEM', col: '#ffd166' },
};

export function dieTexture(c) {
  const S = 512;
  c.fillStyle = '#0c1024';
  c.fillRect(0, 0, S, S);
  for (const k in BLOCKS) {
    const b = BLOCKS[k];
    const x = b.x * S;
    const y = b.y * S;
    const w = b.w * S;
    const h = b.h * S;
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#1a2350');
    g.addColorStop(1, '#101632');
    c.fillStyle = g;
    rr(c, x, y, w, h, 10);
    c.fill();
    c.strokeStyle = b.col;
    c.globalAlpha = 0.55;
    c.lineWidth = 3;
    c.stroke();
    c.globalAlpha = 1;
    const cols = Math.max(2, Math.round(w / 46));
    const rows = Math.max(2, Math.round(h / 46));
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        c.fillStyle = `rgba(${k === 'cpu' || k === 'gpu' ? '120,150,255' : '90,120,200'},${0.1 + rnd() * 0.16})`;
        c.fillRect(x + 10 + (i * (w - 20)) / cols + 2, y + 10 + (j * (h - 20)) / rows + 2, (w - 20) / cols - 4, (h - 20) / rows - 4);
      }
    c.fillStyle = '#fff';
    c.font = '800 30px Inter';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(b.label, x + w / 2, y + h / 2);
  }
  return c;
}

export function floorTexture(c) {
  const S = 512;
  c.fillStyle = '#e4e4e4';
  c.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const r = 20 + rnd() * 90;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.06 + rnd() * 0.1;
    g.addColorStop(0, rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

export function barTexture(c) {
  const g = c.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.5, '#cfcfcf');
  g.addColorStop(1, '#7c7c7c');
  c.fillStyle = g;
  c.fillRect(0, 0, 8, 256);
  return c;
}

// o: { front, back, badge (textures), aspect, frame, glow }
export function phoneModel(o) {
  const w = o.w ?? 1.2;
  const h = w * o.aspect;
  const d = w * 0.088;
  const r = w * 0.105;
  const g = new THREE.Group();
  const parts = slabParts(w, h, d, r, 0.025, 8, 3);
  // the screen emits its own light; the back is a satin panel
  const front = mk(parts.front, mat({ color: [0.008, 0.008, 0.01], tex: o.front, rough: 0.06, env: 0.7, glow: o.glow ?? 1 }));
  const back = mk(parts.back, mat({ color: [0.02, 0.02, 0.025], tex: o.back, rough: 0.34, env: 0.5 }));
  const side = mk(parts.side, mat({ color: o.frame || [0.6, 0.62, 0.66], rough: 0.26, metal: 0.92, env: 0.9 }));
  g.add(front, back, side);
  const bmat = mat({ color: o.frame || [0.6, 0.62, 0.66], rough: 0.3, metal: 0.9, env: 0.8 });
  for (const [y, hh] of [
    [h * 0.2, h * 0.09],
    [h * 0.05, h * 0.16],
  ]) {
    const b = mk(box(0.026, hh, d * 0.42), bmat);
    b.position.set(w / 2 + 0.006, y, 0);
    g.add(b);
  }
  // JavaScript watermark on the back (viewer's left, just below the middle)
  const bs = w * 0.25;
  const badge = mk(quad(bs, bs), mat({ color: [1, 1, 1], tex: o.badge, rough: 0.35, env: 0.15, glow: 0.6 }));
  badge.rotation.y = Math.PI;
  badge.position.set(w * 0.27, -h * 0.05, -d / 2 - 0.004);
  g.add(badge);
  // optional screen overlay (dynamic texture set by the scene)
  const screen = mk(quad(w * 0.93, h * 0.955), mat({ color: [1, 1, 1], unlit: true, tex: null }));
  screen.position.z = d / 2 + 0.004;
  screen.visible = false;
  g.add(screen);
  g.userData = { w, h, d, screen, front, back, badge };
  return g;
}

// o: { lid, pcb, die (textures), size, gpuCores }
export function chipModel(o) {
  const s = o.size ?? 1.5;
  const dieS = s * 0.66;
  const g = new THREE.Group();
  const sub = mk(box(s, 0.06, s), mat({ color: [1, 1, 1], tex: o.pcb, rough: 0.5, env: 0.25 }));
  sub.position.y = 0.03;
  g.add(sub);
  const gold = mat({ color: lin('#d9a441'), rough: 0.3, metal: 1, env: 0.9 });
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < 7; i++) {
      const p = mk(box(s * 0.062, 0.035, s * 0.032), gold);
      const t = (i - 3) * (s * 0.125);
      const e = s / 2 - 0.02;
      p.position.set(side === 0 ? t : side === 1 ? t : side === 2 ? e : -e, 0.03, side === 0 ? e : side === 1 ? -e : t);
      if (side >= 2) p.rotation.y = Math.PI / 2;
      g.add(p);
    }
  const die = mk(quad(dieS, dieS), mat({ color: [1, 1, 1], tex: o.die, rough: 0.16, metal: 0.55, env: 0.8, glow: 0.35 }));
  die.rotation.x = -Math.PI / 2;
  die.position.y = 0.064;
  g.add(die);
  const blocks = {};
  for (const k in BLOCKS) {
    const b = BLOCKS[k];
    const q = mk(quad(b.w * dieS, b.h * dieS), mat({ color: lin(b.col), unlit: true, alpha: 0 }));
    q.rotation.x = -Math.PI / 2;
    q.position.set((b.x + b.w / 2 - 0.5) * dieS, 0.07, (b.y + b.h / 2 - 0.5) * dieS);
    q.userData.noShadow = true;
    q.userData.noReflect = true;
    g.add(q);
    blocks[k] = q;
  }
  // GPU cores: small cubes that rise out of the GPU block
  const n = o.gpuCores || 0;
  const cores = new THREE.Group();
  if (n) {
    const cs = s * 0.115;
    const cm = mat({ color: lin('#7fd4ff'), rough: 0.22, metal: 0.35, env: 0.8, emissive: lin('#1c6ea8') });
    const cols = n > 2 ? 3 : 2;
    const rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const b = mk(box(cs, cs, cs), cm);
      const c = i % cols;
      const r = (i / cols) | 0;
      b.position.set((c - (cols - 1) / 2) * cs * 1.3, 0, (r - (rows - 1) / 2) * cs * 1.3);
      cores.add(b);
    }
    cores.userData.cs = cs;
    const gb = BLOCKS.gpu;
    cores.position.set((gb.x + gb.w / 2 - 0.5) * dieS, 0.07 + cs / 2, (gb.y + gb.h / 2 - 0.5) * dieS);
    cores.visible = false;
    g.add(cores);
  }
  const lid = new THREE.Group();
  const body = mk(box(s * 0.9, 0.08, s * 0.9), mat({ color: lin('#b4bac6'), rough: 0.36, metal: 0.9, env: 0.9 }));
  const top = mk(quad(s * 0.9, s * 0.9), mat({ color: [1, 1, 1], tex: o.lid, rough: 0.52, metal: 0.3, env: 0.45 }));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.041;
  lid.add(body, top);
  lid.position.y = 0.105;
  g.add(lid);
  g.userData = {
    s,
    lid,
    blocks,
    cores,
    /** 0 = closed, 1 = lid standing behind the die */
    explode(k) {
      lid.position.set(-k * s * 0.1, 0.105 + k * s * 0.52, -k * s * 0.74);
      lid.rotation.set(k * 0.62, 0, k * 0.05);
    },
    /** highlight one die block (others fade back) */
    block(name, a) {
      for (const k in blocks) blocks[k].material.alpha = k === name ? a * 0.8 : blocks[k].material.alpha * (1 - a);
    },
    /** raise the GPU core cubes */
    setCores(k) {
      if (!n) return;
      cores.visible = k > 0.001;
      cores.scale.setScalar(Math.max(0.001, k));
      cores.position.y = 0.07 + cores.userData.cs / 2 + k * s * 0.3;
    },
  };
  return g;
}

// Bar for the AnTuTu chart: unit height, base on y = 0.
export function barModel(color, tex) {
  const g = box(1, 1, 1);
  g.translate(0, 0.5, 0);
  const m = mk(g, mat({ color: lin(color), tex, tint: true, rough: 0.34, metal: 0.1, env: 0.45, emissive: lin(color).map((v) => v * 0.12) }));
  m.userData.base = lin(color);
  return m;
}

export { tex };
