// Stage objects for "Kenapa HP Tidak Boleh Dicharge Semalaman?": the modern phone, a wall charger with a
// cable, a bedside table, a bed with a pillow and a cut-away battery cell, plus the screen UIs.
import { THREE, tex } from '../../web/engine/pro3d.js';
import { buildPhone, DIM, SCREEN_PX } from './models.js';
import { buildCharger, buildCable, buildTable, buildBed, buildCell } from './props.js';

/** Height of the phone's bottom edge above the floor when it floats. */
export const FLOAT = 0.14;

export function buildStage(K) {
  const { mkCanvas, setFloorTex, SANS, MONO, DISPLAY, TAU } = K;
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
  const CH = buildCharger();
  const CAB = buildCable();
  const TB = buildTable();
  const BED = buildBed();
  const CELL = buildCell();
  root.add(M, CH, CAB, TB, BED, CELL);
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
  let screenKey = null;
  /** Redraw the phone screen only when the key changes (the texture is a snapshot of the canvas). */
  const screen = (key, draw) => {
    if (key === screenKey) return;
    screenKey = key;
    M.userData.setScreen(draw);
  };

  /**
   * Reset the stage. By default only the modern phone is shown, floating at the origin.
   * o = { phone, charger, cable, table, bed, cell }
   */
  function begin(o = {}) {
    show(M, o.phone ?? true);
    show(CH, o.charger ?? false);
    show(CAB, o.cable ?? false);
    show(TB, o.table ?? false);
    show(BED, o.bed ?? false);
    show(CELL, o.cell ?? false);
    reset(M);
    reset(CH);
    reset(TB);
    reset(BED);
    reset(CELL);
    M.position.set(0, baseM, 0);
    M.userData.explode(0);
    M.userData.liftBack(0);
    M.userData.pullBattery(0);
    for (const k in M.userData.L) {
      M.userData.L[k].visible = true;
      M.userData.L[k].position.set(0, 0, 0);
      M.userData.L[k].rotation.set(0, 0, 0);
    }
    const B = BED.userData;
    B.pillow.position.set(...B.pillowPos);
    B.pillow.rotation.set(0, 0, 0);
    CELL.userData.update(0, 0.5, 0);
    CAB.userData.setPath([
      [0, 0.02, 0],
      [0, 0.03, 0],
      [0, 0.04, 0],
    ]);
    screenKey = null;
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
    g.fillText(o.time || '23:00', 30, 34);
    const lv = o.signal ?? 4;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i < lv ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.25)';
      g.fillRect(222 + i * 11, 44 - (8 + i * 5), 8, 8 + i * 5);
    }
    const pct = o.pct ?? 100;
    g.strokeStyle = 'rgba(255,255,255,0.94)';
    g.lineWidth = 2.5;
    rr(g, 300, 23, 32, 20, 5);
    g.stroke();
    g.fillStyle = o.charging ? '#30d158' : 'rgba(255,255,255,0.94)';
    g.fillRect(303, 26, Math.max(2, (26 * pct) / 100), 14);
    g.fillStyle = 'rgba(255,255,255,0.94)';
    g.fillRect(334, 29, 3, 8);
    g.fillStyle = '#05060a';
    g.beginPath();
    g.arc(w / 2, 32, 10, 0, TAU);
    g.fill();
  }

  const bolt = (g, x, y, s, col) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(2, -10);
    g.lineTo(-6, 2);
    g.lineTo(-0.5, 2);
    g.lineTo(-2.5, 10);
    g.lineTo(6, -2);
    g.lineTo(0.5, -2);
    g.closePath();
    g.fill();
    g.restore();
  };

  /** Night lock screen while charging. o = { time: '23:00', pct: 0..100 } */
  function uiCharge(g, w, h, o = {}) {
    const pct = o.pct ?? 100;
    const full = pct >= 99.5;
    const col = full ? '#30d158' : '#64d2ff';
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, w * 0.4, h);
    bg.addColorStop(0, '#070b24');
    bg.addColorStop(0.55, '#141a4a');
    bg.addColorStop(1, '#2a1c55');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, 440, 0, w / 2, 440, 300);
    gr.addColorStop(0, full ? 'rgba(48,209,88,0.30)' : 'rgba(100,210,255,0.28)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = `800 104px ${DISPLAY}`;
    g.fillText(o.time || '23:00', w / 2, 176);
    g.font = `600 23px ${SANS}`;
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.fillText('Malam · Pengisian daya', w / 2, 246);
    const cx = w / 2;
    const cy = 440;
    const r = 118;
    g.lineCap = 'round';
    g.lineWidth = 22;
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
    g.strokeStyle = col;
    g.beginPath();
    g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (TAU * pct) / 100);
    g.stroke();
    const label = String(Math.round(pct));
    g.font = `800 78px ${DISPLAY}`;
    const lw = g.measureText(label).width;
    g.fillStyle = '#ffffff';
    g.fillText(label, cx - 12, cy - 2);
    g.font = `700 30px ${DISPLAY}`;
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.fillText('%', cx - 12 + lw / 2 + 14, cy + 12);
    bolt(g, cx, cy - 86, 1.6, col);
    g.font = `700 25px ${SANS}`;
    g.fillStyle = col;
    g.fillText(full ? 'Terisi penuh' : 'Mengisi daya…', cx, 622);
    if (full) {
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.font = `600 20px ${SANS}`;
      g.fillText('Tertahan di 100 %', cx, 656);
    }
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    statusBar(g, w, { time: o.time || '23:00', pct, charging: true });
    g.restore();
  }

  /** iPhone-style charge limit screen. o = { limit: 80..100 } */
  function uiLimit(g, w, h, o = {}) {
    const lim = o.limit ?? 80;
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#101426');
    bg.addColorStop(1, '#070912');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.strokeStyle = '#64d2ff';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(38, 78);
    g.lineTo(30, 86);
    g.lineTo(38, 94);
    g.stroke();
    g.fillStyle = '#64d2ff';
    g.font = `600 21px ${SANS}`;
    g.fillText('Pengaturan', 48, 87);
    g.fillStyle = '#ffffff';
    g.font = `800 40px ${DISPLAY}`;
    g.fillText('Baterai', 28, 140);
    const cx = w / 2;
    const cy = 318;
    const r = 98;
    const col = '#30d158';
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 240);
    gr.addColorStop(0, 'rgba(48,209,88,0.22)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.lineWidth = 20;
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
    g.strokeStyle = col;
    g.beginPath();
    g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (TAU * lim) / 100);
    g.stroke();
    g.textAlign = 'center';
    const label = String(Math.round(lim));
    g.font = `800 66px ${DISPLAY}`;
    const lw = g.measureText(label).width;
    g.fillStyle = '#ffffff';
    g.fillText(label, cx - 10, cy - 2);
    g.font = `700 26px ${DISPLAY}`;
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.fillText('%', cx - 10 + lw / 2 + 12, cy + 10);
    rr(g, 22, 486, w - 44, 168, 28);
    g.fillStyle = 'rgba(255,255,255,0.07)';
    g.fill();
    g.textAlign = 'left';
    g.fillStyle = '#ffffff';
    g.font = `700 23px ${SANS}`;
    g.fillText('Batas Pengisian Daya', 44, 526);
    const sx = 48;
    const sw = w - 96;
    const sy = 584;
    const f = (lim - 80) / 20;
    rr(g, sx, sy - 5, sw, 10, 5);
    g.fillStyle = 'rgba(255,255,255,0.18)';
    g.fill();
    rr(g, sx, sy - 5, Math.max(10, sw * f), 10, 5);
    g.fillStyle = col;
    g.fill();
    g.beginPath();
    g.arc(sx + sw * f, sy, 15, 0, TAU);
    g.fillStyle = '#ffffff';
    g.fill();
    g.font = `600 17px ${SANS}`;
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.textAlign = 'left';
    g.fillText('80', sx, sy + 36);
    g.textAlign = 'right';
    g.fillText('100', sx + sw, sy + 36);
    g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `500 18px ${SANS}`;
    g.fillText('Pengisian berhenti di batas ini.', 44, 690);
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    statusBar(g, w, { time: '23:00', pct: lim, charging: true });
    g.restore();
  }

  /** Samsung-style battery protection screen. o = { sel: 0 Dasar | 1 Adaptif | 2 Maksimum } */
  function uiProtect(g, w, h, o = {}) {
    const sel = o.sel ?? 2;
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0f1a22');
    bg.addColorStop(1, '#070a10');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = '#ffffff';
    g.font = `800 38px ${DISPLAY}`;
    g.fillText('Proteksi Baterai', 28, 104);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `500 19px ${SANS}`;
    g.fillText('Pilih cara mengisi daya', 28, 146);
    const rows = [
      ['Dasar', 'Berhenti di 100 %'],
      ['Adaptif', 'Ditunda sampai kamu bangun'],
      ['Maksimum', 'Berhenti di 80 %'],
    ];
    rows.forEach(([name, sub], i) => {
      const y = 196 + i * 132;
      const on = i === sel;
      rr(g, 22, y, w - 44, 112, 26);
      g.fillStyle = on ? 'rgba(48,209,88,0.16)' : 'rgba(255,255,255,0.06)';
      g.fill();
      if (on) {
        g.strokeStyle = 'rgba(48,209,88,0.8)';
        g.lineWidth = 2.5;
        g.stroke();
      }
      g.textAlign = 'left';
      g.fillStyle = on ? '#ffffff' : 'rgba(255,255,255,0.62)';
      g.font = `700 25px ${SANS}`;
      g.fillText(name, 46, y + 42);
      g.fillStyle = on ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.42)';
      g.font = `500 18px ${SANS}`;
      g.fillText(sub, 46, y + 76);
      g.strokeStyle = on ? '#30d158' : 'rgba(255,255,255,0.4)';
      g.lineWidth = 3;
      g.beginPath();
      g.arc(w - 62, y + 56, 14, 0, TAU);
      g.stroke();
      if (on) {
        g.fillStyle = '#30d158';
        g.beginPath();
        g.arc(w - 62, y + 56, 8, 0, TAU);
        g.fill();
      }
    });
    g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `500 18px ${SANS}`;
    g.fillText('Lebih awet, kapasitas sedikit turun.', 28, 622);
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    statusBar(g, w, { time: '23:00', pct: sel === 2 ? 80 : 100, charging: true });
    g.restore();
  }

  /** Closing question screen. */
  function uiAsk(g, w, h, t) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#2a1040');
    bg.addColorStop(1, '#070a18');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.textBaseline = 'middle';
    g.textAlign = 'center';
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `600 20px ${SANS}`;
    g.fillText('Kebiasaanmu', w / 2, 120);
    g.fillStyle = '#ffffff';
    g.font = `800 46px ${DISPLAY}`;
    g.fillText('Sampai berapa', w / 2, 178);
    g.fillStyle = '#f472b6';
    g.fillText('persen?', w / 2, 232);
    const cx = w / 2;
    const cy = 430;
    for (let i = 0; i < 3; i++) {
      const f = ((t * 0.7 + i / 3) % 1 + 1) % 1;
      g.beginPath();
      g.arc(cx, cy, 70 + f * 90, 0, TAU);
      g.strokeStyle = `rgba(244,114,182,${0.5 * (1 - f)})`;
      g.lineWidth = 3;
      g.stroke();
    }
    g.beginPath();
    g.arc(cx, cy, 70, 0, TAU);
    g.fillStyle = '#f472b6';
    g.fill();
    g.fillStyle = '#ffffff';
    g.font = `800 84px ${DISPLAY}`;
    g.fillText('?', cx, cy + 4);
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.font = `600 22px ${SANS}`;
    g.fillText('Tulis di komentar', cx, 620);
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
    statusBar(g, w, { time: '23:00', pct: 80 });
    g.restore();
  }

  return { root, M, CH, CAB, TB, BED, CELL, baseM, begin, at, screen, uiCharge, uiLimit, uiProtect, uiAsk, DIM, SCREEN_PX };
}
