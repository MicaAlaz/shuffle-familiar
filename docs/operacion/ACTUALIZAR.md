# Actualización a 1.8.0

Reemplazá los archivos versionados del repositorio con el contenido completo del ZIP, eliminando los archivos antiguos que se movieron. Conservá `.git`, las variables de entorno de Render y tu base Neon; no subas `.env`. Ejecutá `npm install`, `npm test` y `npm start`. Desplegá en Render con la configuración existente y verificá `/healthz` y `/api/status` (1.8.0). Probá OAuth, sincronización y Club con tu cuenta. No se requiere migración de base.

## Historial de instrucciones de 1.7 y anteriores

# Matiné 1.7.0

Marca visible Matiné. Dominio random-media.onrender.com, variables, almacenamiento y tablas existentes sin cambios. Incluye el destello SVG, Club simplificado y selector de país junto al título.

# Shuffle 1.5

Consultar [CAMBIOS-1.5.md](CAMBIOS-1.5.md) para el rediseño y la nueva estimación del catálogo nacional.

# Shuffle 1.4 — Nos vamos al cine

La marca visible vuelve a Shuffle; la URL, el nombre de servicio Render, las claves de almacenamiento y las tablas PostgreSQL se conservan. No se requiere migración de datos ni nuevas credenciales.

- Portada: cartelera regional de TMDB (En cines / Próximamente) con paginación, carga diferida y ficha completa. Las funciones, entradas y horarios se consultan en los sitios oficiales enlazados; no se garantizan sesiones vigentes en cada cine.
- Banderas SVG: Argentina local; otros países de Flagcdn.com, con código ISO de respaldo. Se conserva el diseño nacional y las tres estrellas.
- Tipografía DM Sans vía Google Fonts, con fuente de sistema de respaldo. No se empaquetan fuentes.
- Se agrega `public/cinema.js`. Subir todos los archivos actualizados, desplegar el commit y comprobar `/api/status` (1.7.0).
- Las pruebas usan datos simulados. No se verificó la cartelera con el token real de TMDB ni la descarga de DM Sans/las banderas externas.

---

Historial de versiones:

# Random Media 1.3 — Tinto y temporadas

Orgullo argentino ahora está en la portada, con hitos progresivos, catálogo paginado por épocas, historia y filmografías. La meta anterior se conserva como intervalo de hitos; no limita la cantidad de títulos. El catálogo usa el país de origen de TMDB (máximo 500 páginas por consulta; las épocas permiten acotar la búsqueda). El progreso usa los países informados por Trakt y puede omitir coproducciones. No hay cambios de esquema ni variables nuevas.

Tinto es el tema inicial para cuentas nuevas; se conservan los temas existentes y se puede elegir Tinto o Violeta en Mi espacio → Apariencia. Orgullo argentino siempre inicia en Argentina. Las temporadas de cine y la actividad personal están en la portada. No requiere variables nuevas. Se eliminó el aviso redundante «Idea aplicada»; el selector muestra la elección y las notas solo explican limitaciones relevantes. Subí el contenido del ZIP a la raíz del repositorio y desplegá en Render. Verificá `/api/status` (1.7.0).

# Random Media 1.0.0 (antes Shuffle 9.3)

URL pública: https://random-media.onrender.com

## Despliegue
1. Exportá preferencias del dominio anterior antes de cambiarlo. El navegador no comparte almacenamiento entre dominios. Si PostgreSQL ya estaba sincronizado, recuperalas desde la nube.
2. Subí el contenido de este ZIP (incluidos `club.mjs`, `annual.mjs`, `persistent-session.mjs` y `public/`) a la raíz del repositorio conectado a Render. No subas `.env`, credenciales ni node_modules.
3. Conservá `TRAKT_CLIENT_ID`, `TMDB_READ_TOKEN`, `FAMILY_ACCESS_CODE`, `NODE_VERSION=22` y `DATABASE_URL` (si existe). El usuario de acceso familiar sigue siendo `shuffle`.
4. Trakt Developer: agregá `https://random-media.onrender.com/auth/callback` a Redirect URIs; mantené localhost si lo usás. En TMDB actualizá URL de aplicación. En Render, si existe APP_ORIGIN, configurá `https://random-media.onrender.com` sin barra final. Si no existe, se usa RENDER_EXTERNAL_URL. No crees otro servicio si ya existe.
5. Deploy latest commit. Build: `npm install --omit=dev`; Start: `npm start`. Health check `/healthz`.
6. Comprobá `/api/status` con version `1.7.0`. `databaseConfigured` indica presencia, no conexión válida. Confirmá la sincronización desde Mi espacio y creá un club de prueba antes de invitar personas.

