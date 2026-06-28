# Funcionalidad y Alcance del MVP (ToqueLink)

Este documento define la funcionalidad requerida para el MVP de ToqueLink de acuerdo con la estrategia de simplificación para la Hackathon.

## 1. Alcance Funcional

### Onboarding e Inicio de Sesión
*   Registro rápido con nombre de tienda, slug (enlace único), email y contraseña.
*   Validación interactiva en tiempo real (con debounce) de la disponibilidad del slug.
*   Inicio de sesión seguro para comerciantes protegiendo las rutas del dashboard mediante sesión cifrada basada en cookies.

### Panel de Control (Dashboard)
*   **Gestión de Productos (CRUD)**:
    *   Formulario para agregar, editar y eliminar productos universales.
    *   Subida de imágenes directa a Amazon S3 con barra de progreso o estado de carga, usando URLs firmadas para evitar recargar funciones serverless.
*   **Personalización Visual**:
    *   Configuración del diseño basada en tres variables principales: color de acento, estilo de tarjeta (glassmorphism, flat, outline) y mensaje de bienvenida.
    *   Previsualización en vivo (mockup de celular en pantalla) que refleja los cambios de estilo en tiempo real antes de guardar.
*   **Gestión de Pedidos**:
    *   Visualización de los pedidos entrantes realizados por clientes.
*   **Suscripción (Demostración)**:
    *   Simulación de actualización a plan PRO mediante Stripe Checkout en modo prueba para desbloquear productos e imágenes ilimitadas (límite de 15 productos en plan FREE).

### Catálogo Público
*   **Ruta**: `/[tienda]/`
*   **Catálogo general (Vista Card)**:
    *   Carga instantánea de la tienda. Obtiene la configuración de diseño y los productos de DynamoDB mediante una sola query unificada.
    *   Inyección de las propiedades CSS custom (variables CSS como `--accent`) en el servidor para personalizar el tema del merchant.
    *   Filtro interactivo por categorías de productos.
    *   Fichas de producto reducidas (tarjetas con imagen, título, precio, categoría y estado de stock) que enlazan a la vista detallada.
*   **Detalle de Producto (Vista ID)**:
    *   **Ruta**: `/[tienda]/[productoId]/`
    *   Página dedicada para ver la descripción del producto, detalles específicos y el botón de llamada a la acción (CTA) configurable.
    *   Formulario de compra simple (nombre del cliente y teléfono) que al confirmar redirige a WhatsApp con un mensaje estructurado con el pedido y detalles de contacto.

## 2. Estrategia de Pruebas Unitarias y TDD para Backend
Para garantizar la solidez de las operaciones críticas del backend, se aplicará **Desarrollo Guiado por Pruebas (TDD)** en las siguientes áreas:
*   **Repositorios de Datos (`lib/repos/*`)**:
    *   Pruebas para las consultas CRUD de productos y validación de atributos.
    *   Pruebas para el manejo de la tienda (obtención del diseño, actualización del contador de visitas y validación del límite de productos).
*   **Server Actions (`lib/actions/*`)**:
    *   Validación de esquemas Zod en la creación y actualización de productos.
    *   Validación de límites de plan FREE frente a plan PRO.
*   **Aislamiento y Mocks**:
    *   El SDK de DynamoDB (`@aws-sdk/lib-dynamodb`) será mockeado en los tests para simular las respuestas de base de datos sin llamadas reales de red, asegurando velocidad en la ejecución de las pruebas.

