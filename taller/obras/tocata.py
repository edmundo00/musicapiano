from c import *
def arregla(r):
    # Solo la Tocata: compases 1 a 30. En el 30 se quitan las notas de la fuga (del segundo tiempo y cuarto en adelante).
    p=r.find('part');M=p.findall('measure')
    for m in M[30:]: p.remove(m)
    from fractions import Fraction as F
    m=M[29];div=1
    for x in M:
        d=x.find('attributes/divisions')
        if d is not None: div=int(d.text)
        if x is m: break
    t=0;ult=0
    for e in list(m):
        if e.tag=='backup': t-=int(e.findtext('duration'))
        elif e.tag=='forward': t+=int(e.findtext('duration'))
        elif e.tag=='note':
            d=int(e.findtext('duration') or 0);a=ult if e.find('chord') is not None else t
            if e.find('chord') is None: ult=t;t+=d
            if a>=F(9,4)*div and e.find('rest') is None:
                if e.find('chord') is not None: m.remove(e);continue
                for g in list(e):
                    if g.tag in('pitch','tie','notations','accidental','stem','beam','lyric','notehead'): e.remove(g)
                e.insert(0,e.makeelement('rest',{}));e.set('print-object','no')
        elif e.tag=='direction' and t>=F(2)*div: m.remove(e)
        elif e.tag=='attributes' and t>0: m.remove(e)
