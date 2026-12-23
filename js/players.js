// PITCH11 – Játékosok: modell, arc, távoli részletesség, csapatépítés, cserék
// Játékosok
const gB=new THREE.CylinderGeometry(0.31,0.24,0.62,22,2),gS=new THREE.CylinderGeometry(0.29,0.27,0.28,10),gL=new THREE.CylinderGeometry(0.09,0.07,0.75,6),gH=new THREE.SphereGeometry(0.19,24,18),
 gHair=new THREE.SphereGeometry(0.2,12,6,0,Math.PI*2,0,Math.PI/2),gBoot=new THREE.BoxGeometry(0.13,0.09,0.26),gArm=new THREE.CylinderGeometry(0.06,0.05,0.55,6),gNum=new THREE.PlaneGeometry(0.34,0.34);
gL.translate(0,-0.375,0);gArm.translate(0,-0.275,0);
const SKIN=[0xe8c09a,0xc68e5f,0x8a5a3a],HAIR=[0x1a1208,0x4a2c12,0xc9a24a,0x111111],bootM=Mt(0x111111);
const F=[['GK',-50,0],['D',-35,-22],['D',-37,-8],['D',-37,8],['D',-35,22],['M',-22,-14],['M',-24,0],['M',-22,14],['F',-9,-20],['F',-3,0],['F',-9,20]],NUMS=[1,2,4,5,3,6,8,10,7,9,11];
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mkStats(r,ovr,role){const v=b=>clamp(Math.round(ovr+b+(r()-0.5)*12),30,99);
 const s=role==='GK'?{pac:v(-25),sho:v(-40),pas:v(-15),def:v(-20),gk:v(2)}:role==='D'?{pac:v(-4),sho:v(-20),pas:v(-4),def:v(5),gk:20}:role==='M'?{pac:v(-2),sho:v(-4),pas:v(5),def:v(-8),gk:20}:{pac:v(4),sho:v(5),pas:v(-3),def:v(-28),gk:20};
 s.ovr=role==='GK'?s.gk:Math.round(role==='D'?(s.def*2+s.pac+s.pas)/4:role==='M'?(s.pas*2+s.sho+s.pac)/4:(s.sho*2+s.pac+s.pas)/4);return s}
