const V='dawai-v20';
const FILES=['./','index.html','app.js','style.css','manifest.webmanifest','fda.json','fda2-0.json','fda2-1.json','fda2-2.json','fda2-3.json','fda2-4.json','fda2-5.json'];
const DATA=[0,1,2,3,4,5,6,7,8,9,10].map(i=>'data-'+i+'.json');
// Only touch caches that start with "dawai-": other apps on this site keep their own caches.
async function fill(force){
  const c=await caches.open(V);
  for(const f of FILES.concat(DATA)){
    try{
      if(!force&&await c.match(f))continue;
      const r=await fetch(f,{cache:'reload'});
      if(r.ok)await c.put(f,r);
    }catch(e){}
  }
}
let healed=false;
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await Promise.all(FILES.map(async f=>{const r=await fetch(f,{cache:'reload'});if(!r.ok)throw 0;await c.put(f,r);}));
    await self.skipWaiting();
    fill(false);
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('dawai-')===0&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()).then(()=>fill(false)));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate'&&!healed){healed=true;e.waitUntil(fill(false));}
  e.respondWith((async()=>{
    const m=await caches.match(e.request,{ignoreSearch:true});
    if(m)return m;
    try{
      const n=await fetch(e.request);
      if(n.ok){const cp=n.clone();caches.open(V).then(c=>c.put(e.request,cp));}
      return n;
    }catch(err){
      if(e.request.mode==='navigate'){const i=await caches.match('index.html');if(i)return i;}
      return Response.error();
    }
  })());
});
