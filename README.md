# Shuffle Familiar 6.0 (0.6.0)
Aplicación personal Node.js, sin dependencias npm. Trakt OAuth PKCE y TMDB. No reproduce contenido.

## Ejecutar
Node 20+ (22 recomendado). Configurar `TRAKT_CLIENT_ID`, `TMDB_READ_TOKEN` y opcionalmente `FAMILY_ACCESS_CODE`; ejecutar `npm start`. Abrir http://localhost:3000. Redirect URI local: `http://localhost:3000/auth/callback`. No guardar credenciales en GitHub.

## Cambios en 6.0
- Perfil real por `/api/profile` (Trakt `/users/settings`), cierre de sesión y aviso de perfiles de navegador. Las sesiones están en memoria, separadas por cookie; pestañas del mismo perfil comparten cuenta. Cerrar sesión en Shuffle no cierra Trakt. En un equipo compartido usar perfiles distintos o cerrar ambas sesiones antes de conectar otra cuenta.
- Historial, watchlist, listas propias, likes, progreso y perfil se consultan de forma independiente. Paginación desde el navegador mediante `/api/sync-part`, con mensajes y reintento. Si falla el historial, se desactiva temporalmente Solo sin ver y se permiten sorteos sin esa garantía. Si falla una fuente, no se inventan títulos reales.
- Catálogo público independiente de Trakt, incluidos Oscar/Emmy mediante TMDB. Premios: selección editorial 2026, no actualización automática.
- Sagas y directores derivados de páginas de películas TMDB; orden popular/mejor valorado, filtro de género y cargar más. Búsqueda por nombre. No es un índice completo de TMDB. Antología The Haunting: curación manual. Películas de sagas en orden de estreno, no orden cronológico alternativo. Filmografías: películas con crédito Director, no episodios.
- Directorio de plataformas regional AR, por ID numérico de TMDB. Hasta 20 películas y 20 series por proveedor, modalidades suscripción, gratis o anuncios; no incluye exclusivamente alquiler/compra. Disponibilidad aproximada según TMDB/JustWatch, no verifica la cuenta de streaming.
- Colecciones en diálogo, búsqueda con ancho correcto, grilla sin columna lateral que cause huecos, diseño móvil y desktop.
- `npm test` ejecuta las pruebas de lógica. La prueba de navegador se realizó con APIs simuladas, incluyendo respuesta vacía en historial. No se validaron credenciales reales ni disponibilidad real en Argentina.

## Deploy
Ver ACTUALIZAR.md y PUBLICAR.md. Sesiones se pierden al reiniciar Render; reconectar. `/api/status` muestra versión y presencia de configuración (no validez de claves). Ante errores consultar Render Logs: `[shuffle-api]`, `[upstream-json]`, `[trakt-oauth]`. No compartir tokens, cookies, contraseñas o códigos OAuth.

Datos de Trakt y TMDB; disponibilidad JustWatch. Aplicación no avalada ni certificada por Trakt o TMDB.
