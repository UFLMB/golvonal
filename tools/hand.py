# A játékvezető kezének modellje (SDF -> rács -> tömör háló). Futtatás a repó gyökeréből: python3 tools/hand.py 3000 2700
import numpy as np, base64, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
A=np.array
def cone(P,a,b,r1,r2,sq=None):
    a,b=A(a,float),A(b,float);Q=P-a;d=b-a;L=np.dot(d,d);t=np.clip((Q@d)/L,0,1);W=Q-t[:,None]*d
    if sq is not None: W=W/A(sq)
    return np.linalg.norm(W,axis=1)-(r1+(r2-r1)*t)
def ell(P,c,r,ax=None):
    Q=P-A(c)
    if ax is not None: Q=Q@A(ax).T
    r=A(r);k0=np.linalg.norm(Q/r,axis=1);k1=np.linalg.norm(Q/r**2,axis=1);return k0*(k0-1)/np.maximum(k1,1e-9)
def smin(a,b,k): h=np.clip(k-np.abs(a-b),0,None)/k;return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def finger(P,J,R):
    d=None
    for i in range(3):
        # ujjperc: középen kicsit karcsúbb, az ízületnél vastagabb
        a,b=A(J[i],float),A(J[i+1],float);m=(a+b)/2
        c=smin(cone(P,a,m,R[i],R[i]*.985),cone(P,m,b,R[i]*.985,R[i+1]),.004);d=c if d is None else smin(d,c,.0035)
    return d
def nail(J,up,r):
    a,b=A(J[2],float),A(J[3],float);y=(b-a)/np.linalg.norm(b-a);u=A(up,float);z=u-y*(u@y);z/=np.linalg.norm(z);x=np.cross(y,z);return dict(c=b-y*.0025+z*r*.86,ax=A([x,y,z]),r=(r*.74,.0068,.0026))
