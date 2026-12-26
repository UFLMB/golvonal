// PITCH11 – Átvezetők, gólöröm, visszajátszás indítása
// Átvezetők (cutscene-ek)
let cine=null,cardM=null,board4=null,b4C=null,fo4=null,setCam='tv',setDir0={x:1,z:0},rpAng='goal',rpSpd=0.6,rp2=0;const cineQ=[],camLook=new THREE.Vector3(),V3=(x,y,z)=>new THREE.Vector3(x,y,z);
function setPose(p,k,t){if(p.pose!==k)p.age=0;p.pose=k;p.poseT=t}
const CELEBS=[{n:'Jump Spin',k:'jumpspin',to:'camera'},{n:'Sky Point',k:'point',to:'corner',run:'point'},{n:'Arms Crossed',k:'crossed',to:'stay'},{n:'Heart',k:'heart',to:'camera'},
 {n:'Airplane',k:'plane',to:'crowd',run:'plane'},{n:'Knee Slide',k:'slide',to:'camera',slide:1},{n:'Belly Dive',k:'dive',to:'camera',slide:1},{n:'Baby Rock',k:'rock',to:'stay'},{n:'Corner Flag Dance',k:'dance',to:'corner'},
 {n:'Cartwheel',k:'cartwheel',to:'stay'},{n:'Backflip',k:'backflip',to:'stay'},{n:'Phone Call',k:'phone',to:'crowd'},{n:'Can’t Hear You!',k:'ear',to:'crowd'},{n:'Shush!',k:'shush',to:'crowd'},{n:'Badge Tap',k:'chest',to:'crowd'},
 {n:'Statue',k:'statue',to:'stay'},{n:'Wave',k:'wave',to:'crowd'},{n:'Archer',k:'archer',to:'camera'},{n:'Robot',k:'robot',to:'stay'},{n:'Push-ups',k:'pushup',to:'corner'},{n:'Fist Pump',k:'fist',to:'stay'},{n:'Spin',k:'spin',to:'stay'},{n:'Arms Up',k:'up',to:'corner'},{n:'Mask',k:'mask',to:'camera'},{n:'Shiver',k:'shiver',to:'camera'}];
const celIdx=L=>{if(L&&typeof L.cel==='string')L.cel=CELEBS.findIndex(c=>c.n===L.cel);return L};
const SHOUT={up:1,fist:1,slide:1,spin:1,plane:1,jumpspin:1,point:1,dive:1,dance:1,ear:1,chest:1,wave:1,cartwheel:1,backflip:1};
// Arcjáték rugókkal: minden rész saját sebességgel, törés nélkül mozog. Állkapocs (j), szájsarok (s), száj szélessége (w), szemhéj (l), szemöldök (b, u), tekintet (gx, gy)
const SMILE={hug:1,hi5:1,clap:1,wavehi:1},fcG=new THREE.Vector3();
// Kritikusan csillapított rugó: nem ugrik és nem leng túl; om: gyorsaság
function spr(x,k,to,om,dt){const v=x['v'+k]||0,e=x[k]-to,q=v+om*e,d=Math.exp(-om*dt);x[k]=to+(e+q*dt)*d;x['v'+k]=(v-om*q*dt)*d}
// Pislogás: gyors csukás (0,08 mp), rövid zárva tartás, lassabb nyitás (0,17 mp)
const BLK=0.29,blkOf=t=>t<=0||t>=BLK?0:t<0.08?ez(t/0.08):t<0.12?1:1-ez((t-0.12)/0.17);
function faceTick(p,dt,T){if(!p.eyes)return;const m=p.mouth,F=m.userData.face;if((p.blinkT=(p.blinkT??Math.random()*4)-dt)<-BLK)p.blinkT=Math.random()<0.12?0.1:1.8+Math.random()*3.6;if(p.talkT>0)p.talkT-=dt;const dd=p.b&&p.b.userData.det;if(!F||(dd&&!dd.on))return;
 const P=p.pose,A2=p.acT>0?p.acK:'',pain=P==='agony'||P==='lie',sad=P==='head'||P==='down'||P==='grass'||A2==='headh',mad=P==='armsout'||A2==='plead'||A2==='no'||A2==='order'||P==='aim',yell=SHOUT[P]||P==='cupup',smile=SMILE[A2]||P==='claps'||P==='cup'||P==='heart'||P==='phone',sleep=P==='meditate',n=p.num||p.i||0,eff=p.kickT>0||p.jumpT>0||p.slideT>0||p.dvA>0&&p.dvA<0.6||p.stun>0.2;
 let j=0,s=0.06*Math.sin(T*0.31+n),w=0,l=0.04+0.02*Math.sin(T*0.47+n*2),br=0,up=0.0345+0.0006*Math.sin(T*0.53+n*3);if(pain){s=-0.9;l=0.75;br=-0.3+0.1*Math.sin(T*1.3);up=0.031;j=0.1+0.05*Math.sin(T*2.1+n)}else if(sad){s=-1;l=0.24;br=0.42;up=0.0375;j=0.02}else if(mad){s=-0.55;l=0.14;br=-0.42;up=0.0315}else if(yell){j=0.2+0.035*Math.sin(T*5+n);s=0.85;l=0.16;up=0.038}else if(smile){j=0.045;s=1;l=0.14;up=0.036}else if(eff){j=0.07;s=0.35;l=0.3;br=-0.22;up=0.032}else if(p.sta<50){j=0.07+0.04*Math.sin(T*2.6+n);l=0.2;br=0.15}
 const x=p.fx||(p.fx={j:0,s:0,w:0,l:0,b:0,u:0.0345,gx:0,gy:0,hd:0,tx:0,ty:0,rx:0,ry:0,sy:0,sd:0.2,sa:0,sw:0,sg:4});
 // beszéd: szótagok (0,14–0,24 mp), mind más nyitással és ajakformával, a tagmondatok közt szünet
 if(P!=='shush'&&p.talkT>0){if((x.sy+=dt)>=x.sd){x.sy=0;x.sd=0.14+Math.random()*0.1;if(--x.sg<=0){x.sg=4+Math.floor(Math.random()*6);x.sa=0;x.sd=0.25+Math.random()*0.25}else{x.sa=0.35+Math.random()*0.65;x.sw=Math.random()*2-1}if(Math.random()<0.18)x.bu=0.0022*Math.random()}const a=Math.sin(Math.PI*x.sy/x.sd);j=j*0.35+0.012+(yell?0.28:mad?0.22:0.16)*x.sa*a*a;w=x.sw*0.8;s=s*0.6;up+=x.bu||0}else if(P==='shush'){j=0;w=-1}
 const tk=p.talkT>0;spr(x,'j',j,tk?46:15,dt);spr(x,'s',s,12,dt);spr(x,'w',w,tk?26:12,dt);spr(x,'l',l,13,dt);spr(x,'b',br,12,dt);spr(x,'u',up,13,dt);
 const cl=sleep?1:blkOf(-p.blinkT),J=Math.max(0,x.j),W=x.w*0.0036-J*0.008;F[0].rotation.x=J;m.scale.y=0.017+0.045*J;m.position.y=-0.0545-0.032*J;m.position.z=F[1].userData.r[2]-0.0185-0.026*J+Math.max(0,-x.w)*0.0012;const sp=0.5*(x.s+Math.sqrt(x.s*x.s+0.02));F[1].position.x=F[1].userData.r[0]-0.0042*sp-W;F[2].position.x=-F[1].position.x;
 for(const i of[1,2]){F[i].position.y=F[i].userData.r[1]+0.0047*x.s+(i===1?1:-1)*0.0005*Math.sin(T*0.7+n)-J*0.013;F[i].position.z=F[i].userData.r[2]-0.0026*sp-J*0.006+Math.max(0,-x.w)*0.0015;F[i+2].rotation.x=x.l+clamp(x.gy,-0.1,0.3)*0.6+(1.1-x.l)*cl}
 // tekintet: a labdát (vagy akire figyel) követi; nagyobb eltérésnél egy gyors szemugrás, aztán nyugodt követés; közben apró mozgások
 let ax=0,ay=0;const E=p.eye||(state!=='menu'&&bm.visible&&ball.pos.y>-1?ball.pos:null);if(E&&p.head&&!pain){p.head.worldToLocal(fcG.copy(E));if(fcG.z>0.2){ax=clamp(Math.atan2(fcG.x,fcG.z),-0.5,0.5);ay=clamp(-Math.atan2(fcG.y,Math.hypot(fcG.x,fcG.z)),-0.3,0.34)}}
 if((x.hd-=dt)<0){x.hd=0.4+Math.random()*1.5;const q=E?0.07:0.4;x.rx=(Math.random()-0.5)*q;x.ry=(Math.random()-0.5)*q*0.4}ax+=x.rx;ay+=x.ry+(sad?0.2:0);
 if(Math.hypot(ax-x.tx,ay-x.ty)>0.09){x.tx=ax;x.ty=ay;x.qk=0.09}else{const k=1-Math.exp(-dt*9);x.tx+=(ax-x.tx)*k;x.ty+=(ay-x.ty)*k}x.qk=Math.max(0,(x.qk||0)-dt);const og=x.qk>0?75:38;spr(x,'gx',x.tx,og,dt);spr(x,'gy',x.ty,og,dt);
 p.eyes[0].rotation.set(x.gy+cl*0.12,x.gx-0.03,0);p.eyes[1].rotation.set(x.gy+cl*0.12,x.gx+0.03,0);
 const bw=m.userData.brows;if(bw){bw[0].rotation.z=x.b;bw[1].rotation.z=-x.b;bw[0].position.y=bw[1].position.y=x.u-cl*0.0008-clamp(x.gy,0,0.3)*0.004}}
