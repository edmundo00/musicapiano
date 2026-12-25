// Motor comun de los cursos. Posiciones en negras. Los datos de cada obra estan en datos.json (o datos.bin, cifrado).
(async()=>{
const $=i=>document.getElementById(i),aqui=document.currentScript?.src||new URL('../motor/motor.js',location.href).href,F=document.body.dataset.f;
async function abreCifrado(){
 const b=new Uint8Array(await(await fetch(F)).arrayBuffer());
 const prueba=async k=>{const c=await crypto.subtle.importKey('raw',k,'AES-GCM',false,['decrypt']);const p=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},c,b.slice(12));
  return JSON.parse(await new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('gzip'))).text())};
 let g;try{g=localStorage.getItem('mp_llave')}catch(e){}
 if(g)try{return await prueba(new Uint8Array(g.match(/../g).map(x=>parseInt(x,16))))}catch(e){}
 document.body.insertAdjacentHTML('afterbegin',`<div id="llave"><h1>${document.title}</h1><p>Esta obra está cerrada en este aparato. Se abre con el enlace personal o su código QR: basta con usarlo una vez y quedan abiertas todas.</p><a class="b" href="../">Volver a las obras</a></div>`);return null}
let D;try{D=F.endsWith('.bin')?await abreCifrado():await(await fetch(F)).json()}catch(e){document.body.insertAdjacentHTML('afterbegin','<p style="padding:24px">No se ha podido cargar la obra. Conéctate a internet y vuelve a abrirla.</p>');return}
if(!D)return;
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${D.defs}</defs></svg><nav id="nav" aria-label="Apartados"></nav><main>
<section id="mapa"><div class="telon"><h1>${D.titulo}</h1><p>${D.autor}. ${D.bars.length} compases en ${D.tr.length} trozos.</p><div class="fila" style="margin-top:16px"><button class="pri" id="seguir">Seguir donde lo dejé</button><button id="oir">Escuchar entera</button></div><p id="segtx"></p><svg preserveAspectRatio="none" viewBox="0 0 400 30" aria-hidden="true"><path fill="#1b0508" d="M0 30H400V0H0z"/><path id="zig" fill="none" stroke="#fff3ee" stroke-width="6"/></svg></div>
<h2>Tu camino</h2><p>${D.frase}</p><div class="trozos" id="ltro"></div></section>
<section id="aprender" hidden></section>
<section id="tocar" hidden><div class="bar"><button class="pri" id="play">Tocar</button><select id="sel" aria-label="Trozo"></select><label class="rg">Del <select id="desde" aria-label="Primer compás"></select></label><label class="rg">al <select id="hasta" aria-label="Último compás"></select></label><button id="menos" aria-label="Más lento">−</button><span id="vel" style="min-width:46px;text-align:center;font-weight:700"></span><button id="mas" aria-label="Más rápido">+</button><select id="mano" aria-label="Mano"><option value="a">Las dos manos</option><option value="i">Izquierda</option><option value="d">Derecha</option></select><span class="par"><button id="esp">Me espera</button><button id="rit">A ritmo</button></span><button id="metro">Metrónomo</button><button id="mus">Música</button><button id="midi">Conectar piano</button><button id="bopc" aria-expanded="false" aria-controls="opc">Más</button><div id="opc" hidden><button id="bucle">Repetir en bucle</button><button id="nom">Nombres de las notas</button><button id="facil">Sin octavas</button><button id="son" hidden></button></div></div>
<div id="jtit" hidden></div><div id="tira"></div><div id="caja"><canvas id="lona"></canvas><div id="marca"></div><div id="aviso" role="status"></div><div id="res" hidden></div></div></section>
<section id="otros" hidden><h2>Más</h2><div class="modos" id="lotros"></div></section><section id="jugar" hidden></section><section id="partitura" hidden><div class="fila" style="margin-bottom:12px"><h2 style="margin-right:auto">Partitura</h2><button id="pplay">Escuchar</button></div><div id="elige"><span id="eltx" role="status"></span><button class="pri" id="elpr">Practicar</button><button id="elno">Quitar</button></div><p>Los dedos están en Practicar, sobre las notas que caen: son una propuesta, cámbialos si tu mano pide otra cosa.</p><div id="hojas"></div></section>
<section id="armonia" hidden></section>
<section id="tecnica" hidden><h2>Técnica</h2><p>Ejercicios sacados de la propia pieza. Cada uno se abre ya preparado, con su mano y su velocidad.</p><div class="lista" id="ltec"></div></section>
<section id="memoria" hidden><h2>De memoria</h2><p>La partitura va desapareciendo. Mantén el dedo sobre un compás para espiarlo.</p><div class="fila" id="niv"></div><div class="fila" style="margin:10px 0"><select id="msel" aria-label="Trozo de memoria"></select><button id="mplay">Comprobar de oído</button></div><div id="mhojas"></div></section>
<section id="progreso" hidden></section><section id="video" hidden><h2>Vídeo</h2><div class="lista" id="lvid"></div></section></main>`);
// ---------- nombres y acordes
const LET={C:'Do',D:'Re',E:'Mi',F:'Fa',G:'Sol',A:'La',B:'Si'},PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},al=s=>s.replace(/#/g,'♯').replace(/b/g,'♭'),nn=n=>LET[n[0]]+al(n.slice(1)),sg=s=>s.replace(/([A-G])b/g,'$1♭').replace(/([A-G])#/g,'$1♯').replace('7b9','7(♭9)').replace('m7b5','m7(♭5)');
const CAL={'':['mayor',[0,4,7]],m:['menor',[0,3,7]],7:['séptima',[0,4,7,10]],m7:['menor séptima',[0,3,7,10]],maj7:['séptima mayor',[0,4,7,11]],dim:['disminuido',[0,3,6]],dim7:['séptima disminuida',[0,3,6,9]],m7b5:['semidisminuido',[0,3,6,10]],aug:['aumentado',[0,4,8]],sus4:['con cuarta',[0,5,7]],sus2:['con segunda',[0,2,7]],6:['mayor con sexta',[0,4,7,9]],m6:['menor con sexta',[0,3,7,9]],5:['sin tercera',[0,7]],mM7:['menor con séptima mayor',[0,3,7,11]],9:['novena',[0,4,7,10,14]],m9:['menor con novena',[0,3,7,10,14]],maj9:['mayor con novena',[0,4,7,11,14]],add9:['mayor con novena añadida',[0,4,7,14]],'7b9':['séptima con novena menor',[0,4,7,10,13]],'7sus4':['séptima con cuarta',[0,5,7,10]]};
const acd=s=>{const m=s.match(/^([A-G][#b]?)([^/]*)(?:\/(.+))?$/),r=(PC[m[1][0]]+(m[1][1]=='#'?1:m[1][1]=='b'?11:0))%12,b=m[3]?(PC[m[3][0]]+(m[3][1]=='#'?1:m[3][1]=='b'?11:0))%12:r;return{c:s,es:nn(m[1])+' '+CAL[m[2]][0]+(m[3]?' con bajo en '+nn(m[3]):''),n:CAL[m[2]][1].map(i=>48+r+i),bj:36+b,bem:/b/.test(m[1]+(m[3]||''))||/^(F|C|G|D)/.test(m[1])&&/^(m|dim|7b9)/.test(m[2])&&m[1][1]!='#'}};
const ESB=['Do','Re♭','Re','Mi♭','Mi','Fa','Fa♯','Sol','La♭','La','Si♭','Si'],ESS=['Do','Do♯','Re','Re♯','Mi','Fa','Fa♯','Sol','Sol♯','La','La♯','Si'];
// ---------- contenido
const TR=D.tr,NT=TR.length,NB=D.bars.length,U=NB-1,PASOS=['Escuchar','Izquierda sola','Derecha sola','Juntas despacio','A tempo'];
const RAN=TR.map((t,i)=>({n:`${i+1}. ${t.n}`,b:t.b}));
for(const[n,b]of D.uni)RAN.push({n,b});for(let i=0;i<NT-1;i++)if(TR[i+1].b[0]==TR[i].b[1]+1)RAN.push({n:`Unir trozos ${i+1} y ${i+2}`,b:[TR[i].b[0],TR[i+1].b[1]]});RAN.push({n:'Toda la pieza',b:[0,U]});
const AC=D.cartas.map(([c,r,t,de,v])=>({...acd(c),r,t,de,v:v-1})),TEC=D.tec;
// ---------- estado
let G={};try{G=JSON.parse(localStorage.getItem(D.clave)||'{}')}catch(e){}
G.p=G.p||{};G.u=Math.min(G.u|0,NT-1);const guarda=()=>{try{localStorage.setItem(D.clave,JSON.stringify(G))}catch(e){}};
const MODO={oir:false,otra:false,ciega:false,auto:false,tres:false,juego:null,ley:0,tr:null,yo:null},gan={},flota=[];
// Metrónomo y Música son del alumno: se quedan como los deja en todos los modos. E.oir (Escuchar) suena siempre; E.otra obliga a que suene lo que no toca el alumno
const GUSTO={metro:true,mus:false};for(const k in GUSTO)try{const v=localStorage.getItem('mp_'+k);if(v)GUSTO[k]=v=='1'}catch(e){}
let LAT=0;try{LAT=Math.max(0,Math.min(.3,+localStorage.getItem('mp_lat')||0))}catch(e){}
const E={...MODO,b:TR[G.u].b,sel:G.u,vel:60,i:true,d:true,bucle:true,esp:false,...GUSTO,nom:true,facil:!!G.facil,on:false,pos:0,paso:-1};
const N=D.notes.map(([b,o,d,n,m,h,f,g])=>({b,o,d,n,m,h,f,g}));
{const g={};for(const n of N)if(!n.g)(g[n.b+'|'+n.o+'|'+n.h]=g[n.b+'|'+n.o+'|'+n.h]||[]).push(n);for(const k in g){const l=g[k];if(l.length<2)continue;const s=l.map(n=>n.m),q=l[0].h=='d'?Math.min(...s):Math.max(...s);if(l[0].h=='d'?s.includes(q+12):s.includes(q-12))l.find(n=>n.m==q).x=1}}
const hayOct=N.some(n=>n.x);for(const n of N){const c=D.ch[n.b];let f=D.bars[n.b][0];for(const[o]of c)if(o>n.o+.01){f=o;break}n.s=D.ped?Math.max(n.d,f-n.o):n.d}
const sirve=n=>!(E.facil&&n.x)&&n.m>20&&n.m<109,enYo=b=>!E.yo||b>=E.yo[0]&&b<=E.yo[1],toca=n=>sirve(n)&&enYo(n.b)&&(n.h=='d'?E.d:E.i); // E.yo: los compases que toca el alumno; el resto lo toca la app
// monta el recorrido de un trozo: compases seguidos, con sus casillas, o el orden real si es la pieza entera
let S={};function monta(){const[a,z]=E.b;let q;if(a==0&&z==U)q=D.ord;else{q=[];for(let i=a;i<=z;i++){if(D.cas&&D.cas[i]==1){let j=i;while(j<=z&&D.cas[j]==1)j++;if(j<=z&&D.cas[j]>1){i=j-1;continue}}q.push(i)}}
 const ini=[];let t=0;for(const b of q){ini.push(t);t+=D.bars[b][0]}let L=[];const por={};for(const n of N)(por[n.b]=por[n.b]||[]).push(n);
 q.forEach((b,k)=>{for(const n of por[b]||[])L.push({...n,t:ini[k]+n.o-(n.g?.12:0),r:n})});L.sort((x,y)=>x.t-y.t||x.m-y.m);
 if(E.tr)L=L.filter(n=>{const p=n.b*1e3+n.o;return p>=E.tr[0]-.01&&p<=E.tr[1]+.01}); // solo un salto: de una nota a otra
 const ds=L.filter(n=>!n.g).map(n=>n.d).sort((x,y)=>x-y);S={q,ini,lar:t,L,cue:Math.max(D.bars[q[0]][1]*2,Math.min(4,D.bars[Math.min(q[0]+1,U)][0])),u:D.bars[q[0]][1],ven:Math.max(2,Math.min(6,(ds[ds.length*.12|0]||1)*10)),a:0,z:t,hue:0,per:t,pre:{}}}
// En bucle, entre el final (S.z) y el principio (S.a) hay un hueco de unos 3 segundos (S.hue) para recolocar las manos. S.per es la vuelta entera, con hueco
function hueco(){const l=S.L.filter(n=>sirve(n)&&!n.g),e=E.esp&&l.length;S.a=e?l[0].t:0;S.z=e?Math.max(...l.map(n=>n.t+n.d)):S.lar;S.hue=S.u*Math.max(2,Math.min(8,Math.round(3*nps()/S.u)));S.per=S.z-S.a+S.hue;
 S.yo=E.yo?Math.min(...l.filter(toca).map(n=>n.t),S.lar):0;S.pre={};for(const h of['i','d']){const m=l.filter(n=>n.h==h&&toca(n));for(const n of m)if(n.t-m[0].t<.02)S.pre[n.m]=n}}
const enV=p=>{const q=p-Math.floor((p+1e-6)/S.per)*S.per;return q>=S.z-1e-6?q-S.per:Math.max(0,q)}; // en el hueco sale negativo: lo que falta para empezar
const enC=p=>{let k=0;while(k<S.q.length-1&&S.ini[k+1]<=p+1e-6)k++;return[S.q[k],p-S.ini[k]]};
// ---------- sonido
let ctx,buf,ini=[],sal,voces=new Set(),cargando,sucio=false;
// Al enchufar o quitar el piano, Android cambia la salida de sonido y la que estaba abierta puede quedarse muda: se comprueba y se abre otra
const pausa=ms=>new Promise(r=>setTimeout(r,ms));
function abreSon(){const v=ctx;ctx=new (window.AudioContext||window.webkitAudioContext)();sal=ctx.createDynamicsCompressor();sal.threshold.value=-14;sal.connect(ctx.destination);voces.clear();sucio=false;if(v)v.close().catch(()=>{})}
async function anda(){if(ctx.state!='running')await Promise.race([ctx.resume().catch(()=>{}),pausa(500)]);const a=ctx.currentTime;for(let i=0;i<75;i++){if(ctx.state=='running'&&ctx.currentTime>a)return true;await pausa(20)}return false}
async function audio(fijo){if(!ctx||(sucio&&(!E.on||E.esp)))abreSon();
 if(fijo||ctx.state!='running')if(!await anda()){abreSon();if(!await anda())aviso('La tablet no deja sonar a Chrome. Ciérralo del todo y vuelve a abrirlo.')}
 return cargando=cargando||(async()=>{
 buf=await ctx.decodeAudioData(await(await fetch(new URL('piano.mp3',aqui))).arrayBuffer());const a=buf.getChannelData(0),r=buf.sampleRate;
 for(let i=0;i<23;i++){let k=Math.floor(i*6*r),f=k+r*2;while(k<f&&Math.abs(a[k])<.02)k++;ini[i]=Math.max(0,k/r-.004)}})().catch(e=>{cargando=null;aviso('No se ha podido cargar el sonido del piano')})}
try{navigator.mediaDevices.addEventListener('devicechange',()=>{sucio=true})}catch(e){}
// Con el piano enchufado las notas se le mandan por el cable y suenan en el; el metronomo sigue en la tablet. En tecla: nota -> apagado pendiente
let pianoSal=null,enPiano=true;try{enPiano=localStorage.getItem('mp_son')!='tablet'}catch(e){}
const espSal=new Set(),tecla=new Map(),manda=(...d)=>{try{pianoSal.send(d)}catch(e){}},porPiano=()=>enPiano&&pianoSal&&pianoSal.state!='disconnected';
const apaga=m=>{if(tecla.has(m)){clearTimeout(tecla.get(m));tecla.delete(m);if(pianoSal)manda(128,m,0)}};
function alPiano(m,t,dur,vol){const s=E.on&&!E.esp?t-des+LAT-ya():t-ctx.currentTime,k=setTimeout(()=>{espSal.delete(k);if(!porPiano()||dedo.get(m)?.h)return;apaga(m);manda(144,m,Math.max(1,Math.min(127,Math.round(vol*110))));
  tecla.set(m,setTimeout(()=>{if(!dedo.get(m)?.h)apaga(m)},dur*1000))},Math.max(0,s*1000));espSal.add(k)}
function callaPiano(){for(const k of espSal)clearTimeout(k);espSal.clear();for(const m of[...tecla.keys()])apaga(m)}
addEventListener('pagehide',callaPiano);
function suena(m,t,dur,vol=.7){if(porPiano())return alPiano(m,t,dur,vol);if(!buf)return;const i=Math.max(0,Math.min(22,Math.round((m-24)/3))),s=ctx.createBufferSource(),g=ctx.createGain();
 s.buffer=buf;s.playbackRate.value=2**((m-24-i*3)/12);t=Math.max(t,ctx.currentTime);dur=Math.min(dur,4.4);vol*=1.8;g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,t+dur);g.gain.exponentialRampToValueAtTime(.001,t+dur+.35);
 s.connect(g).connect(sal);s.start(t,ini[i],4.9);s.stop(t+dur+.4);const v={s,g};voces.add(v);s.onended=()=>voces.delete(v)}
function clic(t,f){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f?1500:1000;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.06);voces.add({s:o,g})}
function calla(){callaPiano();for(const v of voces){try{v.g.gain.cancelScheduledValues(0);v.g.gain.setTargetAtTime(0,ctx.currentTime,.03);v.s.stop(ctx.currentTime+.15)}catch(e){}}voces.clear()}
// ---------- reloj: posicion en negras dentro del recorrido
// El reloj es el del sistema, no el del sonido: al salir por el piano, el del sonido puede ir a otro paso. des pasa de uno a otro
const nps=()=>D.bpm/60*E.vel/100,ya=()=>performance.now()/1000;let t0,p0,prox,vuelta,idx,pend=null,wl,L=[],Z=[],ia=0,tE=0,des=0;
function ajusta(ya0){const r=ctx.currentTime-ya();des=ya0||Math.abs(r-des)>.1?r:des+(r-des)*.1}
const donde=()=>p0+(ya()-t0)*nps(),enBucle=()=>E.bucle&&E.paso<0;
const suenan=()=>S.L.filter(n=>toca(n)?!E.esp&&(E.mus||E.oir):(E.mus||E.oir||E.otra)&&sirve(n));
async function empieza(){t0=null;await audio(true);E.on=true;hueco();L=S.L.filter(toca);Z=suenan();idx=0;ia=0;pend=null;$('play').textContent='Parar';$('res').hidden=true;J=nuevaJ();if(E.juego)J.act=true;gan.empieza?.();tinta();marca();
 try{wl=await navigator.wakeLock.request('screen')}catch(e){}
 if(!E.on)return;ajusta(true);
 p0=E.esp?0:-S.cue;E.pos=p0;t0=ya()+.12+LAT;prox=p0;vuelta=0;if(E.esp){L=L.filter(n=>!n.g);if(L.length)E.pos=L[0].t;aviso(E.ciega?'De memoria: empieza a tocar':'Toca las teclas iluminadas');espera()}else aviso('')}
function para(fin,ver){const estaba=E.on;E.on=false;pend=null;if(ctx)calla();$('play').textContent='Tocar';E.pos=0;aviso('');try{wl&&wl.release()}catch(e){}
 if(fin&&E.paso>=0){const[k,j]=[E.sel,E.paso];(G.p[k]=G.p[k]||[])[j]=1;G.u=k;guarda();E.paso=-1;pintaMapa();aviso(`«${PASOS[j]}» hecho. El siguiente paso está en Aprender.`)}
 if(estaba&&(fin||ver))resumen()}
function programa(){if(!E.on||E.esp||t0==null)return;ajusta();const v=nps(),lar=S.lar,per=S.per,ahora=donde(),hasta=ahora+(.25+LAT)*v,buc=enBucle(),au=p=>t0+(p-p0)/v+des-LAT; // LAT: lo que tarda en oírse el sonido de esta tablet
 for(;;){const n=Z[idx],pn=n?n.t+vuelta*per:Infinity;if(pn<=hasta){suena(n.m,au(pn),Math.max(.12,n.s/v*.98),n.g?.45:n.h=='d'?.8:.5);idx++;continue}
  if(!n&&buc&&(vuelta+1)*per<=hasta){vuelta++;idx=0;continue}break}
 while(prox<=hasta){const q=prox<0?prox:prox-Math.floor((prox+1e-6)/per)*per;if(q>=lar-1e-6){if(!buc){prox=Infinity;break}clic(Math.max(ctx.currentTime,au(prox)),Math.abs(q-lar)<.01);const f=prox-q+per;prox+=S.u;if(prox>f-.01)prox=f;continue}
  const [b,o]=prox<0?[0,prox]:enC(q),u=prox<0?S.u:D.bars[b][1];if(prox<0||E.metro)clic(Math.max(ctx.currentTime,au(prox)),prox<0?Math.abs(prox+S.cue)<.01:o<.01);let s=prox+u;if(prox>=0){const f=prox-o+D.bars[b][0];if(s>f-.01)s=f}else if(s>-.01)s=0;prox=s}
 repasa(ahora);if(!E.on)return;
 if(!buc&&ahora>=lar+Math.max(.5,TOL*v)+.05){para(true);return}
 E.pos=ahora<0?ahora:buc?enV(ahora):Math.min(ahora,lar-.005)}
setInterval(programa,50);
function espera(){const n=L[idx];if(!n){if(enBucle()&&L.length){finVuelta();if(!E.on)return;idx=0;ia=0;E.pos=S.a-S.hue;return espera()}para(true);return}
 const g=L.filter(o=>Math.abs(o.t-n.t)<.02);pend={t:n.t,f:new Set(g.map(o=>o.m)),g,t0:ya(),mal:0};idx+=g.length}
// en «Me espera», la otra mano suena sola hasta la nota que toca y sigue al acertarla
function acompana(hasta){for(;ia<Z.length&&Z[ia].t<=hasta;ia++)if(Z[ia].t>hasta-.6)suena(Z[ia].m,ctx.currentTime,Math.max(.12,Z[ia].s/nps()*.98),.5)}
// ---------- corregir lo que se toca. Una nota vale si cae a menos de TOL segundos de su sitio
const TOL=.3,VERDE='#4fd36b',ROJO='#ff4d4d';let J;
const nuevaJ=()=>({ok:0,mal:0,mas:0,v:[0,0,0],act:false,st:new Map(),k:0,i:0,fb:{}});J=nuevaJ();
const clave=(k,n)=>k+'|'+n.b+'|'+n.t+'|'+n.m+'|'+n.h,falta=new Map();
function apunta(q,b,x={}){gan.apunta?.(q,b,x);J[['ok','mal','mas'][q]]++;J.v[q]++;if(q){J.fb[b]=(J.fb[b]||0)+1;tinta()}marca()}
const cuenta=(a,m,x)=>E.esp?`${a} ${a==1?'nota':'notas'}, ${x} ${x==1?'fallo':'fallos'}`:`${a} de ${a+m} bien`+(x?`, ${x} de más`:'');
function marca(){$('marca').textContent=E.yo?'':E.juego&&gan.marca?gan.marca():J.act?cuenta(J.ok,J.mal,J.mas):''}
let tAv;const avisoBreve=(t,ms=2600)=>{aviso(t);clearTimeout(tAv);tAv=setTimeout(()=>{if($('aviso').textContent==t)aviso('')},ms)};
function finVuelta(){const[a,m,x]=J.v;J.v=[0,0,0];if(gan.vuelta&&J.act&&a+m+x&&gan.vuelta(a,m,x))return;if(J.act&&a+m+x)avisoBreve(m+x?'Vuelta: '+cuenta(a,m,x):'Vuelta perfecta')}
function repasa(P){const tol=TOL*nps();while(E.on&&L.length&&(enBucle()||!J.k)){const n=L[J.i];if(!n){J.i=0;J.k++;finVuelta();continue}if(n.t+J.k*S.per>=P-tol)break;
  if(J.act&&!n.g&&!J.st.has(clave(J.k,n))){J.st.set(clave(J.k,n),'mal');falta.set(n.m,performance.now());apunta(1,n.b,{n})}J.i++}}
function pista(m){const l=pend.g.filter(n=>pend.f.has(n.m));if(!l.length)return;const n=l.reduce((a,b)=>Math.abs(b.m-m)<Math.abs(a.m-m)?b:a),o=l.find(n=>n.m%12==m%12),lado=x=>x>m?'a la derecha':'a la izquierda';
 if(o){const c=Math.abs(o.m-m)/12;aviso(`Es ${nn(o.n)}, pero ${c==1?'una octava':c+' octavas'} más ${lado(o.m)}`)}
 else aviso(`Eso es ${(l.some(n=>/b/.test(n.n.slice(1)))?ESB:ESS)[m%12]}. Busca ${nn(n.n)}, más ${lado(n.m)}`)}
function juzga(m){if(!E.on)return'x';
 if(E.esp){if(!pend)return'x';J.act=true;if(pend.f.has(m)){const n=pend.g.find(n=>n.m==m);pend.f.delete(m);apunta(0,n.b,{n,seg:ya()-pend.t0});aviso('');if(pend&&!pend.f.size){E.pos=Math.max(E.pos,pend.t);if(Z.length)acompana(pend.t+.02);espera()}return'ok'}
  if(pend.g.some(n=>n.m==m))return'ok';if(S.L.some(n=>!toca(n)&&n.m==m&&Math.abs(n.t-pend.t)<.5))return'x';if(E.pos<S.a-.01)return'x';pend.mal++;const q=pend;apunta(2,pend.g[0].b,{m,n2:pend.g[0]});if(pend==q&&(!E.ciega&&E.ley<2||pend.mal>1))pista(m);return'mal'}
 if(t0==null)return'x';const P=donde(),tol=TOL*nps(),per=S.per;if(P<-tol)return'x';let me=null,dm=tol,dd=0,otra=false;const k0=Math.max(0,Math.floor(P/per));
 for(let k=Math.max(0,k0-1);k<=(enBucle()?k0+1:0);k++)for(const n of S.L){if(n.m!=m)continue;const d=Math.abs(n.t+k*per-P);if(d>tol)continue;if(!toca(n)||n.g||J.st.has(clave(k,n))){otra=true;continue}if(d<=dm){dm=d;dd=P-n.t-k*per;me=[k,n]}}
 if(me){J.act=true;J.st.set(clave(...me),'ok');apunta(0,me[1].b,{n:me[1],dt:dd/nps()});return'ok'}
 const q=enBucle()&&P>0?enV(P):Math.min(P,S.lar-.01);if(otra||q<0&&P>=0||!enYo(enC(Math.max(0,q))[0]))return'x';J.act=true;apunta(2,enC(Math.max(0,q))[0],{m});return'mal'}
function tinta(){const v=$('tira').querySelector('svg');if(!v)return;v.querySelectorAll('.fallo').forEach(x=>x.remove());const s=D.sys[v.dataset.s];
 for(const b in J.fb)if(+b>=s.b[0]&&+b<=s.b[1]){const[x0,x1]=s.x[b-s.b[0]];v.querySelector('.cur').insertAdjacentHTML('afterend',`<rect class="fallo" x="${x0}" y="${s.y-30}" width="${x1-x0}" height="${s.h+60}" style="opacity:${Math.min(.34,.1+.06*J.fb[b])}"/>`)}}
function resumen(){if(gan.fin?.())return;if(!J.act||J.ok+J.mal+J.mas<3)return;const p=Object.entries(J.fb).sort((a,b)=>b[1]-a[1]),peor=p.length?+p[0][0]:-1,esp=E.esp;
 $('res').innerHTML=`<h3>${J.mal+J.mas?cuenta(J.ok,J.mal,J.mas):'Perfecto, ni un fallo'}</h3>`+(peor>=0?`<p>Donde más fallas: compás ${p.slice(0,3).map(x=>+x[0]+1).join(', ')}.</p>`:'')+(gan.extra?.()||'')+'<div class="fila">'+(peor>=0?`<button class="pri" data-r="c">Practicar el compás ${peor+1}</button>`:'')+'<button data-r="o">Otra vez</button><button data-r="x">Cerrar</button></div>';
 $('res').hidden=false;$('res').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;if(gan.click?.(b))return;$('res').hidden=true;if(b.dataset.r=='c')abre({b:[peor,peor],i:E.i,d:E.d,esp:true},1);if(b.dataset.r=='o'){E.esp=esp;empieza()}}}
const dedo=new Map();
function pulsa(m,suen=true,vel=0){if(suen)audio().then(()=>suena(m,ctx.currentTime,.9,.7));gan.toca?.(m,vel,suen);const e=juzga(m);dedo.set(m,{t:performance.now(),e,h:!suen});gan.tecla?.(m)}
const suelta=m=>{const d=dedo.get(m);if(d)d.h=false;gan.suelta?.(m)};
// ---------- dibujo
const neg=m=>[1,3,6,8,10].includes(m%12),cv=$('lona'),c2=cv.getContext('2d');let K=[],kY=0,W=0,H=0;
function teclado(){const a=S.L.filter(sirve).map(n=>n.m);if(!a.length)return[48,83];let lo=Math.min(...a),hi=Math.max(...a);lo-=lo%12;hi+=11-hi%12;if(hi-lo<35)hi=lo+35;if(hi-lo>59){const x=Math.min(...a),y=Math.max(...a);lo=x-([0,1,0,1,0,0,1,0,1,0,1,0][x%12]);hi=y+([0,1,0,1,0,0,1,0,1,0,1,0][y%12])}return[lo,hi]}
function teclas(){const[lo,hi]=teclado();let bl=0;for(let m=lo;m<=hi;m++)if(!neg(m))bl++;const w=W/bl;K=[];let x=0;for(let m=lo;m<=hi;m++){if(neg(m))K[m]={x:x-w*.31,w:w*.62,n:1};else{K[m]={x,w,n:0};x+=w}}kY=H-Math.min(H*.32,w*4.6)}
function mide(){const r=$('caja').getBoundingClientRect(),q=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*q;cv.height=H*q;c2.setTransform(q,0,0,q,0,0);if(W)teclas()}
const COL={d:'#ffc93c',i:'#6fd0c4'};
function rr(x,y,w,h,r){c2.beginPath();c2.roundRect?c2.roundRect(x,y,w,h,Math.min(r,h/2,w/2)):c2.rect(x,y,w,h);c2.fill()}
// el hueco entre dos vueltas: abajo acaba el trozo, arriba vuelve a empezar
function franja(y1,y2){if(y1<0||y2>kY)return;c2.fillStyle='#4d0a12';c2.fillRect(0,y2,W,y1-y2);c2.fillStyle='#fff3ee';c2.fillRect(0,y1-9,W,5);c2.fillRect(0,y1-2,W,2);c2.fillRect(0,y2,W,2);c2.font='700 24px "Zilla Slab",serif';if(y1-y2>78)c2.fillText(`Fin. Coloca las manos en el compás ${S.q[0]+1}`,W/2,y1-20)}
let tP=0;function pinta(){requestAnimationFrame(pinta);const aP=performance.now(),dP=Math.min(.1,(aP-tP)/1000);tP=aP;if($('tocar').hidden||!W)return;
 if(E.on&&E.esp&&pend&&E.pos<pend.t){E.pos=Math.min(pend.t,E.pos+dP*nps()*(E.juego=='busca'?8:1));if(Z.length&&ctx)acompana(Math.min(E.pos,pend.t-.03))}
 const ver=!E.ciega&&E.ley<2||(pend&&(pend.mal>1||ya()-pend.t0-Math.max(0,pend.t-E.pos)>(E.ley>2?9:4)));if(E.ciega&&ver&&pend&&!pend.chiva){pend.chiva=1;gan.chiva?.()}const kA=E.on&&!E.esp&&t0!=null?Math.max(0,Math.floor(enBucle()?(donde()+S.hue)/S.per:0)):0;
 c2.fillStyle='#1b0508';c2.fillRect(0,0,W,H);const v=kY/S.ven,p=E.pos,act={},buc=E.on&&enBucle();
 for(const m in K)if(m%12==0){c2.fillStyle='#ffffff14';c2.fillRect(K[m].x,0,1,kY)}
 c2.fillStyle='#ffffff2b';for(const t of S.ini)if(t>=p&&t<p+S.ven)c2.fillRect(0,kY-(t-p)*v,W,1);
 c2.textAlign='center';c2.save();c2.beginPath();c2.rect(0,0,W,kY);c2.clip();if(buc)for(const o of[-S.per,0])franja(kY-(S.z+o-p)*v,kY-(S.a+o+S.per-p)*v);
 const dib=(n,o)=>{if(E.ciega||E.ley>1)return;const y=kY-(n.t+o-p)*v,d=n.g?.12:n.d,h=Math.max(5,d*v-3);if(y<0||y-h>kY||!K[n.m])return;const k=K[n.m],on=toca(n);c2.globalAlpha=on?1:.22;const je=on&&J.act&&!E.esp?J.st.get(clave(kA+(o?1:0),n)):0;c2.fillStyle=je=='ok'?VERDE:je?ROJO:COL[n.h];const w=Math.max(k.w*.86,12);rr(k.x+k.w/2-w/2,y-h,w,h,6);
  if(n.t+o<=p+.02&&n.t+o+d>p+.03&&on)act[n.m]=n.h;
  if(E.nom&&!E.ley&&!n.g){c2.fillStyle='#1b0508';const s=Math.min(16,Math.max(11,w*.5)),T=nn(n.n),cx=k.x+k.w/2,una=h<=s*2.3&&w>36;const ft=(z,q)=>c2.font=`${q} ${z}px "Source Sans 3",sans-serif`;ft(una?Math.min(s,w*.34):Math.min(s,w/(T.length*.56)),700);if(h>s*1.1)c2.fillText(T+(una?' '+n.f:''),cx,y-(una?Math.max(5,h/2-5):5));if(h>s*2.3){ft(s,400);c2.fillText(n.f,cx,y-6-s)}}
  c2.globalAlpha=1};
 let i=0,z=S.L.length;{let a=0,b=z;while(a<b){const m=a+b>>1;S.L[m].t<p-12?a=m+1:b=m}i=a}
 for(;i<z&&S.L[i].t<p+S.ven;i++)if(sirve(S.L[i]))dib(S.L[i],0);
 if(buc)for(const n of S.L){if(n.t+S.per>p+S.ven)break;if(sirve(n))dib(n,S.per)}
 c2.restore();
 if(pend&&ver)for(const n of pend.g)if(pend.f.has(n.m))act[n.m]=n.h;
 const entra=E.on&&E.yo&&p>=0&&p<S.yo&&S.yo-p<=S.cue,pre=E.on&&(p<S.a||entra)&&!E.ciega&&E.ley<2?S.pre:{};for(const m in pre)act[m]=pre[m].h; // en la cuenta atrás, las primeras teclas con su dedo
 const now=performance.now(),pul={};for(const[m,q]of dedo)if(q.h||now-q.t<380)pul[m]=q.e;else dedo.delete(m);
 for(const ne of[0,1])for(const m in K){const k=K[m];if(k.n!=ne)continue;const h=ne?(H-kY)*.62:H-kY;c2.fillStyle=pul[m]?{ok:VERDE,mal:ROJO,x:'#b9a6ff'}[pul[m]]:act[m]?COL[act[m]]:ne?'#160406':'#fff';c2.fillRect(k.x+.5,kY,k.w-1,h);if(!ne&&m%12==0){c2.fillStyle='#8b5a5a';c2.font=`600 ${Math.min(13,k.w*.42)}px "Source Sans 3",sans-serif`;c2.fillText('Do'+(m/12-2|0),k.x+k.w/2,H-7);if(m==60){c2.fillStyle='#c4162a';c2.beginPath();c2.arc(k.x+k.w/2,H-27,Math.min(5,k.w*.2),0,7);c2.fill()}}
  const fa=now-(falta.get(+m)||-9e9)<600,gl=pul[m]=='ok'?'✓':pul[m]=='mal'?'✕':fa?'!':'';if(gl){const z=Math.min(26,k.w*.8),y=kY+h-(ne?10:44);if(fa&&!pul[m]){c2.fillStyle=ROJO;c2.beginPath();c2.arc(k.x+k.w/2,y-z*.34,z*.6,0,7);c2.fill()}c2.fillStyle='#160406';c2.font=`700 ${z}px "Source Sans 3",sans-serif`;c2.fillText(gl,k.x+k.w/2,y)}}
 c2.fillStyle='#c4162a';c2.fillRect(0,kY-3,W,3);
 for(const m in pre){const k=K[m],n=pre[m];if(!k)continue;const h=k.n?(H-kY)*.62:H-kY,z=Math.min(24,k.w*.62);if(n.f&&!pul[m]){c2.fillStyle='#160406';c2.font=`700 ${z}px "Source Sans 3",sans-serif`;c2.fillText(n.f,k.x+k.w/2,kY+h-(k.n?12:46))}}
 if(E.on&&!E.esp&&p<0){c2.fillStyle='#fff3ee';c2.font='700 72px "Zilla Slab",serif';c2.fillText(Math.ceil((-p-.01)/S.u),W/2,kY/2+40)}
 if(entra){c2.fillStyle='#fff3ee';c2.font='700 40px "Zilla Slab",serif';c2.fillText('Entras en '+Math.ceil((S.yo-p-.01)/S.u),W/2,kY/2+40)}
 for(let i=flota.length;i--;){const f=flota[i],a=(now-f.t)/800,k=K[f.m];if(a>1||!k){flota.splice(i,1);continue}c2.globalAlpha=1-a*a;c2.fillStyle=f.c;c2.font='700 24px "Zilla Slab",serif';c2.fillText(f.x,Math.max(40,Math.min(W-40,k.x+k.w/2)),kY-18-a*46)}c2.globalAlpha=1;
 mini(pul,act);obra();cursor()}
// el piano entero en pequeño, con el trozo que se ve abajo: para saber en qué parte del teclado va la mano
function mini(pul,act){const w=Math.min(W*.36,364),u=w/52,x0=10,y0=22,h=22,ks=Object.keys(K).map(Number),lo=Math.min(...ks),hi=Math.max(...ks);c2.textAlign='left';c2.fillStyle='#2a080d';c2.fillRect(0,0,W,y0+h+22);c2.fillStyle='#7b2a31';c2.fillRect(0,y0+h+22,W,1);
 c2.fillStyle='#dcb3ab';c2.font='600 13px "Source Sans 3",sans-serif';c2.fillText('Tu piano: lo claro es lo que ves abajo',x0,15,w);
 const X={};let i=0;for(let m=21;m<=108;m++){if(neg(m))X[m]=[x0+i*u-u*.32,u*.64,1];else X[m]=[x0+u*i++,u,0]}
 for(const ne of[0,1])for(let m=21;m<=108;m++){const[x,a,n]=X[m];if(n!=ne)continue;const v=m>=lo&&m<=hi,e=pul[m];c2.fillStyle=e?{ok:VERDE,mal:ROJO,x:'#b9a6ff'}[e]:act[m]?COL[act[m]]:n?'#160406':v?'#fff':'#7d5b5b';c2.fillRect(x+(n?0:.4),y0,a-(n?0:.8),n?h*.6:h)}
 c2.fillStyle='#ff6b6b';c2.beginPath();c2.arc(X[60][0]+u/2,y0+h+6,3,0,7);c2.fill();c2.textAlign='center';c2.fillStyle='#dcb3ab';c2.font='12px "Source Sans 3",sans-serif';c2.fillText('Do central',X[60][0]+u/2,y0+h+19);c2.textAlign='center'}
// la obra entera en una tira: los trozos numerados, lo que practicas en claro y por dónde vas
function obra(){const x0=Math.min(W*.36,364)+34,mk=$('marca').offsetWidth,w=W-14-(mk?mk+14:0)-x0;if(w<130)return;const y=22,h=22,X=b=>x0+w*b/NB,[b]=enC(Math.max(E.pos,0)),k=TR.findIndex(t=>b>=t.b[0]&&b<=t.b[1]);
 c2.textAlign='left';c2.fillStyle='#dcb3ab';c2.font='600 13px "Source Sans 3",sans-serif';c2.fillText(`Compás ${b+1} de ${NB}${k<0?'':`, trozo ${k+1} de ${NT}`}`,x0,15,w);c2.fillStyle='#4d0a12';c2.fillRect(x0,y,w,h);
 c2.fillStyle='#fff3ee';c2.fillRect(X(E.b[0]),y,Math.max(4,X(E.b[1]+1)-X(E.b[0])),h);if(E.yo){c2.fillStyle=COL.d;c2.fillRect(X(E.yo[0]),y,X(E.yo[1]+1)-X(E.yo[0]),h)}c2.textAlign='center';c2.font='600 12px "Source Sans 3",sans-serif';
 TR.forEach((t,i)=>{const a=X(t.b[0]),z=X(t.b[1]+1),m=(t.b[0]+t.b[1]+1)/2;c2.fillStyle='#1b0508';c2.fillRect(a,y,1,h);if(z-a>15){c2.fillStyle=m>=E.b[0]&&m<=E.b[1]+1?'#4d0a12':'#dcb3ab';c2.fillText(i+1,(a+z)/2,y+16)}});
 c2.fillStyle='#ff4d4d';c2.fillRect((X(b)+X(b+1))/2-1.5,y-3,3,h+6)}
function tec(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(y<kY)return null;let g=null;for(const m in K){const k=K[m];if(x>=k.x&&x<k.x+k.w&&(!k.n||y<kY+(H-kY)*.62))if(g==null||k.n)g=+m}return g}
cv.addEventListener('pointerdown',e=>{const m=tec(e);if(m!=null)pulsa(m)});
// ---------- partitura
const svgS=s=>`<svg viewBox="${s.vb.join(' ')}" data-s="${D.sys.indexOf(s)}"><rect class="cur" width="0" y="${s.y-30}" height="${s.h+60}"/>${s.svg}</svg>`;
const cc=b=>b[0]==b[1]?`Compás ${b[0]+1}`:`Compases ${b[0]+1}-${b[1]+1}`;
const enS=b=>D.sys.findIndex(s=>b>=s.b[0]&&b<=s.b[1]);let tS=-1;
function xDe(b,a){const s=D.sys[enS(b)],x1=s.x[b-s.b[0]][1],l=D.slot[b];let xi=l[0][1],i=0,xf=x1-8,f=D.bars[b][0];for(const[o,x]of l){if(o<=a+.001){i=o;xi=x}else{f=o;xf=x;break}}return xi+(xf-xi)*Math.max(0,a-i)/(f-i||1)}
function cursor(){const[b,o]=enC(Math.max(E.pos,0)),s=enS(b);if(s<0)return;if(s!=tS){tS=s;$('tira').innerHTML=svgS(D.sys[s]);const q=D.sys[s],v=$('tira').querySelector('svg'),[a,z]=E.yo||E.b,vela=(x0,x1)=>v.insertAdjacentHTML('beforeend',`<rect class="fuera" x="${x0}" y="${q.vb[1]}" width="${Math.max(0,x1-x0)}" height="${q.vb[3]}"/>`);if(E.yo&&(a>q.b[1]||z<q.b[0]))vela(q.vb[0],q.vb[0]+q.vb[2]);if(a>q.b[0]&&a<=q.b[1])vela(q.x[0][0],q.x[a-q.b[0]][0]);if(z>=q.b[0]&&z<q.b[1])vela(q.x[z-q.b[0]][1],q.vb[0]+q.vb[2]);tinta()}
 const c=$('tira').querySelector('.cur');c.setAttribute('x',xDe(b,o)-12);c.setAttribute('width',50)}
function barEn(e){const v=e.target.closest('svg[data-s]');if(!v)return null;const s=D.sys[v.dataset.s],m=v.getScreenCTM().inverse(),x=e.clientX*m.a+m.e;let i=s.x.findIndex(([a,b])=>x<b);if(i<0)i=s.x.length-1;return s.b[0]+i}
// ---------- navegacion
const SEC=[['mapa','Mapa'],['aprender','Aprender'],['tocar','Practicar'],['jugar','Jugar'],['partitura','Partitura'],['armonia','Armonía'],['tecnica','Técnica'],['memoria','Memoria'],['progreso','Progreso'],['video','Vídeo'],['otros','Más']],MENU=['aprender','tocar','partitura','otros'],enMenu=v=>v=='mapa'?'aprender':MENU.includes(v)?v:'otros';
const OTROS=[['jugar','Jugar','Puntos, retos y exámenes.'],['progreso','Progreso','Qué compases te salen y tus grabaciones.'],['memoria','De memoria','La partitura va desapareciendo.'],['armonia','Armonía','Los acordes de la obra y por qué suenan así.'],['tecnica','Técnica','Ejercicios sacados de la propia pieza.'],['video','Vídeo','Para ver cómo la tocan otros.']];$('lotros').innerHTML=OTROS.map(([i,n,d])=>`<button data-v="${i}"><b>${n}</b><span>${d}</span></button>`).join('');$('lotros').onclick=e=>{const b=e.target.closest('[data-v]');if(b)va(b.dataset.v)};
$('nav').innerHTML='<a class="b" href="../">Obras</a>'+SEC.filter(([i])=>MENU.includes(i)).map(([i,n])=>`<button data-v="${i}">${n}</button>`).join('')+(document.documentElement.requestFullscreen?'<button class="fs" id="fs">Pantalla completa</button>':'');
function va(v){if(E.on&&v!='tocar')para();for(const[i]of SEC)$(i).hidden=i!=v;document.querySelectorAll('nav [data-v]').forEach(b=>b.setAttribute('aria-current',b.dataset.v==enMenu(v)));opciones(false);if(v=='tocar'){mide();tS=-1}if(v=='aprender')pintaApr();if(v=='partitura'&&!$('hojas').firstChild)$('hojas').innerHTML=D.sys.map(s=>`<div class="hoja">${svgS(s)}</div>`).join('');if(v=='memoria')mem();gan.va?.(v)}
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='fs')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{b.textContent='No disponible aquí'});else va(b.dataset.v)};
function opciones(v){$('opc').hidden=!v;$('bopc').setAttribute('aria-expanded',!!v)}
$('bopc').onclick=()=>opciones($('opc').hidden);addEventListener('pointerdown',e=>{if(!$('opc').hidden&&!e.target.closest('#opc,#bopc'))opciones(false)},true);
const aviso=t=>$('aviso').textContent=t;
function abre(o,ya){if(E.on)para();$('res').hidden=true;J=nuevaJ();marca();Object.assign(E,MODO,{esp:false,paso:-1,bucle:true,i:true,d:true},o,GUSTO,o.oir?{metro:false}:{});$('tocar').classList.toggle('jug',!!E.juego);$('tocar').classList.toggle('ciega',E.ciega);$('jtit').hidden=!(E.juego||E.auto||E.tres||E.otra);$('jtit').textContent=o.tit||'';monta();E.pos=0;const k=RAN.findIndex(r=>r.b.join()==E.b.join());$('sel').value=k<0?'x':k;if(k<0)$('sel').options[RAN.length].textContent=cc(E.b);$('desde').value=E.b[0];$('hasta').value=E.b[1];if(k>=0&&k<NT)E.sel=k;botones();va('tocar');aviso('');if(ya)empieza()}
function botones(){$('vel').textContent=E.vel+' %';for(const[i,k]of[['bucle','bucle'],['esp','esp'],['metro','metro'],['nom','nom'],['facil','facil']])$(i).setAttribute('aria-pressed',!!E[k]);$('mus').setAttribute('aria-pressed',E.mus||E.oir);$('rit').setAttribute('aria-pressed',!E.esp);$('mano').value=E.i&&E.d?'a':E.i?'i':'d'}
$('facil').hidden=!hayOct;if(!hayOct)$('facil').style.display='none';
$('sel').innerHTML=RAN.map((r,i)=>`<option value="${i}">${r.n}</option>`).join('')+`<option value="x">${G.mio?cc(G.mio):'Los compases que elijas'}</option>`;$('desde').innerHTML=$('hasta').innerHTML=D.bars.map((_,i)=>`<option value="${i}">${i+1}</option>`).join('');
// los compases que se eligen se recuerdan: quedan en la última línea de la lista de trozos
const elegido=(b,o)=>{G.mio=b;guarda();abre({b,i:E.i,d:E.d,...o})},rango=q=>{let a=+$('desde').value,z=+$('hasta').value;if(a>z)q?z=a:a=z;elegido([a,z],{esp:E.esp,bucle:E.bucle})};$('desde').onchange=()=>rango(1);$('hasta').onchange=()=>rango(0);
$('sel').onchange=e=>{if(e.target.value=='x'){if(G.mio)elegido(G.mio);else{abre({b:E.b,i:E.i,d:E.d});aviso('Elige los compases en «Del» y «al»')}}else abre({b:RAN[e.target.value].b,i:E.i,d:E.d})};
$('play').onclick=()=>E.on?para(false,true):empieza();
const cambia=f=>{const s=E.on;if(s)para();E.paso=-1;f();botones();teclas();if(s)empieza()};
// la velocidad cambia sobre la marcha, sin volver al principio
const veloz=d=>{const p=E.on&&!E.esp&&t0!=null?donde():null;E.vel=Math.max(20,Math.min(200,E.vel+d));if(p!=null){p0=p;t0=ya()}E.paso=-1;botones();avisoBreve(`${Math.round(D.bpm*E.vel/100)} negras por minuto`,1500)};
$('menos').onclick=()=>veloz(-10);$('mas').onclick=()=>veloz(10);
$('bucle').onclick=()=>cambia(()=>{E.bucle=!E.bucle});
const gusta=(k,v)=>{E[k]=v;if(!E.oir){GUSTO[k]=v;try{localStorage.setItem('mp_'+k,v?1:0)}catch(e){}}};
$('metro').onclick=()=>{gusta('metro',!E.metro);botones();avisoBreve(E.esp?'En «Me espera» no hay pulso: el metrónomo suena en «A ritmo»':E.metro?'Con metrónomo':'Sin metrónomo')};
// la música se pone y se quita sobre la marcha: se busca por dónde va
$('mus').onclick=()=>{const v=!(E.mus||E.oir);gusta('mus',v);E.oir=false;botones();if(E.on&&t0!=null){Z=suenan();if(E.esp){ia=Z.findIndex(n=>n.t>E.pos);if(ia<0)ia=Z.length}else{const h=donde()+(.25+LAT)*nps();idx=Z.findIndex(n=>n.t+vuelta*S.per>h);if(idx<0)idx=Z.length}}
 avisoBreve(!v?'Sin música: tocas tú':E.esp?(E.i&&E.d?'En «Me espera» la app solo toca la mano que tú no tocas':'La app toca la otra mano'):'La música suena contigo')};for(const[i,v]of[['esp',true],['rit',false]])$(i).onclick=()=>{if(E.esp!=v)cambia(()=>{E.esp=v})};$('mano').onchange=e=>{const v=e.target.value;cambia(()=>{E.i=v!='d';E.d=v!='i'})};
$('nom').onclick=()=>{E.nom=!E.nom;botones()};$('facil').onclick=()=>cambia(()=>{E.facil=!E.facil;G.facil=E.facil;guarda()});
const pintaSon=()=>{$('son').hidden=!pianoSal;$('son').textContent=enPiano?'Suena en el piano':'Suena en la tablet'};
$('son').onclick=async()=>{callaPiano();enPiano=!enPiano;try{localStorage.setItem('mp_son',enPiano?'piano':'tablet')}catch(e){}pintaSon();if(!E.on){await audio(true);suena(60,ctx.currentTime+.05,.6,.7)}};
const midi=async solo=>{const di=t=>solo||aviso(t);if(!navigator.requestMIDIAccess)return di('Este navegador no admite pianos MIDI. En Android funciona con Chrome.');try{const a=await navigator.requestMIDIAccess(),en=()=>{let n=0;for(const p of a.inputs.values()){n++;p.onmidimessage=({data:[s,m,v]})=>{const q=s&240;if(q==144&&v)pulsa(m,false,v);else if(q==176&&m==64)gan.pedal?.(v>63);else if(q==128||q==144){suelta(m);apaga(m)}}}const sa=[...a.outputs.values()].filter(o=>!/through/i.test(o.name||'')),ent=[...a.inputs.values()].map(i=>i.name);pianoSal=n?sa.find(o=>ent.includes(o.name))||sa[0]||null:null;pintaSon();$('midi').hidden=n>0;if(!n)return di('No veo ningún piano. Enchúfalo y espera un momento.');di('Piano conectado');setTimeout(()=>{if($('aviso').textContent=='Piano conectado')aviso('')},2500)};a.onstatechange=()=>{sucio=true;for(const d of dedo.values())d.h=false;en()};en()}catch(e){di('Chrome no da permiso para usar el piano. Actívalo en el candado de la dirección, en Dispositivos MIDI.')}};gan.midi=()=>midi();
$('midi').onclick=()=>midi();try{navigator.permissions.query({name:'midi'}).then(p=>p.state=='granted'&&midi(true)).catch(()=>{})}catch(e){}
// ---------- apartados
const hechos=k=>(G.p[k]||[]).filter(Boolean).length,pas=k=>'<span class="pas">'+PASOS.map((_,j)=>`<i class="${(G.p[k]||[])[j]?'si':''}"></i>`).join('')+'</span>';
function pintaMapa(){$('ltro').innerHTML=TR.map((t,k)=>`<button data-k="${k}"><b>${k+1}. ${t.n}</b><span>${cc(t.b)}</span><span>${t.ac}</span>${pas(k)}${(G.ex||[])[k]?'<em>Examen aprobado</em>':''}</button>`).join('')}
$('zig').setAttribute('d','M'+Array.from({length:41},(_,i)=>`${i*10} ${i%2?6:26}`).join('L'));
$('ltro').onclick=e=>{const b=e.target.closest('[data-k]');if(b){G.u=+b.dataset.k;guarda();va('aprender')}};
$('seguir').onclick=()=>{let k=TR.findIndex((_,i)=>hechos(i)<5);G.u=k<0?0:k;va('aprender')};$('oir').onclick=$('pplay').onclick=()=>abre({b:[0,U],vel:100,bucle:false,oir:true},1);
const CFG=[{vel:100,oir:true},{vel:50,d:false},{vel:50,i:false},{vel:50},{vel:100}];
function pintaApr(){const k=G.u,t=TR[k],q=[t.c,t.i,t.d,'Empieza al 50 %. Si te equivocas tres veces en el mismo sitio, vuelve a manos separadas.',`La velocidad de referencia es de unas ${D.bpm} negras por minuto. Llega a ella poco a poco.`];
 $('aprender').innerHTML=`<div class="fila"><button id="ant" ${k?'':'disabled'}>Anterior</button><h2 style="margin:0 auto">${k+1}. ${t.n}</h2><button id="sig" ${k<NT-1?'':'disabled'}>Siguiente</button></div><p>${t.t}</p><p><button id="todos">Todos los trozos</button></p>`+D.sys.filter(s=>s.b[1]>=t.b[0]&&s.b[0]<=t.b[1]).map(s=>`<div class="hoja">${recorta(s,t.b)}</div>`).join('')+`<div class="lista">${PASOS.map((p,j)=>`<div class="paso" data-ok="${(G.p[k]||[])[j]?1:0}"><div><h3>${p}</h3><p>${q[j]}</p></div><button class="${(G.p[k]||[])[j]?'':'pri'}" data-j="${j}">Empezar</button></div>`).join('')}<div><div><h3>Que me espere</h3><p>Sin prisa: la música no avanza hasta que tocas la nota correcta, en la pantalla o en un piano conectado.</p></div><button data-e="1">Abrir</button></div></div>`;
 $('todos').onclick=()=>va('mapa');$('ant').onclick=()=>{G.u=k-1;guarda();pintaApr()};$('sig').onclick=()=>{G.u=k+1;guarda();pintaApr();$('aprender').scrollTop=0};
 $('aprender').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>abre({b:t.b,...CFG[b.dataset.j],paso:+b.dataset.j},1));$('aprender').querySelector('[data-e]').onclick=()=>abre({b:t.b,esp:true},1);gan.apr?.(k)}
function recorta(s,b){const a=Math.max(b[0],s.b[0]),z=Math.min(b[1],s.b[1]),x0=a==s.b[0]?s.vb[0]:s.x[a-s.b[0]][0]-4,x1=s.x[z-s.b[0]][1]+10,[v0,v1,,h]=s.vb,cw=a>s.b[0]?D.slot[s.b[0]][0][1]-24-v0:0,w=x1-x0,un=(x,ox,an)=>svgS(s).replace(/viewBox="[^"]*"/,`x="${x}" y="0" width="${an}" height="${h}" viewBox="${ox} ${v1} ${an} ${h}"`);
 const lim=t=>t.replace(/class="Harmony" data-h="(\d+)"/g,(m,i)=>+i>z||+i<a?'display="none"':m);
 return`<svg viewBox="0 0 ${w+cw} ${h}" style="width:min(100%,calc(44vh*${((w+cw)/h).toFixed(3)}));height:auto;margin:auto">${cw?un(0,v0,cw).replace(/data-s="\d+"/,'').replace(/class="(Harmony|MeasureNumber|Dynamic)"( data-h="\d+")?/g,'display="none"'):''}${lim(un(cw,x0,w))}</svg>`}
// en la partitura: un toque marca el primer compás y otro el último
let el=null;function pintaEl(){$('hojas').querySelectorAll('.elegido').forEach(x=>x.remove());$('elpr').hidden=$('elno').hidden=!el;$('eltx').textContent=!el?'Toca el primer compás y luego el último de lo que quieras practicar.':el.fin?`${cc(el.b)}.`:`${cc(el.b)}. Toca otro para llegar hasta él.`;
 if(el)for(const v of $('hojas').querySelectorAll('svg[data-s]')){const s=D.sys[v.dataset.s],a=Math.max(el.b[0],s.b[0]),z=Math.min(el.b[1],s.b[1]);if(a>z)continue;const x=s.x[a-s.b[0]][0];v.querySelector('.cur').insertAdjacentHTML('afterend',`<rect class="elegido" x="${x}" y="${s.y-30}" width="${s.x[z-s.b[0]][1]-x}" height="${s.h+60}"/>`)}}
$('hojas').onclick=e=>{const b=barEn(e);if(b==null)return;if(el&&!el.fin)el={b:[Math.min(el.b[0],b),Math.max(el.b[1],b)],fin:true};else el={b:[b,b]};pintaEl()};
$('elpr').onclick=()=>elegido(el.b,{vel:50});$('elno').onclick=()=>{el=null;pintaEl()};pintaEl();
// armonia
let sA=0;function minitec(a){let x=0,b='',n='';const T=[a.bj,...a.n],Z=Math.max(71,...a.n),ES=a.bem?ESB:ESS,hi=Z>71?83:71;for(let m=36;m<=hi;m++){const on=T.includes(m),cl=m==a.bj?'#6fd0c4':'#ffc93c',et=on?ES[m%12]:'';if(neg(m)){n+=`<rect x="${x-9}" width="18" height="74" fill="${on?cl:'#160406'}"/>`+(on?`<text x="${x}" y="66" font-size="10" font-weight="700" text-anchor="middle" fill="#160406">${et}</text>`:'')}else{b+=`<rect x="${x+.5}" width="29" height="120" fill="${on?cl:'#fff'}"/>`+(on?`<text x="${x+15}" y="110" font-size="13" font-weight="700" text-anchor="middle" fill="#160406">${et}</text>`:'');x+=30}}return`<svg class="tec" viewBox="0 0 ${x} 120" role="img" aria-label="${T.map(m=>ES[m%12]).join(', ')}">${b}${n}</svg>`}
async function acorde(a){await audio(true);calla();const t=ctx.currentTime+.05;suena(a.bj,t,2.5,.5);a.n.forEach((m,i)=>suena(m,t+.09*(i+1),2.3,.6))}
const resto=()=>{const l=[];for(let i=0;i<NB;i++)if(!TR.some(t=>i>=t.b[0]&&i<=t.b[1]))l.push(i);return l.length?'<h4>Se repite lo ya aprendido</h4>'+l.map(i=>`<button data-b="${i}">${D.ch[i].map(x=>sg(x[1])).join(' ')||'·'}<small>${i+1}</small></button>`).join(''):''};
const A=D.arm,QZ=AC.map((_,i)=>i).filter(i=>AC.findIndex(x=>x.es==AC[i].es)==i).slice(0,6);
$('armonia').innerHTML=`<h2>${A.t}</h2><p>${A.p}</p><div class="acs" id="acs">${AC.map((a,i)=>`<button data-i="${i}">${sg(a.c)}</button>`).join('')}</div><div class="dos"><div id="ficha"></div><div><h3>${A.rt}</h3>${A.r}<button data-r="1">Practicar esto</button></div></div><h3 style="margin-top:26px">El camino, compás a compás</h3><div class="mapa">${TR.map((t,k)=>`<h4>${k+1}. ${t.n}</h4>`+D.ch.slice(t.b[0],t.b[1]+1).map((c,i)=>`<button data-b="${t.b[0]+i}">${c.map(x=>sg(x[1])).join(' ')||'·'}<small>${t.b[0]+i+1}</small></button>`).join('')).join('')+resto()}</div><h3>Adivina el acorde</h3><p>Escucha y elige.</p><div class="fila" id="quiz"><button class="pri" id="qo">Poner un acorde</button>${QZ.map(i=>`<button data-q="${i}">${AC[i].es}</button>`).join('')}<span id="qr" role="status"></span></div>`;
function ficha(i){sA=i;const a=AC[i];document.querySelectorAll('#acs button').forEach((b,j)=>b.setAttribute('aria-pressed',j==i));$('ficha').innerHTML=`<h3>${a.es}. ${a.r}</h3>${minitec(a)}<p>${a.t}</p><p><b>${a.de}</b></p><div class="fila"><button id="fo">Escuchar</button><button id="fp">Tocarlo en la pieza</button></div>`;$('fo').onclick=()=>acorde(a);$('fp').onclick=()=>abre({b:[a.v,a.v],vel:50})}
$('acs').onclick=e=>{const b=e.target.closest('[data-i]');if(b){ficha(+b.dataset.i);acorde(AC[sA])}};ficha(0);
$('armonia').querySelector('[data-r]').onclick=()=>abre({b:A.b,vel:60,i:A.m!='d',d:A.m!='i'});$('armonia').querySelector('.mapa').onclick=e=>{const b=e.target.closest('[data-b]');if(b)abre({b:[+b.dataset.b,+b.dataset.b],vel:50})};
let qz=null,bien=0;$('quiz').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='qo'){if(qz==null)qz=QZ[Math.floor(Math.random()*QZ.length)];acorde(AC[qz]);b.textContent='Repetir';$('qr').textContent=''}else if(qz!=null){const j=+b.dataset.q;if(j==qz){bien++;$('qr').textContent=`Sí, ${AC[j].es}. Aciertos: ${bien}`;qz=null;$('qo').textContent='Poner otro'}else{$('qr').textContent=`Eso era ${AC[j].es}. Compara y prueba otra vez.`;acorde(AC[j])}}};
$('ltec').innerHTML=TEC.map((t,i)=>`<div><div><h3>${t.n}</h3><p>${t.t}</p></div><button data-i="${i}">Practicar</button></div>`).join('');$('ltec').onclick=e=>{const b=e.target.closest('[data-i]');if(b){const t=TEC[b.dataset.i];abre({b:t.b,i:t.m!='d',d:t.m!='i',vel:t.v})}};
// memoria
let nv=1;const NIV=['Todo visible','Sin izquierda','Sin derecha','Solo acordes'];$('niv').innerHTML=NIV.map((n,i)=>`<button data-n="${i}">${n}</button>`).join('');$('msel').innerHTML=RAN.map((r,i)=>`<option value="${i}">${r.n}</option>`).join('');
function mem(){const b=RAN[$('msel').value].b;$('mhojas').className=['','oci','ocd','oci ocd'][nv];document.querySelectorAll('#niv button').forEach((x,i)=>x.setAttribute('aria-pressed',i==nv));$('mhojas').innerHTML=D.sys.filter(s=>s.b[1]>=b[0]&&s.b[0]<=b[1]).map(s=>`<div class="hoja" style="user-select:none;-webkit-user-select:none">${recorta(s,b)}</div>`).join('')}
$('niv').onclick=e=>{const b=e.target.closest('[data-n]');if(b){nv=+b.dataset.n;mem()}};$('msel').onchange=mem;
const tapa=()=>$('mhojas').querySelectorAll('.ver').forEach(x=>x.classList.remove('ver'));$('mhojas').onpointerdown=e=>{const b=barEn(e);tapa();if(b!=null)$('mhojas').querySelectorAll(`[data-b="${b}"]`).forEach(x=>x.classList.add('ver'))};for(const v of['pointerup','pointercancel'])addEventListener(v,tapa);$('mhojas').oncontextmenu=e=>e.preventDefault();
$('mplay').onclick=()=>abre({b:RAN[$('msel').value].b,vel:70,bucle:false,oir:true},1);
$('lvid').innerHTML=D.yt.id?TR.map((t,k)=>`<div><div><h3>${k+1}. ${t.n}</h3><p>${cc(t.b)}, minuto ${Math.floor(D.yt.t[t.b[0]]/60)}:${String(Math.floor(D.yt.t[t.b[0]]%60)).padStart(2,'0')}</p></div><a class="b" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${D.yt.id}&t=${Math.max(0,Math.floor(D.yt.t[t.b[0]])-1)}s">Ver en YouTube</a></div>`).join(''):D.yt.q.map(([n,t,q])=>`<div><div><h3>${n}</h3><p>${t}</p></div><a class="b" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}">Buscar en YouTube</a></div>`).join('');
// Al entrar a pantalla completa Chrome puede dar una altura vieja y cortar el teclado: se mide la zona visible y se repasa hasta que se asienta
const encaja=()=>{const v=window.visualViewport,h=[innerHeight];if(v)h.push(v.height*v.scale);if(navigator.maxTouchPoints&&screen.height&&(screen.width>screen.height)==(innerWidth>innerHeight))h.push(screen.height);const a=Math.floor(Math.min(...h)+.5)+'px',r=document.documentElement;if(r.style.getPropertyValue('--alto')!=a)r.style.setProperty('--alto',a);if(scrollY)scrollTo(0,0);if(!$('tocar').hidden){const c=$('caja').getBoundingClientRect();if(Math.abs(c.height-H)>.5||Math.abs(c.width-W)>.5)mide()}};
const asienta=()=>{encaja();for(const t of[60,250,600,1200,2500])setTimeout(encaja,t)};
for(const[o,e]of[[window,'resize'],[window,'orientationchange'],[window,'pageshow'],[document,'fullscreenchange'],[document,'visibilitychange'],[window.visualViewport,'resize']])if(o)o.addEventListener(e,asienta);
monta();pintaMapa();botones();$('sel').value=E.sel;$('desde').value=E.b[0];$('hasta').value=E.b[1];asienta();va('mapa');new ResizeObserver(()=>{if(!$('tocar').hidden)mide()}).observe($('caja'));requestAnimationFrame(pinta);
window.MP={$,E,D,G,N,TR,RAN,NB,U,AC,ESS,ESB,nn,sg,cc,neg,S:()=>S,L:()=>L,J:()=>J,Z:()=>Z,al:gan,flota,dedo,abre,va,para,empieza,audio,suena,clic,calla,pulsa,suelta,aviso,avisoBreve,veloz,marca,guarda,donde,nps,ya,pintaMapa,ajusta,ctx:()=>ctx,des:()=>des,lat:x=>{if(x!=null){LAT=x;try{localStorage.setItem('mp_lat',x)}catch(e){}}return LAT},hechos};
for(const f of['juegos.js','manos.js','clase.js']){const e=document.createElement('script');e.async=false;e.src=new URL(f,aqui);document.head.append(e)}
window.__t={suelta,donde,J:()=>J,L:()=>L,E,N,D,G,S:()=>S,xDe,enC,pulsa,pend:()=>pend,K:()=>K,abre,va,RAN};
})();
