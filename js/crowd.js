// PITCH11 – Élő közönség (közeli 3D-s és távoli, elmosódó nézők)
// ==== Élő közönség: közelről 3D-s, kezes-lábas figurák, távolabb egyetlen, elmosódó síklap/fő. A mozgás a videokártyán fut ====
const CU={uT:{value:0},uE:{value:new THREE.Vector3()},uS:{value:new THREE.Vector3()},uO:{value:new THREE.Vector3()},uC:{value:0},uB:{value:new THREE.Vector3()},uP:{value:new THREE.Vector3()},uN:{value:0},uW:{value:-9},uMap:{value:null},uL:{value:1}};
const PEOPLE=[]; // {m: mátrix, c: 0/1 csapatszín vagy konkrét szín, k: melyik csapat (2 semleges), q: 0 néző, 1 álló személyzet, 2 kispad/labdaszedő}
{const put=(x,y,z,ry,c,k,q)=>PEOPLE.push({m:new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(1,1,1)),c,k,q});
 for(const k of[0,1])for(let i=0;i<6;i++)put((k?9:-9)-2.3+i*0.92,0.02,-(HH+2.75),0,k,k,2);                                   // cserepad
 for(const s of[-1,1])for(let i=0;i<5;i++)put(s*(HW+5.6),0,-28+i*14,s*Math.PI/2,0xff7a1a,2,1);                             // biztonságiak a lelátó felé fordulva
 for(let i=0;i<9;i++)if(Math.abs(-44+i*11)>14)put(-44+i*11,0,-(HH+5.7),Math.PI,0xff7a1a,2,1);
 for(const x of[-38,-20,20,38])put(x,0,-(HH+3.3),0,0xd8f23a,2,2);for(const s of[-1,1])for(const z of[-15,15])put(s*(HW+3),0,z,-s*Math.PI/2,0xd8f23a,2,2);const nS=PEOPLE.length; // labdaszedők
 fans.forEach((f,i)=>f.m.forEach((m,j)=>PEOPLE.push({m,c:f.c[j],k:i>>1,q:0})));for(let i=PEOPLE.length-1;i>nS;i--){const j=nS+Math.floor(Math.random()*(i-nS+1));[PEOPLE[i],PEOPLE[j]]=[PEOPLE[j],PEOPLE[i]]}PEOPLE.fixed=nS;
 for(const p of PEOPLE){const e=p.m.elements;p.x=e[12];p.y=e[13];p.z=e[14]}}
