// PITCH11 – Játékvezető és asszisztensek: helyezkedés (átlós rendszer, lesvonal), szabálykönyv szerinti kar- és zászlójelzések
// Csak számolás, új háló alig van benne. Saját véletlent használ (srr), a meccs menetébe nem szól bele.
const oV=new THREE.Vector3(),oD=new THREE.Vector3(0,-1,0),oQ=new THREE.Quaternion(),oE=new THREE.Euler();
// Zászló: nyél + négy kockás mező egy hálóban, a tenyérben fogva
const flagG=(()=>{const P=[],C=[],q=(a,b,c,d,k)=>{for(const v of[a,b,c,a,c,d]){P.push(...v);C.push(...k)}},w=x=>0.018*Math.sin(x*16);for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x0=i*0.085,x1=x0+0.085,y0=-0.2-j*0.14,y1=y0-0.14,k=(i>>1)+j&1?[1,0.8,0.05]:[0.95,0.2,0.06];q([x0,y0,w(x0)],[x1,y0,w(x1)],[x1,y1,w(x1)],[x0,y1,w(x0)],k)}
 for(const[a,b]of[[[-0.007,0,0],[0.007,0,0]],[[0,0,-0.007],[0,0,0.007]]])q([a[0],0.06,a[2]],[b[0],0.06,b[2]],[b[0],-0.49,b[2]],[a[0],-0.49,a[2]],[0.12,0.12,0.13]);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return g})(),flagM=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:0x221505});
