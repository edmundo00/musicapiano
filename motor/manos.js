// «Manos»: dibuja las dos manos sobre el teclado en cada posición del trozo. Se apoya en motor.js a través de window.MP y no toca nada suyo
(()=>{
const M=window.MP;if(!M||window.__manos)return;const{$,E,D,nn,neg,ESS,ESB}=M;
const COL={d:'#ffc93c',i:'#6fd0c4'},CLARO={d:'#ffe7a3',i:'#c3ebe5'},SUAVE={d:'#efe3c4',i:'#d3e4e1'},NOM={d:'derecha',i:'izquierda'},TINTA='#1b0508';
document.head.insertAdjacentHTML('beforeend',`<style>
#manos{position:absolute;inset:0;grid-column:1/2;grid-row:2/5;z-index:4;background:var(--bg);display:flex;flex-direction:column;gap:6px;padding:8px 10px;overflow:hidden}#manos[hidden]{display:none}
#manos .cab{display:flex;gap:8px;align-items:center;flex:none}#manos .cab div{flex:1;text-align:center;line-height:1.2}#manos .cab b{font:700 21px/1.15 "Zilla Slab",serif;display:block}#manos .cab span{color:var(--sua)}#manos button:disabled{opacity:.35;cursor:default}
#manos .dosm{flex:1;min-height:0;display:flex;gap:10px}#manos .dosm.alto{flex-direction:column-reverse}#manos .mano{flex:1;min-height:0;display:flex;flex-direction:column}
#manos .dosm:not(.alto) .mano.nada{flex:0 0 170px}#manos .alto .mano.nada{flex:none}#manos .nada .lienzo{display:none}#manos .mano p{margin:0;max-width:none;min-height:44px;line-height:1.25;flex:none}#manos .mano p b{margin-right:6px}#manos .lienzo{flex:1;min-height:0;position:relative;overflow:hidden}#manos .lienzo svg{position:absolute;inset:0;width:100%;height:100%;display:block}
#manos .pie{display:flex;gap:6px 16px;align-items:center;flex:none;color:var(--sua);line-height:1.25;font-size:16px}#manos .pie svg{flex:none;width:min(56%,560px);height:auto}#manos svg text{font-family:"Source Sans 3",sans-serif;text-anchor:middle}
</style>`);
// ---------- del trozo a las posiciones. En una posición cada dedo tiene una sola tecla, los dedos van en orden y la mano llega a todas
const ABRE={12:10,13:12,14:14,15:16,23:5,24:7,25:10,34:4,35:7,45:5},ORD=[0,1,1,2,2,3,4,4,5,5,6,6];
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
 return r}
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
 const a=x.ant,s=x.h=='d'?1:-1,dx=x.c-a.c,n=Math.max(1,Math.round(Math.abs(dx)));let t='';
 if(a.fin.length==1&&x.ini.length==1){const u=a.fin[0],v=x.ini[0],q=s*(v.m-u.m);if(u.f>1&&u.f<5&&v.f==1&&q>0&&q<6)t='El pulgar pasa por debajo. ';if(u.f==1&&v.f>1&&v.f<5&&q<0&&q>-6)t=`El ${v.f} pasa por encima del pulgar. `}
 const cam=quien(x,Object.keys(x.p).filter(f=>!a.p[f]||a.p[f].m!=x.p[f].m));
 t+=Math.abs(dx)<.7?`Casi no se mueve: ${lista(cam.length?cam:tocan)}.`:`${dx>0?'→ Va a la derecha':'← Va a la izquierda'}, ${num(n,'tecla blanca','teclas blancas')}: ${lista(tocan)}.`;
 if(x.parte)t+=' El acorde no cabe en la mano: tócalo seguido, de abajo arriba.';else if(x.igual!=null&&x.igual!=x.b)t+=` Igual que en el compás ${x.igual+1}.`;return t}
