// PITCH11 – Osztályzatok, gólpasszok, rezgés; bajnokság és kupa (mentéssel), sorozatmenü
// ---- Rezgés (Androidon; iPhone-on a böngésző nem engedi) ----
let vibOn=true;try{vibOn=localStorage.getItem('pitch11_vib')!=='off'}catch(e){}
const buzz=(...a)=>{if(vibOn&&!autoOn&&navigator.vibrate)try{navigator.vibrate(a)}catch(e){}};
// ---- Gólpassz és osztályzat ----
const AS={f:null,to:null};let GL=[];
const asPass=(p,m)=>{AS.f=p;AS.to=m},asTouch=p=>{if(AS.f&&(p===AS.f||p.team!==AS.f.team))AS.f=AS.to=null;else if(AS.f)AS.to=p};
function glAdd(t,sc,og){if(!og)pzHit(t,'g');const a=!og&&AS.f&&AS.f!==sc&&AS.f.team===t&&AS.to===sc?AS.f:null;if(a)a.ast=(a.ast||0)+1;pzClip(og?'Own goal':sc.name,9,'GOAL');GL.push({t,n:og?'':sc.name,a:a?a.name:'',m:Math.max(1,minute())});AS.f=AS.to=null;return a}
function rating(p){if(PM&&PM.p===p)return plRt(COMP.rec);const w=wnr(),t=p.team,c=score[1-t],h=[...p.name].reduce((a,q)=>a+q.charCodeAt(0)*7,0)%10/20,bk=p.role==='GK'||p.role==='D',late=p.in0?clamp((Math.max(90,clock)-p.in0)/90,0.15,1):1;
 let v=6.1+h+(p.goals||0)*1.1+(p.ast||0)*0.7+Math.min(1.2,(p.tkl||0)*0.16)+Math.min(0.8,(p.ps||0)*0.035)+(p.sv||0)*0.32+(w===t?0.35:w===1-t?-0.25:0)-(p.yc?0.4:0)-(p.out?1.6:0);if(bk)v+=(c?-0.22*c:p.role==='GK'?0.7:0.5)*late;return Math.round(clamp(v,3,10)*10)/10}
const rtC=v=>v>=8?'a':v>=7?'b':v>=6?'c':'d';
function ratingsHtml(t){return[...teams[t]].map(p=>[p,rating(p)]).sort((a,b)=>b[1]-a[1]).map(([p,v])=>`<div><u class="${rtC(v)}">${v.toFixed(1)}</u><span>${esc(p.name)}</span><em>${'⚽'.repeat(Math.min(4,p.goals||0))}${(p.ast||0)?'🅰':''}${p.out?'🟥':p.yc?'🟨':''}</em></div>`).join('')}
// ---- Sorozat adatai ----
const CPK='pitch11_comp',RND=n=>({16:'ROUND OF 16',8:'QUARTER-FINAL',4:'SEMI-FINAL',2:'FINAL'}[n]||'ROUND');
let CP={cur:null,hon:[]};try{const q=JSON.parse(localStorage.getItem(CPK)||'null');if(q&&Array.isArray(q.hon))CP=q}catch(e){}
const cpSave=car=>{try{let cur=CP.cur;if(car||COMP.car)cur=(JSON.parse(localStorage.getItem(CPK)||'null')||{}).cur||null;localStorage.setItem(CPK,JSON.stringify({cur,hon:CP.hon}))}catch(e){}},cpI=n=>CLUBS.findIndex(c=>c.n===n),cpC=n=>CLUBS[cpI(n)]||TUM[n];
const COMP={pend:false,on:false,title:null,sel:'',view:'next'};
const shufA=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
function cpNew(kind,rounds){const me=CLUBS[+$('sh').value].n,O=shufA(CLUBS.filter(c=>c.n!==me)),N=kind==='cup'?(CLUBS.length>=16?16:CLUBS.length>=8?8:CLUBS.length>=4?4:2):Math.min(8,CLUBS.length&~1);
 const T=shufA([me,...O.slice(0,N-1).map(c=>c.n)]),fx=[];
 if(kind==='cup'){const r=[];for(let i=0;i<N;i+=2)r.push([T[i],T[i+1],null]);fx.push(r)}
 else{const a=[...T];for(let r=0;r<N-1;r++){fx.push([...Array(N/2)].map((_,i)=>r&1?[a[N-1-i],a[i],null]:[a[i],a[N-1-i],null]));a.splice(1,0,a.pop())}if(rounds===2)fx.push(...fx.map(r=>r.map(([h,b])=>[b,h,null])))}
 CP.cur={k:kind,me,T,fx,r:0,g:{},a:{},rt:{},n:1+CP.hon.length};COMP.view='next';cpSave()}
