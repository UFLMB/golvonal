// PITCH11 – Pálya, gyep, kapuk, zászlók
// Pálya
const S=14,MG=6,cv=document.createElement('canvas');cv.width=(W+2*MG)*S;cv.height=(H+2*MG)*S;const c=cv.getContext('2d');
for(let i=0;i*5.25*S<cv.width;i++){c.fillStyle=i%2?'#317c2c':'#36852f';c.fillRect(i*5.25*S,0,5.25*S+1,cv.height)}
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
// Fű-shader: a nyírás iránya szerint a csíkok a nézőszögtől függően világosabbak vagy sötétebbek; közelről fűszálmintázat, távolról foltosság
const GU={uG:{value:null},uT:{value:0},uC:{value:new THREE.Vector3()},uAv:{value:0.3},uWt:{value:0},uSn:{value:0},uWc:{value:new THREE.Color(0,0,0)}};if(TL)TL.load('assets/grass_diff.jpg',t=>{try{const q=document.createElement('canvas');q.width=q.height=8;const x=q.getContext('2d');x.drawImage(t.image,0,0,8,8);const d=x.getImageData(0,0,8,8).data;let a=0;for(let i=0;i<256;i+=4)a+=d[i]+d[i+1]+d[i+2];GU.uAv.value=a/(64*3*255)}catch(e){}t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=tex.anisotropy;GU.uG.value=t;pitch.material.defines={...pitch.material.defines,GRASS:1};pitch.material.needsUpdate=true},undefined,()=>{});
pitch.material.onBeforeCompile=s=>{Object.assign(s.uniforms,GU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vW;uniform sampler2D uG;uniform vec3 uC;uniform float uAv,uWt,uSn;uniform vec3 uWc;float gh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float gn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}`)
 .replace('#include <map_fragment>',`#include <map_fragment>
  {vec3 V=normalize(uC-vW);float D=distance(uC,vW),line=smoothstep(.42,.62,min(diffuseColor.r,diffuseColor.b)*1.25),dir=mod(floor((vW.x+${(HW+MG).toFixed(1)})/5.25),2.)*2.-1.;
   float st=dir*(V.z*.13+V.x*.04)+.045*dir,mac=gn(vW.xz*.11)*.6+gn(vW.xz*.43)*.4-.5;vec3 g=diffuseColor.rgb;g*=1.+(st+mac*.26)*(1.-line);g*=1.09-.3*smoothstep(18.,62.,length(vW.xz*vec2(.82,1.15)));if(uWt>.5){float pd=smoothstep(.45,.8,gn(vW.xz*.23)*.65+gn(vW.xz*.9)*.35);g*=.8-.1*pd;g+=uWc*pow(1.-clamp(V.y,0.,1.),2.2)*(.22+.5*pd);}if(uSn>.5){float cv=(.1+.46*smoothstep(.2,.85,gn(vW.xz*.3)*.3+gn(vW.xz*2.1)*.35+gn(vW.xz*8.)*.35))*(1.-line);g=mix(mix(g,vec3(.8,.85,.93),cv),vec3(.1,.22,.72),line*.85);}g=mix(g,g*vec3(1.08,1.03,.8),clamp(mac*.9,0.,.4)*(1.-line));
   #ifdef GRASS
   float nr=1.-smoothstep(7.,34.,D);if(nr>0.){vec3 t=texture2D(uG,vW.xz*.62).rgb,t2=texture2D(uG,vW.zx*.171+.3).rgb;float l=(dot(t,vec3(.333))*1.3+dot(t2,vec3(.333))*.7)/(2.*uAv);g*=mix(1.,clamp(1.+(l-1.)*1.15,.5,1.6),nr*(1.-line*.7));}
   #endif
   diffuseColor.rgb=g;}`)};
// Valódi fűszálak a kamera körül közeli képeknél: egy végtelenül ismétlődő mező, a pálya színét (vonalakat is) veszi át
const TUFT=(()=>{const n=17000,A=4.2,P=[],N0=[],I=[],q=new THREE.InstancedBufferGeometry();for(let b=0;b<4;b++){const a=b*1.7+0.4,x=Math.cos(a)*(0.012+0.016*b),z=Math.sin(a)*(0.012+0.016*b),w=0.0036,h=0.75+0.35*((b*7)%4)/3,dx=Math.cos(a)*w,dz=Math.sin(a)*w,bx=Math.sin(a*2.1)*0.35,bz=Math.cos(a*2.1)*0.35,i=P.length/3;P.push(x-dx,0,z-dz,x+dx,0,z+dz,x-dx*0.7+bx*0.012,h*0.55,z-dz*0.7+bz*0.012,x+dx*0.7+bx*0.012,h*0.55,z+dz*0.7+bz*0.012,x+bx*0.045,h,z+bz*0.045);I.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4)}
 const o=new Float32Array(n*4);for(let i=0;i<n;i++)o.set([Math.random()*A*2,Math.random()*A*2,Math.random()*6.28,Math.random()],i*4);q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setIndex(I);q.setAttribute('aO',new THREE.InstancedBufferAttribute(o,4));q.instanceCount=q._maxInstanceCount=n;
 const u={...GU,uM:{value:tex},uA:{value:A},uF:{value:new THREE.Vector3()},uL:{value:new THREE.Color(1,1,1)}},m=new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:`attribute vec4 aO;uniform vec3 uC,uF;uniform float uA,uT;uniform sampler2D uM;varying vec3 vC;
  void main(){vec2 c=uF.xz,p=mod(aO.xy-c,uA*2.)-uA+c;float d=length(p-c),f=1.-smoothstep(uA*.6,uA,d);float ca=cos(aO.z),sa=sin(aO.z);vec3 b=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca);float h=(.02+.02*aO.w)*f;float w=sin(uT*1.6+p.x*.7+p.y*.5)*.12*b.y;
   vec3 W=vec3(p.x+b.x*1.15+w*h,b.y*h,p.y+b.z*1.15);if(abs(p.x)>${(HW+MG).toFixed(1)}||abs(p.y)>${(HH+MG).toFixed(1)})W.y=-1.;vec3 t=texture2D(uM,vec2((p.x+${(HW+MG).toFixed(1)})/${(W+2*MG).toFixed(1)},1.-(p.y+${(HH+MG).toFixed(1)})/${(H+2*MG).toFixed(1)})).rgb;
   float ln=smoothstep(.42,.62,min(t.r,t.b)*1.25);vec3 g=mix(t*vec3(1.05,1.12,.75),t,ln);vC=g*mix(.72,1.24,b.y)*(.86+.28*aO.w);gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,fragmentShader:`uniform vec3 uL;varying vec3 vC;void main(){gl_FragColor=vec4(vC*uL,1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
 }`});const M=new THREE.Mesh(q,m);M.frustumCulled=false;M.visible=false;scene.add(M);return M})();
function grassTick(t){GU.uT.value=t%1000;GU.uC.value.copy(cam.position);const e=cam.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10],on=DR.q!=='low'&&cam.position.y<2.9&&cam.fov>14&&Math.abs(cam.position.x)<HW+9&&Math.abs(cam.position.z)<HH+9;TUFT.visible=on;if(!on)return;const l=Math.hypot(fx,fz)||1,k=fy<-0.05?clamp(-cam.position.y/fy*l,2,13):7;TUFT.geometry.instanceCount=DR.q==='med'?9000:17000;TUFT.material.uniforms.uF.value.set(cam.position.x+fx/l*Math.min(k,4.6),0,cam.position.z+fz/l*Math.min(k,4.6));TUFT.material.uniforms.uL.value.setScalar(tgOn?1.02:0.86)}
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
