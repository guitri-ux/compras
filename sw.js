// Abre na hora com a cópia guardada e busca a versão nova por trás, para a próxima abertura.
const CACHE = 'compras-1';
const TELA = ['./', 'manifest.webmanifest', 'jsQR.js', 'icone-192.png', 'fontes/barlow-400.woff2', 'fontes/barlow-500.woff2', 'fontes/barlow-600.woff2', 'fontes/barlow-condensed-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(TELA)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('compras-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // dados da família nunca passam por aqui
  const chave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardada = await c.match(chave);
    const nova = fetch(chave, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(chave, r.clone()); return r; });
    if (guardada) { e.waitUntil(nova.catch(() => {})); return guardada; }
    return nova;
  }));
});
