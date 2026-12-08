# Arquitectura de Matiné 1.8

Refactorización incremental inspirada en arquitectura cebolla (Onion Architecture), sin framework nuevo ni cambios de contrato HTTP. No es una implementación estricta de Onion: se prioriza mantener funcionando la aplicación existente mientras se separan las dependencias.

## Estructura

```text
matine-v18/
├── server.mjs                  # Entrada estable para npm start / Render
├── src/
│   ├── domain/                 # Reglas del club y resumen anual
│   ├── application/            # Casos de uso: catálogo y club
│   ├── infrastructure/
│   │   ├── tmdb/                # Cliente, caché, cola y mapeo TMDB
│   │   ├── postgres/            # Conexión y pool de Neon/PostgreSQL
│   │   ├── security/            # Cifrado y digest de sesiones
│   │   └── http/                # Decodificación de respuestas externas
│   ├── interfaces/http/        # Servidor, rutas y recursos públicos
│   ├── shared/                  # Errores compartidos
│   └── data/                    # Datos editoriales de premios
├── public/
│   ├── index.html               # Vista de entrada
│   ├── js/
│   │   ├── app.js               # Orquestación y estado existente
│   │   ├── domain/              # Reglas de selección
│   │   ├── data/                # Colecciones editoriales
│   │   ├── services/            # Cliente HTTP del navegador
│   │   ├── features/            # Temporadas y cartelera
│   │   └── ui/                  # Presentación y componentes
│   ├── styles/                 # CSS base, editorial y secciones
│   ├── assets/icons/            # Iconos de marca y PWA
│   ├── manifest.webmanifest
│   └── sw.js
├── tests/                      # Pruebas automatizadas
├── docs/                       # Arquitectura, operación e historial
├── examples/                   # Demo estática histórica
├── package.json
├── render.yaml
└── .env.example
```

## Responsabilidades y dependencias

- Dominio: reglas de votación, membresía, selección y estadísticas sin HTTP ni PostgreSQL. No importa capas externas.
- Aplicación: coordina casos de uso. `createCatalogueService` recibe el cliente TMDB, el mapeo y la lectura de solicitudes como dependencias explícitas; se pueden sustituir por dobles de prueba. `club-service` recibe el pool y la búsqueda de películas; todavía contiene SQL, por lo que es un módulo transitorio, no un repositorio independiente.
- Infraestructura: habla con servicios externos y transforma sus respuestas. El cliente TMDB concentra caché, deduplicación y límite de concurrencia; el pool PostgreSQL conserva el esquema existente.
- Interfaces: adaptador HTTP, autenticación, composición y lista explícita de recursos públicos. Los nombres de URL se mantienen aunque cambien las rutas físicas de los archivos. No se exponen `src/`, documentación ni datos internos.
- Frontend: mantiene scripts clásicos y orden de carga para preservar los contratos globales existentes; no requiere bundler. El servicio HTTP se extrae del orquestador principal.

## Ejemplo de recorrido

`GET /api/...` → interfaz HTTP → servicio de catálogo → cliente TMDB inyectado → respuesta normalizada. El dominio del Club se invoca desde su servicio de aplicación, que recibe las dependencias de persistencia.

## Próximas etapas (no implementadas en 1.8)

1. Separar autenticación Trakt, sesiones y preferencias en adaptadores y servicios independientes.
2. Extraer SQL de Club y preferencias a repositorios con contratos explícitos; preservar transacciones y bloqueos.
3. Dividir las rutas HTTP en controladores por funcionalidad y sacar lógica restante del servidor.
4. Migrar `public/js/app.js` a módulos ES por funcionalidad (sorteo, explorar, búsqueda, perfil y club), eliminando gradualmente estado global compartido. Separar componentes y estilos heredados.
5. Reemplazar progresivamente pruebas que extraen fragmentos de código con VM por importaciones directas y pruebas de integración HTTP.

No se requiere migración SQL, configuración nueva, ni cambios de OAuth o dependencias npm. Las pruebas con credenciales reales se deben realizar en el entorno de despliegue.

## Evolución 1.17.0

`interfaces/http/server.mjs` compone `createPreferencesService` con `createPreferencesRepository(database)`. El servicio invoca `domain/preferences.mjs` y no conoce SQL. El repositorio conserva el control de concurrencia por revisión. `infrastructure/http/image-cache.mjs` concentra el presupuesto de memoria y descargas del proxy; las rutas de imágenes y archivos estáticos se procesan antes de obtener una sesión, manteniendo las comprobaciones de host y acceso familiar. `public/js/services/storage.js` contiene la persistencia local. No es todavía una arquitectura cebolla completa: Club, OAuth, rutas y orquestador frontend requieren extracción adicional.

## 1.17.1
El cliente Trakt (`src/infrastructure/trakt/client.mjs`) concentra intercambio de tokens, refresh, GET y paginación. El repositorio del Club (`src/infrastructure/postgres/club-repository.mjs`) encapsula SQL y transacciones; los permisos se evalúan en aplicación/dominio. Los controladores y `app.js` siguen parcialmente acoplados; no se considera finalizada la refactorización. Se conservan los esquemas PostgreSQL existentes.
