import * as THREE from 'three';
import { createDesk } from './desk.js';
import { createMicro } from './micro.js';
import { createOverlay } from './overlay.js';
import { ED, CW, SEMIS, TRAP, LINES } from './editor.js';
import { plx, ply } from './plate.js';
import { prepare } from './code.js';
import { clamp, lerp, prog, pop, easeOut, easeInOut, easeOutBack, flash } from './util.js';

const W = 1080;
const H = 1920;
const STAGE_Y = 838;
const TAN = Math.tan((20 * Math.PI) / 180);
const MON = { x: 0, y: 0.84, z: -0.36, sw: 0.76, sh: (0.76 * 16) / 9 };
const KX = MON.sw / ED.W;
const SZ = MON.z + 0.026;

const glc = document.getElementById('gl');
const out = document.getElementById('out');
const ctx = out.getContext('2d');

let T = null;
const SENT = {};
const CH = {};
const s0 = (id) => SENT[id].start;
const s1 = (id) => SENT[id].end;
const w0 = (id, i) => SENT[id].words[Math.min(i, SENT[id].words.length - 1)].s;

const EVENTS = [];
const ev = (type, t, o = {}) => {
  if (t >= 0 && t < T.total) EVENTS.push({ type, t: Math.round(t * 1000) / 1000, ...o });
};

// ---------- camera helpers ----------
function shot(px, py, s, ax = 0, ay = 0) {
  const d = ((H / s) * KX) / (2 * TAN);
  const lx = MON.x + (px - ED.W / 2) * KX;
  const ly = MON.y + (ED.H / 2 - py) * KX;
  const cy = ly - ((H / 2 - STAGE_Y) / s) * KX;
  return { pos: [lx + ax, cy + ay, SZ + d], look: [lx, cy, SZ] };
}

function mshot(px, py, s, ax = 0, ay = 0) {
  const K = 1 / 1000;
  const d = ((H / s) * K) / (2 * TAN);
  const lx = plx(px);
  const ly = ply(py);
  const cy = ly - ((H / 2 - STAGE_Y) / s) * K;
  return { pos: [lx + ax, cy + ay, d], look: [lx, cy, 0] };
}

function mixShot(a, b, k) {
  return {
    pos: a.pos.map((v, i) => lerp(v, b.pos[i], k)),
    look: a.look.map((v, i) => lerp(v, b.look[i], k)),
  };
}

function track(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [ta, a] = keys[i];
    const [tb, b] = keys[i + 1];
    if (t < tb) return mixShot(a, b, easeInOut(prog(t, ta, tb)));
  }
  return keys[keys.length - 1][1];
}

// ---------- timeline ----------
const TL = {};
let DKEYS = [];
let MKEYS = [];
let c2 = null;
let c3 = null;
let c4 = null;
let c5 = null;
let c6 = null;

