/* Tiene tutta l'app in memoria. La versione cambia da sola a ogni build. DATA="26 dicembre 2026, 14:19" */
const V="legislatura-app-410ec11cc1",FILE=["icona-180.png", "icona-512.png", "index.html", "manifest.json", "nazionale.html"],SOMME={"icona-180.png": "2157ccdc20a0ed1c258d42d34694f954d9e96dc78a512acc7c67d3a94dfa3349", "icona-512.png": "3a6c4d03b09a73f633b904d6a88223fb76a04d5012e5b17703385268199f370c", "index.html": "7d7ec1ccb2dd973e6b0e0ba2856df3465c0a6bd4bfa5b2c036caadf0f4285152", "manifest.json": "e037377f656378a45e669246312160f61946d61250eb80452d3c9b643853cddc", "nazionale.html": "f3005e73064859f045176f514c4f460271157403c88abf37743b6ffdef707040"};
/* Ogni file si scarica con l'indirizzo della sua versione e si controlla: una copia vecchia rimasta per strada non passa, e si riprova alla prossima apertura */
const somma=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
async function prendi(c,f){for(const q of["?v="+V,"?v="+V+"-"+Date.now()]){const r=await fetch(new Request(f+q,{cache:"reload"}));if(!r.ok)continue;const b=await r.arrayBuffer();if(await somma(b)===SOMME[f])return c.put(f,new Response(b,{headers:{"content-type":r.headers.get("content-type")||""}}))}throw new Error("non aggiornato: "+f)}
self.addEventListener("install",e=>e.waitUntil(caches.open(V).then(c=>Promise.all(FILE.map(f=>prendi(c,f)))).then(()=>self.skipWaiting())));
/* Quando arriva una versione nuova si ricaricano anche le pagine già aperte; il gioco riprende dalla partita salvata. Le partite stanno altrove e qui non si toccano. */
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 const vecchie=(await caches.keys()).filter(n=>n.startsWith("legislatura-app-")&&n!==V);await Promise.all(vecchie.map(n=>caches.delete(n)));await self.clients.claim();
 if(vecchie.length)for(const c of await self.clients.matchAll({type:"window"})){const u=new URL(c.url);if(/nazionale\.html$/.test(u.pathname))u.search="?riprendi=1";if(c.navigate)c.navigate(u.href).catch(()=>{})}
})()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin||r.cache==="no-store")return;
 const base=new URL("./",location).pathname;if(!u.pathname.startsWith(base))return;
 const f=u.pathname.slice(base.length)||"index.html";if(!FILE.includes(f))return;
 e.respondWith(caches.open(V).then(c=>c.match(f)).then(x=>x||fetch(r)))});
