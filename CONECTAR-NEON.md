# PostgreSQL de Shuffle — activar el proyecto existente

Proyecto Neon: `restless-morning-92622201` (organización `org-royal-dust-86759203`). No crear otro proyecto.

## Desde las consolas (recomendado para Render)

1. Antes de cambiar el dominio o actualizar, entrar en Shuffle → Mi espacio → Exportar preferencias. El almacenamiento local está aislado por origen web: al cambiar el dominio no se migra automáticamente.
2. Abrir https://console.neon.tech/app/projects/restless-morning-92622201/ y seleccionar la rama/base/rol de la aplicación. En Connect copiar la conexión con pooling (host con `-pooler`), conservando los parámetros SSL que genere Neon.
3. Abrir https://dashboard.render.com/ → servicio web de Shuffle → Environment. Añadir `DATABASE_URL` con la cadena completa y seleccionar Save and deploy. No copiarla en GitHub ni en un chat; no incluirla en el ZIP. No hace falta una variable unpooled para el código actual.
4. En la URL del servicio, visitar `/api/status`. `databaseConfigured: true` significa que existe la variable, NO que la conexión haya sido verificada.
5. Conectar Trakt desde el navegador que conserva las preferencias. En Mi espacio, comprobar la sincronización entre dispositivos. Si el dominio cambió, importar el respaldo antes de guardar datos nuevos; si ya hay preferencias remotas, decidir cuál conservar. El servidor crea `shuffle_preferences` mediante CREATE TABLE IF NOT EXISTS. La cuenta/rol debe poder crear la tabla y leer/escribir sus registros.
6. Cambiar una preferencia, comprobar que aparece como sincronizada, e iniciar sesión desde otro navegador con la misma cuenta para validar la persistencia. Las sesiones de Trakt y las salas temporales no son persistentes todavía.

## Alternativa CLI

La guía oficial https://neon.com/get-started/prompt.md describe `neon login` y `neon init` para conectar un proyecto existente. La CLI no pudo instalarse en el entorno de desarrollo de esta entrega por falta de DNS para npm; no se completó el inicio de sesión ni se obtuvieron credenciales. No hace falta instalar esta CLI para desplegar en Render. Si se utiliza localmente, ignorar `.env`, `.env.*` y `.neon/` en Git y nunca compartir ni empaquetar valores secretos. El ZIP solo contiene `.env.example`.

## Cambiar URL

- Trakt: https://developer.trakt.tv/apps — añadir `https://NUEVA-URL/auth/callback`.
- TMDB: https://www.themoviedb.org/settings/api — actualizar URL de aplicación.
- Render: https://dashboard.render.com/ — si se definió `APP_ORIGIN`, modificarlo al origen público exacto, sin ruta.
- Neon: no cambia por el nombre o dominio de la aplicación.

La versión 0.9.3 conserva la integración opcional con `pg` de las versiones anteriores. La base y el despliegue reales todavía requieren verificación con las credenciales de la usuaria.
