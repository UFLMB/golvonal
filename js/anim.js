// PITCH11 – Mozgásanimáció, érzelmek, személyzet, haladás a pályán
// ---- Mozgásanimáció (csak látvány) ----
const mix=(o,k,v,f)=>{o[k]+=(v-o[k])*f};
// Futólépés: ph = lépésfázis, s = sebesség. Csípő: + hátra, - előre; térd: + hajlít
const stride=s=>1.1+0.38*s;
// Lépésciklus valódi futásmérések alapján: járás, futás, sprint csípő- és térdszöge (fok), talajfogástól talajfogásig; d: a talajon töltött rész
const GAIT=[[1.4,0.62,[27,24,16,7,-2,-10,-8,10,24,29],[5,15,17,10,6,13,36,61,50,16]],[4,0.35,[36,31,18,2,-19,-18,2,25,40,42],[14,33,40,30,15,44,84,96,68,28]],[8.5,0.24,[37,20,-4,-25,-24,2,37,62,66,52],[22,35,31,18,42,92,122,110,68,30]]].map(([v,d,H,K])=>{const N=128,cr=(a,u)=>{const x=(u%1)*10,i=Math.floor(x),t=x-i,q=j=>a[(i+j+10)%10],A=q(-1),B=q(0),C=q(1),D=q(2);return(0.5*(2*B+(C-A)*t+(2*A-5*B+4*C-D)*t*t+(3*B-A-3*C+D)*t*t*t))*Math.PI/180},h=[],k=[],y=[],dep=u=>{const a=cr(H,u),b=cr(K,u);return 0.45*Math.cos(a)+0.48*Math.cos(a-b)-0.93};
 for(let i=0;i<=N;i++){const u=i/N;h.push(-cr(H,u));k.push(cr(K,u));const w=u%0.5;let q;if(d>=0.5)q=Math.max(dep(w),dep(w+0.5));else if(w<=d)q=dep(w);else{const e=(w-d)/(0.5-d);q=dep(d)+(dep(0)-dep(d))*e*e*(3-2*e)+4*e*(1-e)*0.018}y.push(q)}
 for(let z=0;z<4;z++){const c=y.slice();for(let i=0;i<N;i++)y[i]=(c[(i+N-1)%N]+2*c[i]+c[(i+1)%N])/4;y[N]=y[0]}return{h,k,y}});
const gaR=(a,u)=>{const x=u*128,i=Math.floor(x);return a[i]+(a[i+1]-a[i])*(x-i)};
function gait(ph,s){const r=Math.min(1,s/8.5),m=Math.min(1,s/1.2),mm=m*m*(3-2*m),x=clamp(s<4?(s-1.4)/2.6:1+(s-4)/4.5,0,2),i=x<1?0:1,t=x-i,w=t*t*(3-2*t),A=GAIT[i],B=GAIT[i+1],u0=((ph/(Math.PI*2)+0.13)%1+1)%1,u1=(u0+0.5)%1,q=(k,u)=>gaR(A[k],u)*(1-w)+gaR(B[k],u)*w;
 return{h:[q('h',u0)*mm,q('h',u1)*mm],k:[0.1*(1-mm)+q('k',u0)*mm,0.1*(1-mm)+q('k',u1)*mm],arm:(0.35+0.65*r)*m*Math.sin(ph),el:-(0.2+1.25*Math.min(1,s/4.5)),y:q('y',u0)*mm}}
// ==== Mindenki él: érzelmek, személyzet, folyamatos apró mozgás ====
// Esemény -> ki mit érez: gól, helyzet, védés, szabálytalanság, lap
function emo(ev,team,x=ball.pos.x,z=ball.pos.z){sndEv(ev,team);const A=act(teams[team]||[]),B=act(teams[1-team]||[]),some=(L,n,k,r=26)=>{let c=0;for(const p of near(L,x,z,L.length)){if(c>=n)break;if(p===ball.owner||(p===user&&state==='play')||p.acT>0||p.poseT>0||hyp(p.pos.x-x,p.pos.z-z)>r)continue;act1(p,pick(k),rnd(0.9,1.6));if(!k.includes('clap'))p.talkT=1;c++}};
 if(ev==='miss'){some(A,3,['headh','clap','clap','no']);some(B,3,['order','clap','order']);crowdOoh[team]=1;crowdOoh[2]=0.8;coachDo(team,['head','calm','talk']);coachDo(1-team,['claps','aim'])}
 else if(ev==='save'){some(A,2,['headh','clap']);some(B,3,['clap','clap','order']);crowdOoh[team]=1;crowdOoh[2]=0.7;crowdClap=0.6;coachDo(team,['head','claps']);coachDo(1-team,['claps','fist'])}
 else if(ev==='foul'){some(A,3,['plead','plead','no'],18);some(B,2,['no','plead'],14);crowdOoh[team]=0.7;coachDo(team,['armsout','talk']);coachDo(1-team,['calm','claps'])}
 else if(ev==='goal'){crowdSad[1-team]=1;coachDo(team,['up','fist'],3);coachDo(1-team,['head','hips'],3)}
 else if(ev==='win'){some(A,2,['clap','order'],16);crowdClap=Math.max(crowdClap,0.4)}}
