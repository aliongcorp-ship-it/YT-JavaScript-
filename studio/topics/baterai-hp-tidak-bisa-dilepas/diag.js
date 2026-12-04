// Cross-section diagram shared by chapters 2 and 4: the 2013 stack (plastic cover, battery bay walls,
// small cell) against the sealed stack (glass, big cell glued to the frame).
export const OLD_STACK = [
  { h: 46, label: 'TUTUP PLASTIK', color: '#ffb84d', extra: true, kind: 'cover' },
  { h: 116, label: 'BATERAI', sub: '2800 mAh', color: '#3b445c', kind: 'cell' },
  { h: 120, label: 'RANGKA + PCB', color: '#2a3148', kind: 'frame' },
  { h: 42, label: 'LAYAR', color: '#1c2236', kind: 'screen' },
];
export const NEW_STACK = [
  { h: 24, label: 'KACA', color: '#5aa9ff', kind: 'glass' },
  { h: 184, label: 'BATERAI', sub: '5000 mAh', color: '#3b445c', kind: 'cell' },
  { h: 64, label: 'RANGKA + PCB', color: '#2a3148', kind: 'frame' },
  { h: 30, label: 'LAYAR', color: '#1c2236', kind: 'screen' },
];

/**
 * Draw both stacks. o.k = reveal, o.morph (0..1) turns the old stack into the sealed one,
 * o.hi (0..1) highlights the two extra parts, o.cell (0..1) highlights the cells.
 * Returns [{ x, w, y0, y1, cell: {x, y, w, h} }, ...] for dimension lines and labels.
 */
export function stacks(K, o = {}) {
  const { ctx, prog, E, lerp, clamp, rr, rgba, mono, disp, measure } = K;
  const k = o.k ?? 1;
  if (k <= 0) return null;
  const w = o.w ?? 300;
  const sc = o.scale ?? 1.5;
  const gap = 7;
  const morph = o.morph ?? 0;
  const hi = o.hi ?? 0;
  const cellHi = o.cell ?? 0;
  const x0 = o.x ?? 170;
  const y0 = o.y ?? 540;
  const cols = [
    { x: x0, title: 'DULU', color: '#ffb84d', layers: OLD_STACK },
    { x: x0 + w + (o.gapX ?? 150), title: 'SEKARANG', color: '#5aa9ff', layers: NEW_STACK },
  ];
  const out = [];
  cols.forEach((col, ci) => {
    const kh = E.outExpo(clamp(k * 2.4 - ci * 0.35));
    if (kh > 0) mono(col.title, col.x, y0 - 28 + (1 - kh) * 12, 25, col.color, { ls: 5, alpha: clamp(kh * 2) });
    let y = y0;
    const info = { x: col.x, w, y0, y1: y0, cell: null };
    const n = col.layers.length;
    col.layers.forEach((L, j) => {
      const kk = clamp(k * (n + 2.2) - j * 0.75 - ci * 0.5);
      const e = E.outExpo(kk);
      let h = L.h * sc;
      let alpha = clamp(kk * 2);
      let x = col.x;
      let ww = w;
      let dy = (1 - e) * -26;
      let color = L.color;
      let label = L.label;
      let sub = L.sub;
      let walls = 0;
      if (ci === 0) {
        if (L.kind === 'cover') {
          alpha *= 1 - morph;
          dy -= morph * 70;
        } else if (L.kind === 'cell') {
          h = lerp(L.h, NEW_STACK[1].h, morph) * sc;
          walls = 1 - morph;
          sub = morph > 0.5 ? NEW_STACK[1].sub : L.sub;
        } else if (L.kind === 'frame') h = lerp(L.h, NEW_STACK[2].h, morph) * sc;
        else if (L.kind === 'screen') h = lerp(L.h, NEW_STACK[3].h, morph) * sc;
      }
      if (alpha > 0.004) {
        ctx.save();
        ctx.globalAlpha *= alpha;
        const yy = y + dy;
        const isCell = L.kind === 'cell';
        const glow = isCell ? cellHi : L.extra ? hi : 0;
        const wallW = 30 * walls;
        if (walls > 0.01) {
          // battery bay: side walls that hold the cell
          for (const sx of [0, 1]) {
            const wx = sx ? col.x + w - wallW : col.x;
            rr(ctx, wx, yy, wallW, h, 9);
            ctx.fillStyle = '#ffb84d';
            ctx.fill();
            if (hi > 0) {
              ctx.shadowColor = rgba('#ffb84d', 0.9 * hi);
              ctx.shadowBlur = 26 * hi;
              ctx.fill();
              ctx.shadowBlur = 0;
            }
          }
          x += wallW;
          ww -= wallW * 2;
        }
        rr(ctx, x, yy, ww, h, 12);
        const g = ctx.createLinearGradient(0, yy, 0, yy + h);
        g.addColorStop(0, rgba(color, 1));
        g.addColorStop(1, rgba(color, 0.72));
        ctx.fillStyle = g;
        if (glow > 0) {
          ctx.shadowColor = rgba(isCell ? '#ffffff' : '#ffb84d', 0.85 * glow);
          ctx.shadowBlur = 30 * glow;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // label
        const ink = L.extra || L.kind === 'glass' ? '#0b0d14' : '#e9edf8';
        if (h >= 34) {
          const fs = Math.min(22, h * 0.42);
          if (sub) {
            disp(sub, x + ww / 2, yy + h / 2 - 6, Math.min(46, h * 0.3), '#ffffff', { align: 'center', baseline: 'middle', shadow: false });
            mono(label, x + ww / 2, yy + h / 2 + 30, 19, 'rgba(233,237,248,0.7)', { align: 'center', baseline: 'middle', ls: 3 });
          } else mono(label, x + ww / 2, yy + h / 2 + 1, fs, ink, { align: 'center', baseline: 'middle', ls: 3 });
        } else {
          // too thin for an inside label: set it to the right of the block
          mono(label, x + ww + 14, yy + h / 2 + 1, 19, color === '#5aa9ff' ? '#5aa9ff' : ink, { baseline: 'middle', ls: 3 });
        }
        ctx.restore();
        if (isCell) info.cell = { x, y: yy, w: ww, h };
      }
      y += h + gap;
    });
    if (ci === 0 && morph > 0) {
      // the glass that takes the place of the plastic cover
      const gh = NEW_STACK[0].h * sc;
      ctx.save();
      ctx.globalAlpha *= clamp(morph * 1.6 - 0.4);
      rr(ctx, col.x, y0, w, gh, 12);
      ctx.fillStyle = '#5aa9ff';
      ctx.fill();
      mono('KACA', col.x + w / 2, y0 + gh / 2 + 1, 19, '#0b0d14', { align: 'center', baseline: 'middle', ls: 3 });
      ctx.restore();
      y += gh + gap;
    }
    info.y1 = y - gap;
    out.push(info);
  });
  return out;
}
