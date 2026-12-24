// PITCH11 – Gépi döntések, játékosváltás, autoplay, a játékos irányítása
function ownerAI(p,dt){const ad=AD[p.team],gx=ad*HW;p.think-=dt;if(p.wuT>0){p.wuT-=dt;const near=hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z)<1.25;if(p.wuT<=0&&!near&&p.wuT>-0.5)p.wuT=0.001;else if(p.wuT<=0){p.wuT=0;shoot(...p.wuA)}return}
 if(p.role==='GK'){if(p.thr){p.want.set(0,0,0);return}if((p.pos.x+gx)*ad<6)p.want.set(ad*2.5,0,0);else p.want.set(0,0,0);p.hold+=dt;const near=nearestOpp(p).d;if(p.hold>(p.bp?(near<9?0.15:0.7):near<14?4:2)){if((near<14&&Math.random()<0.5)||!gkBuild(p))gkPunt(p)}return}
 if(p.boostT>0){p.boostT-=dt;const s=spd(p,true)*1.2;p.want.set(p.bdx*s,0,p.bdz*s);return}
 const dG=hyp(gx-p.pos.x,p.pos.z),o=nearestOpp(p);
 if(p.holdT>0&&hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z)>1.5)p.holdT=Math.max(p.holdT,dt*2);
 if(p.holdT>0){p.holdT-=dt;if(o.p&&o.d<3){shield(p,o.p,dt);p.want.set(0,0,0);if(p.holdT<=0)aiPass(p);return}p.holdT=0}
 if(p.think<=0&&ball.protect<=0&&hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z)<1.5){p.think=D.think;
  const clear=D.smart<2||!laneBlocked(p.pos,{x:gx,z:0},p.team)||dG<12;
  if(dG<(TR?24:27)&&(clear||(dG<16&&Math.random()<0.3))&&Math.random()<(dG<14?0.95:(dG<18?0.8:dG<23?0.42:0.18)*(1+0.35*ment(p.team)))){const K=teams[1-p.team][0],kd=hyp(K.pos.x-p.pos.x,K.pos.z-p.pos.z);if(dG>8&&kd<dG*0.72&&kd>2.5&&Math.random()<0.25){p.wuT=0.17;p.wuA=[p,0.5,false,false,false,'u'];return}p.wuT=0.17;p.wuA=[p,rnd(0.5,0.9),false,dG<22&&Math.random()<0.35];return}
  const X=p.pos.x*ad,M=ment(p.team);
  if(X>HW-25&&Math.abs(p.pos.z)>11&&Math.random()<(X>HW-13?0.8:0.38)&&crossBall(p))return;
  if(X<-HW+27&&o.d<2.4&&p.role!=='F'&&Math.random()<0.3-0.1*M){clearBall(p);return}
  if(o.d<2.6&&Math.random()<D.skill*3){skill(p);return}
  if(o.d<3.2&&Math.random()<(dG<20?0.35:0.55)&&aiPass(p))return;
  if(o.d<2&&dG>18&&Math.random()<0.2*phy(p)/75){p.holdT=rnd(0.5,1.1);return}
  if(Math.random()<(counter(p.team)?0.16:0.1)&&aiPass(p))return}
 let dx=gx-p.pos.x,wing=Math.abs(p.base.z)>9&&Math.abs(p.pos.z)>10&&p.pos.x*ad>-8&&p.pos.x*ad<HW-(p.role==='F'?24:13),dz=wing?Math.sign(p.pos.z)*(HH-4.5)-p.pos.z:clamp(p.pos.z*0.5,-10,10)-p.pos.z;if(wing)dx=ad*Math.max(8,Math.abs(dx));const d=hyp(dx,dz)||1;dx/=d;dz/=d;
 if(o.d<5){const w=(5-o.d)/5*1.2;dx+=(p.pos.x-o.p.pos.x)/o.d*w;dz+=(p.pos.z-o.p.pos.z)/o.d*w}
 const l=hyp(dx,dz)||1,s=spd(p,o.d>6)*0.9;p.want.set(dx/l*s,0,dz/l*s)}
