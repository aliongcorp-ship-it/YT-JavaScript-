import {createKit} from './kit.js';
import {makeScene} from './world.js';
import {createFx,createHud} from './look.js';
export {createFx,createHud};

export function createScenes({ctx,W,H,vo,G,ev,hud,assets}){
 const K=createKit({ctx,W,H,vo,G,ev,hud,assets});
 const worlds=Array.from({length:12},(_,i)=>makeScene(i));
 // Every chapter contains two independently modelled compositions. The second
 // scene starts with the third sentence, and the change is a picture dissolve.
 const starts=vo.chapters.flatMap(c=>[c.start,c.sentences[2].start-.12]);
 const cameras=starts.map((start,i)=>{
  const end=starts[i+1]??vo.total;
  const opts=[
   {look:[0,1.25,0],yaw:-5,pitch:12,dist:17.8}, {look:[0,1.2,0],yaw:11,pitch:19,dist:17.4},
   {look:[0,1.4,0],yaw:-8,pitch:9,dist:14.8}, {look:[0,1.4,0],yaw:12,pitch:13,dist:16.0},
   {look:[0,1.1,0],yaw:-10,pitch:16,dist:15.8}, {look:[0,1.05,0],yaw:9,pitch:20,dist:16.4},
   {look:[0,1.05,0],yaw:-7,pitch:13,dist:16.8}, {look:[0,1.1,0],yaw:8,pitch:12,dist:16.4},
   {look:[0,1.2,0],yaw:-9,pitch:16,dist:17.6}, {look:[0,1.1,0],yaw:9,pitch:12,dist:17.1},
   {look:[0,1.2,0],yaw:-8,pitch:13,dist:17.4}, {look:[0,1.22,0],yaw:4,pitch:10,dist:16.5},
  ];
  const a=opts[i], b={...a,yaw:a.yaw+5,dist:a.dist-.45,ease:K.MOVE.drift};
  return K.rig([[start,{...a,fov:30,blur:.1}],[end,{...b,fov:30,blur:.1}]]);
 });
 K.r3d.lights({key:{dir:[-.45,.75,.48],col:[.48,.46,.42]},fill:{dir:[.7,.3,.64],col:[.23,.28,.35]},rim:{dir:[-.1,.35,-.93],col:[.35,.43,.50]},sky:[.18,.2,.23],gnd:[.08,.08,.08]});
 K.r3d.softboxes=[{n:[0,-1,0],c:[0,60,12],a:[1,0,0],b:[0,0,1],ha:30,hb:26,col:[.52,.51,.48]}, {n:[1,0,0],c:[-62,22,8],a:[0,1,0],b:[0,0,1],ha:12,hb:22,col:[.62,.56,.48]}];
 K.r3d.rimK=.5;
 starts.forEach((s,i)=>{ if(i===0||i%2===1) K.ev(i===0?'whoosh':'click',Math.max(0,s-.08),{gain:.25}); });
 const active=t=>{let i=0;for(let j=0;j<starts.length;j++)if(t>=starts[j])i=j;return i;};
 function shot(i,t){worlds[i].update(t);K.draw3d(worlds[i].root,cameras[i](t),{shadow:.55,ao:.65,sm:{center:[0,1,0],half:10}});}
 function draw(t){const i=active(t), start=starts[i];if(i>0&&t<start+.5){shot(i-1,t);ctx.save();ctx.globalAlpha=K.E.inOutCubic(K.prog(t,start,start+.5));shot(i,t);ctx.restore();}else shot(i,t);}
 function overlay(t){for(const ch of vo.chapters){if(t<ch.start||t>=ch.end)continue;for(const s of ch.sentences){const k=K.rise(t,s.start,.25)*K.span(t,s.start,s.end+.08);if(k>0)K.pill(s.label,W/2,392,k,{size:42,fill:ch.accent});}}}
 return {draw,overlay,camera:t=>({z:1+.002*Math.sin(t*.35),x:0,y:0}),K};
}