function coachDo(k,L,t=1.8){const c=coaches[k];if(c&&!(c.busy>0)){if(L.includes('talk')||L.includes('aim')||L.includes('armsout')||L.includes('fist'))shout(k);setPose(c,pick(L),t);c.gT=t+rnd(0.3,1);if(L.includes('talk')||L.includes('aim')||L.includes('armsout'))c.talkT=t}}
const CALM=['crossed','hips','talk','aim','claps','watch','hips','calm','crossed'],HOT=['talk','aim','armsout','talk','claps','calm','aim'];
// Edzők, bírók, kabala, negyedik bíró, fotósok: ha épp semmi sem mozgatja őket, a saját dolgukat csinálják
function staffTick(dt,T){const calm=state==='play'||state==='set'||state==='after'||state==='replay'||state==='cine';if(!calm)return;
 coaches.forEach((c,k)=>{if(!c)return;const atPitch=Math.abs(c.pos.z+HH+1.2)<1.1&&Math.abs(c.pos.x)<13,moved=c.lx!==undefined&&hyp(c.pos.x-c.lx,c.pos.z-c.lz)>0.004&&!c.walk;if(moved)c.busy=0.6;else if(c.busy>0)c.busy-=dt;
  if(!(c.busy>0)){const d=score[k]-score[1-k],hot=clock>70&&d<=0||Math.abs(ball.pos.x)>HW-24;if((c.gT=(c.gT??rnd(0,2))-dt)<0){c.gT=rnd(1.6,3.6);if(!(c.poseT>0)){const g=pick(hot?HOT:CALM);setPose(c,g,rnd(1.4,3));if(g==='talk'||g==='aim'||g==='armsout'){c.talkT=1.6;shout(k)}}if(Math.random()<0.6)c.tx=(k?7.5:-7.5)+rnd(-2.6,2.6)}
   if(atPitch&&state!=='replay'){c.walk=true;npcWalk(c,c.tx??c.pos.x,-(HH+1.2),dt,ball.pos.x,ball.pos.z)}}c.walk=false;c.lx=c.pos.x;c.lz=c.pos.z});
 refs.forEach((r,i)=>{const s=r.vel?hyp(r.vel.x,r.vel.z):0,mv=r.lx!==undefined&&hyp(r.pos.x-r.lx,r.pos.z-r.lz)>0.01;r.lx=r.pos.x;r.lz=r.pos.z;if(!mv&&r.vel&&state==='cine')r.vel.multiplyScalar(0.7);if(state==='cine'&&!mv&&Math.abs(r.pos.z)<HH+4&&cine&&!cine.shots[cine.i].noMove)npcWalk(r,r.pos.x,r.pos.z,dt,ball.pos.x,ball.pos.z);if(state!=='cine'||mv||r.poseT>0||sigOn(r))return;if((r.gT=(r.gT??rnd(0,3))-dt)<0){r.gT=rnd(2.5,5.5);setPose(r,pick(i?['hips','watch','talk','calm']:['watch','hips','note','calm','talk']),rnd(1,2.2))}});
 if(fo4&&!(fo4.poseT>0)&&(fo4.gT=(fo4.gT??1)-dt)<0){fo4.gT=rnd(0.4,2);setPose(fo4,pick(['note','watch','hips','talk','note','crossed']),rnd(1.5,3.5))}
 if(mascot&&!(mascot.poseT>0)&&(mascot.gT=(mascot.gT??0.5)-dt)<0){mascot.gT=rnd(0.2,1);setPose(mascot,exc[0]>0.2?pick(['up','jumpspin','dance']):pick(['dance','wave','claps','heart','robot','dance','chest']),rnd(2,4))}
 for(const p of photogs){const g=p.g,dx=ball.pos.x-g.position.x,dz=ball.pos.z-g.position.z;let d=Math.atan2(dx,dz)-g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));g.rotation.y+=d*Math.min(1,dt*3);p.h.rotation.x=-0.05+0.1*Math.sin(T*0.9+p.f)+(Math.sin(T*0.31+p.f*3)>0.75?0.5:0);p.h.position.y=0.86+0.02*Math.sin(T*1.7+p.f);g.position.y=0.015*Math.sin(T*1.3+p.f)}}
// Ha egy játékos áll és épp nincs dolga: beszél, int, igazgatja magát, nyújt, a helyén topog
function restless(p,dt){if(p.out)return;const s=hyp(p.vel.x,p.vel.z);if(s>0.35||p.acT>0||p.poseT>0||p.stun>0.1||p.dvA>0||p.spA>0||p.thr||p.fallT>0){p.rsT=rnd(0.3,1.6);return}if((p.rsT=(p.rsT??Math.random())-dt)>0)return;p.rsT=rnd(0.9,2.6);
 const d=score[p.team]-score[1-p.team],late=clock>75,own=(ball.owner?ball.owner.team:ball.lastTouch)===p.team;const L=p.role==='GK'?['order','clap','stretch','order','jog']:state==='cine'?(d<0?['no','talk','order','headh','socks']:['clap','talk','nod','stretch','hi5']):own?['order','call','talk','jog','clap']:state==='play'&&hyp(p.pos.x-ball.pos.x,p.pos.z-ball.pos.z)<45?['order','talk','jog','clap',late&&d<0?'plead':'call']:['order','talk','jog','socks','clap',late&&d<0?'plead':'stretch'];let k=pick(L);if(k==='hi5'&&!mateBy(p,1.9))k='nod';act1(p,k,k==='socks'?1.5:k==='stretch'?1.8:rnd(0.9,1.5));if(k==='talk'||k==='order'||k==='no')p.talkT=1.2}
// Pontrúgásnál senki sem áll szoborként: egy-két lépést helyezkedik
function shuffle(p,dt){if(p.role==='GK'&&(setType==='pen'||setType==='gk'))return;const wall=setType==='fk'&&setTaker&&p.team!==setTaker.team&&hyp(p.pos.x-setBall.x,p.pos.z-setBall.z)<11;if(wall){restless(p,dt);return}
 if(!p.shX||p.shS!==setBall){p.shS=setBall;p.shX=[p.pos.x,p.pos.z];p.sh=null;p.shW=rnd(0.1,1.5)}if((p.shW-=dt)<0){p.shW=rnd(0.8,2.4);const r=setType==='corner'&&Math.abs(p.pos.x)>HW-18?1:0.8,a=Math.random()*6.28;p.sh=[p.shX[0]+Math.cos(a)*r*Math.random(),p.shX[1]+Math.sin(a)*r*Math.random()]}
 if(p.sh&&Math.abs(p.sh[0])<HW-0.3){const x=p.sh[0]-p.pos.x,z=p.sh[1]-p.pos.z,l=hyp(x,z);if(l>0.12){const v=setType==='corner'?2.1:1.3;p.want.set(x/l*Math.min(v,l*3),0,z/l*Math.min(v,l*3))}else p.sh=null}restless(p,dt)}
// Lélegzés, testsúly, tekintet: a kész pózra kerül rá, és a következő képkocka előtt lekerül
const lifeL=[];
function lifeOn(dt,T){lifeL.length=0;const f=(h,i,sta)=>{const b=h.b;if(!b)return;const mv=h.vel?hyp(h.vel.x,h.vel.z):0,k=1-clamp(mv/2,0,1),q=i*1.7,br=Math.sin(T*(1.9+(100-sta)*0.045)+q)*(0.012+(100-sta)*0.0004),sw=Math.sin(T*0.83+q)*0.6+Math.sin(T*0.37+q*2)*0.4,o={b,x:br,z:sw*0.028*k,y:br*0.35,h:null,a:0};if(!(k>0)&&!(sta<70))return;
  b.rotation.x+=o.x;b.rotation.z+=o.z;b.position.y+=o.y;if(h.legs&&k>0.5&&!(h.pose==='sit')){o.l=h.legs;h.legs[0].rotation.z-=o.z;h.legs[1].rotation.z-=o.z}if(h.arms){o.r=h.arms;o.a=br*1.6;h.arms[0].rotation.z-=o.a;h.arms[1].rotation.z+=o.a;o.ax=sw*0.05*k;h.arms[0].rotation.x+=o.ax;h.arms[1].rotation.x-=o.ax}
  if(h.head&&k>0.3){o.h=h.head;o.hy=(Math.sin(T*0.61+q*3)*0.18+(Math.sin(T*0.23+q*5)>0.6?0.35:0)*Math.sin(q*9))*k;o.hx=0.05*Math.sin(T*0.9+q)*k;h.head.rotation.y+=o.hy;h.head.rotation.x+=o.hx}lifeL.push(o)};
 let i=0;for(const p of players)if(!p.out&&p.g.visible)f(p,i++,p.sta??90);for(const r of refs)f(r,i++,85);for(const x of extras)f(x,i++,90);for(const k of kids)f({b:k.R.b,legs:null,arms:k.R.arms,head:k.R.head},i++,90)}
