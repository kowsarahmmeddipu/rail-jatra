let _sayTmr=0;
const $=id=>document.getElementById(id), bn=n=>n.toLocaleString('bn-BD',{useGrouping:false}), say=t=>{const el=$('m');if(!el)return;el.textContent=t;el.classList.toggle('show',!!t);clearTimeout(_sayTmr);if(t)_sayTmr=setTimeout(()=>{el.classList.remove('show')},4500)};

/* Data-driven route, station, train & zone definitions loaded from data/*.json */
const {STN, TRAINS, RK, ALL_STN, RB, TOD_INFO, ZN, LOCOS, STN_SIDE} = window.HYDRATED_RAIL_DATA;
let pick=2, SPH=6, rev=false, apply=()=>{};
const isDblKm=km=>km<=33.2||(km>=204.0&&km<=218.5);
const sideOf=code=>((STN_SIDE&&STN_SIDE[code])||1)*(rev?-1:1);
const dblSideOf=()=>rev?1:-1;
const isIsland=(code,s)=>code!=='ka'&&isDblKm(RK[code]||0)&&s===dblSideOf();
function route(i,isRev=rev){
 const a=TRAINS[i].s.split(' '), c0=a.filter((x,k)=>!(k%2)), t0=a.filter((x,k)=>k%2), min=s=>s.split(':').reduce((h,m)=>h*60+ +m,0);
 const run0=t0.map((s,k)=>k?(min(s)-min(t0[k-1])+1440)%1440:0);
 const c=isRev?c0.slice().reverse():c0;
 const t=isRev?t0.slice().reverse():t0;
 const run=isRev?[0].concat(run0.slice(1).reverse()):run0;
 return {codes:c, dep:min(t[0]), names:c.map(k=>STN[k][0]), en:c.map(k=>STN[k][1]), END:c.length-1,
  times:t.map(s=>s.replace(/^\d+/,h=>h%12||12).replace(/\d/g,x=>'০১২৩৪৫৬৭৮৯'[x])),
  run,
  JAMUNA:c.findIndex(k=>isRev?RK[k]<120:RK[k]>120)};
}
const TOD_SVG={
 day:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>`,
 rise:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v3M5.6 8.6l2.1 2.1M18.4 8.6l-2.1 2.1M3 17h18M7 17a5 5 0 0 1 10 0"/></svg>`,
 night:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8Z"/></svg>`
};
/* TOD_INFO is now loaded from data/trains.json */
function showTrain(){
 const x=TRAINS[pick], rt=route(pick), td=TOD_INFO[pick], stops=rt.END+1;
 $('sub').textContent=`${x.nm} এক্সপ্রেস (${x.no}) · ${rev?'রাজশাহী থেকে ঢাকা':'ঢাকা থেকে রাজশাহী'}`;
 const pts=rt.END>2?['কমলাপুর','বিমানবন্দর','জয়দেবপুর','টাঙ্গাইল','যমুনা সেতু','ঈশ্বরদী','রাজশাহী']:['কমলাপুর','বিমানবন্দর','যমুনা সেতু','রাজশাহী'];
 $('rt').innerHTML=pts.map(p=>`<li${p==='যমুনা সেতু'?' class="jm"':''}>${p}</li>`).join('');
 $('r-cnt').textContent=`${bn(stops)}টি স্টেশন · ${rt.END>2?'এক্সপ্রেস':'নন-স্টপ'}`;
 $('tod-pill').innerHTML=`${TOD_SVG[td.k]}<span>${td.lbl} · <b>${x.dep}</b></span>`;
 if($('sc-meta'))$('sc-meta').textContent=`${x.nm} এক্সপ্রেস · ${x.dep}`;
 [...$('trs').children].forEach((b,i)=>b.setAttribute('aria-pressed',i==pick));
 [...$('spd').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==SPH));
 const est=Math.round(rt.run.reduce((a,b)=>a+b)*SPH/60);
 $('dur').textContent=`প্রায় ${bn(est)} মিনিট`;
}
$('trs').innerHTML=TRAINS.map((x,i)=>{
 const st=route(i).END+1, isNS=st<=3, td=TOD_INFO[i];
 return `<button type="button" data-i="${i}"><span class="tc-top"><b>${x.nm}</b><span class="tc-no">${x.no}</span></span><span class="tc-time${td.k=='night'?' night':''}">${TOD_SVG[td.k]}${x.dep}</span><span class="tc-meta"><em${isNS?' class="ns"':''}>${isNS?'নন-স্টপ · ৩ স্টেশন':bn(st)+' স্টেশন'}</em><span>বন্ধ: ${x.off}</span></span></button>`;
}).join('');
$('trs').onclick=e=>{const b=e.target.closest('button'); if(!b)return; pick=+b.dataset.i; showTrain(); apply()};
$('spd').onclick=e=>{const b=e.target.closest('button'); if(!b)return; SPH=+b.dataset.m; showTrain(); apply()};
showTrain();
$('sp0').onclick=()=>$('sp0').classList.add('skip');
setTimeout(()=>{if($('sp0'))$('sp0').classList.add('skip')},1950);

function start(){
const T=THREE, R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.03;
document.body.prepend(R.domElement);
const S=new T.Scene();
S.background=new T.Color(0xcfe3ee);
S.fog=new T.Fog(0xcfe3ee,160,520);
try{
 const pm=new T.PMREMGenerator(R), ec=document.createElement('canvas');
 ec.width=64;ec.height=32;const eg=ec.getContext('2d'),er=eg.createLinearGradient(0,0,0,32);
 er.addColorStop(0,'#2e5d9e');er.addColorStop(.48,'#8db2cf');er.addColorStop(.52,'#556142');er.addColorStop(1,'#2c3324');
 eg.fillStyle=er;eg.fillRect(0,0,64,32);
 const et=new T.CanvasTexture(ec);et.mapping=T.EquirectangularReflectionMapping;et.encoding=T.sRGBEncoding;
 S.environment=pm.fromEquirectangular(et).texture;et.dispose();pm.dispose();
}catch(_){}
const cam=new T.PerspectiveCamera(45,1,.5,2600);
const hemi=new T.HemisphereLight(0xdff0ff,0x6e6a54,.62); S.add(hemi);
const sun=new T.DirectionalLight(0xfff1d6,.82);
sun.position.set(-28,36,20); sun.target.position.set(0,0,-8); S.add(sun,sun.target);
sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias=-.00035; sun.shadow.normalBias=.025;
Object.assign(sun.shadow.camera,{left:-44,right:44,top:44,bottom:-44,near:1,far:140}); sun.shadow.camera.updateProjectionMatrix();
const fill=new T.DirectionalLight(0x9fc2ff,.18); fill.position.set(25,14,-15); S.add(fill);
let skyM;{const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),r=g.createLinearGradient(0,0,0,256);
 [[0,'#2863b8'],[.28,'#68a3dc'],[.46,'#bedcee'],[.5,'#cfe3ee'],[1,'#cfe3ee']].forEach(a=>r.addColorStop(...a));
 g.fillStyle=r;g.fillRect(0,0,4,256);
 const st=new T.CanvasTexture(c);st.encoding=T.sRGBEncoding;
 skyM=new T.MeshBasicMaterial({map:st,side:T.BackSide,fog:false,depthWrite:false});S.add(new T.Mesh(new T.SphereGeometry(1400,24,16),skyM))}
const starM=new T.PointsMaterial({color:0xf6f8ff,size:2.4,transparent:true,opacity:0,fog:false,depthWrite:false});
{const sp=new Float32Array(360*3);for(let i=0;i<360;i++){const th=Math.random()*6.283,ph=Math.acos(.12+Math.random()*.88),rr=650;sp[i*3]=rr*Math.sin(ph)*Math.cos(th);sp[i*3+1]=rr*Math.cos(ph);sp[i*3+2]=rr*Math.sin(ph)*Math.sin(th)}
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sp,3));S.add(new T.Points(sg,starM))}
const sunDisc=new T.Mesh(new T.SphereGeometry(18,16,12),new T.MeshBasicMaterial({color:0xfff4cf,fog:false,depthWrite:false}));
const sunHalo=new T.Mesh(new T.SphereGeometry(36,16,12),new T.MeshBasicMaterial({color:0xffd89b,transparent:true,opacity:.26,blending:T.AdditiveBlending,fog:false,depthWrite:false}));
sunDisc.add(sunHalo); S.add(sunDisc);
const moonDisc=new T.Mesh(new T.SphereGeometry(11,14,10),new T.MeshBasicMaterial({color:0xeaf1ff,fog:false,depthWrite:false}));
S.add(moonDisc);

const BLUE=0x183899,CREAM=0xd9b874,RED=0xd71f2e,DARK=0x1c1e22,WHITE=0xf4f4f4,GREEN=0x1b6e3c,YEL=0xffd400,STEEL=0x4a4d53;
const M={}, mat=(c,o)=>M[c+(o?JSON.stringify(o):'')]||(M[c+(o?JSON.stringify(o):'')]=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.74,metalness:.06,envMapIntensity:.28},o)));
function add(p,geo,m,x,y,z){const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o}
const box=(p,w,h,d,c,x,y,z)=>add(p,new T.BoxGeometry(w,h,d),typeof c=='number'?mat(c):c,x,y,z);
function cyl(p,r,l,c,x,y,z,axis){const o=add(p,new T.CylinderGeometry(r,r,l,18),typeof c=='number'?mat(c):c,x,y,z);if(axis=='x')o.rotation.z=Math.PI/2;if(axis=='z')o.rotation.x=Math.PI/2;return o}
function tex(w,h,draw,k=1,sp=0x222222,o={}){const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const g=c.getContext('2d');g.scale(k,k);draw(g);const t=new T.CanvasTexture(c);t.anisotropy=8;t.encoding=T.sRGBEncoding;return new T.MeshStandardMaterial(Object.assign({map:t,roughness:sp===0?.92:sp>0x444444?.28:.7,metalness:sp===0?.02:sp>0x444444?.78:.08,envMapIntensity:sp===0?.18:sp>0x444444?.9:.32},o))}
const font=s=>`700 ${s}px 'RailDigits','Hind Siliguri',sans-serif`;
const label=(txt,bg,fg,w=256,h=96)=>tex(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=font(h*.7);g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2,w-8)});
const plane=(p,w,h,m,x,y,z,ry=0)=>{const o=add(p,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=ry;return o};

/* locomotive */
const SIL=0xd5d9de,BROWN=0x8a5a36,GRY=0x7d8794,DECK=0x2246b8;
const XM=new Map(), xc=m=>XM.get(m)||XM.set(m,m.clone()).get(m);
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const capM=tex(128,128,g=>{
 let r=g.createRadialGradient(64,64,38,64,64,64);
 r.addColorStop(0,'#8f969e');r.addColorStop(.35,'#f4f6f8');r.addColorStop(.75,'#cfd4da');r.addColorStop(1,'#7c838b');
 g.fillStyle=r;g.beginPath();g.arc(64,64,64,0,7);g.fill();
 dot(g,64,64,47,'#22252a');g.strokeStyle='#4b5058';g.lineWidth=2;g.beginPath();g.arc(64,64,42,0,7);g.stroke();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,x=64+Math.cos(a)*30,y=64+Math.sin(a)*30;dot(g,x,y,7,'#3a3e45');dot(g,x-1.5,y-1.5,3.2,'#737982')}
 r=g.createRadialGradient(60,60,2,64,64,15);r.addColorStop(0,'#eceff2');r.addColorStop(1,'#7d848d');
 g.fillStyle=r;g.beginPath();g.arc(64,64,15,0,7);g.fill();dot(g,64,64,6,'#2a2d32')},2,0x777777);
const rimM=new T.MeshStandardMaterial({color:0xe4e8ed,roughness:.22,metalness:.85});
const wGeo=new T.CylinderGeometry(.48,.48,.2,32), fGeo=new T.CylinderGeometry(.56,.56,.045,32), wMat=[rimM,capM,capM];
const ring=new T.TorusGeometry(.13,.035,6,14);
function spring(p,x,y,z){for(let i=0;i<4;i++) add(p,ring,mat(WHITE),x,y+i*.07,z).rotation.x=Math.PI/2}
function bogie(p,z,axles){
 const L=axles[axles.length-1]*2+1.2;
 box(p,1.5,.3,L-.6,DARK,0,.95,z);
 for(const s of[-1,1]){
  box(p,.14,.26,L,0x34373d,s*1.14,1,z);
  for(const k of axles){
   const w=add(p,wGeo,wMat,s*.95,.75,z+k); w.rotation.z=Math.PI/2; w.name='w'; add(w,fGeo,rimM,0,s*.085,0); cyl(p,.11,.12,0x2c2f35,s*1.25,.75,z+k,'x'); if(s>0)cyl(p,.08,1.9,0x3a3e45,0,.75,z+k,'x');
   box(p,.14,.26,.34,DARK,s*1.14,.76,z+k);
  }
 }
}
const train=new T.Group(), shell=new T.Group(), guts=new T.Group();
S.add(train); train.add(shell,guts); guts.visible=false;
box(train,3.1,.3,16,DECK,0,1.55,0);

/* long hood: doors, louvres, markers */
const hoodT=tex(1024,200,g=>{
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 r('#183899',0,0,1024,200); r('#dfc07d',0,50,1024,50);
 r('#101a3d',6,24,150,24);for(let x=12;x<150;x+=9)r('#3b55a8',x,26,3,20);
 for(let x=8;x<1024;x+=72){r('rgba(0,0,30,.35)',x,6,3,188);r('rgba(255,255,255,.4)',x+12,142,4,14)}
 for(const x of[219,357,780,873]){r('#142766',x,14,66,32);for(let y=17;y<45;y+=7)r('#526cb8',x+3,y,60,2)}
 for(const x of[488,711]){r('#ffffff',x,68,18,12);r('#d71f2e',x+3,71,12,6)}
 r('#2e4eb3',0,0,1024,5);
 r('rgba(255,255,255,.26)',0,48,1024,2); r('rgba(110,70,20,.5)',0,100,1024,2);
 const gr=g.createLinearGradient(0,0,0,200);gr.addColorStop(0,'rgba(255,255,255,.06)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,35,.28)');
 g.fillStyle=gr;g.fillRect(0,0,1024,200)},2);
const bm=mat(BLUE,{roughness:.52,metalness:.22,envMapIntensity:.45});
const noseTopT=tex(256,256,g=>{g.fillStyle='#183899';g.fillRect(0,0,256,256);for(let i=0;i<600;i++){g.fillStyle=i%3?'rgba(10,16,32,.14)':'rgba(180,195,220,.08)';g.fillRect(Math.random()*256,Math.random()*256,2+Math.random()*8,2+Math.random()*4)}g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=3;g.strokeRect(14,10,228,236);g.strokeStyle='rgba(255,255,255,.1)';g.lineWidth=2;g.strokeRect(20,16,216,224)},0,0,{roughness:.58,metalness:.25});
function prism(p,pts,len,c,z){return add(p,new T.ExtrudeGeometry(new T.Shape(pts.map(a=>new T.Vector2(...a))),{depth:len,bevelEnabled:false}),mat(c),0,0,z)}
box(shell,2.2,2.3,12.1,[hoodT,hoodT,noseTopT,bm,bm,bm],0,2.85,-1.85);

/* cab and nose */
const cabEm=document.createElement('canvas');cabEm.width=270;cabEm.height=280;
{const g=cabEm.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,270,280);g.fillStyle='#ffd988';g.fillRect(38,26,38,76);g.fillRect(118,26,130,76)}
const cabEmT=new T.CanvasTexture(cabEm);cabEmT.encoding=T.sRGBEncoding;
const cabT=tex(270,280,g=>{
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 r('#183899',0,0,270,280); r('#dfc07d',0,107,270,58);
 g.strokeStyle='#102259';g.lineWidth=4;g.strokeRect(16,16,80,262);
 r('#101820',38,26,38,76); r('#101820',118,26,130,76); r('#3e5ab8',118,62,130,7);
 g.fillStyle='#fff';g.textAlign='center';g.font=font(44);g.fillText('৬৬০২',182,232);
 g.font=font(26);g.fillText('বিজি-০২',182,265);
 g.fillStyle='rgba(170,205,255,.22)';g.beginPath();g.moveTo(132,26);g.lineTo(176,26);g.lineTo(146,102);g.lineTo(118,102);g.fill();
 const gr=g.createLinearGradient(0,0,0,280);gr.addColorStop(0,'rgba(255,255,255,.06)');gr.addColorStop(1,'rgba(0,0,35,.26)');g.fillStyle=gr;g.fillRect(0,0,270,280)},2,0x222222,{emissive:new T.Color(0xffcf70),emissiveMap:cabEmT,emissiveIntensity:0});
box(shell,3,2.8,2.7,[cabT,cabT,bm,bm,bm,bm],0,3.1,5.55);
prism(shell,[[-1.58,4.46],[1.58,4.46],[1.58,4.56],[1.2,4.72],[-1.2,4.72],[-1.58,4.56]],2.95,DECK,4.1);
const face=tex(300,190,g=>{
 const tri=(c,a,b,y)=>{g.fillStyle=c;g.beginPath();g.moveTo(a,50);g.lineTo(b,50);g.lineTo(150,y);g.fill()};
 g.fillStyle='#183899';g.fillRect(0,0,300,190);
 g.fillStyle='#dfc07d';g.fillRect(0,50,300,62);
 tri('#dfc07d',70,230,168); tri('#183899',104,196,124);
 g.fillStyle='#d71f2e';g.beginPath();g.arc(150,68,30,0,7);g.fill();
 g.strokeStyle='#fff';g.lineWidth=3;g.stroke();
 g.fillStyle='#fff';g.font=font(24);g.textAlign='center';g.textBaseline='middle';g.fillText('রেল',150,69)});
box(shell,2.7,1.7,.8,[bm,bm,noseTopT,bm,face,bm],0,2.55,7.3);
const plate=label('6602','#111111','#ffffff');
const cabHide=[];
const hlM=new T.MeshStandardMaterial({color:0xfffae0,emissive:new T.Color(0xffeaa0),emissiveIntensity:.2,roughness:.2,metalness:.1});
const beaconM=new T.MeshStandardMaterial({color:0xf28c28,emissive:new T.Color(0xff6a00),emissiveIntensity:.6,roughness:.25,metalness:.2});
const beamM=new T.MeshBasicMaterial({color:0xfff2c2,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
const headSpot=new T.SpotLight(0xfff0c4,0,165,.38,.65,1.35);
headSpot.position.set(0,4.33,7.1); headSpot.target.position.set(0,.4,85);
train.add(headSpot,headSpot.target);
for(const s of[-1,1]){
 cabHide.push(box(shell,1.2,.72,.06,0x101820,s*.75,3.82,6.92));
 {const o=box(shell,.05,.5,.04,SIL,s*.6,3.75,6.97);o.rotation.z=s*.5;cabHide.push(o)}
 {const o=box(shell,.03,.42,.03,DARK,s*.92,3.86,6.96);o.rotation.z=s*.35;cabHide.push(o)}
 cabHide.push(box(shell,.03,.32,.14,DARK,s*1.58,3.62,6.35));
 cabHide.push(box(shell,.14,.03,.03,DARK,s*1.52,3.74,6.35));
 plane(shell,.72,.26,plate,s*.88,4.33,6.93);
 cyl(shell,.09,.06,RED,s*1.36,4.33,6.92,'z');
 cyl(shell,.11,.08,hlM,s*1.15,2,7.73,'z');
 cyl(shell,.09,.1,hlM,s*.11,4.33,6.97,'z');
 const bmCone=add(train,new T.ConeGeometry(2.8,28,14,1,true),beamM,s*.11,3.2,21);
 bmCone.rotation.x=-Math.PI/2+.08;
 box(train,.07,1.8,.07,WHITE,s*1.45,2.6,7.78);
}
cyl(shell,.27,.08,0x777777,0,4.33,6.92,'z');
cyl(shell,.14,.35,beaconM,.6,4.8,6.2);
box(shell,.5,.2,.4,DARK,-.5,4.73,5.4);

/* roof: radiator, fans, hatches, exhaust */
prism(shell,[[-1.11,3.68],[1.11,3.68],[1.42,3.98],[-1.42,3.98]],2,0x15161c,-7.95);
prism(shell,[[-1.42,3.98],[1.42,3.98],[1.2,4.12],[-1.2,4.12]],2,DECK,-7.95);
prism(shell,[[-1.1,4],[1.1,4],[.92,4.14],[-.92,4.14]],10.15,BLUE,-5.95);
const fans=[];
for(const z of[-7.35,-6.3]){
 const f=new T.Group(); f.position.set(0,4.17,z); train.add(f); fans.push(f);
 cyl(f,.5,.08,DARK,0,0,0);
 add(f,new T.TorusGeometry(.5,.06,8,24),mat(DARK),0,.06,0).rotation.x=Math.PI/2;
 for(let i=0;i<4;i++) box(f,.92,.03,.07,GRY,0,.06,0).rotation.y=i*Math.PI/4;
}
for(const [z,l] of[[-4.7,1.6],[-3.3,1],[-.3,1.8]]) box(shell,1.6,.1,l,DECK,0,4.17,z);
box(shell,1.9,.18,1.9,DECK,0,4.18,2.6);
box(shell,1.5,.05,1.5,DARK,0,4.29,2.6);
add(train,new T.CylinderGeometry(.14,.18,1.15,16),mat(BROWN),0,4,-2.1);
box(train,.35,.28,.6,DARK,0,4.35,-1.65);

/* rails, ends, tank, bogies */
for(const s of[-1,1]){
 for(const y of[2.2,2.68]) box(train,.05,.05,12,WHITE,s*1.52,y,-1.85);
 for(let z=-7.85;z<4.2;z+=1.33) box(train,.05,1.07,.05,WHITE,s*1.52,2.22,z);
}
for(const e of[-1,1]){
 box(train,3.2,1.15,.35,RED,0,1.3,e*8.15);
 for(const s of[-1,1]){
  for(const y of[.9,1.2,1.5]) box(train,.35,.06,.2,YEL,s*1.62,y,e*8.2);
  cyl(train,.12,.45,DARK,s*1.05,1.35,e*8.5,'z');
  cyl(train,.3,.1,DARK,s*1.05,1.35,e*8.75,'z');
  cyl(train,.04,.48,0x25282c,s*.48,.95,e*8.38).rotation.z=s*.25;
 }
}
box(train,.45,.35,.7,DARK,0,1.2,8.6);
box(train,3.25,.75,.16,RED,0,.62,8.45).rotation.x=-.4;
for(const x of[-.45,.45]) box(train,.07,.6,.07,DARK,x,1,8.75).rotation.z=x*.8;
box(train,2,.6,5,DARK,0,1.1,0);
cyl(train,.5,4.8,DARK,0,.85,0,'z').scale.x=1.9;
for(const s of[-1,1]) cyl(train,.24,3.6,0x34373d,s*1.12,1.05,0,'z');
for(const z of[-5,5]){
 bogie(train,z,[-1.45,0,1.45]);
 for(const s of[-1,1]){
  for(const k of[-.72,.72]) spring(train,s*1.14,1.16,z+k);
  for(const k of[-2.15,2.15]) box(train,.06,.75,.06,DARK,s*1.14,.62,z+k);
 }
}

/* inside: V12, turbo, alternator, cabinets, cables */
box(guts,1.6,.15,3.8,DARK,0,1.8,-3.6);
box(guts,1.1,.95,3.5,GRY,0,2.35,-3.6);
for(let i=0;i<6;i++) for(const s of[-1,1]){
 const h=new T.Group(); h.position.set(s*.42,2.95,-4.98+i*.55); h.rotation.z=-s*.5; guts.add(h);
 box(h,.5,.28,.48,0xaab2bc,0,0,0); box(h,.36,.12,.36,0xee4b50,0,.2,0);
}
cyl(guts,.1,3.6,BROWN,0,3.15,-3.6,'z');
add(guts,new T.TorusGeometry(.28,.13,10,24),mat(SIL),0,3.42,-2.1).rotation.x=Math.PI/2;
cyl(guts,.55,.16,0x44494f,0,2.35,-1.75,'z');
cyl(guts,.68,1.3,0x555d68,0,2.55,-.95,'z');
cyl(guts,.71,.32,0xf2c464,0,2.55,-.8,'z');
const cabn=tex(128,180,g=>{
 g.fillStyle='#b9c0c9';g.fillRect(0,0,128,180);g.strokeStyle='#6d7580';g.lineWidth=3;
 for(let x=2;x<128;x+=42){g.strokeRect(x,6,40,168);
  g.fillStyle='#22e055';for(const y of[30,48,66])g.fillRect(x+16,y,8,8);
  g.fillStyle='#6d7580';g.fillRect(x+8,140,24,4)}});
const sm=mat(0xb9c0c9);
for(const [z,h,l] of[[.45,2,1.4],[1.9,2,1.4],[3.4,1.5,1.3]]) box(guts,1.7,h,l,[cabn,cabn,sm,sm,sm,sm],0,1.7+h/2,z);
for(const s of[-1,1]) box(guts,.12,1.7,2,GRY,s*.55,2.9,-6.7).rotation.z=-s*.4;
box(guts,.9,.9,.6,0x1d2a55,.6,2.2,6.3);
box(guts,.6,.12,.5,BROWN,-.5,2.3,5.2); box(guts,.6,.7,.1,BROWN,-.5,2.7,4.95);
const dots=[];
for(const a of[[[-1.2,2.6,-.9],[-1.3,2.4,1],[-1.35,1.95,2.5],[-1.35,1.85,4],[-1.3,1.1,5]],
               [[-1.2,2.6,-.9],[-1.35,1.9,-2],[-1.35,1.85,-4],[-1.3,1.1,-5]]]){
 const c=new T.CatmullRomCurve3(a.map(p=>new T.Vector3(...p)));
 add(guts,new T.TubeGeometry(c,40,.07,8),mat(0xff9d3c),0,0,0);
 for(let i=1;i<=4;i++){const p=c.getPoint(i/4.3);box(guts,.18,.18,.18,RED,p.x,p.y,p.z)}
 for(let i=0;i<6;i++){const o=add(guts,new T.SphereGeometry(.12,8,6),new T.MeshBasicMaterial({color:0xfff36b}),0,0,0);dots.push({o,c,p:i/6})}
}
shell.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(xc):xc(o.material)});
const cabMat=XM.get(cabT)||cabT, hlMat=XM.get(hlM)||hlM, beaconMat=XM.get(beaconM)||beaconM, beamMat=XM.get(beamM)||beamM;
train.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
/* ===== ড্রাইভারের ককপিটের ভেতরটা (বাস্তবসম্মত ডিজেল ক্যাব, v0.27) ===== */
const cabIn=new T.Group(); train.add(cabIn);
const EYE=[-.55,3.66,5.42], CW=0x6f756b, CL=0x39433d, CF=0x202327, CC=0x525750, CD=0x1e2227, TRIM=0x14171a;
const cabWallM=mat(CW,{roughness:.88,metalness:.14}), cabLowM=mat(CL,{roughness:.82,metalness:.18}), cabDashM=mat(CD,{roughness:.72,metalness:.32});
box(cabIn,2.96,.1,2.66,CF,0,1.98,5.55);
box(cabIn,2.96,.06,2.66,CC,0,4.42,5.55);
for(const sd of[-1,1]){
 box(cabIn,.06,1.05,2.66,cabLowM,sd*1.45,2.5,5.55);
 box(cabIn,.06,.32,2.66,cabWallM,sd*1.45,4.26,5.55);
 box(cabIn,.06,1.08,.3,cabWallM,sd*1.45,3.56,4.37);
 box(cabIn,.06,1.08,.4,cabWallM,sd*1.45,3.56,6.65);
}
box(cabIn,2.96,2.42,.06,cabWallM,0,3.22,4.25); box(cabIn,.8,2,.04,cabDashM,.75,3.05,4.29);
/* Front bulkhead + dark rubber windshield gaskets */
box(cabIn,2.96,.92,.08,cabWallM,0,2.44,6.84); box(cabIn,2.96,.22,.08,cabWallM,0,4.31,6.84);
box(cabIn,.22,1.3,.08,cabWallM,0,3.55,6.84);
box(cabIn,.26,1.3,.09,TRIM,0,3.55,6.83);
for(const sd of[-1,1]){box(cabIn,.2,1.3,.08,cabWallM,sd*1.38,3.55,6.84);box(cabIn,1.16,.05,.09,TRIM,sd*.68,4.19,6.83);box(cabIn,1.16,.05,.09,TRIM,sd*.68,2.91,6.83)}
/* Animated interior windshield wipers (slim profile, parked low) */
const cabWipers=[];
for(const sd of[-1,1]){const w=new T.Group();w.position.set(sd*.62,2.93,6.78);box(w,.012,.58,.012,TRIM,0,.29,0);box(w,.022,.42,.016,0x0b0d0f,.01,.36,-.004);cabIn.add(w);cabWipers.push(w)}
/* Realistic angled console + sleek glare visor + side grab rails */
box(cabIn,1.82,.72,.68,cabDashM,-.58,2.28,6.44);
const deskTop=box(cabIn,1.84,.08,.76,0x272c32,-.58,2.65,6.42); deskTop.rotation.x=.14;
box(cabIn,1.08,.024,.09,TRIM,-.55,3.04,6.50);
for(const sd of[-1,1]) cyl(cabIn,.018,.78,0x8e969e,sd*1.32,3.45,6.72);
box(cabIn,.55,.12,.5,0x3f2a1d,-.55,2.42,4.85); box(cabIn,.55,.7,.1,0x3f2a1d,-.55,2.85,4.58); cyl(cabIn,.06,.4,0x1d2024,-.55,2.2,4.85);
const cabCv=document.createElement('canvas'); cabCv.width=512; cabCv.height=240;
const cabTx=new T.CanvasTexture(cabCv); cabTx.encoding=T.sRGBEncoding;
const cabPanel=new T.Mesh(new T.PlaneGeometry(1.04,.46),new T.MeshBasicMaterial({map:cabTx}));
cabPanel.position.set(-.55,2.86,6.52); cabIn.add(cabPanel); cabPanel.lookAt(new T.Vector3(EYE[0],EYE[1],EYE[2]));
/* Realistic grooved metal levers */
const lvB=new T.Group(), lvT=new T.Group(); lvB.position.set(-1.22,2.73,6.25); lvT.position.set(-.96,2.73,6.25); cabIn.add(lvB,lvT);
for(const [g,c] of[[lvB,0xc4282e],[lvT,0x181b1f]]){cyl(g,.022,.32,0x9ca3ab,0,.16,0); cyl(g,.038,.14,c,0,.33,0,'x')}
box(cabIn,.16,.025,.42,TRIM,-1.22,2.735,6.25); box(cabIn,.16,.025,.42,TRIM,-.96,2.735,6.25);
const cabLight=new T.PointLight(0xffdfb0,0,7,1.6); cabLight.position.set(0,4.1,5.4); cabIn.add(cabLight);
function cabDraw(){
 const g=cabCv.getContext('2d'), W=512, H=240, f=Math.min(1,v/33), to=names[Math.min(n+(done?1:0),END)];
 const thr=window._thr||0, brk=window._brk||0;
 const st=window.RailPhysics?window.RailPhysics.state:{notch:Math.round(thr*8),speedLimit:33};
 g.fillStyle='#0c1015'; g.fillRect(0,0,W,H);
 g.strokeStyle='#2c3643'; g.lineWidth=4; g.strokeRect(2,2,W-4,H-4);
 /* Analog speedometer dial + ticks + needle */
 const cx=122, cy=128, R=84;
 g.fillStyle='#111720'; g.beginPath(); g.arc(cx,cy,R,0,Math.PI*2); g.fill();
 g.lineCap='round'; g.lineWidth=11; g.strokeStyle='#232e3c'; g.beginPath(); g.arc(cx,cy,R-8,Math.PI*.78,Math.PI*2.22); g.stroke();
 g.strokeStyle=f>.8?'#ff5252':f>.45?'#f6b93b':'#2ed573'; g.beginPath(); g.arc(cx,cy,R-8,Math.PI*.78,Math.PI*(.78+1.44*f)); g.stroke();
 for(let i=0;i<=12;i++){const a=Math.PI*(.78+1.44*(i/12));g.strokeStyle=i>=10?'#ff6b6b':'#cbd5e1';g.lineWidth=i%2?2:3;g.beginPath();g.moveTo(cx+Math.cos(a)*(R-20),cy+Math.sin(a)*(R-20));g.lineTo(cx+Math.cos(a)*(R-10),cy+Math.sin(a)*(R-10));g.stroke()}
 const na=Math.PI*(.78+1.44*f);
 g.strokeStyle='#ff4757'; g.lineWidth=4; g.beginPath(); g.moveTo(cx,cy); g.lineTo(cx+Math.cos(na)*(R-22),cy+Math.sin(na)*(R-22)); g.stroke();
 g.fillStyle='#9fb0c2'; g.beginPath(); g.arc(cx,cy,8,0,Math.PI*2); g.fill();
 g.fillStyle='#fff'; g.textAlign='center'; g.textBaseline='alphabetic'; g.font=font(38); g.fillText(bn(Math.round(v*3.6)),cx,cy+44);
 g.fillStyle='#8b9db0'; g.font=font(15); g.fillText('কিমি/ঘণ্টা',cx,cy+66);
 /* Right side: air brake, throttle notch & next station */
 const bar=(y,lab,val,col)=>{g.textAlign='left'; g.fillStyle='#9fb0c2'; g.font=font(17); g.fillText(lab,232,y); g.fillStyle='#1d2633'; g.fillRect(232,y+7,246,14); g.fillStyle=col; g.fillRect(232,y+7,246*Math.max(0,Math.min(1,val)),14)};
 bar(38,'থ্রটল · নচ '+bn(st.notch),thr,'#2ed573');
 bar(88,'এয়ার ব্রেক চাপ',brk,'#ff5252');
 g.fillStyle='#17202b'; g.fillRect(232,126,246,84); g.strokeStyle='#2c3b4d'; g.lineWidth=2; g.strokeRect(232,126,246,84);
 g.fillStyle=wait>0?'#ff5252':'#2ed573'; g.beginPath(); g.arc(252,152,7,0,Math.PI*2); g.fill();
 g.textAlign='left'; g.fillStyle='#fff'; g.font=font(22); g.fillText(to,268,159,200);
 g.fillStyle='#f6b93b'; g.font=font(19); g.fillText(done?'স্টেশনে থেমেছেন':('দূরত্ব: '+bn(Math.round(Math.abs(mark-d-FRONT)))+' মি'),246,192);
 cabTx.needsUpdate=true;
}
function cabUpd(now){
 const inCab=playing&&view===5&&!walk;
 if(inCab!==cabOn){cabOn=inCab; for(const o of cabHide)o.visible=!inCab}
 lvT.rotation.x+=(((window._thr||0)*.6)-lvT.rotation.x)*.2; lvB.rotation.x+=((-(window._brk||0)*.6)-lvB.rotation.x)*.2;
 const wAng=inCab&&(typeof rainOn!='undefined'&&rainOn>.15)?Math.sin(now*.0045)*.55-.35:-1.38;
 for(const w of cabWipers) w.rotation.z=wAng;
 cabLight.intensity=.18+(1-dayLevel)*.85;
 if(inCab&&now-cabLast>100){cabLast=now; cabDraw()}
}
const smokeGrp=new T.Group(); train.add(smokeGrp);
const smokeTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,.85)');r.addColorStop(.45,'rgba(220,224,230,.42)');r.addColorStop(1,'rgba(200,204,210,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
const smokePuffs=[];
for(let i=0;i<26;i++){
 const sp=new T.Sprite(new T.SpriteMaterial({map:smokeTex,color:0x60656d,transparent:true,opacity:0,depthWrite:false}));
 sp.position.set(0,4.6,-2.1); smokeGrp.add(sp);
 smokePuffs.push({sp,age:i*.1,life:1.8,vx:0,vy:1.4,vz:-2,s0:.45,dark:0});
}
/* 15 coaches */
const coachEm=document.createElement('canvas');coachEm.width=1024;coachEm.height=192;
{const g=coachEm.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,192);g.fillStyle='#ffd988';
 for(let x=106;x<890;x+=66)g.fillRect(x+5,39,42,52);
 for(const x of[14,944])g.fillRect(x+20,42,26,42)}
