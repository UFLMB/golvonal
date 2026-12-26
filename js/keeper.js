// PITCH11 – Kapus: vetődés, kijövetel, beadás, kidobás, döntések
// A vetődés látványa: iránya, a labda magassága (dvH) és távolsága (dvS) szerint; dvA az eltelt idő
function gkDive(p,tz,ty){p.gt=tz;p.diveDir=Math.sign(tz-p.pos.z)||1;p.dvA=0.001;p.dvH=clamp(ty,R,GH);p.dvS=clamp(Math.abs(tz-p.pos.z)/2.4,0.3,1)}
const ez=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// Lépés a labda felé -> súlypont le -> a labda felőli láb ellöki -> átlós repülés (magas) vagy oldalra dőlés behajló térddel (alacsony) -> érkezés -> felállás
function divePose(p,dt){if(p.dvA<=0.0011){p.dvX=p.pos.x;p.dvZ=p.pos.z;p.dvO=0;p.dvX0=1;p.dv1=p.dvH>1.3&&p.dvS>0.85&&Math.random()<0.55}const T=p.dvA+=dt,b=p.b,L=p.legs,K=p.knees,A=p.arms,E=p.elbows;if(T>1.75){p.dvA=0;b.position.x=0;return}
 const side=-Math.sin(p.g.rotation.y)*p.diveDir>0?1:-1,bot=side>0?1:0,top=1-bot,lo=clamp(1-(p.dvH-0.3)/0.7,0,1),hi=clamp((p.dvH-1.1)/0.9,0,1),has=ball.owner===p,S=p.dvS;
 const to=0.25-0.05*lo,la=ez((T-(0.46-0.17*lo))/0.17),up=ez((T-1.1)/0.6),mid=Math.sin(up*Math.PI),A0=1.18+0.27*lo-0.12*hi,a=(0.26*ez(T/0.14)+(A0-0.26)*ez((T-0.1)/0.3)+(1.52-A0)*la)*(1-up);
 const dip=ez(T/0.15)*(1-ez((T-0.15)/0.15)),fly=Math.sin(clamp((T-to+0.05)/0.46,0,1)*Math.PI)*(0.4+0.42*hi-0.38*lo)*(0.45+0.55*S),by=Math.max(fly,0.19*Math.sin(Math.min(a,1.57)))-0.17*dip-0.2*mid;
 const w=ez(T/0.08)*(1-ez((T-1.5)/0.25)),m=(o,k,v)=>{o[k]+=(v-o[k])*w};
 b.rotation.z=-side*a;b.rotation.y=0;m(b.rotation,'x',0.1*(1-up)+0.22*dip+0.55*mid);b.position.y=by*(1-ez((T-1.6)/0.15));b.position.x=-side*0.3*ez(T/0.2)*(1-ez((T-0.2)/0.24));
 m(L[bot].rotation,'x',-1.05*mid);m(K[bot].rotation,'x',0.12+1.5*mid);m(L[top].rotation,'x',-0.7*mid);m(K[top].rotation,'x',0.2+1.3*mid);
 // lábak a vetődés síkjában: szög a függőlegestől (0 = lefelé, 1.57 = vízszintesen hátrafelé), előre-hátra, térdhajlás
 const fw=w*(1-ez((T-1)/0.3)),dir=(i,q,g,f,s,t)=>{const v=(n,z)=>{const c=Math.sqrt(1-z*z),X=-Math.sin(n)*c*side,Y=-Math.cos(n)*c,C=Math.cos(side*a),N=Math.sin(-side*a);return[C*X+N*Y,-N*X+C*Y,z]};legMix(p,i,q,...v(g,f),...v(s,t))},r=ez((T-to)/0.22),kn=Math.sin(clamp((T-0.14)/0.3,0,1)*Math.PI)*(1-lo);
 const hy=clamp((by+0.94*Math.cos(a))/0.93,0.06,1),gl=Math.acos(hy); // ennyire dőlve ér a talp a földre
 const T1=(1-la)*((a+0.16*hi)*(1-lo)+Math.min(gl,1.5)*lo-0.75*kn)+1.5*la,T2=(1-la)*((a+0.34)*(1-lo)+Math.min(gl,1.5)*lo+0.35*kn)+1.42*la;dir(top,fw,T1,clamp(-0.12*r*(1-la)+0.72*kn+0.12*la,-0.9,0.9),T2,-0.2*r*(1-lo)-0.45*kn-0.05*la);
 dir(bot,fw,(a-0.2)*(1-lo)+0.72*lo*(1-la)+1.12*lo*la,0.14*(1-lo)*la+0.62*lo*r,(a+0.12)*(1-lo)+1.42*lo,-0.12-0.4*lo*r-0.25*la*(1-lo));
 // talajfogás: a távoli láb helyben tol, a labda felőli kilép, megtámaszt és onnan rúgja el magát
 const X=(i,d,f,y,q)=>{q*=ez(T/0.1);if(q>0)legTo(p,i,p.dvX-Math.sign(p.dvX)*f,p.dvZ+p.diveDir*d,y,q)},st=ez(T/0.11);X(top,-0.16,0.02,0.03*ez((T-0.08)/0.1),1-ez((T-0.12-0.12*lo)/0.1));X(bot,0.14+(0.22+0.34*S)*st,0.16*st,0.13*Math.sin(st*Math.PI),1-ez((T-to)/0.11));
 // karok: lendület lentről, aztán két kéz párhuzamosan a labdáért; nagy nyújtózásnál fél kézzel
 p.dvO+=((p.dv1&&!has?1:0)*ez((T-0.18)/0.16)*(1-la)-p.dvO)*Math.min(1,dt*22);const go=ez((T-0.06)/0.27),O=p.dvO,rel=has?ez((T-0.4)/0.2):la*0.5+up*0.5,x=(-2.88+0.3*lo)*go*(1-(has?rel:up))-(has?1.15*rel:0.5*mid)+0.35*dip*(1-go),sp=has?-0.17:0.1+0.12*la*(1-up);
 if(has){m(A[0].rotation,'y',0.42*rel);m(A[1].rotation,'y',-0.42*rel)}m(A[0].rotation,'z',-sp-(top?0:0.55*O));m(A[1].rotation,'z',sp+(top?0.55*O:0));m(A[top].rotation,'x',x*(1-0.93*O));m(A[bot].rotation,'x',x+0.18*go*(1-up)*(has?1-rel:1));const e=has?-0.08-1.45*rel:-0.08-0.5*rel-0.7*dip*(1-go);m(E[0].rotation,'x',e-(top?0:0.3*O));m(E[1].rotation,'x',e-(top?0.3*O:0))}
