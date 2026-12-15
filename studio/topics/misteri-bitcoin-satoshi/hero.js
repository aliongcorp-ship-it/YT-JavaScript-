// Six original 3D tabletop illustrations. These are metaphors, not real wallets or evidence.
import { THREE, box, cyl, quad, ring, mat, tex, lin } from '../../web/engine/pro3d.js';

const metal = (color, rough=.35) => mat({ color: lin(color), metal: .8, rough, env: .65, aniso: .18, coat: .12 });
const paint = (color) => mat({ color: lin(color), metal: .05, rough: .48, env: .2 });
const gold = metal('#dba74b'), bright = metal('#f5ce75'), steel = metal('#607383'), dark = paint('#182b3a'), ink = paint('#101b25'), paper = paint('#dfd6bc');
function part(parent, geometry, material, x, y, z, rx=0, ry=0, rz=0) {
  const o = new THREE.Mesh(geometry, material); o.position.set(x,y,z); o.rotation.set(rx,ry,rz); parent.add(o); return o;
}
function label(text, color='#f7d078') {
  const c = document.createElement('canvas'); c.width=512; c.height=512;
  const g=c.getContext('2d'); g.clearRect(0,0,512,512);
  g.textAlign='center'; g.textBaseline='middle'; g.font='bold 295px sans-serif'; g.fillStyle=color; g.fillText(text,256,270);
  return mat({tex:tex(c),texAlpha:true,rough:.4,env:.15});
}
function btcLabel() {
  // Draw the mark ourselves: the bundled fonts do not contain U+20BF.
  const c=document.createElement('canvas'); c.width=512; c.height=512;
  const g=c.getContext('2d'); g.fillStyle='#f7d078'; g.textAlign='center'; g.textBaseline='middle';
  g.font='bold 300px sans-serif'; g.fillText('B',256,266);
  g.fillRect(212,75,22,365); g.fillRect(267,75,22,365);
  return mat({tex:tex(c),texAlpha:true,rough:.4,env:.15});
}
function coin(g,x,y,z,r=.73) {
  part(g,cyl(r,.16,56),gold,x,y,z);
  part(g,ring(r*.79,r*.85,.082,.09,48),bright,x,y,z);
  part(g,quad(r*1.25,r*1.25),btcLabel(),x,y,z+.091);
  // Reeded edge visible in close-up.
  for(let i=0;i<36;i++) { const a=i*Math.PI*2/36; part(g,box(.025,.09,.165),bright,x+Math.cos(a)*r,y+Math.sin(a)*r,z,0,0,a-Math.PI/2); }
}
function pedestal(g) {
  part(g,box(4.7,.14,2.45),ink,0,.07,0);
  part(g,box(4.55,.045,2.28),steel,0,.16,0);
}
function vault(g) {
  // Boxed safe with raised door, hinge barrels, bolt heads, dial and wheel.
  part(g,box(2.18,2.34,1.05),dark,0,1.37,-.33);
  part(g,box(2.03,2.17,.13),steel,0,1.37,.24);
  part(g,box(1.8,1.94,.08),dark,0,1.37,.325);
  part(g,cyl(.59,.09,48),steel,0,1.35,.41);
  part(g,ring(.45,.51,.05,.065,48),bright,0,1.35,.42);
  part(g,cyl(.21,.13,36),gold,0,1.35,.49);
  for(let i=0;i<6;i++) { let a=i*Math.PI/3; part(g,box(.06,.74,.07),bright,Math.sin(a)*.18,1.35+Math.cos(a)*.18,.51,0,0,-a); }
  for(const x of [-.83,.83]) for(const y of [.52,2.21]) part(g,cyl(.047,.04,12),bright,x,y,.39);
  for(const y of [.75,1.95]) part(g,cyl(.105,.35,20),gold,-1.1,y,.12,Math.PI/2);
}
function blocks(g, variant) {
  for(let i=0;i<4;i++) {
    const x=(i-1.5)*1.03, y=.66+(i%2)*.10;
    part(g,box(.83,.96,.72),i===variant?gold:steel,x,y,0);
    part(g,box(.7,.79,.035),dark,x,y,.38);
    for(let k=0;k<4;k++) part(g,box(.46,.028,.02),k===variant?bright:paper,x,y+.23-k*.14,.405);
    for(const dx of [-.32,.32]) for(const dy of [-.36,.36]) part(g,cyl(.025,.02,10),gold,x+dx,y+dy,.41);
    if(i<3) part(g,box(.24,.075,.12),bright,x+.52,y,.05);
  }
}
function key(g) {
  part(g,box(.08,.64,.08),steel,-.95,.50,.06);
  part(g,ring(.48,.31,-.08,.08,48),gold,-.95,1.28,.12);
  part(g,box(1.95,.16,.18),gold,.25,1.28,.12);
  part(g,box(.15,.38,.18),bright,.92,1.11,.12);
  part(g,box(.14,.26,.18),bright,.62,1.17,.12);
  part(g,cyl(.085,.02,20),steel,-.95,1.28,.22);
}
export function buildHero(index) {
  const g=new THREE.Group(); pedestal(g);
  if(index===0) { vault(g); coin(g,1.66,.88,.5,.64); }
  if(index===1) { blocks(g,0); part(g,box(.08,.66,.08),steel,0,1.37,.48); coin(g,0,1.85,.55,.47); }
  if(index===2) { blocks(g,2); for(let i=0;i<5;i++) part(g,box(.25,.1+i*.16,.18),gold,-1.6+i*.8,.32+(i*.16)/2, .82); }
  if(index===3) { vault(g); part(g,quad(.8,.8),label('?','#f8dfab'),0,1.35,.62); coin(g,1.58,.76,.45,.55); }
  if(index===4) { key(g); coin(g,1.55,.75,.25,.52); }
  if(index===5) { vault(g); coin(g,-1.57,.74,.48,.54); }
  return g;
}
