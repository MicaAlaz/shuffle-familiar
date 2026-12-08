# Inventario técnico preliminar para privacidad, licencias y seguridad
Revisión estática de v25/v26; no certifica permisos, regiones reales, licencias ni seguridad. Fecha: 2026-12-08.

## Integraciones y recursos
| Proveedor/recurso | Uso observado | Ruta / módulo | Pendiente antes de publicar |
|---|---|---|---|
| Trakt | OAuth PKCE, perfil, listas, historial, series, agenda, recomendaciones, añadir watchlist, imágenes | `src/interfaces/http/server.mjs`, `/auth/*`, `/api/sync-part`, `/api/profile`, `/api/insights`, `/api/annual`, `/api/agenda`, `/api/watchlist-add`, `/api/image/*` | Revisar política API, límites, revocación, almacenamiento, logos; probar producción |
| TMDB | catálogo, búsqueda, colecciones, países, directores, estrenos, fichas, avisos derivados de keywords, imágenes, proveedores AR, trailers | `src/infrastructure/tmdb/`, `src/application/catalogue-service.mjs`, `/api/sample`, `/api/national`, `/api/tmdb-detail`, `/api/agenda-art`, `/api/title-search` y otras rutas | Uso no comercial y atribución; obtener logo aprobado, verificar datos/imágenes y caché, confirmar aportes voluntarios |
| JustWatch | disponibilidad vía TMDB, enlace de atribución | `mediaExtras`, `providerDirectory`, footer | Verificar términos de atribución de endpoint y recursos de marca |
| Spotify, YouTube, DoesTheDogDie | enlaces de búsqueda/consulta o tráiler | `appendResultActions`, `appendContentWarnings`, `mediaExtras` | Comprobar reglas de enlaces y marcas; no implica afiliación |
| Cinemark Hoyts, Cinépolis | enlaces oficiales a horarios/entradas; cartelera orientativa basada en TMDB | `public/index.html`, `features/cinema.js`, `/api/cinema` | No afirmar que hay horarios confirmados; verificar términos si se amplía integración |
| Render / Neon | alojamiento y PostgreSQL opcional | `render.yaml`, `src/infrastructure/postgres/database.mjs` | Regiones reales, DPA, logs, respaldo, retención, acceso y transferencias |
| Google Fonts (Manrope), FlagCDN | solicitudes directas del navegador | `index.html`, `presentation.js`, CSS | Revisar licencia exacta de fuentes, banderas y términos; considerar alojar fuentes propias si permitido |
| Pósteres, fondos, logos de streaming | TMDB y proxy de Trakt, incluyendo recursos demo/editoriales | `media-mapper`, `groups.js`, `app.js`, `videoclub.js` | Atribución, origen y licencia por recurso; no incorporar marcas no verificadas |
| Premios y datos editoriales | datos estáticos y enlaces, nombres de premios | `src/data/awards.json`, `public/js/data/groups.js`, `app.js` | Revisar fuente, condiciones y marcas; no sugerir afiliación |
| Iconos propios, CSS y temas | UI y PWA | `public/assets/icons`, `styles/`, `themes.js` | Confirmar titularidad, inventario de assets y dependencias (pg y transitivas) |
| Cafecito | no integrado | — | Confirmación de TMDB y otros proveedores; revisar obligaciones fiscales y condiciones de pagos; enlace sin beneficios solo cuando se autorice |

