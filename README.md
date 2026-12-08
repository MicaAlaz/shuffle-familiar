# Matiné 1.6.0

Marca visible Matiné. Dominio random-media.onrender.com, variables, almacenamiento y tablas existentes sin cambios. Incluye el destello SVG, Club simplificado y selector de país junto al título.

# Shuffle 1.5

Consultar [CAMBIOS-1.5.md](CAMBIOS-1.5.md) para el rediseño y la nueva estimación del catálogo nacional.

# Shuffle 1.4 — Nos vamos al cine

La marca visible vuelve a Shuffle; la URL, el nombre de servicio Render, las claves de almacenamiento y las tablas PostgreSQL se conservan. No se requiere migración de datos ni nuevas credenciales.

- Portada: cartelera regional de TMDB (En cines / Próximamente) con paginación, carga diferida y ficha completa. Las funciones, entradas y horarios se consultan en los sitios oficiales enlazados; no se garantizan sesiones vigentes en cada cine.
- Banderas SVG: Argentina local; otros países de Flagcdn.com, con código ISO de respaldo. Se conserva el diseño nacional y las tres estrellas.
- Tipografía DM Sans vía Google Fonts, con fuente de sistema de respaldo. No se empaquetan fuentes.
- Se agrega `public/cinema.js`. Subir todos los archivos actualizados, desplegar el commit y comprobar `/api/status` (1.6.0).
- Las pruebas usan datos simulados. No se verificó la cartelera con el token real de TMDB ni la descarga de DM Sans/las banderas externas.

---

Historial de versiones:

# Random Media 1.3 — Tinto y temporadas

Orgullo argentino ahora está en la portada, con hitos progresivos, catálogo paginado por épocas, historia y filmografías. La meta anterior se conserva como intervalo de hitos; no limita la cantidad de títulos. El catálogo usa el país de origen de TMDB (máximo 500 páginas por consulta; las épocas permiten acotar la búsqueda). El progreso usa los países informados por Trakt y puede omitir coproducciones. No hay cambios de esquema ni variables nuevas.

Tinto es el tema inicial para cuentas nuevas; se conservan los temas existentes y se puede elegir Tinto o Violeta en Mi espacio → Apariencia. Orgullo argentino siempre inicia en Argentina. Las temporadas de cine y la actividad personal están en la portada. No requiere variables nuevas. Se eliminó el aviso redundante «Idea aplicada»; el selector muestra la elección y las notas solo explican limitaciones relevantes. Subí el contenido del ZIP a la raíz del repositorio y desplegá en Render. Verificá `/api/status` (1.6.0).

# Random Media 1.0.0

Ver [ACTUALIZAR.md](ACTUALIZAR.md) para la instalación y las novedades.

> **Shuffle 9.3:** ver [NUEVO-9.md](NUEVO-9.md) para los cambios, PostgreSQL opcional y límites vigentes. Esta guía conserva instrucciones de versiones anteriores.

# Shuffle Familiar 8.0 (1.0.0)

Aplicación familiar Node.js sin dependencias npm, con Trakt OAuth PKCE y TMDB. No reproduce contenido.

## Ejecutar
Node 20+ (22 recomendado). Configurar `TRAKT_CLIENT_ID`, `TMDB_READ_TOKEN` y opcionalmente `FAMILY_ACCESS_CODE`; `npm start`. Abrir http://localhost:3000. Redirect local: `http://localhost:3000/auth/callback`. No publicar credenciales.

## Cambios en 7.0
- Resultado y configuración alineados con altura fija de 490 px en escritorio. Texto y filtros con desplazamiento interno; en pantalla de hasta 760 px, filtros plegables debajo del resultado y altura fija móvil de 430 px (440 px en pantallas de hasta 360 px).
- Explorar consulta nuevas páginas por década/orden en cada sorteo, con tipo, año, género y puntuación. No se limita a las primeras 100 películas/series. No descarga toda la base ni garantiza una distribución uniforme global. TMDB admite hasta 500 páginas por consulta; se muestrean décadas y páginas aleatorias con hasta tres tandas por sorteo. Tendencias, mejor valoradas y estrenos conservan sus selecciones acotadas.
- No repetir contenido visto usa el historial de Trakt (películas vistas y series empezadas). Si la sincronización falla y el filtro sigue activado, se bloquea el sorteo normal hasta reintentar o desactivarlo conscientemente. No se garantiza excluir títulos sin IDs cruzados. Retomar sigue usando las series empezadas.
- Sagas, directores, resultados de búsqueda y plataformas se abren debajo de su sección, sin modal. Sagas/directores conservan exploración dinámica por género y páginas, y The Haunting conserva curación editorial. Premios 2026 siguen curados manualmente.
- Plataformas en AR por directorio TMDB/JustWatch: modo general paginado y sorteo por muestras del proveedor; modo personal (por defecto al conectar) comprueba disponibilidad de la watchlist y listas marcadas, en tandas de 16 títulos. No incluye títulos sin ID TMDB o consultas fallidas; avisa cuántos no se verificaron. No verifica suscripciones ni disponibilidad efectiva en la cuenta de streaming. Modalidades suscripción, gratis y anuncios.
- Conserva corrección de 204 en listas personales y likes; respuestas vacías inesperadas siguen siendo errores.
- Sesiones en memoria por cookie; perfiles de navegador separados para distintas personas. Cerrar Shuffle no cierra Trakt.

