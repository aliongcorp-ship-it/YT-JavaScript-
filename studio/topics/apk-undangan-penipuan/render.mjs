// "Undangan APK" - pro motion design: one visual world per chapter.
// All chats, apps, names and numbers on screen are illustrations.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { GlobalFonts } from '@napi-rs/canvas';
import * as E from '../../motion/editorial.mjs';
import * as P from '../../motion/pro.mjs';

const { C, TAU, ROOT, lerp, clamp, inOut, out3, inn, fade, alpha, rr, circle, poly, text, check, cross, trace, packets, seeded, lin, shadow, rgba } = E;
const { spring, enter, bob, move, camera, kinetic, callout, chip, layer, dust, shatter, card, ground, phone, tap, cloud, key, pcb } = P;
for (const [fam, pkg, w] of [['A', 'anton', 400], ['C', 'caveat', 700]]) {
  if (!GlobalFonts.registerFromPath(path.join(ROOT, `node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`), fam + w)) throw new Error('font ' + pkg);
}
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, en, wt } = K;
const g = () => E.g;
const ctx = (fn) => { E.g.save(); fn(E.g); E.g.restore(); };
const fill = (top, bottom = top) => { E.g.fillStyle = lin(0, -100, 0, 1900, [top, bottom]); E.g.fillRect(-300, -300, 1680, 2520); };
const between = (t, a, b) => inn(t, a, 0.35) * fade(t, b, 0.2);
const after = (t, id, d = 0.15) => t >= st(id) - d;
/** Headline that changes with the sentence: list of [sentenceId, words]. */
function titles(t, list, color) {
  let i = 0; list.forEach(([id], j) => { if (t >= st(id) - 0.2) i = j; });
  const [id, str] = list[i], t0 = i ? st(id) - 0.2 : st(id) - 0.6;
  kinetic(t, t0, str, 540, 375, 110, color);
}

// ------------------------------------------------------------------ small objects
function envelope(x, y, s = 1, rot = 0, body = '#FFF3E0', seal = '#C25B7C') {
  move(x, y, s, rot, () => {
    g().save(); shadow('rgba(0,0,0,0.35)', 30, 16); rr(-150, -100, 300, 200, 18, body); g().restore();
    poly([[-150, -92], [0, 26], [150, -92], [140, -100], [-140, -100]], 'rgba(0,0,0,0.07)');
    trace([[-146, -94], [0, 22], [146, -94]], 1, 'rgba(120,80,60,0.35)', 4);
    trace([[-146, 96], [-40, 0]], 1, 'rgba(120,80,60,0.2)', 3); trace([[146, 96], [40, 0]], 1, 'rgba(120,80,60,0.2)', 3);
    circle(0, 24, 34, seal); circle(0, 24, 25, null, 'rgba(255,255,255,0.45)', 3);
    heart(0, 24, 15, '#FFF3E0');
  });
}
function heart(x, y, s, col) { circle(x - s * 0.45, y - s * 0.25, s * 0.55, col); circle(x + s * 0.45, y - s * 0.25, s * 0.55, col); poly([[x - s * 0.96, y - s * 0.02], [x + s * 0.96, y - s * 0.02], [x, y + s]], col); }
function apkIcon(x, y, s = 1) {
  move(x, y, s, 0, () => {
    g().save(); shadow('rgba(0,0,0,0.3)', 18, 10); rr(-60, -60, 120, 120, 28, '#3DA35D'); g().restore();
    rr(-34, -10, 68, 46, 8, '#FFF6E6'); poly([[-34, -10], [-22, -32], [22, -32], [34, -10]], '#D8F0DE'); trace([[0, -30], [0, 34]], 1, '#3DA35D', 7);
    rr(-60, -60, 120, 46, [28, 28, 0, 0], 'rgba(255,255,255,0.14)');
  });
}
function hooded(x, y, s = 1, t = 0) {
  move(x, y, s, 0, () => {
    ground(0, 190, 200);
    poly([[-150, 180], [-108, 20], [-60, -20], [60, -20], [108, 20], [150, 180]], '#262B3A');
    g().beginPath(); g().ellipse(0, -74, 94, 108, 0, 0, TAU); g().fillStyle = '#2F3547'; g().fill();
    g().beginPath(); g().ellipse(0, -58, 62, 76, 0, 0, TAU); g().fillStyle = '#10131C'; g().fill();
    for (const d of [-24, 24]) rr(d - 13, -70 + (Math.sin(t * 2.3) > 0.97 ? 3 : 0), 26, 8, 4, '#FF8D7A');
    g().save(); shadow('rgba(0,0,0,0.4)', 24, 12); rr(-130, 70, 260, 120, 14, '#5A6275'); g().restore(); circle(0, 130, 18, '#C9CED8'); rr(-160, 184, 320, 16, 8, '#8D93A1');
  });
}
function coin(x, y, r = 34) { circle(x, y + 4, r, 'rgba(0,0,0,0.3)'); circle(x, y, r, '#E9B949'); circle(x, y, r * 0.72, null, '#FFE3A0', 4); text('Rp', x, y + r * 0.3, r * 0.8, '#7A5510', { w: 800 }); }
function bank(x, y, s = 1) {
  move(x, y, s, 0, () => {
    ground(0, 110, 160); poly([[-140, -60], [0, -140], [140, -60]], '#E8E2D4'); rr(-132, -62, 264, 22, 4, '#CFC7B4');
    for (const d of [-96, -32, 32, 96]) { rr(d - 17, -40, 34, 118, 6, '#F4EFE2'); rr(d + 5, -40, 8, 118, 3, 'rgba(0,0,0,0.12)'); }
    rr(-140, 78, 280, 28, 6, '#CFC7B4'); circle(0, -88, 20, '#E9B949');
  });
}
function warning(x, y, s = 1) { move(x, y, s, 0, () => { g().save(); shadow('rgba(0,0,0,0.3)', 20, 8); poly([[0, -70], [78, 62], [-78, 62]], '#FFD36B', '#1B2133', 9); g().restore(); rr(-9, -30, 18, 54, 9, C.ink); circle(0, 42, 11, C.ink); }); }
function shield(x, y, s = 1, col = '#2E9E6B', k = 1) {
  move(x, y, s, 0, () => {
    const shape = () => { g().beginPath(); g().moveTo(0, -130); g().bezierCurveTo(44, -100, 80, -96, 112, -94); g().bezierCurveTo(112, 30, 64, 100, 0, 136); g().bezierCurveTo(-64, 100, -112, 30, -112, -94); g().bezierCurveTo(-80, -96, -44, -100, 0, -130); g().closePath(); };
    g().save(); shadow('rgba(0,0,0,0.4)', 34, 18); shape(); g().fillStyle = col; g().fill(); g().restore();
    g().save(); shape(); g().clip(); g().fillStyle = 'rgba(255,255,255,0.16)'; g().fillRect(-130, -150, 130, 310); g().restore();
    check(0, 6, 92, '#FFFFFF', k);
  });
}
function toggle(x, y, on, col = '#2E9E6B') { rr(x - 55, y - 30, 110, 60, 30, on > 0.5 ? col : '#C3C8D2'); circle(x - 25 + 50 * on, y, 24, '#FFFFFF'); }
function parcel(x, y, s = 1) { move(x, y, s, 0, () => { rr(-90, -70, 180, 150, 12, '#C98F55'); rr(-90, -70, 180, 40, [12, 12, 0, 0], '#DDA76C'); rr(-18, -70, 36, 150, 0, '#E9D29A'); rr(30, 24, 46, 34, 4, '#FFF6E6'); }); }

