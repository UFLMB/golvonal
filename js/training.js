// PITCH11 – Edzőközpont: edzőpálya és gyakorlatok
// ==== Edzőközpont: külön, nappali edzőpálya és nyolc gyakorlat ====
const TRK='pitch11_train',trBest=()=>{try{return JSON.parse(localStorage.getItem(TRK)||'{}')||{}}catch(e){return{}}};
let TG=null,tgOn=false,trHide=[],trLight=null;const TC={n:0,down:[]};
// --- helyszín ---
function groundBuild(){const G=TG=new THREE.Group(),add=(geo,mat,x,y,z,ry)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;G.add(m);return m},box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E3=new THREE.Euler();
 const inst=(geo,mat,L,cols)=>{const m=new THREE.InstancedMesh(geo,mat,L.length),c=new THREE.Color();L.forEach((a,i)=>{m.setMatrixAt(i,M4.compose(V3(a[0],a[1],a[2]),Q.setFromEuler(E3.set(a[6]||0,a[7]||0,0)),V3(a[3]||1,a[4]||a[3]||1,a[5]||a[3]||1)));if(cols)m.setColorAt(i,c.setHex(pick(cols)))});m.frustumCulled=false;G.add(m);return m};
 // égbolt felhőkkel
 {const cv=document.createElement('canvas');cv.width=1024;cv.height=512;const g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,0,262);gr.addColorStop(0,'#2f77c4');gr.addColorStop(0.6,'#7fb6e6');gr.addColorStop(1,'#d9ebf5');g.fillStyle=gr;g.fillRect(0,0,1024,512);
  for(let i=0;i<34;i++){const x=Math.random()*1024,y=120+Math.random()*110,w=rnd(18,55);for(let j=0;j<12;j++){const cx=x+rnd(-w,w)*1.6,cy=y+rnd(-5,5),r=rnd(6,15),q=g.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(cx-r,cy-r,2*r,2*r)}}
  add(new THREE.SphereGeometry(325,32,16),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.BackSide,fog:false}),0,0,0)}
 // dombok, erdősáv
 inst(new THREE.SphereGeometry(1,18,8),Mt(0xffffff),[...Array(9)].map((_,i)=>[-240+i*60+rnd(-15,15),-6,-190+rnd(-20,20),rnd(55,85),rnd(20,36),40]),[0x5d8a5c,0x6a9566,0x55805a]);
 const T=[];for(let i=0;i<190;i++){const back=i<110,x=back?rnd(-125,125):(i%2?1:-1)*rnd(HW+19,HW+60),z=back?rnd(-HH-66,-HH-36):rnd(-HH-36,HH+34);T.push([x,z,rnd(0.75,1.35),i%3===0])}
 inst(new THREE.CylinderGeometry(0.22,0.32,3,6),Mt(0x5a4430),T.map(t=>[t[0],1.5,t[1],t[2]]));
 inst(new THREE.IcosahedronGeometry(2.6,1),Mt(0xffffff),T.filter(t=>!t[3]).flatMap(t=>[[t[0],5*t[2],t[1],t[2],t[2]*1.15,t[2]],[t[0]+1.1*t[2],4*t[2],t[1]+0.6,t[2]*0.7]]),[0x3f7a35,0x4c8a3d,0x5b9444,0x376d33]);
 inst(new THREE.ConeGeometry(2.1,8.5,8),Mt(0xffffff),T.filter(t=>t[3]).map(t=>[t[0],5.6*t[2],t[1],t[2]]),[0x2b5c36,0x346a3d]);
 // kerítés: háló, oszlopok
 {const fm=netM.clone();fm.color.setHex(0x4c5a55);for(const[w,x,z,r]of[[W+34,0,-HH-9,0],[H+26,HW+16,4,-Math.PI/2],[H+26,-HW-16,4,Math.PI/2]]){const f=netPlane(w,4);f.material=fm;f.position.set(x,2,z);f.rotation.y=r;G.add(f);const b=add(box(w,0.07,0.07),Mt(0x46524e),x,4,z,r)}
  const P=[];for(let x=-HW-17;x<=HW+17;x+=4.35)P.push([x,2,-HH-9]);for(const s of[-1,1])for(let z=-HH-9;z<HH+18;z+=4.5)P.push([s*(HW+16),2,z]);inst(new THREE.CylinderGeometry(0.05,0.05,4,6),Mt(0x46524e),P)}
 // edzőközpont épülete
 {const wl=Mt(0xe9ecec),dk=Mt(0x26313a),gl=new THREE.MeshStandardMaterial({color:0x6f9db8,roughness:0.2,metalness:0.3}),z=-HH-19;add(box(56,7.2,11),wl,-6,3.6,z);add(box(59,0.5,14),dk,-6,7.4,z+0.6);add(box(50,1.7,0.2),gl,-6,5.4,z+5.55);add(box(50,2.2,0.2),gl,-6,1.9,z+5.55);add(box(14,4.6,8),dk,30,2.3,z+1);add(box(12,2.4,0.2),gl,30,2.2,z+5.05);
  inst(box(0.16,6.6,0.26),dk,[...Array(17)].map((_,i)=>[-31+i*3.125,3.5,z+5.62]));
  const cv=document.createElement('canvas');cv.width=1024;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#26313a';g.fillRect(0,0,1024,96);g.fillStyle='#fff';g.font="italic 900 66px 'Barlow Condensed',system-ui,sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText('PITCH11 TRAINING CENTRE',512,50);g.fillStyle='#3ad16b';g.fillRect(0,88,1024,8);add(new THREE.PlaneGeometry(26,2.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}),-6,8.9,z+7.7)}
 // reklámháló a kerítésen
 {const cv=document.createElement('canvas');cv.width=1024;cv.height=64;const g=cv.getContext('2d');g.fillStyle='#0f3d24';g.fillRect(0,0,1024,64);g.font="italic 800 40px 'Barlow Condensed',system-ui,sans-serif";g.textAlign='center';g.textBaseline='middle';['PITCH11 ACADEMY','WORK HARD','PLAY SMART'].forEach((t,i)=>{g.fillStyle=i?'#d9f5e2':'#3ad16b';g.fillText(t,170+i*341,34)});const t=new THREE.CanvasTexture(cv);t.wrapS=THREE.RepeatWrapping;t.repeat.x=4;add(new THREE.PlaneGeometry(W+30,1.5),new THREE.MeshLambertMaterial({map:t}),0,0.85,-HH-8.9)}
 // villanyoszlopok, kispadok, kiskapuk, labdák, bábuk
 {const P=[];for(const s of[-1,1])for(const x of[-HW-9,HW+9])P.push([x,7,s*(HH+7)]);inst(new THREE.CylinderGeometry(0.12,0.2,14,8),Mt(0x9aa3a8),P);inst(box(2.4,0.9,0.3),Mt(0xdfe5e8),P.map(p=>[p[0],14.1,p[2]]));
  for(const x of[-14,14]){add(box(6,0.12,0.5),Mt(0x3ad16b),x,0.5,-HH-5.4);add(box(6,0.7,0.08),Mt(0x26313a),x,0.95,-HH-5.68);add(box(0.1,0.5,0.4),Mt(0x26313a),x-2.6,0.25,-HH-5.4);add(box(0.1,0.5,0.4),Mt(0x26313a),x+2.6,0.25,-HH-5.4)}
  for(const x of[-31,31]){const g=new THREE.Group();const b=(w,h,d,X,Y,Z)=>{const m=new THREE.Mesh(box(w,h,d),white);m.position.set(X,Y,Z);g.add(m)};b(0.07,1.5,0.07,-1.4,0.75,0);b(0.07,1.5,0.07,1.4,0.75,0);b(2.87,0.07,0.07,0,1.5,0);b(2.87,0.05,0.05,0,0.03,-0.9);const n=netPlane(2.8,1.75);n.position.set(0,0.75,-0.45);n.rotation.x=0.54;g.add(n);g.position.set(x,0,-HH-4.6);G.add(g)}
  inst(new THREE.SphereGeometry(R,12,8),Mt(0xffffff),[...Array(15)].map((_,i)=>[4+(i%5)*0.24+(i>9?0.12:0),R+(i>9?0.19:0),-HH-4.6-(Math.floor(i/5)%2)*0.24]),[0xffffff,0xf2f2f2,0xffe14a]);
  TC.man=[...Array(4)].map(()=>{const g=new THREE.Group(),y=Mt(0xf2d21b),d=Mt(0x22282c),pt=(ge,ma,Y,sx,sy,sz)=>{const m=new THREE.Mesh(ge,ma);m.position.y=Y;m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m)},s=new THREE.SphereGeometry(1,12,8);pt(s,y,1.68,0.13,0.16,0.1);pt(s,y,1.12,0.27,0.45,0.12);pt(s,y,0.48,0.17,0.48,0.1);pt(new THREE.CylinderGeometry(0.28,0.3,0.05,14),d,0.025,1,1,1);G.add(g);return g})}
 // bóják és a célkarika
 TC.cones=new THREE.InstancedMesh(new THREE.ConeGeometry(0.17,0.42,12),Mt(0xff6a1a),24);TC.cones.castShadow=true;TC.cones.frustumCulled=false;G.add(TC.cones);
 TC.ring=new THREE.Mesh(new THREE.RingGeometry(0.75,0.98,40),new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:0.95,depthWrite:false,side:THREE.DoubleSide}));TC.ring.rotation.x=-Math.PI/2;TC.ring.position.y=0.04;G.add(TC.ring);
 TC.beam=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.75,4.5,24,1,true),new THREE.MeshBasicMaterial({color:0xffe14a,transparent:true,opacity:0.2,depthWrite:false,side:THREE.DoubleSide}));G.add(TC.beam);
 G.visible=false;scene.add(G)}
