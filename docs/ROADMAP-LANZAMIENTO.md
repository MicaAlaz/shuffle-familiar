# Matiné — roadmap para beta y publicación
Estado: 1.16.0, 8 de diciembre de 2026. Producto personal gratuito; aportes voluntarios posibles, sin suscripciones ni beneficios por pago. No se ha autorizado aún el lanzamiento público.

| Etapa | Entregable | Criterio de salida |
|---|---|---|
| v26 — UX | Bienvenida reanudable, estadísticas en Mi espacio, inventarios y borrador de privacidad | Pruebas de regresión y comprobación con cuenta real, 15 paletas, móvil/escritorio; corregir bloqueantes |
| v27 — Arquitectura/rendimiento | Servicios y repositorios, separación de app.js, CI, auditoría de caché, paginación, límites, PWA | Pruebas unitarias/integración/E2E, presupuesto de solicitudes y tiempos medidos, sin regresiones |
| v28 — Seguridad y datos | OAuth, sesión, permisos de clubes, protección de APIs, límites, eliminación y acceso a datos, backup/restore | Pruebas de aislamiento, abuso, revocación, supresión, vulnerabilidades e incidentes |
| v29 — Legal | Términos, privacidad, cookies, derechos, atribuciones, licencias, revisión de aportes | Confirmaciones de proveedores y revisión profesional; completar responsable y contacto; política de retención; no aceptar borradores |
| v30 — Publicación | Marca, dominio, contacto, despliegue, monitoreo y soporte | Disponibilidad de marca comprobada, presupuesto y configuración de producción aprobados |
| Beta cerrada | 5–10 personas, con/sin Trakt | Sin fallos críticos; tareas principales completadas sin ayuda; prueba con cuentas reales; privacidad y licencias compatibles incluso en beta |
| Lanzamiento | Versión pública | Todos los bloqueantes cerrados, revisión jurídica final, plan de incidentes y rollback |

## Lista de salida de v26
- [x] Separar bienvenida de videoclub; no terminar al visitar configuración; reanudar, omitir, reiniciar.
- [x] Contadores del sorteo, progreso nacional, historial nacional, carnet y estadísticas dentro de Mi espacio.
- [x] Inventarios técnicos preliminares y borrador de privacidad basados en el código.
- [ ] Verificar portadas, OAuth, estadísticas y Club con cuenta real y Render.
- [ ] QA completo de pantallas, teclado, lectores de pantalla y contraste en estados reales.
- [ ] Revisar permisos y licencias, no activar pagos ni eliminar acceso familiar hasta aprobar beta.

## Matriz QA de beta (pendiente de ejecutar en producción controlada)
- QA-01: invitado sin cuenta y sin servicios configurados; mensajes claros, no presentar demo como datos reales.
- QA-02: bienvenida, acción de configuración, reanudación, pausa, Escape, omitir y repetir.
- QA-03: OAuth éxito/cancelación/expiración/logout/cambio de cuenta; no mezclar datos.
- QA-04: plataformas, filtros, modo función y preferencias ocultas; guía abre panel correspondiente.
- QA-05: sorteo de todos los orígenes, historial, anterior/siguiente, sin resultados, descarte.
- QA-06: Explorar, orden secuencial vs aleatorio, paleta de portada, imágenes faltantes.
- QA-07: país y temporada, historial y estimaciones en Mi actividad; catálogo sin superposiciones.
- QA-08: videoteca grande, filtro, páginas, retry, latencia y cambio de cuenta.
- QA-09: carnet, pasaporte, agenda, anual, bingo, sincronización y conflictos.
- QA-10: Club, invitaciones, voto, expulsión/abandono, acceso de no miembros; revisar acciones implementadas.
- QA-11: derechos, exportación, revocación y borrado (bloqueado hasta v28).
- QA-12: escritorio, móvil 320–1440 px, teclado, foco, contraste de 15 paletas, reducción de movimiento.
- QA-13: errores de TMDB/Trakt/Neon, timeouts, rate limit y reintentos.
- QA-14: aislamiento multiusuario, sesiones, seguridad de rutas, caché, regresiones de almacenamiento.
- QA-15: instalación y actualización PWA, rollback, offline, assets viejos.

## Actualización v27 (1.17.0)
Primera fase de arquitectura y rendimiento implementada: preferencias desacopladas, recursos estáticos revalidados sin sesión, proxy acotado, servicio de almacenamiento y CI. Pendientes de esta fase: benchmark en Render, pruebas E2E con credenciales, revisión de índices, modularización restante y lockfile. No considerar la fase completamente cerrada ni iniciar lanzamiento público sin revisión de seguridad y legalidad.

## Actualización 1.17.1
Cliente Trakt y repositorio Club separados, sorteo especial con páginas aleatorias, cambio de cuenta y preferencias musicales. Ver CAMBIOS-1.17.1 y MIGRAR-REPOSITORIO. Todavía faltan pruebas reales, lockfile, índices y modularización restante; Cafecito no habilitado hasta confirmar licencias.
