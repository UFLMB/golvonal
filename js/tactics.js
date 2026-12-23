// PITCH11 – Meccsmenet: hosszabbítás, taktika állás és idő szerint, letámadás és kontra, tisztázás, beadás, előnyszabály
const TAC={half:0,stop:0,add:null,wait:0,tr:-1,tT:0,last:-1,ment:[0,0],mT:0,adv:null};
function tacReset(){TAC.half=half;TAC.stop=0;TAC.add=null;TAC.wait=0;TAC.tr=TAC.last=-1;TAC.tT=TAC.mT=0;TAC.ment[0]=TAC.ment[1]=0;TAC.adv=null;hud.t=''}
// Elvesztegetett idő (percben): gól, lap, csere, szabálytalanság
const lost=m=>{if(TR)return;TAC.stop+=m;if(m>0.2&&boardT>0){boardT=0;board4.visible=false}};
// Lejárt-e a félidő? A hosszabbítást a tábla jelzi; ígéretes támadás közben a bíró kivárja a végét
function timeUp(){const L=HL[half];if(clock<L)return false;
 if(TAC.add===null){TAC.add=clamp(Math.round((half===2?1.3:half===1?0.4:0)+TAC.stop+rnd(0,0.9)),half===2?1:0,7);if(TAC.add){banner('+'+TAC.add+(TAC.add>1?' MINUTES':' MINUTE'),1.8,'#ffd400');say(`${TAC.add} minute${TAC.add>1?'s':''} of added time.`);boardShow('+'+TAC.add)}}
 if(clock<L+TAC.add)return false;const o=ball.owner,t=o?o.team:ball.lastTouch,go=ball.shot||ball.pos.x*AD[t]>HW-30||ball.pos.y>1.5;return!go||clock>L+TAC.add+0.9}
let boardT=0;
function boardShow(txt){if(!b4C||!board4||!fo4)return;const g=b4C.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,72);g.font='bold 50px system-ui';g.textAlign='center';g.fillStyle='#ffb02a';g.fillText(txt,64,54);board4.material.map.needsUpdate=true;fo4.pos.set(3.4,0,-(HH+1.6));fo4.g.rotation.y=0;board4.position.set(3.4,2.16,-(HH+1.32));board4.visible=true;boardT=5}
// Hozzáállás: −1 = kihúzza az eredményt, +1 = mindent előre. Állás, idő és emberhátrány szerint
function tacTick(dt){if(TR)return;if(boardT>0&&(boardT-=dt)<=0)board4.visible=false;else if(boardT>0)setPose(fo4,'board',boardT+0.3);
 if((TAC.mT-=dt)<0){TAC.mT=1;const late=clamp((clock-55)/33,0,1);for(const t of[0,1]){const d=score[t]-score[1-t],men=act(teams[t]).length-act(teams[1-t]).length;let m=d<0?0.2+0.35*Math.min(2,-d)*0.6+0.75*late:d>0?-0.1-0.55*late*(d>1?0.8:1):0.12*late;m+=men*0.12;TAC.ment[t]+=(clamp(m,-1,1)-TAC.ment[t])*0.3}}
 const t=ball.owner?ball.owner.team:-1;if(t>=0&&t!==TAC.last){if(TAC.last>=0){TAC.tr=t;TAC.tT=4.2;const o=ball.owner,ad=AD[t];if(o.pos.x*ad<14&&D.smart>=1)act(teams[t]).filter(p=>p!==o&&p!==user&&(p.role==='F'||p.role==='M')&&p.pos.x*ad>o.pos.x*ad-6).sort((a,b)=>b.pos.x*ad-a.pos.x*ad).slice(0,3).forEach(p=>p.runT=Math.max(p.runT||0,1.6))}TAC.last=t}else if(TAC.tT>0)TAC.tT-=dt;
 if(TAC.adv&&state!=='play')TAC.adv=null;else if(TAC.adv){const A=TAC.adv;A.T-=dt;const o=ball.owner;if(o&&o.team!==A.t){TAC.adv=null;A.back()}else if(A.T<=0||ball.shot)TAC.adv=null}}
