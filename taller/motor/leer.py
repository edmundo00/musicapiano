# Lee un MusicXML de piano: compases, notas por mano, repeticiones, tempo. Tiempos en negras.
import xml.etree.ElementTree as X
from fractions import Fraction as F
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def lee(f,partes=None):
    r=X.parse(f).getroot(); P=r.findall('part')
    if partes: P=[P[i] for i in partes]
    comp=[];notas=[]
    for ip,p in enumerate(P):
        div=1;ini=F(0);num=den=4;abierta={};tras=0
        for im,m in enumerate(p.findall('measure')):
            t=F(0);tope=F(0);ult=F(0);gr=[]
            info=dict(ini=ini,rep_i=False,rep_f=0,cas=None,tempo=None,arm=None,comp=None,on=set(),txt=[])
            for e in m:
                if e.tag=='attributes':
                    if e.find('divisions') is not None: div=int(e.findtext('divisions'))
                    if e.find('time') is not None: num,den=int(e.findtext('time/beats')),int(e.findtext('time/beat-type'));info['comp']=(num,den)
                    if e.find('key/fifths') is not None: info['arm']=int(e.findtext('key/fifths'))
                elif e.tag=='backup': t-=F(int(e.findtext('duration')),div)
                elif e.tag=='forward': t+=F(int(e.findtext('duration')),div);tope=max(tope,t)
                elif e.tag=='direction':
                    s=e.find('sound')
                    if s is not None and s.get('tempo'): info['tempo']=(info['tempo'] or [])+[(float(t),float(s.get('tempo')))]
                    for w in e.iter('words'):
                        if w.text and w.text.strip(): info['txt'].append(w.text.strip())
                    if s is not None:
                        for k in('dacapo','dalsegno','fine','tocoda','coda','segno'):
                            if s.get(k): info['txt'].append('@'+k)
                elif e.tag=='barline':
                    q=e.find('repeat')
                    if q is not None:
                        if q.get('direction')=='forward': info['rep_i']=True
                        else: info['rep_f']=int(q.get('times') or 2)
                    q=e.find('ending')
                    if q is not None and q.get('type')=='start': info['cas']=q.get('number')
                elif e.tag=='note':
                    st=int(e.findtext('staff') or 1);mano='d' if (st==1 and ip==0) else 'i'
                    d=F(int(e.findtext('duration') or 0),div);g=e.find('grace') is not None;ac=e.find('chord') is not None
                    if ac: t0=ult
                    else: t0=t
                    if e.find('pitch') is not None and e.find('notehead[@dummy]') is None:
                        q=e.find('pitch');alt=int(float(q.findtext('alter') or 0));oc=int(q.findtext('octave'));st0=q.findtext('step')
                        mid=(oc+1)*12+PC[st0]+alt;ties=[x.get('type') for x in e.findall('tie')]
                        n=dict(b=im,t=ini+t0,d=d,m=mid,p=(st0,alt,oc),h=mano,v=e.findtext('voice'),g=g,e=e,f=e.findtext('.//fingering'))
                        k=(mano,mid)
                        if 'stop' in ties and k in abierta and not g:
                            abierta[k]['d']=max(abierta[k]['d'],n['t']+d-abierta[k]['t'])
                            if 'start' not in ties: abierta.pop(k)
                        else:
                            notas.append(n)
                            if 'start' in ties: abierta[k]=n
                            if g: gr.append(n)
                            elif gr and not ac:
                                pass
                    if not g:
                        if e.find('rest') is None or e.get('print-object')!='no': info['on'].add(float(t0))
                        if not ac: ult=t;t+=d;tope=max(tope,t)
                    elif not ac: ult=t
            info['dur']=tope or F(num*4,den); info['num']=m.get('number')
            if ip==0: comp.append(info)
            else: comp[im]['on']|=info['on'];comp[im]['dur']=max(comp[im]['dur'],info['dur'])
            ini+=info['dur']
    notas.sort(key=lambda n:(n['t'],not n['g'],n['m']))
    return comp,notas
def orden(comp):
    "Orden real de compases con repeticiones y casillas"
    o=[];i=0;ini=0;vez=1;hechas={}
    while i<len(comp) and len(o)<2000:
        c=comp[i]
        if c['rep_i'] and i!=ini: ini=i;vez=1
        if c['cas'] and str(vez) not in c['cas'].replace(',',' ').split():
            j=i+1
            while j<len(comp) and not comp[j]['cas'] and not comp[j-1]['rep_f']: j+=1
            i=j;continue
        o.append(i)
        if c['rep_f'] and vez<c['rep_f']: vez+=1;i=ini;continue
        if c['rep_f']: ini=i+1;vez=1
        i+=1
    return o
CAL=[('',(0,4,7)),('m',(0,3,7)),('7',(0,4,7,10)),('m7',(0,3,7,10)),('maj7',(0,4,7,11)),('dim',(0,3,6)),('dim7',(0,3,6,9)),('m7b5',(0,3,6,10)),('aug',(0,4,8)),('sus4',(0,5,7)),('m6',(0,3,7,9)),('6',(0,4,7,9)),('5',(0,7)),('mM7',(0,3,7,11)),('7b9',(0,4,7,10,1))]
NB=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];NS=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
def acorde(ns,t0,t1,bem=True):
    w={};bajo=None
    for n in ns:
        if n['g']: continue
        a=max(n['t'],t0);z=min(n['t']+n['d'],t1)
        if z<=a: continue
        w[n['m']%12]=w.get(n['m']%12,0)+float(z-a)**.7*(1.3 if n['t']<=t0 else 1)
        if bajo is None or n['m']<bajo: bajo=n['m']
    if not w: return '-'
    T=sum(w.values());best=None
    for r in range(12):
        for nm,iv in CAL:
            s=sum(w.get((r+i)%12,0) for i in iv);f=sum(1 for i in iv if (r+i)%12 not in w)
            sc=s/T-.22*f-.035*len(iv)+(.13 if bajo%12==r else 0)-(.1 if nm in('5','sus4','6','m6','aug','mM7') else 0)
            if best is None or sc>best[0]: best=(sc,r,nm)
    N=NB if bem else NS
    return N[best[1]]+best[2]+('' if bajo%12==best[1] else '/'+N[bajo%12])
