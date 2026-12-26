// PITCH11 – A meccs menete: kijelző, térkép, szabályok, fő ciklus, kamera
// Kisterkép
const rdC=$('rad'),rdG=rdC.getContext('2d');let rdF=0;
function radar(){const on=(state==='play'||state==='set')&&!SO.on;if(rdC.hidden===on)rdC.hidden=!on;if(!on||++rdF%4)return;const g=rdG,X=x=>132+x*2.4,Y=z=>86+z*2.4;g.clearRect(0,0,264,172);g.fillStyle='#07130ca6';g.fillRect(0,0,264,172);g.strokeStyle='#fff6';g.lineWidth=2;g.strokeRect(X(-HW),Y(-HH),W*2.4,H*2.4);g.beginPath();g.moveTo(132,Y(-HH));g.lineTo(132,Y(HH));g.stroke();g.beginPath();g.arc(132,86,22,0,7);g.stroke();for(const q of[-1,1])g.strokeRect(q<0?X(-HW):X(HW-16.5),Y(-20.16),16.5*2.4,40.32*2.4);
 for(const p of players){if(p.out)continue;g.beginPath();g.arc(X(p.pos.x),Y(p.pos.z),p===user?8:5.5,0,7);g.fillStyle=p===user?'#4dff88':p===markG.p?'#c04dff':p===markP.p?'#ff9d1f':p.team?'#ff5a4d':'#fff';g.fill();if(p===user){g.lineWidth=2;g.strokeStyle='#04120a';g.stroke()}}g.beginPath();g.arc(X(ball.pos.x),Y(ball.pos.z),4.5,0,7);g.fillStyle='#ffe14a';g.fill()}
function goal(t){if(goalNo(t))return;score[t]++;scorer=ball.last&&ball.last.team===t?ball.last:act(teams[t])[9]||act(teams[t])[1];const og=ball.last&&ball.last.team!==t;if(!og)scorer.goals=(scorer.goals||0)+1;
 scorers.push(`${og?ball.last.name+' (OG)':scorer.name} ${minute()}' – ${kits[t].s}`);hud();banner('GOOOAL!',2);const asp=glAdd(t,scorer,og);buzz(...(t?[60]:[40,50,60,50,220]));
 say(og?`Own goal! ${ball.last.name} puts it into his own net.`:pick([`GOOOAL! ${scorer.name} scores in minute ${minute()}!`,`${scorer.name} buries it! ${kits[0].s} ${score[0]}–${score[1]} ${kits[1].s}.`,`What a finish from ${scorer.name}!`])+(asp?` Assist: ${asp.name}.`:''));
 crowdGoal(t);whistle(1,0.5);offEv('goal',t);lost(0.7);TAC.adv=null;goalSide=Math.sign(ball.pos.x);nextKick=1-t;ball.owner=null;ball.shot=false;rpG=rec.length;const sc=scorer;aft={t:0,team:t,sc,og,go:()=>{rpBuf=rec.slice();(t===0&&!og&&(!PLK||sc===PLK)&&!(sc.look&&sc.look.cel>=0)?cineGoalUser:cineGoal)(t,sc,startReplay)}};state='after';vaWatch('GOAL');{const T=LAW.tight,g0=aft.go,wd=VAR.hitT&&performance.now()-VAR.hitT<900,o={over:Math.max(0.01,Math.abs(ball.pos.x)-HW-R),x:ball.pos.x,y:ball.pos.y,z:ball.pos.z,fr:rec[rec.length-1]};LAW.tight=null;VAR.gl=null;if(!SO.on&&!TR){if(T&&T.t===t&&!og)aft.go=()=>varRun('off',{O:T.O,q:T.q},()=>{state='after';g0()});else if(wd||ball.vel.length()<6)aft.go=()=>varRun('glt',o,()=>{state='after';g0()})}}if(!SO.on&&!TR)svSnap({k:'kick',t:1-t})}
