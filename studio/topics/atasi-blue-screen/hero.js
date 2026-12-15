// Original 3D laptop workstation and removable accessories. UI is illustrative, not a Windows screenshot.
import { THREE, box, cyl, quad, slabParts, mat, tex, lin } from '../../web/engine/pro3d.js';
const paint=(color,rough=.48)=>mat({color:lin(color),rough,metal:.12,env:.32,coat:.12});
const metal=(color)=>mat({color:lin(color),rough:.34,metal:.8,env:.6,aniso:.2});
const caseM=metal('#798b9d'), edge=metal('#bdc8d2'), dark=paint('#16202c'), keys=paint('#26313d'), white=paint('#dce7ef'), black=paint('#111820'), pcb=paint('#17665b'), gold=metal('#cda855'), blue=paint('#5a9fd5');
function part(parent,geom,material,x,y,z,rx=0,ry=0,rz=0){const m=new THREE.Mesh(geom,material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m;}
function slab(parent,w,h,d,r,m,x,y,z,rx=0){const a=slabParts(w,h,d,r,.018,8,3);const g=new THREE.Group();g.add(new THREE.Mesh(a.front,m),new THREE.Mesh(a.back,m),new THREE.Mesh(a.side,m));g.position.set(x,y,z);g.rotation.x=rx;parent.add(g);return g;}
function screenTexture(ch,step){
 const c=document.createElement('canvas'); c.width=960;c.height=600; const g=c.getContext('2d');
 const screens=[
  [[':(', 'Perangkat perlu dimulai ulang', 'STOP CODE: MEMORY_MANAGEMENT'],[':(', 'Terjadi masalah pada perangkat', 'CATAT KODE YANG MUNCUL'],['STOP CODE', 'MEMORY_MANAGEMENT', 'Contoh kode, bukan diagnosis'],['PEMERIKSAAN', 'Mulai dari langkah yang aman', 'Jangan langsung reset']],
  [['STOP CODE', 'Windows berhenti sementara', 'Ada masalah yang perlu diperiksa'],['PERANGKAT & DRIVER','Banyak kemungkinan penyebab','Jangan langsung menyimpulkan'],['PERUBAHAN TERAKHIR','Perangkat · Driver · Aplikasi','Apa yang baru dipasang?'],['CATAT GEJALA','Kode · Waktu · Perubahan','Bantu proses diagnosis']],
  [['CADANGKAN FILE','Simpan salinan file penting','Ke media lain atau cloud'],['LEPAS PERANGKAT','Matikan komputer dahulu','Lepaskan perangkat eksternal baru'],['PEMBARUAN','Windows Update dan driver','Gunakan sumber resmi'],['PENYIMPANAN','Periksa ruang yang tersedia','Jangan hapus file sistem acak']],
  [['PEMULIHAN WINDOWS','Opsi lanjutan','Troubleshoot'],['STARTUP SETTINGS','4  Enable Safe Mode','Restart lalu pilih Safe Mode'],['SAFE MODE','Mode dengan driver dasar','Untuk membantu diagnosis'],['KUNCI PEMULIHAN','BitLocker recovery key','Simpan di tempat aman']],
  [['UNINSTALL UPDATES','Hapus pembaruan terbaru','Jika masalah dimulai setelah update'],['SYSTEM RESTORE','Pilih titik pemulihan','Jika titik pemulihan tersedia'],['PERIKSA KONSEKUENSI','Aplikasi dan driver bisa berubah','Baca sebelum melanjutkan'],['JANGAN ASAL RESET','Beberapa pilihan menghapus data','Cadangkan data lebih dulu']],
  [['BUTUH BANTUAN?','Hubungi teknisi terpercaya','Jika masalah terus berulang'],['BAWA CATATAN','Kode · Waktu · Perubahan','Jangan bagikan informasi pribadi'],['CADANGAN BERKALA','Lindungi file dan kunci pemulihan','Simpan di lokasi yang aman'],['SUDAH PERNAH?','Apa gejala yang kamu temui?','Tulis di komentar']]
 ];
 const [a,b,d]=screens[ch][step], error=ch===0&&step<2;
 g.fillStyle=error?'#0756a3':'#122c46';g.fillRect(0,0,960,600);
 if(!error){g.fillStyle='#1f4966';g.fillRect(0,0,960,60);g.fillStyle='#69bfe8';g.fillRect(45,24,13,13);g.fillStyle='#c9e8f3';g.font='600 22px Inter';g.fillText('PANDUAN PEMERIKSAAN',76,41);}
 g.fillStyle='#f2f8fc';g.font=error?'400 105px Inter':'700 50px Inter';g.fillText(a,65,error?165:173);
 g.font='500 30px Inter';g.fillText(b,65,error?255:269);
 g.fillStyle='#b9d4e5';g.font='500 23px Inter';g.fillText(d,65,error?474:360);
 if(!error){g.fillStyle='#398bb8';g.fillRect(65,430,410,64);g.fillStyle='#fff';g.font='600 24px Inter';g.fillText('LANGKAH BERIKUTNYA',88,470);}
 return mat({tex:tex(c),rough:.46,env:.14});
}
function laptop(root,ch){
 // Base: three-piece rounded chassis, dark keyboard deck and individual keys.
 slab(root,3.05,1.88,.19,.10,caseM,0,.25,.06,-Math.PI/2);
 part(root,box(2.9,.025,1.65),dark,0,.355,.06);
 for(let row=0;row<4;row++) for(let col=0;col<11;col++){
   const x=(col-5)*.232,z=-.50+row*.19;
   slab(root,.208,.145,.035,.025,keys,x,.387,z,-Math.PI/2);
   // Fine legends, not random text: a consistent small centered mark.
   part(root,box(.044,.006,.012),white,x-.033,.409,z-.022);
 }
 slab(root,1.05,.49,.012,.045,caseM,0,.374,.68,-Math.PI/2);
 // Continuous hinge barrel with two supports.
 const hinge=part(root,cyl(.075,2.45,24),edge,0,.40,-.76,0,Math.PI/2);
 for(const x of [-1.19,1.19]) part(root,box(.17,.14,.24),caseM,x,.39,-.76);
 // Lid with bevel, screen glass, bezel, webcam and bottom label.
 slab(root,3.0,1.92,.14,.10,caseM,0,1.37,-.78);
 slab(root,2.84,1.77,.024,.06,black,0,1.37,-.695);
 const screen=part(root,quad(2.64,1.56),screenTexture(ch,0),0,1.38,-.678);
 part(root,cyl(.025,.014,16),black,0,2.205,-.66);
 part(root,cyl(.009,.016,12),blue,0,2.205,-.65);
 part(root,box(.32,.012,.012),edge,0,.49,-.66);
 // Vent slots, power light and ports are geometry, not a flat silhouette.
 for(let i=0;i<12;i++) part(root,box(.09,.012,.028),black,-1.1+i*.20,.355,.91);
 part(root,box(.13,.035,.20),black,1.527,.26,.38);
 part(root,box(.09,.025,.14),edge,1.535,.26,-.06);
 part(root,cyl(.018,.014,12),blue,1.05,.38,.90,Math.PI/2);
 return {screen, materials:Array.from({length:4},(_,i)=>screenTexture(ch,i))};
}
function usb(root){
 slab(root,.34,.75,.16,.06,paint('#2e788d'),1.87,.57,.10);
 part(root,box(.21,.17,.09),edge,1.87,.98,.10);
 for(let j=0;j<2;j++) part(root,box(.035,.06,.015),black,1.82+j*.10,.99,.16);
 part(root,box(.22,.035,.02),white,1.87,.60,.19);
}
function ram(root){
 const x=1.78;part(root,box(.32,.07,.22),dark,x,.20,.15);
 part(root,box(.72,.36,.10),pcb,x,.43,.15);
 for(let i=0;i<4;i++)part(root,box(.12,.17,.025),black,x-.25+i*.17,.46,.215);
 for(let i=0;i<9;i++)part(root,box(.035,.07,.015),gold,x-.29+i*.072,.27,.215);
 part(root,box(.42,.03,.015),white,x,.58,.216);
}
function drive(root){
 slab(root,.75,.95,.18,.08,dark,1.83,.67,.12);
 slab(root,.62,.80,.025,.06,caseM,1.83,.67,.225);
 for(let i=0;i<4;i++)part(root,box(.42,.018,.015),edge,1.83,.88-i*.075,.246);
 part(root,cyl(.028,.015,12),blue,1.83,.39,.248);
}
export function buildHero(index){
 const root=new THREE.Group();
 slab(root,4.65,2.60,.13,.12,paint('#273746'),0,.07,0,-Math.PI/2);
 slab(root,4.48,2.44,.025,.10,paint('#8b9eaa'),0,.15,0,-Math.PI/2);
 const model=laptop(root,index);
 if(index===1) ram(root); else if(index===2||index===5) drive(root); else usb(root);
 return {root,setStep(i){model.screen.material=model.materials[Math.max(0,Math.min(3,i))];}};
}