function conesPut(L){TC.pos=L.map(([x,z])=>({x,z,d:0}));conesDraw()}
function conesDraw(){const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();TC.cones.count=TC.pos.length;TC.pos.forEach((c,i)=>TC.cones.setMatrixAt(i,m.compose(V3(c.x,c.d?0.16:0.21,c.z),q.setFromEuler(e.set(c.d?1.45:0,0,c.d?0.4:0)),V3(1,1,1))));TC.cones.instanceMatrix.needsUpdate=true}
function mark(x,z,r=1){const on=x!=null;TC.ring.visible=TC.beam.visible=on;if(on){TC.ring.position.set(x,0.04,z);TC.beam.position.set(x,2.25,z);TC.ring.scale.setScalar(r);TC.beam.scale.set(r,1,r)}}
// Stadion el, edzőpálya be (és vissza)
function groundSet(on){if(on===tgOn)return;if(on)wxApply('night','clear');tgOn=on;wxVis();if(on&&!TG)groundBuild();TG.visible=on;const H0=scene.children.find(o=>o.isHemisphereLight);
 if(on){trHide=[...STADX,...refs.map(r=>r.g),...extras.map(e=>e.g),board4].filter(o=>o&&o.visible);trHide.forEach(o=>o.visible=false);trLight={h:H0.intensity,s:sun.intensity,f:fill.intensity,fc:scene.fog.color.getHex(),n:scene.fog.near,r:scene.fog.far,p:sun.position.clone(),g:ground.material.color.getHex()};
  H0.intensity=0.78;sun.intensity=0.9;fill.intensity=0.22;sun.position.set(-38,60,34);scene.fog.color.setHex(0xc4dbe6);scene.fog.near=120;scene.fog.far=420;ground.material.color.setHex(0x4f8a3f);conesPut([]);mark();TC.man.forEach((m,i)=>m.position.set(-22-i*1.3,0,-HH-4.6))}
 else{suitAll(false);for(const r of refs)r.g.visible=true;trHide.forEach(o=>o.visible=true);trHide=[];H0.intensity=trLight.h;sun.intensity=trLight.s;fill.intensity=trLight.f;sun.position.copy(trLight.p);scene.fog.color.setHex(trLight.fc);scene.fog.near=trLight.n;scene.fog.far=trLight.r;ground.material.color.setHex(trLight.g);applyQ(DR.q)}}