function buildTimeline() {
  c2 = CH.c2;
  c3 = CH.c3;
  c4 = CH.c4;
  c5 = CH.c5;
  c6 = CH.c6;
  const n = SEMIS.length;

  TL.del = SEMIS.map((_, i) => w0('c1s2', 2) + ((s1('c1s2') - 0.1 - w0('c1s2', 2)) * i) / (n - 1));
  TL.fly = 0.75;
  const i0 = s0('c1s7') + 0.35;
  const i1 = s1('c1s7') - 0.25;
  TL.ins = SEMIS.map((_, i) => i0 + ((i1 - i0) * i) / (n - 1));
  TL.ret = SEMIS.map((_, i) => s0('c5s1') + 0.15 + (1.3 * i) / (n - 1));
  TL.wave = SEMIS.map((_, i) => w0('c5s2', 3) + i * 0.085);
  TL.warnT = w0('c1s8', 3);

  const b0 = s0('c5s5');
  const b1 = s1('c5s5') + 0.35;
  TL.scan = [b0, b1];
  TL.hit = {};
  SEMIS.forEach((sm, i) => {
    if (sm.line < 4) {
      const per = (b1 - b0) / 4;
      TL.hit[i] = b0 + sm.line * per + (per * sm.col) / (LINES[sm.line].text.length + 1);
    }
  });

  TL.A_INS = [w0('c2s5', 4), w0('c2s5', 6), s0('c2s6') + 0.35, w0('c2s6', 4), w0('c2s7', 4)];
  TL.scanA = [s0('c2s2'), s0('c2s3') + 0.15];

  const A = { pos: [0.95, 1.5, 3.75], look: [0, 0.6, -0.1] };
  const B = shot(480, 600, 1.12, 0.12, 0.05);
  const D = shot(480, 2100, 0.95, -0.1, 0.03);
  const F = shot(480, 1256, 1.25, 0.08, 0.02);
  const F2 = shot(430, 1290, 2.6);
  const G = shot(480, 640, 1.12, -0.1, 0.04);
  const M = shot(480, 900, 0.72, 0.25, 0.1);
  const SHEET = shot(720, 869, 0.7);
  const KEY = { pos: [0.62, 0.42, 1.05], look: [0.34, 0.0, 0.36] };
  DKEYS = [
    [0, A],
    [0.5, A],
    [s0('c1s1') + 1.6, B],
    [s0('c1s3'), B],
    [s0('c1s4') + 0.1, D],
    [s0('c1s7') - 0.2, D],
    [s0('c1s7') + 0.9, B],
    [s0('c1s8'), B],
    [s0('c1s8') + 0.9, F],
    [c2.start - 0.55, F],
    [c2.start + 0.05, F2],
    [c5.start - 0.3, A],
    [s0('c5s1') + 0.2, A],
    [s0('c5s1') + 1.9, G],
    [s0('c5s6'), G],
    [s0('c5s6') + 1.2, M],
    [c6.start - 0.3, M],
    [s0('c6s1') + 0.8, SHEET],
    [s0('c6s6') - 0.25, SHEET],
    [s0('c6s6') + 1.0, KEY],
    [T.total, KEY],
  ];

  const M0 = mshot(625, 450, 0.6, 1.1, 0.35);
  const M1 = mshot(625, 450, 0.864);
  const M2 = mshot(590, 450, 0.9, -0.35, 0.1);
  const M3 = mshot(625, 450, 0.82, 0.25, 0.12);
  const M4 = mshot(625, 450, 0.864, -0.12, 0.04);
  const M5 = mshot(625, 450, 0.66, 0.35, 0.22);
  MKEYS = [
    [c2.start - 0.3, M0],
    [s0('c2s2'), M1],
    [c3.start - 0.2, M1],
    [s0('c3s1') + 0.8, M2],
    [c4.start - 0.2, M2],
    [s0('c4s1') + 0.6, M3],
    [s0('c4s6') - 0.3, M3],
    [s0('c4s6') + 0.7, M4],
    [s0('c4s9'), M4],
    [s1('c4s9'), M5],
    [c5.start, M5],
  ];

  // ----- sound events -----
  ev('whoosh', 0.15);
  TL.del.forEach((td, i) => {
    ev('keypop', td, { p: 12 - i, gain: 0.8 });
    ev('tick', td + TL.fly, { gain: 0.7 });
  });
  ev('pop', s0('c1s4') + 0.1);
  ev('pop', s0('c1s4') + 0.75);
  ev('ding', s0('c1s5') + 0.25);
  [0.1, 0.5, 0.9].forEach((d) => ev('tick', s0('c1s6') + d));
  TL.ins.forEach((ti, i) => ev('keypop', ti, { p: i, gain: 0.7 }));
  ev('thud', TL.warnT);
  ev('whoosh', c2.start - 0.3);

  const [sa0, sa1] = TL.scanA;
  A_L[0].toks.forEach((tk) => {
    if (tk.type !== 'space') ev('tick', sa0 + (tk.col / 20) * (sa1 - sa0), { gain: 0.8 });
  });
  ev('keypop', s0('c2s3') + 0.1, { p: -5 });
  ev('pop', s0('c2s3') + 0.35);
  ev('whoosh', s0('c2s4') + 0.1, { gain: 0.6 });
  ev('pop', s0('c2s4') + 0.6);
  ev('thud', w0('c2s5', 0), { gain: 0.5 });
  TL.A_INS.forEach((ti, j) => ev('keypop', ti, { p: j * 2 }));
  ev('chime', w0('c2s8', 3));
  ev('ding', s0('c2s9') + 0.3);

  ev('whoosh', c3.start - 0.2);
  ev('pop', w0('c3s2', 2));
  ev('pop', w0('c3s2', 7));
  ev('pop', w0('c3s2', 9));
  ev('thud', s0('c3s3') + 0.25);
  ev('pop', s0('c3s4') + 0.1);
  ev('pop', s0('c3s5'));
  ev('keypop', w0('c3s5', 4), { p: -5 });
  ev('pop', s0('c3s6') + 0.1);
  ev('whoosh', s0('c3s7') + 0.1, { gain: 0.6 });
  ev('pop', s0('c3s7') + 0.5);
  ev('error', w0('c3s8', 1));
  ev('tick', w0('c3s9', 6));
  ev('keypop', w0('c3s9', 8), { p: 0 });
  ev('thud', w0('c3s10', 5));
  ev('pop', w0('c3s11', 2));

  ev('whoosh', c4.start - 0.2);
  ev('ding', w0('c4s1', 6));
  ev('pop', w0('c4s2', 6));
  ev('tick', w0('c4s2', 6) + 0.3);
  ev('pop', s0('c4s3'));
  ev('error', w0('c4s4', 1));
  ev('thud', s0('c4s5'));
  ev('whoosh', s0('c4s6') - 0.25);
  ev('pop', w0('c4s6', 5));
  ev('pop', w0('c4s6', 5) + 0.15);
  ev('whoosh', s0('c4s7') + 0.1, { gain: 0.6 });
  ev('pop', w0('c4s7', 5));
  ev('pop', w0('c4s7', 6) + 0.1);
  ev('ding', w0('c4s7', 8));
  ev('error', s0('c4s8') + 0.25);
  ev('pop', w0('c4s9', 5));

  ev('whoosh', c5.start - 0.3);
  TL.ret.forEach((ti, i) => ev('keypop', ti, { p: i, gain: 0.7 }));
  TL.wave.forEach((ti) => ev('tick', ti, { gain: 0.6 }));
  ev('pop', s0('c5s3'));
  ev('pop', w0('c5s3', 5));
  ev('pop', w0('c5s4', 4));
  Object.values(TL.hit).forEach((ti) => ev('tick', ti));
  ev('pop', s0('c5s6') + 0.1);

  ev('whoosh', c6.start - 0.2);
  ev('pop', w0('c6s2', 1));
  [4, 6, 9].forEach((i) => ev('keypop', w0('c6s2', i), { p: i - 4 }));
  ev('pop', w0('c6s3', 1));
  [3, 4, 6].forEach((i) => ev('keypop', w0('c6s3', i), { p: 0 }));
  ev('keypop', w0('c6s3', 10), { p: -5 });
  ev('pop', s0('c6s4') + 0.1);
  ev('ding', w0('c6s4', 3));
  [0, 1, 3].forEach((i) => ev('tick', w0('c6s5', i)));
  ev('whoosh', s0('c6s6') - 0.25);
  ev('click', w0('c6s6', 5));
  ev('chime', T.total - 1.6);
  EVENTS.sort((a, b) => a.t - b.t);
}