// Szétdobott kéz-láb közeli lövésnél: 'star' = felugrik csillag alakban, 'block' = fél térdre ereszkedik, a másik lábát kinyújtja
function gkSpread(p,z,y){p.spX=p.dir.x;p.spZ=p.dir.z;p.spA=0.001;p.spK=y>0.85?'star':'block';p.diveDir=Math.sign(z-p.pos.z)||1}
function spreadPose(p,dt){const T=p.spA+=dt;if(T>1||p.dvA>0){p.spA=0;return}const w=ez(T/0.11)*(1-ez((T-0.6)/0.4)),b=p.b,L=p.legs,K=p.knees,A=p.arms,E=p.elbows,m=(o,k,v)=>{o[k]+=(v-o[k])*w},side=-Math.sin(p.g.rotation.y)*p.diveDir>0?1:0,ot=1-side,sg=side?1:-1;
 if(p.spK==='star'){b.position.y=Math.sin(clamp(T/0.55,0,1)*Math.PI)*0.3;m(b.rotation,'x',-0.06);b.rotation.z=-sg*0.12*w;for(const i of[0,1]){const q=i?1:-1;m(L[i].rotation,'z',q*0.78);m(L[i].rotation,'x',-0.25);m(K[i].rotation,'x',0.3);m(A[i].rotation,'z',q*(i===side?1.95:1.6));m(A[i].rotation,'x',-0.25);m(E[i].rotation,'x',-0.12)}}
 else{b.position.y=-0.43*(p.h||1.8)/1.8*w;m(b.rotation,'x',0.22);b.rotation.z=-sg*0.2*w;m(L[side].rotation,'z',sg*1.22);m(L[side].rotation,'x',-0.3);m(K[side].rotation,'x',0.08);m(L[ot].rotation,'z',-sg*0.32);m(L[ot].rotation,'x',-0.25);m(K[ot].rotation,'x',1.75);for(const i of[0,1]){const q=i?1:-1;m(A[i].rotation,'z',q*(i===side?0.95:1.25));m(A[i].rotation,'x',-0.4);m(E[i].rotation,'x',-0.1)}}}
