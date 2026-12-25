// Todo queda guardado en la tablet. Se abre lo guardado al momento y, si hay red, se actualiza para la próxima vez.
// publicar.py cambia este nombre en cada subida. Las obras las va guardando la portada.
const CACHE='musicapiano-v40a8ff67';
const TODO=['./','fuentes.css','sinred.js','musicapiano.webmanifest','icono-192.png','icono-512.png','motor/motor.js','motor/juegos.js','motor/manos.js','motor/clase.js','motor/motor.css','fuentes/f1.woff2','fuentes/f2.woff2','fuentes/f3.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(TODO.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('musicapiano-')&&k!=CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 if(u.pathname.endsWith('/index.html'))u.pathname=u.pathname.slice(0,-10);const k=u.origin+u.pathname;
 const nuevo=(async()=>{const r=await fetch(k,{cache:'no-cache'});if(r.ok)await(await caches.open(CACHE)).put(k,r.clone());return r})();
 e.waitUntil(nuevo.catch(()=>{}));
 e.respondWith((async()=>await(await caches.open(CACHE)).match(k)||nuevo)())});
