// PITCH11 – Te vagy a kapus: saját irányítás, kapu mögötti kamera, a lövés helyének olvasása, lassítás lövésnél, gyorsítás üresjáratban, napló, karrier-elemek
const GKM={P:null,k:1,ff:0,hum:9,sw:null,hint:0,side:0,hi:0,ch:0,mk:null};
const gkMine=()=>user&&!user.out&&user.role==='GK'&&(user===PLK||TR&&TR.d.gkm)&&!SO.on?user:null,gkSk=(p,k)=>p.st[k]??p.st.gk;
// ---- Hova érkezik a labda a kapus síkjában: [idő, z, y] ----
function gkPred(p){const b=ball.pos,v=ball.vel,ad=AD[p.team],gx=-ad*HW,x=clamp(p.pos.x*ad,-HW,-HW+9)*ad;if(ball.owner||v.x*ad>-3||(b.x-x)*ad<0)return null;const r=simTo(b,v.x,v.y,v.z,[ball.w.x,ball.w.y,ball.w.z],x);if(!r)return null;const t=Math.abs((b.x-x)/v.x)*1.04,g=simTo(b,v.x,v.y,v.z,[ball.w.x,ball.w.y,ball.w.z],gx);return{t,z:r.z,y:r.y,on:!!g&&Math.abs(g.z)<GW+0.35&&g.y<GH+0.25,g}}
// ---- Vetődés: az oldal és az időzítés a tiéd, a pontos ívet a kapus tartja ----
function gkGo(p,sz,hy=0){if(p.dvA>0||p.spA>0||p.stun>0||p.thr||ball.owner===p)return false;const P=gkPred(p),o=ball.owner;p.uq=0.5;let tz,ty;if(P&&P.t<1.5){const d=P.z-p.pos.z,sd=Math.sign(d)||1;if(!sz)sz=assistOn||TR?sd:(Math.random()<0.5?-1:1);const good=Math.sign(sz)===sd||Math.abs(d)<0.45;tz=good?P.z:p.pos.z+Math.sign(sz)*2.1;ty=good?P.y:0.5;p.uq=good?clamp(1-Math.max(0,P.t-0.62)*1.5-Math.max(0,0.1-P.t)*5,0,1):0;if(good&&hy&&Math.abs(d)>0.6)p.uq=clamp(p.uq+(hy>0===P.y>1.15?0.12:-0.25),0,1)}
 else{tz=o&&o.team===1&&hyp(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z)<4?ball.pos.z+o.vel.z*0.3:p.pos.z+(Math.sign(sz)||1)*2;ty=0.25;if(!sz)sz=Math.sign(tz-p.pos.z)||1}
 p.diveT=0.9;p.gt=tz;gkDive(p,tz,ty);p.diveDir=Math.sign(tz-p.pos.z)||Math.sign(sz)||1;buzz(12);if(TR)TR.ev='dive';return true}
