# PITCH11 keret-generátor: a játékoslistából (PDF-szöveg) kitalált klubokba osztott keretet készít (JSON).
import re,json,random,sys
txt=open(sys.argv[1],encoding='utf-8').read().replace('\n',' ')
EV='FIRST PULSE|Open Tournament|SUMMER STARS|GOLDEN SEASON|THE FIRST LINEUP'
recs=re.split(r'(?=\b(?:FP|OPT|SS|GS|TFL)\d+\s*(?:%s))'%EV,txt)[1:]
POS='GK|CB|LB|RB|LWB|RWB|CDM|CM|CAM|LM|RM|LW|RW|ST|CF'
CAT='Forward|Defender|Midfielder|Goalkeeper|DEFENDER|MIDFIELD|ATTACKER|GOALKEEPER'
UP=r"([A-ZÀ-ÖØ-Þ0-9ŠŽČĆĐĞİŞŁŃŚŹŻÝŘĚŮĘĄŐŰ'\.\- ]+)$"
P={}
for r in recs:
    m=re.search(r'\s(\d{2,3})\s+(%s)\s+(%s)'%(POS,CAT),r)
    if not m: continue
    pre=re.sub(r'^\S+\s*(?:%s)'%EV,'',r[:m.start()]).strip()
    u=re.search(UP,pre); cn=(u.group(1) if u else pre.split()[-1]).strip(" -")
    rest=r[m.end():]
    d=re.search(r'(\d\d\.\d\d\.\d{4})\s*(\d{3})\s+(\d{2,3})\s+(Left|Right)',rest)
    if not d: continue
    legend='Legend / Icon' in rest[:d.start()]
    nc=rest[:d.start()].strip()
    MW=['Northern Ireland','Ivory Coast','Czech Republic','Bosnia & Herzegovina','DR Congo','South Korea','New Zealand']
    nat=next((x for x in MW if nc.startswith(x)),nc.split(' ')[0]);club=nc[len(nat):].strip()
    nums=[float(x) for x in re.findall(r'(?<![\w/])\d+(?:\.\d+)?(?![\w.])',rest[rest.find('.png')+4:])]
    rating=int(m.group(1));pos=m.group(2)
    if pos=='GK':
        if len(nums)<13: continue
        n=nums[:13];st=dict(pac=n[0],sho=40,pas=n[11],dri=50,df=40,phy=60,gk=round((n[3]+n[5]+n[7]+n[9])/4))
    else:
        if len(nums)<30: continue
        n=nums[:30];st=dict(pac=n[0],sho=n[3],pas=n[9],dri=n[15],df=n[21],phy=n[26],gk=20)
    key=d.group(1)
    rec=dict(cn=cn,club=club,rating=rating,pos=pos,h=int(d.group(2)),w=int(d.group(3)),legend=legend,st={k:int(round(v)) for k,v in st.items()})
    if key not in P or P[key]['rating']<rating: P[key]=rec
pl=list(P.values())
def nice(s):
    low={'de','van','da','dos','di','der','del','la','le'}
    out=[]
    for i,w in enumerate(s.lower().split()):
        w='-'.join(x[:1].upper()+x[1:] for x in w.split('-'))
        if i and w.lower() in low: w=w.lower()
        if w.startswith('Mc') and len(w)>2: w='Mc'+w[2].upper()+w[3:]
        out.append(w)
    return ' '.join(out)
GROUP={'GK':'GK','CB':'CB','LB':'LB','LWB':'LB','RB':'RB','RWB':'RB','CDM':'M','CM':'M','CAM':'M','LM':'LW','RM':'RW','LW':'LW','RW':'RW','ST':'ST','CF':'ST'}
NEED=[('GK',1),('LB',1),('CB',2),('RB',1),('M',3),('LW',1),('ST',1),('RW',1)]
CLUBS=[('Budapest Kék','BPK',0x1f5fd1,0x0d2a66,0xffffff),('Vörös Sasok','VSA',0xd1342f,0xffffff,0xffffff),('Zöld Hullám','ZHU',0x1c9a52,0x0e3d22,0xffffff),('Arany Oroszlánok','ARO',0xe8b923,0x111111,0x111111),
('Fekete Farkasok','FFA',0x252525,0x252525,0xffffff),('Lila Villám','LIV',0x7a3cc7,0x2c1250,0xffffff),('Fehér Hattyúk','FHA',0xf2f2f2,0xf2f2f2,0x1f5fd1),('Szürke Sólymok','SZS',0x7d8794,0x2e333a,0xffffff),
('Narancs Tigrisek','NTI',0xf07a1a,0x111111,0x111111),('Égkék Delfinek','ÉDE',0x6cb4ee,0xffffff,0x0d2a66),('Bordó Bikák','BBI',0x7a1f2b,0xffffff,0xffffff),('Türkiz Vitorlások','TVI',0x1aa7a0,0x0c3b39,0xffffff)]