const hex=n=>'#'+n.toString(16).padStart(6,'0');
let players=[],teams=[[],[]],kits=[];
const SKINS=[0xf1d1b5,0xe0b48f,0xc98e62,0xa86b45,0x7a4a2e,0x4e2f1d],HAIRC=[0x111111,0x3b2414,0x6b4423,0xc9a24a,0xe0cc96,0x8a2a12],BOOTS=[0x111111,0xffffff,0xff3a1a,0x2a7aff,0xffd400,0x2bd46b];
const LN={sk:['Very light','Light','Medium','Olive','Brown','Dark brown'],hs:['Short','Buzz cut','Long','Mohawk','Bald','Afro','Bun'],hc:['Black','Dark brown','Brown','Blonde','Platinum','Red'],bp:['None','Stubble','Beard'],bt:['Black','White','Red','Blue','Yellow','Green']};
function genLook(r,role){const H={GK:[1.86,1.97],D:[1.8,1.93],M:[1.7,1.85],F:[1.72,1.9]}[role];return{h:+(H[0]+r()*(H[1]-H[0])).toFixed(2),bd:+(role==='D'?1.05+r()*0.1:role==='M'?0.9+r()*0.1:role==='GK'?1+r()*0.1:0.95+r()*0.12).toFixed(2),sk:Math.floor(r()*6),hs:Math.floor(r()*7),hc:Math.floor(r()*6),bp:Math.floor(r()*3),bt:Math.floor(r()*6),cap:false}}
const gLimb=new THREE.LatheGeometry([[0,-1],[0.55,-0.995],[0.8,-0.97],[0.84,-0.9],[0.9,-0.7],[1.02,-0.42],[1.04,-0.25],[1,-0.08],[0.85,-0.02],[0.5,0],[0,0]].map(([r,y])=>new THREE.Vector2(r,y)),14);const gCylC=new THREE.CylinderGeometry(1,1,1,12),gTorso=new THREE.LatheGeometry([[0,-0.5],[0.8,-0.5],[0.8,-0.38],[0.74,-0.2],[0.82,0],[0.98,0.2],[1.02,0.32],[0.96,0.42],[0.75,0.48],[0.45,0.5],[0,0.5]].map(([r,y])=>new THREE.Vector2(r,y)),18),gSph=new THREE.SphereGeometry(1,18,12),gHalf=new THREE.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2),gBx=new THREE.BoxGeometry(1,1,1),dkM=Mt(0x1a1410),lipM=Mt(0x8a4a3a);
function buildRig(L,kit,gk,num,name,cap){const k=L.h/1.8,bd=L.bd,b=new THREE.Group(),skin=Mt(SKINS[L.sk]),shirt=Ms(kit.c),shorts=Ms(kit.sh),_j=[shirt,shorts].forEach(m=>{if(JN.t){m.normalMap=JN.t;m.normalScale.set(0.6,0.6)}else JN.ms.push(m)}),sock=Mt(kit.so),boot=Mt(BOOTS[L.bt]),hair=Mt(HAIRC[L.hc]);
 const M=(geo,mat,sx,sy,sz,x,y,z,par,sh)=>{const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.castShadow=!!sh;(par||b).add(m);return m},hy=0.94*k;
 M(gSph,shorts,0.17*bd,0.12*k,0.12*bd,0,hy,0,b,1);M(gTorso,shirt,0.2*bd,0.5*k,0.13*bd,0,hy+0.33*k,0,b,1);M(gCylC,skin,0.055,0.1*k,0.055,0,hy+0.62*k,0);
 const head=new THREE.Group();head.position.set(0,hy+0.77*k,0);b.add(head);M(gSph,skin,0.105,0.125,0.11,0,0,0,head,1);M(gSph,skin,0.08,0.065,0.08,0,-0.05,0.005,head);
 const eyes=[];for(const sd of[-1,1]){eyes.push(M(gSph,dkM,0.016,0.016,0.01,sd*0.038,0.02,0.1,head));M(gSph,skin,0.02,0.035,0.015,sd*0.105,0,0,head)}
 M(gBx,skin,0.025,0.045,0.03,0,-0.01,0.112,head);const mouth=M(gBx,lipM,0.04,0.009,0.01,0,-0.052,0.104,head);const brows=[-1,1].map(sd=>M(gBx,hair,0.034,0.008,0.012,sd*0.038,0.048,0.101,head));mouth.userData.brows=brows;
 const cap0=()=>M(gHalf,hair,0.113,0.09,0.119,0,0.03,-0.005,head);
 [()=>cap0(),()=>M(gHalf,hair,0.108,0.075,0.113,0,0.035,0,head),()=>{cap0();M(gBx,hair,0.2,0.2,0.06,0,-0.06,-0.09,head)},()=>M(gBx,hair,0.03,0.07,0.2,0,0.11,-0.01,head),()=>0,()=>M(gSph,hair,0.135,0.12,0.125,0,0.065,-0.04,head),()=>{cap0();M(gSph,hair,0.05,0.05,0.05,0,0.07,-0.12,head)}][L.hs]();
 if(L.bp)M(gSph,L.bp===1?Mt(new THREE.Color(SKINS[L.sk]).lerp(new THREE.Color(HAIRC[L.hc]),0.4).getHex()):hair,0.1,0.07,0.1,0,-0.06,0.015,head);
 const legs=[],knees=[],arms=[],elbows=[];
 for(const sd of[-1,1]){const th=new THREE.Group();th.position.set(sd*0.09*bd,hy,0);b.add(th);M(gLimb,shorts,0.085*bd,0.2*k,0.09*bd,0,0,0,th,1);M(gLimb,kit.full?shorts:skin,0.07*bd,0.45*k,0.072*bd,0,0,0,th);
  const kn=new THREE.Group();kn.position.y=-0.45*k;th.add(kn);M(gLimb,kit.full?shorts:skin,0.055,0.12*k,0.055,0,0,0,kn);M(gLimb,sock,0.058,0.34*k,0.058,0,-0.1*k,0,kn,1);M(gSph,boot,0.05,0.042,0.135,0,-0.45*k,0.05,kn,1);M(gBx,dkM,0.085,0.014,0.25,0,-0.48*k,0.05,kn);M(gSph,kit.full?shorts:skin,0.056,0.05,0.058,0,0,0,kn);legs.push(th);knees.push(kn);
  const sh=new THREE.Group();sh.position.set(sd*0.24*bd,hy+0.53*k,0);sh.rotation.z=sd*0.15;b.add(sh);M(gSph,shirt,0.068*bd,0.07,0.068*bd,0,-0.02,0,sh,1);M(gLimb,shirt,0.06*bd,0.17*k,0.06*bd,0,0,0,sh,1);M(gSph,gk?shirt:skin,0.044*bd,0.044,0.044*bd,0,-0.29*k,0,sh);M(gLimb,gk?shirt:skin,0.05*bd,0.29*k,0.05*bd,0,0,0,sh);
  const el=new THREE.Group();el.position.y=-0.29*k;sh.add(el);M(gLimb,gk?shirt:skin,0.042*bd,0.26*k,0.042*bd,0,0,0,el);M(gSph,gk?Mt(0xf2f2f2):skin,0.05,0.06,0.04,0,-0.28*k,0,el);
  if(cap&&sd<0)M(gCylC,Mt(0xffd400),0.066*bd,0.04,0.066*bd,0,-0.12*k,0,sh);arms.push(sh);elbows.push(el)}
 const nc=document.createElement('canvas');nc.width=nc.height=128;const n2=nc.getContext('2d');n2.fillStyle=hex(kit.num);n2.textAlign='center';n2.font='bold 20px system-ui';n2.fillText((name||'').toUpperCase(),64,26);n2.font='bold 76px system-ui';n2.fillText(num,64,104);
 const nm=new THREE.Mesh(new THREE.PlaneGeometry(0.3*bd,0.3*k),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(nc),transparent:true}));nm.position.set(0,hy+0.4*k,-0.122*bd);nm.rotation.y=Math.PI;b.add(nm);
 const det=[];b.traverse(o=>{if(o.isMesh&&Math.max(o.scale.x,o.scale.y,o.scale.z)<0.062){det.push(o);o.castShadow=false}});const _d={b,det,on:true,rig:null};DETS.push(_d);b.userData.det=_d;if(DETS.length>500)DETS=DETS.filter(d=>{let o=d.b;while(o.parent)o=o.parent;return o===scene});
 _d.rig={legs,knees,arms,elbows,head};return{b,legs,knees,arms,elbows,head,eyes,mouth}}