const coachEmT=new T.CanvasTexture(coachEm);coachEmT.encoding=T.sRGBEncoding;
const paintSide=nm=>g=>{
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 r('#1d7537',0,0,1024,192); r('#125429',0,0,1024,14);
 for(let x=106;x<890;x+=66){r('#e8ece9',x,34,52,62);r('#101a20',x+5,39,42,52);r('#355063',x+5,39,42,14)}
 r('#ffffff',0,108,1024,4); r('#d12b37',0,120,1024,20); r('#0c4220',0,170,1024,22);
 for(const x of[14,944]){r('#125429',x,24,66,168);r('#e8ece9',x+16,38,34,50);r('#101a20',x+20,42,26,42);r('#ffffff',x+58,70,4,90)}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.font=font(17);
 g.fillText('বাংলাদেশ রেলওয়ে',300,131,300);g.fillText('বাংলাদেশ রেলওয়ে',724,131,300);
 dot(g,512,130,15,'#fff');dot(g,512,130,12,'#006a4e');dot(g,511,130,6,'#f42a41');
 g.fillStyle='#fff';g.font=font(15);g.fillText('ঢাকা–রাজশাহী',512,181,200);g.fillText('১৪৫৭',150,181); r('#ffd400',372,142,280,28); g.fillStyle='#111'; g.font=font(21); g.fillText(nm+' এক্সপ্রেস',512,157,270)};
const side=tex(1024,192,paintSide(TRAINS[pick].nm),2,0x222222,{emissive:new T.Color(0xffcf70),emissiveMap:coachEmT,emissiveIntensity:0});
const gm=mat(0x125429), coach=new T.Group();
box(coach,3,2.6,14.8,[side,side,gm,gm,gm,gm],0,2.6,0);
cyl(coach,1.5,14.8,0xaeb3b8,0,3.9,0,'z').scale.z=.38;
for(const z of[-4.6,4.6]) box(coach,1.4,.16,2,WHITE,0,4.5,z);
for(const z of[-6.5,-2.2,2.2,6.5]) cyl(coach,.14,.16,0x767c82,0,4.52,z);
for(const s of[-1,1]) box(coach,1.7,2.2,.55,0x22252a,0,2.5,s*7.55);
box(coach,2,.4,4,DARK,0,1.1,0);
for(const z of[-5,5]) bogie(coach,z,[-.8,.8]);
const cars=[];
const tailLampM=new T.MeshStandardMaterial({color:0xff2230,emissive:new T.Color(0xff1a28),emissiveIntensity:1.8,roughness:.2});
for(let i=0;i<15;i++){
 const c=coach.clone(),o=-16.6-i*15.4;c.position.z=o;
 if(i===14){
  box(c,1.6,.08,.08,RED,0,1.5,-7.45);
  for(const s of[-1,1])cyl(c,.09,.08,tailLampM,s*.95,2.1,-7.45,'z');
 }
 train.add(c);cars.push([c,o]);
}
const wheels=[]; train.traverse(o=>{if(o.name=='w')wheels.push(o)});

/* track and land */
const fldBump=(()=>{const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');
 g.fillStyle='#808080';g.fillRect(0,0,512,512);
 for(let i=0;i<2200;i++){const x=Math.random()*512,y=Math.random()*512,r=2+Math.random()*10;
  g.fillStyle=i%2?'rgba(255,255,255,.12)':'rgba(0,0,0,.12)';g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 for(let i=0;i<4000;i++){g.fillStyle=i%2?'rgba(255,255,255,.09)':'rgba(0,0,0,.09)';g.fillRect(Math.random()*510,Math.random()*510,2,2)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(24,24);return t})();
const _isHttp=(window.RailGraphics&&(location.protocol==='http:'||location.protocol==='https:'));
const _fldAlb=_isHttp?(()=>{const t=new T.TextureLoader().load('assets/textures/grass_soil_albedo.jpg');t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(96,96);t.anisotropy=8;return t})():null;
const _fldNrm=_isHttp?(()=>{const t=new T.TextureLoader().load('assets/textures/grass_soil_normal.jpg');t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(96,96);t.anisotropy=8;return t})():null;
const fld=_fldAlb?new T.MeshStandardMaterial({color:0xffffff,map:_fldAlb,normalMap:_fldNrm,normalScale:new T.Vector2(1.05,1.05),roughness:.96,metalness:.02}):tex(1024,1024,g=>{g.fillStyle='#68784e';g.fillRect(0,0,1024,1024)},1,0,{bumpMap:fldBump,bumpScale:.18,roughness:.96});
if(!_fldAlb){fld.map.wrapS=fld.map.wrapT=T.RepeatWrapping; fld.map.repeat.set(48,48); fldBump.repeat.set(48,48);}
const gnd=box(S,2400,.1,2400,fld,0,-.15,0); gnd.receiveShadow=true;
const bends=[];
function bent(w,h,c,x,y){const g=new T.BoxGeometry(w,h,900,1,1,300),o=add(S,g,typeof c=='number'?mat(c):c,0,0,0),p=g.attributes.position;o.frustumCulled=false;bends.push([p,p.array.slice(),x,y]);return o}
function bentProfile(pts,ux,uz,c){
 const nx=pts.length,nz=301,pos=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2),idx=[];
 for(let j=0;j<nz;j++){const z=-450+j*3;for(let i=0;i<nx;i++){
  const k=(j*nx+i)*3, u=(j*nx+i)*2;
  pos[k]=pts[i][0]; pos[k+1]=pts[i][1]; pos[k+2]=z;
  uv[u]=pts[i][0]*ux; uv[u+1]=(z+450)*uz;
 }}
 for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
  const a=j*nx+i, b=a+1, e=a+nx, f=e+1;
  idx.push(a,e,b,b,e,f);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));
 g.setAttribute('uv',new T.BufferAttribute(uv,2));
 g.setIndex(idx); g.computeVertexNormals();
 const o=add(S,g,typeof c=='number'?mat(c):c,0,0,0),p=g.attributes.position;
 o.frustumCulled=false; o.receiveShadow=true; bends.push([p,p.array.slice(),0,0]); return o;
}
const _usePBR = window.RailGraphics && (location.protocol==='http:'||location.protocol==='https:');
const grav = _usePBR
 ? window.RailGraphics.createPBRMaterial({map:'assets/textures/ballast_albedo.jpg',normalMap:'assets/textures/ballast_normal.jpg',roughnessMap:'assets/textures/ballast_roughness.jpg',roughness:.92,metalness:.05})
 : tex(256,256,g=>{g.fillStyle='#868077';g.fillRect(0,0,256,256);
 const sg=g.createLinearGradient(0,0,256,0);sg.addColorStop(0,'rgba(20,18,15,.42)');sg.addColorStop(.16,'rgba(0,0,0,0)');sg.addColorStop(.84,'rgba(0,0,0,0)');sg.addColorStop(1,'rgba(20,18,15,.42)');
 for(let i=0;i<2400;i++){const v=74+Math.random()*126|0;g.fillStyle=`rgb(${v},${v-3},${v-8})`;g.beginPath();g.ellipse(Math.random()*256,Math.random()*256,1.4+Math.random()*3.2,1+Math.random()*2.2,Math.random()*3,0,7);g.fill()}
 for(let i=0;i<380;i++){g.fillStyle='rgba(25,22,20,.45)';g.fillRect(Math.random()*254,Math.random()*254,2,2)}
 g.fillStyle=sg;g.fillRect(0,0,256,256)},1,0x111111);
if(grav.map) grav.map.wrapS=grav.map.wrapT=T.RepeatWrapping;
const embM = _usePBR
 ? window.RailGraphics.createPBRMaterial({map:'assets/textures/embankment_albedo.jpg',normalMap:'assets/textures/embankment_normal.jpg',roughness:.96,metalness:.02})
 : tex(256,256,g=>{g.fillStyle='#675e46';g.fillRect(0,0,256,256);
 for(let i=0;i<900;i++){g.fillStyle=i%3?'rgba(72,98,42,.35)':'rgba(48,40,28,.35)';g.fillRect(Math.random()*254,Math.random()*254,3+Math.random()*8,2+Math.random()*4)}},1,0,{roughness:.95});
if(embM.map) embM.map.wrapS=embM.map.wrapT=T.RepeatWrapping;
const sleeperPBR = _usePBR
 ? window.RailGraphics.createPBRMaterial({map:'assets/textures/sleeper_albedo.jpg',normalMap:'assets/textures/sleeper_normal.jpg',roughness:.9,metalness:.04})
 : mat(0xb5b3ac);
const railRustPBR = _usePBR
 ? window.RailGraphics.createPBRMaterial({map:'assets/textures/rail_rust_albedo.jpg',roughnessMap:'assets/textures/rail_rust_roughness.jpg',roughness:.75,metalness:.42})
 : mat(0x7b4a2d,{roughness:.75,metalness:.35});
bentProfile([[-6.8,-.11],[-5.2,-.26],[-4.0,-.19],[-2.5,-.02],[2.5,-.02],[4.0,-.19],[5.2,-.26],[6.8,-.11]],.2,.18,embM);
bentProfile([[-2.6,-.04],[-1.95,.09],[1.95,.09],[2.6,-.04]],.22,.3,grav);
for(const s of[-1,1]){const x=s*.95,rm=railRustPBR,rt=mat(0x787e86,{roughness:.22,metalness:.88});
 bent(.16,.025,rm,x,.1525);bent(.045,.09,rm,x,.2);bent(.09,.03,rm,x,.255);bent(.065,.008,rt,x,.271)}
const sl=new T.InstancedMesh(new T.BoxGeometry(2.6,.1,.26),sleeperPBR,1200), cl=new T.InstancedMesh(new T.BoxGeometry(.22,.035,.09),mat(0x25272b),2400), mx=new T.Matrix4(); sl.receiveShadow=true;
sl.frustumCulled=cl.frustumCulled=false;
S.add(cl);
S.add(sl);
const ZERO=new T.Vector3(0,0,0), rail3M=mat(0x787e86,{roughness:.35,metalness:.72}),
 mgRail=new T.InstancedMesh(new T.BoxGeometry(.09,.14,3.04),rail3M,300),
 bal2=new T.InstancedMesh(new T.BoxGeometry(3.8,.12,3.04),grav,300),
 sl2=new T.InstancedMesh(new T.BoxGeometry(2.6,.1,.26),sleeperPBR,600),
 r2=new T.InstancedMesh(new T.BoxGeometry(.09,.14,3.04),rail3M,900);
[mgRail,bal2,sl2,r2].forEach(m=>{m.frustumCulled=false;S.add(m)}); bal2.receiveShadow=sl2.receiveShadow=true;
const trees=[];
const _barkAlb=_isHttp?(()=>{const t=new T.TextureLoader().load('assets/textures/palm_bark_albedo.jpg');t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t})():null;
const _folAlb=_isHttp?(()=>{const t=new T.TextureLoader().load('assets/textures/foliage_real_albedo.jpg');t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t})():null;
const barkM=_barkAlb?new T.MeshStandardMaterial({color:0xb59c82,map:_barkAlb,roughness:.95,metalness:.02}):tex(64,128,g=>{g.fillStyle='#5b412d';g.fillRect(0,0,64,128);
 for(let x=0;x<64;x+=5){g.fillStyle=x%10?'rgba(0,0,0,.22)':'rgba(160,130,95,.15)';g.fillRect(x,0,2,128)}
 for(let i=0;i<90;i++){g.fillStyle='rgba(30,20,12,.28)';g.fillRect(Math.random()*62,Math.random()*120,2,6)}},1,0,{roughness:.95});
const leafTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');
 g.fillStyle='#96aa88';g.fillRect(0,0,128,128);
 for(let i=0;i<420;i++){const x=Math.random()*128,y=Math.random()*128,a=Math.random()*6.28;
  g.fillStyle=['#4c6642','#789668','#b0cca0','#3a5232'][i%4];
  g.beginPath();g.ellipse(x,y,4+Math.random()*4,2+Math.random()*2,a,0,7);g.fill()}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
const leafMats=[0x4d823b,0x5f9646,0x3d6e30,0x73a652].map(c=>new T.MeshStandardMaterial({color:c,map:_folAlb||leafTex,roughness:.88,metalness:.02,envMapIntensity:.18}));
const canopyGeos=[0,1,2].map(s=>{
 const g=new T.IcosahedronGeometry(1,2), p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.82+.22*Math.sin(x*4.7+s*2.1)*Math.cos(z*4.1-y*3.5);p.setXYZ(i,x*n,y*n*.84,z*n)}
 g.computeVertexNormals(); return g;
});
for(let i=0;i<110;i++){
 const t=new T.Group(), s=i%2?1:-1, h=2.3+Math.random()*1.3;
 add(t,new T.CylinderGeometry(.14,.34,h,8),barkM,0,h/2,0);
 for(let b=0;b<3;b++){const br=add(t,new T.CylinderGeometry(.055,.11,1.45,5),barkM,Math.cos(b*2.1)*.36,h*.86,Math.sin(b*2.1)*.36);br.rotation.z=(b-1)*.52;br.rotation.x=b===2?.42:-.22}
 for(let k=0;k<6;k++){
  const r=.88+Math.random()*.58, a=k*1.12+Math.random()*.35, dist=k<5?.72:.1, cy=k<5?h+.58+(k%2)*.48:h+1.45;
  const c=add(t,canopyGeos[(i+k)%3],leafMats[(i+k)%4],Math.cos(a)*dist,cy,Math.sin(a)*dist);
  c.scale.set(r,r*(.8+Math.random()*.24),r); c.rotation.y=Math.random()*3;
 }
 t.position.x=s<0?-(30+Math.random()*40):12+Math.random()*40;
 t.userData.z=Math.random()*600; S.add(t); trees.push(t);
}

/* palms */
const palmTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');
 g.strokeStyle='#3f7a2c';g.lineWidth=4;g.beginPath();g.moveTo(0,64);g.lineTo(124,64);g.stroke();
 for(let x=10;x<122;x+=5){const len=28+Math.sin(x/128*Math.PI)*30;
  for(const s of[-1,1]){g.strokeStyle=x%10?'#2e6e2b':'#458c38';g.lineWidth=2.5;g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x+4,64+s*len*.5,x+8,64+s*len);g.stroke()}}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
const palmM=new T.MeshStandardMaterial({map:palmTex,alphaTest:.35,side:T.DoubleSide,roughness:.85,metalness:.02,envMapIntensity:.2});
const palmTrunkM=_barkAlb?new T.MeshStandardMaterial({color:0xffffff,map:_barkAlb,roughness:.94,metalness:.02}):tex(64,128,g=>{g.fillStyle='#75583d';g.fillRect(0,0,64,128);for(let y=0;y<128;y+=8){g.fillStyle='rgba(35,22,10,.35)';g.fillRect(0,y,64,3)}},1,0,{roughness:.94});
const frondG=(()=>{const g=new T.PlaneGeometry(3.4,1.25,7,1), p=g.attributes.position;
 g.translate(1.7,0,0); g.rotateX(-Math.PI/2);
 for(let i=0;i<p.count;i++){const x=p.getX(i); p.setY(i,Math.sin(x/3.4*Math.PI)*.42-(x/3.4)*(x/3.4)*.85)}
 g.computeVertexNormals(); return g;
})();
for(let i=0;i<70;i++){
 const t=new T.Group(), h=6.5+Math.random()*4, lean=(Math.random()-.5)*.12;
 for(let s=0;s<4;s++){
  const sh=h/4, seg=add(t,new T.CylinderGeometry(.24-s*.03,.27-s*.03,sh+.08,7),palmTrunkM,s*lean*.8,sh*(s+.5),0);
  seg.rotation.z=-lean;
 }
 const cx=3*lean*.8, cy=h;
 for(let c=0;c<3;c++)add(t,new T.SphereGeometry(.14,5,4),mat(0x5e401d),cx+Math.cos(c*2.1)*.18,cy-.15,Math.sin(c*2.1)*.18);
 for(let k=0;k<10;k++){
  const p=new T.Group(); p.position.set(cx,cy,0); p.rotation.y=k*.628+Math.random()*.15; p.rotation.z=(k%2?.18:-.08);
  add(p,frondG,palmM,0,0,0); t.add(p);
 }
 t.position.x=(i%2?1:-1)*(9+Math.random()*45); t.userData.z=Math.random()*600; S.add(t); trees.push(t);
}
/* regional environment along the real route loaded from data/zones.json */
const zat=k=>{let z=ZN[0];for(const q of ZN)if(k>=q[0])z=q;return z};
const zB3=new T.Box3();
trees.slice().forEach((t,i)=>{for(const o of[t,t.clone()]){o.scale.setScalar(.75+Math.random()*.65);o.userData={t:i<110?'tr':'pm',w:Math.random(),z:Math.random()*900,x:(Math.random()<.5?-1:1)*(i<110?13+Math.random()*58:10+Math.random()*48),r:3.2};if(o!==t){S.add(o);trees.push(o)}}});
const zr=Math.random,zprop=(t,g,a,b,n=2)=>{for(let i=0;i<n;i++){
 const o=i?g.clone():g,w=new T.Group(),k=.8+zr()*.45;w.add(o);
 o.rotation.y=(zr()-.5)*(t=='bd'||t=='fa'?.25:6.3);o.scale.set(k,k*(.85+zr()*.3),k);
 w.updateMatrixWorld(true);zB3.setFromObject(w);
 const rad=Math.max(-zB3.min.x,zB3.max.x,-zB3.min.z,zB3.max.z),
  mn='hu bd fa ki ms po sh'.includes(t)?Math.max(a,rad+('po'.includes(t)?10.5:11)):Math.max(a,rad+7.2),
  mx=Math.max(mn+8,b+rad*.4);
 w.userData={t,w:zr(),z:zr()*900,x:(zr()<.5?-1:1)*(mn+zr()*(mx-mn)),r:rad};
 S.add(w);trees.push(w);
}};
const zbwEm=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,256);
 for(let y=0;y<8;y++)for(let x=0;x<4;x++)if((x*7+y*13)%11<5){g.fillStyle=(x+y)%3?'#ffd888':'#cce8ff';g.fillRect(x*32+7,y*32+8,18,16)}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.wrapS=t.wrapT=T.RepeatWrapping;return t})();
const zbw=tex(128,256,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,256);
 const wg=g.createLinearGradient(0,0,0,256);wg.addColorStop(0,'rgba(255,255,255,.04)');wg.addColorStop(.82,'rgba(0,0,0,.04)');wg.addColorStop(1,'rgba(25,22,18,.22)');
 g.fillStyle=wg;g.fillRect(0,0,128,256);
 for(let x=0;x<128;x+=32){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(x,0,3,256)}
 for(let y=0;y<8;y++){g.fillStyle='rgba(0,0,0,.1)';g.fillRect(0,y*32,128,3);
  for(let x=0;x<4;x++){g.fillStyle='#8c939b';g.fillRect(x*32+5,y*32+6,22,20);
   g.fillStyle=(x+y)%3?'#1e2730':'#2b3845';g.fillRect(x*32+7,y*32+8,18,16);
   g.fillStyle='rgba(195,225,245,.16)';g.fillRect(x*32+7,y*32+8,7,15);
   g.fillStyle='#b8b4aa';g.fillRect(x*32+4,y*32+26,24,3);
   if((x*3+y*5)%7===0){g.fillStyle='#d4d7db';g.fillRect(x*32+22,y*32+20,7,6)}}}},1,0,{roughness:.84,metalness:.06,envMapIntensity:.4,emissive:new T.Color(0xffffff),emissiveMap:zbwEm,emissiveIntensity:0}),
 zbm=[0xd1c5ae,0xb9bec4,0xd1a897,0x9fb0bf,0xc6b482].map(c=>{const m=zbw.clone();m.color.set(c);return m}),
 glassM=tex(128,256,g=>{g.fillStyle='#24455a';g.fillRect(0,0,128,256);
  for(let y=0;y<8;y++){g.fillStyle='#162a38';g.fillRect(0,y*32,128,4);
   for(let x=0;x<4;x++){g.fillStyle='#356380';g.fillRect(x*32+3,y*32+5,26,24);g.fillStyle='rgba(190,230,255,.25)';g.fillRect(x*32+5,y*32+6,9,22)}}},1,0x777777,{roughness:.08,metalness:.88,envMapIntensity:1.35,emissive:new T.Color(0xffffff),emissiveMap:zbwEm,emissiveIntensity:0});