// --- gyakorlatok ---
const trS=()=>[...teams[0]].slice(1).sort((a,b)=>b.st.sho-a.st.sho)[0];
function trOn(L){suitAll(true,true);for(const r of refs)r.g.visible=false;for(const p of players){const on=L.includes(p);p.out=!on;p.g.visible=on;p.pose=null;p.acT=p.kickT=p.diveT=p.dvA=p.spA=p.stun=p.fallT=p.slideT=p.goT=p.jumpT=p.skillCd=p.boostT=p.immune=0;p.sta=100;p.hold=0;p.vel.set(0,0,0);p.want.set(0,0,0);p.b.position.set(0,0,0);p.b.rotation.set(0,0,0);if(!on)p.pos.set(0,0,-120)}}
function trBall(p,x,z,tx=HW,tz=0){state='play';setCam='tv';p.pos.set(x,0,z);faceTo(p,tx,tz);p.g.rotation.y=Math.atan2(p.dir.x,p.dir.z);ball.pos.set(x+p.dir.x*0.5,R,z+p.dir.z*0.5);ball.pen=false;ball.shot=false;ball.target=null;ball.offside=null;ball.owner=null;give(p);setUser(p);charge=0}
const trGK=k=>{k.pos.set(AD[k.team]*(-HW+1.2),0,0);k.dir.set(AD[k.team],0,0);k.rt=0.25;k.rerr=0};
function trNear(x,z){return TC.pos.some(c=>hyp(c.x-x,c.z-z)<1)}
const goalPts=()=>{const z=Math.abs(ball.pos.z),y=ball.pos.y;return z>GW-1.15&&y>GH-0.95?[200,'TOP CORNER!']:z>GW-1.15?[150,'IN THE CORNER!']:[100,'GOAL!']};
const DRILLS=[
 {id:'shoot',n:'Shooting',d:'10 shots from around the box. Aim for the corners.',N:10,lim:9,st:[300,650,1000],next(t){const s=trS(),K=teams[1][0];trOn([s,K]);trGK(K);const a=rnd(-0.95,0.95),r=rnd(15,24);trBall(s,HW-Math.cos(a)*r,Math.sin(a)*r)}},
 {id:'fk',n:'Free Kicks',d:'8 tries. Curve your swipe to bend it over the wall.',N:8,lim:7,st:[150,300,500],next(){const s=trS(),K=teams[1][0],Wl=teams[1].slice(2,6),x=HW-rnd(19,26),z=rnd(-13,13);trOn([s,K,...Wl]);trGK(K);setPiece(0,x,z,'fk');setCam='behind';const l=hyp(HW-x,z),ux=(HW-x)/l,uz=-z/l;Wl.forEach((w,i)=>{const o=(i-1.5)*0.62+(z>0?0.9:-0.9)*Math.min(1,Math.abs(z)/6);w.pos.set(x+ux*9.15-uz*o,0,z+uz*9.15+ux*o);faceTo(w,x,z)})},ai(p){if(p.role==='GK')return false;p.want.set(0,0,0);return true}},
 {id:'pen',n:'Penalties',d:'Five spot kicks. Swipe to your corner.',N:5,lim:5,st:[200,400,600],next(){const s=trS(),K=teams[1][0];trOn([s,K]);trGK(K);setPiece(0,HW-11,0,'pen')}},
 {id:'keep',n:'Goalkeeping',d:'Swipe to dive and save 8 penalties.',N:8,lim:5,st:[150,300,500],gk:1,next(){const K=teams[0][0],s=[...teams[1]].slice(1).sort((a,b)=>b.st.sho-a.st.sho)[Math.floor(Math.random()*4)];trOn([K,s]);trGK(K);setUser(null);setPiece(1,-HW+11,0,'pen')}},
 {id:'pass',n:'Passing',d:'60 seconds. Always find the marked team-mate.',time:60,st:[120,240,360],setup(t){const L=[5,6,7,8,9,10].map(i=>teams[0][i]),c=[16,0];t.L=L;t.D=teams[1][5];trOn([...L,t.D]);L.forEach((p,i)=>{const a=i/6*Math.PI*2;p.tx=c[0]+Math.cos(a)*12;p.tz=c[1]+Math.sin(a)*11;p.pos.set(p.tx,0,p.tz);faceTo(p,...c)});t.D.pos.set(c[0],0,c[1]);t.combo=0;trBall(L[0],L[0].tx,L[0].tz,...c);t.own=L[0];this.pick(t)},
  pick(t){const o=t.own,q=t.L.filter(p=>p!==o&&p!==t.tg);t.tg=pick(q)},
  ai(p,dt){const t=TR;if(p===t.D){const s=Math.min(5.6,2.6+t.score/90);steer(p,ball.pos.x,ball.pos.z,s);return true}if(ball.target===p)return false;if(ball.owner===p){faceTo(p,16,0);p.want.set(0,0,0);return true}if(steer(p,p.tx,p.tz,4.5)<0.6)faceTo(p,ball.pos.x,ball.pos.z);return true},
  tick(t,dt){const o=ball.owner;mark(t.tg.pos.x,t.tg.pos.z);if(o&&o!==t.own){if(o===t.tg){t.combo++;const k=10+Math.min(10,(t.combo-1)*2);t.score+=k;t.ok++;trPop(t.combo>2?`x${t.combo}  +${k}`:`+${k}`)}else{t.combo=0;if(o.team){trPop('LOST IT',1);const p=t.own;t.D.pos.set(16,0,0);trBall(p,p.tx,p.tz,16,0);return}trPop('WRONG MAN',1)}t.own=o;setUser(o);this.pick(t)}
   if(!o&&(hyp(ball.pos.x-16,ball.pos.z)>21||ball.tgT>4)){t.combo=0;trPop('OUT',1);trBall(t.own,t.own.tx,t.own.tz,16,0)}}},
 {id:'drib',n:'Dribbling',d:'Weave through the gates, then finish. Against the clock.',low:1,st:[32,25,20],setup(t){const s=[...teams[0]].slice(1).sort((a,b)=>(b.st.dri??b.st.pac)-(a.st.dri??a.st.pac))[0];t.s=s;trOn([s]);t.g=[...Array(7)].map((_,i)=>({x:-13+i*8.3,z:i%2?3.8:-3.8}));conesPut(t.g.flatMap(g=>[[g.x,g.z-1.9],[g.x,g.z+1.9]]));t.i=0;trBall(s,-22,0,-13,-3.8)},
  tick(t,dt){const s=t.s,b=ball.pos,g=t.g[t.i];if(!t.go&&hyp(s.vel.x,s.vel.z)>0.5)t.go=true;if(t.go)t.T+=dt;if(g)mark(g.x,g.z,1.75);else mark();
   if(g&&hyp(b.x-g.x,b.z-g.z)<1.65){t.i++;t.ok++;trPop(t.i<t.g.length?`${t.i}/${t.g.length}`:'FINISH!')}
   for(const c of TC.pos)if(!c.d&&hyp(c.x-s.pos.x,c.z-s.pos.z)<0.36){c.d=1;conesDraw();t.T+=1;trPop('+1 SEC',1)}
   if(!ball.owner&&hyp(b.x-s.pos.x,b.z-s.pos.z)>32){t.T+=2;const k=t.g[Math.max(0,t.i-1)];trPop('+2 SEC',1);trBall(s,t.i?k.x+1:-22,t.i?k.z:0);}},
  goal(t){if(t.i<t.g.length){t.T+=2;const k=t.g[Math.max(0,t.i-1)];trPop('MISSED GATE +2',1);trBall(t.s,t.i?k.x+1:-22,t.i?k.z:0);}else trEnd()},
  lost(t){t.T+=2;const k=t.g[Math.max(0,t.i-1)];trPop('+2 SEC',1);trBall(t.s,t.i?k.x+1:-22,t.i?k.z:0);}},
 {id:'save',n:'Shot Stopping',d:'You are the keeper. Swipe left or right when the ring turns green. 10 shots.',N:10,lim:9,st:[400,650,900],gk:1,gkm:1,next(t){const K=teams[0][0],s=[...teams[1]].slice(1).sort((a,b)=>b.st.sho-a.st.sho)[Math.floor(Math.random()*4)],a=rnd(-0.85,0.85),r=24-Math.min(9,t.k)*0.8+rnd(-2,2);trOn([K,s]);trGK(K);trBall(s,-HW+Math.cos(a)*r,Math.sin(a)*r,-HW,0);setUser(K);user=K;K.dir.set(1,0,0);t.sh=s;t.sw=rnd(0.9,1.9);GKM.cm=0},ai(p){p.want.set(0,0,0);return true},tick(t,dt){user=teams[0][0];const s=t.sh;if(t.ph==='go'&&ball.owner===s&&(t.sw-=dt)<=0)shoot(s,rnd(0.5,0.8),false,Math.random()<0.4,false,'')}},
 {id:'one',n:'1 on 1',d:'Beat your marker and the keeper. 6 attacks.',N:6,lim:13,st:[150,350,550],next(){const s=trS(),K=teams[1][0],D=teams[1][2+Math.floor(Math.random()*3)];trOn([s,K,D]);trGK(K);const z=rnd(-12,12);D.pos.set(HW-rnd(17,20),0,z*0.5);faceTo(D,0,z);trBall(s,HW-33,z)}},
 {id:'free',n:'Free Play',d:'No clock, no score. Just you, the ball and some friends.',free:1,setup(t){const L=[7,8,9,10].map(i=>teams[0][i]);trOn([...L,teams[1][0]]);trGK(teams[1][0]);L.forEach((p,i)=>p.pos.set(HW-30+i*3,0,-12+i*8));trBall(L[2],HW-28,4)},
  goal(t){t.ok++;trPop('GOAL!');this.lost(t)},lost(t){t.re=1.3},tick(t,dt){if(ball.owner&&ball.owner.team===1&&!t.re)t.re=1.2;if(t.re&&(t.re-=dt)<=0){t.re=0;const p=user&&!user.out&&user.role!=='GK'?user:teams[0][9];trGK(teams[1][0]);trBall(p,clamp(p.pos.x,HW-34,HW-20),clamp(p.pos.z,-20,20))}}}];