const cpMine=()=>{const c=CP.cur;return c&&c.r<c.fx.length?c.fx[c.r].find(f=>!f[2]&&(f[0]===c.me||f[1]===c.me)):null};
const cpWin=f=>f[3]&&!f[2].p?f[2].s[0]+f[3][0]>f[2].s[1]+f[3][1]?f[0]:f[1]:f[2].p?f[2].p[0]>f[2].p[1]?f[0]:f[1]:f[2].s[0]>f[2].s[1]?f[0]:f[2].s[0]<f[2].s[1]?f[1]:null;
// 0 = tart, 1 = megnyerte, 2 = vége nélküle
function cpState(){const c=CP.cur;if(!c)return 0;if(c.rd)return c.win?c.win===c.me?1:2:0;if(c.k==='lg')return c.r<c.fx.length?0:cpTable()[0].n===c.me?1:2;const L=c.fx[c.fx.length-1];if(L.length===1&&L[0][2])return cpWin(L[0])===c.me?1:2;return cpMine()?0:c.fx.some(r=>r.some(f=>f[2]&&(f[0]===c.me||f[1]===c.me)&&cpWin(f)!==c.me))?2:0}
const cpTable=(upTo=1e9)=>cpTab(CP.cur.T,CP.cur.fx.slice(0,CP.cur.rd?Math.min(upTo,CP.cur.nl):upTo));
function cpTab(T,fx){const M={};T.forEach(n=>M[n]={n,p:0,w:0,d:0,l:0,f:0,a:0,pt:0,fm:[]});fx.forEach(r=>r.forEach(([h,b,q])=>{if(!q)return;const[x,y]=q.s;for(const[n,i,j]of[[h,x,y],[b,y,x]]){const m=M[n];m.p++;m.f+=i;m.a+=j;if(i>j){m.w++;m.pt+=3;m.fm.push('w')}else if(i<j){m.l++;m.fm.push('l')}else{m.d++;m.pt++;m.fm.push('d')}}}));return Object.values(M).sort((x,y)=>y.pt-x.pt||(y.f-y.a)-(x.f-x.a)||y.f-x.f||(x.n<y.n?-1:1))}
// Keret neve és poszt szerint (névsor nélküli csapatnál ugyanazok a nevek, mint a pályán)
function squadOf(c){if(c.roster)return c.roster;const r=rng(cpI(c.n)*977+13);return F.map(([role])=>{const st=mkStats(r,c.ovr,role);return{role,st,name:SUR[Math.floor(r()*SUR.length)]}})}
const pois=l=>{const L=Math.exp(-l);let k=0,p=1;do{k++;p*=Math.random()}while(p>L);return k-1};
// Lejátszatlan meccs eredménye: erőviszony, hazai pálya, forma; a gólokhoz név és perc is jár
function simMatch(h,b,ko,ag){const A=cpC(h),B=cpC(b);if(!A||!B)return{s:[A?3:0,B?3:0],p:!A===!B&&ko?[4,3]:null,g:[]};
 const T=CP.cur.k==='lg'?cpTable():[],form=n=>{const m=T.find(q=>q.n===n);return m?m.fm.slice(-3).reduce((s,v)=>s+(v==='w'?0.04:v==='l'?-0.04:0),0):0},d=(A.ovr-B.ovr)*0.095+(form(h)-form(b))+(CP.cur.k==='lg'||CP.cur.k==='cl'&&CP.cur.rd[CP.cur.r]?.n!=='FINAL'?0.13:0),s=[pois(1.32*Math.exp(d)),pois(1.32*Math.exp(-d))],q={s,p:null,g:[]};
 const tie=()=>s[0]+(ag?ag[0]:0)===s[1]+(ag?ag[1]:0);if(ko&&tie()){s[0]+=pois(0.35*Math.exp(d));s[1]+=pois(0.35*Math.exp(-d));q.et=1;if(tie())do q.p=[2+Math.floor(Math.random()*4),2+Math.floor(Math.random()*4)];while(q.p[0]===q.p[1])}
 [A,B].forEach((c,t)=>{const S=squadOf(c),wt=p=>p.role==='GK'?0:Math.pow(Math.max(20,p.st.sho)/80,3)*({F:3.2,M:1.3,D:0.4}[p.role]||1),wa=p=>p.role==='GK'?0.05:Math.pow(p.st.pas/80,3)*({F:1.4,M:2,D:0.9}[p.role]||1),one=w=>{let r=Math.random()*S.reduce((a,p)=>a+w(p),0);for(const p of S)if((r-=w(p))<0)return p.name;return S[S.length-1].name};
  const R=S.map(()=>6.1+Math.random()*0.9+(s[t]>s[1-t]?0.35:s[t]<s[1-t]?-0.25:0));for(let i=0;i<s[t];i++){const n=one(wt),as=Math.random()<0.72?one(wa):'';q.g.push({t,n,a:as===n?'':as,m:1+Math.floor(Math.random()*(q.et&&i===s[t]-1?119:90))});R[S.findIndex(p=>p.name===n)]+=1.1;if(as&&as!==n)R[S.findIndex(p=>p.name===as)]+=0.7}
  (q.R=q.R||[])[t]={};S.forEach((p,i)=>{const v=Math.round(clamp(R[i]+(p.role==='GK'||p.role==='D'?(s[1-t]?-0.2*s[1-t]:0.5):0),3,10)*10)/10;q.R[t][p.name]=v;cpRate(c.n,p.name,v)})});
 q.g.sort((x,y)=>x.m-y.m);return q}
