// Stage objects for "HP Kena Air? Ini yang Harus Dilakukan": the modern phone, a glass of water, a bowl
// of rice, a hair dryer, a desk fan, a cloth, a case and a circuit board close-up, plus the screen UIs.
import { THREE, tex } from '../../web/engine/pro3d.js';
import { buildPhone, DIM, SCREEN_PX, buildGlass, buildBowl, buildDryer, buildFan, buildCloth, buildCase, buildBoard, buildCable, buildCharger } from './models.js';

export const FLOAT = 0.14;

export function buildStage(K) {
  const { ctx, P, mkCanvas, setFloorTex, SANS, MONO, DISPLAY, TAU } = K;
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
  const GLASS = buildGlass();
  const GLASS2 = buildGlass({ seed: 77, bubbles: 8, sea: true });
  const GLASS3 = buildGlass({ r: 1.2, h: 2.5, seed: 303, bubbles: 10 });
  const BOWL = buildBowl();
  const DRYER = buildDryer();
  const FAN = buildFan();
  const CLOTH = buildCloth();
  const CASE = buildCase(DIM, M.userData.AT);
  const BOARD = buildBoard();
  const CAB = buildCable({ r: 0.03, n: 40, color: '#737986' });
  const CH = buildCharger();
  root.add(M, GLASS, GLASS2, GLASS3, BOWL, DRYER, FAN, CLOTH, BOARD, CAB, CH);
  M.add(CASE); // the case sits in the phone's own frame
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
  const screen = (key, draw) => {
    if (key === screenKey) return;
    screenKey = key;
    M.userData.setScreen(draw);
  };

  /** Reset the stage. By default only the phone is shown, floating at the origin. */
  function begin(o = {}) {
    show(M, o.phone ?? true);
    show(GLASS, o.glass ?? false);
    show(GLASS2, o.glass2 ?? false);
    show(GLASS3, o.glass3 ?? false);
    show(BOWL, o.bowl ?? false);
    show(DRYER, o.dryer ?? false);
    show(FAN, o.fan ?? false);
    show(CLOTH, o.cloth ?? false);
    show(CASE, o.case ?? false);
    show(BOARD, o.board ?? false);
    show(CAB, o.cable ?? false);
    show(CH, o.charger ?? false);
    for (const x of [M, GLASS, GLASS2, GLASS3, BOWL, DRYER, FAN, CLOTH, BOARD, CAB, CH]) reset(x);
    M.position.set(0, baseM, 0);
    M.userData.explode(0);
    M.userData.liftBack(0);
    M.userData.pullBattery(0);
    for (const k in M.userData.L) {
      M.userData.L[k].visible = true;
      M.userData.L[k].position.set(0, 0, 0);
      M.userData.L[k].rotation.set(0, 0, 0);
    }
    for (const g of [GLASS, GLASS2, GLASS3]) {
      g.userData.setLevel(g.userData.level);
      g.userData.update(0, 0);
    }
    CASE.position.set(0, 0, 0);
    CASE.rotation.set(0, 0, 0);
    BOARD.userData.setWater(0);
    BOARD.userData.setMinerals(0);
    BOARD.userData.setCorrosion(0);
    BOARD.userData.setDamage(0);
    CAB.userData.setPath([
      [0, 0.02, 0],
      [0, 0.03, 0],
      [0, 0.04, 0],
    ]);
    screenKey = null;
  }

  // ---------------------------------------------------------------- water droplets (2D, drawn after the 3D layer)
  const sm = (x) => {
    const t = x < 0 ? 0 : x > 1 ? 1 : x;
    return t * t * (3 - 2 * t);
  };
  const DROPS = (() => {
    let s = 911;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    return Array.from({ length: 58 }, () => ({ x: (rnd() - 0.5) * (DIM.w - 0.16), y: (rnd() - 0.5) * (DIM.h - 0.16), r: 0.011 + rnd() * rnd() * 0.046, th: rnd(), ph: rnd() * TAU }));
  })();
  /**
   * Beads of water on the front glass. k = how many have appeared (0..1), slide = how far they have run
   * down and off (0..1). Light comes from the upper left: dark rim and sharp highlight there, a bright
   * crescent on the far side.
   */
  function drops(t, k = 1, slide = 0, o = {}) {
    if (k <= 0.001) return;
    const z = DIM.d / 2 + 0.002;
    const n = o.n ?? DROPS.length;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const d = DROPS[i];
      const a = sm((k * 1.3 - d.th) / 0.3);
      const sl = Math.max(0, slide * 1.5 - d.th * 0.5);
      const y = d.y - sl * sl * (1.3 + d.r * 22);
      if (y < -DIM.h / 2 + 0.04 || d.y > (o.maxY ?? 9)) continue;
      const p0 = P(...at(M, d.x, y, z));
      const p1 = P(...at(M, d.x + d.r, y, z));
      const rp = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      const fade = a * (1 - sm((sl - 0.78) / 0.22));
      if (!p0.vis || fade <= 0.01 || rp < 0.8) continue;
      const el = 1 + 0.5 * sm(sl * 2.4);
      const tw = 0.96 + 0.04 * Math.sin(t * 2.4 + d.ph);
      ctx.save();
      ctx.globalAlpha *= (o.alpha ?? 1) * fade;
      if (sl > 0.03) {
        // the wet trail a running bead leaves behind
        const p2 = P(...at(M, d.x, Math.min(DIM.h / 2 - 0.05, y + sl * sl * (1.3 + d.r * 22) * 0.85), z));
        ctx.strokeStyle = 'rgba(190,225,255,0.16)';
        ctx.lineWidth = Math.max(1, rp * 0.7);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p0.x, p0.y);
        ctx.stroke();
      }
      ctx.translate(p0.x, p0.y);
      ctx.scale(tw, tw * el);
      const g = ctx.createRadialGradient(rp * 0.3, rp * 0.36, rp * 0.08, 0, 0, rp);
      g.addColorStop(0, 'rgba(226,244,255,0.6)');
      g.addColorStop(0.55, 'rgba(150,202,242,0.28)');
      g.addColorStop(1, 'rgba(52,104,156,0.4)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rp, 0, TAU);
      ctx.fill();
      const lw = Math.max(1, rp * 0.13);
      ctx.lineWidth = lw;
      ctx.strokeStyle = 'rgba(6,18,38,0.42)';
      ctx.beginPath();
      ctx.arc(0, 0, rp - lw / 2, Math.PI * 0.72, Math.PI * 1.72);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.62)';
      ctx.beginPath();
      ctx.arc(0, 0, rp - lw / 2, -Math.PI * 0.28, Math.PI * 0.42);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.ellipse(-rp * 0.36, -rp * 0.4, Math.max(0.8, rp * 0.2), Math.max(0.6, rp * 0.13), -0.7, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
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
  const statusBar = (g, w, o = {}) => {
    g.textBaseline = 'middle';
    g.textAlign = 'left';
    g.fillStyle = 'rgba(255,255,255,0.94)';
    g.font = `700 21px ${SANS}`;
    g.fillText(o.time || '09:41', 30, 34);
    const lv = o.signal ?? 4;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i < lv ? 'rgba(255,255,255,0.94)' : 'rgba(255,255,255,0.25)';
      g.fillRect(222 + i * 11, 44 - (8 + i * 5), 8, 8 + i * 5);
    }
    const pct = o.pct ?? 72;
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
  };
  const bar = (g, w, h) => {
    rr(g, w / 2 - 60, h - 24, 120, 6, 3);
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.fill();
  };
  const dropIcon = (g, x, y, s, col) => {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(0, -11);
    g.bezierCurveTo(7, -2, 9, 3, 9, 6);
    g.arc(0, 6, 9, 0, Math.PI);
    g.bezierCurveTo(-9, 3, -7, -2, 0, -11);
    g.closePath();
    g.fill();
    g.restore();
  };
  const boltIcon = (g, x, y, s, col) => {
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

  /** Home screen. */
  function uiHome(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, w * 0.5, h);
    bg.addColorStop(0, '#0d1b3a');
    bg.addColorStop(0.6, '#152a52');
    bg.addColorStop(1, '#0a1226');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const cols = ['#4da3ff', '#34d399', '#ffc53d', '#f472b6', '#a78bfa', '#ff7a45'];
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 4; c++) {
        rr(g, 34 + c * 76, 110 + r * 92, 64, 64, 17);
        g.fillStyle = cols[(r * 3 + c) % cols.length];
        g.globalAlpha = 0.85;
        g.fill();
        g.globalAlpha = 1;
      }
    g.fillStyle = 'rgba(255,255,255,0.16)';
    rr(g, 26, h - 130, w - 52, 84, 26);
    g.fill();
    bar(g, w, h);
    statusBar(g, w);
    g.restore();
  }

  /** Power-off slider: k = 0..1 drag. */
  function uiPower(g, w, h, k = 0, dark = 0) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#101425');
    bg.addColorStop(1, '#070910');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.font = `800 44px ${DISPLAY}`;
    g.fillText('Matikan', w / 2, 250);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `500 21px ${SANS}`;
    g.fillText('Geser untuk mematikan', w / 2, 300);
    const sx = 40;
    const sw = w - 80;
    rr(g, sx, 380, sw, 84, 42);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fill();
    const kx = sx + 8 + (sw - 84) * Math.max(0, Math.min(1, k));
    rr(g, kx, 388, 68, 68, 34);
    g.fillStyle = '#ff5d73';
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(kx + 26, 404);
    g.lineTo(kx + 26, 440);
    g.moveTo(kx + 42, 404);
    g.lineTo(kx + 42, 440);
    g.stroke();
    bar(g, w, h);
    statusBar(g, w);
    if (dark > 0) {
      g.fillStyle = `rgba(3,4,7,${Math.min(1, dark)})`;
      g.fillRect(0, 0, w, h);
    }
    g.restore();
  }

  /** Dark screen with a single glyph: the phone is off. */
  function uiOff(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    g.fillStyle = '#030407';
    g.fillRect(0, 0, w, h);
    g.restore();
  }

  /** "Liquid detected" alert, as on iPhone. */
  function uiWet(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    g.fillStyle = '#04060b';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.07)';
    rr(g, 26, 150, w - 52, 400, 30);
    g.fill();
    dropIcon(g, w / 2, 230, 4.4, '#64d2ff');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.font = `700 30px ${SANS}`;
    g.fillText('Cairan terdeteksi', w / 2, 320);
    g.fillStyle = 'rgba(255,255,255,0.68)';
    g.font = `500 19px ${SANS}`;
    g.fillText('Konektor tidak dapat diisi', w / 2, 366);
    g.fillText('daya. Keringkan sebelum', w / 2, 394);
    g.fillText('menghubungkan kabel.', w / 2, 422);
    g.strokeStyle = 'rgba(255,255,255,0.2)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(46, 462);
    g.lineTo(w - 46, 462);
    g.stroke();
    g.fillStyle = '#64d2ff';
    g.font = `600 20px ${SANS}`;
    g.fillText('Matikan', w / 2, 506);
    bar(g, w, h);
    statusBar(g, w);
    g.restore();
  }

  /** Drying wait screen: k = 0..1 progress of the wait bar. */
  function uiDry(g, w, h, k = 0) {
    g.save();
    rr(g, 0, 0, w, h, 38);
    g.clip();
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0c1a1c');
    bg.addColorStop(1, '#060a0e');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = 300;
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 3;
      g.beginPath();
      g.arc(cx, cy, 92, a, a + 1.3);
      g.strokeStyle = `rgba(52,211,153,${0.9 - i * 0.25})`;
      g.lineWidth = 12;
      g.lineCap = 'round';
      g.stroke();
    }
    dropIcon(g, cx, cy, 3, '#34d399');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffffff';
    g.font = `800 40px ${DISPLAY}`;
    g.fillText('Menunggu kering', cx, 452);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.font = `500 20px ${SANS}`;
    g.fillText('Jangan hubungkan kabel', cx, 498);
    rr(g, 50, 560, w - 100, 12, 6);
    g.fillStyle = 'rgba(255,255,255,0.14)';
    g.fill();
    rr(g, 50, 560, Math.max(12, (w - 100) * Math.max(0, Math.min(1, k))), 12, 6);
    g.fillStyle = '#34d399';
    g.fill();
    bar(g, w, h);
    statusBar(g, w);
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
    g.fillText('Pengalamanmu', w / 2, 120);
    g.fillStyle = '#ffffff';
    g.font = `800 46px ${DISPLAY}`;
    g.fillText('HP kamu pernah', w / 2, 178);
    g.fillStyle = '#f472b6';
    g.fillText('kena air?', w / 2, 232);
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
    g.fillText('Ceritakan di komentar', cx, 620);
    bar(g, w, h);
    statusBar(g, w);
    g.restore();
  }

  return { root, M, GLASS, GLASS2, GLASS3, BOWL, DRYER, FAN, CLOTH, CASE, BOARD, CAB, CH, baseM, begin, at, screen, drops, uiHome, uiPower, uiOff, uiWet, uiDry, uiAsk, DIM, SCREEN_PX };
}
