// PITCH11 – Állapot, passz, lövés, ujjhúzásos rúgások, cselek, szerelés
// Állapot
let state='menu',clock=0,score=[0,0],user=null,pauseT=0,nextKick=0,half=1,setTaker=null,setType='',setBall={x:0,z:0},celT=0,scorer=null,goalSide=1;
let rec=[],rpBuf=[],rpI=0,shots=[0,0],poss=[0,0],scorers=[],charge=0,c6used=false,lastSay=0,shotK='',jockOn=false,tapQ=[],press2=null,press2T=0,rushT=0,swT=0;
const keys={},btn={},edge={},joy={x:0,y:0};
const act=a=>a.filter(p=>!p.out);
const spd=(p,s)=>(s?5.55+p.st.pac*0.045:4.8+p.st.pac*0.025)*(0.8+0.002*p.sta);
const tackleWin=(t,o)=>{const dx=t.pos.x-o.pos.x,dz=t.pos.z-o.pos.z,l=hyp(dx,dz)||1,behind=(o.dir.x*dx+o.dir.z*dz)/l<-0.3;return clamp(0.5+(t.st.def-(o.st.dri??(o.st.pac+o.st.pas)/2))*0.012+Math.max(0,(hyp(o.vel.x,o.vel.z)-5)*0.04)-(behind&&!t.jock?0.2:0)-((ball.pos.x-o.pos.x)*dx+(ball.pos.z-o.pos.z)*dz<0?0.2:0),0.08,0.9)};
const minute=()=>Math.min(HL[half],Math.floor(clock));
function banner(t,s,col){const e=$('ban');e.textContent=t;e.style.color=col||'#fff';e.style.opacity=1;clearTimeout(banner.t);banner.t=setTimeout(()=>e.style.opacity=0,(s||1.4)*1000)}
function say(t,low){const now=performance.now();if(low&&now-lastSay<2500)return;lastSay=now;const e=$('com');e.textContent=t=comTxt(t);e.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(()=>e.style.opacity=0,3200)}
let CHX=null; // a futó kihívás
let PLK=null,PM=null; // játékos-karrier: a zárolt focista és a meccsnaplója
function setUser(p){user=PLK&&!PLK.out&&state!=='menu'&&teams[0].includes(PLK)?PLK:p}
function give(p){if(offTouch(p))return;ball.offs=null;if(ball.ind&&ball.ind.k!==p)ball.ind=null;asTouch(p);p.wuT=0;p.kq=null;DRB.o=null;if(!TR&&p.role==='GK'&&ball.shot&&ball.lastTouch!==p.team){p.sv=(p.sv||0)+1;pzHit(1-p.team,'s')}
 const wasShot=ball.shot;p.thr=null;if(p.role==='GK')p.bp=ball.lastTouch===p.team&&!!ball.last&&ball.last!==p&&!ball.hd&&state==='play'&&ball.kicker===ball.last;ball.owner=p;ball.dfl=null;ball.lastTouch=p.team;ball.last=p;ball.target=null;ball.offside=null;{const h=inHands(p),s=hyp(p.vel.x,p.vel.z),f=0.5+s*0.05;ball.sn=state==='play'?V3(clamp(ball.pos.x-p.pos.x-(h?AD[p.team]*0.4:p.dir.x*f),-1.6,1.6),clamp(ball.pos.y-(h?1.05:R),0,1.5),clamp(ball.pos.z-p.pos.z-(h?0:p.dir.z*f),-1.6,1.6)):null}if(p.role==='GK'){p.ct=null;if(state==='play'&&inHands(p)){gkGrab(p);ball.sn=null}}ball.w.set(0,0,0);ball.vel.set(0,0,0);ball.kicker=null;ball.shot=false;ball.pen=false;p.hold=0;p.handT=0;p.think=0.2;
 if(p.role==='GK'&&wasShot){say(pick([`Great save, ${p.name}!`,`${p.name} holds the shot comfortably.`,`Keeper ${p.name} is right there!`]));ball.protect=1.2}
 if(p.team===0)setUser(p)}
