// Balloon English: keeps the game on the device so it opens without a network.
// Shell files are served from the device first and refreshed in the background,
// so a new version shows up the next time the game is opened.
const SHELL='balloon-shell-v2',FONTS='balloon-fonts';
const FILES=['./','manifest.webmanifest','icon-180.png','icon-512.png','voice.bin'];
addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('balloon-')&&x!==SHELL&&x!==FONTS).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open(FONTS).then(async c=>{
      const hit=await c.match(u.href);if(hit)return hit;
      const r=await fetch(e.request);if(r.ok)e.waitUntil(c.put(u.href,r.clone()));return r;
    }));
    return;
  }
  if(u.origin!==location.origin)return;
  // The Japanese game in this folder has its own offline copy; leave its pages alone.
  if(u.href.startsWith(new URL('chochin-nihongo/',registration.scope).href))return;
  const key=e.request.mode==='navigate'?new URL('./',registration.scope).href:u.href;
  e.respondWith(caches.open(SHELL).then(async c=>{
    const hit=await c.match(key);
    const fresh=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(!hit)return fresh;
    e.waitUntil(fresh.catch(()=>{}));
    return hit;
  }));
});
