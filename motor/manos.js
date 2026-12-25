// «Manos»: dibuja las dos manos sobre el teclado en cada posición del trozo. Se apoya en motor.js a través de window.MP y no toca nada suyo
(()=>{
const M=window.MP;if(!M||window.__manos)return;const{$,E,D,nn,neg,ESS,ESB}=M;
const COL={d:'#ffc93c',i:'#6fd0c4'},CLARO={d:'#ffe7a3',i:'#c3ebe5'},PIEL='#eaa884',NOM={d:'derecha',i:'izquierda'},TINTA='#1b0508';
document.head.insertAdjacentHTML('beforeend',`<style>
#manos{position:absolute;inset:0;grid-column:1/2;grid-row:4/5;z-index:4;background:var(--bg);display:flex;flex-direction:column;gap:6px;padding:8px 10px;overflow:hidden}#manos[hidden]{display:none}
#manos .cab{display:flex;gap:8px;align-items:center;flex:none}#manos .cab div{flex:1;text-align:center;line-height:1.2}#manos .cab b{font:700 21px/1.15 "Zilla Slab",serif;display:block}#manos .cab span{color:var(--sua)}#manos button:disabled{opacity:.35;cursor:default}
#manos .dosm{flex:1;min-height:0;display:flex;gap:10px}#manos .dosm.alto{flex-direction:column-reverse}#manos .mano{flex:1;min-height:0;display:flex;flex-direction:column}
#manos .dosm:not(.alto) .mano.nada{flex:0 0 170px}#manos .alto .mano.nada{flex:none}#manos .nada .lienzo{display:none}#manos .mano p{margin:0;max-width:none;min-height:44px;line-height:1.25;flex:none}#manos .mano p b{margin-right:6px}#manos .lienzo{flex:1;min-height:0;position:relative;overflow:hidden}#manos .lienzo svg{position:absolute;inset:0;width:100%;height:100%;display:block}
#manos .pie{display:flex;gap:6px 16px;align-items:center;flex:none;color:var(--sua);line-height:1.25;font-size:16px}#manos .pie svg{flex:none;width:min(45%,380px);height:auto}#manos svg text{font-family:"Source Sans 3",sans-serif;text-anchor:middle}
@media(max-height:560px){#manos{grid-row:2/5}}
</style>`);
// ---------- del trozo a las posiciones. En una posición cada dedo tiene una sola tecla, los dedos van en orden y la mano llega a todas
const ABRE={12:10,13:10,14:12,15:16,23:5,24:7,25:10,34:4,35:7,45:5},ORD=[0,1,1,2,2,3,4,4,5,5,6,6];
const X=m=>Math.floor(m/12)*7+ORD[m%12]+(neg(m)?0:.5),IA=X(21)-.5,IZ=X(108)-.5; // en teclas blancas
const vale=(p,h,holgado)=>{const s=h=='d'?1:-1,f=Object.keys(p);for(const a of f)for(const b of f)if(a<b){const d=s*(p[b].m-p[a].m);if(d<1||d>(holgado?16:ABRE[a+b]))return false}return true};
const mete=(p,g,h,holgado)=>{const q={...p};for(const n of g){if(q[n.f]&&q[n.f].m!=n.m)return null;q[n.f]=n}return vale(q,h,holgado)?q:null};
function posiciones(h){const todas=M.S().L.filter(n=>n.h==h&&!n.g&&!(E.facil&&n.x)),l=todas.filter(n=>n.m>20&&n.m<109),no=todas.filter(n=>!l.includes(n)),gr=[];
 for(const n of l){const u=gr[gr.length-1];if(u&&n.t-u[0].t<.02){if(!u.some(o=>o.m==n.m&&o.f==n.f))u.push(n)}else gr.push([n])}
 const r=[];let u=null;
 for(const g of gr){g.sort((a,b)=>a.m-b.m);const q=u&&mete(u.p,g,h);if(q){u.p=q;u.fin=g;continue}
  // un acorde que no cabe en la mano se parte en varias posiciones, de grave a agudo
  const tr=[];for(const n of g){const z=tr[tr.length-1],q=z&&mete(z.p,[n],h,1);if(q){z.p=q;z.g.push(n)}else tr.push({p:{[n.f]:n},g:[n]})}
  tr.forEach((x,i)=>{const ant=u;u={h,p:x.p,ini:x.g,fin:x.g,ant,t:g[0].t+i*.004,b:g[0].b,o:g[0].o,parte:tr.length>1?[i,tr.length]:null};r.push(u)})}
 // alguna partitura pide una nota que el piano no tiene (Tocata, compás 29): se dice y no se dibuja
 for(const n of no){const x=r.filter(x=>x.t<=n.t+.02).pop();if(x)x.no=nn(n.n)}
 const b=l.some(n=>/b/.test(n.n.slice(1)))||!l.some(n=>/#/.test(n.n)),vis={};
 for(const x of r){descansa(x,b);x.c=[1,2,3,4,5].reduce((a,f)=>a+x.d[f].x,0)/5;const k=[1,2,3,4,5].map(f=>x.p[f]?x.p[f].m:'').join();if(vis[k]!=null)x.igual=vis[k];else vis[k]=x.b}
 r.notas=l;let j=0;for(const x of r){while(j<l.length&&l[j].t<=x.t+.02)j++;x.sig=l[j]?.t}return r}
// los dedos que no tocan: en una tecla blanca vecina; si no hay, en una negra; si no cabe, en el aire entre sus vecinos
function descansa(x,bem){const s=x.h=='d'?1:-1,d={},T=(m,f)=>({m,x:X(m),n:(bem?ESB:ESS)[m%12],toca:false});
 for(const f in x.p){const n=x.p[f];d[f]={m:n.m,x:X(n.m),n:nn(n.n),toca:true}}
 // si un dedo ya estaba en una tecla y le cabe seguir ahí, no se mueve
 if(x.ant)for(let f=1;f<=5;f++){const o=x.ant.d[f];if(d[f]||!o.firme&&!o.toca)continue;const p={[f]:{m:o.m}};let cabe=true;for(const g in d){p[g]={m:d[g].m};const e=(X(d[g].m)-o.x)*s*Math.sign(g-f),q=Math.abs(g-f);if(e<.8*q||e>1.6*q+.5)cabe=false}if(cabe&&vale(p,x.h))d[f]={...o,toca:false,firme:true}}
 const con=Object.keys(d).map(Number),a=con[0],z=con[con.length-1];
 for(let i=0;i<con.length-1;i++){const A=con[i],B=con[i+1],k=B-A-1;if(!k)continue;const xa=d[A].x*s,xb=d[B].x*s;let ant=xa;
  for(let j=1;j<=k;j++){const f=A+j,q=k-j,ideal=ant+(xb-ant)/(q+2);let me=null,cm=9e9;
   for(let m=Math.min(d[A].m,d[B].m)+1;m<Math.max(d[A].m,d[B].m);m++){const v=X(m)*s,c=Math.abs(v-ideal)+(neg(m)?.6:0);if(v-ant<.45||xb-v<.45*(q+1))continue;if(c<cm){cm=c;me=m}}
   d[f]=me==null?{m:null,x:ideal*s,n:'',toca:false}:T(me,f);ant=d[f].x*s}}
 const fuera=(f,de,dir)=>{let m=d[de].m;for(m+=dir;m>=21&&m<=108;m+=dir)if(!neg(m)&&Math.abs(X(m)-d[de].x)>.8)break;d[f]=m<21||m>108?{m:null,x:d[de].x+dir*.8,n:'',toca:false}:T(m,f)};
 for(let f=z+1;f<=5;f++)fuera(f,f-1,s);for(let f=a-1;f>=1;f--)fuera(f,f+1,-s);x.d=d}
// une las dos manos en una sola lista de pasos
let pasos=[],man=[],k=0,firma='';
function prepara(){man=[];if(E.i)man.push(['i',posiciones('i')]);if(E.d)man.push(['d',posiciones('d')]);const ts=[];for(const[,l]of man)l.forEach((x,i)=>{if(i)ts.push(x.t)});ts.sort((a,b)=>a-b);
 pasos=[{t:-1}];for(const t of ts)if(t-pasos[pasos.length-1].t>.002)pasos.push({t});
 for(const p of pasos){p.m=man.map(([h,l])=>{let i=0;while(i+1<l.length&&l[i+1].t<=p.t+.002)i++;return{h,i,nuevo:p.t>=0&&i>0&&Math.abs(l[i].t-p.t)<=.002}})}k=0}
const num=(n,a,b)=>`${n} ${n==1?a:b}`,pulso=x=>Math.floor(x.o/D.bars[x.b][1]+.01)+1,lista=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' y '+l[l.length-1];
// dedos de izquierda a derecha; si dos tocan notas con el mismo nombre, dice cuál es la grave
const quien=(x,l)=>l.sort((a,b)=>x.d[a].m-x.d[b].m).map(f=>{const o=Object.keys(x.p).find(g=>g!=f&&x.d[g].n==x.d[f].n);return`${f} en ${x.d[f].n}${o?x.d[o].m>x.d[f].m?' grave':' agudo':''}`});
function dice(x,nuevo,primero){if(!x)return'No toca en este trozo.';if(x.no){const t=dice({...x,no:0},nuevo,primero);return`${t} El ${x.no} más grave de la partitura no existe en el piano: sáltalo.`}const tocan=quien(x,Object.keys(x.p));
 if(primero)return`${lista(tocan)}.${x.b!=M.S().q[0]?` Entra en el compás ${x.b+1}.`:''}${x.parte?' El acorde no cabe en la mano: tócalo seguido, de abajo arriba.':''}`;
 if(!nuevo)return'Se queda donde está.';
 if(x.parte&&x.parte[0])return`Sigue el acorde, hacia la derecha: ${lista(tocan)}.`;
 const a=x.ant,dx=x.c-a.c,n=Math.max(1,Math.round(Math.abs(dx))),cr=cruce(x),v=x.ini[0],F1=Object.keys(x.p),que=F1.filter(f=>a.p[f]&&a.p[f].m==x.p[f].m),cam=F1.filter(f=>!que.includes(f)),an=ancho(x)-ancho(a),abr=an>1.4?' Abre la mano.':an<-1.4?' Recoge la mano.':'';let t='';
 const otros=quien(x,F1.filter(f=>f!=v.f)),lado=dx>0?'derecha':'izquierda';
 if(cr=='bajo')t=`El pulgar pasa por debajo del ${a.fin[0].f} hasta ${x.d[1].n}. Luego la mano se abre hacia la ${lado}${otros.length?': '+lista(otros):''}.`;
 else if(cr=='sobre')t=`El ${v.f} pasa por encima del pulgar hasta ${x.d[v.f].n}. Luego suelta el pulgar y la mano se coloca sola${otros.length?': '+lista(otros):''}.`;
 else if(que.length&&cam.length)t=`Deja ${lista(quien(x,que).map(q=>'el '+q))}. Mueve solo ${lista(quien(x,cam).map(q=>'el '+q.replace(' en ',' a ')))}.${abr}`;
 else t=(Math.abs(dx)<.7?`Casi no se mueve: ${lista(tocan)}.`:`${dx>0?'→ Va a la derecha':'← Va a la izquierda'}, ${num(n,'tecla blanca','teclas blancas')}: ${lista(tocan)}.`)+abr;
 if(x.parte)t+=' El acorde no cabe en la mano: tócalo seguido, de abajo arriba.';else if(x.igual!=null&&x.igual!=x.b)t+=` Igual que en el compás ${x.igual+1}.`;return t}
// ---------- cómo pasa la mano de una posición a la siguiente
const ancho=x=>Math.abs(x.d[5].x-x.d[1].x);
// el pulgar por debajo de un dedo, o un dedo por encima del pulgar
function cruce(x){const a=x.ant;if(!a||x.parte||a.fin.length!=1||x.ini.length!=1)return null;const s=x.h=='d'?1:-1,u=a.fin[0],v=x.ini[0],q=s*(v.m-u.m);
 return u.f>1&&u.f<5&&v.f==1&&q>0&&q<6?'bajo':u.f==1&&v.f>1&&v.f<5&&q<0&&q>-6?'sobre':null}
// a mitad del cruce el pulgar ya está en su sitio, o aún no lo ha dejado, y los otros cuatro van por encima
const medio=x=>cruce(x)=='bajo'?{...x.ant.d,1:x.d[1]}:{...x.d,1:x.ant.d[1]};
const suave=q=>{q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)};
// postura de una mano en el momento t: de dónde viene, a dónde va y cuánto lleva hecho
function postura(l,t,v){let i=0;while(i+1<l.length&&l[i+1].t<=t+1e-6)i++;const x=l[i],y=l[i+1],ul=Math.max(x.t,...x.fin.map(n=>n.t));
 if(y){const g=y.t-ul,t0=y.t-Math.min(g*.6,v*.6);if(t>=t0&&g>.01){const c=cruce(y);return{i,j:i+1,de:x.d,a:c?medio(y):y.d,q:suave((t-t0)/(y.t-t0)),z:c?.5:1,cr:c}}}
 const c=i&&t>=x.t&&cruce(x);if(c){const g=(x.sig??x.t+2)-x.t,w=Math.min(g*.38,v*.6),q=(t-x.t)/w;if(q<1)return{i:i-1,j:i,de:medio(x),a:x.d,q:suave(q),z:.5,z0:.5,cr:c}}
 return{i,j:i,de:x.d,a:x.d,q:1,z:0}}
// ---------- dibujo
const lados=x=>{const v=Object.values(x.d).map(d=>d.x);return[Math.floor(Math.min(...v)-.05),Math.ceil(Math.max(...v)+.05)]};
// zona del teclado que se ve: fija si cabe todo el trozo; si no, solo cambia cuando la mano se sale
function zona(l,i,n){let lo=99,hi=0;for(const x of l){const[a,b]=lados(x);lo=Math.min(lo,a);hi=Math.max(hi,b);n=Math.max(n,b-a)}const cen=(a,b)=>Math.max(IA,Math.min(IZ+1-n,Math.round((a+b-n)/2)));
 if(hi-lo<=n)return[cen(lo,hi),n];let w=null;for(let j=0;j<=i;j++){const[a,b]=lados(l[j]);if(w==null||a<w||b>w+n)w=cen(a,b)}return[w,n]}
const F=n=>n.toFixed(1);
const cabe=(W,H)=>Math.max(11,Math.min(24,Math.max(Math.floor(W/43),Math.ceil(W*7.6/Math.max(60,H-40)))));
function pintaMano(l,i,W,H,op){const x=op?{h:l[i].h,d:op.d}:l[i],h=x.h,s=h=='d'?1:-1,[z1,n]=zona(l,i,cabe(W,H)),z0=op?op.z:z1,w=W/n,AR=20,K=Math.max(w*3.3,Math.min(H-30-w*4.9,w*5.4)),B=K*.6,px=v=>(v-z0)*w,de={};
 for(const f in x.d)if(x.d[f].m!=null&&!de[x.d[f].m]?.toca)de[x.d[f].m]=x.d[f];
 let bl='',ne='';for(let m=21;m<=108;m++){const c=X(m);if(c<z0-.01||c>z0+n+.01)continue;const q=de[m],col=q&&q.toca;
  if(neg(m))ne+=`<rect data-k="${m}" x="${F(px(c)-w*.31)}" y="${AR}" width="${F(w*.62)}" height="${F(B)}" rx="3" fill="${col?h=='d'?'#7a5a00':'#1f6a61':'#160406'}"/>`;
  else{bl+=`<rect data-k="${m}" x="${F(px(c-.5)+.5)}" y="${AR}" width="${F(w-1)}" height="${F(K)}" rx="3" fill="${col?CLARO[h]:'#fff'}"/>`;if(m%12==0)bl+=`<text x="${F(Math.max(m==60&&w*2>76?30:12,Math.min(W-(m==60&&w*2>76?30:12),px(c))))}" y="14" font-size="13" font-weight="600" fill="${m==60?'#ff8b8b':'#dcb3ab'}">${m==60&&w*2>76?'Do central':'Do'+(m/12-2)}</text>`}}
 // la mano, con medidas de una de verdad en anchos de tecla: el 3 es el más largo, el 5 el más fino y el pulgar es corto y entra de lado
 const LAR={2:2.9,3:3.2,4:2.95,5:2.4},GR={1:1,2:1,3:1.03,4:.98,5:.86},ATR={2:.14,3:0,4:.1,5:.5},r0=w*.3,suelo=AR+K-w*.34,pt={};
 const yf=(d,f)=>{const ng=d[f].m!=null&&neg(d[f].m);if(f==1)return ng?AR+B-w*.2:AR+K-w*.26;
  // con el pulgar en una negra, toda la mano entra hacia el fondo y los demás tocan entre las negras
  if(d[1].toca&&d[1].m!=null&&neg(d[1].m))return Math.max(AR+w*.9,AR+B-w*(ng?1.75:1.35)+ATR[f]*w);return ng?AR+B-w*.42:Math.min(suelo,AR+B+20+r0+ATR[f]*w)};
 for(let f=1;f<=5;f++){const d=x.d[f],ng=d.m!=null&&neg(d.m);if(op){const a=op.de[f],b=op.a[f],q=op.q;pt[f]=[px(a.x+(b.x-a.x)*q),yf(op.de,f)+(yf(op.a,f)-yf(op.de,f))*q,ng]}else pt[f]=[px(d.x),yf(x.d,f),ng]}
 const deb=!!op?.cr&&(op.z0?op.q<.8:op.q>.2);
 const ab=Math.max(.86,Math.min(1.04,Math.abs(pt[5][0]-pt[2][0])/(3.2*w))),U={2:-1.36,3:-.45,4:.45,5:1.28},V={2:.04,3:-.08,4:.08,5:.36};
 // la mano se coloca y se gira para que cada dedo llegue a su tecla. El pulgar mide siempre lo mismo: L1 dentro de la palma y L2 a la vista
 const L1=1.75,L2=2.05,CM=[-1.36*ab+.2,2.24],AB={2:-.1,3:0,4:.07,5:.22},toc=d=>d.toca?1:0,MA={};for(let f=1;f<=5;f++)MA[f]=op?toc(op.de[f])+(toc(op.a[f])-toc(op.de[f]))*op.q:toc(x.d[f]);
 // MA: 1 si el dedo toca, 0 si descansa. Mandan los que tocan; los otros van donde los lleva la mano
 const coloca=(d,deb)=>{const T={},pes=f=>.1+.9*toc(d[f]);for(let f=1;f<=5;f++)T[f]=[s*px(d[f].x)/w,yf(d,f)/w];
 const coste=(X0,Y0,g)=>{const co=Math.cos(g),se=Math.sin(g);let c=3*(g+.12)**2+20*Math.max(0,Math.abs(g)-.5)**2;
  for(let f=2;f<=5;f++){const u=U[f]*ab,v=V[f],dx=T[f][0]-X0-u*co+v*se,dy=T[f][1]-Y0-u*se-v*co,q=Math.hypot(dx,dy)/LAR[f],a=Math.atan2(dx,-dy)-g-AB[f];c+=pes(f)*(60*Math.max(0,q-1)**2+12*Math.max(0,.68-q)**2+.3*(q-.88)**2+(f==5?.4:.8)*a*a)}
  const dx=T[1][0]-X0-CM[0]*co+CM[1]*se,dy=T[1][1]-Y0-CM[0]*se-CM[1]*co,q=Math.hypot(dx,dy)/(L1+L2),a=Math.atan2(dx,-dy)-g;return c+pes(1)*(500*Math.max(0,q-.985)**2+40*Math.max(0,.92-q)**2+1.5*(q-.94)**2+(deb?0:.25*(a+.5)**2+6*Math.max(0,Math.abs(a+.4)-.8)**2))};
 let po=[(T[2][0]+T[3][0]+T[4][0]+T[5][0])/4,(T[2][1]+T[3][1]+T[4][1]+T[5][1])/4+2.5,-.12],mc=coste(...po);for(let e=.5;e>.003;e/=2)for(let vu=0,mej=true;mej&&vu<12;vu++){mej=false;for(let i=0;i<3;i++)for(const sg of[1,-1]){const n=[...po];n[i]+=sg*e*(i==2?.35:1);const c=coste(...n);if(c<mc-1e-9){mc=c;po=n;mej=true}}}return po};
 // en marcha: de la postura de salida a la de llegada, sin saltos
 const po=(()=>{if(!op)return coloca(x.d,false);const A=coloca(op.de,!!op.cr&&!!op.z0);if(op.q<=0||op.de===op.a)return A;const B=coloca(op.a,!!op.cr&&!op.z0);return A.map((v,i)=>v+(B[i]-v)*op.q)})();
 const cx=s*po[0]*w,ky=po[1]*w,gi=po[2],P=(u,v)=>[cx+s*w*(u*Math.cos(gi)-v*Math.sin(gi)),ky+w*(u*Math.sin(gi)+v*Math.cos(gi))],kn={};for(let f=2;f<=5;f++)kn[f]=P(U[f]*ab,V[f]);
 // un dedo que descansa no se estira ni se tuerce: si su tecla queda lejos, se queda donde cae y no lleva nombre
 const suelto={};for(let f=1;f<=5;f++){if(MA[f]>=1)continue;const o=f==1?P(...CM):kn[f],LG=f==1?L1+L2:LAR[f],dx=s*(pt[f][0]-o[0])/w,dy=(pt[f][1]-o[1])/w,l=Math.hypot(dx,dy),a=Math.atan2(dx,-dy)-gi,[a0,a1]={1:[-1.05,deb?1:-.2],2:[-.5,.18],3:[-.3,.3],4:[-.2,.4],5:[-.1,.75]}[f],a2=Math.max(a0,Math.min(a1,a))+gi,l2=Math.max(LG*(f==1?.86:.6),Math.min(LG*(f==1?.985:.97),l)),n=[o[0]+s*Math.sin(a2)*l2*w,o[1]-Math.cos(a2)*l2*w];if(Math.hypot(n[0]-pt[f][0],n[1]-pt[f][1])>w*.14)suelto[f]=1;pt[f]=[n[0]+(pt[f][0]-n[0])*MA[f],n[1]+(pt[f][1]-n[1])*MA[f],pt[f][2]]}
 // nudillo del pulgar: donde se juntan sus dos tramos, doblado hacia fuera
 const cmc=P(...CM);if(op){const a=pt[1][0]-cmc[0],b=pt[1][1]-cmc[1],q=(L1+L2)*w/(Math.hypot(a,b)||1);if(q<1){pt[1][0]=cmc[0]+a*q;pt[1][1]=cmc[1]+b*q}}
 const nud=(()=>{const a=pt[1][0]-cmc[0],b=pt[1][1]-cmc[1],l=Math.hypot(a,b)||1,l1=L1*w,l2=L2*w,m=l>=l1+l2?l-l2:(l1*l1-l2*l2+l*l)/(2*l),k=Math.sqrt(Math.max(0,l1*l1-m*m))*(l>=l1+l2?0:1)*(deb?-1:1);return[cmc[0]+a/l*m+s*b/l*k,cmc[1]+b/l*m-s*a/l*k]})();
 const mun=P(-1.2,2.75),ulna=P(1.02,2.6),corA=P(-1.02,3.3),corB=P(.96,3.2);
 // cada dedo es una línea curva con grosor. El pulgar es casi igual de ancho que los otros, con el nudillo marcado por fuera (FUE) y la yema por dentro (YEM)
 const PER=[[0,.42],[.25,.355],[.48,.37],[.66,.325],[.82,.315],[1,.265]],FUE=[[0,.4],[.25,.355],[.46,.385],[.68,.335],[.86,.31],[1,.22]],YEM=[[0,.42],[.3,.35],[.5,.335],[.74,.365],[.88,.335],[1,.25]],fino=Math.max(.6,Math.min(1,Math.max(Math.abs(pt[5][0]-pt[1][0]),1.35*Math.abs(pt[5][0]-pt[2][0]))/(2.8*w))),gor=(f,t,l)=>{const p=f==1?l==-s?FUE:YEM:PER;let i=0;while(i<p.length-2&&t>p[i+1][0])i++;const q=(t-p[i][0])/(p[i+1][0]-p[i][0]),e=q*q*(3-2*q);return(p[i][1]+(p[i+1][1]-p[i][1])*e)*GR[f]*fino*w};
 const eje=(f,t)=>{const a=f==1?nud:kn[f],b=pt[f],c=f==1?[(a[0]+b[0])/2+s*(b[1]-a[1])*.07,(a[1]+b[1])/2-s*(b[0]-a[0])*.07]:[a[0]+(b[0]-a[0])*.62,a[1]+(b[1]-a[1])*.45],q=1-t,dx=2*q*(c[0]-a[0])+2*t*(b[0]-c[0]),dy=2*q*(c[1]-a[1])+2*t*(b[1]-c[1]),l=Math.hypot(dx,dy)||1;return[q*q*a[0]+2*q*t*c[0]+t*t*b[0],q*q*a[1]+2*q*t*c[1]+t*t*b[1],dx/l,dy/l]};
 const enP=(f,t,u,v)=>{const[a,b,p,q]=eje(f,t);return[a-q*u+p*v,b+p*u+q*v]},en=(f,t,u,v)=>enP(f,t,u,v).map(F).join(' ');
 // contorno de un dedo desde t0: sube por un lado, rodea la punta y baja por el otro
 const borde=(f,t0)=>{const A=[],Z=[],a=gor(f,1,-1),b=gor(f,1,1),g=(a+b)/2;for(let i=0;i<=14;i++){const t=t0+(1-t0)*i/14;A.push(enP(f,t,-gor(f,t,-1),0));Z.unshift(enP(f,t,gor(f,t,1),0))}for(let i=1;i<8;i++){const o=Math.PI*i/8;A.push(enP(f,1,(b-a)/2-Math.cos(o)*g,Math.sin(o)*g*1.12))}return[...A,...Z]};
 const J=l=>l.map(p=>F(p[0])+' '+F(p[1])).join('L'),ded=(f,t0)=>'M'+J(borde(f,t0));
 // línea suave por una lista de puntos
 const linea=l=>{let r='M'+F(l[0][0])+' '+F(l[0][1]);const tg=l.map((p,i)=>{const a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/m,(b[1]-a[1])/m]});for(let i=1;i<l.length;i++){const p=l[i-1],q=l[i],m=Math.hypot(q[0]-p[0],q[1]-p[1])/3;r+=`C${F(p[0]+tg[i-1][0]*m)} ${F(p[1]+tg[i-1][1]*m)} ${F(q[0]-tg[i][0]*m)} ${F(q[1]-tg[i][1]*m)} ${F(q[0])} ${F(q[1])}`}return r};
 // palma, pulgar y muñeca van en un solo contorno: el borde de fuera del pulgar baja seguido hasta la muñeca
 const T0=.2,lad=(f,l,t=T0)=>enP(f,t,l*s*gor(f,t,l*s),0),me=(a,b,q)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q],web=(()=>{const a=lad(2,-1,0),b=enP(1,.1,s*gor(1,.1,s),0),m=me(a,b,.55),q=P(-.75*ab,1.5);return me(m,q,.12)})();
 let gordo=borde(1,.2);if(s<0)gordo.reverse();gordo=gordo.slice(0,-2);
 const raB=gordo[0],sua=me(mun,raB,.45),su2=enP(1,0,-s*w*.36,-w*.12);sua[0]-=s*w*.1;
 const radial=[corA,mun,...(deb?[P(-1.42*ab,2),P(-1.62*ab,1)]:[sua,su2,...gordo,web])];
 let cuerpo=linea([...radial,lad(2,-1,.08),lad(2,-1)]);
 for(let f=2;f<=5;f++){const c=eje(f,.45),b=lad(f,1);cuerpo+=`L${F(c[0])} ${F(c[1])}L${F(b[0])} ${F(b[1])}`;if(f<5){const n=lad(f+1,-1),c1=lad(f,1,.02),c2=lad(f+1,-1,.02),m=me(c1,c2,.5),k1=me(c1,m,.35),k2=me(c2,m,.35);cuerpo+=`C${F(k1[0])} ${F(k1[1])} ${F(k2[0])} ${F(k2[1])} ${F(n[0])} ${F(n[1])}`}}
 cuerpo+=linea([lad(5,1),lad(5,1,.05),P(1.56*ab,1.1),P(1.38*ab,1.9),ulna,corB]).replace('M','L')+`Q${P(0,3.42).map(F).join(' ')} ${corA.map(F).join(' ')}Z`;
 const raya=(d,g,o)=>`<path d="${d}" fill="none" stroke="${TINTA}" stroke-width="${g}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`,LT=Math.max(1.5,w*.036);
 const M2=(a,b,c)=>`M${F(a[0])} ${F(a[1])}Q${F(b[0])} ${F(b[1])} ${F(c[0])} ${F(c[1])}`,marcas=[2,3,4,5].map(f=>{const u=U[f]*ab,v=V[f];return M2(P(u-.17,v-.1),P(u-.21,v+.06),P(u-.12,v+.24))+(f<5?M2(P(u+.16,v-.16),P(u+.21,v+.02),P(u+.15,v+.2)):'')+(f<5?M2(P(u*.86,v+.7),P(u*.76,v+1.15),P(u*.62,v+1.65)):'')}).join('')+M2(P(-.36,.62),P(-.32,1.1),P(-.24,1.75))+(deb?'':M2([mun[0]+s*w*.1,mun[1]-w*.35],[mun[0]+s*w*.42,mun[1]-w*.1],[mun[0]+s*w*.5,mun[1]+w*.25]))+M2(P(.72,2.62),P(.82,2.6),P(.94,2.66));
 const manoB=`<path d="${cuerpo}" fill="${PIEL}" stroke="${TINTA}" stroke-width="${F(LT)}" stroke-linejoin="round"/>${deb?'':raya(`M${F(web[0]+s*w*.03)} ${F(web[1])}q${F(-s*w*.1)} ${F(w*.24)} ${F(-s*w*.07)} ${F(w*.5)}M${F(web[0]-s*w*.02)} ${F(web[1]+w*.1)}q${F(-s*w*.1)} ${F(w*.02)} ${F(-s*w*.17)} ${F(w*.12)}`,F(LT*.8),.9)}${raya(marcas,F(LT*.55),.75)}`;
 let ded5='',gra='',pulg='';for(const f of[1,5,2,4,3]){const[a,b]=eje(f,.25),[c,d]=eje(f,.8),id=`piel-${h}${f}`,toca=x.d[f].toca,u=.185*GR[f]*fino,t0=f==1?deb?0:.34:T0;
  if(toca)gra+=`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${F(a)}" y1="${F(b)}" x2="${F(c)}" y2="${F(d)}"><stop offset="${f==1?.12:0}" stop-color="${PIEL}"/><stop offset=".6" stop-color="${COL[h]}"/></linearGradient>`;
  ded5+=`<path d="${ded(f,t0)}" fill="${toca?`url(#${id})`:PIEL}" stroke="${TINTA}" stroke-width="${F(LT)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const una=d=>`<path d="${d}" fill="#fff" stroke="${TINTA}" stroke-width="${F(LT*.9)}" stroke-linejoin="round"/>`,un=(p,q)=>en(f,1,p*w,q*w);
  if(f==1){
   // la uña del pulgar mira hacia fuera: se ve inclinada, pegada a ese borde. Las arrugas, en el nudillo
   const o=(p,q)=>un(-s*p*fino,q*fino);ded5+=una(`M${o(.33,-.34)}Q${o(.31,.02)} ${o(.17,.2)}Q${o(.06,.27)} ${o(-.02,.19)}Q${o(-.01,-.05)} ${o(.06,-.27)}Q${o(.17,-.42)} ${o(.33,-.34)}Z`);
   for(const[t,k]of[[.45,.15],[.52,.3]])ded5+=raya(`M${en(1,t,-s*gor(1,t,-s)*.72,0)}Q${en(1,t+.025,-s*gor(1,t,-s)*.45,0)} ${en(1,t+.01,-s*gor(1,t,-s)*k,0)}`,F(LT*.6),.8);
   if(deb){pulg=ded5;ded5=''}}
  else{ded5+=una(`M${un(-u*.95,-.18*fino)}Q${un(-u*1.08,.02)} ${un(-u*.96,.13*fino)}Q${un(-u*.7,.29*fino)} ${un(0,.29*fino)}Q${un(u*.7,.29*fino)} ${un(u*.96,.13*fino)}Q${un(u*1.08,.02)} ${un(u*.95,-.18*fino)}Q${un(0,-.24*fino)} ${un(-u*.95,-.18*fino)}Z`);
   for(const[t,k,c]of[[.45,.3,-.05],[.5,.42,.03],[.55,.3,.07],[.79,.28,.03]])ded5+=raya(`M${en(f,t,-gor(f,t)*k,0)}Q${en(f,t,0,w*c)} ${en(f,t,gor(f,t)*k,0)}`,F(LT*.6),.75)}}
 let tip='';for(let f=1;f<=5;f++){const d=x.d[f],[a,b,ng]=pt[f],T=d.n,fs=Math.min(17,ng?w*.62/(T.length*.6):w/(T.length*.56)*.95),[c,e]=eje(f,f==1?deb?.8:.28:.68),z=Math.max(14,Math.min(24,w*.42));
  tip+=`<circle data-f="${f}" data-m="${suelto[f]?'':d.m??''}" data-toca="${d.toca?1:0}" cx="${F(a)}" cy="${F(b)}" r="2" fill="none"/><text x="${F(c)}" y="${F(e+z*.35)}" font-size="${F(z)}" font-weight="700" fill="${TINTA}" fill-opacity="${d.toca?1:.55}">${f}</text>`;
  if(T&&!suelto[f]&&(!op||d.toca&&!op.mov))tip+=`<text class="nota" x="${F(a)}" y="${F(b-gor(f,1)-5)}" font-size="${F(d.toca?fs:fs*.9)}" font-weight="${d.toca?700:600}" paint-order="stroke" stroke-width="3" stroke-linejoin="round" stroke="${ng?d.toca?h=='d'?'#7a5a00':'#1f6a61':'#160406':d.toca?CLARO[h]:'#fff'}" fill="${ng?d.toca?'#fff':'#c9b3ae':d.toca?TINTA:'#8a7672'}">${T}</text>`}
 return`<svg viewBox="0 0 ${F(W)} ${F(H)}" data-pulgar="${(Math.hypot(pt[1][0]-nud[0],pt[1][1]-nud[1])/w).toFixed(2)},${(Math.hypot(nud[0]-cmc[0],nud[1]-cmc[1])/w).toFixed(2)}" role="img" aria-label="Mano ${NOM[h]}: ${[1,2,3,4,5].map(f=>`${f} ${x.d[f].toca?'toca '+x.d[f].n:'descansa'}`).join(', ')}"><defs>${gra}</defs>${bl}${ne}${pulg}${manoB}${ded5}${deb?`<path d="${ded(1,.4)}" fill="${x.d[1].toca?COL[h]:PIEL}" fill-opacity=".45" stroke="${TINTA}" stroke-width="${F(LT)}" stroke-dasharray="4 4"/>`:''}${tip}</svg>`}
// el piano entero: dónde cae cada mano y dónde estaba antes
function mini(ms){const u=10,h=32,on={},ant=[];for(const[x,nu]of ms){if(!x)continue;for(const f in x.p)on[x.p[f].m]=x.h;if(nu&&x.ant){const v=Object.values(x.ant.p).map(n=>X(n.m)-IA);ant.push([Math.min(...v)-.5,Math.max(...v)+.5,x.h])}}let a='',b='';
 for(let m=21;m<=108;m++){const c=(X(m)-IA)*u,col=on[m]&&COL[on[m]];if(neg(m))b+=`<rect x="${F(c-3.2)}" y="2" width="6.4" height="20" fill="${col||'#160406'}"/>`;else a+=`<rect x="${F(c-4.7)}" y="2" width="9.4" height="${h}" fill="${col||'#e9dcd9'}"/>`}
 return`<svg viewBox="0 0 520 50" role="img" aria-label="Tu piano entero, con las teclas de cada mano">${a}${b}${ant.map(([p,q,c])=>`<path d="M${F(p*u)} 37H${F(q*u)}" stroke="${COL[c]}" stroke-width="3" stroke-dasharray="3 3"/>`).join('')}<circle cx="${F((X(60)-IA)*u)}" cy="40" r="3" fill="#ff6b6b"/><text x="${F((X(60)-IA)*u+34)}" y="47" font-size="12" fill="#dcb3ab">Do central</text></svg>`}
const caja=document.createElement('div');caja.id='manos';caja.hidden=true;
caja.innerHTML='<div class="cab"><button data-a="-1">Anterior</button><div role="status"><b></b><span></span></div><button data-a="r">Repetir</button><button data-a="1" class="pri">Siguiente</button><button data-a="v">Ver tocar</button><button data-a="x">Cerrar</button></div><div class="dosm"></div><div class="pie"></div>';$('tocar').append(caja);
const bt=a=>caja.querySelector(`[data-a="${a}"]`),zonas=(l,W,H)=>{const n=cabe(W,H);if(l.zW!=W||l.zH!=H){l.zW=W;l.zH=H;l.zz=l.map((_,i)=>zona(l,i,n)[0])}return l.zz};
// dibuja una mano en mitad de un movimiento. vivo: los dedos que están tocando ahora; sin él, los de la posición a la que va
function cuadro(z,l,o,vivo){const W=z.clientWidth,H=z.clientHeight;if(W<50||H<50||!l.length)return;const zz=zonas(l,W,H),b=l[o.q>.5?o.j:o.i].d,d={};for(let f=1;f<=5;f++){const n=vivo?.[f],q=o.a[f];d[f]=vivo?n?{m:n.m,x:X(n.m),n:nn(n.n),toca:true}:{...q,toca:false}:{...q,toca:o.cr&&!o.z0?f==1||f==(o.cr=='bajo'?l[o.i].fin[0].f:l[o.j].ini[0].f):l[o.j].d[f].toca}}
 const e=o.i==o.j?0:(o.z0||0)+(o.z)*o.q;z.innerHTML=pintaMano(l,o.j,W,H,{...o,d,z:zz[o.i]+(zz[o.j]-zz[o.i])*Math.min(1,e),mov:!vivo&&o.q<1})}
let an1=0,viva=0,pos=0;const quieta=()=>{cancelAnimationFrame(an1);an1=0;if(viva){viva=0;if(M.ctx())M.calla()}};
// el cambio a la posición k, despacio: en un cruce se para un momento a la mitad
function cambio(){quieta();pinta();if(!k||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const p=pasos[k],zs=[...caja.querySelectorAll('.lienzo')],mv=p.m.map((o,j)=>o.nuevo?[zs[j],man[j][1],o.i]:0).filter(Boolean),hay=mv.some(([,l,i])=>cruce(l[i])),T=hay?2600:1000,t0=performance.now();
 const paso=()=>{const u=(performance.now()-t0)/T;if(u>=1){an1=0;return pinta()}for(const[z,l,i]of mv){const x=l[i],c=cruce(x);cuadro(z,l,c?u<.65?{i:i-1,j:i,de:x.ant.d,a:medio(x),q:suave(u/.4),z:.5,cr:c}:{i:i-1,j:i,de:medio(x),a:x.d,q:suave((u-.65)/.35),z:.5,z0:.5,cr:c}:{i:i-1,j:i,de:x.ant.d,a:x.d,q:suave(u/(hay?.4:1)),z:1})}an1=requestAnimationFrame(paso)};paso()}
// la mano toca el trozo desde esta posición, a la velocidad de arriba
async function toca(){if(viva)return para();quieta();pinta();const yo=viva=performance.now();bt('v').textContent='Parar';bt('r').hidden=true;for(const a of[-1,1])bt(a).disabled=true;await M.audio(true);if(viva!=yo)return;
 const hs=man.map(m=>m[0]),L=M.S().L.filter(n=>hs.includes(n.h)&&n.m>20&&n.m<109&&!(E.facil&&n.x)),zs=[...caja.querySelectorAll('.lienzo')],ps=[...caja.querySelectorAll('.mano p span')],ant=[];pos=Math.max(0,pasos[k].t);let ix=L.findIndex(n=>n.t>=pos-.001),t0=performance.now()+250,ult=0;
 const paso=()=>{if(viva!=yo)return;an1=requestAnimationFrame(paso);const a=performance.now(),v=M.nps();if(a<t0)return;pos+=Math.min(.25,(a-t0)/1000)*v;t0=a;
  while(ix>=0&&ix<L.length&&L[ix].t<=pos){const n=L[ix++];M.suena(n.m,M.ctx().currentTime,Math.max(.12,n.s/v*.98),n.g?.45:n.h=='d'?.8:.5)}
  if(pos>=M.S().lar+.3*v){k=pasos.length-1;return para()}if(a-ult<30)return;ult=a;E.pos=pos;let q=0;while(q<pasos.length-1&&pasos[q+1].t<=pos)q++;if(q!=k){k=q;caja.querySelector('.pie svg').outerHTML=mini(pasos[k].m.map((o,j)=>[man[j][1][o.i],o.nuevo]))}
  caja.querySelector('.cab b').textContent='Mira la mano';const S=M.S();let b=0;while(b<S.q.length-1&&S.ini[b+1]<=pos)b++;caja.querySelector('.cab span').textContent=`Compás ${S.q[b]+1}`;
  man.forEach(([h,l],j)=>{if(!l.length)return;const o=postura(l,pos,v),on={};for(const n of l.notas)if(n.t<=pos&&pos<n.t+Math.max(.12*v,n.d*.92)){const c=l[o.i==o.j?o.i:pos>=l[o.j].t?o.j:o.i].p[n.f];if(c&&c.m==n.m)on[n.f]=n}
   const fi=[o.i,o.j,o.q.toFixed(3),Object.keys(on)].join('|');if(ant[j]==fi)return;ant[j]=fi;cuadro(zs[j],l,o,on);
   const tx=o.cr=='bajo'?'El pulgar pasa por debajo.':o.cr=='sobre'?`El ${l[o.j].ini[0].f} pasa por encima del pulgar.`:'';const w=tx||lista(Object.keys(on).sort((a,b)=>on[a].m-on[b].m).map(f=>`${f} en ${nn(on[f].n)}`));if(w)ps[j].textContent=w})};paso()}
function para(){quieta();pinta()}
function pinta(){if(!E.on)E.pos=Math.max(0,pasos[k].t);const p=pasos[k],dm=caja.querySelector('.dosm'),nu=p.m.map((o,j)=>man[j][1][o.i]),ca=k?nu[p.m.findIndex(o=>o.nuevo)]:null,b=ca?ca.b:M.S().q[0];
 caja.querySelector('.cab b').textContent=pasos.length>1?`Posición ${k+1} de ${pasos.length}`:'Una sola posición';
 caja.querySelector('.cab span').textContent=ca?`Cambia en el compás ${b+1}, pulso ${pulso(ca)}`:`Así empieza, compás ${b+1}`;
 const an=bt(-1),si=bt(1);bt('r').hidden=!k;bt('v').textContent='Ver tocar';an.disabled=!k;si.disabled=k>=pasos.length-1;an.style.visibility=si.style.visibility=pasos.length>1?'':'hidden';
 const r=dm.getBoundingClientRect();dm.classList.toggle('alto',r.height>r.width*.8);
 dm.innerHTML=p.m.map((o,j)=>`<div class="mano${nu[j]?'':' nada'}" data-h="${o.h}"><p><b style="color:${COL[o.h]}">Mano ${NOM[o.h]}</b><span>${dice(nu[j],o.nuevo,!k)}</span></p><div class="lienzo"></div></div>`).join('');
 [...dm.querySelectorAll('.lienzo')].forEach((z,j)=>{const q=z.getBoundingClientRect();if(nu[j]&&q.width>50&&q.height>50)z.innerHTML=pintaMano(man[j][1],p.m[j].i,q.width,q.height)});
 caja.querySelector('.pie').innerHTML=mini(p.m.map((o,j)=>[nu[j],o.nuevo]))+'<span>Los dedos son una propuesta: cámbialos si tu mano pide otra cosa.</span>'}
// ---------- abrir, cerrar y seguir lo que se elige arriba (trozo, manos, sin octavas)
const mia=()=>[E.b.join(),E.i,E.d,!!E.facil].join('|'),bot=document.createElement('button');let vig=0;
function cierra(){quieta();if(!caja.hidden&&!E.on)E.pos=0;caja.hidden=true;bot.setAttribute('aria-pressed',false);clearInterval(vig)}
function mira(){if($('tocar').hidden||E.on||E.juego&&E.juego!='clase')return cierra();if(mia()!=firma){quieta();firma=mia();prepara();pinta()}}
function abre(){if(E.on)M.para();firma='';caja.hidden=false;bot.setAttribute('aria-pressed',true);mira();clearInterval(vig);vig=setInterval(mira,150)}
bot.id='bmanos';bot.textContent='Ver las manos';bot.setAttribute('aria-pressed',false);bot.onclick=()=>{caja.hidden?abre():cierra();$('opc').hidden=true;$('bopc').setAttribute('aria-expanded',false)};$('opc').prepend(bot);
caja.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;if(a=='x')return cierra();if(a=='v')return toca();if(a=='r')return cambio();k=Math.max(0,Math.min(pasos.length-1,k+ +a));a>0?cambio():para()};
let ra=0;new ResizeObserver(()=>{cancelAnimationFrame(ra);ra=requestAnimationFrame(()=>{if(!caja.hidden&&pasos.length&&!viva)para()})}).observe(caja);
window.__manos={abre,cierra,posiciones,prepara,pintaMano,dice,pasos:()=>pasos,man:()=>man,ir:i=>{k=i;para()},cambio,toca,cruce,medio,postura,cuadro,pos:()=>pos,viva:()=>!!viva};
})();
