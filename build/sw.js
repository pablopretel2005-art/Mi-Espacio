/* Mi espacio (versión nueva) · abre al momento y sin internet.
 * Lo genera build/build.py en nuevo/sw.js. Solo guarda la propia app (página, letra e imágenes), nunca datos.
 * La página sale de la copia guardada y la versión nueva se descarga por detrás; la app avisa para actualizar.
 * Las imágenes no cambian hasta que cambia alguna: entonces cambia la marca y se empieza una copia limpia. */
const FAMILIA = 'miespacio-nuevo-', CACHE = FAMILIA + 'MARCA';
const BASICO = LISTA;
const FIJO = /\/(img|fuentes)\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.add(new Request('./', { cache: 'no-cache' }));
    await Promise.all(BASICO.map(u => c.add(u).catch(() => {})));   // si falla una imagen, la app se instala igual
    await self.skipWaiting();
  }));
});
self.addEventListener('activate', e => {   // borra solo sus copias antiguas, no las de la app de siempre
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(FAMILIA) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

const marca = r => r.headers.get('etag') || r.headers.get('last-modified') || '';
async function pagina(e) {
  const c = await caches.open(CACHE), hit = await c.match('./');
  const red = fetch(e.request.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) {
      await c.put('./', res.clone());
      if (hit && marca(res) && marca(res) !== marca(hit)) {
        await new Promise(r => setTimeout(r, 1500));      // que la app ya esté escuchando
        (await self.clients.matchAll({ type: 'window' })).forEach(x => x.postMessage({ t: 'nueva' }));
      }
    }
    return res;
  });
  if (hit) { e.waitUntil(red.catch(() => {})); return hit; }
  return red;
}
async function archivo(e) {
  const c = await caches.open(CACHE), hit = await c.match(e.request);
  if (hit && FIJO.test(e.request.url)) return hit;
  const red = fetch(e.request).then(async res => { if (res.status === 200) await c.put(e.request, res.clone()); return res; });
  if (hit) { e.waitUntil(red.catch(() => {})); return hit; }
  return red;
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== self.location.origin || q.headers.has('range')) return;   // lo que va a la hoja de Google no se toca
  const base = new URL('./', self.location).pathname;
  if (q.mode === 'navigate') { if (u.pathname === base || u.pathname === base + 'index.html') e.respondWith(pagina(e)); return; }
  e.respondWith(archivo(e));
});
