// PITCH11 – Visszajátszás-néző
// Visszajátszás-néző (instant replay)
const rv={i:0,play:false,sp:1,cam:'tv',yaw:0.8,pit:0.45,dist:14,buf:null};
function rvPlay(v){rv.play=v;$('rvp').textContent=v?'❚❚':'▶'}
function openRV(){if(rec.length<5)return;rv.buf=rec.slice();rv.i=Math.max(0,rv.buf.length-1-600);rvPlay(true);$('pm').style.display='none';$('rv').style.display='block';state='rview'}
function closeRV(){applyFrame(rv.buf,rv.buf.length-1);rvPlay(false);$('rv').style.display='none';state='paused';renderPM();$('pm').style.display='flex'}
$('pmr').onclick=openRV;$('rvx').onclick=closeRV;$('rvp').onclick=()=>rvPlay(!rv.play);
$('rvb5').onclick=()=>{rv.i=Math.max(0,rv.i-600)};$('rvf5').onclick=()=>{rv.i=Math.min(rv.buf.length-1,rv.i+600)};
function rvTime(){const s=Math.round((rv.buf.length-1-rv.i)/60),h=s>=60?'−1:00':'−0:'+String(s).padStart(2,'0');if(h!==rvTime.h)$('rvt2').textContent=rvTime.h=h}
$('rvs').addEventListener('input',e=>{rvPlay(false);rv.i=e.target.value/1000*(rv.buf.length-1)});$('rvsp').onchange=e=>rv.sp=+e.target.value;$('rvc').onchange=e=>rv.cam=e.target.value;
{let dr=null;ren.domElement.addEventListener('pointerdown',e=>{if(state==='rview'&&rv.cam==='orbit')dr={x:e.clientX,y:e.clientY}});addEventListener('pointerup',()=>dr=null);
 addEventListener('pointermove',e=>{if(!dr)return;rv.yaw-=(e.clientX-dr.x)*0.008;rv.pit=clamp(rv.pit+(e.clientY-dr.y)*0.006,0.08,1.4);dr={x:e.clientX,y:e.clientY}});
 ren.domElement.addEventListener('wheel',e=>{if(state==='rview'){rv.dist=clamp(rv.dist+e.deltaY*0.01,4,45);e.preventDefault()}},{passive:false})}
function rvCam(dt){rvTime();const b=ball.pos,k=Math.min(1,dt*4);let P,L=V3(b.x,1,b.z);
 if(rv.cam==='orbit')P=V3(b.x+Math.sin(rv.yaw)*Math.cos(rv.pit)*rv.dist,0.5+Math.sin(rv.pit)*rv.dist,b.z+Math.cos(rv.yaw)*Math.cos(rv.pit)*rv.dist);
 else if(rv.cam==='behind'){const f=rv.buf[Math.max(0,Math.floor(rv.i)-6)],n=players.length,dx=b.x-f[n*FS],dz=b.z-f[n*FS+2],l=hyp(dx,dz);P=l>0.3?V3(b.x-dx/l*8,3,b.z-dz/l*8):V3(b.x,3,b.z+8)}
 else if(rv.cam==='goal')P=V3((Math.sign(b.x)||1)*(HW+6),3.5,b.z*0.4+12);else if(rv.cam==='high')P=V3(b.x,40,b.z+22);
 else if(rv.cam==='player'){let q=null,bd=1e9;for(const p of players){if(p.out)continue;const d=hyp(p.pos.x-b.x,p.pos.z-b.z);if(d<bd){bd=d;q=p}}const a=q.g.rotation.y;P=V3(q.pos.x-Math.sin(a)*4,2.4,q.pos.z-Math.cos(a)*4);L=V3(q.pos.x+Math.sin(a)*6,1,q.pos.z+Math.cos(a)*6)}
 else{P=V3(clamp(b.x,-HW+20,HW-20),19,b.z*0.35+42);L=V3(P.x,0,b.z*0.35-7)}
 if(rv.cam==='orbit')cam.position.copy(P);else cam.position.lerp(P,k);camLook.lerp(L,k);cam.lookAt(camLook)}
