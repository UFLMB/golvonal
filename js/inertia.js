// PITCH11 – Tehetetlenség és kitámasztás: a letett láb a földhöz rögzül, a test lendülettel mozog fölötte (csak látvány)
const inA=new THREE.Vector3(),inB=new THREE.Vector3(),inQ=new THREE.Quaternion(),inR=new THREE.Quaternion();
// Láb adott irányba, w súllyal belekeverve a mostani tartásba
function legMix(p,i,w,...d){if(!p.knees||w<=0)return;const l=p.legs[i],k=p.knees[i],k0=k.rotation.x;inQ.copy(l.quaternion);legDir(p,i,...d);if(w<1){inR.copy(l.quaternion);l.quaternion.copy(inQ).slerp(inR,w);k.rotation.x=k0+(k.rotation.x-k0)*w}}
// A talp a pálya egy pontján marad (X,Z világ, y magasság); visszaadja, mennyire kellett volna túlnyúlnia
function legTo(p,i,X,Z,y,w){if(!p.knees)return 0;const b=p.b,h=(p.h||1.8)/1.8,a=0.45*h,c=0.46*h,r=p.g.rotation.y,cs=Math.cos(r),sn=Math.sin(r),dx=X-p.pos.x,dz=Z-p.pos.z;
 inA.set(dx*cs-dz*sn,y,dx*sn+dz*cs).sub(b.position).applyQuaternion(inQ.copy(b.quaternion).invert()).sub(p.legs[i].position);
 const L=inA.length(),d=clamp(L,0.35*h,(a+c)*0.997);inA.multiplyScalar(1/(L||1));const q=clamp((a*a+d*d-c*c)/(2*a*d),-1,1);inB.set(0,0,1).addScaledVector(inA,-inA.z).normalize();
 const s=Math.sqrt(1-q*q),tx=inA.x*q+inB.x*s,ty=inA.y*q+inB.y*s,tz=inA.z*q+inB.z*s;legMix(p,i,w,tx,ty,tz,inA.x*d-tx*a,inA.y*d-ty*a,inA.z*d-tz*a);return Math.max(0,L-(a+c))}
// A felsőtest rugósan követi a gyorsulást: induláskor előre-, fékezéskor hátradől, megálláskor kicsit túllendül
function inSpring(p,k,to,dt){const v=k+'v';let x=p[k]||0,u=p[v]||0;for(let n=Math.ceil(dt/0.017),h=dt/n;n-->0;){u+=((to-x)*150-u*14)*h;x+=u*h}p[k]=x;p[v]=u;return x}
// Éles irányváltásnál, fékezésnél a külső láb kitámaszt, a test befelé dől, a csípő lesüllyed
function plantTick(p,dt,ax,az){if(p.plC>0)p.plC-=dt;const s=hyp(p.vel.x,p.vel.z),K=(state==='play'||state==='menu'||state==='cine')&&p.knees&&!p.pose&&!(p.poseT>0)&&!(p.dvA>0)&&!(p.spA>0)&&!(p.kickT>0)&&!(p.trT>0)&&!(p.slideT>0)&&!(p.stun>0)&&!(p.fallT>0)&&!(p.stT>0)&&!(p.jumpT>0)&&!(p.hdW>0)&&!(p.acT>0);
 if(!K){p.plT=0;if(p.plQ>0&&p.plW>0.01){p.plW*=Math.exp(-dt*18);p.plY=0.08*p.plQ*p.plW;p.b.position.y-=p.plY}return}
 if(!(p.plT>0)){const fx=p.vel.x/(s||1),fz=p.vel.z/(s||1),e=1-Math.exp(-dt*22);p.plB=(p.plB||0)+(clamp(-(ax*fx+az*fz),-12,12)-(p.plB||0))*e;p.plL=(p.plL||0)+(clamp(ax*fz-az*fx,-12,12)-(p.plL||0))*e;if(p.plW>0.01){p.plW*=Math.exp(-dt*18);p.plY=0.08*p.plQ*p.plW;p.b.position.y-=p.plY}if(s<2.6||p.plC>0||p.plB<4.2&&Math.abs(p.plL)<5.2)return;const bx=-fx*Math.max(0,p.plB)+fz*p.plL,bz=-fz*Math.max(0,p.plB)-fx*p.plL,A=hyp(bx,bz)||1,x=bx/A,z=bz/A,side=x*p.dir.z-z*p.dir.x; // a láb a gyorsulással ellentétes oldalra kerül
  const cs=Math.cos(p.g.rotation.y),lx=x*cs-z*Math.sin(p.g.rotation.y);p.plI=Math.abs(side)>0.3?(lx>0?0:1):(Math.sin(p.ph)>0?1:0);const o=0.24+0.035*Math.min(s,8),t=0.1;p.plX=p.pos.x+p.vel.x*t-x*o;p.plZ=p.pos.z+p.vel.z*t-z*o;p.plD=p.plT=0.34;p.plC=0.95;p.plQ=clamp((A-4)/5,0.35,1)}
 const t=p.plD-p.plT;p.plT-=dt;const w=ez(t/0.11)*(1-ez((t-0.21)/0.13)),b=p.b,q=w*p.plQ;p.plW=w;p.plY=0.08*q;b.position.y-=p.plY;
 const far=legTo(p,p.plI,p.plX,p.plZ,0.05*(1-ez(t/0.11)),w);if(far>0.015&&t>0.11)p.plT=Math.min(p.plT,0.13);
 const o=p.plI?0:1,m=(r,k,v)=>{r[k]+=(v-r[k])*q*0.35};m(p.knees[o].rotation,'x',1.15);m(p.arms[0].rotation,'z',-0.75);m(p.arms[1].rotation,'z',0.75)}