// ---------- dibujo
const lados=x=>{const v=Object.values(x.d).map(d=>d.x);return[Math.floor(Math.min(...v)-.05),Math.ceil(Math.max(...v)+.05)]};
// zona del teclado que se ve: fija si cabe todo el trozo; si no, solo cambia cuando la mano se sale
function zona(l,i,n){let lo=99,hi=0;for(const x of l){const[a,b]=lados(x);lo=Math.min(lo,a);hi=Math.max(hi,b);n=Math.max(n,b-a)}const cen=(a,b)=>Math.max(IA,Math.min(IZ+1-n,Math.round((a+b-n)/2)));
 if(hi-lo<=n)return[cen(lo,hi),n];let w=null;for(let j=0;j<=i;j++){const[a,b]=lados(l[j]);if(w==null||a<w||b>w+n)w=cen(a,b)}return[w,n]}
const F=n=>n.toFixed(1);
function pintaMano(l,i,W,H){const x=l[i],h=x.h,s=h=='d'?1:-1,[z0,n]=zona(l,i,Math.max(11,Math.min(22,Math.floor(W/43)))),w=W/n,AR=20,K=Math.min(H*.52,w*5.4),B=K*.6,px=v=>(v-z0)*w,R=Math.min(21,w*.37),de={};
 for(const f in x.d)if(x.d[f].m!=null)de[x.d[f].m]=x.d[f];
 let bl='',ne='';for(let m=21;m<=108;m++){const c=X(m);if(c<z0-.01||c>z0+n+.01)continue;const q=de[m],col=q&&q.toca;
  if(neg(m))ne+=`<rect data-k="${m}" x="${F(px(c)-w*.31)}" y="${AR}" width="${F(w*.62)}" height="${F(B)}" rx="3" fill="${col?h=='d'?'#7a5a00':'#1f6a61':'#160406'}"/>`;
  else{bl+=`<rect data-k="${m}" x="${F(px(c-.5)+.5)}" y="${AR}" width="${F(w-1)}" height="${F(K)}" rx="3" fill="${col?CLARO[h]:'#fff'}"/>`;if(m%12==0)bl+=`<text x="${F(Math.max(m==60&&w*2>76?30:12,Math.min(W-(m==60&&w*2>76?30:12),px(c))))}" y="14" font-size="13" font-weight="600" fill="${m==60?'#ff8b8b':'#dcb3ab'}">${m==60&&w*2>76?'Do central':'Do'+(m/12-2)}</text>`}}
 // puntas, nudillos y muñeca
 const AL={1:.915,2:.87,3:.85,4:.865,5:.9},pt={};for(let f=1;f<=5;f++){const d=x.d[f],ng=d.m!=null&&neg(d.m);pt[f]=[px(d.x),AR+(ng?B-R*1.35-(f==1||f==5?0:K*.03):Math.min(K*AL[f],K-R-2)),ng]}
 const m4=(pt[2][0]+pt[3][0]+pt[4][0]+pt[5][0])/4,todo=(pt[1][0]+pt[5][0])/2,cx=m4*.7+todo*.3,ab=Math.max(.82,Math.min(1.12,Math.abs(pt[5][0]-pt[2][0])/(3.3*w))),base=AR+K,hue=Math.max(20,H-base),ky=base+Math.min(w*1.25,hue*.36);
 const kn={};for(let f=2;f<=5;f++)kn[f]=[cx+s*(f-3.5)*w*.92*ab,ky+[0,0,.1,0,.1,.38][f]*w];
 const an=w*.66,my=Math.min(H+an,ky+w*3.4),pul=[cx-s*w*1.35*ab,ky+(my-ky)*.62],cod=[cx-s*w*2.05*ab,ky+(my-ky)*.18];
 const ded=f=>{const[a,b]=pt[f];if(f==1)return`M${F(pul[0])} ${F(pul[1])}Q${F((cod[0]+a)/2)} ${F(Math.max(cod[1],b+w*.9))} ${F(a)} ${F(b)}`;const[u,v]=kn[f];return`M${F(u)} ${F(v)}Q${F((u+a*2)/3)} ${F(v-(v-b)*.45)} ${F(a)} ${F(b)}`};
 const palma=`M${F(kn[2][0])} ${F(kn[2][1])}L${F(kn[3][0])} ${F(kn[3][1])}L${F(kn[4][0])} ${F(kn[4][1])}L${F(kn[5][0])} ${F(kn[5][1])}L${F(cx+s*w*.95)} ${F(my)}L${F(cx+s*w*.7)} ${F(H+90)}L${F(cx-s*w*.55)} ${F(H+90)}L${F(cx-s*w*.8)} ${F(my)}L${F(pul[0])} ${F(pul[1])}Z`;
 const capa=(col,ex,sua)=>`<g stroke="${col}" stroke-linecap="round" stroke-linejoin="round" fill="none">${[5,4,3,2,1].map(f=>`<path d="${ded(f)}" stroke-width="${F(an*(f==1?1.1:f==5?.88:1)+ex)}"${sua&&!x.d[f].toca?` stroke="${sua}"`:''}/>`).join('')}<path d="${palma}" fill="${col}" stroke-width="${F(an+ex)}"/></g>`;
 const tend=[2,3,4,5].map(f=>`M${F(kn[f][0])} ${F(kn[f][1]+w*.25)}L${F(cx+(kn[f][0]-cx)*.72)} ${F(ky+(my-ky)*.42)}`).join('');
 let tip='';for(let f=1;f<=5;f++){const d=x.d[f],[a,b,ng]=pt[f],T=d.n,fs=Math.min(17,ng?w*.62/(T.length*.6):w/(T.length*.56)*.95);
  tip+=`<circle data-f="${f}" data-m="${d.m??''}" data-toca="${d.toca?1:0}" cx="${F(a)}" cy="${F(b)}" r="${F(d.toca?R:R*.82)}" fill="${d.toca?COL[h]:SUAVE[h]}" stroke="${TINTA}" stroke-width="${d.toca?2:1}"${d.toca?'':' stroke-opacity=".5"'}/><text x="${F(a)}" y="${F(b+R*.42)}" font-size="${F(R*(d.toca?1.25:1.05))}" font-weight="700" fill="${d.toca?TINTA:'#6d5a57'}">${f}</text>`;
  if(T)tip+=`<text class="nota" x="${F(a)}" y="${F(b-R-6)}" font-size="${F(d.toca?fs:fs*.9)}" font-weight="${d.toca?700:600}" fill="${ng?d.toca?'#fff':'#c9b3ae':d.toca?TINTA:'#8a7672'}">${T}</text>`}
 return`<svg viewBox="0 0 ${F(W)} ${F(H)}" role="img" aria-label="Mano ${NOM[h]}: ${[1,2,3,4,5].map(f=>`${f} ${x.d[f].toca?'toca':'descansa en'} ${x.d[f].n}`).join(', ')}">${bl}${ne}<g opacity=".5">${capa(TINTA,3)}${capa(COL[h],-1,h=='d'?'#cbb06a':'#8dbdb6')}<path d="${tend}" stroke="${TINTA}" stroke-opacity=".28" stroke-width="2" stroke-linecap="round" fill="none"/></g>${tip}</svg>`}
