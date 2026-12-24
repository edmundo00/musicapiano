# Monta las obras: python motor/construir.py [obra ...]   (sin nombres, todas)
# obras/<obra>.py + fuentes/*.musicxml -> MuseScore -> ../musicapiano/<obra>/
import tempfile,sys,os,re,json,copy,glob,subprocess,shutil,runpy,time,base64,hashlib
import xml.etree.ElementTree as X
from collections import defaultdict
AQ=os.path.dirname(os.path.abspath(__file__));T=os.path.dirname(AQ);W=os.path.join(os.path.dirname(T),'musicapiano');MO=os.path.join(tempfile.gettempdir(),'musicapiano-montaje');os.makedirs(MO,exist_ok=True)
sys.path[:0]=[AQ,T]; sys.stdout.reconfigure(encoding='utf-8')
from leer import lee,orden,acorde
from dedos import digita
MS=r'C:\Program Files\MuseScore 4\bin\MuseScore4.exe'
def acordes(s,nb):
    "'Am C,G % x3(…)' -> lista por compas"
    out=[]
    for w in s.split():
        if w.startswith('|'): continue
        m=re.match(r'(\d+)\*(.+)',w); n=int(m[1]) if m else 1; w=m[2] if m else w
        if w.startswith('='): a,z=[int(v) for v in w[1:].split('-')]; out+= [out[k-1] for k in range(a,z+1)]*n; continue
        for _ in range(n): out.append(out[-1] if w=='%' else [] if w=='-' else [c for c in w.split(',')])
    assert len(out)==nb,('acordes',len(out),'compases',nb); return out
def separa(l,dur):
    r=[]
    for i,c in enumerate(l):
        if '@' in c: c,o=c.split('@');o=float(o)
        else: o=float(dur)*i/len(l)
        r.append([o,c])
    return r
ALT={'#':1,'b':-1}
CLA={'':'major','m':'minor','7':'dominant','m7':'minor-seventh','maj7':'major-seventh','dim':'diminished','dim7':'diminished-seventh','m7b5':'half-diminished','aug':'augmented','sus4':'suspended-fourth','sus2':'suspended-second','6':'major-sixth','m6':'minor-sixth','5':'power','mM7':'major-minor','9':'dominant-ninth','m9':'minor-ninth','maj9':'major-ninth','7b9':'dominant','7sus4':'suspended-fourth','add9':'major'}
def harm(sym):
    m=re.match(r'([A-G])([#b]?)([^/]*)(?:/([A-G])([#b]?))?$',sym); assert m and m[3] in CLA,sym
    h=X.Element('harmony');r=X.SubElement(h,'root');X.SubElement(r,'root-step').text=m[1]
    if m[2]: X.SubElement(r,'root-alter').text=str(ALT[m[2]])
    k=X.SubElement(h,'kind',{'text':{'maj7':'maj7','m7b5':'m7b5','mM7':'m(maj7)','5':'5','7b9':'7','7sus4':'7sus4'}.get(m[3],m[3])});k.text=CLA[m[3]]
    if m[4]:
        b=X.SubElement(h,'bass');X.SubElement(b,'bass-step').text=m[4]
        if m[5]: X.SubElement(b,'bass-alter').text=str(ALT[m[5]])
    if m[3] in('7b9','add9'):
        d=X.SubElement(h,'degree');X.SubElement(d,'degree-value').text='9';X.SubElement(d,'degree-alter').text='-1' if m[3]=='7b9' else '0';X.SubElement(d,'degree-type').text='add'
    return h