function kick(p,vx,vz,vy,w){const thr=state==='set'&&setType==='thr'&&p===setTaker;ball.sn=null;ball.kn=0;ball.kid=(ball.kid||0)+1;ball.owner=null;ball.vel.set(vx,vy,vz);if(w)ball.w.set(w[0],w[1],w[2]);else ball.w.set(0,0,0);{const q=Math.hypot(vx,vz),o=!!w&&Math.abs(w[1])>25;p.kK=o?'curl':vy>4.5?'lob':q>20?'shot':'pass';p.kickT=p.kD=p.kK==='pass'?0.3:0.5;if(thr){p.kickT=0;act1(p,'throw',0.5)}}p.wuT=0;p.kq=null;p.kp=[ball.pos.x,ball.pos.y,ball.pos.z];p.ks=plantAt(p,ball.pos.x,ball.pos.z);ball.kicker=p;ball.last=p;ball.cool=0.35;thud(Math.min(1,Math.hypot(vx,vy,vz)/30));ball.lastTouch=p.team;ball.shot=false;ball.fk=ball.hd=false;ball.dfl=null;ball.ps=0;ball.offside=null;if(ball.ind&&ball.ind.k!==p)ball.ind=null;offScan(p);
 const gk=teams[1-p.team][0];gk.react=(4+gk.st.gk*0.06)*rnd(0.75,1.1)}
function nearestOpp(p){let best=null,bd=1e9;for(const o of teams[1-p.team]){if(o.out)continue;const d=hyp(o.pos.x-p.pos.x,o.pos.z-p.pos.z);if(d<bd){bd=d;best=o}}return{p:best,d:bd}}
function laneBlocked(a,b,t){const dx=b.x-a.x,dz=b.z-a.z,L=dx*dx+dz*dz||1;for(const o of teams[1-t]){if(o.out)continue;let u=((o.pos.x-a.x)*dx+(o.pos.z-a.z)*dz)/L;if(u<0.05||u>0.95)continue;if(hyp(a.x+dx*u-o.pos.x,a.z+dz*u-o.pos.z)<1.6)return true}return false}
function isOff(p,m){const ad=AD[p.team],mx=m.pos.x*ad;if(mx<=0||mx<=ball.pos.x*ad)return false;const ds=act(teams[1-p.team]).map(o=>o.pos.x*ad).sort((a,b)=>b-a);return mx>(ds[1]??-99)-0.05}
const passErr=p=>(100-p.st.pas)*0.0022*(p===user&&!autoNow?0.35:1);
function kdir(dx,dz,err){const a=Math.atan2(dz,dx)+rnd(-1,1)*err;return[Math.cos(a),Math.sin(a)]}
// Automata rásegítés (Settings: Auto assist): a te passzaidnál és lövéseidnél a gép céloz és adagol, te az irányt és a szándékot adod meg
const helpOn=p=>assistOn&&p===user&&!autoNow;
// Hol találkozik a labda a futó társsal: a labda valódi gurulási idejével számol
function leadTo(p,m,type,va){const s=hyp(m.vel.x,m.vel.z),q=s>0.5?0.85:0;let x=m.pos.x,z=m.pos.z;for(let i=0;i<3;i++){const d=hyp(x-p.pos.x,z-p.pos.z),v=/lob/.test(type)?13:(va+solveGround(Math.max(d,2),va))/2,T=clamp(d/v,0.15,2.2);x=m.pos.x+m.vel.x*T*q;z=m.pos.z+m.vel.z*T*q}return[clamp(x,-HW+0.8,HW-0.8),clamp(z,-HH+0.8,HH-0.8)]}
function passTo(p,m,type){if(kq(p,()=>passTo(p,m,type),p===user&&!autoNow?0:0.07))return;if(state==='play'&&ball.owner===p&&inHands(p)&&(type==='g'||type==='drv')){if(p.thr)return;if(hyp(m.pos.x-p.pos.x,m.pos.z-p.pos.z)<36&&!(p.dvA>0)){gkThrow(p,m);return}}const ad=AD[p.team];const hp=helpOn(p),va0=type==='drv'?11:type[0]==='t'?4:6.2,L=leadTo(p,m,type,va0);let tx=L[0],tz=L[1];
 const thr=type[0]==='t',air=/lob/.test(type),tri=type.startsWith('tri');
 if(thr&&m.path){const q=pathAhead(m,clamp(hyp(m.pos.x-p.pos.x,m.pos.z-p.pos.z)*0.42,5,12));tx=q[0];tz=q[1]}else if(thr){tx=clamp(m.pos.x+m.vel.x*0.8+ad*7,-HW+1,HW-1);tz=m.pos.z+m.vel.z*0.8}
 const off=!ball.noOff&&isOff(p,m),dx=tx-p.pos.x,dz=tz-p.pos.z,d=hyp(dx,dz)||1,[ux,uz]=kdir(dx,dz,passErr(p)*(hp?0.3:1)*(air?1.3:1)*(tri?1.25:1)*(fogNow()&&d>26&&p!==user?1.4:1)),q=1+rnd(-1,1)*passErr(p)*0.4;
 // Külsős (trivela) passz: oldalpörgés, a kezdőirány pedig ellentart a csavarodásnak
 const cs=tri?(Math.sign(tz-p.pos.z)||1)*(ux>=0?-1:1)*(air?15:34):0,ca=clamp(CM*cs*d/(air?26:46),-0.35,0.35),cx=ux-uz*ca,cz=uz+ux*ca;
 if(air||(d>30&&!thr)){const th=thr?0.45:0.6,v0=solveAir(d*(thr?0.8:0.92),th,22)*q,c=Math.cos(th);kick(p,cx*v0*c,cz*v0*c,v0*Math.sin(th),[-uz*22,cs,ux*22])}
 else{const v0=solveGround(d,va0)*q;kick(p,cx*v0,cz*v0,0,[uz*v0/R,cs,-ux*v0/R])}
 ball.target=m;ball.tgT=0;asPass(p,m);if(type==='g'||type==='drv'||type==='thr')followRun(p,m);ball.offside=null;if(ST.pass)ST.pass[p.team]++;p.ps=(p.ps||0)+1;ball.noOff=false;if(p.goN){p.goN=0;p.goT=2.6;p.path=null;followRun(p,m,1)}if(m.team===0)setUser(m)}
