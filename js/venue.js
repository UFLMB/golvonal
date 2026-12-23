// PITCH11 – Kispad, kijelző, stadionhangulat, alagút, öltözők, sajtóterem, konfetti
for(const x of[-9,9]){const dg=new THREE.Mesh(new THREE.BoxGeometry(6,1.75,0.12),Mt(0x1a1d24));dg.position.set(x,0.87,-(HH+3.25));scene.add(dg);for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(0.1,1.75,1.2),dg.material);w.position.set(x+s*2.98,0.87,-(HH+2.7));scene.add(w)}const bn=new THREE.Mesh(new THREE.BoxGeometry(5.8,0.1,0.5),Mt(0x3a4152));bn.position.set(x,0.4,-(HH+2.82));scene.add(bn);
 const rf=new THREE.Mesh(new THREE.BoxGeometry(6.2,0.08,1.8),new THREE.MeshLambertMaterial({color:0xbfd8ff,transparent:true,opacity:0.35}));rf.position.set(x,1.75,-(HH+2.4));scene.add(rf)}
const sbC=document.createElement('canvas');sbC.width=512;sbC.height=224;const sbX=sbC.getContext('2d'),sbT=new THREE.CanvasTexture(sbC);let sbS='';
for(const sx of[-1,1]){const X=sx*(HW+4),Z=-(HH+30),m=new THREE.Mesh(new THREE.PlaneGeometry(18,7.9),new THREE.MeshBasicMaterial({map:sbT}));m.position.set(X,31,Z);m.rotation.y=Math.atan2(-X,-Z);scene.add(m);
 const fr=new THREE.Mesh(new THREE.BoxGeometry(19,8.8,0.6),wallM);fr.position.copy(m.position);fr.rotation.y=m.rotation.y;fr.translateZ(-0.35);scene.add(fr)}
function drawSB(){if(!kits[1])return;const t=`${kits[0].s} ${score[0]} – ${score[1]} ${kits[1].s}|${minute()}'`;if(t===sbS)return;sbS=t;const g=sbX;
 g.fillStyle='#05070c';g.fillRect(0,0,512,224);g.fillStyle='#3ad16b';g.font='bold 26px system-ui';g.textAlign='center';g.fillText('SDG STADIUM',256,40);
 g.fillStyle=hex(kits[0].c);g.fillRect(24,70,150,90);g.fillStyle=hex(kits[1].c);g.fillRect(338,70,150,90);
 g.font='bold 44px system-ui';g.fillStyle=hex(kits[0].num);g.fillText(kits[0].s,99,130);g.fillStyle=hex(kits[1].num);g.fillText(kits[1].s,413,130);
 g.fillStyle='#fff';g.font='bold 72px system-ui';g.fillText(`${score[0]}-${score[1]}`,256,140);g.font='bold 30px system-ui';g.fillStyle='#ffd400';g.fillText(minute()+"'",256,200);sbT.needsUpdate=true}
const exc=[0,0,0];let flashRate=1.5,sbTimer=0;const flashes=[...Array(24)].map(()=>{const f=glow(0,-60,0,1);f.userData.t=0;return f});
function stadiumTick(dt,t){fxTick(dt);confTick(dt,t);for(const f of flags){f.g.rotation.y=f.ry+Math.sin(t*1.4+f.ph)*0.5;f.fl.rotation.y=Math.sin(t*5+f.ph)*0.35}
 if(state==='play'&&Math.abs(ball.pos.x)>HW-25&&Math.random()<dt*3){const sd=Math.sign(ball.pos.x),c=photoPts.filter(p=>p[3]===sd);if(c.length)spawnFlash(pick(c))}
 crowdLive(dt,t);
 for(const l of leds)l.offset.x=(l.offset.x+dt*0.03)%1;
 for(const f of flashes){if(f.userData.t>0){f.userData.t-=dt;if(f.userData.t<=0)f.position.y=-60}else if(flashPts.length&&Math.random()<dt*flashRate/6){const p=pick(flashPts);f.position.set(p[0],p[1],p[2]);f.userData.t=0.07}}
 flashRate=Math.max(1.5,flashRate-dt*8);if((sbTimer-=dt)<=0){sbTimer=0.5;drawSB()}}
