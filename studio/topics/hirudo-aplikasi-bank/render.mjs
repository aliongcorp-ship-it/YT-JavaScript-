// Hirudo — six code-drawn editorial scenes. No downloaded imagery or real bank screens.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as E from '../../motion/editorial.mjs';

const { C, TAU, lerp, clamp, inn, fade, alpha, at, rr, circle, poly, text, panel, tag, check, cross, trace, arrow, lin, shadow } = E;
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, wt } = K;
const g = () => E.g;

function background(top = '#111D32', bottom = '#080E19', t = 0, accent = C.blue) {
  E.paper(top, bottom);
  E.grid(t, 0.025, 90);
  alpha(0.10, () => {
    circle(930, 300, 180, accent);
    circle(80, 1260, 130, C.teal);
  });
}
function heading(t, t0, value, color = C.cream, size = 72, end = null) {
  const a = inn(t, t0, 0.35) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => text(value, 540, 390, size, color, { w: 800, ls: 1 }));
}
function note(t, t0, value, x, y, size = 30, color = C.mute, end = null, al = 'center') {
  const a = inn(t, t0, 0.3) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => text(value, x, y, size, color, { w: 600, al }));
}
function pill(t, t0, value, x, y, color = C.amb, size = 28, end = null) {
  const a = inn(t, t0, 0.3) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => tag(value, x, y, { color, size }));
}
function cardIn(t, t0, x, y, w, h, accent, draw, end = null) {
  const a = inn(t, t0, 0.28) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => { panel(x, y, w, h, { accent }); draw(); });
}

// Keep the outgoing layout clear before a chapter dissolve and the incoming layout after it.
function scene(t, index, draw) {
  const c = K.vo.chapters[index];
  const content = inn(t, c.start, 0.3) * fade(t, c.end - 0.3, 0.3);
  const edge = Math.min(Math.abs(t - c.start), Math.abs(t - c.end));
  const bridge = clamp(1 - edge / 0.18) * (1 - content);
  // The same neutral mark bridges both sides of a dissolve, so there is no empty or colliding layout.
  if (bridge > 0.004) alpha(bridge, () => {
    circle(540, 800, 64, '#172333', C.amb, 3);
    text('JS', 540, 818, 38, C.cream, { w: 800, ls: 2 });
  });
  alpha(content, draw);
}