function deskW(t) {
  const a = c2.start;
  const b = c5.start;
  if (t < a - 0.25) return 1;
  if (t < a + 0.25) return 1 - easeInOut(prog(t, a - 0.25, a + 0.25));
  if (t < b - 0.3) return 0;
  if (t < b + 0.3) return easeInOut(prog(t, b - 0.3, b + 0.3));
  return 1;
}

// ---------- desk scene ----------
function editorState(t) {
  const st = {
    lineShift: 0,
    bandK: 0,
    warn: 0,
    semi: SEMIS.map(() => ({ a: 1, flash: 0, pulse: 0, ghost: 0 })),
    checks: [],
    beam: { a: 0, line: 0, col: 0 },
    stamp: { k: 0, line: 1, col: LINES[1].text.length + 1, text: '0 TEBAKAN' },
    term: 0,
    termLines: [],
    sheet: 0,
    rule1: 0,
    chip1: [0, 0, 0],
    rule2: 0,
    chip2: [0, 0, 0],
    enter2: 0,
    rule3: 0,
    ok: 0,
    foot: [0, 0, 0],
    tint: { color: '#ff3b30', a: 0 },
  };
  SEMIS.forEach((sm, i) => {
    const q = st.semi[i];
    if (t >= TL.del[i]) {
      q.a = 1 - prog(t, TL.del[i], TL.del[i] + 0.12);
      q.flash = flash(t, TL.del[i], 0.4);
      q.ghost = prog(t, TL.del[i] + 0.1, TL.del[i] + 0.3);
    }
    if (t >= TL.ins[i]) {
      q.a = Math.max(q.a, prog(t, TL.ins[i], TL.ins[i] + 0.2));
      q.ghost = 1 - prog(t, TL.ins[i], TL.ins[i] + 0.2);
    }
    q.pulse = Math.max(q.pulse, flash(t, TL.ins[i], 0.55), flash(t, TL.ret[i], 0.55), flash(t, TL.wave[i], 0.45));
    if (TL.hit[i] !== undefined) q.pulse = Math.max(q.pulse, flash(t, TL.hit[i], 0.4));
  });

  st.lineShift = easeInOut(prog(t, s0('c1s9') + 0.15, s0('c1s9') + 0.95)) * (1 - easeInOut(prog(t, s0('c5s1') + 0.2, s0('c5s1') + 1.0)));
  const warn = prog(t, TL.warnT, TL.warnT + 0.25) * (1 - prog(t, c2.start, c2.start + 0.3));
  st.warn = warn * (t > s0('c1s9') ? 0.72 + 0.28 * Math.sin(t * 9) : 1);
  st.tint.a = 0.22 * flash(t, TL.warnT, 0.6) + 0.1 * st.warn * (0.5 + 0.5 * Math.sin(t * 9));

  st.term = easeOut(prog(t, s0('c1s4') - 0.3, s0('c1s4') + 0.2)) * (1 - easeInOut(prog(t, s0('c1s8') - 0.5, s0('c1s8') + 0.1)));
  st.termLines = [
    { k: pop(t, s0('c1s4') + 0.1), text: '$ node app.js', color: '#e6e6f0' },
    { k: pop(t, s0('c1s4') + 0.75) * (1 - prog(t, s0('c1s5') - 0.05, s0('c1s5') + 0.15)), text: 'SyntaxError?', color: '#ffd60a', icon: 'warn' },
    { k: pop(t, s0('c1s5') + 0.25), text: 'Selesai. 0 error', color: '#30d158', icon: 'check' },
    { k: pop(t, s0('c1s6') + 0.1), text: 'Budi', color: '#e6e6f0' },
    { k: pop(t, s0('c1s6') + 0.5), text: 'Halo, Budi', color: '#e6e6f0' },
    { k: pop(t, s0('c1s6') + 0.9), text: '10', color: '#e6e6f0' },
  ];

  st.bandK = prog(t, w0('c5s2', 3), w0('c5s2', 3) + 0.4) * (1 - prog(t, c6.start - 0.2, c6.start + 0.2));
  st.checks = [0, 1, 2, 3].map((i) => pop(t, TL.wave[i] + 0.2, 0.25) * (1 - prog(t, c6.start - 0.2, c6.start)));
  st.stamp.k = pop(t, w0('c5s4', 4), 0.3) * (1 - prog(t, c6.start - 0.2, c6.start + 0.1));

  const [b0, b1] = TL.scan;
  if (t >= b0 && t < b1 + 0.2) {
    const per = (b1 - b0) / 4;
    const li = Math.min(3, Math.floor((t - b0) / per));
    const u = clamp((t - b0 - li * per) / per);
    st.beam = { a: prog(t, b0, b0 + 0.15) * (1 - prog(t, b1, b1 + 0.2)), line: li, col: u * (LINES[li].text.length + 1) };
  }

  st.sheet = prog(t, s0('c6s1') - 0.1, s0('c6s1') + 0.4);
  st.rule1 = pop(t, w0('c6s2', 1), 0.35);
  st.chip1 = [pop(t, w0('c6s2', 4), 0.3), pop(t, w0('c6s2', 6), 0.3), pop(t, w0('c6s2', 9), 0.3)];
  st.rule2 = pop(t, w0('c6s3', 1), 0.35);
  st.chip2 = [pop(t, w0('c6s3', 3), 0.3), pop(t, w0('c6s3', 4), 0.3), pop(t, w0('c6s3', 6), 0.3)];
  st.enter2 = pop(t, w0('c6s3', 10), 0.3);
  st.rule3 = pop(t, s0('c6s4') + 0.1, 0.35);
  st.ok = pop(t, w0('c6s4', 3), 0.35);
  st.foot = [pop(t, w0('c6s5', 0), 0.3), pop(t, w0('c6s5', 1), 0.3), pop(t, w0('c6s5', 3), 0.3)];
  return st;
}

