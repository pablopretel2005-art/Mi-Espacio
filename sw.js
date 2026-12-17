/* Mi espacio · funcionamiento sin conexión.
 * Guarda una copia de la propia app (la página y el icono) en el dispositivo.
 * Se abre siempre al momento con la copia guardada; la versión nueva se descarga por detrás y la app avisa para actualizar.
 * Aquí no se guarda ningún dato tuyo: las notas viajan aparte, entre la app y tu hoja de Google. */
const CACHE = 'miespacio-app-v2';
const BASICO = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', 'icon-180-claro.png', 'icon-512-claro.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICO)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Abre al momento con la copia guardada (sin esperar a internet) y, por detrás, pide la versión nueva.
// Si ha cambiado, la guarda para la próxima vez y avisa a la app, que ofrece «Actualizar».
async function pagina(e) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match('./');
  const red = fetch(e.request, { cache: 'no-cache' }).then(async res => {
    if (res && res.ok) {
      const nueva = res.headers.get('etag') || res.headers.get('last-modified') || '';
      const vieja = hit ? (hit.headers.get('etag') || hit.headers.get('last-modified') || '') : '';
      await cache.put('./', res.clone());
      if (hit && nueva && nueva !== vieja) {
        await new Promise(r => setTimeout(r, 1500));      // que la app ya esté escuchando
        (await self.clients.matchAll({ type: 'window' })).forEach(c => c.postMessage({ t: 'nueva' }));
      }
    }
    return res;
  });
  if (hit) { e.waitUntil(red.catch(() => {})); return hit; }
  return red;                                             // la primera vez no hay copia: se espera a la red
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;                       // lo que va a tu hoja de Google no se toca
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(pagina(e)); return; }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
    return res;
  })));
});
