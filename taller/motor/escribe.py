# Escribe un MusicXML de piano a partir de voces: {(pentagrama,voz): [ [ (dur,[midis|nombres],{gracia,trino,tres}) ] por compas ]}
from fractions import Fraction as F
import re
TIP=[(F(6),'whole',1),(F(4),'whole',0),(F(3),'half',1),(F(2),'half',0),(F(3,2),'quarter',1),(F(1),'quarter',0),(F(3,4),'eighth',1),(F(1,2),'eighth',0),(F(3,8),'16th',1),(F(1,4),'16th',0),(F(1,8),'32nd',0)]
DIV=48
def nota(p,d,ch,st,v,x):
    s='<note>'
    if x.get('g'): s+='<grace/>'
    if ch: s+='<chord/>'
    s+='<rest/>' if p is None else f'<pitch><step>{p[0]}</step>'+(f'<alter>{p[1]}</alter>' if p[1] else '')+f'<octave>{p[2]}</octave></pitch>'
    t=x.get('tres');dd=d*F(3,2) if t else d
    if not x.get('g'): s+=f'<duration>{int(d*DIV)}</duration>'
    if p is not None:
        if x.get('lf'): s+='<tie type="stop"/>'
        if x.get('li'): s+='<tie type="start"/>'
    ty=next((q for q in TIP if q[0]==dd),None); assert ty,('duracion',d)
    s+=f'<voice>{v}</voice><type>{ty[1]}</type>'+('<dot/>'*ty[2])
    if t: s+='<time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification>'
    s+=f'<staff>{st}</staff>'
    nt=''
    if p is not None and x.get('lf'): nt+='<tied type="stop"/>'
    if p is not None and x.get('li'): nt+='<tied type="start"/>'
    if t in('ini','fin') and not ch: nt+=f'<tuplet type="{"start" if t=="ini" else "stop"}" bracket="{"yes" if x.get("num") else "no"}" show-number="{"actual" if x.get("num") else "none"}"/>'
    return s+(f'<notations>{nt}</notations>' if nt else '')+'</note>'
def escribe(f,voces,compas,arm,bpm,extra=None,claves=None,clave0=('G','F')):
    "extra[i]: dict(ini=1,fin=1,cas='1',casfin='stop',comp=(n,d),arm=k)  claves[i]=[(tiempo,'G'|'F')] para la mano izquierda"
    nb=max(len(v) for v in voces.values());o='<?xml version="1.0" encoding="UTF-8"?><score-partwise version="3.1"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">'
    for i in range(nb):
        e=(extra or {}).get(i,{});o+=f'<measure number="{i+1}"'+(' implicit="yes"' if e.get('impl') else '')+'>'
        if e.get('ini') or e.get('cas'): o+='<barline location="left">'+(f'<ending number="{e["cas"]}" type="start"/>' if e.get('cas') else '')+('<repeat direction="forward"/>' if e.get('ini') else '')+'</barline>'
        if i==0: o+=f'<attributes><divisions>{DIV}</divisions><key><fifths>{arm}</fifths></key><time><beats>{compas[0]}</beats><beat-type>{compas[1]}</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes><direction><direction-type><words> </words></direction-type><sound tempo="{bpm}"/></direction>'
        elif 'arm' in e or 'comp' in e: o+='<attributes>'+(f'<key><fifths>{e["arm"]}</fifths></key>' if 'arm' in e else '')+(f'<time><beats>{e["comp"][0]}</beats><beat-type>{e["comp"][1]}</beat-type></time>' if 'comp' in e else '')+'</attributes>'
        pri=True;largo=F(0)
        for (st,v),b in sorted(voces.items()):
            if i>=len(b) or not b[i]: continue
            if not pri: o+=f'<backup><duration>{int(largo*DIV)}</duration></backup>'
            pri=False;t=F(0);cl=list((claves or {}).get(i,[])) if st==2 else []
            for d,ps,x in b[i]:
                while cl and cl[0][0]<=t and not x.get('g'): q=cl.pop(0)[1];o+=f'<attributes><clef number="2"><sign>{q}</sign><line>{2 if q=="G" else 4}</line></clef></attributes>'
                if not ps: o+=nota(None,d,False,st,v,x)
                for k,p in enumerate(ps): o+=nota(p,d,k>0,st,v,x)
                if not x.get('g'): t+=d
            largo=t if largo==0 else largo; assert t==largo,('compas',i+1,st,v,t,largo)
        if e.get('fin') or e.get('casfin'): o+='<barline location="right">'+(f'<ending number="{e["casn"]}" type="{e["casfin"]}"/>' if e.get('casfin') else '')+('<repeat direction="backward"/>' if e.get('fin') else '')+'</barline>'
        o+='</measure>'
    open(f,'w',encoding='utf-8').write(o+'</part></score-partwise>')
ES=re.compile(r"([a-g])(isis|eses|is|es|s)?([',]*)")
def alt(t):
    m=ES.fullmatch(t);assert m,t
    return (m[1].upper(),{None:0,'is':1,'es':-1,'s':-1,'isis':2,'eses':-2}[m[2]],3+m[3].count("'")-m[3].count(','))
def lily(s):
    "trocito de LilyPond (alturas absolutas) -> [(dur,[(paso,alt,oct)],{})]"
    s=re.sub(r'[\[\]()!~|]',' ',s);out=[];d=F(1,2);x={}
    for t in re.findall(r'\\\w+|<[^>]+>[\d.]*|\}|\{|[a-gr][a-z\',]*[\d.]*|R[\d.]+',s):
        if t=='\\grace': x={'g':1,'_':1};continue
        if t=='\\tres': x={'tres':'si','_':1};n3=0;continue
        if t=='{': continue
        if t=='}': x={};continue
        m=re.fullmatch(r"(<[^>]+>|[a-gr][a-z',]*?|R)(\d+)?(\.*)",t);assert m,t
        if m[2]:
            d=F(4,int(m[2]))
            if m[3]: d=d*F(3,2)
        q=m[1];ps=[] if q in'rR' else [alt(z) for z in q.strip('<>').split()] if q[0]=='<' else [alt(q)];y={k:v for k,v in x.items() if k!='_'}
        if 'tres' in y: out.append((d*F(2,3),ps,{'tres':['ini','med','fin'][n3%3]}));n3+=1
        else: out.append((d,ps,y))
    return out
def compases(L,largos):
    out=[];i=0
    for l in largos:
        b=[];t=F(0)
        while t<l or (i<len(L) and L[i][2].get('g') and t<l):
            b.append(L[i])
            if not L[i][2].get('g'): t+=L[i][0]
            i+=1
        assert t==l,('no cuadra',len(out)+1,t,l,b[-3:]);out.append(b)
    assert i==len(L),('sobran',len(L)-i); return out
