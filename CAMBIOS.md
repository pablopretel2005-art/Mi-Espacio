# Historial de cambios de Mi espacio

Aquí se apunta cada cambio que se hace en el repo, el más reciente arriba, para que cualquier conversación nueva sepa qué hay hecho y qué falta.

Cómo apuntar un cambio: fecha, qué se ha hecho, en qué archivos y qué queda pendiente.

---

## 2026-12-19 · Prueba del Worker: TUSSAM lo bloquea

- Pablo conectó el Worker en Cloudflare: `https://mi-espacio-tussam.typicalspanish.workers.dev` (repo Mi-Espacio, carpeta raíz `/worker`, despliegue automático desde `main`).
- `/?parada=2&crudo=1` devuelve **HTTP 403 · text/html**: es la página «Attention Required! | Cloudflare» de TUSSAM. Bloquean las peticiones que salen de Cloudflare Workers.
- No se intenta saltar el bloqueo (ni disfrazarse de navegador ni cambiar de IP).
- Opciones que quedan: probar el Apps Script (sale desde servidores de Google), un atajo de la app Atajos que pida los tiempos desde el propio iPhone, pedir acceso oficial a TUSSAM, o el horario GTFS del NAP etiquetado como «horario previsto».

## 2026-12-19 · Intermediario de tiempos de TUSSAM (Worker de Cloudflare)

**Qué se ha hecho**

- Nueva carpeta `worker/` con un Cloudflare Worker (`worker/src/index.js` y `worker/wrangler.jsonc`). La web no se ha tocado.
- Hace de intermediario: la web le pide los tiempos de una parada y él se los pide a TUSSAM (`reddelineas.tussam.es/API/infotus-ui/tiempos/{parada}`, el servicio interno de la web de Red de Líneas).
- Solo acepta tres paradas: **1116** Palmas Altas (CJ1), **1112** Reina Mercedes (CJ1) y **2** Puerta Carmona (línea 1).
- Caché de 45 segundos por parada, tiempo máximo de espera de 7 segundos y se identifica con un User-Agent propio (`MiEspacio-Pablo/1.0`), sin hacerse pasar por un navegador.
- Solo responde a la web `https://pablopretel2005-art.github.io` (CORS).
- Direcciones:
  - `/?parada=2`: JSON pequeño con `estado` (`ok`, `sin-llegadas`, `no-disponible`) y `llegadas` (línea, destino, segundos, minutos, metros).
  - `/?parada=2&crudo=1`: diagnóstico con el estado HTTP y el principio de lo que devuelve TUSSAM.
- Inspirado en los proyectos abiertos API-TUSSAM y Better-Tussam (solo las ideas, no su código).

**Pendiente**

1. Pablo conecta el Worker en Cloudflare (Workers y Pages → Crear → Importar un repositorio → `Mi-Espacio`, carpeta raíz `worker`).
2. Abrir `…workers.dev/?parada=2&crudo=1`: si da **HTTP 200 con JSON**, TUSSAM deja pasar al Worker; si da **403**, lo bloquea. En ese caso no se intenta saltar el bloqueo: se pide una vía oficial o se usa el horario GTFS etiquetado como «horario previsto».
3. Si funciona: añadir a `index.html` la tarjeta de autobús (elige parada por ubicación, refresca cada 30 s). Antes, vista previa para que Pablo dé el OK.
4. Añadir más adelante otras paradas (Triana, Bermejales…) cuando Pablo diga cuáles.
5. Idea guardada: atajo de la app Atajos del iPhone que pida los tiempos desde el propio móvil.