glassM.map.wrapS=glassM.map.wrapT=T.RepeatWrapping;
for(let i=0;i<36;i++){const g=new T.Group(),h=12+zr()*18,w=8+zr()*6;box(g,w,h,w*1.3,zbm[i%5],0,h/2,0);box(g,w+.6,.5,w*1.3+.6,0x8d8a84,0,h+.25,0);zprop('x',g,0,0,0)}
for(let i=0;i<46;i++){const g=new T.Group();box(g,4.5,2.4,3.4,[0xb89a6a,0x9a8466,0xcdbfa0][i%3],0,1.2,0);for(const s of[1,-1])box(g,5.2,.12,2,i%2?0x8c9298:0x9b5a36,0,2.85,s*.85).rotation.x=s*.5;zprop('x',g,0,0,0)}
for(let i=0;i<14;i++){const g=new T.Group();
 box(g,24,6.8,14,i%2?0xb9b4a6:0x8f9aa5,0,3.4,0);
 for(const s of[-8,0,8])box(g,7.6,1.6,14.2,0x5f7484,s,7.4,0).rotation.z=.22;
 box(g,5,3.2,4,0xd6d0c0,-10,1.6,9); box(g,4.6,.7,.2,0x0b5d40,-10,3.1,11.1);
 cyl(g,.85,22,0x9b4a3a,8,11,-4); cyl(g,1.05,.6,0x2a2725,8,22,-4);
 zprop('fa',g,16,46);
}
const brickPBR = _usePBR
 ? window.RailGraphics.createPBRMaterial({map:'assets/textures/brick_albedo.jpg',normalMap:'assets/textures/brick_normal.jpg',roughness:.92,metalness:.03,repeat:[2,1]})
 : mat(0x9b4a38);
for(let i=0;i<8;i++){const g=new T.Group();
 add(g,new T.CylinderGeometry(.95,1.75,32,10),brickPBR,0,16,0);
 cyl(g,1.15,1.5,0x25221f,0,32.4,0);
 box(g,22,2.4,11,brickPBR,12,1.2,0);
 for(let b=0;b<3;b++)box(g,3.2,1.5,2.2,brickPBR,2+b*4.5,.75,7.2);
 add(g,new T.SphereGeometry(2.6,8,6),mat(0x8d8a88),1,35.5,0);
 zprop('ki',g,25,70);
}
for(let i=0;i<60;i++){const g=new T.Group(),h=11+zr()*5;add(g,new T.CylinderGeometry(.22,.36,h*.75,7),barkM,0,h*.375,0);for(let k=0;k<4;k++){const c=add(g,canopyGeos[(i+k)%3],leafMats[(i+k)%4],(zr()-.5)*1.4,h*.65+k*.9,(zr()-.5)*1.4);c.scale.set(1.5+zr()*.6,1.9+zr()*.5,1.5+zr()*.6)}zprop('sl',g,9,60)}
for(let i=0;i<30;i++){const g=new T.Group();cyl(g,.13,2.2,0x7da05a,0,1.1,0);for(let k=0;k<6;k++){const p=new T.Group();p.position.y=2.1;p.rotation.y=k*1.05;g.add(p);box(p,2.3,.05,.72,k%2?0x58993d:0x66ab48,1.05,.1,0).rotation.z=-.38}add(g,new T.ConeGeometry(.14,.45,6),mat(0x6b202b),.25,1.8,0).rotation.z=.3;zprop('bn',g,9,45)}
const waterTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,256,256);
 for(let i=0;i<240;i++){const x=zr()*256,y=zr()*256,w=12+zr()*28;g.strokeStyle=i%2?'rgba(255,255,255,.32)':'rgba(30,30,30,.28)';g.lineWidth=1+zr()*1.5;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w*.5,y+(zr()-.5)*4,x+w,y);g.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,6);return t})();
const zwm=new T.MeshStandardMaterial({color:0x4b8090,roughness:.16,metalness:.36,bumpMap:waterTex,bumpScale:.07});
for(let i=0;i<26;i++){const g=new T.Group(), pw=14+zr()*32, pd=12+zr()*28, w=add(g,new T.PlaneGeometry(1,1),zwm,0,-.06,0);
 w.rotation.x=-Math.PI/2; w.scale.set(pw,pd,1);
 if(zr()<.55){const bt=new T.Group();bt.position.set((zr()-.5)*pw*.4,.02,(zr()-.5)*pd*.4);bt.rotation.y=zr()*6.28;
  box(bt,4.6,.32,1.1,0x4a3222,0,.1,0); add(bt,new T.CylinderGeometry(.55,.55,2.2,8,1,false,0,Math.PI),mat(0xa6864d),0,.26,0).rotation.z=Math.PI/2;
  g.add(bt)}
 for(let r=0;r<3;r++)box(g,2+zr()*3,.18,1.5+zr()*2,0x3d7332,(zr()-.5)*pw*.65,.02,(zr()-.5)*pd*.65);
 zprop('po',g,34,90);
}
const zc={f:new T.Color(ZN[0][1]),g:new T.Color(ZN[0][3]),r:ZN[0][2]},ztf=new T.Color(),ztg=new T.Color(),
 zSkyBase=new T.Color(0xcfe3ee),zNightSky=new T.Color(0x0a1326),zGoldFog=new T.Color(0xe08d5e),zSunDay=new T.Color(0xfff1d6),zSunGold=new T.Color(0xff9a52),zSunNight=new T.Color(0x88a8dc),
 zHemiDay=new T.Color(0xdff0ff),zHemiGold=new T.Color(0xffd6b3),zHemiNight=new T.Color(0x1a2a4c),zGndDay=new T.Color(0x6e6a54),zGndNight=new T.Color(0x101714);
let zh=-1,zt=0,dayLevel=1,nightGlow=0;
function zpaint(c){
 if(_fldAlb){fld.color.setRGB(Math.min(1,c.r*1.58),Math.min(1,c.g*1.52),Math.min(1,c.b*1.48));return}
 const g=fld.map.image.getContext('2d'),q=(a,b,e)=>`rgb(${Math.min(255,c.r*a*255|0)},${Math.min(255,c.g*b*255|0)},${Math.min(255,c.b*e*255|0)})`;
 g.fillStyle=q(.92,.94,.9);g.fillRect(0,0,1024,1024);
 for(let i=0;i<95;i++){
  const x=(i*197)%1024, y=(i*389)%1024, rx=55+(i*43)%130, ry=45+(i*67)%115,
   f=i%3===0?.84:i%3===1?1.08:.95, gr=g.createRadialGradient(x,y,8,x,y,Math.max(rx,ry));
  gr.addColorStop(0,q(f,f*(i%2?1.04:.97),f*.93));gr.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=gr;
  for(const ox of[-1024,0,1024])for(const oy of[-1024,0,1024]){
   if(x+ox>-200&&x+ox<1224&&y+oy>-200&&y+oy<1224){g.beginPath();g.ellipse(x+ox,y+oy,rx,ry,(i%7)*.45,0,7);g.fill()}
  }
 }
 for(let i=0;i<4200;i++){
  g.fillStyle=i%3===0?'rgba(18,38,12,.11)':i%3===1?'rgba(235,220,165,.08)':'rgba(40,65,24,.09)';
  g.fillRect((i*313)%1020,(i*577)%1020,2+(i%3),2+((i>>2)%3));
 }
 fld.map.needsUpdate=true}
zpaint(zc.g);zh=zc.g.getHex();
function zenv(dt){const z=zat(kmAt(d+150)),k=Math.min(1,dt*.35);
 const hr=((clock()%1440)+1440)%1440/60, ang=(hr-6)/12*Math.PI, rs=Math.sin(ang);
 const day=Math.max(0,Math.min(1,(rs+.14)/.48)), gold=Math.max(0,1-Math.abs(rs-.12)/.28)*(rs>-.18?1:0);
 dayLevel=day; nightGlow=Math.max(0,Math.min(1,(.48-day)/.48));
 zc.f.lerp(ztf.set(z[1]),k);zc.g.lerp(ztg.set(z[3]),k);zc.r+=(z[2]-zc.r)*k;
 S.fog.color.copy(zc.f).lerp(zGoldFog,gold*.52).lerp(zNightSky,1-day);
 if(typeof stormOn!='undefined'&&stormOn)S.fog.color.lerp(zNightSky,.42);
 S.background.copy(S.fog.color); S.fog.far=zc.r*(.76+.24*day)*(typeof stormOn!='undefined'&&stormOn?.62:1); S.fog.near=S.fog.far*.42;
 if(home.visible){const hk=Math.max(0,Math.min(1,(520-d)/320));if(hk>0){S.fog.far+=(1500-S.fog.far)*hk;S.fog.near=S.fog.far*.42}}
 skyM.color.setRGB(S.fog.color.r/zSkyBase.r,S.fog.color.g/zSkyBase.g,S.fog.color.b/zSkyBase.b);
 if(rs>-.05){sun.position.set(-28*Math.cos(ang)-10,Math.max(10,44*Math.max(.2,rs)),22);sun.color.copy(zSunDay).lerp(zSunGold,gold*.85)}
 else{sun.position.set(-24,34,18);sun.color.copy(zSunNight)}
 sun.intensity=.22+day*.6;
 sunDisc.visible=rs>-.08; sunDisc.position.copy(sun.position).normalize().multiplyScalar(610);
 sunDisc.material.color.copy(zSunDay).lerp(zSunGold,gold*.9); sunHalo.material.opacity=(.18+gold*.24)*day;
 moonDisc.visible=day<.45; moonDisc.position.set(-220,380,200);
 hemi.intensity=.2+day*.44; hemi.color.copy(zHemiNight).lerp(zHemiDay,day).lerp(zHemiGold,gold*.45);
 hemi.groundColor.copy(zGndNight).lerp(zGndDay,day); fill.intensity=.06+day*.13;
 starM.opacity=Math.max(0,(.35-day)/.35)*.9;
 zck.rotation.y+=dt*.006;zcm.color.setRGB(1,1,1).lerp(S.fog.color,.45+gold*.2);zcm.opacity=.32+day*.52;
 zrm.color.setScalar(.16+day*.84);
 zwm.color.setHex(0x182b3a).lerp(ztf.set(0x4b8090),day);
 headSpot.intensity=nightGlow*4.2; beamMat.opacity=nightGlow*.1;
 hlMat.emissiveIntensity=.25+nightGlow*3.2;
 cabMat.emissiveIntensity=nightGlow*.85; side.emissiveIntensity=nightGlow*1.45;
 lampMat.emissiveIntensity=nightGlow*2.4; lampConeMat.opacity=nightGlow*.14;
 stnLight.intensity=nightGlow*2.4; pStnLight.intensity=nightGlow*2.4; homeLight.intensity=nightGlow*2.8; kmWin.emissiveIntensity=nightGlow*1.2;
 for(const m of zbm)m.emissiveIntensity=nightGlow*1.05;
 glassM.emissiveIntensity=nightGlow*1.15;
 for(const m of bbMats)m.emissiveIntensity=.12+nightGlow*.65;
 {const km=kmAt(d), ct=Math.max(km<26?(26-km)/14:0, km>238?(km-238)/14:0, 0);
  cityM.opacity=Math.min(1,ct)*.85; cityM.color.setScalar(.22+day*.78)}
 zrg.scale.y+=(Math.min(1,(z[4].tr||0)+(z[4].sl||0)+(z[4].pm||0)*.5+.15)-zrg.scale.y)*k;
 if((zt+=dt)>.3&&zc.g.getHex()!=zh){zt=0;zh=zc.g.getHex();zpaint(zc.g)}}
const ZX=[{sh:1,ms:.2,wl:1},{sh:.6,tw:.45,ms:.2,wl:.5},{bb:.3,ms:.05},{ms:.4,bb:1,mg:.25},{tw:1,kf:1},{ms:.5,bb:1,mg:.3,kf:.45},{ms:.3,bb:.6,mg:.15,kf:.4},{tw:.65,sh:.45,ms:.3,mg:.3},{ms:.4,bb:.5,mg:1},{ms:.2,bb:.3,tw:.35,mg:.75,wl:.35}];
for(let i=0;i<18;i++){const g=new T.Group();cyl(g,.12,8,0x6a5a48,0,4,0);box(g,2.2,.14,.14,0x4a4036,0,7.6,0);for(const x of[-.9,0,.9])box(g,.03,.03,50,0x1a1a1a,x,7.7,25);g.userData={t:'pl',w:0,z:i*50,x:8.6};S.add(g);trees.push(g)}
for(let i=0;i<4;i++){const g=new T.Group();box(g,.18,1.1,.12,WHITE,0,.55,0);box(g,.24,.22,.14,YEL,0,1,0);box(g,.24,.06,.15,DARK,0,.96,0);g.userData={t:'pl',w:0,z:i*225+60,x:-2.65};S.add(g);trees.push(g)}
for(let i=0;i<30;i++){const g=new T.Group();box(g,3.2,2.1,2.6,[0x8f9aa3,0xa86b4a,0x7d8f7a,0xb3a58a][i%4],0,1.05,0);box(g,3.7,.1,3.1,[0x9aa0a6,0x7f858c,0xa5472e][i%3],0,2.15,0).rotation.z=i%2?.1:-.1;zprop('x',g,0,0,0)}
for(let i=0;i<6;i++){const g=new T.Group();box(g,12,6,10,0xefe9da,0,3,0);box(g,12.4,.5,10.4,0x2e7d4f,0,6.2,0);add(g,new T.SphereGeometry(3.2,14,8,0,6.29,0,1.57),mat(0xf3efe2),0,6.4,0);for(const x of[-6.5,6.5]){cyl(g,.7,13,0xefe9da,x,6.5,-5);add(g,new T.SphereGeometry(.9,8,6,0,6.29,0,1.57),mat(0x2e7d4f),x,13,-5)}zprop('ms',g,18,60)}
for(let i=0;i<18;i++){const g=new T.Group();for(let k=0;k<8;k++){const a=k*.785;cyl(g,.055,9.5,0x7e9442,Math.cos(a)*.65,4.6,Math.sin(a)*.65).rotation.set(Math.sin(a)*.2,0,-Math.cos(a)*.2)}for(let k=0;k<4;k++){const c=add(g,canopyGeos[k%3],leafMats[(k+1)%4],(k%2-.5)*1.2,7.8+k*.55,(k<2?-.5:.5));c.scale.set(1.5,1.2,1.5)}zprop('bb',g,10,50)}
const shrubM=leafMats[2];
for(let i=0;i<28;i++){const g=new T.Group();for(let k=0;k<3;k++){const c=add(g,canopyGeos[k%3],leafMats[(i+k)%4],(k-1)*.7,.45,(zr()-.5)*.6);c.scale.set(.8+zr()*.4,.55+zr()*.25,.8+zr()*.4)}zprop('tr',g,6.5,12,1)}
for(let i=0;i<20;i++){const g=new T.Group(),m=add(g,canopyGeos[i%3],mat(i%2?0x688546:0x788e4c,{roughness:.96,metalness:0}),0,-.14,0);m.scale.set(6+zr()*7,.35+zr()*.3,5+zr()*6);zprop('tr',g,24,64,1)}
for(let i=0;i<2;i++){const g=new T.Group();
 for(let s=0;s<6;s++)add(g,new T.CylinderGeometry(.35+(5-s)*.24,.35+(6-s)*.24,5.6,4),mat(s%2?0xd93838:0xf0f0f0),0,2.8+s*5.6,0);
 for(const y of[30,24])box(g,y>28?10:13,.45,.45,0x9aa3ab,0,y,0);
 add(g,new T.SphereGeometry(.32,6,5),mat(0xff2828),0,34,0);
 zprop('tw',g,45,110);
}
for(let i=0;i<36;i++){const g=new T.Group();for(let k=0;k<7;k++){const ox=(zr()-.5)*1.4,oz=(zr()-.5)*1.4,h=1.2+zr()*.9;cyl(g,.03,h,0x6e8546,ox,h/2,oz);add(g,new T.ConeGeometry(.12,.55,5),mat(0xf2efe6),ox,h+.15,oz)}zprop('kf',g,8,55,1)}
const wallConcPBR = _usePBR
 ? window.RailGraphics.createPBRMaterial({map:'assets/textures/platform_albedo.jpg',normalMap:'assets/textures/platform_normal.jpg',color:0xb8b2a6,roughness:.93,metalness:.02,repeat:[2,1]})
 : mat(0x948f84);
for(let i=0;i<36;i++){const g=new T.Group();
 box(g,.2,1.55,9.5,i%3?wallConcPBR:brickPBR,0,.65,0);
 box(g,.26,.16,9.5,0x646058,0,1.46,0);
 for(const pz of[-4.5,-1.5,1.5,4.5])box(g,.32,1.72,.32,0x7d7970,0,.72,pz);
 g.userData={t:'wl',w:zr(),z:i*25,x:(i%2?1:-1)*10.3,r:5};S.add(g);trees.push(g);
}
const citySkyC=document.createElement('canvas');citySkyC.width=1024;citySkyC.height=128;
{const g=citySkyC.getContext('2d');for(let x=0;x<1024;x+=14+((x*7)%18)){const w=10+(x*11)%16,h=28+(x*29)%84;g.fillStyle=['#485462','#3a4654','#56616e'][x%3];g.fillRect(x,128-h,w,h);
 g.fillStyle='#ffe299';for(let yy=134-h;yy<122;yy+=9)for(let xx=x+2;xx<x+w-3;xx+=5)if((xx+yy)%3===0)g.fillRect(xx,yy,2,3)}}
const citySkyT=new T.CanvasTexture(citySkyC);citySkyT.encoding=T.sRGBEncoding;citySkyT.wrapS=T.RepeatWrapping;citySkyT.repeat.set(5,1);
const cityM=new T.MeshBasicMaterial({map:citySkyT,transparent:true,opacity:.85,side:T.BackSide,depthWrite:false});
S.add(new T.Mesh(new T.CylinderGeometry(980,980,112,64,1,true).translate(0,52,0),cityM));
const zcm=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,fog:false,depthWrite:false}),zck=new T.Group();
for(let i=0;i<16;i++){const c=new T.Group(),a=zr()*6.28,r=330+zr()*170;for(let k=0;k<4;k++)add(c,new T.SphereGeometry(1,10,6),zcm,(k-1.5)*26+zr()*10,zr()*8,zr()*14).scale.set(34+zr()*30,9+zr()*5,22+zr()*10);c.position.set(Math.cos(a)*r,110+zr()*90,Math.sin(a)*r);zck.add(c)}
S.add(zck);
const zrc=document.createElement('canvas');zrc.width=1024;zrc.height=64;
{const g=zrc.getContext('2d');g.fillStyle='#325c33';g.fillRect(0,54,1024,10);for(let i=0;i<150;i++){const x=zr()*1024,r=7+zr()*10;g.fillStyle=['#3d6b38','#325c33','#4a7a3d'][i%3];g.beginPath();g.arc(x,56-r*.5,r,0,7);g.fill()}}
const zrt=new T.CanvasTexture(zrc);zrt.encoding=T.sRGBEncoding;
const zrm=new T.MeshBasicMaterial({map:zrt,alphaTest:.5,side:T.BackSide}),zrg=new T.Mesh(new T.CylinderGeometry(970,970,30,64,1,true).translate(0,15,0),zrm);
zrt.wrapS=T.RepeatWrapping;zrt.repeat.set(6,1);zrg.scale.y=.7;S.add(zrg);
const zv=(s,x)=>Math.max(0,Math.sin(s/67+(x>0?2.2:0))+Math.sin(s/181+(x>0?.9:2.6))*.9+.35)*1.5,zq={hu:1,bn:1,bb:1,tr:1,pm:1,mg:1,ms:1,kf:1},zpick=a=>a[zr()*a.length|0];
const tinBase=tex(64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);for(let x=0;x<64;x+=4){g.fillStyle=x%8?'rgba(0,0,0,.14)':'rgba(255,255,255,.1)';g.fillRect(x,0,2,64)}},1,0x111111),
 tinM=[0x8c9298,0x9b5a36,0x6f8a8f,0xa5472e,0xb0b4b8].map(c=>{const m=tinBase.clone();m.color.set(c);return m});
function zhouse(){const g=new T.Group(),k=zr(),L=4+zr()*3.4,W=2.8+zr()*1.4,H=2.3+zr()*.7,wc=zpick([0xb89a6a,0xa68a62,0xd2c4a2,0x9aa3ad,0xc9b08a,0x9fb58f]);
 if(k<.55){
  box(g,L+3.8,.28,W+4.4,0x857456,.8,.14,.8);
  const rm=zpick(tinM), ph=.28;
  box(g,L,H,W,wc,0,ph+H/2,0);
  for(const s of[1,-1])box(g,L+.8,.1,W*.6+.45,rm,0,ph+H+W*.14,s*W*.25).rotation.x=s*.5;
  box(g,L+.85,.12,.14,rm,0,ph+H+W*.28,0);
  box(g,.75,1.45,.08,0x4a3525,0,ph+.73,W/2+.02);
  for(const s of[-1,1])box(g,.6,.55,.08,0x2e4552,s*L*.28,ph+H*.56,W/2+.02);
  box(g,L+.2,.12,1.1,0x8a7d68,0,ph+.06,W/2+.55);
  box(g,L+.3,.08,1.15,rm,0,ph+H*.78,W/2+.55).rotation.x=.22;
  for(const s of[-1,1])cyl(g,.05,H*.74,0x5a4028,s*L*.42,ph+H*.37,W/2+1);
  if(zr()<.7){
   const sL=2.6+zr()*1.6, sW=2.2, sH=1.9, srm=zpick(tinM);
   box(g,sW,sH,sL,wc,L/2+1.2,ph+sH/2,W/2+1.4);
   for(const s of[1,-1])box(g,sW*.6+.4,.08,sL+.6,srm,L/2+1.2+s*sW*.25,ph+sH+sW*.12,W/2+1.4).rotation.z=-s*.45;
  }
  if(zr()<.65)box(g,L+3.4,1.35,.08,0x8a744a,.6,ph+.68,W/2+3);
 }else if(k<.78){
  box(g,L,.2,W+1.4,0x8f8778,0,.1,0);
  box(g,L,H,W,zpick([0x9ea7af,0xc4b08c,0xd6cbb2]),0,.2+H/2,0);
  const rm=zpick(tinM); box(g,L+.8,.12,W+1.2,rm,0,.2+H+.06,0).rotation.x=.14;
  box(g,L*.8,.5,.1,zpick([0x0f764c,0x1f4e99,0xb8292f,0xd48e1a]),0,.2+H-.1,W/2+.08);
  box(g,L+.2,.08,1.1,zpick([0x1d5ca8,0xd46a22,0x227a4a]),0,.2+H*.72,W/2+.55).rotation.x=.35;
  box(g,L*.7,.42,.45,0x734926,0,.4,W/2+.6);
 }else{
  const f=1+(zr()<.4),h=3*f;
  box(g,L+2.6,.22,W+3,0x948c7d,0,.11,0);
  box(g,L,h,W+1,zbm[zr()*5|0],0,.22+h/2,0);
  box(g,L+.4,.35,W+1.4,0x9d9a94,0,.22+h+.17,0);
  box(g,L+2.4,1.2,.14,0xc2b9a7,0,.82,W/2+1.5);
  if(zr()<.65)cyl(g,.65,1.3,0x1f5ca8,L*.28,.22+h+1,0);
 }
 if(zr()<.45)add(g,new T.ConeGeometry(1.1,1.8,7),mat(0xc9a85a),L*.68+1,.9,W+1);
 return g}