// LOD: távoli játékosoknál az apró részletek (arc, ízületek) rejtve
// Távoli test: a kb. 40 darabos figura egyetlen, csontokkal mozgatott hálóvá olvasztva (1 rajzolás). Közelről a részletes modell látszik.
const farMat=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true}),farId=new THREE.Matrix4();
// Távolra elég kevesebb háromszög: a gömbök és hengerek ritkább változata (csak ha a mérete tényleg azonos)
const lowC=new Map();function lowGeo(g){if(lowC.has(g))return lowC.get(g);let r=g;const q=g.parameters;try{if(q&&/^Sphere/.test(g.type)&&q.widthSegments>8)r=new THREE.SphereGeometry(q.radius,8,6,q.phiStart,q.phiLength,q.thetaStart,q.thetaLength);else if(q&&/^Cylinder/.test(g.type)&&q.radialSegments>7)r=new THREE.CylinderGeometry(q.radiusTop,q.radiusBottom,q.height,7,1,q.openEnded);else if(q&&/^Lathe/.test(g.type)&&q.segments>8)r=new THREE.LatheGeometry(q.points,8);
  if(r!==g){g.computeBoundingBox();r.computeBoundingBox();const a=g.boundingBox,b=r.boundingBox,z=Math.max(a.max.x-a.min.x,a.max.y-a.min.y,a.max.z-a.min.z);if(a.min.distanceTo(b.min)>z*0.13||a.max.distanceTo(b.max)>z*0.13)r=g}}catch(e){r=g}lowC.set(g,r);return r}
