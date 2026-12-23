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
function faceTick(p,dt,T){if(!p.eyes)return;if((p.blinkT=(p.blinkT??Math.random()*4)-dt)<0){if(p.blinkT<-0.12)p.blinkT=2+Math.random()*3.5}const cl=p.blinkT<0||p.pose==='meditate';p.eyes[0].scale.y=p.eyes[1].scale.y=cl?0.002:0.0105;
 const m=p.mouth,bw=m.userData.brows;if(bw){const P=p.pose,A2=p.acT>0?p.acK:'',sad=P==='head'||P==='down'||A2==='headh',mad=P==='armsout'||A2==='plead'||A2==='no'||A2==='order',joy=SHOUT[P]||A2==='hug'||A2==='hi5',q=Math.min(1,dt*9);const ang=sad?0.42:mad?-0.42:0,up=joy||sad?0.06:mad?0.042:0.049;bw[0].rotation.z+=(ang-bw[0].rotation.z)*q;bw[1].rotation.z+=(-ang-bw[1].rotation.z)*q;bw[0].position.y+=(up-bw[0].position.y)*q;bw[1].position.y=bw[0].position.y}if(p.talkT>0){p.talkT-=dt;m.scale.y=0.009+Math.abs(Math.sin(T*13+p.num)*Math.sin(T*5.3))*0.026;m.scale.x=0.04}else if(SHOUT[p.pose]){m.scale.y=0.034;m.scale.x=0.05}else if(p.pose==='down'||p.pose==='head'||p.pose==='shush'){m.scale.y=0.006;m.scale.x=0.036}else{m.scale.y=0.009;m.scale.x=0.04}}
// Kéz célpontra: a váll–könyök–tenyér lánc úgy hajlik, hogy a tenyér pontosan (x,y,z)-be érjen; a könyök a (px,py,pz) irányba áll
const ik_h=new THREE.Vector3(),ik_v=new THREE.Vector3(),ik_x=new THREE.Vector3(),ik_u=new THREE.Vector3(),ik_w=new THREE.Vector3(),ik_n=new THREE.Vector3(),ik_m1=new THREE.Matrix4(),ik_m2=new THREE.Matrix4(),ik_e=new THREE.Euler(),ik_q=new THREE.Quaternion();
function armIK(p,i,x,y,z,px,py,pz){const s=p.arms[i].position,a=-p.elbows[i].position.y,k=a/0.29,c=0.32*k;ik_h.set(x*k,y*k,z*k).sub(s);const d=clamp(ik_h.length(),Math.abs(c-a)+0.03,a+c-0.004),f=Math.PI-Math.acos(clamp((a*a+c*c-d*d)/(2*a*c),-1,1));ik_h.normalize();
 ik_u.set(0,-a-c*Math.cos(f),c*Math.sin(f)).normalize();ik_w.set(0,-1,0).addScaledVector(ik_u,ik_u.y);if(ik_w.lengthSq()<1e-6)ik_w.set(0,0,-1).addScaledVector(ik_u,ik_u.z);ik_w.normalize();ik_n.crossVectors(ik_u,ik_w);ik_m1.makeBasis(ik_u,ik_w,ik_n).transpose();
 ik_w.set(px,py,pz);ik_w.addScaledVector(ik_h,-ik_w.dot(ik_h)).normalize();ik_n.crossVectors(ik_h,ik_w);ik_m2.makeBasis(ik_h,ik_w,ik_n).multiply(ik_m1);ik_e.setFromRotationMatrix(ik_m2);return[ik_e.x,ik_e.y,ik_e.z,-f]}
