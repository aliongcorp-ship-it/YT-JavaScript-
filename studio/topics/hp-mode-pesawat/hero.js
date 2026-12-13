// Stage objects for "Kenapa HP Tidak Boleh Dipakai di Pesawat?": the modern phone, the 1991 brick,
// the airliner, a row of cell towers and a satellite, plus the screen UIs of the modern phone.
import { THREE, tex } from '../../web/engine/pro3d.js';
import { buildPhone, buildBrick, buildAirliner, buildTower, buildSatellite, DIM, SCREEN_PX } from './models.js';

/** Height of the phone's bottom edge above the floor when it stands. */
export const FLOAT = 0.14;
/** Tower positions (x, z) of the ground network used in chapters 2 and 3. */
export const TOWERS = [
  [-3.1, -0.5],
  [-1.55, 0.35],
  [0, -0.2],
  [1.55, 0.35],
  [3.1, -0.5],
];

export function buildStage(K) {
  const { r3d, mkCanvas, setFloorTex, SANS, MONO, DISPLAY, TAU } = K;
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
  const M = buildPhone();
  const B = buildBrick();
  const A = buildAirliner();
  const SAT = buildSatellite();
  const T = TOWERS.map(([x, z]) => {
    const t = buildTower({ h: 2.2 });
    t.position.set(x, 0, z);
    return t;
  });
  // a crowd of phones that share the hero phone's meshes and materials
  const crowd = [];
  for (let i = 0; i < 9; i++) {
    const ud = M.userData;
    M.userData = {};
    const c = M.clone(true);
    M.userData = ud;
    c.userData = {};
    c.visible = false;
    crowd.push(c);
    root.add(c);
  }
  root.add(M, B, A, SAT);
  for (const t of T) root.add(t);
  const baseM = DIM.h / 2 + FLOAT;
  const v3 = new THREE.Vector3();
  /** World position of a point given in the local frame of obj. */
  function at(obj, x, y, z) {
    obj.updateWorldMatrix(true, false);
    v3.set(x, y, z);
    obj.localToWorld(v3);
    return [v3.x, v3.y, v3.z];
  }
  const show = (o, v) => {
    o.visible = v;
  };
  const reset = (o) => {
    o.position.set(0, 0, 0);
    o.rotation.set(0, 0, 0);
    o.scale.setScalar(1);
  };

  /**
   * Reset the stage. By default only the modern phone is shown, standing at the origin.
   * o = { phone, brick, plane, towers, sat, towerScale }
   */
  function begin(o = {}) {
    show(M, o.phone ?? true);
    for (const c of crowd) {
      show(c, false);
      reset(c);
    }
    show(B, o.brick ?? false);
    show(A, o.plane ?? false);
    show(SAT, o.sat ?? false);
    for (const t of T) show(t, o.towers ?? false);
    reset(M);
    reset(B);
    reset(A);
    A.rotation.order = 'YXZ';
    reset(SAT);
    M.position.set(0, baseM, 0);
    M.userData.explode(0);
    M.userData.liftBack(0);
    M.userData.pullBattery(0);
    for (const k in M.userData.L) {
      M.userData.L[k].visible = true;
      M.userData.L[k].position.set(0, 0, 0);
      M.userData.L[k].rotation.set(0, 0, 0);
    }
    const ts = o.towerScale ?? 1;
    T.forEach((t, i) => {
      t.position.set(TOWERS[i][0], 0, TOWERS[i][1]);
      t.rotation.set(0, 0, 0);
      t.scale.setScalar(ts);
      t.userData.update(0, 0);
    });
    A.userData.update(0, 0);
    r3d.thermal = 0;
    r3d.heat = [];
    r3d.thermoIso = 0;
  }

  // ---------------------------------------------------------------- screen UIs (360 x 776)
  const rr = (g, x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };

  function statusBar(g, w, o = {}) {
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,0.94)';
    g.font = `700 21px ${SANS}`;
    g.fillText(o.time || '07:40', 30, 34);
    const lv = o.signal ?? 4;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i < lv ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.25)';
      g.fillRect(232 + i * 11, 44 - (8 + i * 5), 8, 8 + i * 5);
    }
    if (o.plane) {
      // airplane glyph in the status bar
      g.save();
      g.translate(290, 34);
      g.fillStyle = '#ff9f0a';
      g.beginPath();
      g.moveTo(0, -11);
      g.lineTo(3, -6);
      g.lineTo(12, 3);
      g.lineTo(12, 6);
      g.lineTo(3, 3);
      g.lineTo(2.5, 8);
      g.lineTo(6, 10.5);
      g.lineTo(6, 12);
      g.lineTo(0, 10.5);
      g.lineTo(-6, 12);
      g.lineTo(-6, 10.5);
      g.lineTo(-2.5, 8);
      g.lineTo(-3, 3);
      g.lineTo(-12, 6);
      g.lineTo(-12, 3);
      g.lineTo(-3, -6);
      g.closePath();
      g.fill();
      g.restore();
    } else {
      g.strokeStyle = 'rgba(255,255,255,0.94)';
      g.lineWidth = 2.5;
      g.lineCap = 'round';
      for (const r of [9, 17]) {
        g.beginPath();
        g.arc(290, 44, r, -Math.PI * 0.78, -Math.PI * 0.22);
        g.stroke();
      }
    }
    g.fillStyle = 'rgba(255,255,255,0.94)';
    g.strokeStyle = 'rgba(255,255,255,0.94)';
    g.lineWidth = 2.5;
    rr(g, 312, 23, 30, 20, 5);
    g.stroke();
    g.fillRect(315, 26, 19, 14);
    g.fillRect(344, 29, 3, 8);
    g.fillStyle = '#05060a';
    g.beginPath();
    g.arc(w / 2, 32, 10, 0, TAU);
    g.fill();
  }

  /** Lock screen. */
  function uiLock(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, w * 0.5, h);
    bg.addColorStop(0, '#0a1a4f');
    bg.addColorStop(0.5, '#3b2a8f');
    bg.addColorStop(1, '#e8654f');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (const [x, y, r, c] of [
      [250, 180, 200, 'rgba(255,170,90,0.5)'],
      [70, 540, 220, 'rgba(90,120,255,0.5)'],
      [310, 660, 180, 'rgba(255,90,150,0.32)'],
    ]) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, c);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = `800 116px ${DISPLAY}`;
    g.fillText('07:40', w / 2, 196);
    g.font = `600 25px ${SANS}`;
    g.fillStyle = 'rgba(255,255,255,0.88)';
    g.fillText('Jumat, 4 Desember', w / 2, 272);
    const card = (y, title, body, col) => {
      rr(g, 22, y, w - 44, 96, 26);
      g.fillStyle = 'rgba(10,14,30,0.5)';
      g.fill();
      rr(g, 40, y + 22, 52, 52, 14);
      g.fillStyle = col;
      g.fill();
      g.textAlign = 'left';
      g.fillStyle = '#ffffff';
      g.font = `700 22px ${SANS}`;
      g.fillText(title, 108, y + 36);
      g.fillStyle = 'rgba(255,255,255,0.72)';
      g.font = `500 19px ${SANS}`;
      g.fillText(body, 108, y + 66);
    };
    card(424, 'Penerbangan', 'Gate 12 · 07:55', '#ff9f0a');
    card(536, 'Cuaca', 'Cerah · 29°C', '#5ac8fa');
    for (const x of [62, w - 62]) {
      g.beginPath();
      g.arc(x, h - 96, 30, 0, TAU);
      g.fillStyle = 'rgba(10,14,30,0.5)';
      g.fill();
    }
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    statusBar(g, w, { signal: 4 });
    g.restore();
  }

  const ROWS = [
    ['cell', 'Seluler', '#64d2ff'],
    ['wifi', 'WiFi', '#30d158'],
    ['bt', 'Bluetooth', '#5aa9ff'],
    ['gps', 'GPS', '#ffd60a'],
  ];
  const rowIcon = (g, name, x, y, col) => {
    g.save();
    g.strokeStyle = col;
    g.fillStyle = col;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    if (name === 'cell') {
      g.moveTo(x, y - 5);
      g.lineTo(x, y + 12);
      g.moveTo(x - 6, y + 12);
      g.lineTo(x + 6, y + 12);
      g.stroke();
      g.beginPath();
      g.arc(x, y - 6, 2.6, 0, TAU);
      g.fill();
      for (const r of [8, 14]) {
        g.beginPath();
        g.arc(x, y - 6, r, -Math.PI * 0.32, Math.PI * 0.32);
        g.stroke();
        g.beginPath();
        g.arc(x, y - 6, r, Math.PI * 0.68, Math.PI * 1.32);
        g.stroke();
      }
    } else if (name === 'wifi') {
      for (const r of [7, 13, 19]) {
        g.beginPath();
        g.arc(x, y + 9, r, -Math.PI * 0.75, -Math.PI * 0.25);
        g.stroke();
      }
      g.beginPath();
      g.arc(x, y + 9, 2.8, 0, TAU);
      g.fill();
    } else if (name === 'bt') {
      g.moveTo(x - 7, y - 8);
      g.lineTo(x + 7, y + 7);
      g.lineTo(x, y + 15);
      g.lineTo(x, y - 15);
      g.lineTo(x + 7, y - 7);
      g.lineTo(x - 7, y + 8);
      g.stroke();
    } else {
      g.moveTo(x, y + 15);
      g.bezierCurveTo(x - 17, y - 2, x - 10, y - 15, x, y - 15);
      g.bezierCurveTo(x + 10, y - 15, x + 17, y - 2, x, y + 15);
      g.closePath();
      g.stroke();
      g.beginPath();
      g.arc(x, y - 5, 3.6, 0, TAU);
      g.fill();
    }
    g.restore();
  };

  /**
   * Airplane-mode settings. o = { on: 0..1 (main switch), rows: [cell, wifi, bt, gps] each 0 off .. 1 on }
   */
  function uiMode(g, w, h, o = {}) {
    const on = o.on ?? 1;
    const rows = o.rows || [0, 0, 0, 1];
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1b2760');
    bg.addColorStop(1, '#0c1230');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    if (on > 0) {
      const gr = g.createRadialGradient(w / 2, 150, 0, w / 2, 150, 330);
      gr.addColorStop(0, `rgba(255,159,10,${0.34 * on})`);
      gr.addColorStop(1, 'rgba(255,159,10,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `600 20px ${SANS}`;
    g.fillText('Pengaturan', 30, 92);
    g.fillStyle = '#ffffff';
    g.font = `800 46px ${DISPLAY}`;
    g.fillText('Mode pesawat', 30, 140);
    // hero switch card
    rr(g, 22, 184, w - 44, 118, 30);
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fill();
    // plane glyph
    g.save();
    g.translate(74, 243);
    g.scale(2.1, 2.1);
    g.fillStyle = on > 0.5 ? '#ff9f0a' : 'rgba(255,255,255,0.55)';
    g.beginPath();
    g.moveTo(0, -11);
    g.lineTo(3, -6);
    g.lineTo(12, 3);
    g.lineTo(12, 6);
    g.lineTo(3, 3);
    g.lineTo(2.5, 8);
    g.lineTo(6, 10.5);
    g.lineTo(6, 12);
    g.lineTo(0, 10.5);
    g.lineTo(-6, 12);
    g.lineTo(-6, 10.5);
    g.lineTo(-2.5, 8);
    g.lineTo(-3, 3);
    g.lineTo(-12, 6);
    g.lineTo(-12, 3);
    g.lineTo(-3, -6);
    g.closePath();
    g.fill();
    g.restore();
    g.fillStyle = '#ffffff';
    g.font = `700 25px ${SANS}`;
    g.fillText(on > 0.5 ? 'Aktif' : 'Nonaktif', 116, 231);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `500 18px ${SANS}`;
    g.fillText(on > 0.5 ? 'Pemancar mati' : 'Pemancar hidup', 116, 260);
    // switch
    const sw = 84;
    const sh = 50;
    const sx = w - 44 - sw;
    const sy = 243 - sh / 2;
    rr(g, sx, sy, sw, sh, sh / 2);
    g.fillStyle = on > 0.5 ? '#ff9f0a' : 'rgba(255,255,255,0.18)';
    g.fill();
    g.beginPath();
    g.arc(sx + sh / 2 + (sw - sh) * on, 243, sh * 0.4, 0, TAU);
    g.fillStyle = '#ffffff';
    g.fill();
    // rows
    ROWS.forEach(([ic, name, col], i) => {
      const y = 332 + i * 96;
      rr(g, 22, y, w - 44, 84, 24);
      g.fillStyle = 'rgba(255,255,255,0.06)';
      g.fill();
      const v = rows[i];
      rowIcon(g, ic, 62, y + 42, v > 0.5 ? col : 'rgba(255,255,255,0.4)');
      g.textAlign = 'left';
      g.fillStyle = v > 0.5 ? '#ffffff' : 'rgba(255,255,255,0.5)';
      g.font = `700 24px ${SANS}`;
      g.fillText(name, 100, y + 42);
      g.textAlign = 'right';
      g.fillStyle = v > 0.5 ? col : 'rgba(255,255,255,0.4)';
      g.font = `700 19px ${SANS}`;
      g.fillText(v > 0.5 ? (ic === 'gps' ? 'Menerima' : 'Aktif') : 'Mati', w - 46, y + 42);
    });
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    statusBar(g, w, { signal: on > 0.5 ? 0 : 4, plane: on > 0.5 });
    g.restore();
  }

  /** "Searching for signal" screen (chapter 5). t drives the animation. */
  function uiSearch(g, w, h, t) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#101a3c');
    bg.addColorStop(1, '#070a18');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    // radar sweep
    const cx = w / 2;
    const cy = 300;
    for (const r of [46, 92, 138]) {
      g.beginPath();
      g.arc(cx, cy, r, 0, TAU);
      g.strokeStyle = 'rgba(255,255,255,0.14)';
      g.lineWidth = 2;
      g.stroke();
    }
    const a = t * 2.6;
    const gr = g.createConicGradient(a, cx, cy);
    gr.addColorStop(0, 'rgba(255,93,115,0.55)');
    gr.addColorStop(0.18, 'rgba(255,93,115,0)');
    gr.addColorStop(1, 'rgba(255,93,115,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, 138, 0, TAU);
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = `800 34px ${DISPLAY}`;
    g.fillText('Mencari sinyal…', cx, 492);
    // empty bars
    for (let i = 0; i < 4; i++) {
      const bh = 22 + i * 16;
      rr(g, cx - 78 + i * 42, 600 - bh, 30, bh, 6);
      g.fillStyle = 'rgba(255,255,255,0.16)';
      g.fill();
    }
    g.fillStyle = '#ff5d73';
    g.font = `700 22px ${SANS}`;
    g.fillText('Tidak ada jaringan', cx, 650);
    // a message bubble
    rr(g, 22, 688, w - 44, 60, 22);
    g.fillStyle = 'rgba(255,255,255,0.07)';
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.font = `600 19px ${SANS}`;
    g.fillText('Tekan mode pesawat', cx, 718);
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    statusBar(g, w, { signal: 0 });
    g.restore();
  }

  /** In-flight call screen for the closing question. */
  function uiCall(g, w, h, t) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#1a1040');
    bg.addColorStop(1, '#070a18');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `600 20px ${SANS}`;
    g.fillText('Panggilan', w / 2, 120);
    g.fillStyle = '#ffffff';
    g.font = `800 54px ${DISPLAY}`;
    g.fillText('Di pesawat?', w / 2, 190);
    g.fillStyle = '#ff5d73';
    g.font = `700 24px ${SANS}`;
    g.fillText('Sinyal tidak tersedia', w / 2, 250);
    // pulsing rings around the handset
    const cx = w / 2;
    const cy = 430;
    for (let i = 0; i < 3; i++) {
      const f = ((t * 0.7 + i / 3) % 1 + 1) % 1;
      g.beginPath();
      g.arc(cx, cy, 60 + f * 90, 0, TAU);
      g.strokeStyle = `rgba(255,93,115,${0.5 * (1 - f)})`;
      g.lineWidth = 3;
      g.stroke();
    }
    g.beginPath();
    g.arc(cx, cy, 62, 0, TAU);
    g.fillStyle = '#ff5d73';
    g.fill();
    g.save();
    g.translate(cx, cy);
    g.rotate(-0.6);
    g.fillStyle = '#ffffff';
    rr(g, -30, -9, 60, 18, 9);
    g.fill();
    rr(g, -30, -22, 18, 44, 8);
    g.fill();
    rr(g, 12, -22, 18, 44, 8);
    g.fill();
    g.restore();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.font = `600 19px ${SANS}`;
    g.fillText('Mode pesawat aktif', w / 2, 620);
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    statusBar(g, w, { signal: 0, plane: true });
    g.restore();
  }

  return { root, M, B, A, SAT, T, crowd, baseM, begin, at, uiLock, uiMode, uiSearch, uiCall, DIM, SCREEN_PX, TOWERS };
}