## Inventario de datos
| Lugar | Datos | Finalidad / conservación observada |
|---|---|---|
| Cookie `shuffle` | identificador aleatorio de sesión | HttpOnly, SameSite=Lax, Secure con HTTPS; siete días para sesiones persistentes |
| Memoria backend | token, OAuth state/verifier, caché por sesión, perfil/datos solicitados, imágenes, catálogos | sesiones inactivas se retiran tras siete días en barrido horario; OAuth callback verifica 10 min; cachés con límites parciales; revisar borrado y crecimiento |
| `random_media_sessions` | hash de ID, token cifrado AES-256-GCM, vencimiento | opcional con DB y clave; siete días; limpieza vencidos al crear sesión; logout elimina sesión local, verificar revocación externa |
| `shuffle_preferences` | identificador Trakt, JSON de filtros, avisos, plataformas, descartes, historial de sorteos, tema, país, revisión y actualización | sincronización opcional; sin TTL general; requiere procedimiento de acceso/supresión |
| `random_media_clubs` | ID, hash invitación, JSON de nombre, miembros/identificadores, propietario, propuestas, votos, ratings, semana | clubes permanentes; sin TTL general; verificar eliminación de datos de miembros |
| Salas en memoria | miembros, nombres, historial/IDs vistos, votos, coincidencias | salas temporales de 30 minutos; revisar barrido y permisos |
| Navegador `shuffle8:<usuario>` y `:history` | preferencias de cuenta y últimos 50 títulos sorteados | sin caducidad automática; claves con usuario; revisar limpieza de equipos compartidos |
| `random-media-guest-theme`, `matine:visible-sections:v1`, `matine:welcome:v2`, antigua `matine-welcome-seen`, `shuffle-session-change` | tema invitado, visibilidad, paso del recorrido, señal de cambio de sesión | almacenamiento local sin TTL; configuración de dispositivo |
| `matine-ticket-album:<ámbito>` | hasta 100 títulos, fechas, origen, IDs y años | separado por cuenta/demo/invitado, borrado manual; no se sincroniza |
| UI y caché | listas y estadísticas de Trakt, imágenes, identificadores de títulos | memoria de la página y caché temporal; revisar limpieza al cambiar de cuenta |
| Logs | ruta sin query, estado, mensaje de error y algunos metadatos OAuth | comprobar redacción y plazo de retención real en Render |

No se constató integración de publicidad, analítica comercial ni pagos en el código revisado. No se inspeccionó la configuración real de infraestructura ni telemetría de proveedores. Las preferencias sobre contenido sensible podrían requerir tratamiento particularmente cuidadoso; evitar inferencias, recopilar lo mínimo y revisar con profesional.

## Bloqueantes de seguridad/privacidad observados (no corregidos en esta versión)
- El backend asigna sesiones incluso a visitas sin cuenta: revisar límites de memoria, rate limiting y acceso de invitados.
- El proxy de imágenes mantiene un mapa de URLs sin límite global visible; limita bytes cacheados, pero no necesariamente el tamaño de la descarga antes de `arrayBuffer`. Revisar tamaño en streaming, MIME, origen, expiración y abuso.
- Rutas privadas verifican sesión en diversos puntos; realizar auditoría completa de autorización, aislamiento y métodos HTTP. No considerar pruebas unitarias como pentest.
- El cierre de sesión no elimina preferencias y clubes persistentes; no hay flujo integral de derechos ni retención general. Confirmar revocación real de proveedor, políticas de logs y backups.
- El cliente descarga fuentes e imágenes externas: evaluar minimización, avisos, licencia y transferencia.
- Verificar `FAMILY_ACCESS_CODE`, HTTPS, `APP_ORIGIN`, `SESSION_ENCRYPTION_KEY` y variables de entorno; no publicar ni copiar secretos en repositorio. Mantener acceso limitado hasta aprobar revisión.
- La vista legal es borrador; no implementar aceptación obligatoria hasta revisión.

## Aportes voluntarios: decisión de producto
Matiné seguirá siendo gratuito, sin anuncios, planes pagos ni ventajas para quien aporta. Un futuro Cafecito podría colaborar con los costos, mediante enlace externo y sin manejar pagos en Matiné. TMDB define comercial por finalidad principal de generar ingresos, pero su FAQ no aclara específicamente los aportes voluntarios: solicitar confirmación escrita antes de habilitarlo. Revisar además Trakt, otros proveedores y obligaciones fiscales argentinas (contador), sin denominar automáticamente los aportes donaciones exentas.
- TMDB FAQ: https://developer.themoviedb.org/docs/faq (consultado 2026-12-08)
- Cafecito términos: https://cafecito.app/terms (versión publicada 2026-08-25, consultado 2026-12-08)
- Trakt política y marca: https://developer.trakt.tv/docs/api-use-policy ; https://app.trakt.tv/branding (pendiente revisión integral)
