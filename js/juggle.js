// PITCH11 – Dekázás: a labda a gravitáció szerint repül, a láb pedig pontosan oda ér, ahová leesik
const JG_G=9.81,jgV=new THREE.Vector3(),JGK={f:[-0.62,0.30],t:[-1.32,1.45],h:[0,0]}; // csukló nélküli láb: [comb, térd] az érintés pillanatában
const jgS=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
// Hol van a rüszt, a comb vagy a homlok, ha a láb az érintési helyzetben áll?
function jgPoint(p,q){const s=(p.h||1.8)/1.8,i=q.s,L=p.legs[i],K=p.knees[i],a=[L.rotation.x,L.rotation.z,K.rotation.x],b=p.b,o=[b.rotation.x,b.rotation.z,b.position.x,b.position.y];b.rotation.x=0.06;b.rotation.z=0;b.position.x=0;b.position.y=0;p.g.position.copy(p.pos);if(q.k!=='h'){L.rotation.x=JGK[q.k][0];L.rotation.z=0;K.rotation.x=JGK[q.k][1]}p.g.updateMatrixWorld(true);
 if(q.k==='f')K.localToWorld(jgV.set(0,-0.40*s,0.15*s));else if(q.k==='t')L.localToWorld(jgV.set(0,-0.33*s,0.085*s));else{p.head.getWorldPosition(jgV);const y=p.g.rotation.y;jgV.x+=Math.sin(y)*0.1;jgV.z+=Math.cos(y)*0.1;jgV.y+=0.10*s}
 if(q.k==='f')jgV.y+=R*0.86;else jgV.y+=R*0.95;const y=p.g.rotation.y;if(q.k==='f'){jgV.x+=Math.sin(y)*0.03;jgV.z+=Math.cos(y)*0.03}
 L.rotation.x=a[0];L.rotation.z=a[1];K.rotation.x=a[2];b.rotation.x=o[0];b.rotation.z=o[1];b.position.x=o[2];b.position.y=o[3];const j=q.k==='h'?0.02:0.035;return[jgV.x+rnd(-j,j),jgV.y,jgV.z+rnd(-j,j)]}