// Kéz célpontra: a váll–könyök–tenyér lánc úgy hajlik, hogy a tenyér pontosan (x,y,z)-be érjen; a könyök a (px,py,pz) irányba áll
const ik_h=new THREE.Vector3(),ik_v=new THREE.Vector3(),ik_x=new THREE.Vector3(),ik_u=new THREE.Vector3(),ik_w=new THREE.Vector3(),ik_n=new THREE.Vector3(),ik_m1=new THREE.Matrix4(),ik_m2=new THREE.Matrix4(),ik_e=new THREE.Euler(),ik_q=new THREE.Quaternion();
let ikC=0.32; // könyöktől a kézpontig
function armIK(p,i,x,y,z,px,py,pz){const s=p.arms[i].position,a=-p.elbows[i].position.y,k=a/0.29,c=ikC*k;ik_h.set(x*k,y*k,z*k).sub(s);const d=clamp(ik_h.length(),Math.abs(c-a)+0.03,a+c-0.004),f=Math.PI-Math.acos(clamp((a*a+c*c-d*d)/(2*a*c),-1,1));ik_h.normalize();
 ik_u.set(0,-a-c*Math.cos(f),c*Math.sin(f)).normalize();ik_w.set(0,-1,0).addScaledVector(ik_u,ik_u.y);if(ik_w.lengthSq()<1e-6)ik_w.set(0,0,-1).addScaledVector(ik_u,ik_u.z);ik_w.normalize();ik_n.crossVectors(ik_u,ik_w);ik_m1.makeBasis(ik_u,ik_w,ik_n).transpose();
 ik_w.set(px,py,pz);ik_w.addScaledVector(ik_h,-ik_w.dot(ik_h)).normalize();ik_n.crossVectors(ik_h,ik_w);ik_m2.makeBasis(ik_h,ik_w,ik_n).multiply(ik_m1);ik_e.setFromRotationMatrix(ik_m2);return[ik_e.x,ik_e.y,ik_e.z,-f]}
function hd(p,i,...t){if(!p.elbows)return;const r=armIK(p,i,...t);p.arms[i].rotation.set(r[0],r[1],r[2]);p.elbows[i].rotation.x=r[3]}
// Láb irányba: comb (t) és lábszár (s) iránya szerint; a térd csak előre hajlik
function legDir(p,i,tx,ty,tz,sx,sy,sz){if(!p.knees)return;ik_h.set(tx,ty,tz).normalize();ik_w.set(sx,sy,sz).normalize();const c=clamp(ik_h.dot(ik_w),-0.95,1);ik_w.addScaledVector(ik_h,-c).normalize();ik_n.crossVectors(ik_h,ik_w);ik_m1.makeBasis(ik_u.set(0,-1,0),ik_v.set(0,0,-1),ik_x.set(1,0,0)).transpose();ik_m2.makeBasis(ik_h,ik_w,ik_n).multiply(ik_m1);p.legs[i].rotation.setFromRotationMatrix(ik_m2);p.knees[i].rotation.x=Math.acos(c)}
// Csípőből hajol: a talpak a helyükön maradnak
function hunch(p,a){const h=0.94*(p.h||1.8)/1.8,b=p.b;b.rotation.x=a;b.position.y=h*(1-Math.cos(a));b.position.z=-h*Math.sin(a);if(p.legs)for(const l of p.legs)l.rotation.x=-a;if(p.knees)for(const q of p.knees)q.rotation.x=0.06}
// A pózba és a pózból átúszik (nem ugrik): induláskor és záráskor a látott testhelyzetből folytatja
const LEGP=new Set(['agony','lie','treat','huddle','bow','grass','down','slide','meditate','sit','dance','cartwheel','backflip','jumpspin']),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Azonnal a kész pózban (vágás, jelenetkezdés): nem úszik át állásból
function poseNow(p,k,t=0.5){setPose(p,k,t);p.age=1;p.pk=k;p.pxT=0;poseRaw(p,0,performance.now()/1000)}
// Van-e valaki karnyújtásnyira, akivel kezet foghat, pacsizhat vagy ölelkezhet
function mateBy(p,r=1.7){const f=o=>o!==p&&!o.out&&o.g.visible&&Math.abs(o.pos.x-p.pos.x)<r&&hyp(o.pos.x-p.pos.x,o.pos.z-p.pos.z)<r;return players.some(f)||extras.some(f)||refs.some(f)||scP.some(f)}
function poseSnap(p,key='pq'){const s=p[key]||(p[key]={a:[new THREE.Quaternion(),new THREE.Quaternion()],e:[0,0],l:[],k:[],r:[0,0,0],o:[0,0,0],hx:0}),b=p.b;for(const i of[0,1]){s.a[i].copy(p.arms[i].quaternion);if(p.elbows)s.e[i]=p.elbows[i].rotation.x;if(p.legs)s.l[i]=[p.legs[i].rotation.x,p.legs[i].rotation.z];if(p.knees)s.k[i]=p.knees[i].rotation.x}s.r=[wrapA(b.rotation.x),b.rotation.y,wrapA(b.rotation.z)];s.o=[b.position.x,b.position.y,b.position.z];if(p.head)s.hx=p.head.rotation.x}
const SITP=new Set(['agony','lie','treat','grass','sit','slide','meditate','dive','pushup']);
const pmV=new THREE.Quaternion(),pmW=new THREE.Quaternion();
function poseMix(p,w,lg){const s=p.pq,b=p.b,L=(o,k,v)=>{o[k]=v+(o[k]-v)*w};for(const i of[0,1]){ik_q.copy(p.arms[i].quaternion);const a=p.arms[i].quaternion;if(!s.v)s.v=[0,0];if(p.age<0.03)s.v[i]=s.a[i].angleTo(ik_q)>2.3?1:0;if(s.v[i]&&w>0&&w<1){pmV.setFromEuler(ik_e.set(-1.25,0,i?0.2:-0.2));pmW.copy(pmV).slerp(ik_q,w);a.copy(s.a[i]).slerp(pmV,w).slerp(pmW,w)}else a.copy(s.a[i]).slerp(ik_q,w); // nagy fordulatnál elöl viszi át a karját
  if(p.elbows)L(p.elbows[i].rotation,'x',s.e[i]);if(lg&&p.legs){L(p.legs[i].rotation,'x',s.l[i][0]);L(p.legs[i].rotation,'z',s.l[i][1])}if(lg&&p.knees)L(p.knees[i].rotation,'x',s.k[i])}['x','y','z'].forEach((k,i)=>{L(b.rotation,k,s.r[i]);L(b.position,k,s.o[i])});if(p.head)L(p.head.rotation,'x',s.hx)}