## Sesiones persistentes (opcional)
Requiere PostgreSQL y una clave aleatoria de 32 bytes. Generala localmente con Node: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Guardá el resultado de 64 caracteres hexadecimales en Render como `SESSION_ENCRYPTION_KEY`. Nunca lo compartas ni lo publiques. Conservá la clave entre despliegues; cambiarla invalida la lectura de sesiones anteriores. En caso de rotación, eliminá las filas de `random_media_sessions` con un administrador de la base para forzar una autenticación nueva. Las sesiones tienen vencimiento de siete días, se almacenan con AES-256-GCM; el identificador se guarda como hash. Reconectá Trakt una vez tras habilitar. Esta implementación es para una sola instancia de Render; antes de escalar a múltiples instancias se necesita coordinación de renovaciones y revocaciones. No modifica los tokens existentes de TMDB. Con la integración desactivada se conservan las sesiones en memoria como antes.

## Nuevas pantallas
Sortear, Buscar, Explorar, Mi espacio y Club mantienen su estado al alternar. El modo sin sinopsis mantiene título, póster, enlaces y avisos. Spotify abre una búsqueda por título original/año, no identifica una playlist oficial ni reproduce música. No requiere API key de Spotify.

Mi espacio: preferencias de avisos TMDB (solo sorteo principal, sin garantía de cobertura), resumen anual de películas vistas según Trakt y bingo. Los filtros de avisos son opcionales; podés omitir fichas sin información. Los resúmenes cuentan en UTC y las horas son aproximadas sobre duraciones conocidas. Explorar: sorteo de universos mixtos de la selección editorial existente; no es un directorio completo de franquicias.

Club: requiere Trakt y DATABASE_URL. Grupos de hasta 12 miembros, invitación privada, máximo 20 propuestas de películas por semana, voto individual, cierre por el creador (empates aleatorios), puntuaciones y últimas 12 elecciones semanales. La semana comienza lunes UTC. No cruza automáticamente los historiales de todos los integrantes; para eso sigue disponible la sala temporal de dos personas. Los votos individuales no se exponen, solo agregados y el voto propio. Los grupos se consultan al abrir o actualizar; no hay notificaciones ni tiempo real. El creador puede rotar la invitación o eliminar el grupo. Las salas de dos personas siguen en memoria.

## Validación
`npm test` ejecuta pruebas de lógica y casos simulados. Las operaciones reales de Trakt, TMDB, PostgreSQL y Spotify deben verificarse en la instalación. La persistencia cifrada no fue validada con PostgreSQL real. No se modificó el repositorio, Render ni Neon remotamente.

## Novedades visuales finales
Tema Video Club ’90 por defecto para usuarios nuevos, los temas anteriores siguen disponibles desde Mi espacio. Los temas ya guardados no se sobrescriben. Los avisos se presentan como chips (hasta tres), con un acceso a los restantes. Quiero llorar aproxima drama, no una clasificación emocional. Explorar utiliza carruseles visuales y recupera imágenes editoriales desde TMDB cuando están disponibles. Cine nacional muestra banderas y Argentina tiene tres estrellas. Spotify abre una búsqueda, no una playlist confirmada.

## Acceso sin contraseña familiar
Es opcional. El servidor permite entrar sin Basic Auth si FAMILY_ACCESS_CODE no existe o está vacío. Al eliminarla en Render, la parte de catálogo público queda accesible a cualquier visitante, aunque Trakt sigue siendo obligatorio para funciones personales y solo autoriza invitados de la app Development. Para un grupo pequeño recomendamos mantenerla hasta validar el rendimiento; no es un sistema de invitación individual. No compartas los secretos. Si decidís quitarla, borrá la variable en Environment, guardá y desplegá. No cambies las credenciales de APIs.

Pruebas locales: no validamos una base de Neon ni tokens reales. Las salas y los clubes no se han probado con dos personas reales. No hay reproducción de Spotify dentro de la app.
