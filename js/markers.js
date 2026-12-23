// PITCH11 – Jelölők a játékosok fölött és a képernyő szélén
// Jelölők: nyíl és név a fej fölött, a talajon fénylő kör, ami a nézés irányát is mutatja
function mkRing(col,r,dash){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);
 const gr=g.createRadialGradient(0,0,20,0,0,84);gr.addColorStop(0,col+'00');gr.addColorStop(0.75,col+'30');gr.addColorStop(1,col+'88');g.fillStyle=gr;g.beginPath();g.arc(0,0,76,0,7);g.fill();
 if(dash)g.setLineDash([26,18]);g.strokeStyle='#fff';g.lineWidth=13;g.beginPath();g.arc(0,0,76,0,7);g.stroke();g.strokeStyle=col;g.lineWidth=8;g.beginPath();g.arc(0,0,76,0,7);g.stroke();g.setLineDash([]);
 if(!dash){g.beginPath();g.moveTo(125,0);g.lineTo(84,-36);g.quadraticCurveTo(97,0,84,36);g.closePath();g.fillStyle=col;g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.lineJoin='round';g.stroke()}
 const m=new THREE.Mesh(new THREE.PlaneGeometry(r*2,r*2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}));m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;m.renderOrder=2;m.visible=false;scene.add(m);return m}
const ring=mkRing('#2dff7a',1.6);
function mkMark(c1,c2,k,named,gr){const c=document.createElement('canvas');c.width=512;c.height=192;const tx=new THREE.CanvasTexture(c),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));sp.scale.set(6*k,2.25*k,1);sp.center.set(0.5,0);sp.renderOrder=9;sp.visible=false;scene.add(sp);let last;
 return{sp,gr,c:c2,p:null,n:'',set(p,bob,noName,tag){this.p=p;sp.visible=!!p;if(gr)gr.visible=!!p;if(!p)return;sp.position.set(p.pos.x,(p.h||1.8)+0.2+(bob||0),p.pos.z);if(gr){gr.position.set(p.pos.x,0.045,p.pos.z);gr.rotation.y=Math.atan2(-p.dir.z,p.dir.x)}
  const n=tag||(named&&!noName?String(p.name):'');this.n=n;if(n===last)return;last=n;const g=c.getContext('2d');g.clearRect(0,0,512,192);g.lineJoin='round';g.textAlign='center';
  g.save();g.shadowColor='#000b';g.shadowBlur=10;g.shadowOffsetY=3;const lg=g.createLinearGradient(0,112,0,180);lg.addColorStop(0,c1);lg.addColorStop(1,c2);g.beginPath();g.moveTo(212,112);g.lineTo(256,130);g.lineTo(300,112);g.lineTo(256,178);g.closePath();g.lineWidth=9;g.strokeStyle='#fff';g.stroke();g.shadowColor='#0000';g.fillStyle=lg;g.fill();g.restore();
  if(n){let f=54;const F=()=>g.font=`700 ${f}px 'Barlow Condensed',system-ui`;F();while(g.measureText(n).width>480&&f>28){f-=3;F()}g.save();g.shadowColor='#000';g.shadowBlur=9;g.shadowOffsetY=2;g.fillStyle='#fff';g.fillText(n,256,88);g.fillText(n,256,88);g.restore()}tx.needsUpdate=true}}}
const markU=mkMark('#7dffad','#12c957',1,true,ring),markO=mkMark('#ff9a8f','#e02a1c',0.85,true,mkRing('#ff4a3a',1.35)),markT=mkMark('#ffffff','#c9d6e6',0.7,false,mkRing('#ffffff',1.3,true));
// Segítők: második védő, kifutó kapus, elindított társak, és akire a SWITCH váltana
const markP=mkMark('#ffd27a','#f08a00',0.85,false,mkRing('#ff9d1f',1.35)),markG=mkMark('#efb8ff','#a01cff',1.05,false,mkRing('#b52bff',1.7)),markR=[0,1].map(()=>mkMark('#b8f7ff','#19b6e0',0.75,false,mkRing('#2fd0ff',1.3))),markS=mkMark('#ffffff','#9fb0c4',0.6,false),markL=mkMark('#ffffff','#ffe14a',0.95,true,mkRing('#ffe14a',1.5));
function helperMarks(on){const o=ball.owner,def=on&&state==='play'&&!!user&&(o?o.team===1:ball.lastTouch===1),pr=def&&press2T>0&&press2&&press2!==user&&!press2.out?press2:null,sel=on&&state==='play'&&slideV&&user&&ball.owner!==user?pickDir(user,slideV):null,gk=teams[0]&&teams[0][0];
 markL.set(sel);markP.set(pr===sel?null:pr,0,false,'PRESS');markG.set(def&&rushT>0&&gk&&gk!==user&&!gk.out?gk:null,0,false,'KEEPER');
 {const q=1+Math.sin(performance.now()/110)*0.13;markG.sp.scale.set(6.3*q,2.36*q,1);markG.gr.scale.set(q,q,1)} // veszélyes: lüktet
 const run=on&&state==='play'&&!def?teams[0].filter(p=>(p.goT>0||p.path)&&p!==user&&p!==mateP&&!p.out):[];markR.forEach((m,i)=>m.set(run[i]||null,0,false,'RUN'));
 const nx=def&&!slideV?switchTo(user):null;markS.set(nx&&nx!==pr?nx:null)}
// Képernyőn kívüli jelölt játékos: nyíl a képernyő szélén, felé mutatva
const EDGE=[markU,markO,markT,markP,markG,markL,...markR].map(m=>{const e=document.createElement('div');e.className='edg';e.style.setProperty('--c',m.c);e.innerHTML='<svg viewBox="0 0 40 40"><path d="M35 20L10 6l6 14-6 14z"/></svg><span></span>';document.body.appendChild(e);if(m===markG)e.classList.add('dng');return{m,e,a:e.firstChild,t:e.lastChild,on:false}}),edV=new THREE.Vector3();
function edgeTick(){const w=innerWidth,h=innerHeight,T=Math.tan(cam.fov*Math.PI/360);cam.updateMatrixWorld();let k=0;
 for(const q of EDGE){const p=q.m.sp.visible?q.m.p:null;let on=false;
  if(p){edV.set(p.pos.x,1,p.pos.z).applyMatrix4(cam.matrixWorldInverse);const d=Math.max(1,-edV.z),x=w/2+edV.x/d/(T*cam.aspect)*w/2,y=h/2-edV.y/d/T*h/2;
   if(x<4||x>w-4||y<4||y>h-4){on=true;const bx=touch?h*0.56:0;let ex=clamp(x,46,w-46),ey=clamp(y,104,h-34);
    if(touch&&ex>w-bx&&ey>h*0.4){if(y>h-4&&x<w-4)ex=w-bx;else ey=h*0.4} // ne a gombokra essen
    if(ey>h-112&&Math.abs(ex-w/2)<96)ey=h-112; // se a kistérképre
    q.e.style.transform=`translate(${ex|0}px,${ey|0}px)`;q.a.style.transform=`rotate(${Math.atan2(y-ey,x-ex)}rad)`;if(q.t.textContent!==q.m.n)q.t.textContent=q.m.n;q.t.className=ex>w-110?'r':ex<110?'l':''}}
  if(on!==q.on){q.on=on;q.e.style.display=on?'block':'none'}}}
const ZOOM=[[14.5,30,5],[16.5,35,6],[19,42,7]];let zoomI=touch?0:1;try{const z=localStorage.getItem('pitch11_cam');if(z!==null&&ZOOM[+z])zoomI=+z}catch(e){}
