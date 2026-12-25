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
const LN={sk:['Very light','Light','Medium','Olive','Brown','Dark brown'],hs:['Short','Buzz cut','Long','Mohawk','Bald','Afro','Bun','Quiff','Slicked back','Fade','Wavy'],hc:['Black','Dark brown','Brown','Blonde','Platinum','Red'],bp:['None','Stubble','Beard'],bt:['Black','White','Red','Blue','Yellow','Green']};
function genLook(r,role){const H={GK:[1.86,1.97],D:[1.8,1.93],M:[1.7,1.85],F:[1.72,1.9]}[role];return{h:+(H[0]+r()*(H[1]-H[0])).toFixed(2),bd:+(role==='D'?1.05+r()*0.1:role==='M'?0.9+r()*0.1:role==='GK'?1+r()*0.1:0.95+r()*0.12).toFixed(2),sk:Math.floor(r()*6),hs:Math.floor(r()*7),hc:Math.floor(r()*6),bp:Math.floor(r()*3),bt:Math.floor(r()*6),cap:false}}
const gLimb=new THREE.LatheGeometry([[0,-1],[0.55,-0.995],[0.8,-0.97],[0.84,-0.9],[0.9,-0.7],[1.02,-0.42],[1.04,-0.25],[1,-0.08],[0.85,-0.02],[0.5,0],[0,0]].map(([r,y])=>new THREE.Vector2(r,y)),14);const gCylC=new THREE.CylinderGeometry(1,1,1,12),gTorso=new THREE.LatheGeometry([[0,-0.5],[0.8,-0.5],[0.8,-0.38],[0.74,-0.2],[0.82,0],[0.98,0.2],[1.02,0.32],[0.96,0.42],[0.75,0.48],[0.45,0.5],[0,0.5]].map(([r,y])=>new THREE.Vector2(r,y)),18),gSph=new THREE.SphereGeometry(1,18,12),gHalf=new THREE.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2),gBx=new THREE.BoxGeometry(1,1,1),dkM=Mt(0x1a1410),lipM=Mt(0x8a4a3a);
const eyeG=(()=>{const g=new THREE.SphereGeometry(1,24,20).rotateX(Math.PI/2),p=g.attributes.position,C=[];for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getY(i));C.push(...(p.getZ(i)<0.2||r>0.56?[0.88,0.86,0.84]:r>0.24?[0.24,0.15,0.09]:[0.02,0.02,0.02]))}g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g})(),eyeM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.12,metalness:0,emissive:0x0c0c0c}),gBrow=new THREE.SphereGeometry(0.5,8,6),gLip=new THREE.SphereGeometry(0.5,10,6),gBall2=(()=>{const g=new THREE.SphereGeometry(0.5,18,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=v=>Math.sign(v)*Math.pow(Math.abs(v)*2,0.62)/2;p.setXYZ(i,q(p.getX(i)),q(p.getY(i)),p.getZ(i))}return g})(),mthM=new THREE.MeshBasicMaterial({color:0x2a0c0a}),tthM=Mt(0xd8d2c6);
// Csontváz (csoportok) + arc apró részei; magát a testet a body.js egybefüggő hálója adja
function buildRig(L,kit,gk,num,name,cap){const k=L.h/1.8,bd=L.bd,b=new THREE.Group(),hy=0.94*k,det=[];
 const M=(geo,mat,sx,sy,sz,x,y,z,par)=>{const m=new THREE.Mesh(geo,mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);par.add(m);det.push(m);return m};
 const head=new THREE.Group();head.position.set(0,hy+0.77*k,0);b.add(head);
 const V=faceVar(L.fv),eyes=[-1,1].map(sd=>{const e=M(eyeG,eyeM,0.0128,0.0128,0.0128,sd*0.0322,0.0155,faceZ(0.032,0.0155,V)-0.0078,head);e.rotation.y=sd*0.07;return e});
 const mZ=faceZ(0,-0.0536,V),mouth=M(gBall2,mthM,0.05,0.02,0.04,0,-0.0545,mZ-0.0245,head),brM=Mt(L.hs===4&&!L.bp?0x3b2a1e:HAIRC[L.hc]);mouth.userData.brows=[-1,1].map(sd=>{const w=M(gBrow,brM,0.032,0.0068,0.008,sd*0.0305,0.0345,faceZ(0.0305,0.0345,V)-0.0018,head);w.rotation.y=sd*0.3;return w});
 M(gLip,tthM,0.03,0.0075,0.022,0,-0.0524,mZ-0.0168,head);
 // arccsontok: állkapocs, két szájsarok, két felső szemhéj
 const face=[[0,-0.008,-0.012],[-0.021,-0.0525,mZ-0.006],[0.021,-0.0525,mZ-0.006],[-0.0322,0.0155,faceZ(0.032,0.0155,V)-0.0078],[0.0322,0.0155,faceZ(0.032,0.0155,V)-0.0078]].map(r=>{const g=new THREE.Group();g.position.set(...r);g.userData.r=r;head.add(g);return g});mouth.userData.face=face;
 const legs=[],knees=[],arms=[],elbows=[],fing=[],feet=[];
 for(const sd of[-1,1]){const th=new THREE.Group();th.position.set(sd*0.09*bd,hy,0);b.add(th);const kn=new THREE.Group();kn.position.y=-0.45*k;th.add(kn);{const f=new THREE.Group();f.position.y=-0.415*k;kn.add(f);feet.push(f)}legs.push(th);knees.push(kn);
  const sh=new THREE.Group();sh.position.set(sd*0.24*bd,hy+0.53*k,0);sh.rotation.z=sd*0.15;b.add(sh);const el=new THREE.Group();el.position.y=-0.29*k;sh.add(el);arms.push(sh);elbows.push(el);const G=(x,y,z,q)=>{const g=new THREE.Group();g.position.set(x,y,z);q.add(g);return g},f1=G(0,-0.308*k,0.012,el),f2=G(0,-0.034*k,0.007,f1);fing.push([f1,f2,G(-sd*0.004,-0.258*k,0.028,el)])}
 if(num!==''){const nc=document.createElement('canvas');nc.width=nc.height=256;const n2=nc.getContext('2d');n2.fillStyle=hex(kit.num);n2.textAlign='center';let fs=38;const nm0=(name||'').toUpperCase();do{n2.font=`700 ${fs}px 'Barlow Condensed',system-ui`;fs-=2}while(n2.measureText(nm0).width>216&&fs>16);n2.fillText(nm0,128,54);n2.font="800 176px 'Barlow Condensed',system-ui";n2.fillText(num,128,214);
  const tx=new THREE.CanvasTexture(nc);tx.anisotropy=4;const g=new THREE.PlaneGeometry(0.3*bd,0.32*k,8,6),q=g.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i)/k+1.32,rx=(y>1.4?0.198:0.168+0.03*clamp((y-1.2)/0.2,0,1))*bd,rz=y>1.42?0.122-0.2*(y-1.45):y<1.25?0.121:0.129;q.setZ(i,rz*Math.sqrt(Math.max(0.05,1-(x/rx)**2))-0.002+0.004)}g.computeVertexNormals(); // a hát ívére simul
  const nm=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:tx,transparent:true,polygonOffset:true,polygonOffsetFactor:-1}));nm.position.set(0,1.32*k,0);nm.rotation.y=Math.PI;nm.userData.kn=1;b.add(nm)}if(kit.cr)kitFront(kit,b,bd,k,gk);
 const _d={b,det,on:true,rig:{fing,feet,legs,knees,arms,elbows,head,face},body:{L,kit,gk,cap},m:null,hi:null,lo:null};DETS.push(_d);lodF=5;b.userData.det=_d;if(DETS.length>500)DETS=DETS.filter(d=>{let o=d.b;while(o.parent)o=o.parent;if(o===scene||d===_d)return true;bodyDrop(d);return false});
 return{b,legs,knees,arms,elbows,head,eyes,mouth}}
