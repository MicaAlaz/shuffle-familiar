# Shuffle — ¿Qué vemos hoy?

Aplicación web personal, Node.js 20+, HTML/CSS/JS sin dependencias. Versión 4.0: sorteo primero, catálogo público, colecciones dinámicas y navegación móvil. Incluye configuración para alojamiento familiar con HTTPS.

## Novedades de 4.0

- El sorteo aparece antes de las listas y colecciones. En móvil hay navegación inferior, carruseles táctiles y filtros plegables.
- Explorar, Tendencias y Mejor valoradas: consulta TMDB, hasta 5 páginas (100 películas y 100 series por modo). El modo mejor valoradas exige al menos 300 votos. La selección es uniforme dentro de la muestra, no sobre todo TMDB. Año de estreno disponible en Explorar y Mejor valoradas; Tendencias usa la semana actual. No requiere sesión Trakt. Si está conectada, se excluyen vistos por ID Trakt/TMDB cuando hay correspondencia; no se exige que estén guardados. Los guardados también pueden aparecer en el catálogo público.
- Los favoritos de sagas y directores mantienen una portada seleccionada; al abrir se consulta la colección TMDB del título inicial o la filmografía del director. The Haunting es una antología editorial fija, con fichas actualizadas. Se añaden sugerencias dinámicas a partir de películas y personas populares en TMDB; también hay búsqueda. Plataformas destacadas: lista de marcas fija, catálogo consultado en TMDB/JustWatch para Argentina, hasta 20 películas y 20 series por plataforma. No se simula disponibilidad.
- Premios Oscar/Emmy conservan la edición 2026 y el archivo `awards.json` de actualización manual. Películas del año cambia automáticamente (hasta 100 populares en TMDB si está configurado). Pósteres de TMDB para catálogo y fallback en detalles Trakt. El filtro de duración se deshabilita en catálogos TMDB porque los listados no traen duración fiable para todos los títulos; el detalle de la película sorteada puede mostrarla.
- Incluye el parche OAuth 3.0.1: User-Agent explícito, registro seguro `[trakt-oauth]` y protección contra clics repetidos. No garantiza resolver un HTTP 403 de Trakt/Cloudflare.
- Sin sesión Trakt, se informa que pueden aparecer títulos ya vistos. Si la sincronización conectada falla, se bloquea el sorteo para evitar falsos resultados. Las respuestas de TMDB se almacenan en caché hasta una hora. Las sesiones y preferencias siguen sin persistencia tras reiniciar el servidor.

## Actualizar un despliegue existente

Seguí `ACTUALIZAR.md`. No hace falta crear otra aplicación Trakt, TMDB, servicio Render o repositorio.

## Probar y conectar

Abrí `demo.html` en el navegador para probar sin cuenta (datos y puntuaciones de ejemplo, no reales). También podés ejecutar `npm start` sin configuración y abrir http://localhost:3000.

1. Entrá a https://developer.trakt.tv/apps y creá una aplicación **Development**. Trakt requiere vincular una cuenta GitHub verificada; ver https://developer.trakt.tv/docs/create-an-app. No hace falta solicitar Production para uso personal.
2. Configurá redirect URI `http://localhost:3000/auth/callback` (exacto). Localhost es permitido para pruebas Development; producción requiere HTTPS.
3. Copiá el Client ID. No hace falta Client Secret ni compartir contraseña.
4. Abrí una terminal en esta carpeta y ejecutá:

Windows PowerShell:
```powershell
$env:TRAKT_CLIENT_ID = "TU_CLIENT_ID"
npm start
```
macOS/Linux:
```bash
TRAKT_CLIENT_ID="TU_CLIENT_ID" npm start
```
5. Abrí http://localhost:3000 (usar localhost, no 127.0.0.1) y pulsá **Conectar Trakt**. Autorizá en el sitio oficial. Con Client ID también podés importar listas públicas sin iniciar sesión, pero no excluir tu historial.

## Uso y límites

- Watchlist, listas propias, listas guardadas con Me gusta (si el endpoint está disponible) y/o listas importadas. Elegí varias a la vez.
- URLs admitidas: `https://app.trakt.tv/users/USUARIO/lists/LISTA`, `https://trakt.tv/users/USUARIO/lists/LISTA`, `https://app.trakt.tv/lists/ID_NUMERICO`, y `/users/USUARIO/watchlist` si es accesible. No todos los formatos especiales o smart lists.
- Por defecto se excluyen películas vistas y series con al menos un episodio visto, según el historial de Trakt. Solo se sortean objetos película y serie; no se convierten episodios o temporadas a series.
- Los títulos repetidos entre listas tienen una sola participación. Duración máxima aplica solo a películas (excluye series cuando está activa); filtros dependen de metadata disponible. Puntuación proviene de Trakt o TMDB según la fuente. Sinopsis puede estar en inglés.
- Sorprendeme sortea uniformemente; Otro título evita repetir el resultado inmediato si hay alternativas. Descartar elimina el título de esta sesión y vuelve a sortear si hay candidatos.
- Actualizar recarga el historial y fuentes de cuenta; los descartes se reinician. Las listas importadas se conservan durante la sesión de página, no al recargar el navegador.
- Imágenes de resultados cuando Trakt las devuelve, con caché local. No se enlazan directamente al CDN.

## Arquitectura y privacidad

`server.mjs`: OAuth PKCE S256 con state/verificador de un uso, sesiones HttpOnly/SameSite, tokens solo en memoria, refresh, caché y paginación. `public/logic.js`: filtros y sorteo, aislados para pruebas. `public/app.js`: interfaz y API. `public/index.html` y `style.css`: diseño responsive. `demo.html`: demo autónoma.

