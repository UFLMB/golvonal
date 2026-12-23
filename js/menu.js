// PITCH11 – Főmenü és élő háttérjelenetei
// Menü-hátterek: élő 3D jelenetek fülenként
let scn='home',scT=0,scP=[];
const bestOf=t=>act(teams[t]).filter(p=>p.role!=='GK').sort((a,b)=>b.st.ovr-a.st.ovr)[0];
function sceneSet(n){if(SO.on||SO.w>=0)soReset();scn=n;scT=0;scP=[];for(const p of players){p.g.visible=false;p.pose=null;p.vel.set(0,0,0);p.want.set(0,0,0);p.b.rotation.set(0,0,0);p.b.position.set(0,0,0)}bm.visible=true;bm.scale.setScalar(1);ball.owner=null;ball.vel.set(0,0,0);ball.w.set(0,0,0);
 const show=(p,x,z,ry)=>{p.g.visible=true;p.pos.set(x,0,z);p.g.rotation.y=ry;p.dir.set(Math.sin(ry),0,Math.cos(ry));scP.push(p);return p};
 if(n==='home'){show(bestOf(0),0,8,0);ball.pos.set(0.35,0.6,8.45)}
 else if(n==='play'){const L=[act(teams[0]),act(teams[1])];L.forEach((tm,t)=>tm.forEach((p,i)=>show(p,t?0.9:-0.9,-(HH+11)-i*1.3,0)));ball.pos.set(0,-5,0)}
 else if(n==='train'){const p=show(bestOf(0),HW-15,5,0.5);setPose(p,'crossed',1e9);ball.pos.set(HW-14.4,R,5.6);conesPut([...Array(5)].map((_,i)=>[HW-22+i*2.4,1]))}
 else if(n==='squad'){const p=show(bestOf(0),-7.4,-DZ,Math.PI/2);setPose(p,'crossed',1e9);ball.pos.set(0,-5,0)}
 else{show(bestOf(0),HW-24,6,Math.PI/2);const g=teams[1][0];show(g,HW-0.6,0,-Math.PI/2);ball.pos.set(HW-23.3,R,6)}}
function sceneTick(dt){scT+=dt;const T=scT;
 if(scn==='home'){const p=scP[0],ph=(T*1.3)%1,y=0.2+Math.sin(ph*Math.PI)*0.75;ball.pos.set(p.pos.x+0.3,y,p.pos.z+0.45);bm.rotation.x+=dt*8;const k=Math.max(0,1-ph*6)+Math.max(0,(ph-0.86)*6);p.legs[1].rotation.x=-0.9*Math.min(1,k);p.knees&&(p.knees[1].rotation.x=0.4*Math.min(1,k));p.legs[0].rotation.x=0.05;p.arms[0].rotation.z=-0.35;p.arms[1].rotation.z=0.35}
 else if(scn==='play'){for(const p of scP){p.ph+=dt*0.8;p.b.position.y=Math.abs(Math.sin(p.ph*2+p.i))*0.03}}
 else if(scn==='settings'){const p=scP[0],c=T%3.4;if(c<dt*1.5){ball.owner=null;ball.pos.set(HW-23.3,R,6);ball.vel.set(0,0,0);ball.w.set(0,0,0);p.pos.set(HW-24.2,0,6.1)}
  if(c>0.9&&c-dt<=0.9){const tz=(Math.random()<0.5?-1:1)*(GW-0.7),w=[0,(Math.sign(tz)||1)*38,-6],v=aimShot({x:ball.pos.x,y:R,z:ball.pos.z},HW,tz,rnd(0.6,1.8),24,w);ball.vel.set(v[0],v[1],v[2]);ball.w.set(...w);p.kickT=p.kD=0.5;p.kK='curl'}
  if(c>0.4&&c<0.9)p.pos.x+=dt*0.9;physics(dt);if(p.kickT>0){p.kickT-=dt;const t=1-p.kickT/0.3;p.legs[1].rotation.x=t<0.35?0.6-t/0.35*2:-1.4+(t-0.35)/0.65*1.4}}}