// LOD: közelről részletes, távolról egyszerűbb háló; mindkettő egyetlen rajzolás
const farMat=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true}),farId=new THREE.Matrix4();
const bodyFree=(d,k)=>{const m=d[k];if(m){scene.remove(m);m.geometry.dispose();if(m.skeleton.dispose)m.skeleton.dispose();d[k]=null}};
function bodyDrop(d){for(const k of['hi','lo','hi2','lo2'])bodyFree(d,k);d.m=null}
// ---- Melegítő: ugyanaz a játékos hosszú ujjú felsőben és nadrágban; a mez hálója közben megmarad ----
const trCol=c=>{const h={},t={};new THREE.Color(c.c).getHSL(h);const w=h.l>.75;new THREE.Color(w?(c.num!==c.c?c.num:c.sh):c.c).getHSL(t);return{c:new THREE.Color().setHSL(t.h,Math.min(t.s,.72),clamp(t.l*.8,.13,.4)).getHex(),num:w?0xf2f2f2:c.num===c.c?c.sh:c.num}};
const trKit=(k,bib)=>({...trCol(CLUBS[kits[k].ci]||kits[k]),...(bib?{c:0xc6e02a}:{}),sh:0x1b1f27,so:0xf2f2f2,full:1,pt:0,band:null,cr:null});
function suitSet(p,on,bib){const d=p.b.userData.det,key=on?(bib?2:1):0;if(!d||(d.su||0)===key)return;if(d.m){scene.remove(d.m);d.m=null}
 if(!d.su){d.k0=[d.body.kit,d.body.cap];d.hi2=d.hi;d.lo2=d.lo;d.hi=d.lo=null}else{bodyFree(d,'hi');bodyFree(d,'lo')}
 d.su=key;if(on){d.body.kit=trKit(p.team,bib);d.body.cap=false}else{[d.body.kit,d.body.cap]=d.k0;d.hi=d.hi2;d.lo=d.lo2;d.hi2=d.lo2=null}
 for(const o of d.b.children)if(o.userData.kn)o.visible=!on;if(inScene(d.b))bodyShow(d,false);lodF=5}
