# Mi espacio · estado del proyecto

Léeme primero si sigues el proyecto en un chat nuevo.

## Qué es
Web privada de Pablo (GitHub Pages). Los datos están en su hoja de Google y pasan por `Codigo.gs`. El rediseño usa el mismo motor y los mismos datos.

- `index.html`: la app de siempre y el motor. **No se toca** hasta que Pablo dé el visto bueno final.
- `build/v3.css` y `build/v3.js`: toda la versión nueva.
- `build/build.py`: junta motor y versión nueva en `nuevo/index.html`. `python3 build/build.py`
- Prueba con datos inventados: `python3 build/build.py /ruta/index.html --prueba` (usa `build/demo.js`). Nunca subir esa copia.
- `build/archivos.js`: los PDF de las asignaturas (`build.py` lo mete dentro de `v3.js`).
- `lector/`: lector de PDF con pdf.js 6.5.438. `lector/index.html` es una muestra suelta para probarlo. Se carga al usarlo y su dirección lleva una marca (`?v=`) que pone `build.py`.
- `nuevo/index.html`: resultado publicado en https://pablopretel2005-art.github.io/Mi-Espacio/nuevo/ . No editar a mano.
- `img/` y `fuentes/`: imágenes comprimidas (webp) e Inter.
- La versión se ve al final de Ajustes (hora UTC).

## Diseño
Versión 3 «Carpetas de cristal»: Inter, telas de fondo, tarjetas translúcidas, iconos en 8 colores. Móvil: borde negro redondeado solo arriba (también en claro) y barra flotante abajo. Hay diseño de ordenador aparte.

## Secciones
- Barra: Inicio, Buscar, Crear (+), Hoy, Ajustes.
- Hoy: clases, calendario, exámenes y recordatorios de 7 días, y «Más adelante».
- Universidad: las asignaturas no se guardan como tales; salen del título de las clases y del campo `subj` de notas, carpetas (`t:'sub'`) y profesores. Los exámenes vienen de Google Calendar y se emparejan por el nombre (`subjMatch`).
- Archivos de una asignatura: el PDF va a la carpeta «Mi espacio» del Drive de Pablo (permiso `drive.file`, a trozos de 4 MB) y en la hoja queda un enlace normal (`t:'link'`, `src:'pdf:<id>:<bytes>'`), para que la versión antigua lo entienda. Abrir un PDF no lo guarda: se guarda solo con el botón «Guardar». Al abrir uno guardado queda copia en el aparato (IndexedDB, 300 MB como mucho).
- Ruleta de los días (`ruleta()`): el cristal con una luz amarilla dentro, dibujada con CSS. Crece según se acerca la fecha: un punto a 60 días o más, el anillo entero el mismo día. Solo lleva el número; la asignatura y la fecha van al lado.
- Pantalla que aún usa el diseño antiguo dentro del marco: el editor de notas. Los formularios (gasto, título de Por ver, personas…) son los del motor con los colores nuevos.
- Finanzas: las gráficas las calcula el motor (`monthsChart`, `daysChart`); `grafica()` solo cambia el marco y los colores. «Te quedan» descuenta lo pendiente de cobrar este mes.
- Reordenar (`ordenar()`): se arrastra por el asa. Vale para listas, hábitos, textos, Dirigir y las secciones del Inicio («Ordenar el Inicio» › «Ordenar tus secciones»). Los recordatorios con hora van siempre por hora.
- «Atrás» vuelve siempre a la pantalla de la que se venía (`stack`), también en el ordenador. El gesto de deslizar desde el borde en las pantallas nuevas es de `v3.js` (`sw`, `swFin`) y corta el del motor, que las dejaba bloqueadas.
- Por ver y Gastos compartidos solo se ven si ya existe una sección de ese tipo: «Nueva sección» todavía no ofrece crearlas (tampoco Dirigir ni Universidad).

## Pendiente
- Archivos: Pablo tiene que actualizar el servidor en su hoja (README, «Guardar los PDF en Google Drive») y probarlo en su iPhone.
- Confirmar con Pablo que ya no sale la franja negra de abajo en el iPhone.
- Decidir si teoría y problemas de una asignatura se juntan.
- Micrófono (dictado): falla.
- Flecha de Dirigir: Pablo hará la imagen con Gemini; recortar, 8 colores y comprimir.
- Al terminar: pasar `/nuevo/` a la dirección principal y borrar la versión anterior.
