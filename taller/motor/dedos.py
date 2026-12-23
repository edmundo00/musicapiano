# Digitacion propuesta: busca el camino mas comodo (tabla de aperturas de Parncutt) para cada mano
from itertools import combinations
T={(1,2):(-6,-4,1,5,8,10),(1,3):(-6,-5,3,7,10,12),(1,4):(-6,-4,5,9,12,14),(1,5):(-1,1,7,11,13,15),(2,3):(1,1,1,2,3,5),(2,4):(1,1,3,4,5,7),(2,5):(2,2,5,6,8,10),(3,4):(1,1,1,2,2,4),(3,5):(1,1,3,4,5,7),(4,5):(1,1,1,2,3,5)}
NEG={1,3,6,8,10}
def par(a,b,d):
    "coste de ir del dedo a al b con distancia d (hacia el menique es positivo)"
    if a==b: return 0 if d==0 else 6+min(abs(d)*.5,6)
    if a>b: a,b,d=b,a,-d
    p,c,r0,r1,c1,p1=T[(a,b)];k=0
    if d>r1: k+=(d-r1)*.6
    if d<r0: k+=(r0-d)*.6
    if d>c1: k+=(d-c1)*1.6
    if d<c: k+=(c-d)*1.6
    if d>p1: k+=(d-p1)*3
    if d<p: k+=(p-d)*3
    if a==1 and d<0: k+=1.2
    return min(k,16)
def coste(f,ms,s):
    k=0
    for x,y in combinations(range(len(ms)),2): k+=par(f[x],f[y],s*(ms[y]-ms[x]))*(1.6 if y==x+1 else 1)
    for a,m in zip(f,ms):
        if m%12 in NEG: k+=.9 if a==1 else .5 if a==5 else 0
        if a==4: k+=.35
        if a==5 and len(ms)==1: k+=.25
    return k
from functools import lru_cache
par=lru_cache(None)(par)
def paso(a,pm,o,us,s,gap,sep):
    if pm==us and len(us)>1: return 0 if a==o else 4
    q=0;w=0
    for x in {0,len(a)-1}:
        for y in {0,len(o)-1}: q+=par(a[x],o[y],s*(us[y]-pm[x]));w+=1
    q/=w
    if len(o)==1 and len(a)==1:
        d=s*(us[0]-pm[0])
        if d>0 and a[0]>o[0]>1 or d<0 and 1<a[0]<o[0]: q+=5
        if o[0]==1 and us[0]%12 in NEG and pm[0]%12 not in NEG and a[0]!=1: q+=1.5
    return q/(1+max(0,gap)*1.5+max(0,sep-1)*.5)
def digita(grupos,mano,fijos=None):
    "grupos: [(t, dur, [midis ascendentes])] -> lista de dedos por grupo. Mira dos pasos atras."
    if not grupos: return []
    s=1 if mano=='d' else -1;G=[(float(t),float(d),tuple(ms[:5])) for t,d,ms in grupos];pasos=[];ant={(None,None):(0,None)}
    for i,(t,d,us) in enumerate(G):
        ops=[c if s==1 else tuple(reversed(c)) for c in combinations(range(1,6),len(us))]
        fx=(fijos or {}).get(i)
        if fx: ops=[o for o in ops if all(x is None or x==y for x,y in zip(fx,o))] or ops
        base={o:coste(o,us,s) for o in ops};nue={}
        p1=G[i-1] if i else None;p2=G[i-2] if i>1 else None;c1={};c2={}
        for (z,a),(c,_) in ant.items():
            for o in ops:
                k=c+base[o]
                if a:
                    if (a,o) not in c1: c1[a,o]=paso(a,p1[2],o,us,s,t-p1[0]-p1[1],t-p1[0])
                    k+=c1[a,o]
                if z:
                    if (z,o) not in c2:
                        q=paso(z,p2[2],o,us,s,t-p2[0]-p2[1]-p1[1],t-p2[0])
                        c2[z,o]=min(q,7)*(.45 if p2[2]!=us else .8)
                    k+=c2[z,o]
                e=(a,o)
                if e not in nue or k<nue[e][0]: nue[e]=(k,z)
        pasos.append(nue);ant=nue
    e=min(ant,key=lambda x:ant[x][0]);r=[]
    for p in reversed(pasos): r.append(e[1]);e=(p[e][1],e[0])
    r.reverse()
    return [list(f)+[f[-1]]*(len(g[2])-len(f)) for f,g in zip(r,grupos)]
if __name__=='__main__':
    esc=[60,62,64,65,67,69,71,72]
    print('Do mayor d',[x[0] for x in digita([(i/2,.5,[m]) for i,m in enumerate(esc)],'d')],'(1 2 3 1 2 3 4 5)')
    print('Do mayor i',[x[0] for x in digita([(i/2,.5,[m-12]) for i,m in enumerate(esc)],'i')],'(5 4 3 2 1 3 2 1)')
    print('triada d',digita([(0,1,[60,64,67]),(1,1,[60,65,69]),(2,1,[59,62,67])],'d'),'arpegio',[x[0] for x in digita([(i/4,.25,[m]) for i,m in enumerate([60,64,67,72,76,79,84])],'d')])
    print('alberti i',[x[0] for x in digita([(i/4,.25,[m]) for i,m in enumerate([48,55,52,55]*2)],'i')],'octavas',digita([(0,1,[60,72]),(1,1,[62,74])],'d'))