function applyPose(p,dt,T){if(!p.pose){if(p.pk){const z=p.pz;if(z&&z.T<=T&&T-z.T<0.12&&!cutNow()&&(state==='cine'||state==='menu')){const q=p.pq;p.pq=z;p.pz=q;p.pxL=SITP.has(p.pk);p.pxT=p.pxL?0.8:0.45;poseMix(p,0,p.pxL)}p.pk=null} // a jelenet félbehagyta a mozdulatot
 if(p.pxT>0){p.pxT-=dt;const u=clamp(1-p.pxT/(p.pxL?0.8:0.45),0,1),w=u*u*(3-2*u),end=p.pxT<=0,s=p.pq,b=p.b,N=p.role===undefined,k=end?(N?0:1):0.88,L=(o,x,v)=>{o[x]=v+(o[x]*k-v)*w}; // a mozdulat vége: lassan ereszti le a karját, nem rántja
  for(const i of[0,1]){ik_q.setFromEuler(ik_e.set(0,0,i?0.15:-0.15));const a=p.arms[i].quaternion;if(!end||N)a.slerp(ik_q,end?1:0.25);ik_q.copy(a);a.copy(s.a[i]).slerp(ik_q,w);if(p.elbows)L(p.elbows[i].rotation,'x',s.e[i])}
  L(b.rotation,'x',s.r[0]);L(b.rotation,'z',s.r[2]);L(b.position,'x',s.o[0]);L(b.position,'z',s.o[2]);if(p.pxL&&p.legs&&!N){for(const i of[0,1])if(s.l[i]){L(p.legs[i].rotation,'x',s.l[i][0]);L(p.legs[i].rotation,'z',s.l[i][1]);if(p.knees)L(p.knees[i].rotation,'x',s.k[i])}L(b.position,'y',s.o[1])}else if(!p.vel||end)b.position.y*=end?0:Math.exp(-dt*13)}return} // ülésből, térdelésből fokozatosan áll fel
 const fresh=p.pz&&p.pz.T<=T&&T-p.pz.T<0.12,last=()=>{if(fresh){const q=p.pq;p.pq=p.pz;p.pz=q}else poseSnap(p)};const end=p.poseT-dt<=0;if(end||!p.age||p.pk!==p.pose){last();p.pk=p.pose}const k=p.pose;poseRaw(p,dt,T);
 if(end){p.pk=null;p.pxL=SITP.has(k);p.pxT=p.pxL?0.8:0.45;poseMix(p,0,false)}else if(cutNow())p.age=Math.max(p.age,0.33);else if(p.age<0.32)poseMix(p,ez(p.age/0.32),LEGP.has(k));poseSnap(p,'pz');p.pz.T=end?-9:T}