for(let i=0;i<70;i++)zprop('hu',zhouse(),12,58,1);
for(let i=0;i<44;i++){const g=new T.Group(),L=2.6+zr()*2.2,W=2.1+zr()*1.4,H=1.85+zr()*.65;
 box(g,L,H,W,zpick([0x8f9aa3,0xa86b4a,0x7d8f7a,0xb3a58a,0x6e7f96]),0,H/2,0);
 box(g,L+.6,.1,W+.6,zpick(tinM),0,H+.05,0).rotation.z=(zr()-.5)*.22;
 box(g,L+.2,.07,1.1,zpick([0x1a5fb4,0xd96b27,0x2a824a]),0,H*.76,W/2+.5).rotation.x=.35;
 for(const s of[-1,1])cyl(g,.035,H*.68,0x6b5234,s*L*.4,H*.34,W/2+.95);
 zprop('sh',g,10,20,1);
}
const bbMats=[['টেলিকম 5G','#0b5ed7','#fff'],['মেগা সিমেন্ট','#c92a2a','#ffd400'],['সোনালী ইস্পাত','#0f764c','#fff']].map(([t,bg,fg])=>{
 const m=label(t,bg,fg,256,96); m.emissive=new T.Color(bg); m.emissiveMap=m.map; m.emissiveIntensity=.15; return m;
});
const urbRoadM=mat(0x363a40,{roughness:.92,metalness:0}), urbWalkM=mat(0x8c8a82,{roughness:.88,metalness:.02});
for(let i=0;i<60;i++){const g=new T.Group(),h=11+zr()*26,w=7+zr()*8,dp=w*(1+zr()*.8),gl=i%3===0,
 bm0=gl?glassM:zpick(zbm), mm=bm0.clone();
 mm.map=bm0.map.clone();mm.map.needsUpdate=true;mm.map.wrapS=mm.map.wrapT=T.RepeatWrapping;mm.map.repeat.set(w/14,h/24);
 mm.emissiveMap=zbwEm.clone();mm.emissiveMap.needsUpdate=true;mm.emissiveMap.wrapS=mm.emissiveMap.wrapT=T.RepeatWrapping;mm.emissiveMap.repeat.set(w/14,h/24);
 box(g,w+5.4,.12,dp+7.2,urbRoadM,0,-.04,1.2).receiveShadow=true;
 box(g,w+2.8,.2,dp+3.4,urbWalkM,0,.02,.4).receiveShadow=true;
 box(g,w,h,dp,mm,0,h/2+.12,0);
 if(!gl){for(let y=4;y<h-2;y+=3.4)if((y|0)%2)box(g,w*.48,1.05,.9,0xbfb9ab,0,y+.12,dp/2+.42)}
 box(g,w*.85,2.4,.2,zpick([0x1a4e8a,0x0f764c,0xb8292f,0x374151]),0,1.45,dp/2+.12);
 box(g,w+2.6,1.35,.18,0x9e978a,0,.78,dp/2+1.6);
 if(zr()<.55)box(g,w*.45,3.2,dp*.45,mm,0,h+1.7,0);
 box(g,w+.5,.7,dp+.5,gl?0x3a4856:0x7d7a74,0,h+.45,0);
 if(zr()<.75){cyl(g,.82,1.5,0x1a4d8f,w*.25,h+1.55,0);box(g,1.5,.5,1.5,0x5a5d62,w*.25,h+.85,0)}
 if(i%2===0){for(const sx of[-2.2,2.2])cyl(g,.09,2.6,0x454a52,sx,h+1.5,0);box(g,7.4,2.6,.22,bbMats[i%3],0,h+2.8,0)}
 zprop('bd',g,15.5,48,1);
}
for(let i=0;i<30;i++){const g=new T.Group();add(g,new T.CylinderGeometry(.26,.42,2.6,7),barkM,0,1.3,0);for(let k=0;k<5;k++){const c=add(g,canopyGeos[(i+k)%3],leafMats[k%4],(zr()-.5)*3,3.3+zr()*1.4,(zr()-.5)*3);c.scale.set(1.5+zr()*.7,1.25+zr()*.4,1.5+zr()*.7)}zprop('mg',g,12,60)}
let zd, stnParts, passParts, stnSide=1, stnBOff=0, passSide=1, passBOff=0, wcReady=false;
 const lampMat=new T.MeshStandardMaterial({color:0xf6e9b0,emissive:new T.Color(0xffd275),emissiveIntensity:0,roughness:.3});
 const lampConeMat=new T.MeshBasicMaterial({color:0xffe29a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
 function addLamp(p,x,z){cyl(p,.07,4.6,0x30343a,x,2.3,z);box(p,.7,.2,.4,lampMat,x,4.7,z);add(p,new T.ConeGeometry(2.6,3.8,10,1,true),lampConeMat,x,2.7,z)}
 function addBench(p,x,z,side=1){for(const dz of[-.75,.75])box(p,.5,.42,.08,0x2c3035,x,1.11,z+dz);box(p,.52,.07,2,0x734926,x-side*.04,1.34,z);box(p,.07,.44,2,0x734926,x+side*.24,1.6,z)}
 function addPax(p,r,cnt,x0,dx,z0,dz){
  const pk=a=>a[r()*a.length|0], pc=[0xd62839,0x1d6fb8,0xf2a900,0x2a9d5c,0xf2f2f2,0x8e44ad,0x333a40], lc=[0x1c2430,0x2e2a26,0x333c48,0x1a1a1d];
  for(let i=0;i<cnt;i++){
   const pg=new T.Group(), sc=pk(pc), tc=pk(lc), sk=pk([0xb98a64,0xa57552,0xc79972]);
   pg.position.set(x0+r()*dx,.9,z0+r()*dz); pg.rotation.y=r()*6.28;
   for(const s of[-1,1]){box(pg,.13,.68,.14,tc,s*.09,.34,0);box(pg,.1,.5,.12,sc,s*.23,.95,0)}
   box(pg,.36,.62,.22,sc,0,.96,0);
   add(pg,new T.SphereGeometry(.14,7,6),mat(sk),0,1.42,0);
   add(pg,new T.SphereGeometry(.145,7,4,0,6.29,0,1.7),mat(0x1b1714),0,1.44,0);
   if(r()<.45)box(pg,.22,.36,.34,0x3b2f26,.32,.18,0);
   p.add(pg);(p.userData.pax||(p.userData.pax=[])).push(pg);
  }
 }
 function zdressTo(grp,parent,sMat,code,side=1,bOff=0){
  if(!grp.parent)parent.add(grp);
  while(grp.children.length)grp.remove(grp.children[0]); grp.userData.pax=[];
  if(code==='ka'){grp.visible=false;return}
  grp.visible=true;
  let sd=0;for(const c of code)sd=sd*31+c.charCodeAt(0);
  const r=()=>(sd=(sd*16807+11)%2147483647)/2147483647,pk=a=>a[r()*a.length|0],big='jo ta is ab ra ma to ct'.includes(code),BL=big?44:28,
   bc=pk([0xe6d3a3,0xb5523b,0xe9e4d8,0xc9d6df,0xdcc27a]),rf=pk([0x8a3b2e,0x4a6a52,0x6b6f75]),pc=[0xd62839,0x1d6fb8,0xf2a900,0x2a9d5c,0xf2f2f2,0x8e44ad,0x333a40];
  box(grp,9,5.2,BL,bc,side*(13+bOff),2.6,-40);
  for(const s of[1,-1])box(grp,5.4,.25,BL+1.6,rf,side*(13+bOff+s*2.35),6.2,-40).rotation.z=-side*s*.42;
  for(let z=-40-BL/2+3;z<-40+BL/2-2;z+=4){const o=r()<.35;box(grp,.1,o?2.8:1.3,o?1.6:1.2,o?0x4a3b32:0x35516b,side*(8.45+bOff),o?1.4:2.5,z)}
  for(const z of[-45,-35])box(grp,.3,3,.3,0x4a4d53,side*(8.3+bOff),8.5,z);
  plane(grp,12,3,sMat,side*(8.1+bOff),9,-40,-side*Math.PI/2);
  for(let z=-100;z<=-10;z+=18)addLamp(grp,side*3,z);
  for(let z=-95;z<-20;z+=24)addBench(grp,side*5.8,z,side);
  addPax(grp,r,big?18:10,side*3.2,side*2.7,-104,92);
  if(big){const m=0x5a6068,fw=22+bOff,fx=side*(1.5+bOff/2);box(grp,fw,.3,2.2,m,fx,6.6,-84);box(grp,fw+.4,.2,2.8,0x8a3b2e,fx,8.6,-84);for(const x of[-side*8.5,side*(11.5+bOff)]){box(grp,.5,6.6,.5,m,x,3.3,-84);box(grp,.3,2,.3,m,x,7.6,-84)}box(grp,8.9,.25,1.8,m,side*(15.5+bOff),3.3,-84).rotation.z=-side*.83;box(grp,8.9,.25,1.8,m,-side*12.5,3.3,-84).rotation.z=side*.83}
  for(let z=-100;z<-8;z+=r()*5+7){const w=r()*3+4,h=2.6+r()*1.6;box(grp,6,h,w,pk([0xd8c8a8,0xb5523b,0xc9d6df,0xe0b86a,0x9fb58f]),side*(24+bOff+r()*3),h/2,z);box(grp,1.4,.12,w+.4,pk(pc),side*(20.9+bOff),h*.78,z)}
  grp.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
 }
 function setStnSide(pt,s,homeOnly){
  if(!pt)return;
  const sh=!homeOnly;
  pt.plat.position.x=s*4.4; pt.plat.rotation.y=s<0?Math.PI:0; pt.plat.visible=sh;
  pt.roof.position.x=s*4.8; pt.roof.visible=sh;
  for(const o of pt.poles){o.position.x=s*5.4; o.visible=sh}
  pt.stopB.position.x=-s*2.4; pt.stopC.position.x=-s*2.4;
  pt.signPost.position.x=s*4.6; pt.signPost.visible=sh;
  pt.sign.position.x=s*4.4; pt.sign.rotation.y=-s*Math.PI/2; pt.sign.visible=sh;
  pt.flagPole.position.x=s*3.2; pt.flagPole.visible=sh;
  pt.flag.position.x=s*3.2; pt.flag.rotation.y=-s*Math.PI/2; pt.flag.visible=sh;
  pt.sigPost.position.x=s*2.75; pt.sigBox.position.x=s*2.75;
  for(const o of pt.lamps)o.position.x=s*2.75;
 }
 function zdress(code){
  if(!zd)zd=new T.Group();
  stnSide=sideOf(code); stnBOff=isIsland(code,stnSide)?3.5:0;
  const homeOnly=code==='ka';
  setStnSide(stnParts,stnSide,homeOnly);
  if(typeof stnLight!='undefined'&&stnLight){stnLight.position.x=stnSide*3;stnLight.visible=!homeOnly}
  zdressTo(zd,stn,sign.material,code,stnSide,stnBOff);
  if(wcReady)syncStnWalk(stnSide,'jo ta is ab ra ma to ct'.includes(code));
 }
const zok=(t,s)=>{const q=t.userData.t;if(q=='pl')return 1;const z=zat(kmAt(s));return t.userData.w<((z[4][q]??ZX[ZN.indexOf(z)][q])||0)*(zq[q]?zv(s,t.userData.x):1)};
/* station: local z=0 is the stop mark */
const stn=new T.Group(); S.add(stn);
const platTop=tex(128,128,g=>{g.fillStyle='#beb7a9';g.fillRect(0,0,128,128);
 g.fillStyle='#d8b41c';g.fillRect(4,0,10,128);g.fillStyle='#787266';g.fillRect(0,0,4,128);
 g.strokeStyle='rgba(0,0,0,.09)';g.lineWidth=2;for(let i=32;i<128;i+=32){g.beginPath();g.moveTo(14,i);g.lineTo(128,i);g.stroke()}
 for(let x=42;x<128;x+=30){g.beginPath();g.moveTo(x,0);g.lineTo(x,128);g.stroke()}},1,0);
platTop.map.wrapS=platTop.map.wrapT=T.RepeatWrapping;platTop.map.repeat.set(1,24);
const platEdge=mat(0x9d9688);
const stnPlat=box(stn,4,.9,116,[platEdge,platEdge,platTop,platEdge,platEdge,platEdge],4.4,.45,-50);
const stnRoof=box(stn,4.4,.2,30,0xb33b2e,4.8,4.3,-20);
const stnPoles=[];
for(let z=-34;z<=-6;z+=7) stnPoles.push(box(stn,.2,3.4,.2,WHITE,5.4,2.5,z));
const stopMarkA=box(stn,1.9,.12,.5,YEL,0,.3,0);
const stopMarkB=box(stn,.15,2.6,.15,YEL,-2.4,1.3,0);
const stopMarkC=box(stn,.1,.8,.8,YEL,-2.4,2.9,0);
const stnSignPost=box(stn,.2,5,.2,DARK,4.6,2.5,4);
const sign=plane(stn,7,1.8,mat(YEL),4.4,5.8,4,-Math.PI/2);
const flagM=tex(256,154,g=>{g.fillStyle='#006a4e';g.fillRect(0,0,256,154);dot(g,112,77,46,'#f42a41')},1,0); flagM.side=T.DoubleSide;
const stnFlagPole=box(stn,.1,5.2,.1,WHITE,3.2,3.5,-2);
const stnFlag=plane(stn,2.1,1.26,flagM,3.2,5.4,-3.05,-Math.PI/2);

/* cow */
const cow=new T.Group(), cowLegs=[]; S.add(cow);
cyl(cow,.46,1.45,0x8a5a33,0,1.28,0,'z').scale.y=.94;
add(cow,new T.SphereGeometry(.46,10,8),mat(0x8a5a33),0,1.28,-.68);
add(cow,new T.SphereGeometry(.45,10,8),mat(0xf2eadc),0,1.26,.65);
add(cow,new T.SphereGeometry(.38,8,8),mat(0xf2eadc),.14,1.34,-.15);
box(cow,.42,.42,.55,0x8a5a33,0,1.46,-.95).rotation.x=.4;
add(cow,new T.SphereGeometry(.3,10,8),mat(0xf2eadc),0,1.72,-1.22).scale.set(.9,.95,1.15);
box(cow,.28,.24,.28,0xd8b29c,0,1.62,-1.48);
for(const s of[-1,1]){
 const hrn=add(cow,new T.ConeGeometry(.055,.28,6),mat(0xd8cfb8),s*.22,1.98,-1.18); hrn.rotation.z=-s*.45; hrn.rotation.x=-.2;
 box(cow,.22,.08,.12,0x8a5a33,s*.3,1.76,-1.15).rotation.z=s*.25;
 add(cow,new T.SphereGeometry(.04,6,6),mat(0x111111),s*.24,1.78,-1.32);
}
const cowTail=cyl(cow,.04,.65,0x6e4626,0,1.15,.98); cowTail.rotation.x=.35;
for(const x of[-.24,.24]) for(const z of[-.58,.58]){
 const lg=new T.Group(); lg.position.set(x,.96,z);
 cyl(lg,.085,.78,0x7a4f2c,0,-.39,0); box(lg,.16,.12,.18,0x22201e,0,-.82,-.02);
 cow.add(lg); cowLegs.push(lg);
}
cow.traverse(o=>{if(o.isMesh)o.castShadow=true});
cow.rotation.y=-Math.PI/2;

/* game */
let {names,en,times,run,END,JAMUNA}=route(pick); const FRONT=9;
/* Jamuna rail bridge, between Ibrahimabad and SH M Monsur Ali */
const br=new T.Group(); S.add(br); br.visible=false; let bs=1e9;
{
 const rv=add(br,new T.PlaneGeometry(700,820),zwm,0,-.07,400); rv.rotation.x=-Math.PI/2; rv.receiveShadow=true;
 const sandM=mat(0xc9b88b,{roughness:.95,metalness:0});
 for(const z of[-14,814])box(br,700,.14,32,sandM,0,-.08,z).receiveShadow=true;
 const C=0x7a8994, P=0xa8a69e;
 for(const x of[-3.6,3.6]){
  box(br,.36,.36,800,C,x,8,400); box(br,.44,.64,800,C,x,.2,400); box(br,.22,.16,800,0x5f6b74,x*.68,1.1,400);
  for(let z=0;z<=800;z+=20){box(br,.36,8,.36,C,x,4,z); if(z<800) box(br,.25,21.5,.25,C,x,4,z+10).rotation.x=(z%40?-1:1)*1.19}
 }
 for(let z=0;z<=800;z+=20){
  box(br,7.2,.28,.28,C,0,8,z);
  if(z<800){for(const s of[-1,1])box(br,.16,.16,21.3,C,0,8,z+10).rotation.y=s*.34}
 }
 for(let z=0;z<=800;z+=50){
  box(br,8.8,.45,2.4,P,0,-.1,z);
  for(const x of[-2.5,2.5])cyl(br,1.15,2.4,P,x,-1.4,z);
 }
 br.traverse(o=>{if(o.isMesh&&o.geometry.type!='PlaneGeometry'){o.castShadow=true;o.receiveShadow=true}});
 plane(br,7,1.4,tex(512,102,g=>{g.fillStyle='#0b5d40';g.fillRect(0,0,512,102);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=font(50);g.fillText('যমুনা রেল সেতু',256,54,490)},1,0),0,9,-.3,Math.PI);
}
let d=0,v=0,score=0,n=1,mark,done,wait=0,cowAt,cowX,scared,warned,crAt=-1,view=5;
/* level crossing */
const cr=new T.Group(), crLightM=new T.MeshStandardMaterial({color:0xff2030,emissive:new T.Color(0xff1020),emissiveIntensity:0,roughness:.2});
S.add(cr); cr.visible=false;
{
 const roadM=mat(0x3a3c40,{roughness:.92,metalness:0});
 for(const s of[-1,1]){
  box(cr,46,.09,6.4,roadM,s*25.5,.04,0).receiveShadow=true;
  box(cr,.16,.16,6.6,0xbdb6a8,s*2.5,.09,0);
  box(cr,.22,2.2,.22,YEL,s*4.2,1.1,-3.6); box(cr,.24,.5,.24,DARK,s*4.2,.5,-3.6);
  box(cr,.1,3.2,.1,0x454a52,s*4.2,2.8,3.6);
  box(cr,.12,.12,6.4,YEL,s*4.1,1.15,0); box(cr,.13,.13,1.2,DARK,s*4.1,1.15,-1.5); box(cr,.13,.13,1.2,DARK,s*4.1,1.15,1.5);
  add(cr,new T.SphereGeometry(.18,8,6),crLightM,s*4.2,3.9,3.6);
 }
 box(cr,3.2,.12,6.4,0x9b968a,0,.14,0).receiveShadow=true;
 box(cr,2.8,2.4,2.6,0xe2d8c0,-8.5,1.2,-5.8); box(cr,3.2,.15,3,0x9b4a38,-8.5,2.48,-5.8);
 /* waiting green CNG auto-rickshaw & rickshaw */
 const cng=new T.Group(); cng.position.set(7.6,0,1.4); cng.rotation.y=-Math.PI/2;
 box(cng,1.25,.85,2.2,0x1d7a42,0,.7,0); box(cng,1.22,.7,1.4,0x1b1d20,0,1.45,-.3);
 for(const p of[[0,.35,.9],[-.55,.35,-.8],[.55,.35,-.8]])cyl(cng,.22,.16,DARK,...p,'x');
 cr.add(cng);
 const rck=new T.Group(); rck.position.set(-7.2,0,-1.4); rck.rotation.y=Math.PI/2;
 box(rck,1,.4,1.1,0xd42c38,0,.65,-.3); box(rck,1,.75,.7,0x1e5ca8,0,1.18,-.5);
 for(const x of[-.52,.52])cyl(rck,.32,.08,DARK,x,.42,-.3,'x'); cyl(rck,.3,.08,DARK,0,.4,.75,'x');
 cr.add(rck);
 /* Upgrade waiting road rickshaw + rail gate hut with real 3D GLB models */
 if(window.RailGraphics && _usePBR){
  window.RailGraphics.loadModel('assets/models/rickshaw.glb',{castShadow:true,receiveShadow:true}).then(rk=>{
   const b=new T.Box3().setFromObject(rk), sz=b.getSize(new T.Vector3());
   rk.scale.setScalar(1.85/Math.max(sz.y,.01));
   while(rck.children.length) rck.remove(rck.children[0]);
   rck.add(rk);
  }).catch(()=>{});
  window.RailGraphics.loadModel('assets/models/bd_rail_gate.glb',{castShadow:true,receiveShadow:true}).then(rg=>{
   rg.position.set(10.8,0,-6.2); rg.rotation.y=-Math.PI/2;
   cr.add(rg);
  }).catch(()=>{});
 }
 cr.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
}
/* flying birds & rain */
const birds=new T.Group(), birdList=[]; S.add(birds);
for(let i=0;i<8;i++){
 const b=new T.Group(), wL=box(b,.55,.04,.16,WHITE,-.28,0,0), wR=box(b,.55,.04,.16,WHITE,.28,0,0);
 box(b,.12,.1,.45,WHITE,0,0,0);
 const x=(i%2?1:-1)*(18+Math.random()*35), y=14+Math.random()*10, z=-30+Math.random()*120;
 b.position.set(x,y,z); birds.add(b); birdList.push({b,wL,wR,x,y,z,sp:4+Math.random()*2,ph:i*.9});
}
const RAIN_N=550, rainPos=new Float32Array(RAIN_N*6), rainGeo=new T.BufferGeometry();
for(let i=0;i<RAIN_N;i++){
 const x=(Math.random()-.5)*70, y=Math.random()*36, z=(Math.random()-.5)*70+8;
 rainPos[i*6]=x; rainPos[i*6+1]=y; rainPos[i*6+2]=z;
 rainPos[i*6+3]=x-.12; rainPos[i*6+4]=y-1.1; rainPos[i*6+5]=z-.35;
}
rainGeo.setAttribute('position',new T.BufferAttribute(rainPos,3));
const rainMat=new T.LineBasicMaterial({color:0xd8e8f5,transparent:true,opacity:0,depthWrite:false});
const rain=new T.LineSegments(rainGeo,rainMat); rain.visible=false; S.add(rain);
let rainAmt=0, flyList=[];
/* Dhaka elevated flyovers + animated traffic + Airport jet */
const fly=new T.Group(), flyCars=[]; S.add(fly); fly.visible=false;
{
 const flyConc=_usePBR?window.RailGraphics.createPBRMaterial({map:'assets/textures/platform_albedo.jpg',normalMap:'assets/textures/platform_normal.jpg',color:0xa8a39a,roughness:.9,metalness:.04,repeat:[6,1]}):mat(0xa29d93);
 const flyPillar=_usePBR?window.RailGraphics.createPBRMaterial({map:'assets/textures/platform_albedo.jpg',normalMap:'assets/textures/platform_normal.jpg',color:0x8e897f,roughness:.92,metalness:.04,repeat:[1,3]}):mat(0x8e897f);
 box(fly,130,1.5,11.4,flyConc,0,10.2,0);
 for(const s of[-1,1])box(fly,130,.85,.32,flyConc,0,11.35,s*5.5);
 box(fly,130,.6,.3,0x8d887e,0,11.2,0);
 for(const x of[-56,-34,-12,12,34,56]){
  box(fly,2.2,9.6,2.8,flyPillar,x,4.8,0);
  box(fly,3.8,1.2,10.8,flyConc,x,9.2,0);
 }
 for(let x=-48;x<=48;x+=24){cyl(fly,.09,4.2,0x34383e,x,13.1,0);box(fly,.35,.15,1.2,lampMat,x,15.2,0)}
 const cc=[0xe8ecef,0x1f4e99,0xc92a2a,0xd48e1a,0x1f7a45,0x374151];
 for(let i=0;i<10;i++){
  const c=new T.Group(), dir=i<5?1:-1, bus=i%3===0, len=bus?7.2:3.8, h=bus?2.3:1.25;
  box(c,len,h,bus?2.1:1.65,cc[i%6],0,h/2+.3,0);
  if(!bus)box(c,len*.52,.55,1.5,0x25303b,0,h+.5,0);
  box(c,.12,.22,1.4,hlM,dir*len/2, .65,0);
  box(c,.12,.2,1.4,tailLampM,-dir*len/2,.65,0);
  c.position.set(-55+i*12,10.95,dir*-2.6);
  fly.add(c); flyCars.push({c,dir,x:-55+i*12,sp:(bus?12:18)+Math.random()*5});
 }
 fly.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
}
const jet=new T.Group(); S.add(jet); jet.visible=false;
{
 cyl(jet,.65,9.5,0xf2f4f7,0,0,0,'z');
 box(jet,11,.14,2.1,0xe2e6eb,0,-.1,-.5);
 box(jet,3.8,.12,1.1,0xe2e6eb,0,.2,-4.1);
 box(jet,.16,2.2,1.6,0x0b5d40,0,1.2,-3.9);
 for(const s of[-1,1])cyl(jet,.26,1.6,0x646c75,s*2.6,-.45,.2,'z');
 add(jet,new T.SphereGeometry(.2,6,5),hlM,0,-.2,4.8);
}
const signCache={};
function signTexRaw(bnNm,enNm,key){
 if(key&&signCache[key])return signCache[key];
 const t=tex(512,128,g=>{g.fillStyle='#ffd400';g.fillRect(0,0,512,128);g.fillStyle='#006a4e';g.fillRect(0,0,512,30);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=font(22);g.fillText('বাংলাদেশ রেলওয়ে',256,16,500);g.fillStyle='#111';g.font=font(54);g.fillText(bnNm,256,68,490);g.font='700 22px sans-serif';g.fillText(enNm,256,110,490)},1,0);
 if(key)signCache[key]=t; return t;
}
function signTex(i){return signTexRaw(names[i],en[i],codes?codes[i]:'')}
function signTexCode(c){return signTexRaw(STN[c][0],STN[c][1],c)}
/* trackside signal */
const stnSigPost=box(stn,.16,5,.16,0x59636b,2.75,2.5,14);
const stnSigBox=box(stn,.6,1.55,.28,0x15181c,2.75,5.25,14);
const lampMeshes=[0,1,2].map(i=>add(stn,new T.SphereGeometry(.2,12,8),new T.MeshBasicMaterial({color:0x222222}),2.75,5.72-i*.47,14));
const L=lampMeshes.map(m=>m.material);
const home=stn.clone(); S.add(home);
/* Kamalapur uses only the real model: drop the generic platform, red roof, poles, sign and flag copied from stn (keep stop marks and signal) */
[0,1,2,3,4,5,6,10,11,12,13].map(i=>home.children[i]).forEach(o=>home.remove(o));
const homeExtras=home.children.slice();
/* reusable pass-through station (always green signal, no yellow stop mark) */
const passStn=stn.clone(), pzd=new T.Group(); S.add(passStn); passStn.visible=false;
const pSign=passStn.children[stn.children.indexOf(sign)];
[stopMarkA,stopMarkB,stopMarkC].forEach(m=>{passStn.children[stn.children.indexOf(m)].visible=false});
lampMeshes.forEach((m,i)=>{passStn.children[stn.children.indexOf(m)].material=new T.MeshBasicMaterial({color:i==2?0x2ee37a:0x222222})});
const partsOf=g=>{const mp=o=>g.children[stn.children.indexOf(o)];return{plat:mp(stnPlat),roof:mp(stnRoof),poles:stnPoles.map(mp),stopA:mp(stopMarkA),stopB:mp(stopMarkB),stopC:mp(stopMarkC),signPost:mp(stnSignPost),sign:mp(sign),flagPole:mp(stnFlagPole),flag:mp(stnFlag),sigPost:mp(stnSigPost),sigBox:mp(stnSigBox),lamps:lampMeshes.map(mp)}};
stnParts=partsOf(stn); passParts=partsOf(passStn);
const pStnLight=new T.PointLight(0xffd07a,0,38,1.5); pStnLight.position.set(3,4.8,-18); passStn.add(pStnLight);
let passList=[], islandList=[], passCode='', passedSet=new Set(), passCur=null;
stn.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
passStn.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
const stnLight=new T.PointLight(0xffd07a,0,38,1.5); stnLight.position.set(3,4.8,-18); stn.add(stnLight);
const homeLight=new T.PointLight(0xffd07a,0,110,1.2); homeLight.position.set(8.5,5.5,-24);
/* Kamalapur station: pointed-arch parasol shells on slim columns */
let kmWin; const kmG=new T.Group(); kmG.position.x=-2.7; home.add(kmG); kmG.add(homeLight);
const KMT=[]; const KP=[[-21.8,-4.8,-424.8,15.2],[5.2,22.2,-424.8,15.2],[32.2,49.2,-424.8,15.2],[59.2,70.2,-424.8,15.2],[-21.8,91.2,-450.2,-424.8],[-21.8,-0.8,-513.2,-450.2],[11.2,91.2,-513.2,-450.2],[-21.8,-0.8,-583.8,-513.2],[-21.8,15.8,-616.2,-583.8],[-21.8,11.2,-636.8,-616.2],[-21.8,-7.2,-805.2,-636.8],[5.2,11.2,-805.2,-636.8],[-21.8,-7.8,-886.2,-805.2],[5.2,11.2,-886.2,-805.2],[-21.8,-7.8,-900.8,-886.2]];
{
 /* real Kamalapur canopy from the owner's SketchUp model (packed: instanced vaults + baked parts + trees) */
 {
  const KM = window.KM;
  const kmM=new T.MeshStandardMaterial({color:0xdcd6cb,roughness:.92,metalness:.02,side:T.DoubleSide,vertexColors:true});
  const f32=(o,n)=>new Float32Array(KB.slice(o,o+n*4)), i8=(o,n)=>{const s=new Int8Array(KB,o,n),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=s[i]/127;return r};
  const mk=(r,shade)=>{
   const g=new T.BufferGeometry(), p=f32(r.p,r.nv*3), n=i8(r.n,r.nv*3), c=new Float32Array(r.nv*3);
   let y0=1e9, y1=-1e9; for(let i=1;i<p.length;i+=3){if(p[i]<y0)y0=p[i];if(p[i]>y1)y1=p[i]}
   const span=Math.max(.5,y1-y0);
   for(let i=0;i<r.nv;i++){
    const py=p[i*3+1], ny=Math.abs(n[i*3+1]), t=Math.max(0,Math.min(1,(py-y0)/span));
    const k=shade==='roof'?.62+.34*t+.04*ny:shade==='bake'?.78+.18*Math.min(1,py/16)+.04*ny:.86+.12*t;
    c[i*3]=k*.96; c[i*3+1]=k*.94; c[i*3+2]=k*.89;
   }
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setAttribute('color',new T.BufferAttribute(c,3));return g;
  };
  const m4=new T.Matrix4(), edgePos=[], ev=new T.Vector3();
  for(const r of KM.inst){
   const isRoof=r.nv===336, g=mk(r,isRoof?'roof':'pillar'), im=new T.InstancedMesh(g,kmM,r.ni), a=f32(r.m,r.ni*12);
   const ep=(isRoof||r.nv===534||r.nv===447)?new T.EdgesGeometry(g,18).attributes.position.array:null;
   for(let i=0;i<r.ni;i++){
    const q=a.subarray(i*12,i*12+12);m4.set(q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7],q[8],q[9],q[10],q[11],0,0,0,1);im.setMatrixAt(i,m4);
    if(ep)for(let j=0;j<ep.length;j+=3){ev.set(ep[j],ep[j+1],ep[j+2]).applyMatrix4(m4);edgePos.push(ev.x,ev.y,ev.z)}
   }
   im.instanceMatrix.needsUpdate=true; im.frustumCulled=false; kmG.add(im);
  }
  kmG.add(new T.Mesh(mk(KM.bake,'bake'),kmM));
  if(edgePos.length){const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(edgePos,3));kmG.add(new T.LineSegments(eg,new T.LineBasicMaterial({color:0x58534a,transparent:true,opacity:.45})))}
  /* real Kamalapur terminal parasol shells (Component_2..9 from kamlapur 3D.dae) */
  const pf32=(o,n)=>new Float32Array(KP_BIN.slice(o,o+n*4)), pu16=(o,n)=>new Uint16Array(KP_BIN.slice(o,o+n*2));
  for(const r of KP_PARTS){
   const g0=new T.BufferGeometry();
   g0.setAttribute('position',new T.BufferAttribute(pf32(r.p,r.nv*3),3)); g0.setIndex(new T.BufferAttribute(pu16(r.ix,r.nt*3),1));
   const g=g0.toNonIndexed(), p=g.attributes.position.array, nv=p.length/3, c=new Float32Array(nv*3);
   for(let i=0;i<nv;i++){const t=Math.max(0,Math.min(1,p[i*3+2]/25)), k=.72+.26*t; c[i*3]=k*.96; c[i*3+1]=k*.94; c[i*3+2]=k*.89}
   g.computeVertexNormals(); g.setAttribute('color',new T.BufferAttribute(c,3));
   const im=new T.InstancedMesh(g,kmM,r.ni), a=pf32(r.m,r.ni*12);
   for(let i=0;i<r.ni;i++){const q=a.subarray(i*12,i*12+12);m4.set(q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7],q[8],q[9],q[10],q[11],0,0,0,1);im.setMatrixAt(i,m4)}
   im.instanceMatrix.needsUpdate=true; im.frustumCulled=false; kmG.add(im);
  }
 }
 /* Station yard gravel/concrete bed so no green grass shows between tracks and platforms */
 const kmYard=box(kmG,98,.06,455,0x4e4f4b,24.5,.03,-210); kmYard.receiveShadow=true;
 const kmFloor = _usePBR
  ? window.RailGraphics.createPBRMaterial({map:'assets/textures/platform_albedo.jpg',normalMap:'assets/textures/platform_normal.jpg',roughness:.88,metalness:.03})
  : tex(128,128,g=>{g.fillStyle='#c4bdae';g.fillRect(0,0,128,128);g.strokeStyle='rgba(0,0,0,.08)';g.lineWidth=2;for(let i=0;i<128;i+=32){g.strokeRect(i,0,32,128);g.strokeRect(0,i,128,32)}},1,0);
 if(kmFloor.map) kmFloor.map.wrapS=kmFloor.map.wrapT=T.RepeatWrapping;
 for(const [x0,x1,z0,z1] of KP){const w=x1-x0,dp=z1-z0,sl=box(kmG,w,.9,dp,[platEdge,platEdge,kmFloor,platEdge,platEdge,platEdge],(x0+x1)/2,.45,(z0+z1)/2),uv=sl.geometry.attributes.uv;for(let i=8;i<12;i++)uv.setXY(i,uv.getX(i)*w/3.6,uv.getY(i)*dp/3.85);uv.needsUpdate=true;sl.receiveShadow=true}
 const winEm=document.createElement('canvas');winEm.width=512;winEm.height=128;
 {const g=winEm.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,512,128);g.fillStyle='#ffd988';for(let i=0;i<12;i++)for(const y of[14,72])g.fillRect(i*43+9,y+4,24,34)}
 const winEmT=new T.CanvasTexture(winEm);winEmT.encoding=T.sRGBEncoding;
 kmWin=tex(512,128,g=>{g.fillStyle='#a5533d';g.fillRect(0,0,512,128);for(let i=0;i<12;i++)for(const y of[14,72]){g.fillStyle='#eee8da';g.fillRect(i*43+5,y,32,42);g.fillStyle='#243942';g.fillRect(i*43+9,y+4,24,34)}},1,0,{emissive:new T.Color(0xffcf70),emissiveMap:winEmT,emissiveIntensity:0});
 for(let z=-240;z<=0;z+=20)addLamp(kmG,6.2,z);
 for(let z=-240;z<=0;z+=24)addLamp(kmG,-5.8,z);
 for(let z=-236;z<=-8;z+=19)addBench(kmG,7.2,z);
 {let ks=9173;const kr=()=>(ks=(ks*16807+11)%2147483647)/2147483647;addPax(kmG,kr,36,6.0,9.5,-240,236)}
 box(kmG,.22,.85,2.8,0x22252a,5.6,3.4,-28);
 plane(kmG,2.6,.7,label('ঢাকা ⇄ রাজশাহী','#0f3d2e','#ffd400',256,64),5.47,3.4,-28,-Math.PI/2);
 for(const tx of[24.7,29.7,51.7,56.7]){
  for(const s of[-.95,.18,.95])box(kmG,.11,.14,420,0x787e86,tx+s,.21,-200);
  for(let z=-405;z<=12;z+=1.8)box(kmG,2.5,.09,.24,0xa5a29a,tx,.09,z);
 }
 for(const z of[-14,-30,-46,-62]){const pc=coach.clone();pc.position.set(24.7,0,z);kmG.add(pc)}
 for(const z of[-22,-38,-54]){const pc=coach.clone();pc.position.set(56.7,0,z);kmG.add(pc)}
 box(kmG,.18,1.9,16.2,0x16241d,5.88,3.5,-14);
 for(const pz of[-20.5,-7.5])box(kmG,.12,2.7,.12,0x3b444b,5.88,2.25,pz);
 plane(kmG,16,1.8,tex(1024,112,g=>{g.fillStyle='#0b5d40';g.fillRect(0,0,1024,112);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=font(54);g.fillText('কমলাপুর রেলওয়ে স্টেশন',512,42,980);g.font='700 24px sans-serif';g.fillText('KAMALAPUR RAILWAY STATION, DHAKA',512,90,980)},1,0),5.78,3.5,-14,-Math.PI/2);
 home.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
}
/* track shape: real bearings squeezed into game distance; straight at platforms and the bridge */
let GM=[],PX,PZ,PA,bs0,x0=0,z0=0,a0=0,ld=null,codes,dep,el=0;
const clock=()=>dep+Math.max(0,el-5)/SPH, hm=m=>{m=Math.floor(m)%1440;return bn((m/60|0)%12||12)+':'+(m%60<10?'০':'')+bn(m%60)};
const late=()=>{const x=Math.round(clock()-dep-run.slice(0,n+1).reduce((a,b)=>a+b));return x?bn(Math.abs(x))+' মিনিট '+(x>0?'দেরি':'আগে'):'ঠিক সময়ে'};
const D=Math.PI/180, mix=(A,i,t)=>A[i]+(A[i+1]-A[i])*t, gapOf=k=>Math.max(k==JAMUNA?1300:600,(run[k]*SPH-20)*25);
const kmAt=s=>{let k=1;while(k<END&&s>GM[k])k++;const f=Math.max(0,Math.min(1,(s-GM[k-1])/(GM[k]-GM[k-1])));return RK[codes[k-1]]*(1-f)+RK[codes[k]]*f};
const sAtKm=km=>{
 let k=1;
 if(rev){while(k<END&&km<RK[codes[k]])k++;}
 else{while(k<END&&km>RK[codes[k]])k++;}
 const a=RK[codes[k-1]],b=RK[codes[k]];
 return b===a?GM[k-1]:GM[k-1]+(GM[k]-GM[k-1])*(km-a)/(b-a);
};
function dblOffset(s){
 const ds=dblSideOf(); let t=0;
 for(const p of islandList){
  const a=p.s-118, b=p.s+18;
  if(s>=a&&s<=b){t=1;break}
  if(s>a-65&&s<a)t=Math.max(t,.5-.5*Math.cos(Math.PI*(s-(a-65))/65));
  else if(s>b&&s<b+65)t=Math.max(t,.5+.5*Math.cos(Math.PI*(s-b)/65));
 }
 return ds*(5+3.9*t);
}
function inStnZone(l,s,sMark,sSide,bOff,pr){
 const lMin=(sSide>0?-16:-(44+bOff))-pr, lMax=(sSide>0?(44+bOff):16)+pr;
 return l>lMin&&l<lMax&&s>sMark-125-pr&&s<sMark+28+pr;
}
function lay(){
 ({codes,dep}=route(pick)); GM=[FRONT]; for(let k=1;k<=END;k++)GM[k]=GM[k-1]+gapOf(k);
 const A=RK[codes[JAMUNA-1]], rawBs=GM[JAMUNA-1]+(GM[JAMUNA]-GM[JAMUNA-1])*(120-A)/(RK[codes[JAMUNA]]-A);
 bs0=bs=rev?Math.max(GM[JAMUNA-1]+150,Math.min(GM[JAMUNA]-950,rawBs-800)):rawBs;
 const stopSet=new Set(codes); passCode=''; passedSet=new Set(); passCur=null;
 passList=ALL_STN.filter(c=>!stopSet.has(c)).map(code=>({code,s:sAtKm(RK[code]),km:RK[code]})).filter(p=>!GM.some(m=>Math.abs(p.s-m)<220)&&!(p.s>bs0-160&&p.s<bs0+960)&&!(codes[END]==='ka'&&GM[END]-p.s<520));
 islandList=[];
 for(let k=1;k<=END;k++){const c=codes[k];if(isIsland(c,sideOf(c)))islandList.push({code:c,s:GM[k]})}
 for(const p of passList){if(isIsland(p.code,sideOf(p.code)))islandList.push(p)}
 flyList=[1.4,5.8,10.6,15.2].map(km=>{
  const s=sAtKm(km);
  return GM.some(m=>Math.abs(s-m)<140)||passList.some(p=>Math.abs(s-p.s)<140)||codes[END]==='ka'&&GM[END]-s<520?-1:s;
 }).filter(s=>s>0);
 const len=Math.ceil((GM[END]+1400)/2); PX=new Float64Array(len);PZ=new Float64Array(len);PA=new Float64Array(len);
 const km0=Math.max(0,Math.min(RB.length-1.001,RK[codes[0]])), j0=km0|0, flip=rev?Math.PI:0;
 let x=0,z=0,a=-mix(RB,j0,km0-j0)*D+flip;
 for(let i=0;i<len;i++){
  const s=i*2-500, km=Math.max(0,Math.min(RB.length-1.001,kmAt(s))), j=km|0, want=-mix(RB,j,km-j)*D+flip;
  if(!(s>bs0-20&&s<bs0+820)&&!GM.some(m=>s>m-120&&s<m+20)&&!passList.some(p=>s>p.s-110&&s<p.s+20)) a+=Math.max(-.009,Math.min(.009,(want-a)*.03));
  PX[i]=x+=Math.sin(a)*2; PZ[i]=z+=Math.cos(a)*2; PA[i]=a;
 }
 ld=null;
}
const sample=s=>{const u=Math.max(0,Math.min(PX.length-1.001,(s+500)/2)),i=u|0,t=u-i;return[mix(PX,i,t),mix(PZ,i,t),mix(PA,i,t)]};
/* point at track distance s, l metres to the side, seen from the loco */
function pose(s,l=0){const [x,z,a]=sample(s),dx=x-x0,dz=z-z0,c=Math.cos(a0),q=Math.sin(a0),b=a-a0;return[dx*c-dz*q+l*Math.cos(b),dx*q+dz*c-l*Math.sin(b),b]}
function place(o,s,l=0,yaw=0){const [x,z,a]=pose(s,l);o.position.x=x;o.position.z=z;o.rotation.y=a+yaw}
const V=new T.Vector3(),V2=new T.Vector3(),ONE=new T.Vector3(1,1,1),UP=new T.Vector3(0,1,0),rot=new T.Quaternion();
function track(){
 const tab=[];for(let j=0;j<=300;j++)tab[j]=pose(d+j*3-450);
 for(const [p,b,x,y] of bends){const q=p.array;for(let i=0;i<q.length;i+=3){const [px,pz,a]=tab[Math.round((b[i+2]+450)/3)],l=b[i]+x;q[i]=px+l*Math.cos(a);q[i+1]=b[i+1]+y;q[i+2]=pz-l*Math.sin(a)}p.needsUpdate=true}
 for(let i=0;i<1200;i++){const [x,z,a]=pose(d+i*.75-450-d%.75);rot.setFromAxisAngle(UP,a);
  for(const s of[0,-1,1]){mx.compose(V.set(x+s*.95*Math.cos(a),s?.18:.09,z-s*.95*Math.sin(a)),rot,ONE); if(s)cl.setMatrixAt(i*2+(s>0?1:0),mx); else sl.setMatrixAt(i,mx)}}
 const rs=[-.95,.18,.95];
 for(let j=0;j<300;j++){
  const sMid=d+j*3-450+1.5, km=kmAt(sMid), okEnd=rev?(sMid<=GM[END]+22):(sMid>=-420), isDual=km<204.1, isDbl=okEnd&&(km<33.1||(km>=204.1&&km<218.4));
  const [x1,z1]=tab[j], [x2,z2]=tab[j+1], mx0=(x1+x2)*.5, mz0=(z1+z2)*.5, ang=Math.atan2(x2-x1,z2-z1), ca=Math.cos(ang), sa=Math.sin(ang);
  rot.setFromAxisAngle(UP,ang);
  mx.compose(V.set(mx0+.18*ca,.21,mz0-.18*sa),rot,isDual?ONE:ZERO); mgRail.setMatrixAt(j,mx);
  const p1=pose(sMid-1.5,dblOffset(sMid-1.5)), p2=pose(sMid+1.5,dblOffset(sMid+1.5));
  const bx=(p1[0]+p2[0])*.5, bz=(p1[1]+p2[1])*.5, bang=Math.atan2(p2[0]-p1[0],p2[1]-p1[1]), bca=Math.cos(bang), bsa=Math.sin(bang), bLen=Math.max(1,Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/3);
  rot.setFromAxisAngle(UP,bang);
  mx.compose(V.set(bx,.03,bz),rot,isDbl?V2.set(1,1,bLen):ZERO); bal2.setMatrixAt(j,mx);
  for(let k=0;k<3;k++){mx.compose(V.set(bx+rs[k]*bca,.21,bz-rs[k]*bsa),rot,(isDbl&&(k!==1||isDual))?V2.set(1,1,bLen):ZERO); r2.setMatrixAt(j*3+k,mx)}
 }
 for(let i=0;i<600;i++){
  const s=d+i*1.5-450-d%1.5, km=kmAt(s), okEnd=rev?(s<=GM[END]+22):(s>=-420), isDbl=okEnd&&(km<33.1||(km>=204.1&&km<218.4));
  const [x,z]=pose(s,dblOffset(s)), [xN,zN]=pose(s+.5,dblOffset(s+.5));
  rot.setFromAxisAngle(UP,Math.atan2(xN-x,zN-z));
  mx.compose(V.set(x,.09,z),rot,isDbl?ONE:ZERO); sl2.setMatrixAt(i,mx);
 }
 sl.instanceMatrix.needsUpdate=cl.instanceMatrix.needsUpdate=mgRail.instanceMatrix.needsUpdate=bal2.instanceMatrix.needsUpdate=sl2.instanceMatrix.needsUpdate=r2.instanceMatrix.needsUpdate=true;
 for(const [c,o] of cars)place(c,d+o);
}
/* small route map */
const mc=$('map').getContext('2d'), MP=[[0,0]];
for(const b of RB){const [x,y]=MP[MP.length-1];MP.push([x+Math.sin(b*D),y+Math.cos(b*D)])}
const xs=MP.map(p=>p[0]),ys=MP.map(p=>p[1]),lx=Math.min(...xs),hy=Math.max(...ys),sc=Math.min(310/(Math.max(...xs)-lx),110/(hy-Math.min(...ys)));
const at=km=>{const i=km|0,t=km-i;return[15+(mix(MP.map(p=>p[0]),i,t)-lx)*sc,22+(hy-mix(MP.map(p=>p[1]),i,t))*sc]};
 let _mapLast=0;
 function map(now){
 const g=mc, ss=new Set(codes), kmNow=kmAt(d), tm=(now||performance.now())*.001;
 /* Clean RailsMaps-style moving map centered on the train — no grid lines, wide zoom */
 const [cx0,cy0]=at(kmNow), zoom=5.2;
 const toView=km=>{const [wx,wy]=at(km);return[170+(wx-cx0)*zoom,74+(wy-cy0)*zoom]};
 g.clearRect(0,0,340,170);
 /* clip map viewport above bottom footer bar */
 g.save();
 g.beginPath(); g.rect(0,0,340,144); g.clip();
 /* subtle dark base matching RailsMaps.com Bangladesh map */
 g.fillStyle='#0c131d'; g.fillRect(0,0,340,144);
 /* connecting Bangladesh Railway branch lines (RailsMaps.com style: DG/MG/BG junctions) */
 const branches=[
  ['ka', 60, -18, '#f59e0b', 'নারায়ণগঞ্জ'],        // Dhaka -> Narayanganj (MG/DG)
  ['to', 105, -22, '#f59e0b', 'চট্টগ্রাম / সিলেট'],  // Tongi -> Bhairab / Chattogram (MG)
  ['jo', 62, -78, '#f59e0b', 'ময়মনসিংহ'],         // Joydebpur -> Mymensingh (MG)
  ['jm', -14, -52, '#a855f7', 'সিরাজগঞ্জ'],       // Jamtail -> Sirajganj (DG)
  ['is', -55, 62, '#22c55e', 'খুলনা / দর্শনা'],    // Ishwardi -> Khulna (BG)
  ['is', -35, -75, '#22c55e', 'পার্বতীপুর'],       // Ishwardi -> Parbatipur (BG)
  ['ra', -72, -16, '#22c55e', 'চাঁপাইনবাবগঞ্জ']     // Rajshahi -> Chapainawabganj (BG)
 ];
 g.save(); g.lineCap='round';
 for(const [code,dx,dy,col,lbl] of branches){
  if(RK[code]==null)continue;
  const [bx,by]=toView(RK[code]), ex=bx+dx*zoom, ey=by+dy*zoom;
  if(Math.max(bx,ex)<-60||Math.min(bx,ex)>400||Math.max(by,ey)<-40||Math.min(by,ey)>184)continue;
  g.strokeStyle=col; g.globalAlpha=.42; g.lineWidth=2.6;
  g.beginPath(); g.moveTo(bx,by); g.lineTo(ex,ey); g.stroke();
  /* branch direction label near edge */
  const mx=bx+dx*zoom*.42, my=by+dy*zoom*.42;
  if(mx>22&&mx<318&&my>14&&my<132){
   g.globalAlpha=.75; g.fillStyle=col; g.font=font(10); g.textAlign='center'; g.textBaseline='middle';
   g.fillText(lbl,mx,my);
  }
 }
 g.restore();
 /* main Dhaka–Rajshahi track segments (color-coded by gauge like railsmaps.com/bangladesh) */
 const segs=[[0,33.1,'#22d3ee',5.6],[33.1,204.1,'#a855f7',4.2],[204.1,218.4,'#22c55e',5.6],[218.4,RK.ra,'#16a34a',4.2]];
 for(const [a,b,col,lw] of segs){
  g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';g.lineJoin='round';g.beginPath();
  for(let k=a;k<b;k+=1.5)g.lineTo(...toView(k)); g.lineTo(...toView(b)); g.stroke();
 }
 /* animated GPS route flow pulse toward next stop */
 {const nxtKm=(codes[n]&&RK[codes[n]]!=null)?RK[codes[n]]:(rev?0:RK.ra), k0=rev?nxtKm:kmNow, k1=rev?kmNow:nxtKm;
  if(k1>k0+.2){
   g.save();
   g.strokeStyle='rgba(255,255,255,0.68)'; g.lineWidth=2.4; g.setLineDash([7,9]); g.lineDashOffset=rev?tm*28:-tm*28;
   g.beginPath();
   for(let k=k0;k<k1;k+=1.2)g.lineTo(...toView(k)); g.lineTo(...toView(k1));
   g.stroke();
   g.restore();
  }
 }
 /* draw station dots & collision-culled Bangla names (priority: next > stops > pass-through) */
 g.textBaseline='middle';
 const stnPts=[];
 for(const c of ALL_STN){
  const km=RK[c], [x,y]=toView(km);
  if(x<-30||x>370||y<-16||y>154)continue;
  const isStop=ss.has(c), isNext=codes[n]===c;
  if(isNext){
   const np=(tm*1.4)%1;
   g.save(); g.strokeStyle=`rgba(52,211,153,${((1-np)*.7).toFixed(2)})`; g.lineWidth=2;
   g.beginPath(); g.arc(x,y,6+np*10,0,Math.PI*2); g.stroke(); g.restore();
  }
  dot(g,x,y,isNext?5.5:isStop?4.2:2.6,isNext?'#34d399':isStop?'#d1fae5':'#64748b');
  stnPts.push({c,x,y,isStop,isNext,pri:isNext?3:isStop?2:1});
 }
 stnPts.sort((a,b)=>b.pri-a.pri);
 const placed=[];
 for(const p of stnPts){
  if(p.x<28||p.x>312||p.y<14||p.y>132)continue;
  g.font=font(p.isNext?13:p.isStop?12:10);
  const w=Math.max(46,(STN[p.c][0].length*6.8)+10);
  let ly=null;
  for(const offY of[-14,15,-26,26]){
   const cy=p.y+offY;
   if(cy<11||cy>133)continue;
   const box0=[p.x-w/2,p.x+w/2,cy-8,cy+8];
   if(!placed.some(b=>!(box0[1]<b[0]||box0[0]>b[1]||box0[3]<b[2]||box0[2]>b[3]))){ly=cy;placed.push(box0);break}
  }
  if(ly==null)continue;
  g.textAlign='center';
  g.lineWidth=3; g.strokeStyle='rgba(8,13,22,0.94)';
  g.strokeText(STN[p.c][0],p.x,ly);
  g.fillStyle=p.isNext?'#34d399':p.isStop?'#f1f5f9':'#94a3b8';
  g.fillText(STN[p.c][0],p.x,ly);
 }
 /* hazard markers on radar map */
 if(typeof hazards!='undefined'&&hazards.length){
  for(const hz of hazards){
   if(hz.cleared||hz.hit)continue;
   const [hx,hy]=toView(kmAt(hz.s));
   if(hx<6||hx>334||hy<6||hy>138)continue;
   const col=hz.type==='sabotage'?'#ff3b4d':hz.type==='tree'?'#f59e0b':'#fb923c';
   const p=(tm*1.8)%1;
   g.save(); g.strokeStyle=col; g.globalAlpha=(1-p)*.7; g.lineWidth=1.8;
   g.beginPath(); g.arc(hx,hy,4+p*7,0,Math.PI*2); g.stroke(); g.restore();
   dot(g,hx,hy,3.8,col);
  }
 }
 /* GTA-style pulsing sonar + directional player train blip at center */
 {const [px,py]=toView(kmNow), [px2,py2]=toView(rev?Math.max(0,kmNow-2):Math.min(RK.ra,kmNow+2)), ang=Math.atan2(py2-py,px2-px);
  const p1=(tm*1.15)%1, p2=(tm*1.15+.5)%1;
  for(const p of [p1,p2]){
   g.save(); g.strokeStyle=`rgba(244,42,65,${((1-p)*.65).toFixed(2)})`; g.lineWidth=2;
   g.beginPath(); g.arc(px,py,7+p*14,0,Math.PI*2); g.stroke(); g.restore();
  }
  dot(g,px,py,7.5,'#f42a41');
  g.save(); g.translate(px,py); g.rotate(ang); g.fillStyle='#ffffff';
  g.beginPath(); g.moveTo(4.2,0); g.lineTo(-2.8,-3); g.lineTo(-1.3,0); g.lineTo(-2.8,3); g.closePath(); g.fill(); g.restore();
 }
 g.restore();
 /* bottom footer bar (unchanged design) */
 g.fillStyle='rgba(6,12,22,0.82)'; g.fillRect(0,144,340,26);
 const gTxt=kmNow<33.1?'ডুয়েল গেজ · ডাবল লাইন':kmNow<204.1?'ডুয়েল গেজ · সিঙ্গেল লাইন':kmNow<218.4?'ব্রড গেজ · ডাবল লাইন':'ব্রড গেজ · সিঙ্গেল লাইন';
 g.fillStyle='#9fb0a8';g.font=font(15);g.textAlign='center';g.textBaseline='alphabetic';g.fillText(gTxt,170,162);
 g.fillStyle='#8a948e';g.font=font(16);g.textAlign='right';g.fillText('ঢাকা',334,162);g.textAlign='left';g.fillText('রাজশাহী',6,162);
}
/* ===== Missions, Action Hazards & Sparks ===== */
let activeMission=null, hp=100, derailed=false, shake=0, dmgFlash=0, ltFlash=0, ltTimer=5, stormOn=false;
let hazards=[], actTarget=null, bridgeFast=false, bridgeSafeDone=false, missionEnded=false, toastTmr=0, radioTmr=0, freeHazardWarn=false;
let crTruck, crHazX=0, treeHaz, sabHaz, flareA, flareB, flareLight, sparkGeo, sparkPos, sparkVel, sparkLife, sparkPoints;
const SPARK_N=90;
{
 /* stalled truck on level crossing */
 crTruck=new T.Group();
 box(crTruck,4.4,1.2,1.9,0xd97706,0,.9,0);
 box(crTruck,1.5,1.25,1.8,0x1d4ed8,1.5,1.5,0);
 box(crTruck,2.6,1.1,1.75,0x92400e,-.9,1.85,0);
 box(crTruck,.12,.35,1.4,0xcbd5e1,2.22,1.58,0);
 for(const x of[-1.3,1.3])for(const z of[-.95,.95])cyl(crTruck,.42,.24,DARK,x,.42,z,'z');
 for(const z of[-.7,.7])add(crTruck,new T.SphereGeometry(.12,6,5),hlM,2.25,.85,z);
 crTruck.visible=false; cr.add(crTruck);

 /* fallen tree across track */
 treeHaz=new T.Group();
 const trLog=add(treeHaz,new T.CylinderGeometry(.38,.52,11,9),barkM,0,.78,0);
 trLog.rotation.z=Math.PI/2+.08; trLog.rotation.y=.14;
 for(let k=0;k<5;k++){
  const br0=add(treeHaz,new T.CylinderGeometry(.08,.18,2.8,6),barkM,(k-2)*1.6,1.25,(k%2?.5:-.5));
  br0.rotation.set(.4*(k%2?1:-1),k*.7,(k-2)*.35);
 }
 for(let k=0;k<7;k++){
  const lf=add(treeHaz,canopyGeos[k%3],leafMats[k%4],(k-3)*1.15,1.45+(k%2)*.4,(k%3-1)*.85);
  lf.scale.set(1.1+.25*(k%2),.75+.15*(k%3),1.15);
 }
 const tGlow=add(treeHaz,new T.SphereGeometry(.32,8,6),new T.MeshBasicMaterial({color:0xf59e0b}),0,2.35,0);
 tGlow.userData.isWarn=true;
 treeHaz.traverse(o=>{if(o.isMesh&&!o.userData.isWarn){o.castShadow=true;o.receiveShadow=true}});
 treeHaz.visible=false; S.add(treeHaz);

 /* sabotage site: broken/bent rail + warning debris + twin pulsing red flares */
 sabHaz=new T.Group();
 box(sabHaz,3.6,.22,2.2,0x3f3730,0,.18,0);
 for(const s of[-1,1]){
  const bentR=box(sabHaz,.14,.16,5.2,0x7b4a2d,s*1.05,.38,0);
  bentR.rotation.y=s*.28; bentR.rotation.z=s*.22;
  const flBase=cyl(sabHaz,.09,.48,0xdc2626,s*1.15,.36,3.2);
  flBase.rotation.x=.22;
 }
 for(let i=0;i<3;i++)box(sabHaz,2.4,.14,.28,0x857f74,(i-1)*.35,.22,(i-1)*1.4).rotation.y=(i-1)*.35;
 const fMat=new T.MeshBasicMaterial({color:0xff2838});
 flareA=add(sabHaz,new T.SphereGeometry(.42,10,8),fMat,-1.15,.72,3.25);
 flareB=add(sabHaz,new T.SphereGeometry(.42,10,8),fMat,1.15,.72,3.25);
 const fHaloM=new T.MeshBasicMaterial({color:0xff3040,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false});
 flareA.add(new T.Mesh(new T.SphereGeometry(1.3,10,8),fHaloM));
 flareB.add(new T.Mesh(new T.SphereGeometry(1.3,10,8),fHaloM));
 flareLight=new T.PointLight(0xff2030,2.8,42,1.3); flareLight.position.set(0,1.4,3.4); sabHaz.add(flareLight);
 sabHaz.visible=false; S.add(sabHaz);

 /* spark burst particles (impacts, derailment, emergency brake) */
 sparkPos=new Float32Array(SPARK_N*3);
 sparkVel=new Float32Array(SPARK_N*3);
 sparkLife=new Float32Array(SPARK_N);
 sparkGeo=new T.BufferGeometry();
 sparkGeo.setAttribute('position',new T.BufferAttribute(sparkPos,3));
 sparkPoints=new T.Points(sparkGeo,new T.PointsMaterial({color:0xffc145,size:.48,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false}));
 sparkPoints.visible=false; S.add(sparkPoints);
}
function spawnSparks(cnt,x,y,z,spd=9){
 let left=cnt;
 for(let i=0;i<SPARK_N&&left>0;i++){
  if(sparkLife[i]<=0){
   sparkPos[i*3]=x+(Math.random()-.5)*1.4;
   sparkPos[i*3+1]=y+Math.random()*.5;
   sparkPos[i*3+2]=z+(Math.random()-.5)*.9;
   sparkVel[i*3]=(Math.random()-.5)*spd*1.4;
   sparkVel[i*3+1]=2.5+Math.random()*spd*.85;
   sparkVel[i*3+2]=(Math.random()-.5)*spd*1.1;
   sparkLife[i]=.35+Math.random()*.55;
   left--;
  }
 }
 sparkPoints.visible=true;
}
function updateSparks(dt){
 let alive=0;
 const a=sparkGeo.attributes.position.array;
 for(let i=0;i<SPARK_N;i++){
  if(sparkLife[i]<=0){a[i*3+1]=-99;continue}
  sparkLife[i]-=dt;
  if(sparkLife[i]<=0){a[i*3+1]=-99;continue}
  alive++;
  sparkVel[i*3+1]-=18*dt;
  a[i*3]+=sparkVel[i*3]*dt;
  a[i*3+1]=Math.max(.08,a[i*3+1]+sparkVel[i*3+1]*dt);
  a[i*3+2]+=sparkVel[i*3+2]*dt;
 }
 sparkPoints.visible=alive>0;
 if(alive>0)sparkGeo.attributes.position.needsUpdate=true;
}
function showToast(txt){
 const el=$('toast'); if(!el)return;
 el.textContent=txt; el.hidden=false;
 clearTimeout(toastTmr); toastTmr=setTimeout(()=>{el.hidden=true},3400);
}
function notifyBadges(list){
 if(!list||!list.length)return;
 showToast(`🏅 নতুন ব্যাজ: ${list[0].ico} ${list[0].nm}`);
}
function showRadio(title,sub,dur=5.5){
 const el=$('radio'); if(!el)return;
 $('rd-t').textContent=title; $('rd-s').textContent=sub; el.hidden=false;
 clearTimeout(radioTmr); radioTmr=setTimeout(()=>{el.hidden=true},dur*1000);
 radioBeep();
}
function buildHazards(){
 hazards=[];
 if(activeMission&&activeMission.hazards){
  for(const h of activeMission.hazards){
   if(h.leg<1||h.leg>END)continue;
   const s=GM[h.leg-1]+(GM[h.leg]-GM[h.leg-1])*h.frac;
   hazards.push({type:h.type,leg:h.leg,s,warned:false,cleared:false,hit:false,x:0});
  }
 }
}
function syncCareerUI(){
 if(!window.RailMissions)return;
 const RM=window.RailMissions, rk=RM.getRank(), nxt=RM.getNextRank();
 if($('rk-pill'))$('rk-pill').textContent=`${rk.bn} · ${bn(RM.state.xp)} XP`;
 const doneCnt=RM.MISSIONS.filter(m=>RM.state.completed[m.id]).length;
 if($('ms-prog'))$('ms-prog').textContent=`${bn(doneCnt)}/${bn(RM.MISSIONS.length)}`;
 if($('depot-grid')){
  const locos=[['6602','৬৬০২','ব্রডগেজ · ডিজেল-ইলেকট্রিক','ব্যবহৃত হচ্ছে'],['3005','৩০০৫','ব্লু-ক্রিম এক্সপ্রেস সিরিজ','৩★ হলে আনলক'],['6500','৬৫০০','ইয়ার্ড ও লোকাল সিরিজ','৭★ হলে আনলক']];
  $('depot-grid').innerHTML=locos.map(([id,num,desc,req])=>{
   const unl=RM.getLocoUnlocked(id);
   return `<div class='w-loco ${id==='6602'?'act':unl?'':'lk'}'><b>${num}</b><span>${desc}</span><em>${id==='6602'?'ব্যবহৃত হচ্ছে':unl?'আনলক হয়েছে':req}</em></div>`;
  }).join('');
 }
}
function renderMissionsModal(){
 if(!window.RailMissions||!$('mm-grid'))return;
 const RM=window.RailMissions, stars=RM.getTotalStars();
 $('mm-sub').textContent=`মোট অর্জিত স্টার: ${bn(stars)}★ · স্টার বাড়িয়ে নতুন মিশন ও লোকোমোটিভ আনলক করুন`;
 $('mm-grid').innerHTML=RM.MISSIONS.map(m=>{
  const unl=RM.isUnlocked(m), rec=RM.state.completed[m.id], st=rec?rec.stars:0;
  const stTxt=rec?('★'.repeat(st)+'☆'.repeat(3-st)):'☆☆☆';
  return `<div class='mm-card${unl?'':' lk'}${rec?' done':''}'>
   <div class='mm-top'><span class='mm-no'>মিশন ${m.no}${m.rev?' · ফিরতি':''}</span><span class='mm-diff ${m.diffKey}'>${m.diff}</span></div>
   <b>${m.title}</b>
   <p>${m.desc}</p>
   <div class='mm-meta'><span class='mm-stars'>${stTxt}</span><span class='mm-xp'>+${bn(m.xp)} XP</span></div>
   <button class='mm-play' type='button' data-mid='${m.id}' ${unl?'':'disabled'}>${unl?(rec?'আবার খেলুন':'মিশন শুরু করুন'):`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='11' width='18' height='11' rx='2'/><path d='M7 11V7a5 5 0 0 1 10 0v4'/></svg>${bn(m.reqStars)}★ প্রয়োজন`}</button>
  </div>`;
 }).join('');
 $('mm-grid').querySelectorAll('[data-mid]').forEach(b=>{
  b.onclick=()=>{const m=RM.MISSIONS.find(x=>x.id===b.dataset.mid); if(m)startMission(m)};
 });
}
function renderCareerModal(){
 if(!window.RailMissions||!$('mc-head'))return;
 const RM=window.RailMissions, rk=RM.getRank(), nxt=RM.getNextRank(), st=RM.state.stats;
 const curBase=rk.minXp, span=nxt?(nxt.minXp-curBase):1, pct=nxt?Math.min(100,Math.round((RM.state.xp-curBase)/span*100)):100;
 $('mc-head').innerHTML=`<div class='mc-rank'><b>লেভেল ${bn(rk.lvl)} · ${rk.bn}</b><small>মোট স্টার: ${bn(RM.getTotalStars())}★ · সেরা স্কোর: ${bn(window.RailSettings?window.RailSettings.data.bestScore:0)}</small></div>
  <div class='mc-xpbox'><span><em>XP</em><b>${bn(RM.state.xp)}${nxt?' / '+bn(nxt.minXp):' (সর্বোচ্চ)'}</b></span><div class='mc-bar'><i style='width:${pct}%'></i></div></div>`;
 $('mc-stats').innerHTML=[
  ['স্টেশন স্টপ',st.stops||0],
  ['হর্নে বিপদ মুক্ত',st.hornsSaved||0],
  ['নাশকতা প্রতিরোধ',st.sabotagesStopped||0],
  ['পড়া গাছ সরানো',st.treesCleared||0]
 ].map(([l,val])=>`<div class='mc-stat'><small>${l}</small><b>${bn(val)}</b></div>`).join('');
 $('mc-badges').innerHTML=RM.BADGES.map(b=>{
  const has=RM.state.badges.includes(b.id);
  return `<div class='mc-badge ${has?'on':'off'}'><i>${b.ico}</i><div><b>${b.nm}</b><small>${b.desc}</small></div></div>`;
 }).join('');
}
function updateMissionHUD(){
 if(!$('mis-hud'))return;
 const md=$('mh-mode');
 md.textContent=activeMission?`মিশন ${activeMission.no}`:'ফ্রি ড্রাইভ';
 md.classList.toggle('mis',!!activeMission);
 const h=Math.max(0,Math.round(hp));
 $('hp-fill').style.width=h+'%';
 $('hp-fill').style.background=h>60?'#2ed573':h>30?'#f6b93b':'#ff4757';
 $('hp-txt').textContent=bn(h)+'%';
 const ob=$('mh-obj');
 if(activeMission){
  ob.hidden=false;
  const target=names[Math.min(activeMission.targetStop,END)];
  const leftHaz=hazards.filter(x=>!x.cleared&&!x.hit&&x.s>d-20).length;
  const lim=activeMission.timeLimitMin?Math.max(0,Math.ceil(activeMission.timeLimitMin-el/60)):null;
  ob.textContent=`লক্ষ্য: ${target}${leftHaz?' · বাধা '+bn(leftHaz)+'টি':''}${lim!=null?' · বাকি '+bn(lim)+' মি':''}`;
 }else{
  ob.hidden=true;
 }
}
function openResultModal(win,reason,stars=0,xpGain=0,badges=[],rankRes=null){
 missionEnded=true; wait=Infinity; K.go=K.br=0;
 const head=$('mr-head');
 head.classList.toggle('fail',!win);
 $('mr-ico').innerHTML=win
  ? `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z'/></svg>`
  : `<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z'/><line x1='12' y1='9' x2='12' y2='13'/><line x1='12' y1='17' x2='12.01' y2='17'/></svg>`;
 $('mr-t').textContent=win?(activeMission?'মিশন সম্পন্ন!':'যাত্রা সম্পন্ন!'):'মিশন ব্যর্থ!';
 $('mr-sub').textContent=reason+(rankRes&&rankRes.leveledUp?` · 🎉 পদোন্নতি: ${rankRes.rank.bn}!`:'');
 $('mr-stars').textContent=win?('★'.repeat(stars)+'☆'.repeat(3-stars)):'✖';
 $('mr-stats').innerHTML=[
  ['স্কোর',bn(score)],
  ['অবস্থা',bn(Math.max(0,Math.round(hp)))+'%'],
  ['অর্জিত XP','+'+bn(xpGain)]
 ].map(([l,val])=>`<div class='mc-stat'><small>${l}</small><b>${val}</b></div>`).join('');
 $('mr-badges').innerHTML=(badges||[]).map(b=>`<span>${b.ico} ${b.nm}</span>`).join('');
 const acts=$('mr-acts'); acts.innerHTML='';
 const addBtn=(cls,txt,fn)=>{const b=document.createElement('button');b.type='button';if(cls)b.className=cls;b.textContent=txt;b.onclick=fn;acts.appendChild(b)};
 if(win&&activeMission&&window.RailMissions){
  const list=window.RailMissions.MISSIONS, idx=list.findIndex(x=>x.id===activeMission.id), nxt=list[idx+1];
  if(nxt&&window.RailMissions.isUnlocked(nxt))addBtn('p-pri','পরের মিশন →',()=>startMission(nxt));
 }
 addBtn(win?'':'p-pri',activeMission?'আবার খেলুন':'নতুন করে শুরু করুন',()=>{closeModals();resetGame(true)});
 addBtn('',activeMission?'মিশন তালিকা':'মিশন মোড দেখুন',()=>{resetGame(false);renderMissionsModal();openModal('m-missions')});
 addBtn('','মূল মেনুতে ফিরুন',()=>resetGame(false));
 syncCareerUI();
 openModal('m-result');
}
function next(){
 const gap=gapOf(n);
 mark=GM[n]; done=false;
 
 sign.material=signTex(n);zdress(codes[n]);
 const legCross=hazards.find(h=>h.type==='cross'&&h.leg===n);
 if(legCross){
  crAt=legCross.s;
 }else{
  crAt=n!=JAMUNA&&gap>800?GM[n-1]+gap*(.42+Math.random()*.16):-1;
  if(crAt>0&&passList.some(p=>Math.abs(crAt-p.s)<150))crAt=-1;
 }
 const legBlocked=hazards.some(h=>h.leg===n);
 cowAt=legBlocked?-1:n==JAMUNA?(gap>2000?bs+1400:-1):Math.random()<.75?d+FRONT+150+Math.random()*150:-1;
 cowX=0; scared=warned=false;
}
apply=()=>{({names,en,times,run,END,JAMUNA}=route(pick)); n=1; bs=1e9; lay(); buildHazards(); next(); paintSide(TRAINS[pick].nm)(side.map.image.getContext('2d')); side.map.needsUpdate=true};
apply();

