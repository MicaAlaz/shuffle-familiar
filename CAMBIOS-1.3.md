# Random Media 1.3

## Actualizar
Reemplazar el contenido del repositorio por el ZIP, incluyendo `public/presentation.js`, `public/seasonal.js`, `server.mjs` y `package.json`. Deploy en Render. Comprobar `https://random-media.onrender.com/api/status` → versión `1.3.0`. No hay variables nuevas ni migración de PostgreSQL.

## Cambios
- Tinto por defecto para nuevas preferencias; no se pisa el tema elegido por usuarios existentes.
- Orgullo argentino inicia en Argentina al cargar una cuenta o página. Cambiar país no modifica el país inicial, pero conserva la meta. Las banderas reales se usan como textura de fondo (FlagCDN); los países más frecuentes tienen además paletas locales. Si el CDN no responde queda el emoji de bandera y la paleta de respaldo.
- Temporadas: Navidad, Halloween, San Valentín, verano, otoño, invierno y primavera. Catálogo dinámico por keywords TMDB, paginado; el sorteo usa las páginas cargadas y amplía hasta tres si no hay candidatos compatibles. No representa un catálogo exhaustivo ni una distribución uniforme de todos los títulos. Los datos demo no son resultados reales.
- Actividad agrupada en portada: estadísticas, agenda, bingo y resumen anual. Carga al abrir; accesos desde Mi espacio. Agenda agrupada por fecha, con pósteres cargados al entrar al viewport en tandas de hasta ocho.
- Tarjetas de listas con mayor ancho, botón de más colecciones, reducción de mensajes informativos redundantes.

## Código y rendimiento
`public/presentation.js`: visualizaciones, tarjetas, colores de país y carga diferida de arte de agenda.
`public/seasonal.js`: catálogo temático, navegación, validaciones y sorteo.
`public/app.js`: orquestación y funcionalidades existentes.
`public/logic.js`: reglas de selección independientes del DOM.
`server.mjs`: nuevas rutas de temporada y arte de agenda, reutilizan caché y cola TMDB.
Se reformatearon JS/MJS/CSS y HTML mediante analizadores de sintaxis; los tests de extracción de funciones ajustaron los marcadores de espacios, sin cambiar sus aserciones. Es una refactorización incremental: todavía existen reglas CSS heredadas y partes del controlador principal que conviene modularizar posteriormente.

## Validación
61 pruebas automatizadas, y Chromium 320/390/1440 con datos de ejemplo. No se validaron las APIs reales, la descarga de banderas/pósteres ni PostgreSQL en este entorno.
