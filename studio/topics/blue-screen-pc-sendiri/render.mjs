// Blue Screen di PC Sendiri — six code-drawn editorial scenes.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import * as E from '../../motion/editorial.mjs';

const { C, TAU, lerp, clamp, inn, fade, alpha, at, rr, circle, poly, text, panel, tag, check, cross, trace, arrow, lin, shadow } = E;
const K = E.load(path.dirname(fileURLToPath(import.meta.url)));
const { st, wt } = K;
const g = () => E.g;

function background(top = '#111D32', bottom = '#080E19', t = 0) {
  g().fillStyle = lin(0, 0, 0, 1920, [top, bottom]);
  g().fillRect(-200, -100, 1480, 2120);
  E.grid(t, 0.035, 90);
}
function heading(t, t0, value, color = C.cream, size = 76, end = null) {
  const a = inn(t, t0, 0.35) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => text(value, 540, 390, size, color, { w: 800, ls: 1 }));
}
function note(t, t0, value, x, y, size = 30, color = C.mute, end = null) {
  const a = inn(t, t0, 0.3) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => text(value, x, y, size, color, { w: 600 }));
}
function pill(t, t0, value, x, y, color = C.amb, size = 30, end = null) {
  const a = inn(t, t0, 0.3) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => tag(value, x, y, { color, size }));
}
function cardIn(t, t0, x, y, w, h, accent, draw, end = null) {
  const a = inn(t, t0, 0.28) * (end == null ? 1 : fade(t, end - 0.25, 0.25));
  alpha(a, () => { panel(x, y, w, h, { accent }); draw(); });
}
function monitor(x, y, s, blue) {
  at(x, y, s, 0, () => {
    shadow('rgba(0,0,0,0.38)', 30, 18);
    rr(-230, -170, 460, 300, 24, '#27364B');
    shadow('transparent', 0);
    rr(-205, -145, 410, 250, 12, blue ? '#174A8B' : '#101B2C');
    if (blue) {
      text(':(', 0, -20, 92, C.cream, { w: 800 });
      text('STOP CODE', 0, 65, 25, '#C4DCF7', { f: 'M', w: 700, ls: 3 });
    } else {
      circle(0, -20, 54, '#1E3550', C.blue, 4);
      text('PC', 0, -5, 42, C.cream, { w: 800 });
      text('SIAP?', 0, 65, 25, C.mute, { f: 'M', w: 700, ls: 3 });
    }
    rr(-250, 150, 500, 26, 12, '#141C28');
    rr(-100, 176, 200, 18, 9, '#141C28');
    circle(190, 164, 6, blue ? C.red : C.teal);
  });
}
function usb(x, y, s = 1) {
  at(x, y, s, 0, () => {
    rr(-42, -90, 84, 150, 14, '#B8C4D2');
    rr(-30, -115, 60, 42, 6, '#DCE4EC');
    rr(-24, -105, 12, 20, 2, '#73849A'); rr(12, -105, 12, 20, 2, '#73849A');
    rr(-30, 60, 60, 28, 6, '#73849A');
    text('USB', 0, 20, 25, C.ink, { w: 800 });
  });
}
function shield(x, y, s = 1, color = C.teal, k = 1) {
  at(x, y, s, 0, () => {
    const shape = () => { g().beginPath(); g().moveTo(0, -100); g().bezierCurveTo(40, -78, 72, -74, 92, -70); g().bezierCurveTo(92, 30, 52, 82, 0, 110); g().bezierCurveTo(-52, 82, -92, 30, -92, -70); g().bezierCurveTo(-72, -74, -40, -78, 0, -100); g().closePath(); };
    shape(); g().fillStyle = color; g().fill();
    check(0, 4, 72, '#FFFFFF', k);
  });
}
function backup(x, y, s = 1) {
  at(x, y, s, 0, () => {
    shadow('rgba(0,0,0,0.3)', 24, 12); rr(-150, -100, 300, 210, 22, '#D8C49A'); shadow('transparent', 0);
    rr(-150, -100, 300, 54, [22, 22, 0, 0], '#B89B6A');
    rr(-24, -100, 48, 210, 0, '#E9D8B5');
    circle(0, 20, 42, '#1B2A41'); check(0, 16, 44, C.teal, 1);
  });
}
function keyIcon(x, y, s = 1) {
  at(x, y, s, -0.25, () => {
    circle(-70, 0, 48, C.gold); circle(-70, 0, 21, '#172033');
    rr(-28, -15, 180, 30, 8, C.gold);
    rr(85, 12, 24, 38, 5, C.gold); rr(125, 12, 24, 48, 5, C.gold);
    rr(-28, -15, 180, 9, 4, 'rgba(255,255,255,0.35)');
  });
}
function chat(x, y, s = 1) {
  at(x, y, s, 0, () => {
    rr(-150, -100, 300, 180, 34, '#F2EDE4');
    poly([[-70, 76], [-100, 130], [-20, 76]], '#F2EDE4');
    for (let i = 0; i < 3; i++) circle(-70 + i * 70, -10, 13, C.blue);
  });
}
function deviceRows(t, t0) {
  ['VGA', 'AUDIO', 'USB'].forEach((name, i) => {
    const y = 625 + i * 72;
    rr(610, y - 34, 350, 54, 10, '#172B3B');
    text(name, 635, y, 25, C.mute, { al: 'left', w: 700 });
    alpha(inn(t, t0 + i * 0.15, 0.25), () => {
      circle(915, y - 7, 17, C.amb); text('!', 915, y + 2, 25, C.ink, { w: 800 });
    });
  });
}