function farMake(d){const R=d.rig;if(!R)return;const B=[d.b,...R.legs,...R.knees,...R.arms,...R.elbows,R.head].filter(Boolean),at=new Map(B.map((o,i)=>[o,i])),P=[],N=[],C=[],S=[],I=[],src=[],v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3();let base=0;
 const walk=(o,bone,M)=>{for(const c of o.children){if(!c.visible)continue;c.updateMatrix();const own=at.has(c),b=own?at.get(c):bone,X=own?new THREE.Matrix4():new THREE.Matrix4().multiplyMatrices(M,c.matrix);
   if(c.isMesh&&!c.isInstancedMesh&&!c.material.map&&!c.material.transparent){const g=lowGeo(c.geometry),pa=g.attributes.position,na=g.attributes.normal,col=c.material.color;nm.getNormalMatrix(X);
    for(let k=0;k<pa.count;k++){v.fromBufferAttribute(pa,k).applyMatrix4(X);P.push(v.x,v.y,v.z);n.fromBufferAttribute(na,k).applyMatrix3(nm).normalize();N.push(n.x,n.y,n.z);C.push(col.r,col.g,col.b);S.push(b,0,0,0)}
    const flip=X.determinant()<0,cnt=g.index?g.index.count:pa.count;for(let k=0;k<cnt;k+=3){const a=g.index?g.index.getX(k):k,q=g.index?g.index.getX(k+1):k+1,w=g.index?g.index.getX(k+2):k+2;if(flip)I.push(base+a,base+w,base+q);else I.push(base+a,base+q,base+w)}base+=pa.count;src.push(c)}
   walk(c,b,X)}};walk(d.b,0,farId);if(!src.length)return;
 const g=new THREE.BufferGeometry(),W=new Float32Array(base*4);for(let k=0;k<base;k++)W[k*4]=1;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(S,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));g.setIndex(I);
 const m=new THREE.SkinnedMesh(g,farMat);m.bindMode='detached';m.bind(new THREE.Skeleton(B,B.map(()=>new THREE.Matrix4())),farId);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=false;d.m=m;d.src=src;d.sig=farSig(src)}
const farSig=a=>{let h=a.length;for(const o of a)h=(h*31+o.material.color.getHex())|0;return h};
function farDrop(d){if(!d.m)return;scene.remove(d.m);d.m.geometry.dispose();if(d.m.skeleton.dispose)d.m.skeleton.dispose();for(const o of d.src)o.layers.set(0);d.m=d.src=null}
const inScene=o=>{while(o.parent)o=o.parent;return o===scene},shown=o=>{while(o){if(!o.visible)return false;o=o.parent}return true};
STADX.push(...scene.children.slice(SC0));
let DETS=[],lodF=0;function lodTick(){for(const d of DETS)if(d.m&&!d.on)d.m.visible=shown(d.b);if(++lodF%6)return;const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;let gone=false;
 for(const d of DETS){if(!inScene(d.b)){if(d.seen){farDrop(d);d.dead=gone=true}continue}d.seen=true;const e=d.b.matrixWorld.elements,dx=e[12]-cx,dy=e[13]-cy,dz=e[14]-cz,on=dx*dx+dy*dy+dz*dz<196;if(on===d.on)continue;d.on=on;for(const o of d.det)o.visible=on;
  if(on){if(d.m){scene.remove(d.m);for(const o of d.src)o.layers.set(0)}}else{if(d.m&&farSig(d.src)!==d.sig)farDrop(d);if(!d.m)farMake(d);if(d.m){scene.add(d.m);d.m.visible=shown(d.b);for(const o of d.src)o.layers.set(1)}}}
 if(gone)DETS=DETS.filter(d=>!d.dead)}