function hd(p,i,...t){if(!p.elbows)return;const r=armIK(p,i,...t);p.arms[i].rotation.set(r[0],r[1],r[2]);p.elbows[i].rotation.x=r[3]}
// Láb irányba: comb (t) és lábszár (s) iránya szerint; a térd csak előre hajlik
function legDir(p,i,tx,ty,tz,sx,sy,sz){if(!p.knees)return;ik_h.set(tx,ty,tz).normalize();ik_w.set(sx,sy,sz).normalize();const c=clamp(ik_h.dot(ik_w),-0.95,1);ik_w.addScaledVector(ik_h,-c).normalize();ik_n.crossVectors(ik_h,ik_w);ik_m1.makeBasis(ik_u.set(0,-1,0),ik_v.set(0,0,-1),ik_x.set(1,0,0)).transpose();ik_m2.makeBasis(ik_h,ik_w,ik_n).multiply(ik_m1);p.legs[i].rotation.setFromRotationMatrix(ik_m2);p.knees[i].rotation.x=Math.acos(c)}
// Csípőből hajol: a talpak a helyükön maradnak
function hunch(p,a){const h=0.94*(p.h||1.8)/1.8,b=p.b;b.rotation.x=a;b.position.y=h*(1-Math.cos(a));b.position.z=-h*Math.sin(a);if(p.legs)for(const l of p.legs)l.rotation.x=-a;if(p.knees)for(const q of p.knees)q.rotation.x=0.06}
// A pózba és a pózból átúszik (nem ugrik): induláskor és záráskor a látott testhelyzetből folytatja
const LEGP=new Set(['down','slide','meditate','sit','dance','cartwheel','backflip','jumpspin']),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
function poseSnap(p){const s=p.pq||(p.pq={a:[new THREE.Quaternion(),new THREE.Quaternion()],e:[0,0],l:[],k:[],r:[0,0,0],o:[0,0,0],hx:0}),b=p.b;for(const i of[0,1]){s.a[i].copy(p.arms[i].quaternion);if(p.elbows)s.e[i]=p.elbows[i].rotation.x;if(p.legs)s.l[i]=[p.legs[i].rotation.x,p.legs[i].rotation.z];if(p.knees)s.k[i]=p.knees[i].rotation.x}s.r=[wrapA(b.rotation.x),b.rotation.y,wrapA(b.rotation.z)];s.o=[b.position.x,b.position.y,b.position.z];if(p.head)s.hx=p.head.rotation.x}
function poseMix(p,w,lg){const s=p.pq,b=p.b,L=(o,k,v)=>{o[k]=v+(o[k]-v)*w};for(const i of[0,1]){ik_q.copy(p.arms[i].quaternion);p.arms[i].quaternion.copy(s.a[i]).slerp(ik_q,w);if(p.elbows)L(p.elbows[i].rotation,'x',s.e[i]);if(lg&&p.legs){L(p.legs[i].rotation,'x',s.l[i][0]);L(p.legs[i].rotation,'z',s.l[i][1])}if(lg&&p.knees)L(p.knees[i].rotation,'x',s.k[i])}['x','y','z'].forEach((k,i)=>{L(b.rotation,k,s.r[i]);L(b.position,k,s.o[i])});if(p.head)L(p.head.rotation,'x',s.hx)}
function applyPose(p,dt,T){if(!p.pose){if(p.pxT>0){p.pxT-=dt;const q=p.pxT>0?Math.exp(-dt*13):0,b=p.b;for(const i of[0,1]){ik_q.setFromEuler(ik_e.set(0,0,i?0.15:-0.15));const a=p.arms[i].quaternion;a.slerp(ik_q,1-Math.max(q,0.4));p.pq.a[i].rotateTowards(a,dt*13);a.copy(p.pq.a[i]);if(p.elbows)p.elbows[i].rotation.x*=q}b.rotation.x*=q;b.rotation.z*=q;b.position.x*=q;b.position.z*=q;if(!p.vel||p.pxT<=0)b.position.y*=q}return}
 if(!p.age||p.pk!==p.pose){poseSnap(p);p.pk=p.pose}const end=p.poseT-dt<=0;if(end){poseSnap(p);if(p.pl)for(const i of[0,1])p.pq.a[i].copy(p.pl[i])}const k=p.pose;poseRaw(p,dt,T);
 if(end){p.pk=null;p.pxT=0.45;poseMix(p,0,false)}else if(p.age<0.24)poseMix(p,ez(p.age/0.24),LEGP.has(k));if(!p.pl)p.pl=[new THREE.Quaternion(),new THREE.Quaternion()];for(const i of[0,1])p.pl[i].copy(p.arms[i].quaternion)}