function ai(p,dt){if(TR&&TR.d.ai&&TR.d.ai(p,dt))return;if(ball.owner===p){ownerAI(p,dt);return}if(p.role==='GK'){gkAI(p);return}
 if(p.stun>0){p.want.set(0,0,0);return}
 {const k=teams[1-p.team][0];if(ball.owner===k&&inHands(k)&&inBox(p,AD[k.team],1)){steer(p,AD[k.team]*(-HW+22),p.pos.z,4.5);return}} // a labdát fogó kapustól elhúzódik
 if(p.path&&pathTick(p,dt))return;
 if(p.goT>0){p.goT-=dt;if((ball.owner?ball.owner.team:ball.lastTouch)===p.team){const ad=AD[p.team];steer(p,clamp(Math.min(p.pos.x*ad+12,Math.max(offLine[p.team],ball.pos.x*ad)-0.8),-HW+2,HW-3)*ad,p.pos.z,spd(p,true));return}p.goT=0}
 if(p===press2&&press2T>0&&ball.owner&&ball.owner.team!==p.team){steer(p,ball.owner.pos.x+ball.owner.vel.x*0.25,ball.owner.pos.z+ball.owner.vel.z*0.25,spd(p,true));return}
 if(chase.has(p)){const it=intercept();steer(p,it[0],it[1],spd(p,true)*0.95);return}
 if(p.runT>0)p.runT-=dt;const ow=ball.owner;
 if(p.role==='F'&&ow&&ow.team===p.team&&ow!==p&&ow.dir.x*AD[p.team]>0.5&&p.runT<=0&&Math.random()<dt*(TR?0.35:0.6))p.runT=1.8;
 const sp=support.get(p);if(sp&&!(p.role==='F'&&p.runT>0)){steer(p,sp[0],sp[1],spd(p,hyp(sp[0]-p.pos.x,sp[1]-p.pos.z)>8));return}
 const[tx,tz]=formTarget(p);const d=hyp(tx-p.pos.x,tz-p.pos.z),def=ow&&ow.team!==p.team;steer(p,tx,tz,p.runT>0?spd(p,true):d>8||(def&&d>3)?spd(p,d>10):3.8)}

// Játékosváltás: ki van a legjobb helyzetben védekezni (kisebb = jobb)
let swMode='auto',swSeen=[],swWait=0,swLast=null,swLT=0;try{const m=localStorage.getItem('pitch11_switch');if(m==='semi'||m==='manual')swMode=m}catch(e){}
function defPoint(){const b=ball.pos,v=ball.vel,o=ball.owner;if(o)return[o.pos.x+o.vel.x*0.4,o.pos.z+o.vel.z*0.4];
 const t=b.y>0.8||v.y>1.5?(v.y+Math.sqrt(Math.max(0,v.y*v.y+2*G*b.y)))/G*0.92:0.5;return[clamp(b.x+v.x*t,-HW,HW),clamp(b.z+v.z*t,-HH,HH)]} // hova érkezik a labda
function defScore(p,T){const gx=-AD[0]*HW,x=T[0]-gx,z=T[1],l=hyp(x,z)||1,px=p.pos.x-gx,pz=p.pos.z,along=(px*x+pz*z)/l;
 return hyp(p.pos.x-T[0],p.pos.z-T[1])+(along>l+0.5?6:0)+Math.min(4,Math.abs(px*z-pz*x)/l*0.25)+(p.stun>0||p.slideT>0?6:0)} // lefutott, félreeső vagy fekvő védő hátrébb sorolva