// Hol van a fogott labda a fekvő, felálló kapusnál
const hbA=new THREE.Vector3(),hbB=new THREE.Vector3();
function heldBall(o){const k=-o.elbows[0].position.y/0.29;o.g.position.copy(o.pos);o.g.updateMatrixWorld(true);o.elbows[0].localToWorld(hbA.set(0,-0.33*k,0.05));o.elbows[1].localToWorld(hbB.set(0,-0.33*k,0.05));return[(hbA.x+hbB.x)/2,clamp((hbA.y+hbB.y)/2,R+0.02,2.7),(hbA.z+hbB.z)/2]}
// Tizenegyes ellened: te választod, merre vetődjön a kapusod (húzás, botkormány vagy nyilak; képernyő szerinti irány)
let penSel=null,penUI='';
const penDef=()=>ball.pen&&setType==='pen'&&!!setTaker&&setTaker.team===1&&!autoOn&&(!PLK||PLK.role==='GK')&&(state==='set'||(state==='play'&&ball.shot&&!ball.owner));
function penPick(x){if(!penDef())return;const k=teams[0][0];if(k.dvA>0)return;penSel=x;k.guess=x*Math.sign(setDir0.x)*(gkPV()?-1:1)}
function penTick(){const on=penDef();if(on){const x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);if(x)penPick(x);else if(keys.KeyS||keys.ArrowDown)penPick(0)}
 const h=on?`<small>${penSel===null?(touch?'SWIPE TO CHOOSE YOUR DIVE':'← ↓ → CHOOSE YOUR DIVE'):'KEEPER'}${gkTell()&&setTaker.lean?` · HE LOOKS ${setTaker.lean*Math.sign(setDir0.x)*(gkPV()?-1:1)<0?'LEFT':'RIGHT'}`:''}</small><div>${[[-1,'◀ LEFT'],[0,'STAY'],[1,'RIGHT ▶']].map(([v,l])=>`<b class="${penSel===v?'on':''}">${l}</b>`).join('')}</div>`:'';if(h!==penUI){penUI=h;const e=$('pdv');e.innerHTML=h;e.style.display=on?'block':'none'}}
{const P=new Map();addEventListener('pointerdown',e=>{if(penDef())P.set(e.pointerId,[e.clientX,e.clientY])},true);
 addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];if(hyp(dx,dy)<26)return;penPick(Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):0);P.set(e.pointerId,[e.clientX,e.clientY])},true);
 for(const k of['pointerup','pointercancel'])addEventListener(k,e=>P.delete(e.pointerId),true)}
