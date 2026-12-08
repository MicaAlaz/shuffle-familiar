# Actualizar Shuffle Familiar a 7.0

1. Descomprimir el ZIP. Subir el contenido de `trakt-shuffle-v7.1` a la raíz de `shuffle-familiar` en GitHub, reemplazando `server.mjs`, `package.json`, **toda la carpeta public/** y los demás archivos. No subir el ZIP, una carpeta extra ni credenciales. Commit sugerido: `Shuffle 7.1 - layout and discovery`.
2. En Render, usar el servicio existente: Auto-Deploy o Manual Deploy > Deploy latest commit. Mantener las variables `TRAKT_CLIENT_ID`, `TMDB_READ_TOKEN`, `FAMILY_ACCESS_CODE`, `NODE_VERSION=22`. No cambiar las Redirect URIs.
3. Abrir `/api/status` en la URL real del servicio: `version: "0.7.1"`, `configured: true`, `tmdbConfigured: true`. Esto confirma presencia de configuración, no validez de credenciales.
4. Abrir la app, recargar con Ctrl+F5 y probar Explorar. Conectar Trakt de nuevo: los despliegues reinician las sesiones en memoria. Comprobar usuario y sincronización. Si no hay historial completo, el switch de vistos bloquea el sorteo hasta reintentar o desactivarlo conscientemente.
5. En Plataformas, comprobar Modo general (todo el catálogo consultable de ese servicio en AR) y modo personal (watchlist y listas marcadas, títulos con disponibilidad comprobada por TMDB). Abrir saga, director y plataforma: aparecen bajo la sección correspondiente, no en popup.
6. Si hay errores, compartir los avisos y líneas de Render `[shuffle-api]` o `[upstream-json]` sin cookies, contraseñas, tokens ni códigos OAuth.

Conserva el arreglo HTTP 204 de la 6.1. Esta actualización requiere frontend y backend; no basta reemplazar solo server.mjs.

7.1: Abrir una saga, director o plataforma. Sortear desde la cabecera de su sección; el resultado se abre en una ventana accesible, con Otro título y Volver a la colección. El filtro local de vistos no cambia los filtros del sorteo principal. En plataformas generales se intenta ampliar la muestra; si falla se usan los títulos cargados con aviso.