function bestDef(ex,skip){const T=defPoint();let best=null,bs=1e9;for(const p of teams[0]){if(p.out||p===ex||p.role==='GK'||(skip&&skip.includes(p)))continue;const q=defScore(p,T);if(q<bs){bs=q;best=p}}return[best,bs,T]}
const switchTo=u=>bestDef(u,swSeen)[0]||bestDef(u)[0];
function doSwitch(u){const p=switchTo(u);if(!p)return;if(TR)TR.ev='switch';swSeen.push(u);if(swSeen.length>3)swSeen.shift();setUser(p);swT=1.5;swWait=0}
// Húzásos váltás: a húzás irányában lévő társ (közelebb és pontosabb irányban = jobb)
let slideV=null,slideHold=false;
function pickDir(u,v){let best=null,bs=1e9;for(const p of teams[0]){if(p.out||p===u||p.role==='GK')continue;const dx=p.pos.x-u.pos.x,dz=p.pos.z-u.pos.z,l=hyp(dx,dz)||1,c=(dx*v.x+dz*v.z)/l;if(c<0.35)continue;const q=(l+4)*(1+(1-c)*3);if(q<bs){bs=q;best=p}}return best}
function autoSwitch(u,dt){if(swLT>0)swLT-=dt;if(swT>0){if((swT-=dt)<=0)swSeen.length=0;return}
 const o=ball.owner;if((!autoNow&&(swMode==='manual'||(swMode==='semi'&&o)))||(o&&o.team===0)||(ball.target&&ball.target.team===0)||slideHold||btn.b5||jockOn||keys.KeyF||keys.ShiftLeft||keys.ShiftRight||u.slideT>0){swWait=0;return}
 const[b,bs,T]=bestDef(u);if(!b||defScore(u,T)<bs+(o?5:3)+(b===swLast&&swLT>0?7:0)){swWait=0;return}
 if((swWait+=dt)>0.2){swWait=0;swLast=u;swLT=2.5;setUser(b);swT=0.8}} // csak tartós előnynél vált, így nem ugrál
function nearestHome(ex){let best=null,bd=1e9;for(const p of teams[0]){if(p.out||p===ex||p.role==='GK')continue;const d=hyp(p.pos.x-ball.pos.x,p.pos.z-ball.pos.z);if(d<bd){bd=d;best=p}}return[best,bd]}
// ---- Autoplay és mozgássegítő: ha nem nyúlsz az irányításhoz, a gép viszi a játékosodat ----
let TR=null; // folyó edzésgyakorlat
let autoOn=false,autoNow=false,asJock=false,humT=9,assistOn=true;try{assistOn=localStorage.getItem('pitch11_assist')!=='off'}catch(e){}
function setAuto(v){autoOn=v;$('aub').classList.toggle('lit',v);say(v?'Autoplay on. Touch the controls any time to take over.':'Autoplay off.',true)}
function touched(v){return hyp(v.x,v.z)>0.2||btn.b1||btn.b2||btn.b3||btn.b5||tapQ.length||keys.Space||keys.KeyF||keys.ShiftLeft||keys.ShiftRight||edge.b1||edge.b2||edge.b3||edge.b4||edge.b6||edge.q||charge>0}
// Hol éri el leghamarabb a labdát: előre lejátssza a labda útját
function meetBall(p){let{x,y,z}=ball.pos,vx=ball.vel.x,vy=ball.vel.y,vz=ball.vel.z,wx=ball.w.x,wy=ball.w.y,wz=ball.w.z;const h=0.02,sp=spd(p,true)*0.95,ux=p.vel.x,uz=p.vel.z;
 for(let t=0;t<4;t+=h){const dx=x-p.pos.x,dz=z-p.pos.z,d=hyp(dx,dz),lag=0.3*(1-clamp((ux*dx+uz*dz)/((d||1)*sp),0,1));if(y<1.2&&(d<0.5||d/sp+lag<=t))return[x,z];const s=Math.sqrt(vx*vx+vy*vy+vz*vz);if(s<0.4)return[x,z];
  const K=kd(s)*s,wl=Math.sqrt(wx*wx+wy*wy+wz*wz)*R,mg=wl>0.35*s?CM*0.35*s/wl:CM,ax=-K*vx+mg*(wy*vz-wz*vy),ay=-K*vy+mg*(wz*vx-wx*vz)-G,az=-K*vz+mg*(wx*vy-wy*vx);vx+=ax*h;vy+=ay*h;vz+=az*h;x+=vx*h;y+=vy*h;z+=vz*h;
  if(y<=R){y=R;const f=vy<-0.8?0.6:Math.min(1,h*12),qx=-(vx+R*wz)*0.4*f,qz=-(vz-R*wx)*0.4*f;vy=vy<-0.8?-vy*EB:0;vx+=qx;vz+=qz;wx-=qz*1.5/R;wz+=qx*1.5/R;if(!vy){const q=hyp(vx,vz)||1,e=Math.min(q,(ROLL*rollK()+0.03*q)*h);vx-=vx/q*e;vz-=vz/q*e}}}
 return[clamp(x,-HW,HW),clamp(z,-HH,HH)]}