function trPop(t,bad){banner(t,0.9,bad?'#ff8a6a':'#ffffff')}
function trStart(id){const d=[...DRILLS,TUT].find(q=>q.id===id);if(!d)return;tutOff();initAudio();if(AC&&AC.resume)AC.resume();groundSet(true);$('menu').style.display='none';$('trE').style.display='none';$('end').style.display='none';document.body.classList.add('train');$('tb').style.display='flex';D=DIFFS[+$('sd').value];ST={pass:[0,0],tkl:[0,0],cor:[0,0],foul:[0,0],card:[0,0]};
 soReset();let h=+$('sh').value,a=+$('sa').value;if(a===h)a=(h+1)%CLUBS.length;setAuto(false);if(!players.length||TR===null)buildTeams(h,a);cine=null;cineQ.length=0;aft=null;rec=[];score=[0,0];shots=[0,0];poss=[0,0];scorers=[];clock=0;half=1;
 conesPut([]);mark();TC.man.forEach((m,i)=>m.position.set(-22-i*1.3,0,-HH-4.6));TR={d,score:0,ok:0,k:0,T:0,ph:'go',w:0,at:0,re:0};bm.visible=true;bm.scale.setScalar(1);applyQ($('sq').value);
 if(d.next)trNext();else d.setup(TR);camT.x=clamp(ball.pos.x,-HW+20,HW-20);camT.z=ball.pos.z*0.35;hud.t='';trHud();if(!d.tut)banner(d.n.toUpperCase(),1.4);if(touch)goFull()}
