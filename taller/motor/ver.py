import sys;sys.stdout.reconfigure(encoding='utf-8')
from leer import *
def nm(n): return n['p'][0]+{0:'',1:'#',-1:'b',2:'x',-2:'bb'}[n['p'][1]]+str(n['p'][2])
def ver(f,a=0,z=999,partes=None,corto=False):
    C,N=lee(f,partes);o=orden(C)
    print(f.split('/')[-1],len(C),'compases',len(N),'notas; toca',len(o),'|',[c['comp'] for c in C if c['comp']][:6],'arm',[(i+1,c['arm']) for i,c in enumerate(C) if c['arm'] is not None][:6],'tempo',[(i+1,c['tempo']) for i,c in enumerate(C) if c['tempo']][:5],'dedos',sum(1 for n in N if n['f']))
    bem=next((c['arm'] for c in C if c['arm'] is not None),0)<=0
    vis={}
    for i,c in enumerate(C[a:z],a):
        s=f"{i+1}{'['if c['rep_i'] else ''}{']' if c['rep_f'] else ''}{'c'+c['cas'] if c['cas'] else ''} "
        x=[n for n in N if n['t']<c['ini']+c['dur'] and n['t']+n['d']>c['ini']];h=c['dur']/2
        s+=acorde(x,c['ini'],c['ini']+h,bem)+' '+acorde(x,c['ini']+h,c['ini']+c['dur'],bem)
        for m in 'di':
            g={}
            for n in N:
                if n['b']==i and n['h']==m: g.setdefault((n['t'],n['g']),[]).append(nm(n))
            L=[('~' if k[1] else '')+(','.join(v)) for k,v in g.items()];R=[]
            for x_ in L:
                if R and R[-1][0]==x_: R[-1][1]+=1
                else: R.append([x_,1])
            tx=' '.join(q+(f'*{w}' if w>1 else '') for q,w in R);kk=(m,tx)
            s+=f' |{m} '+(f'={vis[kk]+1}' if kk in vis and len(tx)>8 else tx);vis.setdefault(kk,i)
        if c['txt']: s+=' {'+';'.join(c['txt'])[:40]+'}'
        print(s)
if __name__=='__main__':
    a=sys.argv; ver(a[1],int(a[2]) if len(a)>2 else 0,int(a[3]) if len(a)>3 else 999,[int(x) for x in a[4].split(',')] if len(a)>4 else None)
