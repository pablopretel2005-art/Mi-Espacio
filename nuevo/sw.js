/* Mi espacio (versión nueva) · abre al momento y sin internet.
 * Lo genera build/build.py en nuevo/sw.js. Solo guarda la propia app (página, letra e imágenes), nunca datos.
 * La página sale de la copia guardada y la versión nueva se descarga por detrás; la app avisa para actualizar.
 * Las imágenes no cambian hasta que cambia alguna: entonces cambia la marca y se empieza una copia limpia. */
const FAMILIA = 'miespacio-nuevo-', CACHE = FAMILIA + 'a5dee1d0';
const BASICO = ["../fuentes/inter-latin-wght-normal.woff2", "../img/carpetas/carpeta-amarillo.webp", "../img/carpetas/carpeta-azul-oscuro.webp", "../img/carpetas/carpeta-azul.webp", "../img/carpetas/carpeta-granate.webp", "../img/carpetas/carpeta-naranja.webp", "../img/carpetas/carpeta-roja.webp", "../img/carpetas/carpeta-verde-oscuro.webp", "../img/carpetas/carpeta-verde.webp", "../img/cristal/burbuja-claro.webp", "../img/cristal/burbuja-oscuro.webp", "../img/cristal/capsula-claro.webp", "../img/cristal/capsula-faro.webp", "../img/cristal/capsula-oscuro.webp", "../img/cristal/disco-claro-g.webp", "../img/cristal/disco-claro.webp", "../img/cristal/disco-oscuro-g.webp", "../img/cristal/disco-oscuro.webp", "../img/estados/bandeja-vacia.webp", "../img/estados/brote-1.webp", "../img/estados/brote-2.webp", "../img/estados/brote-3.webp", "../img/estados/brote-4.webp", "../img/estados/brote-5.webp", "../img/estados/hecho.webp", "../img/estados/reloj-0.webp", "../img/estados/reloj-100.webp", "../img/estados/reloj-25.webp", "../img/estados/reloj-50.webp", "../img/estados/reloj-75.webp", "../img/estados/tubo-0.webp", "../img/estados/tubo-100.webp", "../img/estados/tubo-25.webp", "../img/estados/tubo-50.webp", "../img/estados/tubo-75.webp", "../img/iconos/ajustes.webp", "../img/iconos/bandeja.webp", "../img/iconos/birrete.webp", "../img/iconos/bocadillo.webp", "../img/iconos/calendario.webp", "../img/iconos/campana.webp", "../img/iconos/cartera.webp", "../img/iconos/casa-oscuro.webp", "../img/iconos/casa.webp", "../img/iconos/libreta.webp", "../img/iconos/maleta.webp", "../img/iconos/piedra.webp", "../img/logo-pp-claro.webp", "../img/logo-pp-oscuro.webp", "../img/telas/cuadros-azules.webp", "../img/telas/cuadros-oscuros.webp", "../img/telas/faro-alto-luna.webp", "../img/telas/faro-alto.webp", "../img/telas/faro-ancho-luna.webp", "../img/telas/faro-ancho.webp", "../img/telas/fieltro.webp", "../img/telas/lino.webp", "../img/telas/mini/madera.webp", "../img/telas/mini/piedra.webp", "../img/telas/mini/tela-blanca.webp", "../img/telas/mini/tela-granate.webp", "../img/telas/mini/tela-marino.webp", "../img/telas/mini/tela-verde.webp", "../img/telas/pana-azul.webp", "../img/telas/pana-gris.webp", "../img/telas/punto-verde.webp"];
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
