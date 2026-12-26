// PITCH11 – Labdavezetés: a labda két érintés között szabadon gurul, és csak akkor változtat irányt, ha egy láb tényleg odaért.
// Forduláskor előbb a labdához lép, a láb elfordítja, és csak utána indul el ő is az új irányba. Nincs előre megírt pálya, nincs láthatatlan segítség.
const DRB={T:0,o:null,vx:0,vz:0,t:0,n:0,mx:0,pl:null,fd:0,fm:0,ms:0},FTV=new THREE.Vector3();
// A bokafej helye a pályán
function footAt(p,i){const k=p.knees[i];k.updateWorldMatrix(true,false);return FTV.set(0,-0.46*(p.h||1.8)/1.8,0).applyMatrix4(k.matrixWorld)}
const rotV=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return[x*c-z*s,x*s+z*c]};
// Rúgás csak akkor, ha a labda lábnál van: ha messzebb gurult, előbb utoléri, közben lendít
function kq(p,fn,lead){if(kq.run||state!=='play'||ball.owner!==p||inHands(p)||p.trT>0||p.rbT>0||p.hhT>0||ball.pos.y>0.6)return false;const d=hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z);if(!lead&&d<1)return false;p.kq={t:p.kq?p.kq.t:0,fn,L:lead||0.05};return true}
function kqTick(p,dt,d){const K=p.kq;K.t+=dt;if(K.t<K.L||d>1&&K.t<1.1)return false;p.kq=null;if(d>2)return false;kq.run=1;try{K.fn()}finally{kq.run=0}return ball.owner!==p}
// A labdás mozgása: a kért irányból és a labda helyéből számolja, merre lépjen és merre nézzen a teste
function carry(o,dt){if(o.crT>0)o.crT-=dt;if(ball.owner!==o||state!=='play'||inHands(o)||o.trT>0||o.rbT>0||o.hhT>0||o.slideT>0||o.stun>0||o.fallT>0){o.cg=null;o.crT=0;return}
 const D=DRB,b=ball.pos;if(!(o.crT>0)){const y=o.g.rotation.y;o.cfx=Math.sin(y);o.cfz=Math.cos(y)}o.crT=0.05;if(o.acT>0&&o.acK!=='chest'&&o.acK!=='thigh'&&o.acK!=='trap')o.acT=0;const W=hyp(o.want.x,o.want.z);let g=W>0.3?[o.want.x/W,o.want.z/W]:o.shT>0?[o.dir.x,o.dir.z]:null,rx=b.x-o.pos.x,rz=b.z-o.pos.z,d=hyp(rx,rz)||0.01,ux=rx/d,uz=rz/d,vb=D.o===o?hyp(D.vx,D.vz):0;if(g&&W>0.3&&(o!==user||autoNow)&&!(o.boostT>0)){const t=Math.atan2(g[1],g[0]),e=D.ao===o&&D.at!==undefined?wrapA(t-D.at):0,m=4.5*dt,n=D.ao===o&&D.at!==undefined?D.at+clamp(e,-m,m):t;D.ao=o;D.at=n;g=[Math.cos(n),Math.sin(n)]}else D.ao=null; // a gép sem rángatja az irányt: ívben fordul
 o.cg=g;o.cW=W;let fx=ux,fz=uz;
 const cx=vb>0.8?D.vx/vb:ux,cz=vb>0.8?D.vz/vb:uz;
 if(g&&W>0.3){const th=Math.acos(clamp(cx*g[0]+cz*g[1],-1,1)),al=rx*g[0]+rz*g[1],la=-rx*g[1]+rz*g[0];
  if(o.kq){const q=Math.max(vb+3,Math.min(W,5));if(d>0.6)o.want.set(ux*q,0,uz*q)}
  else if(th>0.5||al<0.12||Math.abs(la)>0.4){ // kanyar: oda lép, ahol a következő érintésnél találkozik a labdával; a csípője közben nyílik az új irányba
   const T=D.Tm||0.3,r=clamp(T-D.t,0.13,0.5),k=vb>0.1?Math.max(0.35,1-(D.dec||3)*r/2/vb):1,x=(rx+D.vx*k*r-g[0]*0.4)/r,z=(rz+D.vz*k*r-g[1]*0.4)/r,l=hyp(x,z)||1,q=Math.min(l,Math.max(W,vb+1.5));o.want.set(x/l*q,0,z/l*q);const e=al>0.05?0.5:0.75;fx=ux*(1-e)+g[0]*e;fz=uz*(1-e)+g[1]*e;if(hyp(fx,fz)<0.15){fx=o.cfx-o.cfz*0.5;fz=o.cfz+o.cfx*0.5}}
  else{const c=clamp(la*4.5,-2.6,2.6),q=al<0.12?Math.min(W,Math.max(0.6,vb*0.75)):W;o.want.set(g[0]*q-g[1]*c,0,g[1]*q+g[0]*c);fx=g[0];fz=g[1]}}
 else{if(d>0.62){const q=Math.min(7,vb+1.4+d);o.want.set(ux*q,0,uz*q)}if(g){fx=g[0];fz=g[1]}else if(d<0.2){fx=o.cfx;fz=o.cfz}}
 const a0=Math.atan2(o.cfx,o.cfz),da=wrapA(Math.atan2(fx,fz)-a0),m=(8.5+((o.st.dri??70)-70)*0.05)*dt,a=a0+clamp(da,-m,m);o.cfx=Math.sin(a);o.cfz=Math.cos(a)}
