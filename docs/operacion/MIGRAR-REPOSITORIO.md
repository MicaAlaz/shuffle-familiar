# Migrar Matiné al GitHub personal

1. Crear un repositorio privado en la cuenta personal. Antes de copiar historial de un repositorio laboral, confirmar titularidad y autorización; si no corresponde, usar exclusivamente el código propio autorizado.
2. No incluir .env, secretos, datos de usuarios, dumps ni logs. Revisar historial si se transfiere; rotar credenciales expuestas. Mantener .gitignore.
3. Subir el contenido del ZIP (incluyendo .github) y comprobar Actions. Generar package-lock.json con npm install --package-lock-only en un entorno con acceso a npm, revisar diff y cambiar CI a npm ci.
4. En Render, conservar el servicio y URL existentes si es posible y conectar el repositorio personal (autorizar acceso de GitHub). Si cambia el dominio, actualizar APP_ORIGIN y la URL exacta HTTPS /auth/callback de Trakt. No crear otra base Neon por el solo cambio de repo. No copiar tokens a GitHub.
5. Verificar /healthz, /api/status, catálogo sin cuenta, OAuth de dos usuarios, sincronización y logs. Mantener el repo anterior hasta verificar el despliegue; rollback a commit conocido si falla.
6. Las preferencias locales dependen del origen (protocolo, host y puerto); exportarlas antes de cambiar dominio. El álbum e historial local de invitado no migran automáticamente. La conexión a Neon puede conservarse si no cambia la base y se conservan las claves de sesión.

## Diagnóstico Trakt
No hay acceso a logs de Render desde este trabajo. Buscar `[trakt-oauth]` cerca de la hora del error, comprobar grant, status, oauthError y requestId; compartir solo campos saneados. Nunca compartir code, verifier, tokens, cookies ni secretos. Verificar redirect exacto y app habilitada. Si el grant es refresh_token, la documentación advierte que tokens de antes de la migración pueden ser inválidos y exigir autorización nueva. Si es authorization_code, no reutilizar el código; iniciar un flujo nuevo. El botón Cambiar cuenta solicita prompt=login, sujeto al comportamiento del proveedor. Si no lo respeta, cerrar sesión en Trakt o usar perfil separado. La autenticación pendiente se conserva en memoria, por lo que un reinicio durante el flujo puede invalidarla.

Fuentes: https://developer.trakt.tv/docs/authentication-oauth ; https://developer.trakt.tv/docs/pkce ; https://developer.trakt.tv/docs/create-an-app . Verificar GitHub personal en el portal de desarrolladores; no confundir verificación con vinculación del repositorio de Render.

## Cafecito
Sin enlace activo: falta URL de la cuenta y confirmación de compatibilidad con licencias (TMDB/Trakt) y tratamiento fiscal. No dar beneficios ni restringir acceso. Ver https://developer.themoviedb.org/docs/faq .
