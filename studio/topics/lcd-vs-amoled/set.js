// set.js — the display showroom of "Layar LCD vs AMOLED: Apa Bedanya dan Mana yang Cocok?":
// a black slate table in front of a slatted wall, lit by an LED strip at the wall's foot in the
// chapter colour and by soft studio lights. Six zones along x (40 units apart): the two phones of the
// hook, the exploded LCD, the magnified pixel wall, the two phones in use, the shop table and the
// summary. Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, box, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { TAU, mk, cv, seeded, q4, planeXZ, merged, M4, mipsOf } from './geo.js';
import { buildStand, seatPhone, buildLcdStack, buildPixelWall, buildEye, buildCoins, buildSun } from './stage.js';

export const ZONES = { hook: 0, lcd: 40, amoled: 80, use: 120, pick: 160, sum: 200 };
export const WALL_Z = -7;
/** Colour code of the two screens, used by every chapter. */
export const LCD = '#7cc6fe';
export const AMOLED = '#ff8a5c';
/** Half the distance between the two phones. */
export const PAIR_X = 1.12;
/** The walls are washed by the chapter colour. */
const ACC = { hook: '#f2c14e', lcd: '#7cc6fe', amoled: '#ff8a5c', use: '#7fd1a8', pick: '#b79cf2', sum: '#e6dfd0' };
const FONT = 'Inter';