const K={thrHold:0,brkHold:0};
for(const [id,k] of [['g','go'],['b','br']]){
 const e=$(id);
 e.onpointerdown=ev=>{e.setPointerCapture(ev.pointerId);K[k]=1;if(k==='go'){K.brkHold=0;if($('brk-sl'))$('brk-sl').value=0}if(k==='br'){K.thrHold=0;if($('thr-sl'))$('thr-sl').value=0}e.classList.add('on')};
 e.onpointerup=e.onpointercancel=()=>{K[k]=0;e.classList.remove('on')};
}
if($('thr-sl'))$('thr-sl').oninput=e=>{
 const nch=+e.target.value;
 K.thrHold=nch/8;
 if(nch>0){K.brkHold=0;if($('brk-sl'))$('brk-sl').value=0}
};
if($('brk-sl'))$('brk-sl').oninput=e=>{
 const pct=+e.target.value;
 K.brkHold=pct/100;
 if(pct>0){K.thrHold=0;if($('thr-sl'))$('thr-sl').value=0}
};
let ac,SND,tot=1,sk='',joint=0,mute=false,lastHorn=-10,lastBell=-10,wasBr=false,hornIdx=0;
const osc=(type,f,to)=>{const o=ac.createOscillator();if(typeof type=='string')o.type=type;else o.setPeriodicWave(type);o.frequency.value=f;o.connect(to);o.start();return o};
const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;g.connect(to);return g};
const filt=(type,f,to,Q=1)=>{const q=ac.createBiquadFilter();q.type=type;q.frequency.value=f;q.Q.value=Q;q.connect(to);return q};
function makeLoop(buf,startSec,durSec,fadeSec=.35){
 const sr=buf.sampleRate, nc=buf.numberOfChannels,
  s0=Math.max(0,Math.min(buf.length-sr*.5|0,startSec*sr|0)),
  tot=Math.min(buf.length-s0,Math.max(sr*.8|0,durSec*sr|0)),
  fl=Math.min(tot*.3|0,fadeSec*sr|0), outLen=Math.max(sr*.4|0,tot-fl),
  out=ac.createBuffer(nc,outLen,sr);
 for(let c=0;c<nc;c++){
  const src=buf.getChannelData(c), dst=out.getChannelData(c);
  for(let i=0;i<outLen;i++){
   let v0=src[s0+i];
   if(i<fl){const t=i/fl, g1=Math.sin(t*1.5708), g2=Math.cos(t*1.5708); v0=v0*g1+src[s0+outLen+i]*g2}
   dst[i]=v0;
  }
 }
 return out;
}
function findSteadyLoop(buf,durSec,fadeSec=.35){
 const d0=buf.getChannelData(0), sr=buf.sampleRate, step=Math.max(1,sr*.25|0), rms=[];
 for(let i=0;i+step<=d0.length;i+=step){let s=0;for(let j=0;j<step;j+=4){const x=d0[i+j];s+=x*x}rms.push(Math.sqrt(s/(step/4)))}
 const pk=Math.max(...rms,1e-4), win=Math.max(2,Math.round(durSec/.25));
 if(rms.length<=win)return makeLoop(buf,0,buf.duration,Math.min(fadeSec,buf.duration*.2));
 let bestI=0, bestScore=-1;
 for(let i=0;i<=rms.length-win;i++){
  let sum=0, mn=1e9, mx=0;
  for(let k=0;k<win;k++){const v0=rms[i+k];sum+=v0;if(v0<mn)mn=v0;if(v0>mx)mx=v0}
  const avg=sum/win; if(avg<pk*.28)continue;
  const sc=avg/(mx-mn+avg*.25); if(sc>bestScore){bestScore=sc;bestI=i}
 }
 return makeLoop(buf,bestI*.25,durSec,fadeSec);
}
function sliceBuf(buf,startSec,durSec,fadeIn=.02,fadeOut=.14){
 const sr=buf.sampleRate, nc=buf.numberOfChannels, s0=Math.max(0,startSec*sr|0),
  len=Math.max(1,Math.min(buf.length-s0,durSec*sr|0)), out=ac.createBuffer(nc,len,sr),
  fi=Math.min(len*.3|0,fadeIn*sr|0), fo=Math.min(len*.4|0,fadeOut*sr|0);
 for(let c=0;c<nc;c++){
  const src=buf.getChannelData(c), dst=out.getChannelData(c);
  for(let i=0;i<len;i++){
   let g0=1; if(i<fi)g0=i/fi; if(i>len-fo)g0=Math.min(g0,(len-i)/fo);
   dst[i]=src[s0+i]*g0;
  }
 }
 return out;
}
function findBlasts(buf){
 const d0=buf.getChannelData(0), sr=buf.sampleRate, step=sr*.05|0, rms=[];
 for(let i=0;i+step<=d0.length;i+=step){let s=0;for(let j=0;j<step;j+=2){const x=d0[i+j];s+=x*x}rms.push(Math.sqrt(s/(step/2)))}
 const pk=Math.max(...rms,1e-4), thr=pk*.2, res=[]; let on=-1;
 for(let i=0;i<=rms.length;i++){
  const act=i<rms.length&&rms[i]>thr;
  if(act&&on<0)on=i;
  else if(!act&&on>=0){const dur=(i-on)*.05;if(dur>=.35)res.push(sliceBuf(buf,Math.max(0,on*.05-.03),Math.min(2.2,dur+.08),.025,.16));on=-1}
 }
 return res.length?res:[sliceBuf(buf,0,Math.min(2.1,buf.duration),.025,.16)];
}
function findHits(buf,maxN=4){
 const d0=buf.getChannelData(0), sr=buf.sampleRate, step=sr*.02|0, rms=[];
 for(let i=0;i+step<=d0.length;i+=step){let s=0;for(let j=0;j<step;j++){const x=d0[i+j];s+=x*x}rms.push(Math.sqrt(s/step))}
 const pk=Math.max(...rms,1e-4), res=[];
 for(let i=1;i<rms.length-1&&res.length<maxN;i++){
  if(rms[i]>pk*.32&&rms[i]>=rms[i-1]&&rms[i]>=rms[i+1]){
   res.push(sliceBuf(buf,Math.max(0,i*.02-.015),.24,.008,.09));
   i+=Math.round(.26/.02);
  }
 }
 return res.length?res:[sliceBuf(buf,0,Math.min(.26,buf.duration),.01,.09)];
}
function attachReal(k,buf){
 if(!SND)return;
 const R=SND.real;
 if(k=='horn')R.horns=findBlasts(buf);
 else if(k=='clack')R.clacks=findHits(buf);
 else if(k=='bell'){
  const d0=buf.getChannelData(0), sr=buf.sampleRate; let pk=0, pki=0;
  for(let i=0;i<d0.length;i++)if(Math.abs(d0[i])>pk){pk=Math.abs(d0[i]);pki=i}
  R.bell=sliceBuf(buf,Math.max(0,pki/sr-.02),.62,.008,.18);
 }else if(k=='engine'||k=='run'||k=='brake'){
  const lp=k=='engine'?findSteadyLoop(buf,6,.45):k=='run'?findSteadyLoop(buf,4.5,.35):findSteadyLoop(buf,2.2,.25);
  const s=ac.createBufferSource(); s.buffer=lp; s.loop=true;
  if(k=='engine'){s.connect(SND.rEngLP); s.start(); R.engSrc=s; R.eng=1}
  if(k=='run'){s.connect(SND.rRunLP); s.start(); R.runSrc=s; R.run=1}
  if(k=='brake'){s.connect(SND.rBrkG); s.start(); R.brkSrc=s; R.brk=1}
 }
}
function loadRealAudio(){
 if(!SND||SND._loading)return; SND._loading=true;
 const go=()=>{
  const rs=window.RAIL_SOUNDS, files={horn:'sounds/horn_p5.ogg',engine:'sounds/engine_664.ogg',run:'sounds/run.mp3',clack:'sounds/clack.mp3',brake:'sounds/brake.mp3',bell:'sounds/bell.mp3'};
  for(const [k,url] of Object.entries(files)){
   const getBuf=rs&&rs[k]?Promise.resolve(Uint8Array.from(atob(rs[k]),c=>c.charCodeAt(0)).buffer):fetch(url).then(r=>r.arrayBuffer());
   getBuf.then(ab=>ac.decodeAudioData(ab)).then(buf=>attachReal(k,buf)).catch(()=>{});
  }
 };
 if(window.RAIL_SOUNDS)go();
 else{const s=document.createElement('script');s.src='sounds/pack.js';s.onload=go;s.onerror=go;document.head.appendChild(s)}
}
function audio(){
 if(SND){loadRealAudio(); return ac.resume()}
 ac=new(window.AudioContext||window.webkitAudioContext)();
 const out=gain(mute?0:1,ac.destination), comp=ac.createDynamicsCompressor();
 comp.threshold.value=-14; comp.knee.value=12; comp.ratio.value=4; comp.connect(out);
 const sr=ac.sampleRate, nb=ac.createBuffer(1,sr,sr), ch=nb.getChannelData(0),
  pnb=ac.createBuffer(1,sr*2,sr), pch=pnb.getChannelData(0);
 let b0=0,b1=0,b2=0;
 for(let i=0;i<sr;i++)ch[i]=Math.random()*2-1;
 for(let i=0;i<sr*2;i++){const w=Math.random()*2-1;b0=.997*b0+w*.029;b1=.985*b1+w*.032;b2=.95*b2+w*.048;pch[i]=(b0+b1+b2+w*.018)*2.4}
 const ir=ac.createBuffer(2,sr*1.3,sr);
 for(let c=0;c<2;c++){const d0=ir.getChannelData(c);let lp0=0;for(let i=0;i<d0.length;i++){lp0=lp0*.65+(Math.random()*2-1)*.35;d0[i]=lp0*Math.pow(1-i/d0.length,2.6)*.45}}
 const rev=ac.createConvolver(); rev.buffer=ir; rev.connect(gain(.34,comp));
 const eg=gain(0,comp), lp=filt('lowpass',150,eg,2.1), th=gain(.75,lp),
  lfo=osc('sine',8,gain(.38,th.gain)),
  exg=gain(0,comp), exn=ac.createBufferSource();
 lfo.connect(gain(75,lp.frequency));
 exn.buffer=pnb; exn.loop=true; exn.connect(filt('lowpass',180,exg,.8)); exn.start();
 const tbg=gain(0,comp), tb=osc('sine',440,filt('lowpass',1600,tbg));
 const rlg=gain(0,comp), rlf=filt('bandpass',220,rlg,.65), rln=ac.createBufferSource();
 rln.buffer=pnb; rln.loop=true; rln.connect(rlf); rln.start();
 const bg=gain(0,comp), bgn=ac.createBufferSource();
 bgn.buffer=nb; bgn.loop=true; bgn.connect(filt('highpass',2800,bg)); bgn.start();
 const sqg=gain(0,comp), sqf=filt('bandpass',2550,sqg,9), sqn=ac.createBufferSource();
 sqn.buffer=nb; sqn.loop=true; sqn.connect(sqf); sqn.start();
 const sqTone=osc('sine',2620,gain(.08,sqg));
 const rng=gain(0,comp), rnn=ac.createBufferSource();
 rnn.buffer=pnb; rnn.loop=true; rnn.connect(filt('bandpass',1750,rng,.5)); rnn.start();
 const rEngG=gain(0,comp), rEngLP=filt('lowpass',2400,rEngG,.7),
  rRunG=gain(0,comp), rRunLP=filt('lowpass',2400,rRunG,.7),
  rBrkG=gain(0,comp);
 const hornWave=ac.createPeriodicWave(new Float32Array([0,0,0,0,0,0,0,0,0]),new Float32Array([0,1,.74,.58,.38,.25,.15,.08,.04]));
 SND={out,comp,rev,nb,pnb,eg,lp,exg,tbg,tb,rlg,rlf,bg,sqg,sqTone,rng,hornWave,
  rEngG,rEngLP,rRunG,rRunLP,rBrkG,real:{horns:[],clacks:[]},
  e1:osc('sawtooth',34,th),e2:osc('triangle',51,th),e3:osc('sawtooth',68,gain(.45,th)),lfo};
 loadRealAudio();
}
function airRelease(vol=.14){
 if(!SND)return;
 const t=ac.currentTime, src=ac.createBufferSource(), g=gain(0,SND.comp);
 src.buffer=SND.nb; src.connect(filt('bandpass',2100,g,1.4));
 g.gain.setValueAtTime(.001,t); g.gain.linearRampToValueAtTime(vol,t+.025);
 g.gain.exponentialRampToValueAtTime(.001,t+.46); src.start(t,Math.random()*.5,.5);
}
function moo(){
 if(!SND)return;
 const t=ac.currentTime, g=gain(0,SND.comp), lp=filt('lowpass',480,g,1.5), o=ac.createOscillator();
 o.type='sawtooth'; o.frequency.setValueAtTime(152,t); o.frequency.exponentialRampToValueAtTime(112,t+.65);
 o.connect(lp); g.gain.setValueAtTime(.001,t); g.gain.linearRampToValueAtTime(.09,t+.08);
 g.gain.exponentialRampToValueAtTime(.001,t+.7); o.start(t); o.stop(t+.72);
}
/* real locomotive/track/brake recordings + reactive DSP & synth reinforcement */
function sound(){
 if(!SND)return;
 const t=ac.currentTime, thr=playing&&K.go&&wait<=0?1:0, r=v/33, f=34+thr*18+r*14, to=(a,x,s)=>a.setTargetAtTime(x,t,s),
  onBr=br.visible&&d>bs-10&&d<bs+810, R=SND.real;
 to(SND.e1.frequency,f,.45); to(SND.e2.frequency,f*1.5,.45); to(SND.e3.frequency,f*2,.45);
 to(SND.lfo.frequency,7.5+thr*7.5+r*4.5,.4);
 to(SND.lp.frequency,135+thr*195+r*135,.4);
 to(SND.eg.gain,playing?(R.eng?.035+thr*.025:.12+thr*.09):0,.35);
 to(SND.exg.gain,playing?(R.eng?.03+thr*.04:.08+thr*.15+r*.06):0,.4);
 if(R.eng){
  to(SND.rEngG.gain,playing?.42+thr*.44+r*.14:0,.35);
  to(SND.rEngLP.frequency,1300+thr*2700+r*900,.4);
  to(R.engSrc.playbackRate,.86+thr*.2+r*.14,.55);
 }
 to(SND.tb.frequency,440+thr*760+r*340,.85);
 to(SND.tbg.gain,playing?(thr?.022+r*.01:r*.007):0,.65);
 to(SND.rlf.frequency,onBr?185:160+r*460,.25);
 to(SND.rlg.gain,playing&&v>.4?(R.run?(onBr?.09:.04):Math.pow(r,1.2)*.26+(onBr?.09:0)):0,.2);
 if(R.run){
  to(SND.rRunG.gain,playing&&v>.4?Math.pow(r,1.1)*.62+(onBr?.16:0):0,.2);
  to(SND.rRunLP.frequency,onBr?950:1100+r*3400,.25);
  to(R.runSrc.playbackRate,.82+r*.42,.35);
 }
 const brk=playing&&K.br&&v>.3;
 to(SND.bg.gain,brk?.06+r*.05:0,.06);
 if(R.brk)to(SND.rBrkG.gain,brk?.32+(v<14?(14-v)/14*.38:0):0,.07);
 to(SND.sqg.gain,!R.brk&&brk&&v<13?.03+((13-v)/13)*.055:0,.08);
 SND.sqTone.frequency.setTargetAtTime(2540+Math.sin(t*7)*45,t,.05);
 if(wasBr&&!brk)airRelease(v<.35?.16:.1);
 wasBr=brk;
 to(SND.rng.gain,playing?rainAmt*.11:0,.3);
 const j=Math.floor(d/13);
 if(j!=joint){joint=j; if(v>1) for(const m of[0,1.45,5.2,6.65]){
  const a=t+m/v;
  if(R.clacks.length){
   const cs=ac.createBufferSource(), cg=gain(0,SND.comp);
   cs.buffer=R.clacks[Math.random()*R.clacks.length|0];
   cs.playbackRate.value=.92+Math.random()*.18;
   cs.connect(cg); if(onBr)cg.connect(SND.rev);
   cg.gain.setValueAtTime(.28+r*.45+(onBr?.14:0),a);
   cs.start(a);
  }else{
   const thO=ac.createOscillator(), thG=gain(0,SND.comp);
   thO.type='sine'; thO.frequency.setValueAtTime(onBr?155:125,a); thO.frequency.exponentialRampToValueAtTime(42,a+.075);
   thO.connect(thG); thG.gain.setValueAtTime(.14+r*.18,a); thG.gain.exponentialRampToValueAtTime(.001,a+.085);
   thO.start(a); thO.stop(a+.09);
   const src=ac.createBufferSource(), cg=gain(0,SND.comp);
   src.buffer=SND.nb; src.connect(filt('bandpass',onBr?900:1180,cg,2.2));
   cg.gain.setValueAtTime(.11+r*.2,a); cg.gain.exponentialRampToValueAtTime(.001,a+.055);
   src.start(a,Math.random()*.8,.07);
  }
 }}
 if(playing&&crAt>0&&crAt-d>-15&&crAt-d<210&&t-lastBell>.65){
  lastBell=t;
  if(R.bell){
   const bs0=ac.createBufferSource(), bg0=gain(.34,SND.comp);
   bs0.buffer=R.bell; bs0.connect(bg0); bg0.connect(SND.rev); bs0.start(t);
  }else for(const [bf,bv] of[[1380,.06],[2070,.035]]){
   const bo=ac.createOscillator(), bg0=gain(0,SND.comp);
   bo.type='sine'; bo.frequency.value=bf; bo.connect(bg0); bg0.connect(SND.rev);
   bg0.gain.setValueAtTime(.001,t); bg0.gain.linearRampToValueAtTime(bv,t+.008);
   bg0.gain.exponentialRampToValueAtTime(.0008,t+.45); bo.start(t); bo.stop(t+.48);
  }
 }
}
function tone(type,f,at,len,vol,to){
 const g=gain(0,to), o=ac.createOscillator(); o.type=type; o.frequency.value=f; o.connect(g);
 g.gain.setValueAtTime(.001,at); g.gain.exponentialRampToValueAtTime(vol,at+.05); g.gain.setValueAtTime(vol,at+len*.6); g.gain.exponentialRampToValueAtTime(.001,at+len);
 o.start(at); o.stop(at+len);
}
function chime(){if(!SND)return; const t=ac.currentTime; tone('sine',880,t,.5,.2,SND.comp); tone('sine',1175,t+.25,.8,.2,SND.comp)}
function radioBeep(){
 if(!SND)return; const t=ac.currentTime;
 tone('square',1120,t,.09,.07,SND.comp); tone('square',1480,t+.12,.11,.07,SND.comp);
 tone('square',1120,t+.27,.09,.06,SND.comp);
}
function crashSnd(heavy){
 if(!SND)return; const t=ac.currentTime;
 const src=ac.createBufferSource(), g=gain(0,SND.comp);
 src.buffer=SND.nb; src.connect(filt('lowpass',heavy?1600:950,g,.8));
 g.gain.setValueAtTime(heavy?.65:.42,t); g.gain.exponentialRampToValueAtTime(.001,t+(heavy?1.05:.55));
 src.start(t,0,heavy?1.1:.6);
 const o=ac.createOscillator(), og=gain(0,SND.comp);
 o.type='sawtooth'; o.frequency.setValueAtTime(heavy?125:95,t); o.frequency.exponentialRampToValueAtTime(28,t+.45);
 o.connect(og); og.gain.setValueAtTime(heavy?.42:.26,t); og.gain.exponentialRampToValueAtTime(.001,t+.5);
 o.start(t); o.stop(t+.52);
 airRelease(.22);
}
function thunderSnd(){
 if(!SND)return; const t=ac.currentTime;
 const src=ac.createBufferSource(), g=gain(0,SND.comp);
 src.buffer=SND.pnb; src.connect(filt('lowpass',240,g,.9));
 g.gain.setValueAtTime(.001,t); g.gain.linearRampToValueAtTime(.35,t+.18); g.gain.exponentialRampToValueAtTime(.001,t+2.1);
 src.start(t,0,2.2);
}
function horn(){
 audio(); const t=ac.currentTime;
 if(t-lastHorn<.32)return; lastHorn=t;
 const hs=SND.real.horns;
 if(hs.length){
  const s=ac.createBufferSource(), hg=gain(.72,SND.comp);
  s.buffer=hs[hornIdx++%hs.length]; s.connect(hg); hg.connect(SND.rev); s.start(t);
 }else{
  const hg=gain(0,SND.comp), lp=filt('lowpass',900,hg,1.2);
  hg.connect(SND.rev);
  lp.frequency.setValueAtTime(900,t); lp.frequency.linearRampToValueAtTime(2650,t+.09); lp.frequency.setValueAtTime(2400,t+1.05); lp.frequency.linearRampToValueAtTime(1400,t+1.55);
  hg.gain.setValueAtTime(.001,t); hg.gain.linearRampToValueAtTime(.22,t+.055); hg.gain.setValueAtTime(.21,t+1.1); hg.gain.exponentialRampToValueAtTime(.001,t+1.65);
  for(const f of[293.7,295.4,370,440]){
   const o=ac.createOscillator(); o.setPeriodicWave(SND.hornWave);
   o.frequency.setValueAtTime(f*.955,t); o.frequency.linearRampToValueAtTime(f,t+.065);
   o.connect(lp); o.start(t); o.stop(t+1.68);
  }
  const air=ac.createBufferSource(), ag=gain(0,SND.comp);
  air.buffer=SND.nb; air.connect(filt('bandpass',1500,ag,1));
  ag.gain.setValueAtTime(.08,t); ag.gain.exponentialRampToValueAtTime(.001,t+.18);
  air.start(t,Math.random()*.4,.2);
 }
 if(cowAt>0&&cowAt-d-FRONT<180&&!scared){
  scared=true; setTimeout(moo,180);
  if(window.RailMissions){window.RailMissions.grantXp(10); notifyBadges(window.RailMissions.incStat('hornsSaved',1)); syncCareerUI()}
 }
 for(const hz of hazards){
  if(hz.type==='cross'&&!hz.cleared&&!hz.hit){
   const dist=hz.s-d-FRONT;
   if(dist>0&&dist<210){
    hz.cleared=true; score+=35;
    if(window.RailMissions){window.RailMissions.grantXp(25); notifyBadges(window.RailMissions.incStat('hornsSaved',1)); syncCareerUI()}
    say('হর্নে ট্রাক সরে গেছে! +৩৫ · +২৫ XP');
   }
  }
 }
}
const SND_ON=`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M11 5 6 9H2v6h4l5 4V5Z'/><path d='M15.5 8.5a5 5 0 0 1 0 7M19 5a9.5 9.5 0 0 1 0 14'/></svg>`;
const SND_OFF=`<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M11 5 6 9H2v6h4l5 4V5Z'/><path d='m22 9-6 6M16 9l6 6'/></svg>`;
const setMute=v=>{mute=v; audio(); SND.out.gain.value=mute?0:1; $('mu').innerHTML=mute?SND_OFF:SND_ON; if($('mu-w'))$('mu-w').innerHTML=mute?SND_OFF:SND_ON};
$('mu').onclick=()=>setMute(!mute);
if($('mu-w'))$('mu-w').onclick=()=>setMute(!mute);
document.onvisibilitychange=()=>{if(ac) (document.hidden||paused)?ac.suspend():ac.resume()};
function signal(){
 const left=mark-d-FRONT, cd=cowAt-d-FRONT;
 let c='g',h='লাইন ক্লিয়ার',m='সবুজ সিগন্যাল, চলতে থাকুন';
 const nearHaz=hazards.find(hz=>!hz.cleared&&!hz.hit&&hz.s-d-FRONT>-10&&hz.s-d-FRONT<240);
 if(derailed){c='r';h='লাইনচ্যুতি!';m='জরুরি উদ্ধার প্রয়োজন'}
 else if(wait==Infinity){c='r';h='যাত্রা শেষ';m=(rev?'কমলাপুর':'রাজশাহী')+' পৌঁছে গেছেন'}
 else if(wait>0){c='r';h='থামুন, ছাড়া যাবে না';m='সিগন্যাল লাল · আর '+bn(Math.ceil(wait))+' সেকেন্ড'}
 else if(nearHaz&&nearHaz.type==='sabotage'){c='r';h='নাশকতা অ্যালার্ট!';m='লাল ফ্লেয়ার — জরুরি ব্রেক করুন'}
 else if(nearHaz&&nearHaz.type==='tree'){c='y';h='লাইনে গাছ!';m='থেমে E চেপে সরান'}
 else if(nearHaz&&nearHaz.type==='cross'){c='y';h='রেলগেট বিপদ!';m='হর্ন দিন বা ব্রেক করুন'}
 else if(v<.1){h='ট্রেন ছাড়ুন!';m='সিগন্যাল সবুজ, “গতি” চেপে ধরুন'}
 else if(cowAt>0&&!scared&&cd>0&&cd<180){c='y';h='সাবধান!';m='লাইনে গরু, হর্ন দিন'}
 else if(!done&&left>0&&left<v*v/4+80){c='y';h='গতি কমান';m='সামনে '+names[n]}
 const e=$('sig'); e.classList.toggle('no',wait>0&&wait<Infinity&&!!K.go);
 $('sgp').style.width=(wait>0&&wait<Infinity?100-wait/tot*100:100)+'%';
 if(sk!=c+h+m){sk=c+h+m; e.dataset.s=c; $('sgt').textContent=h; $('sgs').textContent=m}
 L.forEach((x,i)=>x.color.set('ryg'[i]==c?[0xff3040,0xffc400,0x2ee37a][i]:0x222222));
}
const VO=[5,0,1,2,3], turn=()=>{if(walk)return; view=VO[(VO.indexOf(view)+1)%VO.length]};
let playing=false, paused=false, orb=0, off=0, menuTmr=0;
const openModal=id=>{$(id).hidden=false};
const closeModals=()=>{['m-how','m-depot','m-missions','m-career','m-result'].forEach(id=>{if($(id))$(id).hidden=true})};
const anyModal=()=>['m-how','m-depot','m-missions','m-career','m-result'].some(id=>$(id)&&!$(id).hidden);
function startMission(m){
 activeMission=m; pick=m.trainIdx; rev=!!m.rev; stormOn=!!m.storm;
 showTrain(); audio(); resetGame(true);
 showRadio('কন্ট্রোল রুম মিশন ব্রিফ',`মিশন ${m.no}: ${m.title} — সতর্ক থাকুন!`,6.5);
}
function tryAction(){
 if(!playing||paused||derailed||missionEnded||!actTarget)return;
 if(v>.45){say('কাজ করতে আগে ট্রেন পুরোপুরি থামান!');return}
 const hz=actTarget; hz.cleared=true; actTarget=null;
 if($('act-btn'))$('act-btn').hidden=true;
 chime();
 if(hz.type==='tree'){
  score+=40;
  if(window.RailMissions){window.RailMissions.grantXp(25); notifyBadges(window.RailMissions.incStat('treesCleared',1)); syncCareerUI()}
  say('পড়া গাছ সরানো হয়েছে! +৪০ · +২৫ XP — লাইন ক্লিয়ার');
 }else if(hz.type==='sabotage'){
  score+=60;
  if(window.RailMissions){window.RailMissions.grantXp(40); notifyBadges(window.RailMissions.incStat('sabotagesStopped',1)); syncCareerUI()}
  say('কন্ট্রোল রুমে রিপোর্ট ও অস্থায়ী মেরামত সম্পন্ন! +৬০ · +৪০ XP');
 }
}
function applyDamage(amt,reason,forceDerail=false){
 hp=Math.max(0,hp-amt); dmgFlash=.95; shake=Math.min(1.4,shake+.42+amt*.012);
 crashSnd(amt>=35||forceDerail);
 spawnSparks(amt>=35?55:32,0,1.2,7.8,12);
 if(window.RailMissions)window.RailMissions.incStat('crashes',1);
 updateMissionHUD();
 if(hp<=0||forceDerail){
  derailed=true; v=0; K.go=K.br=0;
  if(window.RailPhysics)window.RailPhysics.reset();
  train.rotation.set(0,.08,.19); train.position.y=-.18;
  if(view===5)view=0;
  say('💥 লাইনচ্যুতি! '+reason);
  openResultModal(false,reason,0,0,[],null);
 }else{
  v=0; wait=tot=3;
  say(`⚠️ ${reason} (−${bn(Math.round(amt))}% অবস্থা)`);
 }
}
function setPause(p){
 if(!playing)return;
 paused=!!p;
 K.go=K.br=0; K.thrHold=0; K.brkHold=0;
 if($('thr-sl'))$('thr-sl').value=0; if($('brk-sl'))$('brk-sl').value=0;
 $('g').classList.remove('on'); $('b').classList.remove('on');
 $('m-pause').hidden=!paused;
 if(paused){
  const idx=Math.min(n+(done?1:0),END);
  $('mp-sub').textContent=activeMission?`মিশন ${activeMission.no}: ${activeMission.title}`:`${TRAINS[pick].nm} এক্সপ্রেস (${TRAINS[pick].no}) · ${rev?'রাজশাহী → কমলাপুর':'কমলাপুর → রাজশাহী'}`;
  $('mp-st').textContent=names[idx];
  $('mp-sp').textContent=bn(Math.round(v*3.6))+' কিমি';
  $('mp-sc').textContent=bn(score);
  if(ac)ac.suspend();
 }else if(ac&&!document.hidden)ac.resume();
}
function resetGame(keepPlaying){
 clearTimeout(menuTmr);
 paused=false; $('m-pause').hidden=true; closeModals();
 if(xr)xray();
 K.go=K.br=0; K.thrHold=0; K.brkHold=0;
 if($('thr-sl'))$('thr-sl').value=0; if($('brk-sl'))$('brk-sl').value=0;
 $('g').classList.remove('on'); $('b').classList.remove('on');
 d=0; v=0; score=0; n=1; el=0; done=false; sk=''; joint=0; wasBr=false; view=5;
 hp=100; derailed=false; shake=0; dmgFlash=0; ltFlash=0; ltTimer=4; actTarget=null;
 bridgeFast=false; bridgeSafeDone=false; missionEnded=false; crHazX=0; freeHazardWarn=false;
 train.rotation.set(0,0,0); train.position.set(0,0,0);
 if($('act-btn'))$('act-btn').hidden=true;
 if($('radio'))$('radio').hidden=true;
 if($('dmg-flash'))$('dmg-flash').style.opacity=0;
 if($('lt-flash'))$('lt-flash').style.opacity=0;
 if(!keepPlaying){activeMission=null; rev=false; stormOn=false}
 else stormOn=!!(activeMission&&activeMission.storm);
 if(window.RailPhysics)window.RailPhysics.reset();
 if(walk)walkOff(true);
 rainAmt=stormOn?.9:0; rain.visible=stormOn;
 apply();
 [x0,z0,a0]=sample(0); track(); map(); ld=0;
 updateMissionHUD(); syncCareerUI();
 if(keepPlaying){
  playing=true; wait=tot=5;
  document.body.classList.add('play'); $('menu').classList.add('out');
  cam.position.set(...views[5][0]); look.set(...views[5][1]);
  off=0; if(cam.view&&cam.view.enabled)cam.clearViewOffset();
  say(activeMission?`মিশন ${activeMission.no}: ${activeMission.title} — সবুজ বাতির অপেক্ষা করুন`:TRAINS[pick].nm+' এক্সপ্রেস: নতুন করে শুরু — সবুজ বাতির অপেক্ষা করুন');
  if(ac&&!document.hidden)ac.resume();
 }else{
  playing=false; wait=0; tot=1; orb=0;
  document.body.classList.remove('play'); $('menu').classList.remove('out');
  showTrain();
  look.set(.6,2.95,3.2); cam.position.set(-10.4,4.05,16.8);
  off=innerWidth/innerHeight>=1.1?.18:0;
  if(off>.002)cam.setViewOffset(innerWidth,innerHeight,-innerWidth*off,0,innerWidth,innerHeight);
  else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
  if(ac&&!document.hidden)ac.resume();
 }
}
$('go').disabled=false; $('gt').textContent='ফ্রি ড্রাইভ';
$('go').onclick=()=>{if(playing)return;activeMission=null;stormOn=false;audio();resetGame(true)};
if($('go-mission'))$('go-mission').onclick=()=>{renderMissionsModal();openModal('m-missions')};
if($('nav-missions'))$('nav-missions').onclick=()=>{renderMissionsModal();openModal('m-missions')};
if($('bt-career'))$('bt-career').onclick=()=>{renderCareerModal();openModal('m-career')};
if($('bt-rank-top'))$('bt-rank-top').onclick=()=>{renderCareerModal();openModal('m-career')};
if($('act-btn'))$('act-btn').onclick=()=>tryAction();
$('hp').onclick=()=>openModal('m-how');
if($('hud-tog'))$('hud-tog').onclick=()=>{const m=document.body.classList.toggle('hud-min');$('hud-tog').classList.toggle('on',m)};
if($('bt-depot'))$('bt-depot').onclick=()=>{syncCareerUI();openModal('m-depot')};
if($('bt-about'))$('bt-about').onclick=()=>{syncCareerUI();openModal('m-depot')};
syncCareerUI();
$('pz').onclick=()=>setPause(!paused);
$('rs').onclick=()=>{audio();resetGame(true)};
$('mp-x').onclick=()=>setPause(false);
$('mp-res').onclick=()=>setPause(false);
$('mp-rst').onclick=()=>resetGame(true);
$('mp-menu').onclick=()=>resetGame(false);
$('m-pause').onclick=e=>{if(e.target===$('m-pause'))setPause(false)};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModals);
document.querySelectorAll('.w-modal').forEach(m=>{if(m.id!=='m-pause')m.onclick=e=>{if(e.target===m)closeModals()}});
let xr=false, prev=0;
function xray(){
 xr=!xr; guts.visible=xr; smokeGrp.visible=!xr; $('x').classList.toggle('on',xr);
 for(const m of XM.values()){m.transparent=xr;m.opacity=xr?.14:1;m.depthWrite=!xr;m.needsUpdate=true}
 if(xr){prev=view;view=4}else view=prev;
}
$('x').onclick=()=>{if(!paused&&!walk)xray()};
$('h').onclick=()=>{if(!paused)horn()}; $('v').onclick=()=>{if(!paused)turn()};
const keys={ArrowUp:'go',KeyW:'go',ArrowDown:'br',KeyS:'br',Space:'br'};
onkeydown=e=>{
 if(!playing){
  if(e.code==='Escape'){closeModals();return}
  if($('sp0')&&!$('sp0').classList.contains('skip')&&(e.code==='Enter'||e.code==='Space')){$('sp0').classList.add('skip');return}
  if(anyModal())return;
  if(e.code==='Enter'&&!$('go').disabled){$('go').click();return}
  if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code)){pick=+e.code[5]-1;showTrain();apply();return}
  return;
 }
 if((e.code==='Escape'||e.code==='KeyP')&&!e.repeat){if(missionEnded||derailed)return;setPause(!paused);return}
 if(paused){if(e.code==='KeyR'&&!e.repeat)resetGame(true);return}
 if(missionEnded||derailed)return;
 if(e.code==='KeyF'&&!e.repeat){toggleWalk();return}
 if(e.code==='KeyE'&&!e.repeat){tryAction();return}
 if(walk){
  WK.run=e.shiftKey?1:0;
  if(WKM[e.code]){WK[WKM[e.code]]=1;e.preventDefault()}
  if(e.code==='Space')e.preventDefault();
  if(e.code==='KeyH'&&!e.repeat)horn();
  return;
 }
 if(keys[e.code]){const k=keys[e.code];K[k]=1;if(k==='go'){K.brkHold=0;if($('brk-sl'))$('brk-sl').value=0}if(k==='br'){K.thrHold=0;if($('thr-sl'))$('thr-sl').value=0}e.preventDefault()}
 if(e.code=='KeyH'&&!e.repeat) horn();
 if(e.code=='KeyC'&&!e.repeat) turn();
 if(e.code=='KeyX'&&!e.repeat) xray();
};
onkeyup=e=>{if(keys[e.code]) K[keys[e.code]]=0; if(WKM[e.code])WK[WKM[e.code]]=0; WK.run=e.shiftKey?1:0};
onblur=()=>{K.go=K.br=0; for(const k in WK)WK[k]=0; drag=false};