// Pördülés: az alapirányhoz képest forog (akit senki nem állít vissza képkockánként, az sem villog ide-oda)
function spY(p,a){const y=p.g.rotation.y,b=p.jsL!==undefined&&Math.abs(y-p.jsL)<1e-6?p.jsB:y;p.jsB=b;p.jsL=p.g.rotation.y=b+a}
function poseRaw(p,dt,T){const A=p.arms,b=p.b;p.age=(p.age||0)+dt;const E=p.elbows,Lg=p.legs,K=p.knees,e=(i,x)=>{if(E)E[i].rotation.x=x},kx=(i,x)=>{if(K)K[i].rotation.x=x},h0=0.94*(p.h||1.8)/1.8,S=Math.sin(T*7);
 if((p.poseT-=dt)<=0){p.pose=null;b.rotation.set(0,0,0);b.position.set(0,0,0);A[0].rotation.set(0,0,-0.15);A[1].rotation.set(0,0,0.15);if(E)E.forEach(q=>q.rotation.x=0);if(Lg)Lg.forEach(q=>{q.rotation.y=q.rotation.z=0});if(p.head)p.head.rotation.x=0;return}
 b.position.y*=Math.exp(-dt*12); // az ugrásból a következő mozdulatban visszaér a földre
 switch(p.pose){case'up':A[0].rotation.set(0,0,-2.8);A[1].rotation.set(0,0,2.8);b.position.y=Math.abs(Math.sin(T*8))*0.35;break;
  case'plane':A[0].rotation.set(0,0,-1.55);A[1].rotation.set(0,0,1.55);b.rotation.z=Math.sin(T*3)*0.25;break;
  case'fn':if(p.pfn)p.pfn(p,T);break;
  case'fist':A[0].rotation.set(0,0,-0.15);A[1].rotation.set(-2.05+Math.sin(T*9)*0.28,0,0.16);e(0,-0.35);e(1,-1.15-Math.sin(T*9)*0.25);break;
  case'head':hd(p,0,-0.1,1.73,0.03,-1,0.25,0.1);hd(p,1,0.1,1.73,0.03,1,0.25,0.1);b.rotation.x=0.06+0.03*Math.sin(T*1.7);if(p.head)p.head.rotation.x=0.18;break;
  case'down':{const v=p.vel&&hyp(p.vel.x,p.vel.z)>0.35?1:0,w=p.dnW=p.age<0.05||p.dnW===undefined?v:p.dnW+(v-p.dnW)*Math.min(1,dt*7),l=Lg&&w>0?[...Lg,...(K||[])].map(q=>q.rotation.x):null;hunch(p,0.5);b.rotation.x=0.5-0.3*w;b.position.y*=1-w;b.position.z*=1-w;if(l)[...Lg,...(K||[])].forEach((q,i)=>q.rotation.x+=(l[i]-q.rotation.x)*w)} // járás közben a láb tovább lép
   A[0].rotation.set(0.15,0,-0.12);A[1].rotation.set(0.15,0,0.12);e(0,-0.3);e(1,-0.3);if(p.head)p.head.rotation.x=0.35;break;
  case'slide':A[0].rotation.set(0,0,-2.6);A[1].rotation.set(0,0,2.6);e(0,-0.2);e(1,-0.2);b.rotation.x=-0.3+0.03*Math.sin(T*2.2+(p.num||0));b.rotation.z=0.03*Math.sin(T*1.7+(p.num||0)*1.3);b.position.y=-0.42;if(Lg){Lg[0].rotation.set(-0.05,0,-0.2);Lg[1].rotation.set(-0.05,0,0.2)}kx(0,2);kx(1,2);break;
  case'spin':A[0].rotation.set(0,0,-2.8);A[1].rotation.set(0,0,2.8);b.position.y=Math.abs(Math.sin(T*6))*0.6;p.g.rotation.y=T*10;p.ywF=wrapA(T*10);break;
  case'card':A[1].rotation.set(-2.95+0.035*Math.sin(T*3.1),0,0.06+0.03*Math.sin(T*2.3));e(1,-0.05);A[0].rotation.set(0.05,0,-0.15);if(p.head)p.head.rotation.x=0.05*Math.sin(T*2);break;
  case'talk':A[0].rotation.set(-0.6-0.45*Math.sin(T*5),0,-0.22);A[1].rotation.set(-0.7-0.5*Math.sin(T*3.9+1),0,0.22);e(0,-1.1);e(1,-0.9);if(p.head)p.head.rotation.y=0.25*Math.sin(T*1.7);break;
  case'aim':hd(p,0,-0.185,1,0.05,-1,0,-0.5);A[1].rotation.set(-1.45+Math.sin(T*6)*0.12,0,0.15+Math.sin(T*1.3)*0.3);e(1,-0.08);break;
  case'claps':{const c=.5+.5*Math.sin(T*(11+(p.num||0)%3)+(p.num||0)*1.7),x=.035+.15*c;hd(p,0,-x,1.3-.02*c,.36,-1,-.75,-.1);hd(p,1,x,1.27-.02*c,.36,1,-.75,-.1);break}
  case'hips':hd(p,0,-0.185,1,0.05,-1,0,-0.5);hd(p,1,0.185,1,0.05,1,0,-0.5);if(p.head)p.head.rotation.x=0.08*Math.sin(T*1.4);break;
  case'calm':{const c=Math.sin(T*4.5)*0.16;A[0].rotation.set(-1.05+c,0,-0.22);A[1].rotation.set(-1.05+c,0,0.22);e(0,-0.35);e(1,-0.35);break}
  case'watch':hd(p,0,0.04,1.28,0.27,-1,-0.7,0);A[1].rotation.set(-0.1,0,0.15);e(1,-0.2);if(p.head)p.head.rotation.x=0.4;b.rotation.x=0.05;break;
  case'note':hd(p,0,-0.02,1.2,0.27,-1,-0.8,0);hd(p,1,0.05+0.02*Math.sin(T*11),1.25,0.26,1,-0.7,0);if(p.head)p.head.rotation.x=0.38;break;
  case'armsout':A[0].rotation.set(-0.5,0,-1.1-0.15*Math.sin(T*5));A[1].rotation.set(-0.5,0,1.1+0.15*Math.sin(T*5));e(0,-0.5);e(1,-0.5);break;
  case'board':hd(p,0,-.3,1.93,.26,-1,-.2,0);hd(p,1,.3,1.93,.26,1,-.2,0);break;
  case'bar':hd(p,0,-.3,1.38+.012*Math.sin(T*9),.27,-1,-.6,0);hd(p,1,.3,1.38+.012*Math.sin(T*9),.27,1,-.6,0);break;
  case'anthem':hd(p,1,-.05,1.37,.15,1,-.7,0);A[0].rotation.set(0.05,0,-0.12);e(0,-0.1);b.rotation.z=0.028*Math.sin(T*1.6+(p.num||0));b.rotation.x=0.025*Math.sin(T*2.1+(p.num||0)*2);break;
  case'huddle':hunch(p,0.45);A[0].rotation.set(-0.25,0,-1.5);A[1].rotation.set(-0.25,0,1.5);e(0,-0.35);e(1,-0.35);b.position.y+=0.02*Math.abs(Math.sin(T*5));if(p.head)p.head.rotation.x=0.2;break;
  case'toss':hd(p,1,.06,1.12,.36,1,-.7,0);A[0].rotation.set(0.05,0,-0.15);e(0,-0.2);if(p.head)p.head.rotation.x=0.1;break;
  case'bow':hunch(p,0.75);A[0].rotation.set(-0.95,0,-0.16);A[1].rotation.set(-0.95,0,0.16);e(0,-0.35);e(1,-0.35);break;
  case'cup':hd(p,0,-.07,1.27,.33,-1,-.7,0);hd(p,1,.07,1.27,.33,1,-.7,0);if(p.head)p.head.rotation.x=0.25;break;
  case'cupup':hd(p,0,-.08,2.0,.14,-1,.1,.3);hd(p,1,.08,2.0,.14,1,.1,.3);b.rotation.x=-0.06;if(p.head)p.head.rotation.x=-0.2;break;
  case'agony':{const w=Math.sin(T*2.6),q=Math.sin(T*4.1);b.rotation.set(-1.47,0.32*w,0);b.position.y=0.13+0.03*Math.abs(w);legDir(p,0,-0.05,0.2,0.98,0.02,-0.62,-0.5-0.1*q);legDir(p,1,0.1,-0.9,0.42+0.1*q,0.02,-0.95,-0.3);hd(p,0,-0.16,1.0,0.44,-1,0.2,0.2);hd(p,1,0.02,1.02,0.47,1,0.2,0.2);if(p.head)p.head.rotation.x=0.3+0.25*q;break} // hanyatt, a térdét fogja, ide-oda gurul
  case'lie':b.rotation.set(-1.55,0,0);b.position.y=p.lieH||0.13;legDir(p,0,-0.06,-0.99,0.1,-0.02,-1,-0.02);legDir(p,1,0.06,-0.95,0.28,0.02,-0.97,-0.2);hd(p,0,-0.07,1.7,0.15,-1,-0.2,0.3);if(p.lieU)hd(p,1,0.2,1.72,0.62,1,0,0);else hd(p,1,0.07,1.71,0.15,1,-0.2,0.3);if(p.head)p.head.rotation.x=0.18+0.05*Math.sin(T*1.6);break;
  case'treat':b.rotation.x=0.5+0.04*Math.sin(T*2);b.position.y=-0.43*h0/0.94;b.position.z=-0.18;if(Lg){Lg[0].rotation.set(-0.42,0,-0.14);Lg[1].rotation.set(-0.42,0,0.14)}kx(0,2);kx(1,2);hd(p,0,-0.12,1.0+0.04*Math.sin(T*5),0.44,-1,-0.4,0);hd(p,1,0.12,1.0+0.04*Math.sin(T*5+2),0.44,1,-0.4,0);if(p.head)p.head.rotation.x=0.3;break;
  case'carry':hd(p,0,-0.27,0.8,0.05,-1,0,-0.6);hd(p,1,0.27,0.8,0.05,1,0,-0.6);break;
  case'grass':{const f=0.28+0.03*Math.sin(T*1.8),c=Math.cos(f),n=Math.sin(f),h=(p.h||1.8)/1.8,L=(i,tx,ty,tz,sx,sy,sz)=>legDir(p,i,tx,ty*c+tz*n,tz*c-ty*n,sx,sy*c+sz*n,sz*c-sy*n);b.rotation.x=f;b.position.y=h*(0.13-0.94*c);L(0,-0.2,0.66,0.72,0.03,-0.81,0.58);L(1,0.2,0.6,0.77,-0.03,-0.75,0.66); // a fenék és a talp is a füvön (a dőlést a láb visszaszámolja)
   hd(p,0,-0.1,1.25*h,0.44*h,-1,-.2,0);hd(p,1,0.1,1.21*h,0.46*h,1,-.2,0);if(p.head)p.head.rotation.x=0.42;break;}
  case'shake':{hd(p,0,-.03,1.07+0.025*Math.sin(T*13),.42,-.6,-1,-.1);const m=mateBy(p)?1:0;p.skW=p.age<0.05||p.skW===undefined?m:p.skW+(m-p.skW)*Math.min(1,dt*7);if(p.skW<0.99){ik_q.setFromEuler(ik_e.set(0.05,0,-0.15));A[0].quaternion.slerp(ik_q,1-p.skW);if(E)E[0].rotation.x=-0.25+(E[0].rotation.x+0.25)*p.skW}}A[1].rotation.set(0.05,0,0.15);e(1,-0.25);break;
  case'mask':hd(p,0,-0.055,1.69,0.13,-1,-0.3,0.4);hd(p,1,0.055,1.69,0.13,1,-0.3,0.4);if(p.head)p.head.rotation.x=0.15;break;
  case'shiver':{const q=Math.sin(T*28)*0.012;hd(p,0,.17+q,1.33,0.15,-0.6,-1,0.2);hd(p,1,-.17+q,1.26,0.17,0.6,-1,0.2);b.rotation.z=Math.sin(T*30)*0.02;break}
  case'point':A[0].rotation.set(0,0,-2.75);A[1].rotation.set(0,0,2.75);e(0,0);e(1,0);break;
  case'crossed':hd(p,0,0.14,1.25,0.16,-0.7,-1,0.1);hd(p,1,-0.13,1.19,0.19,0.7,-1,0.1);break;
  case'heart':hd(p,0,-0.035,1.38,0.27,-1,-0.6,0);hd(p,1,0.035,1.38,0.27,1,-0.6,0);break;
  case'meditate':legDir(p,0,-0.8,-0.12,0.6,0.95,-0.03,0.2);legDir(p,1,0.8,-0.06,0.6,-0.95,0,0.42);b.position.y=-0.86*h0;A[0].rotation.set(-0.7,0,-0.25);A[1].rotation.set(-0.7,0,0.25);e(0,-0.5);e(1,-0.5);break;
  case'dive':b.rotation.x=1.45;b.position.y=0.15;A[0].rotation.set(-2.9,0,-0.2);A[1].rotation.set(-2.9,0,0.2);break;
  case'rock':{const r=Math.sin(T*5);hd(p,0,.11+r*0.06,1.16+r*0.03,0.25,-0.8,-1,0);hd(p,1,-.11+r*0.06,1.12-r*0.03,0.28,0.8,-1,0);b.rotation.z=r*0.06;if(p.head)p.head.rotation.x=0.3;break}
  case'dance':b.rotation.z=S*0.18;b.position.y=Math.abs(S)*0.06;A[0].rotation.set(0,0,-1.9);A[1].rotation.set(0,0,1.9);e(0,-1.3+S*0.4);e(1,-1.3-S*0.4);kx(0,0.3+0.3*S);kx(1,0.3-0.3*S);break;
  case'cartwheel':{const q=(p.age*6)%(Math.PI*2);b.rotation.z=q;b.position.x=h0*Math.sin(q);b.position.y=h0*(1-Math.cos(q));A[0].rotation.set(0,0,-2.9);A[1].rotation.set(0,0,2.9);Lg[0].rotation.z=-0.45;Lg[1].rotation.z=0.45;break}
  case'backflip':{const q=(p.age*5)%(Math.PI*2);b.rotation.x=-q;b.position.z=h0*Math.sin(q);b.position.y=h0*(1-Math.cos(q))+Math.sin(q/2)*0.6;A[0].rotation.set(0,0,-2.8);A[1].rotation.set(0,0,2.8);kx(0,1.2*Math.sin(q/2));kx(1,1.2*Math.sin(q/2));break}
  case'phone':hd(p,1,0.12,1.7,0.05,1,-0.6,0.2);if(p.head)p.head.rotation.z=0;break;
  case'ear':hd(p,1,0.135,1.72,0.0,1,-0.2,-0.1);b.rotation.z=-0.08;break;
  case'shush':hd(p,1,0.02,1.6,0.18,1,-0.7,0.1);break;
  case'chest':hd(p,1,-0.05,1.35,0.15+0.07*Math.abs(Math.sin(T*9)),1,-0.4,0.1);A[0].rotation.set(0,0,-0.6);break;
  case'statue':A[0].rotation.set(0,0,-0.25);A[1].rotation.set(0,0,0.25);if(p.head)p.head.rotation.x=-0.25;break;
  case'wave':A[1].rotation.set(0,0,2.5+Math.sin(T*10)*0.35);e(1,-0.4);A[0].rotation.set(0,0,-0.2);break;
  case'archer':A[0].rotation.set(-1.5,0,-0.15);e(0,0);hd(p,1,0.12,1.5,0.17,1,0.1,-0.3);break;
  case'robot':{const st=Math.floor(T*3)%4;A[0].rotation.set(st<2?-1.57:0,0,-0.15);A[1].rotation.set(st%2?-1.57:0,0,0.15);e(0,st===1?-1.57:0);e(1,st===3?-1.57:0);b.rotation.y=(st-1.5)*0.15;break}
  case'pushup':{const u=Math.abs(Math.sin(T*4)),q=1-u,r=1.2+0.23*q;b.rotation.x=r;b.position.y=0.05;for(const i of[0,1]){A[i].rotation.set(-r+1.1*q,0,i?0.16:-0.16);e(i,-2.2*q)}if(p.head)p.head.rotation.x=-0.35;break}
  case'jumpspin':{const a=p.age;if(a<0.25){b.position.y=-0.1;A[0].rotation.set(0.6,0,-0.2);A[1].rotation.set(0.6,0,0.2)}else if(a<0.75){const f=(a-0.25)/0.5;b.position.y=Math.sin(f*Math.PI)*0.8;spY(p,Math.PI*f);A[0].rotation.set(0,0,-2.8);A[1].rotation.set(0,0,2.8)}
   else{spY(p,Math.PI);b.position.y=-0.12;Lg[0].rotation.z=-0.35;Lg[1].rotation.z=0.35;kx(0,0.4);kx(1,0.4);A[0].rotation.set(0.2,0,-0.7);A[1].rotation.set(0.2,0,0.7);if(p.head)p.head.rotation.x=-0.2}break}
  case'sit':{const k=((Math.floor(T/2.4+(p.i||0)*1.7)%4)+4)%4,c=Math.sin(T*1.1+(p.i||0)),f=dt>0&&p.sw?1-Math.exp(-dt*6):1,W=p.sw||(p.sw=[0,0]);W[0]+=((k===1?1:0)-W[0])*f;W[1]+=((k===2?1:0)-W[1])*f;const w1=W[0],w2=W[1],a=0.02+0.3*w1+0.16*w2,m=(x,y,z)=>x+(y-x)*w1+(z-x)*w2;p.legs.forEach(l=>l.rotation.x=-1.45-a);p.knees&&p.knees.forEach(q=>q.rotation.x=1.45);b.rotation.x=a;b.position.y=-0.392*(p.h||1.8)/1.8+h0*(1-Math.cos(a));b.position.z=-h0*Math.sin(a);for(const i of[0,1]){A[i].rotation.set(m(-0.3,-0.85,-0.5+0.03*c),0,(i?1:-1)*m(0.1,0.1,-0.2));e(i,m(-0.35,-0.6,-0.95-0.04*c))}if(p.head)p.head.rotation.set((k===0?0.12*Math.abs(Math.sin(T*3)):0)+0.035*Math.sin(T*1.5+(p.i||0)),(k===3?0.5*Math.sin(T*0.9):0)+0.09*Math.sin(T*0.8+(p.i||0)*2),0);b.rotation.x+=0.03*Math.sin(T*1.9+(p.i||0));b.rotation.z=0.022*Math.sin(T*1.3+(p.i||0)*2.1)}break}}
