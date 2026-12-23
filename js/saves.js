// PITCH11 – Védések, blokkok, labdabirtoklás, játékvezetők
// Védések: hova tartana a labda a gólvonalon, és abból fogás, szögletre tolás vagy kiütés
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*2;
const inHands=p=>p.role==='GK'&&!p.bp&&Math.abs(p.pos.x+AD[p.team]*HW)<16.5&&Math.abs(p.pos.z)<20.16;
function goesWide(){const v=ball.vel,w=ball.w,b=ball.pos;if(Math.abs(v.x)<4||v.x*b.x<0)return false;const r=simTo(b,v.x,v.y,v.z,[w.x,w.y,w.z],Math.sign(v.x)*HW);return!!r&&(Math.abs(r.z)>GW+0.6||r.y>GH+0.5)}
function gkReach(p,y){if(!(ball.shot&&ball.lastTouch!==p.team))return 1.4+p.st.gk*0.004+(p.diveT>0?0.9:0);return SV.base+(p.spA>0&&p.spA<0.6?SP.reach:0)+(p.st.gk-80)*0.012+(p.diveT>0?SV.dive*clamp((0.9-p.diveT)/SV.dt,0,1):0)-(y>1.7?SV.hi:0)}
const SV={dt:0.42,hi:0.4,lat:0.25,read:0.6,base:1.05,dive:0.85,miss:0.05,cz:0.35,cy:0.12,near:0.07,us:0.055,uv:0.034};
function gkTouch(p){ball.kn=0;ball.dfl=null;ball.hd=true;ball.w.set(0,0,0);ball.kicker=p;ball.last=p;ball.lastTouch=p.team;ball.cool=0.5;ball.offside=null;ball.target=null;ball.pen=false}
function gkSave(p,sp){const b=ball.pos,v=ball.vel,w=ball.w,ad=AD[p.team],gx=-ad*HW,ln=(b.x-gx)*ad,shot=ball.shot&&ball.lastTouch!==p.team;
 const r=v.x*ad<-2&&ln>0?simTo(b,v.x,v.y,v.z,[w.x,w.y,w.z],gx):null,cy=r?r.y:b.y,cz=r?r.z:b.z,offL=(p.pos.x-gx)*ad>2.2,reach=Math.abs((offL?b.z:cz)-p.pos.z),near=nearestOpp(p).d;
 // Jól helyezett, erős lövésnél lemaradhat róla
 if(shot&&Math.random()<clamp(SV.miss+(p.spA>0?SP.miss:0)+(offL?0.13+0.5*Math.min(1,reach/1.3)**2:SV.cz*(Math.abs(cz)/GW)**2)+(cy>1.6?SV.cy:0)+(sp-20)*0.012+(86-p.st.gk)*0.01+(ball.pen?(p.team===0&&penSel?0.05:PENM):0)+(ball.fk?0.42*Math.abs(cz)/GW:0),0.02,ball.pen||ball.fk?0.85:0.6)){ball.kicker=p;ball.cool=0.6;return}
 const hold=shot&&p.spA>0?0.06:shot?clamp(1-(sp-9)*0.046-reach*0.16-(cy>1.8?0.2:0)+(p.st.gk-78)*0.008-(p.dvA>0?HD.dive+0.12*p.dvS:0)-(ball.hd?0.2:0),0.06,0.97):b.y>1.7&&near<2?0.6:sp>8+p.st.gk*0.12?0.4:1;
 const crowdN=nearCount(teams[1-p.team],b.x,b.z,2.3);
 if(!shot&&b.y>1.55&&crowdN&&Math.random()<0.3+0.28*crowdN){gkFist(p);return}
 if(shot&&sp<15&&!(p.dvA>0)&&!(p.spA>0)&&Math.random()<ERR.slip){ball.kicker=p;ball.cool=0.7;act1(p,'fumble',0.6);say(`Oh no! It slips through ${p.name}!`);return}
 if(Math.random()<hold&&Math.random()<clamp(ERR.spill+(86-p.st.gk)*0.002+(shot?Math.max(0,sp-14)*0.002:0)+crowdN*0.012,0.005,0.07)){gkTouch(p);v.set(ad*rnd(1.5,3.5),rnd(0.8,2),rnd(-2.2,2.2));ball.shot=false;p.stun=Math.max(p.stun,0.4);act1(p,'fumble',0.6);say(pick([`${p.name} spills it!`,`It pops out of ${p.name}’s hands!`]));chanceBuzz();return}
 if(Math.random()<hold){act1(p,b.y>1.35?'catchH':'catchL',0.55);give(p);return}
 if(!(p.spA>0))act1(p,'punch',0.45);
 const sd=Math.sign(Math.abs(cz)>0.3?cz:b.z)||1;let how='out';if(p.spA>0&&shot)say(p.spK==='star'?`${p.name} makes himself huge! What a block!`:`${p.name} blocks it with his legs!`);
 if(shot&&ln>0.15){const t=clamp(ln/rnd(4,6),0.2,0.6),vz=(GW+0.95-b.z*sd)/t;
  if(cy>1.55&&Math.random()<0.85){how='over';gkTouch(p);v.set(-ad*ln/t,(GH+0.65-b.y)/t+G*t/2,sd*rnd(0,1.5));if(!(p.diveT>0))p.jumpT=0.45}
  else if(Math.abs(cz)>0.8&&vz<16&&Math.random()<0.85){how='wide';gkTouch(p);v.set(-ad*ln/t,rnd(0.6,2),sd*vz)}}
 if(how==='out'){gkTouch(p);const s=clamp(sp*rnd(0.3,0.5),5,12),a=rnd(0.5,1.25);v.set(ad*Math.cos(a)*s,rnd(1.5,4),sd*Math.sin(a)*s)}
 if(shot){banner('SAVE!',0.8);emo('save',1-p.team);if(ball.shooter)setPose(ball.shooter,'head',1.4);chanceBuzz();say(how==='over'?`${p.name} tips it over the bar!`:how==='wide'?`${p.name} turns it round the post!`:`${p.name} parries the shot!`)}
 else say(`${p.name} punches clear.`);ball.shot=false}
