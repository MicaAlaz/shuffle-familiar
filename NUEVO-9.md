# Shuffle 9.1

## Actualización
1. Reemplazar el contenido del repositorio por el del ZIP (sin subir una carpeta contenedora adicional).
2. Mantener Node 22, `npm install --omit=dev` y `npm start`. Ahora se instala el paquete `pg` para PostgreSQL. No hay que activar una base para usar el resto de la app.
3. Conservar TRAKT_CLIENT_ID, TMDB_READ_TOKEN, FAMILY_ACCESS_CODE y NODE_VERSION. Desplegar en Render y verificar `/api/status`: `version: "0.9.1"`.
4. Volver a conectar Trakt si el despliegue reinició la sesión. Verificar filtros, universos y plataforma.

## Qué incluye
- Género: selector con búsqueda integrada, tamaño táctil y cierre al elegir. Restablecer filtros conserva los países excluidos.
- Universos mixtos editoriales: IT (continuidad moderna), Star Wars (selección parcial), The Suicide Squad + Peacemaker y The Haunting. Las fichas se consultan a TMDB; las relaciones no se infieren automáticamente. El orden es de estreno. Una serie empezada no equivale a completada; el filtro de no vistos excluye series empezadas y el planificador en películas por día se oculta en universos mixtos. Retomá una serie sigue siendo el modo para continuar episodios.
- No me interesa: hasta 200 descartes recuperables desde Mi espacio, excluidos de los sorteos individuales. El modo compartido conserva las reglas de historial de ambos participantes, no los descartes personales.
- Shuffle a ciegas: oculta título, póster, sinopsis y ficha del resultado principal hasta revelar. No aplica a los sorteos de colección.
- Mi universo: películas distintas, series empezadas, horas aproximadas de películas con duración conocida, géneros, décadas y países informados por Trakt. No contabiliza repeticiones ni duración de episodios. Los desafíos se calculan sobre el historial (no sobre los sorteos); no hay un directorio de directoras ni ranking completo de directores en esta edición.
- Agenda: próximos 30 días según los calendarios personales de Trakt, fechas UTC; no equivale a disponibilidad argentina.
- Match: votación privada de dos cuentas en una sala de 30 minutos. Crear/unirse, abrir votación (ambas personas), marcar títulos, enviar votos y volver a abrir votación para consultar si la otra persona terminó; sortear coincidencias. No se comparte el voto individual. No es un sistema de grupos persistentes ni sincronización en tiempo real.

## PostgreSQL opcional (Neon)
1. Crear un proyecto en https://neon.com/ y una base `shuffle` (o usar la base que crea el proyecto).
2. En Connect, elegir Node.js/pg y copiar la cadena de conexión, preferentemente pooled. Mantener los parámetros SSL entregados por Neon.
3. En Render > Environment agregar `DATABASE_URL` con ese valor. No subirlo al repositorio ni compartirlo.
4. Save and deploy. Al conectar Trakt, la aplicación crea automáticamente `shuffle_preferences` si el usuario de la base tiene permisos. `/api/status` muestra `databaseConfigured: true`, que solo indica presencia de la variable.
5. Mi espacio > Sincronización entre dispositivos debe indicar que se recuperaron o guardaron las preferencias. Si la cuenta aún no tiene datos remotos, se copian los del navegador. Si ya existen, se recupera la versión remota. Exportar preferencias antes de migrar si se quiere conservar una copia de seguridad.
6. Guarda plataformas, países excluidos, tema, filtro de ficha completa, solo mis plataformas, descartes permanentes y últimos 50 sorteos por cuenta autenticada. No guarda los tokens OAuth ni el historial completo de Trakt. Tampoco persiste salas, maratones, selección de listas ni filtros temporales de la pantalla principal.
7. En caso de cambios simultáneos, el control de revisión rechaza la escritura obsoleta; los cambios quedan en local. `Sincronizar ahora` permite recuperar la copia remota con confirmación. Exportar primero si se quieren conservar los cambios locales. No hay fusión automática.
8. Si la base falla, se siguen guardando los datos localmente. No usar el estado de la variable como prueba de conectividad. Probar con dos navegadores y dos cuentas antes de compartir.

No se modificó el login de Trakt, las sesiones todavía viven en memoria y se pierden si Render reinicia. Mantener el acceso familiar y las invitaciones autorizadas en Trakt. No es un despliegue público auditado.

## Pruebas y limitaciones
Pruebas Node sobre lógica existente y respuestas simuladas de APIs/DB. Pruebas de UI en Chromium mediante HTML embebido y datos demo en 320, 390 y 1440 px; navegación real de archivos locales bloqueada por el entorno. Integración real con PostgreSQL, Trakt y TMDB pendiente; no se probaron las credenciales ni cuentas de usuario. Las fichas de imágenes externas no se descargaron en las pruebas.

## Avisos de contenido y selectores (9.1)
- Los selectores de género, año, género de colecciones y países contienen la búsqueda dentro del desplegable; se selecciona con un toque. Los países excluidos siguen como chips y no se borran al restablecer filtros.
- Avisos en el resultado principal, a ciegas, colecciones y resultados compartidos: se consultan etiquetas de TMDB, no un registro certificado de escenas. Las coincidencias se muestran como posibles avisos; la ausencia de etiquetas no equivale a ausencia de contenido sensible. Series: datos a nivel de título, no episodio. Se incluye enlace a DoesTheDogDie.com para consultar por nombre y año. No se consume su API ni se requiere otra clave. No hay filtro automático que garantice evitar estos contenidos.