def prepara(O):
    s=O['slug'];src=os.path.join(T,'fuentes',O.get('src',s)+'.musicxml');r=X.parse(src).getroot()
    if O.get('partes') is not None:
        P=r.findall('part');L=r.find('part-list');SP=L.findall('score-part')
        for i,(p,q) in enumerate(zip(P,SP)):
            if i not in O['partes']: r.remove(p);L.remove(q)
        for g in L.findall('part-group'): L.remove(g)
    if O.get('arregla'): O['arregla'](r)
    for e in list(r):
        if e.tag in('credit','defaults','work','movement-title','movement-number'): r.remove(e)
    d=X.fromstring('<defaults><scaling><millimeters>7</millimeters><tenths>40</tenths></scaling><system-layout><system-distance>260</system-distance></system-layout></defaults>')
    r.insert(list(r).index(r.find('part-list')),d)
    for q in r.iter('score-part'):
        for t in('part-name','part-abbreviation'):
            if q.find(t) is not None: q.find(t).text=''
        for t in('part-name-display','part-abbreviation-display'):
            for z in q.findall(t): q.remove(z)
    for m in r.iter('measure'):
        for e in list(m):
            if e.tag in('print','harmony','sound'): m.remove(e)
            elif e.tag=='direction':
                sd=e.find('sound');salto=sd is not None and any(sd.get(k) for k in('dacapo','dalsegno','fine','tocoda','coda','segno'))
                for dt in e.findall('direction-type'):
                    if any(c.tag in('words','metronome','rehearsal','pedal','other-direction','image') for c in dt) and not salto: e.remove(dt)
                if e.find('direction-type') is None:
                    if sd is not None and sd.get('tempo'): X.SubElement(X.SubElement(e,'direction-type'),'words').text=' ';e.insert(0,e.find('direction-type'))
                    else: m.remove(e)
            elif e.tag=='note':
                for t in('lyric',):
                    for z in e.findall(t): e.remove(z)
                for z in list(e.iter()): z.attrib.pop('color',None);[z.attrib.pop(k,None) for k in('default-x','default-y','relative-x','relative-y')]
                for nt in e.findall('notations'):
                    for te in nt.findall('technical'):
                        nt.remove(te) if True else 0
    return r
def pon(m,off,div,h):
    "inserta el acorde en el primer pentagrama, en el tiempo pedido"
    t=0
    for i,e in enumerate(list(m)):
        if e.tag=='note' and e.find('grace') is None and e.find('chord') is None:
            if t>=off*div-.5: m.insert(i,h);return
            t+=int(e.findtext('duration'))
        elif e.tag=='backup': break
        elif e.tag=='forward': t+=int(e.findtext('duration'))
    of=X.SubElement(h,'offset');of.text=str(round(off*div)-t)
    ks=[i for i,e in enumerate(list(m)) if e.tag=='backup'];m.insert(ks[0] if ks else len(m),h)
def notas(O,r):
    p=os.path.join(MO,O['slug']+'.tmp.musicxml');X.ElementTree(r).write(p,encoding='utf-8');C,N=lee(p);return C,N
def trabaja(O):
    s=O['slug'];FX={}
    if O.get('dedos'):
        for n in lee(os.path.join(T,'fuentes',O.get('src',s)+'.musicxml'))[1]:
            if n['f'] and n['f'].strip().isdigit(): FX[n['h'],n['t'],n['m']]=int(n['f'])
    r=prepara(O);tree=X.ElementTree(r);p=os.path.join(MO,s+'.tmp.musicxml');tree.write(p,encoding='utf-8')
    C,N=lee(p)
    # mismas notas que en el arbol, para poner color y dedos
    r=X.parse(p).getroot();fijos=O.get('dedos_fuente')
    E=[]
    for ip,pt in enumerate(r.findall('part')):
        for im,m in enumerate(pt.findall('measure')):
            for e in m.findall('note'):
                st=int(e.findtext('staff') or 1);h='d' if st==1 and ip==0 else 'i'
                e.set('color','#%02X%02X07'%(1 if h=='d' else 2,im))
    # dedos
    porid={}
    for h in 'di':
        g=defaultdict(list)
        for n in N:
            if n['h']==h and not n['g']: g[n['t']].append(n)
        ks=sorted(g);G=[]
        for t in ks:
            v={n['m']:n for n in g[t]};ms=sorted(v);G.append((t,min(n['d'] for n in g[t]),ms))
        D=digita(G,h,{i:[FX.get((h,t,m)) for m in ms[:5]] for i,(t,_,ms) in enumerate(G) if any((h,t,m) in FX for m in ms)})
        for t,(_,_,ms),f in zip(ks,G,D):
            for n in g[t]: n['f']=FX.get((h,t,n['m'])) or f[min(ms.index(n['m']),len(f)-1)]
        gr=[n for n in N if n['h']==h and n['g']]
        for n in gr:
            sg=next((q for q in N if q['h']==h and not q['g'] and q['t']>=n['t']),None);n['f']=0
            if sg: a=sg['f'];dd=(n['m']-sg['m'])*(1 if h=='d' else -1);n['f']=max(1,min(5,a+(1 if dd>0 else -1)))
    # armonia
    nb=len(C)
    if O.get('acordes'): CH=[separa(l,c['dur']) for l,c in zip(acordes(O['acordes'],nb),C)]
    else:
        CH=[]
        for c in C:
            x=[n for n in N if n['t']<c['ini']+c['dur'] and n['t']+n['d']>c['ini']];a=acorde(x,c['ini'],c['ini']+c['dur']);CH.append([[0.0,a]] if a!='-' else [])
    div=1;ant=None
    for im,m in enumerate(r.find('part').findall('measure')):
        if m.find('attributes/divisions') is not None: div=int(m.findtext('attributes/divisions'))
        for o,c in reversed(CH[im]): pon(m,o,div,harm(c))
    # trozos: marca con el numero encima
    X.ElementTree(r).write(os.path.join(MO,s+'.musicxml'),encoding='utf-8',xml_declaration=True)
    os.remove(p)
    O['_']=(C,N,CH)