const nearCount=(L,x,z,r)=>L.reduce((n,q)=>n+(!q.out&&hyp(q.pos.x-x,q.pos.z-z)<r?1:0),0);
// Blokkolt lövés: megpattan, visszapattan vagy irányt változtatva továbbmegy
function blockShot(p,sp){const v=ball.vel,on=Math.random()<0.6,a=Math.atan2(v.z,v.x)+(Math.random()<0.5?-1:1)*(on?rnd(0.2,0.9):rnd(1.5,3.1)),s=sp*(on?rnd(0.55,0.8):rnd(0.2,0.4));
 v.set(Math.cos(a)*s,rnd(0.5,on?4.5:3),Math.sin(a)*s);ball.w.set(0,0,0);ball.sT=0;ball.kicker=p;ball.cool=0.4;ball.dfl=p.team;ball.hd=true;if(!on)ball.lastTouch=p.team;teams[p.team][0].rt=rnd(0.16,0.27);teams[p.team][0].rerr=gauss()*0.4;ball.target=null;p.stun=Math.max(p.stun,0.2);act1(p,'block',0.4);ball.kn=0;thud(0.5);
 if(!on){ball.last=p;ball.shot=false}say(on?`It takes a deflection off ${p.name}!`:`${p.name} blocks the shot!`)}