const suitAll=(on,bib)=>{for(const p of players)suitSet(p,on,bib&&p.team===1)};
function bodyShow(d,on){d.on=on;for(const o of d.det)o.visible=on;const k=on?'hi':'lo',m=d[k]||(d[k]=bodyMesh(d,on));if(d.m!==m){if(d.m)scene.remove(d.m);scene.add(m);d.m=m}m.visible=shown(d.b)}
const inScene=o=>{while(o.parent)o=o.parent;return o===scene},shown=o=>{while(o){if(!o.visible)return false;o=o.parent}return true};
STADX.push(...scene.children.slice(SC0));
const LC={x:0,y:0,z:0,f:45}; // vágás után azonnal, különben hatodképkockánként
function lodCut(){const c=cam.position;if(hyp(hyp(c.x-LC.x,c.z-LC.z),c.y-LC.y)>1.5||Math.abs(cam.fov-LC.f)>4){lodF=5;for(const d of DETS)if(d.b.parent&&d.b.parent.visible)d.b.updateWorldMatrix(true,false);cam.updateMatrixWorld();lodTick()}LC.x=c.x;LC.y=c.y;LC.z=c.z;LC.f=cam.fov}
let DETS=[],lodF=0;function lodTick(){for(const d of DETS)if(d.m)d.m.visible=shown(d.b);if(++lodF%6)return;const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;let gone=false,S=state!=='play'&&state!=='set',lim=DR.q==='low'?S?169:81:DR.q==='med'?S?324:169:S?484:256;const E=cam.matrixWorld.elements,Z=(Math.tan(cam.fov*Math.PI/360)/0.4142)**2; // közelítésnél a távoli is közelinek számít
 {const M=(DR.q==='low'?7:DR.q==='med'?10:14)+(S?4:0),Q=[];for(const d of DETS){const e=d.b.matrixWorld.elements;const x=e[12]-cx,y=e[13]+1-cy,z=e[14]-cz,q=x*x+y*y+z*z,f=-(x*E[8]+y*E[9]+z*E[10]);d.q=q>6&&f<0.55*Math.sqrt(q)||!shown(d.b)?1e9:q*Z;if(d.q<lim)Q.push(d.q)}if(Q.length>M)lim=Q.sort((a,b)=>a-b)[M]} // tömegben csak a legközelebbiek kapnak részletes testet
 for(const d of DETS){if(!inScene(d.b)){if(d.seen||d.m){bodyDrop(d);d.dead=gone=true}continue}d.seen=true;const on=d.q<lim;if(d.m&&on===d.on)continue;bodyShow(d,on)}
 if(gone)DETS=DETS.filter(d=>!d.dead)}