function autoDrive(u,dt,setMode,v,att){asJock=autoNow=false;if(CO.fly>0&&u===CO.who&&hyp(v.x,v.z)<=0.2)return;
 if(assistOn&&!setMode&&!ball.owner&&ball.target===u&&ball.tgT<4&&u.stun<=0&&u.slideT<=0){const d=hyp(ball.pos.x-u.pos.x,ball.pos.z-u.pos.z),m=d<2.2&&ball.pos.y<1.4?[ball.pos.x+ball.vel.x*0.12,ball.pos.z+ball.vel.z*0.12]:meetBall(u);const mx=m[0]-u.pos.x,mz=m[1]-u.pos.z,ml=hyp(mx,mz),ms=spd(u,true)*Math.min(1,ml*1.6);if(ml>0.3)u.want.set(mx/ml*ms,0,mz/ml*ms);else{u.want.set(0,0,0);faceTo(u,ball.pos.x,ball.pos.z)}if(!touched(v))humT+=dt;else humT=0;return} // neked szóló passz: magától odafut
if(touched(v)){humT=0;return}humT+=dt;
 if(autoOn&&humT>0.7){autoNow=true;if(setMode){u.hold+=dt;if(u.hold>1.3)aiSet(u);return}if(u.stun>0||u.slideT>0||u.boostT>0)return;ai(u,dt);return}
 if(PLK===u&&!att&&!setMode){if(assistOn&&humT>0.35&&u.stun<=0&&u.slideT<=0)ai(u,dt);return}
 if(!assistOn||setMode||att||humT<0.25||u.stun>0||u.slideT>0||u.role==='GK')return;
 const o=ball.owner;
 if(!o){if(ball.target&&ball.target!==u&&ball.target.team===0){ai(u,dt);return}const it=intercept();steer(u,it[0],it[1],spd(u,true)*0.95);return} // szabad labda: odafut
 if(o.team===1){const gx=-AD[0]*HW,dx=gx-o.pos.x,dz=-o.pos.z,l=hyp(dx,dz)||1,d=hyp(u.pos.x-o.pos.x,u.pos.z-o.pos.z),g=d<7?1.7:3,tx=o.pos.x+o.vel.x*0.3+dx/l*g,tz=o.pos.z+o.vel.z*0.3+dz/l*g;asJock=d<5; // a labdás és a kapu közé áll, közelről kísérget
  steer(u,tx,tz,asJock?Math.max(3.6,Math.min(spd(u,true),hyp(o.vel.x,o.vel.z)+0.8)):spd(u,d>9));if(asJock){const m=d||1;u.dir.set((o.pos.x-u.pos.x)/m,0,(o.pos.z-u.pos.z)/m)}}}