const CROWD_FN=`uniform float uT,uC,uN,uW;uniform vec3 uE,uS,uO,uB,uP;attribute vec2 aK;varying vec3 vSk,vDk;
 float hh(vec3 p,float a){return fract(p.x*.7531*a+p.z*.3717+p.y*.217*a);}
 float pk(vec3 v,float k){return k<.5?v.x:k<1.5?v.y:v.z;}
 vec3 skinC(float h){return h<.45?vec3(.91,.75,.6):h<.75?vec3(.78,.56,.37):vec3(.5,.33,.22);}
 vec3 darkC(float h){return h<.4?vec3(.1,.09,.09):h<.7?vec3(.22,.14,.08):h<.88?vec3(.12,.15,.24):vec3(.45,.33,.17);}
 // st: áll, up: kar fent, cl: tapsol, hd: fejét fogja, fi: telefonnal filmez
 void mood(vec3 p,out float st,out float up,out float cl,out float hd,out float fi,out float h,out float beat){h=hh(p,1.);float h2=hh(p,1.7),k=aK.x,e=pk(uE,k),q=aK.y;
  float wave=exp(-pow((p.x+p.z*.4-uW)*.11,2.))*step(q,.5);float go=smoothstep(h*.72,h*.72+.16,e);
  st=max(go,wave);up=max(go*step(.22,h2),wave);float sad=pk(uS,k)*step(h2,.55),oo=pk(uO,k)*step(.35,h);hd=max(sad*step(q,1.5),oo)*(1.-go);
  float bored=step(.965-uC*.5,fract(h*7.3+floor(uT*.22+h*9.)*.371));cl=max(go*(1.-step(.22,h2)),bored*(1.-hd))*(1.-up);fi=step(.955,h2)*(1.-hd)*(1.-cl);
  if(q>.5&&q<1.5){st=1.;up=0.;hd=0.;cl=0.;fi=0.;}st=max(st,oo*.7);beat=uT*(6.5+h*2.5)+h*40.;}
`;
// Távoli néző: egy lap, nyolc kockából álló elmosott képpel (piros: ruha, zöld: bőr, kék: sötét)
{const C=64,H0=128,cv=document.createElement('canvas');cv.width=C*8;cv.height=H0;const g=cv.getContext('2d'),col=(c)=>{g.fillStyle=g.strokeStyle=c},limb=(x0,y0,x1,y1,x2,y2,w)=>{g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
 for(let f=0;f<8;f++){g.save();g.beginPath();g.rect(f*C,0,C,H0);g.clip();g.translate(f*C+32,H0);const up=f===4||f===5||f===7,st=up,u=st?-28:0,Y=v=>-v*54+u; // 54 képpont = 1 m
  col('#00f');if(st){limb(-5,Y(.42),-6,-22,-6,-2,8);limb(5,Y(.42),6,-22,6,-2,8)}else{limb(-6,Y(.44),-8,-20,-7,-2,9);limb(6,Y(.44),8,-20,7,-2,9)}
  col('#f00');g.beginPath();g.ellipse(f===1?2:0,Y(.7),10,16,f===1?.08:0,0,7);g.fill();const sx=9.5,sy=Y(.92);
  const arm=(s,a,b)=>{col('#f00');limb(s*sx,sy,s*a[0],sy-a[1],s*a[0],sy-a[1],5.5);col('#0f0');limb(s*a[0],sy-a[1],s*b[0],sy-b[1],s*b[0],sy-b[1],5)};
  for(const s of[-1,1]){if(f===2||f===3)arm(s,[14,-12],[f===2?2:9,-4]);else if(f===4)arm(s,[17,15],[20,31]);else if(f===5)arm(s,[14,16],[11,32]);else if(f===6)arm(s,[19,8],[8,18]);else if(f===7)arm(s,[16,13],[17,27]);else arm(s,[12,-14],[7,-25])}
  col('#0f0');g.beginPath();g.ellipse(f===1?3:0,Y(1.14),6.6,8,0,0,7);g.fill();col('#00f');g.beginPath();g.ellipse(f===1?3:0,Y(1.2),7,5,0,Math.PI,7);g.fill();
  if(f===7){col('#f00');g.fillRect(-20,sy-32,40,7)}g.restore()}
 const t=new THREE.CanvasTexture(cv);t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=2;CU.uMap.value=t}
const crowdMat=(o,vs,fs)=>{const m=new THREE.MeshLambertMaterial(o);m.onBeforeCompile=s=>{Object.assign(s.uniforms,CU);vs(s);fs&&fs(s)};return m};
const crowdFar=(()=>{const g=new THREE.PlaneGeometry(1.185,2.37);g.translate(0,1.185,0);const n=PEOPLE.length,ak=new Float32Array(n*2);PEOPLE.forEach((p,i)=>{ak[i*2]=p.k;ak[i*2+1]=p.q});g.setAttribute('aK',new THREE.InstancedBufferAttribute(ak,2));
 const m=crowdMat({alphaTest:0.42,side:THREE.DoubleSide},s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+CROWD_FN+'varying vec2 vF;varying float vD;')
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,.55,.83);')
   .replace('#include <begin_vertex>',`vec3 transformed=position;vec3 ip=vec3(instanceMatrix[3]);float st,up,cl,hd,fi,h,bt;mood(ip,st,up,cl,hd,fi,h,bt);float s2=sin(bt);
    float fr=up>.5?(h>.8?7.:s2>0.?4.:5.):cl>.5?(sin(bt*2.)>0.?2.:3.):hd>.5?6.:sin(uT*.6+h*50.)>.72?1.:0.;vF=vec2((fr+uv.x)/8.,uv.y);vSk=skinC(hh(ip,2.3));vDk=darkC(hh(ip,3.1));`)
   .replace('#include <project_vertex>',`vec2 tc=uP.xz-ip.xz;float dl=max(length(tc),.01);tc/=dl;float sc=length(vec3(instanceMatrix[1]));float ln=.035*sin(uT*(.8+h)+h*60.);float y=transformed.y*sc;
    vec3 wp=ip+vec3(tc.y,0.,-tc.x)*(transformed.x*sc+ln*y)+vec3(0.,y+(up>.5?abs(s2)*.16:abs(s2)*.03*cl)-(st>.5&&up<.5?0.:0.)-.08,0.);vD=distance(uP,ip);if(vD<uN)wp=vec3(0.,-90.,0.);vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;`)},
  s=>{s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uMap;uniform float uL;varying vec2 vF;varying float vD;varying vec3 vSk,vDk;').replace('#include <color_fragment>',`vec4 q=texture2D(uMap,vF,clamp((vD-35.)/60.,0.,1.1));float w=max(q.r+q.g+q.b,.001);vec3 cc=(vColor*q.r+vSk*q.g+vDk*q.b)/w;
    diffuseColor=vec4(mix(cc,mix(vColor,vec3(.36,.35,.38),.5),clamp((vD-45.)/160.,0.,.4)),q.a);diffuseColor.rgb*=uL*mix(.8,.62,clamp((vD-30.)/120.,0.,1.));`)});
 const im=new THREE.InstancedMesh(g,m,n);PEOPLE.forEach((p,i)=>im.setMatrixAt(i,p.m));im.setColorAt(0,new THREE.Color());im.frustumCulled=false;im.userData.n=n;scene.add(im);return im})();
// Közeli néző: törzs, fej hajjal, könyökben hajló kar, térdben hajló láb – csontok helyett a csúcsokat forgatja a shader
const NCAP=360;
const crowdNear=(()=>{const P=[],N=[],A=[],I=[],M4=new THREE.Matrix4(),add=(geo,part,c,x,y,z,sx=1,sy=1,sz=1)=>{const g=geo.clone();g.applyMatrix4(M4.compose(V0(x,y,z),new THREE.Quaternion(),V0(sx,sy,sz)));const b=P.length/3,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));A.push(part,c)}for(const i of g.index.array)I.push(b+i)};
 function V0(x,y,z){return new THREE.Vector3(x,y,z)}
 const cy=(a,b,h)=>{const g=new THREE.CylinderGeometry(a,b,h,6,1);return g},sp=new THREE.SphereGeometry(1,8,6);
 add(cy(0.185,0.15,0.5),0,0,0,0.7,0,1,1,0.66);add(sp,0,0,0,0.93,0,0.185,0.07,0.12);add(cy(0.05,0.055,0.1),0,1,0,1,0);add(sp,1,1,0,1.14,0.01,0.1,0.125,0.11);add(sp,1,2,0,1.185,-0.018,0.108,0.095,0.108);
 for(const s of[-1,1]){const q=s>0?1:0;add(cy(0.055,0.048,0.28),2+q,0,s*0.21,0.78,0);add(cy(0.043,0.035,0.25),4+q,1,s*0.21,0.515,0);add(sp,4+q,1,s*0.21,0.38,0,0.045,0.055,0.035);add(cy(0.08,0.06,0.42),6+q,3,s*0.09,0.23,0);add(cy(0.058,0.045,0.42),8+q,3,s*0.09,-0.19,0);add(new THREE.BoxGeometry(0.09,0.07,0.22),8+q,2,s*0.09,-0.39,0.05)}
 const g=new THREE.InstancedBufferGeometry();g.instanceCount=Infinity;g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aP',new THREE.Float32BufferAttribute(A,2));g.setIndex(I);g.setAttribute('aK',new THREE.InstancedBufferAttribute(new Float32Array(NCAP*2),2));
 const m=crowdMat({},s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+CROWD_FN+`attribute vec2 aP;
   vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}vec3 rz(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);}`)
   .replace('#include <beginnormal_vertex>',`vec3 ip=vec3(instanceMatrix[3]);float st,up,cl,hd,fi,h,bt;mood(ip,st,up,cl,hd,fi,h,bt);float s1=sin(uT*(.7+h*.6)+h*40.),s2=sin(bt),pt=aP.x,sg=mod(pt,2.)>.5?1.:-1.;
    float sit=1.-st,hip=mix(.86,.46,sit),jump=up*abs(s2)*.2*step(.3,h);vec3 v=position,nn=normal;
    float ln=mix(.05,.12,sit)+.07*s1+hd*.3-up*.1+step(.8,fract(h*13.))*sit*.25,tw=.12*sin(uT*.43+h*30.);
    if(pt>5.5){bool th=pt<7.5;float a=mix(0.,-1.42,sit)+.04*s1*sg-up*.12*max(0.,s2*sg);vec3 kn=vec3(sg*.09,-.42,0.);if(th){vec3 q=v-vec3(sg*.09,.44,0.);q=rz(rx(q,a),sg*.12*sit);nn=rx(nn,a);v=q+vec3(sg*.09,hip,0.);}else{vec3 k=rz(rx(vec3(0.,-.42,0.),a),sg*.12*sit);float tap=sit*step(.72,fract(h*5.7))*max(0.,sin(uT*9.+h*9.))*.05;v=v-vec3(sg*.09,.02,0.)+k+vec3(sg*.09,hip+tap,0.);}}
    else{vec3 q=v-vec3(0.,.46,0.);
     if(pt>1.5){float aX=mix(-.62,-.15,st),b=mix(-.95,-.25,st),z=.12;aX=mix(aX,-1.15,cl);b=mix(b,-.75,cl);z=mix(z,-.3-.22*sin(bt*2.),cl);aX=mix(aX,-2.75+.22*s2,up);b=mix(b,-.2,up);z=mix(z,.2+.16*sin(bt*.5),up);aX=mix(aX,-2.2,hd);b=mix(b,-1.95,hd);z=mix(z,.3,hd);if(sg>0.){aX=mix(aX,-1.45,fi);b=mix(b,-.75,fi);z=mix(z,-.2,fi);}
      vec3 sh=vec3(sg*.21,.46,0.);q-=sh;if(pt>3.5){q-=vec3(0.,-.28,0.);q=rx(q,b);nn=rx(nn,b);q+=vec3(0.,-.28,0.);}q=rz(rx(q,aX+.04*s1),z*sg);nn=rx(nn,aX);q+=sh;}
     else if(pt>.5){vec3 d=uB-ip;float lx=dot(d,vec3(instanceMatrix[0])),lz=dot(d,vec3(instanceMatrix[2]));float yw=clamp(atan(lx,max(lz,.1)),-1.1,1.1)*(aK.y>.5&&aK.y<1.5?0.:.8)+(aK.y>.5&&aK.y<1.5?.7*sin(uT*.35+h*20.):.12*s1);q-=vec3(0.,.6,0.);q=ry(rx(q,hd*.35-ln*.5+.05*s2*cl),yw);nn=ry(nn,yw);q+=vec3(0.,.6,0.);}
     q=ry(rx(q,ln),tw);v=q+vec3(0.,hip,0.);}
    v.y+=jump;vec3 objectNormal=nn;`)
   .replace('#include <begin_vertex>','vec3 transformed=v;')
   .replace('#include <color_vertex>','#include <color_vertex>\n{vec3 i2=vec3(instanceMatrix[3]);float c=aP.y;if(c>2.5)vColor=darkC(hh(i2,4.3))*.8+vec3(.05);else if(c>1.5)vColor=darkC(hh(i2,3.1));else if(c>.5)vColor=skinC(hh(i2,2.3));}')});
 const im=new THREE.InstancedMesh(g,m,NCAP);im.setColorAt(0,new THREE.Color());im.count=0;im.frustumCulled=false;scene.add(im);return im})();
let nearT=0;const nearD=[];
// Negyedmásodpercenként kiválasztja a kamera előtti legközelebbi nézőket a részletes változathoz
function crowdLod(dt){CU.uP.value.copy(cam.position);if((nearT-=dt)>0||!crowdFar.visible)return;nearT=0.2;const cx=cam.position.x,cy=cam.position.y,cz=cam.position.z,e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],mx=crowdFar.count,R2=DR.q==='low'?15:DR.q==='med'?20:26;nearD.length=0;
 if(Math.abs(cx)>HW-R2||Math.abs(cz)>HH-R2)for(let i=0;i<mx;i++){const p=PEOPLE[i];if(p.off)continue;const dx=p.x-cx,dy=p.y-cy,dz=p.z-cz,d=dx*dx+dy*dy+dz*dz;if(d<R2*R2&&dx*fx+dz*fz>-1.5)nearD.push([d,i])}
 nearD.sort((a,b)=>a[0]-b[0]);const n=Math.min(NCAP,nearD.length),K=crowdNear.geometry.attributes.aK,c=new THREE.Color();CU.uN.value=n?(n<nearD.length?Math.sqrt(nearD[n][0])-1e-3:R2):0;
 for(let j=0;j<n;j++){const i=nearD[j][1],p=PEOPLE[i];crowdNear.setMatrixAt(j,p.m);crowdFar.getColorAt(i,c);crowdNear.setColorAt(j,c);K.setXY(j,p.k,p.q)}
 crowdNear.count=n;crowdNear.instanceMatrix.needsUpdate=crowdNear.instanceColor.needsUpdate=K.needsUpdate=true}
const crowdSad=[0,0,0],crowdOoh=[0,0,0];let crowdClap=0,waveT=60;
function crowdLive(dt,t){CU.uT.value=t%2000;for(let k=0;k<3;k++){exc[k]=Math.max(0,exc[k]-dt*0.1);crowdSad[k]=Math.max(0,crowdSad[k]-dt*0.09);crowdOoh[k]=Math.max(0,crowdOoh[k]-dt*0.55)}crowdClap=Math.max(0,crowdClap-dt*0.2);
 CU.uE.value.set(...exc);CU.uS.value.set(...crowdSad.map(x=>Math.min(1,x*2.5)));CU.uO.value.set(...crowdOoh.map(x=>x>0.25?1:0));CU.uC.value=crowdClap;CU.uB.value.copy(ball.pos);
 if(state==='play'&&(waveT-=dt)<0)waveT=rnd(70,130),CU.uW.value=-95;if(CU.uW.value>-99&&CU.uW.value<130)CU.uW.value+=dt*24;crowdLod(dt)} // néha hullám fut körbe a lelátón
function recolorCrowd(){const col=new THREE.Color();const tk=kits.map(k=>trCol(CLUBS[k.ci]||k).c);PEOPLE.forEach((p,j)=>{const c=p.q===2&&p.c<2?tk[p.c]:p.c;crowdFar.setColorAt(j,col.setHex(c===0?(Math.random()<0.7?kits[0].c:kits[0].sh):c===1?(Math.random()<0.7?kits[1].c:kits[1].sh):c))});crowdFar.instanceColor.needsUpdate=true;nearT=0;sleeveM.color.setHex(kits[0].c);
 flags.forEach(f=>f.fl.material.color.setHex(Math.random()<0.6?kits[f.k].c:kits[f.k].sh));
 banners.forEach((b,k)=>{if(!b)return;const g=b.cv.getContext('2d'),K=kits[k];g.fillStyle=hex(K.c);g.fillRect(0,0,1024,200);g.fillStyle=hex(K.num);g.fillRect(0,0,1024,20);g.fillRect(0,180,1024,20);g.font='bold 92px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(K.n.toUpperCase(),512,104);b.tt.needsUpdate=true})}
for(const sx of[-1,1])for(const sz of[-1,1]){const cb=new THREE.Mesh(new THREE.BoxGeometry(16,24,16),towM);cb.position.set(sx*(HW+24),12,sz*(HH+24));cb.rotation.y=Math.PI/4;scene.add(cb);cb.userData.sp={si:9,ti:2};STPART.push(cb);glow(sx*(HW+21),32,sz*(HH+19),16)}
