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
    nums=[float(x) for x in re.findall(r'(?<![\w/])\d+(?:\.\d+)?(?![\w.])',rest[rest.find('.png')+4:])]
    rating=int(m.group(1));pos=m.group(2)
    if pos=='GK':
        if len(nums)<13: continue
        n=nums[:13];st=dict(pac=n[0],sho=40,pas=n[11],dri=50,df=40,phy=60,gk=round((n[3]+n[5]+n[7]+n[9])/4))
    else:
        if len(nums)<30: continue
        n=nums[:30];st=dict(pac=n[0],sho=n[3],pas=n[9],dri=n[15],df=n[21],phy=n[26],gk=20)
    key=d.group(1)
    rec=dict(cn=cn,rating=rating,pos=pos,h=int(d.group(2)),w=int(d.group(3)),legend=legend,st={k:int(round(v)) for k,v in st.items()})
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
NC=len(CLUBS);squads=[{'start':{g:[] for g,_ in NEED},'bench':[]} for _ in range(NC)]
pool={g:sorted([p for p in pl if GROUP[p['pos']]==g],key=lambda p:-p['rating']) for g in set(GROUP.values())}
ALT={'LB':['RB','CB'],'RB':['LB','CB'],'CB':['LB','RB','M'],'M':['CB','LW','RW'],'LW':['RW','ST','M'],'RW':['LW','ST','M'],'ST':['LW','RW','M'],'GK':[]}
for g,cnt in NEED:
    for k in range(cnt):
        order=list(range(NC)) if k%2==0 else list(range(NC))[::-1]
        for ci in order:
            src=next((s for s in [g]+ALT[g] if pool[s]),None)
            if src: squads[ci]['start'][g].append(pool[src].pop(0))
rest=sorted([p for v in pool.values() for p in v],key=lambda p:-p['rating']);i=0
while rest:
    rnd_,k=divmod(i,NC);ci=k if rnd_%2==0 else NC-1-k; squads[ci]['bench'].append(rest.pop(0)); i+=1
CEL={('RONALDO',):'Ugrás forgással',('MESSI',):'Égre mutatás',('MBAPPÉ',):'Karba tett kéz',('VINI JR.','JUNIOR'):'Szögletzászló-tánc',('BELLINGHAM',):'Repülő',('GYÖKERES',):'Maszk',('PALMER',):'Fázós',('RICHARLISON',):'Szögletzászló-tánc'}
def cel(cn):
    for ks,v in CEL.items():
        if cn in ks: return v
NUMS={'GK':[1],'LB':[3],'CB':[4,5],'RB':[2],'M':[6,8,10],'LW':[11],'ST':[9],'RW':[7]}
ORDER=['GK','LB','CB','RB','M','LW','ST','RW']  # slot sorrend: GK, D(bal..jobb), M, F(bal, közép, jobb)
ROLE={'GK':'GK','LB':'D','CB':'D','RB':'D','M':'M','LW':'F','ST':'F','RW':'F'}
def rec(p,role,num):
    s=p['st'];bmi=p['w']/(p['h']/100)**2
    return dict(role=role,name=nice(p['cn'])[:18],num=num,legend=p['legend'],pos=p['pos'],
      st={'pac':s['pac'],'sho':s['sho'],'pas':s['pas'],'dri':s['dri'],'def':s['df'],'phy':s['phy'],'gk':s['gk'],'ovr':p['rating']},
      look=dict(h=round(p['h']/100,2),bd=round(min(1.2,max(0.85,0.85+(bmi-21)*0.06)),2),**({'cel':cel(p['cn'])} if cel(p['cn']) else {})))
out=[]
for ci,(n,s,c,sh,nm) in enumerate(CLUBS):
    sq=squads[ci];r=[]
    for g in ['GK','LB','CB','RB','M','LW','ST','RW']:
        for j,p in enumerate(sq['start'][g]): r.append(rec(p,ROLE[g],NUMS[g][j] if j<len(NUMS[g]) else 30+len(r)))
    # helyes slot-sorrend: GK, LB, CB, CB, RB, M, M, M, LW, ST, RW  (a játék F: bal szélső, közép, jobb szélső)
    b=[rec(p,{'GK':'GK','CB':'D','LB':'D','RB':'D','M':'M','LW':'F','RW':'F','ST':'F'}[GROUP[p['pos']]],12+j) for j,p in enumerate(sq['bench'])]
    ovr=round(sum(x['st']['ovr'] for x in r)/len(r))
    out.append(dict(n=n,s=s,c=c,sh=sh,num=nm,ovr=ovr,roster=r,bench=b))
out.sort(key=lambda c:-c['ovr'])
json.dump(out,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(recs),'kártya,',len(pl),'egyedi játékos,',sum(len(c['roster'])+len(c['bench']) for c in out),'beosztva,',sum(p['legend'] for p in pl),'legenda')
print([ (c['s'],c['ovr'],len(c['roster']),len(c['bench'])) for c in out])
print([x['name'] for x in out[0]['roster']])