function phone(x, y, s, draw, screen = '#F2EDE4') {
  at(x, y, s, 0, () => {
    shadow('rgba(0,0,0,0.38)', 28, 18);
    rr(-180, -350, 360, 700, 42, '#26364B');
    rr(-169, -337, 338, 674, 34, '#101923');
    shadow('transparent', 0);
    rr(-156, -306, 312, 600, 24, screen);
    g().save(); g().beginPath(); g().roundRect(-156, -306, 312, 600, 24); g().clip(); draw(); g().restore();
    rr(-38, -329, 76, 10, 5, '#53647A');
    circle(0, -329, 4, '#101923');
    rr(-42, 326, 84, 6, 3, '#53647A');
    rr(-184, -190, 5, 92, 2, '#53647A'); rr(179, -210, 5, 110, 2, '#53647A');
  });
}
function shopping(x, y, s = 1, color = C.amb) {
  at(x, y, s, 0, () => {
    rr(-82, -58, 164, 142, 18, color);
    g().save(); g().strokeStyle = color; g().lineWidth = 13; g().beginPath(); g().arc(0, -58, 48, Math.PI, 0); g().stroke(); g().restore();
    circle(-38, 8, 10, C.ink); circle(38, 8, 10, C.ink);
    rr(-48, 42, 96, 10, 5, C.ink);
  });
}
function video(x, y, s = 1, color = C.blue) {
  at(x, y, s, 0, () => {
    rr(-92, -62, 184, 124, 18, color);
    poly([[-20, -32], [42, 0], [-20, 32]], C.cream);
    rr(-70, 78, 140, 10, 5, '#53647A');
  });
}
function bank(x, y, s = 1, color = C.blue) {
  at(x, y, s, 0, () => {
    poly([[-110, -52], [0, -122], [110, -52]], color);
    rr(-122, -52, 244, 22, 4, color);
    for (const x0 of [-88, -30, 30, 88]) rr(x0 - 12, -20, 24, 112, 4, color);
    rr(-126, 94, 252, 24, 4, color);
    rr(-140, 122, 280, 18, 4, color);
    circle(0, -66, 13, C.cream);
  });
}
function bug(x, y, s = 1, color = C.red) {
  at(x, y, s, 0, () => {
    circle(0, 10, 60, color);
    circle(0, -56, 30, color);
    for (const [a, b, c, d] of [[-45,-20,-82,-52],[45,-20,82,-52],[-48,20,-88,44],[48,20,88,44],[-28,55,-52,88],[28,55,52,88]]) trace([[a,b],[c,d]], 1, color, 9);
    circle(-12, -60, 5, C.cream); circle(12, -60, 5, C.cream);
  });
}
function shield(x, y, s = 1, color = C.teal, k = 1) {
  at(x, y, s, 0, () => {
    g().beginPath(); g().moveTo(0, -100); g().bezierCurveTo(40, -78, 72, -74, 92, -70); g().bezierCurveTo(92, 30, 52, 82, 0, 110); g().bezierCurveTo(-52, 82, -92, 30, -92, -70); g().bezierCurveTo(-72, -74, -40, -78, 0, -100); g().closePath(); g().fillStyle = color; g().fill();
    check(0, 4, 72, '#FFFFFF', k);
  });
}
function lock(x, y, s = 1, color = C.gold) {
  at(x, y, s, 0, () => {
    g().save(); g().strokeStyle = color; g().lineWidth = 18; g().beginPath(); g().arc(0, -38, 48, Math.PI, 0); g().stroke(); g().restore();
    rr(-72, -38, 144, 116, 18, color); circle(0, 10, 13, C.ink); rr(-7, 18, 14, 34, 5, C.ink);
  });
}
function eye(x, y, s = 1, color = C.blue) {
  at(x, y, s, 0, () => {
    g().save(); g().strokeStyle = color; g().lineWidth = 10; g().beginPath(); g().moveTo(-92, 0); g().bezierCurveTo(-48, -66, 48, -66, 92, 0); g().bezierCurveTo(48, 66, -48, 66, -92, 0); g().stroke(); g().restore();
    circle(0, 0,  30, color); circle(0, 0, 12, C.ink);
  });
}
function camera(x, y, s = 1, color = C.blue) {
  at(x, y, s, 0, () => {
    rr(-82, -52, 164, 112, 20, color); rr(-38, -76, 76, 28, 8, color); circle(0, 4,  30, C.ink); circle(0, 4, 18, C.cream);
  });
}
function sms(x, y, s = 1, color = C.teal) {
  at(x, y, s, 0, () => {
    rr(-90, -62, 180, 124, 28, color); poly([[-48, 54], [-70, 92], [-12, 54]], color);
    for (let i = 0; i < 3; i++) circle(-42 + i * 42, 0, 10, C.ink);
  });
}
function access(x, y, s = 1, color = C.gold) {
  at(x, y, s, 0, () => {
    circle(0, -72, 22, color); trace([[0,-42],[0,34]], 1, color, 16); trace([[-58,-18],[0,-42],[58,-18]], 1, color, 14); trace([[0,34],[-48,92]], 1, color, 14); trace([[0,34],[48,92]], 1, color, 14);
  });
}
function updateIcon(x, y, s = 1, color = C.amb) {
  at(x, y, s, 0, () => {
    g().save(); g().strokeStyle = color; g().lineWidth = 12; g().lineCap = 'round'; g().beginPath(); g().arc(0, 0,  60, -Math.PI * 0.8, Math.PI * 0.65); g().stroke(); g().restore();
    poly([[48,- 60 + 4],[82,- 60 + 4],[ 60, - 60 - 30]], color);
  });
}

