// Chapter 4 — why the internet slows down. The network board shows the cables between the countries
// of the region. One cable is cut: the packets stop there. The traffic is moved to other cables,
// which turn amber and crowded. Two cards tell what the user feels: sites abroad are slow, local
// ones are normal. Then the case of 2 October 2026: the Philippines–Singapore segment, the capacity
// that was lost, and the detour.
import { card } from './set.js';

export function c4(K, ST) {
  const { W, C, CH, s0, wt, prog, E, rise, span, rig, draw3d, pill, MOVE } = K;
  const ch = CH.c4;
  const acc = ch.accent;
  const B2 = s0('c4s2') - 0.35;
  const B3 = s0('c4s3') - 0.35;
  const B4 = s0('c4s4') - 0.35;
  const END = ch.end + 0.5;
  const tPutus = wt('c4s1', 'putus');
  const tMati = wt('c4s1', 'mati');
  const tPindah = wt('c4s1', 'memindahkan');
  const tPanjang = wt('c4s2', 'panjang');
  const tSibuk = wt('c4s2', 'sibuk');
  const tData = wt('c4s2', 'data');
  const tLuar = wt('c4s3', 'luar');
  const tLokal = wt('c4s3', 'lokal');
  const tTanggal = wt('c4s4', '2 Oktober 2026');
  const tSegmen = wt('c4s4', 'segmen');
  const tPutus2 = wt('c4s4', 'putus');
  const t300 = wt('c4s4', '300 Gbps');
  const tPindah2 = wt('c4s4', 'memindahkan');
  const RED = '#ff6b5e';
  const GREEN = '#7fd1a8';
  const NOTE = '#22344a';
  const NOTE_RED = '#b0483a';
  const NOTE_AMBER = '#9a6a1e';

  K.ev('whoosh', 0.15, { gain: 0.5 });
  K.ev('error', tPutus, { gain: 0.45 });
  K.ev('whoosh', tPindah - 0.1, { gain: 0.4 });
  K.ev('whoosh', B2 + 0.05, { gain: 0.4 });
  K.ev('whoosh', B3 + 0.05, { gain: 0.5 });
  K.ev('pop', tLuar - 0.1, { gain: 0.4 });
  K.ev('error', tLuar + 0.3, { gain: 0.3 });
  K.ev('pop', tLokal - 0.1, { gain: 0.4 });
  K.ev('chime', tLokal + 0.3, { gain: 0.35 });
  K.ev('whoosh', B4 + 0.05, { gain: 0.5 });
  K.ev('tick', tTanggal, { gain: 0.4 });
  K.ev('error', tPutus2, { gain: 0.4 });
  K.ev('pop', t300 - 0.1, { gain: 0.4 });
  K.ev('whoosh', tPindah2 - 0.1, { gain: 0.4 });

  // ---------------------------------------------------------------- cameras
  const cam = rig([
    [0, { look: [0, 1.3, -0.3], yaw: 3, pitch: 6, dist: 12.2, fov: 30, blur: 0 }],
    [tLuar - 1.3, { look: [0, 1.3, -0.3], yaw: -1, pitch: 6, dist: 11.9, fov: 30, blur: 0, ease: MOVE.drift }],
    // the two cards in front of the board
    [tLuar - 0.1, { look: [0, 1.08, 0.1], yaw: 0, pitch: 9, dist: 12.6, fov: 30, blur: 0, ease: MOVE.glide }],
    [B4 - 0.3, { look: [0, 1.08, 0.1], yaw: 2, pitch: 9, dist: 12.4, fov: 30, blur: 0, ease: MOVE.drift }],
    // the cut segment
    [tSegmen + 0.2, { look: [0, 1.3, -0.3], yaw: -2, pitch: 6, dist: 11.8, fov: 30, blur: 0, ease: MOVE.glide }],
    // the capacity that was lost
    [t300 + 0.2, { look: [0, 1.12, 0.05], yaw: 1, pitch: 8, dist: 12.4, fov: 30, blur: 0, ease: MOVE.glide }],
    [END, { look: [0, 1.12, 0.05], yaw: 3, pitch: 8, dist: 12.2, fov: 30, blur: 0, ease: MOVE.drift }],
  ]);

  function draw(t) {
    ST.zone('trap');
    ST.begin();
    const p = ST.props();
    // ---- the map: one cable is cut, the others take the traffic
    const cut = E.outCubic(prog(t, tPutus, tPutus + 0.4));
    const busy = E.inOutCubic(prog(t, tPindah, tPindah + 1.4));
    const focus = E.outCubic(prog(t, tSegmen, tSegmen + 0.5));
    let note = 'Semua jalur normal';
    let noteColor = NOTE;
    if (t >= tPindah2) {
      note = '300 Gbps dialihkan ke kabel lain';
      noteColor = NOTE_AMBER;
    } else if (t >= B4) {
      note = 'Filipina–Singapura putus · 2 Okt 2026';
      noteColor = NOTE_RED;
    } else if (t >= B3) note = 'Luar negeri lambat · lokal normal';
    else if (t >= B2) {
      note = 'Jalur cadangan lebih panjang & padat';
      noteColor = NOTE_AMBER;
    } else if (t >= tPindah) {
      note = 'Jalur dialihkan ke kabel lain';
      noteColor = NOTE_AMBER;
    } else if (t >= tPutus) {
      note = 'Satu kabel putus';
      noteColor = NOTE_RED;
    }
    // the two cards stand in front of the bottom of the board: the line there would be cut by them
    if (t >= tLuar - 0.1 && t < B4) note = '';
    ST.ui(p.board, ST.drawBoard, { t, cut, busy, flow: 1, focus, note, noteColor });
    // ---- what the user feels
    card(K, p.cards[0], t, tLuar - 0.1, B4, { pos: [-0.85, 0, 1.3], yaw: 0.1, hex: RED, lit: tLuar + 0.3 });
    card(K, p.cards[1], t, tLokal - 0.1, B4, { pos: [0.85, 0, 1.3], yaw: -0.1, hex: GREEN, lit: tLokal + 0.3 });
    // ---- the capacity that was lost
    card(K, p.cards[2], t, t300 - 0.1, END, { pos: [0, 0, 1.3], yaw: 0, hex: RED, lit: t300 + 0.3 });
    draw3d(ST.root, ST.cam(cam(t)), ST.fx(t));
  }

  function over(t) {
    const P = (str, a, b, o = {}) => pill(str, W / 2, 392, rise(t, a) * span(t, a, b), { size: 44, fill: acc, ...o });
    P('SATU KABEL PUTUS', 0.5, tMati - 0.2, { fill: C.red, icon: 'crack' });
    P('INTERNET TIDAK LANGSUNG MATI', tMati - 0.1, tPindah - 0.2, { size: 40, icon: 'shield' });
    P('LALU LINTAS DIPINDAH KE KABEL LAIN', tPindah - 0.1, B2 + 0.1, { size: 38, icon: 'switch' });
    P('JALUR CADANGAN LEBIH PANJANG', B2 + 0.3, tSibuk - 0.2, { size: 40, icon: 'loop' });
    P('DAN SUDAH SIBUK', tSibuk - 0.1, tData - 0.2, { icon: 'speed' });
    P('DATA HARUS BERDESAKAN', tData - 0.1, B3 + 0.1, { icon: 'grid' });
    P('SERVER LUAR NEGERI: LAMBAT', B3 + 0.3, tLokal - 0.2, { fill: C.red, size: 40, icon: 'cloud' });
    P('SERVER LOKAL: NORMAL', tLokal - 0.1, B4 + 0.1, { fill: C.green, icon: 'check' });
    P('2 OKTOBER 2026', B4 + 0.3, tPutus2 - 0.2, { icon: 'calendar' });
    P('SEGMEN FILIPINA–SINGAPURA PUTUS', tPutus2 - 0.1, t300 - 0.2, { fill: C.red, size: 38, icon: 'crack' });
    P('±300 Gbps HILANG', t300 - 0.1, tPindah2 - 0.2, { fill: C.red, icon: 'bang' });
    P('LALU LINTAS DIALIHKAN', tPindah2 - 0.1, END, { icon: 'switch' });
  }

  return { draw, over };
}
