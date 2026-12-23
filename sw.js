/* Tiene tutta l'app in memoria. La versione cambia da sola a ogni build. */
const V="legislatura-app-c69966e58a",FILE=["icona-180.png", "icona-512.png", "index.html", "locale.html", "manifest.json", "nazionale.html"];
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILE.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("legislatura-app-")&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||r.cache==="no-store")return;
 const base=new URL("./",location).pathname;if(!u.pathname.startsWith(base))return;
 const f=u.pathname.slice(base.length)||"index.html";if(!FILE.includes(f))return;
 e.respondWith(caches.open(V).then(c=>c.match(f)).then(x=>x||fetch(r)))});