def pos(f):
    r=X.parse(f).getroot()
    return [(float(e.get('x'))/12,float(e.get('y'))/12,float(e.get('sx'))/12,float(e.get('sy'))/12,int(e.get('page'))) for e in r.iter('element')],[(int(e.get('elid')),int(e.get('position'))) for e in r.iter('event')]
SC={'Note','Stem','Beam','Hook','Fingering','Accidental','LedgerLine','NoteDot','Rest','TieSegment','Tie','Articulation','Arpeggio','Ornament','StemSlash','Tuplet','TremoloSingleChord','TremoloTwoChord'}
FUERA={'Text','StaffText','Lyrics','Page','InstrumentName','LayoutBreak','Spacer','VBox','HBox','TempoText','SystemText','PedalSegment','Pedal'}
vistos=defaultdict(int)
def monta(O):
    s=O['slug'];C,N,CH=O['_'];b=os.path.join(MO,s);B,EB=pos(b+'.mpos');SG,EV=pos(b+'.spos');nb=len(C);av=[]
    assert len(B)==nb,(s,len(B),nb)
    ordm=[e for e,_ in EB];mio=orden(C)
    if ordm!=mio: av.append(f'orden MuseScore {len(ordm)} / propio {len(mio)}')
    sysl=[]
    for i,q in enumerate(B):
        if not sysl or (sysl[-1]['p'],sysl[-1]['y'])!=(q[4],q[1]): sysl.append(dict(p=q[4],y=q[1],h=q[3],b=[],svg=[],a=q[1]-40,z=q[1]+q[3]+40))
        sysl[-1]['b'].append(i)
    des=[next(k for k,z in enumerate(sysl) if i in z['b']) for i in range(nb)]
    # posicion de cada instante
    seg=defaultdict(set)
    for x,y,_,_,pg in SG:
        k=[i for i in range(nb) if B[i][4]==pg and abs(B[i][1]-y)<3 and B[i][0]-6<=x<B[i][0]+B[i][2]+1]
        if k: seg[k[-1]].add(round(x,1))
    prim={};tb={}
    for e,t in EB: tb.setdefault(e,t)
    for e,t in EV: prim.setdefault(e,t)
    slot=[];mal=0
    for i,c in enumerate(C):
        xs=sorted(seg[i]);on=sorted(c['on'])
        if len(xs)!=len(on):
            on=sorted({float(n['t']-c['ini']) for n in N if n['b']==i and not n['g']}|{0.0})
        if len(xs)!=len(on):
            mal+=1;fin=min([t for t in tb.values() if t>tb.get(i,0)] or [tb.get(i,0)+1]);xs=[];on=[]
            for k,(x,y,_,_,pg) in enumerate(SG):
                if B[i][4]==pg and abs(B[i][1]-y)<3 and B[i][0]-6<=x<B[i][0]+B[i][2]+1 and k in prim:
                    o=(prim[k]-tb.get(i,0))/(fin-tb.get(i,0))*float(c['dur'])
                    if 0<=o<c['dur']: xs.append(round(x,1));on.append(round(o,3))
        slot.append([[round(o,4),round(x)] for o,x in zip(on,xs)] or [[0,round(B[i][0]+20)]])
    if mal: av.append(f'{mal} compases con el cursor aproximado')
    # svg
    defs={};ln=[]
    for pg,f in sorted((int(re.search(r'-(\d+)\.svg$',f)[1]),f) for f in glob.glob(b+'-*.svg')):
        for l in open(f,encoding='utf-8'):
            m=re.match(r'<(path|polyline|polygon|rect|ellipse) class="(\w+)"',l)
            if m: ln.append((pg-1,m[1],m[2],l.strip()))
    npos=defaultdict(list);pend=[]
    for pg,tag,c,l in ln:
        vistos[c]+=1
        if c in FUERA: continue
        t=re.search(r'matrix\(([^)]*)\)',l);a=[float(v) for v in t[1].split(',')] if t else None
        if a: x,y=a[4],a[5];y0,y1=y-45,y+45
        else:
            q=re.search(r'(?:points|[^i]d)="([^"]*)"',l);v=[float(z) for z in re.findall(r'-?\d+\.?\d*(?:e-?\d+)?',q[1])];x,y=v[0],v[1];y0,y1=min(v[1::2]),max(v[1::2])
        if c in('Harmony','Fingering'): y0-=15
        mm=re.search(r'fill="#(0[12])([0-9a-fA-F]{2})07"',l)
        l=re.sub(r'(fill|stroke)="#0[12][0-9a-fA-F]{2}07"',r'\1="#000000"',l)
        l=l.replace(' fill="#000000"','').replace(' stroke="#000000"',' stroke="currentColor"').replace(' stroke-linejoin="bevel"','').replace(' fill-rule="evenodd"','').replace(' stroke-linejoin="miter"','').replace(' stroke-linecap="square"','').replace(' stroke-miterlimit="2"','')
        h=None;bb=None
        if mm and c=='Note': h='d' if mm[1]=='01' else 'i';bb=int(mm[2],16);k=des[bb];npos[k].append((x,y,h,bb))
        else: k=min((k for k,z in enumerate(sysl) if z['p']==pg),key=lambda k:max(sysl[k]['y']-y,0,y-sysl[k]['y']-sysl[k]['h']))
        pend.append((k,c,tag,l,x,y,y0,y1,h,bb,a))
    for k,c,tag,l,x,y,y0,y1,h,bb,a in pend:
        z=sysl[k];z['a']=min(z['a'],y0);z['z']=max(z['z'],y1);g=c
        if c in SC:
            if h is None:
                bb=max([i for i in z['b'] if B[i][0]-14<=x] or [z['b'][0]])
                ce=[q for q in npos[k] if q[3]==bb] or npos[k]
                if c=='Rest' or not ce: h='d' if y<z['y']+z['h']/2 else 'i'
                else: h=min(ce,key=lambda q:abs(q[0]-x)*2.2+abs(q[1]-y))[2]
            g=f'{c} n {h}" data-b="{bb}'
        elif c=='Harmony': g=f'Harmony" data-h="{max([i for i in z["b"] if B[i][0]-34<=x] or [z["b"][0]])}'
        l=re.sub(r'-?\d+\.\d{2,}',lambda v:f'{float(v[0]):.1f}' if abs(float(v[0]))>2 else f'{float(v[0]):.3f}',l)
        dd=re.search(r' d="([^"]*)"',l)
        if tag=='path' and a and dd:
            i=defs.setdefault(dd[1],len(defs));l=f'<use class="{c}" href="#g{i}" transform="matrix({",".join(("%.3f"%v if j<4 else "%.1f"%v).rstrip("0").rstrip(".") or "0" for j,v in enumerate(a))})"/>'
        z['svg'].append(l.replace(f'class="{c}"',f'class="{g}"',1))
    sys_=[]
    for z in sysl:
        x0=B[z['b'][0]][0]-60;x1=B[z['b'][-1]][0]+B[z['b'][-1]][2]+12;a,q=z['a']-12,z['z']+12
        sys_.append(dict(b=[z['b'][0],z['b'][-1]],vb=[round(x0),round(a),round(x1-x0),round(q-a)],y=round(z['y']),h=round(z['h']),x=[[round(B[i][0]),round(B[i][0]+B[i][2])] for i in z['b']],svg=''.join(z['svg'])))
    # casillas
    cas=[0]*nb;act=0
    for i,c in enumerate(C):
        if c['cas']: act=int(re.match(r'\d+',c['cas'])[0])
        cas[i]=act
        if act and (c['rep_f'] or act>1 or (i+1<nb and C[i+1]['cas'])): act=0
    nm=lambda n:n['p'][0]+{0:'',1:'#',-1:'b',2:'##',-2:'bb'}[n['p'][1]]
    comp=(4,4);bars=[]
    for c in C:
        comp=c['comp'] or comp;u=1.5 if comp[1]==8 and comp[0]%3==0 and comp[0]>3 else .5 if comp[1]==8 else 1
        bars.append([round(float(c['dur']),4),u])
    D={k:O[k] for k in('titulo','autor','frase','bpm','cartas','arm','tec','yt') if k in O}
    D.update(clave=O.get('clave',s),ped=int(O.get('ped',1)),bars=bars,ord=ordm,cas=cas if any(cas) else 0,
        notes=[[n['b'],round(float(n['t']-C[n['b']]['ini']),4),round(float(n['d']),4),nm(n),n['m'],n['h'],n['f'] or 0,int(n['g'])] for n in N],
        ch=CH,tr=[dict(t,b=[t['b'][0]-1,t['b'][1]-1]) for t in O['trozos']],uni=[[n,[a-1,z-1]] for n,a,z in O.get('uni',[])],sys=sys_,slot=slot,defs=''.join(f'<path id="g{i}" d="{d}"/>' for d,i in defs.items()))
    for t in D['tec']: t['b']=[t['b'][0]-1,t['b'][1]-1]
    for t in D['tr']: assert 0<=t['b'][0]<=t['b'][1]<nb,(s,t)
    D['arm']=dict(D['arm']);D['arm']['b']=[v-1 for v in D['arm']['b']]
    cub=sorted(i for t in D['tr'] for i in range(t['b'][0],t['b'][1]+1));fal=[i+1 for i in range(nb) if i not in cub]
    if fal: av.append('sin trozo: '+str(fal))
    j=json.dumps(D,ensure_ascii=False,separators=(',',':')).encode();d=os.path.join(W,s);os.makedirs(d,exist_ok=True)
    for f in('datos.json','datos.bin'):
        if os.path.exists(os.path.join(d,f)): os.remove(os.path.join(d,f))
    if O['libre']: open(os.path.join(d,'datos.json'),'wb').write(j)
    else: open(os.path.join(d,'datos.bin'),'wb').write(cifra(j))
    h=open(os.path.join(AQ,'pagina.html'),encoding='utf-8').read().replace('{{TITULO}}',O['titulo'] if O['libre'] else O['titulo']).replace('{{F}}','datos.json' if O['libre'] else 'datos.bin')
    open(os.path.join(d,'index.html'),'w',encoding='utf-8').write(h)
    print(f"{s}: {nb} compases, {len(N)} notas, {len(sys_)} sistemas, {len(j)//1024} KB",'| '+'; '.join(av) if av else '')
