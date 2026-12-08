# Actualizar Shuffle Familiar a 4.0

Esta guía es para el servicio existente `shuffle-familiar` (Render) y el repositorio GitHub `MicaAlaz/shuffle-familiar`. No se elimina ni se vuelve a crear nada. Guardá una copia o tag del commit actual por si necesitás volver atrás.

## 1. Actualizar el repositorio

1. Descomprimí `trakt-shuffle-v4.zip`. Entrá en la carpeta `trakt-shuffle-v4`.
2. En GitHub, abrí el repositorio `shuffle-familiar`, rama `main`. En **Add file → Upload files**, arrastrá los archivos y la carpeta `public` desde dentro de la carpeta descomprimida. No subas el ZIP ni una carpeta `trakt-shuffle-v4` que envuelva los archivos.
3. Asegurate de que `package.json`, `server.mjs`, `awards.json`, `render.yaml` estén en la raíz, junto con `public/` y que `public/` contenga `index.html`, `app.js`, `logic.js`, `groups.js` y `style.css`. Reemplazá los anteriores; si GitHub no conserva la carpeta, subí sus cinco archivos dentro de `public/` por separado.
4. Presioná **Commit changes**. No subas un `.env` con valores reales, credenciales, tokens ni contraseñas. `.env.example` no contiene secretos.

Alternativa con Git local: cloná tu repositorio privado, copiá dentro el contenido del ZIP conservando `.git`, ejecutá `git status`, `git add .`, `git commit -m "Shuffle 5.0"`, `git push origin main`. Revisá que no se incluyan secretos.

## 2. Render

En el servicio existente, conservá Node, rama `main`, Root Directory vacío (si package.json está en la raíz), Build Command `npm install --omit=dev`, Start Command `npm start`, Health Check Path `/healthz`.

Environment: conservar `TRAKT_CLIENT_ID`, `TMDB_READ_TOKEN`, `FAMILY_ACCESS_CODE`, `NODE_VERSION` (22). No es necesario generar credenciales nuevas. El servidor toma la URL pública automáticamente de `RENDER_EXTERNAL_URL`; si configuraste `APP_ORIGIN`, debe coincidir exactamente con el origen HTTPS sin ruta.

Si Auto-Deploy está activado, GitHub dispara el despliegue. Si no, **Manual Deploy → Deploy latest commit**. Verificá estado Live y el commit correcto.

## 3. Verificar la versión y las integraciones

Abrí `https://shuffle-familiar.onrender.com/api/status` (si es tu URL real). Se espera `{"configured":true,"tmdbConfigured":true,"connected":false,"version":"0.5.0"}` antes de autorizar Trakt. `connected` puede ser `true` si ya hay sesión, pero un redeploy borra sesiones que estaban en memoria. Los valores `true` de configuración solo indican presencia de credenciales, no su validez. Si pide acceso familiar, usuario `shuffle` y contraseña configurada en Render.

Abrí la página principal y probá **Explorar → Sorprendeme**, **Tendencias** y **Mejor valoradas** sin conectar Trakt. Deberían mostrar datos reales de TMDB si el token funciona. En celular, deslizá los orígenes, abrí filtros y usá la barra inferior. Probá sagas y directores. Los datos de premios son edición 2026, no se actualizarán solos.

## 4. Trakt (403 pendiente)

En `https://developer.trakt.tv/apps`, conservá la app Development, el Client ID y la redirect URI real `https://shuffle-familiar.onrender.com/auth/callback`. Allowed origins puede quedar vacío en este backend. No se requiere Client Secret con PKCE. La cuenta que autoriza debe ser propietaria o invitada.

Cuando el catálogo público esté funcionando, probá **Conectar Trakt** una vez. Si se rechaza el token, abrí Render → Logs y buscá `[trakt-oauth]`. Compartí solamente ese registro de diagnóstico, sin otros datos confidenciales. Si muestra `cloudflarePage:true` o mitigación, no repitas solicitudes; puede requerir soporte de Trakt. Si se recibe OAuth `invalid_grant` o `invalid_client`, revisá la configuración correspondiente. El parche registra estados, no tokens/códigos. No garantiza eliminar el 403. Si OAuth funciona, revisá que tu watchlist e historial aparezcan y se excluya lo visto del catálogo público.

## 5. Límites y reversión

El catálogo externo no es exhaustivo. Las APIs y la disponibilidad dependen de los proveedores. Render Free puede reiniciarse tras inactividad; habrá que autorizar de nuevo si se pierden sesiones. No se guardan preferencias o listas importadas de forma persistente. Para revertir, restaurá el commit anterior en GitHub y desplegalo en Render (o elegí un despliegue anterior si tu plan lo permite).
