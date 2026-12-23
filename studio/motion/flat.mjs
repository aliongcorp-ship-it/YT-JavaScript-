// Detailed flat illustrations (code only): matte colours, two-tone shading, no glow.
import { g, C, TAU, rr, circle, poly, lin, text, at, seeded, clamp, trace } from './editorial.mjs';

/** Low-orbit broadband satellite: flat bus with antenna tiles and two long solar arrays. */
export function satellite(x, y, s = 1, rot = 0) {
  at(x, y, s, rot, () => {
    for (const d of [-1, 1]) {
      rr(d * 58 - 6, -5, 12, 10, 3, '#8A93A3'); trace([[d * 46, 0], [d * 72, 0]], 1, '#8A93A3', 6);
      const x0 = d < 0 ? -262 : 72;
      rr(x0 - 4, -46, 198, 92, 8, '#AEB6C4');
      for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
        rr(x0 + i * 31.8, -42 + j * 43, 30, 41, 3, (i + j) % 2 ? '#27436F' : '#2E4F82');
        trace([[x0 + i * 31.8 + 15, -40 + j * 43], [x0 + i * 31.8 + 15, -3 + j * 43]], 1, 'rgba(200,220,255,0.22)', 1.5);
      }
    }
    rr(-46, -62, 92, 124, 12, '#C9CED8'); rr(0, -62, 46, 124, [0, 12, 12, 0], '#AAB1BF');
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { rr(-36 + i * 40, -50 + j * 42, 32, 34, 6, '#3A4355'); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) circle(-28 + i * 40 + a * 8, -41 + j * 42 + b * 8, 2, '#8D9AB5'); }
    rr(-30, 36, 60, 18, 5, C.amb); circle(-20, 45, 3, C.ink); circle(20, 45, 3, C.ink);
    circle(-24, 74, 13, '#8A93A3'); circle(-24, 74, 6, '#3A4355'); circle(24, 74, 13, '#8A93A3'); circle(24, 74, 6, '#3A4355');
  });
}
/** Large geostationary satellite: foil bus, wings, reflector dish. */
export function geoSat(x, y, s = 1, rot = 0) {
  at(x, y, s, rot, () => {
    for (const d of [-1, 1]) {
      trace([[d * 60, 0], [d * 92, 0]], 1, '#8A93A3', 9);
      for (let p = 0; p < 3; p++) { const x0 = d < 0 ? -92 - (p + 1) * 72 : 92 + p * 72; rr(x0, -52, 68, 104, 6, '#AEB6C4'); for (let j = 0; j < 4; j++) rr(x0 + 4, -48 + j * 25, 60, 22, 2, j % 2 ? '#27436F' : '#2E4F82'); }
    }
    rr(-62, -78, 124, 150, 12, '#C99A45'); rr(8, -78, 54, 150, [0, 12, 12, 0], '#A97F34');
    const r = seeded(9); for (let i = 0; i < 16; i++) { const px = -56 + r() * 100, py = -72 + r() * 128; poly([[px, py], [px + 8 + r() * 16, py + 3], [px + 6, py + 12 + r() * 12]], 'rgba(255,226,160,0.28)'); }
    rr(-40, -54, 50, 40, 5, '#3A4355'); rr(-40, -4, 80, 10, 4, '#8D6420');
    g.save(); g.translate(0, 108); g.beginPath(); g.ellipse(0, 0, 74, 34, 0, 0, TAU); g.fillStyle = '#E4E7ED'; g.fill(); g.beginPath(); g.ellipse(0, 6, 56, 21, 0, 0, TAU); g.fillStyle = '#BFC5D1'; g.fill(); g.restore();
    trace([[0, 72], [0, 92]], 1, '#8A93A3', 10); trace([[-40, 108], [0, 146], [40, 108]], 1, '#8A93A3', 4); circle(0, 148, 9, C.amb);
    trace([[-28, -78], [-28, -126]], 1, '#C9CED8', 5); circle(-28, -130, 7, C.red);
  });
}
/** Flat rectangular user terminal (phased array) on a short mast. Origin = base of the mast. */
export function terminal(x, y, s = 1, tilt = -0.16) {
  at(x, y, s, 0, () => {
    poly([[-46, 0], [46, 0], [30, -16], [-30, -16]], '#5A6478'); rr(-9, -96, 18, 84, 6, '#8A93A3');
    at(0, -112, 1, tilt, () => { rr(-118, -30, 236, 40, 10, '#AEB6C4'); rr(-118, -40, 236, 36, 10, '#E7EAF0'); for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) circle(-101 + i * 15.5, -29 + j * 13, 2.6, '#B4BBC9'); });
  });
}
/** Village house with roof, windows and door. Origin = ground centre. */
export function house(x, y, s = 1, { lit = true, wall = '#C7B299', roof = '#9B5443' } = {}) {
  at(x, y, s, 0, () => {
    g.save(); g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(10, 4, 150, 14, 0, 0, TAU); g.fill(); g.restore();
    rr(-110, -130, 220, 132, 4, wall); rr(40, -130, 70, 132, 0, 'rgba(0,0,0,0.13)');
    poly([[-138, -124], [0, -222], [138, -124]], roof); poly([[0, -222], [138, -124], [62, -124]], 'rgba(0,0,0,0.16)');
    for (let i = 1; i < 6; i++) trace([[-138 + i * 20, -124 - i * 1], [-138 + i * 23 + 4, -124 - i * 15]], 1, 'rgba(0,0,0,0.14)', 3);
    rr(-22, -80, 44, 82, 4, '#5B3B2C'); circle(12, -38, 3.5, C.gold);
    for (const wx of [-84, 42]) { rr(wx, -96, 42, 42, 3, lit ? C.gold : '#33405A'); trace([[wx + 21, -96], [wx + 21, -54]], 1, '#5B3B2C', 4); trace([[wx, -75], [wx + 42, -75]], 1, '#5B3B2C', 4); }
  });
}
export function tree(x, y, s = 1, col = '#2F5B48') {
  at(x, y, s, 0, () => { rr(-6, -40, 12, 42, 3, '#4A372B'); for (let i = 0; i < 3; i++) { poly([[-44 + i * 8, -30 - i * 34], [0, -92 - i * 34], [44 - i * 8, -30 - i * 34]], col); poly([[0, -92 - i * 34], [44 - i * 8, -30 - i * 34], [0, -30 - i * 34]], 'rgba(0,0,0,0.14)'); } });
}
/** Gateway ground station: big dish on a pedestal with a service hut. Origin = ground centre. */
export function gateway(x, y, s = 1, aim = -0.5) {
  at(x, y, s, 0, () => {
    rr(52, -54, 100, 56, 4, '#56627A'); rr(66, -40, 24, 40, 2, '#2B3447'); rr(104, -38, 34, 18, 2, C.gold);
    poly([[-38, 0], [38, 0], [14, -96], [-14, -96]], '#8A93A3');
    at(0, -110, 1, aim, () => {
      g.beginPath(); g.ellipse(0, -20, 104, 62, 0, 0, Math.PI); g.closePath(); g.fillStyle = '#C9CED8'; g.fill();
      g.beginPath(); g.ellipse(0, -20, 104, 22, 0, 0, TAU); g.fillStyle = '#E7EAF0'; g.fill();
      g.beginPath(); g.ellipse(0, -18, 84, 15, 0, 0, TAU); g.fillStyle = '#AEB6C4'; g.fill();
      trace([[-70, -26], [0, -92], [70, -26]], 1, '#8A93A3', 5); circle(0, -92, 9, C.amb);
    });
  });
}
export function cellTower(x, y, h = 300) {
  const top = y - h, half = (k) => 8 + k * h * 0.17;
  for (const d of [-1, 1]) trace([[x + d * half(0), top], [x + d * half(1), y]], 1, '#8A93A3', 7);
  for (let i = 0; i < 6; i++) { const a = i / 6, b = (i + 1) / 6; trace([[x - half(a), top + h * a], [x + half(b), top + h * b], [x - half(b), top + h * b], [x + half(a), top + h * a]], 1, '#66708A', 3); }
  rr(x - 30, top - 8, 12, 52, 4, '#DDE1E8'); rr(x + 18, top - 8, 12, 52, 4, '#DDE1E8'); circle(x, top - 8, 9, C.red);
}
export function server(x, y, s = 1, t = 0) {
  at(x, y, s, 0, () => {
    rr(-90, -150, 180, 300, 12, '#3A4355'); rr(-78, -138, 156, 276, 6, '#141A26');
    for (let i = 0; i < 8; i++) { const yy = -130 + i * 33; rr(-70, yy, 140, 27, 4, '#29344A'); for (let k = 0; k < 7; k++) rr(-62 + k * 9, yy + 7, 4, 13, 2, '#111722'); circle(52, yy + 14, 4.5, Math.sin(t * 5 + i * 2.3) > -0.4 ? C.teal : '#3A4355'); circle(38, yy + 14, 4.5, i % 3 ? '#3A4355' : C.amb); }
  });
}
/** Phone with a flat screen; paint(w, h) draws inside, origin at the screen's top left. */
export function phone(x, y, w, h, paint) {
  g.save(); g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 40; g.shadowOffsetY = 20; rr(x - w / 2, y - h / 2, w, h, w * 0.14, '#3B4356'); g.restore();
  rr(x - w / 2 + 5, y - h / 2 + 5, w - 10, h - 10, w * 0.12, '#05070B');
  g.save(); g.beginPath(); g.roundRect(x - w / 2 + 11, y - h / 2 + 11, w - 22, h - 22, w * 0.1); g.clip(); g.translate(x - w / 2 + 11, y - h / 2 + 11); g.fillStyle = '#182133'; g.fillRect(0, 0, w, h); paint(w - 22, h - 22); g.restore();
  rr(x - w * 0.14, y - h / 2 + 22, w * 0.28, w * 0.065, w * 0.035, '#05070B');
  rr(x + w / 2, y - h * 0.18, 5, h * 0.13, 2, '#6A7389');
}
export function cloud(x, y, s = 1, col = '#8793AA') {
  at(x, y, s, 0, () => { g.beginPath(); for (const [cx, cy, r] of [[-70, 8, 46], [-16, -20, 66], [52, -8, 54], [100, 18, 36]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, TAU); } g.roundRect(-72, 10, 176, 46, 22); g.fillStyle = col; g.fill(); });
}
export function rain(x, y, w, h, t, a = 1) {
  const r = seeded(77); g.save(); g.globalAlpha *= clamp(a);
  for (let i = 0; i < 90; i++) { const px = x + r() * w, sp = 500 + r() * 260, py = y + ((r() * h + t * sp) % h); trace([[px, py], [px - 7, py + 26]], 1, 'rgba(150,185,225,0.55)', 3); }
  g.restore();
}
/** Night sky photo frame with stars and optional satellite trails. */
export function skyPhoto(x, y, w, h, trails = 0) {
  rr(x - 16, y - 16, w + 32, h + 90, 8, C.paper);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = lin(x, y, x, y + h, ['#0A1226', '#1E2C4A']); g.fillRect(x, y, w, h);
  const r = seeded(314); for (let i = 0; i < 260; i++) { const s = r() * r() * 3.2 + 0.6; circle(x + r() * w, y + r() * h, s, `rgba(240,236,224,${0.35 + r() * 0.6})`); }
  for (let i = 0; i < 4; i++) trace([[x - 40, y + 70 + i * 92], [x + w + 40, y + 250 + i * 92]], clamp(trails * 1.6 - i * 0.2), 'rgba(245,240,225,0.85)', 4);
  poly([[x, y + h], [x, y + h - 70], [x + w * 0.22, y + h - 130], [x + w * 0.45, y + h - 60], [x + w * 0.7, y + h - 150], [x + w, y + h - 80], [x + w, y + h]], '#070B14');
  g.restore();
  text('foto langit malam (ilustrasi)', x + w / 2, y + h + 50, 26, '#55514A', { w: 600 });
}
