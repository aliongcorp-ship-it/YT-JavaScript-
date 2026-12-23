// Detailed hero objects built on three.mjs and canvas. Every model is code: no image files.
import { g, TAU, C, rr, circle, glow, lin, rgba, text, seeded, clamp } from './engine.mjs';
import { draw, extrude, box, roundedRect, polygon, rot, xform } from './three.mjs';

// ---- navigation satellite: foil bus, two celled solar wings, dish, helix antennas, thrusters
const SAT = (() => {
  const f = [];
  f.push(...extrude(roundedRect(130, 150, 14), 110, '#D9A441', { spec: 0.75, side: '#B98426' }));
  for (let i = -2; i <= 2; i++) f.push(...box(0, i * 28, -57, 118, 3, 2, '#8D6420'));
  f.push(...box(-28, -30, -60, 40, 34, 6, '#D8DCE4', { spec: 0.6 }), ...box(30, 32, -60, 34, 26, 8, '#3A404C'));
  for (const side of [-1, 1]) {
    f.push(...box(side * 92, 0, 0, 56, 9, 9, '#B8BEC9', { spec: 0.8 }));
    for (let p = 0; p < 3; p++) {
      const x = side * (156 + p * 78);
      f.push(...box(x, 0, 0, 74, 128, 7, '#C9CFDA', { spec: 0.6 }));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++)
        f.push({ p: [[x - 33 + i * 23, -60 + j * 24.4], [x - 12 + i * 23, -60 + j * 24.4], [x - 12 + i * 23, -38 + j * 24.4], [x - 33 + i * 23, -38 + j * 24.4]].map(([a, b]) => [a, b, -4.2]), c: (i + j) % 2 ? '#1E3F86' : '#2752A8', spec: 1, bias: -30 });
    }
  }
  f.push(...box(0, -90, 0, 70, 30, 60, '#CDD2DB', { spec: 0.7 }));
  for (const x of [-22, 0, 22]) f.push(...box(x, -124, 0, 8, 40, 8, '#E8EBF0', { spec: 0.9 }), ...box(x, -147, 0, 13, 7, 13, '#F25B40'));
  f.push(...xform(extrude(polygon(58, 20), 7, '#E9ECF2', { spec: 0.9, side: '#A7ADB8' }), 1.15, 0, 0, [0, 108, -18]));
  f.push(...box(0, 92, -6, 12, 34, 12, '#8E95A1'), ...xform(extrude(polygon(14, 10), 34, '#F6A431'), 1.15, 0, 0, [0, 126, -54]));
  for (const x of [-48, 48]) f.push(...box(x, 80, 26, 18, 16, 18, '#4A505C'));
  return f;
})();
export function satellite(x, y, s = 1, ry = 0.5, rz = 0, rx = -0.18) { draw(SAT, x, y, { s, rx, ry, rz }); }

