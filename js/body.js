// PITCH11 – Emberi test: egyetlen sima, csontokkal hajlított háló játékosonként (közeli és távoli változat)
// A csontok a buildRig csoportjai (törzs, combok, lábszárak, felkarok, alkarok, fej), így minden animáció változatlanul működik.
const BODYM=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:0.9,metalness:0});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aM;attribute vec3 aB;varying float vM;varying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vB=aB;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying float vM;varying vec3 vB;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
   float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
   float fold(vec3 p){float w=n3(p*vec3(5.,4.,5.));float d=p.y*26.+abs(p.x)*-30.+w*7.;return (.5+.5*sin(d))*n3(p*vec3(7.,6.,7.)+3.)*.55+n3(p*vec3(16.,8.,16.))*.45;}`)
  .replace('#include <roughnessmap_fragment>','float cloth=step(.5,vM)*step(vM,1.5),leather=step(1.5,vM)*step(vM,2.5),skn=1.-step(.5,vM),hr=step(2.5,vM);float roughnessFactor=cloth*.84+leather*.38+skn*(.46+.2*n3(vB*140.))+hr*.72;diffuseColor.rgb*=1.+skn*((n3(vB*70.)-.5)*.07+(n3(vB*430.)-.5)*.04*(1.-smoothstep(1.5,5.,length(vViewPosition))))+cloth*(n3(vB*vec3(330.,420.,330.))-.5)*.09*(1.-smoothstep(1.5,5.,length(vViewPosition)))+cloth*(fold(vB)-.5)*.05;')
  .replace('#include <normal_fragment_maps>',`{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float a=0.;if(cloth>.5)a=fold(vB)*.042;else if(hr>.5)a=n3(vB*vec3(150.,34.,150.))*.006;else if(skn>.5)a=(n3(vB*620.)*.00006+n3(vB*vec3(240.,300.,240.))*.00008)*(1.-smoothstep(1.2,4.5,length(vViewPosition)));
    float hx=dFdx(a),hy=dFdy(a);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);det*=float(gl_FrontFacing)*2.-1.;vec3 gr=sign(det)*(hx*r1+hy*r2);normal=normalize(abs(det)*normal-gr);}`)
  .replace('#include <emissivemap_fragment>',`{float nv=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);float up=.5+.5*normal.y;totalEmissiveRadiance+=diffuseColor.rgb*(skn*vec3(.17,.06,.035)*(.35+nv)+cloth*.09*nv*nv+hr*.12*nv*nv)+vec3(.72,.8,1.)*pow(nv,3.2)*.26*up;}`)};return m})();
// Fejforma: gömbből formált koponya és arc. A V az arcforma egyéni eltérései (orr, áll, pofacsont…), a névből sorsolva – nem valódi arcok másolatai
const gs=(x,y,z,cx,cy,cz,r)=>Math.exp(-((x-cx)**2+(y-cy)**2+(z-cz)**2)/(r*r)),sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const FV0={w:1,l:1,j:0,nw:1,nl:0,nb:0,ch:0,lp:1,br:0,cb:0},faceVar=n=>{if(!n)return FV0;let h=2166136261;for(const c of String(n))h=Math.imul(h^c.charCodeAt(0),16777619);const r=()=>{h=Math.imul(h^(h>>>15),2246822519)+0x6D2B79F5|0;return((h^(h>>>13))>>>0)/4294967296},q=()=>(r()+r()-1);return{w:1+q()*0.055,l:1+q()*0.05,j:q()*0.09,nw:1+q()*0.2,nl:q()*0.004,nb:q()*0.004,ch:q()*0.0035,lp:1+q()*0.3,br:q()*0.0025,cb:q()*0.003}};
function headPt(x,y,z,V=FV0){let X=x*0.0775*V.w,Y=y*0.118*V.l,Z=z*0.0985;const t=Math.max(0,-y),ax0=Math.abs(x);
 X*=1-(0.31-V.j)*Math.pow(t,2.6)*(z>-0.2?1:0.6);if(y>0.2)X*=1-0.05*(y-0.2);Z*=1-0.1*t*t;if(z>0)Z*=0.952+0.05*ax0*ax0;if(z<0){if(y>-0.3)Z*=1.07;else Z*=1.07-0.45*(-y-0.3)}
 const f=sst(0.02,0.38,z);if(f<=0)return[X,Y,Z];const ax=Math.abs(X),A=(cx,cy,sx,sy)=>Math.exp(-(((ax-cx)/sx)**2)-((Y-cy)/sy)**2),n=V.nw,yt=-0.0225-V.nl;let d=0;
 d+=(0.0088+V.nb)*A(0,0.008,0.0078*n,0.017)+0.0125*A(0,yt+0.011,0.0094*n,0.0135)+0.0098*A(0,yt,0.0098*n,0.0078)+0.0082*A(0.0125*n,yt-0.0025,0.0056,0.0062);   // orrnyereg, orrhát, orrhegy, orrcimpa
 d-=0.0088*A(0.032,0.0145,0.0165,0.0118)+0.0042*A(0.0155,0.0165,0.0065,0.0095);d+=(0.0052+V.br)*A(0.028,0.0375,0.021,0.0085);                      // szemgödör, szemöldökcsont
 d+=(0.005+V.cb)*A(0.042,-0.013,0.016,0.0135)-0.0032*A(0.041,-0.047,0.013,0.018)-0.0022*A(0.0245,-0.034,0.006,0.015);                             // pofacsont, orca, nevetőránc
 d+=0.0052*A(0,-0.053,0.023,0.019)-0.0014*A(0,-0.0395,0.0032,0.0055)+0.0036*V.lp*A(0.0065,-0.0482,0.0115,0.004)+0.0046*V.lp*A(0,-0.0592,0.0142,0.0048)-0.004*A(0,-0.0535,0.0205,0.0021); // száj környéke, ajkak
 d+=-0.0038*A(0,-0.0695,0.0145,0.0052)+(0.0078+V.ch)*A(0,-0.0885,0.0165,0.0135);X+=Math.sign(X)*0.0028*A(0.055,-0.012,0.02,0.02)*f;return[X,Y,Z+d*f]}
// A bőr felszínének mélysége egy adott arcponton (ide kerül a szem, a szemöldök és a száj)
const faceZ=(X,Y,V)=>{const x=X/(0.0775*V.w),y=Y/(0.118*V.l);return headPt(x,y,Math.sqrt(Math.max(0.01,1-x*x-y*y)),V)[2]};
// Haj: hol nő (hajvonal), és mennyire áll el a fejtől
const HAIRF=[(x,y,z,n)=>0.009+0.006*n,(x,y,z)=>0.003,(x,y,z,n)=>0.016+0.008*n,(x,y,z,n)=>Math.abs(x)<0.3?0.045*(1-(x/0.3)**2)+0.012*n:-0.01,null,(x,y,z,n)=>0.048+0.014*n,(x,y,z,n)=>0.011+0.003*n,
 (x,y,z,n)=>Math.abs(x)>0.72||y<0.3?0.007+0.003*n:0.012+0.02*clamp(z+0.45,0,1)*clamp((y-0.35)*2.2,0,1)+0.008*n, // felfelé fésült
 (x,y,z,n)=>y>0.25?0.009+0.01*clamp(0.75-z,0,1)*clamp(y,0,1):0.007, // hátrafésült, sima
 (x,y,z,n)=>y>0.55?0.009+0.006*n:y>0.3?0.006:0.0022, // oldalt felnyírt
 (x,y,z,n)=>0.015+0.018*n]; // hullámos, félhosszú
const hairline=(x,y,z,st)=>{const front=0.555+0.03*Math.cos(x*9),side=st===10?-0.22:-0.02,back=st===2?-0.9:st===10?-0.62:-0.42;const f=z>0.35?front:z>-0.15?side+(front-side)*clamp((z+0.15)/0.5,0,1)**2:back+(side-back)*clamp((z+1)/0.85,0,1)**1.5;return clamp((y-f)*9,0,1)};
function bodyGeo(L,kit,gk,cap,hi){const k=L.h/1.8,bd=L.bd,q=hi?1:0,P=[],C=[],MA=[],SI=[],SW=[],I=[],col=c=>{const r=new THREE.Color(c);return[r.r,r.g,r.b]},mul=(c,a)=>c.map(v=>v*a),mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const skin=col(SKINS[L.sk]),shirt=col(kit.c),shorts=col(kit.sh),sock=col(kit.so),trim=col(kit.full?kit.c:(kit.num===kit.c?kit.sh:kit.num)),boot=col(BOOTS[L.bt]),hair=col(HAIRC[L.hc]),glove=[0.93,0.93,0.93],dark=[0.05,0.05,0.06],full=!!kit.full;
 // csontok: 0 törzs, 1-2 comb, 3-4 lábszár, 5-6 felkar, 7-8 alkar, 9 fej
 const n0=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)};
 // cső gyűrűkből: [x,y,z, rx,rz, szín, anyag, csontA, csontB, súlyB, {ax:'z'}]
 const tube=(R,seg,o={})=>{const base=P.length/3,N=R.length;R.forEach((r,i)=>{for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);let x=ca*r[3],z=sa*r[4];if(r[10]){const e=r[10];x=Math.sign(ca)*Math.abs(ca)**e*r[3];z=Math.sign(sa)*Math.abs(sa)**e*r[4]}
   if(o.axis==='z')P.push(r[0]+x,Math.max(r[1]+z,o.min??-9),r[2]);else P.push(r[0]+x,r[1],r[2]+z);let c=typeof r[5]==='function'?r[5](a,ca,sa):r[5];C.push(...c);MA.push(r[6]);SI.push(r[7],r[8]??r[7],0,0);const w=r[9]||0;SW.push(1-w,w,0,0)}
   if(i)for(let j=0;j<seg;j++){const p=base+(i-1)*(seg+1)+j,s=p+seg+1;o.axis==='z'?I.push(p,p+1,s,p+1,s+1,s):I.push(p,p+1,s,p+1,s+1,s)}});return base};
 const K=y=>y*k,sg=hi?18:9,sl=hi?12:6; // boka csontja a lista végén: részletes testnél 21-22, távolinál 10-11
 // --- törzs: mez, nadrág, nyak ---
 // mellcsík elöl és oldalt (a hátszám szabadon marad)
 const bandR=kit.band?[[1.29,1.252,0],[1.252,1.214,1]].flatMap(([a,b,i])=>{const c=col(kit.band[i]),f=(q,ca,sa)=>sa>-0.35?c:shirt,r=y=>[0,K(y),0.003+(y-1.2)*0.02,(0.1684+(y-1.2)*0.15)*bd,0.1222+(y-1.2)*0.08,f,1,0];return[r(a),r(b)]}):[];if(kit.band)bandR.push([0,K(1.213),0.0033,0.17*bd,0.1231,shirt,1,0]),bandR.unshift([0,K(1.291),0.0048,0.182*bd,0.1295,shirt,1,0]);
 const wr=(i,j)=>hi?(n0(i,j)-0.5)*0.004:0;
 tube([[0,K(1.625),0.012,0.046*bd,0.05,mul(skin,0.72),0,9,0,0.35],[0,K(1.585),0.004,0.0485*bd,0.053,mul(skin,0.8),0,0,9,0.35],[0,K(1.545),-0.002,0.054*bd,0.058,mul(skin,0.86),0,0],[0,K(1.52),-0.004,0.07*bd,0.066,mul(skin,0.8),0,0]],sl);
 tube([[0,K(1.556),-0.003,0.062*bd,0.062,trim,1,0],[0,K(1.562),-0.003,0.071*bd,0.071,trim,1,0],[0,K(1.545),-0.004,0.083*bd,0.077,trim,1,0],[0,K(1.5449),-0.004,0.0831*bd,0.0771,shirt,1,0],[0,K(1.534),-0.005,0.13*bd,0.086,shirt,1,0],[0,K(1.52),-0.005,0.185*bd,0.09,shirt,1,0],[0,K(1.5),-0.005,0.222*bd,0.092,shirt,1,0],[0,K(1.468),-0.004,0.238*bd,0.103,shirt,1,0],[0,K(1.43),-0.002,0.226*bd,0.121,shirt,1,0],[0,K(1.38),0.004,0.2*bd,0.133,shirt,1,0],[0,K(1.3),0.005,0.183*bd,0.13,shirt,1,0],...bandR,
  [0,K(1.2),0.003,0.168*bd,0.122,shirt,1,0],[0,K(1.1),0.001,0.163*bd,0.119,shirt,1,0],[0,K(1.0),0,0.17*bd,0.124,mul(shirt,0.97),1,0],[0,K(0.925),0,0.178*bd,0.131,mul(shirt,0.94),1,0],[0,K(0.898),0,0.181*bd,0.134,mul(shirt,0.86),1,0],[0,K(0.886),0,0.172*bd,0.126,mul(shirt,0.4),1,0],[0,K(0.92),0,0.15*bd,0.11,mul(shirt,0.2),1,0]],sg);
 tube([[0,K(0.95),0,0.16*bd,0.112,mul(shorts,0.5),1,0],[0,K(0.91),0,0.172*bd,0.123,mul(shorts,0.8),1,0],[0,K(0.875),0.001,0.176*bd,0.12,mul(shorts,0.96),1,0],[0,K(0.84),0.001,0.165*bd,0.106,mul(shorts,0.95),1,0],[0,K(0.81),0.001,0.13*bd,0.084,mul(shorts,0.9),1,0],[0,K(0.785),0,0.09*bd,0.06,mul(shorts,0.7),1,0],[0,K(0.78),0,0.01,0.01,mul(shorts,0.6),1,0]],sg);
 for(const s of[-1,1]){const i=s>0?1:0,x=s*0.09*bd,th=1+i,sn=3+i,fn=(hi?21:10)+i,ar=5+i,fa=7+i,X=s*0.24*bd;
  // --- láb ---
  const lc=full?shorts:skin,lm=full?1:0;
  if(!full)tube([[x*0.98,K(0.955),0,0.07*bd,0.095,mul(shorts,0.7),1,0,th,0.5],[x*1.0,K(0.9),0,0.096*bd,0.119,shorts,1,0,th,0.7],[x*1.03,K(0.83),0.002,0.1*bd,0.117,shorts,1,th],[x*1.08,K(0.74),0.003,0.101*bd,0.114,shorts,1,th],[x*1.09,K(0.672),0.004,0.104*bd,0.118,shorts,1,th],[x*1.09,K(0.66),0.004,0.105*bd,0.119,trim,1,th],[x*1.09,K(0.655),0.004,0.095*bd,0.108,mul(shorts,0.35),1,th],[x*1.05,K(0.72),0.002,0.08*bd,0.09,mul(shorts,0.15),1,th]],sl);
  tube([[x,K(0.93),0,0.07*bd,0.09,lc,lm,0,th,0.6],[x,K(0.8),0.002,0.086*bd,0.097,lc,lm,th],[x,K(0.7),0.006,0.08*bd,0.09,mul(lc,full?1:0.8),lm,th],[x,K(0.6),0.007,0.068*bd,0.076,lc,lm,th],[x,K(0.535),0.006,0.054*bd,0.06,lc,lm,th,sn,0.15],[x,K(0.505),0.009,0.053*bd,0.06,mul(lc,1.03),lm,th,sn,0.4],[x,K(0.48),0.008,0.052*bd,0.058,lc,lm,th,sn,0.65],[x,K(0.45),0.002,0.049*bd,0.054,mul(lc,0.95),lm,th,sn,0.88],
   ...(full?[[x,K(0.36),-0.006,0.056*bd,0.063,lc,1,sn],[x,K(0.2),-0.002,0.055,0.062,lc,1,sn],[x,K(0.075),0.004,0.057,0.066,lc,1,sn],[x,K(0.06),0.004,0.045,0.05,mul(lc,0.3),1,sn,fn,0.4]]
   :[[x,K(0.428),-0.001,0.049*bd,0.055,mul(skin,0.8),0,sn],[x,K(0.427),-0.001,0.054*bd,0.06,trim,1,sn],[x,K(0.4),-0.005,0.057*bd,0.063,trim,1,sn],[x,K(0.395),-0.006,0.06*bd,0.067,sock,1,sn],[x,K(0.33),-0.009,0.063*bd,0.072,sock,1,sn],[x,K(0.24),-0.006,0.053*bd,0.06,sock,1,sn],[x,K(0.15),-0.001,0.04,0.045,sock,1,sn],[x,K(0.095),0.004,0.038,0.046,mul(sock,0.9),1,sn,fn,0.45],[x,K(0.06),0.006,0.036,0.046,mul(sock,0.6),1,fn]])],sl);
  // cipő: hosszanti gyűrűk saroktól orrig
  const by=K(0.012),B=(z,w,h,c)=>[x+s*0.004*(z>0.05?1:0),by+h*0.5,z,w,h*0.5,(a,ca,sa)=>sa<-0.72?dark:c||(Math.abs(ca)>0.8&&z>0&&z<0.1?mx(boot,[1,1,1],0.55):boot),2,fn,fn,0,0.8];
  tube([B(-0.078,0.012,0.035),B(-0.074,0.03,0.07),B(-0.055,0.038,0.092),B(-0.02,0.039,0.1),B(0.015,0.039,0.094),B(0.05,0.043,0.076),B(0.095,0.046,0.06),B(0.135,0.043,0.05),B(0.163,0.032,0.04),B(0.176,0.012,0.022)],hi?10:6,{axis:'z'});
  if(hi)for(const[u,v]of[[-0.018,-0.05],[0.018,-0.05],[-0.022,0.06],[0.022,0.06],[-0.02,0.11],[0.02,0.11]])tube([[x+u,K(0.012),v,0.008,0.008,dark,2,fn],[x+u,0.0,v,0.005,0.005,dark,2,fn],[x+u,0.0,v,0.0005,0.0005,dark,2,fn]],5); // stoplik
  // --- kar ---
  const sc=gk||full?shirt:skin,sm=gk||full?1:0,hx=(y)=>X+0,ya=y=>K(1.47)-K(y);
  tube([[X-s*0.06,K(1.5),-0.003,0.02,0.03,shirt,1,0,ar,0.25],[X-s*0.045,K(1.512),-0.003,0.045*bd,0.05,shirt,1,0,ar,0.4],[X-s*0.02,K(1.503),-0.003,0.058*bd,0.06,shirt,1,0,ar,0.7],[X-s*0.006,K(1.475),-0.002,0.062*bd,0.065,shirt,1,ar,0,0.12],[X,K(1.44),0,0.0625*bd,0.067,shirt,1,ar],[X,K(1.37),0,0.061*bd,0.067,shirt,1,ar],...(gk||full?[[X,K(1.3),0,0.057*bd,0.06,shirt,1,ar]]:[[X,K(1.292),0,0.066*bd,0.071,shirt,1,ar],[X,K(1.288),0,0.0665*bd,0.0715,trim,1,ar],[X,K(1.268),0,0.067*bd,0.072,trim,1,ar],[X,K(1.263),0,0.058*bd,0.062,mul(shirt,0.3),1,ar],[X,K(1.3),0,0.05*bd,0.053,mul(shirt,0.15),1,ar]])],sl);
  tube([[X,K(1.4),0,0.044*bd,0.046,sc,sm,ar],[X,K(1.31),0.003,0.048*bd,0.052,mul(sc,sm?1:0.82),sm,ar],[X,K(1.25),0.002,0.043*bd,0.047,sc,sm,ar],[X,K(1.21),-0.001,0.038*bd,0.041,sc,sm,ar,fa,0.25],[X,K(1.18),-0.003,0.037*bd,0.041,sc,sm,ar,fa,0.5],[X,K(1.15),0,0.0385*bd,0.041,sc,sm,ar,fa,0.78],[X,K(1.11),0.003,0.041*bd,0.042,sc,sm,fa],[X,K(1.05),0.003,0.036*bd,0.037,sc,sm,fa],[X,K(0.98),0.002,0.028,0.031,sc,sm,fa],[X,K(0.945),0.001,0.024,0.03,gk?glove:mul(sc,0.97),gk?2:sm,fa]],sl);
  if(cap&&s<0)tube([[X,K(1.36),0,0.069*bd,0.074,[1,0.83,0],1,ar],[X,K(1.31),0,0.07*bd,0.075,[1,0.83,0],1,ar]],sl);
  // kéz: tenyér, enyhén behajlított ujjak, hüvelykujj
  const hc=gk?glove:skin,hm=gk?2:0,hz=gk?1.28:1,b1=15+i*3,b2=b1+1,b3=b1+2,H=(y,z,a,b,c,A,B,w)=>[X,K(y),z,a*hz,b*hz,c||hc,hm,hi&&A||fa,hi?B:undefined,hi&&B?w:0];
  tube([H(0.955,0.001,0.02,0.026),H(0.93,0.004,0.0175,0.036),H(0.9,0.008,0.0165,0.041),H(0.872,0.012,0.015,0.04),H(0.868,0.012,0.0145,0.039,mul(hc,0.9),fa,b1,0.45),...(hi?[H(0.858,0.014,0.0138,0.0378,0,b1)]:[]),H(0.845,0.017,0.0125,0.036,0,b1,b2,0.25),...(hi?[H(0.834,0.021,0.0118,0.0338,0,b1,b2,0.75)]:[]),H(0.822,0.025,0.011,0.031,0,b2),H(0.806,0.032,0.008,0.022,0,b2),H(0.8,0.035,0.002,0.008,0,b2)],hi?10:5);
  if(hi){const T=(y,z,r,w=1)=>[X-s*0.004,K(y),z,r*0.95*hz,r*hz,hc,hm,fa,b3,w];tube([T(0.925,0.03,0.012,0.2),T(0.9,0.047,0.0115),T(0.878,0.057,0.0105),T(0.86,0.06,0.007),T(0.855,0.06,0.001)],7);
   if(!gk)for(let f=0;f<3;f++){const z=-0.012+f*0.0185;tube([[X+s*0.0125,K(0.868),z+0.012,0.003,0.0012,mul(skin,0.62),0,fa,b1,0.45],[X+s*0.0095,K(0.82),z+0.024,0.003,0.0012,mul(skin,0.62),0,b2]],4)}} // ujjak közti árnyék
 }
 // --- fej, fül, haj, szakáll ---
 const V=faceVar(L.fv),hP=(x,y,z)=>headPt(x,y,z,V),ez0=faceZ(0.032,0.0155,V)-0.0078;
 // w: az arc elején sűrűbb a háló, hogy az orr és az ajkak kirajzolódjanak
 const hy=K(1.71),hg=(fn,cf,mat,u,v,w,kp,wf)=>{const base=P.length/3,Q=[],tt=[];let cut=-1;for(let a=0;a<=v;a++){let t=a/v*Math.PI;if(w)t+=0.2*Math.sin(2*t);tt.push(t)}
  if(w===2){const m=MOUTHY/(0.118*V.l),e=0.00012/0.118;while(Math.cos(tt[cut+1])>m)cut++;tt[cut]=Math.acos(m+e);tt[cut+1]=Math.acos(m-e)} // a két ajak éle egymáson fekszik, köztük vágás
  for(let a=0;a<=v;a++){const t=tt[a],y=Math.cos(t),r=Math.sin(t);for(let b=0;b<=u;b++){let ph=b/u*Math.PI*2;if(w)ph+=0.52*Math.cos(ph);const x=Math.cos(ph)*r,z=Math.sin(ph)*r,p=fn(x,y,z);if(kp)Q.push(kp(x,y,z,p));P.push(p[0],hy+p[1],p[2]);C.push(...cf(x,y,z,p));MA.push(mat);const q=wf&&wf(x,y,z,p);if(q){SI.push(9,10,p[0]>0?12:11,0);SW.push(1-q[0]-q[1],q[0],q[1],0)}else{SI.push(9,0,0,0);SW.push(1,0,0,0)}}}
  for(let a=0;a<v;a++)for(let b=0;b<u;b++){const p=base+a*(u+1)+b,q2=p+u+1,i=p-base;if(a===cut&&P[p*3+2]>0.03&&Math.abs(P[p*3])<0.0205&&Math.abs(P[p*3+3])<0.0205)continue;if(kp&&!Q[i]&&!Q[i+1]&&!Q[i+u+1]&&!Q[i+u+2])continue;I.push(p,p+1,q2,p+1,q2+1,q2)}};
 // arccsontok súlya: [állkapocs, szájsarok]
 const fw=hi?(x,y,z,p)=>{const ax=Math.abs(p[0]),Y=p[1],f=sst(-0.35,0.35,z);if(f<=0)return[0,0];const cx=sst(0.031,0.017,ax),so=sst(-0.04,-0.08,Y),j=f*(so+((Y<MOUTHY?1:0)-so)*cx),c=f*(0.8*Math.exp(-(((ax-0.021)/0.0105)**2)-((Y+0.0525)/0.0135)**2)+0.24*Math.exp(-(((ax-0.037)/0.015)**2)-((Y+0.028)/0.018)**2));return[j*(1-c),c]}:null;
 const st=L.hs,hf=HAIRF[st],buz=st===1?mx(skin,hair,0.75):hair,lipC=[skin[0]*0.7,skin[1]*0.36,skin[2]*0.35];
 // szakáll helye: 0..1
 const beard=(x,y,z,p)=>{if(z<-0.12)return 0;const ax=Math.abs(p[0]),yy=p[1],q=ax/0.06,edge=-0.052+0.045*sst(0.62,0.98,q)+0.04*sst(1.02,1.2,q),low=sst(edge+0.006,edge-0.012,yy),mus=Math.exp(-(((ax-0.008)/0.0175)**4)-((yy+0.0412)/0.0048)**2)*1.25,cor=Math.exp(-(((ax-0.0285)/0.0065)**2)-((yy+0.054)/0.016)**2)*1.2,lip=Math.exp(-((ax/0.0215)**4)-((yy+0.0545)/0.0078)**2)*1.5;return clamp(Math.max(low,mus,cor)-lip,0,1)*sst(-0.12,0.1,z)};
 hg(hP,(x,y,z,p)=>{const ax=Math.abs(p[0]),Y=p[1],F=z>0?1:0,A=(cx,cy,sx,sy)=>F*Math.exp(-(((ax-cx)/sx)**2)-((Y-cy)/sy)**2);let c=skin.slice();
  c=mul(c,1-0.2*A(0.031,0.015,0.017,0.012)-0.1*A(0.03,0.001,0.014,0.004)-0.3*gs(ax,Y,p[2],0,-0.115,0.03,0.04)-0.45*A(0.0072*V.nw,-0.0305-V.nl,0.0036,0.0026)-0.12*A(0,-0.0695,0.013,0.004)-0.1*A(0.026,-0.036,0.004,0.012)-0.12*sst(0.2,-0.5,z));
  if(!hi){const b=clamp(A(0.0305,0.0345+0.0035*Math.cos((ax-0.031)*60)-0.0035,0.0165,0.0036)*1.5-0.2,0,1);c=mx(c,L.hs===4&&!L.bp?[0.05,0.02,0.01]:mul(hair,0.75),b*0.75)}
  const r=A(0.041,-0.02,0.018,0.016)*0.11+A(0,-0.0225-V.nl,0.011,0.009)*0.09;c[0]*=1+r*0.35;c[1]*=1-r;c[2]*=1-r*0.9;
  const lp=clamp(Math.max(A(0.0055,-0.0488,0.0135,0.0046),A(0,-0.0588,0.0155,0.0054))*1.6-0.35,0,1)*sst(0.0235,0.018,ax);c=mx(c,lipC,lp*0.95);c=mul(c,1-0.42*A(0,-0.0536,0.0205,0.0016));
  if(L.bp){const b=beard(x,y,z,p);c=mx(c,hair,b*(L.bp===1?0.42:0.75)*(0.86+0.28*n0(Math.round(x*40),Math.round(y*40))))}return c},0,hi?46:14,hi?48:12,hi?2:1,null,fw);
 if(hf)hg((x,y,z)=>{const p=hP(x,y,z),m=hairline(x,y,z,st),n=hi?n0(Math.round(x*9),Math.round(z*9+y*7)):0.5,o=hf(x,y,z,n);let d=m>0.02&&o>0?o*Math.min(1,m*1.6)+0.0015:-0.012;const l=Math.hypot(x,y,z)||1;let Y=p[1]+y/l*d;if(st===2&&z<0.1&&y<0.1&&m>0.02)Y-=0.07*clamp((0.1-y),0,1)*clamp(0.1-z,0,1);return[p[0]+x/l*d,Y,p[2]+z/l*d]},(x,y,z)=>mul(buz,0.82+0.3*n0(Math.round(x*14),Math.round(z*14))*(hi?1:0.5)+(y>0.5?0.08:0)),3,hi?30:12,hi?24:9,0,(x,y,z)=>hairline(x,y,z,st)>0.02);
 if(st===6)hg((x,y,z)=>[x*0.036,y*0.034+0.085,z*0.034-0.105],()=>hair,3,hi?12:6,hi?9:5);
 for(const s of[-1,1]){const E=(c0,up)=>(x,y,z)=>{const Y=up?Math.max(y,c0):Math.min(y,c0),q=(up?y>c0:y<c0)?1:0.62;return[s*0.0322+x*0.0168*q,0.0155+Y*0.0138-x*s*0.0009,ez0+z*0.0142*q]};
  hg(E(0.34,1),(x,y,z)=>mul(skin,y<0.42?0.3:0.84),0,hi?14:6,hi?10:4);if(hi)for(let i=SI.length-15*11*4;i<SI.length;i+=4)SI[i]=s>0?14:13;if(hi)hg(E(-0.54,0),(x,y,z)=>mul(skin,y>-0.6?0.7:0.88),0,14,8)} // szemhéjak
 for(const s of[-1,1])hg((x,y,z)=>{const r=Math.hypot(y,z);return[s*0.079*V.w+x*0.011+s*(z*-0.006+(r>0.6?0.0035:-0.0015)),y*(0.031+(y>0?0.002:0))+0.002,z*(y>0?0.0185:0.0135)-0.01+y*0.005]},(x,y,z)=>{const r=Math.hypot(y,z);const k=s*x>0.1&&r<0.62?0.62:0.93;return[skin[0]*k*1.02,skin[1]*k*0.95,skin[2]*k*0.94]},0,hi?14:5,hi?12:4); // fül
 if(L.bp===2)hg((x,y,z)=>{const p=hP(x,y,z),b=beard(x,y,z,p),n=hi?n0(Math.round(x*22),Math.round(y*22+z*9)):0.5,d=b>0.3?0.0008+0.0075*sst(0.3,0.95,b)*(0.75+0.5*n):-0.004;return[p[0]+x*d,p[1]+y*d,p[2]+z*d]},(x,y,z)=>mul(hair,0.82+0.35*n0(Math.round(x*26),Math.round(y*26))),3,hi?44:14,hi?40:12,1,(x,y,z)=>beard(x,y,z,hP(x,y,z))>0.3,fw)
 if(kit.pt)kitMark(kit,P,C,MA,k);const g=new THREE.BufferGeometry(),pos=new Float32Array(P);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('aB',new THREE.BufferAttribute(pos.slice(),3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(MA,1));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));g.setIndex(I);g.computeVertexNormals();
 // a csövek varratánál (első = utolsó pont) átlagolt normál, hogy ne legyen él
 {const N=g.attributes.normal,m=new Map(),A=N.array;for(let i=0;i<N.count;i++){const key=Math.round(P[i*3]*2e4)+'_'+Math.round(P[i*3+1]*2e4)+'_'+Math.round(P[i*3+2]*2e4)+'_'+MA[i];const e=m.get(key);if(e)e.push(i);else m.set(key,[i])}for(const L2 of m.values())if(L2.length>1){let x=0,y=0,z=0;for(const i of L2){x+=A[i*3];y+=A[i*3+1];z+=A[i*3+2]}const l=Math.hypot(x,y,z)||1;for(const i of L2){A[i*3]=x/l;A[i*3+1]=y/l;A[i*3+2]=z/l}}}
 return g}
// Kötési pózban minden csont csak eltolás, ezért az inverz mátrix egy ellentétes eltolás
const MOUTHY=-0.0536;
function bodyMesh(d,hi){const a=d.body,k=a.L.h/1.8,bd=a.L.bd,R=d.rig,B=[d.b,...R.legs,...R.knees,...R.arms,...R.elbows,R.head],T=[[0,0,0]];for(const s of[-1,1])T.push([s*0.09*bd,0.94*k,0]);for(const s of[-1,1])T.push([s*0.09*bd,0.49*k,0]);for(const s of[-1,1])T.push([s*0.24*bd,1.47*k,0]);for(const s of[-1,1])T.push([s*0.24*bd,1.18*k,0]);T.push([0,1.71*k,0]);if(hi&&R.face)for(const b of R.face){B.push(b);T.push([b.userData.r[0],1.71*k+b.userData.r[1],b.userData.r[2]])}if(hi&&R.fing)for(const i of[0,1]){const s=i?1:-1;B.push(...R.fing[i]);T.push([s*0.24*bd,0.872*k,0.012],[s*0.24*bd,0.838*k,0.019],[s*0.24*bd-s*0.004,0.922*k,0.028])}
 for(const i of[0,1]){B.push(R.feet[i]);T.push([(i?1:-1)*0.09*bd,0.075*k,0])}
 const g=bodyGeo(a.L,a.kit,a.gk,a.cap,hi),m=new THREE.SkinnedMesh(g,a.kit.pt?kitMat(a.kit,hi):hi?BODYM:farMat);m.bindMode='detached';m.bind(new THREE.Skeleton(B,T.map(t=>new THREE.Matrix4().makeTranslation(-t[0],-t[1],-t[2]))),farId);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=hi;return m}
