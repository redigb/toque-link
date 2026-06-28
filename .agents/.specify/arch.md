# Arquitectura y Modelo de Datos (ToqueLink)

Este documento detalla las decisiones arquitectónicas y la estructura de bases de datos para garantizar millisecond speeds y escalabilidad multitenant.

## 1. Estructura de Vistas en Next.js
El enrutamiento está diseñado de forma exacta en el App Router para optimizar la velocidad y simplicidad de navegación:

```
/app
├── page.tsx                     # Landing page y formulario de registro
├── login/                       # Página de login del comerciante
├── dashboard/                   # El Panel de Control (Rutas protegidas por middleware)
│   ├── page.tsx                 # Dashboard principal: Resumen y pedidos
│   ├── products/                # CRUD de productos e inventario
│   ├── design/                  # Editor visual del tema y Live Preview
│   └── billing/                 # Gestión de suscripción y pasarela demo
└── [tienda]/                    # Catálogo público (Ruta dinámica de primer nivel)
    ├── page.tsx                 # Vista Card (Catálogo general con variables CSS)
    └── [productoId]/            # Vista ID (Página dedicada al detalle del producto)
```

## 2. Modelo de Datos de DynamoDB (Single-Table Design)
Todos los datos se almacenan en una única tabla de DynamoDB llamada `TapLink`.

### Claves y Entidades
*   **PK (Partition Key)**: `STORE#<slug>` para aislar los datos del tenant.
*   **SK (Sort Key)**:
    *   **Configuración**: `CONFIG` (Almacena el tema visual inyectado en variables CSS, el número de teléfono de WhatsApp del merchant, plan de suscripción, etc.).
    *   **Inventario (Productos)**: `PRODUCT#<ulid>` (Almacena la información de cada producto universal, ordenable cronológicamente gracias al uso de ULID en el sort key).
    *   **Pedidos (Órdenes)**: `ORDER#<ulid>` (Almacena los pedidos registrados).
*   **PK para Usuarios**: `USER#<email>` y `SK = PROFILE` para realizar la búsqueda de perfiles en el inicio de sesión.

### Atributos Exactos del Producto Universal (`PRODUCT#<ulid>`)
*   `PK`: `STORE#<slug>` (string)
*   `SK`: `PRODUCT#<ulid>` (string)
*   `title`: (string) - Título o nombre.
*   `price`: (number) - Precio del artículo.
*   `currency`: (string) - Moneda de venta (ej. `USD`, `PEN`).
*   `imageUrl`: (string, opcional) - URL de S3.
*   `category`: (string) - Categoría para filtros.
*   `inStock`: (boolean) - Disponibilidad de stock.
*   `description`: (string, opcional) - Descripción detallada.
*   `ctaText`: (string, opcional) - Botón personalizado de acción.
*   `createdAt`: (string) - ISO 8601 Timestamp.

### Atributos de Configuración (`CONFIG`)
*   `PK`: `STORE#<slug>` (string)
*   `SK`: `CONFIG` (string)
*   `slug`: (string)
*   `name`: (string) - Nombre comercial.
*   `ownerEmail`: (string)
*   `plan`: (string: `"FREE" | "PRO"`)
*   `whatsappPhone`: (string) - Teléfono destino de WhatsApp.
*   `theme`: (objeto)
    *   `accentColor`: (string) - Color en formato hex (ej. `#3b82f6`).
    *   `cardStyle`: (string: `"glass" | "flat" | "outline"`).
    *   `welcomeMsg`: (string).
    *   `logoUrl`: (string, opcional).
*   `visitCount`: (number)
*   `createdAt`: (string)

## 3. Arquitectura de Pruebas Unitarias (TDD)
*   **Framework**: Vitest (por su rapidez y compatibilidad nativa con TypeScript y ESM).
*   **Configuración**: `vitest.config.ts` en la raíz del proyecto.
*   **Estructura de archivos**: Los archivos de prueba estarán ubicados al lado de la lógica que prueban (ej. `lib/repos/products.test.ts` para probar `lib/repos/products.ts`).
*   **Estrategia de Mocking**:
    *   Utilizar `vi.mock` de Vitest para interceptar las instancias y métodos de `@aws-sdk/lib-dynamodb` (ej. `db.send` para simular `GetCommand`, `PutCommand`, `QueryCommand`, `UpdateCommand`).
    *   Simular respuestas exitosas, respuestas vacías y escenarios de error (como colisiones de slugs o límites de cuenta excedidos) para garantizar el 100% de cobertura en flujos de datos del backend.