function toTunnel(p){const x=(p.team?0.95:-0.95)+((p.i%3)-1)*0.32;if(p.tnT!==cine){p.tnT=cine;p.tnI=p.pos.z<-(HH+0.5)&&Math.abs(p.pos.x)<2}
 if(!p.tnI&&p.pos.z<-(HH-1.6)&&Math.abs(p.pos.x-x)<1.5)p.tnI=1;let v=p.tnI?2.2:3;for(const q of players)if(q!==p&&!q.out){const dx=q.pos.x-p.pos.x,dz=q.pos.z-p.pos.z;if(dz<0&&dz>-1.2&&Math.abs(dx)<0.55)v=Math.min(v,Math.max(0.7,1.9+dz*-0.2))}
 if(p.tnI)steer(p,x,-(HH+24),v);else steer(p,x,-(HH-0.4),v)}
// A kamera sosem megy bele senkibe: oldalra kitér előle
// Álló helyzetben, jelenetben senki sem áll a másikban (ölelés, kézfogás, fekvés kivétel)
const TOUCHP=new Set(['shake','huddle','lie','treat','agony','carry','grass','slide','sit','down','bar','cup','cupup','fn']);
function unstick(dt){if(state!=='set'&&state!=='cine'&&state!=='after'||tgOn)return;const L=[];for(const G of[players,refs,coaches])for(const o of G)if(!o.out&&o.g&&o.g.visible&&o.pos.y<0.5&&Math.abs(o.pos.z)<HH+1.6&&Math.abs(o.pos.x)<HW+2&&!TOUCHP.has(o.pose)&&!(o.acT>0&&(o.acK==='hug'||o.acK==='hi5'))&&!(o.dvA>0||o.slideT>0||o.fallT>0||o.stun>0||GR.has(o)))L.push(o);
 const k=Math.min(1,dt*3);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];let x=a.pos.x-b.pos.x,z=a.pos.z-b.pos.z;if(Math.abs(x)>0.62||Math.abs(z)>0.62)continue;let d=hyp(x,z);if(d>=0.62)continue;if(d<0.02){x=i%2?1:-1;z=0.4;d=1.08}const f=(a===setTaker||b===setTaker)&&state==='set',q=(0.62-Math.min(d,0.62))*k/d||0.31*k,u=f?1:0.5;if(!(f&&a===setTaker)){a.pos.x+=x*q*u;a.pos.z+=z*q*u}if(!(f&&b===setTaker)){b.pos.x-=x*q*u;b.pos.z-=z*q*u}}}