function poseRaw(p,dt,T){const A=p.arms,b=p.b;p.age=(p.age||0)+dt;const E=p.elbows,Lg=p.legs,K=p.knees,e=(i,x)=>{if(E)E[i].rotation.x=x},kx=(i,x)=>{if(K)K[i].rotation.x=x},h0=0.94*(p.h||1.8)/1.8,S=Math.sin(T*7);
 if((p.poseT-=dt)<=0){p.pose=null;b.rotation.set(0,0,0);b.position.set(0,0,0);A[0].rotation.set(0,0,-0.15);A[1].rotation.set(0,0,0.15);if(E)E.forEach(q=>q.rotation.x=0);if(Lg)Lg.forEach(q=>{q.rotation.y=q.rotation.z=0});if(p.head)p.head.rotation.x=0;return}
 switch(p.pose){case'up':A[0].rotation.set(0,0,-2.8);A[1].rotation.set(0,0,2.8);b.position.y=Math.abs(Math.sin(T*8))*0.35;break;
  case'plane':A[0].rotation.set(0,0,-1.55);A[1].rotation.set(0,0,1.55);b.rotation.z=Math.sin(T*3)*0.25;break;
  case'fist':A[0].rotation.set(0,0,-0.15);A[1].rotation.set(Math.PI*0.85+Math.sin(T*10)*0.3,0,0.2);break;
  case'head':A[0].rotation.set(-0.4,0,-2.5);A[1].rotation.set(-0.4,0,2.5);b.rotation.x=-0.1;break;
  case'down':hunch(p,0.5);A[0].rotation.set(0.15,0,-0.12);A[1].rotation.set(0.15,0,0.12);e(0,-0.3);e(1,-0.3);if(p.head)p.head.rotation.x=0.35;break;
  case'slide':A[0].rotation.set(0,0,-2.6);A[1].rotation.set(0,0,2.6);e(0,-0.2);e(1,-0.2);b.rotation.x=-0.3;b.position.y=-0.42;if(Lg){Lg[0].rotation.set(-0.05,0,-0.2);Lg[1].rotation.set(-0.05,0,0.2)}kx(0,2);kx(1,2);break;
  case'spin':A[0].rotation.set(0,0,-2.8);A[1].rotation.set(0,0,2.8);b.position.y=Math.abs(Math.sin(T*6))*0.6;p.g.rotation.y=T*10;break;
  case'card':A[1].rotation.set(Math.PI,0,0);break;
  case'talk':A[0].rotation.set(-0.6-0.45*Math.sin(T*5),0,-0.22);A[1].rotation.set(-0.7-0.5*Math.sin(T*3.9+1),0,0.22);e(0,-1.1);e(1,-0.9);if(p.head)p.head.rotation.y=0.25*Math.sin(T*1.7);break;
  case'aim':hd(p,0,-0.185,1,0.05,-1,0,-0.5);A[1].rotation.set(-1.45+Math.sin(T*6)*0.12,0,0.15+Math.sin(T*1.3)*0.3);e(1,-0.08);break;
  case'claps':{const c=Math.abs(Math.sin(T*8.5));A[0].rotation.set(-1.1,0,0.36-0.34*c);A[1].rotation.set(-1.1,0,-0.36+0.34*c);e(0,-0.75);e(1,-0.75);break}
  case'hips':hd(p,0,-0.185,1,0.05,-1,0,-0.5);hd(p,1,0.185,1,0.05,1,0,-0.5);if(p.head)p.head.rotation.x=0.08*Math.sin(T*1.4);break;
  case'calm':{const c=Math.sin(T*4.5)*0.16;A[0].rotation.set(-1.05+c,0,-0.22);A[1].rotation.set(-1.05+c,0,0.22);e(0,-0.35);e(1,-0.35);break}
  case'watch':hd(p,0,0.04,1.28,0.27,-1,-0.7,0);A[1].rotation.set(-0.1,0,0.15);e(1,-0.2);if(p.head)p.head.rotation.x=0.4;b.rotation.x=0.05;break;
  case'note':hd(p,0,-0.02,1.2,0.27,-1,-0.8,0);hd(p,1,0.05+0.02*Math.sin(T*11),1.25,0.26,1,-0.7,0);if(p.head)p.head.rotation.x=0.38;break;
  case'armsout':A[0].rotation.set(-0.5,0,-1.1-0.15*Math.sin(T*5));A[1].rotation.set(-0.5,0,1.1+0.15*Math.sin(T*5));e(0,-0.5);e(1,-0.5);break;
  case'shake':A[1].rotation.set(-1.2,0,0.1);break;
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
  case'pushup':{const u=Math.abs(Math.sin(T*4));b.rotation.x=1.45;b.position.y=0.3+u*0.2;A[0].rotation.set(-1.45,0,-0.25);A[1].rotation.set(-1.45,0,0.25);e(0,-0.8*(1-u));e(1,-0.8*(1-u));break}
  case'jumpspin':{const a=p.age;if(a<0.25){b.position.y=-0.1;A[0].rotation.set(0.6,0,-0.2);A[1].rotation.set(0.6,0,0.2)}else if(a<0.75){const f=(a-0.25)/0.5;b.position.y=Math.sin(f*Math.PI)*0.8;p.g.rotation.y+=Math.PI*f;A[0].rotation.set(0,0,-2.8);A[1].rotation.set(0,0,2.8)}
   else{p.g.rotation.y+=Math.PI;b.position.y=-0.12;Lg[0].rotation.z=-0.35;Lg[1].rotation.z=0.35;kx(0,0.4);kx(1,0.4);A[0].rotation.set(0.2,0,-0.7);A[1].rotation.set(0.2,0,0.7);if(p.head)p.head.rotation.x=-0.2}break}
  case'sit':p.legs.forEach(l=>l.rotation.x=-1.45);p.knees&&p.knees.forEach(q=>q.rotation.x=1.45);b.position.y=-0.48*(p.h||1.8)/1.8;{const k=((Math.floor(T/2.4+(p.i||0)*1.7)%4)+4)%4,c=Math.abs(Math.sin(T*8));b.rotation.x=k===1?0.32:0.02;if(k===2){A[0].rotation.set(-1.05,0,0.35-0.3*c);A[1].rotation.set(-1.05,0,-0.35+0.3*c);e(0,-0.7);e(1,-0.7)}else{const a=k===1?-0.85:-0.3;A[0].rotation.set(a,0,-0.1);A[1].rotation.set(a,0,0.1);e(0,k===1?-0.6:-0.35);e(1,k===1?-0.6:-0.35)}if(p.head)p.head.rotation.set(k===0?0.12*Math.abs(Math.sin(T*3)):0,k===3?0.5*Math.sin(T*0.9):0,0)}break}}
function cineIntroOld(done){const v=Math.floor(Math.random()*4),sh=[];
 if(v===0)sh.push({dur:6,cam:t=>{const a=-0.5+t*0.45,r=1-t/6;return[V3(Math.cos(a)*(40+12*r),10+12*r,Math.sin(a)*(30+8*r)+14*(1-r)),V3(0,3*r,0)]}});
 else if(v===1)sh.push({dur:6,cam:t=>{const k=t/6,e=k*k*(3-2*k);return[V3(-75+75*e,48-29*e,65-23*e),V3(0,0,-7*e)]}});
 else if(v===2)sh.push({dur:4,noMove:true,start:()=>teams.forEach((tm,t)=>act(tm).forEach((p,i)=>{p.pos.set((t?1:-1)*(1.5+i*1.35),0,-3);p.g.rotation.y=0;p.dir.set(0,0,1);p.vel.set(0,0,0)})),cam:t=>{const x=-17+t*8.5;return[V3(x,1.7,5),V3(x,1.4,-3)]}},
  {dur:2,noMove:true,cam:t=>[V3(0,24-t*2,44),V3(0,4,-30)]});
 else sh.push({dur:3,cam:t=>{const k=t/3;return[V3(-HW+12,2.5,8-k*16),V3(-HW-30,8+k*6,0)]}},{dur:3,cam:t=>{const k=t/3,e=k*k*(3-2*k);return[V3(-30+30*e,4+15*e,10+32*e),V3(-20+20*e,1,-7*e)]}});
 playCine(sh,done)}
function toTunnel(p){const x=p.team?0.9:-0.9;if(p.pos.z>-(HH+1.5)&&hyp(p.pos.x-x,p.pos.z+HH+1)>1.2)steer(p,x,-(HH+1),3);else steer(p,x,-(HH+24),2.2)}
function cineWhistle(full,done){const w=score[0]===score[1]?-1:score[0]>score[1]?0:1,v=Math.floor(Math.random()*3);
 if(full){banner('FULL TIME',2);whistle(3,0.5);say('Full time!')}
 playCine([{dur:5,upd:(dt,tt)=>{for(const p of players){if(p.out)continue;if(full&&w>=0&&tt<2.6){p.want.set(0,0,0);setPose(p,p.team===w?'up':'down',0.3)}else{toTunnel(p);chat(p,dt,['clap','talk','no','hi5'],2)}}},
  cam:[tt=>[V3(0,30-tt*1.6,52-tt*2),V3(0,0,-12)],tt=>[V3(-26+tt*3,3,12),V3(0,1.2,-HH)],tt=>[V3(0.4,1.8,-(HH+17)),V3(0,1.3,-(HH-4))]][v]}],done)}
