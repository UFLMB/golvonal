// PITCH11 – Pontrúgások: szöglet, kirúgás, felállás
// Szögletfelállás: 5 támadó a tizenhatoson belül, emberfogás, egy védő a rövid kapufánál, a többi a kipattanóra vár
function cornerSetup(t,tk,ad,sz){const gx=ad*HW,A=act(teams[t]).filter(p=>p.role!=='GK'&&p!==tk),D2=act(teams[1-t]).filter(p=>p.role!=='GK'),put=(p,d,z)=>p.pos.set(gx-ad*d,0,z);
 A.sort((a,b)=>(b.h||1.8)-(a.h||1.8));const sp=[[7,sz*3],[9,sz*-1],[7,sz*-4.5],[11,sz*1.5],[12,sz*-5]].map(q=>[q[0]+rnd(-1,1),q[1]+rnd(-1,1)]);
 D2.sort((a,b)=>(b.h||1.8)-(a.h||1.8));
 A.forEach((p,i)=>{if(i<5)put(p,sp[i][0],sp[i][1]);else if(i<7)put(p,20+rnd(0,3),(i-5.5)*14);else put(p,48,(i-8)*14)});
 D2.forEach((p,i)=>{if(i<5)put(p,sp[i][0]-0.9,sp[i][1]+sz*0.35);else if(i===5)put(p,1,sz*(GW-0.3));else if(i===6)put(p,5.5,sz*4.8);else if(i<9)put(p,16+(i-7)*2,(i-7.5)*10);else put(p,38,0)});
 const gk=teams[1-t][0];if(!gk.out)gk.pos.set(gx-ad*1.2,0,sz*-0.3)}
let boxG=null;
const inBox=(p,ad,m)=>(p.pos.x*ad+HW)<16.5+m&&Math.abs(p.pos.z)<20.16+m; // ad irányba támadó csapat saját tizenhatosa
function goalKickSetup(t,ad){boxG={t,T:3.5};for(const o of act(teams[1-t]))if(o.role!=='GK'&&inBox(o,ad,1.5))o.pos.x=ad*(-HW+rnd(19,24));
 const D=act(teams[t]).filter(p=>p.role==='D').sort((a,b)=>Math.abs(a.base.z)-Math.abs(b.base.z));D.forEach((p,i)=>{const s=Math.sign(p.base.z)||(i%2?1:-1);if(i<2)p.pos.set(ad*(-HW+11),0,(D[0]===p?1:-1)*(Math.sign(D[0].base.z)||1)*17);else p.pos.set(ad*(-HW+24),0,s*28)})}
function boxRule(p,dt){if(p.team===boxG.t||p.role==='GK')return;const ad=AD[boxG.t];if(!inBox(p,ad,0.6))return;const d=p.pos.x*ad+HW;if(d>14)p.pos.x=ad*(-HW+17.1);else if(Math.abs(p.pos.z)>18)p.pos.z=Math.sign(p.pos.z)*20.8;else p.pos.x+=ad*7*dt;if(p.vel.x*ad<0)p.vel.x=0}
// Biztos kihozatal: csak szabad emberhez passzol, különben előreíveli
function gkBuild(p){const ad=AD[p.team];let b=null,bs=0;for(const m of act(teams[p.team])){if(m===p)continue;const d=hyp(m.pos.x-p.pos.x,m.pos.z-p.pos.z),f=nearestOpp(m).d;if(d<9||d>36||f<7||laneBlocked(p.pos,m.pos,p.team))continue;const q=f+Math.abs(m.pos.z)*0.12+(m.pos.x-p.pos.x)*ad*0.1;if(q>bs){bs=q;b=m}}
 if(b){passTo(p,b,'g');return true}
 const F=act(teams[p.team]).filter(m=>m.role==='F'||m.role==='M').map(m=>[m,nearestOpp(m).d+(m.pos.x-p.pos.x)*ad*0.08]).sort((a,c)=>c[1]-a[1])[0];if(F&&hyp(F[0].pos.x-p.pos.x,F[0].pos.z-p.pos.z)>22){passTo(p,F[0],'lob');return true}return false}
