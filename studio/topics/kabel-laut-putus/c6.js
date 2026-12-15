// Chapter 6 — what to do. The phone shows the announcement of the operator, then a list of four
// things to do; a numbered token stands on the desk for each of them. The network board shows a
// cable that is cut while the other cables carry on: the network stays up, only slower. Back to
// the phone for the question to the viewers.
import { stepToken } from './set.js';

export function c6(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, draw3d, pill, MOVE } = K;
  const ch = CH.c6;
  const acc = ch.accent;
  const B2 = s0('c6s2') - 0.35;
  const B3 = s0('c6s3') - 0.35;
  const B4 = s0('c6s4') - 0.35;
  const END = ch.end + 0.5;
  const tCek = wt('c6s1', 'cek');
  const tPindah = wt('c6s1', 'pindah');
  const tKurangi = wt('c6s2', 'Kurangi');
  const tSimpan = wt('c6s2', 'simpan');
  const tPutus = wt('c6s3', 'putus');
  const tJalur = wt('c6s3', 'jalur');
  const tPelan = wt('c6s3', 'pelan');
  const tKomentar = wt('c6s4', 'komentar');
  const tInternet = wt('c6s4', 'internet');
  const tSinyal = wt('c6s4', 'sinyal');
  const NOTE = '#22344a';
  const NOTE_RED = '#b0483a';
  const NOTE_AMBER = '#9a6a1e';
  /** Where token i (0..3) stands: a row in front of the phone. */
  const tok = (i) => [-1.7 + (i - 1.5) * 0.5, 0, 1.6 + 0.05 * Math.abs(i - 1.5)];

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('pop', tCek - 0.1, { gain: 0.4 });
  K.ev('pop', tPindah - 0.1, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.4 });
  K.ev('pop', tKurangi - 0.1, { gain: 0.4 });
  K.ev('pop', tSimpan - 0.1, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('error', tPutus, { gain: 0.4 });
  K.ev('whoosh', tJalur - 0.1, { gain: 0.4 });
  K.ev('chime', tPelan, { gain: 0.35 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('pop', tKomentar - 0.1, { gain: 0.4 });
  K.ev('error', tInternet, { gain: 0.3 });
  K.ev('chime', tSinyal, { gain: 0.35 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    // the phone and the four tokens
    [0, { look: [-1.85, 1.34, 0.4], yaw: 6, pitch: 14, dist: 13.2, fov: 30, blur: 0.4, focus: [-1.7, 1.4, 0.1] }],
    [B3 - 0.6, { look: [-1.85, 1.34, 0.4], yaw: 1, pitch: 14, dist: 12.8, fov: 30, blur: 0.4, focus: [-1.7, 1.4, 0.1], ease: MOVE.drift }],
    // the network board
    [tPutus - 0.2, { look: [2.8, 1.3, -0.5], yaw: -2, pitch: 6, dist: 12.2, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4 - 0.9, { look: [2.8, 1.3, -0.5], yaw: 2, pitch: 6, dist: 11.9, fov: 30, blur: 0, ease: MOVE.drift }],
    // back to the phone
    [tKomentar + 0.5, { look: [-1.85, 1.34, 0.4], yaw: 3, pitch: 14, dist: 12.8, fov: 30, blur: 0.4, focus: [-1.7, 1.4, 0.1], ease: MOVE.glide }],
    [END, { look: [-1.85, 1.34, 0.4], yaw: -1, pitch: 14, dist: 12.4, fov: 30, blur: 0.4, focus: [-1.7, 1.4, 0.1], ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.zone('sum');
    ST.begin();
    const p = ST.props();
    const ph = p.phone;
    // ---- the phone: the announcement of the operator, then the four things to do
    ST.screens(
      ph,
      ST.drawPhone,
      t,
      [
        [tPindah - 0.1, { mode: 'tips', k: 0.5 }],
        [tKurangi - 0.1, { mode: 'tips', k: 0.75 }],
        [tSimpan - 0.1, { mode: 'tips', k: 1 }],
        [tInternet - 0.1, { mode: 'web', t }],
      ],
      { mode: 'status' },
      0.35,
    );
    stepToken(K, ST, t, 1, tCek - 0.1, B4, { pos: tok(0), hex: acc });
    stepToken(K, ST, t, 2, tPindah - 0.1, B4, { pos: tok(1), hex: acc });
    stepToken(K, ST, t, 3, tKurangi - 0.1, B4, { pos: tok(2), hex: acc });
    stepToken(K, ST, t, 4, tSimpan - 0.1, B4, { pos: tok(3), hex: acc });
    // ---- the network: one cable is cut, the other cables carry on
    const cut = E.outCubic(prog(t, tPutus, tPutus + 0.4));
    const busy = E.inOutCubic(prog(t, tJalur, tJalur + 1.2));
    const note = t >= tPelan ? 'Tetap jalan, hanya lebih pelan' : t >= tJalur ? 'Banyak jalur cadangan' : t >= tPutus ? 'Satu kabel putus' : 'Semua jalur normal';
    const noteColor = t >= tJalur ? NOTE_AMBER : t >= tPutus ? NOTE_RED : NOTE;
    ST.ui(p.board, ST.drawBoard, { t, cut, busy, flow: 1, focus: 0, note, noteColor });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('CEK PENGUMUMAN OPERATOR', 0.5, tPindah - 0.2, { size: 40, icon: 'bell' });
    P('PINDAH WI-FI ↔ DATA SELULER', tPindah - 0.1, B2 + 0.1, { size: 40, icon: 'switch' });
    P('KURANGI UNDUHAN BESAR', B2 + 0.3, tSimpan - 0.2, { icon: 'download' });
    P('SIMPAN UNTUK DIPAKAI LURING', tSimpan - 0.1, B3 + 0.1, { size: 40, icon: 'disk' });
    P('KABEL LAUT BISA PUTUS KAPAN SAJA', B3 + 0.3, tJalur - 0.2, { fill: C.red, size: 38, icon: 'crack' });
    P('BANYAK JALUR: TETAP JALAN', tJalur - 0.1, tPelan - 0.2, { icon: 'shield' });
    P('HANYA LEBIH PELAN', tPelan - 0.1, B4 + 0.1, { icon: 'speed' });
    P('TULIS DI KOMENTAR', B4 + 0.3, tInternet - 0.2, { icon: 'comment' });
    P('INTERNET LEMOT PADAHAL SINYAL PENUH?', tInternet - 0.1, END, { size: 36, icon: 'signal' });
  }

  return { draw, over };
}
