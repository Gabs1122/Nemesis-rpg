const CACHE="nemesis-v19";
const FILES=["./","./index.html","./styles.css","./app.js","./bestiary.js","./hero.js","./world.js","./ui.js","./maps.js","./npcs.js","./cronicas.js","./controles.js","./icon.svg","./npcs.webp","./port.webp","./mines.webp","./desert.webp","./ruins.webp","./ice.webp","./city.webp","./inn.webp","./castle.webp","./forest.webp","./arena.webp","./chars.webp","./monsters.webp","./manifest.json","./fenrir.jpg"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(fetch(e.request,{cache:"no-cache"}).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return res;}).catch(()=>caches.match(e.request).then(h=>h||caches.match("./index.html"))));});
