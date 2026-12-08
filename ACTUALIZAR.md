# Actualizar Shuffle Familiar a 6.1
1. Descargar y descomprimir el ZIP. En GitHub, subir el contenido de `trakt-shuffle-v6.1` a la raíz del repositorio `shuffle-familiar` (no la carpeta ni el ZIP); reemplazar especialmente `server.mjs`, `package.json`, todo `public/` y las guías. No subir `.env` ni credenciales. Commit: `Fix shuffle sync and discovery v6`.
2. En Render, abrir el servicio existente. Auto-Deploy o Manual Deploy > Deploy latest commit. No recrear el servicio.
3. Mantener TRAKT_CLIENT_ID, TMDB_READ_TOKEN, FAMILY_ACCESS_CODE, NODE_VERSION=22. Node, build `npm install --omit=dev`, start `npm start`, health `/healthz`. Mantener las Redirect URIs actuales en Trakt.
4. Verificar `https://shuffle-familiar.onrender.com/api/status`: `version: "0.6.1"`, `configured: true`, `tmdbConfigured: true`. `connected` depende de la sesión; el deploy la reinicia.
5. Abrir la app y probar Explorar, Tendencias y Películas del año antes de conectar Trakt. Luego conectar cuenta existente, verificar @usuario y listas. Si falla el historial, seguir usando catálogo público (puede incluir vistos), pulsar Reintentar. Revisar Disney+ en el directorio de plataformas y abrir una saga desde sugerencias.
6. Si persiste el fallo, enviar texto de aviso y líneas `[shuffle-api]` o `[upstream-json]` de Render sin credenciales. No enviar tokens, códigos OAuth o cookies.

Computadora compartida: usar perfiles separados del navegador o cerrar sesión tanto en Shuffle como en Trakt antes de cambiar de cuenta. El cierre de sesión de Shuffle no cierra Trakt. Cada redeploy reinicia las sesiones en memoria.

Parche 6.1: se puede reemplazar únicamente `server.mjs` desde la versión 6.0. El HTTP 204 en consultas de listas personales o Me gusta se interpreta como una lista vacía; un HTTP 200 con cuerpo vacío sigue siendo un error. No se modifica la lógica del historial.