// 1 — a blue screen is a clue, and the last change matters
function s1(t) {
  background('#102544', '#080E1A', t);
  heading(t, st('a1') - 0.2, 'LAYAR BIRU', C.cream, 88);
  monitor(540, 730, 0.98, t >= wt('a1', 'layar') - 0.1);
  pill(t, wt('a1', 'jangan') - 0.1, 'JANGAN INSTALL ULANG', 540, 1080, C.red, 32, st('a3'));
  note(t, st('a2'), 'CATAT KODE BERHENTI', 540, 1170, 38, C.cream, st('a3'));
  note(t, st('a2') + 0.2, 'lengkap dengan modulnya', 540, 1230, 28, C.mute, st('a3'));
  cardIn(t, st('a3') - 0.1, 150, 1050, 780, 200, C.amb, () => {
    text('STOP CODE = PETUNJUK', 540, 1140, 36, C.cream, { w: 800 });
    text('BUKAN VONIS', 540, 1200, 29, C.gold, { w: 700, ls: 2 });
  }, st('a4'));
  const changes = [
    ['DRIVER', wt('a4', 'driver'), C.blue],
    ['WINDOWS', wt('a4', 'windows'), C.amb],
    ['PERANGKAT', wt('a4', 'perangkat'), C.teal],
  ];
  changes.forEach(([label, t0, color], i) => {
    const x = 90 + i * 310;
    cardIn(t, t0 - 0.1, x, 1030, 290, 190, color, () => {
      text(label, x + 145, 1130, label === 'PERANGKAT' ? 27 : 32, color, { w: 800 });
      text('perubahan terakhir', x + 145, 1180, 22, C.mute);
    });
  });
  note(t, wt('a4', 'perubahan') - 0.1, 'INGAT YANG BARU DIUBAH', 540, 1290, 30, C.cream);
  alpha(inn(t, wt('a5', 'sumber') - 0.1, 0.3), () => {
    circle(895, 1085, 25, C.teal); check(895, 1085, 32, '#FFFFFF', inn(t, wt('a5', 'sumber'), 0.45));
  });
}

// 2 — remove new hardware, then inspect Device Manager
function s2(t) {
  background('#102A2A', '#091416', t);
  heading(t, st('b1') - 0.2, 'CEK PERANGKAT', C.teal, 72);
  cardIn(t, st('b1') - 0.1, 80, 480, 430, 390, C.amb, () => {
    usb(295, 650, 0.9);
    text('PERANGKAT BARU', 295, 805, 28, C.cream, { w: 700 });
    if (t >= wt('b1', 'cabut') - 0.1) cross(400, 555, 28, C.red, inn(t, wt('b1', 'cabut'), 0.4));
  });
  arrow([[295, 900], [295, 1010]], inn(t, wt('b1', 'cabut'), 0.5), C.amb, 8);
  cardIn(t, st('b2') - 0.1, 570, 480, 430, 390, C.blue, () => {
    text('PERIKSA DRIVER', 785, 555, 27, C.cream, { w: 700 });
    if (t < st('b3') - 0.1) {
      ['DRIVER', 'PERANGKAT', 'UPDATE'].forEach((label, i) => {
        const y = 625 + i * 72;
        rr(610, y - 34, 350, 54, 10, '#172B3B');
        text(label, 785, y, 25, i === 0 ? C.blue : C.mute, { w: 700 });
      });
    } else deviceRows(t, st('b3'));
  });
  cardIn(t, st('b1') - 0.1, 160, 1050, 760, 190, C.teal, () => {
    if (t < st('b3') - 0.1) {
      text('CABUT PERANGKAT BARU', 540, 1140, 34, C.cream, { w: 800 });
      text('lalu nyalakan kembali', 540, 1200, 27, C.mute);
    } else {
      text('TANDA SERU = PERIKSA DRIVER', 540, 1140, 32, C.cream, { w: 800 });
      text('update, nonaktifkan, atau copot', 540, 1200, 27, C.mute);
    }
  });
  note(t, wt('b5', 'fungsinya') - 0.1, 'PAHAMI FUNGSI DRIVER TERLEBIH DAHULU', 540, 1300, 27, C.gold);
}