// ------------------------------------------------------------------ 1. the invitation arrives
function wall1() {
  fill('#4A2440', '#1D0F1E');
  const r = seeded(31);
  for (let i = 0; i < 16; i++) envelope(r() * 1080, 250 + r() * 1150, 0.35 + r() * 0.5, (r() - 0.5) * 0.9, 'rgba(255,240,225,0.55)', '#8E3B5A');
  g().fillStyle = 'rgba(30,14,30,0.55)'; g().fillRect(-200, -200, 1480, 2400);
}
function chat(t) {
  return (x, y, w, h) => {
    rr(x, y, w, 190, 0, '#1F6F5C'); circle(x + 70, y + 130, 36, '#C3C8D2'); text('?', x + 70, y + 146, 44, '#5A6070', { w: 800 });
    text('+62 8xx-xxxx-1907', x + 126, y + 126, 32, '#FFFFFF', { al: 'left', w: 800 }); text('bukan kontak', x + 126, y + 164, 24, '#BFE3D6', { al: 'left', w: 700 });
    enter(t, st('a1') - 0.1, x + 260, y + 400, () => {
      card(x + 24, y + 230, 470, 320, '#FFFFFF', 28, 0.4);
      rr(x + 40, y + 248, 438, 170, 18, '#F6D7E0'); envelope(x + 259, y + 334, 0.62);
      apkIcon(x + 90, y + 482, 0.62); text('Surat Undangan', x + 144, y + 472, 30, C.ink, { al: 'left', w: 800 }); text('Pernikahan.apk  6,6 MB', x + 144, y + 512, 26, '#5A6070', { al: 'left', w: 700 });
    }, { from: [-200, 0] });
    enter(t, st('a3') - 0.1, x + 230, y + 630, () => { card(x + 24, y + 576, 440, 96, '#FFFFFF', 28, 0.4); text('Kami harap kehadirannya', x + 244, y + 636, 30, C.ink, { w: 700 }); }, { from: [-200, 0] });
  };
}
function s1(t) {
  layer('wall1', wall1, { blur: 12, t, depth: 1 });
  dust(t, 30, '#FFD9E4', 0.2);
  const hit = wt('a4', 'ketukan');
  camera(t, [[0, 540, 830, 1.0], [st('a2') - 0.1, 490, 700, 1.08], [st('a3') - 0.1, 510, 860, 1.05], [st('a4') - 0.1, 540, 830, 1.0]], () => {
    const slide = inOut((t - st('a4') + 0.2) / 0.6), px = lerp(235, 70, slide), pw = lerp(610, 530, slide);
    enter(t, -0.3, 540, 900, () => phone(px, 470, pw, 870, chat(t), { bg: '#E7DFD3', dark: true }), { s0: 0.85, from: [0, 90] });
    tap(t, hit, px + pw / 2 - 40, 800, '#FFD36B');
    if (t > st('a4') - 0.1) {
      enter(t, hit - 0.2, 850, 700, () => { card(670, 590, 360, 250, '#1F4E8C', 30); rr(700, 620, 70, 52, 10, '#E9B949'); text('TABUNGAN', 850, 750, 40, '#FFFFFF', { w: 800, ls: 3 }); text('4821  ••••  ••••', 850, 805, 30, '#BBD3F2', { f: 'M', w: 700 }); });
      const q = t - wt('a4', 'rekeningmu') + 0.3;
      if (q > 0) for (let i = 0; i < 7; i++) { const k = ((q * 0.8 + i / 7) % 1); if (q * 0.8 > i / 7) coin(850 - 40 * k + Math.sin(i * 3) * 70, lerp(850, 1270, k * k), 34); }
      if (t > hit) trace([[px + pw - 30, 800], [700, 700]], (t - hit) * 2.4, '#FF8D7A', 8, [22, 16]);
    }
  });
  chip(t, wt('a2', 'tidak') - 0.2, 650, 1200 + bob(t, 4), 'nomor asing', { color: '#FFD36B', size: 36 });
  if (t > st('a3') - 0.1) return void (titles(t, [['a1', 'ADA UNDANGAN?'], ['a2', 'NOMOR ASING'], ['a3', 'SOPAN SEKALI'], ['a4', 'SATU KETUKAN']], '#FFF1E8'));
  titles(t, [['a1', 'ADA UNDANGAN?'], ['a2', 'NOMOR ASING']], '#FFF1E8');
}