// Becsúszni csak védekezve lehet: náluk a labda, vagy ők értek hozzá utoljára; labdavesztés után fél pillanatig sem (a lövésnek szánt nyomás ne legyen becsúszás)
let slBan=0;const slOk=()=>slBan<=0&&(ball.owner?ball.owner.team===1:ball.lastTouch===1);
function handleUser(dt,setMode){slBan=ball.owner&&ball.owner.team===0?0.35:slBan-dt;const u=user;if(!u)return;if(gkMine()){gkHandle(u,dt,setMode);return}
 if(!setMode&&ball.owner&&ball.owner.team===0&&ball.owner!==u)setUser(ball.owner);
 const att=ball.owner===user,def=!!(ball.owner&&ball.owner.team===1),v=inputVec(),vl=hyp(v.x,v.z),spr=btn.b5||keys.ShiftLeft||keys.ShiftRight,jock=!!(jockOn||keys.KeyF)&&def&&!setMode,uu=user;
 if(setMode){if(att&&vl>0.2){uu.dir.set(v.x/vl,0,v.z/vl);uu.pos.set(setBall.x-uu.dir.x*0.7,0,setBall.z-uu.dir.z*0.7)}}
 else if(uu.slideT>0){}else if(uu.stun>0)uu.want.set(0,0,0);
 else if(uu.boostT>0){uu.boostT-=dt;const s=spd(uu,true)*1.2;uu.want.set(uu.bdx*s,0,uu.bdz*s)}
 else if(coMove(uu,vl)){}
 else{const s=jock?3.6:spd(uu,spr)*(att?0.9:1);uu.want.set(v.x*s,0,v.z*s);if(att&&vl>0.2)uu.dir.set(v.x/vl,0,v.z/vl);else if(att&&uu.role!=='GK'&&!(autoOn&&humT>0.6)){const n=nearestOpp(uu);if(n.p&&n.d<2.6)shield(uu,n.p,dt)}
  if(jock){const o=ball.owner,dx=o.pos.x-uu.pos.x,dz=o.pos.z-uu.pos.z,l=hyp(dx,dz)||1;uu.dir.set(dx/l,0,dz/l)}}
 autoDrive(uu,dt,setMode,v,att);uu.jock=jock||asJock;
 if(PLK===uu)plInput(uu,att);
 const sh=btn.b2||keys.Space,fin=keys.KeyC||shotK==='l';
 if(edge.b6)c6used=false;
 if(edge.b1){if(att)userPass(uu,'g');else if(def&&!setMode)standTackle(uu)}
 if(edge.b3){if(att)userPass(uu,'thr');else if(!setMode)doSwitch(uu)}
 if(edge.b4&&att)userPass(uu,'lob');
 for(const[k,d]of tapQ){
  if(k==='pass'&&att&&ball.owner===uu){userPass(uu,{u:'lob',l:'drv'}[d]||'g');if(d==='d'){uu.goT=2.6;uu.path=null;followRun(uu,ball.target,1)}}
  else if(k==='thr'&&att&&ball.owner===uu)userPass(uu,{u:'thrlob',l:'tri',r:'trilob'}[d]||'thr');
  else if(k==='skill'&&att&&!setMode){if(d==='d')goTeammates(uu);else skill(uu,d)}
  else if(k==='switch'&&!att&&!setMode)doSwitch(uu);
  else if(k==='slide'&&!att&&!setMode){const p=pickDir(uu,d);if(p){if(TR)TR.ev='switch';swSeen.push(uu);if(swSeen.length>3)swSeen.shift();setUser(p);swT=1.5;swWait=0}}
  else if(k==='second'&&!att&&!setMode){const[b]=nearestHome(uu);if(b){press2=b;press2T=4;say(`${b.name} joins the press.`,true)}}
  else if(k==='rush'&&!att&&!setMode){rushT=3;say(`${teams[0][0].name} comes off his line!`,true)}}
 // TACKLE nyomva: rátámad a labdásra, és közelről magától szerel
 if(uu.tkCd>0)uu.tkCd-=dt;
 if(btn.b5&&def&&!setMode&&!jock&&uu.stun<=0&&uu.slideT<=0){const o=ball.owner,dx=o.pos.x-uu.pos.x,dz=o.pos.z-uu.pos.z,l=hyp(dx,dz)||1;
  if(vl<0.2||(l<6&&(v.x*dx+v.z*dz)/l>0.3*vl)){const s2=spd(uu,true);uu.want.set(dx/l*s2,0,dz/l*s2)}
  if(l<1.5&&!(uu.tkCd>0)){uu.tkCd=0.9;standTackle(uu)}}
 if(edge.q&&!att&&!setMode)doSwitch(uu)
 const canShoot=att&&!(setMode&&(setType==='thr'||setType==='kick'));
 if(canShoot){if(sh)charge=Math.min(1,charge+dt*1.1);if(edge.b2up){if(fin)c6used=true;shoot(uu,Math.max(charge,clamp(hyp(AD[0]*HW-uu.pos.x,uu.pos.z)/34,0.42,0.72)),true,fin,false,fin?'':shotK);charge=0;shotK=''}}
 else{charge=0;if(edge.b2&&!att&&!setMode){if(hdAir(uu))hdP=0.5;else if(slOk())slide(uu)}}
 if(edge.b6up&&!c6used&&att&&!setMode)skill(uu);
 $('pw').style.display=sh&&canShoot?'block':'none';$('pwi').style.width=charge*100+'%';
 if(PLK);else if(!setMode&&user===uu)autoSwitch(uu,dt);else if(swT>0)swT-=dt;
 if(touch)btnLabels(PLK===uu?plLab(uu,att):att?'att':hdAir(uu)?'hdr':!ball.owner&&!setMode?'free':'def');
 const pl=`<b>${user.st.ovr}</b><em>${esc(user.name)}</em><span class="sb"><i style="width:${Math.round(user.sta)}%"></i></span>`;if(pl!==handleUser.pl){handleUser.pl=pl;$('pl').innerHTML=pl}}