// Elérés és hibaesély a kézzel vezérelt kapusnál (a saves.js kérdezi meg)
function gkMyReach(p,y){const wr=p.dvA>0&&p.uq===0,ly=p.dvA>0.98,s=(gkSk(p,'div')-80)*0.012+(plHas('arms')&&p===PLK?0.18:0);if(ly)return 0.75;return SV.base+s+(p.spA>0&&p.spA<0.6?SP.reach:0)+(p.dvA>0?(wr?-0.45:SV.dive*clamp((0.9-p.diveT)/SV.dt,0,1)+0.12):0)-(y>1.7?SV.hi:0)}
const gkMyMiss=p=>p.dvA>0?0.2*(1-(p.uq??0.5))-0.08:p.spA>0?-0.04:0.03;
// ---- Irányítás ----
function gkHandle(u,dt,setMode){const att=ball.owner===u,v=inputVec(),vl=hyp(v.x,v.z),ad=AD[0],gx=-ad*HW,b=ball.pos,o=ball.owner,op=!!(o&&o.team===1),mate=!!(o&&o.team===0&&!att);GKM.hum=vl>0.2||btn.b1||btn.b2||btn.b3||btn.b5||tapQ.length||keys.Space||GKM.sw?0:GKM.hum+dt;
 const sh=btn.b2||keys.Space;autoNow=false;GKM.P=ball.shot&&!att?gkPred(u):null;
 if(autoOn&&GKM.hum>0.7){autoNow=true;humT=9;if(setMode){u.hold+=dt;if(u.hold>1.3)aiSet(u)}else ai(u,dt);gkBar(u,att,mate);return}
 if(setMode){if(vl>0.2){u.dir.set(v.x/vl,0,v.z/vl);u.pos.set(setBall.x-u.dir.x*0.7,0,setBall.z-u.dir.z*0.7)}u.hold+=dt;if(u.hold>14){aiSet(u);return}}
 else if(ball.pen&&!o){gkAI(u);gkBar(u,att,mate);return}
 else if(u.stun>0||u.thr)u.want.set(0,0,0);
 else if(u.dvA>0){const k=u.dvA<0.5&&u.uq!==0?u.react*SV.lat:0;u.want.set(0,0,k?clamp((u.gt-u.pos.z)*4,-k,k):0)}
 else if(u.spA>0)u.want.set(0,0,0);
 else{const run=btn.b5||keys.ShiftLeft||keys.ShiftRight,s=spd(u,run)*(att?0.8:1);
  if(vl>0.2){u.want.set(v.x*s,0,v.z*s);if(att)u.dir.set(v.x/vl,0,v.z/vl)}
  else if(att){u.want.set(0,0,0)}
  else if(run)gkRush(u);
  else if(assistOn&&GKM.hum>0.3&&!GKM.P)gkStand(u);
  else u.want.set(0,0,0);if(!att)faceTo(u,b.x,b.z);
  if(!att&&!o&&b.y>1.9&&b.y<3.6&&ball.vel.y<1.5&&!ball.shot&&hyp(b.x-u.pos.x,b.z-u.pos.z)<2.4&&!(u.jumpT>0)&&!(u.acT>0)){u.jumpT=0.45;act1(u,'catchH',0.55)}}
 // gombok
 if(!att&&!setMode){const lat=plPro||TR?v.z:v.z;for(let i=tapQ.length;i--;){const[k,d]=tapQ[i];if(['switch','slide','second','rush'].includes(k)){tapQ.splice(i,1);if(k==='second'||k==='rush'){if(mate)gkPushUp();else gkBig(u)}else if(mate&&PLK)plCall(false);else if(PLK)plPress(false)}}
  if(edge.b1){if(mate&&PLK)plCall(false);else if(PLK)plPress(false)}if(edge.b3){if(mate)gkPushUp();else gkBig(u)}
  if(edge.b2&&Math.abs(lat)>0.3){gkGo(u,Math.sign(lat));GKM.dn=1}
  if(btn.b2&&!GKM.dn&&shotK){const k=shotK;gkGo(u,k==='l'?-ad:k==='r'?ad:0,k==='u'?1:k==='d'?-1:0);GKM.dn=1}
  if(edge.b2up){if(!GKM.dn)gkGo(u,0);GKM.dn=0;shotK=''}
  if(GKM.sw){const[x,y]=GKM.sw;if(y<-0.86)gkBig(u);else gkGo(u,Math.abs(x)>0.25?Math.sign(x)*ad:0,y>0.42?1:y<0.12?-1:0)}charge=0}
 else if(att){GKM.dn=0;for(const[k,d]of tapQ)if(ball.owner===u){if(k==='pass')userPass(u,d==='u'?'lob':'g');else if(k==='thr')userPass(u,'lob')}
  if(edge.b1&&ball.owner===u)userPass(u,'g');if(edge.b3&&ball.owner===u)userPass(u,'lob');if(edge.b4&&ball.owner===u)userPass(u,'lob');
  if(sh)charge=Math.min(1,charge+dt*1.1);if(edge.b2up&&ball.owner===u){gkLong(u,Math.max(0.25,charge),v);charge=0;shotK=''}}
 GKM.sw=null;gkBar(u,ball.owner===u,mate);$('pw').style.display=sh&&att?'block':'none';$('pwi').style.width=charge*100+'%'}
