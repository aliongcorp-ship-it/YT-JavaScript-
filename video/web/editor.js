import { prepare, drawLine } from './code.js';
import { clamp, lerp, easeOutBack, rgba, rr, icon } from './util.js';

export const ED = { W: 1440, H: 2560, TAB: 120, GX: 150, GY: 200, LH: 66, FS: 46 };
export const CW = ED.FS * 0.6;

export const CODE = [
  'const nama = "Budi";',
  'let umur = 28;',
  'let kota = "Bandung";',
  'let poin = 0;',
  '',
  'function sapa() {',
  '  return "Halo, " + nama;',
  '}',
  '',
  'function tambahPoin() {',
  '  poin = poin + 10;',
  '  return poin;',
  '}',
  '',
  'function buatUser() {',
  '  return {',
  '    nama: nama,',
  '    umur: umur',
  '  };',
  '}',
  '',
  'const user = buatUser();',
  'console.log(user.nama);',
  'console.log(sapa());',
  'console.log(tambahPoin());',
];

export const LINES = prepare(CODE);
export const SEMIS = [];
const SEMI_IDX = new Map();
LINES.forEach((ln, li) =>
  ln.toks.forEach((tk) => {
    if (tk.semi) {
      SEMI_IDX.set(li + ':' + tk.col, SEMIS.length);
      SEMIS.push({ line: li, col: tk.col });
    }
  }),
);
export const TRAP = 15;

const SANS = 'Inter';
const MONO = 'JBMono';

