# Matiné 1.17.0 — Arquitectura y rendimiento

- Preferencias: validación en dominio, caso de uso con dependencias inyectadas y repositorio PostgreSQL. Misma tabla, revisión optimista y contrato HTTP.
- Recursos estáticos: caché por proceso, ETag/304 y acceso sin crear sesiones. La lista explícita de archivos y la protección de acceso familiar se mantienen. Reiniciar servidor para ver cambios locales de archivos.
- Proxy de imágenes: registro de hasta 20.000 URLs, caché de 32 MiB, límite por imagen de 5 MB durante lectura, 8 descargas activas y hasta 80 en espera. Deduplicación de peticiones simultáneas. Las entradas antiguas pueden caducar por capacidad; se recuperan al volver a consultar su origen. No se admiten SVG remotos.
- Frontend: almacenamiento local separado en un servicio clásico, sin cambiar claves ni contratos. Demo autónoma conserva funciones inline.
- CI en GitHub Actions para push y pull request: Node 22, instalación, sintaxis y tests. No automatiza publicación ni requiere secretos. No hay lockfile en la versión base; pendiente generarlo y verificarlo con acceso al registro npm.

## Validación y pendientes
Pruebas unitarias y regresiones con dobles de API; no equivalen a auditoría de seguridad ni benchmark de producción. No se cambian esquema, dependencias o variables de entorno. Pendiente completar controladores, repositorios del Club, cliente Trakt, modularización de app.js y pruebas E2E reales. Revisar PWA: mantiene estrategia network-only; no se añaden cachés de respuestas privadas. Revisar índices con datos y EXPLAIN en Neon antes de modificar esquema.
