// PITCH11 – Játékosszerkesztő és csapatimport
// Player Editor
let edIdx=9,edClub=0,edAway=1,LOOKS={};try{LOOKS=JSON.parse(localStorage.getItem('golvonal_looks')||'{}')}catch(e){}
const capOf=t=>act(teams[t]).find(p=>p.look&&p.look.cap)||act(teams[t])[6]||act(teams[t])[0];
function saveLooks(){try{localStorage.setItem('golvonal_looks',JSON.stringify(LOOKS))}catch(e){}}
for(const[id,k]of[['es','sk'],['ehs','hs'],['ehc','hc'],['ebp','bp'],['ebt','bt']])$(id).innerHTML=LN[k].map((t,i)=>`<option value="${i}">${t}</option>`).join('');
$('ecl').innerHTML='<option value="-1">None (interactive / random)</option>'+CELEBS.map((c,i)=>`<option value="${i}">${c.n}</option>`).join('');
const edP=()=>teams[0][edIdx];
function edShow(){bm.visible=false;const p=edP();players.forEach(q=>q.g.visible=q===p);p.pos.set(0,0,0);p.g.rotation.y=0.4}
function openEd(){edClub=+$('sh').value;edAway=+$('sa').value;if(edAway===edClub)edAway=(edClub+1)%CLUBS.length;formKey=$('sf').value;sqOff=true;if(edIdx>10)edIdx=9;buildTeams(edClub,edAway);
 $('menu').style.display='none';$('ed').style.display='flex';state='edit';$('ep').innerHTML=teams[0].map((p,i)=>`<option value="${i}">${p.num} ${esc(p.name)} (${p.role})</option>`).join('');$('ep').value=edIdx;edLoad()}
function edLoad(){const p=edP(),L=p.look;$('eclub').textContent=p.club?`Real club: ${p.club} · ${p.st.ovr}`:`${p.st.ovr}`;$('en').value=p.name;$('eh').value=L.h;$('eb').value=L.bd;$('es').value=L.sk;$('ehs').value=L.hs;$('ehc').value=L.hc;$('ebp').value=L.bp;$('ebt').value=L.bt;$('ec').checked=!!L.cap;$('ecl').value=L.cel??-1;$('ehv').textContent=L.h.toFixed(2)+' m';edShow()}
function store(i,p){(LOOKS[CLUBS[edClub].n]=LOOKS[CLUBS[edClub].n]||{})[i]={...p.look,nm:p.name};saveLooks()}
function rebuildP(old,L,nm){const t=old.team,i=teams[t].indexOf(old),p=makeP(t,old.role,old.base,old.st,nm||old.name,old.num,old.i,Math.random,L);p.name0=old.name0;p.club=old.club;p.pos.copy(old.pos);scene.remove(old.g);teams[t][i]=p;players[players.indexOf(old)]=p;if(user===old)setUser(p);if(ball.owner===old)ball.owner=p;if(setTaker===old)setTaker=p;return p}
function edApply(){const old=edP(),L={h:+$('eh').value,bd:+$('eb').value,sk:+$('es').value,hs:+$('ehs').value,hc:+$('ehc').value,bp:+$('ebp').value,bt:+$('ebt').value,cap:$('ec').checked,cel:+$('ecl').value},nm=$('en').value.trim()||old.name;
 if(L.cap)teams[0].forEach((q,i)=>{if(i!==edIdx&&q.look.cap){store(i,rebuildP(q,{...q.look,cap:false}))}});
 const np=rebuildP(old,L,nm);store(edIdx,np);$('ehv').textContent=L.h.toFixed(2)+' m';$('ep').options[edIdx].textContent=`${np.num} ${np.name} (${np.role})`;edShow()}
function edReset(){const p=edP();if(LOOKS[CLUBS[edClub].n])delete LOOKS[CLUBS[edClub].n][edIdx];saveLooks();const L=genLook(rng(edClub*131+edIdx*7+5),p.role);L.cap=edIdx===6;const np=rebuildP(p,L,p.name0);$('ep').options[edIdx].textContent=`${np.num} ${np.name} (${np.role})`;edLoad()}
function closeEd(){sqOff=false;bm.visible=true;$('ed').style.display='none';buildTeams(edClub,edAway);setUser(teams[0][9]);kickoff(0);state='menu';$('menu').style.display='flex';tab('home')}
$('edb').onclick=openEd;$('ex').onclick=closeEd;$('er').onclick=edReset;$('ep').onchange=e=>{edIdx=+e.target.value;edLoad()};
for(const id of['eh','eb','es','ehs','ehc','ebp','ebt','ec','ecl'])$(id).addEventListener('input',edApply);$('en').addEventListener('change',edApply);
// CSV import (licencelt csapat- és játékosadatok)
const BASE_CLUBS=CLUBS.slice();
function csvRows(t){const L=t.replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim());if(!L.length)return[];const d=(L[0].match(/;/g)||[]).length>(L[0].match(/,/g)||[]).length?';':',';
 const sp=l=>{const o=[];let c='',q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===d&&!q){o.push(c);c=''}else c+=ch}o.push(c);return o.map(x=>x.trim())};
 const h=sp(L[0]).map(x=>x.toLowerCase());return L.slice(1).map(l=>{const v=sp(l),o={};h.forEach((k,i)=>o[k]=v[i]??'');return o})}