// Távolság a játékostól; vetődő kapusnál az egész kinyújtott test számít
function bodyD(p,b){const dx=b.x-p.pos.x;let dz=b.z-p.pos.z;if(p.dvA>0.1&&p.dvA<1.1){const s=dz*p.diveDir;dz=s>0?Math.max(0,s-1.7):s}return hyp(dx,dz)}
const calm=p=>p===user&&!(btn.b2||keys.Space)&&nearestOpp(p).d>1.8&&hyp(AD[0]*HW-p.pos.x,p.pos.z)>11;
// Fejes: megvárja, amíg a labda a homlokához ér (vagy tovább már csak távolodna)
function headWait(p,d,dt){const b=ball.pos,v=ball.vel,k=(p.h||1.8);if(d<0.3)return false;const nx=b.x+v.x*dt-p.pos.x-p.vel.x*dt,nz=b.z+v.z*dt-p.pos.z-p.vel.z*dt,ny=b.y+v.y*dt;return hyp(nx,nz)<d-0.004&&ny>k-0.2&&ny<k+0.6}
function updBall(dt){if(ball.shot)ball.sT+=dt;ball.tgT=ball.owner?0:(ball.tgT||0)+dt;
 if(boxG){const ad=AD[boxG.t],o=ball.owner;boxG.T-=dt;if(boxG.T<=0||(ball.pos.x*ad+HW)>16.5||Math.abs(ball.pos.z)>20.16||(o&&o.team!==boxG.t))boxG=null}
const b=ball.pos,v=ball.vel;if(ball.cool>0)ball.cool-=dt;if(ball.protect>0)ball.protect-=dt;
 if(ball.owner){const o=ball.owner,s=hyp(o.vel.x,o.vel.z),off=0.5+s*0.075*(0.5+0.5*Math.abs(Math.sin(o.ph*0.55)));b.set(o.pos.x+o.dir.x*off,R,o.pos.z+o.dir.z*off);v.copy(o.vel);ball.w.set(v.z/R,0,-v.x/R);spinVis(dt);
  if(inHands(o)&&o.dvA>0){const q=heldBall(o);b.set(clamp(q[0],-HW+0.3,HW-0.3),q[1],q[2]);o.handT=0}
  else if(inHands(o)&&o.thr){gkThrowTick(o,dt);return}
  else if(inHands(o)){{const q=heldBall(o);b.set(clamp(q[0],-HW+0.3,HW-0.3),q[1],q[2])}o.handT=(o.handT||0)+dt;if(o===user&&o.handT>8){gkPunt(o);say(`${o.name} has to release the ball.`);return}} // 8 másodperces szabály
  if(ball.sn){const k=Math.exp(-dt*14);ball.sn.multiplyScalar(k);if(ball.sn.lengthSq()<1e-4)ball.sn=null;else b.add(ball.sn)} // átvételkor a labda odagördül a lábhoz (kézhez), nem ugrik oda
  if(ball.protect<=0&&o.immune<=0&&!inHands(o))for(const p of teams[1-o.team]){if(p.out||p.stun>0||p.slideT>0||(p===user&&!p.jock&&!autoNow))continue;
   if(bodyD(p,b)<1.1&&Math.random()<dt*(p===user?1.4:p.role==='GK'?(p.dvA>0&&p.dvA<0.55?O1.win:p.dvA>0?0.5:3):D.tk)){const w=p.role==='GK'&&p.dvA>0?clamp(O1.w+(p.st.gk-82)*0.01,0.3,0.85):tackleWin(p,o)+(p.jock?0.1:0);
    if(Math.random()<w)steal(p,o);else if(p!==user&&Math.random()<(p.role==='GK'?0.04:0.15))foul(p,o,1);else p.stun=0.35;break}}
  return}
 physics(dt);
 let best=null,bd=1e9,mode='';for(const p of players){if(p.out||p.stun>0||p.slideT>0||(p===ball.kicker&&ball.cool>0))continue;
  const gx=-AD[p.team]*HW,gk=p.role==='GK'&&Math.abs(p.pos.x-gx)<16.5&&Math.abs(p.pos.z)<20.16,d=hyp(p.pos.x-b.x,p.pos.z-b.z);
  let m='';if(gk&&Math.abs(b.x)<HW&&!(ball.shot&&ball.lastTouch!==p.team&&goesWide())&&d<gkReach(p,b.y)&&b.y<(p.jumpT>0?3.1:2.7))m='gk';else if(d<(ball.shot&&ball.lastTouch!==p.team?1.2:0.95)&&b.y<1.25)m='feet';else if(d<0.8&&b.y>=1.25&&b.y<(p.h||1.8)+0.6)m=calm(p)?(b.y<1.6||v.y>0&&b.y<1.9?'chest':''):b.y<(p.h||1.8)-0.36?'chest':headWait(p,d,dt)?'':'head';
  const dd=m==='gk'&&b.y>1.6?d-0.8:d;if(m&&dd<bd){best=p;bd=dd;mode=m}} // magas labdánál a kapus keze följebb ér
 if(best){const sp=v.length();
  if(mode==='gk')gkSave(best,sp);
  else if(mode==='feet'&&ball.shot&&ball.lastTouch!==best.team&&sp>11)blockShot(best,sp);
  else if(mode==='head')header(best,sp);
  else if(b.y>R+0.15&&b.y<1.15&&sp>5&&wantsVolley(best))volley(best);
  else receive(best,sp)}}
let refs=[];
function makeOfficial(col){const g=new THREE.Group(),R=buildRig({h:1.8,bd:1,sk:1,hs:1,hc:0,bp:0,bt:0},{c:col,sh:0x111111,so:0x111111,num:0x333333},false,'','',false);g.add(R.b);scene.add(g);
 return{g,b:R.b,legs:R.legs,knees:R.knees,elbows:R.elbows,arms:R.arms,eyes:R.eyes,mouth:R.mouth,pos:g.position,vel:new THREE.Vector3(),ph:0,flagT:0}}