// Kihez menne a passz a botkormány iránya szerint
let mateP=null,mateF=0;
function pickMate(p,type,wide){const v=inputVec(),dir=hyp(v.x,v.z)>0.2?v:p.dir,l=hyp(dir.x,dir.z)||1,ad=AD[p.team];let best=null,bs=-1e9;
 for(const m of teams[p.team]){if(m===p||m.out)continue;const dx=m.pos.x-p.pos.x,dz=m.pos.z-p.pos.z,d=hyp(dx,dz);const cs=(dx*dir.x+dz*dir.z)/(d*l);if(cs<(wide?-0.35:helpOn(p)?0.2:0.35)||d>65)continue;
  const s=cs*26-d*(helpOn(p)?0.3:0.42)-(helpOn(p)&&!/lob/.test(type)?passRisk(p,m.pos.x+m.vel.x*0.5,m.pos.z+m.vel.z*0.5,13)*9:0)-(type==='g'&&laneBlocked(p.pos,m.pos,p.team)?8:0)+(type[0]==='t'?dx*ad*0.3:0);if(s>bs){bs=s;best=m}}
 return best||(helpOn(p)&&!wide?pickMate(p,type,1):null)}
function userPass(p,type){if(kq(p,()=>userPass(p,type),0.06))return;if(TR)TR.ev=type;const v=inputVec(),dir=hyp(v.x,v.z)>0.2?v:p.dir,l=hyp(dir.x,dir.z)||1,best=pickMate(p,type);
 if(best)passTo(p,best,type);else{const air=/lob/.test(type),s=air?12:type==='drv'?20:14;kick(p,dir.x/l*s,dir.z/l*s,air?6:0.3);ball.noOff=false}}
function aiPass(p,long){const ad=AD[p.team],M=ment(p.team),ctr=counter(p.team);let best=null,bs=-1e9,bt='g';for(const m of teams[p.team]){if(m===p||m.out||m.role==='GK')continue;const dx=m.pos.x-p.pos.x,dz=m.pos.z-p.pos.z,d=hyp(dx,dz);if(d<6||d>(long?60:38)||(state==='play'&&isOff(p,m)&&Math.random()<0.6))continue;
 const free=nearestOpp(m).d;let s=(m===PLK?2.5+CA.pl.per3.team*0.05:0)+dx*ad*((p.pos.x*ad>-12?0.62:0.42)+0.2*M+(ctr?0.35:0))-d*0.1+Math.min(free,8),t=d>30?'lob':'g';const rk=passRisk(p,m.pos.x+m.vel.x*0.5,m.pos.z+m.vel.z*0.5,13);
 if(rk>0.5){if(D.smart>=1&&d>16&&free>3.5){t='lob';s-=9}else s-=18*rk}else s-=11*rk;if(Math.abs(m.pos.z)>HH-3)s-=1.5;else if(Math.abs(m.pos.z)>HH-12&&free>3)s+=3;
 if(D.smart>=1&&dx*ad>5&&free>3&&m.role!=='D'&&Math.random()<(ctr?0.75:0.6)&&passRisk(p,clamp(m.pos.x+m.vel.x*0.8+ad*7,-HW,HW),m.pos.z+m.vel.z*0.8,15)<0.45){t='thr';s+=ctr?5:3.5}
 if(s>bs){bs=s;best=m;bt=t}}
 if(!best||(bs<0&&!long))return false;passTo(p,best,bt);return true}