function deskState(t) {
  const cam = track(DKEYS, t);
  let glow = 0;
  let glowColor = '#30d158';
  if (t >= s0('c1s7') - 0.1 && t < s0('c1s8')) {
    glow = prog(t, s0('c1s7'), s0('c1s7') + 0.3) * (1 - prog(t, s0('c1s8') - 0.5, s0('c1s8')));
  } else if (t >= s0('c1s8') && t < c2.start + 0.3) {
    glow = prog(t, TL.warnT, TL.warnT + 0.3) * (0.6 + 0.4 * Math.sin(t * 9));
    glowColor = '#ff3b30';
  } else if (t >= c5.start - 0.3 && t < s0('c5s2')) {
    glow = prog(t, s0('c5s1'), s0('c5s1') + 0.3) * (1 - prog(t, s0('c5s2') - 0.3, s0('c5s2')));
    glowColor = '#ffd60a';
  }
  const tp = w0('c6s6', 5);
  return {
    editor: editorState(t),
    cam: {
      pos: [cam.pos[0] + 0.018 * Math.sin(t * 0.45), cam.pos[1] + 0.009 * Math.sin(t * 0.31), cam.pos[2]],
      look: cam.look,
    },
    caps: SEMIS.map((_, i) => {
      const td = TL.del[i];
      const land = td + TL.fly;
      return {
        p: prog(t, td, land),
        back: prog(t, TL.ret[i], TL.ret[i] + 0.7),
        landT: t > land ? t - land : 0,
        glow: Math.max(flash(t, land, 0.4) * 0.8, flash(t, TL.ret[i], 0.4)),
      };
    }),
    glow,
    glowColor,
    enterGlow: prog(t, s0('c6s6') - 0.1, s0('c6s6') + 0.6) * (0.75 + 0.25 * Math.sin(t * 8)),
    enterPress: prog(t, tp - 0.05, tp + 0.06) * (1 - prog(t, tp + 0.06, tp + 0.25)),
  };
}

// ---------- micro scene ----------
const AX = 80;
const ACW = 39.6;
const AFS = 66;
const A_SRC = ['const nama = "Budi"', 'let umur = 28', 'function sapa() {', '  return "Halo"', '}', 'console.log(sapa())'];
const A_L = prepare(A_SRC);
const A_L2 = prepare(A_SRC.map((l) => l + ';'));
const AY = (i) => 190 + i * 118;
const A_END = [[0, 20], [1, 13], [2, 16], [4, 1], [5, 20]];
const A_BLK = [0, 1, 2, 3, 5];

const B_SRC = ['function buatUser() {', '  return', '  {', '    nama: nama', '  }', '}'];
const B_L = prepare(B_SRC);
const BY = (i) => 190 + i * 118;
const RET_X0 = AX + 2 * ACW;
const RET_XE = AX + 8 * ACW;
const C_A = prepare(['return { nama: nama }'])[0];
const C_B = prepare(['return;'])[0];

const D_SRC = ['const total = 100', '(harga + diskon).toFixed(0)'];
const D_L = prepare(D_SRC);
const D_J = prepare(['const total = 100(harga + diskon).toFixed(0)'])[0];
const DY = [300, 418];

function blk(st, i, px, py, a, k, glow = 0) {
  st.blocks[i] = { x: plx(px), y: ply(py), s: lerp(0.35, 1, easeOutBack(clamp(k))), a, rz: 0, glow };
}

function beamA(t) {
  const [sa0, sa1] = TL.scanA;
  if (t < sa0 - 0.2) return null;
  if (t < sa1) return { a: prog(t, sa0 - 0.2, sa0), line: 0, col: 20 * prog(t, sa0, sa1) };
  if (t < s0('c2s6') - 0.15) return { a: 1, line: 0, col: 20 };
  if (t < w0('c2s6', 3) - 0.1) return { a: prog(t, s0('c2s6') - 0.15, s0('c2s6') + 0.05), line: 2, col: 16 };
  if (t < s0('c2s7') - 0.15) return { a: 1, line: 4, col: 1 };
  if (t < s0('c2s8') - 0.1) return { a: prog(t, s0('c2s7') - 0.15, s0('c2s7') + 0.05), line: 5, col: 20 };
  return { a: 1 - prog(t, s0('c2s8') - 0.1, s0('c2s8') + 0.2), line: 5, col: 20 };
}

