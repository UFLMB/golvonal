// PITCH11 – Becsúszás, labdaérintés, cselek testhelyzete valódi meccsfotók alapján (csak látvány; a talajt és a labdát valódi ponton éri)
const mvV=new THREE.Vector3(),mvQ=new THREE.Quaternion(),mvR=new THREE.Quaternion(),mvD=new THREE.Vector3(0,-1,0);
const mvIn=(p,x,y,z)=>mvV.set(x,y,z).normalize().applyQuaternion(mvQ.copy(p.b.quaternion).invert());
// Végtag a játékos saját terében adott irányba (x jobbra-balra, y fel, z előre), a törzs dőlésétől függetlenül
function legW(p,i,w,t,s){const a=mvIn(p,...t).toArray(),b=mvIn(p,...s).toArray();legMix(p,i,w,...a,...b)}
function armW(p,i,w,x,y,z,el){const v=mvIn(p,x,y,z);mvR.setFromUnitVectors(mvD,v);p.arms[i].quaternion.slerp(mvR,w);p.elbows[i].rotation.x+=(el-p.elbows[i].rotation.x)*w}
// Becsúszás: csípő a füvön, a támadó láb nyújtva, a másik behajtva alatta; hátul az egyik kar támaszkodik, a másik egyensúlyoz; aztán a behajtott lábról áll fel
function slidePose(p,dt){if(p.slideT>0){if(!(p.slP>0)){p.slP=0.001;const c=Math.cos(p.g.rotation.y),s=Math.sin(p.g.rotation.y),x=ball.pos.x-p.pos.x,z=ball.pos.z-p.pos.z;p.slI=x*c-z*s>0?1:0}p.slP+=dt;p.slE=0}else if(p.slP>0)p.slE=(p.slE||0)+dt;else return;
 const up=ez(((p.slE||0)-0.12)/0.46),w=ez(p.slP/0.13)*(1-up),i=p.slI,o=1-i,s=i?1:-1,k=(p.h||1.8)/1.8,H=0.94*k,b=p.b;if(up>=1||p.fallT>0||p.out){p.slP=p.slE=0;p.slW=0;return}p.slW=w;
 const a=-0.86+0.03*Math.sin(p.slP*19),L=(q,v)=>q+(v-q)*w;b.rotation.x=L(b.rotation.x,a);b.rotation.z=L(b.rotation.z,s*0.2);b.rotation.y=L(b.rotation.y,-s*0.3);
 const hip=0.15*k;b.position.y=L(b.position.y,hip-H*Math.cos(a));b.position.z=L(b.position.z,-H*Math.sin(a)-0.12);
 const rk=Math.sin(up*Math.PI);b.rotation.x+=0.5*rk;b.position.y-=0.22*rk;
 legW(p,i,w,[s*0.10,-0.10,1],[s*0.06,-0.05,1]);legW(p,o,w,[-s*0.55,-0.10,0.72],[s*0.42,-0.07,-0.82]);
 armW(p,o,w,-s*0.78,-0.42,-0.5,-0.12);armW(p,i,w,s*0.62,0.72,-0.12,-0.5);if(p.head){p.head.rotation.x+=(0.42-p.head.rotation.x)*w;p.head.rotation.y*=1-w}
 if(rk>0.05){legW(p,o,rk*0.7,[-s*0.15,-0.85,0.5],[0,-0.45,-0.9]);legW(p,i,rk*0.7,[s*0.1,-0.35,0.92],[0,-1,-0.12])}}
// Labdaérintés: a láb a labda pontjára nyúl (belsővel, külsővel vagy csüddel), aztán visszatér a futásba
function touchLeg(p,dt){const T=p.tch;if(!T)return;T.t+=dt;if(T.t>0.2||ball.owner!==p||p.slideT>0||p.kickT>0||p.stun>0||p.trT>0){p.tch=null;return}const w=Math.sin(clamp(T.t/0.2,0,1)*Math.PI);legTo(p,T.i,T.x+(ball.pos.x-T.x)*0.35,T.z+(ball.pos.z-T.z)*0.35,0.07,w*0.85)}
// Átlépős csel: a láb ténylegesen megkerüli a labdát, a váll az ellenkező oldalra csal, a csípő süllyed
function feintPose(p){if(!(p.trT>0)||p.trK!=='s'||!p.knees)return;const t=clamp(1-p.trT/p.trD,0,1),q=Math.sin(t*Math.PI),s=p.trS||1,i=s>0?1:0,b=p.b,c=Math.cos(p.g.rotation.y),n=Math.sin(p.g.rotation.y),u=clamp(t/0.62,0,1),A=-0.4+u*3.4,lx=Math.cos(A)*-0.30*s,lz=0.46+Math.sin(A)*0.24,X=p.pos.x+lx*c+lz*n,Z=p.pos.z-lx*n+lz*c,w=t<0.62?ez(t/0.12):1-ez((t-0.62)/0.3);
 b.rotation.x*=1-0.55*q;b.rotation.z=b.rotation.z*(1-0.6*q)-s*0.2*Math.sin(clamp(t/0.6,0,1)*Math.PI);b.rotation.y+=s*0.3*q;b.position.y-=0.09*q;legTo(p,i,X,Z,0.10+0.16*Math.sin(u*Math.PI),w);
 armW(p,0,0.6*q,-0.85,-0.45,0.15,-0.5);armW(p,1,0.6*q,0.85,-0.45,0.15,-0.5);if(p.head)p.head.rotation.x+=0.2*q}
