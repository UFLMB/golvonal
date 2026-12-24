// PITCH11 – Labdavezetés: a labda szabadon gurul két érintés között, a játékos utoléri és újra megpöccinti
const DRB={T:0,o:null,vx:0,vz:0,t:0,n:0,mx:0};
function dribble(o,dt){const b=ball.pos,D=DRB,s=hyp(o.vel.x,o.vel.z),dx=o.dir.x,dz=o.dir.z,fr=0.46,X=o.pos.x+dx*fr,Z=o.pos.z+dz*fr;ball.sn=null;if(o.rbT>0){o.rbT-=dt;const k=Math.exp(-dt*1.6);o.vel.x*=k;o.vel.z*=k;rbBall(o,clamp(1-o.trT/RB.D,0,RB.go));D.o=null;D.t=0;if(o.rbT<=0||!(o.trT>0)){o.rbT=0;if(state==='play')rbGo(o)}return}if(o.hhT>0){o.hhT-=dt;hhBall(o,clamp(1-o.trT/HH2.D,0,1));D.o=o;D.t=0;D.vx=o.vel.x;D.vz=o.vel.z;if(o.hhT<=0||!(o.trT>0)){o.hhT=0;o.psT=0.7;o.psG=1;o.boostT=0.4;o.bdx=dx;o.bdz=dz}return}let rx=b.x-o.pos.x,rz=b.z-o.pos.z,d=hyp(rx,rz);
 if(o.psT>0){o.psT-=dt;if(o.psG){o.psG=0;D.o=o;D.vx=dx*(s+3.7);D.vz=dz*(s+3.7);D.t=0}}
 if(d>2.7&&state==='play'&&D.o===o&&D.t>0){ball.owner=null;ball.vel.set(D.vx,0,D.vz);ball.target=o;ball.tgT=0;D.o=null;return} // túl messzire engedte: szabad labda, nem ugrik vissza
 if(d>2.7||state!=='play'){b.set(X,R,Z);D.o=o;D.vx=o.vel.x;D.vz=o.vel.z;D.t=0;rx=X-o.pos.x;rz=Z-o.pos.z;d=fr}
 if(D.o!==o){if(!(D.vy>0))D.vy=0;D.o=o;D.vx=o.vel.x;D.vz=o.vel.z;D.t=0}
 D.t+=dt;const v0=hyp(D.vx,D.vz),dec=(s>6?4.6:s>3?3.6:2.8)*(0.6+0.4*rollK());if(v0>0.01){const k=Math.max(0,v0-dec*dt)/v0;D.vx*=k;D.vz*=k}
 b.x+=D.vx*dt;b.z+=D.vz*dt;rx=b.x-o.pos.x;rz=b.z-o.pos.z;const al=rx*dx+rz*dz,la=-rx*dz+rz*dx,dri=o.st.dri??o.st.pas??70,close=!(o.psT>0)&&(o===user&&(btn.b2||charge>0)||o.stT>0||nearestOpp(o).d<1.9);
 const imp=(x,z,m)=>{const T=D.T=0.2+0.012*s;let u=(x-b.x)/T,w=(z-b.z)/T;const k=Math.min(1,(m||6.5)/(hyp(u,w)||1));D.vx=o.vel.x+u*k;D.vz=o.vel.z+w*k;o.tch={t:0,i:la>0?1:0,x:b.x,z:b.z};D.t=0;D.n++};
 // Megállásnál talppal fogja meg; állva a labda ott marad, ahol van, és csak külön érintés gurítja maga elé. Ha messzebb van, ő lép oda
 const wn=hyp(o.want.x,o.want.z),go=q=>{const k=Math.min(1,dt*11);o.vel.x+=(rx/d*q-o.vel.x)*k;o.vel.z+=(rz/d*q-o.vel.z)*k};
 if(wn<0.5&&v0>0.4&&d<0.9&&D.t>0.1&&v0>s*0.5){D.vx=o.vel.x*0.22;D.vz=o.vel.z*0.22;o.tch={t:0,i:la>0?1:0,x:b.x,z:b.z};D.t=0;D.n++}
 else if(s<0.6||wn<0.5&&d>0.9){if(d>0.9)go(Math.min(4,1.2+v0));else if(D.t>0.34&&(al<0.16||d<0.24)&&v0<0.6)imp(X,Z,2.6)}
 else{const far=o.psT>0?2.5:(close?0.7:0.85)+s*(close?0.03:0.085),vr=(D.vx-o.vel.x)*dx+(D.vz-o.vel.z)*dz,foot=Math.abs(Math.cos(o.ph))>0.35;
  if(D.t>0.15&&al<0.52&&al>0.1&&Math.abs(la)<0.38&&vr<0.2&&foot){ // érintés: annyira löki előre, hogy pár lépés múlva érje utol
   const n=s>6.3&&!close?2:1,T=clamp(n*stride(s)/s*(1.32-dri*0.0042),0.22,1.15),e=(100-dri)*0.004,q=dec*T/2*(close?0.6:1);D.vx=o.vel.x+dx*q+(X-b.x)*0.5/T-dz*rnd(-1,1)*e*s*0.4;D.vz=o.vel.z+dz*q+(Z-b.z)*0.5/T+dx*rnd(-1,1)*e*s*0.4;D.t=0;D.n++;o.tch={t:0,i:Math.sin(o.ph)>0?0:1,x:b.x,z:b.z}}
  else if(al>far||al<0.1||Math.abs(la)>0.38+0.03*s){const m=wn;
   if(d<0.86){if(D.t>0.17){const e=0.2+s*0.05;imp(X+dx*e,Z+dz*e,8)}} // kanyarban egy-egy külön érintés (belső, külső, talp), köztük egyenesen gurul
   else if(m>0.5&&!(o.psT>0)){go(Math.max(s,Math.min(m,5),v0+1.2));if(D.t>0.6&&d<1.2)imp(X,Z)}} // kanyarban, fékezésnél talppal, belsővel visszahúzza
 }
 if(b.y>R+0.01||D.vy>0){D.vy=(D.vy||0)-G*dt;b.y+=D.vy*dt;if(b.y<=R){b.y=R;D.vy=D.vy<-1.6?-D.vy*0.35:0}}else{b.y=R;D.vy=0}b.x=clamp(b.x,-HW-R*0.9,HW+R*0.9);b.z=clamp(b.z,-HH-R*0.9,HH+R*0.9);D.mx=Math.max(D.mx,hyp(b.x-o.pos.x,b.z-o.pos.z));ball.vel.set(D.vx,0,D.vz);ball.w.set(D.vz/R,0,-D.vx/R);spinVis(dt)}