// Talajfogás: aki közelről látszik, annak a legalsó pontja (talp, térd, csípő, váll, fej, kéz) nem süllyed a fűbe; földön fekvő, térdelő test pontosan ráfekszik
const gndL=[],LOWP=new Set(['grass','slide','down','meditate','dive','pushup']);
function groundOn(){gndL.length=0;for(const p of players)if(p.b){const d=p.b.userData.det;if(d)d.low=state==='replay'?0:p.dvA>0?ez((p.dvA-(p.dvH<0.7?0.32:0.52))/0.2):p.slW>0.02?p.slW:+(p.fallT>0||(p.spA>0&&p.spK==='block')||(p.poseT>0&&LOWP.has(p.pose)))}
 for(const d of DETS){if(!d.on||!d.m||!d.m.visible||!d.b.parent)continue;const g=d.b.parent,k=d.body.L.h/1.8,r=d.rig;g.updateMatrixWorld(true);if(Math.abs(g.matrixWorld.elements[13])>0.2)continue;let lo=9,hn=9;const P=(o,x,y,z,s)=>{const e=o.matrixWorld.elements;return(e[1]*x+e[5]*y+e[9]*z)*k+e[13]-s*k},q=v=>{if(v<lo)lo=v};
  for(const i of[0,1]){const n=r.knees[i],s=i?1:-1;{const t=r.feet[i];q(P(t,0,-0.055,-0.06,0.015));q(P(t,0,-0.055,0.17,0.015))}q(P(n,0,0,0.01,0.055));q(P(d.b,s*0.1,0.95,-0.09,0.03));q(P(d.b,s*0.1,0.95,0.08,0.03));q(P(d.b,s*0.2,1.44,0,0.075));q(P(d.b,s*0.155,0.93,0,0.035));q(P(d.b,s*0.09,1.32,0.115,0.02));q(P(n,s*0.05,-0.45,0.03,0.03));q(P(r.elbows[i],0,0,0,0.04));hn=Math.min(hn,P(r.elbows[i],0,-0.37,0,0.02))}
  q(P(r.head,0,0,0,0.115));const y=lo<-0.012?-lo-0.006:d.low&&lo>0.012?-Math.min(lo,0.3)*d.low:0,h=hn+y<0?Math.min(0.3,-hn-y):0;if(y+h){d.b.position.y+=y+h;gndL.push(d.b,y+h)}}
 // távoli (egyszerű) alakok: aki leguggol, letérdel vagy előrehajol, az sem süllyedhet a fűbe
 for(const p of players){const b=p.b;if(p.out||!b||!p.knees||!p.g.visible||p.g.position.y>0.2||b.position.y>-0.07&&Math.abs(b.rotation.x)<0.55&&Math.abs(b.rotation.z)<0.55)continue;const d=b.userData.det;if(d&&d.on&&d.m&&d.m.visible)continue;p.g.updateMatrixWorld(true);const h=(p.h||1.8)/1.8;let lo=9;const q=(o,x,y,r)=>{const e=o.matrixWorld.elements,v=e[1]*x+e[5]*y+e[13]-r;if(v<lo)lo=v};
  for(let i=0;i<2;i++){q(p.knees[i],0,0,0.05);q(p.knees[i],0,-0.45*h,0.03);q(b,i?0.1:-0.1,0.95*h,0.05);q(b,i?0.2:-0.2,1.44*h,0.07)}if(lo<-0.03){b.position.y-=lo+0.02;gndL.push(b,-lo-0.02)}}}
function groundOff(){for(let i=0;i<gndL.length;i+=2)gndL[i].position.y-=gndL[i+1];gndL.length=0}
function lifeOff(){groundOff();fluidOff();for(const o of lifeL){o.b.rotation.x-=o.x;o.b.rotation.z-=o.z;o.b.position.y-=o.y;if(o.l){o.l[0].rotation.z+=o.z;o.l[1].rotation.z+=o.z}if(o.r){o.r[0].rotation.z+=o.a;o.r[1].rotation.z-=o.a;o.r[0].rotation.x-=o.ax;o.r[1].rotation.x+=o.ax}if(o.h){o.h.rotation.y-=o.hy;o.h.rotation.x-=o.hx}}lifeL.length=0}
function gestures(p,dt){if(p.pleadT>0&&state!=='play'){p.pleadT=0;act1(p,'plead',1.5)}
 if((p.callT-=dt)>0)return;p.callT=3+Math.random()*5;const o=ball.owner;if(p.acT>0||p.stun>0||p===user&&!autoNow||state==='set'&&setTaker===p)return;
 if(p.role==='GK'){if((!o||o!==p)&&hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z)>30&&Math.random()<0.6)act1(p,'order',1.4);return}
 if(o&&o!==p&&o.team===p.team&&state==='play'){const d=hyp(o.pos.x-p.pos.x,o.pos.z-p.pos.z);if(d>7&&d<28&&nearestOpp(p).d>3.5&&Math.random()<0.55)act1(p,'call',1.1)}}