// Álló szerelés: a támaszláb a labda mellett, a szerelő láb belsővel, kifordítva megy bele
function blockPose(p){if(!(p.trT>0)||p.trK!=='p'||!p.knees)return;const t=clamp(1-p.trT/p.trD,0,1),q=Math.sin(t*Math.PI),d=hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z),c=Math.cos(p.g.rotation.y),n=Math.sin(p.g.rotation.y),lx=(ball.pos.x-p.pos.x)*c-(ball.pos.z-p.pos.z)*n,i=lx>0?1:0,s=i?1:-1;p.b.position.y-=0.1*q;p.b.rotation.x+=(0.3-p.b.rotation.x)*0.8*q;legTo(p,1-i,p.pos.x-s*0.13*c-0.1*n,p.pos.z+s*0.13*n-0.1*c,0.07,q*0.9);if(d<1.35)legTo(p,i,ball.pos.x,ball.pos.z,0.09,q*0.9);p.legs[i].rotateY(s*0.35*q);armW(p,1-i,0.55*q,-s*0.8,-0.5,0.3,-0.5);armW(p,i,0.45*q,s*0.7,-0.6,-0.35,-0.5)}
// ---- Szivárványcsel: a hátsó láb a vádlin felgurítja a labdát, a sarok hátulról átemeli a fej fölött ----
const RB={D:0.62,go:0.42};
// A labda helye a játékos terében, felemelés előtt (t: 0..go): előre, oldalra, magasság
function rbAt(t){const a=ez(t/0.17),b=ez((t-0.15)/(RB.go-0.15));return[0.46+(-0.03-0.46)*a-0.2*b,0.02,R+0.33*b]}
function rbBall(p,t){const o=rbAt(t),n=p.dir.x,c=p.dir.z;ball.pos.set(p.pos.x+n*o[0]+c*o[1],o[2],p.pos.z+c*o[0]-n*o[1])}
function rbowPose(p){const t=clamp(1-p.trT/p.trD,0,1),b=p.b,c=Math.cos(p.g.rotation.y),n=Math.sin(p.g.rotation.y),o=rbAt(Math.min(t,RB.go)),w=ez(t/0.1)*(1-ez((t-0.42)/0.16)),h=ez((t-0.36)/0.12)*(1-ez((t-0.72)/0.28)),q=Math.sin(t*Math.PI),at=(z,x)=>[p.pos.x+n*z+c*x,p.pos.z+c*z-n*x];
 b.rotation.x+=(0.42-b.rotation.x)*0.85*q;b.rotation.z*=1-q;b.position.y+=-0.08*w+0.12*h;
 const F=at(0.2,-0.05),K=at(o[0]-0.13,0.05);legTo(p,0,F[0],F[1],0.07,w);legTo(p,1,K[0],K[1],Math.max(0.08,o[2]-0.02),w);
 legW(p,0,h,[-0.05,-0.97,0.12],[0,0.12,-1]);legW(p,1,h*0.6,[0.08,-0.95,0.3],[0,-0.8,-0.6]);
 armW(p,0,0.7*q,-0.85,-0.35,-0.35,-0.45);armW(p,1,0.7*q,0.85,-0.35,-0.35,-0.45);if(p.head){p.head.rotation.x+=(t<RB.go?0.15:-0.55)*q;p.head.rotation.y+=0.55*w}}
