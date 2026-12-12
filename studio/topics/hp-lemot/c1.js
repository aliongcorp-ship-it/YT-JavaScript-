// Chapter 1 — the hook. A phone that is not yet two years old stands on the desk by the window: the
// text in the chat appears seconds late, an app takes ages to open, switching apps feels heavy, and
// an old keypad phone joins it. Then the good news: the phone is probably fine, the storage is full,
// and seven steps follow.
import { DIM } from './models.js';
import { POS } from './set.js';

export function c1(K, ST) {
  const { W, C, CH, s0, wt, prog, E, lerp, rise, span, rig, P, at, draw3d, plate, leader, badge, ok, seven, MOVE } = K;
  const ch = CH.c1;
  const acc = ch.accent;
  const B2 = s0('c1s2') - 0.35;
  const B3 = s0('c1s3') - 0.35;
  const B4 = s0('c1s4') - 0.35;
  const END = ch.end + 0.5;
  const tTapi = wt('c1s1', 'tapi');
  const tMacet = wt('c1s1', 'macet');
  const tKetikan = wt('c1s1', 'ketikan');
  const tDetik = wt('c1s1', 'detik');
  const tLama = wt('c1s2', 'lama');
  const tPindah = wt('c1s2', 'berpindah');
  const tJadul = wt('c1s2', 'jadul');
  const tRusak = wt('c1s3', 'rusak');
  const tLunak = wt('c1s3', 'lunak');
  const tMemori = wt('c1s3', 'memori');
  const tPenuh = wt('c1s3', 'penuh');
  const tTujuh = wt('c1s4', 'tujuh');
  const tSendiri = wt('c1s4', 'sendiri');
  const tAlat = wt('c1s4', 'alat');
  const NAMES = Array.from({ length: 7 }, (_, i) => tTujuh + i * 0.13);
  const TXT = 17;

  K.ev('whoosh', 0.15, { gain: 0.5 });
  for (let i = 0; i < 9; i++) K.ev('keypop', 0.62 + i * 0.22, { gain: 0.35 });
  K.ev('error', tMacet - 0.05, { gain: 0.45 });
  K.ev('pop', tDetik - 0.05, { gain: 0.5 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.5 });
  K.ev('click', B2 + 0.35, { gain: 0.5 });
  K.ev('whoosh', tPindah - 0.1, { gain: 0.45 });
  K.ev('whoosh', tJadul - 0.65, { gain: 0.5 });
  K.ev('thud', tJadul - 0.05, { gain: 0.45 });
  K.ev('whoosh', B3 + 0.1, { gain: 0.5 });
  K.ev('chime', tRusak - 0.45, { gain: 0.5 });
  K.ev('pop', tLunak - 0.1, { gain: 0.5 });
  K.ev('error', tMemori - 0.1, { gain: 0.45 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  for (const t0 of NAMES) K.ev('pop', t0 - 0.1, { gain: 0.45 });
  K.ev('pop', tSendiri - 0.4, { gain: 0.5 });
  K.ev('chime', tAlat - 0.1, { gain: 0.5 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0.25, 1.95, 0.2], yaw: -15, pitch: 9, dist: 15.2, fov: 30, blur: 0 }],
    [tMacet + 0.4, { look: [0.05, 1.85, 0.2], yaw: -5, pitch: 7, dist: 11.8, fov: 30, blur: 0, ease: MOVE.glide }],
    [B2 + 0.2, { look: [0.05, 1.85, 0.2], yaw: -1, pitch: 7, dist: 11.6, fov: 30, blur: 0, ease: MOVE.drift }],
    // back out: the old phone comes in on the right
    [tJadul + 0.2, { look: [0.45, 1.75, 0.2], yaw: 7, pitch: 8, dist: 14.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B3, { look: [0.45, 1.75, 0.2], yaw: 9, pitch: 8, dist: 14.0, fov: 30, blur: 0, ease: MOVE.drift }],
    [B3 + 1.6, { look: [0.3, 1.75, 0.3], yaw: 2, pitch: 9, dist: 15.0, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4, { look: [0.3, 1.75, 0.3], yaw: -3, pitch: 9, dist: 14.8, fov: 30, blur: 0, ease: MOVE.drift }],
    [END, { look: [0.3, 1.8, 0.3], yaw: -8, pitch: 9, dist: 15.6, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  const px = (p) => P(p[0], p[1], p[2]);

  function draw(t) {
    const step01 = (t0, d = 0.3) => E.inOutCubic(prog(t, t0, t0 + d));
    ST.begin();
    ST.zone('hook');
    const p = ST.props();
    const ph = p.phone;
    // the old phone joins on the right, then leaves
    const inK = E.outCubic(prog(t, tJadul - 0.65, tJadul + 0.1));
    const outK = E.inCubic(prog(t, B3 + 0.1, B3 + 0.8));
    if (inK > 0 && outK < 1) {
      p.oldPhone.visible = true;
      p.oldPhone.position.x = POS.oldPhone[0] + (1 - inK) * 3.2 + outK * 3.2;
    }
    // the storage gauge comes in from the right
    const gK = E.outCubic(prog(t, tMemori - 0.45, tMemori + 0.15));
    if (gK > 0) {
      p.gauge.visible = true;
      p.gauge.position.x = POS.gauge[0] + (1 - gK) * 3.4;
      p.gauge.userData.set(lerp(0.55, 0.96, E.inOutCubic(prog(t, tMemori - 0.1, tPenuh + 0.4))), '#d8432f', 'MEMORI');
    }
    // ---- screen: the letters reach the display late, the screen freezes, then they all appear
    const tt = Math.min(t, tMacet);
    const typed = Math.min(TXT, Math.max(0, Math.floor((tt - 0.6) / 0.11)));
    const shown = t < tDetik ? Math.min(typed, Math.max(0, Math.floor((tt - 1.5) / 0.11))) : TXT;
    const CHAT = { mode: 'chat', n: shown, c: typed, ph: t, busy: t >= tMacet && t < tDetik ? 1 : 0 };
    const LAUNCH = { mode: 'launch', app: 3, ph: t * 0.9 };
    const SW = { mode: 'switch', ph: t * 0.9 };
    if (t < B2) ST.ui(ph, CHAT);
    else if (t < B2 + 0.5) ST.ui(ph, { ...LAUNCH, x: step01(B2, 0.5) }, CHAT);
    else if (t < tPindah - 0.2) ST.ui(ph, LAUNCH);
    else if (t < tPindah + 0.3) ST.ui(ph, { ...SW, x: step01(tPindah - 0.2, 0.5) }, LAUNCH);
    else if (t < B3) ST.ui(ph, SW);
    else if (t < B3 + 0.5) ST.ui(ph, { mode: 'home', x: step01(B3, 0.5) }, SW);
    else ST.ui(ph, { mode: 'home' });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const ph = ST.props().phone;
    // the lag
    plate('BELUM GENAP DUA TAHUN', W / 2, 392, rise(t, 0.5) * span(t, 0.5, tTapi - 0.05), { align: 'center', size: 44, fill: acc });
    plate('LAYAR SERING MACET', W / 2, 392, rise(t, tMacet - 0.2) * span(t, tMacet - 0.2, B2), { align: 'center', size: 44, fill: C.red });
    if (t >= tKetikan && t < B2 + 0.3) {
      const o = span(t, tKetikan + 0.1, B2 + 0.1);
      const a = px(at(ph, 0.16, -0.56, DIM.d / 2));
      leader('KETIKAN TERLAMBAT', a.x, a.y, 840, a.y - 70, C.amber, rise(t, tKetikan + 0.25, 0.45) * o, { size: 26 });
    }
    // slow apps
    plate('APLIKASI LAMA TERBUKA', W / 2, 392, rise(t, tLama - 0.25) * span(t, tLama - 0.25, tPindah - 0.1), { align: 'center', size: 44, fill: acc });
    plate('BERPINDAH APLIKASI BERAT', W / 2, 392, rise(t, tPindah) * span(t, tPindah, tJadul - 0.5), { align: 'center', size: 40, fill: acc });
    plate('SEPERTI HP JADUL', W / 2, 392, rise(t, tJadul - 0.4) * span(t, tJadul - 0.4, B3 + 0.1), { align: 'center', size: 44, fill: C.red });
    // the good news
    plate('BELUM TENTU RUSAK', W / 2, 392, rise(t, tRusak - 0.45) * span(t, tRusak - 0.45, tLunak - 0.6), { align: 'center', size: 44, fill: C.green });
    const o3 = span(t, tLunak - 0.5, B4 + 0.1);
    plate('PERANGKAT LUNAK & MEMORI', W / 2, 392, rise(t, tLunak - 0.5) * o3, { align: 'center', size: 40, fill: acc });
    badge('chip', W / 2 - 64, 500, 42, rise(t, tLunak - 0.1, 0.45) * o3, acc);
    badge('disk', W / 2 + 64, 500, 42, rise(t, tMemori - 0.1, 0.45) * o3, C.red);
    // seven steps
    const o4 = span(t, tTujuh - 0.35, tSendiri - 0.55);
    plate('7 LANGKAH', W / 2, 392, rise(t, tTujuh - 0.35) * o4, { align: 'center', size: 44, fill: acc });
    seven(t, NAMES, { k: o4 });
    plate('SEMUA BISA SENDIRI', W / 2, 392, rise(t, tSendiri - 0.5) * span(t, tSendiri - 0.5, tAlat - 0.25), { align: 'center', size: 44, fill: acc });
    const o5 = span(t, tAlat - 0.2, END);
    plate('TANPA ALAT KHUSUS', W / 2, 392, rise(t, tAlat - 0.2) * o5, { align: 'center', size: 44, fill: C.green });
    ok(W / 2, 500, 38, rise(t, tAlat - 0.1, 0.45) * o5);
  }

  return { draw, over };
}