// Egy az egyben: van-e még mezőnyjátékos a labda és a kapu között
function gkAlone(p){const o=ball.owner,gx=-AD[p.team]*HW,b=ball.pos,dB=hyp(b.x-gx,b.z);if(!o||o.team===p.team||dB>27)return false;for(const q of teams[p.team]){if(q.out||q===p||q.stun>0.2)continue;const d=hyp(q.pos.x-gx,q.pos.z);if(d>dB-0.8)continue;const k=(q.pos.x-gx)*(b.x-gx)+q.pos.z*b.z,u=k/(dB*dB||1);if(hyp(q.pos.x-gx-(b.x-gx)*u,q.pos.z-b.z*u)<3)return false}return true}
const HD={dive:0.36}; // vetődve ritkábban fogja meg, inkább kiüti
const SP={w:1.35,reach:0.45,miss:0.1}; // szétdobott kéz-láb: mekkora sávban, mennyivel ér tovább
const O1={gap:4.4,far:0.3,max:8,sm:2.9,win:14,w:0.6}; // kijövetel: távolság a labdától, vetődés a lábra
const nearestTo=(L,x,z)=>{let d=99;for(const q of L)if(!q.out)d=Math.min(d,hyp(q.pos.x-x,q.pos.z-z));return d};
function gkOut(p){const o=ball.owner,ad=AD[p.team],gx=-ad*HW,b=ball.pos,dB=hyp(b.x-gx,b.z)||1,ux=(b.x-gx)/dB,uz=b.z/dB,dK=hyp(b.x-p.pos.x,b.z-p.pos.z);
 if(dK<O1.sm&&!(p.smT>0)&&!(p.dvA>0)&&!(o.immune>0)){p.smT=2.2;p.diveT=0.9;gkDive(p,b.z+o.vel.z*0.3,0.2);if(Math.random()<0.5)say(`${p.name} spreads himself at ${o.name}'s feet!`,true)}
 if(dK<O1.sm+0.2||(p.smT>1.6))return[b.x+o.vel.x*0.12,b.z+o.vel.z*0.24,7.4]; // rámegy a labdára
 const T=dB>17?dB*O1.far:Math.min(O1.max,Math.max(dB-O1.gap,1.4)),cl=dB>17?5.2:6.2;return[gx+ux*T,uz*T,cl]}
function gkAI(p){if(p.smT>0)p.smT-=1/60;const ad=AD[p.team],gx=-ad*HW,b=ball.pos;let tx=gx+ad*1.2,tz=clamp(b.z*0.35,-GW+0.5,GW-0.5),sp=6,crs;if(Math.abs(b.x-gx)>40){const T=clock*2.6+p.team*3;tx=gx+ad*(3.2+1.6*Math.sin(T*0.7));tz=2.2*Math.sin(T);sp=1.6}
 if(ball.pen&&!ball.owner){tx=gx+ad*0.3;tz=p.guess*GW*0.78;sp=p.react*0.8;if(ball.vel.x*ad<-4&&Math.abs(tz-p.pos.z)>0.5&&!(p.dvA>0)){const t=(gx-b.x)/ball.vel.x;if(t<0.42)p.diveT=0.9,gkDive(p,tz,b.y+ball.vel.y*t-G*t*t/2)}}
 else if(!ball.owner&&ball.vel.x*ad<-4&&ball.shot&&ball.lastTouch!==p.team&&ball.sT<(ball.sD<8?Math.min(p.rt,0.1):p.rt)){tx=p.pos.x;tz=p.pos.z} // még nem reagált
 else if(!ball.owner&&ball.vel.x*ad<-4&&ball.shot&&ball.lastTouch!==p.team&&(p.pos.x-gx)*ad>2.2&&(b.x-p.pos.x)*ad>0){ // kint van: a saját vonalában állja el, átemelésnél hátrál
  const t=(p.pos.x-b.x)/ball.vel.x,z=b.z+ball.vel.z*t,y=b.y+ball.vel.y*t-G*t*t/2,d=Math.abs(z-p.pos.z);tx=p.pos.x;tz=z;sp=p.react*0.5;if(y>2.7){tx=gx+ad*0.6;tz=z*0.7;sp=5}else if(ball.sD<8&&d<SP.w&&t<0.4&&!(p.dvA>0)&&!(p.spA>0))gkSpread(p,z,y);
  else if(d>0.55&&d<3&&t<0.45&&!(p.dvA>0)&&!(p.spA>0)){if(d>1.1)p.diveT=0.9;gkDive(p,z,y)}}
 else if(!ball.owner&&!ball.shot&&ball.lastTouch!==p.team&&(crs=gkCross(p)))[tx,tz,sp]=crs;
 else if(!ball.owner&&ball.vel.x*ad<-4){const t=(gx-b.x)/ball.vel.x;if(t>0&&t<2){const own=ball.shot&&ball.lastTouch!==p.team;tz=clamp(b.z+ball.vel.z*t+ball.cz*t*t*0.5*(own?clamp(ball.sT*SV.read,0,1):1)+(own?(p.rerr||0)*Math.min(1,t*1.6):0),-GW-0.3,GW+0.3);sp=p.react*(own?SV.lat:1);if(ball.shot&&!(p.diveT>0)&&t<0.9){const d=Math.abs(tz-p.pos.z),ty=b.y+ball.vel.y*t-G*t*t/2;const q=own?simTo(b,ball.vel.x,ball.vel.y,ball.vel.z,[ball.w.x,ball.w.y,ball.w.z],p.pos.x+ad*0.28):null,cl=q&&Math.abs(q.z-p.pos.z)<0.85; // testközeli lövésre nem vetődik el mellőle
 if(cl&&!(ball.sD<8))return steer(p,p.pos.x,q.z,Math.min(sp,4));if(ball.sD<8&&d<SP.w&&t<0.4&&!(p.dvA>0)&&!(p.spA>0))gkSpread(p,tz,ty);else if(p.spA>0);else if(d>1.4){if(!own||t<0.32+0.1*d){p.diveT=0.9;gkDive(p,tz,ty)}}else if(d>0.7&&t<0.45&&!(p.dvA>0))gkDive(p,tz,ty)}}}
 else if(!ball.owner&&Math.abs(b.x-gx)<14&&Math.abs(b.z)<18&&hyp(b.x-p.pos.x,b.z-p.pos.z)<9&&hyp(ball.vel.x,ball.vel.z)<10){tx=b.x;tz=b.z;sp=7}
 else if(!ball.owner&&!ball.shot&&Math.abs(b.x-gx)<21&&Math.abs(b.z)<17&&(b.y<1.5||Math.abs(b.x-gx)<9)&&hyp(ball.vel.x,ball.vel.z)<15){const[mx,mz]=meetBall(p),k=hyp(mx-p.pos.x,mz-p.pos.z),n=nearestTo(teams[1-p.team],mx,mz);if(k/6.8+0.25<n/8){tx=mx;tz=mz;sp=7}} // kisöpri a mögöttes labdát, ha ő ér oda előbb
 else if(ball.owner&&gkAlone(p))[tx,tz,sp]=gkOut(p);
 if(p.team===0&&rushT>0&&!ball.pen&&Math.abs(b.x-gx)<38&&(!ball.owner||ball.owner.team===1)&&!ball.shot){tx=b.x;tz=b.z;sp=spd(p,true)}
 steer(p,tx,tz,sp)}