// 1 — a normal shopping app hides a second, malicious stage.
function s1(t) {
  background('#102544', '#080E1A', t, C.blue);
  scene(t, 0, () => {
  heading(t, st('a1') - 0.2, 'APLIKASI NORMAL?', C.cream, 70);
  phone(350, 760, 0.82, () => {
    text('BELANJA', 0, -220, 30, C.ink, { w: 800 });
    shopping(0, -80, 0.62, C.amb);
    rr(-108, 40, 216, 54, 12, '#D8C49A'); text('DISKON', 0, 77, 24, C.ink, { w: 800 });
    rr(-108, 118, 216, 54, 12, '#D8C49A'); text('BELANJA', 0, 155, 24, C.ink, { w: 800 });
  });
  cardIn(t, st('a1') - 0.1, 620, 500, 380, 390, C.red, () => {
    if (t < st('a5') - 0.1) {
      bug(810, 665, 0.72, C.red);
      text('HIRUDO', 810, 805, 40, C.cream, { w: 800 });
      text('ANDROID RAT', 810, 850, 25, C.mute, { w: 700, ls: 2 });
    } else {
      eye(810, 650, 0.65, C.red);
      text('LAYAR PALSU', 810, 805, 32, C.cream, { w: 800 });
      text('bukan sekadar overlay', 810, 850, 23, C.mute);
    }
  });
  if (t < st('a3') - 0.25) note(t, st('a2'), 'LAPORAN THREATFABRIC - 14 OKTOBER 2026', 540, 1190, 27, C.blue, st('a3') - 0.25);
  if (t >= st('a3') - 0.1 && t < st('a4') - 0.25) {
    cardIn(t, st('a3') - 0.1, 110, 1080, 860, 170, C.blue, () => {
      eye(235, 1165, 0.42, C.blue); text('KENDALI JARAK JAUH', 625, 1155, 30, C.cream, { w: 800 }); text('perangkat dapat dikendalikan dari luar', 625, 1200, 25, C.mute);
    }, st('a4') - 0.25);
  }
  if (t >= st('a4') - 0.1 && t < st('a5') - 0.25) pill(t, st('a4'), 'SASARAN: APLIKASI KEUANGAN', 540, 1300, C.teal, 27, st('a5') - 0.25);
  if (t >= st('a5') - 0.1) note(t, st('a5'), 'BUKAN SEKADAR OVERLAY', 540, 1300, 28, C.red);
  });
}
// 2 — dropper and payload are separate apps; a fake update connects them.
function s2(t) {
  background('#2A2118', '#12100D', t, C.amb);
  scene(t, 1, () => {
  heading(t, st('b1') - 0.2, 'DUA APLIKASI', C.cream,  70);
  cardIn(t, st('b1') - 0.1, 70, 500, 390, 410, C.amb, () => {
    shopping(265, 640, 0.72, C.amb); text('APLIKASI 1', 265, 790, 30, C.cream, { w: 800 }); text('DROPPER', 265, 840, 27, C.amb, { w: 700 });
  });
  cardIn(t, st('b2') - 0.1, 620, 500, 390, 410, C.red, () => {
    bug(815, 640, 0.62, C.red); text('APLIKASI 2', 815, 790,  30, C.cream, { w: 800 }); text('PAYLOAD', 815, 840, 27, C.red, { w: 700 });
  });
  arrow([[475, 705], [605, 705]], inn(t, st('b2'), 0.5), C.gold, 8);
  note(t, st('b3'), 'DUA APLIKASI YANG TERPISAH', 540, 990, 30, C.cream);
  cardIn(t, st('b4') - 0.1, 110, 1060, 860, 230, C.amb, () => {
    updateIcon(220, 1170, 0.48, C.amb); text('PEMBERITAHUAN PALSU', 625, 1145,  30, C.cream, { w: 800 }); text('pembaruan yang tidak diminta', 625, 1190, 26, C.mute);
  });
  if (t >= st('b5') - 0.1) {
    pill(t, st('b5'), 'PASANG PAKET TAMBAHAN', 540, 1330, C.red, 27);
  }
  });
}
// 3 — Accessibility is a powerful permission; the fake checkout is a separate screen.
function s3(t) {
  background('#211A35', '#100C19', t, '#B07CD6');
  scene(t, 2, () => {
  heading(t, st('c1') - 0.2, 'IZIN SENSITIF', C.cream,  70);
  cardIn(t, st('c1') - 0.1, 80, 480, 920, 230, '#B07CD6', () => {
    access(210, 595, 0.55, C.gold); text('ACCESSIBILITY', 650, 570, 30, C.cream, { w: 800 }); text('baca layar - kendalikan aplikasi', 650, 625, 26, C.mute);
  });
  phone(275, 1010, 0.62, () => {
    text('HP ANDROID', 0, -220, 27, C.ink, { w: 800 }); eye(0, -70, 0.52, C.blue); rr(-105, 40, 210, 48, 12, '#D8C49A'); text('LAYAR TERBUKA', 0, 72, 21, C.ink, { w: 800 });
  }, '#F2EDE4');
  cardIn(t, st('c4') - 0.1, 570, 790, 430, 440, C.red, () => {
    text('HALAMAN BAYARAN', 785, 855, 25, C.cream, { w: 800 }); lock(785, 965, 0.46, C.gold);
    rr(625, 1050, 320, 48, 10, '#F2EDE4'); text('PIN', 785, 1083, 25, C.ink, { w: 800 });
    if (t >= st('c5') - 0.1) { rr(625, 1120, 320,  70, 10, C.red); text('HASIL PALSU', 785, 1165, 25, C.cream, { w: 800 }); }
  });
  if (t < st('c4') - 0.1) cardIn(t, st('c1') - 0.1, 570, 790, 430, 440, C.blue, () => { eye(785, 965, 0.65, C.blue); text('APLIKASI LAIN', 785, 1120, 26, C.mute); });
  if (t >= st('c3') - 0.1) note(t, st('c3'), 'JANGAN BERIKAN IZIN TIDAK WAJAR', 540, 1320, 28, C.gold);
  });
}
// 4 — the reported Indonesian replacement set, with the number clarified on screen.
function s4(t) {
  background('#2B1820', '#120B12', t, C.red);
  scene(t, 3, () => {
  heading(t, st('d1') - 0.2, 'APLIKASI BANK DIGANTI', C.cream, 62);
  cardIn(t, st('d1') - 0.1, 80, 480, 920, 180, C.red, () => {
    text('8', 250, 590, 88, C.gold, { w: 800 }); text('APLIKASI', 250, 635, 24, C.mute, { w: 700, ls: 2 });
    rr(480, 515, 2, 110, 1, C.line); text('7', 710, 590, 88, C.cream, { w: 800 }); text('BANK', 710, 635, 24, C.mute, { w: 700, ls: 2 });
  });
  if (t >= st('d2') - 0.1) note(t, st('d2'), 'BUKAN BUKTI DELAPAN BANK DIBOBOL', 540, 725, 27, C.gold);
  cardIn(t, st('d1') - 0.1, 80, 800, 390, 300, C.blue, () => { bank(275, 910, 0.55, C.blue); text('APLIKASI ASLI', 275, 1040, 27, C.cream, { w: 800 }); });
  cardIn(t, st('d1') - 0.1, 610, 800, 390, 300, C.red, () => { bank(805, 910, 0.55, C.red); text('SALINAN', 805, 1040, 27, C.cream, { w: 800 }); });
  arrow([[485, 950], [595, 950]], inn(t, st('d3'), 0.5), C.gold, 8);
  if (t >= st('d4') - 0.1) note(t, st('d4'), 'NAMA PAKET + VERSI SAMA', 805, 1140, 24, C.red);
  cardIn(t, st('d5') - 0.1, 110, 1190, 860, 130, C.teal, () => { text('TOLAK PENGHAPUSAN / INSTALASI', 540, 1265, 29, C.cream, { w: 800 }); });
  });
}
// 5 — the patched app changes security answers; data and camera are separate risks.
function s5(t) {
  background('#102A2A', '#091416', t, C.teal);
  scene(t, 4, () => {
  heading(t, st('e1') - 0.2, 'KEAMANAN DIUBAH', C.cream, 68);
  cardIn(t, st('e1') - 0.1, 70, 480, 440, 480, C.red, () => { bank(290, 650, 0.62, C.red); text('APLIKASI BANK', 290, 850, 28, C.cream, { w: 800 }); text('dari dalam', 290, 895, 25, C.mute); });
  cardIn(t, st('e1') - 0.1, 550, 480, 460, 480, C.teal, () => {
    text('PEMERIKSAAN', 780, 545, 27, C.cream, { w: 800 });
    ['TANDA TANGAN', 'ACCESSIBILITY', 'PLAY INTEGRITY'].forEach((label, i) => {
      const y = 625 + i * 92; rr(585, y -  30, 390,  60, 10, '#172B3B'); text(label, 620, y + 9, 22, i === 0 ? C.gold : C.cream, { al: 'left', w: 700 }); cross(930, y, 17, C.red, inn(t, st('e2') + i * 0.15, 0.4));
    });
  });
  if (t < st('e5') - 0.1) {
    cardIn(t, st('e3') - 0.1, 80, 1040, 920, 280, C.blue, () => {
      text('DATA YANG DIINCAR', 540, 1100, 27, C.cream, { w: 800 });
      [['LOGIN', 220, C.blue], ['PIN', 540, C.gold], ['SMS', 860, C.teal]].forEach(([label, x, color]) => { circle(x, 1180,  30, color); text(label, x, 1190, 22, C.ink, { w: 800 }); });
      if (t >= st('e4') - 0.1) { camera(220, 1260, 0.28, C.blue); eye(540, 1260, 0.28, C.blue); text('LAYAR + KAMERA', 760, 1270, 25, C.mute); }
    });
  } else {
    cardIn(t, st('e5') - 0.1, 110, 1080, 860, 220, C.teal, () => { shield(250, 1185, 0.42, C.teal, inn(t, st('e5'), 0.5)); text('PENCEGAHAN SEBELUM INSTALL', 650, 1165, 27, C.cream, { w: 800 }); text('lebih aman daripada menyesal', 650, 1215, 25, C.mute); });
  }
  });
}
// 6 — a compact, actionable prevention checklist and the channel call to action.
function s6(t) {
  background('#251D35', '#100C19', t, C.amb);
  scene(t, 5, () => {
  heading(t, st('f1') - 0.2, 'AMANKAN HPMU', C.cream,  70);
  const rows = [
    ['f1', 'SUMBER RESMI', 'Google Play Store atau kanal tepercaya', C.blue],
    ['f2', 'HINDARI APK TIDAK DIKENAL', 'jangan dari tautan mencurigakan', C.red],
    ['f3', 'PLAY PROTECT + UPDATE', 'pindai perangkat dan perbarui Android', C.teal],
    ['f4', 'HUBUNGI BANK RESMI', 'jika ada transaksi mencurigakan', C.gold],
  ];
  rows.forEach(([id, title, sub, color], i) => {
    const y = 480 + i * 165;
    cardIn(t, st(id) - 0.1, 90, y, 900, 140, color, () => {
      circle(165, y + 70,  30, color); check(165, y + 70,  30, C.ink, inn(t, st(id), 0.45));
      text(title, 225, y +  60, 28, C.cream, { al: 'left', w: 800 }); text(sub, 225, y + 105, 24, C.mute, { al: 'left' });
    });
  });
  alpha(inn(t, st('f5') - 0.1, 0.3), () => {
    panel(170, 1180, 740, 140, { fill: C.amb, accent: C.gold });
    text('IKUTI JAVASCRIPT-28', 540, 1245, 30, C.ink, { w: 800, ls: 1 });
    text('ilmu teknologi berikutnya', 540, 1290, 24, C.ink, { w: 600 });
  });
  });
}
await E.run({
  K,
  scenes: [s1, s2, s3, s4, s5, s6],
  label: 'KENALI HIRUDO',
  events: [['pop', st('a1')], ['click', st('b4')], ['thump', st('d3')], ['bell', st('f3')]],
  themes: Array.from({ length: 6 }, () => ({ cut: 'fade' })),
});
