// PITCH11 – Testi ütközések és labdafizika, átvétel, fejelés
// ---- Testi ütközések: tömeg és lendület szerint ----
const phy=p=>p.st.phy??p.st.def??70,kg=p=>clamp(62+((p.h||1.8)-1.7)*75+(phy(p)-60)*0.3,60,98),power=p=>kg(p)/78*(0.5+phy(p)/160)*(p.shT>0?1.35:1);
function fall(p,nx,nz){p.fallT=1.15;p.stun=Math.max(p.stun,1.15);p.fF=nx*p.dir.x+nz*p.dir.z;p.fS=nx*p.dir.z-nz*p.dir.x}
function knock(p,nx,nz,full){if(!full&&rideIt(null,p,1.25))return;p.duel=0;if(ball.owner===p){const h=p.vel;kick(p,h.x*0.7+nx*1.5+rnd(-1,1),h.z*0.7+nz*1.5+rnd(-1,1),0.4,null);p.kickT=0;ball.cool=0.6}
 if(full)fall(p,nx,nz);else p.stun=Math.max(p.stun,0.38)}
function bodyHit(A,B,nx,nz,imp,vA,vB){ // nx,nz: A-ból B felé; imp: közeledési sebesség
 if(A.hitCd>0||B.hitCd>0||A.immune>0||B.immune>0)return;
 const mA=kg(A)*Math.max(0,vA)*power(A),mB=kg(B)*Math.max(0,-vB)*power(B),H=mA>=mB?A:B,V=H===A?B:A,sx=H===A?nx:-nx,sz=H===A?nz:-nz;
 const x=(imp-2)*0.17*Math.pow(power(H)/power(V),1.5)*rnd(0.55,1.35);if(x<0.12)return;
 H.hitCd=V.hitCd=0.8;thud(Math.min(0.8,0.2+x*0.5));V.duel=clamp(-(sx*V.dir.z-sz*V.dir.x),-1,1)*0.25;if(x<0.4)return;
 const behind=V.dir.x*sx+V.dir.z*sz>0.65,far=hyp(ball.pos.x-V.pos.x,ball.pos.z-V.pos.z)>2.6,own=ball.owner===V,full=x>1.15;
 const box=Math.abs(V.pos.x-AD[V.team]*HW)<16.5&&Math.abs(V.pos.z)<20.16; // a saját tizenhatosában óvatosabb a védő
 if(box&&(behind||far)&&Math.random()<0.86)return; // a saját tizenhatosában visszafogja magát a védő
 if((behind&&(full||x>0.8)||far&&x>0.9)&&H.role!=='GK'){fall(V,sx,sz);foul(H,V,1);return}
 knock(V,sx,sz,full);if(own)offEv('adv',V.team);if(own)say(full?`${H.name} knocks ${V.name} to the ground. Play on!`:`${H.name} shoulders ${V.name} off the ball.`,true)}
