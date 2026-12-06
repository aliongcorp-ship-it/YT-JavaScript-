// set.js — the lift cabin, its lobby, the street outside and the stage zones of
// "Kenapa Sinyal HP Hilang di Dalam Lift? Ini Alasannya".
// World frame: y = 0 is the floor, x right, +z towards the viewer. The cabin is 22 x 24 x 34 with its
// door wall at z = -12; the lobby lies behind the doors and a window wall looks out on the street and
// the cell tower. Units: 1 = 6.35 cm (the phone is 2.52 long). Everything is built here; no image files.
import { THREE, box, cyl, lathe, dome, ring, mat, tex, lin } from '../../web/engine/pro3d.js';
import { buildPhone, DIM, AT, SCREEN_PX } from './models.js';
import { buildCable, rslab, up } from './props.js';
import { TAU, mk, cv, seeded, q4, planeXZ, merged, M4, seg, mipsOf, brushedGrain, hexRgb, mixRgb, rgb, norm, clamp01, sstep, lerp } from './geo.js';
import { buildTower, buildSlabs, buildMicrowave, buildBooster, buildCage, makeWaves, arcRuns } from './stage.js';

export const CX = 11; // half width of the cabin
export const CZ = 12; // half depth of the cabin
export const CH = 34; // height of the cabin
export const DW = 6; // half width of the door opening
export const DH = 30; // height of the door opening
export const WT = 1.2; // thickness of the door wall
export const DX = 300; // diorama zone (tower, wall samples, phone)
export const MX = 600; // microwave zone
export const LOBBY = { x: 17, z0: -CZ - WT, z1: -44, h: CH };
export const TOWER_FAR = { x: 40, z: -260, h: 100 };
export const TOWER_CUT = { x: -27, h: 30 };
export const SLAB_CUT = -19.5; // centre of the concrete sample in the cut zone
export const TOWER_DIO = { x: DX - 11, h: 24 };
export const PHONE_DIO = [DX + 10.6, 7, 0];
export const WAVE = { bone: [1.15, 1.08, 0.96], blue: [0.3, 0.62, 1.2], copper: [1.3, 0.72, 0.3], red: [1.3, 0.36, 0.24] };