function makeP(t,role,base,st,name,num,i,r,look){const k=kits[t],gk=role==='GK',L=look||genLook(r,role),g=new THREE.Group(),R=buildRig(L,{c:gk?(t?0xff8a1c:0x2bd46b):k.c,sh:gk?0x222222:k.sh,so:gk?0x222222:k.c,num:gk?0x111111:k.num},gk,num,name,L.cap);
 g.add(R.b);scene.add(g);g.position.set(base.x,0,base.z);
 return{g,b:R.b,pos:g.position,legs:R.legs,knees:R.knees,arms:R.arms,elbows:R.elbows,eyes:R.eyes,mouth:R.mouth,head:R.head,look:L,h:L.h,team:t,role,i,name,num,st,base:{...base},vel:new THREE.Vector3(),want:new THREE.Vector3(),dir:new THREE.Vector3(AD[t],0,0),ph:Math.random()*6,stun:0,think:0,hold:0,react:7,slideT:0,boostT:0,immune:0,skillCd:0,yc:0,out:false,guess:0,sta:100,jumpT:0,trT:0,acT:0,idT:0,callT:Math.random()*6,hitCd:0,shT:0,fallT:0,duel:0,holdT:0,foot:(num*7+i)%4===0?0:1}}
function applyForm(t,k){formOf(k).forEach(([role,x,z],j)=>{const p=teams[t][j+1];if(!p)return;p.role=role;p.base={x:x*AD[t],z:z*AD[t]}})}
function buildTeams(hi,ai){players.forEach(p=>scene.remove(p.g));players=[];teams=[[],[]];benches=[[],[]];subsLeft=[5,5];aiSubStage=0;
 const hc=CLUBS[hi],acl=CLUBS[ai],cd=(a,b)=>Math.abs((a>>16)-(b>>16))+Math.abs((a>>8&255)-(b>>8&255))+Math.abs((a&255)-(b&255));
 const away=cd(hc.c,acl.c)<150?{c:hc.c===0xf2f2f2?0x252525:0xf2f2f2,sh:hc.c===0xf2f2f2?0x252525:0xf2f2f2,num:acl.c===0xf2f2f2?0x111111:acl.c}:acl;
 kits=[{...hc,ci:hi,form:formKey},{...acl,...away,n:acl.n,s:acl.s,ci:ai,form:AIF[ai%5]}];
 [hi,ai].forEach((ci,t)=>{const r=rng(ci*977+13),club=CLUBS[ci];F.forEach(([role,x,z],i)=>{
  const R0=club.roster&&club.roster[i],st=R0?{...R0.st}:mkStats(r,club.ovr,role),g0=SUR[Math.floor(r()*SUR.length)],name=R0?R0.name:g0,LK=LOOKS[club.n]||{},sv=LK[i],look=celIdx(sv?{...sv}:{...genLook(rng(ci*131+i*7+5),role),...(R0?R0.look:{})});if(!sv&&!(R0&&'cap'in R0.look))look.cap=i===6&&!Object.values(LK).some(v=>v.cap)&&!(club.roster&&club.roster.some(q=>q.look.cap));const p=makeP(t,role,{x:x*AD[t],z:z*AD[t]},st,sv&&sv.nm?sv.nm:name,R0?R0.num:NUMS[i],i,r,look);p.name0=name;p.club=R0&&R0.club||'';players.push(p);teams[t].push(p)});
  if(club.bench&&club.bench.length)club.bench.forEach((b,j)=>benches[t].push({role:b.role,club:b.club||'',st:{...b.st},name:b.name,num:b.num,look:celIdx({...genLook(rng(ci*131+(11+j)*7+5),b.role),...b.look})}));else ['GK','D','M','M','F'].forEach((role,j)=>benches[t].push({role,st:mkStats(r,club.ovr-3,role),name:SUR[Math.floor(r()*SUR.length)],num:12+j,look:genLook(rng(ci*131+(11+j)*7+5),role)}));
  {const st2=teams[t].filter(p=>p.role!=='GK').sort((a,b)=>b.st.ovr-a.st.ovr)[0];if(st2&&!club.roster&&!(LOOKS[club.n]||{})[st2.i])st2.look.cel=(ci*5+3)%CELEBS.length}
  applyForm(t,t?AIF[ai%5]:formKey)});
 $('hn').textContent=kits[0].s;$('an').textContent=kits[1].s;
 $('hc').style.background=hex(kits[0].c);$('ac').style.background=hex(kits[1].c);
 recolorCrowd();sbS='';buildDecor()}