function dribble(o,dt){const b=ball.pos,D=DRB,s=hyp(o.vel.x,o.vel.z),dx=o.crT>0?o.cfx:o.dir.x,dz=o.crT>0?o.cfz:o.dir.z,fr=0.46,X=o.pos.x+dx*fr,Z=o.pos.z+dz*fr;ball.sn=null;if(o.rbT>0){o.rbT-=dt;const k=Math.exp(-dt*1.6);o.vel.x*=k;o.vel.z*=k;rbBall(o,clamp(1-o.trT/RB.D,0,RB.go));D.o=null;D.t=0;D.pl=null;if(o.rbT<=0||!(o.trT>0)){o.rbT=0;if(state==='play')rbGo(o)}return}if(o.hhT>0){o.hhT-=dt;hhBall(o,clamp(1-o.trT/HH2.D,0,1));D.o=o;D.t=0;D.pl=null;D.vx=o.vel.x;D.vz=o.vel.z;if(o.hhT<=0||!(o.trT>0)){o.hhT=0;o.psT=0.7;o.psG=1;o.boostT=0.4;o.bdx=dx;o.bdz=dz}return}if(D.o!==o){if(!(D.vy>0))D.vy=0;D.o=o;D.vx=o.vel.x;D.vz=o.vel.z;D.t=0;D.pl=null}
 let rx=b.x-o.pos.x,rz=b.z-o.pos.z,d=hyp(rx,rz);
 if(d>2.7&&state==='play'&&D.t>0){ball.owner=null;ball.vel.set(D.vx,0,D.vz);ball.target=o;ball.tgT=0;D.o=null;D.pl=null;o.kq=null;return} // túl messzire engedte: szabad labda
 if(d>2.7||state!=='play'){b.set(X,R,Z);D.vx=o.vel.x;D.vz=o.vel.z;D.t=0;D.pl=null}
 D.t+=dt;{const v0=hyp(D.vx,D.vz),dec=(s>6?4.6:s>3?3.6:2.8)*(0.6+0.4*rollK());if(v0>0.01&&b.y<R+0.05){const k=Math.max(0,v0-dec*dt)/v0;D.vx*=k;D.vz*=k}D.dec=dec}
 b.x+=D.vx*dt;b.z+=D.vz*dt;rx=b.x-o.pos.x;rz=b.z-o.pos.z;d=hyp(rx,rz)||0.01;if(o.psT>0)o.psT-=dt;
 if(o.kq&&kqTick(o,dt,d))return;
 if(b.y<0.35&&!(o.kq&&o.kq.t>o.kq.L-0.07))drbPlan(o,dt,rx,rz,d,s,dx,dz);
 if(b.y>R+0.01||D.vy>0){D.vy=(D.vy||0)-G*dt;b.y+=D.vy*dt;if(b.y<=R){b.y=R;D.vy=D.vy<-1.6?-D.vy*0.35:0}}else{b.y=R;D.vy=0}D.mx=Math.max(D.mx,hyp(b.x-o.pos.x,b.z-o.pos.z));ball.vel.set(D.vx,0,D.vz);ball.w.set(D.vz/R,0,-D.vx/R);spinVis(dt)}