function plateA(t, st) {
  const k = easeOut(prog(t, c2.start - 0.1, c2.start + 0.5)) * (1 - prog(t, c3.start - 0.3, c3.start - 0.05));
  if (k <= 0) return;
  const sw = prog(t, s0('c2s9') + 0.1, s0('c2s9') + 0.5);
  const p = { k, title: 'MESIN BACA KODE · app.js', lines: [], boxes: [], ghosts: [], arrows: [], bubbles: [], tags: [], glows: [] };
  const src = sw > 0.5 ? A_L2 : A_L;
  src.forEach((ln, i) => p.lines.push({ ln, x: AX, y: AY(i), cw: ACW, fs: AFS, a: 1 }));
  if (sw > 0.5) {
    src.forEach((ln, i) =>
      ln.toks.forEach((tk) => {
        if (tk.semi) p.boxes.push({ x: AX + tk.col * ACW, y: AY(i), w: ACW, a: (sw - 0.5) * 2, color: '#ffd60a', fill: 0.3 });
      }),
    );
  }
  const [sa0, sa1] = TL.scanA;
  const b = beamA(t);
  if (b && t < sa1 + 0.4) {
    A_L[0].toks.forEach((tk) => {
      if (tk.type === 'space') return;
      const ts = sa0 + (tk.col / 20) * (sa1 - sa0);
      const te = sa0 + ((tk.col + tk.text.length) / 20) * (sa1 - sa0);
      const a = prog(t, ts - 0.03, ts + 0.03) * (1 - prog(t, te, te + 0.3));
      if (a > 0) p.boxes.push({ x: AX + tk.col * ACW, y: AY(0), w: tk.text.length * ACW, a, color: '#4dd0e1', fill: 0.28 });
    });
  }
  if (b) p.beam = { a: b.a, x: AX + b.col * ACW, y0: AY(b.line) - 62, y1: AY(b.line) + 20, bx0: AX };

  const xe0 = AX + 20 * ACW;
  const te = s0('c2s3') + 0.1;
  const ent = pop(t, te, 0.25) * (1 - prog(t, TL.A_INS[0] - 0.1, TL.A_INS[0] + 0.1));
  if (ent > 0) blk(st, 4, xe0 + 20, AY(0) - 17, ent, prog(t, te, te + 0.3), flash(t, te, 0.6));
  const q = pop(t, s0('c2s3') + 0.35, 0.3) * (1 - prog(t, TL.A_INS[0] - 0.25, TL.A_INS[0] - 0.05));
  if (q > 0) p.bubbles.push({ x: xe0 + 78, y: AY(0) - 66, text: '?', color: '#ffd60a', k: q });
  const ar = {
    x1: xe0 + 8,
    y1: AY(0) + 16,
    cx: 930,
    cy: 250,
    x2: AX + 13 * ACW + 30,
    y2: AY(1) - 6,
    p: easeOut(prog(t, s0('c2s4') + 0.1, s0('c2s4') + 0.9)),
    a: 1 - prog(t, TL.A_INS[0] - 0.35, TL.A_INS[0] - 0.05),
    color: '#ffd60a',
    dash: true,
    broken: prog(t, w0('c2s5', 0), w0('c2s5', 0) + 0.2),
  };
  if (ar.p > 0 && ar.a > 0) p.arrows.push(ar);
  const lj = pop(t, s0('c2s4') + 0.6, 0.3) * (1 - prog(t, TL.A_INS[0] - 0.35, TL.A_INS[0] - 0.05));
  if (lj > 0) p.bubbles.push({ x: 950, y: 250, text: 'LANJUTAN?', color: '#ffd60a', k: lj });

  A_END.forEach(([li, col], j) => {
    const xe = AX + col * ACW;
    const ti = TL.A_INS[j];
    const ga = prog(t, ti - 0.3, ti - 0.1) * (1 - prog(t, ti, ti + 0.15));
    if (ga > 0) p.ghosts.push({ x: xe + 20, y: AY(li), fs: AFS, a: ga });
    const ba = pop(t, ti, 0.12) * (1 - sw);
    if (ba > 0) blk(st, A_BLK[j], xe + 20, AY(li) - 17, ba, prog(t, ti, ti + 0.3), Math.max(flash(t, ti, 0.55), 0.35 * prog(t, s0('c2s8'), s0('c2s8') + 0.3)));
  });
  st.plates.push(p);
}