// Szabadrúgásnál a társak helyet hagynak a rúgónak, a bíró pedig nem áll a kamera elé
const fkLane=(x,z,f=1)=>{const F=setDir0,X=x-setBall.x,Z=z-setBall.z,u=X*F.x+Z*F.z,s=X*F.z-Z*F.x;return u<f&&u>-10&&Math.abs(s)<(u<1?3.4:2.4)?[u,s<0?-1:1]:null},fkSide=(u,s,w)=>[setBall.x+setDir0.x*u+setDir0.z*s*w,setBall.z+setDir0.z*u-setDir0.x*s*w];
function fkRoom(t,tk,x,z){let n=0;for(const q of act(teams[t])){if(q===tk)continue;const d=hyp(q.pos.x-x,q.pos.z-z),l=fkLane(q.pos.x,q.pos.z,8);if(d>=4.4&&!l)continue;const s=l?l[1]:n%2?1:-1,[X,Z]=l?fkSide(clamp(l[0],-6,7)-n*1.1,s,4.6+(n%3)*0.9):[x+(q.pos.x-x)/(d||1)*(4.6+n*0.6),z+(q.pos.z-z)/(d||1)*(4.6+n*0.6)];q.pos.set(clamp(X,-HW+1,HW-1),0,clamp(Z,-HH+1,HH-1));n++}
 const r=refs[0],l=r&&setCam==='behind'&&fkLane(r.pos.x,r.pos.z);if(l){const[X,Z]=fkSide(l[0],l[1],5);r.pos.set(X,0,Z);oI.x=X;oI.z=Z}}
// Tévés vágás: ha pontrúgásnál a csapatok új helyre kerülnek, a kép egy pillanatra elsötétül, és a kamera is már a helyén nyit
let tvCutN=0,tvEl=null;function tvCut(){tvCutN=1;if(!tvEl){tvEl=document.createElement('div');tvEl.style.cssText='position:fixed;inset:0;background:#070b09;opacity:0;pointer-events:none';ren.domElement.after(tvEl)}if(tvEl.animate){tvEl.style.display='';tvEl.animate([{opacity:1},{opacity:1,offset:0.2},{opacity:0}],{duration:360,easing:'ease-out'}).onfinish=()=>{tvEl.style.display='none'}}else tvEl.style.display='none'}
const tvP=new Float32Array(64);
function setPiece(t,x,z,type){players.forEach((p,i)=>{tvP[i*2]=p.pos.x;tvP[i*2+1]=p.pos.z});setPieceGo(t,x,z,type);if(state==='set'&&!SO.on&&players.some((p,i)=>!p.out&&i<32&&hyp(p.pos.x-tvP[i*2],p.pos.z-tvP[i*2+1])>1.5))tvCut()}
function setPieceGo(t,x,z,type){if(LAW.miss){missEnd();return}if(type!=='kick'||state!=='after')LAW.tight=null;if(LAW.ofd&&t===LAW.ofd.p.team&&type!=='kick'){ofdEnd();return}LAW.ofd=null;ball.offs=null;ball.ind=null;DRB.o=null;state='set';CIN.on=0;CIN.m=null;ball.pos.set(x,R,z);ball.vel.set(0,0,0);ball.w.set(0,0,0);ball.target=null;ball.offside=null;ball.shot=false;ball.dfl=null;ball.pen=type==='pen';ball.protect=0.6;setBall={x,z};setType=type;
 const ad=AD[t],A=act(teams[t]).filter(p=>p.role!=='GK'),gx=ad*HW;let tk;
 if(type==='gk')tk=teams[t][0];
 else if(SO.on&&SO.tk)tk=SO.tk;
 else if(type==='pen'||(type==='fk'&&hyp(gx-x,z)<30))tk=[...A].sort((a,b)=>b.st.sho-a.st.sho)[0];
 else if(type==='corner'||type==='fk')tk=[...A].sort((a,b)=>b.st.pas-a.st.pas)[0];
 else tk=[...A].sort((a,b)=>hyp(a.pos.x-x,a.pos.z-z)-hyp(b.pos.x-x,b.pos.z-z))[0];
 if(PLK&&t===0&&plTakes(type))tk=PLK;
 let dx=gx-x,dz=-z;if(type==='thr'||type==='gk'){dx=ad*20;dz=-z*0.5}if(type==='kick'){dx=-ad;dz=0.01}
 const l=hyp(dx,dz)||1;tk.dir.set(dx/l,0,dz/l);setDir0={x:dx/l,z:dz/l};setCam=type==='pen'?'behind':(type==='corner'||type==='fk')&&Math.random()<0.6?'behind':'tv';tk.pos.set(x-tk.dir.x*0.7,0,z-tk.dir.z*0.7);
 ball.owner=tk;ball.lastTouch=t;ball.last=tk;tk.hold=0;setTaker=tk;ball.noOff=type==='thr'||type==='corner'||type==='gk';
 for(const p of players){if(p.out)continue;p.vel.set(0,0,0);p.want.set(0,0,0);p.slideT=0;p.boostT=p.kq=null;p.crT=p.rbT=p.wuT=p.jgT=p.dqT=p.airT=p.hhT=p.ftT=p.psT=0;p.stun=0;p.stT=0;p.path=null}
 tk.acT=tk.poseT=tk.talkT=0;tk.pose=null; // a rúgó már nem reklamál
 if(type==='fk')fkRoom(t,tk,x,z);
 boxG=null;if(type==='gk')goalKickSetup(t,ad);
 if(type==='corner')cornerSetup(t,tk,ad,Math.sign(z)||1);
 if(type==='pen'){const gk=teams[1-t][0];gk.pos.set(gx-ad*0.3,0,0);gk.guess=pick([-1,-1,0,1,1]);penSel=null;gk.dvA=gk.diveT=0;if(t===1&&!autoOn&&(!PLK||PLK.role==='GK'))gk.guess=0;tk.lean=Math.random()<0.5?-1:1;
  for(const p of players)if(!p.out&&p!==tk&&p!==gk&&p.pos.x*ad>HW-19)p.pos.x=ad*(HW-rnd(19.5,24))}
 else{const rad=type==='thr'?3:9.15;for(const o of act(teams[1-t])){const ox=o.pos.x-x,oz=o.pos.z-z,d=hyp(ox,oz);if(d<rad){if(d<0.1){o.pos.x=x-ad*rad}else{o.pos.x=x+ox/d*rad;o.pos.z=z+oz/d*rad}}}}
 if(type==='thr')ball.ind={t,k:tk};
 if(type==='fk')wallSet(t,x,z);else WL=null;
 if(t===0)setUser(tk);
 const L={kick:'KICK-OFF',thr:'THROW-IN',corner:'CORNER',gk:'GOAL KICK',fk:'FREE KICK',pen:'PENALTY'};if(!SO.on)banner(L[type],1.1)}