function crowdGoal(t){exc[t]=1.15;exc[2]=0.55;emo('goal',t);flashRate=40;fxTeam=t;fxT=5;confStart(t)}
function spawnFlash(p){const f=flashes.find(q=>q.userData.t<=0);if(f){f.position.set(p[0],p[1],p[2]);f.userData.t=0.07}}
// Fénycsóvák, zászlók, fotósok, alagút, füst, fáklyák, konfetti
const shafts=[];for(const sx of[-1,1])for(const sz of[-1,1]){const L0=new THREE.Vector3(sx*(HW+21),32,sz*(HH+19)),dv=new THREE.Vector3(sx*HW*0.35,0,sz*HH*0.35).sub(L0),len=dv.length();
 const m=new THREE.Mesh(new THREE.CylinderGeometry(1.5,26,len,24,1,true),new THREE.MeshBasicMaterial({color:0xfff2cc,transparent:true,opacity:0.04,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 m.position.copy(L0).addScaledVector(dv,0.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.clone().negate().normalize());scene.add(m);shafts.push(m)}
const flags=[];teamPts.forEach((pts,k)=>pts.filter((_,i)=>i%3===0).slice(0,24).forEach(([X,Y,Z,ry])=>{const g=new THREE.Group();g.position.set(X,Y-1.1,Z);g.rotation.y=ry;
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,2.4,4),Mt(0x888888));pole.position.y=1.2;g.add(pole);const fl=new THREE.Mesh(new THREE.PlaneGeometry(1.4,0.9),new THREE.MeshLambertMaterial({side:THREE.DoubleSide}));fl.position.set(0.72,1.95,0);g.add(fl);scene.add(g);flags.push({g,fl,k,ry,ph:Math.random()*6})}));
const photogs=[],phM=Mt(0x2a3140),phS=Mt(0xd9a77a),phB=Mt(0x0a0a0a),phG=new THREE.SphereGeometry(1,8,6),phC=new THREE.CylinderGeometry(1,1,1,6);for(const sd of[-1,1])for(let i=0;i<8;i++){const z=(i<4?-1:1)*(6+(i%4)*4.5),g=new THREE.Group(),h=new THREE.Group(),q=(ge,m,x,y,z2,sx,sy,sz,rx,par,rz)=>{const o=new THREE.Mesh(ge,m);o.position.set(x,y,z2);o.scale.set(sx,sy,sz);o.rotation.x=rx||0;o.rotation.z=rz||0;(par||g).add(o)};
 q(phG,phM,0,0.56,0,0.2,0.3,0.15,0.2);for(const s of[-1,1]){q(phC,phB,s*0.13,0.34,0.14,0.07,0.38,0.07,-1.25,0,s*0.15);q(phC,phB,s*0.15,0.17,0.3,0.055,0.34,0.055,0.12);q(phC,phM,s*0.17,-0.12,0.13,0.045,0.3,0.045,-0.75,h,s*0.35);q(phC,phS,s*0.1,-0.03,0.27,0.035,0.22,0.035,-1.35,h,-s*0.4)}
 q(phG,phS,0,0.1,0,0.1,0.125,0.11,0,h);q(phG,phB,0,0.16,-0.02,0.108,0.08,0.108,0,h);q(phC,phB,0,0.08,0.34,0.045,0.34,0.045,Math.PI/2,h);h.position.y=0.86;g.add(h);g.position.set(sd*(HW+3.2),0,z);g.rotation.y=-sd*Math.PI/2;scene.add(g);photogs.push({g,h,f:i*1.3+sd});photoPts.push([sd*(HW+3.2),1.1,z,sd])}
// Játékos alagút, öltözők, sajtóterem
const sleeveM=new THREE.MeshLambertMaterial({color:0x1f5fd1,side:THREE.DoubleSide}),TZ0=HH+7.8,TZ1=HH+24,DZ=HH+19,roomDecor=[],roomFloors=[],extras=[];let kids=[],mascot=null,coaches=[];
const tileC=document.createElement('canvas');tileC.width=tileC.height=256;{const g=tileC.getContext('2d');g.fillStyle='#2b2f37';g.fillRect(0,0,256,256);g.fillStyle='#e9ecef';g.fillRect(0,110,256,146);g.strokeStyle='#b8bec6';g.lineWidth=2;for(let x=0;x<=256;x+=32)for(let y=110;y<256;y+=24)g.strokeRect(x,y,32,24);g.fillStyle='#3ad16b';g.fillRect(0,96,256,14)}
const tileT=new THREE.CanvasTexture(tileC);tileT.wrapS=THREE.RepeatWrapping;
const bxx=(w,h,d,x,y,z,m,par)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(par||scene).add(o);return o};
function txtTex(t,w,h,bg,fg,fs){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=`bold ${fs}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+2);return new THREE.CanvasTexture(c)}
function plq(w,h,tex,x,y,z,ry,par){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(x,y,z);m.rotation.y=ry||0;(par||scene).add(m);return m}
function mkRoom(cx,cz,w,d,side,wallC,floorC,gw){const G=new THREE.Group(),h=3.2,wm=Mt(wallC);scene.add(G);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshPhongMaterial({color:floorC,shininess:30}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0.02,cz);G.add(fl);bxx(w,0.2,d,cx,h+0.1,cz,Mt(0x30343c),G);
 for(const[ax,sg]of[['x',-1],['x',1],['z',-1],['z',1]]){const len=ax==='x'?d:w,px=ax==='x'?cx+sg*w/2:cx,pz=ax==='z'?cz+sg*d/2:cz,X=ax==='x';
  if(side===ax+(sg>0?'+':'-')){const seg=(len-gw)/2;for(const s2 of[-1,1]){const o=s2*(gw/2+seg/2);X?bxx(0.2,h,seg,px,h/2,pz+o,wm,G):bxx(seg,h,0.2,px+o,h/2,pz,wm,G)}X?bxx(0.2,h-2.3,gw,px,2.3+(h-2.3)/2,pz,wm,G):bxx(gw,h-2.3,0.2,px,2.3+(h-2.3)/2,pz,wm,G)}
  else X?bxx(0.2,h,len,px,h/2,pz,wm,G):bxx(len,h,0.2,px,h/2,pz,wm,G)}
 for(let i=-1;i<=1;i++)bxx(w*0.6,0.05,0.25,cx,h-0.03,cz+i*d/3.2,stripM,G);return fl.material}
{const L=TZ1-TZ0,zc=-(TZ0+L/2),T=new THREE.Group();scene.add(T);
 bxx(6.4,0.8,L,0,3.8,zc,concM,T);
 for(const sx of[-1,1]){for(const[s0,s1]of[[TZ0,DZ-0.8],[DZ+0.8,TZ1]]){const len=s1-s0,t=tileT.clone();t.needsUpdate=true;t.repeat.set(len/3,1);bxx(0.6,4.2,len,sx*2.9,2.1,-(s0+len/2),new THREE.MeshLambertMaterial({map:t}),T)}
  bxx(0.6,1.9,1.6,sx*2.9,3.25,-DZ,concM,T);const rl=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,L-1,6),Mt(0xb0b6bf));rl.rotation.x=Math.PI/2;rl.position.set(sx*2.52,1.0,zc);T.add(rl)}
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(5.2,L),new THREE.MeshPhongMaterial({color:0x1c1f25,shininess:90,specular:0x666666}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0.02,zc);T.add(fl);
 for(let z=-TZ0-1.5;z>-TZ1;z-=2.5){bxx(3.2,0.06,0.25,0,3.37,z,stripM,T);glow(0,3.25,z,2.2,T)}
 for(const sx of[-1,1])bxx(2.1,3.4,0.3,sx*2.15,1.7,-(TZ1-0.2),Mt(0x2a2d33),T);bxx(2.2,1.1,0.3,0,2.85,-(TZ1-0.2),Mt(0x2a2d33),T);
 const gl=new THREE.MeshLambertMaterial({color:0x9cc8ff,transparent:true,opacity:0.25});for(const sx of[-1,1])bxx(1.05,2.25,0.04,sx*0.55,1.13,-(TZ1-0.2),gl,T);
 plq(2,0.35,txtTex('PRESS ROOM',512,90,'#0b1a10','#3ad16b',54),0,3.05,-(TZ1-0.4),0,T);
 const st=txtTex('SDG STADIUM',1024,128,'#0b1a10','#3ad16b',64);for(const sx of[-1,1])plq(7,0.9,st,sx*2.58,2.3,-(TZ0+4.5),-sx*Math.PI/2,T);
 bxx(6.4,1,0.6,0,3.7,-(TZ0-0.1),concM,T);plq(4.2,0.55,st,0,3.65,-(TZ0-0.42),0,T);glow(0,2,-(TZ0+0.3),5,T);
 const sl=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.3,5.4,20,1,true,-Math.PI/2,Math.PI),sleeveM);sl.rotation.x=-Math.PI/2;sl.position.set(0,0,-(HH+5.1));T.add(sl);
 for(const z of[-(HH+2.5),-(HH+5.1),-(HH+7.7)]){const r=new THREE.Mesh(new THREE.TorusGeometry(2.32,0.05,6,24,Math.PI),Mt(0xffffff));r.position.set(0,0,z);T.add(r)}
 const woodM=Mt(0x8a6a48);for(const sx of[-1,1]){roomFloors.push(mkRoom(sx*7.05,-DZ,8,8,sx<0?'x+':'x-',0xdfe3e8,0x1d3f7a,1.6));bxx(0.5,0.45,7,sx*10.6,0.22,-DZ,woodM);for(const zs of[-1,1])bxx(6.4,0.45,0.5,sx*7.4,0.22,-DZ+zs*3.55,woodM)}
 const PZ=TZ1+4;mkRoom(0,-PZ,12,8,'z+',0x16223a,0x262b33,2.2);
 const bc=document.createElement('canvas');bc.width=1024;bc.height=256;{const g=bc.getContext('2d'),ads=['PITCH11','WINDMILL ENERGY','MOONLIGHT BANK','STARDUST TV'];g.fillStyle='#f2f4f7';g.fillRect(0,0,1024,256);g.font='bold 26px system-ui';g.textAlign='center';for(let r=0;r<4;r++)for(let c=0;c<4;c++){g.fillStyle=(r+c)%2?'#0d2a66':'#0b6b3a';g.fillText(ads[(r+c)%4],c*256+128+(r%2)*64-32,r*64+40)}}
 plq(11.6,3,new THREE.CanvasTexture(bc),0,1.6,-(TZ1+7.88),0);bxx(4,0.75,1,0,0.375,-(TZ1+6.3),Mt(0x0d2a66));
 for(const sx of[-1,1]){bxx(0.5,0.9,0.5,sx*0.9,0.45,-(TZ1+7.3),Mt(0x111111));bxx(0.03,0.2,0.03,sx*0.9,0.85,-(TZ1+6.05),Mt(0x222222));const mb=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),Mt(0x333333));mb.scale.setScalar(0.04);mb.position.set(sx*0.9,0.97,-(TZ1+6.05));scene.add(mb);
  bxx(0.03,1.4,0.03,sx*4.6,0.7,-(TZ1+1),Mt(0x222222));bxx(0.3,0.25,0.5,sx*4.6,1.5,-(TZ1+1),Mt(0x111111))}
 for(let r=0;r<4;r++)for(let i=0;i<6;i++)bxx(0.5,0.9,0.5,-3.75+i*1.5,0.45,-(TZ1+1.9+r*0.9),Mt(0x3a4152))}
function crestTex(k){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),K=kits[k],a=hex(K.c),b2=hex(K.sh===K.c?K.num:K.sh),h=[...K.n].reduce((x,y)=>x+y.charCodeAt(0),0)%4;
 g.beginPath();g.moveTo(40,20);g.lineTo(216,20);g.lineTo(216,120);g.quadraticCurveTo(216,200,128,240);g.quadraticCurveTo(40,200,40,120);g.closePath();g.save();g.clip();g.fillStyle=a;g.fillRect(0,0,256,256);g.fillStyle=b2;
 if(h===0)for(let x=56;x<216;x+=48)g.fillRect(x,0,24,256);else if(h===1)g.fillRect(128,0,128,256);else if(h===2){g.beginPath();g.moveTo(40,60);g.lineTo(90,20);g.lineTo(216,170);g.lineTo(170,215);g.closePath();g.fill()}else g.fillRect(0,96,256,40);
 g.restore();g.lineWidth=10;g.strokeStyle=hex(K.num);g.stroke();g.fillStyle=hex(K.num);g.strokeStyle=a;g.lineWidth=6;g.font='bold 62px system-ui';g.textAlign='center';g.textBaseline='middle';g.strokeText(K.s,128,118);g.fillText(K.s,128,118);return new THREE.CanvasTexture(c)}
function slots(k){const sx=k?1:-1,r=[];for(let i=0;i<5;i++)r.push([sx*10.93,-DZ-2.8+i*1.4,sx>0?-Math.PI/2:Math.PI/2]);for(const zs of[-1,1])for(let i=0;i<3;i++)r.push([sx*(9.2-i*1.6),-DZ+zs*3.88,zs<0?0:Math.PI]);return r}
function buildDecor(){roomDecor.forEach(o=>o.parent&&o.parent.remove(o));roomDecor.length=0;const add=o=>{roomDecor.push(o);return o};
 [0,1].forEach(k=>{const sx=k?1:-1,K=kits[k];roomFloors[k].color.setHex(K.c).multiplyScalar(0.45);
  slots(k).forEach(([x,z,ry],i)=>{const p=teams[k][i];if(!p)return;const c=document.createElement('canvas');c.width=96;c.height=112;const g=c.getContext('2d');g.fillStyle=hex(i===0?(k?0xff8a1c:0x2bd46b):K.c);g.beginPath();[[20,8],[76,8],[96,30],[80,42],[78,110],[18,110],[16,42],[0,30]].forEach(([a,b],j)=>j?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();
   g.fillStyle=hex(i===0?0x111111:K.num);g.textAlign='center';g.font='bold 11px system-ui';g.fillText(p.name.toUpperCase(),48,36);g.font='bold 44px system-ui';g.fillText(p.num,48,86);add(plq(0.62,0.72,new THREE.CanvasTexture(c),x,1.65,z,ry))});
  add(plq(1.4,1.4,crestTex(k),sx*2.58,2.2,-(HH+13.5),-sx*Math.PI/2));add(plq(1,1,crestTex(k),sx*3.27,1.9,-DZ-2.4,sx*Math.PI/2));
  add(plq(1.6,0.32,txtTex(`${k?'AWAY':'HOME'} DRESSING ROOM · ${K.s}`,512,100,'#0b1a10','#fff',46),sx*2.58,2.62,-DZ+1.3,-sx*Math.PI/2));
  const tb=document.createElement('canvas');tb.width=256;tb.height=160;const g=tb.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,256,160);g.strokeStyle='#2a8a3a';g.lineWidth=3;g.strokeRect(10,10,236,140);g.beginPath();g.moveTo(128,10);g.lineTo(128,150);g.stroke();
  g.fillStyle=hex(K.c);[['GK',-50,0],...FORMS[K.form||'433']].forEach(([r,x,z])=>{g.beginPath();g.arc(128+x*2.2,80+z*1.9,6,0,7);g.fill()});g.font='bold 14px system-ui';g.fillText(FN[K.form||'433'],40,28);add(plq(2,1.25,new THREE.CanvasTexture(tb),sx*3.27,1.8,-DZ+2.4,sx*Math.PI/2))})}
function resetExtras(){coaches.forEach((c,k)=>{c.pos.set(k?7.5:-7.5,0,-(HH+1.2));c.g.rotation.y=0});if(mascot){mascot.pos.set(4.4,0,-(HH+1.6));mascot.g.rotation.y=-0.3}}
function kidsClear(){kids.forEach(k=>scene.remove(k.g));kids=[]}
function kidsMake(){kidsClear();teams.forEach((tm,t)=>act(tm).forEach(p=>{const R=buildRig({h:+rnd(1.15,1.35).toFixed(2),bd:0.78,sk:Math.floor(Math.random()*6),hs:Math.floor(Math.random()*7),hc:Math.floor(Math.random()*6),bp:0,bt:1},{c:0xffffff,sh:kits[t].c,so:0xffffff,num:kits[t].c},false,'','',false),g=new THREE.Group();g.add(R.b);scene.add(g);R.arms[0].rotation.z=-0.55;kids.push({g,R,p})}))}
function kidsTick(){for(const k of kids){const p=k.p,dx=p.dir.x,dz=p.dir.z,l=hyp(dx,dz)||1;k.g.position.set(p.pos.x+dz/l*0.6,0,p.pos.z-dx/l*0.6);k.g.rotation.y=p.g.rotation.y;const a=p.legs[0].rotation.x;k.R.legs[0].rotation.x=a;k.R.legs[1].rotation.x=-a}}
function seatTeam(k){slots(k).forEach(([x,z,ry],i)=>{const p=teams[k][i];if(!p||p.out)return;p.pos.set(x+Math.sin(ry)*0.6,0,z+Math.cos(ry)*0.6);p.g.rotation.y=ry;p.dir.set(Math.sin(ry),0,Math.cos(ry));setPose(p,'sit',4)})}
const TALK=['Keep pushing, the second half is ours!','We need to close down the midfield better.','Patience, the chances will come.','More movement off the ball!','Attack down the wings, they’re open there.'];
function roomShot(k,talk){const sx=k?1:-1;let dirZ=1,tT=0;return{dur:6,noMove:true,start:()=>{seatTeam(k);const c=coaches[k];if(c){c.pos.set(sx*5.4,0,-DZ);c.g.rotation.y=sx*Math.PI/2;c.talkT=6}ovl(talk?`<h3>Half-time – ${crest(k)}dressing room</h3>Coach: “${pick(TALK)}”`:`<h3>${crest(k)}${kits[k].n} dressing room</h3>The teams are getting ready…`)},
 upd:(dt,t)=>{const c=coaches[k];if(!c)return;for(const p of teams[k])if(!p.out)setPose(p,'sit',0.4);const z=-DZ+Math.sin(t*0.8)*1.5;npcWalk(c,sx*5.4,z,dt,sx*10,-DZ);c.talkT=0.5;if((tT-=dt)<0){tT=rnd(1.2,2);setPose(c,pick(['talk','talk','aim','fist']),tT)}},cam:t=>[V3(sx*(3.7+t*0.18),1.75,-DZ+2.4-t*0.35),V3(sx*10.5,1.15,-DZ-0.5+t*0.4)]}}
function cineRoom(done){playCine([roomShot(Math.random()<0.6?0:1,true)],()=>{ovlOff();done()})}
function shakeShot(){const H=act(teams[0]),A=act(teams[1]);return{dur:6.5,noMove:true,start:()=>{kidsClear();A.forEach(p=>{p.vel.set(-3.6,0,0);p.dir.set(-1,0,0)});ovl('<h3>Handshakes</h3>The away side walks down the home line');H.forEach((p,i)=>{p.pos.set(-(1.5+i*1.35),0,-3);p.g.rotation.y=0});A.forEach(p=>p.g.rotation.y=-Math.PI/2)},
 upd:(dt,t)=>A.forEach((p,j)=>{const x=6-t*3.6-j*1.35;p.pos.set(x,0,-2.1);for(const h of H)if(Math.abs(h.pos.x-x)<0.6){setPose(p,'shake',0.25);setPose(h,'shake',0.25)}}),
 cam:t=>{const x=5-t*3.4;return[V3(x-1,1.6,1.9),V3(x-2.5,1.3,-2.5)]}}}
const QUOTES={w:['I’m really proud of the team, everyone gave everything today.','The fans pushed us all game, this win is theirs too.','We deserved the win, but we have to play like this next time too.'],d:['Both teams had chances, a draw is fair.','We wanted more, but we’ll take the point.'],l:['It didn’t work out today, but we’ll bounce back.','The opponent was better, we have to learn from this.']};
function pressShot(m,w){const v=Math.random()<0.5,q=pick(QUOTES[w<0?'d':w===m.team?'w':'l']);return{dur:4,noMove:true,start:()=>{ovl(`<h3>${v?'Press Conference':'Flash Interview'}</h3>${crest(m.team)}#${m.num} ${m.name}: „${q}”`);
  if(v){m.pos.set(-0.9,0,-(TZ1+7.15));m.g.rotation.y=0;setPose(m,'sit',4.2);m.talkT=4;const c=coaches[m.team];if(c){c.pos.set(0.9,0,-(TZ1+7.15));c.g.rotation.y=0;setPose(c,'sit',4.2)}}else{m.pos.set(0,0,-(TZ1+7.3));m.g.rotation.y=0;m.pose=null;m.talkT=4}},
 upd:dt=>{m.talkT=0.5;if(!v)chat(m,dt,['talk','nod','talk'],0.4);if(Math.random()<0.08)spawnFlash([pick([-4.6,4.6]),1.5,-(TZ1+1)])},cam:v?t=>[V3(t*0.15,1.55,-(TZ1+1.4)),V3(0,1.2,-(TZ1+7))]:t=>[V3(0.35+t*0.05,1.65,-(TZ1+4.8)),V3(0,1.5,-(TZ1+7.3))]}}
