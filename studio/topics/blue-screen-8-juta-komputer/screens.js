// screens.js — what the monitors show in "Satu Update, 8,5 Juta Komputer Mati" (video #22).
// Every screen is drawn in 2D on a 1024 x 576 canvas and warped onto the screen of the 3D plate
// (models.js), so the content can change on every frame. Everything is canvas drawing; no image files.
export const SW = 1024;
export const SH = 576;

const F = (size, weight = 400, family = 'Inter') => `${weight} ${size}px ${family}`;
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, k) => a + (b - a) * k;

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/**
 * Draw img onto the quadrilateral q = [top-left, top-right, bottom-right, bottom-left] (pixel points).
 * Canvas 2D has no perspective transform, so the quad is cut into vertical strips: each strip is an
 * affine map of its slice of the image, which is exact along the top and bottom edges.
 */
export function warp(ctx, img, q, strips = 36) {
  const [tl, tr, br, bl] = q;
  const iw = img.width;
  const ih = img.height;
  const sw = iw / strips;
  ctx.save();
  for (let i = 0; i < strips; i++) {
    const u0 = i / strips;
    const u1 = (i + 1) / strips;
    const ax = lerp(tl.x, tr.x, u0);
    const ay = lerp(tl.y, tr.y, u0);
    const bx = lerp(tl.x, tr.x, u1);
    const by = lerp(tl.y, tr.y, u1);
    const cx = lerp(bl.x, br.x, u0);
    const cy = lerp(bl.y, br.y, u0);
    const a = (bx - ax) / sw;
    const b = (by - ay) / sw;
    const c = (cx - ax) / ih;
    const d = (cy - ay) / ih;
    const sx = u0 * iw;
    // the strips overlap by a fraction of a pixel, so no hairline shows between two of them
    ctx.save();
    ctx.transform(a, b, c, d, ax - a * sx, ay - b * sx);
    ctx.drawImage(img, sx, 0, sw + 0.8, ih, sx, 0, sw + 0.8, ih);
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------------------ pieces
function qr(g, x, y, s, n = 21) {
  const m = s / n;
  g.fillStyle = '#ffffff';
  g.fillRect(x, y, s, s);
  g.fillStyle = '#0b63bd';
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const inFinder = (i < 8 && j < 8) || (i >= n - 8 && j < 8) || (i < 8 && j >= n - 8);
      if (!inFinder && (i * 7 + j * 13 + ((i * j) % 5) * 3) % 11 < 5) g.fillRect(x + i * m, y + j * m, m + 0.5, m + 0.5);
    }
  for (const [cx, cy] of [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ]) {
    g.fillStyle = '#0b63bd';
    g.fillRect(x + cx * m, y + cy * m, 7 * m, 7 * m);
    g.fillStyle = '#ffffff';
    g.fillRect(x + (cx + 1) * m, y + (cy + 1) * m, 5 * m, 5 * m);
    g.fillStyle = '#0b63bd';
    g.fillRect(x + (cx + 2) * m, y + (cy + 2) * m, 3 * m, 3 * m);
  }
}

/** The blue screen of death. o.pct: the counter of the error collection; o.q: a question mark. */
export function bsod(g, w, h, o = {}) {
  const k = w / 1024;
  g.fillStyle = '#0b63bd';
  g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, 'rgba(255,255,255,0.06)');
  gr.addColorStop(1, 'rgba(0,0,0,0.16)');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  const x = 92 * k;
  g.fillStyle = '#ffffff';
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.font = F(118 * k, 400);
  g.fillText(':(', x - 8 * k, 152 * k);
  g.font = F(24 * k, 400);
  g.fillText('Your device ran into a problem and needs to restart.', x, 214 * k);
  g.fillText("We're just collecting some error info, and then we'll restart for you.", x, 249 * k);
  g.fillText(`${Math.round(o.pct ?? 100)}% complete`, x, 302 * k);
  if (o.qr !== false) {
    qr(g, x, 338 * k, 112 * k);
    g.font = F(17 * k, 400);
    g.fillText('For more info about this issue and possible fixes, visit', x + 134 * k, 364 * k);
    g.fillText('https://www.windows.com/stopcode', x + 134 * k, 390 * k);
    g.font = F(15 * k, 400);
    g.fillText('If you call a support person, give them this info:', x + 134 * k, 426 * k);
    g.fillText('Stop code: CRITICAL_PROCESS_DIED', x + 134 * k, 448 * k);
  }
  if (o.q) {
    g.save();
    g.globalAlpha = clamp01(o.q);
    g.font = F(330 * k, 800, 'InterTight');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = 'rgba(255,255,255,0.94)';
    g.fillText('?', w * 0.77, h * 0.5);
    g.restore();
  }
}