function trNext(){const t=TR;if(t.k>=t.d.N){trEnd();return}t.k++;t.ph='go';t.at=0;t.w=0;t.shot=false;t.d.next(t)}
function trRes(pts,txt,bad){const t=TR;if(!t||t.ph!=='go')return;t.ph='res';t.w=1.5;t.score+=pts;if(!bad)t.ok++;trPop(pts?`${txt} +${pts}`:txt,bad);if(!bad){const p=t.d.gk?teams[0][0]:ball.shooter;if(p&&!p.out&&!(p.dvA>0))setPose(p,'fist',1.2)}}
// Pályaelhagyás és gól edzésen (a meccsszabályok helyett)
function trOut(){const t=TR,b=ball.pos,over=Math.abs(b.x)>HW+R,g=over&&Math.abs(b.z)<GW&&b.y<GH;if(!over&&Math.abs(b.z)<=HH+R)return;if(t.ph==='res'||t.re)return;
 if(!t.d.N){if(g&&t.d.goal)t.d.goal(t);else t.d.lost&&t.d.lost(t);return}
 if(t.d.gk){if(g)trRes(0,'GOAL',1);else trRes(50,'MISSED!')}else if(g&&b.x>0){const[p,x]=goalPts();trRes(p,x)}else trRes(0,ball.shot?'OFF TARGET':'OUT',1)}