// ------------------------------------------------------------------ textures
function slateCanvas(wU, hU, px, seed) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(seed);
  return cv(W, H, (g) => {
    g.fillStyle = '#15171b';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 220; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = (3 + rnd() * 9) * px;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const a = 0.025 + rnd() * 0.035;
      gr.addColorStop(0, rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.8})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 70000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.015 + rnd() * 0.045})`;
      g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
    }
  });
}

// ------------------------------------------------------------------ pictures
/**
 * The test picture: a night skyline over water. Large true-black areas, a moon and a few saturated
 * lights, so that the black level of a screen is easy to judge.
 */
export function drawScene(g, w, h) {
  const rnd = seeded(7);
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  const mx = w * 0.7;
  const my = h * 0.17;
  const gl = g.createRadialGradient(mx, my, 0, mx, my, w * 0.44);
  gl.addColorStop(0, 'rgba(255,238,186,0.5)');
  gl.addColorStop(0.22, 'rgba(255,214,140,0.16)');
  gl.addColorStop(1, 'rgba(255,214,140,0)');
  g.fillStyle = gl;
  g.fillRect(0, 0, w, h * 0.5);
  g.fillStyle = '#fff6d2';
  g.beginPath();
  g.arc(mx, my, w * 0.095, 0, TAU);
  g.fill();
  for (let i = 0; i < 46; i++) {
    g.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.6})`;
    const s = 1 + rnd() * 2;
    g.fillRect(rnd() * w, rnd() * h * 0.4, s, s);
  }
  const base = h * 0.66;
  let x = -w * 0.04;
  const lights = [];
  while (x < w) {
    const bw = w * (0.09 + rnd() * 0.1);
    const bh = h * (0.12 + rnd() * 0.24);
    g.fillStyle = ['#060a13', '#090f1d', '#0b1322'][Math.floor(rnd() * 3)];
    g.fillRect(x, base - bh, bw, bh);
    const cw = Math.max(4, w * 0.017);
    const ch = Math.max(5, h * 0.011);
    for (let wy = base - bh + ch; wy < base - ch; wy += ch * 2.1)
      for (let wx = x + cw; wx < x + bw - cw * 1.5; wx += cw * 1.9) {
        const r = rnd();
        if (r > 0.6) {
          g.fillStyle = r > 0.93 ? '#7fe3ff' : r > 0.8 ? '#ff9e5e' : '#ffd98a';
          g.fillRect(wx, wy, cw, ch);
          if (wy > base - bh * 0.5) lights.push([wx + cw / 2, g.fillStyle]);
        }
      }
    x += bw + w * 0.012;
  }
  const wg = g.createLinearGradient(0, base, 0, h);
  wg.addColorStop(0, '#04070f');
  wg.addColorStop(1, '#000');
  g.fillStyle = wg;
  g.fillRect(0, base, w, h - base);
  // reflections on the water
  for (const [lx] of lights) {
    const gr = g.createLinearGradient(0, base, 0, base + h * 0.2);
    gr.addColorStop(0, 'rgba(255,200,120,0.5)');
    gr.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = gr;
    g.fillRect(lx - w * 0.008, base + 2, w * 0.016, h * 0.2);
  }
  const rg = g.createLinearGradient(0, base, 0, base + h * 0.26);
  rg.addColorStop(0, 'rgba(255,236,186,0.4)');
  rg.addColorStop(1, 'rgba(255,236,186,0)');
  g.fillStyle = rg;
  g.fillRect(mx - w * 0.05, base + 2, w * 0.1, h * 0.26);
}
/** The same picture for the pixel wall (cols x rows tiles): one tile per light. */
export function drawSceneLow(g, cols, rows, o = {}) {
  const base = Math.round(rows * 0.64);
  const mx = o.moon ?? 8;
  const B = [
    [0, 4],
    [1, 6],
    [2, 3],
    [3, 7],
    [4, 5],
    [5, 8],
    [6, 4],
    [7, 6],
    [8, 5],
    [9, 7],
    [10, 4],
    [11, 6],
  ];
  const WIN = [
    [0, 1, 0],
    [1, 2, 1],
    [1, 4, 0],
    [3, 1, 2],
    [3, 3, 0],
    [3, 5, 1],
    [4, 2, 0],
    [5, 0, 1],
    [5, 2, 0],
    [5, 4, 2],
    [5, 6, 0],
    [7, 2, 1],
    [7, 4, 0],
    [8, 1, 2],
    [9, 2, 0],
    [9, 4, 1],
    [9, 5, 0],
    [11, 1, 0],
    [11, 3, 2],
    [2, 1, 1],
    [6, 2, 0],
    [10, 2, 1],
  ];
  if (o.ghost !== undefined) {
    // a uniform grey test screen: the pixels that were lit for a long time have aged and are dimmer,
    // the ones that stayed dark are still bright: the picture is still there
    g.fillStyle = '#84848a';
    g.fillRect(0, 0, cols, rows);
    const k = o.ghost;
    for (const [i, hgt] of B) {
      g.fillStyle = `rgba(0,0,0,${0.4 * k})`;
      g.fillRect(i, base - hgt, 1, hgt);
    }
    g.fillStyle = `rgba(0,0,0,${0.3 * k})`;
    g.fillRect(mx - 1, 3, 4, 4);
    g.fillStyle = `rgba(0,0,0,${0.9 * k})`;
    g.fillRect(mx, 4, 2, 2);
    for (const [i, j] of WIN) {
      g.fillStyle = `rgba(0,0,0,${0.85 * k})`;
      g.fillRect(i, base - 1 - j, 1, 1);
    }
    for (const [i, , c] of WIN) {
      if ((i * 7 + c) % 3) continue;
      g.fillStyle = `rgba(0,0,0,${0.55 * k})`;
      g.fillRect(i, base + 1 + (i % 2), 1, 2);
    }
    return;
  }
  g.fillStyle = '#000';
  g.fillRect(0, 0, cols, rows);
  const vivid = o.vivid ? 1 : 0;
  // moon with a faint halo
  g.fillStyle = vivid ? '#5a4c26' : '#2a2618';
  g.fillRect(mx - 1, 3, 4, 4);
  g.fillStyle = '#fff2c0';
  g.fillRect(mx, 4, 2, 2);
  const body = vivid ? ['#1c3066', '#26407e', '#182858'] : ['#0e1730', '#121d3c', '#152244'];
  B.forEach(([i, hgt], k) => {
    g.fillStyle = body[k % 3];
    g.fillRect(i, base - hgt, 1, hgt);
  });
  const win = WIN;
  const wc = vivid ? ['#ffe08a', '#ff8a4a', '#6fe0ff'] : ['#ffd98a', '#ff9e5e', '#7fe3ff'];
  for (const [i, j, c] of win) {
    g.fillStyle = wc[c];
    g.fillRect(i, base - 1 - j, 1, 1);
  }
  // water: dark, with a few reflections
  g.fillStyle = vivid ? '#12224c' : '#081022';
  g.fillRect(0, base, cols, rows - base);
  for (const [i, , c] of win) {
    if ((i * 7 + c) % 3) continue;
    g.fillStyle = vivid ? ['#806a30', '#804020', '#306878'][c] : ['#6a5a34', '#6a3c24', '#305868'][c];
    g.fillRect(i, base + 1 + (i % 2), 1, 2);
  }
  g.fillStyle = vivid ? '#6a6040' : '#3a3626';
  g.fillRect(mx, base + 1, 2, 3);
  g.fillRect(mx, base + 5, 2, 1);
}

