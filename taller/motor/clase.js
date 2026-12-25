// Clase de hoy, tropiezo exacto, escalera de pasos por trozo, unir trozos y lectura. Se carga detrás de juegos.js
(()=>{
const M=window.MP,jg=M&&M.jg;if(!jg)return;const{$,E,D,G,N,TR,NB,al,ya,nn,cc}=M,{lanza,panel,bots,hoy,dias,lee,pon,pl,SLUG}=jg,NT=TR.length;
G.tr=G.tr||{};G.n=G.n||{};G.un=G.un||{};
const mano=h=>h=='d'?'derecha':'izquierda';
// ---------- notas de cada mano en orden, para saber de qué nota a cuál es cada salto
const EV={i:[],d:[]},IX={};for(const n of [...N].sort((a,b)=>a.b-b.b||a.o-b.o||a.m-b.m)){if(n.g)continue;const l=EV[n.h],u=l[l.length-1],k=n.b+'|'+n.o+'|'+n.h;if(u&&u.b==n.b&&Math.abs(u.o-n.o)<.02){u.n.push(n);IX[k]=l.length-1}else{l.push({b:n.b,o:n.o,h:n.h,n:[n]});IX[k]=l.length-1}}
const nom=e=>{const l=e.n.filter(n=>!(G.facil&&n.x));return(l.length?l:e.n).map(n=>nn(n.n)).join('-')};
// ---------- qué salto falla: G.tr guarda [bien, mal] de las notas que han fallado alguna vez
let C=null,ant=null,uk='',ut=0,um=false;
const apunta0=al.apunta;al.apunta=(q,b,x)=>{apunta0(q,b,x);const n=q==2?x.n2:x.n;if(!n||n.t==null||n.g||(C&&C.salto)||(!M.J().ok&&q==1))return;
 let malo=q>0;if(q==0&&x.seg!=null){if(ant!=null&&n.t>ant+.01&&x.seg-(n.t-ant)/M.nps()>1.5)malo=true;ant=n.t}
 const k=n.b+'|'+n.o+'|'+n.h,t=ya();if(k==uk&&t-ut<4&&(um||!malo)){ut=t;return}uk=k;ut=t;um=malo;
 let r=G.tr[k];if(!r){if(!malo)return;r=G.tr[k]=[0,0]}r[malo?1:0]++;if(r[0]+r[1]>16){r[0]/=2;r[1]/=2}};
const tropiezos=([a,z])=>Object.entries(G.tr).map(([k,[o,m]])=>{const[b,,h]=k.split('|');return{k,b:+b,h,i:IX[k],r:m/(o+m)*Math.min(1,(o+m)/4),m}}).filter(x=>x.i!=null&&x.b>=a&&x.b<=z&&x.m>=1.5&&x.r>=.2).sort((x,y)=>y.r-x.r);
// ---------- una pasada: se lanza, y al acabar o parar se llama a fin con el resultado
const corre=(c,o,fin)=>{C={fin,...o};lanza({juego:'clase',bucle:false,...c})};
const emp0=al.empieza;al.empieza=()=>{emp0();ant=null;uk='';sigue=null;if(C&&E.juego!='clase'&&!C.oye)C=null;if(C)C.t=ya()};
const vue0=al.vuelta;al.vuelta=(a,m,x)=>{if(C&&(E.juego=='clase'||C.oye)){C.vuelta?.(a,m,x);return true}return vue0(a,m,x)};
const acaba=()=>{C.hecho=true;setTimeout(()=>E.on&&M.para(true),0)};
const mar0=al.marca;al.marca=()=>E.juego=='clase'?C?.txt||'':mar0();
const fin0=al.fin;al.fin=()=>{if(!C||!(E.juego=='clase'||C.oye))return fin0();const c=C,J=M.J(),tot=M.L().filter(n=>!n.g).length;C=null;
 c.fin({ok:J.ok,mal:J.mal,mas:J.mas,comp:c.hecho||(E.esp?J.ok>=tot:J.ok+J.mal>=tot*.98),a:J.ok/Math.max(1,E.esp?J.ok+J.mas:J.ok+J.mal+J.mas*.5),oido:J.ok+J.mas>0});return true};
// ---------- paneles: el botón principal también se pulsa tocando cualquier tecla del piano, para no soltar las manos
let sigue=null,tS=0;
const toca0=al.toca;al.toca=(m,v,p)=>{toca0(m,v,p);tocadas++;if(tocadas==20&&!clase())try{localStorage.setItem('mp_actual',SLUG)}catch(e){}if(sigue&&!p&&ya()-tS>1.5){const f=sigue;sigue=null;$('res').hidden=true;setTimeout(f,350)}};let tocadas=0;
function di(h,txt,l,verM){const activo=navigator.userActivation?navigator.userActivation.hasBeenActive:true;panel(`<h3>${h}</h3>${txt.map(t=>`<p>${t}</p>`).join('')}${activo?`<p><small>También vale tocar cualquier tecla del piano para «${l[0][0]}».</small></p>`:''}`+bots(...l.map(([t],i)=>['c'+i,t]),...(verM&&window.__manos?[['man','Ver las manos']]:[])),r=>{sigue=null;if(r=='man'){$('res').hidden=false;__manos.abre();const k=setInterval(()=>{if(!$('manos').hidden)return;clearInterval(k);if(!$('res').hidden&&activo&&!$('tocar').hidden){sigue=l[0][1];tS=ya()}},200);return}l[+r.slice(1)][1]()});sigue=activo?l[0][1]:null;tS=ya()}
const enseña=(c)=>{M.abre({juego:'clase',bucle:false,...c});const l=M.S().L;if(l.length)E.pos=l[0].t};
const clase=()=>{const c=lee('mp_clase',null);return c&&c.d==hoy()&&c.i<c.l.length?c:null};
const vuelve=()=>M.va('jugar');
// ---------- el salto exacto: de la nota de antes a la de después, en bucle y esperando. El ritmo lo mide la app
const METAS=[0,50,75,95];
function salto(x,fin,dos){const l=EV[x.h],i=x.i,e=l[i],p=l[i-1]||e,s=l[i+1]&&l[i+1].b<=e.b+1?l[i+1]:e,cerca=p.b>=e.b-1?p:e,A=cerca.b*1e3+cerca.o,Z=s.b*1e3+s.o;
 const otra=x.h=='d'?'i':'d',hay=EV[otra].some(o=>{const q=o.b*1e3+o.o;return q>=A-.01&&q<=Z+.01});
 const c={b:[cerca.b,s.b],tr:[A,Z],esp:true,bucle:true,vel:100,i:dos||x.h=='i',d:dos||x.h=='d',tit:`Tu tropiezo. Compás ${e.b+1}, ${dos?'las dos manos':'mano '+mano(x.h)}`};enseña(c);
 if(!M.S().L.some(n=>n.b==e.b&&Math.abs(n.o-e.o)<.02&&n.h==x.h)){delete G.tr[x.k];return fin()}
 let me=0,li=0,ma=0,vu=0,pct=0;const txt=()=>me?`Objetivo: ${METAS[me]} % · ${li} de 2`:`Sin fallos · ${li} de 2`;
 di(dos?'Ahora, con las dos manos':'Tu tropiezo',[dos?'El mismo salto, juntando la otra mano.':`Compás ${e.b+1}, mano ${mano(x.h)}: ${cerca==e?`al llegar a <b>${nom(e)}</b>`:`de <b>${nom(cerca)}</b> a <b>${nom(e)}</b>`}.`,'Repite solo esto. Primero sin fallos, luego cada vez más rápido.'],[['Empezar',()=>corre(c,{salto:true,txt:txt(),vuelta(a,m,y){vu++;const J=M.L(),d=J[J.length-1].t-J[0].t,s=C.t1-C.t0;pct=d>.01&&s>0?Math.min(100,Math.round(d/(D.bpm/60)/s*100)):100;
   if(m+y){li=0;ma++;if(ma>=3&&me){me--;ma=0;M.avisoBreve('Más despacio, sin prisa')}else M.avisoBreve('Otra vez, con calma')}
   else{ma=0;if(pct>=METAS[me]){li++;if(li>=2){me++;li=0;if(me>=METAS.length)return acaba();M.avisoBreve(`¡Bien! Ahora al ${METAS[me]} %`)}else M.avisoBreve(me?`Limpio, al ${pct} %`:'Limpio. Otra igual')}else M.avisoBreve(`Limpio, al ${pct} %. Busca el ${METAS[me]} %`)}
   if(vu>=30)return acaba();C.txt=txt();M.marca()}},r=>{const bien=me>=METAS.length,t=G.tr[x.k];if(t&&bien&&(dos||!hay)){t[0]=Math.max(3,t[0]);t[1]=1;M.guarda()}
   if(bien&&hay&&!dos)return salto(x,fin,true);
   if(bien)return di('¡Salto superado!',['Ya sale a velocidad. Si vuelve a fallar, volverá a salir.'],[['Seguir',()=>fin(true)]]);
   di(r.comp?'Por hoy vale':'Lo dejas aquí',[r.comp?'Has repetido bastante. Mañana saldrá mejor.':'Lo tienes apuntado para otro día.'],[['Seguir',()=>fin(false)],['Repetirlo',()=>salto(x,fin,dos)]])})],['Saltar',()=>fin(false)]],true)}
const apu1=al.apunta;al.apunta=(q,b,x)=>{if(C&&C.salto&&q==0&&x.n){const L=M.L();if(x.n.t<=L[0].t+.02)C.t0=ya();if(x.n.t>=L[L.length-1].t-.02)C.t1=ya()}apu1(q,b,x)};
// ---------- escalera de un trozo: sube si sale, baja si no
const ESC=[['Escúchalo',{vel:100}],['Izquierda sola',{esp:true,vel:60,d:false}],['Derecha sola',{esp:true,vel:60,i:false}],['Las dos manos, sin prisa',{esp:true,vel:60}],['A ritmo, al 50 %',{vel:50}],['A ritmo, al 70 %',{vel:70}],['A ritmo, al 85 %',{vel:85}],['A velocidad real',{vel:100}]],PASO={0:0,1:1,2:2,4:3,7:4};
const PRU={mudo:true,otra:true,metro:true},cfgE=(b,p)=>({b,...(ESC[p][1].esp?{}:PRU),...ESC[p][1]});
const est=k=>{if(G.n[k])return G.n[k];const h=G.p[k]||[];return{p:h[4]?7:h[3]?5:h[2]?3:h[1]?2:h[0]?1:0,f:0,c:0,d:''}};
const hayM=(b,h)=>N.some(n=>n.h==h&&!n.g&&n.b>=b[0]&&n.b<=b[1]);
const vale=(k,p)=>{const i=hayM(TR[k].b,'i'),d=hayM(TR[k].b,'d');return p==1?i:p==2?d:p==3?i&&d:true},mueve=(k,p,s)=>{do p+=s;while(p>0&&p<8&&!vale(k,p));return p};
const guardaE=(k,n)=>{G.n[k]=n;M.guarda()};
const hecho=(k,p)=>{if(PASO[p]!=null){(G.p[k]=G.p[k]||[])[PASO[p]]=1;M.guarda();M.pintaMapa()}};
const porc=r=>`${Math.round(r.a*100)} % bien`;
// ---------- pasada: el trozo que ya sale, dentro de la obra. La app toca lo de antes y lo de después; lo que ya se sabe de los lados, también lo toca el alumno. Sin notas ni examen
const OBRA={4:50,5:50,6:70,7:85,8:100};
const lado=(k,b,de,s)=>{const v=D.bpm/60*(OBRA[est(k).p]||50)/100;let t=0,q=de;for(let i=de+s;s<0?i>=b:i<=b;i+=s){t+=D.bars[i][0]/v;if(t>20&&q!=de)break;q=i}return q}; // de cada lado, 20 segundos como mucho
function contexto(k){const[a,z]=TR[k].b,sabe=j=>est(j).p>=5,an=TR[k-1],si=TR[k+1],pega=an&&an.b[1]>=a-1&&an.b[0]<a,sale=si&&si.b[0]<=z+1&&si.b[1]>z,A=lado(k,pega?Math.max(an.b[0],a-8):Math.max(0,a-4),a,-1),Z=lado(k,sale?Math.min(si.b[1],z+8):Math.min(NB-1,z+4),z,1),yo=[pega&&sabe(k-1)?A:a,sale&&sabe(k+1)?Z:z];
 M.abre({b:[a,z]});const mios=[...M.S().q];for(const b of[[A,Z],[A,z],[a,Z]]){if(b[0]==a&&b[1]==z)continue;M.abre({b});const q=M.S().q;if(mios.every(x=>q.includes(x)))return{b,yo:[Math.max(b[0],yo[0]),Math.min(b[1],yo[1])]}}return null}
function pasada(k,fin){const x=contexto(k);if(!x)return fin();const c={...x,vel:OBRA[est(k).p]||50,mudo:true,otra:true,juego:null,bucle:false,tit:`${k+1}. ${TR[k].n}. Dentro de la obra`};enseña(c);const todo=x.yo[0]==x.b[0]&&x.yo[1]==x.b[1];
 const va=()=>corre(c,{oye:true},r=>di(r.oido?'Así encaja en la obra':'Así suena en la obra',[`${cc(x.b)}, al ${E.vel} %.`],[['Seguir',fin],['Otra vez',va]]));
 di('Ahora, dentro de la obra',[todo?`${cc(x.b)}, seguidos: ya te los sabes todos.`:`Tú tocas ${x.yo[0]==x.yo[1]?`el compás ${x.yo[0]+1}`:`del compás ${x.yo[0]+1} al ${x.yo[1]+1}`}. Lo demás lo toca la app.`,'Aquí no se examina nada. Si te pierdes, sigue adelante.'],[['Empezar',va],['Saltar',fin]])}
function escalera(k,hasta,fin,dir){const n={...est(k)},b=TR[k].b;G.u=k;M.guarda();if(n.p>0&&n.p<8&&!vale(k,n.p))n.p=mueve(k,n.p,1);
 if(n.p>7||(hasta&&ya()>hasta))return n.p>3?pasada(k,()=>fin(n.p>7)):fin(false);const p=n.p,c={...cfgE(b,p),tit:`${k+1}. ${TR[k].n}. ${ESC[p][0]}`};if(!p){c.juego=null;c.bucle=false}enseña(c);
 const va=()=>corre(c,p?{}:{oye:true},r=>{if(!p){if(r.comp||r.oido||M.S().lar){n.p=mueve(k,0,1);n.d=n.d||'';guardaE(k,n);hecho(k,0)}return escalera(k,hasta,fin)}
  if(!r.oido)return di('No te he oído',['No ha llegado ninguna tecla. Mira que el piano esté encendido y enchufado.'],[['Otra vez',()=>escalera(k,hasta,fin,true)],['Dejarlo',()=>fin(false)]]);
  if(!r.comp)return di('Lo dejas a medias',['Llega al final para saber si subes de paso.'],[['Otra vez',()=>escalera(k,hasta,fin,true)],['Dejarlo',()=>fin(false)]]);
  n.d=hoy();const m=ESC[p][1].esp?.9:.85;if(r.a>=m){hecho(k,p);n.p=mueve(k,p,1);n.f=0;n.c=0;guardaE(k,n);nota1(`«${TR[k].n}»: ${ESC[p][0].toLowerCase()}, superado`);
   if(n.p>7)return di('¡Trozo dominado!',[porc(r)+` a velocidad real.`],[['Seguir',()=>pasada(k,()=>fin(true))]]);return di('¡Subes de paso!',[porc(r)+'.',`Ahora: ${ESC[n.p][0].toLowerCase()}.`],[['Empezar',()=>escalera(k,hasta,fin,true)],n.p>3?['Tocarlo en la obra',()=>pasada(k,()=>fin(false))]:['Dejarlo',()=>fin(false)]])}
  n.f=(n.f||0)+1;let t=porc(r)+`. Hace falta un ${Math.round(m*100)} %.`;const ab=mueve(k,p,-1);if((r.a<.55||n.f>=3)&&ab>0){n.p=ab;n.f=0;t+=` Bajamos un paso: ${ESC[ab][0].toLowerCase()}.`}guardaE(k,n);
  const x=tropiezos(b)[0],sg=()=>escalera(k,hasta,fin,true);di('Casi',[t,...(x?[`Donde más te atascas: compás ${x.b+1}, mano ${mano(x.h)}.`]:[])],x?[['Practicar ese salto',()=>salto(x,sg)],['Repetir el trozo',sg],['Dejarlo',()=>fin(false)]]:[['Otra vez',sg],['Dejarlo',()=>fin(false)]])});
 if(dir&&p)return va();
 di(`${k+1}. ${TR[k].n}`,[`<b>${ESC[p][0]}.</b> ${p?ESC[p][1].esp?'La música te espera en cada nota.':'Con metrónomo, de principio a fin.':'Mira las teclas y no toques todavía.'}`],[['Empezar',va],...(p?[]:[['Ya me lo sé',()=>{n.p=mueve(k,0,1);guardaE(k,n);hecho(k,0);escalera(k,hasta,fin)}]]),['Dejarlo',()=>fin(false)]],p>0)}
// ---------- otro día: comprobar que no se ha olvidado (a los 1, 3, 7, 14 y 30 días)
const vence=()=>TR.map((_,k)=>[k,est(k)]).filter(([,n])=>n.p>=4&&(!n.d||dias(n.d,hoy())>=[1,3,7,14,30][n.c||0])).sort((a,b)=>(a[1].d||'').localeCompare(b[1].d||'')).map(x=>x[0]);
function comprueba(k,fin){const n={...est(k)},p=Math.max(3,Math.min(7,n.p-1)),q=vale(k,p)?p:4,c={...cfgE(TR[k].b,q),tit:`Repaso. ${TR[k].n}`};enseña(c);
 di('¿Te acuerdas?',[`Trozo ${k+1}, «${TR[k].n}». ${ESC[q][0]}, una vez.`],[['Empezar',()=>corre(c,{},r=>{if(!r.oido||!r.comp)return di('Sin terminar',['Lo dejamos para otro día.'],[['Seguir',fin],['Otra vez',()=>comprueba(k,fin)]]);n.d=hoy();const ok=r.a>=.7;if(ok)n.c=Math.min(4,(n.c||0)+1);else{n.c=0;n.p=Math.max(3,n.p-1);if(!vale(k,n.p))n.p=4}guardaE(k,n);nota1(`Repaso de «${TR[k].n}»: ${Math.round(r.a*100)} %`);
  di(ok?'No se te ha olvidado':'Se te ha oxidado un poco',[porc(r)+'.',ok?`Vuelve a salir dentro de ${pl([1,3,7,14,30][n.c],'día','días')}.`:'Baja un paso y mañana vuelve a salir.'],[['Seguir',fin]])})],['Saltar',fin]])}
// ---------- unir: el final de un trozo con el principio del siguiente
const UN=[{esp:true,vel:60},{...PRU,vel:60},{...PRU,vel:90}],junta=k=>k+1<NT&&TR[k+1].b[0]==TR[k].b[1]+1,rangoU=k=>[Math.max(TR[k].b[0],TR[k].b[1]-1),Math.min(TR[k+1].b[1],TR[k+1].b[0]+1)];
const paraUnir=()=>TR.map((_,k)=>k).find(k=>junta(k)&&(G.un[k]||0)<3&&est(k).p>=5&&est(k+1).p>=5);
function unir(k,fin,v=0,dir){const u=Math.min(2,G.un[k]||0),b=rangoU(k),c={b,...UN[u],tit:`Unir los trozos ${k+1} y ${k+2}`};enseña(c);
 const va=()=>corre(c,{},r=>{const ok=r.comp&&r.oido&&r.a>=.85;if(ok){G.un[k]=u+1;M.guarda();nota1(`Unión de los trozos ${k+1} y ${k+2}, paso ${u+1} de 3`)}
  if(ok&&u==2)return di('¡Trozos unidos!',[porc(r)+'.'],[['Seguir',fin]]);if(!ok&&v>=2)return di('Mañana más',['Lo repetimos otro día.'],[['Seguir',fin]]);di(ok?'¡Bien!':'Otra vez',[r.comp?porc(r)+'.':'Llega hasta el final.'],[[ok?'Más rápido':'Repetir',()=>unir(k,fin,ok?v:v+1,true)],['Dejarlo',fin]])});
 if(dir)return va();
 di(`Unir los trozos ${k+1} y ${k+2}`,[`${cc(b)}. ${u?`A ritmo, al ${UN[u].vel} %.`:'La música te espera.'} No te pares al cambiar de trozo.`],[['Empezar',va],['Saltar',fin]],true)}
// ---------- leer: cada nivel quita una ayuda. El nivel vale para todas las obras
const LEE=['','Notas sin nombre','Sin notas que caen','Solo la partitura'];
function leer(b0,fin,v=0,mas){const L=lee('mp_leer',{n:1,c:0}),op=[];for(let b=b0[0];b<=b0[1];b++){const z=Math.min(b0[1],b+1);for(const h of['d','i'])if(EV[h].filter(e=>e.b>=b&&e.b<=z).length>=3)op.push([b,z,h])}
 if(!op.length)return fin();const[a,z,h]=op[Math.floor(Math.random()*op.length)],dos=L.n==3&&L.c>1,c={b:[a,z],esp:true,vel:60,ley:L.n,i:dos||h=='i',d:dos||h=='d',tit:`Leer. ${LEE[L.n]}`};enseña(c);
 di('Leer la partitura',[`<b>Nivel ${L.n} de 3: ${LEE[L.n].toLowerCase()}.</b> ${cc([a,z])}, ${dos?'las dos manos':'mano '+mano(h)}.`,'Mira las notas arriba, no el teclado. Si te atascas, la tecla se ilumina.'],[['Empezar',()=>corre(c,{},r=>{if(!r.comp)return di('Sin terminar',['La lectura no cambia de nivel.'],[['Seguir',fin],['Otra vez',()=>leer(b0,fin,v,mas)]]);let t='';if(r.a>=.9){L.c++;if(L.c>=3&&L.n<3){L.n++;L.c=0;t=`Subes al nivel ${L.n}: ${LEE[L.n].toLowerCase()}.`;nota1(`Lectura: nivel ${L.n}`)}}else if(r.a<.6){L.c=0;if(L.n>1){L.n--;t=`Bajas al nivel ${L.n}, para afianzar.`}}pon('mp_leer',L);
  const sg=()=>leer(b0,fin,v+1,mas);di(r.a>=.9?'¡Bien leído!':'Leído',[porc(r)+'. '+t],!mas&&v>=1?[['Seguir',fin],['Otro',sg]]:[['Otro',sg],['Seguir',fin]])})],['Saltar',fin]])}
// ---------- clase de hoy: la portada prepara la lista (mp_clase) y cada obra hace sus partes
const NOM={cal:'Calentamiento',rep:'Repaso',salto:'Tropiezos',tro:'Trozo del día',unir:'Unir',leer:'Lectura',gusto:'Por gusto'};
function nota1(t){const c=clase();if(c){c.r=(c.r||[]).concat(t).slice(-12);pon('mp_clase',c)}}
function parte(){const c=clase();if(!c)return;const x=c.l[c.i],ult=c.i==c.l.length-1;if(x.s!=SLUG){location.href=`../${x.s}/#clase`;return}
 let salida=false;const sig=()=>{if(salida)return;salida=true;jg.vuelca();const d=clase()||c;d.i=c.i+1;pon('mp_clase',d);if(d.i>=d.l.length)return final(d);parte()};
 const t=x.t;if(t=='cal'){if(x.b>=NB||!N.some(n=>n.b==x.b))return sig();const k={b:[x.b,x.b],esp:true,vel:60,bucle:true,tit:`Clase de hoy. Calentamiento`};enseña(k);return di('Calentamiento',[`${D.titulo}, compás ${x.b+1}. Un minuto, sin prisa.`],[['Empezar',()=>corre(k,{vuelta(){if(ya()-C.t>60)acaba();else M.avisoBreve('Sigue, otra vez')}},sig)],['Saltar',sig],['Dejar la clase',deja]])}
 if(t=='rep'){const l=vence().slice(0,x.n||2);if(!l.length&&x.n)l.push(TR.reduce((a,_,k)=>est(k).p>est(a).p?k:a,Math.min(G.u|0,NT-1)));const otro=()=>l.length?comprueba(l.shift(),otro):sig();return otro()}
 if(t=='salto'){const l=tropiezos([0,NB-1]).slice(0,2),otro=()=>l.length?salto(l.shift(),ok=>{if(ok)nota1('Un tropiezo superado');otro()}):sig();return otro()}
 if(t=='tro'){const k=delDia();if(k<0)return sig();return escalera(k,ya()+420,sig)}
 if(t=='unir'){const k=paraUnir();return k==null?sig():unir(k,sig)}
 if(t=='leer'){const k=TR.findIndex((_,j)=>est(j).p==0);return leer(k<0?[0,NB-1]:TR[k].b,sig)}
 if(t=='gusto')return gusto(sig);sig()}
const delDia=()=>{const u=Math.min(G.u|0,NT-1);if(est(u).p<6)return u;let k=TR.findIndex((_,j)=>est(j).p<6);if(k<0)k=TR.findIndex((_,j)=>est(j).p<8);return k};
function gusto(fin){let me=null,a=null;for(let k=0;k<=NT;k++){const ok=k<NT&&est(k).p>=5;if(ok&&(a==null||!junta(k-1))){if(a!=null&&(!me||k-a>me[1]-me[0]))me=[a,k];a=k}if(!ok&&a!=null){if(!me||k-a>me[1]-me[0])me=[a,k];a=null}}
 const k=Math.min(G.u|0,NT-1),b=me?[TR[me[0]].b[0],TR[me[1]-1].b[1]]:TR[k].b,uni=hayM(b,'i')&&hayM(b,'d'),c=me?{b,vel:80,mudo:true,otra:true,juego:null,bucle:false}:{b,vel:80,esp:true,otra:true,i:!uni&&hayM(b,'i'),juego:null,bucle:false};enseña(c);
 di('Y ahora, por gusto',[me?`${cc(b)}: lo que ya te sabes, seguido. Aquí no se examina nada.`:uni?'Tú tocas la derecha y la app te acompaña con la izquierda.':'Tócalo una vez, sin prisa.'],[['Empezar',()=>corre(c,{oye:true},fin)],['Saltar',fin]])}
function deja(){sigue=null;jg.vuelca();location.href='../#practica'}
function final(c){const r=c.r||[];try{localStorage.setItem('mp_clasef',hoy())}catch(e){}enseña({b:TR[Math.min(G.u|0,NT-1)].b});const m=Math.round((lee('mp_diario',{})[hoy()]?.s||0)/60);panel(`<h3>Clase terminada</h3><p>Hoy llevas ${pl(m,'minuto','minutos')} tocando.</p>${r.length?'<ul>'+r.map(t=>`<li>${t}</li>`).join('')+'</ul>':''}<p>Mañana, otra. Lo que hoy ha costado volverá a salir.</p>`+bots(['c0','Terminar']),deja)}
// ---------- entradas: Jugar, resumen y Aprender
const nada=(h,t)=>{M.va('tocar');di(h,[t],[['Volver',vuelve]])};
function modo(id,b,r){if(id=='salto'){const l=tropiezos(b);if(!l.length)return nada('Sin tropiezos aquí','Toca este trozo unas cuantas veces y te diré dónde te atascas.');return salto(l[0],vuelve)}
 if(id=='leer')return leer(b,vuelve,0,true);if(id=='unir'){const k=r<NT-1?r:paraUnir()??0;if(!junta(k))return nada('Nada que unir','El trozo siguiente no va justo detrás de este.');if((G.un[k]||0)>2)G.un[k]=1;return unir(k,vuelve)}}
const ext0=al.extra;al.extra=()=>{const x=tropiezos(E.b)[0];return(ext0()||'')+(x?`<div class="fila"><button data-r="salto">Practicar el salto que falla, compás ${x.b+1}</button></div>`:'')};
const cli0=al.click;al.click=b=>{if(b.dataset.r=='salto'){$('res').hidden=true;const e=[...E.b],x=tropiezos(e)[0];if(x)salto(x,()=>M.abre({b:e}));return true}return cli0(b)};
al.apr=k=>{const n=est(k),p=n.p>7?null:ESC[n.p][0];$('aprender').querySelector('.lista').insertAdjacentHTML('afterbegin',`<div><div><h3>Que me lleve la app</h3><p>${p?`Te toca: ${p.toLowerCase()}. Sube de paso si te sale y baja si no.`:'Dominado a velocidad real. Empieza otra vez al 70 %.'}</p></div><button class="pri" id="lleva">Empezar</button></div>`);$('aprender').querySelector('.lista').insertAdjacentHTML('beforeend','<div><div><h3>Dentro de la obra</h3><p>Tú tocas este trozo y la app toca lo que va antes y después, sin parar.</p></div><button id="dentro">Abrir</button></div>');$('dentro').onclick=()=>pasada(k,()=>M.va('aprender'));$('lleva').onclick=()=>{if(n.p>7)guardaE(k,{...n,p:5,f:0});escalera(k,0,()=>M.va('aprender'))}};
// ---------- «Seguir donde lo dejé»: abre el trozo y el paso que tocan
function seguir(){const k=delDia(),fin=()=>M.va('mapa');k<0?gusto(fin):escalera(k,0,fin)}
function pintaSeg(){const k=delDia(),nuevo=!TR.some((_,j)=>est(j).p);$('seguir').textContent=nuevo?'Empezar':k<0?'Tocar lo que me sé':'Seguir donde lo dejé';$('segtx').textContent=k<0?'Todos los trozos dominados.':`Te toca el trozo ${k+1}, «${TR[k].n}»: ${ESC[est(k).p][0].toLowerCase()}.`}
$('seguir').onclick=seguir;pintaSeg();
const va0=al.va;al.va=v=>{if(v!='tocar')sigue=null;if(v=='mapa')pintaSeg();va0(v)};
M.clase={modo,parte};if(location.hash=='#clase')parte();
window.__c={tropiezos,est,vence,paraUnir,EV,IX,salto,escalera,comprueba,unir,leer,gusto,parte,pasada,contexto,seguir,get C(){return C},get sigue(){return sigue}};
})();