function separate(){const C=0.78;for(let i=0;i<players.length;i++){const A=players[i];if(A.out)continue;for(let j=i+1;j<players.length;j++){const B=players[j];if(B.out)continue;
 const a=A.pos,b=B.pos,dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz);if(d>=C||d<0.001||CIN.on&&d>0.42&&(cinSlip(A)||cinSlip(B)))continue;
 const nx=dx/d,nz=dz/d,q=C-d,hA=ball.owner===A&&inHands(A),hB=ball.owner===B&&inHands(B),st=p=>state==='cine'&&hyp(p.want.x,p.want.z)<0.1?8:1,mA=kg(A)*(A.shT>0?1.6:1)*st(A),mB=kg(B)*(B.shT>0?1.6:1)*st(B),oa=hA?0:hB?q:q*mB/(mA+mB),ob=hB?0:hA?q:q*mA/(mA+mB);
 a.x-=nx*oa;a.z-=nz*oa;b.x+=nx*ob;b.z+=nz*ob;
 const vA=A.vel.x*nx+A.vel.z*nz,vB=B.vel.x*nx+B.vel.z*nz,vn=vA-vB;
 if(vn>0&&!hA&&!hB&&!(A.slideT>0)&&!(B.slideT>0)){const J=1.08*vn/(1/mA+1/mB)*(A.team===B.team?0.5:1);A.vel.x-=nx*J/mA;A.vel.z-=nz*J/mA;B.vel.x+=nx*J/mB;B.vel.z+=nz*J/mB}
 if(state!=='play'||A.team===B.team||A.slideT>0||B.slideT>0||A.stun>0||B.stun>0||hA||hB)continue;
 if(vn>2)bodyHit(A,B,nx,nz,vn,vA,vB);
 // vállazás: egymás mellett futva az erősebb eltolja a gyengébbet
 const sA=hyp(A.vel.x,A.vel.z),sB=hyp(B.vel.x,B.vel.z);
 if(state==='play'&&sA>2.5&&sB>2.5&&(A.vel.x*B.vel.x+A.vel.z*B.vel.z)/(sA*sB)>0.6&&Math.min(hyp(ball.pos.x-a.x,ball.pos.z-a.z),hyp(ball.pos.x-b.x,ball.pos.z-b.z))<3){
  const e=clamp((power(A)-power(B))*3.2,-1.6,1.6),L=e>0?B:A,g=Math.abs(e);L.vel.x+=nx*e*0.45;L.vel.z+=nz*e*0.45;L.vel.x*=1-g*0.012;L.vel.z*=1-g*0.012;if(ball.owner)duelTrip(L,e>0?A:B);
  A.dqO=B;B.dqO=A;A.dqT=B.dqT=0.18;A.duel=clamp(-(nx*A.dir.z-nz*A.dir.x),-1,1)*0.2;B.duel=clamp(nx*B.dir.z-nz*B.dir.x,-1,1)*0.2}}}}
// Labdafedezés: háttal az ellenfélnek, a labda a túloldalon
function shield(p,o,dt){p.shT=0.15;const a=Math.atan2(p.dir.z,p.dir.x);let d=Math.atan2(p.pos.z-o.pos.z,p.pos.x-o.pos.x)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const n=a+clamp(d,-9*dt,9*dt);p.dir.x=Math.cos(n);p.dir.z=Math.sin(n)}
function physics(dt){const n=Math.ceil(dt/0.004),h=dt/n,b=ball.pos,v=ball.vel,w=ball.w;
 for(let i=0;i<n;i++){const sp=v.length(),KD=kd(sp),wl=w.length()*R,mg=wl>0.35*sp?CM*0.35*sp/wl:CM; // a légellenállás sebességfüggő, a pörgés hatása telítődik
  v.x+=(-KD*sp*v.x+mg*(w.y*v.z-w.z*v.y))*h;v.y+=(-KD*sp*v.y+mg*(w.z*v.x-w.x*v.z)-G)*h;v.z+=(-KD*sp*v.z+mg*(w.x*v.y-w.y*v.x))*h;
  if(ball.kn>0&&b.y>R){ball.kt+=h;const A=ball.kn*sp*sp*0.001,q=ball.kp;v.z+=A*(Math.sin(q+ball.kt*7)+0.6*Math.sin(q*2.3+ball.kt*11))*h;v.y+=A*0.6*Math.sin(q*1.7+ball.kt*8)*h} // lebegő lövés
  b.addScaledVector(v,h);
  if(b.y<=R){b.y=R;ball.kn=0;if(v.y<-0.8){v.y=-v.y*EB;contact(0.6)}else{v.y=0;contact(h*12);w.y*=1-2*h;const s=hyp(v.x,v.z);if(s>0){const d=Math.min(s,(ROLL*rollK()+0.03*s)*h);v.x-=v.x/s*d;v.z-=v.z/s*d;if(s-d<0.05)w.set(0,0,0)}}}
  else w.multiplyScalar(1-0.25*h);
  collideGoal();if(Math.abs(b.x)>HW-0.6)netForce(h)}
 ball.cz=CM*(w.x*v.y-w.y*v.x);spinVis(dt)}
