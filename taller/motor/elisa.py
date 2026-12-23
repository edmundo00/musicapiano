# Transcribe Para Elisa (edicion de dominio publico de Mutopia, Breitkopf & Hartel 1888) a fuentes/para-elisa.musicxml
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from escribe import *
A1="a'8 r16 c' e' a' b'8 r16 e' gis' b' c''8 r16 e' e'' dis'' e'' dis'' e'' b' d'' c'' a'8 r16 c' e' a' b'8 r16 e' c'' b'"
B1="e''8. g'16 f'' e'' d''8. f'16 e'' d'' c''8. e'16 d'' c'' b'8 r16 e' e'' r r e'' e''' r r dis'' e''"
D="e''16 dis'' e'' b' d'' c'' "
up="e''16 dis'' e'' dis'' e'' b' d'' c'' "+A1+" a'4 a'8 r16 b' c'' d'' "+B1+" r r dis'' e'' dis'' e'' dis'' e'' b' d'' c'' "+A1+" a'8 r16 b' c'' d'' a'8 r16 <e' c''> <f' c''> <e' g' c''> "
up+=r"""\grace { f'16 a' } c''4 f''16. e''32 e''8 d'' bes''16. a''32 a''16 g'' f'' e'' d'' c''
 bes'8 a' \grace { bes'32 } a'32 g' a' bes' c''4 d''16 dis'' e''8. e''16 f'' a' c''4 d''16. b'32
 c''32 g'' g' g'' a' g'' b' g'' c'' g'' d'' g'' e'' g'' c''' b'' a'' g'' f'' e'' d'' g'' f'' d''
 c''32 g'' g' g'' a' g'' b' g'' c'' g'' d'' g'' e'' g'' c''' b'' a'' g'' f'' e'' d'' g'' f'' d''
 e''32 f'' e'' dis'' e'' b' e'' dis'' e'' b' e'' dis'' e''8. b'16 e'' dis''
 e''8. b'16 e'' dis'' e'' dis'' e'' dis'' e'' dis'' e'' dis'' e'' b' d'' c'' """
V=A1+" a'8 r16 b'16 c'' d'' "+B1+" r r dis'' e'' dis'' e'' dis'' e'' b' d'' c'' "+A1
up+=V+r""" a'8 r r <e' g' bes' cis''>4. <f' a' d''>4 <cis'' e''>16 <d'' f''> <gis' d'' f''>4 <gis' d'' f''>8 <a' c'' e''>4.
 <f' d''>4 <e' c''>16 <d' b'> <c' fis' a'>4 <c' a'>8 <c' a'>8 <e' c''> <d' b'> <c' a'>4.
 <e' g' bes' cis''>4. <f' a' d''>4 <cis'' e''>16 <d'' f''> <d'' f''>4 <d'' f''>8 <d'' f''>4.
 <g' ees''>4 <f' d''>16 <ees' c''> <d' f' bes'>4 <d' f' a'>8 <d' f' gis'>4 <d' f' gis'>8 <c' e' a'>4 r8 <e' b'>8 r r
 \tres { a16 c' e' a' c'' e'' d'' c'' b' a' c'' e'' a'' c''' e''' d''' c''' b'' a'' c''' e''' a''' c'''' e'''' d'''' c'''' b''' bes''' a''' gis''' g''' fis''' f''' e''' dis''' d''' cis''' c''' b'' bes'' a'' gis'' g'' fis'' f'' } """+D+V+" a'8 r"
LA="a,16 e a r r8 ";MI="e,16 e gis r r8 "
B2="c16 g c' r r8 g,16 g b r r8 a,16 e a r r8 "
dn="r8 R4. "+LA+MI+LA+"R4. "+LA+MI+"a,16 e a r a,16 e a r r8 "+B2+"e,16 e e' r r e' e'' r r dis'' e'' r r dis'' e'' r r8 R4. "+LA+MI+LA+"R4. "+LA+MI+LA+"a,16 e a <bes c'> <a c'> <g bes c'> "
dn+="""f16 a c' a c' a f bes d' bes d' bes f e' <f g bes> e' <f g bes> e' f a c' a c' a f a c' a c' a e a c' a <d d'> f
 g16 e' g e' g f' <c' e'>8 r16 <f' g'> <e' g'> <d' f' g'> <c' e' g'>8 <f a>8 <g b>
 c'8 r16 <f' g'> <e' g'> <d' f' g'> <c' e' g'>8 <f a>8 <g b> <gis b>8 r r R4. R4. R4. R4. """
W=LA+MI+LA+"R4. "+LA+MI+LA+B2+"e,16 e e' r r e' e'' r r dis'' e'' r r dis'' e'' r r8 R4. "+LA+MI+LA+"R4. "+LA+MI
def rep(n,v): return ' '.join([n+'16']+[n]*(v-1))+' '
dn+=W+rep('a,',30)+rep('<d, a,>',6)+rep('<dis, a,>',6)+rep('<e, a,>',4)+rep('<e, gis,>',2)+rep('<a,, a,>',1)+rep('a,',23)+rep('bes,',18)+rep('b,',6)+"c4 r8 <e gis>8 r r a,,8 r <a c' e'> <a c' e'> r <a c' e'> <a c' e'> r <a c' e'> <a c' e'> r r R4. R4. "+W+"<a,, a,>8 r"
U=lily(up);N=lily(dn);T=sum(d for d,_,x in U if not x.get('g'));T2=sum(d for d,_,x in N if not x.get('g'));print('negras',T,T2)
h=F(3,2);n0=(T-F(1,2)-7*h-1-1)/h;assert n0.denominator==1
lar=[F(1,2)]+[h]*7+[F(1)]+[h]*int(n0)+[F(1)]
R=compases(U,lar);L=compases(N,lar)
def fund(b): return [(sum(d for d,_,_ in b),[],{})] if all(not p for _,p,_ in b) and sum(d for d,_,_ in b) in(h,F(1),F(1,2)) else b
L=[fund(b) for b in L]
def busca(p): return None
claves={}
for i,b in enumerate(L):
    t=F(0);cl='F'
    alt_=[(p[2],p) for _,ps,_ in b for p in ps]
    # clave de sol si el compas entero esta por encima del do central
    if alt_ and min(12*o+{'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[p[0]] for o,p in alt_)>=48: claves[i]='G'
cv={};act='F'
for i in range(len(L)):
    q=claves.get(i,act if all(not p for _,p,_ in L[i]) and claves.get(i+1)=='G' else 'F')
    if q!=act: cv[i]=[(F(0),q)];act=q
ex={0:dict(ini=1,impl=1),8:dict(cas='1',casn='1',casfin='stop',fin=1),9:dict(cas='2',casn='2',casfin='stop'),10:dict(ini=1)}
# segunda repeticion: 13 compases y dos casillas
i1=next(i for i in range(12,40) if [p for _,p,_ in R[i]][-1]==[('D',0,5)] and i>14);print('casilla 1 en',i1+1)
ex[i1]=dict(cas='1',casn='1',casfin='stop',fin=1);ex[i1+1]=dict(cas='2',casn='2',casfin='stop')
escribe(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'fuentes','para-elisa.musicxml'),{(1,1):R,(2,2):L},(3,8),0,72,ex,cv)
print(len(R),'compases')