function kickoff(t){if(!tgOn)suitAll(false);resetExtras();kidsClear();bm.visible=true;bm.scale.setScalar(1);for(const p of players)p.g.visible=!p.out;for(const p of players){if(p.out)continue;p.pos.set(p.base.x,0,p.base.z);p.dir.set(AD[p.team],0,0);p.b.position.y=0;p.b.rotation.set(0,0,0);p.pose=null;p.arms[0].rotation.set(0,0,-0.15);p.arms[1].rotation.set(0,0,0.15)}setPiece(t,0,0,'kick')}
function aiSet(tk){const ad=AD[tk.team],d=hyp(ad*HW-setBall.x,setBall.z);
 if(setType==='pen')shoot(tk,rnd(0.5,0.85),false);
 else if(setType==='fk'&&d<28&&Math.random()<0.65)shoot(tk,rnd(0.45,0.8),false,true);
 else if(setType==='corner'){const box=act(teams[tk.team]).filter(m=>m.role!=='GK'&&m!==tk).sort((a,b)=>hyp(a.pos.x-ad*(HW-10),a.pos.z)-hyp(b.pos.x-ad*(HW-10),b.pos.z));if(box[0])passTo(tk,Math.random()<0.85?pick(box.slice(0,5)):box[0],'lob');else aiPass(tk,true)}
 else if(setType==='gk'&&gkBuild(tk));
 else if(!aiPass(tk,false)&&!aiPass(tk,true)){kick(tk,ad*16,rnd(-4,4),setType==='gk'?8:0.3)}}

function inputVec(){let x=0,y=0;if(keys.KeyA||keys.ArrowLeft)x--;if(keys.KeyD||keys.ArrowRight)x++;if(keys.KeyW||keys.ArrowUp)y++;if(keys.KeyS||keys.ArrowDown)y--;
 x+=joy.x;y+=joy.y;const l=hyp(x,y);if(l>1){x/=l;y/=l}if(CIN.on)return{x:AD[0]*y,z:AD[0]*x};if(state==='set'&&setCam==='behind'){const F=setDir0;return{x:-F.z*x+F.x*y,z:F.x*x+F.z*y}}if(PLK&&plPro||TR&&TR.d.gkm)return{x:AD[0]*y,z:AD[0]*x};return{x,z:-y}}
