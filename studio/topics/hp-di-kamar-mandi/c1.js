export function c1(K, ST) {
  const { draw3d, rig, CH } = K;
  const ch = CH.c1;
  const o = globalThis.__opt || {};
  const cams = {
    wide: rig([[0, { look: [2.4, 3.6, -1], yaw: -16, pitch: 9, dist: 30, fov: 30, blur: 30, focus: [1.9, 0.1, 0.6] }], [10, { look: [2.4, 3.6, -1], yaw: -10, pitch: 9, dist: 28, fov: 30, blur: 30, focus: [1.9, 0.1, 0.6] }]], { flow: true }),
    mid: rig([[0, { look: [1.9, 0.5, 0.2], yaw: -24, pitch: 20, dist: 14, fov: 30, blur: 70, focus: [1.9, 0.1, 0.6] }], [10, { look: [1.9, 0.5, 0.2], yaw: -8, pitch: 18, dist: 12, fov: 30, blur: 80, focus: [1.9, 0.1, 0.6] }]], { flow: true }),
    macro: rig([[0, { look: [1.9, 0.2, 0.6], yaw: 20, pitch: 30, dist: 6, fov: 30, blur: 150, focus: [1.9, 0.1, 0.6] }], [10, { look: [1.9, 0.2, 0.6], yaw: 30, pitch: 28, dist: 5.5, fov: 30, blur: 150, focus: [1.9, 0.1, 0.6] }]], { flow: true }),
    hall: rig([[0, { look: [-11.5, 1.2, -1.6], yaw: -62, pitch: 16, dist: 15, fov: 30, blur: 60, focus: [-12, 0.1, -2.2] }], [10, { look: [-11.5, 1.2, -1.6], yaw: -55, pitch: 16, dist: 14, fov: 30, blur: 60, focus: [-12, 0.1, -2.2] }]], { flow: true }),
  };
  function draw(t) {
    const hall = o.cam === 'hall';
    ST.begin({ phone: true, zone: hall ? 'hall' : 'bath' });
    if (hall) ST.lie(ST.M, -12, -2.2, 0.2);
    else ST.lie(ST.M, 1.9, 0.6, 0.25);
    ST.screen(ST.M, 'vid', (g, w, h) => {
      g.fillStyle = '#0b1f24';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#ff7a45';
      g.fillRect(40, 300, w - 80, 180);
    });
    if (o.hide) for (const m of ST.env.children) { if (!m.isMesh) continue; const mt = m.material; const k = mt.floor ? 'floor' : mt.unlit ? 'unlit' : mt.alpha < 1 ? (mt.coat > 0 ? 'drops' : 'glass') : 'opaque'; if (o.hide.includes(k)) m.visible = false; }
    if (o.log) process.stderr.write(ST.env.children.map((m) => (m.isMesh ? (m.material.alpha < 1 ? (m.material.unlit ? 'fog' : m.material.coat > 0 ? 'drops' : 'glass') : m.material.floor ? 'floor' : 'opaque') : 'group') + (m.visible ? '' : '(hidden)')).join(' ') + '\n');
    if (o.rim) K.r3d.rim.dir = o.rim;
    const f = ST.fx(t, { steam: o.steam ?? 1, spray: o.spray ?? 1 });
    if (o.nosprites) f.sprites = [];
    if (o.novol) f.vol = null;
    if (o.nofog) f.fog = null;
    if (o.nospots) f.spots = null;
    if (o.noshadow) { for (const m of ST.M.children) m.userData.noShadow = true; }
    draw3d(ST.root, cams[o.cam || 'mid'](t), { ...f, sm: { center: [2, 2, 0], half: 18 } });
  }
  return { draw, over() {} };
}