// A következő érintés: többnyire váltott lábbal, néha comb vagy fej
function jgNext(j){const l=j.to;j.n++;const r=Math.random();if(l.k==='h')return{k:'t',s:j.n%2};if(l.k==='t')return r<0.45?{k:'t',s:1-l.s}:{k:'f',s:r<0.75?1-l.s:l.s};if(j.n>5&&r<0.09&&l.k==='f')return{k:'h',s:l.s};if(r<0.24)return{k:'t',s:1-l.s};return{k:'f',s:r<0.42?l.s:1-l.s}}
function jgFly(p,j){j.from=j.to;j.A=j.B||jgPoint(p,j.from);j.to=j.nx;j.nx=jgNext(j);j.B=jgPoint(p,j.to);const up=j.to.k==='h'?0.34:j.to.k==='t'?rnd(0.2,0.42):j.from.k==='f'?rnd(0.36,0.72):rnd(0.1,0.22),top=Math.max(j.A[1],j.B[1])+up;j.vy=Math.sqrt(2*JG_G*(top-j.A[1]));j.D=j.vy/JG_G+Math.sqrt(2*(top-j.B[1])/JG_G);j.t=0;j.sp=j.from.k==='f'?-rnd(5,11):rnd(-3,3)}
function juggle(p,dt){let j=p.jg;const re=!j||hyp(j.x-p.pos.x,j.z-p.pos.z)>0.05||Math.abs(wrapA(j.y-p.g.rotation.y))>0.05;if(re){j=p.jg={n:0,to:{k:'f',s:1},nx:{k:'f',s:1},x:p.pos.x,z:p.pos.z,y:p.g.rotation.y,sw:0,L:[[0,0.1],[0,0.1]],a:[0,0],hx:0.3};j.nx=jgNext(j);jgFly(p,j)}
 j.t+=dt;let hit=0;if(j.t>=j.D){const o=j.t-j.D;jgFly(p,j);j.t=o;hit=1;if(state==='menu'&&typeof thud==='function')j.th=1}
 const t=j.t,u=t/j.D,y=p.g.rotation.y,fx=Math.sin(y),fz=Math.cos(y);ball.pos.set(j.A[0]+(j.B[0]-j.A[0])*u,j.A[1]+j.vy*t-JG_G/2*t*t,j.A[2]+(j.B[2]-j.A[2])*u);ball.vel.set((j.B[0]-j.A[0])/j.D,j.vy-JG_G*t,(j.B[2]-j.A[2])/j.D);bm.rotateOnWorldAxis(jgV.set(fz,0,-fx),j.sp*dt);
 // lábak: emelés az érkezés előtt, lendület az érintés után, közben a másik láb tart
 const left=j.D-t,ld=j.to.k==='t'?0.34:0.27,rise=left<ld?jgS(1-left/ld):0,tail=j.from.k==='t'?0.34:0.30,fall=t<tail?1-jgS(Math.max(0,t-0.05)/(tail-0.05)):0,W=[0,0],S=[[-0.03,0.13],[-0.03,0.13]];
 const lift=(q,w,pre)=>{if(q.k==='h')return;const K=JGK[q.k],over=pre?0:Math.sin(clamp(t/0.12,0,1)*Math.PI)*0.10;S[q.s]=[-0.03+(K[0]+0.03)*w-over,0.13+(K[1]-0.13)*w+(q.k==='f'?Math.sin(w*Math.PI)*(pre?0.62:0.34):0)];W[q.s]=Math.max(W[q.s],w)};
 if(fall>0)lift(j.from,fall,false);if(rise>0&&(j.to.s!==j.from.s||rise>=W[j.to.s]||j.to.k==='h'))lift(j.to,rise,true);
 const hd=j.to.k==='h'?rise:j.from.k==='h'?fall:0,bal=W[1]-W[0],f=1-Math.exp(-dt*42),fs=1-Math.exp(-dt*9),b=p.b,T=scT;j.sw+=(bal-j.sw)*fs;const bend=0.10+0.10*Math.max(W[0],W[1])+hd*0.22*Math.sin(clamp(left/ld,0,1)*Math.PI);
 for(const i of[0,1]){const s=S[i],o=1-W[i],h=s[0]-bend*0.55*o,k=s[1]+bend*o;j.L[i][0]+=(h-j.L[i][0])*f;j.L[i][1]+=(k-j.L[i][1])*f;p.legs[i].rotation.set(j.L[i][0],0,(i?1:-1)*(0.05+0.03*W[i])-j.sw*0.045);p.knees[i].rotation.x=j.L[i][1]}
 b.rotation.set(0.05+0.05*Math.max(W[0],W[1])-hd*0.14,j.sw*0.10,j.sw*0.055);b.position.set(-j.sw*0.045*fz,-0.012-bend*0.09+(j.from.k==='h'&&t<0.2?Math.sin(t/0.2*Math.PI)*0.05:0),j.sw*0.045*fx*0);
 // karok: oldalt egyensúlyoznak, a rúgó lábbal ellentétesen lendülnek
 for(const i of[0,1]){const m=i?1:-1,sw=(i?-1:1)*j.sw;p.arms[i].rotation.set(-0.12-0.38*sw+0.05*Math.sin(T*2.1+i*2),0,m*(0.52+0.16*Math.abs(j.sw)+0.05*Math.sin(T*1.7+i)));p.elbows[i].rotation.x=-0.62-0.2*Math.max(0,sw)+0.06*Math.sin(T*2.6+i)}
 // a szeme végig a labdán
 if(p.head){const hy=(p.h||1.8)*0.93,dy=hy-ball.pos.y,dx=(ball.pos.x-p.pos.x)*fx+(ball.pos.z-p.pos.z)*fz,sx=(ball.pos.x-p.pos.x)*fz-(ball.pos.z-p.pos.z)*fx,q=clamp(Math.atan2(dy,Math.max(0.35,dx+0.15))*0.62,-0.45,0.72);j.hx+=(q-j.hx)*(1-Math.exp(-dt*12));p.head.rotation.set(j.hx,clamp(sx*0.9,-0.4,0.4),0)}
 return hit}
