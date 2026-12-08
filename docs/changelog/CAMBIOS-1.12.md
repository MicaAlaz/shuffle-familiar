# Matiné 1.12.0 — La función

- Entradas simbólicas de cine para sorteos principales, por país, temporada y sorteos de colecciones (no son entradas reales ni acreditaciones). La fecha es la de visualización.
- Modo función: desde Sortear, seleccionar filtros y pulsar Modo función. Conserva el motor de sorteo, sus preferencias, acciones y ficha. Salir con botón o Escape (si no hay diálogo abierto). No se guarda entre recargas.
- Indicador de carga con carrete y haz de proyección, activo durante la consulta real, sin esperas artificiales ni destellos. Respeta reducción de movimiento.
- Carnet simbólico en Mi espacio: nombre de cuenta y estadísticas de Trakt existentes (películas distintas, series empezadas, horas aproximadas de películas con duración informada). No inventa cifras para invitados ni modo demo. Actualizar carnet consulta los datos mediante el servicio existente. No se guardan datos adicionales en PostgreSQL.
- Componentes de presentación en `public/js/ui/cinema-experience.js` y `public/styles/cinema-experience.css`; rutas públicas explícitas, sin nuevas dependencias ni cambios de esquema. Guía y demo actualizadas.

Validación: pruebas Node y recorrido de demo en Chromium con recursos externos bloqueados. Pendiente probar con cuenta real y servicios externos.