// ---- Élő átvezetők: minden jelenetben mozognak, beszélnek, mutogatnak a szereplők ----
function playCine(shots,end,min=5){const T=shots.reduce((a,q)=>a+q.dur,0),k=min/T;if(k>1)for(const q of shots){const c=q.cam;q.dur*=k;q.cam=t=>c(t/k)}
 cine={shots,i:0,t:0,T:0,end,prev:state,cut:true};state='cine';for(const p of players)p.want.set(0,0,0);shotStart(shots[0]);$('pl').style.visibility='hidden'}
function shotStart(q){if(q.noMove)for(const p of players){p.vel.set(0,0,0);p.want.set(0,0,0)}q.start&&q.start()}
function cineTick(dt){const c=cine,sh=c.shots[c.i];c.t+=dt;c.T+=dt;sh.upd&&sh.upd(dt,c.t,c.T);if(cine!==c)return;
 if(!sh.noMove){for(const p of players)if(!p.out){restless(p,dt);move(p,dt)}separate()}else for(const p of players)if(!p.out&&hyp(p.pos.x-cam.position.x,p.pos.z-cam.position.z)<60){restless(p,dt);animate(p,dt)}
 const[P,L]=sh.cam(c.t);if(c.cut){cam.position.copy(P);camLook.copy(L);c.cut=false}else{const k=Math.min(1,dt*6);cam.position.lerp(P,k);camLook.lerp(L,k)}
 cam.position.x+=Math.sin(c.T*1.3)*0.006;cam.position.y+=Math.sin(c.T*1.7)*0.005;if(sh.shake){cam.position.x+=Math.sin(c.T*7.3)*0.05;cam.position.y+=Math.sin(c.T*5.1)*0.04}cam.lookAt(camLook);
 if(c.t>=sh.dur){c.i++;c.t=0;c.cut=true;if(c.i>=c.shots.length)endCine();else shotStart(c.shots[c.i])}}
function endCine(){if(!cine)return;const e=cine.end;state=cine.prev;cine=null;$('pl').style.visibility='';e&&e()}
function faceTo(p,x,z){const dx=x-p.pos.x,dz=z-p.pos.z,l=hyp(dx,dz);if(l>0.05)p.dir.set(dx/l,0,dz/l)}
// Véletlen gesztusok: kb. 1-2 másodpercenként egy, beszédnél a száj is mozog
function chat(p,dt,kinds,gap=1.3){if(!p||p.out||(p.cT=(p.cT??Math.random()*gap)-dt)>0||p.acT>0)return;p.cT=rnd(0.4,1.6)*gap;const k=pick(kinds);act1(p,k,rnd(1,1.7));if(k==='talk'||k==='no'||k==='order'||k==='plead')p.talkT=1.3}
const near=(list,x,z,n)=>[...list].sort((a,b)=>hyp(a.pos.x-x,a.pos.z-z)-hyp(b.pos.x-x,b.pos.z-z)).slice(0,n);
function npcWalk(o,x,z,dt,fx,fz){if(!o)return;if(!o.vel){o.vel=new THREE.Vector3();o.ph=0}moveRef(o,x,z,dt,[fx,fz])}
// Gól után a kapott csapat: mindenki másképp reagál, aztán lassan visszasétál
function despair(opp,dt,T,sd){for(const o of opp){const k=o.role==='GK'?5:(o.i*3+o.num)%5;if(T<1.6+(o.i%4)*0.5){o.want.set(0,0,0);if(k===0||k===3)setPose(o,'head',0.3);else if(k===1)setPose(o,'down',0.3);else if(k===5)setPose(o,T<1.8?'down':'head',0.3);else{const m=near(opp.filter(q=>q!==o),o.pos.x,o.pos.z,1)[0];if(m)faceTo(o,m.pos.x,m.pos.z);chat(o,dt,['plead','order','no'],0.8)}}
  else if(o.role==='GK'){if(steer(o,sd*(HW-1.4),clamp(ball.pos.z,-3,3),1.6)<0.6)chat(o,dt,['no','plead'],1)}
  else{steer(o,-sd*Math.abs(o.base.x)*0.8,o.base.z,1.5+(o.i%3)*0.3);chat(o,dt,k===2?['order','talk']:k===4?['clap','order']:['no','talk','plead'],2)}}}
function party(mates,sc,dt,T,back){mates.forEach((m,i)=>{const a=back?-0.1-(i%5)*0.735:i*2.4+0.6, // back: a kamera felőli oldal szabad marad
  r=i<5?0.95:2.1,d=steer(m,sc.pos.x+Math.cos(a)*r,sc.pos.z+Math.sin(a)*r,spd(m,true)*(i<5?0.95:0.8));if(d<1.1&&hyp(sc.vel.x,sc.vel.z)<1.5){m.want.set(0,0,0);faceTo(m,sc.pos.x,sc.pos.z);chat(m,dt,i<5?['hug','hug','hi5']:['clap','hi5','clap'],0.4)}else if(d<9&&!(m.acT>0)&&i%2===0)setPose(m,'up',0.25)})}