// Beadás: kiszámolja, hol ereszkedik elérhető magasságba, és eldönti, kijön-e érte (rúgásonként egyszer dönt)
function gkCross(p){const b=ball.pos,gx=-AD[p.team]*HW;if(b.y<1.4&&ball.vel.y<2)return null;if(p.crK!==ball.kid){p.crK=ball.kid;p.crP=null;let{x,y,z}=b,vx=ball.vel.x,vy=ball.vel.y,vz=ball.vel.z,t=0;const h=0.02,W0=ball.w;let dw=1;
  while(t<3){const q=Math.hypot(vx,vy,vz),K=kd(q)*q,wx=W0.x*dw,wy=W0.y*dw,wz=W0.z*dw,wl=Math.hypot(wx,wy,wz)*R,mg=wl>0.35*q?CM*0.35*q/wl:CM,ax=-K*vx+mg*(wy*vz-wz*vy),ay=-K*vy+mg*(wz*vx-wx*vz)-G,az=-K*vz+mg*(wx*vy-wy*vx);dw*=1-0.25*h;vx+=ax*h;vy+=ay*h;vz+=az*h;x+=vx*h;y+=vy*h;z+=vz*h;t+=h;if(vy<0&&y<2.8)break}
  const d=hyp(x-p.pos.x,z-p.pos.z);if(t>0.35&&Math.abs(x-gx)<8.5&&Math.abs(z)<8.5&&Math.abs(x)<HW&&d/6.2+0.3+0.06*nearCount(teams[1-p.team],x,z,3.5)<t&&d<8-1*nearCount(teams[1-p.team],x,z,3.5)&&Math.random()<0.88){const e=Math.random()<ERR.flap?rnd(1.1,1.7)*(Math.random()<0.5?-1:1):0;p.crP=[x-Math.sign(vx)*0.2,z-Math.sign(vz)*0.3+e,ball.kid]}}
 if(!p.crP)return null;const d=hyp(b.x-p.pos.x,b.z-p.pos.z);if(d<2.6&&b.y>2.2&&b.y<3.6&&ball.vel.y<1&&!(p.jumpT>0)&&!(p.acT>0)){p.jumpT=0.45;act1(p,'catchH',0.55)}return[p.crP[0],p.crP[1],6.9]}