const smC=document.createElement('canvas');smC.width=smC.height=64;{const g=smC.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,0.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)}
const smT=new THREE.CanvasTexture(smC),puffs=[...Array(40)].map(()=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:smT,transparent:true,depthWrite:false,opacity:0}));q.visible=false;q.userData={t:0};scene.add(q);return q});
const flares=[...Array(8)].map(()=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glowM.map,color:0xff3a1a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));q.visible=false;q.userData={t:0};scene.add(q);return q});
let fxTeam=0,fxT=0;
function fxTick(dt){if(fxT>0){fxT-=dt;const pts=teamPts[fxTeam];if(pts.length){for(const f of flares)if(!f.visible){const p=pick(pts);f.position.set(p[0],p[1]+0.5,p[2]);f.visible=true;f.userData.t=rnd(3,6)}
  if(Math.random()<dt*14){const q=puffs.find(o=>!o.visible),f=pick(flares);if(q&&f.visible){q.position.copy(f.position);q.visible=true;q.userData.t=0;q.material.color.setHex(Math.random()<0.5?0xd04030:0x9a9a9a)}}}}
 for(const f of flares)if(f.visible){f.userData.t-=dt;const k=1.8+Math.random()*0.9;f.scale.set(k,k,1);if(f.userData.t<=0)f.visible=false}
 for(const q of puffs)if(q.visible){const a=q.userData.t+=dt;q.position.y+=dt*1.6;q.position.x+=dt*0.5;const sc=1.5+a*2.2;q.scale.set(sc,sc,1);q.material.opacity=Math.max(0,0.5-a*0.08);if(a>6)q.visible=false}}