// 3 — Safe Mode narrows the suspect list
function s3(t) {
  background('#111E38', '#090F1D', t);
  heading(t, st('c1') - 0.2, 'SAFE MODE', C.blue, 82);
  cardIn(t, st('c1') - 0.1, 90, 450, 900, 500, C.blue, () => {
    const rows = ['TROUBLESHOOT', 'ADVANCED OPTIONS', 'STARTUP SETTINGS', 'SAFE MODE'];
    rows.forEach((label, i) => {
      const y = 535 + i * 100;
      const active = (i === 0 && t >= wt('c2', 'troubleshoot') - 0.1) ||
        (i === 1 && t >= wt('c2', 'advanced') - 0.1) ||
        (i === 2 && t >= wt('c2', 'startup') - 0.1) ||
        (i === 3 && t >= wt('c3', 'safe') - 0.1);
      rr(135, y - 42, 810, 72, 12, active ? '#24537E' : '#172A40');
      text(`${i + 1}.  ${label}`, 175, y + 2, 30, active ? C.gold : C.cream, { al: 'left', w: 700, f: 'M' });
    });
  });
  note(t, st('c3') - 0.1, 'DRIVER DASAR + LAYANAN DASAR', 540, 1040, 30, C.cream, st('c4'));
  ['DRIVER', 'SERVICES'].forEach((label, i) => pill(t, st('c3') + i * 0.2, label, 330 + i * 420, 1120, i ? C.teal : C.blue, 27, st('c4')));
  cardIn(t, st('c4') - 0.1, 100, 1010, 880, 230, C.teal, () => {
    shield(205, 1125, 0.42, C.teal, inn(t, wt('c4', 'stabil'), 0.5));
    text('STABIL? FOKUS PADA DRIVER', 640, 1100, 29, C.cream, { w: 800 });
    text('ATAU APLIKASI PIHAK KETIGA', 640, 1155, 25, C.teal, { w: 700 });
  }, st('c5'));
  cardIn(t, st('c5') - 0.1, 150, 1030, 780, 190, C.amb, () => {
    text('DIAGNOSIS, BUKAN JAMINAN', 540, 1120, 32, C.cream, { w: 800 });
    text('perlu pemeriksaan lanjut', 540, 1180, 27, C.mute);
  });
}

// 4 — storage, updates, and a restore point
function s4(t) {
  background('#2A2118', '#12100D', t);
  heading(t, st('d1') - 0.2, 'PERIKSA SISTEM', C.gold, 72);
  cardIn(t, st('d1') - 0.1, 100, 450, 880, 300, C.amb, () => {
    text('RUANG PENYIMPANAN', 540, 535, 32, C.cream, { w: 700 });
    rr(180, 610, 720, 42, 21, '#3B3328');
    const k = inn(t, wt('d1', 'penyimpanan') - 0.1, 0.8);
    rr(180, 610, 720 * (0.25 + 0.65 * k), 42, 21, C.teal);
    text('SISAKAN RUANG KOSONG', 540, 705, 27, C.mute);
  });
  cardIn(t, wt('d2', 'pembaruan') - 0.1, 100, 830, 880, 170, C.blue, () => {
    text('PEMBARUAN WINDOWS TERBARU', 540, 925, 32, C.blue, { w: 800 });
    text('sesuai dengan perangkat', 540, 970, 25, C.mute);
  });
  cardIn(t, st('d3') - 0.1, 100, 1080, 880, 190, C.teal, () => {
    text('SYSTEM RESTORE', 540, 1165, 32, C.cream, { w: 800 });
    text(t < wt('d4', 'kenali') - 0.1 ? 'titik sebelum masalah muncul' : 'pilih titik yang kamu kenali', 540, 1220, 26, C.mute);
    if (t >= wt('d5', 'cadangan') - 0.1) {
      circle(895, 1135, 25, C.teal); check(895, 1135, 32, '#FFFFFF', inn(t, wt('d5', 'cadangan'), 0.45));
    }
  });
  note(t, wt('d5', 'terlindungi') - 0.1, 'CADANGAN DULU', 540, 1330, 28, C.gold);
}

