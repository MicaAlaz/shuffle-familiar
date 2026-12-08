# 1.16.1 — Bienvenida y modo invitado

- Bienvenida autocontenida: reutiliza los controles reales de plataformas, apariencia y preferencias de contenido. No cambia de pantalla durante la configuración; los controles se restauran al cerrar.
- Preferencias locales de invitados, y acceso opcional a Trakt.
- Total estimado de películas por país visible sin cuenta; progreso de vistas con Trakt, y detalle en Mi actividad. El total procede de TMDB antes de verificar individualmente las películas; no es un censo exacto.
- Controles de historial deshabilitados para invitados, mensajes de conexión en Mi espacio y Club, álbum local disponible.
- Eliminadas las estadísticas redundantes del sorteo actual.
- Sin cambios de esquema, variables de entorno ni dependencias.

Validación: 88 pruebas Node; prueba Chromium con respuestas simuladas de invitado, total del catálogo, configuración de plataforma dentro del diálogo, restauración de controles y reapertura desde Mi espacio. Pendientes: OAuth real, datos de Trakt, persistencia en Render y revisión visual completa.