// Szurkolói vágás a kapu mögötti lelátóról
const fanCam=(x,sd,q)=>{const z=-13+q*1.1;return[V3(sd*(HW+5.6),2.7,z),V3(sd*(HW+11),2.95,z+3.2)]};
function cineGoal(t,sc,done){const sd=goalSide||1,mates=near(act(teams[t]).filter(p=>p!==sc&&p.role!=='GK'),sc.pos.x,sc.pos.z,10),opp=act(teams[1-t]),C0=CELEBS[sc.look&&sc.look.cel>=0?sc.look.cel:Math.floor(Math.random()*CELEBS.length)],to=C0.to;let at=-1;
 const tgt=to==='corner'?[sd*(HW-2),(Math.sign(sc.pos.z)||1)*(HH-2)]:to==='crowd'?[sd*(HW-2),clamp(sc.pos.z*0.5,-15,15)]:to==='camera'?[clamp(sc.pos.x,-HW+8,HW-8),HH-3]:[sc.pos.x+sc.dir.x*3,sc.pos.z+sc.dir.z*3],bad=near(opp.filter(o=>o.role!=='GK'),sd*(HW-8),0,1)[0]||opp[0];
 const upd=(dt,tt,T)=>{const d=steer(sc,tgt[0],tgt[1],spd(sc,true));if(at<0&&(d<2.5||T>4))at=T;
  if(at>=0){sc.want.set(0,0,0);if(T-at<2.4)setPose(sc,C0.k,0.3);else chat(sc,dt,['hug','hi5','clap'],0.3)}else if(C0.slide&&d<7){setPose(sc,C0.k,0.3);sc.want.multiplyScalar(0.55)}else setPose(sc,C0.run||'up',0.3);
  party(mates,sc,dt,T);despair(opp,dt,T,sd);physics(dt)};
 const C={track:tt=>{const a=tt*0.45+sd;return[V3(sc.pos.x+Math.cos(a)*5.5,2,sc.pos.z+Math.sin(a)*5.5),V3(sc.pos.x,1.2,sc.pos.z)]},tele:tt=>[V3(sc.pos.x+tt*0.5,5.5,sc.pos.z+15),V3(sc.pos.x,1.1,sc.pos.z)],
  front:()=>{const l=hyp(sc.vel.x,sc.vel.z),dx=l>1?sc.vel.x/l:-sd,dz=l>1?sc.vel.z/l:0;return[V3(sc.pos.x+dx*5.5,1.7,sc.pos.z+dz*5.5),V3(sc.pos.x,1.2,sc.pos.z)]},
  sad:tt=>[V3(bad.pos.x-sd*3.6+tt*0.3,1.6,bad.pos.z+2.4),V3(bad.pos.x,1.3,bad.pos.z)]},a=['front','tele'].sort(()=>Math.random()-0.5);
 playCine([{dur:2.4,cam:C[a[0]],upd},{dur:1.7,cam:C.sad,upd},{dur:1.4,cam:q=>fanCam(sc.pos.x,sd,q),upd},{dur:2.5,cam:C.track,upd}],done)}
// Középkezdés: visszakocognak a helyükre, a két csatár megbeszéli, a bíró sípol
function cineKick(t,done){const ad=AD[t],A=act(teams[t]).filter(p=>p.role!=='GK').sort((a,b)=>b.base.x*ad-a.base.x*ad),a=A[0],b=A[1]||A[0],r=refs[0];let wh=false;
 const upd=(dt,tt,T)=>{for(const p of players){if(p.out||p===a||p===b)continue;if(steer(p,p.base.x,p.base.z,3.4)<0.8){faceTo(p,0,0);chat(p,dt,['clap','order','talk'],2.6)}}
  for(const[p,z,o]of[[a,-0.55,b],[b,1.5,a]])if(steer(p,-ad*0.75,z,3)<0.6){p.want.set(0,0,0);if(T<4.2){faceTo(p,o.pos.x,o.pos.z);chat(p,dt,['talk','order','nod','talk'],0.7)}else faceTo(p,AD[t]*9,0)}
  if(r){npcWalk(r,ad*1.8,-3.6,dt,0,0);if(T>4&&!wh){wh=true;r.ptT=0.9;whistle(1,0.25)}}npcWalk(refs[1],8,-HH-1,dt,0,0)};
 playCine([{dur:2.4,start:()=>{kickoffPlace();for(const p of players)if(!p.out){const g=p===a||p===b?9:rnd(3,8);p.pos.set(clamp(p.base.x-AD[p.team]*g*0.6,-HW+2,HW-2),0,clamp(p.base.z+rnd(-g,g)*0.6,-HH+2,HH-2));faceTo(p,p.base.x,p.base.z)}a.pos.set(-ad*8,0,-2.2);b.pos.set(-ad*8.6,0,-0.6);if(r)r.pos.set(ad*6,0,-9);ball.pos.set(0,R,0);ball.vel.set(0,0,0);ball.owner=null},upd,cam:tt=>[V3((a.pos.x+b.pos.x)/2+ad*3.2,1.6,3.6-tt*0.2),V3((a.pos.x+b.pos.x)/2,1.25,-1.2)]},
  {dur:2.8,upd,cam:tt=>[V3(ad*(5.2-tt*0.5),1.35+tt*0.08,5.4-tt*0.35),V3(-ad*0.6,1,0.3)]}],done)}