// ------------------------------------------------------------------ 2. it is an app
function desk2() {
  fill('#F7E3C4', '#E4B47A');
  g().globalAlpha = 0.35; for (let x = -100; x < 1200; x += 90) trace([[x, -100], [x, 2000]], 1, '#FFFFFF', 3); for (let y = 0; y < 2000; y += 90) trace([[-100, y], [1200, y]], 1, '#FFFFFF', 3);
}
function s2(t) {
  layer('desk2', desk2, { t, depth: 0.4 });
  dust(t, 24, '#7A4A1E', 0.12, 9);
  camera(t, [[st('b1') - 0.5, 540, 830, 1.0], [wt('b1', 'apk') - 0.4, 610, 800, 1.06], [st('b2') - 0.1, 540, 830, 1.0]], () => {
    if (!after(t, 'b2')) {
      enter(t, st('b1') - 0.3, 540, 800, () => {
        card(100, 640, 880, 330, '#FFFBF2', 36); apkIcon(230, 760, 1.3);
        text('Surat_Undangan', 340, 750, 52, C.ink, { al: 'left', w: 800 }); text('Pernikahan', 340, 820, 52, C.ink, { al: 'left', w: 800 });
        const hi = clamp((t - wt('b1', 'apk') + 0.15) * 3);
        if (hi > 0) rr(652, 768, 190 * hi, 74, 14, '#FFD36B'); text('.apk', 668, 820, 52, hi > 0.5 ? '#B0281A' : C.ink, { al: 'left', w: 800 });
        text('6,6 MB', 340, 900, 32, '#7A8090', { al: 'left', w: 700 });
      });
      const k = inOut((t - st('b1') - 0.2) / Math.max(0.5, wt('b1', 'apk') - st('b1') - 0.2)), mx = lerp(220, 748, k), my = lerp(1140, 805, k);
      circle(mx, my, 128, 'rgba(180,225,255,0.20)', '#2A2F3A', 20); trace([[mx + 92, my + 92], [mx + 190, my + 190]], 1, '#2A2F3A', 36);
    } else if (!after(t, 'b3')) {
      for (const [i, [x, label, col]] of [[320, 'FOTO', '#5AA9E6'], [760, 'DOKUMEN', '#8E97AD']].entries()) {
        enter(t, st('b2') - 0.1 + i * 0.2, x, 830, () => {
          card(x - 180, 620, 360, 430, '#FFFBF2', 32);
          if (i === 0) P.scenery(0, x - 140, 660, 280, 270, 18); else { rr(x - 110, 660, 220, 270, 16, '#EDF0F6'); for (let j = 0; j < 7; j++) rr(x - 80, 700 + j * 32, j % 3 === 2 ? 100 : 160, 13, 6, col); }
          text(label, x, 1006, 44, C.ink, { w: 800 });
        });
        cross(x, 800, 110, '#D1493B', (t - wt('b2', i ? 'dokumen' : 'foto') + 0.1) * 3);
      }
    } else if (!after(t, 'b4')) {
      const k = spring(t - wt('b3', 'memasang') + 0.2, 1.6, 4);
      ground(540, 1190, 330);
      move(540, 1010, 1, 0, () => { rr(-220, -90, 440, 260, 24, '#C98F55'); rr(-20, -90, 40, 260, 0, '#E9D29A'); poly([[-220, -90], [-290, -90 - 90 * k], [-70, -90 - 90 * k], [0, -90]], '#DDA76C'); poly([[220, -90], [290, -90 - 90 * k], [70, -90 - 90 * k], [0, -90]], '#B97E45'); });
      enter(t, wt('b3', 'memasang') - 0.2, 540, 700, () => apkIcon(540, lerp(960, 680, k) + bob(t, 8), 2.1));
      chip(t, wt('b3', 'android') - 0.2, 540, 1290, 'pemasang aplikasi Android', { color: '#1B2A41', ink: '#FFFFFF' });
    } else {
      const drop = inOut((t - wt('b5', 'masuk') + 0.5) / 0.7);
      enter(t, st('b4') - 0.1, 540, 930, () => phone(290, 560, 500, 780, (x, y, w, h) => {
        for (let i = 0; i < 9; i++) rr(x + 40 + (i % 3) * 140, y + 130 + Math.floor(i / 3) * 140, 96, 96, 24, ['#8CC7EA', '#F6C9A0', '#C9B5E8', '#B5EFC9', '#FFE08A', '#FFB3A4'][i % 6]);
        rr(x + 180, y + 550, 96, 96, 24, null, '#B8B2A6', 4);
      }));
      enter(t, st('b4'), 540, 760, () => { const bx = lerp(820, 518, drop), by = lerp(640, 1180, drop) - Math.sin(drop * Math.PI) * 120; apkIcon(bx, by + (drop ? 0 : bob(t, 10)), lerp(1.7, 0.8, drop)); });
      alpha(fade(t, wt('b5', 'masuk') - 0.4), () => chip(t, wt('b4', 'asing') - 0.3, 330, 640, 'aplikasi asing', { color: '#D1493B', ink: '#FFFFFF' }));
      if (drop >= 1) { circle(518, 1180, 70 + 90 * out3((t - wt('b5', 'masuk') - 0.2) / 0.8), null, rgba('#D1493B', fade(t, wt('b5', 'masuk') + 0.6, 0.6)), 10); chip(t, wt('b5', 'hapemu') - 0.2, 760, 1060, 'terpasang', { color: '#1B2A41', ink: '#FFFFFF' }); }
    }
  });
  titles(t, [['b1', 'LIHAT UJUNGNYA'], ['b2', 'BUKAN FOTO'], ['b3', 'PEMASANG'], ['b4', 'APLIKASI ASING'], ['b5', 'MASUK KE HP']], '#3A2412');
}

// ------------------------------------------------------------------ 3. asking permission
function wall3() {
  fill('#2E6C9E', '#10283F');
  for (let i = 0; i < 9; i++) circle(540, 900, 160 + i * 120, null, 'rgba(255,255,255,0.07)', 3);
}
function s3(t) {
  layer('wall3', wall3, { t, depth: 0.6 });
  dust(t, 30, '#CFE8FF', 0.18, 12);
  const next = wt('c2', 'lanjut'), allow = en('c3') - 0.15;
  camera(t, [[st('c1') - 0.5, 540, 850, 1.14], [st('c1') + 0.6, 540, 830, 1.0], [st('c2') - 0.1, 580, 920, 1.06], [st('c3') - 0.1, 540, 900, 1.08], [st('c4') - 0.1, 540, 830, 1.0]], () => {
    enter(t, st('c1') - 0.3, 540, 900, () => phone(230, 480, 620, 880, (x, y, w, h) => {
      const mid = x + w / 2;
      if (!after(t, 'c3')) {
        card(x + 30, y + 250, w - 60, 500, '#FFFFFF', 40, 0.5); warning(mid, y + 370, 1);
        text('Instal aplikasi', mid, y + 510, 46, C.ink, { w: 800 }); text('tidak dikenal?', mid, y + 566, 46, C.ink, { w: 800 });
        card(x + 70, y + 620, 190, 90, '#E4E7EE', 45, 0.2); text('Batal', x + 165, y + 678, 34, C.ink, { w: 800 });
        card(x + 290, y + 620, 210, 90, '#2E6C9E', 45, 0.3); text('Lanjutkan', x + 395, y + 678, 34, '#FFFFFF', { w: 800 });
      } else if (!after(t, 'c5')) {
        card(x + 30, y + 220, w - 60, 540, '#FFFFFF', 40, 0.5);
        circle(mid, y + 340, 70, '#FFE08A'); rr(mid - 42, y + 310, 84, 56, 14, C.ink); poly([[mid - 24, y + 364], [mid - 30, y + 390], [mid + 4, y + 364]], C.ink); for (const d of [-20, 0, 20]) circle(mid + d, y + 338, 6, '#FFE08A');
        text('Izinkan aplikasi ini', mid, y + 470, 40, C.ink, { w: 800 }); text('mengirim dan melihat', mid, y + 522, 40, C.ink, { w: 800 }); text('pesan SMS?', mid, y + 574, 40, C.ink, { w: 800 });
        card(x + 80, y + 620, w - 160, 90, t > allow ? '#D1493B' : '#2E6C9E', 45, 0.3); text(t > allow ? 'Diizinkan' : 'Izinkan', mid, y + 678, 36, '#FFFFFF', { w: 800 });
      } else {
        rr(x, y, w, h, 0, '#F9E3EA'); const r = seeded(44); for (let i = 0; i < 30; i++) { const fx = x + r() * w, fy = y + 90 + r() * (h - 120); for (let j = 0; j < 5; j++) circle(fx + Math.cos((j / 5) * TAU + t * 0.4) * 14, fy + Math.sin((j / 5) * TAU + t * 0.4) * 14, 11, 'rgba(194,91,124,0.28)'); }
        card(x + 40, y + 160, w - 80, 500, '#FFFDF8', 36, 0.5); text('Undangan', mid, y + 290, 76, '#8E3B5A', { f: 'C', w: 700 }); text('Pernikahan', mid, y + 366, 76, '#8E3B5A', { f: 'C', w: 700 }); heart(mid, y + 470, 56 + Math.sin(t * 3) * 4, '#E9728A'); text('Kami menantikanmu', mid, y + 600, 36, '#5A6070', { w: 700 });
      }
    }), { from: [0, 120] });
    if (!after(t, 'c3')) tap(t, next, 625, 1152, '#FFD36B');
    else if (!after(t, 'c5')) tap(t, allow, 540, 1152, '#FFD36B');
    if (after(t, 'c4') && !after(t, 'c5')) cross(540, 730, 130, '#D1493B', (t - wt('c4', 'tidak') + 0.1) * 2.6);
  });
  if (!after(t, 'c3')) chip(t, wt('c1', 'peringatan') - 0.2, 540, 1310, 'jangan diabaikan', { color: '#FFD36B', size: 36 });
  if (after(t, 'c5')) callout(t, wt('c5', 'layar'), 540, 1020, 540, 1290, 'hanya pengalih perhatian', { color: '#FFD36B' });
  titles(t, [['c1', 'PERINGATAN'], ['c2', 'JANGAN ASAL LANJUT'], ['c3', 'MINTA AKSES SMS'], ['c4', 'BUAT APA?'], ['c5', 'TIPUAN VISUAL']], '#F2F8FF');
}