No hay base de datos, analítica ni escrituras en tus listas/historial. Desconectar borra tokens de la sesión local; para revocar permisos en Trakt, hacerlo en la configuración de apps conectadas. Reiniciar servidor elimina sesiones. Si falla sincronizar historial, se bloquea el sorteo conectado para evitar títulos vistos accidentalmente.

## Verificación

`npm test` ejecuta diez pruebas de deduplicación, filtros, exclusiones y selección, incluidas identidades TMDB/Trakt. Se verificaron en Chromium interacciones del demo a 320, 390 y 1440 px; y las rutas nuevas del servidor con respuestas TMDB simuladas. No se probó el acceso externo real ni el despliegue. La conexión real requiere Client ID y autorización: no se ha validado contra una cuenta real en esta entrega. La API externa puede cambiar/requerir permisos adicionales. Para uso familiar en un solo servidor, seguir la guía PUBLICAR.md. Para una app abierta a muchos usuarios se necesita revisión adicional, límites por usuario, persistencia segura de sesiones y observabilidad.

Referencias: https://developer.trakt.tv/docs/authentication-oauth · https://developer.trakt.tv/docs/pkce · https://developer.trakt.tv/docs/pagination · https://developer.trakt.tv/docs/images · https://developer.trakt.tv/docs/api-use-policy

Shuffle uses Trakt but is not endorsed or certified by Trakt.

## Versión 2 — Colecciones y pósteres

- **Mis listas:** conserva el sorteo original. **Retomá una serie:** usa el historial de series con `extended=progress`, cuenta episodios regulares únicos (después de un reset si corresponde) y filtra series empezadas con episodios emitidos pendientes. Inactividad configurable de 0, 30, 60, 90 o 180 días (60 por defecto). Al sortear consulta el progreso individual para obtener el próximo episodio; si está al día se retira del bombo. Si el servicio no devuelve el próximo episodio, no lo inventa. Género y puntuación no se aplican a esta sección porque el historial resumido no garantiza esos datos. No identifica de forma específica las series marcadas manualmente como abandonadas: usa inactividad y progreso.
- **Películas del año:** consulta hasta cinco páginas de 100 títulos populares del año del sistema y conserva solo los ya estrenados según fecha de Trakt. No es un catálogo exhaustivo ni indica disponibilidad en Argentina.
- **Oscar 2026:** las 10 nominadas a mejor película; **Emmy 2026:** las 21 nominadas a drama, comedia y miniserie. Se identifican las ganadoras de cada categoría. Las listas de premios son datos curados en `awards.json` para las ceremonias de 2026 (actualizar manualmente para futuras ediciones). Los títulos se resuelven contra Trakt por nombre/año; las coincidencias ausentes se informan. Fuentes: https://www.oscars.org/oscars/ceremonies/2026 y https://www.televisionacademy.com/awards/nominees-winners/2026/.
- **Pósteres:** se solicitan con metadata extendida, se muestran en el resultado y en el bombo cuando están disponibles, y se guardan en caché en el servidor (100 imágenes en memoria). Se admiten los dominios `walter*.trakt.tv` y `media.trakt.tv`. En la demo se usan enlaces externos de ejemplo a TMDB para algunos títulos; requieren Internet y pueden fallar. Se muestra una tarjeta de reemplazo cuando no hay póster. No hace falta una segunda API key para la integración con Trakt. Trakt exige caché y prohíbe hotlinking directo: https://developer.trakt.tv/docs/images.
- Las colecciones son independientes entre sí; dentro de Mis listas se siguen combinando fuentes. El filtro de vistos funciona con cuenta conectada (o datos simulados en demo) y se omite únicamente para retomar series. Las nuevas colecciones públicas también funcionan con Client ID sin iniciar sesión, pero no excluyen tu historial. Los premios pueden requerir varias consultas y están sujetos a límites de Trakt.

## Versión 3 — Exploración y maratones

- Portada y carruseles inspirados en streaming (identidad propia, no copia de Disney+).
- Sagas curadas: Avengers (4 películas estrenadas de la serie principal), El Señor de los Anillos (trilogía), El Hobbit, Harry Potter, Dune (dos películas), The Haunting (antología, orden de estreno no obligatorio). Orden fijo, se mantiene la posición incluso si una película ya se vio; si no hay coincidencia en Trakt se avisa. Botón Siguiente pendiente elige el primer título no visto, no marca nada como visto. Para series empezadas usar Retomá una serie.
- Directores: selección inicial Nolan, Villeneuve, Flanagan, Gerwig. Con token TMDB, búsqueda de otras sagas y filmografías cinematográficas por crédito Director. No incluye episodios dirigidos ni garantiza todas las obras sin fecha.
- Plataformas: Netflix, Disney+, Prime Video, HBO Max, Apple TV y Paramount+. Con TMDB, busca proveedor en Argentina por nombre y carga hasta 20 películas + 20 series populares de suscripción. No es un catálogo exhaustivo; disponibilidad según TMDB/JustWatch. No simula plataformas en demo.
- Los títulos de descubrimiento TMDB usan IDs TMDB para cruzar historial; si faltan IDs en Trakt, el filtro no puede garantizar coincidencia. Su puntuación es de TMDB; datos de duración pueden faltar y entonces se excluyen al filtrar duración. El catálogo de Trakt conserva sus IDs y puntuación. No se escribe ni modifica historial.
- Se necesita TMDB_READ_TOKEN únicamente para búsqueda abierta y disponibilidad, no para las sagas curadas ni las listas originales.
- Sesiones separadas en memoria, cookies Secure con HTTPS, expiración por inactividad y contraseña familiar opcional. Ver PUBLICAR.md. La demo usa historial simulado, no disponibilidad real.