function kickoffPlace(){for(const p of players){p.g.visible=!p.out;if(p.out)continue;p.pose=null;p.spA=p.dvA=p.acT=p.kickT=p.diveT=p.stun=p.fallT=p.slideT=0;p.vel.set(0,0,0);p.want.set(0,0,0);p.b.position.y=0;p.b.rotation.set(0,0,0)}kidsClear();bm.visible=true}
function cineCard(f,red,done){const r=refs[0],dx=f.dir.x,dz=f.dir.z,M=near(act(teams[f.team]).filter(p=>p!==f&&p.role!=='GK'),f.pos.x,f.pos.z,3),O=near(act(teams[1-f.team]).filter(p=>p.role!=='GK'),f.pos.x,f.pos.z,2),cx=f.pos.x,cz=f.pos.z,rx=cx+dx*1.9,rz=cz+dz*1.9;
 const crowdIn=(dt,arg)=>{f.want.set(0,0,0);faceTo(f,r.pos.x,r.pos.z);M.forEach((m,i)=>{const s=i%2?1:-1;if(steer(m,cx+dx*0.7-dz*s*(1.3+i*0.35),cz+dz*0.7+dx*s*(1.3+i*0.35),4)<0.7){m.want.set(0,0,0);faceTo(m,r.pos.x,r.pos.z);chat(m,dt,arg,0.6)}});O.forEach((m,i)=>{if(steer(m,rx+dx*1.6-dz*(i?1.6:-1.6),rz+dz*1.6+dx*(i?1.6:-1.6),3)<0.7){m.want.set(0,0,0);faceTo(m,f.pos.x,f.pos.z);chat(m,dt,['order','clap','talk'],1)}})};
 const side=k=>()=>{const mx=(cx+rx)/2,mz=(cz+rz)/2;return[V3(mx-dz*4.3*k,1.65,mz+dx*4.3*k),V3(mx,1.35,mz)]};
 const sh=[{dur:2.7,start:()=>{r.pos.set(cx+dx*8,0,cz+dz*8);r.vel.set(0,0,0)},upd:(dt,t)=>{npcWalk(r,rx,rz,dt,cx,cz);if(t>1.5&&!(r.poseT>0))setPose(r,'talk',1.1);crowdIn(dt,['plead','no','order']);chat(f,dt,['plead','no','plead'],0.4)},cam:side(1)},
  {dur:2.6,start:()=>{cardM.material.color.setHex(red?0xff2a2a:0xffd400);cardM.visible=true;whistle(1,0.2)},upd:(dt,t)=>{npcWalk(r,rx,rz,dt,cx,cz);setPose(r,'card',0.3);crowdIn(dt,['plead','no']);if(t>0.5)setPose(f,red?'head':(f.i%2?'down':'head'),0.3)},cam:t=>[V3(cx-dx*(2.7-t*0.15)-dz*0.8,1.85,cz-dz*(2.7-t*0.15)+dx*0.8),V3(rx,1.6,rz)]}];
 if(red)sh.push({dur:3,upd:dt=>{cardM.visible=false;toTunnel(f);setPose(f,'down',0.3);for(const m of M){m.want.set(0,0,0);chat(m,dt,['plead','clap','no'],0.8)}npcWalk(r,rx,rz,dt,cx,cz)},cam:()=>[V3(f.pos.x+2,1.9,f.pos.z+5.5),V3(f.pos.x,1.2,f.pos.z)]});
 playCine(sh,()=>{cardM.visible=false;done&&done()})}
function cineSub(np,outNum){const c=coaches[np.team],m=near(act(teams[np.team]).filter(p=>p!==np&&p.role!=='GK'),0,-HH+8,1)[0];
 playCine([{dur:2.5,start:()=>{np.pos.set(1,0,-(HH+1));np.vel.set(0,0,0);np.pose=null;np.dir.set(0,0,1);if(c){c.pos.set(2.3,0,-(HH+1.6));setPose(c,'talk',2.5);c.talkT=2.5}const g=b4C.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,72);g.font='bold 38px system-ui';g.textAlign='center';g.fillStyle='#ff3a3a';g.fillText(outNum,34,50);g.fillStyle='#3ad16b';g.fillText(np.num,94,50);board4.material.map.needsUpdate=true;board4.visible=true;setPose(fo4,'card',2.6)},
  upd:(dt,t)=>{np.want.set(0,0,0);if(c){c.g.rotation.y=-Math.PI/2;if(t<1.7)faceTo(np,c.pos.x,c.pos.z);else np.dir.set(0,0,1)}chat(np,dt,['nod','clap','nod'],0.5)},cam:t=>[V3(-2.6+t*0.35,1.7,-(HH-3.2)),V3(1.2,1.35,-(HH+1.1))]},
  {dur:2.7,upd:(dt,t)=>{board4.visible=t<1.2;if(m){const d=steer(m,np.pos.x+0.8,np.pos.z+1.1,4.5);if(d<1.4){faceTo(m,np.pos.x,np.pos.z);chat(m,dt,['hi5','clap'],0.3)}}steer(np,np.base.x*0.4,Math.min(-HH+16,np.base.z),t<1?2.4:4.5);chat(np,dt,['clap','hi5'],0.6)},cam:t=>[V3(np.pos.x+3.2,1.6,np.pos.z+4.2),V3(np.pos.x,1.25,np.pos.z)]}],()=>{board4.visible=false;resetExtras()})}
