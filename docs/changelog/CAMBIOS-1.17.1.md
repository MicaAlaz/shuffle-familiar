# 1.17.1 — cierre incremental de v27
- Especiales: página aleatoria desde cada sorteo, hasta cuatro intentos y respaldo de galería; evita repeticiones de la sesión actual. No garantiza distribución uniforme sobre todo el catálogo ni ausencia de repetición entre sesiones.
- Trakt: cliente separado, errores más claros, solicitud de cambio de cuenta con prompt=login, preservar sesión previa si falla el intercambio y no consumir un intento pendiente por state ajeno.
- Club: repositorio PostgreSQL independiente y corrección de rollover no importado.
- Música: preferencia Spotify/TIDAL/YouTube Music, enlaces de búsqueda (no API ni reproducción), persistencia local y de preferencias de cuenta.
- Invitados: historial reciente local separado del historial de cuenta. Álbum y preferencias ya eran locales. No se exige autenticación para catálogo público.
- Pendientes: validación real de OAuth/Render, pruebas end-to-end, medición SQL e índices, lockfile (npm sin acceso a registro), separación restante de app.js y controladores, revisión de seguridad v28 y autorización legal de Cafecito. No se modificó ningún repo remoto.