function gkBar(u,att,mate){if(touch)btnLabels(att?'gkb':mate?'gkc':'gkd');const pl=`<b>${u.st.ovr}</b><em>${esc(u.name)}</em><span class="sb"><i style="width:${Math.round(u.sta)}%"></i></span>`;if(pl!==handleUser.pl){handleUser.pl=pl;$('pl').innerHTML=pl}}
Object.assign(ICO,{DIVE:'<path d="M3 17c4 0 6-3 9-6l6-4"/><circle cx="19.500" cy="6" r="2"/><path d="M4 21h16"/>',SPREAD:'<path d="M12 9v6M12 11L4 7M12 11l8-4M12 15l-5 6M12 15l5 6"/><circle cx="12" cy="5" r="2.200"/>','RUSH OUT':ICO.DASH,THROW:ICO.PASS,KICK:ICO.SHOOT,LONG:ICO['T-PASS'],'PUSH UP':'<path d="M12 20V6M6 11l6-6 6 6"/>',SPRINT:ICO.DASH});
LBL.gkd={b1:'PRESS',b2:'DIVE',b3:'SPREAD',b5:'RUSH OUT'};LBL.gkc={b1:'CALL',b2:'DIVE',b3:'PUSH UP',b5:'RUSH OUT'};LBL.gkb={b1:'THROW',b2:'KICK',b3:'LONG',b5:'SPRINT'};
// Helyezkedés: a labda és a két kapufa szögfelezőjén, távolság szerint kijjebb
function gkStand(u){const ad=AD[0],gx=-ad*HW,b=ball.pos,dB=hyp(b.x-gx,b.z)||1,w=(90-gkSk(u,'pos'))*0.02,T=dB>45?8+Math.sin(clock*2)*1.2:clamp(dB*0.15,0.9,4.2)*(1-clamp(w,-0.2,0.4)),tx=gx+(b.x-gx)/dB*T,tz=clamp(b.z/dB*T+Math.sin(clock*7)*w*0.7,-GW-0.6,GW+0.6),d=hyp(tx-u.pos.x,tz-u.pos.z);if(d<0.12)u.want.set(0,0,0);else{const s=Math.min(dB>40?3:5.6,d*4);u.want.set((tx-u.pos.x)/d*s,0,(tz-u.pos.z)/d*s)}}
// Kijövetel nyomva tartva: beadásért, mögöttes labdáért vagy a labdás lábára
function gkRush(u){const o=ball.owner,b=ball.pos;let x=b.x,z=b.z;if(o&&o.team===1){const q=hyp(b.x+AD[0]*HW,b.z)<30?gkOut(u):[b.x,b.z,8];x=q[0];z=q[1]}else if(!o){const f=b.y>1.6||ball.vel.y>2?gkFall():null;[x,z]=f||meetBall(u)}else{u.want.set(0,0,0);return}const s=spd(u,true)*(plHas('sweep')&&u===PLK?1.06:1),dx=x-u.pos.x,dz=z-u.pos.z,l=hyp(dx,dz)||1;u.want.set(dx/l*Math.min(s,l*6),0,dz/l*Math.min(s,l*6))}
function gkFall(){let{x,y,z}=ball.pos,vx=ball.vel.x,vy=ball.vel.y,vz=ball.vel.z,t=0;while(t<3){vy-=G*0.03;x+=vx*0.03;y+=vy*0.03;z+=vz*0.03;vx*=0.996;vz*=0.996;t+=0.03;if(vy<0&&y<2.5)return[clamp(x,-HW,HW),clamp(z,-HH,HH)]}return null}
// Naggyá teszi magát: közeli lövésnél és egy az egyben
function gkBig(u){if(u.dvA>0||u.spA>0||u.stun>0)return;const P=gkPred(u),near=hyp(ball.pos.x-u.pos.x,ball.pos.z-u.pos.z);gkSpread(u,P?P.z:ball.pos.z,near<4?0.9:0.3);u.uq=near<9?0.9:0.3;buzz(10)}
function gkPushUp(){const o=ball.owner;if(!o||GKM.pu>performance.now())return;GKM.pu=performance.now()+4000;goTeammates(o);say(`${user.name}: “Push up!”`,true);setPose(user,'point',0.6)}
// Hosszú kirúgás kézből vagy földről: erő a gombbal, irány a botkormánnyal
function gkLong(u,ch,v){const ad=AD[0],l=hyp(v.x,v.z),k=gkSk(u,'pas'),a0=l>0.2?Math.atan2(v.z,Math.max(0.25,v.x*ad)*ad):Math.atan2(u.dir.z,Math.abs(u.dir.x)*ad),a=a0+gauss()*(100-k)*0.0022,d=(26+ch*36)*(0.86+k*0.0016),h=inHands(u),th=h?0.72:0.6,v0=solveAir(d,th,14),c=Math.cos(th),tx=u.pos.x+Math.cos(a)*d,tz=u.pos.z+Math.sin(a)*d,m=act(teams[0]).filter(q=>q!==u).sort((p,q)=>hyp(p.pos.x-tx,p.pos.z-tz)-hyp(q.pos.x-tx,q.pos.z-tz))[0];kick(u,Math.cos(a)*v0*c,Math.sin(a)*v0*c,v0*Math.sin(th),[-Math.sin(a)*13,0,Math.cos(a)*13]);if(h)ball.pos.y=0.9;ball.target=m||null;ball.tgT=0;if(m)asPass(u,m);if(ST.pass)ST.pass[0]++;u.ps=(u.ps||0)+1;if(TR)TR.ev='long'}
// ---- Húzás a képernyő jobb felén: vetődés arra ----
{let D=null;addEventListener('pointerdown',e=>{const u=gkMine();if(!u||state!=='play'||ball.owner===u||D||(e.target.closest&&e.target.closest('#btns,#tb,#jz,button,.ov')))return;D={id:e.pointerId,x:e.clientX,y:e.clientY}},true);
 addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;const x=e.clientX-D.x,y=e.clientY-D.y,l=hyp(x,y);if(l<26)return;GKM.sw=[x/l,-y/l];D=null},true);for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(D&&e.pointerId===D.id)D=null},true)}
