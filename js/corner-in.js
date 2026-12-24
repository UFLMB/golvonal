// PITCH11 – Passz és utánafutás; szöglet belülről: a húzás után a tizenhatosban te mozgatod a célembert
// ---- Aki leadja a labdát, íves futással indul tovább. PASS lefelé húzva mindig, különben a poszt és a helyzet dönti el ----
function followRun(p,m,man){if(!m||p===m||p.role==='GK'||p.out||p===PLK||SO.on||p.path||(TR&&!man))return false;const ad=AD[p.team],d=hyp(m.pos.x-p.pos.x,m.pos.z-p.pos.z);
 if(!man){if(d<5||d>25||state!=='play'||teams[p.team].some(q=>q.path&&q.path.q))return false;const c={F:0.38,M:0.4,D:Math.abs(p.base.z)>10?0.26:0.05}[p.role]*(p.pos.x*ad<-10?0.45:1)*clamp(1+ment(p.team)*0.6,0.3,1.5)*(p.sta<45?0.4:1);if(Math.random()>c)return false}
 const s=Math.sign(p.pos.z-m.pos.z)||(p.i%2?1:-1),L=man?20:13,z=p.pos.z,X=q=>clamp(p.pos.x*ad+q,-HW+2,HW-4)*ad,Z=q=>clamp(q,-HH+1.5,HH-1.5);
 p.path=[[X(L*0.36),Z(z+s*2.3)],[X(L*0.7),Z(z+s*2.7)],[X(L),Z(z*0.86+s*0.5)]];p.path.q=man?0:1;p.pathT=man?5:3.4;p.runT=0;return true}
// ---- Szöglet belülről ----
const CIN={on:0,m:null,k:null,bl:0,p:new THREE.Vector3(),q:new THREE.Quaternion(),t:0};
const cinPick=(M,x,z,T)=>M.map(m=>[m,hyp(m.pos.x-x,m.pos.z-z)/T*1.4-((m.h||1.8)-1.8)*9-m.st.phy*0.02]).sort((a,b)=>a[1]-b[1])[0]?.[0]||null;
function cinStart(){const[x,z]=CO.spot;if(hyp(x-ball.pos.x,z-ball.pos.z)<13)return;const M=coMen();let m=CO.man&&!CO.man.out?CO.man:cinPick(M,x,z,1.5);if(!m)return;CO.man=m;CIN.m=m;CIN.k=act(teams[1]).filter(q=>q.role!=='GK').sort((a,b)=>hyp(a.pos.x-m.pos.x,a.pos.z-m.pos.z)-hyp(b.pos.x-m.pos.x,b.pos.z-m.pos.z))[0]||null;CIN.on=1;CIN.t=0;CIN.f=0;CO.go=1.15;say(`You are ${m.name}. Lose your marker and attack the ball!`,true)}
const cinStop=()=>{if(!CIN.on)return;CIN.on=0;CIN.m=CIN.k=null;CIN.p.copy(cam.position);CIN.q.copy(cam.quaternion);CIN.bl=1};
// Nekifutás alatt: a célember a tiéd, a védője késve követi. DASH: átbújik a tömegen
function cinMove(p,dt){if(p===CIN.m){const v=inputVec(),l=hyp(v.x,v.z),s=spd(p,!!btn.b5)*0.92;if(l>0.2)p.want.set(v.x*s,0,v.z*s);else faceTo(p,ball.pos.x,ball.pos.z);p.pos.x=clamp(p.pos.x*AD[0],HW-24,HW-1.2)*AD[0];return true}
 if(p===CIN.k&&CIN.m){const m=CIN.m,ad=AD[0];steer(p,Math.min(m.pos.x*ad+0.9,HW-1.5)*ad,m.pos.z*0.96,3.1+0.02*(p.st.def??70));return true}return false}
const cinSlip=p=>CIN.on&&btn.b5&&p===(CIN.m||CO.who);
function cinCam(dt){if(CIN.on){CIN.t+=dt;const set=state==='set'&&setType==='corner',fl=CO.fly>0||ball.shot&&ball.sT<0.9&&!ball.owner||state==='after'||CIN.t<1.3&&!ball.owner;if(!set&&!fl||set&&!(CO.go>0)&&CIN.t>0.3||state!=='set'&&state!=='play'&&state!=='after'||SO.on)cinStop()}
 if(!CIN.on)return false;const ad=AD[0],m=CIN.m&&state==='set'?CIN.m:CO.who||CIN.m,sz=Math.sign(setBall.z)||1,f=1-Math.exp(-dt*7),mx=m?m.pos.x*ad:HW-9,mz=m?m.pos.z:0;
 camP.set((clamp(mx,HW-16,HW-6)-13.5)*ad,6.6,mz*0.55-sz*3.5);const L=V3(ad*(HW-5),0.6,mz*0.45+sz*2.2);if(!CIN.f){CIN.f=1;cam.fov=45;cam.updateProjectionMatrix();cam.position.lerp(camP,0.35);camLook.copy(L)}cam.position.lerp(camP,f);camLook.lerp(L,f);cam.lookAt(camLook);
 markT.set(null);markS.set(null);for(const r of markR)r.set(null);markU.set(m,Math.sin(performance.now()/220)*0.07);ring.visible=!!m;const a=CO.spot;if(a&&state!=='after'){CINR.visible=true;CINR.position.set(a[0],0.05,a[1]);CINR.scale.setScalar(1+Math.sin(performance.now()/130)*0.08)}return true}
const CINR=(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(0.75,0.95,40),new THREE.MeshBasicMaterial({color:0xffd23a,transparent:true,opacity:0.95,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.renderOrder=2;m.visible=false;scene.add(m);return m})();
// Visszaúszik a rendes kamerába, nem ugrik
function cinBlend(dt){if(!(CIN.bl>0))return;CIN.bl=Math.max(0,CIN.bl-dt/0.7);const e=CIN.bl*CIN.bl*(3-2*CIN.bl);cam.position.lerp(CIN.p,e);cam.quaternion.slerp(CIN.q,e)}