function cpRate(c,n,v){const R=CP.cur.rt,k=c+'|'+n,e=R[k]||(R[k]=[0,0]);e[0]=Math.round((e[0]+v)*10)/10;e[1]++}
function cpBook(f,q){delete q.R;f[2]=q;const c=CP.cur;for(const g of q.g){if(!g.n)continue;const k=f[g.t]+'|'+g.n;c.g[k]=(c.g[k]||0)+1;if(g.a){const j=f[g.t]+'|'+g.a;c.a[j]=(c.a[j]||0)+1}}}
// A saját meccs beírása, a forduló többi meccsének lejátszása, továbbjutás
function cpRound(q){if(CP.cur.rd)return tuRound(q);const c=CP.cur,f=cpMine(),R=c.fx[c.r],ko=c.k==='cup';if(f)cpBook(f,q);for(const g of R)if(!g[2])cpBook(g,simMatch(g[0],g[1],ko));
 if(ko&&R.length>1){const w=R.map(cpWin),n=[];for(let i=0;i<w.length;i+=2)n.push([w[i],w[i+1],null]);c.fx.push(n)}c.r++;
 const s=cpState();if(s===2&&ko)while(c.fx[c.r]){const r=c.fx[c.r];for(const g of r)cpBook(g,simMatch(g[0],g[1],true));if(r.length>1){const w=r.map(cpWin),n=[];for(let i=0;i<w.length;i+=2)n.push([w[i],w[i+1],null]);c.fx.push(n)}c.r++}
 if(s&&!c.done){c.done=s;if(s===1&&!COMP.car)CP.hon.push({k:c.k,c:c.me,n:c.n,r:c.fx.length})}if(!COMP.car)cpSave()}
