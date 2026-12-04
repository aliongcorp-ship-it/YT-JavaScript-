// Stage objects for "Kenapa HP Cepat Panas?": the phone assembly, the parts used in the close-ups,
// and the small screen UIs that the scenes draw on the phone's display.
import { THREE, tex } from '../../web/engine/pro3d.js';
import { buildPhone, cutawayModel, plateModel, caseModel, pillowModel, cableModel, swollenBattery, DIM, AT, DIE, SCREEN_PX } from './models.js';

/** Height of the phone's bottom edge above the floor when it stands. */
export const FLOAT = 0.14;

export function buildStage(K) {
  const { r3d, mkCanvas, setFloorTex, SANS, MONO, TAU, clamp, lerp } = K;
  // mottled studio floor
  {
    const c = mkCanvas(512, 512);
    const g = c.getContext('2d');
    g.fillStyle = '#e4e4e4';
    g.fillRect(0, 0, 512, 512);
    let s = 4242;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 900; i++) {
      const x = rnd() * 512;
      const y = rnd() * 512;
      const r = 20 + rnd() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const a = 0.06 + rnd() * 0.1;
      gr.addColorStop(0, rnd() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    setFloorTex(tex(c));
  }

  const root = new THREE.Group();
  const phone = buildPhone();
  const baseY = DIM.h / 2 + FLOAT;
  phone.position.y = baseY;
  root.add(phone);
  const U = phone.userData;
  const P = U.P;
  const fy = -(FLOAT - 0.036);
  const cableB = cableModel({
    path: [
      [0, -0.3, 0],
      [0, -0.44, -0.03],
      [-0.1, fy, -0.4],
      [-0.5, fy, -1.05],
      [-1.4, fy, -2.0],
      [-3.2, fy, -3.2],
    ],
  });
  const cableF = cableModel({
    path: [
      [0, -0.3, 0],
      [0, -0.5, -0.02],
      [0.15, -0.9, -0.03],
      [0.6, -1.4, -0.03],
      [1.6, -1.9, -0.03],
      [3.2, -2.2, -0.03],
    ],
  });
  const kase = caseModel();
  const pillow = pillowModel({ a: 1.42, b: 1.22, t: 0.34 });
  const cut = cutawayModel();
  const plateA = plateModel();
  const plateB = plateModel();
  const swollen = swollenBattery();
  const objs = { cableB, cableF, kase, pillow, cut, plateA, plateB, swollen };
  for (const k in objs) {
    objs[k].visible = false;
    root.add(objs[k]);
  }
  const PART = {
    soc: [P.socLid, P.die, P.socSub],
    modem: [P.modem],
    battery: [P.battery],
    screen: [P.screen],
    vc: [P.vc],
  };

  // ---------------------------------------------------------------- screen UIs (360 x 776)
  const SW = SCREEN_PX.w;
  const SH = SCREEN_PX.h;
  const rr = (g, x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };
  const beginUi = (g) => {
    g.clearRect(0, 0, SW, SH);
    g.save();
    rr(g, 0, 0, SW, SH, 38);
    g.clip();
  };
  const endUi = (g, o = {}) => {
    // status bar and punch-hole camera
    g.fillStyle = o.bar || 'rgba(255,255,255,0.92)';
    g.font = `700 22px ${SANS}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('10:28', 30, 34);
    if (o.signal != null) {
      for (let i = 0; i < 4; i++) {
        g.globalAlpha = i < o.signal ? 1 : 0.28;
        g.fillRect(232 + i * 11, 44 - (8 + i * 5), 8, 8 + i * 5);
      }
      g.globalAlpha = 1;
    }
    if (o.plane) {
      g.save();
      g.translate(292, 33);
      g.scale(0.26, 0.26);
      g.beginPath();
      g.moveTo(82, -10);
      g.lineTo(30, 2);
      g.lineTo(-10, 72);
      g.lineTo(-32, 72);
      g.lineTo(-12, 8);
      g.lineTo(-58, 12);
      g.lineTo(-76, 40);
      g.lineTo(-90, 40);
      g.lineTo(-80, -4);
      g.lineTo(-90, -48);
      g.lineTo(-76, -48);
      g.lineTo(-58, -20);
      g.lineTo(-12, -16);
      g.lineTo(-32, -80);
      g.lineTo(-10, -80);
      g.lineTo(30, -10);
      g.closePath();
      g.fill();
      g.restore();
    } else if (o.wifi !== false) {
      g.strokeStyle = o.bar || 'rgba(255,255,255,0.92)';
      g.lineWidth = 4;
      g.lineCap = 'round';
      for (const r of [9, 17]) {
        g.beginPath();
        g.arc(284, 44, r, -Math.PI * 0.78, -Math.PI * 0.22);
        g.stroke();
      }
      g.beginPath();
      g.arc(284, 44, 2.5, 0, TAU);
      g.fill();
    }
    rr(g, 308, 23, 30, 20, 5);
    g.lineWidth = 2.5;
    g.strokeStyle = o.bar || 'rgba(255,255,255,0.92)';
    g.stroke();
    g.fillRect(311, 26, 19, 14);
    g.fillRect(340, 29, 3, 8);
    g.fillStyle = '#05060a';
    g.beginPath();
    g.arc(SW / 2, 32, 10, 0, TAU);
    g.fill();
    g.restore();
  };
  const tempColor = (v) => (v < 35 ? '#3ddc97' : v < 39 ? '#ffd60a' : v < 41 ? '#ff9f0a' : '#ff5d73');

  /** Temperature dashboard. */
  function uiTemp(g, w, h, o) {
    beginUi(g);
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#101a3a');
    bg.addColorStop(1, '#070a18');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const col = tempColor(o.temp);
    const gl = g.createRadialGradient(w / 2, 300, 0, w / 2, 300, 260);
    gl.addColorStop(0, col + '55');
    gl.addColorStop(1, col + '00');
    g.fillStyle = gl;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.font = `800 24px ${SANS}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('SUHU HP', w / 2, 112);
    // gauge
    const cx = w / 2;
    const cy = 330;
    const R = 132;
    g.lineCap = 'round';
    g.lineWidth = 22;
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.beginPath();
    g.arc(cx, cy, R, Math.PI * 0.8, Math.PI * 2.2);
    g.stroke();
    const u = clamp((o.temp - 25) / 25);
    const gr = g.createLinearGradient(cx - R, 0, cx + R, 0);
    gr.addColorStop(0, '#3ddc97');
    gr.addColorStop(0.5, '#ffd60a');
    gr.addColorStop(1, '#ff5d73');
    g.strokeStyle = gr;
    g.beginPath();
    g.arc(cx, cy, R, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * u));
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = `900 104px ${SANS}`;
    g.fillText(String(Math.round(o.temp)), cx - 18, cy - 6);
    const tw = g.measureText(String(Math.round(o.temp))).width;
    g.font = `800 40px ${SANS}`;
    g.fillStyle = col;
    g.textAlign = 'left';
    g.fillText('°C', cx - 18 + tw / 2 + 4, cy - 34);
    // status chip
    const label = o.temp < 35 ? 'NORMAL' : o.temp < 39 ? 'HANGAT' : 'PANAS';
    g.font = `800 26px ${SANS}`;
    const cw = g.measureText(label).width + 48;
    rr(g, cx - cw / 2, 404, cw, 50, 25);
    g.fillStyle = col;
    g.fill();
    g.fillStyle = '#0b0d14';
    g.textAlign = 'center';
    g.fillText(label, cx, 430);
    // history line
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(34, 520 + i * 44);
      g.lineTo(w - 34, 520 + i * 44);
      g.stroke();
    }
    g.lineWidth = 6;
    g.strokeStyle = col;
    g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const x = 34 + ((w - 68) * i) / 40;
      const uu = i / 40;
      const y = 690 - (uu * 0.75 + 0.05 * Math.sin(uu * 18 + (o.t || 0) * 2)) * 160 * clamp(u * 1.1);
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.font = `700 20px ${MONO}`;
    g.textAlign = 'left';
    g.fillText('30 MENIT TERAKHIR', 34, 742);
    endUi(g, { signal: 4 });
  }

  /** A racing game: scrolling road, car, HUD. */
  function uiGame(g, w, h, t) {
    beginUi(g);
    const sky = g.createLinearGradient(0, 0, 0, h * 0.5);
    sky.addColorStop(0, '#2a1a5e');
    sky.addColorStop(0.6, '#c2406e');
    sky.addColorStop(1, '#ffb347');
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h * 0.5);
    g.fillStyle = '#ffe9a8';
    g.beginPath();
    g.arc(w * 0.7, h * 0.4, 46, 0, TAU);
    g.fill();
    // mountains
    g.fillStyle = '#3a1f63';
    g.beginPath();
    g.moveTo(0, h * 0.5);
    for (let i = 0; i <= 8; i++) g.lineTo((i / 8) * w, h * 0.5 - 30 - ((i * 37) % 60));
    g.lineTo(w, h * 0.5);
    g.closePath();
    g.fill();
    // road
    g.fillStyle = '#1b1830';
    g.fillRect(0, h * 0.5, w, h * 0.5);
    const hz = h * 0.5;
    g.fillStyle = '#26223d';
    g.beginPath();
    g.moveTo(w * 0.44, hz);
    g.lineTo(w * 0.56, hz);
    g.lineTo(w * 1.12, h);
    g.lineTo(-w * 0.12, h);
    g.closePath();
    g.fill();
    const curve = Math.sin(t * 0.9) * 0.06;
    for (let i = 0; i < 9; i++) {
      const u = ((i + ((t * 2.2) % 1)) / 9) ** 2.2;
      const y0 = hz + u * (h - hz);
      const y1 = hz + Math.min(1, u + 0.04 + u * 0.05) * (h - hz);
      const xo = w / 2 + curve * w * (1 - u) * 3;
      g.fillStyle = i % 2 ? '#ffd60a' : '#ffffff';
      g.beginPath();
      g.moveTo(xo - 3 - u * 9, y0);
      g.lineTo(xo + 3 + u * 9, y0);
      g.lineTo(xo + 3 + u * 12, y1);
      g.lineTo(xo - 3 - u * 12, y1);
      g.closePath();
      g.fill();
    }
    // car
    const cx = w / 2 + Math.sin(t * 1.7) * 34;
    const cy = h * 0.8;
    g.fillStyle = 'rgba(0,0,0,0.45)';
    g.beginPath();
    g.ellipse(cx, cy + 46, 74, 14, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#ff3b5c';
    rr(g, cx - 58, cy - 30, 116, 62, 20);
    g.fill();
    g.fillStyle = '#b3143a';
    rr(g, cx - 40, cy - 52, 80, 36, 14);
    g.fill();
    g.fillStyle = '#9fe8ff';
    rr(g, cx - 32, cy - 46, 64, 22, 8);
    g.fill();
    g.fillStyle = '#0c0d14';
    g.fillRect(cx - 64, cy + 4, 16, 26);
    g.fillRect(cx + 48, cy + 4, 16, 26);
    g.fillStyle = '#fff3b0';
    g.fillRect(cx - 46, cy + 20, 22, 8);
    g.fillRect(cx + 24, cy + 20, 22, 8);
    // HUD
    g.fillStyle = 'rgba(8,10,24,0.55)';
    rr(g, 20, 70, 150, 54, 14);
    g.fill();
    rr(g, w - 170, 70, 150, 54, 14);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = `800 24px ${MONO}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('SKOR ' + String(1200 + (Math.floor(t * 37) % 9000)), 32, 98);
    g.textAlign = 'right';
    g.fillText(String(142 + Math.floor(Math.sin(t * 2.3) * 18)) + ' km/j', w - 32, 98);
    g.fillStyle = 'rgba(8,10,24,0.55)';
    rr(g, 20, h - 70, w - 40, 30, 15);
    g.fill();
    g.fillStyle = '#3ddc97';
    rr(g, 24, h - 66, (w - 48) * (0.55 + 0.35 * Math.sin(t * 1.3) ** 2), 22, 11);
    g.fill();
    endUi(g, { signal: 4 });
  }

  /** Wallpaper with a brightness slider; k = brightness 0..1. */
  function uiBright(g, w, h, k) {
    beginUi(g);
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#2743b8');
    bg.addColorStop(0.5, '#8a3fd0');
    bg.addColorStop(1, '#ff7a59');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (const [x, y, r, c] of [
      [90, 250, 150, 'rgba(255,214,10,0.55)'],
      [270, 420, 170, 'rgba(61,220,151,0.45)'],
      [120, 610, 140, 'rgba(100,210,255,0.5)'],
    ]) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, c);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.font = `900 92px ${SANS}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('10:28', w / 2, 170);
    // slider panel
    rr(g, 22, h - 190, w - 44, 120, 28);
    g.fillStyle = 'rgba(8,10,24,0.62)';
    g.fill();
    g.fillStyle = '#ffd60a';
    g.beginPath();
    g.arc(64, h - 130, 13, 0, TAU);
    g.fill();
    g.strokeStyle = '#ffd60a';
    g.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      g.beginPath();
      g.moveTo(64 + Math.cos(a) * 19, h - 130 + Math.sin(a) * 19);
      g.lineTo(64 + Math.cos(a) * 26, h - 130 + Math.sin(a) * 26);
      g.stroke();
    }
    const x0 = 104;
    const x1 = w - 50;
    g.lineCap = 'round';
    g.lineWidth = 12;
    g.strokeStyle = 'rgba(255,255,255,0.22)';
    g.beginPath();
    g.moveTo(x0, h - 130);
    g.lineTo(x1, h - 130);
    g.stroke();
    g.strokeStyle = '#ffd60a';
    g.beginPath();
    g.moveTo(x0, h - 130);
    g.lineTo(lerp(x0, x1, k), h - 130);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(lerp(x0, x1, k), h - 130, 15, 0, TAU);
    g.fill();
    // dim the whole picture with the brightness
    g.fillStyle = `rgba(0,0,0,${0.72 * (1 - k)})`;
    g.fillRect(0, 0, w, h);
    endUi(g, { signal: 4 });
  }

  /** Temperature warning screen. */
  function uiWarn(g, w, h, t) {
    beginUi(g);
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#3a0a12');
    bg.addColorStop(1, '#12060a');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);
    const gr = g.createRadialGradient(w / 2, 270, 0, w / 2, 270, 210);
    gr.addColorStop(0, `rgba(255,93,115,${0.35 + 0.25 * pulse})`);
    gr.addColorStop(1, 'rgba(255,93,115,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    // thermometer
    const cx = w / 2;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 12;
    g.lineCap = 'round';
    rr(g, cx - 26, 130, 52, 200, 26);
    g.stroke();
    g.fillStyle = '#ff5d73';
    g.beginPath();
    g.arc(cx, 356, 52, 0, TAU);
    g.fill();
    g.fillRect(cx - 11, 190, 22, 150);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(cx, 356, 52, 0, TAU);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.font = `900 40px ${SANS}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('SUHU TERLALU', w / 2, 480);
    g.fillText('TINGGI', w / 2, 530);
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.font = `700 23px ${SANS}`;
    g.fillText('HP sedang menurunkan', w / 2, 606);
    g.fillText('kinerjanya', w / 2, 638);
    rr(g, 50, 690, w - 100, 16, 8);
    g.fillStyle = 'rgba(255,255,255,0.16)';
    g.fill();
    rr(g, 50, 690, (w - 100) * clamp(0.25 + 0.1 * Math.sin(t * 2)), 16, 8);
    g.fillStyle = '#ff5d73';
    g.fill();
    endUi(g, { signal: 4, bar: 'rgba(255,255,255,0.8)' });
  }

  /** Quick-settings panel: brightness slider and feature toggles. */
  function uiToggles(g, w, h, o) {
    beginUi(g);
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#16204a');
    bg.addColorStop(1, '#0a0f24');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.font = `800 30px ${SANS}`;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('Pengaturan cepat', 28, 108);
    // brightness
    rr(g, 22, 150, w - 44, 96, 26);
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fill();
    g.fillStyle = '#ffd60a';
    g.beginPath();
    g.arc(64, 198, 12, 0, TAU);
    g.fill();
    const x0 = 104;
    const x1 = w - 50;
    g.lineCap = 'round';
    g.lineWidth = 12;
    g.strokeStyle = 'rgba(255,255,255,0.2)';
    g.beginPath();
    g.moveTo(x0, 198);
    g.lineTo(x1, 198);
    g.stroke();
    g.strokeStyle = '#ffd60a';
    g.beginPath();
    g.moveTo(x0, 198);
    g.lineTo(lerp(x0, x1, o.bright), 198);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(lerp(x0, x1, o.bright), 198, 15, 0, TAU);
    g.fill();
    const rows = [
      ['Wi-Fi', o.wifi, '#4da3ff'],
      ['Bluetooth', o.bt, '#b08cff'],
      ['Lokasi (GPS)', o.gps, '#3ddc97'],
      ['Mode pesawat', o.plane, '#ff9f0a'],
    ];
    rows.forEach(([label, on, col], i) => {
      const y = 276 + i * 104;
      rr(g, 22, y, w - 44, 88, 24);
      g.fillStyle = on ? col + '33' : 'rgba(255,255,255,0.07)';
      g.fill();
      g.fillStyle = on ? col : 'rgba(255,255,255,0.35)';
      g.beginPath();
      g.arc(62, y + 44, 9, 0, TAU);
      g.fill();
      g.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,0.55)';
      g.font = `700 25px ${SANS}`;
      g.textAlign = 'left';
      g.fillText(label, 88, y + 45);
      // switch
      const sx = w - 106;
      rr(g, sx, y + 24, 66, 40, 20);
      g.fillStyle = on ? col : 'rgba(255,255,255,0.2)';
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(sx + (on ? 46 : 20), y + 44, 15, 0, TAU);
      g.fill();
    });
    g.fillStyle = `rgba(0,0,0,${0.6 * (1 - o.bright)})`;
    g.fillRect(0, 0, w, h);
    endUi(g, { signal: o.signal ?? 4, plane: o.plane });
  }

  // ---------------------------------------------------------------- controls
  const v3 = new THREE.Vector3();
  /** World position of a point given in the phone's local frame. */
  function at(x, y, z) {
    phone.updateWorldMatrix(true, false);
    v3.set(x, y, z);
    phone.localToWorld(v3);
    return [v3.x, v3.y, v3.z];
  }
  /** World position of a named part. */
  const world = (name) => at(AT[name][0], AT[name][1], AT[name][2]);

  /** Reset the whole stage to "closed phone standing on the floor, nothing hot". */
  function begin() {
    phone.visible = true;
    phone.position.set(0, baseY, 0);
    phone.rotation.set(0, 0, 0);
    phone.scale.setScalar(1);
    for (const k in U.L) U.L[k].visible = true;
    U.explode(0);
    U.openLid(0);
    for (const k in P.blocks) {
      P.blocks[k].material.alpha = 0;
      P.blocks[k].visible = false;
    }
    for (const k in PART) for (const m of PART[k]) m.material.thermal = null;
    r3d.thermal = 0;
    r3d.heat = [];
    r3d.thermoIso = 0;
    P.screen.material.tex = null;
    P.screen.material.glow = 1;
    for (const k in objs) objs[k].visible = false;
    kase.position.set(0, baseY, 0);
    kase.rotation.set(0, 0, 0);
  }
  const layers = (...names) => {
    for (const k in U.L) U.L[k].visible = names.includes(k);
  };
  const show = (name, on = true) => {
    objs[name].visible = on;
    return objs[name];
  };
  /** Heat one part in the realistic view: its materials take the false colour of a source at the part. */
  function hot(name, k, r = 0.3, t = 0.85, off = [0, 0, 0]) {
    if (k <= 0.001) return;
    for (const m of PART[name]) m.material.thermal = k;
    const p = world(name);
    r3d.heat.push({ x: p[0] + off[0], y: p[1] + off[1], z: p[2] + off[2], r, t: t * k });
  }
  /** Heat source at a phone-local point (used with thermal()). */
  function source(x, y, z, r, t) {
    if (t <= 0.001) return;
    const p = at(x, y, z);
    r3d.heat.push({ x: p[0], y: p[1], z: p[2], r, t });
  }
  /** Light up one block of the SoC die. */
  function block(name, a) {
    const q = P.blocks[name];
    q.material.alpha = a;
    q.visible = a > 0.004;
  }
  const screen = (draw) => U.setScreen(draw);

  return { root, phone, U, P, objs, baseY, begin, layers, show, hot, source, block, screen, at, world, uiTemp, uiGame, uiBright, uiWarn, uiToggles, DIM, AT, DIE };
}