// ---- Csak az a gomb látszik, ami abban a helyzetben tényleg csinál valamit ----
function ctxOn(){const u=user,o=ball.owner;if(!u)return'';if(state==='set'){if(CIN.on)return'b5';if(setTaker!==u||ball.owner!==u)return'';return setType==='pen'?'b2':setType==='thr'||setType==='kick'?u.role==='GK'&&gkMine()?'b1b2b3':'b1b3':'b1b2b3'}
 const d=hyp(ball.pos.x-u.pos.x,ball.pos.z-u.pos.z),pl=PLK===u;if(ball.pen&&!o)return'';
 if(gkMine())return o===u?'b1b2b3b5':o&&o.team===0?(pl?'b1':'')+'b3':(pl&&!ball.shot?'b1':'')+(d<24?'b3':'')+(d<48?'b5':'');
 if(o===u)return'b1b2b3b5';if(CIN.on&&!o)return'b2b5';if(hdAir(u))return'b2b5';if(pl)return'b1b2b3b5';
 if(!o)return ball.lastTouch===0?'b1b5':'b1b2b5';return o.team===0?'b1b5':inHands(o)?'b1b5':'b1b2b3b5'}
function ctxBtns(){if(!touch)return;const k=ctxOn();if(user&&user!==PLK&&!gkMine()&&!ball.owner&&state==='play'&&!hdAir(user))btnLabels('free');let m='';for(const b of['b1','b2','b3','b5'])if(!k.includes(b)&&!btn[b])m+=b;if(m===ctxBtns.m)return;ctxBtns.m=m;for(const b of['b1','b2','b3','b5'])$(b).classList.toggle('off',m.includes(b));document.body.classList.toggle('nojz',state==='set'&&!k)}