function plateB(t, st) {
  const cards = prog(t, s0('c3s2') - 0.2, s0('c3s2') + 0.1) * (1 - prog(t, s0('c3s4') - 0.2, s0('c3s4') + 0.15));
  const k = easeOut(prog(t, c3.start - 0.05, c3.start + 0.45)) * (1 - prog(t, c4.start - 0.3, c4.start - 0.05)) * (1 - cards);
  if (k > 0) {
    const p = { k, title: 'app.js · TANPA TITIK KOMA', lines: [], boxes: [], ghosts: [], arrows: [], bubbles: [], tags: [], glows: [] };
    const dim = 1 - 0.7 * prog(t, s0('c3s11'), s0('c3s11') + 0.4);
    B_L.forEach((ln, i) => p.lines.push({ ln, x: AX, y: BY(i), cw: ACW, fs: AFS, a: i >= 2 && i <= 4 ? dim : 1 }));

    const sweep = prog(t, c3.start + 0.25, s0('c3s2') - 0.3);
    if (t < s0('c3s2') - 0.2 && sweep < 1) {
      p.beam = { a: prog(t, c3.start + 0.25, c3.start + 0.45), x: AX + 21 * ACW * sweep, y0: BY(0) - 62, y1: BY(0) + 20, bx0: AX };
    }
    const retBox = pop(t, s0('c3s5'), 0.25) * (1 - prog(t, s0('c3s9') - 0.2, s0('c3s9')));
    if (retBox > 0) p.boxes.push({ x: RET_X0, y: BY(1), w: 6 * ACW, a: retBox, color: '#82aaff', fill: 0.22, stroke: true });
    const bm = pop(t, s0('c3s5'), 0.25) * (1 - prog(t, s0('c3s6'), s0('c3s6') + 0.2));
    if (bm > 0) p.beam = { a: bm, x: RET_XE, y0: BY(1) - 62, y1: BY(1) + 20, bx0: RET_X0 };

    const te = w0('c3s5', 4);
    const ent = pop(t, te, 0.2) * (1 - prog(t, s0('c3s7') - 0.15, s0('c3s7') + 0.1));
    if (ent > 0) blk(st, 4, RET_XE + 62, BY(1) - 17, ent, prog(t, te, te + 0.3), flash(t, te, 0.6));

    const br = pop(t, s0('c3s6') + 0.1, 0.3);
    if (br > 0) p.bracket = { x: 58, y0: BY(2) - 58, y1: BY(4) + 8, a: br, color: t < s0('c3s11') ? '#82aaff' : '#ff453a' };

    const ap = easeOut(prog(t, s0('c3s7') + 0.1, s0('c3s7') + 0.9));
    const aa = 1 - prog(t, s0('c3s9') - 0.1, s0('c3s9') + 0.2);
    if (ap > 0 && aa > 0) {
      p.arrows.push({
        x1: RET_XE + 10,
        y1: BY(1) - 8,
        cx: 560,
        cy: 390,
        x2: 232,
        y2: BY(2) + 12,
        p: ap,
        a: aa,
        color: '#30d158',
        broken: prog(t, w0('c3s8', 1), w0('c3s8', 1) + 0.2),
      });
    }
    const b1 = pop(t, s0('c3s7') + 0.5, 0.3) * (1 - prog(t, w0('c3s8', 1) - 0.1, w0('c3s8', 1) + 0.1));
    if (b1 > 0) p.bubbles.push({ x: 600, y: 372, text: 'EKSPEKTASI: OBJEK', color: '#30d158', k: b1 });
    const b2 = pop(t, w0('c3s8', 1) + 0.1, 0.3) * (1 - prog(t, s0('c3s9') - 0.1, s0('c3s9') + 0.15));
    if (b2 > 0) p.bubbles.push({ x: 600, y: 372, text: 'TIDAK!', color: '#ff453a', textColor: '#fff', k: b2 });

    const t9 = w0('c3s9', 6);
    const bm9 = pop(t, t9 - 0.1, 0.2) * (1 - prog(t, s1('c3s9') + 0.1, s1('c3s9') + 0.4));
    if (bm9 > 0) p.beam = { a: bm9, x: RET_XE + 20, y0: BY(1) - 62, y1: BY(1) + 20, bx0: RET_X0 };
    const g9 = prog(t, w0('c3s9', 7), w0('c3s9', 7) + 0.15) * (1 - prog(t, w0('c3s9', 8), w0('c3s9', 8) + 0.15));
    if (g9 > 0) p.ghosts.push({ x: RET_XE + 20, y: BY(1), fs: AFS, a: g9 });
    const t9b = w0('c3s9', 8);
    const sb = pop(t, t9b, 0.12);
    if (sb > 0) {
      blk(st, 5, RET_XE + 20, BY(1) - 17, sb, prog(t, t9b, t9b + 0.3), Math.max(flash(t, t9b, 0.55), flash(t, w0('c3s10', 1), 0.6), t > s0('c3s10') ? 0.3 : 0));
    }
    const bu = pop(t, w0('c3s10', 5), 0.3);
    if (bu > 0) p.bubbles.push({ x: 500, y: BY(1) - 17, text: 'undefined', color: '#ff453a', textColor: '#fff', k: bu });
    const tg = pop(t, w0('c3s11', 2), 0.3);
    if (tg > 0) p.tags.push({ x: 700, y: 590, text: 'DITINGGAL', color: '#ff453a', k: tg });
    st.plates.push(p);
  }

  const kc = easeOut(prog(t, s0('c3s2') - 0.1, s0('c3s2') + 0.35)) * (1 - prog(t, s0('c3s4') - 0.2, s0('c3s4') + 0.1));
  if (kc > 0) {
    const p = { k: kc, title: 'SATU BARIS · DUA ARTI', lines: [], boxes: [], ghosts: [], arrows: [], bubbles: [], tags: [], glows: [] };
    const tA = w0('c3s2', 2);
    const tB = w0('c3s2', 7);
    const dimA = 1 - 0.6 * prog(t, s0('c3s3') + 0.3, s0('c3s3') + 0.7);
    const aA = pop(t, tA + 0.1, 0.3) * dimA;
    p.tags.push({ x: 90, y: 236, text: 'KAMU MEMBACA', color: '#30d158', k: pop(t, tA, 0.3) * dimA });
    p.boxes.push({ x: 72, y: 352, w: 1106, by: 96, bh: 160, color: '#30d158', fill: 0.12, stroke: true, a: aA });
    p.lines.push({ ln: C_A, x: 100, y: 352, cw: ACW, fs: AFS, a: aA });
    const kA = pop(t, w0('c3s2', 4), 0.3) * dimA;
    if (kA > 0) p.bubbles.push({ x: 962, y: 322, text: 'OBJEK', color: '#30d158', k: kA });
    const aB = pop(t, tB + 0.1, 0.3);
    p.tags.push({ x: 90, y: 500, text: 'MESIN MEMBACA', color: '#ff453a', k: pop(t, tB, 0.3) });
    p.boxes.push({ x: 72, y: 616, w: 1106, by: 96, bh: 160, color: '#ff453a', fill: 0.12, stroke: true, a: aB });
    p.lines.push({ ln: C_B, x: 100, y: 616, cw: ACW, fs: AFS, a: aB });
    const kB = pop(t, w0('c3s2', 9), 0.3);
    if (kB > 0) p.bubbles.push({ x: 420, y: 586, text: 'UNDEFINED', color: '#ff453a', textColor: '#fff', k: kB });
    const kS = pop(t, s0('c3s3') + 0.25, 0.3);
    if (kS > 0) p.tags.push({ x: 470, y: 500, text: 'DIPILIH MESIN', color: '#ffd60a', k: kS });
    st.plates.push(p);
  }
}