let celPick=null;
const GZ={field:'Pitch',flag:'Corner flag',crowd:'In front of fans',camera:'In front of camera'},GN={hold:'Hold',up:'↑ Up',down:'↓ Down',left:'← Left',right:'→ Right'};
const GMAP={field:{tap:'fist',hold:'crossed',up:'jumpspin',down:'slide',left:'cartwheel',right:'robot'},flag:{tap:'dance',hold:'pushup',up:'point',down:'dive',left:'wave',right:'spin'},crowd:{tap:'ear',hold:'shush',up:'chest',down:'phone',left:'wave',right:'plane'},camera:{tap:'heart',hold:'statue',up:'archer',down:'slide',left:'rock',right:'backflip'}};
const CK=k=>CELEBS.findIndex(c=>c.k===k);let celG=null;
function zoneOf(p){const ax=Math.abs(p.pos.x),az=Math.abs(p.pos.z);if(ax>HW-9&&az>HH-9)return'flag';if(ax>HW-10&&az<22)return'crowd';if(p.pos.z>HH-7)return'camera';return'field'}
function cineGoalUser(t,sc,done){const sd=goalSide||1,mates=act(teams[t]).filter(p=>p!==sc&&p.role!=='GK'),opp=act(teams[1-t]),el=$('cel');let cur=null,zn='',cm='run',cmT=0,cz=0,seen=0;const cutTo=(m,T)=>{cm=m;cmT=T;cz=1;if(cine)cine.cut=true};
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
   physics(dt)},cam:tt=>{const x=sc.pos.x,z=sc.pos.z,q=tt-cmT;return cm==='crowd'?fanCam(x,sd,q):cm==='close'?[V3(x+1.1-q*0.25,1.55,z+3.5-q*0.15),V3(x,1.35,z)]:cm==='team'?[V3(x-2.5+q*0.7,1.2,z+5.6),V3(x,1.35,z)]:[V3(x+Math.sin(tt*0.25)*3,2.6,z+8),V3(x,1.2,z)]}}],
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
const WX=['Clear sky, 12 °C','Light breeze, 9 °C','Cloudy, 7 °C','Pleasant evening, 15 °C'];
function matchCard(){return`<h3>${crest(0)}${kits[0].n} – ${kits[1].n}${crest(1).replace('margin-right:6px','margin-left:6px')}</h3>SDG Stadium · Friendly · ${pick(WX)}<br>Overall: ${CLUBS[kits[0].ci].ovr} – ${CLUBS[kits[1].ci].ovr} · Difficulty: ${D.n}`}
function lineup(k){const tm=teams[k];return`<h3>${crest(k)}${kits[k].n} · ${FN[kits[k].form]}</h3><div class="g2">${tm.map(p=>`<span>${p.num} ${p.name} <small>${p.role} ${p.st.ovr}</small></span>`).join('')}</div>`}
function placeBases(){for(const p of players)if(!p.out){p.pos.set(p.base.x,0,p.base.z);p.dir.set(AD[p.team],0,0);p.g.rotation.y=Math.atan2(AD[p.team],0);p.vel.set(0,0,0)}}
function cineIntro(done){if(mascot)setPose(mascot,'up',25);const v=Math.floor(Math.random()*4),sh=[],card=()=>ovl(matchCard());
 if(v===0)sh.push({dur:5,start:card,cam:t=>{const a=-0.5+t*0.5,r=1-t/5;return[V3(Math.cos(a)*(40+12*r),10+12*r,Math.sin(a)*(30+8*r)+14*(1-r)),V3(0,3*r,0)]}});
 else if(v===1)sh.push({dur:5,start:card,cam:t=>{const k=t/5,e=k*k*(3-2*k);return[V3(-75+75*e,48-29*e,65-23*e),V3(0,0,-7*e)]}});
 else if(v===2)sh.push({dur:4.5,start:card,cam:t=>{const k=t/4.5;return[V3(-HW+12,2.5,8-k*16),V3(-HW-30,8+k*6,0)]}});
 else sh.push({dur:4.5,start:card,cam:t=>[V3(70-t*6,30,-20+t*4),V3(0,2,-HH-10)]});
 if(Math.random()<0.75){const cv=Math.floor(Math.random()*3),put=()=>{ovlOff();teams.forEach((tm,t)=>act(tm).forEach((p,i)=>{p.pos.set(t?0.9:-0.9,0,-(HH+9)-i*1.3);p.dir.set(0,0,1);p.g.rotation.y=0;p.vel.set(0,0,0)}));refs.forEach((r,i)=>{r.pos.set(i-1,0,-(HH+7.6));r.g.rotation.y=0});kidsMake();kidsTick()},
  walk=dt=>{teams.forEach((tm,t)=>act(tm).forEach((p,i)=>{if(p.pos.z<-(HH+1.5))steer(p,t?0.9:-0.9,-(HH+1),1.9);else steer(p,(t?1:-1)*(1.5+i*1.35),-3,1.9)}));refs.forEach((r,i)=>moveRef(r,i-1,r.pos.z<-(HH+1.5)?-(HH+1):-1,dt,[0,0]));kidsTick();const z0=teams[0][0].pos.z;crowd(0.06+0.3*clamp(1-(-z0-HH)/20,0,1))};
  if(Math.random()<0.45)sh.push(roomShot(Math.random()<0.7?0:1,false));
  if(cv!==2)sh.push({dur:3.4,noMove:true,upd:dt=>{kidsTick();for(const p of players)chat(p,dt,['talk','nod','clap','no'],1.6)},start:()=>{ovlOff();put()},cam:t=>[V3(1.9,1.6,-(HH+9.5)-t*0.4),V3(-0.3,1.4,-(HH+19))]});
  sh.push({dur:6,shake:1,start:cv===2?put:null,upd:walk,cam:cv===1?t=>[V3(0.2,1.75,-(HH+20)+t*2.7),V3(0,1.4,-(HH+10)+t*2.7)]:t=>[V3(6-t*0.6,1.8,-(HH-13)+t),V3(0,1.3,-(HH+4)+t*2.5)]},
  {dur:2.5,noMove:true,start:()=>teams.forEach((tm,t)=>act(tm).forEach((p,i)=>{p.pos.set((t?1:-1)*(1.5+i*1.35),0,-3);p.g.rotation.y=0;p.dir.set(0,0,1)})),cam:t=>{const x=-15+t*12;return[V3(x,1.7,4),V3(x,1.4,-3)]},upd:dt=>{kidsTick();for(const p of players)chat(p,dt,['nod','clap','talk'],2.2)}});sh.push(shakeShot())}
 sh.push({dur:3,upd:dt=>{for(const p of players)chat(p,dt,['clap','order','talk'],1.5)},start:()=>{placeBases();ovl(lineup(0))},cam:t=>[V3(-30+t*3,16,22),V3(-25+t*3,0,-2)]},{dur:3,upd:dt=>{for(const p of players)chat(p,dt,['clap','order','talk'],1.5)},start:()=>ovl(lineup(1)),cam:t=>[V3(30-t*3,16,22),V3(25-t*3,0,-2)]});
 if(Math.random()<0.5)sh.push({dur:5,noMove:true,upd:(dt,t)=>{const a=capOf(0),b=capOf(1),r=refs[0];if(t<3.6){chat(a,dt,['talk','nod','talk'],0.6);chat(b,dt,['nod','talk','no'],0.7);if(!(r.poseT>0))setPose(r,pick(['talk','talk','aim']),1.2)}else{setPose(a,'shake',0.3);setPose(b,'shake',0.3)}},start:()=>{ovl(`<h3>Captains</h3>${crest(0)}${capOf(0).name} · ${crest(1)}${capOf(1).name} · Referee: ${pick(SUR)}`);refs[0].pos.set(0,0,0.6);refs[0].g.rotation.y=Math.PI;[capOf(0),capOf(1)].forEach((c,k)=>{c.pos.set(k?0.62:-0.62,0,0);c.g.rotation.y=k?-Math.PI/2:Math.PI/2})},cam:t=>[V3(Math.sin(t*0.3)*3,1.6,4.2),V3(0,1.4,0)]});
 playCine(sh,()=>{ovlOff();kidsClear();done()})}