const G=9.81,kd=s=>0.011+0.011/(1+Math.exp((s-11)/2)),CM=0.0055,EB=0.62,ROLL=1.4,PR=0.06,tmpV=new THREE.Vector3();
function contact(f){const v=ball.vel,w=ball.w;f=Math.min(1,f);const cx=v.x+R*w.z,cz=v.z-R*w.x,dvx=-cx*0.4*f,dvz=-cz*0.4*f;v.x+=dvx;v.z+=dvz;w.x-=dvz*1.5/R;w.z+=dvx*1.5/R}
function spinVis(dt){const w=ball.w,l=w.length();if(l>0.01){tmpV.copy(w).divideScalar(l);bm.rotateOnWorldAxis(tmpV,l*dt)}}
function segHit(ax,ay,az,bx,by,bz){const b=ball.pos,v=ball.vel,dx=bx-ax,dy=by-ay,dz=bz-az,L=dx*dx+dy*dy+dz*dz,t=clamp(((b.x-ax)*dx+(b.y-ay)*dy+(b.z-az)*dz)/L,0,1),cx=ax+dx*t,cy=ay+dy*t,cz=az+dz*t,nx=b.x-cx,ny=b.y-cy,nz=b.z-cz,d=Math.sqrt(nx*nx+ny*ny+nz*nz);
 if(d>=R+PR||d<1e-4)return;const ux=nx/d,uy=ny/d,uz=nz/d,vn=v.x*ux+v.y*uy+v.z*uz;b.set(cx+ux*(R+PR),cy+uy*(R+PR),cz+uz*(R+PR));
 if(vn<0){v.x-=1.7*vn*ux;v.y-=1.7*vn*uy;v.z-=1.7*vn*uz;ball.w.multiplyScalar(0.5);if(-vn>1.5)VAR.hitT=performance.now(),sndPost(Math.min(1,-vn/18));if(ball.shot&&!ball.ps&&-vn>6){sndEv('post',ball.lastTouch);ball.ps=1;banner('POST!',1);if(ball.shooter)pzClip(ball.shooter.name,5,'POST');say(pick(['Off the post! So close.','The crossbar saves the keeper!','It rattles the woodwork!']))}}}
function collideGoal(){const b=ball.pos,v=ball.vel;if(Math.abs(Math.abs(b.x)-HW)>3.6)return;const sd=Math.sign(b.x),gx=sd*HW;
 segHit(gx,0,-GW,gx,GH,-GW);segHit(gx,0,GW,gx,GH,GW);segHit(gx,GH,-GW,gx,GH,GW);
 }
function simGround(v0,va){let v=v0,s=0;const h=0.02,rk=ROLL*rollK();for(let t=0;t<12&&v>va;t+=h){v-=(rk+0.03*v+kd(v)*v*v)*h;s+=v*h}return s}
function solveGround(d,va){let lo=va+0.1,hi=45;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(simGround(m,va)<d)lo=m;else hi=m}return(lo+hi)/2}
function simAir(v0,th,w){let x=0,y=0,vx=v0*Math.cos(th),vy=v0*Math.sin(th);const h=0.01;for(let t=0;t<8;t+=h){const s=hyp(vx,vy),KD=kd(s);vx+=(-KD*s*vx-CM*w*vy)*h;vy+=(-KD*s*vy+CM*w*vx-G)*h;x+=vx*h;y+=vy*h;w*=1-0.25*h;if(y<0&&vy<0)return x}return x}
function solveAir(d,th,w){let lo=3,hi=45;for(let i=0;i<22;i++){const m=(lo+hi)/2;if(simAir(m,th,w)<d)lo=m;else hi=m}return(lo+hi)/2}
function simTo(f,vx,vy,vz,w,gx){let x=f.x,y=Math.max(f.y,R),z=f.z;const[wx,wy,wz]=w,h=0.01,sg=Math.sign(gx-x);for(let t=0;t<3;t+=h){const s=Math.sqrt(vx*vx+vy*vy+vz*vz),KD=kd(s);
 vx+=(-KD*s*vx+CM*(wy*vz-wz*vy))*h;vy+=(-KD*s*vy+CM*(wz*vx-wx*vz)-G)*h;vz+=(-KD*s*vz+CM*(wx*vy-wy*vx))*h;x+=vx*h;y+=vy*h;z+=vz*h;if(y<R){y=R;if(vy<0)vy=-vy*EB}
 if((x-gx)*sg>=0)return{y,z,t:t+h}}return null}
