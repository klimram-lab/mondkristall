// Macht die App installierbar und offline nutzbar. Tonaufnahmen werden erst beim Einschalten geladen und dann behalten.
const PREFIX='mondkristall-',CACHE=PREFIX+'/*VERSION*/',SOUND=PREFIX+'ton';
const CORE=['./','reverb-worklet.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
// Nur eigene Speicher aufräumen: Andere Apps derselben Adresse bleiben unberührt
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE&&k!==SOUND).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put('./',y)))}return x}).catch(()=>caches.match('./',{cacheName:CACHE})));return}
 const name=u.pathname.includes('/snd/')?SOUND:CACHE;
 e.respondWith(caches.open(name).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(x=>{if(x.status===200)e.waitUntil(c.put(r,x.clone()));return x}))))});