// ---- Idő: veszélyes lövésnél lassul, ha a labda messze van és nem nyúlsz semmihez, gyorsul ----
let gkFF=true;try{gkFF=localStorage.getItem('pitch11_gkff')!=='off'}catch(e){}
function gkTime(dt){const u=gkMine();let k=1,n=1;if(u&&state==='play'&&!autoNow){const P=GKM.P,i=Math.max(0,DIFFS.indexOf(D));if(P&&P.on&&P.t<1.2&&!(u.dvA>0.3))k=[0.42,0.52,0.64,0.8][i]-(plHas('cat')&&u===PLK?0.08:0);else if(gkFF&&u===PLK&&!ball.shot&&ball.pos.x*AD[0]>6&&GKM.hum>0.9&&!ball.pen&&ball.owner!==u)n=3}
 GKM.k+=(k-GKM.k)*(k<GKM.k?0.55:0.2);if(k===1&&GKM.k>0.97)GKM.k=1;GKM.ff=n>1?1:0;const e=$('gkf'),t=n>1?'▶▶ FAST':'';if(e&&e.textContent!==t)e.textContent=t;for(let i=1;i<n&&state==='play';i++)update(dt);return dt*GKM.k}
// ---- Kamera a kapu mögül ----
function gkCam(dt){const u=gkMine();if(!u||PLK&&!plPro){if(GKM.cm){GKM.cm=0;netM.opacity=1;cam.fov=45;cam.updateProjectionMatrix();document.body.classList.remove('gkv')}gkMark(null);return false}const ad=AD[0],b=ball.pos,at=ball.owner===u,dx=(b.x-u.pos.x)*ad,dz=(b.z-u.pos.z)*ad,d=hyp(dx,dz),cut=!GKM.cm;
 // vállmagasságból, a kapus mögül, a labda felé fordulva; vetődésnél lemarad, hogy lásd a mozdulatot
 let to=at?clamp(Math.atan2(u.dir.z*ad,Math.abs(u.dir.x)),-0.6,0.6):d>2.5||cut?clamp(Math.atan2(dz,Math.max(0.5,dx)),-1.05,1.05)*0.88:GKM.an||0;if(ball.pen)to=0;const dv=u.dvA>0||u.spA>0;GKM.an=cut?to:(GKM.an||0)+(to-(GKM.an||0))*(1-Math.exp(-dt*(dv?0.8:4.5)));
 const c=Math.cos(GKM.an)*ad,n=Math.sin(GKM.an)*ad,far=clamp((d-22)/40,0,1),bk=at?5.6:4.1+far*1.5,y=(at?3.1:2.35)+far*0.9,sh=ball.pen?0.95:0.62,f=1-Math.exp(-dt*(dv?2.6:9));
 camP.set(u.pos.x-c*bk-n*sh,y,u.pos.z-n*bk+c*sh);const L=V3(u.pos.x+c*12,1.05+(b.y>2?Math.min(1.6,(b.y-2)*0.22):0),u.pos.z+n*12);
 netM.opacity=0.12;if(cut){GKM.cm=1;document.body.classList.add('gkv');cam.position.copy(camP);camLook.copy(L);if(cam.fov!==50){cam.fov=50;cam.updateProjectionMatrix()}}cam.position.lerp(camP,f);camLook.lerp(L,f);cam.lookAt(camLook);ring.visible=markU.sp.visible=false;gkMark(u);return true}