const PENM=0.33;const FKR=0.5; // szabadrúgásnál a sorfal takarja a labdát, a kapus később reagál
// ---- Ujjhúzásos szabadrúgás és tizenegyes: a húzás vége a célpont, az íve a csavarás, a sebessége az erő ----
let swipeOn=true,SW=null,swRun=0,swPts=null,swFl=false,swCls='';try{swipeOn=localStorage.getItem('pitch11_swipe')!=='off'}catch(e){}
const swOn=()=>swipeOn&&state==='set'&&!autoOn&&!!user&&setTaker===user&&ball.owner===user&&(setType==='pen'||(setType==='fk'&&hyp(AD[0]*HW-setBall.x,setBall.z)<32&&setBall.x*AD[0]>8));
function swDir(){const x=AD[0]*HW-setBall.x,z=-setBall.z,l=hyp(x,z)||1;return[x/l,z/l,l]}
// képernyőpont -> pont a gólvonal síkján
function swAim(sx,sy){cam.updateMatrixWorld();const v=V3(sx/innerWidth*2-1,1-sy/innerHeight*2,0.5).unproject(cam).sub(cam.position),t=(AD[0]*HW-cam.position.x)/v.x;let z=cam.position.z+v.z*t,y=cam.position.y+v.y*t;
 if(Math.abs(z)>GW-0.2&&Math.abs(z)<GW+0.3)z=Math.sign(z)*(GW-0.2);if(y>GH-0.18&&y<GH+0.35)y=GH-0.18;return[clamp(z,-14,14),clamp(y,R,7)]} // az ujj vastagságát elnézi
function swEnd(P){const a=P[0],b=P[P.length-1],dx=b[0]-a[0],dy=b[1]-a[1],L=hyp(dx,dy),h=innerHeight;if(!swOn()||swRun>0||L<h*0.14||-dy<L*0.35)return false;
 let dev=0;for(const q of P){const e=((q[0]-a[0])*-dy+(q[1]-a[1])*dx)/L;if(Math.abs(e)>Math.abs(dev))dev=e}const c=dev/L,cv=Math.abs(c)<0.035?0:clamp(c*210,-44,44),dt=Math.max(0.04,(b[2]-a[2])/1000),[z,y]=swAim(b[0],b[1]);
 SW={z,y,curl:cv,pw:clamp((L/h/dt-0.5)/3.2,0,1)};swRun=setType==='pen'?1.15:1.25;return true}
{let id=null;const cv=()=>{const c=$('swc');if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}return c},draw=()=>{const c=cv(),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(!swPts||swPts.length<2)return;g.lineCap=g.lineJoin='round';for(const[w,q]of[[13,'#3ad16b55'],[5,'#eafff1']]){g.lineWidth=w;g.strokeStyle=q;g.beginPath();swPts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}c.style.transition='';c.style.opacity=1},fade=()=>{const c=$('swc');c.style.transition='opacity .5s';c.style.opacity=0;swPts=null};
 addEventListener('pointerdown',e=>{if(id!==null||!swOn()||swRun>0||(e.target.closest&&e.target.closest('#btns,#tb,button,.ov')))return;id=e.pointerId;swPts=[[e.clientX,e.clientY,e.timeStamp]]},true);
 addEventListener('pointermove',e=>{if(e.pointerId!==id||!swPts)return;swPts.push([e.clientX,e.clientY,e.timeStamp]);draw()},true);
 for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerId!==id)return;id=null;const P=swPts;if(P&&k==='pointerup'){P.push([e.clientX,e.clientY,e.timeStamp]);if(!swEnd(P)&&P.length>4)say('Swipe up from the ball towards the goal.',true)}fade()},true)}
// Várakozás oldalt, majd nekifutás és rúgás
function swTick(dt){if(!swOn()){swRun=0;return}const p=user,[x,z]=swDir();if(!(swRun>0)){const f=p.foot===0?-1:1;p.pos.set(setBall.x-x*3.1+z*1.45*f,0,setBall.z-z*3.1-x*1.45*f);p.want.set(0,0,0);p.vel.set(0,0,0);faceTo(p,setBall.x,setBall.z);return}
 swRun-=dt;const f=p.foot===0?-1:1,tx=setBall.x-x*0.4+z*0.22*f,tz=setBall.z-z*0.4-x*0.22*f,d=hyp(tx-p.pos.x,tz-p.pos.z);if(d>0.25&&swRun>0)p.want.set((tx-p.pos.x)/d*6.2,0,(tz-p.pos.z)/d*6.2);
 if(d<0.45||swRun<=0){swRun=0;p.want.set(0,0,0);p.dir.set(x,0,z);swFl=true;shoot(p,0.3+SW.pw*0.6,true,false,false,'');SW=null}}