function motmPick(){const w=score[0]===score[1]?-1:score[0]>score[1]?0:1;let b=null,bs=-1;for(const p of players){if(p.out)continue;const v=(p.goals||0)*3+(p.team===w?1:0)+(p.tkl||0)*0.3+(p.ps||0)*0.05+p.st.ovr/100+Math.random()*0.2;if(v>bs){bs=v;b=p}}return b}
function statsHtml(){const pt=poss[0]+poss[1]||1,row=(l,a,b,f)=>{const t=a+b||1;return`<div class="sr"><b>${f?f(a):a}</b><span>${l}<i style="--a:${hex(kits[0].c)};--b:${hex(kits[1].c)};--p:${Math.round(a/t*100)}%"></i></span><b>${f?f(b):b}</b></div>`};
 return`<h3>${crest(0)}${score[0]} – ${score[1]}${crest(1).replace('margin-right:6px','margin-left:6px')}</h3>`+row('Possession',poss[0]/pt*100,poss[1]/pt*100,x=>Math.round(x)+'%')+row('Shots',shots[0],shots[1])+row('Passes',ST.pass[0],ST.pass[1])+row('Tackles',ST.tkl[0],ST.tkl[1])+row('Corners',ST.cor[0],ST.cor[1])+row('Fouls',ST.foul[0],ST.foul[1])+row('Cards',ST.card[0],ST.card[1])}
function cineOutro(done){const w=score[0]===score[1]?-1:score[0]>score[1]?0:1,m=motmPick(),v=Math.floor(Math.random()*3),W=w<0?[]:act(teams[w]),sh=[];
 sh.push({dur:3.5,start:()=>ovl(`<h3>FULL TIME</h3>${crest(0)}${kits[0].n} <b style="font-size:22px">${score[0]} – ${score[1]}</b> ${kits[1].n}${crest(1).replace('margin-right:6px','margin-left:6px')}<br>${scorers.join(' · ')||'Goalless draw'}`),
  upd:()=>{for(const p of players)if(!p.out){p.want.set(0,0,0);if(w>=0)setPose(p,p.team===w?'up':'down',0.3)}},cam:t=>[V3(0,22-t,40),V3(0,0,-6)]});
 if(v===0||w<0)sh.push({dur:3.5,start:ovlOff,upd:()=>teams[0].forEach((p,i)=>{const o=teams[1][i];if(p.out||o.out)return;const mx=(p.pos.x+o.pos.x)/2,mz=(p.pos.z+o.pos.z)/2;steer(p,mx-0.5,mz,2.2);steer(o,mx+0.5,mz,2.2)}),cam:t=>[V3(-10+t*4,4,14),V3(0,1,0)]});
 else if(v===1)sh.push({dur:3.5,start:ovlOff,upd:()=>W.forEach((p,i)=>{steer(p,-HW+6,-20+i*3.5,2.6);setPose(p,'plane',0.3)}),cam:t=>[V3(-HW+20,5,12),V3(-HW+5,1.5,-5)]});
 else sh.push({dur:3.5,start:ovlOff,upd:()=>W.forEach((p,i)=>{steer(p,Math.cos(i)*1.6,Math.sin(i)*1.6,3);setPose(p,'up',0.3)}),cam:t=>[V3(Math.cos(t*0.6)*12,9,Math.sin(t*0.6)*12),V3(0,1,0)]});
 sh.push({dur:3.2,start:()=>{ovl(`<h3>PLAYER OF THE MATCH</h3>${crest(m.team)}#${m.num} ${m.name} · ${m.st.ovr} · ${m.goals||0} goals · ${m.tkl||0} tackles · ${m.ps||0} passes`);setPose(m,pick(['up','fist','plane']),3.2)},upd:()=>{m.want.set(0,0,0)},cam:t=>{const a=t*0.7;return[V3(m.pos.x+Math.cos(a)*4,1.8,m.pos.z+Math.sin(a)*4),V3(m.pos.x,1.4,m.pos.z)]}},
  pressShot(m,w),{dur:4,start:()=>ovl(statsHtml()),cam:t=>[V3(Math.cos(t*0.15)*70,40,Math.sin(t*0.15)*55),V3(0,0,0)]});
 playCine(sh,()=>{ovlOff();done()})}
function hud(){const c=Math.min(90,clock),t=String(Math.floor(c)).padStart(2,'0')+':'+String(Math.floor(c%1*60)).padStart(2,'0');if(hud.t===t+score)return;hud.t=t+score;$('hs').textContent=score[0];$('as').textContent=score[1];$('tm').textContent=t}