const cpName=()=>{const c=CP.cur;return c.rd?tuName():c.nm&&c.k==='lg'?`${c.nm} · Matchday ${c.r+1}/${c.fx.length}`:c.k==='cup'?(c.nm?'Cup · ':'PITCH11 Cup · ')+RND(c.fx[c.r].length*2).toLowerCase().replace(/^./,x=>x.toUpperCase()):`PITCH11 League · Matchday ${c.r+1}/${c.fx.length}`};
const compName=()=>COMP.on&&CP.cur&&CP.cur.fx[CP.cur.r]?cpName():'Friendly',drawNow=()=>CHX?'end':COMP.on?CP.cur.k==='cup'||tuKo(CP.cur)&&CP.cur.rd[CP.cur.r].l!==1?'et':'end':drawMode;
function compPlay(){const f=cpMine();if(!f)return;if(CP.cur.rd)tuWorld(true);const o=f[0]===CP.cur.me?f[1]:f[0],a=cpI(CP.cur.me),b=cpI(o);if(a<0||b<0)return;$('sh').value=a;$('sa').value=b;COMP.pend=true;ldMatch(CP.cur.rd?tuLab(CP.cur,CP.cur.r):CP.cur.n||'')}
// Lefújáskor: eredmény a sorozatba; ha ezzel eldőlt a kupa vagy a bajnokság, jön a serlegátadó
function compRecord(){svDrop();COMP.title=null;if(!COMP.on||COMP.rec)return;COMP.rec=true;const c=CP.cur,f=cpMine();if(!f)return;const me=f[0]===c.me?0:1,o=v=>me?[v[1],v[0]]:[...v],fin=(c.k==='cup'||tuKo(c))&&c.fx[c.r].length===1;
 for(const t of[0,1])for(const p of teams[t])cpRate(f[t===0?me:1-me],p.name,rating(p));
 const q={s:o(score),p:SO.w>=0?o([soG(0),soG(1)]):null,et:half>2?1:0,g:GL.map(g=>({t:me?1-g.t:g.t,n:g.n,a:g.a,m:g.m}))};cpRound(q);if(COMP.car)carRecord(f,q,me);
 if(fin)COMP.title={k:c.k,w:wnr()};else if(c.k==='lg'&&cpState()===1)COMP.title={k:'lg',w:0};COMP.view=c.k==='cup'||c.rd?'next':'res'}
