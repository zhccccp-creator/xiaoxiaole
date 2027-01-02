// 离线用：打开过一次，没网也能看海拔、点亮成就。图片由页面自己存在 daoci-pics-1 里。
// 同一个网址下还有别的小游戏，它更新时会清掉所有缓存，所以这里缺什么就补什么。
const V = 'daoci-app-eb20781892', FILES = ["index.html","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","art/stele.webp","font/serif.woff2","scene/hill.webp","scene/mount.webp","scene/plain.webp","scene/plateau.webp","scene/sky.webp","scene/snow.webp","app.js","app.css","data/places.tsv","data/trails.json","data/credits.tsv","data/geoid.bin"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf('daoci-app-') === 0 && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const base = new URL('./', location.href).pathname; if (u.pathname.indexOf(base) !== 0) return; let f = u.pathname.slice(base.length) || 'index.html'; if (FILES.indexOf(f) < 0) return;
  e.respondWith(caches.open(V).then(c => c.match(f).then(hit => hit || fetch(r).then(x => { if (x.ok) c.put(f, x.clone()); return x; }))));
});
