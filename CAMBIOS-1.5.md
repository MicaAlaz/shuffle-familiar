# Shuffle 1.5 — diseño editorial

- Se elimina el isotipo de entrada de cine del encabezado; se usa el nombre `shuffle.` y un monograma para el icono instalable. Se mantienen los identificadores de aplicación y el dominio.
- `public/editorial.css` contiene la nueva capa de diseño, separada de los estilos heredados. Las siete preferencias de tema siguen utilizando sus identificadores previos. Manrope se carga desde Google Fonts; en caso de fallo se usa la fuente del sistema.
- La pantalla inicial recupera una composición de pósteres. Se revisaron galerías, botones, espaciado, tarjetas de estadísticas y superficies de navegación.
- Orgullo argentino deja de tener metas o hitos. La portada utiliza el total `total_results` del catálogo de TMDB de películas estrenadas, no adultas, filtradas por país de origen. Se compara con la cantidad de películas distintas vistas que Trakt atribuye al país. Es una **estimación**, no la intersección exacta entre dos catálogos: pueden existir películas sin país, coproducciones, diferencias de clasificación o títulos que no estén registrados en ambos servicios. El contador no es un censo de todo el cine argentino.
- Si falta alguno de los datos, no se muestra un número de pendientes ni se considera que el usuario vio cero. El catálogo conserva su paginación por épocas, su sorteo y las secciones de historia y cineastas. Argentina continúa como país inicial.
- Los valores históricos de objetivos se aceptan en las preferencias para no romper la compatibilidad, pero ya no se muestran ni se usan para calcular progreso.

## Actualización
Subir el contenido del proyecto a GitHub, incluidos `public/editorial.css`, `public/icon.svg`, los PNG actualizados, `public/app.js`, `public/logic.js` y `server.mjs`. Desplegar el último commit en Render. La URL continúa siendo https://random-media.onrender.com y `/api/status` debe informar `1.5.0`. No se necesitan nuevas credenciales, migraciones de base ni cambios de variables de entorno.

## Referencias de diseño y datos
- MUBI: https://mubi.com/en/ar — enfoque editorial y descubrimiento de cine.
- Letterboxd: https://letterboxd.com/explore/films/ — protagonismo de las películas y filtros.
- TMDB: https://developer.themoviedb.org/reference/discover-movie — catálogo por origen y total de resultados.