function animate(p,dt){gestures(p,dt);const s=hyp(p.vel.x,p.vel.z),L=p.legs,K=p.knees,A=p.arms,E=p.elbows,b=p.b,dx=p.dir.x,dz=p.dir.z,fw=s>0.3?(p.vel.x*dx+p.vel.z*dz)/s:1,sd=s>0.3?(p.vel.x*dz-p.vel.z*dx)/s:0;
 p.ph+=(fw<-0.3?-1:1)*Math.PI*2/stride(s)*s*dt;const g=gait(p.ph,s),ca=Math.max(0.35,Math.abs(fw)),T=performance.now()/1000+p.i;
 // alap: futás vagy álló testtartás
 let h0=g.h[0]*ca,h1=g.h[1]*ca,k0=g.k[0],k1=g.k[1],z0=0,z1=0,y0=0,y1=0,a0=-g.arm,a1=g.arm,e0=g.el+g.arm*0.3,e1=g.el-g.arm*0.3,w0=-0.15,w1=0.15,by=g.y,lean=0.04+0.17*Math.min(1,s/9),f=1-Math.exp(-dt*48),bf=1-Math.exp(-dt*9);
 if(Math.abs(sd)>0.4){const q=Math.sin(p.ph)*0.38*Math.abs(sd)*Math.min(1,s/2);z0=-q*Math.sign(sd);z1=q*Math.sign(sd)} // oldalazás
 if(s<0.4){a0=Math.sin(T*1.7)*0.04;a1=-a0;const q=Math.sin(T*0.6)*0.03;h0-=q;h1+=q}
 const ax=(p.vel.x-(p.lvx||0))/Math.max(dt,1e-3),az=(p.vel.z-(p.lvz||0))/Math.max(dt,1e-3);p.lvx=p.vel.x;p.lvz=p.vel.z;
 const cx=inSpring(p,'inF',clamp((ax*dx+az*dz)*0.03,-0.3,0.27),dt),cz=inSpring(p,'inS',clamp((ax*dz-az*dx)*0.045,-0.42,0.42),dt);lean+=cx;let roll=-cz+(p.duel||0),rf=1-Math.exp(-dt*16);p.inX=ax;p.inZ=az;p.duel=(p.duel||0)*Math.exp(-dt*5);
 const hands=ball.owner===p&&inHands(p),near=hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z);
 if(hands){a0=a1=-0.5;e0=e1=-0.95;w0=0.2;w1=-0.2}
 else if((p.role==='GK'&&near<32&&s<2.5&&!(p.diveT>0))||p.jock){const q=p.role==='GK'?1:0.8;h0-=0.72*q;h1-=0.72*q;k0+=0.95*q;k1+=0.95*q;z0-=0.16;z1+=0.16;by-=0.1*q;lean+=0.08*q;a0=a1=-0.45;e0=e1=-0.8;w0=-0.5;w1=0.5} // készenléti állás
 // lendítés: SHOOT nyomva tartásánál hátrahúzza a lábát
 const R1=p.foot!==0,o=R1?1:-1;let leg=null;
 if(p===user&&btn.b2&&charge>0&&ball.owner===p){const q=Math.min(1,charge*1.6);leg={h:0.65*q,k:1.25*q,sup:-0.15,sk:0.25*q,ln:0.06,y:0};a0=R1?-0.7*q:0.7*q;a1=-a0;w0=-0.15-0.6*q;w1=0.15+0.6*q}
 if(p.kickT>0){p.kickT-=dt;const D=p.kD||0.3,t=clamp(1-p.kickT/D,0,1),st=p.kK||'pass',P={pass:[-0.75,0.15,0.02,0.7,0.2],shot:[-1.65,0.12,-0.1,0,0.75],lob:[-1.35,0.05,-0.28,0.25,0.7],curl:[-1.25,0.2,-0.12,0.65,0.75]}[st],u=t<0.3?t/0.3:1-Math.pow((t-0.3)/0.7,1.5);
  leg={h:t<0.3?0.25+(P[0]-0.25)*u:P[0]*u,k:t<0.3?0.9*(1-u)+P[1]*u:P[1]+0.5*(1-u)*(t>0.6?1:0),sup:0.12*u,sk:0.22,ln:P[2]*u,y:P[3]*u,z:st==='curl'?-0.35*u:0};
  if(st==='shot')by+=0.1*Math.sin(Math.min(1,t*1.4)*Math.PI);const q=P[4]*u;if(R1){a0=-0.9*q;a1=0.7*q}else{a1=-0.9*q;a0=0.7*q}w0=-0.2-0.7*q;w1=0.2+0.7*q;e0=e1=-0.35;f=1-Math.exp(-dt*55);p.kickT<=0&&(p.kK=null)}
 // cselek és szerelés
 if(p.trT>0){p.trT-=dt;const D=p.trD,t=clamp(1-p.trT/D,0,1),q=Math.sin(t*Math.PI);w0=-0.7*q-0.15;w1=0.7*q+0.15;
  if(p.trK==='s')leg={h:-0.35*q,k:0.35*q,sup:0.05,sk:0.42,ln:0.1,y:0}; // átlépős: feintPose
  else if(p.trK==='u')leg={h:-0.6*q,k:0.7*q,sup:0.25*q,sk:0.35,ln:0.08,y:0};
  else if(p.trK==='l')leg={h:-0.2*q,k:0.5*q,sup:0,sk:0.4,ln:0.06,y:0};
  else if(p.trK==='r')leg={h:0.1*q,k:0.6*q,sup:0.1*q,sk:0.5*q,ln:0.1*q,y:0}
  else leg={h:-0.7*q,k:0.3*q,sup:0.25*q,sk:0.6*q,ln:0.1,y:0}; // szerelés: blockPose
  f=1-Math.exp(-dt*45)}
 // ---- Helyzetfüggő mozdulatok ----
 let r0=hands?0.36:0,r1=-r0,hx=0,hy=0,bz=0;p.idT=s<0.35&&!(p.acT>0)&&!p.pose&&!(p.pxT>0)?(p.idT||0)+dt:0;const along=ax*dx+az*dz,set=state==='set'||state==='cine',free=!hands&&!(p.acT>0)&&!(p.trT>0)&&!(p.kickT>0)&&!(p.stun>0.1)&&!(p.diveT>0)&&!(p.jumpT>0)&&!(p.slideT>0)&&!(p.shT>0);
 if(free&&s>2.5&&along<-5){const q=Math.min(1,(-along-5)/4);lean-=0.24*q;h0-=0.3*q;h1-=0.3*q;k0+=0.45*q;k1+=0.45*q;w0-=0.4*q;w1+=0.4*q;by-=0.05*q} // fékezés
 if(free&&ball.owner===p&&s>0.8&&p.role!=='GK'){const n=nearestOpp(p),c=clamp((3.4-n.d)/2,0,1),q=0.6+0.4*c,v=1-0.45*Math.min(1,s/9);y1-=0.2;lean+=0.04+0.05*c;by-=0.02*q;h0-=0.17*q*v;h1-=0.17*q*v;k0+=0.3*q*v;k1+=0.3*q*v;w0=-0.3-0.28*c;w1=0.3+0.28*c;a0*=0.72;a1*=0.72;e0=-0.55+0.35*(1-v)*-1;e1=e0;hx=Math.sin(T*1.25)>0.55&&c<0.6?0.05:0.38;if(c>0.3&&n.p){const o=(n.p.pos.x-p.pos.x)*dz-(n.p.pos.z-p.pos.z)*dx;if(o>0){w1+=0.35*c;e1=-0.25}else{w0-=0.35*c;e0=-0.25}}} // labdavezetés: mély súlypont, karok kitartva, a labdát nézi, néha felnéz; a védő felé kinyújtja a karját
 if(free&&s<0.35&&p.role!=='GK'&&!p.jock){
  const thrower=state==='set'&&setType==='thr'&&setTaker===p,wall=state==='set'&&setType==='fk'&&setTaker&&p.team!==setTaker.team&&near<11.5;
  if(thrower){a0=a1=-2.75;e0=e1=-0.75;w0=0.14;w1=-0.14;lean=-0.1;h0=-0.18;h1=0.2} // bedobás előtt
  else if(state==='set'&&(setType==='fk'||setType==='pen')&&setTaker===p&&p.look&&p.look.fk==='power'){const c=Math.sin(T*1.6)*0.02;z0=-0.36;z1=0.36;a0=a1=0.12+c;w0=-0.42;w1=0.42;e0=e1=-0.18;by-=0.055;lean=-0.05-c;k0=k1=0.05} // jellegzetes, széles terpeszes állás szabadrúgás előtt
  else if(wall){a0=a1=-0.32;e0=e1=-0.45;w0=0.24;w1=-0.24;k0+=0.12;k1+=0.12;lean+=0.05} // sorfal
  else if(p.sta<45&&p.idT>0.8){lean=0.82+Math.sin(T*3.2)*0.03;h0=h1=-1.22;k0=k1=0.72;by+=0.24;bz=-0.62;a0=a1=-0.72;e0=e1=-0.06;w0=0.1;w1=-0.1;hx=-0.25} // kifulladt: térdre támaszkodik
  else if(near<16&&!set){h0-=0.2;h1-=0.2;k0+=0.34;k1+=0.34;by-=0.03+Math.abs(Math.sin(T*4))*0.012;lean+=0.08;a0-=0.3;a1-=0.3;e0=e1=-0.6;w0-=0.12;w1+=0.12} // éber alapállás
  else if(p.idT>1.2){const n=Math.floor(T/5.5+p.i*0.37+p.team*0.5),v=((n*7+p.i*5+p.team*3)%5+5)%5,q=Math.min(1,(p.idT-1.2)*3);
   if(v===0){const u=armIK(p,0,-.185,1,.05,-1,0,-.5),o=armIK(p,1,.185,1,.05,1,0,-.5);a0=u[0]*q;r0=u[1]*q;w0=u[2]*q;e0=u[3]*q;a1=o[0]*q;r1=o[1]*q;w1=o[2]*q;e1=o[3]*q;z0-=0.06*q;z1+=0.06*q} // csípőre tett kéz
   else if(v===1){const j=Math.abs(Math.sin(T*6.5));by+=0.05*j*q;k0+=0.16*(1-j)*q;k1+=0.16*(1-j)*q;h0-=0.08*(1-j)*q;h1-=0.08*(1-j)*q;e0=e1=-0.9*q;a0=Math.sin(T*6.5)*0.15;a1=-a0} // helyben szökdel
   else if(v===2){h1=0.12*q;k1=2.25*q;a1=0.75*q;w1=0.12;e1=-0.1;w0=-0.75*q;lean=0.02} // combnyújtás
   else if(v===3){const b2=Math.sin(T*0.9);roll+=0.05*b2*q;k0+=0.12*Math.max(0,b2)*q;k1+=0.12*Math.max(0,-b2)*q;e0=e1=-0.22} // testsúlyáthelyezés
   else{const b2=Math.sin(T*2.2);a0=a1=-1.35*q;e0=e1=-0.5*q;w0=(-0.45+0.4*b2)*q-0.05;w1=(0.45-0.4*b2)*q+0.05}} // karnyújtás
 }
 if(p.acT>0){if(p.acK==='socks'&&s>1.2||p===ball.owner&&(state==='play'||state==='set')&&TALKS.has(p.acK))p.acT=Math.min(p.acT,0.08);p.acT-=dt;const t=clamp(1-p.acT/p.acD,0,1),q=Math.sin(t*Math.PI),h=t<0.25?t/0.25:t<0.65?1:Math.max(0,1-(t-0.65)/0.35);f=1-Math.exp(-dt*40);
  switch(p.acK){
   case'trap':if(s<2)leg={h:-0.42*q,k:0.3*q,sup:0.05,sk:0.3,ln:0.05,y:0.85*q,z:0.16*q};w0=-0.5*q-0.15;w1=0.5*q+0.15;break; // belsővel átvesz
   case'thigh':leg={h:-1.35*q,k:1.35*q,sup:0.05,sk:0.15,ln:-0.05,y:0};w0=-0.8*q-0.15;w1=0.8*q+0.15;break;
   case'chest':lean=-0.34*h;w0=-1.15*h-0.15;w1=1.15*h+0.15;a0=a1=0.2*h;e0=e1=-0.5;k0+=0.4*h;k1+=0.4*h;h0-=0.3*h;h1-=0.05;break;
   case'throw':a0=a1=t<0.3?-2.9:-2.9+(t-0.3)/0.7*2.3;e0=e1=-0.75*(1-Math.min(1,t*2.5));w0=0.1;w1=-0.1;lean=-0.12+0.42*Math.min(1,t*2.2)*(1-Math.max(0,t-0.6)*2);bf=1-Math.exp(-dt*25);break;
   case'catchH':a0=a1=-2.7*h;e0=e1=-0.35;w0=0.08;w1=-0.08;by+=0.16*q;h1=-0.75*h;k1=1.1*h;break;
   case'catchL':lean=0.62*h;h0=-0.95*h;h1=-0.75*h;k0=1.15*h;k1=1.25*h;by+=0.02*h;a0=a1=-0.75*h;e0=e1=-0.35;w0=0.1;w1=-0.1;break;
   case'headh':(()=>{const u=armIK(p,0,-.1,1.79,.03,-1,.1,.35),v=armIK(p,1,.1,1.79,.03,1,.1,.35);a0=u[0]*h;r0=u[1]*h;w0=u[2]*h;e0=u[3]*h;a1=v[0]*h;r1=v[1]*h;w1=v[2]*h;e1=v[3]*h})();lean=-0.08*h;hx=0.15*h;break; // fejét fogja
   case'stretch':{const u=Math.sin(t*Math.PI*2)*h;a0=-2.7*h;a1=-0.2;e0=-0.35;w0=0.15*h;roll+=0.16*h;w1=0.35*h;lean+=0.05*u;break} // nyújt
   case'socks':lean=1.15*h;h0=-1.75*h;k0=1.05*h;h1=-1.45*h;k1=0.55*h;by+=0.42*h;bz=-0.76*h;a0=a1=-0.55*h;e0=e1=-0.15;w0=0.08;w1=-0.08;hx=-0.2*h;break; // sportszárat igazít
   case'jog':{const u=t*Math.PI*8,A1=Math.sin(u)*h,B1=Math.sin(u+Math.PI)*h;h0=-0.55*Math.max(0,A1);k0=0.95*Math.max(0,A1);h1=-0.55*Math.max(0,B1);k1=0.95*Math.max(0,B1);a0=-0.35+0.35*B1;a1=-0.35+0.35*A1;e0=e1=-1.1;by+=0.035*Math.abs(A1);break} // helyben kocog
   case'fists':a0=-2.2*h-0.45*q;a1=-2.2*h-0.45*q;e0=e1=-0.9*(1-q)-0.1;w0=0.2;w1=-0.2;h0=-1*q;k0=1.35*q;h1=0.12*q;lean=0.12*q;break; // két ököl
   case'sling':{const u=ez(t/0.42),r=ez((t-0.42)/0.26),z=1-ez((t-0.75)/0.25);a1=(-3.75*u+2.95*r)*z;e1=-0.7*u*(1-r);w1=0.12;a0=(-1.45*u*(1-r)+0.5*r)*z;e0=-0.1;lean=(-0.2*u*(1-r)+0.42*r)*z;h0=-0.62*u*z;k0=0.35*u*z;h1=0.38*u*z;k1=0.3*r*z;f=bf=1-Math.exp(-dt*32);break} // felső dobás
   case'bowl':{const u=ez(t/0.36),r=ez((t-0.36)/0.24),z=1-ez((t-0.72)/0.28);a1=(1.05*u-2.3*r)*z;e1=-0.05;w1=0.06;a0=-0.5*u*z;e0=-0.5*u*z;lean=(0.55*u+0.3*r)*z;h0=(-1.05*u)*z;k0=1.2*u*z;h1=0.35*u*z;k1=0.85*u*z;by-=0.2*u*z;f=bf=1-Math.exp(-dt*32);break} // gurítás
   case'fumble':a0=a1=-0.9*h;e0=e1=-0.5;w0=0.25*Math.sin(t*30)*h;w1=-0.25*Math.sin(t*30)*h;lean=0.45*h;h0=-0.5*h;k0=0.7*h;h1=-0.3*h;k1=0.6*h;hx=0.35*h;break;
   case'punch':a0=-2.35*h;a1=-2.5*h;e0=e1=-0.2;w0=0.05;w1=-0.05;by+=0.2*q;h0=-0.6*q;k0=0.9*q;break;
   case'block':leg={h:-0.7*h,k:0.15,sup:0.1,sk:0.45,ln:-0.1,y:0.5*h,z:0.45*h};a0=a1=0.45*h;w0=0.05;w1=-0.05;e0=e1=-0.3;roll+=0.12*h;break; // karok a háta mögött
   case'call':{const R2=p.i%2;if(R2){a1=-2.75*h;w1=0.2;e1=-0.15-0.25*Math.abs(Math.sin(T*7))}else{a0=-2.75*h;w0=-0.2;e0=-0.15-0.25*Math.abs(Math.sin(T*7))}break} // kéri a labdát
   case'order':a1=-1.5*h;w1=(0.35+0.3*Math.sin(T*3))*h;e1=-0.05;break; // kapus irányít
   case'talk':a0=(-0.6-0.4*Math.sin(T*5.2))*h;a1=(-0.6-0.4*Math.sin(T*4.1+1.3))*h;e0=-1.15*h;e1=-1.05*h;w0=-0.22;w1=0.22;hx=0.06*Math.sin(T*6);break;
  case'clap':{const c=Math.abs(Math.sin(T*8.5));a0=a1=-1.15*h;e0=e1=-0.75;w0=(0.42-0.36*c)*h-0.05;w1=-w0;break}
  case'wavehi':a1=-2.5*h;w1=(0.25+0.25*Math.sin(T*9))*h;e1=-0.35;break; // integet
  case'hug':a0=a1=-1.3*h;w0=0.3*h;w1=-0.3*h;e0=e1=-0.55;lean+=0.13*h;by+=0.03*Math.abs(Math.sin(T*7));break;
  case'hi5':a1=-2.55*h;w1=0.12;e1=-0.35;by+=0.05*q;break;
  case'nod':hx=0.22*Math.abs(Math.sin(T*5.5))*h;break;
  case'no':hy=0.45*Math.sin(T*8)*h;a0=a1=-0.35*h;w0=-0.45*h;w1=0.45*h;e0=e1=-0.7;break;
  case'plead':a0=a1=-0.75*h;w0=-0.85*h-0.1;w1=0.85*h+0.1;e0=e1=-0.55;lean=-0.05;break; // „nem is értem hozzá”
  }}
 if(leg){if(R1){h1=leg.h;k1=leg.k;h0=leg.sup+h0*0.25;k0=leg.sk;y1=-leg.y;z1=leg.z||0}else{h0=leg.h;k0=leg.k;h1=leg.sup+h1*0.25;k1=leg.sk;y0=leg.y;z0=-(leg.z||0)}lean+=leg.ln}
 if(p.slideT>0){lean=-1.12;by=-0.02;h1=-0.42;k1=0.05;h0=-0.95;k0=1.75;a0=0.7;a1=-0.5;w0=-0.9;w1=1.1;e0=e1=-0.3;f=1-Math.exp(-dt*25);bf=1-Math.exp(-dt*20)}
 else if(p.stun>0.15&&!(p.diveT>0)){const q=Math.min(1,p.stun*2);lean+=0.3*q;w0=-0.8*q-0.15;w1=0.8*q+0.15;k0+=0.35*q;k1+=0.35*q;by-=0.05*q} // megbillen
 if(p.shT>0){h0-=0.4;h1-=0.25;k0+=0.6;k1+=0.5;by-=0.07;lean-=0.12;w0=-1;w1=1;a0=a1=-0.1;e0=e1=-0.55;z0-=0.14;z1+=0.14} // fedezés
 if(p.stT>0&&!(p.fallT>0)){const q=Math.sin(clamp(1-p.stT/0.95,0,1)*Math.PI)**0.7,z=p.stS;lean+=0.72*q;roll+=0.2*q*z;by-=0.13*q;k0+=0.5*q;k1+=0.4*q;h0-=0.32*q;h1-=0.15*q;if(z>0){a0=-0.95*q;w0=-0.25;e0=-0.1;a1=0.7*q;w1=1.25*q}else{a1=-0.95*q;w1=0.25;e1=-0.1;a0=0.7*q;w0=-1.25*q}hx=-0.45*q;bf=rf=1-Math.exp(-dt*16)} // botladozik, keze a földet keresi
 if(p.fallT>0){const t=1.15-p.fallT,q=t<0.28?t/0.28:t<0.7?1:Math.max(0,1-(t-0.7)/0.45);lean=(p.fF||0)*1.35*q;roll=-(p.fS||0)*1.35*q;by=0.08*q;h0=-0.5*q;h1=-0.15*q;k0=0.9*q;k1=0.5*q;e0=e1=-0.5;const F=p.fF||0,S=p.fS||0;if(F>0.5){h0=0.05;h1=0.1*q;a0=a1=-2.35*q;w0=-0.45*q-0.15;w1=-w0;e0=e1=-0.75*q}else if(Math.abs(S)>0.5){a0=-1.25*q;a1=-1.05*q;w0=-0.12;w1=0.12;e0=e1=-0.8*q}else{a0=a1=0.25*q;w0=-0.9*q-0.15;w1=-w0}rf=bf=1-Math.exp(-dt*22)} // elesik
 if(p.jumpT>0){const t=1-p.jumpT/0.45,q=Math.sin(t*Math.PI);h0=0.25*q;h1=0.05*q;k0=1.1*q;k1=0.7*q;if(!(p.acT>0&&(p.acK==='catchH'||p.acK==='fists'))){w0=-0.9*q-0.15;w1=0.9*q+0.15;e0=e1=-0.9}lean=t<0.45?-0.22:0.3;bf=1-Math.exp(-dt*22)}
 mix(L[0].rotation,'x',h0,f);mix(L[1].rotation,'x',h1,f);mix(L[0].rotation,'z',z0,f);mix(L[1].rotation,'z',z1,f);mix(L[0].rotation,'y',y0,f);mix(L[1].rotation,'y',y1,f);
 k0=Math.min(k0,2.4);k1=Math.min(k1,2.4); // a sarok nem megy át a combon
 if(K){mix(K[0].rotation,'x',k0,f);mix(K[1].rotation,'x',k1,f);mix(E[0].rotation,'x',e0,f);mix(E[1].rotation,'x',e1,f)}
 if(p.head&&(hx||hy||p.hdA)){mix(p.head.rotation,'x',hx,f);mix(p.head.rotation,'y',hy,f);p.hdA=hx||hy||Math.abs(p.head.rotation.y)+Math.abs(p.head.rotation.x)>0.01}
 mix(A[0].rotation,'y',r0,f);mix(A[1].rotation,'y',r1,f);mix(A[0].rotation,'x',a0,f);mix(A[1].rotation,'x',a1,f);mix(A[0].rotation,'z',w0,f);mix(A[1].rotation,'z',w1,f);
 mix(b.rotation,'x',lean,bf);mix(b.rotation,'z',roll,rf);mix(b.rotation,'y',Math.sin(p.ph)*(0.05+0.07*Math.min(1,s/8.5))*Math.min(1,s/1.5),f);mix(b.position,'y',by,f);if(K&&(p.acT>0&&p.acK==='socks'||p.sta<45&&p.idT>0.8))p.gpT=0.5;else if(p.gpT>0)p.gpT-=dt;if(K&&p.gpT>0&&b.rotation.x>0.12){const R0=b.rotation.x;let m=9;for(const i of[0,1]){const a=R0+L[i].rotation.x;m=Math.min(m,0.94*Math.cos(R0)-0.45*Math.cos(a)-0.46*Math.cos(a+K[i].rotation.x))}b.position.y=(0.03-m)*(p.h||1.8)/1.8} // előrehajolva is a füvön marad a talpa
 if(bz||b.position.z)mix(b.position,'z',Math.abs(b.position.z)<0.002&&!bz?0:bz,bf)}
