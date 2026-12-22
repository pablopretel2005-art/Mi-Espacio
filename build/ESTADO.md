# Mi espacio · estado del proyecto

Léeme primero si sigues el proyecto en un chat nuevo.

## Qué es
Web privada de Pablo (GitHub Pages). Los datos están en su hoja de Google y pasan por `Codigo.gs`. El rediseño usa el mismo motor y los mismos datos.

- `index.html`: la app de siempre y el motor. **No se toca** hasta que Pablo dé el visto bueno final.
- `build/v3.css` y `build/v3.js`: toda la versión nueva.
- `build/build.py`: junta motor y versión nueva en `nuevo/index.html`. `python3 build/build.py`
- Prueba con datos inventados: `python3 build/build.py /ruta/index.html --prueba` (usa `build/demo.js`). Nunca subir esa copia.
- `nuevo/index.html`: resultado publicado en https://pablopretel2005-art.github.io/Mi-Espacio/nuevo/ . No editar a mano.
- `img/` y `fuentes/`: imágenes comprimidas (webp) e Inter.
- La versión se ve al final de Ajustes (hora UTC).

## Diseño
Versión 3 «Carpetas de cristal»: Inter, telas de fondo, tarjetas translúcidas, iconos en 8 colores. Móvil: borde negro redondeado solo arriba (también en claro) y barra flotante abajo. Hay diseño de ordenador aparte. En ordenador el marco negro mide 12 px (`--qm`), igual que el hueco interior; como app instalada, arriba no se añade nada porque la barra de título ya hace de marco (`--qmt`).

## Secciones
- Barra: Inicio, Buscar, Crear (+), Hoy, Ajustes.
- Hoy: clases, calendario, exámenes y recordatorios de 7 días, y «Más adelante».
- Universidad: las asignaturas no se guardan como tales; salen del título de las clases y del campo `subj` de notas, carpetas (`t:'sub'`) y profesores. Los exámenes vienen de Google Calendar y se emparejan por el nombre (`subjMatch`).
- Ruleta de los días (`ruleta()`): el cristal con una luz amarilla dentro, dibujada con CSS. Crece según se acerca la fecha: un punto a 60 días o más, el anillo entero el mismo día. Solo lleva el número; la asignatura y la fecha van al lado.
- Calendario del Inicio (widget `semana`): cuatro formas que se eligen en Ajustes o en «Ordenar el Inicio» (`calElige()`), guardadas en cada aparato (`miespacio.calendario.v1`). «De siempre» es el de antes; Cápsula, Tubos y Abanico salen de `calCristal()` y enseñan también las clases. Al cambiar de día no se redibuja la pantalla: `calPasa()` retoca lo que hay para que se anime. La luz mide cuántas cosas hay (3 o más, llena).
- Lista de notas (móvil): carpetas bajas (`.qfn`), notas agrupadas por fecha a partir de 4 (`porFecha`) y botón de nota nueva arriba (`.qrb-n`).
- Editor de notas: es el del motor (`Editor`) con cabecera propia: «atrás», micrófono y ··· (`pintaNota`). En el ordenador, a partir de 1100 px, las notas del mismo sitio salen al lado (`#nLista`).
- Dictado: `v3.js` sustituye `Voice` (`toggle`, `start`, `stop`) y abre un panel (`.qdict`) con la voz en líneas finas, la burbuja de cristal con luz ámbar detrás (pausa y seguir) y cápsulas de cristal para «Deshacer» y «Listo»; en la hoja de Apuntar va dentro de la hoja. En el ordenador la onda mide la voz (`getUserMedia`) y el dictado se reenciende solo hasta 30 s de silencio; en iPhone y Android la onda sigue al texto (abrir el micrófono dos veces rompe el dictado) y en iPhone cada frase acaba en pausa. En iPhone como app de inicio el reconocimiento de Safari puede encenderse y no devolver nada (WebKit 321436): el panel pide usar el micrófono del teclado y, tras dos fallos, va directo a él durante una semana. Sin probar en un iPhone real.
- Los formularios (gasto, título de Por ver, personas…) son los del motor con los colores nuevos.
- Finanzas: las gráficas las calcula el motor (`monthsChart`, `daysChart`); `grafica()` solo cambia el marco y los colores. «Te quedan» descuenta lo pendiente de cobrar este mes.
- Reordenar (`ordenar()`): se arrastra por el asa. Vale para listas, hábitos, textos, Dirigir y las secciones del Inicio («Ordenar el Inicio» › «Ordenar tus secciones»). Los recordatorios con hora van siempre por hora.
- «Atrás» vuelve siempre a la pantalla de la que se venía (`stack`), también en el ordenador. El gesto de deslizar desde el borde en las pantallas nuevas es de `v3.js` (`sw`, `swFin`) y corta el del motor, que las dejaba bloqueadas.
- Por ver y Gastos compartidos solo se ven si ya existe una sección de ese tipo: «Nueva sección» todavía no ofrece crearlas (tampoco Dirigir ni Universidad).

## Pendiente
- Confirmar con Pablo que ya no sale la franja negra de abajo en el iPhone.
- Decidir si teoría y problemas de una asignatura se juntan.
- Que Pablo pruebe el dictado en su iPhone.
- Flecha de Dirigir: Pablo hará la imagen con Gemini; recortar, 8 colores y comprimir.
- Al terminar: pasar `/nuevo/` a la dirección principal y borrar la versión anterior.
