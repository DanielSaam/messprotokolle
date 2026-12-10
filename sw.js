// Offline-Speicher der App. Bei jedem neuen Paket ändert sich VERSION.
// cache:'reload' holt die Dateien am Browser-Cache vorbei – sonst landet nach einem Update evtl. noch die alte index.html im neuen Speicher.
const VERSION='mp-20261210-1600';
const FILES=['./','index.html','abgleich.js','pdf-lib.min.js','pdfjs/pdf.min.js','pdfjs/pdf.worker.min.js','manifest.webmanifest','icon-192.png','icon-512.png','archiv.html','archiv.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting();else if(e.data==='version'&&e.source)e.source.postMessage({version:VERSION})});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  // Seiten (App und Archiv): erst die passende Datei aus dem Speicher, sonst Netz, offline notfalls die App
  if(e.request.mode==='navigate'){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>caches.match('index.html'))));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
