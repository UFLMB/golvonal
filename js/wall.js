// PITCH11 – Sorfal szabadrúgásnál: a közeli kapufát takarja, felugrik, és a labda tényleg megpattan rajta
let WL=null;
const wlHas=p=>!!WL&&WL.L.includes(p);
function wallSet(t,x,z){WL=null;if(TR||SO.on)return;const ad=AD[t],gx=ad*HW,d=hyp(gx-x,z);if(d>33||d<11||(gx-x)*ad<9.5)return;
 const n=d<21?5:d<26?4:3,sd=Math.sign(z)||(Math.random()<0.5?-1:1),dx=gx-x,dz=sd*(GW-0.1)-z,l=hyp(dx,dz),ux=dx/l,uz=dz/l,px=uz*ad*sd,pz=-ux*ad*sd; // merőleges, a kapu közepe felé
 const L=act(teams[1-t]).filter(p=>p.role!=='GK').sort((a,b)=>(b.h||1.8)-(a.h||1.8)||a.i-b.i).slice(0,n);
 L.forEach((p,i)=>{const q=i*0.54-0.22;p.pos.set(x+ux*9.15+px*q,0,z+uz*9.15+pz*q);p.dir.set(-ux,0,-uz);p.vel.set(0,0,0);p.wj=0;p.wd=0.09+Math.random()*0.09;p.ws=-9});
 for(const p of players)if(!p.out&&!L.includes(p)&&p.role!=='GK'&&p!==setTaker){const s=(p.pos.x-x)*ux+(p.pos.z-z)*uz,o=(p.pos.x-x)*px+(p.pos.z-z)*pz;if(s>0&&s<11.5&&o>-1.6&&o<n*0.54+1){p.pos.x+=ux*(12.5-s);p.pos.z+=uz*(12.5-s)}} // a labda és a sorfal között nem áll senki
 const g=teams[1-t][0];if(!g.out)g.pos.set(gx-ad*0.9,0,-sd*0.75);WL={L,t,ux,uz,px,pz,k:ball.kid||0,T:0}}
// Labdamenet közben: ugrás, és a testükön valódi megpattanás (magasság és oldaltávolság szerint)
function wallTick(dt){if(!WL)return;const W=WL,b=ball.pos,v=ball.vel;if(ball.owner){if(state==='play')WL=null;return}if(!ball.shot||(W.T+=dt)>1.1){WL=null;return}
 for(const p of W.L){if(p.out)continue;if(!p.wj&&W.T>p.wd){p.wj=1;if(Math.random()<0.85)p.jumpT=0.45}
  const s=(b.x-p.pos.x)*W.ux+(b.z-p.pos.z)*W.uz,o=p.ws;p.ws=s;if(!(o<0&&s>=0&&o>-3))continue;
  const e=Math.abs((b.x-p.pos.x)*W.px+(b.z-p.pos.z)*W.pz),j=p.jumpT>0?Math.sin((1-p.jumpT/0.45)*Math.PI)*0.5:0,H=(p.h||1.8);if(e>0.27+R||b.y>H+j+R*0.7||b.y<j-R)continue;
  const sp=v.length(),top=b.y>H+j-0.2,k=top?0.5:0.28;b.x-=W.ux*0.35;b.z-=W.uz*0.35;const a=rnd(-0.9,0.9);
  if(top)v.set(W.ux*sp*k+W.px*a*3,rnd(3,6.5),W.uz*sp*k+W.pz*a*3);else v.set(-W.ux*sp*k+W.px*a*sp*0.25,rnd(0.8,3.5),-W.uz*sp*k+W.pz*a*sp*0.25);
  ball.w.set(0,0,0);ball.kn=0;ball.kid=(ball.kid||0)+1;ball.kicker=p;ball.cool=0.35;ball.last=p;ball.lastTouch=p.team;ball.shot=top;ball.hd=true;ball.target=null;ball.fk=false;thud(0.6);say(top?'It clips the wall!':pick(['Straight into the wall!','The wall does its job.','Blocked by the wall!']));WL=null;return}}