/** A calm desktop: wallpaper and taskbar. */
export function desktop(g, w, h, o = {}) {
  const k = w / 1024;
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#0d2238');
  gr.addColorStop(0.55, '#123a52');
  gr.addColorStop(1, '#0a1a2b');
  g.fillStyle = gr;
  g.fillRect(0, 0, w, h);
  const glowAt = (x, y, r, c) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, c);
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
  };
  glowAt(w * 0.3, h * 0.4, w * 0.45, 'rgba(70,160,220,0.34)');
  glowAt(w * 0.75, h * 0.65, w * 0.4, 'rgba(60,200,170,0.2)');
  taskbar(g, w, h, o);
}

export function taskbar(g, w, h, o = {}) {
  const k = w / 1024;
  const th = 44 * k;
  g.fillStyle = 'rgba(8,12,18,0.84)';
  g.fillRect(0, h - th, w, th);
  for (let i = 0; i < 6; i++) {
    rr(g, w / 2 - 150 * k + i * 52 * k, h - th + 8 * k, 28 * k, 28 * k, 6 * k);
    g.fillStyle = i === 0 ? '#4aa8ff' : 'rgba(255,255,255,0.22)';
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.82)';
  g.font = F(15 * k, 600);
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  g.fillText(o.clock || '04:09', w - 18 * k, h - th / 2);
  g.textAlign = 'left';
}

/** A window with a title bar; returns the rectangle of its content. */
export function win(g, x, y, w, h, title, o = {}) {
  const k = g.canvas.width / 1024;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.55)';
  g.shadowBlur = 30 * k;
  g.shadowOffsetY = 10 * k;
  rr(g, x, y, w, h, 12 * k);
  g.fillStyle = o.fill || '#12161d';
  g.fill();
  g.restore();
  rr(g, x, y, w, h, 12 * k);
  g.lineWidth = 1.5 * k;
  g.strokeStyle = 'rgba(255,255,255,0.14)';
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.06)';
  rr(g, x, y, w, 40 * k, 12 * k);
  g.fill();
  g.fillRect(x, y + 28 * k, w, 12 * k);
  g.fillStyle = 'rgba(255,255,255,0.86)';
  g.font = F(17 * k, 600);
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText(title, x + 18 * k, y + 21 * k);
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(x + w - 22 * k - i * 22 * k, y + 20 * k, 6 * k, 0, Math.PI * 2);
    g.fillStyle = ['#ff5f57', '#febc2e', '#28c840'][i];
    g.fill();
  }
  return { x: x + 22 * k, y: y + 56 * k, w: w - 44 * k, h: h - 78 * k };
}

export function shield(g, cx, cy, s, col, o = {}) {
  const h = s / 2;
  g.save();
  g.beginPath();
  g.moveTo(cx, cy - h);
  g.lineTo(cx + h * 0.82, cy - h * 0.66);
  g.lineTo(cx + h * 0.82, cy + h * 0.05);
  g.bezierCurveTo(cx + h * 0.82, cy + h * 0.6, cx + h * 0.34, cy + h * 0.86, cx, cy + h);
  g.bezierCurveTo(cx - h * 0.34, cy + h * 0.86, cx - h * 0.82, cy + h * 0.6, cx - h * 0.82, cy + h * 0.05);
  g.lineTo(cx - h * 0.82, cy - h * 0.66);
  g.closePath();
  g.fillStyle = col;
  g.fill();
  if (o.check) {
    g.strokeStyle = o.ink || '#0b1220';
    g.lineWidth = s * 0.11;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(cx - h * 0.36, cy + h * 0.02);
    g.lineTo(cx - h * 0.08, cy + h * 0.3);
    g.lineTo(cx + h * 0.4, cy - h * 0.28);
    g.stroke();
  }
  g.restore();
}

