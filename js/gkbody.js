// PITCH11 – A kapus teste valódi akadály: a lövés csak ott áll meg, ahol keze, lába vagy törzse tényleg eléri, és semmin nem megy át
const GKB={C:[],A:new THREE.Vector3(),B:new THREE.Vector3(),q:[new THREE.Quaternion(),new THREE.Quaternion()],p:new THREE.Vector3(),n:new THREE.Vector3(),late:0,arm:0.66,v:11.5};
// Testrészek kapszulái a pályán: karok, kezek, combok, lábszárak, törzs, fej
function gkCaps(p){p.g.updateMatrixWorld(true);const k=(p.h||1.8)/1.8,C=GKB.C,A=GKB.A,B=GKB.B;C.length=0;const s=(o,a,q,b,r,n)=>{o.localToWorld(A.set(a[0],a[1],a[2]));q.localToWorld(B.set(b[0],b[1],b[2]));C.push([A.x,A.y,A.z,B.x-A.x,B.y-A.y,B.z-A.z,r,n])},z=[0,0,0];
 for(const i of[0,1]){s(p.arms[i],z,p.elbows[i],z,0.05,'arm');s(p.elbows[i],z,p.elbows[i],[0,-0.4*k,0.02],0.06,'hand');s(p.legs[i],z,p.knees[i],z,0.085,'leg');s(p.knees[i],z,p.knees[i],[0,-0.45*k,0.05],0.065,'leg')}s(p.b,[0,0.95*k,0],p.b,[0,1.42*k,0],0.17,'body');s(p.b,[0,1.68*k,0],p.b,[0,1.73*k,0],0.11,'body');return C}