function flagUp(r){r.fl=[0,1].map(i=>{const m=new THREE.Mesh(flagG,flagM);m.position.set(0,-0.3,0.015);m.visible=i===1;r.elbows[i].add(m);return m});r.fh=1;r.ar=true}
// Jelzéssor: [név, mp, cél x, y, z]; a cél iránypont a pályán
function sig(r,...L){if(r){r.sq=L;r.sg=null}}
const sigOn=r=>!!(r.sg||r.sq&&r.sq.length);
// Kar a világ egy pontja felé (vagy irányba, ha rel)
function armAim(r,i,x,y,z,rel){const k=(r.h||1.8)/1.8;if(!rel){x-=r.pos.x;y-=1.47*k;z-=r.pos.z}const a=r.g.rotation.y,c=Math.cos(a),s=Math.sin(a);oV.set(x*c-z*s,y,x*s+z*c);if(oV.lengthSq()<1e-6)oV.set(0,-1,0);oV.normalize();return oQ.setFromUnitVectors(oD,oV)}
const armSide=(r,x,z)=>{const a=r.g.rotation.y;return(x-r.pos.x)*Math.cos(a)-(z-r.pos.z)*Math.sin(a)>0?1:0};
// Futás előre, hátra, oldalazva + kar a jelzés szerint; edzők, negyedik bíró is ezt használja
function refAnim(r,dt,T){const v=r.vel,s=hyp(v.x,v.z),a=r.g.rotation.y,dx=Math.sin(a),dz=Math.cos(a),fw=s>0.25?(v.x*dx+v.z*dz)/s:1,sd=s>0.25?(v.x*dz-v.z*dx)/s:0;r.ph+=(fw<-0.3?-1:1)*Math.PI*2/stride(s)*s*dt;
 const q=gait(r.ph,s),ca=Math.max(0.3,Math.abs(fw)),f=1-Math.exp(-dt*22),st=s<0.25,L=(o,k,x,g=f)=>{o[k]+=(x-o[k])*g},zs=Math.abs(sd)>0.4?Math.sin(r.ph)*0.36*Math.abs(sd)*Math.min(1,s/2)*Math.sign(sd):0,w=st?Math.sin(T*0.7+r.pos.x)*0.03:0;
 const po=r.pose;if(!po||po==='down'||!LEGP.has(po))for(const i of[0,1]){L(r.legs[i].rotation,'x',q.h[i]*ca+(i?w:-w));L(r.legs[i].rotation,'z',i?zs+0.03:-zs-0.03);if(r.knees)L(r.knees[i].rotation,'x',q.k[i]+(st&&(i?w>0.012:w<-0.012)?0.1:0))}
 const ac=((v.x-(r.ovx||0))*dx+(v.z-(r.ovz||0))*dz)/Math.max(dt,1e-3);r.ovx=v.x;r.ovz=v.z;if(!po){L(r.b.rotation,'x',(fw<-0.3?-0.03:0.035)+0.016*s*Math.max(0,fw)+clamp(ac*0.018,-0.14,0.14),1-Math.exp(-dt*8));L(r.b.rotation,'z',0,f);L(r.b.position,'y',q.y,f);L(r.b.position,'z',0,f);L(r.b.position,'x',0,f)}
 // jelzés léptetése
 let g=r.sg;if(g&&(g.t+=dt)>g.d)g=r.sg=null;if(!g&&r.sq&&r.sq.length){const n=r.sq.shift();g=r.sg={k:n[0],d:n[1],x:n[2]||0,y:n[3]||0,z:n[4]||0,t:0};if(r.ar&&g.k[0]==='f'&&g.k!=='fup')r.fh=armSide(r,g.x,g.z)}
 if(po){if(r.qa)for(const i of[0,1])r.qa[i].copy(r.arms[i].quaternion);return} // a póz (lap, taps…) elsőbbséget élvez
 const Q=r.qa||(r.qa=[r.arms[0].quaternion.clone(),r.arms[1].quaternion.clone()]),sw=q.arm*(st?0:1);let hx=0,sp=16;
 for(const i of[0,1]){const o=i?1:-1,fg=r.ar&&r.fh===i;let e=q.el;oQ.setFromEuler(oE.set((i?sw:-sw)*(fg?0.4:1)+(st?Math.sin(T*1.1+i)*0.03:0),0,o*(0.13+(st?0.03:0))));if(fg)e=-0.12;
  if(g){const k=g.k,ik=(...t)=>{const u=armIK(r,i,...t);oQ.setFromEuler(oE.set(u[0],u[1],u[2]));e=u[3]},one=armSide(r,g.x,g.z);
   if(k==='whis'){if(!i){ik(0.012,1.652,0.135,-1,-0.6,0.15)}}
   else if(k==='dir'||k==='spot'||k==='corner'){if(i===one){armAim(r,i,g.x,k==='dir'?1.52:k==='corner'?6+0.25*hyp(g.x-r.pos.x,g.z-r.pos.z):g.y,g.z);e=-0.04}}
   else if(k==='up'){if(!i){armAim(r,0,-0.08,1,0.06,1);e=-0.05}}
   else if(k==='adv'){const u=ez(g.t/0.5),b=r.g.rotation.y,m=-0.75+0.95*u+0.12*Math.sin(Math.max(0,g.t-0.5)*7);armAim(r,i,Math.sin(b)+o*0.2*Math.cos(b),m,Math.cos(b)-o*0.2*Math.sin(b),1);e=-0.15}
   else if(k==='back'){const b=r.g.rotation.y,u=0.12*Math.sin(g.t*8);armAim(r,i,Math.sin(b)+o*0.25*Math.cos(b),-0.25,Math.cos(b)-o*0.25*Math.sin(b),1);e=-0.75+u*3}
   else if(k==='ear'){if(i)ik(0.13,1.71,0.03,1,-0.3,-0.2);else{const b=r.g.rotation.y;armAim(r,0,Math.sin(b)-0.55*Math.cos(b),-0.1,Math.cos(b)+0.55*Math.sin(b),1);e=-0.12}}
   else if(k==='tv'){const u=clamp(g.t/1.15,0,1)*3,a=u<1?u:1,d=clamp(u-1,0,1),n=clamp(u-2,0,1);ik(o*(0.03+0.27*(a-n*0.95)),1.62-0.36*d,0.42,o,-0.6,0);sp=22}
   else if(k==='watch'){if(i)ik(-0.02,1.3,0.27,1,-0.7,0);hx=0.38}
   else if(k==='hips'){ik(o*0.185,1,0.05,o,0,-0.5)}
   else if(k==='talk'){const u=Math.sin(g.t*(i?5.1:4.2)+i*1.3);ik(o*(0.2+0.05*u),1.16+0.06*u,0.3,o,-0.8,0)}
   else if(k==='sub'){ik(o*0.2,1.98,0.1,o,0.1,0.3)}
   else if(fg){if(k==='fup'||k==='fwave'){const u=k==='fwave'?Math.sin(g.t*13)*0.28:0.03*Math.sin(g.t*3),b=r.g.rotation.y;armAim(r,i,o*0.06*Math.cos(b)+u*Math.cos(b),1,-o*0.06*Math.sin(b)-u*Math.sin(b),1);e=-0.03}else if(k==='fpt'){armAim(r,i,g.x,g.y,g.z);e=-0.03}}
   if(k==='whis')sp=20}
  Q[i].slerp(oQ,1-Math.exp(-dt*(g?sp:11)));r.arms[i].quaternion.copy(Q[i]);if(r.elbows)L(r.elbows[i].rotation,'x',e,1-Math.exp(-dt*(g?18:12)))}
 if(r.fl)for(const i of[0,1]){const m=r.fl[i];m.visible=r.fh===i;m.rotation.set(0,Math.sin(T*5+i)*0.15*(1+Math.min(1,s*0.3)),g&&g.k==='sub'?(i?1.57:-1.57):0);if(g&&g.k==='fwave')m.rotation.y=Math.sin(g.t*17)*0.8}
 if(r.head){const E=r.eyeP||ball.pos;let d=Math.atan2(E.x-r.pos.x,E.z-r.pos.z)-r.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));L(r.head.rotation,'y',hx?0:clamp(d,-1.15,1.15)*0.85,1-Math.exp(-dt*7));L(r.head.rotation,'x',hx,1-Math.exp(-dt*7))}}
