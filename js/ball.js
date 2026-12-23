// PITCH11 – A PITCH11 labda kinézete
// Labda
// PITCH11 meccslabda: 12 csomópont, ebből 11 turbina (a 11 játékos) és egy embléma
const bc=document.createElement('canvas'),bb=document.createElement('canvas');bc.width=bb.width=1024;bc.height=bb.height=512;
// Változatok: alap, panelszél, szegély, turbina, él, közép, varrás
const BALLS={light:{b:[248,249,252],p:[206,216,232],g:[226,176,58],m:[10,22,51],n:[40,232,122],h:[248,249,252],s:[120,130,150],e:0x4a4a4a},dark:{b:[27,31,42],p:[52,60,80],g:[236,190,78],m:[0,205,72],n:[120,255,150],h:[27,31,42],s:[7,9,14],e:0x808080}};
let ballMode='light';try{const m=localStorage.getItem('pitch11_ball');if(m==='dark'||m==='random')ballMode=m}catch(e){}
const rollBall=()=>ballMode==='random'?(Math.random()<0.5?'dark':'light'):ballMode;let ballSkin=rollBall();
function drawBall(){const Q=BALLS[ballSkin],W1=1024,H1=512,g=bc.getContext('2d'),h=bb.getContext('2d'),A=g.createImageData(W1,H1),B=h.createImageData(W1,H1),f=(1+Math.sqrt(5))/2,N=[];
 for(const a of[-1,1])for(const b of[-f,f])N.push([0,a,b],[a,b,0],[b,0,a]);N.forEach(n=>{const l=Math.hypot(...n);n[0]/=l;n[1]/=l;n[2]/=l});
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],F=N.map(n=>{const m=N.find(q=>q!==n&&dot(q,n)>0.3),d=dot(m,n),t=[m[0]-n[0]*d,m[1]-n[1]*d,m[2]-n[2]*d],l=Math.hypot(...t);t[0]/=l;t[1]/=l;t[2]/=l;return[t,[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]]]});
 const lc=document.createElement('canvas');lc.width=lc.height=256;const q=lc.getContext('2d');q.fillStyle='#0a1633';q.beginPath();q.arc(128,128,126,0,7);q.fill();q.lineWidth=9;q.strokeStyle='#e0b54a';q.beginPath();q.arc(128,128,121,0,7);q.stroke();q.lineWidth=6;q.strokeStyle='#2fe07a';q.beginPath();q.arc(128,128,108,0,7);q.stroke();q.textAlign='center';q.fillStyle='#fff';q.font='italic 900 44px system-ui,sans-serif';q.fillText('PITCH',126,92);q.fillStyle='#2fe07a';q.font='italic 900 118px system-ui,sans-serif';q.fillText('11',120,194);
 const LG=q.getImageData(0,0,256,256).data,sm=(a,b,x)=>{x=x<a?0:x>b?1:(x-a)/(b-a);return x*x*(3-2*x)},mixc=(c,r,gg,b,k)=>{c[0]+=(r-c[0])*k;c[1]+=(gg-c[1])*k;c[2]+=(b-c[2])*k};
 for(let j=0;j<H1;j++){const th=(j+0.5)/H1*Math.PI,y=Math.cos(th),st=Math.sin(th);for(let i=0;i<W1;i++){const ph=(i+0.5)/W1*Math.PI*2,x=-Math.cos(ph)*st,z=Math.sin(ph)*st;let b1=-2,b2=-2,n=0;
  for(let k=0;k<12;k++){const d=x*N[k][0]+y*N[k][1]+z*N[k][2];if(d>b1){b2=b1;b1=d;n=k}else if(d>b2)b2=d}
  const al=Math.acos(Math.min(1,b1)),T=F[n],u=x*T[0][0]+y*T[0][1]+z*T[0][2],v=x*T[1][0]+y*T[1][1]+z*T[1][2],be=Math.atan2(v,u),c=[...Q.b];
  mixc(c,...Q.p,0.55*sm(0.02,0.16,b1-b2)*(1-sm(0.16,0.34,b1-b2))); // gyöngyházfény a panelek szélén
  let ht=215;const seam=1-sm(0.006,0.02,b1-b2);
  if(n===0){if(al<0.42){const r=al/0.42*126,p=((128-Math.sin(be)*r|0)*256+(128+Math.cos(be)*r|0))*4,k=1-sm(0.408,0.42,al);mixc(c,LG[p],LG[p+1],LG[p+2],k)}}
  else{const t=be+al*3.4,s=al-(0.1+0.4*Math.pow(Math.abs(Math.cos(2.5*t)),2.2)),side=Math.sin(5*t); // csavart, ötágú turbina
   mixc(c,...Q.g,1-sm(0.018,0.03,s));mixc(c,...Q.m,1-sm(-0.002,0.008,s));mixc(c,...Q.n,sm(0.05,0.3,side)*sm(-0.15,-0.13,s)*(1-sm(-0.02,-0.008,s))*sm(0.13,0.17,al));mixc(c,...Q.h,1-sm(0.05,0.06,al));if(s<0.03&&s>-0.01)ht=165}
  mixc(c,...Q.s,seam*0.75);ht-=seam*130;ht+=(i*7+j*13)%7;const k=(j*W1+i)*4;A.data[k]=c[0];A.data[k+1]=c[1];A.data[k+2]=c[2];A.data[k+3]=255;B.data[k]=B.data[k+1]=B.data[k+2]=ht;B.data[k+3]=255}}
 g.putImageData(A,0,0);h.putImageData(B,0,0)}
drawBall();
const bTex=new THREE.CanvasTexture(bc);bTex.anisotropy=8;
const bm=new THREE.Mesh(new THREE.SphereGeometry(R,48,32),new THREE.MeshPhysicalMaterial({map:bTex,bumpMap:new THREE.CanvasTexture(bb),bumpScale:0.004,roughness:0.34,metalness:0,clearcoat:0.7,clearcoatRoughness:0.2,emissive:BALLS[ballSkin].e,emissiveMap:bTex}));bm.castShadow=true;scene.add(bm);
function paintBall(k){if(k===ballSkin)return;ballSkin=k;drawBall();bTex.needsUpdate=true;bm.material.emissive.setHex(BALLS[k].e)}
function setBallSkin(m){ballMode=m;try{localStorage.setItem('pitch11_ball',m)}catch(e){}paintBall(rollBall())}
const ball={pos:bm.position,vel:new THREE.Vector3(),owner:null,kicker:null,last:null,cool:0,protect:0,lastTouch:0,target:null,offside:null,noOff:false,cz:0,w:new THREE.Vector3(),ps:0,shot:false,pen:false,kn:0,kt:0,kp:0,sT:0};