// A gyűrű a várható érkezési pontot mutatja: minél jobb a reflexed, annál hamarabb pontos; zölden van itt a vetődés ideje
function gkMark(u){if(!GKM.mk){if(!u)return;const m=new THREE.Mesh(new THREE.RingGeometry(0.8,1,36),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.9,side:THREE.DoubleSide,depthTest:false,fog:false}));m.renderOrder=9;m.visible=false;scene.add(m);GKM.mk=m}const m=GKM.mk,P=u&&state==='play'&&!ball.pen?GKM.P:null;if(!P||!P.on||P.t>1.3||u.dvA>0||ball.sT<0.06){m.visible=false;GKM.s=null;return}if(GKM.s!==ball.kid){GKM.s=ball.kid;GKM.er=[rnd(-1,1),rnd(-1,1)]}const r=gkSk(u,'ref'),e=clamp(P.t*(1.55-r*0.0145),0,0.9),go=P.t<0.62;m.visible=true;m.position.set(u.pos.x+AD[0]*0.3,clamp(P.y+GKM.er[1]*e*0.7,0.25,GH),P.z+GKM.er[0]*e);m.rotation.y=Math.PI/2;m.scale.setScalar(0.24+e*0.6);m.material.color.setHex(go?0x3dff8a:0xffffff)}
// ---- Meccsnapló a kapusnak ----
Object.assign(PEV,{save:[0.3,'SAVE'],bigs:[0.5,'BIG SAVE'],psv:[0.95,'PENALTY SAVED'],clm:[0.2,'Cross claimed'],swp:[0.18,'Swept up'],col:[0.05,''],dist:[0.1,'Long pass found him'],gp:[0.03,''],lostg:[-0.05,''],cong:[-0.32,'Goal conceded']});
Object.assign(POB,{sv:['Make {} saves',s=>(s.save||0)+(s.bigs||0)+(s.psv||0)],clm:['Claim or sweep up {} balls',s=>(s.clm||0)+(s.swp||0)+(s.col||0)],con1:['Concede no more than one goal',()=>score[1]<2&&PMIN()>=70?1:0],dst:['{} accurate passes or throws',s=>(s.gp||0)+(s.dist||0)]});
function gkSync(){const p=PM.p;while((p.sv||0)>(PM.sv||0)){PM.sv=(PM.sv||0)+1;const S=SHM.filter(s=>s.t===1).pop();PM.svT=1.6;plEv(S&&S.k==='pen'?'psv':S&&S.xg>0.24?'bigs':'save')}}
function gkLog(dt){const p=PM.p,o=ball.owner,b=ball.pos;if(!CA.pl.ms.hintg){CA.pl.ms.hintg=1;say('You are the keeper. Swipe towards the ball to dive when the ring turns green: up for high shots, flat for low ones, straight down to spread yourself. Hold RUSH OUT for crosses and through balls.')}if((PM.T-=dt)<0){PM.T=0.4;plPerk();plHud()}if(PM.call>0)PM.call-=dt;if(PM.svT>0)PM.svT-=dt;GKM.hi=b.y>1.7&&!o?0.7:Math.max(0,GKM.hi-dt);
 if(p.acK==='fists'&&p.acT>0){if(!PM.fs){PM.fs=1;plEv('clm')}}else PM.fs=0;
 if(PM.L===p&&o!==p&&!PM.kp)PM.kp=[p.pos.x,p.pos.z];
 if(o&&o!==PM.L){const a=PM.L;if(a===p){const K=PM.kp||[p.pos.x,p.pos.z];if(o.team===0){const g=hyp(o.pos.x-K[0],o.pos.z-K[1]);if((PM.lp||0)<14){PM.lp=(PM.lp||0)+1;plEv(g>27?'dist':'gp')}}else plEv('lostg')}else if(o===p&&!(PM.svT>0)&&ball.lastTouch===0&&(a?a.team===1:PM.lo===1))plEv(GKM.hi>0?'clm':(p.pos.x*AD[0]+HW)>6?'swp':'col');PM.L=o;PM.kp=null}if(o)PM.lo=o.team;plSync()}