let oT=0;
// Átvezetőkben és a stábnál: odasétál, megáll, a megadott pont felé fordul
// A lelátó falán senki sem megy át: aki az öltözőből a pályára tart (vagy vissza) és nem az alagútban van, az vágással ér oda
const wallCut=(r,tx,tz)=>!tgOn&&tz>-90&&tz<HH+9&&r.pos.z>-90&&r.pos.z<HH+9&&(r.pos.z<-(HH+4))!==(tz<-(HH+4))&&(Math.abs(r.pos.x)>3||Math.abs(tx)>3&&r.pos.z<-(HH+4)&&r.pos.z>-(HH+6));
function moveRef(r,tx,tz,dt,fc){if(wallCut(r,tx,tz)){r.pos.set(tx,0,tz);r.vel.set(0,0,0)}const dx=tx-r.pos.x,dz=tz-r.pos.z,d=hyp(dx,dz),sp=Math.min(7,d*1.5),k=Math.min(1,dt*4);r.vel.x+=((d>0.3?dx/d*sp:0)-r.vel.x)*k;r.vel.z+=((d>0.3?dz/d*sp:0)-r.vel.z)*k;r.pos.x+=r.vel.x*dt;r.pos.z+=r.vel.z*dt;
 const s=hyp(r.vel.x,r.vel.z),want=s>0.5?Math.atan2(r.vel.x,r.vel.z):Math.atan2(fc[0]-r.pos.x,fc[1]-r.pos.z);turn(r,want,dt*9);refAnim(r,dt,oT+=dt)}
