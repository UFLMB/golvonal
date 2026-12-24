// PITCH11 – Billentyűzet, joystick, gombok, meccsindítás
// Irányítás
const KM={KeyE:'b1',KeyK:'b1',Space:'b2',KeyR:'b3',KeyF:'b4',KeyC:'b6',KeyQ:'q'};
addEventListener('keydown',e=>{if(state==='menu'){if(e.code==='Escape')tab('home');return}if(state==='rview'){if(e.code==='Space'){rvPlay(!rv.play);e.preventDefault()}else if(e.code==='ArrowLeft')rv.i=Math.max(0,rv.i-30);else if(e.code==='ArrowRight')rv.i=Math.min(rv.buf.length-1,rv.i+30);else if(e.code==='Escape')closeRV();return}if(state==='cine'&&cine&&cine.shots[cine.i].noSkip){keys[e.code]=1;const GK={KeyI:'up',KeyK:'down',KeyJ:'left',KeyL:'right',KeyU:'tap',KeyO:'hold'}[e.code];if(GK&&celG)celG(GK);if(e.code==='Enter'||e.code==='Escape')endCine();return}if(e.code==='KeyM'){togSnd();return}if(e.code==='Escape'||e.code==='KeyP'){state==='paused'?resume():pauseGame();return}if(state==='cine'){endCine();return}if(state==='replay'){endReplay();return}if(state==='intro'){state='set';return}if(e.repeat)return;keys[e.code]=1;if(KM[e.code])edge[KM[e.code]]=1;if(e.code==='Space')e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=0;if(KM[e.code])edge[KM[e.code]+'up']=1});
addEventListener('pointerdown',()=>{if(state==='cine'){if(!(cine&&cine.shots[cine.i].noSkip))endCine()}else if(state==='replay')endReplay();else if(state==='intro')state='set'});
if(touch){$('jz').style.display='block';$('btns').style.display='block'}
// Lebegő joystick: ott jelenik meg, ahol a bal oldalon leteszed az ujjad
const jz=$('jz'),jy=$('joy'),kn=$('knob');let jid=null,jx0=0,jy0=0;
jz.addEventListener('pointerdown',e=>{if(jid!==null)return;jid=e.pointerId;jz.setPointerCapture(jid);const r=jz.getBoundingClientRect(),h=56;jx0=clamp(e.clientX,r.left+h+4,r.right-h);jy0=clamp(e.clientY,r.top+h,r.bottom-h-4);
 jy.style.left=jx0-r.left-h+'px';jy.style.top=jy0-r.top-h+'px';jy.style.bottom='auto';jz.classList.add('on');jm(e)});
jz.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});
const jend=e=>{if(e.pointerId!==jid)return;jid=null;joy.x=joy.y=0;kn.style.transform='';jy.style.left=jy.style.top=jy.style.bottom='';jz.classList.remove('on')};jz.addEventListener('pointerup',jend);jz.addEventListener('pointercancel',jend);
function jm(e){let dx=e.clientX-jx0,dy=e.clientY-jy0;const l=hyp(dx,dy),m=46;if(l>m){dx*=m/l;dy*=m/l}kn.style.transform=`translate(${dx}px,${dy}px)`;joy.x=dx/m;joy.y=-dy/m}
// Gombok: koppintás, nyomva tartás és húzás 4 irányba. A lenyomáskor nálunk lévő labda dönti el, támadó vagy védő gomb-e
for(const id of['b1','b2','b3','b5']){const el=$(id);let x0=0,y0=0,att=false,sw=false;
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);el.classList.add('on');btn[id]=1;edge[id+'t']=1;x0=e.clientX;y0=e.clientY;att=!!user&&ball.owner===user;sw=false;
  if(id==='b2'){edge.b2=1;shotK=''}if(id==='b1'){slideV=null;slideHold=!att}});
 el.addEventListener('pointermove',e=>{if(!btn[id])return;const dx=e.clientX-x0,dy=e.clientY-y0,l=hyp(dx,dy);
  if(id==='b1'&&!att){if(l>=24){sw=true;slideV={x:dx/l,z:dy/l}}else if(l<16)slideV=null;return} // húzásos váltás: élőben választ, középre visszahúzva mégse
  if(sw||l<24)return;sw=true;const d=Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):dy>0?'d':'u';
  if(id==='b2')shotK=d;else if(id==='b5'){if(att)tapQ.push(['skill',d]);else if(d==='l')jockOn=true}else if(att)tapQ.push([id==='b1'?'pass':'thr',d]);else if(id==='b3')tapQ.push([d==='u'?'rush':'second'])});
 const up=e=>{if(!btn[id])return;el.classList.remove('on');btn[id]=0;if(id==='b1'&&!att){if(e.type==='pointerup'){if(slideV)tapQ.push(['slide',slideV]);else if(!sw)tapQ.push(['switch'])}slideV=null;slideHold=false}if(id==='b2')edge.b2up=1;if(id==='b5')jockOn=false;
  if(!sw&&e.type==='pointerup'){if(att&&(id==='b1'||id==='b3'))tapQ.push([id==='b1'?'pass':'thr','']);else if(!att&&id==='b3')tapQ.push(['second'])}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)}