export function fileIcon(g, x, y, s, col) {
  g.save();
  g.beginPath();
  g.moveTo(x + s * 0.12, y);
  g.lineTo(x + s * 0.66, y);
  g.lineTo(x + s * 0.9, y + s * 0.24);
  g.lineTo(x + s * 0.9, y + s);
  g.lineTo(x + s * 0.12, y + s);
  g.closePath();
  g.fillStyle = col;
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) g.fillRect(x + s * 0.26, y + s * (0.46 + i * 0.15), s * (i === 2 ? 0.3 : 0.48), s * 0.06);
  g.restore();
}

function check(g, cx, cy, s, col, lw) {
  g.save();
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(cx - s * 0.42, cy + s * 0.02);
  g.lineTo(cx - s * 0.1, cy + s * 0.32);
  g.lineTo(cx + s * 0.44, cy - s * 0.3);
  g.stroke();
  g.restore();
}

// ------------------------------------------------------------------ the screens of the chapters
/** The security sensor at work: a shield that keeps watch. o.pulse 0..1: a scanning ring. */
export function sensorWin(g, w, h, o = {}) {
  const k = w / 1024;
  desktop(g, w, h, { clock: o.clock });
  const c = win(g, 212 * k, 92 * k, 600 * k, 372 * k, 'Falcon Sensor');
  const cx = c.x + 112 * k;
  const cy = c.y + c.h / 2 - 4 * k;
  if (o.pulse > 0) {
    g.beginPath();
    g.arc(cx, cy, (72 + 62 * o.pulse) * k, 0, Math.PI * 2);
    g.strokeStyle = `rgba(90,200,255,${0.55 * (1 - o.pulse)})`;
    g.lineWidth = 5 * k;
    g.stroke();
  }
  shield(g, cx, cy, 156 * k, '#39a0ff', { check: true });
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.font = F(18 * k, 700, 'JBMono');
  g.fillText('STATUS SENSOR', c.x + 240 * k, c.y + 76 * k);
  g.fillStyle = '#7fe3b0';
  g.font = F(44 * k, 800, 'InterTight');
  g.fillText('AKTIF', c.x + 240 * k, c.y + 128 * k);
  g.fillStyle = 'rgba(255,255,255,0.78)';
  g.font = F(20 * k, 500);
  g.fillText(o.line1 || 'Menjaga inti sistem', c.x + 240 * k, c.y + 176 * k);
  g.fillText(o.line2 || 'sejak komputer menyala', c.x + 240 * k, c.y + 205 * k);
  rr(g, c.x + 240 * k, c.y + 236 * k, 280 * k, 10 * k, 5 * k);
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.fill();
  rr(g, c.x + 240 * k, c.y + 236 * k, 280 * k * clamp01(o.load ?? 0.62), 10 * k, 5 * k);
  g.fillStyle = '#39a0ff';
  g.fill();
}