// ---- smartphone with a live screen
export function phone(x, y, w, h, screen, { ry = 0, rx = 0, rz = 0 } = {}) {
  const d = w * 0.075, r = w * 0.14;
  g.save(); g.fillStyle = 'rgba(0,0,0,0.45)'; g.filter = 'blur(18px)'; g.beginPath(); g.ellipse(x + ry * 40, y + h / 2 + 18, w * 0.52, h * 0.045, 0, 0, TAU); g.fill(); g.restore();
  const tex = { w, h, tl: [-w / 2, -h / 2, -d / 2], tr: [w / 2, -h / 2, -d / 2], bl: [-w / 2, h / 2, -d / 2], paint: (tw, th) => {
    g.save(); g.beginPath(); g.roundRect(tw * 0.028, tw * 0.028, tw * 0.944, th - tw * 0.056, r * 0.84); g.clip();
    g.fillStyle = '#0A0D14'; g.fillRect(0, 0, tw, th); screen(tw, th);
    g.fillStyle = lin(0, 0, tw, th * 0.6, [[0, 'rgba(255,255,255,0.11)'], [0.42, 'rgba(255,255,255,0.02)'], [0.43, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, tw, th);
    g.restore();
    rr(tw * 0.37, tw * 0.06, tw * 0.26, tw * 0.066, tw * 0.033, '#000'); circle(tw * 0.59, tw * 0.093, tw * 0.014, '#16233F');
  } };
  draw([...extrude(roundedRect(w, h, r, 7), d, '#3C4250', { front: '#14161D', side: '#8A92A3', spec: 0.7, tex }),
    ...box(w / 2 + 3, -h * 0.17, 0, 7, h * 0.13, d * 0.45, '#AAB1C0'), ...box(-w / 2 - 3, -h * 0.22, 0, 7, h * 0.08, d * 0.45, '#AAB1C0')], x, y, { ry, rx, rz });
}

// ---- city map (flat artwork used on screens and cards)
export function mapArt(x, y, w, h, { color = true, seed = 12345, route = 0 } = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = color ? '#0F1E2B' : '#171A21'; g.fillRect(x, y, w, h);
  const q = seeded(seed), u = w / 500;
  for (let i = 0; i < 90; i++) {
    const bx = x + q() * w, by = y + q() * h, bw = (22 + q() * 56) * u, bh = (18 + q() * 46) * u, park = i % 9 === 0;
    rr(bx, by + 5 * u, bw, bh, 5 * u, color ? '#0A141E' : '#101218');
    rr(bx, by, bw, bh, 5 * u, color ? (park ? '#17483A' : i % 2 ? '#1A3042' : '#203A4E') : '#242931');
    if (park && color) for (let k = 0; k < 4; k++) circle(bx + q() * bw, by + q() * bh, 4 * u, '#2B7A58');
  }
  if (color) for (const [lw, c] of [[52, '#123A52'], [30, '#17628A']]) { g.strokeStyle = c; g.lineWidth = lw * u; g.beginPath(); g.moveTo(x - 30, y + h * 0.78); g.bezierCurveTo(x + w * 0.3, y + h * 0.62, x + w * 0.6, y + h * 0.96, x + w + 30, y + h * 0.7); g.stroke(); }
  g.lineCap = 'round';
  const roads = [[0, 0.22, 1, 0.3, 15], [0, 0.55, 1, 0.45, 24], [0.22, 0, 0.3, 1, 17], [0.72, 0, 0.62, 1, 13], [0, 0.9, 0.8, 0, 9], [0, 0.08, 1, 0.12, 7], [0.48, 0, 0.5, 1, 7]];
  for (const pass of [0, 1]) for (const [x0, y0, x1, y1, lw] of roads) {
    g.strokeStyle = pass ? (color ? '#5E7C92' : '#454B56') : (color ? '#0B1520' : '#0F1116'); g.lineWidth = (lw + (pass ? 0 : 6)) * u;
    g.beginPath(); g.moveTo(x + x0 * w, y + y0 * h); g.lineTo(x + x1 * w, y + y1 * h); g.stroke();
  }
  if (route > 0) {
    const pts = [[0.26, 0.9], [0.27, 0.7], [0.29, 0.52], [0.5, 0.5], [0.67, 0.48], [0.69, 0.3], [0.7, 0.14]].map(([a, b]) => [x + a * w, y + b * h]);
    g.setLineDash([2000 * clamp(route), 4000]); g.lineJoin = 'round';
    for (const [c, lw] of [['rgba(78,156,255,0.35)', 22], [C.blue, 10]]) { g.strokeStyle = c; g.lineWidth = lw * u; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); }
    g.setLineDash([]);
  }
  g.restore();
}
export function locator(x, y, t, s = 1, heading = -1.2) {
  g.save(); g.fillStyle = 'rgba(78,156,255,0.28)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 80 * s, heading - 0.45, heading + 0.45); g.fill(); g.restore();
  for (let i = 0; i < 2; i++) { const p = (t * 0.6 + i / 2) % 1; circle(x, y, s * (22 + p * 80), null, `rgba(78,156,255,${0.7 * (1 - p)})`, 3 * s); }
  glow(x, y, 70 * s, 'rgba(78,156,255,0.55)'); circle(x, y, s * 24, '#fff'); circle(x, y, s * 17, C.blue);
}

// ---- cell tower (lattice) with radio arcs
export function tower(x, y, h, t, color = C.amb) {
  g.save(); g.lineCap = 'round';
  const top = y - h, half = (k) => 8 + k * h * 0.2;
  g.strokeStyle = '#C2C8D4'; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * half(0), top); g.lineTo(x + s * half(1), y); g.stroke(); }
  g.strokeStyle = '#7C8494'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6; g.beginPath(); g.moveTo(x - half(a), top + h * a); g.lineTo(x + half(b), top + h * b); g.moveTo(x + half(a), top + h * a); g.lineTo(x - half(b), top + h * b); g.moveTo(x - half(b), top + h * b); g.lineTo(x + half(b), top + h * b); g.stroke(); }
  rr(x - 26, top - 6, 12, 44, 4, '#E6E9EF'); rr(x + 14, top - 6, 12, 44, 4, '#E6E9EF'); circle(x, top - 16, 10, color); glow(x, top - 16, 46, rgba(color, 0.7));
  for (let i = 0; i < 3; i++) { const p = (t * 0.8 + i / 3) % 1; g.strokeStyle = rgba(color, 1 - p); g.lineWidth = 5; for (const a of [0, Math.PI]) { g.beginPath(); g.arc(x, top - 16, 34 + p * 90, a - 0.6, a + 0.6); g.stroke(); } }
  g.restore();
}