def norm(c):
    t=[w for w in re.sub(r'[-.]',' ',c.lower()).split() if w not in {'fc','cf','afc','ssc','as','osc','bc','sc','us','cd','rcd'}]
    k=' '.join(t);return {'athletic bilbao':'athletic club','rennes':'stade rennais','al hilal':'al hilal'}.get(k,k)
NAMES={'real madrid':('Madrid Fehér','MFE',0xf4f4f4,0xf4f4f4,0x1a1a6e),'barcelona':('Katalónia Kék-Bordó','KKB',0x1d3e8f,0x7a1f3d,0xffd400),'manchester city':('Manchester Égkék','MÉK',0x6cb4ee,0xffffff,0x0d2a66),
 'paris saint germain':('Párizs Kék','PKÉ',0x1b2a55,0x1b2a55,0xffffff),'arsenal':('Észak-London Piros','ÉLP',0xd1342f,0xffffff,0xffffff),'liverpool':('Merseyside Piros','MSP',0xc8102e,0xc8102e,0xffffff),
 'bayern munich':('München Piros','MÜP',0xdc052d,0xdc052d,0xffffff),'manchester united':('Manchester Piros','MAP',0xda291c,0xffffff,0xffffff),'inter milan':('Milánó Kék-Fekete','MKF',0x0a3d91,0x111111,0xffffff),
 'juventus':('Torinó Fekete-Fehér','TFF',0x1a1a1a,0xffffff,0xffffff),'tottenham hotspur':('Észak-London Fehér','ÉLF',0xf2f2f2,0x132257,0x132257),'chelsea':('Nyugat-London Kék','NLK',0x034694,0x034694,0xffffff),
 'ac milan':('Milánó Piros-Fekete','MPF',0xc8102e,0x111111,0xffffff),'atlético madrid':('Madrid Piros-Fehér','MPF',0xcb3524,0x1c2c5b,0xffffff),'newcastle united':('Tyneside Fekete-Fehér','TYF',0x111111,0x111111,0xffffff),
 'nottingham forest':('Nottingham Piros','NOP',0xdd0000,0xffffff,0xffffff),'legend / icon':('Legendák XI','LEG',0xc9a24a,0x111111,0x111111)}
SPARE=[('Arany Oroszlánok','ARO',0xe8b923,0x111111,0x111111),('Zöld Hullám','ZHU',0x1c9a52,0x0e3d22,0xffffff),('Lila Villám','LIV',0x7a3cc7,0x2c1250,0xffffff),('Narancs Tigrisek','NTI',0xf07a1a,0x111111,0x111111),('Türkiz Vitorlások','TVI',0x1aa7a0,0x0c3b39,0xffffff),('Budapest Kék','BPK',0x1f5fd1,0x0d2a66,0xffffff)]
ALLST=[('Világválogatott Kelet','VVK',0x7d8794,0x2e333a,0xffffff),('Világválogatott Nyugat','VVN',0xe0e4ea,0x30343c,0x111111),('Világválogatott Észak','VVÉ',0x2e6b8a,0x0f2a38,0xffffff),('Világválogatott Dél','VVD',0xb5651d,0x3a1f08,0xffffff)]
SUR=['Kovács','Szabó','Tóth','Nagy','Horváth','Varga','Kiss','Molnár','Németh','Farkas','Balogh','Papp','Takács','Juhász','Mészáros','Simon','Rácz','Fekete','Török','Fehér','Balázs','Gál','Szűcs','Pintér','Fodor','Szalai','Sipos','Lukács','Bíró','Király']
random.seed(11)
for p in pl: p['ck']=norm(p['club']) if not p['legend'] else 'legend / icon'
by={}
for p in pl: by.setdefault(p['ck'],[]).append(p)
ALT={'LB':['RB','CB'],'RB':['LB','CB'],'CB':['LB','RB','M'],'M':['CB','LW','RW'],'LW':['RW','ST','M'],'RW':['LW','ST','M'],'ST':['LW','RW','M'],'GK':[]}
def build(ps,meta):
    pool={g:sorted([p for p in ps if GROUP[p['pos']]==g],key=lambda p:-p['rating']) for g in set(GROUP.values())}
    start={g:[] for g,_ in NEED}
    for g,cnt in NEED:
        for k in range(cnt):
            src=next((s for s in [g]+ALT[g] if pool.get(s)),None)
            start[g].append(pool[src].pop(0) if src else None)
    bench=sorted([p for v in pool.values() for p in v],key=lambda p:-p['rating'])
    return dict(meta=meta,start=start,bench=bench)