// Saját ikonok
const ICO={PASS:'<circle cx="6" cy="16" r="3"/><path d="M11 14l8-6M14 7.5l5 .5-1 5"/>',SHOOT:'<path d="M3 19V6h18v13"/><circle cx="12" cy="15" r="3"/><path d="M12 9V7"/>','T-PASS':'<path d="M3 12h17M15 7l5 5-5 5M8 5v3M8 16v3"/>',DASH:'<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>',
 SWITCH:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',SLIDE:'<path d="M3 20h18M5 7l10 8h4"/><circle cx="19.5" cy="8.5" r="2"/>','2ND DEF':'<circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M10 7l6 4M10 17l6-4"/><circle cx="19.5" cy="12" r="1.6"/>',TACKLE:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>'};
const LBL={att:{b1:'PASS',b2:'SHOOT',b3:'T-PASS',b5:'DASH'},def:{b1:'SWITCH',b2:'SLIDE',b3:'2ND DEF',b5:'TACKLE'}};
function btnLabels(m){if(btnLabels.m===m)return;btnLabels.m=m;$('btns').classList.toggle('def',m!=='att');for(const k in LBL[m]){const t=LBL[m][k];$(k).innerHTML=`<svg viewBox="0 0 24 24">${ICO[t]}</svg><span>${t}</span>`}}
btnLabels('att');

function start(){gripOff();plFree();chBegin();COMP.on=COMP.pend;COMP.pend=COMP.rec=false;COMP.title=null;GL=[];AS.f=AS.to=null;if(sqTmp){scene.remove(sqTmp.g);sqTmp=null}refsHome();soReset();groundSet(false);wxPick();utSet(2,true);TR=null;document.body.classList.remove('train');if(ballMode==='random')paintBall(rollBall());ST={pass:[0,0],tkl:[0,0],cor:[0,0],foul:[0,0],card:[0,0]};initAudio();if(AC&&AC.resume)AC.resume();formKey=$('sf').value;$('tb').style.display='flex';let h=+$('sh').value,a=+$('sa').value;if(a===h)a=(h+1)%CLUBS.length;D=DIFFS[+$('sd').value];MATCH=+$('sl').value;
 buildTeams(h,a);score=[0,0];shots=[0,0];poss=[0,0];scorers=[];clock=0;half=1;rec=[];tacReset();hud();$('menu').style.display='none';$('end').style.display='none';
 carKick();chKick();setUser(teams[0][9]);kickoff(0);applyQ($('sq').value);showOff();(COMP.car&&carLate||CHX&&CHX.m?f=>f():cineIntro)(()=>cineKick(0,()=>kickoff(0)));banner(`${kits[0].s} – ${kits[1].s}`,3);say(`Welcome to the SDG Stadium! ${kits[0].n} vs ${kits[1].n}. (Tap to skip.)`);
 if(touch)goFull()}
const togSnd=()=>{sndMute(!muted);$('snd').classList.toggle('off',muted)};$('snd').onclick=togSnd;$('pb').onclick=pauseGame;$('sbb').onclick=pauseGame;$('aub').onclick=()=>setAuto(!autoOn);addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&(state==='play'||state==='set'))setAuto(!autoOn)});$('cmb').onclick=()=>{if(plCamNext())return;zoomI=(zoomI+1)%ZOOM.length;try{localStorage.setItem('pitch11_cam',zoomI)}catch(e){}say(`Camera: ${['Close','Medium','Wide'][zoomI]}`)};$('res').onclick=resume;$('pmf').onchange=e=>{formKey=e.target.value;kits[0].form=formKey;applyForm(0,formKey);say(`New formation: ${FN[formKey]}.`)};
$('pm').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.o!=null){selOut=+b.dataset.o;renderPM()}else if(b.dataset.b!=null&&selOut!=null){doSub(0,selOut,+b.dataset.b);selOut=null;renderPM()}});