/** The update that was sent to everyone. o.k: progress 0..1; o.bad: the file is broken. */
export function updateWin(g, w, h, o = {}) {
  const k = w / 1024;
  desktop(g, w, h, { clock: o.clock || '04:09' });
  const c = win(g, 232 * k, 112 * k, 560 * k, 330 * k, 'Pembaruan sensor');
  rr(g, c.x, c.y + 4 * k, c.w, 82 * k, 10 * k);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  g.fill();
  fileIcon(g, c.x + 20 * k, c.y + 16 * k, 54 * k, o.bad ? '#e2674f' : '#39a0ff');
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#ffffff';
  g.font = F(31 * k, 800, 'InterTight');
  g.fillText('Channel File 291', c.x + 94 * k, c.y + 46 * k);
  g.fillStyle = o.bad ? '#ff9a85' : 'rgba(255,255,255,0.62)';
  g.font = F(18 * k, 500);
  g.fillText(o.bad ? 'File rusak — tidak bisa dibaca' : 'Dikirim ke semua komputer', c.x + 94 * k, c.y + 74 * k);
  const p = clamp01(o.k ?? 0);
  rr(g, c.x, c.y + 122 * k, c.w, 14 * k, 7 * k);
  g.fillStyle = 'rgba(255,255,255,0.12)';
  g.fill();
  if (p > 0.01) {
    rr(g, c.x, c.y + 122 * k, Math.max(14, c.w * p) * k, 14 * k, 7 * k);
    g.fillStyle = o.bad ? '#e2674f' : '#39a0ff';
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.82)';
  g.font = F(20 * k, 600);
  g.fillText(o.bad ? 'Ditarik 78 menit kemudian' : `Mengunduh ${Math.round(p * 100)}%`, c.x, c.y + 176 * k);
  if (o.bad) {
    g.fillStyle = '#ff9a85';
    g.font = F(20 * k, 700);
    g.fillText('Terlambat: jutaan komputer sudah mengunduhnya', c.x, c.y + 212 * k);
  }
}

/**
 * The rule that needed 21 columns and the sensor that had 20.
 * o.cells: how many cells are drawn (0..21); o.filled: how many hold data; o.missing: the 21st cell is
 * drawn as the column that was never there; o.head: the reading head (0..21, 21 = outside); o.oob: the
 * memory of another program appears; o.freeze: the screen stops; o.bsod: 0..1 crossfade to the blue screen.
 */
