// Twelve separately composed 3D scenes for SSD vs HDD. These are explanatory models, not product replicas.
import {THREE, box, cyl, ring, quad, slabParts, mat, tex, lin} from '../../web/engine/pro3d.js';
const M=(color,metal=0,rough=.48)=>mat({color:lin(color),metal,rough,env:metal?.65:.22,coat:.12,aniso:metal?.16:0});
const steel=M('#a6bbc6',.8,.33), charcoal=M('#263947',.45), black=M('#111e2b'), gold=M('#d8ae5c',.8), green=M('#246f69'), chip=M('#182a33'), white=M('#dde9e8'), red=M('#e48672'), blue=M('#6dbad3'), brass=M('#997746',.8);
const mesh=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o;};
function add(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=mesh(g,m,x,y,z,rx,ry,rz);p.add(o);return o;}
function rounded(p,w,h,d,r,m,x,y,z,rx=0,ry=0,rz=0){const s=slabParts(w,h,d,r,.025,8,3),o=new THREE.Group();o.add(mesh(s.front,m),mesh(s.back,m),mesh(s.side,m));o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o;}
function plateText(text,sub='',color='#e6f3f3'){
 const c=document.createElement('canvas');c.width=768;c.height=256;const g=c.getContext('2d');g.clearRect(0,0,768,256);
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.font='800 100px Inter';g.fillText(text,384,sub?91:135,700);
 if(sub){g.fillStyle='#aec7d0';g.font='600 38px Inter';g.fillText(sub,384,190,700);}
 return mat({tex:tex(c),texAlpha:true,rough:.5,env:.1});
}
function label(p,text,sub,x,y,z,w=1.3,h=.46){add(p,quad(w,h),plateText(text,sub),x,y,z);}
function ground(p,index){
 // Different materials and back panels establish six visual environments rather than a copied desk.
 const cols=['#243c50','#4b302d','#173d47','#353456','#314942','#4c4036']; const color=cols[Math.floor(index/2)];
 const floor=M(index%2?'#172c36':'#283c49',.1,.6), back=M(color,.05,.72);
 rounded(p,5.25,2.55,.16,.12,floor,0,.08,0,-Math.PI/2);
 add(p,box(7.4,3.55,.08),back,0,2.2,-1.76);
 for(let j=0;j<5;j++) add(p,box(.015,3.2,.015),M('#6e8791',.1,.7),-3+j*1.5,2.3,-1.70);
 // Small, unobtrusive engraved stage index, not an on-screen chapter counter.
}
function screw(p,x,y,z,r=.045){add(p,cyl(r,.026,14),steel,x,y,z);add(p,box(r*1.1,.009,.012),black,x,y,z+.02);}
function hardDrive(scale=1){
 const g=new THREE.Group();g.scale.setScalar(scale);
 rounded(g,1.65,2.14,.21,.10,steel,0,1.20,0);
 rounded(g,1.47,1.96,.055,.07,charcoal,0,1.20,.13);
 // Disc floats a hair above the dark chassis; raised hub and etched concentric tracks.
 const platter=new THREE.Group();platter.position.set(-.10,1.40,.19);g.add(platter);
 add(platter,cyl(.67,.055,64),steel);for(const r of [.28,.38,.48,.58]) add(platter,ring(r,r+.009,.031,.034,64),white);
 add(platter,cyl(.15,.08,32),charcoal,0,0,.045);add(platter,cyl(.07,.085,24),gold,0,0,.085);
 for(let i=0;i<6;i++){const a=i*Math.PI/3;screw(platter,.105*Math.cos(a),.105*Math.sin(a),.095,.015);}
 // Actuator pivot, arm, read head and a visible circuit assembly.
 add(g,cyl(.19,.09,32),brass,.50,.52,.25);
 add(g,box(.09,.94,.045),gold,.28,.86,.30,0,0,.50);
 add(g,box(.13,.17,.06),steel,.08,1.26,.31,0,0,.50);
 add(g,box(.35,.22,.06),green,-.35,.33,.20);for(let i=0;i<4;i++)add(g,box(.04,.11,.02),gold,-.47+i*.08,.33,.24);
 for(const x of [-.70,.70])for(const y of [.30,2.10])screw(g,x,y,.19,.035);
 return {root:g,update:t=>{platter.rotation.z=t*.7;}};
}
function ssdBoard(scale=1){
 const g=new THREE.Group();g.scale.setScalar(scale);
 rounded(g,2.45,.78,.09,.045,green,0,.65,0);
 for(let i=0;i<4;i++){
  const x=-.78+i*.43;rounded(g,.34,.43,.045,.025,chip,x,.67,.075);
  for(const dy of [-.16,.16])for(let j=0;j<5;j++)add(g,box(.018,.045,.012),steel,x-.12+j*.06,.67+dy,.106);
 }
 rounded(g,.34,.35,.05,.022,black,1.0,.67,.08);
 for(let i=0;i<9;i++)add(g,box(.18,.035,.02),gold,-1.16,.39+i*.06,.064);
 for(let i=0;i<10;i++) add(g,box(.12,.01,.012),gold,-.91+i*.20,.96,.057);
 for(const x of [-1.16,1.16]) screw(g,x,.93,.06,.023);
 return g;
}
function sataDrive(){
 const g=new THREE.Group();rounded(g,1.7,1.40,.21,.10,charcoal,0,.9,0);rounded(g,1.5,1.18,.035,.08,steel,0,.9,.125);
 label(g,'SSD','SATA 2.5 INCI',0,1.0,.15,1.10,.56);
 for(const x of [-.68,.68])for(const y of [.38,1.42])screw(g,x,y,.15,.027);
 return g;
}
function laptop(){
 const g=new THREE.Group();rounded(g,2.6,1.48,.15,.10,steel,0,.24,.2,-Math.PI/2);add(g,box(2.43,.025,1.30),black,0,.33,.2);
 for(let row=0;row<3;row++)for(let i=0;i<10;i++)rounded(g,.19,.12,.025,.02,charcoal,(i-4.5)*.22,.36,-.25+row*.16,-Math.PI/2);
 rounded(g,.8,.34,.02,.04,steel,0,.35,.68,-Math.PI/2);
 rounded(g,2.55,1.55,.12,.09,steel,0,1.19,-.55);add(g,box(2.34,1.34,.02),black,0,1.19,-.47);
 add(g,quad(2.18,1.18),mat({color:lin('#255270'),rough:.3,env:.2}),0,1.19,-.45);
 label(g,'MULAI','MEMUAT SISTEM',0,1.25,-.43,1.55,.48);add(g,cyl(.018,.02,12),black,0,1.91,-.43);
 return g;
}
function chipStack(){
 const g=new THREE.Group();
 rounded(g,2.25,.22,1.35,.08,green,0,.22,0);
 for(let i=0;i<5;i++){
   rounded(g,1.52,.18,.86,.04,i%2?charcoal:chip,0,.42+i*.22,0);
   for(let n=0;n<6;n++) add(g,box(.14,.035,.12),gold,-.62+n*.25,.40+i*.22,.46);
 }
 label(g,'NAND','LAPISAN MEMORI',0,1.65,.25,1.75,.48);return g;
}
function motherboard(){
 const g=new THREE.Group();rounded(g,3.5,1.75,.12,.09,green,0,1.05,-.12);
 for(let i=0;i<6;i++)add(g,box(2.95,.013,.015),gold,0,.35+i*.28,-.04);
 for(let i=0;i<6;i++)add(g,box(.013,1.4,.015),gold,-1.3+i*.52,1.05,-.035);
 rounded(g,1.10,.70,.08,.05,chip,-.9,1.35,.02);
 for(let i=0;i<4;i++)rounded(g,.45,.18,.06,.02,charcoal,.9,.48+i*.25,.03);
 add(g,box(.24,.72,.11),black,-.76,1.18,.11);for(let i=0;i<9;i++)add(g,box(.035,.04,.02),gold,-.76,.94+i*.06,.18);
 const b=ssdBoard(.72);b.position.set(.18,.72,.22);g.add(b);screw(g,1.05,1.18,.32,.04);return g;
}
function addArrow(g,x,y,z){
 add(g,box(.85,.12,.10),blue,x,y,z);add(g,box(.38,.12,.10),blue,x+.39,y+.11,z,0,0,-.65);add(g,box(.38,.12,.10),blue,x+.39,y-.11,z,0,0,.65);
}
function tower(){
 const g=new THREE.Group();rounded(g,1.66,2.4,.9,.10,charcoal,0,1.36,-.1);rounded(g,1.43,2.18,.06,.08,black,0,1.36,.39);
 for(let i=0;i<7;i++)add(g,box(1.05,.025,.02),steel,0,1.98-i*.095,.43);
 add(g,cyl(.15,.04,32),blue,0,.63,.44);add(g,cyl(.07,.05,24),black,0,.63,.47);
 for(let i=0;i<2;i++)add(g,box(.22,.05,.025),steel,-.25+i*.5,.88,.43);
 return g;
}
export function makeScene(i){
 const root=new THREE.Group();ground(root,i);let animated=[];
 function hdd(x,y,z,sc=1,ry=0){const h=hardDrive(sc);h.root.position.set(x,y,z);h.root.rotation.y=ry;root.add(h.root);animated.push(h.update);return h.root;}
 function ssd(x,y,z,sc=1,rz=0){
  const b=ssdBoard(sc);b.position.set(x,y,z);b.rotation.z=rz;root.add(b);
  // Rotate before measuring: a tilted PCB must not sink into the display base.
  root.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(b);
  if(bounds.min.y<.20) b.position.y+=.20-bounds.min.y;
  return b;
 }
 if(i===0){hdd(-1.25,0,0,.83,.1);ssd(1.17,.32,0,.85,.32);label(root,'HDD','PIRINGAN',-1.25,2.38,.45,1.25,.42);label(root,'SSD','CHIP',1.27,2.38,.45,1.25,.42);}
 if(i===1){const l=laptop();l.position.set(-.8,0,.04);root.add(l);ssd(1.6,.24,.55,.65,.55);label(root,'AKSES DATA','DUA TEKNOLOGI',.6,2.55,.25,2.1,.48);}
 if(i===2){hdd(0,.02,0,1.13,-.08);label(root,'HDD','PIRINGAN MAGNETIS',0,2.78,.4,2.45,.45);}
 if(i===3){hdd(-.8,.02,0,1.15,.13);label(root,'LENGAN','CARI POSISI DATA',1.25,2.25,.42,1.50,.5);}
 if(i===4){ssd(0,.28,.1,1.32,.22);label(root,'SSD','CHIP + CONTROLLER',0,2.15,.20,2.6,.55);}
 if(i===5){const s=chipStack();s.position.set(-.45,0,.05);root.add(s);add(root,box(.045,1.15,.06),steel,1.5,.84,.18);for(let j=0;j<3;j++){add(root,box(.28,.28,.18),blue,1.5,.5+j*.48,.3);}label(root,'AKSES','ELEKTRONIK',1.48,2.12,.32,1.25,.46);}
 if(i===6){const s=sataDrive();s.position.x=-1.25;root.add(s);ssd(1.25,.25,.12,.70,.72);label(root,'2.5 INCI','SATA',-1.22,2.12,.3,1.4,.4);label(root,'M.2','BENTUK FISIK',1.25,2.12,.3,1.4,.4);}
 if(i===7){const m=motherboard();root.add(m);label(root,'CEK SLOT','SATA ATAU NVMe',0,2.53,.45,2.5,.48);}
 if(i===8){hdd(-1.2,0,0,.8,.05);ssd(1.25,.3,.1,.75,.35);label(root,'GUNCANGAN','SSD TANPA MEKANIK',.0,2.55,.45,2.7,.45);}
 if(i===9){const a=sataDrive();a.position.x=-1.3;root.add(a);const b=sataDrive();b.position.x=1.3;root.add(b);addArrow(root,0,1.12,.42);label(root,'CADANGAN','SALIN KE TEMPAT LAIN',0,2.38,.48,2.8,.45);}
 if(i===10){const t=tower();t.position.x=-1.15;root.add(t);ssd(1.15,.92,.3,.65,.1);hdd(1.14,0,.05,.55,.05);label(root,'SSD + HDD','JIKA DIDUKUNG',.20,2.65,.45,2.1,.48);}
 if(i===11){for(const x of [-1.35,1.35])add(root,box(.08,1.65,.08),steel,x,.98,-.08);for(let j=0;j<3;j++){const col=[green,charcoal,brass][j];rounded(root,3.25,.48,.12,.06,col,0,.58+j*.58,0);label(root,['CEK SLOT','CADANGKAN','PILIH KAPASITAS'][j],'',0,.58+j*.58,.09,2.8,.33);}label(root,'SEBELUM UPGRADE','',0,2.55,.2,2.6,.42);}
 return {root,update(t){animated.forEach(f=>f(t));}};
}