const colv=v=>{v=(v||'').replace('#','');return/^[0-9a-f]{6}$/i.test(v)?parseInt(v,16):null},numv=(v,d)=>{const n=parseFloat(String(v??'').replace(',','.'));return isNaN(n)?d:n};
const optv=(v,list)=>{if(v===''||v==null)return;const n=parseInt(v);if(!isNaN(n))return clamp(n,0,list.length-1);const i=list.findIndex(x=>x.toLowerCase()===String(v).toLowerCase());return i<0?undefined:i};
function importCSV(text){const by=new Map();for(const r of csvRows(text)){if(!r.csapat)continue;if(!by.has(r.csapat))by.set(r.csapat,[]);by.get(r.csapat).push(r)}
 const out=[];let ci=0;for(const[n,rs]of by){const r0=rs[0],rr=rng(ci*977+13),pl=rs.map((r,i)=>{const P=(r.poszt||'').toUpperCase(),role=['GK','D','M','F'].includes(P)?P:(i<11?F[i][0]:'M'),o=numv(r.ovr,75),st=mkStats(rr,o,role);
   for(const[k,f]of[['tempo','pac'],['loves','sho'],['passz','pas'],['vedekezes','def'],['kapus','gk']])if(r[k])st[f]=clamp(Math.round(numv(r[k],st[f])),20,99);if(r.ovr)st.ovr=Math.round(o);
   const look={},h=numv(r.magassag,NaN),b=numv(r.testalkat,NaN);if(!isNaN(h))look.h=clamp(h>3?h/100:h,1.5,2.1);if(!isNaN(b))look.bd=clamp(b,0.8,1.25);
   for(const[k,f,l]of[['borszin','sk',LN.sk],['frizura','hs',LN.hs],['hajszin','hc',LN.hc],['szakall','bp',LN.bp],['cipo','bt',LN.bt]]){const v=optv(r[k],l);if(v!==undefined)look[f]=v}
   if(r.kapitany)look.cap=/^(1|igen|i|x|true)$/i.test(r.kapitany);const ce=CELEBS.findIndex(c=>c.n.toLowerCase()===String(r.golorom||'').toLowerCase());if(ce>=0)look.cel=ce;
   return{role,st,name:(r.nev||'Player').slice(0,14),num:parseInt(r.mezszam)||i+1,look}});
  const s11=pl.slice(0,11);while(s11.length<11){const i=s11.length;s11.push({role:F[i][0],st:mkStats(rr,75,F[i][0]),name:pick(SUR),num:NUMS[i],look:{}})}
  out.push({n:n.slice(0,24),s:(r0.rovid||n.slice(0,3)).toUpperCase().slice(0,3),c:colv(r0.szin)??0x1f5fd1,sh:colv(r0.nadrag)??0x111111,num:colv(r0.szam_szin)??0xffffff,ovr:Math.round(s11.reduce((a,p)=>a+p.st.ovr,0)/11),roster:s11,bench:pl.slice(11,18)});ci++}
 return out}
function applyClubs(list){CLUBS.length=0;CLUBS.push(...(list&&list.length>=2?list:BASE_CLUBS));$('sh').innerHTML=$('sa').innerHTML='';CLUBS.forEach((c,i)=>{const o=`<option value="${i}">${c.n} (${c.ovr})</option>`;$('sh').insertAdjacentHTML('beforeend',o);$('sa').insertAdjacentHTML('beforeend',o)});$('sa').value=1;buildTeams(0,1);setUser(teams[0][9]);kickoff(0);state='menu';koUpd()}
function loadCSV(t,src){try{const L=importCSV(t);if(L.length<2){$('csvs').textContent='The file needs at least 2 teams.';return}applyClubs(L);try{localStorage.setItem('pitch11_csv',t)}catch(e){}$('csvs').textContent=`Loaded (${src}): ${L.length} teams, ${L.reduce((a,c)=>a+c.roster.length+c.bench.length,0)} players.`}catch(e){$('csvs').textContent='Invalid CSV: '+e.message}}
$('csv').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(t=>loadCSV(t,f.name))};
$('csvr').onclick=()=>{try{localStorage.removeItem('pitch11_csv')}catch(e){}applyClubs(null);$('csvs').textContent='Default teams restored.'};