// ---- Karrier: tulajdonságok, stílusok, képességek ----
const GKA=['div','han','ref','pos','pas','pac'],isGk=()=>!!(CA&&CA.pl&&CA.pl.pos==='GK'),plAtt=()=>isGk()?GKA:ATT,plGk=s=>Math.round((s.div+s.han+s.ref+s.pos)/4);
POSW.GK={div:.23,han:.2,ref:.25,pos:.2,pas:.07,pac:.05};PPOS.push(['GK','Goalkeeper','GK']);Object.assign(ATN,{div:'Diving',han:'Handling',ref:'Reflexes',pos:'Positioning'});const plAtn=k=>isGk()?{pas:'Kicking',pac:'Speed'}[k]||ATN[k]:ATN[k];
const GKW={div:'How far you reach when you dive',han:'Catch instead of parry',ref:'The ring is exact sooner, fewer mistakes',pos:'Where your keeper stands on his own',pas:'Long kicks and throws',pac:'Off your line faster'};
Object.assign(ARCH,{shot:['Shot-stopper','Lives on the line, saves the impossible',{ref:6,div:3,pos:-3,pas:-6},['ref','div'],'cat','GK'],sweeper:['Sweeper','Plays outside his box like a defender',{pac:12,pas:9,han:-3,div:-2},['pac','pas'],'sweep','GK'],boss:['Box commander','Every cross is his',{han:6,pos:4,ref:-3,pac:-5},['han','pos'],'claws','GK']});
const GKP={div:3,han:3,ref:3,pos:3};Object.assign(PERK,{cat:['Cat Reflexes','🐈','Shots feel slower, +8 reflexes inside the box',()=>ball.shot&&ball.sD<15?{ref:8}:0,'GK'],arms:['Long Arms','🦾','You reach 18 cm further in a dive',()=>0,'GK'],claws:['Safe Hands','🧤','+12 handling: more catches, fewer rebounds',()=>({han:12}),'GK'],sweep:['Sweeper','🧹','+10 speed off your line, faster rush',p=>p.pos.x*AD[0]>-HW+5?{pac:10}:0,'GK'],pens:['Penalty Killer','🎯','You see where the taker wants to shoot, most of the time',()=>0,'GK'],launch:['Launcher','🚀','+14 kicking',()=>({pas:14}),'GK'],voice:['Organiser','📣','Your defenders get +4 while you have a clean sheet',()=>0,'GK'],ice:['Ice Cold','🧊','+8 reflexes and diving after minute 75',()=>clock>=75?{ref:8,div:8}:0,'GK']});
const plPk=k=>isGk()?PERK[k][4]==='GK'||k==='leader'||k==='big':PERK[k][4]!=='GK';
function gkVoice(){if(!PM||PM.p.role!=='GK'||!plHas('voice'))return;const on=score[1]===0;if(on!==!!PM.vo){PM.vo=on;for(const q of teams[0])if(q.role==='D')q.st.def=clamp(q.st.def+(on?4:-4),15,102)}}
// A tizenegyes rúgó szándéka: a képesség többnyire a jó oldalt súgja
const gkPV=()=>!!PLK&&PLK.role==='GK'&&plPro&&!SO.on,gkTell=()=>PLK&&PLK.role==='GK'&&plHas('pens');
function gkStats(d,club){const o0=clamp(Math.round(club*0.42+38),70,76)+ORIG[d.org][3],m=ARCH[d.arch][2],s={sho:35,dri:48,def:42,phy:o0-6,pac:o0-11+(m.pac||0),pas:o0-8+(m.pas||0)};for(const k of['div','han','ref','pos'])s[k]=o0+(m[k]||0);const e=ORIG[d.org][4];if(e.dri)s.ref+=e.dri;if(e.phy)s.pos+=e.phy;for(let i=0;i<24&&plO(s,'GK')!==o0;i++){const g=plO(s,'GK')<o0?1:-1;for(const k of['div','han','ref','pos'])s[k]+=g}for(const k in s)s[k]=clamp(s[k],30,92);s.gk=plGk(s);return s}
// Pad helyett kupakapus: az első számú kapust ritkán cserélik, de a kupa és minden harmadik meccs a tiéd
function gkStat(S){const P=CA.pl,x=S.s==='START'||S.s==='INJ'||CA.phase!=='play'?null:CA.cal[CA.w];if(!x)return S;const e=plP().e<35;if(!e&&(x==='cup'||P.out>=2||!P.tot.ap&&CA.w<1))return{...S,s:'START',t:x==='cup'?`${CA.mgr}: “The cup is yours.”`:P.tot.ap?`${S.R.n} rests today. Show what you can do.`:`${S.R.n} is ill. Your debut comes early!`};return{...S,s:'BENCH',t:S.t+' You play the cup, and every third match.'}}
// Kapott gól nélküli meccsek osztályonként: az Arany Kesztyűhöz
const gkSheets=n=>CA.lg[caDiv()].fx.flat().filter(f=>f[2]&&(f[0]===n&&f[2].s[1]===0||f[1]===n&&f[2].s[0]===0)).length;
function gkGlove(){const P=CA.pl,L=CA.lg[caDiv()],me=gkSheets(CA.me);return isGk()&&P.sea.ap>=L.fx.length*0.5&&me>0&&CA.d[caDiv()].every(n=>n===CA.me||gkSheets(n)<=me)}
const plSum=(q,sep=' · ')=>isGk()?`${q.cs||0} clean sheets${sep}${q.sv||0} saves`:`${q.g} goals${sep}${q.as} assists`;
// ---- Átvezetők: 3-3 változat ----
const cKeep=(X,h,txt,v=0)=>({dur:4.8,start:()=>{ovlOff();cap2(h,txt);putP(X.A,-HW+0.7,0,1,0);bm.visible=true;ball.owner=null;ball.pos.set(-HW+12,R,0);X.kn=0},upd:(dt,t)=>{X.cheer(0.5);const a=X.A,q=t%2.4,s=(Math.floor(t/2.4)+v)%2?1:-1,ty=[1.3,0.5,1.9][v];a.want.set(0,0,0);a.dir.set(1,0,0);if(q<0.5){X.kn=0;if(t>2)a.pos.set(-HW+0.7,0,a.pos.z*0.9);ball.pos.set(-HW+12,R,s*-1.5)}else{const k=(q-0.5)/0.55;if(k>0.45&&!X.kn){X.kn=1;a.diveT=0.9;gkDive(a,a.pos.z+s*2.6,ty)}if(k<1)ball.pos.set(-HW+12-k*11,R+(ty-R)*k+Math.sin(k*3.1)*0.5,s*(-1.5+k*4.2));else{const m=q-1.05;ball.pos.set(-HW+1+m*2,Math.max(R,ty+m*2.4-m*m*5),s*(2.7+m*7))}}X.mv(dt);a.dir.set(1,0,0)},cam:t=>[V3(-HW+[7.4,5.2,8.6][v]-t*0.25,[1.5,0.9,2.3][v],[2.4,-2.8,0.6][v]),V3(-HW+0.6,1.05,0)]});
{const T=()=>esc(CA.sx||''),Q={sheet:['Nobody scored. That is the best feeling for a keeper.','The defenders were fantastic today.'],hero:['I just try to be big.','I was lucky with one or two. Only one or two.','They hit me. I did not even see the last one.'],pen:['I watched his hips. He gave it away.','I waited, and waited, and then I jumped.']};
Object.assign(CASC,{sheet:[X=>[cKeep(X,'CLEAN SHEET',T(),0),cHug(X,'NOBODY GETS PAST HIM',NM(X))],X=>[cFans(X,'CLEAN SHEET',T()),cPress(X,X.A,X.c,'NOTHING GOT PAST',Q.sheet)],X=>[cTunnel(X,X.A,'CLEAN SHEET',T()),cKeep(X,'THE WALL',NM(X),1)]],
hero:[X=>[cKeep(X,'THE WALL',T(),2),cPress(X,X.A,X.c,'THE HERO SPEAKS',Q.hero)],X=>[cFans(X,'HE STOPPED EVERYTHING',T()),cKeep(X,'THE WALL',NM(X),0)],X=>[cGo(X,'HE STOPPED EVERYTHING',T()),cHug(X,'THE HERO',NM(X))]],
psave:[X=>[cKeep(X,'PENALTY SAVED',T(),1),cFans(X,'THE CROWD GOES WILD',NM(X))],X=>[cHug(X,'PENALTY SAVED',T()),cPress(X,X.A,X.c,'HOW DID YOU KNOW?',Q.pen)],X=>[cKeep(X,'PENALTY SAVED',T(),0),cGo(X,'COLD AS ICE',NM(X))]]})}
