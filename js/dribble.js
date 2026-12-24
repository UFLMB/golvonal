// PITCH11 – Labdavezetés: a labda szabadon gurul két érintés között, a játékos utoléri és újra megpöccinti
const DRB={o:null,vx:0,vz:0,t:0,n:0,mx:0};
function dribble(o,dt){const b=ball.pos,D=DRB,s=hyp(o.vel.x,o.vel.z),dx=o.dir.x,dz=o.dir.z,fr=0.46,X=o.pos.x+dx*fr,Z=o.pos.z+dz*fr;ball.sn=null;if(o.rbT>0){o.rbT-=dt;const k=Math.exp(-dt*1.6);o.vel.x*=k;o.vel.z*=k;rbBall(o,clamp(1-o.trT/RB.D,0,RB.go));D.o=null;D.t=0;if(o.rbT<=0||!(o.trT>0)){o.rbT=0;if(state==='play')rbGo(o)}return}let rx=b.x-o.pos.x,rz=b.z-o.pos.z,d=hyp(rx,rz);
 if(o.psT>0){o.psT-=dt;if(o.psG){o.psG=0;D.o=o;D.vx=dx*(s+3.7);D.vz=dz*(s+3.7);D.t=0}}
 if(d>2.7||state!=='play'){b.set(X,R,Z);D.o=o;D.vx=o.vel.x;D.vz=o.vel.z;D.t=0;rx=X-o.pos.x;rz=Z-o.pos.z;d=fr}
 if(D.o!==o){D.o=o;D.vx=o.vel.x;D.vz=o.vel.z;D.t=0}
 D.t+=dt;const v0=hyp(D.vx,D.vz),dec=(s>6?4.6:s>3?3.6:2.8)*(0.6+0.4*rollK());if(v0>0.01){const k=Math.max(0,v0-dec*dt)/v0;D.vx*=k;D.vz*=k}
 b.x+=D.vx*dt;b.z+=D.vz*dt;rx=b.x-o.pos.x;rz=b.z-o.pos.z;const al=rx*dx+rz*dz,la=-rx*dz+rz*dx,dri=o.st.dri??o.st.pas??70,close=!(o.psT>0)&&(o===user&&(btn.b2||charge>0)||o.stT>0||nearestOpp(o).d<1.9);
 if(s<0.6){const k=Math.min(1,3.2/(hyp(X-b.x,Z-b.z)/0.16||1)),q=hyp(X-b.x,Z-b.z);D.vx=q<0.05?0:(X-b.x)/0.16*k;D.vz=q<0.05?0:(Z-b.z)/0.16*k}
 else{const far=o.psT>0?2.5:(close?0.7:0.85)+s*(close?0.03:0.085),vr=(D.vx-o.vel.x)*dx+(D.vz-o.vel.z)*dz,foot=Math.abs(Math.cos(o.ph))>0.35;
  if(D.t>0.15&&al<0.52&&al>0.1&&Math.abs(la)<0.3&&vr<0.2&&foot){ // érintés: annyira löki előre, hogy pár lépés múlva érje utol
   const n=s>6.3&&!close?2:1,T=clamp(n*stride(s)/s*(1.32-dri*0.0042),0.22,1.15),e=(100-dri)*0.004,q=dec*T/2*(close?0.6:1);D.vx=o.vel.x+dx*q+(X-b.x)*0.5/T-dz*rnd(-1,1)*e*s*0.4;D.vz=o.vel.z+dz*q+(Z-b.z)*0.5/T+dx*rnd(-1,1)*e*s*0.4;D.t=0;D.n++;o.tch={t:0,i:Math.sin(o.ph)>0?0:1,x:b.x,z:b.z}}
  else if(al>far||al<0.1||Math.abs(la)>0.3+0.02*s){const T=0.13+0.012*s;let x=(X+dx*0.12-b.x)/T,z=(Z+dz*0.12-b.z)/T;const k=Math.min(1,7.5/(hyp(x,z)||1));D.vx=o.vel.x+x*k;D.vz=o.vel.z+z*k;if(!o.tch&&D.t>0.1){o.tch={t:0,i:la>0?1:0,x:b.x,z:b.z};D.t=0}} // kanyarban, fékezésnél talppal, belsővel visszahúzza
 }
 b.y=b.y>R+0.01?Math.max(R,b.y-dt*4.5):R;b.x=clamp(b.x,-HW-R*0.9,HW+R*0.9);b.z=clamp(b.z,-HH-R*0.9,HH+R*0.9);D.mx=Math.max(D.mx,hyp(b.x-o.pos.x,b.z-o.pos.z));ball.vel.set(D.vx,0,D.vz);ball.w.set(D.vz/R,0,-D.vx/R);spinVis(dt)}