function sceneCam(){const T=scT,P=scP[0];if(!P)return;
 if(scn==='home'){const a=0.5+Math.sin(T*0.25)*0.5,c=V3(P.pos.x+Math.sin(a)*3.4,1.45+Math.sin(T*0.3)*0.15,P.pos.z+Math.cos(a)*3.4);cam.position.copy(c);const r=V3(Math.cos(a),0,-Math.sin(a));cam.lookAt(P.pos.x-r.x*1.25,1.15,P.pos.z-r.z*1.25)}
 else if(scn==='play'){cam.position.set(0.3+Math.sin(T*0.2)*0.3,1.6,-(HH+7.4)-T*0.15%3);cam.lookAt(-1.6,1.4,-(HH+13))}
 else if(scn==='train'){const a=T*0.12;cam.position.set(HW-11.5+Math.sin(a)*0.8,1.7,11.2);cam.lookAt(HW-18.5,1.9,-4)}
 else if(scn==='squad'){cam.position.set(-3.7,1.55,-DZ+0.9+Math.sin(T*0.25)*0.4);cam.lookAt(-7.4,1.25,-DZ+1.5)}
 else{cam.position.set(HW-29+Math.sin(T*0.2),2.2,6+4+Math.cos(T*0.2));cam.lookAt(HW-16,1.2,1)}}
// Főmenü (FC-stílusú, saját dizájn)
function crestURL(c){const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d'),a=hex(c.c),b2=hex(c.sh===c.c?c.num:c.sh),h=[...c.n].reduce((x,y)=>x+y.charCodeAt(0),0)%4;g.scale(0.5,0.5);
 g.beginPath();g.moveTo(40,20);g.lineTo(216,20);g.lineTo(216,120);g.quadraticCurveTo(216,200,128,240);g.quadraticCurveTo(40,200,40,120);g.closePath();g.save();g.clip();g.fillStyle=a;g.fillRect(0,0,256,256);g.fillStyle=b2;
 if(h===0)for(let x=56;x<216;x+=48)g.fillRect(x,0,24,256);else if(h===1)g.fillRect(128,0,128,256);else if(h===2){g.beginPath();g.moveTo(40,60);g.lineTo(90,20);g.lineTo(216,170);g.lineTo(170,215);g.closePath();g.fill()}else g.fillRect(0,96,256,40);
 g.restore();g.beginPath();g.moveTo(40,20);g.lineTo(216,20);g.lineTo(216,120);g.quadraticCurveTo(216,200,128,240);g.quadraticCurveTo(40,200,40,120);g.closePath();g.lineWidth=10;g.strokeStyle=hex(c.num);g.stroke();g.fillStyle=hex(c.num);g.strokeStyle=a;g.lineWidth=6;g.font='bold 62px system-ui';g.textAlign='center';g.textBaseline='middle';g.strokeText(c.s,128,118);g.fillText(c.s,128,118);return cv.toDataURL()}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function cardHTML(p,c){const s=p.st,gk=p.role==='GK',S=gk?[['DIV',s.gk],['REF',s.gk],['HAN',s.gk],['KIC',s.pas],['SPD',s.pac],['POS',s.gk]]:[['PAC',s.pac],['SHO',s.sho],['PAS',s.pas],['DRI',s.dri??Math.round((s.pac+s.pas)/2)],['DEF',s.def],['PHY',s.phy??70]];
 return`<div class="card"><b class="r">${s.ovr}</b><span class="ps">${esc(typeof p.pos==='string'?p.pos:p.role)}</span><img src="${crestURL(c)}" alt=""><div class="n">${esc(p.name)}</div><div class="st">${S.map(([k,v])=>`<span><b>${v}</b> ${k}</span>`).join('')}</div></div>`}