// ------------------------------------------------------------------ 4. the codes leak
function night4() {
  fill('#3A2457', '#130C22');
  const r = seeded(17); for (let i = 0; i < 90; i++) text(String(Math.floor(r() * 10)), r() * 1080, 240 + r() * 1200, 26 + r() * 30, 'rgba(210,180,255,0.14)', { f: 'M', w: 700 });
}
function bubble(x, y, s, code) {
  move(x, y, s, 0, () => { card(-240, -76, 480, 152, '#FFFFFF', 34, 0.7); circle(-176, 0, 40, '#B07CD6'); rr(-198, -16, 44, 30, 8, '#FFFFFF'); text('Kode OTP kamu', -116, -14, 28, '#5A6070', { al: 'left', w: 700 }); text(code, -116, 42, 48, C.ink, { al: 'left', f: 'M', w: 700 }); });
}
function s4(t) {
  layer('night4', night4, { t, depth: 0.9 });
  dust(t, 30, '#D9C2FF', 0.18, 21);
  camera(t, [[st('d1') - 0.5, 540, 850, 1.14], [st('d1') + 0.6, 540, 830, 1.0], [st('d3') - 0.1, 540, 880, 1.06], [st('d4') - 0.1, 540, 850, 1.0]], () => {
    if (!after(t, 'd3')) {
      enter(t, st('d1') - 0.3, 540, 900, () => phone(280, 500, 520, 850, (x, y, w) => { text('Pesan', x + 36, y + 125, 46, '#F4F1EA', { al: 'left', w: 800 }); }, { bg: '#1B2133', dark: true }));
      for (const [i, code] of ['482 913', '075 268', '619 540'].entries()) enter(t, st('d1') + 0.2 + i * 0.45, 540, 760 + i * 180, () => bubble(540, 760 + i * 180 + bob(t, 4, 1.4, i), 0.86, code), { from: [260, 0] });
      chip(t, wt('d2', 'otp') - 0.2, 540, 1290, 'OTP lewat SMS', { color: '#FFD36B' });
    } else if (!after(t, 'd4')) {
      enter(t, st('d3') - 0.1, 540, 700, () => bubble(540, 700 + bob(t, 6), 1.3, '482 913'));
      enter(t, wt('d3', 'kunci') - 0.2, 390, 1060, () => key(390, 1060 + bob(t, 8), 1.3, lerp(-0.7, -0.08, inn(t, wt('d3', 'kunci') - 0.2, 0.8))), { from: [-200, 0] });
      enter(t, wt('d3', 'akunmu') - 0.3, 790, 1060, () => { card(670, 940, 240, 240, '#FFFFFF', 40); circle(790, 1020, 46, '#B07CD6'); rr(722, 1080, 136, 66, 33, '#B07CD6'); });
      chip(t, wt('d3', 'sekali') - 0.1, 540, 1290, 'sekali pakai', { color: '#FFF6E6' });
    } else {
      enter(t, st('d4') - 0.1, 250, 900, () => phone(80, 620, 330, 560, (x, y, w) => { for (let i = 0; i < 3; i++) { rr(x + 24, y + 110 + i * 110, w - 48, 86, 20, '#FFFFFF'); rr(x + 46, y + 134 + i * 110, 90, 12, 6, '#B07CD6'); rr(x + 46, y + 162 + i * 110, 180, 12, 6, '#C3C8D2'); } }), { from: [-200, 0] });
      enter(t, st('d4') + 0.1, 820, 860, () => hooded(820, 860, 1.05, t), { from: [200, 0] });
      const way = [[390, 800], [560, 650], [720, 780]];
      trace(way, (t - wt('d4', 'meneruskan') + 0.2) * 1.6, 'rgba(255,141,122,0.8)', 7, [18, 16]);
      if (t > wt('d4', 'meneruskan') + 0.2) packets(way, t, '#FFD36B', 4, 0.6, 16);
      chip(t, wt('d4', 'diam-diam') - 0.2, 400, 540, 'diam-diam', { color: '#FF8D7A', size: 36 });
      if (after(t, 'd5')) {
        enter(t, wt('d5', 'whatsapp') - 0.3, 330, 1290, () => { card(170, 1220, 320, 140, '#2E9E6B', 40); text('akun chat', 330, 1304, 42, '#FFFFFF', { w: 800 }); });
        enter(t, wt('d5', 'bank') - 0.3, 750, 1290, () => { card(590, 1220, 320, 140, '#FFF6E6', 40); bank(670, 1296, 0.45); text('bank', 810, 1304, 42, C.ink, { w: 800 }); });
      }
    }
  });
  titles(t, [['d1', 'KENAPA SMS?'], ['d2', 'KODE OTP'], ['d3', 'KUNCI AKUN'], ['d4', 'DITERUSKAN'], ['d5', 'AMBIL ALIH']], '#F5EEFF');
}