## Pruebas y publicación
`npm test`; ver ACTUALIZAR.md y PUBLICAR.md. Los datos demo son ejemplos, no consultan las cuentas reales. Las pruebas de integración usan APIs simuladas. Las APIs reales y disponibilidad efectiva deben verificarse después del deploy.

Datos: Trakt, TMDB; disponibilidad: JustWatch. No avalada ni certificada por Trakt ni TMDB.

### Sorteo contextual (7.2)
Cada colección mantiene su propia selección y filtro de vistos. El botón Siguiente pendiente utiliza orden de estreno y requiere historial; Otro título evita repetir inmediatamente la elección. Las plataformas generales consultan una muestra adicional cuando es posible.

## Novedades 7.2
Explorar toma hasta tres páginas por tipo (máximo teórico 120 antes de filtros, deduplicación y páginas incompletas), con fechas y páginas variables. No es un muestreo uniforme del catálogo. El contador lúdico no es un total; el detalle En el bombo mantiene el número real. Descubrir colección usa hasta 16 películas vistas elegidas como semillas y una muestra pública, consulta sagas TMDB y distingue nuevas, pendientes y completadas según los IDs disponibles. Sin historial verificado permite sugerencias generales, sin atribuir progreso. Las recomendaciones son acotadas, no exhaustivas.

## Novedades 8.0
- Plataformas personales: revisión progresiva de guardados en tandas de 8; se muestra cada coincidencia sin esperar a terminar. Se consulta la ficha TMDB con disponibilidad AR e imágenes en una sola solicitud por título. Caché de una hora (máximo 1800 fichas) y reutilización de solicitudes simultáneas. Pausa, continuación y reintento de tandas fallidas. Los títulos sin ID TMDB no pueden verificarse.
- Plataformas generales: páginas de películas y series independientes; conservar resultados ya cargados, permitir reintentos parciales y no solicitar páginas inexistentes. El total informado por TMDB puede incluir títulos excluidos por fecha; la disponibilidad es orientativa.
- Ideas de descubrimiento: joyitas, clásicos, nostalgia, estados de ánimo (aproximados por género), películas de hasta 90 minutos, pendientes con fecha de guardado conocida de hace 180 días y recomendaciones de Trakt. El filtro de duración de Explorar se aplica en TMDB a películas; no garantiza duración de episodios de series.
- Mi espacio: servicios seleccionados, filtro de plataformas en Explorar, ficha completa opcional, preferencias e historial de los últimos 50 sorteos en almacenamiento local del navegador, separados por usuario Trakt; no se sincronizan entre dispositivos. PWA instalable en navegadores compatibles, requiere internet.
- Acciones en resultados: servicios disponibles según TMDB/JustWatch, tráiler si está informado y agregado a watchlist con confirmación de Trakt. Plan de maratón por cantidad de títulos por día.
- Juntas (experimental): salas privadas de dos cuentas, código temporal, copia de los IDs de historial al ingresar, vencimiento de 30 minutos. No muestra el historial de la otra persona. Cada participante puede solicitar un sorteo cruzado; no hay transmisión en vivo del resultado. Se pierde al reiniciar Render. Los IDs ausentes impiden verificar todos los vistos.
- No incluye estadísticas personales ni base de datos persistente en servidor. Las imágenes dependen de la disponibilidad del CDN externo.

## Filtros 9.0 y alcance
Consultar ACTUALIZAR.md para las nuevas reglas de duración, países y pruebas. Las preferencias siguen guardándose localmente; PostgreSQL no está integrado todavía.


## 9.0 · After Hours
- Tema inicial After Hours, alternable con Violeta y Cinema Noir en Mi espacio.
- Logos reales del directorio TMDB; si faltan se muestra inicial y nombre. Búsqueda y filtro de servicios seleccionados.
- Duración máxima de hasta 600 minutos (solo películas). Tráiler y guardado antes de la sinopsis.
- Exportación/importación JSON de preferencias locales, sin credenciales. No sincroniza dispositivos automáticamente.
- Máximo 8 consultas TMDB simultáneas en todo el servidor y cola acotada; las sesiones siguen separadas en memoria, no hay prueba de carga real ni persistencia de sesiones.