function turn(r,a,m){let d=a-r.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));r.g.rotation.y+=clamp(d*0.35,-m,m)+(Math.abs(d)<0.02?d*0.5:0)}
// Meccs közbeni futás: gyorsulással, távolság szerinti tempóval; lassan hátrál/oldalaz a labdával szemben, gyorsan arra néz, amerre fut
function refGo(r,x,z,dt,max,face,slow){const dx=x-r.pos.x,dz=z-r.pos.z,d=hyp(dx,dz),go=r.go=d>(r.go?0.5:slow),sp=go?Math.min(max,r.ar?0.7+d*2.4:0.9+d*0.9,Math.sqrt(2*5*d)):0,ax=(d>0.01?dx/d*sp:0)-r.vel.x,az=(d>0.01?dz/d*sp:0)-r.vel.z,l=hyp(ax,az),m=Math.min(1,(sp>hyp(r.vel.x,r.vel.z)?5:7)*dt/(l||1));r.vel.x+=ax*m;r.vel.z+=az*m;r.pos.x+=r.vel.x*dt;r.pos.z+=r.vel.z*dt;
 const s=hyp(r.vel.x,r.vel.z),fa=Math.atan2(face[0]-r.pos.x,face[1]-r.pos.z),va=Math.atan2(r.vel.x,r.vel.z),df=Math.abs(Math.atan2(Math.sin(va-fa),Math.cos(va-fa)));turn(r,s>(r.ar?4.4:df<1.1?0.8:3.7)?va:fa,dt*7.5);refAnim(r,dt,oT)}
const oI={x:0,z:10,t:3,w:0};
// A játékvezető sosem megy át senkin: oldalra kitér, közelről hátrál
// Kitérés: előre látja, ki fut felé, és oldalra lép; a gyorsulása ilyenkor is emberi marad
function refApart(dt,vx,vz){const r=refs[0];let ax=0,az=0,w=0;for(const p of players){if(p.out||!p.g.visible)continue;const x=r.pos.x-p.pos.x,z=r.pos.z-p.pos.z,l=hyp(x,z);if(l>7)continue;const ux=r.vel.x-p.vel.x,uz=r.vel.z-p.vel.z,t=clamp(-(x*ux+z*uz)/(ux*ux+uz*uz+0.01),0,1.1);let cx=x+ux*t,cz=z+uz*t,d=hyp(cx,cz);if(d>1.25)continue;if(d<0.12){const q=hyp(ux,uz)||1;cx=-uz/q;cz=ux/q;d=1}const k=Math.min(1,(1.25-Math.min(d,1.2))*2.2+0.15)*(1.25-t*0.55);ax+=cx/d*k;az+=cz/d*k;w=Math.max(w,Math.min(1,k*1.6))}
 let ex=r.vel.x-vx,ez=r.vel.z-vz;if(w){const l=hyp(ax,az)||1;ex=ex*(1-w)+ax/l*8*dt*w;ez=ez*(1-w)+az/l*8*dt*w}const l=hyp(ex,ez),c=l>8.4*dt?8.4*dt/l:1;r.vel.x=vx+ex*c;r.vel.z=vz+ez*c;
 for(const q of refs)for(const p of players){if(p.out||!p.g.visible)continue;const u=q.pos.x-p.pos.x,v=q.pos.z-p.pos.z,d=hyp(u,v)||0.1;if(d<0.95){const m=Math.max(0.5-d,Math.min(0.95-d,dt*5.5));q.pos.x+=u/d*m;q.pos.z+=v/d*m}}}