// ---- Felület ----
const cpImg=(n,s=26)=>{const c=cpC(n);if(!c)return'';const m=cpImg.m||(cpImg.m={});return`<img width="${s}" height="${s}" alt="" src="${c.cr?ocCrest(c).u:m[n+c.c]||(m[n+c.c]=crestURL(c))}">`},cpS=n=>esc((cpC(n)||{s:'—'}).s);
const cpRes=q=>q?`${q.s[0]}–${q.s[1]}${q.p?`<small>(${q.p[0]}–${q.p[1]}p)</small>`:q.et?'<small>aet</small>':''}`:'v';
const cpTop=(M,fmt,n=9,min=0)=>Object.entries(M).filter(e=>!min||e[1][1]>=min).map(([k,v])=>[k.split('|'),typeof v==='number'?v:v[0]/v[1]]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([[c,p],v],i)=>`<div class="${c===CP.cur.me?'me':''}"><i>${i+1}</i>${cpImg(c,20)}<span>${esc(p)}</span><b>${fmt(v)}</b></div>`).join('')||'<p>No matches played yet.</p>';
const cpRow=f=>`<div class="fx ${f[0]===CP.cur.me||f[1]===CP.cur.me?'me':''}" title="${f[2]?esc(f[2].g.map(g=>`${g.n||'OG'} ${g.m}'`).join(', ')):''}"><span>${esc(f[0])}</span>${cpImg(f[0],20)}<b>${cpRes(f[2])}</b>${cpImg(f[1],20)}<span>${esc(f[1])}</span></div>`;
function cpDraw(){const E=$('cpB'),c=CP.cur;if(!E)return;tuSync();$('chT').innerHTML=!chV&&(c?c.rd:tuPg)?'':chBarH();if(chV){E.innerHTML=chPage();return}if(c&&c.T.some(n=>!cpC(n))){E.innerHTML='<p>Your teams have changed since this competition began.</p><button class="cta2" data-a="drop">START A NEW ONE</button>';return}
 if(c&&c.rd){tuDraw(E);return}if(!c&&tuPg){E.innerHTML=tuSetup();return}
 if(!c){const m=CLUBS[+$('sh').value],hon=CP.hon,n=k=>hon.filter(h=>h.k===k).length;E.innerHTML=`<div class="tuR">${Object.keys(TUR).map(tuTile).join('')}</div><div class="cpn"><div class="cpm"><small>YOUR CLUB</small><div><button data-a="prev" aria-label="Previous">◀</button>${cpImg(m.n,74)}<button data-a="nextc" aria-label="Next">▶</button></div><h3>${esc(m.n)}</h3><em>OVR ${m.ovr}</em></div>
  <button class="tile" data-a="cup"><small>KNOCKOUT</small><h2>PITCH11 CUP</h2><p>${CLUBS.length>=16?16:8} clubs · extra time and penalties</p></button><button class="tile" data-a="lg1"><small>LEAGUE</small><h2>SHORT SEASON</h2><p>8 clubs · 7 matchdays</p></button><button class="tile" data-a="lg2"><small>LEAGUE</small><h2>FULL SEASON</h2><p>8 clubs · 14 matchdays</p></button></div>
  <p class="cph">🏆 TROPHY CABINET &nbsp; Cups <b>${n('cup')}</b> &nbsp; League titles <b>${n('lg')}</b> &nbsp; Major titles <b>${n('cl')+n('wc')+n('eu')}</b>${hon.length?' &nbsp;·&nbsp; '+hon.slice(-3).map(h=>`${TUR[h.k]?TUR[h.k].n:h.k==='cup'?'Cup':'League'}: ${esc(h.c)}`).join(' · '):' &nbsp;·&nbsp; Empty. For now.'}</p>`;return}
 const s=cpState(),f=cpMine(),lg=c.k==='lg',V=COMP.view,champ=s?lg?cpTable()[0].n:cpWin(c.fx[c.fx.length-1][0]):'';
 const card=s?`<div class="cpx ${s===1?'win':''}"><small>${lg?'LEAGUE CHAMPIONS':'CUP WINNERS'}</small>${cpImg(champ,64)}<h3>${esc(champ)}</h3><p>${s===1?'You did it! The trophy is yours.':lg?`You finished ${cpTable().findIndex(q=>q.n===c.me)+1}. of ${c.T.length}.`:'You were knocked out. There is always next year.'}</p><button class="cta" data-a="drop">NEW COMPETITION</button></div>`
  :`<div class="cpx"><small>${esc(cpName()).toUpperCase()}</small><div class="cpv"><div>${cpImg(f[0],52)}<b>${esc(f[0])}</b><em>${cpC(f[0]).ovr}</em></div><i>VS</i><div>${cpImg(f[1],52)}<b>${esc(f[1])}</b><em>${cpC(f[1]).ovr}</em></div></div><button class="cta" data-a="play">PLAY MATCH</button><div class="cpb"><button class="cta2" data-a="sim">SIMULATE</button><button class="cta2" data-a="quit">ABANDON</button></div></div>`;
 const tabs=[['next',lg?'TABLE':'BRACKET'],['res',lg?'FIXTURES':'RESULTS'],['sc','SCORERS'],['rt','RATINGS']].map(([k,l])=>`<button data-v="${k}" class="${V===k?'on':''}">${l}</button>`).join('');let B='';
 if(V==='sc')B=`<div class="cl2"><div class="ls"><h4>GOALS</h4>${cpTop(c.g,v=>v)}</div><div class="ls"><h4>ASSISTS</h4>${cpTop(c.a,v=>v)}</div></div>`;
 else if(V==='rt')B=`<div class="cl2"><div class="ls"><h4>BEST PLAYERS</h4>${cpTop(c.rt,v=>`<u class="${rtC(v)}">${v.toFixed(2)}</u>`,9,Math.max(1,Math.ceil(c.r/2)))}</div><div class="ls"><h4>YOUR TEAM</h4>${cpTop(Object.fromEntries(Object.entries(c.rt).filter(([k])=>k.startsWith(c.me+'|'))),v=>`<u class="${rtC(v)}">${v.toFixed(2)}</u>`,9)}</div></div>`;
 else if(V==='res'){const L=c.fx.map((r,i)=>[r,i]),k=c.r>=c.fx.length?c.fx.length-1:c.r,show=lg?[k-1,k,k+1].filter(i=>c.fx[i]).slice(0,2):L.map(q=>q[1]).reverse();B=`<div class="cl2 fxs">${show.map(i=>`<div class="ls"><h4>${lg?'MATCHDAY '+(i+1):RND(c.fx[i].length*2)}</h4>${c.fx[i].map(cpRow).join('')}</div>`).join('')}</div>`}
 else if(lg){const T=cpTable(),P=c.r>1?cpTable(c.r-1).map(q=>q.n):null;B=`<table class="ct"><tr><th></th><th></th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>PTS</th><th>FORM</th></tr>${T.map((q,i)=>{const o=P?P.indexOf(q.n)-i:0;return`<tr class="${q.n===c.me?'me':''}"><td>${i+1}<s class="${o>0?'up':o<0?'dn':''}">${o>0?'▲':o<0?'▼':''}</s></td><td>${cpImg(q.n,22)}${esc(q.n)}</td><td>${q.p}</td><td>${q.w}</td><td>${q.d}</td><td>${q.l}</td><td>${q.f}</td><td>${q.a}</td><td>${q.f-q.a>0?'+':''}${q.f-q.a}</td><td><b>${q.pt}</b></td><td>${q.fm.slice(-5).map(v=>`<q class="${v}"></q>`).join('')}</td></tr>`}).join('')}</table>`}
 else{const N=c.T.length,cols=[];for(let n=N/2,i=0;n>=1;n/=2,i++)cols.push(`<div class="bc"><h4>${n===8?'LAST 16':n===4?'QUARTERS':n===2?'SEMIS':'FINAL'}</h4>${[...Array(n)].map((_,j)=>{const g=c.fx[i]&&c.fx[i][j],w=g&&g[2]?cpWin(g):null;return`<div class="bt">${[0,1].map(t=>{const x=g&&g[t];return`<div class="${x===c.me?'me ':''}${w&&w!==x?'out':''}">${x?cpImg(x,16)+cpS(x):'<span>·</span>'}<b>${g&&g[2]?g[2].s[t]+(g[2].p?`<small>${g[2].p[t]}</small>`:''):''}</b></div>`}).join('')}</div>`}).join('')}</div>`);B=`<div class="br">${cols.join('')}</div>`}
 E.innerHTML=`<div class="cpw"><div class="cpl"><nav>${tabs}</nav>${B}</div>${card}</div>`}
