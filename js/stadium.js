// PITCH11 – Stadion: lelátók, tető, reklámtáblák
// Stadion
const SC0=scene.children.length;
const glowC=document.createElement('canvas');glowC.width=glowC.height=64;{const g=glowC.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,250,230,1)');r.addColorStop(0.25,'rgba(255,240,200,0.5)');r.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}
const glowM=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(glowC),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
function glow(x,y,z,sc,par){const sp=new THREE.Sprite(glowM);sp.position.set(x,y,z);sp.scale.set(sc,sc,1);(par||scene).add(sp);return sp}
let skyM;{const sc=document.createElement('canvas');sc.width=4;sc.height=256;const g=sc.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#05080f');gr.addColorStop(0.4,'#121c36');gr.addColorStop(0.49,'#3d2f4c');gr.addColorStop(0.52,'#15161d');gr.addColorStop(1,'#08080b');g.fillStyle=gr;g.fillRect(0,0,4,256);
 skyM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),side:THREE.BackSide,fog:false});scene.add(new THREE.Mesh(new THREE.SphereGeometry(330,32,16),skyM))}
const wallM=Mt(0x23262e),concM=Mt(0x4a4f5a),roofM=new THREE.MeshLambertMaterial({color:0x2a2e36,side:THREE.DoubleSide}),stripM=Mb(0xfff4d6);
const seatC=document.createElement('canvas');seatC.width=seatC.height=64;{const g=seatC.getContext('2d');g.fillStyle='#2b3140';g.fillRect(0,0,64,64);g.fillStyle='#2a55a8';for(let y=0;y<64;y+=16)g.fillRect(0,y+7,64,6)}
const TIERS=[{d0:8,rows:16,dep:0.8,rise:0.45,y0:0.6},{d0:23,rows:14,dep:0.85,rise:0.62,y0:9.5}];
const SIDES=[{len:W+16,f:(x,d)=>[x,-(HH+d)],ry:0,o:[0,-HH]},{len:H+16,f:(x,d)=>[HW+d,x],ry:-Math.PI/2,o:[HW,0]},{len:H+16,f:(x,d)=>[-(HW+d),-x],ry:Math.PI/2,o:[-HW,0]},{len:W+16,f:(x,d)=>[-x,HH+d],ry:Math.PI,o:[0,HH]}];
const ledC=document.createElement('canvas');ledC.width=2048;ledC.height=64;{const g=ledC.getContext('2d'),ads=[['PITCH11','#0b1a10','#3ad16b'],['WINDMILL ENERGY','#111','#f5c542'],['MOONLIGHT BANK','#5a0f22','#fff'],['STARDUST TV','#0d2a66','#fff'],['GREENFIELD SPORT','#0e3d22','#e8ffe8'],['PIXEL BOOTS','#222','#ff6a2a']],w=2048/ads.length;
 ads.forEach(([t,bg,fg],i)=>{g.fillStyle=bg;g.fillRect(i*w,0,w,64);g.fillStyle=fg;g.font='bold 34px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(t,i*w+w/2,34)})}
const leds=[],STPART=[],seatT=[],stTag=(g,n,si,ti)=>g.children.slice(n).forEach(o=>{o.userData.sp={si,ti};if(!o.visible)o.userData.gap=1;STPART.push(o)});
function board(len,h,par,x,y,z,ry){const t=new THREE.CanvasTexture(ledC);t.wrapS=THREE.RepeatWrapping;t.repeat.x=len/(32*h);leds.push(t);const m=new THREE.Mesh(new THREE.PlaneGeometry(len,h),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.y=ry||0;par.add(m);
 const bk=new THREE.Mesh(new THREE.BoxGeometry(len,h,0.15),wallM);bk.position.set(x,y,z);bk.rotation.y=ry||0;bk.translateZ(-0.09);par.add(bk)}
for(const sx of[-1,1])board((W+10)/2-3,0.9,scene,sx*((W+10)/4+1.5),0.45,-(HH+4),0);board(W+10,0.9,scene,0,0.45,HH+4,Math.PI);board(H,0.9,scene,HW+4,0.45,0,-Math.PI/2);board(H,0.9,scene,-(HW+4),0.45,0,Math.PI/2);
const fans=[...Array(6)].map(()=>({m:[],c:[]})),flashPts=[],teamPts=[[],[]],banners=[],photoPts=[],NEU=[0xd8d8d8,0x2b2b2b,0xc9a26a,0x7a3b2e,0x3b5f8a,0xe8e0c8,0x556b2f];
const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
SIDES.forEach((sd,si)=>{const g=new THREE.Group();g.position.set(sd.o[0],0,sd.o[1]);g.rotation.y=sd.ry;scene.add(g);const L=sd.len;
 TIERS.forEach((tr,ti)=>{const g0=g.children.length,D=tr.rows*tr.dep,Hh=tr.rows*tr.rise,al=Math.atan2(Hh,D),st=new THREE.CanvasTexture(seatC);st.wrapS=st.wrapT=THREE.RepeatWrapping;st.repeat.set(L/3,tr.rows/4);seatT.push(st);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(L,Math.hypot(D,Hh)),new THREE.MeshLambertMaterial({map:st,color:0xb4bccb}));pl.position.set(0,tr.y0+Hh/2,-(tr.d0+D/2));pl.rotation.x=-(Math.PI/2-al);g.add(pl);const gap=si===0&&ti===0;if(gap){pl.visible=false;for(const sx of[-1,1]){const q=pl.clone();q.visible=true;q.scale.x=(L/2-3.2)/L;q.position.x=sx*(L/4+1.6);g.add(q)}
  const dd=tr.d0+D-14.6,hh=tr.y0+Hh-4.3,fl=new THREE.Mesh(new THREE.PlaneGeometry(6.4,Math.hypot(dd,hh)),concM);fl.position.set(0,4.3+hh/2,-(14.6+dd/2));fl.rotation.x=pl.rotation.x;g.add(fl)}
  for(let x=-L/2;x<L/2;x+=12){if(gap&&Math.abs(x+0.6)<3.6)continue;const a=new THREE.Mesh(new THREE.PlaneGeometry(1.1,Math.hypot(D,Hh)),concM);a.position.set(x+0.6,tr.y0+Hh/2,-(tr.d0+D/2));a.rotation.x=pl.rotation.x;a.translateZ(0.05);g.add(a)}
  const fw=new THREE.Mesh(new THREE.BoxGeometry(L,ti?1.4:1.1,0.4),concM);fw.position.set(0,ti?tr.y0-0.4:0.55,-(tr.d0-0.2));g.add(fw);const rl=new THREE.Mesh(new THREE.BoxGeometry(L,0.05,0.05),Mt(0x9aa0aa));rl.position.set(0,fw.position.y+(ti?0.7:0.55)+0.45,-(tr.d0-0.2));g.add(rl);if(si===0&&ti===0){fw.visible=rl.visible=false;for(const sx of[-1,1])for(const o of[fw,rl]){const q=o.clone();q.visible=true;q.scale.x=(L/2-3.2)/L;q.position.x=sx*(L/4+1.6);g.add(q)}}
  for(let r=0;r<tr.rows;r++)for(let x=-L/2+0.5;x<L/2-0.5;x+=0.8){if(Math.random()<0.15||((x+L/2)%12)<1.2||(si===0&&ti===0&&Math.abs(x)<3.6))continue;const d=tr.d0+r*tr.dep+tr.dep*0.55,y=tr.y0+r*tr.rise,[X,Z]=sd.f(x+rnd(-0.12,0.12),d);
   let k=Math.random()<0.55?0:Math.random()<0.9?2:1;if(si===1&&ti===1&&x>-12)k=Math.random()<0.85?1:2;
   const sc=rnd(0.85,1.1),f=fans[k*2+(Math.random()<0.5?0:1)];_q.setFromEuler(_e.set(0,sd.ry+rnd(-0.3,0.3),0));f.m.push(new THREE.Matrix4().compose(_v.set(X,y,Z),_q,_s.set(sc,sc*rnd(0.9,1.1),sc)));f.c.push(k===2?pick(NEU):k);if(Math.random()<0.03)flashPts.push([X,y+1.2,Z]);if(k<2&&Math.random()<0.02)teamPts[k].push([X,y+1.2,Z,sd.ry])}stTag(g,g0,si,ti)});const g1=g.children.length;
 if(si===1||si===2){const k=si===2?0:1,tr=TIERS[k],D=tr.rows*tr.dep,Hh=tr.rows*tr.rise,cv2=document.createElement('canvas');cv2.width=1024;cv2.height=200;const tt=new THREE.CanvasTexture(cv2),bn=new THREE.Mesh(new THREE.PlaneGeometry(30,6),new THREE.MeshBasicMaterial({map:tt}));
  bn.position.set(k?14:0,tr.y0+Hh*0.5,-(tr.d0+D*0.5));bn.rotation.x=-(Math.PI/2-Math.atan2(Hh,D));bn.translateZ(1.2);g.add(bn);banners[k]={cv:cv2,tt};if(!k)stTag(g,g1,si,0)}const g2=g.children.length-(si===1?1:0);
 board(L,1.3,g,0,8.6,-22.7,0);
 const cf=new THREE.Mesh(new THREE.BoxGeometry(L,0.5,2.4),concM);cf.position.set(0,7.6,-21.8);g.add(cf);
 const bw=new THREE.Mesh(new THREE.BoxGeometry(L+4,30,1),wallM);bw.position.set(0,15,-36.5);g.add(bw);
 const rf=new THREE.Mesh(new THREE.BoxGeometry(L+6,0.6,20),roofM);rf.position.set(0,27,-28);rf.rotation.x=0.05;g.add(rf);
 const sp=new THREE.Mesh(new THREE.BoxGeometry(L+6,0.3,0.4),stripM);sp.position.set(0,26.4,-18.2);g.add(sp);
 for(let x=-L/2+6;x<L/2;x+=12)glow(x,26,-18,5,g);
 for(let x=-L/2+10;x<L/2;x+=25){const c2=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.4,28,8),wallM);c2.position.set(x,14,-35.5);g.add(c2)}stTag(g,g2,si,1)});
// Saroktornyok homlokzata: szalagablakok, belső fényekkel
const towM=(()=>{const cv=document.createElement('canvas');cv.width=256;cv.height=384;const g=cv.getContext('2d'),e=document.createElement('canvas');e.width=256;e.height=384;const h=e.getContext('2d');g.fillStyle='#59606b';g.fillRect(0,0,256,384);h.fillStyle='#000';h.fillRect(0,0,256,384);for(let y=0;y<8;y++){const Y=22+y*46;g.fillStyle='#1d2530';g.fillRect(10,Y,236,26);for(let x=0;x<14;x++){const on=Math.random()<0.62,c=on?(Math.random()<0.75?`rgba(255,${205+Math.random()*30|0},150,${0.35+Math.random()*0.5})`:'rgba(170,205,255,.45)'):'rgba(40,60,80,.25)';h.fillStyle=c;h.fillRect(12+x*16.7,Y+2,14.6,22)}g.fillStyle='#737b87';g.fillRect(0,Y+30,256,4)}return new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(cv),emissiveMap:new THREE.CanvasTexture(e),emissive:0xffffff,emissiveIntensity:0.75})})();