function trTick(dt){const t=TR,d=t.d;ball.noOff=true;for(const p of players)if(!p.out)p.sta=100;const pul=1+Math.sin(performance.now()/160)*0.06;if(TC.ring.visible)TC.ring.scale.multiplyScalar(pul/(TC.pl||1));TC.pl=TC.ring.visible?pul:1;
 if(d.time){t.T+=dt;if(t.T>=d.time){trEnd();return}}
 if(d.tick)d.tick(t,dt);if(!TR||state==='trend')return;
 if(d.N){if(t.ph==='res'){if((t.w-=dt)<=0)trNext()}
  else if(state==='play'){const o=ball.owner,b=ball.pos,one=d.id==='pen'||d.id==='fk';t.at+=dt;if(ball.shot)t.shot=true;
   if(d.gk){if(o&&o.team===0)trRes(100,'GREAT SAVE!');else if(t.shot&&ball.lastTouch===0){if((t.w+=dt)>0.55)trRes(100,'SAVED!')}else if(t.at>d.lim)trRes(0,'NEXT',1)}
   else if(o&&o.team===1)trRes(t.shot?20:0,t.shot?'SAVED':'LOST THE BALL',1);
   else if(one&&t.shot&&(ball.lastTouch===1||!ball.shot)){if(!t.w)t.wall=ball.kicker&&ball.kicker.role!=='GK'&&ball.kicker.team===1;if((t.w+=dt)>0.9)trRes(t.wall?0:20,t.wall?'BLOCKED':'SAVED',1)}
   else if(t.at>d.lim&&!(ball.shot&&ball.sT<1.6))trRes(0,'TOO SLOW',1)}}
 trHud()}