function koUpd(){for(const[k,id]of[['h','sh'],['a','sa']]){const c=CLUBS[+$(id).value];if(!c)continue;$('k'+k+'c').src=crestURL(c);$('k'+k+'n').textContent=c.n;$('k'+k+'o').textContent='OVR '+c.ovr;$('k'+k).style.setProperty('--tc',hex(c.c))}
 let best=null,bc=null;for(const c of CLUBS)for(const p of(c.roster||[]))if(!best||p.st.ovr>best.st.ovr){best=p;bc=c}$('featCard').innerHTML=best?cardHTML(best,bc):''}
function spinUI(){document.querySelectorAll('.spin').forEach(el=>{const sel=$(el.dataset.for),lab=el.querySelector('span'),upd=()=>lab.textContent=sel.options[sel.selectedIndex]?.text||'';
 if(!el.dataset.b){el.dataset.b=1;el.querySelectorAll('button').forEach(b=>b.onclick=()=>{const n=sel.options.length;sel.selectedIndex=(sel.selectedIndex+ +b.dataset.d+n)%n;sel.dispatchEvent(new Event('change'));document.querySelectorAll('.spin').forEach(x=>x.dataset.for===el.dataset.for&&(x.querySelector('span').textContent=sel.options[sel.selectedIndex].text))})}upd()})}
function tab(t){document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));document.querySelectorAll('.fcm .tab').forEach(x=>x.classList.toggle('on',x.id==='t-'+t));if(t==='squad')renderSquad();if(t==='play')koUpd();if(t==='train')trMenu();if(t==='help')helpDraw();if(t==='comp')cpDraw();if(state==='menu'){groundSet(t==='train');sceneSet(t==='help'||t==='comp'?'home':t)}}
function renderSquad(){const c=CLUBS[+$('sh').value];$('sqGrid').innerHTML=teams[0].map((p,i)=>cardHTML(p,c).replace('class="card"',`class="card" data-i="${i}"`)).join('')}
function menuTeams(){let h=+$('sh').value,a=+$('sa').value;if(a===h){a=(h+1)%CLUBS.length;$('sa').value=a}buildTeams(h,a);koUpd();sceneSet(scn)}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)tab(b.dataset.t)};$('tKick').onclick=()=>tab('play');$('tSquad').onclick=()=>tab('squad');$('tSet').onclick=()=>tab('settings');
document.querySelectorAll('.arr button').forEach(b=>b.onclick=()=>{const sel=$(b.dataset.s),n=CLUBS.length;let v=(+sel.value+ +b.dataset.d+n)%n;const o=$(b.dataset.s==='sh'?'sa':'sh').value;if(String(v)===o)v=(v+ +b.dataset.d+n)%n;sel.value=v;menuTeams()});
$('sqGrid').onclick=e=>{const c=e.target.closest('.card');if(c){edIdx=+c.dataset.i;openEd()}};
function warm(dt){for(const p of players){if(p.out)continue;if(!(p.wt>0)){p.wt=rnd(2,5);p.wx=p.role==='GK'?-AD[p.team]*(HW-3):-AD[p.team]*rnd(4,40);p.wz=p.role==='GK'?rnd(-3,3):rnd(-28,28)}p.wt-=dt;steer(p,p.wx,p.wz,2.6);move(p,dt)}}
$('go').onclick=start;$('again').onclick=()=>{$('end').style.display='none';$('menu').style.display='flex';state='menu';if(COMP.on){COMP.on=false;tab('comp')}};let qS=0;$('pmq').onclick=()=>{if(!qS){qS=1;$('pmq').textContent='Leave? The match will not count.';setTimeout(()=>{qS=0;$('pmq').textContent='Quit match'},3000);return}qS=0;$('pmq').textContent='Quit match';$('pm').style.display='none';cine=null;cineQ.length=0;aft=null;showOff();soReset();ovlOff();$('menu').style.display='flex';state='menu';tab(COMP.on?'comp':'home');COMP.on=false};$('tComp').onclick=()=>tab('comp');
BOOT.warm=()=>{ren.compile(scene,cam);ren.render(scene,cam)};BOOT.tap=()=>{initAudio();if(AC&&AC.resume)AC.resume()};