function doSub(t,i,j){const old=teams[t][i],b=benches[t][j];if(!old||old.out||!b||subsLeft[t]<=0)return false;benches[t].splice(j,1);
 const p=makeP(t,old.role,old.base,b.st,b.name,b.num,i,Math.random,b.look);p.pos.copy(old.pos);p.dir.copy(old.dir);p.yc=0;scene.remove(old.g);
 p.club=b.club||'';teams[t][i]=p;players[players.indexOf(old)]=p;if(user===old)setUser(p);if(ball.owner===old)ball.owner=p;if(setTaker===old)setTaker=p;if(ball.target===old)ball.target=null;if(ball.last===old)ball.last=p;
 if(refs.length)cineQ.push(()=>cineSub(p,old.num));subsLeft[t]--;say(`Substitution (${kits[t].s}): ${b.name} on, ${old.name} off.`);return true}
function aiSubs(n){for(let k=0;k<n;k++){const c=teams[1].map((p,i)=>[p,i]).filter(([p])=>!p.out&&p.role!=='GK').sort((a,b)=>a[0].sta-b[0].sta)[0];if(!c||!benches[1].length)break;
 let j=benches[1].findIndex(b=>b.role===c[0].role);if(j<0)j=benches[1].findIndex(b=>b.role!=='GK');if(j<0)break;doSub(1,c[1],j)}}
function renderPM(){$('pmf').value=formKey;$('pmc').textContent=`Substitutions left: ${subsLeft[0]}`;
 $('pms').innerHTML=teams[0].map((p,i)=>`<button class="${selOut===i?'sel':''}" data-o="${i}" ${p.out?'disabled':''}>${p.num} ${p.name} <small>${p.role} · ${p.st.ovr} · ${Math.round(p.sta)}%</small></button>`).join('');
 $('pmb').innerHTML=benches[0].map((b,j)=>`<button data-b="${j}" ${subsLeft[0]?'':'disabled'}>${b.num} ${b.name} <small>${b.role} · ${b.st.ovr}</small></button>`).join('')}
function pauseGame(){if(state!=='play'&&state!=='set')return;if(TR){trPause();return}crowd(0);prevState=state;state='paused';selOut=null;renderPM();$('pm').style.display='flex'}
function resume(){if(state!=='paused')return;if(TR){state=prevState;$('trE').style.display='none';return}crowd(0.08);state=prevState;$('pm').style.display='none'}
function tire(p,dt){const m=dt*90/MATCH,s=hyp(p.vel.x,p.vel.z),run=4.8+p.st.pac*0.025;p.sta=clamp(p.sta-(s>run*1.02?3:s>2.5?0.5:-0.4)*m*(p.role==='GK'?0.3:1)*(1.25-(p.st.phy??70)/280),5,100)}
