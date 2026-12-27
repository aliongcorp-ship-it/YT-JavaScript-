// Hirudo — six detailed, code-drawn editorial scenes.
// All illustrations are original Canvas vector artwork; no downloaded imagery or real bank screens.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import * as E from '../../motion/editorial.mjs';
import * as P from '../../motion/pro.mjs';

const { C, ROOT, clamp, inn, fade, smooth, alpha, rr, circle, poly, text, tw, check, cross, trace, arrow, packets, seeded, shadow, rgba } = E;
const { enter, bob, move, camera, layer, dust, card, ground, phone, tap, cloud, key } = P;
for (const [fam, pkg, w] of [['A', 'anton', 400], ['C', 'caveat', 700]]) {
  if (!GlobalFonts.registerFromPath(path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`), fam + w)) throw new Error('font ' + pkg);
}
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, wt } = K;
const g = () => E.g;

// ---------------------------------------------------------------- editorial primitives
function backdropArt(top, bottom, accent, seed) {
  E.paper(top, bottom);
  E.grid(0, 0.025, 90);
  alpha(0.11, () => {
    circle(930, 300, 180, accent);
    circle(80, 1260, 130, C.teal);
  });
  const r = seeded(seed);
  for (let i = 0; i < 18; i++) {
    const x = 40 + r() * 1000, y = 250 + r() * 1080, s = 3 + r() * 8;
    if (i % 3 === 0) rr(x, y, s * 3, s, 2, rgba(accent, 0.12));
    else circle(x, y, s * 0.45, rgba(accent, 0.10));
  }
  for (let i = 0; i < 5; i++) trace([[40 + i * 230, 1320], [160 + i * 230, 1200]], 1, rgba(accent, 0.08), 2);
}
function backdrop(top, bottom, accent, t, seed) {
  layer(`hirudo-${seed}`, () => backdropArt(top, bottom, accent, seed), { t, depth: 0.35 });
  dust(t, 20, accent, 0.10, seed);
}
function heading(t, t0, value, color = C.cream, size = 76, end = null) {
  const a = inn(t, t0, 0.35) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  if (a <= 0.004) return;
  alpha(a, () => {
    const fit = Math.min(1, 920 / Math.max(1, tw(value, size, 400, 'A', 2)));
    text(value, 540, 365, size * fit, color, { f: 'A', w: 400, ls: 2 });
    const k = inn(t, t0 + 0.12, 0.5) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
    rr(470, 405, 140 * k, 6, 3, C.amb);
  });
}
function phaseHeading(t, phases, color = C.cream) {
  phases.forEach((p, i) => {
    const end = i + 1 < phases.length ? phases[i + 1].at : null;
    if (t < p.at - 0.3 || (end != null && t > end + 0.3)) return;
    heading(t, p.at, p.text, color, p.size || 76, end);
  });
}
function note(t, t0, value, x, y, size = 28, color = C.mute, end = null, al = 'center') {
  const a = inn(t, t0, 0.3) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => text(value, x, y, size, color, { w: 600, al }));
}
function pill(t, t0, value, x, y, color = C.amb, size = 28, end = null) {
  const a = inn(t, t0, 0.3) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  if (a <= 0.004) return;
  const w = tw(value, size, 800) + 90, h = size * 2.4;
  alpha(a, () => {
    rr(x - w / 2, y - h / 2, w, h, h / 2, color);
    rr(x - w / 2 + 6, y - h / 2 + 5, w - 12, h * 0.42, h * 0.21, 'rgba(255,255,255,0.22)');
    text(value, x, y + size * 0.36, size, C.ink, { w: 800 });
  });
}
function cardIn(t, t0, x, y, w, h, accent, draw, end = null) {
  const a = inn(t, t0, 0.28) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => {
    card(x, y, w, h, '#172437', 24);
    rr(x + 28, y, 64 * inn(t, t0 + 0.08, 0.45), 6, [0, 0, 6, 6], accent);
    draw();
  });
}
// Fade each plate's content independently so outgoing and incoming layouts
// never collide. The screen-space bridge below covers only the neutral gap.
function scene(t, index, draw) {
  const c = K.vo.chapters[index];
  const enter = index === 0 ? 1 : inn(t, c.start, 0.3);
  const content = enter * fade(t, c.end - 0.3, 0.3);
  alpha(content, draw);
}
// A chapter dissolve is an opaque hand-off, not two layouts cross-fading on top of
// each other. The incoming scene is rendered offscreen at the same time as the
// normal incoming world; during the last part of the dissolve the plate therefore
// matches the world underneath it and can fade away without a visible jump.
const bridgeCanvas = createCanvas(1080, 1920), bridgeG = bridgeCanvas.getContext('2d');
const bridgeContentCanvas = createCanvas(1080, 1920), bridgeContentG = bridgeContentCanvas.getContext('2d');
const bridgeScenes = [s1, s2, s3, s4, s5, s6];
const bridgeHeadings = [
  ['APLIKASI NORMAL?', 70], ['DUA APLIKASI', 76], ['IZIN SENSITIF', 76],
  ['APLIKASI BANK DIGANTI', 62], ['KEAMANAN DIUBAH', 68], ['AMANKAN HP', 76],
];
const BRIDGE_PRE = 0.48, BRIDGE_FULL = 0.24, BRIDGE_HOLD = 0.42, BRIDGE_POST = 0.30;

function bridgeMark(a) {
  if (a <= 0.004) return;
  alpha(a, () => {
    // One unrotated, screen-space mark in the clear title-area gap.
    circle(540, 220, 38, '#172333', C.amb, 3);
    text('JS', 540, 229, 24, C.cream, { w: 800, ls: 2 });
  });
}

function bridgeHeading(index, a) {
  if (a <= 0.004) return;
  const [value, size] = bridgeHeadings[index];
  const fit = Math.min(1, 920 / Math.max(1, tw(value, size, 400, 'A', 2)));
  alpha(a, () => text(value, 540, 365, size * fit, C.cream, { f: 'A', w: 400, ls: 2 }));
}

function renderBridgeScene(ctx, index, time) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, 1080, 1920);
  E.withContext(ctx, () => bridgeScenes[index](time));
}

function dissolveBridge(t, index, k) {
  const chapters = K.vo.chapters;
  if (index === 0 && t < 0.35) {
    bridgeMark(1 - inn(t, 0.08, 0.22));
    return;
  }
  for (let i = 1; i < chapters.length; i++) {
    const b = chapters[i].start;
    const pre = b - BRIDGE_PRE, plateFull = b - BRIDGE_FULL;
    const holdEnd = b + BRIDGE_HOLD, postEnd = holdEnd + BRIDGE_POST;
    if (t < pre || t >= postEnd) continue;
    let plate, contentA;
    if (t < plateFull) {
      plate = smooth((t - pre) / (BRIDGE_PRE - BRIDGE_FULL));
      contentA = 0;
    } else if (t < b) {
      plate = 1;
      // The bridge title fades in first (first 0.08s of the opaque window);
      // the incoming layout then fades in over the remaining window, so no
      // element ever appears in a single frame.
      contentA = smooth((t - plateFull - 0.08) / (b - plateFull - 0.08));
    } else if (t < holdEnd) {
      plate = 1;
      contentA = 1;
    } else {
      plate = 1 - smooth((t - holdEnd) / BRIDGE_POST);
      contentA = 1;
    }
    if (plate <= 0.004) return;
    const ctx = g();
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    if (t < holdEnd) {
      // At the boundary the backdrop is opaque, while the incoming layout is a
      // future preview of this same scene. It is already populated, not an empty plate.
      renderBridgeScene(bridgeG, i, b);
      alpha(plate, () => ctx.drawImage(bridgeCanvas, 0, 0));
      if (contentA > 0.004) {
        renderBridgeScene(bridgeContentG, i, holdEnd);
        alpha(contentA, () => ctx.drawImage(bridgeContentCanvas, 0, 0));
      }
      // The bridge title appears only after the outgoing world is fully
      // covered, then crossfades into the same title inside the content plate.
      const headingGate = t < plateFull ? 0 : smooth((t - plateFull) / 0.08);
      bridgeHeading(i, plate * (1 - contentA) * headingGate);
    } else {
      // The normal incoming world is underneath at this exact timestamp. Fading
      // this identical plate out therefore reveals it without a second layout.
      renderBridgeScene(bridgeContentG, i, t);
      alpha(plate, () => ctx.drawImage(bridgeContentCanvas, 0, 0));
    }
    bridgeMark(plate);
    ctx.restore();
    return;
  }
}

// ---------------------------------------------------------------- detailed vector objects
function bag(x, y, s = 1, color = C.amb) {
  move(x, y, s, 0, () => {
    ground(0, 102, 100, 0.25);
    rr(-82, -58, 164, 142, 18, color);
    g().save(); g().strokeStyle = color; g().lineWidth = 13; g().beginPath(); g().arc(0, -58, 48, Math.PI, 0); g().stroke(); g().restore();
    rr(-70, -42, 18, 102, 6, 'rgba(255,255,255,0.20)');
    circle(-38, 8, 10, C.ink); circle(38, 8, 10, C.ink);
    rr(-48, 42, 96, 10, 5, C.ink);
    rr(-62, 66, 124, 30, 8, '#F4E7C8'); text('DISKON', 0, 87, 18, C.ink, { w: 800, ls: 1 });
  });
}
function videoIcon(x, y, s = 1, color = C.blue) {
  move(x, y, s, 0, () => {
    ground(0, 92, 100, 0.22);
    rr(-92, -62, 184, 124, 18, color);
    poly([[-20, -32], [42, 0], [-20, 32]], C.cream);
    rr(-70, 78, 140, 10, 5, '#53647A');
    rr(-80, -50, 12, 82, 4, 'rgba(255,255,255,0.18)');
  });
}
function bug(x, y, s = 1, color = C.red, t = 0) {
  move(x, y, s, Math.sin(t * 1.7) * 0.025, () => {
    ground(0, 108, 90, 0.25);
    for (const [a, b, c, d] of [[-45,-20,-82,-52],[45,-20,82,-52],[-48,20,-88,44],[48,20,88,44],[-28,55,-52,88],[28,55,52,88]]) trace([[a,b],[c,d]], 1, color, 9);
    circle(0, 10, 60, color); circle(0, -56, 30, color);
    rr(-42, -4, 84, 12, 6, 'rgba(0,0,0,0.18)'); rr(-42, 26, 84, 10, 5, 'rgba(255,255,255,0.16)');
    trace([[-18,-78],[-34,-104]], 1, color, 6); trace([[18,-78],[34,-104]], 1, color, 6);
    circle(-12, -60, 5, C.cream); circle(12, -60, 5, C.cream);
  });
}
function bank(x, y, s = 1, color = C.blue) {
  move(x, y, s, 0, () => {
    ground(0, 150, 140, 0.25);
    poly([[-110, -52], [0, -122], [110, -52]], color);
    rr(-122, -52, 244, 22, 4, color);
    for (const x0 of [-88, -30, 30, 88]) { rr(x0 - 12, -20, 24, 112, 4, color); rr(x0 - 7, -14, 6, 96, 2, 'rgba(255,255,255,0.18)'); }
    rr(-126, 94, 252, 24, 4, color); rr(-140, 122, 280, 18, 4, color);
    circle(0, -66, 13, C.cream); circle(0, -66, 6, C.ink);
  });
}
function shield(x, y, s = 1, color = C.teal, k = 1) {
  move(x, y, s, 0, () => {
    const shape = () => { g().beginPath(); g().moveTo(0, -100); g().bezierCurveTo(40, -78, 72, -74, 92, -70); g().bezierCurveTo(92, 30, 52, 82, 0, 110); g().bezierCurveTo(-52, 82, -92, 30, -92, -70); g().bezierCurveTo(-72, -74, -40, -78, 0, -100); g().closePath(); };
    g().save(); shadow('rgba(0,0,0,0.35)', 28, 14); shape(); g().fillStyle = color; g().fill(); g().restore();
    g().save(); shape(); g().clip(); g().fillStyle = 'rgba(255,255,255,0.16)'; g().fillRect(-100, -110, 70, 220); g().restore();
    shape(); g().strokeStyle = 'rgba(255,255,255,0.35)'; g().lineWidth = 3; g().stroke();
    check(0, 4, 72, '#FFFFFF', k);
  });
}
function lock(x, y, s = 1, color = C.gold) {
  move(x, y, s, 0, () => {
    g().save(); g().strokeStyle = color; g().lineWidth = 18; g().beginPath(); g().arc(0, -38, 48, Math.PI, 0); g().stroke(); g().restore();
    rr(-72, -38, 144, 116, 18, color); circle(0, 10, 13, C.ink); rr(-7, 18, 14, 34, 3, C.ink);
    rr(-58, -26, 116, 10, 5, 'rgba(255,255,255,0.20)');
  });
}
function eye(x, y, s = 1, color = C.blue) {
  move(x, y, s, 0, () => {
    g().save(); g().strokeStyle = color; g().lineWidth = 10; g().beginPath(); g().moveTo(-92, 0); g().bezierCurveTo(-48, -66, 48, -66, 92, 0); g().bezierCurveTo(48, 66, -48, 66, -92, 0); g().stroke(); g().restore();
    circle(0, 0, 30, color); circle(0, 0, 12, C.ink); circle(-8, -8, 5, C.cream);
  });
}
function cameraIcon(x, y, s = 1, color = C.blue) {
  move(x, y, s, 0, () => {
    rr(-82, -52, 164, 112, 20, color); rr(-38, -76, 76, 28, 8, color); circle(0, 4, 30, C.ink); circle(0, 4, 18, C.cream); circle(52, -28, 7, C.cream);
  });
}
function smsIcon(x, y, s = 1, color = C.teal) {
  move(x, y, s, 0, () => {
    rr(-90, -62, 180, 124, 28, color); poly([[-48, 54], [-70, 92], [-12, 54]], color);
    for (let i = 0; i < 3; i++) circle(-42 + i * 42, 0, 10, C.ink);
  });
}
function accessIcon(x, y, s = 1, color = C.gold) {
  move(x, y, s, 0, () => {
    circle(0, -72, 22, color); trace([[0,-42],[0,34]], 1, color, 16); trace([[-58,-18],[0,-42],[58,-18]], 1, color, 14); trace([[0,34],[-48,92]], 1, color, 14); trace([[0,34],[48,92]], 1, color, 14);
    circle(0, -72, 9, C.cream);
  });
}
function updateIcon(x, y, s = 1, color = C.amb, t = 0) {
  move(x, y, s, Math.sin(t * 2) * 0.06, () => {
    g().save(); g().strokeStyle = color; g().lineWidth = 12; g().lineCap = 'round'; g().beginPath(); g().arc(0, 0, 60, -Math.PI * 0.8, Math.PI * 0.65); g().stroke(); g().restore();
    poly([[48,-60],[82,-60],[60,-90]], color); circle(0, 0, 12, color);
  });
}
function apkIcon(x, y, s = 1, color = C.red) {
  move(x, y, s, 0, () => {
    ground(0, 82, 70, 0.22);
    rr(-60, -60, 120, 120, 26, color);
    rr(-34, -10, 68, 46, 8, '#FFF6E6'); poly([[-34, -10], [-22, -32], [22, -32], [34, -10]], '#F4D7D0');
    trace([[0, -30], [0, 34]], 1, color, 7); text('APK', 0, 48, 20, C.cream, { w: 800, ls: 2 });
  });
}
function toggle(x, y, on, color = C.teal, fromColor = null, fromMix = 0) {
  if (fromColor) {
    rr(x - 55, y - 30, 110, 60, 30, fromColor);
    if (fromMix > 0.004) alpha(fromMix, () => rr(x - 55, y - 30, 110, 60, 30, color));
  } else rr(x - 55, y - 30, 110, 60, 30, on > 0.5 ? color : '#59647A');
  circle(x - 25 + 50 * on, y, 24, '#FFFFFF');
  rr(x - 45, y - 20, 34, 8, 4, 'rgba(255,255,255,0.22)');
}
function pinKey(x, y, s = 1, color = C.gold) {
  key(x, y, s, -0.18, color);
}
function miniTile(x, y, w, h, label, color, draw) {
  card(x, y, w, h, '#202F45', 18);
  rr(x + 18, y, 42, 5, [0, 0, 5, 5], color);
  draw(x + w / 2, y + h * 0.43);
  text(label, x + w / 2, y + h - 18, 19, C.cream, { w: 800, ls: 1 });
}
// UI state changes fade through their own opaque screen/card. Text never
// overlaps itself, and the plate remains present during the short midpoint.
function stateSwap(t, t0, rect, outgoing, incoming, d = 0.22, { bgOut = null, bgIn = bgOut, radius = 0 } = {}) {
  const k = inn(t, t0, d), [x, y, w, h] = rect;
  if (k <= 0.004) { outgoing(); return; }
  if (k >= 0.996) { incoming(); return; }
  if (k < 0.5) {
    if (bgOut) rr(x, y, w, h, radius, bgOut);
    alpha(1 - k * 2, outgoing);
  } else {
    if (bgIn) rr(x, y, w, h, radius, bgIn);
    alpha((k - 0.5) * 2, incoming);
  }
}

// ---------------------------------------------------------------- 1. normal shopping app / remote control
function s1(t) {
  backdrop('#102544', '#080E1A', C.blue, t, 11);
  scene(t, 0, () => {
    phaseHeading(t, [
      // The opening plate is visible on frame zero; later phases follow the VO.
      { at: st('a1') - 0.8, text: 'APLIKASI NORMAL?', size: 70 },
      { at: st('a3') - 0.1, text: 'KENDALI JARAK JAUH', size: 62 },
      { at: st('a4') - 0.1, text: 'SASARAN: KEUANGAN', size: 62 },
      { at: st('a5') - 0.1, text: 'LAYAR PALSU', size: 70 },
    ]);
    camera(t, [
      [K.vo.chapters[0].start, 540, 820, 1.0],
      [st('a3') - 0.2, 500, 790, 1.02],
      [st('a5') - 0.2, 540, 820, 1.0],
    ], () => {
      enter(t, st('a1') - 0.85, 330, 875, () => {
        phone(110, 490 + bob(t, 4, 1.2), 440, 770, (x, y, w, h) => {
          stateSwap(t, st('a5') - 0.32, [x, y, w, h], () => {
            text('BELANJA', x + 26, y + 112, 28, C.ink, { al: 'left', w: 800 });
            text('Diskon untukmu', x + 26, y + 150, 22, '#6C7280', { al: 'left' });
            bag(x + w / 2, y + 255, 0.72, C.amb);
            for (let i = 0; i < 2; i++) {
              rr(x + 26, y + 365 + i * 92, w - 52, 72, 14, '#E5D7B9');
              text(i ? 'Gratis ongkir' : 'Diskon spesial', x + 48, y + 410 + i * 92, 22, C.ink, { al: 'left', w: 700 });
            }
            rr(x + 26, y + h - 112, w - 52, 64, 32, C.ink); text('Jelajahi', x + w / 2, y + h - 70, 24, C.cream, { w: 800 });
          }, () => {
            rr(x, y, w, h, 0, '#F4E7E7');
            text('PEMBAYARAN', x + w / 2, y + 122, 27, C.ink, { w: 800, ls: 2 });
            lock(x + w / 2, y + 245, 0.55, C.red);
            text('PIN', x + w / 2, y + 350, 24, '#6C7280', { w: 700 });
            rr(x + 38, y + 380, w - 76, 58, 12, '#FFFFFF'); text('••••', x + w / 2, y + 418, 28, C.ink, { w: 800 });
            rr(x + 38, y + 480, w - 76, 76, 14, C.red); text('HASIL PALSU', x + w / 2, y + 528, 25, C.cream, { w: 800 });
            text('bukan transaksi nyata', x + w / 2, y + 610, 21, '#8A5960');
          }, 0.22, { bgOut: '#F2EDE4', bgIn: '#F4E7E7' });
        }, { bg: '#F2EDE4' });
      }, { from: [-70, 30], s0: 0.94 });
      cardIn(t, st('a1') - 0.7, 630, 500, 370, 390, C.red, () => {
        stateSwap(t, st('a3') - 0.32, [630, 500, 370, 390], () => {
          bug(815, 650, 0.72, C.red, t);
          text('HIRUDO', 815, 790, 40, C.cream, { f: 'A', w: 400, ls: 2 });
          text('ANDROID RAT', 815, 835, 23, C.mute, { w: 700, ls: 2 });
        }, () => {
          eye(815, 650, 0.65, C.red);
          text('KENDALI JARAK JAUH', 815, 790, 25, C.cream, { w: 800 });
          text('perangkat dari luar', 815, 835, 22, C.mute);
          for (let i = 0; i < 3; i++) trace([[700 + i * 22, 570 - i * 12], [730 + i * 22, 550 - i * 12]], inn(t, st('a3') + i * 0.15, 0.4), C.red, 5);
        }, 0.22, { bgOut: '#172437', bgIn: '#172437', radius: 24 });
      });
      const targetsIn = inn(t, st('a4') - 0.1, 0.3);
      if (targetsIn > 0.004) alpha(targetsIn, () => {
        const items = [['BANK', C.blue, bank], ['PIN', C.gold, lock], ['SMS', C.teal, smsIcon]];
        items.forEach(([label, color, icon], i) => miniTile(630 + i * 125, 950, 110, 120, label, color, (x, y) => icon(x, y, 0.30, color)));
      });
    });
    note(t, st('a2'), 'LAPORAN THREATFABRIC · 14 OKTOBER 2026', 540, 1320, 25, C.blue, st('a3') - 0.2);
    if (t >= st('a3') - 0.2) note(t, st('a3'), 'PERANGKAT DAPAT DIKENDALIKAN DARI LUAR', 540, 1320, 25, C.red, st('a4') - 0.2);
    if (t >= st('a4') - 0.2) note(t, st('a4'), 'SASARAN: APLIKASI KEUANGAN', 540, 1320, 27, C.teal, st('a5') - 0.2);
    if (t >= st('a5') - 0.2) note(t, st('a5'), 'BUKAN SEKADAR OVERLAY', 540, 1320, 28, C.red);
  });
}

// ---------------------------------------------------------------- 2. dropper, payload, fake update
function s2(t) {
  backdrop('#2A2118', '#12100D', C.amb, t, 22);
  scene(t, 1, () => {
    heading(t, K.vo.chapters[1].start - 0.35, 'DUA APLIKASI', C.cream, 76);
    camera(t, [
      [K.vo.chapters[1].start, 540, 820, 1.0],
      [st('b2') - 0.1, 540, 760, 1.01],
      [st('b4') - 0.1, 540, 850, 1.0],
    ], () => {
      cardIn(t, st('b1') - 0.1, 60, 500, 400, 400, C.amb, () => {
        bag(260, 640, 0.62, C.amb); videoIcon(385, 625, 0.32, C.blue);
        text('APLIKASI 1', 260, 790, 30, C.cream, { w: 800 }); text('DROPPER', 260, 840, 27, C.amb, { w: 700, ls: 2 });
      });
      cardIn(t, st('b2') - 0.1, 620, 500, 400, 400, C.red, () => {
        bug(820, 640, 0.62, C.red, t);
        text('APLIKASI 2', 820, 790, 30, C.cream, { w: 800 }); text('PAYLOAD', 820, 840, 27, C.red, { w: 700, ls: 2 });
      });
      const flow = inn(t, st('b2'), 0.55);
      arrow([[475, 705], [605, 705]], flow, C.gold, 8);
      if (t >= st('b3') - 0.1) packets([[475, 705], [605, 705]], t, C.gold, 3, 0.5, 10);
      cardIn(t, st('b4') - 0.1, 110, 1000, 860, 230, C.amb, () => {
        stateSwap(t, st('b5') - 0.32, [110, 1000, 860, 230], () => {
          updateIcon(220, 1115, 0.48, C.amb, t);
          text('PEMBERITAHUAN PALSU', 625, 1100, 30, C.cream, { w: 800 });
          text('pembaruan yang tidak diminta', 625, 1150, 26, C.mute);
          rr(390, 1180, 470, 8, 4, 'rgba(242,163,58,0.35)');
        }, () => {
          apkIcon(245, 1115, 0.55, C.red);
          text('PAKET APLIKASI TAMBAHAN', 625, 1100, 28, C.cream, { w: 800 });
          text('instalasi kedua yang terpisah', 625, 1150, 25, C.mute);
        }, 0.22, { bgOut: '#172437', bgIn: '#172437', radius: 24 });
      });
    });
    note(t, st('b3'), 'DUA APLIKASI YANG TERPISAH', 540, 1320, 28, C.cream, st('b5') - 0.1);
    if (t >= st('b5') - 0.1) pill(t, st('b5'), 'PASANG PAKET TAMBAHAN', 540, 1320, C.red, 27);
  });
}

// ---------------------------------------------------------------- 3. Accessibility and fake checkout
function s3(t) {
  backdrop('#211A35', '#100C19', '#B07CD6', t, 33);
  scene(t, 2, () => {
    heading(t, K.vo.chapters[2].start - 0.35, 'IZIN SENSITIF', C.cream, 76);
    camera(t, [
      [K.vo.chapters[2].start, 540, 820, 1.0],
      [st('c3') - 0.1, 550, 800, 1.01],
      [st('c4') - 0.1, 540, 800, 1.0],
    ], () => {
      enter(t, st('c1') - 0.25, 270, 890, () => {
        phone(70, 500 + bob(t, 4, 1.1), 400, 780, (x, y, w, h) => {
          text('ACCESSIBILITY', x + w / 2, y + 122, 25, C.ink, { w: 800, ls: 1 });
          accessIcon(x + w / 2, y + 250, 0.58, C.gold);
          text('Baca layar', x + w / 2, y + 365, 25, C.ink, { w: 700 });
          text('kendalikan aplikasi', x + w / 2, y + 405, 21, '#6C7280');
          const off = inn(t, wt('c3', 'aksesibilitas') - 0.1, 0.34);
          const denyIn = inn(t, wt('c3', 'aksesibilitas') - 0.1, 0.22);
          toggle(x + w / 2, y + 500, 1 - off, '#59647A', C.red, off);
          stateSwap(t, wt('c3', 'aksesibilitas') - 0.1, [x + 35, y + 565, w - 70, 165], () => {
            rr(x + 45, y + 580, w - 90, 70, 35, C.red); text('Izinkan', x + w / 2, y + 625, 26, C.cream, { w: 800 });
          }, () => {
            shield(x + w / 2, y + 610, 0.42, C.teal, denyIn);
            text('IZIN DITOLAK', x + w / 2, y + 710, 22, C.teal, { w: 800, ls: 1 });
          }, 0.22, { bgOut: '#F2EDE4', bgIn: '#F2EDE4' });
        }, { bg: '#F2EDE4', compactStatus: true });
      }, { from: [-60, 30], s0: 0.94 });
      tap(t, wt('c3', 'aksesibilitas') - 0.1, 270, 1000, C.gold);
      cardIn(t, st('c1') - 0.1, 540, 500, 470, 780, t >= st('c4') - 0.1 ? C.red : C.blue, () => {
        const access = () => {
          eye(775, 700, 0.85, C.blue);
          text('APLIKASI LAIN', 775, 860, 30, C.cream, { w: 800 });
          text('bisa dibaca dan dikendalikan', 775, 910, 23, C.mute);
          rr(610, 960, 330, 12, 6, 'rgba(108,159,216,0.35)');
          const beat = inn(t, st('c2') - 0.1, 0.3);
          if (beat > 0.004) alpha(beat, () => {
            miniTile(610, 1010, 150, 130, 'BACA LAYAR', C.blue, (cx, cy) => eye(cx, cy, 0.25, C.blue));
            miniTile(790, 1010, 150, 130, 'KENDALI', C.gold, (cx, cy) => accessIcon(cx, cy, 0.25, C.gold));
          });
        };
        const payment = () => {
          text('HALAMAN BAYARAN', 775, 580, 25, C.cream, { w: 800 });
          lock(775, 700, 0.50, C.gold);
          rr(610, 800, 330, 58, 12, '#F2EDE4'); text('PIN', 775, 838, 25, C.ink, { w: 800 });
          rr(610, 900, 330, 82, 12, C.red); text('LANJUT', 775, 952, 27, C.cream, { w: 800 });
          text('halaman palsu di atas belanja', 775, 1060, 21, C.mute);
        };
        const theft = () => {
          text('PIN DICURI', 775, 580, 25, C.red, { w: 800 });
          eye(775, 690, 0.55, C.red);
          text('data masuk ke aplikasi lain', 775, 780, 21, C.mute);
          rr(610, 820, 330, 58, 12, '#F2EDE4'); text('••••', 775, 858, 25, C.ink, { w: 800 });
          rr(610, 920, 330, 82, 12, C.red); text('HASIL PALSU', 775, 972, 27, C.cream, { w: 800 });
          text('bukan pembayaran nyata', 775, 1060, 23, C.mute);
        };
        const swapOptions = { bgOut: '#172437', bgIn: '#172437', radius: 24 };
        if (t < st('c5') - 0.32) stateSwap(t, st('c4') - 0.32, [540, 500, 470, 780], access, payment, 0.22, swapOptions);
        else stateSwap(t, st('c5') - 0.32, [540, 500, 470, 780], payment, theft, 0.22, swapOptions);
      });
    });
    note(t, st('c3'), 'JANGAN BERIKAN IZIN TIDAK WAJAR', 540, 1320, 27, C.gold, st('c4') - 0.1);
    if (t >= st('c4') - 0.1) note(t, st('c4'), 'HALAMAN PALSU DI ATAS APLIKASI BELANJA', 540, 1320, 25, C.red, st('c5') - 0.1);
    if (t >= st('c5') - 0.1) note(t, st('c5'), 'PIN DICURI · HASIL PALSU TIDAK NYATA', 540, 1320, 25, C.red);
  });
}

// ---------------------------------------------------------------- 4. reported bank-app replacement
function s4(t) {
  backdrop('#2B1820', '#120B12', C.red, t, 44);
  scene(t, 3, () => {
    heading(t, K.vo.chapters[3].start - 0.35, 'APLIKASI BANK DIGANTI', C.cream, 62);
    cardIn(t, st('d1') - 0.1, 80, 460, 920, 180, C.red, () => {
      // These are counts, not a counter animation: keep the reported values stable.
      text('8', 250, 570, 88, C.gold, { f: 'A', w: 400 });
      text('APLIKASI', 250, 620, 23, C.mute, { w: 700, ls: 2 });
      rr(480, 495, 2, 110, 1, C.line);
      text('7', 710, 570, 88, C.cream, { f: 'A', w: 400 });
      text('BANK', 710, 620, 23, C.mute, { w: 700, ls: 2 });
    });
    note(t, st('d2'), 'BUKAN BUKTI DELAPAN BANK DIBOBOL', 540, 700, 25, C.gold, st('d5') - 0.1);
    camera(t, [
      [K.vo.chapters[3].start, 540, 850, 1.0],
      [st('d3') - 0.1, 540, 850, 1.02],
      [st('d5') - 0.1, 540, 850, 1.0],
    ], () => {
      cardIn(t, st('d1') - 0.1, 80, 760, 390, 280, C.blue, () => {
        bank(275, 865, 0.55, C.blue); text('APLIKASI ASLI', 275, 990, 27, C.cream, { w: 800 });
      });
      cardIn(t, st('d1') - 0.1, 610, 760, 390, 280, C.red, () => {
        bank(805, 865, 0.55, C.red); text('SALINAN', 805, 990, 27, C.cream, { w: 800 });
      });
      arrow([[485, 900], [595, 900]], inn(t, st('d3'), 0.5), C.gold, 8);
      if (t >= st('d3') - 0.1) packets([[485, 900], [595, 900]], t, C.gold, 2, 0.45, 9);
      if (t >= st('d4') - 0.1) {
        apkIcon(540, 835, 0.30, C.red);
        note(t, st('d4'), 'NAMA PAKET + VERSI SAMA', 805, 1060, 22, C.red);
      }
    });
    cardIn(t, st('d5') - 0.1, 110, 1110, 860, 170, C.teal, () => {
      shield(220, 1195, 0.34, C.teal, inn(t, st('d5'), 0.5));
      text('TOLAK PENGHAPUSAN / INSTALASI', 625, 1175, 27, C.cream, { w: 800 });
      text('pengguna masih bisa menghentikan proses', 625, 1220, 23, C.mute);
    });
  });
}

// ---------------------------------------------------------------- 5. security checks and data risks
function s5(t) {
  backdrop('#102A2A', '#091416', C.teal, t, 55);
  scene(t, 4, () => {
    heading(t, K.vo.chapters[4].start - 0.35, 'KEAMANAN DIUBAH', C.cream, 68);
    camera(t, [
      [K.vo.chapters[4].start, 540, 720, 1.0],
      [st('e2') - 0.1, 550, 700, 1.01],
      [st('e5') - 0.1, 540, 800, 1.0],
    ], () => {
      cardIn(t, st('e1') - 0.1, 80, 480, 400, 450, C.red, () => {
        bank(280, 650, 0.62, C.red); text('APLIKASI BANK', 280, 820, 28, C.cream, { w: 800 }); text('dari dalam', 280, 865, 24, C.mute);
        for (let i = 0; i < 4; i++) trace([[130 + i * 70, 910], [170 + i * 70, 890]], 1, 'rgba(223,99,80,0.35)', 4);
      });
      cardIn(t, st('e1') - 0.1, 520, 480, 480, 450, C.teal, () => {
        text('PEMERIKSAAN', 760, 545, 27, C.cream, { w: 800 });
        ['TANDA TANGAN', 'ACCESSIBILITY', 'PLAY INTEGRITY'].forEach((label, i) => {
          const y = 625 + i * 92;
          rr(545, y - 30, 430, 60, 10, '#172B3B');
          text(label, 570, y + 8, 21, i === 0 ? C.gold : C.cream, { al: 'left', w: 700 });
          cross(930, y, 17, C.red, inn(t, st('e2') + i * 0.15, 0.4));
        });
      });
    });
    if (t < st('e5') - 0.1) {
      const phase = st('e4') - 0.1;
      cardIn(t, st('e3') - 0.1, 80, 1000, 920, 280, t < phase ? C.blue : C.red, () => {
        stateSwap(t, phase - 0.22, [80, 1000, 920, 280], () => {
          text('DATA YANG DIINCAR', 540, 1060, 27, C.cream, { w: 800 });
          text('login, PIN transaksi, dan SMS', 540, 1092, 21, C.mute);
          const items = [['LOGIN', C.blue, lock], ['PIN', C.gold, pinKey], ['SMS', C.teal, smsIcon]];
          items.forEach(([label, color, icon], i) => {
            miniTile(125 + i * 270, 1110, 250, 140, label, color, (cx, cy) => icon(cx, cy, label === 'PIN' ? 0.25 : 0.30, color));
          });
        }, () => {
          text('LAYAR + KAMERA', 540, 1060, 27, C.cream, { w: 800 });
          text('sesuai izin yang diperoleh', 540, 1092, 21, C.mute);
          miniTile(180, 1110, 330, 140, 'LAYAR', C.blue, (cx, cy) => eye(cx, cy, 0.30, C.blue));
          miniTile(570, 1110, 330, 140, 'KAMERA', C.red, (cx, cy) => cameraIcon(cx, cy, 0.30, C.red));
        }, 0.22, { bgOut: '#172437', bgIn: '#172437', radius: 24 });
      }, st('e5') - 0.1);
    } else {
      cardIn(t, st('e5') - 0.1, 110, 1030, 860, 220, C.teal, () => {
        shield(250, 1140, 0.42, C.teal, inn(t, st('e5'), 0.5));
        text('PENCEGAHAN SEBELUM INSTALL', 650, 1120, 27, C.cream, { w: 800 });
        text('lebih aman daripada menyesal', 650, 1170, 25, C.mute);
      });
    }
  });
}

// ---------------------------------------------------------------- 6. actionable prevention checklist
function s6(t) {
  backdrop('#251D35', '#100C19', C.amb, t, 66);
  scene(t, 5, () => {
    heading(t, K.vo.chapters[5].start - 0.35, 'AMANKAN HP', C.cream, 76);
    enter(t, st('f1') - 0.25, 210, 800, () => {
      phone(60, 480 + bob(t, 3, 1.1), 300, 640, (x, y, w, h) => {
        text('PLAY PROTECT', x + w / 2, y + 120, 22, C.ink, { w: 800, ls: 1 });
        shield(x + w / 2, y + 280, 0.62, C.teal, inn(t, st('f3'), 0.5));
        text('PERANGKAT', x + w / 2, y + 440, 23, C.ink, { w: 800 });
        text('lebih aman', x + w / 2, y + 480, 21, '#6C7280');
        rr(x + 35, y + 530, w - 70, 54, 27, C.teal); text('AMAN', x + w / 2, y + 566, 22, C.ink, { w: 800, ls: 2 });
      }, { bg: '#F2EDE4', compactStatus: true });
    }, { from: [-50, 30], s0: 0.94 });
    const rows = [
      ['f1', 'SUMBER RESMI', 'Google Play Store atau kanal tepercaya', C.blue, cloud],
      ['f2', 'HINDARI APK TIDAK DIKENAL', 'jangan dari tautan mencurigakan', C.red, apkIcon],
      ['f3', 'PLAY PROTECT + UPDATE', 'pindai perangkat dan perbarui Android', C.teal, shield],
      ['f4', 'HUBUNGI BANK RESMI', 'jika ada transaksi mencurigakan', C.gold, bank],
    ];
    rows.forEach(([id, title, sub, color, icon], i) => {
      const y = 480 + i * 160;
      cardIn(t, st(id) - 0.1, 410, y, 600, 140, color, () => {
        circle(470, y + 70, 30, color);
        if (icon === cloud) cloud(470, y + 70, 0.18, C.cream);
        else if (icon === shield) shield(470, y + 70, 0.20, C.cream, inn(t, st(id), 0.45));
        else icon(470, y + 70, 0.22, color);
        text(title, 525, y + 57, title.length > 24 ? 21 : 24, C.cream, { al: 'left', w: 800 });
        text(sub, 525, y + 98, 20, C.mute, { al: 'left' });
        check(955, y + 70, 28, C.ink, inn(t, st(id), 0.45));
      });
    });
    alpha(inn(t, st('f5') - 0.1, 0.3), () => {
      card(170, 1160, 740, 150, C.amb, 26);
      rr(198, 1160, 64, 6, [0, 0, 6, 6], C.gold);
      text('IKUTI JAVASCRIPT-28', 540, 1225, 30, C.ink, { w: 800, ls: 1 });
      text('ilmu teknologi berikutnya', 540, 1270, 24, C.ink, { w: 600 });
      arrow([[850, 1235], [875, 1235]], inn(t, st('f5'), 0.4), C.ink, 5);
    });
  });
}

await E.run({
  K,
  scenes: [s1, s2, s3, s4, s5, s6],
  label: 'KENALI HIRUDO',
  events: [['pop', st('a1')], ['click', st('b4')], ['thump', st('d3')], ['bell', st('f3')]],
  themes: Array.from({ length: 6 }, (_, i) => ({
    cut: 'dissolve',
    ...(i < 5 ? { chromeOut: 0.24, chromeOutDuration: 0.24 } : {}),
  })),
  transitionOverlay: dissolveBridge,
  worldPush: 0,
});
