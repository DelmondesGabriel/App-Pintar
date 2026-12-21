// Service worker: guarda o app e os desenhos para funcionar sem internet.
// Estratégia: tenta a rede (para receber desenhos novos); se demorar ou estiver offline, usa a cópia guardada.
const CACHE = 'pintar-v2';
const APP = [
  './', 'index.html', 'css/app.css', 'js/app.js', 'js/pintura.js', 'js/banco.js',
  'manifest.webmanifest', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png',
  'desenhos/lista.json',
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(APP);
    try {
      const lista = await (await cache.match('desenhos/lista.json')).json();
      await guardar(lista.categorias.flatMap(c => c.desenhos.map(d => encodeURI(d.arquivo))));
    } catch { /* os desenhos também são guardados quando o app abre */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function guardar(urls) {
  const cache = await caches.open(CACHE);
  await Promise.all(urls.map(async u => {
    const req = new Request(new URL(u, self.registration.scope));
    if (!(await cache.match(req))) {
      try { const r = await fetch(req); if (r.ok) await cache.put(req, r); } catch { /* offline */ }
    }
  }));
}

self.addEventListener('message', e => {
  if (e.data?.tipo === 'guardar' && Array.isArray(e.data.urls)) e.waitUntil(guardar(e.data.urls));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(redePrimeiro(e, req));
});

async function redePrimeiro(e, req) {
  const cache = await caches.open(CACHE);
  const daRede = fetch(req, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(cache.put(req, copia)); }
    return r;
  });
  const guardado = () => cache.match(req, { ignoreSearch: true })
    .then(r => r || (req.mode === 'navigate' ? cache.match('index.html') : undefined));
  const espera = new Promise(ok => setTimeout(ok, 2500, 'demorou'));
  try {
    const r = await Promise.race([daRede, espera]);
    if (r !== 'demorou') return r;
    return (await guardado()) || (await daRede);
  } catch {
    const r = await guardado();
    if (r) return r;
    return new Response('', { status: 504 });
  }
}
