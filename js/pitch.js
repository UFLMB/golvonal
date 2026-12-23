// PITCH11 – Pálya, gyep, kapuk, zászlók
// Pálya
const S=14,MG=6,cv=document.createElement('canvas');cv.width=(W+2*MG)*S;cv.height=(H+2*MG)*S;const c=cv.getContext('2d');
for(let i=0;i*5.25*S<cv.width;i++){c.fillStyle=i%2?'#2f7a2a':'#38892f';c.fillRect(i*5.25*S,0,5.25*S+1,cv.height)}
for(let j=1;j*6*S<cv.height;j+=2){c.fillStyle='rgba(255,255,255,0.035)';c.fillRect(0,j*6*S,cv.width,6*S)}
for(let i=0;i<90000;i++){c.fillStyle=Math.random()<0.5?'rgba(0,40,0,0.18)':'rgba(170,220,120,0.12)';c.fillRect(Math.random()*cv.width,Math.random()*cv.height,2,2+Math.random()*3)}
const px=x=>(x+HW+MG)*S,pz=z=>(z+HH+MG)*S;
const wear=(x,z,r,a)=>{const g=c.createRadialGradient(px(x),pz(z),0,px(x),pz(z),r*S);g.addColorStop(0,`rgba(125,108,62,${a})`);g.addColorStop(1,'rgba(125,108,62,0)');c.fillStyle=g;c.fillRect(px(x)-r*S,pz(z)-r*S,2*r*S,2*r*S)};
for(const sd of[-1,1]){wear(sd*(HW-2.5),0,5,0.4);wear(sd*(HW-11),0,1.8,0.3);wear(sd*(HW-1),0,2.5,0.3)}wear(0,0,3,0.22);
c.strokeStyle='rgba(246,246,240,0.93)';c.lineWidth=0.12*S;c.fillStyle='#f4f4f4';
c.strokeRect(px(-HW),pz(-HH),W*S,H*S);c.beginPath();c.moveTo(px(0),pz(-HH));c.lineTo(px(0),pz(HH));c.stroke();
c.beginPath();c.arc(px(0),pz(0),9.15*S,0,7);c.stroke();
for(const sd of[-1,1]){const gx=sd*HW;
 c.strokeRect(Math.min(px(gx),px(gx-sd*16.5)),pz(-20.16),16.5*S,40.32*S);
 c.strokeRect(Math.min(px(gx),px(gx-sd*5.5)),pz(-9.16),5.5*S,18.32*S);
 
 c.beginPath();const a=Math.acos(5.5/9.15);if(sd>0)c.arc(px(gx-11),pz(0),9.15*S,Math.PI-a,Math.PI+a);else c.arc(px(gx+11),pz(0),9.15*S,-a,a);c.stroke();}

