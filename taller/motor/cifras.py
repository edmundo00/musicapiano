"Compara cada cifrado con las notas que suenan. Lista los tramos dudosos."
import sys,os,importlib;sys.stdout.reconfigure(encoding='utf-8');sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','obras'))
import construir as K
from leer import lee
PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11);Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'maj7':(0,4,7,11),'dim':(0,3,6),'dim7':(0,3,6,9),'m7b5':(0,3,6,10),'aug':(0,4,8),'sus4':(0,5,7),'sus2':(0,2,7),'6':(0,4,7,9),'m6':(0,3,7,9),'5':(0,7),'mM7':(0,3,7,11),'9':(0,2,4,7,10),'m9':(0,2,3,7,10),'maj9':(0,2,4,7,11),'add9':(0,2,4,7),'7b9':(0,1,4,7,10),'7sus4':(0,5,7,10)}
def pcs(s):
    s,_,b=s.partition('/');k=2 if s[1:2] in('#','b') else 1;f=lambda n:(PC[n[0]]+{'':0,'#':1,'b':-1}[n[1:]])%12;r=f(s[:k]);x={(r+i)%12 for i in Q[s[k:]]}
    return x|({f(b)} if b else set()),(f(b) if b else r)
N='Do Do# Re Mib Mi Fa Fa# Sol Lab La Sib Si'.split()
for s in sys.argv[1:]:
    O=importlib.import_module(s).O;O['slug']=s;r=K.prepara(O);p=os.path.join(K.MO,s+'.cif.musicxml');r=K.X.ElementTree(r) if not hasattr(r,'write') else r;r.write(p,encoding='utf-8');C,L=lee(p);nb=len(C);ch=K.acordes(O['acordes'],nb);print('##',s,nb,len(L));mal=0
    for i,c in enumerate(C):
        A=K.separa(ch[i],c['dur']);A=[(float(a[0]),a[1]) for a in A];d=float(c['dur']);z=float(c['ini'])
        for j,(o,a) in enumerate(A):
            if a in('-','',None): continue
            e=A[j+1][0] if j+1<len(A) else d;w={}
            for n in L:
                x=max(float(n['t']),z+o);y=min(float(n['t']+n['d']),z+e)
                if y>x: w[n['m']%12]=w.get(n['m']%12,0)+y-x
            if not w: print(i+1,a,'sin notas');continue
            q,b=pcs(a);T=sum(w.values());ok=sum(v for k,v in w.items() if k in q)/T;g=min((n['m'] for n in L if n['h']=='i' and float(n['t'])<z+o+.26 and float(n['t']+n['d'])>z+o+.01),default=None)
            fal=[N[k] for k in q if k not in w and k!=(pcs(a.split('/')[0])[1]+7)%12]
            if ok<.68 or (g is not None and g%12!=b) or len(fal)>1:
                mal+=1;print(f"{i+1}@{o:g} {a} {ok:.0%} bajo {N[g%12] if g else '-'} falta {fal} | "+' '.join(N[k]+f':{v:.1f}' for k,v in sorted(w.items(),key=lambda t:-t[1])[:6]))
