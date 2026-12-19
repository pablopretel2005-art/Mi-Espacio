// Mi espacio · intermediario de tiempos de TUSSAM (Cloudflare Worker)
//
// La web de Mi espacio no puede preguntar directamente a TUSSAM (el navegador lo bloquea),
// así que le pregunta a este Worker y él pregunta a TUSSAM.
//
//   /?parada=2          → tiempos de la parada en un JSON pequeño y estable
//   /?parada=2&crudo=1  → diagnóstico: estado HTTP y el principio de lo que devuelve TUSSAM
//
// Reglas: solo las paradas de la lista, caché de 45 segundos, sin disfrazarse de navegador.

const PARADAS = {
  '1116': 'Palmas Altas',
  '1112': 'Reina Mercedes',
  '2': 'Puerta Carmona',
};
const ORIGEN = 'https://reddelineas.tussam.es/API/infotus-ui/tiempos/';
const CACHE_SEG = 45;
const TIMEOUT_MS = 7000;
const WEB_PERMITIDA = 'https://pablopretel2005-art.github.io';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const cors = {
      'Access-Control-Allow-Origin': WEB_PERMITIDA,
      'Access-Control-Allow-Methods': 'GET',
      Vary: 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    const parada = url.searchParams.get('parada');
    if (!parada) return texto('Intermediario TUSSAM de Mi espacio. Usa ?parada=2', 200, cors);
    if (!PARADAS[parada]) return json({ estado: 'parada-no-permitida' }, 400, cors);

    if (url.searchParams.has('crudo')) return diagnostico(parada, cors);

    // Caché: la misma parada en menos de 45 s no vuelve a molestar a TUSSAM
    const cache = caches.default;
    const clave = new Request('https://cache.mi-espacio/tussam/' + parada);
    const guardada = await cache.match(clave);
    if (guardada) {
      const datos = await guardada.json();
      return json(datos, 200, cors);
    }

    const datos = await pedirTiempos(parada);
    if (datos.estado === 'ok' || datos.estado === 'sin-llegadas') {
      const r = new Response(JSON.stringify(datos), {
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'max-age=' + CACHE_SEG },
      });
      ctx.waitUntil(cache.put(clave, r));
    }
    return json(datos, 200, cors);
  },
};

async function llamarTussam(parada) {
  return fetch(ORIGEN + parada, {
    headers: { Accept: 'application/json', 'User-Agent': 'MiEspacio-Pablo/1.0 (proyecto personal)' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

async function pedirTiempos(parada) {
  const base = {
    parada: { codigo: parada, nombre: PARADAS[parada] },
    actualizadoEn: new Date().toISOString(),
    fuente: 'tussam-tiempo-real',
  };
  let r;
  try {
    r = await llamarTussam(parada);
  } catch (e) {
    return { ...base, estado: 'no-disponible', motivo: 'TUSSAM no contesta' };
  }
  if (r.status === 429) {
    return { ...base, estado: 'no-disponible', motivo: 'Demasiadas peticiones', reintentarEn: r.headers.get('Retry-After') };
  }
  if (!r.ok) return { ...base, estado: 'no-disponible', motivo: 'HTTP ' + r.status };

  let cuerpo;
  try {
    cuerpo = JSON.parse(await r.text());
  } catch {
    // Por ejemplo, una página HTML de bloqueo con estado 200: no es «no hay buses»
    return { ...base, estado: 'no-disponible', motivo: 'Respuesta que no es JSON' };
  }

  let res = cuerpo && cuerpo.result;
  if (Array.isArray(res)) res = res.length && typeof res[0] === 'object' ? res[0] : null;
  if (!res) return { ...base, estado: 'sin-llegadas', llegadas: [] };

  if (res.descripcion && res.descripcion.texto) base.parada.nombre = res.descripcion.texto;

  const llegadas = [];
  for (const linea of res.lineasCoincidentes || []) {
    for (const est of linea.estimaciones || []) {
      if (typeof est.segundos !== 'number') continue; // sin segundos no se inventa un 0
      llegadas.push({
        linea: String(linea.labelLinea || ''),
        color: linea.color || null,
        destino: (est.destino && est.destino.texto) || '',
        segundos: est.segundos,
        minutos: Math.floor(est.segundos / 60),
        distanciaMetros: typeof est.distancia === 'number' ? est.distancia : null,
      });
    }
  }
  llegadas.sort((a, b) => a.segundos - b.segundos);
  return { ...base, estado: llegadas.length ? 'ok' : 'sin-llegadas', llegadas };
}

async function diagnostico(parada, cors) {
  try {
    const r = await llamarTussam(parada);
    const cuerpo = await r.text();
    return texto(
      'HTTP ' + r.status + ' · ' + (r.headers.get('content-type') || '?') + '\n\n' + cuerpo.slice(0, 600),
      200,
      cors,
    );
  } catch (e) {
    return texto('Sin respuesta de TUSSAM: ' + e.message, 200, cors);
  }
}

function json(datos, status, cors) {
  return new Response(JSON.stringify(datos, null, 2), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function texto(t, status, cors) {
  return new Response(t, { status, headers: { ...cors, 'Content-Type': 'text/plain; charset=utf-8' } });
}
