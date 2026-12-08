> **Shuffle 9.3:** ver [NUEVO-9.md](NUEVO-9.md) para los cambios, PostgreSQL opcional y límites vigentes. Esta guía conserva instrucciones de versiones anteriores.

# Publicar Shuffle para tu familia

Si ya está publicado, no repitas estos pasos: seguí `ACTUALIZAR.md`.

## Recomendación: GitHub privado + Render

El servidor necesita Node (OAuth, tokens, proxy de Trakt). No alcanza con GitHub Pages. No hace falta base de datos para empezar, ni comprar dominio. Cada persona autoriza su propia cuenta Trakt, y el sitio usa sesiones independientes en cada navegador. No comparte historiales ni contraseñas de Trakt.

1. En https://developer.trakt.tv/apps creá o usá una app Development. Según la guía actual de Trakt, admite al creador y hasta 16 invitados. Invitá a tu hermana desde la configuración de la app, usando su cuenta Trakt. No publiques el Client ID como una nueva app Production para uso familiar. Las apps Development permiten redirect URIs de prueba, incluyendo sitios alojados. Conservá el Client ID. https://developer.trakt.tv/docs/create-an-app
2. En https://www.themoviedb.org/settings/api solicitá acceso de API para uso personal. Copiá el **API Read Access Token** (Bearer), no la API key v3. Este token es opcional para funciones básicas; se requiere para buscar nuevas sagas/directores y plataformas. Revisá términos y atribución de TMDB y JustWatch. https://developer.themoviedb.org/docs/faq
3. Descomprimí el ZIP, creá un repositorio privado en https://github.com/new y subí el contenido de la carpeta (no el ZIP). No subas secretos ni `.env` con valores. `.gitignore` excluye estos archivos. 
4. Entrá a https://dashboard.render.com/ y creá **New > Web Service**. Conectá tu repositorio. Runtime: Node; Build Command: `npm install --omit=dev`; Start Command: `npm start`. Plan Free si está disponible. Health Check Path: `/healthz`. Alternativa: usar New > Blueprint y seleccionar el repositorio que contiene `render.yaml`.
5. En Environment agregá `TRAKT_CLIENT_ID`, `TMDB_READ_TOKEN` y `FAMILY_ACCESS_CODE` (contraseña familiar larga y aleatoria, distinta de cualquier otra contraseña). No configures PORT manualmente. El servidor usa RENDER_EXTERNAL_URL para calcular el origen HTTPS. Si usás dominio propio, configurá `APP_ORIGIN=https://tu-dominio` exactamente, sin ruta.
6. Render te da una URL HTTPS propia, por ejemplo `https://shuffle-familiar.onrender.com` (ejemplo, no existe por defecto). En Trakt, configurá el redirect de esa URL con `/auth/callback`, por ejemplo `https://shuffle-familiar.onrender.com/auth/callback` si el portal solicita registrar una URI. No uses la URI localhost en un servidor publicado. 
7. Compartí la URL y la contraseña familiar con tu hermana por un canal privado. El navegador pide usuario `shuffle` y esa contraseña; después cada una presiona Conectar Trakt y autoriza con su propia cuenta. En un mismo navegador, usen perfiles distintos o desconecten antes de cambiar de persona. No compartan tokens ni contraseñas Trakt.
8. Verificá: ambas cuentas muestran watchlists distintas, una película vista por una pero no por otra solo se excluye en la cuenta correcta; desconectar una no desconecta la otra. Probá desde otro dispositivo. Revisá que la redirección y la disponibilidad regional funcionen. 

## Límites y operación

- Render Free puede suspender tras 15 min de inactividad; al volver arranca de nuevo. Los tokens se guardan solo en RAM y se pierden al reiniciar, por lo que habrá que volver a conectar Trakt. La watchlist e historial originales permanecen en Trakt. Las importaciones se guardan en la sesión de página. Preferencias y hasta 50 sorteos quedan en el navegador por usuario, no en el servidor. Las salas compartidas son temporales y se pierden al reiniciar.
- No es un servicio público de producción auditado. La contraseña familiar HTTP Basic protege la web con HTTPS y es compartida; las cuentas Trakt son individuales. No se implementó gestión independiente de contraseñas de acceso familiar. Cambiar FAMILY_ACCESS_CODE y volver a desplegar revoca el acceso con la contraseña anterior. Trakt limita y autoriza a invitados de Development. No se debe quitar la barrera familiar en un despliegue personal. Para muchos usuarios conviene OAuth de producción, sesiones persistentes cifradas, rate limiting, auditoría y backups según corresponda.
- No permite reproducir películas: organiza recomendaciones y enlaza fichas. No aloja videos.
- Datos de plataformas: TMDB/JustWatch, país AR, suscripción; pueden cambiar. Para disponibilidad exacta consultar el servicio. Los premios se curan manualmente por edición.
- El ZIP está preparado para desplegar, pero no se publicó ni se validó OAuth real con credenciales. 

Referencias: https://render.com/docs/web-services · https://render.com/docs/free · https://developer.trakt.tv/docs/pkce · https://developer.themoviedb.org/reference/discover-movie · https://developer.themoviedb.org/reference/discover-tv