function swCam(dt){const on=swOn(),fl=swFl&&state==='play'&&ball.shot&&!ball.owner&&ball.sT<1.5;if(!on&&!fl&&state!=='set'&&state!=='paused')swFl=false;
 const c=on?(setType==='pen'?'swk swp':'swk'):'';if(c!==swCls){document.body.classList.remove('swk','swp');if(c)document.body.classList.add(...c.split(' '));swCls=c;$('swh').textContent=c?'SWIPE TO SHOOT · CURVE IT TO CURL':''}
 if(!on&&!fl){if(cam.fov!==45){cam.fov=45;cam.updateProjectionMatrix()}return false}
 const[x,z,l]=swDir(),H=2.5,B=9,D=l+B,f=Math.atan(GW/(D*cam.aspect*(setType==='pen'?0.36:0.29)))*2,fv=clamp(f*180/Math.PI,setType==='pen'?17:22,45),ph=Math.atan(H/B)-0.74*fv*Math.PI/360,cut=cam.fov===45;if(Math.abs(cam.fov-fv)>0.01){cam.fov=fv;cam.updateProjectionMatrix()}
 const go=fl&&!on?clamp(ball.sT/1.1,0,1):0,ge=go*go*(3-2*go);camP.set(setBall.x-x*(B-3.2*ge),H-0.4*ge,setBall.z-z*(B-3.2*ge));{const o=(user&&user.foot===0?1:-1)*(setType==='pen'?0.6:0.75);camP.x+=z*o;camP.z-=x*o}cam.position.copy(camP);camLook.set(camP.x+x*20,H-Math.tan(ph)*20,camP.z+z*20);if(ge)camLook.lerp(ball.pos,0.45*ge); // lövés után a kamera a labda után indul
 cam.lookAt(camLook);ring.visible=markU.sp.visible=markO.sp.visible=markT.sp.visible=false;return true}