export function gridScreen(g, w, h, o = {}) {
  const k = w / 1024;
  g.fillStyle = '#070b11';
  g.fillRect(0, 0, w, h);
  const cw = 104 * k;
  const chh = 96 * k;
  const gx = 18 * k;
  const gy = 18 * k;
  const x0 = 94 * k;
  const y0 = 96 * k;
  const cell = (i) => [x0 + (i % 7) * (cw + gx), y0 + Math.floor(i / 7) * (chh + gy)];
  const bandY = 446 * k;
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.font = F(19 * k, 700, 'JBMono');
  g.fillText('ATURAN BARU · KOLOM DATA', x0, 64 * k);
  if (o.label) {
    g.textAlign = 'right';
    g.fillStyle = o.labelColor || '#ffffff';
    g.fillText(o.label, x0 + 7 * cw + 6 * gx, 64 * k);
    g.textAlign = 'left';
  }
  const cells = o.cells ?? 21;
  const filled = o.filled ?? 0;
  const missing = o.missing ?? 0;
  for (let i = 0; i < 21; i++) {
    const a = clamp01(cells - i);
    if (a <= 0) continue;
    const [cx, cy] = cell(i);
    if (i === 20 && missing > 0) {
      g.save();
      g.setLineDash([10 * k, 8 * k]);
      g.lineWidth = 3 * k;
      g.strokeStyle = `rgba(239,125,106,${missing})`;
      rr(g, cx + 2 * k, cy + 2 * k, cw - 4 * k, chh - 4 * k, 10 * k);
      g.stroke();
      g.restore();
      g.fillStyle = `rgba(239,125,106,${missing})`;
      g.font = F(50 * k, 800, 'InterTight');
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('?', cx + cw / 2, cy + chh / 2 + 2 * k);
      continue;
    }
    g.globalAlpha = a;
    const on = i < filled;
    rr(g, cx, cy, cw, chh, 10 * k);
    g.fillStyle = on ? '#1f8f7a' : 'rgba(255,255,255,0.07)';
    g.fill();
    g.lineWidth = 2 * k;
    g.strokeStyle = on ? 'rgba(160,255,225,0.6)' : 'rgba(255,255,255,0.18)';
    g.stroke();
    g.fillStyle = on ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.42)';
    g.font = F(27 * k, 700, 'JBMono');
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(i + 1), cx + cw / 2, cy + chh / 2 + 2 * k);
    g.globalAlpha = 1;
  }
  // the memory that belongs to another program
  const oob = o.oob ?? 0;
  if (oob > 0) {
    const bw = 7 * cw + 6 * gx;
    g.save();
    g.globalAlpha = oob;
    rr(g, x0, bandY, bw, 92 * k, 10 * k);
    g.fillStyle = 'rgba(239,125,106,0.16)';
    g.fill();
    g.clip();
    g.strokeStyle = 'rgba(239,125,106,0.42)';
    g.lineWidth = 3 * k;
    for (let x = -120 * k; x < bw + 120 * k; x += 22 * k) {
      g.beginPath();
      g.moveTo(x0 + x, bandY + 92 * k);
      g.lineTo(x0 + x + 92 * k, bandY);
      g.stroke();
    }
    g.restore();
    g.save();
    g.globalAlpha = oob;
    rr(g, x0, bandY, bw, 92 * k, 10 * k);
    g.lineWidth = 3 * k;
    g.strokeStyle = '#ef7d6a';
    g.stroke();
    g.fillStyle = '#ffb3a3';
    g.font = F(21 * k, 700, 'JBMono');
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('MEMORI PROGRAM LAIN', x0 + 20 * k, bandY + 46 * k);
    g.restore();
  }
  // the reading head
  const head = o.head;
  if (head !== undefined && head >= 0) {
    const at = (i) => (i >= 21 ? [cell(20)[0], bandY - 2 * k] : cell(i));
    const i0 = Math.min(20, Math.floor(head));
    const p0 = at(i0);
    const p1 = at(i0 + 1);
    const f = clamp01(head - i0);
    const hx = lerp(p0[0], p1[0], f);
    const hy = lerp(p0[1], p1[1], f);
    g.lineWidth = 5 * k;
    g.strokeStyle = head >= 19.5 ? '#ff8a70' : '#ffffff';
    rr(g, hx - 7 * k, hy - 7 * k, cw + 14 * k, chh + 14 * k, 14 * k);
    g.stroke();
  }
  if (o.freeze > 0) {
    g.fillStyle = `rgba(150,160,175,${0.4 * o.freeze})`;
    g.fillRect(0, 0, w, h);
  }
  const b = o.bsod ?? 0;
  if (b > 0) {
    g.save();
    g.globalAlpha = clamp01(b);
    bsod(g, w, h, { pct: o.pct ?? 0 });
    g.restore();
  }
  const bl = o.black ?? 0;
  if (bl > 0) {
    g.save();
    g.globalAlpha = clamp01(bl);
    g.fillStyle = '#000000';
    g.fillRect(0, 0, w, h);
    g.restore();
  }
}

/** Safe Mode: black, with its name in the four corners. */
export function safeMode(g, w, h) {
  const k = w / 1024;
  g.fillStyle = '#05070a';
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,0.86)';
  g.font = F(20 * k, 600);
  g.textBaseline = 'top';
  g.textAlign = 'left';
  g.fillText('Safe Mode', 18 * k, 14 * k);
  g.textAlign = 'right';
  g.fillText('Safe Mode', w - 18 * k, 14 * k);
  g.textBaseline = 'bottom';
  g.fillText('Safe Mode', w - 18 * k, h - 14 * k);
  g.textAlign = 'left';
  g.fillText('Safe Mode', 18 * k, h - 14 * k);
}