const confN=300,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.14,0.09),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),confN),cD=[...Array(confN)].map(()=>({p:new THREE.Vector3(),r:0})),_m=new THREE.Matrix4(),_c=new THREE.Color();let confT=0;conf.visible=false;scene.add(conf);
function confStart(t){const sd=Math.sign(ball.pos.x)||1;cD.forEach((d,i)=>{d.p.set(sd*(HW+rnd(6,22)),rnd(16,26),rnd(-30,30));d.r=Math.random()*6;conf.setColorAt(i,_c.setHex(Math.random()<0.5?kits[t].c:0xffffff))});conf.instanceColor.needsUpdate=true;conf.visible=true;confT=7}
function confTick(dt,t){if(confT<=0)return;confT-=dt;cD.forEach((d,i)=>{d.p.y=Math.max(0.5,d.p.y-dt*1.6);d.p.x+=Math.sin(t*2+d.r)*dt*0.8;_q.setFromEuler(_e.set(t*3+d.r,t*2+d.r,0));conf.setMatrixAt(i,_m.compose(d.p,_q,_s.set(1,1,1)))});conf.instanceMatrix.needsUpdate=true;if(confT<=0)conf.visible=false}
function applyQ(q){if(DR.q!==q){DR.q=q;DR.lite=false}DR.cap=Math.min(devicePixelRatio,q==='low'?1.4:q==='med'?2:3);DR.min=Math.min(DR.cap,q==='low'?1:1.5);DR.pr=DR.cap;DR.cool=3;ren.setPixelRatio(DR.pr);const sh=q!=='low'&&!DR.lite;if(ren.shadowMap.enabled!==sh){ren.shadowMap.enabled=sh;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
 const fr=q==='low'?0.35:q==='med'?0.7:1;crowdFar.count=Math.floor(crowdFar.userData.n*fr);shafts.forEach(m=>m.visible=q==='high'&&!tgOn);flags.forEach(f=>f.g.visible=q!=='low'&&!tgOn);resize()}
function chanceBuzz(){exc[2]=Math.max(exc[2],0.25)}
