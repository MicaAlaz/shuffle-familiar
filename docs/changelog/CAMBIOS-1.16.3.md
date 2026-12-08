# Matiné v26.3 (1.16.3)

- Explorar: se retiran los universos editoriales incompletos de las tarjetas, las opciones de sorteo y la búsqueda de colecciones. Se conservan ejemplos de películas y directores para la demo sin TMDB.
- Sagas y directores tienen botones, paginación, indicadores de carga, errores y deduplicación independientes. Los filtros comunes reinician ambas secciones; las respuestas obsoletas se descartan. Hasta tres páginas por acción si no aparecen nuevos resultados.
- `/api/browse-groups` admite `kind=sagas` o `kind=directors`; el valor por defecto conserva la respuesta anterior. Las consultas de sagas no solicitan créditos.
- Demo estática actualizada. No se requieren cambios en variables, dependencias ni PostgreSQL.
- Validación: 91 pruebas Node aprobadas, incluyendo pruebas del endpoint con TMDB simulado; pendiente prueba visual y con API real.