function updOfficials(dt){if(!refs.length)return;oT+=dt;const b=ball.pos,R0=refs[0],set=state==='set',o=ball.owner,ad=AD[set&&setTaker?setTaker.team:o?o.team:ball.lastTouch||0],f=[b.x,b.z],sd=Math.tanh(b.x/10)||0.3;
 // átlós rendszer: a labda mögött-mellett, közte és az asszisztens közt legyen a játék
 let x=b.x+(o?o.vel.x*0.5:0)-ad*10,z=b.z+(sd>=0?1:-1)*(6+4*Math.abs(sd)),mx=7.3,sl=3.2;if(Math.abs(z)>HH-9)z=clamp(z,-HH+9,HH-9);
 if(set){sl=1.4;mx=5.2;const g=ad*HW;if(setType==='corner'){x=g-ad*15;z=(sd>=0?1:-1)*10}else if(setType==='pen'){x=g-ad*9.5;z=(sd>=0?1:-1)*8.5}else if(setType==='gk'){x=g-ad*46;z=(sd>=0?-1:1)*6;mx=6.5}else if(setType==='fk'&&hyp(g-b.x,b.z)<32){x=b.x+ad*4;z=b.z+(sd>=0?1:-1)*8}else if(setType==='thr'){x=b.x-ad*4;z=b.z-Math.sign(b.z)*13}}
 const k=1-Math.exp(-dt*(set?3:2.2));oI.x+=(clamp(x,-HW+6,HW-6)-oI.x)*k;oI.z+=(clamp(z,-HH+3,HH-3)-oI.z)*k;let tx=oI.x,tz=oI.z;
 {const ex=tx-b.x,ez2=tz-b.z,l=hyp(ex,ez2)||1;if(l<7){tx=b.x+ex/l*7;tz=b.z+ez2/l*7}} // nem áll a labda útjába
 for(const p of players){if(p.out||!p.g.visible)continue;const ex=tx-p.pos.x,ez=tz-p.pos.z,l=hyp(ex,ez)||0.1;if(l<1.8){tx+=ex/l*(1.8-l);tz+=ez/l*(1.8-l)}}
 if(set&&setType==='fk'&&setCam==='behind'){const X=tx-setBall.x,Z=tz-setBall.z,F=setDir0,u=X*F.x+Z*F.z,s=X*F.z-Z*F.x;if(u<2){const c=(R0.pos.x-setBall.x)*F.z-(R0.pos.z-setBall.z)*F.x;[tx,tz]=fkSide(u,c<0?-1:1,Math.max(4.8,Math.abs(s)))}} // a rúgó mögötti kamera útja szabad
 const vx0=R0.vel.x,vz0=R0.vel.z;refGo(R0,tx,tz,dt,mx,f,sl);refApart(dt,vx0,vz0);
 // asszisztensek: végig a lesvonalon; szögletnél, tizenegyesnél az alapvonalon; gól után a felező felé fut
 for(const i of[1,2]){const r=refs[i],s=i===1?1:-1,z0=-s*(HH+1),t=i-1;let ax=clamp(Math.max(offLine[t],b.x*s),0,HW)*s;if(set&&(setType==='corner'||setType==='pen')&&b.x*s>0)ax=HW*s;if(r.gT2>0){r.gT2-=dt;ax=r.gx}if(r.sg&&(r.sg.k==='fup'||r.sg.k==='fwave')&&r.sg.d<3)ax=r.pos.x;refGo(r,ax,z0,dt,7.6,[r.pos.x+clamp((b.x-r.pos.x)*0.25,-6,6),0],0.55)}
 // apró, valódi szokások szünetekben
 if((oI.t-=dt)<0){oI.t=srr(5,11);if(!sigOn(R0)&&hyp(R0.vel.x,R0.vel.z)<1.2){const m=clock%45;sig(R0,m>38||srr(0,1)<0.3?['watch',1.1]:srr(0,1)<0.5?['hips',1.8]:['talk',1.2])}}
 if(set&&setType==='fk'&&setTaker&&!oI.w&&!sigOn(R0)&&hyp(ad*HW-b.x,b.z)<30){oI.w=1;sig(R0,['back',1.5])}if(!set){oI.w=0;if(R0.sg&&R0.sg.k==='up'&&R0.sg.t>0.6)R0.sg=null}}