// 5 — backup before reset, then a compact safe sequence
function s5(t) {
  background('#2B1820', '#120B12', t);
  const beforeSummary = st('e5') - 0.2;
  heading(t, st('e1') - 0.2, 'AMANKAN DATA', C.red, 72, beforeSummary);
  heading(t, st('e5') - 0.05, 'URUTAN AMAN', C.teal, 76);
  alpha(fade(t, beforeSummary, 0.25), () => {
    backup(540, 680, 1.15);
    pill(t, wt('e1', 'cadangan') - 0.1, 'JANGAN RESET SEBELUM BACKUP', 540, 1010, C.red, 29);
    if (t < st('e3') - 0.1) {
      ['MEDIA AMAN', 'BISA DIBUKA', 'MUDAH DIAKSES'].forEach((label, i) => {
        const x = 180 + i * 360;
        cardIn(t, wt('e2', 'media') - 0.1 + i * 0.15, x - 155, 1100, 310, 150, i === 1 ? C.blue : C.teal, () => {
          circle(x, 1150, 25, i === 1 ? C.blue : C.teal); check(x, 1150, 32, '#FFFFFF', 1);
          text(label, x, 1210, label === 'MUDAH DIACCESS' ? 23 : 26, C.cream, { w: 700 });
        });
      });
    } else {
      cardIn(t, st('e3') - 0.1, 130, 1100, 820, 180, C.teal, () => {
        shield(225, 1185, 0.38, C.teal, inn(t, wt('e4', 'teknisi'), 0.5));
        text('ERROR SAMA? CATAT + TEKNISI', 625, 1175, 29, C.cream, { w: 800 });
        text('tepercaya untuk pemeriksaan lanjut', 625, 1225, 23, C.mute);
      });
    }
  });
  alpha(inn(t, st('e5') - 0.05, 0.3), () => {
    const rows = [
      ['CATAT KODE', wt('e5', 'catat'), C.blue],
      ['CEK PERUBAHAN', wt('e5', 'cek'), C.amb],
      ['COBA SAFE MODE', wt('e5', 'safe'), C.teal],
    ];
    rows.forEach(([label, t0, color], i) => {
      const y = 450 + i * 190;
      cardIn(t, t0 - 0.1, 130, y, 820, 150, color, () => {
        circle(220, y + 75, 34, color); check(220, y + 75, 42, '#FFFFFF', inn(t, t0, 0.45));
        text(label, 300, y + 89, 36, C.cream, { al: 'left', w: 800 });
      });
    });
    cardIn(t, wt('e5', 'berurutan') - 0.1, 130, 1080, 820, 170, C.gold, () => {
      backup(240, 1160, 0.34);
      text('CADANGAN + KUNCI PEMULIHAN', 640, 1150, 27, C.gold, { w: 800 });
      text('simpan di tempat yang aman', 640, 1200, 24, C.mute);
    });
  });
}

// 6 — recovery key, comments, and the channel call to action
function s6(t) {
  background('#251D35', '#100C19', t);
  const chatPhase = st('f2') - 0.2;
  heading(t, st('f1') - 0.2, 'AMANKAN KUNCI', C.gold, 72, chatPhase);
  heading(t, st('f2') - 0.05, 'TULIS KODENYA', C.gold, 72);
  alpha(fade(t, chatPhase, 0.25), () => {
    keyIcon(540, 690, 1.25);
    shield(540, 920, 0.5, C.teal, inn(t, wt('f1', 'aman') - 0.1, 0.5));
    note(t, wt('f1', 'bitlocker') - 0.1, 'KUNCI PEMULIHAN BITLOCKER', 540, 1080, 32, C.cream);
    note(t, wt('f1', 'aman') - 0.1, 'simpan di tempat yang aman', 540, 1140, 28, C.mute);
  });
  alpha(inn(t, st('f2') - 0.05, 0.3), () => {
    chat(540, 650, 1.2);
    note(t, wt('f2', 'tulis') - 0.1, 'KODE YANG MUNCUL', 540, 850, 38, C.cream);
    note(t, wt('f2', 'komentar') - 0.1, 'di kolom komentar', 540, 915, 29, C.mute);
    if (t >= wt('f3', 'javascript-28') - 0.1) {
      alpha(inn(t, wt('f3', 'javascript-28') - 0.1, 0.35), () => {
        rr(210, 1030, 660, 120, 60, C.amb);
        text('IKUTI JAVASCRIPT-28', 540, 1105, 36, C.ink, { w: 800, ls: 2 });
      });
    }
    note(t, wt('f3', 'berikutnya') - 0.1, 'ILMU TEKNOLOGI, SINGKAT DAN JELAS', 540, 1230, 25, C.mute);
    note(t, wt('f4', 'terima') - 0.1, 'TERIMA KASIH', 540, 1300, 28, C.gold, wt('f5', 'jumpa') - 0.1);
    note(t, wt('f5', 'jumpa') - 0.1, 'SAMPAI JUMPA', 540, 1300, 28, C.gold);
  });
}

await E.run({
  K,
  scenes: [s1, s2, s3, s4, s5, s6],
  label: 'CEK BLUE SCREEN',
  events: [],
  themes: Array.from({ length: 6 }, () => ({ cut: 'fade' })),
});