const trFmt=s=>s.toFixed(1)+' s';
function trHud(){const t=TR;if(!t)return;const d=t.d,h=`<b>${d.n.toUpperCase()}</b>`+(d.tut?`<span>${Math.min(t.i+1,TSTEP.length)}/${TSTEP.length}</span>`:d.free?`<span>Goals ${t.ok}</span>`:d.low?`<span>${t.T.toFixed(1)} s</span><span>Gate ${Math.min(t.i,7)}/7</span>`:d.time?`<span>${Math.max(0,Math.ceil(d.time-t.T))} s</span><span>${t.score} pts</span>`:`<span>${t.k}/${d.N}</span><span>${t.score} pts</span>`);if(h!==trHud.h){trHud.h=h;$('trH').innerHTML=h}}
const trStars=(d,v)=>v==null?0:d.st.filter(q=>d.low?v<=q:v>=q).length,stHtml=n=>`<span class="tst">${[0,1,2].map(i=>`<i class="${i<n?'on':''}">★</i>`).join('')}</span>`;
function trEnd(){const t=TR,d=t.d,v=d.low?+t.T.toFixed(1):t.score,B=trBest(),old=B[d.id],rec1=!d.free&&(old==null||(d.low?v<old:v>old))&&(d.low||v>0);if(rec1){B[d.id]=v;try{localStorage.setItem(TRK,JSON.stringify(B))}catch(e){}}
 state='trend';mark();const n=trStars(d,v);carDrill(n);const i=DRILLS.indexOf(d),nx=DRILLS[(i+1)%DRILLS.length],nxT=n<3?(d.low?`${trFmt(d.st[n])} for the next star`:`${d.st[n]} pts for the next star`):'All three stars. Superb!';
 trCard(`<h1>${d.n.toUpperCase()}</h1>${stHtml(n)}<p class="big">${d.low?trFmt(v):v+' pts'}</p><p>${rec1?'<b>NEW BEST!</b> ':'Best: '+(old==null?'–':d.low?trFmt(old):old+' pts')+' · '}${nxT}</p>`,[['again','TRY AGAIN'],['next:'+nx.id,'NEXT: '+nx.n.toUpperCase()],['exit','TRAINING MENU']])}