function camClear(P){if(P.y>2.35)return P;for(let n=0;n<2;n++)for(const o of[...coaches,...players,...extras,...refs]){if(!o||o.out||!o.g||!o.g.visible||o.pos.y>1)continue;const m=coaches.includes(o)||!tgOn&&Math.abs(P.z)<HH+2?1.25:0.85,x=P.x-o.pos.x,z=P.z-o.pos.z,d=hyp(x,z);if(d<m){const k=(m-d)/(d||0.01);if(d<0.02){P.x+=m}else{P.x+=x*k;P.z+=z*k}}}return P}
// Önműködő továbblépés: az átvezetők mindig végigmennek; a szünet a jelenetsora végén lép tovább (0: soha)
let autoSk=20;try{const v=localStorage.getItem('pitch11_autoskip');if(v!==null)autoSk=+v?20:0}catch(e){}if(window.LDSYNC)autoSk=0;
// ---- Élő átvezetők: minden jelenetben mozognak, beszélnek, mutogatnak a szereplők ----
function playCine(shots,end,min=5){for(const q of shots)if(!q.cam)q.cam=()=>[cam.position.clone(),camLook.clone()];const T=shots.reduce((a,q)=>a+q.dur,0),k=min/T;if(k>1)for(const q of shots){const c=q.cam;q.dur*=k;q.cam=t=>c(t/k)}
 cine={shots,i:0,t:0,T:0,end,prev:state,cut:true};state='cine';for(const p of players)p.want.set(0,0,0);shotStart(shots[0]);$('pl').style.visibility='hidden';cineCut()}
// Vágás: az új beállítás első képkockája már az új kamerából, a helyükön álló szereplőkkel látszik
function cineCut(){const c=cine;if(!c||c.sub)return;c.sub=1;c.cut=true;cineTick(0.002);if(cine===c){c.sub=0;const f=p=>{if(p.out||p.pose||p.acT>0||!p.st||!p.vel||!p.knees||p.dvA>0||p.spA>0||p.kickT>0||p.fallT>0||p.slideT>0)return;p.pk=null;p.pxT=0;for(let i=0;i<8;i++)animate(p,0.03)};players.forEach(f);extras.forEach(f)}}
const cutNow=()=>state==='cine'&&cine&&cine.t<0.045;
function shotStart(q){for(const c of coaches)if(c.vel)c.vel.set(0,0,0);if(q.noMove)for(const p of players){p.vel.set(0,0,0);p.want.set(0,0,0)}q.start&&q.start()}
function cineTick(dt){const c=cine,sh=c.shots[c.i],dt0=dt;c.t+=dt;c.T+=dt;if(sh.slow)dt*=sh.slow(c.t);sh.upd&&sh.upd(dt,c.t,c.T);if(cine!==c)return;
 if(sh.raw);else if(!sh.noMove){for(const p of players)if(!p.out){restless(p,dt);move(p,dt)}separate()}else for(const p of players)if(!p.out&&hyp(p.pos.x-cam.position.x,p.pos.z-cam.position.z)<(sh.all?200:60)){restless(p,dt);animate(p,dt)}
 const[P,L]=sh.cam(c.t);if(!sh.pov&&!sh.raw)camClear(P);if(c.cut||sh.pov){cam.position.copy(P);camLook.copy(L);c.cut=false;lodF=5}else{const k=Math.min(1,dt0*6);cam.position.lerp(P,k);camLook.lerp(L,k)}
 cam.position.x+=Math.sin(c.T*1.3)*0.006;cam.position.y+=Math.sin(c.T*1.7)*0.005;if(sh.shake){cam.position.x+=Math.sin(c.T*7.3)*0.05;cam.position.y+=Math.sin(c.T*5.1)*0.04}cam.lookAt(camLook);if(sh.after)sh.after(dt0,c.t);
 if(c.t>=sh.dur){c.i++;c.t=0;c.cut=true;if(c.i>=c.shots.length)endCine();else{shotStart(c.shots[c.i]);if(cine===c)cineCut()}}}