// ---- server rack cabinet with blades, vents and activity lights
export function rack(x, y, t, { w = 190, h = 520, d = 150, ry = 0, s = 1, seed = 1, dead = false } = {}) {
  const units = 11, uh = (h - 40) / units;
  const paint = (tw, th) => {
    const q = seeded(seed * 131 + 7);
    for (let i = 0; i < units; i++) {
      const yy = 20 + i * uh;
      rr(16, yy + 3, tw - 32, uh - 7, 5, lin(0, yy, 0, yy + uh, ['#343B49', '#1B1F29']), '#4A5264', 1.5);
      for (let k = 0; k < 9; k++) rr(26 + k * 8, yy + 11, 4, uh - 22, 2, '#0A0C12');
      for (let k = 0; k < 4; k++) {
        const on = !dead && Math.sin(t * (3 + q() * 9) + q() * TAU) > -0.3, c = dead ? C.red : q() < 0.7 ? C.teal : C.amb;
        const lx = tw - 34 - k * 15, ly = yy + uh / 2;
        circle(lx, ly, 3.6, on || dead ? c : '#2A303C'); if (on) glow(lx, ly, 13, rgba(c, 0.7));
      }
    }
  };
  const tex = { w, h, tl: [-w / 2, -h / 2, -d / 2], tr: [w / 2, -h / 2, -d / 2], bl: [-w / 2, h / 2, -d / 2], paint };
  draw(extrude(roundedRect(w, h, 8, 2), d, '#252B37', { front: '#0E1118', side: '#2E3544', spec: 0.5, tex }), x, y, { s, ry });
}

// ---- data-centre building (one availability zone)
export function building(x, y, t, { s = 1, lit = true, label = '', col = C.teal } = {}) {
  const faces = [...extrude([[-110, -80], [110, -80], [110, 80], [-110, 80]], 130, '#3B4457', { spec: 0.4, side: '#2A3142' }),
    ...box(0, -92, 0, 236, 14, 146, '#59647B', { spec: 0.6 }), ...box(-55, -112, 10, 62, 26, 70, '#475066'), ...box(50, -110, 0, 74, 22, 60, '#475066')];
  draw(faces, x, y, { s, rx: -0.32, ry: 0.5 });
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    const on = lit && Math.sin(t * 2 + r * 2.1 + c * 1.3) > -0.55, P = (px, py) => { const v = rot([px, py, -66], -0.32, 0.5); const k = 2600 / (2600 + v[2]); return [v[0] * k, v[1] * k]; };
    const px = -90 + c * 34, py = -52 + r * 40;
    g.beginPath(); [[px, py], [px + 20, py], [px + 20, py + 22], [px, py + 22]].forEach(([a, b], i) => (i ? g.lineTo(...P(a, b)) : g.moveTo(...P(a, b)))); g.closePath();
    g.fillStyle = on ? col : lit ? '#1D2533' : '#4A1C18'; g.fill();
  }
  g.restore();
  if (lit) glow(x, y, 170 * s, rgba(col, 0.16));
  if (label) text(label, x, y + 140 * s, 26, C.cream, { w: 800, ls: 3 });
}

export function lock(x, y, s, col = C.gold) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = col; g.lineWidth = 7; g.beginPath(); g.arc(0, -12, 17, Math.PI, 0); g.moveTo(-17, -12); g.lineTo(-17, 2); g.moveTo(17, -12); g.lineTo(17, 2); g.stroke();
  rr(-28, -4, 56, 46, 9, col); circle(0, 14, 7, '#2A1B05'); rr(-3, 16, 6, 14, 3, '#2A1B05'); g.restore();
}
/** Encrypted data block: a shaded cube with a lock on the front. */
export function chunk(x, y, s, col, t, locked = 1) {
  draw(extrude(roundedRect(100, 100, 16, 3), 90, col, { spec: 0.7 }), x, y, { s, rx: -0.35 + Math.sin(t * 1.3 + x) * 0.05, ry: 0.55 + Math.sin(t + y) * 0.08 });
  if (locked > 0) { g.save(); g.globalAlpha *= clamp(locked); lock(x - 2 * s, y - 2 * s, s * 0.7, '#FFF3D6'); g.restore(); }
}
/** Photo / document card drawn with code. */
export function photo(x, y, w, h) {
  rr(x - w / 2, y - h / 2, w, h, 18, '#F2EEE6');
  g.save(); g.beginPath(); g.roundRect(x - w / 2 + 12, y - h / 2 + 12, w - 24, h - 56, 10); g.clip();
  const x0 = x - w / 2, y0 = y - h / 2;
  g.fillStyle = lin(0, y0, 0, y0 + h, ['#2E4E8F', '#E98D55', '#F6C27A']); g.fillRect(x0, y0, w, h);
  circle(x + w * 0.18, y - h * 0.12, w * 0.1, '#FFE9B0'); glow(x + w * 0.18, y - h * 0.12, w * 0.3, 'rgba(255,220,150,0.6)');
  for (const [c, base, amp, ph] of [['#3A3458', 0.12, 0.16, 1], ['#1F2A3F', 0.24, 0.1, 3]]) {
    g.fillStyle = c; g.beginPath(); g.moveTo(x0, y0 + h); for (let i = 0; i <= 10; i++) g.lineTo(x0 + (w * i) / 10, y + h * base - Math.abs(Math.sin(i * 0.9 + ph)) * h * amp); g.lineTo(x0 + w, y0 + h); g.fill();
  }
  g.restore();
  rr(x - w / 2 + 16, y + h / 2 - 30, w * 0.52, 9, 4, '#9C968E');
}
