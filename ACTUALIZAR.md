# Actualizar Shuffle Familiar a 8.0

1. Descomprimir el ZIP. Subir el contenido de `trakt-shuffle-v8` a la raíz de `shuffle-familiar` en GitHub, reemplazando `server.mjs`, `package.json`, **toda la carpeta public/** y los demás archivos. No subir el ZIP, la carpeta contenedora ni credenciales. Commit sugerido: `Shuffle 8.0 - progressive platforms and discovery`.
2. En Render usar el servicio existente: Auto-Deploy o Manual Deploy > Deploy latest commit. Mantener `TRAKT_CLIENT_ID`, `TMDB_READ_TOKEN`, `FAMILY_ACCESS_CODE`, `NODE_VERSION=22` y Redirect URIs.
3. Abrir `/api/status` en la URL real: `version: "0.8.0"`, `configured: true`, `tmdbConfigured: true`. Estos valores solo indican presencia de credenciales.
4. Recargar la app. Conectar Trakt de nuevo (las sesiones en memoria se pierden al desplegar). Verificar perfil, listas e historial. Se conserva la corrección 204 de 6.1.
5. En Plataformas, probar modo personal: deben aparecer coincidencias a medida que se verifican tandas de 8 guardados, con pósteres cuando TMDB los proporciona. Se puede pausar o reintentar. En modo general, usar Cargar más; no se descarga todo el catálogo a la vez.
6. En Mi espacio, elegir plataformas y activar el filtro desde Explorar. Probar las ideas de descubrimiento, los resultados de colecciones, el guardado en watchlist y la instalación móvil.
7. Probar Juntas con dos cuentas desde perfiles de navegador o dispositivos distintos. Crear sala en uno, ingresar el código en el otro y sortear cuando ambas cuentas se hayan unido. Las salas vencen a los 30 minutos. Cada persona puede sortear usando ambos historiales; no hay sincronización en vivo de la elección.
8. Si hay errores, compartir avisos y líneas de Render `[shuffle-api]` o `[upstream-json]` sin cookies, contraseñas, tokens ni códigos OAuth.

Las preferencias y hasta 50 sorteos quedan en el navegador, separados por usuario. No se sincronizan entre dispositivos. La disponibilidad de streaming es orientativa, no confirma tus suscripciones ni reproduce contenido. Las APIs reales quedan pendientes de validación.