const views=[[[-6.5,4.7,24],[-.5,3.1,9]],[[-5,10,-18],[0,2,25]],[[-12,3.5,8],[0,2.2,-1]],[[-55,50,60],[0,0,-85]],[[-13,8,1],[0,2.2,-1.5]],[[-.55,3.66,5.42],[-.55,3.42,30]]];
const P=new T.Vector3(), Q=new T.Vector3(), look=new T.Vector3(.6,2.95,3.2);
cam.position.set(-10.4,4.05,16.8);
if(innerWidth/innerHeight>=1.1){off=.18;cam.setViewOffset(innerWidth,innerHeight,-innerWidth*off,0,innerWidth,innerHeight)}
const PP=window.RailGraphics?window.RailGraphics.initPostProcessing(R,S,cam,{strength:.14,radius:.35,threshold:.92}):{enabled:false,bloom:null,resize:()=>{},render:()=>R.render(S,cam)};
if(window.RailSettings){const qBtn=$('ql');const p=window.RailSettings.applyQuality(R,PP,typeof sun!='undefined'?sun:null);if(qBtn){qBtn.textContent=p.label;qBtn.onclick=()=>{const np=window.RailSettings.cycleQuality(R,PP,typeof sun!='undefined'?sun:null);qBtn.textContent=np.label;say('গ্রাফিক্স গুণমান: '+np.label);};}}
function size(){R.setSize(innerWidth,innerHeight);PP.resize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?72:45;cam.updateProjectionMatrix()}
onresize=size; size();

