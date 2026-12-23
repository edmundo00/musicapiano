// Registra el guardado para usar sin internet y pide que la tablet no lo borre
{const base=new URL('.',document.currentScript.src),red=t=>{const e=document.getElementById('red');if(e)e.textContent=t};
if(location.hostname=='localhost')red('Copia de prueba en el PC.');else if('serviceWorker' in navigator){navigator.serviceWorker.register(new URL('sw.js',base)).then(()=>navigator.serviceWorker.ready).catch(()=>red('No se ha podido guardar para usar sin internet.'));
try{navigator.storage.persist().catch(()=>{})}catch(e){}}else red('')}
