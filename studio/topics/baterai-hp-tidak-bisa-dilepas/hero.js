// Stage objects for "Kenapa Baterai HP Sekarang Tidak Bisa Dilepas?": the sealed phone, the 2013 phone
// with its removable battery and cover, the charged spare, and the tools of the repair shot.
import { THREE, tex } from '../../web/engine/pro3d.js';
import { buildPhone, buildRetro, retroBattery, heatPadModel, pickModel, metalPlateModel, chargerModel, DIM, AT, RDIM, RAT, SCREEN_PX, RSCREEN_PX } from './models.js';

/** Height of a phone's bottom edge above the floor when it stands. */
export const FLOAT = 0.14;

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
  const R = buildRetro();
  const objs = { spare: retroBattery({ spare: true }), pad: heatPadModel(), pick: pickModel(), plate: metalPlateModel(), charger: chargerModel() };
  root.add(M, R);
  for (const k in objs) {
    objs[k].visible = false;
    root.add(objs[k]);
  }
  const baseM = DIM.h / 2 + FLOAT;
  const baseR = RDIM.h / 2 + FLOAT;
  const v3 = new THREE.Vector3();
  /** World position of a point given in the local frame of obj. */
  function at(obj, x, y, z) {
    obj.updateWorldMatrix(true, false);
    v3.set(x, y, z);
    obj.localToWorld(v3);
    return [v3.x, v3.y, v3.z];
  }

  /** Reset the stage: sealed phone standing at the origin, everything else hidden. */
  function begin(o = {}) {
    M.visible = !o.retro;
    R.visible = !!o.retro;
    M.position.set(0, baseM, 0);
    M.rotation.set(0, 0, 0);
    M.scale.setScalar(1);
    for (const k in M.userData.L) {
      M.userData.L[k].visible = true;
      M.userData.L[k].position.set(0, 0, 0);
      M.userData.L[k].rotation.set(0, 0, 0);
    }
    M.userData.explode(0);
    M.userData.liftBack(0);
    M.userData.pullBattery(0);
    M.userData.P.battery.rotation.set(0, 0, 0);
    M.userData.P.battery.position.x = 0;
    M.userData.P.battery.position.y = 0;
    M.userData.P.gasket.material.emissive = [0, 0, 0];
    for (const m of M.userData.P.coil.children) m.material.emissive = [0, 0, 0];
    R.position.set(0, baseR, 0);
    R.rotation.set(0, 0, 0);
    R.scale.setScalar(1);
    for (const k in R.userData.L) {
      R.userData.L[k].visible = true;
      R.userData.L[k].position.set(0, 0, 0);
      R.userData.L[k].rotation.set(0, 0, 0);
    }
    R.userData.explode(0);
    R.userData.cover(0);
    R.userData.battery(0);
    const cv = R.userData.P.cover;
    cv.position.x = 0;
    cv.position.y = 0;
    cv.rotation.set(0, 0, 0);
    const bt = R.userData.P.battery;
    bt.position.x = 0;
    bt.position.y = 0;
    bt.rotation.set(0, 0, 0);
    for (const k in objs) {
      objs[k].visible = false;
      objs[k].position.set(0, 0, 0);
      objs[k].rotation.set(0, 0, 0);
    }
    r3d.thermal = 0;
    r3d.heat = [];
    r3d.thermoIso = 0;
  }

  // ---------------------------------------------------------------- screen UIs
  const rr = (g, x, y, w, h, r) => {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  };

  /** Lock screen of the sealed phone (360 x 776). */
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
    g.fillText('10:28', w / 2, 196);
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
    card(424, 'Baterai', 'Kapasitas 87%', '#3ddc97');
    card(536, 'Cuaca', 'Cerah · 29°C', '#ffb84d');
    for (const x of [62, w - 62]) {
      g.beginPath();
      g.arc(x, h - 96, 30, 0, TAU);
      g.fillStyle = 'rgba(10,14,30,0.5)';
      g.fill();
    }
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    // status bar and punch-hole camera
    g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,0.94)';
    g.font = `700 21px ${SANS}`;
    g.fillText('10:28', 30, 34);
    for (let i = 0; i < 4; i++) g.fillRect(232 + i * 11, 44 - (8 + i * 5), 8, 8 + i * 5);
    g.strokeStyle = 'rgba(255,255,255,0.94)';
    g.lineWidth = 2.5;
    g.lineCap = 'round';
    for (const r of [9, 17]) {
      g.beginPath();
      g.arc(284, 44, r, -Math.PI * 0.78, -Math.PI * 0.22);
      g.stroke();
    }
    g.beginPath();
    g.arc(284, 44, 2.5, 0, TAU);
    g.fill();
    rr(g, 308, 23, 30, 20, 5);
    g.stroke();
    g.fillRect(311, 26, 19, 14);
    g.fillRect(340, 29, 3, 8);
    g.fillStyle = '#05060a';
    g.beginPath();
    g.arc(w / 2, 32, 10, 0, TAU);
    g.fill();
    g.restore();
  }

  /** Home screen of the 2013 phone (360 x 640). */
  function uiRetro(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 10);
    g.clip();
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#19b6c9');
    bg.addColorStop(0.55, '#1f7fd0');
    bg.addColorStop(1, '#2743a8');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const x = (i * 97 + 40) % w;
      const y = 120 + ((i * 151) % 380);
      const r = 26 + (i % 4) * 14;
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fillStyle = `rgba(255,255,255,${0.07 + (i % 3) * 0.04})`;
      g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(0, 0, w, 30);
    g.fillStyle = '#ffffff';
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.font = `700 17px ${SANS}`;
    g.fillText('10:28', 12, 16);
    g.textAlign = 'right';
    g.fillText('H+', w - 58, 16);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2;
    g.strokeRect(w - 48, 9, 28, 15);
    g.fillRect(w - 45, 12, 16, 9);
    g.fillRect(w - 18, 13, 3, 7);
    for (let i = 0; i < 4; i++) g.fillRect(w - 108 + i * 7, 22 - (5 + i * 4), 5, 5 + i * 4);
    g.textAlign = 'center';
    g.font = `700 92px ${SANS}`;
    g.fillText('10:28', w / 2, 118);
    g.font = `600 22px ${SANS}`;
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.fillText('Jum, 4 Des', w / 2, 180);
    const cols = ['#34c759', '#ff9500', '#5ac8fa', '#af52de', '#ff3b30', '#ffd60a', '#5856d6', '#00c7be'];
    for (let i = 0; i < 8; i++) {
      const x = 34 + (i % 4) * 82;
      const y = 250 + Math.floor(i / 4) * 112;
      rr(g, x, y, 62, 62, 16);
      g.fillStyle = cols[i];
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.beginPath();
      g.arc(x + 31, y + 31, 13, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(w / 2 - 40 + i * 20, 492, 4, 0, TAU);
      g.fillStyle = i === 2 ? '#ffffff' : 'rgba(255,255,255,0.4)';
      g.fill();
    }
    rr(g, 14, 524, w - 28, 92, 22);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.fill();
    for (let i = 0; i < 4; i++) {
      const x = 30 + i * 80;
      rr(g, x, 539, 62, 62, 16);
      g.fillStyle = ['#34c759', '#5ac8fa', '#ff9500', '#ff2d55'][i];
      g.fill();
    }
    g.restore();
  }

  return { root, M, R, objs, baseM, baseR, begin, at, uiLock, uiRetro, DIM, AT, RDIM, RAT, SCREEN_PX, RSCREEN_PX };
}