function statusBar(g, w, dark, clock = '21.14') {
  const c = dark ? 'rgba(255,255,255,0.92)' : 'rgba(12,14,18,0.92)';
  g.fillStyle = c;
  g.font = `700 22px ${FONT}`;
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(clock, 28, 38);
  g.strokeStyle = c;
  g.lineWidth = 2.5;
  rr(g, w - 78, 27, 44, 22, 6);
  g.stroke();
  g.fillRect(w - 74, 31, 30, 14);
  g.fillRect(w - 31, 33, 4, 10);
  g.fillStyle = '#000';
  g.beginPath();
  g.arc(w / 2, 32, 8, 0, TAU);
  g.fill();
}
const APPS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#a855f7', '#ec4899', '#14b8a6', '#f97316'];
function home(g, w, h, dark) {
  g.fillStyle = dark ? '#08090c' : '#f4f5f7';
  g.fillRect(0, 0, w, h);
  statusBar(g, w, dark);
  g.fillStyle = dark ? '#ffffff' : '#101216';
  g.font = `800 84px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('21.14', w / 2, h * 0.2);
  g.fillStyle = dark ? '#8b93a1' : '#5d6470';
  g.font = `600 22px ${FONT}`;
  g.fillText('Senin, 3 Desember', w / 2, h * 0.2 + 48);
  for (let i = 0; i < 8; i++) {
    const x = 40 + (i % 4) * 76;
    const y = h * 0.36 + Math.floor(i / 4) * 92;
    g.fillStyle = dark ? '#16181d' : '#ffffff';
    rr(g, x - 6, y - 6, 60, 60, 16);
    g.fill();
    g.fillStyle = APPS[i];
    rr(g, x, y, 48, 48, 13);
    g.fill();
  }
  for (let i = 0; i < 3; i++) {
    const y = h * 0.63 + i * 70;
    g.fillStyle = dark ? '#14161b' : '#ffffff';
    rr(g, 24, y, w - 48, 56, 14);
    g.fill();
    g.fillStyle = APPS[(i * 3 + 1) % 8];
    rr(g, 36, y + 12, 32, 32, 9);
    g.fill();
    g.fillStyle = dark ? '#2a2e36' : '#d5d9e0';
    rr(g, 82, y + 14, 150 - i * 22, 10, 5);
    g.fill();
    rr(g, 82, y + 32, 96, 8, 4);
    g.fill();
  }
}
/**
 * Screen of a phone (360 x 776) or the LCD model (360 x 594). o.mode: photo (the night skyline),
 * black, dark / white (home screen in dark or light mode), read (a page of a book), film, game,
 * static (clock widget and navigation bar: the picture that stays), sun (a bright beach), off.
 * o.lift: how far the blacks are lifted towards grey (an LCD never switches its backlight off),
 * o.gain: overall brightness, o.clock: time shown in the status bar.
 */
export function drawUI(g, w, h, o = {}) {
  if (o.off) {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
    return;
  }
  const mode = o.mode || 'photo';
  if (mode === 'photo') drawScene(g, w, h);
  else if (mode === 'black') {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
  } else if (mode === 'dark') home(g, w, h, true);
  else if (mode === 'white') home(g, w, h, false);
  else if (mode === 'read') {
    g.fillStyle = '#f3ecd9';
    g.fillRect(0, 0, w, h);
    statusBar(g, w, false);
    g.fillStyle = '#2b2620';
    g.font = `800 30px ${FONT}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('Bab 3', 28, 112);
    g.fillStyle = '#c4b99f';
    g.fillRect(28, 134, w - 56, 2);
    const n = Math.floor((h - 200) / 30);
    for (let i = 0; i < n; i++) {
      const lw = (w - 56) * (i % 7 === 6 ? 0.55 : 0.9 + ((i * 37) % 10) / 110);
      g.fillStyle = '#5b5346';
      rr(g, 28, 166 + i * 30, lw, 9, 4);
      g.fill();
    }
  } else if (mode === 'film') {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    const y0 = h * 0.2;
    const y1 = h * 0.8;
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, '#1b1140');
    gr.addColorStop(0.45, '#b0305a');
    gr.addColorStop(0.72, '#ff8a3c');
    gr.addColorStop(1, '#ffd36b');
    g.fillStyle = gr;
    g.fillRect(0, y0, w, y1 - y0);
    g.fillStyle = '#fff3c4';
    g.beginPath();
    g.arc(w * 0.5, y0 + (y1 - y0) * 0.66, w * 0.13, 0, TAU);
    g.fill();
    g.fillStyle = '#150a22';
    g.beginPath();
    g.moveTo(0, y1);
    g.lineTo(0, y0 + (y1 - y0) * 0.72);
    g.lineTo(w * 0.22, y0 + (y1 - y0) * 0.5);
    g.lineTo(w * 0.42, y0 + (y1 - y0) * 0.74);
    g.lineTo(w * 0.66, y0 + (y1 - y0) * 0.56);
    g.lineTo(w, y0 + (y1 - y0) * 0.8);
    g.lineTo(w, y1);
    g.closePath();
    g.fill();
  } else if (mode === 'game') {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#2a6df4');
    sky.addColorStop(0.7, '#7fd4ff');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    statusBar(g, w, true);
    g.fillStyle = '#ffffff';
    g.font = `900 34px ${FONT}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('SKOR 12.480', 28, 104);
    g.fillStyle = '#ffd23f';
    for (const [cx, cy] of [
      [0.2, 0.3],
      [0.42, 0.24],
      [0.64, 0.3],
      [0.84, 0.24],
    ]) {
      g.beginPath();
      g.arc(w * cx, h * cy, 17, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#1fa65a';
    rr(g, 30, h * 0.52, 150, 26, 8);
    g.fill();
    rr(g, 200, h * 0.62, 130, 26, 8);
    g.fill();
    g.fillStyle = '#14804a';
    g.fillRect(0, h * 0.8, w, h * 0.2);
    // the hero: a little robot
    g.fillStyle = '#ff5d73';
    rr(g, w * 0.5 - 38, h * 0.62 - 76, 76, 76, 18);
    g.fill();
    g.fillStyle = '#fff';
    g.fillRect(w * 0.5 - 22, h * 0.62 - 56, 16, 16);
    g.fillRect(w * 0.5 + 6, h * 0.62 - 56, 16, 16);
  } else if (mode === 'static') {
    g.fillStyle = '#0a0c10';
    g.fillRect(0, 0, w, h);
    statusBar(g, w, true, o.clock || '21.14');
    g.fillStyle = '#161922';
    rr(g, 24, 92, w - 48, 124, 20);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = `800 62px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(o.clock || '21.14', w / 2, 150);
    g.fillStyle = '#8b93a1';
    g.font = `600 20px ${FONT}`;
    g.fillText('Senin, 3 Desember', w / 2, 192);
    const py = 240;
    const ph = h - 240 - 128;
    g.save();
    g.beginPath();
    g.rect(24, py, w - 48, ph);
    g.clip();
    g.translate(24, py);
    drawScene(g, w - 48, ph);
    g.restore();
    g.fillStyle = '#161922';
    rr(g, 24, h - 112, w - 48, 72, 22);
    g.fill();
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i === 0 ? '#ffffff' : '#59606d';
      g.beginPath();
      g.arc(w / 2 + (i - 1) * 92, h - 76, 15, 0, TAU);
      g.fill();
    }
  } else if (mode === 'sun') {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.6);
    sky.addColorStop(0, '#3fa9ff');
    sky.addColorStop(1, '#d8f1ff');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    statusBar(g, w, true);
    g.fillStyle = '#fffbe0';
    g.beginPath();
    g.arc(w * 0.72, h * 0.2, 46, 0, TAU);
    g.fill();
    g.fillStyle = '#1b86c9';
    g.fillRect(0, h * 0.56, w, h * 0.14);
    g.fillStyle = '#f4dba2';
    g.fillRect(0, h * 0.7, w, h * 0.3);
    g.fillStyle = '#e9c987';
    g.beginPath();
    g.ellipse(w * 0.4, h * 0.8, 120, 22, 0, 0, TAU);
    g.fill();
  }
  if (o.crack) {
    // a cracked screen: one long crack with three branches
    g.lineJoin = 'round';
    g.lineCap = 'round';
    const crack = (pts, lw, a) => {
      g.strokeStyle = `rgba(0,0,0,${a * 0.5})`;
      g.lineWidth = lw + 3;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)));
      g.stroke();
      g.strokeStyle = `rgba(255,255,255,${a})`;
      g.lineWidth = lw;
      g.stroke();
    };
    crack([[0.9, 0], [0.74, 0.13], [0.8, 0.25], [0.58, 0.38], [0.63, 0.52], [0.4, 0.66], [0.44, 0.8]], 2.6, 0.92);
    crack([[0.8, 0.25], [0.97, 0.33]], 1.8, 0.85);
    crack([[0.58, 0.38], [0.34, 0.33], [0.14, 0.42]], 1.8, 0.85);
    crack([[0.63, 0.52], [0.84, 0.62]], 1.8, 0.85);
  }
  if (o.lift) {
    g.globalCompositeOperation = 'lighten';
    g.fillStyle = `rgba(34,36,41,${o.lift})`;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
  }
  if (o.gain !== undefined && o.gain < 1) {
    g.fillStyle = `rgba(0,0,0,${1 - o.gain})`;
    g.fillRect(0, 0, w, h);
  }
}