// ------------------------------------------------------------------ 5. accessibility abuse
function wall5() { pcb(33, '#5A201C'); g().fillStyle = 'rgba(40,10,10,0.45)'; g().fillRect(-200, -200, 1480, 2400); }
function cursor(x, y, s = 1) { move(x, y, s, 0, () => { g().save(); shadow('rgba(0,0,0,0.45)', 18, 10); poly([[0, 0], [0, 110], [28, 84], [50, 132], [76, 120], [54, 74], [92, 72]], '#FFFFFF', '#1B2133', 7); g().restore(); }); }
function s5(t) {
  layer('wall5', wall5, { blur: 4, t, depth: 0.7 });
  camera(t, [[st('e1') - 0.5, 540, 850, 1.14], [st('e1') + 0.6, 540, 830, 1.0], [st('e3') - 0.1, 540, 830, 1.06], [st('e4') - 0.1, 540, 880, 1.04], [st('e5') - 0.1, 540, 830, 1.0]], () => {
    if (after(t, 'e3') && !after(t, 'e4')) {
      enter(t, st('e3') - 0.1, 540, 850, () => {
        card(140, 540, 800, 700, '#FFF8EA', 44); circle(540, 760, 130, '#3C8DD9'); circle(540, 700, 24, '#FFFFFF'); trace([[470, 745], [610, 745]], 1, '#FFFFFF', 20); trace([[540, 745], [540, 800]], 1, '#FFFFFF', 22); trace([[540, 795], [500, 855]], 1, '#FFFFFF', 20); trace([[540, 795], [580, 855]], 1, '#FFFFFF', 20);
        text('Aksesibilitas', 540, 990, 62, C.ink, { w: 800 }); text('membacakan layar', 540, 1070, 40, '#5A6070', { w: 700 }); text('membantu menekan tombol', 540, 1140, 40, '#5A6070', { w: 700 });
      });
    } else {
      enter(t, st('e1') - 0.3, 540, 900, () => phone(250, 480, 580, 880, (x, y, w, h) => {
        const mid = x + w / 2;
        if (!after(t, 'e2')) { warning(mid, y + 330, 1.5); text('Minta izin lebih', mid, y + 530, 46, C.ink, { w: 800 }); card(x + 60, y + 600, w - 120, 110, '#D1493B', 55); text('Aktifkan', mid, y + 668, 40, '#FFFFFF', { w: 800 }); }
        else if (!after(t, 'e4') || after(t, 'e5')) {
          text('Aksesibilitas', x + 36, y + 130, 46, C.ink, { al: 'left', w: 800 });
          card(x + 30, y + 200, w - 60, 170, '#FFFFFF', 30, 0.3); apkIcon(x + 100, y + 285, 0.75); text('Undangan', x + 170, y + 298, 36, C.ink, { al: 'left', w: 800 });
          const off = after(t, 'e5') ? clamp((t - wt('e5', 'jangan') - 0.2) * 3) : 0;
          toggle(x + w - 110, y + 285, after(t, 'e5') ? 1 - off : 1, '#D1493B');
          if (after(t, 'e5')) alpha(off, () => shield(mid, y + 570, 1.05, '#2E9E6B', (t - wt('e5', 'jangan') - 0.4) * 2));
        } else {
          text('Saldo', x + 50, y + 150, 36, '#5A6070', { al: 'left', w: 700 }); text('Rp ••••••••', x + 50, y + 220, 56, C.ink, { al: 'left', w: 800 });
          for (let i = 0; i < 4; i++) { rr(x + 50, y + 280 + i * 70, w - 100, 46, 12, '#E4E0D7'); }
          const scan = clamp((t - wt('e4', 'membaca') + 0.2) / 1.2); if (scan > 0 && scan < 1) rr(x + 20, y + 100 + scan * 480, w - 40, 14, 7, 'rgba(209,73,59,0.75)');
          card(x + 60, y + 600, w - 120, 100, '#2E6C9E', 50); text('Kirim', mid, y + 662, 40, '#FFFFFF', { w: 800 });
        }
      }), { from: [0, 120] });
      if (after(t, 'e4') && !after(t, 'e5')) { const press = wt('e4', 'menekan') + 0.1, k = inOut((t - st('e4') - 0.3) / Math.max(0.4, press - st('e4') - 0.3)); cursor(lerp(860, 590, k), lerp(700, 1150, k), 1.1); tap(t, press, 590, 1150, '#FF8D7A'); }
    }
  });
  if (!after(t, 'e2')) chip(t, wt('e1', 'berbahaya') - 0.2, 540, 1310, 'lebih berbahaya', { color: '#FFD36B' });
  if (after(t, 'e2') && !after(t, 'e3')) chip(t, wt('e2', 'aksesibilitas') - 0.2, 540, 1140, 'izin aksesibilitas', { color: '#FFD36B', size: 46 });
  if (after(t, 'e4') && !after(t, 'e5')) chip(t, wt('e4', 'penjahat'), 540, 1310, 'bergerak sendiri', { color: '#FF8D7A', size: 36 });
  titles(t, [['e1', 'LEBIH BAHAYA'], ['e2', 'AKSESIBILITAS'], ['e3', 'ALAT BANTU'], ['e4', 'DISALAHGUNAKAN'], ['e5', 'JANGAN DIBERI']], '#FFF1E8');
}