let aft=null,rpG=0,rpCut=false,rpPass=0,recT=0,recDt=1/60;
function afterGoal(dt){if(aft.out){outTick(dt);return}const a=aft,sd=goalSide||1,b=ball.pos;a.t+=dt;physics(dt);
 for(const p of players){if(p.out)continue;if(p===a.sc){if(a.t<0.35)p.want.set(p.vel.x,0,p.vel.z);else{const cz=Math.sign(p.pos.z)||1;steer(p,sd*(HW-6),clamp(p.pos.z+cz*14,-HH+3,HH-3),spd(p,true)*0.9);setPose(p,'up',0.3)}}
  else if(p.team===a.team){if(p.role==='GK'||a.t<0.25+(p.i%4)*0.15)p.want.multiplyScalar(0.96);else{steer(p,a.sc.pos.x,a.sc.pos.z,spd(p,true)*0.85);if(p.i%3===0)setPose(p,'up',0.3)}}
  else{p.want.set(0,0,0);if(p.role!=='GK'&&a.t>0.5+(p.i%3)*0.25)setPose(p,p.i%2?'head':'down',0.3)}move(p,dt)}
 separate();record();if(a.t>=2.1){aft=null;a.go()}}
function checkOut(){if(TR){trOut();return}const b=ball.pos;
 if(Math.abs(b.x)>HW+R){const sd=Math.sign(b.x),def=sd>0?1:0;
  if(Math.abs(b.z)<GW&&b.y<GH){goal(1-def);return}
  if(ball.shot){say(pick(['Wide!','Over! That was off target.','Just wide.']));emo('miss',1-def,b.x*0.9,b.z);if(ball.shooter)setPose(ball.shooter,'head',1.6)}
  if((ball.dfl??ball.lastTouch)===def){if(ST.cor)ST.cor[1-def]++}if((ball.dfl??ball.lastTouch)===def){const z=Math.sign(b.z)*(HH-0.6);offEv('corner',1-def);ballOut('corner',()=>setPiece(1-def,sd*(HW-0.6),z,'corner'))}else{offEv('gk',def);ballOut('gk',()=>setPiece(def,sd*(HW-5.5),0,'gk'))}}
 else if(Math.abs(b.z)>HH+R){const t=1-ball.lastTouch;const x=clamp(b.x,-HW+1,HW-1),z=Math.sign(b.z)*(HH-0.4);offEv('thr',t);ballOut('thr',()=>setPiece(t,x,z,'thr'))}}
function frameF(f){const n=players.length;players.forEach((p,i)=>f.set([p.pos.x,p.pos.z,p.g.rotation.y,p.legs[0].rotation.x,p.b.rotation.x,p.b.rotation.z,p.b.position.y,p.legs[1].rotation.x,p.knees[0].rotation.x,p.knees[1].rotation.x,p.arms[0].rotation.x,p.arms[1].rotation.x,p.elbows[0].rotation.x,p.elbows[1].rotation.x,p.arms[0].rotation.z,p.arms[1].rotation.z,p.legs[0].rotation.z,p.legs[1].rotation.z,p.arms[0].rotation.y,p.arms[1].rotation.y,p.legs[0].rotation.y,p.legs[1].rotation.y,p.b.position.z,p.head?p.head.rotation.y:0,p.b.position.x],i*FS));f.set([ball.pos.x,ball.pos.y,ball.pos.z],n*FS);refRec(f,n*FS+3);}
const FS=25,RECN=3600;/* 1 perc, 60 kocka/mp */let recF=null;function record(){recT+=recDt;if(recT<1/60-0.001)return;const n=players.length,N=n*FS+3+REFN*3,f=recF&&recF.length===N?recF:new Float32Array(N);recF=null; // a legrégebbi kocka memóriáját újrahasznosítja
 frameF(f);let q=0;do{rec.push(f);recT-=1/60}while(recT>=1/60-0.001&&++q<4);if(recT>0.05||recT<0)recT=0;while(rec.length>RECN){const e=rec.shift();if(e!==rec[0]&&e!==f)recF=e;if(aft)rpG=Math.max(0,rpG-1)}pzClipRec()}