// ------------------------------------------------------------------ the set
export function buildSet(K) {
  const root = new THREE.Group();
  const Z = {};
  for (const [name, x] of Object.entries(ZONES)) {
    Z[name] = new THREE.Group();
    Z[name].position.x = x;
    Z[name].visible = false;
    root.add(Z[name]);
  }

  // ---- table, slatted wall, LED strip: one of each per zone
  const fm = mipsOf(slateCanvas(56, 56, 24, 11), 24);
  const slatGeo = (() => {
    const list = [];
    for (let i = -54; i <= 54; i++) list.push([box(0.36, 18, 0.14), M4(i * 0.52, 9, -0.07)]);
    return merged(list);
  })();
  const slatM = mat({ color: lin('#3a322c'), rough: 0.6, env: 0.14, bump: { k: 240, a: 0.05, axis: 'y' } });
  const backM = mat({ color: lin('#040507'), rough: 0.9, env: 0.02 });
  const backGeo = q4([-28, 0, -0.16], [28, 0, -0.16], [28, 18, -0.16], [-28, 18, -0.16], [0, 0, 1]);
  const floors = {};
  const strips = {};
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x - 28, x + 28, -12, 44, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 8, r0: 36, r1: 52, color: [1.0, 0.98, 0.95], alpha: 1, reflect: 0.2, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const wall = mk(slatGeo, slatM);
    wall.position.set(x, 0, WALL_Z);
    const back = mk(backGeo, backM);
    back.position.set(x, 0, WALL_Z);
    const strip = mk(box(56, 0.07, 0.08), mat({ color: lin(ACC[name]), emissive: lin(ACC[name]).map((v) => v * 1.5), rough: 0.6, env: 0 }));
    strip.position.set(x, 0.045, WALL_Z + 0.24);
    strip.userData.noShadow = true;
    wall.visible = back.visible = strip.visible = false;
    root.add(wall, back, strip);
    floors[name].userData = { wall, back };
    strips[name] = strip;
  }

  // ---- the two phones on their stands
  const pair = (zone, dx) => {
    const a = new THREE.Group();
    const b = new THREE.Group();
    const sa = buildStand({ glow: LCD });
    const sb = buildStand({ glow: AMOLED });
    const pa = buildPhone();
    const pb = buildPhone();
    seatPhone(pa, sa);
    seatPhone(pb, sb);
    a.add(sa, pa);
    b.add(sb, pb);
    a.position.x = -dx;
    b.position.x = dx;
    zone.add(a, b);
    return { a, b, phoneA: pa, phoneB: pb };
  };
  const hook = pair(Z.hook, PAIR_X);
  hook.a.rotation.y = 0.17;
  hook.b.rotation.y = -0.17;

  // ---- the exploded LCD and the eye that sees it
  const stack = buildLcdStack();
  const eye = buildEye();
  Z.lcd.add(stack, eye);

  // ---- the magnified pixel wall, with an LCD beside it for the thickness comparison
  const wall = buildPixelWall();
  wall.position.set(-0.6, 0, 0);
  const stackB = buildLcdStack();
  stackB.position.set(1.95, 0, 0.1);
  Z.amoled.add(wall, stackB);

  // ---- in use: the two phones, two stacks of coins, the sun
  const use = pair(Z.use, 1.3);
  const coinsA = buildCoins(5);
  coinsA.position.set(-0.33, 0, 0.32);
  const coinsB = buildCoins(7);
  coinsB.position.set(0.33, 0, 0.32);
  const sun = buildSun();
  sun.position.set(-0.2, 2.3, -5.2);
  const eyeU = buildEye();
  Z.use.add(coinsA, coinsB, sun, eyeU);

  // ---- the shop table and the summary
  const pick = pair(Z.pick, PAIR_X);
  pick.a.rotation.y = 0.1;
  pick.b.rotation.y = -0.1;
  const coinsC = buildCoins(3);
  coinsC.position.set(0, 0, 0.5);
  const eyeP = buildEye();
  Z.pick.add(coinsC, eyeP);
  const sum = pair(Z.sum, PAIR_X);
  const coinsSA = buildCoins(5);
  coinsSA.position.set(-0.33, 0, 0.32);
  const coinsSB = buildCoins(7);
  coinsSB.position.set(0.33, 0, 0.32);
  Z.sum.add(coinsSA, coinsSB);

  // ---- lighting: a dim, neutral studio; the wall is washed from below by the chapter colour
  const r3d = K.r3d;
  const BASE = { key: [0.82, 0.86, 0.98], fill: [0.22, 0.25, 0.32], rim: [0.6, 0.66, 0.84], sky: [0.13, 0.14, 0.18], gnd: [0.035, 0.035, 0.04] };
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [0.9, 0.95, 1.1] },
    { n: [1, 0, 0], c: [x - 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.2, 0.95, 0.7] },
    { n: [-1, 0, 0], c: [x + 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.6, 0.8, 1.1] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 1, 0], ha: 30, hb: 20, col: [0.16, 0.18, 0.22] },
  ];
  let cur = '';
  let sunK = 0;
  let dimK = 0;
  /** Lights follow the room: sunK adds a strong warm key (outdoors), dimK switches the room lights down. */
  const apply = () => {
    const k = (1 + sunK * 1.5) * (1 - dimK * 0.88);
    const warm = sunK * 0.22;
    const tint = (c) => c.map((v, i) => v * k * (i === 2 ? 1 - warm : 1 + warm * 0.4));
    r3d.lights({ key: { dir: [-0.3, 0.86, 0.4], col: tint(BASE.key) }, fill: { dir: [0.7, 0.3, 0.64], col: tint(BASE.fill) }, rim: { dir: [0.35, 0.4, -0.85], col: tint(BASE.rim) }, sky: tint(BASE.sky), gnd: tint(BASE.gnd) });
    r3d.softboxes = boxes(ZONES[cur] || 0).map((b) => ({ ...b, col: b.col.map((v) => v * k) }));
    r3d.rimK = 0.5;
    const f = floors[cur];
    if (f) f.material.floor.color = tint([1.0, 0.98, 0.95]);
    strips[cur].material.emissive = lin(ACC[cur]).map((v) => v * 1.5 * (1 - dimK * 0.75));
    sun.visible = cur === 'use' && sunK > 0.01;
    sun.scale.setScalar(Math.max(0.001, sunK));
  };
  /** Switch the stage: one of ZONES. */
  const zone = (name) => {
    if (name === cur) return;
    cur = name;
    for (const k of Object.keys(ZONES)) {
      const on = k === name;
      Z[k].visible = on;
      floors[k].visible = on;
      floors[k].userData.wall.visible = floors[k].userData.back.visible = on;
      strips[k].visible = on;
    }
    apply();
  };
  /** A rig camera written in the zone's own frame (x = 0 at its centre), moved to the current zone. */
  const cam = (c) => {
    const zx = ZONES[cur] || 0;
    return { ...c, pos: [c.pos[0] + zx, c.pos[1], c.pos[2]], target: [c.target[0] + zx, c.target[1], c.target[2]] };
  };
  /** Zone-local world point -> canvas pixel (camera of the last draw3d). */
  const pt = (x, y, z) => K.P(x + (ZONES[cur] || 0), y, z);

  const UP = [0, 0.995, -0.1];
  /** Render options for draw3d: the wall wash as a spot, o.sprites = 3D particles (zone-local points). */
  const fx = (t, o = {}) => {
    apply();
    const zx = ZONES[cur] || 0;
    const acc = lin(ACC[cur] || '#ffffff');
    return {
      sprites: (o.sprites || []).map((s) => ({ ...s, p: [s.p[0] + zx, s.p[1], s.p[2]] })),
      spots: [{ pos: [zx, 0.3, WALL_Z + 0.75], dir: UP, cos0: Math.cos(0.66), cos1: Math.cos(1.05), col: acc.map((v) => v * 5.5 * (1 - dimK * 0.5)), range: 5.5 }],
      vol: null,
      sm: { center: [zx, 1, 0], half: 12 },
      fog: null,
    };
  };

  // ---- screens
  const uiKey = new Map();
  /** Screen of a phone (see drawUI); only redraws when the options change. */
  const ui = (ph, o) => {
    const key = JSON.stringify(o);
    if (uiKey.get(ph) === key) return;
    uiKey.set(ph, key);
    ph.userData.setScreen((g, w, h) => drawUI(g, w, h, o));
  };
  let stackKey = '';
  let stackBKey = '';
  /** Picture on the front glass of an LCD model. */
  const stackUi = (st, o) => {
    const key = JSON.stringify(o);
    if (st === stack ? key === stackKey : key === stackBKey) return;
    if (st === stack) stackKey = key;
    else stackBKey = key;
    st.userData.setImage((g, w, h) => drawUI(g, w, h, o));
  };

  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    uiKey.clear();
    stackKey = stackBKey = '';
    sunK = 0;
    dimK = 0;
    for (const st of [stack, stackB]) {
      st.userData.set(0);
      st.userData.setLight(0);
      st.userData.setImage(null);
    }
    eye.visible = false;
    eyeU.visible = false;
    eyeP.visible = false;
    wall.userData.set('off', null);
    for (const c of [coinsA, coinsB, coinsC, coinsSA, coinsSB]) c.userData.drop(0);
    apply();
  };
  begin();

  return {
    root, Z, DIM, SCREEN_PX, LCD, AMOLED, PAIR_X,
    hook, stack, eye, wall, stackB, use, coinsA, coinsB, sun, eyeU, pick, coinsC, eyeP, sum, coinsSA, coinsSB,
    ui, stackUi, begin, zone, fx, cam, pt,
    set sun(v) { sunK = v; },
    get sun() { return sunK; },
    set dim(v) { dimK = v; },
    get dim() { return dimK; },
    get zoneName() { return cur; },
  };
}
