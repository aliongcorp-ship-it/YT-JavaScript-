// set.js — the night service bench of "HP Tidak Bisa Dicas? Ini 6 Penyebab dan Cara Mengatasinya":
// a charcoal worktop in front of a pegboard wall with a few tools, lit by one warm desk lamp.
// Seven zones along x (40 units apart): the charging set-up, the cable bench, the enlarged port, the
// power sources, the software bench, the battery bench and the summary still life.
// Units: the phone is 2.52 long. Everything is built here; no image files.
import { THREE, box, cyl, mat, tex, lin } from '../../web/engine/pro3d.js';
import { rr } from '../../web/engine/gfx.js';
import { buildPhone, buildCell, DIM, SCREEN_PX } from './models.js';
import { buildCable } from './props.js';
import { TAU, mk, cv, seeded, q4, planeXZ, merged, M4, mipsOf } from './geo.js';
import { buildCradle, seatPhone, portOf, buildAdapter, buildStrip, buildBank, buildLaptop, buildCord, buildFray, buildBigPlug, buildPortModel, buildPick, buildNeedle, buildCase, buildToken, buildSign, buildLamp, rubber, steel } from './stage.js';

export const ZONES = { hook: 0, cable: 40, port: 80, power: 120, soft: 160, batt: 200, sum: 240 };
export const WALL_Z = -7;
/** Where the app tokens float behind the phone in the software chapter (zone-local). */
export const TOKPOS = [
  [-1.25, 1.7, -0.6],
  [-1.2, 2.6, -0.7],
  [-0.8, 3.35, -0.8],
  [0.8, 3.35, -0.8],
  [1.2, 2.6, -0.7],
  [1.25, 1.7, -0.6],
];
/** The six props of the summary still life: [x, y of the label point, z]. */
export const SUMPOS = [
  [-1.8, 0.45, 1.3],
  [-0.2, 0.95, 1.5],
  [1.5, 0.75, 1.4],
  [-1.9, 0.55, -2.2],
  [0.2, 3.35, -2.0],
  [2.1, 1.45, -2.0],
];