function aimShot(f,gx,tz,th,sp,w,vy0){const dx=gx-f.x,dz=tz-f.z,d=hyp(dx,dz)||1;let vx=dx/d*sp,vz=dz/d*sp,vy=vy0??1+d*0.04;
 for(let i=0;i<6;i++){const r=simTo(f,vx,vy,vz,w,gx);if(!r)break;vz+=(tz-r.z)/r.t;vy+=(th-r.y)/r.t}return[vx,clamp(vy,-2,25),vz]}
function intercept(){const b=ball.pos,v=ball.vel;if(!ball.owner&&b.y>R+0.3){const t=(v.y+Math.sqrt(Math.max(0,v.y*v.y+2*G*(b.y-R))))/G*0.9;return[b.x+v.x*t*0.85,b.z+v.z*t*0.85]}return[b.x+v.x*0.35,b.z+v.z*0.35]}
function receive(p,sp){if(offTouch(p))return;
 // belenyúl az ellenfél passzába: a labda megpattan a lábán, és bárhová mehet
 if(!TR&&p!==user&&p.role!=='GK'&&p.team!==ball.lastTouch&&sp>8.5&&ball.pos.y<0.8&&Math.random()<0.3){const a=Math.atan2(ball.vel.z,ball.vel.x)+(Math.random()<0.5?-1:1)*rnd(0.5,1.9),s=sp*rnd(0.4,0.75),zs=Math.sin(a)*s,O=ball.offs;kick(p,Math.cos(a)*s,Math.abs(p.pos.z)>HH-11?Math.sign(p.pos.z)*Math.max(5,Math.abs(zs)):zs,rnd(0.2,2.6));ball.offs=O;p.kickT=0;act1(p,'block',0.4);ball.target=null;ball.noOff=false;say(`${p.name} gets a foot in!`,true);return}
 if(p.role!=='GK'){const ctl=8+p.st.pas*0.12-(ball.pos.y>0.6?3:0)+(p===user&&!autoNow?5:0),heavy=clamp((sp-ctl)/12+(WS.wx==='rain'&&!tgOn&&sp>10?0.035:0),0,0.7);
  if(Math.random()<heavy){const vx=ball.vel.x/sp*0.6+p.dir.x*0.4,vz=ball.vel.z/sp*0.6+p.dir.z*0.4,l=hyp(vx,vz)||1,s=sp*rnd(0.25,0.45);
   const Y0=ball.pos.y;kick(p,vx/l*s,vz/l*s,0.8);p.kickT=0;act1(p,Y0>0.95?'chest':Y0>0.5?'thigh':'trap',0.35);ball.target=p.team===0&&p!==user?null:p;ball.tgT=0;say(`${p.name}'s touch gets away from him.`,true);return}}
 if(p.role!=='GK'&&sp>3)act1(p,ball.pos.y>0.95?'chest':ball.pos.y>0.5?'thigh':'trap',ball.pos.y>0.5?0.42:0.28);{const y=ball.pos.y,x=ball.pos.x,z=ball.pos.z;give(p);if(ball.owner===p){DRB.o=null;DRB.vy=y>0.95?0.9:y>0.5?1.2:0.01;if(y<0.5&&sp>3){p.tch={t:0,i:locOf(p,x-p.pos.x,z-p.pos.z)[0]>0?1:0,x,z};stepFor(p,p.tch.i,hyp(p.vel.x,p.vel.z))}}}}