function steer(p,tx,tz,sp){const dx=tx-p.pos.x,dz=tz-p.pos.z,d=hyp(dx,dz);if(d<0.4){p.want.set(0,0,0);return d}const s=Math.min(sp,d*2);p.want.set(dx/d*s,0,dz/d*s);return d}
function possTeam(){return ball.owner?ball.owner.team:-1}
function formTarget(p){const t=p.team,ad=AD[t],pt=possTeam(),b=ball.pos,bA=b.x*ad,bA0=p.base.x*ad,bz=p.base.z,att=pt===t||(pt<0&&ball.lastTouch===t),sm=D.smart>=1,M=TR?0:ment(t);let A,z;
 if(att){if(p.role==='D'){A=clamp(bA-28+M*8,-38,10+Math.max(0,M)*8)+(bA0+36)*0.4;z=bz*1.05}
  else if(p.role==='M'){A=clamp(bA-8+M*6+(bA0+22)*0.6,-30,30+M*6);z=bz*1.1+(b.z-bz)*0.15}
  else{const lim=Math.max(offLine[t],bA)-0.8;A=Math.min(lim,bA+30);if(sm&&p.runT>0)A=lim+(ball.owner===p?8:2.5);z=bz+(b.z-bz)*0.2}}
 if(att&&!TR&&sm&&p.role!=='D'&&Math.abs(bz)>9&&A<HW-20&&bA<18)z=Math.sign(bz)*Math.max(Math.abs(z),HH-6); // a szélsők a vonalnál széthúzzák a pályát
 if(!att){const line=clamp(bA-12+M*7,-44,-2+M*7);
  if(p.role==='D'){A=line+(bA0+36)*0.3;z=bz*0.75+b.z*0.3;
   if(sm){let mo=null,md=7;for(const o of teams[1-t]){if(o.out||o.role==='GK')continue;const d=hyp(o.pos.x-A*ad,o.pos.z-z);if(d<md){md=d;mo=o}}if(mo){A=Math.min(A,mo.pos.x*ad-1.5);z+=(mo.pos.z-z)*0.6}}}
  else if(p.role==='M'){A=line+12+(bA0+22)*0.3;z=bz*0.7+b.z*0.35}
  else{A=M<-0.8?Math.max(line+20,-24):Math.max(line+28,-10);z=bz*0.8+b.z*0.2}}
 return[clamp(A*ad,-HW+2,HW-2),clamp(z,-HH+2,HH-2)]}
const offLine=[HW,HW],support=new Map();
const chase=new Set();
const usX=()=>PLK?(humT<0.5?PLK:null):user; // zárolva a többiek nem számítanak rád, amíg te irányítasz
function pickChasers(){chase.clear();support.clear();const b=ball.pos;
 for(const t of[0,1]){const a=act(teams[1-t]).map(o=>o.pos.x*AD[t]).sort((x,y)=>y-x);offLine[t]=a[1]??HW}
 const o=ball.owner;if(o&&D.smart>=1){const ad=AD[o.team];act(teams[o.team]).filter(m=>m!==o&&(m!==usX()||autoNow)&&m.role!=='GK').map(m=>[m,hyp(m.pos.x-o.pos.x,m.pos.z-o.pos.z)]).sort((x,y)=>x[1]-y[1]).slice(0,2).forEach(([m],k)=>{
  const sz=k?-1:1,tx=clamp(o.pos.x+ad*9,-HW+2,HW-2),tz=clamp(o.pos.z+sz*10,-HH+2,HH-2),fx=clamp(Math.min(tx*ad,Math.max(offLine[o.team],o.pos.x*ad)-0.8)*ad,-HW+2,HW-2);support.set(m,[fx,tz])})}for(const t of[0,1]){if(ball.owner&&ball.owner.team===t)continue;
 if(!ball.owner&&ball.target&&ball.target.team===t&&(ball.target!==usX()||autoNow)&&!ball.target.out){chase.add(ball.target);continue}
 const C=act(teams[t]).filter(p=>p.role!=='GK'&&(p!==usX()||autoNow)&&p.stun<=0).map(p=>[p,hyp(p.pos.x-b.x,p.pos.z-b.z)]).sort((a,b)=>a[1]-b[1]);if(!C.length)continue;
 if(t===1||!user||PLK||autoNow){chase.add(C[0][0]);if((D.smart>=2||(!TR&&D.smart>=1&&(pressing(t)||ment(t)>0.5)))&&ball.owner&&C[1]&&C[1][1]<11)chase.add(C[1][0])}
 else{const ud=hyp(user.pos.x-b.x,user.pos.z-b.z);if((!ball.owner&&C[0][1]<ud-2)||(ball.owner&&C[0][1]<12))chase.add(C[0][0])}}}