const ERR={flap:0.06,spill:0.032,slip:0.02,scuff:0.03}; // ritka, emberi hibák
// Ököllel tisztázás tömegben: magasra, kifelé, oldalra
function gkFist(p){const b=ball.pos,sd=Math.sign(b.z)||(Math.random()<0.5?-1:1),a=rnd(0.15,0.95),q=rnd(10,15);gkTouch(p);act1(p,'fists',0.6);if(!(p.jumpT>0))p.jumpT=0.45;ball.vel.set(AD[p.team]*Math.cos(a)*q,rnd(5,7.5),sd*Math.sin(a)*q);ball.shot=false;thud(0.7);say(pick([`${p.name} punches it clear through the crowd!`,`Two fists from ${p.name}, and it’s away.`]))}
// Kézi kidobás: közelre gurít, távolabbra felső dobás. A lendítés végén engedi el
function gkThrow(p,m){const d=hyp(m.pos.x-p.pos.x,m.pos.z-p.pos.z),k=d<17?'bowl':'sling';p.thr={m,k,t:0.42};act1(p,k,0.84)}
function gkThrowTick(p,dt){const T=p.thr,m=T.m;p.want.set(0,0,0);faceTo(p,m.pos.x,m.pos.z);p.g.updateMatrixWorld(true);const h=p.elbows[1].localToWorld(V3(0,-0.4,0.06));ball.pos.set(clamp(h.x,-HW+0.2,HW-0.2),Math.max(R+0.02,h.y),h.z);
 if((T.t-=dt)>0)return;p.thr=null;if(m.out)return;const tx=m.pos.x+m.vel.x*0.6,tz=m.pos.z+m.vel.z*0.6,dx=tx-ball.pos.x,dz=tz-ball.pos.z,d=hyp(dx,dz)||1,[ux,uz]=kdir(dx,dz,0.02+(90-p.st.pas)*0.0006),y0=ball.pos.y;
 if(T.k==='bowl'){const v=solveGround(d,4.5);kick(p,ux*v,uz*v,0,[uz*v/R,0,-ux*v/R])}else{const th=0.2,v=solveAir(d*0.78,th+0.12,8)*0.9,c=Math.cos(th);kick(p,ux*v*c,uz*v*c,v*Math.sin(th),[-uz*8,0,ux*8]);ball.pos.y=y0}
 p.kickT=0;ball.target=m;ball.tgT=0;asPass(p,m);if(ST.pass)ST.pass[p.team]++;p.ps=(p.ps||0)+1;if(m.team===0)setUser(m);say(T.k==='bowl'?`${p.name} rolls it out to ${m.name}.`:`${p.name} throws it out to ${m.name}.`,true)}
// A kapus előreívelése
function gkPunt(p){if(Math.random()<ERR.scuff){const ad=AD[p.team],v=rnd(11,15),a=rnd(-0.6,0.6);kick(p,ad*Math.cos(a)*v,Math.sin(a)*v,rnd(2,4.5),null);say(`${p.name} scuffs his clearance!`);return}const ad=AD[p.team],tz=rnd(-20,20),dx=ad*rnd(42,55),dz=tz-p.pos.z,d=hyp(dx,dz),v0=solveAir(d,0.75,15),c=Math.cos(0.75);kick(p,dx/d*v0*c,dz/d*v0*c,v0*Math.sin(0.75),[-dz/d*15,0,dx/d*15]);ball.pos.y=0.9}
