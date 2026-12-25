// PITCH11 – Élő hangkeverő: a kiszámolt hangok (synth.js) megszólaltatása a pálya történései szerint
let AC=null,muted=false,MX=null;const SB={};
// Saját véletlen, hogy a hang sose szóljon bele a meccs menetébe
let sSeed=(Date.now()&0xffff)+7;const sr01=()=>{sSeed=(sSeed*1664525+1013904223)>>>0;return sSeed/4294967296},srr=(a,b)=>a+sr01()*(b-a);
const SS={lev:0,amb:0,T:0,ch:null,chT:6,chK:-1,quiet:[0,0],q:[],sh:[0,0],pv:0,plT:9,st:'',live:false,ls:-9};
function initAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const G=(v,to)=>{const g=AC.createGain();g.gain.value=v;g.connect(to);return g};
  const cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.knee.value=12;cp.ratio.value=5;cp.attack.value=0.004;cp.release.value=0.22;const out=G(muted?0:0.95,AC.destination);cp.connect(out);
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;lp.Q.value=0.3;lp.connect(cp);MX={out,cp,lp,amb:G(0,lp),crowd:G(1,cp),fx:G(1,cp),birds:G(0,cp)};synthRun()}catch(e){AC=null}}
function synthRun(k){const sr=24000,got=(n,d)=>{if(!AC)return;try{const b=AC.createBuffer(1,d.length,sr);b.copyToChannel?b.copyToChannel(d,0):b.getChannelData(0).set(d);SB[n]=b;if(n==='mur'){loopS('mur',MX.amb,-0.75,0,1);loopS('mur',MX.amb,0.75,5.1,0.985)}else if(n==='birds')loopS('birds',MX.birds,0,0,1)}catch(e){}};
 try{const u=URL.createObjectURL(new Blob([SYN.toString()+';SYN('+sr+',(n,o)=>postMessage([n,o],[o.buffer])'+(k?',"'+k+'"':'')+');postMessage(0)'],{type:'text/javascript'})),w=new Worker(u);w.onmessage=e=>{if(e.data)got(e.data[0],e.data[1]);else{w.terminate();URL.revokeObjectURL(u)}};w.onerror=()=>w.terminate()}catch(e){}}
function panTo(node,pan,to){if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);node.connect(p).connect(to)}else node.connect(to)}
function loopS(n,to,pan,off,rate){const s=AC.createBufferSource();s.buffer=SB[n];s.loop=true;s.playbackRate.value=rate;panTo(s,pan,to);s.start(0,off%SB[n].duration);return s}
// Egy hang: g erő, r sebesség, pan oldal, lp tompítás, at késés, d hossz, fi/fo be-/kiúsztatás
function snd(n,{g=1,r=1,pan=0,lp=0,at=0,d=0,fi=0,fo=0.12,off=0,loop=false,to}={}){if(!AC||!MX||muted||!SB[n]||AC.state!=='running')return null;const s=AC.createBufferSource(),v=AC.createGain(),t=AC.currentTime+at;s.buffer=SB[n];s.playbackRate.value=r;s.loop=loop;let h=s;if(lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=0.4;h.connect(f);h=f}h.connect(v);panTo(v,pan,to||MX.fx);
 v.gain.setValueAtTime(fi?0.0001:g,t);if(fi)v.gain.linearRampToValueAtTime(g,t+fi);if(d){v.gain.setValueAtTime(g,t+Math.max(fi,d-fo));v.gain.linearRampToValueAtTime(0.0001,t+d)}s.start(t,off);if(d)s.stop(t+d+0.02);return{s,v}}