/** The driver folder. o.sel: the broken file is selected; o.del 0..1: it is deleted. */
export function explorer(g, w, h, o = {}) {
  const k = w / 1024;
  safeMode(g, w, h);
  const c = win(g, 112 * k, 66 * k, 800 * k, 440 * k, 'File Explorer', { fill: '#10141b' });
  rr(g, c.x, c.y, c.w, 42 * k, 8 * k);
  g.fillStyle = 'rgba(255,255,255,0.08)';
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.font = F(17 * k, 500, 'JBMono');
  g.textAlign = 'left';
  g.textBaseline = 'middle';
  g.fillText('C:\\Windows\\System32\\drivers\\CrowdStrike\\', c.x + 16 * k, c.y + 22 * k);
  ['C-00000290.sys', 'C-00000291.sys', 'C-00000292.sys'].forEach((f, i) => {
    const y = c.y + 66 * k + i * 82 * k;
    const bad = i === 1;
    const gone = bad ? clamp01(o.del ?? 0) : 0;
    g.save();
    g.globalAlpha = 1 - gone;
    if (bad && o.sel > 0) {
      rr(g, c.x - 8 * k, y - 6 * k, c.w + 16 * k, 70 * k, 8 * k);
      g.fillStyle = `rgba(239,125,106,${0.3 * clamp01(o.sel)})`;
      g.fill();
    }
    fileIcon(g, c.x + 8 * k + (bad ? gone * 90 * k : 0), y + 4 * k, 50 * k, bad ? '#e2674f' : '#5b8def');
    g.fillStyle = '#ffffff';
    g.font = F(28 * k, bad ? 700 : 500, 'JBMono');
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText(f, c.x + 78 * k + (bad ? gone * 90 * k : 0), y + 30 * k);
    if (bad) {
      g.fillStyle = '#ff9a85';
      g.font = F(17 * k, 700);
      g.textAlign = 'right';
      g.fillText('file rusak', c.x + c.w - 8 * k, y + 30 * k);
    }
    g.restore();
  });
  if (o.done > 0) {
    g.save();
    g.globalAlpha = clamp01(o.done);
    rr(g, c.x, c.y + 322 * k, c.w, 46 * k, 8 * k);
    g.fillStyle = 'rgba(87,214,154,0.18)';
    g.fill();
    check(g, c.x + 30 * k, c.y + 345 * k, 24 * k, '#57d69a', 5 * k);
    g.fillStyle = '#9ff0c8';
    g.font = F(20 * k, 700);
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('C-00000291.sys dihapus', c.x + 56 * k, c.y + 346 * k);
    g.restore();
  }
}

/** The recovery key of BitLocker: 48 digits in eight groups of six. o.k: digits shown 0..1; o.stuck: the key server is down. */
export function bitlocker(g, w, h, o = {}) {
  const k = w / 1024;
  safeMode(g, w, h);
  const c = win(g, 122 * k, 92 * k, 780 * k, 388 * k, 'BitLocker', { fill: '#10141b' });
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  g.fillStyle = '#ffffff';
  g.font = F(30 * k, 800, 'InterTight');
  g.fillText('Masukkan kunci pemulihan', c.x, c.y + 34 * k);
  g.fillStyle = 'rgba(255,255,255,0.62)';
  g.font = F(19 * k, 500);
  g.fillText('Kunci 48 digit', c.x, c.y + 66 * k);
  const groups = ['458921', '003476', '918204', '552310', '776543', '210998', '654321', '098765'];
  const shown = Math.round(48 * clamp01(o.k ?? 1));
  let n = 0;
  groups.forEach((grp, i) => {
    const gx = c.x + (i % 4) * 184 * k;
    const gy = c.y + 100 * k + Math.floor(i / 4) * 76 * k;
    rr(g, gx, gy, 168 * k, 58 * k, 8 * k);
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fill();
    g.font = F(27 * k, 700, 'JBMono');
    g.textBaseline = 'middle';
    for (let j = 0; j < 6; j++) {
      const on = n < shown;
      n++;
      g.fillStyle = on ? (o.stuck ? '#ff9a85' : '#ffffff') : 'rgba(255,255,255,0.22)';
      g.fillText(on ? grp[j] : '•', gx + 15 * k + j * 24.5 * k, gy + 31 * k);
    }
  });
  if (o.stuck > 0) {
    g.save();
    g.globalAlpha = clamp01(o.stuck);
    rr(g, c.x, c.y + 262 * k, c.w, 48 * k, 8 * k);
    g.fillStyle = 'rgba(239,125,106,0.2)';
    g.fill();
    g.fillStyle = '#ffb3a3';
    g.font = F(20 * k, 700);
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('Server kunci tidak bisa diakses', c.x + 18 * k, c.y + 287 * k);
    g.restore();
  }
}