function makeP(t,role,base,st,name,num,i,r,look){const k=kits[t],gk=role==='GK',L=look||genLook(r,role),g=new THREE.Group(),_fv=L.fv=name+num,R=buildRig(L,{c:gk?(t?0xff8a1c:0x2bd46b):k.c,sh:gk?0x222222:k.sh,so:gk?0x222222:(k.so??k.c),num:gk?0x111111:k.num,band:gk?null:k.band,full:gk?0:k.full,pt:gk?0:k.pt,c2:k.c2,...(k.cr&&k.own?{cr:k.cr,sp:k.sp,s:k.s,fy:k.fy}:{})},gk,num,name,L.cap);
 g.add(R.b);scene.add(g);g.position.set(base.x,0,base.z);
 return{g,b:R.b,pos:g.position,legs:R.legs,knees:R.knees,arms:R.arms,elbows:R.elbows,eyes:R.eyes,mouth:R.mouth,head:R.head,look:L,h:L.h,team:t,role,i,name,num,st,base:{...base},vel:new THREE.Vector3(),want:new THREE.Vector3(),dir:new THREE.Vector3(AD[t],0,0),ph:Math.random()*6,stun:0,think:0,hold:0,react:7,slideT:0,boostT:0,immune:0,skillCd:0,yc:0,out:false,guess:0,sta:100,jumpT:0,trT:0,acT:0,idT:0,callT:Math.random()*6,hitCd:0,shT:0,fallT:0,duel:0,holdT:0,foot:L.foot??((num*7+i)%4===0?0:1)}}