// ------------------------------------------------------------------ 6. many disguises
function stage6() {
  fill('#245C47', '#0E2A22');
  for (let i = 0; i < 9; i++) { const x = -60 + i * 150; poly([[x, -100], [x + 80, -100], [x + 150, 2000], [x + 20, 2000]], i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.12)'); }
}
function disguise(kind, x, y) {
  card(x - 200, y - 190, 400, 380, '#FFF8EA', 36);
  if (kind === 0) { envelope(x, y - 40, 0.9); text('Undangan', x, y + 140, 44, C.ink, { w: 800 }); }
  if (kind === 1) { parcel(x, y - 50, 1.05); text('Foto paket', x, y + 140, 44, C.ink, { w: 800 }); }
  if (kind === 2) { rr(x - 90, y - 150, 180, 220, 12, '#EDF0F6'); rr(x - 90, y - 150, 180, 50, [12, 12, 0, 0], '#2F4A73'); text('TILANG', x, y - 114, 30, '#FFFFFF', { w: 800 }); for (let i = 0; i < 5; i++) rr(x - 66, y - 76 + i * 26, i % 2 ? 90 : 132, 11, 5, '#8E97AD'); circle(x + 46, y + 34, 24, null, '#D1493B', 6); text('Surat tilang', x, y + 140, 44, C.ink, { w: 800 }); }
  if (kind === 3) { rr(x - 90, y - 150, 180, 220, 12, '#FFF0C2'); text('PAJAK', x, y - 104, 36, '#7A5510', { w: 800 }); for (let i = 0; i < 3; i++) rr(x - 66, y - 70 + i * 28, 132, 11, 5, '#C9A55A'); coin(x, y + 34, 30); text('Tagihan pajak', x, y + 140, 44, C.ink, { w: 800 }); }
}
function s6(t) {
  layer('stage6', stage6, { t, depth: 0.7 });
  dust(t, 36, '#C8F5E0', 0.18, 8);
  camera(t, [[st('f1') - 0.5, 540, 830, 1.0], [st('f4') - 0.1, 540, 850, 0.98], [st('f5') - 0.1, 540, 830, 1.0]], () => {
    if (!after(t, 'f5')) {
      const spot = [[310, 645], [770, 645], [310, 1095], [770, 1095]], at = [st('f1') - 0.3, wt('f2', 'paket') - 0.3, wt('f3', 'tilang') - 0.3, wt('f3', 'pajak') - 0.3];
      spot.forEach(([x, y], i) => enter(t, at[i], x, y, () => { const yy = y + bob(t, 7, 1.5, i); disguise(i, x, yy); if (after(t, 'f4')) alpha(inn(t, wt('f4', 'polanya') + i * 0.1), () => apkIcon(x + 150, yy - 140, 0.8)); }, { rot: i % 2 ? 0.16 : -0.16 }));
      if (after(t, 'f4')) { chip(t, wt('f4', 'penasaran') - 0.2, 310, 865, 'penasaran', { color: '#FFD36B' }); chip(t, wt('f4', 'panik') - 0.2, 770, 865, 'panik', { color: '#FF8D7A' }); }
    } else {
      enter(t, st('f5') - 0.1, 540, 870, () => {
        const oct = (r) => Array.from({ length: 8 }, (_, i) => [540 + Math.cos(((i + 0.5) / 8) * TAU) * r, 810 + Math.sin(((i + 0.5) / 8) * TAU) * r]);
        g().save(); shadow('rgba(0,0,0,0.45)', 44, 24); poly(oct(300), '#FFF8EA'); g().restore(); poly(oct(272), '#D1493B'); text('STOP', 540, 870, 170, '#FFFFFF', { f: 'A', w: 400, ls: 6 });
      });
      chip(t, wt('f5', 'aplikasi') - 0.2, 540, 1230, 'file .apk = berhenti', { color: '#FFD36B', size: 46 });
    }
  });
  titles(t, [['f1', 'BANYAK SAMARAN'], ['f2', 'PAKET KURIR'], ['f3', 'SURAT RESMI?'], ['f4', 'POLANYA SAMA'], ['f5', 'BERHENTI']], '#F0FFF6');
}

// ------------------------------------------------------------------ 7. three shields
function sky7() {
  fill('#CBE7FF', '#8CBDEB');
  for (const [x, y, s] of [[160, 600, 0.9], [930, 520, 0.7], [860, 1180, 1.1], [120, 1250, 0.8]]) cloud(x, y, s, 'rgba(255,255,255,0.8)');
}
function s7(t) {
  layer('sky7', sky7, { blur: 3, t, depth: 1 });
  const rows = [['g2', 'Toko resmi saja', 'toko'], ['g3', 'Sumber asing: mati', 'matikan'], ['g4', 'Play Protect: nyala', 'menyala']];
  camera(t, [[st('g1') - 0.5, 540, 850, 1.1], [st('g1') + 0.6, 540, 830, 1.0]], () => {
    if (!after(t, 'g5')) {
      const cur = rows.reduce((a, [id], i) => (after(t, id) ? i : a), -1);
      enter(t, st('g1') - 0.3, 540, 660, () => shield(540, 660 + bob(t, 8), 1.35, '#2E6C9E', (t - st('g1')) * 1.5));
      rows.forEach(([id, label, word], i) => {
        const y = 940 + i * 150;
        enter(t, st('g1') + i * 0.2, 540, y, () => {
          const on = after(t, id), k = clamp((t - wt(id, word)) * 3);
          card(110, y - 62, 860, 124, on ? '#FFFFFF' : '#E3F0FB', 40, cur === i ? 1 : 0.3);
          circle(185, y, 40, on ? '#2E6C9E' : '#9DB9D4'); text(String(i + 1), 185, y + 15, 42, '#FFFFFF', { w: 800 });
          text(on ? label : 'Perisai', 250, y + 15, 42, on ? C.ink : '#7A8A9C', { al: 'left', w: 800 });
          if (on) toggle(880, y, i === 1 ? 1 - k : k);
        });
      });
    } else {
      enter(t, st('g5') - 0.1, 540, 900, () => phone(240, 490, 600, 870, (x, y, w) => {
        text('Izin SMS', x + 36, y + 135, 50, C.ink, { al: 'left', w: 800 });
        for (const [i, [name, col, ok]] of [['Pesan bawaan', '#3C8DD9', 1], ['Undangan', '#3DA35D', 0]].entries()) {
          const yy = y + 200 + i * 200; card(x + 30, yy, w - 60, 170, '#FFFFFF', 30, 0.4);
          if (ok) { circle(x + 105, yy + 85, 44, col); rr(x + 82, yy + 68, 46, 32, 8, '#FFFFFF'); } else apkIcon(x + 105, yy + 85, 0.75);
          text(name, x + 175, yy + 96, 28, C.ink, { al: 'left', w: 800 });
          toggle(x + w - 110, yy + 85, ok ? 1 : 1 - clamp((t - wt('g5', 'membaca')) * 3), ok ? '#2E9E6B' : '#D1493B');
        }
      }), { from: [0, 140] });
      tap(t, wt('g5', 'membaca') - 0.1, 730, 997, '#FFD36B');
      chip(t, wt('g5', 'sms'), 540, 1180, 'cabut yang mencurigakan', { color: '#FFD36B' });
    }
  });
  titles(t, [['g1', 'TIGA PERISAI'], ['g2', 'TOKO RESMI'], ['g3', 'KUNCI PINTUNYA'], ['g4', 'PLAY PROTECT'], ['g5', 'CEK IZIN']], '#123456');
}

// ------------------------------------------------------------------ 8. emergency steps
function wall8() {
  fill('#8E2A24', '#3A0E0C');
  for (let i = -8; i < 20; i++) poly([[i * 110, -100], [i * 110 + 46, -100], [i * 110 - 750, 2000], [i * 110 - 796, 2000]], 'rgba(255,255,255,0.045)');
}
function s8(t) {
  layer('wall8', wall8, { t, depth: 0.6 });
  const rows = [['h2', 'Matikan data & wifi', 'matikan'], ['h3', 'Blokir lewat bank', 'hubungi'], ['h4', 'Ganti sandi & PIN', 'mengganti'], ['h5', 'Hapus atau reset', 'hapus']];
  camera(t, [[st('h1') - 0.5, 540, 850, 1.1], [st('h1') + 0.6, 540, 830, 1.0]], () => {
    if (!after(t, 'h2')) {
      enter(t, st('h1') - 0.3, 540, 840, () => { move(540, 800, 1 + Math.sin(t * 6) * 0.03, 0, () => warning(0, 0, 3.2)); });
      chip(t, wt('h1', 'terlanjur') - 0.2, 540, 1200, 'bertindak sekarang', { color: '#FFF6E6', size: 46 });
      return;
    }
    const cur = rows.reduce((a, [id], i) => (after(t, id) ? i : a), 0), id = rows[cur][0];
    card(140, 500, 800, 420, '#FFF8EA', 40);
    enter(t, st(id) - 0.1, 540, 710, () => {
      if (cur === 0) for (const [i, [name, x]] of [['Data', 340], ['Wifi', 740]].entries()) {
        if (i) { for (let j = 1; j <= 3; j++) { g().beginPath(); g().arc(x, 710, j * 42, -Math.PI * 0.75, -Math.PI * 0.25); g().strokeStyle = C.ink; g().lineWidth = 20; g().lineCap = 'round'; g().stroke(); } circle(x, 710, 15, C.ink); }
        else for (let j = 0; j < 4; j++) rr(x - 80 + j * 45, 700 - j * 30, 30, 30 + j * 30, 8, C.ink);
        const k = clamp((t - wt('h2', 'matikan') - 0.2 - i * 0.3) * 3); text(name, x, 800, 44, C.ink, { w: 800 }); toggle(x, 860, 1 - k); cross(x, 660, 70, '#D1493B', k);
      }
      if (cur === 1) { bank(360, 700, 0.95); phone(640, 530, 200, 360, (x, y, w) => { circle(x + w / 2, y + 150, 56, '#2E9E6B'); move(x + w / 2, y + 150, 1, -0.7, () => { rr(-34, -12, 68, 24, 12, '#FFFFFF'); circle(-30, 4, 16, '#FFFFFF'); circle(30, 4, 16, '#FFFFFF'); }); }); for (let j = 0; j < 3; j++) circle(740, 680, 90 + ((t * 90 + j * 40) % 120), null, rgba('#2E9E6B', 1 - ((t * 90 + j * 40) % 120) / 120), 5); text('nomor resmi', 360, 870, 36, C.ink, { w: 800 }); }
      if (cur === 2) { rr(280, 550, 520, 300, 22, '#2A2F3A'); rr(298, 568, 484, 264, 10, '#F4F1EA'); rr(220, 850, 640, 30, 12, '#8D93A1'); text('perangkat lain', 540, 640, 36, '#5A6070', { w: 700 }); rr(340, 690, 400, 90, 45, '#FFFFFF', '#C3C8D2', 4); const n = Math.floor(clamp((t - wt('h4', 'mengganti')) / 1.4) * 8); for (let j = 0; j < n; j++) circle(385 + j * 44, 735, 13, C.ink); }
      if (cur === 3) { const k = clamp((t - wt('h5', 'hapus') - 0.2) / 1.0); if (k <= 0) apkIcon(540, 700, 1.9); shatter(k, 425, 585, 230, 230, ['#3DA35D', '#FFF6E6', '#2F7D48'], { n: 90, fall: 180 }); chip(t, wt('h5', 'pengaturan') - 0.3, 540, 850, 'reset pabrik', { color: '#1B2A41', ink: '#FFFFFF', size: 36 }); if (k >= 1) check(540, 690, 120, '#2E9E6B', (t - wt('h5', 'hapus') - 1.2) * 3); }
    });
    rows.forEach(([rid, label, word], i) => {
      const y = 990 + i * 110, on = after(t, rid);
      enter(t, st('h2') - 0.1 + i * 0.12, 540, y, () => { card(140, y - 46, 800, 92, on ? '#FFFFFF' : '#C9837E', 34, on ? 0.7 : 0.2); circle(200, y, 32, on ? '#D1493B' : '#A35A55'); if (on && t > wt(rid, word) + 0.6) check(200, y + 2, 32, '#FFFFFF', (t - wt(rid, word) - 0.6) * 3); else text(String(i + 1), 200, y + 12, 34, '#FFFFFF', { w: 800 }); text(label, 262, y + 13, 38, on ? C.ink : '#5E2723', { al: 'left', w: 800 }); });
    });
  });
  titles(t, [['h1', 'SUDAH TERLANJUR?'], ['h2', 'PUTUS INTERNET'], ['h3', 'TELEPON BANK'], ['h4', 'GANTI SANDI'], ['h5', 'BERSIHKAN HP']], '#FFF1E8');
}

// ------------------------------------------------------------------ 9. report fast
function wall9() {
  fill('#FFE9A8', '#F2B84B');
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; poly([[540, 830], [540 + Math.cos(a) * 1500, 830 + Math.sin(a) * 1500], [540 + Math.cos(a + 0.13) * 1500, 830 + Math.sin(a + 0.13) * 1500]], 'rgba(255,255,255,0.16)'); }
}
function clock(x, y, r, turns) {
  g().save(); shadow('rgba(0,0,0,0.35)', 40, 22); circle(x, y, r, '#1B2A41'); g().restore(); circle(x, y, r - 20, '#FFF8EA');
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; trace([[x + Math.sin(a) * (r - 52), y - Math.cos(a) * (r - 52)], [x + Math.sin(a) * (r - 34), y - Math.cos(a) * (r - 34)]], 1, '#1B2A41', 9); }
  trace([[x, y], [x + Math.sin(turns * TAU) * (r - 70), y - Math.cos(turns * TAU) * (r - 70)]], 1, '#D1493B', 12);
  trace([[x, y], [x + Math.sin(turns * TAU / 12) * (r - 120), y - Math.cos(turns * TAU / 12) * (r - 120)]], 1, '#1B2A41', 18); circle(x, y, 18, '#D1493B');
}
function s9(t) {
  layer('wall9', wall9, { t, depth: 0.5 });
  camera(t, [[st('i1') - 0.5, 540, 850, 1.12], [st('i1') + 0.6, 540, 830, 1.0], [st('i2') - 0.1, 540, 880, 1.04], [st('i3') - 0.1, 540, 830, 1.0]], () => {
    if (!after(t, 'i2')) {
      enter(t, st('i1') - 0.3, 540, 850, () => clock(540, 850, 300, (t - st('i1')) * 0.5));
    } else if (!after(t, 'i3')) {
      clock(540, 660, 170, (t - st('i1')) * 1.6);
      const boxes = [[200, 1100], [540, 1240], [880, 1100]];
      boxes.forEach(([x, y], i) => enter(t, st('i2') - 0.1 + i * 0.15, x, y, () => { card(x - 130, y - 90, 260, 180, '#FFF8EA', 30); bank(x, y - 10, 0.5); text(`rekening ${i + 1}`, x, y + 66, 30, C.ink, { w: 800 }); }));
      const way = [[540, 840], [200, 1010], [540, 1140], [880, 1010]];
      trace(way, (t - st('i2')) * 0.9, 'rgba(27,42,65,0.45)', 6, [16, 14]);
      const q = clamp((t - wt('i2', 'berpindah') + 0.3) / 1.8); if (q > 0) { const n = way.length - 1, s = Math.min(n - 1, Math.floor(q * n)), f = q * n - s; coin(lerp(way[s][0], way[s + 1][0], f), lerp(way[s][1], way[s + 1][1], f), 46); }
    } else if (!after(t, 'i4')) {
      enter(t, st('i3') - 0.1, 540, 850, () => { card(200, 540, 680, 620, '#FFF8EA', 44); rr(200, 540, 680, 130, [44, 44, 0, 0], '#1B2A41'); text('LAPOR SETELAH', 540, 628, 52, '#FFFFFF', { f: 'A', w: 400, ls: 3 }); text(`${Math.round(12 * out3((t - wt('i3', 'melapor') + 0.3) / 1.4))} jam`, 540, 930, 200, '#D1493B', { f: 'A', w: 400 }); text('banyak korban terlambat', 540, 1070, 40, '#5A6070', { w: 800 }); });
      chip(t, wt('i3', 'ojk') - 0.1, 540, 1280, 'data OJK, November 2026', { color: '#1B2A41', ink: '#FFFFFF', size: 36 });
    } else {
      enter(t, st('i4') - 0.1, 540, 850, () => {
        card(130, 520, 820, 760, '#FFF8EA', 44); shield(540, 700, 0.85, '#2E6C9E', (t - st('i4')) * 1.4);
        text('Indonesia', 540, 870, 54, C.ink, { w: 800 }); text('Anti-Scam Centre', 540, 940, 54, C.ink, { w: 800 });
        const hi = after(t, 'i5') ? inn(t, st('i5')) : 0;
        card(180, 990, 720, 110, hi > 0.5 ? '#2E6C9E' : '#E4E7EE', 55, 0.3); text('iasc.ojk.go.id', 540, 1062, 48, hi > 0.5 ? '#FFFFFF' : C.ink, { f: 'M', w: 700 });
        card(330, 1130, 420, 110, after(t, 'i5') && t > wt('i5', 'kontak') - 0.2 ? '#D1493B' : '#E4E7EE', 55, 0.3); text('Kontak 157', 540, 1201, 48, after(t, 'i5') && t > wt('i5', 'kontak') - 0.2 ? '#FFFFFF' : C.ink, { w: 800 });
      }, { from: [0, 140] });
    }
  });
  titles(t, [['i1', 'WAKTU PENTING'], ['i2', 'UANG BERPINDAH'], ['i3', 'JANGAN TUNDA'], ['i4', 'LAPORKAN'], ['i5', 'SIMPAN INI']], '#3A2412');
}

