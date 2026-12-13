// Chapter 6 — the summary. The six lens caps line up in front of the phone as the steps are named
// while the camera orbits the row; then the warning: a blurry photo, dust inside the lens, a crack,
// a stuck focus, and the service card arrives; and the goodbye.
import { ISLAND } from './set.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, pop, draw3d, plate, badge, ok, step, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const B1 = s0('c6s1') - 0.35;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const END = ch.end + 0.5;
  const CUE = ['bersihkan', 'atur', 'cari', 'hindari', 'pegang', 'lepaskan'].map((w) => wt('c6s1', w));
  const NAMES = ['BERSIHKAN LENSA', 'ATUR FOKUS', 'CARI CAHAYA', 'HINDARI ZOOM DIGITAL', 'PEGANG DENGAN STABIL', 'LEPASKAN PELINDUNG'];
  const COLS = ['#ffb454', '#6fd3ff', '#b5e36a', '#ff7f6e', '#b79cff', '#f3e3c3'];
  const TIMES = CUE.map((x) => x - 0.2);
  const tFoto = wt('c6s2', 'foto');
  const tBuram = wt('c6s2', 'buram');
  const tAda = wt('c6s2', 'ada');
  const tDebu = wt('c6s2', 'debu');
  const tRetak = wt('c6s2', 'retak');
  const tFokusnya = wt('c6s2', 'fokusnya');
  const tMacet = wt('c6s2', 'macet');
  const tBawalah = wt('c6s2', 'bawalah');
  const tServis = wt('c6s2', 'servis');
  const tBagikan = wt('c6s3', 'bagikan');
  const tSampai = wt('c6s3', 'sampai');
  const tJumpa = wt('c6s3', 'jumpa');
  const PRINT_X = -1.15;
  const rowPos = (i) => [(i - 2.5) * 0.46, 0, 1.15 + 0.06 * Math.abs(i - 2.5)];

  K.ev('whoosh', B1 + 0.05, { gain: 0.5 });
  for (let i = 0; i < 6; i++) K.ev('tick', B1 + 0.3 + i * 0.09, { gain: 0.3 });
  for (const t0 of TIMES) K.ev('pop', t0 + 0.12, { gain: 0.45 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('error', tBuram - 0.05, { gain: 0.4 });
  K.ev('whoosh', tBuram + 0.25, { gain: 0.45 });
  K.ev('tick', tDebu + 0.05, { gain: 0.4 });
  K.ev('error', tRetak - 0.05, { gain: 0.45 });
  K.ev('error', tMacet - 0.05, { gain: 0.4 });
  K.ev('pop', tBawalah - 0.3, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tBagikan - 0.2, { gain: 0.4 });
  K.ev('chime', tJumpa - 0.05, { gain: 0.5 });
  K.ev('pop', tJumpa + 0.4, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // a slow orbit around the row of caps
    [B1, { look: [0, 1.42, 0.5], yaw: -14, pitch: 16, dist: 13.4, fov: 30, blur: 0 }],
    [CUE[5] + 1.0, { look: [0, 1.42, 0.5], yaw: 14, pitch: 16, dist: 13.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the photo is still blurry
    [B2 + 0.8, { look: [0, 1.75, 0.3], yaw: 3, pitch: 14, dist: 10.5, fov: 30, blur: 0.8, focus: [0, 1.6, 0.1], ease: MOVE.glide }],
    // inside the lens
    [tDebu + 0.1, { look: ISLAND, yaw: -10, pitch: 4, dist: 3.0, fov: 30, blur: 2.0, focus: ISLAND, ease: MOVE.push }],
    [tMacet + 0.5, { look: ISLAND, yaw: 5, pitch: 4, dist: 2.6, fov: 30, blur: 2.0, focus: ISLAND, ease: MOVE.drift }],
    // the service card
    [tServis + 0.2, { look: [0.8, 1.57, 0.4], yaw: 8, pitch: 12, dist: 11.6, fov: 30, blur: 0.6, focus: [1.2, 1.0, 0.4], ease: MOVE.pull }],
    [B3, { look: [0.8, 1.57, 0.4], yaw: 6, pitch: 12, dist: 11.4, fov: 30, blur: 0.6, focus: [1.2, 1.0, 0.4], ease: MOVE.drift }],
    // goodbye
    [B3 + 1.0, { look: [0, 1.7, 0.5], yaw: 2, pitch: 16, dist: 14.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [tJumpa + 0.6, { look: [0, 1.7, 0.5], yaw: -5, pitch: 16, dist: 15.2, fov: 30, blur: 0, ease: MOVE.pull }],
    [END, { look: [0, 1.7, 0.5], yaw: -9, pitch: 16, dist: 15.8, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.begin();
    ST.zone('sum');
    const p = ST.props();
    const ph = p.phone;
    const c = cam(t);
    const yaw = Math.atan2(c.pos[0] - c.target[0], c.pos[2] - c.target[2]);
    const back = E.inOutCubic(prog(t, tBuram + 0.2, tBuram + 1.1)) * (1 - E.inOutCubic(prog(t, B3, B3 + 1.0)));
    p.mount.rotation.y = back * (Math.PI + yaw * 0.7);
    // the print comes back for the goodbye; the vase steps aside for the service card
    p.print.position.x = PRINT_X - 3.2 * (1 - E.outCubic(prog(t, tBagikan - 0.5, tBagikan + 0.1)));
    p.print.userData.set(ST.prints.sharp);
    const vOut = E.inOutCubic(prog(t, tDebu + 0.5, tDebu + 1.1)) * (1 - E.inOutCubic(prog(t, B3 + 0.2, B3 + 1.0)));
    p.vase.visible = vOut < 0.999;
    p.vase.position.x += 3.6 * vOut;
    // ---- the six caps, one after the other; they come back and hop for the goodbye
    p.caps.forEach((tk, i) => {
      const k1 = pop(t, B1 + 0.3 + i * 0.09, 0.42) * (1 - E.inCubic(prog(t, B2 + 0.1 + i * 0.05, B2 + 0.4 + i * 0.05)));
      const k2 = pop(t, tBagikan - 0.25 + i * 0.07, 0.42);
      const k = Math.max(k1, k2);
      if (k <= 0) return;
      // a question mark first; it turns over to its number when the step is named
      const fl = E.inOutCubic(prog(t, TIMES[i] - 0.1, TIMES[i] + 0.45));
      const hop = 0.22 * Math.sin(Math.PI * fl) + 0.3 * Math.sin(Math.PI * prog(t, tBagikan + 0.25 + i * 0.07, tBagikan + 0.67 + i * 0.07)) + 0.3 * Math.sin(Math.PI * prog(t, tJumpa + i * 0.07, tJumpa + 0.42 + i * 0.07));
      const tp = rowPos(i);
      tk.visible = true;
      tk.position.set(tp[0], (1 - Math.min(1, k)) * 0.5 + hop, tp[2]);
      tk.rotation.set(-0.22, -tp[0] * 0.1 + Math.PI * (1 - fl), 0);
      tk.scale.setScalar(Math.max(0.001, k));
      tk.userData.lit(E.outCubic(prog(t, TIMES[i] + 0.25, TIMES[i] + 0.55)), COLS[i]);
    });
    // ---- inside the lens: dust, a crack, a stuck focus
    const gone = 1 - E.inOutCubic(prog(t, B3, B3 + 0.6));
    p.lens.dust.userData.set(E.outCubic(prog(t, tDebu - 0.15, tDebu + 0.3)) * gone);
    p.lens.crack.userData.set(E.outCubic(prog(t, tRetak - 0.1, tRetak + 0.3)) * gone);
    // the loupe leaves with a sine ease: a big object in a macro shot must not dart
    const lk = E.outCubic(prog(t, tAda - 0.1, tAda + 0.5)) * (0.5 + 0.5 * Math.cos(Math.PI * prog(t, tRetak - 0.9, tRetak - 0.1)));
    if (lk > 0.001) {
      p.loupe.visible = true;
      p.loupe.position.set(ISLAND[0] + 0.1 + (1 - lk) * 1.4, ISLAND[1] - 0.1, ISLAND[2] + 0.3);
      p.loupe.rotation.set(0, 0, 0.3);
    }
    // ---- the service card
    const srv = E.outCubic(prog(t, tBawalah - 0.4, tBawalah + 0.25)) * (1 - E.inCubic(prog(t, B3 + 0.1, B3 + 0.6)));
    if (srv > 0.001) {
      p.service.visible = true;
      p.service.position.set(lerp(4.4, 1.5, srv), 0, 0.3);
      p.service.rotation.y = -0.3;
    }
    // ---- the screen
    const BLUR = { mode: 'photo', blur: 0.85, note: 'BURAM' };
    const SHARP = { mode: 'photo', note: 'TAJAM', noteFill: 'rgba(47,158,107,0.92)' };
    const SHARE = { mode: 'share' };
    ST.screens(
      ph,
      t,
      [
        [B2 - 0.1, BLUR],
        [B3 + 0.3, SHARP],
        [tSampai - 0.15, SHARE],
      ],
      SHARP,
      0.3,
    );
    draw3d(ST.root, ST.cam(c), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => plate(str, W / 2, 392, rise(t, a) * span(t, a, b), { align: 'center', size: 44, fill: acc, ...o });
    const Bd = (name, a, b, color = acc) => badge(name, W / 2, 500, 40, rise(t, a + 0.1, 0.45) * span(t, a, b), color);
    // the six steps
    NAMES.forEach((name, i) => {
      const a = TIMES[i] - 0.25;
      const b = i === NAMES.length - 1 ? B2 + 0.1 : TIMES[i + 1] - 0.25;
      const o = span(t, a, b, 0.25, 0.2);
      // the number disc sits at the left end of the plate
      const w = plate(name, W / 2 + 38, 392, rise(t, a, 0.3) * o, { align: 'center', size: 40, fill: acc });
      step(i + 1, W / 2 + 38 - w / 2 - 42, 392, 34, rise(t, a, 0.3) * o, COLS[i]);
    });
    // when to go to the service centre
    P('FOTO MASIH BURAM', tFoto - 0.2, tAda - 0.2, { fill: C.red });
    P('BERCAK DEBU DI DALAM LENSA', tAda - 0.1, tRetak - 0.3, { size: 40 });
    Bd('search', tAda - 0.1, tRetak - 0.3);
    P('LENSA RETAK', tRetak - 0.2, tFokusnya - 0.3, { fill: C.red });
    Bd('crack', tRetak - 0.2, tFokusnya - 0.3, C.red);
    P('FOKUS MACET', tFokusnya - 0.2, tBawalah - 0.3, { fill: C.red });
    Bd('cross', tFokusnya - 0.2, tBawalah - 0.3, C.red);
    // the focus brackets that never lock
    const fk = span(t, tFokusnya - 0.1, tBawalah - 0.3) * (0.55 + 0.45 * Math.sin(t * 16));
    if (fk > 0.01) {
      const ctx = K.ctx;
      ctx.save();
      ctx.globalAlpha *= fk;
      ctx.strokeStyle = C.red;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const x = W / 2;
      const y = 864;
      const s = 250;
      const c = 72;
      for (const [dx, dy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * s, y + dy * (s - c));
        ctx.lineTo(x + dx * s, y + dy * s);
        ctx.lineTo(x + dx * (s - c), y + dy * s);
        ctx.stroke();
      }
      ctx.restore();
    }
    P('BAWA KE SERVIS RESMI', tBawalah - 0.2, B3 + 0.1);
    Bd('wrench', tBawalah - 0.2, B3 + 0.1);
    // goodbye
    P('BAGIKAN KE TEMAN', tBagikan - 0.3, tSampai - 0.3);
    Bd('arrowR', tBagikan - 0.3, tSampai - 0.3);
    const o = span(t, tSampai - 0.2, END);
    plate('SAMPAI JUMPA!', W / 2, 392, rise(t, tSampai - 0.2) * o, { align: 'center', size: 48, fill: acc });
    ok(W / 2, 500, 40, rise(t, tJumpa, 0.45) * o);
  }

  return { draw, over };
}