// ------------------------------------------------------------------ textures
function benchCanvas(wU, hU, px, seed) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(seed);
  return cv(W, H, (g) => {
    g.fillStyle = '#1b1e23';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const r = (2 + rnd() * 6) * px;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const a = 0.03 + rnd() * 0.04;
      gr.addColorStop(0, rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a * 1.6})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 60000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.02 + rnd() * 0.05})`;
      g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
    }
    g.lineCap = 'round';
    for (let i = 0; i < 90; i++) {
      const x = rnd() * W;
      const y = rnd() * H;
      const a = rnd() * TAU;
      const l = (0.5 + rnd() * 3) * px;
      g.strokeStyle = `rgba(255,255,255,${0.02 + rnd() * 0.04})`;
      g.lineWidth = 0.8 + rnd();
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  });
}
function pegCanvas(wU, hU, px) {
  const W = Math.round(wU * px);
  const H = Math.round(hU * px);
  const rnd = seeded(5);
  return cv(W, H, (g) => {
    g.fillStyle = '#252c31';
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) {
      g.fillStyle = `rgba(${rnd() > 0.5 ? '255,255,255' : '0,0,0'},${0.015 + rnd() * 0.035})`;
      g.fillRect(rnd() * W, rnd() * H, 2, 2);
    }
    const st = px;
    for (let y = st / 2; y < H; y += st)
      for (let x = st / 2; x < W; x += st) {
        g.fillStyle = '#0b0d10';
        g.beginPath();
        g.arc(x, y, px * 0.085, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.05)';
        g.beginPath();
        g.arc(x, y + px * 0.03, px * 0.085, 0.1, Math.PI - 0.1);
        g.fill();
      }
  });
}

// ------------------------------------------------------------------ phone screen
const wrap = (g, str, maxW) => {
  const out = [];
  let line = '';
  for (const wd of String(str).split(' ')) {
    const t = line ? line + ' ' + wd : wd;
    if (g.measureText(t).width > maxW && line) {
      out.push(line);
      line = wd;
    } else line = t;
  }
  if (line) out.push(line);
  return out;
};
/**
 * Screen of a phone. o.mode: battery (big battery, pct, optional bolt / cross, title, sub), apps
 * (list of running apps), frozen (stuck spinner), restart, hot (charging paused), health. o.off = black.
 */
function drawUI(g, w, h, o = {}) {
  if (o.off) {
    g.fillStyle = '#020203';
    g.fillRect(0, 0, w, h);
    return;
  }
  const acc = o.accent || '#e9b44c';
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#141a22');
  bg.addColorStop(1, '#07090c');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  const glow = o.glow || acc;
  const gl = g.createRadialGradient(w * 0.5, 260, 0, w * 0.5, 260, 330);
  gl.addColorStop(0, glow + '44');
  gl.addColorStop(1, glow + '00');
  g.fillStyle = gl;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.92)';
  g.font = '700 22px Inter';
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('21.14', 28, 38);
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.lineWidth = 2.5;
  rr(g, w - 78, 27, 44, 22, 6);
  g.stroke();
  const pct = o.pct ?? 12;
  g.fillStyle = pct < 20 ? '#ef4444' : '#ffffff';
  g.fillRect(w - 74, 31, Math.max(3, (30 * pct) / 100), 14);
  g.fillRect(w - 31, 33, 4, 10);
  g.fillStyle = '#000';
  g.beginPath();
  g.arc(w / 2, 32, 8, 0, TAU);
  g.fill();
  const cx = w / 2;
  const mode = o.mode || 'battery';
  if (mode === 'battery') {
    const bw = 196;
    const bh = 100;
    const bx = cx - bw / 2;
    const by = 150;
    g.lineWidth = 8;
    g.strokeStyle = 'rgba(255,255,255,0.92)';
    rr(g, bx, by, bw, bh, 22);
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.92)';
    rr(g, bx + bw + 5, by + bh / 2 - 17, 12, 34, 5);
    g.fill();
    const k = Math.max(0.05, Math.min(1, pct / 100));
    g.fillStyle = o.batt || '#ef4444';
    rr(g, bx + 15, by + 15, (bw - 30) * k, bh - 30, 10);
    g.fill();
    if (o.bolt) {
      g.fillStyle = o.bolt === true ? '#ffffff' : o.bolt;
      g.beginPath();
      g.moveTo(cx + 14, by - 22);
      g.lineTo(cx - 34, by + bh / 2 + 8);
      g.lineTo(cx - 4, by + bh / 2 + 8);
      g.lineTo(cx - 16, by + bh + 22);
      g.lineTo(cx + 34, by + bh / 2 - 10);
      g.lineTo(cx + 4, by + bh / 2 - 10);
      g.closePath();
      g.fill();
    }
    if (o.cross) {
      g.strokeStyle = '#ef4444';
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(cx - 124, by - 12);
      g.lineTo(cx + 124, by + bh + 12);
      g.moveTo(cx + 124, by - 12);
      g.lineTo(cx - 124, by + bh + 12);
      g.stroke();
    }
    g.fillStyle = '#fff';
    g.font = '900 108px Inter';
    g.textAlign = 'center';
    g.fillText(pct + '%', cx, by + bh + 104);
    const lines = o.title ? wrap(g, o.title, w - 56) : [];
    g.fillStyle = o.titleColor || acc;
    g.font = '800 30px Inter';
    lines.forEach((ln, i) => g.fillText(ln, cx, by + bh + 196 + i * 40));
    if (o.sub) {
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.font = '700 21px JBMono';
      g.fillText(o.sub, cx, by + bh + 196 + lines.length * 40 + 4);
    }
  } else if (mode === 'apps') {
    g.fillStyle = '#fff';
    g.font = '900 34px Inter';
    g.textAlign = 'left';
    g.fillText('Aplikasi latar', 28, 120);
    g.fillStyle = acc;
    g.font = '800 22px JBMono';
    g.fillText(o.sub || '9 AKTIF', 28, 162);
    (o.rows || []).forEach(([name, col], i) => {
      const y = 216 + i * 62;
      g.fillStyle = 'rgba(255,255,255,0.07)';
      rr(g, 22, y - 26, w - 44, 52, 13);
      g.fill();
      g.fillStyle = col;
      rr(g, 34, y - 18, 36, 36, 9);
      g.fill();
      g.fillStyle = '#fff';
      g.font = '700 22px Inter';
      g.textAlign = 'left';
      g.fillText(name, 84, y + 1);
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.font = '700 18px JBMono';
      g.textAlign = 'right';
      g.fillText('AKTIF', w - 38, y + 1);
    });
  } else if (mode === 'frozen' || mode === 'restart') {
    const y = 330;
    g.lineWidth = 12;
    g.lineCap = 'round';
    if (mode === 'frozen') {
      g.strokeStyle = 'rgba(255,255,255,0.16)';
      g.beginPath();
      g.arc(cx, y, 64, 0, TAU);
      g.stroke();
      g.strokeStyle = acc;
      g.beginPath();
      g.arc(cx, y, 64, (o.spin || 0) * TAU, (o.spin || 0) * TAU + 1.9);
      g.stroke();
    }
    g.fillStyle = '#fff';
    g.font = '800 30px Inter';
    g.textAlign = 'center';
    if (mode === 'frozen') {
      g.fillText('Charger tidak', cx, 450);
      g.fillText('dikenali', cx, 490);
      g.fillStyle = 'rgba(255,255,255,0.5)';
      g.font = '700 21px JBMono';
      g.fillText('SISTEM MACET', cx, 560);
    } else {
      g.fillText('Memulai ulang…', cx, 450);
      g.fillStyle = acc;
      rr(g, cx - 44, 540, 88, 88, 22);
      g.fill();
      g.fillStyle = '#0d1014';
      g.font = '900 40px Inter';
      g.fillText('JS', cx, 586);
    }
  } else if (mode === 'hot') {
    g.strokeStyle = '#f08a5d';
    g.lineWidth = 14;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, 150);
    g.lineTo(cx, 300);
    g.stroke();
    g.fillStyle = '#f08a5d';
    g.beginPath();
    g.arc(cx, 326, 34, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.font = '800 30px Inter';
    g.textAlign = 'center';
    g.fillText('Pengisian dijeda', cx, 430);
    g.fillStyle = '#f08a5d';
    g.font = '800 26px Inter';
    g.fillText('Suhu terlalu tinggi', cx, 474);
    g.fillStyle = 'rgba(255,255,255,0.5)';
    g.font = '700 20px JBMono';
    g.fillText('TUNGGU HINGGA DINGIN', cx, 540);
  } else if (mode === 'health') {
    const hp = o.health ?? 78;
    g.fillStyle = acc;
    g.font = '800 22px JBMono';
    g.textAlign = 'left';
    g.fillText('KESEHATAN BATERAI', 28, 120);
    g.fillStyle = '#fff';
    g.font = '900 120px Inter';
    g.textAlign = 'center';
    g.fillText(hp + '%', cx, 290);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    rr(g, 40, 380, w - 80, 26, 13);
    g.fill();
    g.fillStyle = hp >= 95 ? '#7fd1a8' : '#e9b44c';
    rr(g, 40, 380, ((w - 80) * hp) / 100, 26, 13);
    g.fill();
    if (o.sub) {
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.font = '700 21px JBMono';
      g.fillText(o.sub, cx, 460);
    }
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

  // ---- worktop, pegboard wall, tools and lamp, one of each per zone
  const fm = mipsOf(benchCanvas(56, 56, 24, 11), 24);
  // no mip chain here: the engine's mip path ignores the texture colour, and the wall is only ever magnified
  const wallM = mat({ tex: tex(pegCanvas(56, 18, 40)), rough: 0.9, env: 0.03 });
  const poolT = tex(
    cv(256, 256, (g) => {
      const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, 'rgba(255,166,78,0.24)');
      gr.addColorStop(0.3, 'rgba(255,156,70,0.17)');
      gr.addColorStop(0.62, 'rgba(255,148,64,0.06)');
      gr.addColorStop(1, 'rgba(255,140,60,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 256);
    }),
  );
  // the desk lamp stands behind the set, right of centre, and throws a warm pool between phone and strip
  const LAMP = [1.9, 0, -3.6];
  const HEAD = [LAMP[0] - 0.4, 2.6, LAMP[2] + 0.7];
  const AIM = [0.7, 0, -0.5];
  const tools = (x) => {
    const g = new THREE.Group();
    const z = WALL_Z + 0.16;
    const rail = mk(box(4.6, 0.09, 0.12), rubber('#2c3138'));
    rail.position.set(x + 2.6, 4.9, z);
    g.add(rail);
    ['#8a4b3a', '#3f6b57', '#b08a3a', '#49607d'].forEach((c, i) => {
      const hx = x + 1.2 + i * 0.62;
      const handle = mk(cyl(0.11, 0.62, 14), mat({ color: lin(c), rough: 0.55, env: 0.2 }));
      handle.rotation.x = -Math.PI / 2;
      handle.position.set(hx, 4.45, z);
      const shaft = mk(cyl(0.03, 0.95, 8), steel());
      shaft.rotation.x = -Math.PI / 2;
      shaft.position.set(hx, 3.7, z);
      g.add(handle, shaft);
    });
    const ruler = mk(box(0.32, 2.3, 0.02), steel('#9aa0aa'));
    ruler.position.set(x + 4.1, 3.7, z);
    g.add(ruler);
    return g;
  };
  const floors = {};
  const lamps = {};
  for (const [name, x] of Object.entries(ZONES)) {
    const f = mk(planeXZ(x - 28, x + 28, -12, 44, 0), mat({ floor: {}, double: true }));
    f.material.floor = { cx: x, cz: 8, r0: 36, r1: 52, color: [1.0, 0.98, 0.95], alpha: 1, reflect: 0.14, shadow: 0.6, uvScale: 1, ...fm };
    f.visible = false;
    root.add(f);
    floors[name] = f;
    const W = 56;
    const H = 18;
    const wall = mk(q4([x - W / 2, 0, WALL_Z], [x + W / 2, 0, WALL_Z], [x + W / 2, H, WALL_Z], [x - W / 2, H, WALL_Z], [0, 0, 1]), wallM);
    const tool = tools(x);
    wall.visible = tool.visible = false;
    root.add(wall, tool);
    floors[name].userData = { wall, tool };
    const lamp = buildLamp();
    lamp.position.set(x + LAMP[0], 0, LAMP[2]);
    lamp.visible = false;
    root.add(lamp);
    lamps[name] = lamp;
    // the bench shader knows only the key light: the lamp's pool is a warm decal laid on the worktop
    const pool = mk(planeXZ(AIM[0] - 4.2, AIM[0] + 4.2, AIM[2] - 4.2, AIM[2] + 4.2, 0.012), mat({ unlit: true, tex: poolT, texAlpha: true, rough: 1, env: 0 }));
    pool.position.x = x;
    pool.visible = false;
    pool.userData.noShadow = true;
    root.add(pool);
    floors[name].userData.pool = pool;
  }

  // ---- hook: the charging set-up that does not charge
  const cradleH = buildCradle();
  const PH = buildPhone();
  seatPhone(PH, cradleH);
  const stripH = buildStrip();
  stripH.position.set(1.75, 0, -1.5);
  const adH = buildAdapter({ watt: '30 W', dark: true });
  adH.rotation.z = Math.PI / 2;
  adH.position.set(1.75 + stripH.userData.socket(1) + adH.userData.h / 2, stripH.userData.H + adH.userData.w / 2, -1.5);
  const cabH = buildCable();
  const P0 = portOf(cradleH);
  // the plug (0.34 long, tip to 0.29) ends 0.05 inside the port: the cable stops 0.34 before it
  const plugPts = (p) => [
    [0, p[1] - 0.62 * P0.d[1], p[2] - 0.62 * P0.d[2]],
    [0, p[1] - 0.34 * P0.d[1], p[2] - 0.34 * P0.d[2]],
  ];
  cabH.userData.setPath([[2.09, 1.5, -1.5], [2.06, 1.86, -1.45], [1.55, 1.72, -0.9], [1.25, 0.5, -0.1], [1.05, 0.05, 0.8], [0.6, 0.045, 1.25], [0.2, 0.07, 0.88], ...plugPts(P0.p)]);
  Z.hook.add(cradleH, PH, stripH, adH, cabH);

  // ---- cable bench: a damaged cable in front, a good one on the phone, two adapters
  const cabA = buildCable();
  cabA.userData.setPath([
    [-1.9, 0.045, 2.3],
    [-0.6, 0.045, 2.9],
    [0.6, 0.045, 2.6],
    [1.3, 0.05, 2.9],
    [1.6, 0.06, 3.1],
  ]);
  // the break sits a hand's width behind the plug of the damaged cable
  const fray = buildFray();
  {
    const fp = cabA.userData.point(0.9);
    const fq = cabA.userData.point(0.87);
    fray.position.set(fp[0], 0.05, fp[2]);
    fray.rotation.y = Math.atan2(fp[0] - fq[0], fp[2] - fq[2]);
  }
  const ad5 = buildAdapter({ watt: '5 W' });
  ad5.position.set(-1.2, 0, -0.3);
  const ad30 = buildAdapter({ watt: '30 W', dark: true });
  ad30.position.set(-0.2, 0, -2.2);
  const PC = buildPhone();
  PC.rotation.set(-Math.PI / 2, 0, 0);
  PC.position.set(1.5, DIM.d / 2 + 0.006, -1.6);
  const cabB = buildCable({ color: '#d8d4ca' });
  cabB.userData.setPath([
    [-0.75, 0.32, -0.3],
    [-0.3, 0.33, -0.28],
    [0.1, 0.08, 0.35],
    [0.8, 0.045, 0.7],
    [1.35, 0.06, 0.6],
    [1.5, 0.075, 0.4],
    [1.5, 0.075, 0.0],
  ]);
  Z.cable.add(cabA, fray, ad5, ad30, PC, cabB);

  // ---- enlarged port (3x): the bar, the plug on its cord, a toothpick and a needle
  const model = buildPortModel();
  model.position.set(0, 0.45, 0.6);
  const plug = buildBigPlug();
  plug.rotation.y = Math.PI;
  const cord = buildCord(0.11, 34, '#737986');
  const pick = buildPick();
  pick.scale.setScalar(0.6);
  const needle = buildNeedle();
  needle.scale.setScalar(1.25);
  Z.port.add(model, plug, cord, pick, needle);

  // ---- power sources: the strip with its adapter, the phone, a power bank, a laptop
  const stripP = buildStrip();
  stripP.position.set(-0.9, 0, 0.3);
  const adP = buildAdapter({ watt: '30 W', dark: true });
  const PP = buildPhone();
  PP.rotation.set(-Math.PI / 2, 0, 0);
  PP.position.set(2.6, DIM.d / 2 + 0.006, 0.9);
  const cabP = buildCable();
  const bank = buildBank();
  bank.position.set(-2.3, 0, -1.5);
  bank.rotation.y = 0.35;
  const laptop = buildLaptop();
  laptop.position.set(1.5, 0, -2.7);
  laptop.rotation.y = -0.3;
  const lapCab = buildCable({ color: '#d8d4ca' });
  lapCab.userData.setPath([
    [-0.23, 0.06, -2.62],
    [-0.5, 0.06, -2.5],
    [-0.8, 0.05, -1.9],
    [-0.4, 0.045, -1.2],
    [0.4, 0.045, -1.0],
    [1.0, 0.05, -1.2],
  ]);
  Z.power.add(stripP, adP, PP, cabP, bank, laptop, lapCab);
  let adLift = -1;
  let adSock = -1;
  /** Seat the adapter on the strip: lift = how far it sits out of the socket, tilt in radians, sock = socket (may be fractional while it travels). */
  const seatAdapter = (lift = 0, tilt = 0, sock = 1) => {
    if (lift === adLift && tilt === adP.rotation.x && sock === adSock) return;
    adLift = lift;
    adSock = sock;
    const ADPX = -0.9 + stripP.userData.socket(sock) + adP.userData.h / 2;
    adP.rotation.set(tilt, 0, Math.PI / 2);
    adP.position.set(ADPX, stripP.userData.H + adP.userData.w / 2 + lift, 0.3);
    const top = stripP.userData.H + adP.userData.w + lift;
    cabP.userData.setPath([[ADPX, top, 0.3], [ADPX + 0.05, top + 0.35, 0.35], [ADPX + 0.7, top + 0.2, 1.2], [1.4, 0.4, 2.1], [2.1, 0.06, 3.0], [2.55, 0.07, 3.05], [2.6, 0.075, 2.8], [2.6, 0.075, 2.47]]);
  };

  // ---- software bench: the phone in its case, the cable, six app tokens behind it
  const cradleS = buildCradle();
  const PS = buildPhone();
  seatPhone(PS, cradleS);
  const caseS = buildCase('#5f7fa3');
  PS.add(caseS);
  const adS = buildAdapter({ watt: '30 W', dark: true });
  adS.position.set(2.7, 0, -2.0);
  const cabS = buildCable();
  cabS.userData.setPath([[3.25, 0.37, -2.0], [3.6, 0.38, -1.9], [3.5, 0.1, -1.0], [2.3, 0.045, 0.2], [1.2, 0.045, 1.1], [0.5, 0.05, 1.1], [0.12, 0.09, 0.7], ...plugPts(P0.p)]);
  const TOK = [
    ['chat', '#3b6ea8'],
    ['video', '#a8483f'],
    ['music', '#a8823a'],
    ['map', '#3f8a62'],
    ['game', '#6f5aa8'],
    ['mail', '#3f8a96'],
  ];
  const tokens = TOK.map(([k, c]) => {
    const t = buildToken(k, c);
    Z.soft.add(t);
    return t;
  });
  Z.soft.add(cradleS, PS, adS, cabS);

  // ---- battery bench: the phone face down, a new cell, the service sign
  const PB = buildPhone();
  PB.rotation.set(Math.PI / 2, 0, 0);
  PB.position.set(-0.3, DIM.d / 2 + 0.006, 0.4);
  const cellN = buildCell();
  cellN.rotation.y = Math.PI;
  cellN.position.set(0, -0.34, 0.028 - 0.03);
  PB.userData.P.battery.add(cellN);
  const sign = buildSign();
  sign.position.set(2.5, 0, -1.6);
  sign.rotation.y = -0.3;
  Z.batt.add(PB, sign);

  // ---- summary: six props in two rows (cable, adapter, port / socket, restart, service)
  const coil = buildCable({ color: '#d8d4ca', n: 72 });
  const cp = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * TAU * 1.55 - 0.6;
    const r = 0.62 - i * 0.007;
    cp.push([-1.8 + Math.cos(a) * r, 0.045 + i * 0.004, 1.3 + Math.sin(a) * r * 0.9]);
  }
  cp.push([-1.15, 0.06, 1.7], [-0.9, 0.06, 1.95]);
  coil.userData.setPath(cp);
  const adM = buildAdapter({ watt: '30 W', dark: true });
  adM.position.set(-0.2, 0, 1.5);
  const modelM = buildPortModel();
  modelM.scale.setScalar(0.5);
  modelM.position.set(1.5, 0.22, 1.4);
  const stripM = buildStrip();
  stripM.scale.setScalar(0.7);
  stripM.position.set(-1.9, 0, -2.2);
  const cradleM = buildCradle();
  const PM = buildPhone();
  seatPhone(PM, cradleM);
  const gM = new THREE.Group();
  gM.add(cradleM, PM);
  gM.position.set(0.2, 0, -2.0);
  const signM = buildSign();
  signM.scale.setScalar(0.85);
  signM.position.set(2.1, 0, -2.0);
  signM.rotation.y = -0.25;
  Z.sum.add(coil, adM, modelM, stripM, gM, signM);

  // ---- lighting: a cool, dim studio and one warm desk lamp per zone
  const r3d = K.r3d;
  const LIGHTS = { key: { dir: [-0.3, 0.86, 0.4], col: [0.62, 0.66, 0.76] }, fill: { dir: [0.7, 0.3, 0.64], col: [0.16, 0.19, 0.25] }, rim: { dir: [0.35, 0.4, -0.85], col: [0.5, 0.56, 0.72] }, sky: [0.1, 0.11, 0.14], gnd: [0.03, 0.03, 0.035] };
  const boxes = (x) => [
    { n: [0, -1, 0], c: [x, 60, 12], a: [1, 0, 0], b: [0, 0, 1], ha: 30, hb: 26, col: [0.9, 0.95, 1.1] },
    { n: [1, 0, 0], c: [x - 70, 22, 0], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [1.2, 0.95, 0.7] },
    { n: [-1, 0, 0], c: [x + 62, 22, 8], a: [0, 1, 0], b: [0, 0, 1], ha: 12, hb: 22, col: [0.6, 0.8, 1.1] },
    { n: [0, 0, -1], c: [x, 16, 80], a: [1, 0, 0], b: [0, 1, 0], ha: 30, hb: 20, col: [0.16, 0.18, 0.22] },
  ];
  // haze of the lamp cone (stills may override it with HAZE=0 to judge the bare lighting)
  const HAZE = (typeof process !== 'undefined' && process.env.HAZE) || '0.02';
  const dl = Math.hypot(AIM[0] - HEAD[0], AIM[1] - HEAD[1], AIM[2] - HEAD[2]);
  const SDIR = [(AIM[0] - HEAD[0]) / dl, (AIM[1] - HEAD[1]) / dl, (AIM[2] - HEAD[2]) / dl];
  let cur = '';
  /** Switch the stage: one of ZONES. */
  const zone = (name) => {
    if (name === cur) return;
    cur = name;
    for (const k of Object.keys(ZONES)) {
      Z[k].visible = k === name;
      floors[k].visible = k === name;
      const u = floors[k].userData;
      u.wall.visible = u.tool.visible = u.pool.visible = k === name;
      lamps[k].visible = k === name;
    }
    lamps[name].userData.aim([ZONES[name] + AIM[0], AIM[1], AIM[2]]);
    r3d.lights(LIGHTS);
    r3d.softboxes = boxes(ZONES[name]);
    r3d.rimK = 0.5;
  };
  /** A rig camera written in the zone's own frame (x = 0 at its centre), moved to the current zone. */
  const cam = (c) => {
    const zx = ZONES[cur] || 0;
    return { ...c, pos: [c.pos[0] + zx, c.pos[1], c.pos[2]], target: [c.target[0] + zx, c.target[1], c.target[2]] };
  };
  /** Zone-local world point -> canvas pixel (camera of the last draw3d). */
  const pt = (x, y, z) => K.P(x + (ZONES[cur] || 0), y, z);
  /** Render options for draw3d: the lamp as a spot with a volumetric cone, o.sprites = 3D particles. */
  const fx = (t, o = {}) => {
    const zx = ZONES[cur] || 0;
    return {
      sprites: o.sprites || [],
      spots: [{ pos: [zx + HEAD[0] + SDIR[0] * 0.5, HEAD[1] + SDIR[1] * 0.5, HEAD[2] + SDIR[2] * 0.5], dir: SDIR, cos0: 0.9135, cos1: 0.788, col: [2.2, 1.65, 1.0], range: 9 }],
      vol: o.vol === false ? null : { density: HAZE, anisotropy: 0.35, time: t, noise: 0.3, steps: 12, maxDist: 13 },
      sm: { center: [zx, 1, 0], half: 12 },
      fog: null,
    };
  };

  // ---- phone screens
  const uiKey = new Map();
  /** Screen of a phone (see drawUI); only redraws when the options change. */
  const ui = (ph, o) => {
    const key = JSON.stringify(o);
    if (uiKey.get(ph) === key) return;
    uiKey.set(ph, key);
    ph.userData.setScreen((g, w, h) => drawUI(g, w, h, o));
  };

  /** Put everything back to its rest state; every shot then sets what it shows. */
  const begin = () => {
    zone('hook');
    for (const p of [PH, PC, PP, PS, PB, PM]) {
      p.userData.explode(0);
      p.userData.xray(0);
      p.userData.swell(0, 0);
      p.userData.liftBack(0);
      const L = p.userData.L;
      L.back.visible = L.graph.visible = L.vc.visible = true;
      L.back.rotation.set(0, 0, 0);
      p.userData.P.battery.position.z = -0.03;
      p.userData.P.pull.scale.y = 0.2;
      p.userData.P.cell.visible = true;
    }
    uiKey.clear();
    caseS.visible = true;
    caseS.position.set(0, 0, 0);
    caseS.rotation.set(0, 0, 0);
    cellN.visible = false;
    sign.visible = false;
    fray.visible = true;
    fray.scale.setScalar(1.7);
    plug.visible = pick.visible = needle.visible = cord.visible = true;
    model.userData.lumps.forEach((l, i) => {
      const r = model.userData.rest[i];
      l.visible = true;
      l.position.set(r.p[0], r.p[1], r.p[2]);
      l.rotation.set(r.r[0], r.r[1], r.r[2]);
      l.scale.setScalar(r.s);
    });
    stripH.userData.setPower(1);
    stripP.userData.setPower(1);
    bank.userData.setLeds(4);
    seatAdapter(0, 0);
    tokens.forEach((t, i) => {
      t.visible = true;
      t.position.set(TOKPOS[i][0], TOKPOS[i][1], TOKPOS[i][2]);
      t.rotation.set(-0.12, 0, 0);
      t.scale.setScalar(1);
    });
  };
  begin();

  return {
    root, Z, DIM, SCREEN_PX,
    hook: { cradle: cradleH, phone: PH, strip: stripH, adapter: adH, cable: cabH, port: P0 },
    cable: { cabA, cabB, fray, ad5, ad30, phone: PC },
    port: { model, plug, cord, pick, needle },
    power: { strip: stripP, adapter: adP, cable: cabP, phone: PP, bank, laptop, lapCab, seatAdapter },
    soft: { cradle: cradleS, phone: PS, case: caseS, cable: cabS, adapter: adS, tokens },
    batt: { phone: PB, cell: cellN, sign },
    sum: { coil, adapter: adM, model: modelM, strip: stripM, phone: PM, sign: signM },
    ui, begin, zone, fx, cam, pt, get zoneName() { return cur; },
  };
}
