# Usuarios y persistencia de Shuffle 9.3

## Invitar a amigos sin cambiar de aplicación

1. Abrí https://developer.trakt.tv/apps y elegí la aplicación de Shuffle.
2. Conservá el modo Development. Trakt permite al propietario y hasta 16 invitados autorizados (17 en total). Usá la opción de invitar/agregar personas y seguí el procedimiento de Trakt para cada cuenta.
3. Conservá las Redirect URIs existentes, incluida `https://shuffle-familiar.onrender.com/auth/callback` si esa es la URL real de Render.
4. Compartí el enlace de Shuffle y la contraseña de acceso familiar por un canal privado. Cada amigo ingresa con usuario `shuffle` y la contraseña familiar, después conecta SU cuenta de Trakt. No compartas el Client ID, los tokens, la cadena de conexión ni credenciales de administración.
5. En una computadora compartida, usen perfiles de navegador separados; dos pestañas del mismo perfil comparten sesión. Si necesitan cambiar de cuenta, cierren sesión en Shuffle y Trakt. Las sesiones del servidor y salas son temporales; un reinicio de Render las elimina.
6. Para más de 16 invitados, solicitá Production en el portal de Trakt. Te asignará otra aplicación y Client ID; configurá su redirect y actualizá TRAKT_CLIENT_ID en Render. Antes de hacerla pública, agregá controles de acceso individuales, políticas de privacidad, revisá atribución y cuotas, y hacé pruebas de carga. Production por sí solo no resuelve seguridad ni capacidad.

Documentación: https://developer.trakt.tv/docs/create-an-app

## Base de datos PostgreSQL (opcional para compartir; recomendada para sincronizar preferencias)

1. Entrá a https://console.neon.tech/ y creá un proyecto (por ejemplo `shuffle-familiar`). Elegí PostgreSQL y una región cercana al servidor Render, si está disponible. Podés comenzar con el plan gratuito sujeto a sus límites.
2. En el proyecto, seleccioná Connect, la rama principal, base y rol; copiá la cadena de conexión PostgreSQL (la opción pooled es apropiada para conexiones de la app). Guardala en privado.
3. En Render Dashboard → shuffle-familiar → Environment → Add Environment Variable: key `DATABASE_URL`, value la cadena completa. No agregues comillas, no la subas a GitHub. Conservá las demás variables.
4. Save and deploy. Verificá `/api/status`: `databaseConfigured: true`. Eso solo confirma que la variable existe.
5. Conectá Trakt con el navegador donde ya tengas preferencias. En Mi espacio → Sincronización entre dispositivos comprobá el mensaje de sincronización. Si no hay datos remotos, se copian los locales; si existen datos remotos, se recuperan. Exportá tus preferencias antes de habilitar la nube si querés conservar una copia. Si hay un conflicto de revisiones, revisá antes de recuperar los datos remotos, porque pueden reemplazar tus cambios locales.
6. El backend crea la tabla `shuffle_preferences` al primer acceso exitoso. No hace falta crearla a mano; el rol debe tener permisos para crear y escribir esa tabla. Probá con otra cuenta/dispositivo y verificá que no se mezclen las preferencias.

Se sincronizan plataformas, países excluidos, tema, ficha completa, filtro de suscripciones, descartes permanentes, hasta 50 sorteos y país/meta del desafío de cine nacional. No se guardan los tokens de Trakt ni las salas en PostgreSQL, ni se copia todo el historial de vistos. Tampoco se sincronizan todavía listas importadas/seleccionadas, todos los filtros temporales o planes de maratones. No garantiza sesiones persistentes. La BD no elimina los límites de Trakt, TMDB ni Render.

No se ha probado la conexión real con Neon en este entorno. Si falla, revisá `DATABASE_URL`, permisos y conexión sin compartir el secreto. Documentación: https://neon.com/docs/connect/connect-from-any-app