// Saroktól sarokig: az elöl lévő láb túllép a labdán és a sarkával visszahúzza, a hátsó láb belsővel azonnal előrelöki, ő pedig kilő
const HH2={D:0.52};
function hhAt(t){const a=ez((t-0.26)/0.2),b=ez((t-0.5)/0.34);return[0.44-0.66*a+1.12*b,0.03-0.02*a]}
function hhBall(p,t){const o=hhAt(t),n=p.dir.x,c=p.dir.z;ball.pos.set(p.pos.x+n*o[0]+c*o[1],R,p.pos.z+c*o[0]-n*o[1])}
function heelPose(p){const t=clamp(1-p.trT/p.trD,0,1),q=Math.sin(t*Math.PI),b=p.b,c=Math.cos(p.g.rotation.y),n=Math.sin(p.g.rotation.y),o=hhAt(t),at=(z,x)=>[p.pos.x+n*z+c*x,p.pos.z+c*z-n*x];
 const over=ez(t/0.22),back=ez((t-0.24)/0.2),w1=ez(t/0.1)*(1-ez((t-0.5)/0.2)),K=at(0.26+0.44*over-0.62*back,0.07-0.02*over); // elülső láb: át a labda fölött, sarokkal vissza
 legTo(p,1,K[0],K[1],0.09+0.17*Math.sin(over*Math.PI)*(1-back),w1);
 const w0=ez((t-0.08)/0.14)*(1-ez((t-0.8)/0.2)),P=t<0.48?at(-0.42,-0.06):at(o[0]-0.17,-0.03);legTo(p,0,P[0],P[1],t<0.48?0.1:0.09+0.1*ez((t-0.7)/0.2),w0);if(t>0.42&&t<0.85)p.legs[0].rotateY(-0.6*Math.sin((t-0.42)/0.43*Math.PI));
 b.rotation.x+=((t<0.5?0.1:0.4)-b.rotation.x)*0.6*q;b.rotation.y+=(0.22*Math.sin(t*Math.PI*2)-b.rotation.y*0.4)*0.5*q;b.position.y-=0.05*q;
 armW(p,0,0.6*q,-0.75,-0.5,0.35-0.8*back,-0.6);armW(p,1,0.6*q,0.75,-0.5,-0.45+0.8*back,-0.6);if(p.head)p.head.rotation.x+=0.28*q}
// Elhúzás: külsővel messzire löki, aztán mélyen, váll előre, nagy karmunkával sprintel utána
function pushPose(p){const t=clamp(1-p.trT/p.trD,0,1),q=Math.sin(t*Math.PI),k=ez(t/0.12)*(1-ez((t-0.28)/0.2)),b=p.b,c=Math.cos(p.g.rotation.y),n=Math.sin(p.g.rotation.y),z=0.3+0.5*ez((t-0.05)/0.3);legTo(p,1,p.pos.x+n*z+c*0.05,p.pos.z+c*z-n*0.05,0.09+0.1*ez((t-0.2)/0.2),k);if(k>0.01)p.legs[1].rotateY(-0.3*k);
 b.rotation.x+=(0.46-b.rotation.x)*0.8*q;b.position.y-=0.04*q;armW(p,0,0.7*k,-0.35,-0.5,0.75,-1.2);armW(p,1,0.7*k,0.4,-0.55,-0.75,-1)}
// Rúgás: a lengő láb a labda valódi helyét találja el, a támaszláb mellette áll
function strikePose(p){const K=p.kp;if(!K||!(p.kickT>0)||K[1]>1.1||p.kK==='head')return;const t=clamp(1-p.kickT/(p.kD||0.3),0,1),w=t<0.34?1-ez((t-0.12)/0.22)*1:0;if(w<=0)return;const i=p.foot!==0?1:0,d=hyp(K[0]-p.pos.x,K[2]-p.pos.z);if(d>1.35)return;const f=p.kK==='pass'?0.1:0.14,l=d||1;legTo(p,i,K[0]-(K[0]-p.pos.x)/l*f,K[2]-(K[2]-p.pos.z)/l*f,Math.max(0.09,K[1]),w)}
function movesTick(p,dt){if(!p.knees)return;strikePose(p);touchLeg(p,dt);feintPose(p);if(p.trT>0){if(p.trK==='r')rbowPose(p);else if(p.trK==='l')heelPose(p);else if(p.trK==='u')pushPose(p)}blockPose(p);slidePose(p,dt);if(p.ftT>0&&(p.ftT-=dt)<=0){p.ftT=0;if(ball.owner===p&&state==='play'){p.dir.set(p.bdx,0,p.bdz);p.boostT=0.36;p.immune=Math.max(p.immune,0.5);DRB.t=9;}}}