function plateD(t, st) {
  const k = easeOut(prog(t, s0('c4s6') - 0.2, s0('c4s6') + 0.35)) * (1 - prog(t, c5.start - 0.3, c5.start - 0.05));
  if (k <= 0) return;
  const p = { k, title: 'app.js · TANPA TITIK KOMA', lines: D_L.map((ln, i) => ({ ln, x: AX, y: DY[i], cw: ACW, fs: AFS, a: 1 })), boxes: [], ghosts: [], arrows: [], bubbles: [], tags: [], glows: [] };
  const t6 = w0('c4s6', 5);
  const b1 = pop(t, t6, 0.25);
  const b2 = pop(t, t6 + 0.15, 0.25);
  if (b1 > 0) p.boxes.push({ x: AX + 14 * ACW, y: DY[0], w: 3 * ACW, a: b1, color: '#ffd60a', fill: 0.28, stroke: true });
  if (b2 > 0) p.boxes.push({ x: AX, y: DY[1], w: ACW, a: b2, color: '#ffd60a', fill: 0.28, stroke: true });
  const bm = pop(t, w0('c4s6', 4), 0.25) * (1 - prog(t, s0('c4s7') + 0.5, s0('c4s7') + 0.8));
  if (bm > 0) p.beam = { a: bm, x: AX + 17 * ACW, y0: DY[0] - 62, y1: DY[0] + 20, bx0: AX + 14 * ACW };
  const ap = easeOut(prog(t, s0('c4s7') + 0.1, s0('c4s7') + 1.0));
  if (ap > 0) p.arrows.push({ x1: AX + 17 * ACW + 10, y1: DY[0], cx: 600, cy: 330, x2: AX + 20, y2: DY[1] - 54, p: ap, a: 1, color: '#ff453a' });
  const k1 = pop(t, w0('c4s7', 5), 0.3);
  if (k1 > 0) p.tags.push({ x: 80, y: 508, text: 'MESIN MEMBACA', color: '#ff453a', k: k1 });
  const aJ = pop(t, w0('c4s7', 6) + 0.1, 0.3);
  if (aJ > 0) {
    p.boxes.push({ x: 72, y: 616, w: 1106, by: 74, bh: 116, color: '#ff453a', fill: 0.12, stroke: true, a: aJ });
    p.lines.push({ ln: D_J, x: 92, y: 616, cw: 25.2, fs: 42, a: aJ });
  }
  const k2 = pop(t, w0('c4s7', 8), 0.3);
  if (k2 > 0) p.tags.push({ x: 930, y: 508, text: '1 STATEMENT', color: '#ffd60a', k: k2 });
  const k3 = pop(t, s0('c4s8') + 0.25, 0.3);
  if (k3 > 0) p.bubbles.push({ x: 80, y: 770, text: 'TypeError: 100 is not a function', color: '#ff453a', textColor: '#fff', k: k3 });
  const k4 = pop(t, w0('c4s9', 5), 0.3);
  if (k4 > 0) p.tags.push({ x: 640, y: 98, text: '0 TITIK KOMA TERLIHAT', color: '#ffd60a', k: k4 });
  st.plates.push(p);
}

function microState(t) {
  const st = {
    plates: [{ k: 0 }],
    blocks: [0, 1, 2, 3, 4, 5].map(() => ({ x: 0, y: 0, s: 1, a: 0, rz: 0, glow: 0 })),
    cam: track(MKEYS, t),
  };
  if (t < c3.start - 0.3) plateA(t, st);
  else if (t < c4.start - 0.3) plateB(t, st);
  else plateD(t, st);
  return st;
}