// el piano entero: dónde cae cada mano y dónde estaba antes
function mini(ms){const u=10,h=32,on={},ant=[];for(const[x,nu]of ms){if(!x)continue;for(const f in x.p)on[x.p[f].m]=x.h;if(nu&&x.ant){const v=Object.values(x.ant.p).map(n=>X(n.m)-IA);ant.push([Math.min(...v)-.5,Math.max(...v)+.5,x.h])}}let a='',b='';
 for(let m=21;m<=108;m++){const c=(X(m)-IA)*u,col=on[m]&&COL[on[m]];if(neg(m))b+=`<rect x="${F(c-3.2)}" y="2" width="6.4" height="20" fill="${col||'#160406'}"/>`;else a+=`<rect x="${F(c-4.7)}" y="2" width="9.4" height="${h}" fill="${col||'#e9dcd9'}"/>`}
 return`<svg viewBox="0 0 520 50" role="img" aria-label="Tu piano entero, con las teclas de cada mano">${a}${b}${ant.map(([p,q,c])=>`<path d="M${F(p*u)} 37H${F(q*u)}" stroke="${COL[c]}" stroke-width="3" stroke-dasharray="3 3"/>`).join('')}<circle cx="${F((X(60)-IA)*u)}" cy="40" r="3" fill="#ff6b6b"/><text x="${F((X(60)-IA)*u+34)}" y="47" font-size="12" fill="#dcb3ab">Do central</text></svg>`}