function endCine(){gripOff();if(!cine)return;const e=cine.end;state=cine.prev;cine=null;$('pl').style.visibility='';e&&e()}
function faceTo(p,x,z){const dx=x-p.pos.x,dz=z-p.pos.z,l=hyp(dx,dz);if(l>0.05)p.dir.set(dx/l,0,dz/l)}
// Véletlen gesztusok: kb. 1-2 másodpercenként egy, beszédnél a száj is mozog
function chat(p,dt,kinds,gap=1.3){if(!p||p.out||(p.cT=(p.cT??Math.random()*gap)-dt)>0||p.acT>0)return;p.cT=rnd(0.4,1.6)*gap;let k=pick(kinds);if((k==='hi5'||k==='hug')&&!mateBy(p,k==='hug'?1.5:1.9))k='nod';act1(p,k,rnd(1,1.7));if(k==='talk'||k==='no'||k==='order'||k==='plead')p.talkT=1.3}
const near=(list,x,z,n)=>[...list].sort((a,b)=>hyp(a.pos.x-x,a.pos.z-z)-hyp(b.pos.x-x,b.pos.z-z)).slice(0,n);
function npcWalk(o,x,z,dt,fx,fz){if(!o)return;if(!o.vel){o.vel=new THREE.Vector3();o.ph=0}moveRef(o,x,z,dt,[fx,fz])}
// Gól után a kapott csapat: mindenki másképp reagál, aztán lassan visszasétál
function despair(opp,dt,T,sd){for(const o of opp){const k=o.role==='GK'?5:(o.i*3+o.num)%5;if(T<1.6+(o.i%4)*0.5){o.want.set(0,0,0);if(k===0||k===3)setPose(o,'head',0.3);else if(k===1)setPose(o,'down',0.3);else if(k===5)setPose(o,T<1.8?'down':'head',0.3);else{const m=near(opp.filter(q=>q!==o),o.pos.x,o.pos.z,1)[0];if(m)faceTo(o,m.pos.x,m.pos.z);chat(o,dt,['plead','order','no'],0.8)}}
  else if(o.role==='GK'){if(steer(o,sd*(HW-1.4),clamp(ball.pos.z,-3,3),1.6)<0.6)chat(o,dt,['no','plead'],1)}
  else{const E=near(act(teams[1-o.team]),o.pos.x,o.pos.z,3).filter(e=>hyp(e.pos.x-o.pos.x,e.pos.z-o.pos.z)<3.2);if(E.length>1){let x=0,z=0;for(const e of E){x+=e.pos.x/E.length;z+=e.pos.z/E.length}const X=o.pos.x-x,Z=o.pos.z-z,l=hyp(X,Z)||1;steer(o,o.pos.x+X/l*5,o.pos.z+Z/l*5,2.8)}else steer(o,-sd*Math.abs(o.base.x)*0.8,o.base.z,1.5+(o.i%3)*0.3); // az ünneplők útjából kitér
   chat(o,dt,k===2?['order','talk']:k===4?['clap','order']:['no','talk','plead'],2)}}}
function party(mates,sc,dt,T,back){mates.forEach((m,i)=>{const a=back?-0.1-(i%5)*0.735:i*2.4+0.6, // back: a kamera felőli oldal szabad marad
  r=i<5?0.95:2.1,d=steer(m,sc.pos.x+Math.cos(a)*r,sc.pos.z+Math.sin(a)*r,spd(m,true)*(i<5?0.95:0.8));if(d<1.1&&hyp(sc.vel.x,sc.vel.z)<1.5){m.want.set(0,0,0);faceTo(m,sc.pos.x,sc.pos.z);chat(m,dt,i<5?['hug','hug','hi5']:['clap','hi5','clap'],0.4)}else if(d<9&&!(m.acT>0)&&i%2===0)setPose(m,'up',0.25)})}
