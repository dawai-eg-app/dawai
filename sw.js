const V='dawai-v19';
const FILES=['./','index.html','app.js','style.css','manifest.webmanifest','fda.json','fda2-0.json','fda2-1.json','fda2-2.json','fda2-3.json','fda2-4.json','fda2-5.json'];
const DATA=[0,1,2,3,4,5,6,7,8,9,10].map(i=>'data-'+i+'.json');
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return c.put(f,r);}))).then(()=>Promise.all(DATA.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(r.ok)return c.put(f,r);}).catch(()=>{})))) ).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{const cp=n.clone();caches.open(V).then(c=>c.put(e.request,cp));return n;}).catch(()=>caches.match('index.html'))));
});
