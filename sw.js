const CACHE='fala-comigo-v113';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('fala-comigo-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 // Let the browser handle partial audio requests; never cache a 206 response.
 if(req.headers.has('range'))return;
 event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
     const fresh=await fetch(req,{cache:'reload'});
     if(fresh.status===200){try{await cache.put(req,fresh.clone())}catch(e){}}
     return fresh;
   }catch(e){
     return (await cache.match(req))||(req.mode==='navigate'?(await cache.match('./index.html')):undefined)||Response.error();
   }
 })());
});