// Két, egymástól eltérő réteg balra-jobbra: széles tömeghang
function wide(n,o){const g=o.g*0.72,p=o.pan||0;snd(n,{...o,g,pan:p-0.6,to:MX&&MX.crowd});snd(n,{...o,g:g*0.95,r:(o.r||1)*1.035,pan:p+0.6,at:(o.at||0)+0.045,to:MX&&MX.crowd})}
// Hol szól a képhez képest, és milyen messze van a kamerától
const _sv=new THREE.Vector3();function where(x,y,z){_sv.set(x,y,z);const d=_sv.distanceTo(cam.position);_sv.project(cam);return{pan:_sv.z<1?clamp(_sv.x*0.55,-0.7,0.7)||0:0,k:clamp(26/(d+12),0.45,1.25)||0.6}}
function crowd(l){SS.lev=l}
function whistle(n=1,len=0.35){const r=refs[0],w=r&&r.pos?where(r.pos.x,1.6,r.pos.z):{pan:0};for(let i=0;i<n;i++){const L=i===n-1&&n>1?len*1.9:len;snd('pea',{g:0.3,pan:w.pan,at:i*(len+0.17),d:L+0.09,fo:0.07,r:0.995+sr01()*0.01})}if(n>1&&!TR){wide('clap',{g:0.5,at:0.7,d:n>2?9:6,fi:1,fo:3,loop:true});if(n>2){const w=score[0]-score[1];if(w>0)wide('roar',{g:0.7,at:0.5});else if(w<0)wide('boo',{g:0.35,at:0.6})}}}
function thud(v){if(v<0.05)return;const w=where(ball.pos.x,ball.pos.y,ball.pos.z);snd('kick',{g:(0.22+0.75*v)*w.k,r:srr(0.93,1.05)*(1.12-0.2*v),lp:900+v*v*9000,pan:w.pan})}
function sndPost(v){const w=where(ball.pos.x,ball.pos.y,ball.pos.z);snd('post',{g:(0.25+0.75*v)*w.k,r:srr(0.97,1.03),pan:w.pan})}
const later=(t,f)=>SS.q.push([SS.T+t,f]);
// Pályaesemények -> tömeg. A 0. csapat a hazai: az ő szurkolóik vannak többen
function sndEv(ev,t){if(!AC||!MX||TR)return;const H=t===0,p=H?-0.15:0.35;
 if(ev==='goal'){const w=where(ball.pos.x,1,ball.pos.z);snd('net',{g:0.8*w.k,pan:w.pan});chStop(0.4);wide('roar',{g:H?1.25:0.62,pan:p,r:H?1:1.03});if(H)wide('roar',{g:0.55,at:1.1,r:0.93});else wide('ooh',{g:0.5,r:0.8,at:0.15});wide('clap',{g:H?0.6:0.3,at:1.6,d:7,fi:1.2,fo:3,loop:true,pan:p});SS.quiet[1-t]=22;SS.quiet[t]=0;SS.chT=99;later(5.5,()=>chGo(t,1))}
 else if(ev==='miss'){const k=SS.T-SS.ls<1.5?0.3:1;SS.ls=SS.T;wide('ooh',{g:(H?0.85:0.45)*k,r:srr(0.95,1.05),pan:p});if(k===1)wide('clap',{g:H?0.3:0.16,at:1,d:3.2,fi:0.5,fo:1.6,loop:true,pan:p})}
 else if(ev==='save'){SS.ls=SS.T;wide('ooh',{g:H?0.9:0.5,r:srr(0.98,1.08),pan:p});wide('clap',{g:H?0.3:0.45,at:0.7,d:3.8,fi:0.5,fo:1.8,loop:true,pan:-p})}
 else if(ev==='post'){SS.ls=SS.T;wide('ooh',{g:H?1.05:0.6,r:1.08,pan:p})}
 else if(ev==='foul')wide(H?'boo':'ooh',{g:H?0.55:0.22,r:H?1:0.92,pan:p,at:0.15});
 else if(ev==='win'&&H)wide('clap',{g:0.22,d:2.2,fi:0.3,fo:1.2,loop:true,pan:p})}