SAL=b'musicapiano-2026'
def cifra(b):
    import gzip
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    f=os.path.join(T,'clave.txt');k=hashlib.pbkdf2_hmac('sha256',open(f,encoding='utf-8').read().split()[0].encode(),SAL,310000,32)
    b=gzip.compress(b,9,mtime=0);iv=hashlib.sha256(k+b).digest()[:12];return iv+AESGCM(k).encrypt(iv,b,None)
def main(q):
    os.makedirs(os.path.join(W,'motor'),exist_ok=True)
    for f in('motor.js','juegos.js','manos.js','clase.js','motor.css','piano.mp3'): shutil.copy(os.path.join(AQ,f),os.path.join(W,'motor',f))
    OB=[]
    for f in sorted(glob.glob(os.path.join(T,'obras','*.py'))):
        s=os.path.basename(f)[:-3]
        if not q or s in q: o=runpy.run_path(f)['O'];o['slug']=s;OB.append(o)
    for o in OB: trabaja(o)
    J=[]
    for o in OB:
        for f in glob.glob(os.path.join(MO,o['slug']+'-*.svg')): os.remove(f)
        b=os.path.join(MO,o['slug']);J.append({'in':b+'.musicxml','out':[b+'.svg',b+'.mpos',b+'.spos']})
    json.dump(J,open(os.path.join(MO,'job%d.json'%os.getpid()),'w'));t=time.time()
    r=subprocess.run([MS,'-S',os.path.join(AQ,'estilo.mss'),'-j',os.path.join(MO,'job%d.json'%os.getpid())],capture_output=True,timeout=600)
    print('MuseScore',r.returncode,round(time.time()-t),'s')
    for o in OB: monta(o)
    print({k:v for k,v in vistos.items() if k in FUERA or k not in SC})
if __name__=='__main__': main(sys.argv[1:])