function shoot(p,pw,isUser,fin,vol,kind){if(!vol&&kq(p,()=>shoot(p,pw,isUser,fin,vol,kind),isUser?0.06:0))return;const ad=AD[p.team],gx=ad*HW;let tz;shots[p.team]++;pzShot(p);if(isUser)buzz(18);if(TR&&isUser){TR.ev=fin?'curl':'shoot';TR.kd=kind||''}
 if(isUser){const d=p.dir,iv=inputVec(),K=teams[1-p.team][0];tz=hyp(iv.x,iv.z)<0.3?(K.pos.z>p.pos.z*0.12?-1:1)*(GW-0.75):d.x*ad>0.15?p.pos.z+d.z*(gx-p.pos.x)/d.x:p.pos.z*0.3;tz=clamp(tz,-GW+0.45,GW-0.45)}else tz=(Math.random()<0.5?-1:1)*rnd(GW*0.3,GW-0.4);
 if(fin){tz=clamp(tz,-GW+0.5,GW-0.5);if(Math.abs(tz)<1.2)tz=(p.pos.z>0?-1:1)*(GW-0.7)}
 const hp=isUser&&helpOn(p)&&!SW;if(hp){const iv=inputVec(),K=teams[1-p.team][0],w=Math.abs(iv.z)>0.3?Math.sign(iv.z):K&&!K.out&&Math.abs(K.pos.z)>0.35?-Math.sign(K.pos.z):p.pos.z>0?-1:1;tz=w*(GW-(fin?0.45:0.6));pw=clamp(pw,0.25,0.82)} // a szabad sarokba, jól adagolva
 const k=(100-p.st.sho)*(vol?1.7:1);tz+=rnd(-1,1)*(0.3+k*0.045)*(fin?0.6:1)*(0.6+pw*0.8)*(hp?0.45:1);
 const D0=hyp(gx-p.pos.x,p.pos.z)*(1+(85-p.st.sho)*0.012)*(vol?1.3:1),far=isUser?D0*(0.75+pw*0.5)*(fin?0.7:1)*(nearestOpp(p).d<1.8?1.35:1):D0;tz+=gauss()*far*(hp?SV.us*0.5:isUser?SV.us:0.12); // a gép lövései távolabbról jobban szórnak
 const th=Math.max(R,0.25+pw*1.5+(pw>0.9?(pw-0.9)*(isUser?6:15):0)+rnd(-1,1)*k*0.012*(0.5+pw)+gauss()*far*(hp?SV.uv*0.5:isUser?SV.uv:0.07));if(hp)tz=clamp(tz,-GW-0.6,GW+0.6);
 const b=ball.pos,PEN=state==='set'&&setType==='pen',kp=PEN?1+(85-p.st.sho)*0.02:1; // tizenegyes: nyugodt, célzott rúgás, kis szórással
 if(PEN&&!isUser)tz=(gkTell()&&p.team===1&&Math.random()<0.78?p.lean:Math.random()<0.5?-1:1)*(Math.random()<0.12?rnd(0,0.8):rnd(1.9,GW-0.4))+gauss()*0.45*kp;
 if(SW&&isUser)tz=SW.z+gauss()*(0.12+k*0.006+SW.pw*SW.pw*0.2+Math.abs(SW.curl)*0.0022)*(PEN?0.85:1); // minél erősebb és csavartabb, annál nehezebb pontosan eltalálni
 const dx=gx-b.x,dz=tz-b.z,d=hyp(dx,dz)||1,ux=dx/d,uz=dz/d;let sp,w,chipV;
 if(fin){sp=19+pw*7;w=[uz*6,(Math.sign(tz)||1)*Math.sign(dx)*38,-ux*6]}else{sp=18+pw*14+p.st.sho*0.04;w=[uz*8,0,-ux*8]}
 let ty=PEN&&!isUser?Math.max(R,(Math.random()<0.65?rnd(0.15,0.8):rnd(0.9,1.9))+gauss()*0.36*kp):fin?rnd(0.8,2.1)+gauss()*far*0.03:th;if(kind==='u'){sp=clamp(d*0.75,9,16);ty=rnd(1.2,1.9);w=[-uz*10,0,ux*10];const K=teams[1-p.team][0],q=hyp(K.pos.x-b.x,K.pos.z-b.z)/d;if(!K.out&&q>0.12&&q<0.88){ty=rnd(0.9,2.75);const T=Math.sqrt(Math.max(0.4,(rnd(2.45,3.15)-q*ty)/(4.9*q*(1-q))));sp=clamp(d/T,4,16);chipV=ty/T+4.9*T}} // emelés, a kint álló kapus fölött
 else if(kind==='d'){ty=R+rnd(0,0.25);sp+=1;w=[uz*12,0,-ux*12]} // lapos
 else if(kind==='r'){tz+=rnd(-0.7,0.7);sp=17+pw*10;w=[uz*4,-(Math.sign(tz)||1)*Math.sign(dx)*34,-ux*4]} // külsős
 if(SW&&isUser){const ts=PEN?6:6+9*(1-Math.abs(SW.curl)/44);ty=Math.max(R,SW.y+gauss()*(0.08+k*0.004+SW.pw*SW.pw*0.17)+(SW.y>1.4?SW.pw*SW.pw*0.16:0));sp=(PEN?19:21)+SW.pw*(PEN?10:9)-Math.abs(SW.curl)*0.07;w=[uz*ts,SW.curl,-ux*ts]}
 let up=chipV;if(state==='set'&&setType==='fk'&&kind!=='d'&&d>14&&d<34){const q=9.15/d,T=Math.sqrt(Math.max(0.1,(2.7-q*ty)/(4.9*q*(1-q))));sp=Math.min(sp,d/T*(SW&&isUser?1+0.4*Math.max(0,SW.pw-0.55)+0.15*Math.abs(SW.curl)/44:1.03));up=ty/T+4.9*T} // szabadrúgás: a sorfal fölött emeli át
 const v=aimShot({x:b.x,y:b.y,z:b.z},gx,tz,ty,sp,w,up);kick(p,v[0],v[2],v[1],w);
 if(!fin&&!kind&&!PEN&&!SW&&pw>0.7&&sp>27){ball.kn=rnd(1.5,4.5);ball.kt=0;ball.kp=rnd(0,6.28);ball.w.multiplyScalar(0.2)} // pörgés nélküli, erős lövés
 ball.fk=!!SW&&isUser&&setType==='fk';ball.sD=hyp(teams[1-p.team][0].pos.x-b.x,teams[1-p.team][0].pos.z-b.z);ball.shot=true;ball.sT=0;if(ball.vel.length()>15&&b.y<0.5)sprayAt(b.x,0.04,b.z,ball.vel.x*0.12,ball.vel.z*0.12,wetNow()?9:3);slipShot(p);for(const q of[0,1]){const g=teams[q][0];g.rt=clamp(rnd(0.2,0.34)+(fogNow()&&d>19?0.05:0)-(g.st.gk-85)*0.004+(d<13?-SV.near:0),0.15,0.42);g.rerr=gauss()*0.55;if(isUser&&state==='set'&&setType==='fk')g.rt+=SW?FKR+0.12:FKR}ball.shooter=p;say(vol?`${p.name} on the volley!`:fin?`${p.name} curls it towards goal!`:kind==='u'?`${p.name} tries the chip!`:kind==='d'?`${p.name} drills it low!`:kind==='r'?`${p.name} with the outside of the boot!`:`${p.name} shoots!`,true)}