/* ===== ট্রেন থেকে নামা, স্টেশনে হাঁটা, আবার ককপিটে ওঠা (v0.23) ===== */
const WK={f:0,b:0,l:0,r:0,tl:0,tr:0,run:0};
const WKM={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr'};
const WV=new T.Vector3();
let walk=false, lkY=0, lkP=0, wx=0, wz=0, wy=1.65, wBob=0, drag=false, wg=null, WCc=null, cabOn=null, cabLast=0, wkTxt='';
const WC={
 stn:{pl:[[2.4,6.4,-108,8]],bd:[-7,8,-108,26],ob:[]},
 home:{pl:KP,bd:[-26,93,-903,34],ob:[[23.1,26.3,-72,-6],[55.1,58.3,-64,-12]]}
};
function syncStnWalk(s,isBig){
 WC.stn.pl=[s>0?[2.4,6.4,-108,8]:[-6.4,-2.4,-108,8]];
 WC.stn.bd=[s>0?-7:-8,s>0?8:7,-108,26];
 WC.stn.ob=[];
 for(let z=-34;z<=-6;z+=7)WC.stn.ob.push([s*5.4-.1,s*5.4+.1,z-.1,z+.1]);
 for(let z=-100;z<=-10;z+=18)WC.stn.ob.push([s*3-.07,s*3+.07,z-.07,z+.07]);
 for(let z=-95;z<-20;z+=24)WC.stn.ob.push([s*5.8-.35,s*5.8+.35,z-1.1,z+1.1]);
 WC.stn.ob.push([s*4.6-.1,s*4.6+.1,3.9,4.1]);
 if(isBig)WC.stn.ob.push([-s*8.5-.25,-s*8.5+.25,-84.25,-83.75]);
}
wcReady=true;
syncStnWalk(stnSide,'jo ta is ab ra ma to ct'.includes(codes[n]));
for(let z=-240;z<=0;z+=20)WC.home.ob.push([6.13,6.27,z-.07,z+.07]);
for(let z=-240;z<=0;z+=24)WC.home.ob.push([-5.87,-5.73,z-.07,z+.07]);
for(let z=-236;z<=-8;z+=19)WC.home.ob.push([6.9,7.6,z-1.1,z+1.1]);
for(const [tx,tz] of KMT)WC.home.ob.push([tx-.8,tx+.8,tz-.8,tz+.8]);
const paxOf=()=>wg===kmG?kmG.userData.pax:(zd&&zd.userData.pax);
function walkCtx(){
 if(!playing||paused)return null;
 if(home.visible&&(rev?(GM[END]-d-FRONT<60):(d<60)))return 'home';
 if(stn.visible&&Math.abs(mark-d-FRONT)<45)return 'stn';
 return null;
}
function groundH(lx,lz){for(const p of WCc.pl)if(lx>=p[0]&&lx<=p[1]&&lz>=p[2]&&lz<=p[3])return .9; return .12}
function walkOK(x,z){
 if(Math.abs(x)<2&&z<9.5&&z>-241)return false;
 WV.set(x,0,z); wg.worldToLocal(WV); const lx=WV.x, lz=WV.z, b=WCc.bd;
 if(lx<b[0]||lx>b[1]||lz<b[2]||lz>b[3])return false;
 for(const o of WCc.ob)if(lx>o[0]-.3&&lx<o[1]+.3&&lz>o[2]-.3&&lz<o[3]+.3)return false;
 const px=paxOf(); if(px)for(const p of px)if(Math.abs(p.position.x-lx)<.5&&Math.abs(p.position.z-lz)<.5)return false;
 return true;
}
function walkOn(){
 const c=walkCtx(); if(!c||v>.05||walk)return;
 wg=c==='home'?kmG:stn; WCc=WC[c]; wg.updateMatrixWorld(true);
 const pl=WCc.pl[c==='home'?1:0], s=c==='home'?(rev?-1:1):stnSide;
 WV.set(0,0,5.5); wg.worldToLocal(WV);
 const lz=Math.max(pl[2]+2,Math.min(pl[3]-2,WV.z));
 const lx=c==='home'?(pl[0]+1.1):(s>0?(pl[0]+1.1):(pl[1]-1.1));
 WV.set(lx,0,lz); wg.localToWorld(WV); wx=WV.x; wz=WV.z; wy=.9+1.65;
 lkY=s*Math.PI/2; lkP=-.05; walk=true; K.go=K.br=0; K.thrHold=0; K.brkHold=0;
 if($('thr-sl'))$('thr-sl').value=0; if($('brk-sl'))$('brk-sl').value=0;
 $('g').classList.remove('on'); $('b').classList.remove('on');
 document.body.classList.add('walk');
 say('নেমেছেন — W A S D দিয়ে হাঁটুন, মাউস টেনে ঘুরে দেখুন, Shift চেপে দৌড়, F দিয়ে ট্রেনে ফিরুন');
}
function walkOff(force){
 if(!walk)return;
 if(!force&&!(Math.abs(wx)<6.5&&wz>-2&&wz<14)){say('ককপিটে উঠতে ইঞ্জিনের দরজার কাছে যান');return}
 walk=false; lkY=lkP=0; for(const k in WK)WK[k]=0; view=5;
 document.body.classList.remove('walk'); try{document.exitPointerLock&&document.exitPointerLock()}catch(_){}
 if(!force)say('ককপিটে ফিরেছেন — সবুজ বাতি দেখে রওনা দিন');
}
function toggleWalk(){if(paused||!playing)return; if(walk)walkOff(); else walkOn()}
const wkB=$('wk');
wkB.onclick=()=>{toggleWalk(); wkB.blur()};
const WALK_ICO=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="M10 22l1-7-2-2 1-5 4 2 2 3M14 22l-1-6"/></svg>`;
const BOARD_ICO=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="14" rx="2.5"/><path d="M4 11h16M8 17l-2 4M16 17l2 4M8 20h8"/></svg>`;
function wkUpdate(){
 let t,dis=false,on=false;
 if(walk){t='board'; on=Math.abs(wx)<6.5&&wz>-2&&wz<14}
 else{t='walk'; dis=!(walkCtx()&&v<.05)}
 if(t!==wkTxt){
  wkTxt=t;
  wkB.innerHTML=t==='board'?BOARD_ICO:WALK_ICO;
  wkB.title=t==='board'?'ককপিটে উঠুন (F)':'স্টেশনে নামুন (F)';
 }
 wkB.disabled=dis; wkB.classList.toggle('on',on);
}
function walkStep(dt){
 lkY+=(WK.tr-WK.tl)*1.8*dt;
 const fw=WK.f-WK.b, st=WK.r-WK.l;
 if(fw||st){
  const sp=(WK.run?5.4:2.7)*dt/Math.hypot(fw,st), fx=-Math.sin(lkY), fz=Math.cos(lkY), rx=-Math.cos(lkY), rz=-Math.sin(lkY);
  const nx=wx+(fx*fw+rx*st)*sp, nz=wz+(fz*fw+rz*st)*sp;
  if(walkOK(nx,wz))wx=nx; if(walkOK(wx,nz))wz=nz; wBob+=dt*(WK.run?11:7.5);
 }
 WV.set(wx,0,wz); wg.worldToLocal(WV);
 wy+=((groundH(WV.x,WV.z)+1.65+((fw||st)?Math.sin(wBob)*.035:0))-wy)*Math.min(1,dt*12);
}
function camTarget(now,dt){
 if(walk){walkStep(dt); lkP=Math.max(-1.4,Math.min(1.4,lkP)); P.set(wx,wy,wz)}
 else{
  if(!drag&&!document.pointerLockElement){const k=1-Math.min(1,dt*3); lkY*=k; lkP*=k}
  lkY=Math.max(-2.4,Math.min(2.4,lkY)); lkP=Math.max(-.7,Math.min(.8,lkP));
  const sw=Math.min(1,v/33); P.set(EYE[0]+Math.sin(now*.0021)*.004*sw,EYE[1]+Math.sin(now*.011)*.006*sw,EYE[2]);
 }
 const cp=Math.cos(lkP);
 Q.set(P.x-Math.sin(lkY)*cp*20,P.y+Math.sin(lkP)*20,P.z+Math.cos(lkY)*cp*20);
}
addEventListener('mousedown',e=>{
 if(!playing||paused||(!walk&&view!==5))return;
 if(e.target&&e.target.closest&&e.target.closest('button,.gl,.w-modal,#menu'))return;
 drag=true; if(walk&&R.domElement.requestPointerLock){try{Promise.resolve(R.domElement.requestPointerLock()).catch(()=>{})}catch(_){}}
});
addEventListener('mouseup',()=>{drag=false});
addEventListener('mousemove',e=>{
 if(!(drag||document.pointerLockElement)||!playing||paused||(!walk&&view!==5))return;
 lkY+=e.movementX*.003; lkP-=e.movementY*.003;
});

const endBuf=new T.Group();
{
 box(endBuf,2.6,.9,.28,0xd7262e,0,1.15,0);
 box(endBuf,2.6,.22,.32,0xf6c945,0,1.15,0);
 for(const s of[-1,1]){
  cyl(endBuf,.14,.25,0x25282c,s*.95,1.15,.22,'z');
  box(endBuf,.14,1.35,.14,0x2c3036,s*1.05,.68,-.28).rotation.x=.42;
 }
}
S.add(endBuf);
const startBuf=endBuf.clone(); startBuf.rotation.y=Math.PI; S.add(startBuf);
const turnAround=()=>{
 if(activeMission){say('মিশন চলাকালীন ইঞ্জিন ঘোরানো যাবে না');return}
 if(v>.08){say('ইঞ্জিন ঘোরাতে আগে ট্রেন থামান');return}
 if(walk&&typeof walkOff=='function')walkOff(true);
 rev=!rev; d=0; v=0; ld=null; if(window.RailPhysics)window.RailPhysics.reset();
 showTrain(); apply(); [x0,z0,a0]=sample(0); track(); map(performance.now());
 wait=tot=3; say(rev?'🔄 ফিরতি যাত্রা: রাজশাহী → ঢাকা (ইঞ্জিন ঘোরানো হয়েছে)':'🔄 যাত্রা: ঢাকা → রাজশাহী (ইঞ্জিন ঘোরানো হয়েছে)');
};
if($('rv'))$('rv').onclick=turnAround;
let last=performance.now();
function loop(now){
 const rawDt=Math.max(0,Math.min((now-last)/1000,.05)); last=now;
 if(paused){PP.render();requestAnimationFrame(loop);return}
 const dt=rawDt;
 if(walk||derailed||missionEnded){K.go=K.br=0}
 const onBr=br.visible&&d>bs-40&&d<bs+820, nearSt=(mark-d)<380&&(mark-d)>-30;
 const brkMult=activeMission?(activeMission.brakeMult||1):1;
 const brLim=activeMission?(activeMission.bridgeLimit||22):22;
 v=window.RailPhysics?window.RailPhysics.step(v,dt,{go:K.go,br:K.br,thrHold:K.thrHold,brkHold:K.brkHold,blocked:wait>0||derailed||missionEnded},{onBridge:onBr,nearStation:nearSt,brakeMult:brkMult,bridgeLimit:brLim}):Math.max(0,Math.min(33,v+(K.br?-4*brkMult:K.go?1.8:-.05)*dt));
 if(!playing||derailed||missionEnded)v=0; if(wait>0&&wait<Infinity){v=0;wait-=dt;if(wait<=0)chime()}
 if(playing&&!walk&&wait<Infinity&&!derailed&&!missionEnded)el+=dt;
 if(bs-d>=350&&bs-d-v*dt<350) say('সামনে যমুনা রেল সেতু! গতি কমান');
 if(playing&&onBr&&v>brLim+1.5){bridgeFast=true}
 if(playing&&!bridgeSafeDone&&br.visible&&d>bs+820){
  bridgeSafeDone=true;
  if(!bridgeFast&&window.RailMissions){notifyBadges(window.RailMissions.incStat('bridgesSafe',1)); syncCareerUI()}
 }
 if(playing&&K.br&&v>8&&Math.random()<.28)spawnSparks(2,0,.35,-1.5+Math.random()*6,4.5);
 if(playing&&activeMission&&!missionEnded&&!derailed&&activeMission.timeLimitMin&&el>activeMission.timeLimitMin*60){
  openResultModal(false,'সময়সীমা শেষ হয়ে গেছে!',0,0,[],null);
 }
 d+=v*dt;
 const endLimit=GM[END]-FRONT+10;
 if(d<0){d=0;v=0;}
 if(d>=endLimit){d=endLimit;if(v>0){v=0;if(window.RailPhysics)window.RailPhysics.reset();say(rev?'ঢাকা (কমলাপুর) টার্মিনাল শেষ! ঘুরাতে “ঘুরান (R)” চাপুন':'রাজশাহী টার্মিনাল শেষ! ফিরতি যাত্রার জন্য “ঘুরান (R)” চাপুন');}}
 const moved=(d!==ld);
 [x0,z0,a0]=sample(d); if(moved){track();map(now);ld=d;_mapLast=now}else if(now-_mapLast>55){map(now);_mapLast=now}
 const left=mark-d-FRONT;
 if(!done&&!derailed&&!missionEnded){
  if(v==0&&Math.abs(left)<=15){
   const absL=Math.abs(left);
   const p=Math.round(100-absL*4);
   const smoothBonus=(window.RailPhysics&&window.RailPhysics.state.brake<.65)?15:0;
   const gained=p+smoothBonus;
   const stars=absL<=3.5?'★★★':absL<=8.5?'★★☆':'★☆☆';
   score+=gained; done=true; wait=tot=3;
   const isBest=window.RailSettings?window.RailSettings.recordScore(score):false;
   let bdg=[];
   if(window.RailMissions){
    window.RailMissions.grantXp(absL<=3.5?25:15);
    bdg.push(...window.RailMissions.incStat('stops',1));
    if(absL<=3.5)bdg.push(...window.RailMissions.incStat('perfectStops',1));
    notifyBadges(bdg); syncCareerUI();
   }
   say(`${names[n]} ${stars} +${bn(gained)}${smoothBonus?' (স্মুথ ব্রেক)':''} · ${late()}`);
   if(activeMission&&n===activeMission.targetStop){
    const mStars=hp>=85&&!bridgeFast?3:hp>=50?2:1;
    const res=window.RailMissions?window.RailMissions.completeMission(activeMission.id,mStars,score,hp>=99):{xpGain:0,badges:[],rankRes:null};
    openResultModal(true,`${names[n]} স্টেশনে নিরাপদে পৌঁছেছেন!`,mStars,res.xpGain,res.badges,res.rankRes);
   }else if(n==END){
    let fBdg=rev&&window.RailMissions?window.RailMissions.incStat('returnWins',1):[];
    if(window.RailMissions){window.RailMissions.grantXp(100); syncCareerUI()}
    const bestTxt=window.RailSettings?` · সেরা: ${bn(window.RailSettings.data.bestScore)}`:'';
    openResultModal(true,`${rev?'কমলাপুর':'রাজশাহী'} পৌঁছে গেছেন!${isBest?' (নতুন রেকর্ড!)':bestTxt}`,hp>=85?3:hp>=50?2:1,100,fBdg,null);
   }
  }else if(left<-25){
   if(activeMission&&n===activeMission.targetStop){
    openResultModal(false,`${names[n]} স্টেশন পার হয়ে গেছেন!`,0,0,[],null);
   }else{score-=30;done=true;say('স্টেশন পার হয়ে গেল! −৩০')}
  }
  else if(v>3&&left>0&&left<v*v/6+20) say('এখনই ব্রেক করুন!');
 }
 if(done&&!missionEnded&&!derailed&&left<-380&&n<END){n++;next()}

 /* ===== Action Hazards (fallen tree, sabotage red flare, stalled crossing truck) ===== */
 {
  let showT=false, showS=false, showC=false, newAct=null;
  for(const hz of hazards){
   if(hz.cleared)continue;
   const dist=hz.s-d-FRONT;
   if(playing&&!hz.warned&&dist<420&&dist>40){
    hz.warned=true;
    if(hz.type==='sabotage')showRadio('🚨 নাশকতা অ্যালার্ট!','সামনে লাল ফ্লেয়ার ও ভাঙা লাইন — থেমে E চেপে রিপোর্ট করুন!');
    else if(hz.type==='tree')showRadio('⚠️ ঝড়ের সতর্কতা','সামনে লাইনে গাছ পড়েছে — থেমে E চেপে সরান!');
    else if(hz.type==='cross')showRadio('⚠️ রেলগেট বিপদ','রেলগেটে ট্রাক আটকে আছে — হর্ন দিন বা ব্রেক করুন!');
   }
   if(hz.type==='tree'&&dist<520&&dist>-140){showT=true; place(treeHaz,hz.s)}
   if(hz.type==='sabotage'&&dist<540&&dist>-140){showS=true; place(sabHaz,hz.s)}
   if(hz.type==='cross'&&!hz.hit&&dist<520&&dist>-140){showC=true; crTruck.position.set(hz.x,0,0)}
   if(playing&&!derailed&&!missionEnded&&!hz.hit&&dist<3.5&&dist>-10){
    hz.hit=true; hz.cleared=true;
    if(hz.type==='sabotage')applyDamage(v>12?100:55,'ভাঙা লাইনে সংঘর্ষ! নাশকতা ফ্লেয়ার উপেক্ষা করেছেন',v>13);
    else if(hz.type==='tree')applyDamage(Math.min(80,28+v*1.7),'পড়ে থাকা গাছের সাথে সংঘর্ষ!',v>28);
    else if(hz.type==='cross')applyDamage(Math.min(70,22+v*1.6),'রেলগেটে ট্রাকের সাথে সংঘর্ষ!',v>27);
   }
   if(playing&&!derailed&&!missionEnded&&(hz.type==='tree'||hz.type==='sabotage')&&dist>-18&&dist<155){
    newAct=hz;
   }
  }
  for(const hz of hazards){
   if(hz.type==='cross'&&hz.cleared&&!hz.hit&&Math.abs(hz.x)<18){
    hz.x+=9.5*dt;
    if(hz.s-d-FRONT<520&&hz.s-d-FRONT>-140){showC=true; crTruck.position.set(hz.x,0,0)}
   }
  }
  treeHaz.visible=showT; sabHaz.visible=showS; crTruck.visible=showC&&cr.visible;
  if(showS){const fl=.65+.55*Math.sin(now*.022); flareA.scale.setScalar(fl); flareB.scale.setScalar(1.25-fl*.4); flareLight.intensity=2.2+Math.sin(now*.028)*1.6}
  actTarget=newAct;
  const ab=$('act-btn');
  if(ab){
   const canShow=playing&&!paused&&!derailed&&!missionEnded&&!!newAct&&v<.5;
   ab.hidden=!canShow;
   if(canShow)$('act-t').textContent=newAct.type==='sabotage'?'কন্ট্রোল রুমে রিপোর্ট (E)':'গাছ সরান (E)';
  }
 }
 updateSparks(dt);
 if(dmgFlash>0){dmgFlash=Math.max(0,dmgFlash-dt*1.9); if($('dmg-flash'))$('dmg-flash').style.opacity=dmgFlash.toFixed(2)}
 if(ltFlash>0){ltFlash=Math.max(0,ltFlash-dt*4.5); if($('lt-flash'))$('lt-flash').style.opacity=ltFlash.toFixed(2)}

 if(cowAt>0){
  const cl=cowAt-d-FRONT;
  if(scared){cowX+=8*dt; cowLegs.forEach((lg,i)=>lg.rotation.x=Math.sin(now*.018+i*1.6)*.55); cow.position.y=Math.abs(Math.sin(now*.018))*.09}
  else{cowLegs.forEach(lg=>lg.rotation.x=0); cow.position.y=0; cowTail.rotation.z=Math.sin(now*.004)*.22}
  if(!scared&&cl<4&&!derailed&&!missionEnded){scared=true;score-=20;applyDamage(12,'গরু ধাক্কা! হর্ন দিন −২০')}
  else if(!scared&&cl<180&&!warned){warned=true;say('লাইনে গরু! হর্ন দিন 📯')}
  place(cow,cowAt,cowX,-Math.PI/2);
 }
 cow.visible=cowAt>0&&cowX<20;
 place(stn,mark); place(br,bs); br.visible=bs-d<600&&bs-d>-1100;
 place(endBuf,GM[END]+18); endBuf.visible=(GM[END]+18-d)<450&&(GM[END]+18-d)>-120;
 place(startBuf,-6,0,Math.PI); startBuf.visible=d<160;
 place(home,rev?GM[END]-395:FRONT,0,rev?Math.PI:0); home.visible=rev?(GM[END]-d<950):(d<520);
 for(const o of homeExtras)o.visible=!rev&&(playing||o===homeExtras[homeExtras.length-1]);
 {let bp=null, bD=1e9;
  for(const p of passList){const df=Math.abs(p.s-d); if(df<bD){bD=df;bp=p}}
  passCur=bp&&bp.s-d<620&&bp.s-d>-420?bp:null;
  passStn.visible=!!passCur;
  if(passCur){
   if(passCode!==passCur.code){
    passCode=passCur.code; pSign.material=signTexCode(passCode);
    passSide=sideOf(passCode); passBOff=isIsland(passCode,passSide)?3.5:0;
    setStnSide(passParts,passSide,false); pStnLight.position.x=passSide*3;
    zdressTo(pzd,passStn,pSign.material,passCode,passSide,passBOff);
   }
   place(passStn,passCur.s);
   const pd=passCur.s-d-FRONT;
   if(playing&&!passedSet.has(passCur.code)&&pd<110&&pd>-20){passedSet.add(passCur.code);say(STN[passCur.code][0]+' স্টেশন · সবুজ সিগন্যাল (থামবে না)')}
  }}
 if(crAt>0){
  const cd=crAt-d; cr.visible=cd<520&&cd>-420;
  if(cr.visible){place(cr,crAt);crLightM.emissiveIntensity=cd<320&&cd>-60?(Math.sin(now*.012)>0?2.6:.1):.15}
 }else cr.visible=false;
 let flyS=-1;
 {let bD=1e9; for(const s of flyList){const df=Math.abs(s-d); if(df<bD){bD=df; flyS=s}}
  fly.visible=flyS>0&&flyS-d<520&&flyS-d>-420;
  if(fly.visible){place(fly,flyS);
   for(const q of flyCars){q.x+=q.dir*q.sp*dt; if(q.x>62)q.x=-62; if(q.x<-62)q.x=62; q.c.position.x=q.x}
  }}
 {const km=kmAt(d); jet.visible=km>10&&km<22;
  if(jet.visible){const jt=((now*.022)%280)-140; jet.position.set(jt*.7,82+jt*.18,85-jt*.35); jet.rotation.set(-.12,Math.PI*.65,0)}}
 for(const q of birdList){
  q.z-=q.sp*dt; if(q.z<-120)q.z=160+Math.random()*80;
  q.b.position.set(q.x+Math.sin(now*.0006+q.ph)*6,q.y+Math.sin(now*.002+q.ph)*.6,q.z);
  const fl=Math.sin(now*.013+q.ph)*.55; q.wL.rotation.z=fl; q.wR.rotation.z=-fl;
 }
 {const km=kmAt(d), wantRain=stormOn?1:(km>126&&km<196&&Math.sin(km*.25)>.15?1:0);
  rainAmt+=(wantRain-rainAmt)*Math.min(1,dt*.35);
  rain.visible=rainAmt>.02;
  if(playing&&stormOn){
   ltTimer-=dt;
   if(ltTimer<=0){ltTimer=5+Math.random()*9; ltFlash=.65; thunderSnd(); shake=Math.max(shake,.09)}
  }
  if(rain.visible){
   rainMat.opacity=rainAmt*.38;
   const a=rainGeo.attributes.position.array, sy=26*dt, sz=(v*.5+5)*dt;
   for(let i=0;i<RAIN_N;i++){
    const k=i*6; a[k+1]-=sy; a[k+4]-=sy; a[k+2]-=sz; a[k+5]-=sz;
    if(a[k+1]<0){const x=(Math.random()-.5)*70,z=(Math.random()-.5)*70+12,y=28+Math.random()*10;a[k]=x;a[k+1]=y;a[k+2]=z;a[k+3]=x-.12;a[k+4]=y-1.1;a[k+5]=z-.35}
   }
   rainGeo.attributes.position.needsUpdate=true;
  }}
 
 for(const t of trees){const s=((t.userData.z-d)%900+900)%900-350,l=t.userData.x??(t.userData.x=t.position.x),pr=t.userData.r||0,ws=d+s,u=ws-bs,inHome=home.visible&&(rev?(l>-150-pr&&l<58+pr&&(GM[END]-395-ws)>-930-pr&&(GM[END]-395-ws)<65+pr):(l>-58-pr&&l<150+pr&&(ws-FRONT)>-930-pr&&(ws-FRONT)<65+pr)); place(t,ws,l); t.visible=zok(t,ws)&&!inStnZone(l,ws,mark,stnSide,stnBOff,pr)&&!(passCur&&inStnZone(l,ws,passCur.s,passSide,passBOff,pr))&&!inHome&&!(br.visible&&u>-18-pr&&u<818+pr)&&!(cr.visible&&Math.abs(ws-crAt)<10+pr&&Math.abs(l)<50+pr)&&!(fly.visible&&Math.abs(ws-flyS)<12+pr&&Math.abs(l)<68+pr)}

 $('sp').textContent=bn(Math.round(v*3.6));
 {const pm=$('ph-meta'), pl=$('ph-lim'); if(window.RailPhysics){const st=window.RailPhysics.state, lim=Math.round(st.speedLimit*3.6), spd=Math.round(v*3.6); if(pm)pm.textContent=`N${bn(st.notch)}`; if(pl){pl.textContent=`সীমা ${bn(lim)}`; pl.classList.toggle('warn',spd>lim+2);}
  const thrPct=Math.round(st.throttle*100), brkPct=Math.round(st.brake*100);
  if($('thr-fill'))$('thr-fill').style.height=thrPct+'%';
  if($('thr-val'))$('thr-val').textContent='N'+bn(st.notch);
  if($('brk-fill'))$('brk-fill').style.height=brkPct+'%';
  if($('brk-val'))$('brk-val').textContent=bn(brkPct)+'%';
  if((K.go||K.br)&&$('thr-sl')&&$('brk-sl')){
   if(K.go){$('thr-sl').value=st.notch; K.thrHold=st.throttle}
   if(K.br){$('brk-sl').value=brkPct; K.brkHold=st.brake}
  }
 }}
 const arc=$('sp-arc'); if(arc){const f=Math.min(1,v/33); arc.style.strokeDashoffset=(154*(1-f)).toFixed(1); arc.style.stroke=f>.8?'#ef4444':f>.45?'#fbbf24':'#34d399'}
 const i=Math.min(n+(done?1:0),END); $('st').textContent=names[i]+' · '+times[i];
 $('ds').textContent=done?'—':bn(Math.round(Math.abs(left)))+(left<0?' মি পেছনে':' মি');
 {const et=$('eta'), es=$('eta-s');
  if(done){et.textContent='—';es.textContent=n==END?'পৌঁছেছেন':'স্টেশনে';es.className='eta-tag ok'}
  else if(left<=0){et.textContent=hm(clock());es.textContent='পার';es.className='eta-tag late'}
  else if(v<1){et.textContent='—';es.textContent='স্থির';es.className='eta-tag'}
  else{
   const cur=clock(), etaMin=cur+(left/v)/SPH, sched=dep+run.slice(0,i+1).reduce((a,b)=>a+b,0), diff=Math.round(etaMin-sched);
   et.textContent=hm(((etaMin%1440)+1440)%1440);
   if(Math.abs(diff)<1){es.textContent='ঠিক সময়';es.className='eta-tag ok'}
   else if(diff<0){es.textContent=bn(Math.abs(diff))+' মি আগে';es.className='eta-tag early'}
   else{es.textContent=bn(diff)+' মি দেরি';es.className='eta-tag late'}
  }}
 $('sc').textContent=bn(score); $('tm').textContent=hm(clock()); signal(); sound(); cabUpd(now); wkUpdate(); if(playing)updateMissionHUD();

 for(const w of wheels) w.rotation.x+=v*dt/.48;
 for(const f of fans) f.rotation.y+=(K.go?14:2)*dt;
 beaconMat.emissiveIntensity=playing?.25+1.8*(.5+.5*Math.sin(now*.009)):.3;
 {const thr=playing&&K.go&&wait<=0;
  for(const q of smokePuffs){
   q.age+=dt;
   if(q.age>=q.life){
    q.age=0; q.life=thr?1.35+Math.random()*.6:1.9+Math.random()*.6;
    q.vx=(Math.random()-.5)*.4; q.vy=thr?2.6+Math.random()*.8:1.1+Math.random()*.4;
    q.vz=-v*.9-(thr?3.2:1.2); q.s0=thr?.55:.36; q.dark=thr?1:0;
    q.sp.position.set((Math.random()-.5)*.1,4.62,-2.1);
   }
   const p=q.age/q.life, sh=.22+dayLevel*.78, col=(q.dark?.24:.56)*sh;
   q.sp.position.x+=q.vx*dt; q.sp.position.y+=q.vy*dt*(1-p*.4); q.sp.position.z+=q.vz*dt;
   const sc=q.s0*(1+p*(q.dark?4.2:2.6)); q.sp.scale.set(sc,sc,1);
   q.sp.material.color.setRGB(col,col,col*1.04);
   q.sp.material.opacity=(1-p)*Math.min(1,p*6)*(q.dark?.42:.18);
  }}
 waterTex.offset.x=(waterTex.offset.x+dt*.025)%1; waterTex.offset.y=(waterTex.offset.y+dt*.012)%1;
 if(xr) for(const q of dots){q.p=(q.p+dt*(K.go?.7:.08))%1;q.o.position.copy(q.c.getPoint(q.p))}
 zenv(dt); if(moved){const oy=-((d/3.4615)%1);if(grav.map)grav.map.offset.y=oy;if(grav.normalMap)grav.normalMap.offset.y=oy;if(grav.roughnessMap)grav.roughnessMap.offset.y=oy; gnd.rotation.y=-a0; const gs=_fldAlb?25:50; fld.map.offset.set((x0/gs)%1,(-z0/gs)%1); if(_fldNrm)_fldNrm.offset.set((x0/gs)%1,(-z0/gs)%1);}
 if((playing&&view===5)||walk)camTarget(now,dt); else if(playing)Q.set(...views[view][1]); else{orb+=dt*.22;const sw=Math.sin(orb),wide=cam.aspect>=1;Q.set(wide?.6:0,2.95,3.2);P.set((wide?-10.4:-8.4)+sw*1.8,4.05+Math.sin(orb*1.35)*.35,(wide?16.8:20.4)+Math.cos(orb*.9)*1.4)}
 if(playing&&view!==5&&!walk)P.set(...views[view][0]).sub(Q).multiplyScalar(cam.aspect<1?1.45:1).add(Q);
 if(walk){cam.position.copy(P);look.copy(Q)}else{const cb=playing&&view===5;cam.position.lerp(P,cb?.16:playing?.08:.035); look.lerp(Q,cb?.22:.08)}
 if(playing&&!walk&&v>4&&(view<3||view===5)){const sh=(v/33)*.022;cam.position.x+=Math.sin(now*.051)*sh;cam.position.y+=Math.cos(now*.067)*sh*.7}
 if(shake>.001){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake*.75;shake*=Math.max(0,1-dt*4.2)}
 const wantFov=(walk?74:playing&&view===5?66:(cam.aspect<1?72:45))+(playing&&!walk?(v/33)*4.2:0);
 {const wn=(walk||(playing&&view===5))?.12:.5; if(cam.near!==wn){cam.near=wn;cam.updateProjectionMatrix()}}
 if(Math.abs(cam.fov-wantFov)>.05){cam.fov+=(wantFov-cam.fov)*.08;cam.updateProjectionMatrix()}
 off+=((playing||cam.aspect<1.1?0:.18)-off)*.05;
 if(off>.002)cam.setViewOffset(innerWidth,innerHeight,-innerWidth*off,0,innerWidth,innerHeight); else if(cam.view&&cam.view.enabled)cam.clearViewOffset();
 cam.lookAt(look);
 if(PP.bloom){const hr=clock()/60, nightK=hr<6||hr>18.5?1:hr<7.5||hr>17?.45:0; PP.bloom.strength=.12+nightK*.24;}
 PP.render();
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
}

if(window.THREE) Promise.allSettled([document.fonts.load("700 40px 'RailDigits'",'০১২৩৪৫৬৭৮৯'),document.fonts.load("700 40px 'Hind Siliguri'",'রেলযাত্রা'),document.fonts.load("400 48px 'Tiro Bangla'",'রেলযাত্রা')]).finally(start);
else say('3D লাইব্রেরি লোড হয়নি। পেজটি আবার লোড করুন।');
