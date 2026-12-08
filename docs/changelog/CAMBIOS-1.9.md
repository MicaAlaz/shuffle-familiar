# Matiné 1.9.0

## Cine por país
- La consulta inicial sigue usando el país de origen informado por TMDB. Cada candidato se valida también con `production_countries` en la ficha. Producción nacional significa que el país elegido es el único informado; coproducción significa que figura junto con al menos otro país. Los registros sin verificación no se sortean. Los sorteos ponderan páginas populares sin eliminar otras páginas.
- El total de TMDB es el número de candidatos antes de verificar; no es un censo de producciones nacionales. El avance es una estimación que cruza dos proveedores con criterios diferentes. El historial visual se agrupa por el país registrado en Trakt (puede omitir coproducciones). Se cargan 12 títulos por vez y se amplían los pósteres cuando es posible.
- La verificación agrega consultas al proveedor, reutiliza su caché y respeta el límite de concurrencia existente. Las páginas pueden quedar vacías y los errores parciales se excluyen de las recomendaciones.

## Descubrimiento y experiencia
- Tarjeta de resultado compartida entre país y temporada. Un botón de sorteo por sección y botón de ficha; la ficha de temporada conserva su acción de volver a sortear.
- Fondos estacionales con motivos gráficos CSS y paletas propias, sin imágenes de terceros añadidas.
- Colecciones más compactas, acción de continuar sagas y expansión de búsqueda cuando se agotan las sugerencias disponibles. El recorrido secuencial avanza por fecha de estreno y omite títulos no elegibles; no vuelve al principio. El modo aleatorio continúa siendo independiente.
- Las barras de progreso analizan una imagen reducida a 32×32 mediante Canvas, ignoran colores casi neutros y guardan hasta 200 resultados en memoria. Si CORS, la imagen o Canvas fallan, se conserva el color temático. No se añade proxy de imágenes ni almacenamiento de la paleta en servidor.
- Los dos modales comparten dimensiones y reglas responsivas en CSS; conservan su lógica específica y los diálogos nativos. Se añaden skeletons en cargas de colecciones y fichas, transiciones suaves y respeto por `prefers-reduced-motion`.
- Las tarjetas comunes muestran estado de historial cuando está disponible. El sorteo principal, país, temporada y modal de colección recuerdan resultados durante su sesión; el principal permite reiniciar cuando se agota. La navegación conserva filtros en la misma página; no se añade persistencia de todos los filtros al recargar.

## Arquitectura
`public/js/ui/components.js` contiene los helpers comunes de tarjetas, paleta y skeleton. La lógica de avance vive en `public/js/domain/logic.js`; la validación del catálogo en `src/application/catalogue-service.mjs`. No se añade framework ni nueva dependencia. La extracción de todos los modales y la división completa de `app.js` en módulos independientes siguen siendo mejoras posteriores.

## Pruebas
70 pruebas de Node, incluyendo verificación simulada de producciones uruguayas y avance secuencial. Demo estática regenerada; prueba de navegación y sorteo en Chromium con red bloqueada. Pendiente validar TMDB, Trakt, Render y Neon con credenciales reales, el CORS de portadas reales y el aspecto en dispositivos físicos. No se requiere migración ni variables de entorno nuevas.