// Események → jelzések. t: a megítélt csapat
function offEv(ev,t,x=ball.pos.x,z=ball.pos.z){if(!refs.length||TR)return;const R0=refs[0],ad=AD[t],A=x>=0?refs[1]:refs[2],far=1e3,W=['whis',0.55];
 if(ev==='foul'||ev==='pen'){sig(R0,W,ev==='pen'?['spot',2.4,ad*(HW-11),0,0]:['dir',1.9,R0.pos.x+ad*far,0,R0.pos.z],...(ev==='pen'?[]:[['talk',1]]));if(Math.abs(A.pos.x-x)<18&&Math.abs(A.pos.z-z)<24)sig(A,['fwave',1.1],ev==='pen'?['fup',0.1]:['fpt',1.3,A.pos.x+ad*far,far*0.8,A.pos.z])}
 else if(ev==='off'){const L=t===0?refs[2]:refs[1],d=Math.abs(L.pos.z-z);sig(L,['fup',1.5],['fpt',1.6,L.pos.x+(x-L.pos.x)*0.2,1.47+(d<23?-0.75:d<45?0:0.75)*d,z]);sig(R0,['hips',0.01],['whis',0.55],['up',7])}
 else if(ev==='thr'){const L=z<0?refs[1]:refs[2];sig(L,['fpt',1.7,L.pos.x+ad*far,far*0.9,L.pos.z]);sig(R0,['dir',1.4,R0.pos.x+ad*far,0,R0.pos.z])}
 else if(ev==='corner'){sig(A,['fpt',1.8,Math.sign(x)*HW,-0.4,A.pos.z*0.985]);sig(R0,['corner',1.7,Math.sign(x)*HW,0,Math.sign(z)*HH])}
 else if(ev==='gk'){sig(A,['fpt',1.7,x,1.47,0]);sig(R0,['dir',1.2,Math.sign(x)*HW,0,0])}
 else if(ev==='goal'){const s=Math.sign(x)||1,L=s>0?refs[1]:refs[2];L.gT2=5;L.gx=s*(HW-27);sig(R0,W,['dir',1.6,0,0,0])}
 else if(ev==='adv'){if(!sigOn(R0))sig(R0,['adv',1.5])}
 else if(ev==='sub'){sig(refs[1],['sub',2.6]);sig(R0,['whis',0.4],['watch',1.4])}
 else if(ev==='end')sig(R0,['whis',1.3],['up',1.5])}
// Visszajátszás: a bírók helye, lépésfázisa, karjai, feje és zászlaja is rögzül, így a jelzéseik is látszanak
const REFN=17,rqA=new THREE.Quaternion(),rqB=new THREE.Quaternion();
function refRec(f,o){for(let i=0;i<refs.length;i++){const r=refs[i],a=r.arms[0].quaternion,b=r.arms[1].quaternion,p=o+i*REFN;f[p]=r.pos.x;f[p+1]=r.pos.z;f[p+2]=r.g.rotation.y;f[p+3]=r.ph;f[p+4]=a.x;f[p+5]=a.y;f[p+6]=a.z;f[p+7]=a.w;f[p+8]=b.x;f[p+9]=b.y;f[p+10]=b.z;f[p+11]=b.w;f[p+12]=r.elbows[0].rotation.x;f[p+13]=r.elbows[1].rotation.x;f[p+14]=r.head.rotation.y;f[p+15]=r.head.rotation.x;f[p+16]=(r.fh||0)+(r.sg?r.sg.k==='sub'?4:r.sg.k==='fwave'?2:0:0)}}
function refPlay(A,B,t,o){for(let i=0;i<refs.length;i++){const r=refs[i],p=o+i*REFN;if(p+REFN>A.length)return;const L=q=>A[p+q]+(B[p+q]-A[p+q])*t,s=t||A===B?Math.min(9,hyp(B[p]-A[p],B[p+1]-A[p+1])*60):0,q=gait(L(3),r.rs=(r.rs||0)+(s-(r.rs||0))*0.2),m=A[p+16],fh=m&1;r.sg=null;r.sq=[];r.pose=null;r.poseT=0;r.pos.x=L(0);r.pos.z=L(1);r.g.rotation.y=lerpA(A[p+2],B[p+2],t);r.ph=L(3);r.b.position.y=q.y;r.b.rotation.set(0.035+0.016*r.rs,0,0);
 for(const j of[0,1]){const c=p+4+j*4;r.legs[j].rotation.x=q.h[j];r.knees[j].rotation.x=q.k[j];rqA.set(A[c],A[c+1],A[c+2],A[c+3]);rqB.set(B[c],B[c+1],B[c+2],B[c+3]);r.arms[j].quaternion.copy(rqA.slerp(rqB,t));if(r.qa)r.qa[j].copy(rqA);r.elbows[j].rotation.x=L(12+j);if(r.fl){const z=r.fl[j];z.visible=j===fh;z.rotation.set(0,m&2?Math.sin(performance.now()*0.017)*0.8:0,m&4?(j?1.57:-1.57):0)}}
 if(r.fl)r.fh=fh;r.head.rotation.y=L(14);r.head.rotation.x=L(15)}}