const ment=t=>t===0&&utM()!==null?utM():TAC.ment[t],counter=t=>TAC.tT>0&&TAC.tr===t,pressing=t=>TAC.tT>0&&TAC.tr===1-t&&TAC.tT>1.6;
// Mennyire veszélyes egy passz: odaér-e valamelyik ellenfél, mire a labda elhalad mellette (0 = tiszta, 1 = biztos labdavesztés)
function passRisk(p,x,z,v){const dx=x-p.pos.x,dz=z-p.pos.z,d=hyp(dx,dz)||1,ux=dx/d,uz=dz/d;let r=0;for(const o of teams[1-p.team]){if(o.out||o.stun>0)continue;const ox=o.pos.x+o.vel.x*0.2-p.pos.x,oz=o.pos.z+o.vel.z*0.2-p.pos.z,a=ox*ux+oz*uz;if(a<-0.1||a>d-0.4)continue;const q=Math.abs(ox*uz-oz*ux),reach=(a<1.6?0.7:0.9)+Math.max(0,a/v-0.35)*3;r=Math.max(r,clamp((reach-q)/1.1+0.35,0,1))}return r}
// Labda az oldalvonalon túlra (szerelésből kipattanva vagy tisztázásnál)
function toTouch(p,hard){const s=Math.sign(ball.pos.z)||1;kick(p,p.vel.x*0.5+rnd(-3,3)+(hard?AD[p.team]*rnd(3,9):0),s*(hard?rnd(10,15):rnd(4,6)+(HH-Math.abs(ball.pos.z))*0.55),hard?rnd(2,6):rnd(0.2,1.6));if(!hard)p.kickT=0;ball.target=null;ball.noOff=false}
// Felszabadítás saját kapu előtt: ha a szélen van, kirúgja; középen magasan előre
function clearBall(p){const ad=AD[p.team];if(Math.abs(p.pos.z)>HH-15&&Math.random()<0.6){toTouch(p,true);say(`${p.name} puts it into touch.`,true)}else{const a=rnd(-0.55,0.55)+Math.sign(p.pos.z)*0.25,v=rnd(17,23);kick(p,ad*Math.cos(a)*v,Math.sin(a)*v,rnd(7,10.5),[0,0,ad*14]);ball.target=null;ball.noOff=false;say(`${p.name} clears the danger!`,true)}return true}
// Beadás a szélről: rövid saroknál, hosszúnál vagy visszagurítva érkező társnak
function crossBall(p){const ad=AD[p.team],B=act(teams[p.team]).filter(m=>m!==p&&m.role!=='GK'&&m.pos.x*ad>HW-19&&Math.abs(m.pos.z)<13&&!isOff(p,m));if(!B.length)return false;const m=B.map(m=>[m,Math.min(4,nearestOpp(m).d)+(m.role==='F'?1.5:0)+rnd(0,2)-Math.abs(m.pos.z)*0.08]).sort((a,b)=>b[1]-a[1])[0][0],low=p.pos.x*ad>HW-9&&passRisk(p,m.pos.x,m.pos.z,15)<0.45;passTo(p,m,low?'drv':'lob');say(`${p.name} ${low?'cuts it back':'whips in the cross'}…`,true);return true}
// Előnyszabály: ha a szabálytalanság után is a megfújt csapatnál marad a labda jó helyzetben, a bíró továbbengedi; ha 2,5 mp-en belül elveszik, visszafújja
function advantage(f,v,call){if(TR||TAC.adv)return false;const ad=AD[v.team];if(v.pos.x*ad<-5||v.pos.x*ad>HW-17)return false;const m=act(teams[v.team]).filter(q=>q!==v&&q.role!=='GK').map(q=>[q,hyp(q.pos.x-ball.pos.x-ball.vel.x*0.3,q.pos.z-ball.pos.z-ball.vel.z*0.3)]).sort((a,b)=>a[1]-b[1])[0];if(!m||m[1]>6.5)return false;let on=9;for(const o of act(teams[f.team]))if(o!==f)on=Math.min(on,hyp(o.pos.x-ball.pos.x,o.pos.z-ball.pos.z));if(on<m[1]+0.8)return false;
 v.stun=Math.max(v.stun,1);v.fF=0;v.fS=Math.random()<0.5?-1:1;v.fallT=1.15;f.stun=Math.max(f.stun,0.5);if(ball.owner===v){const q=m[0],dx=q.pos.x-ball.pos.x,dz=q.pos.z-ball.pos.z,l=hyp(dx,dz)||1,s=Math.max(5,solveGround(l,3));kick(v,dx/l*s,dz/l*s,0.2);v.kickT=0;ball.target=q;ball.tgT=0;ball.noOff=false;if(q.team===0)setUser(q)}
 say('Advantage! The referee waves play on.');offEv('adv',v.team);const x=v.pos.x,z=v.pos.z;TAC.adv={t:v.team,T:2.5,back:()=>call(x,z)};return true}
