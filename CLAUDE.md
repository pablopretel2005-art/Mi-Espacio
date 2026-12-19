# Instrucciones para Claude en este repo

- Antes de cambiar nada, lee `README.md` (cómo está montada la web) y `CAMBIOS.md` (qué se ha hecho y qué falta).
- Cada vez que cambies algo del repo, añade una entrada arriba del todo en `CAMBIOS.md` en el mismo commit: fecha, qué se ha hecho, archivos tocados y qué queda pendiente.
- Pablo quiere ver una vista previa de cualquier cambio en la app (`index.html`) y dar su OK antes de subirlo.
- `index.html`: antes de subirlo, cambia `APP_VER`.
- `Codigo.gs` no se publica desde aquí: Pablo lo pega en Apps Script (ver README).
- `worker/`: intermediario de TUSSAM en Cloudflare Workers.