function initOfficials(){refs=[makeOfficial(0x111111),makeOfficial(0xf2e14a),makeOfficial(0xf2e14a)];refs[0].pos.set(-8,0,10);refs[1].pos.set(20,0,-HH-1);refs[2].pos.set(-20,0,HH+1);
 cardM=new THREE.Mesh(new THREE.PlaneGeometry(0.12,0.17),new THREE.MeshBasicMaterial({color:0xffd400,side:THREE.DoubleSide}));cardM.position.set(0,-0.62,0.05);cardM.visible=false;refs[0].arms[1].add(cardM);
 fo4=makeOfficial(0x111111);fo4.pos.set(4,0,-(HH+1.6));b4C=document.createElement('canvas');b4C.width=128;b4C.height=72;board4=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.62),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(b4C)}));board4.position.set(3.4,2.1,-(HH+1.3));board4.visible=false;scene.add(board4);
 coaches=[0,1].map(k=>{const R=buildRig({h:1.82,bd:1.05,sk:k?3:1,hs:k?4:1,hc:k?0:3,bp:1,bt:0},{c:0x1e2430,sh:0x2a2f38,so:0x111111,num:0x1e2430,full:1},false,'','',false),g=new THREE.Group();g.add(R.b);scene.add(g);return{g,b:R.b,legs:R.legs,knees:R.knees,arms:R.arms,elbows:R.elbows,eyes:R.eyes,mouth:R.mouth,pos:g.position,h:1.82}});
 {const R=buildRig({h:2,bd:1.45,sk:0,hs:4,hc:0,bp:0,bt:4},{c:0x3ad16b,sh:0x3ad16b,so:0x3ad16b,num:0xffffff,full:1},false,'','',false),g=new THREE.Group(),hd=new THREE.Mesh(gSph,Mt(0x3ad16b));hd.scale.set(0.3,0.28,0.28);R.head.add(hd);
  for(const sx of[-1,1]){const e=new THREE.Mesh(gSph,Mt(0xffffff));e.scale.setScalar(0.07);e.position.set(sx*0.1,0.06,0.24);R.head.add(e);const pu=new THREE.Mesh(gSph,Mt(0x111111));pu.scale.setScalar(0.035);pu.position.set(sx*0.1,0.06,0.3);R.head.add(pu);const ea=new THREE.Mesh(gSph,Mt(0x2a9a55));ea.scale.set(0.08,0.12,0.05);ea.position.set(sx*0.22,0.24,0);R.head.add(ea)}
  g.add(R.b);scene.add(g);mascot={g,b:R.b,legs:R.legs,arms:R.arms,pos:g.position,h:2}}
 extras.push(fo4,mascot,...coaches);resetExtras();
 for(const r of[refs[1],refs[2]]){const f=new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.3),new THREE.MeshBasicMaterial({color:0xffd400,side:THREE.DoubleSide}));f.position.set(0.15,-0.6,0.1);r.arms[1].add(f)}}
function moveRef(r,tx,tz,dt,fc){const dx=tx-r.pos.x,dz=tz-r.pos.z,d=hyp(dx,dz),sp=Math.min(7,d*1.5),k=Math.min(1,dt*4);r.vel.x+=((d>0.3?dx/d*sp:0)-r.vel.x)*k;r.vel.z+=((d>0.3?dz/d*sp:0)-r.vel.z)*k;r.pos.x+=r.vel.x*dt;r.pos.z+=r.vel.z*dt;
 const s=hyp(r.vel.x,r.vel.z);r.g.rotation.y=s>0.5?Math.atan2(r.vel.x,r.vel.z):Math.atan2(fc[0]-r.pos.x,fc[1]-r.pos.z);r.ph+=Math.PI*2/stride(s)*s*dt;const q=gait(r.ph,s);r.b.position.y=q.y;r.b.rotation.x=0.03+0.015*s;
 for(const i of[0,1]){r.legs[i].rotation.x=q.h[i];if(r.knees)r.knees[i].rotation.x=q.k[i];if(r.elbows)r.elbows[i].rotation.x=q.el}r.arms[0].rotation.x=-q.arm;if(r.flagT>0){r.flagT-=dt;r.arms[1].rotation.x=Math.PI;if(r.elbows)r.elbows[1].rotation.x=0}else if(r.ptT>0){r.ptT-=dt;r.arms[1].rotation.x=-1.6;if(r.elbows)r.elbows[1].rotation.x=0}else r.arms[1].rotation.x=q.arm}
function updOfficials(dt){if(!refs.length)return;const b=ball.pos,f=[b.x,b.z];
 moveRef(refs[0],clamp(b.x-8,-HW+4,HW-4),clamp(b.z+(b.z>0?-10:10),-HH+3,HH-3),dt,f);
 moveRef(refs[1],clamp(Math.max(offLine[0],b.x),0,HW),-HH-1,dt,f);moveRef(refs[2],clamp(-Math.max(offLine[1],-b.x),-HW,0),HH+1,dt,f)}
