const C='dokkan-v4';
const FILES=['/','/index.html','/app.js','/offline.js','/manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.map(k=>k!==C?caches.delete(k):null))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const url=e.request.url;
  if(e.request.method!=='GET') return;
  if(url.includes('/api/')) return; // سيب الـ API لـ offline.js
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{ const copy=r.clone(); caches.open(C).then(c=>c.put(e.request,copy)); return r; }).catch(()=>caches.match('/index.html'))));
});
