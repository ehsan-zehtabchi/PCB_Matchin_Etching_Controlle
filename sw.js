// No offline command queue or cached control dashboard.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const r=event.request;
  if(r.method!=='GET'||r.mode!=='navigate'||!r.url.startsWith(self.registration.scope))return;
  event.respondWith(fetch(r,{cache:'no-store'}).catch(()=>new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Etching Pro — Offline</title><body style="font:18px system-ui;max-width:36em;margin:3em auto;padding:1em"><h1>Offline</h1><p>Cloud controls are unavailable. The machine may still be operating. Use the physical stop or the local ESP32 dashboard.</p><p><a href="http://192.168.4.1/">Open local dashboard (connect to ESP32 Wi-Fi first)</a></p><p><a href="./">Retry cloud connection</a></p></body></html>`,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});