def hand(kind):
    MC=dict(i=(-.0285,0,.0035),m=(-.0095,.0055,.0065),r=(.0105,.0015,.0045),p=(.0285,-.0085,-.001))
    R=dict(i=(.0108,.0097,.0088,.0073),m=(.0110,.0099,.0090,.0075),r=(.0105,.0094,.0086,.0071),p=(.0092,.0082,.0074,.0062))
    if kind=='grip':
        # kulcsfogás: a lap a hüvelykujj begye és a mutatóujj oldala közt, a többi ujj behajlik a tenyérbe
        J=dict(i=[MC['i'],(-.0262,.0255,-.0330),(-.0258,.0150,-.0590),(-.0250,-.0020,-.0700)],
               m=[MC['m'],(-.0085,.0245,-.0390),(-.0085,-.0010,-.0560),(-.0085,-.0190,-.0460)],
               r=[MC['r'],(.0100,.0165,-.0400),(.0085,-.0080,-.0540),(.0070,-.0240,-.0430)],
               p=[MC['p'],(.0270,.0020,-.0345),(.0245,-.0190,-.0460),(.0220,-.0320,-.0350)])
        T=[(-.017,-.076,-.012),(-.0440,-.050,-.0230),(-.0545,-.0165,-.0320),(-.0512,.0165,-.0410)];tn=(-1,.0,.12)
    else:
        J=dict(i=[MC['i'],(-.0365,.042,-.003),(-.040,.066,-.0085),(-.041,.0865,-.016)],
               m=[MC['m'],(-.0115,.0525,-.0015),(-.0125,.081,-.0075),(-.0125,.1035,-.0155)],
               r=[MC['r'],(.0155,.045,-.0045),(.0185,.071,-.0115),(.0195,.092,-.020)],
               p=[MC['p'],(.0385,.0245,-.0075),(.0435,.043,-.014),(.0465,.0595,-.0215)])
        T=[(-.017,-.076,-.010),(-.0475,-.046,-.018),(-.0645,-.020,-.0205),(-.0755,.003,-.0215)];tn=(-.45,.1,.9)
    TR=(.0132,.0120,.0108,.0086);N=[nail(T,tn,.0089)]
    if kind=='open': N+=[nail(J[k],(0,.25,1),R[k][3]*1.04) for k in 'imrp']
    W=A((0,-.092,-.003))
    def f(P):
        # tenyér: a kézközépcsontok köré rakott lapos test
        d=ell(P,(0,-.045,-.010),(.0405,.053,.0172))
        for k,x in zip('imrp',(-.013,-.004,.006,.014)):
            d=smin(d,cone(P,(x,-.088,-.004),A(MC[k])+A((0,-.004,-.0050)),.0135,.0128 if k!='p' else .0112),.014)
        d=smin(d,ell(P,(.022,-.055,-.017),(.0165,.032,.0145)),.012)      # kisujjpárna
        d=smin(d,ell(P,(-.024,-.056,-.017),(.018,.029,.0150)),.014)     # hüvelykpárna
        # csukló és alkar (ovális keresztmetszet)
        d=smin(d,cone(P,(0,-.078,-.004),(.001,-.125,-.004),.0275,.0265,(1,1,.70)),.016)
        d=smin(d,cone(P,(.001,-.120,-.004),(.004,-.360,-.010),.0262,.0455,(1,1,.80)),.02)
        d=smin(d,ell(P,(.0225,-.118,.0065),(.0085,.013,.0085)),.012)     # singcsont bütyke
        # inak a kézháton
        for k,x in zip('imrp',(-.008,-.002,.004,.010)):
            d=smin(d,cone(P,(x,-.092,.0095),A(MC[k])+A((0,-.006,.0050)),.0012,.0019),.0075)
        F=None
        for k in 'imrp':
            q=finger(P,J[k],R[k]);kn=ell(P,A(MC[k])+A((0,.001,.0012)),(R[k][0]*1.0,.0115,R[k][0]*.97))
            q=smin(q,kn,.004);j1=ell(P,A(J[k][1])+A((0,.0005,.0012)),(R[k][1]*1.03,R[k][1]*1.05,R[k][1]*1.02));q=smin(q,j1,.004);F=q if F is None else smin(F,q,.0016)
        d=smin(d,F,.0095)
        th=finger(P,T,TR);th=smin(th,ell(P,A(T[1])+A((-.001,0,.001)),(.0122,.0125,.0122)),.004);d=smin(d,th,.0075)
        # hüvelykujj és mutató közti bőrredő
        d=smin(d,cone(P,(-.027,-.030,-.014),A(T[1])+A((.006,.012,0)),.0065,.0045),.014)
        for n in N:
            e=ell(P,n['c'],n['r'],n['ax']);d=np.minimum(smax(d,-(e-.0007),.0009),np.maximum(e,-.02))
        # ízületi ráncok
        for k in 'imrp':
            for j in (1,2):
                a=A(J[k][j]);y=A(J[k][j+1])-A(J[k][j-1]);y=y/np.linalg.norm(y);s=(P-a)@y;near=np.exp(-(np.linalg.norm(P-a,axis=1)/.0125)**4)
                d=d+near*.0003*(np.cos(s*2*np.pi/.0034)*np.exp(-(s/.0042)**2))*(P[:,2]>a[2]-.002)
        return d
    lo=A((-.09,-.335,-.075));hi=A((.06,.055 if kind=='grip' else .12,.04));h=.00125
    n=np.ceil((hi-lo)/h).astype(int);g=[lo[i]+np.arange(n[i])*h for i in range(3)]
    V=np.empty(n,np.float32)
    for i,x in enumerate(g[0]):
        Y,Z=np.meshgrid(g[1],g[2],indexing='ij');V[i]=f(np.c_[np.full(Y.size,x),Y.ravel(),Z.ravel()]).reshape(Y.shape)
    v,t,_,_=marching_cubes(V,0);v=v*h+lo;print(kind,len(v))
    # az alkart ritkábban, a kézfejet sűrűbben
    Vs=v.copy();s=np.where(v[:,1]<-.10,.33,1);
    warp=v.copy();warp[:,1]=np.where(v[:,1]<-.10,-.10+(v[:,1]+.10)*.35,v[:,1])
    vo,to=fs.simplify(warp.astype(np.float32),t.astype(np.int32),target_count=int(sys.argv[1]) if kind=='grip' else int(sys.argv[2]),agg=3)
    vo=vo.astype(float);vo[:,1]=np.where(vo[:,1]<-.10,-.10+(vo[:,1]+.10)/.35,vo[:,1])
    e=.0006;G=np.stack([f(vo+e*np.eye(3)[i])-f(vo-e*np.eye(3)[i]) for i in range(3)],1);G/=np.linalg.norm(G,axis=1)[:,None]+1e-9
    # színezés: árnyék a hajlatokban, pír az ízületeken és ujjbegyeken, világos köröm
    ao=np.ones(len(vo))
    for q in (.003,.007,.013): ao-=np.clip(q-f(vo+G*q),0,None)/q*.24
    C=np.ones((len(vo),3));red=np.zeros(len(vo))
    for k in 'imrp':
        for j,wt in ((0,.55),(1,.6),(2,.45),(3,.8)): red+=wt*np.exp(-(np.linalg.norm(vo-A(J[k][j]),axis=1)/.0125)**2)
    red+=.8*np.exp(-(np.linalg.norm(vo-A(T[3]),axis=1)/.013)**2)+.5*np.exp(-(np.linalg.norm(vo-A(T[2]),axis=1)/.0125)**2);red=np.clip(red,0,1)
    C*=(1-red[:,None]*A((.02,.14,.15)))
    ve=np.exp(-((vo[:,0]-(.013+.004*np.sin(vo[:,1]*70)))/.0022)**2)*((vo[:,1]<-.02)&(G[:,2]>.3))*.10;C*=1-ve[:,None]*A((1,.45,.1))
    C*=np.clip(ao,.42,1)[:,None]
    for nn in N:
        e2=ell(vo,nn['c'],A(nn['r'])*1.0,nn['ax']);m=np.clip(1.6-np.abs(e2)/.0009,0,1);tip=((vo-nn['c'])@nn['ax'][1])>nn['r'][1]*.62
        col=np.where(tip[:,None],A((1.12,1.2,1.27)),A((1.08,1.0,1.02)));C=C*(1-m[:,None])+col*m[:,None]
    to=to[:,[0,1,2]];fn=np.cross(vo[to[:,1]]-vo[to[:,0]],vo[to[:,2]]-vo[to[:,0]]);
    if (fn*G[to[:,0]]).sum()<0: to=to[:,[0,2,1]]
    q=np.round((vo-lo)/(hi-lo)*65535).astype('<u2');nn8=np.round(G*127).astype('i1');c8=np.clip(np.round(C*200),0,255).astype('u1')
    print(kind,'csúcs',len(vo),'lap',len(to));raw=q.tobytes()+nn8.tobytes()+c8.tobytes()+to.astype('<u2').tobytes()
    return [len(vo),len(to),*np.round(lo,4).tolist(),*np.round(hi,4).tolist()],base64.b64encode(raw).decode()
for k in ('grip','open'):
    h,b=hand(k);open(f'js/hand-{k}.js','w').write(f"// PITCH11 – A játékvezető keze közelről ({'laptartás' if k=='grip' else 'nyitott tenyér'}): saját modell, tools/hand.py készíti\nconst HAND_{k.upper()}=[{','.join(map(str,h))},'{b}'];\n")
