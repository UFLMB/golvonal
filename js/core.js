// PITCH11 – Alapok: állandók, segédfüggvények, csapatok, jelenet, fények
const W=105,H=68,HW=W/2,HH=H/2,GW=3.66,GH=2.44,R=0.11,AD=[1,-1];
const $=i=>document.getElementById(i),rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,pick=a=>a[Math.floor(Math.random()*a.length)];
const touch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
// Az 1.04–1.05-ben átnevezett klubok a meglévő mentésekben is átíródnak
try{const M={'Helsinki Ice':'Munich Red','Dublin Harps':'Dortmund Yellow-Black','Krakow Dragons':'Leipzig White-Red','Bucharest Wolves':'Stuttgart White','Oslo Fjord':'Birmingham Claret','Stockholm Lights':'Madrid Red-White','Kyiv Domes':'London Blue','Basel Rhine':'Rome Red-Gold','Zurich Peaks':'Castellon Yellow','Leeds Roses':'Tyneside Black-White','Belgrade Falcons':'Leverkusen Red-Black','Zagreb Foxes':'Lisbon Red','Antwerp Diamonds':'Istanbul Yellow-Navy','Copenhagen Harbour':'Como Lake Blue'};for(const k of['pitch11_comp','pitch11_car','pitch11_pcar','pitch11_ccar','pitch11_live']){const s=localStorage.getItem(k);if(!s)continue;let t=s;for(const o in M)t=t.split(o).join(M[o]);if(t!==s)localStorage.setItem(k,t)}}catch(e){}
// Kitalált csapatok
const CLUBS=[
 {n:'Budapest Blue',s:'BPB',c:0x1f5fd1,sh:0x0d2a66,num:0xffffff,ovr:84},
 {n:'Red Eagles',s:'RED',c:0xd1342f,sh:0xffffff,num:0xffffff,ovr:82},
 {n:'Green Wave',s:'GRW',c:0x1c9a52,sh:0x0e3d22,num:0xffffff,ovr:79},
 {n:'Golden Lions',s:'GOL',c:0xe8b923,sh:0x111111,num:0x111111,ovr:87},
 {n:'Black Wolves',s:'BLW',c:0x252525,sh:0x252525,num:0xffffff,ovr:80},
 {n:'Purple Lightning',s:'PUL',c:0x7a3cc7,sh:0x2c1250,num:0xffffff,ovr:76},
 {n:'White Swans',s:'WSW',c:0xf2f2f2,sh:0xf2f2f2,num:0x1f5fd1,ovr:83}];
{try{const R=ROSTER;if(R&&R.length>1){CLUBS.length=0;CLUBS.push(...R)}}catch(e){}}
const DIFFS=[{n:'Amateur',think:0.5,tk:0.6,skill:0.02,smart:0},{n:'Professional',think:0.32,tk:1.0,skill:0.05,smart:1},{n:'World Class',think:0.2,tk:1.5,skill:0.08,smart:2},{n:'Legendary',think:0.12,tk:2.1,skill:0.12,smart:3}];
const SUR=['Kovács','Szabó','Tóth','Nagy','Horváth','Varga','Kiss','Molnár','Németh','Farkas','Balogh','Papp','Takács','Juhász','Lakatos','Mészáros','Oláh','Simon','Rácz','Fekete','Szilágyi','Török','Fehér','Balázs','Gál','Szűcs','Kocsis','Pintér','Fodor','Szalai','Sipos','Magyar','Lukács','Gulyás','Bíró','Király','Katona','László','Vass','Bognár'];
let D=DIFFS[1],MATCH=240,formKey='433',benches=[[],[]],subsLeft=[5,5],aiSubStage=0,prevState='play';
const FORMS={'433':[['D',-35,-22],['D',-37,-8],['D',-37,8],['D',-35,22],['M',-22,-14],['M',-24,0],['M',-22,14],['F',-9,-20],['F',-3,0],['F',-9,20]],
'442':[['D',-35,-22],['D',-37,-8],['D',-37,8],['D',-35,22],['M',-22,-22],['M',-24,-7],['M',-24,7],['M',-22,22],['F',-6,-6],['F',-4,6]],
'4231':[['D',-35,-22],['D',-37,-8],['D',-37,8],['D',-35,22],['M',-26,-8],['M',-26,8],['M',-14,-18],['M',-15,0],['M',-14,18],['F',-4,0]],
'352':[['D',-37,-14],['D',-38,0],['D',-37,14],['M',-22,-26],['M',-24,-10],['M',-26,0],['M',-24,10],['M',-22,26],['F',-6,-7],['F',-6,7]],
'532':[['D',-33,-26],['D',-37,-12],['D',-38,0],['D',-37,12],['D',-33,26],['M',-22,-14],['M',-24,0],['M',-22,14],['F',-6,-7],['F',-6,7]]},AIF=['433','442','4231','352','532'];
const FN={'433':'4-3-3','442':'4-4-2','4231':'4-2-3-1','352':'3-5-2','532':'5-3-2'};
const formOf=k=>FORMS[k]||FORMS['433'];
CLUBS.forEach((c,i)=>{const o=`<option value="${i}">${c.n} (${c.ovr})</option>`;$('sh').insertAdjacentHTML('beforeend',o);$('sa').insertAdjacentHTML('beforeend',o)});$('sa').value=1;
for(const k in FN){const o=`<option value="${k}">${FN[k]}</option>`;$('sf').insertAdjacentHTML('beforeend',o)}
DIFFS.forEach((d,i)=>$('sd').insertAdjacentHTML('beforeend',`<option value="${i}">${d.n}</option>`));$('sd').value=1;

const scene=new THREE.Scene();scene.background=new THREE.Color(0x0a0e18);scene.fog=new THREE.Fog(0x1a2338,120,360);
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;var DR={pr:Math.min(devicePixelRatio,2),cap:2,min:1.4,acc:0,n:0,cool:3,lite:false,q:'high',bad:0,no:0,was:0,top:0};
// Közvetítés-szerű színezés a rajzolás részeként (nincs külön képmenet): filmes görbe, visszafogott zöldek, hűvös árnyék, meleg csúcsfény
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',`vec3 CustomToneMapping(vec3 c){c*=toneMappingExposure;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
 float l=dot(c,vec3(.2126,.7152,.0722)),g=max(0.,c.g-max(c.r,c.b));c.g-=g*.26;c.r+=g*.05;c.b+=g*.05;c=mix(vec3(l),c,1.05);
 c+=mix(vec3(-.006,.002,.022),vec3(.022,.010,-.016),smoothstep(.08,.75,l))*smoothstep(0.,.05,l);return clamp(c,0.,1.);}`);ren.toneMapping=THREE.CustomToneMapping;ren.toneMappingExposure=0.86;
document.body.prepend(ren.domElement);
const cam=new THREE.PerspectiveCamera(45,1,0.5,500);
function resize(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
scene.add(new THREE.HemisphereLight(0xd3dcff,0x26331f,0.52));
const sun=new THREE.DirectionalLight(0xfff3da,0.78);sun.position.set(30,70,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-34,right:34,top:27,bottom:-27,near:20,far:170});sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.02;sun.shadow.radius=1.6;scene.add(sun);scene.add(sun.target);const fill=new THREE.DirectionalLight(0xe8eeff,0.25);fill.position.set(-40,60,-30);scene.add(fill);
const Mt=c=>new THREE.MeshLambertMaterial({color:c}),Ms=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85,metalness:0}),Mb=c=>new THREE.MeshBasicMaterial({color:c});