O=dict(titulo='Tocata en Re menor',autor='Johann Sebastian Bach, BWV 565',libre=True,bpm=60,ped=0,arregla=arregla,
frase='El principio más famoso del órgano. Casi todo son las dos manos tocando lo mismo a una octava de distancia.',
acordes='Dm Dm@0,C#dim7/D@2 D 4*A7 Edim@0,Dm@1,C@2,Bb@3 Am@0,Gm@1,F@2,Edim@3 Dm@0,C#dim@1,C#dim7/D@2 A7 Dm A7 Dm/A Dm/A Dm A7,Dm A7 Dm Dm@0,Bdim7/G#@3.5 C#dim7/G 5*C#dim7 C#dim7@0,A7/G@2,Dm/F@3 Gm,A7 A7@0,Dm/F@2,A7@3 Dm',
trozos=[T('La llamada',1,3,'Re m, Do♯ dis7, Re','Un adorno y una caída, tres veces, cada una más grave. Después, un acorde que se construye nota a nota.','Lo mismo que la derecha, una octava más abajo. En el compás 2: Re, Do♯, Mi, Sol, Si♭, de abajo arriba.','La, Sol, La, y baja: Sol, Fa, Mi, Re, Do♯, Re.','El silencio después de cada llamada es parte de la música. No lo recortes.'),
T('Los tresillos',4,7,'La 7','Tres notas que giran: Re, Mi, Do♯. Suben, y luego todo una octava más arriba.','Igual que la derecha.','Re, Mi, Do♯, tres veces; Fa, Sol, Mi, tres veces; Si♭, Sol, La, tres veces.','Aprende los tres grupos y sabrás los cuatro compases.'),
T('La cascada',8,10,'baja de Si♭ a Do♯','Acordes rotos que bajan escalón a escalón durante dos compases.','Igual que la derecha. Al final, otra vez el acorde que se construye.','Sol, Si♭, Mi; Fa, La, Re; Mi, Sol, Do. La forma de la mano no cambia, solo baja una tecla blanca o negra.','Toca primero cada grupo de tres como un acorde de golpe.'),
T('El recitado',11,12,'La 7, Re m','La derecha sola, libre, y un acorde que lo cierra.','Calla. En el 12, Re en octava.','Do♯, Mi, Sol, Si♭, La, Sol, Fa, Mi, Re, Do♯. Es como si hablara.','Empieza lento, corre un poco y frena.'),
T('La nota fija',13,15,'La 7, Re m/La','El La no para de sonar mientras la melodía se mueve alrededor.','Solo La, entre nota y nota de la derecha.','Fa, Sol, La, Fa, Sol, La, Si♭, Sol. Luego baja. En el 15, lo mismo una octava más abajo.','Las manos se alternan muy juntas. Decide cuál va encima: suele ir mejor la derecha.'),
T('Los acordes que responden',16,19,'Re m, La 7','Frases sueltas a las que contestan tres acordes.','Re, Do, Si, La y octavas: Re, Do, Si♭, La.','Fa, Si♭, Fa; Mi, La, Mi; Re, Sol, Re. Después los acordes de cuatro notas.','Pregunta ligera, respuesta pesada.'),
T('Hacia el abismo',20,22,'Re m, Si dis7, Do♯ dis7','La respuesta se vuelve más dura y termina en un acorde que no resuelve.','Octavas que bajan: Do, Si♭, La, Sol♯, Sol.','Acordes de cinco notas en el 20 y el 22. Quita la de abajo si hace falta.','El bajo baja por semitonos. Ahí está la amenaza.'),
T('El remolino',23,26,'Do♯ dis7','Cuatro compases con un solo acorde: Do♯, Mi, Sol, Si♭.','Las mismas cuatro notas, más abajo.','Do♯, Mi, Do♯, Si♭, Do♯, Si♭. Y baja un escalón del acorde cada medio compás.','No leas nota a nota: solo hay cuatro notas y se repiten en todo el teclado.'),
T('El final',27,30,'La 7, Sol m, Re m','Acordes enormes y una bajada de octavas graves.','Octavas: La, Sol, La, Mi, Fa, Re, Mi, Do♯, Re. Si no llegas a las triples, toca dos notas.','La 7, Re menor, Sol menor, La 7. Cuatro notas cada uno.','Muy ancho y muy lento. El último acorde es Re menor y se queda sonando.')],
uni=[('Primera mitad',1,12),('Segunda mitad',13,30)],
cartas=[('Dm','La casa','Re, Fa, La.','Todo lo que asusta acaba aquí.',1),
('A7','La tensión','La, Do♯, Mi, Sol.','Do♯ sube a Re.',4),
('C#dim7/D','El trueno','Do♯, Mi, Sol y Si♭ sobre un Re grave que no encaja.','Las cuatro notas se cierran hacia Re.',2),
('Bdim7/G#','El segundo trueno','Sol♯, Si, Re, Fa. Otro disminuido, medio tono más arriba que el siguiente.','Baja a Do♯ disminuido.',20),
('Gm','La última puerta','El cuarto grado, justo antes de terminar.','Va a La 7 y de ahí a casa.',28)],
arm=A('Un acorde de cuatro notas iguales','Do♯, Mi, Sol, Si♭. Entre cada dos hay la misma distancia, tono y medio. Por eso no tiene centro y suena a peligro. Media Tocata está hecha con él.','Cuatro notas en todo el teclado','<p>Coloca la mano en Do♯, Mi, Sol, Si♭. Ahora súbela a Mi, Sol, Si♭, Do♯.</p><ul><li>Son las mismas cuatro teclas.</li><li>La mano tiene casi la misma forma.</li><li>El remolino recorre el teclado con ellas.</li></ul>',22,26),
tec=[X('Dos manos, una voz','Octavas entre las manos, exactamente a la vez.',1,3,'',40),
X('Tresillos','Cada grupo de tres, diez veces.',4,7,'',40,1),
X('Bloques que bajan','La cascada, primero en acordes.',8,10,'',40),
X('Manos alternas','La derecha y el La fijo.',13,15,'',40,1),
X('El remolino','Solo la derecha y sin pedal.',23,26,'d',40)],
yt=Y(('Tocata y fuga en Re menor','El órgano original.','Bach Toccata and Fugue in D minor organ'),('Tutorial','Versión para piano.','Bach Toccata D minor piano tutorial')))
