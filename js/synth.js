// PITCH11 – Hangszintézis: minden hang itt születik, számolva (nincs hangfájl). Háttérszálon (Worker) fut, a játékot nem fékezi.
// Szurkolói „emberek”: hangszalag-modell + formánsok, külön-külön hangmagassággal, késéssel és magánhangzóval.
function SYN(sr,post,only){
 let sd=20260;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296},rr=(a,b)=>a+R()*(b-a),pk=a=>a[R()*a.length|0],PI=Math.PI,TAU=PI*2;
 const buf=s=>new Float32Array(Math.round(s*sr));
 const V={a:[760,1180,2500],A:[850,1400,2650],e:[600,1800,2550],E:[430,2050,2700],i:[310,2250,2950],o:[540,900,2450],O:[450,800,2400],u:[340,760,2300],m:[260,1000,2200]};
 // Egy ember hangja. K: [idő, hangmagasság, magánhangzó, erő] kulcspontok; o körbeér, ha wr
 function voice(o,t0,K,{s=1,br=0.05,cl=0.1,g=1,wr=0,jt=0.012}={}){
  const N=o.length,B=64,n0=Math.round(t0*sr),tot=Math.round(K[K.length-1][0]*sr),q=[80,110,170].map(b=>Math.exp(-PI*b*(cl<0.08?1.35:1)/sr));
  let ph=R(),pf=0,k=0,am=0,jit=0,a1=0,a2=0,b1=0,b2=0,c1=0,c2=0;const op=0.42,ce=op+cl,G=new Float32Array(9);
  for(let i=0;i<tot;i+=B){const t=i/sr;while(k<K.length-2&&t>=K[k+1][0])k++;const P=K[k],Q=K[k+1],u=Math.min(1,Math.max(0,(t-P[0])/Math.max(1e-4,Q[0]-P[0]))),v0=V[P[2]],v1=V[Q[2]],w=Math.min(1,u*2.2);
   jit=jit*0.9+(R()-0.5)*jt;const st=P[1]*Math.pow(Q[1]/P[1],u)*(1+jit)/sr,at=P[3]+(Q[3]-P[3])*u,da=(at-am)/B;
   for(let z=0;z<3;z++){const F=(v0[z]+(v1[z]-v0[z])*w)*s,r=q[z],b=2*r*Math.cos(TAU*F/sr),c=-r*r;G[z*3]=1-b-c;G[z*3+1]=b;G[z*3+2]=c}
   for(let j=0;j<B;j++){ph+=st;if(ph>=1)ph-=1;const f=ph<op?0.5-0.5*Math.cos(PI*ph/op):ph<ce?Math.cos(PI/2*(ph-op)/cl):0;let x=(f-pf*0.985)+(R()-0.5)*br*(0.3+f);pf=f;am+=da;x*=am;
    let y=G[0]*x+G[1]*a1+G[2]*a2;a2=a1;a1=y;let y2=G[3]*y+G[4]*b1+G[5]*b2;b2=b1;b1=y2;let y3=G[6]*y2+G[7]*c1+G[8]*c2;c2=c1;c1=y3;
    let m=n0+i+j;if(wr)m%=N;else if(m>=N)return;if(m>=0)o[m]+=y3*g}}}
 function bq(o,ty,f,q=0.7,wr=0){const w=TAU*f/sr,cs=Math.cos(w),al=Math.sin(w)/2/q,a0=1+al;let b0,b1,b2;if(ty==='lp'){b1=1-cs;b0=b2=b1/2}else if(ty==='hp'){b1=-1-cs;b0=b2=-b1/2}else{b0=al;b1=0;b2=-al}b0/=a0;b1/=a0;b2/=a0;const A1=-2*cs/a0,A2=(1-al)/a0;let x1=0,x2=0,y1=0,y2=0;
  for(let p=wr?0:1;p<2;p++)for(let i=0;i<o.length;i++){const x=o[i],y=b0*x+b1*x1+b2*x2-A1*y1-A2*y2;x2=x1;x1=x;y2=y1;y1=y;if(p)o[i]=y}return o}
 // Stadionvisszhang (párhuzamos fésűk + mindentáteresztők), hurkos hangnál körbefutva
 function rev(o,mix,t60=2,wr=0){const N=o.length,w=new Float32Array(N);for(const d of[0.0613,0.0711,0.0797,0.0893,0.1013]){const D=Math.round(d*sr),L=new Float32Array(D),g=Math.pow(0.001,d/t60);let z=0,p=0;for(let c=wr?0:1;c<2;c++)for(let i=0;i<N;i++){const y=L[p];z+=(y-z)*0.42;L[p]=o[i]+z*g;if(++p>=D)p=0;if(c)w[i]+=y*0.2}}
  for(const d of[0.0127,0.0043]){const D=Math.round(d*sr),L=new Float32Array(D);let p=0;for(let i=0;i<N;i++){const y=L[p],x=w[i]+y*0.6;L[p]=x;w[i]=y-0.6*x;if(++p>=D)p=0}}
  for(let i=0;i<N;i++)o[i]=o[i]*(1-mix*0.5)+w[i]*mix*1.6;return o}
 // Hangerő: adott átlagszintre hoz, a csúcsokat puhán fogja meg
 function lev(o,rms,from=0,to=1){let e=0,a=from*o.length|0,b=to*o.length|0;for(let i=a;i<b;i++)e+=o[i]*o[i];const g=rms/Math.sqrt(e/(b-a)+1e-12);for(let i=0;i<o.length;i++)o[i]=Math.tanh(o[i]*g*1.1)*0.94;return o}
 const hv=(o,wr)=>bq(bq(o,'hp',150,0.7,wr),'hp',120,0.7,wr);
 function fade(o,a,b){const A=a*sr|0,B=b*sr|0,N=o.length;for(let i=0;i<A;i++)o[i]*=i/A;for(let i=0;i<B;i++)o[N-1-i]*=i/B;return o}
 function clap(o,t,g,wr){const n=0.016*sr|0,f=rr(750,2300),w=TAU*f/sr,r=Math.exp(-PI*f*0.55/sr),b=2*r*Math.cos(w),c=-r*r;let y1=0,y2=0,m=Math.round(t*sr);for(let i=0;i<n*2;i++,m++){const y=(i<n?(R()-0.5)*Math.exp(-i/(n*0.22)):0)+b*y1+c*y2;y2=y1;y1=y;const k=wr?m%o.length:m;if(k<o.length)o[k]+=y*g*(1-r)*2}}
 function drum(o,t,g){let m=Math.round(t*sr),p=0,z=0;for(let i=0;i<0.42*sr;i++,m++){const s=i/sr;p+=(58+75*Math.exp(-s*38))/sr;z+=((R()-0.5)-z)*0.25;o[m%o.length]+=g*(Math.sin(TAU*p)*Math.exp(-s*9)+0.45*Math.sin(TAU*p*2.9)*Math.exp(-s*20)+z*1.6*Math.exp(-s*60))}}
 const who=()=>R()<0.78?{f:rr(0.85,1.2),s:rr(0.95,1.06)}:{f:rr(1.5,2.1),s:rr(1.12,1.24)},dist=()=>0.25+0.75*R()*R();
 if(only){anthem(only);return}
 // --- Labda, síp, kapu ---
 {const o=buf(0.22);let p=0,z=0,l=0;for(let i=0;i<o.length;i++){const s=i/sr,n=R()-0.5;p+=(72+130*Math.exp(-s*70))/sr;z+=(n-z)*0.5;l+=(z-l)*0.08;o[i]=Math.sin(TAU*p)*Math.exp(-s*26)*0.8+(z-l)*5*Math.exp(-s*85)+Math.sin(TAU*(260+240*Math.exp(-s*90))*s)*Math.exp(-s*48)*0.8}post('kick',fade(lev(o,0.3,0,0.4),0.0005,0.03))}
 {const o=buf(0.2);let p=0,z=0;for(let i=0;i<o.length;i++){const s=i/sr;p+=(95+60*Math.exp(-s*60))/sr;z+=((R()-0.5)-z)*0.2;o[i]=Math.sin(TAU*p)*Math.exp(-s*34)+z*3*Math.exp(-s*40)+Math.sin(TAU*230*s)*Math.exp(-s*50)*0.5}post('bounce',fade(lev(o,0.22,0,0.5),0.001,0.03))}
 {const o=buf(1.1),M=[[318,1,5],[402,0.5,7],[874,0.8,6],[1490,0.55,8],[1655,0.4,9],[2380,0.4,12],[3420,0.25,16],[4700,0.12,24]];for(let i=0;i<o.length;i++){const s=i/sr;let y=(R()-0.5)*1.5*Math.exp(-s*220);for(const m of M)y+=Math.sin(TAU*m[0]*s)*m[1]*Math.exp(-s*m[2]);o[i]=y}post('post',fade(lev(rev(o,0.25,1.4),0.25,0,0.3),0.0005,0.2))}
 {const o=buf(0.55);for(let i=0;i<o.length;i++){const s=i/sr;o[i]=(R()-0.5)*Math.min(1,s*40)*(Math.exp(-s*9)+0.5*Math.exp(-Math.pow((s-0.2)*18,2)))*(0.65+0.35*Math.sin(TAU*31*s+3*Math.sin(TAU*7*s)))}bq(o,'bp',3300,0.6);bq(o,'hp',900);post('net',fade(lev(o,0.14,0,0.5),0.004,0.1))}
 // Golyós bírósíp: három közeli hang lebegése + golyó pergése + levegő
 {const o=buf(1.5);let a=0,b=0,c=0,n=0,tr=0;for(let i=0;i<o.length;i++){const s=i/sr,up=1-0.14*Math.exp(-s*45);tr+=(37+4*Math.sin(TAU*2.3*s))/sr;const q=0.5+0.5*Math.sin(TAU*tr),fm=up*(1+0.022*q);a+=2790*fm/sr;b+=2905*fm/sr;c+=3120*fm/sr;n=n*0.6+(R()-0.5)*0.5;o[i]=(Math.sin(TAU*a)+0.75*Math.sin(TAU*b)+0.45*Math.sin(TAU*c)+0.12*Math.sin(TAU*a*2)+n*0.5)*(0.45+0.55*q)*Math.min(1,s*70)}post('pea',lev(rev(o,0.3,1.3),0.2))}

 // --- Tömeg ---
 // Morajlás: 70 egymástól független beszélgető/kiabáló ember + távoli zúgás, varrat nélküli hurok
 {const T=11,o=buf(T);for(let v=0;v<70;v++){const w=who(),f0=125*w.f,L=R()<0.2,K=[];let t=0;const g=dist()*(L?1.7:1);while(t<T-0.4){const e=Math.min(T-0.3,t+rr(0.5,2.4));let f=f0*(L?rr(1.5,2):rr(1,1.35));K.push([t,f,pk('aeEoiO'),0]);while(t<e){const d=rr(0.1,0.27),vw=pk(L?'aAeEo':'aeEoiOum');f*=rr(0.93,1.05);K.push([t+d*0.3,f,vw,rr(0.5,1)],[t+d*0.8,f*0.98,vw,rr(0.3,0.8)],[t+d,f*0.97,pk('mueo'),0.05]);t+=d}K.push([t+0.05,f*0.9,'m',0]);t+=rr(0.15,1.3)}K.push([Math.max(t,T-0.2),f0,'m',0]);voice(o,rr(0,T),K,{s:w.s,g,br:0.07,cl:L?0.06:0.12,wr:1})}
  hv(o,1);lev(o,0.16);const n=buf(T);let p0=0,p1=0,p2=0;for(let i=0;i<n.length*2;i++){const x=R()-0.5;p0=0.997*p0+x*0.06;p1=0.96*p1+x*0.18;p2=0.6*p2+x*0.3;if(i>=n.length)n[i-n.length]=p0+p1+p2}const X=0.8*sr|0;for(let i=0;i<X;i++){const u=i/X;n[i]=n[i]*Math.sqrt(u)+n[n.length-X+i]*Math.sqrt(1-u)}/* a hurok vége a kezdete elé simul */
  const M=n.length-X,m=o.slice(0,M);for(let i=0;i<X;i++){const u=i/X;m[i]=o[i]*Math.sqrt(u)+o[M+i]*Math.sqrt(1-u)}const nn=n.slice(0,M);bq(nn,'bp',620,0.45,1);lev(nn,0.09);for(let i=0;i<M;i++)m[i]=m[i]*0.8+nn[i];post('mur',lev(rev(m,0.55,2.2,1),0.17))}
 // Gólüvöltés: 130 torok, egymás után robban be
 {const o=buf(6.5);for(let v=0;v<130;v++){const w=who(),f=rr(190,300)*Math.sqrt(w.f)*(w.f>1.4?1.25:1),t0=0.03+Math.abs(R()+R()-1)*0.55,d=rr(1.6,5),vw=pk('AAAaeEo'),K=[[0,f*0.65,vw,0],[0.12,f*1.02,vw,1]];let t=0.12;while(t<d){t+=rr(0.25,0.7);K.push([t,f*rr(0.9,1.12)*(1-0.12*t/d),R()<0.25?pk('AaeEo'):vw,rr(0.55,1)*(1-0.6*t/d)])}K.push([t+0.35,f*0.7,vw,0]);voice(o,t0,K,{s:w.s*1.06,g:dist(),br:0.16,cl:0.05,jt:0.03})}
  hv(o);lev(o,0.2,0.05,0.5);const n=buf(6.5);for(let i=0;i<n.length;i++){const s=i/sr;n[i]=(R()-0.5)*Math.min(1,s*3.2)*Math.exp(-Math.max(0,s-1)*0.55)}bq(n,'bp',1150,0.5);lev(n,0.1,0.05,0.5);for(let i=0;i<o.length;i++)o[i]=o[i]*0.9+n[i]*0.75;post('roar',fade(lev(rev(o,0.5,2.4),0.24,0.05,0.5),0.01,1.5))}
 // Felszisszenés: „úúú / óóó”, leeső hanggal
 {const o=buf(2.9);for(let v=0;v<95;v++){const w=who(),f=rr(165,255)*Math.sqrt(w.f)*(w.f>1.4?1.2:1),d=rr(0.7,1.5),a=pk('OOuoa'),b=pk('uuO');voice(o,0.02+R()*R()*0.4,[[0,f*0.85,a,0],[0.09,f*1.12,a,1],[d*0.4,f,a,0.85],[d*0.8,f*0.72,b,0.4],[d,f*0.6,b,0]],{s:w.s,g:dist(),br:0.12,cl:0.065,jt:0.02})}hv(o);post('ooh',fade(lev(rev(o,0.5,2),0.22,0.05,0.4),0.005,0.7))}
 // Fújolás + ujjfütty
 {const o=buf(3.6);for(let v=0;v<60;v++){const w=who(),f=rr(105,165)*Math.sqrt(w.f)*(w.f>1.4?1.25:1),d=rr(1.2,2.6);voice(o,R()*0.7,[[0,f*0.9,'m',0],[0.1,f,'O',0.8],[0.3,f*1.05,'u',1],[d*0.7,f*0.96,'u',0.8],[d,f*0.8,'u',0]],{s:w.s,g:dist(),br:0.1,cl:0.06})}hv(o);lev(o,0.17,0.05,0.6);
  for(let k=0;k<17;k++){let t=R()*1.1,g=dist()*0.06;const e=rr(1.6,3),f=rr(1700,3000);while(t<e){const d=rr(0.18,0.6),k0=pk([0.75,0.85,1.15]),k1=rr(0.85,1.25);let p=0,m=t*sr|0;for(let i=0;i<d*sr;i++,m++){const u=i/d/sr;p+=f*(k0+(1-k0)*Math.min(1,u*5)+(k1-1)*u*u)*(1+0.004*Math.sin(i*0.004))/sr;if(m<o.length)o[m]+=(Math.sin(TAU*p)+(R()-0.5)*0.35)*g*Math.sin(PI*Math.min(1,Math.max(0,u)))**0.4}t+=d+rr(0.05,0.35)}}post('boo',fade(lev(rev(o,0.45,1.8),0.18,0.05,0.7),0.01,0.8))}
 // Taps: ezernyi egyedi tenyér
 {const T=5,o=buf(T);for(let c=0;c<110;c++){const p=rr(0.19,0.33),g=dist();let t=R()*p;while(t<T){clap(o,t,g*rr(0.6,1),1);t+=p*rr(0.93,1.07)}}post('clap',lev(rev(o,0.35,1.5,1),0.15))}

 // --- Saját rigmusok (eredeti dallamok) ---
 // N: [ütem, hossz, félhang, magánhangzó, erő]; D dob, C taps, H „HEJ!” kiáltás
 function chant(name,bpm,beats,base,N,D,C,H,nv){const b=60/bpm,T=beats*b,o=buf(T);
  for(let v=0;v<nv;v++){const w=R(),oc=w<0.62?1:w<0.88?0.5:2,ce=Math.pow(2,rr(-0.42,0.42)/12),lag=rr(0,0.1)+R()*R()*0.06,s=oc===2?rr(1.12,1.2):rr(0.96,1.05),K=[],g=dist()*(oc===0.5?1.2:oc===2?0.5:1);let t0=N[0][0]*b;
   for(const n of N){const t=n[0]*b-t0,d=n[1]*b,f=base*oc*ce*Math.pow(2,(n[2]+rr(-0.18,0.18))/12),e=n[4]||0.85;const pe=K.length?K[K.length-1][0]:t;if(t-pe>0.25)K.push([pe+0.1,f*0.9,n[3],0],[t-0.03,f*0.9,n[3],0]);K.push([t,f*0.965,n[3],0.12],[t+0.055,f,n[3],e],[t+d*0.55,f*rr(0.99,1.01),n[3],e*0.9],[t+d-0.04,f*0.985,n[3],e*0.55])}
   const l=K[K.length-1];K.push([l[0]+0.12,l[1]*0.95,l[2],0]);voice(o,t0+lag,K,{s,g,br:0.11,cl:0.055,wr:1,jt:0.022})}
  for(const h of H)for(let v=0;v<nv;v++){const w=who(),f=rr(190,280)*Math.sqrt(w.f);voice(o,h*b+R()*0.07,[[0,f*0.8,'e',0],[0.05,f*1.1,'e',1.1],[0.16,f,'E',0.8],[0.3,f*0.7,'i',0]],{s:w.s,g:dist()*1.1,br:0.2,cl:0.05,wr:1})}
  hv(o,1);lev(o,0.16);for(const d of D)drum(o,d*b+rr(0,0.008),0.34);const k=buf(T);for(const c of C)for(let i=0;i<46;i++)clap(k,c*b+R()*0.045+R()*R()*0.05,dist(),1);if(C.length){lev(k,0.05);for(let i=0;i<o.length;i++)o[i]+=k[i]}post(name,lev(rev(o,0.5,2,1),0.17))}
 chant('ch0',104,16,185,[[0,1.4,0,'O'],[1.5,0.4,2,'O'],[2,1.7,5,'O',1],[4,0.9,4,'O'],[5,0.9,2,'O'],[6,1.6,-3,'O'],[8,1.4,0,'O'],[9.5,0.4,2,'O'],[10,0.9,5,'O',1],[11,0.9,7,'O',1],[12,2.8,4,'O',1]],[0,2,4,6,8,10,12,13,14,15],[],[],30);
 chant('ch1',128,16,196,[[0,0.45,0,'a'],[0.5,0.45,0,'a'],[1,0.9,3,'a',1],[2,0.45,0,'a'],[2.5,0.45,-2,'a'],[3,0.9,0,'a'],[4,0.45,3,'a'],[4.5,0.45,3,'a'],[5,0.9,5,'a',1],[8,0.45,5,'a'],[8.5,0.45,3,'a'],[9,0.9,7,'a',1],[10,0.45,5,'a'],[10.5,0.45,3,'a'],[11,0.9,0,'a'],[12,0.9,-2,'a'],[13,0.9,0,'a',1]],[0,1,2,3,4,5,6,6.5,7,8,9,10,11,12,13,14,14.5,15],[6,7,14,15],[7,15],26);
 chant('ch2',96,16,175,[[4,0.8,0,'E',1],[5,1.7,-5,'O',1],[12,0.8,2,'E',1],[13,1.8,0,'O',1]],[0,0.75,1.5,8,8.75,9.5],[2,2.5,3,10,10.5,11],[],34);

 // --- Egyéni kiáltások (edző, játékosok) – messziről, visszhanggal ---
 const sh=(n,d,K,s)=>{const o=buf(d);voice(o,0.05,K,{s,br:0.09,cl:0.045,jt:0.016});for(let i=0;i<0.07*sr;i++)o[i]+=(R()-0.5)*0.05*Math.sin(PI*i/0.07/sr);bq(o,'hp',220);post(n,fade(lev(rev(o,0.32,1.1),0.22,0.05,0.45),0.004,0.25))};
 sh('sh0',1.1,[[0,190,'e',0],[0.05,285,'e',1],[0.2,300,'E',0.95],[0.33,235,'i',0.5],[0.42,180,'i',0]],1);
 sh('sh1',1.3,[[0,180,'O',0],[0.06,250,'o',1],[0.16,262,'O',0.9],[0.24,240,'m',0.25],[0.32,285,'o',1],[0.5,270,'O',0.8],[0.66,190,'u',0]],0.98);
 sh('sh2',1.2,[[0,200,'A',0],[0.04,290,'A',1],[0.13,280,'a',0.7],[0.19,250,'m',0.1],[0.25,310,'A',1],[0.42,285,'a',0.7],[0.54,200,'a',0]],1.02);
 sh('sh3',1,[[0,230,'a',0],[0.05,330,'A',1],[0.22,310,'a',0.8],[0.34,220,'a',0]],1.04);

 // --- Edzőpálya: szellő és madarak ---
 {const T=9,o=buf(T);let z=0,y=0;for(let i=0;i<o.length;i++){z+=((R()-0.5)-z)*0.05;y+=(z-y)*0.2;o[i]=y*(0.6+0.4*Math.sin(TAU*i/o.length))}bq(o,'hp',160,0.7,1);lev(o,0.03);const X=0.5*sr|0,N=o.length;for(let i=0;i<X;i++)o[N-X+i]=o[N-X+i]*(1-i/X)+o[X-i]*(i/X);
  for(let b=0;b<9;b++){let t=rr(0,T-1.6);const f=rr(2600,5200),n=2+R()*6|0,d=rr(0.05,0.13),sw=rr(-0.3,0.35),g=rr(0.015,0.06);for(let c=0;c<n;c++){let p=0,m=t*sr|0;for(let i=0;i<d*sr;i++,m++){const u=i/d/sr;p+=f*(1+sw*Math.sin(PI*u))/sr;if(m<N)o[m]+=Math.sin(TAU*p)*g*Math.sin(PI*u)}t+=d*rr(1.25,1.7)}}post('birds',rev(o,0.2,0.8,1))}
 // --- Tornahimnuszok (saját szerzemények): vonósok, rezek, kórus, üstdob, cintányér ---
 // ch: [ütem hossza, félhangok...]; m: [kezdés, hossz, félhang]; hit: a csúcspont üteme
 function anthem(k0){const lg=k0.startsWith('in_'),k=lg?k0.slice(3):k0,A={
  cl:{b:76,f:146.83,p:[2,2.8],ch:[[4,0,3,7],[4,-4,0,3],[4,3,7,10],[4,-2,2,5],[4,0,4,7],[4,-7,-3,0],[4,-5,-1,2],[6,0,4,7]],m:[[0,2,0],[2,1,3],[3,1,7],[4,3,8],[7,1,7],[8,2,10],[10,1,7],[11,1,3],[12,3,5],[15,.5,5],[15.5,.5,7],[16,3,12],[19,1,11],[20,2,9],[22,1,7],[23,1,5],[24,2,7],[26,1,9],[27,1,11],[28,6,12]],hit:16,dr:[0,8,12,14,15,15.5,16,17,18,20,22,24,25,26,27,27.5,28,30]},
  wc:{b:108,f:98,p:[2,3],ch:[[4,0,4,7],[4,5,9,12],[4,-3,0,4],[4,-5,-1,2],[4,0,4,7],[4,5,9,12],[4,2,6,9],[4,0,4,7],[4,5,9,12],[4,2,5,9],[4,7,11,14],[6,0,4,7]],m:[[0,1.5,7],[1.5,.5,9],[2,2,12],[4,1.5,14],[5.5,.5,12],[6,2,9],[8,1.5,7],[9.5,.5,9],[10,1,12],[11,1,16],[12,3,14],[16,1.5,7],[17.5,.5,9],[18,2,12],[20,1.5,17],[21.5,.5,16],[22,2,12],[24,1.5,14],[25.5,.5,16],[26,1,18],[27,1,21],[28,3,19],[31,1,16],[32,2,17],[34,2,21],[36,2,17],[38,2,14],[40,2,19],[42,1,21],[43,1,23],[44,6,24]],hit:24,groove:1},
  eu:{b:92,f:116.54,p:[2,3],ch:[[4,0,4,7],[4,-3,0,4],[4,5,9,12],[4,-5,-1,2],[4,-3,0,4],[4,5,9,12],[4,0,4,7],[4,-5,-1,2],[6,0,4,7]],m:[[0,3,4],[3,1,5],[4,2,7],[6,2,12],[8,3,9],[11,1,12],[12,3,11],[15,1,7],[16,2,12],[18,1,11],[19,1,9],[20,3,17],[23,1,16],[24,2,16],[26,1,14],[27,1,12],[28,2,14],[30,1,16],[31,1,11],[32,6,12]],hit:20,arp:1}}[k];let P0=0;if(lg){const c=A.ch.map(x=>[...x]);c[c.length-1][0]=4;P0=c.reduce((a,x)=>a+x[0],0);const m0=A.m.map(([s,l,n])=>[s,Math.min(l,P0-s),n]).filter(q=>q[1]>0);A.ch=[...c,...A.ch];A.m=[...m0,...A.m.map(([s,l,n])=>[s+P0,l,n])];A.hit+=P0;A.dr=(A.dr||[0,8,12,15,16,18,19,19.5,20,22,24,26,28,30,31,31.5,32]).map(b=>b+P0).concat([P0-2,P0-1.5,P0-1,P0-.5])}const B=60/A.b,N=A.ch.reduce((a,c)=>a+c[0],0),T=N*B+2.6,o=buf(T),hz=n=>A.f*Math.pow(2,n/12);
  const saw=(d,t,l,f,g,at,re)=>{for(const u of[-.0045,0,.005]){let p=R(),m=t*sr|0;const s=f*(1+u)/sr,L=(l+re)*sr|0;for(let i=0;i<L;i++,m++){if(m>=d.length)break;p+=s*(1+.0035*Math.sin(TAU*5.2*i/sr)*Math.min(1,i/sr/.5));if(p>=1)p-=1;let y=2*p-1;if(p<s){const q=p/s;y-=q+q-q*q-1}else if(p>1-s){const q=(p-1)/s;y-=q*q+q+q+1}const x=i/sr;d[m]+=y*g*Math.min(1,x/at)*(x>l?Math.max(0,1-(x-l)/re):1)}}};
  const S=buf(T),H=buf(T),L=buf(T),C=buf(T),big=t=>t<P0?.2+.24*t/P0:t>=A.hit?1:.55+.3*(t-P0)/(A.hit-P0);let t=0;
  for(const[d,...n]of A.ch){const v=big(t);n.forEach((s,i)=>{for(const oc of A.p)saw(S,t*B,d*B-.05,hz(s)*oc,(.12-.02*i)*v,.16,.45)});saw(L,t*B,d*B-.05,hz(n[0])*(A.f>120?.5:1),.3*v,.05,.3);if(A.arp)for(let i=0;i<d*2;i++)saw(S,(t+i/2)*B,.09,hz(n[[0,1,2,1][i%4]])*4,.13*v,.01,.12);
   if(t>=A.hit||k==='cl'&&t>=P0||lg&&t<P0&&t>=P0/2)for(let s=0;s<9;s++){const w=s%3===2?1:.5,f=hz(n[s%3])*(A.f>120?w*2:w*4),V0=s%2?'A':'O',l=d*B;voice(C,t*B+R()*.05,[[0,f*.98,V0,0],[.22,f,V0,.9],[l*.6,f*1.002,s%2?'a':'O',.85],[l-.1,f,V0,.6],[l+.25,f*.99,'u',0]],{s:w>.9?1.12:1,g:(t>=A.hit?.9:t<P0?.22:.45)*(1-.05*s),br:.1,cl:.09,jt:.014})}t+=d}
  for(const[s,d,n]of A.m){const v=big(s),f=hz(n)*(A.f>120?2:4);if(s>=P0)saw(H,s*B,d*B-.06,f,.17*v,.035,.16);if(s>=A.hit)saw(H,s*B,d*B-.06,f/2,.16,.04,.18);saw(S,s*B,d*B-.04,f*(s>=A.hit?2:1),.07*v,.08,.25)}
  bq(S,'lp',2600,.6);bq(S,'hp',170);bq(H,'lp',2100,.8);bq(L,'lp',420,.7);hv(C);lev(S,.1);lev(H,.09);lev(L,.075);lev(C,.075);for(let i=0;i<o.length;i++)o[i]=S[i]+H[i]+L[i]+C[i];
  if(A.groove)for(let b=P0;b<N-6;b++){const g=(b>=A.hit?.34:.2);drum(o,b*B,g);if(b%4===3)drum(o,(b+.5)*B,g*.8);if(b%2)for(let c=0;c<7;c++)clap(o,b*B+R()*.025,g*.9);if(b>=P0+8)for(const e of[.25,.5,.75])clap(o,(b+e)*B,g*.35)}else for(const b of A.dr||[0,8,12,15,16,18,19,19.5,20,22,24,26,28,30,31,31.5,32])drum(o,b*B,b>=A.hit?.4:.26);
  for(const b of lg?[P0,A.hit,N-6]:[A.hit,N-6]){let z=0,m=(b*B-1.4)*sr|0;for(let i=0;i<4.4*sr;i++,m++){if(m<0||m>=o.length)continue;const s=i/sr,x=R()-.5;z=z*.35+x*.65;o[m]+=(x-z)*.55*(s<1.4?Math.pow(s/1.4,3)*.55:Math.exp(-(s-1.4)*1.5))}}
  post(lg?k0:'an_'+k,fade(lev(rev(o,.45,2.6),.2),.01,1.6))}
}