// Csapattársak indítása: a két legjobb helyzetben lévő támadó vagy középpályás befut
function goTeammates(p){const ad=AD[p.team];act(teams[p.team]).filter(m=>m!==p&&m.role!=='GK'&&m.role!=='D').sort((a,b)=>hyp(a.pos.x-p.pos.x-ad*8,a.pos.z-p.pos.z)-hyp(b.pos.x-p.pos.x-ad*8,b.pos.z-p.pos.z)).slice(0,2).forEach((m,i)=>{const v=p===user?inputVec():{x:0,z:0},l=hyp(v.x,v.z);if(l>0.35){const s=i?-1:1,L=17;m.path=[[m.pos.x+v.x/l*L*0.5-v.z/l*2.5*s,m.pos.z+v.z/l*L*0.5+v.x/l*2.5*s],[m.pos.x+v.x/l*L,m.pos.z+v.z/l*L]].map(q=>[clamp(q[0],-HW+2,HW-2),clamp(q[1],-HH+1.5,HH-1.5)]);m.pathT=5}else m.goT=2.6});say(`${p.name} sends the runners.`,true)}
// Szivárványcsel vége: a sarok felrúgja a labdát, az a fej fölött átszáll, ő pedig utánafut
function rbGo(p){const c=p.dir.x,z=p.dir.z,v0=clamp(hyp(p.vel.x,p.vel.z),4.6,6);p.vel.set(c*v0,0,z*v0);kick(p,c*(v0+2.9),z*(v0+2.9),5.7);p.kickT=0;ball.cool=0.75;p.bdx=c;p.bdz=z;p.boostT=0.3;p.immune=0.6}
function skill(p,sv){if(p.skillCd>0)return;if(TR&&p===user)TR.ev='skill';trick(p,sv||'s',sv==='r'?RB.D:sv==='l'?HH2.D:sv?0.45:0.56);
 // Húzásos cselek: fel = megtolás, balra = sarkas, jobbra = szivárványcsel
 if(sv){const ang=Math.atan2(p.dir.z,p.dir.x);let a=ang;p.skillCd=1.3;
  if(sv==='r'){p.rbT=RB.D*RB.go;p.immune=0.95;say(`${p.name} with the rainbow flick!`,true);return} // átemeli a védőn
  if(sv==='l'){const o=nearestOpp(p),c2=o.p?p.dir.x*(o.p.pos.z-p.pos.z)-p.dir.z*(o.p.pos.x-p.pos.x):p.pos.z;a=ang+(c2>0?-1:1)*0.3}
  p.bdx=Math.cos(a);p.bdz=Math.sin(a);if(sv==='l'){p.dir.set(p.bdx,0,p.bdz);p.hhT=HH2.D*0.86;p.immune=0.85}else{p.dir.set(p.bdx,0,p.bdz);p.boostT=0.55;p.immune=0.45;p.psT=0.9;p.psG=1}
  say(sv==='u'?`${p.name} pushes it past his man!`:`${p.name} with the heel-to-heel!`,true);return}
 const v=inputVec(),cr=p.dir.x*v.z-p.dir.z*v.x;let sg=Math.abs(cr)>0.2?Math.sign(cr):(Math.random()<0.5?-1:1);
 if(p.team===1){const o=nearestOpp(p);if(o.p){const c2=p.dir.x*(o.p.pos.z-p.pos.z)-p.dir.z*(o.p.pos.x-p.pos.x);sg=c2>0?-1:1}}
 const a=Math.atan2(p.dir.z,p.dir.x)+sg*1.2;p.bdx=Math.cos(a);p.bdz=Math.sin(a);p.trS=sg;p.ftT=0.24;p.immune=0.75;p.skillCd=1.4;say(`${p.name} with the step-over!`,true)}
function steal(p,o){if(rideIt(p,o))return;if(!TR&&state==='play'&&p!==user&&Math.abs(ball.pos.z)>HH-12&&Math.random()<0.62){o.stun=0.5;const q=Math.random()<0.62?p:o;toTouch(q);say(q===p?`${p.name} pokes it out of play.`:`It comes off ${o.name} and out!`,true);if(ST.tkl)ST.tkl[p.team]++;p.tkl=(p.tkl||0)+1;return}
 give(p);if(p===user||o===user)buzz(p===user?28:45);if(Math.random()<0.35)emo('win',p.team);o.stun=0.7;if(ST.tkl)ST.tkl[p.team]++;p.tkl=(p.tkl||0)+1}
function standTackle(u){trick(arguments[0],'p',0.32);const o=ball.owner,d=hyp(o.pos.x-u.pos.x,o.pos.z-u.pos.z);if(d>1.9||u.stun>0)return;const w=tackleWin(u,o)+(u.jock?0.1:0),r=Math.random();
 if(o.immune>0||ball.protect>0){u.stun=0.45;return}if(r<w)steal(u,o);else if(r<w+0.15)foul(u,o,1);else{u.stun=0.45;rideIt(u,o,1.2)}}
