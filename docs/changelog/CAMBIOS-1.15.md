# Matiné 1.15.0

- Videoclub: admite imágenes Trakt servidas por `/api/image/<hash>` y TMDB; recuperación con el endpoint existente `/api/agenda-art` en lotes de hasta 8, caché en memoria y control de resultados obsoletos mediante nodos desconectados. No se consultan las 1273 portadas de una vez.
- Navegación: Mi espacio dividido en Mi videoteca, Mi actividad y Configuración. El tablero personal deja de competir con el sorteo. La guía abre el apartado correspondiente.
- Videoteca: búsqueda local por título (ignora acentos), filtro por tipo, 12 títulos por página; álbum local conserva su funcionamiento.
- Apariencia y respaldo plegables; marquesina secundaria.
- Sin nuevas dependencias, migraciones ni cambios de credenciales.
- La recuperación depende de los IDs de TMDB o la imagen válida de Trakt; no se inventan portadas.