const tex=new THREE.CanvasTexture(cv);tex.anisotropy=Math.min(16,ren.capabilities?.getMaxAnisotropy?.()||8);
const pitch=new THREE.Mesh(new THREE.PlaneGeometry(W+2*MG,H+2*MG),new THREE.MeshStandardMaterial({map:tex,roughness:0.86,metalness:0}));
// CC0 textúrák (Poly Haven) – ha nem töltődnek be, marad a generált pálya
const TL=THREE.TextureLoader?new THREE.TextureLoader():null,JN={t:null,ms:[]};
if(TL){TL.load('assets/grass_nor.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set((W+2*MG)/1.6,(H+2*MG)/1.6);t.anisotropy=tex.anisotropy;pitch.material.normalMap=t;pitch.material.normalScale.set(0.55,0.55);pitch.material.needsUpdate=true},undefined,()=>{});
 if(typeof Image!=='undefined'){const gi=new Image();gi.onload=()=>{const T=Math.round(3*S);c.save();c.globalAlpha=0.28;c.globalCompositeOperation='overlay';for(let x=0;x<cv.width;x+=T)for(let y=0;y<cv.height;y+=T)c.drawImage(gi,x,y,T,T);c.restore();tex.needsUpdate=true};gi.src='assets/grass_diff.jpg'}
 TL.load('assets/jersey_nor.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(6,6);JN.t=t;for(const m of JN.ms){m.normalMap=t;m.normalScale.set(0.6,0.6);m.needsUpdate=true}},undefined,()=>{})}
pitch.rotation.x=-Math.PI/2;pitch.receiveShadow=true;scene.add(pitch);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),Mt(0x2c5a2a));ground.rotation.x=-Math.PI/2;ground.position.y=-0.02;scene.add(ground);

// Kapuk, zászlók, lámpák, lelátó
const STADX=[]; // ami csak a stadionban látszik (edzésen elrejtjük)
for(const x of[-HW+11,0,HW-11]){const m=new THREE.Mesh(new THREE.CircleGeometry(0.115,24),new THREE.MeshLambertMaterial({color:0xf4f4f4,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.position.set(x,0.012,0);m.receiveShadow=true;scene.add(m)} // kezdőpont és tizenegyespontok: 23 cm, kb. labdányi
const white=Mt(0xffffff),netC=document.createElement('canvas');netC.width=netC.height=64;{const g=netC.getContext('2d');g.strokeStyle='#fff';g.lineWidth=6;g.beginPath();g.moveTo(0,32);g.lineTo(32,0);g.lineTo(64,32);g.lineTo(32,64);g.closePath();g.moveTo(0,32);g.lineTo(-32,0);g.stroke()}
const netT=new THREE.CanvasTexture(netC);netT.wrapS=netT.wrapT=THREE.RepeatWrapping;
const netM=new THREE.MeshLambertMaterial({map:netT,alphaMap:netT,transparent:true,alphaTest:0.03,depthWrite:false,side:THREE.DoubleSide,color:0xf4f4f4});
function netPlane(w,h){const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/0.16,uv.getY(i)*h/0.16);return new THREE.Mesh(g,netM)}
for(const sd of[-1,1]){const g=new THREE.Group(),gx=sd*HW,pg=new THREE.CylinderGeometry(0.07,0.07,GH,8);
 for(const z of[-GW,GW]){const p=new THREE.Mesh(pg,white);p.position.set(gx,GH/2,z);p.castShadow=true;g.add(p)}
 const cb=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,GW*2,8),white);cb.rotation.x=Math.PI/2;cb.position.set(gx,GH,0);g.add(cb);
 const TD=1.1,BD=2.2,bl=Math.hypot(BD-TD,GH);
 {const t2=netPlane(GW*2,TD);t2.rotation.x=-Math.PI/2;t2.rotation.z=Math.PI/2;t2.position.set(gx+sd*TD/2,GH,0);g.add(t2)}
 {const bk=netPlane(GW*2,bl);bk.rotation.order='YXZ';bk.rotation.y=sd>0?-Math.PI/2:Math.PI/2;bk.rotation.x=Math.atan2(BD-TD,GH)*(1);bk.position.set(gx+sd*(TD+BD)/2,GH/2,0);g.add(bk)}
 for(const z of[-GW,GW]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(BD,0);sh.lineTo(TD,GH);sh.lineTo(0,GH);sh.closePath();const geo=new THREE.ShapeGeometry(sh),uv=geo.attributes.uv,ps=geo.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,ps.getX(i)/0.16,ps.getY(i)/0.16);
  const m=new THREE.Mesh(geo,netM);m.position.set(gx,0,z);if(sd<0){m.scale.x=-1}g.add(m);
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,bl,6),white);sp.position.set(gx+sd*(TD+BD)/2,GH/2,z);sp.rotation.z=-sd*Math.atan2(BD-TD,GH);g.add(sp);
  const tp=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,TD,6),white);tp.rotation.z=Math.PI/2;tp.position.set(gx+sd*TD/2,GH,z);g.add(tp)}
 scene.add(g);
 for(const zs of[-1,1]){const f=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1.5,6),white);f.position.set(gx,0.75,zs*HH);scene.add(f);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(0.4,0.3),new THREE.MeshBasicMaterial({color:0xffd400,side:THREE.DoubleSide}));fl.position.set(gx,1.35,zs*HH+0.2);fl.rotation.y=Math.PI/2;scene.add(fl);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.6,32,8),Mt(0x666a70));pole.position.set(sd*(HW+22),16,zs*(HH+20));scene.add(pole);STADX.push(pole);
  const lamp=new THREE.Mesh(new THREE.BoxGeometry(5,3,0.6),Mb(0xfff6d0));lamp.position.set(sd*(HW+21),32,zs*(HH+19));lamp.lookAt(0,0,0);scene.add(lamp);STADX.push(lamp)}}
