// Stage objects for snapdragon-vs-dimensity: five web-photo phones, labelled chips and the AnTuTu bars.
import { THREE, tex, mat, lin } from '../../web/engine/pro3d.js';
import { phoneModel, chipModel, barModel, lidTexture, pcbTexture, dieTexture, floorTexture, barTexture, jsBadge } from './models.js';

const TAU = Math.PI * 2;

// Ring order = the order in which the phones are named in the script.
export const PHONES = [
  { key: 'poco', name: 'POCO X7', chip: '7300', brand: 'D', aspect: 2.152, frame: [0.62, 0.52, 0.3] },
  { key: 'redmi', name: 'Redmi Note 14 Pro', chip: '7300', brand: 'D', aspect: 2.187, frame: [0.5, 0.52, 0.56] },
  { key: 'a36', name: 'Galaxy A36', said: 'A36', chip: '6 Gen 3', brand: 'S', aspect: 2.085, frame: [0.46, 0.48, 0.54] },
  { key: 'iqoo', name: 'iQOO Z10', chip: '7s Gen 3', brand: 'S', aspect: 2.151, frame: [0.8, 0.82, 0.86] },
  { key: 'gt30', name: 'Infinix GT 30 Pro', said: 'GT 30 Pro', chip: '8350', brand: 'D', aspect: 2.158, frame: [0.32, 0.32, 0.36] },
];

export const CHIPS = [
  { key: '7s3', label: '7s Gen 3', brand: 'S', gpu: 'Adreno 810', cores: 0 },
  { key: '6g3', label: '6 Gen 3', brand: 'S', gpu: 'Adreno 710', cores: 0 },
  { key: '7300', label: '7300', brand: 'D', gpu: 'Mali-G615', cores: 2 },
  { key: '7400', label: '7400', brand: 'D', gpu: 'Mali-G615', cores: 2 },
  { key: '8350', label: '8350', brand: 'D', gpu: 'Mali-G615', cores: 6 },
];

// Chart order: left to right, tallest first.
export const BARS = [
  { key: '8350', brand: 'D' },
  { key: '7s Gen 3', brand: 'S' },
  { key: '7400', brand: 'D' },
  { key: '7300', brand: 'D' },
  { key: '6 Gen 3', brand: 'S' },
];
export const BAR_X = [-2.24, -1.12, 0, 1.12, 2.24];
export const BAR_W = 0.86;
/** World height per one million AnTuTu points. */
export const BAR_K = 2.9;

export function buildStage(K) {
  const { assets, mkCanvas, texOf, BRAND, BRAND_NAME } = K;
  const cv = (w, h, draw) => {
    const c = mkCanvas(w, h);
    draw(c.getContext('2d'));
    return c;
  };
  const badge = tex(cv(256, 256, (c) => jsBadge(c, 256)));
  const pcb = tex(cv(256, 256, pcbTexture));
  const die = tex(cv(512, 512, dieTexture));
  const barTex = tex(cv(8, 256, barTexture));
  K.setFloorTex(tex(cv(512, 512, floorTexture)));

  const root = new THREE.Group();
  const phones = {};
  for (const p of PHONES) {
    const m = phoneModel({ w: 1.2, front: texOf(assets[`${p.key}-front`]), back: texOf(assets[`${p.key}-back`]), aspect: p.aspect, badge, frame: p.frame, glow: 0.7 });
    m.visible = false;
    root.add(m);
    phones[p.key] = m;
  }
  const chips = {};
  for (const c of CHIPS) {
    const m = chipModel({ size: 1.5, lid: tex(cv(512, 512, (g) => lidTexture(g, c.label, BRAND_NAME[c.brand], c.brand === 'S' ? '#c22a1c' : '#1a5fd4'))), pcb, die, gpuCores: c.cores });
    m.visible = false;
    root.add(m);
    chips[c.key] = m;
  }
  const big = chipModel({ size: 2.4, lid: tex(cv(512, 512, (g) => lidTexture(g, 'SoC', 'CHIPSET', '#3d4660'))), pcb, die });
  big.visible = false;
  root.add(big);
  const bars = {};
  for (const b of BARS) {
    const m = barModel(BRAND[b.brand], barTex);
    m.visible = false;
    root.add(m);
    bars[b.key] = m;
  }

  const screens = new Map();
  /** Draw a UI on a phone screen (canvas units 256 x 560). */
  function screen(ph, draw) {
    let s = screens.get(ph);
    if (!s) {
      const c = mkCanvas(256, 560);
      s = { c, g: c.getContext('2d') };
      screens.set(ph, s);
    }
    s.g.setTransform(1, 0, 0, 1, 0, 0);
    s.g.globalAlpha = 1;
    draw(s.g, 256, 560);
    ph.userData.screen.material.tex = tex(s.c);
    ph.userData.screen.visible = true;
  }

  /** Stand a phone on the floor at (x, z), turned by yaw, with scale s and extra height y. */
  function stand(ph, x, z, yaw, s = 1, y = 0) {
    ph.visible = s > 0.001;
    ph.scale.setScalar(Math.max(0.001, s));
    ph.position.set(x, y + (ph.userData.h * s) / 2, z);
    ph.rotation.set(0, yaw, 0);
  }

  /**
   * Put the five phones on a ring. base = ring rotation (0 puts the first phone in front),
   * o.spin[i] = extra yaw, o.lift[i] = extra height, o.show[i] = scale, o.back = show the backs.
   */
  function carousel(base, o = {}) {
    const R = o.R ?? 1.3;
    PHONES.forEach((p, i) => {
      const th = base + (i * TAU) / PHONES.length;
      const s = (o.show ? o.show[i] : 1) * (o.scale ?? 1);
      stand(phones[p.key], Math.sin(th) * R, Math.cos(th) * R, th + (o.back === false ? 0 : Math.PI) + (o.spin ? o.spin[i] : 0), s, o.lift ? o.lift[i] : 0);
    });
  }

  /** Place a chip on the floor. */
  function place(ch, x, z, s = 1, yaw = 0) {
    ch.visible = s > 0.001;
    ch.scale.setScalar(Math.max(0.001, s));
    ch.position.set(x, 0, z);
    ch.rotation.set(0, yaw, 0);
  }

  function hideAll() {
    for (const o of [...Object.values(phones), ...Object.values(chips), big, ...Object.values(bars)]) o.visible = false;
  }

  return { root, phones, chips, big, bars, screen, stand, carousel, place, hideAll, PHONES, CHIPS, BARS };
}
