// Abre na hora com a cópia guardada e busca a versão nova por trás, para a próxima abertura.
const CACHE = 'compras-3';
const TELA = ['./', 'manifest.webmanifest', 'jsQR.js', 'lele-192.png', 'fontes/barlow-400.woff2', 'fontes/barlow-500.woff2', 'fontes/barlow-600.woff2', 'fontes/barlow-condensed-700.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(TELA)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const ks = await caches.keys();
  await Promise.all(ks.filter(k => k.startsWith('compras-') && k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim();
  // Quem ainda tem a primeira versão recarrega uma vez, para já receber o ícone da Lele.
  if (ks.includes('compras-1')) for (const j of await self.clients.matchAll({ type: 'window' })) await j.navigate(j.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // dados da família nunca passam por aqui
  const chave = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardada = await c.match(chave);
    const nova = fetch(chave, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(chave, r.clone()); return r; });
    // Nome e ícone do app: sempre os da internet; a cópia só vale sem sinal.
    if (/manifest|lele-/.test(u.pathname)) return nova.catch(() => guardada || Response.error());
    if (guardada) { e.waitUntil(nova.catch(() => {})); return guardada; }
    return nova;
  }));
});
