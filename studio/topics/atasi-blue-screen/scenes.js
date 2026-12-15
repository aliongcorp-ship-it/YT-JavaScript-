import { createKit } from './kit.js';
import { buildSet } from './set.js';
import { buildHero } from './hero.js';
import { createFx, createHud } from './look.js';
export { createFx, createHud };

export function createScenes({ ctx, W, H, vo, G, ev, hud, assets }) {
  const K = createKit({ ctx, W, H, vo, G, ev, hud, assets });
  const ST = buildSet(K);
  const heroes = vo.chapters.map((_, i) => buildHero(i));
  for (const h of heroes) ST.Z.hook.add(h.root);
  // Slow, deliberate camera shifts between narrative beats, without a cut on a word.
  const cameras = vo.chapters.map((ch, i) => K.rig([
    [ch.start, {look:[0,1.1,0],yaw:-5+i*1.5,pitch:17,dist:17.4,fov:30,blur:.15}],
    ...ch.sentences.slice(1).map((sentence,j) => {
      // A product close-up when discussing the hardware; otherwise move closer
      // to the screen for the useful step, before returning to the full device.
      const hardware = i === 1 && j === 0;
      const close = j === (i === 0 ? 1 : 0);
      const k = hardware
        ? {look:[1.35,.72,.05],yaw:8,pitch:19,dist:10.8}
        : close ? {look:[0,1.43,-.68],yaw:-4,pitch:9,dist:11.6}
        : {look:[0,1.12,0],yaw:j%2 ? -6 : 6,pitch:17,dist:17.1};
      return [sentence.start + .65, {...k,fov:30,blur:.1,ease:K.MOVE.glide}];
    }),
    [ch.end, {look:[0,1.15,0],yaw:3-i,pitch:17,dist:17.0,fov:30,blur:.15,ease:K.MOVE.drift}],
  ]));
  for (const [i, ch] of vo.chapters.entries()) for (const [j, s] of ch.sentences.entries()) {
    // Chapter transitions already have a cue in the audio mixer.
    if (j===0 && i>0) continue;
    K.ev(j === 0 ? 'whoosh' : j === 3 ? 'chime' : 'click', Math.max(0,s.start-.12), {gain:j===0?.3:.22});
  }
  function drawChapter(i,t) {
    ST.zone('hook'); ST.begin();
    const p=ST.props(); p.mount.visible=false; p.router.visible=false; p.broken.visible=false;
    heroes.forEach((h,j)=>{h.root.visible=i===j;});
    let beat=0; vo.chapters[i].sentences.forEach((s,j)=>{if(t>=s.start) beat=j;});
    heroes[i].setStep(beat);
    K.draw3d(ST.root, ST.cam(cameras[i](t)), ST.fx(t));
  }
  const active=t=>{let i=0; for(let j=0;j<vo.chapters.length;j++) if(t>=vo.chapters[j].start) i=j; return i;};
  function draw(t) {
    const i=active(t), c=vo.chapters[i];
    if(i>0 && t<c.start+.4) {
      drawChapter(i-1,t); ctx.save(); ctx.globalAlpha=K.E.inOutCubic(K.prog(t,c.start-.1,c.start+.4)); drawChapter(i,t); ctx.restore();
    } else drawChapter(i,t);
  }
  function overlay(t) {
    const i=active(t), ch=vo.chapters[i];
    for (const s of ch.sentences) {
      const k=K.rise(t,s.start,.25)*K.span(t,s.start,s.end+.1);
      if(k>0) K.pill(s.label,W/2,392,k,{size:42,fill:ch.accent,icon:'search'});
    }
  }
  return {draw,overlay,camera: t=>({z:1+.002*Math.sin(t*.45),x:0,y:0}),K,ST};
}
