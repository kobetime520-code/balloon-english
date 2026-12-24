// 提燈日語：把遊戲存在裝置上，沒有網路也能開。
// SHELL 的名稱由 tools/build.mjs 依檔案內容產生；內容一變就整組換新，不會新舊檔混用。
const SHELL='chochin-1572cdab7e',FONTS='chochin-fonts';
const FILES=['./','jp.js','data.js','voice.js','manifest.webmanifest','icon-180.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('chochin-')&&x!==SHELL&&x!==FONTS).map(x=>caches.delete(x)))).then(()=>clients.claim())));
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
  const key=e.request.mode==='navigate'?new URL('./',registration.scope).href:u.href;
  e.respondWith(caches.open(SHELL).then(c=>c.match(key)).then(hit=>hit||fetch(e.request)));
});