function wantsVolley(p){if(p===user)return!!(btn.b2||keys.Space);return hyp(AD[p.team]*HW-p.pos.x,p.pos.z)<20&&Math.random()<0.5}
function volley(p){const pw=p===user?Math.max(0.45,charge):rnd(0.5,0.8);charge=0;shoot(p,pw,p===user,false,true)}
function header(p,sp){if(airDuel(p,sp))return;const ad=AD[p.team],gx=ad*HW,dG=hyp(gx-p.pos.x,p.pos.z);p.jumpT=0.45;p.hdQ=0.3;p.hdP=[ball.pos.x-p.pos.x,ball.pos.y,ball.pos.z-p.pos.z];
 if(dG<(p===user?18:15)&&p.pos.x*ad>0){let tz=rnd(-GW+0.4,GW-0.4);if(p===user){const v=inputVec();if(v.x*ad>0.1)tz=clamp(p.pos.z+v.z/v.x*(gx-p.pos.x),-GW-1,GW+1)}
  const tight=nearestOpp(p).d<1.6?1.7:1;const hk=hdK(p);if(hk<0.5){banner('PERFECT!',0.9,'#5dffa0');buzz(30)}tz+=gauss()*(1.3+(100-p.st.sho)*0.03)*tight*hk;const w=[0,0,0],v=aimShot({x:ball.pos.x,y:ball.pos.y,z:ball.pos.z},gx,tz,Math.max(R,rnd(0.3,1.8)+gauss()*0.8*tight),clamp(12+sp*0.32,13,20)*(hk<0.5?1.14:hk<1?1.06:1),w);kick(p,v[0],v[2],v[1],w);ball.hd=true;ball.sD=dG;ball.sT=0;teams[1-p.team][0].rt=rnd(0.18,0.3);teams[1-p.team][0].rerr=gauss()*0.4;ball.shot=true;shots[p.team]++;pzShot(p,'head');say(`${p.name} heads at goal!`)}
 else if((p.pos.x+gx)*ad<8&&Math.abs(p.pos.z)>GW+1.5&&p!==user&&nearestOpp(p).d<3&&Math.random()<0.4){kick(p,-ad*rnd(8,10),Math.sign(p.pos.z)*rnd(1,4),rnd(2,4));say(`${p.name} heads it behind.`,true)}
 else if(p!==user&&p.pos.x*ad<8&&Math.abs(p.pos.z)>HH-15&&nearestOpp(p).d<4&&Math.random()<0.6){kick(p,ad*rnd(1,6),Math.sign(p.pos.z)*rnd(8,11),rnd(2.5,4.5));say(`${p.name} heads it into touch.`,true)}
 else{ // a legjobb helyzetben lévő társhoz fejel; az alapvonal közelében vissza, nem ki a pályáról
  let tx=clamp(p.pos.x*ad+16,-HW,HW-13)*ad,tz=p.pos.z*0.6,bs=-3;for(const m of teams[p.team]){if(m===p||m.out||m.role==='GK')continue;const dx=(m.pos.x-p.pos.x)*ad,d=hyp(dx,m.pos.z-p.pos.z);if(d<3||d>20)continue;const s=Math.min(6,nearestOpp(m).d)*1.3+dx*(p.pos.x*ad<-HW+25?0.35:0.15)-d*0.2-(p.pos.x*ad<-HW+25&&dx<0?9:0)-(isOff(p,m)?9:0);if(s>bs){bs=s;tx=m.pos.x+m.vel.x*0.4;tz=m.pos.z+m.vel.z*0.4}}
  const dx=tx-p.pos.x,dz=tz-p.pos.z,d=hyp(dx,dz)||1,s=clamp(5+d*0.5,6.5,15);kick(p,dx/d*s*0.85,dz/d*s*0.85,s*0.45);ball.hd=true;say(`${p.name} heads it on.`,true)}if(p.airF){const q=p.airF;p.airF=null;foul(q,p,1)}}