// Fejelés: előre látja a labda ívét, időben elrugaszkodik, és a homloka pontosan a labdánál van az érintéskor (csak a test látványa)
function headPose(p,dt){const b=p.b,H=p.h||1.8;let w=0,c=null;
 if(p.hdQ>0){p.hdQ-=dt;c=p.hdP;const u=1-Math.max(0,p.hdQ)/0.3;w=1-u*u}
 else if(!ball.owner&&state==='play'&&!(p.stun>0)&&!(p.slideT>0)&&!(p.dvA>0)&&p.role!=='GK'&&ball.pos.y>1&&hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z)<7&&!(p===ball.kicker&&ball.cool>0)){let bd=0.62;for(let t=0;t<=0.3;t+=0.02){const x=ball.pos.x+ball.vel.x*t-p.pos.x-p.vel.x*t,z=ball.pos.z+ball.vel.z*t-p.pos.z-p.vel.z*t,y=ball.pos.y+ball.vel.y*t-G*t*t/2,d=hyp(x,z);if(d<bd&&y>H-0.36&&y<H+0.6&&!(calm(p)&&y<1.9)){bd=d;c=[x,y,z];w=1-t/0.3}}w=c?w*w*(3-2*w):0}
 const q=p.hdW||0;if(!c&&q<0.01){if(q){b.position.x=0;p.hdW=0}return}
 if(c){p.hdC=c}else{c=p.hdC;w=Math.max(0,q-dt*5)}w=p.hdQ>0?w:Math.min(w,q+dt*9);p.hdW=w;
 const cs=Math.cos(p.g.rotation.y),sn=Math.sin(p.g.rotation.y),lx=c[0]*cs-c[2]*sn,lz=c[0]*sn+c[2]*cs,l=hyp(lx,lz)||1,k=Math.max(0,l-0.19)/l,ox=lx*k,oz=lz*k,up=clamp(c[1]-H*0.955,-0.12,0.62),hh=H*0.95,L=(o,a,v)=>{o[a]+=(v-o[a])*w};
 const tx=clamp(oz*0.45,-0.25,0.3),tz=clamp(-ox*0.45,-0.28,0.28);L(b.rotation,'x',tx);L(b.rotation,'z',tz);b.position.x=(ox+Math.sin(tz)*hh)*w;L(b.position,'z',oz-Math.sin(tx)*hh);b.position.y=up>0?up*w:b.position.y*(1-w)+up*w;
 if(up>0.08){L(p.legs[0].rotation,'x',0.15);L(p.legs[1].rotation,'x',0.35);L(p.knees[0].rotation,'x',0.55);L(p.knees[1].rotation,'x',0.95)}else if(up<0){const f=Math.acos(clamp(1+up/0.94,0.7,1));for(const i of[0,1]){L(p.legs[i].rotation,'x',-f);L(p.knees[i].rotation,'x',2*f)}}
 L(p.arms[0].rotation,'z',-0.85);L(p.arms[1].rotation,'z',0.85);L(p.elbows[0].rotation,'x',-0.9);L(p.elbows[1].rotation,'x',-0.9);if(p.head)L(p.head.rotation,'x',p.hdQ>0?0.3*(1-w)+0.12:-0.22)}