// ---------- overlay ----------
function overlayState(t) {
  const dw = deskW(t);
  const st = {
    vignette: 1 - dw,
    brackets: clamp((1 - dw) * 1.5 - 0.5),
    items: [],
    scrim: dw,
    dark: 1 - dw,
    fade: Math.max(1 - prog(t, 0, 0.45), prog(t, T.total - 0.9, T.total - 0.15)),
  };
  const k8 = pop(t, w0('c2s8', 3), 0.35) * (1 - prog(t, c3.start - 0.3, c3.start));
  if (k8 > 0) {
    st.items.push({
      type: 'card',
      k: k8,
      x: 70,
      y: 1196,
      w: 940,
      title: 'AUTOMATIC SEMICOLON INSERTION',
      big: [{ text: '100%', color: '#1f9d4d' }, { text: 'otomatis', color: '#111' }],
      sub: 'Titik koma disisipkan mesin tanpa kamu ketik',
    });
  }
  const k10 = pop(t, w0('c3s10', 5), 0.35) * (1 - prog(t, c4.start - 0.3, c4.start));
  if (k10 > 0) {
    st.items.push({
      type: 'card',
      k: k10,
      x: 70,
      y: 1196,
      w: 940,
      title: 'HASIL RETURN',
      big: [{ text: 'undefined', color: '#ff3b30', mono: true }],
      sub: 'Objek { nama: "Budi" } tidak pernah dikembalikan',
    });
  }
  const ka = easeOut(prog(t, s0('c4s1') - 0.15, s0('c4s1') + 0.3)) * (1 - prog(t, s0('c4s6') - 0.35, s0('c4s6') - 0.05));
  if (ka > 0) {
    const t2 = w0('c4s2', 6);
    const t4 = w0('c4s4', 1);
    st.items.push({
      type: 'app',
      k: ka,
      ptr: easeInOut(prog(t, t2 - 0.15, t2 + 0.35)),
      note: pop(t, t2 + 0.3, 0.3),
      compile: pop(t, w0('c4s1', 6), 0.35),
      load: t < s0('c4s5') ? 1 : 0,
      err: pop(t, t4, 0.3),
      errT: t - t4,
      empty: prog(t, s0('c4s5'), s0('c4s5') + 0.3),
      cons: [
        { k: pop(t, t4 + 0.15, 0.25), text: 'TypeError: Cannot read properties of undefined', color: '#ff6b60', icon: 'warn' },
        { k: pop(t, s0('c4s5') + 0.3, 0.25), text: '  at app.js:22  console.log(user.nama)', color: '#8a93a6' },
      ],
    });
  }
  const an = pop(t, s0('c5s3'), 0.35) * (1 - prog(t, s0('c5s4') - 0.05, s0('c5s4') + 0.25));
  if (an > 0) st.items.push({ type: 'analogy', k: an, k2: pop(t, w0('c5s3', 5), 0.3) });
  const k6 = pop(t, s0('c5s6') + 0.1, 0.35) * (1 - prog(t, c6.start - 0.3, c6.start));
  if (k6 > 0) {
    st.items.push({
      type: 'card',
      k: k6,
      x: 70,
      y: 1196,
      w: 940,
      title: 'RATUSAN BARIS KODE',
      big: [{ text: '0', color: '#1f9d4d' }, { text: 'tebakan', color: '#111' }],
      sub: 'Mesin berhenti tepat di setiap titik koma',
    });
  }
  return st;
}

// ---------- boot ----------
let desk = null;
let micro = null;
let overlay = null;

window.getInfo = () => ({ fps: T.fps, frames: T.frames, total: T.total, events: EVENTS });

window.renderFrame = (n) => {
  const t = n / T.fps;
  const dw = deskW(t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  if (dw > 0.001) {
    desk.render(deskState(t));
    ctx.drawImage(glc, 0, 0);
  }
  if (dw < 0.999) {
    micro.render(microState(t), t);
    ctx.globalAlpha = 1 - dw;
    ctx.drawImage(glc, 0, 0);
    ctx.globalAlpha = 1;
  }
  overlay.draw(overlayState(t), t);
  return out.toDataURL('image/jpeg', 0.9).split(',')[1];
};

async function boot() {
  const res = await fetch('/build/timings.json');
  if (!res.ok) throw new Error('timings.json: ' + res.status);
  T = await res.json();
  for (const ch of T.chapters) {
    CH[ch.id] = ch;
    for (const s of ch.sentences) SENT[s.id] = s;
  }
  buildTimeline();
  const faces = [];
  for (const wgt of [400, 500, 600, 700, 800, 900]) {
    faces.push(['Inter', `/node_modules/@fontsource/inter/files/inter-latin-${wgt}-normal.woff2`, wgt]);
  }
  for (const wgt of [400, 500, 700, 800]) {
    faces.push(['JBMono', `/node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${wgt}-normal.woff2`, wgt]);
  }
  await Promise.all(
    faces.map(async ([family, url, weight]) => {
      const face = new FontFace(family, `url(${url}) format('woff2')`, { weight: String(weight), style: 'normal' });
      await face.load();
      document.fonts.add(face);
    }),
  );
  await document.fonts.ready;
  const probe = document.createElement('canvas').getContext('2d');
  const widthOf = (font) => {
    probe.font = font;
    return probe.measureText('MMMMMMMMMM').width;
  };
  const monoW = widthOf('500 46px JBMono');
  const serifW = widthOf('500 46px serif');
  const interW = widthOf('800 46px Inter');
  window.__diag = { monoW, serifW, interW, faces: faces.map(([f, , w]) => `${f}|${w}|${document.fonts.check(`${w} 20px ${f}`)}`) };
  if (Math.abs(monoW - 276) > 1.5) throw new Error(`JBMono not applied (width ${monoW}, serif ${serifW})`);
  if (Math.abs(interW - serifW) < 1) throw new Error(`Inter not applied (width ${interW}, serif ${serifW})`);

  const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  desk = createDesk({ renderer, W, H });
  micro = createMicro({ renderer, W, H });
  overlay = createOverlay({ ctx, W, H, T });
  window.renderFrame(0);
  window.READY = true;
}

boot().catch((e) => {
  console.error(e);
  window.BOOT_ERROR = String((e && e.stack) || e);
});
