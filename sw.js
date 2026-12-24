const C="nobat-v11", META="nobat-meta";
const FILES=["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==META).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request)));
});
/* لیست تولدها از برنامه می‌رسه و برای اعلان پس‌زمینه نگه داشته می‌شه */
self.addEventListener("message",e=>{const d=e.data;
  if(d&&d.t==="bd")e.waitUntil(caches.open(META).then(c=>c.put("bd.json",new Response(JSON.stringify(d.list||[])))));});
function jToday(){
  const p=new Intl.DateTimeFormat("en-US-u-ca-persian",{timeZone:"Asia/Tehran",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(new Date());
  const g=t=>parseInt(p.find(x=>x.type===t).value,10);
  return {y:g("year")||g("relatedYear"),m:g("month"),d:g("day")};
}
async function checkBd(){
  const c=await caches.open(META), r=await c.match("bd.json"); if(!r)return;
  const list=await r.json(), t=jToday(), key=t.y+"-"+t.m+"-"+t.d;
  const lr=await c.match("last.json"), last=lr?await lr.json():{k:"",ids:[]}, done=last.k===key?last.ids:[];
  for(const x of list.filter(x=>x.m===t.m&&x.d===t.d&&!done.includes(x.id))){
    await self.registration.showNotification("🎂 تولد "+x.n,{body:"امروز تولد "+x.n+" است. برای تبریک برنامه را باز کن.",tag:"bd-"+key+"-"+x.id,lang:"fa",dir:"rtl",icon:"icon-192.png",badge:"icon-192.png"});
    done.push(x.id);
  }
  await c.put("last.json",new Response(JSON.stringify({k:key,ids:done})));
}
self.addEventListener("periodicsync",e=>{if(e.tag==="bd")e.waitUntil(checkBd());});
self.addEventListener("notificationclick",e=>{e.notification.close();
  e.waitUntil(clients.matchAll({type:"window"}).then(cs=>cs.length?cs[0].focus():clients.openWindow("./")));});