const TALKS=new Set(['plead','order','no','talk','clap','hug','hi5','headh','nod']);
function act1(p,k,d){if(p===ball.owner&&(state==='play'||state==='set')&&TALKS.has(k))return; // akinél a labda van, nem gesztikulál
 if(p.acK===k&&p.acT>0&&Math.abs(p.acD-d)<0.01)return;p.acK=k;p.acD=p.acT=d}
function trick(p,k,d){p.trK=k;p.trD=p.trT=d}
// Menüben és átvezetőben nem pördül meg egy kocka alatt: természetes tempóban fordul; vágásnál azonnal jó irányban áll
// Lendületből senki sem fordul azonnal háttal a futásának: a test legfeljebb ennyivel előzi meg az irányváltást, a többi a sebességgel együtt jön
function yawLag(p,a){const s=hyp(p.vel.x,p.vel.z);if(state!=='play'||s<2.5||p.jock||p.role==='GK'||p.kickT>0||p.trT>0||p.slideT>0||p.stun>0||p.fallT>0||p.jumpT>0)return a;const h=Math.atan2(p.vel.x,p.vel.z),m=0.6+2.5*(1-ez((s-2.5)/3.5));let d=wrapA(a-h);if(Math.abs(d)<=m)return a;if(Math.abs(d)>2.5&&p.ywF!==undefined){const w=wrapA(p.ywF-h);if(Math.abs(w)>0.05)d=Math.sign(w)}return h+Math.sign(d)*m}
function yawSoft(p,dt){const a=yawLag(p,p.crT>0&&ball.owner===p?Math.atan2(p.cfx,p.cfz):Math.atan2(p.dir.x,p.dir.z)),q=state==='menu'||state==='cine',cut=p.ywF===undefined||hyp(p.pos.x-p.ywX,p.pos.z-p.ywZ)>0.8||state==='cine'&&cine&&cine.t<0.01;let y=a;if(q&&!cut){const d=wrapA(a-p.ywF);y=p.ywF+clamp(d*Math.min(1,dt*7),-dt*4.2,dt*4.2);if(Math.abs(d)>0.5&&hyp(p.vel.x,p.vel.z)<0.4)p.ph+=dt*4}else if(!cut){const d=wrapA(a-p.ywF),m=(p.dvA>0||p.spA>0||p.trT>0?20:hyp(p.vel.x,p.vel.z)<0.6?7:12)*dt;y=p.ywF+clamp(d,-m,m)}p.ywF=wrapA(y);p.ywX=p.pos.x;p.ywZ=p.pos.z;return p.ywF}
// Futás és labdavezetés közben a törzs csak ennyire dőlhet (becsúszás, esés, vetődés, fejelés, botlás kivétel)
// Ízületi határ: bármely mozdulatok adódnak össze, a csípő és a térd nem hajlik túl az emberi tartományon
function legCap(p){for(const i of[0,1]){const h=p.legs[i].rotation,k=p.knees[i].rotation;if(h.x>1.35)h.x=1.35;else if(h.x<-2.3)h.x=-2.3;if(k.x<-0.3)k.x=-0.3;else if(k.x>2.5)k.x=2.5}}
function tiltCap(p){if(state!=='play'&&state!=='set'||p.slideT>0||p.slW>0.02||p.fallT>0||p.stun>0||p.dvA>0||p.spA>0||p.jumpT>0||p.trT>0||p.pose)return;const r=p.b.rotation,m=p.stT>0?0.5:ball.owner===p?0.3:0.38,l=hyp(r.x,r.z);if(l>m){const k=(m+(l-m)*0.12)/l;r.x*=k;r.z*=k}const y=p.b.position.y,lo=ball.owner===p?-0.07:-0.1;if(y<lo)p.b.position.y=lo+(y-lo)*0.2}
function move(p,dt){slipTick(p,dt);if(ball.owner===p||p.crT>0)carry(p,dt);if(p.stT>0||p.stCd>0)stumble(p,dt);if(p.spA>0)p.want.multiplyScalar(0.2);if(p.dvA>0.55)p.want.multiplyScalar(p.dvA<1.15?0:0.35); // földön fekszik, aztán feltápászkodik
 if(p.slideT>0){p.slideT-=dt;p.want.set(p.sdx*10,0,p.sdz*10);p.vel.copy(p.want);slideCheck(p);if(p.slideT<=0)p.stun=0.6}
 {let dx=p.want.x-p.vel.x,dz=p.want.z-p.vel.z;const s=hyp(p.vel.x,p.vel.z),acc=(3+p.st.pac*0.04)*(ball.owner===p?0.95:1);
 if(s>0.5){const ux=p.vel.x/s,uz=p.vel.z/s,gr=(ball.owner===p?11:9)*gripK()*dt;let pa=clamp(dx*ux+dz*uz,-gr,acc*(state==='play'?clamp(1.1-0.04*s,0.7,1.1):1)*dt),pp=clamp(-dx*uz+dz*ux,-gr,gr);{const q=hyp(pa,pp)/(gr*1.12);if(q>1&&state==='play'){pa/=q;pp/=q}} // tempónál lassabban gyorsul; a fékezés és a fordulás közös tapadásból jut
 p.vel.x+=ux*pa-uz*pp;p.vel.z+=uz*pa+ux*pp}
 else{const l=hyp(dx,dz),m=acc*1.5*dt;if(l>m){dx*=m/l;dz*=m/l}p.vel.x+=dx;p.vel.z+=dz}}
 const lz=state==='cine'||state==='menu'?HH+26:HH+1.5;p.pos.x=clamp(p.pos.x+p.vel.x*dt,-HW-2,HW+2);p.pos.z=clamp(p.pos.z+p.vel.z*dt,-lz,lz);if(boxG&&(state==='play'||state==='set'))boxRule(p,dt);
 const ws=hyp(p.want.x,p.want.z),flip=(x,z)=>{const c=p.dir.x*x+p.dir.z*z;if(c<-0.85){const s=p.dir.x*z-p.dir.z*x<0?-1:1,q=0.5*s;p.dir.set(p.dir.x-p.dir.z*q,0,p.dir.z+p.dir.x*q);const l=hyp(p.dir.x,p.dir.z);p.dir.x/=l;p.dir.z/=l}}; // pont hátrafelé is elindul a fordulás
 if(p.slideT>0){p.dir.set(p.sdx,0,p.sdz)}
 else if(ws>0.3&&!(ball.owner===p&&((p===user&&!autoNow)||p.boostT>0))&&!p.jock){flip(p.want.x/ws,p.want.z/ws);const v=hyp(p.vel.x,p.vel.z),f=Math.min(1,dt*(state!=='play'?10:v>3&&(p.vel.x*p.want.x+p.vel.z*p.want.z)<-0.2*v*ws?3.5:10-0.35*v));p.dir.x+=(p.want.x/ws-p.dir.x)*f;p.dir.z+=(p.want.z/ws-p.dir.z)*f;const l=hyp(p.dir.x,p.dir.z)||1;p.dir.x/=l;p.dir.z/=l}
 else if(ws<=0.3&&ball.owner!==p){const E=p.eye||ball.pos,dx=E.x-p.pos.x,dz=E.z-p.pos.z,l=hyp(dx,dz)||1,f=Math.min(1,dt*4);flip(dx/l,dz/l);p.dir.x+=(dx/l-p.dir.x)*f;p.dir.z+=(dz/l-p.dir.z)*f;const m=hyp(p.dir.x,p.dir.z)||1;p.dir.x/=m;p.dir.z/=m}
 if(p.role==='GK'&&state!=='cine'&&ball.owner!==p&&(p.dvA>0||(rushT<=0||p.team)&&Math.abs(p.pos.x+AD[p.team]*HW)<9)){const ad=AD[p.team],dv=p.dvA>0,dx=dv?ad:ball.pos.x-p.pos.x,dz=dv?0:ball.pos.z-p.pos.z,l=hyp(dx,dz)||1,f=Math.min(1,dt*(dv?22:9));let x=p.dir.x+(dx/l-p.dir.x)*f,z=p.dir.z+(dz/l-p.dir.z)*f;const m=hyp(x,z)||1;p.dir.set(x/m,0,z/m)} // a kapus oldalazva, a labdával szemben mozog
 if(p.spA>0)p.dir.set(p.spX,0,p.spZ);
 p.g.rotation.y=yawSoft(p,dt);if(p.plY){p.b.position.y+=p.plY;p.plY=0}if(p.dvX0&&!(p.dvA>0)){p.dvX0=0;p.b.position.x=0}animate(p,dt);plantTick(p,dt,p.inX,p.inZ);tiltCap(p);movesTick(p,dt);stepLock(p,dt);
 if(p.diveT>0){p.diveT-=dt;if(p.diveT>0.54&&!(p.svS&&p.svS.st===1&&p.svS.kid===ball.kid))p.pos.z+=p.diveDir*dt*(p.dvA>0?p.dvS>=1?4.2:clamp((p.dvS*2.4-1.7)/0.36,0,4):4)}if(p.dvA>0)divePose(p,dt);if(p.spA>0)spreadPose(p,dt);
 if(p.head&&!p.pose){const E=p.eye||ball.pos;let d=Math.atan2(E.x-p.pos.x,E.z-p.pos.z)-p.g.rotation.y;d=((d+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;p.head.rotation.y+=(clamp(d,-1.1,1.1)*0.8-p.head.rotation.y)*Math.min(1,dt*6)}if(p.jumpT>0){p.jumpT-=dt;if(!(p.hdW>0))p.b.position.y=p.jumpT>0?Math.sin((1-p.jumpT/0.45)*Math.PI)*0.5:0}headPose(p,dt);if(!(p.dvA>0||p.fallT>0||p.spA>0))legCap(p);{const y=p.b.position.y,m=6*dt;if(state==='play'&&p.byT>last-120&&Math.abs(y-p.byL)<0.6)p.b.position.y=clamp(y,p.byL-m,p.byL+m);p.byL=p.b.position.y;p.byT=last} // a test magassága nem ugrik mozdulatváltáskor
 if(p.stun>0)p.stun-=dt;if(p.hitCd>0)p.hitCd-=dt;if(p.shT>0)p.shT-=dt;if(p.fallT>0)p.fallT-=dt;if(p.immune>0)p.immune-=dt;if(p.skillCd>0)p.skillCd-=dt}