const caja=document.createElement('div');caja.id='manos';caja.hidden=true;
caja.innerHTML='<div class="cab"><button data-a="-1">Anterior</button><div role="status"><b></b><span></span></div><button data-a="1" class="pri">Siguiente</button><button data-a="x">Cerrar</button></div><div class="dosm"></div><div class="pie"></div>';$('tocar').append(caja);
function pinta(){const p=pasos[k],dm=caja.querySelector('.dosm'),nu=p.m.map((o,j)=>man[j][1][o.i]),ca=k?nu[p.m.findIndex(o=>o.nuevo)]:null,b=ca?ca.b:M.S().q[0];
 caja.querySelector('.cab b').textContent=pasos.length>1?`Posición ${k+1} de ${pasos.length}`:'Una sola posición';
 caja.querySelector('.cab span').textContent=ca?`Cambia en el compás ${b+1}, pulso ${pulso(ca)}`:`Así empieza, compás ${b+1}`;
 const[an,,si]=[...caja.querySelectorAll('.cab>*')];an.disabled=!k;si.disabled=k>=pasos.length-1;an.style.visibility=si.style.visibility=pasos.length>1?'':'hidden';
 const r=dm.getBoundingClientRect();dm.classList.toggle('alto',r.height>r.width*.8);
 dm.innerHTML=p.m.map((o,j)=>`<div class="mano${nu[j]?'':' nada'}" data-h="${o.h}"><p><b style="color:${COL[o.h]}">Mano ${NOM[o.h]}</b>${dice(nu[j],o.nuevo,!k)}</p><div class="lienzo"></div></div>`).join('');
 [...dm.querySelectorAll('.lienzo')].forEach((z,j)=>{const q=z.getBoundingClientRect();if(nu[j]&&q.width>50&&q.height>50)z.innerHTML=pintaMano(man[j][1],p.m[j].i,q.width,q.height)});
 caja.querySelector('.pie').innerHTML=mini(p.m.map((o,j)=>[nu[j],o.nuevo]))+'<span>Los dedos son una propuesta: cámbialos si tu mano pide otra cosa.</span>'}
// ---------- abrir, cerrar y seguir lo que se elige arriba (trozo, manos, sin octavas)
const mia=()=>[E.b.join(),E.i,E.d,!!E.facil].join('|'),bot=document.createElement('button');let vig=0;
function cierra(){caja.hidden=true;bot.setAttribute('aria-pressed',false);clearInterval(vig)}
function mira(){if($('tocar').hidden||E.on||E.juego&&E.juego!='clase')return cierra();if(mia()!=firma){firma=mia();prepara();pinta()}}
function abre(){if(E.on)M.para();firma='';caja.hidden=false;bot.setAttribute('aria-pressed',true);mira();clearInterval(vig);vig=setInterval(mira,150)}
bot.id='bmanos';bot.textContent='Manos';bot.setAttribute('aria-pressed',false);bot.onclick=()=>caja.hidden?abre():cierra();$('hd').after(bot);
caja.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a=='x')return cierra();k=Math.max(0,Math.min(pasos.length-1,k+ +b.dataset.a));pinta()};
let ra=0;new ResizeObserver(()=>{cancelAnimationFrame(ra);ra=requestAnimationFrame(()=>{if(!caja.hidden&&pasos.length)pinta()})}).observe(caja);
window.__manos={abre,cierra,posiciones,prepara,pintaMano,dice,pasos:()=>pasos,man:()=>man,ir:i=>{k=i;pinta()}};
})();