const lerpA=(a,b,t)=>{let d=b-a;d=((d+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;return a+d*t};
function applyFrame(buf,fi){let t=0;const i0=Math.max(0,Math.min(buf.length-1,Math.floor(fi))),i1=Math.min(buf.length-1,i0+1),A=buf[i0],B=buf[i1],L=(o)=>A[o]+(B[o]-A[o])*t,n=players.length;if(Math.abs(A[n*FS]-B[n*FS])+Math.abs(A[n*FS+2]-B[n*FS+2])<=4)t=fi-i0; // vágásnál nem csúsztat át
 players.forEach((p,i)=>{const o=i*FS;if(o+24>=A.length)return;p.b.position.x=L(o+24);p.arms[0].rotation.y=L(o+18);p.arms[1].rotation.y=L(o+19);p.legs[0].rotation.y=L(o+20);p.legs[1].rotation.y=L(o+21);p.b.position.z=L(o+22);if(p.head)p.head.rotation.y=L(o+23);p.legs[0].rotation.z=L(o+16);p.legs[1].rotation.z=L(o+17);p.pos.x=L(o);p.pos.z=L(o+1);p.g.rotation.y=lerpA(A[o+2],B[o+2],t);p.legs[0].rotation.x=L(o+3);p.legs[1].rotation.x=L(o+7);p.knees[0].rotation.x=L(o+8);p.knees[1].rotation.x=L(o+9);p.arms[0].rotation.x=L(o+10);p.arms[1].rotation.x=L(o+11);p.elbows[0].rotation.x=L(o+12);p.elbows[1].rotation.x=L(o+13);p.arms[0].rotation.z=L(o+14);p.arms[1].rotation.z=L(o+15);p.b.rotation.x=L(o+4);p.b.rotation.z=L(o+5);p.b.position.y=L(o+6)});
 ball.pos.set(L(n*FS),L(n*FS+1),L(n*FS+2));refPlay(A,B,t,n*FS+3)}
function endReplay(){$('rpl').style.display='none';state='set';cineKick(nextKick,()=>kickoff(nextKick))}
function finish(){svDrop();for(const p of LAW.tmp.slice())tmpBack(p);lwShow(0);crowd(0.05);state='end';const[a,b]=score,w=wnr();$('endt').textContent=COMP.ag&&w>=0?w?'KNOCKED OUT':'THROUGH!':w===0?'VICTORY!':w===1?'DEFEAT':'DRAW';
 const pt=poss[0]+poss[1]||1;const mm=motmPick();$('end').style.setProperty('--rc',w===0?'#12a85c':w===1?'#b3263a':'#2c62c8');$('ends').innerHTML=`<div class="esc"><span>${esc(kits[0].n)}</span><img src="${crestURL(CLUBS[kits[0].ci])}" alt=""><b>${a} – ${b}</b><img src="${crestURL(CLUBS[kits[1].ci])}" alt=""><span>${esc(kits[1].n)}</span></div><p>${SO.w>=0?`${soTxt()} on penalties · `:half>2?'After extra time · ':''}${COMP.ag?`Over two legs: ${a+COMP.ag[0]}–${b+COMP.ag[1]} · `:''}Player of the Match: #${mm.num} ${esc(mm.name)} (${kits[mm.team].s})</p>${plEndH()}${chEndH()}<div class="rts"><div>${ratingsHtml(0)}</div><p>Possession ${Math.round(poss[0]/pt*100)}% – ${Math.round(poss[1]/pt*100)}% · Shots ${shots[0]} – ${shots[1]}<br>${scorers.map(esc).join('<br>')}</p><div>${ratingsHtml(1)}</div></div>`;$('again').textContent=CHX?'BACK TO CHALLENGES':COMP.on?'CONTINUE':'New Match';$('end').style.display='grid';endOpen()}
// fő ciklus
function update(dt){recDt=dt;if(state==='paused'&&PZ.per){perTick(dt);if(state==='paused')return}flairTick(dt);if(state==='menu'){sceneTick(dt);for(const k in edge)edge[k]=0;return}if(state==='set'&&!cine&&PZ.plan.size&&!SO.on)pzSubs();if(state==='set'&&!cine&&cineQ.length){cineQ.shift()();return}if(state==='cine'){if(cine)cineTick(dt);for(const k in edge)edge[k]=0;return}if((state==='play'||state==='set'||state==='after')&&!SO.on)updOfficials(dt);else if(SO.on&&state==='set')soRefs(dt);if((state==='play'||state==='set')&&!SO.on){tacTick(dt);lawTick(dt);if(state!=='play'&&state!=='set')return}if(state==='intro'){introT+=dt;if(introT>6)state='set'}
 if(TR&&(state==='play'||state==='set')){trTick(dt);if(state!=='play'&&state!=='set'){for(const k in edge)edge[k]=0;return}}
 if(state==='play'&&SO.on)soPlay(dt);
 else if(state==='play'){if(!TR)clock+=dt*90/MATCH;
  if(!TR&&half===1&&timeUp()){half=2;clock=45;TAC.stop=0;TAC.add=null;TAC.adv=null;boardT=0;board4.visible=false;players.forEach(p=>p.sta=Math.min(100,p.sta+12));hud();svSnap({k:'kick',t:1});banner('HALF-TIME',2);whistle(2);say('Half-time whistle.');cineWhistle(false,()=>perOpen('half',()=>cineKick(1,()=>kickoff(1))))}
  else if(!TR&&half>1&&timeUp()){boardT=0;board4.visible=false;hud();const tie=cpTie();if(half===3){whistle(2);perOpen('et2',()=>etBreak(4))}else if(tie&&half===2&&drawNow()==='et'){whistle(2);perOpen('et1',()=>etBreak(3))}else if(tie&&drawNow()!=='end'){whistle(2);perOpen('pens',soStart)}else compRecord(),cineWhistle(true,()=>cineOutro(finish))}
  else{pickChasers();handleUser(dt,false);
   if(state==='play'){for(const p of players)if(!p.out&&p!==user)ai(p,dt);for(const p of players)if(!p.out){move(p,dt);tire(p,dt)}}
   if(state==='play'){for(const p of players)if(p!==user&&p!==ball.owner)restless(p,dt);separate();updBall(dt);gltTick();if(PLK)plTick(dt);if(CHX)chTick(dt)}
   if(state==='play')checkOut();
   if(ball.owner){poss[ball.owner.team]+=dt;pzMom(dt)}record();hud();crowd(0.07+0.22*Math.pow(Math.abs(ball.pos.x)/HW,3)+(ball.shot?0.15:0))}}
 else if(state==='set'){if(PLK)plSet(dt);const tk=setTaker;if(tk&&ball.owner===tk&&hyp(tk.pos.x-setBall.x,tk.pos.z-setBall.z)>(swOn()?4.5:2)){tk.dir.set(setDir0.x,0,setDir0.z);tk.pos.set(setBall.x-setDir0.x*0.7,0,setBall.z-setDir0.z*0.7);tk.vel.set(0,0,0)} // lecserélt rúgó helyére beálló is a labdához megy
  if(SO.on);else if(minute()>=60&&aiSubStage===0){aiSubs(2);aiSubStage=1}else if(minute()>=75&&aiSubStage===1){aiSubs(2);aiSubStage=2}
  if(tk===user){handleUser(dt,true);swTick(dt);coTick(dt)}else{tk.hold+=dt;if(tk.hold>(penDef()?2.8:1.3)&&!(TR&&TR.d.tut&&penSel===null))aiSet(tk)}
  for(const p of players)if(!p.out){if(p!==tk&&!(ball.pen&&p.role==='GK')){p.want.set(0,0,0);if(CIN.on&&cinMove(p,dt));else if(wlHas(p))faceTo(p,setBall.x,setBall.z);else if(SO.on)soIdle(p,dt);else if(PLK===p&&plWalk(p));else if(!TR||!TR.d.tut)shuffle(p,dt)}if(p.role==='GK'&&ball.pen&&!ball.owner)gkAI(p);move(p,dt)}
  if(state==='set'){if(!ball.owner){state='play';updBall(dt)}else if(setType==='thr'&&setTaker)ball.pos.set(setTaker.pos.x+setTaker.dir.x*0.03,(setTaker.h||1.8)+0.15,setTaker.pos.z+setTaker.dir.z*0.03);else ball.pos.set(setBall.x,R,setBall.z)}
  record();hud()}
 else if(state==='pause'){pauseT-=dt;if(pauseT<=0)kickoff(nextKick)}
 else if(state==='celeb'){celT-=dt;const s=scorer,sd=goalSide||1,cz=Math.sign(s.pos.z)||1;
  const d=steer(s,sd*(HW-3),cz*(HH-3),spd(s,true));
  for(const p of players){if(p.out||p===s)continue;if(p.team===s.team&&p.role!=='GK')steer(p,s.pos.x-sd*2+(p.i%3-1)*1.4,s.pos.z+(p.i%4-1.5)*1.4,spd(p,true)*0.9);else p.want.set(0,0,0);move(p,dt)}
  move(s,dt);separate();s.b.position.y=d<3?Math.abs(Math.sin(celT*9))*0.45:0;
  physics(dt);
  if(celT<=0){s.b.position.y=0;if(rpBuf.length>40){state='replay';rpI=Math.max(0,rpBuf.length-240);$('rpl').style.display='block'}else endReplay()}}
 else if(state==='after')afterGoal(dt);
 else if(state==='replay'){rpSpd=!rpPass?1:rpI<rpG+30?0.4:0.8;rpI+=dt*60*rpSpd;if(!rpPass&&rpI>=Math.min(rpG+55,rpBuf.length-1)){rpPass=1;rpI=Math.max(0,rpG-62);rpAng=pick(['goal','net','follow']);rpCut=true}if(rpI>=Math.min(rpBuf.length-1,rpG+75))endReplay();else applyFrame(rpBuf,rpI)}
 else if(state==='rview'){if(rv.play){rv.i=Math.min(rv.buf.length-1,rv.i+dt*60*rv.sp);if(rv.i>=rv.buf.length-1)rvPlay(false)}applyFrame(rv.buf,rv.i);$('rvs').value=Math.round(rv.i/(rv.buf.length-1)*1000)}
 tapQ.length=0;if(press2T>0&&(press2T-=dt)<=0)press2=null;if(rushT>0)rushT-=dt;for(const k in edge)edge[k]=0}

const camT=new THREE.Vector3(),camP=new THREE.Vector3();let introT=0;
function updCam(dt){penTick();const live=state==='play'||state==='set';markU.set(live&&!plPro&&!gkMine()&&!SO.on&&!(state==='set'&&setCam==='behind')?user:null,Math.sin(performance.now()/220)*0.07);{const o=ball.owner;markO.set(live&&o&&o.team===1&&state==='play'?o:null,0,!!(user&&o&&Math.abs(o.pos.x-user.pos.x)<5&&Math.abs(o.pos.z-user.pos.z)<3));if(live&&user&&o===user){if(!(++mateF%5))mateP=pickMate(user,'g')}else mateP=null;markT.set(live&&state==='play'?mateP:null);helperMarks(live&&!gkMine())}
 if(state==='intro'){const a=-0.5+introT*0.45,r=1-introT/6;cam.position.set(Math.cos(a)*(40+12*r),10+12*r,Math.sin(a)*(30+8*r)+14*(1-r));cam.lookAt(0,3*r,0);camT.set(0,0,0);return}
 {const hv=state==='menu'||state==='edit'?'hidden':'';if($('hud').style.visibility!==hv){$('hud').style.visibility=hv;$('pl').style.visibility=hv;$('tb').style.visibility=hv}}
 {const ct=live&&!(SO.on&&(SO.t===1||state==='play'));if(updCam.l!==ct){updCam.l=ct;document.body.classList.toggle('noctl',!ct);if(!ct)utShow(false)}if(ct)ctxBtns()} // menüben és átvezetőben nincsenek játékgombok
 if(state==='menu'){sceneCam();return}if((state==='paused'&&!TR||state==='end'&&PZ.end)&&pzCam(dt))return;
 if(state==='cine')return;
 if(state==='rview'){rvCam(dt);return}
 if(state==='edit'){const p=edP();if(p){p.g.rotation.y+=dt*0.5;cam.position.set(-0.6,1.45,2.5);cam.lookAt(-0.6,1.2,0)}return}
 if(state==='replay'){const b=ball.pos;if(rpAng==='goal')camP.set(goalSide*(HW+3.5),2.9,b.z*0.4+8.5);else if(rpAng==='side')camP.set(b.x-goalSide*4,2.5,b.z+13);else if(rpAng==='net')camP.set(goalSide*(HW+3.1),1.5,-1.6*(Math.sign(b.z)||1));else if(rpAng==='wide')camP.set(goalSide*(HW-13),5.5,b.z*0.3+19);else if(rpAng==='high')camP.set(b.x-goalSide*10,7.5,b.z+7);else camP.set(b.x-goalSide*7,3,b.z+5);if(rpCut){cam.position.copy(camP);rpCut=false}else cam.position.lerp(camP,Math.min(1,dt*3));{const k=clamp((rpI-rpG+70)/60,0,1)*0.35;cam.lookAt(ball.pos.x+(goalSide*HW-ball.pos.x)*k,1,ball.pos.z*(1-k))}return}
 runDots();if(state!=='after'&&gkCam(dt))return;if(coCam(dt)||swCam(dt))return;if(PLK&&state!=='after'&&!(setCam==='behind'&&setTaker&&(state==='set'||ball.pen))&&plCam(dt))return;if(tvCutN){tvCutN=0;dt=9}
 if(setCam==='behind'&&setTaker&&(state==='set'||(state==='play'&&setType==='pen'&&(SO.on||(ball.pen&&ball.shot&&!ball.owner&&ball.sT<1.2))))){const tk=setTaker;camP.set(tk.pos.x-tk.dir.x*5.5,2.6,tk.pos.z-tk.dir.z*5.5);cam.position.lerp(camP,Math.min(1,dt*4));camLook.lerp(V3(setBall.x+tk.dir.x*18,0.5,setBall.z+tk.dir.z*18),Math.min(1,dt*4));cam.lookAt(camLook);ring.visible=true;ring.position.set(tk.pos.x,0.045,tk.pos.z);ring.rotation.y=Math.atan2(-tk.dir.z,tk.dir.x);return}
 const f=Math.min(1,dt*3);camT.x+=(clamp(ball.pos.x,-HW+20,HW-20)-camT.x)*f;camT.z+=(ball.pos.z*0.35-camT.z)*Math.min(1,dt*2);
 const Z=TR?ZOOM[zoomI].map(v=>v*0.76):ZOOM[zoomI];camT.y+=(ball.pos.z-camT.y)*Math.min(1,dt*3.5);
 // a közeli oldalvonalnál hátrébb megy és lejjebb néz, így a labda mindig a képen van, a kistérkép fölött
 const hf=cam.fov*Math.PI/360,near=clamp((camT.y-8)/26,0,1),cz=camT.z+Z[1]+near*9,pt=Math.max(Math.atan2(Z[0],Z[1]+Z[2]),Math.atan2(Z[0]+near*3.2,Math.max(2,cz-camT.y))-hf*(state==='set'?0.42:0.5));cam.position.set(camT.x,Z[0]+near*3.5,cz);cam.lookAt(camT.x,cam.position.y-Math.tan(pt)*20,cz-20);cinBlend(dt);
}
let last=performance.now();