export function createEditor() {
  const canvas = document.createElement('canvas');
  canvas.width = ED.W;
  canvas.height = ED.H;
  const ctx = canvas.getContext('2d');
  let last = '';

  function reset() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.letterSpacing = '0px';
  }

  function tabBar(a = 1) {
    ctx.fillStyle = '#11131a';
    ctx.fillRect(0, 0, ED.W, ED.TAB);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = '#1b1e2a';
    rr(ctx, 36, 24, 330, 140, 18);
    ctx.fill();
    rr(ctx, 62, 40, 46, 46, 9);
    ctx.fillStyle = '#ffd60a';
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.font = `900 27px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('JS', 85, 64);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 34px ${SANS}`;
    ctx.fillStyle = '#dfe3ea';
    ctx.fillText('app.js', 126, 76);
    ctx.beginPath();
    ctx.arc(ED.W - 70, 62, 11, 0, 6.3);
    ctx.fillStyle = '#30d158';
    ctx.fill();
    ctx.font = `700 28px ${SANS}`;
    ctx.fillStyle = '#8a93a6';
    ctx.textAlign = 'right';
    ctx.fillText('Ready', ED.W - 94, 72);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  function code(st) {
    ctx.fillStyle = '#1b1e2a';
    ctx.fillRect(0, ED.TAB, ED.W, ED.H - ED.TAB);
    const sh = st.lineShift * ED.LH;
    if (st.bandK > 0) {
      LINES.forEach((ln, i) => {
        if (!ln.text.trim()) return;
        const y = ED.GY + i * ED.LH + (i > TRAP ? sh : 0);
        ctx.fillStyle = rgba(i % 2 ? '#82aaff' : '#c792ea', 0.1 * st.bandK);
        rr(ctx, 24, y - 48, ED.W - 48, ED.LH - 6, 12);
        ctx.fill();
      });
    }
    if (st.warn > 0) {
      const y = ED.GY + TRAP * ED.LH - 50;
      ctx.fillStyle = rgba('#ff3b30', 0.2 * st.warn);
      rr(ctx, 24, y, ED.W - 48, ED.LH + sh, 12);
      ctx.fill();
      ctx.fillStyle = rgba('#ff3b30', st.warn);
      ctx.fillRect(24, y, 10, ED.LH + sh);
      icon(ctx, 'warn', 46, y + (ED.LH + sh) / 2, 34, rgba('#ff3b30', st.warn));
    }
    LINES.forEach((ln, i) => {
      const y = ED.GY + i * ED.LH + (i > TRAP ? sh : 0);
      const num = i + 1 + (i > TRAP && st.lineShift >= 0.5 ? 1 : 0);
      ctx.font = `500 34px ${MONO}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = i === TRAP && st.warn > 0 ? rgba('#ff6b60', st.warn) : '#4b5263';
      ctx.fillText(String(num), 108, y - 2);
      ctx.textAlign = 'left';
      ctx.font = `500 ${ED.FS}px ${MONO}`;
      drawLine(ctx, ln, ED.GX, y, CW, {
        color: (tk) => (tk.semi ? '#ffd60a' : undefined),
        alpha: (tk) => (tk.semi ? st.semi[SEMI_IDX.get(i + ':' + tk.col)].a : 1),
        dy: (tk) => (i === TRAP && tk.text === '{' ? sh : 0),
        dx: (tk) => (i === TRAP && tk.text === '{' ? -7 * CW * st.lineShift : 0),
      });
    });
    SEMIS.forEach((sm, i) => {
      const x = ED.GX + sm.col * CW;
      const y = ED.GY + sm.line * ED.LH;
      const q = st.semi[i];
      if (q.flash > 0) {
        ctx.fillStyle = rgba('#ff3b30', 0.9 * q.flash);
        rr(ctx, x - 4, y - 46, CW + 8, 60, 10);
        ctx.fill();
      }
      if (q.pulse > 0) {
        ctx.fillStyle = rgba('#ffd60a', 0.42 * q.pulse);
        rr(ctx, x - 10, y - 52, CW + 20, 72, 12);
        ctx.fill();
      }
      if (q.ghost > 0 && q.a < 0.5) {
        ctx.fillStyle = rgba('#ffd60a', 0.26 * q.ghost);
        rr(ctx, x - 4, y - 46, CW + 8, 60, 10);
        ctx.fill();
        ctx.strokeStyle = rgba('#ffd60a', q.ghost);
        ctx.lineWidth = 3;
        rr(ctx, x - 4, y - 46, CW + 8, 60, 10);
        ctx.stroke();
        ctx.font = `700 ${ED.FS}px ${MONO}`;
        ctx.fillStyle = rgba('#ffd60a', q.ghost);
        ctx.fillText(';', x, y);
      }
    });
    (st.checks || []).forEach((a, i) => {
      if (a > 0) {
        ctx.globalAlpha = clamp(a);
        icon(ctx, 'check', 46, ED.GY + i * ED.LH - 16, 30, '#30d158');
        ctx.globalAlpha = 1;
      }
    });
    if (st.beam && st.beam.a > 0) {
      const b = st.beam;
      const x = ED.GX + b.col * CW;
      const y = ED.GY + b.line * ED.LH;
      const g = ctx.createLinearGradient(x - 90, 0, x + 6, 0);
      g.addColorStop(0, rgba('#4dd0e1', 0));
      g.addColorStop(1, rgba('#4dd0e1', 0.4 * b.a));
      ctx.fillStyle = g;
      ctx.fillRect(x - 90, y - 52, 96, 70);
      ctx.fillStyle = rgba('#b2ebf2', b.a);
      ctx.fillRect(x - 2, y - 54, 5, 74);
    }
    if (st.stamp && st.stamp.k > 0) {
      const s = st.stamp;
      const x = ED.GX + s.col * CW + 26;
      const y = ED.GY + s.line * ED.LH - 16;
      const sc = lerp(0.5, 1, easeOutBack(clamp(s.k)));
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(sc, sc);
      ctx.globalAlpha = clamp(s.k * 2);
      ctx.font = `800 34px ${SANS}`;
      const w = ctx.measureText(s.text).width + 76;
      rr(ctx, 0, -30, w, 60, 30);
      ctx.fillStyle = '#30d158';
      ctx.fill();
      icon(ctx, 'check', 34, 0, 30, '#06210f');
      ctx.fillStyle = '#06210f';
      ctx.textBaseline = 'middle';
      ctx.fillText(s.text, 62, 2);
      ctx.restore();
    }
  }

  function terminal(st) {
    if (st.term <= 0.001) return;
    const h = 520 * st.term;
    const y0 = ED.H - 70 - h;
    ctx.fillStyle = '#0d0f15';
    ctx.fillRect(0, y0, ED.W, h + 2);
    ctx.fillStyle = '#2a2f3d';
    ctx.fillRect(0, y0, ED.W, 3);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y0, ED.W, h);
    ctx.clip();
    ctx.font = `800 26px ${SANS}`;
    ctx.letterSpacing = '3px';
    ctx.fillStyle = '#7a8194';
    ctx.fillText('TERMINAL', 50, y0 + 54);
    ctx.letterSpacing = '0px';
    st.termLines.forEach((l, i) => {
      if (l.k <= 0) return;
      const y = y0 + 128 + i * 68;
      ctx.globalAlpha = clamp(l.k);
      let x = 50;
      if (l.icon) {
        icon(ctx, l.icon, 70, y - 14, 36, l.color);
        x = 104;
      }
      ctx.font = `500 40px ${MONO}`;
      ctx.fillStyle = l.color;
      ctx.fillText(l.text, x, y);
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  }

  function status() {
    ctx.fillStyle = '#11131a';
    ctx.fillRect(0, ED.H - 70, ED.W, 70);
    ctx.font = `700 26px ${SANS}`;
    ctx.fillStyle = '#82aaff';
    ctx.fillText('JavaScript', 40, ED.H - 25);
    ctx.fillStyle = '#6b7385';
    ctx.textAlign = 'right';
    ctx.fillText('UTF-8   LF   JS', ED.W - 40, ED.H - 25);
    ctx.textAlign = 'left';
  }

  function chip(x, y, w, h, text, color, k, fs, filled) {
    if (k <= 0) return;
    const sc = lerp(0.5, 1, easeOutBack(clamp(k)));
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(sc, sc);
    ctx.globalAlpha *= clamp(k * 2);
    rr(ctx, -w / 2, -h / 2, w, h, 26);
    ctx.fillStyle = filled ? '#ffd60a' : '#232838';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = filled ? '#ffd60a' : color;
    ctx.stroke();
    ctx.font = `700 ${fs}px ${MONO}`;
    ctx.fillStyle = filled ? '#111' : color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, fs * 0.04);
    ctx.restore();
  }

  function rule(n, y, text, k) {
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha *= clamp(k * 1.5);
    const dx = (1 - clamp(k)) * 40;
    ctx.beginPath();
    ctx.arc(122 + dx, y - 17, 32, 0, 6.3);
    ctx.fillStyle = '#ffd60a';
    ctx.fill();
    ctx.font = `900 38px ${SANS}`;
    ctx.fillStyle = '#111';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(n), 122 + dx, y - 15);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `700 48px ${SANS}`;
    ctx.fillStyle = '#cfd6e6';
    ctx.fillText(text, 178 + dx, y);
    ctx.restore();
  }

  function sheet(st) {
    if (st.sheet <= 0.001) return;
    ctx.save();
    ctx.globalAlpha = st.sheet;
    ctx.fillStyle = '#171a24';
    ctx.fillRect(0, ED.TAB, ED.W, ED.H - ED.TAB - 70);
    ctx.font = `800 68px ${SANS}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('KAPAN WAJIB PAKAI', 90, 282);
    ctx.fillStyle = '#ffd60a';
    ctx.fillText('TITIK KOMA?', 90, 364);

    rule(1, 466, 'Baris berikutnya diawali', st.rule1);
    chip(90, 510, 200, 200, '(', '#ffd60a', st.chip1[0], 120, false);
    chip(320, 510, 200, 200, '[', '#ffd60a', st.chip1[1], 120, false);
    chip(550, 510, 200, 200, '`', '#ffd60a', st.chip1[2], 120, false);
    if (st.chip1[2] > 0) {
      ctx.globalAlpha = st.sheet * clamp(st.chip1[2]);
      icon(ctx, 'arrow', 846, 610, 70, '#8a93a6');
      ctx.globalAlpha = st.sheet;
    }
    chip(926, 510, 200, 200, ';', '#ffd60a', st.chip1[2], 120, true);

    rule(2, 812, 'Argumen di baris baru', st.rule2);
    const c2 = [['return', 90, 250], ['break', 470, 220], ['continue', 820, 310]];
    c2.forEach(([txt, x, w], i) => {
      chip(x, 858, w, 116, txt, '#82aaff', st.chip2[i], 50, false);
      if (st.enter2 > 0) chip(x + w + 12, 858, 86, 116, '', '#8a93a6', st.enter2, 50, false);
      if (st.enter2 > 0) {
        ctx.save();
        ctx.globalAlpha = st.sheet * clamp(st.enter2);
        icon(ctx, 'enter', x + w + 55, 916, 46, '#e6e6f0');
        ctx.restore();
      }
    });
    chip(1240, 858, 86, 116, ';', '#ffd60a', st.enter2, 50, true);

    rule(3, 1096, 'Solusi paling aman', st.rule3);
    if (st.ok > 0) {
      const sc = lerp(0.6, 1, easeOutBack(clamp(st.ok)));
      ctx.save();
      ctx.translate(720, 1252);
      ctx.scale(sc, sc);
      ctx.globalAlpha = st.sheet * clamp(st.ok * 2);
      rr(ctx, -630, -110, 1260, 220, 34);
      ctx.fillStyle = '#30d158';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-520, 0, 56, 0, 6.3);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      icon(ctx, 'check', -520, 0, 56, '#1f9d4d');
      ctx.font = `800 72px ${SANS}`;
      ctx.fillStyle = '#06210f';
      ctx.textBaseline = 'middle';
      ctx.fillText('Pakai titik koma selalu', -436, 4);
      ctx.restore();
    }
    const foot = [['Rapi', 90], ['Jelas', 470], ['Pasti', 850]];
    foot.forEach(([txt, x], i) => {
      const k = st.foot[i];
      if (k <= 0) return;
      ctx.save();
      ctx.globalAlpha = st.sheet * clamp(k * 2);
      const dx = (1 - clamp(k)) * 30;
      icon(ctx, 'check', x + 30 + dx, 1470, 52, '#30d158');
      ctx.font = `800 62px ${SANS}`;
      ctx.fillStyle = '#e6e6f0';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(txt, x + 76 + dx, 1492);
      ctx.restore();
    });
    ctx.globalAlpha = st.sheet * 0.6;
    ctx.font = `500 40px ${MONO}`;
    ctx.fillStyle = '#9aa7c7';
    ctx.fillText('const nama = "Budi";', 90, 1930);
    ctx.fillText('console.log(nama);', 90, 1996);
    ctx.restore();
  }

  function draw(st) {
    const sig = JSON.stringify(st);
    if (sig === last) return false;
    last = sig;
    reset();
    tabBar(1 - (st.sheet || 0));
    code(st);
    terminal(st);
    status();
    sheet(st);
    if (st.tint) {
      ctx.fillStyle = rgba(st.tint.color, st.tint.a);
      ctx.fillRect(0, 0, ED.W, ED.H);
    }
    return true;
  }

  return { canvas, draw };
}