teams=[];spare=list(SPARE);rest=[]
for k,ps in sorted(by.items(),key=lambda kv:-len(kv[1])):
    if len(ps)>=5:
        meta=NAMES.get(k) or (spare.pop(0) if spare else None)
        if meta: teams.append(build(ps,meta));continue
    rest+=ps
rest.sort(key=lambda p:-p['rating']);NA=max(1,min(4,round(len(rest)/16)));grp=[[] for _ in range(NA)]
for i,p in enumerate(rest):
    r_,k=divmod(i,NA);grp[k if r_%2==0 else NA-1-k].append(p)
for i,g in enumerate(grp):teams.append(build(g,ALLST[i]))
CEL={('RONALDO',):'Ugrás forgással',('MESSI',):'Égre mutatás',('MBAPPÉ',):'Karba tett kéz',('VINI JR.','JUNIOR'):'Szögletzászló-tánc',('BELLINGHAM',):'Repülő',('GYÖKERES',):'Maszk',('PALMER',):'Fázós',('RICHARLISON',):'Szögletzászló-tánc'}
def cel(cn):
    for ks,v in CEL.items():
        if cn in ks: return v
NUMS={'GK':[1],'LB':[3],'CB':[4,5],'RB':[2],'M':[6,8,10],'LW':[11],'ST':[9],'RW':[7]}
ORDER=['GK','LB','CB','RB','M','LW','ST','RW']  # slot sorrend: GK, D(bal..jobb), M, F(bal, közép, jobb)
ROLE={'GK':'GK','LB':'D','CB':'D','RB':'D','M':'M','LW':'F','ST':'F','RW':'F'}
def rec(p,role,num):
    s=p['st'];bmi=p['w']/(p['h']/100)**2
    return dict(role=role,name=nice(p['cn'])[:18],num=num,legend=p['legend'],pos=p['pos'],club=('Legenda' if p['legend'] else p['club']),
      st={'pac':s['pac'],'sho':s['sho'],'pas':s['pas'],'dri':s['dri'],'def':s['df'],'phy':s['phy'],'gk':s['gk'],'ovr':p['rating']},
      look=dict(h=round(p['h']/100,2),bd=round(min(1.2,max(0.85,0.85+(bmi-21)*0.06)),2),**({'cel':cel(p['cn'])} if cel(p['cn']) else {})))
def filler(role,base,num):
    v=lambda b:max(30,min(95,round(base+b+random.uniform(-5,5))))
    st={'GK':dict(pac=v(-25),sho=v(-40),pas=v(-15),dri=v(-30),df=v(-20),phy=v(-5),gk=v(2)),'D':dict(pac=v(-4),sho=v(-20),pas=v(-4),dri=v(-8),df=v(5),phy=v(3),gk=20),
        'M':dict(pac=v(-2),sho=v(-4),pas=v(5),dri=v(2),df=v(-8),phy=v(-2),gk=20),'F':dict(pac=v(4),sho=v(5),pas=v(-3),dri=v(3),df=v(-28),phy=v(-2),gk=20)}[role]
    st['def']=st.pop('df');st['ovr']=base
    return dict(role=role,name=random.choice(SUR),num=num,filler=True,club='',st=st,look={})
out=[]
for T in teams:
    sq=T['start'];r=[];real=[p for v in sq.values() for p in v if p];base=round(sum(p['rating'] for p in real)/len(real))-6
    for g in ['GK','LB','CB','RB','M','LW','ST','RW']:
        for j,p in enumerate(sq[g]):
            num=NUMS[g][j] if j<len(NUMS[g]) else 30+len(r)
            r.append(rec(p,ROLE[g],num) if p else filler(ROLE[g],base,num))
    b=[rec(p,{'GK':'GK','CB':'D','LB':'D','RB':'D','M':'M','LW':'F','RW':'F','ST':'F'}[GROUP[p['pos']]],12+j) for j,p in enumerate(T['bench'])]
    if not any(x['role']=='GK' for x in b):b.append(filler('GK',base,12+len(b)))
    while len(b)<5:b.append(filler(['D','M','F','M'][len(b)%4],base,12+len(b)))
    n,s_,c,sh,nm=T['meta'];ovr=round(sum(x['st']['ovr'] for x in r)/11)
    out.append(dict(n=n,s=s_,c=c,sh=sh,num=nm,ovr=ovr,roster=r,bench=b[:16]))
out.sort(key=lambda c:-c['ovr'])
json.dump(out,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(recs),'kártya,',len(pl),'egyedi játékos,',sum(len(c['roster'])+len(c['bench']) for c in out),'beosztva,',sum(p['legend'] for p in pl),'legenda')
print([ (c['s'],c['ovr'],len(c['roster']),len(c['bench'])) for c in out])
print([(c['s'],c['ovr'],sum(1 for x in c['roster'] if x.get('filler'))) for c in out])