function slide(u){if(u.stun>0||u.slideT>0)return;if(TR)TR.ev='slide';const v=inputVec(),l=hyp(v.x,v.z);if(l>0.2){u.sdx=v.x/l;u.sdz=v.z/l}else{u.sdx=u.dir.x;u.sdz=u.dir.z}u.slideT=wetNow()?0.62:0.5;u.slid=false}
function slideCheck(p){if(p.slid)return;const o=ball.owner;
 if(o&&o.team!==p.team){const tx=o.pos.x-p.pos.x,tz=o.pos.z-p.pos.z,l=hyp(tx,tz);if(l>1.4)return;p.slid=true;
  if((o.dir.x*tx+o.dir.z*tz)/l>0.55&&Math.random()<0.75){foul(p,o,2);return}
  if(o.immune<=0&&Math.random()<tackleWin(p,o)+0.1){if(rideIt(p,o,0.7)){if(!(o.jumpT>0))o.jumpT=0.4;return}o.stun=0.9;kick(p,p.sdx*8,p.sdz*8,0.2);say(`Great sliding tackle, ${p.name}!`,true)}else if(l<1.05)foul(p,o,1)}
 else if(!o&&hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z)<1.3&&ball.pos.y<0.8){p.slid=true;kick(p,p.sdx*9,p.sdz*9,0.3)}}
function foul(f,v,sev){if(state!=='play')return;if(TR){f.stun=Math.max(f.stun,0.6);return}if(LAW.miss)return;const L=lawCard(f,v,sev),x=v.pos.x,z=v.pos.z,box=x*AD[v.team]>=HW-16.5&&Math.abs(z)<=20.16,by=refSees(x,z,[f,v]);LAW.by=by;if(!by){foulMiss(f,v,sev,L,x,z,box);return}
 if(sev<2&&!L.c&&advantage(f,v,(x,z)=>{whistle(1);say(`No advantage came. The referee brings it back for the foul by ${f.name}.`);setPiece(v.team,clamp(x,-HW+1,HW-1),clamp(z,-HH+1,HH-1),'fk');offEv('foul',v.team,x,z)})){if(ST.foul)ST.foul[f.team]++;return}
 if(by==='ar')say('The assistant saw it and raises the flag.',true);
 foulGive(f,v,sev,L,x,z)}
// Az ítélet: szabadrúgás vagy tizenegyes, utána ápolás, lap
function foulGive(f,v,sev,L,x,z,seen){const TO=tightOff(v.team);LAW.ofd=null;lost(0.12);if(!L.c&&f.i%2)f.pleadT=1.6;emo('foul',v.team,x,z);const t=v.team,ad=AD[t],box=x*ad>=HW-16.5&&Math.abs(z)<=20.16,fr=rec[rec.length-1];if(ST.foul)ST.foul[f.team]++;whistle(1);say(`Foul: ${f.name} brings down ${v.name}.`);
 if(box){say(`PENALTY! ${f.name} fouls inside the box.`);setPiece(t,ad*(HW-11),0,'pen');offEv('pen',t,x,z);if(TO){cineQ.push(()=>offVar(TO,'NO PENALTY'));return}if(!seen)cineQ.push(()=>cinePen(f,v,ad*(HW-11)));if(!seen&&Math.random()<0.4)cineQ.push(()=>varRun('pen',{fr,x,z,ofr:0,t:'PENALTY CONFIRMED',s:esc(vaWhy(f,v,L)),sg:['spot',2.2,ad*(HW-11),0,0]}))}else{setPiece(t,clamp(x,-HW+1,HW-1),clamp(z,-HH+1,HH-1),'fk');offEv('foul',t,x,z)}
 injRoll(f,v,sev,L.c);if(L.c&&!seen&&tooMild(f,L))upgrade(f,L,v,fr,x,z);else if(L.c)bookIt(f,L.c,L.w,v,seen?null:fr)}
function sendOff(p){p.out=true;p.g.visible=false;p.pos.set(500,0,500);if(ball.owner===p)ball.owner=null;if(p===user)setUser(act(teams[0]).find(q=>q.role!=='GK'))}
function offsideCall(p,q,O){if(TR){ball.offside=null;return}LAW.ofd=null;OFFS[p.team]++;banner('OFFSIDE',1.2,'#ffd400');offEv('off',1-p.team,p.pos.x,p.pos.z);whistle(1);say(q?`Offside! ${p.name} was ${q.d<1?Math.max(1,Math.round(q.d*100))+' cm':q.d.toFixed(1)+' m'} ahead when the ball was played.`:`Offside! ${p.name} was offside when the pass was played.`);ball.offside=null;setPiece(1-p.team,clamp(p.pos.x,-HW+1,HW-1),clamp(p.pos.z,-HH+1,HH-1),'fk');ball.ind={t:1-p.team,k:setTaker}}