// ------------------------------------------------------------------ textures
function smudgeCanvas(size, seed) {
  const rnd = seeded(seed);
  return cv(size, size, (g, w, h) => {
    g.fillStyle = '#808080';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const r = 24 + rnd() * 100;
      const v = rnd() > 0.5 ? 30 : 225; // dark = polished by touch, light = dull
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        gr.addColorStop(0, `rgba(${v},${v},${v},${0.1 + rnd() * 0.16})`);
        gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
        g.fillStyle = gr;
        g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r);
      }
    }
    // wipe marks
    for (let i = 0; i < 30; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const a = rnd() * TAU;
      const l = 60 + rnd() * 160;
      g.strokeStyle = `rgba(215,215,215,${0.05 + rnd() * 0.08})`;
      g.lineWidth = 6 + rnd() * 14;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  });
}
function terrazzoCanvas(wU, hU, px, seed = 3) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(seed);
  return cv(W, H, (g) => {
    g.fillStyle = '#202327';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = 60 + rnd() * 240;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const v = rnd() > 0.5 ? '255,255,255' : '0,0,0';
      gr.addColorStop(0, `rgba(${v},${0.03 + rnd() * 0.045})`);
      gr.addColorStop(1, `rgba(${v},0)`);
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    const cols = ['#34383d', '#3f444a', '#4a4f55', '#555a60', '#2a2d31', '#4d463d', '#5f5a52'];
    for (let i = 0; i < (W * H) / 200; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const s = 1.6 + rnd() * rnd() * 8;
      g.fillStyle = cols[(rnd() * cols.length) | 0];
      g.globalAlpha = 0.35 + rnd() * 0.5;
      g.beginPath();
      g.ellipse(x, y, s, s * (0.5 + rnd() * 0.6), rnd() * 3.14, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    g.strokeStyle = 'rgba(8,9,11,0.9)';
    g.lineWidth = Math.max(1.5, px * 0.035);
    const step = 6 * px;
    g.beginPath();
    for (let x = 0; x <= W; x += step) {
      g.moveTo(x, 0);
      g.lineTo(x, H);
    }
    for (let y = 0; y <= H; y += step) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
    g.stroke();
  });
}
function stageCanvas(wU, hU, px, seed = 9) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(seed);
  return cv(W, H, (g) => {
    g.fillStyle = '#2b2e34';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < (W * H) / 90; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.04})`;
      g.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
    // a faint technical grid: 2-unit cells, heavier every 10 units
    const step = 2 * px;
    for (let x = 0; x <= W; x += step) {
      g.fillStyle = (x / step) % 5 === 0 ? 'rgba(236,231,221,0.075)' : 'rgba(236,231,221,0.028)';
      g.fillRect(x, 0, Math.max(1, px * 0.03), H);
    }
    for (let y = 0; y <= H; y += step) {
      g.fillStyle = (y / step) % 5 === 0 ? 'rgba(236,231,221,0.075)' : 'rgba(236,231,221,0.028)';
      g.fillRect(0, y, W, Math.max(1, px * 0.03));
    }
  });
}
function limestoneCanvas(wU, hU, px, seed = 17) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(seed);
  const tw = 5 * px;
  const th = 5 * px;
  return cv(W, H, (g) => {
    g.fillStyle = '#6f675b';
    g.fillRect(0, 0, W, H);
    for (let j = 0; j * th < H; j++)
      for (let i = 0; i * tw < W; i++) {
        const c = mixRgb([190, 178, 158], [168, 156, 138], rnd());
        g.fillStyle = rgb(c);
        g.fillRect(i * tw + 1.5, j * th + 1.5, tw - 3, th - 3);
        for (let k = 0; k < 5; k++) {
          g.strokeStyle = `rgba(120,108,92,${0.05 + rnd() * 0.1})`;
          g.lineWidth = 1 + rnd() * 1.6;
          g.beginPath();
          let x = i * tw + rnd() * tw;
          let y = j * th + rnd() * th;
          g.moveTo(x, y);
          for (let q = 0; q < 6; q++) {
            x += (rnd() - 0.3) * tw * 0.22;
            y += (rnd() - 0.5) * th * 0.25;
            g.lineTo(x, y);
          }
          g.stroke();
        }
      }
    for (let i = 0; i < (W * H) / 60; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '60,50,40'},${0.02 + rnd() * 0.05})`;
      g.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
  });
}
function skyCanvas() {
  const rnd = seeded(5);
  return cv(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#6f89a8');
    gr.addColorStop(0.45, '#a9bccd');
    gr.addColorStop(0.72, '#dcd6c8');
    gr.addColorStop(1, '#e9dcc3');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const x = rnd() * w;
      const y = h * (0.12 + rnd() * 0.4);
      const rx = 50 + rnd() * 130;
      const ry = 8 + rnd() * 18;
      const cg = g.createRadialGradient(x, y, 0, x, y, rx);
      cg.addColorStop(0, 'rgba(255,250,240,0.34)');
      cg.addColorStop(1, 'rgba(255,250,240,0)');
      g.save();
      g.translate(x, y);
      g.scale(1, ry / rx);
      g.translate(-x, -y);
      g.fillStyle = cg;
      g.fillRect(x - rx, y - rx, 2 * rx, 2 * rx);
      g.restore();
    }
  });
}
function facadeCanvas(seed, base) {
  const rnd = seeded(seed);
  const cols = 6 + ((rnd() * 4) | 0);
  const rows = 14 + ((rnd() * 8) | 0);
  return cv(256, 512, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    const cw = w / cols;
    const rh = h / rows;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const lit = rnd() < 0.16;
        g.fillStyle = lit ? '#e9d6a8' : mixRgb([58, 70, 84], [78, 92, 106], rnd());
        g.fillRect(i * cw + cw * 0.18, j * rh + rh * 0.22, cw * 0.64, rh * 0.56);
      }
  });
}
const FONT5 = {
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '^': ['00100', '01110', '11111', '00100', '00100', '00100', '00100'],
  v: ['00100', '00100', '00100', '00100', '11111', '01110', '00100'],
};
/** Dot-matrix glyphs on a canvas: draws str at (x, y) with a dot size s; returns the width used. */
function dots(g, str, x, y, s, col) {
  g.fillStyle = col;
  let cx = x;
  for (const ch of String(str)) {
    const P = FONT5[ch];
    if (P) for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (P[j][i] === '1') g.fillRect(cx + i * s, y + j * s, s * 0.8, s * 0.8);
    cx += 6 * s;
  }
  return cx - x;
}
function indicatorCanvas() {
  return cv(320, 120, (g, w, h) => {
    g.fillStyle = '#050607';
    g.fillRect(0, 0, w, h);
  });
}
/** Bell glyph for the emergency button cap. */
function bellCanvas(bg, fg) {
  return cv(128, 128, (g, w, h) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = fg;
    g.fillStyle = fg;
    g.lineWidth = 9;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(34, 82);
    g.bezierCurveTo(46, 64, 38, 30, 64, 30);
    g.bezierCurveTo(90, 30, 82, 64, 94, 82);
    g.closePath();
    g.stroke();
    g.beginPath();
    g.arc(64, 98, 7, 0, TAU);
    g.fill();
  });
}
function capCanvas(label) {
  return cv(96, 96, (g, w, h) => {
    g.fillStyle = '#b9bdc2';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1b1d21';
    g.font = '800 54px Inter';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (label === 'open' || label === 'close') {
      // two triangles pointing outwards (open) or inwards (close)
      const d = label === 'open' ? 1 : -1;
      for (const sx of [-1, 1]) {
        g.beginPath();
        g.moveTo(w / 2 + sx * 30 * d, h / 2);
        g.lineTo(w / 2 + sx * 6 * d, h / 2 - 20);
        g.lineTo(w / 2 + sx * 6 * d, h / 2 + 20);
        g.closePath();
        g.fill();
      }
    } else g.fillText(label, w / 2, h / 2 + 3);
  });
}
function copCanvas() {
  const W = 220;
  const H = 1600;
  const rnd = seeded(61);
  return cv(W, H, (g) => {
    const gr = g.createLinearGradient(0, 0, W, 0);
    gr.addColorStop(0, '#aeb3b8');
    gr.addColorStop(0.5, '#bcc0c5');
    gr.addColorStop(1, '#a9aeb3');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + rnd() * 0.05})`;
      g.fillRect(rnd() * W, rnd() * H, 1, 30 + rnd() * 200);
    }
    // display window
    g.fillStyle = '#050607';
    g.beginPath();
    g.roundRect(22, 40, W - 44, 190, 16);
    g.fill();
    // button wells
    g.fillStyle = 'rgba(20,22,26,0.55)';
    const well = (y) => {
      for (const x of [55, 165]) {
        g.beginPath();
        g.arc(x, y, 47, 0, TAU);
        g.fill();
      }
    };
    for (let i = 0; i < 5; i++) well(420 + i * 140);
    well(1130);
    // speaker grille
    g.fillStyle = 'rgba(16,18,22,0.85)';
    for (let j = 0; j < 9; j++) for (let i = 0; i < 13; i++) {
      g.beginPath();
      g.arc(34 + i * 12.6 + (j & 1 ? 6.3 : 0), 1410 + j * 12.6, 3.4, 0, TAU);
      g.fill();
    }
  });
}

// ------------------------------------------------------------------ phone screen
const rrect = (g, x, y, w, h, r) => g.beginPath() || g.roundRect(x, y, w, h, r);
/**
 * Status screen of the phone (360 x 776). o: bars 0..5, dbm (number | null), status, battery 0..1,
 * wifi 0..1, searching 0..1, net, time, low (0..1 battery warning).
 */
/** Handset glyph (the call icon), centred on x, y with half-size h. */
function handset(g, x, y, h) {
  g.beginPath();
  g.moveTo(x - h * 0.72, y - h * 0.5);
  g.lineTo(x - h * 0.3, y - h * 0.74);
  g.lineTo(x - h * 0.08, y - h * 0.3);
  g.lineTo(x - h * 0.3, y - h * 0.08);
  g.bezierCurveTo(x - h * 0.16, y + h * 0.2, x + h * 0.02, y + h * 0.34, x + h * 0.26, y + h * 0.42);
  g.lineTo(x + h * 0.48, y + h * 0.18);
  g.lineTo(x + h * 0.9, y + h * 0.44);
  g.lineTo(x + h * 0.64, y + h * 0.86);
  g.bezierCurveTo(x - h * 0.2, y + h * 0.8, x - h * 0.8, y + h * 0.2, x - h * 0.72, y - h * 0.5);
  g.closePath();
  g.fill();
}
function drawUI(g, w, h, o) {
  const bars = o.bars ?? 4;
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#16191e');
  bg.addColorStop(0.55, '#101216');
  bg.addColorStop(1, '#0b0d10');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.textBaseline = 'middle';
  // status bar
  g.fillStyle = '#ece7dd';
  g.font = '700 22px Inter';
  g.textAlign = 'left';
  g.fillText(o.time || '09.41', 24, 31);
  const bx = w - 66;
  g.lineWidth = 2;
  g.strokeStyle = '#ece7dd';
  rrect(g, bx, 21, 36, 18, 5);
  g.stroke();
  g.fillRect(bx + 38, 26, 3, 8);
  const low = o.low ?? 0;
  g.fillStyle = low > 0.5 ? '#d9654b' : '#ece7dd';
  g.fillRect(bx + 3, 24, Math.max(2, 30 * clamp01(o.battery ?? 0.72)), 12);
  const sx = w - 128;
  for (let i = 0; i < 5; i++) {
    const bh = 6 + i * 3.6;
    g.fillStyle = i < Math.round(bars) ? '#ece7dd' : 'rgba(236,231,221,0.25)';
    g.fillRect(sx + i * 7, 39 - bh, 5, bh);
  }
  g.font = '700 15px Inter';
  g.textAlign = 'right';
  g.fillStyle = '#ece7dd';
  g.fillText(bars > 0.5 ? o.net || '4G' : '—', sx - 6, 32);
  // heading
  g.font = '700 15px JBMono';
  g.textAlign = 'center';
  g.fillStyle = 'rgba(236,231,221,0.55)';
  g.fillText('K E K U A T A N   S I N Y A L', w / 2, 122);
  // big bars
  const bw = 40;
  const gap = 12;
  const x0 = (w - (5 * bw + 4 * gap)) / 2;
  const col = bars >= 3 ? '#ece7dd' : bars >= 1 ? '#e0a84a' : '#d9654b';
  for (let i = 0; i < 5; i++) {
    const bh = 70 + i * 34;
    const lit = clamp01(bars - i);
    g.fillStyle = 'rgba(236,231,221,0.12)';
    rrect(g, x0 + i * (bw + gap), 350 - bh, bw, bh, 9);
    g.fill();
    if (lit > 0) {
      g.save();
      g.globalAlpha = lit;
      g.fillStyle = col;
      rrect(g, x0 + i * (bw + gap), 350 - bh, bw, bh, 9);
      g.fill();
      g.restore();
    }
  }
  // dBm read-out
  g.fillStyle = '#ece7dd';
  g.textAlign = 'center';
  g.font = '800 84px InterTight';
  const dbm = o.dbm == null ? '—' : String(Math.round(o.dbm)).replace('-', '−');
  const dw = g.measureText(dbm).width;
  g.fillText(dbm, w / 2 - 26, 432);
  g.font = '700 26px Inter';
  g.fillStyle = 'rgba(236,231,221,0.6)';
  g.textAlign = 'left';
  g.fillText('dBm', w / 2 - 26 + dw / 2 + 10, 446);
  g.textAlign = 'center';
  g.font = '600 27px Inter';
  g.fillStyle = col;
  g.fillText(o.status || '', w / 2, 494);
  // bottom card: searching, or Wi-Fi calling
  const cy = 580;
  g.fillStyle = 'rgba(236,231,221,0.07)';
  rrect(g, 26, cy, w - 52, 104, 22);
  g.fill();
  g.strokeStyle = 'rgba(236,231,221,0.14)';
  g.lineWidth = 1.5;
  rrect(g, 26, cy, w - 52, 104, 22);
  g.stroke();
  const s = o.searching ?? 0;
  if (s > 0.01) {
    // radar sweep
    const ax = 74;
    const ay = cy + 52;
    g.strokeStyle = 'rgba(236,231,221,0.3)';
    g.lineWidth = 2;
    for (const r of [10, 20, 30]) {
      g.beginPath();
      g.arc(ax, ay, r, 0, TAU);
      g.stroke();
    }
    const a = (o.phase ?? 0) * TAU;
    g.strokeStyle = '#e0a84a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(ax, ay);
    g.lineTo(ax + Math.cos(a) * 30, ay + Math.sin(a) * 30);
    g.stroke();
    g.globalAlpha = s;
    g.fillStyle = '#ece7dd';
    g.font = '700 25px Inter';
    g.textAlign = 'left';
    g.fillText('Mencari jaringan', 124, cy + 40);
    g.font = '600 19px Inter';
    g.fillStyle = 'rgba(236,231,221,0.55)';
    g.fillText('Menara tidak ditemukan', 124, cy + 72);
    g.globalAlpha = 1;
  } else {
    const cl = o.call ?? 0;
    const big = cl > 0.5 ? 1 : 0;
    g.fillStyle = '#ece7dd';
    g.font = `700 ${big ? 27 : 25}px Inter`;
    g.textAlign = 'left';
    g.fillText(o.card || 'Jaringan seluler', big ? 44 : 52, cy + (big ? 37 : 40));
    g.font = `600 ${big ? 22 : 19}px ${big ? 'JBMono' : 'Inter'}`;
    g.fillStyle = big ? '#8db89a' : 'rgba(236,231,221,0.55)';
    g.fillText(o.cardSub || (bars > 0.5 ? 'Terhubung ke menara' : 'Tidak ada layanan'), big ? 44 : 52, cy + (big ? 73 : 72));
    if (cl > 0.01) {
      // an active call: the green call button at the end of the card
      g.save();
      g.globalAlpha = clamp01(cl);
      g.fillStyle = '#8db89a';
      g.beginPath();
      g.arc(w - 68, cy + 52, 29, 0, TAU);
      g.fill();
      g.fillStyle = '#12151a';
      handset(g, w - 69, cy + 52, 13.5);
      g.restore();
    }
  }
  const wf = o.wifi ?? 0;
  if (wf > 0.01) {
    g.save();
    g.globalAlpha = clamp01(wf);
    // Wi-Fi calling badge over the card
    g.fillStyle = '#8db89a';
    rrect(g, 26, cy + 122, w - 52, 62, 18);
    g.fill();
    g.strokeStyle = '#12151a';
    g.lineWidth = 4;
    g.lineCap = 'round';
    const wx = 60;
    const wy = cy + 166;
    for (const r of [8, 16, 24]) {
      g.beginPath();
      g.arc(wx, wy, r, -Math.PI * 0.75, -Math.PI * 0.25);
      g.stroke();
    }
    g.fillStyle = '#12151a';
    g.beginPath();
    g.arc(wx, wy, 3.4, 0, TAU);
    g.fill();
    // the label is fitted to the badge so it never runs off the screen
    g.font = '700 20px Inter';
    g.textAlign = 'left';
    g.fillText('Panggilan Wi-Fi aktif', 96, cy + 154);
    g.restore();
  }
}

// ------------------------------------------------------------------ the set
export function buildSet(K) {
  const root = new THREE.Group();
  const cabin = new THREE.Group();
  const lobby = new THREE.Group();
  const outside = new THREE.Group();
  const dio = new THREE.Group();
  const micro = new THREE.Group();
  root.add(cabin, lobby, outside, dio, micro);
  const env = new THREE.Group();
  cabin.add(env);
  const add = (mesh, o = {}) => {
    if (o.noShadow) mesh.userData.noShadow = true;
    if (o.noReflect) mesh.userData.noReflect = true;
    if (o.shadow != null) mesh.userData.shadow = o.shadow;
    env.add(mesh);
    return mesh;
  };
  const ladd = (mesh, o = {}) => {
    if (o.noShadow) mesh.userData.noShadow = true;
    if (o.noReflect) mesh.userData.noReflect = true;
    lobby.add(mesh);
    return mesh;
  };

  // ---- materials
  const grainV = brushedGrain(512, 11, true, 1.5);
  const grainH = brushedGrain(512, 23, false, 1.5);
  const smudge = tex(smudgeCanvas(512, 5), { mips: true, wrap: true });
  const steelV = (o = {}) => mat({ color: lin('#b7bbc0'), rough: 0.3, metal: 1, env: 0.9, aniso: 0.85, brush: 'v', nrm: grainV, nrmK: 0.2, nrmScale: 2, rgh: smudge, rghK: 0.12, rghScale: 0.5, ...o });
  const steelH = (o = {}) => mat({ color: lin('#b7bbc0'), rough: 0.3, metal: 1, env: 0.9, aniso: 0.85, brush: 'u', nrm: grainH, nrmK: 0.2, nrmScale: 2, rgh: smudge, rghK: 0.12, rghScale: 0.5, ...o });
  const steelDark = mat({ color: lin('#3c3f44'), rough: 0.5, metal: 0.9, env: 0.45 });
  const steelPol = mat({ color: lin('#cdd1d5'), rough: 0.1, metal: 1, env: 1 });
  const seam = mat({ color: lin('#08090b'), rough: 0.8, env: 0.04 });
  const rubber = mat({ color: lin('#0c0d0f'), rough: 0.9, env: 0.05 });
  const bronze = mat({ color: lin('#3a332b'), rough: 0.4, metal: 0.8, env: 0.5 });
  const stone = mat({ tex: tex(limestoneCanvas(30, 34, 24)), rough: 0.55, env: 0.25 });
  const stoneNarrow = mat({ tex: tex(limestoneCanvas(11, 34, 24, 29)), rough: 0.55, env: 0.25 });
  const glassM = mat({ color: lin('#cfe0e4'), rough: 0.03, env: 1, alpha: 0.05, fresnel: 0.4, double: true });
  const lampM = mat({ color: [0, 0, 0], emissive: [2.6, 2.5, 2.3], unlit: true });

  // ---- cabin: side walls (three panels each, a kick plate, a reveal above the handrail)
  for (const sx of [-1, 1]) {
    const X = sx * CX;
    const wall = (x, z0, z1, y0, y1, m, o) => add(mk(sx < 0 ? q4([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], [1, 0, 0]) : q4([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], [-1, 0, 0]), m), o);
    wall(X, -CZ, CZ, 0, CH, seam, { noShadow: true, noReflect: true });
    const zs = [-CZ, -4, 4, CZ];
    for (let i = 0; i < 3; i++) {
      const z0 = zs[i] + 0.05;
      const z1 = zs[i + 1] - 0.05;
      const xp = X - sx * 0.07;
      wall(xp, z0, z1, 1.5, 20, steelV());
      wall(xp, z0, z1, 20.14, CH, steelV({ color: lin('#c2c5c9') }));
      wall(X - sx * 0.03, z0, z1, 0, 1.44, steelDark, { noReflect: true });
    }
    // handrail on three brackets
    const rail = add(mk(cyl(0.34, 18, 18), steelPol));
    rail.position.set(sx * (CX - 1.35), 13, 0);
    for (const z of [-7.6, 0, 7.6]) {
      const br = add(mk(cyl(0.15, 1.3, 12), steelPol));
      br.rotation.y = Math.PI / 2;
      br.position.set(sx * (CX - 0.7), 13, z);
      const ro = add(mk(cyl(0.42, 0.1, 18), steelPol), { noReflect: true });
      ro.rotation.y = Math.PI / 2;
      ro.position.set(sx * (CX - 0.12), 13, z);
    }
  }
  // ---- cabin: door wall (inner face), architrave, reveals
  const ZW = -CZ;
  const face = (x0, x1, y0, y1, m, z = ZW, o) => add(mk(q4([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [0, 0, 1]), m), o);
  face(-CX, -DW - 0.5, 0, CH, seam, ZW, { noShadow: true, noReflect: true });
  face(DW + 0.5, CX, 0, CH, seam, ZW, { noShadow: true, noReflect: true });
  face(-DW - 0.5, DW + 0.5, DH + 0.5, CH, seam, ZW, { noShadow: true, noReflect: true });
  face(-CX + 0.05, -DW - 0.56, 1.5, 20, steelV(), ZW + 0.07);
  face(-CX + 0.05, -DW - 0.56, 20.14, CH, steelV({ color: lin('#c2c5c9') }), ZW + 0.07);
  face(DW + 0.56, CX - 0.05, 1.5, 20, steelV(), ZW + 0.07);
  face(DW + 0.56, CX - 0.05, 20.14, CH, steelV({ color: lin('#c2c5c9') }), ZW + 0.07);
  face(-DW - 0.5, DW + 0.5, DH + 0.56, CH, steelV({ color: lin('#c2c5c9') }), ZW + 0.07);
  face(-CX + 0.05, -DW - 0.56, 0, 1.44, steelDark, ZW + 0.03, { noReflect: true });
  face(DW + 0.56, CX - 0.05, 0, 1.44, steelDark, ZW + 0.03, { noReflect: true });
  // architrave: polished frame around the opening
  const arch = (w, h, x, y) => {
    const m = add(mk(box(w, h, 0.16), steelPol));
    m.position.set(x, y, ZW + 0.12);
  };
  arch(0.5, DH + 0.5, -DW - 0.25, (DH + 0.5) / 2);
  arch(0.5, DH + 0.5, DW + 0.25, (DH + 0.5) / 2);
  arch(2 * DW + 1, 0.5, 0, DH + 0.25);
  // reveals of the opening
  add(mk(q4([-DW, 0, ZW], [-DW, 0, ZW - WT], [-DW, DH, ZW - WT], [-DW, DH, ZW], [1, 0, 0]), steelPol), { noReflect: true });
  add(mk(q4([DW, 0, ZW - WT], [DW, 0, ZW], [DW, DH, ZW], [DW, DH, ZW - WT], [-1, 0, 0]), steelPol), { noReflect: true });
  add(mk(q4([-DW, DH, ZW - WT], [DW, DH, ZW - WT], [DW, DH, ZW], [-DW, DH, ZW], [0, -1, 0]), steelPol), { noReflect: true });
  // threshold
  const sill = add(mk(box(2 * DW, 0.05, 0.9), steelH()), { noShadow: true });
  sill.position.set(0, 0.025, ZW - 0.45);
  // floor indicator above the door
  const indCv = indicatorCanvas();
  const indTex = tex(indCv);
  const indCtx = indCv.getContext('2d');
  const ind = add(mk(q4([-2.6, 31.2, ZW + 0.1], [2.6, 31.2, ZW + 0.1], [2.6, 33.1, ZW + 0.1], [-2.6, 33.1, ZW + 0.1], [0, 0, 1]), mat({ tex: indTex, glow: 1.25, rough: 0.12, env: 0.5, coat: 1, coatRough: 0.02 })), { noShadow: true });
  const indFrame = add(mk(box(5.6, 2.3, 0.08), steelPol), { noShadow: true });
  indFrame.position.set(0, 32.15, ZW + 0.04);
  let indKey = '';
  const indicator = (floor, dir = 1) => {
    const key = floor + '|' + dir;
    if (key === indKey) return;
    indKey = key;
    indCtx.fillStyle = '#050607';
    indCtx.fillRect(0, 0, 320, 120);
    dots(indCtx, dir > 0 ? '^' : 'v', 70, 30, 8.5, '#e0a84a');
    dots(indCtx, String(floor), 168, 30, 8.5, '#e0a84a');
    indTex.d = indCtx.getImageData(0, 0, 320, 120).data;
  };
  indicator(1, 1);

  // ---- sliding doors
  const doorL = add(mk(box(DW, DH, 0.3), steelV({ nrmScale: 1.5 })));
  const doorR = add(mk(box(DW, DH, 0.3), steelV({ nrmScale: 1.5 })));
  const edgeL = add(mk(box(0.09, DH, 0.34), rubber), { noReflect: true });
  const edgeR = add(mk(box(0.09, DH, 0.34), rubber), { noReflect: true });
  for (const d of [doorL, doorR]) d.position.set(0, DH / 2, ZW - 0.6);
  let doorK = -1;
  /** 0 = closed, 1 = fully open. */
  const door = (k) => {
    const kk = clamp01(k);
    if (kk === doorK) return;
    doorK = kk;
    doorL.position.x = -DW / 2 - kk * (DW + 0.1);
    doorR.position.x = DW / 2 + kk * (DW + 0.1);
    edgeL.position.set(doorL.position.x + DW / 2 - 0.045, DH / 2, ZW - 0.6);
    edgeR.position.set(doorR.position.x - DW / 2 + 0.045, DH / 2, ZW - 0.6);
  };
  door(1);

  // ---- car operating panel on the right wall, next to the door
  const COP = { z0: -10.9, z1: -8.5, y0: 9, y1: 25 };
  const copX = CX - 0.1;
  add(mk(q4([copX, COP.y0, COP.z0], [copX, COP.y0, COP.z1], [copX, COP.y1, COP.z1], [copX, COP.y1, COP.z0], [-1, 0, 0]), mat({ tex: tex(copCanvas()), rough: 0.3, metal: 1, env: 0.85, aniso: 0.8, brush: 'v' })), { noReflect: true });
  const copBezel = add(mk(box(0.12, COP.y1 - COP.y0 + 0.3, COP.z1 - COP.z0 + 0.3), steelPol), { noReflect: true });
  copBezel.position.set(CX - 0.02, (COP.y0 + COP.y1) / 2, (COP.z0 + COP.z1) / 2);
  const buttons = [];
  const mkButton = (y, z, label, o = {}) => {
    const r = o.r ?? 0.42;
    const capM = mat({ tex: tex(o.bell ? bellCanvas('#e0a84a', '#12151a') : capCanvas(label)), rough: 0.25, metal: o.bell ? 0.1 : 1, env: 0.8 });
    const cap = add(mk(cyl(r, 0.16, 24), capM), { noReflect: true });
    cap.rotation.y = -Math.PI / 2;
    cap.position.set(copX - 0.08, y, z);
    const ringM = mat({ color: lin('#1c1e22'), emissive: [0, 0, 0], rough: 0.3, env: 0.4 });
    const rg = add(mk(ring(r + 0.1, r + 0.01, 0, 0.06, 28), ringM), { noReflect: true });
    rg.rotation.y = -Math.PI / 2;
    rg.position.set(copX - 0.03, y, z);
    const b = { cap, rg, ringM, y, z, r };
    buttons.push(b);
    return b;
  };
  const FLOORS = [8, 7, 6, 5, 4, 3, 2, 1, 12, 11];
  const floorBtn = [];
  for (let i = 0; i < 10; i++) floorBtn.push(mkButton(20.8 - (i % 5) * 1.4, i < 5 ? -10.3 : -9.1, String(FLOORS[i])));
  mkButton(13.5, -10.3, 'open');
  mkButton(13.5, -9.1, 'close');
  const emg = mkButton(11.7, -9.7, '', { r: 0.56, bell: true });
  /** Light the floor buttons: n = selected floor (0 = none); k = how strongly the emergency button glows. */
  const cop = (n, k = 0) => {
    for (let i = 0; i < 10; i++) {
      const on = FLOORS[i] === n ? 1 : 0;
      floorBtn[i].ringM.emissive = [1.6 * on, 1.05 * on, 0.36 * on];
    }
    emg.ringM.emissive = [2.2 * k, 1.4 * k, 0.4 * k];
  };
  cop(0, 0);

  // ---- ceiling: two light panels and a brushed centre
  const ceil = new THREE.Group();
  cabin.add(ceil);
  const cadd = (mesh) => {
    mesh.userData.noShadow = true;
    mesh.userData.noReflect = true;
    ceil.add(mesh);
    return mesh;
  };
  cadd(mk(q4([-CX, CH, -CZ], [CX, CH, -CZ], [CX, CH, CZ], [-CX, CH, CZ], [0, -1, 0]), steelDark));
  for (const sx of [-1, 1]) {
    cadd(mk(q4([sx * 5 - 1.3, CH - 0.05, -9.5], [sx * 5 + 1.3, CH - 0.05, -9.5], [sx * 5 + 1.3, CH - 0.05, 9.5], [sx * 5 - 1.3, CH - 0.05, 9.5], [0, -1, 0]), lampM));
    const fr = cadd(mk(box(3.1, 0.12, 19.6), steelPol));
    fr.position.set(sx * 5, CH - 0.02, 0);
  }
  // ---- back wall: only there when the camera looks into the cabin from the lobby
  const cabBack = new THREE.Group();
  cabin.add(cabBack);
  {
    const m = mk(q4([CX, 0, CZ], [-CX, 0, CZ], [-CX, CH, CZ], [CX, CH, CZ], [0, 0, -1]), steelV({ color: lin('#c2c5c9') }));
    m.userData.noShadow = true;
    m.userData.noReflect = true;
    cabBack.add(m);
    const h = mk(cyl(0.34, 18, 18), steelPol);
    h.position.set(0, 13, CZ - 1.35);
    h.rotation.y = Math.PI / 2;
    h.userData.noShadow = true;
    cabBack.add(h);
  }
  // ---- rim: the wall thickness, only seen when the ceiling is lifted off
  const rim = new THREE.Group();
  cabin.add(rim);
  const radd = (w, h, d, x, y, z) => {
    const m = mk(box(w, h, d), steelDark);
    m.position.set(x, y, z);
    m.userData.noShadow = true;
    rim.add(m);
  };
  radd(0.6, 0.4, 2 * CZ + 1.2, -CX - 0.3, CH + 0.2, -0.3);
  radd(0.6, 0.4, 2 * CZ + 1.2, CX + 0.3, CH + 0.2, -0.3);
  radd(2 * CX + 1.2, 0.4, 0.6, 0, CH + 0.2, ZW - 0.3);
  radd(2 * CX + 1.2, 0.4, 0.6, 0, CH + 0.2, CZ + 0.3);

  // ---- cabin floor (planar reflection) and the lobby floor
  const cabFloorCv = terrazzoCanvas(24, 24, 40, 3);
  const cabFloor = mk(planeXZ(-CX, CX, -CZ, CZ, 0.02), mat({ floor: {}, double: true }));
  cabFloor.material.floor = { cx: 0, cz: 0, r0: 80, r1: 100, color: [1, 1, 1], alpha: 1, reflect: 0.5, shadow: 0.7, uvScale: 1, ...mipsOf(cabFloorCv, 40) };
  cabin.add(cabFloor);
  const lobFloorCv = terrazzoCanvas(32, 32, 30, 7);
  const flLobby = mk(planeXZ(-LOBBY.x, LOBBY.x, LOBBY.z1, ZW, 0), mat({ floor: {}, double: true }));
  flLobby.material.floor = { cx: 0, cz: -28, r0: 80, r1: 100, color: [1.25, 1.22, 1.16], alpha: 1, reflect: 0.45, shadow: 0.6, uvScale: 1, ...mipsOf(lobFloorCv, 30) };
  lobby.add(flLobby);

  // ---- lobby: stone walls, a window wall, the outer face of the lift
  const LX = LOBBY.x;
  const LZ0 = LOBBY.z0;
  const LZ1 = LOBBY.z1;
  const LH = LOBBY.h;
  ladd(mk(q4([-LX, 0, LZ0], [-LX, 0, LZ1], [-LX, LH, LZ1], [-LX, LH, LZ0], [1, 0, 0], [0, 0, 1, 1]), stone), { noShadow: true });
  ladd(mk(q4([LX, 0, LZ1], [LX, 0, LZ0], [LX, LH, LZ0], [LX, LH, LZ1], [-1, 0, 0], [0, 0, 1, 1]), stone), { noShadow: true });
  const far = (x0, x1, y0, y1, m = stoneNarrow) => ladd(mk(q4([x0, y0, LZ1], [x1, y0, LZ1], [x1, y1, LZ1], [x0, y1, LZ1], [0, 0, 1]), m), { noShadow: true });
  far(-LX, -12, 0, LH);
  far(12, LX, 0, LH);
  far(-12, 12, 0, 3);
  far(-12, 12, 29, LH);
  // outer face of the door wall (seen from the lobby)
  const outer = (x0, x1, y0, y1) => ladd(mk(q4([x1, y0, LZ0], [x0, y0, LZ0], [x0, y1, LZ0], [x1, y1, LZ0], [0, 0, -1]), stoneNarrow), { noShadow: true });
  outer(-LX, -DW - 0.5, 0, LH);
  outer(DW + 0.5, LX, 0, LH);
  outer(-DW - 0.5, DW + 0.5, DH + 0.5, LH);
  for (const sx of [-1, 1]) {
    const j = ladd(mk(box(0.5, DH + 0.5, 0.16), steelPol));
    j.position.set(sx * (DW + 0.25), (DH + 0.5) / 2, LZ0 - 0.06);
  }
  const jh = ladd(mk(box(2 * DW + 1, 0.5, 0.16), steelPol));
  jh.position.set(0, DH + 0.25, LZ0 - 0.06);
  // window: glass, mullions, a sill
  const pane = ladd(mk(q4([-12, 3, LZ1 + 0.05], [12, 3, LZ1 + 0.05], [12, 29, LZ1 + 0.05], [-12, 29, LZ1 + 0.05], [0, 0, 1]), glassM), { noShadow: true });
  pane.userData.shadow = 0.1;
  for (const x of [-12, -6, 0, 6, 12]) {
    const m = ladd(mk(box(0.34, 26.4, 0.5), bronze), { noShadow: true });
    m.position.set(x, 16, LZ1 + 0.2);
  }
  for (const y of [3, 16, 29]) {
    const m = ladd(mk(box(24.4, 0.34, 0.5), bronze), { noShadow: true });
    m.position.set(0, y, LZ1 + 0.2);
  }
  // lobby ceiling with a warm light slot
  ladd(mk(q4([-LX, LH, LZ1], [LX, LH, LZ1], [LX, LH, LZ0], [-LX, LH, LZ0], [0, -1, 0]), mat({ color: lin('#d8d2c6'), rough: 0.9, env: 0.05 })), { noShadow: true });
  ladd(mk(q4([-2.2, LH - 0.05, -40], [2.2, LH - 0.05, -40], [2.2, LH - 0.05, -18], [-2.2, LH - 0.05, -18], [0, -1, 0]), mat({ color: [0, 0, 0], emissive: [2.4, 2.0, 1.5], unlit: true })), { noShadow: true });
  // a bench by the left wall
  const wood = mat({ color: lin('#5a4636'), rough: 0.55, env: 0.2, bump: { k: 160, a: 0.06, axis: 'x' } });
  const seat = ladd(mk(box(3.4, 0.5, 12), wood));
  seat.position.set(-LX + 2.2, 6.6, -28);
  for (const z of [-33, -23]) {
    const leg = ladd(mk(box(3.0, 6.3, 0.3), bronze));
    leg.position.set(-LX + 2.2, 3.15, z);
  }
  // call button plate and floor indicator on the lobby side
  const callPlate = ladd(mk(box(1.3, 2.8, 0.12), steelPol), { noShadow: true });
  callPlate.position.set(8.2, 16.5, LZ0 - 0.06);
  const callBtn = ladd(mk(cyl(0.34, 0.14, 20), mat({ color: lin('#b9bdc2'), rough: 0.25, metal: 1, env: 0.8 })), { noShadow: true });
  callBtn.position.set(8.2, 16.5, LZ0 - 0.16);

  // ---- outside: sky, a few buildings and the cell tower
  const sky = mk(q4([-900, -260, -900], [900, -260, -900], [900, 760, -900], [-900, 760, -900], [0, 0, 1]), mat({ tex: tex(skyCanvas()), unlit: true, double: true }));
  sky.userData.noShadow = true;
  sky.userData.noReflect = true;
  outside.add(sky);
  {
    const rnd = seeded(77);
    const bases = ['#7c8691', '#8d8a84', '#6d7783', '#9a948a', '#5f6975'];
    const B = [
      [-150, -330, 70, 150],
      [-95, -240, 50, 96],
      [-60, -420, 80, 190],
      [-28, -300, 44, 120],
      [62, -360, 60, 170],
      [110, -250, 54, 104],
      [160, -400, 90, 210],
      [-210, -480, 110, 230],
      [230, -520, 120, 200],
      [8, -560, 90, 150],
    ];
    for (const [x, z, w, h] of B) {
      const m = mk(box(w, h, w * 0.8), mat({ tex: tex(facadeCanvas((rnd() * 1e6) | 0, bases[(rnd() * bases.length) | 0])), rough: 0.7, env: 0.1 }));
      m.position.set(x, h / 2 - 20, z);
      m.userData.noShadow = true;
      m.userData.noReflect = true;
      outside.add(m);
    }
    // the ground plane of the street
    const ground = mk(planeXZ(-900, 900, -900, LZ1 - 0.5, -20), mat({ color: lin('#3b3f45'), rough: 0.9, env: 0.05 }));
    ground.userData.noShadow = true;
    ground.userData.noReflect = true;
    outside.add(ground);
  }
  const towerFar = buildTower(TOWER_FAR.h, { bays: 12 });
  towerFar.position.set(TOWER_FAR.x, -20, TOWER_FAR.z);
  towerFar.traverse((o) => {
    o.userData.noShadow = true;
    o.userData.noReflect = true;
  });
  outside.add(towerFar);

  // ---- stage zones
  const stageFloor = (x0, x1, z0, z1, cx, cz, r0, r1, reflect = 0.22) => {
    const wU = Math.max(x1 - x0, z1 - z0);
    const px = Math.min(28, Math.round(1400 / wU));
    const c = stageCanvas(wU, wU, px);
    const m = mk(planeXZ(x0, x1, z0, z1, 0), mat({ floor: {}, double: true }));
    m.material.floor = { cx, cz, r0, r1, color: [1.15, 1.15, 1.18], alpha: 1, reflect, shadow: 0.62, uvScale: 1, ...mipsOf(c, px) };
    m.visible = false;
    root.add(m);
    return m;
  };
  const flCut = stageFloor(-74, 50, -62, 62, -12, 0, 50, 66);
  const flDio = stageFloor(DX - 44, DX + 44, -44, 44, DX, 0, 30, 43);
  const flMicro = stageFloor(MX - 34, MX + 34, -34, 34, MX, 2, 24, 33);
  const towerCut = buildTower(TOWER_CUT.h, { bays: 8 });
  towerCut.position.set(TOWER_CUT.x, 0, 0);
  const slabsCut = buildSlabs();
  slabsCut.position.set(SLAB_CUT - 10.4, 0, 0);
  const cage = buildCage(CX + 0.2, CZ + 0.2, CH + 0.4, { r: 0.036 });
  const booster = buildBooster();
  booster.position.set(5.5, CH + 0.4, ZW - 0.3);
  const cab = buildCable({ r: 0.11, n: 44, color: '#1a1c20' });
  cab.userData.setPath([
    [10.55, 25.4, -9.7],
    [10.55, 33.3, -9.7],
    [10.35, 34.7, -10.3],
    [9.5, 35.05, -11.5],
    [7.8, 35.05, -12.3],
    [4, 35.05, -12.3],
    [-2, 35.05, -12.3],
    [-8.4, 35.05, -12.3],
  ]);
  const jbox = rslab(2.4, 1.5, 1.3, 0.16, mat({ color: lin('#2a2d32'), rough: 0.45, metal: 0.6, env: 0.4 }), 0.05);
  jbox.position.set(-9.5, 35.2, -12.3);
  cabin.add(towerCut, slabsCut, cage, booster, cab, jbox);
  towerCut.visible = slabsCut.visible = booster.visible = cab.visible = jbox.visible = false;
  // diorama: tower, three wall samples, nothing else
  const towerDio = buildTower(TOWER_DIO.h, { bays: 8 });
  towerDio.position.set(TOWER_DIO.x, 0, -1.5);
  const slabsDio = buildSlabs();
  slabsDio.position.set(DX - 5.4, 0, -1);
  dio.add(towerDio, slabsDio);
  // microwave on a counter
  const counterTop = mk(box(30, 1, 15), mat({ color: lin('#2a2c30'), rough: 0.3, env: 0.4, coat: 0.6, coatRough: 0.08 }));
  counterTop.position.set(MX, 0.5, 0);
  const counterBody = mk(box(29, 12, 14), mat({ color: lin('#1c1e22'), rough: 0.6, env: 0.15 }));
  counterBody.position.set(MX, -6.5, -0.4);
  const mw = buildMicrowave();
  mw.position.set(MX - 0.5, 1, 0);
  micro.add(counterTop, counterBody, mw);
  for (const o of [counterTop, counterBody]) o.userData.noShadow = true;

  // ---- wave fronts (shared by every zone)
  const waves = makeWaves(root, 64, 48);

  // ---- phone
  const M = buildPhone();
  root.add(M);
  // the antenna: a copper strip along the top edge with a coax down to the modem
  const ant = new THREE.Group();
  const cu = mat({ color: lin('#c9803f'), rough: 0.32, metal: 0.95, env: 0.85, emissive: [0, 0, 0] });
  // the strip lies between the mid plate and the display panel: hidden until the display is ghosted
  const AZ = 0.044;
  const strip = mk(box(DIM.w * 0.66, 0.06, 0.006), cu);
  strip.position.set(0.02, DIM.h / 2 - 0.17, AZ);
  const stub = mk(box(0.06, 0.26, 0.006), cu);
  stub.position.set(DIM.w * 0.33 - 0.03, DIM.h / 2 - 0.3, AZ);
  const coax = mk(box(0.022, DIM.h / 2 - 0.17 - AT.modem[1], 0.006), cu);
  coax.position.set(AT.modem[0] + 0.06, (DIM.h / 2 - 0.17 + AT.modem[1]) / 2, AZ);
  const modemM = mat({ color: lin('#1b1e24'), rough: 0.4, metal: 0.6, env: 0.5, emissive: [0, 0, 0] });
  const modem = mk(box(0.26, 0.18, 0.008), modemM);
  modem.position.set(AT.modem[0], AT.modem[1], AZ);
  ant.add(strip, stub, coax, modem);
  for (const m of ant.children) m.userData.noShadow = true;
  M.add(ant);
  const reset = (o) => {
    o.position.set(0, 0, 0);
    o.rotation.order = 'YXZ';
    o.rotation.set(0, 0, 0);
    o.scale.setScalar(1);
  };
  const screenKey = new Map();
  let uiPhase = 0;
  /** Draw the status screen from the state o (see drawUI); only redraws when a value changes. */
  const ui = (o = {}) => {
    const q = (v, s = 0.05) => Math.round((v ?? 0) / s) * s;
    const key = [q(o.bars, 0.1), o.dbm == null ? 'n' : Math.round(o.dbm), o.status || '', q(o.battery, 0.02), q(o.wifi, 0.1), q(o.searching, 0.1), o.net || '', o.card || '', o.cardSub || '', q(o.low, 0.1), q(o.phase, 0.02), q(o.call, 0.1)].join('|');
    if (screenKey.get(M) === key) return;
    screenKey.set(M, key);
    M.userData.setScreen((g, w, h) => drawUI(g, w, h, o));
  };
  /** Put the phone at pos with its screen towards the camera (or any target). */
  const hold = (ph, pos, target, o = {}) => {
    ph.position.set(pos[0], pos[1], pos[2]);
    K.face(ph, target, o);
  };
  const antGlow = (k) => {
    cu.emissive = [1.6 * k, 0.9 * k, 0.3 * k];
    modemM.emissive = [0.25 * k, 0.7 * k, 1.1 * k];
  };
  const begin = () => {
    reset(M);
    M.userData.explode(0);
    M.userData.xray(0);
    screenKey.set(M, null);
    M.visible = true;
    antGlow(0);
    door(1);
    cop(0, 0);
    cage.visible = false;
    booster.visible = false;
    cab.visible = false;
    jbox.visible = false;
    cage.material.alpha = 0;
    waves.set([]);
    cutSlabs(0);
    dioSlabs(0);
  };

  // ---- lighting per zone
  const r3d = K.r3d;
  const sb = (o) => o;
  const LIGHTS = {
    cabin: { key: { dir: [0.1, 0.95, 0.3], col: [0.95, 0.92, 0.86] }, fill: { dir: [0.55, 0.3, 0.78], col: [0.2, 0.23, 0.28] }, rim: { dir: [0, 0.22, -0.97], col: [0.9, 0.72, 0.5] }, sky: [0.17, 0.18, 0.2], gnd: [0.05, 0.05, 0.055] },
    lobby: { key: { dir: [-0.25, 0.8, -0.55], col: [1.15, 1.05, 0.9] }, fill: { dir: [0.6, 0.3, 0.74], col: [0.26, 0.27, 0.3] }, rim: { dir: [0.3, 0.2, -0.93], col: [0.8, 0.75, 0.66] }, sky: [0.24, 0.24, 0.25], gnd: [0.07, 0.065, 0.06] },
    cut: { key: { dir: [-0.35, 0.86, 0.36], col: [1.15, 1.08, 0.98] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.24, 0.28, 0.36] }, rim: { dir: [0.4, 0.4, -0.82], col: [0.7, 0.74, 0.86] }, sky: [0.16, 0.17, 0.2], gnd: [0.045, 0.045, 0.05] },
    dio: { key: { dir: [-0.35, 0.86, 0.36], col: [1.15, 1.08, 0.98] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.24, 0.28, 0.36] }, rim: { dir: [0.4, 0.4, -0.82], col: [0.7, 0.74, 0.86] }, sky: [0.16, 0.17, 0.2], gnd: [0.045, 0.045, 0.05] },
    micro: { key: { dir: [-0.3, 0.86, 0.4], col: [1.1, 1.04, 0.96] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.24, 0.27, 0.33] }, rim: { dir: [0.4, 0.4, -0.82], col: [0.7, 0.74, 0.86] }, sky: [0.16, 0.17, 0.2], gnd: [0.045, 0.045, 0.05] },
  };
  const stageBoxes = (x) => [
    sb({ n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [1.5, 1.46, 1.4] }),
    sb({ n: [1, 0, 0], c: [x - 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.5, 1.2, 0.9] }),
    sb({ n: [-1, 0, 0], c: [x + 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.8, 1.0, 1.3] }),
    sb({ n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 1, 0], ha: 30, hb: 20, col: [0.24, 0.26, 0.3] }),
  ];
  const cabinBoxes = (k) => [
    sb({ n: [0, -1, 0], c: [-5, CH - 0.1, 0], a: [1, 0, 0], b: [0, 0, 1], ha: 1.3, hb: 9.5, col: [3.0, 2.9, 2.7] }),
    sb({ n: [0, -1, 0], c: [5, CH - 0.1, 0], a: [1, 0, 0], b: [0, 0, 1], ha: 1.3, hb: 9.5, col: [3.0, 2.9, 2.7] }),
    sb({ n: [0, 0, 1], c: [0, 17, ZW - 1.4], a: [1, 0, 0], b: [0, 1, 0], ha: 6, hb: 15, col: [1.7 * k, 1.4 * k, 1.0 * k] }),
    sb({ n: [0, 0, -1], c: [0, 16, 34], a: [1, 0, 0], b: [0, 1, 0], ha: 18, hb: 14, col: [0.22, 0.24, 0.28] }),
  ];
  const lobbyBoxes = [
    sb({ n: [0, 0, 1], c: [0, 17, LZ1], a: [1, 0, 0], b: [0, 1, 0], ha: 12, hb: 13, col: [1.7, 1.6, 1.45] }),
    sb({ n: [0, -1, 0], c: [0, LH - 0.1, -29], a: [1, 0, 0], b: [0, 0, 1], ha: 2.2, hb: 11, col: [2.6, 2.2, 1.7] }),
    sb({ n: [0, 0, -1], c: [0, 16, 20], a: [1, 0, 0], b: [0, 1, 0], ha: 18, hb: 14, col: [0.3, 0.3, 0.32] }),
  ];
  let Z = '';
  /** Switch the stage: 'cabin' | 'lobby' | 'cut' | 'dio' | 'micro'. */
  const zone = (name) => {
    if (name === Z) return;
    Z = name;
    const lob = name === 'cabin' || name === 'lobby';
    lobby.visible = lob;
    outside.visible = lob;
    cabin.visible = name !== 'dio' && name !== 'micro';
    ceil.visible = name !== 'cut';
    cabBack.visible = name === 'lobby';
    rim.visible = name === 'cut';
    towerCut.visible = name === 'cut';
    slabsCut.visible = false;
    dio.visible = name === 'dio';
    micro.visible = name === 'micro';
    flLobby.visible = lob;
    flCut.visible = name === 'cut';
    flDio.visible = name === 'dio';
    flMicro.visible = name === 'micro';
    r3d.lights(LIGHTS[name]);
  };
  /** Wall samples in the cut zone: k = 0..1 rise of the concrete wall; all = glass and brick stand too. */
  const cutSlabs = (k, all = false) => {
    slabsCut.visible = k > 0.001 || all;
    const p = slabsCut.userData.parts;
    const H = slabsCut.userData.H;
    p[0].visible = all;
    p[1].visible = all;
    p[2].visible = true;
    const kk = Math.max(0.001, clamp01(k));
    p[2].scale.y = kk;
    p[2].position.y = (H * kk) / 2;
  };
  /** Wall samples of the diorama: k = 0..1, glass first, then brick, then concrete. */
  const dioSlabs = (k) => {
    slabsDio.visible = k > 0.001;
    const p = slabsDio.userData.parts;
    const H = slabsDio.userData.H;
    [0, 0.25, 0.5].forEach((d, i) => {
      const kk = Math.max(0.001, clamp01((k - d) / 0.5));
      p[i].scale.y = kk;
      if (i > 0) p[i].position.y = (H * kk) / 2;
    });
  };

  // ---- light and air
  const SPOT_LOBBY = { pos: [0, 25, -36], dir: norm([0, -0.22, 1]), cos0: 0.95, cos1: 0.84, col: [2.4, 1.95, 1.35], range: 70 };
  const SPOT_STAGE = { pos: [-8, 70, 30], dir: norm([0.1, -1, -0.4]), cos0: 0.9, cos1: 0.72, col: [1.0, 0.96, 0.9], range: 140 };
  const DUST = Array.from({ length: 46 }, (_, i) => {
    const r = seeded(900 + i * 7);
    return { x: (r() - 0.5) * 16, y: 3 + r() * 26, z: -11 + r() * 16, sp: 0.1 + r() * 0.25, ph: r() * TAU, r: 0.03 + r() * 0.05 };
  });
  /**
   * Render options for draw3d in the current zone. o: door (0..1), dust (0..1), shaft (0..1), haze.
   */
  const fx = (t, o = {}) => {
    const k = clamp01(o.door ?? 1);
    if (Z === 'cabin' || Z === 'lobby') {
      const lob = Z === 'lobby';
      r3d.softboxes = lob ? lobbyBoxes : cabinBoxes(k);
      r3d.rimK = lob ? 0.4 : 0.3 + 0.5 * k;
      const sprites = [];
      const dust = o.dust ?? 0;
      if (dust > 0.01)
        for (const d of DUST) {
          const f = (t * d.sp + d.ph / TAU) % 1;
          sprites.push({ p: [d.x + Math.sin(t * 0.4 + d.ph) * 0.6, d.y + f * 2.2, d.z + Math.cos(t * 0.3 + d.ph) * 0.6], r: d.r, col: [1.0, 0.9, 0.72], a: 0.5 * dust * Math.sin(Math.PI * f) * k, add: true });
        }
      return {
        sprites,
        // no spot lights in the cabin: the lobby lamp grazes the side walls and its shadow map
        // leaves a moire on them; the warm light of the gap comes from a softbox behind the doors
        fog: { color: [0.6, 0.63, 0.66], density: (lob ? 0.00035 : 0.0012) * (o.haze ?? 1), height: 0, falloff: 0.02 },
        spots: null,
        vol: null,
        sm: null,
      };
    }
    const x = Z === 'dio' ? DX : Z === 'micro' ? MX : -12;
    r3d.softboxes = stageBoxes(x);
    r3d.rimK = 0.5;
    return { sprites: [], fog: null, spots: null, vol: null, sm: null };
  };

  begin();
  zone('cabin');
  return {
    root, cabin, lobby, outside, dio, micro, M, ant, DIM, AT, SCREEN_PX, waves, mw, towerCut, towerDio, slabsCut, slabsDio, cage, booster, cab, buttons, emg, floorBtn, copBezel, ind, doorL, doorR, SPOT_LOBBY, SPOT_STAGE,
    begin, zone, door, cop, indicator, ui, hold, antGlow, cutSlabs, dioSlabs, fx, arcRuns, LIGHTS, jbox, cabBack, get Z() { return Z; },
  };
}