function applyForm(t,k){formOf(k).forEach(([role,x,z],j)=>{const p=teams[t][j+1];if(!p)return;p.role=role;p.base={x:x*AD[t],z:z*AD[t]}})}
function buildTeams(hi,ai){subClear();players.forEach(p=>scene.remove(p.g));players=[];teams=[[],[]];benches=[[],[]];subsLeft=[5,5];aiSubStage=0;
 const hc=ocKit(CLUBS[hi]),acl=CLUBS[ai],cd=(a,b)=>Math.abs((a>>16)-(b>>16))+Math.abs((a>>8&255)-(b>>8&255))+Math.abs((a&255)-(b&255));
 const lite=cd(hc.c,0xf2f2f2)<200,away=cd(hc.c,acl.c)<150?{pt:0,c:lite?0x252525:0xf2f2f2,sh:lite?0x252525:0xf2f2f2,num:lite?(cd(acl.c,0x252525)<240?0xf2f2f2:acl.c):acl.c}:acl;
 kits=[{...hc,ci:hi,form:formKey},{...acl,...away,n:acl.n,s:acl.s,ci:ai,form:AIF[ai%5]}];
 [hi,ai].forEach((ci,t)=>{const r=rng(ci*977+13),club=CLUBS[ci];F.forEach(([role,x,z],i)=>{
  const R0=club.roster&&club.roster[i],st=R0?{...R0.st}:mkStats(r,club.ovr,role),g0=SUR[Math.floor(r()*SUR.length)],name=R0?R0.name:g0,LK=club.car?{}:LOOKS[club.n]||{},sv=LK[i],look=celIdx(sv?{...sv}:{...genLook(rng(ci*131+i*7+5),role),...(R0?R0.look:{})});if(!sv&&!(R0&&'cap'in R0.look))look.cap=i===6&&!Object.values(LK).some(v=>v.cap)&&!(club.roster&&club.roster.some(q=>q.look.cap));const p=makeP(t,role,{x:x*AD[t],z:z*AD[t]},st,sv&&sv.nm?sv.nm:name,R0?R0.num:NUMS[i],i,r,look);p.name0=name;p.club=R0&&R0.club||'';players.push(p);teams[t].push(p)});
  if(club.bench&&club.bench.length)club.bench.forEach((b,j)=>benches[t].push({role:b.role,club:b.club||'',st:{...b.st},name:b.name,num:b.num,look:celIdx({...genLook(rng(ci*131+(11+j)*7+5),b.role),...b.look})}));else ['GK','D','M','M','F'].forEach((role,j)=>benches[t].push({role,st:mkStats(r,club.ovr-3,role),name:SUR[Math.floor(r()*SUR.length)],num:12+j,look:genLook(rng(ci*131+(11+j)*7+5),role)}));
  {const st2=teams[t].filter(p=>p.role!=='GK').sort((a,b)=>b.st.ovr-a.st.ovr)[0];if(st2&&!club.roster&&!(LOOKS[club.n]||{})[st2.i])st2.look.cel=(ci*5+3)%CELEBS.length}
  if(!t)sqApply(club,F);applyForm(t,t?AIF[ai%5]:formKey);if(!t)sqPenalty()});
 $('hn').textContent=kits[0].s;$('an').textContent=kits[1].s;
 $('hc').style.background=hex(kits[0].c);$('ac').style.background=hex(kits[1].c);
 stadFor();recolorCrowd();sbS='';buildDecor()}
function doSub(t,i,j){const old=teams[t][i],b=benches[t][j];if(!old||old.out||!b||subsLeft[t]<=0)return false;benches[t].splice(j,1);
 const p=makeP(t,old.role,old.base,b.st,b.name,b.num,i,Math.random,b.look);p.pos.copy(old.pos);p.dir.copy(old.dir);p.yc=0;if(refs.length){old.g.visible=false;subG.push(old)}else scene.remove(old.g);
 p.club=b.club||'';p.nr=b.role;p.oi=b.oi;pzEv('s',t,b.name,'for '+old.name);p.in0=clock;teams[t][i]=p;players[players.indexOf(old)]=p;if(user===old)setUser(p);if(ball.owner===old)ball.owner=p;if(setTaker===old)setTaker=p;if(ball.target===old)ball.target=null;if(ball.last===old)ball.last=p;
 if(refs.length)cineQ.push(()=>cineSub(p,old.num,old));subsLeft[t]--;lost(0.35);say(`Substitution (${kits[t].s}): ${b.name} on, ${old.name} off.`);return true}
function aiSubs(n){for(let k=0;k<n;k++){const c=teams[1].map((p,i)=>[p,i]).filter(([p])=>!p.out&&p.role!=='GK').sort((a,b)=>a[0].sta-b[0].sta)[0];if(!c||!benches[1].length)break;
 let j=benches[1].findIndex(b=>b.role===c[0].role);if(j<0)j=benches[1].findIndex(b=>b.role!=='GK');if(j<0)break;doSub(1,c[1],j)}}
function tire(p,dt){const m=dt*90/MATCH,s=hyp(p.vel.x,p.vel.z),run=4.8+p.st.pac*0.025;p.sta=clamp(p.sta-(s>run*1.02?3:s>2.5?0.5:-0.4)*m*(p.role==='GK'?0.3:1)*(1.25-(p.st.phy??70)/280),5,100)}