function shout(k){if(TR||SS.sh[k]>0||(state!=='play'&&state!=='set'))return;SS.sh[k]=srr(6,14);const c=coaches[k];if(!c)return;const w=where(c.pos.x,1.7,c.pos.z);snd('sh'+(sr01()*4|0),{g:0.24*w.k,r:(k?0.93:1.03)*srr(0.97,1.04),pan:w.pan})}
// Rigmusok: a szektor énekel, amíg a helyzet engedi
function chGo(t,g=0.8){if(!AC||SS.ch||!SS.live)return;let k=sr01()*3|0;if(k===SS.chK)k=(k+1)%3;const n='ch'+k;if(!SB[n]||muted){SS.chT=4;return}SS.chK=k;const a=(t?0.42:0.72)*g,p=t?0.45:-0.35,L=SB[n].duration,v=snd(n,{g:a,fi:2.2,loop:true,r:t?1.03:1,pan:p,to:MX.crowd}),v2=snd(n,{g:a*0.55,fi:3.5,loop:true,r:t?1.03:1,pan:p*-0.6,at:0.07,to:MX.crowd});if(!v)return;SS.ch={v:[v,v2],t,a,left:L*(2+(sr01()*3|0)),d:1}}
function chStop(f=2.5){const c=SS.ch;if(!c)return;SS.ch=null;SS.chT=srr(6,15);const t=AC.currentTime;for(const x of c.v)if(x){x.v.gain.cancelScheduledValues(t);x.v.gain.setTargetAtTime(0,t,f/3);x.s.stop(t+f*1.6)}}
let sAcc=0;
function soundTick(dt){if(!AC||!MX)return;
 const vy=ball.vel.y;if(SS.pv<-1.6&&vy>0.2&&ball.pos.y<0.6&&state==='play'){const w=where(ball.pos.x,0,ball.pos.z);snd('bounce',{g:Math.min(0.7,-SS.pv*0.06)*w.k,r:srr(0.95,1.08),pan:w.pan})}SS.pv=vy;
 SS.T+=dt;SS.sh[0]-=dt;SS.sh[1]-=dt;SS.quiet[0]-=dt;SS.quiet[1]-=dt;for(let i=SS.q.length;i--;)if(SS.q[i][0]<=SS.T)SS.q.splice(i,1)[0][1]();
 if((sAcc+=dt)<0.12)return;const h=sAcc;sAcc=0;const now=AC.currentTime,off=state==='menu'||state==='edit'||state==='paused'||state==='rview'||state==='trend',live=!off&&!TR;
 if(SS.live&&!live){chStop(0.5);SS.q.length=0;SS.chT=5}SS.live=live;
 // Nyomás: a labda közeledtével a moraj megemelkedik és kivilágosodik
 const ten=state==='play'?clamp((Math.abs(ball.pos.x)-18)/(HW-18),0,1):0,l=live?clamp(0.3+SS.lev*1.1+ten*0.3+exc[0]*0.35+exc[1]*0.15,0.2,1.15):0;SS.amb+=(l-SS.amb)*Math.min(1,h*(live?l>SS.amb?2.2:0.8:7));if(!live&&SS.amb<0.01)SS.amb=0;
 MX.amb.gain.setTargetAtTime(SS.amb*0.62,now,0.15);MX.lp.frequency.setTargetAtTime(1500+SS.amb*3600,now,0.2);MX.birds.gain.setTargetAtTime(TR&&!off?0.8:0,now,0.6);MX.crowd.gain.setTargetAtTime(off?0:state==='replay'?0.7:1,now,off?0.12:0.3);
 if(!live)return;
 if(SS.ch){const c=SS.ch;c.left-=h;const d=ten>0.55||ball.shot?0.45:1;if(d!==c.d){c.d=d;c.v.forEach((x,i)=>x&&x.v.gain.setTargetAtTime(c.a*d*(i?0.55:1),now,0.7))}if(c.left<=0||SS.quiet[c.t]>0)chStop()}
 else if((SS.chT-=h)<=0){const b=score[0]-score[1],ph=clamp(0.7+b*0.12,0.35,0.92);let t=sr01()<ph?0:1;if(SS.quiet[t]>0)t=1-t;if(SS.quiet[t]>0||ten>0.5)SS.chT=3;else chGo(t,clock>78?1:0.8)}
 // A játékosok is szólnak egymáshoz
 if(state==='play'&&(SS.plT-=h)<=0){SS.plT=srr(5,13);const o=ball.owner,L=o&&players.filter(p=>p.team===o.team&&p!==o&&!p.out&&hyp(p.pos.x-o.pos.x,p.pos.z-o.pos.z)<22),p=L&&L[sr01()*L.length|0];if(p){const w=where(p.pos.x,1.7,p.pos.z);snd('sh'+(sr01()<0.6?3:0),{g:0.13*w.k,r:srr(1,1.14),pan:w.pan})}}}
function sndMute(m){muted=m;if(AC&&MX)MX.out.gain.setTargetAtTime(m?0:0.95,AC.currentTime,0.05);if(m&&SS.ch)chStop(0.1)}
// Háttérbe tett alkalmazásnál elhallgat
document.addEventListener('visibilitychange',()=>{if(!AC)return;try{document.hidden?AC.suspend():AC.resume()}catch(e){}});