// A labda egy képkocka alatti útja (P0 → most) mentén a legközelebbi testrész; d < 0: beleérne
function gkHit(p,P0){const b=ball.pos,C=gkCaps(p),dx=b.x-P0.x,dy=b.y-P0.y,dz=b.z-P0.z,N=Math.max(1,Math.ceil(hyp(hyp(dx,dz),dy)/0.05)),H={d:9,t:1,k:''};for(let i=1;i<=N;i++){const t=i/N,x=P0.x+dx*t,y=P0.y+dy*t,z=P0.z+dz*t;let hit=false;for(const c of C){const ax=x-c[0],ay=y-c[1],az=z-c[2],u=clamp((ax*c[3]+ay*c[4]+az*c[5])/(c[3]*c[3]+c[4]*c[4]+c[5]*c[5]||1),0,1),nx=ax-c[3]*u,ny=ay-c[4]*u,nz=az-c[5]*u,l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1e-4,d=l-c[6]-R;if(d<H.d){H.d=d;H.t=t;H.k=c[7];H.x=x;H.y=y;H.z=z;H.nx=nx/l;H.ny=ny/l;H.nz=nz/l;hit=d<0}}if(hit)break}return H}
// Mindkét kéz a labda felé nyúlik (w: mennyire írja felül a mozdulatot)
function gkArms(p,x,y,z,w){const k=(p.h||1.8)/1.8;p.g.updateMatrixWorld(true);const L=p.b.worldToLocal(GKB.p.set(x,y,z)).multiplyScalar(1/k);for(const i of[0,1]){const A=p.arms[i],E=p.elbows[i],q=GKB.q[i].copy(A.quaternion),e=E.rotation.x,s=i?1:-1;hd(p,i,L.x+s*0.09,L.y,L.z-0.03,s,-0.5,-0.4);GKB.q[1-i].copy(A.quaternion);A.quaternion.copy(q).slerp(GKB.q[1-i],w);E.rotation.x=e+(E.rotation.x-e)*w}}
function gkMissP(p,sp,cy,cz,offL,reach){return clamp(SV.miss+(p.spA>0?SP.miss:0)+(offL?0.13+0.5*Math.min(1,reach/1.3)**2:SV.cz*(Math.abs(cz)/GW)**2)+(cy>1.6?SV.cy:0)+(sp-20)*0.012+(86-(p.st.ref??p.st.gk))*0.01+(p===gkMine()&&!autoNow&&!ball.pen?gkMyMiss(p):0)+(ball.pen?(p.team===0&&penSel?0.05:SO.on?0.24:PENM):0)+(ball.fk?0.12*Math.abs(cz)/GW:0),0.02,ball.pen||ball.fk?0.85:0.6)}
// Egy lövés és a kapus: dönt, odaér, érintkezik. true: a labdával most történt valami
function gkShot(p,dt,P0){const b=ball.pos,v=ball.vel,w=ball.w,ad=AD[p.team],gx=-ad*HW,ln=(b.x-gx)*ad;let S=p.svS;if(!S||S.kid!==ball.kid||S.df!==ball.dfl&&S.st<3)S=p.svS={kid:ball.kid,df:ball.dfl,st:0,T:0};
 const live=ball.shot&&ball.lastTouch!==p.team;if(!live&&S.st<3||p.out||ln>10||ln<-0.5||hyp(b.x-p.pos.x,b.z-p.pos.z)>5.5)return false;S.T+=dt;const sp=v.length();
 const px=p.pos.x+ad*0.28,r=v.x*ad<-2&&(b.x-px)*ad>0?simTo(b,v.x,v.y,v.z,[w.x,w.y,w.z],px):null;
 if(live&&!S.st&&!(p.stun>0)&&v.x*ad<-2&&!goesWide()){const lat=Math.abs((r?r.z:b.z)-p.pos.z),y=r?r.y:b.y,me=p===gkMine()&&!autoNow&&!ball.pen;let ok=hyp(b.x-p.pos.x,b.z-p.pos.z)<gkReach(p,b.y)&&b.y<(p.jumpT>0?3.1:2.7);
  if(!ok&&!me&&r&&r.t<0.5&&y<2.7)ok=lat<SV.base+(p.spA>0?SP.reach:0)+(p.st.gk-80)*0.012+(p.diveT>0?SV.dive*clamp((0.9-p.diveT+r.t)/SV.dt,0,1):0)-(y>1.7?SV.hi:0);
  if(ok){const g=simTo(b,v.x,v.y,v.z,[w.x,w.y,w.z],gx),offL=(p.pos.x-gx)*ad>2.2,cz=g?g.z:b.z,cy=g?g.y:b.y;S.st=Math.random()<gkMissP(p,sp,cy,cz,offL,Math.abs((offL?b.z:cz)-p.pos.z))?2:1}}
 if(S.st===1){const X=r?px:b.x,Y=r?r.y:b.y,Z=r?r.z:b.z,t=r?r.t:0,k=(p.h||1.8)/1.8,lat=Math.abs(Z-p.pos.z);
  const act=ball.pen||ball.sT>=(ball.sD<8?Math.min(p.rt,0.1):p.rt);if(act&&!(p.dvA>0)&&!(p.spA>0)){if(ball.sD<8&&lat<SP.w){if(t<0.4)gkSpread(p,Z,Y)}else if(lat>0.75&&t<0.5)gkDive(p,Z,Y);else if(t<0.3){if(Y>2.05*k&&!(p.jumpT>0))p.jumpT=0.45;else if(Y<0.95&&!(p.acT>0))act1(p,'catchL',0.6)}}
  if(S.y)p.b.position.y+=S.y; // a magas labdáért följebb nyúlik
  p.g.updateMatrixWorld(true);p.arms[0].getWorldPosition(GKB.A);p.arms[1].getWorldPosition(GKB.B);let sy=(GKB.A.y+GKB.B.y)/2;{const up=clamp(Y-sy-0.45*k,0,0.55-(S.y||0)),m=Math.min(up,4.5*dt);S.y=(S.y||0)+m;p.b.position.y+=m;sy+=m}const sz=(GKB.A.z+GKB.B.z)/2,dz=Z-sz,dy=Math.min(Math.abs(Y-sy),0.62*k),need=Math.abs(dz)-Math.sqrt(Math.max(0.01,(GKB.arm*k)**2-dy*dy));
  if(need>0&&(act||t<0.12)){const m=Math.min(need+0.03,GKB.v*dt,(need+0.03)*dt/Math.max(t-0.03,dt));p.pos.z+=Math.sign(dz)*m}
  if(t<0.22)gkArms(p,X,Y,Z,clamp(1.15-t/0.2,0,1))}
 if(!S.st&&!live)return false;const H=gkHit(p,P0),near=!r||r.t<=dt*1.3;
 if(S.st===1&&(H.d<0.08||near)){if(H.d<0.38){b.set(H.x,Math.max(R,H.y),H.z);S.st=3;S.T=0;GKB.last=H.d;gkSave(p,sp,1);return true}S.st=2;GKB.late++;if(GKB.L)GKB.L.push([+H.d.toFixed(2),+(b.z-p.pos.z).toFixed(2),+b.y.toFixed(2),+p.dvA.toFixed(2),+p.dvS?.toFixed?.(1),+S.T.toFixed(2),p.spA>0?1:0])}
 if(H.d<0){const vn=v.x*H.nx+v.y*H.ny+v.z*H.nz;b.set(H.x-H.nx*H.d,Math.max(R,H.y-H.ny*H.d),H.z-H.nz*H.d);if(vn<0){
   if(S.st===3){v.x-=1.3*vn*H.nx;v.y-=1.3*vn*H.ny;v.z-=1.3*vn*H.nz;return true}
   if(H.k==='body'||H.k==='leg'){v.x-=1.4*vn*H.nx;v.y-=1.4*vn*H.ny;v.z-=1.4*vn*H.nz;S.st=3;S.T=0;gkSave(p,sp,2);return true}
   // csak belekap: lassul, irányt vált, de mehet tovább
   v.x-=1.05*vn*H.nx;v.y-=1.05*vn*H.ny;v.z-=1.05*vn*H.nz;const s=v.length()||1;v.multiplyScalar(sp*0.74/s);if(v.x*ad>-sp*0.35&&ln>0.2)v.x=-ad*sp*rnd(0.35,0.5);w.set(0,0,0);ball.hd=true;thud(0.4);if(!S.g){S.g=1;say(`${p.name} gets a hand to it!`,true)}return true}}
 return false}