// ------------------------------------------------------------------ 10. recap
function s10(t) {
  layer('wall1', wall1, { blur: 12, t, depth: 1 });
  dust(t, 40, '#FFE8B0', 0.2, 17);
  const chalk = '#FFF6F0', yellow = '#FFE08A';
  camera(t, [[st('j1') - 0.5, 540, 850, 1.1], [st('j1') + 0.6, 540, 830, 1.0]], () => {
    if (!after(t, 'j3')) {
      enter(t, st('j1') - 0.2, 540, 850, () => { envelope(540, 800 + bob(t, 8), 1.8); }, { from: [0, 100] });
      chip(t, wt('j1', 'dipasang') - 0.3, 540, 1110, 'undangan asli tidak dipasang', { color: '#FFF6E6' });
      if (after(t, 'j2')) { enter(t, wt('j2', 'ujung') - 0.2, 540, 1240, () => { card(180, 1180, 720, 120, '#FFFFFF', 30); text('undangan', 420, 1256, 48, C.ink, { w: 800 }); rr(560, 1200, 180, 80, 14, '#FFD36B'); text('.apk', 650, 1256, 48, '#B0281A', { w: 800 }); }); tap(t, wt('j2', 'mengetuk'), 780, 1250, '#FF8D7A'); cross(830, 1240, 34, '#D1493B', (t - wt('j2', 'mengetuk') - 0.2) * 3); }
    } else if (!after(t, 'j4')) {
      const who = [[240, 620, '#FFB3A4', 'Ibu'], [840, 620, '#FFE08A', 'Ayah'], [240, 1140, '#B5EFC9', 'Nenek'], [840, 1140, '#BBDDFF', 'Kakek']];
      who.forEach(([x, y, col, name], i) => { trace([[540, 880], [x, y]], (t - wt('j3', 'kirim') - i * 0.12) * 1.8, 'rgba(255,240,220,0.6)', 6, [16, 14]); enter(t, st('j3') - 0.1 + i * 0.12, x, y, () => { card(x - 140, y - 140, 280, 280, col, 140); circle(x, y - 46, 50, C.ink); rr(x - 70, y + 10, 140, 70, 35, C.ink); text(name, x, y + 120, 34, C.ink, { w: 800 }); }); });
      enter(t, st('j3') - 0.1, 540, 880, () => { card(400, 790, 280, 180, '#D1493B', 40); poly([[505, 835], [590, 880], [505, 925]], '#FFFFFF'); text('kirim', 540, 955, 28, '#FFFFFF', { w: 800 }); });
    } else {
      [['foto paket', 300, 640, '#FFB3A4'], ['surat tilang', 780, 650, '#FFE08A'], ['tagihan', 300, 840, '#B5EFC9'], ['undangan', 780, 850, '#BBDDFF']].forEach(([s, x, y, c], i) => enter(t, st('j4') - 0.1 + i * 0.16, x, y, () => { const yy = y + bob(t, 7, 1.7, i); card(x - 205, yy - 74, 410, 148, c, 46); poly([[x - 90, yy + 70], [x - 110, yy + 112], [x - 40, yy + 70]], c); text(s, x, yy + 16, 46, C.ink, { w: 800 }); }, { rot: i % 2 ? 0.2 : -0.2 }));
      chip(t, wt('j4', 'komentar') - 0.2, 540, 1060, 'tulis di kolom komentar', { color: '#FFF6E6' });
      if (after(t, 'j5')) enter(t, st('j5') - 0.1, 540, 1260, () => { const press = wt('j5', 'berikutnya') - 0.2, on = t > press; card(270, 1198, 540, 124, on ? '#5B6172' : '#D1493B', 62); text(on ? 'DIIKUTI' : 'IKUTI', on ? 510 : 540, 1286, 66, '#FFFFFF', { f: 'A', w: 400, ls: 4 }); if (on) check(690, 1262, 52, '#FFFFFF', (t - press) * 4); tap(t, press, 650, 1262, '#FFD36B'); });
    }
  });
  titles(t, [['j1', 'TAK PERLU DIPASANG'], ['j2', 'CEK UJUNG FILE'], ['j3', 'KIRIM KE KELUARGA'], ['j4', 'PERNAH DAPAT?'], ['j5', 'IKUTI']], chalk);
}