/** The desktop again, with a ring that fills up. o.pct 0..1. */
export function recover(g, w, h, o = {}) {
  const k = w / 1024;
  desktop(g, w, h, { clock: o.clock || '10:00' });
  const cx = w / 2;
  const cy = h / 2 - 26 * k;
  const r = 132 * k;
  g.lineWidth = 22 * k;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(255,255,255,0.14)';
  g.stroke();
  const p = clamp01(o.pct ?? 0);
  if (p > 0.002) {
    g.beginPath();
    g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
    g.strokeStyle = '#57d69a';
    g.stroke();
  }
  g.fillStyle = '#ffffff';
  g.font = F(74 * k, 800, 'InterTight');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(`${Math.round(p * 100)}%`, cx, cy - 2 * k);
  g.fillStyle = 'rgba(255,255,255,0.78)';
  g.font = F(23 * k, 600);
  g.fillText(o.label || 'komputer pulih', cx, cy + r + 58 * k);
}

/** A healthy desktop with a green check. */
export function normalWin(g, w, h, o = {}) {
  const k = w / 1024;
  desktop(g, w, h, { clock: o.clock || '08:30' });
  const c = win(g, 302 * k, 150 * k, 420 * k, 250 * k, 'Sistem', {});
  g.beginPath();
  g.arc(c.x + c.w / 2, c.y + 78 * k, 54 * k, 0, Math.PI * 2);
  g.fillStyle = '#57d69a';
  g.fill();
  check(g, c.x + c.w / 2, c.y + 78 * k, 54 * k, '#0b1220', 11 * k);
  g.fillStyle = '#ffffff';
  g.font = F(28 * k, 800, 'InterTight');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Kembali normal', c.x + c.w / 2, c.y + 168 * k);
}

/** A staged rollout: the update reaches one computer at a time. o.n: how many of the five have it. */
export function rollout(g, w, h, o = {}) {
  const k = w / 1024;
  desktop(g, w, h, { clock: '09:00' });
  g.fillStyle = '#ffffff';
  g.font = F(32 * k, 800, 'InterTight');
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.fillText('Pembaruan bertahap', w / 2, 112 * k);
  for (let i = 0; i < 5; i++) {
    const x = 132 * k + i * 190 * k;
    const y = 186 * k;
    const on = clamp01((o.n ?? 0) - i);
    rr(g, x - 68 * k, y, 136 * k, 90 * k, 8 * k);
    g.fillStyle = on > 0 ? `rgba(87,214,154,${0.18 + 0.5 * on})` : 'rgba(255,255,255,0.09)';
    g.fill();
    g.lineWidth = 3 * k;
    g.strokeStyle = on > 0.5 ? '#57d69a' : 'rgba(255,255,255,0.32)';
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.4)';
    g.fillRect(x - 8 * k, y + 90 * k, 16 * k, 22 * k);
    g.fillRect(x - 36 * k, y + 112 * k, 72 * k, 7 * k);
    if (on > 0.5) check(g, x, y + 46 * k, 36 * k, '#ffffff', 7 * k);
    g.fillStyle = on > 0.5 ? '#9ff0c8' : 'rgba(255,255,255,0.6)';
    g.font = F(19 * k, 700, 'JBMono');
    g.textAlign = 'center';
    g.textBaseline = 'alphabetic';
    g.fillText(`TAHAP ${i + 1}`, x, y + 158 * k);
  }
  g.fillStyle = 'rgba(255,255,255,0.7)';
  g.font = F(21 * k, 500);
  g.textAlign = 'center';
  g.fillText('Satu komputer diuji dulu, baru yang lain', w / 2, 420 * k);
}