function trCard(h,B){$('trE').innerHTML=h+'<div class="trb">'+B.map(([a,l],i)=>`<button data-a="${a}" class="${i?'sec':''}">${l}</button>`).join('')+'</div>';$('trE').style.display='flex'}
function trPause(){prevState=state;state='paused';trCard(`<h1>PAUSED</h1><p>${TR.d.n} – ${TR.d.d}</p>`,[['resume','RESUME'],['again',TR.d.tut?'START OVER':'RESTART DRILL'],['help','HOW TO PLAY'],['exit','TRAINING MENU']])}
function trExit(){TR=null;tutOff();$('trE').style.display='none';document.body.classList.remove('train');for(const p of players){p.out=false;p.g.visible=true}ball.pen=false;state='menu';$('menu').style.display='flex';menuTeams();setUser(teams[0][9]);const cd=carDr;carDr=0;tab(cd?'career':'train')}
$('trE').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(a==='resume'){state=prevState;$('trE').style.display='none'}else if(a==='again')trStart(TR.d.id);else if(a==='exit')trExit();else if(a==='match'){trExit();start()}else if(a==='help')helpOpen();else if(a.startsWith('next:'))trStart(a.slice(5))};
function trMenu(){const B=trBest(),tot=DRILLS.reduce((n,d)=>n+(d.free?0:trStars(d,B[d.id])),0);$('trT').textContent=`${tot} / ${(DRILLS.length-1)*3} ★`;$('trG').innerHTML=DRILLS.map(d=>`<button class="tile" data-d="${d.id}"><h2>${d.n.toUpperCase()}</h2><p>${d.d}</p>${d.free?'':stHtml(trStars(d,B[d.id]))+`<em>${B[d.id]==null?'':d.low?trFmt(B[d.id]):B[d.id]+' pts'}</em>`}</button>`).join('')}
$('trG').onclick=e=>{const b=e.target.closest('button');if(b){const d=DRILLS.find(q=>q.id===b.dataset.d);ldGo('train',()=>trStart(b.dataset.d),{t:d?d.n||d.t||'':'',sub:'Training centre',col:'#0f5a34'})}};$('tTrain').onclick=()=>ldTab('train');