// ------------------------------------------------------------------ recorded sound effects
const events = [
  ['popin', st('a1')], ['tick', wt('a2', 'tidak') - 0.2], ['popin', st('a3') - 0.1], ['click', wt('a4', 'ketukan')], ['drop', wt('a4', 'rekeningmu')],
  ['swish2', st('b1') - 0.2], ['tick', wt('b1', 'apk') - 0.1], ['thump', wt('b2', 'foto')], ['thump', wt('b2', 'dokumen')], ['card1', wt('b3', 'memasang') - 0.2], ['popin', wt('b4', 'asing') - 0.3], ['drop', wt('b5', 'masuk') + 0.2],
  ['bell', wt('c1', 'peringatan') - 0.2, 0.7], ['click', wt('c2', 'lanjut')], ['click', en('c3') - 0.15], ['thump', wt('c4', 'tidak')], ['flip', st('c5') - 0.1],
  ['popin', st('d1') + 0.2], ['popin', st('d1') + 0.65], ['popin', st('d1') + 1.1], ['bell', wt('d3', 'kunci') - 0.2, 0.6], ['swish1', wt('d4', 'meneruskan')], ['pop', wt('d5', 'bank') - 0.3],
  ['thump', wt('e1', 'berbahaya')], ['popin', wt('e2', 'aksesibilitas') - 0.2], ['paper', st('e3') - 0.1], ['click', wt('e4', 'menekan') + 0.1], ['tick', wt('e5', 'jangan') + 0.2],
  ['card1', st('f1') - 0.3], ['card2', wt('f2', 'paket') - 0.3], ['card1', wt('f3', 'tilang') - 0.3], ['card2', wt('f3', 'pajak') - 0.3], ['popin', wt('f4', 'penasaran') - 0.2], ['thump', st('f5') - 0.1],
  ['popin', st('g1') - 0.2], ['click', wt('g2', 'toko')], ['click', wt('g3', 'matikan')], ['click', wt('g4', 'menyala')], ['click', wt('g5', 'membaca') - 0.1],
  ['bell', st('h1'), 0.7], ['click', wt('h2', 'matikan') + 0.2], ['tick', wt('h3', 'hubungi')], ['tick', wt('h4', 'mengganti')], ['glass', wt('h5', 'hapus') + 0.2, 0.6],
  ['tick', st('i1')], ['swish3', wt('i2', 'berpindah') - 0.3], ['pop', wt('i3', 'melapor')], ['paper', st('i4') - 0.1], ['popin', wt('i5', 'kontak') - 0.2],
  ['popin', st('j1') - 0.1], ['click', wt('j2', 'mengetuk')], ['swish2', wt('j3', 'kirim')], ['popin', wt('j4', 'komentar') - 0.2], ['bell', wt('j5', 'berikutnya') - 0.2],
];

const themes = [{ cut: 'iris' }, { light: true, cut: 'swipe' }, { cut: 'zoom' }, { cut: 'down' }, { cut: 'blinds' }, { cut: 'iris' }, { light: true, cut: 'swipe' }, { cut: 'zoom' }, { light: true, cut: 'blinds' }, { cut: 'wipe' }];
await E.run({ K, scenes: [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10], label: 'CEK APK', events, themes });
