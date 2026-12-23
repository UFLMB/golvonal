// PITCH11 – offline mód. Az oldal mindig a hálózatról frissül, a mentett példány csak tartalék.
const C = 'pitch11-v2';
const CORE = ['./', 'manifest.webmanifest', 'vendor/three-r128.min.js', 'assets/grass_diff.jpg', 'assets/grass_nor.jpg', 'assets/jersey_nor.jpg', 'assets/icon-192.png',
  ...['600-normal', '700-normal', '800-normal', '800-italic', '900-italic'].flatMap(w => ['latin', 'latin-ext'].map(r => `vendor/fonts/barlow-condensed-${r}-${w}.woff2`))];
// A js/css fájlok listáját és verzióját az index.html adja, itt nem kell karbantartani
const parts = html => [...new Set(html.match(/(?:js|css)\/[\w-]+\.(?:js|css)\?v=[\w.]+/g) || [])];
const put = (c, list) => c.addAll(list.map(u => new Request(u, { cache: 'reload' })));
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(C); await put(c, CORE); await put(c, parts(await (await c.match('./')).text())); self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pitch11-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const keep = (key, res) => { if (res.ok) { const copy = res.clone(); caches.open(C).then(c => c.put(key, copy)); } return res; };
// Új verziónál a régi js/css példányok törlése
const tidy = async html => { const c = await caches.open(C), ok = new Set(parts(html)); if (ok.size) for (const r of await c.keys()) { const m = r.url.match(/(?:js|css)\/[\w-]+\.(?:js|css)\?v=[\w.]+/); if (m && !ok.has(m[0])) c.delete(r); } };
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { // oldal: hálózat, 4 mp után vagy net nélkül a mentett
    const net = fetch(e.request.url, { cache: 'no-cache' }).then(r => keep('./', r));
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 4000))]).catch(() => caches.match('./').then(r => r || net))); net.catch(() => {}); return;
  }
  if (u.searchParams.has('v')) { // verziózott kód: sosem változik, elég a mentett példány
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => keep(e.request, r)))); return;
  }
  e.respondWith(caches.match(e.request).then(hit => { const net = fetch(e.request).then(r => keep(e.request, r)); if (hit) { net.catch(() => {}); return hit; } return net; })); // képek, motor: mentett, háttérben frissül
});
self.addEventListener('message', e => { if (e.data === 'tidy') e.waitUntil(caches.match('./').then(r => r && r.text()).then(t => t && tidy(t))); }); // a játék sikeres indulás után kéri