/** The recovery key and the backup, in a safe place. o.k: the check. */
export function vault(g, w, h, o = {}) {
  const k = w / 1024;
  desktop(g, w, h, { clock: '09:30' });
  const cx = w / 2;
  const cy = h / 2 - 14 * k;
  // the safe
  rr(g, cx - 270 * k, cy - 140 * k, 300 * k, 280 * k, 26 * k);
  g.fillStyle = '#1b2330';
  g.fill();
  g.lineWidth = 4 * k;
  g.strokeStyle = 'rgba(255,255,255,0.34)';
  g.stroke();
  g.beginPath();
  g.arc(cx - 120 * k, cy, 70 * k, 0, Math.PI * 2);
  g.fillStyle = '#0f151e';
  g.fill();
  g.lineWidth = 7 * k;
  g.strokeStyle = '#57d69a';
  g.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    g.beginPath();
    g.moveTo(cx - 120 * k + Math.cos(a) * 20 * k, cy + Math.sin(a) * 20 * k);
    g.lineTo(cx - 120 * k + Math.cos(a) * 50 * k, cy + Math.sin(a) * 50 * k);
    g.lineWidth = 6 * k;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,0.7)';
    g.stroke();
  }
  // the key
  const kx = cx + 110 * k;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.lineWidth = 12 * k;
  g.strokeStyle = '#ffd166';
  g.beginPath();
  g.arc(kx - 44 * k, cy - 34 * k, 30 * k, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.moveTo(kx - 22 * k, cy - 12 * k);
  g.lineTo(kx + 76 * k, cy + 86 * k);
  g.moveTo(kx + 46 * k, cy + 56 * k);
  g.lineTo(kx + 22 * k, cy + 80 * k);
  g.moveTo(kx + 68 * k, cy + 78 * k);
  g.lineTo(kx + 46 * k, cy + 100 * k);
  g.stroke();
  // the backup disk
  rr(g, cx + 40 * k, cy - 132 * k, 190 * k, 56 * k, 10 * k);
  g.fillStyle = '#5b8def';
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.9)';
  g.font = F(19 * k, 700, 'JBMono');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('CADANGAN', cx + 135 * k, cy - 103 * k);
  if (o.k > 0) {
    g.save();
    g.globalAlpha = clamp01(o.k);
    g.beginPath();
    g.arc(cx + 226 * k, cy - 136 * k, 26 * k, 0, Math.PI * 2);
    g.fillStyle = '#57d69a';
    g.fill();
    check(g, cx + 226 * k, cy - 136 * k, 26 * k, '#0b1220', 6 * k);
    g.restore();
  }
}

/** The start of Windows: a logo and a turning ring. o.spin: the angle. */
export function bootLogo(g, w, h, o = {}) {
  const k = w / 1024;
  g.fillStyle = '#05070a';
  g.fillRect(0, 0, w, h);
  const s = 46 * k;
  const x = w / 2 - s - 5 * k;
  const y = h / 2 - s - 40 * k;
  g.fillStyle = '#4aa8ff';
  g.fillRect(x, y, s, s);
  g.fillRect(x + s + 10 * k, y, s, s);
  g.fillRect(x, y + s + 10 * k, s, s);
  g.fillRect(x + s + 10 * k, y + s + 10 * k, s, s);
  for (let i = 0; i < 5; i++) {
    const a = (o.spin ?? 0) - i * 0.5;
    g.beginPath();
    g.arc(w / 2 + Math.cos(a) * 30 * k, h / 2 + 96 * k + Math.sin(a) * 30 * k, (7 - i * 0.9) * k, 0, Math.PI * 2);
    g.fillStyle = `rgba(255,255,255,${0.9 - i * 0.17})`;
    g.fill();
  }
}