// Egy érintés: kiválasztja a lábat, odanyúl, és a labda csak a tényleges találkozáskor kap új sebességet
function drbPlan(o,dt,rx,rz,d,s,dx,dz){const D=DRB,b=ball.pos,P=D.pl,dri=o.st.dri??o.st.pas??70;
 if(P){P.t+=dt;const q=inLine(o,drbVel(o,P,s,d,dri));P.nx=q[0]-D.vx;P.nz=q[1]-D.vz;const l=hyp(P.nx,P.nz)||1;P.nx/=l;P.nz/=l;if(P.t<P.T)return;const f=o.knees?footAt(o,P.i):null,e=f?Math.hypot(f.x-b.x,f.y-b.y,f.z-b.z):0;if(e<0.31){D.vx=q[0];D.vz=q[1];D.t=0;D.n++;D.fd=e;D.fm=Math.max(D.fm,e);D.k=P.k;D.Tm=P.Tm||0.3;o.tch={t:0,i:P.i,nx:P.nx,nz:P.nz,x:b.x,z:b.z,k:P.k};D.pl=null}else if(P.t>P.T+0.16){D.ms++;D.pl=null}return}
 const v0=hyp(D.vx,D.vz),g=o.cg,W=o.cW||0,near=hyp(rx+(D.vx-o.vel.x)*0.09,rz+(D.vz-o.vel.z)*0.09);if(D.t<(D.k==='u'?0.4:0.13)||near>0.74)return;const al=rx*dx+rz*dz,la=-rx*dz+rz*dx;let k='';if(!(o.crT>0)&&!o.psG)return;
 if(o.psG){o.psG=0;k='u'}else if(!o.crT){return}
 else if(g&&W>0.3){const cx=v0>0.8?D.vx/v0:rx/d,cz=v0>0.8?D.vz/v0:rz/d,th=Math.acos(clamp(cx*g[0]+cz*g[1],-1,1)),vr=(D.vx-o.vel.x)*g[0]+(D.vz-o.vel.z)*g[1],ag=rx*g[0]+rz*g[1];if(th>0.5&&D.t>0.17)k=th>2?'drag':'cut';else if(th<=0.42&&vr<0.25&&ag<0.62)k='push'}
 else if(v0>0.45)k='stop';else if(D.t>0.3&&al<(o.shT>0?0.05:0.12)&&d<0.7||D.t>0.3&&d<0.2)k='roll';
 if(!k)return;const lx=-la,ex=g?-(-g[0]*dz+g[1]*dx):0; // melyik láb: amelyik közelebb van; középen a belső fordít nagyot, a külső kicsit
 let i=lx>0?1:0;if(Math.abs(lx)<(s>1.5&&k==='push'?0.2:0.11))i=k==='push'||k==='u'?swingFoot(o,s,0.075):k==='cut'&&Math.abs(ex)>0.6?(ex>0?0:1):ex>0?1:0;D.pl={k,i,t:0,T:k==='push'?0.075:0.095,nx:dx,nz:dz};stepFor(o,i,s,D.pl.T)}
// A vonal mellett a pályán belül tartja: olyan lökést ad, amitől a labda nem megy ki
function inLine(o,v){const b=ball.pos,T=0.45,X=HW-0.5,Z=HH-0.5;if(Math.abs(b.x+v[0]*T)>X&&b.x*v[0]>0)v[0]=Math.sign(b.x)*Math.max(0,X-Math.abs(b.x))/T;if(Math.abs(b.z+v[1]*T)>Z&&b.z*v[1]>0)v[1]=Math.sign(b.z)*Math.max(-0.4,Z-Math.abs(b.z))/T;return v}
// Mekkora és milyen irányú lökést ad az érintés: a cselezőkészség szabja meg az élességet és a pontosságot
function drbVel(o,P,s,d,dri){const D=DRB,b=ball.pos,v0=hyp(D.vx,D.vz),W=o.cW||0,g=o.cg||[o.cfx,o.cfz],close=o===user&&(btn.b2||charge>0)||nearestOpp(o).d<1.9,er=(100-dri)*0.0035;P.e=P.e??rnd(-1,1);
 if(P.k==='stop')return[o.vel.x*0.25,o.vel.z*0.25];
 if(P.k==='roll'){const x=o.pos.x+g[0]*0.46-b.x,z=o.pos.z+g[1]*0.46-b.z,l=hyp(x,z)||1,v=Math.min(2.2,l*3.2);return[x/l*v,z/l*v]}
 if(P.k==='u')return[g[0]*(s+3.7),g[1]*(s+3.7)];
 if(P.k==='push'&&v0>0.8&&(D.vx*g[0]+D.vz*g[1])/v0<0.9)P.k=o.cg&&W>0.3?'cut':'stop'; // közben meggondolta magát
 if(P.k==='push'){const n=s>6.3&&!close&&(o!==user||btn.b5||keys.ShiftLeft)?2:1,T=clamp(n*stride(s)/Math.max(s,1.5)*(1.32-dri*0.0042),0.22,1.1),q=D.dec*T/2*(close?0.6:1)+(W>s+1?Math.min(1.2,(W-s)*0.25):0),X=o.pos.x+g[0]*0.46,Z=o.pos.z+g[1]*0.46,c=(-(X-b.x)*g[1]+(Z-b.z)*g[0])*0.6/T+P.e*er*s*0.5,sg=o.vel.x*g[0]+o.vel.z*g[1];return[g[0]*(Math.max(sg,0.8)+q)-g[1]*c,g[1]*(Math.max(sg,0.8)+q)+g[0]*c]}
 // fordító érintés: a lendületét nem tudja eldobni, ezért oda küldi a labdát, ahová T idő múlva ő maga is odaér; nagy tempónál több érintésből fordul
 const T=(close?0.36:0.42)-(dri-75)*0.002,wx=g[0]*W-o.vel.x,wz=g[1]*W-o.vel.z,wl=hyp(wx,wz)||1,A=Math.min(10.5,wl/T),px=o.vel.x*T+wx/wl*A*T*T/2,pz=o.vel.z*T+wz/wl*A*T*T/2,sd=P.i===1?0.16:-0.16;let x=(o.pos.x+px+g[0]*0.5+g[1]*sd-b.x)/T,z=(o.pos.z+pz+g[1]*0.5-g[0]*sd-b.z)/T;const l=hyp(x,z)||1,v=Math.min(l+D.dec*T/2,W+2.2);[x,z]=rotV(x/l*v,z/l*v,P.e*er);P.Tm=T;return[x,z]}