let cpSure=0;
function cpClick(e){const b=e.target.closest('button');if(!b)return;if(b.dataset.c){chAct(b.dataset.c,b);return}if(b.dataset.v){COMP.view=b.dataset.v;cpDraw();return}const a=b.dataset.a;if(!a)return;if(a.startsWith('t-')){tuClick(a,b);return}
 if(a==='prev'||a==='nextc'){const n=CLUBS.length;$('sh').value=(+$('sh').value+(a==='prev'?-1:1)+n)%n;menuTeams();cpDraw()}
 else if(a==='cup'||a==='lg1'||a==='lg2'){cpNew(a==='cup'?'cup':'lg',a==='lg2'?2:1);cpDraw()}
 else if(a==='play')compPlay();
 else if(a==='sim'||a==='quit'){if(cpSure!==a){cpSure=a;b.textContent='SURE?';setTimeout(()=>{if(cpSure===a){cpSure=0;b.textContent=a==='sim'?'SIMULATE':'ABANDON'}},2500);return}cpSure=0;if(a==='quit')CP.cur=null;else{const f=cpMine();{const c=CP.cur;cpRound(simMatch(f[0],f[1],c.k==='cup'||tuKo(c)&&c.rd[c.r].l!==1,f[3]))}COMP.view=CP.cur.k==='cup'||CP.cur.rd?'next':'res'}cpSave();cpDraw()}
 else if(a==='drop'){CP.cur=null;cpSave();cpDraw()}}
$('cpB').onclick=$('chT').onclick=cpClick;