// Szurkolói vágás a kapu mögötti lelátóról
const fanCam=(x,sd,q)=>{const z=-13+q*1.1;return[V3(sd*(HW+5.6),2.7,z),V3(sd*(HW+11),2.95,z+3.2)]};
function kickoffPlace(){for(const p of players){p.g.visible=!p.out;if(p.out)continue;p.pose=null;p.spA=p.dvA=p.acT=p.kickT=p.diveT=p.stun=p.fallT=p.slideT=0;p.vel.set(0,0,0);p.want.set(0,0,0);p.b.position.y=0;p.b.rotation.set(0,0,0)}kidsClear();showOff();bm.visible=true}
let celPick=null;
const GZ={field:'Pitch',flag:'Corner flag',crowd:'In front of fans',camera:'In front of camera'},GN={hold:'Hold',up:'↑ Up',down:'↓ Down',left:'← Left',right:'→ Right'};
const GMAP={field:{tap:'fist',hold:'crossed',up:'jumpspin',down:'slide',left:'cartwheel',right:'robot'},flag:{tap:'dance',hold:'pushup',up:'point',down:'dive',left:'wave',right:'spin'},crowd:{tap:'ear',hold:'shush',up:'chest',down:'phone',left:'wave',right:'plane'},camera:{tap:'heart',hold:'statue',up:'archer',down:'slide',left:'rock',right:'backflip'}};
const CK=k=>CELEBS.findIndex(c=>c.k===k);let celG=null;
function zoneOf(p){const ax=Math.abs(p.pos.x),az=Math.abs(p.pos.z);if(ax>HW-9&&az>HH-9)return'flag';if(ax>HW-10&&az<22)return'crowd';if(p.pos.z>HH-7)return'camera';return'field'}
function cineGoalUser(t,sc,done){const sd=goalSide||1,mates=act(teams[t]).filter(p=>p!==sc&&p.role!=='GK'),opp=act(teams[1-t]),el=$('cel');const ct4=vPick('celcut',4);let cur=null,zn='',cm='run',cmT=0,cz=0,seen=0;const cutTo=(m,T)=>{cm=m;cmT=T;cz=1;if(cine)cine.cut=true};
 const hint=()=>{el.innerHTML=`<span class="g"><b>${GZ[zn]}</b></span>`+Object.keys(GN).map(g=>`<span class="g">${GN[g]}: <b>${CELEBS[CK(GMAP[zn][g])].n}</b></span>`).join('')+'<button data-c="x" class="done">Done</button>'};
 el.style.display='flex';$('celh').style.display='block';$('gp').style.display='block';$('btns').style.display='none';
 celPick=i=>{cur=CELEBS[i];setPose(sc,cur.k,cur.slide?1.3:2.8);if(cur.slide)sc.vel.set(sc.dir.x*7,0,sc.dir.z*7)};celG=g=>celPick(CK(GMAP[zn][g]));
 const pals=near(mates,sc.pos.x,sc.pos.z,10);el.style.transition='opacity .4s';el.style.opacity=1;
 playCine([{dur:8,noSkip:1,upd:(dt,tt,T)=>{if(T>3.5)el.style.opacity=0;const z=zoneOf(sc);if(z!==zn){zn=z;hint()}const on=cur&&sc.pose===cur.k&&sc.poseT>0.05;
   if(on){if(cur.slide)sc.want.set(sc.vel.x*0.9,0,sc.vel.z*0.9);else{sc.want.set(0,0,0);if(cur.k!=='spin'&&cur.k!=='jumpspin'){const k=Math.min(1,dt*7),x=sc.dir.x+(0.3-sc.dir.x)*k,z=sc.dir.z+(1-sc.dir.z)*k+0.001,l=hyp(x,z)||1;sc.dir.set(x/l,0,z/l)}}} // a kamera felé fordul
   else{const v=inputVec(),l=Math.min(1,hyp(v.x,v.z)),s2=spd(sc,true)*l;sc.want.set(v.x*s2,0,v.z*s2);setPose(sc,'up',0.3)}
   sc.pos.z=clamp(sc.pos.z,-HH-1,HH+1);
   // a kamera mindig ugyanarról az oldalról néz, hogy a botkormány iránya vágás után se forduljon meg
   if(cm==='crowd'){if(T-cmT>1.4)cutTo('team',T)}else if(on&&cm==='run'&&sc.age>0.2)cutTo('close',T);else if(!seen&&T>3.8&&T<6.2&&(!on||T-cmT>2)){seen=1;cutTo('crowd',T)}else if(cm==='close'&&!on&&T-cmT>1.2)cutTo(seen?'team':'run',T);
   if(T>0.8)party(pals,sc,dt,T,1);despair(opp,dt,T,sd);for(const o of opp)if(Math.abs(o.pos.x-sc.pos.x)<6&&o.pos.z>sc.pos.z-2&&o.pos.z<sc.pos.z+9){o.poseT=Math.min(o.poseT||0,0.01);steer(o,sc.pos.x-sd*10,o.pos.z,5)} // ne álljon a képbe
   if(cm==='crowd')celAct(ct4,t);physics(dt)},cam:tt=>{const x=sc.pos.x,z=sc.pos.z,q=tt-cmT;return cm==='crowd'?celCut(ct4,t,x,sd,q):cm==='close'?[V3(x+1.1-q*0.25,1.55,z+3.5-q*0.15),V3(x,1.35,z)]:cm==='team'?[V3(x-2.5+q*0.7,1.2,z+5.6),V3(x,1.35,z)]:[V3(x+Math.sin(tt*0.25)*3,2.6,z+8),V3(x,1.2,z)]}}],
  ()=>{el.style.display='none';$('celh').style.display='none';$('gp').style.display='none';if(touch)$('btns').style.display='block';celPick=celG=null;done()})}
{let gs=null,ht=0;const gp=$('gp');gp.addEventListener('pointerdown',e=>{gs={x:e.clientX,y:e.clientY,f:0};gp.setPointerCapture(e.pointerId);clearTimeout(ht);ht=setTimeout(()=>{if(gs&&!gs.m&&celG){gs.f=1;celG('hold')}},450)});
 gp.addEventListener('pointermove',e=>{if(gs&&hyp(e.clientX-gs.x,e.clientY-gs.y)>30)gs.m=1});
 const up=e=>{clearTimeout(ht);if(!gs||gs.f||!celG){gs=null;return}const dx=e.clientX-gs.x,dy=e.clientY-gs.y;gs=null;if(hyp(dx,dy)>=40)celG(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))};gp.addEventListener('pointerup',up);gp.addEventListener('pointercancel',()=>{clearTimeout(ht);gs=null})}
{let d=null;const cel=()=>state==='cine'&&cine&&cine.shots[cine.i].noSkip&&cine.T>0.5; // rövid koppintás bárhol: átugorja
 addEventListener('pointerdown',e=>{d=cel()?{x:e.clientX,y:e.clientY,t:performance.now(),c:cine}:null},true);
 addEventListener('pointerup',e=>{if(d&&cel()&&cine===d.c&&hyp(e.clientX-d.x,e.clientY-d.y)<18&&performance.now()-d.t<280){d=null;endCine()}},true)}
$('cel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.c==='x')endCine();else if(celPick)celPick(+b.dataset.c)});
function startReplay(){if(rpBuf.length>40){state='replay';rpG=Math.min(rpG,rpBuf.length-1);rpI=Math.max(0,rpG-170);rpCut=true;rpPass=0;rpAng=pick(['side','high','wide']);for(const p of players)p.pose=null;$('rpl').style.display='block'}else endReplay()}
// Felvezetés és levezetés (intro, outro)
let ST={};const crest=k=>`<span class="cr" style="background:${hex(kits[k].c)};color:${hex(kits[k].num)}">${kits[k].s}</span>`;
function ovl(h){const e=$('ovl');e.innerHTML=h;e.classList.add('show')}function ovlOff(){$('ovl').classList.remove('show')}
function matchCard(){return`<h3>${crest(0)}${kits[0].n} – ${kits[1].n}${crest(1).replace('margin-right:6px','margin-left:6px')}</h3>${esc(stadName())} · ${compName()} · ${wxText()}<br>Overall: ${CLUBS[kits[0].ci].ovr} – ${CLUBS[kits[1].ci].ovr} · Difficulty: ${D.n}`}
function lineup(k){const tm=teams[k];return`<h3>${crest(k)}${kits[k].n} · ${FN[kits[k].form]}</h3><div class="g2">${tm.map(p=>`<span>${p.num} ${esc(p.name)} <small>${p.role} ${p.st.ovr}</small></span>`).join('')}</div>`}
function placeBases(){for(const p of players)if(!p.out){p.pos.set(p.base.x,0,p.base.z);p.dir.set(AD[p.team],0,0);p.g.rotation.y=Math.atan2(AD[p.team],0);p.vel.set(0,0,0)}}
function motmPick(){let b=null,bs=-1;for(const p of players){if(p.out)continue;const v=rating(p)+(p.goals||0)*0.01+p.st.ovr/1e4;if(v>bs){bs=v;b=p}}return b}
function statsHtml(){const pt=poss[0]+poss[1]||1,row=(l,a,b,f)=>{const t=a+b||1;return`<div class="sr"><b>${f?f(a):a}</b><span>${l}<i style="--a:${hex(kits[0].c)};--b:${hex(kits[1].c)};--p:${Math.round(a/t*100)}%"></i></span><b>${f?f(b):b}</b></div>`};
 return`<h3>${crest(0)}${score[0]} – ${score[1]}${crest(1).replace('margin-right:6px','margin-left:6px')}</h3>`+row('Possession',poss[0]/pt*100,poss[1]/pt*100,x=>Math.round(x)+'%')+row('Shots',shots[0],shots[1])+row('Passes',ST.pass[0],ST.pass[1])+row('Tackles',ST.tkl[0],ST.tkl[1])+row('Corners',ST.cor[0],ST.cor[1])+row('Fouls',ST.foul[0],ST.foul[1])+row('Cards',ST.card[0],ST.card[1])}
function hud(){const L=HL[half],ov=clock>=L&&!TR,c=clock,q=v=>String(Math.floor(v)).padStart(2,'0'),t=SO.on||SO.w>=0?'PENS':ov?L+'+'+Math.floor(clock-L)+':'+q((clock-L)%1*60):q(c)+':'+q(c%1*60);if(hud.t===t+score)return;hud.t=t+score;$('hs').textContent=score[0];$('as').textContent=score[1];$('tm').textContent=t}
